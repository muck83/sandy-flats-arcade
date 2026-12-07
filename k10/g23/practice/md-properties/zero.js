/* Practice to 100, md-properties: Times 0 (mdp-zero). 0-39: empty plates shown, what is 5 × 0?; 40-69: the plates behind a button; 70-89: symbols, 0 first or second; 90-100: big numbers (347 × 0) on a three-place dial. Tags: zero-one, count-error. Whiteboard: empty plates with a 0 under each, 5 × 0 = 5 crossed out.
   The questions live in the module kit (G23MdProps.fam.zero) so the mixed review can reuse them. */
(function () {
  var S = window.G23MdProps.skill('mdp-zero', 'zero');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
