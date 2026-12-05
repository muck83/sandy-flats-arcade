/* Practice to 100, md-properties: Times 1 (mdp-one). 0-39: plates with 1 on each, what is 6 × 1?; 40-69: the plates behind a button; 70-89: symbols, 1 first or second; 90-100: big numbers (1 × 58). Tags: adds, zero-one, slip, count-error. Whiteboard: one date on each plate counted 1, 2, 3, n + 1 crossed out.
   The questions live in the module kit (G23MdProps.fam.one) so the mixed review can reuse them. */
(function () {
  var S = window.G23MdProps.skill('mdp-one', 'one');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
