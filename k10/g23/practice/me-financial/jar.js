/* Practice to 100, me-financial: Fill the savings jar (fin-jar). 0-39: 2, 5 or 10 riyals a week for 2 to 5 weeks, the jar drawn as one group of riyal notes and coins per week (G23Fig.money); 40-69: steps of 2 to 10, the jar behind a button; 70-89: words only, up to 9 weeks; 90-100: Eid money already in the jar plus a weekly amount. Tags: slip (a week off), added (added the amount and the weeks), forgot-start, count-error. Whiteboard: notes go into a jar week by week with a running count, then the multiplication.
   The questions live in the module kit (G23Fin.fam.jar) so the mixed review makes the same ones. */
(function () {
  var S = window.G23Fin.skill('fin-jar', 'jar');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
