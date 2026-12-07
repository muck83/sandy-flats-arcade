/* Practice to 100, ge-area-tiles: Count the unit squares (dial). 0-39: rectangles with the rows coloured; 40-69: rectangles and L shapes, rows and row counts behind a button; 70-89: L, U and T shapes, plain squares; 90-100: bigger shapes drawn on squared paper, in square metres. Tags: area-perimeter, adds-sides, slip, count-error. Whiteboard: a shape counted row by row, the edge-only count crossed out.
   The questions live in the module kit (G23AreaTiles.fam.count) so the mixed review makes the same ones. */
(function () {
  var S = window.G23AreaTiles.skill('art-count', 'count');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
