/* Skill: Approximate and compare irrational numbers (ns-approx).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a zooming number line (drag a marker,
   see its square, squeeze √n between whole numbers and then between tenths), guided practice in decide / do steps,
   then On your own. Problems are generated fresh each time; every answer is computed with whole-number arithmetic
   (comparing squares) and then checked a second, independent way with Math.sqrt. */
(function () {
  'use strict';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var eq = function (h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; };
  var rt = function (n) { return '√<span style="text-decoration:overline">' + n + '</span>'; };
  var SQ = '<sup>2</sup>';
  function r2(x) { return Math.round(x * 10000) / 10000; }
  function t1(x) { return (Math.round(x * 10) / 10).toFixed(1); }   // 7.1, 5.0
  function isSq(n) { var r = Math.round(Math.sqrt(n)); return r * r === n; }
  function floorRoot(n) { var a = 0; while ((a + 1) * (a + 1) <= n) a++; return a; }

  function css() {
    if (typeof document === 'undefined' || document.getElementById('sk-ns-approx')) return;
    var s = document.createElement('style'); s.id = 'sk-ns-approx';
    s.textContent = '.ax-manip{margin:10px 0;max-width:620px;background:var(--paper,#F7F3E3);color:var(--paperink,#1B1A22);border-radius:12px;padding:8px}' +
      '.ax-svg{width:100%;height:auto;display:block;touch-action:none}' +
      '.ax-ax{stroke:#1B1A22;stroke-width:2.5}.ax-tk{stroke:#1B1A22;stroke-width:2}.ax-mt{stroke:#6B6480;stroke-width:1.2}' +
      '.ax-tl{font:700 14px var(--mono,monospace);fill:#1B1A22;text-anchor:middle}.ax-ml{font:600 11px var(--mono,monospace);fill:#5A5468;text-anchor:middle}' +
      '.ax-sq{font:600 12px var(--ui,sans-serif);fill:#7A3FC0;text-anchor:middle}' +
      '.ax-band{fill:rgba(122,63,192,.14);stroke:#7A3FC0;stroke-width:1.5;stroke-dasharray:5 4}' +
      '.ax-mk{fill:#FFC94A;stroke:#1B1A22;stroke-width:2.5;cursor:ew-resize}.ax-mk:focus{outline:none;stroke:#C2410C;stroke-width:4}' +
      '.ax-mkl{font:700 13px var(--ui,sans-serif);fill:#1B1A22;text-anchor:middle;paint-order:stroke;stroke:#F7F3E3;stroke-width:4px}' +
      '.ax-pt{fill:#1B1A22}.ax-ptl{font:800 15px var(--ui,sans-serif);fill:#1B1A22;text-anchor:middle}' +
      '.ax-read{font-size:16px;margin:6px 4px 2px;min-height:1.4em;line-height:1.7}' +
      '.ax-btns{display:flex;flex-wrap:wrap;gap:6px;margin:6px 4px}.ax-btns .btn{color:var(--ink,#fff)}' +
      '.ax-tip{font-size:13px;color:#5A5468;margin:2px 4px}';
    document.head.appendChild(s);
  }

  /* ---------------- the manipulative: a number line that zooms ----------------
     cfg: { n (the number under the root: the readout compares squares with it), lo, hi (whole-number view),
            zoom (a whole number a: show a to a + 1 in tenths), g (marker), drag (move the marker), squares (write k² above
            the ticks), zoomBtn, tenths (minor ticks in the whole view), pts: [{ x, lab }], still / noRead } */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', still = !!cfg.still, noRead = !!cfg.noRead || still, locked = false;
    var n = cfg.n, LO = cfg.lo != null ? cfg.lo : 0, HI = cfg.hi != null ? cfg.hi : 10;
    var st = { zoom: cfg.zoom != null ? cfg.zoom : null, g: cfg.g != null ? cfg.g : null }, drag = !!cfg.drag && !still, sq = !!cfg.squares && !still;
    var W = 620, PL = 34, PR = 34, AY = 92, H = 136;
    function sv(tag, at, t) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (t != null) e.textContent = t; return e; }
    function view() { return st.zoom != null ? [st.zoom, st.zoom + 1, 0.1] : [LO, HI, 1]; }
    function PX(x) { var v = view(); return PL + (x - v[0]) / (v[1] - v[0]) * (W - PL - PR); }
    var svg = sv('svg', { 'class': 'ax-svg', viewBox: '0 0 ' + W + ' ' + H, role: 'img' });
    var read = document.createElement('div'); read.className = 'ax-read'; read.setAttribute('aria-live', 'polite');
    function sqTxt(x) { return String(r2(x * x)); }
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var v = view(), k, steps = Math.round((v[1] - v[0]) / v[2]);
      svg.appendChild(sv('line', { 'class': 'ax-ax', x1: PL - 14, y1: AY, x2: W - PR + 14, y2: AY }));
      if (cfg.tenths && st.zoom == null) for (k = 0; k <= (v[1] - v[0]) * 10; k++) if (k % 10) svg.appendChild(sv('line', { 'class': 'ax-mt', x1: PX(v[0] + k / 10), y1: AY - 6, x2: PX(v[0] + k / 10), y2: AY + 6 }));
      for (k = 0; k <= steps; k++) {
        var x = r2(v[0] + k * v[2]), whole = Math.abs(x - Math.round(x)) < 1e-9, every = st.zoom == null && steps > 14 ? 2 : 1;
        svg.appendChild(sv('line', { 'class': whole ? 'ax-tk' : 'ax-mt', x1: PX(x), y1: AY - (whole ? 10 : 7), x2: PX(x), y2: AY + (whole ? 10 : 7) }));
        if (k % every === 0 || whole) svg.appendChild(sv('text', { 'class': whole ? 'ax-tl' : 'ax-ml', x: PX(x), y: AY + 30 }, st.zoom != null ? t1(x) : String(x)));
        if (sq && (k % every === 0)) svg.appendChild(sv('text', { 'class': 'ax-sq', x: PX(x), y: AY - 20 }, sqTxt(x)));
      }
      if (sq) svg.appendChild(sv('text', { 'class': 'ax-sq', x: 6, y: AY - 20, 'text-anchor': 'start', style: 'text-anchor:start' }, 'x²'));
      (cfg.pts || []).forEach(function (q) {
        svg.appendChild(sv('circle', { 'class': 'ax-pt', cx: PX(q.x), cy: AY, r: 6 }));
        svg.appendChild(sv('text', { 'class': 'ax-ptl', x: PX(q.x), y: AY - 16 }, q.lab));
      });
      if (st.g != null && st.g >= v[0] - 1e-9 && st.g <= v[1] + 1e-9) {
        var mx = PX(st.g), mk = sv('path', { 'class': 'ax-mk', d: 'M' + mx + ',' + (AY - 4) + ' l-11,-20 h22 z' });
        if (drag && !locked) {
          mk.setAttribute('tabindex', '0'); mk.setAttribute('role', 'slider'); mk.setAttribute('aria-valuenow', st.g);
          mk.setAttribute('aria-label', 'Marker at ' + fmtG(st.g) + '. Left and right arrow keys move it' + (cfg.zoomBtn ? '; press Z to zoom.' : '.'));
          mk.addEventListener('keydown', function (e) {
            var d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
            if (e.key === 'z' || e.key === 'Z') { e.preventDefault(); toggleZoom(); refocus(); return; }
            if (!d) return; e.preventDefault(); setG(st.g + d * view()[2]); refocus();
          });
        }
        svg.appendChild(mk);
        if (!sq) svg.appendChild(sv('text', { 'class': 'ax-mkl', x: mx, y: AY - 30 }, fmtG(st.g)));
      }
      svg.setAttribute('aria-label', 'Number line from ' + fmtG(v[0]) + ' to ' + fmtG(v[1]) + (st.zoom != null ? ' in tenths' : '') + '.' + (cfg.pts || []).map(function (q) { return ' Point ' + q.lab + '.'; }).join(''));
      if (noRead || st.g == null) { read.style.display = 'none'; return; }
      var s2 = r2(st.g * st.g), cmp = n == null ? '' : s2 < n ? ' < ' + n + ': too small' : s2 > n ? ' > ' + n + ': too big' : ' = ' + n + ': exactly';
      read.innerHTML = 'Marker at <b>' + fmtG(st.g) + '</b> · ' + fmtG(st.g) + SQ + ' = <b>' + s2 + '</b>' + cmp;
      if (zb) zb.textContent = st.zoom != null ? '🔍 Zoom out' : '🔍 Zoom in to tenths';
    }
    function fmtG(x) { return st.zoom != null || Math.abs(x - Math.round(x)) > 1e-9 ? t1(x) : String(Math.round(x)); }
    function refocus() { setTimeout(function () { var h = svg.querySelector('.ax-mk'); if (h) h.focus(); }, 0); }
    function setG(x) { if (locked) return; var v = view(); st.g = Math.max(v[0], Math.min(v[1], Math.round(x / v[2]) * v[2])); st.g = r2(st.g); draw(); }
    function toggleZoom() { if (locked) return; if (st.zoom != null) { st.zoom = null; st.g = Math.round(st.g); } else { var a = Math.floor(st.g + 1e-9); if (a >= HI) a = HI - 1; st.zoom = a; } draw(); }
    var dragging = false;
    function at(e) { var rc = svg.getBoundingClientRect(), v = view(); return v[0] + (((e.clientX - rc.left) * (W / rc.width)) - PL) / (W - PL - PR) * (v[1] - v[0]); }
    if (drag) {
      svg.addEventListener('pointerdown', function (e) { if (locked) return; dragging = true; try { svg.setPointerCapture(e.pointerId); } catch (er) { } setG(at(e)); e.preventDefault(); });
      svg.addEventListener('pointermove', function (e) { if (dragging) setG(at(e)); });
      svg.addEventListener('pointerup', function () { dragging = false; });
    }
    var node = document.createElement('div'); node.className = 'ax-manip'; node.appendChild(svg); node.appendChild(read);
    var zb = null;
    if (cfg.zoomBtn && !still) {
      var row = document.createElement('div'); row.className = 'ax-btns';
      zb = document.createElement('button'); zb.type = 'button'; zb.className = 'btn small'; zb.onclick = function () { toggleZoom(); };
      row.appendChild(zb); node.appendChild(row);
    }
    if (drag) { var tp = document.createElement('div'); tp.className = 'ax-tip'; tp.textContent = 'Drag the marker (or tab to it and use the arrow keys' + (cfg.zoomBtn ? '; Z zooms' : '') + ').'; node.appendChild(tp); }
    draw();
    return { node: node, get: function () { return { g: st.g, zoom: st.zoom }; }, set: function (o) { if (locked) return; if (o.zoom !== undefined) st.zoom = o.zoom; if (o.g != null) st.g = o.g; draw(); },
      lock: function () { locked = true; if (zb) zb.disabled = true; draw(); } };
  }

  /* ---------------- the problems ---------------- */
  function shuffle(R, arr) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R.f() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function mc(R, opts, extra) {
    var idx = shuffle(R, opts.map(function (_, i) { return i; })), o = { type: 'mc', choices: idx.map(function (k) { return opts[k][0]; }), ans: idx.indexOf(0), trap: [] };
    idx.forEach(function (k, i) { if (opts[k][1]) o.trap.push({ choice: i, say: opts[k][1] }); });
    for (var key in extra) o[key] = extra[key];
    return o;
  }
  function pickN(R, lo, hi) { var n; do { n = R.i(lo, hi); } while (isSq(n)); return n; }
  function squeezeSteps(R, n, final) {
    var a = floorRoot(n), A2 = a * a, B2 = (a + 1) * (a + 1);
    return [
      mc(R, [['Find the perfect squares just below and just above ' + n, null], ['Halve it: ' + n + ' ÷ 2', rt(n) + ' is not half of ' + n + ': (' + n + ' ÷ 2)' + SQ + ' is far bigger than ' + n + '.'], ['Square it: ' + n + SQ, 'Squaring goes the wrong way. You want the number whose square is ' + n + '.']],
        { kind: 'decide', key: 'ap-squares', q: 'How do you find the whole numbers on each side of ' + rt(n) + '?', hint: 'Which square numbers (1, 4, 9, 16, …) are near ' + n + '?', why: rt(n) + ' sits between the roots of the perfect squares on either side of ' + n + '.' }),
      { kind: 'do', type: 'num', lab: 'squares:', q: 'The perfect square just below ' + n + ', and the one just above = ?, ?', ans: [A2, B2], hint: 'List the squares: … ' + (a - 1 > 0 ? (a - 1) * (a - 1) + ', ' : '') + '? , ? , ' + (a + 2) * (a + 2) + ' …',
        why: eq(A2 + ' < ' + n + ' < ' + B2), trap: { v: [(a + 2) * (a + 2), (a - 1) * (a - 1)], say: n + ' has to sit between the two squares: one below it and one above it, the nearest ones.' } },
      { kind: 'do', type: 'num', final: final ? 1 : 0, lab: rt(n) + ' is between', q: 'So ' + rt(n) + ' is between which two whole numbers? ?, ?', ans: [a, a + 1], hint: 'Take the square root of each perfect square.',
        why: eq(rt(A2) + ' < ' + rt(n) + ' < ' + rt(B2)) + eq(a + ' < ' + rt(n) + ' < ' + (a + 1)), trap: { v: [Math.floor(n / 2), Math.ceil(n / 2), A2, B2], say: 'Check by squaring: the answers are the square roots of ' + A2 + ' and ' + B2 + ', not half of ' + n + ' or the squares themselves.' } }
    ];
  }
  function perms(a) { if (a.length <= 1) return [a]; var out = []; a.forEach(function (x, i) { perms(a.slice(0, i).concat(a.slice(i + 1))).forEach(function (p) { out.push([x].concat(p)); }); }); return out; }

  function gen(level, R) {
    if (level === 1) {
      var n = pickN(R, 5, 99);
      return {
        q: rt(n) + ' lies between which two whole numbers?',
        fig: { manip: { lo: 0, hi: 10, noRead: true } },
        steps: squeezeSteps(R, n, true),
        verify: function () { var s = Math.sqrt(n); return Math.floor(s) === floorRoot(n) && s > floorRoot(n) && s < floorRoot(n) + 1; }
      };
    }
    if (level === 2) {
      var n2 = pickN(R, 20, 99), a2 = floorRoot(n2), m, items, k = 0;
      // three numbers to order: √m with π and a decimal, or √m with two decimals
      do {
        k++;
        if (R.f() < 0.4) { m = R.pick([8, 10, 11, 12, 13]); var dpi = R.pick([2.9, 3.1, 3.2, 3.3, 3.4, 3.5, 3.6]); items = [{ h: rt(m), v: Math.sqrt(m), sqT: m, rad: m }, { h: 'π', v: Math.PI, sqT: 'about 9.87' }, { h: t1(dpi), v: dpi, sq: r2(dpi * dpi) }]; }
        else { m = pickN(R, 5, 60); var base = Math.floor(Math.sqrt(m) * 10) / 10, ks = shuffle(R, [-2, -1, 1, 2]).slice(0, 2); items = [{ h: rt(m), v: Math.sqrt(m), sqT: m, rad: m }].concat(ks.map(function (o) { var d = r2(base + (o > 0 ? o : o + 1) * 0.1); return { h: t1(d), v: d, sq: r2(d * d) }; })); }
      } while (k < 50 && (items.some(function (x, i) { return items.some(function (y, j) { return i !== j && Math.abs(x.v - y.v) < 0.03; }); }) || items[0].rad <= items[2].v));
      var ord = items.slice().sort(function (p, q) { return p.v - q.v; }), txt = function (arr) { return arr.map(function (x) { return x.h; }).join(', '); };
      var radTrap = items.slice().sort(function (p, q) { return (p.rad || p.v) - (q.rad || q.v); });   // treats √m as if it were m
      var all = perms(ord).map(txt), right = txt(ord), trapT = txt(radTrap), opts = [[right, null]];
      if (trapT !== right) opts.push([trapT, 'That orders ' + rt(m) + ' as if it were ' + m + '. Compare ' + rt(m) + ' by squaring: ' + m + ' against the others’ squares.']);
      shuffle(R, all.filter(function (t) { return t !== right && t !== trapT; })).slice(0, 4 - opts.length).forEach(function (t) { opts.push([t, 'Square each number and order the squares.']); });
      var decs = items.filter(function (x) { return x.sq != null; });
      return {
        q: '<b>(a)</b> ' + rt(n2) + ' lies between which two whole numbers?<br><b>(b)</b> Order from least to greatest: ' + txt(shuffle(R, items)) + '.',
        fig: { manip: { lo: 0, hi: 10, noRead: true } },
        steps: squeezeSteps(R, n2, true).concat([
          mc(R, [['Square each number and compare the squares', null], ['Compare ' + m + ' with the others: ' + m + ' is biggest, so ' + rt(m) + ' is biggest', 'The square root of ' + m + ' is much smaller than ' + m + '. Compare ' + rt(m) + SQ + ' = ' + m + ' with the others’ squares.'],
            ['Round each to the nearest whole number', 'They would all round to about the same whole number. Squares show the difference.']],
            { kind: 'decide', key: 'ap-compare', q: 'Part b: how can you compare ' + rt(m) + ' with the other numbers?', hint: 'Positive numbers keep their order when you square them.', why: 'For positive numbers, a bigger square means a bigger number. (' + rt(m) + ')' + SQ + ' = ' + m + '.' }),
          { kind: 'do', type: 'num', lab: decs.map(function (x) { return x.h + SQ; }).join(', ') + ' =', q: 'Square ' + (decs.length > 1 ? 'the decimals: ' : 'the decimal: ') + decs.map(function (x) { return x.h + SQ; }).join(', ') + ' = ?', ans: decs.map(function (x) { return x.sq; }),
            hint: 'Multiply each by itself, e.g. ' + decs[0].h + ' × ' + decs[0].h + '.', why: decs.map(function (x) { return eq(x.h + SQ + ' = ' + x.sq); }).join('') + items.filter(function (x) { return x.sq == null; }).map(function (x) { return eq('(' + x.h + ')' + SQ + ' = ' + x.sqT); }).join(''),
            trap: { v: decs.map(function (x) { return r2(x.v * 2); }), say: 'Squaring is the number times itself, not times 2.' } },
          mc(R, opts, { kind: 'do', final: 1, q: 'Least to greatest:', hint: 'Order the squares.', why: 'Order the squares, and the numbers follow: ' + right + '.' })
        ]),
        verify: function () { var s = Math.sqrt(n2); return Math.floor(s) === a2 && ord.every(function (x, i) { return i === 0 || x.v > ord[i - 1].v; }) && ord.every(function (x, i) { return i === 0 || (x.sq || (typeof x.sqT === 'number' ? x.sqT : 9.8696)) > (ord[i - 1].sq || (typeof ord[i - 1].sqT === 'number' ? ord[i - 1].sqT : 9.8696)); }); }
      };
    }
    // level 3: √n to the nearest tenth, then place it on a number line
    var n3 = pickN(R, 10, 99), a3 = floorRoot(n3), K = 10 * a3; while ((K + 1) * (K + 1) <= 100 * n3) K++;   // K/10 ≤ √n < (K + 1)/10
    var near = 100 * n3 <= K * K + K ? K : K + 1, T = near / 10, lo3 = r2(K / 10), hi3 = r2((K + 1) / 10);
    var cand = [T], mirror = r2(2 * a3 + 1 - T), tries = [mirror, r2(T + 0.4), r2(T - 0.4), r2(a3 + 1.6), r2(a3 - 0.4), r2(T + 0.7), r2(T - 0.7)];
    tries.forEach(function (x) { if (cand.length < 4 && x >= a3 - 1 + 0.1 && x <= a3 + 2 - 0.1 && cand.every(function (c) { return Math.abs(c - x) >= 0.25; })) cand.push(x); });
    var pos = cand.slice().sort(function (p, q) { return p - q; }), L = ['A', 'B', 'C', 'D'], pts = pos.map(function (x, i) { return { x: x, lab: L[i] }; }), rightL = L[pos.indexOf(T)];
    var popts = [[rightL, null]];
    pos.forEach(function (x, i) { if (x !== T) popts.push([L[i], Math.abs(x - mirror) < 1e-9 ? 'That is on the wrong side of ' + t1(a3 + 0.5) + ': ' + rt(n3) + ' is closer to ' + (n3 - a3 * a3 < (a3 + 1) * (a3 + 1) - n3 ? a3 : a3 + 1) + '.' : 'That point is at about ' + t1(x) + '. Find ' + t1(T) + ' on the line.']); });
    return {
      q: 'Estimate ' + rt(n3) + ' to the nearest tenth, then choose the point on the number line that shows it.',
      fig: { manip: { lo: a3 - 1, hi: a3 + 2, tenths: true, pts: pts, noRead: true } },
      steps: squeezeSteps(R, n3, false).slice(0, 1).concat([
        { kind: 'do', type: 'num', lab: rt(n3) + ' is between', q: 'Between which two whole numbers? ?, ?', ans: [a3, a3 + 1], hint: 'Find the perfect squares on each side of ' + n3 + '.', why: eq(a3 * a3 + ' < ' + n3 + ' < ' + (a3 + 1) * (a3 + 1)) + eq(a3 + ' < ' + rt(n3) + ' < ' + (a3 + 1)),
          trap: { v: [Math.floor(n3 / 2), Math.ceil(n3 / 2)], say: rt(n3) + ' is not half of ' + n3 + '. Use the perfect squares on each side.' } },
        mc(R, [['Square tenths between ' + a3 + ' and ' + (a3 + 1) + ' until the square passes ' + n3, null], ['Use the halfway point, ' + t1(a3 + 0.5), n3 + ' is not halfway between ' + a3 * a3 + ' and ' + (a3 + 1) * (a3 + 1) + ', so ' + rt(n3) + ' is not halfway either.'], ['Divide ' + n3 + ' by 2', 'Halving is not square-rooting.']],
          { kind: 'decide', key: 'ap-tenths', q: 'How do you find the tenths digit?', hint: 'Zoom in: try ' + t1(a3 + 0.1) + SQ + ', ' + t1(a3 + 0.2) + SQ + ', …', why: 'Squeeze it: square tenths until one is too big.' }),
        { kind: 'do', type: 'num', lab: rt(n3) + ' is between', q: 'Which two tenths is ' + rt(n3) + ' between? ?, ?', ans: [lo3, hi3], hint: 'Find the last tenth whose square is less than ' + n3 + '.',
          why: eq(t1(lo3) + SQ + ' = ' + r2(lo3 * lo3)) + eq(t1(hi3) + SQ + ' = ' + r2(hi3 * hi3)) + eq(t1(lo3) + ' < ' + rt(n3) + ' < ' + t1(hi3)) },
        { kind: 'do', type: 'num', final: 1, lab: rt(n3) + ' ≈', q: 'Which is closer to ' + n3 + ': ' + r2(lo3 * lo3) + ' or ' + r2(hi3 * hi3) + '? So ' + rt(n3) + ' to the nearest tenth = ?', ans: [T], hint: 'Subtract to see which square is nearer ' + n3 + '.',
          why: eq(n3 + ' − ' + r2(lo3 * lo3) + ' = ' + r2(n3 - lo3 * lo3)) + eq(r2(hi3 * hi3) + ' − ' + n3 + ' = ' + r2(hi3 * hi3 - n3)) + eq(rt(n3) + ' ≈ ' + t1(T)),
          trap: [{ v: [r2(near === K ? hi3 : lo3)], say: 'That is the tenth on the other side. Compare how far each square is from ' + n3 + '.' }, { v: [a3 + 0.5, n3 / 2], say: 'Use the squares of the tenths, not the halfway point or half of ' + n3 + '.' }] },
        { type: 'mc', choices: L.slice(0, pos.length), ans: pos.indexOf(T), trap: popts.slice(1).map(function (o) { return { choice: L.indexOf(o[0]), say: o[1] }; }), kind: 'do', final: 1, q: 'Which point shows ' + rt(n3) + '?', hint: 'Count tenths from ' + a3 + '.', why: rt(n3) + ' ≈ ' + t1(T) + ', which is point ' + rightL + '.' }
      ]),
      verify: function () { var s = Math.sqrt(n3); return Math.abs(Math.round(s * 10) / 10 - T) < 1e-9 && s > lo3 && s < hi3 && pos.length >= 3; }
    };
  }

  SK['ns-approx'] = {
    id: 'ns-approx', area: 'NS', name: 'Approximate irrational numbers', full: 'Approximate and compare irrational numbers',
    manip: manip, gen: gen,
    hook: {
      q: 'Without a calculator: about how big is ' + rt(50) + '?',
      fig: { manip: { lo: 0, hi: 10, squares: true, noRead: true } },
      choices: ['About 25', 'About 7', 'About 50'], ans: 1,
      after: '7 × 7 = 49, so ' + rt(50) + ' is just over 7. (25 × 25 = 625, far too big.) A square root is the number that <b>times itself</b> makes the number, and the perfect squares tell you where it sits.'
    },
    notes: [
      { text: rt(50) + ' is the number that, times itself, makes 50. Drag the marker to the whole number whose square is just below 50.',
        manip: { lo: 0, hi: 10, n: 50, g: 3, drag: true },
        blank: { type: 'manip', check: function (s) { return s.g === 7 && s.zoom == null; }, ans: '7', fill: function (m) { m.set({ g: 7, zoom: null }); }, no: 'Watch the readout: you want the biggest whole number whose square is still less than 50.' },
        keep: rt('n') + ' is the number that, times itself, makes ' + '<i class="mv">n</i>.' },
      { text: '7' + SQ + ' = 49 and 8' + SQ + ' = 64, and 50 is between them.',
        blank: { type: 'type', text: 'So √50 is between {{0}} and {{1}}.', ans: [7, 8], no: '49 < 50 < 64, so 7 < √50 < 8.' },
        keep: '49 < 50 < 64, so ' + rt(50) + ' is between {{0}} and {{1}}.' },
      { text: 'Spot the mistake: Rae says ' + rt(50) + ' ≈ 25.',
        blank: { type: 'choose', choices: ['Wrong: she halved 50, but 25 × 25 = 625', 'Right: half of 50 is 25'], ans: 0, no: 'Check by squaring: 25' + SQ + ' = 625, not 50.' },
        keep: 'Trap: ' + rt(50) + ' ≈ 25. A square root is not half: check by squaring.' },
      { text: '50 is only 1 above 49, but 14 below 64.',
        blank: { type: 'choose', choices: [rt(50) + ' is much closer to 7', rt(50) + ' is closer to 8', 'It is halfway: 7.5'], ans: 0, no: '50 is right next to 49 = 7' + SQ + ', so ' + rt(50) + ' is just above 7.' },
        keep: 'The nearer perfect square tells you the nearer whole number. Trap: using the square on the wrong side.' },
      { text: 'Zoom in to the tenths between 7 and 8 and move the marker. Find the square of 7.1.',
        manip: { lo: 0, hi: 10, n: 50, zoom: 7, g: 7, drag: true, zoomBtn: true },
        blank: { type: 'type', text: '7.1² = {{0}}', ans: [50.41], no: '7.1 × 7.1 = 50.41, just over 50.' },
        keep: '7.0' + SQ + ' = 49 and 7.1' + SQ + ' = {{0}}, so ' + rt(50) + ' ≈ 7.1 to the nearest tenth (50 is nearer 50.41).' },
      { text: 'To compare ' + rt(10) + ' with π and 3.2, square them all: (' + rt(10) + ')' + SQ + ' = 10 and π' + SQ + ' ≈ 9.87.',
        blank: { type: 'type', text: '3.2² = {{0}}', ans: [10.24], no: '3.2 × 3.2 = 10.24.' },
        keep: 'Compare by squaring: (' + rt(10) + ')' + SQ + ' = 10, π' + SQ + ' ≈ 9.87, 3.2' + SQ + ' = {{0}}.' },
      { text: 'True or false: ' + rt(10) + ' > 3.2 because 10 > 3.2.',
        blank: { type: 'choose', choices: ['True', 'False: compare 10 with 3.2' + SQ + ' = 10.24, so ' + rt(10) + ' < 3.2'], ans: 1, no: 'You must compare ' + rt(10) + ', not 10. Its square, 10, is less than 10.24.' },
        keep: 'Trap: ' + rt(10) + ' > π “because 10 > π”. Compare squares instead.' },
      { text: 'Use the squares 9.87, 10 and 10.24 to put them in order, least to greatest.',
        blank: { type: 'choose', choices: ['π, ' + rt(10) + ', 3.2', rt(10) + ', π, 3.2', '3.2, π, ' + rt(10)], ans: 0, no: 'Smallest square first: π' + SQ + ' ≈ 9.87, then 10, then 10.24.' },
        keep: 'Least to greatest: π < ' + rt(10) + ' < 3.2.' }
    ],
    example: {
      q: 'Estimate ' + rt(30) + ' to the nearest tenth.',
      fig: { manip: { lo: 0, hi: 10, noRead: true } },
      steps: [
        { type: 'mc', q: 'What do you do first?', choices: ['Find the perfect squares around 30', 'Halve 30', 'Square 30'], ans: 0 },
        { type: 'num', q: 'Between which two whole numbers? ?, ?', ans: [5, 6] },
        { type: 'num', q: '5.4' + SQ + ' and 5.5' + SQ + ' = ?, ?', ans: [29.16, 30.25] },
        { type: 'mc', q: 'Which square is closer to 30?', choices: ['30.25 (0.25 away)', '29.16 (0.84 away)'], ans: 0 },
        { type: 'num', q: rt(30) + ' to the nearest tenth = ?', ans: [5.5] }
      ],
      whys: ['The perfect squares on either side tell you the whole numbers around ' + rt(30) + '.', eq('25 < 30 < 36') + eq('5 < ' + rt(30) + ' < 6'), eq('5.4' + SQ + ' = 29.16') + eq('5.5' + SQ + ' = 30.25') + 'So 5.4 < ' + rt(30) + ' < 5.5.', eq('30.25 − 30 = 0.25') + eq('30 − 29.16 = 0.84') + '30 is nearer 30.25.', eq(rt(30) + ' ≈ 5.5') + 'On a number line, it sits just before 5.5.']
    },
    summaryTitle: 'Approximating irrational numbers'
  };
})();
