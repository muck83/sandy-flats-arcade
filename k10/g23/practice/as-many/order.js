/* Practice to 100, as-many: Any order, same total. 0-39: '34 + 16 + 25 = 75. So what is 25 + 34 + 16?' with the numbers matched by colour; 40-69: the match behind a reveal button; 70-89: which list has the same total (a reorder, a changed number, a missing number); 90-100 (gold): yes or no with a digit swapped in four numbers, and a reading-week story. Tags: order-only (added again and got a new total, or said a new order changes it), lose-addend, slip (missed a changed number). Whiteboard: the two lists with each number matched, and a list where one number does not match.
   The questions live in the module kit (G23AsMany.fam.order) so the mixed review makes the same ones. */
(function () {
  var S = window.G23AsMany.skill('many-order', 'order');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
