/* Practice to 100, as-facts20: Subtract using the ten. 0-39: ten-frames show the counters taken away (the loose ones first, then from the ten); 40-69: the frames sit behind a button; 70-89: symbols only; gold: take-away and compare contexts and 14 − ? = 8. Tags: the lesson detector (sub-order, count-start, fact-family, no-strategy, slip, count-error). Whiteboard: cross out down to 10, then the rest.
   The question maker, whiteboard and audit are the kit's (G23Facts20.fam.sub). */
(function () {
  var K = window.G23Facts20, F = K.fam.sub;
  function make(score, R, recent) { return K.fresh(function (R) { return F.make(K.lev(score), R); }, R, recent || []); }
  G23Practice.register({ id: 'f20-sub', make: make, board: F.board, audit: F.audit, boardAudit: K.boardAudit, lineMax: 20, jumps: [10, 1] });
})();
