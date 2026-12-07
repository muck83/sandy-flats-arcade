/* Practice to 100, md-related: Mixed review (id 'md-related'). Every family of the module (turn, family, missing factor,
   divide, any place, two ways, who is right, tables), interleaved, at the level of the score band: 0-39 every family at
   level 1 (models shown), 40-69 at level 2 (models behind a reveal button), 70-89 at level 3 (symbols only), 90-100 at
   gold (stories, the unknown first, odd one out, equal products). Tags and whiteboards are the families' own. */
(function () {
  var K = window.G23MdRel, FAMS = ['turn', 'family', 'missing', 'divide', 'position', 'twoways', 'mistake', 'tables'];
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
  G23Practice.register({ id: 'md-related', make: make, board: board, audit: audit, boardAudit: K.boardAudit });
})();
