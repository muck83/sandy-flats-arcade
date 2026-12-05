/* Practice to 100, fr-compare: Order three fractions (frc-order). 0-39: three with the same bottom number, strips drawn; 40-69: the same top number, strips
   behind a button; 70-89: either kind, symbols only; 90-100: ribbons, walls and walks, or greatest to least.
   Tags: reverse-rule or bigger-denominator (the order reversed), slip. Whiteboard: three strips on the same whole, ordered.
   The questions live in the module kit (G23FrCompare.fam.order) so the mixed review can reuse them. */
(function () {
  var S = window.G23FrCompare.skill('frc-order', 'order');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
