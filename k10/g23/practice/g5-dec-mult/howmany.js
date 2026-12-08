/* Practice to 100, g5-dec-mult: Dividing by a decimal (step 6). 0-29: how many 0.2s (0.3s, 0.4s, 0.5s) are in an amount
   shaded on the grid; 30-59: which division has the same answer (1.6 ÷ 0.2 = 16 ÷ 2, not 1.6 ÷ 2); 60-84: whole numbers
   and decimals divided by a decimal, on the dials; 85-100: choices against scaling one number and counting places.
   Tags: scale-one, count-places, place-error, slip.
   Whiteboard: the amount shaded on the grid, groups of the divisor ringed and numbered, then both numbers in tenths and
   the check by multiplying; a scale-one answer to critique from 30. */
(function () {
  var K = window.G23G5DM, S = K.SK.howmany;
  G23Practice.register({ id: 'g5dm-howmany', make: S.make, board: S.board, audit: S.audit, boardAudit: K.boardAudit });
})();
