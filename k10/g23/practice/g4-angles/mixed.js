/* Practice to 100, g4-angles: Mixed review (the interleaving level). Draws from every skill's maker, weighted towards
   the harder kinds as the score grows: turns, benchmarks and reading early, then lining up, drawing, adding, missing
   parts and mistakes. Whiteboard: the matching skill's board. */
(function () {
  var K = window.G23G4A;
  var EARLY = ['turn', 'bench', 'read', 'add', 'missing'], LATE = ['bench', 'lineup', 'read', 'draw', 'add', 'missing', 'mistake'];
  function make(score, R, recent) {
    var list = score < 40 ? EARLY : LATE;
    for (var g = 0; g < 40; g++) { var kind = list[Math.floor(R() * list.length)], q = K.M[kind](Math.min(99, score + (R() < 0.3 ? 20 : 0)), R, recent); q.key = kind + ':' + q.key; if (recent.indexOf(q.key) < 0) { q.kind = 'mix-' + q.kind; return q; } }
    return K.M.read(score, R, recent);
  }
  G23Practice.register({ id: 'g4-angles', module: 'g4-angles', title: 'Mixed review', make: make, board: K.boardFor, boardAudit: K.boardAudit, audit: K.audit });
})();
