/* Practice to 100, g4-frac-equiv: Order three fractions (the research's step 9). 0-39: the same bottom number, least to
   greatest; 40-69: the same top number; 70-89: related bottom numbers (1/2, 3/8, 3/4), either direction; 90-100 (gold):
   any three, where 1/2 and 1 help (2/5, 7/8, 5/12). The wrong orders are the ones the misconceptions make: by the tops
   only (numerators-only), by the bottoms (bigger-denominator-bigger), backwards (reverse-order). Whiteboard: all
   three on number lines of the same length, then read from left to right. */
(function () {
  var K = window.G23G4F, ri = K.ri, fs = K.fs, T = K.T, F = K.F;
  function trio(level, R) {
    for (var g = 0; g < 100; g++) {
      var l = [], i;
      if (level === 1) { var d = K.pickOne([5, 6, 8, 10, 12], R), ns = K.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].filter(function (x) { return x < d; }), R).slice(0, 3); l = ns.map(function (n) { return [n, d]; }); }
      else if (level === 2) { var n = ri(1, 4, R), ds = K.shuffle([2, 3, 4, 5, 6, 8, 10, 12].filter(function (x) { return x > n; }), R).slice(0, 3); l = ds.map(function (dd) { return [n, dd]; }); }
      else if (level === 3) { var b = K.pickOne([2, 3, 4], R), D = b * K.pickOne([2, 3, 4], R); if (D > 12) D = b * 2; l = [[ri(1, b - 1, R), b], [ri(1, D - 1, R), D], [ri(1, D - 1, R), D]]; }
      else { for (i = 0; i < 3; i++) { var d2 = K.pickOne([3, 4, 5, 6, 7, 8, 9, 10, 12], R); l.push([ri(1, d2 - 1, R), d2]); } }
      var ok = true; for (i = 0; i < 3; i++) for (var j = i + 1; j < 3; j++) if (K.same(l[i], l[j]) || Math.abs(K.val(l[i]) - K.val(l[j])) < 0.04) ok = false;
      if (ok && l.length === 3 && l[0][0] < l[0][1]) return K.shuffle(l, R);
    }
    return [[1, 2], [3, 8], [3, 4]];
  }
  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4;
    var p = K.pick(function (R) { var l = trio(level, R), dir = level >= 3 && R() < 0.5 ? 'down' : 'up'; return { l: l, dir: dir, key: l.map(fs).join(',') + dir }; }, R, recent);
    var q = K.orderQ(p.l, p.dir, { key: p.key, level: level, R: R, kind: 'order-' + level });
    if (level === 1) q.fig = K.strips(p.l);
    return q;
  }
  function board(q, R) {
    var l; for (var g = 0; g < 30; g++) { l = trio(Math.min(q.level, 3), R); if (l.map(fs).join() !== q.list.map(fs).join()) break; }
    var X = 70, W = 440, steps = [], sorted = l.slice().sort(function (a, b) { return K.val(a) - K.val(b); });
    steps.push({ say: 'Order ' + l.map(fs).join(', ') + ' from least to greatest. Put each on a number line of the same length.', ink: [T(300, 36, l.map(fs).join(',   '), 'lab')] });
    var ink = [];
    // the lines a little closer together, so the answer row (stacked fractions) fits at the bottom, clear of the title
    l.forEach(function (f, i) { var y = 96 + i * 54; ink = ink.concat(K.nline(X, y, W, f[1], 1, { labels: i === 2 }), [K.dot(X + W * K.val(f), y)], [T(X + W + 50, y + 8, fs(f), 'small')]); });
    steps.push({ say: 'Each line is cut in its own bottom number, and each fraction gets a point.', ink: ink });
    steps.push({ say: 'The point farthest left is the least, the one farthest right the greatest.', ink: [{ t: 'line', x1: X, y1: 260, x2: X + W, y2: 260, cls: 'hop' }, T(X, 288, 'least', 'small'), T(X + W, 288, 'greatest', 'small')] });
    steps.push({ say: 'So: ' + sorted.map(fs).join(' < ') + '.', ink: [T(300, 328, sorted.map(fs).join(' < '), 'good')] });
    return { title: 'Ordering fractions', steps: steps };
  }
  function audit(q) {
    var sorted = q.list.slice().sort(function (a, b) { return q.dir === 'down' ? K.val(b) - K.val(a) : K.val(a) - K.val(b); }).map(fs).join(q.dir === 'down' ? ' > ' : ' < ');
    if (q.choices[q.ans] !== sorted) return 'key ' + q.choices[q.ans] + ' vs ' + sorted;
    if (q.level === 1 && !(q.list[0][1] === q.list[1][1] && q.list[1][1] === q.list[2][1])) return 'level 1 same bottom';
    if (q.level === 2 && !(q.list[0][0] === q.list[1][0] && q.list[1][0] === q.list[2][0])) return 'level 2 same top';
    return '';
  }
  G23Practice.register({ id: 'g4f-order', make: make, board: board, boardAudit: K.boardAudit, audit: audit });
})();
