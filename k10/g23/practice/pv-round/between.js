/* Practice to 100, pv-round: Which two tens or hundreds? (rnd-between). 0-39: which two tens a number is between, with the line counting by tens shown; 40-69: the same with the line behind a button; 70-89: tens or hundreds, symbols only; 90-100: a zero in the tens or a number next to a hundred (403, 296), in a context. Tags: wrong-place (picked the hundreds for tens, or the tens for hundreds), not-benchmark (picked a pair that is not the tens next to it). Whiteboard: count by tens up a vertical line, place the number, ring the two tens.
   The questions live in the module kit (G23PvRound.fam.between) so the mixed review makes the same ones. */
(function () {
  var S = window.G23PvRound.skill('rnd-between', 'between');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
