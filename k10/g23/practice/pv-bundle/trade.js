/* Practice to 100, pv-bundle: Same number, new way (pvb-trade). 0-39: break a hundred ("346 = 2 hundreds, ? tens,
   6 ones" -> 14) or a ten ("346 = 3 hundreds, 3 tens, ? ones" -> 16), no zeros; 40-79: also the missing hundreds
   ("? hundreds, 14 tens, 6 ones" -> 2), zeros allowed; 80-100: all of these, "346 = ? tens, 6 ones" (34) and the choice
   "Which is the same as 346?". Tags: conservation (kept the old count, so the number changed), decompose (a hundred
   counted as 1 ten, or a ten as 1 one), count-error. Whiteboard: the number drawn, a hundred (or ten) crossed out and
   replaced by ten sticks (or dots) that are circled, the new counts written. */
(function () {
  var S = window.G23PvBundle.skill('pvb-trade', 'trade');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
