// ─────────────────────────────────────────────
// EXPEDIENTE MORIARTY: EL ARCHIVO BABBAGE (T3)
// ─────────────────────────────────────────────
const CASES_T3 = [
  // ─── TEMPORADA 13: EL REGRESO ───
  {
    id: 's13c1', season: 13, seasonTitle: 'El Regreso de Holmes', title: 'El nudo en el hilo',
    briefing: 'Tres años después de Reichenbach. Holmes ha regresado. El dinero de la red de Moriarty fue invertido en una nueva máquina de cálculo, la "Máquina de Babbage". El gobierno la usa, pero alguien ha estado alterando los registros. Hay valores nulos que ocultan transacciones, y necesitamos mostrarlos como "0" para que los contables no sospechen.',
    task: 'Muestra el id de la transacción y el monto. Si el monto es NULL, debe mostrarse como 0 (cero). Renombra la columna calculada como monto_final.',
    successMessage: '✅ Has limpiado los registros. Los ceros ocultaban transferencias que iban directamente a la cuenta de un senador.',
    concept: `🎓 <strong>Técnica de hoy: COALESCE.</strong>
      A veces los datos vienen con <code>NULL</code>, lo que rompe las sumas. <code>COALESCE</code> toma el primer valor no nulo de una lista.
      <ul>
        <li><code>COALESCE(columna, 0)</code> convierte NULL en 0.</li>
        <li><code>COALESCE(columna, 'Sin asignar')</code> rellena textos vacíos.</li>
      </ul>
      <pre>SELECT columna1,
       COALESCE(columna2, 0) AS alias
FROM nombre_tabla;</pre>`,
    schemaSQL: `CREATE TABLE transacciones (id INTEGER PRIMARY KEY, monto REAL);
      INSERT INTO transacciones VALUES (1, 150.00), (2, NULL), (3, 300.50), (4, NULL);`,
    solutionSQL: "SELECT id, COALESCE(monto, 0) AS monto_final FROM transacciones;",
    ordered: false,
    hints: ['Usa la función COALESCE(monto, 0).', 'Renombra la columna con AS monto_final.', 'SELECT id, COALESCE(monto, 0) AS monto_final FROM transacciones;']
  },
  {
    id: 's13c2', season: 13, seasonTitle: 'El Regreso de Holmes', title: 'El cifrado de la máquina',
    briefing: 'La máquina de Babbage encripta los mensajes usando números. Si un número de mensaje ya existe en la tabla de códigos, sabes que es un mensaje de la red. Necesitamos filtrar los mensajes de la máquina que tengan un código registrado en la red, para no perder tiempo descifrando el resto.',
    task: 'Muestra el ID del mensaje y su texto, solo si su ID existe en la tabla de códigos.',
    successMessage: '✅ Tienes los mensajes clave. La red está usando el mismo cifrado que usaba Moriarty.',
    concept: `🎓 <strong>Técnica de hoy: EXISTS.</strong>
      A veces es más eficiente comprobar si algo existe en otra tabla en lugar de hacer un JOIN que multiplica filas.
      <ul>
        <li><code>WHERE EXISTS (SELECT 1 FROM ...)</code> devuelve verdadero si la subconsulta devuelve al menos una fila.</li>
      </ul>
      <pre>SELECT columna1
FROM tabla_principal t
WHERE EXISTS (
  SELECT 1 FROM otra_tabla o WHERE o.id = t.id
);</pre>`,
    schemaSQL: `CREATE TABLE mensajes_maquina (id INTEGER PRIMARY KEY, texto TEXT);
      CREATE TABLE codigos_red (id INTEGER PRIMARY KEY, descripcion TEXT);
      INSERT INTO mensajes_maquina VALUES (101, '010110'), (102, '110001'), (103, '111000');
      INSERT INTO codigos_red VALUES (101, 'Clave Alpha'), (103, 'Clave Omega');`,
    solutionSQL: "SELECT id, texto FROM mensajes_maquina m WHERE EXISTS (SELECT 1 FROM codigos_red c WHERE c.id = m.id);",
    ordered: false,
    hints: ['Usa WHERE EXISTS (SELECT 1 FROM codigos_red c WHERE c.id = m.id).', 'Selecciona id y texto de mensajes_maquina.', 'SELECT id, texto FROM mensajes_maquina m WHERE EXISTS (SELECT 1 FROM codigos_red c WHERE c.id = m.id);']
  },
  // ─── TEMPORADA 14: EL GOBIERNO ───
  {
    id: 's14c1', season: 14, seasonTitle: 'Sombras en el Parlamento', title: 'El escaño vacío',
    briefing: 'La red ha infiltrado el parlamento. Tienes la lista de todos los parlamentarios y la lista de los que asistieron a la votación secreta. Necesitas descubrir quiénes de la lista general NO asistieron. ¿Quiénes tienen una coartada falsa?',
    task: 'Muestra los nombres de los parlamentarios que NO están en la tabla de asistentes.',
    successMessage: '✅ Tienes a los ausentes. El parlamentario que falta es el que estaba manipulando la máquina esa noche.',
    concept: `🎓 <strong>Técnica de hoy: EXCEPT (Diferencia de conjuntos).</strong>
      <ul>
        <li><code>EXCEPT</code> devuelve las filas de la primera consulta que NO están en la segunda.</li>
        <li>Es como hacer una resta matemática entre dos tablas.</li>
        <li>Ambas consultas deben tener el mismo número de columnas.</li>
      </ul>
      <pre>SELECT nombre FROM tabla_A
EXCEPT
SELECT nombre FROM tabla_B;</pre>`,
    schemaSQL: `CREATE TABLE parlamentarios (id INTEGER PRIMARY KEY, nombre TEXT);
      CREATE TABLE asistentes (id INTEGER PRIMARY KEY, nombre TEXT);
      INSERT INTO parlamentarios VALUES (1, 'Lord Gray'), (2, 'Sir William'), (3, 'Lord Blackwood II'), (4, 'Dama White');
      INSERT INTO asistentes VALUES (1, 'Lord Gray'), (2, 'Sir William'), (3, 'Dama White');`,
    solutionSQL: "SELECT nombre FROM parlamentarios EXCEPT SELECT nombre FROM asistentes;",
    ordered: false,
    hints: ['Usa EXCEPT entre dos SELECT.', 'Selecciona solo el nombre en ambas consultas.', 'SELECT nombre FROM parlamentarios EXCEPT SELECT nombre FROM asistentes;']
  },
  {
    id: 's14c2', season: 14, seasonTitle: 'Sombras en el Parlamento', title: 'El fraude de las máquinas',
    briefing: 'La máquina de Babbage registra las cajas fuertes que se abren y se cierran. El sistema registra una apertura con un ID, pero a veces se registra el cierre con el mismo ID. Necesitas encontrar las cajas fuertes que fueron abiertas pero NUNCA cerradas.',
    task: 'Muestra el id y el nombre de la caja fuerte que no tiene un registro de cierre.',
    successMessage: '✅ ¡Alguien dejó la caja fuerte principal abierta! Los documentos sobre la red están ahí dentro.',
    concept: `🎓 <strong>Técnica de hoy: LEFT JOIN vs IN / EXISTS.</strong>
      Para encontrar registros huérfanos (abiertos pero no cerrados), el <code>LEFT JOIN</code> es tu mejor herramienta.
      <ul>
        <li>El <code>LEFT JOIN</code> busca en la tabla A (aperturas) y trata de encontrar su par en la tabla B (cierres).</li>
        <li>Si no lo encuentra, el lado B queda en <code>NULL</code>.</li>
      </ul>
      <pre>SELECT a.id, a.nombre
FROM tabla_a a
LEFT JOIN tabla_b b ON a.id = b.id
WHERE b.id IS NULL;</pre>`,
    schemaSQL: `CREATE TABLE aperturas (id INTEGER PRIMARY KEY, nombre TEXT);
      CREATE TABLE cierres (id INTEGER PRIMARY KEY, id_apertura INTEGER);
      INSERT INTO aperturas VALUES (1, 'Caja Principal'), (2, 'Caja Secundaria'), (3, 'Caja del Director');
      INSERT INTO cierres VALUES (1, 1), (2, 2);`,
    solutionSQL: "SELECT a.id, a.nombre FROM aperturas a LEFT JOIN cierres c ON a.id = c.id_apertura WHERE c.id IS NULL;",
    ordered: false,
    hints: ['Haz un LEFT JOIN entre aperturas y cierres.', 'Busca los que tienen el id de cierre NULL.', 'SELECT a.id, a.nombre FROM aperturas a LEFT JOIN cierres c ON a.id = c.id_apertura WHERE c.id IS NULL;']
  },
  // ─── TEMPORADA 15: EL FINAL DEL JUEGO ───
  {
    id: 's15c1', season: 15, seasonTitle: 'El Último Acto', title: 'La línea de tiempo',
    briefing: 'Esto es el final. Has encontrado el registro de entradas al edificio de la máquina. Los conspiradores entraron uno tras otro. Necesitas calcular el tiempo que pasó entre cada entrada y la anterior para saber si hubo una reunión secreta rápida o si alguien estuvo vigilando durante horas.',
    task: 'Muestra el nombre del sospechoso, su hora de entrada, y la diferencia en minutos con respecto a la entrada anterior. (El primero no tendrá diferencia, mostrará NULL). Ordena por hora.',
    successMessage: '✅ La diferencia de tiempo revela la reunión. El sospechoso 2 esperó 45 minutos a que el sospechoso 1 saliera. La red está desmantelada. Caso cerrado para siempre.',
    concept: `🎓 <strong>Técnica final: LAG (Funciones de ventana con desplazamiento).</strong>
      <code>LAG()</code> te permite mirar la fila <strong>anterior</strong> en el mismo conjunto de resultados sin colapsar las filas.
      <ul>
        <li><code>LAG(columna) OVER (ORDER BY columna_orden)</code> trae el valor anterior.</li>
        <li>Para calcular diferencias de tiempo, combínalo con <code>julianday()</code>.</li>
      </ul>
      <pre>SELECT nombre,
       hora,
       (julianday(hora) - julianday(LAG(hora) OVER(ORDER BY hora))) * 1440 AS minutos_diferencia
FROM tabla;</pre>`,
    schemaSQL: `CREATE TABLE entradas (id INTEGER PRIMARY KEY, sospechoso TEXT, hora TEXT);
      INSERT INTO entradas VALUES 
      (1, 'El Cuervo', '1895-01-01 10:00:00'), 
      (2, 'Sebastian Moran', '1895-01-01 10:45:00'), 
      (3, 'Moriarty (Falso)', '1895-01-01 12:00:00');`,
    solutionSQL: "SELECT sospechoso, hora, (julianday(hora) - julianday(LAG(hora) OVER(ORDER BY hora))) * 1440 AS minutos_diferencia FROM entradas ORDER BY hora;",
    ordered: true,
    hints: ['Usa la función LAG(hora) OVER(ORDER BY hora).', 'Réstale a julianday(hora) el valor de LAG.', 'Multiplica por 1440 para obtener minutos.', 'SELECT sospechoso, hora, (julianday(hora) - julianday(LAG(hora) OVER(ORDER BY hora))) * 1440 AS minutos_diferencia FROM entradas ORDER BY hora;']
  }
];