/* Coordinate grid with a linked table and equation (Grade 8 slope and linear equations, 8.EE.5-6, 8.F.3-4).
   G23Tools.cgrid(cfg) -> { node, get(), set(example), lock(), onChange(fn), showNumbers() }
   One grid, three ways to work on it (cfg.mode):
     'line'     sliders for the slope m and the starting value b (and − / + steps). The line, a run-1 slope triangle from
                (0, b), the table (with "+m" between rows) and the equation y = mx + b all change together.
     'triangle' a fixed line (cfg.line { m, b }) and a slope triangle the student slides along the line and resizes
                (buttons, or drag the corner handles). The rise ÷ run readout never changes, because every slope
                triangle on one line is similar (8.EE.6). Corners always sit on grid points.
     'plot'     tap the grid to plot points (cfg.max, default 2). With two points the line through them and the rise/run
                triangle between them are drawn, with the change in y over the change in x.
     'point'    (Grade 5, 5.G.1-2; first quadrant by default, x and y 0..10) plot a point that snaps to grid-line crossings,
                moved with ◀ ▼ ▲ ▶ (or the arrow keys) or by tapping a crossing. The walk is drawn live from the origin:
                along the x-axis first (blue), then up (orange), and the strip writes "(3, 5): along 3, up 5" (with the
                squares counted when sx or sy is 2 or 5). cfg.max (default 1) points; with more, "New point" adds one at
                the origin and tapping a plotted point selects it. readout 'hidden' | 'toggle' hides the numbers;
                walk: false hides the walk; names: ['A', 'B', ...] labels the plotted points instead of their pairs.
   cfg (all modes):
     x: [lo, hi], y: [lo, hi] (default −6..6); sx, sy: units per grid square (default 1; scaled axes are drawn with their
       real numbers, so counting squares gives the wrong answer on purpose when that is the point)
     xLabel, yLabel: axis names with units ("time (min)"); cell: px per square (default fits about 330 px)
     points: [[x, y, label?], ...] fixed points to show; lines: [{ m, b, col, label } | { vx }] extra still lines
     table: { xs: [...], hide: [indexes shown as ?], diffs: true|false, xName, yName } a horizontal x / y table.
       In 'line' mode it follows the sliders; otherwise y comes from cfg.line (or tableYs).
     eq: 'live' | 'hidden' | 'toggle' | false (default 'live' in line mode, false otherwise): the y = mx + b strip.
     readout: 'live' | 'hidden' | 'toggle' (triangle and plot: the rise, run and ratio numbers; each look counts in peeks)
   'line': ms: [allowed slopes] (default −4..4 with halves), m0, b0 (start), bs: [lo, hi] (default the y range), bStep,
     lockM / lockB (hide that slider), target: { m, b } a dashed line to match (optional)
   'triangle': line: { m, b }, x0 (start corner, default the first grid point on the line), run0 (default the smallest run
     that lands on a grid point)
   'plot': line: { m, b } (optional, drawn so points can be put on it), start: [[x, y]...], max
   'point': start: [[x, y]...], max, walk, names
   still: a picture with no controls. Still extras: tris: [{ m, b, x0, run, labels: 'full'|'q'|'none'|'run'|'rise', col }],
     line, ratio: true (print the rise ÷ run under a single triangle), eqText: a caption strip,
     walks: [[x, y, col?, labels?]] the walk from the origin to (x, y) (labels false: no numbers),
     segs: [{ a: [x, y], b: [x, y], label, col }] a horizontal or vertical segment with one hop mark per unit.
   get() -> line:     { mode, m, b, eq, rows: [[x, y]], moves, peeks, log }
            triangle: { mode, m, b, x0, y0, run, rise, ratio, slides, sizes, tried, peeks, log }
            plot:     { mode, pts, n, run, rise, m (null if fewer than 2 points or run 0), vertical, onLine, peeks, log }
            point:    { mode, pts, n, x, y (the active point, null if none), act, moves, peeks, log }
   set(example): { m, b } | { x0, run } | { pts } | { acts: [[action, times]] } (actions m+, m-, b+, b-, left, right,
     bigger, smaller, tap with [x, y]; point mode: left, right, up, down, tap, add, clear). G23Tools.cgrid.state(cfg, example) gives the same state with no DOM (validate.js).
   G23Fig.cgrid(cfg): the still picture as an HTML string. G23Tools.cgrid.fmt / eqText / frac format slopes the same way
   everywhere ("−2/3", "y = ⅔x − 1"). Colours: m (rise, +m in the table, m in the equation) orange-red, run blue,
   b green, so the table, the triangle and the equation read as one thing. */
(function () {
  'use strict';
  var MINUS = '−', EPS = 1e-9;
  var COL = { m: '#B4451F', run: '#2E6DA4', b: '#2E7D4F', line: '#1F2A37', pt: '#1D4E80', grid: '#E3E7EC', axis: '#4A5563' };
  var VULGAR = { '1/2': '½', '1/3': '⅓', '2/3': '⅔', '1/4': '¼', '3/4': '¾', '1/5': '⅕', '2/5': '⅖', '3/5': '⅗', '4/5': '⅘', '1/6': '⅙', '5/6': '⅚', '1/8': '⅛', '3/8': '⅜', '5/8': '⅝', '7/8': '⅞' };

  /* ---------- numbers ---------- */
  function frac(v) { if (v == null || !isFinite(v)) return null; for (var d = 1; d <= 24; d++) { var n = Math.round(v * d); if (Math.abs(n / d - v) < EPS) return { n: n, d: d }; } return null; }
  function near(a, b) { return a != null && b != null && Math.abs(a - b) < 1e-7; }
  // a slope or number as people write it: 2, −3, 2/3, −1/2 (never a long decimal)
  function fmt(v) {
    if (v == null || !isFinite(v)) return 'undefined';
    if (Math.abs(v) < EPS) return '0';
    var f = frac(v), s = !f ? String(Math.round(Math.abs(v) * 100) / 100) : f.d === 1 ? String(Math.abs(f.n)) : Math.abs(f.n) + '/' + f.d;
    return (v < 0 ? MINUS : '') + s;
  }
  function sgn(v) { return v < 0 ? MINUS : '+'; }
  // the m part of y = mx + b: 2x, −x, ⅔x, (5/7)x
  function mx(m) {
    if (Math.abs(m) < EPS) return '';
    var f = frac(Math.abs(m)), s = !f ? String(Math.round(Math.abs(m) * 100) / 100) : f.d === 1 ? (f.n === 1 ? '' : String(f.n)) : (VULGAR[f.n + '/' + f.d] || '(' + f.n + '/' + f.d + ')');
    return (m < 0 ? MINUS : '') + s + 'x';
  }
  function eqText(m, b, o) {
    o = o || {}; var y = o.y || 'y', xs = o.x || 'x', t = mx(m).replace(/x$/, xs);
    if (!t) return y + ' = ' + fmt(b);
    if (Math.abs(b) < EPS) return y + ' = ' + t;
    return y + ' = ' + t + ' ' + sgn(b) + ' ' + fmt(Math.abs(b));
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  // HTML for the strips and the table: fractions (2/3, ⅔x, {{frac}} tokens) stacked by G23Frac (engine.js or
  // practice.js); only text between tags changes. Without G23Frac (a validator) the HTML is unchanged.
  function SH(h) { var Fr = window.G23Frac; if (!Fr || !Fr.auto) return String(h).replace(/\{\{frac:((?:[^{}|]|<[^>]*>)*)\|((?:[^{}]|<[^>]*>)*)\}\}/g, '$1 ÷ $2'); return Fr.html(String(h).split(/(<[^>]*>)/).map(function (p, i) { return i % 2 ? p : Fr.auto(p); }).join('')); }
  // a ratio for a strip: {{frac:top|bottom}} with coloured parts
  function RQ(top, bot, ct, cb) { return '{{frac:' + (ct ? '<b class="' + ct + '">' + top + '</b>' : top) + '|' + (cb ? '<b class="' + cb + '">' + bot + '</b>' : bot) + '}}'; }

  /* ---------- the pure model ---------- */
  function box(cfg) { var dq = cfg.mode === 'point' ? [0, 10] : [-6, 6], x = cfg.x || dq, y = cfg.y || dq; return { xl: +x[0], xh: +x[1], yl: +y[0], yh: +y[1], sx: +cfg.sx || 1, sy: +cfg.sy || 1 }; }
  function onLat(v, s) { return Math.abs(v / s - Math.round(v / s)) < 1e-7; }
  function msOf(cfg) { return cfg.ms ? cfg.ms.slice() : [-4, -3, -2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2, 3, 4]; }
  function bsOf(cfg) { var B = box(cfg); return cfg.bs ? [+cfg.bs[0], +cfg.bs[1]] : [B.yl, B.yh]; }
  function lineOf(cfg) { return cfg.line ? { m: +cfg.line.m, b: +cfg.line.b } : null; }
  // the grid points on the line (triangle corners), and the smallest run that lands on a grid point
  function lattice(cfg) {
    var B = box(cfg), L = lineOf(cfg) || { m: 1, b: 0 }, xs = [], r0 = null, x, r;
    for (x = B.xl; x <= B.xh + EPS; x += B.sx) { var y = L.m * x + L.b; if (onLat(y, B.sy) && y >= B.yl - EPS && y <= B.yh + EPS) xs.push(Math.round(x * 1e6) / 1e6); }
    for (r = B.sx; r <= B.xh - B.xl + EPS; r += B.sx) if (onLat(L.m * r, B.sy)) { r0 = Math.round(r * 1e6) / 1e6; break; }
    return { xs: xs, r0: r0 || B.sx, L: L, B: B };
  }
  function fits(cfg, x0, run) { var Q = lattice(cfg), B = Q.B, y0 = Q.L.m * x0 + Q.L.b, y1 = y0 + Q.L.m * run; return Q.xs.indexOf(x0) >= 0 && x0 + run <= B.xh + EPS && y1 >= B.yl - EPS && y1 <= B.yh + EPS && run > 0; }
  function fresh(cfg) {
    var mode = cfg.mode || 'line', M = { mode: mode, moves: 0, slides: 0, sizes: 0, seen: {} };
    if (mode === 'line') { var ms = msOf(cfg); M.m = cfg.m0 != null ? +cfg.m0 : ms[Math.floor(ms.length / 2)]; M.b = cfg.b0 != null ? +cfg.b0 : 0; }
    else if (mode === 'triangle') {
      var Q = lattice(cfg); M.run = cfg.run0 != null ? +cfg.run0 : Q.r0;
      var mid = (Q.B.xl + Q.B.xh - M.run) / 2, ok = Q.xs.filter(function (x) { return fits(cfg, x, M.run); }).sort(function (p, q) { return Math.abs(p - mid) - Math.abs(q - mid) || p - q; });
      M.x0 = cfg.x0 != null ? +cfg.x0 : ok[0];
      if (M.x0 == null) M.x0 = Q.xs[0];
      M.seen[M.x0 + ':' + M.run] = 1;
    } else M.pts = (cfg.start || []).map(function (p) { return [+p[0], +p[1]]; });
    if (mode === 'point') M.act = M.pts.length - 1;
    return M;
  }
  // point mode (first quadrant): one action on the active point
  function applyPoint(M, cfg, a, arg) {
    var B = box(cfg), max = +cfg.max || 1, P = M.pts;
    function inside(x, y) { return x >= B.xl - EPS && x <= B.xh + EPS && y >= B.yl - EPS && y <= B.yh + EPS; }
    if (a === 'left' || a === 'right' || a === 'up' || a === 'down') {
      if (M.act < 0 || !P[M.act]) { if (P.length >= max) return ''; P.push([Math.max(0, B.xl), Math.max(0, B.yl)]); M.act = P.length - 1; }
      var p = P[M.act], nx = Math.round((p[0] + (a === 'right' ? B.sx : a === 'left' ? -B.sx : 0)) * 1e6) / 1e6, ny = Math.round((p[1] + (a === 'up' ? B.sy : a === 'down' ? -B.sy : 0)) * 1e6) / 1e6;
      if (!inside(nx, ny)) return 'That is the edge of the grid.';
      p[0] = nx; p[1] = ny; M.moves++; return '';
    }
    if (a === 'tap') {
      var px = Math.round(arg[0] / B.sx) * B.sx, py = Math.round(arg[1] / B.sy) * B.sy; px = Math.round(px * 1e6) / 1e6; py = Math.round(py * 1e6) / 1e6;
      if (!inside(px, py)) return '';
      var at = P.findIndex(function (q) { return near(q[0], px) && near(q[1], py); });
      if (at >= 0) { M.act = at; return ''; }
      if (P.length < max) { P.push([px, py]); M.act = P.length - 1; }
      else { if (M.act < 0) M.act = P.length - 1; P[M.act] = [px, py]; }
      M.moves++;
      var off = Math.abs(arg[0] / B.sx - Math.round(arg[0] / B.sx)) > 0.3 || Math.abs(arg[1] / B.sy - Math.round(arg[1] / B.sy)) > 0.3;
      return off ? 'Points sit where two grid lines cross, so it moved to the nearest crossing.' : '';
    }
    if (a === 'add') { if (P.length >= max) return 'All ' + max + ' points are plotted. Tap one to move it.'; P.push([Math.max(0, B.xl), Math.max(0, B.yl)]); M.act = P.length - 1; M.moves++; return ''; }
    if (a === 'select') { if (P[arg]) M.act = arg; return ''; }
    if (a === 'clear') { M.pts = (cfg.start || []).map(function (q) { return [+q[0], +q[1]]; }); M.act = M.pts.length - 1; return ''; }
    return '';
  }
  // one action; returns '' when done or a note saying why not
  function apply(M, cfg, a, arg) {
    if (M.mode === 'point') return applyPoint(M, cfg, a, arg);
    if (M.mode === 'line') {
      if (a === 'm+' || a === 'm-') { var ms = msOf(cfg), i = ms.findIndex(function (v) { return near(v, M.m); }); if (i < 0) i = 0; var j = i + (a === 'm+' ? 1 : -1); if (j < 0 || j >= ms.length) return 'That is as far as this slider goes.'; M.m = ms[j]; M.moves++; return ''; }
      if (a === 'b+' || a === 'b-') { var bs = bsOf(cfg), st = +cfg.bStep || box(cfg).sy, nb = Math.round((M.b + (a === 'b+' ? st : -st)) * 1e6) / 1e6; if (nb < bs[0] - EPS || nb > bs[1] + EPS) return 'That is as far as this slider goes.'; M.b = nb; M.moves++; return ''; }
      return '';
    }
    if (M.mode === 'triangle') {
      var Q = lattice(cfg), k = Q.xs.indexOf(M.x0);
      if (a === 'left' || a === 'right') {
        var d = a === 'right' ? 1 : -1;
        for (var n = k + d; n >= 0 && n < Q.xs.length; n += d) if (fits(cfg, Q.xs[n], M.run)) { M.x0 = Q.xs[n]; M.slides++; M.seen[M.x0 + ':' + M.run] = 1; return ''; }
        return 'The triangle would go off the grid. Try the other way, or make it smaller.';
      }
      if (a === 'bigger' || a === 'smaller') {
        var nr = Math.round((M.run + (a === 'bigger' ? Q.r0 : -Q.r0)) * 1e6) / 1e6;
        if (nr <= EPS) return 'This is the smallest triangle with corners on grid points.';
        if (!fits(cfg, M.x0, nr)) { // slide back to make room
          var alt = Q.xs.filter(function (x) { return fits(cfg, x, nr); }); if (!alt.length) return 'A bigger triangle would not fit on the grid.';
          alt.sort(function (p, q) { return Math.abs(p - M.x0) - Math.abs(q - M.x0); }); M.x0 = alt[0];
        }
        M.run = nr; M.sizes++; M.seen[M.x0 + ':' + M.run] = 1; return '';
      }
      if (a === 'to') { if (!fits(cfg, arg[0], arg[1])) return ''; if (arg[0] !== M.x0) M.slides++; if (arg[1] !== M.run) M.sizes++; M.x0 = arg[0]; M.run = arg[1]; M.seen[M.x0 + ':' + M.run] = 1; return ''; }
      return '';
    }
    if (a === 'tap') {
      var B = box(cfg), px = Math.round(arg[0] / B.sx) * B.sx, py = Math.round(arg[1] / B.sy) * B.sy;
      if (px < B.xl - EPS || px > B.xh + EPS || py < B.yl - EPS || py > B.yh + EPS) return '';
      var at = M.pts.findIndex(function (p) { return near(p[0], px) && near(p[1], py); });
      if (at >= 0) { M.pts.splice(at, 1); return ''; }
      if (M.pts.length >= (+cfg.max || 2)) return 'You have plotted ' + M.pts.length + ' points. Tap a point to remove it.';
      M.pts.push([px, py]); return '';
    }
    if (a === 'clear') { M.pts = []; return ''; }
    return '';
  }
  function snapshot(M, cfg, peeks, log) {
    var base = { mode: M.mode, peeks: peeks || 0, log: (log || []).slice() };
    if (M.mode === 'line') {
      var xs = cfg.table && cfg.table.xs || [];
      return Object.assign(base, { m: M.m, b: M.b, eq: eqText(M.m, M.b), rows: xs.map(function (x) { return [x, Math.round((M.m * x + M.b) * 1e6) / 1e6]; }), moves: M.moves });
    }
    if (M.mode === 'triangle') {
      var L = lineOf(cfg) || { m: 1, b: 0 }, y0 = Math.round((L.m * M.x0 + L.b) * 1e6) / 1e6, rise = Math.round(L.m * M.run * 1e6) / 1e6;
      return Object.assign(base, { m: L.m, b: L.b, x0: M.x0, y0: y0, run: M.run, rise: rise, ratio: rise / M.run, slides: M.slides, sizes: M.sizes, tried: Object.keys(M.seen).length });
    }
    if (M.mode === 'point') {
      var ap = M.pts[M.act] || null;
      return Object.assign(base, { pts: M.pts.map(function (q) { return q.slice(); }), n: M.pts.length, x: ap ? ap[0] : null, y: ap ? ap[1] : null, act: ap ? M.act : -1, moves: M.moves });
    }
    var p = M.pts, run = null, rise = null, m = null, L2 = lineOf(cfg);
    if (p.length >= 2) { run = Math.round((p[1][0] - p[0][0]) * 1e6) / 1e6; rise = Math.round((p[1][1] - p[0][1]) * 1e6) / 1e6; m = Math.abs(run) > EPS ? rise / run : null; }
    return Object.assign(base, { pts: p.map(function (q) { return q.slice(); }), n: p.length, run: run, rise: rise, m: m, vertical: p.length >= 2 && Math.abs(run) < EPS, onLine: L2 ? p.filter(function (q) { return near(L2.m * q[0] + L2.b, q[1]); }).length : null });
  }
  function replay(cfg, ex) {
    var M = fresh(cfg); ex = ex || {};
    (ex.acts || []).forEach(function (x) { var a = Array.isArray(x) ? x[0] : x, n = Array.isArray(x) && typeof x[1] === 'number' ? x[1] : 1, arg = Array.isArray(x) && Array.isArray(x[1]) ? x[1] : null; if (arg) n = 1; for (var i = 0; i < n; i++) apply(M, cfg, a, arg); });
    if (M.mode === 'line') { if (ex.m != null) M.m = +ex.m; if (ex.b != null) M.b = +ex.b; }
    if (M.mode === 'triangle') { if (ex.x0 != null) M.x0 = +ex.x0; if (ex.run != null) M.run = +ex.run; if (ex.x0 != null || ex.run != null) M.seen[M.x0 + ':' + M.run] = 1; if (ex.slides != null) M.slides = ex.slides; if (ex.sizes != null) M.sizes = ex.sizes; }
    if (M.mode === 'plot' && ex.pts) M.pts = ex.pts.map(function (q) { return [+q[0], +q[1]]; });
    if (M.mode === 'point' && ex.pts) { M.pts = ex.pts.map(function (q) { return [+q[0], +q[1]]; }); M.act = ex.act != null ? +ex.act : M.pts.length - 1; }
    return M;
  }
  function state(cfg, ex) { cfg = cfg || {}; return snapshot(replay(cfg, ex), cfg, 0, []); }

  /* ---------- the picture (SVG string) ---------- */
  function geom(cfg) {
    var B = box(cfg), nx = Math.round((B.xh - B.xl) / B.sx), ny = Math.round((B.yh - B.yl) / B.sy);
    var cell = +cfg.cell || Math.max(18, Math.min(34, Math.floor(330 / Math.max(nx, ny))));
    var Lp = cfg.yLabel ? 52 : 34, Bp = cfg.xLabel ? 46 : 26, Tp = 12, Rp = 14;
    return { B: B, nx: nx, ny: ny, cell: cell, L: Lp, Tp: Tp, W: Lp + nx * cell + Rp, H: Tp + ny * cell + Bp,
      X: function (v) { return Lp + (v - B.xl) / B.sx * cell; }, Y: function (v) { return Tp + (B.yh - v) / B.sy * cell; } };
  }
  function every(n) { return n <= 12 ? 1 : n <= 24 ? 2 : 5; }
  function clipLine(G, m, b) {
    var B = G.B, lo = B.xl, hi = B.xh;
    if (Math.abs(m) > EPS) { var xa = (B.yl - b) / m, xb = (B.yh - b) / m; lo = Math.max(lo, Math.min(xa, xb)); hi = Math.min(hi, Math.max(xa, xb)); }
    else if (b < B.yl - EPS || b > B.yh + EPS) return null;
    return lo > hi + EPS ? null : [lo, m * lo + b, hi, m * hi + b];
  }
  function T(x, y, txt, o) { o = o || {}; var fp = fracParts(txt); if (fp) return fracT(x, y, fp, o); return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" text-anchor="' + (o.a || 'middle') + '" font-size="' + (o.s || 14) + '" font-weight="' + (o.w || 800) + '" fill="' + (o.c || COL.line) + '"' + (o.cls ? ' class="' + o.cls + '"' : '') + (o.paint ? ' paint-order="stroke" stroke="#fff" stroke-width="4" stroke-linejoin="round"' : '') + '>' + esc(txt) + '</text>'; }
  /* stacked fractions in picture labels: 'rise +1/2', '−2/3', 'y = ⅔x + 1' are drawn as a numerator, a bar and a
     denominator, centred, with the plain text beside them (widths estimated from the character count). */
  var VBACK = {}; Object.keys(VULGAR).forEach(function (k) { VBACK[VULGAR[k]] = k; });
  function fracParts(txt) {
    var s = String(txt == null ? '' : txt).replace(/[½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞]/g, function (v) { return '(' + VBACK[v] + ')'; }), re = /\((\d+)\/(\d+)\)|(\d+)\/(\d+)/g, out = [], at = 0, m;
    if (!/\d\/\d/.test(s)) return null;
    while ((m = re.exec(s))) { if (m.index > at) out.push(s.slice(at, m.index)); out.push({ n: m[1] || m[3], d: m[2] || m[4] }); at = m.index + m[0].length; }
    if (at < s.length) out.push(s.slice(at));
    return out;
  }
  function fracT(x, y, parts, o) {
    var fs = o.s || 14, fz = Math.round(fs * 0.8 * 10) / 10, cw = 0.6, c = o.c || COL.line, w = 0, out = '', segs = [];
    parts.forEach(function (p) { var pw = typeof p === 'string' ? p.length * fs * cw : Math.max(p.n.length, p.d.length) * fz * cw + fs * 0.3; segs.push({ p: p, w: pw }); w += pw; });
    var cx = o.a === 'end' ? x - w : o.a === 'start' ? x : x - w / 2, po = { s: fs, w: o.w, c: c, cls: o.cls, paint: o.paint, a: 'start' };
    segs.forEach(function (sg) {
      if (typeof sg.p === 'string') { if (sg.p.trim()) out += T(cx, y, sg.p.replace(/^ +| +$/g, function (sp) { return sp.replace(/ /g, ' '); }), po); }
      else {
        var mid = cx + sg.w / 2, bar = y - fs * 0.32;
        out += T(mid, bar - fs * 0.14, sg.p.n, { s: fz, w: o.w, c: c, cls: o.cls, paint: o.paint });
        out += '<line x1="' + (cx + fs * 0.1).toFixed(1) + '" y1="' + bar.toFixed(1) + '" x2="' + (cx + sg.w - fs * 0.1).toFixed(1) + '" y2="' + bar.toFixed(1) + '" stroke="' + c + '" stroke-width="' + Math.max(1.5, fs * 0.09).toFixed(1) + '"/>';
        out += T(mid, bar + fs * 0.14 + fz * 0.74, sg.p.d, { s: fz, w: o.w, c: c, cls: o.cls, paint: o.paint });
      }
      cx += sg.w;
    });
    return out;
  }
  // a slope triangle from (x0, y0): run along, then rise up or down; labels 'full' | 'q' | 'none' | 'run' | 'rise'
  function triSVG(G, t) {
    var X = G.X, Y = G.Y, x0 = t.x0, y0 = t.m * t.x0 + t.b, x1 = x0 + t.run, y1 = y0 + t.m * t.run, rise = Math.round(t.m * t.run * 1e6) / 1e6, lab = t.labels || 'full';
    var rc = t.col || COL.m, uc = t.runCol || COL.run, s = '', up = rise >= 0, k = 9;
    s += '<path d="M' + X(x0) + ' ' + Y(y0) + ' L' + X(x1) + ' ' + Y(y0) + ' L' + X(x1) + ' ' + Y(y1) + ' Z" fill="' + rc + '" fill-opacity=".08" stroke="none"/>';
    if (t.hyp) s += '<line x1="' + X(x0) + '" y1="' + Y(y0) + '" x2="' + X(x1) + '" y2="' + Y(y1) + '" stroke="' + (t.hyp === true ? COL.line : t.hyp) + '" stroke-width="3.5" stroke-linecap="round"/>';
    s += '<line x1="' + X(x0) + '" y1="' + Y(y0) + '" x2="' + X(x1) + '" y2="' + Y(y0) + '" stroke="' + uc + '" stroke-width="4" stroke-linecap="round"/>';
    s += '<line x1="' + X(x1) + '" y1="' + Y(y0) + '" x2="' + X(x1) + '" y2="' + Y(y1) + '" stroke="' + rc + '" stroke-width="4" stroke-linecap="round"/>';
    s += '<path d="M' + (X(x1) - k) + ' ' + Y(y0) + ' v' + (up ? -k : k) + ' h' + k + '" fill="none" stroke="' + COL.axis + '" stroke-width="1.5"/>';
    var runT = lab === 'q' || lab === 'rise' ? 'run ?' : lab === 'none' ? '' : 'run ' + fmt(t.run);
    var riseT = lab === 'q' || lab === 'run' ? 'rise ?' : lab === 'none' ? '' : 'rise ' + (rise > 0 ? '+' : '') + fmt(rise);
    // run below the run line (above it for a falling line), rise right of the rise line; each flips side when it would leave the picture
    var below = up ? Y(y0) + 18 <= G.H - 2 : Y(y0) - 22 < 0;
    // a run lying on (or just above) the x-axis: its label goes below the axis numbers, or above the run when there is no room
    var B0 = G.B, axv = B0.yl <= 0 && B0.yh >= 0 ? 0 : B0.yl, ry = Y(y0) + (below ? 18 : -8);
    if (below && Math.abs(ry - (Y(axv) + 16)) < 14) ry = Y(axv) + 34 <= G.H - 2 ? Y(axv) + 34 : Y(y0) - 8;
    // and above the run when that spot still covers an axis number (G.axisBoxes, set while the axes are drawn)
    var rx = (X(x0) + X(x1)) / 2;
    if (runT && G.axisBoxes && hitsBox(labBox(rx, ry, runT, 'middle'), G.axisBoxes) && !hitsBox(labBox(rx, Y(y0) - 8, runT, 'middle'), G.axisBoxes) && Y(y0) - 22 >= 0) ry = Y(y0) - 8;
    if (runT) s += T(rx, ry, runT, { c: uc, s: 14, paint: true });
    // (and to the left when going right would run across the y-axis numbers, which stand just left of the y-axis)
    var ayv = B0.xl <= 0 && B0.xh >= 0 ? 0 : B0.xl, riseR = X(x1) + 6 + 8.4 * riseT.length <= G.W - 2 && !(X(x1) < X(ayv) && X(x1) + 6 + 8.4 * riseT.length > X(ayv) - 30 && X(x1) - 6 - 8.4 * riseT.length >= 2);
    if (riseT) s += T(X(x1) + (riseR ? 6 : -6), (Y(y0) + Y(y1)) / 2 + 5, riseT, { c: rc, s: 14, a: riseR ? 'start' : 'end', paint: true });
    return s;
  }
  // hop arcs along a horizontal or vertical run from (x0, y0) to (x1, y1), one per grid square
  function hopsSVG(G, x0, y0, x1, y1, col) {
    var B = G.B, s = '', horiz = Math.abs(y1 - y0) < EPS, st = horiz ? B.sx : B.sy, n = Math.round(Math.abs(horiz ? x1 - x0 : y1 - y0) / st), d = (horiz ? x1 - x0 : y1 - y0) >= 0 ? 1 : -1, h = 7;
    for (var k = 0; k < n; k++) {
      if (horiz) { var a = G.X(x0 + d * k * st), b = G.X(x0 + d * (k + 1) * st), yy = G.Y(y0); s += '<path d="M' + a.toFixed(1) + ' ' + yy.toFixed(1) + ' Q' + ((a + b) / 2).toFixed(1) + ' ' + (yy - 2 * h).toFixed(1) + ' ' + b.toFixed(1) + ' ' + yy.toFixed(1) + '" fill="none" stroke="' + col + '" stroke-width="2" stroke-opacity=".7"/>'; }
      else { var c = G.Y(y0 + d * k * st), e = G.Y(y0 + d * (k + 1) * st), xx = G.X(x0); s += '<path d="M' + xx.toFixed(1) + ' ' + c.toFixed(1) + ' Q' + (xx - 2 * h).toFixed(1) + ' ' + ((c + e) / 2).toFixed(1) + ' ' + xx.toFixed(1) + ' ' + e.toFixed(1) + '" fill="none" stroke="' + col + '" stroke-width="2" stroke-opacity=".7"/>'; }
    }
    return s;
  }
  // the walk from the origin to (x, y): along the x-axis first (blue), then up (orange)
  function walkSVG(G, x, y, o) {
    o = o || {}; var B = G.B, X = G.X, Y = G.Y, ox = Math.max(0, B.xl), oy = Math.max(0, B.yl), s = '', cx = o.col || COL.run, cy = o.colY || COL.m, num = o.labels !== false;
    var sqx = Math.round((x - ox) / B.sx), sqy = Math.round((y - oy) / B.sy);
    if (Math.abs(x - ox) > EPS) {
      s += '<line x1="' + X(ox) + '" y1="' + Y(oy) + '" x2="' + X(x) + '" y2="' + Y(oy) + '" stroke="' + cx + '" stroke-width="6" stroke-linecap="round" stroke-opacity=".85"/>';
      s += hopsSVG(G, ox, oy, x, oy, cx);
      s += T((X(ox) + X(x)) / 2, Y(oy) - 19, num ? 'along ' + fmt(x) + (B.sx !== 1 ? ' (' + sqx + ' × ' + fmt(B.sx) + ')' : '') : 'along ?', { c: cx, s: 13, paint: true });
    }
    if (Math.abs(y - oy) > EPS) {
      s += '<line x1="' + X(x) + '" y1="' + Y(oy) + '" x2="' + X(x) + '" y2="' + Y(y) + '" stroke="' + cy + '" stroke-width="6" stroke-linecap="round" stroke-opacity=".85"/>';
      s += hopsSVG(G, x, oy, x, y, cy);
      var right = X(x) < G.W - 90;
      s += T(X(x) + (right ? 20 : -20), (Y(oy) + Y(y)) / 2 + 5, num ? 'up ' + fmt(y) + (B.sy !== 1 ? ' (' + sqy + ' × ' + fmt(B.sy) + ')' : '') : 'up ?', { c: cy, s: 13, a: right ? 'start' : 'end', paint: true });
    }
    s += '<circle cx="' + X(ox) + '" cy="' + Y(oy) + '" r="5" fill="#fff" stroke="' + COL.axis + '" stroke-width="2.5"/>';
    return s;
  }
  // label boxes already placed in a still picture (estimated from the character count), so point labels can avoid them
  function labBox(x, y, txt, a, sz) { var w = (sz || 14) * 0.6 * String(txt).length, l = a === 'end' ? x - w : a === 'middle' ? x - w / 2 : x; return { l: l, r: l + w, t: y - (sz || 14) * 0.8, b: y + 3 }; }
  function hitsBox(b, list, pad) { pad = pad || 2; return list.some(function (c) { return b.l < c.r + pad && b.r > c.l - pad && b.t < c.b + pad && b.b > c.t - pad; }); }
  function segSVG(G, sg, taken) {
    var a = sg.a, b = sg.b, col = sg.col || '#7A3FB0', X = G.X, Y = G.Y, horiz = Math.abs(a[1] - b[1]) < EPS, s = '';
    s += '<line x1="' + X(a[0]) + '" y1="' + Y(a[1]) + '" x2="' + X(b[0]) + '" y2="' + Y(b[1]) + '" stroke="' + col + '" stroke-width="5" stroke-linecap="round" stroke-opacity=".8"/>';
    if (sg.hops !== false) s += hopsSVG(G, a[0], a[1], b[0], b[1], col);
    if (sg.label) {
      // beside a vertical segment: on its right, or on its left when the right runs out of picture
      var vx = X(a[0]) + 20, va = 'start', vy = (Y(a[1]) + Y(b[1])) / 2 + 5;
      if (!horiz && labBox(vx, vy, sg.label, va).r > G.W - 2) { vx = X(a[0]) - 20; va = 'end'; }
      var lx = horiz ? (X(a[0]) + X(b[0])) / 2 : vx, ly = horiz ? Y(a[1]) - 20 : vy, la = horiz ? 'middle' : va;
      if (taken) taken.push(labBox(lx, ly, sg.label, la));
      s += T(lx, ly, sg.label, { c: col, s: 14, a: la, paint: true });
    }
    return s;
  }
  function svg(cfg, st, o) {
    o = o || {}; var G = geom(cfg), B = G.B, X = G.X, Y = G.Y, s = '', i, v;
    var ex = every(G.nx), ey = every(G.ny);
    // grid
    for (i = 0; i <= G.nx; i++) { v = B.xl + i * B.sx; s += '<line x1="' + X(v) + '" y1="' + G.Tp + '" x2="' + X(v) + '" y2="' + Y(B.yl) + '" stroke="' + COL.grid + '" stroke-width="1"/>'; }
    for (i = 0; i <= G.ny; i++) { v = B.yl + i * B.sy; s += '<line x1="' + G.L + '" y1="' + Y(v) + '" x2="' + X(B.xh) + '" y2="' + Y(v) + '" stroke="' + COL.grid + '" stroke-width="1"/>'; }
    // axes at 0 when 0 is on the grid, otherwise along the bottom and left edges
    var ax = B.yl <= 0 && B.yh >= 0 ? 0 : B.yl, ay = B.xl <= 0 && B.xh >= 0 ? 0 : B.xl, axisBoxes = G.axisBoxes = [], tk = ''; // (the axis numbers' boxes: labels drawn later keep clear of them)
    s += '<line x1="' + G.L + '" y1="' + Y(ax) + '" x2="' + X(B.xh) + '" y2="' + Y(ax) + '" stroke="' + COL.axis + '" stroke-width="2"/>';
    s += '<line x1="' + X(ay) + '" y1="' + G.Tp + '" x2="' + X(ay) + '" y2="' + Y(B.yl) + '" stroke="' + COL.axis + '" stroke-width="2"/>';
    for (i = 0; i <= G.nx; i += ex) { v = Math.round((B.xl + i * B.sx) * 1e6) / 1e6; if (v === ay && B.xl < ay) continue; tk += T(X(v), Y(ax) + 16, fmt(v), { s: 12, w: 700, c: '#3B4654', paint: true }); axisBoxes.push(labBox(X(v), Y(ax) + 16, fmt(v), 'middle', 12)); }
    for (i = 0; i <= G.ny; i += ey) { v = Math.round((B.yl + i * B.sy) * 1e6) / 1e6; if (v === ax && (B.yl < ax || (B.xl === 0 && ax === 0))) continue; tk += T(X(ay) - 5, Y(v) + 4, fmt(v), { s: 12, w: 700, c: '#3B4654', a: 'end', paint: true }); axisBoxes.push(labBox(X(ay) - 5, Y(v) + 4, fmt(v), 'end', 12)); }
    if (cfg.xLabel) tk += T((G.L + X(B.xh)) / 2, G.H - 6, cfg.xLabel, { s: 13, w: 800, c: COL.axis });
    if (cfg.yLabel) tk += '<text transform="translate(13 ' + ((G.Tp + Y(B.yl)) / 2) + ') rotate(-90)" text-anchor="middle" font-size="13" font-weight="800" fill="' + COL.axis + '">' + esc(cfg.yLabel) + '</text>';
    // extra still lines, a target, the main line
    (cfg.lines || []).forEach(function (l) {
      if (l.vx != null) { s += '<line x1="' + X(l.vx) + '" y1="' + G.Tp + '" x2="' + X(l.vx) + '" y2="' + Y(B.yl) + '" stroke="' + (l.col || COL.line) + '" stroke-width="3"/>'; if (l.label) s += T(X(l.vx) + 6, G.Tp + 16, l.label, { a: 'start', c: l.col || COL.line, paint: true }); return; }
      var c = clipLine(G, l.m, l.b); if (!c) return;
      s += '<line x1="' + X(c[0]) + '" y1="' + Y(c[1]) + '" x2="' + X(c[2]) + '" y2="' + Y(c[3]) + '" stroke="' + (l.col || COL.line) + '" stroke-width="3"' + (l.dash ? ' stroke-dasharray="7 5"' : '') + '/>';
      if (l.label) { var lx = c[2] - (c[2] - c[0]) * 0.08, ly = l.m * lx + l.b; s += T(X(lx) - 4, Y(ly) - 8, l.label, { a: 'end', c: l.col || COL.line, s: 14, paint: true }); }
    });
    if (cfg.target) { var tc = clipLine(G, cfg.target.m, cfg.target.b); if (tc) s += '<line x1="' + X(tc[0]) + '" y1="' + Y(tc[1]) + '" x2="' + X(tc[2]) + '" y2="' + Y(tc[3]) + '" stroke="#8B95A1" stroke-width="3" stroke-dasharray="8 6"/>'; }
    var main = st && st.mode === 'line' ? { m: st.m, b: st.b } : lineOf(cfg);
    if (main && !(st && st.mode === 'plot' && !cfg.line)) {
      var c2 = clipLine(G, main.m, main.b);
      if (c2) s += '<line x1="' + X(c2[0]) + '" y1="' + Y(c2[1]) + '" x2="' + X(c2[2]) + '" y2="' + Y(c2[3]) + '" stroke="' + COL.line + '" stroke-width="3.5" stroke-linecap="round"/>';
    }
    s += tk;   // axis numbers and names above the lines, so their white halo keeps them readable where a line crosses
    // line mode: the run-1 triangle from (0, b) (or the smallest run on the grid) and the b point
    if (st && st.mode === 'line' && o.helpers !== false) {
      var r1 = 1; for (var r = 1; r <= 12; r++) if (onLat(st.m * r, 1)) { r1 = r; break; }
      var tx = (Math.abs(st.b - B.yl) < EPS && B.xl === 0) || !cfg.lockB ? 1 : 0, ty = st.b + st.m * tx; if (ty + st.m * r1 > B.yh || ty + st.m * r1 < B.yl || tx + r1 > B.xh || tx < B.xl) tx = null;
      if (tx != null) s += triSVG(G, { m: st.m, b: st.b, x0: tx, run: r1, labels: 'full' });
      if (!cfg.lockB && st.b >= B.yl && st.b <= B.yh && B.xl <= 0) s += '<circle cx="' + X(0) + '" cy="' + Y(st.b) + '" r="7" fill="' + COL.b + '" stroke="#fff" stroke-width="2"/>' + T(X(0) + 10, Y(st.b) + (st.m >= 0 ? 20 : -9), 'b = ' + fmt(st.b), { a: 'start', c: COL.b, s: 14, paint: true });
    }
    (cfg.tris || []).forEach(function (t) { s += triSVG(G, Object.assign({ m: (cfg.line || {}).m, b: (cfg.line || {}).b }, t)); });
    // triangle mode
    if (st && st.mode === 'triangle') {
      var shown = o.shown !== false;
      s += triSVG(G, { m: st.m, b: st.b, x0: st.x0, run: st.run, labels: shown ? 'full' : 'none' });
      if (o.handles) {
        s += '<circle class="cg-h" data-h="move" cx="' + X(st.x0) + '" cy="' + Y(st.y0) + '" r="11" fill="#fff" stroke="' + COL.run + '" stroke-width="4"/>';
        s += '<circle class="cg-h" data-h="size" cx="' + X(st.x0 + st.run) + '" cy="' + Y(st.y0 + st.rise) + '" r="11" fill="#fff" stroke="' + COL.m + '" stroke-width="4"/>';
      } else { s += '<circle cx="' + X(st.x0) + '" cy="' + Y(st.y0) + '" r="5" fill="' + COL.pt + '"/><circle cx="' + X(st.x0 + st.run) + '" cy="' + Y(st.y0 + st.rise) + '" r="5" fill="' + COL.pt + '"/>'; }
    }
    // plot mode: the line through the first two points and their rise/run
    if (st && st.mode === 'plot' && st.n >= 2) {
      var p = st.pts, sh = o.shown !== false;
      if (!st.vertical) {
        var mm = st.m, bb = p[0][1] - mm * p[0][0];
        if (!cfg.line) { var c3 = clipLine(G, mm, bb); if (c3) s += '<line x1="' + X(c3[0]) + '" y1="' + Y(c3[1]) + '" x2="' + X(c3[2]) + '" y2="' + Y(c3[3]) + '" stroke="' + COL.line + '" stroke-width="3" stroke-opacity=".75"/>'; }
        var a = p[0][0] <= p[1][0] ? p[0] : p[1], z = a === p[0] ? p[1] : p[0];
        s += triSVG(G, { m: mm, b: a[1] - mm * a[0], x0: a[0], run: z[0] - a[0], labels: sh ? 'full' : 'none' });
      } else s += '<line x1="' + X(p[0][0]) + '" y1="' + G.Tp + '" x2="' + X(p[0][0]) + '" y2="' + Y(B.yl) + '" stroke="' + COL.line + '" stroke-width="3" stroke-opacity=".75"/>';
    }
    // still walks and segments (Grade 5), then point mode: the walk to the active point
    var taken = axisBoxes.slice();  // label boxes so far (axis numbers, segment labels, then point labels)
    (cfg.segs || []).forEach(function (sg) { s += segSVG(G, sg, taken); });
    (cfg.walks || []).forEach(function (w) { s += walkSVG(G, w[0], w[1], { col: w[2] || null, labels: w[3] }); });
    if (st && st.mode === 'point' && st.act >= 0 && cfg.walk !== false && o.walk !== false) s += walkSVG(G, st.x, st.y, { labels: o.shown !== false });
    // points (fixed, then plotted)
    // fixed point labels: up and right of the point when there is room, else the first of up-left, down-right, down-left
    // that stays in the picture and clear of the other labels and points
    var dots = (cfg.points || []).filter(function (q) { return q[4] !== 'text'; }).map(function (q) { return { l: X(q[0]) - 7, r: X(q[0]) + 7, t: Y(q[1]) - 7, b: Y(q[1]) + 7 }; });
    (cfg.points || []).forEach(function (q) { if (q[4] === 'text') { s += T(X(q[0]), Y(q[1]) + 5, q[2], { a: 'start', s: 15, c: q[3] || COL.pt, paint: true }); return; } s += '<circle cx="' + X(q[0]) + '" cy="' + Y(q[1]) + '" r="6.5" fill="' + (q[3] || COL.pt) + '" stroke="#fff" stroke-width="2"/>'; if (q[2]) {
      var px = X(q[0]), py = Y(q[1]), rt = px + 9 + 8.4 * String(q[2]).length > G.W - 2, dn = py - 22 < 0, pick = null;
      var own = function (b) { return !(b.l <= px + 7 && b.r >= px - 7 && b.t <= py + 7 && b.b >= py - 7); };
      [[9, -9, 'start'], [-9, -9, 'end'], [9, 20, 'start'], [-9, 20, 'end']].some(function (c) {
        var bx = labBox(px + c[0], py + c[1], q[2], c[2]); bx.r += 2; // (a little wider: the estimate runs short for bold text)
        if (bx.l < 2 || bx.r > G.W - 2 || bx.t < 2 || bx.b > G.H - 2 || hitsBox(bx, taken) || hitsBox(bx, dots.filter(own))) return false;
        pick = c; taken.push(bx); return true;
      });
      // nowhere clear: the place inside the picture that covers the least of the other labels
      if (!pick) { var least = 1e9; [[9, -9, 'start'], [-9, -9, 'end'], [9, 20, 'start'], [-9, 20, 'end']].forEach(function (c) {
        var bx = labBox(px + c[0], py + c[1], q[2], c[2]); if (bx.l < 2 || bx.r > G.W - 2 || bx.t < 2 || bx.b > G.H - 2) return;
        var ar = taken.reduce(function (t, o) { return t + Math.max(0, Math.min(bx.r, o.r) - Math.max(bx.l, o.l)) * Math.max(0, Math.min(bx.b, o.b) - Math.max(bx.t, o.t)); }, 0);
        if (ar < least) { least = ar; pick = c; } });
        if (!pick) pick = [rt ? -9 : 9, dn ? 20 : -9, rt ? 'end' : 'start']; }
      s += T(px + pick[0], py + pick[1], q[2], { a: pick[2], s: 14, c: q[3] || COL.pt, paint: true }); } });
    if (st && st.mode === 'point') st.pts.forEach(function (q, k) {
      var on = k === st.act, nm = cfg.names && cfg.names[k], lab = nm || (o.shown !== false ? '(' + fmt(q[0]) + ', ' + fmt(q[1]) + ')' : ''), rt = X(q[0]) + 11 + 8.4 * lab.length > G.W - 2;
      if (on && o.handles) s += '<circle cx="' + X(q[0]) + '" cy="' + Y(q[1]) + '" r="13" fill="none" stroke="' + COL.pt + '" stroke-width="2.5" stroke-dasharray="4 3"/>';
      s += '<circle cx="' + X(q[0]) + '" cy="' + Y(q[1]) + '" r="' + (on ? 8.5 : 7) + '" fill="' + (on ? COL.pt : '#5B7FA6') + '" stroke="#fff" stroke-width="2"/>';
      if (lab) s += T(X(q[0]) + (rt ? -11 : 11), Y(q[1]) + (Y(q[1]) - 24 < 0 ? 22 : -11), lab, { a: rt ? 'end' : 'start', s: 14, c: COL.pt, paint: true });
    });
    if (st && st.mode === 'plot') st.pts.forEach(function (q, k) { var pl = '(' + fmt(q[0]) + ', ' + fmt(q[1]) + ')', prt = X(q[0]) + 9 + 7.8 * pl.length > G.W - 2; s += '<circle cx="' + X(q[0]) + '" cy="' + Y(q[1]) + '" r="7.5" fill="' + COL.pt + '" stroke="#fff" stroke-width="2"/>' + T(X(q[0]) + (prt ? -9 : 9), Y(q[1]) + (Y(q[1]) - 23 < 0 ? 21 : -10), pl, { a: prt ? 'end' : 'start', s: 13, c: COL.pt, paint: true }); });
    var alt = o.alt || cfg.alt || 'A coordinate grid' + (main ? ' with a line' : '');
    return '<svg class="cg-svg" viewBox="0 0 ' + G.W + ' ' + G.H + '" role="img" aria-label="' + esc(alt) + '" style="max-width:' + Math.max(G.W, 260) + 'px">' + s + '</svg>';
  }
  // the horizontal table: x row and y row, with +Δ marks between columns
  function tableHTML(cfg, ys, o) {
    var t = cfg.table; if (!t || !t.xs) return ''; o = o || {};
    var xs = t.xs, hide = t.hide || [], h = '<table class="cg-table"><tbody><tr><th>' + esc(t.xName || 'x') + '</th>';
    xs.forEach(function (x) { h += '<td>' + fmt(x) + '</td>'; }); h += '</tr><tr><th>' + esc(t.yName || 'y') + '</th>';
    xs.forEach(function (x, i) { var y = ys[i]; h += '<td class="' + (hide.indexOf(i) >= 0 ? 'cg-q' : '') + '">' + (hide.indexOf(i) >= 0 || y == null ? '?' : fmt(y)) + '</td>'; });
    h += '</tr>';
    if (t.diffs !== false && xs.length > 1) {
      h += '<tr class="cg-diff"><th></th>';
      xs.forEach(function (x, i) {
        if (!i) { h += '<td></td>'; return; }
        var dx = x - xs[i - 1], dy = ys[i] != null && ys[i - 1] != null ? ys[i] - ys[i - 1] : null, hid = hide.indexOf(i) >= 0 || hide.indexOf(i - 1) >= 0 || o.diffs === false;
        h += '<td><span class="cg-dx">' + (dx >= 0 ? '+' : '') + fmt(dx) + '</span>' + (dy == null || hid ? '' : '<span class="cg-dy">' + (dy >= 0 ? '+' : '') + fmt(dy) + '</span>') + '</td>';
      });
      h += '</tr>';
    }
    return h + '</tbody></table>';
  }
  function eqHTML(m, b, shown) {
    if (!shown) return '<span class="cg-eqv">y = ?</span>';
    var t = mx(m), bb = Math.abs(b) < EPS ? '' : ' ' + sgn(b) + ' <b class="cg-bv">' + fmt(Math.abs(b)) + '</b>';
    if (!t) return '<span class="cg-eqv">y = <b class="cg-bv">' + fmt(b) + '</b></span>';
    return SH('<span class="cg-eqv">y = <b class="cg-mv">' + esc(t.slice(0, -1)).replace(/\((\d+)\/(\d+)\)/, '$1/$2') + '</b>x' + bb + '</span>');
  }
  function tableYs(cfg, st) {
    var t = cfg.table; if (!t) return [];
    if (t.ys) return t.ys;
    var L = st && st.mode === 'line' ? { m: st.m, b: st.b } : lineOf(cfg);
    return t.xs.map(function (x) { return L ? Math.round((L.m * x + L.b) * 1e6) / 1e6 : null; });
  }
  function stillHTML(cfg) {
    var st = cfg.mode && cfg.mode !== 'still' ? state(cfg, cfg.example || {}) : null;
    var h = '<div class="cg cg-still">' + svg(cfg, st, { shown: cfg.readout !== 'hidden' });
    if (cfg.table) h += SH(tableHTML(cfg, tableYs(cfg, st), { diffs: cfg.table.showDiffs !== false }));
    if (cfg.ratio && cfg.tris && cfg.tris[0]) { var t0 = cfg.tris[0], L = lineOf(cfg); h += '<div class="cg-strip">' + SH(RQ('rise', 'run') + ' = ' + RQ(fmt(L.m * t0.run), fmt(t0.run)) + ' = <b class="cg-mv">' + fmt(L.m) + '</b>') + '</div>'; }
    if (cfg.eqText) h += '<div class="cg-strip">' + SH(cfg.eqText) + '</div>';
    return h + '</div>';
  }

  var TOOLS = window.G23Tools = window.G23Tools || {};
  var F = window.G23Fig = window.G23Fig || {};
  F.cgrid = function (cfg) { return stillHTML(cfg || {}); };

  function el(tag, a, kids) {
    var e = document.createElement(tag);
    if (a) for (var k in a) { var v = a[k]; if (v == null || v === false) continue; if (k === 'text') e.textContent = v; else if (k === 'html') e.innerHTML = v; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v); }
    (kids || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }

  TOOLS.cgrid = function (cfg) {
    cfg = cfg || {};
    if (cfg.still) { var sn = el('div', { html: stillHTML(cfg) }).firstChild; return { node: sn, get: function () { return state(cfg, {}); }, set: function () { }, lock: function () { }, onChange: function () { } }; }
    var mode = cfg.mode || 'line', M = fresh(cfg), locked = false, subs = [], log = [], t0 = Date.now(), peeks = 0, note = '';
    var readout = cfg.readout === 'hidden' || cfg.readout === 'toggle' ? cfg.readout : 'live', shown = readout === 'live';
    var eqMode = cfg.eq == null ? (mode === 'line' ? 'live' : false) : cfg.eq, eqShown = eqMode === 'live';
    var root = el('div', { 'class': 'cg cg-' + mode, role: 'group', 'aria-label': mode === 'line' ? 'Graph with slope and starting value sliders' : mode === 'triangle' ? 'Line with a slope triangle' : mode === 'point' ? 'Coordinate grid: plot a point with the arrow buttons or arrow keys, or tap a crossing' : 'Coordinate grid for plotting points' });
    var graph = el('div', { 'class': 'cg-graph' }), side = el('div', { 'class': 'cg-side' });
    var table = cfg.table ? el('div', { 'class': 'cg-tablewrap' }) : null, strip = el('div', { 'class': 'cg-strip', 'aria-live': 'polite' });
    var ctr = el('div', { 'class': 'cg-ctrls' }), noteEl = el('div', { 'class': 'cg-note', 'aria-live': 'polite' });
    root.appendChild(graph); [table, strip, ctr, noteEl].forEach(function (n) { if (n) side.appendChild(n); }); root.appendChild(side);
    var B = {}, sliders = {};
    function btn(cls, txt, a, aria) { return el('button', { type: 'button', 'class': 'cg-btn ' + cls, 'aria-label': aria || txt, text: txt, onclick: function () { act(a); } }); }
    if (mode === 'line') {
      [['m', 'Slope m', !cfg.lockM], ['b', 'Start b', !cfg.lockB]].forEach(function (d) {
        if (!d[2]) return;
        var k = d[0], rng = k === 'm' ? { min: 0, max: msOf(cfg).length - 1, step: 1 } : { min: bsOf(cfg)[0], max: bsOf(cfg)[1], step: +cfg.bStep || box(cfg).sy };
        var inp = el('input', { type: 'range', 'class': 'cg-range cg-r' + k, min: rng.min, max: rng.max, step: rng.step, 'aria-label': d[1] });
        inp.addEventListener('input', function () { if (locked) return; if (k === 'm') M.m = msOf(cfg)[+inp.value]; else M.b = +inp.value; M.moves++; note = ''; logAct(k + '=' + inp.value); changed(); });
        var val = el('b', { 'class': 'cg-rv cg-rv' + k });
        sliders[k] = { inp: inp, val: val };
        ctr.appendChild(el('div', { 'class': 'cg-slider cg-s' + k }, [el('span', { 'class': 'cg-slab', text: d[1] }), btn('cg-step', MINUS, k + '-', d[1] + ' down'), inp, btn('cg-step', '+', k + '+', d[1] + ' up'), val]));
      });
    } else if (mode === 'triangle') {
      B.left = btn('cg-mv', '◀ Slide', 'left', 'Slide the triangle left'); B.right = btn('cg-mv', 'Slide ▶', 'right', 'Slide the triangle right');
      B.smaller = btn('cg-sz', 'Smaller', 'smaller', 'Make the triangle smaller'); B.bigger = btn('cg-sz', 'Bigger', 'bigger', 'Make the triangle bigger');
    } else if (mode === 'point') {
      B.left = btn('cg-step cg-arrow', '◀', 'left', 'Move the point left'); B.down = btn('cg-step cg-arrow', '▼', 'down', 'Move the point down');
      B.up = btn('cg-step cg-arrow', '▲', 'up', 'Move the point up'); B.right = btn('cg-step cg-arrow', '▶', 'right', 'Move the point right');
      if ((+cfg.max || 1) > 1) B.add = btn('cg-add', '+ New point', 'add', 'Add a new point at the origin');
      B.clear = btn('cg-clear', '↺ Start again', 'clear', 'Start again');
      root.setAttribute('tabindex', '0');
      root.addEventListener('keydown', function (e) {
        var k = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' }[e.key];
        if (!k || locked || (e.target !== root && e.target.tagName === 'INPUT')) return;
        e.preventDefault(); act(k);
      });
    } else {
      B.clear = btn('cg-clear', '↺ Clear points', 'clear', 'Remove all the points');
    }
    if (readout === 'toggle' || eqMode === 'toggle') B.peek = el('button', { type: 'button', 'class': 'cg-btn cg-peek', text: '👀 Show the numbers', onclick: function () { if (locked) return; var on = !(shown && (eqMode !== 'toggle' || eqShown)); shown = readout === 'toggle' ? on : shown; if (eqMode === 'toggle') eqShown = on; if (on) { peeks++; logAct('peek'); } paint(); } });
    Object.keys(B).forEach(function (k) { ctr.appendChild(B[k]); });

    function logAct(a) { log.push({ a: a, ms: Date.now() - t0 }); if (log.length > 300) log.shift(); }
    function act(a, arg) { if (locked) return; note = apply(M, cfg, a, arg); logAct(a + (arg ? ':' + arg.join(',') : '')); changed(); }
    function get() { return snapshot(M, cfg, peeks, log); }
    function changed() { paint(); var st = get(); subs.forEach(function (f) { f(st); }); }
    function paint() {
      var st = snapshot(M, cfg);
      graph.innerHTML = svg(cfg, st, { handles: (mode === 'triangle' || mode === 'point') && !locked, shown: shown, alt: mode === 'point' ? 'A coordinate grid with ' + (st.n ? st.n + ' plotted point' + (st.n > 1 ? 's' : '') + (shown && st.act >= 0 ? '; the active point is at (' + fmt(st.x) + ', ' + fmt(st.y) + ')' : '') : 'no points yet') : null });
      if (table) table.innerHTML = SH(tableHTML(cfg, tableYs(cfg, st), { diffs: mode !== 'line' || eqShown || shown }));
      var txt = '';
      if (mode === 'point') {
        var Bx = box(cfg), multi = (+cfg.max || 1) > 1, pre = multi && st.act >= 0 ? '<span style="font-size:14px;color:#56606E">Point ' + (st.act + 1) + ' of ' + (+cfg.max) + ':</span> ' : '';
        var sqs = function (v, s) { return s !== 1 ? ' (' + Math.round(v / s) + ' squares of ' + fmt(s) + ')' : ''; };
        txt = st.act < 0 ? 'Use the arrows, or tap where two grid lines cross.'
          : shown ? pre + '(<b class="cg-run">' + fmt(st.x) + '</b>, <b class="cg-rise">' + fmt(st.y) + '</b>) <span style="font-size:15px">along <b class="cg-run">' + fmt(st.x) + '</b>' + sqs(st.x, Bx.sx) + ', up <b class="cg-rise">' + fmt(st.y) + '</b>' + sqs(st.y, Bx.sy) + '</span>'
            : pre + '( ?, ? )';
      }
      else if (mode === 'line') txt = eqMode ? eqHTML(st.m, st.b, eqShown) : '';
      else if (mode === 'triangle') txt = shown ? RQ('rise', 'run') + ' = ' + RQ(fmt(st.rise), fmt(st.run), 'cg-rise', 'cg-run') + ' = <b class="cg-mv">' + fmt(st.ratio) + '</b>' : RQ('rise', 'run') + ' = ?';
      else txt = st.n < 2 ? (st.n ? 'Plot one more point.' : 'Tap the grid to plot a point.') : st.vertical ? 'The run is 0: the line is vertical.' : shown ? RQ('change in y', 'change in x') + ' = ' + RQ(fmt(st.rise), fmt(st.run), 'cg-rise', 'cg-run') + ' = <b class="cg-mv">' + fmt(st.m) + '</b>' : RQ('change in y', 'change in x') + ' = ?';
      strip.innerHTML = SH(txt); strip.hidden = !txt;
      Object.keys(sliders).forEach(function (k) { var s = sliders[k]; s.inp.value = k === 'm' ? Math.max(0, msOf(cfg).findIndex(function (v) { return near(v, M.m); })) : M.b; s.val.innerHTML = SH((k === 'm' ? 'm = ' : 'b = ') + fmt(k === 'm' ? M.m : M.b)); s.inp.disabled = locked; });
      [].forEach.call(ctr.querySelectorAll('button'), function (b) { b.disabled = locked; });
      if (B.peek) B.peek.textContent = (shown && (eqMode !== 'toggle' || eqShown)) ? '🙈 Hide the numbers' : '👀 Show the numbers';
      noteEl.textContent = note; noteEl.hidden = !note;
      ctr.hidden = locked; root.classList.toggle('cg-locked', locked);
    }
    // pointer: drag the triangle's handles, or tap to plot
    var drag = null;
    function gridAt(e) {
      var sv = graph.querySelector('svg'); if (!sv || !sv.getScreenCTM) return null;
      var pt = sv.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; var q = pt.matrixTransform(sv.getScreenCTM().inverse()), G = geom(cfg);
      return [G.B.xl + (q.x - G.L) / G.cell * G.B.sx, G.B.yh - (q.y - G.Tp) / G.cell * G.B.sy];
    }
    graph.addEventListener('pointerdown', function (e) {
      if (locked) return; var g = gridAt(e); if (!g) return;
      if (mode === 'plot' || mode === 'point') { act('tap', [g[0], g[1]]); return; }
      if (mode !== 'triangle') return;
      var h = e.target.getAttribute && e.target.getAttribute('data-h'); if (!h) return;
      drag = { h: h }; try { graph.setPointerCapture(e.pointerId); } catch (x) { } e.preventDefault();
    });
    graph.addEventListener('pointermove', function (e) {
      if (!drag || locked) return; var g = gridAt(e); if (!g) return;
      var Q = lattice(cfg), x0 = M.x0, run = M.run;
      if (drag.h === 'move') { var best = null; Q.xs.forEach(function (x) { if (fits(cfg, x, run) && (best == null || Math.abs(x - g[0]) < Math.abs(best - g[0]))) best = x; }); if (best != null) x0 = best; }
      else { var r = Math.max(Q.r0, Math.round((g[0] - x0) / Q.r0) * Q.r0); while (r > Q.r0 && !fits(cfg, x0, r)) r -= Q.r0; run = Math.round(r * 1e6) / 1e6; }
      if (x0 !== M.x0 || run !== M.run) act('to', [x0, run]);
    });
    function end() { drag = null; }
    graph.addEventListener('pointerup', end); graph.addEventListener('pointercancel', end);
    paint();
    return {
      node: root, get: get, onChange: function (f) { subs.push(f); },
      set: function (ex) { M = replay(cfg, ex || {}); note = ''; logAct('set'); changed(); },
      lock: function () { locked = true; shown = true; if (eqMode) eqShown = true; paint(); },
      showNumbers: function () { shown = true; if (eqMode) eqShown = true; paint(); }
    };
  };
  TOOLS.cgrid.state = state;
  TOOLS.cgrid.fmt = fmt; TOOLS.cgrid.eqText = eqText; TOOLS.cgrid.frac = frac; TOOLS.cgrid.mx = mx;
  TOOLS.cgrid.svg = function (cfg, ex, o) { return svg(cfg, cfg.mode && cfg.mode !== 'still' ? state(cfg, ex || {}) : null, o); };
})();
