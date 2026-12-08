/* Skill: Compare two distributions (sp-compare-dist).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a manipulative of two dot plots on the
   same scale (drag the dots; show each mean and its MAD band) and paired box plots, guided practice in decide / do
   steps, then On your own. Group A is always blue and group B orange. Problems never show live statistics.
   Problems are generated fresh each time; every answer is computed and then checked a second, independent way. */
(function () {
  'use strict';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var v = function (s) { return '<i class="mv">' + s + '</i>'; };
  var eq = function (h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; };
  var fr = function (a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; };
  function nm(n) { return String(Math.round(n * 100) / 100); }
  function mean(a) { return a.reduce(function (s, x) { return s + x; }, 0) / a.length; }
  function mad(a) { var m = mean(a); return a.reduce(function (s, x) { return s + Math.abs(x - m); }, 0) / a.length; }
  function sorted(a) { return a.slice().sort(function (p, q) { return p - q; }); }
  function med(s) { var n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; }
  function five(a) { var s = sorted(a), n = s.length, h = Math.floor(n / 2); return [s[0], med(s.slice(0, h)), med(s), med(s.slice(n - h)), s[n - 1]]; }

  function css() {
    if (typeof document === 'undefined' || document.getElementById('sk-sp-compare-dist')) return;
    var s = document.createElement('style'); s.id = 'sk-sp-compare-dist';
    s.textContent = '.cd-a{color:#8DB8FF;font-weight:700}.cd-b{color:#FFB37A;font-weight:700}' +
      '.cd-manip .cd-a{color:#1D4ED8}.cd-manip .cd-b{color:#B4500F}' +
      '.cd-manip{margin:10px 0;max-width:600px;background:var(--paper,#F7F3E3);color:var(--paperink,#1B1A22);border-radius:12px;padding:8px}' +
      '.cd-svg{width:100%;height:auto;display:block;touch-action:none}' +
      '.cd-ax{stroke:#1B1A22;stroke-width:2}.cd-tk{stroke:#1B1A22;stroke-width:1.5}.cd-tl{font:600 15px var(--mono,monospace);fill:#3A3550;text-anchor:middle}' +
      '.cd-name{font:800 16px var(--ui,sans-serif)}.cd-name.a{fill:#1D4ED8}.cd-name.b{fill:#B4500F}' +
      '.cd-dot{stroke:#1B1A22;stroke-width:1.5}.cd-dot.a{fill:#5B8FF0}.cd-dot.b{fill:#F08A3C}' +
      '.cd-dot.dr{cursor:ew-resize}.cd-dot.dr:focus{outline:none;stroke:#C2410C;stroke-width:4}' +
      '.cd-band.a{fill:rgba(59,130,246,.18)}.cd-band.b{fill:rgba(240,138,60,.2)}' +
      '.cd-mean{stroke-width:3}.cd-mean.a{stroke:#1D4ED8}.cd-mean.b{stroke:#B4500F}' +
      '.cd-mt{font:700 15px var(--ui,sans-serif);text-anchor:middle;paint-order:stroke;stroke:#F7F3E3;stroke-width:3px}' +
      '.cd-box{stroke:#1B1A22;stroke-width:2}.cd-box.a{fill:rgba(91,143,240,.35)}.cd-box.b{fill:rgba(240,138,60,.35)}' +
      '.cd-wh{stroke:#1B1A22;stroke-width:2}.cd-md{stroke:#1B1A22;stroke-width:3.5}' +
      '.cd-read{font-size:16px;margin:6px 4px 2px;min-height:1.4em;line-height:1.7}' +
      '.cd-btns{display:flex;flex-wrap:wrap;gap:6px;margin:6px 4px}.cd-btns .btn{color:var(--ink,#fff)}' +
      '.cd-tip{font-size:13px;color:#5A5468;margin:2px 4px}' +
      '.cd-paper{display:inline-block;background:var(--paper,#F7F3E3);color:var(--paperink,#1B1A22);border-radius:10px;padding:6px 12px;margin:6px 0}' +
      '.cd-tab{border-collapse:collapse;font:600 15px var(--ui,sans-serif)}.cd-tab th,.cd-tab td{border:1.5px solid #6B6480;padding:3px 10px;text-align:center}.cd-tab th{background:#EFE7CF}';
    document.head.appendChild(s);
  }

  /* ---------------- the manipulative: two groups on one scale ----------------
     cfg: { mode: 'dots' (a, b: data) or 'box' (boxes: [[min, Q1, median, Q3, max], ...]), names, lo, hi, step (tick labels),
            drag (dots can be dragged), tools (buttons to show means and MAD bands), mean, band (shown from the start),
            still / noRead } */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', still = !!cfg.still, noRead = !!cfg.noRead || still, locked = false, box = cfg.mode === 'box';
    var G = box ? cfg.boxes.map(function (b) { return b.slice(); }) : [(cfg.a || []).slice(), (cfg.b || []).slice()];
    var names = cfg.names || ['A', 'B'], lo = cfg.lo != null ? cfg.lo : 0, hi = cfg.hi != null ? cfg.hi : 20;
    var step = cfg.step || (hi - lo > 40 ? 10 : hi - lo > 20 ? 5 : 2), drag = !!cfg.drag && !still && !box, tools = !!cfg.tools && !still && !box;
    var show = { mean: !!cfg.mean && !still, band: !!cfg.band && !still }, sel = null;
    var W = 600, PL = 92, PR = 24, unit = (W - PL - PR) / (hi - lo), r = Math.max(4.5, Math.min(9, unit * 0.45)), gap = 2 * r + 1;
    function stackMax(a) { var c = {}, m = 1; a.forEach(function (x) { c[x] = (c[x] || 0) + 1; m = Math.max(m, c[x]); }); return m; }
    var rowH = box ? 64 : Math.max(5, Math.max(stackMax(G[0]), stackMax(G[1])) + 1) * gap + 42, H = (box ? 2 * rowH + 44 : 2 * rowH + 10);
    function sv(tag, at, t) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (t != null) e.textContent = t; return e; }
    function PX(x) { return PL + (x - lo) * unit; }
    var svg = sv('svg', { 'class': 'cd-svg', viewBox: '0 0 ' + W + ' ' + H, role: 'img' });
    var read = document.createElement('div'); read.className = 'cd-read'; read.setAttribute('aria-live', 'polite');
    function axis(y) {
      svg.appendChild(sv('line', { 'class': 'cd-ax', x1: PX(lo) - 6, y1: y, x2: PX(hi) + 6, y2: y }));
      for (var t = lo; t <= hi + 1e-9; t++) {
        var major = (t - lo) % step === 0; if (!major && unit < 6) continue;
        svg.appendChild(sv('line', { 'class': 'cd-tk', x1: PX(t), y1: y, x2: PX(t), y2: y + (major ? 7 : 4) }));
        if (major) svg.appendChild(sv('text', { 'class': 'cd-tl', x: PX(t), y: y + 21 }, String(t)));
      }
    }
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var cls = ['a', 'b'];
      if (box) {
        G.forEach(function (b, g) {
          var cy = 20 + g * rowH + rowH / 2 - 8;
          svg.appendChild(sv('text', { 'class': 'cd-name ' + cls[g], x: 10, y: cy + 5 }, names[g]));
          svg.appendChild(sv('line', { 'class': 'cd-wh', x1: PX(b[0]), y1: cy, x2: PX(b[1]), y2: cy })); svg.appendChild(sv('line', { 'class': 'cd-wh', x1: PX(b[3]), y1: cy, x2: PX(b[4]), y2: cy }));
          [b[0], b[4]].forEach(function (x) { svg.appendChild(sv('line', { 'class': 'cd-wh', x1: PX(x), y1: cy - 10, x2: PX(x), y2: cy + 10 })); });
          svg.appendChild(sv('rect', { 'class': 'cd-box ' + cls[g], x: PX(b[1]), y: cy - 18, width: PX(b[3]) - PX(b[1]), height: 36 }));
          svg.appendChild(sv('line', { 'class': 'cd-md', x1: PX(b[2]), y1: cy - 18, x2: PX(b[2]), y2: cy + 18 }));
        });
        axis(20 + 2 * rowH - 6);
        svg.setAttribute('aria-label', 'Box plots on one scale from ' + lo + ' to ' + hi + '. ' + G.map(function (b, g) { return names[g] + ': minimum ' + b[0] + ', lower quartile ' + b[1] + ', median ' + b[2] + ', upper quartile ' + b[3] + ', maximum ' + b[4] + '.'; }).join(' '));
        read.style.display = 'none'; return;
      }
      G.forEach(function (a, g) {
        var base = g * rowH + rowH - 30, m = mean(a), d = mad(a);
        svg.appendChild(sv('text', { 'class': 'cd-name ' + cls[g], x: 10, y: base - 8 }, names[g]));
        if (show.band) svg.appendChild(sv('rect', { 'class': 'cd-band ' + cls[g], x: PX(m - d), y: base - rowH + 40, width: Math.max(0, PX(m + d) - PX(m - d)), height: rowH - 40 }));
        axis(base);
        var count = {};
        a.forEach(function (x, i) {
          count[x] = (count[x] || 0) + 1;
          var c = sv('circle', { 'class': 'cd-dot ' + cls[g] + (drag && !locked ? ' dr' : ''), cx: PX(x), cy: base - r - 2 - (count[x] - 1) * gap, r: r, 'data-g': g, 'data-i': i });
          if (drag && !locked) {
            c.setAttribute('tabindex', '0'); c.setAttribute('role', 'slider'); c.setAttribute('aria-valuenow', x);
            c.setAttribute('aria-label', names[g] + ' dot at ' + x + '. Left and right arrow keys move it.');
            c.addEventListener('keydown', function (e) { var dd = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (!dd) return; e.preventDefault(); moveDot(g, i, G[g][i] + dd);
              setTimeout(function () { var h = svg.querySelector('[data-g="' + g + '"][data-i="' + i + '"]'); if (h) h.focus(); }, 0); });
          }
          svg.appendChild(c);
        });
        if (show.mean) {
          var top = Math.max(18, base - rowH + 38);   // room for the label inside the figure
          svg.appendChild(sv('line', { 'class': 'cd-mean ' + cls[g], x1: PX(m), y1: top + 6, x2: PX(m), y2: base }));
          svg.appendChild(sv('text', { 'class': 'cd-mt cd-name ' + cls[g], x: PX(m), y: top }, 'mean ' + nm(m)));
        }
      });
      svg.setAttribute('aria-label', 'Two dot plots on one scale from ' + lo + ' to ' + hi + '. ' + G.map(function (a, g) { return names[g] + ': ' + sorted(a).join(', ') + '.'; }).join(' '));
      if (noRead) { read.style.display = 'none'; return; }
      var mA = mean(G[0]), mB = mean(G[1]), dA = mad(G[0]), dB = mad(G[1]);
      read.innerHTML = '<span class="cd-a">' + names[0] + '</span>: mean <b>' + nm(mA) + '</b>' + (show.band ? ', MAD <b>' + nm(dA) + '</b>' : '') +
        ' · <span class="cd-b">' + names[1] + '</span>: mean <b>' + nm(mB) + '</b>' + (show.band ? ', MAD <b>' + nm(dB) + '</b>' : '') +
        ' · the means are <b>' + nm(Math.abs(mA - mB)) + '</b> apart';
    }
    function moveDot(g, i, x) { if (locked) return; G[g][i] = Math.max(lo, Math.min(hi, Math.round(x))); draw(); }
    function at(e) { var rc = svg.getBoundingClientRect(); return { x: ((e.clientX - rc.left) * (W / rc.width) - PL) / unit + lo, y: (e.clientY - rc.top) * (H / rc.height) }; }
    if (drag) {
      svg.addEventListener('pointerdown', function (e) {
        if (locked) return; var p = at(e), g = p.y < rowH ? 0 : 1, best = -1, bd = 1e9;
        G[g].forEach(function (x, i) { var d = Math.abs(x - p.x); if (d < bd) { bd = d; best = i; } });
        if (best < 0 || bd > 2.5) return; sel = [g, best]; try { svg.setPointerCapture(e.pointerId); } catch (er) { } e.preventDefault();
      });
      svg.addEventListener('pointermove', function (e) { if (sel) moveDot(sel[0], sel[1], at(e).x); });
      svg.addEventListener('pointerup', function () { sel = null; });
    }
    var node = document.createElement('div'); node.className = 'cd-manip'; node.appendChild(svg); node.appendChild(read);
    var bs = [];
    if (tools) {
      var row = document.createElement('div'); row.className = 'cd-btns';
      [['mean', '▲ Show the means'], ['band', '↔ Show MAD bands']].forEach(function (t) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.setAttribute('aria-pressed', show[t[0]] ? 'true' : 'false'); b.textContent = t[1];
        b.onclick = function () { if (locked) return; show[t[0]] = !show[t[0]]; b.setAttribute('aria-pressed', show[t[0]] ? 'true' : 'false'); b.textContent = (show[t[0]] ? 'Hide' : 'Show') + t[1].slice(t[1].indexOf(' ', 3)); draw(); };
        row.appendChild(b); bs.push(b);
      });
      node.appendChild(row);
    }
    if (drag) { var tp = document.createElement('div'); tp.className = 'cd-tip'; tp.textContent = 'Drag a dot sideways (or tab to it and use the arrow keys).'; node.appendChild(tp); }
    draw();
    return { node: node, get: function () { return box ? {} : { a: G[0].slice(), b: G[1].slice(), meanA: mean(G[0]), meanB: mean(G[1]), madA: mad(G[0]), madB: mad(G[1]) }; },
      set: function (o) { if (locked) return; if (o.a) G[0] = o.a.slice(); if (o.b) G[1] = o.b.slice(); if (o.band != null) show.band = o.band; if (o.mean != null) show.mean = o.mean; draw(); },
      lock: function () { locked = true; bs.forEach(function (b) { b.disabled = true; }); draw(); } };
  }

  /* ---------------- the problems ---------------- */
  // offsets from the mean (they add to 0), each set with a mean absolute deviation of 1; scaled to give any MAD
  var MAD1 = [[-2, -1, 0, 0, 1, 2], [-1, -1, -1, 1, 1, 1], [-3, 0, 0, 0, 0, 3], [-2, -1, 0, 0, 0, 3], [-3, 0, 0, 1, 1, 1], [-1, -1, -1, 0, 0, 3]];
  function shuffle(R, arr) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R.f() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function mc(R, opts, extra) {
    var idx = shuffle(R, opts.map(function (_, i) { return i; })), o = { type: 'mc', choices: idx.map(function (k) { return opts[k][0]; }), ans: idx.indexOf(0), trap: [] };
    idx.forEach(function (k, i) { if (opts[k][1]) o.trap.push({ choice: i, say: opts[k][1] }); });
    for (var key in extra) o[key] = extra[key];
    return o;
  }
  function data(R, m, d) { var s = R.pick(MAD1); return shuffle(R, s.map(function (o) { return m + o * d; })); }
  function range(vals, pad, st) { var mn = Math.min.apply(null, vals) - pad, mx = Math.max.apply(null, vals) + pad; return { lo: Math.floor(mn / st) * st, hi: Math.ceil(mx / st) * st }; }
  var CTX = [['Class A', 'Class B', 'test scores'], ['Team A', 'Team B', 'points per game'], ['Plot A', 'Plot B', 'plant heights (cm)'], ['Store A', 'Store B', 'daily sales']];

  function gen(level, R) {
    var c = R.pick(CTX);
    if (level === 1) {
      var mA, mB, n = 0; do { mA = R.i(6, 15); mB = R.i(6, 15); n++; } while (n < 50 && (Math.abs(mA - mB) < 2 || Math.abs(mA - mB) > 7));
      var dA = R.pick([1, 2]), dB = R.pick([1, 2]), A = data(R, mA, dA), B = data(R, mB, dB), rg = range(A.concat(B), 1, 2), hiB = mB > mA;
      return {
        q: 'The dot plots show the ' + c[2] + ' for ' + c[0] + ' and ' + c[1] + '.<br>' + c[0] + ': ' + A.join(', ') + '<br>' + c[1] + ': ' + B.join(', ') + '<br>Compare their centers: find each mean and how far apart they are.',
        fig: { manip: { mode: 'dots', a: A, b: B, names: [c[0], c[1]], lo: rg.lo, hi: rg.hi, step: 2, noRead: true } },
        steps: [
          mc(R, [['The mean of each group', null], ['The range of each group', 'The range measures spread, not center.'], ['The highest value in each group', 'One value does not tell you the typical value.']],
            { kind: 'decide', key: 'cd-center', q: 'To compare the centers, what do you find?', hint: 'The center is the typical value of a group.', why: 'The mean (or median) measures center: the typical value.' }),
          { kind: 'do', type: 'num', lab: c[0] + ' mean =', q: 'Mean of ' + c[0] + ': (sum of the 6 values) ÷ 6 = ?', ans: [mA], hint: 'Add all six values, then divide by 6.',
            why: eq('mean = ' + fr(A.join(' + '), '6')) + eq('mean = ' + fr(mA * 6, 6)) + eq('mean = ' + mA), trap: { v: [mA * 6], say: 'That is the sum. Divide it by 6.' } },
          { kind: 'do', type: 'num', lab: c[1] + ' mean =', q: 'Mean of ' + c[1] + ': (sum of the 6 values) ÷ 6 = ?', ans: [mB], hint: 'Add all six values, then divide by 6.',
            why: eq('mean = ' + fr(B.join(' + '), '6')) + eq('mean = ' + fr(mB * 6, 6)) + eq('mean = ' + mB), trap: { v: [mB * 6], say: 'That is the sum. Divide it by 6.' } },
          { kind: 'do', type: 'num', final: 1, lab: 'difference of means =', q: 'How far apart are the means?', ans: [Math.abs(mA - mB)], hint: 'Subtract the smaller mean from the larger.',
            why: eq(Math.max(mA, mB) + ' − ' + Math.min(mA, mB) + ' = ' + Math.abs(mA - mB)) },
          mc(R, [[(hiB ? c[1] : c[0]) + ': its mean is higher', null], [(hiB ? c[0] : c[1]) + ': its mean is higher', 'Check the two means again: which is bigger?'], ['Whichever has the biggest single value', 'One value is not the center. Compare the means.']],
            { kind: 'do', final: 1, q: 'Which group has the higher typical value?', hint: 'Compare the two means.', why: Math.max(mA, mB) + ' > ' + Math.min(mA, mB) + ', so ' + (hiB ? c[1] : c[0]) + ' is typically higher.' })
        ],
        verify: function () { return Math.abs(mean(A) - mA) < 1e-9 && Math.abs(mean(B) - mB) < 1e-9 && Math.abs(mad(A) - dA) < 1e-9; }
      };
    }
    if (level === 2) {
      var d, ratio, ma, diff, m2 = 0;
      do { d = R.pick([2, 3, 4, 5, 6]); ratio = R.pick([0.5, 1, 1.5, 2, 2.5, 3, 4]); diff = ratio * d; ma = R.i(55, 82 - diff); m2++; } while (m2 < 80 && (!Number.isInteger(diff) || ma + diff + 3 * d > 100));
      var mb = ma + diff, A2 = data(R, ma, d), B2 = data(R, mb, d), rg2 = range(A2.concat(B2), 2, 5), big = ratio >= 2;
      var allAbove = Math.min.apply(null, B2) > Math.max.apply(null, A2);
      var opts = [[big ? 'A real difference: the gap is large compared with the spread, so there is little overlap' : 'A lot of overlap: the gap is small compared with the spread', null],
        [big ? 'A lot of overlap: the gap is small compared with the spread' : 'A real difference: the gap is large compared with the spread', 'Use the rule: 2 or more MADs apart is a real difference; less than 2 means a lot of overlap.'],
        [c[1] + ' is less spread out because its mean is higher', 'Center and spread are different: both groups have the same MAD.']];
      if (!allAbove) opts.push(['Every value in ' + c[1] + ' is higher than every value in ' + c[0], 'Look at the dot plots: the groups overlap. A higher mean does not make every value higher.']);
      return {
        q: c[0] + ' and ' + c[1] + ': ' + c[2] + '. ' + c[0] + ' has a mean of ' + ma + ' and ' + c[1] + ' a mean of ' + mb + '. Both have a MAD of ' + d + '. How many MADs apart are the means, and what does that tell you?',
        fig: { manip: { mode: 'dots', a: A2, b: B2, names: [c[0], c[1]], lo: rg2.lo, hi: rg2.hi, step: 5, noRead: true } },
        steps: [
          mc(R, [['Find the difference of the means, then divide it by the MAD', null], ['Divide the larger mean by the MAD', 'That measures one mean, not the gap between them.'], ['Compare the ranges of the two groups', 'The range is one far value to another; it ignores where most of the data is.']],
            { kind: 'decide', key: 'cd-mads', q: 'How do you find how many MADs apart the means are?', hint: 'First find the gap, then measure it in MADs.', why: eq('MADs apart = ' + fr('difference of means', 'MAD')) }),
          { kind: 'do', type: 'num', lab: 'difference =', q: 'Difference of the means: ' + mb + ' − ' + ma + ' = ?', ans: [diff], hint: 'Larger mean minus smaller mean.', why: eq(mb + ' − ' + ma + ' = ' + diff) },
          { kind: 'do', type: 'num', final: 1, lab: 'MADs apart =', q: 'In MADs: ' + diff + ' ÷ ' + d + ' = ?', ans: [ratio], hint: 'How many lots of ' + d + ' fit in ' + diff + '?',
            why: eq(fr(diff, d) + ' = ' + nm(ratio)) + 'The means are ' + nm(ratio) + ' MAD' + (ratio === 1 ? '' : 's') + ' apart.', trap: { v: [d / diff, mb / d], say: 'Divide the difference of the means by the MAD.' } },
          mc(R, opts, { kind: 'do', final: 1, q: 'What does that tell you?', hint: 'Rule of thumb: 2 or more MADs apart is a real difference.',
            why: nm(ratio) + (big ? ' ≥ 2: the gap is big compared with how spread out each group is.' : ' < 2: the gap is small compared with the spread, so the groups overlap a lot.') })
        ],
        verify: function () { return Math.abs((mean(B2) - mean(A2)) / mad(A2) - ratio) < 1e-9 && Math.abs(mad(B2) - d) < 1e-9; }
      };
    }
    // level 3: box plots; the more consistent group has the smaller IQR but the larger range (one far value)
    var iA, iB, q1A, q1B, bA, bB, k3 = 0;
    do {
      iA = R.i(4, 12); iB = R.i(4, 12); q1A = R.i(18, 34); q1B = R.i(18, 34); k3++;
    } while (k3 < 100 && Math.abs(iA - iB) < 3);
    var cons = iA < iB ? 0 : 1, iS = Math.min(iA, iB), iL = Math.max(iA, iB);
    var smallQ1 = cons === 0 ? q1A : q1B, largeQ1 = cons === 0 ? q1B : q1A;
    var bS = [smallQ1 - R.i(10, 14), smallQ1, smallQ1 + R.i(1, iS - 1), smallQ1 + iS, smallQ1 + iS + R.i(12, 18)];
    var bL = [largeQ1 - R.i(2, 4), largeQ1, largeQ1 + R.i(1, iL - 1), largeQ1 + iL, largeQ1 + iL + R.i(2, 4)];
    if ((bS[4] - bS[0]) <= (bL[4] - bL[0])) bS[4] += (bL[4] - bL[0]) - (bS[4] - bS[0]) + 2;
    bA = cons === 0 ? bS : bL; bB = cons === 0 ? bL : bS;
    var IA = bA[3] - bA[1], IB = bB[3] - bB[1], all3 = bA.concat(bB), rg3 = range(all3, 2, 5);
    var tab = '<div class="cd-paper"><table class="cd-tab"><tr><th></th><th>min</th><th>Q<sub>1</sub></th><th>median</th><th>Q<sub>3</sub></th><th>max</th></tr>' +
      [[c[0], bA], [c[1], bB]].map(function (r) { return '<tr><th>' + r[0] + '</th>' + r[1].map(function (x) { return '<td>' + x + '</td>'; }).join('') + '</tr>'; }).join('') + '</table></div>';
    return {
      q: 'The box plots show the ' + c[2] + ' for ' + c[0] + ' and ' + c[1] + '. Which group is more consistent?' + tab,
      fig: { manip: { mode: 'box', boxes: [bA, bB], names: [c[0], c[1]], lo: rg3.lo, hi: rg3.hi, step: 5 } },
      steps: [
        mc(R, [['The IQR: the width of the box, Q<sub>3</sub> − Q<sub>1</sub>', null], ['The range only: max − min', 'The range depends on the two most extreme values. One far value can stretch it.'], ['The median: the line in the box', 'The median measures center, not consistency.']],
          { kind: 'decide', key: 'cd-iqr', q: 'What measures how consistent (how spread out) the middle of a group is?', hint: 'Consistent means the values bunch together. Which part of the plot holds the middle half?',
            why: 'The IQR is the spread of the middle half of the data. A smaller IQR means more consistent.' }),
        { kind: 'do', type: 'num', final: 1, lab: c[0] + ' IQR =', q: 'IQR of ' + c[0] + ': ' + bA[3] + ' − ' + bA[1] + ' = ?', ans: [IA], hint: 'Q<sub>3</sub> minus Q<sub>1</sub>.', why: eq(bA[3] + ' − ' + bA[1] + ' = ' + IA), trap: { v: [bA[4] - bA[0]], say: 'That is the range (max − min). The IQR is Q<sub>3</sub> − Q<sub>1</sub>.' } },
        { kind: 'do', type: 'num', final: 1, lab: c[1] + ' IQR =', q: 'IQR of ' + c[1] + ': ' + bB[3] + ' − ' + bB[1] + ' = ?', ans: [IB], hint: 'Q<sub>3</sub> minus Q<sub>1</sub>.', why: eq(bB[3] + ' − ' + bB[1] + ' = ' + IB), trap: { v: [bB[4] - bB[0]], say: 'That is the range (max − min). The IQR is Q<sub>3</sub> − Q<sub>1</sub>.' } },
        mc(R, [[c[cons] + ': its middle half is packed more closely (smaller IQR)', null], [c[1 - cons] + ': its range is smaller', 'The range is stretched by one far value. Compare the IQRs for the middle half.'],
          bA[2] !== bB[2] && (bA[2] > bB[2] ? 0 : 1) !== cons ? [c[bA[2] > bB[2] ? 0 : 1] + ': its median is higher', 'A higher median is a higher center, not more consistency.'] : ['Neither: they are equally consistent', 'The IQRs are different. The smaller one is more consistent.']],
          { kind: 'do', final: 1, q: 'Which group is more consistent?', hint: 'Smaller IQR = more consistent.', why: Math.min(IA, IB) + ' < ' + Math.max(IA, IB) + ', so ' + c[cons] + ' is more consistent, even though its range is bigger: one far value stretches the range.' })
      ],
      verify: function () { return (IA < IB) === (cons === 0) && (bA[4] - bA[0] > bB[4] - bB[0]) === (cons === 0) && bA.every(function (x, i) { return i === 0 || x >= bA[i - 1]; }) && bB.every(function (x, i) { return i === 0 || x >= bB[i - 1]; }); }
    };
  }

  var NA = [2, 4, 6, 6, 8, 10];
  SK['sp-compare-dist'] = {
    id: 'sp-compare-dist', area: 'SP', name: 'Compare two distributions', full: 'Compare two distributions: centers, spreads and overlap',
    manip: manip, gen: gen,
    hook: {
      q: 'Two classes took the same quiz. Did Class B do better?',
      fig: { manip: { mode: 'dots', a: [3, 4, 5, 6, 6, 7, 8, 9], b: [4, 5, 6, 7, 7, 8, 9, 10], names: ['Class A', 'Class B'], lo: 0, hi: 12, step: 2, noRead: true } },
      choices: ['Yes, clearly: every B score beats every A score', 'A little: B is typically 1 point higher, but the groups overlap a lot', 'No: they are the same'], ans: 1,
      after: 'B’s mean is 7 and A’s is 6, but most scores overlap. To say how big a difference is, compare the gap between the <b>centers</b> with the <b>spread</b> of each group.'
    },
    notes: [
      { text: 'Two dot plots on the same scale let you compare groups. Press <b>Show the means</b>, then drag one of B’s dots until the two means are equal.',
        manip: { mode: 'dots', a: [4, 5, 6, 6, 7, 8], b: [5, 6, 7, 7, 8, 9], names: ['A', 'B'], lo: 0, hi: 12, step: 2, drag: true, tools: true },
        blank: { type: 'manip', check: function (s) { return Math.abs(s.meanA - s.meanB) < 1e-9; }, ans: 'means equal', fill: function (m) { m.set({ b: [5, 6, 7, 7, 8, 3], mean: true }); }, no: 'B’s mean is 1 too high: its six dots need 6 less in total. Move one dot 6 to the left (or several dots a little).' },
        keep: 'Dot plots on the same scale show both groups at once.' },
      { text: 'The <b>center</b> is the typical value. Find the mean of 2, 4, 6, 6, 8, 10.', blank: { type: 'type', text: 'mean = 36 ÷ 6 = {{0}}', ans: [6], no: 'Add them (36) and divide by how many there are (6).' },
        keep: 'Center: the mean is the sum ÷ the number of values. 2, 4, 6, 6, 8, 10 has mean {{0}}.' },
      { text: 'The <b>spread</b> tells you how consistent a group is. The MAD is the mean distance from the mean: here the distances are 4, 2, 0, 0, 2, 4. Press <b>Show MAD bands</b>.',
        manip: { mode: 'dots', a: NA, b: [5, 6, 6, 7, 7, 8], names: ['A', 'B'], lo: 0, hi: 12, step: 2, tools: true, mean: true },
        blank: { type: 'type', text: 'A’s MAD = 12 ÷ 6 = {{0}}', ans: [2], no: '4 + 2 + 0 + 0 + 2 + 4 = 12, and 12 ÷ 6 = 2.' },
        keep: 'Spread: the MAD is the mean distance from the mean. Smaller MAD = more consistent. A’s MAD is {{0}}.' },
      { text: 'To judge how far apart two groups are, measure the gap between the means in MADs. Which is the measure?',
        blank: { type: 'choose', choices: [fr('difference of the means', 'MAD'), fr('MAD', 'difference of the means'), 'mean A × mean B'], ans: 0, no: 'You want how many MADs fit in the gap: gap ÷ MAD.' },
        keep: '<div class="eqbox">MADs apart = ' + fr('difference of means', 'MAD') + '</div>' },
      { text: 'Class A: mean 78. Class B: mean 84. Both have a MAD of 6.',
        blank: { type: 'type', text: '84 − 78 = 6, and 6 ÷ 6 = {{0}} MAD apart', ans: [1], no: 'The gap is 6 and one MAD is 6, so the gap is 1 MAD.' },
        keep: 'Means 78 and 84, MAD 6: ' + fr('84 − 78', '6') + ' = {{0}} MAD apart.' },
      { text: 'Rule of thumb: 2 or more MADs apart is a real difference; less than 2 means the groups overlap a lot. The classes above are 1 MAD apart, so:',
        blank: { type: 'choose', choices: ['The groups overlap a lot', 'Every score in B is higher than every score in A', 'B is a lot better'], ans: 0, no: '1 is less than 2: many A scores are higher than many B scores.' },
        keep: '2 or more MADs apart: a real difference. Less than 2: lots of overlap. Trap: ignoring the overlap.' },
      { text: 'True or false: Class B has the higher mean, so its scores must be less spread out.',
        blank: { type: 'choose', choices: ['True', 'False: center and spread are different measures'], ans: 1, no: 'A group can be high and spread out, or low and tight. The mean says nothing about the MAD.' },
        keep: 'Trap: a higher mean does not mean less spread.' },
      { text: 'On box plots, the middle half is the box; its width is the IQR = Q<sub>3</sub> − Q<sub>1</sub>. C has IQR 6 and range 30; D has IQR 12 and range 18. Which is more consistent?',
        manip: { mode: 'box', boxes: [[4, 14, 16, 20, 34], [10, 12, 18, 24, 28]], names: ['C', 'D'], lo: 0, hi: 40, step: 5 },
        blank: { type: 'choose', choices: ['C: its middle half is tighter (one far value stretches its range)', 'D: its range is smaller'], ans: 0, no: 'The range uses only the two most extreme values. The IQR shows where the middle half sits.' },
        keep: 'Box plots: compare IQRs (Q<sub>3</sub> − Q<sub>1</sub>) for consistency. Trap: comparing ranges only.' }
    ],
    example: {
      q: 'Team A’s mean is 70 points and Team B’s is 79. Both have a MAD of 3. How many MADs apart are the means, and what does it tell you?',
      fig: { manip: { mode: 'dots', a: [67, 69, 70, 70, 71, 73], b: [76, 78, 79, 79, 80, 82], names: ['Team A', 'Team B'], lo: 60, hi: 90, step: 5, noRead: true } },
      steps: [
        { type: 'mc', q: 'What do you do first?', choices: ['Find the difference of the means', 'Compare the ranges', 'Divide 79 by 3'], ans: 0 },
        { type: 'num', q: 'Difference: 79 − 70 = ?', ans: [9] },
        { type: 'num', q: 'In MADs: 9 ÷ 3 = ?', ans: [3] },
        { type: 'mc', q: 'What does that tell you?', choices: ['A real difference: 3 MADs is a big gap', 'Lots of overlap'], ans: 0 },
        { type: 'mc', q: 'Is Team B less spread out than Team A?', choices: ['No: both MADs are 3', 'Yes: its mean is higher'], ans: 0 }
      ],
      whys: [eq('MADs apart = ' + fr('difference of means', 'MAD')), eq('79 − 70 = 9'), eq(fr('9', '3') + ' = 3') + 'The means are 3 MADs apart.', '3 ≥ 2: the gap is big compared with the spread, so there is little overlap.', 'Same MAD, same spread. A higher center says nothing about spread.']
    },
    summaryTitle: 'Comparing distributions'
  };
})();
