/* Practice to 100, pv-compare: Greater is further right. 0-39: two numbered dots on a line of one hundred, "Which is greater?", with "Greater is further right" shown; 40-69: dots A and B, "Which dot is 362?", hint behind a reveal button; 70-89: a zoomed line of ten (540 to 550), ones decide; 90-100: a line of two hundreds with lure pairs (92 and 145). Tags: line-left, first-digit, biggest-digit, slip. Whiteboard: both numbers marked, the arrow to the right, the answer.
   The questions live in the module kit (G23PvCompare.fam.line) so the mixed review makes the same ones. */
(function () {
  var S = window.G23PvCompare.skill('pvc-line', 'line');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
