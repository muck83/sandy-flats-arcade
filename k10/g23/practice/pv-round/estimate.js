/* Practice to 100, pv-round: Estimate by rounding (rnd-estimate). 0-39: add two numbers (two-digit to the nearest ten, three-digit to the nearest hundred) with both lines shown; 40-69: add or subtract, lines behind a button; 70-89: symbols only, halfway numbers allowed; 90-100: trips in riyals, library books, the Metro. Tags: estimate-unrounded (worked it out exactly), truncates (dropped digits), wrong-place (rounded to tens), slip. Whiteboard: two small lines, each number rolls to its hundred, then the round numbers are added.
   The questions live in the module kit (G23PvRound.fam.est) so the mixed review makes the same ones. */
(function () {
  var S = window.G23PvRound.skill('rnd-estimate', 'est');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
