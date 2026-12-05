/* Practice to 100, fr-unit: Name the fraction (fru-read). 0-39: a shape with a of b parts shaded and each part labelled 1/b; 40-69: the plain picture, its labels behind a button; 70-89: words only (8 equal parts, 3 have nuts), or the top or bottom number on a dial; 90-100: two people eat some parts, what fraction is left? Tags: shaded-unshaded, two-numbers, slip. Whiteboard: count all the parts, then the shaded ones, a/(b-a) crossed out.
   The questions live in the module kit (G23FrUnit.fam.read) so the mixed review can reuse them. */
(function () {
  var S = window.G23FrUnit.skill('fru-read', 'read');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
