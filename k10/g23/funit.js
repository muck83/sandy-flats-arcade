/* "Find a common unit": a ruler for adding and subtracting fractions with unlike denominators (Grade 5 flagship
   g5-frac-add, 5.NF.1-2). Built from curriculum/k10/MANIPULATIVES-RESEARCH.md, Grade 5: only same-sized units can be
   added, so the student changes the unit of a ruler under the two pieces until it measures both of them exactly. The
   ruler only "snaps" (turns green, splits the pieces into its units and renames them in the equation) when every cut
   of both pieces lands on one of its marks; any other unit leaves red marks where the cuts miss. Same whole, same
   unit: both pieces always sit on one scale (no separate circles).
   Addition lays the second piece end to end after the first; subtraction lays it under the right-hand end of the first
   (take away), and the part left over is the answer. Mixed numbers draw each whole as its own bar; in a subtraction
   that needs more parts (3 1/4 − 1 3/4), tapping a whole (or "Cut a whole") cuts it into parts: 3 1/4 = 2 5/4.

   G23Tools.funit(cfg): { a, b: [n, d] or { w, n, d } (a mixed number), op: '+' | '-', unit (the ruler's starting
     denominator, default the first of units), units (allowed rulers, default 1 to 24; − / + step through them, and so
     does dragging along the ruler or the arrow keys), max (wholes on the scale, default enough for the pieces),
     readout: 'live' (the renamed equation and its result) | 'hidden' (renamed with ? for every numerator, no result),
     allow: { unit (true), regroup (false) }, regrouped (wholes already cut), still: true }
     get() -> { op, a, b, unit, fits, common (the least common denominator), smallest (fits with the least one),
       aUnits, bUnits (each piece in ruler units, null unless it fits), result (a ± b in units, or null), aFrac, bFrac
       (the fraction parts in units), needRegroup (a subtraction whose first fraction part is smaller), regrouped,
       ready (fits, and regrouped when it needs to be), peeks, log }
   Returns { node, get(), set(state), lock(), onChange(fn), showNumbers() }; the log records each change (ms since start).
   G23Tools.funit.state(cfg, example) is the pure function set(example) uses; g23/tools/validate.js loads it.
   G23Fig.funit(opts): a still picture (HTML string). opts: { a, b, op, unit (null: no ruler), regrouped, eq (true:
     the equation with the renamed fractions and the result; 'hide': renamed with ?; 'plain': the two fractions only;
     false), bracket (default true: a "?" over the total, or in the gap left by a take-away), width, alt }.
     It never prints the answer unless eq is true.
   No DOM work happens at load time, so the validator can load this file in node. */
(function () {
  'use strict';
  var INK = '#1F2A37', ACOL = '#7FA9D6', BCOL = '#EDB25E', PAPER = '#fff', GOOD = '#2E7D4F', BAD = '#B3261E', MUTE = '#56606E', B1 = '#E3EFFB', B2 = '#FFF1D2';
  var ORD = ['', 'whole', 'half', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth', 'thirteenth', 'fourteenth', 'fifteenth', 'sixteenth', 'seventeenth', 'eighteenth', 'nineteenth', 'twentieth', 'twenty-first', 'twenty-second', 'twenty-third', 'twenty-fourth'];
  function ordP(d) { var o = ORD[d] || (d + 'th'); return d === 2 ? 'halves' : o + 's'; }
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
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function lcm(a, b) { return a / gcd(a, b) * b; }
  function norm(x) { if (Array.isArray(x)) return { w: 0, n: +x[0] || 0, d: +x[1] || 1 }; x = x || {}; return { w: +x.w || 0, n: +x.n || 0, d: +x.d || 1 }; }
  function val(p) { return p.w + p.n / p.d; }
  function den(p) { return p.n ? p.d : 1; } // a whole number needs no unit
  function unitList(cfg) { var L = cfg.units ? cfg.units.slice() : []; if (!L.length) for (var i = 1; i <= (cfg.maxUnit || 24); i++) L.push(i); return L.map(Number).sort(function (a, b) { return a - b; }); }

  /* ================= pure state ================= */
  function funitState(cfg, s) {
    cfg = cfg || {}; s = s || {};
    var a = norm(cfg.a), b = norm(cfg.b), op = cfg.op === '-' ? '-' : '+', L = unitList(cfg);
    var unit = s.unit != null ? +s.unit : cfg.unit != null ? +cfg.unit : L[0];
    var regrouped = Math.max(0, Math.min(a.w, s.regrouped != null ? +s.regrouped : +cfg.regrouped || 0));
    var fits = unit > 0 && unit % den(a) === 0 && unit % den(b) === 0, common = lcm(den(a), den(b));
    function units(p) { return (p.w * p.d + p.n) * unit / p.d; }
    var aU = fits ? units(a) : null, bU = fits ? units(b) : null;
    var needRegroup = op === '-' && a.n * b.d < b.n * a.d;
    return { op: op, a: a, b: b, unit: unit, fits: fits, common: common, smallest: fits && unit === common,
      aUnits: aU, bUnits: bU, result: fits ? (op === '+' ? aU + bU : aU - bU) : null,
      aFrac: fits ? a.n * unit / a.d : null, bFrac: fits ? b.n * unit / b.d : null,
      needRegroup: needRegroup, regrouped: regrouped, ready: fits && (!needRegroup || regrouped > 0), peeks: 0, log: [] };
  }

  /* ================= writing fractions ================= */
  function frac(n, d, cls) { return '<span class="fr-frac' + (cls ? ' ' + cls : '') + '"><b>' + n + '</b><i>' + d + '</i></span>'; }
  function mixed(w, n, d, cls) { // w and n may be '?'
    if (w && n !== 0) return '<span class="fu-mix' + (cls ? ' ' + cls : '') + '"><span class="fu-w">' + w + '</span>' + frac(n, d) + '</span>';
    if (w && n === 0) return '<span class="fu-w' + (cls ? ' ' + cls : '') + '">' + w + '</span>';
    return frac(n, d, cls);
  }
  // the equation: the pieces, then (when the ruler fits) the renamed pieces, then the result
  function eqHTML(st, mode) {
    var a = st.a, b = st.b, sym = st.op === '+' ? ' + ' : ' − ', out = mixed(a.w, a.n, a.d) + sym + mixed(b.w, b.n, b.d);
    if (mode === 'plain' || !st.fits) return out;
    var u = st.unit, hide = mode === 'hide', q = function (x) { return hide ? '?' : x; };
    var aw = a.w, an = st.aFrac;
    var renamedA = mixed(aw, q(an), u), renamedB = mixed(b.w, q(st.bFrac), u);
    var same = an === a.n && u === a.d && st.bFrac === b.n && u === b.d;
    if (!same) out += ' = ' + renamedA + sym + renamedB;
    if (st.op === '-' && st.needRegroup && st.regrouped > 0) { aw = a.w - st.regrouped; an = st.aFrac + st.regrouped * u; out += ' = ' + mixed(aw, q(an), u) + sym + renamedB; }
    if (hide || (st.op === '-' && st.needRegroup && !st.regrouped)) return out;
    var W = st.op === '+' ? a.w + b.w : aw - b.w, N = st.op === '+' ? st.aFrac + st.bFrac : an - st.bFrac;
    if (W < 0 || N < 0) return out;
    out += ' = <b class="fu-res">' + (W || N ? mixed(W, N, u) : '0') + '</b>';
    if (N >= u && N > 0) { var W2 = W + Math.floor(N / u), N2 = N % u; out += ' = <b class="fu-res">' + mixed(W2, N2, u) + '</b>'; }
    return out;
  }
  function missing(st) { // which pieces the ruler does not fit
    var out = []; if (st.unit % den(st.a)) out.push(ordP(den(st.a))); if (st.unit % den(st.b) && ordP(den(st.b)) !== out[0]) out.push(ordP(den(st.b)));
    return out;
  }

  /* ================= drawing ================= */
  function geo(st, W, o) {
    var a = st.a, b = st.b, va = val(a), vb = val(b), top = st.op === '+' ? va + vb : va;
    var max = o.max || Math.max(1, Math.ceil(top - 1e-9)), pad = 20, L = W - 2 * pad;
    var rowH = 42, yBr = st.op === '+' && o.bracket !== false ? 30 : 6, yA = yBr + 6, yB = st.op === '-' ? yA + rowH + 10 : null;
    var bot = (yB != null ? yB : yA) + rowH, yR = o.ruler ? bot + 30 : null, rH = 30;
    var H = o.ruler ? yR + rH + 30 : bot + (o.labels !== false ? (o.halves ? 46 : 34) : 10);
    return { W: W, H: H, max: max, pad: pad, L: L, rowH: rowH, yBr: yBr, yA: yA, yB: yB, yR: yR, rH: rH, x: function (v) { return pad + v / max * L; } };
  }
  function svgFrac(x, y, n, d, s, col) {
    return '<g transform="translate(' + f1(x) + ' ' + f1(y) + ')" font-size="' + s + '" font-weight="900" text-anchor="middle" fill="' + (col || INK) + '" pointer-events="none">' +
      '<text y="' + f1(-s * 0.22) + '">' + n + '</text><line x1="' + f1(-s * 0.5) + '" x2="' + f1(s * 0.5) + '" stroke="' + (col || INK) + '" stroke-width="2"/><text y="' + f1(s * 0.92) + '">' + d + '</text></g>';
  }
  // the parts of a piece from x0 (in wholes): each whole as one bar (or cut, when regrouped), then n parts of 1/d
  function parts(p, x0, cut) {
    var out = [], v = x0, i, j;
    for (i = 0; i < p.w; i++) {
      var k = p.w - i <= cut ? p.d : 1;
      for (j = 0; j < k; j++) { out.push({ a: v + j / k, b: v + (j + 1) / k, d: k, whole: k === 1, w: i, cut: k > 1 }); }
      v += 1;
    }
    for (i = 0; i < p.n; i++) out.push({ a: v + i / p.d, b: v + (i + 1) / p.d, d: p.d });
    return out;
  }
  function onTick(v, u) { var k = v * u; return Math.abs(k - Math.round(k)) < 1e-7; }
  // the whole picture as an SVG string. o: { ruler, bracket, labels, max, shown (result value in the bracket), live }
  function svg(st, W, o) {
    var g = geo(st, W, o), x = g.x, out = '', a = st.a, b = st.b, va = val(a), vb = val(b), u = st.unit;
    out += '<svg class="fu-svg" viewBox="0 0 ' + f1(W) + ' ' + g.H + '" width="100%"' + (o.fluid ? ' style="max-width:' + f1(W) + 'px"' : ' height="' + g.H + '"') + (o.live ? ' role="img" aria-label="' + (o.alt || 'Two fraction pieces above a ruler') + '"' : ' aria-hidden="true"') + '>';
    var pa = parts(a, 0, st.op === '-' ? st.regrouped : 0), pb = parts(b, st.op === '+' ? va : va - vb, 0);
    function row(list, y, col, who) {
      var s = '';
      list.forEach(function (p, i) {
        var x1 = x(p.a), x2 = x(p.b), w = x2 - x1;
        s += '<rect class="fu-part' + (p.whole && o.regroup && who === 'a' ? ' fu-whole' : '') + '"' + (p.whole && who === 'a' ? ' data-w="' + p.w + '"' : '') + ' x="' + f1(x1) + '" y="' + y + '" width="' + f1(w) + '" height="' + g.rowH + '" fill="' + (p.cut ? '#B9D3EE' : col) + '" stroke="' + INK + '" stroke-width="2.5"/>';
        // the ruler's units inside the part, once the ruler fits (the renaming made visible)
        if (st.fits && o.ruler && !p.whole && u > p.d && (u % p.d === 0)) { var m = u / p.d; for (var j = 1; j < m; j++) { var xx = x(p.a + j / u); s += '<line x1="' + f1(xx) + '" x2="' + f1(xx) + '" y1="' + (y + 3) + '" y2="' + (y + g.rowH - 3) + '" stroke="' + INK + '" stroke-opacity=".55" stroke-width="1.5" stroke-dasharray="4 3"/>'; } }
        if (p.whole) { if (w >= 22) s += '<text x="' + f1((x1 + x2) / 2) + '" y="' + (y + g.rowH / 2 + 8) + '" text-anchor="middle" font-size="22" font-weight="900" fill="' + INK + '" pointer-events="none">1</text>'; }
        else if (w >= 26) s += svgFrac((x1 + x2) / 2, y + g.rowH / 2 - 2, 1, p.d, w >= 38 ? 15 : 12);
      });
      return s;
    }
    // the answer: a bracket over the total, or the gap a take-away leaves
    if (st.op === '+' && o.bracket !== false) {
      var bx1 = x(0), bx2 = x(va + vb), by = g.yBr - 4;
      out += '<path d="M' + f1(bx1) + ' ' + (by + 8) + ' V' + by + ' H' + f1(bx2) + ' V' + (by + 8) + '" fill="none" stroke="' + GOOD + '" stroke-width="2.5"/>';
      out += '<rect x="' + f1((bx1 + bx2) / 2 - 18) + '" y="' + (by - 13) + '" width="36" height="22" rx="8" fill="#fff"/><text x="' + f1((bx1 + bx2) / 2) + '" y="' + (by + 5) + '" text-anchor="middle" font-size="18" font-weight="900" fill="' + GOOD + '">?</text>';
    }
    out += row(pa, g.yA, ACOL, 'a');
    if (st.op === '+') out += row(pb, g.yA, BCOL, 'b');
    else {
      out += row(pb, g.yB, BCOL, 'b');
      var gx1 = x(0), gx2 = x(va - vb);
      if (gx2 - gx1 > 4 && o.bracket !== false) {
        out += '<rect x="' + f1(gx1 + 2) + '" y="' + (g.yB + 2) + '" width="' + f1(gx2 - gx1 - 4) + '" height="' + (g.rowH - 4) + '" rx="6" fill="none" stroke="' + GOOD + '" stroke-width="2.5" stroke-dasharray="6 4"/>';
        if (gx2 - gx1 > 26) out += '<text x="' + f1((gx1 + gx2) / 2) + '" y="' + (g.yB + g.rowH / 2 + 7) + '" text-anchor="middle" font-size="20" font-weight="900" fill="' + GOOD + '">?</text>';
      }
      // a take-away mark over the part of the first piece that goes
      out += '<line x1="' + f1(x(va - vb)) + '" x2="' + f1(x(va)) + '" y1="' + (g.yA + g.rowH + 5) + '" y2="' + (g.yA + g.rowH + 5) + '" stroke="' + BAD + '" stroke-width="3"/>';
    }
    if (o.ruler) {
      var yR = g.yR, N = g.max * u, sp = g.L / N, j;
      for (j = 0; j < N; j++) out += '<rect x="' + f1(x(j / u)) + '" y="' + yR + '" width="' + f1(sp) + '" height="' + g.rH + '" fill="' + (j % 2 ? B2 : B1) + '" stroke="' + MUTE + '" stroke-width="1"/>';
      if (sp >= 30 && u > 1) for (j = 0; j < N; j++) out += svgFrac(x((j + 0.5) / u), yR + g.rH / 2 - 2, 1, u, sp >= 40 ? 13 : 11, MUTE);
      out += '<rect x="' + f1(x(0)) + '" y="' + yR + '" width="' + f1(g.L) + '" height="' + g.rH + '" fill="none" stroke="' + (st.fits ? GOOD : INK) + '" stroke-width="' + (st.fits ? 3.5 : 2) + '"/>';
      for (j = 0; j <= g.max; j++) out += '<text x="' + f1(x(j)) + '" y="' + (yR + g.rH + 22) + '" text-anchor="middle" font-size="18" font-weight="900" fill="' + INK + '">' + j + '</text>';
      // every cut of both pieces, joined to the ruler: green when it lands on a mark, red when it misses
      var cuts = {}, top2 = st.op === '+' ? g.yA + g.rowH : g.yB + g.rowH;
      pa.concat(pb).forEach(function (p) { [p.a, p.b].forEach(function (v) { cuts[v.toFixed(6)] = v; }); });
      Object.keys(cuts).forEach(function (k) {
        var v = cuts[k], ok = onTick(v, u), xx = x(v), y0 = top2;
        out +='<line x1="' + f1(xx) + '" x2="' + f1(xx) + '" y1="' + (y0 + 2) + '" y2="' + (yR - 1) + '" stroke="' + (ok ? GOOD : BAD) + '" stroke-width="2.5"' + (ok ? '' : ' stroke-dasharray="4 3"') + '/>';
        if (!ok) out += '<g transform="translate(' + f1(xx) + ' ' + (yR - 10) + ')" stroke="' + BAD + '" stroke-width="3" stroke-linecap="round"><line x1="-5" y1="-5" x2="5" y2="5"/><line x1="-5" y1="5" x2="5" y2="-5"/></g>';
      });
    } else if (o.labels !== false) {
      var yl = (g.yB != null ? g.yB : g.yA) + g.rowH;
      out += '<line x1="' + f1(x(0)) + '" x2="' + f1(x(g.max)) + '" y1="' + (yl + 8) + '" y2="' + (yl + 8) + '" stroke="' + MUTE + '" stroke-width="2"/>';
      for (var w = 0; w <= g.max; w++) out += '<line x1="' + f1(x(w)) + '" x2="' + f1(x(w)) + '" y1="' + (yl + 2) + '" y2="' + (yl + 14) + '" stroke="' + MUTE + '" stroke-width="2.5"/><text x="' + f1(x(w)) + '" y="' + (yl + 30) + '" text-anchor="middle" font-size="16" font-weight="900" fill="' + MUTE + '">' + w + '</text>';
      if (o.halves) for (var hv = 1; hv < 2 * g.max; hv += 2) out += '<line x1="' + f1(x(hv / 2)) + '" x2="' + f1(x(hv / 2)) + '" y1="' + (yl + 4) + '" y2="' + (yl + 12) + '" stroke="' + MUTE + '" stroke-width="2"/>' + svgFrac(x(hv / 2), yl + 26, hv, 2, 12, MUTE);
    }
    return out + '</svg>';
  }

  /* ================= still picture ================= */
  var FIG = {
    funit: function (opts) {
      opts = opts || {};
      var ruler = opts.unit != null, st = funitState({ a: opts.a, b: opts.b, op: opts.op, unit: ruler ? opts.unit : 1, regrouped: opts.regrouped }, {});
      var eq = opts.eq === true ? eqHTML(st, 'live') : opts.eq === 'hide' ? eqHTML(st, 'hide') : opts.eq === 'plain' ? eqHTML(st, 'plain') : '';
      var alt = opts.alt || 'Two fraction pieces on one scale' + (ruler ? ', above a ruler cut in ' + ordP(st.unit) : '');
      return '<div class="fu-fig" role="img" aria-label="' + alt + '">' + svg(st, opts.width || 560, { ruler: ruler, bracket: opts.bracket, labels: opts.labels, halves: opts.halves, max: opts.max, fluid: true }) + (eq ? '<div class="fu-eq">' + eq + '</div>' : '') + '</div>';
    }
  };
  function mergeFig() { var F = window.G23Fig = window.G23Fig || {}; F.funit = FIG.funit; }
  mergeFig();
  if (typeof document !== 'undefined' && document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mergeFig);

  /* ================= the tool ================= */
  var T = window.G23Tools = window.G23Tools || {};
  T.funit = function (cfg) {
    cfg = cfg || {};
    var L = unitList(cfg), st0 = funitState(cfg, {}), unit = st0.unit, regrouped = st0.regrouped;
    var allow = { unit: true, regroup: false }; if (cfg.allow) for (var q in cfg.allow) allow[q] = cfg.allow[q];
    var readout = cfg.readout || 'live', shown = readout === 'live', log = [], t0 = Date.now(), subs = [], locked = !!cfg.still, peeks = 0;
    function get() { var s = funitState(cfg, { unit: unit, regrouped: regrouped }); s.peeks = peeks; s.log = log.slice(); return s; }
    if (cfg.still) {
      var sn = el('div', { 'class': 'g23fu still', html: FIG.funit({ a: cfg.a, b: cfg.b, op: cfg.op, unit: cfg.unit, regrouped: cfg.regrouped, eq: cfg.eq, bracket: cfg.bracket, halves: cfg.halves, max: cfg.max }) });
      return { node: sn, get: get, onChange: function () { }, lock: function () { }, set: function () { }, showNumbers: function () { } };
    }
    function emit() { var s = get(); subs.forEach(function (f) { f(s); }); }
    function note(a, extra) { var e = { a: a, unit: unit, ms: Date.now() - t0 }; if (extra) for (var k in extra) e[k] = extra[k]; log.push(e); if (log.length > 200) log.shift(); }
    var root = el('div', { 'class': 'g23fu', role: 'group', 'aria-label': 'Find a common unit' });
    var stage = el('div', { 'class': 'fu-stage', tabindex: '0', 'aria-label': 'The pieces and the ruler. Left and right arrows change the ruler.' });
    var minus = el('button', { type: 'button', 'class': 'fu-btn minus', 'aria-label': 'Bigger units (fewer marks)', onclick: function () { step(-1, 'button'); } }, ['−']);
    var plus = el('button', { type: 'button', 'class': 'fu-btn plus', 'aria-label': 'Smaller units (more marks)', onclick: function () { step(1, 'button'); } }, ['+']);
    var uBox = el('span', { 'class': 'fu-u' });
    var cutBtn = el('button', { type: 'button', 'class': 'fu-tool', onclick: function () { regroup('button'); } }, ['✂ Cut a whole']);
    var ctrl = el('div', { 'class': 'fu-ctrl' }, [el('div', { 'class': 'fu-pm', role: 'group', 'aria-label': 'Ruler unit' }, [el('span', { 'class': 'fu-lab', text: 'Ruler' }), minus, uBox, plus]), cutBtn]);
    var eqLine = el('div', { 'class': 'fu-eq' }), msgLine = el('div', { 'class': 'fu-msg' });
    var read = el('div', { 'class': 'fu-read' }, [eqLine, msgLine]);
    var live = el('div', { 'class': 'sr-only', 'aria-live': 'polite' });
    root.appendChild(stage); root.appendChild(ctrl); root.appendChild(read); root.appendChild(live);
    var Wd = 600, lastMsg = '';
    function paint() {
      var s = get(), w = stage.clientWidth || Wd; Wd = w;
      stage.innerHTML = svg(s, Math.max(260, w - 4), { ruler: true, regroup: allow.regroup && !locked, live: true });
      uBox.innerHTML = unit === 1 ? '<span class="fu-uw">wholes</span>' : frac(1, unit) + '<small>' + ordP(unit) + '</small>';
      minus.disabled = locked || !allow.unit || L.indexOf(unit) <= 0; plus.disabled = locked || !allow.unit || L.indexOf(unit) >= L.length - 1;
      ctrl.firstChild.hidden = !allow.unit;
      cutBtn.hidden = !(allow.regroup && s.op === '-' && s.a.w > 0); cutBtn.disabled = locked || regrouped >= s.a.w || !s.needRegroup;
      eqLine.innerHTML = eqHTML(s, shown ? 'live' : 'hide');
      var m;
      if (!s.fits) m = unit === 1 ? 'Choose a ruler that fits both pieces.' : cap(ordP(unit)) + ' do not fit the ' + missing(s).join(' or the ') + ' exactly.';
      else if (s.needRegroup && !regrouped) m = allow.regroup ? 'It fits, but there are not enough ' + ordP(unit) + ' to take away. Cut a whole.' : 'It fits! Both pieces are in ' + ordP(unit) + ' now.';
      else m = '✓ ' + cap(ordP(unit)) + ' fit both pieces.';
      msgLine.textContent = m; msgLine.className = 'fu-msg ' + (s.fits ? 'ok' : 'no');
      root.classList.toggle('fits', s.fits); root.classList.toggle('locked', locked);
      if (m !== lastMsg) { live.textContent = m; lastMsg = m; }
      [].forEach.call(stage.querySelectorAll('.fu-whole'), function (r) { r.addEventListener('click', function () { regroup('tap'); }); });
    }
    function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
    function step(d, by) {
      if (locked || !allow.unit) return; var i = L.indexOf(unit); if (i < 0) i = 0;
      var j = Math.max(0, Math.min(L.length - 1, i + d)); if (L[j] === unit) return;
      unit = L[j]; var s = get(); note('unit', { fits: s.fits, by: by }); paint(); emit();
    }
    function regroup(by) {
      var s = get(); if (locked || !allow.regroup || s.op !== '-' || regrouped >= s.a.w || !s.needRegroup) return;
      regrouped++; note('regroup', { by: by }); paint(); emit();
    }
    // drag along the stage: about 40 px per step (right: smaller units)
    var drag = null;
    stage.addEventListener('pointerdown', function (e) { if (locked || !allow.unit || (e.target && e.target.classList && e.target.classList.contains('fu-whole'))) return; drag = { x: e.clientX, moved: 0 }; });
    window.addEventListener('pointermove', function (e) { if (!drag) return; var dx = e.clientX - drag.x; if (Math.abs(dx) >= 40) { step(dx > 0 ? 1 : -1, 'drag'); drag.x = e.clientX; drag.moved++; } });
    window.addEventListener('pointerup', function () { drag = null; });
    stage.addEventListener('keydown', function (e) { var d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (d) { e.preventDefault(); step(d, 'key'); } });
    paint();
    watchSize(stage, function () { var w = stage.clientWidth; if (w && Math.abs(w - Wd) > 1) paint(); });
    return {
      node: root, get: get, onChange: function (f) { subs.push(f); },
      set: function (s) { var ns = funitState(cfg, s || {}); unit = ns.unit; regrouped = ns.regrouped; root.classList.add('shown-me'); note('set'); paint(); emit(); },
      lock: function () { locked = true; drag = null; paint(); },
      showNumbers: function () { if (!shown) { shown = true; paint(); } }
    };
  };
  T.funit.state = funitState;
  T.funit.eq = function (st, mode) { return eqHTML(st, mode); };
})();
