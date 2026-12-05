/* Practice to 100, me-time: Count by fives. 0-39: the long hand on a number, with a fives row (one +5 chip for each number passed); 40-69: the fives row behind a reveal button; 70-89: words only; 90-100 (gold): a bare clock at the 6 to the 11 in a library context, or the reverse (it is 4:35: which number does the long hand point at?). Dial answers.
   Tags: minute-number (the 7 read as 7 minutes; or 35 given for the number), hands-swap, slip. Whiteboard: a child who says 7 minutes, then the minute numbers counted in fives round the clock.
   The questions live in the module kit (G23MeTime.fam.fives) so the mixed review makes the same ones. */
(function () {
  var S = window.G23MeTime.skill('tm-fives', 'fives');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
