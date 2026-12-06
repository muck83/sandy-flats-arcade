/* Practice to 100, ge-perimeter: Rectangles: two labels, four sides (dial). 0-39: a rectangle with the other two sides shown in red; 40-69: two labels, the opposite sides behind a button; 70-89: length and width in words; 90-100: fences, lights and ribbons in words, and squares. Tags: two-sides, area-perimeter, missing-sides (squares), slip, count-error. Whiteboard: a two-label total crossed out, the opposite sides written in red, then all four added.
   The questions live in the module kit (G23Perimeter.fam.rect) so the mixed review makes the same ones. */
(function () {
  var S = window.G23Perimeter.skill('per-rect', 'rect');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
