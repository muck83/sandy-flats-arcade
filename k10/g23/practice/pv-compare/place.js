/* Practice to 100, pv-compare: Which place decides? 0-39: the hundreds or the tens decide, chart shown; 40-69: any place, chart behind a reveal button; 70-89: number cards only, with lures (the smaller number has the bigger digits further right); 90-100: "Which is right?" statements such as "563 > 536: the tens decide". Tags: same-place, skip-place, biggest-digit, slip. Whiteboard: a chart, equal places ringed, the deciding place ringed.
   The questions live in the module kit (G23PvCompare.fam.place) so the mixed review makes the same ones. */
(function () {
  var S = window.G23PvCompare.skill('pvc-place', 'place');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
