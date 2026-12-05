/* Practice to 100, me-temperature: What is each mark worth? (choices 1, 2, 5, 10 degrees). 0-39: an empty thermometer with the steps between two numbers hopped and counted; 40-69: the hops behind a button; 70-89: words only (20 and 30 with 5 equal steps); 90-100: marks labelled every 20 or 50, and °F. Tags: scale-reading (every mark is 1), nearest-label (the gap between numbers), count-error. Whiteboard: count the steps between two numbers, not 1, share, each mark.
   The questions live in the module kit (G23MeTemp.fam.step) so the mixed review makes the same ones. */
(function () {
  var S = window.G23MeTemp.skill('tmp-step', 'step');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
