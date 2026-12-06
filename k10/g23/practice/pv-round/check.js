/* Practice to 100, pv-round: Is it reasonable? (rnd-check). A friend's answer to judge with an estimate: reasonable, too big or too small (wrong answers are off by a hundred or two, like a missed trade). 0-39: both lines shown; 40-69: lines behind a button; 70-89: symbols only; 90-100: the same, or 'Is there enough?' (trip money, chairs, seats, pages). Tag: estimate-off. Whiteboard: estimate, then compare (a wrong answer to find when the question's answer is wrong).
   The questions live in the module kit (G23PvRound.fam.check) so the mixed review makes the same ones. */
(function () {
  var S = window.G23PvRound.skill('rnd-check', 'check');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
