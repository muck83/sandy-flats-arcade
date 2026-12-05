/* Practice to 100, fr-equiv: Mixed review (id 'fr-equiv'). Every family of the module (same amount, cut every part,
   same point on the line, missing numbers, fractions equal to 1, whole numbers as fractions, who is right, strips and
   lines and lists, stories), interleaved, at the level of the score band: 0-39 level 1 (models shown), 40-69 level 2
   (models behind a reveal button), 70-89 level 3 (symbols only), 90-100 gold (contexts and harder forms). Tags and
   whiteboards are the families' own. */
(function () {
  var K = window.G23FrEquiv, FAMS = ['same', 'strips', 'line', 'missing', 'ones', 'wholes', 'mistake', 'twoways', 'stories'];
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
  G23Practice.register({ id: 'fr-equiv', make: make, board: board, audit: audit, boardAudit: K.boardAudit });
})();
