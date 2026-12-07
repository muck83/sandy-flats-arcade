/* Practice to 100, g5-volume: Mixed review (the interleaving level). Draws from every skill's maker, weighted towards
   the harder kinds as the score grows: counting, units and layers early, then the formulas, two boxes joined, mistakes
   and stories, with Grade 3-4 area of a rectangle mixed in so area and volume are told apart. Whiteboard: the matching
   skill's board. */
(function () {
  var K = window.G23G5V;
  var EARLY = ['count', 'units', 'layers', 'formula', 'count'], LATE = ['formula', 'base', 'join', 'mistake', 'stories', 'layers', 'units', 'area'];
  function make(score, R, recent) {
    var list = score < 40 ? EARLY : LATE;
    for (var g = 0; g < 40; g++) { var kind = list[Math.floor(R() * list.length)], q = K.M[kind](Math.min(99, score + (R() < 0.3 ? 20 : 0)), R, recent); q.key = kind + ':' + q.key; if (recent.indexOf(q.key) < 0) { q.kind = 'mix-' + q.kind; return q; } }
    return K.M.formula(score, R, recent);
  }
  G23Practice.register({ id: 'g5-volume', module: 'g5-volume', title: 'Mixed review', make: make, board: K.boardFor, boardAudit: K.boardAudit, audit: K.audit });
})();
