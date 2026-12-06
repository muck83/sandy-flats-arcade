/* Practice to 100, as-facts20: Add three numbers. 0-39: ten-frames show the ten pair filling a frame; 40-69: the frames sit behind a button; 70-89: symbols only, with a ten pair, a double or neither; gold: contexts. Tags: lose-addend, count-start, slip, count-error. Whiteboard: ring the two numbers that make 10, then add the third.
   The question maker, whiteboard and audit are the kit's (G23Facts20.fam.three). */
(function () {
  var K = window.G23Facts20, F = K.fam.three;
  function make(score, R, recent) { return K.fresh(function (R) { return F.make(K.lev(score), R); }, R, recent || []); }
  G23Practice.register({ id: 'f20-three', make: make, board: F.board, audit: F.audit, boardAudit: K.boardAudit, lineMax: 20, jumps: [10, 1] });
})();
