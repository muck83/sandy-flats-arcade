/* Practice to 100, g5-lineplots: Mixed review (id 'g5-lineplots'). Every family of the module at the level the score
   gives: 0-39 models shown, 40-69 models behind a button, 70-89 plain pictures, 90-100 the gold forms (contexts, mixed
   numbers, more data, eighths dials). Tags and whiteboards are the families' own (G23G5LP.fam). */
(function () {
  var K = window.G23G5LP, ALL = ['measure', 'equiv', 'make', 'read', 'range', 'total', 'share', 'mistake'];
  function make(score, R, recent) {
    var lv = K.lev(score);
    return K.fresh(function (R) { var f = ALL[Math.floor(R() * ALL.length)], q = K.fam[f].make(lv, R); q.level = lv; return q; }, R, recent || []);
  }
  function board(q, R) { return K.capB(K.fam[q.fam].board(q, R)); }
  function audit(q) { if (ALL.indexOf(q.fam) < 0) return 'family ' + q.fam; if (q.lv !== q.level) return 'level'; return K.fam[q.fam].audit(q); }
  G23Practice.register({ id: 'g5-lineplots', make: make, board: board, audit: audit, boardAudit: K.boardAudit });
})();
