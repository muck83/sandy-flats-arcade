/* Practice to 100, g4-mult: Mixed review (the interleaving level). Draws from every skill's maker, weighted towards
   the harder kinds as the score grows: splitting and partial products early, then products, the written record,
   estimates, mistakes and stories. Whiteboard: the matching skill's board. */
(function () {
  var K = window.G23G4M;
  var EARLY = ['split', 'partial', 'onedigit', 'cross', 'estimate'], LATE = ['onedigit', 'cross', 'record', 'estimate', 'mistake', 'stories', 'partial'];
  function make(score, R, recent) {
    var list = score < 40 ? EARLY : LATE;
    for (var g = 0; g < 40; g++) { var kind = list[Math.floor(R() * list.length)], q = K.M[kind](Math.min(99, score + (R() < 0.3 ? 20 : 0)), R, recent); q.key = kind + ':' + q.key; if (recent.indexOf(q.key) < 0) { q.kind = 'mix-' + q.kind; return q; } }
    return K.M.cross(score, R, recent);
  }
  G23Practice.register({ id: 'g4-mult', module: 'g4-mult', title: 'Mixed review', make: make, board: K.boardFor, boardAudit: K.boardAudit, audit: K.audit });
})();
