/* Practice to 100, ge-perimeter: Missing side of a rectangle (dial). 0-39: a rectangle with a ? length, its width and the rule shown; 40-69: the rule behind a button; 70-89: words; 90-100: fences around places (length or width asked) and square pens. Tags: two-sides (one width taken away, or half the perimeter), missing-sides (forgot to halve), slip, count-error. Whiteboard: both widths taken away, the two-sides total crossed out, then halved.
   The questions live in the module kit (G23Perimeter.fam.long) so the mixed review makes the same ones. */
(function () {
  var S = window.G23Perimeter.skill('per-long', 'long');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
