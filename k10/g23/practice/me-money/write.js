/* Practice to 100, me-money: Write amounts (choices). 0-39: which shows 1 riyal 5 halalas, 3 riyals 75 halalas, 45¢ or $1.08, with the coins and the rule "halalas take two places after the point"; 40-69: the rule behind a button; 70-89: symbols only; 90-100 (gold): is the written amount right, which is more (1.5 or 1.05 riyals), and price tags.
   Tag: mixes-units. Whiteboard: a riyals | halalas place frame filled in, with a wrong 1.5 to critique.
   The questions live in the module kit (G23MeMoney.fam.write) so the mixed review makes the same ones. */
(function () {
  var S = window.G23MeMoney.skill('mon-write', 'write');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
