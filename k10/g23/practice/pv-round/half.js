/* Practice to 100, pv-round: Find halfway (rnd-half). 0-39: the halfway number between two tens (or hundreds), with the line and its ten marks shown; 40-69: tens or hundreds, line behind a button; 70-89: symbols only; 90-100: 'To round 683 to the nearest hundred, what is the halfway number?' (find the two hundreds first). Tags: half-point (gave an end, or a number that is not the same distance from both), wrong-place (345 for 300 to 400, or 350 for 340 to 350). Whiteboard: ten jumps on the line, count five, put the flag.
   The questions live in the module kit (G23PvRound.fam.half) so the mixed review makes the same ones. */
(function () {
  var S = window.G23PvRound.skill('rnd-half', 'half');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
