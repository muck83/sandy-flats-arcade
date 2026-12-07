/* Practice to 100, pv-plus10: Neighbours (pvp-around): the grid of 10 and 100 more and less around a number, one box asked.
   0-39: the other neighbours are filled in; 40-69: only the middle, with a button that fills in the others; 70-89: only
   the middle and the asked box (9 and 0 tens allowed); 90-100: the middle is missing and one neighbour is given. Tags:
   wrong-digit, more-less, nine-stuck, slip, count-error. Whiteboard: the grid filled in, tens across and hundreds up and down. */
(function () {
  var S = window.G23PvPlus10.skill('pvp-around', 'around');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
