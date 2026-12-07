/* Practice to 100, as-equal: Make both sides the same. 0-39: within 20, 8 + 5 = ? + 6 with the balance shown; 40-69: within 100 and tens (40 + 30 = 50 + ?), the balance behind a button; 70-89: symbols only, take-away sides (16 − 7 = ? − 3) and the box on the left; gold: within 1,000 (250 + 340 = ? + 300, 452 + 136 = 450 + ?). Tags: answer-next (the total of one side, or of everything, in the box), smaller-from-larger, slip, count-error. Whiteboard: bars for both sides, why the left total tips the beam, then find the box.
   The question maker, whiteboard and audit are the kit's (G23Equal.fam.bal). */
(function () {
  var K = window.G23Equal, F = K.fam.bal;
  function make(score, R, recent) { return K.fresh(function (R) { return F.make(K.lev(score), R); }, R, recent || []); }
  G23Practice.register({ id: 'eq-balance', make: make, board: F.board, audit: F.audit, boardAudit: K.boardAudit });
})();
