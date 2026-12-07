/* Practice to 100, fr-line: Cut the line (frl-cut). Picture choices: which line is cut into fourths, or so each space is 1/4? 0-39: a strip of equal parts shown; 40-69: the strip behind a button; 70-89: no model, lines to 2 and lines with a point; 90-100: which line shows 3/4? Tags: ticks-not-spaces, start-at-one, slip. Whiteboard: make the cuts, count the spaces, place the point.
   The questions, tags, tips and whiteboard live in the module kit (G23FrLine.fam.cut) so the mixed review can reuse them. */
(function () {
  var S = window.G23FrLine.skill('cut', 'frl-cut');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
