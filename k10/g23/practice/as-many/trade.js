/* Practice to 100, as-many: Trade for a new ten. 0-39: a list makes 5 tens and 15 ones, all the blocks shown together; 40-69: the same with the blocks behind a reveal button; 70-89: 'What number is 7 tens and 21 ones?' symbols only; 90-100 (gold): two trades and totals past 100 (9 tens and 24 ones). Tags: lose-ten, slip, count-error. Whiteboard: sticks and dots, ten dots ringed and traded for a stick.
   The questions live in the module kit (G23AsMany.fam.trade) so the mixed review makes the same ones. */
(function () {
  var S = window.G23AsMany.skill('many-trade', 'trade');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
