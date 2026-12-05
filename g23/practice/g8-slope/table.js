/* Practice to 100, g8-slope: Slope and start from a table. L1 slope from a table that starts at x = 0, L2 b from a table that starts at x = 1 to 3, L3 x steps of 2 or 3, L4 falling tables.
   L5 (90-100) mixes L2-L4. The generator, tags, tips and whiteboard live in the module kit (_kit.js, window.G23Slope)
   so the mixed review can interleave them; audit(q) re-derives each answer for g23/tools/validate-practice.js. */
(function () {
  var K = window.G23Slope;
  G23Practice.register({ id: 'g8s-table', make: function (score, R, recent) { return K.GENS.table(score, R, recent); }, board: K.board, audit: K.audit, boardAudit: K.boardAudit });
})();
