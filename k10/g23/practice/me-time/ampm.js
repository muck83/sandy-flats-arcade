/* Practice to 100, me-time: a.m. or p.m.? 0-39: a school-day event with the day line (midnight, midday, midnight); 40-69: the day line behind a button; 70-89: words only; 90-100 (gold): which full time makes sense (6:15 a.m. or 6:15 p.m.?), including just after midday.
   Tags: ampm. Whiteboard: the day line drawn, a.m. and p.m. halves, the event placed.
   The questions live in the module kit (G23MeTime.fam.ampm) so the mixed review makes the same ones. */
(function () {
  var S = window.G23MeTime.skill('tm-ampm', 'ampm');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
