/* Skill: Equation of a circle (g-circle-eq). Algebra 1 / Geometry extension (past the MAP map).
   Built for the Sandy Flats skill engine (warmup-engine.js) with the shared graph helper skills/x-plot.js: fill-in notes
   with a circle manipulative (move the centre (h, k) and change the radius r; a point on the circle shows its run (blue)
   and rise (orange) from the centre, and the equation (x − h)² + (y − k)² = r² updates live), guided practice in
   decide / do steps, then On your own.
   level 1: read the centre and radius from the equation (watch the signs). level 2: write the equation from the centre
   and a point on the circle (the distance formula gives r²). level 3 (stretch): complete the square to find the centre
   and radius of x² + y² + Dx + Ey + F = 0.
   Every answer is computed, then checked a second, independent way (points on the circle satisfy the equation). */
(function () {
  'use strict';
  var ID = 'g-circle-eq', SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; }, XP = window.SFA_XPLOT;
  if (!XP) return;
  var N = XP.N, P = XP.P, others = XP.others, mc = XP.mc, close = XP.close;
  var v = function (s) { return '<i class="mv">' + s + '</i>'; }, X = v('x'), Y = v('y'), SQ = '<sup>2</sup>';
  function eq(h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; }
  var RISE = function (h) { return '<span class="xp-rise">' + h + '</span>'; }, RUN = function (h) { return '<span class="xp-run">' + h + '</span>'; };
  // (x − h)² as text: x², (x − 3)², (x + 2)²
  function part(V, c) { return c === 0 ? V + SQ : '(' + V + (c > 0 ? ' − ' + N(c) : ' + ' + N(-c)) + ')' + SQ; }
  function circT(h, k, rr) { return part(X, h) + ' + ' + part(Y, k) + ' = ' + N(rr); }
  function pt(a, b) { return '(' + N(a) + ', ' + N(b) + ')'; }
  function circle(h, k, r, c, dash) {
    var up = function (x) { var d = r * r - (x - h) * (x - h); return k + Math.sqrt(Math.max(0, d)); }, dn = function (x) { var d = r * r - (x - h) * (x - h); return k - Math.sqrt(Math.max(0, d)); };
    return [{ f: up, c: c || 'c1', from: h - r, to: h + r, n: 360, dash: dash }, { f: dn, c: c || 'c1', from: h - r, to: h + r, n: 360, dash: dash }];
  }

  /* ---------------- the manipulative ----------------
     cfg: { h, k, r } — the centre and radius. still: hidden. A point on the circle sits at a 3-4-5 angle when it can. */
  function draw(st) {
    var h = st.h, k = st.k, r = st.r, c = { x: [-8.5, 8.5], y: [-8.5, 8.5], step: [1, 1], labStep: [2, 2], curves: circle(h, k, r), pts: [{ x: h, y: k, c: 'c2', t: 'centre ' + pt(h, k), below: true }], segs: [] };
    var dx = r === 5 ? 3 : r === 10 ? 6 : r, dy = r === 5 ? 4 : r === 10 ? 8 : 0, px = h + dx, py = k + dy;
    c.segs.push({ p: [h, k], q: [px, k], c: 'c4', arrow: true });
    if (dy) c.segs.push({ p: [px, k], q: [px, py], c: 'c3', arrow: true });
    c.segs.push({ p: [h, k], q: [px, py], c: 'c2', dash: true, wd: 2 });
    c.pts.push({ x: px, y: py, c: 'c1', t: pt(px, py), below: dy === 0 });
    c.aria = 'A circle with centre ' + pt(h, k).replace(/−/g, '-') + ' and radius ' + r + '.';
    return { svg: XP.svg(c), read: '<b>' + circT(h, k, r * r) + '</b><br>Centre ' + pt(h, k) + ', radius ' + r + '. The point ' + pt(px, py) + ' is ' + RUN(N(dx) + ' across') + (dy ? ' and ' + RISE(N(dy) + ' up') : '') + ' from the centre: ' + RUN(N(dx) + SQ) + ' + ' + RISE(N(dy) + SQ) + ' = ' + (dx * dx + dy * dy) + ' = ' + r + SQ + '.' };
  }
  function manip(cfg) {
    cfg = cfg || {};
    var st = { h: cfg.h == null ? 0 : cfg.h, k: cfg.k == null ? 0 : cfg.k, r: cfg.r == null ? 5 : cfg.r };
    return XP.live(cfg, st, [{ key: 'h', label: 'centre x', lo: -4, hi: 4 }, { key: 'k', label: 'centre y', lo: -4, hi: 4 }, { key: 'r', label: 'radius', lo: 1, hi: 6 }], draw);
  }
  var nz = function (R, lo, hi) { var n; do { n = R.i(lo, hi); } while (n === 0); return n; };

  /* ---------------- the problems ---------------- */
  function gen(level, R) {
    if (level === 1) {
      var h = nz(R, -6, 6), k = nz(R, -6, 6), r = R.i(2, 9), rr = r * r;
      var sgn = mc(R, [['(' + N(h) + ', ' + N(k) + '): the signs flip from the equation', null], ['(' + N(-h) + ', ' + N(-k) + '): the same signs as in the brackets', 'The equation subtracts the centre: ' + part(X, h) + ' means ' + X + ' − ' + P(h) + ', so ' + v('h') + ' = ' + N(h) + '.'], ['(' + N(k) + ', ' + N(h) + ')', 'The ' + X + ' bracket gives the ' + X + '-coordinate. Read them in order.']],
        { kind: 'decide', key: 'ce-sign', q: 'The form is (' + X + ' − ' + v('h') + ')' + SQ + ' + (' + Y + ' − ' + v('k') + ')' + SQ + ' = ' + v('r') + SQ + '. The centre (' + v('h') + ', ' + v('k') + ') is…', hint: 'Which number makes each bracket 0? ' + part(X, h).replace(SQ, '') + ' is 0 when ' + X + ' = ' + N(h) + '.', why: 'The centre makes both brackets 0: ' + pt(h, k) + '.' });
      return {
        q: 'Find the centre and the radius of the circle ' + circT(h, k, rr) + '.',
        steps: [
          sgn,
          { kind: 'do', type: 'num', final: 1, lab: 'Centre (' + X + ', ' + Y + ') =', q: 'What is the centre?', ownq: 'The centre of ' + circT(h, k, rr), ans: [h, k], hint: 'Flip each sign: ' + part(X, h).replace(SQ, '') + ' gives ' + N(h) + '.', why: eq(part(X, h) + ' + ' + part(Y, k) + ': centre ' + pt(h, k)),
            trap: { v: others(h, [-h, k]).concat(others(k, [-k, h])), say: 'The signs in the brackets are the opposite of the centre: ' + X + ' − ' + P(h) + ' and ' + Y + ' − ' + P(k) + '.' } },
          { kind: 'do', type: 'num', final: 1, lab: 'Radius =', q: 'The right side is ' + rr + '. What is the radius?', ownq: 'The radius of ' + circT(h, k, rr), ans: [r], hint: 'The right side is ' + v('r') + SQ + '. Take the square root.', why: eq(v('r') + SQ + ' = ' + rr + ', so ' + v('r') + ' = ' + r),
            trap: { v: others(r, [rr, rr / 2]), say: 'The equation shows ' + v('r') + SQ + '. The radius is ' + RISE('√' + rr) + '.' } }
        ],
        verify: function () { return close((h + r - h) * (h + r - h) + (k - k) * (k - k), rr) && close((h - h) * (h - h) + (k - r - k) * (k - r - k), rr) && sgn.choices[sgn.ans].indexOf('(' + N(h) + ', ' + N(k) + ')') === 0; }
      };
    }
    if (level === 2) {
      var trip = R.pick([[3, 4], [4, 3], [6, 8], [8, 6], [1, 2], [2, 3], [1, 3], [2, 5], [5, 2]]), sx = R.pick([1, -1]), sy = R.pick([1, -1]);
      var h2 = R.i(-3, 3), k2 = nz(R, -3, 3), dx = trip[0] * sx, dy = trip[1] * sy, px = h2 + dx, py = k2 + dy, rr2 = dx * dx + dy * dy, r2 = Math.sqrt(rr2);
      var L2 = Math.max(5, Math.ceil(Math.max(Math.abs(h2), Math.abs(k2)) + r2 + 1)), right = circT(h2, k2, rr2), wrongs = [[circT(-h2, -k2, rr2), 'Check the signs: the centre is subtracted, so ' + pt(h2, k2) + ' gives ' + part(X, h2) + ' + ' + part(Y, k2) + '.'], [circT(h2, k2, Math.abs(dx) + Math.abs(dy)), 'The right side is the radius squared: ' + P(dx) + SQ + ' + ' + P(dy) + SQ + ' = ' + rr2 + '.'], [circT(px, py, rr2), 'The point is on the circle, not the centre. Use the centre ' + pt(h2, k2) + ' in the brackets.']];
      if (Number.isInteger(r2) && r2 !== Math.abs(dx) + Math.abs(dy)) wrongs.push([circT(h2, k2, r2), 'That is ' + v('r') + ', but the equation needs ' + v('r') + SQ + ' = ' + rr2 + '.']);
      var fin = mc(R, [[right, null]].concat(wrongs.filter(function (w, i, a) { return w[0] !== right && a.findIndex(function (z) { return z[0] === w[0]; }) === i; }).slice(0, 3)),
        { kind: 'do', key: 'ce-eq', final: 1, raw: true, q: 'Centre ' + pt(h2, k2) + ', ' + v('r') + SQ + ' = ' + rr2 + '. Which is the equation?', ownq: 'The circle with centre ' + pt(h2, k2) + ' through ' + pt(px, py) + ' is…', hint: 'Subtract the centre in each bracket; ' + v('r') + SQ + ' goes on the right.', why: eq(right) });
      return {
        q: 'A circle has centre ' + pt(h2, k2) + ' and passes through ' + pt(px, py) + '. Write its equation.',
        fig: XP.fig({ x: [-L2, L2], y: [-L2, L2], step: [1, 1], labStep: L2 > 8 ? [2, 2] : [1, 1], pts: [{ x: h2, y: k2, c: 'c2', t: 'centre' }, { x: px, y: py, c: 'c1', t: pt(px, py) }], curves: circle(h2, k2, r2, 'c1', true), aria: 'The centre ' + pt(h2, k2).replace(/−/g, '-') + ' and a point ' + pt(px, py).replace(/−/g, '-') + ' on a dashed circle.' }),
        steps: [
          { kind: 'do', type: 'num', lab: 'Across, up =', q: 'From the centre to ' + pt(px, py) + ': how far across, and how far up? (Use negatives for left or down.)', ans: [dx, dy], hint: px + ' − ' + P(h2) + ' and ' + py + ' − ' + P(k2) + '.', why: eq(RUN(N(px) + ' − ' + P(h2) + ' = ' + N(dx)) + ',&nbsp; ' + RISE(N(py) + ' − ' + P(k2) + ' = ' + N(dy))),
            trap: { v: others(dx, [px + h2, h2 - px]).concat(others(dy, [py + k2, k2 - py])), say: 'Point minus centre: ' + N(px) + ' − ' + P(h2) + ' across and ' + N(py) + ' − ' + P(k2) + ' up.' } },
          { kind: 'do', type: 'num', lab: v('r') + SQ + ' =', q: v('r') + SQ + ' = ' + P(dx) + SQ + ' + ' + P(dy) + SQ + ' = ?', ans: [rr2], hint: 'Square each (negatives become positive), then add. Leave it as ' + v('r') + SQ + ': the equation needs it.', why: eq(v('r') + SQ + ' = ' + (dx * dx) + ' + ' + (dy * dy) + ' = ' + rr2),
            trap: { v: others(rr2, [dx + dy, Math.abs(dx) + Math.abs(dy), dx * dx - dy * dy, Number.isInteger(r2) ? r2 : null]), say: 'Square each distance, then add: ' + P(dx) + SQ + ' + ' + P(dy) + SQ + '.' } },
          fin
        ],
        verify: function () { return close((px - h2) * (px - h2) + (py - k2) * (py - k2), rr2) && fin.choices[fin.ans] === right && new Set(fin.choices).size === fin.choices.length; }
      };
    }
    // level 3: complete the square
    var h3 = nz(R, -5, 5), k3 = nz(R, -5, 5), r3 = R.i(1, 7), D = -2 * h3, Ee = -2 * k3, F = h3 * h3 + k3 * k3 - r3 * r3;
    var term = function (c, V) { return c === 0 ? '' : (c < 0 ? ' − ' : ' + ') + (Math.abs(c) === 1 ? '' : Math.abs(c)) + V; };
    var given = X + SQ + term(D, X) + ' + ' + Y + SQ + term(Ee, Y) + (F === 0 ? '' : F < 0 ? ' − ' + (-F) : ' + ' + F) + ' = 0';
    var addX = h3 * h3, addY = k3 * k3, rhs = r3 * r3;
    var how = mc(R, [['Complete the square for ' + X + ' and for ' + Y + ', separately', null], ['Factor the whole left side', 'There is no single factoring here. Group the ' + X + ' terms and the ' + Y + ' terms and complete each square.'], ['Read the centre off the ' + X + ' and ' + Y + ' terms: ' + pt(D, Ee), 'That isn\'t in the (' + X + ' − ' + v('h') + ')' + SQ + ' form yet. Complete the squares first.']],
      { kind: 'decide', key: 'ce-how', q: 'To find the centre and radius of ' + given + '…', hint: 'You need (' + X + ' − ' + v('h') + ')' + SQ + ' + (' + Y + ' − ' + v('k') + ')' + SQ + ' = ' + v('r') + SQ + '.', why: 'Group ' + X + SQ + term(D, X) + ' and ' + Y + SQ + term(Ee, Y) + ', and complete each square.' });
    return {
      q: 'Find the centre and the radius of the circle ' + given + '.',
      steps: [
        how,
        { kind: 'do', type: 'num', lab: 'Add for ' + X + ', for ' + Y + ' =', q: 'To complete each square, add (half the coefficient)' + SQ + '. What do you add for ' + X + SQ + term(D, X) + ' and for ' + Y + SQ + term(Ee, Y) + '?', ans: [addX, addY], hint: 'Half of ' + N(D) + ' is ' + N(D / 2) + '; square it. Same for ' + N(Ee) + '.', why: eq('(' + N(D) + ' ÷ 2)' + SQ + ' = ' + addX + ',&nbsp; (' + N(Ee) + ' ÷ 2)' + SQ + ' = ' + addY),
          trap: { v: others(addX, [Math.abs(D), D * D, Math.abs(D / 2)]).concat(others(addY, [Math.abs(Ee), Ee * Ee, Math.abs(Ee / 2)])), say: 'Halve the coefficient first, then square: (' + N(D) + ' ÷ 2)' + SQ + '.' } },
        { kind: 'do', type: 'num', lab: 'Right side =', q: 'Move ' + N(F) + ' across and add ' + addX + ' and ' + addY + ' to both sides: ' + part(X, h3) + ' + ' + part(Y, k3) + ' = ?', ans: [rhs], hint: 'Right side: ' + N(-F) + ' + ' + addX + ' + ' + addY + '.', why: eq(part(X, h3) + ' + ' + part(Y, k3) + ' = ' + N(-F) + ' + ' + addX + ' + ' + addY + ' = ' + rhs),
          trap: { v: others(rhs, [F + addX + addY, -F, addX + addY]), say: 'Whatever you add on the left you add on the right too, and ' + N(F) + ' moves across as ' + N(-F) + '.' } },
        { kind: 'do', type: 'num', final: 1, lab: 'Centre (' + X + ', ' + Y + ') =', q: 'So the centre is…', ownq: 'The centre of ' + given, ans: [h3, k3], hint: 'Flip the signs in the brackets.', why: eq(circT(h3, k3, rhs) + ': centre ' + pt(h3, k3)),
          trap: { v: others(h3, [-h3, D]).concat(others(k3, [-k3, Ee])), say: part(X, h3) + ' is 0 when ' + X + ' = ' + N(h3) + '. The centre has the opposite signs to the brackets.' } },
        { kind: 'do', type: 'num', final: 1, lab: 'Radius =', q: 'And the radius is…', ownq: 'The radius of ' + given, ans: [r3], hint: 'The right side, ' + rhs + ', is ' + v('r') + SQ + '.', why: eq(v('r') + ' = √' + rhs + ' = ' + r3),
          trap: { v: others(r3, [rhs, Math.abs(F), Math.sqrt(Math.abs(F))]), say: 'The radius is the square root of the right side once both squares are complete: √' + rhs + '.' } }
      ],
      verify: function () { var ok = true; [[h3 + r3, k3], [h3, k3 - r3], [h3 - r3, k3]].forEach(function (p) { if (!close(p[0] * p[0] + p[1] * p[1] + D * p[0] + Ee * p[1] + F, 0)) ok = false; }); return ok && close(addX + addY - F, rhs); }
    };
  }

  SK[ID] = {
    id: ID, area: 'G', name: 'Equation of a circle', full: 'Equation of a circle: centre, radius and completing the square',
    manip: manip, gen: function (level, R) { var p = gen(level, R); p.steps.forEach(function (s) { if (s.why) s.why = '<div>' + s.why + '</div>'; }); return p; },
    hook: {
      q: 'Is the point (3, 4) exactly 5 units from the origin?',
      choices: ['Yes: 3² + 4² = 25 = 5²', 'No: it is 7 away (3 + 4)', 'We can\'t tell without measuring'], ans: 0,
      after: 'Pythagoras: 3² + 4² = 5². Every point (' + X + ', ' + Y + ') with ' + X + SQ + ' + ' + Y + SQ + ' = 25 is 5 from the origin, and together those points make a circle.'
    },
    notes: [
      { text: 'This circle has centre (0, 0) and radius 5. The point (3, 4) is on it. Check with Pythagoras.',
        manip: { h: 0, k: 0, r: 5 }, blank: { type: 'type', text: '3² + 4² = {{0}}', ans: [25], no: '9 + 16.' },
        keep: '<div class="eqbox">' + X + SQ + ' + ' + Y + SQ + ' = ' + v('r') + SQ + '</div> A circle centred at the origin: every point is ' + v('r') + ' away, so ' + X + SQ + ' + ' + Y + SQ + ' = {{0}} for ' + v('r') + ' = 5.' },
      { text: 'Move the centre to (2, −1), keeping the radius 5.',
        manip: { h: 0, k: 0, r: 5 }, blank: { type: 'manip', check: function (s) { return s.h === 2 && s.k === -1 && s.r === 5; }, ans: 'centre (2, −1), radius 5', fill: function (m) { m.set({ h: 2, k: -1, r: 5 }); }, no: 'Set centre x to 2, centre y to −1 and the radius to 5.' },
        keep: 'Centre (2, −1), radius 5: (' + X + ' − 2)' + SQ + ' + (' + Y + ' + 1)' + SQ + ' = 25.' },
      { text: 'Why does the ' + Y + ' bracket say + 1 when the centre\'s ' + Y + ' is −1?',
        blank: { type: 'choose', choices: [Y + ' − (−1) = ' + Y + ' + 1', 'It is a mistake', 'Circles always use +'], ans: 0, no: 'The form subtracts the centre: ' + Y + ' − ' + v('k') + '.' },
        keep: '<div class="eqbox">(' + X + ' − ' + v('h') + ')' + SQ + ' + (' + Y + ' − ' + v('k') + ')' + SQ + ' = ' + v('r') + SQ + '</div> Centre (' + v('h') + ', ' + v('k') + '). Trap: the signs in the brackets are the opposite of the centre\'s.' },
      { text: 'The circle (' + X + ' + 3)' + SQ + ' + (' + Y + ' − 4)' + SQ + ' = 49. Its centre and radius are…',
        blank: { type: 'type', text: 'centre ({{0}}, {{1}}), radius {{2}}', ans: [-3, 4, 7], no: 'Flip the signs: (−3, 4). The radius is √49.' },
        keep: '(' + X + ' + 3)' + SQ + ' + (' + Y + ' − 4)' + SQ + ' = 49: centre (−3, 4), radius 7 (not 49: the right side is ' + v('r') + SQ + ').' },
      { text: 'Centre (1, 2), through the point (4, 6). Find ' + v('r') + SQ + ' with the distance: 3 across, 4 up.',
        blank: { type: 'type', text: 'r² = 3² + 4² = {{0}}', ans: [25], no: '9 + 16.' },
        keep: 'From a centre and a point: ' + v('r') + SQ + ' = (across)' + SQ + ' + (up)' + SQ + '. Here (' + X + ' − 1)' + SQ + ' + (' + Y + ' − 2)' + SQ + ' = 25.' },
      { text: X + SQ + ' − 6' + X + ' + ' + Y + SQ + ' + 4' + Y + ' = 12 is a circle too. Complete the square: what do you add for ' + X + SQ + ' − 6' + X + '?',
        blank: { type: 'choose', choices: ['9, since (−6 ÷ 2)² = 9', '36', '3'], ans: 0, no: 'Halve −6, then square.' },
        keep: 'Add 9 for ' + X + ' and 4 for ' + Y + ', on both sides: (' + X + ' − 3)' + SQ + ' + (' + Y + ' + 2)' + SQ + ' = 25. Centre (3, −2), radius 5.' }
    ],
    example: {
      q: 'Write the equation of the circle with centre (−2, 5) and radius 3, then check that (1, 5) is on it.',
      steps: [
        { type: 'mc', q: 'The equation?', choices: ['(' + X + ' + 2)' + SQ + ' + (' + Y + ' − 5)' + SQ + ' = 9', '(' + X + ' − 2)' + SQ + ' + (' + Y + ' + 5)' + SQ + ' = 9', '(' + X + ' + 2)' + SQ + ' + (' + Y + ' − 5)' + SQ + ' = 3'], ans: 0 },
        { type: 'num', q: 'At (1, 5) the left side is?', ans: [9] }
      ],
      whys: ['Subtract the centre: ' + X + ' − (−2) = ' + X + ' + 2; and ' + v('r') + SQ + ' = 9.', eq('(1 + 2)' + SQ + ' + (5 − 5)' + SQ + ' = 9 + 0 = 9 ✓')]
    },
    summaryTitle: 'Equation of a circle'
  };
})();
