/* Practice to 100, as-facts20: Fact families and missing parts. 0-39: a part-whole bar shows 8 + ? = 14 (or which fact is in the family?); 40-69: the bar sits behind a button; 70-89: symbols only, also 14 − ? = 8; gold: which fact is not in the family, contexts and subtraction forms. Tags: fact-family, count-start, slip, count-error. Whiteboard: a part-whole bar, count up through 10, then the four facts.
   The question maker, whiteboard and audit are the kit's (G23Facts20.fam.family). */
(function () {
  var K = window.G23Facts20, F = K.fam.family;
  function make(score, R, recent) { return K.fresh(function (R) { return F.make(K.lev(score), R); }, R, recent || []); }
  G23Practice.register({ id: 'f20-family', make: make, board: F.board, audit: F.audit, boardAudit: K.boardAudit, lineMax: 20, jumps: [10, 1] });
})();
