/* Practice to 100, g5-convert: Mixed review (id 'g5-convert'). Interleaves the skills as the score grows (research: L5,
   interleaved): 0-29 unit sizes, facts and bigger to smaller; 30-59 adds smaller to bigger, decimals and time; 60-89 adds
   mixed units, stories and finding the mistake; 90-100 everything. Each skill's own level runs 25 points behind the mixed
   score, so mixing does not also mean harder numbers at once. Each question keeps its own tags, tips, picture and
   whiteboard (from the kit, g23/practice/g5-convert/_kit.js). */
(function () {
  var K = window.G23Conv;
  var BANDS = [[30, ['size', 'facts', 'down']], [60, ['size', 'facts', 'down', 'up', 'dec', 'time']], [90, ['down', 'up', 'dec', 'time', 'mixed', 'stories', 'mistake']], [101, ['size', 'facts', 'down', 'up', 'dec', 'mixed', 'time', 'stories', 'mistake']]];
  function make(score, R, recent) {
    var list = BANDS.filter(function (b) { return score < b[0]; })[0][1], name = K.pick(list, R);
    var q = K.GEN[name](Math.max(0, score - 25), R, recent); q.mixedFrom = name; return q;
  }
  function board(q, R) { return K.BOARD[K.skillOf(q)](q, R); }
  G23Practice.register({ id: 'g5-convert', make: make, board: board, audit: K.audit, boardAudit: K.boardAudit });
})();
