/* Practice to 100, pv-bundle: Mixed review (id 'pv-bundle'). Every family of the module, getting harder with the score:
   0-29: reading places, digit values, zero and neat blocks at level 1; 30-59: adds tens in hundreds, extra ones to
   trade and breaking a hundred or a ten (level 1), with reading at level 2; 60-89: every family at level 2 (zeros in
   pictures, extra tens, missing hundreds); 90-100: every family at gold level (traded pictures, both trades, words,
   "25 tens", "Which is the same as 346?"). Tags and whiteboards are the families' own (G23PvBundle.fam). */
(function () {
  var K = window.G23PvBundle;
  function plan(score) {
    if (score < 30) return [['read', 1], ['value', 1], ['zero', 1], ['blocks', 1]];
    if (score < 60) return [['read', 2], ['value', 1], ['zero', 1], ['blocks', 1], ['tens', 1], ['regroup', 1], ['trade', 1]];
    if (score < 90) return [['read', 2], ['value', 2], ['zero', 2], ['blocks', 2], ['tens', 2], ['regroup', 2], ['trade', 2]];
    return [['read', 3], ['value', 3], ['zero', 3], ['blocks', 3], ['tens', 3], ['regroup', 3], ['trade', 3]];
  }
  function make(score, R, recent) {
    var P = plan(score), level = score < 30 ? 1 : score < 60 ? 2 : score < 90 ? 3 : 4;
    return K.fresh(function (R) { var f = P[Math.floor(R() * P.length)], q = K.fam[f[0]].make(f[1], R); q.level = level; return q; }, R, recent || []);
  }
  function board(q, R) { return K.fam[q.fam].board(q, R); }
  function audit(q) {
    var P = plan(q.level === 1 ? 0 : q.level === 2 ? 30 : q.level === 3 ? 60 : 90);
    if (!P.some(function (f) { return f[0] === q.fam && f[1] === q.lv; })) return 'family ' + q.fam + ' level ' + q.lv + ' not planned for level ' + q.level;
    return K.fam[q.fam].audit(q);
  }
  G23Practice.register({ id: 'pv-bundle', make: make, board: board, audit: audit, boardAudit: K.boardAudit });
})();
