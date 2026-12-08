/* Practice to 100, ge-area-tiles: Finish the tiling (dial). 0-39: rectangles with the empty squares outlined; 40-69: outlines behind a button; 70-89: L and U shapes, no outlines; 90-100: quilts, parks and courtyards, bigger shapes. Tags: gaps-overlaps (counted the whole shape), area-perimeter, slip, count-error. Whiteboard: the empty squares drawn and counted row by row, the whole count crossed out.
   The questions live in the module kit (G23AreaTiles.fam.finish) so the mixed review makes the same ones. */
(function () {
  var S = window.G23AreaTiles.skill('art-finish', 'finish');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
