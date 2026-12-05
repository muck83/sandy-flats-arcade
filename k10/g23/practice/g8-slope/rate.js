/* Practice to 100, g8-slope: Unit rate is slope. Unit rate from a table (steps of 1, then 2 to 5), a graph with scaled axes, or words (choose; the inverted rate is a distractor).
   L5 (90-100) mixes L2-L4. The generator, tags, tips and whiteboard live in the module kit (_kit.js, window.G23Slope)
   so the mixed review can interleave them; audit(q) re-derives each answer for g23/tools/validate-practice.js. */
(function () {
  var K = window.G23Slope;
  G23Practice.register({ id: 'g8s-rate', make: function (score, R, recent) { return K.GENS.rate(score, R, recent); }, board: K.board, audit: K.audit, boardAudit: K.boardAudit });
})();
