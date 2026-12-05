/* Practice to 100, pv-odd-even: Double or not? (poe-isdouble). 0-39: which shows 14 as a double (7 + 7, 6 + 8, 10 + 4),
   the two equal rows shown; 40-69: the same with the rows behind a button; 70-89: symbols only, plus 'Is 6 + 8 a
   double?'; 90-100: 'Which number can be shown as a double?' (one even, two odd) and two children's claims to judge.
   Tags: not-equal (accepted two different numbers as a double), pair-count (chose an odd number), count-error (said
   a real double is not one). Whiteboard: a wrong example to critique, 7 + 9 drawn as rows that do not match, then fixed
   to 8 + 8.
   The questions live in the module kit (G23OddEven.fam.isdouble) so the mixed review makes the same ones. */
(function () {
  var S = window.G23OddEven.skill('poe-isdouble', 'isdouble');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
