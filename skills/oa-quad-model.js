/* Skill: Quadratic models: height and area (oa-quad-model). Algebra 1 extension (past the MAP map).
   Built for the Sandy Flats skill engine (warmup-engine.js) with the shared graph helper skills/x-plot.js: fill-in notes
   with a launch manipulative (choose the launch speed v and the starting height; the path h(t) = −5t² + vt + h₀ is
   drawn with its highest point and where it lands, and the numbers update live), guided practice in decide / do steps,
   then On your own. Gravity is rounded to 10 m/s², so the model is −5t² (as in many Algebra 1 books).
   level 1: what the numbers in the model mean, and a height at a time. level 2: the highest point (t = −b ÷ 2a).
   level 3 (stretch): the largest pen against a wall, A(x) = x(L − 2x).
   Every answer is computed, then checked a second, independent way (the vertex is higher than its neighbours, and the
   area beats the pens next to it). */
(function () {
  'use strict';
  var ID = 'oa-quad-model', SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; }, XP = window.SFA_XPLOT;
  if (!XP) return;
  var N = XP.N, P = XP.P, num = XP.num, fr = XP.fr, others = XP.others, mc = XP.mc, close = XP.close;
  var v = function (s) { return '<i class="mv">' + s + '</i>'; }, T = v('t'), SQ = '<sup>2</sup>', Hh = function (a) { return v('h') + '(' + a + ')'; };
  function eq(h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; }
  function model(vel, h0) { return Hh(T) + ' = −5' + T + SQ + ' + ' + vel + T + (h0 ? ' + ' + h0 : ''); }

  /* ---------------- the manipulative ----------------
     cfg: { v, h0 } — the launch speed (m/s) and starting height (m). still: hidden. */
  function draw(st) {
    var vel = st.v, h0 = st.h0, f = function (t) { return -5 * t * t + vel * t + h0; }, tv = vel / 10, hv = f(tv), land = (vel + Math.sqrt(vel * vel + 20 * h0)) / 10;
    var c = { x: [-0.3, 7.5], y: [-5, 60], step: [1, 5], labStep: [1, 10], xName: 't', yName: 'h', curves: [{ f: f, c: 'c1', from: 0, to: land }], pts: [{ x: 0, y: h0, c: 'c4', t: 'start ' + h0 + ' m' }, { x: tv, y: hv, c: 'c2', t: 'top ' + N(Math.round(hv * 100) / 100) + ' m' }, { x: land, y: 0, c: 'c3' }], segs: [{ p: [tv, 0], q: [tv, hv], c: 'c2', dash: true, wd: 2 }] };
    c.aria = 'The path of a ball launched at ' + vel + ' metres per second from ' + h0 + ' metres.';
    return { svg: XP.svg(c), read: '<b>' + model(vel, h0) + '</b><br>Highest at ' + T + ' = ' + fr(vel, 10) + ' = ' + N(tv) + ' s, height ' + N(Math.round(hv * 100) / 100) + ' m. It lands (' + Hh(T) + ' = 0) after about ' + land.toFixed(1) + ' s.' };
  }
  function manip(cfg) {
    cfg = cfg || {};
    var st = { v: cfg.v == null ? 20 : cfg.v, h0: cfg.h0 == null ? 0 : cfg.h0 };
    return XP.live(cfg, st, [{ key: 'v', label: 'launch speed (m/s)', lo: 5, hi: 30, step: 5 }, { key: 'h0', label: 'start height (m)', lo: 0, hi: 20, step: 5 }], draw);
  }
  var THINGS = ['ball', 'rocket', 'stone', 'water balloon'];

  /* ---------------- the problems ---------------- */
  function gen(level, R) {
    if (level === 1) {
      var vel = R.pick([10, 15, 20, 25, 30]), h0 = R.pick([0, 2, 5, 10, 15]) || R.pick([1, 3]), t1 = R.pick([1, 2, 3]), what = R.pick(THINGS), f = function (t) { return -5 * t * t + vel * t + h0; }, h1 = f(t1);
      if (h1 <= 0) { t1 = 1; h1 = f(1); }
      var mean = mc(R, [[h0 + ' m: the height it starts from, at ' + T + ' = 0', null], [vel + ' m: its highest point', vel + ' is the launch speed (m/s), the number with ' + T + '.'], ['5 m: how far it falls each second', 'The −5' + T + SQ + ' is gravity pulling it back. The number on its own is the start.']],
        { kind: 'decide', key: 'qm-mean', q: 'In ' + model(vel, h0) + ', what does the ' + h0 + ' tell you?', hint: 'Put ' + T + ' = 0 into the model.', why: Hh(0) + ' = ' + h0 + ': the starting height.' });
      return {
        q: 'A ' + what + ' is thrown upward. Its height in metres after ' + T + ' seconds is ' + model(vel, h0) + '. What does the ' + h0 + ' mean, and how high is it after ' + t1 + ' s?',
        steps: [
          mean,
          { kind: 'do', type: 'num', lab: '−5 × ' + t1 + SQ + ' =', q: 'First the gravity part: −5 × ' + t1 + SQ + ' = ?', ans: [-5 * t1 * t1], hint: 'Square ' + t1 + ' first, then multiply by −5.', why: eq('−5 × ' + (t1 * t1) + ' = ' + N(-5 * t1 * t1)), trap: { v: others(-5 * t1 * t1, [-10 * t1, 25 * t1 * t1, 5 * t1 * t1]), say: 'Square first: ' + t1 + SQ + ' = ' + (t1 * t1) + ', then × −5.' } },
          { kind: 'do', type: 'num', final: 1, lab: Hh(t1) + ' =', unit: 'm', q: Hh(t1) + ' = ' + N(-5 * t1 * t1) + ' + ' + vel + ' × ' + t1 + (h0 ? ' + ' + h0 : '') + ' = ?', ownq: 'The height after ' + t1 + ' s', ans: [h1], hint: 'Add the three parts.', why: eq(Hh(t1) + ' = ' + N(-5 * t1 * t1) + ' + ' + (vel * t1) + (h0 ? ' + ' + h0 : '') + ' = ' + h1 + ' m'),
            trap: { v: others(h1, [5 * t1 * t1 + vel * t1 + h0, vel * t1 + h0, (-5 * t1 + vel) * t1]), say: 'Use −5' + T + SQ + ' (negative) plus ' + vel + T + (h0 ? ' plus ' + h0 : '') + '.' } }
        ],
        verify: function () { return close(h1, -5 * t1 * t1 + vel * t1 + h0) && h1 > 0 && mean.choices[mean.ans].indexOf(h0 + ' m') === 0; }
      };
    }
    if (level === 2) {
      var k = R.i(1, 3), v2 = 10 * k, h2 = R.pick([0, 5, 10, 20, 35]), w2 = R.pick(THINGS), g = function (t) { return -5 * t * t + v2 * t + h2; }, tv = v2 / 10, hv = g(tv);
      if (R.f() < 0.4) { v2 = 10 * k + 5; tv = v2 / 10; hv = g(tv); }
      var how = mc(R, [[T + ' = ' + fr('−' + v('b'), '2' + v('a')) + ' = ' + fr('−' + v2, '2 × (−5)'), null], [T + ' = ' + fr(v('b'), '2' + v('a')) + ' = ' + fr(v2, '2 × 5'), 'Check the signs: ' + v('a') + ' = −5, so 2' + v('a') + ' = −10, and −' + v('b') + ' = −' + v2 + '. Negative over negative.'], ['Set ' + Hh(T) + ' = 0', 'That finds when it is at height 0 (lands). The top is halfway between, at the vertex.']],
        { kind: 'decide', key: 'qm-vertex', q: 'The top of the path is the vertex. When is it?', hint: 'For ' + v('a') + T + SQ + ' + ' + v('b') + T + ' + ' + v('c') + ', the vertex is at ' + T + ' = −' + v('b') + ' ÷ 2' + v('a') + '.', why: 'The axis of symmetry: ' + T + ' = −' + v('b') + ' ÷ 2' + v('a') + '.' });
      return {
        q: 'A ' + w2 + ' is launched upward. Its height in metres is ' + model(v2, h2) + '. When does it reach its highest point, and how high is that?',
        fig: XP.fig({ x: [-0.3, Math.ceil(2 * tv + 1.5)], y: [-2, Math.ceil((hv + 5) / 5) * 5], step: [1, 5], labStep: [1, hv > 40 ? 10 : 5], xName: 't', yName: 'h', curves: [{ f: g, c: 'c1', from: 0, to: (v2 + Math.sqrt(v2 * v2 + 20 * h2)) / 10 }], aria: 'The arc of the launch, rising then falling.' }),
        steps: [
          how,
          { kind: 'do', type: 'num', final: 1, lab: 'Top at ' + T + ' =', unit: 's', q: T + ' = ' + fr('−' + v2, '−10') + ' = ?', ownq: 'The time of the highest point', ans: [tv], hint: v2 + ' ÷ 10.', why: eq(T + ' = ' + fr('−' + v2, '−10') + ' = ' + N(tv) + ' s'), trap: { v: others(tv, [-tv, v2 / 5, v2 / 20]), say: 'Divide −' + v2 + ' by 2 × (−5) = −10.' } },
          { kind: 'do', type: 'num', final: 1, lab: 'Highest =', unit: 'm', q: 'Height at the top: ' + Hh(N(tv)) + ' = ?', ownq: 'The greatest height', ans: [hv], hint: 'Put ' + T + ' = ' + N(tv) + ' into the model: −5 × ' + N(tv) + SQ + ' + ' + v2 + ' × ' + N(tv) + (h2 ? ' + ' + h2 : '') + '.', why: eq(Hh(N(tv)) + ' = ' + N(-5 * tv * tv) + ' + ' + N(v2 * tv) + (h2 ? ' + ' + h2 : '') + ' = ' + N(hv) + ' m'),
            trap: { v: others(hv, [tv, 5 * tv * tv + v2 * tv + h2, v2 * tv + h2, -5 * tv + v2 * tv + h2]), say: 'Square ' + N(tv) + ' first, then × −5, then add ' + v2 + ' × ' + N(tv) + (h2 ? ' and ' + h2 : '') + '.' } }
        ],
        verify: function () { return g(tv) > g(tv - 0.1) && g(tv) > g(tv + 0.1) && close(g(tv), hv) && close(g(0), h2); }
      };
    }
    // level 3: the largest pen against a wall
    var L = 4 * R.i(3, 15), xm = L / 4, Am = xm * (L - 2 * xm), x1 = xm - R.i(1, 2), A1 = x1 * (L - 2 * x1);
    var form = mc(R, [[v('A') + ' = ' + v('x') + '(' + L + ' − 2' + v('x') + ')', null], [v('A') + ' = ' + v('x') + '(' + L + ' − ' + v('x') + ')', 'There are two sides of length ' + v('x') + ' (the wall is the fourth side), so the long side is ' + L + ' − 2' + v('x') + '.'], [v('A') + ' = 2' + v('x') + ' + (' + L + ' − 2' + v('x') + ')', 'That adds lengths (fencing). Area is length × width.']],
      { kind: 'decide', key: 'qm-area', raw: false, q: 'The two short sides are ' + v('x') + ' m each. Which is the area?', hint: 'Fence used: ' + v('x') + ' + ' + v('x') + ' + long side = ' + L + '.', why: 'Long side = ' + L + ' − 2' + v('x') + ', and area = width × length.' });
    return {
      q: R.pick(['A farmer', 'A zookeeper', 'A gardener', 'A school']) + ' has ' + L + ' m of fencing to make a rectangular ' + R.pick(['pen', 'enclosure', 'vegetable plot', 'play area']) + ' along ' + R.pick(['a long wall', 'a straight river', 'the side of a barn']) + ' (that side needs no fence). What is the largest area it can have?',
      fig: XP.fig({ x: [-0.5, L / 2 + 0.5], y: [-Am * 0.05, Math.ceil(Am * 1.15 / 10) * 10], step: [L > 32 ? 2 : 1, Math.ceil(Am / 8 / 10) * 10], xName: 'x', yName: 'A', curves: [{ f: function (x) { return x * (L - 2 * x); }, c: 'c1', from: 0, to: L / 2 }], aria: 'The area of the pen against x: an upside-down parabola from 0 to ' + (L / 2) + '.' }),
      steps: [
        form,
        { kind: 'do', type: 'num', lab: v('A') + '(' + x1 + ') =', unit: 'm²', q: 'Try ' + v('x') + ' = ' + x1 + ': the area is ' + x1 + ' × ' + (L - 2 * x1) + ' = ?', ans: [A1], hint: x1 + ' × (' + L + ' − ' + (2 * x1) + ').', why: eq(v('A') + '(' + x1 + ') = ' + x1 + ' × ' + (L - 2 * x1) + ' = ' + A1 + ' m²'), trap: { v: others(A1, [x1 * (L - x1), 2 * x1 + L - 2 * x1]), say: 'The long side is ' + L + ' − 2 × ' + x1 + ' = ' + (L - 2 * x1) + '.' } },
        { kind: 'do', type: 'num', lab: 'Best ' + v('x') + ' =', unit: 'm', q: v('A') + ' = −2' + v('x') + SQ + ' + ' + L + v('x') + '. The vertex is at ' + v('x') + ' = ' + fr('−' + L, '2 × (−2)') + ' = ?', ans: [xm], hint: L + ' ÷ 4.', why: eq(v('x') + ' = ' + fr('−' + L, '−4') + ' = ' + xm + ' m'), trap: { v: others(xm, [L / 2, L / 3, -xm]), say: 'Here ' + v('a') + ' = −2 and ' + v('b') + ' = ' + L + ': −' + L + ' ÷ (2 × −2).' } },
        { kind: 'do', type: 'num', final: 1, lab: 'Largest area =', unit: 'm²', q: 'Then the long side is ' + L + ' − 2 × ' + xm + ' = ' + (L - 2 * xm) + '. The largest area is…', ownq: 'The largest area of the pen', ans: [Am], hint: xm + ' × ' + (L - 2 * xm) + '.', why: eq(xm + ' × ' + (L - 2 * xm) + ' = ' + Am + ' m² (more than the ' + A1 + ' m² at ' + v('x') + ' = ' + x1 + ')'),
          trap: { v: others(Am, [xm * xm, (L / 4) * (L / 4), xm * (L - xm), A1]), say: 'Area = ' + xm + ' × (' + L + ' − 2 × ' + xm + ').' } }
      ],
      verify: function () { var A = function (x) { return x * (L - 2 * x); }; return close(A(xm), Am) && A(xm) > A(xm - 0.5) && A(xm) > A(xm + 0.5) && Am > A1; }
    };
  }

  SK[ID] = {
    id: ID, area: 'OA', name: 'Quadratic models: height and area', full: 'Quadratic models: height and area',
    manip: manip, gen: function (level, R) { var p = gen(level, R); p.steps.forEach(function (s) { if (s.why) s.why = '<div>' + s.why + '</div>'; }); return p; },
    hook: {
      q: 'You throw a ball straight up. Is it ever higher at 2 seconds than at 1 second, and then lower again at 3?',
      choices: ['Yes: it rises, slows, and falls back down', 'No: it keeps going up', 'No: it falls straight away'], ans: 0,
      after: 'Up, slowing, then down: that shape is a parabola. Height over time is a quadratic.'
    },
    notes: [
      { text: 'Launch at 20 m/s from the ground (start height 0).',
        manip: { v: 10, h0: 5 }, blank: { type: 'manip', check: function (s) { return s.v === 20 && s.h0 === 0; }, ans: 'speed 20, start 0', fill: function (m) { m.set({ v: 20, h0: 0 }); }, no: 'Set the launch speed to 20 and the start height to 0.' },
        keep: '<div class="eqbox">' + Hh(T) + ' = −5' + T + SQ + ' + ' + v('v') + T + ' + ' + v('h') + '₀</div> −5' + T + SQ + ' is gravity, ' + v('v') + ' is the launch speed, ' + v('h') + '₀ is the start height.' },
      { text: 'For ' + Hh(T) + ' = −5' + T + SQ + ' + 20' + T + ', the height after 1 second is…',
        blank: { type: 'type', text: 'h(1) = −5 + 20 = {{0}}', ans: [15], no: '−5 × 1 + 20 × 1.' },
        keep: Hh(1) + ' = {{0}} m: put the time in for ' + T + '.' },
      { text: 'The top is at the vertex, ' + T + ' = −' + v('b') + ' ÷ 2' + v('a') + ' = −20 ÷ (−10).',
        blank: { type: 'type', text: 't = {{0}} s, h = {{1}} m', ans: [2, 20], no: '−20 ÷ −10 = 2; h(2) = −20 + 40 = 20.' },
        keep: 'Highest point: ' + T + ' = {{0}} s, height {{1}} m. The vertex of the parabola.' },
      { text: 'When does it land?',
        blank: { type: 'choose', choices: ['When h(t) = 0: at t = 4', 'At the vertex', 'When t = 0'], ans: 0, no: 'Landing means height 0, after it starts.' },
        keep: 'Lands when ' + Hh(T) + ' = 0 (the positive zero). With no start height, landing is twice the time to the top.' },
      { text: 'A 40 m fence makes a pen against a wall: sides ' + v('x') + ', ' + v('x') + ' and 40 − 2' + v('x') + '. Its area is…',
        blank: { type: 'choose', choices: ['A = x(40 − 2x)', 'A = x(40 − x)', 'A = 2x + 40'], ans: 0, no: 'Width × length, and the long side uses what is left: 40 − 2x.' },
        keep: 'Area models are quadratics too: ' + v('A') + ' = ' + v('x') + '(40 − 2' + v('x') + ') = −2' + v('x') + SQ + ' + 40' + v('x') + '.' },
      { text: 'The vertex: ' + v('x') + ' = −40 ÷ (2 × −2). The largest area is…',
        blank: { type: 'type', text: 'x = {{0}}, A = {{1}} m²', ans: [10, 200], no: 'x = 10, then 10 × 20 = 200.' },
        keep: 'Largest area at the vertex: ' + v('x') + ' = {{0}}, ' + v('A') + ' = {{1}} m². "Largest" or "highest" → find the vertex.' }
    ],
    example: {
      q: 'A rocket\'s height is ' + Hh(T) + ' = −5' + T + SQ + ' + 30' + T + ' + 5. Find its greatest height.',
      steps: [
        { type: 'num', q: 'Time of the top, ' + T + ' = ?', ans: [3] },
        { type: 'num', q: 'Greatest height?', ans: [50] }
      ],
      whys: [eq(T + ' = −30 ÷ (2 × −5) = 3 s'), eq(Hh(3) + ' = −45 + 90 + 5 = 50 m')]
    },
    summaryTitle: 'Quadratic models: height and area'
  };
})();
