/* Practice to 100, pv-plus10: Mixed review (id 'pv-plus10'). Every family of the module, getting harder with the score:
   0-39: 10 more, 10 less, 100 more or less and which digit, with the model shown; 40-69: adds 9 and 0 tens, neighbours
   and machines, with the model behind a button; 70-89: every family in symbols; 90-100: every family at gold (stories,
   reverse grids and machines, who is right). Tags and whiteboards are the families' own (G23PvPlus10.fam). */
(function () {
  var K = window.G23PvPlus10;
  function plan(lv) {
    if (lv === 1) return ['more10', 'less10', 'hundred', 'which'];
    if (lv === 2) return ['more10', 'less10', 'hundred', 'which', 'full', 'around', 'machine'];
    return ['more10', 'less10', 'hundred', 'which', 'full', 'around', 'machine', 'twostep', 'back'];
  }
  function make(score, R, recent) {
    var lv = K.lev(score), P = plan(lv);
    return K.fresh(function (R) { var f = P[Math.floor(R() * P.length)], q = K.fam[f].make(lv, R); q.level = lv; return q; }, R, recent || []);
  }
  function board(q, R) { return K.safeBoard(q.fam, q, R); }
  function audit(q) {
    if (plan(q.level).indexOf(q.fam) < 0) return 'family ' + q.fam + ' not planned for level ' + q.level;
    if (q.lv !== q.level) return 'level mismatch';
    return K.fam[q.fam].audit(q);
  }
  G23Practice.register({ id: 'pv-plus10', make: make, board: board, audit: audit, boardAudit: K.boardAudit });
})();
