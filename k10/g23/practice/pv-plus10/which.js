/* Practice to 100, pv-plus10: Which digit changes? (pvp-which), choices. 0-39: blocks shown with the change; 40-69: behind a
   button; 70-89: symbols only (463 + 10: which digit changes?); 90-100: full cases (395 + 10: which digits change? the tens
   and the hundreds) or 'who is right?' with a classmate's wrong answer. Tags: wrong-digit, nine-stuck, count-error.
   Whiteboard: the blocks example, critiquing a wrong answer from 70. */
(function () {
  var S = window.G23PvPlus10.skill('pvp-which', 'which');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
