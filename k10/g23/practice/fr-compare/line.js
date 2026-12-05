/* Practice to 100, fr-compare: Compare on number lines (frc-line). 0-39: which is greater, with two number lines of the same length and a point on each;
   40-69: the lines behind a button; 70-89: which is farther from 0, words only; 90-100: which is closer to 1 or to 0.
   Tags: bigger-denominator, reverse-rule, top-only, bottom-only. Whiteboard: two lines from 0 to 1, count the spaces,
   farther from 0 is greater.
   The questions live in the module kit (G23FrCompare.fam.line) so the mixed review can reuse them. */
(function () {
  var S = window.G23FrCompare.skill('frc-line', 'line');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
