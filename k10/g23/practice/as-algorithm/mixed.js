/* Practice to 100, as-algorithm: Mixed review (id 'as-algorithm'), everything together, getting harder. Each band
   draws from the families the skills use (G23Alg.fam), at the level that fits the score:
   0-39 the little 1, one trade, one break, lining up and best estimates, with the model shown;
   40-69 two trades, breaks of a ten or a hundred, zeros, sensible answers, missing digits and who is right, model behind a button;
   70-89 symbols only, plus what went wrong and four-digit numbers;
   90-100 (gold) stories, totals past 1,000, zeros in four-digit numbers and two-step stories.
   Tags and whiteboards are the families' own. */
(function () {
  var K = window.G23Alg;
  function plan(score) {
    if (score < 40) return [['little1', 1], ['add', 1], ['add', 1], ['sub', 1], ['sub', 1], ['align', 1], ['est', 1], ['steps', 1]];
    if (score < 70) return [['add', 2], ['add', 2], ['sub', 2], ['sub', 2], ['zero', 1], ['zero', 2], ['align', 2], ['est', 2], ['missing', 1], ['mistake', 1], ['little1', 2]];
    if (score < 90) return [['add', 3], ['sub', 3], ['zero', 3], ['align', 3], ['est', 3], ['missing', 2], ['missing', 3], ['mistake', 3], ['steps', 3], ['apply', 2]];
    return [['add', 4], ['sub', 4], ['zero', 4], ['align', 4], ['est', 4], ['missing', 4], ['mistake', 4], ['apply', 3], ['apply', 4], ['little1', 4]];
  }
  function make(score, R, recent) {
    var P = plan(score), band = K.lev(score);
    return K.fresh(function (R) { var f = P[Math.floor(R() * P.length)], q = K.fam[f[0]].make(f[1], R); q.level = band; return q; }, R, recent || []);
  }
  function board(q, R) { return K.fam[q.fam].board(q, R); }
  function audit(q) {
    var P = plan([0, 0, 40, 70, 90][q.level]);
    if (!P.some(function (f) { return f[0] === q.fam && f[1] === q.lv; })) return 'family ' + q.fam + ' level ' + q.lv + ' not planned for band ' + q.level;
    return K.fam[q.fam].audit(q);
  }
  G23Practice.register({ id: 'as-algorithm', title: 'Mixed review', make: make, board: board, audit: audit, boardAudit: K.boardAudit });
})();
