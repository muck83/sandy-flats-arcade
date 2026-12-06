/* Skill: Linear–quadratic systems (oa-lin-quad-sys). Algebra 1 extension (past the MAP map).
   Built for the Sandy Flats skill engine (warmup-engine.js) with the shared graph helper skills/x-plot.js: fill-in notes
   with a graph manipulative (the parabola y = x² + k and the line y = mx + b; change k, m and b and watch the
   crossing points appear, merge into one where the line just touches, and vanish), guided practice in decide / do
   steps, then On your own.
   level 1: read the solutions from a graph. level 2: solve by substitution and factoring. level 3 (stretch): how many
   solutions, from the discriminant, without solving.
   Every answer is computed, then checked a second, independent way (each solution satisfies both equations). */
(function () {
  'use strict';
  var ID = 'oa-lin-quad-sys', SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; }, XP = window.SFA_XPLOT;
  if (!XP) return;
  var N = XP.N, P = XP.P, num = XP.num, others = XP.others, mc = XP.mc, close = XP.close;
  var v = function (s) { return '<i class="mv">' + s + '</i>'; }, X = v('x'), Y = v('y'), SQ = '<sup>2</sup>';
  function eq(h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; }
  function term(c, V, first) { if (c === 0) return first ? '' : ''; var a = Math.abs(c), t = (a === 1 && V ? '' : N(a)) + (V || ''); return first ? (c < 0 ? '−' : '') + t : (c < 0 ? ' − ' : ' + ') + t; }
  function poly(a, b, c) { var s = term(a, X + SQ, true) + term(b, X, a === 0) + term(c, '', a === 0 && b === 0); return s || '0'; }
  function lineT(m, b) { return Y + ' = ' + (m === 0 ? N(b) : term(m, X, true) + term(b, '', false)); }
  function pt(x, y) { return '(' + N(x) + ', ' + N(y) + ')'; }

  /* ---------------- the manipulative ----------------
     cfg: { k, m, b } — y = x² + k and y = mx + b. still: hidden. */
  function draw(st) {
    var k = st.k, m = st.m, b = st.b, f = function (x) { return x * x + k; }, g = function (x) { return m * x + b; };
    var D = m * m - 4 * (k - b), xs = D < 0 ? [] : D === 0 ? [m / 2] : [(m - Math.sqrt(D)) / 2, (m + Math.sqrt(D)) / 2];
    var c = { x: [-6.5, 6.5], y: [-6.5, 10.5], step: [1, 1], labStep: [2, 2], curves: [{ f: f, c: 'c1' }, { f: g, c: 'c2' }], pts: xs.map(function (x) { return { x: x, y: g(x), c: 'c3', t: pt(Math.round(x * 100) / 100, Math.round(g(x) * 100) / 100) }; }) };
    c.aria = 'The parabola and the line, crossing at ' + xs.length + ' points.';
    return { svg: XP.svg(c), read: Y + ' = ' + X + SQ + (k ? (k < 0 ? ' − ' + (-k) : ' + ' + k) : '') + ' and ' + lineT(m, b) + ': <b>' + (xs.length === 2 ? '2 solutions' : xs.length === 1 ? '1 solution (the line just touches)' : 'no solution (they never meet)') + '</b>.<br>Setting them equal: ' + poly(1, -m, k - b) + ' = 0, discriminant ' + N(m) + SQ + ' − 4 × ' + P(k - b) + ' = ' + N(D) + '.' };
  }
  function manip(cfg) {
    cfg = cfg || {};
    var st = { k: cfg.k == null ? -2 : cfg.k, m: cfg.m == null ? 1 : cfg.m, b: cfg.b == null ? 0 : cfg.b };
    return XP.live(cfg, st, [{ key: 'k', label: 'parabola k', lo: -4, hi: 3 }, { key: 'm', label: 'line slope', lo: -3, hi: 3 }, { key: 'b', label: 'line intercept', lo: -5, hi: 5 }], draw);
  }

  /* ---------------- the problems ---------------- */
  function gen(level, R) {
    if (level === 1) {
      var r1 = R.i(-3, 1), r2 = r1 + R.i(1, 4), k = R.i(-4, 1), f = function (x) { return x * x + k; }, m = r1 + r2, b = k - r1 * r2, g = function (x) { return m * x + b; };
      var what = mc(R, [['The points where the two graphs cross', null], ['The vertex of the parabola', 'The vertex belongs to the parabola alone. A solution must be on both graphs.'], ['Where the line crosses the ' + Y + '-axis', 'That point is only on the line. Solutions are on both graphs.']],
        { kind: 'decide', key: 'lq-what', q: 'On a graph, the solutions of a system are…', hint: 'A solution makes both equations true.', why: 'A solution is on both graphs: where they cross.' });
      var ys = [f(r1), f(r2)], top = Math.max(ys[0], ys[1], 2) + 2, bot = Math.min(k, ys[0], ys[1], -1) - 2;
      return {
        q: 'Use the graph to solve the system ' + Y + ' = ' + poly(1, 0, k) + ' and ' + lineT(m, b) + '.',
        fig: XP.fig({ x: [-5.5, 5.5], y: [bot, top], step: [1, 1], labStep: top - bot > 16 ? [1, 2] : [1, 1], curves: [{ f: f, c: 'c1', lab: 'y = ' + poly(1, 0, k).replace(/<[^>]+>/g, '').replace('x2', 'x²'), labX: -3.8 }, { f: g, c: 'c2' }], pts: [{ x: r1, y: ys[0], c: 'c3' }, { x: r2, y: ys[1], c: 'c3' }], aria: 'A parabola and a line crossing at two grid points.' }),
        steps: [
          what,
          { kind: 'do', type: 'num', final: 1, lab: 'Left point (' + X + ', ' + Y + ') =', q: 'Read the left crossing point.', ownq: 'The left solution', ans: [r1, ys[0]], hint: 'Find where the graphs meet on the left; read across then up.', why: eq(pt(r1, ys[0]) + ': ' + Y + ' = ' + P(r1) + SQ + (k ? (k < 0 ? ' − ' + (-k) : ' + ' + k) : '') + ' = ' + N(ys[0]) + ' ✓'), trap: { v: others(r1, [ys[0]]).concat(others(ys[0], [r1])), say: 'Give ' + X + ' first (across), then ' + Y + ' (up).' } },
          { kind: 'do', type: 'num', final: 1, lab: 'Right point (' + X + ', ' + Y + ') =', q: 'And the right crossing point.', ownq: 'The right solution', ans: [r2, ys[1]], hint: 'Check it works in the line too: ' + N(m) + ' × ' + X + ' + ' + P(b) + '.', why: eq(pt(r2, ys[1]) + ': line ' + N(m) + ' × ' + P(r2) + ' + ' + P(b) + ' = ' + N(g(r2)) + ' ✓'), trap: { v: others(r2, [ys[1]]).concat(others(ys[1], [r2])), say: 'Give ' + X + ' first (across), then ' + Y + ' (up).' } }
        ],
        verify: function () { return close(f(r1), g(r1)) && close(f(r2), g(r2)) && r1 !== r2; }
      };
    }
    if (level === 2) {
      var s1 = R.i(-5, 3), s2; do { s2 = R.i(-3, 5); } while (s2 === s1);
      var lo = Math.min(s1, s2), hi = Math.max(s1, s2), p = R.i(-3, 3), q = R.i(-4, 4), m2 = p + lo + hi, b2 = q - lo * hi;
      var F = function (x) { return x * x + p * x + q; }, G = function (x) { return m2 * x + b2; }, B = p - m2, C = q - b2;
      var sub = mc(R, [['Set the right sides equal: ' + poly(1, p, q) + ' = ' + (m2 === 0 ? N(b2) : term(m2, X, true) + term(b2, '', false)), null], ['Add the two equations', 'Adding keeps a ' + Y + ' in. Both equal ' + Y + ', so set them equal to each other.'], ['Set ' + X + ' = 0 in both', 'That finds the ' + Y + '-intercepts, not where the graphs meet.']],
        { kind: 'decide', key: 'lq-sub', raw: false, q: 'Both equations give ' + Y + '. How do you start?', hint: 'If ' + Y + ' = A and ' + Y + ' = B, then A = B.', why: 'Substitution: where they meet, the two ' + Y + '-values are equal.' });
      return {
        q: 'Solve the system ' + Y + ' = ' + poly(1, p, q) + ' and ' + lineT(m2, b2) + ' algebraically.',
        steps: [
          sub,
          { kind: 'do', type: 'num', lab: X + SQ + ' + ?' + X + ' + ? = 0', raw: true, q: 'Move everything to one side: ' + X + SQ + ' + ?' + X + ' + ? = 0. Give the two numbers.', ans: [B, C], hint: 'Subtract ' + (m2 === 0 ? '' : term(m2, X, true)) + (m2 !== 0 && b2 ? ' and ' : '') + (b2 ? N(b2) : '') + ' from both sides.', why: eq(poly(1, B, C) + ' = 0'),
            trap: { v: others(B, [p + m2, m2 - p]).concat(others(C, [q + b2, b2 - q])), say: 'Subtract the line from the parabola: (' + N(p) + ' − ' + P(m2) + ')' + X + ' and ' + N(q) + ' − ' + P(b2) + '.' } },
          { kind: 'do', type: 'num', anyOrder: true, lab: X + ' =', q: 'Factor ' + poly(1, B, C) + ' = 0 and solve.', ans: [lo, hi], hint: 'Two numbers that multiply to ' + N(C) + ' and add to ' + N(B) + ' give the factors (' + X + ' − ' + v('r') + ')(' + X + ' − ' + v('s') + ').', why: eq(poly(1, B, C) + ' = (' + X + term(-lo, '', false) + ')(' + X + term(-hi, '', false) + ')') + eq(X + ' = ' + N(lo) + ' or ' + X + ' = ' + N(hi)),
            trap: { v: others(lo, [-lo, -hi]).filter(function (t) { return !close(t, hi); }), say: 'Each factor (' + X + ' − ' + v('r') + ') is zero when ' + X + ' = ' + v('r') + ': flip the sign in the bracket.' } },
          { kind: 'do', type: 'num', final: 1, lab: 'Solutions: ' + X + '₁, ' + Y + '₁, ' + X + '₂, ' + Y + '₂ =', q: 'Find ' + Y + ' for each ' + X + ' (use the line: it is easier). Smaller ' + X + ' first.', ownq: 'The solutions, smaller ' + X + ' first: ' + X + '₁, ' + Y + '₁, ' + X + '₂, ' + Y + '₂', ans: [lo, G(lo), hi, G(hi)], hint: Y + ' = ' + (m2 === 0 ? N(b2) : N(m2) + ' × ' + X + ' + ' + P(b2)) + ' at ' + X + ' = ' + N(lo) + ' and ' + N(hi) + '.', why: eq(pt(lo, G(lo)) + ' and ' + pt(hi, G(hi))) + eq('Check in the parabola: ' + N(F(lo)) + ' and ' + N(F(hi)) + ' ✓'),
            trap: { v: others(G(lo), [F(lo) + 1, -G(lo)]).concat(others(G(hi), [-G(hi)])), say: 'Substitute each ' + X + ' into ' + lineT(m2, b2) + '.' } }
        ],
        verify: function () { return close(F(lo), G(lo)) && close(F(hi), G(hi)) && close(lo * lo + B * lo + C, 0) && close(hi * hi + B * hi + C, 0); }
      };
    }
    // level 3: count the solutions with the discriminant
    var kind = R.pick([2, 1, 0]), a3 = 1, p3 = R.i(-4, 4), q3 = R.i(-5, 5), m3 = R.i(-3, 3), B3 = p3 - m3, b3, C3, D3;
    if (kind === 1) { if (B3 % 2) { m3 += m3 < 3 ? 1 : -1; B3 = p3 - m3; } C3 = B3 * B3 / 4; }
    else if (kind === 2) C3 = Math.floor(B3 * B3 / 4) - R.i(1, 6);
    else C3 = Math.floor(B3 * B3 / 4) + R.i(1, 6);
    b3 = q3 - C3; D3 = B3 * B3 - 4 * C3;
    var cnt = D3 > 0 ? 2 : D3 === 0 ? 1 : 0, label = ['No solutions: they never meet', 'One solution: the line just touches the parabola', 'Two solutions: they cross twice'];
    var fin = mc(R, [[label[cnt], null]].concat([2, 1, 0].filter(function (c) { return c !== cnt; }).map(function (c) { return [label[c], 'The discriminant is ' + N(D3) + (D3 > 0 ? ' (positive): two solutions.' : D3 === 0 ? ' (zero): one solution.' : ' (negative): no real solutions.')]; })),
      { kind: 'do', key: 'lq-count', final: 1, q: 'The discriminant is ' + N(D3) + '. How many solutions does the system have?', ownq: 'How many solutions does the system have?', hint: 'Positive: 2. Zero: 1. Negative: 0.', why: label[cnt] + '.' });
    return {
      q: 'Without solving, find how many solutions the system ' + Y + ' = ' + poly(1, p3, q3) + ' and ' + lineT(m3, b3) + ' has.',
      steps: [
        { kind: 'do', type: 'num', lab: X + SQ + ' + ?' + X + ' + ? = 0', raw: true, q: 'Set them equal and move everything to one side: ' + X + SQ + ' + ?' + X + ' + ? = 0.', ans: [B3, C3], hint: 'Subtract the line\'s ' + term(m3, X, true) + ' and ' + N(b3) + ' from the parabola.', why: eq(poly(1, p3, q3) + ' = ' + (m3 === 0 ? N(b3) : term(m3, X, true) + term(b3, '', false))) + eq(poly(1, B3, C3) + ' = 0'),
          trap: { v: others(B3, [p3 + m3]).concat(others(C3, [q3 + b3])), say: 'Subtract, don\'t add: ' + N(p3) + ' − ' + P(m3) + ' and ' + N(q3) + ' − ' + P(b3) + '.' } },
        { kind: 'do', type: 'num', lab: 'Discriminant =', q: 'The discriminant is ' + v('b') + SQ + ' − 4' + v('a') + v('c') + ' = ' + P(B3) + SQ + ' − 4 × 1 × ' + P(C3) + ' = ?', ans: [D3], hint: 'Square first, then subtract 4 × ' + P(C3) + '.', why: eq(P(B3) + SQ + ' − 4 × ' + P(C3) + ' = ' + (B3 * B3) + ' − ' + P(4 * C3) + ' = ' + N(D3)),
          trap: { v: others(D3, [B3 * B3 + 4 * C3, -B3 * B3 - 4 * C3, 2 * B3 - 4 * C3]), say: P(B3) + SQ + ' = ' + (B3 * B3) + ' (a square is never negative), then subtract 4 × ' + P(C3) + '.' } },
        fin
      ],
      verify: function () { var mn = C3 - B3 * B3 / 4; return (cnt === 2 ? mn < 0 : cnt === 1 ? close(mn, 0) : mn > 0) && fin.choices[fin.ans] === label[cnt] && close((p3 - m3), B3) && close(q3 - b3, C3); }
    };
  }

  SK[ID] = {
    id: ID, area: 'OA', name: 'Linear–quadratic systems', full: 'Systems of a line and a parabola',
    manip: manip, gen: function (level, R) { var p = gen(level, R); p.steps.forEach(function (s) { if (s.why) s.why = '<div>' + s.why + '</div>'; }); return p; },
    hook: {
      q: 'Two straight lines can meet at most once. How many times can a straight line meet a parabola?',
      choices: ['0, 1 or 2 times', 'Only once', 'Any number of times'], ans: 0,
      after: 'A line can miss a parabola, just touch it, or cut through it twice. Each meeting point is a solution of the system.'
    },
    notes: [
      { text: 'Set the parabola ' + Y + ' = ' + X + SQ + ' − 2 (k = −2) and the line ' + Y + ' = ' + X + ' (slope 1, intercept 0).',
        manip: { k: 0, m: 0, b: 3 }, blank: { type: 'manip', check: function (s) { return s.k === -2 && s.m === 1 && s.b === 0; }, ans: 'k −2, slope 1, intercept 0', fill: function (m) { m.set({ k: -2, m: 1, b: 0 }); }, no: 'Parabola k −2, line slope 1, intercept 0.' },
        keep: 'They cross at (−1, −1) and (2, 2): two solutions. Each one is on both graphs.' },
      { text: 'Algebra: ' + X + SQ + ' − 2 = ' + X + ' gives ' + X + SQ + ' − ' + X + ' − 2 = 0 = (' + X + ' − 2)(' + X + ' + 1).',
        blank: { type: 'type', text: 'x = {{0}} or x = {{1}}', ans: [2, -1], no: 'Each bracket is zero once: x = 2, x = −1.' },
        keep: 'Substitution: set the two ' + Y + '-expressions equal, make one side 0, then factor. ' + X + ' = {{0}} or {{1}}.' },
      { text: 'Each ' + X + ' needs its ' + Y + '. Use the line ' + Y + ' = ' + X + ' for ' + X + ' = 2.',
        blank: { type: 'type', text: 'y = {{0}}', ans: [2], no: 'y = x = 2.' },
        keep: 'Find ' + Y + ' by putting each ' + X + ' into the simpler equation (the line). A solution is a point (' + X + ', ' + Y + ').' },
      { text: 'Now make the line\'s intercept −3 (keep slope 1). How many solutions?',
        blank: { type: 'choose', choices: ['None: the line passes under the parabola', 'Two', 'One'], ans: 0, no: 'Look: do they meet?' },
        keep: 'A line can miss the parabola completely: no solutions.' },
      { text: 'For ' + X + SQ + ' − ' + X + ' + 1 = 0 the discriminant ' + v('b') + SQ + ' − 4' + v('a') + v('c') + ' is…',
        blank: { type: 'type', text: '1 − 4 = {{0}}', ans: [-3], no: '(−1)² − 4 × 1 × 1.' },
        keep: '<div class="eqbox">' + v('b') + SQ + ' − 4' + v('a') + v('c') + ' &gt; 0: 2 solutions; = 0: 1; &lt; 0: none</div> Here {{0}}: none.' },
      { text: 'Trap: Max finds ' + X + ' = 2 and ' + X + ' = −1 and stops. What is missing?',
        blank: { type: 'choose', choices: ['The y-values: a solution is a point', 'Nothing', 'A third solution'], ans: 0, no: 'The system has two unknowns.' },
        keep: 'Trap: finish with points, (2, 2) and (−1, −1), not just ' + X + '-values.' }
    ],
    example: {
      q: 'Solve ' + Y + ' = ' + X + SQ + ' + 1 and ' + Y + ' = 3' + X + ' − 1.',
      steps: [
        { type: 'mc', q: 'Set equal and tidy up:', choices: [X + SQ + ' − 3' + X + ' + 2 = 0', X + SQ + ' + 3' + X + ' = 0', X + SQ + ' − 3' + X + ' = 0'], ans: 0 },
        { type: 'num', q: 'The smaller ' + X + '?', ans: [1] },
        { type: 'num', q: 'Its ' + Y + '?', ans: [2] }
      ],
      whys: [eq(X + SQ + ' + 1 = 3' + X + ' − 1 → ' + X + SQ + ' − 3' + X + ' + 2 = 0'), eq('(' + X + ' − 1)(' + X + ' − 2) = 0: ' + X + ' = 1 or 2'), eq(Y + ' = 3 × 1 − 1 = 2, and 3 × 2 − 1 = 5: (1, 2) and (2, 5)')]
    },
    summaryTitle: 'Linear–quadratic systems'
  };
})();
