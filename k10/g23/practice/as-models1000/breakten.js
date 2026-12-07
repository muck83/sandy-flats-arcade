/* Practice to 100, as-models1000: Break a ten (asm-breakten). 0-39: 463 − 128 with the blocks of 463 shown; 40-69: blocks behind a button; 70-89: symbols only, some two-digit numbers; 90-100: recycling, Tokyo train seats, the AISR book fair. Tags: smaller-from-larger (345 for 463 − 128), break-kept (the tens not taken down), slip, count-error. Whiteboard: a ten crossed out and broken into 10 purple ones, then the take-away, with the swapped-digit answer to critique.
   The questions live in the module kit (G23AsModels.fam.breakten) so the mixed review makes the same ones. */
(function () {
  var S = window.G23AsModels.skill('asm-breakten', 'breakten');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit, lineMax: S.lineMax, jumps: S.jumps });
})();
