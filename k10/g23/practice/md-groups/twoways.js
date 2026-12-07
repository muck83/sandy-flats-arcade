/* Practice to 100, md-groups: Two ways to count (mdg-twoways). 0-39: an array counted by rows, then which addition counts it by columns
   (3 + 3 + 3 + 3 + 3); 40-69: turn 4 rows of 6 on its side: 6 rows of 4 (picture behind a button); 70-89: 4 × 7 = 28, so
   what is 7 × 4? 90-100: two children disagree about 3 × 8 and 8 × 3, or plates of dates go into an array. Tags:
   times-as-plus, turn-changes (thinks turning changes the total), slip, count-error. Whiteboard: one array counted by
   rows (labels on the right) and by columns (labels underneath), both reaching the same total.
   The questions live in the module kit (G23MdGroups.fam.twoways) so the mixed review can reuse them. */
(function () {
  var S = window.G23MdGroups.skill('mdg-twoways', 'twoways');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
