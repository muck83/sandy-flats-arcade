/* Practice to 100, pv-compare: Which blocks show more? 0-39: hundreds differ, with the key (flat 100, rod 10, cube 1) shown; 40-69: the same hundreds, the lesser picture has more pieces, key behind a reveal button; 70-89: a flat against many rods and cubes, no key; 90-100: unbundled pictures (13 rods) and pictures that show the same number. Tags: piece-count, not-traded, slip. Whiteboard: both sets drawn, each valued, then compared.
   The questions live in the module kit (G23PvCompare.fam.models) so the mixed review makes the same ones. */
(function () {
  var S = window.G23PvCompare.skill('pvc-models', 'models');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
