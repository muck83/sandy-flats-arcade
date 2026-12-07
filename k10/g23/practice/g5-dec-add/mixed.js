/* Practice to 100, g5-dec-add: Mixed review (id 'g5-dec-add'). Interleaves the skills as the score grows (research:
   L5 interleaved): 0-29 the mat, trades and lining up; 30-59 also adding and subtracting; 60-89 also whole numbers,
   estimating and stories; 90-100 everything, with mistakes to find.
   Whiteboard: an example of the same kind. */
(function () {
  var K = window.G23G5DA;
  function kindFor(score, R) {
    var r = R();
    if (score < 30) return r < 0.4 ? 'grid' : r < 0.7 ? 'trade' : 'line';
    if (score < 60) return r < 0.15 ? 'grid' : r < 0.3 ? 'trade' : r < 0.4 ? 'line' : r < 0.7 ? 'add' : 'sub';
    if (score < 90) return r < 0.2 ? 'add' : r < 0.4 ? 'sub' : r < 0.6 ? 'whole' : r < 0.8 ? 'estimate' : 'stories';
    return r < 0.15 ? 'add' : r < 0.3 ? 'sub' : r < 0.45 ? 'whole' : r < 0.6 ? 'estimate' : r < 0.8 ? 'mistake' : 'stories';
  }
  var MAP = [[0, 0], [30, 20], [60, 50], [90, 80], [101, 99]];
  function inner(score) { for (var i = 1; i < MAP.length; i++) if (score < MAP[i][0]) return MAP[i - 1][1] + Math.round((score - MAP[i - 1][0]) / (MAP[i][0] - MAP[i - 1][0]) * (MAP[i][1] - MAP[i - 1][1])); return 99; }
  function make(score, R, recent) {
    var level = score < 30 ? 1 : score < 60 ? 2 : score < 90 ? 3 : 4;
    for (var g = 0; g < 60; g++) {
      var kind = kindFor(score, R), q = K.SK[kind].make(inner(score), R, recent);
      if (!q || recent.indexOf(q.key) >= 0) continue;
      q.src = kind; q.srcLevel = q.level; q.kind = 'mixed-' + q.kind; q.level = level; return q;
    }
    var q2 = K.SK.grid.make(10, R, []); q2.src = 'grid'; q2.srcLevel = q2.level; q2.kind = 'mixed-grid'; return q2;
  }
  function board(q, R) { return K.SK[q.src].board(Object.assign({}, q, { level: q.srcLevel }), R); }
  function audit(q) { return K.SK[q.src].audit(Object.assign({}, q, { level: q.srcLevel, kind: q.kind.replace(/^mixed-/, '') })); }
  G23Practice.register({ id: 'g5-dec-add', make: make, board: board, audit: audit, boardAudit: K.boardAudit });
})();
