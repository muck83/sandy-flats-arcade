/* Practice to 100, me-time: Which comes first? 0-39: two times in the same half of the day, both clocks shown (7:50 or 8:10?); 40-69: the clocks behind a button; 70-89: three school-day events with a.m. and p.m. (by the numbers alone you choose wrong); 90-100 (gold): first or last in the day.
   Tags: minutes-first (compares the minutes before the hours), ampm, slip. Whiteboard: three events placed on a day line.
   The questions live in the module kit (G23MeTime.fam.order) so the mixed review makes the same ones. */
(function () {
  var S = window.G23MeTime.skill('tm-order', 'order');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
