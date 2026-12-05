/* Practice to 100, me-temperature: Read a thermometer whose marks count by 1s or 2s (dial). 0-39: hops drawn up from the numbered mark below and the mark size written; 40-69: those behind a button; 70-89: the bare thermometer; 90-100: Riyadh contexts and numbers every 20. Tags: scale-reading, nearest-label, slip, count-error. Whiteboard: find each mark, count up from the number below, and critique a reader who counted every mark as 1.
   The questions live in the module kit (G23MeTemp.fam.read) so the mixed review makes the same ones. */
(function () {
  var S = window.G23MeTemp.skill('tmp-read', 'read');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
