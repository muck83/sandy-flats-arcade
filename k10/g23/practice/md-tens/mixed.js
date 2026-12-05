/* Practice to 100, md-tens: Mixed review (id 'md-tens'), everything together, getting harder. Each band draws from the
   kit's families at the level that fits the score:
   0-39 tens counted, the same in tens, small and big products, trades, missing factors, two ways, mistakes and stories, model shown;
   40-69 the same plus facts that end in 0, model behind a button; 70-89 symbols only; 90-100 (gold) stories, turned forms,
   the unknown first, comparisons and naming mistakes. Tags and whiteboards are the families' own. */
(function () {
  var K = window.G23MdTens;
  function plan(score) {
    var lv = K.lev(score), fams = ['count', 'same', 'small', 'trade', 'big', 'missing', 'twoways', 'mistake', 'stories'];
    if (lv >= 2) fams.push('zeros');
    return fams.map(function (f) { return [f, lv]; });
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
  G23Practice.register({ id: 'md-tens', title: 'Mixed review', make: make, board: board, audit: audit, boardAudit: K.boardAudit });
})();
