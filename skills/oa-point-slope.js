/* Skill: Point-slope form and the line through two points (oa-point-slope). Algebra 1 extension (past the MAP map).
   Built for the Sandy Flats skill engine (warmup-engine.js) with the shared graph helper skills/x-plot.js: fill-in notes
   with a two-point grid manipulative (move A and B; the slope staircase, the point-slope form through A and the
   slope-intercept form update live; run is blue, rise orange), guided practice in decide / do steps, then On your own.
   level 1: slope and a point → point-slope form → y = mx + b. level 2: two points → slope → equation, and why either
   point gives the same line. level 3 (stretch): two points → standard form Ax + By = C and the x-intercept.
   Every answer is computed, then checked a second, independent way (each given point substituted back in). */
(function () {
  'use strict';
  var ID = 'oa-point-slope', SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; }, XP = window.SFA_XPLOT;
  if (!XP) return;
  var N = XP.N, P = XP.P, val = XP.val, red = XP.red, gcd = XP.gcd, mc = XP.mc, others = XP.others;
  var v = function (s) { return '<i class="mv">' + s + '</i>'; }, X = v('x'), Y = v('y'), M = v('m'), B = v('b');
  function eq(h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; }
  var pt = function (x, y) { return '(' + N(x) + ', ' + N(y) + ')'; };
  var RISE = function (h) { return '<span class="xp-rise">' + h + '</span>'; }, RUN = function (h) { return '<span class="xp-run">' + h + '</span>'; };
  // "y − y₁" written simply: y − 3, y + 3, y
  function yPart(y1) { return y1 === 0 ? Y : Y + (y1 < 0 ? ' + ' + N(-y1) : ' − ' + N(y1)); }
  function xPart(x1) { return x1 === 0 ? X : '(' + X + (x1 < 0 ? ' + ' + N(-x1) : ' − ' + N(x1)) + ')'; }
  // the slope as a coefficient: 2, −, (blank for 1), ½ stacked
  function coef(n, d) { var r = red(n, d); if (r[1] === 1 && Math.abs(r[0]) === 1) return r[0] < 0 ? '−' : ''; return val(r[0], r[1]); }
  // point-slope form: y − y₁ = m(x − x₁)
  function ps(n, d, x1, y1) { return yPart(y1) + ' = ' + coef(n, d) + xPart(x1); }
  // slope-intercept form y = mx + b with m = n/d, b = bn/bd
  function si(n, d, bn, bd) {
    var b = red(bn, bd || 1), s = Y + ' = ' + coef(n, d) + X;
    return b[0] === 0 ? s : s + (b[0] < 0 ? ' − ' : ' + ') + val(Math.abs(b[0]), b[1]);
  }
  function fx(f) { return Math.abs(f - Math.round(f)) < 1e-9 ? Math.round(f) : f; }

  /* ---------------- the manipulative: two points on a grid ----------------
     cfg: { a: [x, y], b: [x, y] } (default A(1, 3), B(3, 7)); buttons move each coordinate. still: hidden. */
  function draw(st) {
    var ax = st.ax, ay = st.ay, bx = st.bx, by = st.by, run = bx - ax, rise = by - ay, c = { x: [-7, 7], y: [-7, 7], pts: [], segs: [], curves: [] };
    c.pts.push({ x: ax, y: ay, t: 'A' + pt(ax, ay).replace('−', '-'), c: 'c1' }, { x: bx, y: by, t: 'B' + pt(bx, by).replace('−', '-'), c: 'c2' });
    if (run === 0 && rise === 0) return { svg: XP.svg(c), read: 'A and B are the same point: move one of them.' };
    if (run === 0) { c.vlines = [{ x: ax, c: 'c5', dash: false }]; c.aria = 'A vertical line through A and B.'; return { svg: XP.svg(c), read: 'A vertical line: the run is 0, so the slope is undefined. Its equation is ' + X + ' = ' + N(ax) + '.' }; }
    var m = rise / run;
    c.curves.push({ f: function (x) { return ay + m * (x - ax); }, c: 'c5' });
    c.segs.push({ p: [ax, ay], q: [bx, ay], c: 'c4', arrow: true }); if (rise) c.segs.push({ p: [bx, ay], q: [bx, by], c: 'c3', arrow: true });
    c.aria = 'The line through A ' + pt(ax, ay) + ' and B ' + pt(bx, by) + ', with a run of ' + run + ' and a rise of ' + rise + '.';
    var r = red(rise, run), bnum = ay * run - rise * ax;   // b = ay − m·ax = (ay·run − rise·ax) / run
    return { svg: XP.svg(c), read: M + ' = ' + XP.fr(RISE(N(rise)), RUN(N(run))) + (r[1] !== run || r[0] !== rise ? ' = ' + val(r[0], r[1]) : '') + '&nbsp;&nbsp; Through A: ' + ps(rise, run, ax, ay) + '&nbsp;&nbsp; So ' + si(rise, run, bnum, run) };
  }
  function manip(cfg) {
    cfg = cfg || {};
    var a = cfg.a || [1, 3], b = cfg.b || [3, 7], st = { ax: a[0], ay: a[1], bx: b[0], by: b[1] };
    return XP.live(cfg, st, [{ key: 'ax', label: 'A: x', lo: -6, hi: 6 }, { key: 'ay', label: 'y', lo: -6, hi: 6 }, { key: 'bx', label: 'B: x', lo: -6, hi: 6 }, { key: 'by', label: 'y', lo: -6, hi: 6 }], draw);
  }
  function figOf(pts, line) {
    var c = { x: [-8, 8], y: [-8, 8], pts: pts.map(function (p, i) { return { x: p[0], y: p[1], t: (p[2] || '') + pt(p[0], p[1]).replace(/−/g, '-'), c: i ? 'c2' : 'c1' }; }) };
    if (line) c.curves = [{ f: line, c: 'c5', dash: true }];
    c.aria = 'The points ' + pts.map(function (p) { return pt(p[0], p[1]); }).join(' and ') + ' on a grid.';
    return XP.fig(c);
  }

  /* ---------------- the problems ---------------- */
  function gen(level, R) {
    if (level === 1) {
      var m = R.pick([-4, -3, -2, 2, 3, 4, 5]), x1 = R.pick([-4, -3, -2, -1, 1, 2, 3, 4]), y1 = R.i(-6, 6), b = y1 - m * x1, x2 = x1 + R.pick([2, 3, -2]), y2 = m * x2 + b;
      if (y1 === 0 || Math.abs(y1) === Math.abs(x1)) { y1 = Math.abs(x1) === 5 ? 2 : 5 * (y1 < 0 ? -1 : 1); b = y1 - m * x1; y2 = m * x2 + b; }
      var form = mc(R, [[ps(m, 1, x1, y1), null], [yPart(-y1) + ' = ' + coef(m, 1) + xPart(-x1), 'The form is ' + Y + ' <b>minus</b> ' + Y + '₁ and ' + X + ' <b>minus</b> ' + X + '₁: the signs flip from the point\'s.'], [yPart(x1) + ' = ' + coef(m, 1) + xPart(y1), 'The ' + Y + '-value goes with ' + Y + ', the ' + X + '-value with ' + X + '.']],
        { kind: 'decide', key: 'ps-form', q: 'Which is the line with slope ' + N(m) + ' through ' + pt(x1, y1) + ', in point-slope form ' + Y + ' − ' + Y + '₁ = ' + M + '(' + X + ' − ' + X + '₁)?', hint: 'Put ' + X + '₁ = ' + N(x1) + ' and ' + Y + '₁ = ' + N(y1) + ' into ' + Y + ' − ' + Y + '₁ = ' + M + '(' + X + ' − ' + X + '₁).', why: eq(Y + ' − ' + P(y1) + ' = ' + N(m) + '(' + X + ' − ' + P(x1) + ')') + eq(ps(m, 1, x1, y1)) });
      return {
        q: 'Write the equation of the line with slope ' + N(m) + ' through the point ' + pt(x1, y1) + ', first in point-slope form, then as ' + Y + ' = ' + M + X + ' + ' + B + '.',
        fig: figOf([[x1, y1, 'P']]),
        steps: [
          form,
          { kind: 'do', type: 'num', final: 1, lab: B + ' =', q: 'Distribute and get ' + Y + ' alone: ' + ps(m, 1, x1, y1) + '. What is ' + B + '?', ans: [b], hint: 'Multiply out the bracket, then ' + (y1 < 0 ? 'subtract ' + N(-y1) : 'add ' + N(y1)) + ' on both sides.', why: eq(ps(m, 1, x1, y1)) + eq(yPart(y1) + ' = ' + N(m) + X + (-m * x1 < 0 ? ' − ' : ' + ') + N(Math.abs(m * x1))) + eq(si(m, 1, b, 1)),
            trap: [{ v: others(b, [y1 + m * x1]), say: 'Watch the sign: ' + N(m) + ' × ' + P(-x1) + ' is ' + N(-m * x1) + '.' }, { v: others(b, [-m * x1, m * x1 - y1]), say: 'Don\'t forget to move the ' + N(y1) + ' over: ' + (y1 < 0 ? 'subtract ' + N(-y1) : 'add ' + N(y1)) + ' on both sides.' }] },
          { kind: 'do', type: 'num', final: 1, lab: Y + ' =', q: 'Use your equation ' + si(m, 1, b, 1) + ': on this line, what is ' + Y + ' when ' + X + ' = ' + N(x2) + '?', ans: [y2], hint: 'Put ' + N(x2) + ' in for ' + X + '.', why: eq(Y + ' = ' + N(m) + ' × ' + P(x2) + (b < 0 ? ' − ' + N(-b) : b ? ' + ' + N(b) : '')) + eq(Y + ' = ' + N(y2)),
            trap: { v: others(y2, [m * x2 - b, m + x2 + b]), say: 'Multiply ' + N(m) + ' × ' + P(x2) + ' first, then ' + (b < 0 ? 'subtract ' + N(-b) : 'add ' + N(b)) + '.' } }
        ],
        verify: function () { return y1 === m * x1 + b && y2 - y1 === m * (x2 - x1) && form.choices[form.ans] === ps(m, 1, x1, y1); }
      };
    }
    if (level === 2) {
      // m = n/d (d = 1, 2 or 3); x-values multiples of d so b is whole
      var d = R.pick([1, 1, 2, 3]), n = R.pick(d === 1 ? [-3, -2, 2, 3, 4] : d === 2 ? [-3, -1, 1, 3, 5] : [-2, -1, 1, 2, 4]), ax = d * R.pick([-2, -1, 1, 2]), b2 = R.i(-5, 5), ay = n * ax / d + b2, j = R.pick([1, 2, -1, -2]);
      if (d === 1 && Math.abs(j) === 1) j *= 2;
      var bx = ax + d * j, by = ay + n * j, run = bx - ax, rise = by - ay;
      var slopeQ = mc(R, [[XP.fr(Y + '₂ − ' + Y + '₁', X + '₂ − ' + X + '₁') + ' = ' + XP.fr(RISE(N(by) + ' − ' + P(ay)), RUN(N(bx) + ' − ' + P(ax))), null], [XP.fr(X + '₂ − ' + X + '₁', Y + '₂ − ' + Y + '₁') + ' = ' + XP.fr(N(bx) + ' − ' + P(ax), N(by) + ' − ' + P(ay)), 'Slope is rise over run: change in ' + Y + ' on top.'], [XP.fr(Y + '₂ − ' + Y + '₁', X + '₁ − ' + X + '₂') + ' = ' + XP.fr(N(by) + ' − ' + P(ay), N(ax) + ' − ' + P(bx)), 'Subtract in the same order on top and bottom (B − A both times), or the sign comes out wrong.']],
        { kind: 'decide', key: 'ps-slope', q: 'How do you find the slope from A' + pt(ax, ay) + ' to B' + pt(bx, by) + '?', hint: 'Slope = change in ' + Y + ' ÷ change in ' + X + ', in the same order.', why: 'Rise over run, B minus A on top and bottom.' });
      var mr = red(rise, run), formA = mc(R, [[ps(rise, run, ax, ay), null], [ps(run, rise, ax, ay), 'That uses run ÷ rise. The slope is ' + val(rise, run) + '.'], [yPart(-ay) + ' = ' + coef(rise, run) + xPart(-ax), 'Point-slope uses ' + Y + ' − ' + Y + '₁ and ' + X + ' − ' + X + '₁: the signs flip from the point\'s.']],
        { kind: 'do', key: 'ps-formA', q: 'Which equation is in point-slope form through A?', hint: 'Use ' + M + ' = ' + val(rise, run) + ' and the point A' + pt(ax, ay) + '.', why: eq(ps(rise, run, ax, ay)) });
      return {
        q: 'Write the equation of the line through A' + pt(ax, ay) + ' and B' + pt(bx, by) + ' as ' + Y + ' = ' + M + X + ' + ' + B + '.',
        fig: figOf([[ax, ay, 'A'], [bx, by, 'B']]),
        steps: [
          slopeQ,
          { kind: 'do', type: 'num', final: 1, frac: true, lab: M + ' =', q: 'Find the slope ' + M + '.', ans: [rise / run], hint: 'Change in ' + Y + ': ' + N(by) + ' − ' + P(ay) + '. Change in ' + X + ': ' + N(bx) + ' − ' + P(ax) + '.', why: eq(M + ' = ' + XP.fr(RISE(N(rise)), RUN(N(run)))) + (mr[1] !== run || mr[0] !== rise ? eq(M + ' = ' + val(rise, run)) : ''),
            trap: [{ v: others(rise / run, [run / rise]), say: 'That is run ÷ rise. Put the change in ' + Y + ' on top.' }, { v: others(rise / run, [-rise / run]), say: 'Check the sign: from A to B, ' + Y + ' goes ' + (rise > 0 ? 'up' : 'down') + ' as ' + X + ' goes ' + (run > 0 ? 'right' : 'left') + '.' }] },
          formA,
          { kind: 'do', type: 'num', final: 1, lab: B + ' =', q: 'Get ' + Y + ' alone: what is ' + B + ' in ' + Y + ' = ' + coef(rise, run) + X + ' + ' + B + '?', ans: [b2], hint: 'Or put A into ' + Y + ' = ' + coef(rise, run) + X + ' + ' + B + ': ' + N(ay) + ' = ' + val(rise, run) + ' × ' + P(ax) + ' + ' + B + '.', why: eq(N(ay) + ' = ' + N(fx(rise / run * ax)) + ' + ' + B) + eq(B + ' = ' + N(b2)) + eq(si(rise, run, b2, 1)),
            trap: { v: others(b2, [ay + rise / run * ax, rise / run * ax - ay, ay - run / rise * ax]), say: 'Put A in: ' + N(ay) + ' = ' + val(rise, run) + ' × ' + P(ax) + ' + ' + B + ', then take ' + N(fx(rise / run * ax)) + ' from both sides.' } },
          { kind: 'decide', key: 'ps-either', type: 'mc', q: 'Kai used B instead of A in point-slope form: ' + ps(rise, run, bx, by) + '. Is that a different line?', choices: ['No: same slope, and both points are on the line, so it simplifies to the same ' + Y + ' = ' + M + X + ' + ' + B, 'Yes: a different point gives a different line', 'Yes: point-slope only works with the first point'], ans: 0,
            trap: [{ choice: 1, say: 'A and B are both on the one line. Simplify Kai\'s: it is ' + si(rise, run, b2, 1) + ' too.' }, { choice: 2, say: 'Any point on the line works.' }], hint: 'Simplify Kai\'s equation and compare.', why: 'Both simplify to ' + si(rise, run, b2, 1) + '.' }
        ],
        verify: function () { var m2 = rise / run; return XP.close(ay, m2 * ax + b2) && XP.close(by, m2 * bx + b2) && formA.choices[formA.ans] === ps(rise, run, ax, ay); }
      };
    }
    // level 3: standard form Ax + By = C, and the x-intercept
    var d3 = R.pick([2, 3, 4]), n3 = R.pick([-3, -1, 1, 3, 5].filter(function (k) { return gcd(k, d3) === 1; }).concat(d3 === 3 ? [2, -2] : [])), ax3 = R.pick([-3, -1, 1, 3]), ay3 = R.i(-4, 4), bx3 = ax3 + d3 * R.pick([1, -1]), by3 = ay3 + n3 * (bx3 - ax3) / d3;
    // b = ay − m·ax as a fraction over d3
    var bnum = ay3 * d3 - n3 * ax3, bv = bnum / d3;
    // standard form: n3·x − d3·y = −d3·b = −bnum
    var A = n3, Bc = -d3, C = -bnum; if (A < 0) { A = -A; Bc = -Bc; C = -C; } var g = gcd(gcd(A, Bc), C); A /= g; Bc /= g; C /= g;
    var xint = C / A;
    var stdTxt = function (a, b, c) { return (a === 1 ? '' : N(a)) + X + (b < 0 ? ' − ' : ' + ') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + Y + ' = ' + N(c); };
    return {
      q: 'The line goes through A' + pt(ax3, ay3) + ' and B' + pt(bx3, by3) + '. Find its slope and ' + Y + '-intercept, write it in <b>standard form</b> ' + v('A') + X + ' + ' + v('B') + Y + ' = ' + v('C') + ' (whole numbers, ' + v('A') + ' positive, no common factor), and find where it crosses the ' + X + '-axis.',
      fig: figOf([[ax3, ay3, 'A'], [bx3, by3, 'B']]),
      steps: [
        { kind: 'do', type: 'num', frac: true, lab: M + ' =', q: 'Find the slope ' + M + '.', ans: [n3 / d3], hint: '(' + N(by3) + ' − ' + P(ay3) + ') ÷ (' + N(bx3) + ' − ' + P(ax3) + ').', why: eq(M + ' = ' + XP.fr(N(by3 - ay3), N(bx3 - ax3))) + eq(M + ' = ' + val(n3, d3)),
          trap: { v: others(n3 / d3, [d3 / n3, -n3 / d3]), say: 'Change in ' + Y + ' on top, both in the same order.' } },
        { kind: 'do', type: 'num', frac: true, lab: B + ' =', q: 'Find the ' + Y + '-intercept ' + B + ' (it may be a fraction).', ans: [bv], hint: 'Put A into ' + Y + ' = ' + val(n3, d3) + X + ' + ' + B + '.', why: eq(N(ay3) + ' = ' + val(n3, d3) + ' × ' + P(ax3) + ' + ' + B) + eq(N(ay3) + ' = ' + val(n3 * ax3, d3) + ' + ' + B) + eq(B + ' = ' + val(bnum, d3)),
          trap: { v: others(bv, [ay3 + n3 * ax3 / d3, n3 * ax3 / d3 - ay3]), say: 'Take ' + val(n3, d3) + ' × ' + P(ax3) + ' away from ' + N(ay3) + '.' } },
        { kind: 'decide', key: 'ps-clear', type: 'mc', q: 'To get whole numbers from ' + si(n3, d3, bnum, d3) + ', what do you do first?', choices: ['Multiply every term by ' + d3, 'Divide every term by ' + d3, 'Multiply only the ' + X + ' term by ' + d3], ans: 0,
          trap: [{ choice: 1, say: 'Dividing makes more fractions. Multiplying by the denominator clears them.' }, { choice: 2, say: 'Every term, on both sides, or the equation changes.' }], hint: 'What clears a denominator of ' + d3 + '?', why: eq(d3 + Y + ' = ' + coef(n3, 1) + X + (bnum < 0 ? ' − ' + N(-bnum) : ' + ' + N(bnum))) + 'Then move the ' + X + ' term over to the left.' },
        { kind: 'do', type: 'num', final: 1, lab: v('A') + ', ' + v('B') + ', ' + v('C') + ' =', q: 'Standard form ' + v('A') + X + ' + ' + v('B') + Y + ' = ' + v('C') + ' with ' + v('A') + ' positive: type ' + v('A') + ', ' + v('B') + ' and ' + v('C') + '.', ans: [A, Bc, C], hint: 'From ' + d3 + Y + ' = ' + coef(n3, 1) + X + (bnum < 0 ? ' − ' + N(-bnum) : ' + ' + N(bnum)) + ', bring the ' + X + ' term to the left. If its coefficient is negative, multiply everything by −1.', why: eq(stdTxt(A, Bc, C)) + 'Check with A' + pt(ax3, ay3) + ': ' + N(A) + ' × ' + P(ax3) + (Bc < 0 ? ' − ' : ' + ') + Math.abs(Bc) + ' × ' + P(ay3) + ' = ' + N(C) + ' ✓',
          trap: { v: others(A, [-A]).concat(others(C, [-C])), say: 'Keep ' + v('A') + ' positive: if you moved the ' + X + ' term and got a negative, multiply every term by −1.' } },
        { kind: 'do', type: 'num', final: 1, frac: true, lab: X + ' =', q: 'Where does the line cross the ' + X + '-axis? Put ' + Y + ' = 0 into ' + stdTxt(A, Bc, C) + '.', ans: [xint], hint: 'With ' + Y + ' = 0, ' + N(A) + X + ' = ' + N(C) + '.', why: eq((A === 1 ? '' : N(A)) + X + ' = ' + N(C)) + (A === 1 ? '' : eq(X + ' = ' + val(C, A))) + 'It crosses at ' + '(' + val(C, A) + ', 0).',
          trap: { v: others(xint, [C / Bc, A / C]), say: 'On the ' + X + '-axis ' + Y + ' is 0, so only the ' + X + ' term is left: ' + N(A) + X + ' = ' + N(C) + '.' } }
      ],
      verify: function () { return A * ax3 + Bc * ay3 === C && A * bx3 + Bc * by3 === C && A > 0 && gcd(gcd(A, Bc), C) === 1 && XP.close(by3, n3 / d3 * bx3 + bv) && XP.close(A * xint, C); }
    };
  }

  SK[ID] = {
    id: ID, area: 'OA', name: 'Point-slope form and the line through two points', full: 'Point-slope form and the line through two points',
    manip: manip, gen: function (level, R) { var p = gen(level, R); p.steps.forEach(function (s) { if (s.why) s.why = '<div>' + s.why + '</div>'; }); return p; },
    hook: {
      q: 'A taxi charges a fixed fee plus the same amount per km. A 2 km ride costs $9 and a 6 km ride costs $17. What is the fixed fee?',
      choices: ['$5', '$4.50', '$1'], ans: 0,
      after: '4 more km cost $8 more, so it is $2 per km: the slope. Then 9 = 2 × 2 + fee, so the fee is $5. Two points are enough to pin down a line. Today: the quick way to write that line.'
    },
    notes: [
      { text: 'Two points fix a line. Set A to (1, 3) and B to (3, 7) and look at the staircase.',
        manip: { a: [0, 1], b: [2, 2] }, blank: { type: 'manip', check: function (s) { return s.ax === 1 && s.ay === 3 && s.bx === 3 && s.by === 7; }, ans: 'A(1, 3), B(3, 7)', fill: function (m) { m.set({ ax: 1, ay: 3, bx: 3, by: 7 }); }, no: 'Use the + and − buttons: A at x 1, y 3; B at x 3, y 7.' },
        keep: 'From A(1, 3) to B(3, 7): ' + RUN('run 2') + ', ' + RISE('rise 4') + '.' },
      { text: 'The slope is rise over run.',
        blank: { type: 'type', text: M + ' = ' + XP.fr(RISE('7 − 3'), RUN('3 − 1')) + ' = {{0}}', ans: [2], no: '4 ÷ 2.' },
        keep: '<div class="eqbox">' + M + ' = ' + XP.fr(Y + '₂ − ' + Y + '₁', X + '₂ − ' + X + '₁') + '</div> Here ' + M + ' = {{0}}.' },
      { text: 'Every point (' + X + ', ' + Y + ') on the line makes the same slope with A(' + X + '₁, ' + Y + '₁). Multiply out that slope equation and you get <b>point-slope form</b>. Which is it?',
        blank: { type: 'choose', choices: [Y + ' − ' + Y + '₁ = ' + M + '(' + X + ' − ' + X + '₁)', Y + ' + ' + Y + '₁ = ' + M + '(' + X + ' + ' + X + '₁)', Y + ' − ' + X + '₁ = ' + M + '(' + X + ' − ' + Y + '₁)'], ans: 0, no: 'Slope = (' + Y + ' − ' + Y + '₁) ÷ (' + X + ' − ' + X + '₁); multiply both sides by (' + X + ' − ' + X + '₁).' },
        keep: '<div class="eqbox">' + Y + ' − ' + Y + '₁ = ' + M + '(' + X + ' − ' + X + '₁)</div>' },
      { text: 'Slope 2 through A(1, 3):',
        blank: { type: 'choose', choices: [ps(2, 1, 1, 3), ps(2, 1, -1, -3), ps(2, 1, 3, 1)], ans: 0, no: X + '₁ = 1 and ' + Y + '₁ = 3.' },
        keep: ps(2, 1, 1, 3) },
      { text: 'Multiply out and get ' + Y + ' alone: ' + Y + ' − 3 = 2' + X + ' − 2.',
        blank: { type: 'type', text: Y + ' = 2' + X + ' + {{0}}', ans: [1], no: 'Add 3 to both sides: −2 + 3.' },
        keep: ps(2, 1, 1, 3) + ' becomes ' + Y + ' = 2' + X + ' + {{0}}.' },
      { text: 'Trap: a negative coordinate. Slope 3 through (−4, 1). Why is it ' + ps(3, 1, -4, 1) + '?',
        blank: { type: 'choose', choices: [X + ' − (−4) is ' + X + ' + 4', 'It is a mistake: it should be ' + X + ' − 4', 'The sign of ' + X + '₁ never matters'], ans: 0, no: 'Subtracting a negative adds.' },
        keep: 'Trap: ' + X + ' − (−4) = ' + X + ' + 4. The sign in the bracket is the <b>opposite</b> of the point\'s.' },
      { text: 'Use B(3, 7) instead: ' + ps(2, 1, 3, 7) + '. Simplify it. Is it a different line?',
        blank: { type: 'choose', choices: ['No: it is ' + Y + ' = 2' + X + ' + 1 again', 'Yes: a different point gives a different line'], ans: 0, no: Y + ' − 7 = 2' + X + ' − 6, so ' + Y + ' = 2' + X + ' + 1.' },
        keep: 'Either point gives the same line. Check your answer with the other point.' }
    ],
    example: {
      q: 'Write the line through (−2, 5) and (4, −1) as ' + Y + ' = ' + M + X + ' + ' + B + '.',
      fig: figOf([[-2, 5, 'A'], [4, -1, 'B']]),
      steps: [
        { type: 'num', q: M + ' = ?', ans: [-1] },
        { type: 'mc', q: 'Point-slope form through (−2, 5)?', choices: [ps(-1, 1, -2, 5), ps(-1, 1, 2, -5), ps(1, 1, -2, 5)], ans: 0 },
        { type: 'num', q: B + ' = ?', ans: [3] },
        { type: 'mc', q: 'Check with (4, −1): does ' + Y + ' = −' + X + ' + 3 work?', choices: ['Yes: −4 + 3 = −1', 'No'], ans: 0 }
      ],
      whys: [eq(M + ' = ' + XP.fr('−1 − 5', '4 − (−2)')) + eq(M + ' = ' + XP.fr('−6', '6') + ' = −1'), eq(ps(-1, 1, -2, 5)) + X + ' − (−2) is ' + X + ' + 2.', eq(Y + ' − 5 = −' + X + ' − 2') + eq(Y + ' = −' + X + ' + 3'), 'The other point fits, so the equation is right.']
    },
    summaryTitle: 'Point-slope form and the line through two points'
  };
})();
