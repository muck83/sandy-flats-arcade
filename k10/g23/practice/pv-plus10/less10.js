/* Practice to 100, pv-plus10: 10 less (pvp-less10). Levels as in pvp-more10, with a '− 1 rod' chip; the tens digit is never 0
   here. Tags: wrong-digit (462 or 363), more-less (473), slip, count-error. Whiteboard: blocks drawn, one stick crossed out,
   the tens digit rewritten; from 70 it checks a classmate's wrong answer. */
(function () {
  var S = window.G23PvPlus10.skill('pvp-less10', 'less10');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
