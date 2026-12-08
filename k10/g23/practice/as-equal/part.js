/* Practice to 100, as-equal: Find the missing part. 0-39: tens within 1,000 with no breaking (240 + ? = 680), part-whole bar shown; 40-69: three-digit numbers with no breaking, also 768 − ? = 325, bar behind a button; 70-89: symbols only, breaking a ten or hundred (245 + ? = 600, 800 = 365 + ?); gold: across a zero (603 − ? = 248, 248 = 603 − ?). Tags: combine-given, smaller-from-larger, slip, count-error. Whiteboard: name the whole, draw the part-whole bar, subtract, check.
   The question maker, whiteboard and audit are the kit's (G23Equal.fam.part). */
(function () {
  var K = window.G23Equal, F = K.fam.part;
  function make(score, R, recent) { return K.fresh(function (R) { return F.make(K.lev(score), R); }, R, recent || []); }
  G23Practice.register({ id: 'eq-part', make: make, board: F.board, audit: F.audit, boardAudit: K.boardAudit });
})();
