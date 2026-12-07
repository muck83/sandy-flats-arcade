/* Practice to 100, as-models1000: Tens and hundreds in the right place (asm-place). 0-39: 325 + 40 with the blocks shown; 40-69: add hundreds, take away tens or hundreds, blocks behind a button; 70-89: symbols only, crossing a hundred (247 + 60, 412 − 30); 90-100: "30 more than 584" and missing numbers (618 + ? = 648). Tags: mix-places (725 for 325 + 40), forgot-regroup, smaller-from-larger, slip, count-error. Whiteboard: the tens or hundreds drawn in orange in their own place, with the wrong-place answer to critique.
   The questions live in the module kit (G23AsModels.fam.place) so the mixed review makes the same ones. */
(function () {
  var S = window.G23AsModels.skill('asm-place', 'place');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit, lineMax: S.lineMax, jumps: S.jumps });
})();
