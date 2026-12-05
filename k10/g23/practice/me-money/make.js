/* Practice to 100, me-money: Make an amount (choices drawn as coins, then in words). 0-39: amounts in fives, with a key of what each coin is worth; 40-69: any amount, key behind a button; 70-89: the sets in words; 90-100 (gold): another way to make the same amount (Flexible), or riyals and halalas above 1 riyal.
   Tags: bigger-more (a set that only works if a nickel is worth 10¢), mixes-units (a set that only works if 1 riyal is 10 halalas), count-error. Whiteboard: biggest coin first, counted on; in gold a second way.
   The questions live in the module kit (G23MeMoney.fam.make) so the mixed review makes the same ones. */
(function () {
  var S = window.G23MeMoney.skill('mon-make', 'make');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
