/* Practice to 100, g8-slope: What m and b mean (8.F.4). L1 the meaning of b, L2 the meaning of a positive m, L3 a negative m, L4 the units of the slope.
   L5 (90-100) mixes L2-L4. The generator, tags, tips and whiteboard live in the module kit (_kit.js, window.G23Slope)
   so the mixed review can interleave them; audit(q) re-derives each answer for g23/tools/validate-practice.js. */
(function () {
  var K = window.G23Slope;
  G23Practice.register({ id: 'g8s-interpret', make: function (score, R, recent) { return K.GENS.interpret(score, R, recent); }, board: K.board, audit: K.audit, boardAudit: K.boardAudit });
})();
