/* Practice to 100, ge-area-tiles: Big squares, small squares (choice). 0-39: a mat of big squares and a mat of small squares, with the small squares drawn inside the big ones; 40-69: that help behind a button; 70-89: the plain pictures; 90-100: words only (4 small tiles make a big one; square metres against square centimetres). Tags: unit-size, count-error. Whiteboard: big squares split into 4, both mats counted in small squares, the bigger count crossed out.
   The questions live in the module kit (G23AreaTiles.fam.sizes) so the mixed review makes the same ones. */
(function () {
  var S = window.G23AreaTiles.skill('art-sizes', 'sizes');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
