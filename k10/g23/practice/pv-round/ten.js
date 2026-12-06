/* Practice to 100, pv-round: Round to the nearest ten (rnd-ten). 0-39: two- and three-digit numbers, the line with its halfway flag and the number shown; 40-69: three-digit numbers, line behind a button; 70-89: symbols only, now with halfway numbers and numbers next to a hundred (396 → 400); 90-100: Riyadh temperatures, the Metro, riyals and books. Tags: truncates, halfway, wrong-place, not-benchmark. Whiteboard: the vertical line, the flag, the number and the roll to the nearer ten.
   The questions live in the module kit (G23PvRound.fam.ten) so the mixed review makes the same ones. */
(function () {
  var S = window.G23PvRound.skill('rnd-ten', 'ten');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
