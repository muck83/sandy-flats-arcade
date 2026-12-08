/* Practice to 100, as-facts20: Who is right? (choices). Two children give answers; one made a lesson slip: counting the start number, a double without the extra one, ones taken the wrong way round, or a number left out. 0-39: the model is shown; 40-69: behind a button; 70-89: symbols only; gold: what went wrong? Tags: count-start, near-double, sub-order, lose-addend (picking the wrong child), slip (Neither). Whiteboard: an incorrect example to critique, then the fix.
   The question maker, whiteboard and audit are the kit's (G23Facts20.fam.mistake). */
(function () {
  var K = window.G23Facts20, F = K.fam.mistake;
  function make(score, R, recent) { return K.fresh(function (R) { return F.make(K.lev(score), R); }, R, recent || []); }
  G23Practice.register({ id: 'f20-mistake', make: make, board: F.board, audit: F.audit, boardAudit: K.boardAudit, lineMax: 20, jumps: [10, 1] });
})();
