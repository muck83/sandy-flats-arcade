/* Practice to 100, pv-round: Which number rounds to it? (rnd-which). Three numbers, one rounds to the target; the others are traps (the halfway number above, a number that drops to the target, a 345-type ones-digit trap). 0-39: tens, the line from the ten below to the ten above shown, halfway points labelled; 40-69: tens or hundreds, line behind a button; 70-89: symbols only; 90-100: the same, or 'What is the greatest (smallest) number that rounds to 300?' in a context (a dial). Tags: halfway, truncates, ones-digit, slip. Whiteboard: the zone between the two halfway marks ringed.
   The questions live in the module kit (G23PvRound.fam.which) so the mixed review makes the same ones. */
(function () {
  var S = window.G23PvRound.skill('rnd-which', 'which');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
