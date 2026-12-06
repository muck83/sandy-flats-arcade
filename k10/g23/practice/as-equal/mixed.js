/* Practice to 100, as-equal: Mixed review (id 'as-equal'). Every family of the module, getting harder with the score:
   0-29: true or false, balancing, =, < or >, which equation fits and who is right, with the model shown; 30-59: the
   same with the model behind a button, plus missing parts and starts, stories and balancing without adding with the
   model shown; 60-89: symbols only; 90-100: every family at gold (within 1,000, flipped equations, comparison stories,
   "Neither"). Tags and whiteboards are the families' own (G23Equal.fam). */
(function () {
  var K = window.G23Equal;
  function plan(score) {
    if (score < 30) return [['tf', 1], ['bal', 1], ['sign', 1], ['write', 1], ['mistake', 1]];
    if (score < 60) return [['tf', 2], ['bal', 2], ['sign', 2], ['write', 2], ['mistake', 2], ['part', 1], ['start', 1], ['story', 1], ['shift', 1]];
    if (score < 90) return [['tf', 3], ['bal', 3], ['sign', 3], ['write', 3], ['mistake', 3], ['part', 2], ['part', 3], ['start', 2], ['start', 3], ['story', 2], ['story', 3], ['shift', 2], ['shift', 3]];
    return [['tf', 4], ['bal', 4], ['sign', 4], ['part', 4], ['start', 4], ['write', 4], ['story', 4], ['mistake', 4], ['shift', 4]];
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
  G23Practice.register({ id: 'as-equal', make: make, board: board, audit: audit, boardAudit: K.boardAudit });
})();
