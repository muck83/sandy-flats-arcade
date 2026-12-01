/* Skill: Partition a segment in a given ratio (g-partition).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a segment on the coordinate plane, a
   ratio control m : n and a draggable point P; the run and the rise are split into m + n equal steps (a staircase), so
   the student sees that "m : n" means "m of the m + n steps". Guided practice in decide / do steps, then On your own.
   Every answer is computed as A + fraction × (B − A) and checked a second way (P lies on AB, and AP : PB = m : n by
   distances). */
(function () {
  'use strict';
  var ID = 'g-partition';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {};
  var v = function (s) { return '<i class="mv">' + s + '</i>'; };
  var eq = function (h) { return window.SFA_ENGINE ? window.SFA_ENGINE.eq(h) : '<div class="eqln">' + h + '</div>'; };
  var fm = function (n) { return n < 0 ? '−' + (-n) : String(n); };
  var pt = function (p) { return '(' + fm(p[0]) + ', ' + fm(p[1]) + ')'; };
  var pr = function (n) { return n < 0 ? '(' + fm(n) + ')' : fm(n); };
  var sub = function (s, k) { return v(s) + '<sub>' + k + '</sub>'; };
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function frac(a, b) { var g = gcd(a, b); a /= g; b /= g; return b === 1 ? String(a) : '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; }
  function dec(x) { return Math.abs(x - Math.round(x)) < 1e-9 ? fm(Math.round(x)) : fm(+x.toFixed(2)); }
  var RUN = function (h) { return '<span class="gp-cr">' + h + '</span>'; }, RISE = function (h) { return '<span class="gp-cu">' + h + '</span>'; };

  var CSS = [
    '.gp-manip{margin:10px 0;max-width:470px}',
    '.gp-svg{width:100%;height:auto;display:block;background:var(--paper,#FBF8EE);border-radius:12px;touch-action:none;-webkit-user-select:none;user-select:none}',
    '.gp-gl{stroke:#D6CFBB;stroke-width:1}.gp-ax{stroke:#2A2638;stroke-width:2}',
    '.gp-tn{font:600 11px var(--mono,monospace);fill:#5A5468;text-anchor:middle}.gp-axl{font:italic 700 16px "STIX Two Text","Times New Roman",serif;fill:#2A2638}',
    '.gp-seg{stroke:#2A2638;stroke-width:3;stroke-linecap:round}.gp-segA{stroke:#6B47C7;stroke-width:6;stroke-linecap:round;stroke-opacity:.55}',
    '.gp-run{stroke:#B85C00;stroke-width:3;stroke-linecap:round}.gp-rise{stroke:#1F5FA8;stroke-width:3;stroke-linecap:round}',
    '.gp-run.off,.gp-rise.off{stroke-opacity:.3;stroke-dasharray:4 4}',
    '.gp-tick{fill:#FBF8EE;stroke:#2A2638;stroke-width:1.5}',
    '.gp-pt{fill:#1B1A22}.gp-P{fill:#6B47C7;stroke:#FBF8EE;stroke-width:2}.gp-h{fill:#FFC94A;stroke:#1B1A22;stroke-width:3;cursor:move}.gp-h:focus{outline:none;stroke:#C2392B;stroke-width:4}',
    '.gp-lab{font:700 14px var(--ui,sans-serif);fill:#1B1A22;paint-order:stroke;stroke:#FBF8EE;stroke-width:4px;stroke-linejoin:round}',
    '.gp-lab.p{fill:#4B2F96}',
    '.gp-read{font-size:15px;margin-top:6px;min-height:3em;line-height:1.5;color:var(--ink)}',
    '.gp-cr{color:#9A4A00;font-weight:700}.gp-cu{color:#1F5FA8;font-weight:700}.gp-cp{color:#4B2F96;font-weight:700}.gp-ok{color:#1C7F45;font-weight:700}',
    '.gp-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:6px;font-weight:700;color:var(--ink)}',
    '.gp-ctl .gp-rat{font:700 18px "STIX Two Text","Times New Roman",serif;min-width:4.5em;text-align:center}',
    '.gp-ctl button{min-width:2.4em}',
    '.gp-tip{font-size:13px;color:var(--muted);margin-top:4px}'
  ].join('\n');
  function css() { if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return; var s = document.createElement('style'); s.id = 'sk-' + ID; s.textContent = CSS; document.head.appendChild(s); }

  /* ---------------- the manipulative: a segment split into m + n equal steps ----------------
     cfg: { a, b (endpoints), m, n (the ratio), k (P sits k steps from A), ratio (show the m : n buttons), drag (move P),
            stairs (draw the run and rise steps; default on, never when still), showP (default on), coords, still, noRead } */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', R = 8, C = 24, PAD = 30, S = 2 * R * C + 2 * PAD;
    var still = !!cfg.still, noRead = !!cfg.noRead || still, drag = !!cfg.drag && !still, ratio = !!cfg.ratio && !still, locked = false;
    var A = cfg.a || [-3, -2], B = cfg.b || [6, 4], stairs = cfg.stairs !== false && !still, showP = cfg.showP !== false;
    var st = { m: cfg.m || 1, n: cfg.n || 2, k: cfg.k == null ? 1 : cfg.k };
    function sv(tag, at, txt) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; return e; }
    var svg = sv('svg', { 'class': 'gp-svg', viewBox: '0 0 ' + S + ' ' + S, role: 'img' });
    var read = document.createElement('div'); read.className = 'gp-read'; read.setAttribute('aria-live', 'polite');
    function X(x) { return PAD + (x + R) * C; } function Y(y) { return PAD + (R - y) * C; }
    function N() { return st.m + st.n; }
    function at(k) { return [A[0] + (B[0] - A[0]) * k / N(), A[1] + (B[1] - A[1]) * k / N()]; }
    function line(p, q, cls) { svg.appendChild(sv('line', { 'class': cls, x1: X(p[0]), y1: Y(p[1]), x2: X(q[0]), y2: Y(q[1]) })); }
    function label(p, txt, cls, away) {
      var w = txt.length * 4.1, x = X(p[0]) + (away[0] > 0.3 ? 10 + w : away[0] < -0.3 ? -10 - w : 0), y = Y(p[1]) + (away[1] > 0 ? -12 : 21);
      svg.appendChild(sv('text', { 'class': 'gp-lab ' + (cls || ''), x: Math.max(4 + w, Math.min(S - 4 - w, x)), y: Math.max(12, Math.min(S - 8, y)), 'text-anchor': 'middle' }, txt));
    }
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var i;
      for (i = -R; i <= R; i++) { line([i, -R], [i, R], 'gp-gl'); line([-R, i], [R, i], 'gp-gl'); }
      line([-R, 0], [R, 0], 'gp-ax'); line([0, -R], [0, R], 'gp-ax');
      svg.appendChild(sv('text', { 'class': 'gp-axl', x: X(R) - 4, y: Y(0) - 8, 'text-anchor': 'end' }, 'x'));
      svg.appendChild(sv('text', { 'class': 'gp-axl', x: X(0) + 8, y: Y(R) + 14 }, 'y'));
      for (i = -R; i <= R; i++) if (i && i % 2 === 0) { svg.appendChild(sv('text', { 'class': 'gp-tn', x: X(i), y: Y(0) + 15 }, fm(i))); svg.appendChild(sv('text', { 'class': 'gp-tn', x: X(0) - 12, y: Y(i) + 4 }, fm(i))); }
      var n = N(), k = st.k;
      if (stairs) for (i = 0; i < n; i++) {   // each step: across by run ÷ (m + n), then up by rise ÷ (m + n)
        var p = at(i), q = at(i + 1), c = [q[0], p[1]], off = showP && i >= k ? ' off' : '';
        line(p, c, 'gp-run' + off); line(c, q, 'gp-rise' + off);
      }
      line(A, B, 'gp-seg');
      if (showP && k > 0) line(A, at(k), 'gp-segA');
      if (stairs) for (i = 1; i < n; i++) { var tp = at(i); svg.appendChild(sv('circle', { 'class': 'gp-tick', cx: X(tp[0]), cy: Y(tp[1]), r: 3.5 })); }
      var dx = B[0] - A[0], dy = B[1] - A[1], dl = Math.hypot(dx, dy) || 1, ux = dx / dl, uy = dy / dl;
      svg.appendChild(sv('circle', { 'class': 'gp-pt', cx: X(A[0]), cy: Y(A[1]), r: 5.5 })); svg.appendChild(sv('circle', { 'class': 'gp-pt', cx: X(B[0]), cy: Y(B[1]), r: 5.5 }));
      label(A, 'A' + (cfg.coords ? pt(A) : ''), '', [-ux, -uy]); label(B, 'B' + (cfg.coords ? pt(B) : ''), '', [ux, uy]);
      if (showP) {
        var P = at(k);
        if (drag && !locked) {
          var h = sv('circle', { 'class': 'gp-h', cx: X(P[0]), cy: Y(P[1]), r: 10, tabindex: '0', role: 'slider', 'aria-valuemin': '0', 'aria-valuemax': String(n), 'aria-valuenow': String(k),
            'aria-label': 'Point P, ' + k + ' of ' + n + ' steps from A. Use the arrow keys to move it.' });
          h.addEventListener('keydown', function (e) {
            var d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (!d) return;
            e.preventDefault(); set({ k: st.k + d }); setTimeout(function () { var hh = svg.querySelector('.gp-h'); if (hh) hh.focus(); }, 0);
          });
          svg.appendChild(h);
        } else svg.appendChild(sv('circle', { 'class': 'gp-P', cx: X(P[0]), cy: Y(P[1]), r: 7 }));
        label(P, 'P', 'p', [-uy, ux]);
      }
      if (ratio && rat) rat.innerHTML = v('m') + ' : ' + v('n') + ' = ' + st.m + ' : ' + st.n;
      svg.setAttribute('aria-label', 'Segment from A ' + pt(A).replace(/−/g, 'minus ') + ' to B ' + pt(B).replace(/−/g, 'minus ') + (stairs ? ', split into ' + n + ' equal steps' : '') + '.');
      if (noRead) { read.innerHTML = ''; return; }
      var P2 = at(k), good = k === st.m;
      read.innerHTML = 'Each step: ' + RUN(dec(dx / n) + ' across') + ', ' + RISE(dec(dy / n) + ' up') + ' (' + n + ' steps in all)' +
        (showP ? '<br>AP : PB = <b>' + k + ' : ' + (n - k) + '</b> · <span class="gp-cp">P = (' + dec(P2[0]) + ', ' + dec(P2[1]) + ')</span>' + (ratio && good ? ' · <span class="gp-ok">✓ matches ' + st.m + ' : ' + st.n + '</span>' : '') : '');
    }
    function set(o) {
      if (locked) return; if (o.m != null) st.m = Math.max(1, Math.min(6, o.m)); if (o.n != null) st.n = Math.max(1, Math.min(6, o.n));
      if (o.k != null) st.k = o.k; st.k = Math.max(0, Math.min(N(), st.k)); draw();
    }
    var hold = false;
    function proj(e) { var r = svg.getBoundingClientRect(), s = S / r.width, x = ((e.clientX - r.left) * s - PAD) / C - R, y = R - ((e.clientY - r.top) * s - PAD) / C;
      var dx = B[0] - A[0], dy = B[1] - A[1], t = ((x - A[0]) * dx + (y - A[1]) * dy) / (dx * dx + dy * dy); return Math.round(t * N()); }
    svg.addEventListener('pointerdown', function (e) { if (!drag || locked) return; hold = true; try { svg.setPointerCapture(e.pointerId); } catch (er) { } set({ k: proj(e) }); e.preventDefault(); });
    svg.addEventListener('pointermove', function (e) { if (!hold) return; var k = proj(e); if (k !== st.k) set({ k: k }); });
    svg.addEventListener('pointerup', function () { hold = false; });
    var node = document.createElement('div'); node.className = 'gp-manip'; node.appendChild(svg); node.appendChild(read);
    var rat = null, cbtns = [];
    if (ratio) {
      var ctl = document.createElement('div'); ctl.className = 'gp-ctl';
      function b(t, lab, f) { var e = document.createElement('button'); e.type = 'button'; e.className = 'btn small'; e.textContent = t; e.setAttribute('aria-label', lab); e.onclick = f; ctl.appendChild(e); cbtns.push(e); }
      b('m −', 'Make m smaller', function () { set({ m: st.m - 1 }); }); b('m +', 'Make m bigger', function () { set({ m: st.m + 1 }); });
      rat = document.createElement('span'); rat.className = 'gp-rat'; rat.setAttribute('aria-live', 'polite'); ctl.appendChild(rat);
      b('n −', 'Make n smaller', function () { set({ n: st.n - 1 }); }); b('n +', 'Make n bigger', function () { set({ n: st.n + 1 }); });
      node.appendChild(ctl);
    }
    if (drag) { var tip = document.createElement('div'); tip.className = 'gp-tip'; tip.textContent = 'Drag P along the segment (or tab to it and use the arrow keys).' + (ratio ? ' The buttons change the ratio m : n.' : ''); node.appendChild(tip); }
    draw();
    return { node: node, get: function () { return { m: st.m, n: st.n, k: st.k }; }, set: set, lock: function () { locked = true; cbtns.forEach(function (e) { e.disabled = true; }); draw(); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): the point a simple fraction of the way from A to B, with B up and to the right.
     level 2 (Developed): a fraction or a ratio m : n from A, with negative coordinates and any direction.
     level 3 (Deep, stretch): a ratio m : n measured from the second endpoint B. */
  function nz(R, lo, hi) { var x; do { x = R.i(lo, hi); } while (!x); return x; }
  function seg(R, Nn, level) {
    for (var t = 0; t < 400; t++) {
      var sx = level === 1 ? R.i(1, 3) : nz(R, -3, 3), sy = level === 1 ? R.i(1, 3) : nz(R, -3, 3), dx = sx * Nn, dy = sy * Nn;
      if (Math.abs(dx) > 15 || Math.abs(dy) > 15 || Math.abs(dx) === Math.abs(dy)) continue;
      var lo = level === 1 ? 0 : -8, A = [R.i(lo, 8), R.i(lo, 8)], B = [A[0] + dx, A[1] + dy];
      if (Math.abs(B[0]) > 8 || Math.abs(B[1]) > 8) continue;
      if (level === 1 && (B[0] < 0 || B[1] < 0)) continue;
      if (level > 1 && !(A.concat(B).some(function (c) { return c < 0; }))) continue;
      return { A: A, B: B };
    }
    return { A: [1, 2], B: [1 + 3 * Nn, 2 + 2 * Nn] };
  }
  function gen(level, R) {
    R.f();   // the first draw of a freshly seeded generator can be small; skip it so every problem type comes up
    var m, n, Nn, fromB = level === 3, useRatio;
    if (level === 1) { Nn = R.pick([2, 3, 3, 4]); m = R.i(1, Nn - 1); useRatio = false; }
    else { do { m = R.i(1, 4); n = R.i(1, 4); } while (m === n || gcd(m, n) > 1 || m + n > 6); Nn = m + n; useRatio = level === 3 || R.f() < .55; }
    n = Nn - m;
    var o = seg(R, Nn, level), A = o.A, B = o.B, S0 = fromB ? B : A, E0 = fromB ? A : B, S0n = fromB ? 'B' : 'A', E0n = fromB ? 'A' : 'B';
    var f = m / Nn, F = frac(m, Nn), dx = E0[0] - S0[0], dy = E0[1] - S0[1], sx = f * dx, sy = f * dy, P = [S0[0] + sx, S0[1] + sy];
    var wrongEnd = [E0[0] - sx, E0[1] - sy], ofCoords = [f * E0[0], f * E0[1]], mOverN = [S0[0] + m / n * dx, S0[1] + m / n * dy];
    var q = fromB ? 'Point P is on segment AB with <b>BP : PA = ' + m + ' : ' + n + '</b>, measured from <b>B</b>. A is ' + pt(A) + ' and B is ' + pt(B) + '. Find P.'
      : useRatio ? 'Point P partitions segment AB in the ratio <b>AP : PB = ' + m + ' : ' + n + '</b>. A is ' + pt(A) + ' and B is ' + pt(B) + '. Find P.'
      : 'Find the point P that is <b>' + F + '</b> of the way from <b>A' + pt(A) + '</b> to <b>B' + pt(B) + '</b>.';
    var steps = [];
    if (useRatio) steps.push({ kind: 'decide', key: fromB ? 'part-fromB' : 'part-frac', type: 'mc', q: fromB ? 'BP : PA = ' + m + ' : ' + n + '. Where do you start, and how far do you go?' : 'AP : PB = ' + m + ' : ' + n + '. What fraction of the way from A to B is P?',
      choices: fromB ? ['Start at B and go ' + F + ' of the way to A', 'Start at A and go ' + F + ' of the way to B', 'Start at B and go ' + frac(m, n) + ' of the way to A'] : [F + ' of the way', frac(m, n) + ' of the way', frac(n, Nn) + ' of the way'], ans: 0,
      trap: fromB ? [{ choice: 1, say: 'The ratio is measured from B, so B is where you start.' }, { choice: 2, say: m + ' : ' + n + ' means ' + m + ' parts out of ' + Nn + ' in all, not ' + m + ' out of ' + n + '.' }]
        : [{ choice: 1, say: m + ' : ' + n + ' means ' + m + ' parts of ' + Nn + ' in all, so the fraction is out of ' + Nn + ', not ' + n + '.' }, { choice: 2, say: 'That is the fraction from B. AP is the first part, ' + m + ' of the ' + Nn + ' parts.' }],
      hint: 'Split the segment into ' + m + ' + ' + n + ' = ' + Nn + ' equal parts. How many parts are on the ' + (fromB ? 'B' : 'A') + ' side of P?',
      why: m + ' : ' + n + ' makes ' + Nn + ' equal parts; P is ' + m + ' parts from ' + S0n + ', so it is ' + F + ' of the way from ' + S0n + ' to ' + E0n + '.' });
    steps.push(
      { kind: 'do', type: 'num', q: 'The change in ' + v('x') + ' from ' + S0n + ' to ' + E0n + ': ' + fm(E0[0]) + ' − ' + pr(S0[0]) + ' = ?', lab: 'change in ' + v('x') + ' =', ans: [dx], hint: 'End minus start. Going left makes it negative.',
        why: eq(RUN('Δ' + v('x')) + ' = ' + fm(E0[0]) + ' − ' + pr(S0[0])) + eq(RUN('Δ' + v('x')) + ' = ' + RUN(fm(dx))), trap: { v: [-dx], say: 'Subtract in the right order: the end (' + E0n + ') minus the start (' + S0n + ').' } },
      { kind: 'do', type: 'num', q: 'The change in ' + v('y') + ' from ' + S0n + ' to ' + E0n + ': ' + fm(E0[1]) + ' − ' + pr(S0[1]) + ' = ?', lab: 'change in ' + v('y') + ' =', ans: [dy], hint: 'End minus start. Going down makes it negative.',
        why: eq(RISE('Δ' + v('y')) + ' = ' + fm(E0[1]) + ' − ' + pr(S0[1])) + eq(RISE('Δ' + v('y')) + ' = ' + RISE(fm(dy))), trap: { v: [-dy], say: 'Subtract in the right order: the end (' + E0n + ') minus the start (' + S0n + ').' } },
      { kind: 'decide', key: 'part-mult', type: 'mc', q: 'P is ' + F + ' of the way. What do you do with the changes?', choices: ['Take ' + F + ' of each change, then add it to ' + S0n + '’s coordinates', 'Take ' + F + ' of ' + E0n + '’s coordinates', 'Divide each change by ' + Nn + ' and stop there'], ans: 0,
        trap: [{ choice: 1, say: 'The fraction is of the distance from ' + S0n + ' to ' + E0n + ', not of the coordinates. ' + E0n + ' is not at the origin.' }, { choice: 2, say: 'That is one step. P is ' + m + ' step' + (m > 1 ? 's' : '') + ' from ' + S0n + ', and the steps start at ' + S0n + '.' }],
        hint: 'Move ' + F + ' of the way across and ' + F + ' of the way up, starting at ' + S0n + '.', why: 'P = ' + S0n + ' + ' + F + ' × (the change from ' + S0n + ' to ' + E0n + ').' },
      { kind: 'do', type: 'num', q: F + ' × ' + pr(dx) + ' and ' + F + ' × ' + pr(dy) + ' = ?', lab: 'across, up =', ans: [sx, sy], hint: 'Divide each change by ' + Nn + ', then multiply by ' + m + '.',
        why: eq(F + ' × ' + pr(dx) + ' = ' + RUN(fm(sx))) + eq(F + ' × ' + pr(dy) + ' = ' + RISE(fm(sy))), trap: { v: [m / n * dx, m / n * dy].filter(function (x) { return x !== sx && x !== sy; }), say: 'The fraction is ' + F + ', out of ' + Nn + ' parts in all.' } },
      { kind: 'do', type: 'num', final: 1, q: 'P = (' + fm(S0[0]) + ' + ' + pr(sx) + ', ' + fm(S0[1]) + ' + ' + pr(sy) + ') = ?', lab: 'P (x, y) =', ans: [P[0], P[1]], hint: 'Add the moves to ' + S0n + '’s coordinates.',
        why: eq('P = (' + fm(S0[0]) + ' + ' + pr(sx) + ', ' + fm(S0[1]) + ' + ' + pr(sy) + ')') + eq('P = ' + pt(P)) + 'Check: P is ' + m + ' of ' + Nn + ' equal steps from ' + S0n + ', and ' + n + ' from ' + E0n + '.',
        trap: [{ v: [wrongEnd[0], wrongEnd[1]].filter(function (x, i) { return x !== P[i]; }), say: 'That point is ' + F + ' of the way from ' + E0n + '. Start at ' + S0n + '.' },
          { v: [ofCoords[0], ofCoords[1]].filter(function (x, i) { return x !== P[i]; }), say: 'That takes ' + F + ' of ' + E0n + '’s coordinates. Take ' + F + ' of the change, then add it to ' + S0n + '.' },
          { v: [sx, sy].filter(function (x, i) { return x !== P[i]; }), say: 'Those are the moves. Add them to ' + S0n + '’s coordinates to land on P.' },
          { v: useRatio ? [mOverN[0], mOverN[1]].filter(function (x, i) { return x !== P[i]; }) : [], say: m + ' : ' + n + ' is ' + F + ' of the way, not ' + frac(m, n) + '.' }] });
    return {
      q: q,
      fig: { manip: { a: A, b: B, m: m, n: n, k: 0, showP: false, coords: true, noRead: true } },
      steps: steps,
      verify: function () {
        var dA = Math.hypot(P[0] - S0[0], P[1] - S0[1]), dB = Math.hypot(E0[0] - P[0], E0[1] - P[1]);
        var cross = (B[0] - A[0]) * (P[1] - A[1]) - (B[1] - A[1]) * (P[0] - A[0]);
        return Math.abs(cross) < 1e-9 && Math.abs(dA * n - dB * m) < 1e-9 && Number.isInteger(P[0]) && Number.isInteger(P[1]) && Math.abs(P[0]) <= 8 && Math.abs(P[1]) <= 8;
      }
    };
  }

  var TWO3 = frac(2, 3);
  // a finished step shows its reason in a wrapping flex row, so each reason is kept as one piece (text and math together)
  var oneWhy = function (h) { return '<span class="sk-why">' + h + '</span>'; };
  function wrapGen(level, R) { var p = gen(level, R); if (p) p.steps.forEach(function (s) { s.why = oneWhy(s.why || ''); }); return p; }
  SK[ID] = {
    id: ID, area: 'G', name: 'Partition a segment', full: 'Partition a segment in a given ratio',
    manip: manip, gen: wrapGen,
    hook: {
      q: 'A trail runs straight from A(0, 0) to B(6, 3). A water stop is ' + TWO3 + ' of the way from A to B. Where is it?',
      fig: { manip: { a: [0, 0], b: [6, 3], m: 2, n: 1, k: 0, showP: false, stairs: false, coords: true, noRead: true } },
      choices: ['(4, 2)', '(2, 1)', '(6, 2)'], ans: 0,
      after: '(4, 2). ' + TWO3 + ' of the way means ' + TWO3 + ' of the run (6 → 4) and ' + TWO3 + ' of the rise (3 → 2), starting from A. Splitting a segment this way is called <b>partitioning</b> it.'
    },
    notes: [
      { text: 'Segment AB is split into 3 equal steps: each step goes the same distance across and the same distance up. Drag P so that <b>AP : PB = 1 : 2</b>.',
        manip: { a: [-3, -2], b: [6, 4], m: 1, n: 2, k: 3, drag: true }, blank: { type: 'manip', check: function (s) { return s.k === 1; }, ans: '1 step from A', fill: function (m) { m.set({ k: 1 }); }, no: 'AP : PB = 1 : 2 means 1 step from A and 2 steps from B.' },
        keep: 'AP : PB = 1 : 2 means P is 1 step from A and 2 steps from B, out of 3 equal steps.' },
      { text: 'The run from A to B is 9 and the rise is 6. Three equal steps share them.', blank: { type: 'type', text: 'Each step goes {{0}} across and {{1}} up.', ans: [3, 2], no: 'Divide the run and the rise by 3.' },
        keep: 'Each step is the run ÷ 3 = {{0}} across and the rise ÷ 3 = {{1}} up.' },
      { text: 'A ratio counts parts: AP : PB = 2 : 1 makes 2 + 1 = 3 parts, with 2 of them from A to P. What fraction of the way from A to B is P?',
        blank: { type: 'choose', choices: [frac(2, 3), frac(2, 1) + ' (that is, 2)', frac(1, 3)], ans: 0, no: '2 parts out of 3 in all: two thirds.' },
        keep: 'AP : PB = ' + v('m') + ' : ' + v('n') + ' means P is <span class="frac"><span>' + v('m') + '</span><span>' + v('m') + ' + ' + v('n') + '</span></span> of the way from A to B.' },
      { text: 'Now set the ratio to <b>2 : 3</b> with the buttons, then drag P to the point that splits AB in that ratio.',
        manip: { a: [-4, -3], b: [6, 7], m: 1, n: 1, k: 0, drag: true, ratio: true }, blank: { type: 'manip', check: function (s) { return s.m === 2 && s.n === 3 && s.k === 2; }, ans: 'm : n = 2 : 3, P 2 steps from A', fill: function (m) { m.set({ m: 2, n: 3, k: 2 }); }, no: 'Make the ratio read 2 : 3 (5 steps in all), then put P 2 steps from A.' },
        keep: 'For 2 : 3, split AB into 5 equal steps and stop after 2.' },
      { text: 'In general, start at A and add the fraction of the change in each coordinate. Which formula gives P?',
        blank: { type: 'choose', choices: [v('P') + ' = (' + sub('x', 1) + ' + ' + v('f') + '(' + sub('x', 2) + ' − ' + sub('x', 1) + '), ' + sub('y', 1) + ' + ' + v('f') + '(' + sub('y', 2) + ' − ' + sub('y', 1) + '))', v('P') + ' = (' + v('f') + sub('x', 2) + ', ' + v('f') + sub('y', 2) + ')', v('P') + ' = (' + sub('x', 2) + ' − ' + v('f') + sub('x', 1) + ', ' + sub('y', 2) + ' − ' + v('f') + sub('y', 1) + ')'], ans: 0,
          no: 'Start at A, then move the fraction ' + v('f') + ' of the run and the fraction ' + v('f') + ' of the rise.' },
        keep: '<div class="eqbox">' + v('P') + ' = (' + sub('x', 1) + ' + ' + v('f') + '(' + sub('x', 2) + ' − ' + sub('x', 1) + '), ' + sub('y', 1) + ' + ' + v('f') + '(' + sub('y', 2) + ' − ' + sub('y', 1) + '))</div>' },
      { text: 'Find the point ' + TWO3 + ' of the way from A(−2, 1) to B(7, 7). The run is 9 and the rise is 6.',
        blank: { type: 'type', text: 'P = (−2 + ' + TWO3 + '·9, 1 + ' + TWO3 + '·6) = ({{0}}, {{1}})', ans: [4, 5], no: TWO3 + ' of 9 is 6 and ' + TWO3 + ' of 6 is 4. Add them to A: −2 + 6 and 1 + 4.' },
        keep: TWO3 + ' of the way from (−2, 1) to (7, 7): P = ({{0}}, {{1}}).' },
      { text: 'Sam wants the point ' + TWO3 + ' of the way from A(3, 3) to B(9, 6). He takes ' + TWO3 + ' of B’s coordinates and gets (6, 4). Is he right?', manip: { a: [3, 3], b: [9, 6], m: 2, n: 1, k: 2, coords: true },
        blank: { type: 'choose', choices: ['Yes: ' + TWO3 + ' of 9 is 6 and ' + TWO3 + ' of 6 is 4', 'No: take ' + TWO3 + ' of the run 6 and rise 3, then add to A: P = (7, 5)'], ans: 1, no: 'The fraction is of the distance from A, not of the coordinates. Look where P sits on the steps.' },
        keep: 'Trap: ' + TWO3 + ' of B’s coordinates is wrong. Take ' + TWO3 + ' of the run and rise, then add to A.' },
      { text: 'Order matters: BP : PA = 1 : 3 is measured from <b>B</b>. Where do you start, and what fraction do you go?',
        blank: { type: 'choose', choices: ['Start at B and go ' + frac(1, 4) + ' of the way to A', 'Start at A and go ' + frac(1, 4) + ' of the way to B', 'Start at B and go ' + frac(1, 3) + ' of the way to A'], ans: 0, no: 'The first letter of the ratio is where you start, and 1 : 3 makes 4 parts.' },
        keep: 'Trap: BP : PA starts from B, and 1 : 3 means ' + frac(1, 4) + ', not ' + frac(1, 3) + '.' }
    ],
    example: {
      q: 'Point P partitions segment AB in the ratio <b>AP : PB = 3 : 1</b>. A is (−3, 5) and B is (5, −3). Find P.',
      fig: { manip: { a: [-3, 5], b: [5, -3], m: 3, n: 1, k: 0, showP: false, coords: true, noRead: true } },
      steps: [
        { type: 'mc', q: 'What fraction of the way from A to B is P?', choices: [frac(3, 4), frac(3, 1) + ' (that is, 3)', frac(1, 4)], ans: 0, raw: true },
        { type: 'num', q: 'The change in ' + v('x') + ': 5 − (−3) = ?', ans: [8] },
        { type: 'num', q: 'The change in ' + v('y') + ': −3 − 5 = ?', ans: [-8] },
        { type: 'num', q: frac(3, 4) + ' × 8 = ?', ans: [6] },
        { type: 'num', lab: 'P (x, y) =', q: 'P = (−3 + 6, 5 + (−6)) = ?', ans: [3, -1] }
      ],
      whys: ['3 + 1 = 4 equal parts, and P is 3 parts from A.', '', '', '', '']
    },
    summaryTitle: 'Partitioning a segment'
  };
  (function () {
    var w = SK[ID].example.whys, F = frac(3, 4);
    w[1] = eq(RUN('Δ' + v('x')) + ' = 5 − (−3)') + eq(RUN('Δ' + v('x')) + ' = ' + RUN('8'));
    w[2] = eq(RISE('Δ' + v('y')) + ' = −3 − 5') + eq(RISE('Δ' + v('y')) + ' = ' + RISE('−8')) + 'Negative: B is below A.';
    w[3] = eq(F + ' × 8 = ' + RUN('6')) + eq(F + ' × (−8) = ' + RISE('−6'));
    w[4] = eq('P = (−3 + 6, 5 + (−6))') + eq('P = (3, −1)') + 'Check: from P to B is 2 across and 2 down, one third of A to P (6 and 6), so AP : PB = 3 : 1 ✓';
  })();
  SK[ID].example.whys = SK[ID].example.whys.map(oneWhy);
  css();
})();
