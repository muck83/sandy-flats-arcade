/* Practice to 100, pv-odd-even: Find the odd (or even) number (poe-find). 0-39: three numbers to 20 with the number chart
   (even numbers shaded) shown; 40-69: numbers 11 to 50, the chart behind a button; 70-89: two-digit numbers, one wrong
   choice always has a tens digit of the wanted kind; 90-100: four three-digit numbers. Tags: tens-digit (picked a
   number by its tens digit), big-round (picked a big or 5-ending odd number as even), count-error. After a miss the
   chart or the numbers with their ones digits boxed come back. Whiteboard: three numbers, ones digits ringed and named.
   The questions live in the module kit (G23OddEven.fam.find) so the mixed review makes the same ones. */
(function () {
  var S = window.G23OddEven.skill('poe-find', 'find');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
