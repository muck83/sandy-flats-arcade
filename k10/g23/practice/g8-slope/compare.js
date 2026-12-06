/* Practice to 100, g8-slope: Compare two rates (8.EE.5). Two proportional relationships in different forms: two tables, a table and an equation, a graph and an equation, a scaled graph and words.
   L5 (90-100) mixes L2-L4. The generator, tags, tips and whiteboard live in the module kit (_kit.js, window.G23Slope)
   so the mixed review can interleave them; audit(q) re-derives each answer for g23/tools/validate-practice.js. */
(function () {
  var K = window.G23Slope;
  G23Practice.register({ id: 'g8s-compare', make: function (score, R, recent) { return K.GENS.compare(score, R, recent); }, board: K.board, audit: K.audit, boardAudit: K.boardAudit });
})();
