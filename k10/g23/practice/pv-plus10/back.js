/* Practice to 100, pv-plus10: Working backwards (pvp-back): ? + 10 = 600, ? − 100 = 245. 0-39: the arrow picture with the undo
   arrow; 40-69: behind a button; 70-89: symbols or words (472 is 10 more than which number?), with 9 or 0 tens sometimes;
   90-100: stories (the AISR library got 10 new books and now has 600). Tags: more-less (did the change instead of undoing
   it), nine-stuck, wrong-digit, slip, count-error. Whiteboard: the start box, the arrow, the undo arrow and a check. */
(function () {
  var S = window.G23PvPlus10.skill('pvp-back', 'back');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
