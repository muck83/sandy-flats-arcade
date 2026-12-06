/* Practice to 100, ge-area-tiles: Mixed review (id 'ge-area-tiles'). Every family of the module (cover, count, units,
   sizes, rows, same, finish, who is right), interleaved, at the level of the score band: 0-39 with the help shown,
   40-69 with the help behind a button, 70-89 plain pictures and words, 90-100 gold (contexts, squared paper, harder
   forms). Tags and whiteboards are the families' own. */
(function () {
  var K = window.G23AreaTiles, FAMS = ['cover', 'count', 'units', 'sizes', 'rows', 'same', 'finish', 'mistake'];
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
  G23Practice.register({ id: 'ge-area-tiles', make: make, board: board, audit: audit, boardAudit: K.boardAudit });
})();
