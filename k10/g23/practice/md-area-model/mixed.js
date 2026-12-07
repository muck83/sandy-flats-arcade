/* Practice to 100, md-area-model: Mixed review (id 'md-area-model'). Every family of the module (split, cut, parts, add,
   product, area, two ways, who is right, stories), interleaved, at the level of the score band: 0-39 every family at
   level 1 (models shown), 40-69 at level 2 (models behind a reveal button), 70-89 at level 3 (symbols only), 90-100 at
   gold (bigger numbers, contexts, another split, three factors). Tags and whiteboards are the families' own. */
(function () {
  var K = window.G23MdArea, FAMS = ['split', 'cut', 'parts', 'add', 'product', 'area', 'twoways', 'mistake', 'stories'];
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
  G23Practice.register({ id: 'md-area-model', make: make, board: board, audit: audit, boardAudit: K.boardAudit });
})();
