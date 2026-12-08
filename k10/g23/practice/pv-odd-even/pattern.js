/* Practice to 100, pv-odd-even: Counting in twos (poe-pattern). 0-39: 14, 16, 18, ? with the number chart to 30 shown;
   40-69: numbers to 50 with the chart behind a button; 70-89: two-digit patterns, next or a missing middle number;
   90-100: counting back in twos and patterns that cross a hundred (196, 198, 200, ?). Tags: count-ones (counted on by 1,
   so the pattern changed from odd to even), wrong-way (counted up when it goes down), slip (a tens slip), count-error.
   Whiteboard: a number line with hops of 2 skipping the other kind of number.
   The questions live in the module kit (G23OddEven.fam.pattern) so the mixed review makes the same ones. */
(function () {
  var S = window.G23OddEven.skill('poe-pattern', 'pattern');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
