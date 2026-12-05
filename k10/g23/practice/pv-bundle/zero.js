/* Practice to 100, pv-bundle: Zero holds a place (pvb-zero). 0-39: "What number is 4 hundreds and 7 ones?" (or 7 tens)
   on the dial; 40-79: the same, or the choice 47, 407 or 470; 80-100: number words ("Write six hundred five as a
   number", "Which number is three hundred forty?"), the places out of order (7 ones and 4 hundreds) and the choice.
   Tags: zero-place (47 or 470 for 407), digit-value (ones written first), count-error. Whiteboard: the blocks with an
   empty place marked "none", the 0 written to hold it. */
(function () {
  var S = window.G23PvBundle.skill('pvb-zero', 'zero');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
