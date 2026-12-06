/* Practice to 100, g5-dec-add: Whole numbers and decimals (step 6). 0-29: whole + decimal (4 + 0.65); 30-59: decimal - whole
   (5.75 - 3); 60-84: whole - tenths (6 - 2.4); 85-100: whole - hundredths (3 - 1.25, 10 - 6.45).
   Tags: no-placeholder, whole-as-tenths, right-align, place-error, slip.
   Whiteboard: write the point after the ones and the zeros first (3 = 3.00), then trade down. */
(function () {
  var K = window.G23G5DA, S = K.SK.whole;
  G23Practice.register({ id: 'g5da-whole', make: S.make, board: S.board, audit: S.audit, boardAudit: K.boardAudit });
})();
