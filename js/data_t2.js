// ─────────────────────────────────────────────
// EXPEDIENTE MORIARTY: EL LEGADO (TEMPORADA 2)
// ─────────────────────────────────────────────
const CASES_T2 = [
  // ─── TEMPORADA 8: EL LEGADO DEL PROFESOR ───
  {
    id: 's8c1', season: 8, seasonTitle: 'El Legado del Profesor', title: 'El banquete de las sombras',
    briefing: 'Un año después de la caída de Moriarty. El Profesor está en la cárcel, pero su red no ha muerto. Los lugartenientes han estado pagando sobornos para financiar una fuga. Tienes la lista de cuentas bancarias y las transferencias. Encuentra qué cuentas están vacías para saber quién no ha recibido su pago (y podría confesar).',
    task: 'Muestra el titular de las cuentas que NO han recibido ninguna transferencia.',
    successMessage: '✅ Has encontrado las cuentas huérfanas. El miedo a no cobrar está haciendo que algunos lugartenientes hablen.',
    concept: `🎓 <strong>Técnica de hoy: LEFT JOIN.</strong>
      Un <code>LEFT JOIN</code> devuelve todas las filas de la tabla izquierda, aunque no tengan coincidencia en la derecha. Si no hay coincidencia, la derecha se rellena con <code>NULL</code>.
      <ul>
        <li>Nos permite encontrar "lo que falta" filtrando con <code>WHERE tabla_derecha.id IS NULL</code>.</li>
      </ul>
      <pre>SELECT a.columna1
FROM tabla_izquierda a
LEFT JOIN tabla_derecha b ON a.id = b.id_foraneo
WHERE b.id_foraneo IS NULL;</pre>`,
    schemaSQL: `CREATE TABLE cuentas (id INTEGER PRIMARY KEY, titular TEXT);
      CREATE TABLE transferencias (id INTEGER PRIMARY KEY, cuenta_id INTEGER, monto REAL);
      INSERT INTO cuentas VALUES (1, 'Marcus Thorne'), (2, 'Sebastian Moran'), (3, 'El Cuervo'), (4, 'Irene Adler');
      INSERT INTO transferencias VALUES (1, 1, 5000), (2, 2, 3000), (3, 1, 2000);`,
    solutionSQL: "SELECT c.titular FROM cuentas c LEFT JOIN transferencias t ON c.id = t.cuenta_id WHERE t.id IS NULL;",
    ordered: false,
    hints: ['Haz un LEFT JOIN entre cuentas y transferencias.', 'Filtra donde la transferencia sea nula (t.id IS NULL).', 'SELECT c.titular FROM cuentas c LEFT JOIN transferencias t ON c.id = t.cuenta_id WHERE t.id IS NULL;']
  },
  {
    id: 's8c2', season: 8, seasonTitle: 'El Legado del Profesor', title: 'El código del relojero',
    briefing: 'Un lugarteniente confesó. Moriarty les enviaba instrucciones a través de anuncios cifrados en el periódico. Las letras están en mayúsculas y hay que extraer solo una parte para leer el mensaje real.',
    task: "Extrae los primeros 5 caracteres de cada mensaje para formar la palabra clave. Muestra el id y la palabra clave (renombrada como clave).",
    successMessage: '✅ La clave es "REICH". Un claro guiño a la organización que financia la fuga desde el continente.',
    concept: `🎓 <strong>Técnica de hoy: funciones de texto (SUBSTR).</strong>
      SQL permite manipular texto en los resultados:
      <ul>
        <li><code>SUBSTR(columna, inicio, longitud)</code>: Extrae una parte del texto. (En SQLite empieza en 1).</li>
      </ul>
      <pre>SELECT columna,
       SUBSTR(columna_texto, 1, 3) AS fragmento
FROM nombre_tabla;</pre>`,
    schemaSQL: `CREATE TABLE anuncios (id INTEGER PRIMARY KEY, mensaje TEXT);
      INSERT INTO anuncios VALUES 
      (1, 'REICHzimmer frei'), 
      (2, 'REICHschnell laufen'), 
      (3, 'REICHende der Woche');`,
    solutionSQL: "SELECT id, SUBSTR(mensaje, 1, 5) AS clave FROM anuncios;",
    ordered: false,
    hints: ['Usa SUBSTR(mensaje, 1, 5).', 'Renombra la columna como AS clave.', 'SELECT id, SUBSTR(mensaje, 1, 5) AS clave FROM anuncios;']
  },
  // ─── TEMPORADA 9: LOS AGENTES DURMIENTES ───
  {
    id: 's9c1', season: 9, seasonTitle: 'Los Agentes Durmientes', title: 'Rastreo en los muelles',
    briefing: 'La organización REICH está enviando un cargamento de armas. El sistema de aduanas tiene un error: registra la hora de llegada y la de salida, pero a veces se cruzan. Calcula cuánto tiempo estuvo cada barco en el puerto para detectar una escala anormalmente larga.',
    task: 'Calcula la diferencia en minutos entre la hora de salida (salida) y la hora de llegada (llegada) para cada barco. Muestra el nombre y los minutos.',
    successMessage: '✅ El barco "La Sirena" estuvo 48 horas en el puerto. Tiempo suficiente para descargar armas sin ser visto.',
    concept: `🎓 <strong>Técnica de hoy: funciones de fecha (julianday).</strong>
      Para calcular diferencias de tiempo:
      <ul>
        <li><code>julianday(fecha)</code> convierte una fecha/hora a un número decimal.</li>
        <li>Restar dos <code>julianday</code> te da la diferencia en días.</li>
        <li>Multiplica por 1440 para obtener minutos.</li>
      </ul>
      <pre>SELECT columna,
       (julianday(fecha_fin) - julianday(fecha_inicio)) * 1440 AS minutos
FROM nombre_tabla;</pre>`,
    schemaSQL: `CREATE TABLE barcos (id INTEGER PRIMARY KEY, nombre TEXT, llegada TEXT, salida TEXT);
      INSERT INTO barcos VALUES 
      (1, 'El Halcón', '1892-05-01 08:00:00', '1892-05-01 12:00:00'),
      (2, 'La Sirena', '1892-05-02 10:00:00', '1892-05-04 10:00:00'),
      (3, 'El Tritón', '1892-05-03 14:00:00', '1892-05-03 18:30:00');`,
    solutionSQL: "SELECT nombre, (julianday(salida) - julianday(llegada)) * 1440 AS minutos FROM barcos;",
    ordered: false,
    hints: ['Usa julianday(salida) - julianday(llegada).', 'Multiplica el resultado por 1440.', 'SELECT nombre, (julianday(salida) - julianday(llegada)) * 1440 AS minutos FROM barcos;']
  },
  {
    id: 's9c2', season: 9, seasonTitle: 'Los Agentes Durmientes', title: 'El topo doble',
    briefing: 'Dos agentes de Scotland Yard están filtrando información. Lo curioso es que sus IDs internos son consecutivos y reportan al mismo supervisor. Necesitas encontrar qué agentes comparten supervisor para interrogarlos juntos.',
    task: 'Muestra los nombres de los pares de agentes que comparten el mismo supervisor_id. No muestres el mismo par dos veces ni emparejes a un agente consigo mismo.',
    successMessage: '✅ Has descubierto la red de espías interna. Reportan al mismo supervisor corrupto.',
    concept: `🎓 <strong>Técnica de hoy: SELF JOIN.</strong>
      Un <code>SELF JOIN</code> une una tabla consigo misma. Útil para comparar filas dentro de la misma tabla.
      <ul>
        <li>Usa dos alias distintos (ej. <code>a1</code> y <code>a2</code>).</li>
        <li>Usa <code>a1.id < a2.id</code> para evitar duplicados y autoreferencias.</li>
      </ul>
      <pre>SELECT a1.nombre, a2.nombre
FROM tabla a1
JOIN tabla a2 ON a1.columna_comun = a2.columna_comun
WHERE a1.id < a2.id;</pre>`,
    schemaSQL: `CREATE TABLE agentes (id INTEGER PRIMARY KEY, nombre TEXT, supervisor_id INTEGER);
      INSERT INTO agentes VALUES 
      (1, 'Lestrade', 10), (2, 'Hopkins', 10), (3, 'Gregson', 10), (4, 'Jones', 10), (5, 'Moriarty', 20);`,
    solutionSQL: "SELECT a1.nombre, a2.nombre FROM agentes a1 JOIN agentes a2 ON a1.supervisor_id = a2.supervisor_id WHERE a1.id < a2.id;",
    ordered: false,
    hints: ['Haz un JOIN de agentes consigo misma.', 'Compara los supervisor_id.', 'Usa WHERE a1.id < a2.id.', 'SELECT a1.nombre, a2.nombre FROM agentes a1 JOIN agentes a2 ON a1.supervisor_id = a2.supervisor_id WHERE a1.id < a2.id;']
  },
  // ─── TEMPORADA 10: LA CAZA CONTINENTAL ───
  {
    id: 's10c1', season: 10, seasonTitle: 'La Caza Continental', title: 'Uniendo los archivos',
    briefing: 'La pista cruza fronteras. Scotland Yard tiene una base de datos local, y la policía de París te ha enviado la suya. Necesitas combinar ambas listas en un solo archivo, sin repetir a los sospechosos.',
    task: 'Combina los nombres de la tabla londres y la tabla paris. Asegúrate de no repetir nombres.',
    successMessage: '✅ Tienes una lista consolidada. Ahora puedes rastrear a los criminales por toda Europa.',
    concept: `🎓 <strong>Técnica de hoy: UNION.</strong>
      <ul>
        <li><code>UNION</code> combina los resultados de dos consultas en uno solo.</li>
        <li>Elimina filas duplicadas automáticamente.</li>
        <li>Ambas consultas deben tener el mismo número de columnas.</li>
      </ul>
      <pre>SELECT columna FROM tabla_1
UNION
SELECT columna FROM tabla_2;</pre>`,
    schemaSQL: `CREATE TABLE londres (id INTEGER PRIMARY KEY, nombre TEXT);
      CREATE TABLE paris (id INTEGER PRIMARY KEY, nombre TEXT);
      INSERT INTO londres VALUES (1, 'Sebastian Moran'), (2, 'El Cuervo');
      INSERT INTO paris VALUES (1, 'Sebastian Moran'), (2, 'Le Fantôme'), (3, 'La Vipère');`,
    solutionSQL: "SELECT nombre FROM londres UNION SELECT nombre FROM paris;",
    ordered: false,
    hints: ['Usa la palabra UNION entre dos SELECT.', 'Selecciona solo la columna nombre.', 'SELECT nombre FROM londres UNION SELECT nombre FROM paris;']
  },
  {
    id: 's10c2', season: 10, seasonTitle: 'La Caza Continental', title: 'El francotirador',
    briefing: 'Has encontrado el escondite de Moran, el francotirador. Ha estado comprando armas en diferentes tiendas. Calcula cuánto gastó en cada tipo de arma y muestra solo las que le costaron más de 500 francos en total.',
    task: 'Muestra el tipo de arma y el total gastado, solo para las armas cuyo gasto total supere los 500. Ordena de mayor a menor gasto.',
    successMessage: '✅ Moran ha gastado una fortuna en rifles de precisión. Está preparando un atentado a larga distancia.',
    concept: `🎓 <strong>Técnica de hoy: Repaso de GROUP BY y HAVING.</strong>
      A veces necesitas agrupar, sumar y filtrar el grupo resultante.
      <pre>SELECT columna, SUM(valor) AS total
FROM tabla
GROUP BY columna
HAVING SUM(valor) > limite
ORDER BY total DESC;</pre>`,
    schemaSQL: `CREATE TABLE armas (id INTEGER PRIMARY KEY, tipo TEXT, costo INTEGER);
      INSERT INTO armas VALUES 
      (1, 'Rifle', 300), (2, 'Rifle', 350), (3, 'Pistola', 100), (4, 'Rifle', 200), (5, 'Cuchillo', 50);`,
    solutionSQL: "SELECT tipo, SUM(costo) AS total FROM armas GROUP BY tipo HAVING SUM(costo) > 500 ORDER BY total DESC;",
    ordered: true,
    hints: ['Agrupa por tipo y suma con SUM(costo).', 'Filtra con HAVING SUM(costo) > 500.', 'Ordena con ORDER BY total DESC.', 'SELECT tipo, SUM(costo) AS total FROM armas GROUP BY tipo HAVING SUM(costo) > 500 ORDER BY total DESC;']
  },
  // ─── TEMPORADA 11: EL ATENTADO ───
  {
    id: 's11c1', season: 11, seasonTitle: 'El Atentado', title: 'La ruta del francotirador',
    briefing: 'Moran intentará asesinar a un diplomático. Ha enviado mensajes a sus secuaces desde diferentes edificios. Necesitas encontrar el último mensaje enviado desde cada edificio para reconstruir su ruta.',
    task: 'Muestra el edificio, el remitente y la hora del mensaje MÁS RECIENTE enviado desde cada edificio. Ordena por edificio.',
    successMessage: '✅ Has trazado la ruta de Moran. El último mensaje se envió desde la torre del reloj. ¡Corre!',
    concept: `🎓 <strong>Técnica de hoy: ROW_NUMBER() con PARTITION BY.</strong>
      A diferencia de RANK(), <code>ROW_NUMBER()</code> asigna un número único y consecutivo a cada fila. Si usas <code>PARTITION BY</code>, el conteo se reinicia para cada grupo. Es perfecto para encontrar el "último" de cada categoría.
      <pre>WITH Ranking AS (
  SELECT columna, fecha,
    ROW_NUMBER() OVER(PARTITION BY columna ORDER BY fecha DESC) as rn
  FROM tabla
)
SELECT * FROM Ranking WHERE rn = 1;</pre>`,
    schemaSQL: `CREATE TABLE mensajes (id INTEGER PRIMARY KEY, edificio TEXT, remitente TEXT, hora TEXT);
      INSERT INTO mensajes VALUES 
      (1, 'Torre', 'Moran', '10:00'), (2, 'Torre', 'Moran', '12:00'), 
      (3, 'Puerto', 'Cuervo', '09:00'), (4, 'Puerto', 'Cuervo', '11:00'), 
      (5, 'Iglesia', 'Moriarty', '08:00');`,
    solutionSQL: "WITH MensajesRecientes AS (SELECT edificio, remitente, hora, ROW_NUMBER() OVER(PARTITION BY edificio ORDER BY hora DESC) as rn FROM mensajes) SELECT edificio, remitente, hora FROM MensajesRecientes WHERE rn = 1 ORDER BY edificio;",
    ordered: true,
    hints: ['Usa ROW_NUMBER() OVER(PARTITION BY edificio ORDER BY hora DESC).', 'Envuelve la consulta en un WITH.', 'Filtra WHERE rn = 1.', 'WITH MensajesRecientes AS (SELECT edificio, remitente, hora, ROW_NUMBER() OVER(PARTITION BY edificio ORDER BY hora DESC) as rn FROM mensajes) SELECT edificio, remitente, hora FROM MensajesRecientes WHERE rn = 1 ORDER BY edificio;']
  },
  // ─── TEMPORADA 12: LA CAZA FINAL ───
  {
    id: 's12c1', season: 12, seasonTitle: 'La Caza Final', title: 'El camino a Reichenbach',
    briefing: 'Moriarty ha escapado. Ha dejado un rastro de escondites por Europa. Cada escondite está conectado al siguiente por un ID. Necesitas rastrear el camino completo desde su celda (id 1) hasta Suiza, donde te espera en las cataratas.',
    task: 'Usa una CTE recursiva para mostrar el nombre de cada escondite y el nivel de profundidad, empezando por el escondite de origen (jefe_id es NULL).',
    successMessage: '✅ El camino termina en Reichenbach. Holmes y Moriarty se enfrentan en las cataratas. Este es el final.',
    concept: `🎓 <strong>Técnica de hoy: Repaso de CTE recursiva.</strong>
      Es idéntica a la que usaste para desmantelar la red de Moriarty en la Temporada 1.
      <ul>
        <li>Caso base: <code>WHERE jefe_id IS NULL</code>.</li>
        <li>Paso recursivo: <code>JOIN cte ON ruta.jefe_id = cte.id</code>.</li>
      </ul>
      <pre>WITH RECURSIVE ruta AS (
  SELECT id, nombre, jefe_id, 1 AS nivel
  FROM tabla
  WHERE jefe_id IS NULL
  UNION ALL
  SELECT t.id, t.nombre, t.jefe_id, r.nivel + 1
  FROM tabla t
  JOIN ruta r ON t.jefe_id = r.id
)
SELECT nombre, nivel FROM ruta ORDER BY nivel;</pre>`,
    schemaSQL: `CREATE TABLE escondites (id INTEGER PRIMARY KEY, nombre TEXT, jefe_id INTEGER);
      INSERT INTO escondites VALUES 
      (1, 'Londres', NULL), (2, 'París', 1), (3, 'Bruselas', 2), (4, 'Reichenbach', 3);`,
    solutionSQL: "WITH RECURSIVE ruta AS (SELECT id, nombre, jefe_id, 1 AS nivel FROM escondites WHERE jefe_id IS NULL UNION ALL SELECT e.id, e.nombre, e.jefe_id, r.nivel + 1 FROM escondites e JOIN ruta r ON e.jefe_id = r.id) SELECT nombre, nivel FROM ruta ORDER BY nivel;",
    ordered: true,
    hints: ['Usa WITH RECURSIVE ruta AS (...).', 'Caso base: WHERE jefe_id IS NULL.', 'Paso recursivo: JOIN ruta r ON e.jefe_id = r.id.', 'WITH RECURSIVE ruta AS (SELECT id, nombre, jefe_id, 1 AS nivel FROM escondites WHERE jefe_id IS NULL UNION ALL SELECT e.id, e.nombre, e.jefe_id, r.nivel + 1 FROM escondites e JOIN ruta r ON e.jefe_id = r.id) SELECT nombre, nivel FROM ruta ORDER BY nivel;']
  }
];