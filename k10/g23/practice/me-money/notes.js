/* Practice to 100, me-money: Count notes and coins (choices: riyals and halalas, or dollars and cents). 0-39: sorted, notes first; 40-69: mixed up, with a sort button; 70-89: in words; 90-100 (gold): a money box in mixed order, with 50-riyal notes or $10 bills.
   Tags: counts-pieces (one riyal per piece), mixes-units (the halalas added to the riyals), slip (a piece missed), count-error. Whiteboard: notes then coins, counted on.
   The questions live in the module kit (G23MeMoney.fam.big) so the mixed review makes the same ones. */
(function () {
  var S = window.G23MeMoney.skill('mon-notes', 'big');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
