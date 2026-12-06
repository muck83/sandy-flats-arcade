/* Practice to 100, me-temperature: How many degrees warmer or colder? (dial). 0-39: two thermometers captioned with their temperatures and a count-up strip (18 ➜ 20 ➜ 30 ➜ 31); 40-69: the strip behind a button; 70-89: words only; 90-100: read two uncaptioned thermometers by 2s, then find the change. Tags: change-as-end, op-confusion, scale-reading (gold), slip, count-error. Whiteboard: hops on a number line to the next ten and on, add the jumps, not the end temperature.
   The questions live in the module kit (G23MeTemp.fam.change) so the mixed review makes the same ones. */
(function () {
  var S = window.G23MeTemp.skill('tmp-change', 'change');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
