/* Practice to 100, me-money: Enough money? (choices). 0-39: coins sorted with the price; 40-69: mixed up, sort button; 70-89: in words; 90-100 (gold): how much more is needed (dial).
   Tags: counts-pieces (lots of small coins), bigger-more, slip, count-error. Whiteboard: count the coins, then compare with the price.
   The questions live in the module kit (G23MeMoney.fam.enough) so the mixed review makes the same ones. */
(function () {
  var S = window.G23MeMoney.skill('mon-enough', 'enough');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
