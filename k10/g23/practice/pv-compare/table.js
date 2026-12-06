/* Practice to 100, pv-compare: Most and fewest in a table. 0-39: four different hundreds, the table split into place columns; 40-69: two share the top hundreds, place columns behind a reveal button; 70-89: plain table with a two-digit and a 199-style lure; 90-100: also "second most". Tags: first-digit, biggest-digit, too-far, slip. Whiteboard: the values in a chart, hundreds ringed, the order and the answer.
   The questions live in the module kit (G23PvCompare.fam.table) so the mixed review makes the same ones. */
(function () {
  var S = window.G23PvCompare.skill('pvc-table', 'table');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
