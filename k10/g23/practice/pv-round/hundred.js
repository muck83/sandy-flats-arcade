/* Practice to 100, pv-round: Round to the nearest hundred (rnd-hundred). Numbers chosen to catch the lesson's mistakes: ones digit 5 or more with few tens (347), many tens (468). 0-39: the line from one hundred to the next with the flag shown; 40-69: line behind a button; 70-89: symbols only, now with 650-type halfway numbers; 90-100: contexts and two-digit numbers (73 → 100). Tags: ones-digit, truncates, wrong-place, halfway, not-benchmark. Whiteboard: the vertical line and the roll, then (from 40) a friend's mistake to critique (Omar: 347 → 400 because 7 is big).
   The questions live in the module kit (G23PvRound.fam.hundred) so the mixed review makes the same ones. */
(function () {
  var S = window.G23PvRound.skill('rnd-hundred', 'hundred');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
