/* Practice to 100, md-groups: Arrays in new places (mdg-apply). 0-39: a chocolate bar (or stamps, or ka'ak) with some pieces eaten,
   the eaten ones outlined; 40-69: only the top row and left column left, the outlines behind a button; 70-89: in words
   (5 rows, 8 in the top row); 90-100: which photo line-up uses every child (24: 4 rows of 6; not 4 rows of 7, not
   rows of 7, 6, 6, 5). Tags: counts-all (counted only what is left), times-as-plus, unequal-groups, slip, count-error.
   Whiteboard: the bar's edges, the left-over count crossed out, the missing pieces drawn, then r × c.
   The questions live in the module kit (G23MdGroups.fam.apply) so the mixed review can reuse them. */
(function () {
  var S = window.G23MdGroups.skill('mdg-apply', 'apply');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
