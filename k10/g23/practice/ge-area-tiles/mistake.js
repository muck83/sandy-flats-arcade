/* Practice to 100, ge-area-tiles: Who is right? (choice). 0-39: an edge-only count or rows plus columns against the right count, rows coloured; 40-69: also a count of gappy tiles, help behind a button; 70-89: also the distance around, and big against small squares (both right); 90-100: no help, and neither may be right. Tags: area-perimeter, adds-sides, gaps-overlaps, unit-size, count-error. Whiteboard: Sam's count checked row by row and crossed out.
   The questions live in the module kit (G23AreaTiles.fam.mistake) so the mixed review makes the same ones. */
(function () {
  var S = window.G23AreaTiles.skill('art-mistake', 'mistake');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
