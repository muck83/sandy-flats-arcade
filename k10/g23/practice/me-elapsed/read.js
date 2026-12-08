/* Practice to 100, me-elapsed: Read the clock to the minute (elt-read). Choices. 0-39: the clock with its minute numbers; 40-69: a plain clock, the numbers behind a button; 70-89: the hands described in words; 90-100: a plain clock with a.m. or p.m. from a context. Tags: hour-next, minute-marks, ampm. Whiteboard: a clock drawn, the short hand read by the number it has passed, the long hand counted by fives and small marks, and a wrong reading to critique.
   The questions, tags, tips and whiteboard live in the module kit (G23MeElapsed.fam.read) so the mixed review makes the same ones. */
(function () {
  var S = window.G23MeElapsed.skill('elt-read', 'read');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
