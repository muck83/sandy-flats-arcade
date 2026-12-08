/* Practice to 100, md-properties: Mixed review (id 'md-properties'). Every family of the module at the level the score gives:
   0-39: pictures shown (turn, cut, part, split, zero, one, who is right, double, stories); 40-69: pictures behind a button;
   70-89: words and symbols only; 90-100: the gold forms (factors to 15, big numbers times 0 and 1, rows cut across,
   always / sometimes / never, which way does NOT work, story comparisons). Tags and whiteboards are the families' own
   (G23MdProps.fam). */
(function () {
  var K = window.G23MdProps, ALL = ['turn', 'cut', 'part', 'split', 'zero', 'one', 'mistake', 'twoways', 'apply'];
  function make(score, R, recent) {
    var lv = K.lev(score);
    return K.fresh(function (R) { var f = ALL[Math.floor(R() * ALL.length)], q = K.fam[f].make(lv, R); q.level = lv; return q; }, R, recent || []);
  }
  function board(q, R) { return K.fam[q.fam].board(q, R); }
  function audit(q) { if (ALL.indexOf(q.fam) < 0) return 'family ' + q.fam; if (q.lv !== q.level) return 'level'; return K.fam[q.fam].audit(q); }
  G23Practice.register({ id: 'md-properties', make: make, board: board, audit: audit, boardAudit: K.boardAudit });
})();
