/* Practice to 100, me-length: Where does it end? (dial). Start + length on a ruler. 0-39: a number line with the jumps and the
   end hidden; 40-69: that line behind a button; 70-89: words only; 90-100 (gold): a rope on a long tape in metres, where it
   ends or where it starts. Tags: end-number (gave the length), count-ticks, add-for-diff (took away), slip, count-error.
   Whiteboard: a dot at the start, one hop per space, then the end.
   The questions live in the module kit (G23MeLength.fam.end) so the mixed review makes the same ones. */
(function () {
  var S = window.G23MeLength.skill('ml-end', 'end');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
