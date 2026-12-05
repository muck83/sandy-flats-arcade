/* Practice to 100, me-money: Money stories (dial). 0-39: add two prices, money left from $1 or 1 riyal, how much more, with a bar model shown; 40-69: bar behind a button; 70-89: words only; 90-100 (gold): two things bought from $1, cheaper by how much, and riyal prices at the book fair.
   Tags: wrong-op, adds-for-change, one-step (only one price taken away), slip, count-error. Whiteboard: a bar model, the number sentence and the answer.
   The questions live in the module kit (G23MeMoney.fam.story) so the mixed review makes the same ones. */
(function () {
  var S = window.G23MeMoney.skill('mon-stories', 'story');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
