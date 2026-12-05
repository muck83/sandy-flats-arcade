/* Practice to 100, me-elapsed: Which lasts longest? (elt-schedule). Choices from a timetable (the subtract-like-numbers answer is always a different row). 0-39: each row with its jumps; 40-69: jumps behind a button; 70-89: the table only; 90-100: four rows, longest or shortest. Tags: base-ten-time, slip. Whiteboard: the take-away answer crossed out, then jumps for each row.
   The questions, tags, tips and whiteboard live in the module kit (G23MeElapsed.fam.schedule) so the mixed review makes the same ones. */
(function () {
  var S = window.G23MeElapsed.skill('elt-schedule', 'schedule');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
