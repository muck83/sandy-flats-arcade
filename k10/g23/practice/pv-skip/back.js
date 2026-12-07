/* Practice to 100, pv-skip: Count back (pvs-back). Count back by tens and fives.
   Level 1: back by tens from a multiple of ten, no hundred crossed (430, 420, 410, ?), red strip. Level 2: back by tens
   or fives from any number, strip behind a button. Level 3: back across a hundred (520, 510, 500, ? and 310, 305, 300, ?).
   Gold: back by tens, fives or hundreds, gaps anywhere.
   Tags: direction (counted on), cross-reset (590 after 500), jump-size, count-jumps, slip, count-error.
   Whiteboard: the jump back, breaking a hundred, the answer.
   The questions, tips and whiteboards live in the module kit (G23PvSkip.fam.back) so the mixed review makes the same ones. */
(function () {
  var S = window.G23PvSkip.skill('pvs-back', 'back');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
