/* Practice to 100, fr-compare: Same top number (frc-num). 0-39: 2/3 ? 2/6 with >, < or =, the two strips drawn; 40-69: the strips behind a button;
   70-89: symbols only, denominators to 12; 90-100: which statement is true, or which number makes 2/5 > 2/? true.
   Tags: bigger-denominator, top-only. Whiteboard: the same number of parts but different sizes, "6 is more than 3" critiqued.
   The questions live in the module kit (G23FrCompare.fam.num) so the mixed review can reuse them. */
(function () {
  var S = window.G23FrCompare.skill('frc-num', 'num');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
