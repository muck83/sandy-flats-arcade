/* Practice to 100, me-financial: Save first or spend first? (fin-first). 0-39: two children get the same money a week; one saves first, the other spends first: who has saved more? the week-by-week table shown; 40-69: the table behind a button, or how much is left to save each week (a bar); 70-89: how many more riyals the saver has after some weeks; 90-100: always, sometimes or never statements, a claim that both save the same, and harder numbers. Tags: spend-first, count-error, slip. Whiteboard: a savings table for 4 weeks, each row counted up, then compared.
   The questions live in the module kit (G23Fin.fam.first) so the mixed review makes the same ones. */
(function () {
  var S = window.G23Fin.skill('fin-first', 'first');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
