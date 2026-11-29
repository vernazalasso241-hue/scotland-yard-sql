// ─────────────────────────────────────────────
// EXPEDIENTE MORIARTY: EL AUTÓMATA DE BABBAGE (T4)
// ─────────────────────────────────────────────
const CASES_T4 = [
  {
    id: 's16c1', season: 16, seasonTitle: 'El Autómata de Babbage', title: 'El corazón de engranajes',
    briefing: 'La red criminal ha caído, pero el autómata de Babbage sigue activo en el sótano de Scotland Yard. Ha comenzado una secuencia de autodestrucción. Las tarjetas perforadas han volcado los datos en un formato extraño (JSON). Necesitas extraer el código de anulación de las lecturas de la máquina antes de que explote.',
    task: "Extrae el valor de la llave 'codigo' dentro de la columna 'datos' para cada registro. Muestra el id y el código (renombrado como codigo_anulacion).",
    successMessage: '✅ Has extraído el código de anulación. El autómata se ha detenido. Los engranajes se han congelado y el peligro ha pasado. Has dominado la última técnica.',
    concept: `🎓 <strong>Técnica final: JSON_EXTRACT.</strong>
      A veces, las bases de datos guardan información en formato JSON (como texto estructurado). SQLite permite leer estos datos usando <code>json_extract</code>.
      <ul>
        <li>El signo <code>$</code> representa la raíz del JSON.</li>
        <li><code>$.llave</code> indica la propiedad que quieres extraer.</li>
      </ul>
      <pre>SELECT columna_id,
       json_extract(columna_json, '$.llave') AS valor_extraido
FROM nombre_tabla;</pre>`,
    schemaSQL: `CREATE TABLE lecturas_maquina (id INTEGER PRIMARY KEY, datos TEXT);
      INSERT INTO lecturas_maquina VALUES 
      (1, '{"operador": "Moran", "codigo": "X-99", "estado": "activo"}'),
      (2, '{"operador": "Cuervo", "codigo": "F-01", "estado": "inactivo"}'),
      (3, '{"operador": "Desconocido", "codigo": "Z-77", "estado": "alerta"}');`,
    solutionSQL: "SELECT id, json_extract(datos, '$.codigo') AS codigo_anulacion FROM lecturas_maquina;",
    ordered: false,
    hints: ["Usa la función json_extract(datos, '$.codigo').", 'Renombra la columna con AS codigo_anulacion.', "SELECT id, json_extract(datos, '$.codigo') AS codigo_anulacion FROM lecturas_maquina;"]
  }
];