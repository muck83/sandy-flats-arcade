/* Practice to 100, as-models1000: Trade ones for a ten (asm-ones). 0-39: 245 + 137 with both numbers' blocks shown together; 40-69: any three-digit sum with one trade in the ones, blocks behind a button; 70-89: symbols only, some with a two-digit number (356 + 27); 90-100: Boulevard visitors, recycling, London trains and "137 more than 245". Tags: forgot-regroup, wrong-place (472 for 245 + 137), mix-places, slip, count-error. Whiteboard: squares, sticks and dots, the second number in orange, 10 ones circled and traded for a ten.
   The questions live in the module kit (G23AsModels.fam.ones) so the mixed review makes the same ones. */
(function () {
  var S = window.G23AsModels.skill('asm-ones', 'ones');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit, lineMax: S.lineMax, jumps: S.jumps });
})();
