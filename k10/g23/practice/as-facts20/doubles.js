/* Practice to 100, as-facts20: Doubles and near doubles. 0-39: two rows of dots show the double and the extra one; 40-69: the dots sit behind a button; 70-89: symbols only, including two apart (6 + 8 = 7 + 7); gold: two apart and contexts. Tags: near-double, count-start, no-strategy, slip, count-error. Whiteboard: rows of dots, ring the double, add the extra.
   The question maker, whiteboard and audit are the kit's (G23Facts20.fam.doubles). */
(function () {
  var K = window.G23Facts20, F = K.fam.doubles;
  function make(score, R, recent) { return K.fresh(function (R) { return F.make(K.lev(score), R); }, R, recent || []); }
  G23Practice.register({ id: 'f20-doubles', make: make, board: F.board, audit: F.audit, boardAudit: K.boardAudit, lineMax: 20, jumps: [10, 1] });
})();
