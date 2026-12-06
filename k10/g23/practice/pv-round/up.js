/* Practice to 100, pv-round: Exactly halfway (rnd-up). Numbers exactly halfway (345, 650) mixed with numbers just below or above (344, 351, 360) so the rule is used, not guessed. 0-39: tens with the line; 40-69: tens or hundreds, line behind a button; 70-89: symbols only; 90-100: in contexts. Tags: halfway (rounded a halfway number down), ones-digit, truncates, wrong-place. Whiteboard: a halfway number rolls up, then the number just below the flag rolls down.
   The questions live in the module kit (G23PvRound.fam.up) so the mixed review makes the same ones. */
(function () {
  var S = window.G23PvRound.skill('rnd-up', 'up');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
