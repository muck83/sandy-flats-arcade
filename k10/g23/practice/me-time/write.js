/* Practice to 100, me-time: Write the time on four dials (hours, then minutes). 0-39: minute numbers shown; 40-69: behind a button; 70-89: a bare clock, or the hands described in words; 90-100 (gold): times close to the next hour or at :05.
   Tags: hands-swap, hour-next, minute-number, slip (read from the dialled hour and minutes). Whiteboard: read the clock, with a child's swapped reading to critique.
   The questions live in the module kit (G23MeTime.fam.write) so the mixed review makes the same ones. */
(function () {
  var S = window.G23MeTime.skill('tm-write', 'write');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
