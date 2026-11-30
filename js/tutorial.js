// ============================================================================
// ACADEMIA FORENSE DE ANÁLISIS SQL (13 MÓDULOS ANALÍTICOS)
// ============================================================================

function shuffleArray(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// --- CATÁLOGO DE MÓDULOS PEDAGÓGICOS ---
// Tipos de reto:
// - 'sequence': Ordenamiento lógico con validación paso a paso y explicación de dependencias
// - 'analysis': Caso de estudio con tabla de evidencia, consulta SQL y análisis de resultado/fallo
// - 'builder': Construcción de cláusulas críticas sobre un problema real de investigación

const MODULES = [
  {
    id: 1,
    title: 'Módulo 1: Orden de Escritura vs. Orden Lógico de Ejecución',
    type: 'sequence',
    theory: `
      <p>Un error clásico en entrevistas y análisis reales es confundir el <strong>orden sintáctico</strong> (cómo escribes la consulta) con el <strong>orden lógico de ejecución</strong> (cómo el motor procesa los datos internamente).</p>
      <p>El motor <strong>nunca</strong> empieza por <code>SELECT</code>. Primero identifica las tablas (<code>FROM</code>), filtra filas crudas (<code>WHERE</code>), agrupa (<code>GROUP BY</code>), filtra grupos (<code>HAVING</code>), proyecta columnas y alias (<code>SELECT</code>), elimina duplicados (<code>DISTINCT</code>), ordena (<code>ORDER BY</code>) y finalmente recorta (<code>LIMIT</code>).</p>
      <p style="color: var(--accent); margin-top: 0.5rem;"><strong>Consecuencia práctica:</strong> No puedes usar en <code>WHERE</code> un alias creado en <code>SELECT</code>, porque cuando <code>WHERE</code> se ejecuta, <code>SELECT</code> aún no existe.</p>
    `,
    prompt: 'Ordena las fases exactamente como las EJECUTA internamente el motor de base de datos (de la 1ª a la 8ª):',
    items: [
      { id: 'from', text: 'FROM / JOIN (Cargar origen)' },
      { id: 'where', text: 'WHERE (Filtrar filas crudas)' },
      { id: 'group', text: 'GROUP BY (Definir grano/grupos)' },
      { id: 'having', text: 'HAVING (Filtrar grupos)' },
      { id: 'select', text: 'SELECT (Calcular columnas y alias)' },
      { id: 'distinct', text: 'DISTINCT (Eliminar duplicados)' },
      { id: 'order', text: 'ORDER BY (Ordenar salida)' },
      { id: 'limit', text: 'LIMIT (Recortar filas finales)' }
    ],
    correctOrder: ['from', 'where', 'group', 'having', 'select', 'distinct', 'order', 'limit'],
    successNote: 'Dominas el flujo interno del motor. Por eso ORDER BY sí reconoce alias definidos en SELECT, mientras que WHERE y GROUP BY en SQL estándar no.'
  },
  {
    id: 2,
    title: 'Módulo 2: Lógica Trivaluada y Trampas con NULL',
    type: 'analysis',
    theory: `
      <p>En SQL la lógica no es binaria (Verdadero / Falso), sino <strong>trivaluada</strong>: <code>TRUE</code>, <code>FALSE</code> y <code>UNKNOWN</code>.</p>
      <p><code>NULL</code> no equivale a cero ni a una cadena vacía; representa <strong>ausencia de información conocida</strong>. Por tanto, comparar <code>coartada_verificada != 'Sí'</code> sobre una fila donde el valor es <code>NULL</code> produce <code>UNKNOWN</code>, y la cláusula <code>WHERE</code> solo conserva filas estrictamente <code>TRUE</code>.</p>
    `,
    evidenceTitle: 'Tabla: sospechosos (4 registros)',
    evidenceHeaders: ['id', 'nombre', 'coartada_verificada'],
    evidenceRows: [
      ['1', 'Lord Blackwood', "'Sí'"],
      ['2', 'Lady Evelyn', "'No'"],
      ['3', 'Coronel Moran', 'NULL'],
      ['4', 'Profesor Moriarty', 'NULL']
    ],
    sqlSnippet: `SELECT nombre\nFROM sospechosos\nWHERE coartada_verificada != 'Sí';`,
    question: '¿Cuántas filas devuelve exactamente esta consulta y por qué?',
    options: [
      {
        id: 'a',
        text: '3 filas (Lady Evelyn, Coronel Moran y Moriarty), porque NULL es distinto de "Sí".',
        correct: false,
        explanation: 'Error frecuente. Para el motor, comparar NULL != "Sí" da UNKNOWN, no TRUE. Moran y Moriarty quedan descartados silenciosamente.'
      },
      {
        id: 'b',
        text: '1 fila (solo Lady Evelyn), porque las comparaciones con NULL evalúan a UNKNOWN y WHERE las descarta.',
        correct: true,
        explanation: 'Exacto. Para incluir los desconocidos deberías escribir: WHERE coartada_verificada != \'Sí\' OR coartada_verificada IS NULL.'
      },
      {
        id: 'c',
        text: '0 filas, porque el operador != lanza un error de ejecución cuando encuentra valores NULL.',
        correct: false,
        explanation: 'SQL no lanza error al comparar con NULL; simplemente evalúa a UNKNOWN y omite esas filas sin advertencia.'
      }
    ]
  },
  {
    id: 3,
    title: 'Módulo 3: Precedencia de Operadores (AND vs. OR)',
    type: 'analysis',
    theory: `
      <p>Al igual que la multiplicación tiene prioridad sobre la suma en aritmética, el operador lógico <code>AND</code> tiene <strong>mayor precedencia</strong> que <code>OR</code>.</p>
      <p>Escribir <code>A OR B AND C</code> se interpreta como <code>A OR (B AND C)</code>. Omitir paréntesis al combinar filtros de lugar y tiempo es una de las causas más graves de falsos positivos en investigaciones de datos.</p>
    `,
    evidenceTitle: 'Tabla: movimientos_estacion (3 registros)',
    evidenceHeaders: ['sospechoso', 'distrito', 'hora'],
    evidenceRows: [
      ['Moriarty', "'Whitechapel'", '23'],
      ['Sebastian', "'Soho'", '23'],
      ['Irene', "'Whitechapel'", '14']
    ],
    sqlSnippet: `SELECT sospechoso\nFROM movimientos_estacion\nWHERE distrito = 'Whitechapel' OR distrito = 'Soho'\n  AND hora = 23;`,
    question: 'Sin paréntesis, ¿qué sospechosos devuelve esta consulta?',
    options: [
      {
        id: 'a',
        text: 'Solo Moriarty y Sebastian, porque ambos estuvieron a las 23 horas.',
        correct: false,
        explanation: 'Eso ocurriría solo si hubiera paréntesis alrededor de los distritos: (distrito = \'Whitechapel\' OR distrito = \'Soho\') AND hora = 23.'
      },
      {
        id: 'b',
        text: 'Moriarty, Sebastian e Irene, porque AND se evalúa antes que OR.',
        correct: true,
        explanation: 'Correcto. El motor agrupa (distrito = \'Soho\' AND hora = 23) —que cumple Sebastian— y lo une con OR distrito = \'Whitechapel\' —que cumplen Moriarty e Irene sin importar la hora—.'
      },
      {
        id: 'c',
        text: 'Solo Moriarty, porque cumple las dos primeras condiciones.',
        correct: false,
        explanation: 'Revisa la precedencia: AND une primero distrito = \'Soho\' con hora = 23.'
      }
    ]
  },
  {
    id: 4,
    title: 'Módulo 4: Granularidad y COUNT(*) vs. COUNT(columna)',
    type: 'analysis',
    theory: `
      <p>Cuando usas <code>GROUP BY</code>, cambias el <strong>grano</strong> (nivel de detalle) de la tabla: pasas de una fila por evento a una fila por grupo.</p>
      <p>Dentro de cada grupo, existe una diferencia crítica entre funciones de agregación:</p>
      <ul style="margin-top: 0.4rem; padding-left: 1.2rem;">
        <li><code>COUNT(*)</code> cuenta el total de filas del grupo, sin importar si tienen valores <code>NULL</code>.</li>
        <li><code>COUNT(columna)</code> cuenta únicamente las filas donde esa columna <strong>no es NULL</strong>.</li>
        <li><code>AVG(columna)</code> divide la suma entre <code>COUNT(columna)</code>, ignorando los nulos (no los trata como cero).</li>
      </ul>
    `,
    evidenceTitle: 'Tabla: sobornos_detectados (4 registros)',
    evidenceHeaders: ['agente', 'monto'],
    evidenceRows: [
      ['Inspect. Lestrade', '100'],
      ['Inspect. Lestrade', 'NULL'],
      ['Inspect. Gregson', '200'],
      ['Inspect. Gregson', '200']
    ],
    sqlSnippet: `SELECT agente,\n       COUNT(*) AS filas,\n       COUNT(monto) AS registros_validos,\n       AVG(monto) AS promedio\nFROM sobornos_detectados\nGROUP BY agente;`,
    question: 'Para Inspect. Lestrade, ¿qué valores devuelven filas, registros_validos y promedio?',
    options: [
      {
        id: 'a',
        text: 'filas = 2, registros_validos = 1, promedio = 100',
        correct: true,
        explanation: 'Exacto. Hay 2 filas para Lestrade, pero solo 1 tiene monto no nulo (100). AVG() ignora el NULL y calcula 100 / 1 = 100.'
      },
      {
        id: 'b',
        text: 'filas = 2, registros_validos = 1, promedio = 50',
        correct: false,
        explanation: 'AVG() no trata NULL como 0. Si quisieras tratar nulos como cero deberías usar AVG(COALESCE(monto, 0)), lo cual sí daría 50.'
      },
      {
        id: 'c',
        text: 'filas = 1, registros_validos = 1, promedio = 100',
        correct: false,
        explanation: 'COUNT(*) cuenta todas las filas pertenecientes al grupo de Lestrade, incluidas aquellas con columnas nulas.'
      }
    ]
  },
  {
    id: 5,
    title: 'Módulo 5: Evaluación Cortocircuitada en CASE WHEN',
    type: 'analysis',
    theory: `
      <p>La expresión <code>CASE WHEN</code> no evalúa todas las condiciones en paralelo; las evalúa <strong>secuencialmente de arriba hacia abajo</strong> y se detiene en la <strong>primera condición verdadera</strong>.</p>
      <p>Si colocas una condición amplia antes de una específica, la específica jamás llegará a ejecutarse. Además, si omites la cláusula <code>ELSE</code> y ninguna rama se cumple, el motor devuelve <code>NULL</code>.</p>
    `,
    evidenceTitle: 'Consulta de clasificación de riesgo:',
    evidenceHeaders: ['antecedentes', 'Clasificación esperada'],
    evidenceRows: [
      ['0', "'Limpio'"],
      ['2', "'Sospechoso'"],
      ['7', "'Peligroso (5 o más)'"]
    ],
    sqlSnippet: `SELECT nombre,\n  CASE\n    WHEN antecedentes > 0 THEN 'Sospechoso'\n    WHEN antecedentes >= 5 THEN 'Peligroso'\n    ELSE 'Limpio'\n  END AS nivel_riesgo\nFROM ciudadanos;`,
    question: '¿Qué etiqueta recibe un criminal con 7 antecedentes en esta consulta?',
    options: [
      {
        id: 'a',
        text: "'Peligroso', porque 7 es mayor o igual que 5.",
        correct: false,
        explanation: 'Aunque 7 >= 5 es cierto, el motor evalúa primero WHEN antecedentes > 0. Como 7 > 0 es verdadero, asigna \'Sospechoso\' y sale del CASE.'
      },
      {
        id: 'b',
        text: "'Sospechoso', porque la primera rama (antecedentes > 0) captura el valor y detiene la evaluación.",
        correct: true,
        explanation: 'Correcto. Siempre debes ordenar las condiciones de la más restrictiva (antecedentes >= 5) a la más general (antecedentes > 0).'
      },
      {
        id: 'c',
        text: 'NULL, porque hay conflicto entre dos condiciones verdaderas.',
        correct: false,
        explanation: 'SQL no produce ambigüedad ni error; aplica evaluación secuencial de arriba hacia abajo.'
      }
    ]
  },
  {
    id: 6,
    title: 'Módulo 6: Cardinalidad en JOIN y Multiplicación de Filas',
    type: 'analysis',
    theory: `
      <p>Un <code>JOIN</code> no solo "pega columnas": realiza un producto cartesiano filtrado entre dos conjuntos. Si una clave aparece <strong>N veces</strong> en la tabla izquierda y <strong>M veces</strong> en la tabla derecha, el resultado generará <strong>N × M filas</strong> para esa clave.</p>
      <p>Unir dos tablas de detalle (por ejemplo, <em>llamadas</em> y <em>transferencias</em> de un mismo sospechoso) sin agrupar antes provoca una explosión combinatoria que infla artificialmente cualquier <code>SUM()</code> o <code>COUNT()</code>.</p>
    `,
    evidenceTitle: 'Tablas: llamadas (2 filas para ID 10) y transferencias (3 filas para ID 10)',
    evidenceHeaders: ['Tabla', 'Registros para sospechoso_id = 10'],
    evidenceRows: [
      ['llamadas', '2 llamadas registradas'],
      ['transferencias', '3 transferencias registradas']
    ],
    sqlSnippet: `SELECT l.sospechoso_id, COUNT(*) AS total_eventos\nFROM llamadas l\nINNER JOIN transferencias t\n  ON l.sospechoso_id = t.sospechoso_id\nWHERE l.sospechoso_id = 10\nGROUP BY l.sospechoso_id;`,
    question: '¿Qué número devolverá total_eventos para el sospechoso 10?',
    options: [
      {
        id: 'a',
        text: '5 (2 llamadas + 3 transferencias).',
        correct: false,
        explanation: 'Sumar filas verticalmente corresponde a UNION ALL. Un JOIN cruza cada llamada con cada transferencia.'
      },
      {
        id: 'b',
        text: '6 (2 llamadas × 3 transferencias, producto cartesiano por clave repetida).',
        correct: true,
        explanation: 'Exacto. Cada una de las 2 llamadas se empareja con las 3 transferencias (2 × 3 = 6). Para evitarlo, debes pre-agregar cada tabla en una subconsulta o CTE antes de unirlas.'
      },
      {
        id: 'c',
        text: '3 (el máximo de filas entre ambas tablas).',
        correct: false,
        explanation: 'El motor genera todas las combinaciones posibles donde coincida la condición ON.'
      }
    ]
  },
  {
    id: 7,
    title: 'Módulo 7: WHERE vs. HAVING y la Trampa del LEFT JOIN',
    type: 'analysis',
    theory: `
      <p>Dos reglas de oro sobre el filtrado:</p>
      <ol style="margin-top: 0.4rem; padding-left: 1.2rem;">
        <li><strong>WHERE vs. HAVING:</strong> <code>WHERE</code> descarta filas individuales antes de agrupar; <code>HAVING</code> descarta grupos completos después de calcular métricas agregadas.</li>
        <li><strong>LEFT JOIN + WHERE:</strong> En un <code>LEFT JOIN</code>, si una fila izquierda no tiene pareja derecha, sus columnas derechas se rellenan con <code>NULL</code>. Si luego pones una condición sobre la tabla derecha en el <code>WHERE</code> (ej. <code>WHERE b.estado = 'Activo'</code>), eliminas todos los <code>NULL</code> y destruyes el <code>LEFT JOIN</code>.</li>
      </ol>
    `,
    evidenceTitle: 'Objetivo: Listar TODOS los detectives y contar solo sus casos cerrados (incluyendo quienes tienen 0).',
    evidenceHeaders: ['Consulta A', 'Consulta B'],
    evidenceRows: [
      ['Filtro en WHERE: ... LEFT JOIN casos c ON d.id = c.det_id WHERE c.estado = \'Cerrado\'', 'Filtro en ON: ... LEFT JOIN casos c ON d.id = c.det_id AND c.estado = \'Cerrado\'']
    ],
    sqlSnippet: `SELECT d.nombre, COUNT(c.id) AS casos_cerrados\nFROM detectives d\nLEFT JOIN casos c\n  ON d.id = c.det_id AND c.estado = 'Cerrado'\nGROUP BY d.nombre;`,
    question: '¿Por qué la Consulta B (filtro en ON) sí incluye a los detectives con 0 casos cerrados mientras que la Consulta A los elimina?',
    options: [
      {
        id: 'a',
        text: 'Porque la cláusula ON filtra la tabla derecha ANTES de preservar las filas sin coincidencia del LEFT JOIN; WHERE filtra DESPUÉS y descarta los NULL.',
        correct: true,
        explanation: 'Impecable. En la Consulta B, si un detective no tiene casos cerrados, LEFT JOIN conserva su fila con c.id = NULL, y COUNT(c.id) devuelve 0.'
      },
      {
        id: 'b',
        text: 'Porque WHERE no permite comparar cadenas de texto cuando hay un GROUP BY.',
        correct: false,
        explanation: 'WHERE sí permite filtrar texto antes de agrupar; el problema aquí es que anula el comportamiento externo del LEFT JOIN.'
      },
      {
        id: 'c',
        text: 'Ambas consultas devuelven exactamente el mismo resultado.',
        correct: false,
        explanation: 'La Consulta A excluye por completo a cualquier detective que no tenga al menos un caso cerrado.'
      }
    ]
  },
  {
    id: 8,
    title: 'Módulo 8: Auditoría Forense de Consultas Defectuosas',
    type: 'analysis',
    theory: `
      <p>En producción, las peores consultas no son las que fallan con un error de sintaxis, sino las que <strong>ejecutan sin errores pero entregan cifras falsas</strong>.</p>
      <p>Observa esta consulta escrita por un agente novato para obtener el total incautado por cada banda criminal que haya tenido al menos 2 operativos:</p>
    `,
    evidenceTitle: 'Consulta bajo auditoría:',
    evidenceHeaders: ['Línea', 'Código SQL'],
    evidenceRows: [
      ['1', 'SELECT banda, SUM(botin) AS total_botin'],
      ['2', 'FROM operativos'],
      ['3', 'WHERE COUNT(*) >= 2'],
      ['4', 'GROUP BY banda;']
    ],
    sqlSnippet: `SELECT banda, SUM(botin) AS total_botin\nFROM operativos\nWHERE COUNT(*) >= 2\nGROUP BY banda;`,
    question: '¿Cuál es el diagnóstico técnico exacto de por qué falla esta consulta?',
    options: [
      {
        id: 'a',
        text: 'Falta un ORDER BY después de GROUP BY; SQL exige ordenar siempre que se agrupa.',
        correct: false,
        explanation: 'ORDER BY es opcional. Un GROUP BY funciona perfectamente sin ORDER BY.'
      },
      {
        id: 'b',
        text: 'Se usa COUNT(*) dentro de WHERE; las funciones de agregación no existen en fase WHERE porque los grupos aún no se han formado. Debe ir en HAVING.',
        correct: true,
        explanation: 'Exacto. Por orden de ejecución, WHERE ocurre antes que GROUP BY. La condición sobre el conteo del grupo debe escribirse en HAVING COUNT(*) >= 2.'
      },
      {
        id: 'c',
        text: 'No se puede combinar COUNT(*) con SUM(botin) en la misma consulta.',
        correct: false,
        explanation: 'Puedes usar múltiples funciones de agregación distintas (COUNT, SUM, AVG, MAX) simultáneamente sobre el mismo GROUP BY.'
      }
    ]
  },
  {
    id: 9,
    title: 'Módulo 9: Ordenamiento Multicriterio y Desempates',
    type: 'builder',
    theory: `
      <p>Cuando ordenas resultados reales (como sospechosos por nivel de alerta o transacciones por monto), los empates son inevitables. Si solo ordenas por una columna, el orden entre filas empatadas es <strong>no determinista</strong>.</p>
      <p><code>ORDER BY col1 DESC, col2 ASC</code> ordena primero por <code>col1</code> de mayor a menor y, únicamente cuando dos filas empatan en <code>col1</code>, desempata usando <code>col2</code> de menor a mayor.</p>
    `,
    prompt: 'Necesitamos priorizar sospechosos: primero los de MAYOR puntuación de riesgo (riesgo), y en caso de empate, los que tengan la fecha de registro MÁS ANTIGUA primero (fecha_registro). Completa la cláusula:',
    templatePrefix: 'SELECT nombre, riesgo, fecha_registro FROM sospechosos ORDER BY ',
    templateSuffix: ';',
    options: [
      { id: 'opt1', text: 'riesgo DESC, fecha_registro ASC', correct: true },
      { id: 'opt2', text: 'riesgo ASC, fecha_registro DESC', correct: false },
      { id: 'opt3', text: 'fecha_registro ASC, riesgo DESC', correct: false }
    ],
    errorHint: 'Recuerda: mayor riesgo primero implica DESC; fecha más antigua primero (cronológica) implica ASC, y el criterio principal debe ir primero.',
    successNote: 'Correcto. El primer criterio (riesgo DESC) agrupa por prioridad y el segundo (fecha_registro ASC) resuelve empates cronológicamente.'
  },
  {
    id: 10,
    title: 'Módulo 10: Búsqueda de Patrones Exactos con LIKE',
    type: 'builder',
    theory: `
      <p>El operador <code>LIKE</code> permite validar formatos estructurados mediante dos comodines:</p>
      <ul style="margin-top: 0.4rem; padding-left: 1.2rem;">
        <li><code>%</code> representa <strong>cero, uno o muchos</strong> caracteres.</li>
        <li><code>_</code> (guion bajo) representa <strong>exactamente un carácter</strong> en esa posición.</li>
      </ul>
      <p style="margin-top: 0.4rem;">Combinar ambos permite filtrar códigos con longitud y estructura fija sin necesidad de expresiones regulares complejas.</p>
    `,
    prompt: 'Buscamos códigos de expediente que empiecen por "SY-", tengan exactamente 3 caracteres intermedios cualquiera, y terminen en "-9" (ejemplo válido: SY-40B-9). Elige el patrón exacto:',
    templatePrefix: "SELECT codigo FROM expedientes WHERE codigo LIKE ",
    templateSuffix: ';',
    options: [
      { id: 'opt1', text: "'SY-___-9'", correct: true },
      { id: 'opt2', text: "'SY-%-9'", correct: false },
      { id: 'opt3', text: "'SY-_-9'", correct: false }
    ],
    errorHint: 'El comodín % aceptaría códigos de cualquier longitud (como SY-1-9 o SY-999999-9). Necesitas exactamente 3 guiones bajos (___).',
    successNote: 'Preciso. Tres guiones bajos (___) garantizan exactamente tres posiciones antes del sufijo -9.'
  },
  {
    id: 11,
    title: 'Módulo 11: El Peligro de Usar DISTINCT como Parche',
    type: 'analysis',
    theory: `
      <p><code>SELECT DISTINCT</code> evalúa la combinación completa de columnas proyectadas y elimina filas idénticas.</p>
      <p>Sin embargo, en análisis de datos, usar <code>DISTINCT</code> sin investigar por qué había duplicados suele ser un <strong>antipatrón</strong>: si dos personas distintas comparten nombre y ciudad, <code>SELECT DISTINCT nombre, ciudad</code> las fusionará en una sola fila y perderás un registro real.</p>
    `,
    evidenceTitle: 'Tabla: testigos (3 personas distintas)',
    evidenceHeaders: ['testigo_id', 'nombre', 'barrio'],
    evidenceRows: [
      ['101', 'John Smith', 'Camden'],
      ['102', 'John Smith', 'Camden'],
      ['103', 'Mary Watson', 'Chelsea']
    ],
    sqlSnippet: `SELECT DISTINCT nombre, barrio\nFROM testigos;`,
    question: '¿Qué problema analítico provoca esta consulta sobre la tabla testigos?',
    options: [
      {
        id: 'a',
        text: 'Devuelve 2 filas en lugar de 3, colapsando a dos testigos distintos (ID 101 y 102) solo porque son homónimos en el mismo barrio.',
        correct: true,
        explanation: 'Exacto. DISTINCT opera sobre las columnas seleccionadas, no sobre la clave primaria oculta. Si quieres contar personas únicas, debes incluir o contar testigo_id.'
      },
      {
        id: 'b',
        text: 'Devuelve 3 filas porque testigo_id sigue siendo distinto internamente.',
        correct: false,
        explanation: 'DISTINCT solo inspecciona las columnas incluidas en el SELECT (nombre y barrio).'
      },
      {
        id: 'c',
        text: 'Lanza error porque DISTINCT solo admite una columna.',
        correct: false,
        explanation: 'DISTINCT aplica siempre a toda la tupla de columnas del SELECT.'
      }
    ]
  },
  {
    id: 12,
    title: 'Módulo 12: Subconsultas y la Trampa Mortal de NOT IN + NULL',
    type: 'analysis',
    theory: `
      <p>Una subconsulta con <code>IN</code> equivale a una cadena de igualdades unidas por <code>OR</code>: <code>id IN (1, 2, NULL)</code> es <code>id = 1 OR id = 2 OR id = NULL</code>.</p>
      <p>Pero su negación, <code>NOT IN</code>, equivale a desigualdades unidas por <strong>AND</strong>: <code>id != 1 AND id != 2 AND id != NULL</code>. Como <code>id != NULL</code> siempre es <code>UNKNOWN</code>, toda la expresión <code>AND</code> se vuelve <code>UNKNOWN</code> y <strong>NOT IN devuelve 0 filas</strong> si la subconsulta contiene un solo <code>NULL</code>.</p>
    `,
    evidenceTitle: 'Tabla: sospechosos (IDs: 1, 2, 3) | Tabla: coartadas_confirmadas (sospechoso_id: 1, NULL)',
    evidenceHeaders: ['Tabla', 'Valores en columna'],
    evidenceRows: [
      ['sospechosos.id', '1, 2, 3'],
      ['coartadas_confirmadas.sospechoso_id', '1, NULL']
    ],
    sqlSnippet: `SELECT id\nFROM sospechosos\nWHERE id NOT IN (\n  SELECT sospechoso_id FROM coartadas_confirmadas\n);`,
    question: '¿Cuántas filas devuelve esta consulta y cómo se previene este fallo en producción?',
    options: [
      {
        id: 'a',
        text: 'Devuelve 2 filas (IDs 2 y 3), porque NULL se ignora automáticamente en subconsultas.',
        correct: false,
        explanation: 'Falso. IN ignora el efecto del NULL cuando hay una coincidencia verdadera, pero NOT IN colapsa por completo ante un solo NULL.'
      },
      {
        id: 'b',
        text: 'Devuelve 0 filas; se previene filtrando WHERE sospechoso_id IS NOT NULL dentro de la subconsulta o usando NOT EXISTS.',
        correct: true,
        explanation: 'Sobresaliente. Esta es una de las preguntas estrella en entrevistas técnicas de SQL. NOT EXISTS no sufre de lógica trivaluada con nulos.'
      },
      {
        id: 'c',
        text: 'Devuelve 3 filas (1, 2 y 3) porque el NULL anula toda la subconsulta.',
        correct: false,
        explanation: 'Como WHERE exige TRUE y la expresión con AND da UNKNOWN, no pasa ni una sola fila.'
      }
    ]
  },
  {
    id: 13,
    title: 'Módulo 13: Normalización de Nulos en Cálculos con COALESCE',
    type: 'builder',
    theory: `
      <p>En SQL, cualquier operación aritmética donde intervenga un <code>NULL</code> propaga el nulo: <code>500 + NULL = NULL</code>. Si sumas columnas fila por fila (por ejemplo, <code>botin_efectivo + botin_joyas</code>) y una de las dos es <code>NULL</code>, perderás el monto de la otra columna.</p>
      <p><code>COALESCE(expr1, expr2, ...)</code> evalúa los argumentos en orden y devuelve el <strong>primer valor no nulo</strong>. Es estándar ANSI SQL (funciona en SQLite, PostgreSQL, SQL Server, MySQL y Oracle).</p>
    `,
    prompt: 'Queremos calcular el patrimonio_total de cada sospechoso sumando efectivo y joyas sin que un NULL en una columna anule la suma de la otra. Completa la expresión:',
    templatePrefix: 'SELECT nombre, ',
    templateSuffix: ' AS patrimonio_total FROM finanzas;',
    options: [
      { id: 'opt1', text: 'COALESCE(efectivo, 0) + COALESCE(joyas, 0)', correct: true },
      { id: 'opt2', text: 'COALESCE(efectivo + joyas, 0)', correct: false },
      { id: 'opt3', text: 'efectivo + joyas', correct: false }
    ],
    errorHint: 'Si haces COALESCE(efectivo + joyas, 0) y efectivo es 500 pero joyas es NULL, primero se calcula 500 + NULL = NULL y COALESCE devolvería 0, perdiendo los 500.',
    successNote: '¡Certificación completada! Aplicar COALESCE individualmente antes de sumar preserva los valores conocidos sin contaminar el cálculo.'
  }
];

// --- ESTADO GLOBAL DEL TUTORIAL ---
const tutorialState = {
  currentIndex: 0,
  completed: new Set(),
  seqSelection: null,
  seqUserOrder: []
};

// --- INICIALIZACIÓN ---
window.initTutorial = function() {
  tutorialState.currentIndex = 0;
  tutorialState.completed.clear();
  resetSequenceState();
  renderNav();
  renderCurrentModule();
};

function resetSequenceState() {
  const mod = MODULES[0];
  tutorialState.seqSelection = null;
  tutorialState.seqUserOrder = Array(mod.correctOrder.length).fill(null);
  tutorialState.shuffledSeqItems = shuffleArray(mod.items);
}

// --- RENDERIZADO DE BARRA DE NAVEGACIÓN ---
function renderNav() {
  const nav = document.getElementById('tutorial-nav');
  if (!nav) return;
  nav.innerHTML = '';

  MODULES.forEach((mod, idx) => {
    const btn = document.createElement('button');
    const isCompleted = tutorialState.completed.has(mod.id);
    const isActive = idx === tutorialState.currentIndex;

    btn.textContent = isCompleted ? `✓ ${mod.id}` : `${mod.id}`;
    btn.title = mod.title;
    btn.style.padding = '0.35rem 0.65rem';
    btn.style.fontSize = '0.85rem';
    btn.style.borderRadius = '4px';
    btn.style.cursor = 'pointer';
    btn.style.border = isActive ? '2px solid var(--accent)' : '1px solid var(--border)';
    btn.style.background = isCompleted ? 'rgba(46, 160, 67, 0.2)' : (isActive ? 'rgba(212, 175, 55, 0.15)' : 'var(--panel-bg)');
    btn.style.color = isCompleted ? 'var(--green)' : (isActive ? 'var(--accent)' : 'var(--text)');
    btn.style.fontWeight = isActive ? 'bold' : 'normal';

    btn.onclick = () => {
      if (typeof playClick === 'function') playClick();
      tutorialState.currentIndex = idx;
      renderNav();
      renderCurrentModule();
    };

    nav.appendChild(btn);
  });
}

// --- RENDERIZADO DEL MÓDULO ACTIVO ---
function renderCurrentModule() {
  const stage = document.getElementById('tutorial-stage');
  if (!stage) return;

  const mod = MODULES[tutorialState.currentIndex];
  const isCompleted = tutorialState.completed.has(mod.id);

  let html = `
    <div class="training-box" style="border-left: 4px solid ${isCompleted ? 'var(--green)' : 'var(--accent)'};">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.8rem;">
        <span style="font-size: 0.8rem; text-transform: uppercase; letter-spacing: 1px; color: var(--accent);">
          Expediente Formativo ${mod.id} de ${MODULES.length}
        </span>
        <span style="font-size: 0.85rem; color: ${isCompleted ? 'var(--green)' : 'var(--muted)'};">
          ${isCompleted ? '✅ Analizado y Superado' : '🔍 Pendiente de Análisis'}
        </span>
      </div>

      <h3 style="margin-bottom: 1rem;">${mod.title}</h3>

      <div class="concept-box" style="margin-bottom: 1.2rem; line-height: 1.6;">
        <strong>🎓 Fundamento Técnico:</strong>
        <div style="margin-top: 0.4rem;">${mod.theory}</div>
      </div>
  `;

  if (mod.type === 'sequence') {
    html += renderSequenceBody(mod);
  } else if (mod.type === 'analysis') {
    html += renderAnalysisBody(mod);
  } else if (mod.type === 'builder') {
    html += renderBuilderBody(mod);
  }

  html += `
      <div id="module-feedback" class="feedback" style="margin-top: 1rem; line-height: 1.5;"></div>

      <div style="display: flex; justify-content: space-between; margin-top: 1.5rem; padding-top: 1rem; border-top: 1px dashed var(--border);">
        <button id="btn-prev-mod" class="ghost" ${tutorialState.currentIndex === 0 ? 'disabled style="opacity:0.4;"' : ''}>← Anterior</button>
        <button id="btn-next-mod" class="primary" ${tutorialState.currentIndex === MODULES.length - 1 ? 'style="display:none;"' : ''}>Siguiente Módulo →</button>
      </div>
    </div>
  `;

  stage.innerHTML = html;

  // Enlazar eventos específicos según tipo
  if (mod.type === 'sequence') bindSequenceEvents(mod);
  if (mod.type === 'analysis') bindAnalysisEvents(mod);
  if (mod.type === 'builder') bindBuilderEvents(mod);

  const prevBtn = document.getElementById('btn-prev-mod');
  if (prevBtn && tutorialState.currentIndex > 0) {
    prevBtn.onclick = () => {
      if (typeof playClick === 'function') playClick();
      tutorialState.currentIndex--;
      renderNav();
      renderCurrentModule();
    };
  }

  const nextBtn = document.getElementById('btn-next-mod');
  if (nextBtn && tutorialState.currentIndex < MODULES.length - 1) {
    nextBtn.onclick = () => {
      if (typeof playClick === 'function') playClick();
      tutorialState.currentIndex++;
      renderNav();
      renderCurrentModule();
    };
  }

  updateFinishButton();
}

// --- SUB-RENDER: MÓDULO DE SECUENCIA LÓGICA ---
function renderSequenceBody(mod) {
  let poolHtml = '<div class="pool" id="seq-pool" style="margin-bottom: 1rem;">';
  tutorialState.shuffledSeqItems.forEach(item => {
    if (!tutorialState.seqUserOrder.includes(item.id)) {
      const selectedClass = tutorialState.seqSelection === item.id ? ' selected' : '';
      poolHtml += `<div class="drag-item${selectedClass}" data-id="${item.id}">${item.text}</div>`;
    }
  });
  poolHtml += '</div>';

  let slotsHtml = '<div class="slots" id="seq-slots">';
  mod.correctOrder.forEach((_, idx) => {
    const placedId = tutorialState.seqUserOrder[idx];
    const placedItem = placedId ? mod.items.find(i => i.id === placedId) : null;
    slotsHtml += `
      <div class="slot-row">
        <div class="slot-number">${idx + 1}.</div>
        <div class="drop-zone ${placedItem ? 'filled' : ''}" data-slot="${idx}">
          ${placedItem ? `<span class="drag-item" style="margin:0;">${placedItem.text}</span>` : '<span style="color:var(--muted); font-size:0.85rem;">Haz clic para asignar fase</span>'}
        </div>
      </div>
    `;
  });
  slotsHtml += '</div>';

  return `
    <p style="font-weight: bold; margin-bottom: 0.8rem;">${mod.prompt}</p>
    ${poolHtml}
    ${slotsHtml}
  `;
}

function bindSequenceEvents(mod) {
  document.querySelectorAll('#seq-pool .drag-item').forEach(el => {
    el.onclick = () => {
      if (typeof playClick === 'function') playClick();
      const id = el.getAttribute('data-id');
      tutorialState.seqSelection = tutorialState.seqSelection === id ? null : id;
      renderCurrentModule();
    };
  });

  document.querySelectorAll('#seq-slots .drop-zone').forEach(zone => {
    zone.onclick = () => {
      const idx = parseInt(zone.getAttribute('data-slot'), 10);
      if (tutorialState.seqUserOrder[idx]) {
        if (typeof playClick === 'function') playClick();
        tutorialState.seqUserOrder[idx] = null;
        renderCurrentModule();
      } else if (tutorialState.seqSelection) {
        if (typeof playClick === 'function') playClick();
        tutorialState.seqUserOrder[idx] = tutorialState.seqSelection;
        tutorialState.seqSelection = null;
        renderCurrentModule();
        validateSequence(mod);
      }
    };
  });
}

function validateSequence(mod) {
  if (tutorialState.seqUserOrder.includes(null)) return;

  const feedback = document.getElementById('module-feedback');
  let allCorrect = true;

  tutorialState.seqUserOrder.forEach((id, idx) => {
    const zone = document.querySelector(`#seq-slots .drop-zone[data-slot="${idx}"]`);
    if (id === mod.correctOrder[idx]) {
      zone.classList.add('correct');
      zone.classList.remove('incorrect');
    } else {
      zone.classList.add('incorrect');
      zone.classList.remove('correct');
      allCorrect = false;
    }
  });

  if (allCorrect) {
    if (typeof playSuccess === 'function') playSuccess();
    tutorialState.completed.add(mod.id);
    feedback.className = 'feedback success';
    feedback.innerHTML = `✅ <strong>Análisis Correcto:</strong> ${mod.successNote}`;
    renderNav();
    updateFinishButton();
  } else {
    if (typeof playError === 'function') playError();
    feedback.className = 'feedback error';
    feedback.innerHTML = `⚠️ <strong>Orden lógico incorrecto:</strong> Revisa las casillas marcadas en rojo. Recuerda que el motor primero carga tablas (FROM), filtra filas (WHERE), agrupa (GROUP BY / HAVING) y recién después calcula las expresiones del SELECT.`;
  }
}

// --- SUB-RENDER: MÓDULO DE ANÁLISIS DE EVIDENCIA ---
function renderAnalysisBody(mod) {
  let tableHtml = `
    <div style="margin-bottom: 1rem; overflow-x: auto;">
      <div style="font-size: 0.85rem; color: var(--muted); margin-bottom: 0.3rem;">🗄️ ${mod.evidenceTitle}</div>
      <table style="width: 100%; border-collapse: collapse; font-family: var(--mono); font-size: 0.85rem; background: #0f0e11;">
        <thead>
          <tr style="border-bottom: 1px solid var(--border); color: var(--accent); text-align: left;">
            ${mod.evidenceHeaders.map(h => `<th style="padding: 0.5rem;">${h}</th>`).join('')}
          </tr>
        </thead>
        <tbody>
          ${mod.evidenceRows.map(row => `
            <tr style="border-bottom: 1px solid rgba(255,255,255,0.05);">
              ${row.map(cell => `<td style="padding: 0.45rem 0.5rem;">${cell}</td>`).join('')}
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;

  let codeHtml = `
    <pre style="background: #0f0e11; padding: 0.9rem; border-radius: 4px; font-family: var(--mono); color: #e6c24a; margin-bottom: 1rem; border-left: 4px solid var(--accent); overflow-x: auto;">${mod.sqlSnippet}</pre>
  `;

  let optionsHtml = `<p style="font-weight: bold; margin-bottom: 0.7rem;">🔎 ${mod.question}</p><div style="display: flex; flex-direction: column; gap: 0.6rem;">`;
  mod.options.forEach(opt => {
    optionsHtml += `
      <button class="analysis-opt-btn ghost" data-opt="${opt.id}" style="text-align: left; padding: 0.8rem 1rem; line-height: 1.4; border: 1px solid var(--border); justify-content: flex-start;">
        ${opt.text}
      </button>
    `;
  });
  optionsHtml += '</div>';

  return tableHtml + codeHtml + optionsHtml;
}

function bindAnalysisEvents(mod) {
  document.querySelectorAll('.analysis-opt-btn').forEach(btn => {
    btn.onclick = () => {
      const optId = btn.getAttribute('data-opt');
      const selectedOpt = mod.options.find(o => o.id === optId);
      const feedback = document.getElementById('module-feedback');

      document.querySelectorAll('.analysis-opt-btn').forEach(b => {
        b.style.borderColor = 'var(--border)';
        b.style.background = 'transparent';
      });

      if (selectedOpt.correct) {
        if (typeof playSuccess === 'function') playSuccess();
        btn.style.borderColor = 'var(--green)';
        btn.style.background = 'rgba(46, 160, 67, 0.15)';
        tutorialState.completed.add(mod.id);
        feedback.className = 'feedback success';
        feedback.innerHTML = `✅ <strong>Deducción Correcta:</strong> ${selectedOpt.explanation}`;
        renderNav();
        updateFinishButton();
      } else {
        if (typeof playError === 'function') playError();
        btn.style.borderColor = 'var(--accent-2)';
        btn.style.background = 'rgba(218, 54, 51, 0.15)';
        feedback.className = 'feedback error';
        feedback.innerHTML = `❌ <strong>Fallo de Análisis:</strong> ${selectedOpt.explanation}`;
      }
    };
  });
}

// --- SUB-RENDER: MÓDULO DE CONSTRUCCIÓN DE CLÁUSULA ---
function renderBuilderBody(mod) {
  const shuffledOpts = shuffleArray(mod.options);
  return `
    <p style="font-weight: bold; margin-bottom: 0.8rem;">🛠️ ${mod.prompt}</p>
    <div style="background: #0f0e11; padding: 1rem; border-radius: 4px; font-family: var(--mono); font-size: 1rem; color: var(--accent); margin-bottom: 1rem; line-height: 1.6; border-left: 4px solid var(--accent);">
      ${mod.templatePrefix}<span id="builder-slot" style="display:inline-block; min-width: 140px; border-bottom: 2px dashed var(--border); text-align:center; color: #fff; padding: 0 0.4rem;">[ selecciona expresión ]</span>${mod.templateSuffix}
    </div>
    <div class="pool" style="flex-direction: column; gap: 0.5rem; background: transparent; border: none; padding: 0;">
      ${shuffledOpts.map(opt => `
        <div class="drag-item builder-opt" data-opt="${opt.id}" style="font-family: var(--mono); text-align: left; padding: 0.7rem 1rem;">
          ${opt.text}
        </div>
      `).join('')}
    </div>
  `;
}

function bindBuilderEvents(mod) {
  document.querySelectorAll('.builder-opt').forEach(el => {
    el.onclick = () => {
      const optId = el.getAttribute('data-opt');
      const selectedOpt = mod.options.find(o => o.id === optId);
      const slot = document.getElementById('builder-slot');
      const feedback = document.getElementById('module-feedback');

      slot.textContent = selectedOpt.text;

      if (selectedOpt.correct) {
        if (typeof playSuccess === 'function') playSuccess();
        slot.style.color = 'var(--green)';
        slot.style.borderBottom = '2px solid var(--green)';
        tutorialState.completed.add(mod.id);
        feedback.className = 'feedback success';
        feedback.innerHTML = `✅ <strong>Construcción Válida:</strong> ${mod.successNote}`;
        renderNav();
        updateFinishButton();
      } else {
        if (typeof playError === 'function') playError();
        slot.style.color = 'var(--accent-2)';
        slot.style.borderBottom = '2px solid var(--accent-2)';
        feedback.className = 'feedback error';
        feedback.innerHTML = `❌ <strong>Revisa la lógica:</strong> ${mod.errorHint}`;
      }
    };
  });
}

// --- CONTROL DEL BOTÓN FINAL DE CERTIFICACIÓN ---
function updateFinishButton() {
  const finishBtn = document.getElementById('finish-training-btn');
  if (!finishBtn) return;

  if (tutorialState.completed.size === MODULES.length) {
    finishBtn.style.display = 'block';
  } else {
    finishBtn.style.display = 'none';
  }
}
