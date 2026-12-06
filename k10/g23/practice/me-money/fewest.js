/* Practice to 100, me-money: The fewest coins (choices). 0-39: sets drawn as coins, with the hint "start with the biggest coin that fits"; 40-69: the hint behind a button; 70-89: the sets in words, riyal coins too; 90-100 (gold): how many coins at least (dial).
   Tags: not-fewest (the amount, but with more coins), count-error (fewer coins, wrong amount). Whiteboard: a long way, then biggest coin first, and the coins compared.
   The questions live in the module kit (G23MeMoney.fam.fewest) so the mixed review makes the same ones. */
(function () {
  var S = window.G23MeMoney.skill('mon-fewest', 'fewest');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
