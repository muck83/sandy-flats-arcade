/* Practice to 100, as-equal: When the start is missing. 0-39: tens within 1,000 (? + 240 = 680, ? − 130 = 210), part-whole bar shown; 40-69: three-digit numbers, no regrouping, bar behind a button; 70-89: symbols only, with regrouping (? + 245 = 600); gold: flipped (600 = ? + 245) and across a zero. Tags: start-unknown (the two given numbers combined), smaller-from-larger, slip, count-error. Whiteboard: is the box more or less than the number on its own? Why combining is wrong, then solve.
   The question maker, whiteboard and audit are the kit's (G23Equal.fam.start). */
(function () {
  var K = window.G23Equal, F = K.fam.start;
  function make(score, R, recent) { return K.fresh(function (R) { return F.make(K.lev(score), R); }, R, recent || []); }
  G23Practice.register({ id: 'eq-start', make: make, board: F.board, audit: F.audit, boardAudit: K.boardAudit });
})();
