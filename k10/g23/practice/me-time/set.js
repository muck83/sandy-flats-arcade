/* Practice to 100, me-time: Which clock shows the time? Clock pictures as choices. 0-39: a digital time, choice clocks with minute numbers; 40-69: a button shows the minute numbers on every clock; 70-89: bare clocks, four choices; 90-100 (gold): school-day events with a.m./p.m., or time words (quarter to 5).
   Tags: hour-next (the short hand past the next number), hands-swap, minute-number (long hand on the 10 for 10 minutes), slip. Whiteboard: show a time step by step, long hand first, then the short hand a little past the hour.
   The questions live in the module kit (G23MeTime.fam.set) so the mixed review makes the same ones. */
(function () {
  var S = window.G23MeTime.skill('tm-set', 'set');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
