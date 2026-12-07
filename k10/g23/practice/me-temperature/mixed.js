/* Practice to 100, me-temperature: Mixed review (id 'me-temperature'). Every family of the module, getting harder with
   the score: 0-29: mark size, reading by 1s and 2s, showing and finding a change with the models shown (level 1);
   30-59: every family at level 1 or 2; 60-89: every family at level 2 or 3; 90-100: every family in gold form.
   Tags and whiteboards are the families' own (G23MeTemp.fam). */
(function () {
  var K = window.G23MeTemp;
  function plan(score) {
    if (score < 30) return [['step', 1], ['read', 1], ['show', 1], ['change', 1], ['after', 1]];
    if (score < 60) return [['step', 2], ['read', 2], ['read5', 1], ['show', 2], ['change', 2], ['after', 2], ['compare', 1], ['units', 1], ['story', 1]];
    if (score < 90) return [['step', 3], ['read', 3], ['read5', 2], ['show', 3], ['change', 3], ['after', 3], ['compare', 2], ['units', 3], ['story', 3]];
    return [['step', 4], ['read', 4], ['read5', 4], ['show', 4], ['change', 4], ['after', 4], ['compare', 4], ['units', 4], ['story', 4]];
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
  G23Practice.register({ id: 'me-temperature', make: make, board: board, audit: audit, boardAudit: K.boardAudit });
})();
