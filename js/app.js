window.CASES = Array.isArray(window.CASES) ? window.CASES : [];

if (!window.__SCOTLAND_YARD_APP_LOADED__) {
  window.__SCOTLAND_YARD_APP_LOADED__ = true;

  var editor = null;
  var typingInterval = null;
  var autoAdvanceTimer = null;

  function mergeCasesIntoGlobal(sourceList) {
    if (!Array.isArray(sourceList)) return;
    sourceList.forEach(c => {
      if (c && c.id && !CASES.some(x => x && x.id === c.id)) {
        CASES.push(c);
      }
    });
  }

  // ─── CARGAR EXPANSIONES ───
  [
    typeof CASES_T2 !== 'undefined' ? CASES_T2 : [],
    typeof CASES_T3 !== 'undefined' ? CASES_T3 : [],
    typeof CASES_T4 !== 'undefined' ? CASES_T4 : [],
    typeof CASES_T5 !== 'undefined' ? CASES_T5 : [],
    typeof CASES_S2 !== 'undefined' ? CASES_S2 : [],
    typeof CASES_S2_CONTINUED !== 'undefined' ? CASES_S2_CONTINUED : [],
    typeof CASES_S2_ADVANCED !== 'undefined' ? CASES_S2_ADVANCED : [],
    typeof CASES_S2_MULTI !== 'undefined' ? CASES_S2_MULTI : [],
    typeof CASES_S3 !== 'undefined' ? CASES_S3 : []
  ].forEach(mergeCasesIntoGlobal);

  CASES.sort((a, b) => Number(a.season) - Number(b.season));

  var state = {
    currentCase: null,
    currentDB: null,
    expected: null,
    attempts: 0,
    lastError: null,
    lastResult: null,
    solvedCases: new Set(JSON.parse(localStorage.getItem('sqlCaseFilesSolved_v2') || '[]')),
    activeCourse: null
  };

  // ─── HELPERS DE CASOS Y PERMISOS ───
  function getCourseCases(courseId) {
    return CASES
      .filter(c => c && c.id && Number.isFinite(Number(c.season)))
      .filter(c => {
        const s = Number(c.season);
        if (courseId === 's1') return s >= 1 && s <= 17;
        if (courseId === 's2') return s >= 100 && s < 200;
        if (courseId === 's3') return s >= 200;
        return false;
      })
      .sort((a, b) => Number(a.season) - Number(b.season));
  }

  function caseAllowsWrite(caseData) {
    if (!caseData) return false;
    if (caseData.allowWrite === true) return true;
    return caseData.id === 'pro_20' || caseData.id === 'pro_21';
  }

  // ─── CONTROLADOR DE VISTAS ───
  async function renderView(viewName) {
    const root = document.getElementById('root');
    if (!root || typeof VIEWS === 'undefined') return;

    if (viewName === 'login') {
      root.innerHTML = VIEWS.login();
      const btnLogin = document.getElementById('btn-login');
      const nameInput = document.getElementById('detective-name');
      if (btnLogin) btnLogin.onclick = handleLogin;
      if (nameInput) {
        nameInput.addEventListener('keypress', (e) => {
          if (e.key === 'Enter') handleLogin();
        });
      }
    } else if (viewName === 'app') {
      root.innerHTML = VIEWS.appLayout();

      const detectiveName = localStorage.getItem('detectiveName');
      const taglineEl = document.getElementById('user-tagline');
      if (detectiveName && taglineEl) {
        taglineEl.textContent = `Detective ${detectiveName} · Depto. de Datos`;
      }

      const logoutBtn = document.getElementById('btn-logout');
      const resetGameBtn = document.getElementById('reset-game-btn');
      const muteBtn = document.getElementById('mute-btn');

      if (logoutBtn) logoutBtn.onclick = handleLogout;
      if (resetGameBtn) resetGameBtn.onclick = resetGame;
      if (muteBtn) muteBtn.onclick = () => { if (typeof toggleMute === 'function') toggleMute(); };

      await initGameEngine();

      if (localStorage.getItem('trainingDone') === 'true') {
        startCourse('s1');
      } else {
        showTutorial();
      }
    }
  }

  function showDashboard() {
    editor = null;
    state.activeCourse = null;

    const appEl = document.getElementById('app');
    const viewContainer = document.getElementById('view-container');
    if (!appEl || !viewContainer) return;

    appEl.classList.add('home-active');
    viewContainer.innerHTML = VIEWS.dashboard();

    document.getElementById('card-s1')?.addEventListener('click', () => startCourse('s1'));
    document.getElementById('card-s2')?.addEventListener('click', () => startCourse('s2'));
    document.getElementById('card-s3')?.addEventListener('click', () => startCourse('s3'));
    document.getElementById('btn-open-tutorial')?.addEventListener('click', showTutorial);

    updateHomeProgress();
    updateProgressBar();
    renderSidebar();
  }

  function showWorkspace() {
    editor = null;

    const appEl = document.getElementById('app');
    const viewContainer = document.getElementById('view-container');
    if (!appEl || !viewContainer) return;

    appEl.classList.remove('home-active');
    viewContainer.innerHTML = VIEWS.workspace();

    document.getElementById('btn-back-home').onclick = showDashboard;
    document.getElementById('run-btn').onclick = runQuery;
    document.getElementById('hint-btn').onclick = requestHint;
    document.getElementById('surrender-btn').onclick = surrender;
    document.getElementById('reset-btn').onclick = () => {
      if (state.currentCase) loadCase(state.currentCase.id);
    };

    document.getElementById('codex-btn').onclick = () => {
      if (typeof playClick === 'function') playClick();
      const codexModal = document.getElementById('codex-modal');
      if (codexModal && typeof codexModal.showModal === 'function') codexModal.showModal();
    };

    const studyBtn = document.getElementById('study-btn');
    if (studyBtn) {
      studyBtn.onclick = () => {
        if (typeof playClick === 'function') playClick();
        if (!state.currentCase) return;

        const modal = document.getElementById('solution-modal');
        const codeEl = document.getElementById('modal-sql-code');
        const expEl = document.getElementById('modal-explanations');

        if (codeEl) codeEl.textContent = state.currentCase.solutionSQL || '-- Solución no disponible';
        if (expEl) {
          expEl.innerHTML = '';
          const notes = Array.isArray(state.currentCase.solutionNotes)
            ? state.currentCase.solutionNotes
            : [state.currentCase.concept || 'Analiza cómo cada cláusula filtra, agrupa o proyecta los datos del expediente.'];
          notes.forEach(note => {
            const li = document.createElement('li');
            li.innerHTML = note;
            expEl.appendChild(li);
          });
        }
        if (modal && typeof modal.showModal === 'function') modal.showModal();
      };
    }

    const textArea = document.getElementById('sql-editor');
    if (textArea && typeof CodeMirror !== 'undefined') {
      editor = CodeMirror.fromTextArea(textArea, {
        mode: 'text/x-sql',
        theme: 'dracula',
        lineNumbers: true,
        matchBrackets: true,
        indentUnit: 2,
        tabSize: 2,
        extraKeys: {
          'Ctrl-Enter': () => runQuery(),
          'Cmd-Enter': () => runQuery(),
          'Ctrl-Space': 'autocomplete'
        }
      });

      editor.on('change', () => {
        if (typeof playTypewriter === 'function') playTypewriter();
        if (state.currentCase) {
          clearTimeout(window.saveTimeout);
          window.saveTimeout = setTimeout(() => {
            localStorage.setItem('sql_draft_v2_' + state.currentCase.id, editor.getValue());
          }, 500);
        }
      });
    }
  }

  function showTutorial() {
    editor = null;

    const appEl = document.getElementById('app');
    const viewContainer = document.getElementById('view-container');
    if (!appEl || !viewContainer) return;

    appEl.classList.remove('home-active');
    viewContainer.innerHTML = VIEWS.tutorial();
    if (typeof initTutorial === 'function') initTutorial();

    const finishBtn = document.getElementById('finish-training-btn');
    if (finishBtn) {
      finishBtn.onclick = () => {
        localStorage.setItem('trainingDone', 'true');
        if (typeof playSuccess === 'function') playSuccess();
        showDashboard();
      };
    }
  }

  // ─── LOGIN & LOGOUT ───
  window.handleLogin = function() {
    const nameInput = document.getElementById('detective-name');
    const name = nameInput ? nameInput.value.trim() : '';
    if (!name) {
      alert('Por favor, ingresa un nombre.');
      return;
    }

    localStorage.setItem('detectiveName', name);
    renderView('app');
  };

  window.handleLogout = function() {
    if (confirm('¿Seguro que quieres cerrar sesión?')) {
      localStorage.removeItem('detectiveName');
      window.location.reload();
    }
  };

  // ─── LÓGICA DEL JUEGO ───
  function getNextCaseId(currentId) {
    const courseCases = getCourseCases(state.activeCourse);
    const currentIndex = courseCases.findIndex(c => c.id === currentId);
    if (currentIndex !== -1 && currentIndex < courseCases.length - 1) {
      return courseCases[currentIndex + 1].id;
    }
    return null;
  }

  window.startCourse = function(courseId) {
    if (typeof playClick === 'function') playClick();
    state.activeCourse = courseId;
    const courseCases = getCourseCases(courseId);

    if (courseCases.length === 0) {
      alert('⚠️ No se encontraron los casos para esta fase.');
      return;
    }

    showWorkspace();

    const firstUnsolved = courseCases.find(c => !state.solvedCases.has(c.id));
    loadCase(firstUnsolved ? firstUnsolved.id : courseCases[0].id);
  };

  window.goHome = function() {
    if (typeof playClick === 'function') playClick();
    if (autoAdvanceTimer) clearTimeout(autoAdvanceTimer);
    showDashboard();
  };

  function updateHomeProgress() {
    const s1Cases = getCourseCases('s1');
    const s2Cases = getCourseCases('s2');
    const s3Cases = getCourseCases('s3');

    const s1Total = s1Cases.length;
    const s1Solved = s1Cases.filter(c => state.solvedCases.has(c.id)).length;
    const s2Total = s2Cases.length;
    const s2Solved = s2Cases.filter(c => state.solvedCases.has(c.id)).length;
    const s3Total = s3Cases.length;
    const s3Solved = s3Cases.filter(c => state.solvedCases.has(c.id)).length;

    const p1 = s1Total > 0 ? Math.round((s1Solved / s1Total) * 100) : 0;
    const p2 = s2Total > 0 ? Math.round((s2Solved / s2Total) * 100) : 0;
    const p3 = s3Total > 0 ? Math.round((s3Solved / s3Total) * 100) : 0;

    const el1 = document.getElementById('prog-s1');
    const el2 = document.getElementById('prog-s2');
    const el3 = document.getElementById('prog-s3');
    const fill1 = document.getElementById('fill-s1');
    const fill2 = document.getElementById('fill-s2');
    const fill3 = document.getElementById('fill-s3');

    if (el1) el1.innerText = `${p1}% (${s1Solved}/${s1Total})`;
    if (fill1) fill1.style.width = `${p1}%`;
    if (el2) el2.innerText = `${p2}% (${s2Solved}/${s2Total})`;
    if (fill2) fill2.style.width = `${p2}%`;
    if (el3) el3.innerText = `${p3}% (${s3Solved}/${s3Total})`;
    if (fill3) fill3.style.width = `${p3}%`;
  }

  function isCaseUnlocked(caseId) {
    const currentCase = CASES.find(c => c && c.id === caseId);
    if (!currentCase || !Number.isFinite(Number(currentCase.season))) return false;

    const s = Number(currentCase.season);
    const courseId = s >= 200 ? 's3' : (s >= 100 ? 's2' : 's1');
    const courseCases = getCourseCases(courseId);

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

    if (!state.activeCourse) {
      container.innerHTML = '<p class="placeholder" style="padding:1rem; font-size:0.85rem;">Selecciona una temporada en el panel central para ver sus expedientes.</p>';
      return;
    }

    const courseCases = getCourseCases(state.activeCourse);
    const seasonsMap = new Map();

    courseCases.forEach(c => {
      if (!seasonsMap.has(c.season)) {
        seasonsMap.set(c.season, { season: c.season, title: c.seasonTitle, cases: [] });
      }
      seasonsMap.get(c.season).cases.push(c);
    });

    for (const s of Array.from(seasonsMap.values()).sort((a, b) => Number(a.season) - Number(b.season))) {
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
      if (autoAdvanceTimer) clearTimeout(autoAdvanceTimer);
      const nextContainer = document.getElementById('next-case-container');
      if (nextContainer) nextContainer.style.display = 'none';

      const caseData = CASES.find(c => c.id === caseId);
      if (!caseData) return;
      if (state.currentDB) state.currentDB.close();

      state.currentCase = caseData;
      state.attempts = 0;
      state.lastError = null;
      state.lastResult = null;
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
        if (i < caseData.briefing.length) {
          el.textContent += caseData.briefing.charAt(i);
          i++;
        } else {
          clearInterval(typingInterval);
        }
      }, 15);

      const conceptEl = document.getElementById('case-concept');
      if (conceptEl) conceptEl.innerHTML = caseData.concept || '';

      const taskTextEl = document.getElementById('task-text');
      taskTextEl.textContent = caseData.task;

      const statusEl = document.getElementById('case-status');
      if (state.solvedCases.has(caseData.id)) {
        statusEl.textContent = '✅ Caso Cerrado';
        statusEl.classList.add('solved');
      } else {
        statusEl.textContent = '🔒 Enigma Abierto';
        statusEl.classList.remove('solved');
      }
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
      if (editor) editor.setValue(savedDraft);
      setupAutocomplete(state.currentDB);

      document.getElementById('result-container').innerHTML = '<p class="placeholder">Escribe tu deducción y ejecútala para ver qué revela.</p>';
      document.getElementById('hint-container').innerHTML = '<p class="placeholder">Si el caso se complica, pide ayuda. La lógica siempre prevalece.</p>';
    } catch (error) {
      console.error('Error al cargar el caso:', error);
    }
  }

  function setupAutocomplete(db) {
    const schema = getSchema(db);
    let words = [
      'SELECT', 'FROM', 'WHERE', 'JOIN', 'LEFT JOIN', 'GROUP BY', 'ORDER BY', 'HAVING',
      'LIMIT', 'COUNT', 'SUM', 'AVG', 'CASE', 'WHEN', 'THEN', 'ELSE', 'END', 'WITH',
      'RECURSIVE', 'UNION', 'ALL', 'PRAGMA', 'table_info', 'NULL', 'IS', 'NOT', 'LIKE',
      'DISTINCT', 'AS', 'NTILE', 'LAG', 'LEAD', 'RANK', 'DENSE_RANK', 'ROW_NUMBER',
      'COALESCE', 'ROLLUP', 'PARTITION', 'OVER'
    ];

    schema.forEach(t => {
      words.push(t.name);
      try {
        const cols = db.exec(`PRAGMA table_info(${t.name})`);
        if (cols && cols.length > 0) {
          cols[0].values.forEach(row => { if (row[1]) words.push(row[1]); });
        }
      } catch (e) { }
    });

    words = [...new Set(words)].sort();
    if (!editor) return;

    editor.setOption('hintOptions', {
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
    if (!result || result.columns.length === 0) {
      container.innerHTML = '<p class="placeholder">Sin registros.</p>';
      return;
    }
    if (result.empty) {
      container.innerHTML = `<p class="result-meta">0 registros.</p><p class="placeholder">La consulta no devolvió datos.</p>`;
      return;
    }
    const table = document.createElement('table');
    table.className = 'result-table';
    table.innerHTML = `<thead><tr>${result.columns.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${result.values.map(row => `<tr>${row.map(v => `<td>${v === null ? 'NULL' : v}</td>`).join('')}</tr>`).join('')}</tbody>`;
    container.innerHTML = `<p class="result-meta">${result.values.length} registro(s) encontrados.</p>`;
    container.appendChild(table);
  }

  async function runQuery() {
    if (!state.currentCase || !state.currentDB) return;
    if (typeof playClick === 'function') playClick();

    const runBtn = document.getElementById('run-btn');
    const originalText = runBtn.textContent;
    runBtn.disabled = true;
    runBtn.textContent = '⏳ Analizando...';

    const sql = editor ? editor.getValue() : '';
    const isPragma = /^\s*PRAGMA\b/i.test(sql);
    const allowWrite = caseAllowsWrite(state.currentCase);

    state.attempts++;
    state.lastError = null;
    let userResult = null;
    let error = null;

    try {
      await new Promise(r => setTimeout(r, 300));
      userResult = executeUserQuery(state.currentDB, sql, state.currentCase.hideSchema === true, allowWrite);
      state.lastResult = userResult;
      renderResultTable(userResult);
    } catch (e) {
      error = e;
      state.lastError = e;
      document.getElementById('result-container').innerHTML = `<p class="feedback ko">❌ Scotland Yard reporta un error: ${e.message}</p>`;
      if (typeof playError === 'function') playError();
    } finally {
      runBtn.disabled = false;
      runBtn.textContent = originalText;
    }

    if (state.attempts >= 3 && !state.solvedCases.has(state.currentCase.id)) {
      document.getElementById('surrender-btn').style.display = 'block';
    }

    if (!error && state.expected && !isPragma) {
      let matched = false;
      try {
        matched = resultsMatch(userResult, state.expected, state.currentCase.ordered);
      } catch (e) {
        console.error(e);
      }

      if (matched) {
        state.solvedCases.add(state.currentCase.id);
        localStorage.setItem('sqlCaseFilesSolved_v2', JSON.stringify([...state.solvedCases]));
        renderSidebar();
        updateHomeProgress();
        updateProgressBar();

        const statusEl = document.getElementById('case-status');
        statusEl.textContent = '✅ Caso Cerrado';
        statusEl.classList.add('solved');

        const successMsg = state.currentCase.successMessage || '✅ ¡Excelente deducción! Has encontrado la información clave.';
        document.getElementById('hint-container').innerHTML = `<div class="hint success">${successMsg}</div>`;
        document.getElementById('result-container').innerHTML += `<p class="feedback ok">✅ Tu deducción encaja perfectamente con la evidencia.</p>`;
        document.getElementById('surrender-btn').style.display = 'none';

        if (typeof playSuccess === 'function') playSuccess();
        if (typeof lanzarConfetti === 'function') lanzarConfetti();

        const nextCaseId = getNextCaseId(state.currentCase.id);
        const nextContainer = document.getElementById('next-case-container');
        const nextBtn = document.getElementById('next-case-btn');

        if (nextContainer && nextBtn) {
          nextContainer.style.display = 'block';
          if (nextCaseId) {
            nextBtn.innerHTML = '✅ ¡Excelente! Ir al Siguiente Expediente ➔';
            nextBtn.onclick = () => {
              if (autoAdvanceTimer) clearTimeout(autoAdvanceTimer);
              loadCase(nextCaseId);
            };
            autoAdvanceTimer = setTimeout(() => { loadCase(nextCaseId); }, 4000);
          } else {
            nextBtn.innerHTML = '🏆 ¡Curso Completado! Volver al Menú';
            nextBtn.onclick = () => {
              if (autoAdvanceTimer) clearTimeout(autoAdvanceTimer);
              showDashboard();
            };
          }
        }
      } else {
        let hint;
        try {
          hint = generateHint(state.currentCase, sql, null, userResult, state.expected, state.attempts, false);
        } catch (e) {
          hint = '💡 Revisa tu consulta: columnas, filtros y orden.';
        }
        document.getElementById('hint-container').innerHTML = `<div class="hint">${hint}</div>`;
        document.getElementById('result-container').innerHTML += `<p class="feedback ko">❌ La evidencia no coincide. Revisa tu lógica.</p>`;
        if (typeof playError === 'function') playError();
      }
    } else if (isPragma && !error) {
      document.getElementById('hint-container').innerHTML = `<div class="hint success">🔍 Has revelado la estructura de la tabla. Ahora deduce qué columna contiene la contraseña y usa un <code>SELECT</code> para extraerla.</div>`;
    } else if (error) {
      let hint;
      try {
        hint = generateHint(state.currentCase, sql, error, null, state.expected, state.attempts, false);
      } catch (e) {
        hint = '⚠️ Error en la consulta. Revisa comas, comillas y el nombre de las tablas/columnas.';
      }
      document.getElementById('hint-container').innerHTML = `<div class="hint error">${hint}</div>`;
    }
  }

  function requestHint() {
    if (!state.currentCase) return;
    if (typeof playClick === 'function') playClick();
    const sql = editor ? editor.getValue() : '';
    let hint;
    try {
      hint = generateHint(state.currentCase, sql, state.lastError, state.lastResult, state.expected, state.attempts, true);
    } catch (e) {
      hint = '💡 Revisa el esquema: ¿usas el nombre de columna exacto?';
    }
    document.getElementById('hint-container').innerHTML = `<div class="hint">${hint}</div>`;
  }

  function surrender() {
    if (!state.currentCase) return;
    const confirm = window.confirm('¿Rendirse? Ver la solución cerrará el caso, pero no será una victoria real.');
    if (!confirm) return;
    if (typeof playClick === 'function') playClick();

    if (editor) editor.setValue(state.currentCase.solutionSQL);
    state.solvedCases.add(state.currentCase.id);
    localStorage.setItem('sqlCaseFilesSolved_v2', JSON.stringify([...state.solvedCases]));
    renderSidebar();
    updateHomeProgress();
    updateProgressBar();

    document.getElementById('case-status').textContent = '✅ Cerrado (Con Ayuda)';
    document.getElementById('case-status').classList.add('solved');
    document.getElementById('hint-container').innerHTML = `<div class="hint warn">🏳️ Has revelado la solución. Estudia la consulta para aprender.</div>`;
    document.getElementById('surrender-btn').style.display = 'none';
  }

  function resetGame() {
    if (!window.confirm('⚠️ ¿Estás seguro de que quieres borrar TODO tu progreso y empezar desde cero?')) return;
    localStorage.clear();
    window.location.reload();
  }

  // ─── INICIALIZACIÓN ───
  async function initGameEngine() {
    if (!Array.isArray(CASES) || CASES.length === 0) return;

    const muteBtn = document.getElementById('mute-btn');
    if (muteBtn && typeof isMuted !== 'undefined') {
      muteBtn.textContent = isMuted ? '🔇 Sonido Apagado' : '🔊 Sonido Activado';
    }

    try {
      await initSQL();
      updateHomeProgress();
      updateProgressBar();
    } catch (err) {
      console.error(err);
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (typeof VIEWS === 'undefined') {
      console.error('VIEWS no está definido. Revisa js/views.js.');
      return;
    }

    document.body.insertAdjacentHTML('beforeend', VIEWS.modal());
    document.body.insertAdjacentHTML('beforeend', VIEWS.codexModal());

    const modal = document.getElementById('solution-modal');
    if (modal) {
      document.getElementById('close-modal-btn').onclick = () => { if (typeof playClick === 'function') playClick(); modal.close(); };
      modal.onclick = (e) => {
        const rect = modal.getBoundingClientRect();
        if (!(rect.top <= e.clientY && e.clientY <= rect.top + rect.height && rect.left <= e.clientX && e.clientX <= rect.left + rect.width)) modal.close();
      };
      document.getElementById('accept-solution-btn').onclick = () => {
        if (state.currentCase && editor) {
          if (typeof playClick === 'function') playClick();
          editor.setValue(state.currentCase.solutionSQL);
          document.getElementById('hint-container').innerHTML = '<div class="hint warn">📖 Solución copiada. Ejecútala para ver los resultados.</div>';
        }
        modal.close();
      };
    }

    const codexModal = document.getElementById('codex-modal');
    if (codexModal) {
      document.getElementById('close-codex-btn').onclick = () => { if (typeof playClick === 'function') playClick(); codexModal.close(); };
      document.getElementById('accept-codex-btn').onclick = () => { if (typeof playClick === 'function') playClick(); codexModal.close(); };
      codexModal.onclick = (e) => {
        const rect = codexModal.getBoundingClientRect();
        if (!(rect.top <= e.clientY && e.clientY <= rect.top + rect.height && rect.left <= e.clientX && e.clientX <= rect.left + rect.width)) codexModal.close();
      };
    }

    const savedName = localStorage.getItem('detectiveName');
    if (savedName) {
      renderView('app');
    } else {
      renderView('login');
    }
  });
}
