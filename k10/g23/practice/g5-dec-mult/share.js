/* Practice to 100, g5-dec-mult: A decimal divided by a whole number (step 5). 0-29: tenths shared into 2 to 4 groups,
   shown on the mat; 30-59: hundredths with trades (5.25 ÷ 3); 60-84: up to 8 groups, symbols; 85-100: choices against
   place errors (4.8 ÷ 4: 1.2, 12 or 0.12).
   Tags: place-error, slip.
   Whiteboard: the amount and the group boxes; the wholes shared, the leftover traded for tenths, the tenths and
   hundredths shared, then the check by multiplying; a place-error answer to critique from 30. */
(function () {
  var K = window.G23G5DM, S = K.SK.share;
  G23Practice.register({ id: 'g5dm-share', make: S.make, board: S.board, audit: S.audit, boardAudit: K.boardAudit });
})();
