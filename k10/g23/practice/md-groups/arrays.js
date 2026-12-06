/* Practice to 100, md-groups: Read an array (mdg-arrays). The array is the question, so the help fades instead: 0-39: every row labelled
   "5 in a row" (2-5 rows, 2-7 in a row); 40-69: plain array, the row labels behind a button; 70-89: plain array up to
   7 × 9; 90-100: palm trees, chairs or tiles counted by columns, up to 9 × 9. Tags: times-as-plus, counts-all, slip,
   count-error. Whiteboard: an array of dots, the first row ringed, counted row by row, counting by ones crossed out.
   The questions live in the module kit (G23MdGroups.fam.arrays) so the mixed review can reuse them. */
(function () {
  var S = window.G23MdGroups.skill('mdg-arrays', 'arrays');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
