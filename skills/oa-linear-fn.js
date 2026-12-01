/* Skill: Linear functions y = mx + b (oa-linear-fn).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a graphing manipulative: a line on a
   coordinate grid with sliders for m and b (and a draggable y-intercept point). The y-intercept point, the rise/run
   staircase and a table of values all update together. Rise is always orange and run always blue. Guided practice in
   decide / do steps, then On your own. Problems are generated fresh; every answer is computed and then checked a
   second, independent way (points substituted back into the original equation, rates compared by cross-multiplying). */
(function () {
  'use strict';
  var ID = 'oa-linear-fn', SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var v = function (s) { return '<i class="mv">' + s + '</i>'; }, X = v('x'), Y = v('y');
  function EQ(h) { return '<div class="eqln">' + h + '</div>'; }
  function eq(h) { return E() && E().eq ? E().eq(h) : EQ(h); }
  function frac(a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function close(a, b) { return Math.abs(a - b) < 1e-9; }
  function num(n) {   // whole numbers plain, other values as stacked fractions (slopes read better that way)
    var r = Math.round(n * 1e9) / 1e9, s = r < 0 ? '−' : '', a = Math.abs(r);
    if (close(a, Math.round(a))) return s + Math.round(a);
    for (var d = 2; d <= 24; d++) { var k = a * d; if (close(k, Math.round(k))) { var g = gcd(Math.round(k), d); return s + frac(Math.round(k) / g, d / g); } }
    return s + String(Math.round(a * 1000) / 1000);
  }
  function txt(n) { var r = Math.round(n * 1e9) / 1e9; if (close(r, Math.round(r))) return (r < 0 ? '−' : '') + Math.abs(Math.round(r)); for (var d = 2; d <= 24; d++) { var k = Math.abs(r) * d; if (close(k, Math.round(k))) { var g = gcd(Math.round(k), d); return (r < 0 ? '−' : '') + Math.round(k) / g + '/' + d / g; } } return String(r); }
  function par(n) { return n < 0 ? '(' + num(n) + ')' : num(n); }
  function plus(b) { return (b < 0 ? ' − ' : ' + ') + num(Math.abs(b)); }
  function xT(a, V) { V = V || X; return close(a, 1) ? V : close(a, -1) ? '−' + V : num(a) + V; }
  function line(m, b) { return Y + ' = ' + (close(m, 0) ? num(b) : xT(m) + (close(b, 0) ? '' : plus(b))); }
  function RISE(h) { return '<span class="lf-rise">' + h + '</span>'; } function RUN(h) { return '<span class="lf-run">' + h + '</span>'; }
  function shuffle(arr, R) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = R.i(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function mc(right, wrongs, R) {
    var items = [{ t: right, say: null }].concat(wrongs), sh = shuffle(items, R), traps = [];
    sh.forEach(function (it, i) { if (it.say) traps.push({ choice: i, say: it.say }); });
    return { choices: sh.map(function (it) { return it.t; }), ans: sh.indexOf(items[0]), trap: traps };
  }

  /* ---------------- styles (once) ---------------- */
  function css() {
    if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return;
    var s = document.createElement('style'); s.id = 'sk-' + ID;
    s.textContent = [
      '.lf-rise{color:#C2410C;font-weight:700}.lf-run{color:#1D4ED8;font-weight:700}',
      '.lf-manip{margin:10px 0;max-width:600px}',
      '.lf-pad{background:var(--paper,#FBF8EE);color:var(--paperink,#1B1A22);border-radius:12px;padding:10px}',
      '.lf-top{display:flex;flex-wrap:wrap;gap:10px;align-items:flex-start}',
      '.lf-svg{display:block;width:100%;max-width:340px;height:auto;flex:1 1 260px;touch-action:none;user-select:none}',
      '.lf-gl{stroke:#D9D1BB;stroke-width:1}.lf-ax{stroke:#1B1A22;stroke-width:2}',
      '.lf-tl{font:600 12px var(--mono,monospace);fill:#3A3550;paint-order:stroke;stroke:#FBF8EE;stroke-width:3px}',
      '.lf-axl{font:italic 700 16px "STIX Two Text",serif;fill:#1B1A22}',
      '.lf-line{stroke:#6B47C7;stroke-width:3}',
      '.lf-target{stroke:#1B1A22;stroke-width:2.5;stroke-dasharray:8 6;opacity:.55}',
      '.lf-runa{stroke:#1D4ED8;stroke-width:4;fill:none}.lf-risea{stroke:#C2410C;stroke-width:4;fill:none}',
      '.lf-runt{font:700 13px var(--ui,sans-serif);fill:#1D4ED8;paint-order:stroke;stroke:#FBF8EE;stroke-width:4px}',
      '.lf-riset{font:700 13px var(--ui,sans-serif);fill:#C2410C;paint-order:stroke;stroke:#FBF8EE;stroke-width:4px}',
      '.lf-b{fill:#FFC94A;stroke:#1B1A22;stroke-width:2.5}.lf-b.live{cursor:ns-resize}.lf-b:focus{outline:none;stroke:#C2410C;stroke-width:4}',
      '.lf-bl{font:700 13px var(--ui,sans-serif);fill:#1B1A22;paint-order:stroke;stroke:#FBF8EE;stroke-width:4px}',
      '.lf-tab{border-collapse:collapse;font:16px "STIX Two Text",serif;flex:0 0 auto;margin-top:6px}',
      '.lf-tab th{font:italic 700 17px "STIX Two Text",serif;padding:3px 12px;border-bottom:2px solid #1B1A22}',
      '.lf-tab td{padding:3px 12px;text-align:center;height:24px}',
      '.lf-tab tr.lf-b0 td{background:#FFF1C9}',
      '.lf-tab td.lf-d{font:700 12px var(--ui,sans-serif);padding:0 4px;text-align:left;vertical-align:bottom;height:24px}',
      '.lf-tab td.lf-dx{text-align:right}',
      '.lf-tab caption{font:600 12px var(--ui,sans-serif);color:#4A4458;caption-side:bottom;padding-top:4px;text-align:left}',
      '.lf-sl{display:grid;grid-template-columns:auto 1fr auto;gap:4px 10px;align-items:center;margin-top:8px}',
      '.lf-sl label{font:600 14px var(--ui,sans-serif)}',
      '.lf-sl input[type=range]{width:100%;accent-color:#6B47C7}',
      '.lf-sl output{font:700 18px "STIX Two Text",serif;min-width:3.2em;text-align:right}',
      '.lf-read{font-size:15px;margin-top:6px;min-height:2.8em;color:var(--ink,#1B1A22);line-height:1.9}',
      '.lf-tip{font-size:13px;color:var(--muted,#5A5468);margin-top:2px}',
      '.lf-ftab{border-collapse:collapse;margin:8px 0;font:18px "STIX Two Text",serif;color:var(--ink,#1B1A22)}',
      '.lf-ftab th,.lf-ftab td{border:1.5px solid var(--line,#CFC8B4);padding:4px 14px;text-align:center;background:#fff}',
      '.lf-ftab th{font-style:italic;background:var(--paper,#FBF8EE)}'
    ].join('\n');
    document.head.appendChild(s);
  }
  css();

  /* ---------------- the manipulative: y = mx + b on a grid, with sliders, staircase and table ----------------
     cfg: { m, b (start), target: { m, b } (a dashed line to match), table (default true), stairs (default true),
            hideStill (On your own shows nothing: the problem gives the equation), still, noRead } */
  var MS = []; for (var q = -8; q <= 8; q++) MS.push(q / 2);   // slopes the slider offers: −4 to 4 in halves
  function manip(cfg) {
    cfg = cfg || {}; css();
    var node = document.createElement('div'); node.className = 'lf-manip';
    if (cfg.still && cfg.hideStill) { node.style.display = 'none'; return { node: node, get: function () { return {}; }, set: function () { }, lock: function () { } }; }
    var NS = 'http://www.w3.org/2000/svg', lo = -6, hi = 6, C = 24, P = 24, S = (hi - lo) * C + 2 * P;
    var st = { m: cfg.m != null ? cfg.m : 1, b: cfg.b != null ? cfg.b : 0 }, locked = false, live = !cfg.still;
    var stairs = cfg.stairs !== false && !cfg.still, table = cfg.table !== false && !cfg.still;
    function sv(tag, at, t) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (t != null) e.textContent = t; return e; }
    function gx(x) { return P + (x - lo) * C; } function gy(y) { return P + (hi - y) * C; }
    var pad = document.createElement('div'); pad.className = 'lf-pad'; node.appendChild(pad);
    var top = document.createElement('div'); top.className = 'lf-top'; pad.appendChild(top);
    var svg = sv('svg', { 'class': 'lf-svg', viewBox: '0 0 ' + S + ' ' + S, role: 'img' }); top.appendChild(svg);
    var tab = document.createElement('table'); tab.className = 'lf-tab'; if (table) top.appendChild(tab);
    var sl = document.createElement('div'); sl.className = 'lf-sl';
    var read = document.createElement('div'); read.className = 'lf-read'; read.setAttribute('aria-live', 'polite');
    var defs = sv('defs', {}); [['lf-ar-run', '#1D4ED8'], ['lf-ar-rise', '#C2410C']].forEach(function (m) { var mk = sv('marker', { id: m[0] + ID, viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 4.5, markerHeight: 4.5, orient: 'auto-start-reverse' }); mk.appendChild(sv('path', { d: 'M0,0 L10,5 L0,10 z', fill: m[1] })); defs.appendChild(mk); });
    var cid = 'lfc' + Math.floor(Math.random() * 1e9);
    function seg(m, b, cls) { return sv('line', { 'class': cls, x1: gx(lo), y1: gy(m * lo + b), x2: gx(hi), y2: gy(m * hi + b), 'clip-path': 'url(#' + cid + ')' }); }
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      svg.appendChild(defs); var cp = sv('clipPath', { id: cid }); cp.appendChild(sv('rect', { x: gx(lo), y: gy(hi), width: (hi - lo) * C, height: (hi - lo) * C })); svg.appendChild(cp);
      var i;
      for (i = lo; i <= hi; i++) { svg.appendChild(sv('line', { 'class': 'lf-gl', x1: gx(i), y1: gy(lo), x2: gx(i), y2: gy(hi) })); svg.appendChild(sv('line', { 'class': 'lf-gl', x1: gx(lo), y1: gy(i), x2: gx(hi), y2: gy(i) })); }
      svg.appendChild(sv('line', { 'class': 'lf-ax', x1: gx(lo), y1: gy(0), x2: gx(hi), y2: gy(0) })); svg.appendChild(sv('line', { 'class': 'lf-ax', x1: gx(0), y1: gy(lo), x2: gx(0), y2: gy(hi) }));
      for (i = lo; i <= hi; i += 2) if (i) { svg.appendChild(sv('text', { 'class': 'lf-tl', x: gx(i), y: gy(0) + 15, style: 'text-anchor:middle' }, txt(i))); if (cfg.still || Math.abs(i - st.b) > 1) svg.appendChild(sv('text', { 'class': 'lf-tl', x: gx(0) - 5, y: gy(i) + 4, style: 'text-anchor:end' }, txt(i))); }
      svg.appendChild(sv('text', { 'class': 'lf-axl', x: gx(hi) + 4, y: gy(0) - 7, style: 'text-anchor:end' }, 'x'));
      svg.appendChild(sv('text', { 'class': 'lf-axl', x: gx(0) + 8, y: gy(hi) + 13 }, 'y'));
      if (cfg.target) svg.appendChild(seg(cfg.target.m, cfg.target.b, 'lf-target'));
      svg.appendChild(seg(st.m, st.b, 'lf-line'));
      var m = st.m, b = st.b, run = close(m, Math.round(m)) ? 1 : 2, rise = m * run;
      if (stairs && Math.abs(b + rise) <= hi) {
        svg.appendChild(sv('line', { 'class': 'lf-runa', x1: gx(0), y1: gy(b), x2: gx(run) - 3, y2: gy(b), 'marker-end': 'url(#lf-ar-run' + ID + ')' }));
        if (rise) svg.appendChild(sv('line', { 'class': 'lf-risea', x1: gx(run), y1: gy(b), x2: gx(run), y2: gy(b + rise) + (rise > 0 ? 3 : -3), 'marker-end': 'url(#lf-ar-rise' + ID + ')' }));
        svg.appendChild(sv('text', { 'class': 'lf-runt', x: gx(run / 2), y: gy(b) + (rise > 0 ? 17 : -8), style: 'text-anchor:middle' }, 'run ' + run));
        if (rise) svg.appendChild(sv('text', { 'class': 'lf-riset', x: gx(run) + 7, y: (gy(b) + gy(b + rise)) / 2 + 5, style: 'text-anchor:start' }, 'rise ' + txt(rise)));
      }
      var pt = sv('circle', { 'class': 'lf-b' + (live && !locked ? ' live' : ''), cx: gx(0), cy: gy(b), r: live ? 8 : 6 });
      if (live && !locked) {
        pt.setAttribute('tabindex', '0'); pt.setAttribute('role', 'slider'); pt.setAttribute('aria-label', 'y-intercept point at (0, ' + txt(b) + '). Up and down arrows move it.');
        pt.addEventListener('keydown', function (e) { var d = { ArrowUp: 1, ArrowDown: -1 }[e.key]; if (!d) return; e.preventDefault(); set({ b: st.b + d }); setTimeout(function () { var c = svg.querySelector('.lf-b'); if (c) c.focus(); }, 0); });
      }
      svg.appendChild(pt);
      if (!cfg.still) svg.appendChild(sv('text', { 'class': 'lf-bl', x: gx(0) - 10, y: gy(b) + (m < 0 ? 18 : -10), style: 'text-anchor:end' }, '(0, ' + txt(b) + ')'));
      svg.setAttribute('aria-label', 'Graph of y = ' + txt(m) + 'x ' + (b < 0 ? '− ' + txt(-b) : '+ ' + txt(b)) + ', crossing the y-axis at (0, ' + txt(b) + ').' + (cfg.target ? ' A dashed target line is also drawn.' : ''));
      if (table) {
        var h = '<thead><tr><td></td><th>x</th><th>y</th><td></td></tr></thead><tbody>', xs = [-1, 0, 1, 2, 3];
        xs.forEach(function (x, k) {
          h += '<tr' + (x === 0 ? ' class="lf-b0"' : '') + '><td class="lf-d lf-dx">' + (k ? '<span class="lf-run">+1</span>' : '') + '</td><td>' + num(x) + '</td><td>' + num(m * x + b) + '</td><td class="lf-d">' + (k ? '<span class="lf-rise">' + (m < 0 ? '−' : '+') + num(Math.abs(m)) + '</span>' : '') + '</td></tr>';
        });
        tab.innerHTML = h + '</tbody><caption>Row ' + X + ' = 0 is the y-intercept.</caption>';
      }
      mOut.innerHTML = num(m); bOut.innerHTML = num(b); mIn.value = String(m); bIn.value = String(b);
      mIn.setAttribute('aria-valuetext', 'm = ' + txt(m)); bIn.setAttribute('aria-valuetext', 'b = ' + txt(b));
      if (cfg.noRead || cfg.still) { read.innerHTML = ''; return; }
      var match = cfg.target && close(cfg.target.m, m) && close(cfg.target.b, b);
      read.innerHTML = '<b>' + line(m, b) + '</b> · slope ' + v('m') + ' = ' + num(m) + ': ' + RUN('run ' + run) + ', ' + RISE('rise ' + num(rise)) + ' · y-intercept (0, ' + num(b) + ')' + (cfg.target ? (match ? ' · ✓ It matches the dashed line.' : ' · Match the dashed line.') : '');
    }
    function slider(lab, min, max, step, val) {
      var l = document.createElement('label'), i = document.createElement('input'), o = document.createElement('output');
      i.type = 'range'; i.min = min; i.max = max; i.step = step; i.value = val; var idn = 'lf' + Math.floor(Math.random() * 1e9); i.id = idn; l.htmlFor = idn; l.innerHTML = lab;
      sl.appendChild(l); sl.appendChild(i); sl.appendChild(o); return [i, o];
    }
    var a1 = slider('slope ' + v('m'), -4, 4, 0.5, st.m), mIn = a1[0], mOut = a1[1];
    var a2 = slider('y-intercept ' + v('b'), -6, 6, 1, st.b), bIn = a2[0], bOut = a2[1];
    mIn.addEventListener('input', function () { set({ m: +mIn.value }); });
    bIn.addEventListener('input', function () { set({ b: +bIn.value }); });
    if (live) { pad.appendChild(sl); node.appendChild(read); var tip = document.createElement('div'); tip.className = 'lf-tip'; tip.textContent = 'Slide m and b, or drag the yellow point up and down (or tab to it and use the arrow keys).'; node.appendChild(tip); }
    function set(o) { if (locked) return; if (o.m != null) st.m = Math.max(-4, Math.min(4, Math.round(o.m * 2) / 2)); if (o.b != null) st.b = Math.max(-6, Math.min(6, Math.round(o.b))); draw(); }
    var drag = false;
    function at(e) { var r = svg.getBoundingClientRect(); return Math.round(hi - ((e.clientY - r.top) * (S / r.height) - P) / C); }
    svg.addEventListener('pointerdown', function (e) { if (!live || locked) return; var r = svg.getBoundingClientRect(), x = ((e.clientX - r.left) * (S / r.width) - P) / C + lo; if (Math.abs(x) > 1.2) return; drag = true; try { svg.setPointerCapture(e.pointerId); } catch (er) { } set({ b: at(e) }); e.preventDefault(); });
    svg.addEventListener('pointermove', function (e) { if (drag) set({ b: at(e) }); });
    svg.addEventListener('pointerup', function () { drag = false; });
    draw();
    return { node: node, get: function () { return { m: st.m, b: st.b }; }, set: set, lock: function () { locked = true; mIn.disabled = bIn.disabled = true; draw(); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): read m and b from y = mx + b (sometimes written y = b + mx) and evaluate. level 2 (Developed):
     is an equation linear? and m and b from 4x + 2y = 10. level 3 (Deep, stretch): linear or not from a table with
     uneven x steps. */
  function stdForm(A, B, C) { return xT(A) + (B < 0 ? ' − ' : ' + ') + xT(Math.abs(B), Y) + ' = ' + num(C); }
  function gen(level, R) {
    if (level === 1) {
      var m = R.i(1, 4) * (R.f() < 0.45 ? -1 : 1), b = R.i(1, 6) * (R.f() < 0.5 ? -1 : 1), k = R.i(-3, 4); if (k === 0) k = 2;
      var flip = R.f() < 0.4, EQh = flip ? Y + ' = ' + num(b) + (m < 0 ? ' − ' : ' + ') + xT(Math.abs(m)) : line(m, b), yk = m * k + b;
      var d1 = mc('The coefficient of ' + X + ', ' + num(m), [
        { t: 'The number on its own, ' + num(b), say: 'The number on its own is ' + v('b') + ', where the line crosses the y-axis. The slope multiplies ' + X + '.' },
        { t: 'The first number written, ' + num(flip ? b : m) + (flip ? '' : ' (it is always first)'), say: 'Order doesn\'t matter. The slope is the number multiplying ' + X + ', wherever it is written.' }], R);
      if (!flip) d1 = mc('The coefficient of ' + X + ', ' + num(m), [{ t: 'The number on its own, ' + num(b), say: 'The number on its own is ' + v('b') + ', the y-intercept. The slope multiplies ' + X + '.' }, { t: 'There is no slope: ' + X + ' has no number on it', say: 'Look again: ' + num(m) + ' multiplies ' + X + '.' }], R);
      var d4 = mc('Substitute ' + num(k) + ' for ' + X + ': ' + Y + ' = ' + num(m) + '(' + num(k) + ')' + plus(b), [
        { t: 'Find where the line crosses the x-axis', say: 'That is the x-intercept, where ' + Y + ' = 0. Here you know ' + X + ' = ' + num(k) + '.' },
        { t: 'Multiply the slope by the intercept: ' + num(m) + ' × ' + par(b), say: X + ' = ' + num(k) + ' has to go into the equation. Replace ' + X + ' with ' + par(k) + '.' }], R);
      return {
        q: 'For the linear function ' + EQh + ': (a) give the slope ' + v('m') + ' and the y-intercept ' + v('b') + '; (b) find ' + Y + ' when ' + X + ' = ' + num(k) + '.',
        fig: { manip: { m: 1, b: 0, hideStill: true } },
        steps: [
          { kind: 'decide', key: 'lf-which', type: 'mc', q: 'Which number in ' + EQh + ' is the slope?', choices: d1.choices, ans: d1.ans, trap: d1.trap,
            hint: 'Compare with ' + Y + ' = ' + v('m') + X + ' + ' + v('b') + ': the slope is the number that multiplies ' + X + '.', why: 'In ' + Y + ' = ' + v('m') + X + ' + ' + v('b') + ', the slope ' + v('m') + ' multiplies ' + X + ', and ' + v('b') + ' is the number on its own.' },
          { kind: 'do', type: 'num', final: 1, lab: 'slope ' + v('m') + ' =', q: 'So the slope ' + v('m') + ' = ?', ans: [m], hint: 'Keep its sign.',
            why: 'The slope is ' + num(m) + ': ' + RISE((m < 0 ? 'down ' : 'up ') + Math.abs(m)) + ' for every ' + RUN('1 across') + '.', trap: [{ v: [b].filter(function (w) { return w !== m; }), say: 'That is ' + v('b') + '. The slope multiplies ' + X + '.' }, { v: [-m], say: 'Check the sign in front of ' + X + '.' }] },
          { kind: 'do', type: 'num', final: 1, lab: 'y-intercept ' + v('b') + ' =', q: 'The y-intercept is where the line crosses the y-axis (' + X + ' = 0). ' + v('b') + ' = ?', ans: [b], hint: 'Put ' + X + ' = 0 into the equation.',
            why: eq(Y + ' = ' + num(m) + '(0)' + plus(b)) + eq(Y + ' = ' + num(b)) + 'The line crosses the y-axis at (0, ' + num(b) + ').',
            trap: [{ v: [-b / m].filter(function (w) { return !close(w, b); }), say: 'That is the x-intercept (where ' + Y + ' = 0). ' + v('b') + ' is where ' + X + ' = 0.' }, { v: [-b], say: 'Keep the sign: ' + plus(b).trim() + ' means ' + v('b') + ' = ' + num(b) + '.' }] },
          { kind: 'decide', key: 'lf-eval', type: 'mc', q: '(b) How do you find ' + Y + ' when ' + X + ' = ' + num(k) + '?', choices: d4.choices, ans: d4.ans, trap: d4.trap,
            hint: 'The equation turns any ' + X + ' into its ' + Y + '.', why: 'Replace ' + X + ' with ' + par(k) + ' and work it out.' },
          { kind: 'do', type: 'num', final: 1, lab: Y + ' =', ownq: '(b) ' + Y + ' when ' + X + ' = ' + num(k), q: Y + ' = ' + num(m) + '(' + num(k) + ')' + plus(b) + ' = ?', ans: [yk], hint: 'Multiply first: ' + num(m) + ' × ' + par(k) + ' = ' + num(m * k) + '.',
            why: eq(Y + ' = ' + num(m) + '(' + num(k) + ')' + plus(b)) + eq(Y + ' = ' + num(m * k) + plus(b)) + eq(Y + ' = ' + num(yk)), trap: { v: [m * k - b, m + k + b].filter(function (w) { return w !== yk; }), say: 'Multiply ' + num(m) + ' × ' + par(k) + ' first, then' + plus(b) + '.' } }
        ],
        verify: function () { return close(m * 0 + b, b) && close((yk - b) / k, m) && close(m * (k + 1) + b - yk, m); }
      };
    }
    if (level === 2) {
      var c1 = R.i(1, 6), c2 = R.i(2, 5), c3 = R.i(1, 6);
      var LIN = [
        { f: function (x) { return c2 * (x - c1); }, h: Y + ' = ' + c2 + '(' + X + ' − ' + c1 + ')', why: 'Distribute: ' + Y + ' = ' + c2 + X + ' − ' + c2 * c1 + '. That is ' + Y + ' = ' + v('m') + X + ' + ' + v('b') + '.' },
        { f: function (x) { return (x + c1) / c2; }, h: Y + ' = ' + frac(X + ' + ' + c1, c2), why: 'It is ' + Y + ' = ' + frac(1, c2) + X + ' + ' + num(c1 / c2) + ': ' + X + ' is to the first power, so it is linear.' },
        { f: function (x) { return c3 - x; }, h: Y + ' = ' + c3 + ' − ' + X, why: 'It is ' + Y + ' = −' + X + ' + ' + c3 + ', with ' + v('m') + ' = −1 and ' + v('b') + ' = ' + c3 + '.' },
        { f: function (x) { return x / c2 + c1; }, h: Y + ' = ' + frac(X, c2) + ' + ' + c1, why: frac(X, c2) + ' is ' + frac(1, c2) + X + ': a slope of ' + frac(1, c2) + '.' }];
      var NON = [
        { f: function (x) { return x * x + c1; }, h: Y + ' = ' + X + '<sup>2</sup> + ' + c1, why: X + '<sup>2</sup> makes it a curve (a parabola), not a line.', say: X + ' is squared, so the changes in ' + Y + ' aren\'t constant: it curves.' },
        { f: function (x) { return c2 * 2 / x; }, h: Y + ' = ' + frac(c2 * 2, X), why: X + ' is in the denominator, so it is not of the form ' + v('m') + X + ' + ' + v('b') + '.', say: 'Dividing by ' + X + ' is not the same as multiplying it by a constant.' },
        { f: function (x) { return x * (x + c1); }, h: Y + ' = ' + X + '(' + X + ' + ' + c1 + ')', why: 'Distribute: ' + Y + ' = ' + X + '<sup>2</sup> + ' + c1 + X + '. The ' + X + '<sup>2</sup> makes it a curve.', say: 'Distribute first: ' + X + ' × ' + X + ' gives ' + X + '<sup>2</sup>.' },
        { f: function (x) { return Math.pow(c2, x); }, h: Y + ' = ' + c2 + '<sup>' + X + '</sup>', why: 'Here ' + X + ' is an exponent, so ' + Y + ' multiplies by ' + c2 + ' each step: it curves upward.', say: X + ' in the exponent makes ' + Y + ' multiply, not add, each step.' }];
      var isLin = R.f() < 0.45, pk = isLin ? R.pick(LIN) : R.pick(NON);
      var pl = mc(isLin ? 'Linear' : 'Not linear', [{ t: isLin ? 'Not linear' : 'Linear', say: isLin ? 'Rewrite it first: ' + pk.why : pk.say }], R);
      var Bs = R.pick([2, 3, 4]), bb = R.i(1, 6) * (R.f() < 0.4 ? -1 : 1), Cc = Bs * bb, Aa = R.i(1, 9) * (R.f() < 0.3 ? -1 : 1); if (Aa === Bs) Aa++;
      var mm = -Aa / Bs, SF = stdForm(Aa, Bs, Cc), mid = xT(Bs, Y) + ' = ' + xT(-Aa) + plus(Cc);
      var s1 = mc((Aa > 0 ? 'Subtract ' + xT(Aa) + ' from' : 'Add ' + xT(-Aa) + ' to') + ' both sides', [
        { t: (Aa > 0 ? 'Add ' + xT(Aa) + ' to' : 'Subtract ' + xT(-Aa) + ' from') + ' both sides', say: 'That doubles the ' + X + '-term instead of removing it. Use the inverse.' },
        { t: 'Divide the ' + Y + '-term by ' + Bs, say: 'First get the ' + Y + '-term alone on one side, then divide every term.' }], R);
      var s2 = mc(mid, [
        { t: xT(Bs, Y) + ' = ' + xT(Aa) + plus(Cc), say: 'Moving ' + xT(Aa) + ' to the other side changes its sign: subtract it from both sides.' },
        { t: xT(Bs, Y) + ' = ' + xT(-Aa) + plus(-Cc), say: num(Cc) + ' didn\'t move, so its sign stays the same.' }], R);
      var s3 = mc('Divide every term by ' + Bs, [
        { t: 'Divide only the ' + Y + '-term and ' + num(Cc) + ' by ' + Bs, say: 'Every term gets divided, the ' + X + '-term too, or the sides stop being equal.' },
        { t: 'Subtract ' + Bs + ' from both sides', say: xT(Bs, Y) + ' means ' + Bs + ' times ' + Y + '. Undo multiplying with dividing.' }], R);
      return {
        q: 'Part 1: Is ' + pk.h + ' a linear function?<br>Part 2: Give the slope and the y-intercept of ' + SF + '.',
        fig: { manip: { m: 1, b: 0, hideStill: true } },
        steps: [
          { kind: 'decide', key: 'lf-lin-test', type: 'mc', q: 'Part 1: what makes an equation a linear function?', choices: ['It can be written ' + Y + ' = ' + v('m') + X + ' + ' + v('b') + ': ' + X + ' only to the first power, never squared, in an exponent or in a denominator', 'It has an ' + X + ' and a ' + Y + ' in it', 'All its numbers are whole numbers'], ans: 0,
            trap: [{ choice: 1, say: Y + ' = ' + X + '<sup>2</sup> has both, but it is a curve.' }, { choice: 2, say: Y + ' = ' + frac(1, 2) + X + ' is linear even with a fraction.' }],
            hint: 'Linear means the graph is a straight line: ' + Y + ' changes by the same amount for each step in ' + X + '.', why: 'Linear: ' + Y + ' = ' + v('m') + X + ' + ' + v('b') + ', with ' + X + ' to the first power only.' },
          { kind: 'do', type: 'mc', final: 1, q: 'Part 1: Is ' + pk.h + ' linear?', choices: pl.choices, ans: pl.ans, trap: pl.trap, hint: 'Rewrite it if you can. Is ' + X + ' squared, in an exponent or in a denominator?', why: (isLin ? 'Linear. ' : 'Not linear. ') + pk.why },
          { kind: 'decide', key: 'lf-std-1', type: 'mc', q: 'Part 2: to find ' + v('m') + ' and ' + v('b') + ', get ' + Y + ' alone. What do you do first to ' + SF + '?', choices: s1.choices, ans: s1.ans, trap: s1.trap,
            hint: 'Move the ' + X + '-term to the other side, using the inverse.', why: 'Get the ' + Y + '-term alone: ' + (Aa > 0 ? 'subtract ' + xT(Aa) + ' from' : 'add ' + xT(-Aa) + ' to') + ' both sides.' },
          { kind: 'do', type: 'mc', q: 'What does it look like now?', choices: s2.choices, ans: s2.ans, trap: s2.trap, hint: 'The ' + X + '-term changes sign. The ' + num(Cc) + ' stays.', why: eq(mid) },
          { kind: 'decide', key: 'lf-std-2', type: 'mc', q: 'Now ' + mid + '. What gets ' + Y + ' alone?', choices: s3.choices, ans: s3.ans, trap: s3.trap,
            hint: Y + ' is multiplied by ' + Bs + '. Undo it on every term.', why: 'Divide every term by ' + Bs + '.' },
          { kind: 'do', type: 'num', final: 1, lab: 'slope ' + v('m') + ' =', q: Y + ' = ' + frac(xT(-Aa), Bs) + ' + ' + frac(num(Cc), Bs) + '. The slope ' + v('m') + ' = ?', ans: [mm], hint: 'Divide ' + num(-Aa) + ' by ' + Bs + '. A fraction is fine.',
            why: eq(v('m') + ' = ' + frac(num(-Aa), Bs)) + (gcd(Aa, Bs) > 1 ? eq(v('m') + ' = ' + num(mm)) : ''), trap: [{ v: [-Aa], say: 'Divide every term by ' + Bs + ', the ' + X + '-term too.' }, { v: [Aa / Bs], say: 'The ' + X + '-term changed sign when it moved: ' + num(-Aa) + ' ÷ ' + Bs + '.' }] },
          { kind: 'do', type: 'num', final: 1, lab: 'y-intercept ' + v('b') + ' =', q: 'The y-intercept ' + v('b') + ' = ' + num(Cc) + ' ÷ ' + Bs + ' = ?', ans: [bb], hint: 'Divide ' + num(Cc) + ' by ' + Bs + '.',
            why: eq(line(mm, bb)) + 'Check: (0, ' + num(bb) + ') in ' + SF + ': ' + Bs + '(' + num(bb) + ') = ' + num(Cc) + ' ✓', trap: [{ v: [Cc], say: 'Divide every term by ' + Bs + ', ' + num(Cc) + ' too.' }, { v: [Cc / Aa].filter(function (w) { return !close(w, bb); }), say: 'That is where the line crosses the x-axis. ' + v('b') + ' is where it crosses the y-axis.' }] }
        ],
        verify: function () { var x1 = 2, x2 = -3; return close(Aa * x1 + Bs * (mm * x1 + bb), Cc) && close(Aa * x2 + Bs * (mm * x2 + bb), Cc) && close(pk.f(3) - 2 * pk.f(2) + pk.f(1), 0) === isLin; }
      };
    }
    // level 3: linear or not, from a table with uneven x steps
    var x0 = R.i(-2, 1), steps = shuffle([1, 2, 3, R.pick([1, 2])], R); if (steps[0] === steps[1]) steps = [steps[1] === 1 ? 2 : 1].concat(steps.slice(1));
    var xs = [x0]; steps.forEach(function (s) { xs.push(xs[xs.length - 1] + s); });
    var lin3 = R.f() < 0.5, m3 = R.pick([2, 3, -2, 4, -1, 5]), c0 = R.i(-4, 6), dY = R.pick([3, 4, 5, -3, 2]);
    var ys = xs.map(function (x, i) { return lin3 ? m3 * x + c0 : c0 + dY * i; });
    var r1 = (ys[1] - ys[0]) / (xs[1] - xs[0]), r2 = (ys[2] - ys[1]) / (xs[2] - xs[1]);
    var tbl = '<table class="lf-ftab" aria-label="Table of values"><tr><th>x</th>' + xs.map(function (x) { return '<td>' + num(x) + '</td>'; }).join('') + '</tr><tr><th>y</th>' + ys.map(function (y) { return '<td>' + num(y) + '</td>'; }).join('') + '</tr></table>';
    var RATE = frac(RISE('change in ' + Y), RUN('change in ' + X));
    var dd = mc('The rate ' + RATE + ' between pairs of columns', [
      { t: 'Just the change in ' + Y + ' from column to column', say: 'The ' + X + '-steps are uneven, so equal changes in ' + Y + ' don\'t mean a constant rate. Divide by the change in ' + X + '.' },
      { t: 'Whether the ' + Y + '-values are all positive', say: 'Signs don\'t decide it. Compare the rate of change.' }], R);
    var fin = mc(lin3 ? 'Linear: the rate is the same between every pair of columns' : 'Not linear: the rate changes', [
      { t: lin3 ? 'Not linear: the rate changes' : 'Linear: the rate is the same between every pair of columns', say: lin3 ? 'Work out every rate: they are all ' + num(m3) + '.' : 'The rates are ' + num(r1) + ' and ' + num(r2) + ': not the same.' },
      { t: 'Linear: ' + Y + ' goes up by the same amount every column', say: lin3 ? Y + ' does not go up evenly here, but the rate is constant, so it IS linear for a different reason.' : 'Trap: the ' + X + '-steps are uneven, so the same change in ' + Y + ' is a different rate.' }], R);
    var allRates = []; for (var j = 1; j < xs.length; j++) allRates.push((ys[j] - ys[j - 1]) / (xs[j] - xs[j - 1]));
    return {
      q: 'Is the relationship in this table linear? Find the rate of change between the first two columns and between the second and third.',
      fig: { html: tbl },
      steps: [
        { kind: 'decide', key: 'lf-uneven', type: 'mc', q: 'The ' + X + '-values don\'t go up evenly. What should you compare?', choices: dd.choices, ans: dd.ans, trap: dd.trap,
          hint: 'A line has one slope everywhere: ' + RATE + ' is the same between any two points.', why: 'Compare ' + RATE + ' for each pair. Linear means the rate is constant.' },
        { kind: 'do', type: 'num', final: 1, lab: 'Rate, columns 1 to 2 =', q: 'From (' + num(xs[0]) + ', ' + num(ys[0]) + ') to (' + num(xs[1]) + ', ' + num(ys[1]) + '): rate = ?', ans: [r1],
          hint: 'Change in ' + Y + ': ' + num(ys[1]) + ' − ' + par(ys[0]) + '. Change in ' + X + ': ' + num(xs[1]) + ' − ' + par(xs[0]) + '.', why: eq('rate = ' + frac(RISE(num(ys[1]) + ' − ' + par(ys[0])), RUN(num(xs[1]) + ' − ' + par(xs[0])))) + eq('rate = ' + frac(RISE(num(ys[1] - ys[0])), RUN(num(xs[1] - xs[0])))) + (close(xs[1] - xs[0], 1) || gcd(ys[1] - ys[0], xs[1] - xs[0]) === 1 ? '' : eq('rate = ' + num(r1))),
          trap: { v: [ys[1] - ys[0], (xs[1] - xs[0]) / (ys[1] - ys[0] || 1)].filter(function (w) { return !close(w, r1); }), say: 'Divide the change in ' + Y + ' by the change in ' + X + ' (rise over run).' } },
        { kind: 'do', type: 'num', final: 1, lab: 'Rate, columns 2 to 3 =', q: 'From (' + num(xs[1]) + ', ' + num(ys[1]) + ') to (' + num(xs[2]) + ', ' + num(ys[2]) + '): rate = ?', ans: [r2],
          hint: 'Same again: change in ' + Y + ' over change in ' + X + '.', why: eq('rate = ' + frac(RISE(num(ys[2] - ys[1])), RUN(num(xs[2] - xs[1])))) + (close(xs[2] - xs[1], 1) || gcd(ys[2] - ys[1], xs[2] - xs[1]) === 1 ? '' : eq('rate = ' + num(r2))),
          trap: { v: [ys[2] - ys[1]].filter(function (w) { return !close(w, r2); }), say: 'The ' + X + '-step here is ' + num(xs[2] - xs[1]) + ', so divide by it.' } },
        { kind: 'do', type: 'mc', final: 1, q: 'Check the other columns the same way. Is the relationship linear?', ownq: 'Is the relationship linear?', choices: fin.choices, ans: fin.ans, trap: fin.trap,
          hint: 'Is the rate the same for every pair of columns?', why: 'The rates are ' + allRates.map(num).join(', ') + '. ' + (lin3 ? 'All the same, so it is linear: ' + line(m3, c0) + '.' : 'They change, so it is not linear, even though ' + Y + ' goes up by the same amount each column.') }
      ],
      verify: function () { var same = true; for (var k = 2; k < xs.length; k++) if ((ys[k] - ys[k - 1]) * (xs[1] - xs[0]) !== (ys[1] - ys[0]) * (xs[k] - xs[k - 1])) same = false; return same === lin3; }
    };
  }

  function wrapWhys(g) { return function (level, R) { var p = g(level, R); p.steps.forEach(function (s) { if (s.why) s.why = '<div>' + s.why + '</div>'; }); return p; }; }
  SK[ID] = {
    id: ID, area: 'OA', name: 'Linear functions y = mx + b', full: 'Linear functions: ' + Y + ' = ' + v('m') + X + ' + ' + v('b'),
    manip: manip, gen: wrapWhys(gen),
    hook: {
      q: 'Each table goes up in steps of 1 in ' + X + '. Which one will graph as a straight line?<br>' +
        '<table class="lf-ftab"><tr><th>x</th><td>0</td><td>1</td><td>2</td><td>3</td></tr><tr><th>A</th><td>1</td><td>3</td><td>5</td><td>7</td></tr><tr><th>B</th><td>1</td><td>2</td><td>5</td><td>10</td></tr><tr><th>C</th><td>1</td><td>2</td><td>4</td><td>8</td></tr></table>',
      choices: ['Table A', 'Table B', 'Table C'], ans: 0,
      after: 'Table A: ' + Y + ' goes up by 2 every time ' + X + ' goes up by 1, the same amount each time, so the points line up. That is a <b>linear function</b>: ' + Y + ' = 2' + X + ' + 1. B is ' + X + '<sup>2</sup> + 1 and C doubles: both curve.'
    },
    notes: [
      { text: 'In ' + Y + ' = ' + v('m') + X + ' + ' + v('b') + ', ' + v('m') + ' is the slope and ' + v('b') + ' is where the line crosses the y-axis. Slide ' + v('m') + ' and ' + v('b') + ' to make ' + line(2, -3) + '.',
        manip: { m: 1, b: 0 },
        blank: { type: 'manip', check: function (s) { return close(s.m, 2) && close(s.b, -3); }, ans: 'm = 2, b = −3', fill: function (mp) { mp.set({ m: 2, b: -3 }); }, no: 'Slide m to 2 and b to −3 (or drag the yellow point down to −3).' },
        keep: Y + ' = ' + v('m') + X + ' + ' + v('b') + ': ' + v('m') + ' is the slope, ' + v('b') + ' is the y-intercept.' },
      { text: 'Look at the table and the staircase for ' + line(2, -3) + ': each time ' + X + ' goes up 1, ' + Y + ' changes by the same amount.',
        manip: { m: 2, b: -3 },
        blank: { type: 'type', text: 'When x goes up 1, y goes up {{0}}', ans: [2], no: 'Read down the y column: −5, −3, −1, 1, 3. Each step is + 2.' },
        keep: 'Linear: ' + Y + ' changes by the same amount, ' + v('m') + ' = {{0}}, each time ' + X + ' goes up 1 (' + RUN('run 1') + ', ' + RISE('rise 2') + ').' },
      { text: 'The y-intercept is the point on the line where ' + X + ' = 0 (the shaded row of the table).',
        blank: { type: 'type', text: 'For y = 2x − 3, the y-intercept is (0, {{0}})', ans: [-3], no: 'Put x = 0: y = 2(0) − 3 = −3.' },
        keep: 'y-intercept: put ' + X + ' = 0. For ' + line(2, -3) + ' it is (0, {{0}}).' },
      { text: 'Leo says ' + v('b') + ' is where the line crosses the <b>x</b>-axis. True or false?',
        blank: { type: 'choose', choices: ['True', 'False: b is where it crosses the y-axis, where x = 0'], fmt: true, ans: 1, no: 'For ' + line(2, -3) + ', ' + v('b') + ' = −3 and the line passes (0, −3), on the y-axis. It crosses the x-axis at ' + frac(3, 2) + '.' },
        keep: 'Trap: ' + v('b') + ' is the <b>y</b>-intercept, not the x-intercept.' },
      { text: 'Linear means ' + X + ' only to the first power: never squared, in an exponent or in a denominator. Which is linear?',
        blank: { type: 'choose', choices: [Y + ' = 3' + X + ' − 1', Y + ' = ' + X + '<sup>2</sup> + 1', Y + ' = ' + frac(4, X)], ans: 0, no: X + '<sup>2</sup> and ' + frac(4, X) + ' both make curves. ' + Y + ' = 3' + X + ' − 1 has ' + v('m') + ' = 3 and ' + v('b') + ' = −1.' },
        keep: 'Linear: ' + Y + ' = 3' + X + ' − 1. Not linear: ' + Y + ' = ' + X + '<sup>2</sup> + 1 and ' + Y + ' = ' + frac(4, X) + '.' },
      { text: '4' + X + ' + 2' + Y + ' = 10 is linear too, but ' + v('m') + ' and ' + v('b') + ' are hidden. Get ' + Y + ' alone: first subtract 4' + X + ' from both sides.',
        blank: { type: 'choose', choices: ['2y = −4x + 10', '2y = 4x + 10', '2y = −4x − 10'], fmt: true, ans: 0, no: 'Subtracting 4' + X + ' leaves −4' + X + ' on the right. The 10 doesn\'t move, so it stays + 10.' },
        keep: '4' + X + ' + 2' + Y + ' = 10 → subtract 4' + X + ' → 2' + Y + ' = −4' + X + ' + 10.' },
      { text: 'Then divide by 2. Ava writes ' + Y + ' = −4' + X + ' + 5. What went wrong?',
        blank: { type: 'choose', choices: ['Nothing: y = −4x + 5 is right', 'She divided only the 10. Divide every term: y = −2x + 5'], fmt: true, ans: 1, no: 'Every term is divided by 2: −4' + X + ' ÷ 2 = −2' + X + '.' },
        keep: 'Trap: divide <b>every</b> term. 2' + Y + ' = −4' + X + ' + 10 → ' + line(-2, 5) + ', so ' + v('m') + ' = −2 and ' + v('b') + ' = 5.' },
      { text: 'Check it on the grid: make ' + line(-2, 5) + ' match the dashed line.',
        manip: { m: 1, b: 0, target: { m: -2, b: 5 } },
        blank: { type: 'manip', check: function (s) { return close(s.m, -2) && close(s.b, 5); }, ans: 'm = −2, b = 5', fill: function (mp) { mp.set({ m: -2, b: 5 }); }, no: 'Slide m to −2 and b to 5.' },
        keep: line(-2, 5) + ' crosses the y-axis at (0, 5) and goes ' + RISE('down 2') + ' for every ' + RUN('1 across') + '.' },
      { text: 'Careful when ' + X + ' doesn\'t go up evenly. In this table ' + Y + ' goes up 2 each column. Is it linear?<br><table class="lf-ftab"><tr><th>x</th><td>0</td><td>1</td><td>3</td></tr><tr><th>y</th><td>1</td><td>3</td><td>5</td></tr></table>',
        blank: { type: 'choose', choices: ['Linear: y goes up 2 each time', 'Not linear: the rates are 2/1 = 2 and then 2/2 = 1'], ans: 1, no: 'From x = 1 to 3 is a run of 2, so the rate is ' + frac(2, 2) + ' = 1, not 2.' },
        keep: 'Uneven ' + X + '-steps: compare ' + frac(RISE('change in ' + Y), RUN('change in ' + X)) + ', not just the change in ' + Y + '.' }
    ],
    example: {
      q: 'Find the slope and the y-intercept of 6' + X + ' + 3' + Y + ' = 12.',
      fig: { manip: { m: 1, b: 0, target: { m: -2, b: 4 }, stairs: false } },
      steps: [
        { type: 'mc', q: 'What do you do first?', choices: ['Subtract 6x from both sides', 'Add 6x to both sides', 'Divide only 3y by 3'], ans: 0 },
        { type: 'num', q: '3' + Y + ' = ?' + X + ' + 12. What is the coefficient of ' + X + '?', ans: [-6] },
        { type: 'mc', q: 'Now 3' + Y + ' = −6' + X + ' + 12. What next?', choices: ['Divide every term by 3', 'Divide only the 12 by 3', 'Subtract 3 from both sides'], ans: 0 },
        { type: 'num', q: 'The slope ' + v('m') + ' = ?', ans: [-2] },
        { type: 'num', q: 'The y-intercept ' + v('b') + ' = ?', ans: [4] }
      ],
      whys: ['Get the ' + Y + '-term alone: take 6' + X + ' off both sides.',
        EQ('3' + Y + ' = −6' + X + ' + 12'),
        'Every term is divided by 3, so ' + Y + ' is alone.',
        EQ(Y + ' = ' + frac('−6' + X, 3) + ' + ' + frac(12, 3)) + EQ(line(-2, 4)) + 'So ' + v('m') + ' = −2.',
        v('b') + ' = 4: the line crosses the y-axis at (0, 4). Check: 6(0) + 3(4) = 12 ✓ (Slide the grid to match the dashed line.)']
    },
    summaryTitle: 'Linear functions y = mx + b'
  };
})();
