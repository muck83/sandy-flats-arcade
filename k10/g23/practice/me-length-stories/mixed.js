/* Practice to 100, me-length-stories: Mixed review (id 'me-length-stories'), everything together, getting harder. Each band
   draws from the kit's families at the level that fits the score: 0-39 the model shown (no two-step stories yet);
   40-69 all ten families, the model behind a button; 70-89 words only; 90-100 (gold) stories abroad and harder forms.
   Tags and whiteboards are the families' own. */
(function () {
  var K = window.G23MeLenStories;
  var ALL = ['join', 'left', 'longer', 'model', 'unit', 'spacing', 'distance', 'showjump', 'twostep', 'mistake'];
  function plan(score) {
    var lv = K.lev(score);
    return (lv === 1 ? ALL.filter(function (f) { return f !== 'twostep'; }) : ALL).map(function (f) { return [f, lv]; });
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
  G23Practice.register({ id: 'me-length-stories', title: 'Mixed review', make: make, board: board, audit: audit, boardAudit: K.boardAudit, lineMax: 100 });
})();
