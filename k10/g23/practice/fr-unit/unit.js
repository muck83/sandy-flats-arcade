/* Practice to 100, fr-unit: One equal part (fru-unit). 0-39: a shape cut into 3, 4 or 6 equal parts with one shaded, what fraction?; 40-69: words (a roti cut into 8 equal parts, what is one part?) with the picture behind a button; 70-89: words only, or each part is 1/6, how many parts? (dial); 90-100: friends share a pizza, how many 1/8 make a whole? Tags: shaded-unshaded, two-numbers, slip. Whiteboard: count all the equal parts (the bottom), shade one (the top), 1/(b-1) crossed out.
   The questions live in the module kit (G23FrUnit.fam.unit) so the mixed review can reuse them. */
(function () {
  var S = window.G23FrUnit.skill('fru-unit', 'unit');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
