/* Practice to 100, g8-slope: Linear or not (8.F.3). L1 tables, L2 equations, L3 tables with uneven x steps, L4 situations in words.
   L5 (90-100) mixes L2-L4. The generator, tags, tips and whiteboard live in the module kit (_kit.js, window.G23Slope)
   so the mixed review can interleave them; audit(q) re-derives each answer for g23/tools/validate-practice.js. */
(function () {
  var K = window.G23Slope;
  G23Practice.register({ id: 'g8s-linear', make: function (score, R, recent) { return K.GENS.linear(score, R, recent); }, board: K.board, audit: K.audit, boardAudit: K.boardAudit });
})();
