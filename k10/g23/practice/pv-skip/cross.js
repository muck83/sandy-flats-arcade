/* Practice to 100, pv-skip: Across a hundred (pvs-cross). Count on by tens across a hundred.
   Level 1 (0-39): 170, 180, 190, ? with the jump strip (jumps labelled, tens digit coloured) and blocks for 190; choose
   200, 100 or 1100. Level 2 (40-69): any hundred, the strip behind "Show the jumps"; same choices. Level 3 (70-89):
   symbols only on the dial, ones digit not zero (375, 385, 395, ?). Gold (90-100): the gap can sit where the hundred is
   crossed (380, ?, 400, 410), and fives across a hundred (885, 890, 895, ?).
   Tags: cross-reset (300 after 390), cross-join (3100), jump-size, direction, count-jumps, slip, count-error.
   Whiteboard: the strip on other numbers, the jump found, "a new hundred", a wrong 300 critiqued, then the answer.
   The questions, tips and whiteboards live in the module kit (G23PvSkip.fam.cross) so the mixed review makes the same ones. */
(function () {
  var S = window.G23PvSkip.skill('pvs-cross', 'cross');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
