/* Practice to 100, fr-line: Which point is a/b? (frl-place). Three lettered points. 0-39: an unshaded strip above the line; 40-69: the strip behind a button; 70-89: the plain line; 90-100: a stop along a path or track. Tags: start-at-one, slip. Whiteboard: place a fraction by hopping from 0.
   The questions, tags, tips and whiteboard live in the module kit (G23FrLine.fam.place) so the mixed review can reuse them. */
(function () {
  var S = window.G23FrLine.skill('place', 'frl-place');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
