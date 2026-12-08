/* Practice to 100, g5-dec-add: Trades across the point (step 2). 0-29: 13 hundredths (or 13 tenths) as a decimal; 30-59: tenths
   that make a whole (0.7 + 0.5); 60-84: hundredths that make a tenth (0.48 + 0.35); 85-100: subtraction that trades a
   tenth down (0.52 - 0.38). Choices hold the no-trade answer (0.12, 0.713, 0.26) and a place error.
   Tags: no-trade, place-error, slip.
   Whiteboard: a sum or difference with trades, with Sam's no-trade answer to critique. */
(function () {
  var K = window.G23G5DA, S = K.SK.trade;
  G23Practice.register({ id: 'g5da-trade', make: S.make, board: S.board, audit: S.audit, boardAudit: K.boardAudit });
})();
