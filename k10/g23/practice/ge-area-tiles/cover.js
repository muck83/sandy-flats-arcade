/* Practice to 100, ge-area-tiles: No gaps, no overlaps (choice). 0-39: pick the fair tiling of two pictures, with the rule card shown; 40-69: three tilings (right, gaps, overlaps), rule card behind a button; 70-89: a tiling with gaps or overlaps and its tile count, is the area more, less or exactly that; 90-100: courtyards and floors, any tiling, is the count the area. Tags: gaps-overlaps, count-error. Whiteboard: a mat with gaps marked and filled (or overlaps taken away), the tile count crossed out.
   The questions live in the module kit (G23AreaTiles.fam.cover) so the mixed review makes the same ones. */
(function () {
  var S = window.G23AreaTiles.skill('art-cover', 'cover');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
