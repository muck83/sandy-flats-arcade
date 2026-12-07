/* Practice to 100, ge-area-multiply: Mixed review (id 'ge-area-multiply'). Every family of the module (rows of squares,
   area by multiplying, area or perimeter, a missing side, cutting in two, missing sides of an L shape, L-shape areas,
   who is right, the floor around a rug), interleaved, at the level of the score band: 0-39 squares shown, 40-69 squares
   behind a reveal button, 70-89 words only (plain L shapes), 90-100 gold contexts and harder forms. Tags and
   whiteboards are the families' own. */
(function () {
  var K = window.G23AreaMul, FAMS = ['rows', 'area', 'cover', 'missing', 'split', 'lsides', 'lshape', 'overlap', 'between'];
  function make(score, R, recent) {
    var lv = K.lev(score);
    return K.fresh(function (R) { var f = FAMS[Math.floor(R() * FAMS.length)], q = K.fam[f].make(lv, R); q.level = lv; return q; }, R, recent || []);
  }
  function board(q, R) { return K.fam[q.fam].board(q, R); }
  function audit(q) {
    if (FAMS.indexOf(q.fam) < 0) return 'unknown family ' + q.fam;
    if (q.lv !== q.level) return 'family level ' + q.lv + ' does not match the band ' + q.level;
    return K.fam[q.fam].audit(q) || K.tagAudit(q);
  }
  G23Practice.register({ id: 'ge-area-multiply', make: make, board: board, audit: audit, boardAudit: K.boardAudit });
})();
