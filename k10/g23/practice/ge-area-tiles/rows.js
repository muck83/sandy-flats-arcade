/* Practice to 100, ge-area-tiles: Rows and columns of equal squares (dial). 0-39: the first row and column drawn, the other squares dotted in; 40-69: dotted squares behind a button; 70-89: only the first row and column, bigger rectangles; 90-100: words only. Tags: adds-sides, area-perimeter, slip, count-error. Whiteboard: the rest of the squares filled in, counting by rows, the row plus column crossed out.
   The questions live in the module kit (G23AreaTiles.fam.rows) so the mixed review makes the same ones. */
(function () {
  var S = window.G23AreaTiles.skill('art-rows', 'rows');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
