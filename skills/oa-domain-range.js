/* Skill: Domain and range (oa-domain-range). Algebra 1 extension (past the MAP map).
   Built for the Sandy Flats skill engine (warmup-engine.js) with the shared graph helper skills/x-plot.js: fill-in notes
   with a graph manipulative (a piece of y = x + 1 or y = x² − 4 between two ends you move, each end closed or open;
   the domain (blue, along the x-axis) and the range (orange, up the y-axis) are shaded and written as inequalities
   live), guided practice in decide / do steps, then On your own.
   level 1: read the domain and range of a line segment. level 2: a piece of a parabola with an open end: write both as
   inequalities. level 3 (stretch): the domain and range of y = √(x − p) + q, then a sensible domain in a context.
   Every answer is computed, then checked a second, independent way (sampling the function across its domain). */
(function () {
  'use strict';
  var ID = 'oa-domain-range', SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; }, XP = window.SFA_XPLOT;
  if (!XP) return;
  var N = XP.N, P = XP.P, others = XP.others, mc = XP.mc, close = XP.close;
  var v = function (s) { return '<i class="mv">' + s + '</i>'; }, X = v('x'), Y = v('y'), SQ = '<sup>2</sup>';
  function eq(h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; }
  var DOM = function (h) { return '<span class="xp-run">' + h + '</span>'; }, RNG = function (h) { return '<span class="xp-rise">' + h + '</span>'; };
  // lo ≤ V < hi style text: lc / hc say whether each end is included
  function ineq(V, lo, lc, hi, hc) { return N(lo) + (lc ? ' ≤ ' : ' &lt; ') + V + (hc ? ' ≤ ' : ' &lt; ') + N(hi); }
  // min and max of f over [a, b] (with the vertex at vx if it is inside), and whether each is reached
  function extent(f, a, ac, b, bc, vx) {
    var c = [{ y: f(a), on: ac }, { y: f(b), on: bc }];
    if (vx != null && vx > a && vx < b) c.push({ y: f(vx), on: true });
    var lo = Math.min.apply(null, c.map(function (q) { return q.y; })), hi = Math.max.apply(null, c.map(function (q) { return q.y; }));
    return { lo: lo, hi: hi, loOn: c.some(function (q) { return close(q.y, lo) && q.on; }), hiOn: c.some(function (q) { return close(q.y, hi) && q.on; }) };
  }

  /* ---------------- the manipulative ----------------
     cfg: { kind: 'line' | 'sq', a, b, ac, bc } — the piece from x = a to x = b; ac / bc: 1 closed, 0 open. still: hidden. */
  var KF = { line: function (x) { return x + 1; }, sq: function (x) { return x * x - 4; } };
  function draw(st) {
    var f = KF[st.kind], a = Math.min(st.a, st.b), b = Math.max(st.a, st.b), name = st.kind === 'sq' ? Y + ' = ' + X + SQ + ' − 4' : Y + ' = ' + X + ' + 1';
    var c = { x: [-5.5, 5.5], y: [-5.5, 7.5], step: [1, 1], curves: [], pts: [], segs: [] };
    if (a === b) return { svg: XP.svg(c), read: 'Move the ends apart so the piece has some width.' };
    var e = extent(f, a, st.ac, b, st.bc, st.kind === 'sq' ? 0 : null);
    c.segs.push({ p: [a, -5.3], q: [b, -5.3], c: 'c4', wd: 7 }, { p: [-5.3, e.lo], q: [-5.3, e.hi], c: 'c3', wd: 7 });
    c.curves.push({ f: f, c: 'c1', from: a, to: b });
    c.pts.push({ x: a, y: f(a), c: 'c1', open: !st.ac }, { x: b, y: f(b), c: 'c1', open: !st.bc });
    c.aria = 'A piece of the graph of ' + name.replace(/<[^>]+>/g, '') + ' from x = ' + a + ' to x = ' + b + '.';
    return { svg: XP.svg(c), read: name + '. ' + DOM('Domain: ' + ineq(X, a, st.ac, b, st.bc)) + ' (the ' + X + '-values used).<br>' + RNG('Range: ' + ineq(Y, e.lo, e.loOn, e.hi, e.hiOn)) + ' (the ' + Y + '-values you get). An open dot leaves its value out.' };
  }
  function manip(cfg) {
    cfg = cfg || {};
    var st = { kind: cfg.kind || 'line', a: cfg.a == null ? -2 : cfg.a, b: cfg.b == null ? 3 : cfg.b, ac: cfg.ac == null ? 1 : cfg.ac, bc: cfg.bc == null ? 1 : cfg.bc };
    return XP.live(cfg, st, [{ key: 'kind', opts: [['line', 'y = x + 1'], ['sq', 'y = x² − 4']] }, { key: 'a', label: 'left end x =', lo: -5, hi: 5 }, { key: 'ac', opts: [[1, '● closed'], [0, '○ open']] }, { key: 'b', label: 'right end x =', lo: -5, hi: 5 }, { key: 'bc', opts: [[1, '● closed'], [0, '○ open']] }], draw);
  }

  // the four ways to write lo ? V ? hi, the right one first, each wrong one with why
  function ineqChoices(V, lo, lc, hi, hc, what) {
    var right = ineq(V, lo, lc, hi, hc), out = [[right, null]];
    [[!lc, hc], [lc, !hc], [!lc, !hc]].forEach(function (o) { var t = ineq(V, lo, o[0], hi, o[1]); if (t !== right && out.length < 3) out.push([t, 'Check each end: a closed dot (or a value that is reached) uses ≤; an open dot uses &lt;. ' + what]); });
    return out;
  }

  /* ---------------- the problems ---------------- */
  function gen(level, R) {
    if (level === 1) {
      var m = R.pick([-2, -1, 1, 2]), c0 = R.i(-3, 3), a = R.i(-5, 0), b = a + R.i(2, 5), f = function (x) { return m * x + c0; }, fa = f(a), fb = f(b), lo = Math.min(fa, fb), hi = Math.max(fa, fb);
      var what = mc(R, [['All the ' + X + '-values the graph uses', null], ['All the ' + Y + '-values the graph reaches', 'That is the range. The domain is about inputs, ' + X + '.'], ['Where the graph crosses the axes', 'Those are intercepts. The domain is every ' + X + '-value from one end to the other.']],
        { kind: 'decide', key: 'dr-what', q: 'The domain of a graph is…', hint: 'Domain: inputs. Range: outputs.', why: 'Domain: the ' + X + '-values (left to right). Range: the ' + Y + '-values (bottom to top).' });
      return {
        q: 'The graph is a straight piece from (' + N(a) + ', ' + N(fa) + ') to (' + N(b) + ', ' + N(fb) + '), both ends included. Find its domain and its range.',
        fig: XP.fig({ x: [-6.5, 6.5], y: [Math.min(-2, lo - 2), Math.max(2, hi + 2)], step: [1, 1], labStep: hi - lo > 12 ? [1, 2] : [1, 1], curves: [{ f: f, c: 'c1', from: a, to: b }], pts: [{ x: a, y: fa, c: 'c1', t: '(' + N(a) + ', ' + N(fa) + ')' }, { x: b, y: fb, c: 'c1', t: '(' + N(b) + ', ' + N(fb) + ')' }], aria: 'A line segment from (' + a + ', ' + fa + ') to (' + b + ', ' + fb + ').' }),
        steps: [
          what,
          { kind: 'do', type: 'num', final: 1, lab: 'Domain: from ' + X + ' =, to ' + X + ' =', q: 'From which ' + X + ' to which ' + X + ' does the graph go?', ownq: 'The domain: the smallest and largest ' + X + '-values', ans: [a, b], hint: 'Read the ' + X + '-coordinates of the two ends, left one first.', why: eq(DOM(ineq(X, a, 1, b, 1))),
            trap: { v: others(a, [lo, fa]).concat(others(b, [hi, fb])), say: 'Those are ' + Y + '-values. The domain uses the ' + X + '-coordinates of the ends.' } },
          { kind: 'do', type: 'num', final: 1, lab: 'Range: from ' + Y + ' =, to ' + Y + ' =', q: 'From which ' + Y + ' to which ' + Y + ' does the graph reach?', ownq: 'The range: the smallest and largest ' + Y + '-values', ans: [lo, hi], hint: 'The lowest point and the highest point. ' + (m < 0 ? 'The line goes down, so the left end is the highest.' : ''), why: eq(RNG(ineq(Y, lo, 1, hi, 1))),
            trap: { v: others(lo, [a, fa === lo ? null : fa]).concat(others(hi, [b, fb === hi ? null : fb])), say: 'Smallest ' + Y + ' first: ' + N(lo) + ' up to ' + N(hi) + '.' } }
        ],
        verify: function () { var s = []; for (var x = a; x <= b + 1e-9; x += 0.25) s.push(f(x)); return close(Math.min.apply(null, s), lo) && close(Math.max.apply(null, s), hi) && what.choices[what.ans].indexOf(X + '-values') > 0; }
      };
    }
    if (level === 2) {
      var h = R.i(-2, 2), k = R.i(-5, -1), up = R.f() < 0.5 ? 1 : -1, g = function (x) { return up * (x - h) * (x - h) + k * up; };
      var a2 = h - R.i(1, 3), b2 = h + R.i(1, 3), openL = R.f() < 0.5, ac = openL ? 0 : 1, bc = openL ? 1 : 0;
      if (Math.abs(g(a2) - g(b2)) < 1e-9) b2++;
      var e = extent(g, a2, ac, b2, bc, h), vy = g(h);
      var dch = ineqChoices(X, a2, ac, b2, bc, 'The ' + (openL ? 'left' : 'right') + ' end is open.');
      var dq = mc(R, dch, { kind: 'do', key: 'dr-dom', final: 1, raw: true, q: 'Which is the domain?', ownq: 'The domain of the graph', hint: 'Left end ' + X + ' = ' + N(a2) + (ac ? ' (closed)' : ' (open)') + ', right end ' + X + ' = ' + N(b2) + (bc ? ' (closed)' : ' (open)') + '.', why: DOM(ineq(X, a2, ac, b2, bc)) });
      var rch = ineqChoices(Y, e.lo, e.loOn, e.hi, e.hiOn, 'A value at the vertex is always reached; a value only at an open end is not.');
      var rq = mc(R, rch, { kind: 'do', key: 'dr-rng', final: 1, raw: true, q: 'Which is the range?', ownq: 'The range of the graph', hint: 'Lowest ' + Y + ' and highest ' + Y + '. Is each one reached at a closed dot or the vertex, or only at an open dot?', why: RNG(ineq(Y, e.lo, e.loOn, e.hi, e.hiOn)) });
      return {
        q: 'The graph is a piece of a parabola with vertex (' + N(h) + ', ' + N(vy) + '). It runs from ' + X + ' = ' + N(a2) + ' to ' + X + ' = ' + N(b2) + '; the ' + (openL ? 'left' : 'right') + ' end is an open dot. Find the domain and range.',
        fig: XP.fig({ x: [-6.5, 6.5], y: [Math.min(-1, e.lo - 1.5), Math.max(1, e.hi + 1.5)], step: [1, 1], labStep: e.hi - e.lo > 12 ? [1, 2] : [1, 1], curves: [{ f: g, c: 'c1', from: a2, to: b2 }], pts: [{ x: a2, y: g(a2), c: 'c1', open: !ac, t: '(' + N(a2) + ', ' + N(g(a2)) + ')' }, { x: b2, y: g(b2), c: 'c1', open: !bc, t: '(' + N(b2) + ', ' + N(g(b2)) + ')' }, { x: h, y: vy, c: 'c2', t: 'vertex', below: up > 0 }], aria: 'A piece of a parabola with one open end.' }),
        steps: [
          dq,
          { kind: 'do', type: 'num', lab: 'Lowest ' + Y + ', highest ' + Y + ' =', q: 'What are the lowest and the highest ' + Y + '-values on the piece (reached or not)?', ans: [e.lo, e.hi], hint: 'Check the vertex and both ends: ' + Y + ' = ' + N(vy) + ', ' + N(g(a2)) + ', ' + N(g(b2)) + '.', why: eq('Vertex ' + N(vy) + ', ends ' + N(g(a2)) + ' and ' + N(g(b2)) + ': from ' + N(e.lo) + ' to ' + N(e.hi)),
            trap: { v: others(e.lo, [Math.min(g(a2), g(b2))]).concat(others(e.hi, [Math.max(g(a2), g(b2))])), say: 'The vertex is on the piece, so it counts: it is the ' + (up > 0 ? 'lowest' : 'highest') + ' point, ' + N(vy) + '.' } },
          rq
        ],
        verify: function () { var s = []; for (var x = a2; x <= b2 + 1e-9; x += 0.125) s.push(g(x)); return close(Math.min.apply(null, s), e.lo) && close(Math.max.apply(null, s), e.hi) && dq.choices[dq.ans] === ineq(X, a2, ac, b2, bc) && rq.choices[rq.ans] === ineq(Y, e.lo, e.loOn, e.hi, e.hiOn) && new Set(rq.choices).size === rq.choices.length; }
      };
    }
    // level 3: a square root function, then a domain in context
    var p3 = R.i(-4, 4), q3 = R.i(-4, 4), r = function (x) { return Math.sqrt(x - p3) + q3; };
    var nameR = Y + ' = √' + (p3 ? '(' + X + (p3 > 0 ? ' − ' + p3 : ' + ' + (-p3)) + ')' : X) + (q3 > 0 ? ' + ' + q3 : q3 < 0 ? ' − ' + (-q3) : '');
    var cost = R.pick([3, 4, 5, 6, 8]), money = cost * R.i(4, 9) + R.i(0, cost - 1), nmax = Math.floor(money / cost);
    var ctx = mc(R, [['Whole numbers from 0 to ' + nmax, null], ['All numbers from 0 to ' + N(money / cost === nmax ? nmax : Math.round(money / cost * 100) / 100), 'You can\'t buy part of a ticket: only whole numbers make sense.'], ['All whole numbers, 0, 1, 2, 3, …', 'You have only $' + money + ', so you can\'t buy more than ' + nmax + '.']],
      { kind: 'decide', key: 'dr-ctx', q: 'Part 2: what is a sensible domain for ' + v('n') + ', the number of tickets?', hint: 'Can ' + v('n') + ' be 2.5? Can it be 100?', why: 'Tickets come in whole numbers, and $' + money + ' ÷ $' + cost + ' allows at most ' + nmax + '.' });
    return {
      q: 'Part 1: find the domain and range of ' + nameR + '.<br>Part 2: tickets cost $' + cost + ' each and you have $' + money + '. The total cost is ' + v('C') + '(' + v('n') + ') = ' + cost + v('n') + '. What are the sensible domain and range?',
      fig: XP.fig({ x: [-6.5, 10.5], y: [-6, 8], step: [1, 1], labStep: [2, 2], curves: [{ f: r, c: 'c1', from: p3, to: 10.5, n: 400 }], pts: [{ x: p3, y: q3, c: 'c1', t: '(' + N(p3) + ', ' + N(q3) + ')' }], aria: 'The graph of a square root function starting at (' + p3 + ', ' + q3 + ') and rising to the right.' }),
      steps: [
        { kind: 'decide', key: 'dr-sqrt', type: 'mc', q: 'Why does the graph start at ' + X + ' = ' + N(p3) + '?', choices: ['You can\'t take the square root of a negative number', 'Graphs always start on the axis', 'There is no square root of 0'], ans: 0, trap: [{ choice: 1, say: 'This one starts where ' + X + (p3 > 0 ? ' − ' + p3 : p3 < 0 ? ' + ' + (-p3) : '') + ' becomes 0.' }, { choice: 2, say: '√0 = 0 is fine. The problem is below that: negatives have no real square root.' }], hint: 'Try ' + X + ' = ' + N(p3 - 1) + ': what is under the root?', why: 'The inside must be 0 or more: ' + X + (p3 > 0 ? ' − ' + p3 : p3 < 0 ? ' + ' + (-p3) : '') + ' ≥ 0.' },
        { kind: 'do', type: 'num', final: 1, lab: 'Domain: ' + X + ' ≥', q: 'The domain is ' + X + ' ≥ ?', ownq: 'The domain of ' + nameR + ' is ' + X + ' ≥ ?', ans: [p3], hint: 'Set the inside ≥ 0 and solve.', why: eq(DOM(X + ' ≥ ' + N(p3))), trap: { v: others(p3, [-p3, q3]), say: 'The inside is 0 when ' + X + ' = ' + N(p3) + '.' } },
        { kind: 'do', type: 'num', final: 1, lab: 'Range: ' + Y + ' ≥', q: 'The smallest square root is 0. So the range is ' + Y + ' ≥ ?', ownq: 'The range of ' + nameR + ' is ' + Y + ' ≥ ?', ans: [q3], hint: '√ is never negative, so the least ' + Y + ' is 0 ' + (q3 < 0 ? '− ' + (-q3) : '+ ' + q3) + '.', why: eq(RNG(Y + ' ≥ ' + N(q3))), trap: { v: others(q3, [-q3, p3, 0]), say: 'The lowest point is the start, (' + N(p3) + ', ' + N(q3) + '): ' + Y + ' ≥ ' + N(q3) + '.' } },
        ctx,
        { kind: 'do', type: 'num', final: 1, lab: 'Largest cost =', unit: 'dollars', q: 'The range is the possible costs: 0, ' + cost + ', ' + (2 * cost) + ', … up to what?', ownq: 'The largest value in the range of ' + v('C') + '(' + v('n') + ')', ans: [cost * nmax], hint: v('C') + '(' + nmax + ') = ' + cost + ' × ' + nmax + '.', why: eq(v('C') + '(' + nmax + ') = ' + (cost * nmax) + ' dollars (not ' + money + ': that isn\'t a multiple of ' + cost + ')'),
          trap: { v: others(cost * nmax, [money, nmax]), say: 'Costs come in steps of $' + cost + '. The most you can spend is ' + cost + ' × ' + nmax + '.' } }
      ],
      verify: function () { return isNaN(r(p3 - 0.01)) && close(r(p3), q3) && r(p3 + 4) > q3 && cost * nmax <= money && cost * (nmax + 1) > money && ctx.choices[ctx.ans].indexOf('Whole numbers') === 0; }
    };
  }

  SK[ID] = {
    id: ID, area: 'OA', name: 'Domain and range', full: 'Domain and range of a function',
    manip: manip, gen: function (level, R) { var p = gen(level, R); p.steps.forEach(function (s) { if (s.why) s.why = '<div>' + s.why + '</div>'; }); return p; },
    hook: {
      q: 'A vending machine takes $1, $2 or $5 and gives back a snack. Could you put in $3.70?',
      choices: ['No: only $1, $2 or $5 are allowed inputs', 'Yes: any amount works', 'Only if it gives change'], ans: 0,
      after: 'The inputs a function allows are its <b>domain</b>. The outputs you can get are its <b>range</b>.'
    },
    notes: [
      { text: 'Set the piece of ' + Y + ' = ' + X + ' + 1 from ' + X + ' = −2 to ' + X + ' = 3, both ends closed.',
        manip: { kind: 'line', a: 0, b: 1 }, blank: { type: 'manip', check: function (s) { return s.kind === 'line' && Math.min(s.a, s.b) === -2 && Math.max(s.a, s.b) === 3 && s.ac === 1 && s.bc === 1; }, ans: 'from −2 to 3, closed', fill: function (m) { m.set({ kind: 'line', a: -2, b: 3, ac: 1, bc: 1 }); }, no: 'Choose y = x + 1, then left end −2 and right end 3, both closed.' },
        keep: DOM('Domain') + ': the ' + X + '-values the graph uses, read left to right: −2 ≤ ' + X + ' ≤ 3.' },
      { text: 'The ' + Y + '-values go from −2 + 1 to 3 + 1. The range is…',
        blank: { type: 'type', text: '{{0}} ≤ y ≤ {{1}}', ans: [-1, 4], no: 'Lowest y = −1, highest y = 4.' },
        keep: RNG('Range') + ': the ' + Y + '-values the graph reaches, bottom to top: {{0}} ≤ ' + Y + ' ≤ {{1}}.' },
      { text: 'Make the right end open. What changes?',
        blank: { type: 'choose', choices: ['x = 3 and y = 4 are left out: < instead of ≤', 'Nothing', 'The graph gets longer'], ans: 0, no: 'An open dot means that point is not on the graph.' },
        keep: 'Closed dot ● → ≤ (included). Open dot ○ → &lt; (left out). Domain −2 ≤ ' + X + ' &lt; 3, range −1 ≤ ' + Y + ' &lt; 4.' },
      { text: 'Switch to ' + Y + ' = ' + X + SQ + ' − 4 from −2 to 3. The lowest point is the vertex (0, −4), not an end.',
        blank: { type: 'type', text: 'range: {{0}} ≤ y ≤ {{1}}', ans: [-4, 5], no: 'Vertex y = −4; the highest end is x = 3: 9 − 4 = 5.' },
        keep: 'Trap: for a curve, check the vertex as well as the ends. Here the range is {{0}} ≤ ' + Y + ' ≤ {{1}}.' },
      { text: 'What is the domain of ' + Y + ' = √' + X + '?',
        blank: { type: 'choose', choices: ['x ≥ 0: no square roots of negatives', 'All numbers', 'x > 0'], ans: 0, no: '√0 = 0 is fine; √(−1) is not a real number.' },
        keep: 'Square roots: the inside must be ≥ 0. ' + Y + ' = √' + X + ' has domain ' + X + ' ≥ 0 and range ' + Y + ' ≥ 0.' },
      { text: 'Tickets cost $5. Can the number of tickets be 2.5?',
        blank: { type: 'choose', choices: ['No: in context the domain is whole numbers', 'Yes', 'Only on weekends'], ans: 0, no: 'You can\'t buy half a ticket.' },
        keep: 'In a context the domain is what makes sense: whole numbers for counts, no negatives for time or length.' }
    ],
    example: {
      q: 'A graph is a straight piece from (−3, 5) to (2, −5), with (−3, 5) included and (2, −5) an open dot. Write the domain and range.',
      steps: [
        { type: 'mc', q: 'Domain?', choices: ['−3 ≤ x &lt; 2', '−3 &lt; x ≤ 2', '−5 &lt; x ≤ 5'], ans: 0 },
        { type: 'mc', q: 'Range?', choices: ['−5 &lt; y ≤ 5', '−5 ≤ y ≤ 5', '−3 ≤ y &lt; 2'], ans: 0 }
      ],
      whys: ['x from −3 (included) to 2 (open).', 'y from −5 (at the open end, so left out) up to 5 (included).']
    },
    summaryTitle: 'Domain and range'
  };
})();
