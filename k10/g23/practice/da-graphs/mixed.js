/* Practice to 100, da-graphs: Mixed review (id 'da-graphs'). Every family of the module, getting harder with the score:
   0-29: reading picture and bar graphs, half pictures, how many more (level 1); 30-59: also making graphs, bars between
   lines, totals and two ways (level 1 or 2); 60-89: every family at level 2 or 3; 90-100: every family in gold form.
   Tags and whiteboards are the families' own (G23DaGraphs.fam). */
(function () {
  var K = window.G23DaGraphs;
  function plan(score) {
    if (score < 30) return [['picread', 1], ['half', 1], ['barread', 1], ['more', 1]];
    if (score < 60) return [['picread', 2], ['half', 2], ['make', 1], ['barread', 2], ['between', 1], ['more', 2], ['total', 1], ['twoways', 1]];
    if (score < 90) return [['picread', 3], ['half', 3], ['make', 2], ['barread', 3], ['between', 3], ['more', 3], ['total', 2], ['twoways', 2], ['scale', 2]];
    return [['picread', 4], ['half', 4], ['make', 4], ['barread', 4], ['between', 4], ['more', 4], ['total', 4], ['twoways', 4], ['scale', 4]];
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
  G23Practice.register({ id: 'da-graphs', make: make, board: board, audit: audit, boardAudit: K.boardAudit });
})();
