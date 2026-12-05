/* Practice to 100, fr-unit: Copies of a unit fraction (fru-build). 0-39: which is the same as 3/4? (1/4 + 1/4 + 1/4) with the labelled strip shown; 40-69: the strip behind a button; 70-89: 1/8 + 1/8 + 1/8 = ? (choice) or how many 1/6 make 5/6? (dial); 90-100: children eat slices of a pizza, how many more sixths to make 5/6? Tags: two-numbers, slip. Whiteboard: cut b equal parts, shade a one at a time, write the sum, a + b crossed out.
   The questions live in the module kit (G23FrUnit.fam.build) so the mixed review can reuse them. */
(function () {
  var S = window.G23FrUnit.skill('fru-build', 'build');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
