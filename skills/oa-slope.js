/* Skill: Slope from two points or a graph (oa-slope).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a coordinate-grid manipulative (two
   draggable points and the rise/run staircase between them), guided practice in decide / do steps, then On your own.
   Rise (change in y) is always orange, run (change in x) always blue. Problems are generated fresh each time; every
   answer is computed and then checked a second, independent way. */
(function () {
  'use strict';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var v = function (s) { return '<i class="mv">' + s + '</i>'; };
  var eq = function (h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; };
  var N = function (n) { return n < 0 ? '−' + Math.abs(n) : String(n); };      // a number with a real minus sign
  var P = function (n) { return n < 0 ? '(' + N(n) + ')' : String(n); };       // in brackets when substituted
  var pt = function (x, y) { return '(' + N(x) + ', ' + N(y) + ')'; };
  var fr = function (a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; };
  var RISE = function (h) { return '<span class="sl-rise">' + h + '</span>'; }, RUN = function (h) { return '<span class="sl-run">' + h + '</span>'; };
  var Y2 = v('y') + '₂', Y1 = v('y') + '₁', X2 = v('x') + '₂', X1 = v('x') + '₁';
  var FORMULA = v('m') + ' = ' + fr(RISE(Y2 + ' − ' + Y1), RUN(X2 + ' − ' + X1));
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  // a fraction in lowest terms, typeset: −3/2 shows as − over a stacked 3/2; whole numbers stay whole
  function val(n, d) { if (d < 0) { n = -n; d = -d; } var g = gcd(n, d); n /= g; d /= g; if (d === 1) return N(n); return (n < 0 ? '−' : '') + fr(Math.abs(n), d); }
  function txt(n, d) { if (d < 0) { n = -n; d = -d; } var g = gcd(n, d); n /= g; d /= g; return d === 1 ? N(n) : N(n) + '/' + d; }

  function css() {
    if (typeof document === 'undefined' || document.getElementById('sk-oa-slope')) return;
    var s = document.createElement('style'); s.id = 'sk-oa-slope';
    s.textContent = '.sl-rise{color:#FF9B6A;font-weight:700}.sl-run{color:#8DB8FF;font-weight:700}' +
      '.sl-manip .sl-rise,.eqbox .sl-rise,.sl-paper .sl-rise{color:#C2410C}.sl-manip .sl-run,.eqbox .sl-run,.sl-paper .sl-run{color:#1D4ED8}' +
      '.sl-manip{margin:10px 0;max-width:440px;background:var(--paper,#F7F3E3);color:var(--paperink,#1B1A22);border-radius:12px;padding:8px}' +
      '.sl-svg{width:100%;height:auto;display:block;touch-action:none}' +
      '.sl-gl{stroke:#D6CFBA;stroke-width:1}.sl-ax{stroke:#1B1A22;stroke-width:2}' +
      '.sl-tl{font:600 13px var(--mono,monospace);fill:#3A3550;paint-order:stroke;stroke:#F7F3E3;stroke-width:3px}.sl-axl{font:italic 700 15px "STIX Two Text","Times New Roman",serif;fill:#1B1A22}' +
      '.sl-line{stroke:#6B6480;stroke-width:2;stroke-dasharray:6 5}' +
      '.sl-runa{stroke:#1D4ED8;stroke-width:4;fill:none}.sl-risea{stroke:#C2410C;stroke-width:4;fill:none}' +
      '.sl-runt{font:700 14px var(--ui,sans-serif);fill:#1D4ED8;paint-order:stroke;stroke:#F7F3E3;stroke-width:4px}' +
      '.sl-riset{font:700 14px var(--ui,sans-serif);fill:#C2410C;paint-order:stroke;stroke:#F7F3E3;stroke-width:4px}' +
      '.sl-pt{fill:#1B1A22;stroke:#F7F3E3;stroke-width:2}.sl-pt.live{fill:#FFC94A;stroke:#1B1A22;stroke-width:3;cursor:move}.sl-pt.live:focus{outline:none;stroke:#C2410C;stroke-width:4}' +
      '.sl-ptl{font:700 14px var(--ui,sans-serif);fill:#1B1A22;paint-order:stroke;stroke:#F7F3E3;stroke-width:4px}' +
      '.sl-guide{stroke:#7A3FC0;stroke-width:2.5;stroke-dasharray:7 5}.sl-guidet{font:700 14px var(--ui,sans-serif);fill:#7A3FC0;paint-order:stroke;stroke:#F7F3E3;stroke-width:4px}' +
      '.sl-read{font-size:16px;margin:6px 4px 2px;min-height:1.4em;line-height:1.9}' +
      '.sl-tip{font-size:13px;color:#5A5468;margin:2px 4px}' +
      '.sl-paper{display:inline-block;background:var(--paper,#F7F3E3);color:var(--paperink,#1B1A22);border-radius:10px;padding:4px 14px}';
    document.head.appendChild(s);
  }

  /* ---------------- the manipulative: two points on a coordinate grid, with the rise/run staircase ----------------
     cfg: { lo, hi (grid range, default −8..8), a: [x, y], b: [x, y] (b may be null), drag, stairs (draw the staircase),
            nums (rise/run numbers on the staircase), vline (dashed line x = …), hline (y = …), line (extend AB),
            still / noRead (On your own: nothing to move, no readout, no staircase) } */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', lo = cfg.lo != null ? cfg.lo : -8, hi = cfg.hi != null ? cfg.hi : 8;
    var span = hi - lo, C = Math.min(26, Math.floor(400 / span)), PAD = 26, S = span * C + 2 * PAD;
    var st = { a: (cfg.a || [0, 0]).slice(), b: cfg.b ? cfg.b.slice() : null }, locked = false;
    var live = cfg.drag && !cfg.still, stairs = cfg.stairs !== false && !cfg.still, nums = cfg.nums !== false && !cfg.still;
    function sv(tag, at, t) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (t != null) e.textContent = t; return e; }
    function X(x) { return PAD + (x - lo) * C; } function Y(y) { return PAD + (hi - y) * C; }
    var svg = sv('svg', { 'class': 'sl-svg', viewBox: '0 0 ' + S + ' ' + S, role: 'img' });
    var read = document.createElement('div'); read.className = 'sl-read'; read.setAttribute('aria-live', 'polite');
    var defs = sv('defs', {});
    [['sl-ar-run', '#1D4ED8'], ['sl-ar-rise', '#C2410C']].forEach(function (m) {
      var mk = sv('marker', { id: m[0], viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 4.5, markerHeight: 4.5, orient: 'auto-start-reverse' });
      mk.appendChild(sv('path', { d: 'M0,0 L10,5 L0,10 z', fill: m[1] })); defs.appendChild(mk);
    });
    function arrow(cls, x1, y1, x2, y2, id) { return sv('line', { 'class': cls, x1: x1, y1: y1, x2: x2, y2: y2, 'marker-end': 'url(#' + id + ')' }); }
    var every = span > 10 ? 2 : 1;
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      svg.appendChild(defs);
      var i, ax = Math.max(lo, Math.min(hi, 0));
      for (i = lo; i <= hi; i++) {
        svg.appendChild(sv('line', { 'class': 'sl-gl', x1: X(i), y1: Y(lo), x2: X(i), y2: Y(hi) }));
        svg.appendChild(sv('line', { 'class': 'sl-gl', x1: X(lo), y1: Y(i), x2: X(hi), y2: Y(i) }));
      }
      svg.appendChild(sv('line', { 'class': 'sl-ax', x1: X(lo), y1: Y(ax), x2: X(hi), y2: Y(ax) }));
      svg.appendChild(sv('line', { 'class': 'sl-ax', x1: X(ax), y1: Y(lo), x2: X(ax), y2: Y(hi) }));
      for (i = lo; i <= hi; i++) {
        if (i === 0 || (i - lo) % every) continue;
        svg.appendChild(sv('text', { 'class': 'sl-tl', x: X(i), y: Y(ax) + 15, 'text-anchor': 'middle' }, N(i)));
        svg.appendChild(sv('text', { 'class': 'sl-tl', x: X(ax) - 5, y: Y(i) + 4, 'text-anchor': 'end' }, N(i)));
      }
      if (lo === 0) svg.appendChild(sv('text', { 'class': 'sl-tl', x: X(ax) - 5, y: Y(ax) + 15, 'text-anchor': 'end' }, '0'));
      svg.appendChild(sv('text', { 'class': 'sl-axl', x: X(hi) + 6, y: Y(ax) - 6, 'text-anchor': 'end' }, 'x'));
      svg.appendChild(sv('text', { 'class': 'sl-axl', x: X(ax) + 8, y: Y(hi) + 12 }, 'y'));
      if (cfg.vline != null) { svg.appendChild(sv('line', { 'class': 'sl-guide', x1: X(cfg.vline), y1: Y(lo), x2: X(cfg.vline), y2: Y(hi) })); svg.appendChild(sv('text', { 'class': 'sl-guidet', x: X(cfg.vline) + 5, y: Y(hi) + 16 }, 'x = ' + N(cfg.vline))); }
      if (cfg.hline != null) { svg.appendChild(sv('line', { 'class': 'sl-guide', x1: X(lo), y1: Y(cfg.hline), x2: X(hi), y2: Y(cfg.hline) })); svg.appendChild(sv('text', { 'class': 'sl-guidet', x: X(lo) + 4, y: Y(cfg.hline) - 6 }, 'y = ' + N(cfg.hline))); }
      var a = st.a, b = st.b;
      if (b && cfg.line && (b[0] !== a[0])) {
        var m = (b[1] - a[1]) / (b[0] - a[0]), yA = a[1] + m * (lo - a[0]), yB = a[1] + m * (hi - a[0]);
        var cid = 'slc' + Math.floor(Math.random() * 1e9), cp = sv('clipPath', { id: cid }); cp.appendChild(sv('rect', { x: X(lo), y: Y(hi), width: X(hi) - X(lo), height: Y(lo) - Y(hi) })); svg.appendChild(cp);
        svg.appendChild(sv('line', { 'class': 'sl-line', x1: X(lo), y1: Y(yA), x2: X(hi), y2: Y(yB), 'clip-path': 'url(#' + cid + ')' }));
      }
      if (b && stairs) {
        var run = b[0] - a[0], rise = b[1] - a[1];
        if (run) svg.appendChild(arrow('sl-runa', X(a[0]), Y(a[1]), X(b[0]) - Math.sign(run) * 3, Y(a[1]), 'sl-ar-run'));
        if (rise) svg.appendChild(arrow('sl-risea', X(b[0]), Y(a[1]), X(b[0]), Y(b[1]) + Math.sign(rise) * 3, 'sl-ar-rise'));
        var rx = [0.5, 0.3, 0.7, 0.2, 0.8].map(function (f) { return X(a[0]) + f * (X(b[0]) - X(a[0])); }).filter(function (x) { return Math.abs(x - X(ax)) > 27; })[0]; if (rx == null) rx = (X(a[0]) + X(b[0])) / 2;
        if (run) svg.appendChild(sv('text', { 'class': 'sl-runt', x: rx, y: Y(a[1]) + (rise > 0 ? 18 : -9), 'text-anchor': 'middle' }, nums ? 'run ' + N(run) : 'run'));
        if (rise) { var right = (b[0] >= a[0] && X(b[0]) < S - 70) || X(b[0]) < 70, ry = (Y(a[1]) + Y(b[1])) / 2 + 5; if (Math.abs(ry - Y(ax) - 10) < 14) ry += (ry > Y(b[1]) ? -22 : 22); svg.appendChild(sv('text', { 'class': 'sl-riset', x: X(b[0]) + (right ? 8 : -8), y: ry, 'text-anchor': right ? 'start' : 'end' }, nums ? 'rise ' + N(rise) : 'rise')); }
      }
      [['A', a], ['B', b]].forEach(function (q, k) {
        if (!q[1]) return;
        var px = X(q[1][0]), py = Y(q[1][1]), c = sv('circle', { 'class': 'sl-pt' + (live && !locked ? ' live' : ''), cx: px, cy: py, r: live ? 9 : 6 });
        if (live && !locked) {
          c.setAttribute('tabindex', '0'); c.setAttribute('role', 'slider'); c.setAttribute('aria-label', 'Point ' + q[0] + ' at ' + pt(q[1][0], q[1][1]) + '. Arrow keys move it.');
          c.addEventListener('keydown', function (e) {
            var d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (!d) return;
            e.preventDefault(); var w = k ? 'b' : 'a'; move(w, [st[w][0] + d[0], st[w][1] + d[1]]);
            setTimeout(function () { var cs = svg.querySelectorAll('.sl-pt.live'); if (cs[k]) cs[k].focus(); }, 0);
          });
        }
        svg.appendChild(c);
        // the label goes beside the point, on the side away from the other point (so it misses the staircase); near an edge it goes above or below
        var o = k ? a : b, lab = q[0] + pt(q[1][0], q[1][1]), wid = lab.length * 8.2 + 12;
        var leftSide = o ? (q[1][0] < o[0] || (q[1][0] === o[0] && k === 0)) : false, lx, ly, anc;
        if (leftSide && px - wid < 0) leftSide = null; else if (!leftSide && px + wid > S) leftSide = null;
        if (leftSide === null) { anc = 'middle'; lx = Math.max(wid / 2, Math.min(S - wid / 2, px)); ly = py + ((o ? q[1][1] < o[1] : py < 40) ? 24 : -14); }
        else { anc = leftSide ? 'end' : 'start'; lx = px + (leftSide ? -12 : 12); ly = py + 5; }
        svg.appendChild(sv('text', { 'class': 'sl-ptl', x: lx, y: ly, 'text-anchor': anc }, lab));
      });
      var desc = 'Grid from ' + N(lo) + ' to ' + N(hi) + '. Point A ' + pt(a[0], a[1]) + (b ? ', point B ' + pt(b[0], b[1]) : '') + (cfg.vline != null ? ', dashed line x = ' + N(cfg.vline) : '') + (cfg.hline != null ? ', dashed line y = ' + N(cfg.hline) : '') + '.';
      svg.setAttribute('aria-label', desc);
      if (cfg.noRead || cfg.still || !b) { read.innerHTML = ''; read.style.display = 'none'; return; }
      var ru = b[0] - a[0], ri = b[1] - a[1];
      read.innerHTML = 'A' + pt(a[0], a[1]) + ' → B' + pt(b[0], b[1]) + ': ' + RISE('rise ' + N(ri)) + ', ' + RUN('run ' + N(ru)) + ' · ' +
        (ru === 0 ? 'run 0: a vertical line, its slope is undefined' : v('m') + ' = ' + fr(RISE(N(ri)), RUN(N(ru))) + (gcd(ri, ru) !== 1 || ru < 0 || ru === 1 ? ' = ' + val(ri, ru) : ''));
    }
    function move(w, p) { if (locked) return; var q = [Math.max(lo, Math.min(hi, p[0])), Math.max(lo, Math.min(hi, p[1]))], o = st[w === 'a' ? 'b' : 'a']; if (o && o[0] === q[0] && o[1] === q[1]) return; st[w] = q; draw(); }   // A and B never sit on the same spot
    var dragW = null;
    function at(e) { var r = svg.getBoundingClientRect(); return [Math.round(((e.clientX - r.left) * (S / r.width) - PAD) / C + lo), Math.round(hi - ((e.clientY - r.top) * (S / r.height) - PAD) / C)]; }
    if (live) {
      svg.addEventListener('pointerdown', function (e) {
        if (locked) return; var p = at(e), da = Math.hypot(p[0] - st.a[0], p[1] - st.a[1]), db = st.b ? Math.hypot(p[0] - st.b[0], p[1] - st.b[1]) : 99;
        dragW = db <= da ? 'b' : 'a'; try { svg.setPointerCapture(e.pointerId); } catch (er) { } move(dragW, p); e.preventDefault();
      });
      svg.addEventListener('pointermove', function (e) { if (dragW) move(dragW, at(e)); });
      svg.addEventListener('pointerup', function () { dragW = null; });
    }
    var node = document.createElement('div'); node.className = 'sl-manip'; node.appendChild(svg); node.appendChild(read);
    if (live) { var tp = document.createElement('div'); tp.className = 'sl-tip'; tp.textContent = 'Drag A or B (or tab to a point and use the arrow keys).'; node.appendChild(tp); }
    draw();
    return { node: node, get: function () { return { a: st.a.slice(), b: st.b ? st.b.slice() : null, rise: st.b ? st.b[1] - st.a[1] : null, run: st.b ? st.b[0] - st.a[0] : null }; },
      set: function (o) { if (locked) return; if (o.a) st.a = o.a.slice(); if (o.b) st.b = o.b.slice(); draw(); }, lock: function () { locked = true; draw(); } };
  }

  /* ---------------- the problems ---------------- */
  function shuffle(R, arr, right) {
    var idx = arr.map(function (_, i) { return i; });
    for (var i = idx.length - 1; i > 0; i--) { var j = Math.floor(R.f() * (i + 1)), t = idx[i]; idx[i] = idx[j]; idx[j] = t; }
    return { choices: idx.map(function (k) { return arr[k]; }), ans: idx.indexOf(right) };
  }
  // the slope steps for two points: decide what first, rise, decide the order, run, decide rise over run, slope
  function twoPointSteps(R, a, b) {
    var rise = b[1] - a[1], run = b[0] - a[0], m = rise / run;
    var riseTrap = [-rise], runTrap = [-run];
    if (a[1] < 0 && b[1] + a[1] !== -rise) riseTrap.push(b[1] + a[1]);
    if (a[0] < 0 && b[0] + a[0] !== -run) runTrap.push(b[0] + a[0]);
    var first = shuffle(R, ['The rise: the change in ' + v('y') + ', ' + Y2 + ' − ' + Y1, 'The run, to go on top: ' + X2 + ' − ' + X1, 'The total of the ' + v('y') + '-values, ' + Y2 + ' + ' + Y1], 0);
    var ratio = shuffle(R, ['Rise over run: ' + v('m') + ' = ' + fr(RISE(N(rise)), RUN(N(run))), 'Run over rise: ' + v('m') + ' = ' + fr(RUN(N(run)), RISE(N(rise))), 'Rise × run: ' + N(rise) + ' × ' + P(run)], 0);
    return [
      { kind: 'decide', key: 'sl-first', type: 'mc', q: 'Call A = (' + X1 + ', ' + Y1 + ') and B = (' + X2 + ', ' + Y2 + '). What do you work out first?', choices: first.choices, ans: first.ans,
        hint: 'Slope compares the change in ' + v('y') + ' with the change in ' + v('x') + '. Which goes on top?', why: eq(FORMULA) + 'The rise (change in ' + v('y') + ') goes on top.' },
      { kind: 'do', type: 'num', q: 'The ' + RISE('rise') + ': ' + Y2 + ' − ' + Y1 + ' = ?', lab: 'rise =', ans: [rise],
        hint: 'Start with B’s ' + v('y') + '-value, ' + N(b[1]) + ', and subtract A’s, ' + N(a[1]) + '. Brackets help with negatives.',
        why: eq(RISE('rise') + ' = ' + N(b[1]) + ' − ' + P(a[1])) + eq(RISE('rise') + ' = ' + RISE(N(rise))),
        trap: { v: riseTrap, say: 'That is either A minus B (keep the order: B minus A) or a sign slip: subtracting a negative means adding.' } },
      { kind: 'decide', key: 'sl-order', type: 'mc', q: 'Now the ' + RUN('run') + '. Which way do you subtract the ' + v('x') + '-values?', choices: [X2 + ' − ' + X1 + ': B minus A, the same order as the rise', X1 + ' − ' + X2 + ': the other way round', 'Whichever way gives a positive number'], ans: 0,
        hint: 'You did B minus A for the ' + v('y') + '-values.', why: 'Same order top and bottom: B minus A both times. Mixing the order flips the sign of the slope.' },
      { kind: 'do', type: 'num', q: 'The ' + RUN('run') + ': ' + X2 + ' − ' + X1 + ' = ?', lab: 'run =', ans: [run],
        hint: 'B’s ' + v('x') + '-value is ' + N(b[0]) + '; A’s is ' + N(a[0]) + '.',
        why: eq(RUN('run') + ' = ' + N(b[0]) + ' − ' + P(a[0])) + eq(RUN('run') + ' = ' + RUN(N(run))),
        trap: { v: runTrap, say: 'That is either A minus B (keep the order: B minus A) or a sign slip: subtracting a negative means adding.' } },
      { kind: 'decide', key: 'sl-ratio', type: 'mc', q: 'How do you put the rise and the run together?', choices: ratio.choices, ans: ratio.ans,
        hint: 'Slope is how much ' + v('y') + ' changes for each 1 that ' + v('x') + ' goes across.', why: eq(v('m') + ' = ' + fr(RISE('rise'), RUN('run'))) },
      { kind: 'do', type: 'num', final: 1, lab: 'm =', q: 'The slope ' + v('m') + ' = ? (a fraction like 3/4 is fine)', ans: [m],
        hint: 'Put the rise, ' + N(rise) + ', over the run, ' + N(run) + ', and simplify.',
        why: eq(v('m') + ' = ' + fr(RISE(N(rise)), RUN(N(run)))) + eq(v('m') + ' = ' + val(rise, run)) + (m < 0 ? 'Negative: the line falls from left to right.' : 'Positive: the line rises from left to right.'),
        trap: { v: [run / rise, -run / rise], say: 'That is run over rise. The rise (change in ' + v('y') + ') goes on top.' } }
    ];
  }

  /* level 1 (Emerging): two points in the first quadrant, a whole-number slope. level 2 (Developed): negative coordinates,
     a fraction or negative slope, like (−2, 5) and (4, −1). level 3 (Deep, stretch): a missing coordinate from a given slope. */
  function gen(level, R) {
    if (level === 1) {
      var k = R.pick([2, 3, -2, -3, 2, -2]), run = R.i(1, Math.min(4, Math.floor(8 / Math.abs(k)))), rise = k * run, ax = R.i(0, 8 - run), ay = k > 0 ? R.i(0, 8 - rise) : R.i(-rise, 8);
      var a = [ax, ay], b = [ax + run, ay + rise];
      return {
        q: 'Find the slope of the line through A' + pt(a[0], a[1]) + ' and B' + pt(b[0], b[1]) + '.',
        fig: { manip: { lo: 0, hi: 8, a: a, b: b, stairs: true, nums: false, noRead: true, line: true } },
        steps: twoPointSteps(R, a, b),
        verify: function () { var m = (b[1] - a[1]) / (b[0] - a[0]); return m === k && Number.isInteger(m) && a[1] + m * (b[0] - a[0]) === b[1] && b[1] >= 0 && b[1] <= 8; }
      };
    }
    if (level === 2) {
      var A, B, tries = 0;
      do {
        A = [R.i(-7, 7), R.i(-7, 7)]; B = [R.i(-7, 7), R.i(-7, 7)]; tries++;
      } while (tries < 200 && (A[0] === B[0] || A[1] === B[1] || Math.abs(B[1] - A[1]) === Math.abs(B[0] - A[0]) || Math.min(A[0], A[1], B[0], B[1]) >= 0 || Math.abs(B[0] - A[0]) < 2 || [1, 2, 4, 5].indexOf(Math.abs(B[0] - A[0]) / gcd(B[1] - A[1], B[0] - A[0])) < 0));   // the slope is a fraction whose decimal ends, so it is shown cleanly
      return {
        q: 'Find the slope of the line through A' + pt(A[0], A[1]) + ' and B' + pt(B[0], B[1]) + '.',
        fig: { manip: { a: A, b: B, stairs: true, nums: false, noRead: true, line: true } },
        steps: twoPointSteps(R, A, B),
        verify: function () { var m = (A[1] - B[1]) / (A[0] - B[0]); return Math.abs(m - (B[1] - A[1]) / (B[0] - A[0])) < 1e-12 && Math.abs(A[1] + m * (B[0] - A[0]) - B[1]) < 1e-9 && A[0] !== B[0]; }
      };
    }
    // level 3: slope p/q given; a point A, and B with one coordinate missing
    var p, q, t, x1, y1, x2, y2, n = 0;
    do {
      q = R.i(2, 5); p = R.pick([-4, -3, -2, -1, 1, 2, 3, 4]); t = R.pick([1, 2, -1]);
      x1 = R.i(-6, 6); y1 = R.i(-6, 6); x2 = x1 + q * t; y2 = y1 + p * t; n++;
    } while (n < 300 && (gcd(p, q) !== 1 || Math.abs(x2) > 8 || Math.abs(y2) > 8 || x2 === 0 && y2 === 0));
    var mH = val(p, q), missY = R.f() < 0.6, dx = x2 - x1, dy = y2 - y1;
    var meaning = shuffle(R, [fr(RISE('rise'), RUN('run')) + ' = ' + mH + ': ' + RISE(N(p)) + ' up (or down) for every ' + RUN(q) + ' across', fr(RUN('run'), RISE('rise')) + ' = ' + mH + ': ' + RUN(Math.abs(p)) + ' across for every ' + RISE(q) + ' up', 'The line goes through the point ' + pt(p, q)], 0);
    var first = { kind: 'decide', key: 'sl-meaning', type: 'mc', q: 'What does a slope of ' + mH + ' tell you?', choices: meaning.choices, ans: meaning.ans,
      hint: 'Slope is always rise over run.', why: eq(v('m') + ' = ' + fr(RISE('rise'), RUN('run'))) + eq(v('m') + ' = ' + mH) };
    if (missY) {
      return {
        q: 'A line has slope ' + v('m') + ' = ' + mH + '. It goes through A' + pt(x1, y1) + ' and B(' + N(x2) + ', ' + v('y') + '). Find ' + v('y') + '.',
        fig: { manip: { a: [x1, y1], b: null, vline: x2, stairs: false, noRead: true } },
        steps: [
          first,
          { kind: 'do', type: 'num', lab: 'run =', q: 'The ' + RUN('run') + ' from A to B: ' + X2 + ' − ' + X1 + ' = ?', ans: [dx], hint: 'B’s ' + v('x') + ' is ' + N(x2) + '; A’s is ' + N(x1) + '.', why: eq(RUN('run') + ' = ' + N(x2) + ' − ' + P(x1)) + eq(RUN('run') + ' = ' + RUN(N(dx))), trap: { v: [-dx], say: 'That is A minus B. Use B minus A.' } },
          { kind: 'decide', key: 'sl-findrise', type: 'mc', q: 'You know the slope and the run. How do you get the rise?', choices: ['Multiply the slope by the run', 'Divide the run by the slope', 'Add the slope to the run'], ans: 0,
            hint: 'If rise over run = ' + mH + ', then rise = ' + mH + ' of the run.', why: eq(RISE('rise') + ' = ' + v('m') + ' × ' + RUN('run')) },
          { kind: 'do', type: 'num', lab: 'rise =', q: 'The ' + RISE('rise') + ' = ' + mH + ' × ' + P(dx) + ' = ?', ans: [dy], hint: 'Divide ' + N(dx) + ' by ' + q + ', then multiply by ' + N(p) + '.', why: eq(RISE('rise') + ' = ' + mH + ' × ' + P(dx)) + eq(RISE('rise') + ' = ' + RISE(N(dy))), trap: { v: [dx * q / p], say: 'You divided the run by the slope. The rise is slope × run.' } },
          { kind: 'do', type: 'num', final: 1, lab: v('y') + ' =', q: 'Start at A’s height and add the rise: ' + v('y') + ' = ' + Y1 + ' + rise = ?', ans: [y2], hint: 'A’s ' + v('y') + ' is ' + N(y1) + '. Move by the rise.',
            why: eq(v('y') + ' = ' + N(y1) + ' + ' + P(dy)) + eq(v('y') + ' = ' + N(y2)) + 'Check: ' + v('m') + ' = ' + fr(RISE(N(y2) + ' − ' + P(y1)), RUN(N(x2) + ' − ' + P(x1))) + ' = ' + val(dy, dx) + ' ✓',
            trap: { v: [y1 - dy, dy], say: 'Add the rise to A’s ' + v('y') + '-value: ' + Y2 + ' = ' + Y1 + ' + rise (a negative rise goes down).' } }
        ],
        verify: function () { return (y2 - y1) * q === p * (x2 - x1) && x2 !== x1; }
      };
    }
    return {
      q: 'A line has slope ' + v('m') + ' = ' + mH + '. It goes through A' + pt(x1, y1) + ' and B(' + v('x') + ', ' + N(y2) + '). Find ' + v('x') + '.',
      fig: { manip: { a: [x1, y1], b: null, hline: y2, stairs: false, noRead: true } },
      steps: [
        first,
        { kind: 'do', type: 'num', lab: 'rise =', q: 'The ' + RISE('rise') + ' from A to B: ' + Y2 + ' − ' + Y1 + ' = ?', ans: [dy], hint: 'B’s ' + v('y') + ' is ' + N(y2) + '; A’s is ' + N(y1) + '.', why: eq(RISE('rise') + ' = ' + N(y2) + ' − ' + P(y1)) + eq(RISE('rise') + ' = ' + RISE(N(dy))), trap: { v: [-dy], say: 'That is A minus B. Use B minus A.' } },
        { kind: 'decide', key: 'sl-findrun', type: 'mc', q: 'You know the slope and the rise. How do you get the run?', choices: ['Divide the rise by the slope', 'Multiply the rise by the slope', 'Subtract the slope from the rise'], ans: 0,
          hint: 'Rise = slope × run. Undo the multiplying.', why: eq(RISE('rise') + ' = ' + v('m') + ' × ' + RUN('run')) + 'So the run is the rise divided by the slope.' },
        { kind: 'do', type: 'num', lab: 'run =', q: 'The ' + RUN('run') + ' = ' + P(dy) + ' ÷ ' + (p * q < 0 ? '(' + mH + ')' : mH) + ' = ?', ans: [dx], hint: 'Dividing by a fraction: multiply by its reciprocal, ' + val(q, p) + '.', why: eq(RUN('run') + ' = ' + P(dy) + ' × ' + (p < 0 ? '(' + val(q, p) + ')' : val(q, p))) + eq(RUN('run') + ' = ' + RUN(N(dx))), trap: { v: [dy * p / q], say: 'You multiplied by the slope. The run is rise divided by the slope.' } },
        { kind: 'do', type: 'num', final: 1, lab: v('x') + ' =', q: 'Start at A and move across by the run: ' + v('x') + ' = ' + X1 + ' + run = ?', ans: [x2], hint: 'A’s ' + v('x') + ' is ' + N(x1) + '.',
          why: eq(v('x') + ' = ' + N(x1) + ' + ' + P(dx)) + eq(v('x') + ' = ' + N(x2)) + 'Check: ' + v('m') + ' = ' + fr(RISE(N(y2) + ' − ' + P(y1)), RUN(N(x2) + ' − ' + P(x1))) + ' = ' + val(dy, dx) + ' ✓',
          trap: { v: [x1 - dx, dx], say: 'Add the run to A’s ' + v('x') + '-value: ' + X2 + ' = ' + X1 + ' + run.' } }
      ],
      verify: function () { return (y2 - y1) * q === p * (x2 - x1) && x2 !== x1; }
    };
  }

  var EX = { a: [-3, 4], b: [3, -5] };
  // each "why" in one block, so the solution list (a flex row) keeps the working lines stacked, one equals sign per line
  function wrapWhys(g) { return function (level, R) { var p = g(level, R); if (p && p.steps) p.steps.forEach(function (s) { if (s.why) s.why = '<div>' + s.why + '</div>'; }); return p; }; }

  SK['oa-slope'] = {
    id: 'oa-slope', area: 'OA', name: 'Slope', full: 'Slope from two points or a graph',
    manip: manip, gen: wrapWhys(gen),
    hook: {
      q: 'Two ramps. Ramp 1 goes up 3 for every 4 across. Ramp 2 goes up 4 for every 6 across. Which is steeper?',
      fig: { manip: { lo: -2, hi: 8, a: [1, 1], b: [5, 4], line: true, noRead: true } }, fig2: { manip: { lo: -2, hi: 8, a: [1, 1], b: [7, 5], line: true, noRead: true } },
      choices: ['Ramp 1', 'Ramp 2', 'The same'], ans: 0,
      after: 'Ramp 1: 3 up for 4 across is 0.75 up for each 1 across; Ramp 2 is about 0.67. Steepness compares the <b>rise</b> with the <b>run</b>. That comparison is the <b>slope</b>.'
    },
    notes: [
      { text: 'The ' + RISE('rise') + ' is the change in ' + v('y') + ' (up or down). The ' + RUN('run') + ' is the change in ' + v('x') + ' (across). Drag B so the rise is 4 and the run is 2.',
        manip: { lo: -2, hi: 7, a: [1, 1], b: [5, 2], drag: true, line: true },
        blank: { type: 'manip', check: function (s) { return s.rise === 4 && s.run === 2; }, ans: 'rise 4, run 2', fill: function (m) { var a = m.get().a; m.set({ b: [a[0] + 2, a[1] + 4] }); }, no: 'From A, go 2 across (run), then 4 up (rise). Watch the readout.' },
        keep: RISE('Rise') + ' = change in ' + v('y') + ' (up +, down −). ' + RUN('Run') + ' = change in ' + v('x') + ' (right +, left −).' },
      { text: 'Slope compares them: rise over run. It is how much ' + v('y') + ' changes for each 1 across.',
        blank: { type: 'type', text: 'm = ' + fr(RISE('4'), RUN('2')) + ' = {{0}}', ans: [2], no: '4 shared over 2 steps across: 4 ÷ 2.' },
        keep: 'Slope ' + v('m') + ' = ' + fr(RISE('rise'), RUN('run')) + '. Rise 4, run 2 gives ' + v('m') + ' = {{0}}.' },
      { text: 'From two points (' + X1 + ', ' + Y1 + ') and (' + X2 + ', ' + Y2 + '), which formula gives the slope?',
        blank: { type: 'choose', choices: [FORMULA, v('m') + ' = ' + fr(RUN(X2 + ' − ' + X1), RISE(Y2 + ' − ' + Y1)), v('m') + ' = ' + fr(RISE(Y2 + ' − ' + Y1), RUN(X1 + ' − ' + X2)), v('m') + ' = ' + fr(RISE(Y2 + ' + ' + Y1), RUN(X2 + ' + ' + X1))], ans: 0, no: 'The change in ' + v('y') + ' on top, the change in ' + v('x') + ' below, both in the same order.' },
        keep: '<div class="eqbox">' + FORMULA + '</div>' },
      { text: 'This line falls from left to right, so the rise is negative. Read the rise and the run, then find the slope.',
        manip: { lo: -4, hi: 4, a: [-2, 3], b: [2, -3], line: true, noRead: true },
        blank: { type: 'type', text: 'm = {{0}}', ans: [-1.5], no: 'Rise −6 over run 4. Simplify: −6/4 = −3/2.' },
        keep: 'Falling line → negative slope. Rise −6, run 4: ' + v('m') + ' = ' + val(-6, 4) + '.' },
      { text: 'Spot the mistake: for (1, 2) and (3, 8), Sam wrote ' + v('m') + ' = ' + fr('2', '6') + '.',
        blank: { type: 'choose', choices: ['He put run over rise: it should be ' + fr(RISE('6'), RUN('2')) + ' = 3', 'Nothing: it is right', 'He should add the coordinates'], ans: 0, no: 'Rise = 8 − 2 = 6 and run = 3 − 1 = 2. Which goes on top?' },
        keep: 'Trap: run over rise. The ' + RISE('rise') + ' always goes on top.' },
      { text: 'True or false: for (1, 5) and (4, 2), the slope is ' + fr(RISE('2 − 5'), RUN('1 − 4')) + '.',
        blank: { type: 'choose', choices: ['True', 'False: the top is B minus A, the bottom is A minus B'], ans: 1, no: 'Top: 2 − 5 is B minus A. Bottom: 1 − 4 is A minus B. The orders don’t match, so the sign flips.' },
        keep: 'Trap: subtract in the same order, top and bottom. Mixing gives the wrong sign.' },
      { text: 'With negative coordinates, use brackets: subtracting a negative means adding.',
        blank: { type: 'type', text: '4 − (−2) = {{0}}', ans: [6], no: 'Subtracting −2 is the same as adding 2.' },
        keep: 'Trap: sign errors. 4 − (−2) = {{0}}.' },
      { text: 'Either order works if you keep it the same. Both of these equal the same slope:',
        blank: { type: 'type', text: fr('5 − 2', '4 − 1') + ' = ' + fr('2 − 5', '1 − 4') + ' = {{0}}', ans: [1], no: '3 over 3, and −3 over −3.' },
        keep: 'B minus A or A minus B: both work, as long as top and bottom match. Here both give {{0}}.' }
    ],
    example: {
      q: 'Find the slope of the line through A(−3, 4) and B(3, −5).',
      fig: { manip: { a: EX.a, b: EX.b, line: true, nums: false, noRead: true } },
      steps: [
        { type: 'mc', q: 'What do you find first?', choices: ['The rise: ' + Y2 + ' − ' + Y1, 'The run, to go on top', 'The sum of the ' + v('y') + '-values'], ans: 0 },
        { type: 'num', q: 'Rise: ' + Y2 + ' − ' + Y1 + ' = ?', ans: [-9] },
        { type: 'num', q: 'Run: ' + X2 + ' − ' + X1 + ' = ?', ans: [6] },
        { type: 'mc', q: 'How do you put them together?', choices: ['Rise over run', 'Run over rise', 'Rise × run'], ans: 0 },
        { type: 'num', q: 'Slope ' + v('m') + ' = ? (simplify)', ans: [-1.5] }
      ],
      whys: [eq(FORMULA) + 'The rise goes on top.', eq(RISE('rise') + ' = −5 − 4') + eq(RISE('rise') + ' = ' + RISE('−9')) + 'Down 9.', eq(RUN('run') + ' = 3 − (−3)') + eq(RUN('run') + ' = ' + RUN('6')) + 'Subtracting −3 adds 3.',
        eq(v('m') + ' = ' + fr(RISE('rise'), RUN('run'))), eq(v('m') + ' = ' + fr(RISE('−9'), RUN('6'))) + eq(v('m') + ' = ' + val(-9, 6)) + 'Negative: the line falls from left to right.']
    },
    summaryTitle: 'Slope'
  };
})();
