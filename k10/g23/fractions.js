/* Fraction tools for Grade 2–3 (shared component C2; component 6 and the fraction part of component 1 in
   curriculum/grade2-3/MANIPULATIVES.md). AISR Grade 3 Unit 4, "Fractions on a Number Line".

   G23Tools.fraction(cfg): cut a strip, rectangle or circle into equal parts and shade parts (tap a part, drag across
     parts, the Shade − / + buttons, or the keyboard). Optional stack of fraction strips for comparing and equivalence.
     cfg: { shape: 'strip'|'rect'|'circle', parts (1), shaded (a count = the first n parts, or a list of indices),
            maxParts (12), minParts (1), denoms: [2, 3, 4, 6, 8] (the Parts − / + buttons step through this list),
            cut: 'cols'|'rows'|'grid' (rect only), unequal: true | [relative sizes] (a non-example: parts that are not
            equal; re-cutting makes them equal), partLabels: true (a unit fraction in each equal part),
            stack: [denominators] or [{ parts, shaded, lock: true (a fixed reference strip), change: true (the
            student may re-cut this strip) }], guide (stack only, default true: a dashed line at the end of the top
            strip's shading), allow: { parts, shade, equalize }, readout: 'live'|'hidden'|'toggle', still: true }
     get() -> { shape, parts, shaded: [indices], count, equal, sizes (null when equal), fromLeft, peeks, log }
              with stack also { strips: [{ parts, shaded, count, fromLeft }], row } (parts/shaded/count are the
              active strip's; `row` is the strip the student touched last).
     Re-cutting keeps the shaded amount when it can be shown exactly with the new parts (1/2 cut into 4 becomes 2/4),
     otherwise the shading is cleared; the log says which.
   G23Tools.fline(cfg): partition 0 to 1 (or 0 to 2) into equal spaces and place a point on a tick.
     cfg: { max: 1|2, parts (spaces in each whole, 1), point: { num, den } | null, maxParts (12), denoms,
            allow: { parts, point }, labels: 'wholes'|'ends'|'all'|'fractions'|false, strip: true (a fraction strip
            above the line, shaded to the point), bands (default true: alternate spaces tinted, so spaces are what
            the eye counts), hops (default true: a hop over each space from 0 to the point), readout, still: true }
     get() -> { parts, max, point: { num, den } | null (den is always `parts`), ticks, spaces, peeks, log }
   Both return { node, get(), set(state), lock(), onChange(fn) } and log what the student did (ms since creation).
   G23Tools.fraction.state(cfg, example) and G23Tools.fline.state(cfg, example) are the pure functions that turn an
     example into the state get() reports (set(example) uses them; g23/tools/validate.js can copy them).
   G23Fig.fraction(opts) and G23Fig.fline(opts): still pictures (HTML strings) that never print the answer. */
(function () {
  'use strict';
  function el(tag, a, kids) {
    var e = document.createElement(tag);
    if (a) for (var k in a) { var v = a[k]; if (v == null || v === false) continue; if (k === 'text') e.textContent = v; else if (k === 'html') e.innerHTML = v; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v); }
    (kids || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function f1(x) { return (Math.round(x * 10) / 10).toString(); }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : (many || one + 's')); }
  function watchSize(node, fn) {
    if (window.ResizeObserver) { new ResizeObserver(function () { fn(); }).observe(node); }
    else { window.addEventListener('resize', fn); }
    var tries = 0; (function first() { if (node.isConnected && node.clientWidth) fn(); else if (tries++ < 120) requestAnimationFrame(first); })();
  }
  function fracHTML(n, d, cls) { return '<span class="fr-frac' + (cls ? ' ' + cls : '') + '"><b>' + n + '</b><i>' + d + '</i></span>'; }
  function svgFrac(x, y, n, d, size, cls) {
    var s = size || 15;
    return '<g class="' + (cls || 'fr-sf') + '" transform="translate(' + f1(x) + ' ' + f1(y) + ')" font-size="' + s + '" text-anchor="middle">' +
      '<text y="' + f1(-s * 0.22) + '">' + n + '</text><line x1="' + f1(-s * 0.55) + '" x2="' + f1(s * 0.55) + '" y1="0" y2="0" stroke="currentColor" stroke-width="2"/>' +
      '<text y="' + f1(s * 0.92) + '">' + d + '</text></g>';
  }
  var T = window.G23Tools = window.G23Tools || {};
  var INK = '#1F2A37', SHADE = '#6C9BC6', PAPER = '#fff';

  /* ================= pure state functions (no DOM; copy into g23/tools/validate.js as they are) ================= */
  // fractionState(cfg, example) -> the state get() reports after set(example). Fields the example leaves out come from cfg.
  function fractionState(cfg, s) {
    cfg = cfg || {}; s = s || {};
    var maxP = cfg.maxParts || 12;
    function norm(parts, sh) {
      var out = [], i;
      if (typeof sh === 'number') { for (i = 0; i < Math.min(sh, parts); i++) out.push(i); return out; }
      (sh || []).forEach(function (v) { v = +v; if (v >= 0 && v < parts && v % 1 === 0 && out.indexOf(v) < 0) out.push(v); });
      return out.sort(function (a, b) { return a - b; });
    }
    function row(parts, sh) {
      parts = Math.max(1, Math.min(maxP, Math.round(+parts) || 1));
      var x = norm(parts, sh);
      return { parts: parts, shaded: x, count: x.length, fromLeft: x.every(function (v, i) { return v === i; }) };
    }
    if (cfg.stack && cfg.stack.length) {
      var defs = cfg.stack.map(function (d) { return typeof d === 'object' && d ? d : { parts: d }; }), ex = s.strips || [];
      var strips = defs.map(function (d, i) { var e = ex[i] || {}; return row(e.parts != null ? e.parts : d.parts, e.shaded != null ? e.shaded : d.shaded); });
      var first = 0; for (var k = 0; k < defs.length; k++) if (!defs[k].lock) { first = k; break; }
      var r = s.row != null ? Math.max(0, Math.min(strips.length - 1, s.row)) : first, a = strips[r];
      return { shape: 'strip', parts: a.parts, shaded: a.shaded.slice(), count: a.count, equal: true, sizes: null, fromLeft: a.fromLeft, strips: strips, row: r, peeks: 0, log: [] };
    }
    var U = [1.7, 1, 0.6, 1.3, 0.8, 1.15, 0.7, 1.4, 0.9, 1.25, 0.75, 1.1];
    var base = Array.isArray(cfg.unequal) ? cfg.unequal.map(Number) : cfg.unequal ? U.slice(0, Math.max(2, Math.min(12, cfg.parts || 2))) : null;
    var sizes = s.sizes !== undefined ? s.sizes : s.equal === true ? null : base;
    var parts = s.parts != null ? s.parts : sizes ? sizes.length : (cfg.parts != null ? cfg.parts : 1);
    if (sizes && sizes.length !== parts) sizes = null; // re-cut: the new parts are equal
    var b = row(parts, s.shaded != null ? s.shaded : cfg.shaded);
    return { shape: cfg.shape === 'circle' || cfg.shape === 'rect' ? cfg.shape : 'strip', parts: b.parts, shaded: b.shaded, count: b.count, equal: !sizes, sizes: sizes ? sizes.slice() : null, fromLeft: b.fromLeft, peeks: 0, log: [] };
  }
  // flineState(cfg, example) -> the state get() reports after set(example). The point snaps to a tick of the
  // partition (3/4 on a line cut in eighths is { num: 6, den: 8 }); a point that is not on a tick is dropped (null).
  function flineState(cfg, s) {
    cfg = cfg || {}; s = s || {};
    var max = cfg.max === 2 ? 2 : 1, maxP = cfg.maxParts || 12, p = s.point !== undefined ? s.point : cfg.point;
    var parts = s.parts != null ? s.parts : cfg.parts != null ? cfg.parts : (p && p.den) || 1;
    parts = Math.max(1, Math.min(maxP, Math.round(+parts) || 1));
    var point = null;
    if (p && p.den > 0 && p.num != null) {
      var k = p.num * parts / p.den;
      if (Math.abs(k - Math.round(k)) < 1e-9 && Math.round(k) >= 0 && Math.round(k) <= max * parts) point = { num: Math.round(k), den: parts };
    }
    return { parts: parts, max: max, point: point, ticks: max * parts + 1, spaces: max * parts, peeks: 0, log: [] };
  }

  /* ================= geometry (shared by the tools and the still pictures) ================= */
  function largestDiv(n) { for (var r = Math.floor(Math.sqrt(n)); r > 1; r--) if (n % r === 0) return r; return 1; }
  // the parts of one shape inside a W × H box: [{ d, lx, ly, lw (room for a label) }]
  function shapeGeo(shape, n, sizes, W, H, cut) {
    var P = [], pad = 5, w = sizes || [], i, tot = 0, acc = 0;
    if (!sizes) for (i = 0; i < n; i++) w.push(1);
    w.forEach(function (x) { tot += x; });
    if (shape === 'circle') {
      var r = Math.min(W, H) / 2 - pad, cx = W / 2, cy = H / 2;
      if (n === 1) return [{ d: 'M' + f1(cx - r) + ' ' + f1(cy) + ' A' + f1(r) + ' ' + f1(r) + ' 0 1 0 ' + f1(cx + r) + ' ' + f1(cy) + ' A' + f1(r) + ' ' + f1(r) + ' 0 1 0 ' + f1(cx - r) + ' ' + f1(cy) + ' Z', lx: cx, ly: cy, lw: r }];
      for (i = 0; i < n; i++) {
        var a0 = -Math.PI / 2 + acc / tot * 2 * Math.PI; acc += w[i];
        var a1 = -Math.PI / 2 + acc / tot * 2 * Math.PI, mid = (a0 + a1) / 2;
        P.push({ d: 'M' + f1(cx) + ' ' + f1(cy) + ' L' + f1(cx + r * Math.cos(a0)) + ' ' + f1(cy + r * Math.sin(a0)) + ' A' + f1(r) + ' ' + f1(r) + ' 0 ' + (a1 - a0 > Math.PI ? 1 : 0) + ' 1 ' + f1(cx + r * Math.cos(a1)) + ' ' + f1(cy + r * Math.sin(a1)) + ' Z',
          lx: cx + 0.64 * r * Math.cos(mid), ly: cy + 0.64 * r * Math.sin(mid), lw: Math.min((a1 - a0) * 0.64 * r, r * 0.6) });
      }
      return P;
    }
    var bh = H - 2 * pad, bw = shape === 'rect' ? Math.min(W - 2 * pad, Math.round(bh * 1.75)) : W - 2 * pad, x0 = (W - bw) / 2, y0 = pad;
    var mode = shape === 'rect' ? (cut || 'cols') : 'cols';
    if (sizes && mode === 'grid') mode = 'cols';
    function box(x, y, ww, hh) { P.push({ d: 'M' + f1(x) + ' ' + f1(y) + ' h' + f1(ww) + ' v' + f1(hh) + ' h' + f1(-ww) + ' Z', lx: x + ww / 2, ly: y + hh / 2, lw: Math.min(ww, hh * 1.4) }); }
    if (mode === 'grid') {
      var rr = largestDiv(n), cc = n / rr;
      for (i = 0; i < n; i++) box(x0 + (i % cc) * bw / cc, y0 + Math.floor(i / cc) * bh / rr, bw / cc, bh / rr);
    } else if (mode === 'rows') {
      for (i = 0; i < n; i++) { box(x0, y0 + acc / tot * bh, bw, w[i] / tot * bh); acc += w[i]; }
    } else {
      for (i = 0; i < n; i++) { box(x0 + acc / tot * bw, y0, w[i] / tot * bw, bh); acc += w[i]; }
    }
    return P;
  }
  // one shape as an SVG string; data-i on each part; opts: { shaded: [..], labels: true, guide: x, live: true, row }
  function shapeSVG(shape, n, sizes, W, H, cut, o) {
    o = o || {};
    var P = shapeGeo(shape, n, sizes, W, H, cut), sh = o.shaded || [], out = '';
    out += '<svg class="frx-svg" viewBox="0 0 ' + f1(W) + ' ' + f1(H) + '" width="100%"' + (o.fluid ? '' : ' height="' + f1(H) + '"') + ' preserveAspectRatio="xMidYMid meet"' + (o.fluid ? ' style="max-width:' + f1(W) + 'px"' : '') + (o.live ? '' : ' aria-hidden="true"') + '>';
    P.forEach(function (p, i) {
      var on = sh.indexOf(i) >= 0;
      out += '<path class="frx-p' + (on ? ' on' : '') + '" data-i="' + i + '"' + (o.row != null ? ' data-r="' + o.row + '"' : '') + ' d="' + p.d + '" fill="' + (on ? SHADE : PAPER) + '" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"' +
        (o.live ? ' role="button" tabindex="-1" aria-pressed="' + on + '"' : '') + '/>';
    });
    if (o.labels && !sizes && n > 1) P.forEach(function (p) { if (p.lw >= 28) out += svgFrac(p.lx, p.ly - 2, 1, n, p.lw >= 40 ? 16 : 13, 'fr-sf frx-ul'); });
    if (o.guide != null) out += '<line class="frx-guide" x1="' + f1(o.guide) + '" x2="' + f1(o.guide) + '" y1="0" y2="' + f1(H) + '" stroke="#B3261E" stroke-width="3" stroke-dasharray="7 5"/>';
    if (o.live) out += '<path class="frx-focus" d="" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round" pointer-events="none"/>';
    return out + '</svg>';
  }
  function stackDefs(stack) { return stack.map(function (d) { return typeof d === 'object' && d ? d : { parts: d }; }); }
  // the strip the dashed guide follows: cfg.guide as an index, else the first fixed strip with part of it shaded from the
  // left, else the first strip with part of it shaded from the left (or -1: no guide)
  function guideRef(rows, defs, g) {
    if (typeof g === 'number') return g;
    function part(r) { return r.shaded.length > 0 && r.shaded.length < r.parts && r.shaded.every(function (v, i) { return v === i; }); }
    for (var i = 0; i < rows.length; i++) if (defs[i] && defs[i].lock && part(rows[i])) return i;
    for (var j = 0; j < rows.length; j++) if (part(rows[j])) return j;
    return -1;
  }
  function guideX(row, W) { // the right edge of a strip's shading, when it starts at the left (else null)
    if (!row || !row.shaded.length || !row.shaded.every(function (v, i) { return v === i; })) return null;
    var pad = 5; return pad + (W - 2 * pad) * row.shaded.length / row.parts;
  }

  // number line SVG. o: { W, max, parts, k (point tick or null), labels, strip, bands, hops, shown, points: [{ num, den, label }] }
  function lineGeo(o) {
    var W = o.W, H = o.strip ? 226 : 170, pad = Math.max(30, Math.min(44, W * 0.06)), L = W - 2 * pad, y = H - 62, sy = 12, shh = 44;
    return { W: W, H: H, pad: pad, L: L, y: y, sy: sy, shh: shh, x: function (v) { return pad + v / o.max * L; } };
  }
  function lineSVG(o) {
    var g = lineGeo(o), N = o.max * o.parts, sp = g.L / N, out = '', j, x;
    out += '<svg class="fl-svg" viewBox="0 0 ' + f1(g.W) + ' ' + g.H + '" width="100%"' + (o.fluid ? '' : ' height="' + g.H + '"') + (o.fluid ? ' style="max-width:' + f1(g.W) + 'px"' : '') + ' aria-hidden="true">';
    if (o.strip) {
      for (j = 0; j < N; j++) out += '<rect x="' + f1(g.x(j / o.parts)) + '" y="' + g.sy + '" width="' + f1(sp) + '" height="' + g.shh + '" fill="' + (o.k != null && j < o.k ? SHADE : PAPER) + '" stroke="' + INK + '" stroke-width="2"/>';
      out += '<line x1="' + f1(g.x(0)) + '" x2="' + f1(g.x(0)) + '" y1="' + (g.sy + g.shh) + '" y2="' + g.y + '" stroke="#9AA6B5" stroke-width="1.5" stroke-dasharray="3 4"/>';
      for (j = 1; j <= o.max; j++) out += '<line x1="' + f1(g.x(j)) + '" x2="' + f1(g.x(j)) + '" y1="' + (g.sy + g.shh) + '" y2="' + g.y + '" stroke="#9AA6B5" stroke-width="1.5" stroke-dasharray="3 4"/>';
    }
    if (o.bands !== false && o.parts > 1) for (j = 0; j < N; j++) out += '<rect class="fl-band" x="' + f1(g.x(j / o.parts) + 1.5) + '" y="' + (g.y - 13) + '" width="' + f1(sp - 3) + '" height="26" rx="4" fill="' + (j % 2 ? '#FFF1D2' : '#E3EFFB') + '"/>';
    // the line, a little past both ends, with arrowheads
    var xa = g.x(0) - 16, xb = g.x(o.max) + 16;
    out += '<line x1="' + f1(xa) + '" x2="' + f1(xb) + '" y1="' + g.y + '" y2="' + g.y + '" stroke="' + INK + '" stroke-width="3"/>';
    out += '<path d="M' + f1(xa - 2) + ' ' + g.y + ' l10 -7 v14 Z M' + f1(xb + 2) + ' ' + g.y + ' l-10 -7 v14 Z" fill="' + INK + '"/>';
    // hops over each space from 0 to the point: count spaces, not ticks
    if (o.k != null && o.k > 0 && o.hops !== false) for (j = 1; j <= o.k; j++) {
      var a = g.x((j - 1) / o.parts), b = g.x(j / o.parts), hh = Math.min(30, 8 + sp * 0.35);
      out += '<path d="M' + f1(a + 2) + ' ' + (g.y - 4) + ' Q' + f1((a + b) / 2) + ' ' + f1(g.y - 4 - 2 * hh) + ' ' + f1(b - 2) + ' ' + (g.y - 4) + '" fill="none" stroke="#398266" stroke-width="2.5"/>';
      if (o.shown && sp >= 18) out += '<text x="' + f1((a + b) / 2) + '" y="' + f1(g.y - 8 - hh) + '" text-anchor="middle" font-size="13" font-weight="900" fill="#2F6F55">' + j + '</text>';
    }
    // ticks: taller at whole numbers
    for (j = 0; j <= N; j++) {
      x = g.x(j / o.parts); var whole = j % o.parts === 0, t = whole ? 17 : 11;
      out += '<line x1="' + f1(x) + '" x2="' + f1(x) + '" y1="' + (g.y - t) + '" y2="' + (g.y + t) + '" stroke="' + INK + '" stroke-width="' + (whole ? 3.5 : 2.5) + '" stroke-linecap="round"/>';
    }
    // labels under the ticks
    var lab = o.labels === undefined ? 'wholes' : o.labels, ly = g.y + 38;
    for (j = 0; j <= N; j++) {
      x = g.x(j / o.parts); var wh = j % o.parts === 0, wn = j / o.parts;
      if (!lab) break;
      if (lab === 'fractions' && sp >= 24) out += svgFrac(x, g.y + 32, j, o.parts, sp >= 34 ? 15 : 13, 'fr-sf fl-lab');
      else if (wh && (lab === 'wholes' || lab === 'all' || lab === 'fractions' || (lab === 'ends' && (j === 0 || j === N)))) out += '<text class="fl-lab" x="' + f1(x) + '" y="' + ly + '" text-anchor="middle" font-size="22" font-weight="900" fill="' + INK + '">' + wn + '</text>';
      else if (!wh && lab === 'all' && sp >= 24) out += svgFrac(x, g.y + 32, j, o.parts, sp >= 34 ? 15 : 13, 'fr-sf fl-lab');
    }
    // still-picture points (a dot and an optional letter, never the value)
    (o.points || []).forEach(function (p) {
      if (!p || !(p.den > 0)) return; var px = g.x(p.num / p.den);
      out += '<circle cx="' + f1(px) + '" cy="' + g.y + '" r="10" fill="#B3261E" stroke="#fff" stroke-width="3"/>';
      // the letter sits up and to the right of its dot, clear of the strip's dashed guide line, with a halo over the hops
      if (p.label) out += '<text x="' + f1(px + 9) + '" y="' + (g.y - 16) + '" text-anchor="start" font-size="20" font-weight="900" fill="#B3261E" paint-order="stroke" stroke="#FFF9EC" stroke-width="4" stroke-linejoin="round">' + p.label + '</text>';
    });
    // the live point's value, only when the numbers are shown
    if (o.shown && o.k != null) {
      var hk = o.k > 0 && o.hops !== false ? Math.min(30, 8 + sp * 0.35) : 0, top = g.y - hk - 44, kx = g.x(o.k / o.parts);
      out += '<rect x="' + f1(kx - 22) + '" y="' + f1(top - 22) + '" width="44" height="46" rx="10" fill="#fff" stroke="#B3261E" stroke-width="2"/>';
      out += '<g fill="#B3261E" font-weight="900">' + svgFrac(kx, top, o.k, o.parts, 17, 'fr-sf fl-ptlab') + '</g>';
    }
    return out + '</svg>';
  }

  /* ================= still pictures ================= */
  var FIG = {
    // opts: { shape, parts, shaded, unequal, cut, partLabels, stack, guide, width, alt }
    fraction: function (opts) {
      opts = opts || {};
      var st = fractionState(opts, {}), shape = st.shape, alt = opts.alt;
      if (opts.stack && opts.stack.length) {
        var W = opts.width || 420, rh = st.strips.length > 5 ? 40 : 48, gr = opts.guide ? guideRef(st.strips, stackDefs(opts.stack), opts.guide) : -1, gx = gr >= 0 ? guideX(st.strips[gr], W) : null;
        var h = '<div class="frx-fig frx-figstack" role="img" aria-label="' + (alt || 'Fraction strips, one above another') + '">';
        st.strips.forEach(function (r) { h += shapeSVG('strip', r.parts, null, W, rh, null, { shaded: r.shaded, labels: opts.partLabels, guide: gx, fluid: true }); });
        return h + '</div>';
      }
      var Wd = opts.width || (shape === 'circle' ? 230 : shape === 'rect' ? 330 : 440), Hd = shape === 'circle' ? Wd : shape === 'rect' ? Math.round(Wd / 1.75) + 10 : 86;
      var a = alt || (shape === 'circle' ? 'A circle' : shape === 'rect' ? 'A rectangle' : 'A strip') + ' cut into ' + st.parts + (st.equal ? ' equal' : '') + ' parts' + (st.count ? ', some shaded' : '');
      return '<div class="frx-fig frx-fig-' + shape + '" role="img" aria-label="' + a + '">' + shapeSVG(shape, st.parts, st.sizes, Wd, Hd, opts.cut, { shaded: st.shaded, labels: opts.partLabels, fluid: true }) + '</div>';
    },
    // opts: { max, parts, point: { num, den, label } | null, points: [...], labels, strip, bands, hops, width, alt }
    fline: function (opts) {
      opts = opts || {};
      var st = flineState(opts, {}), pts = (opts.points || []).slice();
      if (opts.point) pts.push(opts.point);
      var k = null; if (opts.strip && opts.point) { var s2 = flineState(opts, { point: opts.point }); k = s2.point ? s2.point.num : null; }
      var alt = opts.alt || 'A number line from 0 to ' + st.max + (st.parts > 1 ? ' cut into equal spaces' : '') + (pts.length ? ', with ' + (pts.length === 1 ? 'a point' : pts.length + ' points') + ' on it' : '');
      return '<div class="fl-fig" role="img" aria-label="' + alt + '">' + lineSVG({ W: opts.width || 560, max: st.max, parts: st.parts, k: k, labels: opts.labels, strip: opts.strip, bands: opts.bands, hops: opts.hops === true, shown: false, points: pts, fluid: true }) + '</div>';
    }
  };
  function mergeFig() { var F = window.G23Fig = window.G23Fig || {}; F.fraction = FIG.fraction; F.fline = FIG.fline; }
  mergeFig();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mergeFig);

  function stillTool(html, getFn) {
    var node = el('div', { 'class': 'g23fr still', html: html }), subs = [];
    return { node: node, get: getFn, onChange: function (f) { subs.push(f); }, lock: function () { }, set: function () { } };
  }
  function stepList(cur, d, minP, maxP, denoms) {
    if (denoms && denoms.length) {
      var L = denoms.filter(function (x) { return x >= minP && x <= maxP; }).sort(function (a, b) { return a - b; });
      if (d > 0) { for (var i = 0; i < L.length; i++) if (L[i] > cur) return L[i]; return cur; }
      for (var j = L.length - 1; j >= 0; j--) if (L[j] < cur) return L[j]; return cur;
    }
    return clamp(cur + d, minP, maxP);
  }
  // re-cut: keep the shading if it is exactly a whole number of the new parts (in order along the shape)
  function recut(shaded, from, to) {
    if (!shaded.length) return { shaded: [], kept: true };
    var set = [], i, j;
    for (j = 0; j < to; j++) {
      var a = j / to, b = (j + 1) / to, inside = true, any = false;
      for (i = 0; i < from; i++) {
        var lo = i / from, hi = (i + 1) / from, overlap = Math.min(b, hi) - Math.max(a, lo);
        if (overlap > 1e-9) { if (shaded.indexOf(i) >= 0) any = true; else inside = false; }
      }
      if (any && !inside) return { shaded: [], kept: false };
      if (any) set.push(j);
    }
    // the same amount must be covered
    if (Math.abs(set.length / to - shaded.length / from) > 1e-9) return { shaded: [], kept: false };
    return { shaded: set, kept: true };
  }

  /* ================= fraction builder ================= */
  T.fraction = function (cfg) {
    cfg = cfg || {};
    var st0 = fractionState(cfg, {}), shape = st0.shape, isStack = !!st0.strips;
    var maxP = clamp(cfg.maxParts || 12, 1, 24), minP = clamp(cfg.minParts || 1, 1, maxP), denoms = cfg.denoms || null;
    var allow = { parts: !isStack && !cfg.unequal, shade: true, equalize: !!cfg.unequal }; if (cfg.allow) for (var q in cfg.allow) allow[q] = cfg.allow[q];
    var readout = cfg.readout || 'live', shown = readout === 'live', peeks = 0, log = [], t0 = Date.now(), subs = [], locked = !!cfg.still, msg = '';
    var defs = isStack ? stackDefs(cfg.stack) : [{}];
    var rows = isStack ? st0.strips.map(function (r) { return { parts: r.parts, shaded: r.shaded.slice() }; }) : [{ parts: st0.parts, shaded: st0.shaded.slice() }];
    var sizes = st0.sizes, act = isStack ? st0.row : 0, focusAt = rows.map(function () { return 0; });
    var guideOn = isStack && cfg.guide !== false;

    function isLeft(sh) { return sh.every(function (v, i) { return v === i; }); }
    function snap(r) { return { parts: r.parts, shaded: r.shaded.slice(), count: r.shaded.length, fromLeft: isLeft(r.shaded) }; }
    function get() {
      var a = rows[act], o = { shape: shape, parts: a.parts, shaded: a.shaded.slice(), count: a.shaded.length, equal: !sizes, sizes: sizes ? sizes.slice() : null, fromLeft: isLeft(a.shaded), peeks: peeks, log: log.slice() };
      if (isStack) { o.strips = rows.map(snap); o.row = act; }
      return o;
    }
    if (cfg.still) {
      return stillTool(FIG.fraction(cfg), get);
    }
    function emit() { subs.forEach(function (f) { f(get()); }); }
    function note(a, extra) { var e = { a: a, parts: rows[act].parts, count: rows[act].shaded.length, ms: Date.now() - t0 }; if (isStack) e.row = act; if (extra) for (var k in extra) e[k] = extra[k]; log.push(e); if (log.length > 200) log.shift(); }
    function canShade(r) { return !locked && allow.shade !== false && !defs[r].lock; }
    function canCut(r) { return !locked && !defs[r].lock && (isStack ? (defs[r].change || allow.parts === true) : allow.parts !== false); }

    var root = el('div', { 'class': 'g23fr frx-' + (isStack ? 'stack' : shape), role: 'group', 'aria-label': isStack ? 'Fraction strips' : 'Fraction builder: ' + (shape === 'circle' ? 'a circle' : shape === 'rect' ? 'a rectangle' : 'a strip') });
    var stage = el('div', { 'class': 'frx-stage' });
    var partsN = el('b', { 'class': 'frx-n' });
    var partsMinus = el('button', { type: 'button', 'class': 'frx-btn minus', 'aria-label': 'Fewer parts', onclick: function () { cutBy(-1); } }, ['−']);
    var partsPlus = el('button', { type: 'button', 'class': 'frx-btn plus', 'aria-label': 'More parts', onclick: function () { cutBy(1); } }, ['+']);
    var partsBox = el('div', { 'class': 'frx-pm', role: 'group', 'aria-label': 'Parts' }, [el('span', { 'class': 'frx-lab', text: 'Parts' }), partsMinus, partsN, partsPlus]);
    var shadeMinus = el('button', { type: 'button', 'class': 'frx-btn minus', 'aria-label': 'Unshade one part', onclick: function () { shadeStep(-1); } }, ['−']);
    var shadePlus = el('button', { type: 'button', 'class': 'frx-btn plus', 'aria-label': 'Shade one more part', onclick: function () { shadeStep(1); } }, ['+']);
    var shadeBox = el('div', { 'class': 'frx-pm', role: 'group', 'aria-label': 'Shade' }, [el('span', { 'class': 'frx-lab', text: 'Shade' }), shadeMinus, el('span', { 'class': 'frx-sw', 'aria-hidden': 'true' }), shadePlus]);
    var eqBtn = el('button', { type: 'button', 'class': 'frx-tool', onclick: equalize }, ['⚖ Make the parts equal']);
    var peekBtn = el('button', { type: 'button', 'class': 'frx-peek', onclick: function () { shown = !shown; if (shown) peeks++; note('peek', { on: shown }); paint(); emit(); } });
    var ctrl = el('div', { 'class': 'frx-ctrl' }, [partsBox, shadeBox, eqBtn]);
    var line1 = el('div', { 'class': 'frx-line1' }), fracBox = el('div', { 'class': 'frx-big' });
    var read = el('div', { 'class': 'frx-read' + (isStack ? ' frx-read-stack' : '') }, [el('div', { 'class': 'frx-words' }, [line1, readout === 'toggle' ? peekBtn : null]), fracBox]);
    var live = el('div', { 'class': 'sr-only', 'aria-live': 'polite' });
    root.appendChild(stage); root.appendChild(ctrl); root.appendChild(read); root.appendChild(live);
    if (readout === 'hidden' && !isStack) read.classList.add('frx-noread');

    var W = 600, rowEls = [];
    function stageH() { if (isStack) { var n = rows.length; return n > 5 ? 38 : n > 3 ? 44 : 54; } return shape === 'circle' ? 236 : shape === 'rect' ? 224 : 104; }
    function build() {
      var focused = document.activeElement && stage.contains(document.activeElement) && document.activeElement.getAttribute('data-i') != null;
      stage.innerHTML = ''; rowEls = [];
      var w = stage.clientWidth || W; W = w;
      rows.forEach(function (r, ri) {
        var hold = el('div', { 'class': 'frx-row' + (isStack ? '' : ' frx-one'), 'data-r': ri });
        var lw = isStack && readout !== 'hidden' ? 64 : 0, sw = isStack ? Math.max(120, w - lw - 8) : w;
        var svgW = shape === 'circle' && !isStack ? Math.min(sw, stageH()) : sw;
        hold.innerHTML = shapeSVG(isStack ? 'strip' : shape, r.parts, isStack ? null : sizes, svgW, stageH(), cfg.cut, { shaded: r.shaded, labels: cfg.partLabels, live: true, row: ri, guide: guideOn ? -100 : null });
        var lab = isStack && readout !== 'hidden' ? el('div', { 'class': 'frx-rlab' }) : null;
        if (lab) hold.appendChild(lab);
        var svg = hold.querySelector('svg'); svg.setAttribute('role', 'group'); svg.removeAttribute('aria-hidden');
        svg.setAttribute('aria-label', isStack ? 'Strip ' + (ri + 1) + ' of ' + rows.length + (defs[ri].lock ? ', fixed' : '') : 'The shape');
        stage.appendChild(hold);
        rowEls.push({ hold: hold, svg: svg, W: svgW, lab: lab, parts: [].slice.call(svg.querySelectorAll('.frx-p')), focus: svg.querySelector('.frx-focus'), guide: svg.querySelector('.frx-guide') });
      });
      paint(true);
      if (focused) focusPart(act, focusAt[act]);
    }
    var lastSay = '';
    function words(r) {
      var R = rows[r], n = R.parts, c = R.shaded.length;
      if (sizes) return plural(c, 'part') + ' of ' + n + ' shaded';
      return c + ' of ' + n + ' equal parts shaded';
    }
    function paint(quiet) {
      rows.forEach(function (R, ri) {
        var E = rowEls[ri]; if (!E) return;
        E.parts.forEach(function (p, i) {
          var on = R.shaded.indexOf(i) >= 0;
          p.setAttribute('fill', on ? SHADE : PAPER); p.classList.toggle('on', on); p.setAttribute('aria-pressed', on ? 'true' : 'false');
          p.setAttribute('tabindex', !locked && i === focusAt[ri] && (canShade(ri) || isStack) ? '0' : '-1');
          p.setAttribute('aria-label', 'Part ' + (i + 1) + ' of ' + R.parts + (on ? ', shaded' : ''));
          if (!canShade(ri)) p.setAttribute('aria-disabled', 'true'); else p.removeAttribute('aria-disabled');
        });
        E.hold.classList.toggle('frx-act', isStack && ri === act && !locked);
        E.hold.classList.toggle('frx-fixed', !!defs[ri].lock);
        if (E.guide) { var gref = guideRef(rows, defs, cfg.guide), gx = gref >= 0 ? guideX(rows[gref], E.W) : null; E.guide.setAttribute('x1', gx == null ? -100 : f1(gx)); E.guide.setAttribute('x2', gx == null ? -100 : f1(gx)); }
        if (E.lab) E.lab.innerHTML = shown && R.shaded.length ? (R.shaded.length === R.parts && R.parts === 1 ? '<span class="frx-whole">1</span>' : fracHTML(R.shaded.length, R.parts)) : '';
      });
      var R = rows[act], c = R.shaded.length;
      var cutOK = canCut(act);
      partsBox.hidden = isStack ? !(allow.parts === true || defs.some(function (d) { return d.change; })) : allow.parts === false;
      partsMinus.disabled = !cutOK || stepList(R.parts, -1, minP, maxP, denoms) === R.parts;
      partsPlus.disabled = !cutOK || stepList(R.parts, 1, minP, maxP, denoms) === R.parts;
      partsN.textContent = shown ? R.parts : ''; partsN.classList.toggle('blank', !shown);
      shadeBox.hidden = allow.shade === false;
      shadeMinus.disabled = !canShade(act) || c === 0; shadePlus.disabled = !canShade(act) || c === R.parts;
      var nm = isStack ? ' on strip ' + (act + 1) : '';
      shadeMinus.setAttribute('aria-label', 'Unshade one part' + nm); shadePlus.setAttribute('aria-label', 'Shade one more part' + nm);
      partsMinus.setAttribute('aria-label', 'Fewer parts' + nm); partsPlus.setAttribute('aria-label', 'More parts' + nm);
      eqBtn.hidden = !(allow.equalize && sizes); eqBtn.disabled = locked;
      root.classList.toggle('locked', locked);
      var w1 = (isStack ? 'Strip ' + (act + 1) + ': ' : '') + words(act);
      line1.textContent = msg || (shown ? w1 : '');
      line1.classList.toggle('frx-msg', !!msg);
      fracBox.innerHTML = shown && !sizes && !isStack ? fracHTML(c, R.parts) : '';
      read.classList.toggle('blank', !shown);
      peekBtn.textContent = shown ? 'Hide the numbers' : 'Show the numbers'; peekBtn.hidden = locked && !shown;
      if (!quiet) {
        var say = msg ? msg : shown ? w1 + (sizes ? '' : ', ' + c + ' over ' + R.parts) + '.' : (isStack ? 'Strip ' + (act + 1) + ': ' : '') + plural(R.parts, 'part') + ', ' + c + ' shaded.';
        if (say !== lastSay) { live.textContent = say; lastSay = say; }
      }
    }
    function changed(a, extra) { note(a, extra); paint(); emit(); }
    function toggle(r, i, by, force) {
      if (!canShade(r)) return false;
      var R = rows[r], at = R.shaded.indexOf(i), on = force != null ? force : at < 0;
      if (on === (at >= 0)) return false;
      if (on) { R.shaded.push(i); R.shaded.sort(function (a, b) { return a - b; }); } else R.shaded.splice(at, 1);
      act = r; focusAt[r] = i; msg = '';
      changed('shade', { i: i, on: on, by: by });
      return true;
    }
    function shadeStep(d) {
      var R = rows[act]; if (!canShade(act)) return;
      if (d > 0) { for (var i = 0; i < R.parts; i++) if (R.shaded.indexOf(i) < 0) return toggle(act, i, 'button', true); }
      else if (R.shaded.length) toggle(act, R.shaded[R.shaded.length - 1], 'button', false);
    }
    function cutBy(d) {
      if (!canCut(act)) return;
      var R = rows[act], to = stepList(R.parts, d, minP, maxP, denoms); if (to === R.parts) return;
      var from = R.parts, k = !sizes && !(shape === 'rect' && cfg.cut === 'grid') ? recut(R.shaded, from, to) : { shaded: [], kept: !R.shaded.length };
      var wasUnequal = !!sizes;
      R.parts = to; R.shaded = k.shaded; sizes = null; focusAt[act] = 0;
      msg = k.kept ? '' : 'New parts! Shade again.';
      note('parts', { from: from, kept: k.kept, equalized: wasUnequal || undefined });
      build(); emit();
    }
    function equalize() { if (locked || !sizes) return; sizes = null; msg = ''; note('equalize'); build(); emit(); }

    // tap, drag-to-paint, keyboard
    var paintMode = null;
    function partAt(e) { var t = document.elementFromPoint(e.clientX, e.clientY); return t && t.getAttribute && t.getAttribute('data-i') != null && stage.contains(t) ? t : null; }
    stage.addEventListener('pointerdown', function (e) {
      var t = e.target; if (!t.getAttribute || t.getAttribute('data-i') == null || locked) return;
      var r = +t.getAttribute('data-r'), i = +t.getAttribute('data-i');
      if (e.button != null && e.button > 0) return;
      e.preventDefault();
      if (isStack && act !== r && !defs[r].lock) { act = r; paint(true); }
      focusAt[r] = i; try { t.focus({ preventScroll: true }); } catch (x) { }
      if (!canShade(r)) { paint(); return; }
      var on = rows[r].shaded.indexOf(i) < 0;
      toggle(r, i, 'tap', on);
      paintMode = { r: r, on: on, moved: false };
      window.addEventListener('pointermove', onMove); window.addEventListener('pointerup', endPaint); window.addEventListener('pointercancel', endPaint);
    });
    function onMove(e) {
      if (!paintMode) return; var t = partAt(e); if (!t || +t.getAttribute('data-r') !== paintMode.r) return;
      if (toggle(paintMode.r, +t.getAttribute('data-i'), 'drag', paintMode.on)) paintMode.moved = true;
    }
    function endPaint() { paintMode = null; window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', endPaint); window.removeEventListener('pointercancel', endPaint); }
    function focusPart(r, i) { var E = rowEls[r]; if (!E || !E.parts[i]) return; focusAt[r] = i; paint(true); try { E.parts[i].focus({ preventScroll: true }); } catch (x) { } }
    stage.addEventListener('keydown', function (e) {
      var t = e.target; if (!t.getAttribute || t.getAttribute('data-i') == null) return;
      var r = +t.getAttribute('data-r'), i = +t.getAttribute('data-i'), n = rows[r].parts;
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (locked) return; if (!defs[r].lock) act = r; if (!toggle(r, i, 'key')) paint(); return; }
      var ni = null, nr = r;
      if (e.key === 'ArrowRight') ni = Math.min(n - 1, i + 1); else if (e.key === 'ArrowLeft') ni = Math.max(0, i - 1);
      else if (e.key === 'Home') ni = 0; else if (e.key === 'End') ni = n - 1;
      else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && isStack) { nr = clamp(r + (e.key === 'ArrowDown' ? 1 : -1), 0, rows.length - 1); ni = Math.min(rows[nr].parts - 1, Math.floor((i + 0.5) / n * rows[nr].parts)); }
      else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !isStack) ni = clamp(i + (e.key === 'ArrowDown' ? 1 : -1), 0, n - 1);
      if (ni == null) return; e.preventDefault();
      if (nr !== r && !defs[nr].lock) { act = nr; paint(); }
      focusPart(nr, ni);
    });
    stage.addEventListener('focusin', function (e) {
      var t = e.target; if (!t.getAttribute || t.getAttribute('data-i') == null) return;
      var E = rowEls[+t.getAttribute('data-r')]; if (E && E.focus) E.focus.setAttribute('d', t.getAttribute('d'));
      var r = +t.getAttribute('data-r'); if (isStack && act !== r && !locked && !defs[r].lock) { act = r; paint(); }
    });
    stage.addEventListener('focusout', function (e) { var t = e.target; if (!t.getAttribute || t.getAttribute('data-i') == null) return; var E = rowEls[+t.getAttribute('data-r')]; if (E && E.focus) E.focus.setAttribute('d', ''); });

    build(); live.textContent = '';
    var lastW = 0;
    watchSize(stage, function () { var w = stage.clientWidth; if (w && Math.abs(w - lastW) > 1) { lastW = w; build(); } });
    return {
      node: root, get: get, onChange: function (f) { subs.push(f); },
      set: function (s) {
        var ns = fractionState(cfg, s || {});
        if (isStack) { rows = ns.strips.map(function (r) { return { parts: r.parts, shaded: r.shaded.slice() }; }); act = ns.row; }
        else { rows = [{ parts: ns.parts, shaded: ns.shaded.slice() }]; sizes = ns.sizes; }
        focusAt = rows.map(function () { return 0; }); msg = '';
        root.classList.add('shown-me'); build(); paint(); emit();
      },
      lock: function () { locked = true; endPaint(); paint(true); },
      showNumbers: function () { shown = true; paint(); }
    };
  };
  T.fraction.state = fractionState;

  /* ================= number line ================= */
  T.fline = function (cfg) {
    cfg = cfg || {};
    var st0 = flineState(cfg, {}), max = st0.max, parts = st0.parts, k = st0.point ? st0.point.num : null;
    var maxP = clamp(cfg.maxParts || 12, 1, 24), minP = clamp(cfg.minParts || 1, 1, maxP), denoms = cfg.denoms || null;
    var allow = { parts: true, point: true }; if (cfg.allow) for (var q in cfg.allow) allow[q] = cfg.allow[q];
    var readout = cfg.readout || 'live', shown = readout === 'live', peeks = 0, log = [], t0 = Date.now(), subs = [], locked = !!cfg.still, msg = '';
    function get() { return { parts: parts, max: max, point: k == null ? null : { num: k, den: parts }, ticks: max * parts + 1, spaces: max * parts, peeks: peeks, log: log.slice() }; }
    if (cfg.still) return stillTool(FIG.fline(Object.assign({}, cfg, { point: st0.point })), get);
    function emit() { subs.forEach(function (f) { f(get()); }); }
    function note(a, extra) { var e = { a: a, parts: parts, point: k, ms: Date.now() - t0 }; if (extra) for (var x in extra) e[x] = extra[x]; log.push(e); if (log.length > 200) log.shift(); }

    var root = el('div', { 'class': 'g23fl', role: 'group', 'aria-label': 'Number line from 0 to ' + max });
    var stage = el('div', { 'class': 'fl-stage' + (cfg.strip ? ' fl-hasstrip' : '') });
    var pic = el('div', { 'class': 'fl-pic' });
    var pt = el('button', { type: 'button', 'class': 'fl-pt', role: 'slider', 'aria-label': 'The point', 'aria-valuemin': '0' }, [el('i', { 'aria-hidden': 'true' })]);
    stage.appendChild(pic); stage.appendChild(pt);
    var partsN = el('b', { 'class': 'frx-n' });
    var minus = el('button', { type: 'button', 'class': 'frx-btn minus', 'aria-label': 'Fewer spaces', onclick: function () { cutBy(-1); } }, ['−']);
    var plus = el('button', { type: 'button', 'class': 'frx-btn plus', 'aria-label': 'More spaces', onclick: function () { cutBy(1); } }, ['+']);
    var partsBox = el('div', { 'class': 'frx-pm', role: 'group', 'aria-label': 'Equal spaces from 0 to 1' }, [el('span', { 'class': 'frx-lab', text: 'Spaces' }), minus, partsN, plus]);
    var left = el('button', { type: 'button', 'class': 'frx-btn', 'aria-label': 'Move the point back one space', onclick: function () { moveBy(-1, 'button'); } }, ['◀']);
    var right = el('button', { type: 'button', 'class': 'frx-btn', 'aria-label': 'Move the point on one space', onclick: function () { moveBy(1, 'button'); } }, ['▶']);
    var placeBtn = el('button', { type: 'button', 'class': 'frx-tool fl-place', onclick: function () { if (locked || !allow.point) return; k = 0; msg = ''; changed('place', { by: 'button' }); try { pt.focus({ preventScroll: true }); } catch (x) { } } }, ['📍 Place a point']);
    var ptBox = el('div', { 'class': 'frx-pm', role: 'group', 'aria-label': 'Move the point' }, [el('span', { 'class': 'frx-lab', text: 'Point' }), left, right]);
    var peekBtn = el('button', { type: 'button', 'class': 'frx-peek', onclick: function () { shown = !shown; if (shown) peeks++; note('peek', { on: shown }); paint(); emit(); } });
    var ctrl = el('div', { 'class': 'frx-ctrl' }, [partsBox, ptBox, placeBtn]);
    var line1 = el('div', { 'class': 'frx-line1' }), fracBox = el('div', { 'class': 'frx-big' });
    var read = el('div', { 'class': 'frx-read' }, [el('div', { 'class': 'frx-words' }, [line1, readout === 'toggle' ? peekBtn : null]), fracBox]);
    var live = el('div', { 'class': 'sr-only', 'aria-live': 'polite' });
    root.appendChild(stage); root.appendChild(ctrl); root.appendChild(read); root.appendChild(live);
    if (readout === 'hidden') read.classList.add('frx-noread');

    var W = 600, G = null, lastSay = '';
    function N() { return max * parts; }
    function paint(quiet) {
      W = stage.clientWidth || W;
      var o = { W: W, max: max, parts: parts, k: k, labels: cfg.labels, strip: cfg.strip, bands: cfg.bands, hops: cfg.hops, shown: shown };
      G = lineGeo(o); pic.innerHTML = lineSVG(o);
      stage.style.height = (G.H + 4) + 'px';
      pt.hidden = k == null;
      if (k != null) { pt.style.left = (G.x(k / parts) / W * 100) + '%'; pt.style.top = G.y + 'px'; }
      pt.setAttribute('aria-valuemax', String(N())); pt.setAttribute('aria-valuenow', String(k == null ? 0 : k));
      pt.setAttribute('aria-valuetext', k == null ? 'not placed' : shown ? k + ' over ' + parts : plural(k, 'space') + ' from 0');
      pt.disabled = locked || !allow.point; pt.classList.toggle('fl-still', locked || !allow.point);
      partsBox.hidden = allow.parts === false;
      minus.disabled = locked || stepList(parts, -1, minP, maxP, denoms) === parts; plus.disabled = locked || stepList(parts, 1, minP, maxP, denoms) === parts;
      partsN.textContent = shown ? parts : ''; partsN.classList.toggle('blank', !shown);
      ptBox.hidden = !allow.point || k == null; placeBtn.hidden = !allow.point || k != null; placeBtn.disabled = locked;
      left.disabled = locked || k == null || k <= 0; right.disabled = locked || k == null || k >= N();
      root.classList.toggle('locked', locked);
      var w1 = parts === 1 ? 'No cuts yet: 1 space from 0 to 1' : parts + ' equal spaces from 0 to 1' + (max === 2 ? ', ' + N() + ' from 0 to 2' : '');
      line1.textContent = msg || (shown ? w1 : ''); line1.classList.toggle('frx-msg', !!msg);
      fracBox.innerHTML = shown && k != null ? '<span class="frx-at">Point</span>' + fracHTML(k, parts) + (k % parts === 0 ? '<span class="frx-eq">= ' + (k / parts) + '</span>' : '') : '';
      read.classList.toggle('blank', !shown);
      peekBtn.textContent = shown ? 'Hide the numbers' : 'Show the numbers'; peekBtn.hidden = locked && !shown;
      if (!quiet) {
        var say = msg || (shown ? w1 + '.' + (k != null ? ' The point is at ' + k + ' over ' + parts + '.' : '') : plural(N(), 'space') + (k != null ? '. The point is ' + plural(k, 'space') + ' from 0.' : '.'));
        if (say !== lastSay) { live.textContent = say; lastSay = say; }
      }
    }
    function changed(a, extra) { note(a, extra); paint(); emit(); }
    function moveBy(d, by) { if (locked || !allow.point || k == null) return; var v = clamp(k + d, 0, N()); if (v === k) return; k = v; msg = ''; changed('move', { by: by }); }
    function cutBy(d) {
      if (locked || allow.parts === false) return;
      var to = stepList(parts, d, minP, maxP, denoms); if (to === parts) return;
      var from = parts, kept = true;
      if (k != null) { var nk = k * to / from; if (Math.abs(nk - Math.round(nk)) < 1e-9) k = Math.round(nk); else { k = null; kept = false; } }
      parts = to; msg = kept ? '' : 'New spaces! Place the point again.';
      changed('parts', { from: from, kept: kept });
    }
    function tickFrom(e) { var r = stage.getBoundingClientRect(), xv = (e.clientX - r.left) / r.width * W; return clamp(Math.round((xv - G.pad) / G.L * N()), 0, N()); }
    var drag = null;
    stage.addEventListener('pointerdown', function (e) {
      if (locked || !allow.point || (e.button != null && e.button > 0)) return;
      e.preventDefault();
      var fromPt = e.target === pt || pt.contains(e.target), before = k;
      if (!fromPt) { var v = tickFrom(e); if (v !== k) { k = v; msg = ''; changed(before == null ? 'place' : 'move', { by: 'tap' }); } }
      drag = { start: k, moved: false };
      try { pt.focus({ preventScroll: true }); } catch (x) { }
      root.classList.add('fl-dragging');
      window.addEventListener('pointermove', onMove); window.addEventListener('pointerup', endDrag); window.addEventListener('pointercancel', endDrag);
    });
    function onMove(e) { if (!drag) return; var v = tickFrom(e); if (v !== k) { k = v; drag.moved = true; paint(true); } }
    function endDrag() {
      window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', endDrag); window.removeEventListener('pointercancel', endDrag);
      if (!drag) return; var d0 = drag; drag = null; root.classList.remove('fl-dragging');
      if (d0.moved && k !== d0.start) { msg = ''; changed('move', { by: 'drag' }); }
    }
    pt.addEventListener('keydown', function (e) {
      var d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
      if (d) { e.preventDefault(); return moveBy(d, 'key'); }
      if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); if (locked || !allow.point || k == null) return; var v = e.key === 'Home' ? 0 : N(); if (v !== k) { k = v; msg = ''; changed('move', { by: 'key' }); } }
    });

    paint(true); live.textContent = '';
    var lastW = 0;
    watchSize(stage, function () { var w = stage.clientWidth; if (w && Math.abs(w - lastW) > 1) { lastW = w; paint(true); } });
    return {
      node: root, get: get, onChange: function (f) { subs.push(f); },
      set: function (s) { var ns = flineState(cfg, s || {}); parts = ns.parts; k = ns.point ? ns.point.num : null; msg = ''; root.classList.add('shown-me'); paint(); emit(); },
      lock: function () { locked = true; endDrag(); paint(true); },
      showNumbers: function () { shown = true; paint(); }
    };
  };
  T.fline.state = flineState;
})();
