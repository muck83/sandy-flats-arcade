/* Practice to 100, me-financial: How many weeks to the goal? (fin-weeks). 0-39: steps of 2, 5 or 10 with the count-up track shown (hops not numbered); 40-69: the track behind a button; 70-89: words only, up to 10 weeks; 90-100: money already saved, and 'after 7 weeks, is it enough?' in Toronto, Madrid or Riyadh. Tags: slip, count-error (gave riyals, not weeks), forgot-start, over-budget (said enough when it was not). Whiteboard: a number line from 0 (or the money saved) to the goal with one hop per week, counting the hops.
   The questions live in the module kit (G23Fin.fam.weeks) so the mixed review makes the same ones. */
(function () {
  var S = window.G23Fin.skill('fin-weeks', 'weeks');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
