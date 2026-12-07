/* Practice to 100, as-many: Add three numbers. 0-39: three two-digit numbers whose ones make a new ten, each shown as blocks; 40-69: blocks behind a reveal button; 70-89: symbols only, ones up to 26; 90-100 (gold): totals past 100 and reading-week, date farm, Sports Day and bakery stories. No friendly pair, so the blocks do the work. Tags: the lesson's lose-ten, lose-addend, slip, count-error. Whiteboard: tens as sticks, ones as dots, the trade, the total.
   The questions live in the module kit (G23AsMany.fam.three) so the mixed review makes the same ones. */
(function () {
  var S = window.G23AsMany.skill('many-three', 'three');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
