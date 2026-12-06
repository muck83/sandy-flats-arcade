/* Practice to 100, mass-volume: Read a measuring jug (dial, litres). 0-39: jugs to 5 L or 10 L with the key "each mark is 1 L" shown; 40-69: water between numbered marks, the key behind a button; 70-89: the plain jug, marks of 1 or 2; 90-100: jugs to 20 L or 50 L with marks of 2 or 5, in contexts. Tags: scale-reading, slip, count-error. Whiteboard: a jug drawn with its marks, the key, a child counting marks as 1 crossed out, counting on to the water.
   The questions live in the module kit (G23MassVolume.fam.jug) so the mixed review makes the same ones. */
(function () {
  var S = window.G23MassVolume.skill('mv-jug', 'jug');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
