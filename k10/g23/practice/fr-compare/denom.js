/* Practice to 100, fr-compare: Same bottom number (frc-denom). 0-39: 3/8 ? 5/8 with >, < or =, the two strips drawn; 40-69: the strips behind a button;
   70-89: symbols only, denominators to 12; 90-100: which statement is true, or which number makes 3/8 < ?/8 true.
   Tags: reverse-rule, bottom-only. Whiteboard: same-size parts counted, the shading compared, "bigger number, smaller part"
   critiqued.
   The questions live in the module kit (G23FrCompare.fam.den) so the mixed review can reuse them. */
(function () {
  var S = window.G23FrCompare.skill('frc-denom', 'den');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
