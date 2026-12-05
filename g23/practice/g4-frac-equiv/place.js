/* Practice to 100, g4-frac-equiv: Fractions on the number line (the research's step 2: place fractions, 0 to 1 then 0 to
   2; magnitude is the core idea). Three lettered points; which one is the fraction?
   0-39: the line is cut in the fraction's own denominator; 40-69: the line is cut finer (where is 3/4 on a line in
   eighths?), so the point needs an equivalent name; 70-89: a line from 0 to 2 and fractions past 1; 90-100 (gold): only
   0, 1/2 and 1 are marked; estimate with the benchmark. Tags: count-ticks, wrong-end, numerators-only,
   additive-equivalence, past-one, half-benchmark. Whiteboard: count the spaces, hop to the point, name it. */
(function () {
  var K = window.G23G4F, ri = K.ri, fs = K.fs, T = K.T, F = K.F;
  var L3 = ['A', 'B', 'C'];
  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4;
    var p = K.pick(function (R) {
      var o = { level: level };
      if (level === 1) { o.d = K.pickOne([4, 5, 6, 8, 10], R); o.n = ri(1, o.d - 1, R); o.parts = o.d; }
      else if (level === 2) { var b = K.pickOne([[2, 4], [2, 6], [2, 8], [3, 6], [3, 9], [3, 12], [4, 8], [4, 12], [5, 10]], R); o.d = b[0]; o.parts = b[1]; o.n = ri(1, o.d - 1, R); }
      else if (level === 3) { o.d = K.pickOne([2, 3, 4, 5, 6], R); o.n = ri(o.d + 1, 2 * o.d - 1, R); o.parts = o.d; }
      else { o.d = K.pickOne([5, 6, 8, 10, 12], R); o.n = ri(1, o.d - 1, R); if (o.n * 2 === o.d) o.n = o.n > 1 ? o.n - 1 : o.n + 1; o.parts = o.d * 4; }
      o.key = o.n + '/' + o.d + ':' + o.parts + ':' + level; return o;
    }, R, recent);
    var n = p.n, d = p.d, parts = p.parts, max = level === 3 ? 2 : 1, N = parts * max, x = n * parts / d;
    var cands = [];  // other ticks (in parts) with the mistake each one shows
    if (level === 1) cands = [{ k: x + 1, tag: 'count-ticks' }, { k: x - 1, tag: 'count-ticks' }, { k: parts - x, tag: 'wrong-end' }];
    else if (level === 2) cands = [{ k: n, tag: 'numerators-only' }, { k: n + parts - d, tag: 'additive-equivalence' }, { k: x + 1, tag: 'count-ticks' }, { k: x - 1, tag: 'count-ticks' }];
    else if (level === 3) cands = [{ k: n - d, tag: 'past-one' }, { k: x + 1, tag: 'count-ticks' }, { k: x - 1, tag: 'count-ticks' }];
    else cands = [{ k: parts - x, tag: 'half-benchmark' }, { k: x < parts / 2 ? x + Math.round(parts * 0.4) : x - Math.round(parts * 0.4), tag: 'half-benchmark' }, { k: x < parts / 2 ? Math.round(parts * 0.9) : Math.round(parts * 0.1), tag: 'half-benchmark' }];
    var sp = level === 4 ? Math.ceil(parts / 7) : 1, ks = [{ k: x, ok: true }];
    cands.forEach(function (c) { if (c.k > 0 && c.k < N && (level !== 4 || c.k * 2 !== N) && ks.length < 3 && ks.every(function (y) { return Math.abs(y.k - c.k) >= sp; })) ks.push(c); });
    var pool = []; for (var e0 = 1; e0 < N; e0++) pool.push(e0); if (level === 4) pool.sort(function (a, b) { return Math.abs(b - x) - Math.abs(a - x); });
    for (var ei = 0, extra = pool[0]; ks.length < 3 && ei < pool.length; extra = pool[++ei]) if ((level !== 4 || extra * 2 !== N) && ks.every(function (y) { return Math.abs(y.k - extra) >= sp; })) ks.push({ k: extra, tag: level === 4 ? 'half-benchmark' : 'count-ticks' });
    ks.sort(function (a, b) { return a.k - b.k; });
    var q = { key: p.key, kind: 'place-' + level, level: level, n: n, d: d, parts: parts, max: max, input: 'choice', tools: [], ks: ks.map(function (y) { return y.k; }) };
    q.choices = ks.map(function (y, i) { return L3[i]; }); q.ans = ks.map(function (y) { return !!y.ok; }).indexOf(true);
    q.fig = K.html(K.FS({ num: 0, den: parts, max: max, labels: max === 2 ? 'wholes' : 'ends', marks: level === 4 ? false : undefined, models: ['line'], point: false, points: ks.map(function (y, i) { return { num: y.k, den: parts, label: L3[i] }; }) }));
    q.text = level === 4 ? 'Only 0, 1/2 and 1 are marked. Which point could be ' + fs([n, d]) + '?' : 'Which point is at ' + fs([n, d]) + '?'; q.say = K.say(q.text);
    q.check = function (i) { return i === q.ans; };
    q.detect = function (i) { return i === q.ans ? null : ks[i].tag; };
    q.tip = function (tag) { return K.tip(tag, { d: d }); };
    q.explain = level === 2 ? { steps: ['The line is cut into ' + K.ords(parts) + '.', fs([n, d]) + ' = ' + fs([x, parts]) + ' (× ' + parts / d + ' on the top and the bottom).', 'Count ' + x + ' spaces from 0: point ' + L3[q.ans] + '.'] }
      : level === 4 ? { steps: ['Half of ' + d + ' is ' + d / 2 + ', and ' + n + ' is ' + (n * 2 < d ? 'less' : 'more') + ', so ' + fs([n, d]) + ' is ' + (n * 2 < d ? 'before' : 'after') + ' 1/2.', (n * 2 < d ? 'It is ' + (n / d < 0.25 ? 'close to 0.' : 'between 0 and 1/2.') : 'It is ' + (n / d > 0.75 ? 'close to 1.' : 'between 1/2 and 1.')), 'So it is point ' + L3[q.ans] + '.'] }
      : { steps: ['From 0 to 1 there are ' + parts + ' equal spaces.', 'Count ' + x + ' spaces from 0' + (x > parts ? ', past 1' : '') + '.', 'That is point ' + L3[q.ans] + '.'] };
    return q;
  }
  function board(q, R) {
    var d, n, parts, mx = q.max;
    for (var g = 0; g < 40; g++) {
      if (q.level === 2) { var b = K.pickOne([[2, 6], [3, 6], [4, 8], [2, 8]], R); d = b[0]; parts = b[1]; n = ri(1, d - 1, R); }
      else { d = K.pickOne([3, 4, 5, 6], R); parts = d; n = mx === 2 ? ri(d + 1, 2 * d - 1, R) : ri(1, d - 1, R); }
      if (n !== q.n || d !== q.d) break;
    }
    var X = 70, W = 460, Y = 180, N = parts * mx, x = n * parts / d, steps = [];
    if (q.level === 4) {
      steps.push({ say: 'Where does ' + fs([n, d]) + ' go on a line with only 0, 1/2 and 1?', ink: [{ t: 'line', x1: X - 14, y1: Y, x2: X + W + 14, y2: Y, cls: 'axis' }, { t: 'line', x1: X, y1: Y - 14, x2: X, y2: Y + 14, cls: 'axis' }, { t: 'line', x1: X + W / 2, y1: Y - 10, x2: X + W / 2, y2: Y + 10, cls: 'axis' }, { t: 'line', x1: X + W, y1: Y - 14, x2: X + W, y2: Y + 14, cls: 'axis' }, T(X, Y + 38, 0, 'tick'), T(X + W / 2, Y + 38, '1/2', 'tick'), T(X + W, Y + 38, 1, 'tick')].concat(F(300, 50, n, d, '')) });
      steps.push({ say: 'Half of ' + d + ' is ' + d / 2 + '. ' + n + ' is ' + (n * 2 < d ? 'less' : 'more') + ', so ' + fs([n, d]) + ' is ' + (n * 2 < d ? 'before' : 'after') + ' 1/2.', ink: [T(n * 2 < d ? X + W / 4 : X + 3 * W / 4, Y - 40, n * 2 < d ? '← here' : 'here →', 'small red')] });
      steps.push({ say: 'It is ' + n + ' of ' + d + ' equal steps from 0, so it sits about here.', ink: [K.dot(X + W * n / d, Y, true)] });
      return { title: 'Estimate with 1/2', steps: steps };
    }
    steps.push({ say: 'Where is ' + fs([n, d]) + ' on this line?', ink: K.nline(X, Y, W, parts, mx).concat(F(300, 46, n, d, '')) });
    if (parts !== d) steps.push({ say: 'The line is cut into ' + K.ords(parts) + '. Rename: ' + fs([n, d]) + ' = ' + fs([x, parts]) + '.', ink: [T(470, 70, '= ' + fs([x, parts]), 'good')] });
    steps.push({ say: 'Count the spaces from 0, not the marks: ' + x + ' hops' + (x > parts ? ', on past 1.' : '.'), ink: K.hops(X, Y, W, N, x) });
    steps.push({ say: 'We land here: that point is ' + fs([n, d]) + (parts !== d ? ', and also ' + fs([x, parts]) + '.' : '.'), ink: [K.dot(X + W * x / N, Y, true), T(X + W * x / N, Y + 70, fs([n, d]), 'small')] });
    return { title: 'Placing a fraction', steps: steps };
  }
  function audit(q) {
    var x = q.n * q.parts / q.d;
    if (x % 1) return 'not on a tick';
    if (q.ks[q.ans] !== x) return 'key';
    if (new Set(q.ks).size !== 3) return 'points';
    if (q.level === 3 && q.n <= q.d) return 'level 3 needs a fraction past 1';
    if (q.level === 2 && q.parts === q.d) return 'level 2 needs a finer line';
    if (q.level === 4) for (var i = 0; i < 3; i++) { var k = q.ks[i]; if (i !== q.ans && (k * 2 - q.parts) * (x * 2 - q.parts) > 0 && Math.abs(k - x) < q.parts / 4) return 'estimate: a second point too close on the same side'; }
    return '';
  }
  G23Practice.register({ id: 'g4f-place', make: make, board: board, boardAudit: K.boardAudit, audit: audit });
})();
