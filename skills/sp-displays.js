/* Skill: Read data displays: bar, line and dot plots, histograms and box plots (sp-displays).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a display-builder manipulative, guided
   practice in decide / do steps, then On your own. Problems are generated fresh each time; every answer is computed
   and then checked a second way (from the raw data behind the display) before it is used. */
(function () {
  'use strict';
  var ID = 'sp-displays';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var v = function (s) { return '<i class="mv">' + s + '</i>'; };   // an italic variable

  var CSS = [
    '.dp-manip{margin:10px 0;max-width:580px}',
    '.dp-svg{width:100%;height:auto;display:block;background:var(--paper,#FBF7EC);border-radius:12px;touch-action:none;-webkit-user-select:none;user-select:none}',
    '.dp-svg:focus{outline:3px solid var(--marquee,#FFC94A);outline-offset:2px}',
    '.dp-ax{stroke:#2A2638;stroke-width:2}',
    '.dp-tk{stroke:#2A2638;stroke-width:1.2}',
    '.dp-gl{stroke:#C9C2AE;stroke-width:1}',
    '.dp-n{font:600 12px var(--ui,system-ui,sans-serif);fill:#2A2638;text-anchor:middle}',
    '.dp-yn{font:600 12px var(--ui,system-ui,sans-serif);fill:#2A2638;text-anchor:end;dominant-baseline:central}',
    '.dp-t{font:700 13px var(--ui,system-ui,sans-serif);fill:#2A2638;text-anchor:middle}',
    '.dp-dot{fill:#1F5FA8;stroke:#0F3566;stroke-width:1.2;cursor:grab}',
    '.dp-dot.off{fill:#E8584C;opacity:.55}',
    '.dp-caret{fill:#E8584C}',
    '.dp-hot{fill:rgba(31,95,168,.07)}',
    '.dp-bar{fill:#7FB3E6;stroke:#1F4F86;stroke-width:1.5}',
    '.dp-bar.on{fill:#FFD86B;stroke:#9A7A10}',
    '.dp-hh{fill:#FFC94A;stroke:#1B1A22;stroke-width:2;cursor:ns-resize}',
    '.dp-hh:focus{outline:none;stroke:#E8584C;stroke-width:3.5}',
    '.dp-box{fill:rgba(127,179,230,.35);stroke:#1F4F86;stroke-width:2.5}',
    '.dp-wh{stroke:#1F4F86;stroke-width:2.5}',
    '.dp-med{stroke:#B0362A;stroke-width:3.5}',
    '.dp-mk{font:700 12px var(--ui,system-ui,sans-serif);fill:#2A2638;text-anchor:middle}',
    '.dp-mk.md{fill:#B0362A}',
    '.dp-read{font-size:15px;margin-top:6px;min-height:1.3em}',
    '.dp-tip{font-size:13px;color:var(--muted);margin-top:4px}',
    '.dp-tray{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;align-items:center;font-size:14px}',
    '.dp-chip{font:700 15px var(--mono,monospace);padding:3px 10px;border-radius:8px;background:var(--panel2,#2A2638);border:2px solid var(--line,#444);color:var(--ink,#fff)}',
    '.dp-chip.used{opacity:.45;text-decoration:line-through}',
    '.dp-tbl{border-collapse:collapse;background:var(--paper,#FBF7EC);color:#2A2638;border-radius:10px;overflow:hidden;margin:6px 0;font-size:15px}',
    '.dp-tbl th,.dp-tbl td{padding:5px 12px;border:1px solid #D9D2BE;text-align:center}',
    '.dp-tbl th{background:#EFE8D4}'
  ].join('\n');
  function css() { if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return; var s = document.createElement('style'); s.id = 'sk-' + ID; s.textContent = CSS; document.head.appendChild(s); }

  /* ---------------- statistics (used by the manipulative's readout and to check answers) ---------------- */
  function sorted(a) { return a.slice().sort(function (p, q) { return p - q; }); }
  function median(a) { var s = sorted(a), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; }
  function five(a) {   // minimum, Q1, median, Q3, maximum (the middle value is left out of both halves when n is odd)
    var s = sorted(a), n = s.length; if (!n) return null;
    return [s[0], median(s.slice(0, Math.floor(n / 2))), median(s), median(s.slice(Math.ceil(n / 2))), s[n - 1]];
  }

  /* ---------------- the manipulative: a display builder ----------------
     cfg: { kind: 'dot' | 'hist' | 'box' | 'dotbox',
            dot plots: lo, hi, step (1), lab (label every), values, rows (dot rows), drag (add, move and remove dots), tray (the
              data list as chips that cross off as dots match), stats (median and range in the readout);
            box plots: five (given) or worked out from values (dotbox), marks (label the five numbers);
            histograms: start, width, counts, yMax, yLab (count axis labels and grid lines every yLab), drag (bar heights),
              hot (index of the first bar to shade), xt, yt (axis titles); still, noRead } */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', kind = cfg.kind || 'dot', W = 580, locked = false;
    var drag = !cfg.still && !!cfg.drag;
    var st = { values: (cfg.values || []).slice(), counts: (cfg.counts || []).slice() };
    function sv(tag, at, txt) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; return e; }
    var svg = sv('svg', { 'class': 'dp-svg', role: drag ? 'application' : 'img' });
    var read = document.createElement('div'); read.className = 'dp-read'; read.setAttribute('aria-live', 'polite');
    var tray = null;
    // number-line layouts (dot, box, dotbox)
    var lo = cfg.lo || 0, hi = cfg.hi || 10, step = cfg.step || 1, lab = cfg.lab || 1, L = 34, Rr = 30;
    var hasBox = kind === 'box' || kind === 'dotbox', hasDots = kind === 'dot' || kind === 'dotbox', rows = cfg.rows || 6;
    var marksH = hasBox && cfg.marks ? 40 : 0, boxH = 36, DS = 17;
    var boxY = 16 + marksH, dotTop = hasBox ? boxY + boxH + 22 : 16, axisY = hasDots ? dotTop + rows * DS + 6 : boxY + boxH + 26;
    function X(val) { return L + (val - lo) / (hi - lo) * (W - L - Rr); }
    function valAt(px) { var raw = lo + (px - L) / (W - L - Rr) * (hi - lo); return Math.max(lo, Math.min(hi, lo + Math.round((raw - lo) / step) * step)); }
    // histogram layout
    var nb = st.counts.length, yMax = cfg.yMax || 10, yLab = cfg.yLab || 1, HL = 66, HT = 18, PH = 200, HA = HT + PH, bw = (W - HL - 24) / Math.max(1, nb);
    function HY(c) { return HA - c / yMax * PH; }
    var H = kind === 'hist' ? HA + 58 : axisY + (cfg.xt ? 54 : 34) + (drag && hasDots ? 10 : 0);
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    var caret = cfg.caret != null ? cfg.caret : Math.round((lo + hi) / 2), off = -1;
    function binName(i) { var a = cfg.start + i * cfg.width; return a + '–' + (a + cfg.width - 1); }

    function drawAxis() {
      svg.appendChild(sv('line', { 'class': 'dp-ax', x1: L - 10, y1: axisY, x2: W - Rr + 10, y2: axisY }));
      for (var t = lo; t <= hi + 1e-9; t += step) {
        var big = Math.abs((t - lo) % lab) < 1e-9;
        svg.appendChild(sv('line', { 'class': 'dp-tk', x1: X(t), y1: axisY - (big ? 6 : 4), x2: X(t), y2: axisY + (big ? 6 : 4) }));
        if (big) svg.appendChild(sv('text', { 'class': 'dp-n', x: X(t), y: axisY + 21 }, String(t)));
      }
      if (cfg.xt) svg.appendChild(sv('text', { 'class': 'dp-t', x: (L + W - Rr) / 2, y: axisY + (drag ? 52 : 42) }, cfg.xt));
    }
    function drawBox(f) {
      if (!f) return;
      var y0 = boxY, y1 = boxY + boxH, ym = (y0 + y1) / 2;
      svg.appendChild(sv('line', { 'class': 'dp-wh', x1: X(f[0]), y1: ym, x2: X(f[1]), y2: ym }));
      svg.appendChild(sv('line', { 'class': 'dp-wh', x1: X(f[3]), y1: ym, x2: X(f[4]), y2: ym }));
      svg.appendChild(sv('line', { 'class': 'dp-wh', x1: X(f[0]), y1: y0 + 8, x2: X(f[0]), y2: y1 - 8 }));
      svg.appendChild(sv('line', { 'class': 'dp-wh', x1: X(f[4]), y1: y0 + 8, x2: X(f[4]), y2: y1 - 8 }));
      svg.appendChild(sv('rect', { 'class': 'dp-box', x: X(f[1]), y: y0, width: Math.max(1, X(f[3]) - X(f[1])), height: boxH }));
      svg.appendChild(sv('line', { 'class': 'dp-med', x1: X(f[2]), y1: y0 - 3, x2: X(f[2]), y2: y1 + 3 }));
      if (cfg.marks && !cfg.still) {   // the five numbers, staggered onto two rows when they are close together
        var nm = ['min', 'Q1', 'median', 'Q3', 'max'], lastX = -99, row = 0;
        f.forEach(function (val, i) {
          var x = X(val); row = x - lastX < 46 ? 1 - row : 0; lastX = x;
          svg.appendChild(sv('text', { 'class': 'dp-mk' + (i === 2 ? ' md' : ''), x: x, y: boxY - 8 - row * 18 }, nm[i] + ' ' + val));
        });
      }
    }
    function drawDots() {
      var stack = {}, i;
      if (drag) {   // a light column under the keyboard caret
        svg.appendChild(sv('rect', { 'class': 'dp-hot', x: X(caret) - 11, y: dotTop - 4, width: 22, height: axisY - dotTop + 2, rx: 6 }));
        svg.appendChild(sv('path', { 'class': 'dp-caret', d: 'M' + X(caret) + ' ' + (axisY + 27) + ' l-6 9 h12 z' }));
      }
      for (i = 0; i < st.values.length; i++) {
        var val = st.values[i], h = stack[val] = (stack[val] || 0) + 1;
        svg.appendChild(sv('circle', { 'class': 'dp-dot' + (i === off ? ' off' : ''), cx: X(val), cy: axisY - 4 - (h - .5) * DS, r: 7.2, 'data-k': i }));
      }
    }
    function drawHist() {
      var i;
      for (var c = yLab; c <= yMax + 1e-9; c += yLab) svg.appendChild(sv('line', { 'class': 'dp-gl', x1: HL, y1: HY(c), x2: HL + bw * nb, y2: HY(c) }));
      for (c = 0; c <= yMax + 1e-9; c += yLab) svg.appendChild(sv('text', { 'class': 'dp-yn', x: HL - 9, y: HY(c) }, String(c)));
      for (c = 0; c <= yMax; c++) svg.appendChild(sv('line', { 'class': 'dp-tk', x1: HL - 4, y1: HY(c), x2: HL, y2: HY(c) }));
      for (i = 0; i < nb; i++) {
        var hc = st.counts[i];
        if (hc > 0) svg.appendChild(sv('rect', { 'class': 'dp-bar' + (cfg.hot != null && i >= cfg.hot ? ' on' : ''), x: HL + i * bw, y: HY(hc), width: bw, height: HA - HY(hc) }));
      }
      svg.appendChild(sv('line', { 'class': 'dp-ax', x1: HL, y1: HA, x2: HL + bw * nb + 6, y2: HA }));
      svg.appendChild(sv('line', { 'class': 'dp-ax', x1: HL, y1: HA, x2: HL, y2: HT - 6 }));
      for (i = 0; i <= nb; i++) {
        svg.appendChild(sv('line', { 'class': 'dp-tk', x1: HL + i * bw, y1: HA, x2: HL + i * bw, y2: HA + 6 }));
        svg.appendChild(sv('text', { 'class': 'dp-n', x: HL + i * bw, y: HA + 21 }, String(cfg.start + i * cfg.width)));
      }
      svg.appendChild(sv('text', { 'class': 'dp-t', x: HL + bw * nb / 2, y: HA + 44 }, cfg.xt || 'Score'));
      svg.appendChild(sv('text', { 'class': 'dp-t', x: 18, y: HT + PH / 2, transform: 'rotate(-90 18 ' + (HT + PH / 2) + ')' }, cfg.yt || 'Number of students'));
      if (drag && !locked) for (i = 0; i < nb; i++) {
        (function (b) {
          var hh = sv('rect', { 'class': 'dp-hh', x: HL + b * bw + bw * .25, y: HY(st.counts[b]) - 5, width: bw * .5, height: 10, rx: 4, tabindex: '0', role: 'slider', 'data-b': b,
            'aria-valuemin': 0, 'aria-valuemax': yMax, 'aria-valuenow': st.counts[b], 'aria-label': 'Bar ' + binName(b) + ': height ' + st.counts[b] + '. Up and down arrows change it.' });
          hh.addEventListener('keydown', function (e) {
            var d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key]; if (!d) return;
            e.preventDefault(); setBar(b, st.counts[b] + d);
          });
          svg.appendChild(hh);
        })(i);
      }
    }
    function draw() {
      var ae = typeof document !== 'undefined' && document.activeElement, fb = ae && ae.getAttribute && svg.contains(ae) ? ae.getAttribute('data-b') : null;
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      if (kind === 'hist') drawHist();
      else { drawAxis(); if (hasDots) drawDots(); if (hasBox) drawBox(kind === 'box' ? cfg.five : five(st.values)); }
      // what the figure shows, for a screen reader (never a computed statistic)
      svg.setAttribute('aria-label', kind === 'hist' ? 'Histogram: ' + st.counts.map(function (c, i) { return binName(i) + ' has a bar ' + c + ' high'; }).join(', ')
        : kind === 'box' ? 'Box plot on a number line from ' + lo + ' to ' + hi + (cfg.marks && !cfg.still ? ': minimum ' + cfg.five[0] + ', Q1 ' + cfg.five[1] + ', median ' + cfg.five[2] + ', Q3 ' + cfg.five[3] + ', maximum ' + cfg.five[4] : '')
        : 'Dot plot on a number line from ' + lo + ' to ' + hi + ': ' + countsText());
      if (fb != null) { var nf = svg.querySelector('.dp-hh[data-b="' + fb + '"]'); if (nf) nf.focus(); }
      if (tray) markTray();
      if (cfg.noRead || cfg.still) { read.innerHTML = ''; return; }
      if (kind === 'hist') { read.innerHTML = st.counts.map(function (c, i) { return binName(i) + ': <b>' + c + '</b>'; }).join(' · '); return; }
      var bits = [];
      if (hasDots) { bits.push('<b>' + st.values.length + '</b> dot' + (st.values.length === 1 ? '' : 's')); if (drag) bits.push('above ' + caret + ': <b>' + st.values.filter(function (x) { return x === caret; }).length + '</b>'); }
      var f = kind === 'box' ? cfg.five : five(st.values);
      if (f && (cfg.stats || kind === 'dotbox')) bits.push('median <b>' + f[2] + '</b>');
      if (f && cfg.stats) bits.push('range <b>' + (f[4] - f[0]) + '</b>');
      read.innerHTML = bits.join(' · ');
    }
    function countsText() { var c = {}, out = []; st.values.forEach(function (x) { c[x] = (c[x] || 0) + 1; }); Object.keys(c).sort(function (p, q) { return p - q; }).forEach(function (k) { out.push(c[k] + ' at ' + k); }); return out.join(', ') || 'no dots yet'; }
    function colCount(val) { return st.values.filter(function (x) { return x === val; }).length; }
    function addDot(val) { if (locked || colCount(val) >= rows) return -1; st.values.push(val); draw(); return st.values.length - 1; }
    function removeDot(val) { if (locked) return; var k = st.values.lastIndexOf(val); if (k >= 0) { st.values.splice(k, 1); draw(); } }
    function setBar(b, c) { if (locked) return; st.counts[b] = Math.max(0, Math.min(yMax, Math.round(c))); draw(); }
    // the data list as chips that cross off as matching dots appear
    function markTray() {
      var left = st.values.slice();
      Array.prototype.forEach.call(tray.querySelectorAll('.dp-chip'), function (ch) { var val = +ch.dataset.v, k = left.indexOf(val); if (k >= 0) { left.splice(k, 1); ch.classList.add('used'); } else ch.classList.remove('used'); });
    }
    // pointer: dots are added by a click above the line, dragged along it, and removed by dragging below it; bars are dragged up and down
    var dragK = -1, dragB = -1;
    function pt(e) { var r = svg.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; }
    svg.addEventListener('pointerdown', function (e) {
      if (!drag || locked) return; var p = pt(e);
      if (kind === 'hist') { var b = Math.floor((p.x - HL) / bw); if (b < 0 || b >= nb) return; dragB = b; setBar(b, (HA - p.y) / PH * yMax); }
      else if (hasDots) {
        var k = e.target.getAttribute && e.target.getAttribute('data-k');
        if (k != null) dragK = +k;
        else { if (p.y > axisY + 4 || p.y < dotTop - 10) return; caret = valAt(p.x); dragK = addDot(caret); if (dragK < 0) return; }
      } else return;
      svg.setPointerCapture(e.pointerId); e.preventDefault();
    });
    svg.addEventListener('pointermove', function (e) {
      var p = pt(e);
      if (dragB >= 0) setBar(dragB, (HA - p.y) / PH * yMax);
      else if (dragK >= 0) { var val = valAt(p.x); off = p.y > axisY + 26 ? dragK : -1; if (val !== st.values[dragK] && colCount(val) < rows) { st.values[dragK] = val; caret = val; } draw(); }
    });
    svg.addEventListener('pointerup', function () {
      if (dragK >= 0 && off === dragK) { st.values.splice(dragK, 1); }
      dragK = -1; dragB = -1; off = -1; draw();
    });
    // keyboard for dot plots: the caret moves along the line, Enter or Up adds a dot, Delete or Down removes one
    if (drag && hasDots) {
      svg.setAttribute('tabindex', '0');
      svg.addEventListener('keydown', function (e) {
        var k = e.key;
        if (k === 'ArrowLeft' || k === 'ArrowRight') { caret = Math.max(lo, Math.min(hi, caret + (k === 'ArrowLeft' ? -step : step))); draw(); }
        else if (k === 'Enter' || k === 'ArrowUp' || k === '+') addDot(caret);
        else if (k === 'Delete' || k === 'Backspace' || k === 'ArrowDown' || k === '-') removeDot(caret);
        else return;
        e.preventDefault();
      });
    }
    var node = document.createElement('div'); node.className = 'dp-manip'; node.appendChild(svg); node.appendChild(read);
    if (cfg.tray && !cfg.still) {
      tray = document.createElement('div'); tray.className = 'dp-tray'; tray.appendChild(document.createTextNode('Data: '));
      cfg.tray.forEach(function (x) { var c = document.createElement('span'); c.className = 'dp-chip'; c.dataset.v = x; c.textContent = x; tray.appendChild(c); });
      node.appendChild(tray);
    }
    if (drag) {
      var tip = document.createElement('div'); tip.className = 'dp-tip';
      tip.textContent = kind === 'hist' ? 'Drag a bar up or down (or tab to its handle and use the arrow keys).' : 'Click above a number to add a dot; drag a dot to move it, or below the line to remove it. Keys: tab to the plot, ← → to move, Enter to add, Delete to remove.';
      node.appendChild(tip);
    }
    draw();
    return {
      node: node, get: function () { return { values: st.values.slice(), counts: st.counts.slice() }; },
      set: function (o) { if (locked || !o) return; if (o.values) st.values = o.values.slice(); if (o.counts) st.counts = o.counts.slice(); draw(); },
      lock: function () { locked = true; drag = false; draw(); }
    };
  }

  /* ---------------- helpers for problems ---------------- */
  function shuffle(R, a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R.f() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function opts(R, s, right, wrongs) { s.choices = shuffle(R, [right].concat(wrongs)); s.ans = s.choices.indexOf(right); return s; }
  function others(list, ans) { var o = []; list.forEach(function (x) { if (x === Math.round(x) && x > 0 && x !== ans && o.indexOf(x) < 0) o.push(x); }); return o; }
  function sum(a) { return a.reduce(function (p, q) { return p + q; }, 0); }
  var DISPLAYS = ['Bar graph', 'Line graph', 'Dot plot', 'Histogram', 'Box plot'];
  var KINDS = ['Categories: a count for each named group', 'One measurement that changes over time', 'A small set of whole numbers, where you want to see every value', 'Lots of measurements, best grouped into equal intervals', 'Groups whose middle and spread you want to compare'];

  /* ---------------- the problems ----------------
     level 1 (Emerging): read a dot plot: how many are at or above a value, and how many in all.
     level 2 (Developed): from a histogram, how many are at or above a value; or from a box plot, the median and range.
     level 3 (Deep, stretch): choose the best display for a data set, then answer a question with that idea. */
  function gen(level, R) {
    var en = E();
    if (level === 1) {
      var C1 = R.pick([{ one: 'student', many: 'students', thing: 'books', q: 'how many books each student in a class read last month', xt: 'Books read', phr: 'read' },
        { one: 'game', many: 'games', thing: 'goals', q: 'how many goals a team scored in each game this season', xt: 'Goals scored', phr: 'had' },
        { one: 'family', many: 'families', thing: 'pets', q: 'how many pets each family on a street has', xt: 'Number of pets', phr: 'have', hi: 6 }]);
      var hi = C1.hi || R.pick([8, 10]), cnt, n, k, ge, t = 0;
      do {
        cnt = []; for (var i = 0; i <= hi; i++) cnt.push(R.f() < .2 ? 0 : R.i(1, 4));
        n = sum(cnt); k = R.i(2, hi - 2); ge = sum(cnt.slice(k)); t++;
      } while ((n < 10 || n > 24 || ge < 3 || ge === n || ge === cnt[k] || cnt[k] < 1 || ge === hi || ge === hi + 1) && t < 300);
      var vals = []; cnt.forEach(function (c, val) { for (var j = 0; j < c; j++) vals.push(val); });
      vals = shuffle(R, vals);
      return {
        q: 'The dot plot shows ' + C1.q + '. How many ' + C1.many + ' ' + C1.phr + ' <b>' + k + ' or more</b> ' + C1.thing + '? How many ' + C1.many + ' are in the data?',
        fig: { manip: { kind: 'dot', lo: 0, hi: hi, values: vals, rows: 5, xt: C1.xt, noRead: true } },
        steps: [
          opts(R, { kind: 'decide', key: 'dot-one', type: 'mc', q: 'What does one dot stand for?', hint: 'Each dot sits above a number of ' + C1.thing + '. Whose number is it?', why: 'Each dot is one ' + C1.one + ', placed above how many ' + C1.thing + ' it has.' },
            'One ' + C1.one, ['One of the ' + C1.thing, 'Five ' + C1.many]),
          { kind: 'do', type: 'num', lab: 'Dots above ' + k + ':', q: 'How many dots are in the column above ' + k + '?', ans: [cnt[k]], hint: 'Count only the stack sitting right above ' + k + '.', why: en.eq(cnt[k] + ' dots above ' + k) },
          opts(R, { kind: 'decide', key: 'or-more', type: 'mc', q: 'Which columns count for "' + k + ' or more"?', hint: '"Or more" means ' + k + ' itself and every bigger number.', why: k + ' or more: the columns from ' + k + ' up to ' + hi + '.' },
            'The column above ' + k + ' and every column to its right', ['Only the column above ' + k, 'The columns to the left of ' + k]),
          { kind: 'do', type: 'num', final: 1, lab: k + ' or more:', unit: C1.many, q: 'Count the dots from ' + k + ' up to ' + hi + '. How many ' + C1.many + ' ' + C1.phr + ' ' + k + ' or more ' + C1.thing + '?', ans: [ge],
            hint: 'Count column by column, starting at ' + k + ', and keep a running total.', why: en.eq(cnt.slice(k).filter(Boolean).join(' + ') + ' = ' + ge),
            trap: { v: others([cnt[k], n - ge], ge), say: '"' + k + ' or more" means the column above ' + k + ' and every column to its right. Count all of those dots, and none to the left.' } },
          opts(R, { kind: 'decide', key: 'dot-total', type: 'mc', q: 'How do you find how many ' + C1.many + ' are in the data?', hint: 'One dot is one ' + C1.one + '.', why: 'One dot per ' + C1.one + ', so count every dot.' },
            'Count every dot', ['Read the biggest number on the line', 'Count the numbers on the line']),
          { kind: 'do', type: 'num', final: 1, lab: 'In all:', unit: C1.many, q: 'How many ' + C1.many + ' are in the data?', ans: [n],
            hint: 'Add up the column counts from 0 to ' + hi + '.', why: en.eq(cnt.filter(Boolean).join(' + ') + ' = ' + n),
            trap: { v: others([hi, hi + 1], n), say: 'The numbers on the line are ' + C1.thing + ', not ' + C1.many + '. Count the dots.' } }
        ],
        verify: function () { return vals.filter(function (x) { return x >= k; }).length === ge && vals.length === n; }
      };
    }
    if (level === 2 && R.f() < .5) {   // histogram: how many at or above a bin edge
      var C2 = R.pick([{ start: 50, w: 10, xt: 'Test score', yt: 'Number of students', many: 'students', phr: function (T) { return 'scored ' + T + ' or more'; } },
        { start: 0, w: 10, xt: 'Minutes spent reading', yt: 'Number of students', many: 'students', phr: function (T) { return 'read for ' + T + ' minutes or more'; } },
        { start: 120, w: 10, xt: 'Height (cm)', yt: 'Number of plants', many: 'plants', phr: function (T) { return 'are ' + T + ' cm or taller'; } }]);
      var nbins = 5, counts = [], ti = R.i(2, 3);
      for (var b = 0; b < nbins; b++) counts.push(R.i(2, 9));
      var T = C2.start + ti * C2.w, sh = counts.slice(ti), tot = sum(sh);
      var raw = []; counts.forEach(function (c, bi) { for (var j = 0; j < c; j++) raw.push(C2.start + bi * C2.w + R.i(0, C2.w - 1)); });   // the data behind the bars
      var names = sh.map(function (_, j) { var a = T + j * C2.w; return a + '–' + (a + C2.w - 1); });
      var halfs = sh.filter(function (c) { return c % 2 === 0; }).map(function (c) { return c / 2; });
      return {
        q: 'The histogram shows data for some ' + C2.many + '. How many ' + C2.many + ' <b>' + C2.phr(T) + '</b>?',
        fig: { manip: { kind: 'hist', start: C2.start, width: C2.w, counts: counts, yMax: 10, yLab: 2, xt: C2.xt, yt: C2.yt, noRead: true } },
        steps: [
          opts(R, { kind: 'decide', key: 'hist-bars', type: 'mc', q: 'Which bars show ' + C2.many + ' who ' + C2.phr(T) + '?', hint: 'Find ' + T + ' on the bottom axis. Which bars start at ' + T + ' or to its right?', why: 'The bars from ' + T + ' to the right: ' + names.join(', ') + '.' },
            'The ' + names.join(', ') + ' bars', ['Only the ' + names[0] + ' bar', 'The bars to the left of ' + T]),
          { kind: 'do', type: 'num', lab: 'Heights:', q: 'Read the height of each of those bars, left to right.', ans: sh,
            hint: 'Go across from the top of each bar to the count axis. The labels go up by 2; a top halfway between two lines is an odd number.', why: en.eq(names.map(function (nmx, j) { return nmx + ': ' + sh[j]; }).join(', ')),
            trap: { v: others([sh[0] / 2], sh[0]), say: 'Read the number on the count axis, not how many grid lines up it is: the axis goes up by 2.' } },
          opts(R, { kind: 'decide', key: 'hist-add', type: 'mc', q: 'How do you get the number of ' + C2.many + '?', hint: 'What does the height of one bar count?', why: 'Each bar\'s height counts ' + C2.many + ', so add the heights.' },
            'Add the bar heights', ['Count the bars: one bar is one ' + C2.many.replace(/s$/, ''), 'Use only the tallest bar']),
          { kind: 'do', type: 'num', final: 1, lab: 'Total:', unit: C2.many, q: 'Add the heights. How many ' + C2.many + ' ' + C2.phr(T) + '?', ans: [tot],
            hint: 'Add the heights you read in step 2.', why: en.eq(sh.join(' + ') + ' = ' + tot),
            trap: { v: others([sh.length, Math.max.apply(null, sh)].concat(halfs.length ? [sum(sh) / 2] : []), tot), say: 'A histogram bar is not one value: its height counts many. Add all the bar heights, read from the count axis.' } }
        ],
        verify: function () { return raw.filter(function (x) { return x >= T; }).length === tot && raw.length === sum(counts); }
      };
    }
    if (level === 2) {   // box plot: median and range
      var C3 = R.pick([{ xt: 'Minutes of homework', what: 'how many minutes of homework some students did last night' }, { xt: 'Age (years)', what: 'the ages of people at a swimming pool' }, { xt: 'Push-ups', what: 'how many push-ups each student in a class did' }]);
      var base = R.pick([0, 10, 20, 30]), mn, q1, md, q3, mx, tb = 0;
      do { mn = base + R.i(1, 4); q1 = mn + R.i(3, 6); md = q1 + R.i(2, 6); q3 = md + R.i(2, 6); mx = q3 + R.i(3, 7); tb++; } while (md - q1 === q3 - md && tb < 100);
      var s = [mn, R.i(mn, q1), q1, R.i(q1, md), R.i(q1, md), md, R.i(md, q3), R.i(md, q3), q3, R.i(q3, mx), mx];   // 11 values with this five-number summary
      var F = [mn, q1, md, q3, mx], mean = sum(s) / s.length;
      return {
        q: 'The box plot shows ' + C3.what + '. What is the <b>median</b>? What is the <b>range</b>?',
        fig: { manip: { kind: 'box', lo: base, hi: base + 30, lab: 2, five: F, xt: C3.xt, noRead: true } },
        steps: [
          opts(R, { kind: 'decide', key: 'box-median', type: 'mc', q: 'Where is the median on a box plot?', hint: 'A box plot shows five numbers. One of them is marked by a line drawn across the box.', why: 'The line inside the box marks the median, the middle value. It is often not in the middle of the box.' },
            'At the line inside the box', ['Halfway between the two ends of the box', 'A box plot shows the mean, so you can\'t read a median']),
          { kind: 'do', type: 'num', final: 1, lab: 'Median =', q: 'Read the median from the number line.', ans: [md],
            hint: 'Go straight down from the line inside the box. Labels are every 2, small ticks every 1.', why: en.eq('Median = ' + md),
            trap: { v: others([(q1 + q3) / 2, mean, (mn + mx) / 2], md), say: 'Read the line inside the box: a box plot shows the median, not the middle of the box or the mean.' } },
          opts(R, { kind: 'decide', key: 'box-range', type: 'mc', q: 'How do you find the range?', hint: 'The range uses the smallest and the largest values in the data.', why: en.eq('Range = maximum − minimum') },
            'Maximum − minimum: the ends of the whiskers', ['Q3 − Q1: the two ends of the box', 'Read the maximum']),
          { kind: 'do', type: 'num', final: 1, lab: 'Range =', q: 'The whiskers end at the minimum and the maximum. What is the range?', ans: [mx - mn],
            hint: 'Read both whisker ends, then subtract the smaller from the larger.', why: '<div>' + en.eq('Range = ' + mx + ' − ' + mn) + en.eq('Range = ' + (mx - mn)) + '</div>',
            trap: { v: others([q3 - q1, mx], mx - mn), say: 'The range runs from the end of one whisker to the end of the other: maximum − minimum.' } }
        ],
        verify: function () { var f = five(s); return f.join() === F.join() && mx - mn === Math.max.apply(null, s) - Math.min.apply(null, s) && median(s) === md; }
      };
    }
    // level 3: choose the best display, then use it
    var sc = R.i(0, 4), dq, plan, ans3, trap3 = null, unit3 = '', lab3 = 'Answer:', why3, check, tbl = '';
    if (sc === 0) {
      var fr = shuffle(R, ['apples', 'bananas', 'grapes', 'oranges', 'pears']).slice(0, 4), vt = shuffle(R, [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]).slice(0, 4);
      var big = Math.max.apply(null, vt), sm = Math.min.apply(null, vt);
      tbl = '<table class="dp-tbl"><tr><th>Fruit</th>' + fr.map(function (f) { return '<td>' + f + '</td>'; }).join('') + '</tr><tr><th>Votes</th>' + vt.map(function (x) { return '<td>' + x + '</td>'; }).join('') + '</tr></table>';
      dq = 'A class voted for their favourite fruit. Which display is best for this data? How many more votes did the most popular fruit get than the least popular?';
      plan = ['Subtract the smallest count from the largest', ['Add all the counts', 'Count the fruits']];
      ans3 = big - sm; unit3 = 'votes'; lab3 = 'More votes:'; why3 = en.eq(big + ' − ' + sm + ' = ' + ans3); trap3 = { v: others([sum(vt), 4], ans3), say: '"How many more" compares two counts: subtract the smallest from the largest.' };
      check = function () { var s2 = sorted(vt); return s2[3] - s2[0] === ans3; };
    } else if (sc === 1) {
      var tp = [R.i(8, 16)], times = ['8 a.m.', '9 a.m.', '10 a.m.', '11 a.m.', '12 noon', '1 p.m.'], jumps = [];
      for (var h = 1; h < 6; h++) { var j2 = R.i(1, 4); jumps.push(j2); tp.push(tp[h - 1] + j2); }
      tbl = '<table class="dp-tbl"><tr><th>Time</th>' + times.map(function (x) { return '<td>' + x + '</td>'; }).join('') + '</tr><tr><th>°C</th>' + tp.map(function (x) { return '<td>' + x + '</td>'; }).join('') + '</tr></table>';
      dq = 'The temperature was measured every hour one morning. Which display is best for this data? By how many degrees did the temperature rise from 8 a.m. to 1 p.m.?';
      plan = ['Subtract the 8 a.m. temperature from the 1 p.m. temperature', ['Add all six temperatures', 'Find the biggest one-hour jump']];
      ans3 = tp[5] - tp[0]; unit3 = '°C'; lab3 = 'Rise:'; why3 = en.eq(tp[5] + ' − ' + tp[0] + ' = ' + ans3); trap3 = { v: others([Math.max.apply(null, jumps), tp[5]], ans3), say: 'The rise is from the first reading to the last: subtract 8 a.m. from 1 p.m.' };
      check = function () { return sum(jumps) === ans3; };
    } else if (sc === 2) {
      var gl = []; for (var g = 0; g < 11; g++) gl.push(R.i(0, 7));
      var med3 = median(gl);
      tbl = '<table class="dp-tbl"><tr><th>Goals</th>' + gl.map(function (x) { return '<td>' + x + '</td>'; }).join('') + '</tr></table>';
      dq = 'A team recorded the goals it scored in each of 11 games. The coach wants to see every game\'s score and spot gaps and clusters. Which display is best? What is the median number of goals?';
      plan = ['Put the 11 values in order and take the middle (6th) one', ['Add them and divide by 11', 'Take the middle of the list as written']];
      ans3 = med3; lab3 = 'Median:'; unit3 = 'goals'; why3 = 'In order: ' + sorted(gl).join(', ') + en.eq('Median = ' + med3);
      trap3 = { v: others([gl[5], sum(gl) / 11], med3), say: 'The median is the middle value once the data are <b>in order</b>, not the mean or the middle of the list as written.' };
      check = function () { var c = 0, m = -1; for (var val = 0; val <= 7 && m < 0; val++) { c += gl.filter(function (x) { return x === val; }).length; if (c >= 6) m = val; } return m === med3; };
    } else if (sc === 3) {
      var lo10 = 10 * R.i(10, 14), nb3 = R.i(4, 7), Lh = lo10 + R.i(0, 4), Hh = lo10 + 10 * nb3 - R.i(1, 5), np = R.pick([80, 120, 150, 200]);
      dq = 'A farmer measured the heights of ' + np + ' sunflowers, from ' + Lh + ' cm to ' + Hh + ' cm, and wants to show how the heights are spread out. Which display is best? With intervals ' + lo10 + '–' + (lo10 + 9) + ', ' + (lo10 + 10) + '–' + (lo10 + 19) + ', and so on, how many bars will it have?';
      plan = ['Count the intervals from ' + lo10 + ' up to the one that holds ' + Hh, ['Divide ' + np + ' by 10', 'Subtract ' + Lh + ' from ' + Hh]];
      ans3 = nb3; lab3 = 'Bars:'; why3 = 'The intervals start at ' + lo10 + ', ' + (lo10 + 10) + ', …, ' + (lo10 + 10 * (nb3 - 1)) + '. The last one holds ' + Hh + ' cm.' + en.eq('Bars = ' + nb3);
      trap3 = { v: others([np / 10, Hh - Lh], nb3), say: 'Each bar is one interval of 10 cm. Count the intervals from ' + lo10 + ' until you reach ' + Hh + '.' };
      check = function () { return Math.floor((Hh - lo10) / 10) + 1 === nb3 && Lh >= lo10; };
    } else {
      var b5 = 10 * R.i(4, 6), f5 = [b5 + R.i(0, 5)]; f5.push(f5[0] + R.i(6, 12)); f5.push(f5[1] + R.i(3, 9)); f5.push(f5[2] + R.i(3, 9)); f5.push(f5[3] + R.i(5, 10));
      tbl = '<table class="dp-tbl"><tr><th>Minimum</th><th>Q1</th><th>Median</th><th>Q3</th><th>Maximum</th></tr><tr>' + f5.map(function (x) { return '<td>' + x + '</td>'; }).join('') + '</tr></table>';
      dq = 'A teacher wants to compare the middle and the spread of test scores for two classes of 30. Class 1\'s scores are summarised below. Which display is best? How wide is Class 1\'s box (Q3 − Q1)?';
      plan = ['Subtract Q1 from Q3', ['Subtract the minimum from the maximum', 'Use the median']];
      ans3 = f5[3] - f5[1]; lab3 = 'Q3 − Q1 ='; why3 = en.eq('Q3 − Q1 = ' + f5[3] + ' − ' + f5[1]) + en.eq('Q3 − Q1 = ' + ans3);
      trap3 = { v: others([f5[4] - f5[0]], ans3), say: 'That is the range (the whiskers). The box runs from Q1 to Q3.' };
      check = function () { return (f5[3] - f5[2]) + (f5[2] - f5[1]) === ans3; };
    }
    var dispWhy = ['Categories with a count for each: a bar graph.', 'Change over time: a line graph joins the readings in time order.', 'A small set where every value matters: a dot plot shows each one.', 'Lots of measurements: a histogram groups them into equal intervals.', 'Comparing middles and spreads: box plots show the median, quartiles and range side by side.'];
    var st3 = [
      opts(R, { kind: 'decide', key: 'data-type', type: 'mc', q: 'What kind of data is this?', hint: 'Are the data words (categories) or numbers? Is time involved? How many values are there?', why: KINDS[sc] + '.' }, KINDS[sc], KINDS.filter(function (_, i) { return i !== sc; }).slice(0, 3)),
      { kind: 'do', type: 'mc', final: 1, q: 'Which display is best for this data?', choices: DISPLAYS.slice(), ans: sc,
        hint: 'Match the kind of data to the display that was made for it.', why: dispWhy[sc] },
      opts(R, { kind: 'decide', key: 'l3-plan-' + sc, type: 'mc', q: 'Now the number question. What do you do?', hint: 'Read the question again: which values does it need?', why: plan[0] + '.' }, plan[0], plan[1]),
      { kind: 'do', type: 'num', final: 1, lab: lab3, unit: unit3, q: 'What is the answer to the number question?', ans: [ans3], hint: 'Use the data in the question, step by step.', why: '<div>' + why3 + '</div>', trap: trap3 }
    ];
    return { q: dq, fig: tbl ? { html: tbl } : null, steps: st3, verify: function () { return check() && ans3 > 0 && st3[1].ans === sc; } };
  }

  SK[ID] = {
    id: ID, area: 'SP', name: 'Data displays', full: 'Read data displays: dot plots, histograms and box plots',
    manip: manip, gen: gen,
    hook: {
      q: 'Jo looks at this histogram of test scores and says: "There are 4 bars, so 4 students took the test." Is Jo right?',
      fig: { manip: { kind: 'hist', start: 60, width: 10, counts: [3, 5, 4, 2], yMax: 6, yLab: 1, xt: 'Test score', noRead: true, still: true } },
      choices: ['Yes: one bar for each student', 'No: each bar\'s height counts students', 'You can\'t tell from a histogram'], ans: 1,
      after: 'No. Each bar covers an interval of scores, and its <b>height</b> counts the students in it: 3 + 5 + 4 + 2 = 14 students. Reading a display well means knowing what each part stands for.'
    },
    notes: [
      { text: 'In a <b>dot plot</b>, each dot is one value, stacked above its number. Build a dot plot of these 7 quiz scores: click above a number to add a dot.',
        manip: { kind: 'dot', lo: 2, hi: 14, values: [], rows: 5, drag: true, tray: [5, 6, 6, 8, 9, 9, 11], xt: 'Quiz score', caret: 5 },
        blank: { type: 'manip', check: function (s) { return sorted(s.values).join() === '5,6,6,8,9,9,11'; }, ans: 'the 7 dots', fill: function (m) { m.set({ values: [5, 6, 6, 8, 9, 9, 11] }); }, no: 'One dot for every score: two dots above 6, two above 9. Each chip crosses off when its dot is there.' },
        keep: '<b>Dot plot</b>: one dot for each value, stacked above its number.' },
      { text: 'Use your dot plot. "8 or more" means 8 and every number above it.',
        blank: { type: 'type', text: 'Scores of 8 or more: {{0}}', ans: [4], no: 'Count the dots above 8, 9, 10, 11 and so on.' },
        keep: '"8 or more" includes 8: here {{0}} scores.' },
      { text: 'The <b>median</b> is the middle value when the data are in order. With 7 values, it is the 4th one.',
        blank: { type: 'type', text: '5, 6, 6, 8, 9, 9, 11: median = {{0}}', ans: [8], no: 'Count in from either end: 1st, 2nd, 3rd, 4th.' },
        keep: '<b>Median</b> = the middle value in order. Here it is {{0}}.' },
      { text: 'A <b>histogram</b> groups values into equal intervals, and each bar\'s height counts the values in its interval. Drag the bars to show 60–69: 2, 70–79: 5, 80–89: 4, 90–99: 3.',
        manip: { kind: 'hist', start: 60, width: 10, counts: [1, 1, 1, 1], yMax: 8, yLab: 1, drag: true, xt: 'Test score' },
        blank: { type: 'manip', check: function (s) { return s.counts.join() === '2,5,4,3'; }, ans: '2, 5, 4, 3', fill: function (m) { m.set({ counts: [2, 5, 4, 3] }); }, no: 'Set each bar so its top lines up with the right number on the count axis: 2, 5, 4, 3.' },
        keep: '<b>Histogram</b>: each bar covers an interval; its height counts the values in it.' },
      { text: 'How many students scored 70 or more? Add the heights of the bars from 70 up.',
        manip: { kind: 'hist', start: 60, width: 10, counts: [2, 5, 4, 3], yMax: 8, yLab: 1, xt: 'Test score', hot: 1, noRead: true, still: true },
        blank: { type: 'type', text: '{{0}} + {{1}} + {{2}} = {{3}} students', ans: [5, 4, 3, 12], no: 'The shaded bars are 70–79, 80–89 and 90–99. Add their heights.' },
        keep: '70 or more: {{0}} + {{1}} + {{2}} = {{3}} students. Add bar heights; don\'t count bars.' },
      { text: 'This count axis goes up by 2. Ben says the 70–79 bar shows 3 students, because its top is on the 3rd grid line. Is he right?',
        manip: { kind: 'hist', start: 60, width: 10, counts: [2, 6, 4], yMax: 8, yLab: 2, xt: 'Test score', noRead: true, still: true },
        blank: { type: 'choose', choices: ['Yes: it reaches the 3rd line', 'No: read the number on the axis, so it shows 6'], ans: 1, no: 'Ben counted grid lines. Each line here is worth 2 students: read the axis number.' },
        keep: 'Trap: read heights from the <b>numbers</b> on the count axis. Check what each grid line is worth.' },
      { text: 'A <b>box plot</b> shows five numbers: minimum, Q1, median, Q3 and maximum. Drag the 11 dot far to the right and watch the red line inside the box.',
        manip: { kind: 'dotbox', lo: 2, hi: 16, values: [5, 6, 6, 8, 9, 9, 11], rows: 4, drag: true, marks: true, xt: 'Quiz score', caret: 11 },
        blank: { type: 'choose', choices: ['It stays at 8: it is the median, the middle value', 'It moves right: it is the mean (the average)'], ans: 0, no: 'Moving the biggest value doesn\'t change which value is in the middle.' },
        keep: 'The line inside the box is the <b>median</b>, not the mean, and not always the middle of the box.' },
      { text: 'The <b>range</b> is maximum − minimum: from the end of one whisker to the end of the other. Read the whisker ends on this box plot.',
        manip: { kind: 'box', lo: 0, hi: 20, lab: 2, five: [4, 9, 12, 15, 19], xt: 'Minutes', noRead: true, still: true },
        blank: { type: 'type', text: 'Range: {{0}} − {{1}} = {{2}}', ans: [19, 4, 15], no: 'The right whisker ends at the maximum, the left at the minimum.' },
        keep: '<b>Range</b> = maximum − minimum. Here: {{0}} − {{1}} = {{2}}.' }
    ],
    example: {
      q: 'The histogram shows the scores of a class on a test. How many students scored <b>70 or more</b>?',
      fig: { manip: { kind: 'hist', start: 50, width: 10, counts: [3, 5, 6, 4, 2], yMax: 8, yLab: 2, xt: 'Test score', noRead: true } },
      steps: [
        { type: 'mc', q: 'Which bars show scores of 70 or more?', choices: ['70–79, 80–89 and 90–99', 'Only 70–79', '50–59 and 60–69'], ans: 0 },
        { type: 'num', q: 'How tall is the 70–79 bar?', ans: [6] },
        { type: 'num', q: 'How tall is the 80–89 bar?', ans: [4] },
        { type: 'num', q: 'How tall is the 90–99 bar?', ans: [2] },
        { type: 'num', q: 'Add the heights: how many students scored 70 or more?', ans: [12] }
      ],
      whys: ['70 or more: the bars that start at 70 or to its right.', 'Its top lines up with 6 on the count axis (the 3rd grid line, because the axis goes up by 2).', 'Its top is at 4.', 'Its top is at 2.', '<div class="eqln">6 + 4 + 2 = 12</div>12 students scored 70 or more.']
    },
    summaryTitle: 'Reading data displays'
  };
})();