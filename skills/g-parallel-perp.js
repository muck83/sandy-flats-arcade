/* Skill: Slopes of parallel and perpendicular lines (g-parallel-perp).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a two-line grid manipulative (line 1 is
   fixed, line 2 has two handles to drag; both slopes show as stacked fractions with their rise/run staircases, a right-angle
   mark appears when the lines are perpendicular, and a "Turn 90°" button turns line 1's staircase a quarter-turn to show
   the reciprocal flip), guided practice in decide / do steps, then On your own.
   Rise (change in y) is always orange, run (change in x) always blue; line 1 is teal, line 2 purple.
   level 1: parallel and perpendicular slopes of a given line. level 2: the equation of the line through a point, parallel
   or perpendicular to a given line. level 3 (stretch): classify a quadrilateral from its vertices using slopes.
   Every answer is computed, then checked a second, independent way (direction vectors and a second point on the line). */
(function () {
  'use strict';
  var ID = 'g-parallel-perp', SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var v = function (s) { return '<i class="mv">' + s + '</i>'; };
  function eq(h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; }
  var N = function (n) { return n < 0 ? '−' + Math.abs(n) : String(n); };
  var P = function (n) { return n < 0 ? '(' + N(n) + ')' : String(n); };
  var pt = function (x, y) { return '(' + N(x) + ', ' + N(y) + ')'; };
  var fr = function (a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; };
  var RISE = function (h) { return '<span class="pp-rise">' + h + '</span>'; }, RUN = function (h) { return '<span class="pp-run">' + h + '</span>'; };
  var M1 = v('m') + '₁', M2 = v('m') + '₂', X = v('x'), Y = v('y'), B = v('b'), Mv = v('m');
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  // a fraction n/d in lowest terms, typeset (whole numbers stay whole)
  function val(n, d) { if (d < 0) { n = -n; d = -d; } var g = gcd(n, d); n /= g; d /= g; if (d === 1) return N(n); return (n < 0 ? '−' : '') + fr(Math.abs(n), d); }
  function valP(n, d) { return n * d < 0 ? '(' + val(n, d) + ')' : val(n, d); }   // in brackets when negative, for products
  function red(n, d) { if (d < 0) { n = -n; d = -d; } var g = gcd(n, d); return [n / g, d / g]; }
  // the slope-intercept equation y = mx + b, typeset; m = mn/md, b = bn/bd
  function lineEq(mn, md, bn, bd) {
    var m = red(mn, md), b = red(bn, bd || 1), s = Y + ' = ';
    if (m[0] === 0) s += '';
    else if (m[1] === 1 && Math.abs(m[0]) === 1) s += (m[0] < 0 ? '−' : '') + X;
    else s += val(m[0], m[1]) + X;
    if (m[0] === 0) return s + val(b[0], b[1]);
    if (b[0] === 0) return s;
    return s + (b[0] < 0 ? ' − ' : ' + ') + val(Math.abs(b[0]), b[1]);
  }
  function slopeX(n, d) { var m = red(n, d); return Y + ' = ' + (m[1] === 1 && Math.abs(m[0]) === 1 ? (m[0] < 0 ? '−' : '') + X : val(m[0], m[1]) + X); }
  function shuffle(R, arr, right) {
    var idx = arr.map(function (_, i) { return i; });
    for (var i = idx.length - 1; i > 0; i--) { var j = Math.floor(R.f() * (i + 1)), t = idx[i]; idx[i] = idx[j]; idx[j] = t; }
    return { choices: idx.map(function (k) { return arr[k]; }), ans: idx.indexOf(right), idx: idx };
  }
  // an mc step from [text, trap say] pairs, the first right
  function mc(R, opts, extra) {
    var sh = shuffle(R, opts.map(function (o) { return o[0]; }), 0), o = { type: 'mc', choices: sh.choices, ans: sh.ans, trap: [] };
    sh.idx.forEach(function (k, i) { if (opts[k][1]) o.trap.push({ choice: i, say: opts[k][1] }); });
    for (var key in extra) o[key] = extra[key];
    return o;
  }

  function css() {
    if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return;
    var s = document.createElement('style'); s.id = 'sk-' + ID;
    s.textContent = [
      '.pp-rise{color:#B5400B;font-weight:700}.pp-run{color:#1D4ED8;font-weight:700}',
      '.pp-l1{color:#0F766E;font-weight:700}.pp-l2{color:#6D28D9;font-weight:700}',
      '.pp-manip{margin:10px 0;max-width:460px;background:var(--paper,#FBF8EE);color:var(--paperink,#1B1A22);border-radius:12px;padding:8px}',
      '.pp-svg{width:100%;height:auto;display:block;touch-action:none}',
      '.pp-gl{stroke:#DDD5BF;stroke-width:1}.pp-ax{stroke:#1B1A22;stroke-width:2}',
      '.pp-tl{font:600 12px var(--mono,monospace);fill:#3A3550;paint-order:stroke;stroke:#FBF8EE;stroke-width:3px}',
      '.pp-axl{font:italic 700 15px "STIX Two Text","Times New Roman",serif;fill:#1B1A22}',
      '.pp-line1{stroke:#0F766E;stroke-width:3}.pp-line2{stroke:#6D28D9;stroke-width:3}',
      '.pp-ln1{font:700 13px var(--ui,sans-serif);fill:#0F766E;paint-order:stroke;stroke:#FBF8EE;stroke-width:4px}',
      '.pp-ln2{font:700 13px var(--ui,sans-serif);fill:#6D28D9;paint-order:stroke;stroke:#FBF8EE;stroke-width:4px}',
      '.pp-runa{stroke:#1D4ED8;stroke-width:3.5;fill:none}.pp-risea{stroke:#B5400B;stroke-width:3.5;fill:none}',
      '.pp-ghost{stroke:#8B8470;stroke-width:2;stroke-dasharray:5 4;fill:none}',
      '.pp-sq{fill:none;stroke:#1B1A22;stroke-width:2}',
      '.pp-dot{fill:#1B1A22;stroke:#FBF8EE;stroke-width:2}',
      '.pp-h{fill:#FFC94A;stroke:#1B1A22;stroke-width:3;cursor:move}.pp-h:focus{outline:none;stroke:#B5400B;stroke-width:4}',
      '.pp-pl{font:700 13px var(--ui,sans-serif);fill:#1B1A22;paint-order:stroke;stroke:#FBF8EE;stroke-width:4px}',
      '.pp-poly{fill:rgba(109,40,217,.08);stroke:#1B1A22;stroke-width:2.5;stroke-linejoin:round}',
      '.pp-read{font-size:15px;margin:6px 4px 2px;min-height:5.6em;line-height:1.9}',
      '.pp-read .ok{color:#1C7F45;font-weight:700}.pp-read .no{color:#9A3412;font-weight:700}',
      '.pp-btns{display:flex;flex-wrap:wrap;gap:6px;margin:4px}.pp-btns .btn{background:#fff;color:#1B1A22;border-color:#B9B09A}',
      '.pp-tip{font-size:13px;color:#5A5468;margin:2px 4px}'
    ].join('\n');
    document.head.appendChild(s);
  }

  /* ---------------- the manipulative: two lines on a grid ----------------
     cfg: { lo, hi (grid range, default −7..7), a: [[x, y], [x, y]] line 1 (fixed), b: [[x, y], [x, y]] line 2 (or none),
            drag (line 2's two handles move), turn (a button that turns line 1's staircase 90° to make line 2),
            stairs (rise/run staircases, default on), pts: [{ p: [x, y], t: 'P' }] labelled points,
            poly: [[x, y] ×4] a quadrilateral ABCD, still / noRead (nothing to move, no readout) } */
  function relOf(a, b) {
    if (!a || !b) return 'none';
    var d1 = [a[1][0] - a[0][0], a[1][1] - a[0][1]], d2 = [b[1][0] - b[0][0], b[1][1] - b[0][1]];
    var cross = d1[0] * d2[1] - d1[1] * d2[0], dot = d1[0] * d2[0] + d1[1] * d2[1];
    if (cross === 0) { var w = [b[0][0] - a[0][0], b[0][1] - a[0][1]]; return d1[0] * w[1] - d1[1] * w[0] === 0 ? 'same' : 'parallel'; }
    return dot === 0 ? 'perp' : 'neither';
  }
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', lo = cfg.lo != null ? cfg.lo : -7, hi = cfg.hi != null ? cfg.hi : 7;
    var span = hi - lo, C = Math.min(28, Math.floor(420 / span)), PAD = 24, S = span * C + 2 * PAD;
    var cp = function (l) { return l ? [l[0].slice(), l[1].slice()] : null; };
    var st = { a: cp(cfg.a), b: cp(cfg.b), turned: '' }, locked = false;
    var live = !!(cfg.drag && !cfg.still && st.b), stairs = cfg.stairs !== false && !cfg.still, noRead = !!(cfg.noRead || cfg.still);
    function sv(tag, at, t) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (t != null) e.textContent = t; return e; }
    function SX(x) { return PAD + (x - lo) * C; } function SY(y) { return PAD + (hi - y) * C; }
    var svg = sv('svg', { 'class': 'pp-svg', viewBox: '0 0 ' + S + ' ' + S, role: 'img' });
    var read = document.createElement('div'); read.className = 'pp-read'; read.setAttribute('aria-live', 'polite');
    var defs = sv('defs', {}), uid = 'pp' + Math.floor(Math.random() * 1e9);
    [['run', '#1D4ED8'], ['rise', '#B5400B']].forEach(function (m) {
      var mk = sv('marker', { id: uid + m[0], viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 4.5, markerHeight: 4.5, orient: 'auto-start-reverse' });
      mk.appendChild(sv('path', { d: 'M0,0 L10,5 L0,10 z', fill: m[1] })); defs.appendChild(mk);
    });
    var clip = sv('clipPath', { id: uid + 'c' }); clip.appendChild(sv('rect', { x: SX(lo), y: SY(hi), width: span * C, height: span * C })); defs.appendChild(clip);
    function slopeTxt(l) { var ri = l[1][1] - l[0][1], ru = l[1][0] - l[0][0]; if (!ru) return 'undefined (a vertical line)'; return fr(RISE(N(ri)), RUN(N(ru))) + (gcd(ri, ru) !== 1 || ru < 0 || Math.abs(ru) === 1 ? ' = ' + val(ri, ru) : ''); }
    function slopeSay(l) { var ri = l[1][1] - l[0][1], ru = l[1][0] - l[0][0]; if (!ru) return 'undefined'; var r = red(ri, ru); return (r[0] < 0 ? 'negative ' : '') + Math.abs(r[0]) + (r[1] === 1 ? '' : ' over ' + r[1]); }
    function drawLine(l, cls, lab, labCls) {
      var ax = l[0][0], ay = l[0][1], dx = l[1][0] - ax, dy = l[1][1] - ay, x1, y1, x2, y2;
      if (!dx && !dy) return;
      if (!dx) { x1 = x2 = ax; y1 = lo; y2 = hi; } else { var m = dy / dx; x1 = lo - 1; x2 = hi + 1; y1 = ay + m * (x1 - ax); y2 = ay + m * (x2 - ax); }
      svg.appendChild(sv('line', { 'class': cls, x1: SX(x1), y1: SY(y1), x2: SX(x2), y2: SY(y2), 'clip-path': 'url(#' + uid + 'c)' }));
      if (!lab) return;
      // the name goes on the line near the right edge, inside the grid and off the axes
      var best = null;
      for (var t = hi - 0.8; t >= lo + 0.8; t -= 0.25) {
        var px = dx ? t : ax, py = dx ? ay + dy / dx * (t - ax) : t;
        if (py > hi - 0.6 || py < lo + 0.6 || px > hi - 0.6 || px < lo + 0.6) continue;
        if (Math.abs(px) < 1 || Math.abs(py) < 0.8) continue;
        best = [px, py]; break;
      }
      if (best) svg.appendChild(sv('text', { 'class': labCls, x: SX(best[0]) + 7, y: SY(best[1]) - 7, style: 'text-anchor:' + (SX(best[0]) > S - 70 ? 'end' : 'start') }, lab));
    }
    function stair(l) {
      var a = l[0], b = l[1], run = b[0] - a[0], rise = b[1] - a[1];
      if (run) svg.appendChild(sv('line', { 'class': 'pp-runa', x1: SX(a[0]), y1: SY(a[1]), x2: SX(b[0]) - Math.sign(run) * 3, y2: SY(a[1]), 'marker-end': 'url(#' + uid + 'run)' }));
      if (rise) svg.appendChild(sv('line', { 'class': 'pp-risea', x1: SX(b[0]), y1: SY(a[1]), x2: SX(b[0]), y2: SY(b[1]) + Math.sign(rise) * 3, 'marker-end': 'url(#' + uid + 'rise)' }));
    }
    function rightMark(a, b) {
      var d1 = [a[1][0] - a[0][0], a[1][1] - a[0][1]], d2 = [b[1][0] - b[0][0], b[1][1] - b[0][1]], cr = d1[0] * d2[1] - d1[1] * d2[0];
      if (!cr) return;
      var w = [b[0][0] - a[0][0], b[0][1] - a[0][1]], t = (w[0] * d2[1] - w[1] * d2[0]) / cr, ix = a[0][0] + t * d1[0], iy = a[0][1] + t * d1[1];
      if (ix < lo || ix > hi || iy < lo || iy > hi) return;
      var u1 = [d1[0], -d1[1]], u2 = [d2[0], -d2[1]], n1 = Math.hypot(u1[0], u1[1]), n2 = Math.hypot(u2[0], u2[1]), k = 13;
      u1 = [u1[0] / n1 * k, u1[1] / n1 * k]; u2 = [u2[0] / n2 * k, u2[1] / n2 * k];
      var X0 = SX(ix), Y0 = SY(iy);
      svg.appendChild(sv('path', { 'class': 'pp-sq', d: 'M' + (X0 + u1[0]) + ',' + (Y0 + u1[1]) + ' L' + (X0 + u1[0] + u2[0]) + ',' + (Y0 + u1[1] + u2[1]) + ' L' + (X0 + u2[0]) + ',' + (Y0 + u2[1]) }));
    }
    function label(p, t, away) {
      var lab = t + pt(p[0], p[1]), wid = lab.length * 7.6 + 8, px = SX(p[0]), py = SY(p[1]);
      var dx = away ? p[0] - away[0] : 1, dy = away ? p[1] - away[1] : 1, L = Math.hypot(dx, dy) || 1;
      var lx = px + dx / L * 16 + (dx >= 0 ? wid / 2 : -wid / 2) * Math.min(1, Math.abs(dx / L) * 1.6), ly = py - dy / L * 16 + 5;
      lx = Math.max(wid / 2 + 2, Math.min(S - wid / 2 - 2, lx)); ly = Math.max(14, Math.min(S - 6, ly));
      svg.appendChild(sv('text', { 'class': 'pp-pl', x: lx, y: ly, style: 'text-anchor:middle' }, lab));
    }
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      svg.appendChild(defs);
      var i, ax = Math.max(lo, Math.min(hi, 0)), every = span > 10 ? 2 : 1;
      for (i = lo; i <= hi; i++) {
        svg.appendChild(sv('line', { 'class': 'pp-gl', x1: SX(i), y1: SY(lo), x2: SX(i), y2: SY(hi) }));
        svg.appendChild(sv('line', { 'class': 'pp-gl', x1: SX(lo), y1: SY(i), x2: SX(hi), y2: SY(i) }));
      }
      svg.appendChild(sv('line', { 'class': 'pp-ax', x1: SX(lo), y1: SY(ax), x2: SX(hi), y2: SY(ax) }));
      svg.appendChild(sv('line', { 'class': 'pp-ax', x1: SX(ax), y1: SY(lo), x2: SX(ax), y2: SY(hi) }));
      var a = st.a, b = st.b, two = a && b, cx = 0, cy = 0;
      if (cfg.poly) {
        var q = cfg.poly; q.forEach(function (p) { cx += p[0] / 4; cy += p[1] / 4; });
        svg.appendChild(sv('polygon', { 'class': 'pp-poly', points: q.map(function (p) { return SX(p[0]) + ',' + SY(p[1]); }).join(' ') }));
      }
      if (a) drawLine(a, 'pp-line1', two ? 'line 1' : cfg.aName || '', 'pp-ln1');
      if (b) drawLine(b, 'pp-line2', 'line 2', 'pp-ln2');
      if (stairs && a) stair(a);
      if (stairs && b) stair(b);
      if (two && relOf(a, b) === 'perp') rightMark(a, b);
      for (i = lo; i <= hi; i++) {
        if (i === 0 || (i - lo) % every) continue;
        svg.appendChild(sv('text', { 'class': 'pp-tl', x: SX(i), y: SY(ax) + 15, style: 'text-anchor:middle' }, N(i)));
        svg.appendChild(sv('text', { 'class': 'pp-tl', x: SX(ax) - 5, y: SY(i) + 4, style: 'text-anchor:end' }, N(i)));
      }
      svg.appendChild(sv('text', { 'class': 'pp-axl', x: SX(hi) + 4, y: SY(ax) - 6, style: 'text-anchor:end' }, 'x'));
      svg.appendChild(sv('text', { 'class': 'pp-axl', x: SX(ax) + 8, y: SY(hi) + 12 }, 'y'));
      if (cfg.poly) cfg.poly.forEach(function (p, k) { svg.appendChild(sv('circle', { 'class': 'pp-dot', cx: SX(p[0]), cy: SY(p[1]), r: 5 })); label(p, 'ABCD'.charAt(k), [cx, cy]); });
      if (a && cfg.showA) a.forEach(function (p) { svg.appendChild(sv('circle', { 'class': 'pp-dot', cx: SX(p[0]), cy: SY(p[1]), r: 4.5 })); });
      (cfg.pts || []).forEach(function (o) { svg.appendChild(sv('circle', { 'class': 'pp-dot', cx: SX(o.p[0]), cy: SY(o.p[1]), r: 5.5 })); label(o.p, o.t, o.away || [o.p[0] - 1, o.p[1] - 1]); });
      if (b) b.forEach(function (p, k) {
        var c = sv('circle', { 'class': live && !locked ? 'pp-h' : 'pp-dot', cx: SX(p[0]), cy: SY(p[1]), r: live && !locked ? 9 : 4.5 });
        if (live && !locked) {
          c.setAttribute('tabindex', '0'); c.setAttribute('role', 'slider'); c.setAttribute('aria-label', 'Line 2 handle ' + (k + 1) + ' at ' + pt(p[0], p[1]) + '. Arrow keys move it.');
          c.addEventListener('keydown', function (e) {
            var d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (!d) return;
            e.preventDefault(); move(k, [st.b[k][0] + d[0], st.b[k][1] + d[1]]);
            setTimeout(function () { var cs = svg.querySelectorAll('.pp-h'); if (cs[k]) cs[k].focus(); }, 0);
          });
        }
        svg.appendChild(c);
      });
      var desc = 'Grid from ' + N(lo) + ' to ' + N(hi) + '.' + (a ? ' Line 1 through ' + pt(a[0][0], a[0][1]) + ' and ' + pt(a[1][0], a[1][1]) + '.' : '') + (b ? ' Line 2 through ' + pt(b[0][0], b[0][1]) + ' and ' + pt(b[1][0], b[1][1]) + '.' : '') +
        (cfg.poly ? ' Quadrilateral ' + cfg.poly.map(function (p, k) { return 'ABCD'.charAt(k) + pt(p[0], p[1]); }).join(', ') + '.' : '') + (cfg.pts || []).map(function (o) { return ' Point ' + o.t + pt(o.p[0], o.p[1]) + '.'; }).join('');
      svg.setAttribute('aria-label', desc);
      if (noRead || !a) { read.innerHTML = ''; read.style.display = 'none'; return; }
      var h = '<span class="pp-l1">Line 1</span>: ' + M1 + ' = ' + slopeTxt(a);
      if (b) {
        h += '<br><span class="pp-l2">Line 2</span>: ' + M2 + ' = ' + slopeTxt(b) + '<br>';
        var r = relOf(a, b), r1 = red(a[1][1] - a[0][1], a[1][0] - a[0][0]), r2 = red(b[1][1] - b[0][1], b[1][0] - b[0][0]), vert = !r1[1] || !r2[1];
        var prod = vert ? '' : M1 + ' × ' + M2 + ' = ' + val(r1[0], r1[1]) + ' × ' + valP(r2[0], r2[1]) + ' = ' + val(r1[0] * r2[0], r1[1] * r2[1]);
        if (r === 'same') h += '<span class="no">The same line</span> (same slope, same intercept). Drag a handle to shift it off.';
        else if (r === 'parallel') h += '<span class="ok">Parallel ∥</span>: ' + (vert ? 'both vertical.' : 'the same slope, ' + M1 + ' = ' + M2 + ', so they never meet.');
        else if (r === 'perp') h += '<span class="ok">Perpendicular ⟂</span>: ' + (vert ? 'a vertical and a horizontal line.' : prod + '.');
        else h += 'Neither: ' + (vert ? 'one line is vertical.' : prod + ' (not −1), and the slopes differ.');
        if (st.turned) h += '<br>' + st.turned;
      }
      read.innerHTML = h;
    }
    function inR(p) { return p[0] >= lo && p[0] <= hi && p[1] >= lo && p[1] <= hi; }
    function move(k, p) { if (locked) return; var q = [Math.max(lo, Math.min(hi, p[0])), Math.max(lo, Math.min(hi, p[1]))], o = st.b[1 - k]; if (o[0] === q[0] && o[1] === q[1]) return; st.b[k] = q; st.turned = ''; draw(); }
    // a quarter-turn of line 1's staircase: (run, rise) becomes (−rise, run), drawn from line 2's first handle
    function turn() {
      if (locked || !st.a) return;
      var ru = st.a[1][0] - st.a[0][0], ri = st.a[1][1] - st.a[0][1], starts = [st.b ? st.b[0] : st.a[0], st.a[0], st.a[1], [0, 0]];
      for (var i = 0; i < starts.length; i++) {
        var s0 = starts[i], e1 = [s0[0] - ri, s0[1] + ru], e2 = [s0[0] + ri, s0[1] - ru];
        var e = inR(e1) ? e1 : inR(e2) ? e2 : null;
        if (e) { st.b = [s0.slice(), e]; break; }
      }
      var nr = st.b[1][1] - st.b[0][1], nu = st.b[1][0] - st.b[0][0];
      st.turned = '↻ Turned 90°: ' + RISE('rise ' + N(ri)) + ', ' + RUN('run ' + N(ru)) + ' became ' + RISE('rise ' + N(nr)) + ', ' + RUN('run ' + N(nu)) + '. The numbers swap places and one sign changes.';
      draw();
    }
    var dragK = -1;
    function at(e) { var r = svg.getBoundingClientRect(); return [Math.round(((e.clientX - r.left) * (S / r.width) - PAD) / C + lo), Math.round(hi - ((e.clientY - r.top) * (S / r.height) - PAD) / C)]; }
    if (live) {
      svg.addEventListener('pointerdown', function (e) {
        if (locked) return; var p = at(e), d0 = Math.hypot(p[0] - st.b[0][0], p[1] - st.b[0][1]), d1 = Math.hypot(p[0] - st.b[1][0], p[1] - st.b[1][1]);
        dragK = d0 <= d1 ? 0 : 1; try { svg.setPointerCapture(e.pointerId); } catch (er) { } move(dragK, p); e.preventDefault();
      });
      svg.addEventListener('pointermove', function (e) { if (dragK >= 0) move(dragK, at(e)); });
      svg.addEventListener('pointerup', function () { dragK = -1; });
    }
    var node = document.createElement('div'); node.className = 'pp-manip'; node.appendChild(svg); node.appendChild(read); if (cfg.turn) read.style.minHeight = '7.8em';
    var bt = null;
    if (cfg.turn && !cfg.still) {
      var row = document.createElement('div'); row.className = 'pp-btns';
      bt = document.createElement('button'); bt.type = 'button'; bt.className = 'btn small'; bt.textContent = '↻ Turn line 1’s staircase 90°'; bt.onclick = turn; row.appendChild(bt); node.appendChild(row);
    }
    if (live) { var tp = document.createElement('div'); tp.className = 'pp-tip'; tp.textContent = 'Drag line 2’s yellow handles (or tab to one and use the arrow keys).'; node.appendChild(tp); }
    draw();
    return {
      node: node,
      get: function () { var r1 = st.a ? red(st.a[1][1] - st.a[0][1], st.a[1][0] - st.a[0][0]) : null, r2 = st.b ? red(st.b[1][1] - st.b[0][1], st.b[1][0] - st.b[0][0]) : null; return { m1: r1, m2: r2, rel: relOf(st.a, st.b) }; },
      set: function (o) { if (locked) return; if (o.b) { st.b = cp(o.b); st.turned = ''; draw(); } if (o.turn) turn(); },
      lock: function () { locked = true; if (bt) bt.disabled = true; draw(); }
    };
  }

  /* ---------------- the problems ---------------- */
  var CH = { same: 'The same slope', negrec: 'The negative reciprocal: flip it and change the sign', neg: 'The opposite: change the sign only', rec: 'The reciprocal: flip it only' };
  // slope choices for "what slope does the new line have?", the right one first, each wrong one naming its trap
  function slopeOpts(perp) {
    var sm = [CH.same, 'Parallel lines have the same slope, not this one.'], nr = [CH.negrec, 'That is for perpendicular lines. Parallel lines have the same steepness.'];
    var ng = [CH.neg, perp ? 'Changing the sign only gives the wrong steepness: flip it as well.' : 'Parallel lines go the same way: the sign stays.'], rc = [CH.rec, perp ? 'Flipping only keeps the same direction: change the sign as well.' : 'Parallel lines have the same steepness: no flipping.'];
    if (perp) { sm[1] = 'The same slope makes the lines parallel, not perpendicular.'; return [nr.slice(0, 1), sm, ng, rc]; }
    return [sm.slice(0, 1), nr, ng, rc];
  }
  function gridLine(R, mn, md) {   // two lattice points on y = (mn/md)x + c, with c an integer that keeps them on the grid
    for (var k = 0; k < 200; k++) {
      var c = R.i(-4, 4), x0 = -md, p0 = [x0, c - mn], p1 = [md, c + mn];
      if (Math.abs(p0[1]) <= 6 && Math.abs(p1[1]) <= 6 && Math.abs(md) <= 6) return { c: c, a: [p0, p1] };
    }
    return { c: 0, a: [[-md, -mn], [md, mn]] };
  }
  function gen(level, R) {
    if (level === 1) {
      var m = R.pick([2, 3, 4, 5, -2, -3, -4, -5, 1, -1, 2, -2, 3, -3]), L = gridLine(R, m, 1), c = L.c;
      var pq = red(-1, m), perpV = -1 / m;
      return {
        q: 'Line ℓ has the equation ' + lineEq(m, 1, c) + '. Find the slope of a line parallel to ℓ and the slope of a line perpendicular to ℓ.',
        fig: { manip: { a: [[0, c], [1, c + m]], stairs: true, noRead: true, aName: 'ℓ' } },
        steps: [
          { kind: 'decide', key: 'pp-par', type: 'mc', q: 'What slope does a line parallel to ℓ have?', choices: [CH.same, CH.negrec, CH.neg], ans: 0,
            trap: [{ choice: 1, say: 'That is for perpendicular lines. Parallel lines have the same steepness.' }, { choice: 2, say: 'Parallel lines go the same way: the sign stays.' }],
            hint: 'Parallel lines never meet. What must be true about their steepness?', why: 'Parallel lines have the same steepness and direction: equal slopes, ' + M1 + ' = ' + M2 + '.' },
          { kind: 'do', type: 'num', final: 1, lab: 'Parallel: m =', q: 'The slope of a line parallel to ℓ: ' + Mv + ' = ?', ans: [m], hint: 'In ' + Y + ' = ' + Mv + X + ' + ' + B + ', the slope is the number in front of ' + X + '.',
            why: eq('parallel ' + Mv + ' = ' + N(m)) + 'The same slope as ℓ.', trap: [{ v: [c].filter(function (z) { return z !== m; }), say: 'That is the ' + Y + '-intercept. The slope is the number in front of ' + X + '.' }, { v: [-m], say: 'Parallel lines keep the same sign.' }] },
          { kind: 'decide', key: 'pp-perp', type: 'mc', q: 'For a perpendicular line, what do you do to ℓ’s slope, ' + N(m) + '?', choices: [CH.negrec, CH.neg, CH.rec, CH.same], ans: 0,
            trap: [{ choice: 1, say: 'Changing the sign only gives the wrong steepness: flip it too.' }, { choice: 2, say: 'Flipping only keeps the same direction: change the sign too.' }, { choice: 3, say: 'The same slope makes parallel lines.' }],
            hint: 'Think of the staircase turned a quarter-turn: the rise and run swap, and one changes sign.', why: 'Perpendicular slopes are negative reciprocals: their product is −1.' },
          { kind: 'do', type: 'num', final: 1, frac: true, lab: 'Perpendicular: m =', q: 'The slope of a line perpendicular to ℓ: ' + Mv + ' = ? (a fraction like −1/4 is fine)', ans: [perpV],
            hint: 'Write ' + N(m) + ' as ' + fr(N(m), '1') + '. Flip it, then change the sign.',
            why: eq(N(m) + ' = ' + fr(N(m), 1)) + eq('perpendicular ' + Mv + ' = ' + val(pq[0], pq[1])) + 'Flip it, then change the sign.',
            trap: [{ v: [-m], say: 'You changed the sign only. Flip it too: ' + fr(1, Math.abs(m)) + '.' }, { v: [1 / m], say: 'You flipped it only. Change the sign too.' }, { v: [m], say: 'The same slope makes parallel lines.' }] },
          { kind: 'do', type: 'num', q: 'Check: ' + N(m) + ' × ' + valP(pq[0], pq[1]) + ' = ?', ans: [-1], hint: 'Multiply the two slopes.', why: eq(N(m) + ' × ' + valP(pq[0], pq[1]) + ' = −1') + 'The product is −1, so the lines are perpendicular ✓' }
        ],
        verify: function () { var d1 = [1, m], d2 = [m, -1]; return d1[0] * d2[0] + d1[1] * d2[1] === 0 && Math.abs(perpV * m + 1) < 1e-12 && Math.abs(d2[1] / d2[0] - perpV) < 1e-12; }
      };
    }
    if (level === 2) {
      var perp = R.f() < 0.6, mn, md, k = 0, x0, y0, nn, nd, bv, Lg;
      do {
        mn = R.pick([1, 2, 3, 4, -1, -2, -3, -4]); md = R.pick([1, 1, 2, 3, 4]); k++;
        if (gcd(mn, md) !== 1) continue;
        var r = perp ? red(-md, mn) : [mn, md]; nn = r[0]; nd = r[1];
        x0 = R.i(-6, 6); y0 = R.i(-6, 6);
        if (R.f() < 0.6) x0 = nd * R.i(-Math.floor(6 / nd), Math.floor(6 / nd));   // usually a whole-number intercept
        Lg = gridLine(R, mn, md); bv = y0 - nn * x0 / nd;
      } while (k < 400 && (gcd(mn, md) !== 1 || x0 === 0 || Math.abs(bv) > 12 || (md === 1 && Math.abs(mn) === 1 && perp && R.f() < 0.5) || Math.abs(y0 - (Lg.c + mn * x0 / md)) < 1e-9));
      var c2 = Lg.c, bF = red(y0 * nd - nn * x0, nd), mx = nn * x0 / nd, mxF = red(nn * x0, nd);
      var given = lineEq(mn, md, c2), want = lineEq(nn, nd, bF[0], bF[1]);
      var eqWrong = perp ? [want, lineEq(nn, nd, c2), lineEq(-mn, md, bF[0], bF[1]), lineEq(md, mn, bF[0], bF[1])] : [want, lineEq(nn, nd, c2), lineEq(-md, mn, bF[0], bF[1]), lineEq(nn, nd, y0)];
      var seen = {}, eqs = eqWrong.filter(function (e2) { if (seen[e2]) return false; seen[e2] = 1; return true; });
      var eqc = shuffle(R, eqs, 0);
      var bTr = [c2, y0, y0 + mx].filter(function (z) { return Math.abs(z - bv) > 1e-9; });
      return {
        q: 'Write the equation of the line through P' + pt(x0, y0) + ' that is <b>' + (perp ? 'perpendicular' : 'parallel') + '</b> to ' + given + '. Give it in the form ' + Y + ' = ' + Mv + X + ' + ' + B + '.',
        fig: { manip: { a: Lg.a, stairs: true, noRead: true, aName: 'given line', pts: [{ p: [x0, y0], t: 'P' }] } },
        steps: [
          mc(R, slopeOpts(perp), { kind: 'decide', key: perp ? 'pp-perp2' : 'pp-par2', q: 'The new line is ' + (perp ? 'perpendicular' : 'parallel') + ' to a line with slope ' + val(mn, md) + '. What is its slope?',
            hint: perp ? 'Perpendicular slopes multiply to −1.' : 'Parallel lines have the same steepness.', why: perp ? 'Perpendicular: the negative reciprocal (flip and change the sign).' : 'Parallel: the same slope.' }),
          { kind: 'do', type: 'num', final: 1, frac: true, lab: 'm =', q: 'The new line’s slope ' + Mv + ' = ?', ans: [nn / nd],
            hint: perp ? 'Flip ' + val(mn, md) + ', then change the sign.' : 'Copy the slope of ' + given + '.',
            why: perp ? eq(Mv + ' = ' + val(nn, nd)) + 'Check: ' + val(mn, md) + ' × ' + valP(nn, nd) + ' = −1 ✓' : eq(Mv + ' = ' + val(nn, nd)) + 'The same as the given line.',
            trap: perp ? [{ v: [-mn / md], say: 'You changed the sign only. Flip it too.' }, { v: [md / mn], say: 'You flipped it only. Change the sign too.' }, { v: [mn / md], say: 'The same slope makes the lines parallel.' }] : [{ v: [-md / mn], say: 'That is the perpendicular slope. Parallel lines have the same slope.' }, { v: [-mn / md], say: 'Parallel lines keep the same sign.' }] },
          mc(R, [['Put P' + pt(x0, y0) + ' into ' + slopeX(nn, nd) + ' + ' + B + ' and solve for ' + B], ['Use the given line’s ' + B + ', ' + N(c2), 'Parallel or perpendicular lines don’t share the intercept: a different line has its own ' + B + '. Use the point.'], [B + ' is P’s ' + Y + '-coordinate, ' + N(y0), 'That is only true when P is on the ' + Y + '-axis. Here P’s ' + X + ' is ' + N(x0) + '.']],
            { kind: 'decide', key: 'pp-b', q: 'You know the slope. How do you find ' + B + '?', hint: 'The new line has to go through P.', why: 'P is on the new line, so its coordinates make the equation true.' }),
          { kind: 'do', type: 'num', frac: true, lab: 'product =', q: 'Substitute: ' + N(y0) + ' = ' + val(nn, nd) + ' × ' + P(x0) + ' + ' + B + '. What is ' + val(nn, nd) + ' × ' + P(x0) + '?', ans: [mx],
            hint: 'Multiply the slope by P’s ' + X + '-coordinate, ' + N(x0) + '. Watch the sign.', why: eq(N(y0) + ' = ' + val(nn, nd) + ' × ' + P(x0) + ' + ' + B) + eq(N(y0) + ' = ' + val(mxF[0], mxF[1]) + ' + ' + B), trap: { v: [-mx].filter(function (z) { return Math.abs(z - mx) > 1e-9; }), say: 'Check the sign: a negative times a positive is negative.' } },
          { kind: 'do', type: 'num', final: 1, frac: true, lab: 'b =', q: 'Solve for ' + B + ': ' + B + ' = ' + N(y0) + ' − ' + valP(mxF[0], mxF[1]) + ' = ?', ans: [bv],
            hint: 'Subtract ' + val(mxF[0], mxF[1]) + ' from both sides.', why: eq(B + ' = ' + N(y0) + ' − ' + valP(mxF[0], mxF[1])) + eq(B + ' = ' + val(bF[0], bF[1])),
            trap: { v: bTr, say: bTr.indexOf(c2) >= 0 && Math.abs(c2 - bv) > 1e-9 ? 'Not the given line’s intercept, and not P’s ' + Y + ': solve ' + N(y0) + ' = ' + val(mxF[0], mxF[1]) + ' + ' + B + '.' : 'Solve ' + N(y0) + ' = ' + val(mxF[0], mxF[1]) + ' + ' + B + ': subtract, don’t add.' } },
          { kind: 'do', type: 'mc', q: 'Which is the equation of the new line?', choices: eqc.choices, ans: eqc.ans, hint: 'Slope ' + val(nn, nd) + ', intercept ' + val(bF[0], bF[1]) + '.',
            why: eq(want) + 'Check with P: ' + val(nn, nd) + ' × ' + P(x0) + ' + ' + valP(bF[0], bF[1]) + ' = ' + N(y0) + ' ✓' }
        ],
        verify: function () {
          // a second point on the new line (one step of the staircase from P) gives the same slope and intercept, and the
          // direction vectors are perpendicular (dot 0) or parallel (cross 0)
          var x1 = x0 + nd, y1 = y0 + nn, s = (y1 - y0) / (x1 - x0), b2 = y1 - s * x1, d1 = [md, mn], d2 = [nd, nn];
          var rel = perp ? d1[0] * d2[0] + d1[1] * d2[1] === 0 : d1[0] * d2[1] - d1[1] * d2[0] === 0;
          return rel && Math.abs(s - nn / nd) < 1e-12 && Math.abs(b2 - bv) < 1e-9 && Math.abs(bF[0] / bF[1] - bv) < 1e-9 && eqs.length >= 3;
        }
      };
    }
    return quad(R);
  }

  // level 3: classify quadrilateral ABCD from the slopes of its sides
  var KINDS = ['Rectangle', 'Parallelogram (not a rectangle)', 'Trapezoid (exactly one pair of parallel sides)', 'None of these (no parallel sides)'];
  function quad(R) {
    var kind, A, Bq, Cq, D, k = 0, ok = false;
    function add(p, d, s) { return [p[0] + s * d[0], p[1] + s * d[1]]; }
    function inG(p) { return Math.abs(p[0]) <= 6 && Math.abs(p[1]) <= 6; }
    kind = R.pick([0, 1, 1, 2, 2, 3]);
    while (!ok && k++ < 4000) {
      A = [R.i(-6, 2), R.i(-6, 2)];
      var u = [R.i(1, 4), R.i(-3, 3)], w;
      if (kind === 0) { var sc = R.pick([1, 2]); w = [-u[1] * sc, u[0] * sc]; if (sc === 1) u = [u[0] * 2, u[1] * 2]; }
      else w = [R.i(-3, 3), R.i(2, 5)];
      if (kind === 2) { Bq = add(A, u, 1); D = add(A, w, 1); Cq = add(D, u, R.pick([2, 0.5])); }
      else if (kind === 3) { Bq = add(A, u, 1); D = add(A, w, 1); Cq = [Bq[0] + R.i(-2, 2), D[1] + R.i(-2, 2)]; }
      else { Bq = add(A, u, 1); Cq = add(Bq, w, 1); D = add(A, w, 1); }
      var Q = [A, Bq, Cq, D];
      if (!Q.every(inG) || !Q.every(function (p) { return Number.isInteger(p[0]) && Number.isInteger(p[1]); })) continue;
      var sides = [0, 1, 2, 3].map(function (i) { var p = Q[i], q = Q[(i + 1) % 4]; return [q[0] - p[0], q[1] - p[1]]; });
      if (sides.some(function (s) { return s[0] === 0; })) continue;                       // no vertical side: every slope exists
      var cr = sides.map(function (s, i) { var t = sides[(i + 1) % 4]; return s[0] * t[1] - s[1] * t[0]; });
      if (!(cr.every(function (z) { return z > 0; }) || cr.every(function (z) { return z < 0; }))) continue;   // convex, in order
      var par1 = sides[0][0] * sides[2][1] - sides[0][1] * sides[2][0] === 0, par2 = sides[1][0] * sides[3][1] - sides[1][1] * sides[3][0] === 0;
      var right = sides[0][0] * sides[1][0] + sides[0][1] * sides[1][1] === 0, len = function (s) { return s[0] * s[0] + s[1] * s[1]; };
      if (kind === 0) ok = par1 && par2 && right && len(sides[0]) !== len(sides[1]);
      else if (kind === 1) ok = par1 && par2 && !right && len(sides[0]) !== len(sides[1]);
      else if (kind === 2) ok = par1 && !par2;
      else ok = !par1 && !par2 && !right;
    }
    var nm = ['A', 'B', 'C', 'D'], Q2 = [A, Bq, Cq, D];
    function sl(i, j) { return red(Q2[j][1] - Q2[i][1], Q2[j][0] - Q2[i][0]); }
    var sAB = sl(0, 1), sDC = sl(3, 2), sBC = sl(1, 2), sAD = sl(0, 3), mAB = sAB[0] / sAB[1], mDC = sDC[0] / sDC[1], mBC = sBC[0] / sBC[1], mAD = sAD[0] / sAD[1];
    var prod = mAB * mBC, pF = red(sAB[0] * sBC[0], sAB[1] * sBC[1]);
    var mAB_ = v('m') + '<sub>AB</sub>', mDC_ = v('m') + '<sub>DC</sub>', mBC_ = v('m') + '<sub>BC</sub>', mAD_ = v('m') + '<sub>AD</sub>';
    var verts = Q2.map(function (p, i) { return nm[i] + pt(p[0], p[1]); }).join(', ');
    function slw(name, i, j, s) { return eq(name + ' = ' + fr(N(Q2[j][1]) + ' − ' + P(Q2[i][1]), N(Q2[j][0]) + ' − ' + P(Q2[i][0]))) + eq(name + ' = ' + val(s[0], s[1])); }
    var par1b = sAB[0] === sDC[0] && sAB[1] === sDC[1], par2b = sBC[0] === sAD[0] && sBC[1] === sAD[1];
    var fin = shuffle(R, KINDS, kind);
    var trapSay = ['A rectangle needs both pairs of opposite sides parallel AND a right angle (slopes multiplying to −1).', 'A parallelogram needs both pairs of opposite sides parallel: equal slopes for AB and DC, and for BC and AD.', 'A trapezoid has exactly one pair of parallel sides: one pair of equal slopes.', 'Look again: at least one pair of opposite sides has equal slopes.'];
    var kindTrap = fin.idx.map(function (kk, i) { return kk === kind ? null : { choice: i, say: trapSay[kk] }; }).filter(Boolean);
    return {
      q: 'Quadrilateral ABCD has vertices ' + verts + '. Use slopes to decide what kind of quadrilateral it is.',
      fig: { manip: { poly: Q2, stairs: false, noRead: true } },
      steps: [
        mc(R, [['Find the slopes of opposite sides: equal slopes mean parallel sides'], ['Measure the sides: equal lengths mean parallel sides', 'Equal lengths don’t make sides parallel. Parallel means the same slope.'], ['Check which sides cross the ' + Y + '-axis', 'Where a side crosses the axis says nothing about parallel sides. Compare slopes.']],
          { kind: 'decide', key: 'pp-quad', q: 'How can you tell which sides of ABCD are parallel?', hint: 'Parallel lines have the same steepness.', why: 'Parallel sides have equal slopes. Compare AB with DC, and BC with AD.' }),
        { kind: 'do', type: 'num', frac: true, lab: mAB_ + ' and ' + mDC_ + ':', q: 'The slopes of the opposite sides AB and DC: ' + mAB_ + ' = ?, ' + mDC_ + ' = ?', ans: [mAB, mDC],
          hint: 'Rise over run: (' + Y + '₂ − ' + Y + '₁) over (' + X + '₂ − ' + X + '₁), for each side.', why: slw(mAB_, 0, 1, sAB) + slw(mDC_, 3, 2, sDC) + (par1b ? 'Equal: AB ∥ DC.' : 'Not equal: AB and DC are not parallel.'),
          trap: { v: [1 / mAB, 1 / mDC].filter(function (z) { return isFinite(z) && Math.abs(z - mAB) > 1e-9 && Math.abs(z - mDC) > 1e-9; }), say: 'That is run over rise. The rise (change in ' + Y + ') goes on top.' } },
        { kind: 'do', type: 'num', frac: true, lab: mBC_ + ' and ' + mAD_ + ':', q: 'The slopes of the other pair, BC and AD: ' + mBC_ + ' = ?, ' + mAD_ + ' = ?', ans: [mBC, mAD],
          hint: 'Same method: rise over run for each side.', why: slw(mBC_, 1, 2, sBC) + slw(mAD_, 0, 3, sAD) + (par2b ? 'Equal: BC ∥ AD.' : 'Not equal: BC and AD are not parallel.'),
          trap: { v: [1 / mBC, 1 / mAD].filter(function (z) { return isFinite(z) && Math.abs(z - mBC) > 1e-9 && Math.abs(z - mAD) > 1e-9; }), say: 'That is run over rise. The rise (change in ' + Y + ') goes on top.' } },
        mc(R, [['Multiply ' + mAB_ + ' × ' + mBC_ + ': a product of −1 means a right angle'], ['Check whether ' + mAB_ + ' = ' + mBC_, 'Equal slopes mean parallel, not perpendicular.'], ['Add ' + mAB_ + ' + ' + mBC_ + ': a sum of 0 means a right angle', 'Perpendicular slopes multiply to −1; adding tells you nothing.']],
          { kind: 'decide', key: 'pp-right', q: 'How do you check whether the angle at B is a right angle?', hint: 'Perpendicular slopes are negative reciprocals.', why: 'Sides AB and BC meet at B. They are perpendicular when their slopes multiply to −1.' }),
        { kind: 'do', type: 'num', frac: true, lab: mAB_ + ' × ' + mBC_ + ' =', q: mAB_ + ' × ' + mBC_ + ' = ?', ans: [prod], hint: 'Multiply ' + val(sAB[0], sAB[1]) + ' by ' + val(sBC[0], sBC[1]) + '.',
          why: eq(mAB_ + ' × ' + mBC_ + ' = ' + val(sAB[0], sAB[1]) + ' × ' + valP(sBC[0], sBC[1])) + eq(mAB_ + ' × ' + mBC_ + ' = ' + val(pF[0], pF[1])) + (Math.abs(prod + 1) < 1e-12 ? 'A right angle at B.' : 'Not −1: the angle at B is not a right angle.') },
        { kind: 'do', type: 'mc', final: 1, raw: true, q: 'So what kind of quadrilateral is ABCD?', ownq: 'Which name fits quadrilateral ABCD best?', choices: fin.choices, ans: fin.ans, trap: kindTrap,
          hint: 'Count the pairs of parallel sides, then check for a right angle.', why: (par1b && par2b ? 'Both pairs of opposite sides are parallel' + (kind === 0 ? ', and the slopes at B multiply to −1: a rectangle.' : ', but there is no right angle: a parallelogram.') : par1b ? 'Exactly one pair (AB ∥ DC): a trapezoid.' : 'No pair of opposite sides is parallel: none of these.') }
      ],
      verify: function () {
        // recheck with direction vectors (cross product 0 = parallel, dot product 0 = perpendicular), not slopes
        var sd = [0, 1, 2, 3].map(function (i) { var p = Q2[i], q = Q2[(i + 1) % 4]; return [q[0] - p[0], q[1] - p[1]]; });
        var p1 = sd[0][0] * sd[2][1] - sd[0][1] * sd[2][0] === 0, p2 = sd[1][0] * sd[3][1] - sd[1][1] * sd[3][0] === 0, rt = sd[0][0] * sd[1][0] + sd[0][1] * sd[1][1] === 0;
        var k2 = p1 && p2 ? (rt ? 0 : 1) : (p1 || p2) ? 2 : 3;
        return ok && k2 === kind && p1 === par1b && p2 === par2b && (kind !== 2 || p1) && rt === (Math.abs(prod + 1) < 1e-12) && isFinite(mAB + mBC + mDC + mAD);
      }
    };
  }

  // each "why" in one block, so the working lines stay stacked in the solution
  function wrapWhys(g) { return function (level, R) { var p = g(level, R); if (p && p.steps) p.steps.forEach(function (s) { if (s.why) s.why = '<div>' + s.why + '</div>'; }); return p; }; }

  SK[ID] = {
    id: ID, area: 'G', name: 'Parallel and perpendicular slopes', full: 'Slopes of parallel and perpendicular lines',
    manip: manip, gen: wrapWhys(gen),
    hook: {
      q: 'These two lines cross at a right angle. Line 1 has a slope of 2. Guess: what is the slope of line 2?',
      fig: { manip: { lo: -5, hi: 5, a: [[-2, -4], [2, 4]], b: [[-4, 2], [4, -2]], stairs: false, noRead: true } },
      choices: ['2', '−2', fr(1, 2), '−' + fr(1, 2)], ans: 3,
      after: 'It is −' + fr(1, 2) + '. Line 2 falls (negative) and is much less steep: 1 down for every 2 across. Turn a staircase a quarter-turn and its rise and run swap, and one sign changes. That is the rule for <b>perpendicular</b> slopes; <b>parallel</b> slopes are simply equal.'
    },
    notes: [
      { text: '<b>Parallel</b> lines never meet: they have the same steepness. Drag line 2’s handles so it is parallel to line 1 (but not on top of it).',
        manip: { lo: -6, hi: 6, a: [[-4, -3], [-1, -1]], b: [[1, -4], [4, 0]], drag: true },
        blank: { type: 'manip', check: function (s) { return s.rel === 'parallel'; }, ans: 'parallel', fill: function (m) { m.set({ b: [[-4, 1], [-1, 3]] }); }, no: 'Copy line 1’s staircase: 3 across and 2 up. Watch for “Parallel” in the readout.' },
        keep: '<b>Parallel</b> lines have <b>equal slopes</b>: ' + M1 + ' = ' + M2 + '.' },
      { text: 'Line ℓ is ' + Y + ' = 4' + X + ' − 1. A line parallel to ℓ has the same slope.',
        blank: { type: 'type', text: 'Parallel slope = {{0}}', ans: [4], no: 'The slope is the number in front of x: 4.' },
        keep: 'Parallel to ' + Y + ' = 4' + X + ' − 1: slope {{0}}.' },
      { text: 'Kai says ' + Y + ' = 2' + X + ' + 1 and ' + Y + ' = 2' + X + ' − 5 can’t be parallel, because their ' + Y + '-intercepts are different. Is he right?',
        blank: { type: 'choose', choices: ['Yes: parallel lines have the same intercept', 'No: same slope with different intercepts is exactly what parallel means'], ans: 1, no: 'If the intercepts were equal too, they would be the same line. Same slope, different intercept: parallel.' },
        keep: 'Trap: parallel lines have the same slope but <b>different</b> intercepts (the same intercept would be the same line).' },
      { text: '<b>Perpendicular</b> lines meet at a right angle. Press ↻ Turn to turn line 1’s staircase a quarter-turn (or drag line 2) until the right-angle mark appears.',
        manip: { lo: -6, hi: 6, a: [[-3, -2], [0, 0]], b: [[1, -5], [4, -3]], drag: true, turn: true },
        blank: { type: 'manip', check: function (s) { return s.rel === 'perp'; }, ans: 'perpendicular', fill: function (m) { m.set({ turn: true }); }, no: 'Press the ↻ Turn button: rise 2, run 3 becomes rise 3, run −2.' },
        keep: 'A quarter-turn swaps the rise and run and changes one sign: ' + fr(RISE(2), RUN(3)) + ' becomes ' + fr(RISE(3), RUN('−2')) + ' = −' + fr(3, 2) + '.' },
      { text: 'Multiply the two slopes from the turned staircase.',
        blank: { type: 'type', text: fr(2, 3) + ' × (−' + fr(3, 2) + ') = {{0}}', ans: [-1], no: '2/3 × 3/2 = 1, and a positive times a negative is negative.' },
        keep: '<b>Perpendicular</b> slopes multiply to {{0}}: they are <b>negative reciprocals</b>.' },
      { text: 'To find a perpendicular slope, flip the slope and change its sign. Line ℓ is ' + Y + ' = 4' + X + ' + 2.',
        blank: { type: 'type', text: 'Perpendicular slope = {{0}}', ans: [-0.25], no: '4 = 4/1. Flip: 1/4. Change the sign: −1/4.' },
        keep: 'Perpendicular to slope 4: flip ' + fr(4, 1) + ' to ' + fr(1, 4) + ', then change the sign: −' + fr(1, 4) + '.' },
      { text: 'Spot the mistake: Mia says the slope perpendicular to ' + fr(3, 5) + ' is −' + fr(3, 5) + '.',
        blank: { type: 'choose', choices: ['She only changed the sign: it should be −' + fr(5, 3), 'Nothing: she is right', 'She should only flip it: ' + fr(5, 3)], ans: 0, no: 'Check: 3/5 × (−3/5) = −9/25, not −1. Flip AND change the sign.' },
        keep: 'Traps: changing the sign only (−' + fr(3, 5) + ') or flipping only (' + fr(5, 3) + '). Do both: −' + fr(5, 3) + '.' },
      { text: 'A line through (2, 1) is parallel to ' + Y + ' = 3' + X + ' − 4, so ' + Y + ' = 3' + X + ' + ' + B + '. Put in the point: 1 = 3(2) + ' + B + '.',
        blank: { type: 'type', text: 'b = {{0}}', ans: [-5], no: '1 = 6 + b, so b = 1 − 6.' },
        keep: 'Through a point: use the new slope, then substitute the point to find ' + B + '. 1 = 3(2) + ' + B + ' gives ' + B + ' = {{0}}, so ' + Y + ' = 3' + X + ' − 5.' }
    ],
    example: {
      q: 'Write the equation of the line through P(4, 1) that is perpendicular to ' + Y + ' = ' + fr(2, 3) + X + ' − 1.',
      fig: { manip: { a: [[-3, -3], [3, 1]], stairs: true, noRead: true, aName: 'given line', pts: [{ p: [4, 1], t: 'P', away: [5, 0] }] } },
      steps: [
        { type: 'mc', q: 'What is the slope of the given line?', choices: [fr(2, 3), '−1', fr(3, 2)], ans: 0 },
        { type: 'mc', q: 'Perpendicular: what do you do to ' + fr(2, 3) + '?', choices: ['Flip it and change the sign', 'Change the sign only', 'Flip it only'], ans: 0 },
        { type: 'num', q: 'The new slope ' + Mv + ' = ?', ans: [-1.5] },
        { type: 'num', q: 'Substitute P: 1 = −' + fr(3, 2) + ' × 4 + ' + B + '. So ' + B + ' = ?', ans: [7] },
        { type: 'mc', q: 'Which is the equation?', choices: [Y + ' = −' + fr(3, 2) + X + ' + 7', Y + ' = −' + fr(3, 2) + X + ' − 1', Y + ' = ' + fr(3, 2) + X + ' + 7'], ans: 0 }
      ],
      whys: ['In ' + Y + ' = ' + Mv + X + ' + ' + B + ', the slope is the number in front of ' + X + ': ' + fr(2, 3) + '.',
        'Perpendicular slopes are negative reciprocals: flip and change the sign.',
        eq(Mv + ' = −' + fr(3, 2)) + 'Check: ' + fr(2, 3) + ' × (−' + fr(3, 2) + ') = −1 ✓',
        eq('1 = −6 + ' + B) + eq(B + ' = 7') + 'Not −1: the new line has its own intercept.',
        eq(Y + ' = −' + fr(3, 2) + X + ' + 7') + 'Check with P: −' + fr(3, 2) + '(4) + 7 = 1 ✓']
    },
    summaryTitle: 'Slopes of parallel and perpendicular lines'
  };
})();
