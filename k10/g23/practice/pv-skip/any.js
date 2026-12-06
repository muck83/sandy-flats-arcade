/* Practice to 100, pv-skip: Tens from any number (pvs-any). Count by tens from a number that does not end in 0.
   Level 1: two-digit (24, 34, 44, ?) with the strip and the tens digit coloured. Level 2: two- or three-digit without
   crossing a hundred, the strip behind a button. Level 3: three-digit, may cross a hundred (176, 186, 196, ?), symbols
   only. Gold: the gap anywhere (?, 57, 67, 77 or 432, ?, 452, 462).
   Tags: round-only (60 after 47, 57), jump-size, direction, cross-reset, count-jumps, slip, count-error.
   Whiteboard: find the jump, the ones digit stays the same, the answer.
   The questions, tips and whiteboards live in the module kit (G23PvSkip.fam.any) so the mixed review makes the same ones. */
(function () {
  var S = window.G23PvSkip.skill('pvs-any', 'any');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
