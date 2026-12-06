/* Practice to 100, g5-dec-add: Add and take away on the mat (step 1). 0-29: two amounts in hundredths, no trade; 30-59: adding with
   a trade; 60-84: taking away, the column record shown with the mat; 85-100: add or take away, tenths with hundredths,
   with trades. The mat (G23Fig.decgrid add/sub) shows the pieces; the answer goes on the Ones . Tenths Hundredths dials.
   Tags: no-trade, right-align, place-error, slip.
   Whiteboard: the pieces and the column method side by side, one place at a time from the hundredths, each trade written
   as it happens; the hundredths and tenths fade into the student's turn from 60. */
(function () {
  var K = window.G23G5DA, S = K.SK.grid;
  G23Practice.register({ id: 'g5da-grid', make: S.make, board: S.board, audit: S.audit, boardAudit: K.boardAudit });
})();
