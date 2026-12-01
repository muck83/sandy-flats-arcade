/* Skill: Mean, median, IQR and MAD (sp-center-spread).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a dot plot whose dots you drag, with
   markers you switch on for the mean, the median, the IQR box and the MAD distances; guided practice in decide / do
   steps, then On your own. Problems never show the readout or the markers. Problems are generated fresh each time;
   every answer is computed and then checked a second, independent way before it is used. */
(function () {
  'use strict';
  var ID = 'sp-center-spread';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var fr = function (a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; };
  var Q1 = 'Q<sub>1</sub>', Q3 = 'Q<sub>3</sub>';
  function dec(x) { return String(+x.toFixed(4)); }
  function neg(x) { return x < 0 ? '(−' + dec(-x) + ')' : dec(x); }

  var CSS = [
    '.csp-manip{margin:10px 0;max-width:600px}',
    '.csp-svg{width:100%;height:auto;display:block;background:var(--paper,#FBF7EC);border-radius:12px;touch-action:none;-webkit-user-select:none;user-select:none}',
    '.csp-ax{stroke:#1B1A22;stroke-width:2}',
    '.csp-tk{stroke:#1B1A22;stroke-width:1.5}',
    '.csp-tl{font:600 13px var(--ui,system-ui,sans-serif);fill:#1B1A22;text-anchor:middle}',
    '.csp-title{font:700 14px var(--ui,system-ui,sans-serif);fill:#1B1A22}',
    '.csp-dot{fill:#1F5FA8;stroke:#0E2F5A;stroke-width:1.2}',
    '.csp-dot.dr{fill:#FFC94A;stroke:#1B1A22;stroke-width:2;cursor:ew-resize}',
    '.csp-dot.dr:focus{outline:none;stroke:#C2392B;stroke-width:3.5}',
    '.csp-mean{fill:#B0362A}.csp-med{fill:#1E6B47}',
    '.csp-ml{font:700 12px var(--ui,system-ui,sans-serif);dominant-baseline:central}',
    '.csp-ml.mean{fill:#B0362A}.csp-ml.med{fill:#1E6B47}.csp-ml.box{fill:#6B33B8}.csp-ml.mad{fill:#9A4A00}',
    '.csp-box{fill:rgba(107,51,184,.14);stroke:#6B33B8;stroke-width:2}',
    '.csp-wh{stroke:#6B33B8;stroke-width:2}',
    '.csp-dist{stroke:#9A4A00;stroke-width:2;stroke-dasharray:4 3}',
    '.csp-band{fill:rgba(154,74,0,.16);stroke:#9A4A00;stroke-width:1.5}',
    '.csp-ln{stroke:#B0362A;stroke-width:1.5;stroke-dasharray:3 3}',
    '.csp-read{font-size:15px;margin-top:6px;min-height:2.6em;line-height:1.6;color:var(--ink)}',
    '.csp-read .mean{color:#A12F24}.csp-read .med{color:#1A6440}.csp-read .box{color:#5E2BA6}.csp-read .mad{color:#8A4200}',
    '.csp-btns{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}',
    '.csp-btns .btn[aria-pressed=true]{background:#FFF4D6;border-color:#E0A91F;color:#1F1B2D}',
    '.csp-tip{font-size:13px;color:var(--muted);margin-top:4px}'
  ].join('\n');
  function css() { if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return; var s = document.createElement('style'); s.id = 'sk-' + ID; s.textContent = CSS; document.head.appendChild(s); }

  /* ---------------- statistics ---------------- */
  function sorted(a) { return a.slice().sort(function (p, q) { return p - q; }); }
  function sum(a) { return a.reduce(function (s, x) { return s + x; }, 0); }
  function mean(a) { return sum(a) / a.length; }
  function median(a) { var s = sorted(a), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; }
  // quartiles: medians of the lower and upper halves (the median itself is left out of both halves when n is odd)
  function quart(a) { var s = sorted(a), n = s.length; return [median(s.slice(0, Math.floor(n / 2))), median(s.slice(Math.ceil(n / 2)))]; }
  function mad(a) { var m = mean(a); return a.reduce(function (s, x) { return s + Math.abs(x - m); }, 0) / a.length; }
  // second ways: the median as the value with half the data at or below and half at or above it; the MAD from the
  // values above and below the mean (sum above − sum below, adjusted by the mean), never from absolute values
  function median2(a) { var s = sorted(a), n = s.length, c = []; for (var i = 0; i < n; i++) { var b = s.filter(function (x) { return x <= s[i]; }).length, u = s.filter(function (x) { return x >= s[i]; }).length; if (b >= n / 2 && u >= n / 2) c.push(s[i]); } return (Math.min.apply(null, c) + Math.max.apply(null, c)) / 2; }
  function mad2(a) { var m = sum(a) / a.length, up = a.filter(function (x) { return x > m; }), dn = a.filter(function (x) { return x < m; }); return ((sum(up) - up.length * m) + (dn.length * m - sum(dn))) / a.length; }
  function quart2(a) { var s = sorted(a), n = s.length, h = Math.floor(n / 2), q1 = h % 2 ? s[(h - 1) / 2] : (s[h / 2 - 1] + s[h / 2]) / 2, off = n - h, q3 = h % 2 ? s[off + (h - 1) / 2] : (s[off + h / 2 - 1] + s[off + h / 2]) / 2; return [q1, q3]; }

  /* ---------------- the manipulative: a dot plot with switchable markers ----------------
     cfg: { vals, lo, hi, step (tick labels), drag: true (every dot) or [indices], show: { mean, med, box, mad } shown
            from the start, btns: ['mean', 'med', 'box', 'mad'] (buttons to switch them), title, still, noRead }
     The rows under the axis are fixed when it is made (no layout jumps); the readout lists only the measures switched on. */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', still = !!cfg.still, noRead = !!cfg.noRead || still, locked = false;
    var vals = (cfg.vals || [1, 2, 3]).slice(), lo = cfg.lo != null ? cfg.lo : 0, hi = cfg.hi != null ? cfg.hi : 20, step = cfg.step || (hi - lo > 40 ? 10 : hi - lo > 20 ? 5 : 1);
    var drag = still ? [] : cfg.drag === true ? vals.map(function (x, i) { return i; }) : (cfg.drag || []);
    var btnK = noRead ? [] : (cfg.btns || []), sh = cfg.show || {}, st = {};
    ['mean', 'med', 'box', 'mad'].forEach(function (k) { st[k] = !noRead && !!sh[k]; });
    var rowsK = ['mean', 'med', 'box', 'mad'].filter(function (k) { return st[k] || btnK.indexOf(k) >= 0; });
    var W = 560, PADX = 34, unit = (W - 2 * PADX) / (hi - lo), r = Math.max(4, Math.min(9, unit * 0.42)), gap = 2 * r + 2;
    function sv(tag, at, txt) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; return e; }
    var maxStack = 3; (function () { var c = {}; vals.forEach(function (x) { c[x] = (c[x] || 0) + 1; maxStack = Math.max(maxStack, c[x] + (drag.length ? 2 : 1)); }); })();
    var TOP = cfg.title ? 30 : 12, AY = TOP + maxStack * gap + 6, ROW = 28, H = AY + 32 + rowsK.length * ROW + 6;
    var svg = sv('svg', { 'class': 'csp-svg', viewBox: '0 0 ' + W + ' ' + H, role: 'img' });
    var read = document.createElement('div'); read.className = 'csp-read'; read.setAttribute('aria-live', 'polite');
    function X(v) { return PADX + (v - lo) * unit; }
    function rowY(k) { return AY + 34 + rowsK.indexOf(k) * ROW + ROW / 2 - 4; }
    function label(k, x, y, txt) {   // a marker's label beside it, on whichever side has room
      var right = x < W - 120, t = sv('text', { 'class': 'csp-ml ' + k, x: right ? x + 14 : x - 14, y: y, 'text-anchor': right ? 'start' : 'end' }, txt); svg.appendChild(t);
    }
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      if (cfg.title) svg.appendChild(sv('text', { 'class': 'csp-title', x: 12, y: 20 }, cfg.title));
      var mn = mean(vals), md = median(vals), q = quart(vals), d = mad(vals), s = sorted(vals);
      if (st.mad) svg.appendChild(sv('line', { 'class': 'csp-ln', x1: X(mn), y1: TOP - 4, x2: X(mn), y2: AY }));
      svg.appendChild(sv('line', { 'class': 'csp-ax', x1: PADX - 10, y1: AY, x2: W - PADX + 10, y2: AY }));
      for (var t = lo; t <= hi + 1e-9; t += step) { svg.appendChild(sv('line', { 'class': 'csp-tk', x1: X(t), y1: AY, x2: X(t), y2: AY + 6 })); svg.appendChild(sv('text', { 'class': 'csp-tl', x: X(t), y: AY + 21 }, String(t))); }
      if (unit >= 8 && step > 1) for (var t2 = lo; t2 <= hi; t2++) if ((t2 - lo) % step) svg.appendChild(sv('line', { 'class': 'csp-tk', x1: X(t2), y1: AY, x2: X(t2), y2: AY + 3 }));
      var count = {}, order = vals.map(function (v, i) { return i; }).sort(function (p, q2) { return (drag.indexOf(p) >= 0) - (drag.indexOf(q2) >= 0); });
      order.forEach(function (i) {
        var v = vals[i]; count[v] = (count[v] || 0) + 1;
        var cy = Math.max(TOP + r, AY - r - 3 - (count[v] - 1) * gap), isD = drag.indexOf(i) >= 0 && !locked;
        if (st.mad && Math.abs(v - mn) > 1e-9) svg.appendChild(sv('line', { 'class': 'csp-dist', x1: X(mn), y1: cy, x2: X(v), y2: cy }));
        var c = sv('circle', { 'class': 'csp-dot' + (isD ? ' dr' : ''), cx: X(v), cy: cy, r: r + (isD ? 1.5 : 0) });
        if (isD) {
          c.setAttribute('tabindex', '0'); c.setAttribute('role', 'slider'); c.setAttribute('data-i', i); c.setAttribute('aria-valuenow', v); c.setAttribute('aria-valuemin', lo); c.setAttribute('aria-valuemax', hi);
          c.setAttribute('aria-label', 'Dot at ' + v + '. Use the left and right arrow keys to move it (Shift for 5).');
          c.addEventListener('keydown', function (e) { var dd = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (!dd) return; e.preventDefault(); set({ i: i, v: vals[i] + dd * (e.shiftKey ? 5 : 1) }); setTimeout(function () { var hh = svg.querySelector('[data-i="' + i + '"]'); if (hh) hh.focus(); }, 0); });
        }
        svg.appendChild(c);
      });
      if (st.mean) { var y1 = rowY('mean'); svg.appendChild(sv('path', { 'class': 'csp-mean', d: 'M' + X(mn) + ' ' + (y1 - 8) + ' l8 14 h-16 Z' })); label('mean', X(mn), y1, 'mean ' + dec(mn)); }
      if (st.med) { var y2 = rowY('med'); svg.appendChild(sv('path', { 'class': 'csp-med', d: 'M' + X(md) + ' ' + (y2 - 9) + ' l8 9 l-8 9 l-8 -9 Z' })); label('med', X(md), y2, 'median ' + dec(md)); }
      if (st.box) {
        var by = rowY('box') - 9, bh = 18;
        svg.appendChild(sv('line', { 'class': 'csp-wh', x1: X(s[0]), y1: by + bh / 2, x2: X(q[0]), y2: by + bh / 2 }));
        svg.appendChild(sv('line', { 'class': 'csp-wh', x1: X(q[1]), y1: by + bh / 2, x2: X(s[s.length - 1]), y2: by + bh / 2 }));
        svg.appendChild(sv('rect', { 'class': 'csp-box', x: X(q[0]), y: by, width: Math.max(1, X(q[1]) - X(q[0])), height: bh }));
        svg.appendChild(sv('line', { 'class': 'csp-wh', x1: X(md), y1: by, x2: X(md), y2: by + bh }));
        [s[0], s[s.length - 1]].forEach(function (e) { svg.appendChild(sv('line', { 'class': 'csp-wh', x1: X(e), y1: by + 3, x2: X(e), y2: by + bh - 3 })); });
        label('box', X(s[s.length - 1]) + 2, by + bh / 2, 'IQR ' + dec(q[1] - q[0]));
      }
      if (st.mad) {
        var my = rowY('mad');
        svg.appendChild(sv('rect', { 'class': 'csp-band', x: X(mn - d), y: my - 8, width: Math.max(1, X(mn + d) - X(mn - d)), height: 16, rx: 4 }));
        label('mad', X(mn + d) + 2, my, 'mean ± MAD (MAD ' + dec(d) + ')');
      }
      svg.setAttribute('aria-label', (cfg.title ? cfg.title + ': ' : '') + 'a dot plot of ' + vals.length + ' values: ' + s.join(', ') + '.');
      if (noRead) { read.innerHTML = ''; read.style.display = 'none'; return; }
      var bits = [];
      if (st.mean) bits.push('<span class="mean">mean</span> = ' + fr(sum(vals), vals.length) + ' = <b>' + dec(mn) + '</b>');
      if (st.med) bits.push('<span class="med">median</span> <b>' + dec(md) + '</b>');
      if (st.box) bits.push('<span class="box">' + Q1 + '</span> <b>' + dec(q[0]) + '</b>, <span class="box">' + Q3 + '</span> <b>' + dec(q[1]) + '</b>, <span class="box">IQR</span> <b>' + dec(q[1] - q[0]) + '</b>');
      if (st.mad) bits.push('<span class="mad">distances from the mean</span> ' + s.map(function (x) { return dec(Math.abs(x - mn)); }).join(', ') + ' → <span class="mad">MAD</span> <b>' + dec(d) + '</b>');
      read.innerHTML = 'In order: ' + s.join(', ') + (bits.length ? '<br>' + bits.join(' · ') : '<br><span style="color:var(--muted)">Switch on a marker to see its value.</span>');
    }
    function set(o) {
      if (locked) return;
      if (o.vals) vals = o.vals.slice();
      if (o.i != null) vals[o.i] = Math.max(lo, Math.min(hi, Math.round(o.v)));
      ['mean', 'med', 'box', 'mad'].forEach(function (k) { if (o[k] != null) st[k] = !!o[k] && !noRead; });
      syncBtns(); draw();
    }
    var dragI = null;
    svg.addEventListener('pointerdown', function (e) { if (locked || !e.target.classList || !e.target.classList.contains('dr')) return; dragI = +e.target.getAttribute('data-i'); try { svg.setPointerCapture(e.pointerId); } catch (er) { } e.preventDefault(); });
    svg.addEventListener('pointermove', function (e) { if (dragI == null) return; var rc = svg.getBoundingClientRect(), x = (e.clientX - rc.left) * (W / rc.width); set({ i: dragI, v: lo + (x - PADX) / unit }); });
    svg.addEventListener('pointerup', function () { dragI = null; });
    var btns = document.createElement('div'), B = {}; btns.className = 'csp-btns';
    var NAMES = { mean: '▲ mean', med: '◆ median', box: '▭ IQR box', mad: '↔ MAD distances' };
    btnK.forEach(function (k) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.onclick = function () { var o = {}; o[k] = !st[k]; set(o); }; btns.appendChild(b); B[k] = b; });
    function syncBtns() { Object.keys(B).forEach(function (k) { B[k].textContent = (st[k] ? 'Hide ' : 'Show ') + NAMES[k]; B[k].setAttribute('aria-pressed', st[k] ? 'true' : 'false'); }); }
    var node = document.createElement('div'); node.className = 'csp-manip'; node.appendChild(svg); node.appendChild(read); if (btnK.length) node.appendChild(btns);
    if (drag.length) { var tip = document.createElement('div'); tip.className = 'csp-tip'; tip.textContent = 'Drag a yellow dot sideways (or tab to it and use the arrow keys).'; node.appendChild(tip); }
    set({});
    return { node: node, get: function () { return { vals: vals.slice(), mean: mean(vals), median: median(vals), mad: mad(vals), show: { mean: st.mean, med: st.med, box: st.box, mad: st.mad } }; }, set: set,
      lock: function () { locked = true; Object.keys(B).forEach(function (k) { B[k].disabled = true; }); draw(); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): the median (order first!) and the mean of 5 or 7 values.
     level 2 (Developed): the median and IQR of 6 or 8 values, then the MAD of 4 values.
     level 3 (Deep, stretch): skewed or symmetric data: median, IQR, mean, and which pair of measures to use. */
  function axisFor(v) { var mn = Math.min.apply(null, v), mx = Math.max.apply(null, v), span = mx - mn, step = span > 40 ? 10 : span > 16 ? 5 : span > 10 ? 2 : 1; var lo = Math.max(0, Math.floor(mn / step) * step - step), hi = Math.ceil(mx / step) * step + step; return { lo: lo, hi: hi, step: step }; }
  function shuffle(a, R) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = R.i(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function distinctList(n, lo, hi, R) { var out = []; while (out.length < n) { var x = R.i(lo, hi); if (out.indexOf(x) < 0) out.push(x); } return out; }
  function gen(level, R) {
    var en = E();
    if (level === 1) {
      var n = R.pick([5, 7]), vals, S, tries = 0;
      do { vals = distinctList(n - 1, 2, 24, R); var last = R.i(2, 24); last += (n - (sum(vals) + last) % n) % n; vals.push(last); S = sum(vals); tries++; } while (tries < 50 && (vals[n - 1] > 30 || new Set(vals).size < n - 1));
      var list = shuffle(vals, R), k = 0, Md = median(vals); while (list[(n - 1) / 2] === Md && k++ < 30) list = shuffle(vals, R);
      var M = S / n, ax = axisFor(vals), so = sorted(vals);
      return {
        q: 'Find the median and the mean of these ' + n + ' values: ' + list.join(', ') + '.',
        fig: { manip: { vals: vals, lo: ax.lo, hi: ax.hi, step: ax.step, noRead: true } },
        steps: [
          { kind: 'decide', key: 'order-first', type: 'mc', q: 'What do you do first to find the median?', choices: ['Put the values in order from least to greatest', 'Take the middle value of the list as it is written', 'Add the values and divide by ' + n], ans: 0,
            hint: 'The median is the middle of the data, not the middle of the list.', why: 'In order: ' + so.join(', ') + '.', trap: { choice: 1, say: 'The list is not in order, so its middle value means nothing yet.' } },
          { kind: 'do', type: 'num', final: 1, lab: 'Median =', q: 'In order: ' + so.join(', ') + '. Median = ?', ans: [Md], hint: 'With ' + n + ' values, the middle one is number ' + (n + 1) / 2 + ' in order.', why: en.eq('median = ' + Md) + 'The value in position ' + (n + 1) / 2 + ' of the ' + n + ' ordered values.',
            trap: { v: [list[(n - 1) / 2]], say: 'That is the middle of the list as written. Use the ordered list.' } },
          { kind: 'decide', key: 'mean-how', type: 'mc', q: 'How do you find the mean?', choices: ['Add all the values, then divide by how many there are', 'Take the middle value in order', 'Subtract the smallest from the largest'], ans: 0,
            hint: 'The mean shares the total out equally.', why: 'Mean = total ÷ number of values.' },
          { kind: 'do', type: 'num', q: 'Total of the ' + n + ' values = ?', ans: [S], hint: 'Add them two at a time.', why: en.eq(so.join(' + ') + ' = ' + S) },
          { kind: 'do', type: 'num', final: 1, lab: 'Mean =', q: 'Mean = ' + S + ' ÷ ' + n + ' = ?', ans: [M], hint: 'Divide the total by ' + n + '.', why: en.eq('mean = ' + fr(S, n)) + en.eq('mean = ' + dec(M)), trap: { v: [S], say: 'That is the total. Divide by how many values there are.' } }
        ],
        verify: function () { return M === Math.round(M) && Math.abs(mad2(vals) - mad(vals)) < 1e-9 && median2(vals) === Md && list[(n - 1) / 2] !== Md; }
      };
    }
    if (level === 2) {
      var n2 = R.pick([6, 8]), a = sorted(distinctList(n2, 2, 30, R)), la = shuffle(a, R), md2 = median(a), q = quart(a), iqr = q[1] - q[0];
      var b, mb, tr = 0; do { b = distinctList(3, 1, 16, R); var f = R.i(1, 16); f += (4 - (sum(b) + f) % 4) % 4; b.push(f); mb = sum(b) / 4; tr++; } while (tr < 60 && (new Set(b).size < 4 || b[3] > 18 || mad(b) === 0));
      var bs = sorted(b), madB = mad(b), dists = bs.map(function (x) { return Math.abs(x - mb); }), ax2 = axisFor(a);
      var h = n2 / 2, lowH = a.slice(0, h), upH = a.slice(h);
      return {
        q: '<b>(a)</b> For ' + la.join(', ') + ', find the median and the IQR. <b>(b)</b> Find the mean absolute deviation (MAD) of ' + b.join(', ') + '.',
        fig: { manip: { vals: a, lo: ax2.lo, hi: ax2.hi, step: ax2.step, noRead: true } },
        steps: [
          { kind: 'decide', key: 'order-first', type: 'mc', q: 'Part a: what do you do first?', choices: ['Put the values in order from least to greatest', 'Find the middle of the list as it is written', 'Subtract the first value from the last'], ans: 0,
            hint: 'Every one of these measures needs the data in order.', why: 'In order: ' + a.join(', ') + '.', trap: { choice: 1, say: 'The list is not in order, so its middle means nothing yet.' } },
          { kind: 'do', type: 'num', final: 1, lab: 'Median =', q: 'In order: ' + a.join(', ') + '. There are ' + n2 + ' values. Median = ?', ans: [md2], hint: 'An even number of values has two middles: average them.', why: en.eq('median = ' + fr(a[h - 1] + ' + ' + a[h], 2)) + en.eq('median = ' + dec(md2)),
            trap: [{ v: [a[h - 1], a[h]], say: 'With ' + n2 + ' values there are two middle values. Average them.' }, { v: [(la[h - 1] + la[h]) / 2].filter(function (x) { return x !== md2; }), say: 'That uses the list as written. Use the ordered list.' }] },
          { kind: 'do', type: 'num', lab: Q1 + ' and ' + Q3 + ':', raw: true, q: 'Lower half: ' + lowH.join(', ') + '. Upper half: ' + upH.join(', ') + '. Find ' + Q1 + ' and ' + Q3 + '.', ans: [q[0], q[1]], hint: Q1 + ' is the median of the lower half; ' + Q3 + ' is the median of the upper half.',
            why: en.eq(Q1 + ' = ' + dec(q[0])) + en.eq(Q3 + ' = ' + dec(q[1])) },
          { kind: 'decide', key: 'iqr-how', type: 'mc', q: 'How do you find the IQR?', choices: ['IQR = ' + Q3 + ' − ' + Q1, 'IQR = ' + Q3 + ' + ' + Q1, 'IQR = largest value − smallest value'], ans: 0, raw: true,
            hint: 'The IQR is the width of the middle half of the data.', why: 'The IQR is the distance from ' + Q1 + ' to ' + Q3 + ', so subtract.', trap: [{ choice: 1, say: 'A distance is a difference: subtract, never add.' }, { choice: 2, say: 'That is the range. The IQR uses only the quartiles.' }] },
          { kind: 'do', type: 'num', final: 1, lab: 'IQR =', q: 'IQR = ' + dec(q[1]) + ' − ' + dec(q[0]) + ' = ?', ans: [iqr], hint: 'Subtract ' + Q1 + ' from ' + Q3 + '.', why: en.eq('IQR = ' + dec(q[1]) + ' − ' + dec(q[0])) + en.eq('IQR = ' + dec(iqr)),
            trap: [{ v: [q[1] + q[0]], say: 'You added the quartiles. IQR = ' + Q3 + ' − ' + Q1 + '.' }, { v: [a[n2 - 1] - a[0]].filter(function (x) { return x !== iqr; }), say: 'That is the range. Use the quartiles.' }] },
          { kind: 'decide', key: 'mad-how', type: 'mc', q: 'Part b: how do you find the MAD of ' + b.join(', ') + '?', choices: ['Find the mean, then average the distances of the values from the mean (distances are never negative)', 'Find the mean, then average the signed differences from the mean', 'Subtract the mean from the largest value'], ans: 0,
            hint: 'MAD stands for mean absolute deviation: absolute means distance.', why: 'MAD = the mean of the distances from the mean.', trap: { choice: 1, say: 'Signed differences always add to 0. Use distances (absolute values).' } },
          { kind: 'do', type: 'num', lab: 'Mean =', q: 'Mean of ' + b.join(', ') + ' = ?', ans: [mb], hint: 'Total ÷ 4.', why: en.eq('mean = ' + fr(b.join(' + '), 4)) + en.eq('mean = ' + dec(mb)) },
          { kind: 'do', type: 'num', final: 1, lab: 'MAD =', q: 'The distances from ' + dec(mb) + ' are ' + dists.map(dec).join(', ') + '. MAD = ?', ans: [madB], hint: 'Add the distances, then divide by 4.',
            why: en.eq('MAD = ' + fr(dists.map(dec).join(' + '), 4)) + en.eq('MAD = ' + fr(dec(sum(dists)), 4)) + en.eq('MAD = ' + dec(madB)), trap: [{ v: [0], say: 'The signed differences cancel to 0. Use distances, which are never negative.' }, { v: [sum(dists)], say: 'That is the total distance. Divide by 4.' }] }
        ],
        verify: function () { var q2 = quart2(a); return median2(a) === md2 && q2[0] === q[0] && q2[1] === q[1] && Math.abs(mad2(b) - madB) < 1e-9 && madB > 0 && mb === Math.round(mb) && iqr > 0; }
      };
    }
    // level 3: skewed (or symmetric) data: which pair of measures describes it best?
    var shape = R.f() < 0.25 ? 'sym' : R.pick(['right', 'left']), d3, t3 = 0, mm, mdd;
    do {
      d3 = []; t3++;
      if (shape === 'sym') { var c0 = R.i(10, 20); [R.i(0, 1), R.i(1, 2), R.i(2, 4), R.i(4, 6), R.i(6, 8)].forEach(function (o) { d3.push(c0 - o, c0 + o); }); }
      else {
        var b0 = R.i(3, 10); [0, 1, 1, 2, 2, 3, 3, 4].forEach(function (o) { d3.push(b0 + o + R.pick([0, 0, 1])); }); d3.push(b0 + R.i(9, 12), b0 + R.i(18, 26));
        if (shape === 'left') { var top = b0 + 30; d3 = d3.map(function (x) { return top - x; }); }
      }
      mm = mean(d3); mdd = median(d3);
    } while (t3 < 60 && (shape === 'right' ? mm - mdd < 2 : shape === 'left' ? mdd - mm < 2 : mm !== mdd));
    var ds = sorted(d3), q3 = quart(d3), iqr3 = q3[1] - q3[0], S3 = sum(d3), ax3 = axisFor(d3);
    var PAIRS = ['Median and IQR: the tail and outliers barely move them', 'Mean and MAD: they use every value equally well here', 'Mean and IQR, because one of each is safest'], pi = shape === 'sym' ? 1 : 0;
    var SH = ['Skewed right (a long tail to the right)', 'Skewed left (a long tail to the left)', 'Roughly symmetric (both sides match)'], si = { right: 0, left: 1, sym: 2 }[shape];
    return {
      q: 'Ten values: ' + shuffle(d3, R).join(', ') + '. Find the median, the IQR and the mean. Then choose the pair of measures (centre and spread) that best describes the data.',
      fig: { manip: { vals: d3, lo: ax3.lo, hi: ax3.hi, step: ax3.step, noRead: true } },
      steps: [
        { kind: 'decide', key: 'shape-first', type: 'mc', q: 'Before choosing measures, what do you look at?', choices: ['The shape: is there a long tail or an outlier?', 'Which value appears most often', 'Whether the values are even or odd'], ans: 0,
          hint: 'Some measures are pulled by far-out values.', why: 'The shape decides which measures are fair: in order, ' + ds.join(', ') + '.' },
        { kind: 'do', type: 'mc', q: 'What is the shape of the data?', choices: SH, ans: si, hint: 'Look for a few values far from the rest.', why: SH[si] + '.' },
        { kind: 'do', type: 'num', final: 1, lab: 'Median =', q: 'Median = (5th + 6th) ÷ 2 = ?', ans: [mdd], hint: 'Average the two middle values in order.', why: en.eq('median = ' + fr(ds[4] + ' + ' + ds[5], 2)) + en.eq('median = ' + dec(mdd)) },
        { kind: 'do', type: 'num', final: 1, lab: 'IQR =', q: 'Lower half: ' + ds.slice(0, 5).join(', ') + '. Upper half: ' + ds.slice(5).join(', ') + '. IQR = ?', ans: [iqr3], hint: 'Find ' + Q1 + ' and ' + Q3 + ' (the middle of each half), then subtract.',
          why: en.eq(Q1 + ' = ' + q3[0] + ', ' + Q3 + ' = ' + q3[1]) + en.eq('IQR = ' + q3[1] + ' − ' + q3[0]) + en.eq('IQR = ' + dec(iqr3)), trap: [{ v: [q3[0] + q3[1]], say: 'Subtract the quartiles, do not add them.' }, { v: [ds[9] - ds[0]].filter(function (x) { return x !== iqr3; }), say: 'That is the range. Use the quartiles.' }] },
        { kind: 'do', type: 'num', final: 1, lab: 'Mean =', q: 'The values add to ' + S3 + '. Mean = ?', ans: [mm], hint: 'Total ÷ 10.', why: en.eq('mean = ' + fr(S3, 10)) + en.eq('mean = ' + dec(mm)), trap: { v: [S3], say: 'Divide the total by 10.' } },
        { kind: 'decide', key: 'pull', type: 'mc', q: 'Which measures does a long tail or an outlier pull?', choices: ['The mean and the MAD (they use the size of every value)', 'The median and the IQR', 'None of them'], ans: 0,
          hint: 'Which measures change if you drag the biggest value even further?', why: shape === 'sym' ? 'There is no tail here, so the mean (' + dec(mm) + ') equals the median (' + dec(mdd) + ').' : 'The tail pulls the mean to ' + dec(mm) + ', away from the median ' + dec(mdd) + '.' },
        { kind: 'do', type: 'mc', final: 1, q: 'Which pair best describes these data?', ownq: 'Which pair of measures best describes these data?', choices: PAIRS, ans: pi, hint: shape === 'sym' ? 'Is anything pulling the mean away?' : 'Which pair resists the tail?', why: PAIRS[pi] + '.',
          trap: pi === 0 ? { choice: 1, say: 'The tail pulls the mean and the MAD. Use measures that resist it.' } : { choice: 0, say: 'Median and IQR are for skewed data. With symmetric data the mean and MAD work well.' } }
      ],
      verify: function () { var ok = shape === 'right' ? mm > mdd : shape === 'left' ? mm < mdd : Math.abs(mm - mdd) < 1e-9; var q2 = quart2(d3); return ok && median2(d3) === mdd && q2[0] === q3[0] && q2[1] === q3[1] && Math.abs(mm * 10 - S3) < 1e-9 && d3.length === 10 && Math.min.apply(null, d3) >= 0; }
    };
  }

  SK[ID] = {
    id: ID, area: 'SP', name: 'Mean, median, IQR and MAD', full: 'Mean, median, IQR and MAD',
    manip: manip, gen: gen,
    hook: {
      q: 'Two players each average 7 points a game. Ana scored 6, 7, 7, 8. Ben scored 2, 5, 9, 12. Whose scoring is more consistent?',
      fig: { manip: { vals: [6, 7, 7, 8], lo: 0, hi: 14, step: 2, title: 'Ana', noRead: true } },
      fig2: { manip: { vals: [2, 5, 9, 12], lo: 0, hi: 14, step: 2, title: 'Ben', noRead: true } },
      choices: ['Ana', 'Ben', 'The same: they have the same mean'], ans: 0,
      after: 'Both means are 7, but Ana\'s scores sit close to 7 and Ben\'s are spread far from it. A <b>measure of centre</b> (mean, median) is only half the story; a <b>measure of spread</b> (IQR, MAD) tells you how consistent the data are.'
    },
    notes: [
      { text: 'The <b>median</b> is the middle value once the data are <b>in order</b>. For 3, 9, 4, 7, 5, order them first: 3, 4, 5, 7, 9.',
        manip: { vals: [3, 9, 4, 7, 5], lo: 0, hi: 10, step: 1, btns: ['med'] },
        blank: { type: 'type', text: 'Median = {{0}}', ans: [5], no: 'In order, 3, 4, 5, 7, 9: the 3rd value is the middle. (4 is the middle of the unordered list.)' },
        keep: 'Median: put the values in order, then take the middle. For 3, 9, 4, 7, 5 the median is {{0}}.' },
      { text: 'With an even number of values there are two middle values: the median is halfway between them. Try 4, 8, 9, 12, 15, 18.',
        blank: { type: 'type', text: 'Median = (9 + 12) ÷ 2 = {{0}}', ans: [10.5], no: '9 + 12 = 21, and 21 ÷ 2 = 10.5.' },
        keep: 'Even count: median = the mean of the two middle values. For 4, 8, 9, 12, 15, 18 it is {{0}}.' },
      { text: '<b>' + Q1 + '</b> is the median of the lower half and <b>' + Q3 + '</b> the median of the upper half; the <b>IQR</b> (interquartile range) = ' + Q3 + ' − ' + Q1 + ', the width of the middle half. Press <b>Show ▭ IQR box</b> to check.',
        manip: { vals: [4, 8, 9, 12, 15, 18], lo: 0, hi: 20, step: 2, btns: ['box'] },
        blank: { type: 'type', text: 'Lower half 4, 8, 9 → Q₁ = {{0}}. Upper half 12, 15, 18 → Q₃ = {{1}}. IQR = {{2}}', ans: [8, 15, 7], no: 'The middle of 4, 8, 9 is 8; the middle of 12, 15, 18 is 15; then 15 − 8 = 7.' },
        keep: 'IQR = ' + Q3 + ' − ' + Q1 + ' (middle half). For 4, 8, 9, 12, 15, 18: ' + Q1 + ' = {{0}}, ' + Q3 + ' = {{1}}, IQR = {{2}}.' },
      { text: 'Spot the mistake. Lee writes: "' + Q1 + ' = 8 and ' + Q3 + ' = 15, so IQR = 15 + 8 = 23."',
        blank: { type: 'choose', choices: ['Lee is right', 'Lee added: the IQR is a distance, so IQR = 15 − 8 = 7', 'Lee should use the largest and smallest values: 18 − 4'], ans: 1, no: 'A distance between two numbers is their difference. (18 − 4 is the range, not the IQR.)' },
        keep: 'Trap: IQR = ' + Q3 + ' <b>−</b> ' + Q1 + ', never ' + Q3 + ' + ' + Q1 + '. The range (max − min) is different.' },
      { text: 'The <b>mean</b> is the total shared out equally: total ÷ number of values. Drag the yellow dot until the mean ▲ is exactly <b>6</b>.',
        manip: { vals: [2, 4, 6, 8, 5], lo: 0, hi: 14, step: 1, drag: [4], show: { mean: true } },
        blank: { type: 'manip', check: function (s) { return Math.abs(s.mean - 6) < 1e-9; }, ans: 'the dot at 10', fill: function (m) { m.set({ i: 4, v: 10 }); }, no: 'For a mean of 6, the five values must total 5 × 6 = 30. The others add to 20, so the yellow dot goes to 10.' },
        keep: 'Mean = total ÷ count. A mean of 6 for 5 values needs a total of 30.' },
      { text: 'The <b>MAD</b> (mean absolute deviation) is the average <b>distance</b> of the values from the mean. Press <b>Show ↔ MAD distances</b> for 2, 4, 6, 8 (mean 5).',
        manip: { vals: [2, 4, 6, 8], lo: 0, hi: 10, step: 1, btns: ['mad'] },
        blank: { type: 'type', text: 'Distances 3, 1, 1, 3 → MAD = (3 + 1 + 1 + 3) ÷ 4 = {{0}}', ans: [2], no: '3 + 1 + 1 + 3 = 8, and 8 ÷ 4 = 2.' },
        keep: 'MAD = the mean of the distances from the mean. For 2, 4, 6, 8 the MAD is {{0}}.' },
      { text: 'True or false? Sam finds the MAD of 2, 4, 6, 8 like this: (−3) + (−1) + 1 + 3 = 0, so the MAD is 0.',
        blank: { type: 'choose', choices: ['True: the data have no spread', 'False: distances are never negative, so the MAD is 2'], ans: 1, no: 'Signed differences from the mean always cancel to 0. A distance is the absolute value: 3, 1, 1, 3.' },
        keep: 'Trap: MAD uses <b>distances</b> (absolute values). Signed differences always add to 0.' },
      { text: 'Incomes in a town are skewed: most are near $40,000 but a few are millions. A long tail pulls the mean and the MAD, but barely moves the median and the IQR. Which pair should you report?',
        blank: { type: 'choose', choices: ['Mean and MAD', 'Median and IQR'], ans: 1, no: 'The few huge incomes drag the mean and MAD away from what is typical; the median and IQR stay with the bulk of the data.' },
        keep: 'Skewed or outliers → <b>median and IQR</b>. Symmetric → <b>mean and MAD</b>.' }
    ],
    example: {
      q: 'Find the median, the IQR and the mean of 9, 3, 12, 1, 6, 7, 4.',
      fig: { manip: { vals: [9, 3, 12, 1, 6, 7, 4], lo: 0, hi: 14, step: 1, noRead: true } },
      steps: [
        { type: 'mc', q: 'What comes first?', choices: ['Put the values in order', 'Take the middle value of the list, 1', 'Divide by 7'], ans: 0 },
        { type: 'num', q: 'In order: 1, 3, 4, 6, 7, 9, 12. Median = ?', ans: [6] },
        { type: 'num', q: 'Leave the median out. Lower half 1, 3, 4: Q₁ = ? Upper half 7, 9, 12: Q₃ = ?', ans: [3, 9] },
        { type: 'num', q: 'IQR = ?', ans: [6] },
        { type: 'num', q: 'The total is 42. Mean = ?', ans: [6] }
      ],
      whys: ['The list as written is not in order, so its middle value, 1, is not the median.', '6 is the 4th of 7 ordered values.', 'With an odd count, the median belongs to neither half.', '', '']
    },
    summaryTitle: 'Centre and spread: mean, median, IQR, MAD'
  };
  (function () { var eq = function (h) { return window.SFA_ENGINE ? window.SFA_ENGINE.eq(h) : '<div class="eqln">' + h + '</div>'; }, w = SK[ID].example.whys;
    w[2] = eq(Q1 + ' = 3') + eq(Q3 + ' = 9') + w[2]; w[3] = eq('IQR = 9 − 3') + eq('IQR = 6'); w[4] = eq('mean = ' + fr(42, 7)) + eq('mean = 6'); })();
})();
