/* Practice to 100, md-groups: What × means (mdg-times). 0-39: which multiplication shows the groups in the picture (4 × 3; not 4 + 3, not
   4 × 4); 40-69: which means 5 groups of 2 (5 × 2; not 5 + 2, not 52), picture behind a button; 70-89: what 6 × 3 means
   (6 groups of 3; not 6 and 3 more, not 6 groups of 6); 90-100: one child says 4 × 6 = 10, another 24: who is right, or
   what did the first child do? Tags: times-as-plus, joined-digits, slip, count-error. Whiteboard: the first number
   drawn as plates, the second as dots on each, counted, and g + n crossed out.
   The questions live in the module kit (G23MdGroups.fam.times) so the mixed review can reuse them. */
(function () {
  var S = window.G23MdGroups.skill('mdg-times', 'times');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
