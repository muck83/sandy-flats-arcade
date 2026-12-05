/* Practice to 100, fr-shares: Mixed review (id 'fr-shares'), everything together, getting harder. Each band draws from the
   kit's families at the level that fits the score:
   0-39 equal or not, find the equal shares, how many shares, name the share, the whole and bigger shares, model shown;
   40-69 the same plus same share in different shapes and who is right, model behind a button; 70-89 pictures and words
   only, plus equal shares in new places; 90-100 (gold) stories, sixths and eighths, corner cuts and picture choices.
   Tags and whiteboards are the families' own. */
(function () {
  var K = window.G23FrShares;
  function plan(score) {
    if (score < 40) return [['fair', 1], ['pick', 1], ['parts', 1], ['name', 1], ['whole', 1], ['size', 1]];
    if (score < 70) return [['fair', 2], ['pick', 2], ['parts', 2], ['name', 2], ['whole', 2], ['size', 2], ['shape', 2], ['mistake', 2], ['apply', 1]];
    if (score < 90) return [['fair', 3], ['pick', 3], ['parts', 3], ['name', 3], ['whole', 3], ['size', 3], ['shape', 3], ['mistake', 3], ['apply', 3]];
    return [['fair', 4], ['pick', 4], ['parts', 4], ['name', 4], ['whole', 4], ['size', 4], ['shape', 4], ['mistake', 4], ['apply', 4]];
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
  G23Practice.register({ id: 'fr-shares', title: 'Mixed review', make: make, board: board, audit: audit, boardAudit: K.boardAudit });
})();
