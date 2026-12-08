/* Practice to 100, g5-dec-add: Estimate to check (step 7). 0-64: round each number to the nearest whole and add or
   subtract (an answer from cutting off the decimals reads as no-estimate); 65-100: which answer is reasonable, against
   a place error and a right-align or no-trade answer.
   Tags: no-estimate, place-error, right-align, no-trade, ignore-point, whole-as-tenths, slip.
   Whiteboard: the estimate first, the column method, then the check against the estimate, with an incorrect example. */
(function () {
  var K = window.G23G5DA, S = K.SK.estimate;
  G23Practice.register({ id: 'g5da-estimate', make: S.make, board: S.board, audit: S.audit, boardAudit: K.boardAudit });
})();
