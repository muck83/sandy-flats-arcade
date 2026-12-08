/* Practice to 100, pv-skip: Count by hundreds (pvs-hundreds). Level 1: 50, 150, 250, ? with the strip (hundreds digit
   coloured) and blocks. Level 2: any tens and ones, strip behind a button. Level 3: a zero in the tens or ones (208, 308,
   408, ?). Gold: counting back by hundreds too, and gaps anywhere.
   Tags: jump-size (added 10 or 1), direction, count-jumps, slip, count-error.
   Whiteboard: find the jump, only the hundreds digit changes, the answer.
   The questions, tips and whiteboards live in the module kit (G23PvSkip.fam.hundreds) so the mixed review makes the same ones. */
(function () {
  var S = window.G23PvSkip.skill('pvs-hundreds', 'hundreds');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
