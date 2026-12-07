/* Practice to 100, fr-compare: Pick the right picture (frc-show). Picture choices (the pictures are the answers): which picture shows 2/3 > 2/6? 0-39: two
   choices, the right strips or the shading swapped (or both cut the same); 40-69: a third choice on strips of different
   lengths; 70-89: number lines instead of strips; 90-100: strips or lines, bigger denominators. Tags: different-wholes,
   reverse-rule, top-only. Whiteboard: a picture on different-length strips crossed out, then drawn on the same whole.
   The questions live in the module kit (G23FrCompare.fam.show) so the mixed review can reuse them. */
(function () {
  var S = window.G23FrCompare.skill('frc-show', 'show');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
