/* Practice to 100, g5-coord: Mixed review (the interleaving level). Draws from every skill's maker, weighted towards
   the harder kinds as the score grows: axes, reading and plotting early, then scales, distances, maps, patterns and
   mistakes. Whiteboard: the matching skill's board. */
(function () {
  var K = window.G23G5C;
  var EARLY = ['axes', 'read', 'plot', 'distance'], LATE = ['read', 'plot', 'scale', 'distance', 'maps', 'patterns', 'mistake'];
  function make(score, R, recent) {
    var list = score < 40 ? EARLY : LATE;
    for (var g = 0; g < 40; g++) { var kind = list[Math.floor(R() * list.length)], q = K.M[kind](Math.min(99, score + (R() < 0.3 ? 20 : 0)), R, recent); q.key = kind + ':' + q.key; if (recent.indexOf(q.key) < 0) { q.kind = 'mix-' + q.kind; return q; } }
    return K.M.read(score, R, recent);
  }
  G23Practice.register({ id: 'g5-coord', module: 'g5-coord', title: 'Mixed review', make: make, board: K.boardFor, boardAudit: K.boardAudit, audit: K.audit });
})();
