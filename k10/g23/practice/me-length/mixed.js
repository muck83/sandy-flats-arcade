/* Practice to 100, me-length: Mixed review (id 'me-length'). Every family of the module, getting harder with the score:
   0-29: line up 0, spaces not marks, not starting at 0, units end to end and how much longer, with the models shown;
   30-59: every family at level 2 (models behind a button); 60-89: every family at level 3; 90-100: every family in gold
   form. Tags and whiteboards are the families' own (G23MeLength.fam). */
(function () {
  var K = window.G23MeLength;
  function plan(score) {
    if (score < 30) return [['zero', 1], ['spaces', 1], ['offset', 1], ['units', 1], ['compare', 1], ['estimate', 1]];
    if (score < 60) return [['zero', 2], ['spaces', 2], ['offset', 2], ['units', 2], ['size', 2], ['estimate', 2], ['compare', 2], ['end', 2]];
    if (score < 90) return [['zero', 3], ['spaces', 3], ['offset', 3], ['units', 3], ['size', 3], ['estimate', 3], ['compare', 3], ['end', 3]];
    return [['zero', 4], ['spaces', 4], ['offset', 4], ['units', 4], ['size', 4], ['estimate', 4], ['compare', 4], ['end', 4]];
  }
  function make(score, R, recent) {
    var P = plan(score), level = score < 30 ? 1 : score < 60 ? 2 : score < 90 ? 3 : 4;
    return K.fresh(function (R) { var f = P[Math.floor(R() * P.length)], q = K.fam[f[0]].make(f[1], R); q.level = level; return q; }, R, recent || []);
  }
  function board(q, R) { return K.fam[q.fam].board(q, R); }
  function audit(q) {
    var P = plan(q.level === 1 ? 0 : q.level === 2 ? 30 : q.level === 3 ? 60 : 90);
    if (!P.some(function (f) { return f[0] === q.fam && f[1] === q.lv; })) return 'family ' + q.fam + ' level ' + q.lv + ' not planned for level ' + q.level;
    return K.fam[q.fam].audit(q) || K.tagAudit(q);
  }
  G23Practice.register({ id: 'me-length', make: make, board: board, audit: audit, boardAudit: K.boardAudit });
})();
