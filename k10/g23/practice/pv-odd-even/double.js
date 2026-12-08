/* Practice to 100, pv-odd-even: Even numbers are doubles (poe-double). 0-39: 4 to 20 things in two equal rows, how many in
   each row? (12 = ? + ?); 40-69: 10 to 24 with the rows behind a button; 70-89: 12 to 40, symbols only; 90-100: stories
   (pairs of shoes, sharing dates equally, two seats in a bus row, two equal football teams, 20 to 60). Tags:
   counted-all (gave the whole number), not-equal (a near miss that would make two different rows), count-error.
   Whiteboard: dots in two equal rows, one row counted, 16 = 8 + 8.
   The questions live in the module kit (G23OddEven.fam.double) so the mixed review makes the same ones. */
(function () {
  var S = window.G23OddEven.skill('poe-double', 'double');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
