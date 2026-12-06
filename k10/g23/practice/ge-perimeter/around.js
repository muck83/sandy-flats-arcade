/* Practice to 100, ge-perimeter: Add every side (dial). 0-39: a labelled triangle or four-sided shape with the side count under it; 40-69: shapes up to hexagons, the side count behind a button; 70-89: side lengths in words; 90-100: walks around shapes in words, or a regular shape (all n sides the same, in cm or m). Tags: missing-sides, slip, count-error. Whiteboard: each side ringed, a total with one side left out crossed out, then all sides added.
   The questions live in the module kit (G23Perimeter.fam.around) so the mixed review makes the same ones. */
(function () {
  var S = window.G23Perimeter.skill('per-around', 'around');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
