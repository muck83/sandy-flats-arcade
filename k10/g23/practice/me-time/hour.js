/* Practice to 100, me-time: Which hour? 0-39: the short hand between two numbers, with the hour line beside the clock (its place between the hour passed and the next); 40-69: the hour line behind a reveal button; 70-89: a bare clock, or the hands described in words; 90-100 (gold): times close to the next hour (:45 to :55) in a classroom context, four choices.
   Tags: hour-next (the nearer number), hands-swap (the long hand's number), slip. Whiteboard: a clock at 7:50, the hour line, a child who says 8, then 'it has passed the 7'.
   The questions live in the module kit (G23MeTime.fam.hour) so the mixed review makes the same ones. */
(function () {
  var S = window.G23MeTime.skill('tm-hour', 'hour');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
