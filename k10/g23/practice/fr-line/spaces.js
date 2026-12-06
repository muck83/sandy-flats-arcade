/* Practice to 100, fr-line: Count the spaces (frl-spaces). What is each space, how many spaces, what are they called? 0-39: a strip above the line shows the parts; 40-69: the strip behind a button; 70-89: the plain line, no tinted spaces; 90-100: tick marks in words, a line to 2. Tags: ticks-not-spaces, slip. Whiteboard: count the marks, then the spaces, and name the unit fraction.
   The questions, tags, tips and whiteboard live in the module kit (G23FrLine.fam.spaces) so the mixed review can reuse them. */
(function () {
  var S = window.G23FrLine.skill('spaces', 'frl-spaces');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
