/* Practice to 100, me-length: Line up 0 (dial). The object starts at 0; read the length. 0-39: cm, with a cube in each
   centimetre space; 40-69: cm or inches, the cubes behind a "Count the spaces with me" button; 70-89: the ruler only;
   90-100 (gold): longer objects, inches, or an object lined up with 1 instead of 0.
   Tags: count-ticks (one too many: counted the marks), start-at-1 (read the end when it starts at 1), slip, count-error.
   Whiteboard: an object on a ruler, one hop per space, a crossed-out "counted the marks", then the length. */
(function () {
  var S = window.G23MeLength.skill('ml-zero', 'zero');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
