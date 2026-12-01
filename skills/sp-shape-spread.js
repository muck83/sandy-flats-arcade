/* Skill: Shape, center, spread and outliers (sp-shape-spread).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a draggable dot plot, guided practice
   in decide / do steps, then On your own. Problems are generated fresh each time; every answer is computed and then
   checked a second way before it is used. */
(function () {
  'use strict';
  var ID = 'sp-shape-spread';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var fr = function (a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; };
  function dec(x) { return String(+x.toFixed(4)); }

  var CSS = [
    '.sss-manip{margin:10px 0;max-width:600px}',
    '.sss-svg{width:100%;height:auto;display:block;background:var(--paper,#FBF7EC);border-radius:12px;touch-action:none;-webkit-user-select:none;user-select:none}',
    '.sss-ax{stroke:#1B1A22;stroke-width:2}',
    '.sss-tk{stroke:#1B1A22;stroke-width:1.5}',
    '.sss-tl{font:600 13px var(--ui,system-ui,sans-serif);fill:#1B1A22;text-anchor:middle}',
    '.sss-dot{fill:#1F5FA8;stroke:#0E2F5A;stroke-width:1.2}',
    '.sss-dot.dr{fill:#FFC94A;stroke:#1B1A22;stroke-width:2;cursor:ew-resize}',
    '.sss-dot.dr:focus{outline:none;stroke:#E8584C;stroke-width:3.5}',
    '.sss-mean{fill:#B0362A}',
    '.sss-med{fill:#1E6B47}',
    '.sss-ml{font:700 12px var(--ui,system-ui,sans-serif);text-anchor:middle}',
    '.sss-ml.mean{fill:#B0362A}.sss-ml.med{fill:#1E6B47}',
    '.sss-box{fill:rgba(107,51,184,.15);stroke:#6B33B8;stroke-width:2}',
    '.sss-wh{stroke:#6B33B8;stroke-width:2}',
    '.sss-read{font-size:15px;margin-top:6px;min-height:1.3em}',
    '.sss-btns{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}',
    '.sss-tip{font-size:13px;color:var(--muted);margin-top:4px}'
  ].join('\n');
  function css() { if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return; var s = document.createElement('style'); s.id = 'sk-' + ID; s.textContent = CSS; document.head.appendChild(s); }

  /* ---------------- statistics ---------------- */
  function sorted(a) { return a.slice().sort(function (p, q) { return p - q; }); }
  function sum(a) { return a.reduce(function (s, x) { return s + x; }, 0); }
  function mean(a) { return sum(a) / a.length; }
  function median(a) { var s = sorted(a), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; }
  function quart(a) { var s = sorted(a), n = s.length, lo = s.slice(0, Math.floor(n / 2)), hi = s.slice(Math.ceil(n / 2)); return [median(lo), median(hi)]; }
  // the median found a second way: the value with as many values at or below it as at or above it
  function median2(a) { var s = sorted(a), n = s.length, c = []; for (var i = 0; i < n; i++) { var below = s.filter(function (x) { return x <= s[i]; }).length, above = s.filter(function (x) { return x >= s[i]; }).length; if (below >= n / 2 && above >= n / 2) c.push(s[i]); } return (Math.min.apply(null, c) + Math.max.apply(null, c)) / 2; }

  /* ---------------- the manipulative: a dot plot with draggable dots ----------------
     cfg: { vals, lo, hi, step (tick spacing), drag: [indices of dots you can drag], marks (show the mean ▲ and the
            median ◆), box (show a box plot), markBtn, boxBtn, still, noRead } */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', still = !!cfg.still, noRead = !!cfg.noRead || still, locked = false;
    var vals = (cfg.vals || [1, 2, 3]).slice(), lo = cfg.lo != null ? cfg.lo : 0, hi = cfg.hi != null ? cfg.hi : 20, step = cfg.step || (hi - lo > 40 ? 10 : hi - lo > 20 ? 5 : 1);
    var drag = still ? [] : (cfg.drag || []), st = { marks: !!cfg.marks && !noRead, box: !!cfg.box && !noRead };
    var W = 560, PADX = 34, unit = (W - 2 * PADX) / (hi - lo), r = Math.max(4, Math.min(9, unit * 0.45)), gap = 2 * r + 2;
    function sv(tag, at, txt) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; return e; }
    var maxStack = 3; (function () { var c = {}; vals.forEach(function (x) { c[x] = (c[x] || 0) + 1; maxStack = Math.max(maxStack, c[x] + 1); }); })();
    var AY = 26 + maxStack * gap, H = AY + (noRead ? 34 : 98);
    var svg = sv('svg', { 'class': 'sss-svg', viewBox: '0 0 ' + W + ' ' + H, role: 'img' });
    var read = document.createElement('div'); read.className = 'sss-read'; read.setAttribute('aria-live', 'polite');
    function X(v) { return PADX + (v - lo) * unit; }
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      svg.appendChild(sv('line', { 'class': 'sss-ax', x1: PADX - 10, y1: AY, x2: W - PADX + 10, y2: AY }));
      for (var t = lo; t <= hi + 1e-9; t += step) { svg.appendChild(sv('line', { 'class': 'sss-tk', x1: X(t), y1: AY, x2: X(t), y2: AY + 6 })); svg.appendChild(sv('text', { 'class': 'sss-tl', x: X(t), y: AY + 21 }, String(t))); }
      if (unit >= 8 && step > 1) for (var t2 = lo; t2 <= hi; t2++) if ((t2 - lo) % step) svg.appendChild(sv('line', { 'class': 'sss-tk', x1: X(t2), y1: AY, x2: X(t2), y2: AY + 3 }));
      var count = {}, order = vals.map(function (v, i) { return i; }).sort(function (p, q) { return (drag.indexOf(p) >= 0) - (drag.indexOf(q) >= 0); });
      order.forEach(function (i) {
        var v = vals[i]; count[v] = (count[v] || 0) + 1;
        var cy = AY - r - 3 - (count[v] - 1) * gap, isD = drag.indexOf(i) >= 0 && !locked;
        var c = sv('circle', { 'class': 'sss-dot' + (isD ? ' dr' : ''), cx: X(v), cy: cy, r: r + (isD ? 2 : 0) });
        if (isD) {
          c.setAttribute('tabindex', '0'); c.setAttribute('role', 'slider'); c.setAttribute('data-i', i); c.setAttribute('aria-valuenow', v);
          c.setAttribute('aria-label', 'Dot at ' + v + '. Use the left and right arrow keys to move it (Shift for 5).');
          c.addEventListener('keydown', function (e) { var d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (!d) return; e.preventDefault(); set({ i: i, v: vals[i] + d * (e.shiftKey ? 5 : 1) }); setTimeout(function () { var hh = svg.querySelector('[data-i="' + i + '"]'); if (hh) hh.focus(); }, 0); });
        }
        svg.appendChild(c);
      });
      var mn = mean(vals), md = median(vals), q = quart(vals);
      if (st.marks) {
        var my = AY + 40;
        svg.appendChild(sv('path', { 'class': 'sss-mean', d: 'M' + X(mn) + ' ' + (AY + 27) + ' l7 12 h-14 Z' }));
        svg.appendChild(sv('text', { 'class': 'sss-ml mean', x: X(mn), y: my + 12 }, 'mean'));
        svg.appendChild(sv('path', { 'class': 'sss-med', d: 'M' + X(md) + ' ' + (AY + 52) + ' l7 7 l-7 7 l-7 -7 Z' }));
        svg.appendChild(sv('text', { 'class': 'sss-ml med', x: X(md), y: AY + 80 }, 'median'));
      }
      if (st.box) {
        var by = st.marks ? AY + 94 : AY + 40, bh = 18, s = sorted(vals);
        svg.appendChild(sv('line', { 'class': 'sss-wh', x1: X(s[0]), y1: by + bh / 2, x2: X(q[0]), y2: by + bh / 2 }));
        svg.appendChild(sv('line', { 'class': 'sss-wh', x1: X(q[1]), y1: by + bh / 2, x2: X(s[s.length - 1]), y2: by + bh / 2 }));
        svg.appendChild(sv('rect', { 'class': 'sss-box', x: X(q[0]), y: by, width: Math.max(1, X(q[1]) - X(q[0])), height: bh }));
        svg.appendChild(sv('line', { 'class': 'sss-wh', x1: X(md), y1: by, x2: X(md), y2: by + bh }));
        [s[0], s[s.length - 1]].forEach(function (e) { svg.appendChild(sv('line', { 'class': 'sss-wh', x1: X(e), y1: by + 3, x2: X(e), y2: by + bh - 3 })); });
      }
      var need = AY + 40 + (st.marks ? 52 : 0) + (st.box ? 26 : 0);
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + Math.max(H, noRead ? AY + 34 : need));
      svg.setAttribute('aria-label', 'A dot plot of ' + vals.length + ' values: ' + sorted(vals).join(', ') + '.');
      if (noRead) { read.innerHTML = ''; return; }
      var s2 = sorted(vals);
      read.innerHTML = 'Mean <b>' + dec(mn) + '</b> · median <b>' + dec(md) + '</b> · range <b>' + (s2[s2.length - 1] - s2[0]) + '</b> · IQR <b>' + dec(q[1] - q[0]) + '</b>';
    }
    function set(o) {
      if (locked) return;
      if (o.vals) vals = o.vals.slice();
      if (o.i != null) vals[o.i] = Math.max(lo, Math.min(hi, Math.round(o.v)));
      if (o.marks != null) st.marks = !!o.marks && !noRead;
      if (o.box != null) st.box = !!o.box && !noRead;
      syncBtns(); draw();
    }
    var dragI = null;
    svg.addEventListener('pointerdown', function (e) { if (locked || !e.target.classList.contains('dr')) return; dragI = +e.target.getAttribute('data-i'); try { svg.setPointerCapture(e.pointerId); } catch (er) { } e.preventDefault(); });
    svg.addEventListener('pointermove', function (e) { if (dragI == null) return; var rc = svg.getBoundingClientRect(), x = (e.clientX - rc.left) * (W / rc.width); set({ i: dragI, v: lo + (x - PADX) / unit }); });
    svg.addEventListener('pointerup', function () { dragI = null; });
    var btns = document.createElement('div'), mB = null, bB = null; btns.className = 'sss-btns';
    function btn(tx, f) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.textContent = tx; b.onclick = f; btns.appendChild(b); return b; }
    if (!noRead && cfg.markBtn) mB = btn('', function () { set({ marks: !st.marks }); });
    if (!noRead && cfg.boxBtn) bB = btn('', function () { set({ box: !st.box }); });
    function syncBtns() { if (mB) mB.textContent = st.marks ? '▲ Hide mean and median' : '▲ Show mean and median'; if (bB) bB.textContent = st.box ? '▭ Hide box plot' : '▭ Show box plot'; }
    var node = document.createElement('div'); node.className = 'sss-manip'; node.appendChild(svg); node.appendChild(read); if (btns.childNodes.length) node.appendChild(btns);
    if (drag.length) { var tip = document.createElement('div'); tip.className = 'sss-tip'; tip.textContent = 'Drag the yellow dot (or tab to it and use the arrow keys).'; node.appendChild(tip); }
    set({});
    return { node: node, get: function () { return { vals: vals.slice(), marks: st.marks, box: st.box }; }, set: set, lock: function () { locked = true; if (mB) mB.disabled = true; if (bB) bB.disabled = true; draw(); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): the mean and the median of a small data set.
     level 2 (Developed): an outlier joins: the new mean and median, and which one changes more.
     level 3 (Deep, stretch): the shape (skewed or symmetric), the mean and median, and the better measure of centre. */
  function axisFor(v) { var mn = Math.min.apply(null, v), mx = Math.max.apply(null, v), span = mx - mn, step = span > 40 ? 10 : span > 16 ? 5 : 1; var lo = Math.floor(mn / step) * step - (span > 40 ? 0 : step), hi = Math.ceil(mx / step) * step + (span > 40 ? 0 : step); if (lo < 0) lo = 0; return { lo: lo, hi: hi, step: step }; }
  function shuffle(a, R) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = R.i(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function gen(level, R) {
    var en = E();
    if (level === 1) {
      var n = R.pick([5, 7]), vals = [], i;
      for (i = 0; i < n - 1; i++) vals.push(R.i(4, 30));
      var last = R.i(4, 30), adj = (n - (sum(vals) + last) % n) % n; last += adj; if (last > 34) last -= n; vals.push(last);
      var list = shuffle(vals, R), k = 0; while (list[(n - 1) / 2] === median(vals) && k++ < 20) list = shuffle(vals, R);
      var S = sum(vals), M = S / n, Md = median(vals), ax = axisFor(vals);
      return {
        q: 'Find the mean and the median of these ' + n + ' values: ' + list.join(', ') + '.',
        fig: { manip: { vals: vals, lo: ax.lo, hi: ax.hi, step: ax.step, noRead: true } },
        steps: [
          { kind: 'decide', key: 'mean-how', type: 'mc', q: 'How do you find the mean?', choices: ['Add all the values, then divide by how many there are', 'Put them in order and take the middle one', 'Subtract the smallest from the largest'], ans: 0,
            hint: 'The mean shares the total out equally.', why: 'Mean = total ÷ number of values.' },
          { kind: 'do', type: 'num', q: 'Add all ' + n + ' values: total = ?', ans: [S], hint: 'Add them two at a time.', why: en.eq(list.join(' + ') + ' = ' + S) },
          { kind: 'do', type: 'num', final: 1, lab: 'Mean =', q: 'Mean = ' + S + ' ÷ ' + n + ' = ?', ans: [M], hint: 'Divide the total by ' + n + '.', why: en.eq(fr(S, n) + ' = ' + dec(M)), trap: { v: [S], say: 'That is the total. Divide by how many values there are.' } },
          { kind: 'decide', key: 'median-how', type: 'mc', q: 'How do you find the median?', choices: ['Put the values in order, then take the middle one', 'Take the middle value of the list as it is written', 'Average the largest and the smallest'], ans: 0,
            hint: 'The median is the middle of the data, not of the list.', why: 'Order first: ' + sorted(vals).join(', ') + '.' },
          { kind: 'do', type: 'num', final: 1, lab: 'Median =', q: 'In order: ' + sorted(vals).join(', ') + '. The median = ?', ans: [Md], hint: 'With ' + n + ' values, the middle one is number ' + (n + 1) / 2 + '.', why: en.eq('median = ' + Md) + 'The value in position ' + (n + 1) / 2 + ' of ' + n + '.',
            trap: { v: [list[(n - 1) / 2]].filter(function (x) { return x !== Md; }), say: 'That is the middle of the list as written. Put the values in order first.' } }
        ],
        verify: function () { return Math.abs(M * n - S) < 1e-9 && M === Math.round(M) && Md === median2(vals); }
      };
    }
    if (level === 2) {
      var low = R.f() < 0.3, base = low ? R.i(60, 72) : R.i(10, 18), v = [base], j;
      for (j = 0; j < 3; j++) v.push(v[v.length - 1] + R.pick([0, 2, 3, 4]));
      var s4 = sum(v), v5 = v[3] + R.pick([2, 3, 4]); v5 += (5 - (s4 + v5) % 5) % 5; v.push(v5);
      var S5 = sum(v), m5 = S5 / 5, md5 = median(v);
      var o = low ? 2 + R.i(0, 2) * 6 : 70 + R.i(0, 4) * 6; o += (6 - (S5 + o) % 6) % 6;
      var all = v.concat([o]), S6 = S5 + o, m6 = S6 / 6, s6 = sorted(all), md6 = (s6[2] + s6[3]) / 2, ax2 = { lo: low ? 0 : 0, hi: 100, step: 10 };
      var dMean = Math.abs(m6 - m5), dMed = Math.abs(md6 - md5);
      return {
        q: 'The values ' + v.join(', ') + ' have an outlier, <b>' + o + '</b>, added to them. Find the new mean and the new median. Which changes more: the mean or the median?',
        fig: { manip: { vals: all, lo: ax2.lo, hi: ax2.hi, step: 10, noRead: true } },
        steps: [
          { kind: 'do', type: 'num', q: 'First, before the outlier: mean of the 5 values = ' + S5 + ' ÷ 5 = ?', ans: [m5], hint: 'Total ÷ 5.', why: en.eq(fr(S5, 5) + ' = ' + dec(m5)) },
          { kind: 'do', type: 'num', q: 'And the median of the 5 values = ?', ans: [md5], hint: 'They are already in order: the middle one.', why: en.eq('median = ' + md5) },
          { kind: 'decide', key: 'outlier-mean', type: 'mc', q: o + ' joins the data. What happens in the mean calculation?', choices: ['The total goes up by ' + o + ' and you divide by 6', 'The total goes up by ' + o + ' and you still divide by 5', 'Nothing: an outlier is left out of the mean'], ans: 0,
            hint: 'Count the values now.', why: 'Every value counts in the mean: new total ÷ 6 values.' },
          { kind: 'do', type: 'num', final: 1, lab: 'New mean =', q: 'New mean = (' + S5 + ' + ' + o + ') ÷ 6 = ?', ans: [m6], hint: 'Add first, then divide by 6.', why: en.eq(fr(S5 + ' + ' + o, 6) + ' = ' + fr(S6, 6)) + en.eq(fr(S6, 6) + ' = ' + dec(m6)), trap: { v: [S6 / 5], say: 'There are 6 values now: divide by 6.' } },
          { kind: 'decide', key: 'median-even', type: 'mc', q: 'Now there are 6 values. Where is the median?', choices: ['Halfway between the 3rd and 4th values in order', 'The 3rd value in order', 'Halfway between the smallest and the largest'], ans: 0,
            hint: 'An even number of values has two middles.', why: 'With 6 values, the median is the mean of the two middle values (3rd and 4th).' },
          { kind: 'do', type: 'num', final: 1, lab: 'New median =', q: 'In order: ' + s6.join(', ') + '. New median = (' + s6[2] + ' + ' + s6[3] + ') ÷ 2 = ?', ans: [md6], hint: 'Average the two middle values.', why: en.eq(fr(s6[2] + ' + ' + s6[3], 2) + ' = ' + dec(md6)),
            trap: { v: [s6[2], s6[3]].filter(function (x) { return x !== md6; }), say: 'Six values have two middles: average the 3rd and the 4th.' } },
          { kind: 'do', type: 'mc', final: 1, q: 'Which changed more?', choices: ['The mean', 'The median', 'They changed by the same amount'], ans: 0, hint: 'Compare each one before and after.',
            why: 'The mean moved from ' + dec(m5) + ' to ' + dec(m6) + ' (' + dec(dMean) + '); the median from ' + md5 + ' to ' + dec(md6) + ' (only ' + dec(dMed) + '). The mean is pulled by an outlier; the median resists it.' }
        ],
        verify: function () { return Math.abs(mean(all) - m6) < 1e-9 && median2(all) === md6 && md5 === median2(v) && dMean > dMed && S6 % 6 === 0 && S5 % 5 === 0; }
      };
    }
    // level 3: shape and the better measure of centre
    var shape = R.pick(['right', 'left', 'sym']), d3 = [], t3 = 0, mm, mdd;
    do {
      d3 = []; t3++;
      if (shape === 'sym') {
        var c = R.i(8, 20), offs = [R.i(0, 1), R.i(1, 2), R.i(2, 3), R.i(3, 5), R.i(5, 7)];
        offs.forEach(function (o2) { d3.push(c - o2, c + o2); });
      } else {
        var b0 = R.i(3, 12);
        [0, 1, 1, 2, 2, 2, 3, 4].forEach(function (o2) { d3.push(b0 + o2 + R.pick([0, 0, 1])); });
        d3.push(b0 + R.i(8, 11), b0 + R.i(13, 17));
        if (shape === 'left') { var top = b0 + 22; d3 = d3.map(function (x) { return top - x; }); }
      }
      mm = mean(d3); mdd = median(d3);
    } while (t3 < 50 && (shape === 'right' ? mm - mdd < 1 : shape === 'left' ? mdd - mm < 1 : mm !== mdd));
    var ds = sorted(d3), ax3 = axisFor(d3), S3 = sum(d3);
    var SH = ['Skewed right (the tail stretches to the right)', 'Skewed left (the tail stretches to the left)', 'Symmetric (both sides match)'], si = { right: 0, left: 1, sym: 2 }[shape];
    var BEST = ['The median: the tail pulls the mean away from the typical value', 'The mean: the data are symmetric, so the mean and median agree', 'The range: it shows where the data are'], bi = shape === 'sym' ? 1 : 0;
    return {
      q: 'The dot plot shows 10 values: ' + ds.join(', ') + '. Describe its shape, find the mean and the median, and choose the better measure of centre.',
      fig: { manip: { vals: d3, lo: ax3.lo, hi: ax3.hi, step: ax3.step, noRead: true } },
      steps: [
        { kind: 'decide', key: 'shape-look', type: 'mc', q: 'How do you tell the shape of a distribution?', choices: ['Look for the long tail: the side it stretches toward names the skew', 'Look for the tallest stack: the side it is on names the skew', 'Count the dots on each side of the middle number on the axis'], ans: 0,
          hint: 'Skew is named after the tail, not the peak.', why: 'A distribution is skewed toward its long tail. If both sides match, it is symmetric.' },
        { kind: 'do', type: 'mc', final: 1, q: 'What is the shape?', choices: SH, ans: si, hint: 'Where are the few far-out values?', why: SH[si] + '.' },
        { kind: 'do', type: 'num', final: 1, lab: 'Mean =', q: 'The values add to ' + S3 + '. Mean = ' + S3 + ' ÷ 10 = ?', ans: [mm], hint: 'Total ÷ 10.', why: en.eq(fr(S3, 10) + ' = ' + dec(mm)), trap: { v: [S3], say: 'Divide the total by 10.' } },
        { kind: 'do', type: 'num', final: 1, lab: 'Median =', q: 'Median = (5th value + 6th value) ÷ 2 = (' + ds[4] + ' + ' + ds[5] + ') ÷ 2 = ?', ans: [mdd], hint: 'Average the two middle values.', why: en.eq(fr(ds[4] + ' + ' + ds[5], 2) + ' = ' + dec(mdd)) },
        { kind: 'decide', key: 'mean-vs-median', type: 'mc', q: 'What does a long tail do to the mean and the median?', choices: ['It pulls the mean toward the tail; the median barely moves', 'It pulls the median toward the tail; the mean barely moves', 'Nothing: the mean and median always match'], ans: 0,
          hint: 'Which one uses the size of every value?', why: shape === 'right' ? 'Skewed right: the tail pulls the mean up, so mean (' + dec(mm) + ') > median (' + dec(mdd) + ').' : shape === 'left' ? 'Skewed left: the tail pulls the mean down, so mean (' + dec(mm) + ') < median (' + dec(mdd) + ').' : 'Symmetric: no tail pulls either way, so the mean equals the median (' + dec(mm) + ').' },
        { kind: 'do', type: 'mc', final: 1, q: 'Which is the better measure of centre for these data?', choices: BEST, ans: bi, hint: shape === 'sym' ? 'Is there a tail pulling the mean?' : 'Which measure resists the tail?', why: BEST[bi] + '.' }
      ],
      verify: function () { var ok = shape === 'right' ? mm > mdd : shape === 'left' ? mm < mdd : Math.abs(mm - mdd) < 1e-9; return ok && Math.abs(mm * 10 - S3) < 1e-9 && median2(d3) === mdd && d3.length === 10; }
    };
  }

  SK[ID] = {
    id: ID, area: 'SP', name: 'Shape, centre and spread', full: 'Shape, center, spread and outliers',
    manip: manip, gen: gen,
    hook: {
      q: 'Five friends earn $12, $14, $15, $15 and $18 an hour. A sixth friend earns $98 an hour. Which number better describes what a typical friend earns?',
      fig: { manip: { vals: [12, 14, 15, 15, 18, 98], lo: 0, hi: 100, step: 10, noRead: true } },
      choices: ['The mean, about $28.67', 'The median, $15', 'They are the same'], ans: 1,
      after: 'Five of the six earn $18 or less, so $28.67 is not typical. One far-out value, an <b>outlier</b>, dragged the mean up, but the median stayed in the middle of the group. Today: which measures an outlier pulls, and how the <b>shape</b> of data tells you which to use.'
    },
    notes: [
      { text: 'Here are 5 values with their mean ▲ and median ◆. Drag the yellow dot (17) out to <b>60 or beyond</b>, and watch both markers.',
        manip: { vals: [10, 12, 13, 13, 17], lo: 0, hi: 70, step: 10, drag: [4], marks: true },
        blank: { type: 'manip', check: function (s) { return s.vals[4] >= 60; }, ans: '60 or more', fill: function (m) { m.set({ i: 4, v: 61 }); }, no: 'Drag the yellow dot to the right (or use the arrow keys, with Shift for 5) until it is at 60 or more.' },
        keep: 'An <b>outlier</b> is a value far away from the rest of the data.' },
      { text: 'Which marker moved a long way as you dragged the outlier?',
        blank: { type: 'choose', choices: ['The mean moved; the median stayed put', 'The median moved; the mean stayed put', 'They moved together'], ans: 0, no: 'Drag it again and watch: the ▲ mean slides right, the ◆ median stays at 13.' },
        keep: 'The <b>mean</b> is pulled by outliers. The <b>median</b> resists them.' },
      { text: 'Work it out for 10, 12, 13, 13, 17: the mean shares out the total, the median is the middle value in order.',
        blank: { type: 'type', text: 'Mean = 65 ÷ 5 = {{0}}, median = {{1}}', ans: [13, 13], no: 'Mean: 65 ÷ 5. Median: the 3rd of the 5 ordered values.' },
        keep: 'Mean = total ÷ count = {{0}}. Median = middle value in order = {{1}}.' },
      { text: 'Now add a sixth value, 61. The total becomes 126, and with 6 values the median is the average of the 3rd and 4th.',
        blank: { type: 'type', text: 'New mean = 126 ÷ 6 = {{0}}, new median = (13 + 13) ÷ 2 = {{1}}', ans: [21, 13], no: '126 ÷ 6, and the two middle values are both 13.' },
        keep: 'With the outlier: mean 13 → {{0}}, median 13 → {{1}}. The mean jumped; the median did not.' },
      { text: 'Kai says, "An outlier doesn\'t change the spread." Press <b>▭ Show box plot</b> and decide.',
        manip: { vals: [10, 12, 13, 13, 17, 61], lo: 0, hi: 70, step: 10, boxBtn: true },
        blank: { type: 'choose', choices: ['True', 'False: the range jumps from 7 to 51, though the IQR barely changes (4 to 5)'], ans: 1, no: 'Look at the readout: range = largest − smallest, and 61 − 10 is huge.' },
        keep: 'Trap: an outlier stretches the <b>range</b> a lot. The <b>IQR</b> (middle half) resists it.' },
      { text: 'Shape: this data piles up on the left with a long tail stretching right.',
        manip: { vals: [2, 3, 3, 3, 4, 4, 5, 6, 9, 14], lo: 0, hi: 16, step: 2, noRead: true },
        blank: { type: 'choose', choices: ['Skewed left: the peak is on the left', 'Skewed right: the tail stretches right', 'Symmetric'], ans: 1, no: 'Skew is named for the tail, not the peak. The tail goes right.' },
        keep: '<b>Skewed right</b>: long tail to the right. <b>Symmetric</b>: both sides match.' },
      { text: 'In that right-skewed data, the mean is 5.3 and the median is 4. In data skewed right, the mean is …',
        blank: { type: 'choose', choices: ['less than the median', 'greater than the median', 'equal to the median'], ans: 1, no: 'The tail pulls the mean toward it: to the right, so the mean is bigger.' },
        keep: 'Skewed right: mean <b>&gt;</b> median. Skewed left: mean <b>&lt;</b> median. (Not the other way round!)' },
      { text: 'Which is the better measure of centre for skewed data?',
        blank: { type: 'choose', choices: ['The mean, because it uses every value', 'The median, because the tail does not pull it'], ans: 1, no: 'The tail drags the mean away from the typical value; the median stays with the bulk of the data.' },
        keep: 'Skewed or outliers → use the <b>median</b> (and IQR). Symmetric → the <b>mean</b> works well.' },
      { text: '<b>Standard deviation</b> measures how far values typically sit from the mean. Set A is 9, 10, 10, 11; Set B is 2, 6, 14, 18. Both have mean 10.',
        blank: { type: 'choose', choices: ['Set A has the larger standard deviation', 'Set B has the larger standard deviation', 'They are the same, because the means are equal'], ans: 1, no: 'Set B\'s values are much farther from 10 than Set A\'s.' },
        keep: 'Standard deviation: the typical distance from the mean. More spread out → larger.' }
    ],
    example: {
      q: 'The values 12, 14, 15, 15, 19 have an outlier, 99, added. Which changes more, the mean or the median?',
      fig: { manip: { vals: [12, 14, 15, 15, 19, 99], lo: 0, hi: 100, step: 10, noRead: true } },
      steps: [
        { type: 'num', q: 'Mean before: 75 ÷ 5 = ?', ans: [15] },
        { type: 'num', q: 'Median before (the middle of 12, 14, 15, 15, 19) = ?', ans: [15] },
        { type: 'num', q: 'Mean after: (75 + 99) ÷ 6 = ?', ans: [29] },
        { type: 'num', q: 'Median after: (3rd + 4th) ÷ 2 = (15 + 15) ÷ 2 = ?', ans: [15] },
        { type: 'mc', q: 'Which changed more?', choices: ['The mean', 'The median', 'Neither'], ans: 0 }
      ],
      whys: ['', '15 is the 3rd of the 5 ordered values.', '', 'Six values: the median is the average of the two middle ones.', 'The mean jumped from 15 to 29; the median stayed at 15. The outlier pulled the mean.']
    },
    summaryTitle: 'Shape, centre and spread'
  };
  (function () { var eq = function (h) { return window.SFA_ENGINE ? window.SFA_ENGINE.eq(h) : '<div class="eqln">' + h + '</div>'; }, w = SK[ID].example.whys; w[0] = eq(fr(75, 5) + ' = 15'); w[2] = eq(fr('75 + 99', 6) + ' = ' + fr(174, 6)) + eq(fr(174, 6) + ' = 29'); w[3] = eq(fr('15 + 15', 2) + ' = 15') + w[3]; })();
})();
