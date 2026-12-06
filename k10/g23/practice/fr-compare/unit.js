/* Practice to 100, fr-compare: Which part is bigger? (frc-unit). 0-39: 1/3 or 1/6 of the same strip, with both strips drawn; 40-69: the strips behind a button and
   denominators to 12; 70-89: the biggest or smallest of three unit fractions, symbols only; 90-100: two same-size pizzas cut
   into different numbers of slices, or which unit fraction is closer to 0. Tags: bigger-denominator, top-only, slip.
   Whiteboard: 1/a and 1/b on strips of the same length, the shorter shading, the mistake "1/8 > 1/4 because 8 > 4".
   The questions live in the module kit (G23FrCompare.fam.unit) so the mixed review can reuse them. */
(function () {
  var S = window.G23FrCompare.skill('frc-unit', 'unit');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
