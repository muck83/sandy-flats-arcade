/* Practice to 100, me-money: Count the coins (dial, cents or halalas up to 99). 0-39: the coins drawn with values, sorted biggest first; 40-69: mixed up, with a "Sort them for me" button; 70-89: the coins written in words; 90-100 (gold): US coins drawn without numbers, or an Eid money box listed in mixed order.
   Tags: counts-pieces (typed the number of coins), bigger-more (dime and nickel swapped), slip, count-error. Whiteboard: the coins as they are, sorted, counted on with running totals, then the total.
   The questions live in the module kit (G23MeMoney.fam.count) so the mixed review makes the same ones. */
(function () {
  var S = window.G23MeMoney.skill('mon-count', 'count');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
