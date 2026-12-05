/* Practice to 100, g8-slope: Slope from two points. L1 first-quadrant points, L2 negative coordinates, L3 falling lines, L4 fractional slopes (choose) and flat or upright lines (0 or undefined).
   L5 (90-100) mixes L2-L4. The generator, tags, tips and whiteboard live in the module kit (_kit.js, window.G23Slope)
   so the mixed review can interleave them; audit(q) re-derives each answer for g23/tools/validate-practice.js. */
(function () {
  var K = window.G23Slope;
  G23Practice.register({ id: 'g8s-points', make: function (score, R, recent) { return K.GENS.points(score, R, recent); }, board: K.board, audit: K.audit, boardAudit: K.boardAudit });
})();
