/* Practice to 100, fr-line: One fraction, two ways (frl-twoways). A shaded strip and a point on the line: which point matches the strip, or which strip matches the point? 0-39: the strip lined up above the line; 40-69: apart, with a button to line them up; 70-89: apart; 90-100: date cakes, ribbons and kite tails, eighths. Tags: start-at-one, ticks-not-spaces, slip. Whiteboard: shade a strip, draw the line under it, hop to the end of the shading.
   The questions, tags, tips and whiteboard live in the module kit (G23FrLine.fam.twoways) so the mixed review can reuse them. */
(function () {
  var S = window.G23FrLine.skill('twoways', 'frl-twoways');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
