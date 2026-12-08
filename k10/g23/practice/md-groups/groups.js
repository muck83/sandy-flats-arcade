/* Practice to 100, md-groups: How many in all? (mdg-groups). 0-39: plates in a picture (2-5 plates, 2-6 on each); 40-69: the same in
   words with the picture behind a button (up to 6 × 6); 70-89: "7 groups of 8. How many in all?" (up to 9 × 9);
   90-100: stories (library shelves, a bus in Riyadh, a market in Jeddah). Tags: times-as-plus (g + n), counts-all (a
   small miscount from counting one by one), slip (one group too many or too few), count-error. Whiteboard: plates drawn,
   counted by the group size, the adding mistake crossed out, then g × n.
   The questions live in the module kit (G23MdGroups.fam.groups) so the mixed review can reuse them. */
(function () {
  var S = window.G23MdGroups.skill('mdg-groups', 'groups');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
