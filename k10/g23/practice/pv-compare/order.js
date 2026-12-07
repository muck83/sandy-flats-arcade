/* Practice to 100, pv-compare: Order three numbers. 0-39: three different hundreds, chart shown; 40-69: two share their hundreds, chart behind a reveal button; 70-89: cards only, with first-digit or biggest-digit lures; 90-100: greatest to least, or a story (museums, books, simit, cans) from fewest to most. Tags: first-digit, biggest-digit, reversed, slip. Whiteboard: a chart, least ringed, greatest ringed, the order written.
   The questions live in the module kit (G23PvCompare.fam.order) so the mixed review makes the same ones. */
(function () {
  var S = window.G23PvCompare.skill('pvc-order', 'order');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
