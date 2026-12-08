/* Ratio tools for the Grade 6 flagship (g6-ratios, 6.RP.1-3), built from the Grade 6 section of
   curriculum/k10/MANIPULATIVES-RESEARCH.md: tape diagram -> double number line -> ratio table -> graph through (0, 0).

   G23Tools.dnl(cfg): a double number line. Two aligned lines carry the two quantities of one batch (a composed unit,
     e.g. 2 cups lemon : 3 cups water). The only way to make the lines longer is to add a WHOLE batch, so the additive
     "build-up by equal differences" (2 : 3, 4 : 5, ...) cannot be made. Splitting each batch into k equal pieces puts
     ticks between (for a unit rate: the tick where one quantity is 1). Each tick on the top line has its partner
     straight below it; picking a tick picks the pair. The equation under the lines follows every move
     (2 : 3 × 4 = 8 : 12; 12 : 4 ÷ 4 = 3 : 1).
     cfg: { a, b (one batch: top and bottom amounts), names (['lemon (cups)', 'water (cups)']), batches (start, default
       1), max (most batches, default 8), split (start, default 1), splits ([1..6] allowed splits), view (the line shows at
       least this many batches, default 4), sel (a top value picked at the start), readout: 'live' | 'hidden' (hidden: the
       bottom numbers show ? except 0 and the first batch, until showNumbers()), allow: { batch, split, select }, still,
       units (['m', 'cm']: unit-conversion wording for g5-convert; the equation reads 1 m = 100 cm, × 3, 3 m = 300 cm,
       a decimal multiplier is written × 2.5, and the buttons and spoken text say "Add 1 m"), labels ({ batch, split }:
       the control labels; with units they default to the top unit and "Split each m into") }
       Without units (and labels) the tool looks and speaks exactly as before.
     get() -> { a, b, batches, split, marks: [{ j, top, bot }], n, end: { top, bot }, unit: { top, bot } (one piece),
       sel: { top, bot } | null, peeks, log }
     log entries: { a: 'batch', n, by } { a: 'split', k, by } { a: 'sel', top, by }, each with ms since the tool was made.
   G23Tools.rtable(cfg): a ratio table with a linked graph. Pick one row and multiply or divide it (×2, ÷3, ...), or
     pick two rows and add them; every new row is a new point on the graph, and all of them lie on one line through
     (0, 0). Division is only offered when it gives whole numbers.
     cfg: { a, b (the first row), names (['spoons of tea', 'cups of water']), rows (extra starting rows), ops (default
       ['×2', '×3', '×5', '×10', '÷2', '÷3', 'add']), maxRows (default 6), graph (default true), still }
     get() -> { a, b, rows: [[x, y], ...], n, last, equivalent (every row is a multiple of the first), sel, peeks, log }
   Each returns { node, get(), set(state), lock(), onChange(fn), showNumbers() }. G23Tools.dnl.state(cfg, example) and
   G23Tools.rtable.state(cfg, example) are the pure functions that set(example) uses; g23/tools/validate.js loads them.
   Still pictures (HTML strings), shared by the lesson and Practice to 100; none prints a hidden value:
   G23Fig.dnl(o): a double number line. o: { fit (thin labels by their own width; used by g5-convert), a, b, names, pairs ([[top, bottom, topLabel?, bottomLabel?], ...]: labelled
     tick pairs placed by their top value; a label '?' or '' overrides the number), or batches / split (ticks like the
     tool), hideBot ([top values whose bottom shows ?]), sel (top value to ring), scale (top value at the right end),
     suffix (['', '%']), width, alt }
   G23Fig.dnlTape(o): a tape diagram. o: { rows: [{ name, n }], unit (number or '?' written in every box, or ''),
     right ([labels at the end of each row]), total (a brace over all rows, e.g. 'total 48' or '?'), width, alt }
   G23Fig.dnlTable(o): a ratio table. o: { names, rows ([[x, y]...], '?' allowed), ops ([{ from, to, txt }]: the same
     arrow on both columns), hi (row index to shade), width, alt }
   G23Fig.dnlGraph(o): a graph in the first quadrant. o: { pts ([[x, y], ...]), xmax, ymax, xstep, ystep, names
     ([x name, y name]), line (true: the line through (0, 0) and the points; ratio [a, b] sets its direction, default the first point), letters (['A', 'B', ...] instead of
     coordinates), coords (true: write (x, y) beside each point), guide ([x, y]: dashed guides to a point, the y given or
     '?'), width, alt }
   No DOM work happens at load time, so the validator can load this file in node. */
(function () {
  'use strict';
  var W0 = typeof window !== 'undefined' ? window : {};
  var INK = '#1F2A37', TOP = '#2F6F9F', BOT = '#B5651D', MUTE = '#56606E', PT = '#B3261E', GOOD = '#2E7D4F', GRID = '#DCE2EA', PAPER = '#fff';
  function r6(x) { return Math.round(x * 1e6) / 1e6; }
  function f1(x) { return (Math.round(x * 10) / 10).toString(); }
  function fmt(x) { if (x == null) return ''; if (typeof x === 'string') return x; return String(Math.round(x * 100) / 100); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function txt(x, y, s, o) { o = o || {}; return '<text x="' + f1(x) + '" y="' + f1(y) + '" text-anchor="' + (o.anchor || 'middle') + '" font-size="' + (o.size || 17) + '" font-weight="' + (o.weight || 900) + '" fill="' + (o.fill || INK) + '"' + (o.halo ? ' paint-order="stroke" stroke="#fff" stroke-width="4" stroke-linejoin="round"' : '') + '>' + esc(s) + '</text>'; }
  function el(tag, a, kids) {
    var e = document.createElement(tag);
    if (a) for (var k in a) { var v = a[k]; if (v == null || v === false) continue; if (k === 'text') e.textContent = v; else if (k === 'html') e.innerHTML = v; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v); }
    (kids || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  function watchSize(node, fn) {
    if (W0.ResizeObserver) new ResizeObserver(function () { fn(); }).observe(node); else W0.addEventListener('resize', fn);
    var tries = 0; (function first() { if (node.isConnected && node.clientWidth) fn(); else if (tries++ < 120) requestAnimationFrame(first); })();
  }
  function niceMax(x) { if (x <= 5) return 5; if (x <= 10) return 10; var m = 1; while (m * 10 <= x) m *= 10; var F = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]; for (var i = 0; i < F.length; i++) if (F[i] * m >= x - 1e-9) return F[i] * m; return 10 * m; }
  function niceStep(max) { var t = max / 6, m = 1; while (m * 10 <= t) m *= 10; var F = [1, 2, 2.5, 5, 10]; for (var i = 0; i < F.length; i++) if (F[i] * m >= t - 1e-9) return F[i] * m; return 10 * m; }

  /* ================= double number line: pure state ================= */
  function splitList(cfg) {
    var out = [];
    (cfg.splits || [1, 2, 3, 4, 5, 6]).concat([cfg.split || 1]).forEach(function (k) { k = Math.round(+k); if (k >= 1 && out.indexOf(k) < 0) out.push(k); });
    return out.sort(function (x, y) { return x - y; });
  }
  function dnlState(cfg, s) {
    cfg = cfg || {}; s = s || {};
    var a = +cfg.a || 1, b = +cfg.b || 1, max = cfg.max || 8, list = splitList(cfg);
    var n = s.batches != null ? Math.round(+s.batches) : (cfg.batches || 1); n = Math.max(1, Math.min(max, n));
    var k = s.split != null ? Math.round(+s.split) : (cfg.split || 1); if (list.indexOf(k) < 0) k = cfg.split || 1;
    var marks = [], j;
    for (j = 0; j <= n * k; j++) marks.push({ j: j, top: r6(a * j / k), bot: r6(b * j / k) });
    var want = s.sel !== undefined ? s.sel : cfg.sel, sel = null;
    if (want && typeof want === 'object') want = want.top;
    if (want != null) marks.forEach(function (m) { if (Math.abs(m.top - want) < 1e-9) sel = { top: m.top, bot: m.bot }; });
    return { a: a, b: b, batches: n, split: k, marks: marks, n: marks.length, end: { top: r6(a * n), bot: r6(b * n) }, unit: { top: r6(a / k), bot: r6(b / k) }, sel: sel, peeks: 0, log: [] };
  }

  /* ================= double number line: drawing ================= */
  // o: { W, scale, pairs: [{ top, bot, tl, bl, heavy }], names, sel, suffix, dense }
  function dnlSVG(o) {
    var W = o.W || 560, padL = 22, padR = 30, L = W - padL - padR, nameH = o.names ? 20 : 0;
    var topY = nameH + 44, botY = topY + 58, H = botY + 46 + (o.names ? 18 : 0), out = '', sc = o.scale || 1;
    function X(v) { return padL + v / sc * L; }
    var suf = o.suffix || ['', ''];
    // the selected column
    if (o.sel != null) { var xs = X(o.sel); out += '<rect x="' + f1(xs - 22) + '" y="' + (topY - 40) + '" width="44" height="' + (botY - topY + 80) + '" rx="10" fill="#FCE8E6" stroke="' + PT + '" stroke-width="2"/>'; }
    [[topY, TOP], [botY, BOT]].forEach(function (r) {
      out += '<line x1="' + padL + '" x2="' + f1(W - padR + 14) + '" y1="' + r[0] + '" y2="' + r[0] + '" stroke="' + r[1] + '" stroke-width="4"/>';
      out += '<path d="M' + f1(W - padR + 22) + ' ' + r[0] + ' l-10 -7 v14 Z" fill="' + r[1] + '"/>';
    });
    // labels are thinned when the ticks are close together: every heavy tick, the selected one and any '?' keep theirs
    var minGap = 34, lastX = -1e9;
    // o.fit (g5-convert): thin by each label's own width instead, so long labels (2500, 3000) never touch; the ends, the
    // selected tick and any '?' always keep theirs, and a thinned label also keeps clear of the next one that must show
    var vis = null;
    if (o.fit) {
      var lab = function (p, k) { return k ? (p.bl != null ? p.bl : fmt(p.bot) + (p.bot ? suf[1] : '')) : (p.tl != null ? p.tl : fmt(p.top) + (p.top ? suf[0] : '')); };
      var half = function (p) { var n = Math.max(String(lab(p, 0)).length, String(lab(p, 1)).length); return n * (n > 4 ? 16 : 17) * 0.31 + 3; };
      var mustAt = o.pairs.map(function (p, i) { return (o.sel != null && Math.abs(p.top - o.sel) < 1e-9) || lab(p, 0) === '?' || lab(p, 1) === '?' || i === 0 || i === o.pairs.length - 1; });
      var px = o.pairs.map(function (p) { return X(p.top); }), prev = -1;
      vis = o.pairs.map(function (p, i) {
        if (mustAt[i]) { prev = i; return true; }
        var nx = -1; for (var j = i + 1; j < o.pairs.length; j++) if (mustAt[j]) { nx = j; break; }
        var ok = (prev < 0 || px[i] - px[prev] >= half(o.pairs[prev]) + half(p) + 4) && (nx < 0 || px[nx] - px[i] >= half(o.pairs[nx]) + half(p) + 4);
        if (ok) prev = i; return ok;
      });
      // the last label gives way to a selected tick or a '?' just before it
      var last = o.pairs.length - 1, lp = o.pairs[last];
      if (last > 0 && !(o.sel != null && Math.abs(lp.top - o.sel) < 1e-9) && lab(lp, 0) !== '?' && lab(lp, 1) !== '?') {
        for (var pv = last - 1; pv >= 0 && !vis[pv]; pv--) { }
        if (pv >= 0 && px[last] - px[pv] < half(o.pairs[pv]) + half(lp) + 4) vis[last] = false;
      }
    }
    o.pairs.forEach(function (p, i) {
      var x = X(p.top), heavy = p.heavy !== false, t = heavy ? 13 : 8, isSel = o.sel != null && Math.abs(p.top - o.sel) < 1e-9;
      out += '<line x1="' + f1(x) + '" x2="' + f1(x) + '" y1="' + (topY + t) + '" y2="' + (botY - t) + '" stroke="' + GRID + '" stroke-width="1.5" stroke-dasharray="4 4"/>';
      out += '<line x1="' + f1(x) + '" x2="' + f1(x) + '" y1="' + (topY - t) + '" y2="' + (topY + t) + '" stroke="' + TOP + '" stroke-width="' + (heavy ? 3.5 : 2.5) + '" stroke-linecap="round"/>';
      out += '<line x1="' + f1(x) + '" x2="' + f1(x) + '" y1="' + (botY - t) + '" y2="' + (botY + t) + '" stroke="' + BOT + '" stroke-width="' + (heavy ? 3.5 : 2.5) + '" stroke-linecap="round"/>';
      var tl = p.tl != null ? p.tl : fmt(p.top) + (p.top ? suf[0] : ''), bl = p.bl != null ? p.bl : fmt(p.bot) + (p.bot ? suf[1] : '');
      var must = isSel || tl === '?' || bl === '?' || i === 0 || i === o.pairs.length - 1;
      var show = vis ? vis[i] : must || ((heavy || !o.dense) && x - lastX >= minGap);
      if (show) {
        var size = String(tl).length > 4 || String(bl).length > 4 ? 16 : 17;
        if (tl !== '') out += txt(x, topY - 19, tl, { size: size, fill: tl === '?' ? PT : TOP });
        if (bl !== '') out += txt(x, botY + 33, bl, { size: size, fill: bl === '?' ? PT : BOT });
        lastX = x;
      }
      if (isSel) { out += '<circle cx="' + f1(x) + '" cy="' + topY + '" r="7" fill="' + PT + '" stroke="#fff" stroke-width="2"/><circle cx="' + f1(x) + '" cy="' + botY + '" r="7" fill="' + PT + '" stroke="#fff" stroke-width="2"/>'; }
    });
    if (o.names) {
      out += txt(padL - 4, 15, o.names[0], { anchor: 'start', size: 17, weight: 800, fill: TOP });
      out += txt(padL - 4, H - 5, o.names[1], { anchor: 'start', size: 17, weight: 800, fill: BOT });
    }
    return '<svg class="dnl-svg" viewBox="0 0 ' + W + ' ' + H + '" width="100%" style="max-width:' + W + 'px" aria-hidden="true">' + out + '</svg>';
  }
  function pairsOfState(st, cfg, hidden) {
    return st.marks.map(function (m) {
      var heavy = m.j % st.split === 0, keep = m.j === 0 || m.j === st.split;
      return { top: m.top, bot: m.bot, heavy: heavy, bl: hidden && !keep ? '?' : null };
    });
  }
  function scaleOf(st, cfg) { var v = cfg.view || (cfg.allow && cfg.allow.batch === false ? st.batches : 4); return st.a * Math.max(st.batches, v) * 1.02; }

  // the equation under the line: a : b  op  =  top : bot
  function opText(m, k) {
    if (Math.abs(m - Math.round(m)) < 1e-9) return '× ' + Math.round(m);
    var inv = 1 / m; if (Math.abs(inv - Math.round(inv)) < 1e-9) return '÷ ' + Math.round(inv);
    var j = Math.round(m * k); return '÷ ' + k + ' × ' + j;
  }
  function eqHTML(st, hidden) {
    var p = st.sel || st.end, m = p.top / st.a, bot = hidden && !(Math.abs(m - 1) < 1e-9) && p.top !== 0 ? '?' : fmt(p.bot);
    var base = '<b class="dnl-r">' + fmt(st.a) + ' : ' + fmt(st.b) + '</b>';
    if (p.top === 0) return base + '<span class="dnl-op">× 0</span><span class="dnl-op">=</span><b class="dnl-r">0 : 0</b>';
    if (Math.abs(m - 1) < 1e-9) return base + '<small class="dnl-one">one batch</small>';
    return base + '<span class="dnl-op">' + opText(m, st.split) + '</span><span class="dnl-op">=</span><b class="dnl-r dnl-new">' + fmt(p.top) + ' : <span' + (bot === '?' ? ' class="dnl-q"' : '') + '>' + bot + '</span></b>';
  }

  // the same equation in unit-conversion words (cfg.units): 1 m = 100 cm  × 3  3 m = 300 cm
  function eqUnits(st, hidden, u) {
    var p = st.sel || st.end, m = p.top / st.a, one = Math.abs(m - 1) < 1e-9, bot = hidden && !one && p.top !== 0 ? '?' : fmt(p.bot);
    var base = '<b class="dnl-r">' + fmt(st.a) + ' ' + esc(u[0]) + ' = ' + fmt(st.b) + ' ' + esc(u[1]) + '</b>';
    if (one) return base;
    var op = p.top === 0 ? '× 0' : Math.abs(m * 100 - Math.round(m * 100)) < 1e-6 ? '× ' + fmt(m) : opText(m, st.split);
    return base + '<span class="dnl-op">' + op + ' →</span><b class="dnl-r dnl-new">' + fmt(p.top) + ' ' + esc(u[0]) + ' = <span' + (bot === '?' ? ' class="dnl-q"' : '') + '>' + bot + '</span> ' + esc(u[1]) + '</b>';
  }

  var FIGDNL = function (o) {
    o = o || {};
    var W = o.width || 560, pairs, scale;
    if (o.pairs) {
      pairs = o.pairs.map(function (p) { return { top: p[0], bot: p[1], tl: p[2] != null ? String(p[2]) : null, bl: p[3] != null ? String(p[3]) : null, heavy: p[4] !== false }; });
      scale = o.scale || Math.max.apply(null, o.pairs.map(function (p) { return p[0]; })) * 1.08;
    } else {
      var st = dnlState({ a: o.a, b: o.b, batches: o.batches || 1, split: o.split || 1, splits: [o.split || 1], max: 99 }, {});
      pairs = pairsOfState(st, o, false);
      (o.hideBot || []).forEach(function (v) { pairs.forEach(function (p) { if (Math.abs(p.top - v) < 1e-9) p.bl = '?'; }); });
      scale = o.scale || st.end.top * 1.04;
    }
    var alt = o.alt || 'A double number line' + (o.names ? ': ' + o.names[0] + ' on top, ' + o.names[1] + ' below' : '');
    return '<div class="dnl-fig" role="img" aria-label="' + esc(alt) + '">' + dnlSVG({ W: W, scale: scale, pairs: pairs, names: o.names, sel: o.sel, suffix: o.suffix, dense: pairs.length > 12, fit: !!o.fit }) + '</div>';
  };

  /* ================= tape diagram (still) ================= */
  var FIGTAPE = function (o) {
    o = o || {};
    var rows = o.rows || [], W = o.width || 540, longest = Math.max.apply(null, rows.map(function (r) { return String(r.name || '').length; }).concat([4])), nameSize = longest > 14 ? 14 : 16;
    var nameW = Math.max(60, Math.min(200, nameSize * 0.6 * longest + 18));
    // the right side holds the row totals and the bracket with its total (about 0.6 em a character at size 17)
    var rightW = o.total != null ? (o.right ? 58 : 10) + 22 + 10.5 * String(o.total).length + 8 : o.right ? 76 : 10, maxN = Math.max.apply(null, rows.map(function (r) { return r.n; }).concat([1]));
    var u = Math.min(64, (W - nameW - rightW - 8) / maxN), h = 42, gap = 14, top = 8, out = '', cols = [TOP, BOT, GOOD, '#7A5AA6'];
    rows.forEach(function (r, i) {
      var y = top + i * (h + gap), c = r.color || cols[i % cols.length];
      out += txt(nameW - 10, y + h / 2 + 6, r.name || '', { anchor: 'end', size: nameSize, weight: 800, fill: c });
      for (var k = 0; k < r.n; k++) {
        var x = nameW + k * u;
        out += '<rect x="' + f1(x) + '" y="' + y + '" width="' + f1(u) + '" height="' + h + '" fill="' + (i % 2 ? '#FBEBDD' : '#E3EEF7') + '" stroke="' + c + '" stroke-width="2.5"/>';
        var uv = o.unit != null ? String(o.unit) : '';
        if (uv !== '') out += txt(x + u / 2, y + h / 2 + 6, uv, { size: u < 34 ? 13 : 17, fill: uv === '?' ? PT : INK });
      }
      if (o.right && o.right[i] != null && o.right[i] !== '') out += txt(nameW + r.n * u + 10, y + h / 2 + 6, String(o.right[i]), { anchor: 'start', size: 17, fill: o.right[i] === '?' ? PT : INK });
    });
    var H = top + rows.length * (h + gap) - gap + 8;
    if (o.total != null) {
      var bx = nameW + maxN * u + (o.right ? 58 : 10), y1 = top, y2 = H - 8, mid = (y1 + y2) / 2;
      out += '<path d="M' + f1(bx) + ' ' + y1 + ' q10 0 10 10 V' + f1(mid - 8) + ' q0 8 8 8 q-8 0 -8 8 V' + f1(y2 - 10) + ' q0 10 -10 10" fill="none" stroke="' + INK + '" stroke-width="2.5"/>';
      out += txt(bx + 22, mid + 6, String(o.total), { anchor: 'start', size: 17, fill: o.total === '?' ? PT : INK });
    }
    var alt = o.alt || 'A tape diagram: ' + rows.map(function (r) { return r.n + ' equal boxes for ' + r.name; }).join(', ');
    return '<div class="dnl-fig" role="img" aria-label="' + esc(alt) + '"><svg class="dnl-svg" viewBox="0 0 ' + W + ' ' + H + '" width="100%" style="max-width:' + W + 'px" aria-hidden="true">' + out + '</svg></div>';
  };

  /* ================= ratio table (still) ================= */
  function tableSVG(o) {
    var names = o.names || ['', ''], rows = o.rows || [], ops = o.ops || [], cw = o.cw || 112, aw = ops.length ? 62 : 8, W = aw * 2 + cw * 2, rh = 40, hh = 34, out = '';
    // a header too long for one line at size 16 breaks before its unit, "cost (riyals)" -> "cost" / "(riyals)"
    var lines = function (t) { t = String(t); if (t.length * 9.6 <= cw - 8) return [t]; var k = t.lastIndexOf(' ('); if (k < 0) k = t.lastIndexOf(' '); return k > 0 ? [t.slice(0, k), t.slice(k + 1)] : [t]; };
    var heads = [lines(names[0]), lines(names[1])], two = heads[0].length > 1 || heads[1].length > 1;
    var hs = function (L) { var n = Math.max.apply(null, L.map(function (x) { return x.length; })); return Math.max(12, Math.min(16, Math.floor((cw - 8) / (0.6 * Math.max(1, n))))); };
    if (two) hh = 50;
    var x0 = aw, H = hh + rows.length * rh + 4;
    out += '<rect x="' + x0 + '" y="0" width="' + cw * 2 + '" height="' + hh + '" fill="#EEF2F6" stroke="' + INK + '" stroke-width="2"/>';
    heads.forEach(function (L, c) { var sz = hs(L); L.forEach(function (line, j) { out += txt(x0 + cw * (c + 0.5), (L.length > 1 ? 21 + j * 19 : hh / 2 + 6), line, { size: sz, weight: 800, fill: c ? BOT : TOP }); }); });
    rows.forEach(function (r, i) {
      var y = hh + i * rh;
      out += '<rect x="' + x0 + '" y="' + y + '" width="' + cw * 2 + '" height="' + rh + '" fill="' + (o.hi === i ? '#FCE8E6' : PAPER) + '" stroke="' + INK + '" stroke-width="2"/>';
      [0, 1].forEach(function (c) { var v = fmt(r[c]); out += txt(x0 + cw * (c + 0.5), y + 27, v, { size: 20, fill: v === '?' ? PT : INK }); });
    });
    out += '<line x1="' + (x0 + cw) + '" x2="' + (x0 + cw) + '" y1="0" y2="' + (hh + rows.length * rh) + '" stroke="' + INK + '" stroke-width="2"/>';
    ops.forEach(function (op) {
      var ya = hh + op.from * rh + rh / 2, yb = hh + op.to * rh + rh / 2, bend = 26 + 6 * Math.abs(op.to - op.from);
      out += '<path d="M' + (x0 - 4) + ' ' + ya + ' C' + (x0 - bend) + ' ' + ya + ' ' + (x0 - bend) + ' ' + yb + ' ' + (x0 - 6) + ' ' + yb + '" fill="none" stroke="' + PT + '" stroke-width="2.5"/><path d="M' + (x0 - 4) + ' ' + yb + ' l-9 -5 v10 Z" fill="' + PT + '"/>';
      out += '<path d="M' + (x0 + cw * 2 + 4) + ' ' + ya + ' C' + (x0 + cw * 2 + bend) + ' ' + ya + ' ' + (x0 + cw * 2 + bend) + ' ' + yb + ' ' + (x0 + cw * 2 + 6) + ' ' + yb + '" fill="none" stroke="' + PT + '" stroke-width="2.5"/><path d="M' + (x0 + cw * 2 + 4) + ' ' + yb + ' l9 -5 v10 Z" fill="' + PT + '"/>';
      out += txt(x0 - bend - 2, (ya + yb) / 2 + 6, op.txt, { anchor: 'end', size: 15, fill: PT }) + txt(x0 + cw * 2 + bend + 2, (ya + yb) / 2 + 6, op.txt, { anchor: 'start', size: 15, fill: PT });
    });
    var pad = ops.length ? 46 : 0;
    return '<svg class="dnl-svg" viewBox="' + (-pad) + ' 0 ' + (W + pad * 2) + ' ' + H + '" width="100%" style="max-width:' + (W + pad * 2) + 'px" aria-hidden="true">' + out + '</svg>';
  }
  var FIGTABLE = function (o) {
    o = o || {};
    var alt = o.alt || 'A ratio table: ' + (o.names || []).join(' and ');
    return '<div class="dnl-fig" role="img" aria-label="' + esc(alt) + '">' + tableSVG(o) + '</div>';
  };

  /* ================= graph (still, and inside the ratio table tool) ================= */
  function graphSVG(o) {
    var W = o.W || 420, H = o.H || 300, l = 50, r = 16, t = 14, bt = 48, pts = o.pts || [];
    var gpt = o.guide ? [o.guide[0], typeof o.guide[1] === 'number' ? o.guide[1] : (pts.length ? pts[0][1] / pts[0][0] * o.guide[0] : 0)] : null, all = gpt ? pts.concat([gpt]) : pts;
    var xmax = o.xmax || niceMax(Math.max.apply(null, all.map(function (p) { return p[0]; }).concat([1])) * 1.1);
    var ymax = o.ymax || niceMax(Math.max.apply(null, all.map(function (p) { return p[1]; }).concat([1])) * 1.1);
    var xs = o.xstep || niceStep(xmax), ys = o.ystep || niceStep(ymax), out = '', v;
    function X(x) { return l + x / xmax * (W - l - r); }
    function Y(y) { return H - bt - y / ymax * (H - t - bt); }
    for (v = 0; v <= xmax + 1e-9; v += xs) { out += '<line x1="' + f1(X(v)) + '" x2="' + f1(X(v)) + '" y1="' + t + '" y2="' + (H - bt) + '" stroke="' + GRID + '" stroke-width="1"/>' + txt(X(v), H - bt + 19, fmt(v), { size: 13, weight: 700, fill: MUTE }); }
    for (v = 0; v <= ymax + 1e-9; v += ys) { out += '<line x1="' + l + '" x2="' + (W - r) + '" y1="' + f1(Y(v)) + '" y2="' + f1(Y(v)) + '" stroke="' + GRID + '" stroke-width="1"/>' + txt(l - 6, Y(v) + 5, fmt(v), { anchor: 'end', size: 13, weight: 700, fill: MUTE }); }
    out += '<line x1="' + l + '" x2="' + (W - r) + '" y1="' + (H - bt) + '" y2="' + (H - bt) + '" stroke="' + INK + '" stroke-width="2.5"/><line x1="' + l + '" x2="' + l + '" y1="' + t + '" y2="' + (H - bt) + '" stroke="' + INK + '" stroke-width="2.5"/>';
    if (o.names) { out += txt((l + W - r) / 2, H - 8, o.names[0], { size: 14, weight: 800, fill: TOP }); out += '<text transform="translate(14 ' + f1((t + H - bt) / 2) + ') rotate(-90)" text-anchor="middle" font-size="14" font-weight="800" fill="' + BOT + '">' + esc(o.names[1]) + '</text>'; }
    if (o.line && pts.length) {
      var p0 = o.ratio || pts[0], k = p0[1] / p0[0], xe = Math.min(xmax, ymax / k);
      out += '<line x1="' + X(0) + '" y1="' + Y(0) + '" x2="' + f1(X(xe)) + '" y2="' + f1(Y(k * xe)) + '" stroke="' + TOP + '" stroke-width="2.5" stroke-dasharray="7 5"/>';
    }
    if (o.guide) {
      var gx = o.guide[0], gy = typeof o.guide[1] === 'number' ? o.guide[1] : (pts.length ? pts[0][1] / pts[0][0] * gx : 0);
      out += '<path d="M' + f1(X(gx)) + ' ' + (H - bt) + ' V' + f1(Y(gy)) + ' H' + l + '" fill="none" stroke="' + PT + '" stroke-width="2" stroke-dasharray="5 4"/>';
      out += '<circle cx="' + f1(X(gx)) + '" cy="' + f1(Y(gy)) + '" r="6" fill="' + PT + '"/>';
      out += '<rect x="' + (l + 4) + '" y="' + f1(Y(gy) - 26) + '" width="34" height="22" rx="6" fill="#fff" stroke="' + PT + '" stroke-width="1.5"/>' + txt(l + 21, Y(gy) - 10, typeof o.guide[1] === 'number' ? fmt(o.guide[1]) : String(o.guide[1]), { size: 15, fill: PT });
    }
    pts.forEach(function (p, i) {
      out += '<circle cx="' + f1(X(p[0])) + '" cy="' + f1(Y(p[1])) + '" r="6.5" fill="' + (o.hi === i ? PT : INK) + '" stroke="#fff" stroke-width="2"/>';
      var lab = o.letters ? o.letters[i] : o.coords ? '(' + fmt(p[0]) + ', ' + fmt(p[1]) + ')' : '';
      var lsz = o.letters ? 17 : 14, fitsR = X(p[0]) + 9 + 0.62 * lsz * String(lab).length <= W - 2, lowY = Y(p[1]) + (o.letters ? 21 : 19) <= H - bt - 4;
      // below-right of the point, clear of the line through (0, 0); above-left of it (also clear) near the right edge or the x-axis
      var br = fitsR && lowY;
      if (lab) out += txt(X(p[0]) + (br ? 9 : -9), br ? Y(p[1]) + (o.letters ? 21 : 19) : Y(p[1]) - 10, lab, { anchor: br ? 'start' : 'end', size: lsz, weight: o.letters ? 900 : 800, fill: o.letters ? PT : INK, halo: true });
    });
    out += txt(l - 8, H - bt + 19, '', {});
    return '<svg class="dnl-svg dnl-graph" viewBox="0 0 ' + W + ' ' + H + '" width="100%" style="max-width:' + W + 'px" aria-hidden="true">' + out + '</svg>';
  }
  var FIGGRAPH = function (o) {
    o = o || {};
    var alt = o.alt || 'A graph of ' + (o.names ? o.names[1] + ' against ' + o.names[0] : 'points') + (o.line ? ', with a line through (0, 0)' : '');
    return '<div class="dnl-fig" role="img" aria-label="' + esc(alt) + '">' + graphSVG({ W: o.width || 420, H: o.height || 300, pts: o.pts, xmax: o.xmax, ymax: o.ymax, xstep: o.xstep, ystep: o.ystep, names: o.names, line: o.line, letters: o.letters, coords: o.coords, guide: o.guide, hi: o.hi, ratio: o.ratio }) + '</div>';
  };

  /* ================= ratio table: pure state ================= */
  function rtableState(cfg, s) {
    cfg = cfg || {}; s = s || {};
    var a = +cfg.a || 1, b = +cfg.b || 1, rows = s.rows ? s.rows.map(function (r) { return [+r[0], +r[1]]; }) : [[a, b]].concat((cfg.rows || []).map(function (r) { return [+r[0], +r[1]]; }));
    var sel = (s.sel || []).filter(function (i) { return i >= 0 && i < rows.length; });
    return { a: a, b: b, rows: rows, n: rows.length, last: rows[rows.length - 1], equivalent: rows.every(function (r) { return Math.abs(r[0] * b - r[1] * a) < 1e-9; }), sel: sel, peeks: 0, log: [] };
  }

  function merge() {
    var F = W0.G23Fig = W0.G23Fig || {}; F.dnl = FIGDNL; F.dnlTape = FIGTAPE; F.dnlTable = FIGTABLE; F.dnlGraph = FIGGRAPH;
  }
  merge();
  var T = W0.G23Tools = W0.G23Tools || {};

  /* ================= the double number line tool ================= */
  T.dnl = function (cfg) {
    cfg = cfg || {};
    var st0 = dnlState(cfg, {}), n = st0.batches, k = st0.split, selTop = st0.sel ? st0.sel.top : null, list = splitList(cfg), max = cfg.max || 8;
    var log = [], t0 = Date.now(), subs = [], locked = !!cfg.still, hidden = cfg.readout === 'hidden';
    var allow = { batch: true, split: false, select: true }; if (cfg.allow) for (var q in cfg.allow) allow[q] = cfg.allow[q];
    function get() { var s = dnlState(cfg, { batches: n, split: k, sel: selTop }); s.log = log.slice(); return s; }
    function emit() { var s = get(); subs.forEach(function (f) { f(s); }); }
    function push(e) { e.ms = Date.now() - t0; log.push(e); if (log.length > 200) log.shift(); }
    var root = el('div', { 'class': 'g23dnl' + (cfg.still ? ' still' : ''), role: 'group', 'aria-label': 'Double number line: ' + (cfg.names ? cfg.names[0] + ' on top, ' + cfg.names[1] + ' below' : 'two quantities that grow together') });
    var stage = el('div', { 'class': 'dnl-stage' }), eq = el('div', { 'class': 'dnl-eq', 'aria-hidden': 'true' }), live = el('div', { 'class': 'sr-only', 'aria-live': 'polite' });
    function pm(cls, label, onDown, onUp, valNode, lab) {
      return el('div', { 'class': 'dnl-pm ' + cls }, [el('span', { 'class': 'dnl-lab', html: lab }),
        el('button', { type: 'button', 'class': 'dnl-btn minus', 'aria-label': label[0], onclick: onDown }, ['−']), valNode,
        el('button', { type: 'button', 'class': 'dnl-btn plus', 'aria-label': label[1], onclick: onUp }, ['+'])]);
    }
    var nBox = el('b', { 'class': 'dnl-n' }), kBox = el('b', { 'class': 'dnl-n' });
    var U = cfg.units && cfg.units.length === 2 ? cfg.units : null, LB = cfg.labels || {};
    var bRow = pm('dnl-batch', U ? ['Take away 1 ' + U[0], 'Add 1 ' + U[0]] : ['Take away one whole batch', 'Add one whole batch'], function () { setN(n - 1, 'button'); }, function () { setN(n + 1, 'button'); }, nBox, esc(LB.batch || (U ? U[0] : 'Batches')));
    var kRow = pm('dnl-split', U ? ['Fewer pieces in each ' + U[0], 'Split each ' + U[0] + ' into more pieces'] : ['Fewer pieces in each batch', 'Split each batch into more pieces'], function () { stepK(-1); }, function () { stepK(1); }, kBox, esc(LB.split || (U ? 'Split each ' + U[0] + ' into' : 'Split each batch into')));
    var sRow = el('div', { 'class': 'dnl-pm dnl-pick' }, [el('span', { 'class': 'dnl-lab', text: 'Pick a tick' }),
      el('button', { type: 'button', 'class': 'dnl-btn', 'aria-label': 'Pick the tick to the left', onclick: function () { stepSel(-1); } }, ['◀']),
      el('button', { type: 'button', 'class': 'dnl-btn', 'aria-label': 'Pick the tick to the right', onclick: function () { stepSel(1); } }, ['▶'])]);
    var ctrl = el('div', { 'class': 'dnl-ctrl' }, [bRow, kRow, sRow]);
    root.appendChild(stage); root.appendChild(eq); if (!cfg.still) root.appendChild(ctrl); root.appendChild(live);
    var W = 560, lastScale = 1;
    function paint(quiet) {
      W = Math.max(300, Math.min(700, stage.clientWidth || W));
      var s = get(); lastScale = scaleOf(s, cfg);
      stage.innerHTML = dnlSVG({ W: W, scale: lastScale, pairs: pairsOfState(s, cfg, hidden), names: cfg.names, sel: s.sel ? s.sel.top : null, dense: s.n > 12, fit: !!U });
      eq.innerHTML = U ? eqUnits(s, hidden, U) : eqHTML(s, hidden);
      nBox.textContent = String(n); kBox.textContent = String(k);
      bRow.hidden = allow.batch === false; kRow.hidden = !allow.split; sRow.hidden = allow.select === false;
      [].forEach.call(ctrl.querySelectorAll('button'), function (b) { b.disabled = locked; });
      if (!locked) { bRow.querySelector('.minus').disabled = n <= 1; bRow.querySelector('.plus').disabled = n >= max; kRow.querySelector('.minus').disabled = list.indexOf(k) <= 0; kRow.querySelector('.plus').disabled = list.indexOf(k) >= list.length - 1 || n * list[list.indexOf(k) + 1] > 36; }
      root.classList.toggle('locked', locked);
      if (!quiet && U) { var pu = s.sel || s.end; live.textContent = (s.sel ? 'Picked: ' : 'The lines reach ') + fmt(pu.top) + ' ' + U[0] + ', which is ' + (hidden ? 'a hidden number of ' + U[1] : fmt(pu.bot) + ' ' + U[1]) + '.'; }
      else if (!quiet) { var p = s.sel || s.end; live.textContent = n + (n === 1 ? ' batch' : ' batches') + (k > 1 ? ', each split into ' + k : '') + '. ' + (s.sel ? 'Picked: ' : 'The lines reach ') + fmt(p.top) + ' and ' + (hidden ? 'a hidden number' : fmt(p.bot)) + '.'; }
    }
    function setN(v, by) { if (locked || allow.batch === false) return; v = Math.max(1, Math.min(max, v)); if (v === n) return; n = v; push({ a: 'batch', n: n, by: by }); fixSel(); paint(); emit(); }
    function stepK(d) { if (locked || !allow.split) return; var i = list.indexOf(k) + d; if (i < 0 || i >= list.length || n * list[i] > 36) return; k = list[i]; push({ a: 'split', k: k, by: 'button' }); fixSel(); paint(); emit(); }
    function fixSel() { if (selTop == null) return; var s = dnlState(cfg, { batches: n, split: k, sel: selTop }); if (!s.sel) selTop = null; }
    function pick(top, by) { if (locked || allow.select === false) return; selTop = top; push({ a: 'sel', top: top, by: by }); paint(); emit(); }
    function stepSel(d) {
      var s = get(), i = -1; s.marks.forEach(function (m, j) { if (s.sel && Math.abs(m.top - s.sel.top) < 1e-9) i = j; });
      i = i < 0 ? (d > 0 ? 1 : s.marks.length - 1) : Math.max(0, Math.min(s.marks.length - 1, i + d)); pick(s.marks[i].top, 'key');
    }
    stage.addEventListener('click', function (e) {
      if (locked || allow.select === false) return;
      var svg = stage.querySelector('svg'); if (!svg) return; var r = svg.getBoundingClientRect(); if (!r.width) return;
      var x = (e.clientX - r.left) * (W / r.width), s = get(), best = null, bd = 1e9, L = W - 52;
      s.marks.forEach(function (m) { var mx = 22 + m.top / lastScale * L, d = Math.abs(mx - x); if (d < bd) { bd = d; best = m; } });
      if (best && bd < 30) pick(best.top, 'tap');
    });
    paint(true);
    var lastW = 0; watchSize(stage, function () { var w = stage.clientWidth; if (w && Math.abs(w - lastW) > 1) { lastW = w; paint(true); } });
    return {
      node: root, get: get, onChange: function (f) { subs.push(f); },
      set: function (s) { var ns = dnlState(cfg, s || {}); n = ns.batches; k = ns.split; selTop = ns.sel ? ns.sel.top : null; root.classList.add('shown-me'); paint(); emit(); },
      lock: function () { locked = true; paint(true); },
      showNumbers: function () { hidden = false; paint(true); }
    };
  };
  T.dnl.state = dnlState;

  /* ================= the ratio table tool (with a linked graph) ================= */
  T.rtable = function (cfg) {
    cfg = cfg || {};
    var st0 = rtableState(cfg, {}), rows = st0.rows.slice(), sel = [], log = [], t0 = Date.now(), subs = [], locked = !!cfg.still, maxRows = cfg.maxRows || 6;
    var ops = cfg.ops || ['×2', '×3', '×5', '×10', '÷2', '÷3', 'add'], names = cfg.names || ['', ''];
    function get() { var s = rtableState(cfg, { rows: rows, sel: sel }); s.log = log.slice(); return s; }
    function emit() { var s = get(); subs.forEach(function (f) { f(s); }); }
    function push(e) { e.ms = Date.now() - t0; log.push(e); if (log.length > 200) log.shift(); }
    var root = el('div', { 'class': 'g23rt' + (cfg.still ? ' still' : ''), role: 'group', 'aria-label': 'Ratio table with a graph: ' + names.join(' and ') });
    var tbl = el('div', { 'class': 'rt-table' }), graph = el('div', { 'class': 'rt-graph' }), opRow = el('div', { 'class': 'rt-ops' }), live = el('div', { 'class': 'sr-only', 'aria-live': 'polite' });
    var trace = el('div', { 'class': 'rt-trace', 'aria-hidden': 'true' });
    var undo = el('button', { type: 'button', 'class': 'dnl-btn rt-undo', 'aria-label': 'Remove the last row', onclick: function () { if (locked || rows.length <= st0.rows.length) return; rows.pop(); sel = []; push({ a: 'undo' }); paint(); emit(); } }, ['↶']);
    var opBtns = ops.map(function (op) {
      return el('button', { type: 'button', 'class': 'dnl-btn rt-op', 'data-op': op, 'aria-label': op === 'add' ? 'Add the two picked rows' : (op[0] === '×' ? 'Multiply the picked row by ' : 'Divide the picked row by ') + op.slice(1), onclick: function () { apply(op); } }, [op === 'add' ? '+ rows' : op]);
    });
    opBtns.forEach(function (b) { opRow.appendChild(b); }); opRow.appendChild(undo);
    root.appendChild(el('div', { 'class': 'rt-main' }, [el('div', { 'class': 'rt-left' }, [tbl, trace]), graph]));
    if (!cfg.still) root.appendChild(opRow);
    root.appendChild(live);
    var lastOp = '';
    function can(op) {
      if (locked) return false;
      if (op === 'add') return sel.length === 2 && rows.length < maxRows;
      if (sel.length !== 1 || rows.length >= maxRows) return false;
      var r = rows[sel[0]], m = +op.slice(1);
      if (op[0] === '÷') return r[0] % m === 0 && r[1] % m === 0;
      return r[0] * m <= 9999 && r[1] * m <= 9999;
    }
    function apply(op) {
      if (!can(op)) return;
      var nr, from = sel.slice();
      if (op === 'add') { nr = [rows[sel[0]][0] + rows[sel[1]][0], rows[sel[0]][1] + rows[sel[1]][1]]; lastOp = 'row ' + (from[0] + 1) + ' + row ' + (from[1] + 1); }
      else { var m = +op.slice(1), r = rows[sel[0]]; nr = op[0] === '×' ? [r[0] * m, r[1] * m] : [r[0] / m, r[1] / m]; lastOp = 'row ' + (from[0] + 1) + ' ' + op[0] + ' ' + m; }
      if (rows.some(function (x) { return x[0] === nr[0] && x[1] === nr[1]; })) { live.textContent = 'That row is already in the table.'; return; }
      rows.push(nr); sel = [rows.length - 1]; push({ a: 'op', op: op, from: from, row: nr }); paint(); emit();
    }
    function toggle(i) {
      if (locked) return;
      var at = sel.indexOf(i); if (at >= 0) sel.splice(at, 1); else { sel.push(i); if (sel.length > 2) sel.shift(); }
      push({ a: 'pick', sel: sel.slice() }); paint(true); emit();
    }
    function paint(quiet) {
      tbl.innerHTML = '';
      tbl.appendChild(el('div', { 'class': 'rt-row rt-head' }, [el('span', { text: names[0] }), el('span', { text: names[1] })]));
      rows.forEach(function (r, i) {
        tbl.appendChild(el('button', { type: 'button', 'class': 'rt-row' + (sel.indexOf(i) >= 0 ? ' on' : '') + (i === rows.length - 1 && i >= st0.rows.length ? ' new' : ''), 'aria-pressed': sel.indexOf(i) >= 0 ? 'true' : 'false', 'aria-label': 'Row ' + (i + 1) + ': ' + r[0] + ' and ' + r[1], disabled: locked || null, onclick: function () { toggle(i); } }, [el('span', { text: fmt(r[0]) }), el('span', { text: fmt(r[1]) })]));
      });
      var xm = niceMax(Math.max.apply(null, rows.map(function (r) { return r[0]; })) * 1.15), ym = niceMax(Math.max.apply(null, rows.map(function (r) { return r[1]; })) * 1.15);
      if (cfg.graph !== false) graph.innerHTML = graphSVG({ W: 300, H: 250, pts: rows, xmax: xm, ymax: ym, names: names, line: rows.length > 1, hi: sel.length === 1 ? sel[0] : null });
      graph.hidden = cfg.graph === false;
      var s = get(), r0 = rows[0], pk = sel.length === 1 ? rows[sel[0]] : null;
      trace.innerHTML = pk ? '<b>' + fmt(r0[0]) + ' : ' + fmt(r0[1]) + '</b> ' + (pk === r0 ? '' : '<span>' + opText(pk[0] / r0[0], r0[0]) + ' =</span> <b class="dnl-new">' + fmt(pk[0]) + ' : ' + fmt(pk[1]) + '</b>') : sel.length === 2 ? '<span>Add the two picked rows</span>' : '<span>Pick a row</span>';
      opBtns.forEach(function (b) { b.disabled = !can(b.getAttribute('data-op')); });
      undo.disabled = locked || rows.length <= st0.rows.length;
      root.classList.toggle('locked', locked);
      if (!quiet) live.textContent = 'New row: ' + s.last[0] + ' and ' + s.last[1] + (lastOp ? ' (' + lastOp + ')' : '') + '. It is a new point on the graph.';
    }
    paint(true);
    return {
      node: root, get: get, onChange: function (f) { subs.push(f); },
      set: function (s) { var ns = rtableState(cfg, s || {}); rows = ns.rows.slice(); sel = ns.sel.slice(); root.classList.add('shown-me'); paint(true); emit(); },
      lock: function () { locked = true; paint(true); },
      showNumbers: function () { }
    };
  };
  T.rtable.state = rtableState;
})();
