/* Practice to 100, pv-bundle: Tens in hundreds (pvb-tens). 0-39: "How many tens make 300?" (hundreds only, 100 to 900);
   40-79: "How many tens are in 340?" (mostly not whole hundreds); 80-100: those, "What number is 25 tens?" (250) and
   packing stories (10 dates in a box: how many boxes for 450 dates?). Tags: decompose (3 for 300: a hundred read as one
   ten), digit-value (only the tens digit 4 for 340, or 25 for 25 tens), count-error. Whiteboard: each hundred-square gets
   "10" written on it and the tens are added; for "25 tens" groups of ten sticks are circled and made into hundreds. */
(function () {
  var S = window.G23PvBundle.skill('pvb-tens', 'tens');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
