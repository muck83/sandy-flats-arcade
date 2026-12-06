/* Practice to 100, g8-slope: Equation from a graph. Choose y = mx + b for a line: L1 labelled run-1 triangle at (0, b), L2 negative slopes, L3 no triangle, L4 fractional slopes.
   L5 (90-100) mixes L2-L4. The generator, tags, tips and whiteboard live in the module kit (_kit.js, window.G23Slope)
   so the mixed review can interleave them; audit(q) re-derives each answer for g23/tools/validate-practice.js. */
(function () {
  var K = window.G23Slope;
  G23Practice.register({ id: 'g8s-eqgraph', make: function (score, R, recent) { return K.GENS.eqgraph(score, R, recent); }, board: K.board, audit: K.audit, boardAudit: K.boardAudit });
})();
