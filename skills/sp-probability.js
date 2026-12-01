/* Skill: The probability scale and experimental probability (sp-probability).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a likelihood scale and a coin / spinner
   simulator, guided practice in decide / do steps, then On your own. Problems are generated fresh each time; every
   answer is computed and then checked a second way (by listing the trials one by one and counting) before it is used. */
(function () {
  'use strict';
  var ID = 'sp-probability';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var v = function (s) { return '<i class="mv">' + s + '</i>'; };
  var fr = function (a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; };
  var Pr = function (x) { return v('P') + '(' + x + ')'; };
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function low(n, d) { var g = gcd(n, d); return [n / g, d / g]; }
  function frl(n, d) { var r = low(n, d); return r[1] === 1 ? String(r[0]) : fr(r[0], r[1]); }
  function askFmt(n, d) { var q = low(n, d)[1]; while (q % 2 === 0) q /= 2; while (q % 5 === 0) q /= 5; return q === 1 ? '(lowest terms or a decimal)' : '(type a fraction in lowest terms, like 3/8)'; }
  function dec(x) { return String(+x.toFixed(4)); }

  var CSS = [
    '.spb-manip{margin:10px 0;max-width:600px}',
    '.spb-svg{width:100%;height:auto;display:block;background:var(--paper,#F7F3E3);border-radius:12px;touch-action:none;-webkit-user-select:none;user-select:none;margin-bottom:8px}',
    '.spb-ax{stroke:#2A2638;stroke-width:2.5}',
    '.spb-tk{stroke:#2A2638;stroke-width:1.5}',
    '.spb-gl{stroke:#CFC7B0;stroke-width:1}',
    '.spb-n{font:600 13px var(--ui,system-ui,sans-serif);fill:#2A2638}',
    '.spb-w{font:700 12.5px var(--ui,system-ui,sans-serif);fill:#4A4560}',
    '.spb-zone{opacity:.9}',
    '.spb-mk{fill:#FFC94A;stroke:#1B1A22;stroke-width:2;cursor:ew-resize}',
    '.spb-mk:focus{outline:none;stroke:#C2361F;stroke-width:3.5}',
    '.spb-mt{font:800 13px var(--ui,system-ui,sans-serif);fill:#1B1A22;text-anchor:middle}',
    '.spb-pt{fill:#1F5FA8;stroke:#fff;stroke-width:1.5}',
    '.spb-pl{font:700 12px var(--ui,system-ui,sans-serif);fill:#1F4F86}',
    '.spb-line{fill:none;stroke:#1F5FA8;stroke-width:2.5}',
    '.spb-th{stroke:#C2361F;stroke-width:2;stroke-dasharray:7 5}',
    '.spb-tt{font:700 12px var(--ui,system-ui,sans-serif);fill:#C2361F}',
    '.spb-coin{fill:#E9C46A;stroke:#7A5A12;stroke-width:3}',
    '.spb-face{font:800 34px var(--ui,system-ui,sans-serif);fill:#5A3F06;text-anchor:middle;dominant-baseline:central}',
    '.spb-sec{stroke:#1B1A22;stroke-width:2}',
    '.spb-sl{font:700 12px var(--ui,system-ui,sans-serif);fill:#1B1A22;text-anchor:middle;dominant-baseline:central}',
    '.spb-arrow{fill:#1B1A22}',
    '.spb-read{font-size:15px;margin-top:4px;min-height:1.3em;line-height:1.7}',
    '.spb-btns{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}',
    '.spb-tip{font-size:13px;color:var(--muted);margin-top:4px}',
    '.spb-tbl{border-collapse:collapse;background:var(--paper,#F7F3E3);color:#1B1A22;border-radius:10px;overflow:hidden;font:600 16px var(--ui,system-ui,sans-serif);margin:4px 0}',
    '.spb-tbl caption{caption-side:top;text-align:left;font:700 14px var(--ui,system-ui,sans-serif);color:var(--ink,#fff);padding:0 0 6px}',
    '.spb-tbl th,.spb-tbl td{border:1.5px solid #C9C0A6;padding:7px 16px;text-align:center}',
    '.spb-tbl th{background:#ECE4CC}'
  ].join('\n');
  function css() { if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return; var s = document.createElement('style'); s.id = 'sk-' + ID; s.textContent = CSS; document.head.appendChild(s); }

  function word(p) { return p <= 1e-9 ? 'impossible' : p >= 1 - 1e-9 ? 'certain' : Math.abs(p - 0.5) < 1e-9 ? 'equally likely' : p < 0.5 ? 'unlikely' : 'likely'; }

  /* ---------------- the manipulative: a likelihood scale and a trial simulator ----------------
     cfg: { scale (show the 0 to 1 scale), p (marker), drag (move the marker), pts: [{ v, lab }] (labelled events on the scale),
            sim: { kind: 'coin' | 'spinner', ev (the outcome counted), sectors: [{ lab, n, col }] (spinner), theory (draw the
            theoretical line) }, tally: { cap, rows: [[outcome, count], …] } (a results table), seed, still, noRead } */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', still = !!cfg.still, noRead = !!cfg.noRead || still, locked = false;
    var st = { p: cfg.p == null ? 0.5 : cfg.p, trials: 0, hits: 0, last: -1, hist: [] }, seed = cfg.seed || 20261201;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    function sv(tag, at, txt) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; return e; }
    function h(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
    var node = h('div', 'spb-manip'), read = h('div', 'spb-read'); read.setAttribute('aria-live', 'polite');
    var drag = !!cfg.drag && !still;

    // the scale
    var scale = null, SW = 560, SL = 40, SR = 520, SY = 62;
    function SX(p) { return SL + p * (SR - SL); }
    if (cfg.scale) { scale = sv('svg', { 'class': 'spb-svg', viewBox: '0 0 ' + SW + ' ' + (cfg.pts ? 128 : 108), role: drag ? 'group' : 'img' }); node.appendChild(scale); }
    function drawScale() {
      if (!scale) return;
      while (scale.firstChild) scale.removeChild(scale.firstChild);
      var cols = ['#F4B7AE', '#F9D9A6', '#E7E3D3', '#C9E6C0', '#A8D8A0'];
      scale.appendChild(sv('rect', { 'class': 'spb-zone', x: SL, y: SY - 10, width: (SR - SL) / 2, height: 20, fill: '#F6CFC8' }));
      scale.appendChild(sv('rect', { 'class': 'spb-zone', x: SX(0.5), y: SY - 10, width: (SR - SL) / 2, height: 20, fill: '#CDE8C6' }));
      scale.appendChild(sv('line', { 'class': 'spb-ax', x1: SL, y1: SY, x2: SR, y2: SY }));
      [[0, '0', 'Impossible'], [0.25, '0.25', 'Unlikely'], [0.5, '0.5', 'Equally likely'], [0.75, '0.75', 'Likely'], [1, '1', 'Certain']].forEach(function (t) {
        scale.appendChild(sv('line', { 'class': 'spb-tk', x1: SX(t[0]), y1: SY - 14, x2: SX(t[0]), y2: SY + 14 }));
        scale.appendChild(sv('text', { 'class': 'spb-n', x: SX(t[0]), y: SY + 32, 'text-anchor': 'middle' }, t[1]));
        scale.appendChild(sv('text', { 'class': 'spb-w', x: SX(t[0]), y: SY - 24, 'text-anchor': t[0] === 0 ? 'start' : t[0] === 1 ? 'end' : 'middle', dx: t[0] === 0 ? -14 : t[0] === 1 ? 14 : 0 }, t[2]));
      });
      (cfg.pts || []).forEach(function (q, i) {
        scale.appendChild(sv('circle', { 'class': 'spb-pt', cx: SX(q.v), cy: SY, r: 7 }));
        scale.appendChild(sv('text', { 'class': 'spb-pl', x: SX(q.v), y: SY + 52, 'text-anchor': q.v === 0 ? 'start' : q.v === 1 ? 'end' : 'middle', dx: q.v === 0 ? -16 : q.v === 1 ? 16 : 0 }, q.lab));
      });
      if (cfg.p != null || drag) {
        var x = SX(st.p);
        var mk = sv('path', { 'class': 'spb-mk', d: 'M' + x + ' ' + (SY + 4) + ' l-11 -20 h22 z', tabindex: drag && !locked ? '0' : '-1', role: 'slider', 'aria-valuemin': 0, 'aria-valuemax': 1, 'aria-valuenow': st.p,
          'aria-label': 'Probability marker at ' + dec(st.p) + ', ' + word(st.p) + '. Left and right arrows move it by 0.05.' });
        if (drag && !locked) mk.addEventListener('keydown', function (e) {
          var d = { ArrowRight: 0.05, ArrowUp: 0.05, ArrowLeft: -0.05, ArrowDown: -0.05, PageUp: 0.25, PageDown: -0.25 }[e.key];
          if (e.key === 'Home') d = -1; if (e.key === 'End') d = 1; if (d == null) return;
          e.preventDefault(); set({ p: st.p + d }); var m2 = scale.querySelector('.spb-mk'); if (m2) m2.focus();
        });
        scale.appendChild(mk);
      }
    }
    if (scale && drag) {
      var dragging = false;
      var at = function (e) { var r = scale.getBoundingClientRect(); return ((e.clientX - r.left) * SW / r.width - SL) / (SR - SL); };
      scale.addEventListener('pointerdown', function (e) { if (locked) return; dragging = true; scale.setPointerCapture(e.pointerId); set({ p: at(e) }); e.preventDefault(); });
      scale.addEventListener('pointermove', function (e) { if (dragging) set({ p: at(e) }); });
      scale.addEventListener('pointerup', function () { dragging = false; var m2 = scale.querySelector('.spb-mk'); if (m2) m2.focus(); });
    }

    // the simulator: a coin or a spinner, and the running experimental probability against the number of trials
    var sim = cfg.sim, simSvg = null, secs = null, pEv = 0, evIdx = 0;
    if (sim) {
      secs = sim.kind === 'coin' ? [{ lab: 'Heads', n: 1 }, { lab: 'Tails', n: 1 }] : sim.sectors;
      var tot = secs.reduce(function (a, s) { return a + s.n; }, 0); evIdx = Math.max(0, secs.map(function (s) { return s.lab; }).indexOf(sim.ev || secs[0].lab)); pEv = secs[evIdx].n / tot;
      simSvg = sv('svg', { 'class': 'spb-svg', viewBox: '0 0 560 220', role: 'img' }); node.appendChild(simSvg);
    }
    var CX0 = 196, CX1 = 540, CY0 = 22, CY1 = 178;
    function drawSim() {
      if (!simSvg) return;
      while (simSvg.firstChild) simSvg.removeChild(simSvg.firstChild);
      var tot = secs.reduce(function (a, s) { return a + s.n; }, 0), i;
      if (sim.kind === 'coin') {
        simSvg.appendChild(sv('circle', { 'class': 'spb-coin', cx: 86, cy: 100, r: 58 }));
        simSvg.appendChild(sv('text', { 'class': 'spb-face', x: 86, y: 100 }, st.last < 0 ? '?' : st.last === 0 ? 'H' : 'T'));
      } else {
        var a0 = -Math.PI / 2, cx = 86, cy = 100, r = 66;
        secs.forEach(function (s) {
          var a1 = a0 + s.n / tot * 2 * Math.PI, big = a1 - a0 > Math.PI ? 1 : 0;
          simSvg.appendChild(sv('path', { 'class': 'spb-sec', fill: s.col || '#ddd', d: 'M' + cx + ' ' + cy + ' L' + (cx + r * Math.cos(a0)) + ' ' + (cy + r * Math.sin(a0)) + ' A' + r + ' ' + r + ' 0 ' + big + ' 1 ' + (cx + r * Math.cos(a1)) + ' ' + (cy + r * Math.sin(a1)) + ' Z' }));
          var am = (a0 + a1) / 2; simSvg.appendChild(sv('text', { 'class': 'spb-sl', x: cx + r * 0.62 * Math.cos(am), y: cy + r * 0.62 * Math.sin(am) }, s.lab));
          s.a0 = a0; s.a1 = a1; a0 = a1;
        });
        var ang = st.last < 0 ? -Math.PI / 2 : st.ang;
        simSvg.appendChild(sv('path', { 'class': 'spb-arrow', d: 'M' + (cx + 50 * Math.cos(ang)) + ' ' + (cy + 50 * Math.sin(ang)) + ' L' + (cx + 7 * Math.cos(ang + 1.6)) + ' ' + (cy + 7 * Math.sin(ang + 1.6)) + ' L' + (cx + 7 * Math.cos(ang - 1.6)) + ' ' + (cy + 7 * Math.sin(ang - 1.6)) + ' Z' }));
        simSvg.appendChild(sv('circle', { cx: cx, cy: cy, r: 5, fill: '#1B1A22' }));
      }
      // the chart: experimental probability (y, 0 to 1) after each trial (x)
      var maxT = [10, 20, 50, 100, 200, 500, 1000, 2000].filter(function (m) { return m >= st.trials; })[0] || 2000;
      var X = function (t) { return CX0 + t / maxT * (CX1 - CX0); }, Y = function (p) { return CY1 - p * (CY1 - CY0); };
      [0, 0.25, 0.5, 0.75, 1].forEach(function (p) {
        simSvg.appendChild(sv('line', { 'class': 'spb-gl', x1: CX0, y1: Y(p), x2: CX1, y2: Y(p) }));
        simSvg.appendChild(sv('text', { 'class': 'spb-n', x: CX0 - 8, y: Y(p) + 4, 'text-anchor': 'end' }, String(p)));
      });
      simSvg.appendChild(sv('line', { 'class': 'spb-ax', x1: CX0, y1: CY1, x2: CX1, y2: CY1 }));
      simSvg.appendChild(sv('line', { 'class': 'spb-ax', x1: CX0, y1: CY1, x2: CX0, y2: CY0 - 4 }));
      simSvg.appendChild(sv('text', { 'class': 'spb-n', x: CX0, y: CY1 + 18, 'text-anchor': 'middle' }, '0'));
      simSvg.appendChild(sv('text', { 'class': 'spb-n', x: CX1, y: CY1 + 18, 'text-anchor': 'middle' }, String(maxT)));
      simSvg.appendChild(sv('text', { 'class': 'spb-w', x: (CX0 + CX1) / 2, y: CY1 + 34, 'text-anchor': 'middle' }, 'number of trials'));
      if (sim.theory && !noRead) {
        simSvg.appendChild(sv('line', { 'class': 'spb-th', x1: CX0, y1: Y(pEv), x2: CX1, y2: Y(pEv) }));
        simSvg.appendChild(sv('text', { 'class': 'spb-tt', x: CX1 - 4, y: Y(pEv) - 6, 'text-anchor': 'end' }, 'theoretical'));
      }
      if (st.hist.length) {
        var step = Math.max(1, Math.floor(st.hist.length / 400)), pts = [];
        for (i = 0; i < st.hist.length; i += step) pts.push(X(i + 1) + ',' + Y(st.hist[i]));
        pts.push(X(st.hist.length) + ',' + Y(st.hist[st.hist.length - 1]));
        simSvg.appendChild(sv('polyline', { 'class': 'spb-line', points: pts.join(' ') }));
      }
      simSvg.setAttribute('aria-label', (sim.kind === 'coin' ? 'A coin' : 'A spinner with ' + secs.map(function (s) { return s.lab; }).join(', ')) + '. A graph of the experimental probability of ' + secs[evIdx].lab.toLowerCase() + ' after each trial.');
    }
    function trial(n) {
      if (locked) return;
      var tot = secs.reduce(function (a, s) { return a + s.n; }, 0);
      for (var k = 0; k < n && st.trials < 2000; k++) {
        var r = rnd() * tot, acc = 0, j = 0; for (; j < secs.length; j++) { acc += secs[j].n; if (r < acc) break; } j = Math.min(j, secs.length - 1);
        st.last = j; st.trials++; if (j === evIdx) st.hits++; st.hist.push(st.hits / st.trials);
        if (secs[j].a0 != null) st.ang = secs[j].a0 + (0.2 + 0.6 * rnd()) * (secs[j].a1 - secs[j].a0);
      }
      draw();
    }
    // a results table (for problems: counts only, never a probability)
    if (cfg.tally) {
      var tb = h('table', 'spb-tbl'), capn = h('caption', '', cfg.tally.cap || 'Results'); tb.appendChild(capn);
      var tr0 = h('tr'); ['Outcome', 'Count'].forEach(function (x) { var th = h('th', '', x); th.scope = 'col'; tr0.appendChild(th); }); tb.appendChild(tr0);
      cfg.tally.rows.forEach(function (rw) { var tr = h('tr'), th = h('th', '', rw[0]); th.scope = 'row'; tr.appendChild(th); tr.appendChild(h('td', '', String(rw[1]))); tb.appendChild(tr); });
      node.appendChild(tb);
    }
    var btns = h('div', 'spb-btns'), bs = [];
    if (sim && !still) {
      var verb = sim.kind === 'coin' ? 'Flip' : 'Spin';
      [[1, verb + ' 1'], [10, verb + ' 10'], [100, verb + ' 100']].forEach(function (x) { var b = h('button', 'btn small', x[1]); b.type = 'button'; b.onclick = function () { trial(x[0]); }; btns.appendChild(b); bs.push(b); });
      var rb = h('button', 'btn small', '↺ Start again'); rb.type = 'button'; rb.onclick = function () { set({ reset: true }); }; btns.appendChild(rb); bs.push(rb);
      node.appendChild(btns);
    }
    node.appendChild(read);
    if (drag) node.appendChild(h('div', 'spb-tip', 'Drag the yellow marker (or tab to it and use the arrow keys).'));
    function draw() {
      drawScale(); drawSim();
      if (noRead) { read.innerHTML = ''; return; }
      var bits = [];
      if (scale && (cfg.p != null || drag)) bits.push('Marker at <b>' + dec(st.p) + '</b>: <b>' + word(st.p) + '</b>');
      if (sim) {
        var evn = secs[evIdx].lab.toLowerCase(), unit = sim.kind === 'coin' ? 'flips' : 'spins';
        if (!st.trials) bits.push('No ' + unit + ' yet. Press a button to run trials.');
        else bits.push((st.last >= 0 ? 'Last: <b>' + secs[st.last].lab + '</b>. ' : '') + secs[evIdx].lab + ' <b>' + st.hits + '</b> times in <b>' + st.trials + '</b> ' + unit + '. Experimental ' + Pr(evn) + ' = ' + fr(st.hits, st.trials) + ' ≈ <b>' + (st.hits / st.trials).toFixed(2) + '</b>' + (sim.theory ? ' · theoretical ' + Pr(evn) + ' = ' + frl(secs[evIdx].n, secs.reduce(function (a, s) { return a + s.n; }, 0)) : ''));
      }
      read.innerHTML = bits.join('<br>');
    }
    function set(o) {
      if (locked) return;
      if (o.p != null) st.p = Math.max(0, Math.min(1, Math.round(o.p * 20) / 20));
      if (o.reset) { st.trials = 0; st.hits = 0; st.last = -1; st.hist = []; }
      if (o.run) trial(o.run); else draw();
    }
    draw();
    return { node: node, get: function () { return { p: st.p, trials: st.trials, hits: st.hits }; }, set: set, lock: function () { locked = true; bs.forEach(function (b) { b.disabled = true; }); draw(); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): place a decimal probability on the scale; experimental probability from a small number of trials.
     level 2 (Developed): the same with fractions, percents and impossible values (more than 1); compare experimental
     with theoretical. level 3 (Deep, stretch): predict counts over many trials from experimental results. */
  var CAT = ['Impossible', 'Unlikely', 'Equally likely', 'Likely', 'Certain', 'It can\'t be a probability'];
  function catOf(x) { return x > 1 + 1e-9 ? 5 : x <= 1e-9 ? 0 : x >= 1 - 1e-9 ? 4 : Math.abs(x - 0.5) < 1e-9 ? 2 : x < 0.5 ? 1 : 3; }
  var CTX = [
    { dev: 'A coin was flipped', tr: 'flips', ev: 'heads', oth: 'tails', evT: 'Heads', othT: 'Tails', th: [1, 2], cap: 'Coin' },
    { dev: 'A spinner with four equal sections (red, blue, green, yellow) was spun', tr: 'spins', ev: 'red', oth: 'not red', evT: 'Red', othT: 'Not red', th: [1, 4], cap: 'Spinner' },
    { dev: 'A number cube (1 to 6) was rolled', tr: 'rolls', ev: 'a 6', oth: 'not a 6', evT: 'Rolled a 6', othT: 'Did not roll a 6', th: [1, 6], cap: 'Number cube' },
    { dev: 'Maya took free throws at basketball', tr: 'shots', ev: 'a basket', oth: 'a miss', evT: 'Basket', othT: 'Miss', th: null, cap: 'Maya\'s free throws' },
    { dev: 'A plastic bottle was flipped', tr: 'flips', ev: 'landing upright', oth: 'falling over', evT: 'Landed upright', othT: 'Fell over', th: null, cap: 'Bottle flips' }
  ];
  function scaleSteps(level, R, en) {
    var pool;
    if (level === 1) pool = [[0, '0'], [1, '1'], [0.5, '0.5'], [0.1, '0.1'], [0.2, '0.2'], [0.25, '0.25'], [0.3, '0.3'], [0.7, '0.7'], [0.75, '0.75'], [0.8, '0.8'], [0.9, '0.9'], [0.15, '0.15'], [0.85, '0.85']];
    else pool = [[0.8, '0.8'], [0.2, '0.2'], [0.75, fr(3, 4)], [0.25, fr(1, 4)], [1 / 6, fr(1, 6)], [5 / 6, fr(5, 6)], [0.4, fr(2, 5)], [0.6, fr(3, 5)], [0.5, fr(1, 2)], [0.3, '30%'], [0.9, '90%'], [0.65, '65%'], [0.05, '5%'], [1, '100%'], [0, '0%'],
      [1.2, '1.2'], [1.25, fr(5, 4)], [1.3, '130%'], [1.5, fr(3, 2)]];
    var pk = R.pick(pool), x = pk[0], c = catOf(x), choices = level === 1 ? CAT.slice(0, 5) : CAT.slice();
    var trap = [];
    if (c === 1) trap.push({ choice: 3, say: 'It is less than ' + fr(1, 2) + ', so it is closer to 0 (impossible) than to 1.' });
    if (c === 3) trap.push({ choice: 1, say: 'It is more than ' + fr(1, 2) + ', so it is closer to 1 (certain) than to 0.' });
    if (c === 5) { trap.push({ choice: 4, say: 'Certain is exactly 1. Nothing can be more likely than certain, so a value above 1 is not a probability.' }); trap.push({ choice: 3, say: 'Look again: it is bigger than 1, and a probability is never more than 1.' }); }
    if (c === 1 || c === 3) trap.push({ choice: 2, say: 'Equally likely is exactly ' + fr(1, 2) + '. This value is not ' + fr(1, 2) + '.' });
    var asDec = c === 5 ? dec(x) : dec(x);
    return {
      x: x, c: c, txt: pk[1], steps: [
        { kind: 'decide', key: 'scale-how', type: 'mc', q: 'How do you decide how likely a probability of ' + pk[1] + ' is?', choices: ['Place it on the 0 to 1 scale and compare it with 0, ' + fr(1, 2) + ' and 1', 'The bigger the number, the more likely, with no limit', 'Compare it with 100: anything under 100 is unlikely'], ans: 0,
          trap: [{ choice: 1, say: 'There is a limit: a probability runs from 0 to 1, and 1 means certain.' }, { choice: 2, say: 'Probabilities are out of 1, not out of 100 (unless written as a percent).' }],
          hint: 'Picture the scale: 0 at one end, 1 at the other, ' + fr(1, 2) + ' in the middle.', why: 'Every probability sits on the scale from 0 (impossible) to 1 (certain), with ' + fr(1, 2) + ' (equally likely) in the middle.' },
        { kind: 'do', type: 'mc', final: 1, q: 'How likely is an event with a probability of ' + pk[1] + '?', choices: choices, ans: c, trap: trap,
          hint: (level === 1 ? 'Is it 0, 1 or exactly one half? If not, is it below or above one half?' : 'First write it as a decimal. Is it between 0 and 1?'),
          why: c === 5 ? en.eq((pk[1] === asDec ? '' : pk[1] + ' = ') + asDec + ' > 1') + 'A probability can never be more than 1 (certain), so this is not a probability.' : (pk[1] === asDec ? '' : en.eq(pk[1] + ' = ' + asDec)) + (c === 0 ? 'It is 0, so the event is impossible.' : c === 4 ? 'It is 1, so the event is certain.' : c === 2 ? 'It is exactly ' + fr(1, 2) + ': equally likely to happen or not.' : c === 1 ? asDec + ' < 0.5, closer to 0: unlikely.' : asDec + ' > 0.5, closer to 1: likely.') }
      ]
    };
  }
  function expSteps(cx, N, hits, en, final) {
    var oth = N - hits, r = low(hits, N), pAns = hits / N;
    return [
      { kind: 'decide', key: 'exp-top', type: 'mc', q: 'Which fraction is the experimental probability of ' + cx.ev + '?', choices: [fr(hits, N), fr(oth, N), fr(N, hits), fr(hits, oth)], ans: 0,
        trap: [{ choice: 1, say: 'That counts ' + cx.oth + '. The top is the number of times the event you want (' + cx.ev + ') happened.' }, { choice: 2, say: 'That is upside down, and more than 1. A probability is never more than 1.' }, { choice: 3, say: 'The bottom is the total number of trials, not the other outcome.' }],
        hint: 'Experimental probability = (times the event happened) over (total number of trials).', why: Pr('event') + ' = ' + fr('times it happened', 'total trials') },
      { kind: 'do', type: 'num', final: final ? 1 : 0, lab: 'Experimental ' + Pr(cx.ev) + ' =', q: 'Write ' + fr(hits, N) + ' in lowest terms. ' + askFmt(hits, N), ans: [pAns], show: frl(hits, N),
        trap: [{ v: [oth / N], say: 'That is the probability of ' + cx.oth + '. Count ' + cx.ev + '.' }, { v: [N / hits], say: 'A probability is never more than 1: put the trials on the bottom.' }, { v: [hits / oth], say: 'Divide by the total number of trials, ' + N + ', not by the other outcome.' }],
        hint: r[1] === N ? hits + ' and ' + N + ' share no factor, so it is already in lowest terms.' : 'Divide the top and the bottom by a number that goes into both.',
        why: en.eq(Pr(cx.ev) + ' = ' + fr(hits, N) + (r[1] !== N ? ' = ' + fr(r[0], r[1]) : '') + ' = ' + dec(pAns)) }
    ];
  }
  function tallyFig(cx, N, hits) { return { manip: { tally: { cap: cx.cap + ': ' + N + ' ' + cx.tr, rows: [[cx.evT, hits], [cx.othT, N - hits]] } } }; }
  function enumCheck(N, hits, ans) {   // list the trials one by one, count the event, and compare by cross-multiplying
    var list = []; for (var k = 0; k < N; k++) list.push(k < hits ? 1 : 0);
    var c = list.filter(function (t) { return t === 1; }).length; return c === hits && Math.abs(ans * N - c) < 1e-9 && ans >= 0 && ans <= 1;
  }

  function gen(level, R) {
    var en = E(), cx, N, hits, tries = 0;
    if (level === 1 || level === 2) {
      var sc = scaleSteps(level, R, en);
      if (level === 1) {
        cx = R.pick(CTX); N = R.pick([10, 20, 25]);
        do { hits = R.i(2, N - 2); tries++; } while ((hits * 2 === N || gcd(hits, N) === 1 && R.f() < 0.5) && tries < 30);
        if (hits * 2 === N) hits++;
      } else {
        cx = R.pick(CTX.filter(function (c) { return c.th; })); N = R.pick([40, 50, 60, 80, 100]);
        var exp = N * cx.th[0] / cx.th[1], spread = Math.max(3, Math.round(N * 0.12));
        do { hits = R.i(Math.max(1, Math.round(exp - spread)), Math.round(exp + spread)); tries++; } while ((hits * 2 === N || Math.abs(hits - exp) < 1e-9 || gcd(hits, N) === 1 && tries < 6) && tries < 40);
        if (hits * 2 === N || Math.abs(hits - exp) < 1e-9) hits = Math.round(exp) + 1;
      }
      var steps = sc.steps.concat(expSteps(cx, N, hits, en, true));
      var q = 'Part 1: How likely is an event with a probability of <b>' + sc.txt + '</b>? Part 2: ' + cx.dev + ' <b>' + N + '</b> times. The result was ' + cx.ev + ' on <b>' + hits + '</b> of the ' + N + ' ' + cx.tr + '. What is the experimental probability of ' + cx.ev + '?';
      if (level === 2) {
        var th = cx.th, thv = th[0] / th[1];
        q += ' Part 3: Compare it with the theoretical probability, ' + fr(th[0], th[1]) + '.';
        steps.push({ kind: 'decide', key: 'exp-vs-th', type: 'mc', q: 'The theoretical probability is ' + fr(th[0], th[1]) + '. What do you expect of the experimental probability?', choices: ['To be close to it, but not always equal: results vary from trial to trial', 'To be exactly equal to it every time', 'To have nothing to do with it'], ans: 0,
          trap: [{ choice: 1, say: 'Experiments vary. Flip a coin 10 times and you will not always get exactly 5 heads.' }, { choice: 2, say: 'They are linked: over many trials, the experimental probability gets close to the theoretical one.' }],
          hint: 'Think of what happens in the simulator when you run 10 trials, then 100.', why: 'Experimental probability varies, but it tends to get closer to the theoretical probability as the number of trials grows.' });
        steps.push({ kind: 'do', type: 'mc', final: 1, q: 'Compare your experimental probability with the theoretical probability, ' + fr(th[0], th[1]) + '. Which statement is right?', choices: ['They are different, and that is normal for ' + N + ' trials', 'Something went wrong: experimental must equal theoretical', 'The theoretical probability changes to match the experiment', 'The experiment proves the outcome is impossible'], ans: 0,
          trap: [{ choice: 1, say: 'Experimental does not have to equal theoretical. Random results vary.' }, { choice: 2, say: 'The theoretical probability comes from the equally likely outcomes. One experiment does not change it.' }, { choice: 3, say: 'It happened in the experiment, so it is not impossible.' }],
          hint: 'Would ' + N + ' real ' + cx.tr + ' land exactly on the theoretical value every time?', why: en.eq(frl(hits, N) + ' = ' + dec(hits / N) + ' and ' + fr(th[0], th[1]) + (Math.abs(thv * 1000 - Math.round(thv * 1000)) < 1e-9 ? ' = ' : ' ≈ ') + dec(+thv.toFixed(3))) + 'Close, but not equal. That is normal: more trials would usually bring them closer.' });
      }
      return {
        q: q, fig: tallyFig(cx, N, hits), steps: steps,
        verify: function () { return catOf(sc.x) === sc.c && enumCheck(N, hits, hits / N) && (level === 1 || hits !== N * cx.th[0] / cx.th[1]); }
      };
    }
    // level 3: predict counts over many trials
    cx = R.pick(CTX); var M = R.pick([300, 400, 500, 600, 1200]), pred;
    do { N = R.pick([20, 25, 40, 50]); hits = R.i(3, N - 3); pred = M * hits / N; tries++; } while ((pred % 1 !== 0 || hits * 2 === N || low(hits, N)[1] === N && tries < 20) && tries < 200);
    if (pred % 1 !== 0 || hits * 2 === N) { N = 40; hits = 14; pred = M * 14 / 40; }
    var r = low(hits, N), pO = M - pred, othN = N - hits;
    return {
      q: cx.dev + ' <b>' + N + '</b> times. The result was ' + cx.ev + ' on <b>' + hits + '</b> of the ' + N + ' ' + cx.tr + '. Use these results to predict how many times you would get ' + cx.ev + ' in <b>' + M + '</b> ' + cx.tr + '. Will it be exactly that many?',
      fig: tallyFig(cx, N, hits),
      steps: [
        { kind: 'decide', key: 'pred-first', type: 'mc', q: 'What do you work out first?', choices: ['The experimental probability of ' + cx.ev + ': ' + fr(hits, N), 'Add ' + hits + ' + ' + M, 'Multiply ' + hits + ' × ' + M], ans: 0,
          trap: [{ choice: 1, say: 'Adding does not scale up the results. Find the share of trials first.' }, { choice: 2, say: hits + ' × ' + M + ' is far more than ' + M + ' ' + cx.tr + '. Find the share of trials first.' }],
          hint: 'A prediction uses the share of trials, not the raw count.', why: 'The experimental probability tells you the share of trials that gave ' + cx.ev + '.' },
        { kind: 'do', type: 'num', lab: Pr(cx.ev) + ' =', q: 'Experimental ' + Pr(cx.ev) + ' = ' + fr(hits, N) + ' = ? ' + askFmt(hits, N), ans: [hits / N], show: frl(hits, N),
          trap: [{ v: [othN / N], say: 'That is ' + cx.oth + '. Count ' + cx.ev + '.' }, { v: [N / hits], say: 'Upside down: trials go on the bottom.' }],
          hint: 'Simplify the fraction, or divide.', why: en.eq(Pr(cx.ev) + ' = ' + fr(hits, N) + (r[1] !== N ? ' = ' + fr(r[0], r[1]) : '') + ' = ' + dec(hits / N)) },
        { kind: 'decide', key: 'pred-how', type: 'mc', q: 'How do you predict the number in ' + M + ' ' + cx.tr + '?', choices: ['Multiply: ' + Pr(cx.ev) + ' × ' + M, 'Divide: ' + M + ' ÷ ' + Pr(cx.ev), 'Subtract: ' + M + ' − ' + hits], ans: 0,
          trap: [{ choice: 1, say: 'Dividing by a probability less than 1 gives more than ' + M + ': more ' + cx.ev + ' than ' + cx.tr + '!' }, { choice: 2, say: 'Subtracting does not keep the same share of trials.' }],
          hint: 'You want the same fraction of ' + M + '. "A fraction of" means multiply.', why: 'Expected count = probability × number of trials.' },
        { kind: 'do', type: 'num', final: 1, lab: 'Predicted ' + cx.ev + ':', q: frl(hits, N) + ' × ' + M + ' = ?', ans: [pred],
          trap: [{ v: [pO], say: 'That is the number of ' + cx.oth + '. Use the probability of ' + cx.ev + '.' }, { v: [hits * M], say: 'Multiply by the probability ' + fr(hits, N) + ', not by the count ' + hits + '.' }, { v: [M / (hits / N)], say: 'Multiply, don\'t divide.' }],
          hint: 'Divide ' + M + ' by ' + r[1] + ', then multiply by ' + r[0] + '.', why: en.eq(frl(hits, N) + ' × ' + M + ' = ' + pred) + 'Check: ' + pred + ' out of ' + M + ' is the same share as ' + hits + ' out of ' + N + '.' },
        { kind: 'do', type: 'mc', final: 1, q: 'Will you get exactly the number you predicted?', choices: ['Probably not exactly: about that many, because results vary', 'Yes, exactly that many every time', 'No: it will be the same count as in the first experiment'], ans: 0,
          trap: [{ choice: 1, say: 'A prediction is an estimate. Real results vary from it, as in the simulator.' }, { choice: 2, say: hits + ' was the count for only ' + N + ' ' + cx.tr + '. More trials give a bigger count.' }],
          hint: 'Run the simulator twice with the same number of trials. Do you get the same count?', why: 'A prediction is what you expect on average. The actual count will usually be close to ' + pred + ', not exactly it.' }
      ],
      verify: function () { var list = []; for (var k = 0; k < N; k++) list.push(k < hits ? 1 : 0); var c = list.reduce(function (a, b) { return a + b; }, 0); return pred * N === c * M && pred % 1 === 0 && pred < M; }
    };
  }

  SK[ID] = {
    id: ID, area: 'SP', name: 'Probability and experiments', full: 'The probability scale and experimental probability',
    manip: manip, gen: gen,
    hook: {
      q: 'Which is more likely: rolling a 6 on a number cube, or a coin landing heads?',
      choices: ['Rolling a 6', 'A coin landing heads', 'They are equally likely'], ans: 1,
      after: 'Heads: it is 1 of 2 equally likely outcomes, while a 6 is only 1 of 6. A <b>probability</b> puts a number on how likely something is, from 0 to 1, so you can compare. Here\'s how.'
    },
    notes: [
      { text: 'A <b>probability</b> is a number from <b>0</b> (cannot happen) to <b>1</b> (sure to happen), with ' + fr(1, 2) + ' in the middle. Rolling a 7 on a 1 to 6 number cube sits at 0, so it is:',
        manip: { scale: true, pts: [{ v: 0, lab: 'roll a 7' }, { v: 0.5, lab: 'heads' }, { v: 1, lab: 'roll under 7' }] },
        blank: { type: 'choose', choices: ['impossible', 'certain', 'equally likely'], ans: 0, no: 'You can never roll a 7 on a 1 to 6 cube, and it sits at 0.' },
        keep: 'Probability runs from <b>0</b> (impossible) through ' + fr(1, 2) + ' (equally likely) to <b>1</b> (certain). A probability of 0 means the event is <b>impossible</b>.' },
      { text: 'Drag the marker to <b>0.8</b>. Watch the word in the readout change as you go.',
        manip: { scale: true, p: 0.5, drag: true },
        blank: { type: 'manip', check: function (s) { return Math.abs(s.p - 0.8) < 1e-9; }, ans: '0.8', fill: function (m) { m.set({ p: 0.8 }); }, no: 'Move the marker until the readout says 0.8 (arrow keys move it 0.05 at a time).' },
        keep: '0.8 is between ' + fr(1, 2) + ' and 1, closer to 1: <b>likely</b>. Above ' + fr(1, 2) + ' is likely; below ' + fr(1, 2) + ' is unlikely.' },
      { text: 'The chance of snow tomorrow is 0.15. How likely is snow?',
        blank: { type: 'choose', choices: ['Likely', 'Unlikely', 'Certain'], ans: 1, no: '0.15 is less than one half, close to 0.' },
        keep: '0.15 < 0.5, so snow is <b>unlikely</b>.' },
      { text: 'Sam says, "It is so likely to rain that the probability is 1.3." True or false?',
        blank: { type: 'choose', choices: ['True: very likely events have big probabilities', 'False: no probability is more than 1, because 1 already means certain'], ans: 1, no: '1 means certain, and nothing is more likely than certain.' },
        keep: 'Trap: a probability is never more than 1 (or less than 0).' },
      { text: 'The <b>experimental probability</b> comes from doing trials: the number of times the event happened over the total number of trials. A coin landed heads <b>28</b> times in <b>50</b> flips.',
        blank: { type: 'type', text: Pr('heads') + ' = {{0}} out of {{1}}', ans: [28, 50], no: 'Top: times it landed heads. Bottom: all the flips.' },
        keep: '<div class="eqbox">' + Pr('event') + ' = ' + fr('times it happened', 'total trials') + '</div> Heads 28 of 50: ' + Pr('heads') + ' = ' + fr(28, 50) + ' = ' + fr(14, 25) + ' = 0.56.' },
      { text: 'Ana says the experimental probability of heads is ' + fr(22, 50) + ', because 50 − 28 = 22. Spot the mistake.',
        blank: { type: 'choose', choices: ['No mistake', 'She used the tails count. Heads happened 28 times, so it is ' + fr(28, 50) + '.', 'She should have put 50 on top'], ans: 1, no: '22 is the number of tails. The top counts the event you want.' },
        keep: 'Trap: count the event you are asked about (heads), not the other outcome (tails).' },
      { text: 'Press <b>Flip 10</b> a few times, then <b>Flip 100</b>, until there are at least 100 flips. Watch the blue line and the dashed theoretical line.',
        manip: { sim: { kind: 'coin', ev: 'Heads', theory: true } },
        blank: { type: 'manip', check: function (s) { return s.trials >= 100; }, ans: '100 flips', fill: function (m) { m.set({ run: 100 }); }, no: 'Keep pressing the Flip buttons until the readout shows at least 100 flips.' },
        keep: 'With more trials, the experimental probability usually gets <b>closer</b> to the theoretical probability (' + fr(1, 2) + ' for a coin).' },
      { text: 'Kai flipped a fair coin 10 times and got 7 heads. He says the coin must be broken, because the experimental probability should equal ' + fr(1, 2) + '.',
        blank: { type: 'choose', choices: ['He is right', 'He is wrong: with few trials, experimental results often differ from the theoretical probability'], ans: 1, no: 'Run 10 flips in the simulator a few times: the count of heads jumps around.' },
        keep: 'Trap: experimental probability does <b>not</b> have to equal theoretical probability. It varies.' },
      { text: 'A spinner landed on blue 12 times in 40 spins. To predict how many blues in 600 spins, multiply the experimental probability by 600.',
        blank: { type: 'type', text: fr(12, 40) + ' × 600 = {{0}} blues', ans: [180], no: fr(12, 40) + ' = 0.3, and 0.3 × 600 = 180.' },
        keep: 'Predict: ' + fr(12, 40) + ' × 600 = {{0}}. That is about how many, not exactly.' }
    ],
    example: {
      q: 'A spinner landed on red <b>18</b> times in <b>60</b> spins. What is the experimental probability of red? Is red likely or unlikely? Predict the number of reds in <b>300</b> spins.',
      fig: { manip: { tally: { cap: 'Spinner: 60 spins', rows: [['Red', 18], ['Not red', 42]] } } },
      steps: [
        { type: 'mc', q: 'Which fraction is the experimental probability of red?', choices: [fr(18, 60), fr(42, 60), fr(18, 42)], ans: 0 },
        { type: 'num', q: fr(18, 60) + ' in lowest terms (or as a decimal) = ?', ans: [0.3] },
        { type: 'mc', q: 'Is red likely or unlikely?', choices: ['Unlikely', 'Likely', 'Equally likely'], ans: 0 },
        { type: 'mc', q: 'How do you predict the reds in 300 spins?', choices: [fr(3, 10) + ' × 300', '300 ÷ ' + fr(3, 10), '300 − 18'], ans: 0 },
        { type: 'num', q: fr(3, 10) + ' × 300 = ?', ans: [90] }
      ],
      whys: ['Top: times red happened (18). Bottom: all 60 spins.', '', '0.3 is less than ' + fr(1, 2) + ', closer to 0, so red is unlikely.', 'Expected count = probability × number of trials.', '']
    },
    summaryTitle: 'Probability and experiments'
  };
  (function () { var eq = function (s) { return window.SFA_ENGINE ? window.SFA_ENGINE.eq(s) : '<div class="eqln">' + s + '</div>'; }, w = SK[ID].example.whys; w[1] = eq(Pr('red') + ' = ' + fr(18, 60) + ' = ' + fr(3, 10) + ' = 0.3'); w[4] = eq(fr(3, 10) + ' × 300 = 90') + 'About 90 reds, not exactly: results vary.'; })();
})();
