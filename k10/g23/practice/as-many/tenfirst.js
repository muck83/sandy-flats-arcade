/* Practice to 100, as-many: Friendly ten first. 0-39: add a list with one friendly pair (17 + 25 + 3), the pair ringed; 40-69: the ring behind a reveal button; 70-89: symbols only; 90-100 (gold): four numbers with two friendly pairs (23 + 18 + 7 + 12) and bigger totals. Tags: lose-ten, lose-addend, slip, count-error. Whiteboard: the arcs, the friendly tens, then the rest.
   The questions live in the module kit (G23AsMany.fam.tenfirst) so the mixed review makes the same ones. */
(function () {
  var S = window.G23AsMany.skill('many-tenfirst', 'tenfirst');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
