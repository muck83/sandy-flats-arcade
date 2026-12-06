/* Practice to 100, me-financial: Deposits and withdrawals (fin-bank). 0-39: one deposit or withdrawal in fives, the bank bar shown (a deposit adds a green part, a withdrawal crosses out the end); 40-69: any numbers, the bar behind a button; 70-89: words only with regrouping; 90-100: a deposit and a withdrawal. Tags: wrong-way (added a withdrawal or took away a deposit), slip, count-error. Whiteboard: a bank record, one row per step, ending with the amount now.
   The questions live in the module kit (G23Fin.fam.bank) so the mixed review makes the same ones. */
(function () {
  var S = window.G23Fin.skill('fin-bank', 'bank');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
