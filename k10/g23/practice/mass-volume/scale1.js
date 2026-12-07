/* Practice to 100, mass-volume: Read a scale in kilograms (dial, marks of 1). 0-39: scales to 10 numbered in 2s or 5s, with the key shown; 40-69: needle between numbers on scales to 20, the key behind a button; 70-89: the plain scale; 90-100: scales to 20 or 30 numbered only in 10s, in market contexts. Tags: scale-reading (read the numbers as 1 each), slip, count-error. Whiteboard: a dial drawn with its marks, the key, counting on from the last number to the needle.
   The questions live in the module kit (G23MassVolume.fam.scale1) so the mixed review makes the same ones. */
(function () {
  var S = window.G23MassVolume.skill('mv-scale1', 'scale1');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
