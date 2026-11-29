// js/storage.js
const StorageService = {
  // Claves centralizadas
  KEYS: {
    SOLVED_CASES: 'sqlCaseFilesSolved_v2',
    DRAFTS: 'sql_draft_v2_',
    CURRENT_CASE: 'sql_current_case_v2'
  },

  getSolvedCases() {
    try {
      return new Set(JSON.parse(localStorage.getItem(this.KEYS.SOLVED_CASES) || '[]'));
    } catch { return new Set(); }
  },

  saveSolvedCases(set) {
    localStorage.setItem(this.KEYS.SOLVED_CASES, JSON.stringify([...set]));
  },

  getDraft(caseId) {
    return localStorage.getItem(this.KEYS.DRAFTS + caseId) || '';
  },

  saveDraft(caseId, sql) {
    localStorage.setItem(this.KEYS.DRAFTS + caseId, sql);
  },

  // El día de mañana, si quieres usar una API, solo cambias esto:
  /*
  async getSolvedCases() {
    const res = await fetch('/api/user/progress');
    const data = await res.json();
    return new Set(data.solved);
  }
  */
};