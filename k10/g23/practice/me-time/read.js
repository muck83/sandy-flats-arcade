/* Practice to 100, me-time: Read the clock (choices). 0-39: minute numbers shown round the clock; 40-69: a bare clock with a button that shows the minute numbers; 70-89: a bare clock, half past or later; 90-100 (gold): school-day events with a.m. and p.m. choices.
   Tags: hour-next, hands-swap, minute-number (4:09 for the 9), ampm, slip. Whiteboard: short hand first (the hour), then count fives to the long hand.
   The questions live in the module kit (G23MeTime.fam.read) so the mixed review makes the same ones. */
(function () {
  var S = window.G23MeTime.skill('tm-read', 'read');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
