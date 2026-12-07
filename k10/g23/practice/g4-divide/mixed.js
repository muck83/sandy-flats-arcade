/* Practice to 100, g4-divide: Mixed review (the interleaving level). Draws from every skill's maker, weighted towards
   the harder kinds as the score grows: groups, the missing side and sharing early, then quotients, remainders,
   contexts, checks and mistakes. Whiteboard: the matching skill's board. */
(function () {
  var K = window.G23G4D;
  var EARLY = ['groups', 'missing', 'share', 'exact', 'remainder'], LATE = ['exact', 'remainder', 'context', 'check', 'mistake', 'missing', 'share'];
  function make(score, R, recent) {
    var list = score < 40 ? EARLY : LATE;
    for (var g = 0; g < 40; g++) { var kind = list[Math.floor(R() * list.length)], q = K.M[kind](Math.min(99, score + (R() < 0.3 ? 20 : 0)), R, recent); q.key = kind + ':' + q.key; if (recent.indexOf(q.key) < 0) { q.kind = 'mix-' + q.kind; return q; } }
    return K.M.exact(score, R, recent);
  }
  G23Practice.register({ id: 'g4-divide', module: 'g4-divide', title: 'Mixed review', make: make, board: K.boardFor, boardAudit: K.boardAudit, audit: K.audit });
})();
