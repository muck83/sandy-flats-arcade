/* Practice to 100, as-many: Is it right? (a choice). 0-39: a child's total for three numbers is right, lost a new ten, or left out a number, with blocks shown; 40-69: blocks behind a reveal button; 70-89: symbols only, three or four numbers; 90-100 (gold): two children disagree, who is right (or neither). Tags: lose-ten and lose-addend (accepting that slip), count-error. Whiteboard: an incorrect total checked with sticks and dots.
   The questions live in the module kit (G23AsMany.fam.mistake) so the mixed review makes the same ones. */
(function () {
  var S = window.G23AsMany.skill('many-mistake', 'mistake');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
