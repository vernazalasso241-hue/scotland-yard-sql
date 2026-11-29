// ─── MOTOR DEL SIMULADOR DE EXCEL (PREMIUM V2) ───
const excelState = {
  currentLevel: 0,
  data: {}, 
  selectedCell: 'A1',
  cols: 6,
  rows: 15
};

// Funciones disponibles por nivel (para la chuleta visual)
const LEVEL_CHEATSHEETS = {
  1: ['=RIGHT(texto, num)', '=DERECHA(texto, num)', 'Multiplicar (*)', 'Sumar (+)'],
  2: ['=TRIM(texto)', '=ESPACIOS(texto)', '=RIGHT()', '=LEN()', '=FIND()'],
  3: ['=SUM(rango)', '=SUMA(rango)', '=AVERAGE()', '=PROMEDIO()', '=MAX()', '=COUNT()', '=CONTAR()'],
  4: ['=IF(cond, V, F)', '=SI()', '=AND()', '=Y()', '=OR()', '=O()'],
  5: ['=VLOOKUP(val, rango, col, FALSO)', '=BUSCARV()', '=INDEX()', '=INDICE()', '=MATCH()', '=COINCIDIR()']
};

function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container') || (() => {
    const c = document.createElement('div'); c.id = 'toast-container'; document.body.appendChild(c); return c;
  })();
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = type === 'success' ? `✅ ${message}` : type === 'error' ? `❌ ${message}` : `ℹ️ ${message}`;
  container.appendChild(toast);
  setTimeout(() => toast.classList.add('show'), 10);
  setTimeout(() => { toast.classList.remove('show'); setTimeout(() => toast.remove(), 300); }, 3500);
}

function evaluateFormula(formula) {
  if (typeof formula !== 'string' || !formula.startsWith('=')) return formula;
  let expr = formula.substring(1).toUpperCase();
  
  if (expr.startsWith('IFERROR(')) {
    const inner = expr.substring(8, expr.length - 1);
    const parts = inner.split(',');
    const result = evaluateFormula('=' + parts[0].trim());
    if (result === '#N/A' || result === '#VALUE!' || result === '#ERROR!') {
      return parts[1] ? parts[1].replace(/"/g, '').trim() : '#N/A';
    }
    return result;
  }

  // Texto
  expr = expr.replace(/RIGHT\(([^,]+),\s*(\d+)\)/g, (m, c, n) => `"${String(getCellValue(c)).slice(-n)}"`);
  expr = expr.replace(/DERECHA\(([^,]+),\s*(\d+)\)/g, (m, c, n) => `"${String(getCellValue(c)).slice(-n)}"`);
  expr = expr.replace(/LEFT\(([^,]+),\s*(\d+)\)/g, (m, c, n) => `"${String(getCellValue(c)).slice(0, n)}"`);
  expr = expr.replace(/TRIM\(([^)]+)\)/g, (m, c) => `"${String(getCellValue(c)).trim()}"`);
  expr = expr.replace(/ESPACIOS\(([^)]+)\)/g, (m, c) => `"${String(getCellValue(c)).trim()}"`);

  // Búsquedas
  expr = expr.replace(/INDEX\(([A-Z]\d+):([A-Z]\d+),\s*MATCH\(([^,]+),\s*([A-Z]\d+):([A-Z]\d+),\s*0\)\)/g, (m, rs, re, sc, ss, se) => {
    const sVal = getCellValue(sc); const sr = parseInt(ss.substring(1)); const er = parseInt(se.substring(1)); const sCol = ss.charCodeAt(0); const rCol = rs.charCodeAt(0);
    for (let r = sr; r <= er; r++) { if (getCellValue(`${String.fromCharCode(sCol)}${r}`) === sVal) return getCellValue(`${String.fromCharCode(rCol)}${r}`); }
    return '#N/A';
  });
  expr = expr.replace(/VLOOKUP\(([^,]+),\s*([A-Z]\d+):([A-Z]\d+),\s*(\d+),\s*(FALSE|FALSO)\)/g, (m, sc, ss, se, ci, exact) => {
    const sVal = getCellValue(sc); const sr = parseInt(ss.substring(1)); const er = parseInt(se.substring(1)); const sCol = ss.charCodeAt(0); const off = parseInt(ci) - 1;
    for (let r = sr; r <= er; r++) { if (getCellValue(`${String.fromCharCode(sCol)}${r}`) === sVal) return getCellValue(`${String.fromCharCode(sCol + off)}${r}`); }
    return '#N/A';
  });

  // Matemáticas
  expr = expr.replace(/SUM\(([A-Z]\d+):([A-Z]\d+)\)/g, (m, s, e) => `(${getRange(s, e).reduce((a, b) => a + parseFloat(b || 0), 0)})`);
  expr = expr.replace(/SUMA\(([A-Z]\d+):([A-Z]\d+)\)/g, (m, s, e) => `(${getRange(s, e).reduce((a, b) => a + parseFloat(b || 0), 0)})`);
  expr = expr.replace(/AVERAGE\(([A-Z]\d+):([A-Z]\d+)\)/g, (m, s, e) => {
    const vals = getRange(s, e).map(parseFloat).filter(v => !isNaN(v)); return `(${vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0})`;
  });
  expr = expr.replace(/COUNT\(([A-Z]\d+):([A-Z]\d+)\)/g, (m, s, e) => `(${getRange(s, e).filter(v => v !== '' && !isNaN(parseFloat(v))).length})`);
  expr = expr.replace(/MAX\(([A-Z]\d+):([A-Z]\d+)\)/g, (m, s, e) => `(${Math.max(...getRange(s, e).map(parseFloat).filter(v => !isNaN(v)))})`);
  
  // Lógica
  expr = expr.replace(/IF\(([^,]+),\s*"([^"]+)",\s*"([^"]+)"\)/g, (m, cond, t, f) => {
    try { return Function(`return (${cond.replace(/[A-Z]\d+/g, c => getCellValue(c) || 0)})`)() ? `"${t}"` : `"${f}"`; } catch { return '#ERROR!'; }
  });
  expr = expr.replace(/AND\(([^)]+)\)/g, (m, conds) => `(${conds.split(',').map(c => c.replace(/[A-Z]\d+/g, r => getCellValue(r) || 0)).join(' && ')})`);
  expr = expr.replace(/OR\(([^)]+)\)/g, (m, conds) => `(${conds.split(',').map(c => c.replace(/[A-Z]\d+/g, r => getCellValue(r) || 0)).join(' || ')})`);

  expr = expr.replace(/\$/g, '');
  expr = expr.replace(/[A-Z]\d+/g, (match) => {
    let val = getCellValue(match);
    if (typeof val === 'string' && isNaN(val) && val !== '') return `"${val}"`;
    return val || '0';
  });
  expr = expr.replace(/\^/g, '**');

  try {
    const result = Function(`"use strict"; return (${expr})`)();
    if (result === undefined || result === 'ERROR' || result === '#N/A') return '#N/A';
    return typeof result === 'number' ? (Math.round(result * 100) / 100).toString() : String(result).replace(/^"|"$/g, '');
  } catch (e) { return '#N/A'; }
}

function getRange(start, end) {
  let values = []; const sc = start.charCodeAt(0), sr = parseInt(start.substring(1)); const ec = end.charCodeAt(0), er = parseInt(end.substring(1));
  for (let c = sc; c <= ec; c++) { for (let r = sr; r <= er; r++) { values.push(getCellValue(`${String.fromCharCode(c)}${r}`)); } } return values;
}

function getCellValue(cellId) {
  const raw = excelState.data[cellId] || '';
  return raw.startsWith('=') ? evaluateFormula(raw) : raw;
}

// ─── UI RENDERIZADO ───
function initExcelModule() {
  renderExcelSidebar();
  loadExcelLevel(0);
}

function renderExcelSidebar() {
  const container = document.getElementById('excel-levels');
  container.innerHTML = '';
  EXCEL_LEVELS.forEach((lvl, index) => {
    const div = document.createElement('div');
    div.className = `excel-level-item ${excelState.currentLevel === index ? 'active' : ''}`;
    div.innerHTML = `<span class="level-num">${index + 1}</span> ${lvl.title}`;
    div.onclick = () => loadExcelLevel(index);
    container.appendChild(div);
  });
}

function loadExcelLevel(index) {
  excelState.currentLevel = index;
  const level = EXCEL_LEVELS[index];
  excelState.data = { ...level.initialData };
  excelState.selectedCell = 'A1';
  
  document.getElementById('excel-level-title').textContent = level.title;
  document.getElementById('excel-briefing').innerHTML = level.briefing;
  document.getElementById('excel-task').innerHTML = level.task;
  document.getElementById('excel-hint').style.display = 'none';
  document.getElementById('excel-hint').innerHTML = level.hint;
  
  // Cargar la Chuleta Dinámica
  const cheatsheet = document.getElementById('excel-cheatsheet');
  if (cheatsheet) {
    const funcs = LEVEL_CHEATSHEETS[index + 1] || [];
    cheatsheet.innerHTML = `<h4>🛠️ Funciones disponibles para este nivel:</h4>` + 
      funcs.map(f => `<code>${f}</code>`).join('');
  }

  renderExcelSidebar();
  buildGrid();
}

function buildGrid() {
  const table = document.getElementById('excel-table');
  table.innerHTML = '';
  
  const thead = document.createElement('thead');
  let headerRow = '<tr><th class="row-header"></th>';
  for (let c = 0; c < excelState.cols; c++) headerRow += `<th>${String.fromCharCode(65 + c)}</th>`;
  thead.innerHTML = headerRow + '</tr>';
  table.appendChild(thead);

  const tbody = document.createElement('tbody');
  for (let r = 1; r <= excelState.rows; r++) {
    const tr = document.createElement('tr');
    tr.innerHTML = `<th class="row-header">${r}</th>`;
    for (let c = 0; c < excelState.cols; c++) {
      const cellId = `${String.fromCharCode(65 + c)}${r}`;
      const td = document.createElement('td');
      td.dataset.cell = cellId;
      if (excelState.selectedCell === cellId) td.classList.add('selected');

      const input = document.createElement('input');
      input.className = 'excel-cell-input';
      input.dataset.cell = cellId;
      input.value = getCellValue(cellId);
      
      input.addEventListener('focus', () => selectCell(cellId));
      
      // Sincronización en tiempo real celda -> barra de fórmulas
      input.addEventListener('input', (e) => {
        excelState.data[cellId] = e.target.value;
        document.getElementById('formula-input').value = e.target.value;
      });
      
      input.addEventListener('change', (e) => {
        excelState.data[cellId] = e.target.value;
        updateGridValues();
      });
      
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          const nextRow = r + 1;
          if (nextRow <= excelState.rows) {
            document.querySelector(`.excel-cell-input[data-cell="${String.fromCharCode(65 + c)}${nextRow}"]`).focus();
          }
        } else if (e.key === 'Tab') {
          e.preventDefault();
          const nextCol = String.fromCharCode(65 + c + 1);
          if (c + 1 < excelState.cols) {
            document.querySelector(`.excel-cell-input[data-cell="${nextCol}${r}"]`).focus();
          }
        }
      });
      
      td.appendChild(input);
      tr.appendChild(td);
    }
    tbody.appendChild(tr);
  }
  table.appendChild(tbody);
  selectCell(excelState.selectedCell);
}

function selectCell(cellId) {
  excelState.selectedCell = cellId;
  document.querySelectorAll('.excel-table td').forEach(td => td.classList.remove('selected'));
  const td = document.querySelector(`td[data-cell="${cellId}"]`);
  if (td) td.classList.add('selected');
  
  document.getElementById('cell-address').textContent = cellId;
  const formulaInput = document.getElementById('formula-input');
  formulaInput.value = excelState.data[cellId] || '';
  formulaInput.style.boxShadow = '0 0 8px rgba(76, 175, 122, 0.6)';
  setTimeout(() => { formulaInput.style.boxShadow = 'none'; }, 300);
}

function updateGridValues() {
  document.querySelectorAll('.excel-cell-input').forEach(input => {
    const cellId = input.dataset.cell;
    if (document.activeElement !== input) {
      input.value = getCellValue(cellId);
    }
  });
  document.getElementById('formula-input').value = excelState.data[excelState.selectedCell] || '';
}

function validateExcelTask() {
  const level = EXCEL_LEVELS[excelState.currentLevel];
  let success = true;
  let errorCell = null;
  
  const solutions = level.solutionCells || { [level.solutionCell]: level.expectedValue };
  
  for (const [cell, expected] of Object.entries(solutions)) {
    const rawVal = excelState.data[cell] || '';
    const userVal = getCellValue(cell);
    
    // Validación Inteligente: Si no hay '=' pero tiene letras de Excel
    if (rawVal && !rawVal.startsWith('=') && /[A-Z]\d/i.test(rawVal)) {
       success = false;
       errorCell = cell;
       break;
    }

    if (String(userVal) !== String(expected)) {
      success = false;
      errorCell = cell;
      break;
    }
  }

  if (success) {
    showToast('¡Correcto! Has resuelto el reto.', 'success');
    if (excelState.currentLevel < EXCEL_LEVELS.length - 1) {
      setTimeout(() => loadExcelLevel(excelState.currentLevel + 1), 1200);
    } else {
      showToast('🎉 ¡Has completado toda la Academia!', 'success');
    }
  } else {
    if (errorCell) {
       const rawVal = excelState.data[errorCell] || '';
       if (rawVal && !rawVal.startsWith('=') && /[A-Z]\d/i.test(rawVal)) {
          showToast(`Olvidaste el signo '=' en la celda ${errorCell}. Ejemplo: =C2+D2`, 'error');
          document.getElementById('excel-hint').style.display = 'block';
          return;
       }
    }
    showToast('Aún no es correcto. Revisa las celdas.', 'error');
    document.getElementById('excel-hint').style.display = 'block';
  }
}

function openExcelModule() {
  document.getElementById('excel-module').classList.add('active');
  initExcelModule();
}

function closeExcelModule() {
  document.getElementById('excel-module').classList.remove('active');
}