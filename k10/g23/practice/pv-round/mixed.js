/* Practice to 100, pv-round: Mixed review (id 'pv-round'). Every family of the module, getting harder with the score:
   0-39: between, halfway, round to the nearest ten and exactly halfway, all at level 1 (the line shown);
   40-69: tens and halfway at level 2, hundreds at levels 1-2, which number and estimates at level 1;
   70-89: everything at level 2-3 (the line on request, or symbols only), with checking answers;
   90-100: everything at level 3 or gold (contexts, greatest and smallest, "is there enough?").
   Tags and whiteboards are the families' own (G23PvRound.fam). */
(function () {
  var K = window.G23PvRound;
  function plan(score) {
    if (score < 40) return [['between', 1], ['half', 1], ['ten', 1], ['ten', 1], ['up', 1]];
    if (score < 70) return [['between', 2], ['ten', 2], ['up', 2], ['hundred', 1], ['hundred', 2], ['which', 1], ['est', 1]];
    if (score < 90) return [['ten', 3], ['up', 3], ['hundred', 2], ['hundred', 3], ['which', 2], ['est', 2], ['est', 3], ['check', 2], ['half', 3]];
    return [['ten', 4], ['hundred', 4], ['hundred', 3], ['up', 4], ['which', 3], ['which', 4], ['est', 4], ['est', 3], ['check', 3], ['check', 4]];
  }
  function band(score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; }
  function make(score, R, recent) {
    var P = plan(score);
    return K.fresh(function (R) { var f = P[Math.floor(R() * P.length)], q = K.fam[f[0]].make(f[1], R); q.level = band(score); return q; }, R, recent || []);
  }
  function board(q, R) { return K.fam[q.fam].board(q, R); }
  function audit(q) {
    var P = plan([0, 0, 40, 70, 90][q.level]);
    if (!P.some(function (f) { return f[0] === q.fam && f[1] === q.lv; })) return 'family ' + q.fam + ' level ' + q.lv + ' not planned for level ' + q.level;
    return K.fam[q.fam].audit(q);
  }
  G23Practice.register({ id: 'pv-round', make: make, board: board, audit: audit, boardAudit: K.boardAudit });
})();
