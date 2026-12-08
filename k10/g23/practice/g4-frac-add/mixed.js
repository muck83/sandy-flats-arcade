/* Practice to 100, g4-frac-add: Mixed review (id 'g4-frac-add', the interleaving level). Draws from every skill's
   maker, weighted towards the harder kinds as the score grows: sums, differences and unit fractions first, then
   conversions, totals past 1, mixed numbers and stories. Whiteboard: the matching skill's board. */
(function () {
  var K = window.G23G4FA;
  var EARLY = ['decompose', 'add', 'sub', 'multiple'], LATE = ['convert', 'over1', 'mixadd', 'mixsub', 'stories', 'add', 'sub', 'decompose', 'multiple'];
  function make(score, R, recent) {
    var list = score < 40 ? EARLY : LATE;
    for (var g = 0; g < 40; g++) {
      var src = list[Math.floor(R() * list.length)], q = K.M2[src](Math.min(99, score + (R() < 0.3 ? 15 : 0)), R, recent);
      if (!q) continue; q.key = src + ':' + q.key; if (recent.indexOf(q.key) >= 0) continue;
      q.src = src; q.kind = 'mix-' + q.kind; return q;
    }
    var f = K.M2.add(score, R, []); f.src = 'add'; f.key = 'add:' + f.key; return f;
  }
  function board(q, R) { return K.B[q.src || 'add'](q, R); }
  G23Practice.register({ id: 'g4-frac-add', make: K.withFig(make), board: board, audit: K.auditQ, boardAudit: K.boardAudit });
})();
