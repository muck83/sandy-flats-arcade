/* Practice to 100, g5-dec-add: Subtract with the column method (step 5). 0-29: no trade, the mat shown; 30-59: one trade; 60-84:
   tenths minus hundredths (7.3 - 4.16: write 7.30); 85-100: two trades, tens.
   Tags: no-trade, right-align, no-placeholder, place-error, slip.
   Whiteboard: the trades down written as crossed digits with the new digits above, as on the mat. */
(function () {
  var K = window.G23G5DA, S = K.SK.sub;
  G23Practice.register({ id: 'g5da-sub', make: S.make, board: S.board, audit: S.audit, boardAudit: K.boardAudit });
})();
