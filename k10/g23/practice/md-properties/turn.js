/* Practice to 100, md-properties: Turn the array (mdp-turn). 0-39: you know 4 × 6 = 24, what is 6 × 4? with both arrays shown; 40-69: the arrays behind a button; 70-89: symbols only (6 × 4 = ? from 4 × 6 = 24, or 4 × 6 = 6 × ?); 90-100: a factor from 11 to 15, two courtyards or boxes to compare, which fact has the same answer. Tags: no-commute, adds, skip-count, slip, count-error. Whiteboard: an array and its turned copy side by side, the sum crossed out.
   The questions live in the module kit (G23MdProps.fam.turn) so the mixed review can reuse them. */
(function () {
  var S = window.G23MdProps.skill('mdp-turn', 'turn');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
