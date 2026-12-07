/* Practice to 100, ge-area-tiles: Same area, different shapes (picture choice). 0-39: two shapes, the green shape's square count shown; 40-69: three shapes (one with the same distance around), count behind a button; 70-89: no help, areas to 16; 90-100: beds drawn on squared paper, areas to 20. Tags: count-error, area-perimeter. Whiteboard: an L shape and a rectangle covered and counted, the same area.
   The questions live in the module kit (G23AreaTiles.fam.same) so the mixed review makes the same ones. */
(function () {
  var S = window.G23AreaTiles.skill('art-same', 'same');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
