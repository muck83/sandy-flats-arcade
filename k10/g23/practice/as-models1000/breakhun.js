/* Practice to 100, as-models1000: Break a hundred (asm-breakhun). 0-39: 527 − 184 with the blocks shown; 40-69: blocks behind a button; 70-89: symbols only, half of them breaking a ten and a hundred (642 − 375); 90-100: contexts. Tags: smaller-from-larger, break-kept, slip, count-error. Whiteboard: a hundred broken into 10 tens (and a ten into ones when needed), then the take-away.
   The questions live in the module kit (G23AsModels.fam.breakhun) so the mixed review makes the same ones. */
(function () {
  var S = window.G23AsModels.skill('asm-breakhun', 'breakhun');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit, lineMax: S.lineMax, jumps: S.jumps });
})();
