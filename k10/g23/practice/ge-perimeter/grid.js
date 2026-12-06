/* Practice to 100, ge-perimeter: Sides, not squares (dial). 0-39: a rectangle on squared paper with its first side marked and the rule shown; 40-69: rectangles and L shapes, the rule behind a button; 70-89: the plain picture; 90-100: L and U shapes in cm. Tags: area-perimeter (counted the squares inside), corner-twice (counted squares along the edge), slip, count-error. Whiteboard: the squares inside counted and crossed out, the corner square's two sides, then each side labelled and added.
   The questions live in the module kit (G23Perimeter.fam.grid) so the mixed review makes the same ones. */
(function () {
  var S = window.G23Perimeter.skill('per-grid', 'grid');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
