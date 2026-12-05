/* Practice to 100, g8-slope: Equation from words or two points. L1 a start and a rate (gym, taxi, plant, savings), L2 a draining or falling context, L3 two points with one on the y-axis, L4 two points with neither on it.
   L5 (90-100) mixes L2-L4. The generator, tags, tips and whiteboard live in the module kit (_kit.js, window.G23Slope)
   so the mixed review can interleave them; audit(q) re-derives each answer for g23/tools/validate-practice.js. */
(function () {
  var K = window.G23Slope;
  G23Practice.register({ id: 'g8s-eqcontext', make: function (score, R, recent) { return K.GENS.eqcontext(score, R, recent); }, board: K.board, audit: K.audit, boardAudit: K.boardAudit });
})();
