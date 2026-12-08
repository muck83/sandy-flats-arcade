/* Practice to 100, as-models1000: Mixed review (id 'as-models1000'). Every family of the module, getting harder with the
   score: 0-39: one trade in the ones or tens, break a ten, add tens, what a trade makes, all with the model shown;
   40-69: two trades, break a hundred, zeros, hundreds in place and simple stories, model on request; 70-89: everything at
   level 2-3 (the model on request, or symbols only); 90-100: everything at level 3 or gold (contexts, missing numbers,
   who is right, change and start stories). Tags and whiteboards are the families' own (G23AsModels.fam). */
(function () {
  var K = window.G23AsModels;
  function plan(score) {
    if (score < 40) return [['ones', 1], ['tens', 1], ['breakten', 1], ['place', 1], ['explain', 1]];
    if (score < 70) return [['both', 2], ['ones', 2], ['breakten', 2], ['breakhun', 2], ['zero', 1], ['zero', 2], ['place', 2], ['explain', 2], ['story', 1]];
    if (score < 90) return [['both', 3], ['breakhun', 3], ['zero', 3], ['place', 3], ['explain', 3], ['story', 2], ['story', 3], ['breakten', 3]];
    return [['both', 4], ['both', 3], ['breakhun', 4], ['zero', 4], ['place', 4], ['explain', 4], ['story', 4], ['story', 3]];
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
  G23Practice.register({ id: 'as-models1000', make: make, board: board, audit: audit, boardAudit: K.boardAudit, lineMax: 1000, jumps: [100, 10, 1] });
})();
