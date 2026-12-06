/* Practice to 100, pv-plus10: 10 more (pvp-more10). 0-39: still blocks of the number with a '+ 1 rod' chip; 40-69: the blocks behind
   a 'Show the blocks' button; 70-89: symbols only (463 + 10 = ?) or words (10 more than 463); 90-100: stories (Riyadh water
   shop, AISR library, Tokyo train ...). The tens digit is never 9 here (that is pvp-full). Tags: wrong-digit (464 or 563),
   more-less (453), slip, count-error. Whiteboard: blocks drawn, one stick added, the tens digit crossed and rewritten; from
   70 it opens with a classmate's wrong answer to check. */
(function () {
  var S = window.G23PvPlus10.skill('pvp-more10', 'more10');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
