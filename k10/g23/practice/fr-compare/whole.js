/* Practice to 100, fr-compare: Same whole first (frc-whole). Fractions can only be compared on the same whole. 0-39: half of a small pizza or half of
   a big one, pictured; 4/4 ? 1 with a whole strip; 40-69: the pictures behind a button; 70-89: words and symbols only;
   90-100: can we be sure (1/3 of a small cake, 1/4 of a big one), what must be the same, and "6/6 < 1" judged.
   Tags: different-wholes, whole-not-one, bigger-denominator, slip. Whiteboard: two pizzas of different sizes, or n/n = 1.
   The questions live in the module kit (G23FrCompare.fam.whole) so the mixed review can reuse them. */
(function () {
  var S = window.G23FrCompare.skill('frc-whole', 'whole');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
