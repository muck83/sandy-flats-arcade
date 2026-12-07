/* "Split each part into n": linked fraction models for Grade 4 equivalence and comparison (g4-frac-equiv, 4.NF.1-2).
   Built from curriculum/k10/MANIPULATIVES-RESEARCH.md (Grade 4): one control re-cuts a fraction strip, an area model
   (the original parts as columns, the new cuts as crosswise rows) and a number line together, and the equation under
   them changes with it (2/3 = 2×4 / 3×4 = 8/12). Only valid moves exist: every part is cut into the same number of
   equal pieces, so the shaded amount and the point never move; only their names change.

   G23Tools.fsplit(cfg): { num, den (the fraction at split 1), split (the starting split, default 1; start above 1 and
     go down to join pieces back into bigger parts, as when simplifying 6/8 = 3/4), splits ([1..6]: the allowed values,
     kept to den × split ≤ maxDen, default 24), models (['strip', 'area', 'line'], any subset, drawn in that order),
     readout: 'live' | 'hidden' (hidden: the new name shows ? until the check reveals it; the pictures still change),
     allow: { split }, still: true }
     get() -> { num, den, split, n (num × split), d (den × split), start: { split, n, d }, value, peeks, log }
   Returns { node, get(), set(state), lock(), onChange(fn), showNumbers() }; the log records each change (ms since start).
   G23Tools.fsplit.state(cfg, example) is the pure function set(example) uses; g23/tools/validate.js loads it.
   G23Fig.fsplit(opts): a still picture (HTML string) that never prints a hidden answer.
     opts: { num, den, split, models, width, eq (true: the equation; 'hide': start = ?/?), hideNew (no new name on the
       line), labels ('ends' | 'wholes' | 'none' | 'all' for the line), max (1 | 2: a line from 0 to 2, line model only),
       marks (false: no inner ticks, only 0, 1/2 and 1 as benchmarks), point (false: no point), points ([{ num, den,
       label }] lettered dots, never the value), grid (true: a 10 × 10 grid for hundredths, area model only),
       compare ([{ num, den, label, hide }]: number lines one above another on the same scale, each cut in its own
       denominator, a point on each, labelled with its fraction unless hide), alt }
   No DOM work happens at load time, so the validator can load this file in node. */
(function () {
  'use strict';
  var INK = '#1F2A37', SHADE = '#6C9BC6', PAPER = '#fff', CUT = '#D9822B', PT = '#B3261E', MUTE = '#56606E';
  function f1(x) { return (Math.round(x * 10) / 10).toString(); }
  function el(tag, a, kids) {
    var e = document.createElement(tag);
    if (a) for (var k in a) { var v = a[k]; if (v == null || v === false) continue; if (k === 'text') e.textContent = v; else if (k === 'html') e.innerHTML = v; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v); }
    (kids || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  function watchSize(node, fn) {
    if (window.ResizeObserver) new ResizeObserver(function () { fn(); }).observe(node); else window.addEventListener('resize', fn);
    var tries = 0; (function first() { if (node.isConnected && node.clientWidth) fn(); else if (tries++ < 120) requestAnimationFrame(first); })();
  }
  function frac(n, d, cls) { return '<span class="fr-frac' + (cls ? ' ' + cls : '') + '"><b>' + n + '</b><i>' + d + '</i></span>'; }
  function svgFrac(x, y, n, d, size, col) {
    var s = size || 15;
    return '<g transform="translate(' + f1(x) + ' ' + f1(y) + ')" font-size="' + s + '" font-weight="900" text-anchor="middle" fill="' + (col || INK) + '">' +
      '<text y="' + f1(-s * 0.22) + '">' + n + '</text><line x1="' + f1(-s * 0.6) + '" x2="' + f1(s * 0.6) + '" y1="0" y2="0" stroke="' + (col || INK) + '" stroke-width="2"/>' +
      '<text y="' + f1(s * 0.92) + '">' + d + '</text></g>';
  }

  /* ================= pure state (no DOM) ================= */
  function splitList(cfg) {
    var den = Math.max(1, Math.round(+cfg.den) || 1), maxDen = cfg.maxDen || 24, out = [];
    (cfg.splits || [1, 2, 3, 4, 5, 6]).concat([cfg.split || 1]).forEach(function (k) { k = Math.round(+k); if (k >= 1 && (den * k <= maxDen || k === (cfg.split || 1)) && out.indexOf(k) < 0) out.push(k); });
    return out.sort(function (a, b) { return a - b; });
  }
  function fsplitState(cfg, s) {
    cfg = cfg || {}; s = s || {};
    var num = Math.max(0, Math.round(+cfg.num) || 0), den = Math.max(1, Math.round(+cfg.den) || 1), list = splitList(cfg);
    var start = Math.round(+cfg.split) || 1; if (list.indexOf(start) < 0) start = list[0];
    var sp = s.split != null ? Math.round(+s.split) : start; if (list.indexOf(sp) < 0) sp = start;
    return { num: num, den: den, split: sp, n: num * sp, d: den * sp, start: { split: start, n: num * start, d: den * start }, value: num / den, peeks: 0, log: [] };
  }

  /* ================= drawing (strings, shared by the tool and the still picture) ================= */
  // a strip: den parts (heavy lines), each cut into k pieces (orange lines); the first num parts shaded
  function stripSVG(W, y, o) {
    var pad = 6, w = W - 2 * pad, h = o.h || 46, N = o.den * o.k, out = '', j;
    for (j = 0; j < N; j++) out += '<rect x="' + f1(pad + j * w / N) + '" y="' + y + '" width="' + f1(w / N) + '" height="' + h + '" fill="' + (j < o.num * o.k ? SHADE : PAPER) + '"/>';
    if (o.k > 1) for (j = 1; j < N; j++) if (j % o.k) out += '<line x1="' + f1(pad + j * w / N) + '" x2="' + f1(pad + j * w / N) + '" y1="' + y + '" y2="' + (y + h) + '" stroke="' + CUT + '" stroke-width="2.5" stroke-dasharray="6 3"/>';
    for (j = 1; j < o.den; j++) out += '<line x1="' + f1(pad + j * w / o.den) + '" x2="' + f1(pad + j * w / o.den) + '" y1="' + y + '" y2="' + (y + h) + '" stroke="' + INK + '" stroke-width="3.5"/>';
    out += '<rect x="' + pad + '" y="' + y + '" width="' + f1(w) + '" height="' + h + '" fill="none" stroke="' + INK + '" stroke-width="3.5" rx="2"/>';
    return { s: out, h: h };
  }
  // an area model: den columns (heavy), k crosswise rows (orange); num columns shaded. grid: a 10 × 10 hundredths grid
  function areaSVG(W, y, o) {
    var h = o.h || 128, w = o.grid ? h : Math.min(W - 12, Math.round(h * 2.1)), x0 = (W - w) / 2, out = '', i, j;
    if (o.grid) {
      var c = w / 10, r = h / 10;
      for (i = 0; i < 100; i++) { var col = Math.floor(i / 10), row = i % 10; out += '<rect x="' + f1(x0 + col * c) + '" y="' + f1(y + row * r) + '" width="' + f1(c) + '" height="' + f1(r) + '" fill="' + (i < o.num ? SHADE : PAPER) + '" stroke="#8A97A8" stroke-width="1"/>'; }
      for (j = 1; j < 10; j++) out += '<line x1="' + f1(x0 + j * c) + '" x2="' + f1(x0 + j * c) + '" y1="' + y + '" y2="' + (y + h) + '" stroke="' + INK + '" stroke-width="2"/>';
    } else {
      for (j = 0; j < o.den; j++) out += '<rect x="' + f1(x0 + j * w / o.den) + '" y="' + y + '" width="' + f1(w / o.den) + '" height="' + h + '" fill="' + (j < o.num ? SHADE : PAPER) + '"/>';
      for (i = 1; i < o.k; i++) out += '<line x1="' + f1(x0) + '" x2="' + f1(x0 + w) + '" y1="' + f1(y + i * h / o.k) + '" y2="' + f1(y + i * h / o.k) + '" stroke="' + CUT + '" stroke-width="2.5" stroke-dasharray="6 3"/>';
      for (j = 1; j < o.den; j++) out += '<line x1="' + f1(x0 + j * w / o.den) + '" x2="' + f1(x0 + j * w / o.den) + '" y1="' + y + '" y2="' + (y + h) + '" stroke="' + INK + '" stroke-width="3.5"/>';
    }
    out += '<rect x="' + f1(x0) + '" y="' + y + '" width="' + f1(w) + '" height="' + h + '" fill="none" stroke="' + INK + '" stroke-width="3.5" rx="2"/>';
    return { s: out, h: h };
  }
  // a number line from 0 to max cut into d spaces per whole (heavy ticks every k: the original parts)
  // o: { d, k, max, point: { n, d } | null, above (label over the point: [n, d]), below ([n, d] or '?'), labels, marks, points, tag }
  function lineSVG(W, y, o) {
    var pad = Math.max(26, Math.min(40, W * 0.06)), L = W - 2 * pad, max = o.max || 1, N = max * o.d, out = '', j, X = function (v) { return pad + v / max * L; };
    // room above the line for the label over the point, or for the letters over lettered dots
    var top = o.above || (o.points || []).some(function (p) { return p && p.label; }) ? 44 : 14, Y = y + top, h = top + (o.below || o.labels !== 'none' ? 52 : 22);
    out += '<line x1="' + f1(X(0) - 12) + '" x2="' + f1(X(max) + 12) + '" y1="' + Y + '" y2="' + Y + '" stroke="' + INK + '" stroke-width="3"/>';
    out += '<path d="M' + f1(X(0) - 14) + ' ' + Y + ' l9 -6 v12 Z M' + f1(X(max) + 14) + ' ' + Y + ' l-9 -6 v12 Z" fill="' + INK + '"/>';
    if (o.marks === false) {
      [0, 0.5].concat(max === 2 ? [1, 1.5, 2] : [1]).forEach(function (v) { var t = v % 1 ? 9 : 15; out += '<line x1="' + f1(X(v)) + '" x2="' + f1(X(v)) + '" y1="' + (Y - t) + '" y2="' + (Y + t) + '" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>'; });
    } else for (j = 0; j <= N; j++) {
      var whole = j % o.d === 0, orig = j % (o.k || 1) === 0, t = whole ? 16 : orig ? 12 : 8;
      out += '<line x1="' + f1(X(j / o.d)) + '" x2="' + f1(X(j / o.d)) + '" y1="' + (Y - t) + '" y2="' + (Y + t) + '" stroke="' + (orig || whole ? INK : CUT) + '" stroke-width="' + (whole ? 3.5 : orig ? 3 : 2.5) + '" stroke-linecap="round"/>';
    }
    var lab = o.labels || 'ends';
    if (lab !== 'none') for (j = 0; j <= max; j++) if (lab !== 'ends' || j === 0 || j === max) out += '<text x="' + f1(X(j)) + '" y="' + (Y + 36) + '" text-anchor="middle" font-size="21" font-weight="900" fill="' + INK + '">' + j + '</text>';
    if (o.marks === false && lab !== 'none') out += svgFrac(X(0.5), Y + 28, 1, 2, 14, MUTE);
    if (lab === 'all' && o.marks !== false && L / N >= 26) for (j = 1; j < N; j++) if (j % o.d) out += svgFrac(X(j / o.d), Y + 30, j, o.d, L / N >= 36 ? 14 : 12, MUTE);
    (o.points || []).forEach(function (p) {
      var px = X(p.num / p.den); out += '<circle cx="' + f1(px) + '" cy="' + Y + '" r="9" fill="' + PT + '" stroke="#fff" stroke-width="3"/>';
      if (p.label) out += '<text x="' + f1(px) + '" y="' + (Y - 18) + '" text-anchor="middle" font-size="20" font-weight="900" fill="' + PT + '">' + p.label + '</text>';
    });
    if (o.point) {
      var x = X(o.point.n / o.point.d);
      out += '<circle cx="' + f1(x) + '" cy="' + Y + '" r="10" fill="' + PT + '" stroke="#fff" stroke-width="3"/>';
      if (o.above) out += svgFrac(x, Y - 32, o.above[0], o.above[1], 15, INK);
      if (o.below === '?') out += '<text x="' + f1(x) + '" y="' + (Y + 40) + '" text-anchor="middle" font-size="24" font-weight="900" fill="' + PT + '">?</text>';
      else if (o.below) out += '<rect x="' + f1(x - 21) + '" y="' + (Y + 13) + '" width="42" height="42" rx="9" fill="#fff" stroke="' + PT + '" stroke-width="2"/>' + svgFrac(x, Y + 31, o.below[0], o.below[1], 16, PT);
    }
    return { s: out, h: h };
  }
  // the models stacked, as one SVG: { W, num, den, k, models, shown (new name visible), start ([n, d] the starting name), ...line options }
  function modelsSVG(o) {
    var W = o.W, y = 4, out = '', gap = o.compact ? 10 : 14, models = o.models || ['strip', 'area', 'line'];
    models.forEach(function (m, i) {
      if (i) y += gap;
      var r;
      if (m === 'strip') r = stripSVG(W, y, { den: o.den, k: o.k, num: o.num, h: o.compact ? 40 : 46 });
      else if (m === 'area') r = areaSVG(W, y, { den: o.den, k: o.k, num: o.num, grid: o.grid, h: o.grid ? 180 : o.compact ? 104 : 128 });
      else {
        var show = o.point !== false, nn = o.num * o.k, dd = o.den * o.k;
        r = lineSVG(W, y, { d: dd, k: o.k, max: o.max || 1, marks: o.marks, labels: o.labels, points: o.points,
          point: show ? { n: nn, d: dd } : null, above: show && o.start && (o.start[1] !== dd) ? o.start : null, below: show && !o.hideNew ? (o.shown ? [nn, dd] : '?') : null });
      }
      out += r.s; y += r.h;
    });
    return '<svg class="fs-svg" viewBox="0 0 ' + f1(W) + ' ' + f1(y + 4) + '" width="100%" style="max-width:' + f1(W) + 'px" aria-hidden="true">' + out + '</svg>';
  }
  // several lines on one scale, each cut into its own denominator, a point on each
  function compareSVG(W, list, o) {
    var y = 4, out = '', pad = Math.max(26, Math.min(40, W * 0.06));
    list.forEach(function (f, i) {
      if (i) y += 4;
      var r = lineSVG(W, y, { d: f.den, k: 1, max: o.max || 1, labels: i === list.length - 1 ? (o.labels || 'ends') : 'none', marks: o.marks, point: { n: f.num, d: f.den }, above: f.hide ? null : [f.num, f.den] });
      out += r.s; if (f.label) out += '<text x="' + f1(W - 4) + '" y="' + (y + 22) + '" text-anchor="end" font-size="17" font-weight="900" fill="' + MUTE + '">' + f.label + '</text>';
      y += r.h;
    });
    // dashed guides down from 0 and 1: the same whole on every line
    var X = function (v) { return pad + v / (o.max || 1) * (W - 2 * pad); };
    [0, o.max || 1].forEach(function (v) { out += '<line x1="' + f1(X(v)) + '" x2="' + f1(X(v)) + '" y1="20" y2="' + f1(y - 40) + '" stroke="#9AA6B5" stroke-width="1.5" stroke-dasharray="3 4"/>'; });
    return '<svg class="fs-svg" viewBox="0 0 ' + f1(W) + ' ' + f1(y + 4) + '" width="100%" style="max-width:' + f1(W) + 'px" aria-hidden="true">' + out + '</svg>';
  }
  // the equation: start = (n op k)/(d op k) = now; hidden: start = ?/?
  function eqHTML(st, shown) {
    var s = st.start, sn = s.n, sd = s.d, n = st.n, d = st.d;
    if (!shown) return frac(sn, sd) + '<span class="fs-op">=</span>' + frac('?', '?', 'fs-q');
    if (st.split === s.split) return frac(sn, sd);
    var up = st.split > s.split, m = up ? st.split / s.split : s.split / st.split, mid = '';
    if (m % 1 === 0) { var sg = up ? '×' : '÷'; mid = '<span class="fs-op">=</span>' + frac(sn + '<em>' + sg + m + '</em>', sd + '<em>' + sg + m + '</em>', 'fs-mid'); }
    return frac(sn, sd) + mid + '<span class="fs-op">=</span>' + frac(n, d, 'fs-new');
  }

  var FIG = function (opts) {
    opts = opts || {};
    var W = opts.width || 520;
    if (opts.compare) {
      var a1 = opts.alt || 'Number lines from 0 to ' + (opts.max || 1) + ', one above another, each with a point';
      return '<div class="fs-fig" role="img" aria-label="' + a1 + '">' + compareSVG(W, opts.compare, opts) + '</div>';
    }
    var st = fsplitState(opts, {}), models = opts.models || ['strip', 'line'];
    var alt = opts.alt || (models.indexOf('line') >= 0 && models.length === 1 ? 'A number line from 0 to ' + (opts.max || 1) : 'A fraction model') + (st.split > 1 ? ', each part split into ' + st.split : '');
    var svg = modelsSVG({ W: W, num: st.num, den: st.den, k: st.split, models: models, shown: !opts.hideNew, hideNew: !!opts.hideNew, start: null, max: opts.max, marks: opts.marks, labels: opts.labels, point: opts.point, points: opts.points, grid: opts.grid, compact: opts.compact });
    // the still equation starts from the unsplit fraction (split 1)
    var est = fsplitState(Object.assign({}, opts, { split: 1, splits: [1, st.split] }), { split: st.split });
    var eq = opts.eq ? '<div class="fs-eq">' + (opts.eq === 'hide' ? frac(est.start.n, est.start.d) + '<span class="fs-op">=</span>' + frac('?', '?', 'fs-q') : eqHTML(est, true)) + '</div>' : '';
    return '<div class="fs-fig" role="img" aria-label="' + alt + '">' + svg + eq + '</div>';
  };
  function mergeFig() { var F = window.G23Fig = window.G23Fig || {}; F.fsplit = FIG; }
  mergeFig();

  /* ================= the tool ================= */
  var T = window.G23Tools = window.G23Tools || {};
  T.fsplit = function (cfg) {
    cfg = cfg || {};
    var list = splitList(cfg), st0 = fsplitState(cfg, {}), k = st0.split, log = [], t0 = Date.now(), subs = [], locked = !!cfg.still, peeks = 0;
    var allow = { split: true }; if (cfg.allow) for (var q in cfg.allow) allow[q] = cfg.allow[q];
    var shown = (cfg.readout || 'live') === 'live', models = cfg.models || ['strip', 'area', 'line'];
    function get() { var s = fsplitState(cfg, { split: k }); s.peeks = peeks; s.log = log.slice(); return s; }
    if (cfg.still) {
      var node0 = el('div', { 'class': 'g23fs still', html: FIG(Object.assign({}, cfg, { models: models, eq: cfg.eq })) });
      return { node: node0, get: get, onChange: function (f) { subs.push(f); }, lock: function () { }, set: function () { }, showNumbers: function () { } };
    }
    function emit() { subs.forEach(function (f) { f(get()); }); }
    var root = el('div', { 'class': 'g23fs', role: 'group', 'aria-label': 'Split each part: a fraction strip, an area model and a number line that change together' });
    var stage = el('div', { 'class': 'fs-stage' }), eq = el('div', { 'class': 'fs-eq', 'aria-hidden': 'true' });
    var nBox = el('b', { 'class': 'fs-n' });
    var minus = el('button', { type: 'button', 'class': 'frx-btn minus fs-btn', 'aria-label': 'Fewer pieces in each part', onclick: function () { step(-1); } }, ['−']);
    var plus = el('button', { type: 'button', 'class': 'frx-btn plus fs-btn', 'aria-label': 'More pieces in each part', onclick: function () { step(1); } }, ['+']);
    var range = el('input', { type: 'range', 'class': 'fs-range', min: '0', max: String(list.length - 1), step: '1', value: String(list.indexOf(k)), 'aria-label': 'Split each part into this many pieces' });
    range.addEventListener('input', function () { go(list[+range.value], 'slide'); });
    var lab = el('span', { 'class': 'fs-lab' });
    var ctrl = el('div', { 'class': 'fs-ctrl' }, [lab, el('div', { 'class': 'fs-pm' }, [minus, nBox, plus]), range]);
    var live = el('div', { 'class': 'sr-only', 'aria-live': 'polite' });
    root.appendChild(stage); root.appendChild(eq); root.appendChild(ctrl); root.appendChild(live);
    var W = 600;
    function paint(quiet) {
      W = stage.clientWidth || W;
      var s = get();
      stage.innerHTML = modelsSVG({ W: Math.max(240, W), num: s.num, den: s.den, k: k, models: models, shown: shown, start: [s.start.n, s.start.d], compact: W < 480 || models.length > 2 });
      eq.innerHTML = eqHTML(s, shown);
      nBox.textContent = String(k);
      lab.innerHTML = k === 1 ? 'Each part is <b>whole</b>' : 'Each part split into <b>' + k + '</b>';
      minus.disabled = locked || !allow.split || list.indexOf(k) <= 0; plus.disabled = locked || !allow.split || list.indexOf(k) >= list.length - 1;
      range.disabled = locked || !allow.split; range.value = String(list.indexOf(k));
      ctrl.hidden = allow.split === false;
      root.classList.toggle('locked', locked);
      if (!quiet) live.textContent = (k === 1 ? 'Parts not split. ' : 'Each part split into ' + k + '. ') + (shown ? s.n + ' out of ' + s.d + ' pieces shaded: ' + s.num + ' over ' + s.den + ' equals ' + s.n + ' over ' + s.d + '.' : s.d + ' pieces in all.');
    }
    function go(to, by) { if (locked || !allow.split || to === k || list.indexOf(to) < 0) return; var from = k; k = to; log.push({ a: 'split', from: from, to: to, by: by, ms: Date.now() - t0 }); if (log.length > 200) log.shift(); paint(); emit(); }
    function step(d) { var i = list.indexOf(k) + d; if (i >= 0 && i < list.length) go(list[i], 'button'); }
    paint(true);
    var lastW = 0;
    watchSize(stage, function () { var w = stage.clientWidth; if (w && Math.abs(w - lastW) > 1) { lastW = w; paint(true); } });
    return {
      node: root, get: get, onChange: function (f) { subs.push(f); },
      set: function (s) { var ns = fsplitState(cfg, s || {}); k = ns.split; root.classList.add('shown-me'); paint(); emit(); },
      lock: function () { locked = true; paint(true); },
      showNumbers: function () { shown = true; paint(true); }
    };
  };
  T.fsplit.state = fsplitState;
})();
