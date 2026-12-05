/* Practice to 100, as-models1000: Subtract across zeros (asm-zero). 0-39: a zero in the ones (340 − 126), blocks shown; 40-69: whole hundreds (500 − 236), blocks behind a button; 70-89: symbols only, 605 − 287 and 800 − 457; 90-100: contexts. Tags: across-zero, break-kept, slip, count-error. Whiteboard: break a hundred into tens, then a ten into ones, then take away.
   The questions live in the module kit (G23AsModels.fam.zero) so the mixed review makes the same ones. */
(function () {
  var S = window.G23AsModels.skill('asm-zero', 'zero');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit, lineMax: S.lineMax, jumps: S.jumps });
})();
