/* Practice to 100, as-facts20: Make a ten to add. 0-39: two ten-frames show it (bigger number first); 40-69: the frames sit behind a button; 70-89: symbols only, either order; gold: contexts (dates on plates, Riyadh Zoo, a bus in Nairobi) and 8 + 5 = 10 + ?. Tags: the lesson detector (count-start, no-strategy, near-double, slip, count-error). Whiteboard: move counters across to fill the first frame.
   The question maker, whiteboard and audit are the kit's (G23Facts20.fam.maketen). */
(function () {
  var K = window.G23Facts20, F = K.fam.maketen;
  function make(score, R, recent) { return K.fresh(function (R) { return F.make(K.lev(score), R); }, R, recent || []); }
  G23Practice.register({ id: 'f20-maketen', make: make, board: F.board, audit: F.audit, boardAudit: K.boardAudit, lineMax: 20, jumps: [10, 1] });
})();
