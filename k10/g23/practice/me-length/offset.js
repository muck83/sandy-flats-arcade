/* Practice to 100, me-length: Not starting at 0 (dial). 0-39: a fixed ruler, the object starts at 2-5, a cube in each space;
   40-69: cm or inches, the cubes behind a button; 70-89: in words (starts at 4 cm, ends at 11 cm); 90-100 (gold): the
   ruler only with longer objects, or a rope on a long tape at the Riyadh Boulevard in metres (2-digit). Tags: end-number,
   count-ticks, slip, count-error. Whiteboard: count the spaces from the start, cross out the end number, then take away.
   The questions live in the module kit (G23MeLength.fam.offset) so the mixed review makes the same ones. */
(function () {
  var S = window.G23MeLength.skill('ml-offset', 'offset');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
