// ============================================================
// EXCEL PRO ACADEMY
// FASE 2: NIVEL ENTREVISTAS
// TEMPORADA 100 - CASOS AVANZADOS SQL
// NARRATIVA: SHERLOCK HOLMES Y EL ARCHIVO DE MORIARTY (1891)
// MOTOR: SQLite / sql.js
// ============================================================

const CASES_S2 = [

  // ==========================================================
  // CASO 1 - CONSULTAS CONDICIONALES
  // ==========================================================
  {
    id: 'pro_6',
    season: 100,
    seasonTitle: 'Fase 2: Nivel Entrevistas',
    title: 'El expediente de los empleados infiltrados',

    briefing: `
      Londres, noviembre de 1891.

      Sherlock Holmes ha recibido un expediente confidencial de Scotland Yard.
      La documentación contiene los registros de los empleados que trabajan
      para una supuesta compañía comercial vinculada a Moriarty.

      El inspector Lestrade necesita identificar a los empleados activos
      que reciben un salario igual o superior a 300 libras mensuales.

      Holmes sospecha que algunos de ellos participan en operaciones ilegales.
      Tu primera misión consiste en filtrar correctamente los registros
      para entregar una lista confiable a Scotland Yard.
    `,

    task: `
      **MISIÓN DE INVESTIGACIÓN**

      Construye una consulta SQL que muestre exclusivamente los empleados
      que cumplen las siguientes condiciones:

      1. Su estado laboral debe ser 'Activo'.
      2. Su salario debe ser igual o superior a 300.
      3. Debes mostrar las columnas: nombre, cargo y salario.
      4. Ordena los resultados por salario de mayor a menor.
    `,

    successMessage: `
      ¡Excelente trabajo, detective!

      Has identificado correctamente a los empleados activos con salarios
      sospechosamente elevados. Holmes ha solicitado investigar sus movimientos
      financieros antes de emitir las órdenes de vigilancia.
    `,

    concept: `
      <h3>Consultas SELECT y WHERE</h3>

      La instrucción <strong>SELECT</strong> permite elegir las columnas
      que queremos consultar dentro de una tabla.

      <pre>
SELECT nombre, cargo, salario
FROM empleados;
      </pre>

      La cláusula <strong>WHERE</strong> establece condiciones para filtrar
      los registros.

      <pre>
WHERE estado = 'Activo'
AND salario >= 300
      </pre>

      Podemos combinar varias condiciones utilizando:

      <ul>
        <li><code>AND</code>: todas las condiciones deben cumplirse.</li>
        <li><code>OR</code>: basta con que se cumpla una condición.</li>
        <li><code>>=</code>: mayor o igual que.</li>
        <li><code><=</code>: menor o igual que.</li>
      </ul>

      Finalmente, <strong>ORDER BY</strong> permite ordenar los resultados.

      <pre>
ORDER BY salario DESC;
      </pre>

      <code>DESC</code> ordena de mayor a menor y <code>ASC</code>
      de menor a mayor.
    `,

    schemaSQL: `
      CREATE TABLE empleados (
        id INTEGER PRIMARY KEY,
        nombre TEXT NOT NULL,
        cargo TEXT NOT NULL,
        salario REAL NOT NULL,
        estado TEXT NOT NULL
      );

      INSERT INTO empleados (id, nombre, cargo, salario, estado) VALUES
      (1, 'Arthur Blake', 'Contador', 450, 'Activo'),
      (2, 'Edward Smith', 'Mensajero', 180, 'Activo'),
      (3, 'Charles Wilson', 'Administrador', 520, 'Activo'),
      (4, 'Henry Collins', 'Vigilante', 250, 'Inactivo'),
      (5, 'Thomas Reed', 'Analista', 380, 'Activo'),
      (6, 'George Miller', 'Asistente', 220, 'Activo'),
      (7, 'William Turner', 'Director', 700, 'Inactivo'),
      (8, 'Robert Harris', 'Contador', 310, 'Activo');
    `,

    solutionSQL: `
      SELECT
        nombre,
        cargo,
        salario
      FROM empleados
      WHERE estado = 'Activo'
        AND salario >= 300
      ORDER BY salario DESC;
    `,

    ordered: true,

    hints: [
      'Utiliza SELECT para elegir las columnas solicitadas.',
      "Combina las condiciones estado = 'Activo' y salario >= 300 mediante AND.",
      'Utiliza ORDER BY salario DESC para ordenar los resultados.',
      `SELECT nombre, cargo, salario FROM empleados WHERE estado = 'Activo' AND salario >= 300 ORDER BY salario DESC;`
    ]
  },

  // ==========================================================
  // CASO 2 - AGRUPACIÓN Y FUNCIONES DE AGREGACIÓN
  // ==========================================================
  {
    id: 'pro_7',
    season: 100,
    seasonTitle: 'Fase 2: Nivel Entrevistas',
    title: 'El dinero oculto en los departamentos',

    briefing: `
      Londres, diciembre de 1891.

      Un informante ha entregado a Holmes un libro contable perteneciente
      a una organización comercial utilizada como fachada por Moriarty.

      Los pagos están distribuidos entre diferentes departamentos.
      Scotland Yard necesita conocer cuánto dinero recibe cada departamento
      y cuántas operaciones financieras se han registrado.

      Tu misión consiste en reconstruir el movimiento económico de la organización.
    `,

    task: `
      **MISIÓN DE AUDITORÍA FINANCIERA**

      Elabora un resumen financiero por departamento.

      Tu consulta debe mostrar:

      1. El nombre del departamento.
      2. La cantidad de pagos registrados.
      3. El total de dinero pagado.
      4. El promedio de los pagos realizados.

      Agrupa la información por departamento y ordena el resultado
      por el total pagado, de mayor a menor.
    `,

    successMessage: `
      ¡Auditoría completada!

      Has descubierto qué departamentos concentran la mayor cantidad
      de dinero. Holmes considera que el departamento con mayor movimiento
      financiero podría estar financiando las operaciones secretas de Moriarty.
    `,

    concept: `
      <h3>GROUP BY y funciones de agregación</h3>

      Las funciones de agregación permiten resumir grandes cantidades
      de información.

      <ul>
        <li><code>COUNT(*)</code>: cuenta los registros.</li>
        <li><code>SUM()</code>: suma valores numéricos.</li>
        <li><code>AVG()</code>: calcula el promedio.</li>
        <li><code>MAX()</code>: obtiene el valor máximo.</li>
        <li><code>MIN()</code>: obtiene el valor mínimo.</li>
      </ul>

      <strong>GROUP BY</strong> agrupa registros que comparten un mismo valor.

      <pre>
SELECT
  departamento,
  COUNT(*) AS cantidad,
  SUM(monto) AS total
FROM pagos
GROUP BY departamento;
      </pre>

      Para ordenar los resultados podemos utilizar
      <code>ORDER BY</code>.

      Recuerda: las funciones de agregación se calculan sobre los grupos
      definidos mediante GROUP BY.
    `,

    schemaSQL: `
      CREATE TABLE pagos (
        id INTEGER PRIMARY KEY,
        departamento TEXT NOT NULL,
        concepto TEXT NOT NULL,
        monto REAL NOT NULL
      );

      INSERT INTO pagos (id, departamento, concepto, monto) VALUES
      (1, 'Contabilidad', 'Pago mensual', 500),
      (2, 'Contabilidad', 'Gastos operativos', 300),
      (3, 'Contabilidad', 'Honorarios', 700),
      (4, 'Logistica', 'Transporte', 250),
      (5, 'Logistica', 'Almacenamiento', 350),
      (6, 'Logistica', 'Distribucion', 400),
      (7, 'Seguridad', 'Vigilancia', 900),
      (8, 'Seguridad', 'Equipamiento', 600),
      (9, 'Investigacion', 'Informantes', 1200),
      (10, 'Investigacion', 'Seguimiento', 800);
    `,

    solutionSQL: `
      SELECT
        departamento,
        COUNT(*) AS cantidad_pagos,
        SUM(monto) AS total_pagado,
        AVG(monto) AS promedio_pago
      FROM pagos
      GROUP BY departamento
      ORDER BY total_pagado DESC;
    `,

    ordered: true,

    hints: [
      'Debes utilizar GROUP BY para agrupar los pagos por departamento.',
      'COUNT(*), SUM(monto) y AVG(monto) permiten calcular los indicadores.',
      'Ordena utilizando ORDER BY total_pagado DESC.',
      `SELECT departamento, COUNT(*) AS cantidad_pagos, SUM(monto) AS total_pagado, AVG(monto) AS promedio_pago FROM pagos GROUP BY departamento ORDER BY total_pagado DESC;`
    ]
  },

  // ==========================================================
  // CASO 3 - RELACIONES Y CONSULTAS JOIN
  // ==========================================================
  {
    id: 'pro_8',
    season: 100,
    seasonTitle: 'Fase 2: Nivel Entrevistas',
    title: 'La conexión entre los sospechosos y sus pagos',

    briefing: `
      Londres, diciembre de 1891.

      Holmes ha descubierto que Moriarty utiliza intermediarios para realizar
      pagos a diferentes personas involucradas en sus operaciones.

      Scotland Yard conserva dos archivos independientes:
      un registro de sospechosos y un libro de transacciones.

      El problema es que ninguno de los documentos permite identificar
      por sí solo quién recibió cada pago.

      Necesitamos relacionar ambos archivos utilizando sus identificadores.
    `,

    task: `
      **MISIÓN DE CRUCE DE INFORMACIÓN**

      Relaciona las tablas sospechosos y transacciones.

      La consulta debe mostrar:

      1. El alias del sospechoso.
      2. El nombre de la operación.
      3. El monto recibido.
      4. La fecha de la transacción.

      Incluye únicamente los registros que tengan una coincidencia
      entre ambas tablas.

      Ordena los resultados por monto recibido de mayor a menor.
    `,

    successMessage: `
      ¡Conexión establecida!

      Has relacionado correctamente los registros financieros con los
      sospechosos. Holmes ya puede reconstruir parte de la red de pagos
      utilizada por el profesor Moriarty.
    `,

    concept: `
      <h3>INNER JOIN: relacionar tablas</h3>

      En una base de datos profesional, la información suele distribuirse
      en varias tablas relacionadas.

      <strong>INNER JOIN</strong> permite combinar registros que tienen
      coincidencias en ambas tablas.

      <pre>
SELECT
  s.alias,
  t.operacion,
  t.monto
FROM sospechosos s
INNER JOIN transacciones t
  ON s.id = t.sospechoso_id;
      </pre>

      En este ejemplo:

      <ul>
        <li><code>s</code> es el alias de sospechosos.</li>
        <li><code>t</code> es el alias de transacciones.</li>
        <li><code>ON</code> establece la condición de relación.</li>
      </ul>

      La relación se establece mediante una clave primaria
      y una clave foránea.

      <strong>INNER JOIN</strong> devuelve únicamente las coincidencias
      entre las tablas.
    `,

    schemaSQL: `
      CREATE TABLE sospechosos (
        id INTEGER PRIMARY KEY,
        alias TEXT NOT NULL,
        nombre TEXT NOT NULL,
        nivel_riesgo TEXT NOT NULL
      );

      CREATE TABLE transacciones (
        id INTEGER PRIMARY KEY,
        sospechoso_id INTEGER NOT NULL,
        operacion TEXT NOT NULL,
        monto REAL NOT NULL,
        fecha TEXT NOT NULL,
        FOREIGN KEY (sospechoso_id) REFERENCES sospechosos(id)
      );

      INSERT INTO sospechosos (id, alias, nombre, nivel_riesgo) VALUES
      (1, 'El Cuervo', 'Arthur Blake', 'Alto'),
      (2, 'La Sombra', 'Edward Smith', 'Medio'),
      (3, 'El Zorro', 'Charles Wilson', 'Alto'),
      (4, 'El Relojero', 'Henry Collins', 'Bajo'),
      (5, 'El Fantasma', 'Thomas Reed', 'Alto');

      INSERT INTO transacciones (id, sospechoso_id, operacion, monto, fecha) VALUES
      (1, 1, 'Operacion Cuervo', 1500, '1891-11-10'),
      (2, 2, 'Entrega de documentos', 400, '1891-11-12'),
      (3, 1, 'Pago de informante', 800, '1891-11-15'),
      (4, 3, 'Operacion Norte', 2200, '1891-11-18'),
      (5, 5, 'Compra de informacion', 1100, '1891-11-20'),
      (6, 3, 'Pago de vigilancia', 600, '1891-11-22'),
      (7, 5, 'Operacion Nocturna', 1800, '1891-11-25');
    `,

    solutionSQL: `
      SELECT
        s.alias,
        t.operacion,
        t.monto,
        t.fecha
      FROM sospechosos AS s
      INNER JOIN transacciones AS t
        ON s.id = t.sospechoso_id
      ORDER BY t.monto DESC;
    `,

    ordered: true,

    hints: [
      'La información se encuentra en dos tablas diferentes.',
      'Utiliza INNER JOIN para relacionar sospechosos y transacciones.',
      'La condición de unión es sospechosos.id = transacciones.sospechoso_id.',
      `SELECT s.alias, t.operacion, t.monto, t.fecha FROM sospechosos AS s INNER JOIN transacciones AS t ON s.id = t.sospechoso_id ORDER BY t.monto DESC;`
    ]
  },

  // ==========================================================
  // CASO 4 - GROUP BY Y HAVING
  // ==========================================================
  {
    id: 'pro_9',
    season: 100,
    seasonTitle: 'Fase 2: Nivel Entrevistas',
    title: 'Los informantes que aparecen repetidamente',

    briefing: `
      Londres, diciembre de 1891.

      Holmes ha recibido varios testimonios sobre una red de informantes
      que trabaja para Moriarty.

      Los registros muestran que algunas personas han participado en
      diferentes operaciones durante las últimas semanas.

      El inspector Lestrade necesita identificar a los informantes
      que han intervenido en dos o más operaciones.

      No basta con revisar cada registro individualmente.
      Debemos encontrar a quienes aparecen repetidamente en el expediente.
    `,

    task: `
      **MISIÓN DE IDENTIFICACIÓN**

      Consulta la tabla de operaciones para identificar a los informantes
      que participaron en dos o más operaciones.

      La consulta debe mostrar:

      1. El identificador del informante.
      2. La cantidad de operaciones en las que participó.

      Agrupa los registros por informante.

      Utiliza una condición de agrupación para mostrar únicamente
      aquellos que tengan dos o más operaciones.

      Ordena por cantidad de operaciones de mayor a menor.
    `,

    successMessage: `
      ¡Objetivo identificado!

      Has descubierto a los informantes recurrentes de la organización.
      Holmes sospecha que algunos de ellos mantienen contacto directo
      con los colaboradores más cercanos de Moriarty.
    `,

    concept: `
      <h3>HAVING: filtrar grupos</h3>

      <strong>HAVING</strong> permite establecer condiciones sobre los
      resultados agrupados mediante GROUP BY.

      Diferencia importante:

      <ul>
        <li><code>WHERE</code> filtra registros antes de agrupar.</li>
        <li><code>HAVING</code> filtra grupos después de agrupar.</li>
      </ul>

      Ejemplo:

      <pre>
SELECT
  informante_id,
  COUNT(*) AS operaciones
FROM operaciones
GROUP BY informante_id
HAVING COUNT(*) >= 2;
      </pre>

      Esta consulta muestra los informantes que tienen al menos
      dos operaciones registradas.

      Puedes combinar HAVING con SUM, AVG y otras funciones
      de agregación.
    `,

    schemaSQL: `
      CREATE TABLE operaciones (
        id INTEGER PRIMARY KEY,
        informante_id INTEGER NOT NULL,
        descripcion TEXT NOT NULL,
        fecha TEXT NOT NULL
      );

      INSERT INTO operaciones (id, informante_id, descripcion, fecha) VALUES
      (1, 101, 'Entrega de documentos', '1891-11-01'),
      (2, 102, 'Seguimiento policial', '1891-11-02'),
      (3, 101, 'Reunion clandestina', '1891-11-04'),
      (4, 103, 'Entrega de mensajes', '1891-11-05'),
      (5, 104, 'Vigilancia nocturna', '1891-11-06'),
      (6, 101, 'Transporte de paquetes', '1891-11-08'),
      (7, 102, 'Intercambio de informacion', '1891-11-09'),
      (8, 105, 'Observacion de objetivos', '1891-11-10'),
      (9, 104, 'Entrega de documentos', '1891-11-12'),
      (10, 102, 'Contacto con intermediarios', '1891-11-14'),
      (11, 106, 'Seguimiento de sospechoso', '1891-11-15'),
      (12, 104, 'Operacion ferroviaria', '1891-11-18');
    `,

    solutionSQL: `
      SELECT
        informante_id,
        COUNT(*) AS cantidad_operaciones
      FROM operaciones
      GROUP BY informante_id
      HAVING COUNT(*) >= 2
      ORDER BY cantidad_operaciones DESC;
    `,

    ordered: true,

    hints: [
      'Primero agrupa las operaciones por informante_id.',
      'Utiliza COUNT(*) para contar las operaciones.',
      'HAVING COUNT(*) >= 2 permite filtrar los grupos.',
      `SELECT informante_id, COUNT(*) AS cantidad_operaciones FROM operaciones GROUP BY informante_id HAVING COUNT(*) >= 2 ORDER BY cantidad_operaciones DESC;`
    ]
  },

  // ==========================================================
  // CASO 5 - CASE WHEN
  // ==========================================================
  {
    id: 'pro_10',
    season: 100,
    seasonTitle: 'Fase 2: Nivel Entrevistas',
    title: 'Clasificación de los movimientos sospechosos',

    briefing: `
      Londres, diciembre de 1891.

      Scotland Yard ha confiscado un libro con los gastos de diferentes
      operaciones clandestinas.

      Holmes necesita clasificar los movimientos financieros para determinar
      cuáles requieren una investigación prioritaria.

      El equipo de investigación ha establecido tres categorías:

      - Gastos de 1000 libras o más: CRITICO.
      - Gastos de 500 libras o más: ALTO.
      - Gastos inferiores a 500 libras: NORMAL.

      Tu misión consiste en automatizar esta clasificación mediante SQL.
    `,

    task: `
      **MISIÓN DE CLASIFICACIÓN FINANCIERA**

      Consulta todos los movimientos registrados y genera un informe
      que contenga:

      1. El identificador del movimiento.
      2. La descripción del gasto.
      3. El monto.
      4. Una columna adicional llamada clasificacion.

      Aplica las siguientes reglas:

      - Monto mayor o igual a 1000: CRITICO.
      - Monto mayor o igual a 500: ALTO.
      - En los demás casos: NORMAL.

      Presenta todos los movimientos ordenados por monto de mayor
      a menor.
    `,

    successMessage: `
      ¡Clasificación completada!

      Los movimientos financieros han sido clasificados correctamente.
      Holmes ha identificado varios gastos críticos que podrían estar
      relacionados con la financiación de las actividades de Moriarty.
    `,

    concept: `
      <h3>CASE WHEN: condiciones dentro de SQL</h3>

      CASE permite construir condiciones y devolver diferentes resultados
      dependiendo de cada situación.

      Su estructura es:

      <pre>
CASE
  WHEN condicion1 THEN resultado1
  WHEN condicion2 THEN resultado2
  ELSE resultado_final
END
      </pre>

      Ejemplo:

      <pre>
SELECT
  monto,
  CASE
    WHEN monto >= 1000 THEN 'CRITICO'
    WHEN monto >= 500 THEN 'ALTO'
    ELSE 'NORMAL'
  END AS clasificacion
FROM movimientos;
      </pre>

      SQLite evalúa las condiciones en orden.

      Cuando encuentra una condición verdadera, devuelve su resultado
      y no continúa evaluando las siguientes condiciones.
    `,

    schemaSQL: `
      CREATE TABLE movimientos (
        id INTEGER PRIMARY KEY,
        descripcion TEXT NOT NULL,
        monto REAL NOT NULL,
        fecha TEXT NOT NULL
      );

      INSERT INTO movimientos (id, descripcion, monto, fecha) VALUES
      (1, 'Compra de documentos', 1200, '1891-11-01'),
      (2, 'Pago de mensajero', 350, '1891-11-02'),
      (3, 'Alquiler de oficina', 750, '1891-11-03'),
      (4, 'Compra de equipos', 1800, '1891-11-04'),
      (5, 'Pago de informante', 450, '1891-11-05'),
      (6, 'Transporte clandestino', 950, '1891-11-06'),
      (7, 'Financiacion de operacion', 2500, '1891-11-07'),
      (8, 'Gastos administrativos', 200, '1891-11-08'),
      (9, 'Vigilancia especial', 650, '1891-11-09'),
      (10, 'Compra de suministros', 1000, '1891-11-10');
    `,

    solutionSQL: `
      SELECT
        id,
        descripcion,
        monto,
        CASE
          WHEN monto >= 1000 THEN 'CRITICO'
          WHEN monto >= 500 THEN 'ALTO'
          ELSE 'NORMAL'
        END AS clasificacion
      FROM movimientos
      ORDER BY monto DESC;
    `,

    ordered: true,

    hints: [
      'Utiliza CASE para crear una clasificación calculada.',
      'La primera condición debe evaluar monto >= 1000.',
      'La segunda condición debe evaluar monto >= 500. Finaliza con ELSE y END.',
      `SELECT id, descripcion, monto, CASE WHEN monto >= 1000 THEN 'CRITICO' WHEN monto >= 500 THEN 'ALTO' ELSE 'NORMAL' END AS clasificacion FROM movimientos ORDER BY monto DESC;`
    ]
  },

  // ==========================================================
  // CASO 6 - SUBCONSULTAS
  // ==========================================================
  {
    id: 'pro_11',
    season: 100,
    seasonTitle: 'Fase 2: Nivel Entrevistas',
    title: 'Los salarios por encima del promedio de Moriarty',

    briefing: `
      Londres, diciembre de 1891.

      Holmes ha descubierto que Moriarty mantiene una estructura de pagos
      para financiar a sus colaboradores.

      Sin embargo, existe una anomalía: algunos empleados reciben
      remuneraciones muy superiores al promedio de la organización.

      Para descubrir quiénes están recibiendo pagos extraordinarios,
      necesitamos calcular primero el salario promedio general y después
      identificar a todos los empleados que superan esa cantidad.

      Esta investigación requiere una consulta dentro de otra consulta.
    `,

    task: `
      **MISIÓN FINAL DE INVESTIGACIÓN**

      Identifica a los empleados cuyo salario sea superior al salario
      promedio de todos los empleados registrados.

      La consulta debe mostrar:

      1. El nombre del empleado.
      2. Su cargo.
      3. Su salario.

      El promedio debe calcularse directamente dentro de la consulta SQL,
      utilizando una subconsulta.

      No escribas manualmente el valor del promedio.

      Ordena los resultados por salario de mayor a menor.
    `,

    successMessage: `
      ¡Caso resuelto, detective!

      Has identificado a los empleados que reciben salarios superiores
      al promedio de la organización.

      Holmes ha confirmado que estos registros serán fundamentales
      para reconstruir la estructura financiera de Moriarty.

      La investigación continúa, pero has demostrado que puedes resolver
      consultas SQL propias de una entrevista técnica profesional.
    `,

    concept: `
      <h3>Subconsultas SQL</h3>

      Una subconsulta es una consulta SQL que se encuentra dentro
      de otra consulta.

      Se utiliza para calcular un resultado que posteriormente
      será utilizado por la consulta principal.

      Ejemplo:

      <pre>
SELECT
  nombre,
  salario
FROM empleados
WHERE salario > (
  SELECT AVG(salario)
  FROM empleados
);
      </pre>

      En este ejemplo:

      <strong>Consulta interna:</strong>

      <pre>
SELECT AVG(salario)
FROM empleados;
      </pre>

      Calcula el promedio de todos los salarios.

      <strong>Consulta externa:</strong>

      <pre>
SELECT nombre, salario
FROM empleados
WHERE salario > (...);
      </pre>

      Utiliza el promedio calculado para filtrar los empleados.

      Las subconsultas son especialmente útiles para comparar valores
      individuales con indicadores generales de una tabla.
    `,

    schemaSQL: `
      CREATE TABLE empleados (
        id INTEGER PRIMARY KEY,
        nombre TEXT NOT NULL,
        cargo TEXT NOT NULL,
        salario REAL NOT NULL,
        departamento TEXT NOT NULL
      );

      INSERT INTO empleados (id, nombre, cargo, salario, departamento) VALUES
      (1, 'Arthur Blake', 'Contador', 400, 'Contabilidad'),
      (2, 'Edward Smith', 'Mensajero', 200, 'Logistica'),
      (3, 'Charles Wilson', 'Director', 900, 'Administracion'),
      (4, 'Henry Collins', 'Vigilante', 300, 'Seguridad'),
      (5, 'Thomas Reed', 'Analista', 700, 'Investigacion'),
      (6, 'George Miller', 'Asistente', 250, 'Administracion'),
      (7, 'William Turner', 'Gerente', 1200, 'Administracion'),
      (8, 'Robert Harris', 'Auditor', 500, 'Contabilidad'),
      (9, 'James Cooper', 'Investigador', 650, 'Investigacion'),
      (10, 'Samuel White', 'Operador', 300, 'Logistica');
    `,

    solutionSQL: `
      SELECT
        nombre,
        cargo,
        salario
      FROM empleados
      WHERE salario > (
        SELECT AVG(salario)
        FROM empleados
      )
      ORDER BY salario DESC;
    `,

    ordered: true,

    hints: [
      'Necesitas calcular el promedio salarial utilizando AVG(salario).',
      'Coloca la consulta SELECT AVG(salario) FROM empleados dentro de WHERE.',
      'Utiliza el operador > para encontrar salarios superiores al promedio.',
      `SELECT nombre, cargo, salario FROM empleados WHERE salario > (SELECT AVG(salario) FROM empleados) ORDER BY salario DESC;`
    ]
  }

];

// ============================================================
// FIN DE LA FASE 2 - NIVEL ENTREVISTAS
// TOTAL: 6 CASOS PROFESIONALES
// TEMPORADA: 100
// ============================================================

// ============================================================
// EXCEL PRO ACADEMY
// FASE 2: NIVEL ENTREVISTAS
// CONTINUACIÓN: CASOS 7 AL 12
// NARRATIVA: SHERLOCK HOLMES Y EL ARCHIVO DE MORIARTY (1891)
// MOTOR: SQLite / sql.js
// ============================================================

const CASES_S2_CONTINUED = [

  // ==========================================================
  // CASO 7 - LEFT JOIN
  // ==========================================================
  {
    id: 'pro_12',
    season: 100,
    seasonTitle: 'Fase 2: Nivel Entrevistas',
    title: 'Los sospechosos que nunca recibieron pagos',

    briefing: `
      Londres, diciembre de 1891.

      Watson ha encontrado una lista de sospechosos vinculados con
      las operaciones de Moriarty.

      Sin embargo, al comparar los nombres con el libro de pagos,
      descubre que algunos sospechosos no tienen ninguna transacción registrada.

      Holmes considera que estas personas podrían ser intermediarios
      que todavía no han recibido instrucciones financieras.

      Necesitamos identificar tanto a quienes recibieron dinero
      como a quienes no tienen pagos registrados.
    `,

    task: `
      MISIÓN DE INVESTIGACIÓN:

      Relaciona las tablas sospechosos y pagos.

      Debes mostrar:

      1. El alias del sospechoso.
      2. El nombre de la operación.
      3. El monto recibido.

      Incluye todos los sospechosos, incluso aquellos que no tengan
      pagos registrados.

      Cuando no exista un pago, el resultado debe mostrar NULL
      en las columnas correspondientes.

      Ordena alfabéticamente por alias.
    `,

    successMessage: `
      ¡Excelente investigación!

      Has identificado a los sospechosos con actividad financiera
      y también a quienes todavía no aparecen en el libro de pagos.

      Holmes considera que estos últimos podrían ser piezas
      importantes de la organización.
    `,

    concept: `
      <h3>LEFT JOIN: conservar todos los registros de una tabla</h3>

      LEFT JOIN permite relacionar dos tablas conservando todos
      los registros de la tabla situada a la izquierda.

      <pre>
SELECT
  s.alias,
  p.operacion,
  p.monto
FROM sospechosos s
LEFT JOIN pagos p
  ON s.id = p.sospechoso_id;
      </pre>

      Diferencias:

      <ul>
        <li><code>INNER JOIN</code>: devuelve coincidencias.</li>
        <li><code>LEFT JOIN</code>: conserva todos los registros izquierdos.</li>
      </ul>

      Cuando no existe coincidencia, SQLite devuelve NULL
      en las columnas de la tabla derecha.

      <strong>Importante:</strong> una condición sobre la tabla derecha
      en WHERE puede eliminar los registros sin coincidencia.
    `,

    schemaSQL: `
      CREATE TABLE sospechosos (
        id INTEGER PRIMARY KEY,
        alias TEXT NOT NULL,
        nivel_riesgo TEXT NOT NULL
      );

      CREATE TABLE pagos (
        id INTEGER PRIMARY KEY,
        sospechoso_id INTEGER NOT NULL,
        operacion TEXT NOT NULL,
        monto REAL NOT NULL,
        FOREIGN KEY (sospechoso_id) REFERENCES sospechosos(id)
      );

      INSERT INTO sospechosos (id, alias, nivel_riesgo) VALUES
      (1, 'El Cuervo', 'Alto'),
      (2, 'La Sombra', 'Medio'),
      (3, 'El Zorro', 'Alto'),
      (4, 'El Relojero', 'Bajo'),
      (5, 'El Fantasma', 'Alto'),
      (6, 'El Escribano', 'Medio');

      INSERT INTO pagos (id, sospechoso_id, operacion, monto) VALUES
      (1, 1, 'Operacion Nocturna', 1200),
      (2, 2, 'Entrega de documentos', 450),
      (3, 1, 'Compra de informacion', 800),
      (4, 3, 'Operacion Norte', 2000),
      (5, 5, 'Pago de informante', 700);
    `,

    solutionSQL: `
      SELECT
        s.alias,
        p.operacion,
        p.monto
      FROM sospechosos AS s
      LEFT JOIN pagos AS p
        ON s.id = p.sospechoso_id
      ORDER BY s.alias ASC;
    `,

    ordered: true,

    hints: [
      'Necesitas conservar todos los sospechosos, tengan o no pagos.',
      'Utiliza LEFT JOIN en lugar de INNER JOIN.',
      'La relación se establece mediante s.id = p.sospechoso_id.',
      `SELECT s.alias, p.operacion, p.monto FROM sospechosos AS s LEFT JOIN pagos AS p ON s.id = p.sospechoso_id ORDER BY s.alias ASC;`
    ]
  },

  // ==========================================================
  // CASO 8 - DISTINCT
  // ==========================================================
  {
    id: 'pro_13',
    season: 100,
    seasonTitle: 'Fase 2: Nivel Entrevistas',
    title: 'Los lugares secretos de Moriarty',

    briefing: `
      Londres, diciembre de 1891.

      Un mensajero ha entregado a Holmes un registro de visitas
      realizadas por los colaboradores de Moriarty.

      El documento contiene múltiples visitas a los mismos lugares.

      Holmes necesita conocer todos los lugares diferentes
      que aparecen en el expediente para organizar una operación
      de vigilancia simultánea.

      No debemos entregar una lista con direcciones repetidas.
    `,

    task: `
      MISIÓN DE VIGILANCIA:

      Consulta la tabla visitas y obtiene una lista de todos
      los lugares diferentes registrados.

      Debes mostrar:

      1. El nombre del lugar.

      No deben aparecer ubicaciones duplicadas.

      Ordena los lugares alfabéticamente.
    `,

    successMessage: `
      ¡Ubicaciones identificadas!

      Has eliminado las repeticiones y reconstruido el mapa
      de los lugares utilizados por la organización.

      Holmes ha solicitado vigilancia inmediata en cada ubicación.
    `,

    concept: `
      <h3>DISTINCT: eliminar duplicados</h3>

      DISTINCT permite obtener valores únicos de una consulta.

      <pre>
SELECT DISTINCT lugar
FROM visitas;
      </pre>

      Si una ubicación aparece diez veces, DISTINCT la presenta
      una sola vez.

      También se puede combinar con ORDER BY:

      <pre>
SELECT DISTINCT lugar
FROM visitas
ORDER BY lugar ASC;
      </pre>

      Es importante recordar que DISTINCT considera la combinación
      de todas las columnas seleccionadas cuando se consultan
      varias columnas.
    `,

    schemaSQL: `
      CREATE TABLE visitas (
        id INTEGER PRIMARY KEY,
        agente TEXT NOT NULL,
        lugar TEXT NOT NULL,
        fecha TEXT NOT NULL
      );

      INSERT INTO visitas (id, agente, lugar, fecha) VALUES
      (1, 'Blake', 'Baker Street', '1891-11-01'),
      (2, 'Smith', 'Whitechapel', '1891-11-02'),
      (3, 'Wilson', 'Baker Street', '1891-11-03'),
      (4, 'Reed', 'Westminster', '1891-11-04'),
      (5, 'Blake', 'Whitechapel', '1891-11-05'),
      (6, 'Smith', 'The Docks', '1891-11-06'),
      (7, 'Collins', 'Westminster', '1891-11-07'),
      (8, 'Wilson', 'The Docks', '1891-11-08'),
      (9, 'Reed', 'Baker Street', '1891-11-09'),
      (10, 'Blake', 'The Docks', '1891-11-10');
    `,

    solutionSQL: `
      SELECT DISTINCT
        lugar
      FROM visitas
      ORDER BY lugar ASC;
    `,

    ordered: true,

    hints: [
      'La palabra clave para eliminar duplicados es DISTINCT.',
      'Selecciona únicamente la columna lugar.',
      'Combina DISTINCT con ORDER BY lugar ASC.',
      `SELECT DISTINCT lugar FROM visitas ORDER BY lugar ASC;`
    ]
  },

  // ==========================================================
  // CASO 9 - BETWEEN Y FECHAS
  // ==========================================================
  {
    id: 'pro_14',
    season: 100,
    seasonTitle: 'Fase 2: Nivel Entrevistas',
    title: 'La cronología de las operaciones clandestinas',

    briefing: `
      Londres, diciembre de 1891.

      Scotland Yard ha recuperado un diario que contiene
      las fechas de diferentes operaciones clandestinas.

      Holmes sospecha que durante la primera quincena de noviembre
      Moriarty organizó una serie de reuniones secretas.

      Debemos extraer exclusivamente los registros comprendidos
      entre el 1 y el 15 de noviembre de 1891.
    `,

    task: `
      MISIÓN CRONOLÓGICA:

      Consulta la tabla operaciones.

      Muestra:

      1. El identificador de la operación.
      2. La descripción.
      3. La fecha.
      4. El responsable.

      Incluye solamente las operaciones realizadas entre
      el 1 y el 15 de noviembre de 1891, incluyendo ambos días.

      Ordena los resultados por fecha ascendente.
    `,

    successMessage: `
      ¡Cronología reconstruida!

      Has delimitado correctamente el periodo de actividad
      de Moriarty.

      Holmes ha descubierto que varias operaciones importantes
      ocurrieron durante la primera quincena de noviembre.
    `,

    concept: `
      <h3>BETWEEN: filtrar intervalos</h3>

      BETWEEN permite consultar valores comprendidos entre
      dos límites, incluyendo ambos extremos.

      <pre>
SELECT *
FROM operaciones
WHERE fecha BETWEEN '1891-11-01' AND '1891-11-15';
      </pre>

      Para trabajar correctamente con fechas en SQLite,
      se recomienda utilizar el formato ISO:

      <code>YYYY-MM-DD</code>

      BETWEEN también funciona con valores numéricos.

      Ejemplo:

      <pre>
WHERE monto BETWEEN 500 AND 1000;
      </pre>

      ORDER BY permite organizar cronológicamente los resultados.
    `,

    schemaSQL: `
      CREATE TABLE operaciones (
        id INTEGER PRIMARY KEY,
        descripcion TEXT NOT NULL,
        fecha TEXT NOT NULL,
        responsable TEXT NOT NULL
      );

      INSERT INTO operaciones (id, descripcion, fecha, responsable) VALUES
      (1, 'Reunion clandestina', '1891-11-01', 'Blake'),
      (2, 'Entrega de documentos', '1891-11-03', 'Smith'),
      (3, 'Compra de informacion', '1891-11-07', 'Wilson'),
      (4, 'Vigilancia nocturna', '1891-11-10', 'Reed'),
      (5, 'Transporte de paquetes', '1891-11-15', 'Collins'),
      (6, 'Operacion ferroviaria', '1891-11-16', 'Blake'),
      (7, 'Contacto secreto', '1891-11-20', 'Smith'),
      (8, 'Intercambio de mensajes', '1891-10-28', 'Wilson'),
      (9, 'Pago de informante', '1891-11-12', 'Reed'),
      (10, 'Reunion de emergencia', '1891-11-25', 'Collins');
    `,

    solutionSQL: `
      SELECT
        id,
        descripcion,
        fecha,
        responsable
      FROM operaciones
      WHERE fecha BETWEEN '1891-11-01' AND '1891-11-15'
      ORDER BY fecha ASC;
    `,

    ordered: true,

    hints: [
      'Debes filtrar la columna fecha.',
      'BETWEEN recibe una fecha inicial y una fecha final.',
      'Recuerda que BETWEEN incluye las dos fechas límite.',
      `SELECT id, descripcion, fecha, responsable FROM operaciones WHERE fecha BETWEEN '1891-11-01' AND '1891-11-15' ORDER BY fecha ASC;`
    ]
  },

  // ==========================================================
  // CASO 10 - UNION
  // ==========================================================
  {
    id: 'pro_15',
    season: 100,
    seasonTitle: 'Fase 2: Nivel Entrevistas',
    title: 'El registro unificado de los informantes',

    briefing: `
      Londres, diciembre de 1891.

      Holmes ha recibido dos listas independientes de colaboradores
      de Moriarty.

      La primera procede de una investigación en Londres.
      La segunda fue interceptada en una oficina de Liverpool.

      Ambas contienen nombres de personas que podrían pertenecer
      a la misma organización.

      Necesitamos consolidar las dos listas en un único registro,
      evitando repetir los nombres.
    `,

    task: `
      MISIÓN DE CONSOLIDACIÓN:

      Combina los nombres de las tablas informantes_londres
      e informantes_liverpool.

      El resultado debe contener:

      1. Una única columna llamada nombre.

      Debes eliminar los nombres duplicados y ordenar
      el resultado alfabéticamente.
    `,

    successMessage: `
      ¡Expediente consolidado!

      Has unificado correctamente los registros de ambas ciudades.

      Holmes ha descubierto que algunos colaboradores aparecen
      en las dos investigaciones, confirmando que existe
      una red de comunicación entre Londres y Liverpool.
    `,

    concept: `
      <h3>UNION: combinar resultados</h3>

      UNION permite combinar los resultados de dos o más consultas SELECT.

      <pre>
SELECT nombre FROM informantes_londres
UNION
SELECT nombre FROM informantes_liverpool;
      </pre>

      Requisitos:

      <ul>
        <li>Las consultas deben devolver la misma cantidad de columnas.</li>
        <li>Las columnas correspondientes deben tener tipos compatibles.</li>
      </ul>

      Diferencias:

      <ul>
        <li><code>UNION</code>: elimina duplicados.</li>
        <li><code>UNION ALL</code>: conserva duplicados.</li>
      </ul>

      ORDER BY se coloca al final de la consulta combinada.
    `,

    schemaSQL: `
      CREATE TABLE informantes_londres (
        id INTEGER PRIMARY KEY,
        nombre TEXT NOT NULL
      );

      CREATE TABLE informantes_liverpool (
        id INTEGER PRIMARY KEY,
        nombre TEXT NOT NULL
      );

      INSERT INTO informantes_londres (id, nombre) VALUES
      (1, 'Arthur Blake'),
      (2, 'Edward Smith'),
      (3, 'Charles Wilson'),
      (4, 'Thomas Reed'),
      (5, 'George Miller');

      INSERT INTO informantes_liverpool (id, nombre) VALUES
      (1, 'Edward Smith'),
      (2, 'William Turner'),
      (3, 'Robert Harris'),
      (4, 'Thomas Reed'),
      (5, 'James Cooper');
    `,

    solutionSQL: `
      SELECT nombre
      FROM informantes_londres

      UNION

      SELECT nombre
      FROM informantes_liverpool

      ORDER BY nombre ASC;
    `,

    ordered: true,

    hints: [
      'Debes combinar dos consultas SELECT.',
      'Utiliza UNION para unir los resultados sin duplicados.',
      'ORDER BY se escribe una sola vez, al final.',
      `SELECT nombre FROM informantes_londres UNION SELECT nombre FROM informantes_liverpool ORDER BY nombre ASC;`
    ]
  },

  // ==========================================================
  // CASO 11 - COALESCE
  // ==========================================================
  {
    id: 'pro_16',
    season: 100,
    seasonTitle: 'Fase 2: Nivel Entrevistas',
    title: 'Los pagos que desaparecieron del expediente',

    briefing: `
      Londres, diciembre de 1891.

      El archivo financiero de Moriarty presenta inconsistencias.

      Algunos registros tienen el campo de observaciones vacío
      y otros no contienen un responsable asignado.

      Holmes necesita preparar un informe que pueda ser interpretado
      por Scotland Yard sin confundir los valores NULL con información real.

      Tu trabajo consiste en presentar valores alternativos
      cuando los datos estén ausentes.
    `,

    task: `
      MISIÓN DE CALIDAD DE DATOS:

      Consulta todos los registros de la tabla pagos.

      Debes mostrar:

      1. El identificador del pago.
      2. El concepto.
      3. El responsable.
      4. Las observaciones.

      Cuando responsable sea NULL, muestra 'NO ASIGNADO'.

      Cuando observaciones sea NULL, muestra 'SIN OBSERVACIONES'.

      Ordena los resultados por identificador ascendente.
    `,

    successMessage: `
      ¡Informe depurado!

      Has normalizado correctamente los campos vacíos sin modificar
      la información original.

      Holmes ha autorizado utilizar este informe como documento
      oficial de la investigación.
    `,

    concept: `
      <h3>COALESCE: reemplazar valores NULL</h3>

      COALESCE devuelve el primer valor que no sea NULL
      de una lista de expresiones.

      <pre>
SELECT
  COALESCE(responsable, 'NO ASIGNADO')
FROM pagos;
      </pre>

      Si responsable contiene NULL, devuelve NO ASIGNADO.

      Si contiene un nombre, conserva el nombre original.

      Ejemplo con varias alternativas:

      <pre>
COALESCE(campo1, campo2, 'SIN DATOS')
      </pre>

      Esta función es útil para preparar reportes y mejorar
      la presentación de datos incompletos.

      Importante: COALESCE no modifica los datos almacenados,
      únicamente cambia el valor presentado en la consulta.
    `,

    schemaSQL: `
      CREATE TABLE pagos (
        id INTEGER PRIMARY KEY,
        concepto TEXT NOT NULL,
        responsable TEXT,
        observaciones TEXT,
        monto REAL NOT NULL
      );

      INSERT INTO pagos (id, concepto, responsable, observaciones, monto) VALUES
      (1, 'Compra de documentos', 'Arthur Blake', 'Pago autorizado', 500),
      (2, 'Transporte clandestino', NULL, 'Operacion nocturna', 850),
      (3, 'Pago de informante', 'Edward Smith', NULL, 400),
      (4, 'Compra de equipos', NULL, NULL, 1200),
      (5, 'Vigilancia especial', 'Charles Wilson', 'Seguimiento aprobado', 700),
      (6, 'Entrega de mensajes', 'Thomas Reed', NULL, 350);
    `,

    solutionSQL: `
      SELECT
        id,
        concepto,
        COALESCE(responsable, 'NO ASIGNADO') AS responsable,
        COALESCE(observaciones, 'SIN OBSERVACIONES') AS observaciones
      FROM pagos
      ORDER BY id ASC;
    `,

    ordered: true,

    hints: [
      'COALESCE permite reemplazar valores NULL en los resultados.',
      "Utiliza COALESCE(responsable, 'NO ASIGNADO').",
      "Aplica otra función COALESCE a observaciones con 'SIN OBSERVACIONES'.",
      `SELECT id, concepto, COALESCE(responsable, 'NO ASIGNADO') AS responsable, COALESCE(observaciones, 'SIN OBSERVACIONES') AS observaciones FROM pagos ORDER BY id ASC;`
    ]
  },

  // ==========================================================
  // CASO 12 - CONSULTAS CON CTE
  // ==========================================================
  {
    id: 'pro_17',
    season: 100,
    seasonTitle: 'Fase 2: Nivel Entrevistas',
    title: 'La estructura financiera de la organización',

    briefing: `
      Londres, diciembre de 1891.

      Holmes ha recibido el informe financiero más importante
      de toda la investigación.

      La documentación contiene pagos realizados por diferentes
      colaboradores de Moriarty.

      Scotland Yard necesita conocer cuánto dinero ha movido
      cada responsable y clasificar los resultados según
      el volumen total de sus operaciones.

      Para resolver el caso, Holmes propone organizar primero
      los cálculos en una consulta auxiliar y después utilizar
      esos resultados en una consulta principal.
    `,

    task: `
      MISIÓN DE ANÁLISIS PROFESIONAL:

      Calcula el total de pagos realizados por cada responsable.

      Primero agrupa los movimientos y calcula el total de cada uno.

      Después clasifica los resultados mediante estas reglas:

      - Total igual o superior a 1500: CRITICO.
      - Total igual o superior a 800: ALTO.
      - Total inferior a 800: NORMAL.

      El resultado debe mostrar:

      1. Responsable.
      2. Total pagado.
      3. Clasificación.

      Ordena por total pagado de mayor a menor.

      Debes utilizar una expresión WITH (CTE).
    `,

    successMessage: `
      ¡Investigación financiera completada!

      Has reconstruido los movimientos económicos de la organización
      y clasificado a sus principales responsables.

      Holmes ha confirmado que esta evidencia permitirá acercarse
      al centro financiero de la red de Moriarty.

      Has superado una prueba de análisis SQL de nivel avanzado.
    `,

    concept: `
      <h3>CTE: Common Table Expressions</h3>

      Una CTE permite crear un conjunto de resultados temporal
      que puede utilizarse dentro de una consulta SQL.

      Se define utilizando WITH.

      <pre>
WITH resumen AS (
  SELECT
    responsable,
    SUM(monto) AS total
  FROM pagos
  GROUP BY responsable
)
SELECT *
FROM resumen;
      </pre>

      Ventajas:

      <ul>
        <li>Organiza consultas complejas.</li>
        <li>Facilita la lectura del código.</li>
        <li>Permite separar cálculos de resultados finales.</li>
        <li>Puede combinarse con CASE, JOIN y agregaciones.</li>
      </ul>

      Una CTE no crea una tabla permanente.

      Su alcance corresponde a la instrucción SQL en la que se define.
    `,

    schemaSQL: `
      CREATE TABLE pagos (
        id INTEGER PRIMARY KEY,
        responsable TEXT NOT NULL,
        concepto TEXT NOT NULL,
        monto REAL NOT NULL,
        fecha TEXT NOT NULL
      );

      INSERT INTO pagos (id, responsable, concepto, monto, fecha) VALUES
      (1, 'Arthur Blake', 'Documentos', 600, '1891-11-01'),
      (2, 'Edward Smith', 'Mensajeria', 350, '1891-11-02'),
      (3, 'Arthur Blake', 'Informantes', 700, '1891-11-03'),
      (4, 'Charles Wilson', 'Equipamiento', 1200, '1891-11-04'),
      (5, 'Thomas Reed', 'Vigilancia', 450, '1891-11-05'),
      (6, 'Edward Smith', 'Transporte', 550, '1891-11-06'),
      (7, 'Charles Wilson', 'Operacion Norte', 900, '1891-11-07'),
      (8, 'Arthur Blake', 'Operacion Nocturna', 400, '1891-11-08'),
      (9, 'Thomas Reed', 'Informacion', 300, '1891-11-09'),
      (10, 'George Miller', 'Suministros', 250, '1891-11-10'),
      (11, 'Edward Smith', 'Documentacion', 200, '1891-11-11'),
      (12, 'George Miller', 'Mensajeria', 300, '1891-11-12');
    `,

    solutionSQL: `
      WITH resumen AS (
        SELECT
          responsable,
          SUM(monto) AS total_pagado
        FROM pagos
        GROUP BY responsable
      )
      SELECT
        responsable,
        total_pagado,
        CASE
          WHEN total_pagado >= 1500 THEN 'CRITICO'
          WHEN total_pagado >= 800 THEN 'ALTO'
          ELSE 'NORMAL'
        END AS clasificacion
      FROM resumen
      ORDER BY total_pagado DESC;
    `,

    ordered: true,

    hints: [
      'Comienza creando una CTE utilizando WITH resumen AS (...).',
      'Dentro de la CTE utiliza SUM(monto) y GROUP BY responsable.',
      'En la consulta principal utiliza CASE para clasificar total_pagado.',
      `WITH resumen AS (SELECT responsable, SUM(monto) AS total_pagado FROM pagos GROUP BY responsable) SELECT responsable, total_pagado, CASE WHEN total_pagado >= 1500 THEN 'CRITICO' WHEN total_pagado >= 800 THEN 'ALTO' ELSE 'NORMAL' END AS clasificacion FROM resumen ORDER BY total_pagado DESC;`
    ]
  }

];

// ============================================================
// FIN DE LA CONTINUACIÓN
// CASOS: pro_12 A pro_17
// TEMPORADA: 100
// ============================================================

// ============================================================
// EXCEL PRO ACADEMY
// FASE 2: NIVEL ENTREVISTAS
// CONTINUACIÓN: CASOS 13 AL 18
// NARRATIVA: SHERLOCK HOLMES Y EL ARCHIVO DE MORIARTY (1891)
// MOTOR: SQLite / sql.js
// ============================================================

const CASES_S2_ADVANCED = [

  // ==========================================================
  // CASO 13 - NOT EXISTS
  // ==========================================================
  {
    id: 'pro_18',
    season: 100,
    seasonTitle: 'Fase 2: Nivel Entrevistas',
    title: 'Los agentes que nunca participaron en operaciones',

    briefing: `
      Londres, diciembre de 1891.

      Holmes ha descubierto una lista de agentes que podrían
      estar relacionados con Moriarty.

      Sin embargo, algunos nombres nunca aparecen en los registros
      de operaciones clandestinas.

      Scotland Yard necesita identificar a los agentes que todavía
      no tienen ninguna actividad registrada.

      Esta información permitirá descubrir posibles infiltrados
      que permanecen ocultos dentro de la organización.
    `,

    task: `
      MISIÓN DE INVESTIGACIÓN:

      Identifica todos los agentes que no aparecen en la tabla operaciones.

      Muestra exclusivamente:

      1. El identificador del agente.
      2. El nombre del agente.
      3. Su especialidad.

      Utiliza una subconsulta con NOT EXISTS.

      Ordena los resultados alfabéticamente por nombre.
    `,

    successMessage: `
      ¡Agentes identificados!

      Has encontrado a los integrantes que todavía no aparecen
      en los registros de operaciones.

      Holmes sospecha que algunos de ellos están esperando
      instrucciones directas del profesor Moriarty.
    `,

    concept: `
      <h3>NOT EXISTS: encontrar registros sin coincidencia</h3>

      NOT EXISTS permite comprobar que una subconsulta no devuelve
      ningún registro.

      <pre>
SELECT *
FROM agentes a
WHERE NOT EXISTS (
  SELECT 1
  FROM operaciones o
  WHERE o.agente_id = a.id
);
      </pre>

      En este ejemplo:

      - La consulta externa recorre los agentes.
      - La subconsulta busca operaciones asociadas.
      - NOT EXISTS conserva los agentes sin operaciones.

      Es una herramienta muy útil para detectar registros
      sin relaciones en bases de datos.
    `,

    schemaSQL: `
      CREATE TABLE agentes (
        id INTEGER PRIMARY KEY,
        nombre TEXT NOT NULL,
        especialidad TEXT NOT NULL
      );

      CREATE TABLE operaciones (
        id INTEGER PRIMARY KEY,
        agente_id INTEGER NOT NULL,
        descripcion TEXT NOT NULL,
        FOREIGN KEY (agente_id) REFERENCES agentes(id)
      );

      INSERT INTO agentes (id, nombre, especialidad) VALUES
      (1, 'Arthur Blake', 'Contabilidad'),
      (2, 'Edward Smith', 'Mensajeria'),
      (3, 'Charles Wilson', 'Investigacion'),
      (4, 'Henry Collins', 'Seguridad'),
      (5, 'Thomas Reed', 'Vigilancia'),
      (6, 'George Miller', 'Logistica');

      INSERT INTO operaciones (id, agente_id, descripcion) VALUES
      (1, 1, 'Entrega de documentos'),
      (2, 2, 'Transporte de paquetes'),
      (3, 1, 'Pago de informantes'),
      (4, 5, 'Vigilancia nocturna');
    `,

    solutionSQL: `
      SELECT
        a.id,
        a.nombre,
        a.especialidad
      FROM agentes AS a
      WHERE NOT EXISTS (
        SELECT 1
        FROM operaciones AS o
        WHERE o.agente_id = a.id
      )
      ORDER BY a.nombre ASC;
    `,

    ordered: true,

    hints: [
      'Debes identificar agentes sin operaciones asociadas.',
      'Utiliza NOT EXISTS para comprobar que no existen registros relacionados.',
      'Relaciona operaciones.agente_id con agentes.id.',
      `SELECT a.id, a.nombre, a.especialidad FROM agentes AS a WHERE NOT EXISTS (SELECT 1 FROM operaciones AS o WHERE o.agente_id = a.id) ORDER BY a.nombre ASC;`
    ]
  },

  // ==========================================================
  // CASO 14 - IN Y SUBCONSULTAS
  // ==========================================================
  {
    id: 'pro_19',
    season: 100,
    seasonTitle: 'Fase 2: Nivel Entrevistas',
    title: 'Los colaboradores de las operaciones críticas',

    briefing: `
      Londres, diciembre de 1891.

      Scotland Yard ha clasificado algunas operaciones como críticas.

      Holmes necesita identificar a todos los agentes que participaron
      en operaciones cuyo nivel de riesgo fue considerado CRITICO.

      Los registros están separados en dos tablas y debemos utilizar
      una consulta interna para localizar los identificadores
      de los agentes involucrados.
    `,

    task: `
      MISIÓN DE INVESTIGACIÓN:

      Identifica los agentes que participaron en operaciones
      clasificadas como CRITICO.

      Muestra:

      1. El nombre del agente.
      2. Su especialidad.

      Utiliza IN junto con una subconsulta.

      No deben aparecer agentes que solamente participaron
      en operaciones de riesgo bajo o medio.

      Ordena por nombre ascendente.
    `,

    successMessage: `
      ¡Red de colaboradores identificada!

      Has localizado a los agentes que participaron en las
      operaciones más peligrosas de Moriarty.

      Holmes ha solicitado vigilancia especial sobre estos individuos.
    `,

    concept: `
      <h3>IN: buscar valores dentro de un conjunto</h3>

      IN permite verificar si un valor pertenece a una lista
      de resultados.

      <pre>
SELECT nombre
FROM agentes
WHERE id IN (
  SELECT agente_id
  FROM operaciones
  WHERE riesgo = 'CRITICO'
);
      </pre>

      La consulta interna devuelve una lista de identificadores.

      La consulta externa utiliza esa lista para seleccionar
      los agentes correspondientes.

      IN puede utilizarse con listas de valores o subconsultas.
    `,

    schemaSQL: `
      CREATE TABLE agentes (
        id INTEGER PRIMARY KEY,
        nombre TEXT NOT NULL,
        especialidad TEXT NOT NULL
      );

      CREATE TABLE operaciones (
        id INTEGER PRIMARY KEY,
        agente_id INTEGER NOT NULL,
        descripcion TEXT NOT NULL,
        riesgo TEXT NOT NULL,
        FOREIGN KEY (agente_id) REFERENCES agentes(id)
      );

      INSERT INTO agentes (id, nombre, especialidad) VALUES
      (1, 'Arthur Blake', 'Contabilidad'),
      (2, 'Edward Smith', 'Mensajeria'),
      (3, 'Charles Wilson', 'Investigacion'),
      (4, 'Henry Collins', 'Seguridad'),
      (5, 'Thomas Reed', 'Vigilancia'),
      (6, 'George Miller', 'Logistica');

      INSERT INTO operaciones (id, agente_id, descripcion, riesgo) VALUES
      (1, 1, 'Compra de informacion', 'CRITICO'),
      (2, 2, 'Entrega de documentos', 'BAJO'),
      (3, 3, 'Operacion ferroviaria', 'CRITICO'),
      (4, 4, 'Vigilancia urbana', 'MEDIO'),
      (5, 5, 'Operacion nocturna', 'CRITICO'),
      (6, 6, 'Transporte de suministros', 'BAJO'),
      (7, 2, 'Contacto clandestino', 'CRITICO');
    `,

    solutionSQL: `
      SELECT
        nombre,
        especialidad
      FROM agentes
      WHERE id IN (
        SELECT agente_id
        FROM operaciones
        WHERE riesgo = 'CRITICO'
      )
      ORDER BY nombre ASC;
    `,

    ordered: true,

    hints: [
      'Primero identifica los agentes de las operaciones críticas.',
      'La consulta interna debe devolver agente_id.',
      "Utiliza WHERE id IN (subconsulta) y filtra riesgo = 'CRITICO'.",
      `SELECT nombre, especialidad FROM agentes WHERE id IN (SELECT agente_id FROM operaciones WHERE riesgo = 'CRITICO') ORDER BY nombre ASC;`
    ]
  },

  // ==========================================================
  // CASO 15 - UPDATE
  // ==========================================================
  {
    id: 'pro_20',
    season: 100,
    seasonTitle: 'Fase 2: Nivel Entrevistas',
    title: 'Modificar el nivel de alerta de los sospechosos',

    briefing: `
      Londres, diciembre de 1891.

      Un nuevo informe de inteligencia ha confirmado que algunos
      sospechosos han incrementado su participación en las actividades
      de Moriarty.

      Holmes ha autorizado actualizar su nivel de alerta en el
      registro central de Scotland Yard.

      Debes modificar únicamente los registros que cumplan
      las condiciones establecidas por el investigador.
    `,

    task: `
      MISIÓN DE ACTUALIZACIÓN:

      Actualiza el nivel_riesgo a 'CRITICO' para todos los sospechosos
      cuyo nivel actual sea 'ALTO'.

      La tabla contiene los siguientes campos:

      id, nombre y nivel_riesgo.

      Utiliza UPDATE con WHERE.

      Después de realizar la actualización, ejecuta una consulta SELECT
      para comprobar los resultados.
    `,

    successMessage: `
      ¡Registro actualizado!

      Los sospechosos de riesgo alto han sido reclasificados
      como críticos.

      Scotland Yard ya dispone de una lista actualizada
      para coordinar sus operaciones.
    `,

    concept: `
      <h3>UPDATE: modificar registros</h3>

      UPDATE permite cambiar los valores almacenados en una tabla.

      <pre>
UPDATE sospechosos
SET nivel_riesgo = 'CRITICO'
WHERE nivel_riesgo = 'ALTO';
      </pre>

      Componentes:

      - UPDATE: indica la tabla que se actualizará.
      - SET: define el nuevo valor.
      - WHERE: establece qué registros se modificarán.

      <strong>Advertencia:</strong>

      Si omites WHERE, SQLite actualizará todos los registros
      de la tabla.

      Es recomendable verificar los datos después de ejecutar
      una actualización.
    `,

    schemaSQL: `
      CREATE TABLE sospechosos (
        id INTEGER PRIMARY KEY,
        nombre TEXT NOT NULL,
        nivel_riesgo TEXT NOT NULL
      );

      INSERT INTO sospechosos (id, nombre, nivel_riesgo) VALUES
      (1, 'Arthur Blake', 'ALTO'),
      (2, 'Edward Smith', 'MEDIO'),
      (3, 'Charles Wilson', 'ALTO'),
      (4, 'Henry Collins', 'BAJO'),
      (5, 'Thomas Reed', 'ALTO'),
      (6, 'George Miller', 'MEDIO');
    `,

    solutionSQL: `
      UPDATE sospechosos
      SET nivel_riesgo = 'CRITICO'
      WHERE nivel_riesgo = 'ALTO';

      SELECT
        id,
        nombre,
        nivel_riesgo
      FROM sospechosos
      ORDER BY id ASC;
    `,

    ordered: true,

    hints: [
      'Utiliza UPDATE sospechosos.',
      "SET permite asignar el nuevo valor 'CRITICO'.",
      "No olvides WHERE nivel_riesgo = 'ALTO'.",
      `UPDATE sospechosos SET nivel_riesgo = 'CRITICO' WHERE nivel_riesgo = 'ALTO'; SELECT id, nombre, nivel_riesgo FROM sospechosos ORDER BY id ASC;`
    ]
  },

  // ==========================================================
  // CASO 16 - DELETE
  // ==========================================================
  {
    id: 'pro_21',
    season: 100,
    seasonTitle: 'Fase 2: Nivel Entrevistas',
    title: 'Eliminar registros falsificados del archivo',

    briefing: `
      Londres, diciembre de 1891.

      Holmes ha descubierto que un infiltrado introdujo registros
      falsificados en el archivo de operaciones.

      El análisis ha confirmado que los registros marcados
      como ANULADO no pertenecen a operaciones reales.

      Scotland Yard solicita eliminar exclusivamente esos registros
      de la tabla temporal de investigación.
    `,

    task: `
      MISIÓN DE DEPURACIÓN:

      Elimina de la tabla operaciones todos los registros
      cuyo estado sea 'ANULADO'.

      Después de ejecutar DELETE, consulta nuevamente la tabla
      para comprobar que únicamente permanecen los registros válidos.

      Muestra:

      1. El identificador.
      2. La descripción.
      3. El estado.

      Ordena por identificador ascendente.
    `,

    successMessage: `
      ¡Archivo depurado!

      Los registros falsificados han sido retirados correctamente.

      Holmes ha confirmado que la documentación restante
      puede utilizarse como evidencia de investigación.
    `,

    concept: `
      <h3>DELETE: eliminar registros</h3>

      DELETE permite eliminar registros de una tabla.

      <pre>
DELETE FROM operaciones
WHERE estado = 'ANULADO';
      </pre>

      La cláusula WHERE determina qué filas serán eliminadas.

      Sin WHERE se eliminan todos los registros de la tabla,
      aunque la estructura de la tabla permanece.

      Antes de ejecutar DELETE en una base de datos real,
      es recomendable verificar los registros afectados mediante SELECT.
    `,

    schemaSQL: `
      CREATE TABLE operaciones (
        id INTEGER PRIMARY KEY,
        descripcion TEXT NOT NULL,
        estado TEXT NOT NULL
      );

      INSERT INTO operaciones (id, descripcion, estado) VALUES
      (1, 'Entrega de documentos', 'VALIDO'),
      (2, 'Compra de informacion', 'ANULADO'),
      (3, 'Vigilancia nocturna', 'VALIDO'),
      (4, 'Registro falsificado', 'ANULADO'),
      (5, 'Transporte clandestino', 'VALIDO'),
      (6, 'Operacion ferroviaria', 'VALIDO'),
      (7, 'Documento adulterado', 'ANULADO');
    `,

    solutionSQL: `
      DELETE FROM operaciones
      WHERE estado = 'ANULADO';

      SELECT
        id,
        descripcion,
        estado
      FROM operaciones
      ORDER BY id ASC;
    `,

    ordered: true,

    hints: [
      'Utiliza DELETE FROM para indicar la tabla.',
      "La condición debe identificar estado = 'ANULADO'.",
      'Después del DELETE, utiliza SELECT para verificar los registros restantes.',
      `DELETE FROM operaciones WHERE estado = 'ANULADO'; SELECT id, descripcion, estado FROM operaciones ORDER BY id ASC;`
    ]
  },

  // ==========================================================
  // CASO 17 - FUNCIONES DE TEXTO
  // ==========================================================
  {
    id: 'pro_22',
    season: 100,
    seasonTitle: 'Fase 2: Nivel Entrevistas',
    title: 'Descifrar los códigos de los mensajes secretos',

    briefing: `
      Londres, diciembre de 1891.

      Holmes ha interceptado una serie de mensajes utilizados
      por los mensajeros de Moriarty.

      Los documentos contienen códigos de identificación
      y nombres escritos de manera inconsistente.

      Necesitamos normalizar la información para facilitar
      el cruce con otros archivos policiales.
    `,

    task: `
      MISIÓN DE NORMALIZACIÓN:

      Consulta la tabla mensajes y transforma la información.

      Muestra:

      1. El código original.
      2. El código convertido a mayúsculas.
      3. El nombre del remitente convertido a minúsculas.
      4. La cantidad de caracteres del código.

      Utiliza las funciones UPPER, LOWER y LENGTH.

      Ordena por identificador ascendente.
    `,

    successMessage: `
      ¡Mensajes normalizados!

      Los códigos ahora tienen un formato uniforme y pueden
      cruzarse con el archivo de comunicaciones de Scotland Yard.

      Holmes ha encontrado una coincidencia entre dos mensajes
      que podrían proceder del mismo intermediario.
    `,

    concept: `
      <h3>Funciones de texto en SQLite</h3>

      SQLite incluye diferentes funciones para manipular cadenas.

      <ul>
        <li><code>UPPER()</code>: convierte texto a mayúsculas.</li>
        <li><code>LOWER()</code>: convierte texto a minúsculas.</li>
        <li><code>LENGTH()</code>: devuelve la longitud del texto.</li>
        <li><code>TRIM()</code>: elimina espacios al inicio y al final.</li>
        <li><code>SUBSTR()</code>: extrae una parte de una cadena.</li>
      </ul>

      Ejemplo:

      <pre>
SELECT
  UPPER(codigo),
  LOWER(remitente),
  LENGTH(codigo)
FROM mensajes;
      </pre>

      Estas funciones ayudan a normalizar información
      y preparar los datos para posteriores análisis.
    `,

    schemaSQL: `
      CREATE TABLE mensajes (
        id INTEGER PRIMARY KEY,
        codigo TEXT NOT NULL,
        remitente TEXT NOT NULL
      );

      INSERT INTO mensajes (id, codigo, remitente) VALUES
      (1, 'msg-001', 'ARTHUR BLAKE'),
      (2, 'msg-002', 'Edward Smith'),
      (3, 'op-1891', 'CHARLES WILSON'),
      (4, 'sec-045', 'Thomas Reed'),
      (5, 'msg-778', 'GEORGE MILLER'),
      (6, 'op-0021', 'Henry Collins');
    `,

    solutionSQL: `
      SELECT
        codigo,
        UPPER(codigo) AS codigo_mayusculas,
        LOWER(remitente) AS remitente_minusculas,
        LENGTH(codigo) AS longitud_codigo
      FROM mensajes
      ORDER BY id ASC;
    `,

    ordered: true,

    hints: [
      'UPPER convierte una cadena a mayúsculas.',
      'LOWER convierte una cadena a minúsculas.',
      'LENGTH devuelve la cantidad de caracteres.',
      `SELECT codigo, UPPER(codigo) AS codigo_mayusculas, LOWER(remitente) AS remitente_minusculas, LENGTH(codigo) AS longitud_codigo FROM mensajes ORDER BY id ASC;`
    ]
  },

  // ==========================================================
  // CASO 18 - WINDOW FUNCTIONS
  // ==========================================================
  {
    id: 'pro_23',
    season: 100,
    seasonTitle: 'Fase 2: Nivel Entrevistas',
    title: 'El ranking de los principales financiadores',

    briefing: `
      Londres, diciembre de 1891.

      Holmes ha conseguido acceder al registro completo de pagos
      de la organización de Moriarty.

      El detective necesita identificar a los responsables
      que han movilizado mayores cantidades de dinero.

      Scotland Yard solicita un ranking financiero que permita
      comparar los pagos realizados por cada responsable.

      Esta vez no basta con agrupar los datos:
      debemos utilizar funciones analíticas para clasificar
      los resultados sin perder los registros individuales.
    `,

    task: `
      MISIÓN DE ANÁLISIS AVANZADO:

      Genera un ranking de los pagos registrados.

      La consulta debe mostrar:

      1. El responsable.
      2. El concepto del pago.
      3. El monto.
      4. La posición del pago dentro del ranking.

      Utiliza la función RANK() OVER.

      El ranking debe calcularse de mayor a menor monto.

      Si dos pagos tienen el mismo monto, deben compartir posición.

      Ordena la presentación por monto descendente y después
      por identificador ascendente.
    `,

    successMessage: `
      ¡Ranking financiero generado!

      Has reconstruido la jerarquía de movimientos económicos
      de la organización.

      Holmes considera que los pagos de mayor cuantía pueden
      revelar las operaciones más importantes de Moriarty.

      Has alcanzado el nivel de consultas analíticas avanzadas.
    `,

    concept: `
      <h3>Window Functions: funciones de ventana</h3>

      Las funciones de ventana permiten realizar cálculos
      sobre conjuntos de registros relacionados sin agruparlos
      en una sola fila.

      Ejemplo:

      <pre>
SELECT
  responsable,
  monto,
  RANK() OVER (
    ORDER BY monto DESC
  ) AS posicion
FROM pagos;
      </pre>

      Funciones habituales:

      <ul>
        <li><code>ROW_NUMBER()</code>: asigna una posición única.</li>
        <li><code>RANK()</code>: asigna posiciones y permite empates.</li>
        <li><code>DENSE_RANK()</code>: asigna posiciones sin saltos.</li>
        <li><code>SUM() OVER</code>: calcula acumulados o totales de ventana.</li>
        <li><code>AVG() OVER</code>: calcula promedios de ventana.</li>
      </ul>

      La cláusula OVER define la ventana de análisis.

      SQLite admite funciones de ventana desde la versión 3.25.0.
    `,

    schemaSQL: `
      CREATE TABLE pagos (
        id INTEGER PRIMARY KEY,
        responsable TEXT NOT NULL,
        concepto TEXT NOT NULL,
        monto REAL NOT NULL
      );

      INSERT INTO pagos (id, responsable, concepto, monto) VALUES
      (1, 'Arthur Blake', 'Documentos', 1500),
      (2, 'Edward Smith', 'Mensajeria', 450),
      (3, 'Charles Wilson', 'Equipamiento', 2200),
      (4, 'Thomas Reed', 'Vigilancia', 900),
      (5, 'George Miller', 'Suministros', 450),
      (6, 'Arthur Blake', 'Informantes', 1800),
      (7, 'Edward Smith', 'Transporte', 1200),
      (8, 'Charles Wilson', 'Operacion Norte', 2200),
      (9, 'Thomas Reed', 'Informacion', 700),
      (10, 'George Miller', 'Documentacion', 300);
    `,

    solutionSQL: `
      SELECT
        responsable,
        concepto,
        monto,
        RANK() OVER (
          ORDER BY monto DESC
        ) AS posicion
      FROM pagos
      ORDER BY monto DESC, id ASC;
    `,

    ordered: true,

    hints: [
      'Debes utilizar RANK() OVER para calcular la posición.',
      'La ventana debe ordenar los montos de mayor a menor.',
      'Utiliza ORDER BY monto DESC dentro de OVER y también ordena la salida.',
      `SELECT responsable, concepto, monto, RANK() OVER (ORDER BY monto DESC) AS posicion FROM pagos ORDER BY monto DESC, id ASC;`
    ]
  }

];

// ============================================================
// FIN DE LA CONTINUACIÓN
// CASOS: pro_18 A pro_23
// TEMPORADA: 100
// ============================================================