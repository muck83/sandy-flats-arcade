/* Practice to 100, pv-skip: Count by fives (pvs-fives). Level 1: within 100 (35, 40, 45, ?) with the strip.
   Level 2: three-digit without crossing a hundred, strip behind a button. Level 3: across a hundred (185, 190, 195, ?).
   Gold: from numbers that do not end in 0 or 5 (123, 128, 133, ?) and gaps anywhere.
   Tags: jump-size (counted on by 1 or 10), cross-reset, direction, count-jumps, slip, count-error.
   Whiteboard: find the jump, the ones digit goes 5, 0, 5, 0, the answer.
   The questions, tips and whiteboards live in the module kit (G23PvSkip.fam.fives) so the mixed review makes the same ones. */
(function () {
  var S = window.G23PvSkip.skill('pvs-fives', 'fives');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
