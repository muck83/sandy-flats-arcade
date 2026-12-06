/* Practice to 100, mass-volume: Mixed review (id 'mass-volume'). Every family of the module, getting harder with the score:
   0-29: balances, weights, fair measuring, jugs, units and scales with the models shown (level 1); 30-59: every family
   with the model behind a button, scales with marks of 2 and 5, and stories; 60-89: every family in words or the plain
   picture; 90-100: every family in gold form. Tags and whiteboards are the families' own (G23MassVolume.fam). */
(function () {
  var K = window.G23MassVolume, ALL = ['heavier', 'weights', 'fair', 'jug', 'units', 'scale1', 'scale2', 'story'];
  function plan(score) {
    if (score < 30) return ['heavier', 'weights', 'fair', 'jug', 'units', 'scale1'].map(function (f) { return [f, 1]; });
    var lv = score < 60 ? 2 : score < 90 ? 3 : 4;
    return ALL.map(function (f) { return [f, lv]; });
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
  G23Practice.register({ id: 'mass-volume', make: make, board: board, audit: audit, boardAudit: K.boardAudit });
})();
