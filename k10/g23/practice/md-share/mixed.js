/* Practice to 100, md-share: Mixed review (id 'md-share'), everything together, getting harder. Each band draws from the
   kit's families at the level that fits the score:
   0-39 sharing, grouping, meaning, sentences, arrays and fair shares with the model shown;
   40-69 the same plus two readings and jumps, model behind a button; 70-89 symbols only, plus finding the whole;
   90-100 (gold) stories, harder forms and finding the whole in context. Tags and whiteboards are the families' own. */
(function () {
  var K = window.G23MdShare;
  function plan(score) {
    if (score < 40) return [['share', 1], ['group', 1], ['meaning', 1], ['sentence', 1], ['array', 1], ['mistake', 1], ['twoways', 1]];
    if (score < 70) return [['share', 2], ['group', 2], ['meaning', 2], ['sentence', 2], ['array', 2], ['mistake', 2], ['twoways', 2], ['jumps', 2], ['whole', 1]];
    if (score < 90) return [['share', 3], ['group', 3], ['meaning', 3], ['sentence', 3], ['array', 3], ['mistake', 3], ['twoways', 3], ['jumps', 3], ['whole', 3]];
    return [['share', 4], ['group', 4], ['meaning', 4], ['sentence', 4], ['array', 4], ['mistake', 4], ['twoways', 4], ['jumps', 4], ['whole', 4]];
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
  G23Practice.register({ id: 'md-share', title: 'Mixed review', make: make, board: board, audit: audit, boardAudit: K.boardAudit });
})();
