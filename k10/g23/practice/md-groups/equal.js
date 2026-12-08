/* Practice to 100, md-groups: Equal groups or not? (mdg-equal). 0-39: plates in a picture, equal or not (yes / no, or "yes: there are 3 plates");
   40-69: the plates as numbers (4, 4, 3), the picture behind a button; 70-89: which plates show 3 equal groups of 5 (one
   list unequal with the same total, one with a plate too many or too few); 90-100: fix the plates (move 1 from the 6 to
   the 4) or judge a claim ("5, 3 and 4 show 3 × 4"). Tags: unequal-groups, slip, count-error. Whiteboard: three plates
   counted, found unequal, one counter moved, then 3 × n.
   The questions live in the module kit (G23MdGroups.fam.equal) so the mixed review can reuse them. */
(function () {
  var S = window.G23MdGroups.skill('mdg-equal', 'equal');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
