/* Practice to 100, pv-compare: Which is greater? 0-39: hundreds differ, chart shown; 40-69: tens decide (or a hundreds lure), chart behind a reveal button; 70-89: cards only, ones, lures, a two-digit number against a three-digit one, sometimes equal; 90-100: "Who is right?" critiques and "Which is less?". Tags: first-digit, biggest-digit, not-equal, slip. Whiteboard: a chart compared place by place (a mistake to critique in gold).
   The questions live in the module kit (G23PvCompare.fam.greater) so the mixed review makes the same ones. */
(function () {
  var S = window.G23PvCompare.skill('pvc-greater', 'greater');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
