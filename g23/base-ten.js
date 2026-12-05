/* Base-ten builder for Grade 2–3 (shared component 2 in curriculum/grade2-3/MANIPULATIVES.md).
   Three columns (hundreds, tens, ones) with a place-value chart underneath that lines up with them.
   Two skins: 'dates' (a date, a box of 10, a crate of 100) and 'blocks' (cube, rod, flat), so a module can fade
   from real objects to blocks to digits. Everything is tap-and-button (no fine dragging), works by keyboard,
   and records what the student did (packs, opens, peeks), not just where they ended up.
   G23BT(cfg) -> { node, get(), set(state, animate), lock(), onChange(fn) }
   cfg: { skin, h, t, o, readout: 'live'|'digits'|'hidden'|'toggle', allow: {add, remove, pack, unpack} (true, false or a
          list of places like ['o']), still: true (a picture only), ar: true (Arabic place names) } */
(function () {
  'use strict';
  var SK = {
    dates: { one: 'date', ten: 'box', hun: 'crate', ones: 'dates', tens: 'boxes', huns: 'crates',
      col: { h: 'Crates', t: 'Boxes', o: 'Dates' }, sub: { h: 'of 100', t: 'of 10', o: '' },
      pack: { o: 'Pack 10 dates into a box', t: 'Pack 10 boxes into a crate' }, open: { t: 'Open a box', h: 'Open a crate' } },
    blocks: { one: 'one', ten: 'ten', hun: 'hundred', ones: 'ones', tens: 'tens', huns: 'hundreds',
      col: { h: 'Hundreds', t: 'Tens', o: 'Ones' }, sub: { h: '', t: '', o: '' },
      pack: { o: 'Trade 10 ones for a ten', t: 'Trade 10 tens for a hundred' }, open: { t: 'Break a ten', h: 'Break a hundred' } }
  };
  var AR = { h: 'مئات', t: 'عشرات', o: 'آحاد' };
  var MAX = { h: 9, t: 19, o: 19 };
  function el(tag, a, kids) {
    var e = document.createElement(tag);
    if (a) for (var k in a) { var v = a[k]; if (v == null || v === false) continue; if (k === 'text') e.textContent = v; else if (k === 'html') e.innerHTML = v; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v); }
    (kids || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  function can(allow, what, place) { var a = allow[what]; return a === true || (Array.isArray(a) && a.indexOf(place) >= 0); }
  function piece(kind, skin, extra) {
    if (kind === 'o') return el('i', { 'class': 'bt-one' + (extra || '') });
    if (kind === 't') { var r = el('i', { 'class': 'bt-ten' + (extra || '') }); for (var k = 0; k < 10; k++) r.appendChild(el('b')); return r; }
    return el('i', { 'class': 'bt-hun' + (extra || '') });
  }

  window.G23BT = function (cfg) {
    cfg = cfg || {};
    var S = SK[cfg.skin || 'blocks'], st = { h: cfg.h || 0, t: cfg.t || 0, o: cfg.o || 0 };
    var act = { adds: 0, removes: 0, packs: 0, unpacks: 0, peeks: 0, badPacks: 0, undos: 0, resets: 0, log: [] }, hist = [], start0 = null, lastAct = null, t0 = Date.now(), locked = !!cfg.still, subs = [], fresh = null, going = null;
    var allow = { add: true, remove: true, pack: true, unpack: true }; if (cfg.allow) for (var k in cfg.allow) allow[k] = cfg.allow[k];
    var readout = cfg.readout || 'live', shown = readout === 'live' || readout === 'digits';
    var root = el('div', { 'class': 'g23bt skin-' + (cfg.skin || 'blocks') + (cfg.still ? ' still' : '') });
    var mat = el('div', { 'class': 'bt-mat' }), cols = {}, areas = {}, ctrls = {};
    ['h', 't', 'o'].forEach(function (p) {
      var head = el('div', { 'class': 'bt-head' }, [el('b', { text: S.col[p] }), S.sub[p] ? el('span', { text: ' ' + S.sub[p] }) : null, cfg.ar ? el('span', { 'class': 'bt-ar', lang: 'ar', dir: 'rtl', text: AR[p] }) : null]);
      areas[p] = el('div', { 'class': 'bt-area bt-area-' + p, 'aria-hidden': 'true' });
      ctrls[p] = el('div', { 'class': 'bt-ctrl' });
      cols[p] = el('div', { 'class': 'bt-col bt-col-' + p }, [head, areas[p], cfg.still ? null : ctrls[p]]);
      mat.appendChild(cols[p]);
    });
    root.appendChild(mat);
    var cells = {}, total = el('div', { 'class': 'bt-total' });
    var chart = el('div', { 'class': 'bt-chart' }, ['h', 't', 'o'].map(function (p) { cells[p] = el('div', { 'class': 'bt-cell' }); return cells[p]; }));
    var chartWrap = el('div', { 'class': 'bt-chartwrap' }, [chart, total]);
    var live = el('div', { 'class': 'sr-only', 'aria-live': 'polite' });
    var peekBtn = el('button', { type: 'button', 'class': 'bt-peek', text: '👀 Show the numbers', onclick: function () { act.peeks++; shown = true; peekBtn.hidden = true; render(); } });
    if (cfg.still && !cfg.chart) chartWrap.hidden = true;
    var note = el('div', { 'class': 'bt-note', 'aria-live': 'polite' });
    var undoB = el('button', { type: 'button', 'class': 'bt-tool', text: '↶ Undo', onclick: function () { if (going || !hist.length || locked) return; st = hist.pop(); act.undos++; note.textContent = ''; lastAct = ['undo', '']; changed(); } });
    var resetB = el('button', { type: 'button', 'class': 'bt-tool', text: '⟲ Start again', onclick: function () { if (going || locked) return; remember(); st = { h: start0.h, t: start0.t, o: start0.o }; act.resets++; note.textContent = ''; lastAct = ['reset', '']; changed(); } });
    var toolsRow = el('div', { 'class': 'bt-tools' }, [undoB, resetB]);
    var links = cfg.links || [], linkWrap = el('div', { 'class': 'bt-links' }), expEl = null, lineEl = null, marker = null, LMAX = cfg.lineMax || 1000;
    if (links.indexOf('expanded') >= 0) { expEl = el('div', { 'class': 'bt-exp', 'aria-live': 'polite' }); linkWrap.appendChild(el('div', { 'class': 'bt-linkrow' }, [el('span', { 'class': 'bt-linklab', text: 'Expanded' }), expEl])); }
    if (links.indexOf('line') >= 0) {
      lineEl = el('div', { 'class': 'bt-line' }); var ticks = el('div', { 'class': 'bt-ticks' }), rail = el('div', { 'class': 'bt-rail' });
      for (var tk = 0; tk <= 20; tk++) ticks.appendChild(el('span', { 'class': tk % 2 ? 'mn' : '', style: 'left:' + tk * 5 + '%' }, tk % 2 ? null : [el('em', { text: String(tk / 2 * LMAX / 10) })]));
      marker = el('button', { type: 'button', 'class': 'bt-mark', 'aria-label': 'Number line point. Arrow keys move it.' });
      rail.appendChild(ticks); rail.appendChild(marker); lineEl.appendChild(rail);
      function setTotal(v) { if (locked || going) return; v = Math.max(0, Math.min(999, Math.round(v))); remember(); st = { h: Math.floor(v / 100), t: Math.floor(v / 10) % 10, o: v % 10 }; lastAct = ['line', '']; changed(); }
      lineEl.addEventListener('click', function (e) { if (e.target === marker) return; var r = rail.getBoundingClientRect(); setTotal(Math.max(0, Math.min(LMAX, Math.round(((e.clientX - r.left) / r.width) * LMAX / 10) * 10))); });
      marker.addEventListener('keydown', function (e) { var d = { ArrowRight: 1, ArrowLeft: -1, ArrowUp: 10, ArrowDown: -10, PageUp: 100, PageDown: -100 }[e.key]; if (d) { e.preventDefault(); setTotal(value() + d); } });
      var dragging = false;
      marker.addEventListener('pointerdown', function (e) { dragging = true; marker.setPointerCapture(e.pointerId); });
      marker.addEventListener('pointermove', function (e) { if (!dragging) return; var r = rail.getBoundingClientRect(), v = Math.max(0, Math.min(LMAX, Math.round(((e.clientX - r.left) / r.width) * LMAX))); marker.style.left = Math.max(0, Math.min(100, v / LMAX * 100)) + '%'; marker.dataset.v = v; });
      marker.addEventListener('pointerup', function () { if (dragging && marker.dataset.v) setTotal(+marker.dataset.v); dragging = false; delete marker.dataset.v; });
      linkWrap.appendChild(el('div', { 'class': 'bt-linkrow' }, [el('span', { 'class': 'bt-linklab', text: 'Number line' }), lineEl]));
    }
    function paintLinks() {
      if (expEl) { var parts = []; if (st.h) parts.push(st.h * 100); if (st.t) parts.push(st.t * 10); if (st.o) parts.push(st.o); expEl.textContent = (parts.length ? parts.join(' + ') : '0') + ' = ' + value(); }
      if (marker) { marker.style.left = Math.min(100, value() / LMAX * 100) + '%'; marker.textContent = value(); }
    }
    function paintTools() { undoB.disabled = locked || !hist.length; resetB.disabled = locked || (st.h === start0.h && st.t === start0.t && st.o === start0.o); toolsRow.hidden = !!cfg.still || locked; }
    root.appendChild(chartWrap); if (links.length) root.appendChild(linkWrap); root.appendChild(note); if (!cfg.still) root.appendChild(toolsRow); if (readout === 'toggle' && !cfg.still) root.appendChild(peekBtn); root.appendChild(live);

    function value() { return st.h * 100 + st.t * 10 + st.o; }
    function words() { return st.h + ' ' + (st.h === 1 ? S.hun : S.huns) + ', ' + st.t + ' ' + (st.t === 1 ? S.ten : S.tens) + ', ' + st.o + ' ' + (st.o === 1 ? S.one : S.ones); }
    function btn(cls, label, aria, fn, off) { return el('button', { type: 'button', 'class': cls, 'aria-label': aria, disabled: off || locked || !!going, onclick: fn }, [label]); }
    function render() {
      ['h', 't', 'o'].forEach(function (p) {
        var a = areas[p]; a.innerHTML = '';
        var n = st[p], extraN = going && going.p === p ? 10 : 0;
        a.classList.toggle('crowd', p === 'h' && n > 6);
        for (var i = 0; i < n; i++) {
          var cls = (fresh && fresh.p === p && i === n - 1) ? ' pop' : '';
          if (going && going.p === p && i >= n - 10) cls += ' going';
          a.appendChild(piece(p, cfg.skin, cls));
        }
        if (p === 'o' && n) { // group ones in fives so ten is easy to see
          var kids = [].slice.call(a.children); a.innerHTML = ''; for (var g = 0; g < kids.length; g += 5) a.appendChild(el('span', { 'class': 'bt-five' }, kids.slice(g, g + 5)));
        }
        void extraN;
        // controls
        var c = ctrls[p]; c.innerHTML = '';
        if (locked) return;
        var nm = p === 'h' ? S.hun : p === 't' ? S.ten : S.one;
        var row = el('div', { 'class': 'bt-pm' });
        if (can(allow, 'remove', p)) row.appendChild(btn('bt-btn bt-minus', '−', 'Take away a ' + nm, function () { if (st[p] > 0) { remember(); st[p]--; act.removes++; lastAct = ['remove', p]; changed(); } }, st[p] === 0));
        if (can(allow, 'add', p)) row.appendChild(btn('bt-btn bt-plus', '+', 'Add a ' + nm, function () { if (st[p] < MAX[p]) { remember(); st[p]++; act.adds++; fresh = { p: p }; lastAct = ['add', p]; changed(); } }, st[p] >= MAX[p]));
        if (row.children.length) c.appendChild(row);
        if (p !== 'h' && can(allow, 'pack', p) && (st[p] >= 10 || cfg.decide)) c.appendChild(btn('bt-pack' + (cfg.decide ? ' calm' : ''), '📦 ' + S.pack[p], S.pack[p], function () { pack(p); }));
        if (p !== 'o' && can(allow, 'unpack', p) && st[p] > 0) {
          var lower = p === 'h' ? 't' : 'o';
          c.appendChild(btn('bt-open', '✂️ ' + S.open[p], S.open[p], function () { unpack(p); }, st[lower] > MAX[lower] - 10));
        }
      });
      ['h', 't', 'o'].forEach(function (p) { cells[p].textContent = st[p]; cells[p].classList.toggle('over', st[p] > 9); });
      chart.hidden = !shown; total.hidden = !(shown && readout === 'live');
      total.textContent = '= ' + value();
      live.textContent = words() + (shown ? '. ' + value() + ' in all.' : '');
      fresh = null;
    }
    function changed() { if (lastAct) { act.log.push({ a: lastAct[0], p: lastAct[1], s: { h: st.h, t: st.t, o: st.o }, ms: Date.now() - t0 }); if (act.log.length > 80) act.log.shift(); lastAct = null; } render(); paintTools(); paintLinks(); subs.forEach(function (f) { f(get()); }); }
    function remember() { hist.push({ h: st.h, t: st.t, o: st.o }); if (hist.length > 60) hist.shift(); }
    function pack(p) {
      if (going) return;
      if (st[p] < 10) { act.badPacks++; note.textContent = 'You need 10 ' + (p === 'o' ? S.ones : S.tens) + ' to make a trade.'; root.classList.remove('shake'); void root.offsetWidth; root.classList.add('shake'); return; }
      note.textContent = ''; remember();
      going = { p: p }; render(); var up = p === 'o' ? 't' : 'h';
      var mine = going;
      setTimeout(function () { if (going !== mine) return; st[p] -= 10; st[up] += 1; act.packs++; going = null; fresh = { p: up }; lastAct = ['pack', p]; changed(); }, 420);
    }
    function unpack(p) { var lower = p === 'h' ? 't' : 'o'; if (going || st[p] < 1 || st[lower] > MAX[lower] - 10) return; remember(); st[p]--; st[lower] += 10; act.unpacks++; lastAct = ['unpack', p]; changed(); }
    function get() { return { h: st.h, t: st.t, o: st.o, total: value(), packs: act.packs, unpacks: act.unpacks, adds: act.adds, removes: act.removes, peeks: act.peeks, badPacks: act.badPacks, undos: act.undos, resets: act.resets, log: act.log.slice(), start: start0 }; }
    start0 = { h: st.h, t: st.t, o: st.o }; render(); paintTools(); paintLinks();
    return {
      node: root, get: get, onChange: function (f) { subs.push(f); },
      set: function (s, quiet) { going = null; lastAct = ['shown', '']; st = { h: s.h || 0, t: s.t || 0, o: s.o || 0 }; if (!quiet) root.classList.add('shown-me'); changed(); },
      reset: function (s) { going = null; st = { h: s.h || 0, t: s.t || 0, o: s.o || 0 }; changed(); },
      lock: function () { locked = true; render(); paintTools(); },
      showNumbers: function () { shown = true; render(); }
    };
  };

  /* open number line for adding: jump +10/+1/-1/-10 from a start; the jumps themselves are recorded as evidence */
  window.G23Line = function (cfg) {
    cfg = cfg || {}; var start = cfg.start || 0, max = cfg.max || 100, v = start, hops = [], log = [], locked = false, t0 = Date.now(), subs = [];
    var root = el('div', { 'class': 'g23line' }), track = el('div', { 'class': 'gl-track' });
    var step = max <= 100 ? 10 : max <= 200 ? 20 : 100;
    var path = el('div', { 'class': 'gl-path', 'aria-live': 'polite' });
    function hop(d) {
      if (locked || v + d < 0 || v + d > max) return;
      hops.push(d); v += d; log.push({ a: 'jump', d: d, v: v, ms: Date.now() - t0 }); paint(); subs.forEach(function (f) { f(get()); });
    }
    var btns = el('div', { 'class': 'gl-btns' }, (cfg.jumps || [10, 1]).reduce(function (a, j) { return a.concat([j, -j]); }, []).sort(function (a, b) { return b - a; }).map(function (d) {
      return el('button', { type: 'button', 'class': 'gl-btn' + (d < 0 ? ' back' : ''), text: (d > 0 ? '+' : '−') + Math.abs(d), 'aria-label': (d > 0 ? 'Jump forward ' : 'Jump back ') + Math.abs(d), onclick: function () { hop(d); } });
    }));
    var undo = el('button', { type: 'button', 'class': 'bt-tool', text: '↶ Undo', onclick: function () { if (locked || !hops.length) return; v -= hops.pop(); log.push({ a: 'undo', v: v, ms: Date.now() - t0 }); paint(); } });
    var reset = el('button', { type: 'button', 'class': 'bt-tool', text: '⟲ Start again', onclick: function () { if (locked) return; hops = []; v = start; win = null; log.push({ a: 'reset', v: v, ms: Date.now() - t0 }); paint(); } });
    var zoomB = el('button', { type: 'button', 'class': 'bt-tool gl-zoom', 'aria-pressed': 'false', 'aria-label': 'Zoom: whole line or close up', onclick: function () { zoomed = !zoomed; if (zoomed) win = null; zoomB.textContent = zoomed ? '🔍 Whole line' : '🔍 Zoom in'; zoomB.setAttribute('aria-pressed', zoomed ? 'false' : 'true'); draw(); } });
    // drawn as one SVG sized to the track: smooth arcs with arrowheads above the line, start and current value written
    // under the line, and one label per run of equal jumps when the jumps are too narrow for their own (display only)
    var NS = 'http://www.w3.org/2000/svg';
    function sv(tag, at, txt) { var n = document.createElementNS(NS, tag); for (var k in at) n.setAttribute(k, at[k]); if (txt != null) n.textContent = txt; return n; }
    function runs() { var out = [], i = 0; while (i < hops.length) { var j = i; while (j + 1 < hops.length && hops[j + 1] === hops[i]) j++; out.push({ d: hops[i], n: j - i + 1, i: i }); i = j + 1; } return out; }
    var UNIT = { 1: ['one', 'ones'], 10: ['ten', 'tens'], 100: ['hundred', 'hundreds'] };
    function sign(d) { return d > 0 ? '+' : '−'; }
    function paint() {
      path.hidden = !!cfg.hideValue; path.textContent = hops.length ? start + ' ' + runs().map(function (r) {
        var w = Math.abs(r.d), u = UNIT[w];
        return sign(r.d) + ' ' + (w * r.n) + (r.n > 1 ? ' (' + (u ? r.n + ' ' + u[1] : r.n + ' jumps of ' + w) + ')' : '');
      }).join(' ') + ' = ' + v : 'Start at ' + start + '. ' + (cfg.hint || 'Make your jumps.');
      undo.disabled = locked || !hops.length;
      draw();
    }
    // zoom: the line shows the stretch the jumps use (with whole numbers either side), widening when a jump goes past
    // the edge and never narrowing mid-problem; a thin strip above shows where that stretch sits on the whole line
    var zoomed = cfg.zoom !== false, win = null;
    var NICE = [1, 2, 5, 10, 20, 50, 100, 200, 500];
    function niceStep(span, W) { var want = Math.max(4, Math.min(10, Math.floor(W / 56))); for (var i = 0; i < NICE.length; i++) if (span / NICE[i] <= want) return NICE[i]; return NICE[NICE.length - 1]; }
    function fit(W) {
      var pts = [start], x = start; hops.forEach(function (d) { x += d; pts.push(x); });
      var lo = Math.min.apply(null, pts), hi = Math.max.apply(null, pts);
      if (win && lo >= win.lo && hi <= win.hi) return win;
      if (win) { lo = Math.min(lo, win.lo); hi = Math.max(hi, win.hi); }
      var minSpan = max <= 100 ? 30 : max <= 200 ? 50 : 150, span = Math.max(hi - lo, minSpan), mid = (lo + hi) / 2;
      lo = Math.min(lo, mid - span / 2); hi = Math.max(hi, mid + span / 2);
      var st = niceStep((hi - lo) * 1.15, W); lo = Math.floor((lo - st * 0.4) / st) * st; hi = Math.ceil((hi + st * 0.4) / st) * st;
      if (lo < 0) { hi -= lo; lo = 0; } if (hi > max) { lo = Math.max(0, lo - (hi - max)); hi = max; }
      if (hi - lo >= max * 0.8) { lo = 0; hi = max; }
      win = { lo: lo, hi: hi }; return win;
    }
    function draw() {
      var W = track.clientWidth, H = track.clientHeight; track.innerHTML = ''; if (!W || !H) return;
      var Z = zoomed ? fit(W) : { lo: 0, hi: max }, part = Z.lo > 0 || Z.hi < max, span = Z.hi - Z.lo;
      var PAD = 20, LY = H - 30, X = function (n) { return PAD + (n - Z.lo) / span * (W - 2 * PAD); }, unit = (W - 2 * PAD) / span;
      var g = sv('svg', { width: W, height: H, viewBox: '0 0 ' + W + ' ' + H, 'aria-hidden': 'true', 'class': 'gl-svg' });
      // overview strip: the whole line, with the shown stretch highlighted
      if (part) {
        var o0 = PAD + 18, o1 = W - PAD - 30, OX = function (n) { return o0 + n / max * (o1 - o0); };
        g.appendChild(sv('line', { x1: o0, y1: 8, x2: o1, y2: 8, 'class': 'gl-ov' }));
        g.appendChild(sv('rect', { x: OX(Z.lo), y: 3, width: Math.max(4, OX(Z.hi) - OX(Z.lo)), height: 10, rx: 3, 'class': 'gl-ovwin' }));
        g.appendChild(sv('circle', { cx: OX(v), cy: 8, r: 3, 'class': 'gl-valdot' }));
        g.appendChild(sv('text', { x: o0 - 5, y: 12, 'class': 'gl-ovnum', 'text-anchor': 'end' }, '0'));
        g.appendChild(sv('text', { x: o1 + 5, y: 12, 'class': 'gl-ovnum', 'text-anchor': 'start' }, String(max)));
      }
      // the line runs on past a cut-off end (an arrow) so it reads as part of a longer line
      g.appendChild(sv('line', { x1: X(Z.lo) - (Z.lo > 0 ? 16 : 8), y1: LY, x2: X(Z.hi) + (Z.hi < max ? 16 : 8), y2: LY, 'class': 'gl-axis' }));
      if (Z.lo > 0) g.appendChild(sv('path', { d: 'M' + (X(Z.lo) - 10) + ' ' + (LY - 6) + ' L' + (X(Z.lo) - 18) + ' ' + LY + ' L' + (X(Z.lo) - 10) + ' ' + (LY + 6), 'class': 'gl-tip' }));
      if (Z.hi < max) g.appendChild(sv('path', { d: 'M' + (X(Z.hi) + 10) + ' ' + (LY - 6) + ' L' + (X(Z.hi) + 18) + ' ' + LY + ' L' + (X(Z.hi) + 10) + ' ' + (LY + 6), 'class': 'gl-tip' }));
      // ticks: labelled every step; small ticks between (every one when there is room to count ones)
      var step = niceStep(span, W), minor = unit >= 9 ? 1 : unit * step / 5 >= 9 ? step / 5 : unit * step / 2 >= 9 ? step / 2 : step;
      for (var k = Math.ceil(Z.lo / minor) * minor; k <= Z.hi + 1e-9; k += minor) {
        var major = Math.abs(k / step - Math.round(k / step)) < 1e-9, mid5 = !major && step >= 10 && k % (step / 2) === 0;
        var tl = major ? 7 : mid5 ? 5.5 : 3.5; g.appendChild(sv('line', { x1: X(k), y1: LY - tl, x2: X(k), y2: LY + tl, 'class': 'gl-tick' + (major ? '' : ' mn') }));
      }
      // tick numbers step aside for the start and value labels (estimated widths, 3 px gap)
      var vx = Math.max(PAD + 4, Math.min(W - PAD - 4, X(v))), vw = String(v).length * 10 + 16;
      var marks = cfg.hideValue ? [] : [{ c: vx, w: vw }]; if (hops.length && v !== start) marks.push({ c: X(start), w: String(start).length * 9 });
      for (k = Math.ceil(Z.lo / step) * step; k <= Z.hi; k += step) {
        var tw = String(k).length * 7.2;
        if (!marks.some(function (m) { return Math.abs(m.c - X(k)) < m.w / 2 + tw / 2 + 3; })) g.appendChild(sv('text', { x: X(k), y: LY + 21, 'class': 'gl-num' }, String(k)));
      }
      // arcs
      var x = start, small = [], labs = [], top = 16;
      runs().forEach(function (r) {
        var w = Math.abs(r.d), px = w * unit, H2 = function (p) { return Math.max(9, Math.min(LY - top - 14, p * 0.5 + (w >= 100 ? 14 : w >= 10 ? 8 : 2))); }, h = H2(px);
        var cls = 'gl-hop' + (r.d < 0 ? ' back' : w >= 10 ? ' big' : '');
        if (px < (cfg.noMerge ? 4 : 12) && r.n > 1) {
          // jumps too small to draw one by one: one arc over the whole run, with a small dot where each jump lands
          var a0 = X(x), b0 = X(x + r.d * r.n), pr = Math.abs(b0 - a0); h = H2(pr) * 0.8;
          g.appendChild(sv('path', { d: 'M' + a0 + ' ' + LY + ' Q' + (a0 + b0) / 2 + ' ' + (LY - 2 * h) + ' ' + b0 + ' ' + LY, 'class': cls }));
          for (var q2 = 1; q2 < r.n; q2++) g.appendChild(sv('circle', { cx: X(x + r.d * q2), cy: LY, r: 2.2, 'class': 'gl-step' + (r.d < 0 ? ' back' : '') }));
          if (pr >= 14) { var dr = r.d > 0 ? 1 : -1, s3 = 6; g.appendChild(sv('path', { d: 'M' + (b0 - dr * s3) + ' ' + (LY - s3 * 1.3) + ' L' + (b0 - dr) + ' ' + (LY - 1) + ' L' + (b0 - dr * s3 * 1.5) + ' ' + (LY - s3 * 0.2), 'class': cls + ' head' })); }
          x += r.d * r.n; px = 0;
        } else for (var q = 0; q < r.n; q++) {
          var a = X(x), b = X(x + r.d), mx = (a + b) / 2, cy = LY - 2 * h;
          g.appendChild(sv('path', { d: 'M' + a + ' ' + LY + ' Q' + mx + ' ' + cy + ' ' + b + ' ' + LY, 'class': cls }));
          if (px >= 14) { var dir = r.d > 0 ? 1 : -1, ax = b - dir * 1, s2 = Math.min(6, px / 4); g.appendChild(sv('path', { d: 'M' + (ax - dir * s2) + ' ' + (LY - s2 * 1.3) + ' L' + ax + ' ' + (LY - 1) + ' L' + (ax - dir * s2 * 1.5) + ' ' + (LY - s2 * 0.2), 'class': cls + ' head' })); }
          x += r.d;
        }
        var txt = sign(r.d) + w, lw = txt.length * 7.5 + 6, apex = LY - h - 4;
        if (px >= lw) for (q = 0; q < r.n; q++) labs.push({ c: X(x - r.d * (r.n - q)) + (r.d > 0 ? 1 : -1) * px / 2, y: apex, t: txt, lw: lw, cls: r.d < 0 ? 'back' : '' });
        else { var t2 = sign(r.d) + w * r.n; labs.push({ c: (X(x - r.d * r.n) + X(x)) / 2, y: apex, t: t2, lw: t2.length * 7.5 + 6, cls: (r.d < 0 ? 'back' : '') + ' run' }); }
      });
      // labels never overlap: raise a clashing label one row, or leave it out (the jump list under the line names every jump)
      var used = [];
      labs.forEach(function (L) {
        var y = L.y; for (var tries = 0; tries < 3; tries++) { var l = L.c - L.lw / 2, r = L.c + L.lw / 2; if (!used.some(function (u) { return l < u.r && r > u.l && Math.abs(y - u.y) < 14; })) break; y -= 14; }
        if (tries === 3 || y < 11) return; used.push({ l: L.c - L.lw / 2, r: L.c + L.lw / 2, y: y });
        g.appendChild(sv('text', { x: L.c, y: y, 'class': 'gl-lab ' + L.cls }, L.t));
      });
      // start and current value under the line
      g.appendChild(sv('circle', { cx: X(start), cy: LY, r: 5, 'class': 'gl-startdot' }));
      if (hops.length) g.appendChild(sv('text', { x: X(start), y: LY + 21, 'class': 'gl-startlab' }, String(start)));
      if (!cfg.hideValue) {
      g.appendChild(sv('circle', { cx: X(v), cy: LY, r: 6, 'class': 'gl-valdot' }));
      g.appendChild(sv('rect', { x: vx - vw / 2, y: LY + 8, width: vw, height: 20, rx: 10, 'class': 'gl-valpill' }));
      g.appendChild(sv('text', { x: vx, y: LY + 23, 'class': 'gl-vallab' }, String(v)));
      }
      track.appendChild(g);
    }
    var labels = draw;
    if (window.ResizeObserver) new ResizeObserver(function () { labels(); }).observe(track);
    function get() { return { value: v, hops: hops.slice(), log: log.slice(), start: start }; }
    root.appendChild(track); root.appendChild(path); root.appendChild(btns); root.appendChild(el('div', { 'class': 'bt-tools' }, cfg.zoom === false ? [undo, reset] : [undo, reset, zoomB]));
    zoomB.textContent = '🔍 Whole line';
    paint();
    // show(hops): draw a given set of jumps (worked examples); the log is not touched
    return { node: root, get: get, onChange: function (f) { subs.push(f); }, show: function (h) { hops = h.slice(); v = start + hops.reduce(function (s2, d) { return s2 + d; }, 0); win = null; paint(); }, lock: function () { locked = true; [].forEach.call(root.querySelectorAll('button'), function (b) { b.disabled = true; }); } };
  };
  // what a line of jumps shows about method (observed, not inferred from a single click)
  window.G23Line.strategy = function (hops, b) { // b is the signed change: +15 when adding 15, -127 when taking away 127
    if (!hops.length) return null;
    var sum = hops.reduce(function (s, d) { return s + d; }, 0), tens = hops.filter(function (d) { return Math.abs(d) >= 10; }), ones = hops.filter(function (d) { return Math.abs(d) < 10; });
    if (hops.some(function (d) { return d < 0; }) && hops.some(function (d) { return d > 0; }) && sum === b) return 'compensation';
    if (!tens.length && ones.length >= 5) return 'count-on';
    if (tens.length && sum === b) return 'tens-then-ones';
    return 'other';
  };

  /* digit dials: one ▲/▼ wheel per place, so Grade 2 can answer with a number without typing */
  window.G23Dial = function (cfg) {
    cfg = cfg || {}; var places = cfg.places || ['h', 't', 'o'], v = {}, locked = false, nodes = {};
    var NAMES = Object.assign({ th: 'Thousands', h: 'Hundreds', t: 'Tens', o: 'Ones' }, cfg.labels || {});
    var root = el('div', { 'class': 'g23dial', role: 'group', 'aria-label': 'Number dials' });
    places.forEach(function (p) {
      v[p] = 0; var num = el('button', { type: 'button', 'class': 'dl-num', text: '0', 'aria-label': NAMES[p] + ': choose a digit', onclick: function () { if (!locked) pad.hidden = !pad.hidden; } });
      function step(d) { if (locked) return; v[p] = (v[p] + d + 10) % 10; num.textContent = v[p]; up.setAttribute('aria-label', NAMES[p] + ' up, now ' + v[p]); }
      var pad = el('div', { 'class': 'dl-pad', hidden: true }, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (d) { return el('button', { type: 'button', text: String(d), 'aria-label': NAMES[p] + ' ' + d, onclick: function () { if (locked) return; v[p] = d; num.textContent = d; pad.hidden = true; } }); }));
      var up = el('button', { type: 'button', 'class': 'dl-btn', 'aria-label': NAMES[p] + ' up', onclick: function () { step(1); } }, ['▲']);
      var dn = el('button', { type: 'button', 'class': 'dl-btn', 'aria-label': NAMES[p] + ' down', onclick: function () { step(-1); } }, ['▼']);
      nodes[p] = num;
      root.appendChild(el('div', { 'class': 'dl-col' }, [el('span', { 'class': 'dl-lab', text: NAMES[p] }, cfg.ar && !cfg.labels ? [el('span', { 'class': 'bt-ar', lang: 'ar', dir: 'rtl', text: AR[p] })] : null), up, num, dn, pad]));
    });
    // signed: a sign wheel in front (+ or −) for answers that can be negative (Grade 7 integers and up)
    var neg = false, signB = null;
    if (cfg.signed) {
      signB = el('button', { type: 'button', 'class': 'dl-num dl-sign', text: '+', 'aria-label': 'Sign: positive. Tap to change', onclick: function () { if (locked) return; neg = !neg; signB.textContent = neg ? '−' : '+'; signB.setAttribute('aria-label', 'Sign: ' + (neg ? 'negative' : 'positive') + '. Tap to change'); } });
      root.insertBefore(el('div', { 'class': 'dl-col dl-signcol' }, [el('span', { 'class': 'dl-lab', text: 'Sign' }), signB]), root.firstChild);
    }
    return {
      node: root,
      get: function () { var m = places.reduce(function (s, p) { return s * 10 + v[p]; }, 0); return neg && m ? -m : m; },
      set: function (n) { neg = n < 0; if (signB) signB.textContent = neg ? '−' : '+'; n = Math.abs(n); places.slice().reverse().forEach(function (p) { v[p] = n % 10; n = Math.floor(n / 10); nodes[p].textContent = v[p]; }); },
      lock: function () { locked = true; root.classList.add('locked'); [].forEach.call(root.querySelectorAll('button'), function (b) { b.disabled = true; }); [].forEach.call(root.querySelectorAll('.dl-pad'), function (x) { x.hidden = true; }); }
    };
  };
})();
