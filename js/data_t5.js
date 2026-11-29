// ─────────────────────────────────────────────
// EXPEDIENTE MORIARTY: EL JEFE FINAL (T5)
// ─────────────────────────────────────────────
const CASES_T5 = [
  {
    id: 's17c1', season: 17, seasonTitle: 'El Jefe Final', title: 'La Cámara Acorazada',
    briefing: 'Has llegado al sanctasanctórum de la red. Frente a ti hay una cámara acorazada con la evidencia definitiva para encerrar a todos los conspiradores. Pero los planos de la caja fuerte han sido destruidos. No tienes el esquema a la vista. Deberás usar tus conocimientos forenses para deducir la estructura de la tabla y extraer la contraseña activa.',
    task: '1. Usa PRAGMA para descubrir las columnas de la tabla "boveda". 2. Luego, muestra la "contrasena" de la bóveda que esté activa (activa = 1).',
    successMessage: '✅ La bóveda se abre. En su interior no hay oro, sino los nombres de todos los políticos corruptos y la confesión firmada de Moriarty. La red ha caído para siempre. Has ganado el juego.',
    hideSchema: true, // <--- LA CLAVE DEL MODO JEFE FINAL
    concept: `🎓 <strong>Técnica final: PRAGMA table_info.</strong>
      Cuando no tienes el esquema de una base de datos, SQLite te permite auditar su estructura interna con un comando especial. <br><br>
      ⚠️ <strong>Aviso de seguridad:</strong> Para evitar sabotajes, tu editor solo acepta el comando exacto <code>PRAGMA table_info(nombre_tabla);</code> en este nivel. Te mostrará el nombre de las columnas y su tipo.
      <pre>PRAGMA table_info(boveda);</pre>
      Una vez que descubras las columnas en los resultados, escribe un <code>SELECT</code> normal para resolver el caso.`,
    schemaSQL: `CREATE TABLE boveda (id INTEGER PRIMARY KEY, contrasena TEXT, activa INTEGER);
      INSERT INTO boveda VALUES 
      (1, '1234', 0), 
      (2, 'MORIARTY_REX_1895', 1), 
      (3, 'FALSA', 0);`,
    solutionSQL: "SELECT contrasena FROM boveda WHERE activa = 1;",
    ordered: false,
    hints: [
      'Primero, escribe exactamente `PRAGMA table_info(boveda);` en el editor y ejecútalo.',
      'Mira los resultados: verás columnas como id, contrasena y activa.',
      'Ahora escribe la consulta: SELECT contrasena FROM boveda WHERE activa = 1;'
    ]
  }
];