/* Skill: Coordinate proofs with slope and distance (g-coord-proof). Geometry extension (past the MAP map).
   Built for the Sandy Flats skill engine (warmup-engine.js) with the shared graph helper skills/x-plot.js: fill-in notes
   with a quadrilateral manipulative (A is fixed; set the side AB and the side AD as steps across and up, and C completes
   the shape; the slopes and squared lengths of the sides, and what the shape is, update live), guided practice in
   decide / do steps, then On your own.
   level 1: is a triangle right-angled? (slopes multiply to −1). level 2: a parallelogram, and is it a rectangle?
   level 3 (stretch): equal sides make a rhombus; is it a square?
   Every answer is computed, then checked a second, independent way (dot products of the side vectors and the
   Pythagorean theorem). */
(function () {
  'use strict';
  var ID = 'g-coord-proof', SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; }, XP = window.SFA_XPLOT;
  if (!XP) return;
  var N = XP.N, P = XP.P, num = XP.num, fr = XP.fr, others = XP.others, mc = XP.mc, close = XP.close;
  var v = function (s) { return '<i class="mv">' + s + '</i>'; }, SQ = '<sup>2</sup>';
  function eq(h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; }
  function pt(p) { return '(' + N(p[0]) + ', ' + N(p[1]) + ')'; }
  function slope(p, q) { return q[0] === p[0] ? null : (q[1] - p[1]) / (q[0] - p[0]); }
  function sT(m) { return m === null ? 'undefined (vertical)' : num(m); }
  function d2(p, q) { return (q[0] - p[0]) * (q[0] - p[0]) + (q[1] - p[1]) * (q[1] - p[1]); }
  function slopeWhy(nm, p, q) { return nm + ': ' + fr(N(q[1]) + ' − ' + P(p[1]), N(q[0]) + ' − ' + P(p[0])) + ' = ' + fr(N(q[1] - p[1]), N(q[0] - p[0])) + ' = ' + num((q[1] - p[1]) / (q[0] - p[0])); }
  function shape(u, w) {
    var dot = u[0] * w[0] + u[1] * w[1], eqL = u[0] * u[0] + u[1] * u[1] === w[0] * w[0] + w[1] * w[1];
    return dot === 0 ? (eqL ? 'square' : 'rectangle') : (eqL ? 'rhombus' : 'parallelogram');
  }
  function polyFig(ps, names, extra) {
    var xs = ps.map(function (p) { return p[0]; }), ys = ps.map(function (p) { return p[1]; }), lo = Math.min(-1, Math.min.apply(null, xs.concat(ys)) - 1.5), hi = Math.max(1, Math.max.apply(null, xs.concat(ys)) + 1.5);
    var segs = ps.map(function (p, i) { return { p: p, q: ps[(i + 1) % ps.length], c: 'c1' }; });
    return XP.fig({ x: [lo, hi], y: [lo, hi], step: [1, 1], labStep: hi - lo > 16 ? [2, 2] : [1, 1], segs: segs, pts: ps.map(function (p, i) { return { x: p[0], y: p[1], c: 'c2', t: names[i] + pt(p) }; }), aria: 'The shape ' + names.join('') + ' with vertices ' + ps.map(pt).join(', ').replace(/−/g, '-') + '.' }, extra);
  }

  /* ---------------- the manipulative ----------------
     cfg: { ux, uy, wx, wy } — AB = (ux, uy) and AD = (wx, wy) from A(−4, −3). still: hidden. */
  function draw(st) {
    var A = [-4, -3], u = [st.ux, st.uy], w = [st.wx, st.wy], B = [A[0] + u[0], A[1] + u[1]], C = [B[0] + w[0], B[1] + w[1]], D = [A[0] + w[0], A[1] + w[1]];
    var c = { x: [-6.5, 8.5], y: [-6.5, 8.5], step: [1, 1], labStep: [2, 2], segs: [{ p: A, q: B, c: 'c4' }, { p: D, q: C, c: 'c4' }, { p: B, q: C, c: 'c3' }, { p: A, q: D, c: 'c3' }], pts: [['A', A], ['B', B], ['C', C], ['D', D]].map(function (q) { return { x: q[1][0], y: q[1][1], c: 'c2', t: q[0] }; }) };
    if ((u[0] === 0 && u[1] === 0) || (w[0] === 0 && w[1] === 0) || u[0] * w[1] - u[1] * w[0] === 0) return { svg: XP.svg(c), read: 'The sides lie on one line: change AB or AD.' };
    var mAB = slope(A, B), mAD = slope(A, D), sh = shape(u, w);
    c.aria = 'The quadrilateral ABCD, a ' + sh + '.';
    return { svg: XP.svg(c), read: '<span class="xp-run">Slope AB = slope DC = ' + sT(mAB) + '</span>, <span class="xp-rise">slope AD = slope BC = ' + sT(mAD) + '</span>: two pairs of parallel sides.<br>AB' + SQ + ' = ' + d2(A, B) + ', AD' + SQ + ' = ' + d2(A, D) + '. ' + (sh === 'square' || sh === 'rectangle' ? 'The sides are perpendicular (a right angle). ' : '') + 'It is a <b>' + sh + '</b>.' };
  }
  function manip(cfg) {
    cfg = cfg || {};
    var st = { ux: cfg.ux == null ? 4 : cfg.ux, uy: cfg.uy == null ? 1 : cfg.uy, wx: cfg.wx == null ? 1 : cfg.wx, wy: cfg.wy == null ? 3 : cfg.wy };
    return XP.live(cfg, st, [{ key: 'ux', label: 'AB across', lo: -5, hi: 6 }, { key: 'uy', label: 'AB up', lo: -5, hi: 6 }, { key: 'wx', label: 'AD across', lo: -5, hi: 6 }, { key: 'wy', label: 'AD up', lo: -5, hi: 6 }], draw);
  }
  var nz = function (R, lo, hi) { var n; do { n = R.i(lo, hi); } while (n === 0); return n; };

  /* ---------------- the problems ---------------- */
  function gen(level, R) {
    if (level === 1) {
      var B = [R.i(-3, 2), R.i(-3, 2)], p = nz(R, -3, 3), q = nz(R, -3, 3), k = R.pick([1, 2]), right = R.f() < 0.5, w;
      if (Math.abs(p) === Math.abs(q)) q = q > 0 ? q + 1 : q - 1;
      if (right) w = [-k * q, k * p]; else { do { w = [-k * q + R.pick([-2, -1, 1, 2]), k * p]; } while (w[0] === 0); }
      var A = [B[0] + p, B[1] + q], C = [B[0] + w[0], B[1] + w[1]], m1 = slope(B, A), m2 = slope(B, C);
      var fin = mc(R, [[right ? 'Yes: the slopes multiply to −1, so BA ⟂ BC' : 'No: the slopes don\'t multiply to −1, so the angle at B isn\'t 90°', null], [right ? 'No: the slopes are different' : 'Yes: the slopes have opposite signs', right ? 'Perpendicular lines always have different slopes. The test is the product: ' + num(m1) + ' × ' + num(m2) + ' = −1.' : 'Opposite signs aren\'t enough: the product must be exactly −1. Here it is ' + num(m1 * m2) + '.'], ['Can\'t tell without a protractor', 'Slopes decide it: perpendicular slopes multiply to −1.']],
        { kind: 'do', key: 'cp-right', final: 1, q: 'Slopes ' + num(m1) + ' and ' + num(m2) + ': is the angle at B a right angle?', ownq: 'Is triangle ABC right-angled at B?', hint: 'Multiply the slopes. Perpendicular: −1.', why: num(m1) + ' × ' + num(m2) + ' = ' + num(m1 * m2) + (right ? ' = −1: a right angle at B.' : ', not −1: no right angle at B.') });
      return {
        q: 'Triangle ABC has A' + pt(A) + ', B' + pt(B) + ', C' + pt(C) + '. Use slopes to decide whether the angle at B is a right angle.',
        fig: polyFig([A, B, C], ['A', 'B', 'C']),
        steps: [
          { kind: 'do', type: 'num', frac: true, lab: 'Slope BA, slope BC =', q: 'Find the slopes of BA and BC.', ans: [m1, m2], hint: 'Slope = change in ' + v('y') + ' ÷ change in ' + v('x') + ', both from B.', why: eq(slopeWhy('BA', B, A)) + eq(slopeWhy('BC', B, C)),
            trap: { v: others(m1, [1 / m1, -m1]).concat(others(m2, [1 / m2, -m2])), say: 'Rise over run: change in ' + v('y') + ' on top, and keep the signs.' } },
          fin
        ],
        verify: function () { var dot = p * w[0] + q * w[1]; return (dot === 0) === right && close(m1 * m2, -1) === right && (d2(A, C) === d2(A, B) + d2(B, C)) === right; }
      };
    }
    if (level === 2) {
      var A2 = [R.i(-4, 0), R.i(-4, 0)], u = [nz(R, 1, 5), nz(R, -3, 3)], rect = R.f() < 0.5, w2;
      if (rect) { var kk = R.pick([1, 2]); w2 = [-kk * u[1], kk * u[0]]; } else { do { w2 = [nz(R, -3, 3), nz(R, 1, 5)]; } while (u[0] * w2[0] + u[1] * w2[1] === 0 || u[0] * w2[1] - u[1] * w2[0] === 0); }
      if (w2[0] === 0 || w2[1] === 0) { u = [3, 1]; w2 = rect ? [-1, 3] : [1, 3]; }
      var B2 = [A2[0] + u[0], A2[1] + u[1]], C2 = [B2[0] + w2[0], B2[1] + w2[1]], D2 = [A2[0] + w2[0], A2[1] + w2[1]];
      var mAB = slope(A2, B2), mDC = slope(D2, C2), mBC = slope(B2, C2), mAD = slope(A2, D2);
      var kind = mc(R, [[rect ? 'A rectangle: a parallelogram whose sides meet at right angles' : 'A parallelogram, but not a rectangle', null], [rect ? 'A parallelogram, but not a rectangle' : 'A rectangle', rect ? 'Check the product: ' + num(mAB) + ' × ' + num(mBC) + ' = −1, so the corners are right angles.' : 'A rectangle needs right angles: ' + num(mAB) + ' × ' + num(mBC) + ' = ' + num(mAB * mBC) + ', not −1.'], ['Not a parallelogram', 'Both pairs of opposite sides have equal slopes, so both pairs are parallel.']],
        { kind: 'do', key: 'cp-kind', final: 1, q: 'AB ∥ DC and BC ∥ AD. Slopes AB = ' + num(mAB) + ', BC = ' + num(mBC) + '. What is ABCD?', ownq: 'What is ABCD? (Use slopes.)', hint: 'Right angles: the slopes of two touching sides multiply to −1.', why: num(mAB) + ' × ' + num(mBC) + ' = ' + num(mAB * mBC) + (rect ? ': right angles, so a rectangle.' : ': no right angles, so a parallelogram that is not a rectangle.') });
      return {
        q: 'Show that ABCD with A' + pt(A2) + ', B' + pt(B2) + ', C' + pt(C2) + ', D' + pt(D2) + ' is a parallelogram. Is it a rectangle?',
        fig: polyFig([A2, B2, C2, D2], ['A', 'B', 'C', 'D']),
        steps: [
          { kind: 'do', type: 'num', frac: true, lab: 'Slope AB, slope DC =', q: 'Find the slopes of AB and DC (opposite sides).', ans: [mAB, mDC], hint: 'Change in ' + v('y') + ' ÷ change in ' + v('x') + '.', why: eq(slopeWhy('AB', A2, B2)) + eq(slopeWhy('DC', D2, C2)), trap: { v: others(mAB, [1 / mAB, -mAB]), say: 'Rise over run, keeping the signs.' } },
          { kind: 'do', type: 'num', frac: true, lab: 'Slope BC, slope AD =', q: 'Now the other pair, BC and AD.', ans: [mBC, mAD], hint: 'Same method.', why: eq(slopeWhy('BC', B2, C2)) + eq(slopeWhy('AD', A2, D2)), trap: { v: others(mBC, [1 / mBC, -mBC]), say: 'Rise over run, keeping the signs.' } },
          { kind: 'decide', key: 'cp-para', type: 'mc', q: 'What do equal slopes on opposite sides prove?', choices: ['Both pairs of opposite sides are parallel: a parallelogram', 'The sides are the same length', 'The corners are right angles'], ans: 0, trap: [{ choice: 1, say: 'Slope is about direction, not length. Lengths need the distance formula.' }, { choice: 2, say: 'Right angles need slopes that multiply to −1, on sides that touch.' }], hint: 'Equal slopes mean parallel lines.', why: 'Two pairs of parallel sides make a parallelogram.' },
          kind
        ],
        verify: function () { var dot = u[0] * w2[0] + u[1] * w2[1]; return close(mAB, mDC) && close(mBC, mAD) && (dot === 0) === rect && (d2(A2, C2) === d2(A2, B2) + d2(B2, C2)) === rect; }
      };
    }
    // level 3: a rhombus, and is it a square?
    var GROUPS = [[[3, 4], [4, 3], [-3, 4], [4, -3], [-4, 3], [3, -4]], [[1, 3], [3, 1], [-1, 3], [3, -1]], [[2, 3], [3, 2], [-2, 3], [3, -2]], [[1, 2], [2, 1], [-1, 2], [2, -1]]];
    var g = R.pick(GROUPS), sq = R.f() < 0.5, u3, w3, tries = 0;
    do {
      u3 = R.pick(g); w3 = sq ? [-u3[1], u3[0]] : R.pick(g); tries++;
    } while ((u3[0] * w3[1] - u3[1] * w3[0] === 0 || (!sq && u3[0] * w3[0] + u3[1] * w3[1] === 0) || w3[0] === 0 || u3[0] < 0) && tries < 200);
    var A3 = [R.i(-3, 0), R.i(-4, -1)], B3 = [A3[0] + u3[0], A3[1] + u3[1]], C3 = [B3[0] + w3[0], B3[1] + w3[1]], D3 = [A3[0] + w3[0], A3[1] + w3[1]];
    var L2 = d2(A3, B3), m1 = slope(A3, B3), m2 = slope(B3, C3), isSq = u3[0] * w3[0] + u3[1] * w3[1] === 0;
    var fin3 = mc(R, [[isSq ? 'A square: four equal sides and right angles' : 'A rhombus, but not a square', null], [isSq ? 'A rhombus, but not a square' : 'A square', isSq ? 'Check the corner: ' + num(m1) + ' × ' + num(m2) + ' = −1, a right angle. Equal sides and right angles make a square.' : 'A square needs right angles too: ' + num(m1) + ' × ' + num(m2) + ' = ' + num(m1 * m2) + ', not −1.'], ['A rectangle', 'The sides are all equal, so it is at least a rhombus. Is the corner a right angle?']],
      { kind: 'do', key: 'cp-sq', final: 1, q: 'All four sides have length' + SQ + ' ' + L2 + '. Slopes AB = ' + num(m1) + ', BC = ' + num(m2) + '. What is ABCD?', ownq: 'What is ABCD? (Use distances and slopes.)', hint: 'Equal sides → rhombus. Add right angles → square.', why: num(m1) + ' × ' + num(m2) + ' = ' + num(m1 * m2) + (isSq ? ': right angles, so a square.' : ': no right angles, so a rhombus that is not a square.') });
    return {
      q: 'ABCD has A' + pt(A3) + ', B' + pt(B3) + ', C' + pt(C3) + ', D' + pt(D3) + '. Show that it is a rhombus, then decide whether it is a square.',
      fig: polyFig([A3, B3, C3, D3], ['A', 'B', 'C', 'D']),
      steps: [
        { kind: 'do', type: 'num', lab: 'AB' + SQ + ', BC' + SQ + ' =', raw: true, q: 'Use the distance formula, squared: AB' + SQ + ' = (change in ' + v('x') + ')' + SQ + ' + (change in ' + v('y') + ')' + SQ + '. Find AB' + SQ + ' and BC' + SQ + '.', ans: [L2, d2(B3, C3)], hint: 'AB: across ' + N(u3[0]) + ', up ' + N(u3[1]) + '. BC: across ' + N(w3[0]) + ', up ' + N(w3[1]) + '.', why: eq('AB' + SQ + ' = ' + P(u3[0]) + SQ + ' + ' + P(u3[1]) + SQ + ' = ' + L2) + eq('BC' + SQ + ' = ' + P(w3[0]) + SQ + ' + ' + P(w3[1]) + SQ + ' = ' + d2(B3, C3)),
          trap: { v: others(L2, [Math.abs(u3[0]) + Math.abs(u3[1]), u3[0] + u3[1], Math.sqrt(L2)]), say: 'Square each change, then add. (Keeping it squared avoids square roots.)' } },
        { kind: 'decide', key: 'cp-rh', type: 'mc', q: 'CD' + SQ + ' and DA' + SQ + ' are also ' + L2 + '. What does that prove?', choices: ['All four sides are equal: a rhombus', 'It is a square', 'It is a rectangle'], ans: 0, trap: [{ choice: 1, say: 'Equal sides alone give a rhombus. A square also needs right angles.' }, { choice: 2, say: 'A rectangle is about right angles, not equal sides.' }], hint: 'Four equal sides is the definition of…', why: 'Four equal sides: a rhombus.' },
        { kind: 'do', type: 'num', frac: true, lab: 'Slope AB, slope BC =', q: 'Find the slopes of AB and BC.', ans: [m1, m2], hint: 'Rise over run for each.', why: eq(slopeWhy('AB', A3, B3)) + eq(slopeWhy('BC', B3, C3)), trap: { v: others(m1, [1 / m1, -m1]).concat(others(m2, [1 / m2, -m2])), say: 'Change in ' + v('y') + ' on top, keeping the signs.' } },
        fin3
      ],
      verify: function () { return d2(A3, B3) === d2(B3, C3) && d2(B3, C3) === d2(C3, D3) && d2(C3, D3) === d2(D3, A3) && close(m1 * m2, -1) === isSq && isSq === sq && w3[0] !== 0 && u3[0] !== 0; }
    };
  }

  SK[ID] = {
    id: ID, area: 'G', name: 'Coordinate proofs with slope and distance', full: 'Coordinate proofs with slope and distance',
    manip: manip, gen: function (level, R) { var p = gen(level, R); p.steps.forEach(function (s) { if (s.why) s.why = '<div>' + s.why + '</div>'; }); return p; },
    hook: {
      q: 'A shape on a grid looks like a square. How could you prove it is one, without measuring?',
      choices: ['Use coordinates: equal side lengths and right angles from slopes', 'It looks like one, so it is', 'Count the corners'], ans: 0,
      after: 'Coordinates turn geometry into arithmetic: slopes show parallel and perpendicular sides, and the distance formula shows equal lengths.'
    },
    notes: [
      { text: 'Make AB 4 across and 2 up, and AD 1 across and 3 up.',
        manip: { ux: 3, uy: 0, wx: 0, wy: 2 }, blank: { type: 'manip', check: function (s) { return s.ux === 4 && s.uy === 2 && s.wx === 1 && s.wy === 3; }, ans: 'AB (4, 2), AD (1, 3)', fill: function (m) { m.set({ ux: 4, uy: 2, wx: 1, wy: 3 }); }, no: 'AB across 4, up 2; AD across 1, up 3.' },
        keep: 'Opposite sides have equal slopes, so they are parallel: ABCD is a <b>parallelogram</b>.' },
      { text: 'Slope AB = 2 ÷ 4 = 1/2. Slope AD = 3 ÷ 1 = 3. Do they multiply to −1?',
        blank: { type: 'choose', choices: ['No: 1/2 × 3 = 3/2, so no right angle', 'Yes', 'Slopes can\'t be multiplied'], ans: 0, no: 'Multiply: 1/2 × 3.' },
        keep: '<div class="eqbox">parallel: equal slopes &nbsp; perpendicular: slopes multiply to −1</div>' },
      { text: 'Now make AD −1 across and 2 up, so slope AD = −2. Multiply by slope AB, 1/2.',
        manip: { ux: 4, uy: 2, wx: 1, wy: 3 }, blank: { type: 'type', text: '1/2 × (−2) = {{0}}', ans: [-1], no: 'Half of −2.' },
        keep: 'Product −1: the sides are perpendicular, so the parallelogram is a <b>rectangle</b>.' },
      { text: 'AB is 4 across and 2 up. Its length squared is…',
        blank: { type: 'type', text: 'AB² = 4² + 2² = {{0}}', ans: [20], no: '16 + 4.' },
        keep: 'Distance formula: AB' + SQ + ' = (across)' + SQ + ' + (up)' + SQ + '. Compare squares to show sides are equal: no square roots needed.' },
      { text: 'Four equal sides, but no right angles. The shape is a…',
        blank: { type: 'choose', choices: ['rhombus', 'square', 'rectangle'], ans: 0, no: 'Equal sides without right angles.' },
        keep: 'Parallelogram + right angles = rectangle. Parallelogram + equal sides = rhombus. Both = square.' },
      { text: 'Trap: slopes 2 and −2. Perpendicular?',
        blank: { type: 'choose', choices: ['No: 2 × (−2) = −4, not −1', 'Yes: they have opposite signs', 'Yes: they are the same size'], ans: 0, no: 'Multiply them.' },
        keep: 'Trap: perpendicular slopes are negative reciprocals (2 and −' + fr(1, 2) + '), not just opposite signs.' }
    ],
    example: {
      q: 'Is the triangle with A(0, 0), B(4, 2), C(3, 4) right-angled at B?',
      steps: [
        { type: 'num', q: 'Slope BA?', ans: [0.5] },
        { type: 'num', q: 'Slope BC?', ans: [-2] },
        { type: 'mc', q: 'Right angle at B?', choices: ['Yes', 'No'], ans: 0 }
      ],
      whys: [eq('(0 − 2) ÷ (0 − 4) = ' + fr(1, 2)), eq('(4 − 2) ÷ (3 − 4) = −2'), eq(fr(1, 2) + ' × (−2) = −1: perpendicular, so yes')]
    },
    summaryTitle: 'Coordinate proofs with slope and distance'
  };
})();
