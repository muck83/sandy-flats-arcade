/* Rational-function graph explorer for Grade 10 (Graphs of rational functions, g10-rat-graphs; F-IF.7d, F-BF.3).
   Follows curriculum/k10/MANIPULATIVES-RESEARCH.md (Grade 10 Integrated Math, Module A): asymptotes are taught as
   behaviour, from a table, before any line is drawn. One component, linked representations:
     - a "zoom table" (x and y rows) with views: Start (x = 1, 2, 3, 4, 6, 12 or the given xs), Near x = h (three values
       each side of every excluded value, and the excluded value itself, shown as "undefined") and Far out (x = ±100,
       ±1000, ±10000). Each view prints an unfinished covariation sentence ("As x gets closer to 3, y ...").
     - the graph, drawn branch by branch: the curve is never joined across a vertical asymptote, and a cancelled factor
       is drawn as an open circle (a hole), not a line. Asymptotes are dashed lines that can wait until the student has
       zoomed near the gap (asym: 'zoom'), with the labels "x = h: not in domain" and "y = k: end behaviour".
     - sliders for a, h and k of y = a/(x − h) + k, with the equation rewritten live in matching colours (a orange, h red
       like the vertical asymptote, k blue like the horizontal one) and an optional dashed target graph to match.
     - a context strip for inverse variation: a rectangle of fixed area a whose width is a slider; its far corner sits on
       the graph of y = a/x and leaves a dot each time, so the graph is traced out by "width × height stays a".
     - other shapes: 'hole' (a factored fraction: factors that cancel are holes, the rest are vertical asymptotes, colour
       coded in the equation) and 'cross' (y = c·x/(x² + q), a graph that crosses its horizontal asymptote y = 0).
   G23Tools.ratgraph(cfg) -> { node, get(), set(example), lock(), onChange(fn) }
   cfg.f: { type: 'recip', a, h, k } (default a 1, h 0, k 0) | { type: 'hole', c, num: [roots], den: [roots] }
          | { type: 'cross', c, q }    (roots r stand for factors (x − r))
   cfg.sliders: ['a', 'h', 'k'] (recip only); cfg.as, cfg.hs, cfg.ks: the values each slider allows
     (default a: −6..6 without 0, h: −5..5, k: −4..4).  cfg.target: { a, h, k } a dashed graph to match.
   cfg.x, cfg.y: [lo, hi] the window (default −8..8); cfg.xt, cfg.yt: tick steps; cfg.xLabel, cfg.yLabel.
   cfg.graph: false hides the graph (table only).  cfg.curve: false hides the curve (the rect strip traces it instead).
   cfg.asym: 'show' (default) | 'hide' | 'zoom' (dashed asymptote lines appear once a Near view has been opened).
   cfg.asymText: 'short' (x = 3) | 'full' (x = 3: not in domain) | 'none'.  cfg.eq: true shows the live equation.
   cfg.table: false | { xs: [...], views: true (the Start / Near / Far buttons), xy: true (an x·y row), say: true }.
   cfg.rect: { ws: [allowed widths] } the area strip (recip with h = k = 0).  cfg.dots: true plots whole numbers x ≥ 1 only
   (a context such as people or items).  cfg.marks: [[x, y, label]] points to mark.  cfg.still: a picture only.
   cfg.W, cfg.H: drawing size (default 340 x 300).
   get() -> { type, a, h, k, eq, va: [x], ha (number or null), holes: [x], holeY: [y], view, views: [visited view keys
     'start' | 'near:3' | 'far'], near (a Near view was opened), far, nearAt: [x], asymShown, w, ws: [widths visited],
     moves, peeks, log }
   set(example) accepts { a, h, k, view: 'near' | 'far' | 'start' | 'near:3', views: [...], w, ws: [...] }.
   G23Tools.ratgraph.state(cfg, example): the same state, no DOM (for g23/tools/validate.js).
   G23Fig.ratgraph(cfg): the still picture (HTML string).  G23Fig.ztable(cfg): a zoom table alone (cfg.f, cfg.xs or
   cfg.view, cfg.at).  G23RatGraph: helpers (feat, ev, eqText, eqHTML, fmt, num) shared with the module and practice. */
(function () {
  'use strict';
  var MINUS = '−';
  var COL = { curve: '#1F2A37', a: '#C2571A', h: '#B03A2E', k: '#1F6FB2', hole: '#7A3E9D', target: '#98A3B0', grid: '#E6EAEF', axis: '#4A5563', dot: '#2F6F9F', rect: '#F6E3D3' };
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function n1(x) { return Math.round(x * 10) / 10; }
  function uniq(l) { var o = []; l.forEach(function (x) { if (o.indexOf(x) < 0) o.push(x); }); return o; }
  // a number as a student writes it: the minus sign, no trailing zeros
  function num(v) { if (v == null || isNaN(v)) return '?'; var r = Math.round(v * 1e6) / 1e6, s = String(Math.abs(r)); return (r < 0 ? MINUS : '') + s; }
  // a table value: whole numbers far out, four decimal places near the asymptote's value
  function fmt(v) {
    if (v == null || !isFinite(v)) return 'undefined';
    var a = Math.abs(v), s;
    if (a >= 1000) s = String(Math.round(a));
    else if (a >= 10) s = String(Math.round(a * 10) / 10);
    else s = String(+a.toFixed(4));
    return (v < 0 && s !== '0' ? MINUS : '') + s;
  }
  function xm(r) { return r === 0 ? 'x' : r > 0 ? 'x ' + MINUS + ' ' + num(r) : 'x + ' + num(-r); }
  function plusK(k) { return !k ? '' : k > 0 ? ' + ' + num(k) : ' ' + MINUS + ' ' + num(-k); }

  /* ================= the function and its features (pure) ================= */
  function spec(cfg, ex) {
    var f = Object.assign({ type: 'recip' }, cfg.f || {});
    ex = ex || {};
    if (f.type === 'recip') {
      f.a = f.a != null ? +f.a : 1; f.h = f.h != null ? +f.h : 0; f.k = f.k != null ? +f.k : 0;
      var S = cfg.sliders || [];
      if (ex.a != null && S.indexOf('a') >= 0) f.a = clampTo(as(cfg), +ex.a);
      if (ex.h != null && S.indexOf('h') >= 0) f.h = clampTo(hs(cfg), +ex.h);
      if (ex.k != null && S.indexOf('k') >= 0) f.k = clampTo(ks(cfg), +ex.k);
      if (cfg.rect) { f.h = 0; f.k = 0; }
    } else if (f.type === 'hole') { f.c = f.c != null ? +f.c : 1; f.num = (f.num || []).slice(); f.den = (f.den || []).slice(); }
    else if (f.type === 'cross') { f.c = f.c != null ? +f.c : 1; f.q = f.q != null ? +f.q : 1; }
    return f;
  }
  function as(cfg) { return cfg.as || [-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6]; }
  function hs(cfg) { return cfg.hs || [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5]; }
  function ks(cfg) { return cfg.ks || [-4, -3, -2, -1, 0, 1, 2, 3, 4]; }
  function clampTo(list, v) { var best = list[0]; list.forEach(function (x) { if (Math.abs(x - v) < Math.abs(best - v)) best = x; }); return best; }
  function prod(list, x) { return list.reduce(function (p, r) { return p * (x - r); }, 1); }
  // va, ha, holes, domain gaps and the two evaluators: ev (the function as written: undefined at every excluded value)
  // and red (after cancelling: what the graph shows, so a hole has a height)
  function feat(f) {
    if (f.type === 'hole') {
      var top = f.num.slice(), bot = [], holes = [];
      f.den.forEach(function (d) { var i = top.indexOf(d); if (i >= 0) { top.splice(i, 1); holes.push(d); } else bot.push(d); });
      var va = uniq(bot).sort(function (a, b) { return a - b; });
      holes = uniq(holes).filter(function (x) { return va.indexOf(x) < 0; }).sort(function (a, b) { return a - b; });
      var red = function (x) { var d = prod(bot, x); return d === 0 ? NaN : f.c * prod(top, x) / d; };
      var ha = top.length < bot.length ? 0 : top.length === bot.length ? f.c : null;
      return { type: 'hole', va: va, holes: holes, holeY: holes.map(red), ha: ha, excl: uniq(f.den).sort(function (a, b) { return a - b; }), top: top, bot: bot, cancelled: holes,
        ev: function (x) { return f.den.some(function (d) { return Math.abs(x - d) < 1e-12; }) ? NaN : f.c * prod(f.num, x) / prod(f.den, x); }, red: red };
    }
    if (f.type === 'cross') {
      var g = function (x) { return f.c * x / (x * x + f.q); };
      return { type: 'cross', va: [], holes: [], holeY: [], ha: 0, excl: [], ev: g, red: g };
    }
    var h = function (x) { return Math.abs(x - f.h) < 1e-12 ? NaN : f.a / (x - f.h) + f.k; };
    return { type: 'recip', va: [f.h], holes: [], holeY: [], ha: f.k, excl: [f.h], ev: h, red: h,
      yint: f.h !== 0 ? f.a / (0 - f.h) + f.k : null, xint: f.k !== 0 ? f.h - f.a / f.k : null };
  }
  function eqText(f) {
    if (f.type === 'hole') {
      var pre = f.c === 1 ? '' : f.c === -1 ? MINUS : num(f.c), t = f.num.map(function (r) { return '(' + xm(r) + ')'; }).join(''), b = f.den.map(function (r) { return '(' + xm(r) + ')'; }).join('');
      if (!t) t = pre === MINUS ? MINUS + '1' : pre || '1'; else t = pre + t;
      return 'y = ' + t + '/' + b;
    }
    if (f.type === 'cross') return 'y = ' + (f.c === 1 ? '' : num(f.c)) + 'x/(x² + ' + num(f.q) + ')';
    var top = num(f.a), bot = xm(f.h);
    return 'y = ' + top + '/' + (f.h === 0 ? 'x' : '(' + bot + ')') + plusK(f.k);
  }
  // the equation in matching colours, with a stacked fraction
  function frac(t, b) { return '<span class="rg-frac"><span class="rg-ft">' + t + '</span><span class="rg-fb">' + b + '</span></span>'; }
  function eqHTML(f) {
    if (f.type === 'hole') {
      var F = feat(f), used = { t: {}, b: {} };
      // the first copy of a cancelled factor, top and bottom, is purple (a hole); a factor left underneath is red (an asymptote)
      function fac(r, where) {
        var hole = F.holes.indexOf(r) >= 0 && !used[where][r]; if (hole) used[where][r] = 1;
        return '<span class="' + (hole ? 'rg-c-hole' : where === 'b' ? 'rg-c-va' : 'rg-c-top') + '">(' + esc(xm(r)) + ')</span>';
      }
      var pre = f.c === 1 ? '' : f.c === -1 ? MINUS : esc(num(f.c)), top = f.num.map(function (r) { return fac(r, 't'); }).join('');
      top = top ? pre + top : (pre === MINUS ? MINUS + '1' : pre || '1');
      return '<span class="rg-eqv">y = ' + frac(top, f.den.map(function (r) { return fac(r, 'b'); }).join('')) + '</span>';
    }
    if (f.type === 'cross') return '<span class="rg-eqv">y = ' + frac((f.c === 1 ? '' : esc(num(f.c))) + 'x', 'x² + ' + esc(num(f.q))) + '</span>';
    var hh = f.h === 0 ? 'x' : 'x ' + (f.h > 0 ? MINUS + ' ' : '+ ') + '<b class="rg-c-h">' + esc(num(Math.abs(f.h))) + '</b>';
    var kk = f.k === 0 ? '' : (f.k > 0 ? ' + ' : ' ' + MINUS + ' ') + '<b class="rg-c-k">' + esc(num(Math.abs(f.k))) + '</b>';
    return '<span class="rg-eqv">y = ' + frac('<b class="rg-c-a">' + esc(num(f.a)) + '</b>', hh) + kk + '</span>';
  }

  /* ================= the pure model ================= */
  function viewsOf(F) { return ['start'].concat(F.va.concat(F.holes).sort(function (a, b) { return a - b; }).map(function (x) { return 'near:' + x; }), ['far']); }
  function model(cfg, ex) {
    cfg = cfg || {}; ex = ex || {};
    var f = spec(cfg, ex), F = feat(f), keys = viewsOf(F), visited = ['start'], view = 'start', moves = 0;
    function norm(v) { if (v === 'near') return keys[1] && keys[1] !== 'far' ? keys[1] : 'start'; return keys.indexOf(v) >= 0 ? v : 'start'; }
    (ex.views || []).concat(ex.view ? [ex.view] : []).forEach(function (v) { view = norm(v); visited.push(view); });
    ['a', 'h', 'k'].forEach(function (p) { if (ex[p] != null && (cfg.sliders || []).indexOf(p) >= 0) moves++; });
    var ws = [], w = null;
    if (cfg.rect) { var wl = cfg.rect.ws || [1, 2, 3, 4, 6, 12]; w = cfg.rect.w0 != null ? cfg.rect.w0 : wl[0]; ws.push(w); (ex.ws || []).concat(ex.w != null ? [ex.w] : []).forEach(function (v) { w = clampTo(wl, +v); ws.push(w); }); ws = uniq(ws); }
    visited = uniq(visited);
    var nearAt = visited.filter(function (v) { return v.indexOf('near:') === 0; }).map(function (v) { return +v.slice(5); });
    var asymShown = cfg.asym === 'hide' ? false : cfg.asym === 'zoom' ? nearAt.length > 0 : true;
    return { type: f.type, a: f.a, h: f.h, k: f.k, f: f, eq: eqText(f), va: F.va, ha: F.ha, holes: F.holes, holeY: F.holeY, excl: F.excl, yint: F.yint != null ? F.yint : null, xint: F.xint != null ? F.xint : null,
      view: view, views: visited, near: nearAt.length > 0, far: visited.indexOf('far') >= 0, nearAt: nearAt, asymShown: asymShown, w: w, ws: ws, moves: moves, peeks: 0, log: [] };
  }

  /* ================= the zoom table (HTML string) ================= */
  function viewXs(cfg, F, view) {
    if (view === 'far') return [-10000, -1000, -100, 100, 1000, 10000];
    if (view && view.indexOf('near:') === 0) { var c = +view.slice(5); return [c - 0.1, c - 0.01, c - 0.001, c, c + 0.001, c + 0.01, c + 0.1].map(function (x) { return Math.round(x * 1e6) / 1e6; }); }
    return (cfg.table && cfg.table.xs) || cfg.xs || [1, 2, 3, 4, 6, 12];
  }
  function sayFor(view, F) {
    if (view === 'far') return 'As x grows (or falls) far from 0, y …';
    if (view && view.indexOf('near:') === 0) return 'As x gets closer to ' + num(+view.slice(5)) + ', y …';
    return '';
  }
  function tableHTML(cfg, f, view, opt) {
    opt = opt || {};
    var F = feat(f), xs = opt.xs || viewXs(cfg, F, view), hide = opt.hide || [];
    var s = '<table class="rg-table" aria-label="Table of x and y"><tbody><tr><th scope="row">x</th>' + xs.map(function (x) { return '<td>' + esc(fmt(x)) + '</td>'; }).join('') + '</tr>';
    s += '<tr><th scope="row">y</th>' + xs.map(function (x, i) { if (hide.indexOf(i) >= 0) return '<td class="rg-q">?</td>'; var y = F.ev(x); return isFinite(y) ? '<td>' + esc(fmt(y)) + '</td>' : '<td class="rg-undef">undefined</td>'; }).join('') + '</tr>';
    if (opt.xy) s += '<tr class="rg-xy"><th scope="row">x·y</th>' + xs.map(function (x, i) { return hide.indexOf(i) >= 0 ? '<td class="rg-q">?</td>' : '<td>' + esc(fmt(x * F.ev(x))) + '</td>'; }).join('') + '</tr>';
    return s + '</tbody></table>';
  }

  /* ================= the graph (pure SVG string) ================= */
  function nice(range) { var raw = range / 8, p = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10)), m = raw / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p; }
  function svgString(cfg, st, opt) {
    opt = opt || {};
    var W = cfg.W || 340, H = cfg.H || 300, X = cfg.x || [-8, 8], Y = cfg.y || [-8, 8], padL = 30, padR = 12, padT = 12, padB = 26;
    var sx = (W - padL - padR) / (X[1] - X[0]), sy = (H - padT - padB) / (Y[1] - Y[0]);
    function px(x) { return padL + (x - X[0]) * sx; } function py(y) { return padT + (Y[1] - y) * sy; }
    var xt = cfg.xt || (X[1] - X[0] <= 20 ? (X[1] - X[0] <= 12 ? 1 : 2) : nice(X[1] - X[0])), yt = cfg.yt || (Y[1] - Y[0] <= 20 ? (Y[1] - Y[0] <= 12 ? 1 : 2) : nice(Y[1] - Y[0]));
    var gs = X[1] - X[0] <= 20 ? 1 : xt, gy = Y[1] - Y[0] <= 20 ? 1 : yt;
    var f = st.f, F = feat(f), id = 'rgc' + Math.floor(Math.random() * 1e9);
    var s = '<svg class="rg-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(opt.alt || describe(cfg, st, F)) + '">';
    s += '<defs><clipPath id="' + id + '"><rect x="' + padL + '" y="' + padT + '" width="' + (W - padL - padR) + '" height="' + (H - padT - padB) + '"/></clipPath></defs>';
    s += '<rect x="' + padL + '" y="' + padT + '" width="' + (W - padL - padR) + '" height="' + (H - padT - padB) + '" fill="#fff"/>';
    var g;
    for (g = Math.ceil(X[0] / gs) * gs; g <= X[1] + 1e-9; g += gs) s += '<line x1="' + n1(px(g)) + '" y1="' + padT + '" x2="' + n1(px(g)) + '" y2="' + (H - padB) + '" stroke="' + COL.grid + '" stroke-width="1"/>';
    for (g = Math.ceil(Y[0] / gy) * gy; g <= Y[1] + 1e-9; g += gy) s += '<line x1="' + padL + '" y1="' + n1(py(g)) + '" x2="' + (W - padR) + '" y2="' + n1(py(g)) + '" stroke="' + COL.grid + '" stroke-width="1"/>';
    // a Near view tints the strip around the gap: this is where the table is looking
    if (!cfg.still && st.view && st.view.indexOf('near:') === 0) { var c0 = +st.view.slice(5); s += '<rect x="' + n1(px(c0 - 0.5)) + '" y="' + padT + '" width="' + n1(sx) + '" height="' + (H - padT - padB) + '" fill="rgba(176,58,46,.10)" clip-path="url(#' + id + ')"/>'; }
    // axes and numbers
    var ax = X[0] <= 0 && X[1] >= 0 ? px(0) : padL, ay = Y[0] <= 0 && Y[1] >= 0 ? py(0) : H - padB;
    s += '<line x1="' + padL + '" y1="' + n1(ay) + '" x2="' + (W - padR) + '" y2="' + n1(ay) + '" stroke="' + COL.axis + '" stroke-width="1.8"/>';
    s += '<line x1="' + n1(ax) + '" y1="' + padT + '" x2="' + n1(ax) + '" y2="' + (H - padB) + '" stroke="' + COL.axis + '" stroke-width="1.8"/>';
    // axis numbers are painted after the curve, with a white halo, so a curve passing an axis never runs through them
    var nums = '', halo = ' paint-order="stroke" stroke="#fff" stroke-width="3" stroke-linejoin="round"';
    // label boxes (estimated from the character count), so the asymptote labels can keep clear of the axis numbers
    var boxes = [], bx = function (x, y, txt, sz, an) { var w = sz * 0.6 * String(txt).length, l = an === 'end' ? x - w : an === 'middle' ? x - w / 2 : x; return { l: l, r: l + w, t: y - sz * 0.75, b: y + 1 }; };
    var hit = function (b) { return boxes.some(function (c) { return b.l < c.r + 1 && b.r > c.l - 1 && b.t < c.b + 1 && b.b > c.t - 1; }); };
    var xb = [];
    for (g = Math.ceil(X[0] / xt) * xt; g <= X[1] + 1e-9; g += xt) if (Math.abs(g) > 1e-9) { var xy = Math.min(H - 6, ay + 15); xb.push(bx(px(g), xy, num(g), 12, 'middle')); nums += '<text x="' + n1(px(g)) + '" y="' + n1(xy) + '" text-anchor="middle" font-size="12" fill="#56606E"' + halo + '>' + esc(num(g)) + '</text>'; }
    boxes = boxes.concat(xb);
    // a y-axis number just below the x-axis goes down clear of the x-axis numbers (small graphs, near the origin)
    for (g = Math.ceil(Y[0] / yt) * yt; g <= Y[1] + 1e-9; g += yt) if (Math.abs(g) > 1e-9) { var yx = Math.max(12, ax - 5), yy = py(g) + 4, yb = bx(yx, yy, num(g), 12, 'end'), ov = xb.filter(function (c) { return yb.l < c.r + 1 && yb.r > c.l - 1 && yb.t < c.b + 1 && yb.b > c.t - 1; }); if (g < 0 && ov.length) { yy += Math.max.apply(null, ov.map(function (c) { return c.b; })) - yb.t + 2; yb = bx(yx, yy, num(g), 12, 'end'); } boxes.push(yb); nums += '<text x="' + n1(yx) + '" y="' + n1(yy) + '" text-anchor="end" font-size="12" fill="#56606E"' + halo + '>' + esc(num(g)) + '</text>'; }
    if (cfg.badge) boxes.push({ l: padL + 2, r: padL + 20, t: padT + 2, b: padT + 21 });
    if (cfg.xLabel) nums += '<text x="' + (W - padR) + '" y="' + n1(Math.min(H - 4, ay - 6)) + '" text-anchor="end" font-size="13" font-weight="700" fill="#3C4754"' + halo + '>' + esc(cfg.xLabel) + '</text>';
    if (cfg.yLabel) nums += '<text x="' + n1(ax + 6) + '" y="' + (padT + 12) + '" font-size="13" font-weight="700" fill="#3C4754"' + halo + '>' + esc(cfg.yLabel) + '</text>';
    // the context strip: a rectangle of area a from the origin to its corner on the curve
    if (cfg.rect && st.w) {
      var hgt = f.a / st.w;
      s += '<rect x="' + n1(px(0)) + '" y="' + n1(py(hgt)) + '" width="' + n1(st.w * sx) + '" height="' + n1(hgt * sy) + '" fill="' + COL.rect + '" stroke="' + COL.a + '" stroke-width="2.5" clip-path="url(#' + id + ')"/>';
      st.ws.forEach(function (v) { var yy = f.a / v; if (yy <= Y[1]) s += '<circle cx="' + n1(px(v)) + '" cy="' + n1(py(yy)) + '" r="4.5" fill="' + COL.dot + '"/>'; });
      var lx = Math.min(px(st.w / 2), W - 60), ly = Math.max(padT + 14, Math.min(H - padB - 8, py(Math.min(hgt, Y[1]) / 2)));
      s += '<text x="' + n1(lx) + '" y="' + n1(ly) + '" text-anchor="middle" font-size="13" font-weight="800" fill="' + COL.a + '" paint-order="stroke" stroke="#fff" stroke-width="3">' + esc(num(st.w) + ' × ' + fmt(hgt) + ' = ' + num(f.a)) + '</text>';
    }
    // asymptotes (behind the curve)
    var at = cfg.asymText || 'short';
    if (st.asymShown && cfg.graph !== false) {
      F.va.forEach(function (v) { if (v < X[0] || v > X[1]) return; s += '<line x1="' + n1(px(v)) + '" y1="' + padT + '" x2="' + n1(px(v)) + '" y2="' + (H - padB) + '" stroke="' + COL.h + '" stroke-width="2.2" stroke-dasharray="7 5"/>';
        // the label goes right of the line, or left of it near the right edge, or when going right would run it across the
        // y-axis numbers (an asymptote just left of the y-axis)
        // and it moves down a row at a time while it would cover an axis number or the badge
        var lw = 7.2 * (at === 'full' ? 18 : 4 + num(v).length), goL = (px(v) + 5 + lw > W - padR + 2 && px(v) - 5 - lw >= 2) || (px(v) < ax && px(v) + 5 + lw > ax - 30 && px(v) - 5 - lw >= 2);
        if (at !== 'none') {
          var tx = px(v) + (goL ? -5 : 5), an = goL ? 'end' : 'start', vt = 'x = ' + num(v), ty = padT + 14;
          for (var tries = 0; tries < 6 && hit(bx(tx, ty, vt, 13, an)); tries++) ty += 16;
          if (tries === 6) ty = padT + 14;
          boxes.push(bx(tx, ty, vt, 13, an));
          s += '<text x="' + n1(tx) + '" y="' + ty + '" text-anchor="' + an + '" font-size="13" font-weight="800" fill="' + COL.h + '" paint-order="stroke" stroke="#fff" stroke-width="3.5">' + esc(vt) + '</text>' + (at === 'full' ? '<text x="' + n1(tx) + '" y="' + (ty + 14) + '" text-anchor="' + an + '" font-size="11" font-weight="700" fill="' + COL.h + '" paint-order="stroke" stroke="#fff" stroke-width="3">not in domain</text>' : '');
          if (at === 'full') boxes.push(bx(tx, ty + 14, 'not in domain', 11, an));
        } });
      if (F.ha != null && F.ha >= Y[0] && F.ha <= Y[1]) { s += '<line x1="' + padL + '" y1="' + n1(py(F.ha)) + '" x2="' + (W - padR) + '" y2="' + n1(py(F.ha)) + '" stroke="' + COL.k + '" stroke-width="2.2" stroke-dasharray="7 5"/>';
        if (at !== 'none') {
          var yr = F.red(X[1] - (X[1] - X[0]) * 0.03), below = isFinite(yr) && yr > F.ha, hy = py(F.ha) + (below ? 16 : -6); if (hy < padT + 12) hy = py(F.ha) + 16; if (hy > H - padB - 4) hy = py(F.ha) - 6;
          // on the other side of the line when the first choice would cover an axis number (an asymptote near the x-axis)
          var ht = 'y = ' + num(F.ha) + (at === 'full' ? ': end behaviour' : ''), hx = W - padR - 3, alt = hy > py(F.ha) ? py(F.ha) - 6 : py(F.ha) + 16;
          if (hit(bx(hx, hy, ht, 13, 'end')) && !hit(bx(hx, alt, ht, 13, 'end')) && alt >= padT + 12 && alt <= H - padB - 4) hy = alt;
          s += '<text x="' + hx + '" y="' + n1(hy) + '" text-anchor="end" font-size="13" font-weight="800" fill="' + COL.k + '" paint-order="stroke" stroke="#fff" stroke-width="3.5">' + esc(ht) + '</text>';
        } }
    }
    // the target graph to match (dashed, grey)
    if (cfg.target) { var T = spec({ f: { type: 'recip', a: cfg.target.a, h: cfg.target.h, k: cfg.target.k } }, {}); s += branches(feat(T), X, Y, px, py, id, COL.target, 4, '8 6'); }
    // the curve, one branch per interval between excluded values; or whole-number dots for a context
    if (cfg.graph !== false && cfg.curve !== false && !cfg.dots) s += branches(F, X, Y, px, py, id, opt.col || COL.curve, 3.4, '');
    if (cfg.dots) for (var d = cfg.dotStep > 1 ? cfg.dotStep : Math.max(1, Math.ceil(X[0])); d <= X[1]; d += cfg.dotStep || 1) { var yv = F.ev(d); if (isFinite(yv) && yv >= Y[0] && yv <= Y[1]) s += '<circle cx="' + n1(px(d)) + '" cy="' + n1(py(yv)) + '" r="3.2" fill="' + COL.dot + '"/>'; }
    // holes: an open circle where the cancelled factor was
    if (cfg.graph !== false && cfg.curve !== false) F.holes.forEach(function (hx, i) { var hy = F.holeY[i]; if (hx < X[0] || hx > X[1] || !isFinite(hy) || hy < Y[0] || hy > Y[1]) return; s += '<circle cx="' + n1(px(hx)) + '" cy="' + n1(py(hy)) + '" r="6" fill="#fff" stroke="' + COL.hole + '" stroke-width="3"/>'; });
    s += nums;
    (cfg.marks || []).forEach(function (m) { if (m[0] < X[0] || m[0] > X[1] || m[1] < Y[0] || m[1] > Y[1]) return; s += '<circle cx="' + n1(px(m[0])) + '" cy="' + n1(py(m[1])) + '" r="5" fill="' + (m[3] || COL.a) + '"/>' + (m[2] ? '<text x="' + n1(px(m[0]) + (px(m[0]) + 8 + 8 * String(m[2]).length > W - 2 ? -8 : 8)) + '" y="' + n1(py(m[1]) - 7 < padT + 10 ? py(m[1]) + 17 : py(m[1]) - 7) + '"' + (px(m[0]) + 8 + 8 * String(m[2]).length > W - 2 ? ' text-anchor="end"' : '') + ' font-size="13" font-weight="800" fill="' + (m[3] || COL.a) + '" paint-order="stroke" stroke="#fff" stroke-width="3">' + esc(m[2]) + '</text>' : ''); });
    if (cfg.badge) s += '<text x="' + (padL + 6) + '" y="' + (padT + 18) + '" font-size="17" font-weight="900" fill="#254761" paint-order="stroke" stroke="#fff" stroke-width="4">' + esc(cfg.badge) + '</text>';
    return s + '</svg>';
  }
  function branches(F, X, Y, px, py, id, col, w, dash) {
    var cuts = F.va.concat(F.holes).filter(function (v) { return v > X[0] && v < X[1]; }).sort(function (a, b) { return a - b; });
    var ends = [X[0]].concat(cuts, [X[1]]), out = '', span = X[1] - X[0], lo = Y[0] - (Y[1] - Y[0]) * 0.15, hi = Y[1] + (Y[1] - Y[0]) * 0.15;
    for (var i = 0; i < ends.length - 1; i++) {
      var L = ends[i] + (i > 0 ? span * 1e-4 : 0), R = ends[i + 1] - (i < ends.length - 2 ? span * 1e-4 : 0), N = Math.max(60, Math.round(600 * (R - L) / span)), pts = [];
      for (var j = 0; j <= N; j++) {
        // denser near the ends, where a branch climbs steeply towards an asymptote
        var t = j / N, u = 0.5 - 0.5 * Math.cos(Math.PI * t), x = L + (R - L) * u, y = F.red(x);
        if (!isFinite(y)) continue;
        pts.push([px(x), py(Math.max(lo, Math.min(hi, y)))]);
      }
      if (pts.length > 1) out += '<polyline points="' + pts.map(function (p) { return n1(p[0]) + ',' + n1(p[1]); }).join(' ') + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linejoin="round" stroke-linecap="round"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + ' clip-path="url(#' + id + ')"/>';
    }
    return out;
  }
  function describe(cfg, st, F) {
    var t = 'Graph of ' + st.eq + '. ';
    if (st.asymShown && F.va.length) t += 'Vertical asymptote ' + F.va.map(function (v) { return 'x = ' + num(v); }).join(' and ') + '. ';
    if (st.asymShown && F.ha != null) t += 'Horizontal asymptote y = ' + num(F.ha) + '. ';
    if (F.holes.length) t += 'Hole at x = ' + F.holes.map(num).join(' and ') + '. ';
    return t;
  }

  /* ================= the live tool ================= */
  var T = window.G23Tools = window.G23Tools || {};
  function el(tag, a, kids) {
    var e = document.createElement(tag);
    if (a) for (var k in a) { var v = a[k]; if (v == null || v === false) continue; if (k === 'text') e.textContent = v; else if (k === 'html') e.innerHTML = v; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v); }
    (kids || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  T.ratgraph = function (cfg) {
    cfg = Object.assign({}, cfg || {});
    var still = !!cfg.still, locked = still, subs = [], log = [], t0 = Date.now(), ex = { views: [], ws: [] };
    function get() { var st = model(cfg, ex); st.log = log.slice(); return st; }
    var root = el('div', { 'class': 'rg' + (still ? ' rg-still' : ' rg-live') + ((cfg.sliders || []).length || cfg.rect ? ' rg-sl' : ''), role: 'group', 'aria-label': 'Graph of a rational function' });
    var eqBox = cfg.eq ? el('div', { 'class': 'rg-eq', 'aria-live': 'polite' }) : null, draw = el('div', { 'class': 'rg-draw' }), side = el('div', { 'class': 'rg-side' });
    if (cfg.graph === false) draw.hidden = true;
    root.appendChild(el('div', { 'class': 'rg-main' }, [draw, side]));
    if (eqBox) side.appendChild(eqBox);
    var sliders = {}, tbl = null, vbtns = null, sayP = null, wIn = null, wLab = null;
    if (!still) {
      var slBox = (cfg.sliders || []).length ? el('div', { 'class': 'rg-sliders' }) : null; if (slBox) side.appendChild(slBox);
      (cfg.sliders || []).forEach(function (p) {
        var list = p === 'a' ? as(cfg) : p === 'h' ? hs(cfg) : ks(cfg), lab = el('b', { 'class': 'rg-sv rg-c-' + p });
        var inp = el('input', { type: 'range', 'class': 'rg-range rg-r-' + p, min: 0, max: list.length - 1, step: 1, 'aria-label': 'Slider for ' + p });
        inp.addEventListener('input', function () { if (locked) return; ex[p] = list[+inp.value]; logIt({ a: p, v: ex[p] }); changed(); });
        sliders[p] = { inp: inp, lab: lab, list: list };
        slBox.appendChild(el('label', { 'class': 'rg-slider' }, [el('span', { 'class': 'rg-sname rg-c-' + p, text: p }), inp, lab]));
      });
      if (cfg.rect) {
        var wl = cfg.rect.ws || [1, 2, 3, 4, 6, 12]; wLab = el('b', { 'class': 'rg-sv rg-c-a' });
        wIn = el('input', { type: 'range', 'class': 'rg-range', min: 0, max: wl.length - 1, step: 1, 'aria-label': 'Width of the rectangle' });
        wIn.addEventListener('input', function () { if (locked) return; ex.ws.push(wl[+wIn.value]); logIt({ a: 'w', v: wl[+wIn.value] }); changed(); });
        side.appendChild(el('label', { 'class': 'rg-slider' }, [el('span', { 'class': 'rg-sname', text: 'width' }), wIn, wLab]));
      }
      if (cfg.table) {
        tbl = el('div', { 'class': 'rg-tbox' });
        if (cfg.table.views) vbtns = el('div', { 'class': 'rg-views', role: 'group', 'aria-label': 'Table views' });
        sayP = cfg.table.say ? el('p', { 'class': 'rg-say', 'aria-live': 'polite' }) : null;
        side.appendChild(el('div', { 'class': 'rg-tablewrap' }, [vbtns, tbl, sayP]));
      }
    } else if (cfg.table) { tbl = el('div', { 'class': 'rg-tbox' }); side.appendChild(tbl); }
    if (!side.children.length) side.hidden = true;
    function logIt(e) { e.ms = Date.now() - t0; log.push(e); if (log.length > 200) log.shift(); }
    function paint() {
      var st = get();
      draw.innerHTML = svgString(cfg, st);
      if (eqBox) eqBox.innerHTML = eqHTML(st.f);
      Object.keys(sliders).forEach(function (p) { var S = sliders[p], v = st[p]; S.inp.value = S.list.indexOf(v); S.lab.textContent = num(v); S.inp.disabled = locked; });
      if (wIn) { var wl = cfg.rect.ws || [1, 2, 3, 4, 6, 12]; wIn.value = wl.indexOf(st.w); wLab.textContent = num(st.w); wIn.disabled = locked; }
      if (tbl) tbl.innerHTML = tableHTML(cfg, st.f, st.view, { xy: cfg.table && cfg.table.xy });
      if (vbtns) {
        vbtns.innerHTML = '';
        viewsOf(feat(st.f)).forEach(function (v) {
          var name = v === 'start' ? 'Start' : v === 'far' ? 'Far out' : 'Near x = ' + num(+v.slice(5));
          vbtns.appendChild(el('button', { type: 'button', 'class': 'rg-vbtn' + (st.view === v ? ' on' : ''), 'aria-pressed': st.view === v ? 'true' : 'false', disabled: locked ? true : null, text: name, onclick: function () { if (locked) return; ex.views.push(v); logIt({ a: 'view', v: v }); changed(); } }));
        });
      }
      if (sayP) sayP.textContent = sayFor(st.view, feat(st.f));
      root.classList.toggle('rg-locked', locked && !still);
    }
    function changed() { paint(); var st = get(); subs.forEach(function (fn) { fn(st); }); }
    paint();
    return {
      node: root, get: get, onChange: function (fn) { subs.push(fn); },
      set: function (s) { s = s || {}; ex = { views: (s.views || []).slice().concat(s.view ? [s.view] : []), ws: (s.ws || []).slice().concat(s.w != null ? [s.w] : []) }; ['a', 'h', 'k'].forEach(function (p) { if (s[p] != null) ex[p] = s[p]; }); if (!still) logIt({ a: 'set' }); changed(); },
      lock: function () { locked = true; paint(); }
    };
  };
  T.ratgraph.state = model;

  /* ================= still pictures ================= */
  var Fg = window.G23Fig = window.G23Fig || {};
  Fg.ratgraph = function (cfg) {
    cfg = Object.assign({}, cfg || {}, { still: true });
    var st = model(cfg, cfg.ex || {});
    return '<div class="rg rg-still">' + (cfg.eq ? '<div class="rg-eq">' + eqHTML(st.f) + '</div>' : '') + (cfg.graph === false ? '' : '<div class="rg-draw">' + svgString(cfg, st) + '</div>') +
      (cfg.table ? '<div class="rg-tbox">' + tableHTML(cfg, st.f, cfg.table.view || 'start', { xs: cfg.table.xs, hide: cfg.table.hide, xy: cfg.table.xy }) + '</div>' : '') + '</div>';
  };
  Fg.ztable = function (cfg) {
    cfg = cfg || {}; var f = spec(cfg, {});
    return '<div class="rg-tbox rg-tstill">' + (cfg.caption ? '<p class="rg-tcap">' + esc(cfg.caption) + '</p>' : '') + tableHTML(cfg, f, cfg.view || 'start', { xs: cfg.xs, hide: cfg.hide, xy: cfg.xy }) + '</div>';
  };
  window.G23RatGraph = { feat: function (f) { return feat(spec({ f: f }, {})); }, spec: function (f) { return spec({ f: f }, {}); }, eqText: function (f) { return eqText(spec({ f: f }, {})); }, eqHTML: function (f) { return eqHTML(spec({ f: f }, {})); }, fmt: fmt, num: num, xm: xm, plusK: plusK, viewXs: function (f, view) { return viewXs({}, feat(spec({ f: f }, {})), view); } };
})();
