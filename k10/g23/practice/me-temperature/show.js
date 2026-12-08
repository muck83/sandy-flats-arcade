/* Practice to 100, me-temperature: Which thermometer shows the temperature? (three picture choices on one scale: right, every mark counted as 1, the nearest number). 0-39: a hint card (each mark, count up from) shown; 40-69: behind a button; 70-89: no hint, 5s scales too; 90-100: Riyadh contexts. Tags: scale-reading, nearest-label, slip. Whiteboard: an empty tube, each mark, count up, colour the red line.
   The questions live in the module kit (G23MeTemp.fam.show) so the mixed review makes the same ones. */
(function () {
  var S = window.G23MeTemp.skill('tmp-show', 'show');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
