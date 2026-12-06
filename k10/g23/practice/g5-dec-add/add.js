/* Practice to 100, g5-dec-add: Add with the column method (step 4). 0-29: hundredths with one trade, the mat shown; 30-59: two
   trades; 60-84: tenths with hundredths (2.5 + 1.25); 85-100: bigger numbers (tens), trades. Dials Ones . Tenths
   Hundredths (Tens when needed); q.show writes the answer as a decimal.
   Tags: right-align, no-trade, place-error, slip.
   Whiteboard: estimate, line up, hundredths, tenths, ones, check; an incorrect example from 30. */
(function () {
  var K = window.G23G5DA, S = K.SK.add;
  G23Practice.register({ id: 'g5da-add', make: S.make, board: S.board, audit: S.audit, boardAudit: K.boardAudit });
})();
