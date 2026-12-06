/* Practice to 100, as-facts20: Same fact, two ways (choices). 0-39: the picture shows it (ten-frames, dots or a part-whole bar): which is the same as 7 + 8? which addition helps with 15 − 8?; 40-69: the picture sits behind a button; 70-89: symbols only; gold: one strategy given, pick the other (a make-ten way to a double way, and back). Tags: no-strategy, near-double, fact-family, sub-order. Whiteboard: the make-ten, double or think-addition example.
   The question maker, whiteboard and audit are the kit's (G23Facts20.fam.same). */
(function () {
  var K = window.G23Facts20, F = K.fam.same;
  function make(score, R, recent) { return K.fresh(function (R) { return F.make(K.lev(score), R); }, R, recent || []); }
  G23Practice.register({ id: 'f20-same', make: make, board: F.board, audit: F.audit, boardAudit: K.boardAudit, lineMax: 20, jumps: [10, 1] });
})();
