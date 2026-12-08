/* Practice to 100, pv-compare: Choose >, < or =. 0-39: blocks with their numbers above the box; 40-69: the box, with the chart behind a reveal button; 70-89: the box only, with ones, lures, equal pairs and two-digit numbers; 90-100: "Which is true?" sentences, or lure pairs in the box. Tags: symbol, slip. Whiteboard: find the greater number in a chart, open the sign toward it, read it aloud (a reversed sign to critique from level 3).
   The questions live in the module kit (G23PvCompare.fam.sign) so the mixed review makes the same ones. */
(function () {
  var S = window.G23PvCompare.skill('pvc-sign', 'sign');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
