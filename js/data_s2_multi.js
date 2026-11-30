// ─────────────────────────────────────────────
// TEMPORADA 2 — CASOS MULTI-TABLA DE DIFICULTAD PROGRESIVA
// Cruces de 3 y 4 tablas: granularidad, ventanas temporales, anti-joins y recursión
// ─────────────────────────────────────────────
window.CASES_S2_MULTI = [
  {
    id: 's2_105',
    season: 105,
    seasonTitle: 'Temporada 2 · El Sindicato de la Niebla',
    title: 'Nivel 1 (3 tablas): Capital validado sin inflar por uniones 1:N',
    briefing: 'Cada giro (`giros_muelle`) puede tener varias `inspecciones` registradas (`APROBADA` o `RECHAZADA`) y pertenece a un `muelle` con su `comision_pct`. Si unes todo directamente antes de sumar, los giros con múltiples inspecciones se duplicarán.',
    task: 'Pre-agrega por `giro_id` o controla la granularidad uniendo `giros_muelle`, `muelles` y `inspecciones` para obtener `muelle`, `giros_validados` (cantidad de giros distintos con al menos una inspección `APROBADA`) y `monto_neto_estimado` (`SUM(importe * (1.0 - comision_pct / 100.0))` sobre esos giros únicos). Ordena por `monto_neto_estimado` DESC.',
    successMessage: '✅ Has evitado el fan-out (duplicación por unión 1:N) al controlar la granularidad antes de sumar.',
    concept: `🎓 <strong>Nivel 1 — Control de granularidad en cruces de 3 tablas.</strong>
      <ul>
        <li>Unir una tabla padre con una tabla hija 1:N (<code>giros_muelle</code> → <code>inspecciones</code>) multiplica las filas del padre si hay varios registros hijos.</li>
        <li>Resolver primero el conjunto válido por <code>giro_id</code> (por ejemplo con <code>EXISTS</code> o una CTE de giros aprobados) evita sumar el mismo importe dos veces.</li>
      </ul>`,
    solutionNotes: [
      '<strong>Fan-out en entrevistas:</strong> Un error frecuente al cruzar 3 tablas es hacer <code>JOIN</code> directo y aplicar <code>SUM(importe)</code>, inflando totales cuando hay varias filas hijas.',
      '<strong>Estrategia limpia:</strong> Filtra primero los giros que tienen inspección <code>APROBADA</code> (con <code>EXISTS</code> o <code>DISTINCT</code> en una CTE) y luego únelos con <code>muelles</code> para aplicar <code>comision_pct</code>.',
      '<strong>Precisión decimal:</strong> Usar <code>100.0</code> evita división entera en SQLite.'
    ],
    schemaSQL: `CREATE TABLE muelles (
      nombre TEXT PRIMARY KEY,
      comision_pct REAL
    );
    CREATE TABLE giros_muelle (
      id INTEGER PRIMARY KEY,
      muelle TEXT,
      enlace TEXT,
      importe INTEGER
    );
    CREATE TABLE inspecciones (
      id INTEGER PRIMARY KEY,
      giro_id INTEGER,
      resultado TEXT
    );
    INSERT INTO muelles VALUES
      ('Surrey Docks', 10.0),
      ('Limehouse', 5.0),
      ('Wapping', 20.0);
    INSERT INTO giros_muelle VALUES
      (1, 'Surrey Docks', 'Vance', 1000),
      (2, 'Surrey Docks', 'Sterling', 500),
      (3, 'Limehouse', 'Hawke', 2000),
      (4, 'Wapping', 'Bramwell', 1500);
    INSERT INTO inspecciones VALUES
      (1, 1, 'APROBADA'),
      (2, 1, 'APROBADA'),
      (3, 2, 'RECHAZADA'),
      (4, 3, 'APROBADA'),
      (5, 4, 'RECHAZADA');`,
    solutionSQL: `WITH giros_aprobados AS (
      SELECT DISTINCT g.id, g.muelle, g.importe
      FROM giros_muelle g
      JOIN inspecciones i
        ON i.giro_id = g.id
      WHERE i.resultado = 'APROBADA'
    )
    SELECT
      m.nombre AS muelle,
      COUNT(ga.id) AS giros_validados,
      ROUND(SUM(ga.importe * (1.0 - m.comision_pct / 100.0)), 2) AS monto_neto_estimado
    FROM muelles m
    JOIN giros_aprobados ga
      ON ga.muelle = m.nombre
    GROUP BY m.nombre, m.comision_pct
    ORDER BY monto_neto_estimado DESC;`,
    ordered: true,
    hints: [
      'Aísla primero los giros que tienen al menos una inspección APROBADA (DISTINCT o EXISTS).',
      'Une el resultado con muelles para calcular importe * (1.0 - comision_pct / 100.0).',
      'Agrupa por muelle y ordena por monto_neto_estimado DESC.'
    ]
  },
  {
    id: 's2_106',
    season: 106,
    seasonTitle: 'Temporada 2 · El Sindicato de la Niebla',
    title: 'Nivel 2 (3 tablas): Salto de secuencia por agente con LAG()',
    briefing: 'Cada `tramo` enlaza dos `terminales` (`origen_id` → `destino_id`) y tiene un `orden_paso` dentro de un `expediente`. Cruza `tramos` con `terminales` (origen y destino) y usa `LAG(orden_paso)` particionado por `expediente` para encontrar dónde se salta un paso (`orden_paso - paso_anterior > 1`).',
    task: 'Devuelve `expediente`, `origen` (nombre de terminal de origen), `destino` (nombre de terminal de destino), `paso_anterior` y `orden_paso` solo donde `orden_paso - paso_anterior > 1`. Ordena por `expediente` ASC, `orden_paso` ASC.',
    successMessage: '✅ Has cruzado 3 tablas y detectado huecos secuenciales mediante función de ventana.',
    concept: `🎓 <strong>Nivel 2 — Cruce múltiple + función de ventana por partición.</strong>
      <ul>
        <li>Una misma tabla de catálogo (<code>terminales</code>) puede unirse dos veces con distintos alias (<code>t_ori</code> y <code>t_des</code>) para resolver claves foráneas distintas.</li>
        <li><code>LAG(orden_paso) OVER (PARTITION BY expediente ORDER BY orden_paso)</code> permite detectar saltos numéricos dentro de cada expediente.</li>
      </ul>`,
    solutionNotes: [
      '<strong>Doble JOIN a catálogo:</strong> Alias claros como <code>t_ori</code> y <code>t_des</code> evitan colisiones de nombres de columna.',
      '<strong>Ventana por partición:</strong> Particionar por <code>expediente</code> evita comparar el último paso de un expediente con el primero del siguiente.',
      '<strong>Detección de brechas:</strong> Una diferencia mayor a <code>1</code> indica un paso faltante o fuera de secuencia.'
    ],
    schemaSQL: `CREATE TABLE terminales (
      id INTEGER PRIMARY KEY,
      nombre TEXT
    );
    CREATE TABLE tramos (
      id INTEGER PRIMARY KEY,
      expediente TEXT,
      origen_id INTEGER,
      destino_id INTEGER,
      orden_paso INTEGER
    );
    INSERT INTO terminales VALUES
      (1, 'Muelles Sur'),
      (2, 'Puente Londres'),
      (3, 'Archivo Central'),
      (4, 'Torre Este');
    INSERT INTO tramos VALUES
      (1, 'EXP-10', 1, 2, 1),
      (2, 'EXP-10', 2, 3, 4),
      (3, 'EXP-10', 3, 4, 5),
      (4, 'EXP-20', 1, 3, 1),
      (5, 'EXP-20', 3, 4, 2);`,
    solutionSQL: `WITH secuencia AS (
      SELECT
        tr.expediente,
        t_ori.nombre AS origen,
        t_des.nombre AS destino,
        LAG(tr.orden_paso) OVER (PARTITION BY tr.expediente ORDER BY tr.orden_paso) AS paso_anterior,
        tr.orden_paso
      FROM tramos tr
      JOIN terminales t_ori
        ON t_ori.id = tr.origen_id
      JOIN terminales t_des
        ON t_des.id = tr.destino_id
    )
    SELECT
      expediente,
      origen,
      destino,
      paso_anterior,
      orden_paso
    FROM secuencia
    WHERE (orden_paso - paso_anterior) > 1
    ORDER BY expediente ASC, orden_paso ASC;`,
    ordered: true,
    hints: [
      'Une tramos dos veces con terminales: una por origen_id y otra por destino_id.',
      'Usa LAG(orden_paso) OVER (PARTITION BY expediente ORDER BY orden_paso) dentro de una CTE.',
      'Filtra donde orden_paso - paso_anterior > 1 y ordena por expediente ASC, orden_paso ASC.'
    ]
  },
  {
    id: 's2_107',
    season: 107,
    seasonTitle: 'Temporada 2 · El Sindicato de la Niebla',
    title: 'Nivel 3 (4 tablas): Coartadas sin testigo en el mismo distrito',
    briefing: 'Tenemos `sospechosos`, sus `coartadas` (cada coartada declara un `distrito_id` y una `hora_inicio`), los `testigos` y las `declaraciones_testigo` (`testigo_id`, `distrito_id`, `hora_avistamiento`). Queremos listar a los sospechosos cuya coartada NO cuenta con ningún testimonio en el mismo `distrito_id` y a la misma `hora_inicio`.',
    task: 'Muestra `sospechoso`, `distrito` (nombre) y `hora_inicio` de las coartadas sin coincidencia en `declaraciones_testigo` (mismo `distrito_id` y misma `hora_inicio`). Ordena por `sospechoso` ASC.',
    successMessage: '✅ Has cruzado 4 tablas aplicando un anti-join compuesto por múltiples columnas.',
    concept: `🎓 <strong>Nivel 3 — Cruce de 4 tablas + exclusión compuesta.</strong>
      <ul>
        <li>Cruzar <code>sospechosos</code>, <code>coartadas</code> y <code>distritos</code> arma el contexto de cada coartada.</li>
        <li>Usar <code>NOT EXISTS</code> (o <code>LEFT JOIN</code> con llave compuesta) frente a <code>declaraciones_testigo</code> verifica la ausencia de respaldo exacto en distrito y hora.</li>
      </ul>`,
    solutionNotes: [
      '<strong>Llave compuesta en la exclusión:</strong> No basta con comprobar el distrito; la coartada exige coincidencia tanto en <code>distrito_id</code> como en <code>hora_inicio</code>.',
      '<strong>NOT EXISTS vs. LEFT JOIN:</strong> <code>NOT EXISTS</code> expresa con claridad la condición lógica de inexistencia sin riesgo de duplicar filas si hubiera varios testigos.',
      '<strong>Catálogo legible:</strong> Unir <code>distritos</code> permite mostrar el nombre del distrito en lugar de su ID numérico.'
    ],
    schemaSQL: `CREATE TABLE distritos (
      id INTEGER PRIMARY KEY,
      nombre TEXT
    );
    CREATE TABLE sospechosos (
      id INTEGER PRIMARY KEY,
      nombre TEXT
    );
    CREATE TABLE coartadas (
      id INTEGER PRIMARY KEY,
      sospechoso_id INTEGER,
      distrito_id INTEGER,
      hora_inicio INTEGER
    );
    CREATE TABLE declaraciones_testigo (
      id INTEGER PRIMARY KEY,
      distrito_id INTEGER,
      hora_avistamiento INTEGER,
      confiable INTEGER
    );
    INSERT INTO distritos VALUES
      (1, 'Whitechapel'),
      (2, 'Mayfair'),
      (3, 'Bloomsbury');
    INSERT INTO sospechosos VALUES
      (1, 'Julian Cross'),
      (2, 'Clara Sterling'),
      (3, 'Victor Thorne');
    INSERT INTO coartadas VALUES
      (1, 1, 1, 22),
      (2, 2, 2, 22),
      (3, 3, 3, 23);
    INSERT INTO declaraciones_testigo VALUES
      (1, 2, 22, 1),
      (2, 1, 20, 1),
      (3, 3, 21, 1);`,
    solutionSQL: `SELECT
      s.nombre AS sospechoso,
      d.nombre AS distrito,
      c.hora_inicio
    FROM coartadas c
    JOIN sospechosos s
      ON s.id = c.sospechoso_id
    JOIN distritos d
      ON d.id = c.distrito_id
    WHERE NOT EXISTS (
      SELECT 1
      FROM declaraciones_testigo dt
      WHERE dt.distrito_id = c.distrito_id
        AND dt.hora_avistamiento = c.hora_inicio
    )
    ORDER BY s.nombre ASC;`,
    ordered: true,
    hints: [
      'Une coartadas con sospechosos y distritos para obtener nombre, distrito y hora_inicio.',
      'Usa WHERE NOT EXISTS (...) comparando dt.distrito_id = c.distrito_id y dt.hora_avistamiento = c.hora_inicio.',
      'Ordena por sospechoso ASC.'
    ]
  },
  {
    id: 's2_108',
    season: 108,
    seasonTitle: 'Temporada 2 · El Sindicato de la Niebla',
    title: 'Nivel 4 (4 tablas): Propagación de mensajes con CTE recursiva',
    briefing: 'Tenemos `nodos` (`id`, `codigo`), `enlaces_canal` (`origen_id`, `destino_id`), `mensajes` (`id`, `nodo_origen_id`, `urgencia`) y `entregas_mensaje` (`mensaje_id`, `nodo_id`). Partiendo del `mensaje.id = 1` (cuyo origen es `nodo_origen_id`), propaga los saltos por `enlaces_canal` y cruza con `nodos` para devolver `codigo_nodo`, `salto` (empezando en `0` en el nodo inicial) y `recibido_confirmado` (`1` si existe en `entregas_mensaje` para ese `mensaje_id` y `nodo.id`, `0` en caso contrario).',
    task: 'Usa `WITH RECURSIVE` sobre `enlaces_canal` y `mensajes` (para `m.id = 1`), únelo con `nodos` y `entregas_mensaje` (`LEFT JOIN`) para mostrar `codigo_nodo`, `salto` y `recibido_confirmado`. Ordena por `salto` ASC, `codigo_nodo` ASC.',
    successMessage: '✅ Has combinado recursión en grafos con cruces relacionales para auditar la propagación.',
    concept: `🎓 <strong>Nivel 4 — CTE recursiva + cruce con tablas operativas.</strong>
      <ul>
        <li>El ancla recursiva toma el <code>nodo_origen_id</code> del mensaje objetivo (<code>m.id = 1</code>) con <code>salto = 0</code>.</li>
        <li>El paso recursivo avanza por <code>enlaces_canal</code> sumando <code>1</code> a <code>salto</code>, y el resultado final cruza con <code>nodos</code> y <code>entregas_mensaje</code>.</li>
      </ul>`,
    solutionNotes: [
      '<strong>Ancla desde tabla de mensajes:</strong> Iniciar en <code>salto = 0</code> desde <code>mensajes.nodo_origen_id</code> permite medir la distancia exacta de cada nodo respecto al origen.',
      '<strong>Evitar bucles infinitos:</strong> En grafos con posibles ciclos se suele excluir nodos ya recorridos; aquí el grafo es acíclico en dirección de avance.',
      '<strong>Estado de entrega:</strong> Un <code>LEFT JOIN</code> a <code>entregas_mensaje</code> con <code>CASE WHEN em.id IS NOT NULL THEN 1 ELSE 0 END</code> muestra la cobertura real.'
    ],
    schemaSQL: `CREATE TABLE nodos (
      id INTEGER PRIMARY KEY,
      codigo TEXT
    );
    CREATE TABLE enlaces_canal (
      id INTEGER PRIMARY KEY,
      origen_id INTEGER,
      destino_id INTEGER
    );
    CREATE TABLE mensajes (
      id INTEGER PRIMARY KEY,
      nodo_origen_id INTEGER,
      urgencia TEXT
    );
    CREATE TABLE entregas_mensaje (
      id INTEGER PRIMARY KEY,
      mensaje_id INTEGER,
      nodo_id INTEGER
    );
    INSERT INTO nodos VALUES
      (1, 'N-RAIZ'),
      (2, 'N-ALFA'),
      (3, 'N-BETA'),
      (4, 'N-OMEGA');
    INSERT INTO enlaces_canal VALUES
      (1, 1, 2),
      (2, 1, 3),
      (3, 2, 4);
    INSERT INTO mensajes VALUES
      (1, 1, 'ALTA');
    INSERT INTO entregas_mensaje VALUES
      (1, 1, 1),
      (2, 1, 2);`,
    solutionSQL: `WITH RECURSIVE propagacion(nodo_id, salto) AS (
      SELECT
        m.nodo_origen_id,
        0
      FROM mensajes m
      WHERE m.id = 1
      UNION ALL
      SELECT
        ec.destino_id,
        p.salto + 1
      FROM propagacion p
      JOIN enlaces_canal ec
        ON ec.origen_id = p.nodo_id
    )
    SELECT
      n.codigo AS codigo_nodo,
      pr.salto,
      CASE WHEN em.id IS NOT NULL THEN 1 ELSE 0 END AS recibido_confirmado
    FROM propagacion pr
    JOIN nodos n
      ON n.id = pr.nodo_id
    LEFT JOIN entregas_mensaje em
      ON em.nodo_id = pr.nodo_id
     AND em.mensaje_id = 1
    ORDER BY pr.salto ASC, n.codigo ASC;`,
    ordered: true,
    hints: [
      'En el caso base de WITH RECURSIVE selecciona nodo_origen_id y 0 desde mensajes WHERE id = 1.',
      'En la parte recursiva une propagacion con enlaces_canal por ec.origen_id = p.nodo_id sumando 1 a salto.',
      'Une el resultado con nodos y haz LEFT JOIN con entregas_mensaje para obtener recibido_confirmado.'
    ]
  }
];

if (typeof mergeCasesIntoGlobal === 'function') {
  mergeCasesIntoGlobal(window.CASES_S2_MULTI);
}
