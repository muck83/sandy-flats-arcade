/* Practice to 100, ge-perimeter: Find a hidden side (dial). 0-39: an L shape with the ? side and its matching sides marked in red and how they fit; 40-69: the hint behind a button; 70-89: the plain picture; 90-100: the bottom of the notch in a U shape (three parts make the top). Tags: add-not-subtract, copy-side, missing-sides (U shapes), slip, count-error. Whiteboard: the long side that runs the same way, a sum crossed out, then the subtraction.
   The questions live in the module kit (G23Perimeter.fam.side) so the mixed review makes the same ones. */
(function () {
  var S = window.G23Perimeter.skill('per-side', 'side');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
