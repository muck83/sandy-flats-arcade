/* Practice to 100, fr-line: Mixed review (id 'fr-line'). Every family of the module at the level the score gives:
   0-39: models shown (spaces, read, place, cut, wholes, past 1, two ways, hops, who is right); 40-69: models behind a
   button; 70-89: plain lines and symbols; 90-100: the gold forms (paths, races, eighths, always / sometimes / never,
   which is NOT 1, how many more hops to 2). Tags and whiteboards are the families' own (G23FrLine.fam). */
(function () {
  var K = window.G23FrLine, ALL = ['spaces', 'read', 'place', 'cut', 'whole', 'beyond', 'twoways', 'hops', 'mistake'];
  function make(score, R, recent) {
    var lv = K.lev(score);
    return K.fresh(function (R) { var f = ALL[Math.floor(R() * ALL.length)], q = K.fam[f].make(lv, R); q.level = lv; return q; }, R, recent || []);
  }
  function board(q, R) { return K.fam[q.fam].board(q, R); }
  function audit(q) { if (ALL.indexOf(q.fam) < 0) return 'family ' + q.fam; if (q.lv !== q.level) return 'level'; return K.fam[q.fam].audit(q); }
  G23Practice.register({ id: 'fr-line', make: make, board: board, audit: audit, boardAudit: K.boardAudit });
})();
