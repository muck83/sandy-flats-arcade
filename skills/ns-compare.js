/* Skill: Compare and order fractions and decimals (ns-compare).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a number-line / hundredths-strip /
   fraction-bar manipulative, guided practice in decide / do steps, then On your own. Problems are generated fresh each
   time; every ordering is computed from decimal values and then checked a second way (whole-number cross products). */
(function () {
  'use strict';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var ID = 'ns-compare';
  // static working lines (the engine loads after the skills, so this matches SFA_ENGINE.eq)
  function EQ(h) { return '<div class="eqln">' + h + '</div>'; }

  /* ---------------- styles (once) ---------------- */
  if (typeof document !== 'undefined' && document.head && !document.getElementById('sk-' + ID)) {
    var css = document.createElement('style'); css.id = 'sk-' + ID;
    css.textContent = [
      '.nc-manip{margin:10px 0;max-width:600px}',
      '.nc-svg{width:100%;height:auto;display:block;background:var(--paper,#F7F3E3);border-radius:12px;touch-action:none}',
      '.nc-ax{stroke:#1B1A22;stroke-width:2.5}',
      '.nc-tk{stroke:#1B1A22;stroke-width:1.5}.nc-tk.big{stroke-width:2.5}',
      '.nc-tl{font:600 13px var(--mono,monospace);fill:#3A3550;text-anchor:middle}',
      '.nc-tok rect{fill:#FFFFFF;stroke:#5B3FA0;stroke-width:2.5}',
      '.nc-tok.placed rect{fill:#EDE4FF}',
      '.nc-tok:focus{outline:none}.nc-tok:focus rect{stroke:#E8584C;stroke-width:4}',
      '.nc-tok{cursor:grab}.nc-tok.fixed{cursor:default}',
      '.nc-v{font:700 16px var(--mono,monospace);fill:#1B1A22;text-anchor:middle}',
      '.nc-bar{stroke:#1B1A22;stroke-width:1.6}',
      '.nc-stem{stroke:#5B3FA0;stroke-width:2;stroke-dasharray:4 3}',
      '.nc-dot{fill:#5B3FA0}',
      '.nc-tray{font:600 12px var(--ui,sans-serif);fill:#6A6480}',
      '.nc-cell{fill:#FFFFFF;stroke:#CFC8B4;stroke-width:.6}',
      '.nc-shade{fill:#4F8FE0}',
      '.nc-ten{stroke:#1B1A22;stroke-width:1.6}',
      '.nc-frame{fill:none;stroke:#1B1A22;stroke-width:2}',
      '.nc-slider:focus{outline:none}.nc-slider:focus .nc-frame{stroke:#E8584C;stroke-width:3.5}',
      '.nc-part{fill:#FFFFFF;stroke:#1B1A22;stroke-width:1.6}.nc-part.on{fill:#F2B33D}',
      '.nc-read{font-size:15px;margin-top:6px}',
      '.nc-btns{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;align-items:center}',
      '.nc-btns .nc-lbl{font-weight:700;margin:0 4px 0 8px}',
      '.nc-tip{font-size:13px;color:var(--muted);margin-top:4px}',
      '.nc-rep{text-decoration:overline}'
    ].join('\n');
    document.head.appendChild(css);
  }

  /* ---------------- numbers ---------------- */
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function fr(n, d) { return '<span class="frac"><span>' + n + '</span><span>' + d + '</span></span>'; }
  function F(n, d) { return { t: 'f', n: n, d: d }; }
  function D(s) { return { t: 'd', s: s }; }               // s like '0.58' or '-0.6'
  function Rp(neg, r) { return { t: 'r', neg: neg, r: r }; } // 0.rrr…
  function val(it) { return it.t === 'f' ? it.n / it.d : it.t === 'd' ? parseFloat(it.s) : (it.neg ? -1 : 1) * it.r / 9; }
  function rat(it) {   // the exact value as a whole-number fraction [p, q], for the independent check
    if (it.t === 'f') return [it.n, it.d];
    if (it.t === 'r') return [(it.neg ? -1 : 1) * it.r, 9];
    var s = it.s.replace('-', ''), k = (s.split('.')[1] || '').length, q = Math.pow(10, k), p = Math.round(parseFloat(s) * q);
    return [(it.s.charAt(0) === '-' ? -1 : 1) * p, q];
  }
  function less(a, b) { var x = rat(a), y = rat(b); return x[0] * y[1] < y[0] * x[1]; }   // denominators are positive
  function html(it) {
    if (it.t === 'f') return it.n < 0 ? '−' + fr(-it.n, it.d) : fr(it.n, it.d);
    if (it.t === 'd') return it.s.replace('-', '−');
    return (it.neg ? '−' : '') + '0.<span class="nc-rep">' + it.r + '</span>';
  }
  function plain(it) {
    if (it.t === 'f') return (it.n < 0 ? 'negative ' : '') + Math.abs(it.n) + '/' + it.d;
    if (it.t === 'd') return it.s.replace('-', 'negative ');
    return (it.neg ? 'negative ' : '') + '0.' + it.r + ' repeating';
  }
  function dstr(v) { var s = String(+v.toFixed(4)); return s.replace('-', '−'); }
  function decOf(it) {   // the decimal a student writes for this number
    if (it.t === 'r') return (it.neg ? '−' : '') + '0.' + it.r + it.r + it.r + '…';
    if (it.t === 'f' && [3, 6, 7, 9, 11, 12].indexOf(it.d / gcd(it.n, it.d)) >= 0) { var v = Math.abs(it.n / it.d), s = (Math.floor(v * 1000 + 1e-9) / 1000).toFixed(3); return (it.n < 0 ? '−' : '') + s + '…'; }
    return dstr(val(it));
  }
  function digitsInt(it) { var s = String(Math.abs(+val(it).toFixed(4))); return parseInt((s.split('.')[1] || '0'), 10); }
  function sortTrue(items) { return items.slice().sort(function (p, q) { return val(p) - val(q); }); }
  function ordStr(arr) { return arr.map(html).join(' &lt; '); }
  function shuffle(a, R) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = R.i(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  // a choice step: the right answer and the wrong ones, shuffled; ans is wherever the right one lands
  function mc(right, wrongs, R) { var all = shuffle([right].concat(wrongs), R); return { choices: all, ans: all.indexOf(right) }; }
  // four full orderings: the right one, orderings made by the traps, then reversals or other orders to fill
  function orderChoices(items, trapKeys, R) {
    var right = ordStr(sortTrue(items)), seen = {}, wrong = [];
    seen[right] = 1;
    function add(arr) { var s = ordStr(arr); if (!seen[s] && wrong.length < 3) { seen[s] = 1; wrong.push(s); } }
    trapKeys.forEach(function (k) { add(items.slice().sort(function (p, q) { return k(p) - k(q) || val(q) - val(p); })); });
    add(sortTrue(items).reverse());
    for (var g = 0; g < 40 && wrong.length < 3; g++) add(shuffle(items, R));
    return mc(right, wrong, R);
  }

  /* ---------------- the manipulative ----------------
     kind 'line':  a number line (min to max) and number cards to drag onto it. cfg: items, min, max, place (drag on),
                   pos (starting positions, null = in the tray), truth (cards sit at their true values, no drag).
     kind 'strip': hundredths strips (100 equal parts). cfg: strips [{k, lab}], edit (index of the strip you shade).
     kind 'bars':  fraction bars. cfg: bars [{n, d}], edit (index of the bar the buttons change).
     cfg.still / cfg.noRead (On your own): nothing moves and there is no readout. */
  function manip(cfg) {
    cfg = cfg || {};
    var NS = 'http://www.w3.org/2000/svg', kind = cfg.kind || 'line', locked = !!cfg.still;
    function sv(tag, at, txt) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; return e; }
    var node = document.createElement('div'); node.className = 'nc-manip';
    var read = document.createElement('div'); read.className = 'nc-read'; read.setAttribute('aria-live', 'polite');
    var btns = document.createElement('div'); btns.className = 'nc-btns';
    var svg, W = 600, H, st = {}, api = {};
    function pt(e) { var r = svg.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; }
    function refocus(sel) { setTimeout(function () { var h = svg.querySelector(sel); if (h) h.focus(); }, 0); }

    // a number written on the paper: stacked fraction, decimal, or repeating decimal with its bar
    function label(g, it, x, y) {
      if (it.t === 'f') {
        var a = String(Math.abs(it.n)), b = String(it.d), w = Math.max(a.length, b.length) * 10 + 6, dx = it.n < 0 ? 7 : 0;
        if (it.n < 0) g.appendChild(sv('text', { 'class': 'nc-v', x: x - w / 2 - 2, y: y + 6 }, '−'));
        g.appendChild(sv('text', { 'class': 'nc-v', x: x + dx, y: y - 4 }, a));
        g.appendChild(sv('line', { 'class': 'nc-bar', x1: x + dx - w / 2, x2: x + dx + w / 2, y1: y + 1, y2: y + 1 }));
        g.appendChild(sv('text', { 'class': 'nc-v', x: x + dx, y: y + 17 }, b));
        return;
      }
      var s = it.t === 'd' ? it.s.replace('-', '−') : (it.neg ? '−' : '') + '0.' + it.r;
      g.appendChild(sv('text', { 'class': 'nc-v', x: x, y: y + 6 }, s));
      if (it.t === 'r') { var cw = 9.6, right = x + s.length * cw / 2; g.appendChild(sv('line', { 'class': 'nc-bar', x1: right - cw + 1, x2: right - 1, y1: y - 8, y2: y - 8 })); }
    }
    function tokW(it) { if (it.t === 'f') return Math.max(String(Math.abs(it.n)).length, String(it.d).length) * 10 + (it.n < 0 ? 30 : 22); return (it.t === 'd' ? it.s.length : 3 + (it.neg ? 1 : 0)) * 9.6 + 20; }

    /* ---- number line ---- */
    if (kind === 'line') {
      // layers: room for every card to sit in its own row above the line (at most 4), fixed so the figure never resizes while dragging
      var items = cfg.items || [], lo = cfg.min != null ? cfg.min : 0, hi = cfg.max != null ? cfg.max : 1, X0 = 50, X1 = 550;
      var ROWS = Math.max(2, Math.min(4, items.length)), RH = 50, LY = 92 + (ROWS - 1) * RH;
      H = LY + 110; st.pos = (cfg.pos || items.map(function () { return null; })).slice();
      if (cfg.truth) st.pos = items.map(val);
      var drag = -1, canDrag = !!cfg.place && !cfg.still && !cfg.truth;
      var X = function (v) { return X0 + (v - lo) / (hi - lo) * (X1 - X0); }, V = function (x) { return lo + (x - X0) / (X1 - X0) * (hi - lo); };
      var snap = function (v) { return Math.max(lo, Math.min(hi, Math.round(v * 100) / 100)); };
      // nothing to drag: crop the empty space above the line where placed cards would go
      svg = sv('svg', { 'class': 'nc-svg', viewBox: canDrag || cfg.truth ? '0 0 ' + W + ' ' + H : '0 ' + (LY - 40) + ' ' + W + ' 150', role: 'group', 'aria-label': 'Number line from ' + lo + ' to ' + hi });
      var draw = function () {
        while (svg.firstChild) svg.removeChild(svg.firstChild);
        svg.appendChild(sv('line', { 'class': 'nc-ax', x1: X0 - 14, x2: X1 + 14, y1: LY, y2: LY }));
        var n = Math.round((hi - lo) / 0.1), every = n > 12 ? 2 : 1;
        for (var i = 0; i <= n; i++) {
          var v = lo + i * 0.1, big = Math.abs(v * 2 - Math.round(v * 2)) < 1e-9;
          svg.appendChild(sv('line', { 'class': 'nc-tk' + (big ? ' big' : ''), x1: X(v), x2: X(v), y1: LY - (big ? 9 : 6), y2: LY + (big ? 9 : 6) }));
          if (i % every === 0) svg.appendChild(sv('text', { 'class': 'nc-tl', x: X(v), y: LY + 28 }, dstr(Math.round(v * 10) / 10)));
        }
        // cards on the line sit in two rows so near values don't cover each other; unplaced cards wait in the tray
        var placed = items.map(function (it, k) { return k; }).filter(function (k) { return st.pos[k] != null; }).sort(function (a, b) { return st.pos[a] - st.pos[b]; });
        // each card goes in the lowest layer where it doesn't touch a card already there (left to right)
        var rowOf = {}, edge = [];
        for (var q = 0; q < ROWS; q++) edge.push(-1e9);
        placed.forEach(function (k) { var x = X(st.pos[k]), w = tokW(items[k]), r = 0; while (r < ROWS - 1 && x - w / 2 < edge[r] + 6) r++; rowOf[k] = r; edge[r] = Math.max(edge[r], x + w / 2); });
        var tray = items.map(function (it, k) { return k; }).filter(function (k) { return st.pos[k] == null; });
        if (tray.length && canDrag) svg.appendChild(sv('text', { 'class': 'nc-tray', x: 12, y: LY + 98 }, 'Drag up ↑'));
        placed.forEach(function (k) { var x = X(st.pos[k]), y = LY - 52 - rowOf[k] * RH; svg.appendChild(sv('line', { 'class': 'nc-stem', x1: x, x2: x, y1: y + 22, y2: LY - 4 })); svg.appendChild(sv('circle', { 'class': 'nc-dot', cx: x, cy: LY, r: 5 })); });
        items.forEach(function (it, k) {
          var on = st.pos[k] != null, w = tokW(it), x, y;
          if (on) { x = X(st.pos[k]); y = LY - 52 - rowOf[k] * RH; }
          else { var t = tray.indexOf(k); x = X0 + 40 + (t + 0.5) * (X1 - X0 - 40) / Math.max(tray.length, 1); y = LY + 74; }
          var g = sv('g', { 'class': 'nc-tok' + (on ? ' placed' : '') + (canDrag && !locked ? '' : ' fixed'), 'data-k': k });
          if (canDrag && !locked) { g.setAttribute('tabindex', '0'); g.setAttribute('role', 'slider'); g.setAttribute('aria-label', plain(it) + (on ? ', on the line at about ' + dstr(st.pos[k]) : ', in the tray') + '. Enter places it; arrow keys move it; Escape sends it back.'); }
          g.appendChild(sv('rect', { x: x - w / 2, y: y - 22, width: w, height: 44, rx: 9 }));
          label(g, it, x, y);
          svg.appendChild(g);
        });
        if (cfg.noRead) { read.innerHTML = ''; return; }
        if (cfg.truth) { read.innerHTML = 'Each card sits at its value.'; return; }
        var order = placed.map(function (k) { return html(items[k]); });
        read.innerHTML = placed.length ? 'On the line, left to right: <b>' + order.join(', ') + '</b>' + (tray.length ? ' · ' + tray.length + ' still in the tray' : '') : 'All the cards are in the tray.';
      };
      var setPos = function (k, v) { if (locked) return; st.pos[k] = v == null ? null : snap(v); draw(); };
      svg.addEventListener('pointerdown', function (e) {
        if (!canDrag || locked) return; var g = e.target.closest ? e.target.closest('.nc-tok') : null; if (!g) return;
        drag = +g.getAttribute('data-k'); svg.setPointerCapture(e.pointerId); e.preventDefault();
      });
      svg.addEventListener('pointermove', function (e) { if (drag < 0) return; e.preventDefault(); var p = pt(e); if (p.y < LY + 50) setPos(drag, V(p.x)); });
      svg.addEventListener('pointerup', function (e) { if (drag < 0) return; var p = pt(e); setPos(drag, p.y < LY + 50 ? V(p.x) : null); drag = -1; });
      svg.addEventListener('pointercancel', function () { drag = -1; });
      svg.addEventListener('keydown', function (e) {
        var g = e.target.closest ? e.target.closest('.nc-tok') : null; if (!g || !canDrag || locked) return; var k = +g.getAttribute('data-k'), cur = st.pos[k];
        var step = e.shiftKey ? 0.1 : 0.01, mv = { ArrowRight: step, ArrowUp: step, ArrowLeft: -step, ArrowDown: -step }[e.key];
        if (mv != null) { e.preventDefault(); setPos(k, (cur == null ? (lo + hi) / 2 : cur) + mv); }
        else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (cur == null) setPos(k, (lo + hi) / 2); }
        else if (e.key === 'Escape' || e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); setPos(k, null); }
        else return;
        refocus('.nc-tok[data-k="' + k + '"]');
      });
      draw();
      api = { get: function () { return { pos: st.pos.slice() }; }, set: function (o) { st.pos = o.pos.slice(); draw(); }, lock: function () { locked = true; draw(); } };
      if (canDrag) { var tip = document.createElement('div'); tip.className = 'nc-tip'; tip.textContent = 'Drag each card onto the line (or tab to a card, press Enter, then use the arrow keys; Shift moves by 0.1).'; node.appendChild(svg); node.appendChild(read); node.appendChild(tip); }
      else { node.appendChild(svg); node.appendChild(read); }
    }

    /* ---- hundredths strips ---- */
    if (kind === 'strip') {
      var strips = cfg.strips || [{ k: 0 }], SX = 90, CW = 4.8, SH = 34, edit = cfg.still ? -1 : (cfg.edit != null ? cfg.edit : -1), sdrag = false;
      H = 30 + strips.length * (SH + 22);
      st.k = strips.map(function (s) { return s.k || 0; });
      svg = sv('svg', { 'class': 'nc-svg', viewBox: '0 0 ' + W + ' ' + H, role: 'group', 'aria-label': 'Hundredths strips' });
      var sy = function (i) { return 16 + i * (SH + 22); };
      var sdraw = function () {
        while (svg.firstChild) svg.removeChild(svg.firstChild);
        strips.forEach(function (s, i) {
          var g = sv('g', { 'class': i === edit ? 'nc-slider' : '', 'data-i': i }), y = sy(i);
          if (i === edit && !locked) { g.setAttribute('tabindex', '0'); g.setAttribute('role', 'slider'); g.setAttribute('aria-valuemin', '0'); g.setAttribute('aria-valuemax', '100'); g.setAttribute('aria-valuenow', String(st.k[i])); g.setAttribute('aria-label', 'Hundredths strip: ' + st.k[i] + ' of 100 parts shaded. Arrow keys change it by 1; Page Up and Page Down by 10.'); }
          for (var c = 0; c < 100; c++) g.appendChild(sv('rect', { 'class': c < st.k[i] ? 'nc-shade' : 'nc-cell', x: SX + c * CW, y: y, width: CW, height: SH }));
          for (var t = 0; t <= 10; t++) g.appendChild(sv('line', { 'class': 'nc-ten', x1: SX + t * 10 * CW, x2: SX + t * 10 * CW, y1: y, y2: y + SH }));
          g.appendChild(sv('rect', { 'class': 'nc-frame', x: SX, y: y, width: 100 * CW, height: SH }));
          if (s.lab) { var lg = sv('g', {}); label(lg, s.lab, SX / 2 - 4, y + SH / 2 - 2); g.appendChild(lg); }
          svg.appendChild(g);
        });
        var yb = sy(strips.length - 1) + SH + 16;
        [0, 0.5, 1].forEach(function (v) { svg.appendChild(sv('text', { 'class': 'nc-tl', x: SX + v * 100 * CW, y: yb }, String(v))); });
        if (cfg.noRead) { read.innerHTML = ''; return; }
        read.innerHTML = strips.map(function (s, i) { return (strips.length > 1 ? 'Strip ' + (i + 1) + ': ' : '') + '<b>' + st.k[i] + '</b> hundredths shaded'; }).join(' · ');
      };
      var setK = function (i, k) { if (locked) return; st.k[i] = Math.max(0, Math.min(100, Math.round(k))); sdraw(); };
      svg.addEventListener('pointerdown', function (e) { if (edit < 0 || locked) return; var p = pt(e); if (p.y < sy(edit) - 8 || p.y > sy(edit) + SH + 8) return; sdrag = true; svg.setPointerCapture(e.pointerId); setK(edit, Math.ceil((p.x - SX) / CW)); e.preventDefault(); });
      svg.addEventListener('pointermove', function (e) { if (sdrag) setK(edit, Math.ceil((pt(e).x - SX) / CW)); });
      svg.addEventListener('pointerup', function () { sdrag = false; });
      svg.addEventListener('keydown', function (e) {
        if (edit < 0 || locked) return; var d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[e.key]; if (d == null) return;
        e.preventDefault(); setK(edit, st.k[edit] + d); refocus('.nc-slider');
      });
      sdraw();
      node.appendChild(svg); node.appendChild(read);
      if (edit >= 0) { var tp = document.createElement('div'); tp.className = 'nc-tip'; tp.textContent = 'Drag across the strip to shade it (or tab to it and use the arrow keys; Page Up/Down moves by 10).'; node.appendChild(tp); }
      api = { get: function () { return { k: st.k.slice() }; }, set: function (o) { st.k = o.k.slice(); sdraw(); }, lock: function () { locked = true; sdraw(); } };
    }

    /* ---- fraction bars ---- */
    if (kind === 'bars') {
      var bars = (cfg.bars || [{ n: 1, d: 2 }]).map(function (b) { return { n: b.n, d: b.d }; }), BX = 30, BW = 460, BH = 38, be = cfg.still ? -1 : (cfg.edit != null ? cfg.edit : -1);
      H = 20 + bars.length * (BH + 22);
      svg = sv('svg', { 'class': 'nc-svg', viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'Fraction bars' });
      var bdraw = function () {
        while (svg.firstChild) svg.removeChild(svg.firstChild);
        bars.forEach(function (b, i) {
          var y = 14 + i * (BH + 22), pw = BW / b.d;
          for (var c = 0; c < b.d; c++) svg.appendChild(sv('rect', { 'class': 'nc-part' + (c < b.n ? ' on' : ''), x: BX + c * pw, y: y, width: pw, height: BH }));
          var g = sv('g', {}); label(g, F(b.n, b.d), BX + BW + 50, y + BH / 2 - 2); svg.appendChild(g);
        });
        if (cfg.noRead) { read.innerHTML = ''; return; }
        read.innerHTML = bars.map(function (b, i) { return 'Bar ' + (i + 1) + ': <b>' + b.n + '</b> of <b>' + b.d + '</b> equal parts shaded'; }).join(' · ');
      };
      if (be >= 0) {
        var mk = function (t, f) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.textContent = t; b.onclick = function () { if (locked) return; f(); bdraw(); }; btns.appendChild(b); return b; };
        var lab = function (t) { var s = document.createElement('span'); s.className = 'nc-lbl'; s.textContent = t; btns.appendChild(s); };
        lab('Bar ' + (be + 1) + ' parts:'); mk('−', function () { var b = bars[be]; if (b.d > 1) { b.d--; b.n = Math.min(b.n, b.d); } }); mk('+', function () { var b = bars[be]; if (b.d < 12) b.d++; });
        lab('Shaded:'); mk('−', function () { var b = bars[be]; if (b.n > 0) b.n--; }); mk('+', function () { var b = bars[be]; if (b.n < b.d) b.n++; });
      }
      bdraw();
      node.appendChild(svg); node.appendChild(read); if (btns.childNodes.length) node.appendChild(btns);
      api = { get: function () { return { bars: bars.map(function (b) { return { n: b.n, d: b.d }; }) }; }, set: function (o) { bars = o.bars.map(function (b) { return { n: b.n, d: b.d }; }); bdraw(); }, lock: function () { locked = true; btns.querySelectorAll('button').forEach(function (b) { b.disabled = true; }); bdraw(); } };
    }
    return { node: node, get: api.get, set: api.set, lock: api.lock };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): order a decimal and two simple fractions. level 2 (Developed): order four numbers that mix
     fractions and decimals of different lengths. level 3 (Deep, stretch): order numbers with negatives and a
     repeating decimal. */
  var FR1 = [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [3, 10], [7, 10], [9, 10]];
  var FR2 = []; [4, 5, 8, 20, 25].forEach(function (d) { for (var n = 1; n < d; n++) if (gcd(n, d) === 1 && n / d > 0.1 && n / d < 0.95) FR2.push([n, d]); });
  var FR3 = [[1, 3], [2, 3], [1, 6], [5, 6], [2, 9], [4, 9], [5, 9], [7, 9]];
  function gapOK(items, g) { var v = items.map(val).sort(function (a, b) { return a - b; }); for (var i = 1; i < v.length; i++) if (v[i] - v[i - 1] < g) return false; return true; }
  function checkOrder(items, ansStr) {   // the second way: sort with whole-number cross products only
    var a = items.slice(); for (var i = 0; i < a.length; i++) for (var j = 0; j < a.length - 1 - i; j++) if (less(a[j + 1], a[j])) { var t = a[j]; a[j] = a[j + 1]; a[j + 1] = t; }
    return ordStr(a) === ansStr;
  }
  var TRAPS12 = [
    function (it) { return digitsInt(it); },                                                                // longer decimal is bigger
    function (it) { var r = rat(it); return r[1] / gcd(r[0], r[1]) * 1000 + r[0] / gcd(r[0], r[1]); },      // bigger denominator is bigger
    function (it) { var r = rat(it); return r[0] / gcd(r[0], r[1]); }                                       // numerators only
  ];

  // each reason is wrapped in one block, so its working lines stack in the full solution too
  function gen(level, R) { var p = gen0(level, R); p.steps.forEach(function (st) { st.why = '<div>' + st.why + '</div>'; }); return p; }
  function gen0(level, R) {
    var en = E(), items, fs, q, steps = [], i;
    if (level === 1 || level === 2) {
      for (var tries = 0; tries < 60; tries++) {
        if (level === 1) {
          var a = R.pick(FR1), b = R.pick(FR1), x = R.f() < 0.5 ? R.i(1, 9) / 10 : R.i(11, 94) / 100;
          if (Math.round(x * 100) % 10 === 0 && x > 0.1) x = Math.round(x * 10) / 10;
          items = [F(a[0], a[1]), F(b[0], b[1]), D(String(x))];
          if (a !== b && gapOK(items, 0.03)) break;
        } else {
          var f1 = R.pick(FR2), f2 = R.pick(FR2), v1 = f1[0] / f1[1], v2 = f2[0] / f2[1];
          var t = Math.round(v1 * 10) + R.pick([-1, 0, 1]); if (t < 1 || t > 9) continue;
          var h = Math.round(v2 * 100) + R.pick([-4, -3, -2, -1, 1, 2, 3, 4]); if (h < 11 || h > 98 || h % 10 === 0) continue;
          items = [F(f1[0], f1[1]), F(f2[0], f2[1]), D(String(t / 10)), D((h / 100).toFixed(2))];
          if (f1 !== f2 && gapOK(items, 0.004)) break;
        }
      }
      items = shuffle(items, R); fs = items.filter(function (it) { return it.t === 'f'; });
      var listed = items.map(html).join(', &nbsp;'), oc = orderChoices(items, TRAPS12, R), right = ordStr(sortTrue(items));
      var decs = items.map(function (it) { return dstr(val(it)); });
      q = 'Order these numbers from <b>least to greatest</b>: &nbsp;' + listed;
      var how = mc('Write each fraction as a decimal, then compare', ['Compare the denominators: a bigger denominator means a bigger number', 'Compare only the numerators', 'Pick the number with the most digits as the greatest'], R);
      steps.push({ kind: 'decide', key: 'cmp-how', type: 'mc', q: 'Some are fractions and some are decimals. How can you compare them?', choices: how.choices, ans: how.ans,
        hint: 'Get them all into the same form first.', why: 'Put every number in the same form. A fraction is a division: ' + fr(fs[0].n, fs[0].d) + ' means ' + fs[0].n + ' ÷ ' + fs[0].d + '.' });
      fs.forEach(function (f) {
        var v = f.n / f.d, glued = parseFloat('0.' + f.n + '' + f.d);
        steps.push({ kind: 'do', type: 'num', q: 'Write ' + fr(f.n, f.d) + ' as a decimal: ' + f.n + ' ÷ ' + f.d + ' = ?', ans: [v],
          hint: 'Divide the top by the bottom, or make an equivalent fraction with 10 or 100 on the bottom.', why: en.eq(fr(f.n, f.d) + ' = ' + f.n + ' ÷ ' + f.d) + en.eq('= ' + dstr(v)),
          trap: { v: [glued, f.d / f.n].filter(function (z) { return Math.abs(z - v) > 1e-9; }), say: 'A fraction means top ÷ bottom: divide ' + f.n + ' by ' + f.d + '. Writing the digits side by side, or dividing the bottom by the top, is not the same.' } });
      });
      var same = mc('Give them the same number of decimal places (add zeros), then compare place by place', ['The decimal with more digits is greater', 'Compare only the last digit of each'], R);
      steps.push({ kind: 'decide', key: 'cmp-same', type: 'mc', q: 'Now every number is a decimal. How do you compare ' + decs.slice(0, -1).join(', ') + ' and ' + decs[decs.length - 1] + '?', choices: same.choices, ans: same.ans,
        hint: 'Think of each one in hundredths or thousandths, like money.', why: 'Line up the decimal points. 0.6 = 0.60 = 0.600, so a decimal with more digits is not always bigger.' });
      var lines = items.map(function (it) { var p = val(it).toFixed(3); return en.eq(html(it) + ' = ' + p); }).join('');
      steps.push({ kind: 'do', type: 'mc', final: 1, q: 'Choose the order from least to greatest.', lab: 'Least to greatest', choices: oc.choices, ans: oc.ans,
        hint: 'Write every number with three decimal places and compare.', why: lines + 'Every number written to 3 decimal places, smallest first: ' + right + '.' });
      return { q: q, fig: { manip: { kind: 'line', items: items, min: 0, max: 1, place: true } }, steps: steps,
        verify: function () { return checkOrder(items, oc.choices[oc.ans]) && new Set(items.map(val)).size === items.length; } };
    }
    // level 3: negatives and a repeating decimal
    for (var t3 = 0; t3 < 60; t3++) {
      var nf = R.pick(FR3), nv = nf[0] / nf[1], x3 = (R.f() < 0.5 ? Math.floor(nv * 10) : Math.ceil(nv * 10)) / 10;
      var r = R.i(1, 8), pd = R.f() < 0.5 ? r * 11 : r * 10 + r + 1;
      items = [F(-nf[0], nf[1]), D('-' + x3), Rp(false, r), D((pd / 100).toFixed(2))];
      if (x3 > 0 && x3 < 1 && pd < 100 && gapOK(items, 0.002)) break;
    }
    var neg = [items[0], items[1]], pos = [items[2], items[3]];
    items = shuffle(items, R);
    var nl = less(neg[0], neg[1]) ? neg[0] : neg[1], pg = less(pos[0], pos[1]) ? pos[1] : pos[0];
    var oc3 = orderChoices(items, [
      function (it) { return Math.abs(val(it)); },                                                       // ignores the signs
      function (it) { return val(it) < 0 ? -1 + Math.abs(val(it)) / 10 : val(it); },                  // negatives ordered as if positive
      function (it) { return it.t === 'r' ? it.r / 10 : val(it); }                                       // treats 0.3̄ as 0.3
    ], R), right3 = ordStr(sortTrue(items));
    var n1 = mc('Before all the positive numbers: every negative number is less than every positive number', ['After the positive numbers, because their digits are bigger', 'Mixed in with the positives by the size of their digits'], R);
    var n2 = mc(html(nl), [html(nl === neg[0] ? neg[1] : neg[0])], R);
    var r1 = mc('Write out more digits: 0.' + pos[0].r + pos[0].r + pos[0].r + '… and ' + pos[1].s + '0, then compare', ['They are equal, because both start 0.' + pos[0].r, 'The one with more digits written is greater'], R);
    var r2 = mc(html(pg), [html(pg === pos[0] ? pos[1] : pos[0])], R);
    steps = [
      { kind: 'decide', key: 'neg-first', type: 'mc', q: 'Two of the numbers are negative. Where do they go in the order?', choices: n1.choices, ans: n1.ans,
        hint: 'On a number line, negatives are left of 0 and positives are right of 0.', why: 'Every negative number is to the left of 0, so it is less than every positive number.' },
      { kind: 'do', type: 'mc', q: 'Which is <b>less</b>: ' + html(neg[0]) + ' or ' + html(neg[1]) + '?', choices: n2.choices, ans: n2.ans,
        hint: 'Write the fraction as a decimal. For negatives, the one farther from 0 is less.', why: en.eq(html(neg[0]) + ' = ' + decOf(neg[0])) + 'For negatives, farther from 0 is less, so ' + html(nl) + ' is less.' },
      { kind: 'decide', key: 'rep-how', type: 'mc', q: 'How can you compare ' + html(pos[0]) + ' and ' + html(pos[1]) + '?', choices: r1.choices, ans: r1.ans,
        hint: 'The bar means the digit repeats forever.', why: 'The bar means the digit repeats: ' + html(pos[0]) + ' = ' + decOf(pos[0]) + '. Write both to three places and compare.' },
      { kind: 'do', type: 'mc', q: 'Which is <b>greater</b>: ' + html(pos[0]) + ' or ' + html(pos[1]) + '?', choices: r2.choices, ans: r2.ans,
        hint: 'Compare ' + pos[0].r + pos[0].r + pos[0].r + ' thousandths with ' + Math.round(parseFloat(pos[1].s) * 1000) + ' thousandths.', why: en.eq(html(pos[0]) + ' = 0.' + pos[0].r + pos[0].r + pos[0].r + '…') + en.eq(html(pos[1]) + ' = ' + pos[1].s + '0') + 'So ' + html(pg) + ' is greater.' },
      { kind: 'do', type: 'mc', final: 1, q: 'Choose the order from least to greatest.', lab: 'Least to greatest', choices: oc3.choices, ans: oc3.ans,
        hint: 'Negatives first (the one farthest from 0 first), then the positives.', why: items.map(function (it) { return en.eq(html(it) + ' = ' + decOf(it)); }).join('') + 'Least to greatest: ' + right3 + '.' }
    ];
    return { q: 'Order these numbers from <b>least to greatest</b>: &nbsp;' + items.map(html).join(', &nbsp;') + ' &nbsp;(the bar means the digit repeats)',
      fig: { manip: { kind: 'line', items: items, min: -1, max: 1, place: true } }, steps: steps,
      verify: function () { return checkOrder(items, oc3.choices[oc3.ans]) && less(nl, nl === neg[0] ? neg[1] : neg[0]) && !less(pg, pg === pos[0] ? pos[1] : pos[0]); } };
  }

  var LINE_ITEMS = [F(3, 5), D('0.58'), F(5, 8)];
  SK[ID] = {
    id: ID, area: 'NS', name: 'Compare and order', full: 'Compare and order fractions and decimals',
    manip: manip, gen: gen,
    hook: {
      q: 'Three runners\' times are 0.58 min, 0.6 min and 0.508 min. Which time is the <b>greatest</b>?',
      choices: ['0.58', '0.6', '0.508: it has the most digits'], ans: 1,
      after: '0.6 is greatest: it is 0.600, which beats 0.580 and 0.508. More digits does not mean bigger. Today: how to compare and order fractions and decimals by their <b>value</b>.'
    },
    notes: [
      { text: 'A <b>hundredths strip</b> has 100 equal parts, and each tenth is 10 of them. Shade <b>0.6</b> (six tenths) on the strip.',
        manip: { kind: 'strip', strips: [{ k: 0 }], edit: 0 }, blank: { type: 'manip', check: function (s) { return s.k[0] === 60; }, ans: '60 hundredths', fill: function (m) { m.set({ k: [60] }); }, no: 'Six tenths is 6 of the thick sections, which is 60 small parts.' },
        keep: '0.6 = 6 tenths = 60 hundredths, so 0.6 = 0.60.' },
      { text: 'The top strip shows 0.58 and the bottom strip shows 0.6. Which is greater?',
        manip: { kind: 'strip', strips: [{ k: 58, lab: D('0.58') }, { k: 60, lab: D('0.6') }] },
        blank: { type: 'choose', choices: ['0.58, because it has more digits', '0.6, because 60 hundredths is more than 58 hundredths', 'They are equal'], ans: 1, no: 'Look at the shading: 0.6 = 0.60 covers more of the strip.' },
        keep: 'Compare decimals by place value, not by length: 0.6 = 0.60 > 0.58.' },
      { text: 'To compare decimals, give them the same number of decimal places by adding zeros. Write 0.7 in hundredths.',
        blank: { type: 'type', text: '0.7 = {{0}} hundredths', ans: [70], no: '7 tenths = 70 hundredths, so 0.7 = 0.70.' }, keep: '0.7 = {{0}} hundredths = 0.70. Adding zeros at the end does not change a decimal.' },
      { text: 'A fraction is a division: ' + fr(3, 5) + ' means 3 ÷ 5. Write it as a decimal.',
        blank: { type: 'type', text: fr(3, 5) + ' = 3 ÷ 5 = {{0}}', ans: [0.6], no: '3 ÷ 5: five fifths make 1, so each fifth is 0.2, and three fifths make 0.6.' }, keep: fr(3, 5) + ' = 3 ÷ 5 = {{0}}' },
      { text: 'A bigger denominator means <b>smaller</b> pieces. Use the buttons to make bar 2 show ' + fr(3, 8) + ', then compare it with ' + fr(3, 4) + '.',
        manip: { kind: 'bars', bars: [{ n: 3, d: 4 }, { n: 1, d: 2 }], edit: 1 },
        blank: { type: 'choose', choices: [fr(3, 8) + ' is greater, because 8 > 4', fr(3, 4) + ' is greater, because eighths are smaller pieces', 'They are equal, because both have 3 parts'], ans: 1, no: 'Same number of pieces, but each eighth is half the size of a quarter.' },
        keep: 'Same numerator: the bigger denominator gives the <i>smaller</i> fraction. ' + fr(3, 8) + ' < ' + fr(3, 4) + '.' },
      { text: 'Spot the mistake. Leo says ' + fr(2, 7) + ' > ' + fr(2, 5) + ' because 7 > 5. Is he right?',
        blank: { type: 'choose', choices: ['Yes, a bigger denominator means a bigger fraction', 'No: sevenths are smaller than fifths, so ' + fr(2, 7) + ' < ' + fr(2, 5)], ans: 1, no: 'Cut a bar into 7 parts and another into 5: which pieces are bigger?' },
        keep: 'Trap: a bigger denominator does <i>not</i> mean a bigger fraction.' },
      { text: 'On a number line, numbers get bigger to the right. Drag ' + fr(3, 5) + ', 0.58 and ' + fr(5, 8) + ' to where they belong.',
        manip: { kind: 'line', items: LINE_ITEMS, min: 0, max: 1, place: true },
        blank: { type: 'manip', ans: 'placed', no: 'Change each to a decimal first: ' + fr(3, 5) + ' = 0.6 and ' + fr(5, 8) + ' = 0.625.',
          check: function (s) { var v = LINE_ITEMS.map(val); return s.pos.every(function (p, k) { return p != null && Math.abs(p - v[k]) <= 0.03; }) && s.pos[1] < s.pos[0] && s.pos[0] < s.pos[2]; },
          fill: function (m) { m.set({ pos: LINE_ITEMS.map(val) }); } },
        keep: 'Least to greatest: 0.58 < ' + fr(3, 5) + ' < ' + fr(5, 8) + ' (left to right on the number line).' },
      { text: 'For negatives it flips: the number farther from 0 is <b>less</b>. Which is less?',
        blank: { type: 'choose', choices: ['−' + fr(3, 4) + ' (that is −0.75)', '−0.7'], ans: 0, no: '−0.75 is farther left of 0 than −0.7.' },
        keep: 'With negatives, farther from 0 means less: −' + fr(3, 4) + ' < −0.7.' },
      { text: fr(1, 3) + ' = 0.333…, written 0.<span class="nc-rep">3</span>: the bar means the 3 repeats forever. Which is greater?',
        blank: { type: 'choose', choices: ['0.<span class="nc-rep">3</span>', '0.33', 'They are equal'], ans: 0, no: '0.333… is a little more than 0.330.' },
        keep: 'Repeating decimals: write out more digits. 0.<span class="nc-rep">3</span> = 0.333… > 0.33.' }
    ],
    example: {
      q: 'Order from least to greatest: &nbsp;' + fr(3, 4) + ', &nbsp;0.7, &nbsp;0.72, &nbsp;' + fr(2, 5),
      fig: { manip: { kind: 'line', items: [F(3, 4), D('0.7'), D('0.72'), F(2, 5)], min: 0, max: 1, place: true } },
      steps: [
        { type: 'mc', q: 'What is a good first move?', choices: ['Write each fraction as a decimal', 'Compare the denominators', 'Pick the number with the most digits'], ans: 0 },
        { type: 'num', q: 'Write ' + fr(3, 4) + ' as a decimal: 3 ÷ 4 = ?', ans: [0.75] },
        { type: 'num', q: 'Write ' + fr(2, 5) + ' as a decimal: 2 ÷ 5 = ?', ans: [0.4] },
        { type: 'mc', q: 'Which is greater: 0.7 or 0.72?', choices: ['0.7', '0.72'], ans: 1 },
        { type: 'mc', q: 'So the order from least to greatest is:', choices: [fr(2, 5) + ' &lt; 0.7 &lt; 0.72 &lt; ' + fr(3, 4), '0.7 &lt; 0.72 &lt; ' + fr(2, 5) + ' &lt; ' + fr(3, 4), fr(3, 4) + ' &lt; ' + fr(2, 5) + ' &lt; 0.7 &lt; 0.72'], ans: 0 }
      ],
      whys: [
        'Get every number into the same form: decimals.',
        EQ(fr(3, 4) + ' = 3 ÷ 4 = 0.75'),
        EQ(fr(2, 5) + ' = 2 ÷ 5 = 0.4'),
        '0.7 = 0.70, and 70 hundredths < 72 hundredths, so 0.72 is greater.',
        '0.40 &lt; 0.70 &lt; 0.72 &lt; 0.75, so ' + fr(2, 5) + ' &lt; 0.7 &lt; 0.72 &lt; ' + fr(3, 4) + '.'
      ]
    },
    summaryTitle: 'Compare and order fractions and decimals'
  };
})();