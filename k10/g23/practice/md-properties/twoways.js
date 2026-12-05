/* Practice to 100, md-properties: Two ways, one answer (mdp-twoways). 0-39: double 3 × 8 to find 6 × 8, both halves shown; 40-69: the halves behind a button; 70-89: which is another way (a double or a cut) against a lost row, a sum and a half; 90-100: who is right (both ways work) or which way does NOT give it. Tags: break-apart, adds, skip-count, slip, count-error. Whiteboard: the array cut across the middle, each half named, doubled.
   The questions live in the module kit (G23MdProps.fam.twoways) so the mixed review can reuse them. */
(function () {
  var S = window.G23MdProps.skill('mdp-twoways', 'twoways');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
