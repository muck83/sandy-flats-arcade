/* Practice to 100, me-elapsed: Mixed review (id 'me-elapsed'). Every family of the module at the level the score gives:
   0-39: models shown; 40-69: models behind a button; 70-89: words and symbols; 90-100: the gold forms (to the minute,
   across midday, two ways, four-row timetables, start times). Tags and whiteboards are the families' own (G23MeElapsed.fam). */
(function () {
  var K = window.G23MeElapsed, ALL = ['read', 'tohour', 'minutes', 'jumps', 'sixty', 'howlong', 'end', 'start', 'schedule', 'story'];
  function make(score, R, recent) {
    var lv = K.lev(score);
    return K.fresh(function (R) { var f = ALL[Math.floor(R() * ALL.length)], q = K.fam[f].make(lv, R); q.level = lv; return q; }, R, recent || []);
  }
  function board(q, R) { return K.fam[q.fam].board(q, R); }
  function audit(q) { if (ALL.indexOf(q.fam) < 0) return 'family ' + q.fam; if (q.lv !== q.level) return 'level'; return K.fam[q.fam].audit(q) || K.tagAudit(q); }
  G23Practice.register({ id: 'me-elapsed', make: make, board: board, audit: audit, boardAudit: K.boardAudit });
})();
