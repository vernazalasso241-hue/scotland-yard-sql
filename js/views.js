window.VIEWS = {
  
  login: () => `
    <div id="login-overlay">
      <div class="login-box">
        <h1>Scotland Yard</h1>
        <p>Identifícate para acceder a los Archivos Secretos.</p>
        <input type="text" id="detective-name" placeholder="Tu nombre o alias (ej. Sherlock)" maxlength="20" autocomplete="off">
        <button id="btn-login" class="primary" style="width:100%; margin-top: 1rem;">🔍 Iniciar Entrenamiento</button>
      </div>
    </div>
  `,

  appLayout: () => `
    <div id="app" class="home-active" style="display: grid;">
      <aside id="sidebar" aria-label="Menú de Navegación">
        <h1>Scotland Yard</h1>
        <p class="tagline" id="user-tagline">Archivos Secretos · Depto. de Datos</p>
        <div class="progress-container" id="global-progress-container">
          <div class="progress-text" id="progress-text">Progreso Global: 0 / 0</div>
          <div class="progress-bar-bg"><div class="progress-bar-fill" id="progress-bar-fill" style="width: 0%;"></div></div>
        </div>
        <button id="btn-logout" class="ghost" style="width:100%; margin-bottom: 0.5rem; font-size: 0.8rem; padding: 0.4rem;">🚪 Cerrar Sesión</button>
        <button id="reset-game-btn" class="danger" style="width:100%; margin-bottom: 0.5rem; font-size: 0.8rem; padding: 0.4rem;">🗑️ Reiniciar Progreso</button>
        <button id="mute-btn" class="ghost" style="width:100%; margin-bottom: 1rem; font-size: 0.8rem; padding: 0.4rem;">🔊 Sonido Activado</button>
        <div id="seasons"><p class="placeholder" style="padding:1rem;">Cargando expedientes...</p></div>
      </aside>
      <main id="main" aria-live="polite">
        <div id="view-container"></div>
      </main>
    </div>
  `,

  dashboard: () => `
    <section id="home-view">
      <div style="margin-bottom: 2rem; text-align: center;">
        <h2 style="font-size: 2.8rem; margin-bottom: 0.5rem; font-family: 'Georgia', serif; color: var(--accent); text-shadow: 0 2px 10px rgba(212, 175, 55, 0.3);">Archivos Confidenciales</h2>
        <p style="color: var(--muted); font-size: 1.2rem; margin-bottom: 1.5rem;">Selecciona una temporada para continuar tu entrenamiento.</p>
        <button id="btn-open-tutorial" class="ghost" style="border-color: var(--accent); color: var(--accent); font-size: 0.9rem; padding: 0.5rem 1rem;">📚 Academia Forense SQL (13 Módulos)</button>
      </div>
      <div class="course-grid">
        <div class="course-card" id="card-s1">
          <div class="course-badge badge-t1">Temporada 1</div>
          <h3>El Legado de Moriarty</h3>
          <p>Los fundamentos. Aprende a leer tablas, filtrar registros y unir datos mientras resuelves el asesinato de Lord Blackwood.</p>
          <div class="course-progress-container">
            <span>Progreso</span>
            <div class="course-progress-bar-bg"><div class="course-progress-bar-fill" id="fill-s1" style="width: 0%;"></div></div>
            <span id="prog-s1">0% (0/17)</span>
          </div>
        </div>
        <div class="course-card" id="card-s2">
          <div class="course-badge badge-t2">Nivel Entrevistas</div>
          <h3>Los Casos Sin Resolver</h3>
          <p>SQL Avanzado para entrevistas. Domina funciones de ventana, Self-Joins, CTEs y reportes ejecutivos con Holmes.</p>
          <div class="course-progress-container">
            <span>Progreso</span>
            <div class="course-progress-bar-bg"><div class="course-progress-bar-fill green" id="fill-s2" style="width: 0%;"></div></div>
            <span id="prog-s2">0% (0/18)</span>
          </div>
        </div>
        <div class="course-card" id="card-s3">
          <div class="course-badge badge-t2">Temporada 3</div>
          <h3>El Caso del Reloj de Medianoche</h3>
          <p>Deduplicación con ROW_NUMBER, LEAD(), anti-joins y rutas recursivas con WITH RECURSIVE.</p>
          <div class="course-progress-container">
            <span>Progreso</span>
            <div class="course-progress-bar-bg"><div class="course-progress-bar-fill green" id="fill-s3" style="width: 0%;"></div></div>
            <span id="prog-s3">0% (0/4)</span>
          </div>
        </div>
      </div>
    </section>
  `,

  workspace: () => `
    <div id="workspace-view">
      <header id="case-header">
        <div>
          <button id="btn-back-home" style="margin-bottom: 0.5rem; background: transparent; border: none; color: var(--accent); cursor: pointer; padding: 0; font-size: 0.9rem; font-weight: bold;">← Volver al Menú Principal</button>
          <br>
          <span id="case-season" class="season-badge"></span>
          <h2 id="case-title">Cargando caso...</h2>
        </div>
        <span id="case-status" class="status-badge">🔒 Enigma Abierto</span>
      </header>
      <section id="briefing" class="panel">
        <h3>📜 Diario de Campo</h3>
        <p id="case-briefing" style="font-size: 1.05rem; min-height: 3rem;"></p>
        <div id="case-concept" class="concept-box"></div>
        <div id="case-task" class="task-box"><strong>🔎 Objetivo:</strong> <br><span id="task-text"></span></div>
      </section>
      <section id="schema-section" class="panel">
        <h3>🗄️ Archivos de la Policía (Esquema)</h3>
        <div id="schema-viewer" class="schema-grid"></div>
      </section>
      <section id="query-section" class="panel">
        <h3>🧠 Libreta de Deducciones (SQL)</h3>
        <textarea id="sql-editor" aria-label="Editor de consultas SQL"></textarea>
        <div class="actions">
          <button id="run-btn" class="primary">▶ Ejecutar Deducción</button>
          <button id="hint-btn">💡 Pedir Consejo a Watson</button>
          <button id="codex-btn" class="ghost" style="border-color: var(--accent); color: var(--accent);">📚 Manual de Consulta</button>
          <button id="surrender-btn" class="danger" style="display:none;">🏳️ Confesar Derrota</button>
          <button id="study-btn" class="ghost">👁️ Ver Solución (Estudio)</button>
          <button id="reset-btn" class="ghost">🔄 Revisar Escena</button>
        </div>
      </section>
      <section id="result-section" class="panel">
        <h3>🔎 Resultados de la Deducción</h3>
        <div id="result-container"><p class="placeholder">Escribe tu deducción y ejecútala para ver qué revela.</p></div>
        <div id="next-case-container" style="display: none; margin-top: 1rem; border-top: 1px dashed var(--border); padding-top: 1rem;">
          <button id="next-case-btn" class="primary" style="width: 100%; background: var(--green); border-color: var(--green); font-size: 1rem;">✅ ¡Excelente! Ir al Siguiente Expediente ➔</button>
        </div>
      </section>
      <section id="hint-section" class="panel">
        <h3>🧠 Consejos del Detective</h3>
        <div id="hint-container"><p class="placeholder">Si el caso se complica, pide ayuda.</p></div>
      </section>
    </div>
  `,

  tutorial: () => `
    <section id="manual-view">
      <div class="manual-header">
        <h2>🎓 Academia Forense de Análisis SQL</h2>
        <p>No memorices sintaxis: comprende cómo el motor de base de datos transforma conjuntos de filas paso a paso.</p>
      </div>

      <!-- BARRA DE NAVEGACIÓN DE MÓDULOS -->
      <div id="tutorial-nav" style="display: flex; flex-wrap: wrap; gap: 0.4rem; margin-bottom: 1.5rem; justify-content: center;"></div>

      <!-- CONTENEDOR DINÁMICO DEL MÓDULO ACTIVO -->
      <div id="tutorial-stage"></div>

      <div class="manual-footer" style="margin-top: 2rem;">
        <button id="finish-training-btn" class="primary" style="display: none; font-size: 1.15rem; padding: 1rem 2rem; width: 100%; background: var(--green); border-color: var(--green);">
          🚀 ¡Certificación Completada! Ir al Menú Principal
        </button>
      </div>
    </section>
  `,

  modal: () => `
    <dialog id="solution-modal">
      <div class="modal-header">
        <h3>🔍 Análisis Forense de la Solución</h3>
        <button id="close-modal-btn" class="ghost">&times;</button>
      </div>
      <div class="modal-body">
        <p>Esta es la consulta correcta. Aquí tienes el desglose de lo que hace cada componente:</p>
        <pre id="modal-sql-code"></pre>
        <ul id="modal-explanations"></ul>
      </div>
      <div class="modal-footer">
        <button id="accept-solution-btn" class="primary">📋 Copiar al Editor</button>
      </div>
    </dialog>
  `,

  codexModal: () => `
    <dialog id="codex-modal">
      <div class="modal-header">
        <h3>📚 Manual de Consulta Rápida</h3>
        <button id="close-codex-btn" class="ghost">&times;</button>
      </div>
      <div class="modal-body">
        <div class="theory-grid" style="grid-template-columns: 1fr;">
          <div class="theory-card" style="margin-bottom: 0;">
            <h4>1. Orden de Escritura vs. Orden Lógico de Ejecución</h4>
            <p style="font-size: 0.85rem; margin-bottom: 0.4rem;"><strong>Tú escribes:</strong> <code>SELECT ➔ FROM ➔ WHERE ➔ GROUP BY ➔ HAVING ➔ ORDER BY ➔ LIMIT</code></p>
            <p style="font-size: 0.85rem; color: var(--accent);"><strong>El motor ejecuta:</strong> <code>FROM / JOIN ➔ WHERE ➔ GROUP BY ➔ HAVING ➔ SELECT ➔ DISTINCT ➔ ORDER BY ➔ LIMIT</code></p>
            <p style="font-size: 0.8rem; color: var(--muted); margin-top: 0.4rem;">Por esta razón, un alias creado en <code>SELECT</code> no existe todavía cuando se evalúa el <code>WHERE</code>.</p>
          </div>
          <div class="theory-card" style="margin-bottom: 0;">
            <h4>2. Lógica Trivaluada (TRUE, FALSE, UNKNOWN)</h4>
            <ul>
              <li><code>NULL</code> significa ausencia de dato conocido, nunca cero ni texto vacío.</li>
              <li>Cualquier comparación directa (<code>= NULL</code>, <code>!= NULL</code>) devuelve <code>UNKNOWN</code>, y <code>WHERE</code> descarta todo lo que no sea estrictamente <code>TRUE</code>.</li>
              <li>Usa siempre <code>IS NULL</code>, <code>IS NOT NULL</code> o <code>COALESCE(col, valor)</code>.</li>
            </ul>
          </div>
          <div class="theory-card" style="margin-bottom: 0;">
            <h4>3. Granularidad, Agrupación y Uniones</h4>
            <ul>
              <li><code>WHERE</code> filtra filas crudas antes de agrupar; <code>HAVING</code> filtra grupos ya formados.</li>
              <li><code>COUNT(*)</code> cuenta todas las filas; <code>COUNT(columna)</code> ignora los valores <code>NULL</code>.</li>
              <li>En un <code>LEFT JOIN</code>, filtrar la tabla derecha dentro del <code>WHERE</code> elimina los nulos generados y lo convierte en un <code>INNER JOIN</code>.</li>
            </ul>
          </div>
          <div class="theory-card" style="margin-bottom: 0;">
            <h4>4. Condicionales y Funciones de Ventana</h4>
            <ul>
              <li><code>CASE WHEN</code> evalúa condiciones en orden descendente y se detiene en la primera verdadera.</li>
              <li><code>ROW_NUMBER()</code> asigna consecutivos únicos (1, 2, 3); <code>RANK()</code> deja huecos tras empates (1, 1, 3); <code>DENSE_RANK()</code> no deja huecos (1, 1, 2).</li>
            </ul>
          </div>
        </div>
      </div>
      <div class="modal-footer">
        <button id="accept-codex-btn" class="primary">Entendido, ¡A Investigar!</button>
      </div>
    </dialog>
  `
};
