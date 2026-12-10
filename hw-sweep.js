/* Sandy Flats Homework Arcade: domain and range by sweeping a line, and interval notation.
   Two task kinds for hw.js (it calls SFA_SWEEP.sweep / SFA_SWEEP.interval):

   sweep     The student drags a line across a graph: a vertical line left and right for the domain (mode 'x'), a
             horizontal line up and down for the range (mode 'y'). Where the line meets the graph, the axis fills in.
             At each end of the interval an animation shows what kind of end it is: a closed dot clamps shut inside
             square brackets (included), the point falls out of an open dot (not included), and an arrow sends ∞ off the
             edge (it never ends, so a round bracket). Then the student writes the interval with the bracket builder.
             { k: 'sweep', mode: 'x' | 'y', q, g: { range: [-6, 6], yrange: [-6, 6] },
               pieces: [{ p: [[x, y], ...] } or { fn: function (x) {}, from, to }, with ends: ['closed' | 'open' | 'arrow', ...]],
               ans: { a, ac, b, bc, at: [[x, y], [x, y]] }, hint, why }
             a and b are numbers, or -Infinity / Infinity; ac and bc say whether each end is included; at gives the graph
             point that makes each end (for the animation; leave out for an arrow).
   interval  Write an interval from an inequality or a number line. { k: 'interval', q, nl: { a, ac, b, bc, range }, ans, hint, why }
             nl (optional) draws the interval on a number line above the builder.

   Colours follow VISUALS.md: the graph is blue (#1D4ED8), the line you drag is amber (adjustable), the filled-in part
   of the axis is purple (#6D28D9, a derived result). Included is teal with a ✓ and the word, not included is red with a
   ✗ and the word, so colour is never the only cue. */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg', INF = Infinity;
  var COL = { ink: '#1B1A22', grid: '#E6DFCB', major: '#C9BEA2', graph: '#1D4ED8', drag: '#D97706', handle: '#FFD86B', handleEdge: '#8A6410', band: '#6D28D9', yes: '#0F766E', no: '#B3261E', paper: '#FBF8EE', tick: '#55505F' };
  var CSS = '.swp{display:flex;flex-direction:column;gap:10px;align-items:flex-start}' +
    '.swp svg{width:100%;max-width:420px;height:auto;background:' + COL.paper + ';border-radius:12px;touch-action:none;user-select:none;-webkit-user-select:none}' +
    '.swp svg.live{cursor:grab}.swp svg.live:active{cursor:grabbing}' +
    '.swp .swrow{display:flex;gap:10px;align-items:center;flex-wrap:wrap;width:100%;max-width:420px}' +
    '.swp input[type=range]{flex:1;min-width:160px;accent-color:' + COL.drag + ';height:30px}' +
    '.swp .swread{font:600 15px "IBM Plex Mono",monospace;min-width:9.5em}' +
    '.swp .swcap{max-width:420px;border-radius:12px;padding:10px 12px;font-size:15px;line-height:1.4;background:var(--panel2,#2a2638);border:2px solid var(--line,#444);min-height:2.8em}' +
    '.swp .swcap.yes{border-color:' + COL.yes + '}.swp .swcap.no{border-color:' + COL.no + '}.swp .swcap.inf{border-color:' + COL.band + '}' +
    '.swp .swcap b.y{color:#5fd3b8}.swp .swcap b.n{color:#ff8a80}.swp .swcap b.i{color:#c4a5ff}' +
    '.swp .swfound{font-size:13.5px;color:var(--muted,#aaa)}' +
    '.swp .swfound i{font-style:normal;display:inline-block;padding:2px 8px;border-radius:999px;border:1.5px solid var(--line,#555);margin-left:4px}' +
    '.swp .swfound i.got{border-color:#5fd3b8;color:#5fd3b8}' +
    '.ivb{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:4px}' +
    '.ivb .ivbr{font:700 40px "IBM Plex Mono",monospace;width:54px;height:62px;border-radius:12px;border:2px solid var(--line,#555);background:var(--panel2,#2a2638);color:var(--marquee,#ffc94a);cursor:pointer;padding:0;line-height:1}' +
    '.ivb .ivbr:hover,.ivb .ivbr:focus-visible{border-color:var(--marquee,#ffc94a)}' +
    '.ivb input{font:600 20px "IBM Plex Mono",monospace;width:84px;padding:10px 8px;border-radius:12px;border:2px solid var(--line,#555);background:#0E0C14;color:var(--ink,#fff);text-align:center}' +
    '.ivb input:focus{border-color:var(--marquee,#ffc94a);outline:none}' +
    '.ivb .cm{font:700 24px "IBM Plex Mono",monospace}' +
    '.ivx{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:13.5px;color:var(--muted,#aaa);margin-top:6px}' +
    '.ivx button{font:700 17px "IBM Plex Mono",monospace;padding:6px 12px;border-radius:999px;border:2px solid var(--line,#555);background:var(--panel2,#2a2638);color:var(--ink,#fff);cursor:pointer}' +
    '.swnl{width:100%;max-width:420px;height:auto;background:' + COL.paper + ';border-radius:12px}' +
    // graph and answer side by side, sized to the screen, so the answer and Check never need a scroll
    '.swp.two{display:grid;grid-template-columns:minmax(0,440px) minmax(330px,1fr);gap:14px 20px;align-items:start;width:100%}' +
    '.swp.two>svg{width:100%;max-width:min(440px,calc((100vh - 150px) * var(--ar)));max-width:min(440px,calc((100svh - 150px) * var(--ar)))}' +
    '.swp .swcol{display:flex;flex-direction:column;gap:10px;min-width:0}' +
    '.swp .swcol .hwrow{margin-top:2px}.swp .swcol .hwfb{margin:0}' +
    '@media (max-width:699px){.swp.two{grid-template-columns:minmax(0,1fr);gap:8px}.swp.two>svg{justify-self:center;max-width:none;width:min(100%,max(160px,calc((100vh - 430px) * var(--ar))));width:min(100%,max(160px,calc((100svh - 430px) * var(--ar))))}' +
    '.swp .swcol{gap:6px}.swp .swcap{font-size:13.5px;line-height:1.35;padding:7px 10px;min-height:0}.swp .swfound{font-size:12.5px}.ivx{margin-top:2px;gap:6px}.ivx .ivt{display:none}.ivx button{padding:4px 12px}.swp .swrow input[type=range]{height:26px}.ivb .ivbr{height:54px}.ivb input{padding:8px 6px}}' +
    '@keyframes swpulse{0%{r:8;opacity:1}100%{r:26;opacity:0}}.swp .pulse{animation:swpulse .9s ease-out 2}' +
    '@keyframes swshake{0%,100%{transform:translateX(0)}20%{transform:translateX(-4px)}40%{transform:translateX(4px)}60%{transform:translateX(-3px)}80%{transform:translateX(3px)}}.swp .shake{animation:swshake .5s ease-in-out}' +
    '@keyframes swfall{0%{transform:translateY(0);opacity:1}100%{transform:translateY(70px);opacity:0}}.swp .fall{animation:swfall 1.1s ease-in forwards}' +
    '@keyframes swclamp{0%{transform:scale(1.9);opacity:0}60%{transform:scale(.92);opacity:1}100%{transform:scale(1);opacity:1}}.swp .clamp{animation:swclamp .45s ease-out both;transform-box:fill-box;transform-origin:center}' +
    '@keyframes swfly{0%{opacity:1;transform:translate(0,0) scale(1)}100%{opacity:0;transform:translate(var(--dx),var(--dy)) scale(1.8)}}.swp .fly{animation:swfly 1.2s ease-out forwards}' +
    '@media (prefers-reduced-motion:reduce){.swp .pulse,.swp .shake,.swp .fall,.swp .clamp,.swp .fly{animation:none}.swp .fall,.swp .fly{opacity:0}}';
  function style() { if (document.getElementById('swpCss')) return; var s = document.createElement('style'); s.id = 'swpCss'; s.textContent = CSS; document.head.appendChild(s); }

  /* ---------- numbers and intervals ---------- */
  function fv(v) { if (v === -INF) return '−∞'; if (v === INF) return '∞'; var r = Math.round(v * 100) / 100; return String(r).replace('-', '−'); }
  function ivText(iv) { return (iv.ac ? '[' : '(') + fv(iv.a) + ', ' + fv(iv.b) + (iv.bc ? ']' : ')'); }
  function parseV(s) {
    s = String(s == null ? '' : s).trim().toLowerCase().replace(/−/g, '-').replace(/\s+/g, '');
    if (/^\+?(∞|inf|infinity)$/.test(s)) return INF;
    if (/^-(∞|inf|infinity)$/.test(s)) return -INF;
    if (/^-?\d+\/\d+$/.test(s)) { var p = s.split('/'); return +p[0] / +p[1]; }
    if (s === '' || isNaN(+s)) return NaN;
    return +s;
  }
  function same(a, b) { return a === b || (isFinite(a) && isFinite(b) && Math.abs(a - b) < 1e-6); }
  function inIv(v, iv) { return (v > iv.a || (iv.ac && same(v, iv.a))) && (v < iv.b || (iv.bc && same(v, iv.b))); }
  var WORD = { x: 'x', y: 'y' };

  /* ---------- the bracket builder: [ a , b ] ---------- */
  function builder(onEnter) {
    var root = document.createElement('div'), row = document.createElement('div'), ex = document.createElement('div'), last = null;
    row.className = 'ivb'; ex.className = 'ivx';
    function br(open) { var b = document.createElement('button'); b.type = 'button'; b.className = 'ivbr'; b.dataset.c = '1'; b.textContent = open ? '[' : ']'; b.setAttribute('aria-label', (open ? 'Left' : 'Right') + ' bracket: square (included). Tap to switch.');
      b.onclick = function () { if (b.disabled) return; var c = b.dataset.c !== '1'; b.dataset.c = c ? '1' : '0'; b.textContent = open ? (c ? '[' : '(') : (c ? ']' : ')'); b.setAttribute('aria-label', (open ? 'Left' : 'Right') + ' bracket: ' + (c ? 'square (included)' : 'round (not included)') + '. Tap to switch.'); }; return b; }
    function inp(lab) { var i = document.createElement('input'); i.type = 'text'; i.autocomplete = 'off'; i.spellcheck = false; i.setAttribute('aria-label', lab); i.setAttribute('inputmode', 'text');
      i.addEventListener('focus', function () { last = i; }); i.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); onEnter && onEnter(); } }); return i; }
    var L = br(true), A = inp('Left end (smaller number)'), B = inp('Right end (bigger number)'), Rb = br(false), cm = document.createElement('span'); cm.className = 'cm'; cm.textContent = ',';
    [L, A, cm, B, Rb].forEach(function (x) { row.appendChild(x); });
    var t1 = document.createElement('span'); t1.className = 'ivt'; t1.textContent = 'Tap a box, then:'; ex.appendChild(t1);
    [['−∞', '-inf'], ['∞', 'inf']].forEach(function (z) { var b = document.createElement('button'); b.type = 'button'; b.textContent = z[0]; b.setAttribute('aria-label', z[0] === '∞' ? 'infinity' : 'negative infinity');
      b.onclick = function () { var t = last || (z[1] === '-inf' ? A : B); if (t.disabled) return; t.value = z[0]; t.focus(); }; ex.appendChild(b); });
    var t2 = document.createElement('span'); t2.textContent = 'Tap a bracket to switch [ and (.'; ex.appendChild(t2);
    root.appendChild(row); root.appendChild(ex);
    return { root: root, focus: function () { try { A.focus({ preventScroll: true }); } catch (e) { } },
      read: function () { if (!A.value.trim() || !B.value.trim()) return { err: 'Fill both boxes: a number, or ∞ / −∞.' }; var a = parseV(A.value), b = parseV(B.value); if (isNaN(a) || isNaN(b)) return { err: 'Type a number (like −3 or 2.5), or use the ∞ buttons.' }; return { a: a, b: b, ac: L.dataset.c === '1', bc: Rb.dataset.c === '1' }; },
      set: function (iv) { A.value = fv(iv.a); B.value = fv(iv.b); if ((L.dataset.c === '1') !== iv.ac) L.onclick(); if ((Rb.dataset.c === '1') !== iv.bc) Rb.onclick(); },
      freeze: function () { [L, A, B, Rb].forEach(function (x) { x.disabled = true; }); [].forEach.call(ex.querySelectorAll('button'), function (b) { b.disabled = true; }); } };
  }
  // what is wrong with an interval, in words that teach (null when it is right)
  function judge(v, ans, what) {
    var w = what || 'x';
    if (v.a > v.b) return 'Write the smaller number first, on the left.';
    if (v.a === INF || v.b === -INF) return 'Put −∞ on the left and ∞ on the right.';
    var aOk = same(v.a, ans.a), bOk = same(v.b, ans.b);
    if (!aOk && !bOk) return 'Both ends need another look. Find where it starts and where it stops.';
    if (!aOk) return ans.a === -INF ? 'The left end keeps going: the graph has an arrow, so it never stops. Use −∞.' : 'The left end is not right. Find the smallest ' + w + '-value it reaches.';
    if (!bOk) return ans.b === INF ? 'The right end keeps going: there is an arrow, so it never stops. Use ∞.' : 'The right end is not right. Find the largest ' + w + '-value it reaches.';
    function brMsg(val, inc, side) {
      if (!isFinite(val)) return 'Infinity is not a number you can reach, so it can never be included. ∞ and −∞ always get a round bracket ' + (side ? ')' : '(') + '.';
      return inc ? 'At ' + w + ' = ' + fv(val) + ' the end is included (a closed dot ● or ≤ / ≥), so use a square bracket ' + (side ? ']' : '[') + '.'
        : 'At ' + w + ' = ' + fv(val) + ' the end is not included (an open dot ○ or < / >), so use a round bracket ' + (side ? ')' : '(') + '.';
    }
    if (v.ac !== ans.ac) return brMsg(ans.a, ans.ac, 0);
    if (v.bc !== ans.bc) return brMsg(ans.b, ans.bc, 1);
    return null;
  }

  /* ---------- svg helpers ---------- */
  function E(tag, at, parent) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (parent) parent.appendChild(e); return e; }
  function T(txt, at, parent) { var e = E('text', at, parent); e.textContent = txt; return e; }
  function halo(at) { at['paint-order'] = 'stroke'; at.stroke = COL.paper; at['stroke-width'] = 4; at['stroke-linejoin'] = 'round'; return at; }

  /* ---------- the sweep task ---------- */
  function sweep(Tk, o, U) {
    style();
    var mode = Tk.mode === 'y' ? 'y' : 'x', ans = Tk.ans, g = Tk.g || {}, rx = g.range || [-6, 6], ry = g.yrange || rx;
    var W = 400, pad = 30, H = Math.round((W - 2 * pad) * (ry[1] - ry[0]) / (rx[1] - rx[0])) + 2 * pad;
    var X = function (x) { return pad + (x - rx[0]) / (rx[1] - rx[0]) * (W - 2 * pad); }, Y = function (y) { return H - pad - (y - ry[0]) / (ry[1] - ry[0]) * (H - 2 * pad); };
    var lo = mode === 'x' ? rx[0] : ry[0], hi = mode === 'x' ? rx[1] : ry[1];
    var root = document.createElement('div'); root.className = 'swp';
    var desc = (mode === 'x' ? 'Drag the vertical line left and right across the graph to find the domain.' : 'Drag the horizontal line up and down across the graph to find the range.');
    var svg = E('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'application', 'aria-label': 'Graph. ' + desc + ' Use the slider below or the arrow keys.', 'class': 'live', tabindex: '0' });
    root.appendChild(svg);
    // grid, axes, numbers
    var step = (rx[1] - rx[0]) > 14 ? 2 : 1, ystep = (ry[1] - ry[0]) > 14 ? 2 : 1, gg = E('g', {}, svg);
    for (var gx = Math.ceil(rx[0]); gx <= rx[1]; gx++) E('line', { x1: X(gx), x2: X(gx), y1: Y(ry[0]), y2: Y(ry[1]), stroke: gx % step ? COL.grid : COL.major, 'stroke-width': 1 }, gg);
    for (var gy = Math.ceil(ry[0]); gy <= ry[1]; gy++) E('line', { y1: Y(gy), y2: Y(gy), x1: X(rx[0]), x2: X(rx[1]), stroke: gy % ystep ? COL.grid : COL.major, 'stroke-width': 1 }, gg);
    var ax = Math.min(Math.max(0, rx[0]), rx[1]), ay = Math.min(Math.max(0, ry[0]), ry[1]);
    E('line', { x1: X(rx[0]), x2: X(rx[1]), y1: Y(ay), y2: Y(ay), stroke: COL.ink, 'stroke-width': 2 }, gg);
    E('line', { x1: X(ax), x2: X(ax), y1: Y(ry[0]), y2: Y(ry[1]), stroke: COL.ink, 'stroke-width': 2 }, gg);
    for (gx = Math.ceil(rx[0] / step) * step; gx <= rx[1]; gx += step) if (gx) T(fv(gx), halo({ x: X(gx), y: Y(ay) + 16, 'text-anchor': 'middle', 'font-size': 12, fill: COL.tick, 'font-family': 'IBM Plex Mono,monospace' }), gg);
    for (gy = Math.ceil(ry[0] / ystep) * ystep; gy <= ry[1]; gy += ystep) if (gy) T(fv(gy), halo({ x: X(ax) - 6, y: Y(gy) + 4, 'text-anchor': 'end', 'font-size': 12, fill: COL.tick, 'font-family': 'IBM Plex Mono,monospace' }), gg);
    T('x', halo({ x: X(rx[1]) - 2, y: Y(ay) - 8, 'text-anchor': 'end', 'font-size': 15, 'font-style': 'italic', 'font-weight': 700, fill: COL.ink }), gg);
    T('y', halo({ x: X(ax) + 8, y: Y(ry[1]) + 14, 'font-size': 15, 'font-style': 'italic', 'font-weight': 700, fill: COL.ink }), gg);
    // the filled-in axis (drawn under the graph)
    var bandG = E('g', {}, svg), markG = E('g', {}, svg);
    // the graph
    var lines = [], dots = [], graphG = E('g', {}, svg);
    (Tk.pieces || []).forEach(function (pc) {
      var pl = pc.p ? pc.p.slice() : [];
      if (pc.fn) { var a = pc.from != null ? pc.from : rx[0], b = pc.to != null ? pc.to : rx[1]; for (var i = 0; i <= 120; i++) { var xx = a + (b - a) * i / 120, yy = pc.fn(xx); if (isFinite(yy)) pl.push([xx, yy]); } }
      if (pl.length < 2) return; lines.push(pl);
      E('polyline', { points: pl.map(function (q) { return X(q[0]).toFixed(1) + ',' + Y(q[1]).toFixed(1); }).join(' '), fill: 'none', stroke: COL.graph, 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, graphG);
      (pc.ends || []).forEach(function (e, k) {
        var q = k ? pl[pl.length - 1] : pl[0], q2 = k ? pl[pl.length - 2] : pl[1];
        if (e === 'arrow') {
          var dx = X(q[0]) - X(q2[0]), dy = Y(q[1]) - Y(q2[1]), d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, tx = X(q[0]) + ux * 4, ty = Y(q[1]) + uy * 4;
          E('path', { d: 'M' + tx + ',' + ty + ' L' + (tx - ux * 14 - uy * 7) + ',' + (ty - uy * 14 + ux * 7) + ' L' + (tx - ux * 14 + uy * 7) + ',' + (ty - uy * 14 - ux * 7) + 'Z', fill: COL.graph }, graphG);
        } else if (e) dots.push(q), E('circle', { cx: X(q[0]), cy: Y(q[1]), r: 6, fill: e === 'open' ? COL.paper : COL.graph, stroke: COL.graph, 'stroke-width': 2.5 }, graphG);
      });
    });
    var fxG = E('g', {}, svg);
    // the line you drag, with its handle
    var lineG = E('g', {}, svg), sw = E('line', { stroke: COL.drag, 'stroke-width': 3, 'stroke-dasharray': '7 5' }, lineG), hitG = E('g', {}, lineG);
    var hand = E('g', {}, lineG); E('circle', { r: 22, fill: 'transparent' }, hand); E('circle', { r: 11, fill: COL.handle, stroke: COL.handleEdge, 'stroke-width': 2.5 }, hand);
    T(mode === 'x' ? '↔' : '↕', { 'text-anchor': 'middle', y: 5, 'font-size': 14, 'font-weight': 700, fill: COL.handleEdge }, hand);
    // the slider (keyboard and screen readers), readout, caption
    var row = document.createElement('div'); row.className = 'swrow';
    var sl = document.createElement('input'); sl.type = 'range'; sl.min = lo; sl.max = hi; sl.step = '0.05'; sl.setAttribute('aria-label', mode === 'x' ? 'Move the vertical line: x' : 'Move the horizontal line: y');
    var rd = document.createElement('span'); rd.className = 'swread'; rd.setAttribute('aria-live', 'polite');
    row.appendChild(sl); row.appendChild(rd); root.appendChild(row);
    var found = document.createElement('div'); found.className = 'swfound'; root.appendChild(found);
    var cap = document.createElement('div'); cap.className = 'swcap'; cap.setAttribute('aria-live', 'polite');
    cap.innerHTML = '<b>' + (mode === 'x' ? 'Sweep left and right.' : 'Sweep up and down.') + '</b> ' + (mode === 'x' ? 'Where the line touches the graph, that x-value is in the domain: watch the x-axis fill in.' : 'Where the line touches the graph, that y-value is in the range: watch the y-axis fill in.') + ' Find both ends.';
    root.appendChild(cap);

    // the two ends to find
    var ends = [{ v: ans.a, inc: ans.ac, side: 0, at: ans.at && ans.at[0] }, { v: ans.b, inc: ans.bc, side: 1, at: ans.at && ans.at[1] }];
    ends.forEach(function (e) { e.kind = !isFinite(e.v) ? 'inf' : e.inc ? 'closed' : 'open'; e.got = false; });
    function drawFound() {
      var n = ends.filter(function (e) { return e.got; }).length;
      found.innerHTML = 'Ends found: ' + ends.map(function (e) { return '<i class="' + (e.got ? 'got' : '') + '">' + (e.got ? (mode === 'x' ? (e.side ? 'right ' : 'left ') : (e.side ? 'top ' : 'bottom ')) + (e.kind === 'inf' ? (e.side ? '∞' : '−∞') : fv(e.v)) + ' ✓' : (e.side ? (mode === 'x' ? 'right end' : 'top end') : (mode === 'x' ? 'left end' : 'bottom end')) + ' ?') + '</i>'; }).join('') + (n === 2 ? ' · Now write it in interval notation.' : '');
    }
    drawFound();

    // which part of the axis has been swept and touched the graph: small bins along the axis
    var BINS = 240, seen = new Array(BINS + 1);
    function bin(v) { return Math.round((v - lo) / (hi - lo) * BINS); }
    function binV(i) { return lo + (hi - lo) * i / BINS; }
    function paintBand() {
      while (bandG.firstChild) bandG.removeChild(bandG.firstChild);
      var start = null;
      for (var i = 0; i <= BINS + 1; i++) {
        var on = i <= BINS && seen[i];
        if (on && start == null) start = i;
        if (!on && start != null) {
          var a = binV(start), b = binV(i - 1);
          if (mode === 'x') E('line', { x1: X(a), x2: X(b), y1: Y(ay), y2: Y(ay), stroke: COL.band, 'stroke-width': 9, 'stroke-linecap': 'butt', opacity: 0.55 }, bandG);
          else E('line', { y1: Y(a), y2: Y(b), x1: X(ax), x2: X(ax), stroke: COL.band, 'stroke-width': 9, 'stroke-linecap': 'butt', opacity: 0.55 }, bandG);
          start = null;
        }
      }
    }
    // where the line meets the graph, for the little amber dots
    function meets(v) {
      var out = [];
      lines.forEach(function (pl) {
        for (var i = 0; i + 1 < pl.length; i++) {
          var a = pl[i], b = pl[i + 1], k = mode === 'x' ? 0 : 1, j = 1 - k;
          if ((a[k] - v) * (b[k] - v) <= 0 && a[k] !== b[k]) { var t = (v - a[k]) / (b[k] - a[k]), p = []; p[k] = v; p[j] = a[j] + t * (b[j] - a[j]); out.push(p); }
        }
      });
      return out;
    }
    var s = lo, locked = false, dragging = false;
    function axisPt(v) { return mode === 'x' ? [X(v), Y(ay)] : [X(ax), Y(v)]; }
    function place(v, user) {
      s = Math.max(lo, Math.min(hi, v));
      // snap onto a finite end, so the student lands on it exactly
      ends.forEach(function (e) { if (isFinite(e.v) && Math.abs(s - e.v) < (hi - lo) * 0.018) s = e.v; });
      sl.value = s;
      var touch = inIv(s, ans) || (s <= lo + 1e-9 && ans.a === -INF) || (s >= hi - 1e-9 && ans.b === INF);
      if (mode === 'x') { sw.setAttribute('x1', X(s)); sw.setAttribute('x2', X(s)); sw.setAttribute('y1', Y(ry[1])); sw.setAttribute('y2', Y(ry[0])); hand.setAttribute('transform', 'translate(' + X(s) + ',' + (Y(ry[0]) - 2) + ')'); }
      else { sw.setAttribute('y1', Y(s)); sw.setAttribute('y2', Y(s)); sw.setAttribute('x1', X(rx[0])); sw.setAttribute('x2', X(rx[1])); hand.setAttribute('transform', 'translate(' + (X(rx[0]) + 2) + ',' + Y(s) + ')'); }
      sw.setAttribute('stroke-dasharray', touch ? 'none' : '7 5'); sw.setAttribute('opacity', touch ? 1 : 0.7);
      while (hitG.firstChild) hitG.removeChild(hitG.firstChild);
      if (touch) meets(s).forEach(function (p) { E('circle', { cx: X(p[0]), cy: Y(p[1]), r: 5, fill: COL.handle, stroke: COL.handleEdge, 'stroke-width': 2 }, hitG); });
      rd.textContent = WORD[mode] + ' = ' + fv(s) + (touch ? ' · touches ✓' : ' · misses');
      if (user && touch) {
        // fill the bins between the last spot and this one, as long as the whole stretch is on the graph
        var b0 = bin(prev), b1 = bin(s), i0 = Math.min(b0, b1), i1 = Math.max(b0, b1);
        for (var i = i0; i <= i1; i++) { var bv = binV(i); if (inIv(bv, ans) || (i === b1)) seen[i] = true; }
        paintBand();
      }
      if (user) ends.forEach(function (e) {
        var at = e.kind === 'inf' ? (e.side ? s >= hi - 1e-9 : s <= lo + 1e-9) : same(s, e.v);
        if (at && !e.shownNow) { e.shownNow = true; event(e); } else if (!at) e.shownNow = false;
      });
      prev = s;
    }
    var prev = lo;
    function event(e) {
      var first = !e.got; e.got = true; drawFound();
      var p = axisPt(isFinite(e.v) ? e.v : (e.side ? hi : lo)), word = mode === 'x' ? 'domain' : 'range', vv = WORD[mode] + ' = ' + fv(e.v);
      var brk = e.kind === 'closed' ? (e.side ? ']' : '[') : (e.side ? ')' : '(');
      // the mark on the axis (it stays)
      if (first) {
        if (e.kind === 'inf') {
          var dir = e.side ? 1 : -1, tx = mode === 'x' ? p[0] : p[0], ty = p[1];
          if (mode === 'x') E('path', { d: 'M' + (tx + dir * 6) + ',' + ty + ' l' + (-dir * 14) + ',-8 l0,16Z', fill: COL.band }, markG);
          else E('path', { d: 'M' + tx + ',' + (ty - dir * 6) + ' l-8,' + (dir * 14) + ' l16,0Z', fill: COL.band }, markG);
        } else E('circle', { cx: p[0], cy: p[1], r: 7, fill: e.kind === 'closed' ? COL.band : COL.paper, stroke: COL.band, 'stroke-width': 3, 'class': 'clamp' }, markG);
        var lx = mode === 'x' ? p[0] : p[0] - 26, ly = mode === 'x' ? p[1] - 16 : p[1] + 9;
        T(e.kind === 'inf' ? (e.side ? '∞' : '−∞') + ' ' + brk : brk, halo({ x: lx + (mode === 'x' && e.kind === 'inf' ? (e.side ? -18 : 18) : 0), y: ly, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: COL.band, 'font-family': 'IBM Plex Mono,monospace', 'class': 'clamp' }), markG);
      }
      // the animation at the graph's point
      while (fxG.firstChild) fxG.removeChild(fxG.firstChild);
      var gp = e.at ? [X(e.at[0]), Y(e.at[1])] : null;
      if (e.kind === 'closed') {
        if (gp) {
          E('circle', { cx: gp[0], cy: gp[1], r: 8, fill: 'none', stroke: COL.yes, 'stroke-width': 3, 'class': 'pulse' }, fxG);
          var bl = T('[', halo({ x: gp[0] - 15, y: gp[1] + 8, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 700, fill: COL.yes, 'font-family': 'IBM Plex Mono,monospace', 'class': 'clamp' }), fxG);
          T(']', halo({ x: gp[0] + 15, y: gp[1] + 8, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 700, fill: COL.yes, 'font-family': 'IBM Plex Mono,monospace', 'class': 'clamp' }), fxG);
          T('✓ included', halo({ x: gp[0], y: gp[1] - 16, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: COL.yes }), fxG); void bl;
        }
        U.sfx('right');
        cap.className = 'swcap yes';
        var isDot = e.at && dots.some(function (q) { return same(q[0], e.at[0]) && same(q[1], e.at[1]); });
        if (!isDot && e.at) cap.innerHTML = '<b class="y">✓ On the graph: included.</b> The ' + (e.side ? 'highest' : 'lowest') + ' point (' + fv(e.at[0]) + ', ' + fv(e.at[1]) + ') is part of the curve, so ' + fv(e.v) + ' is <b>in</b> the ' + word + '. Use a square bracket <b class="y">' + brk + '</b>.';
        else cap.innerHTML = '<b class="y">● Closed dot: included.</b> The graph really has the point at ' + vv + ', so ' + fv(e.v) + ' is <b>in</b> the ' + word + '. Use a square bracket <b class="y">' + brk + '</b>' + (mode === 'x' ? '' : '') + ' (like ' + (e.side ? '≤' : '≥') + ').';
      } else if (e.kind === 'open') {
        if (gp) {
          var hole = E('circle', { cx: gp[0], cy: gp[1], r: 8, fill: 'none', stroke: COL.no, 'stroke-width': 3, 'class': 'shake' }, fxG); void hole;
          E('circle', { cx: gp[0], cy: gp[1], r: 4.5, fill: COL.no, 'class': 'fall' }, fxG);
          T('✗ not included', halo({ x: gp[0], y: gp[1] - 16, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: COL.no }), fxG);
        }
        U.sfx('whoosh');
        cap.className = 'swcap no';
        cap.innerHTML = '<b class="n">○ Open dot: not included.</b> The dot is a hole: the point falls out, so ' + fv(e.v) + ' itself is <b>not</b> in the ' + word + ' (everything right up to it is). Use a round bracket <b class="n">' + brk + '</b> (like ' + (e.side ? '<' : '>') + ').';
      } else {
        var f = T('∞', halo({ x: p[0], y: p[1] - (mode === 'x' ? 14 : 0), 'text-anchor': 'middle', 'font-size': 30, 'font-weight': 700, fill: COL.band, 'class': 'fly' }), fxG);
        f.style.setProperty('--dx', mode === 'x' ? (e.side ? '60px' : '-60px') : '0px'); f.style.setProperty('--dy', mode === 'y' ? (e.side ? '-60px' : '60px') : '0px');
        U.sfx('combo');
        cap.className = 'swcap inf';
        cap.innerHTML = '<b class="i">➜ Arrow: it never ends.</b> The graph keeps going ' + (mode === 'x' ? (e.side ? 'to the right' : 'to the left') : (e.side ? 'up' : 'down')) + ' forever, past the edge. Write <b class="i">' + (e.side ? '∞' : '−∞') + '</b>. Infinity is not a number you can reach, so it always gets a round bracket <b class="i">' + brk + '</b>.';
      }
    }
    function fromPointer(ev) {
      var r = svg.getBoundingClientRect(), px = (ev.clientX - r.left) / r.width * W, py = (ev.clientY - r.top) / r.height * H;
      return mode === 'x' ? rx[0] + (px - pad) / (W - 2 * pad) * (rx[1] - rx[0]) : ry[0] + (H - pad - py) / (H - 2 * pad) * (ry[1] - ry[0]);
    }
    svg.addEventListener('pointerdown', function (ev) { if (locked) return; dragging = true; try { svg.setPointerCapture(ev.pointerId); } catch (e) { } place(fromPointer(ev), true); ev.preventDefault(); });
    svg.addEventListener('pointermove', function (ev) { if (dragging && !locked) place(fromPointer(ev), true); });
    ['pointerup', 'pointercancel'].forEach(function (n) { svg.addEventListener(n, function () { dragging = false; }); });
    svg.addEventListener('keydown', function (ev) { if (locked) return; var d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[ev.key]; if (!d) return; ev.preventDefault(); place(s + d * (ev.shiftKey ? 1 : 0.25), true); });
    sl.addEventListener('input', function () { if (!locked) place(+sl.value, true); });
    place(lo, false);

    // the answer
    var bw = builder(function () { o.check(); }), lab = document.createElement('div');
    lab.className = 'hwtiny'; lab.style.marginTop = '4px'; lab.innerHTML = '<b>' + (mode === 'x' ? 'Domain' : 'Range') + ' in interval notation:</b>';
    root.appendChild(lab); root.appendChild(bw.root);
    // everything but the graph goes in a column beside it; hw.js puts Check and the feedback there too (dock)
    var col = document.createElement('div'); col.className = 'swcol';
    while (svg.nextSibling) col.appendChild(svg.nextSibling);
    root.appendChild(col); root.classList.add('two'); svg.style.setProperty('--ar', (W / H).toFixed(3));
    return { root: root, dock: col,
      check: function () {
        if (!ends.every(function (e) { return e.got; })) { var miss = ends.filter(function (e) { return !e.got; })[0]; U.toast('Sweep the line to the ' + (miss.side ? (mode === 'x' ? 'right' : 'top') : (mode === 'x' ? 'left' : 'bottom')) + ' end of the graph first: see what kind of end it is.'); return null; }
        var v = bw.read(); if (v.err) { U.toast(v.err); return null; }
        var bad = judge(v, ans, WORD[mode]);
        return { ok: !bad, msg: bad || '' };
      },
      showAnswer: function () { bw.set(ans); ends.forEach(function (e) { e.got = true; }); drawFound(); for (var i = 0; i <= BINS; i++) if (inIv(binV(i), ans)) seen[i] = true; paintBand(); },
      freeze: function () { locked = true; sl.disabled = true; svg.classList.remove('live'); bw.freeze(); } };
  }

  /* ---------- a number line showing an interval ---------- */
  function numberLine(nl) {
    var r = nl.range || [-6, 6], W = 400, Hh = 70, pad = 24, X = function (x) { return pad + (x - r[0]) / (r[1] - r[0]) * (W - 2 * pad); }, y = 36;
    var svg = E('svg', { viewBox: '0 0 ' + W + ' ' + Hh, 'class': 'swnl', role: 'img', 'aria-label': 'Number line: ' + (isFinite(nl.a) ? (nl.ac ? 'closed' : 'open') + ' dot at ' + fv(nl.a) : 'arrow to the left') + ', shaded to ' + (isFinite(nl.b) ? (nl.bc ? 'a closed' : 'an open') + ' dot at ' + fv(nl.b) : 'an arrow to the right') });
    E('line', { x1: pad - 10, x2: W - pad + 10, y1: y, y2: y, stroke: COL.ink, 'stroke-width': 2 }, svg);
    E('path', { d: 'M' + (W - pad + 14) + ',' + y + ' l-9,-5 l0,10Z', fill: COL.ink }, svg); E('path', { d: 'M' + (pad - 14) + ',' + y + ' l9,-5 l0,10Z', fill: COL.ink }, svg);
    for (var t = Math.ceil(r[0]); t <= r[1]; t++) { E('line', { x1: X(t), x2: X(t), y1: y - 6, y2: y + 6, stroke: COL.ink, 'stroke-width': 1.5 }, svg); T(fv(t), { x: X(t), y: y + 22, 'text-anchor': 'middle', 'font-size': 12, fill: COL.tick, 'font-family': 'IBM Plex Mono,monospace' }, svg); }
    var a = isFinite(nl.a) ? X(nl.a) : pad - 6, b = isFinite(nl.b) ? X(nl.b) : W - pad + 6;
    E('line', { x1: a, x2: b, y1: y, y2: y, stroke: COL.band, 'stroke-width': 7 }, svg);
    if (!isFinite(nl.a)) E('path', { d: 'M' + (pad - 16) + ',' + y + ' l12,-8 l0,16Z', fill: COL.band }, svg); else E('circle', { cx: a, cy: y, r: 7, fill: nl.ac ? COL.band : COL.paper, stroke: COL.band, 'stroke-width': 3 }, svg);
    if (!isFinite(nl.b)) E('path', { d: 'M' + (W - pad + 16) + ',' + y + ' l-12,-8 l0,16Z', fill: COL.band }, svg); else E('circle', { cx: b, cy: y, r: 7, fill: nl.bc ? COL.band : COL.paper, stroke: COL.band, 'stroke-width': 3 }, svg);
    return svg;
  }
  function interval(Tk, o, U) {
    style();
    var root = document.createElement('div'); root.className = 'swp';
    if (Tk.nl) root.appendChild(numberLine(Tk.nl));
    var bw = builder(function () { o.check(); }); root.appendChild(bw.root);
    setTimeout(function () { if (!Tk.nl) bw.focus(); }, 60);
    return { root: root,
      check: function () { var v = bw.read(); if (v.err) { U.toast(v.err); return null; } var bad = judge(v, Tk.ans, Tk.v || 'x'); return { ok: !bad, msg: bad || '' }; },
      showAnswer: function () { bw.set(Tk.ans); }, freeze: function () { bw.freeze(); } };
  }

  window.SFA_SWEEP = { sweep: sweep, interval: interval, ivText: ivText, parseV: parseV, judge: judge, numberLine: numberLine };
})();
