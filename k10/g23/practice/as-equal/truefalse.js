/* Practice to 100, as-equal: True or false?. 0-39: within 20, the balance with each side drawn as a bar is shown (13 = 8 + 5, 8 + 5 = 9 + 4, and 8 + 5 = 13 + 2, where the answer comes next); 40-69: within 100 with take-away sides, the balance behind a button; 70-89: symbols only, + on one side and − on the other; gold: within 1,000 (452 − 127 = 335, the smaller-from-larger slip; 248 + 135 = 250 + 133). Tags: op-left, answer-next, smaller-from-larger, near-miss, count-error. Whiteboard: draw each side as a bar, work out each side, then compare.
   The question maker, whiteboard and audit are the kit's (G23Equal.fam.tf). */
(function () {
  var K = window.G23Equal, F = K.fam.tf;
  function make(score, R, recent) { return K.fresh(function (R) { return F.make(K.lev(score), R); }, R, recent || []); }
  G23Practice.register({ id: 'eq-truefalse', make: make, board: F.board, audit: F.audit, boardAudit: K.boardAudit });
})();
