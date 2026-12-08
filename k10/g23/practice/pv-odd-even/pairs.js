/* Practice to 100, pv-odd-even: Pairs and leftovers (poe-pairs). 0-39: things in two rows, each pair a shaded column, odd or even?
   (4 to 14); 40-69: a scattered pile (7 to 18) with a 'Show me pairs' button that puts them in two rows; 70-89: a pile
   only (9 to 20), odd or even, or 'How many are left with no partner?' (0, 1 or 2); 90-100: stories with no picture
   (shoes at the classroom door, a trip to Diriyah, AISR International Day, 11 to 39). Tags: pair-count (pictures and
   the 0/1/2 question), and from the number in stories tens-digit, big-round, count-error. Whiteboard: dots drawn in two
   rows, each pair ringed, the one with no partner in orange, then odd or even.
   The questions live in the module kit (G23OddEven.fam.pairs) so the mixed review makes the same ones. */
(function () {
  var S = window.G23OddEven.skill('poe-pairs', 'pairs');
  G23Practice.register({ id: S.id, make: S.make, board: S.board, audit: S.audit, boardAudit: S.boardAudit });
})();
