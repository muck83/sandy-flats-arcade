/* Practice to 100, me-temperature: The temperature after a change (dial). 0-39: a number line with the jump and ? at the end; 40-69: behind a button; 70-89: words only; 90-100: Riyadh, and an unknown start (worked backwards). Tags: change-as-end, op-confusion, slip, count-error. Whiteboard: start, jump to the ten, then the rest; or working backwards.
   The questions live in the module kit (G23MeTemp.fam.after) so the mixed review makes the same ones. */
(function () {
  var S = window.G23MeTemp.skill('tmp-after', 'after');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
