/**
 * Compara dos resultados (columnas y filas).
 * Devuelve true si son equivalentes.
 */
function resultsMatch(userResult, expected, ordered) {
  try {
    if (!userResult || userResult.empty) return false;
    if (!expected || !expected.columns || !expected.values) return false;
    if (!userResult.columns || !userResult.values) return false;

    // 1. Columnas
    if (userResult.columns.length !== expected.columns.length) return false;
    for (var i = 0; i < expected.columns.length; i++) {
      if (String(userResult.columns[i]).toLowerCase() !== String(expected.columns[i]).toLowerCase()) {
        return false;
      }
    }

    // 2. Filas
    var userRows = userResult.values.map(function (row) {
      return row.map(function (v) { return String(v); });
    });
    var expRows = expected.values.map(function (row) {
      return row.map(function (v) { return String(v); });
    });

    if (userRows.length !== expRows.length) return false;

    if (ordered === true) {
      for (var j = 0; j < expRows.length; j++) {
        if (JSON.stringify(userRows[j]) !== JSON.stringify(expRows[j])) return false;
      }
      return true;
    }

    var userSorted = userRows.map(function (r) { return JSON.stringify(r); }).sort();
    var expSorted = expRows.map(function (r) { return JSON.stringify(r); }).sort();
    return JSON.stringify(userSorted) === JSON.stringify(expSorted);
  } catch (e) {
    console.error('resultsMatch threw:', e);
    return false;
  }
}

/**
 * Genera una pista. Nunca lanza: en el peor caso devuelve un texto genérico.
 * @param {boolean} explicit - true si el jugador pulsó "Pedir Consejo a Watson".
 */
function generateHint(caseData, userSQL, error, userResult, expected, attempt, explicit) {
  try {
    // ─── 1. Errores de SQLite ───
    if (error) {
      var msg = error.message || String(error);
      var tableMatch = msg.match(/no such table:\s*(\w+)/i);
      if (tableMatch) {
        var available = (caseData && caseData.schemaSQL) ? caseData.schemaSQL.match(/CREATE TABLE (\w+)/gi) : null;
        var names = available ? available.map(function (s) { return s.replace(/CREATE TABLE /i, ''); }).join(', ') : 'revisa el esquema';
        return '⚠️ La tabla <code>' + tableMatch[1] + '</code> no existe. Tablas disponibles: <strong>' + names + '</strong>.';
      }
      var colMatch = msg.match(/no such column:\s*(\w+)/i);
      if (colMatch) return '⚠️ La columna <code>' + colMatch[1] + '</code> no existe. Revisa el esquema y, si hay JOIN, califica con el alias (p. ej. <code>e.nombre</code>).';
      if (/syntax error/i.test(msg)) return '⚠️ Error de sintaxis. Revisa comas, paréntesis, comillas y el orden de las cláusulas.';
      if (/incomplete input/i.test(msg)) return '⚠️ La consulta está incompleta: falta cerrar paréntesis o comillas.';
      if (/ambiguous column name/i.test(msg)) return '⚠️ Columna ambigua. Califícala con el alias de la tabla.';
      return '⚠️ SQLite reportó: ' + msg;
    }

    // ─── 2. Resultado vacío ───
    if (userResult && userResult.empty) {
      return '🔍 Tu consulta es válida pero no devolvió filas. Revisa el WHERE: ¿mayúsculas, espacios, JOIN que descarta filas?';
    }

    // ─── 3. Pista progresiva (pulsó Watson, o lleva ≥2 intentos) ───
    var hints = (caseData && caseData.hints) ? caseData.hints : [];
    var attemptNum = typeof attempt === 'number' ? attempt : 0;
    var shouldShowHint = explicit === true || attemptNum >= 2;
    if (hints.length > 0 && shouldShowHint) {
      var idx = Math.min(attemptNum, hints.length - 1);
      return '💡 <strong>Pista ' + (idx + 1) + '/' + hints.length + ':</strong> ' + hints[idx];
    }

    // ─── 4. Diferencias con el resultado esperado ───
    if (userResult && expected && expected.columns) {
      var uCols = userResult.columns || [];
      if (uCols.length !== expected.columns.length) {
        return '📋 Esperaba ' + expected.columns.length + ' columna(s): <strong>' + expected.columns.join(', ') + '</strong>. Tu consulta devolvió ' + uCols.length + ': <strong>' + uCols.join(', ') + '</strong>. Ajusta el SELECT.';
      }
      var colDiff = false;
      for (var k = 0; k < expected.columns.length; k++) {
        if (String(uCols[k]).toLowerCase() !== String(expected.columns[k]).toLowerCase()) {
          colDiff = true;
          break;
        }
      }
      if (colDiff) return '📋 Las columnas no coinciden. El resultado esperado tiene: <strong>' + expected.columns.join(', ') + '</strong>. Revisa los alias (<code>AS nombre</code>) y el orden.';
      return '🔎 Las columnas son correctas, pero las filas no coinciden. Revisa filtros, GROUP BY, HAVING u ORDER BY. Pulsa <em>Pedir Consejo a Watson</em> si necesitas una pista concreta.';
    }

    return '💡 Revisa el esquema y vuelve a intentarlo. A veces el problema está en un detalle del filtro o en el tipo de JOIN.';
  } catch (e) {
    console.error('generateHint threw:', e);
    return '💡 No pudimos generar una pista específica, pero revisa tu consulta con calma: SELECT … FROM … WHERE … GROUP BY … HAVING … ORDER BY.';
  }
}