/* Practice to 100, me-financial: Will it fit the budget? (fin-fits). 0-39: can someone with 8 to 20 riyals buy two things? price tiles and budget bars (money on top, prices below, a red line where the money ends) shown; 40-69: the bars behind a button; 70-89: which of three pairs fits, prices in words only; 90-100: three-item baskets and a classmate's claim to check. Tags: over-budget, count-error (said a basket that fits exactly is too much). Whiteboard: the budget bars, the prices added, then compared with the money.
   The questions live in the module kit (G23Fin.fam.fits) so the mixed review makes the same ones. */
(function () {
  var S = window.G23Fin.skill('fin-fits', 'fits');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
