/* Practice to 100, g5-dec-mult: Powers of ten (step 1). 0-29: × 10 and × 100, with the place-value chart; 30-59: ÷ 10,
   ÷ 100 and × 1000; 60-84: × and ÷ by 10, 100 and 1000, zeros holding places; 85-100: × 0.1 and × 0.01 too, as choices.
   Answers on dials with at least Tens, Ones, Tenths and Hundredths, so the dials never place the point.
   Tags: add-zero (3.4 × 10 = 3.40), shift-way (3.4 × 100 = 34), slip.
   Whiteboard: the chart with the point fixed, an arrow under every digit as it slides, the zeros that hold places, the
   equation; Sam's "add a zero" answer to critique from 30; the slide fades into the student's turn from 60. */
(function () {
  var K = window.G23G5DM, S = K.SK.ten;
  G23Practice.register({ id: 'g5dm-ten', make: S.make, board: S.board, audit: S.audit, boardAudit: K.boardAudit });
})();
