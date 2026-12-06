/* Practice to 100, ge-lines-angles: Mixed review (id 'ge-lines-angles'), everything together, getting harder. Each band
   draws from the kit's families at the level that fits the score: 0-39 model shown, 40-69 model behind a button, 70-89
   pictures only, 90-100 (gold) stories, street maps, near right angles and picture choices. Tags and whiteboards are the
   families' own. */
(function () {
  var K = window.G23Gla, F = ['name', 'draw', 'right', 'wider', 'count', 'par', 'partner', 'quad'];
  function plan(score) { var lv = K.lev(score); return F.map(function (f) { return [f, lv]; }); }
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
  G23Practice.register({ id: 'ge-lines-angles', title: 'Mixed review', make: make, board: board, audit: audit, boardAudit: K.boardAudit });
})();
