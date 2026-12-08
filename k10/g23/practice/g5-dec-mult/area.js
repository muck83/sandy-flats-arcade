/* Practice to 100, g5-dec-mult: A decimal times a decimal on the grid (step 3). 0-29: tenths × tenths with the hundredths
   grid shown (count the overlap); 30-59: tenths × tenths, symbols; 60-84: a whole and tenths × tenths (1.2 × 0.3);
   85-100: choices against 1.2 for 0.12 and 0.02 for 0.2.
   Tags: point-align (0.3 × 0.4 = 1.2), count-places (0.4 × 0.5 = 0.02), place-error, slip.
   Whiteboard: estimate, then the grid: columns shaded across, rows down, the overlap counted as hundredths
   (3 tenths × 4 tenths = 12 hundredths); Sam's 1.2 to critique from 30. */
(function () {
  var K = window.G23G5DM, S = K.SK.area;
  G23Practice.register({ id: 'g5dm-area', make: S.make, board: S.board, audit: S.audit, boardAudit: K.boardAudit });
})();
