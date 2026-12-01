/* Skill: Distance between two points on the coordinate plane (g-distance).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a coordinate plane where the student
   drags two points and sees the right triangle between them (the run and the rise are its legs), guided practice in
   decide / do steps, then On your own. Problems are generated fresh each time; every answer is computed with the
   Pythagorean theorem and then checked a second way (Math.hypot on the coordinates). */
(function () {
  'use strict';
  var ID = 'g-distance';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {};
  var v = function (s) { return '<i class="mv">' + s + '</i>'; };
  var eq = function (h) { return window.SFA_ENGINE ? window.SFA_ENGINE.eq(h) : '<div class="eqln">' + h + '</div>'; };
  var fm = function (n) { return n < 0 ? '−' + (-n) : String(n); };
  var pt = function (p) { return '(' + fm(p[0]) + ', ' + fm(p[1]) + ')'; };
  var pr = function (n) { return n < 0 ? '(' + fm(n) + ')' : fm(n); };
  var sq = function (h) { return h + '<sup>2</sup>'; };
  var root = function (h) { return '√<span class="gd-rad">' + h + '</span>'; };
  var sub = function (s, k) { return v(s) + '<sub>' + k + '</sub>'; };
  var RUN = function (h) { return '<span class="gd-cr">' + h + '</span>'; }, RISE = function (h) { return '<span class="gd-cu">' + h + '</span>'; };
  var FORM = v('d') + ' = ' + root(sq('(' + sub('x', 2) + ' − ' + sub('x', 1) + ')') + ' + ' + sq('(' + sub('y', 2) + ' − ' + sub('y', 1) + ')'));

  var CSS = [
    '.gd-manip{margin:10px 0;max-width:470px}',
    '.gd-svg{width:100%;height:auto;display:block;background:var(--paper,#FBF8EE);border-radius:12px;touch-action:none;-webkit-user-select:none;user-select:none}',
    '.gd-gl{stroke:#D6CFBB;stroke-width:1}.gd-ax{stroke:#2A2638;stroke-width:2}',
    '.gd-tn{font:600 11px var(--mono,monospace);fill:#5A5468;text-anchor:middle;paint-order:stroke;stroke:#FBF8EE;stroke-width:3px}.gd-axl{font:italic 700 16px "STIX Two Text","Times New Roman",serif;fill:#2A2638}',
    '.gd-run{stroke:#B85C00;stroke-width:4;stroke-linecap:round}.gd-rise{stroke:#1F5FA8;stroke-width:4;stroke-linecap:round}',
    '.gd-hyp{stroke:#1C7F45;stroke-width:4;stroke-linecap:round}.gd-side{stroke:#1C7F45;stroke-width:3.5;fill:#1C7F45;fill-opacity:.08;stroke-linejoin:round}',
    '.gd-rt{fill:none;stroke:#2A2638;stroke-width:1.5}',
    '.gd-pt{fill:#1B1A22}.gd-h{fill:#FFC94A;stroke:#1B1A22;stroke-width:3;cursor:move}.gd-h:focus{outline:none;stroke:#C2392B;stroke-width:4}',
    '.gd-lab{font:700 14px var(--ui,sans-serif);fill:#1B1A22;paint-order:stroke;stroke:#FBF8EE;stroke-width:4px;stroke-linejoin:round}',
    '.gd-ll{font:800 15px "STIX Two Text","Times New Roman",serif;paint-order:stroke;stroke:#FBF8EE;stroke-width:4px;stroke-linejoin:round;dominant-baseline:central}',
    '.gd-ll.r{fill:#9A4A00}.gd-ll.u{fill:#174C88}.gd-ll.d{fill:#145C33}',
    '.gd-read{font-size:15px;margin-top:6px;min-height:2.8em;line-height:1.5;color:var(--ink)}',
    '.gd-cr{color:#9A4A00;font-weight:700}.gd-cu{color:#1F5FA8;font-weight:700}.gd-cd{color:#1C7F45;font-weight:700}',
    '.gd-rad{display:inline-block;border-top:1.5px solid currentColor;padding:.1em .12em 0;margin-left:.04em;line-height:1.2}',
    '.gd-btns{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}',
    '.gd-btns button[aria-pressed=true]{background:#FFF4D6;border-color:#C99A1E;color:#1F1B2D}',
    '.gd-tip{font-size:13px;color:var(--muted);margin-top:4px}'
  ].join('\n');
  function css() { if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return; var s = document.createElement('style'); s.id = 'sk-' + ID; s.textContent = CSS; document.head.appendChild(s); }

  /* ---------------- the manipulative: two points and the right triangle between them ----------------
     cfg: { a, b (points [x, y]), names, drag (move A and B), tri (draw the run, rise and distance; default on),
            legs (label the legs with their lengths), dLab (a label for the distance, e.g. '?'), coords (label the
            points with their coordinates), poly (a triangle of three points instead, for perimeter), still, noRead } */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', R = 8, C = 24, PAD = 30, S = 2 * R * C + 2 * PAD;
    var still = !!cfg.still, drag = !!cfg.drag && !still, noRead = !!cfg.noRead || still, locked = false;
    var names = cfg.names || ['A', 'B', 'C'], st = { a: (cfg.a || [-2, -1]).slice(), b: (cfg.b || [2, 2]).slice() }, showTri = cfg.tri !== false;
    function sv(tag, at, txt) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; return e; }
    var svg = sv('svg', { 'class': 'gd-svg', viewBox: '0 0 ' + S + ' ' + S, role: 'img' });
    var read = document.createElement('div'); read.className = 'gd-read'; read.setAttribute('aria-live', 'polite');
    function X(x) { return PAD + (x + R) * C; } function Y(y) { return PAD + (R - y) * C; }
    function clampX(x, w) { return Math.max(4 + w, Math.min(S - 4 - w, x)); }
    function lab(x, y, txt, cls, anchor) { svg.appendChild(sv('text', { 'class': cls, x: x, y: Math.max(12, Math.min(S - 8, y)), 'text-anchor': anchor || 'middle' }, txt)); }
    function ptLabel(p, name, away) {   // a point's name (and coordinates) on the side away from the rest of the figure
      var txt = name + (cfg.coords ? pt(p) : ''), w = txt.length * 4.1, ax = away[0], ay = away[1];
      var x = X(p[0]) + (ax > 0.3 ? 10 + w : ax < -0.3 ? -10 - w : 0), y = Y(p[1]) + (ay > 0 ? -12 : 21);
      lab(clampX(x, w), y, txt, 'gd-lab');
    }
    function grid() {
      for (var i = -R; i <= R; i++) { svg.appendChild(sv('line', { 'class': 'gd-gl', x1: X(i), y1: Y(-R), x2: X(i), y2: Y(R) })); svg.appendChild(sv('line', { 'class': 'gd-gl', x1: X(-R), y1: Y(i), x2: X(R), y2: Y(i) })); }
      svg.appendChild(sv('line', { 'class': 'gd-ax', x1: X(-R), y1: Y(0), x2: X(R), y2: Y(0) }));
      svg.appendChild(sv('line', { 'class': 'gd-ax', x1: X(0), y1: Y(-R), x2: X(0), y2: Y(R) }));
      svg.appendChild(sv('text', { 'class': 'gd-axl', x: X(R) - 4, y: Y(0) - 8, 'text-anchor': 'end' }, 'x'));
      svg.appendChild(sv('text', { 'class': 'gd-axl', x: X(0) + 8, y: Y(R) + 14 }, 'y'));
      for (i = -R; i <= R; i++) if (i && i % 2 === 0) { svg.appendChild(sv('text', { 'class': 'gd-tn', x: X(i), y: Y(0) + 15 }, fm(i))); svg.appendChild(sv('text', { 'class': 'gd-tn', x: X(0) - 12, y: Y(i) + 4 }, fm(i))); }
    }
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      grid();
      if (cfg.poly) {   // a triangle for perimeter problems: three labelled vertices, no answers drawn
        var P = cfg.poly, cx = (P[0][0] + P[1][0] + P[2][0]) / 3, cy = (P[0][1] + P[1][1] + P[2][1]) / 3;
        svg.appendChild(sv('polygon', { 'class': 'gd-side', points: P.map(function (p) { return X(p[0]) + ',' + Y(p[1]); }).join(' ') }));
        P.forEach(function (p, i) { svg.appendChild(sv('circle', { 'class': 'gd-pt', cx: X(p[0]), cy: Y(p[1]), r: 5 })); var dx = p[0] - cx, dy = p[1] - cy, d = Math.hypot(dx, dy) || 1; ptLabel(p, names[i], [dx / d, dy / d]); });
        svg.setAttribute('aria-label', 'Coordinate plane with triangle ' + names.join('') + ' at ' + P.map(function (p, i) { return names[i] + ' ' + pt(p).replace(/−/g, 'minus '); }).join(', ') + '.');
        read.innerHTML = ''; return;
      }
      var A = st.a, B = st.b, K = [B[0], A[1]], run = Math.abs(B[0] - A[0]), rise = Math.abs(B[1] - A[1]);
      if (showTri && run && rise) {
        svg.appendChild(sv('line', { 'class': 'gd-run', x1: X(A[0]), y1: Y(A[1]), x2: X(K[0]), y2: Y(K[1]) }));
        svg.appendChild(sv('line', { 'class': 'gd-rise', x1: X(K[0]), y1: Y(K[1]), x2: X(B[0]), y2: Y(B[1]) }));
        var sx = A[0] < K[0] ? -1 : 1, sy = B[1] > K[1] ? -1 : 1, q = 11;   // the right-angle mark at the corner, inside the triangle
        svg.appendChild(sv('path', { 'class': 'gd-rt', d: 'M' + (X(K[0]) + sx * q) + ' ' + Y(K[1]) + ' L' + (X(K[0]) + sx * q) + ' ' + (Y(K[1]) + sy * q) + ' L' + X(K[0]) + ' ' + (Y(K[1]) + sy * q) }));
        if (cfg.legs) {
          var mrx = (A[0] + K[0]) / 2, mry = (K[1] + B[1]) / 2;   // keep leg labels off the grid lines and axes
          if (mrx === Math.round(mrx)) mrx += 0.5; if (mry === Math.round(mry)) mry += 0.5;
          lab(X(mrx), Y(K[1]) + (B[1] > A[1] ? 16 : -12), String(run), 'gd-ll r');
          lab(X(K[0]) + (A[0] < K[0] ? 12 : -12), Y(mry), String(rise), 'gd-ll u', A[0] < K[0] ? 'start' : 'end');
        }
      }
      if (showTri || cfg.dLab) svg.appendChild(sv('line', { 'class': 'gd-hyp', x1: X(A[0]), y1: Y(A[1]), x2: X(B[0]), y2: Y(B[1]) }));
      if (cfg.dLab) {   // the distance label sits on the far side of the slanted line from the corner
        var mx = (X(A[0]) + X(B[0])) / 2, my = (Y(A[1]) + Y(B[1])) / 2, ox = mx - X(K[0]), oy = my - Y(K[1]), od = Math.hypot(ox, oy) || 1;
        lab(mx + 16 * ox / od, my + 16 * oy / od, cfg.dLab, 'gd-ll d', ox > 4 ? 'start' : ox < -4 ? 'end' : 'middle');
      }
      [A, B].forEach(function (p, i) {
        var o = i ? A : B, dx = p[0] - o[0], dy = p[1] - o[1], d = Math.hypot(dx, dy) || 1;
        if (drag && !locked) {
          var h = sv('circle', { 'class': 'gd-h', cx: X(p[0]), cy: Y(p[1]), r: 10, tabindex: '0', role: 'slider', 'data-k': i ? 'b' : 'a', 'aria-label': 'Point ' + names[i] + ' at ' + pt(p).replace(/−/g, 'minus ') + '. Use the arrow keys to move it.' });
          h.addEventListener('keydown', function (e) {
            var m = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (!m) return;
            e.preventDefault(); var k = i ? 'b' : 'a', o2 = {}; o2[k] = [st[k][0] + m[0], st[k][1] + m[1]]; set(o2);
            setTimeout(function () { var hh = svg.querySelector('.gd-h[data-k=' + k + ']'); if (hh) hh.focus(); }, 0);
          });
          svg.appendChild(h);
        } else svg.appendChild(sv('circle', { 'class': 'gd-pt', cx: X(p[0]), cy: Y(p[1]), r: 5.5 }));
        ptLabel(p, names[i], [dx / d, dy / d]);
      });
      var d2 = run * run + rise * rise, dd = Math.sqrt(d2), dTxt = Math.abs(dd - Math.round(dd)) < 1e-9 ? String(Math.round(dd)) : root(d2) + ' ≈ ' + dd.toFixed(2);
      svg.setAttribute('aria-label', 'Coordinate plane. ' + names[0] + ' at ' + pt(A).replace(/−/g, 'minus ') + ', ' + names[1] + ' at ' + pt(B).replace(/−/g, 'minus ') + '.' + (showTri && !noRead ? ' Run ' + run + ', rise ' + rise + '.' : ''));
      if (noRead) { read.innerHTML = ''; return; }
      read.innerHTML = names[0] + pt(A) + ', ' + names[1] + pt(B) + ' · run ' + RUN(run) + ', rise ' + RISE(rise) +
        '<br><span class="gd-cd">' + v('d') + '</span> = ' + root(sq(RUN(run)) + ' + ' + sq(RISE(rise))) + ' = ' + root(d2) + (Math.abs(dd - Math.round(dd)) < 1e-9 ? ' = <b>' + dTxt + '</b>' : ' ≈ ' + dd.toFixed(2));
    }
    function cl(p) { return [Math.max(-R, Math.min(R, p[0])), Math.max(-R, Math.min(R, p[1]))]; }
    function set(o) { if (locked) return; if (o.a) st.a = cl(o.a); if (o.b) st.b = cl(o.b); if (o.tri != null) showTri = o.tri; draw(); }
    var hold = null;
    function g(e) { var r = svg.getBoundingClientRect(), s = S / r.width; return [Math.round(((e.clientX - r.left) * s - PAD) / C - R), Math.round(R - ((e.clientY - r.top) * s - PAD) / C)]; }
    function gf(e) { var r = svg.getBoundingClientRect(), s = S / r.width; return [((e.clientX - r.left) * s - PAD) / C - R, R - ((e.clientY - r.top) * s - PAD) / C]; }
    svg.addEventListener('pointerdown', function (e) {
      if (!drag || locked) return; var f = gf(e), da = Math.hypot(f[0] - st.a[0], f[1] - st.a[1]), db = Math.hypot(f[0] - st.b[0], f[1] - st.b[1]);
      if (Math.min(da, db) > 1.6) return; hold = da <= db ? 'a' : 'b'; try { svg.setPointerCapture(e.pointerId); } catch (er) { } e.preventDefault();
    });
    svg.addEventListener('pointermove', function (e) { if (!hold) return; var q = g(e), o = {}; if (q[0] === st[hold][0] && q[1] === st[hold][1]) return; o[hold] = q; set(o); });
    svg.addEventListener('pointerup', function () { hold = null; });
    var node = document.createElement('div'); node.className = 'gd-manip'; node.appendChild(svg); node.appendChild(read);
    if (drag) {
      var btns = document.createElement('div'); btns.className = 'gd-btns';
      var tb = document.createElement('button'); tb.type = 'button'; tb.className = 'btn small'; tb.textContent = '◺ Right triangle'; tb.setAttribute('aria-pressed', showTri ? 'true' : 'false');
      tb.onclick = function () { if (locked) return; set({ tri: !showTri }); tb.setAttribute('aria-pressed', showTri ? 'true' : 'false'); };
      btns.appendChild(tb); node.appendChild(btns);
      var tip = document.createElement('div'); tip.className = 'gd-tip'; tip.textContent = 'Drag point A or B (or tab to a point and use the arrow keys).'; node.appendChild(tip);
    }
    draw();
    return { node: node, get: function () { var run = Math.abs(st.b[0] - st.a[0]), rise = Math.abs(st.b[1] - st.a[1]); return { a: st.a.slice(), b: st.b.slice(), run: run, rise: rise, d: Math.hypot(run, rise) }; }, set: set,
      lock: function () { locked = true; if (tb) tb.disabled = true; draw(); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): two points in the first quadrant. level 2 (Developed): points in different quadrants, so the
     differences cross zero. level 3 (Deep, stretch): the perimeter of a triangle on the coordinate plane. */
  var TRIPLES = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17]];
  function nz(R, lo, hi) { var n; do { n = R.i(lo, hi); } while (!n); return n; }
  function startDecide() {
    return { kind: 'decide', key: 'dist-start', type: 'mc', q: 'How do you start finding the distance from A to B?',
      choices: ['Draw a right triangle: find the run and the rise', 'Add the ' + v('x') + '-coordinates and add the ' + v('y') + '-coordinates', 'Count the grid squares along the slanted line'], ans: 0,
      trap: [{ choice: 1, say: 'Adding coordinates gives a new point, not a length. You need how far apart the points are.' }, { choice: 2, say: 'A slanted line cuts squares at odd angles, so counting them does not work. Use the run and the rise.' }],
      hint: 'The slanted segment AB is the longest side of a right triangle. What are its two legs?', why: 'The run and the rise are the legs of a right triangle, and AB is its hypotenuse.' };
  }
  function legWhy(c, b, a, col, word) {   // x2 − x1 worked out; a negative difference still means a positive length
    var dlt = sub(c, 2) + ' − ' + sub(c, 1);
    if (b - a >= 0) return eq(col(word) + ' = ' + fm(b) + ' − ' + pr(a)) + eq(col(word) + ' = ' + col(b - a));
    return eq(dlt + ' = ' + fm(b) + ' − ' + pr(a)) + eq(dlt + ' = ' + fm(b - a)) + 'A length is never negative, so the ' + word + ' is ' + col(a - b) + ' units.';
  }
  function legSteps(A, B, signed) {
    var run = Math.abs(B[0] - A[0]), rise = Math.abs(B[1] - A[1]);
    var rq = signed ? 'The run: how far is it from ' + v('x') + ' = ' + fm(A[0]) + ' to ' + v('x') + ' = ' + fm(B[0]) + '?' : 'The run (the change in ' + v('x') + ') from A to B is ?';
    var uq = signed ? 'The rise: how far is it from ' + v('y') + ' = ' + fm(A[1]) + ' to ' + v('y') + ' = ' + fm(B[1]) + '?' : 'The rise (the change in ' + v('y') + ') from A to B is ?';
    var rTrap = [Math.abs(B[0] + A[0]), Math.abs(Math.abs(B[0]) - Math.abs(A[0]))].filter(function (t) { return t !== run; });
    var uTrap = [Math.abs(B[1] + A[1]), Math.abs(Math.abs(B[1]) - Math.abs(A[1]))].filter(function (t) { return t !== rise; });
    return [
      { kind: 'do', type: 'num', q: rq, lab: 'run =', unit: 'units', ans: [run], hint: 'Subtract the ' + v('x') + '-coordinates: ' + sub('x', 2) + ' − ' + sub('x', 1) + '. Subtracting a negative means adding.',
        why: legWhy('x', B[0], A[0], RUN, 'run') + (signed && (A[0] < 0) !== (B[0] < 0) ? 'The points are on opposite sides of the ' + v('y') + '-axis, so the distances to the axis add.' : ''),
        trap: rTrap.length ? { v: rTrap, say: 'Check the signs: ' + fm(B[0]) + ' − ' + pr(A[0]) + '. Count the steps from one ' + v('x') + ' to the other on the axis.' } : undefined },
      { kind: 'do', type: 'num', q: uq, lab: 'rise =', unit: 'units', ans: [rise], hint: 'Subtract the ' + v('y') + '-coordinates: ' + sub('y', 2) + ' − ' + sub('y', 1) + '. A length is never negative.',
        why: legWhy('y', B[1], A[1], RISE, 'rise'),
        trap: uTrap.length ? { v: uTrap, say: 'Check the signs: ' + fm(B[1]) + ' − ' + pr(A[1]) + '. Count the steps from one ' + v('y') + ' to the other.' } : undefined }
    ];
  }
  function pythSteps(run, rise, d, final) {
    var d2 = d * d;
    return [
      { kind: 'decide', key: 'dist-pyth', type: 'mc', q: 'You have the two legs, ' + run + ' and ' + rise + '. What next?',
        choices: ['Use the Pythagorean theorem: run² + rise² = ' + v('d') + '²', 'Add the legs: run + rise = ' + v('d'), 'Multiply the legs: run × rise = ' + v('d')], ans: 0,
        trap: [{ choice: 1, say: 'Adding the legs is the walk along the grid, which is longer than the straight line.' }, { choice: 2, say: 'Multiplying the legs gives an area, not a length.' }],
        hint: 'The distance is the hypotenuse of a right triangle. Which rule links the three sides?', why: eq(sq(v('a')) + ' + ' + sq(v('b')) + ' = ' + sq(v('c'))) + 'The legs are the run and the rise; the hypotenuse is the distance ' + v('d') + '.' },
      { kind: 'do', type: 'num', q: run + '² + ' + rise + '² = ' + v('d') + '². What is ' + v('d') + '²?', lab: v('d') + '² =', ans: [d2], hint: 'Square each leg first: ' + run + ' × ' + run + ' and ' + rise + ' × ' + rise + '. Then add.',
        why: eq(sq(v('d')) + ' = ' + sq(RUN(run)) + ' + ' + sq(RISE(rise))) + eq(sq(v('d')) + ' = ' + run * run + ' + ' + rise * rise) + eq(sq(v('d')) + ' = ' + d2),
        trap: { v: [2 * run + 2 * rise, (run + rise) * (run + rise)], say: 'Square each leg (multiply it by itself), then add the squares.' } },
      { kind: 'decide', key: 'dist-root', type: 'mc', q: v('d') + '² = ' + d2 + '. How do you get ' + v('d') + '?', choices: ['Take the square root of ' + d2, 'Divide ' + d2 + ' by 2', v('d') + ' is ' + d2 + ': you are done'], ans: 0,
        trap: [{ choice: 1, say: 'Squaring is undone by a square root, not by halving.' }, { choice: 2, say: d2 + ' is ' + v('d') + '², not ' + v('d') + '. Undo the square.' }],
        hint: 'You know ' + v('d') + ' × ' + v('d') + '. What undoes squaring?', why: 'The square root undoes the square: ' + v('d') + ' = ' + root(d2) + '.' },
      { kind: 'do', type: 'num', final: final ? 1 : 0, q: v('d') + ' = ' + root(d2) + ' = ?', lab: 'Distance =', unit: 'units', ans: [d], hint: 'Which whole number times itself makes ' + d2 + '?',
        why: eq(v('d') + ' = ' + root(d2)) + eq(v('d') + ' = ' + d + ' units') + 'Check: ' + d + ' × ' + d + ' = ' + d2 + ' ✓',
        trap: [{ v: [run + rise], say: 'That is run + rise, the path along the grid. The straight line is shorter: use ' + sq(v('a')) + ' + ' + sq(v('b')) + ' = ' + sq(v('c')) + '.' }, { v: [d2], say: 'That is ' + v('d') + '². Take the square root.' }] }
    ];
  }
  function twoPoints(R, level) {
    for (var t = 0; t < 300; t++) {
      var T = R.pick(level === 1 ? TRIPLES.slice(0, 4) : TRIPLES), sx = R.f() < .5 ? 1 : -1, sy = R.f() < .5 ? 1 : -1;
      if (level === 1) { sx = 1; sy = R.f() < .5 ? 1 : -1; }
      var dx = sx * T[0], dy = sy * T[1], A, B;
      if (level === 1) A = [R.i(0, 8), R.i(0, 8)]; else A = [R.i(-8, 8), R.i(-8, 8)];
      B = [A[0] + dx, A[1] + dy];
      if (Math.max(Math.abs(B[0]), Math.abs(B[1])) > 8) continue;
      if (level === 1 && (B[0] < 0 || B[1] < 0)) continue;
      if (level === 2) {   // the differences must cross zero: the points are on opposite sides of an axis, with a negative coordinate
        var crossX = (A[0] < 0) !== (B[0] < 0) && A[0] && B[0], crossY = (A[1] < 0) !== (B[1] < 0) && A[1] && B[1];
        if (!crossX || !(crossY || R.f() < .3)) continue;
        if (Math.abs(B[0] + A[0]) === T[0] || Math.abs(B[1] + A[1]) === T[1]) continue;
      }
      return { A: A, B: B, T: T };
    }
    return level === 1 ? { A: [1, 2], B: [7, 10], T: [6, 8, 10] } : { A: [-3, 2], B: [5, -4], T: [8, 6, 10] };
  }
  function gen(level, R) {
    R.f();   // the first draw of a freshly seeded generator can be small; skip it so every problem type comes up
    if (level < 3) {
      var o = twoPoints(R, level), A = o.A, B = o.B, run = Math.abs(B[0] - A[0]), rise = Math.abs(B[1] - A[1]), d = o.T[2];
      return {
        q: 'Find the distance between <b>A' + pt(A) + '</b> and <b>B' + pt(B) + '</b>.',
        fig: { manip: { a: A, b: B, coords: true, tri: false, dLab: null, noRead: true } },
        steps: [startDecide()].concat(legSteps(A, B, level === 2), pythSteps(run, rise, d, true)),
        verify: function () { return Math.abs(Math.hypot(B[0] - A[0], B[1] - A[1]) - d) < 1e-9 && run * run + rise * rise === d * d && [A, B].every(function (p) { return Math.abs(p[0]) <= 8 && Math.abs(p[1]) <= 8; }); }
      };
    }
    // level 3: the perimeter of a triangle; one side lies along a grid line, the other two are slanted (or one is, for a right triangle)
    var CF = [[3, 4, 4, 1], [4, 3, 3, 1], [8, 6, 6, 1], [12, 5, 5, 1], [12, 5, 9, 1], [8, 6, 15, 0], [12, 5, 9, 0], [4, 3, 0, 1], [8, 6, 0, 1], [6, 8, 0, 1], [12, 5, 0, 1], [3, 4, 0, 1], [8, 15, 0, 1]];
    var c, P, t;
    for (t = 0; t < 200; t++) {
      c = R.pick(CF); var h = c[0], a1 = c[1], a2 = c[2], inside = c[3];
      var base = inside ? [[-a1, 0], [a2, 0]] : [[a1 < a2 ? a1 : a2, 0], [a1 < a2 ? a2 : a1, 0]];   // the apex is at x = 0
      var pts = [base[0], base[1], [0, h]];
      if (R.f() < .5) pts = pts.map(function (p) { return [p[0], -p[1]]; });
      if (R.f() < .5) pts = pts.map(function (p) { return [-p[0], p[1]]; });
      if (R.f() < .5) pts = pts.map(function (p) { return [p[1], p[0]]; });
      var xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; });
      var mnx = Math.min.apply(null, xs), mxx = Math.max.apply(null, xs), mny = Math.min.apply(null, ys), mxy = Math.max.apply(null, ys);
      if (mxx - mnx > 15 || mxy - mny > 15) continue;
      var ox = R.i(-7 - mnx, 7 - mxx), oy = R.i(-7 - mny, 7 - mxy);
      P = pts.map(function (p) { return [p[0] + ox, p[1] + oy]; });
      if (P.every(function (p) { return p[0] && p[1]; }) || R.f() < .4) break;
    }
    // name them: A and B on the grid-line side, C the apex
    var sides = [[0, 1], [1, 2], [0, 2]], NM = ['A', 'B', 'C'];
    function len(i, j) { var dx = Math.abs(P[i][0] - P[j][0]), dy = Math.abs(P[i][1] - P[j][1]); if (!dx || !dy) return { d: dx + dy, dx: dx, dy: dy, flat: true }; var dd = Math.round(Math.sqrt(dx * dx + dy * dy)); return { d: dd, dx: dx, dy: dy, flat: false }; }
    var L = sides.map(function (s) { return len(s[0], s[1]); }), per = L[0].d + L[1].d + L[2].d;
    var steps = [{ kind: 'decide', key: 'per-how', type: 'mc', q: 'How do you find the perimeter of △ABC?', choices: ['Find all three side lengths, then add them', 'Add the coordinates of the three vertices', 'Find the area, then double it'], ans: 0,
      trap: [{ choice: 1, say: 'Coordinates are positions, not lengths. The perimeter is the distance around.' }, { choice: 2, say: 'Area measures the inside. Perimeter is the distance around the sides.' }],
      hint: 'Perimeter is the distance all the way around.', why: 'Perimeter = AB + BC + AC.' }];
    var slantAsked = false;
    sides.forEach(function (s, k) {
      var nm = NM[s[0]] + NM[s[1]], l = L[k], p = P[s[0]], q = P[s[1]];
      if (l.flat) { steps.push({ kind: 'do', type: 'num', q: nm + ' lies along a grid line, from ' + pt(p) + ' to ' + pt(q) + '. How long is ' + nm + '?', lab: nm + ' =', unit: 'units', ans: [l.d], hint: 'Only one coordinate changes. Subtract it.',
        why: eq(nm + ' = ' + (l.dx ? fm(Math.max(p[0], q[0])) + ' − ' + pr(Math.min(p[0], q[0])) : fm(Math.max(p[1], q[1])) + ' − ' + pr(Math.min(p[1], q[1])))) + eq(nm + ' = ' + l.d + ' units'),
        trap: { v: [Math.abs(p[0] + q[0]) + Math.abs(p[1] + q[1])].filter(function (x) { return x !== l.d; }), say: 'Check the signs when you subtract a negative coordinate.' } }); return; }
      if (!slantAsked) { slantAsked = true; steps.push({ kind: 'decide', key: 'per-slant', type: 'mc', q: nm + ' is slanted. How do you find its length?', choices: ['Find its run and rise, then use the Pythagorean theorem', 'Add its run and its rise', 'Measure it with the grid squares along it'], ans: 0,
        trap: [{ choice: 1, say: 'Run + rise is the path along the grid, which is longer than the slanted side.' }, { choice: 2, say: 'The squares along a slanted side are cut at angles, so counting does not work.' }],
        hint: 'A slanted side is the hypotenuse of a right triangle.', why: 'Run and rise are the legs; the slanted side is the hypotenuse.' }); }
      steps.push({ kind: 'do', type: 'num', q: 'For ' + nm + ', from ' + pt(p) + ' to ' + pt(q) + ': the run and the rise are ?', lab: 'run, rise =', ans: [l.dx, l.dy], hint: 'Subtract the ' + v('x') + '-coordinates, then the ' + v('y') + '-coordinates. Lengths are positive.',
        why: eq(RUN('run') + ' = ' + RUN(l.dx) + ', ' + RISE('rise') + ' = ' + RISE(l.dy)) });
      steps.push({ kind: 'do', type: 'num', q: nm + ' = ' + root(sq(RUN(l.dx)) + ' + ' + sq(RISE(l.dy))) + ' = ?', lab: nm + ' =', unit: 'units', ans: [l.d], hint: 'Square each, add, then take the square root.',
        why: eq(nm + ' = ' + root(l.dx * l.dx + ' + ' + l.dy * l.dy)) + eq(nm + ' = ' + root(l.d * l.d)) + eq(nm + ' = ' + l.d + ' units'),
        trap: [{ v: [l.dx + l.dy], say: 'That adds the run and the rise. Use the Pythagorean theorem.' }, { v: [l.d * l.d], say: 'That is the square of the length. Take the square root.' }] });
    });
    steps.push({ kind: 'do', type: 'num', final: 1, q: 'Perimeter = ' + L[0].d + ' + ' + L[1].d + ' + ' + L[2].d + ' = ?', lab: 'Perimeter =', unit: 'units', ans: [per], hint: 'Add the three side lengths.',
      why: eq('Perimeter = AB + BC + AC') + eq('Perimeter = ' + L[0].d + ' + ' + L[1].d + ' + ' + L[2].d) + eq('Perimeter = ' + per + ' units'),
      trap: { v: [L[0].dx + L[0].dy + L[1].dx + L[1].dy + L[2].dx + L[2].dy], say: 'That adds runs and rises. Each slanted side needs the Pythagorean theorem.' } });
    return {
      q: 'Find the perimeter of △ABC with <b>A' + pt(P[0]) + '</b>, <b>B' + pt(P[1]) + '</b> and <b>C' + pt(P[2]) + '</b>.',
      fig: { manip: { poly: P, coords: true, noRead: true } },
      steps: steps,
      verify: function () {
        var s = 0; for (var i = 0; i < 3; i++) { var p = P[sides[i][0]], q = P[sides[i][1]], h = Math.hypot(p[0] - q[0], p[1] - q[1]); if (Math.abs(h - Math.round(h)) > 1e-9) return false; s += h; }
        return Math.abs(s - per) < 1e-9 && P.every(function (p) { return Math.abs(p[0]) <= 8 && Math.abs(p[1]) <= 8; });
      }
    };
  }

  // a finished step shows its reason in a wrapping flex row, so each reason is kept as one piece (text and math together)
  var oneWhy = function (h) { return '<span class="sk-why">' + h + '</span>'; };
  function wrapGen(level, R) { var p = gen(level, R); if (p) p.steps.forEach(function (s) { s.why = oneWhy(s.why || ''); }); return p; }
  SK[ID] = {
    id: ID, area: 'G', name: 'Distance between two points', full: 'Distance between two points on the coordinate plane',
    manip: manip, gen: wrapGen,
    hook: {
      q: 'A drone flies straight from A to B. A walker goes 6 blocks east, then 8 blocks north, to get to the same place. How far does the drone fly?',
      fig: { manip: { a: [-4, -4], b: [2, 4], legs: true, dLab: '?', noRead: true } },
      choices: ['14 blocks: the same as the walker', '10 blocks', '2 blocks'], ans: 1,
      after: '10 blocks. The walk is the two legs of a right triangle; the flight is the slanted side. The <b>Pythagorean theorem</b> finds it: 6² + 8² = 100, and √100 = 10. That is how you find the distance between any two points.'
    },
    notes: [
      { text: 'Any two points are the ends of the slanted side of a right triangle. Drag the points so the <b>run</b> is <b>4</b> and the <b>rise</b> is <b>3</b>.',
        manip: { a: [-3, -2], b: [3, 3], drag: true }, blank: { type: 'manip', check: function (s) { return s.run === 4 && s.rise === 3; }, ans: 'run 4, rise 3', fill: function (m) { m.set({ a: [-2, -1], b: [2, 2] }); }, no: 'Drag A or B until the readout says run 4, rise 3.' },
        keep: 'The <span class="gd-cr">run</span> and the <span class="gd-cu">rise</span> are the legs of a right triangle; the distance is its hypotenuse.' },
      { text: 'Your triangle has legs 4 and 3. Use the Pythagorean theorem to find the slanted side.', blank: { type: 'type', text: '4² + 3² = {{0}}, so the distance is √25 = {{1}}', ans: [25, 5], no: '4² = 16 and 3² = 9. Add them, then take the square root.' },
        keep: '4² + 3² = {{0}}, so the distance is {{1}} units.' },
      { text: 'The run is how far apart the ' + v('x') + '-coordinates are. Which gives the run?', blank: { type: 'choose', choices: ['run = |' + sub('x', 2) + ' − ' + sub('x', 1) + '|', 'run = ' + sub('x', 2) + ' + ' + sub('x', 1), 'run = ' + sub('y', 2) + ' − ' + sub('x', 1)], ans: 0, no: 'Distance apart means subtract, and keep it positive.' },
        keep: 'run = |' + sub('x', 2) + ' − ' + sub('x', 1) + '|, rise = |' + sub('y', 2) + ' − ' + sub('y', 1) + '|' },
      { text: 'Here A is (−2, −3) and B is (4, 5). Read the legs from the coordinates.', manip: { a: [-2, -3], b: [4, 5], tri: true, coords: true, noRead: true },
        blank: { type: 'type', text: 'run = 4 − (−2) = {{0}}, rise = 5 − (−3) = {{1}}', ans: [6, 8], no: 'Subtracting a negative adds: 4 − (−2) = 4 + 2.' }, keep: 'From (−2, −3) to (4, 5): run {{0}}, rise {{1}}.' },
      { text: 'Now square the legs, add, and take the square root.', blank: { type: 'type', text: 'd = √(6² + 8²) = √100 = {{0}}', ans: [10], no: '36 + 64 = 100. Which number times itself is 100?' },
        keep: v('d') + ' = ' + root('6² + 8²') + ' = ' + root('100') + ' = {{0}}' },
      { text: 'Put it together for any two points (' + sub('x', 1) + ', ' + sub('y', 1) + ') and (' + sub('x', 2) + ', ' + sub('y', 2) + '). Which is the distance formula?',
        blank: { type: 'choose', choices: [FORM, v('d') + ' = (' + sub('x', 2) + ' − ' + sub('x', 1) + ') + (' + sub('y', 2) + ' − ' + sub('y', 1) + ')', v('d') + ' = ' + sq('(' + sub('x', 2) + ' − ' + sub('x', 1) + ')') + ' + ' + sq('(' + sub('y', 2) + ' − ' + sub('y', 1) + ')')], ans: 0, no: 'Square the run and the rise, add, then take the square root.' },
        keep: '<div class="eqbox">' + FORM + '</div>' },
      { text: 'Leo says the distance from (1, 1) to (4, 5) is 3 + 4 = 7. Drag the points to check. Is he right?', manip: { a: [1, 1], b: [4, 5], drag: true },
        blank: { type: 'choose', choices: ['Yes: run + rise is the distance', 'No: 3 + 4 is the walk along the grid; the distance is 5'], ans: 1, no: 'The straight line is shorter than going across and then up: √(9 + 16) = 5.' },
        keep: 'Trap: adding the run and rise (3 + 4 = 7) is wrong. Use ' + root('3² + 4²') + ' = 5.' },
      { text: 'Mia gets ' + v('d') + '² = 169 for two points. What is the distance?', blank: { type: 'type', text: 'd = {{0}} units', ans: [13], no: '169 is ' + v('d') + '². Which number times itself is 169?' },
        keep: 'Trap: ' + v('d') + '² is not the distance. Take the square root at the end: ' + root('169') + ' = {{0}}.' }
    ],
    example: {
      q: 'Find the distance between <b>A(−4, −1)</b> and <b>B(2, 7)</b>.',
      fig: { manip: { a: [-4, -1], b: [2, 7], coords: true, tri: false, noRead: true } },
      steps: [
        { type: 'mc', q: 'What do you find first?', choices: ['The run and the rise between the points', 'The sum of the coordinates', 'The midpoint'], ans: 0 },
        { type: 'num', q: 'Run: 2 − (−4) = ?', ans: [6] },
        { type: 'num', q: 'Rise: 7 − (−1) = ?', ans: [8] },
        { type: 'num', q: '6² + 8² = ' + v('d') + '². What is ' + v('d') + '²?', ans: [100] },
        { type: 'num', q: v('d') + ' = √100 = ?', ans: [10] }
      ],
      whys: ['AB is the hypotenuse of a right triangle whose legs are the run and the rise.', '', '', '', '']
    },
    summaryTitle: 'Distance between two points'
  };
  (function () {
    var w = SK[ID].example.whys;
    w[1] = eq(RUN('run') + ' = 2 − (−4)') + eq(RUN('run') + ' = 6');
    w[2] = eq(RISE('rise') + ' = 7 − (−1)') + eq(RISE('rise') + ' = 8');
    w[3] = eq(sq(v('d')) + ' = 36 + 64') + eq(sq(v('d')) + ' = 100');
    w[4] = eq(v('d') + ' = ' + root('100')) + eq(v('d') + ' = 10 units') + 'Check: run + rise = 14 is longer, as the walk along the grid should be.';
  })();
  SK[ID].example.whys = SK[ID].example.whys.map(oneWhy);
  css();
})();
