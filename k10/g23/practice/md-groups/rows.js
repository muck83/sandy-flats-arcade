/* Practice to 100, md-groups: Rows and columns (mdg-rows). 0-39: how many rows, or how many in each row (a key: rows across, columns down);
   40-69: the same with the key behind a button; 70-89: which array shows 3 rows of 5 (small arrays as choices: the
   turned 5 rows of 3 is the trap); 90-100: "tiles in 4 rows and 6 columns": which array? Tags: rows-cols (rows and
   columns swapped), count-error. Whiteboard: a row ringed across, the rows counted down the side, the turned array
   crossed out.
   The questions live in the module kit (G23MdGroups.fam.rows) so the mixed review can reuse them. */
(function () {
  var S = window.G23MdGroups.skill('mdg-rows', 'rows');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
