/* Practice to 100, g5-dec-mult: Mixed review (id 'g5-dec-mult'). Interleaves the skills as the score grows (research:
   L5 interleaved): 0-29 powers of ten, groups and the grid; 30-59 also sharing and estimating; 60-89 also dividing by a
   decimal and stories; 90-100 everything, with mistakes to find.
   Whiteboard: an example of the same kind. */
(function () {
  var K = window.G23G5DM;
  function kindFor(score, R) {
    var r = R();
    if (score < 30) return r < 0.4 ? 'ten' : r < 0.7 ? 'groups' : 'area';
    if (score < 60) return r < 0.2 ? 'ten' : r < 0.4 ? 'groups' : r < 0.6 ? 'area' : r < 0.8 ? 'share' : 'estimate';
    if (score < 90) return r < 0.15 ? 'ten' : r < 0.3 ? 'area' : r < 0.45 ? 'share' : r < 0.65 ? 'howmany' : r < 0.8 ? 'estimate' : 'stories';
    return r < 0.12 ? 'ten' : r < 0.24 ? 'groups' : r < 0.36 ? 'area' : r < 0.48 ? 'share' : r < 0.6 ? 'howmany' : r < 0.8 ? 'mistake' : 'stories';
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
    var q2 = K.SK.ten.make(10, R, []); q2.src = 'ten'; q2.srcLevel = q2.level; q2.kind = 'mixed-ten'; return q2;
  }
  function board(q, R) { return K.SK[q.src].board(Object.assign({}, q, { level: q.srcLevel }), R); }
  function audit(q) { return K.SK[q.src].audit(Object.assign({}, q, { level: q.srcLevel, kind: q.kind.replace(/^mixed-/, '') })); }
  G23Practice.register({ id: 'g5-dec-mult', make: make, board: board, audit: audit, boardAudit: K.boardAudit });
})();
