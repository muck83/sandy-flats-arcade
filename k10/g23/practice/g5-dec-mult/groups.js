/* Practice to 100, g5-dec-mult: A whole number times a decimal (step 2). 0-29: 2 to 4 groups of tenths, shown on the mat;
   30-59: groups of hundredths (4 × 0.35); 60-84: up to 9 groups of tenths or hundredths, symbols only; 85-100: choices
   against place errors (3 × 0.4: 1.2, 0.12 or 12).
   Tags: place-error, slip.
   Whiteboard: the groups drawn as pieces, put together (3 × 4 tenths = 12 tenths), traded, then the product beside the
   estimate; a place-error answer to critique from 30. */
(function () {
  var K = window.G23G5DM, S = K.SK.groups;
  G23Practice.register({ id: 'g5dm-groups', make: S.make, board: S.board, audit: S.audit, boardAudit: K.boardAudit });
})();
