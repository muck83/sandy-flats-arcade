/* Skill: Average rate of change over an interval (oa-avg-rate). Algebra 1 extension (past the MAP map).
   Built for the Sandy Flats skill engine (warmup-engine.js) with the shared graph helper skills/x-plot.js: fill-in notes
   with a curve manipulative (y = x² or y = 2ˣ; move the two ends of an interval and the secant line, its run (blue) and
   its rise (orange) and the average rate update live), guided practice in decide / do steps, then On your own.
   level 1: average speed from a table. level 2: a quadratic over two intervals, and which is steeper. level 3 (stretch):
   an exponential function, then working backwards from an average rate to a function value.
   Every answer is computed, then checked a second, independent way (the secant line through both points). */
(function () {
  'use strict';
  var ID = 'oa-avg-rate', SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; }, XP = window.SFA_XPLOT;
  if (!XP) return;
  var N = XP.N, P = XP.P, val = XP.val, num = XP.num, others = XP.others, mc = XP.mc, close = XP.close;
  var v = function (s) { return '<i class="mv">' + s + '</i>'; }, X = v('x'), Y = v('y'), F = function (a) { return v('f') + '(' + a + ')'; };
  function eq(h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; }
  var RISE = function (h) { return '<span class="xp-rise">' + h + '</span>'; }, RUN = function (h) { return '<span class="xp-run">' + h + '</span>'; };
  var rate = function (top, bot) { return XP.fr(RISE(top), RUN(bot)); };

  /* ---------------- the manipulative: a curve and a secant ----------------
     cfg: { kind: 'sq' | 'exp', a, b } — the interval from x = a to x = b on y = x² or y = 2ˣ. still: hidden. */
  function fOf(kind) { return kind === 'exp' ? function (x) { return Math.pow(2, x); } : function (x) { return x * x; }; }
  function draw(st) {
    var f = fOf(st.kind), a = st.a, b = st.b, fa = f(a), fb = f(b), name = st.kind === 'exp' ? Y + ' = 2<sup>' + X + '</sup>' : Y + ' = ' + X + '<sup>2</sup>';
    var c = { x: [-4.5, 4.5], y: [-2, 18], step: [1, 2], curves: [{ f: f, c: 'c1' }], pts: [{ x: a, y: fa, c: 'c2' }, { x: b, y: fb, c: 'c2' }], segs: [] };
    if (a === b) return { svg: XP.svg(c), read: 'The two ends are the same point: move one so the interval has some width.' };
    var r = (fb - fa) / (b - a);
    c.curves.push({ f: function (x) { return fa + r * (x - a); }, c: 'c2', dash: true });
    c.segs.push({ p: [a, fa], q: [b, fa], c: 'c4', arrow: true }, { p: [b, fa], q: [b, fb], c: 'c3', arrow: true });
    c.aria = 'The curve ' + name.replace(/<[^>]+>/g, '') + ' with a straight line joining x = ' + a + ' and x = ' + b + '.';
    return { svg: XP.svg(c), read: name + ', from ' + X + ' = ' + N(a) + ' to ' + X + ' = ' + N(b) + ': average rate = ' + rate(num(fb) + ' − ' + P(fa), N(b) + ' − ' + P(a)) + ' = ' + num(r) + '. It is the slope of the dashed line.' };
  }
  function manip(cfg) {
    cfg = cfg || {};
    var st = { kind: cfg.kind || 'sq', a: cfg.a == null ? 0 : cfg.a, b: cfg.b == null ? 2 : cfg.b };
    return XP.live(cfg, st, [{ key: 'kind', opts: [['sq', 'y = x²'], ['exp', 'y = 2ˣ']] }, { key: 'a', label: 'from x =', lo: -4, hi: 4 }, { key: 'b', label: 'to x =', lo: -4, hi: 4 }], draw);
  }
  function tableFig(head, xs, ys, xn, yn) { return { html: XP.table([[xn].concat(xs.map(N)), [yn].concat(ys.map(N))]) }; }
  var CTX = [
    { what: 'A cart rolls down a ramp, speeding up.', x: 'time ' + v('t') + ' (s)', y: 'distance (m)', ux: 'second', uy: 'm', per: 'metres per second' },
    { what: 'A snowball rolls down a hill, picking up speed.', x: 'time ' + v('t') + ' (s)', y: 'distance (m)', ux: 'second', uy: 'm', per: 'metres per second' },
    { what: 'A stone is dropped down a deep well.', x: 'time ' + v('t') + ' (s)', y: 'distance fallen (m)', ux: 'second', uy: 'm', per: 'metres per second' }
  ];

  /* ---------------- the problems ---------------- */
  function gen(level, R) {
    if (level === 1) {
      var cx = R.pick(CTX), k = R.pick([2, 3, 4, 5, 6]), ts = [0, 1, 2, 3, 4, 5], ds = ts.map(function (t) { return k * t * t; }), p = R.i(1, 3), q = p + R.i(1, 2) + (R.f() < 0.4 ? 1 : 0);
      if (q > 5) q = 5;
      var dy = ds[q] - ds[p], dx = q - p, r = dy / dx;
      var form = mc(R, [[rate('change in distance', 'change in time'), null], [rate('change in time', 'change in distance'), 'A rate per ' + cx.ux + ' puts time on the bottom.'], ['distance at the end ÷ time at the end', 'That works only from 0. Over an interval, use the <b>change</b> in each.']],
        { kind: 'decide', key: 'ar-form', q: 'Average speed from ' + v('t') + ' = ' + p + ' to ' + v('t') + ' = ' + q + ' is…', hint: 'Speed is distance per unit of time.', why: 'Average rate of change = change in output ÷ change in input.' });
      return {
        q: cx.what + ' Find its average speed, in ' + cx.per + ', from ' + v('t') + ' = ' + p + ' to ' + v('t') + ' = ' + q + '.',
        fig: tableFig(null, ts, ds, cx.x, cx.y),
        steps: [
          form,
          { kind: 'do', type: 'num', lab: 'Change in distance =', unit: cx.uy, q: 'How far does it go from ' + v('t') + ' = ' + p + ' to ' + v('t') + ' = ' + q + '?', ans: [dy], hint: 'Distance at ' + v('t') + ' = ' + q + ' minus distance at ' + v('t') + ' = ' + p + '.', why: eq(N(ds[q]) + ' − ' + N(ds[p]) + ' = ' + N(dy) + ' ' + cx.uy),
            trap: { v: others(dy, [ds[q], ds[q] + ds[p]]), say: 'Subtract the starting distance: it had already gone ' + ds[p] + ' ' + cx.uy + ' at ' + v('t') + ' = ' + p + '.' } },
          { kind: 'do', type: 'num', final: 1, lab: 'Average speed =', unit: cx.uy + '/s', q: 'Average speed = ' + rate(N(dy), N(q) + ' − ' + N(p)) + ' = ?', ans: [r], hint: 'Divide by the change in time, ' + dx + ' s.', why: eq(rate(N(dy) + ' m', N(dx) + ' s') + ' = ' + num(r) + ' m/s'),
            trap: [{ v: others(r, [dy]), say: 'That is the distance. Divide by the ' + dx + ' seconds it took.' }, { v: others(r, [ds[q] / q, dx / dy]), say: 'Use the change in distance ÷ the change in time.' }] }
        ],
        verify: function () { return close(k * q * q - k * p * p, r * (q - p)) && form.choices[form.ans] === rate('change in distance', 'change in time'); }
      };
    }
    if (level === 2) {
      var a2 = R.pick([1, 2, -1, -2]), c2 = R.i(-6, 6), f = function (x) { return a2 * x * x + c2; }, p2 = R.i(-3, 1), q2 = p2 + R.i(2, 3), p3 = q2, q3 = p3 + R.i(1, 2);
      var fp = f(p2), fq = f(q2), r1 = (fq - fp) / (q2 - p2), r2 = (f(q3) - f(p3)) / (q3 - p3);
      if (close(r1, r2)) { q3 = p3 + (q3 - p3 === 1 ? 2 : 1); r2 = (f(q3) - f(p3)) / (q3 - p3); }
      var name = F(X) + ' = ' + (a2 === 1 ? '' : a2 === -1 ? '−' : N(a2)) + X + '<sup>2</sup>' + (c2 ? (c2 < 0 ? ' − ' : ' + ') + Math.abs(c2) : '');
      var bigger = r2 > r1 ? 1 : 0, cmp = mc(R, [[bigger ? 'From ' + p3 + ' to ' + q3 + ' (' + num(r2) + ' &gt; ' + num(r1) + ')' : 'From ' + p2 + ' to ' + q2 + ' (' + num(r1) + ' &gt; ' + num(r2) + ')', null], [bigger ? 'From ' + p2 + ' to ' + q2 : 'From ' + p3 + ' to ' + q3, 'Compare the rates themselves, signs included: ' + num(r1) + ' and ' + num(r2) + '.'], ['They are equal: it is the same function', 'A curve\'s steepness changes, so different intervals give different average rates.']],
        { kind: 'do', key: 'ar-cmp', final: 1, q: 'Over ' + X + ' = ' + p3 + ' to ' + q3 + ' the average rate is ' + num(r2) + '. Which interval has the greater average rate of change?', hint: 'The greater number wins, so a negative rate is less than a positive one.', why: 'Average rates: ' + num(r1) + ' from ' + p2 + ' to ' + q2 + ', and ' + num(r2) + ' from ' + p3 + ' to ' + q3 + '.' });
      return {
        q: 'For ' + name + ', find the average rate of change from ' + X + ' = ' + N(p2) + ' to ' + X + ' = ' + N(q2) + ', and compare it with the interval from ' + X + ' = ' + N(p3) + ' to ' + X + ' = ' + N(q3) + '.',
        fig: XP.fig({ x: [-4.5, 5.5], y: a2 > 0 ? [Math.min(-2, c2 - 2), Math.max(c2 + 2, a2 * 25 + c2)] : [Math.min(c2 - 2, a2 * 25 + c2), Math.max(2, c2 + 2)], step: [1, Math.abs(a2) * 5 > 5 ? 10 : 5], curves: [{ f: f, c: 'c1' }], aria: 'The graph of the parabola ' + name.replace(/<[^>]+>/g, '') + '.' }),
        steps: [
          { kind: 'do', type: 'num', lab: F(N(p2)) + ', ' + F(N(q2)) + ' =', q: 'Find ' + F(N(p2)) + ' and ' + F(N(q2)) + '.', ans: [fp, fq], hint: 'Square first, then multiply by ' + N(a2) + ', then ' + (c2 < 0 ? 'subtract ' + (-c2) : 'add ' + c2) + '. A negative squared is positive.', why: eq(F(N(p2)) + ' = ' + (a2 === 1 ? '' : N(a2) + ' × ') + P(p2) + '<sup>2</sup>' + (c2 < 0 ? ' − ' + (-c2) : ' + ' + c2) + ' = ' + N(fp)) + eq(F(N(q2)) + ' = ' + (a2 === 1 ? '' : N(a2) + ' × ') + P(q2) + '<sup>2</sup>' + (c2 < 0 ? ' − ' + (-c2) : ' + ' + c2) + ' = ' + N(fq)),
            trap: { v: others(fp, [-a2 * p2 * p2 + c2, a2 * 2 * p2 + c2]).concat(others(fq, [-a2 * q2 * q2 + c2, a2 * 2 * q2 + c2])), say: 'Square the number first (a negative squared is positive), then multiply by ' + N(a2) + '.' } },
          { kind: 'do', type: 'num', final: 1, frac: true, lab: 'Average rate =', q: 'Average rate = ' + rate(F(N(q2)) + ' − ' + F(N(p2)), N(q2) + ' − ' + P(p2)) + ' = ?', ans: [r1], hint: 'Change in ' + v('f') + ' ÷ change in ' + X + '.', why: eq(rate(N(fq) + ' − ' + P(fp), N(q2) + ' − ' + P(p2)) + ' = ' + rate(N(fq - fp), N(q2 - p2))) + eq('= ' + num(r1)),
            trap: [{ v: others(r1, [fq - fp]), say: 'Divide by the change in ' + X + ', ' + (q2 - p2) + '.' }, { v: others(r1, [(q2 - p2) / (fq - fp), -r1]), say: 'Change in ' + v('f') + ' on top, both subtractions in the same order.' }] },
          cmp
        ],
        verify: function () { var s1 = function (x) { return fp + r1 * (x - p2); }; return close(s1(q2), fq) && close((f(q3) - f(p3)), r2 * (q3 - p3)) && !close(r1, r2) && cmp.choices[cmp.ans].indexOf(bigger ? 'From ' + p3 : 'From ' + p2) === 0; }
      };
    }
    // level 3: exponential, then backwards
    var k3 = R.pick([1, 2, 3, 5]), b3 = R.pick([2, 3]), g = function (x) { return k3 * Math.pow(b3, x); }, m = b3 === 2 ? R.i(2, 4) : R.i(1, 3), gm = g(m), g0 = g(0), r3 = (gm - g0) / m;
    var name3 = v('g') + '(' + X + ') = ' + (k3 === 1 ? '' : k3 + ' · ') + b3 + '<sup>' + X + '</sup>';
    var s = R.i(1, 3), w = R.i(2, 4), sv = R.i(2, 9) * (R.f() < 0.5 ? 1 : 2), hv = R.i(1, 6), endv = hv + sv * w;
    return {
      q: 'Part 1: for ' + name3 + ', find the average rate of change from ' + X + ' = 0 to ' + X + ' = ' + m + '.<br>Part 2: a tank holds ' + hv + ' litres at minute ' + s + '. From minute ' + s + ' to minute ' + (s + w) + ' it fills at an average rate of ' + sv + ' litres per minute. How much does it hold at minute ' + (s + w) + '?',
      fig: XP.fig({ x: [-1.5, m + 1.5], y: [-1, Math.ceil(g(m + 0.6) / 10) * 10], step: [1, g(m) > 40 ? 10 : 5], curves: [{ f: g, c: 'c1' }], aria: 'The graph of ' + name3.replace(/<[^>]+>/g, '') + ', curving upward.' }),
      steps: [
        { kind: 'do', type: 'num', lab: v('g') + '(0), ' + v('g') + '(' + m + ') =', q: 'Find ' + v('g') + '(0) and ' + v('g') + '(' + m + ').', ans: [g0, gm], hint: 'Any number to the power 0 is 1, so ' + v('g') + '(0) = ' + k3 + ' × 1.', why: eq(v('g') + '(0) = ' + (k3 === 1 ? '' : k3 + ' · ') + b3 + '<sup>0</sup> = ' + g0) + eq(v('g') + '(' + m + ') = ' + (k3 === 1 ? '' : k3 + ' · ') + b3 + '<sup>' + m + '</sup> = ' + gm),
          trap: { v: others(g0, [0, k3 * b3]).concat(others(gm, [k3 * b3 * m, Math.pow(k3 * b3, m)])), say: b3 + '<sup>0</sup> is 1; ' + b3 + '<sup>' + m + '</sup> means ' + m + ' factors of ' + b3 + '. Work out the power first, then multiply by ' + k3 + '.' } },
        { kind: 'do', type: 'num', final: 1, frac: true, lab: 'Average rate =', q: 'Average rate from 0 to ' + m + ' = ?', ans: [r3], hint: '(' + gm + ' − ' + g0 + ') ÷ (' + m + ' − 0).', why: eq(rate(gm + ' − ' + g0, m + ' − 0') + ' = ' + num(r3)),
          trap: { v: others(r3, [gm - g0, gm / m]), say: 'Use the change in ' + v('g') + ' (' + gm + ' − ' + g0 + ') and divide by the change in ' + X + ' (' + m + ').' } },
        { kind: 'decide', key: 'ar-back', type: 'mc', q: 'Part 2: what does an average rate of ' + sv + ' litres per minute over ' + w + ' minutes tell you?', choices: ['The water went up by ' + sv + ' × ' + w + ' litres in total', 'The tank holds ' + sv + ' litres at the end', 'It filled exactly ' + sv + ' litres every single minute'], ans: 0,
          trap: [{ choice: 1, say: sv + ' is a rate (per minute), not an amount.' }, { choice: 2, say: 'An average doesn\'t say it was steady: only that the total change ÷ time is ' + sv + '.' }], hint: 'Rate × time = change.', why: 'Total change = average rate × change in time.' },
        { kind: 'do', type: 'num', final: 1, lab: 'At minute ' + (s + w) + ':', unit: 'litres', q: 'How much does the tank hold at minute ' + (s + w) + '?', ans: [endv], hint: 'Start amount + ' + sv + ' × ' + w + '.', why: eq(hv + ' + ' + sv + ' × ' + w + ' = ' + endv + ' litres'),
          trap: { v: others(endv, [sv * w, hv + sv, sv * (s + w) + hv]), say: 'The change is ' + sv + ' × ' + w + ' (only the ' + w + ' minutes of the interval). Add it to the ' + hv + ' litres it started with.' } }
      ],
      verify: function () { return close((g(m) - g(0)) / (m - 0), r3) && close((endv - hv) / w, sv); }
    };
  }

  SK[ID] = {
    id: ID, area: 'OA', name: 'Average rate of change over an interval', full: 'Average rate of change over an interval',
    manip: manip, gen: function (level, R) { var p = gen(level, R); p.steps.forEach(function (s) { if (s.why) s.why = '<div>' + s.why + '</div>'; }); return p; },
    hook: {
      q: 'A car drives 150 km in 2 hours. It stops at lights, speeds up, slows down. What was its average speed?',
      choices: ['75 km/h', 'We can\'t tell without a speedometer', '150 km/h'], ans: 0,
      after: '150 ÷ 2 = 75 km/h, even though it was never steady. Average rate of change works for curves too: total change in output ÷ total change in input.'
    },
    notes: [
      { text: 'On ' + Y + ' = ' + X + '<sup>2</sup>, set the interval from ' + X + ' = 1 to ' + X + ' = 3.',
        manip: { kind: 'sq', a: 0, b: 2 }, blank: { type: 'manip', check: function (s) { return s.kind === 'sq' && s.a === 1 && s.b === 3; }, ans: 'from 1 to 3 on y = x²', fill: function (m) { m.set({ kind: 'sq', a: 1, b: 3 }); }, no: 'Choose y = x², then set "from" to 1 and "to" to 3.' },
        keep: 'From (1, 1) to (3, 9): ' + RUN('run 2') + ', ' + RISE('rise 8') + '.' },
      { text: 'The average rate of change is the change in ' + Y + ' over the change in ' + X + '.',
        blank: { type: 'type', text: rate('9 − 1', '3 − 1') + ' = {{0}}', ans: [4], no: '8 ÷ 2.' },
        keep: '<div class="eqbox">average rate = ' + rate(F(v('b')) + ' − ' + F(v('a')), v('b') + ' − ' + v('a')) + '</div> On ' + Y + ' = ' + X + '<sup>2</sup> from 1 to 3 it is {{0}}.' },
      { text: 'What does that number show on the graph?',
        blank: { type: 'choose', choices: ['The slope of the straight line joining the two points', 'The height of the curve in the middle', 'How far the curve goes up'], ans: 0, no: 'Rise over run between the two points is a slope.' },
        keep: 'It is the slope of the dashed line joining the two points (a <b>secant</b>).' },
      { text: 'Now set it from 3 to 4. The curve is steeper there, so the rate should be bigger.',
        blank: { type: 'type', text: rate('16 − 9', '4 − 3') + ' = {{0}}', ans: [7], no: '(16 − 9) ÷ 1.' },
        keep: 'From 3 to 4 the rate is {{0}}: a curve\'s average rate depends on the interval. A straight line\'s doesn\'t.' },
      { text: 'Lena works out the average rate of ' + Y + ' = 2<sup>' + X + '</sup> from 1 to 3 as 8 − 2 = 6. What did she forget?',
        blank: { type: 'choose', choices: ['To divide by the change in ' + X + ', 3 − 1 = 2: the rate is 3', 'Nothing: it is 6', 'To add instead of subtract'], ans: 0, no: 'Rate means per unit of ' + X + '.' },
        keep: 'Trap: always divide by the change in ' + X + '. 2<sup>' + X + '</sup> from 1 to 3: 6 ÷ 2 = 3.' },
      { text: 'Units: distance in metres, time in seconds. The average rate is in…',
        blank: { type: 'choose', choices: ['metres per second', 'seconds per metre', 'metres'], ans: 0, no: 'Output units per input unit.' },
        keep: 'Units: (output units) per (input unit), like m/s or litres per minute.' }
    ],
    example: {
      q: 'For ' + F(X) + ' = ' + X + '<sup>2</sup> − 4' + X + ', find the average rate of change from ' + X + ' = 1 to ' + X + ' = 5.',
      steps: [
        { type: 'num', q: F('1') + ' = ?', ans: [-3] },
        { type: 'num', q: F('5') + ' = ?', ans: [5] },
        { type: 'num', q: 'Average rate = ?', ans: [2] }
      ],
      whys: [eq(F('1') + ' = 1 − 4 = −3'), eq(F('5') + ' = 25 − 20 = 5'), eq(rate('5 − (−3)', '5 − 1') + ' = ' + rate('8', '4') + ' = 2')]
    },
    summaryTitle: 'Average rate of change over an interval'
  };
})();
