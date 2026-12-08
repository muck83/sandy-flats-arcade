/* Practice to 100, g8-slope: Slope from a graph. L1 labelled slope triangle, L2 unlabelled triangle, L3 two marked points only, L4 fractional slopes (choose) or scaled axes; rising and falling lines.
   L5 (90-100) mixes L2-L4. The generator, tags, tips and whiteboard live in the module kit (_kit.js, window.G23Slope)
   so the mixed review can interleave them; audit(q) re-derives each answer for g23/tools/validate-practice.js. */
(function () {
  var K = window.G23Slope;
  G23Practice.register({ id: 'g8s-graph', make: function (score, R, recent) { return K.GENS.graph(score, R, recent); }, board: K.board, audit: K.audit, boardAudit: K.boardAudit });
})();
