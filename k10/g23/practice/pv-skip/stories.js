/* Practice to 100, pv-skip: Jump stories (pvs-stories). Stories with equal jumps (Riyadh Metro, a date farm, the AISR library, a bus in Cairo).
   Level 1: jumps of 10, two-digit, the story cards and the strip with each landing shown. Level 2: jumps of 5 or 10,
   strip behind a button. Level 3: jumps of 5, 10 or 100, may cross a hundred, words only. Gold: stories that count back
   (people get off, riyals spent) as well as on.
   Tags: count-jumps (one jump too few or many), jump-size, direction, cross-reset, slip, count-error.
   Whiteboard: start, one jump per time, count on (or back), the answer.
   The questions, tips and whiteboards live in the module kit (G23PvSkip.fam.story) so the mixed review makes the same ones. */
(function () {
  var S = window.G23PvSkip.skill('pvs-stories', 'story');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
