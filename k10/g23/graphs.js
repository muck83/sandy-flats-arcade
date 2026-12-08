/* Graph builder for Grade 2–3 (shared component C9; component 12 in curriculum/grade2-3/MANIPULATIVES.md).
   Picture graphs, bar graphs and line plots that the student builds by dragging or tapping, then reads.
   All pictures are drawn here as plain SVG (our own artwork).
   G23Tools.graph(cfg) -> { node, get(), set(state), lock(), onChange(fn), showNumbers() }
   cfg: { type: 'picture' | 'bar' (default) | 'line',
          categories: ['Apples', 'Dates', ...] (picture and bar; default the keys of data or given),
          data: the target the student builds ({ cat: n }, or a list of answers ['Apples', 'Dates', 'Apples', ...]);
                line: a list of measurements [2, 2.5, 2.5, 3] or { '2.5': 2, ... }. get().matches compares with it.
          given: what is already drawn at the start ({ cat: n } / a list), or true (= data, for a graph to read),
          key: 1 | 2 | 5 | 10 (picture: each picture stands for key; default 1), keyChoice: true | [1, 2, 5, 10]
               (the student picks the key), half: true | false (half pictures; default true when key is even),
          scale: 1 | 2 | 5 | 10 (bar: the grid lines count by scale; default the smallest that keeps about 12 lines),
          scaleChoice: true | [1, 2, 5, 10] (the student picks the scale), snap (bar: the step a bar moves by; default
               the biggest of scale, scale / 2 and 1 that fits every data and given value),
          max: bar: top of the scale; picture: picture spaces in a row; line: X marks a column can hold,
          marks: 1 | 0.5 | 0.25 | 0.125 (line: the number line is marked in wholes, halves, quarters or eighths), lo, hi (line: its ends),
          fracLabels (line, optional; off by default, so existing plots are unchanged): true | { den, every, narrow }: the tick
               labels, data cards and the selected-mark name are stacked fractions (numerator over a bar over denominator;
               mixed numbers above 1) instead of ½ ¼ ¾ characters. den: 8 writes every label in eighths (2/8, not 1/4; a whole
               stays a whole number); every: 0.25 numbers only the marks at multiples of a quarter (the others keep their
               ticks, unnumbered); narrow: 0.25 does the same only when the plot is narrow (a phone: the component's 560 px
               container rule), so dense eighths do not collide. Tick lengths then follow the halving: wholes longest, then
               halves, quarters, eighths.
          unit: 'inches' (line: words under the number line), axis: 'Number of votes' (bar: words on the scale),
          allow: true (default) | false (nothing can be changed) | [categories (or line values) that can change],
          labels: { cat: 'shown name' } (picture and bar) | 'wholes' (line: number only the whole-number marks; the half
               and quarter marks keep their ticks, unnumbered; meant for still line plots), icon: 'smile'|'star'|'apple'|'date'|'leaf'|'book'|'ball'|'car'|'bus'|'fish'|'heart'|'square'
               or icons: { cat: icon } (picture), title: 'Favourite fruit',
          horizontal: picture default true (rows), bar default false (columns),
          table: 'tally' | 'number' (picture and bar: a table of data beside the graph) | 'cards' (line: data cards to drag
               onto the number line; the default for a line plot built from data) | false,
          readout: 'hidden' (default) | 'live' | 'toggle' (the numbers on the graph; showing them with the toggle is a
               peek; the engine's noPeek turns 'toggle' into 'hidden'), still: true (a picture, no controls) }
   get() -> { type, categories, values: { cat: n }, pics: { cat: pictures } (picture), key, half, scale, snap, max,
              marks, lo, hi, xs: [every X mark's value, sorted] (line), total (sum of values; line: number of Xs),
              data (the target, normalised, or null), matches (values equal data, or null without data), peeks, log }
     line: categories are the number-line values as strings ('0', '0.25', '0.5', ...) and values counts the Xs over each.
   log entries, each with ms: { a: 'set', cat, v, by: 'tap'|'drag'|'key'|'btn', pt: 'mouse'|'touch'|'pen' }
     { a: 'add'|'remove', cat, v, by, card } (line) { a: 'key', v } { a: 'scale', v } { a: 'peek', on } { a: 'reset' } { a: 'set-state' }
   set(state) takes an example: { values: { cat: n } } | { pics: { cat: n } } (picture) | { xs: [2, 2.5] } (line), plus
     key, scale, peeks; it gives exactly G23Tools.graph.state(cfg, example), which needs no DOM (g23/tools/validate.js).
   G23Fig.graph(cfg): a still graph (HTML string) of cfg.given (or cfg.data). It shows the bars, pictures or Xs (reading
     them is the task) and prints numbers only with readout: 'live'; it never prints a total or a difference. */
(function () {
  'use strict';
  var W = typeof window !== 'undefined' ? window : {};

  /* ================= the pure model (no DOM) ================= */
  function r6(x) { return Math.round(x * 1e6) / 1e6; }
  function num(v) { return String(r6(+v)); }
  var TYPES = ['picture', 'bar', 'line'];
  function choices(c) { return c === true ? [1, 2, 5, 10] : Array.isArray(c) && c.length ? c.map(Number) : null; }
  // { cat: n } from an object or a list of answers (or, for a line plot, a list of measurements)
  function counts(x) {
    var o = {};
    if (Array.isArray(x)) x.forEach(function (k) { k = typeof k === 'number' ? num(k) : String(k); o[k] = (o[k] || 0) + 1; });
    else if (x && typeof x === 'object') Object.keys(x).forEach(function (k) { o[isFinite(+k) && k.trim() !== '' ? num(k) : k] = +x[k] || 0; });
    return o;
  }
  function autoScale(need) { var s = [1, 2, 5, 10]; for (var i = 0; i < s.length; i++) if (need / s[i] <= 12) return s[i]; return 10; }
  function graphState(cfg, ex) {
    cfg = cfg || {}; ex = ex || {};
    var type = TYPES.indexOf(cfg.type) >= 0 ? cfg.type : 'bar';
    var dataC = cfg.data != null ? counts(cfg.data) : null;
    var givenC = cfg.given === true ? (dataC || {}) : cfg.given != null ? counts(cfg.given) : {};
    var st = { type: type, categories: [], values: {}, pics: null, key: null, half: false, scale: null, snap: null, max: 0,
      marks: null, lo: null, hi: null, ticks: null, xs: [], total: 0, data: null, matches: null, peeks: +(ex.peeks || 0), log: [] };
    var allow = cfg.allow, ok = function (k) { return allow === false ? false : Array.isArray(allow) ? allow.map(function (a) { return typeof a === 'number' ? num(a) : String(a); }).indexOf(k) >= 0 : true; };
    if (type === 'line') {
      var marks = [1, 0.5, 0.25, 0.125].indexOf(+cfg.marks) >= 0 ? +cfg.marks : 1;
      var seen = Object.keys(dataC || {}).concat(Object.keys(givenC)).map(Number).filter(isFinite);
      var lo = cfg.lo != null ? +cfg.lo : seen.length ? Math.floor(Math.min.apply(null, seen)) : 0;
      var hi = cfg.hi != null ? +cfg.hi : seen.length ? Math.ceil(Math.max.apply(null, seen)) : lo + 10;
      if (hi <= lo) hi = lo + 1;
      var ticks = []; for (var v = lo; v <= hi + 1e-9; v = r6(v + marks)) ticks.push(r6(v));
      var cats = ticks.map(num);
      var snapTo = function (x) { x = +x; if (!isFinite(x) || x < lo - marks / 2 || x > hi + marks / 2) return null; return num(lo + Math.round((x - lo) / marks) * marks); };
      var norm = function (o) { var out = {}; cats.forEach(function (c) { out[c] = 0; }); Object.keys(o).forEach(function (k) { var c = snapTo(k); if (c != null) out[c] += o[k]; }); return out; };
      var g = norm(givenC), d = dataC ? norm(dataC) : null;
      var mx = cfg.max ? +cfg.max : Math.max(6, Math.max.apply(null, cats.map(function (c) { return Math.max(g[c], d ? d[c] : 0); })) + 2);
      mx = Math.min(mx, 20);
      var vals = ex.xs ? norm(counts(ex.xs.map(Number))) : ex.values ? norm(counts(ex.values)) : g;
      cats.forEach(function (c) { if (!ok(c)) vals[c] = g[c]; vals[c] = Math.max(0, Math.min(mx, Math.round(vals[c]))); });
      st.categories = cats; st.values = vals; st.marks = marks; st.lo = lo; st.hi = hi; st.ticks = ticks; st.max = mx;
      cats.forEach(function (c) { for (var j = 0; j < vals[c]; j++) st.xs.push(+c); });
      st.total = st.xs.length; st.data = d;
    } else {
      var cs = cfg.categories ? cfg.categories.map(String) : Object.keys(dataC || givenC);
      var gv = {}, dv = dataC ? {} : null;
      cs.forEach(function (c) { gv[c] = +(givenC[c] || 0); if (dv) dv[c] = +(dataC[c] || 0); });
      var need = Math.max.apply(null, [1].concat(cs.map(function (c) { return Math.max(gv[c], dv ? dv[c] : 0); })));
      var exv = ex.values ? counts(ex.values) : null;
      st.categories = cs; st.data = dv;
      if (type === 'picture') {
        var kc = choices(cfg.keyChoice), key = +(ex.key || cfg.key || (kc ? kc[0] : 1)) || 1;
        var half = cfg.half != null ? !!cfg.half : key % 2 === 0;
        var slots = cfg.max ? +cfg.max : Math.max(6, Math.ceil(need / key) + 2);
        slots = Math.max(1, Math.min(30, slots));
        var round = function (p) { p = Math.max(0, Math.min(slots, +p || 0)); return half ? Math.round(p * 2) / 2 : Math.floor(p + 1e-9); };
        var pics = {};
        cs.forEach(function (c) {
          var p;
          if (!ok(c)) p = gv[c] / key;
          else if (ex.pics && ex.pics[c] != null) p = +ex.pics[c];
          else if (exv) p = (exv[c] || 0) / key;
          else p = gv[c] / key;
          pics[c] = round(p); st.values[c] = r6(pics[c] * key);
        });
        st.pics = pics; st.key = key; st.half = half; st.max = slots;
      } else {
        var sc = choices(cfg.scaleChoice), scale = +(ex.scale || cfg.scale || (sc ? sc[0] : autoScale(need))) || 1;
        var top = cfg.max ? +cfg.max : scale * Math.max(5, Math.floor(need / scale) + 1);
        if (top < need) top = Math.ceil(need / scale) * scale;
        var snap = +cfg.snap || 0;
        if (!snap) {
          // bars stop on the lines, or halfway between them for an even scale, unless the data needs smaller steps
          var vs = cs.map(function (c) { return gv[c]; }).concat(dv ? cs.map(function (c) { return dv[c]; }) : []);
          var fits = function (s) { return vs.every(function (x) { return Math.abs(x / s - Math.round(x / s)) < 1e-9; }); };
          var want = scale % 2 === 0 ? scale / 2 : scale;
          snap = fits(want) ? want : 1;
        }
        cs.forEach(function (c) {
          var v = !ok(c) ? gv[c] : exv ? +(exv[c] || 0) : gv[c];
          st.values[c] = r6(Math.max(0, Math.min(top, v)));
        });
        st.scale = scale; st.snap = snap; st.max = top;
      }
      st.total = r6(cs.reduce(function (s, c) { return s + st.values[c]; }, 0));
    }
    if (st.data) st.matches = st.categories.every(function (c) { return r6(st.values[c]) === r6(st.data[c] || 0); });
    return st;
  }

  /* ---------- words ---------- */
  var FR = { 0: '', 0.25: '¼', 0.5: '½', 0.75: '¾', 0.125: '⅛', 0.375: '⅜', 0.625: '⅝', 0.875: '⅞' }, FRW = { 0.25: 'a quarter', 0.5: 'a half', 0.75: 'three quarters', 0.125: 'an eighth', 0.375: 'three eighths', 0.625: 'five eighths', 0.875: 'seven eighths' };
  // fracLabels (line plots): the options, and a label as a stacked fraction (the g23-fr markup of G23Frac, already hidden
  // from screen readers inside the plot, whose words come from altOf and the aria labels)
  function fracOpt(cfg) { var f = cfg && cfg.fracLabels; if (!f) return null; return f === true ? {} : f; }
  function multOf(x, s) { return !s || Math.abs(x / s - Math.round(x / s)) < 1e-6; }
  function stackHTML(v, den) {
    v = r6(v); var w = Math.floor(v + 1e-9), f = r6(v - w), n = 0, d = 0;
    if (!f) return String(w);
    if (den && multOf(f * den, 1)) { n = Math.round(f * den); d = den; }
    else for (var k = 2; k <= 16; k++) if (multOf(f * k, 1)) { n = Math.round(f * k); d = k; break; }
    if (!d) return frac(v);
    // <b> rather than <span>: the plot's own ".gr-nt span" rules (size, margin, the phone rule) must not reach the parts
    var fr = '<b class="g23-fr"><b class="g23-fr-n">' + n + '</b><b class="g23-fr-d">' + d + '</b></b>';
    return w ? '<b class="g23-mixed"><b style="margin-right:.06em">' + w + '</b>' + fr + '</b>' : '<b class="g23-frw">' + fr + '</b>';
  }
  // a tick label (in eighths with den: 8); a data card is always in simplest form, as measured (so a 1/2 card stays 1/2
  // on a line labelled in eighths: placing it is the equivalence step)
  function labHTML(cfg, v, card) { var fo = fracOpt(cfg); return fo ? stackHTML(v, card ? null : fo.den) : esc(frac(v)); }
  function frac(v) { v = r6(v); var w = Math.floor(v + 1e-9), f = r6(v - w); return (w || !f ? String(w) : '') + (FR[f] != null ? FR[f] : String(f).slice(1)); }
  function fracWords(v) { v = r6(v); var w = Math.floor(v + 1e-9), f = r6(v - w); if (!f) return String(w); return (w ? w + ' and ' : '') + (FRW[f] || String(f)); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function labOf(cfg, c, st) { if (st.type === 'line') return frac(+c); return cfg.labels && typeof cfg.labels === 'object' && cfg.labels[c] != null ? String(cfg.labels[c]) : c; }
  function picWords(p) { return fracWords(p) + (p === 1 ? ' picture' : ' pictures'); }
  // where a bar's top is, read against the grid lines (the number itself only when numbers are shown)
  function barWords(v, scale) {
    var below = Math.floor(v / scale + 1e-9) * scale, above = below + scale, f = r6((v - below) / scale);
    if (f === 0) return 'at the ' + r6(below) + ' line';
    if (f === 0.5) return 'halfway between ' + r6(below) + ' and ' + r6(above);
    return (f < 0.5 ? 'just above ' + r6(below) + ', below ' + r6(above) : 'between ' + r6(below) + ' and ' + r6(above) + ', nearer ' + r6(above));
  }
  function xWords(n) { return n + (n === 1 ? ' X' : ' Xs'); }
  function valueText(st, cfg, c, show) {
    var L = labOf(cfg, c, st), v = st.values[c];
    if (st.type === 'picture') return L + ': ' + picWords(st.pics[c]) + (show ? ', that is ' + r6(v) : '');
    if (st.type === 'bar') return L + ': ' + (show ? r6(v) : 'bar ' + (v ? barWords(v, st.scale) : 'at 0'));
    return xWords(v) + ' over ' + fracWords(+c) + (cfg.unit ? ' ' + cfg.unit : '');
  }

  /* ---------- pictures (our own drawings, 40 × 40) ---------- */
  var ICONS = {
    smile: '<circle cx="20" cy="20" r="17" fill="#F2C94C" stroke="#B88A17" stroke-width="2"/><circle cx="14" cy="16" r="2.3" fill="#3B2F12"/><circle cx="26" cy="16" r="2.3" fill="#3B2F12"/><path d="M12.5 23.5q7.5 7 15 0" fill="none" stroke="#3B2F12" stroke-width="2.4" stroke-linecap="round"/>',
    star: '<path d="M20 3l5 10.5 11.5 1.5-8.4 8 2.1 11.4L20 29l-10.2 5.4 2.1-11.4-8.4-8L15 13.5z" fill="#F4B63F" stroke="#B9801A" stroke-width="2" stroke-linejoin="round"/>',
    apple: '<path d="M20 12c-4-3-13-2-13 9 0 8 6 15 10 15 1.6 0 2-1 3-1s1.4 1 3 1c4 0 10-7 10-15 0-11-9-12-13-9z" fill="#D9473C" stroke="#9B2A22" stroke-width="2"/><path d="M20 12c0-4 1-6 3-8" stroke="#6B4423" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M22 8c3-3 7-3 9-1-2 3-6 3-9 1z" fill="#5DA34E"/>',
    date: '<ellipse cx="20" cy="21" rx="9.5" ry="15" fill="#8A4B22" stroke="#5A2D10" stroke-width="2" transform="rotate(18 20 21)"/><path d="M17 11q-2 8 1 18" stroke="#B5743F" stroke-width="2" fill="none" stroke-linecap="round" transform="rotate(18 20 21)"/>',
    leaf: '<path d="M7 33C7 16 18 6 34 6c0 17-10 27-27 27z" fill="#62A85A" stroke="#3E7A37" stroke-width="2"/><path d="M8 32L28 12" stroke="#3E7A37" stroke-width="2" stroke-linecap="round"/>',
    book: '<rect x="7" y="6" width="26" height="29" rx="3" fill="#4F7DB8" stroke="#2E5384" stroke-width="2"/><rect x="11" y="6" width="3" height="29" fill="#2E5384"/><rect x="17" y="12" width="12" height="4" rx="1" fill="#DCE8F6"/>',
    ball: '<circle cx="20" cy="20" r="16" fill="#fff" stroke="#2B2B2B" stroke-width="2"/><path d="M20 13l6 4.5-2.3 7h-7.4l-2.3-7z" fill="#2B2B2B"/><path d="M20 13V5M26 17.5l7-3M23.7 24.5l4.5 6.5M16.3 24.5l-4.5 6.5M14 17.5l-7-3" stroke="#2B2B2B" stroke-width="1.8"/>',
    car: '<path d="M5 26v-5l4-1 4-7h13l5 7 4 1v5z" fill="#D9473C" stroke="#9B2A22" stroke-width="2" stroke-linejoin="round"/><path d="M14.5 14.5h5v5.5h-8zM21.5 14.5h4l3.5 5.5h-7.5z" fill="#DCEBF7"/><circle cx="12" cy="27" r="4" fill="#2B2B2B"/><circle cx="28" cy="27" r="4" fill="#2B2B2B"/>',
    bus: '<rect x="5" y="7" width="30" height="23" rx="4" fill="#F2B632" stroke="#A9780F" stroke-width="2"/><rect x="9" y="11" width="9" height="7" rx="1" fill="#DCEBF7"/><rect x="22" y="11" width="9" height="7" rx="1" fill="#DCEBF7"/><circle cx="12" cy="31" r="3.6" fill="#2B2B2B"/><circle cx="28" cy="31" r="3.6" fill="#2B2B2B"/>',
    fish: '<path d="M4 20c6-9 18-11 25-3l7-6v18l-7-6C22 31 10 29 4 20z" fill="#F08A3C" stroke="#B05A18" stroke-width="2" stroke-linejoin="round"/><circle cx="11" cy="18" r="2" fill="#2B2B2B"/>',
    heart: '<path d="M20 34S5 25 5 15c0-5 4-9 8.5-9 3 0 5.2 1.7 6.5 4 1.3-2.3 3.5-4 6.5-4C31 6 35 10 35 15c0 10-15 19-15 19z" fill="#E0567A" stroke="#A2304F" stroke-width="2"/>',
    square: '<rect x="6" y="6" width="28" height="28" rx="5" fill="#6C9BC6" stroke="#3E6F9C" stroke-width="2"/>'
  };
  function iconOf(cfg, c) { var k = (cfg.icons && cfg.icons[c]) || cfg.icon || 'smile'; return ICONS[k] ? k : 'smile'; }
  function picSVG(k) { return '<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false">' + ICONS[k] + '</svg>'; }
  var XSVG = '<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M4 4L16 16M16 4L4 16" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/></svg>';
  function tallySVG(n) {
    var out = '', g = Math.floor(n / 5), r = n % 5, i, j;
    for (i = 0; i < g; i++) { out += '<svg class="gr-tg" viewBox="0 0 30 22" aria-hidden="true" focusable="false">'; for (j = 0; j < 4; j++) out += '<path d="M' + (5 + j * 6) + ' 3V19" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>'; out += '<path d="M2 17L28 5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>'; }
    if (r) { out += '<svg class="gr-tg" viewBox="0 0 ' + (r * 6 + 4) + ' 22" style="width:' + (r * 6 + 4) + 'px" aria-hidden="true" focusable="false">'; for (j = 0; j < r; j++) out += '<path d="M' + (5 + j * 6) + ' 3V19" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>'; out += '</svg>'; }
    return out || '<span class="gr-tnone">–</span>';
  }

  /* ---------- the graph itself as an HTML string (the tool repaints it; G23Fig uses it as it is) ---------- */
  // v: { live (interactive), show (numbers), sel, editable(cat), cards }
  function isH(st, cfg) { return st.type === 'line' ? false : cfg.horizontal != null ? !!cfg.horizontal : st.type === 'picture'; }
  function trackAttrs(st, cfg, v, i, c) {
    if (!v.live) return '';
    var ed = v.editable(c), h = isH(st, cfg), mx = st.type === 'picture' ? st.max : st.max;
    var now = st.type === 'picture' ? st.pics[c] : st.values[c];
    var hint = st.type === 'line' ? 'Tap to put an X here. Up and down arrows add or take away an X; left and right go along the line.'
      : (h ? 'Left and right arrows change it; up and down go to the next row.' : 'Up and down arrows change it; left and right go to the next bar.');
    return ' role="slider" tabindex="' + (i === v.sel ? 0 : -1) + '" aria-orientation="' + (h ? 'horizontal' : 'vertical') + '" aria-valuemin="0" aria-valuemax="' + mx + '" aria-valuenow="' + now + '" aria-valuetext="' + esc(valueText(st, cfg, c, v.show)) + '" aria-label="' + esc(st.type === 'line' ? 'Over ' + fracWords(+c) : labOf(cfg, c, st)) + '"' + (ed ? '' : ' aria-readonly="true" aria-disabled="true"') + ' title="' + esc(ed ? hint : 'This one is already done.') + '"';
  }
  // the key: "Key: (picture) = 2   (half picture) = 1" (head: false leaves out the word Key and the whole picture)
  function keyHTML(st, cfg, whole) {
    var cats = st.categories, k0 = iconOf(cfg, cats[0]), same = cats.every(function (c) { return iconOf(cfg, c) === k0; }), out = '';
    if (whole) out += '<b>Key:</b> ' + (same ? '<span class="gr-kp">' + picSVG(k0) + '</span> = ' : 'each picture = ') + st.key;
    if (st.half && st.key % 2 === 0) out += ' <span class="gr-khalf">' + (same ? '<span class="gr-kp half">' + picSVG(k0) + '</span> = ' : 'half a picture = ') + st.key / 2 + '</span>';
    return out;
  }
  function pct(x) { return r6(x * 100) + '%'; }
  function plotHTML(st, cfg, v) {
    var cats = st.categories, out = '', h = isH(st, cfg);
    var cls = function (i, c) { return 'gr-track' + (v.live && i === v.sel ? ' gr-sel' : '') + (v.live ? (v.editable(c) ? ' gr-ed' : ' gr-fixed') : ''); };
    if (st.type === 'picture') {
      out += '<div class="gr-pic ' + (h ? 'gr-h' : 'gr-v') + '" style="--n:' + st.max + ';--k:' + cats.length + '">';
      var row = function (c, i) {
        var p = st.pics[c], k = iconOf(cfg, c), s = '';
        for (var j = 0; j < st.max; j++) {
          var f = p - j, kind = f >= 1 ? 'full' : f >= 0.5 ? 'half' : 'none';
          s += '<span class="gr-slot ' + kind + '">' + (kind !== 'none' ? '<span class="gr-p">' + picSVG(k) + '</span>' : '') + '</span>';
        }
        return '<div class="' + cls(i, c) + '" data-i="' + i + '"' + trackAttrs(st, cfg, v, i, c) + '><div class="gr-slots">' + s + '</div>' + (v.show ? '<span class="gr-num">' + r6(st.values[c]) + '</span>' : '') + '</div>';
      };
      if (h) cats.forEach(function (c, i) { out += '<div class="gr-prow"><div class="gr-lab">' + esc(labOf(cfg, c, st)) + '</div>' + row(c, i) + '</div>'; });
      else { out += '<div class="gr-pcols">'; cats.forEach(function (c, i) { out += row(c, i); }); out += '</div><div class="gr-labs">'; cats.forEach(function (c) { out += '<div class="gr-lab">' + esc(labOf(cfg, c, st)) + '</div>'; }); out += '</div>'; }
      if (!v.noKey) out += '<div class="gr-key">' + keyHTML(st, cfg, true) + '</div>';
      return out + '</div>';
    }
    if (st.type === 'bar') {
      // grid lines stop at the last one that fits under max (max need not be a multiple of the scale); the top line is
      // numbered only when it is far enough above the last numbered line not to overlap it (e.g. no "41" over "40")
      var top = st.max, lines = Math.floor(top / st.scale + 1e-9), every = Math.max(1, Math.ceil(lines / 12)), grid = '';
      for (var n = 0; n <= lines; n++) {
        var val = r6(n * st.scale), at = pct(val / top), lab = n % every === 0 || (n === lines && n % every >= every * 0.75);
        grid += '<div class="gr-gl' + (n === 0 ? ' gr-base' : '') + '" style="' + (h ? 'left:' : 'bottom:') + at + '">' + (lab ? '<span class="gr-tick">' + val + '</span>' : '') + '</div>';
      }
      out += '<div class="gr-bar ' + (h ? 'gr-h' : 'gr-v') + '" style="--k:' + cats.length + '">' + (cfg.axis ? '<div class="gr-axis">' + esc(cfg.axis) + '</div>' : '');
      var bar = function (c, i) {
        var val = st.values[c];
        return '<div class="' + cls(i, c) + '" data-i="' + i + '"' + trackAttrs(st, cfg, v, i, c) + '><div class="gr-fill" style="' + (h ? 'width:' : 'height:') + pct(val / top) + '">' + (v.live && v.editable(c) ? '<span class="gr-grip" aria-hidden="true"></span>' : '') + (v.show ? '<span class="gr-num">' + r6(val) + '</span>' : '') + '</div></div>';
      };
      if (h) {
        out += '<div class="gr-bplot"><div class="gr-labcol">'; cats.forEach(function (c) { out += '<div class="gr-lab">' + esc(labOf(cfg, c, st)) + '</div>'; });
        out += '</div><div class="gr-area"><div class="gr-grid">' + grid + '</div><div class="gr-rows">'; cats.forEach(function (c, i) { out += bar(c, i); }); out += '</div></div></div>';
      } else {
        out += '<div class="gr-bplot"><div class="gr-area"><div class="gr-grid">' + grid + '</div><div class="gr-cols">'; cats.forEach(function (c, i) { out += bar(c, i); }); out += '</div></div></div>';
        out += '<div class="gr-labs">'; cats.forEach(function (c) { out += '<div class="gr-lab">' + esc(labOf(cfg, c, st)) + '</div>'; }); out += '</div>';
      }
      return out + '</div>';
    }
    // line plot: a column of Xs over each mark, then the number line
    out += '<div class="gr-lp" style="--t:' + cats.length + ';--m:' + st.max + '"><div class="gr-lcols">';
    cats.forEach(function (c, i) { var xs = ''; for (var j = 0; j < st.values[c]; j++) xs += '<span class="gr-x">' + XSVG + '</span>'; out += '<div class="' + cls(i, c) + '" data-i="' + i + '"' + trackAttrs(st, cfg, v, i, c) + '>' + xs + '</div>'; });
    out += '</div><div class="gr-nl"><div class="gr-nlbar"></div>';
    var wholes = cfg.labels === 'wholes'; // only the whole numbers are numbered (the other labels keep their space, hidden)
    var fo = fracOpt(cfg);
    if (fo) cats.forEach(function (c) {
      // stacked labels; tick length by the halving (whole, half, quarter, eighth); a label off the 'every' step is hidden, and
      // one off the 'narrow' step takes the gr-q class, whose label the 560 px container rule in graphs.css hides on a phone
      var x = +c, f = r6(x - Math.floor(x + 1e-9)), lvl = f === 0 ? 0 : multOf(f, 0.5) ? 1 : multOf(f, 0.25) ? 2 : 3;
      var show = !(wholes && f !== 0) && multOf(x, fo.every), nar = fo.narrow && !multOf(x, fo.narrow);
      var tick = lvl ? ' style="height:' + [12, 10, 8, 6][lvl] + 'px;margin-top:-' + [6, 5, 4, 3][lvl] + 'px;width:2px"' : '';
      out += '<div class="gr-nt ' + (nar ? 'gr-q' : lvl ? 'gr-hf' : 'gr-w') + ' gr-fl"><i' + tick + '></i><span style="font-size:16px;line-height:1;margin-top:4px' + (show ? '' : ';visibility:hidden') + '">' + stackHTML(x, fo.den) + '</span></div>';
    });
    else cats.forEach(function (c) { var x = +c, f = r6(x - Math.floor(x + 1e-9)), kind = f === 0 ? 'w' : f === 0.5 ? 'hf' : 'q'; out += '<div class="gr-nt gr-' + kind + '"><i></i><span' + (wholes && f !== 0 ? ' style="visibility:hidden"' : '') + '>' + frac(x) + '</span></div>'; });
    out += '</div>' + (cfg.unit ? '<div class="gr-unit">' + esc(cfg.unit) + '</div>' : '') + '</div>';
    return out;
  }
  function tableHTML(st, cfg, mode) {
    if (!mode || st.type === 'line' || !st.data) return '';
    var out = '<table class="gr-table"><caption>' + (mode === 'tally' ? 'Tally' : 'Data') + '</caption><tbody>';
    st.categories.forEach(function (c) { var n = st.data[c] || 0; out += '<tr><th scope="row">' + esc(labOf(cfg, c, st)) + '</th><td' + (mode === 'tally' ? ' aria-label="' + n + '"' : '') + '>' + (mode === 'tally' ? tallySVG(n) : n) + '</td></tr>'; });
    return out + '</tbody></table>';
  }
  function cardList(st) { var out = []; if (st.data) st.categories.forEach(function (c) { for (var j = 0; j < st.data[c]; j++) out.push(c); }); return out; }
  function tableMode(st, cfg) {
    if (cfg.table === false) return null;
    if (st.type === 'line') return cfg.table === 'cards' || (cfg.table == null && st.data && !cfg.given) || cfg.table === true ? 'cards' : null;
    return cfg.table === 'tally' || cfg.table === 'number' ? cfg.table : cfg.table === true ? 'number' : null;
  }
  // words for a still graph: what a reader sees, never a total or a difference
  function altOf(st, cfg) {
    var nm = { picture: 'Picture graph', bar: 'Bar graph', line: 'Line plot' }[st.type] + (cfg.title ? ': ' + cfg.title : '') + '. ';
    if (st.type === 'picture') return nm + 'Key: each picture is ' + st.key + '. ' + st.categories.map(function (c) { return labOf(cfg, c, st) + ', ' + picWords(st.pics[c]); }).join('; ') + '.';
    if (st.type === 'bar') return nm + 'The scale counts by ' + st.scale + '. ' + st.categories.map(function (c) { return labOf(cfg, c, st) + ' bar ' + (st.values[c] ? barWords(st.values[c], st.scale) : 'at 0'); }).join('; ') + '.';
    var with_ = st.categories.filter(function (c) { return st.values[c]; });
    return nm + 'A number line from ' + fracWords(st.lo) + ' to ' + fracWords(st.hi) + (cfg.unit ? ' ' + cfg.unit : '') + '. ' + (with_.length ? with_.map(function (c) { return xWords(st.values[c]) + ' over ' + fracWords(+c); }).join('; ') : 'No Xs') + '.';
  }
  function figHTML(cfg, ex) {
    cfg = cfg || {};
    var st = graphState(cfg, ex || {}), mode = tableMode(st, cfg), show = cfg.readout === 'live';
    var v = { live: false, show: show, sel: -1, editable: function () { return false; } };
    var out = '<div class="g23gr gr-still gr-' + st.type + '" role="img" aria-label="' + esc(cfg.alt || altOf(st, cfg)) + '"><div class="gr-in" aria-hidden="true">';
    if (cfg.title) out += '<div class="gr-head"><div class="gr-title">' + esc(cfg.title) + '</div></div>';
    if (mode === 'cards') { out += '<div class="gr-cards">'; cardList(st).forEach(function (c) { out += '<span class="gr-card">' + labHTML(cfg, +c, true) + '</span>'; }); out += '</div>'; }
    var tb = mode && mode !== 'cards' ? tableHTML(st, cfg, mode) : '';
    out += '<div class="gr-body' + (tb ? ' gr-withtable' : '') + '">' + (tb ? '<div class="gr-side">' + tb + '</div>' : '') + '<div class="gr-plotwrap">' + plotHTML(st, cfg, v) + '</div></div>';
    return out + '</div></div>';
  }

  var api = { state: graphState, fig: figHTML, icons: Object.keys(ICONS), frac: frac };
  var T = W.G23Tools = W.G23Tools || {};
  function mergeFig() { var Fg = W.G23Fig = W.G23Fig || {}; Fg.graph = figHTML; }
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document === 'undefined' || !document.createElement) { T.graph = T.graph || function () { throw new Error('G23Tools.graph needs a page'); }; T.graph.state = graphState; T.graph.fig = figHTML; mergeFig(); return; }

  /* ================= the interactive tool ================= */
  function el(tag, a, kids) {
    var e = document.createElement(tag);
    if (a) for (var k in a) { var v = a[k]; if (v == null || v === false) continue; if (k === 'text') e.textContent = v; else if (k === 'html') e.innerHTML = v; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v); }
    (kids || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  var reduced = W.matchMedia ? W.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

  T.graph = function (cfg) {
    cfg = cfg || {};
    var S = graphState(cfg, {}), type = S.type, still = !!cfg.still, locked = still;
    var rmode = { live: 'show', hidden: 'hide', toggle: 'toggle', show: 'show', hide: 'hide' }[cfg.readout] || 'hide';
    if (type === 'line' && rmode === 'toggle') rmode = 'hide';
    var shown = rmode === 'show', peeks = 0, log = [], subs = [], t0 = Date.now();
    var kc = choices(cfg.keyChoice), sc = choices(cfg.scaleChoice);
    var key = S.key, scale = S.scale, pics = S.pics ? Object.assign({}, S.pics) : null, vals = Object.assign({}, S.values);
    var sel = 0, cardSel = null, used = [], tmode = tableMode(S, cfg), cards = tmode === 'cards' ? cardList(S) : [];
    function ms() { return Date.now() - t0; }
    function cur() { return graphState(cfg, type === 'picture' ? { pics: pics, key: key, peeks: peeks } : type === 'bar' ? { values: vals, scale: scale, peeks: peeks } : { values: vals, peeks: peeks }); }
    function get() { var st = cur(); st.log = log.slice(); return st; }
    function load(st) { key = st.key; scale = st.scale; pics = st.pics ? Object.assign({}, st.pics) : null; vals = Object.assign({}, st.values); peeks = st.peeks; }

    if (still) {
      var sn = el('div', { 'class': 'gr-stillwrap', html: figHTML(cfg) });
      return { node: sn, get: get, onChange: function (f) { subs.push(f); }, lock: function () { }, showNumbers: function () { },
        set: function (s) { load(graphState(cfg, s || {})); var c2 = Object.assign({}, cfg); delete c2.given; sn.innerHTML = figHTML(Object.assign(c2, { given: cur().values, key: key, scale: scale })); } };
    }

    function editable(c) { var a = cfg.allow; if (a === false) return false; if (Array.isArray(a)) return a.map(function (x) { return typeof x === 'number' ? num(x) : String(x); }).indexOf(c) >= 0; return true; }
    var H = isH(S, cfg);

    /* ---------- the frame ---------- */
    var root = el('div', { 'class': 'g23gr gr-' + type + (H ? ' gr-horiz' : ''), role: 'group', 'aria-label': ({ picture: 'Picture graph', bar: 'Bar graph', line: 'Line plot' })[type] + (cfg.title ? ': ' + cfg.title : '') });
    var head = el('div', { 'class': 'gr-head' });
    if (cfg.title) head.appendChild(el('div', { 'class': 'gr-title', text: cfg.title }));
    var chooser = null, chBtns = [];
    if ((type === 'picture' && kc) || (type === 'bar' && sc)) {
      var list = type === 'picture' ? kc : sc;
      chooser = el('div', { 'class': 'gr-choose', role: 'group', 'aria-label': type === 'picture' ? 'Choose the key: each picture stands for' : 'Choose what the scale counts by' });
      chooser.appendChild(el('span', { 'class': 'gr-chl', html: type === 'picture' ? 'Key: <span class="gr-kp">' + picSVG(iconOf(cfg, S.categories[0])) + '</span> =' : 'Count by' }));
      list.forEach(function (n) {
        var b = el('button', { type: 'button', 'class': 'gr-btn gr-chb', text: String(n), 'data-n': n, 'aria-label': (type === 'picture' ? 'Each picture is ' : 'Count by ') + n, onclick: function () { if (locked) return; choose(n); } });
        chBtns.push(b); chooser.appendChild(b);
      });
      head.appendChild(chooser);
    }
    var keyBox = null;
    if (type === 'picture') { keyBox = el('div', { 'class': chooser ? 'gr-keyx' : 'gr-key gr-keyhead' }); (chooser || head).appendChild(keyBox); }
    if (head.children.length) root.appendChild(head);
    var cardRow = null;
    if (cards.length) { cardRow = el('div', { 'class': 'gr-cards', role: 'group', 'aria-label': 'Data cards. Drag a card onto the line, or tap a card and then tap where it goes.' }); root.appendChild(cardRow); }
    var tb = tmode && tmode !== 'cards' ? tableHTML(S, cfg, tmode) : '';
    var body = el('div', { 'class': 'gr-body' + (tb ? ' gr-withtable' : '') });
    if (tb) body.appendChild(el('div', { 'class': 'gr-side', html: tb }));
    var plot = el('div', { 'class': 'gr-plotwrap' }); body.appendChild(plot); root.appendChild(body);
    var selName = el('span', { 'class': 'gr-selname', 'aria-hidden': 'true' });
    var minus = el('button', { type: 'button', 'class': 'gr-btn gr-step', onclick: function () { step(-1, 'btn'); } });
    var plus = el('button', { type: 'button', 'class': 'gr-btn gr-step', onclick: function () { step(1, 'btn'); } });
    function move(d) { if (locked) return; sel = Math.max(0, Math.min(S.categories.length - 1, sel + d)); paint(); say(valueText(cur(), cfg, catAt(sel), shown)); }
    var prevB = type === 'line' ? el('button', { type: 'button', 'class': 'gr-btn gr-mv', text: '◀', 'aria-label': 'Go left along the line', onclick: function () { move(-1); } }) : null;
    var nextB = type === 'line' ? el('button', { type: 'button', 'class': 'gr-btn gr-mv', text: '▶', 'aria-label': 'Go right along the line', onclick: function () { move(1); } }) : null;
    var halfB = type === 'picture' && S.half ? el('button', { type: 'button', 'class': 'gr-btn gr-half', onclick: function () { toggleHalf('btn'); } }) : null;
    var peekB = rmode === 'toggle' ? el('button', { type: 'button', 'class': 'gr-btn gr-peek', onclick: function () { if (locked) return; shown = !shown; if (shown) peeks++; log.push({ a: 'peek', on: shown, ms: ms() }); say(shown ? 'Numbers shown.' : 'Numbers hidden.'); changed(); } }) : null;
    var resetB = el('button', { type: 'button', 'class': 'gr-btn gr-reset', text: '↺ Start again', onclick: function () { if (locked) return; load(graphState(cfg, { peeks: peeks })); used = []; cardSel = null; log.push({ a: 'reset', ms: ms() }); say('Started again.'); changed(); } });
    var foot = el('div', { 'class': 'gr-foot' }, [el('div', { 'class': 'gr-selbox' }, [selName, prevB, nextB, minus, plus, halfB]), el('div', { 'class': 'gr-btns' }, [peekB, resetB])]);
    root.appendChild(foot);
    var live = el('div', { 'class': 'sr-only', 'aria-live': 'polite', role: 'status' }); root.appendChild(live);
    function say(t) { live.textContent = ''; live.textContent = t; }

    /* ---------- actions ---------- */
    function catAt(i) { return S.categories[i]; }
    function setVal(i, v, by, pt, quiet) {
      var c = catAt(i); if (locked || !editable(c)) return false;
      var st = cur(), before = type === 'picture' ? pics[c] : vals[c];
      if (type === 'picture') { v = Math.max(0, Math.min(st.max, st.half ? Math.round(v * 2) / 2 : Math.round(v))); pics[c] = v; }
      else if (type === 'bar') { v = Math.max(0, Math.min(st.max, r6(Math.round(v / st.snap) * st.snap))); vals[c] = v; }
      else { v = Math.max(0, Math.min(st.max, Math.round(v))); vals[c] = v; }
      if (v === before) return false;
      if (!quiet) { pushLog(c, before, v, by, pt); say(valueText(cur(), cfg, c, shown)); }
      return true;
    }
    function pushLog(c, before, v, by, pt, card) {
      var e = type === 'line' ? { a: v > before ? 'add' : 'remove', cat: c, v: +c, n: v, by: by } : { a: 'set', cat: c, v: type === 'picture' ? r6(v * key) : v, by: by };
      if (type === 'picture') e.pics = v;
      if (pt) e.pt = pt; if (card != null) e.card = +card;
      e.ms = ms(); log.push(e);
    }
    function stepSize() { var st = cur(); return type === 'picture' ? 1 : type === 'bar' ? st.snap : 1; }
    function step(d, by) {
      if (locked) return;
      var c = catAt(sel), now = type === 'picture' ? pics[c] : vals[c], s = stepSize();
      if (type === 'picture' && d < 0 && now % 1) s = 0.5;
      if (type === 'line' && d > 0 && cardSel != null) { placeCard(sel, by); return; }
      if (!editable(c)) { say('That one is already done.'); return; }
      if (setVal(sel, now + d * s, by)) changed(); else { say(valueText(cur(), cfg, c, shown)); bump(); }
    }
    function toggleHalf(by) {
      if (locked) return; var c = catAt(sel); if (!editable(c)) return;
      var p = pics[c], np = p % 1 ? p - 0.5 : p + 0.5;
      if (np > cur().max) { bump(); return; }
      if (setVal(sel, np, by)) changed();
    }
    function choose(n) {
      if (type === 'picture') { if (key === n) return; key = n; log.push({ a: 'key', v: n, ms: ms() }); say('Key: each picture is ' + n + '.'); }
      else { if (scale === n) return; scale = n; log.push({ a: 'scale', v: n, ms: ms() }); say('The scale counts by ' + n + '.'); }
      changed();
    }
    function placeCard(i, by, pt) {
      var c = catAt(i); if (locked || !editable(c) || cardSel == null) return;
      var st = cur(); if (vals[c] >= st.max) { bump(); return; }
      var before = vals[c]; vals[c] = before + 1;
      pushLog(c, before, vals[c], by, pt, cards[cardSel]);
      used.push(cardSel); var cv = cards[cardSel]; cardSel = null;
      say('Put the ' + fracWords(+cv) + (cfg.unit ? ' ' + cfg.unit : '') + ' card at ' + fracWords(+c) + '. ' + valueText(cur(), cfg, c, shown));
      changed();
    }
    function bump() { root.classList.remove('gr-bump'); void root.offsetWidth; if (!reduced.matches) root.classList.add('gr-bump'); }

    /* ---------- pointer: tap or drag on a row, bar or column (mouse, pen and touch) ---------- */
    var drag = null, ghost = null;
    function fracAt(e, d) {
      var r = d.rect, f = d.h ? (e.clientX - r.left) / r.width : (r.bottom - e.clientY) / r.height;
      return Math.max(0, Math.min(1, f));
    }
    function trackOf(t) { while (t && t !== plot) { if (t.classList && t.classList.contains('gr-track')) return t; t = t.parentNode; } return null; }
    plot.addEventListener('pointerdown', function (e) {
      if (locked || (e.button != null && e.button > 0)) return;
      var t = trackOf(e.target); if (!t) return;
      var i = +t.getAttribute('data-i'), c = catAt(i);
      e.preventDefault();
      sel = i; wantFocus = true;
      if (!editable(c)) { paint(); say('That one is already done.'); return; }
      var area = type === 'picture' ? t.querySelector('.gr-slots') : t;
      drag = { i: i, x: e.clientX, y: e.clientY, moved: false, h: type === 'line' ? false : H, rect: area.getBoundingClientRect(), pt: e.pointerType || 'mouse', before: type === 'picture' ? pics[c] : vals[c] };
      try { plot.setPointerCapture(e.pointerId); } catch (x) { }
      if (type === 'bar') setVal(i, fracAt(e, drag) * cur().max, 'tap', drag.pt, true);
      changed(true);
    });
    plot.addEventListener('pointermove', function (e) {
      if (!drag) return;
      if (!drag.moved && Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) < 8) return;
      drag.moved = true; e.preventDefault();
      var st = cur(), f = fracAt(e, drag), v;
      if (type === 'picture') v = Math.ceil(f * st.max - 0.15);
      else if (type === 'bar') v = f * st.max;
      else v = Math.round(f * st.max);
      if (setVal(drag.i, v, 'drag', drag.pt, true)) changed(true);
    });
    function endDrag(e, cancel) {
      if (!drag) return;
      var d = drag, c = catAt(d.i); drag = null;
      if (cancel) { return; }
      if (!d.moved) {
        if (type === 'picture') { var j = Math.max(1, Math.ceil(fracAt(e, d) * cur().max)); setVal(d.i, pics[c] === j ? j - 1 : j, 'tap', d.pt, true); }
        else if (type === 'line') { if (cardSel != null) { placeCard(d.i, 'tap', d.pt); return; } setVal(d.i, vals[c] + 1, 'tap', d.pt, true); }
      }
      var now = type === 'picture' ? pics[c] : vals[c];
      if (now !== d.before) { pushLog(c, d.before, now, d.moved ? 'drag' : 'tap', d.pt); say(valueText(cur(), cfg, c, shown)); }
      else if (type === 'line' && !d.moved) bump();
      changed();
    }
    plot.addEventListener('pointerup', function (e) { endDrag(e, false); });
    plot.addEventListener('pointercancel', function (e) { endDrag(e, true); });
    plot.addEventListener('lostpointercapture', function () { if (drag) { var d = drag; drag = null; var c = catAt(d.i), now = type === 'picture' ? pics[c] : vals[c]; if (now !== d.before) { pushLog(c, d.before, now, 'drag', d.pt); changed(); } } });

    /* ---------- keyboard: arrows along the value change it, arrows across move to the next one ---------- */
    plot.addEventListener('keydown', function (e) {
      var t = trackOf(e.target); if (!t || locked) return;
      var up = H ? 'ArrowRight' : 'ArrowUp', dn = H ? 'ArrowLeft' : 'ArrowDown', nx = H ? 'ArrowDown' : 'ArrowRight', pv = H ? 'ArrowUp' : 'ArrowLeft';
      var n = S.categories.length, c = catAt(sel), st = cur();
      if (e.key === nx || e.key === pv) { e.preventDefault(); sel = Math.max(0, Math.min(n - 1, sel + (e.key === nx ? 1 : -1))); wantFocus = true; paint(); say(valueText(cur(), cfg, catAt(sel), shown)); return; }
      if (e.key === up || e.key === '+' || e.key === '=') { e.preventDefault(); if (type === 'picture' && st.half && e.key === up) { if (setVal(sel, pics[c] + 0.5, 'key')) changed(); else bump(); } else step(1, 'key'); return; }
      if (e.key === dn || e.key === '-') { e.preventDefault(); if (type === 'picture' && st.half && e.key === dn) { if (setVal(sel, pics[c] - 0.5, 'key')) changed(); else bump(); } else step(-1, 'key'); return; }
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (type === 'line') step(1, 'key'); else if (type === 'picture') step(1, 'key'); return; }
      if (e.key === 'PageUp' || e.key === 'PageDown') { e.preventDefault(); var big = type === 'bar' ? st.scale : type === 'picture' ? 1 : 5, now = type === 'picture' ? pics[c] : vals[c]; if (setVal(sel, now + (e.key === 'PageUp' ? big : -big), 'key')) changed(); return; }
      if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); if (setVal(sel, e.key === 'Home' ? 0 : st.max, 'key')) changed(); return; }
      if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); if (setVal(sel, 0, 'key')) changed(); }
    });

    /* ---------- data cards (line plot): drag one onto the line, or tap it and then tap where it goes ---------- */
    function paintCards() {
      if (!cardRow) return;
      cardRow.innerHTML = '';
      cards.forEach(function (cv, k) {
        var isUsed = used.indexOf(k) >= 0;
        var b = el('button', { type: 'button', 'class': 'gr-card' + (isUsed ? ' gr-used' : '') + (cardSel === k ? ' gr-on' : ''), 'data-k': k, 'aria-pressed': cardSel === k ? 'true' : 'false', 'aria-disabled': isUsed || locked ? 'true' : null, 'aria-label': fracWords(+cv) + (cfg.unit ? ' ' + cfg.unit : '') + (isUsed ? ', on the line' : ''), html: labHTML(cfg, +cv, true) + (isUsed ? '<span class="gr-ck" aria-hidden="true">✓</span>' : '') });
        b.addEventListener('click', function () { if (isUsed || locked || (noClickK === k && Date.now() - noClick < 400)) return; cardSel = cardSel === k ? null : k; say(cardSel === k ? 'Picked the ' + fracWords(+cv) + ' card. Now tap where it goes on the line, or press Enter on the line.' : 'Card put down.'); paint(); if (cardSel === k) { wantFocus = true; paint(); } });
        b.addEventListener('keydown', function (e) { var bs = [].slice.call(cardRow.querySelectorAll('.gr-card')), i = bs.indexOf(b); if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); var j = Math.max(0, Math.min(bs.length - 1, i + (e.key === 'ArrowRight' ? 1 : -1))); bs[j].focus(); } });
        b.addEventListener('pointerdown', function (e) {
          if (isUsed || locked || (e.button != null && e.button > 0)) return;
          cdrag = { k: k, b: b, x: e.clientX, y: e.clientY, on: false, pt: e.pointerType || 'mouse' };
          try { b.setPointerCapture(e.pointerId); } catch (x) { }
        });
        b.addEventListener('pointermove', function (e) {
          if (!cdrag || cdrag.b !== b) return;
          if (!cdrag.on) { if (Math.abs(e.clientX - cdrag.x) + Math.abs(e.clientY - cdrag.y) < 10) return; cdrag.on = true; ghost = el('div', { 'class': 'gr-ghost', html: labHTML(cfg, +cv, true) }); document.body.appendChild(ghost); b.classList.add('gr-lifted'); }
          e.preventDefault(); ghost.style.left = e.clientX + 'px'; ghost.style.top = e.clientY + 'px';
          var t = hit(e); [].forEach.call(plot.querySelectorAll('.gr-over'), function (x) { if (x !== t) x.classList.remove('gr-over'); }); if (t) t.classList.add('gr-over');
        });
        var endC = function (e, cancel) {
          if (!cdrag || cdrag.b !== b) return;
          var d = cdrag; cdrag = null; if (ghost) { ghost.remove(); ghost = null; } b.classList.remove('gr-lifted');
          [].forEach.call(plot.querySelectorAll('.gr-over'), function (x) { x.classList.remove('gr-over'); });
          if (!d.on) return; noClick = Date.now(); noClickK = d.k; if (cancel) return;
          var t = hit(e); if (!t) { say('The card needs to go over the number line.'); return; }
          cardSel = d.k; sel = +t.getAttribute('data-i'); placeCard(sel, 'drag', d.pt);
        };
        b.addEventListener('pointerup', function (e) { endC(e, false); });
        b.addEventListener('pointercancel', function (e) { endC(e, true); });
        cardRow.appendChild(b);
      });
    }
    var cdrag = null, noClick = 0, noClickK = null;
    function hit(e) {
      var ts = plot.querySelectorAll('.gr-track');
      for (var i = 0; i < ts.length; i++) { var r = ts[i].getBoundingClientRect(); if (e.clientX >= r.left && e.clientX < r.right && e.clientY >= r.top - 10 && e.clientY <= r.bottom + 60) return ts[i]; }
      return null;
    }

    /* ---------- painting ---------- */
    var wantFocus = false;
    function paint() {
      var st = cur(), had = wantFocus || (document.activeElement && plot.contains(document.activeElement)); wantFocus = false;
      plot.innerHTML = plotHTML(st, cfg, { live: !locked, show: shown, sel: sel, editable: editable, noKey: true });
      if (keyBox) keyBox.innerHTML = keyHTML(st, cfg, !chooser);
      if (locked) { plot.setAttribute('role', 'img'); plot.setAttribute('aria-label', altOf(st, cfg)); } else { plot.removeAttribute('role'); plot.removeAttribute('aria-label'); }
      if (had && !locked) { var t = plot.querySelector('.gr-track[data-i="' + sel + '"]'); if (t) t.focus({ preventScroll: true }); }
      var c = catAt(sel), ed = editable(c);
      var nm = type === 'line' ? 'Over ' + frac(+c) : labOf(cfg, c, st);
      if (type === 'line' && fracOpt(cfg)) selName.innerHTML = 'Over ' + labHTML(cfg, +c); else selName.textContent = nm;
      if (type === 'picture') {
        var ic = picSVG(iconOf(cfg, c));
        minus.innerHTML = '− <span class="gr-mi">' + ic + '</span>'; plus.innerHTML = '+ <span class="gr-mi">' + ic + '</span>';
        minus.setAttribute('aria-label', 'Take a picture off ' + nm); plus.setAttribute('aria-label', 'Add a picture to ' + nm);
        if (halfB) { halfB.innerHTML = '½ <span class="gr-mi half">' + ic + '</span>'; halfB.setAttribute('aria-label', (pics[c] % 1 ? 'Take the half picture off ' : 'Add a half picture to ') + nm); halfB.setAttribute('aria-pressed', pics[c] % 1 ? 'true' : 'false'); halfB.disabled = locked || !ed; }
      } else if (type === 'bar') {
        minus.textContent = H ? '◀' : '▼'; plus.textContent = H ? '▶' : '▲';
        minus.setAttribute('aria-label', 'Make the ' + nm + ' bar shorter'); plus.setAttribute('aria-label', 'Make the ' + nm + ' bar longer');
      } else {
        minus.innerHTML = '− <span class="gr-mx">' + XSVG + '</span>'; plus.innerHTML = '+ <span class="gr-mx">' + XSVG + '</span>';
        minus.setAttribute('aria-label', 'Take an X off ' + fracWords(+c)); plus.setAttribute('aria-label', (cardSel != null ? 'Put the card at ' : 'Put an X over ') + fracWords(+c));
      }
      var now = type === 'picture' ? pics[c] : vals[c];
      if (prevB) { prevB.disabled = locked || sel <= 0; nextB.disabled = locked || sel >= S.categories.length - 1; }
      minus.disabled = locked || !ed || now <= 0; plus.disabled = locked || !ed || now >= st.max;
      if (peekB) { peekB.textContent = shown ? '🙈 Hide numbers' : '👀 Show numbers'; peekB.setAttribute('aria-pressed', shown ? 'true' : 'false'); }
      chBtns.forEach(function (b) { var n = +b.getAttribute('data-n'); b.setAttribute('aria-pressed', n === (type === 'picture' ? key : scale) ? 'true' : 'false'); b.disabled = locked; });
      foot.hidden = locked || cfg.allow === false; root.classList.toggle('gr-locked', locked);
      if (chooser) chooser.classList.toggle('gr-off', locked);
      paintCards();
    }
    function changed(noPaintFocus) { paint(); var st = get(); subs.forEach(function (f) { f(st); }); }
    paint();

    return {
      node: root, get: get, onChange: function (f) { subs.push(f); },
      set: function (s) { drag = null; cardSel = null; var st = graphState(cfg, s || {}); load(st); used = []; log.push({ a: 'set-state', ms: ms() }); changed(); },
      lock: function () { locked = true; drag = null; cardSel = null; paint(); },
      showNumbers: function () { if (type !== 'line') { shown = true; paint(); } }
    };
  };
  T.graph.state = graphState;
  T.graph.fig = figHTML;

  // still figure, added to whatever G23Fig already holds (and again once every script has run)
  mergeFig();
  if (document.readyState === 'loading' && document.addEventListener) document.addEventListener('DOMContentLoaded', mergeFig);
})();
