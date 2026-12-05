/* Practice to 100, fr-unit: Equal parts first (fru-equal). The picture is the question. 0-39: is 1/n shaded? (first check the parts), clearly unequal or equal parts; 40-69: the same with subtler parts; 70-89: which strip shows 1/4 shaded? (picture choices: equal, unequal, one part too many); 90-100: subtler picture choices, or what should Amara check first? Tags: unequal-count, shaded-unshaded, slip. Whiteboard: an unequal strip, 1/n crossed out, the same strip cut into equal parts.
   The questions live in the module kit (G23FrUnit.fam.equal) so the mixed review can reuse them. */
(function () {
  var S = window.G23FrUnit.skill('fru-equal', 'equal');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
