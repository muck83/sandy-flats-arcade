/* Practice to 100, g5-dec-mult: Estimate to place the point (step 4). 0-64: the digits of a product of two decimals are
   given; choose where the point goes from an estimate; 65-84: the same for a quotient; 85-100: is the answer more or less
   than the number you started with (multiplying or dividing by 0.5, 0.25, 1.5 ...).
   Tags: point-align, place-error, bigger-smaller, slip.
   Whiteboard: the estimate on a number line from 0, then the candidate answers placed against it. */
(function () {
  var K = window.G23G5DM, S = K.SK.estimate;
  G23Practice.register({ id: 'g5dm-estimate', make: S.make, board: S.board, audit: S.audit, boardAudit: K.boardAudit });
})();
