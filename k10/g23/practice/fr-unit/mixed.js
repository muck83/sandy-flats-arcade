/* Practice to 100, fr-unit: Mixed review (id 'fr-unit'). Every family of the module at the level the score gives:
   0-39: pictures shown (one part, name it, copies of 1/b, bigger part, equal parts, which strip, a group); 40-69:
   pictures behind a button; 70-89: words and symbols only (picture choices where the picture is the question);
   90-100: the gold forms (what is left, order three, who is right, more than one whole). Tags and whiteboards are the
   families' own (G23FrUnit.fam). */
(function () {
  var K = window.G23FrUnit, ALL = ['unit', 'read', 'build', 'size', 'equal', 'twoways', 'apply'];
  function make(score, R, recent) {
    var lv = K.lev(score);
    return K.fresh(function (R) { var f = ALL[Math.floor(R() * ALL.length)], q = K.fam[f].make(lv, R); q.level = lv; return q; }, R, recent || []);
  }
  function board(q, R) { return K.fam[q.fam].board(q, R); }
  function audit(q) { if (ALL.indexOf(q.fam) < 0) return 'family ' + q.fam; if (q.lv !== q.level) return 'level'; return K.fam[q.fam].audit(q); }
  G23Practice.register({ id: 'fr-unit', make: make, board: board, audit: audit, boardAudit: K.boardAudit });
})();
