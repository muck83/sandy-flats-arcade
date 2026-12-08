/* Practice to 100, pv-skip: Jumps and one addition (pvs-jumps). The same count two ways.
   Level 1: start at 126, make 3 jumps of 10; the strip shows each landing (dial). Level 2: jumps of 10 or 100, may cross
   a hundred, strip behind a button. Level 3: symbols only, "where do you land?" or "Which one addition is the same?"
   (126 + 30, 126 + 3, 126 + 300). Gold: jumps of 5, 10 or 100, plus "How many jumps of 10 take you from 247 to 297?"
   Tags: jump-size (each jump read as 1, or the wrong size), direction, cross-reset, count-jumps, slip, count-error.
   Whiteboard: the jumps drawn on other numbers, n jumps of s make b, the one addition.
   The questions, tips and whiteboards live in the module kit (G23PvSkip.fam.jumps) so the mixed review makes the same ones. */
(function () {
  var S = window.G23PvSkip.skill('pvs-jumps', 'jumps');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
