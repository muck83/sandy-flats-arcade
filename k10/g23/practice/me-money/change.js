/* Practice to 100, me-money: Make change (dial with three places, so adding the price can be typed and caught). 0-39: paying $1 or 1 riyal for a price in fives, with the count-up strip shown; 40-69: any price, and whole riyals from 10 or 20, strip behind a button; 70-89: words only; 90-100 (gold): riyals and halalas or dollars and cents, as choices.
   Tags: adds-for-change, slip, count-error. Whiteboard: count-up hops on a line from the price to the amount paid.
   The questions live in the module kit (G23MeMoney.fam.change) so the mixed review makes the same ones. */
(function () {
  var S = window.G23MeMoney.skill('mon-change', 'change');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
