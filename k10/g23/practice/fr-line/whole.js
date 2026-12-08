/* Practice to 100, fr-line: Whole numbers are fractions (frl-whole). 0-39 and 40-69: point A at 1 or 2, which fraction names it (model shown, then behind a button); 70-89: 1 = ?/4, 2 = ?/3 and which fraction is 1; 90-100: which is NOT 1, and 3 as halves or thirds. Tags: whole-not-fraction, only-below-one, ticks-not-spaces, start-at-one, slip. Whiteboard: hop to 1 (and on to 2) and name it.
   The questions, tags, tips and whiteboard live in the module kit (G23FrLine.fam.whole) so the mixed review can reuse them. */
(function () {
  var S = window.G23FrLine.skill('whole', 'frl-whole');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
