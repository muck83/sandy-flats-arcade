/* Practice to 100, g6-ratios: Mixed review (id 'g6-ratios'). Interleaves the skills as the score grows (research: L5,
   interleaved): 0-29 language, tables and double number lines; 30-59 adds unit rates, how many for n and tape diagrams;
   60-89 adds better buys, graphs, percent and conversion; 90-100 everything. Each skill's own level runs 25 points behind
   the mixed score, so mixing does not also mean harder numbers at once. Each question keeps its own tags, tips, picture
   and whiteboard (from the kit, g23/practice/g6-ratios/_kit.js). */
(function () {
  var K = window.G23Ratio;
  var BANDS = [[30, ['language', 'table', 'dnl']], [60, ['language', 'table', 'dnl', 'unit', 'howmany', 'tape']], [90, ['table', 'dnl', 'unit', 'howmany', 'tape', 'compare', 'graph', 'percent', 'convert']], [101, ['language', 'table', 'dnl', 'unit', 'howmany', 'tape', 'compare', 'graph', 'percent', 'convert']]];
  function make(score, R, recent) {
    var list = BANDS.filter(function (b) { return score < b[0]; })[0][1], name = K.pick(list, R);
    var q = K.GEN[name](Math.max(0, score - 25), R, recent); q.mixedFrom = name; return q;
  }
  function board(q, R) { return K.BOARD[K.skillOf(q)](q, R); }
  G23Practice.register({ id: 'g6-ratios', make: make, board: board, audit: K.audit, boardAudit: K.boardAudit });
})();
