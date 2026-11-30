// ─────────────────────────────────────────────
// EL EXPEDIENTE MORIARTY — 13 EPISODIOS
// ─────────────────────────────────────────────
window.CASES = Array.isArray(window.CASES) ? window.CASES : [];
var CASES = window.CASES;

mergeCasesIntoBase([
  {
    id: 's1c1', season: 1, seasonTitle: 'El Primer Acto: La Escena', title: 'El cuerpo en la biblioteca',
    briefing: 'Londres, 1891. Una espesa niebla cubre las calles. Lord Blackwood ha sido hallado sin vida en la biblioteca de su mansión durante un baile de máscaras. Tú, el detective consultor, acabas de llegar a la escena. Watson te entrega el primer registro policial. Antes de deducir nada, debes aprender a leer los archivos: cómo extraer las columnas exactas que necesitas de una tabla.',
    task: 'Lee el expediente de la escena: muestra la víctima, la hora estimada y la causa de muerte de la tabla escena_crimen.',
    successMessage: '✅ Causa confirmada: envenenamiento por cianuro. No fue un infarto, fue un asesinato. El veneno es rápido y letal: el culpable estuvo en la fiesta. Necesitamos la lista de invitados, y son demasiados... habrá que aprender a filtrar.',
    concept: `🎓 <strong>Técnica de hoy: SELECT y FROM.</strong> Todo empieza sabiendo LEER una tabla.
      <ul>
        <li><code>SELECT</code> enumera las columnas que quieres ver (separadas por comas).</li>
        <li><code>FROM</code> indica la tabla de donde salen los datos.</li>
      </ul>
      <pre>SELECT columna1, columna2
FROM nombre_tabla;</pre>`,
    schemaSQL: `CREATE TABLE escena_crimen (id INTEGER PRIMARY KEY, victima TEXT, ubicacion TEXT, hora_estimada TEXT, causa_muerte TEXT, arma TEXT);
      INSERT INTO escena_crimen VALUES
        (1, 'Lord Blackwood', 'Biblioteca', '23:15', 'Envenenamiento por cianuro', 'Copa de brandy'),
        (2, 'Sir Reginald', 'Jardín', '22:30', 'Caída accidental', 'Ninguna');`,
    solutionSQL: 'SELECT victima, hora_estimada, causa_muerte FROM escena_crimen;',
    ordered: false,
    hints: ['Necesitas consultar la tabla escena_crimen.', 'Enumera en el SELECT las tres columnas pedidas: victima, hora_estimada, causa_muerte.', 'SELECT victima, hora_estimada, causa_muerte FROM escena_crimen;']
  },
  {
    id: 's1c2', season: 1, seasonTitle: 'El Primer Acto: La Escena', title: 'Los invitados VIP',
    briefing: 'El cianuro se vertió en una copa durante el baile. La lista de invitados tiene más de doscientos nombres, pero solo los invitados con pase "VIP" tuvieron acceso al salón privado donde se sirvió el brandy. Watson te enseña la siguiente herramienta: filtrar filas con WHERE para no perder tiempo con doscientos nombres irrelevantes.',
    task: "Filtra la lista: muestra solo el nombre de los invitados cuyo pase sea 'VIP'.",
    successMessage: '✅ De doscientos invitados, solo ocho tenían pase VIP. El asesino está entre ellos. Pero las huellas dactilares llegan en desorden... tendremos que aprender a ordenar registros.',
    concept: `🎓 <strong>Técnica de hoy: WHERE.</strong> Filtrar filas con una condición exacta.
      <ul>
        <li><code>WHERE columna = 'valor'</code> deja solo las filas que cumplen la condición.</li>
        <li>Los textos van entre comillas simples <code>'...'</code>.</li>
      </ul>
      <pre>SELECT columna_deseada
FROM nombre_tabla
WHERE columna_condicion = 'valor';</pre>`,
    schemaSQL: `CREATE TABLE invitados (id INTEGER PRIMARY KEY, nombre TEXT, pase TEXT, disfraz TEXT);
      INSERT INTO invitados VALUES
        (1, 'Violeta Ashworth', 'VIP', 'Mariposa'),
        (2, 'Marcus Thorne', 'VIP', 'Vampiro'),
        (3, 'Elena Vidal', 'General', 'Hada'),
        (4, 'Rafael Kane', 'VIP', 'Fantasma'),
        (5, 'Oswald Pike', 'VIP', 'Cuervo'),
        (6, 'Dama Amelia', 'General', 'Rosa');`,
    solutionSQL: "SELECT nombre FROM invitados WHERE pase = 'VIP';",
    ordered: false,
    hints: ["Usa WHERE pase = 'VIP'.", 'Selecciona solo la columna nombre.', "SELECT nombre FROM invitados WHERE pase = 'VIP';"]
  },
  {
    id: 's2c1', season: 2, seasonTitle: 'El Segundo Acto: Los Registros', title: 'El libro de registros',
    briefing: 'El mayordomo llevaba un libro donde anotaba cada vez que alguien entraba a la biblioteca. Las entradas están desordenadas y hay decenas. Watson te sugiere: ordena cronológicamente y quédate con la última entrada — quien entró más tarde estuvo a solas con la copa de Blackwood.',
    task: 'Ordena las visitas a la biblioteca de la más reciente a la más antigua y muestra solo la última: visitante y hora.',
    successMessage: '✅ La última visita fue a las 23:05, diez minutos antes de la muerte. El visitante llevaba disfraz de Cuervo. Pero el libro registra también a los sirvientes... para cruzarlos con sus turnos necesitaremos combinar tablas.',
    concept: `🎓 <strong>Técnica de hoy: ORDER BY y LIMIT.</strong>
      <ul>
        <li><code>ORDER BY columna</code> ordena el resultado. <code>ASC</code> = ascendente, <code>DESC</code> = descendente.</li>
        <li><code>LIMIT n</code> devuelve solo las primeras <em>n</em> filas.</li>
      </ul>
      <pre>SELECT columna1, columna2
FROM nombre_tabla
WHERE columna_condicion = 'algo'
ORDER BY columna_orden DESC
LIMIT 1;</pre>`,
    schemaSQL: `CREATE TABLE registros (id INTEGER PRIMARY KEY, visitante TEXT, habitacion TEXT, hora TEXT);
      INSERT INTO registros VALUES
        (1, 'Dama', 'Salón', '21:00'),
        (2, 'Cuervo', 'Biblioteca', '23:05'),
        (3, 'Mariposa', 'Comedor', '22:15'),
        (4, 'Vampiro', 'Biblioteca', '22:40');`,
    solutionSQL: "SELECT visitante, hora FROM registros WHERE habitacion = 'Biblioteca' ORDER BY hora DESC LIMIT 1;",
    ordered: true,
    hints: ["Filtra WHERE habitacion = 'Biblioteca'.", 'Ordena por hora DESC.', "SELECT visitante, hora FROM registros WHERE habitacion = 'Biblioteca' ORDER BY hora DESC LIMIT 1;"]
  },
  {
    id: 's2c2', season: 2, seasonTitle: 'El Segundo Acto: Los Registros', title: 'El censo de la mansión',
    briefing: 'El personal de la mansión tiene acceso a todas las llaves, incluida la de la bodega donde se guardaba el cianuro. El mayordomo te da el censo de empleados. Watson te enseña a resumir: en lugar de leer nombre por nombre, agrupa por puesto y cuenta cuántos hay en cada uno.',
    task: 'Agrupa los sirvientes por puesto y muestra el puesto junto al número total de sirvientes en él, ordenado por puesto.',
    successMessage: '✅ Solo dos jardineros, pero seis cocineros. Extraño: ¿por qué una mansión necesita seis cocineros? Uno de ellos no figura en los registros oficiales. Para verificar sus identidades cruzándolas con el registro de la agencia, necesitaremos combinar dos tablas.',
    concept: `🎓 <strong>Técnica de hoy: GROUP BY con COUNT.</strong>
      <ul>
        <li><code>GROUP BY columna</code> agrupa filas que comparten un mismo valor.</li>
        <li><code>COUNT(*)</code> cuenta cuántas filas hay en cada grupo.</li>
        <li>Usa <code>AS nombre</code> para renombrar la columna calculada.</li>
      </ul>
      <pre>SELECT columna_agrupada, COUNT(*) AS total
FROM nombre_tabla
GROUP BY columna_agrupada
ORDER BY columna_agrupada;</pre>`,
    schemaSQL: `CREATE TABLE sirvientes (id INTEGER PRIMARY KEY, nombre TEXT, puesto TEXT);
      INSERT INTO sirvientes VALUES
        (1, 'Briggs', 'Mayordomo'),
        (2, 'Clara', 'Cocinera'),
        (3, 'Tom', 'Jardinero'),
        (4, 'Nell', 'Cocinera'),
        (5, 'Alice', 'Cocinera'),
        (6, 'Joe', 'Cocinero'),
        (7, 'Sam', 'Cocinero'),
        (8, 'Rose', 'Dama de compañía'),
        (9, 'Tim', 'Jardinero');`,
    solutionSQL: 'SELECT puesto, COUNT(*) AS total FROM sirvientes GROUP BY puesto ORDER BY puesto;',
    ordered: true,
    hints: ['Usa GROUP BY puesto y COUNT(*).', 'Ordena por puesto.', 'SELECT puesto, COUNT(*) AS total FROM sirvientes GROUP BY puesto ORDER BY puesto;']
  },
  {
    id: 's3c1', season: 3, seasonTitle: 'El Tercer Acto: Las Conexiones', title: 'Dos tablas, una verdad',
    briefing: 'La agencia de empleo envió el registro oficial de turnos, pero está en otra tabla. Las dos tablas se conectan mediante el ID del sirviente. Watson te explica la herramienta clave de todo detective de datos: el JOIN, que cruza dos archivos por su columna común.',
    task: 'Cruza sirvientes con turnos usando su id: muestra el nombre del sirviente y su horario, ordenado por nombre.',
    successMessage: '✅ Todos los sirvientes tienen turno asignado... excepto que "Grim" figura en dos turnos a la vez, una imposibilidad. Su identidad es falsa. Al rastrear los pedidos que hizo a proveedores, encontramos facturas duplicadas: necesitaremos eliminar duplicados.',
    concept: `🎓 <strong>Técnica de hoy: JOIN (INNER JOIN).</strong>
      <ul>
        <li><code>tabla1 JOIN tabla2 ON tabla1.id = tabla2.id_foraneo</code> combina filas de dos tablas que comparten una clave.</li>
        <li>Usa alias (<code>a</code>, <code>b</code>) para no repetir el nombre de la tabla.</li>
      </ul>
      <pre>SELECT a.columna1, b.columna2
FROM tabla_a a
JOIN tabla_b b ON a.id = b.id_foraneo
ORDER BY a.columna1 ASC;</pre>`,
    schemaSQL: `CREATE TABLE sirvientes (id INTEGER PRIMARY KEY, nombre TEXT);
      CREATE TABLE turnos (id INTEGER PRIMARY KEY, sirviente_id INTEGER, horario TEXT);
      INSERT INTO sirvientes VALUES
        (1, 'Briggs'), (2, 'Clara'), (3, 'Tom'), (4, 'Grim');
      INSERT INTO turnos VALUES
        (1, 1, '08:00-16:00'),
        (2, 2, '06:00-14:00'),
        (3, 3, '07:00-15:00'),
        (4, 4, '16:00-00:00'),
        (5, 4, '09:00-17:00');`,
    solutionSQL: 'SELECT s.nombre, t.horario FROM sirvientes s JOIN turnos t ON s.id = t.sirviente_id ORDER BY s.nombre ASC, t.id ASC;',
    ordered: true,
    hints: ['Haz un JOIN entre sirvientes y turnos.', 'La condición de unión es s.id = t.sirviente_id.', 'SELECT s.nombre, t.horario FROM sirvientes s JOIN turnos t ON s.id = t.sirviente_id ORDER BY s.nombre ASC, t.id ASC;']
  },
  {
    id: 's3c2', season: 3, seasonTitle: 'El Tercer Acto: Las Conexiones', title: 'Facturas duplicadas',
    briefing: '"Grim" ordenó suministros extraños en las semanas previas: ácido, jeringuillas, guantes de goma. El registro de pedidos está lleno de duplicados porque cada departamento cargó sus copias. Watson te muestra cómo limpiar el ruido: DISTINCT para ver cada proveedor una sola vez, y AS para etiquetar columnas con nombres claros.',
    task: 'Muestra la lista de proveedores SIN duplicados, con la columna renombrada como proveedor_oficial.',
    successMessage: '✅ Tres proveedores reales. Uno, "Química Alder & Sons", vendió cianuro dos semanas antes del asesinato. Pero varios pedidos del libro de la mansión no tienen destinatario registrado... y ahí aparece un problema nuevo: los valores ausentes.',
    concept: `🎓 <strong>Técnica de hoy: DISTINCT y AS.</strong>
      <ul>
        <li><code>DISTINCT</code> elimina filas repetidas del resultado.</li>
        <li><code>AS</code> renombra una columna en la salida.</li>
      </ul>
      <pre>SELECT DISTINCT columna_original AS alias_nuevo
FROM nombre_tabla;</pre>`,
    schemaSQL: `CREATE TABLE pedidos (id INTEGER PRIMARY KEY, proveedor TEXT, articulo TEXT);
      INSERT INTO pedidos VALUES
        (1, 'Química Alder', 'Cianuro'),
        (2, 'Librería Hatch', 'Papel'),
        (3, 'Química Alder', 'Cianuro'),
        (4, 'Sastre Voss', 'Tela');`,
    solutionSQL: 'SELECT DISTINCT proveedor AS proveedor_oficial FROM pedidos;',
    ordered: false,
    hints: ['Usa DISTINCT para no repetir.', 'Renombra la columna con AS proveedor_oficial.', 'SELECT DISTINCT proveedor AS proveedor_oficial FROM pedidos;']
  },
  {
    id: 's4c1', season: 4, seasonTitle: 'El Cuarto Acto: Lo Oculto', title: 'Las pistas sin dueño',
    briefing: 'En la mesa del estudio encontraste papeles quemados y una libreta. La policía catalogó cada pista indicando quién la encontró... pero varias pistas fueron halladas por nadie: aparecen con valor vacío en el registro. Watson advierte: comparar con = NULL nunca funciona; se necesita IS NULL para atrapar a lo que nadie quiere ver.',
    task: 'Encuentra las pistas que NADIE reclamó haber encontrado (encontrado_por es NULL). Muestra id y descripcion.',
    successMessage: '✅ Dos pistas sin dueño: una nota con la frase "El Cuervo paga al amanecer" y un reloj de bolsillo grabado con una M. El reloj es fino, suizo, y la M podría ser una inicial. Para buscar todas las referencias a esta marca en los archivos, necesitaremos buscar texto parcial.',
    concept: `🎓 <strong>Técnica de hoy: NULL e IS NULL.</strong>
      <ul>
        <li><code>NULL</code> significa "sin dato". No es 0 ni texto vacío.</li>
        <li>⚠️ <strong>Nunca uses <code>= NULL</code></strong>: siempre da "desconocido".</li>
        <li>Usa <code>IS NULL</code> para "está vacío" y <code>IS NOT NULL</code> para "sí tiene valor".</li>
      </ul>
      <pre>SELECT columna1, columna2
FROM nombre_tabla
WHERE columna_vacia IS NULL;</pre>`,
    schemaSQL: `CREATE TABLE pistas (id INTEGER PRIMARY KEY, descripcion TEXT, encontrado_por TEXT);
      INSERT INTO pistas VALUES
        (1, 'Copa con residuo amargo', 'Sargento Lestrade'),
        (2, 'Nota: "El Cuervo paga al amanecer"', NULL),
        (3, 'Guantes de goma en la cocina', 'Briggs'),
        (4, 'Reloj suizo grabado con una M', NULL);`,
    solutionSQL: 'SELECT id, descripcion FROM pistas WHERE encontrado_por IS NULL;',
    ordered: false,
    hints: ['Usa WHERE encontrado_por IS NULL.', 'Selecciona id y descripcion.', 'SELECT id, descripcion FROM pistas WHERE encontrado_por IS NULL;']
  },
  {
    id: 's4c2', season: 4, seasonTitle: 'El Cuarto Acto: Lo Oculto', title: 'El mensaje cifrado',
    briefing: 'La frase "El Cuervo paga al amanecer" aparece en tres cartas interceptadas por el servicio postal. No sabemos quién las escribió, pero todas contienen una palabra en clave. Watson te enseña a buscar dentro del texto sin conocer el contenido exacto: LIKE con comodines.',
    task: "Encuentra las cartas cuyo texto contiene la palabra 'Moriarty' (en cualquier posición). Muestra id y remitente.",
    successMessage: '✅ Tres cartas, tres remitentes distintos, y las tres mencionan a "Moriarty". No es un nombre común: es el apodo de un profesor de matemáticas expulsado de Oxford por oscuros negocios. Ahora sabemos contra quién luchamos, pero el remitente usa alias. Hay que cruzar nombres con antecedentes penales.',
    concept: `🎓 <strong>Técnica de hoy: LIKE y comodines.</strong>
      <ul>
        <li><code>LIKE '%palabra%'</code> busca una palabra dentro del texto.</li>
        <li><code>%</code> sustituye cualquier cantidad de caracteres.</li>
        <li><code>LIKE 'M%'</code> = empieza por M. <code>LIKE '%M'</code> = termina en M.</li>
      </ul>
      <pre>SELECT columna1, columna2
FROM nombre_tabla
WHERE columna_texto LIKE '%texto_buscado%';</pre>`,
    schemaSQL: `CREATE TABLE cartas (id INTEGER PRIMARY KEY, remitente TEXT, texto TEXT);
      INSERT INTO cartas VALUES
        (1, 'El Cuervo', 'El pago se realizará al amanecer. Moriarty lo confirma.'),
        (2, 'La Viuda', 'Las mercancías llegan el jueves. Sin novedad.'),
        (3, 'S.M.', 'Moriarty exige silencio. El que hable, desaparece.'),
        (4, 'El Traidor', 'El barco zarpa esta noche. M.'),
        (5, 'S.M.', 'Saludos a Moriarty de parte del Profesor.');`,
    solutionSQL: "SELECT id, remitente FROM cartas WHERE texto LIKE '%Moriarty%';",
    ordered: false,
    hints: ["Usa LIKE '%Moriarty%' en el WHERE.", 'Selecciona id y remitente.', "SELECT id, remitente FROM cartas WHERE texto LIKE '%Moriarty%';"]
  },
  {
    id: 's5c1', season: 5, seasonTitle: 'El Quinto Acto: El Perfil', title: 'Los antecedentes',
    briefing: 'Scotland Yard tiene una lista de personas con antecedentes por envenenamiento, fraude o falsificación. El remitente "S.M." podría ser cualquiera de tus ocho sospechosos VIP. Watson te enseña a consultar dentro de una consulta: la subconsulta. La lista de antecedentes filtrará a los sospechosos por ti.',
    task: 'Muestra el nombre de las personas que TIENEN antecedentes (su id aparece en la tabla antecedentes).',
    successMessage: '✅ Tres sospechosos con antecedentes: Marcus Thorne (fraude), Rafael Kane (falsificación) y Oswald Pike (hurto). Pero tener antecedentes no es prueba. Necesitamos perfilarlos: quién tiene los medios, el acceso y el móvil. Para eso clasificaremos según condiciones.',
    concept: `🎓 <strong>Técnica de hoy: subconsultas con IN.</strong>
      <ul>
        <li><code>WHERE columna IN (SELECT ...)</code> filtra usando el resultado de otra consulta.</li>
        <li>Útil para "los que SÍ están en otra tabla".</li>
      </ul>
      <pre>SELECT columna_deseada
FROM tabla_principal
WHERE id IN (
  SELECT id_foraneo
  FROM otra_tabla
);</pre>`,
    schemaSQL: `CREATE TABLE antecedentes (id INTEGER PRIMARY KEY, persona_id INTEGER, delito TEXT);
      CREATE TABLE sospechosos (id INTEGER PRIMARY KEY, nombre TEXT, edad INTEGER);
      INSERT INTO antecedentes VALUES
        (1, 2, 'Fraude'), (2, 3, 'Falsificación'), (3, 4, 'Hurto');
      INSERT INTO sospechosos VALUES
        (1, 'Violeta Ashworth', 28),
        (2, 'Marcus Thorne', 45),
        (3, 'Rafael Kane', 50),
        (4, 'Oswald Pike', 33);`,
    solutionSQL: 'SELECT nombre FROM sospechosos WHERE id IN (SELECT persona_id FROM antecedentes);',
    ordered: false,
    hints: ['Usa WHERE id IN (SELECT persona_id FROM antecedentes).', 'Selecciona solo el nombre.', 'SELECT nombre FROM sospechosos WHERE id IN (SELECT persona_id FROM antecedentes);']
  },
  {
    id: 's5c2', season: 5, seasonTitle: 'El Quinto Acto: El Perfil', title: 'Perfilando al asesino',
    briefing: 'Has reunido todos los datos: edad, fortuna, acceso a la bodega, motivos. Ahora toca perfilar. Watson te enseña el CASE: una columna que se calcula sola según las condiciones que definas. El perfil del asesino exige acceso a la bodega Y edad suficiente para ser veterano de la red.',
    task: "Clasifica a cada sospechoso: si tiene acceso a la bodega y más de 40 años, es 'Perfil del asesino'; si solo tiene acceso, es 'Posible cómplice'; si no, 'Descartado'. Muestra nombre y perfil.",
    successMessage: '✅ Un solo nombre encaja en el perfil del asesino: Rafael Kane, 50 años, acceso total. Pero la noche del crimen, Kane recibió cinco llamadas desde una cabina pública. Quien lo llamó cinco veces no era un mensajero: era su contacto. Contemos esas llamadas por emisor.',
    concept: `🎓 <strong>Técnica de hoy: CASE WHEN.</strong> Crea una columna calculada según condiciones.
      <pre>CASE
  WHEN condicion1 THEN 'valor1'
  WHEN condicion2 THEN 'valor2'
  ELSE 'valor_por_defecto'
END AS nombre_columna</pre>
      Combina condiciones con <code>AND</code> / <code>OR</code>.`,
    schemaSQL: `CREATE TABLE perfiles (id INTEGER PRIMARY KEY, nombre TEXT, edad INTEGER, acceso_bodega INTEGER);
      INSERT INTO perfiles VALUES
        (1, 'Violeta Ashworth', 28, 0),
        (2, 'Marcus Thorne', 45, 1),
        (3, 'Rafael Kane', 50, 1),
        (4, 'Oswald Pike', 33, 1);`,
    solutionSQL: "SELECT nombre, CASE WHEN acceso_bodega = 1 AND edad > 40 THEN 'Perfil del asesino' WHEN acceso_bodega = 1 THEN 'Posible cómplice' ELSE 'Descartado' END AS perfil FROM perfiles;",
    ordered: false,
    hints: ["Usa CASE WHEN ... THEN ... ELSE ... END AS perfil.", 'La primera condición es acceso_bodega = 1 AND edad > 40.', "SELECT nombre, CASE WHEN acceso_bodega = 1 AND edad > 40 THEN 'Perfil del asesino' WHEN acceso_bodega = 1 THEN 'Posible cómplice' ELSE 'Descartado' END AS perfil FROM perfiles;"]
  },
  {
    id: 's6c1', season: 6, seasonTitle: 'El Sexto Acto: La Jerarquía', title: 'El confidente',
    briefing: 'Kane no actuó solo. Las cartas muestran que alguien dentro de la mansión le pasaba información. Revisaste el registro de visitas de cada sospechoso a la biblioteca la semana previa. Watson te enseña la pieza final de la agregación: HAVING, que descarta grupos enteros que no cumplen una condición.',
    task: 'Cuenta las visitas a la biblioteca por sospechoso y muestra SOLO los que visitaron más de 3 veces: nombre y número de visitas.',
    successMessage: '✅ Marcus Thorne visitó la biblioteca 5 veces esa semana. Era el confidente: pasaba los horarios de Blackwood a Kane. Con los dos identificados, solo falta saber quién dirigía la operación. Y para eso necesitaremos rankear a todos los miembros de la red por importancia.',
    concept: `🎓 <strong>Técnica de hoy: HAVING.</strong>
      <ul>
        <li><code>WHERE</code> filtra <strong>filas</strong> antes de agrupar.</li>
        <li><code>HAVING</code> filtra <strong>grupos</strong> después de agrupar (cuando la condición usa una agregación).</li>
      </ul>
      <pre>SELECT columna_agrupada, COUNT(*) AS total
FROM nombre_tabla
GROUP BY columna_agrupada
HAVING COUNT(*) &gt; 3;</pre>`,
    schemaSQL: `CREATE TABLE visitas (id INTEGER PRIMARY KEY, sospechoso TEXT, habitacion TEXT);
      INSERT INTO visitas VALUES
        (1, 'Violeta Ashworth', 'Comedor'),
        (2, 'Marcus Thorne', 'Biblioteca'),
        (3, 'Marcus Thorne', 'Biblioteca'),
        (4, 'Oswald Pike', 'Jardín'),
        (5, 'Marcus Thorne', 'Biblioteca'),
        (6, 'Marcus Thorne', 'Biblioteca'),
        (7, 'Marcus Thorne', 'Biblioteca');`,
    solutionSQL: 'SELECT sospechoso, COUNT(*) AS visitas FROM visitas GROUP BY sospechoso HAVING COUNT(*) > 3;',
    ordered: false,
    hints: ['Agrupa por sospechoso y cuenta con COUNT(*).', 'Filtra los grupos con HAVING COUNT(*) > 3.', 'SELECT sospechoso, COUNT(*) AS visitas FROM visitas GROUP BY sospechoso HAVING COUNT(*) > 3;']
  },
  {
    id: 's6c2', season: 6, seasonTitle: 'El Sexto Acto: La Jerarquía', title: 'La jerarquía del crimen',
    briefing: 'En el escondite de Kane encontraste una libreta con pagos a la red. Cada miembro recibió una cantidad según su rango. Watson te enseña la herramienta más elegante de SQL: la función de ventana. A diferencia de GROUP BY, no colapsa las filas: cada miembro conserva su registro y además recibe su posición en el ranking.',
    task: 'Muestra cada miembro de la red, el total que recibió y su ranking (1 = el que más recibió), ordenado por ranking.',
    successMessage: '✅ El que más recibió es un tal "S.M." — el mismo alias de las cartas. Pero el ranking revela algo peor: por encima de S.M. hay transferencias marcadas como "Nivel 0: El Profesor". La red es una pirámide, y todavía no hemos visto la cima. Para mapearla completa necesitamos una técnica final y avanzada.',
    concept: `🎓 <strong>Técnica de hoy: funciones de ventana (RANK).</strong>
      A diferencia de <code>GROUP BY</code>, las funciones de ventana NO colapsan filas: cada fila conserva su información y además recibe un valor calculado.
      <pre>SELECT columna_agrupada, SUM(valor) AS total,
  RANK() OVER (ORDER BY SUM(valor) DESC) AS ranking
FROM nombre_tabla
GROUP BY columna_agrupada
ORDER BY ranking ASC;</pre>`,
    schemaSQL: `CREATE TABLE pagos (id INTEGER PRIMARY KEY, miembro TEXT, monto REAL);
      INSERT INTO pagos VALUES
        (1, 'S.M.', 5000),
        (2, 'Kane', 3000),
        (3, 'Thorne', 2800),
        (4, 'S.M.', 4500),
        (5, 'Kane', 3200),
        (6, 'El Cuervo', 1500);`,
    solutionSQL: 'SELECT miembro, SUM(monto) AS total, RANK() OVER (ORDER BY SUM(monto) DESC) AS ranking FROM pagos GROUP BY miembro ORDER BY ranking ASC;',
    ordered: true,
    hints: ['Suma el monto con SUM(monto) y agrupa por miembro.', 'Añade RANK() OVER (ORDER BY SUM(monto) DESC) AS ranking.', 'SELECT miembro, SUM(monto) AS total, RANK() OVER (ORDER BY SUM(monto) DESC) AS ranking FROM pagos GROUP BY miembro ORDER BY ranking ASC;']
  },
  {
    id: 's7c1', season: 7, seasonTitle: 'El Acto Final: El Cerebro', title: 'El cerebro del crimen',
    briefing: 'Esto es todo, detective. El topo de la aduana confesó: la red de Moriarty es una pirámide donde cada miembro reporta a un superior, hasta llegar a un solo nombre sin jefe. Para desmantelarla necesitas mapear la cadena de mando completa, de la cima a la base. Watson te entrega su técnica más avanzada: la recursión. Empieza por quien no tiene jefe y sigue bajando nivel a nivel.',
    task: 'Muestra el nombre de cada miembro y su nivel de profundidad en la jerarquía (1 = líder supremo, cuyo jefe_id es NULL), usando WITH RECURSIVE. Ordena por nivel.',
    successMessage: '✅ Has desentrañado la telaraña completa. En la cima, sin jefe, sin nombre en los registros oficiales: el Profesor James Moriarty. La red ha caído, Kane y Thorne confesaron, y la M del reloj suizo ya tiene dueño. Caso cerrado, detective. Elemental.',
    concept: `🎓 <strong>Técnica final: CTE recursiva (WITH RECURSIVE).</strong>
      Una CTE recursiva se llama a sí misma para recorrer jerarquías. Tiene dos partes unidas por <code>UNION ALL</code>:
      <ol>
        <li><strong>Caso base</strong>: el punto de partida (aquí, el jefe sin jefe: <code>WHERE jefe_id IS NULL</code>).</li>
        <li><strong>Paso recursivo</strong>: une la tabla con la CTE anterior para bajar un nivel más.</li>
      </ol>
      <pre>WITH RECURSIVE cte AS (
  SELECT id, columna, jefe_id, 1 AS nivel
  FROM tabla
  WHERE jefe_id IS NULL  -- Caso base
  UNION ALL
  SELECT t.id, t.columna, t.jefe_id, c.nivel + 1
  FROM tabla t
  JOIN cte c ON t.jefe_id = c.id -- Paso recursivo
)
SELECT columna, nivel FROM cte
ORDER BY nivel;</pre>`,
    schemaSQL: `CREATE TABLE red_criminal (id INTEGER PRIMARY KEY, nombre TEXT, jefe_id INTEGER);
      INSERT INTO red_criminal VALUES
        (1, 'El Profesor Moriarty', NULL),
        (2, 'Sebastian Moran', 1),
        (3, 'Rafael Kane', 1),
        (4, 'Marcus Thorne', 3),
        (5, 'El Cuervo', 2);`,
    solutionSQL: `WITH RECURSIVE jerarquia AS (
      SELECT id, nombre, jefe_id, 1 AS nivel FROM red_criminal WHERE jefe_id IS NULL
      UNION ALL
      SELECT r.id, r.nombre, r.jefe_id, j.nivel + 1 FROM red_criminal r JOIN jerarquia j ON r.jefe_id = j.id
    ) SELECT nombre, nivel FROM jerarquia ORDER BY nivel, nombre;`,
    ordered: true,
    hints: ['El caso base busca WHERE jefe_id IS NULL.', 'El paso recursivo une red_criminal con la CTE j ON r.jefe_id = j.id.', 'Usa WITH RECURSIVE jerarquia AS (caso base UNION ALL paso recursivo) SELECT nombre, nivel FROM jerarquia ORDER BY nivel, nombre;']
  }
]);

function mergeCasesIntoBase(items) {
  if (!Array.isArray(items)) return;
  items.forEach(c => {
    if (c && c.id && !CASES.some(x => x && x.id === c.id)) {
      CASES.push(c);
    }
  });
}
