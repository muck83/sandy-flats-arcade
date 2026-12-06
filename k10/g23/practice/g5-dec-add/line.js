/* Practice to 100, g5-dec-add: Line up the places (step 3). 0-34: which layout lines up the points (a tenths number with a
   hundredths number); 35-64: the same with tens, or subtraction; 65-84: write 2.5 or 3 with hundredths (2.50, 3.00);
   85-100: whole numbers with decimals, with a layout that puts the whole number in the tenths. Layouts are shown in
   the choice buttons (choicesHtml).
   Tags: right-align, whole-as-tenths, slip.
   Whiteboard: the column method with the points lined up and the zeros written, then Sam's right-aligned answer to critique. */
(function () {
  var K = window.G23G5DA, S = K.SK.line;
  G23Practice.register({ id: 'g5da-line', make: S.make, board: S.board, audit: S.audit, boardAudit: K.boardAudit });
})();
