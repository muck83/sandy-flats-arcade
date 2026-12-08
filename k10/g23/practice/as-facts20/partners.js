/* Practice to 100, as-facts20: Partners of ten. 0-39: a ten-frame shows the counters (how many more make 10?); 40-69: the ten-frame sits behind a button (7 + ? = 10); 70-89: symbols only (? + 3 = 10, 10 − 4); gold: partners of 20 (13 + ? = 20) and contexts (a box of 10 dates). Tags: no-strategy, fact-family, count-error. Whiteboard: fill the empty spaces of a ten-frame and count them.
   The question maker, whiteboard and audit are the kit's (G23Facts20.fam.partners). */
(function () {
  var K = window.G23Facts20, F = K.fam.partners;
  function make(score, R, recent) { return K.fresh(function (R) { return F.make(K.lev(score), R); }, R, recent || []); }
  G23Practice.register({ id: 'f20-partners', make: make, board: F.board, audit: F.audit, boardAudit: K.boardAudit, lineMax: 20, jumps: [10, 1] });
})();
