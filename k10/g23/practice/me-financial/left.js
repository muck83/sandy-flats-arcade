/* Practice to 100, me-financial: Money left over (fin-left). 0-39: you have 10, 15 or 20 riyals and buy one thing; the money shown in riyal notes; 40-69: one or two things, the money behind a button; 70-89: two things, words only; 90-100: three things, or change from a 20 or 50-riyal note at the souq. Tags: over-budget (gave what was spent, or more than you had), slip, count-error. Whiteboard: a bar model, the whole money with the prices marked and the rest as the part left.
   The questions live in the module kit (G23Fin.fam.left) so the mixed review makes the same ones. */
(function () {
  var S = window.G23Fin.skill('fin-left', 'left');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
