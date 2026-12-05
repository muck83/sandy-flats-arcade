/* Practice to 100, fr-unit: Bigger or smaller part (fru-size). 0-39: which is bigger, 1/3 or 1/6 of the same cake? with labelled strips shown; 40-69: bigger or smaller, the strips behind a button; 70-89: 1/6 ? 1/3 (> < =) or the smallest of three; 90-100: whose slices are bigger, order three unit fractions, biggest of three in a story. Tags: bigger-denom, slip. Whiteboard: the same cake cut two ways, one part shaded in each, 1/8 > 1/4 crossed out.
   The questions live in the module kit (G23FrUnit.fam.size) so the mixed review can reuse them. */
(function () {
  var S = window.G23FrUnit.skill('fru-size', 'size');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
