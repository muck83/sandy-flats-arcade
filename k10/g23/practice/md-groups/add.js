/* Practice to 100, md-groups: Groups and adding (mdg-add). 0-39: which addition matches the plates in the picture (4 + 4 + 4 + 4; not 3 + 4,
   not 4 + 4 + 4); 40-69: the same in words, picture behind a button; 70-89: which is the same as 5 × 3 (3 + 3 + 3 + 3 + 3;
   not 5 + 3, not 5 + 5 + 5 + 5 + 5); 90-100: an addition back to a multiplication with its total (6 + 6 + 6 + 6 is
   4 × 6 = 24). Tags: times-as-plus, slip. Whiteboard: one n under every plate, joined with plus signs, then g × n.
   The questions live in the module kit (G23MdGroups.fam.add) so the mixed review can reuse them. */
(function () {
  var S = window.G23MdGroups.skill('mdg-add', 'add');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
