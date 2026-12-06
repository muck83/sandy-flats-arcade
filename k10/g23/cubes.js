/* Unit-cube box builder (Grade 5 volume, 5.MD.3-5). Follows "Grade 5: Volume" in curriculum/k10/MANIPULATIVES-RESEARCH.md:
   build with cubes, see the box as layers, then the formula. Drawn in the same oblique projection as G23Fig.solid
   (g23/shapes.js): the front face is true, the depth goes up and to the right, back edges are dashed.
   G23Tools.cubes(cfg) -> { node, get(), set(example), lock(), onChange(fn), showNumbers() }
   The student sets the length, width and height with − / + steppers (a dashed outline shows the empty box), then fills
   it with unit cubes: "+ row" lays one row along the length, "+ layer" finishes the layer or adds a whole one, with a short
   drop animation. Cubes only go in rows, layer by layer from the bottom, so there are never gaps or overlaps (a
   constrained action). "Show hidden cubes" makes the cubes see-through, so the cubes behind and inside show; "Explode
   layers" pulls the layers apart, each one labelled. Every change rewrites the strip: the layer count, the base
   (1 layer = 4 × 3 = 12 cubes) and, when the box is full, V = 4 × 3 × 2 = 24 cubic units.
   cfg: { l, w, h: the box at the start (default 3 × 2 × 2); start: { n } | { layers, rows } | { full: true }
          dims: ['l', 'w', 'h'] which steppers to show (default all three; [] or fixed: true for none)
          max: { l, w, h } (default 8, 6, 6)
          fill: 'layer' (default: + layer and − layer) | 'row' (also + row) | 'auto' (the box is always full: steppers
                only, to explore how the volume changes) | false (no fill buttons)
          toggles: false hides the two view buttons; hidden, exploded: the view at the start
          total: 'live' (default) | 'hide' (the volume reads ?, so the student works it out) | 'toggle' (a button shows
                 it; each look counts in peeks)
          unit: '' (cubic units) | 'cm' | 'm' (cm³, m³); labels: true writes the edge lengths on the box
          strip: false hides the strip; still: a picture, no controls }
   get() -> { l, w, h, n (cubes in), base (l × w), volume (l × w × h), layers (full layers), rows (rows in the layer being
              filled), extra, full, empty, hidden, exploded, peeks, log }
   set(example): { l, w, h } (changing the base keeps the whole layers that still fit), then { full } | { layers, rows } |
     { n }, and { hidden, exploded }.
   G23Tools.cubes.state(cfg, example) is the state get() reports after set(example), with no DOM (g23/tools/validate.js).
   G23Fig.cubes(cfg): the still picture as an HTML string. cfg: l, w, h, and n | layers | rows (default a full box), hidden,
     exploded, labels (true, or { l, w, h } texts such as '?'), unit, markLayer (k or [k]: those layers drawn orange),
     strip (true: the computed strip; or a string), total: 'hide', solid (a plain box with no cubes, for numbers too big to
     draw as cubes; drawn in proportion, capped, with "not to scale" when capped), grid (with solid: a unit grid on the
     three faces you can see, the picture of counting only faces), boxes: [{ l, w, h, at: [x, y, z], c: 'a'|'b' }] (two
     boxes joined; split: false draws both in one colour), edges: [{ a: [x, y, z], b: [x, y, z], txt, pos:
     'below'|'above'|'left'|'right'|'depth' }] (lengths written along any edges), ghost: [{ l, w, h, at }] (a red dashed
     box: the part counted twice), caption, px (max width).
   Keyboard: every control is a button (Tab, Enter or Space); inside the tool, + / − add or remove a layer and R adds a row.
   log entries: { a: 'dim'|'row'|'layer'|'unlayer'|'empty'|'hidden'|'explode'|'peek'|'set', k, v, ms }. */
(function () {
  'use strict';
  var X = '×', R = 0.42, S = 30, D = S * R;
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function fmt(n) { n = Math.round(n); var s = String(Math.abs(n)); if (s.length > 3) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, ','); return (n < 0 ? '−' : '') + s; }
  function int(v, d) { v = Math.round(+v); return isFinite(v) ? v : d; }

  /* ================= the pure model ================= */
  var DEF = { l: 3, w: 2, h: 2 }, MAX = { l: 8, w: 6, h: 6 };
  function maxOf(cfg) { var m = cfg.max || {}; return { l: m.l || Math.max(MAX.l, cfg.l || 0), w: m.w || Math.max(MAX.w, cfg.w || 0), h: m.h || Math.max(MAX.h, cfg.h || 0) }; }
  function clampD(cfg, k, v) { return Math.max(1, Math.min(maxOf(cfg)[k], int(v, DEF[k]))); }
  function fillMode(cfg) { var f = cfg.fill; return f === 'row' || f === 'auto' || f === false ? f : 'layer'; }
  function vol(M) { return M.l * M.w * M.h; }
  function fresh(cfg) {
    var M = { l: clampD(cfg, 'l', cfg.l != null ? cfg.l : DEF.l), w: clampD(cfg, 'w', cfg.w != null ? cfg.w : DEF.w), h: clampD(cfg, 'h', cfg.h != null ? cfg.h : DEF.h), n: 0, hidden: !!cfg.hidden, exploded: !!cfg.exploded };
    apply(M, cfg, cfg.start || {});
    if (fillMode(cfg) === 'auto') M.n = vol(M);
    return M;
  }
  function apply(M, cfg, ex) {
    if (!ex) return;
    var keep = Math.floor(M.n / (M.l * M.w)), changed = false;
    ['l', 'w', 'h'].forEach(function (k) { if (ex[k] != null) { var v = clampD(cfg, k, ex[k]); if (v !== M[k]) changed = true; M[k] = v; } });
    if (changed) M.n = Math.min(keep, M.h) * M.l * M.w;
    if (ex.full) M.n = vol(M);
    else if (ex.layers != null || ex.rows != null) M.n = Math.min(vol(M), Math.max(0, int(ex.layers || 0, 0)) * M.l * M.w + Math.max(0, int(ex.rows || 0, 0)) * M.l);
    else if (ex.n != null) M.n = Math.max(0, Math.min(vol(M), int(ex.n, 0)));
    if (ex.hidden != null) M.hidden = !!ex.hidden;
    if (ex.exploded != null) M.exploded = !!ex.exploded;
    if (fillMode(cfg) === 'auto') M.n = vol(M);
  }
  function snap(M, peeks, log) {
    var B = M.l * M.w, V = B * M.h, layers = Math.floor(M.n / B), rest = M.n - layers * B, rows = Math.floor(rest / M.l);
    return { l: M.l, w: M.w, h: M.h, n: M.n, base: B, volume: V, layers: layers, rows: rows, extra: rest - rows * M.l, full: M.n === V, empty: M.n === 0,
      hidden: M.hidden, exploded: M.exploded, peeks: peeks || 0, log: (log || []).slice() };
  }
  function state(cfg, ex) { cfg = cfg || {}; var M = fresh(cfg); apply(M, cfg, ex); return snap(M, 0, []); }
  function unitOf(u) { return u === 'cm' ? 'cm³' : u === 'm' ? 'm³' : u === 'in' ? 'in³' : 'cubic units'; }
  function lenOf(u, v) { return fmt(v) + (u === 'cm' || u === 'm' || u === 'in' ? ' ' + u : ''); }
  function plural(n, w) { return fmt(n) + ' ' + w + (n === 1 ? '' : 's'); }
  // the strip: [layer line, equation line]
  function stripLines(st, unit, shown) {
    var B = st.base, U = unitOf(unit), l1 = '1 layer = ' + st.l + ' ' + X + ' ' + st.w + ' = ' + plural(B, 'cube');
    if (st.full) return [plural(st.h, 'layer') + ' of ' + fmt(B) + ' cubes: ' + fmt(B) + ' ' + X + ' ' + st.h, 'V = ' + st.l + ' ' + X + ' ' + st.w + ' ' + X + ' ' + st.h + ' = ' + (shown ? fmt(st.volume) + ' ' + U : '?')];
    if (st.empty) return [l1, 'Empty: ' + plural(st.h, 'layer') + ' to fill. V = ?'];
    var parts = [];
    if (st.layers) parts.push(plural(st.layers, 'layer'));
    if (st.rows) parts.push(plural(st.rows, 'row'));
    if (st.extra) parts.push(plural(st.extra, 'cube'));
    return [l1 + ' · ' + st.layers + ' of ' + st.h + ' layers full', parts.join(' + ') + ' = ' + plural(st.n, 'cube') + ' so far'];
  }

  /* ================= pictures ================= */
  var COL = { a: ['#86B4DE', '#B4D3EE', '#5F90C0'], b: ['#8FCBA4', '#BFE3CB', '#64A77E'], m: ['#F2B45C', '#F9D59F', '#D88F2C'] };
  var INK = '#25323F';
  function P(G, x, y, z, e) { return [G.ox + x * G.s + y * G.d, G.oy - z * G.s - y * G.d - (e || 0) * G.gap]; }
  function pts(a) { return a.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '); }
  function poly(a, fill, extra) { return '<polygon points="' + pts(a) + '" fill="' + fill + '" stroke="' + INK + '" stroke-width="1.3" stroke-linejoin="round"' + (extra || '') + '/>'; }
  function line(a, b, cls) { return '<line x1="' + a[0].toFixed(1) + '" y1="' + a[1].toFixed(1) + '" x2="' + b[0].toFixed(1) + '" y2="' + b[1].toFixed(1) + '"' + (cls ? ' class="' + cls + '"' : '') + '/>'; }
  function cubeSVG(G, q, see) {
    var i = q.i, j = q.j, k = q.k, e = G.gap ? k : 0, c = COL[q.c] || COL.a, op = see ? ' fill-opacity="0.2"' : '';
    function p(x, y, z) { return P(G, x, y, z, e); }
    var f = [p(i, j, k), p(i + 1, j, k), p(i + 1, j, k + 1), p(i, j, k + 1)], t = [p(i, j, k + 1), p(i + 1, j, k + 1), p(i + 1, j + 1, k + 1), p(i, j + 1, k + 1)], r = [p(i + 1, j, k), p(i + 1, j + 1, k), p(i + 1, j + 1, k + 1), p(i + 1, j, k + 1)];
    return '<g' + (q.cls ? ' class="' + q.cls + '"' : '') + (q.delay ? ' style="animation-delay:' + q.delay + 'ms"' : '') + '>' + poly(f, c[0], op) + poly(t, c[1], op) + poly(r, c[2], op) + '</g>';
  }
  // the 12 edges of a box; the three that meet at the hidden back corner are dashed
  function boxEdges(G, b, e, cls) {
    var x0 = b.at[0], y0 = b.at[1], z0 = b.at[2], x1 = x0 + b.l, y1 = y0 + b.w, z1 = z0 + b.h;
    function p(x, y, z) { return P(G, x, y, z, e); }
    var vis = [[p(x0, y0, z0), p(x1, y0, z0)], [p(x1, y0, z0), p(x1, y0, z1)], [p(x1, y0, z1), p(x0, y0, z1)], [p(x0, y0, z1), p(x0, y0, z0)],
      [p(x0, y0, z1), p(x0, y1, z1)], [p(x1, y0, z1), p(x1, y1, z1)], [p(x1, y0, z0), p(x1, y1, z0)], [p(x0, y1, z1), p(x1, y1, z1)], [p(x1, y1, z1), p(x1, y1, z0)]];
    var hid = [[p(x0, y1, z0), p(x1, y1, z0)], [p(x0, y1, z0), p(x0, y1, z1)], [p(x0, y1, z0), p(x0, y0, z0)]];
    return hid.map(function (s) { return line(s[0], s[1], (cls || 'cu-out') + ' cu-back'); }).join('') + vis.map(function (s) { return line(s[0], s[1], cls || 'cu-out'); }).join('');
  }
  // a solid box (no cubes): three shaded faces, a unit grid on them when asked
  function solidSVG(G, b, grid, c) {
    var x0 = b.at[0], y0 = b.at[1], z0 = b.at[2], x1 = x0 + b.l, y1 = y0 + b.w, z1 = z0 + b.h, col = COL[c || b.c] || COL.a;
    function p(x, y, z) { return P(G, x, y, z, 0); }
    var s = poly([p(x0, y0, z0), p(x1, y0, z0), p(x1, y0, z1), p(x0, y0, z1)], col[0]) + poly([p(x0, y0, z1), p(x1, y0, z1), p(x1, y1, z1), p(x0, y1, z1)], col[1]) + poly([p(x1, y0, z0), p(x1, y1, z0), p(x1, y1, z1), p(x1, y0, z1)], col[2]);
    if (grid) {
      var g = '', i;
      for (i = 1; i < b.l; i++) { g += line(p(x0 + i, y0, z0), p(x0 + i, y0, z1), 'cu-grid') + line(p(x0 + i, y0, z1), p(x0 + i, y1, z1), 'cu-grid'); }
      for (i = 1; i < b.h; i++) { g += line(p(x0, y0, z0 + i), p(x1, y0, z0 + i), 'cu-grid') + line(p(x1, y0, z0 + i), p(x1, y1, z0 + i), 'cu-grid'); }
      for (i = 1; i < b.w; i++) { g += line(p(x0, y0 + i, z1), p(x1, y0 + i, z1), 'cu-grid') + line(p(x1, y0 + i, z0), p(x1, y0 + i, z1), 'cu-grid'); }
      s += g;
    }
    return s;
  }
  function textAt(x, y, t, anchor, cls, fs) { return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" text-anchor="' + (anchor || 'middle') + '" class="' + (cls || 'cu-lab') + '"' + (fs ? ' style="font-size:' + fs.toFixed(1) + 'px"' : '') + '>' + esc(t) + '</text>'; }
  function edgeLabel(G, ed) {
    var a = P(G, ed.a[0], ed.a[1], ed.a[2]), b = P(G, ed.b[0], ed.b[1], ed.b[2]), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, pos = ed.pos || 'below', f = G.fs || 17, q = f * 0.35;
    function textAt2(x, y, t, an) { return textAt(x, y, t, an, 'cu-lab', f); }
    var tk = '<line x1="' + a[0].toFixed(1) + '" y1="' + a[1].toFixed(1) + '" x2="' + b[0].toFixed(1) + '" y2="' + b[1].toFixed(1) + '" class="cu-edge"/>';
    if (pos === 'below') return tk + textAt2(mx, my + f * 1.25, ed.txt);
    if (pos === 'above') return tk + textAt2(mx, my - f * 0.5, ed.txt);
    if (pos === 'left') return tk + textAt2(mx - f * 0.5, my + q, ed.txt, 'end');
    if (pos === 'right') return tk + textAt2(mx + f * 0.5, my + q, ed.txt, 'start');
    return tk + textAt2(mx + f * 0.5, my + f * 0.7, ed.txt, 'start'); // depth: along the receding edge, to its right
  }
  // the cubes of a box, in the order they are placed (rows along the length, back row first, layer by layer)
  function cubesOf(b, n, c, k0) {
    var out = [], B = b.l * b.w;
    for (var idx = 0; idx < n; idx++) { var k = Math.floor(idx / B), r = Math.floor((idx % B) / b.l), i = idx % b.l; out.push({ i: b.at[0] + i, j: b.at[1] + b.w - 1 - r, k: b.at[2] + k, c: c, idx: idx, layer: (k0 || 0) + k }); }
    return out;
  }
  function order(list) { return list.sort(function (p, q) { return q.j - p.j || p.k - q.k || p.i - q.i; }); }
  /* the whole picture as SVG. o: { boxes: [{ l, w, h, at, n, c }], hidden, exploded, labels: [edges], layerLabels, base,
     newFrom, solid, grid, ghost, markLayer, aria } */
  function draw(o) {
    var boxes = o.boxes, exp = !!o.exploded && boxes.length === 1, gap = exp ? S * 0.75 : 0, sc = o.scale || 1;
    var G = { ox: 0, oy: 0, s: S * sc, d: D * sc, gap: gap };
    // bounds from every corner (and the exploded layers)
    var xs = [], ys = [];
    boxes.concat(o.ghost || []).forEach(function (b) { [0, 1].forEach(function (a) { [0, 1].forEach(function (c) { [0, 1].forEach(function (e) {
      var p = P(G, b.at[0] + a * b.l, b.at[1] + c * b.w, b.at[2] + e * b.h, exp ? (e ? b.h - 1 : 0) : 0); xs.push(p[0]); ys.push(p[1]); }); }); }); });
    var minX = Math.min.apply(null, xs), maxX = Math.max.apply(null, xs), minY = Math.min.apply(null, ys), maxY = Math.max.apply(null, ys);
    var fs = Math.max(16, Math.min(30, Math.max(maxX - minX, maxY - minY) / 12)), cw = fs * 0.58; G.fs = fs;
    var labs = o.labels || [], hasL = labs.some(function (e) { return e.pos === 'left'; }), hasR = labs.some(function (e) { return e.pos === 'right' || e.pos === 'depth'; }), hasB = labs.some(function (e) { return e.pos === 'below'; }), hasA = labs.some(function (e) { return e.pos === 'above'; });
    var lw = Math.max.apply(null, [0].concat(labs.filter(function (e) { return e.pos === 'left'; }).map(function (e) { return String(e.txt).length * cw; })));
    var rw = Math.max.apply(null, [0].concat(labs.filter(function (e) { return e.pos === 'right' || e.pos === 'depth'; }).map(function (e) { return String(e.txt).length * cw; })));
    var llw = exp && o.layerLabels ? (o.layerCounts ? 10 : 7) * fs * 0.5 + 12 : 0;
    var mL = 8 + (hasL ? lw + 12 : 0) + llw, mR = 8 + (hasR ? rw + 14 : 0), mT = 8 + (hasA ? fs * 1.4 : 0), mB = 8 + (hasB ? fs * 1.6 : 0);
    G.ox = mL - minX; G.oy = mT - minY;
    var W = maxX - minX + mL + mR, H = maxY - minY + mT + mB, s = '';
    // back: outlines of the empty space
    boxes.forEach(function (b) {
      if (o.solid) return;
      if (exp) { for (var k = 0; k < b.h; k++) if (b.n < (k + 1) * b.l * b.w) s += boxEdges(G, { l: b.l, w: b.w, h: 1, at: [b.at[0], b.at[1], k] }, k, 'cu-out'); }
      else if (b.n < b.l * b.w * b.h) s += boxEdges(G, b, 0, 'cu-out');
    });
    if (o.solid) {
      boxes.slice().sort(function (p, q) { return q.at[1] - p.at[1] || p.at[2] - q.at[2] || p.at[0] - q.at[0]; }).forEach(function (b) { s += solidSVG(G, b, o.grid); });
    } else {
      var all = [];
      boxes.forEach(function (b) { all = all.concat(cubesOf(b, b.n, b.c)); });
      var marks = o.markLayer == null ? [] : [].concat(o.markLayer);
      all.forEach(function (q) { if (marks.indexOf(q.k) >= 0) q.c = 'm'; if (o.newFrom != null && q.idx >= o.newFrom) { q.cls = 'cu-drop'; q.delay = Math.min(600, Math.floor((q.idx - o.newFrom) / boxes[0].l) * 45); } });
      order(all).forEach(function (q) { s += cubeSVG(G, q, o.hidden); });
      if (o.hidden) boxes.forEach(function (b) { if (b.n === b.l * b.w * b.h && !exp) s += boxEdges(G, b, 0, 'cu-out cu-xray'); });
    }
    (o.ghost || []).forEach(function (g) { s += boxEdges(G, g, 0, 'cu-ghost'); });
    labs.forEach(function (e) { s += edgeLabel(G, e); });
    if (exp && o.layerLabels) {
      var b0 = boxes[0], B = b0.l * b0.w;
      for (var k = 0; k < b0.h; k++) { var pp = P(G, b0.at[0], b0.at[1], k + 0.5, k), full = b0.n >= (k + 1) * B; s += textAt(pp[0] - 8 - (hasL ? lw + 12 : 0), pp[1] + 6, 'Layer ' + (k + 1) + (full && o.layerCounts ? ': ' + fmt(B) : ''), 'end', 'cu-llab' + (full ? '' : ' cu-empty'), fs * 0.85); }
    }
    if (o.capped) s += textAt(W - 4, H - 4, 'not to scale', 'end', 'cu-note', fs * 0.7);
    var px = o.px || Math.round(Math.max(200, Math.min(560, W * 1.6)));
    return { svg: '<svg class="cu-svg" viewBox="0 0 ' + W.toFixed(1) + ' ' + H.toFixed(1) + '" width="' + px + '" height="' + Math.round(px * H / W) + '" role="img" aria-label="' + esc(o.aria || 'A box of unit cubes') + '">' + s + '</svg>', W: W, H: H };
  }
  function boxLabels(b, lab, unit) {
    if (!lab) return [];
    var t = lab === true ? {} : lab, out = [];
    function txt(k) { return t[k] != null ? String(t[k]) : lenOf(unit, b[k]); }
    if (t.l !== false) out.push({ a: [0, 0, 0], b: [b.l, 0, 0], txt: txt('l'), pos: 'below' });
    if (t.h !== false) out.push({ a: [0, 0, 0], b: [0, 0, b.h], txt: txt('h'), pos: 'left' });
    if (t.w !== false) out.push({ a: [b.l, 0, 0], b: [b.l, b.w, 0], txt: txt('w'), pos: 'depth' });
    return out;
  }
  function ariaOf(st, unit, shown) { return 'A box ' + st.l + ' cubes long, ' + st.w + ' wide and ' + st.h + ' high. ' + (st.full ? 'Full: ' + plural(st.h, 'layer') + ' of ' + fmt(st.base) + ' cubes' + (shown ? ', ' + fmt(st.volume) + ' ' + unitOf(unit) : '') : st.empty ? 'Empty.' : plural(st.n, 'cube') + ' in so far, ' + plural(st.layers, 'full layer') + '.'); }

  // a solid box drawn in proportion, capped so a long side does not swamp the picture
  function solidDims(l, w, h) {
    var m = Math.max(l, w, h), k = m > 9 ? 9 / m : 1, d = [l * k, w * k, h * k].map(function (v) { return Math.max(v, 1.2); });
    return { l: d[0], w: d[1], h: d[2], capped: k < 1 || d[0] !== l * k || d[1] !== w * k || d[2] !== h * k };
  }
  function stillHTML(cfg) {
    cfg = cfg || {}; var h, unit = cfg.unit || '', shown = cfg.total !== 'hide', o;
    if (cfg.boxes) {
      var bx = cfg.boxes.map(function (b) { return { l: b.l, w: b.w, h: b.h, at: b.at || [0, 0, 0], c: cfg.split === false ? 'a' : (b.c || 'a'), n: b.n != null ? b.n : b.l * b.w * b.h }; });
      o = { boxes: bx, labels: cfg.edges || [], hidden: cfg.hidden, solid: cfg.solid, grid: cfg.grid, ghost: (cfg.ghost || []).map(function (g) { return { l: g.l, w: g.w, h: g.h, at: g.at || [0, 0, 0] }; }), px: cfg.px, aria: cfg.alt || 'Two boxes joined' };
      h = draw(o).svg;
    } else {
      var ex = cfg.n != null || cfg.layers != null || cfg.rows != null ? { n: cfg.n, layers: cfg.layers, rows: cfg.rows } : { full: true }, st = state({ l: cfg.l, w: cfg.w, h: cfg.h, max: { l: 30, w: 30, h: 30 } }, ex);
      if (cfg.solid) {
        var sd = solidDims(st.l, st.w, st.h), lb = cfg.labels ? (cfg.labels === true ? {} : cfg.labels) : null;
        var edges = lb ? boxLabels(sd, { l: lb.l != null ? lb.l : lenOf(unit, st.l), w: lb.w != null ? lb.w : lenOf(unit, st.w), h: lb.h != null ? lb.h : lenOf(unit, st.h) }, unit) : [];
        h = draw({ boxes: [{ l: sd.l, w: sd.w, h: sd.h, at: [0, 0, 0], n: 0, c: 'a' }], solid: true, grid: cfg.grid && !sd.capped, labels: edges, capped: sd.capped && !cfg.grid, px: cfg.px, aria: cfg.alt || 'A box ' + lenOf(unit, st.l) + ' long, ' + lenOf(unit, st.w) + ' wide and ' + lenOf(unit, st.h) + ' high' }).svg;
      } else {
        var b = { l: st.l, w: st.w, h: st.h, at: [0, 0, 0], n: st.n, c: 'a' };
        h = draw({ boxes: [b], hidden: cfg.hidden, exploded: cfg.exploded, layerLabels: true, layerCounts: cfg.layerCounts !== false && shown, labels: boxLabels(b, cfg.labels, unit), markLayer: cfg.markLayer, px: cfg.px, aria: cfg.alt || ariaOf(st, unit, shown) }).svg;
      }
      if (cfg.strip === true) { var L = stripLines(st, unit, shown); h += '<div class="cu-strip"><span class="cu-l1">' + esc(L[0]) + '</span><span class="cu-l2">' + esc(L[1]) + '</span></div>'; }
    }
    if (typeof cfg.strip === 'string') h += '<div class="cu-strip"><span class="cu-l2">' + esc(cfg.strip) + '</span></div>';
    if (cfg.caption) h += '<div class="cu-cap">' + esc(cfg.caption) + '</div>';
    return '<div class="cu cu-still">' + h + '</div>';
  }

  var T = window.G23Tools = window.G23Tools || {};
  var F = window.G23Fig = window.G23Fig || {};
  F.cubes = stillHTML;
  function el(tag, a, kids) {
    var e = document.createElement(tag);
    if (a) for (var k in a) { var v = a[k]; if (v == null || v === false) continue; if (k === 'text') e.textContent = v; else if (k === 'html') e.innerHTML = v; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v); }
    (kids || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }

  T.cubes = function (cfg) {
    cfg = cfg || {};
    if (cfg.still) { var sn = el('div', { html: stillHTML(Object.assign({ full: true }, cfg, { strip: cfg.strip !== false })) }).firstChild; return { node: sn, get: function () { return state(cfg, {}); }, set: function () { }, lock: function () { }, onChange: function () { } }; }
    var fm = fillMode(cfg), unit = cfg.unit || '', total = cfg.total === 'hide' || cfg.total === 'toggle' ? cfg.total : 'live';
    var dims = cfg.fixed ? [] : (cfg.dims || ['l', 'w', 'h']).filter(function (k) { return k === 'l' || k === 'w' || k === 'h'; });
    var M = fresh(cfg), locked = false, subs = [], log = [], t0 = Date.now(), peeks = 0, shown = total === 'live', newFrom = null;
    var root = el('div', { 'class': 'cu', role: 'group', 'aria-label': 'Box of unit cubes' });
    var dimRow = el('div', { 'class': 'cu-dims' }), pic = el('div', { 'class': 'cu-pic' }), strip = cfg.strip === false ? null : el('div', { 'class': 'cu-strip', 'aria-live': 'polite' }), btns = el('div', { 'class': 'cu-btns' });
    [dimRow, pic, strip, btns].forEach(function (n) { if (n) root.appendChild(n); });
    var NAME = { l: 'length', w: 'width', h: 'height' }, D2 = {};
    dims.forEach(function (k) {
      var v = el('b', { text: '' }), minus = el('button', { type: 'button', 'class': 'cu-step', 'aria-label': 'Less ' + NAME[k], onclick: function () { dim(k, -1); } }, ['−']), plus = el('button', { type: 'button', 'class': 'cu-step', 'aria-label': 'More ' + NAME[k], onclick: function () { dim(k, 1); } }, ['+']);
      D2[k] = { v: v, minus: minus, plus: plus };
      dimRow.appendChild(el('div', { 'class': 'cu-dim cu-dim-' + k, role: 'group', 'aria-label': NAME[k] }, [el('span', { 'class': 'cu-dlab' }, [NAME[k] + ' ', v]), el('span', { 'class': 'cu-dbtns' }, [minus, plus])]));
    });
    if (!dims.length) dimRow.hidden = true;
    var B = {};
    if (fm === 'row') B.row = el('button', { type: 'button', 'class': 'cu-btn cu-row', text: '+ row', 'aria-label': 'Add a row of cubes', onclick: function () { fill('row'); } });
    if (fm === 'row' || fm === 'layer') {
      B.layer = el('button', { type: 'button', 'class': 'cu-btn cu-layer', text: '+ layer', 'aria-label': 'Add a layer of cubes', onclick: function () { fill('layer'); } });
      B.unlayer = el('button', { type: 'button', 'class': 'cu-btn cu-unlayer', text: '− layer', 'aria-label': 'Take off a layer', onclick: function () { fill('unlayer'); } });
      B.empty = el('button', { type: 'button', 'class': 'cu-btn cu-empty', text: '↺', 'aria-label': 'Empty the box', title: 'Empty the box', onclick: function () { fill('empty'); } });
    }
    if (cfg.toggles !== false) {
      B.hidden = el('button', { type: 'button', 'class': 'cu-btn cu-tog cu-thid', 'aria-pressed': 'false', onclick: function () { view('hidden'); } }, [el('span', { 'aria-hidden': 'true', text: '👁 ' }), el('span', { 'class': 'cu-tt', text: 'Hidden cubes' })]);
      B.explode = el('button', { type: 'button', 'class': 'cu-btn cu-tog cu-texp', 'aria-pressed': 'false', onclick: function () { view('exploded'); } }, [el('span', { 'aria-hidden': 'true', text: '⇕ ' }), el('span', { 'class': 'cu-tt', text: 'Layers apart' })]);
    }
    if (total === 'toggle') B.peek = el('button', { type: 'button', 'class': 'cu-btn cu-peek', text: '👀 Volume', onclick: function () { if (locked) return; shown = !shown; if (shown) { peeks++; note({ a: 'peek' }); } paint(); } });
    Object.keys(B).forEach(function (k) { btns.appendChild(B[k]); });
    if (!btns.children.length) btns.hidden = true;
    root.addEventListener('keydown', function (e) {
      if (locked || e.altKey || e.ctrlKey || e.metaKey) return;
      if ((e.key === '+' || e.key === '=') && B.layer) { fill('layer'); e.preventDefault(); }
      else if ((e.key === '-' || e.key === '_') && B.unlayer) { fill('unlayer'); e.preventDefault(); }
      else if ((e.key === 'r' || e.key === 'R') && B.row) { fill('row'); e.preventDefault(); }
    });
    function note(x) { x.ms = Date.now() - t0; log.push(x); if (log.length > 300) log.shift(); }
    function dim(k, d) {
      if (locked) return; var v = clampD(cfg, k, M[k] + d); if (v === M[k]) return;
      var ex = {}; ex[k] = v; apply(M, cfg, ex); newFrom = null; note({ a: 'dim', k: k, v: v }); changed();
    }
    function fill(how) {
      if (locked) return; var Bs = M.l * M.w, V = vol(M), n0 = M.n;
      if (how === 'row') M.n = Math.min(V, (Math.floor(M.n / M.l) + 1) * M.l);
      else if (how === 'layer') M.n = Math.min(V, (Math.floor(M.n / Bs) + 1) * Bs);
      else if (how === 'unlayer') M.n = M.n % Bs ? Math.floor(M.n / Bs) * Bs : Math.max(0, M.n - Bs);
      else M.n = 0;
      if (M.n === n0) return;
      newFrom = M.n > n0 ? n0 : null; note({ a: how }); changed();
    }
    function view(k) { if (locked) return; M[k] = !M[k]; newFrom = null; note({ a: k === 'hidden' ? 'hidden' : 'explode', v: M[k] }); changed(); }
    function get() { return snap(M, peeks, log); }
    function changed() { paint(); var st = get(); subs.forEach(function (fn) { fn(st); }); }
    function paint() {
      var st = snap(M), show = shown || locked, b = { l: st.l, w: st.w, h: st.h, at: [0, 0, 0], n: st.n, c: 'a' };
      pic.innerHTML = draw({ boxes: [b], hidden: st.hidden, exploded: st.exploded, layerLabels: true, layerCounts: show, labels: boxLabels(b, cfg.labels, unit), newFrom: newFrom, aria: ariaOf(st, unit, show) }).svg;
      newFrom = null;
      if (strip) { var L = stripLines(st, unit, show); strip.innerHTML = ''; strip.appendChild(el('span', { 'class': 'cu-l1', text: L[0] })); strip.appendChild(el('span', { 'class': 'cu-l2', text: L[1] })); }
      dims.forEach(function (k) { var d = D2[k], mx = maxOf(cfg)[k]; d.v.textContent = String(st[k]); d.minus.disabled = locked || st[k] <= 1; d.plus.disabled = locked || st[k] >= mx; d.minus.setAttribute('aria-label', 'Less ' + NAME[k] + ' (now ' + st[k] + ')'); d.plus.setAttribute('aria-label', 'More ' + NAME[k] + ' (now ' + st[k] + ')'); });
      if (B.row) B.row.disabled = locked || st.full;
      if (B.layer) B.layer.disabled = locked || st.full;
      if (B.unlayer) B.unlayer.disabled = locked || st.empty;
      if (B.empty) B.empty.disabled = locked || st.empty;
      if (B.hidden) { B.hidden.setAttribute('aria-pressed', st.hidden ? 'true' : 'false'); B.hidden.setAttribute('aria-label', st.hidden ? 'Hide the hidden cubes' : 'Show hidden cubes'); B.hidden.classList.toggle('on', st.hidden); }
      if (B.explode) { B.explode.setAttribute('aria-pressed', st.exploded ? 'true' : 'false'); B.explode.setAttribute('aria-label', st.exploded ? 'Put the layers together' : 'Explode layers'); B.explode.classList.toggle('on', st.exploded); }
      if (B.peek) B.peek.textContent = shown ? '🙈 Volume' : '👀 Volume';
      dimRow.hidden = locked || !dims.length; btns.hidden = locked || !Object.keys(B).length; root.classList.toggle('cu-locked', locked);
    }
    paint();
    return {
      node: root, get: get, onChange: function (fn) { subs.push(fn); },
      set: function (ex) { var hv = { hidden: M.hidden, exploded: M.exploded }; M = fresh(cfg); apply(M, cfg, hv); apply(M, cfg, ex || {}); newFrom = null; note({ a: 'set' }); changed(); },
      lock: function () { locked = true; shown = true; paint(); },
      showNumbers: function () { shown = true; paint(); }
    };
  };
  T.cubes.state = state;
  T.cubes.strip = stripLines;
  T.cubes.fmt = fmt;
})();
