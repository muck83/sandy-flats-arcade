/* Practice to 100, pv-odd-even: A double and one more (poe-oddmore). 0-39: 5 to 19 things in pairs with one left over,
   15 = ? + ? + 1; 40-69: 9 to 25 with the pairs behind a button; 70-89: 11 to 39, symbols only; 90-100: 'Which shows 27
   as a double and one more?' and stories asking how many pairs can be made. Tags: pair-count (put the one with no
   partner into the rows: 8 for 15), counted-all, count-error. Whiteboard: dots in two rows, the one with no partner is
   the + 1, the rest two equal rows.
   The questions live in the module kit (G23OddEven.fam.oddmore) so the mixed review makes the same ones. */
(function () {
  var S = window.G23OddEven.skill('poe-oddmore', 'oddmore');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
