/* Practice to 100, ge-perimeter: Missing side of a shape (dial). 0-39: a shape with a ? side, its perimeter and the rule shown; 40-69: the rule behind a button; 70-89: the perimeter and known sides in words; 90-100: garden fences in words, or regular shapes (share the perimeter equally). Tags: add-not-subtract, missing-sides, slip, count-error. Whiteboard: the known sides added, that total crossed out as the answer, then subtracted from the perimeter.
   The questions live in the module kit (G23Perimeter.fam.gap) so the mixed review makes the same ones. */
(function () {
  var S = window.G23Perimeter.skill('per-gap', 'gap');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
