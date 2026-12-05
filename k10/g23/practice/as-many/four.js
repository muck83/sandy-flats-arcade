/* Practice to 100, as-many: Add four numbers. 0-39: four two-digit numbers to 99, each shown as blocks; 40-69: blocks behind a reveal button; 70-89: symbols only, totals to 150; 90-100 (gold): ones that make two new tens, totals past 100, and stories (AISR reading week, Riyadh Metro, a Nairobi garden). Tags: lose-ten, lose-addend, slip, count-error. Whiteboard: sticks and dots for four numbers, then the trade.
   The questions live in the module kit (G23AsMany.fam.four) so the mixed review makes the same ones. */
(function () {
  var S = window.G23AsMany.skill('many-four', 'four');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
