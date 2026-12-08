/* Practice to 100, pv-odd-even: The ones digit decides (poe-ones). 0-39: a two-digit number (11 to 59) shown as base-ten
   blocks, odd or even?; 40-69: any two-digit number with the blocks behind 'Show the blocks'; 70-89: the number only,
   mostly with a tens digit of the other kind (36, 47) to catch judging by the tens; 90-100: three-digit numbers whose
   hundreds and tens digits mislead, 'Omar says 36 is odd because 3 is odd. Is Omar right?' and 'Which digit tells you
   if 347 is odd or even?'. Tags: tens-digit, big-round, count-error. Whiteboard: tens as sticks (every ten is 5 pairs)
   and the ones paired up; from level 3 it opens with a wrong claim to check.
   The questions live in the module kit (G23OddEven.fam.ones) so the mixed review makes the same ones. */
(function () {
  var S = window.G23OddEven.skill('poe-ones', 'ones');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
