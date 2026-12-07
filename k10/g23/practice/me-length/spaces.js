/* Practice to 100, me-length: Spaces, not marks (choice). A centimetre is the space between two marks. 0-39: a classmate counts the
   marks (or how many spaces from 0 to n), with the cubes shown; 40-69: the cubes behind a button; 70-89: in words only;
   90-100 (gold): marks counted on an object that does not start at 0. Tags: count-ticks, end-number, count-error.
   Whiteboard: a ruler with one hop per space and a crossed-out count of the marks (or the not-at-0 board for gold).
   The questions live in the module kit (G23MeLength.fam.spaces) so the mixed review makes the same ones. */
(function () {
  var S = window.G23MeLength.skill('ml-spaces', 'spaces');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
