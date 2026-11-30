let SQL = null;
let sqlInitPromise = null;

// ─── INICIALIZAR SQLITE ───
async function initSQL() {
    if (SQL) return SQL;

    if (sqlInitPromise) return sqlInitPromise;

    sqlInitPromise = (async () => {
        if (typeof initSqlJs !== 'function') {
            throw new Error(
                'No se encontró SQL.js. Verifica la carga de sql-wasm.js en index.html.'
            );
        }

        const SQLModule = await initSqlJs({
            locateFile: file =>
                `https://cdn.jsdelivr.net/npm/sql.js@1.8.0/dist/${file}`
        });

        if (!SQLModule || !SQLModule.Database) {
            throw new Error('SQL.js se cargó, pero no pudo crear una base de datos.');
        }

        SQL = SQLModule;
        console.info('SQLite inicializado correctamente.');
        return SQL;
    })();

    try {
        return await sqlInitPromise;
    } catch (error) {
        SQL = null;
        sqlInitPromise = null;
        console.error('Error inicializando SQLite:', error);
        throw error;
    }
}

// ─── CREAR BASE DE DATOS DEL CASO ───
function buildCaseDatabase(caseData) {
    if (!SQL) {
        throw new Error('SQL.js no está inicializado.');
    }

    if (!caseData || !caseData.schemaSQL) {
        throw new Error('El expediente no contiene schemaSQL.');
    }

    const db = new SQL.Database();

    try {
        db.run(caseData.schemaSQL);
        return db;
    } catch (error) {
        db.close();
        throw new Error(
            `Error creando las tablas del caso ${caseData.id}: ${error.message}`
        );
    }
}

// ─── CALCULAR RESULTADO ESPERADO ───
function computeExpectedResult(caseData) {
    const tempDB = buildCaseDatabase(caseData);

    try {
        const results = tempDB.exec(caseData.solutionSQL);

        if (!results || results.length === 0) {
            throw new Error(
                `La solución del caso ${caseData.id} no devuelve resultados.`
            );
        }

        const last = results[results.length - 1];

        return {
            columns: last.columns,
            values: last.values,
            empty: last.values.length === 0
        };
    } finally {
        tempDB.close();
    }
}

// ─── EJECUTAR CONSULTAS DEL USUARIO ───
function executeUserQuery(db, sql, allowPragma = false, allowWrite = false) {
    const trimmed = sql.trim();

    if (!trimmed) {
        throw new Error('La consulta está vacía.');
    }

    const isPragma = /^\s*PRAGMA\b/i.test(trimmed);

    if (isPragma) {
        if (!allowPragma) {
            throw new Error('PRAGMA está prohibido en este expediente.');
        }

        if (!/^PRAGMA\s+table_info\s*\(\s*['"]?\w+['"]?\s*\)\s*;?$/i.test(trimmed)) {
            throw new Error('Solo se permite PRAGMA table_info(nombre_tabla).');
        }
    } else if (allowWrite) {
        const hasForbiddenDDL = /\b(DROP|ALTER|CREATE|REPLACE|TRUNCATE|ATTACH|DETACH|VACUUM)\b/i.test(trimmed);
        if (hasForbiddenDDL) {
            throw new Error('Operación de estructura no permitida en este expediente.');
        }
    } else {
        if (!/^\s*(SELECT|WITH)\b/i.test(trimmed)) {
            throw new Error('Solo se permiten consultas SELECT o WITH ... SELECT.');
        }

        const forbidden =
            /(^|;)\s*(DROP|DELETE|UPDATE|INSERT|ALTER|CREATE|REPLACE|TRUNCATE|ATTACH|DETACH|VACUUM)\b/i;

        if (forbidden.test(trimmed)) {
            throw new Error('Consulta no permitida. Solo lectura.');
        }
    }

    const results = db.exec(trimmed);

    if (!results || results.length === 0) {
        return {
            columns: [],
            values: [],
            empty: true
        };
    }

    const last = results[results.length - 1];

    return {
        columns: last.columns,
        values: last.values,
        empty: last.values.length === 0
    };
}

// ─── OBTENER ESTRUCTURA DE TABLAS ───
function getSchema(db) {
    const res = db.exec(`
        SELECT name, sql
        FROM sqlite_master
        WHERE type = 'table'
        AND name NOT LIKE 'sqlite_%'
        ORDER BY name
    `);

    if (!res || res.length === 0) return [];

    return res[0].values.map(([name, sql]) => ({
        name,
        sql
    }));
}

// ─── OBTENER REGISTROS DE EJEMPLO ───
function getSampleRows(db, tableName, limit = 4) {
    try {
        const safeName = String(tableName).replace(/"/g, '""');

        const res = db.exec(
            `SELECT * FROM "${safeName}" LIMIT ${Number(limit)}`
        );

        if (!res || res.length === 0) {
            return { columns: [], values: [] };
        }

        return {
            columns: res[0].columns,
            values: res[0].values
        };

    } catch (error) {
        console.error('Error leyendo muestra de tabla:', error);
        return { columns: [], values: [] };
    }
}
