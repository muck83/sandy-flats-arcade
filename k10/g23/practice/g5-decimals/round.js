/* Practice to 100, g5-decimals: Round decimals (step 7, 5.NBT.4), always by position on the line. 0-39: to the nearest
   tenth with the zoomed line drawn (the point and the halfway mark); 40-69: to the nearest tenth or whole number, no
   picture (whole numbers on the dial); 70-89: thousandths to the nearest hundredth or tenth (the chain answer
   3.448 → 3.45 → 3.5 is among the choices); 90-100: rounding that crosses a whole (2.96 → 3.0, not 2.10) and halfway
   cases. Tags: round-truncate, round-place, decimal-as-whole, slip. Whiteboard: find the piece, zoom in, mark halfway,
   put the point, choose the nearer end; then an incorrect example to critique (cutting off the digits). */
(function () {
  var K = window.G23G5D, S = K.SK.round;
  G23Practice.register({ id: 'g5d-round', make: S.make, board: S.board, audit: S.audit, boardAudit: K.boardAudit });
})();
