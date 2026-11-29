let editor = null;
let typingInterval = null; 

// ─── CARGAR EXPANSIONES ───
if (typeof CASES_T2 !== 'undefined' && Array.isArray(CASES_T2)) { CASES_T2.forEach(c => { if (!CASES.some(x => x.id === c.id)) CASES.push(c); }); }
if (typeof CASES_T3 !== 'undefined' && Array.isArray(CASES_T3)) { CASES_T3.forEach(c => { if (!CASES.some(x => x.id === c.id)) CASES.push(c); }); }
if (typeof CASES_T4 !== 'undefined' && Array.isArray(CASES_T4)) { CASES_T4.forEach(c => { if (!CASES.some(x => x.id === c.id)) CASES.push(c); }); }
if (typeof CASES_T5 !== 'undefined' && Array.isArray(CASES_T5)) { CASES_T5.forEach(c => { if (!CASES.some(x => x.id === c.id)) CASES.push(c); }); }

[
    typeof CASES_S2 !== 'undefined' ? CASES_S2 : [],
    typeof CASES_S2_CONTINUED !== 'undefined' ? CASES_S2_CONTINUED : [],
    typeof CASES_S2_ADVANCED !== 'undefined' ? CASES_S2_ADVANCED : []
].flat().forEach(c => {
    if (!CASES.some(x => x.id === c.id)) {
        CASES.push(c);
    }
});

CASES.sort((a, b) => a.season - b.season);

const state = { 
  currentCase: null, currentDB: null, expected: null, attempts: 0, 
  solvedCases: new Set(JSON.parse(localStorage.getItem('sqlCaseFilesSolved_v2') || '[]')),
  activeCourse: null // Guarda qué curso estamos jugando para filtrar el menú
};

// ─── NAVEGACIÓN Y VISTAS ───
window.startCourse = function(courseId) {
  playClick(); // 🔉 SONIDO
  
  state.activeCourse = courseId;
  const courseCases = CASES.filter(c => courseId === 's1' ? c.season <= 7 : c.season >= 100);
  
  if (courseCases.length === 0) {
    alert("⚠️ No se encontraron los casos para esta fase.");
    return;
  }

  document.getElementById('app').classList.remove('home-active');
  document.getElementById('home-view').style.display = 'none';
  document.getElementById('workspace-view').style.display = 'block';
  
  const firstUnsolved = courseCases.find(c => !state.solvedCases.has(c.id));
  loadCase(firstUnsolved ? firstUnsolved.id : courseCases[0].id);
};

window.goHome = function() {
  playClick(); // 🔉 SONIDO
  
  state.activeCourse = null;
  document.getElementById('app').classList.add('home-active');
  document.getElementById('workspace-view').style.display = 'none';
  document.getElementById('home-view').style.display = 'block';
  updateHomeProgress(); 
  renderSidebar(); 
};

function updateHomeProgress() {
  const s1Total = CASES.filter(c => c.season <= 7).length;
  const s1Solved = CASES.filter(c => c.season <= 7 && state.solvedCases.has(c.id)).length;
  const s2Total = CASES.filter(c => c.season >= 100).length;
  const s2Solved = CASES.filter(c => c.season >= 100 && state.solvedCases.has(c.id)).length;

  const p1 = s1Total > 0 ? Math.round((s1Solved / s1Total) * 100) : 0;
  const p2 = s2Total > 0 ? Math.round((s2Solved / s2Total) * 100) : 0;

  if(document.getElementById('prog-s1')) document.getElementById('prog-s1').innerText = `${p1}% (${s1Solved}/${s1Total})`;
  if(document.getElementById('fill-s1')) document.getElementById('fill-s1').style.width = `${p1}%`;
  
  if(document.getElementById('prog-s2')) document.getElementById('prog-s2').innerText = `${p2}% (${s2Solved}/${s2Total})`;
  if(document.getElementById('fill-s2')) document.getElementById('fill-s2').style.width = `${p2}%`;
}

function isCaseUnlocked(caseId) {
    const validCases = CASES.filter(c => c && c.id && Number.isFinite(Number(c.season)));
    const currentCase = validCases.find(c => c.id === caseId);
    if (!currentCase) return false;

    const isPhase2 = Number(currentCase.season) >= 100;
    const courseCases = validCases
        .filter(c => isPhase2 ? Number(c.season) >= 100 : (Number(c.season) >= 1 && Number(c.season) <= 7))
        .sort((a, b) => Number(a.season) - Number(b.season));

    const index = courseCases.findIndex(c => c.id === caseId);
    if (index === -1) return false;
    if (index === 0) return true;

    return state.solvedCases.has(courseCases[index - 1].id);
}

function updateProgressBar() {
  const total = CASES.length;
  const solved = state.solvedCases.size;
  const percent = total > 0 ? (solved / total) * 100 : 0;
  const textEl = document.getElementById('progress-text');
  const barEl = document.getElementById('progress-bar-fill');
  if (textEl && barEl) {
    textEl.innerText = `Progreso Global: ${solved} / ${total}`;
    barEl.style.width = `${percent}%`;
  }
}

function renderSidebar() {
  const container = document.getElementById('seasons');
  if (!container) return;
  container.innerHTML = '';
  
  if (!state.activeCourse) return;

  const seasonsMap = new Map();
  
  CASES.forEach(c => {
    if (state.activeCourse === 's1' && c.season > 7) return;
    if (state.activeCourse === 's2' && c.season < 100) return;

    if (!seasonsMap.has(c.season)) seasonsMap.set(c.season, { season: c.season, title: c.seasonTitle, cases: [] });
    seasonsMap.get(c.season).cases.push(c);
  });

  for (const s of Array.from(seasonsMap.values()).sort((a,b)=>a.season-b.season)) {
    const group = document.createElement('div');
    group.className = 'season-group';
    group.innerHTML = `<h4>Exp. ${s.season}: ${s.title}</h4>`;
    for (const c of s.cases) {
      const unlocked = isCaseUnlocked(c.id);
      const isSolved = state.solvedCases.has(c.id);
      const isActive = state.currentCase?.id === c.id;

      const item = document.createElement('div');
      item.className = `case-item${isActive ? ' active' : ''}${isSolved ? ' solved' : ''}${!unlocked ? ' locked' : ''}`;

      let icon = '📄';
      if (!unlocked) icon = '🔒';
      else if (isSolved) icon = '✅';

      item.innerHTML = `<span class="case-icon">${icon}</span><span>${c.title}</span>`;
      if (unlocked) item.onclick = () => loadCase(c.id);
      group.appendChild(item);
    }
    container.appendChild(group);
  }
}

async function loadCase(caseId) {
  if (!isCaseUnlocked(caseId)) return;

  try {
    const caseData = CASES.find(c => c.id === caseId);
    if (!caseData) return;
    if (state.currentDB) state.currentDB.close();

    state.currentCase = caseData;
    state.attempts = 0; state.lastError = null; state.lastResult = null;
    state.expected = computeExpectedResult(caseData);
    state.currentDB = buildCaseDatabase(caseData);

    renderSidebar();
    document.getElementById('case-season').textContent = `Expediente ${caseData.season} · ${caseData.seasonTitle}`;
    document.getElementById('case-title').textContent = caseData.title;
    
    const el = document.getElementById('case-briefing');
    if (typingInterval) clearInterval(typingInterval);
    el.textContent = '';
    let i = 0;
    typingInterval = setInterval(() => {
      if (i < caseData.briefing.length) { el.textContent += caseData.briefing.charAt(i); i++; }
      else { clearInterval(typingInterval); }
    }, 15);
    
    const conceptEl = document.getElementById('case-concept');
    if (conceptEl) conceptEl.innerHTML = caseData.concept || '';
    
    const taskTextEl = document.getElementById('task-text');
    taskTextEl.textContent = caseData.task;

    const statusEl = document.getElementById('case-status');
    if (state.solvedCases.has(caseData.id)) { statusEl.textContent = '✅ Caso Cerrado'; statusEl.classList.add('solved'); }
    else { statusEl.textContent = '🔒 Enigma Abierto'; statusEl.classList.remove('solved'); }

    document.getElementById('surrender-btn').style.display = 'none';

    const schemaSection = document.getElementById('schema-section');
    if (caseData.hideSchema) {
      schemaSection.style.display = 'none';
      taskTextEl.innerHTML += '<br><br>⚠️ <strong>Modo Jefe Final:</strong> Esquema clasificado. Usa <code>PRAGMA table_info(nombre_tabla);</code> para deducir las columnas.';
    } else {
      schemaSection.style.display = 'block';
    }

    const schemaContainer = document.getElementById('schema-viewer');
    schemaContainer.innerHTML = '';
    getSchema(state.currentDB).forEach(t => {
      const card = document.createElement('div');
      card.className = 'schema-card';
      const sample = getSampleRows(state.currentDB, t.name);
      let sampleHTML = '';
      if (sample.columns.length > 0) {
        sampleHTML = `<div style="margin-top:0.8rem; width:100%;"><table class="result-table" style="font-size:0.75rem;"><thead><tr>${sample.columns.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${sample.values.map(row => `<tr>${row.map(v => `<td>${v === null ? 'NULL' : v}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
      }
      card.innerHTML = `<strong>${t.name}</strong><code>${t.sql}</code>${sampleHTML}`;
      schemaContainer.appendChild(card);
    });

    const savedDraft = localStorage.getItem('sql_draft_v2_' + caseId) || '';
    editor.setValue(savedDraft);
    setupAutocomplete(state.currentDB);

    document.getElementById('result-container').innerHTML = '<p class="placeholder">Escribe tu deducción y ejecútala para ver qué revela.</p>';
    document.getElementById('hint-container').innerHTML = '<p class="placeholder">Si el caso se complica, pide ayuda. La lógica siempre prevalece.</p>';

  } catch (error) {
    console.error("Error al cargar el caso:", error);
    document.getElementById('case-title').textContent = "⚠️ Expediente corrupto";
    document.getElementById('case-briefing').textContent = "Este expediente contiene datos inválidos y no se puede cargar.";
    document.getElementById('result-container').innerHTML = `<p class="feedback ko">❌ Error técnico: ${error.message}.</p>`;
  }
}

function setupAutocomplete(db) {
  const schema = getSchema(db);
  let words = ['SELECT', 'FROM', 'WHERE', 'JOIN', 'LEFT JOIN', 'GROUP BY', 'ORDER BY', 'HAVING', 'LIMIT', 'COUNT', 'SUM', 'AVG', 'CASE', 'WHEN', 'THEN', 'ELSE', 'END', 'WITH', 'RECURSIVE', 'UNION', 'ALL', 'PRAGMA', 'table_info', 'NULL', 'IS', 'NOT', 'LIKE', 'DISTINCT', 'AS', 'NTILE', 'LAG', 'ROLLUP', 'PARTITION', 'OVER'];

  schema.forEach(t => {
    words.push(t.name);
    try {
      const cols = db.exec(`PRAGMA table_info(${t.name})`);
      if (cols && cols.length > 0) {
        cols[0].values.forEach(row => { if (row[1]) words.push(row[1]); });
      }
    } catch(e) { }
  });

  words = [...new Set(words)].sort();
  editor.setOption("hintOptions", {
    hint: function(cm) {
      const cur = cm.getCursor();
      const token = cm.getTokenAt(cur);
      const start = token.string.slice(0, cur.ch - token.start);
      if (start.length < 2) return; 
      return {
        list: words.filter(w => w.toLowerCase().startsWith(start.toLowerCase())),
        from: CodeMirror.Pos(cur.line, token.start),
        to: CodeMirror.Pos(cur.line, cur.ch)
      };
    }
  });
}

function renderResultTable(result) {
  const container = document.getElementById('result-container');
  if (!result || result.columns.length === 0) { container.innerHTML = '<p class="placeholder">Sin registros.</p>'; return; }
  if (result.empty) { container.innerHTML = `<p class="result-meta">0 registros.</p><p class="placeholder">La consulta no devolvió datos.</p>`; return; }
  const table = document.createElement('table');
  table.className = 'result-table';
  table.innerHTML = `<thead><tr>${result.columns.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${result.values.map(row => `<tr>${row.map(v => `<td>${v === null ? 'NULL' : v}</td>`).join('')}</tr>`).join('')}</tbody>`;
  container.innerHTML = `<p class="result-meta">${result.values.length} registro(s) encontrados.</p>`;
  container.appendChild(table);
}

function lanzarConfetti() {
  const colores = ['#d4af37', '#4caf7a', '#b33939', '#e6c24a', '#fff'];
  for (let i = 0; i < 50; i++) {
    const confetti = document.createElement('div');
    confetti.className = 'confetti';
    confetti.style.left = Math.random() * 100 + 'vw';
    confetti.style.backgroundColor = colores[Math.floor(Math.random() * colores.length)];
    confetti.style.animationDuration = (Math.random() * 2 + 2) + 's';
    confetti.style.animationDelay = Math.random() * 0.5 + 's';
    document.body.appendChild(confetti);
    setTimeout(() => confetti.remove(), 4000);
  }
}

async function runQuery() {
  if (!state.currentCase || !state.currentDB) return;
  
  playClick(); // 🔉 SONIDO AL HACER CLIC

  const runBtn = document.getElementById('run-btn');
  const originalText = runBtn.textContent;
  runBtn.disabled = true;
  runBtn.textContent = '⏳ Analizando...';

  const sql = editor.getValue();
  const isPragma = /^\s*PRAGMA\b/i.test(sql);

  state.attempts++; state.lastError = null;
  let userResult = null, error = null;

  try {
    await new Promise(r => setTimeout(r, 300));
    userResult = executeUserQuery(state.currentDB, sql, state.currentCase.hideSchema === true);
    state.lastResult = userResult;
    renderResultTable(userResult);
  } catch (e) {
    error = e; state.lastError = e;
    document.getElementById('result-container').innerHTML = `<p class="feedback ko">❌ Scotland Yard reporta un error: ${e.message}</p>`;
    playError(); // 🔉 SONIDO DE ERROR SQL
  } finally {
    runBtn.disabled = false;
    runBtn.textContent = originalText;
  }

  if (state.attempts >= 3 && !state.solvedCases.has(state.currentCase.id)) {
    document.getElementById('surrender-btn').style.display = 'block';
  }

  if (!error && state.expected && !isPragma) {
    let matched = false;
    try { matched = resultsMatch(userResult, state.expected, state.currentCase.ordered); } catch (e) { console.error(e); }

    if (matched) {
      state.solvedCases.add(state.currentCase.id);
      localStorage.setItem('sqlCaseFilesSolved_v2', JSON.stringify([...state.solvedCases]));
      renderSidebar();
      updateHomeProgress();
      
      const statusEl = document.getElementById('case-status');
      statusEl.textContent = '✅ Caso Cerrado';
      statusEl.classList.add('solved');

      const successMsg = state.currentCase.successMessage || '✅ ¡Excelente deducción! Has encontrado la información clave.';
      document.getElementById('hint-container').innerHTML = `<div class="hint success">${successMsg}</div>`;
      document.getElementById('result-container').innerHTML += `<p class="feedback ok">✅ Tu deducción encaja perfectamente con la evidencia.</p>`;
      document.getElementById('surrender-btn').style.display = 'none';
      
      playSuccess(); // 🔉 SONIDO DE VICTORIA
      lanzarConfetti();
    } else {
      let hint;
      try { hint = generateHint(state.currentCase, sql, null, userResult, state.expected, state.attempts, false); } 
      catch (e) { hint = '💡 Revisa tu consulta: columnas, filtros y orden.'; }
      document.getElementById('hint-container').innerHTML = `<div class="hint">${hint}</div>`;
      document.getElementById('result-container').innerHTML += `<p class="feedback ko">❌ La evidencia no coincide. Revisa tu lógica.</p>`;
      
      playError(); // 🔉 SONIDO DE FALLO (pero sin error de sintaxis)
    }
  } else if (isPragma && !error) {
    document.getElementById('hint-container').innerHTML = `<div class="hint success">🔍 Has revelado la estructura de la tabla. Ahora deduce qué columna contiene la contraseña y usa un <code>SELECT</code> para extraerla.</div>`;
  } else if (error) {
    let hint;
    try { hint = generateHint(state.currentCase, sql, error, null, state.expected, state.attempts, false); } 
    catch (e) { hint = '⚠️ Error en la consulta. Revisa comas, comillas y el nombre de las tablas/columnas.'; }
    document.getElementById('hint-container').innerHTML = `<div class="hint error">${hint}</div>`;
  }
}

function requestHint() {
  if (!state.currentCase) return;
  
  playClick(); // 🔉 SONIDO

  const sql = editor.getValue();
  let hint;
  try { hint = generateHint(state.currentCase, sql, state.lastError, state.lastResult, state.expected, state.attempts, true); } 
  catch (e) { hint = '💡 Revisa el esquema: ¿usas el nombre de columna exacto?'; }
  document.getElementById('hint-container').innerHTML = `<div class="hint">${hint}</div>`;
}

function surrender() {
  if (!state.currentCase) return;
  const confirm = window.confirm("¿Rendirse? Ver la solución cerrará el caso, pero no será una victoria real.");
  if (!confirm) return;

  playClick(); // 🔉 SONIDO

  editor.setValue(state.currentCase.solutionSQL);
  state.solvedCases.add(state.currentCase.id);
  localStorage.setItem('sqlCaseFilesSolved_v2', JSON.stringify([...state.solvedCases]));
  renderSidebar();
  updateHomeProgress();
  
  document.getElementById('case-status').textContent = '✅ Cerrado (Con Ayuda)';
  document.getElementById('case-status').classList.add('solved');
  document.getElementById('hint-container').innerHTML = `<div class="hint warn">🏳️ Has revelado la solución. Estudia la consulta para aprender.</div>`;
  document.getElementById('surrender-btn').style.display = 'none';
}

function resetGame() {
  if (!window.confirm("⚠️ ¿Estás seguro de que quieres borrar TODO tu progreso y empezar desde cero?")) return;
  localStorage.clear();
  window.location.reload();
}

document.addEventListener('DOMContentLoaded', async () => {
  if (typeof CASES === 'undefined' || !Array.isArray(CASES) || CASES.length === 0) {
    document.getElementById('main').innerHTML = `<div class="panel" style="border-color: red; color: red;"><h3>❌ Error de carga</h3><p>Revisa que los archivos de datos estén completos.</p></div>`;
    return;
  }

  // Inicializar el botón de Mute
  const muteBtn = document.getElementById('mute-btn');
  if (muteBtn) {
    muteBtn.textContent = isMuted ? '🔇 Sonido Apagado' : '🔊 Sonido Activado';
  }

  editor = CodeMirror.fromTextArea(document.getElementById('sql-editor'), {
    mode: 'text/x-sql', theme: 'dracula', lineNumbers: true, matchBrackets: true, indentUnit: 2, tabSize: 2,
    extraKeys: {
      "Ctrl-Enter": function() { runQuery(); },
      "Cmd-Enter": function() { runQuery(); },
      "Ctrl-Space": "autocomplete" 
    }
  });

  let saveTimeout;
  editor.on('change', () => {
    playTypewriter(); // 🔉 SONIDO DE MÁQUINA DE ESCRIBIR
    
    if (state.currentCase) {
      clearTimeout(saveTimeout);
      saveTimeout = setTimeout(() => { localStorage.setItem('sql_draft_v2_' + state.currentCase.id, editor.getValue()); }, 500);
    }
  });

  document.getElementById('run-btn').onclick = runQuery;
  document.getElementById('hint-btn').onclick = requestHint;
  document.getElementById('surrender-btn').onclick = surrender;
  document.getElementById('reset-btn').onclick = () => { if (state.currentCase) loadCase(state.currentCase.id); };

  const studyBtn = document.getElementById('study-btn');
  const modal = document.getElementById('solution-modal');
  const SQL_EXPLANATIONS = {
    'SELECT': 'Elige las columnas específicas.', 'FROM': 'Indica la tabla.', 'WHERE': 'Filtra filas.',
    'JOIN': 'Cruza dos tablas.', 'LEFT JOIN': 'Trae todo de la izquierda y cruza la derecha.',
    'GROUP BY': 'Agrupa filas por un valor.', 'HAVING': 'Filtra grupos.', 'ORDER BY': 'Ordena el resultado.',
    'LIMIT': 'Limita filas.', 'DISTINCT': 'Elimina duplicados.', 'CASE': 'Lógica condicional.',
    'RANK()': 'Asigna posiciones.', 'ROW_NUMBER()': 'Asigna números consecutivos.',
    'WITH': 'Crea una tabla temporal (CTE).', 'WITH RECURSIVE': 'Recorre jerarquías.',
    'NTILE': 'Divide en grupos (cuartiles).', 'LAG': 'Mira la fila anterior.', 'ROLLUP': 'Genera subtotales.'
  };

  function analyzeSQLForModal(sql) {
    const found = new Set();
    for (const kw in SQL_EXPLANATIONS) {
      if (new RegExp('\\b' + kw.replace('(', '\\(').replace(')', '\\)') + '\\b', 'i').test(sql)) found.add(kw);
    }
    const ul = document.getElementById('modal-explanations');
    ul.innerHTML = found.size === 0 ? '<li>Consulta básica.</li>' : '';
    found.forEach(kw => {
      const li = document.createElement('li');
      li.innerHTML = `<strong>${kw}</strong>: ${SQL_EXPLANATIONS[kw]}`;
      ul.appendChild(li);
    });
  }

  if (studyBtn && modal) {
    studyBtn.onclick = () => {
      if (!state.currentCase) return;
      playClick(); // 🔉 SONIDO AL ABRIR MODAL
      
      document.getElementById('modal-sql-code').textContent = state.currentCase.solutionSQL;
      analyzeSQLForModal(state.currentCase.solutionSQL);
      modal.showModal();
    };
    document.getElementById('close-modal-btn').onclick = () => {
      playClick(); // 🔉 SONIDO AL CERRAR MODAL
      modal.close();
    };
    modal.onclick = (e) => {
      const rect = modal.getBoundingClientRect();
      if (!(rect.top <= e.clientY && e.clientY <= rect.top + rect.height && rect.left <= e.clientX && e.clientX <= rect.left + rect.width)) modal.close();
    };
    document.getElementById('accept-solution-btn').onclick = () => {
      if (state.currentCase) {
        playClick(); // 🔉 SONIDO
        editor.setValue(state.currentCase.solutionSQL);
        document.getElementById('hint-container').innerHTML = '<div class="hint warn">📖 Solución copiada. Ejecútala para ver los resultados.</div>';
      }
      modal.close();
    };
  }

  const resetGameBtn = document.getElementById('reset-game-btn');
  if (resetGameBtn) resetGameBtn.onclick = resetGame;

  // ─── INICIALIZACIÓN DEL JUEGO (SIEMPRE AL DASHBOARD) ───
  try {
    await initSQL();
    
    document.getElementById('app').classList.add('home-active');
    document.getElementById('workspace-view').style.display = 'none';
    document.getElementById('home-view').style.display = 'block';
    
    updateHomeProgress();
    
  } catch (err) {
    console.error(err);
    document.getElementById('main').innerHTML = `<div class="panel" style="border-color: red; color: red;"><h3>❌ Error Crítico</h3><p>No se pudo iniciar SQLite.</p><pre>${err.message}</pre></div>`;
  }
});