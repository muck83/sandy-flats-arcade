/* Skill: Lines of fit and linear models of data (sp-line-of-fit).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a scatter plot whose line of fit the
   student drags into place by two handles (with residual sticks to judge the fit), guided practice in decide / do
   steps, then On your own. Problems are generated fresh each time; every answer is computed and then checked a second,
   independent way before it is used. */
(function () {
  'use strict';
  var ID = 'sp-line-of-fit';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var v = function (s) { return '<i class="mv">' + s + '</i>'; };
  var eq = function (h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; };
  var fr = function (a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; };
  function r4(x) { return Math.round(x * 10000) / 10000; }
  function N(n) { n = r4(n); return n < 0 ? '−' + String(-n) : String(n); }          // a number with a real minus sign
  function P(n) { return n < 0 ? '(' + N(n) + ')' : N(n); }                          // in brackets when substituted
  function pt(x, y) { return '(' + N(x) + ', ' + N(y) + ')'; }
  // y = mx + b, typeset: no 1x, "− 4" not "+ −4"
  function lineEq(m, b, yy) {
    var mx = m === 1 ? v('x') : m === -1 ? '−' + v('x') : N(m) + v('x');
    return (yy || v('y')) + ' = ' + mx + (b === 0 ? '' : b < 0 ? ' − ' + N(-b) : ' + ' + N(b));
  }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function fracOf(n, d) { if (d < 0) { n = -n; d = -d; } var g = gcd(n, d); n /= g; d /= g; return d === 1 ? N(n) : (n < 0 ? '−' : '') + fr(Math.abs(n), d); }
  function lsq(pts) {   // least-squares line, used to judge a dragged line and to place it for the student
    var n = pts.length, sx = 0, sy = 0, sxx = 0, sxy = 0;
    pts.forEach(function (p) { sx += p[0]; sy += p[1]; sxx += p[0] * p[0]; sxy += p[0] * p[1]; });
    var m = (n * sxy - sx * sy) / (n * sxx - sx * sx); return { m: m, b: (sy - m * sx) / n };
  }
  // a multiple-choice step whose first option is right: the options are shuffled, and each wrong one names its mistake
  function mix(R, list) {
    var idx = list.map(function (_, i) { return i; });
    for (var i = idx.length - 1; i > 0; i--) { var j = Math.floor(R.f() * (i + 1)), t = idx[i]; idx[i] = idx[j]; idx[j] = t; }
    var trap = []; idx.forEach(function (o, k) { if (o > 0 && list[o][1]) trap.push({ choice: k, say: list[o][1] }); });
    return { choices: idx.map(function (o) { return list[o][0]; }), ans: idx.indexOf(0), trap: trap };
  }
  function mc(R, base, list) { var m = mix(R, list); base.type = 'mc'; base.choices = m.choices; base.ans = m.ans; if (m.trap.length) base.trap = m.trap; return base; }
  var uid = 0;

  var CSS = [
    '.lof-manip{margin:10px 0;max-width:580px}',
    '.lof-svg{width:100%;height:auto;display:block;background:var(--paper,#FBF8EE);border-radius:12px;touch-action:none;-webkit-user-select:none;user-select:none}',
    '.lof-gl{stroke:#E0D8C2;stroke-width:1}',
    '.lof-ax{stroke:#1B1A22;stroke-width:2}',
    '.lof-tl{font:600 13px var(--ui,system-ui,sans-serif);fill:#3A3550}',
    '.lof-axl{font:700 14px var(--ui,system-ui,sans-serif);fill:#1B1A22;text-anchor:middle}',
    '.lof-pt{fill:#1B1A22;stroke:#FBF8EE;stroke-width:1.5}',
    '.lof-line{stroke:#6B33B8;stroke-width:3.5;stroke-linecap:round}',
    '.lof-la{stroke:#1D4ED8;stroke-width:3;stroke-linecap:round}',
    '.lof-lb{stroke:#C2410C;stroke-width:3;stroke-linecap:round;stroke-dasharray:9 6}',
    '.lof-lc{stroke:#1C7F45;stroke-width:3;stroke-linecap:round;stroke-dasharray:3 5}',
    '.lof-lt{font:800 15px var(--ui,system-ui,sans-serif);paint-order:stroke;stroke:#FBF8EE;stroke-width:4px}',
    '.lof-eqt{font:700 16px "STIX Two Text","Cambria Math","Times New Roman",serif;fill:#6B33B8;paint-order:stroke;stroke:#FBF8EE;stroke-width:5px}',
    '.lof-up{stroke:#1C7F45;stroke-width:3}.lof-dn{stroke:#C2392B;stroke-width:3}',
    '.lof-h{fill:#FFC94A;stroke:#1B1A22;stroke-width:3;cursor:grab}.lof-h:focus{outline:none;stroke:#6B33B8;stroke-width:5}',
    '.lof-guide{stroke:#7A3FC0;stroke-width:2.5;stroke-dasharray:7 5;fill:none}',
    '.lof-gt{font:700 14px var(--ui,system-ui,sans-serif);fill:#5B2DA0;paint-order:stroke;stroke:#FBF8EE;stroke-width:4px}',
    '.lof-mk{fill:#FFFFFF;stroke:#6B33B8;stroke-width:3}',
    '.lof-mkt{font:700 14px var(--ui,system-ui,sans-serif);fill:#1B1A22;paint-order:stroke;stroke:#FBF8EE;stroke-width:4px}',
    '.lof-btns{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}',
    '.lof-btns .btn[aria-pressed=true]{background:#FFF4D6;outline:2px solid #B86A00}',
    '.lof-read{font-size:15px;margin-top:6px;min-height:3.5em;line-height:1.7;color:var(--ink,#1B1A22)}',
    '.lof-tip{font-size:13px;color:var(--muted,#5A5468);margin-top:2px}',
    '.lof-key{display:inline-block;width:18px;height:0;border-top:3px solid;vertical-align:middle;margin:0 4px 0 8px}'
  ].join('\n');
  function css() { if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return; var s = document.createElement('style'); s.id = 'sk-' + ID; s.textContent = CSS; document.head.appendChild(s); }

  /* ---------------- the manipulative: a scatter plot with a line of fit ----------------
     cfg: { pts: [[x, y]…], xmax, ymax, xt, yt (tick steps), xl, yl (axis titles), h: [[x1, y1], [x2, y2]] (the two
            handles of a line the student can drag), drag, xs, ys (snap steps), fixed: { m, b } (a given line, labelled
            with its equation), lines: [{ m, b, name, cls, lx }] (lines to compare, labelled by name), resid (show the
            residual sticks), residBtn (a button to toggle them), guide (x value: dashed path up to the line and across),
            marks: [[x, y]] (labelled points on the line), still, noRead } */
  var W = 560, H = 380, PL = 64, PR = 20, PT = 16, PB = 56;
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', still = !!cfg.still, noRead = !!cfg.noRead || still, locked = false, id = 'lof' + (++uid);
    var pts = cfg.pts || [], xmax = cfg.xmax || 10, ymax = cfg.ymax || 100, xt = cfg.xt || 1, yt = cfg.yt || 10;
    var xs = cfg.xs || xt / 2, ys = cfg.ys || yt / 2;
    var st = { h: cfg.h ? [cfg.h[0].slice(), cfg.h[1].slice()] : null, resid: !!cfg.resid && !still };
    var live = !!cfg.drag && !still && !!st.h;
    function X(x) { return PL + x / xmax * (W - PL - PR); } function Y(y) { return H - PB - y / ymax * (H - PT - PB); }
    function sv(tag, at, txt) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; return e; }
    function h(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
    var node = h('div', 'lof-manip'), svg = sv('svg', { 'class': 'lof-svg', viewBox: '0 0 ' + W + ' ' + H, role: live ? 'group' : 'img' });
    var read = h('div', 'lof-read'); read.setAttribute('aria-live', 'polite');
    node.appendChild(svg);
    function cur() {   // the line being judged: the dragged one, else the given one, else the first compared line
      if (st.h) { var a = st.h[0], b = st.h[1], m = (b[1] - a[1]) / (b[0] - a[0]); return { m: m, b: a[1] - m * a[0] }; }
      if (cfg.fixed) return cfg.fixed; if (cfg.lines && cfg.lines.length) return cfg.lines[0]; return null;
    }
    function stats() {
      var L = cur(), up = 0, dn = 0, sum = 0; if (!L) return null;
      pts.forEach(function (p) { var r = p[1] - (L.m * p[0] + L.b); if (r > 1e-9) up++; else if (r < -1e-9) dn++; sum += Math.abs(r); });
      return { m: L.m, b: L.b, above: up, below: dn, sum: sum };
    }
    function seg(L, cls, clip) { return sv('line', { 'class': cls, x1: X(0), y1: Y(L.b), x2: X(xmax), y2: Y(L.m * xmax + L.b), 'clip-path': 'url(#' + clip + ')' }); }
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var i, cp = sv('clipPath', { id: id + 'c' }); cp.appendChild(sv('rect', { x: X(0), y: Y(ymax), width: X(xmax) - X(0), height: Y(0) - Y(ymax) })); svg.appendChild(cp);
      for (i = 0; i <= xmax + 1e-9; i += xt) svg.appendChild(sv('line', { 'class': 'lof-gl', x1: X(i), y1: Y(0), x2: X(i), y2: Y(ymax) }));
      for (i = 0; i <= ymax + 1e-9; i += yt) svg.appendChild(sv('line', { 'class': 'lof-gl', x1: X(0), y1: Y(i), x2: X(xmax), y2: Y(i) }));
      svg.appendChild(sv('line', { 'class': 'lof-ax', x1: X(0), y1: Y(0), x2: X(xmax), y2: Y(0) }));
      svg.appendChild(sv('line', { 'class': 'lof-ax', x1: X(0), y1: Y(0), x2: X(0), y2: Y(ymax) }));
      var xe = xmax / xt > 12 ? 2 : 1, ye = ymax / yt > 10 ? 2 : 1;
      for (i = 0; i * xt <= xmax + 1e-9; i += xe) svg.appendChild(sv('text', { 'class': 'lof-tl', x: X(i * xt), y: Y(0) + 18, 'text-anchor': 'middle' }, N(i * xt)));
      for (i = 1; i * yt <= ymax + 1e-9; i += ye) svg.appendChild(sv('text', { 'class': 'lof-tl', x: X(0) - 7, y: Y(i * yt) + 4, 'text-anchor': 'end' }, N(i * yt)));
      svg.appendChild(sv('text', { 'class': 'lof-axl', x: (X(0) + X(xmax)) / 2, y: H - 10 }, cfg.xl || 'x'));
      svg.appendChild(sv('text', { 'class': 'lof-axl', x: 16, y: (Y(0) + Y(ymax)) / 2, transform: 'rotate(-90 16 ' + (Y(0) + Y(ymax)) / 2 + ')' }, cfg.yl || 'y'));
      var L = cur();
      // residual sticks: from each point straight up or down to the line
      if (st.resid && L) pts.forEach(function (p) { var yl = L.m * p[0] + L.b, r = p[1] - yl; if (Math.abs(r) < 1e-9) return; svg.appendChild(sv('line', { 'class': r > 0 ? 'lof-up' : 'lof-dn', x1: X(p[0]), y1: Y(p[1]), x2: X(p[0]), y2: Y(Math.max(0, Math.min(ymax, yl))) })); });
      (cfg.lines || []).forEach(function (l) {
        svg.appendChild(seg(l, l.cls || 'lof-la', id + 'c'));
        var lx = l.lx != null ? l.lx : xmax * 0.94, ly = l.m * lx + l.b, col = { 'lof-la': '#1D4ED8', 'lof-lb': '#C2410C', 'lof-lc': '#1C7F45' }[l.cls || 'lof-la'];
        svg.appendChild(sv('text', { 'class': 'lof-lt', x: X(lx), y: Math.max(PT + 14, Math.min(Y(0) - 6, Y(ly) + (l.below ? 22 : -10))), 'text-anchor': 'middle', fill: col }, l.name));
      });
      if (cfg.fixed) {
        svg.appendChild(seg(cfg.fixed, 'lof-line', id + 'c'));
        if (cfg.eqLab !== false) {   // the equation, typeset in italics, above the line near its right end
          var ex = xmax * 0.7, ey = Y(cfg.fixed.m * ex + cfg.fixed.b) + (cfg.fixed.m >= 0 ? 26 : -14), tx = sv('text', { 'class': 'lof-eqt', x: X(ex) + 6, y: Math.max(PT + 16, Math.min(Y(0) - 8, ey)), 'text-anchor': 'start' });
          var fm = cfg.fixed.m, fb = cfg.fixed.b;
          [['y', 1], [' = ' + (fm === 1 ? '' : fm === -1 ? '−' : N(fm)), 0], ['x', 1], [fb === 0 ? '' : fb < 0 ? ' − ' + N(-fb) : ' + ' + N(fb), 0]].forEach(function (q) { var t = sv('tspan', q[1] ? { 'font-style': 'italic' } : { 'font-style': 'normal' }, q[0]); tx.appendChild(t); });
          svg.appendChild(tx);
        }
      }
      if (st.h) svg.appendChild(seg(L, 'lof-line', id + 'c'));
      if (cfg.guide != null && !still && L) {
        var gy = L.m * cfg.guide + L.b;
        svg.appendChild(sv('path', { 'class': 'lof-guide', d: 'M' + X(cfg.guide) + ',' + Y(0) + ' L' + X(cfg.guide) + ',' + Y(gy) + ' L' + X(0) + ',' + Y(gy) }));
        var gt = sv('text', { 'class': 'lof-gt', x: X(cfg.guide) + 6, y: Y(0) - 8 }); gt.appendChild(sv('tspan', { 'font-style': 'italic', 'font-family': '"STIX Two Text","Times New Roman",serif', 'font-size': '16' }, 'x')); gt.appendChild(sv('tspan', {}, ' = ' + N(cfg.guide))); svg.appendChild(gt);
      }
      pts.forEach(function (p) { svg.appendChild(sv('circle', { 'class': 'lof-pt', cx: X(p[0]), cy: Y(p[1]), r: 5.5 })); });
      (cfg.marks || []).forEach(function (p) {
        svg.appendChild(sv('circle', { 'class': 'lof-mk', cx: X(p[0]), cy: Y(p[1]), r: 6.5 }));
        var right = X(p[0]) < W - 110;
        svg.appendChild(sv('text', { 'class': 'lof-mkt', x: X(p[0]) + (right ? 10 : -10), y: Y(p[1]) + (L && L.m >= 0 ? 20 : -10), 'text-anchor': right ? 'start' : 'end' }, pt(p[0], p[1])));
      });
      if (live && !locked) st.h.forEach(function (q, k) {
        var c = sv('circle', { 'class': 'lof-h', cx: X(q[0]), cy: Y(q[1]), r: 11, tabindex: '0', role: 'slider', 'aria-label': 'Handle ' + (k + 1) + ' at ' + pt(q[0], q[1]) + '. Arrow keys move it.', 'data-k': k });
        c.addEventListener('keydown', function (e) {
          var d = { ArrowRight: [xs, 0], ArrowLeft: [-xs, 0], ArrowUp: [0, ys], ArrowDown: [0, -ys] }[e.key]; if (!d) return;
          e.preventDefault(); move(k, [st.h[k][0] + d[0], st.h[k][1] + d[1]]);
          setTimeout(function () { var hs = svg.querySelectorAll('.lof-h'); if (hs[k]) hs[k].focus(); }, 0);
        });
        svg.appendChild(c);
      });
      var s = stats();
      svg.setAttribute('aria-label', 'Scatter plot of ' + (cfg.yl || 'y') + ' against ' + (cfg.xl || 'x') + ' with ' + pts.length + ' points' + (s ? ' and a line of fit' : '') + '.');
      if (noRead) { read.innerHTML = ''; return; }
      if (!s) { read.innerHTML = pts.length + ' points.'; return; }
      var msg = st.h ? 'Your line: ' + lineEq(Math.round(s.m * 10) / 10, Math.round(s.b * 10) / 10) + ' (rounded). ' : cfg.fixed ? 'Line of fit: ' + lineEq(s.m, s.b) + '. ' : '';
      msg += 'Points above the line: <b>' + s.above + '</b> · below: <b>' + s.below + '</b>';
      if (st.resid) msg += ' · total residual length: <b>' + N(Math.round(s.sum * 10) / 10) + '</b> <span class="lof-key" style="border-color:#1C7F45"></span>above <span class="lof-key" style="border-color:#C2392B"></span>below';
      if (cfg.guide != null) msg += ' · at ' + v('x') + ' = ' + N(cfg.guide) + ', the line gives ' + v('y') + ' = <b>' + N(s.m * cfg.guide + s.b) + '</b>';
      read.innerHTML = msg;
    }
    function snap(val, step, lo, hi) { return Math.max(lo, Math.min(hi, Math.round(val / step) * step)); }
    function move(k, p) {
      if (locked || !live) return;
      var nx = snap(p[0], xs, 0, xmax), ny = snap(p[1], ys, 0, ymax), o = st.h[1 - k];
      if (Math.abs(nx - o[0]) < xs / 2) return;   // the two handles never share an x (the line would be vertical)
      st.h[k] = [r4(nx), r4(ny)]; draw();
    }
    var drag = -1;
    function at(e) { var r = svg.getBoundingClientRect(), px = (e.clientX - r.left) * W / r.width, py = (e.clientY - r.top) * H / r.height; return [(px - PL) / (W - PL - PR) * xmax, (H - PB - py) / (H - PT - PB) * ymax]; }
    svg.addEventListener('pointerdown', function (e) {
      if (!live || locked) return;
      var p = at(e), best = -1, bd = 1e9;
      st.h.forEach(function (q, k) { var d = Math.hypot((X(q[0]) - X(p[0])), (Y(q[1]) - Y(p[1]))); if (d < bd) { bd = d; best = k; } });
      if (bd > 40) return; drag = best; svg.setPointerCapture(e.pointerId); e.preventDefault();
    });
    svg.addEventListener('pointermove', function (e) { if (drag >= 0) move(drag, at(e)); });
    svg.addEventListener('pointerup', function () { drag = -1; });
    var btns = h('div', 'lof-btns'), rb = null;
    if (cfg.residBtn && !still) {
      rb = h('button', 'btn small', '📏 Show residuals'); rb.type = 'button'; rb.setAttribute('aria-pressed', st.resid ? 'true' : 'false');
      rb.onclick = function () { if (locked) return; st.resid = !st.resid; rb.setAttribute('aria-pressed', st.resid ? 'true' : 'false'); rb.textContent = st.resid ? '📏 Hide residuals' : '📏 Show residuals'; draw(); };
      if (st.resid) rb.textContent = '📏 Hide residuals';
      btns.appendChild(rb);
    }
    if (btns.childNodes.length) node.appendChild(btns);
    node.appendChild(read);
    if (live) node.appendChild(h('div', 'lof-tip', 'Drag the round handles (or tab to one and use the arrow keys).'));
    function set(o) { if (o.h) st.h = [o.h[0].slice(), o.h[1].slice()]; if ('resid' in o) st.resid = !!o.resid; draw(); }
    draw();
    return { node: node, get: function () { var s = stats() || {}; s.resid = st.resid; s.h = st.h; return s; }, set: set, lock: function () { locked = true; if (rb) rb.disabled = true; draw(); } };
  }

  /* ---------------- the notes' data: hours of study and test scores, close to y = 5x + 50 ---------------- */
  var NP = [[1, 61], [1.5, 55], [2, 63], [3, 63], [3, 69], [4, 66], [5, 77], [5, 72], [6, 84], [7, 83], [7.5, 91], [8, 86], [9, 88]];
  var NBASE = { pts: NP, xmax: 10, ymax: 100, xt: 1, yt: 10, xl: 'Hours studied', yl: 'Test score (points)' };
  function nc(o) { var c = JSON.parse(JSON.stringify(NBASE)); for (var k in o) c[k] = o[k]; return c; }
  var BEST = lsq(NP), BESTSUM = NP.reduce(function (a, p) { return a + Math.abs(p[1] - BEST.m * p[0] - BEST.b); }, 0);
  function goodFit(s) { return s && s.m > 0 && Math.abs(s.above - s.below) <= 3 && s.sum <= BESTSUM * 1.6 + 6; }

  /* ---------------- the problems ----------------
     level 1 (Emerging): a line of fit with whole numbers: predict, and say what the slope means.
     level 2 (Developed): a decimal or negative slope: predict and interpret slope and intercept; or find the line's
       equation from two points on it, then predict.
     level 3 (Deep, stretch): residuals: find one, judge which of two lines fits better, interpret the intercept. */
  var CTX = [
    { x: 'hours studied', xd: 'the number of hours studied', yd: 'the test score in points', z: 'With 0 hours of study', xu: 'hour', xus: 'hours', y: 'test score', yu: 'points', xl: 'Hours studied', yl: 'Test score (points)', xmax: 10, ymax: 100, xt: 1, yt: 10, xr: [1, 9], m: [3, 4, 5, 6], dm: [2.5, 3.5, 4.5, 5.5], fm: [[9, 2], [11, 2], [13, 2], [15, 4], [21, 4]], b: [35, 40, 45, 50] },
    { x: 'weeks since planting', xd: 'the number of weeks since planting', yd: 'the plant height in cm', z: 'At planting (0 weeks)', xu: 'week', xus: 'weeks', y: 'plant height', yu: 'cm', xl: 'Weeks since planting', yl: 'Height (cm)', xmax: 10, ymax: 50, xt: 1, yt: 5, xr: [1, 9], m: [2, 3, 4], dm: [1.5, 2.5, 3.5], fm: [[5, 2], [7, 2], [3, 2], [9, 4], [11, 4]], b: [3, 4, 5, 6, 8] },
    { x: 'temperature', xd: 'the temperature in °C', yd: 'the number of cold drinks sold', z: 'At a temperature of 0 °C', xu: 'degree', xus: '°C', y: 'number of cold drinks sold', yu: 'drinks', xl: 'Temperature (°C)', yl: 'Cold drinks sold', xmax: 40, ymax: 200, xt: 5, yt: 20, xr: [10, 35], m: [3, 4, 5], dm: [3.5, 4.5], fm: [[7, 2], [9, 2], [17, 5], [22, 5]], b: [10, 15, 20, 25, 30] },
    { x: 'age of the car', xd: 'the age of the car in years', yd: 'its value in thousands of dollars', z: 'When the car is new (0 years old)', xu: 'year', xus: 'years', y: 'value of the car', yu: 'thousand dollars', xl: 'Age of car (years)', yl: 'Value ($ thousands)', xmax: 10, ymax: 40, xt: 1, yt: 5, xr: [1, 9], m: [-2, -3], dm: [-1.5, -2.5], fm: [[-5, 2], [-3, 2], [-9, 4], [-11, 4]], b: [30, 32, 34, 36] },
    { x: 'hours of screen time a day', xd: 'the hours of screen time a day', yd: 'the hours of sleep', z: 'With 0 hours of screen time', xu: 'hour', xus: 'hours', y: 'hours of sleep', yu: 'hours', xl: 'Screen time (hours a day)', yl: 'Sleep (hours)', xmax: 8, ymax: 12, xt: 1, yt: 1, ys: 0.5, xr: [1, 7], m: [], dm: [-0.5], b: [9, 10] }
  ];
  function scatter(R, c, m, b, n, sd) {   // data points that follow y = mx + b, kept on the plot
    var out = [], lo = c.xr[0], hi = c.xr[1], step = (hi - lo) / (n - 1);
    for (var i = 0; i < n; i++) {
      var x = Math.round((lo + i * step) / (c.xt / 2)) * (c.xt / 2), noise = (R.f() * 2 - 1) * sd, y = m * x + b + noise;
      y = Math.round(y / (c.ys || 1)) * (c.ys || 1); y = Math.max(c.yt / 2, Math.min(c.ymax - c.yt / 2, y));
      out.push([r4(x), r4(y)]);
    }
    return out;
  }
  function slopeMean(c, m) {
    var up = m > 0;
    return [['For each 1 more ' + c.xu + ', the ' + c.y + ' goes ' + (up ? 'up' : 'down') + ' by about ' + N(Math.abs(m)) + ' ' + c.yu, null],
      ['The ' + c.y + ' starts at ' + N(m) + ' ' + c.yu, 'That treats the slope as the starting value. The slope is a rate: the change in ' + v('y') + ' for each 1 more ' + c.xu + '.'],
      ['For each 1 more ' + c.xu + ', the ' + c.y + ' goes ' + (up ? 'down' : 'up') + ' by about ' + N(Math.abs(m)) + ' ' + c.yu, 'Check the sign: a ' + (up ? 'positive' : 'negative') + ' slope means ' + v('y') + ' goes ' + (up ? 'up' : 'down') + ' as ' + v('x') + ' grows.']];
  }
  function interMean(c, b, m) {
    return [[c.z + ', the predicted ' + c.y + ' is ' + N(b) + ' ' + c.yu, null],
      ['The ' + c.y + ' changes by ' + N(b) + ' ' + c.yu + ' for each 1 more ' + c.xu, 'That is what the slope tells you. The intercept is the predicted value when ' + v('x') + ' = 0.'],
      ['When the ' + c.y + ' is 0, the ' + c.x + ' is ' + N(b), 'The intercept is on the ' + v('y') + '-axis: it is ' + v('y') + ' when ' + v('x') + ' = 0, not the other way round.']];
  }
  function gen(level, R) {
    var c, m, b, x0, tries = 0;
    if (level === 1 || level === 2 && R.f() < 0.55) {
      do {
        c = R.pick(CTX.filter(function (k) { return level === 1 ? k.m.length : true; }));
        m = level === 1 ? R.pick(c.m) : R.pick(c.dm.concat(c.m.filter(function (q) { return q < 0; })));
        b = R.pick(c.b); x0 = R.i(c.xr[0] + 1, c.xr[1]); if (c.xt === 5) x0 = 5 * R.i(c.xr[0] / 5, c.xr[1] / 5) + (level === 2 ? R.pick([0, 1, 2]) : 0);
        tries++;
      } while ((m * x0 + b <= 0 || m * x0 + b >= c.ymax || m * c.xr[0] + b >= c.ymax || m * c.xr[1] + b <= 0 || x0 === b || Math.abs(m) * x0 === b || (c.yu === 'drinks' && (m * x0 + b) % 1)) && tries < 200);   // drinks are counted, so a whole number
      var yp = r4(m * x0 + b), mx0 = r4(m * x0), data = scatter(R, c, m, b, 10, c.yt * 0.7);
      var steps = [
        mc(R, { kind: 'decide', key: 'predict-how', q: 'How do you use the line to predict for ' + N(x0) + ' ' + c.xus + '?', hint: v('x') + ' is the ' + c.x + '. Which letter does ' + N(x0) + ' replace?', why: 'Substitute ' + v('x') + ' = ' + N(x0) + ' into ' + lineEq(m, b) + '.' },
          [['Substitute ' + v('x') + ' = ' + N(x0) + ' into the equation', null], ['Substitute ' + v('y') + ' = ' + N(x0) + ' into the equation', N(x0) + ' is a value of ' + v('x') + ' (the ' + c.x + '), not of ' + v('y') + '.'], ['Add the slope to ' + N(x0), 'Multiply the slope by ' + N(x0) + ', then add the intercept: substitute into the equation.']]),
        { kind: 'do', type: 'num', q: 'Multiply first: ' + N(m) + ' × ' + N(x0) + ' = ?', ans: [mx0], hint: 'Slope times the ' + c.x + '.', why: eq(N(m) + ' × ' + N(x0) + ' = ' + N(mx0)), trap: { v: [r4(m + x0)], say: 'That adds them. ' + N(m) + v('x') + ' means ' + N(m) + ' × ' + v('x') + '.' } },
        { kind: 'do', type: 'num', final: 1, lab: 'Predicted ' + c.y + ' =', raw: true, unit: c.yu, q: 'Now add the intercept: ' + N(mx0) + ' + ' + P(b) + ' = ? ' + c.yu, ans: [yp], hint: 'Add ' + N(b) + ' to ' + N(mx0) + '.',
          trap: [{ v: [r4(m + b)], say: 'That is the line at ' + v('x') + ' = 1. Multiply the slope by ' + N(x0) + ' first.' }, { v: [r4(m * (x0 + b))], say: 'Multiply first, then add: ' + N(m) + '(' + N(x0) + ') + ' + N(b) + '.' }],
          why: eq(v('y') + ' = ' + N(m) + '(' + N(x0) + ') + ' + N(b)) + eq(v('y') + ' = ' + N(yp)) + 'About ' + N(yp) + ' ' + c.yu + '.' },
        mc(R, { kind: 'decide', key: 'slope-mean', q: 'Before you say what ' + N(m) + ' means: which number in ' + lineEq(m, b) + ' is the slope?', hint: 'In ' + v('y') + ' = ' + v('m') + v('x') + ' + ' + v('b') + ', the slope multiplies ' + v('x') + '.', why: 'The slope ' + v('m') + ' = ' + N(m) + ' is the number multiplying ' + v('x') + '.' },
          [['The number multiplying ' + v('x') + ': ' + N(m), null], ['The number on its own: ' + N(b), 'The number on its own is the intercept, ' + v('b') + '.'], ['The ' + v('y') + ' you just predicted: ' + N(yp), 'That is one prediction, not the slope.']]),
        mc(R, { kind: 'do', final: 1, q: 'What does the slope ' + N(m) + ' mean here?', ownq: 'What does the slope ' + N(m) + ' mean in this situation?', hint: 'Slope = change in ' + v('y') + ' for each 1 more ' + v('x') + '. Here ' + v('x') + ' is the ' + c.x + '.', why: 'Slope ' + N(m) + ': each extra ' + c.xu + ' changes the predicted ' + c.y + ' by ' + N(m) + ' ' + c.yu + '.' }, slopeMean(c, m))
      ];
      if (level === 2) steps.push(mc(R, { kind: 'do', final: 1, q: 'And what does the intercept ' + N(b) + ' mean?', ownq: 'What does the intercept ' + N(b) + ' mean in this situation?', hint: 'The intercept is the value of ' + v('y') + ' when ' + v('x') + ' = 0.', why: eq(v('y') + ' = ' + N(m) + '(0) + ' + N(b) + ' = ' + N(b)) + 'At ' + v('x') + ' = 0 the line predicts ' + N(b) + ' ' + c.yu + '.' }, interMean(c, b, m)));
      return {
        q: 'A line of fit for this data is <b>' + lineEq(m, b) + '</b>, where ' + v('x') + ' is ' + c.xd + ' and ' + v('y') + ' is ' + c.yd + '. Predict the ' + c.y + ' for <b>' + N(x0) + ' ' + c.xus + '</b>, and say what the slope' + (level === 2 ? ' and the intercept mean.' : ' means.'),
        fig: { manip: { pts: data, xmax: c.xmax, ymax: c.ymax, xt: c.xt, yt: c.yt, xl: c.xl, yl: c.yl, fixed: { m: m, b: b }, eqLab: false, noRead: true } },
        steps: steps,
        verify: function () {   // the line through two of its own points, (0, b) and (10, 10m + b), read at x0 by proportion
          var y10 = m * 10 + b, alt = b + (y10 - b) * x0 / 10;
          return Math.abs(alt - yp) < 1e-9 && yp > 0 && yp < c.ymax && steps[4].choices[steps[4].ans] === slopeMean(c, m)[0][0];
        }
      };
    }
    if (level === 2) {   // the equation from two points on the drawn line, then a prediction
      var q, p, x1, x2, y1, y2, run;
      do {
        c = R.pick(CTX.slice(0, 4)); var f = R.pick(c.fm); p = f[0]; q = f[1]; m = r4(p / q);
        var mult = q * c.xt / gcd(q, c.xt);
        b = R.pick(c.b); x1 = mult * R.i(1, 2); run = mult * R.i(1, 3); x2 = x1 + run;
        y1 = r4(m * x1 + b); y2 = r4(m * x2 + b); x0 = R.i(c.xr[0], c.xr[1]); if (c.xt === 5) x0 = 5 * R.i(2, 7);
        tries++;
      } while ((x1 < c.xr[0] || x2 > c.xr[1] || y1 <= 0 || y2 <= 0 || y1 >= c.ymax || y2 >= c.ymax || m * x0 + b <= 0 || m * x0 + b >= c.ymax || x0 === x1 || x0 === x2 || m * c.xr[1] + b < 0 || m * c.xr[1] + b > c.ymax || (c.yu === 'drinks' && r4(m * x0 + b) % 1)) && tries < 400);
      if (tries >= 400) { c = CTX[1]; m = 2.5; b = 4; x1 = 2; x2 = 6; y1 = 9; y2 = 19; x0 = 8; }
      var dy = r4(y2 - y1), dx = r4(x2 - x1), yp2 = r4(m * x0 + b), d2 = scatter(R, c, m, b, 10, c.yt * 0.7);
      return {
        q: 'The scatter plot shows a line of fit through the points ' + pt(x1, y1) + ' and ' + pt(x2, y2) + '. Here ' + v('x') + ' is ' + c.xd + ' and ' + v('y') + ' is ' + c.yd + '. Find the slope and the ' + v('y') + '-intercept of the line, then predict the ' + c.y + ' for <b>' + N(x0) + ' ' + c.xus + '</b>.',
        fig: { manip: { pts: d2, xmax: c.xmax, ymax: c.ymax, xt: c.xt, yt: c.yt, xl: c.xl, yl: c.yl, fixed: { m: m, b: b }, eqLab: false, marks: [[x1, y1], [x2, y2]], noRead: true } },
        steps: [
          mc(R, { kind: 'decide', key: 'fit-slope', q: 'How do you find the slope of the line of fit?', hint: 'Slope = rise over run, between two points that are on the line.', why: v('m') + ' = ' + fr('change in ' + v('y'), 'change in ' + v('x')) + ', using the two marked points on the line.' },
            [['Use the two marked points on the line: change in ' + v('y') + ' over change in ' + v('x'), null], ['Use the first and last data points', 'Data points are usually off the line. Use points that are on the line of fit.'], ['Change in ' + v('x') + ' over change in ' + v('y'), 'That is run over rise. Slope is rise over run.']]),
          { kind: 'do', type: 'num', q: 'Change in ' + v('y') + ': ' + N(y2) + ' − ' + P(y1) + ' = ?', ans: [dy], hint: 'Subtract the ' + v('y') + '-values in the same order as the ' + v('x') + '-values.', why: eq(N(y2) + ' − ' + P(y1) + ' = ' + N(dy)), trap: { v: [-dy], say: 'Check the order: second point minus first point.' } },
          { kind: 'do', type: 'num', q: 'Change in ' + v('x') + ': ' + N(x2) + ' − ' + N(x1) + ' = ?', ans: [dx], hint: 'Same order as before.', why: eq(N(x2) + ' − ' + N(x1) + ' = ' + N(dx)) },
          { kind: 'do', type: 'num', final: 1, lab: 'Slope ' + v('m') + ' =', raw: true, q: 'Slope = ' + fr(N(dy), N(dx)) + ' = ?', ans: [m], show: N(m), hint: 'Divide the change in ' + v('y') + ' by the change in ' + v('x') + '.',
            trap: [{ v: [r4(dx / dy)], say: 'That is run over rise. Put the change in ' + v('y') + ' on top.' }, { v: [-m], say: 'Check the sign: the line goes ' + (m > 0 ? 'up' : 'down') + ' from left to right.' }],
            why: eq(v('m') + ' = ' + fr(N(dy), N(dx))) + eq(v('m') + ' = ' + N(m)) },
          mc(R, { kind: 'decide', key: 'fit-b', q: 'How do you find the ' + v('y') + '-intercept ' + v('b') + '?', hint: 'The point ' + pt(x1, y1) + ' is on the line, so it fits ' + v('y') + ' = ' + v('m') + v('x') + ' + ' + v('b') + '.', why: 'Substitute a point on the line into ' + v('y') + ' = ' + v('m') + v('x') + ' + ' + v('b') + ' and solve for ' + v('b') + '. (Or read where the line crosses the ' + v('y') + '-axis.)' },
            [['Substitute ' + pt(x1, y1) + ' into ' + v('y') + ' = ' + v('m') + v('x') + ' + ' + v('b') + ' and solve', null], ['It is the lowest ' + v('y') + '-value in the data', 'The intercept is where the line meets the ' + v('y') + '-axis (' + v('x') + ' = 0), not a data value.'], ['It is the same as the slope', 'The slope and the intercept are different numbers: rate and starting value.']]),
          { kind: 'do', type: 'num', final: 1, lab: v('y') + '-intercept ' + v('b') + ' =', raw: true, q: N(y1) + ' = ' + N(m) + '(' + N(x1) + ') + ' + v('b') + ', so ' + v('b') + ' = ' + N(y1) + ' − ' + P(r4(m * x1)) + ' = ?', ans: [b], hint: 'Work out ' + N(m) + ' × ' + N(x1) + ', then subtract it from ' + N(y1) + '.',
            trap: { v: [r4(y1 + m * x1)], say: 'Subtract ' + N(m) + ' × ' + N(x1) + ' from ' + N(y1) + ' (it moves to the other side).' },
            why: eq(N(y1) + ' = ' + N(r4(m * x1)) + ' + ' + v('b')) + eq(v('b') + ' = ' + N(b)) + 'So the line is ' + lineEq(m, b) + '.' },
          { kind: 'do', type: 'num', final: 1, lab: 'Predicted ' + c.y + ' =', raw: true, unit: c.yu, q: 'Predict: ' + v('y') + ' = ' + N(m) + '(' + N(x0) + ') + ' + N(b) + ' = ? ' + c.yu, ans: [yp2], hint: 'Multiply first, then add the intercept.',
            trap: { v: [r4(m + x0 + b)], say: N(m) + '(' + N(x0) + ') means multiply.' }, why: eq(v('y') + ' = ' + N(m) + '(' + N(x0) + ') + ' + N(b)) + eq(v('y') + ' = ' + N(yp2)) }
        ],
        verify: function () { var mm = (y2 - y1) / (x2 - x1), bb = y2 - mm * x2; return Math.abs(mm - m) < 1e-9 && Math.abs(bb - b) < 1e-9 && Math.abs(mm * x0 + bb - yp2) < 1e-9 && yp2 > 0; }
      };
    }
    // level 3: residuals for line A, compared with line B, and the intercept in context
    var rs, xsA, ysA, d, sA, sB, k0;
    do {
      c = R.pick(CTX.slice(0, 4)); m = R.pick(c.m); b = R.pick(c.b);
      xsA = []; var pool = []; for (var xx = c.xr[0]; xx <= c.xr[1]; xx += c.xt) pool.push(xx);
      while (xsA.length < 5) { var cand = R.pick(pool); if (xsA.indexOf(cand) < 0) xsA.push(cand); } xsA.sort(function (p1, p2) { return p1 - p2; });
      var unit = c.yt / 5; rs = xsA.map(function () { return unit * R.pick([-3, -2, -1, 1, 2, 3]); });
      d = unit * R.pick([5, 6, 7]) * (R.f() < 0.5 ? 1 : -1); ysA = xsA.map(function (x, i) { return r4(m * x + b + rs[i]); });
      sA = rs.reduce(function (a, r) { return a + Math.abs(r); }, 0); sB = rs.reduce(function (a, r) { return a + Math.abs(r + d); }, 0);
      k0 = R.i(0, 4); tries++;
    } while ((ysA.some(function (y) { return y <= 0 || y >= c.ymax; }) || rs.every(function (r) { return r > 0; }) || rs.every(function (r) { return r < 0; }) || sB <= sA + 4 || b - d <= 0 ) && tries < 400);
    var bB = r4(b - d), x3 = xsA[k0], y3 = ysA[k0], pr3 = r4(m * x3 + b), res3 = r4(y3 - pr3);
    var rB = rs.map(function (r) { return r4(r + d); }), rA = rs.map(function (r) { return r4(r); });
    var listA = rA.map(function (r, i) { return i === k0 ? '?' : N(r); }).join(', '), listB = rB.map(N).join(', ');
    var tbl = '<table class="lof-tbl" style="border-collapse:collapse;margin:6px 0;font-size:15px"><tr><th style="text-align:left;padding:3px 10px;border-bottom:1.5px solid #B9B19A">' + v('x') + ' (' + c.xus + ')</th>' + xsA.map(function (x) { return '<td style="padding:3px 10px;border-bottom:1.5px solid #B9B19A;text-align:center">' + N(x) + '</td>'; }).join('') + '</tr><tr><th style="text-align:left;padding:3px 10px">' + v('y') + ' (' + c.yu + ')</th>' + ysA.map(function (y) { return '<td style="padding:3px 10px;text-align:center">' + N(y) + '</td>'; }).join('') + '</tr></table>';
    var choicesFit = [['Line A: its residuals are smaller, and balanced above and below', null], ['Line B: every point is on the same side of it', 'Residuals all ' + (d > 0 ? 'positive' : 'negative') + ' mean every point is ' + (d > 0 ? 'above' : 'below') + ' the line: it is too ' + (d > 0 ? 'low' : 'high') + '.'], ['Line B: bigger residuals mean it reaches more points', 'Bigger residuals mean the points are farther from the line: a worse fit.']];
    var mfit = mix(R, choicesFit), mint = mix(R, interMean(c, b, m));
    return {
      q: 'Two lines are drawn for this data, where ' + v('x') + ' is ' + c.xd + ' and ' + v('y') + ' is ' + c.yd + '. <b>Line A</b>: ' + lineEq(m, b) + '. <b>Line B</b>: ' + lineEq(m, bB) + '.' + tbl +
        'Residuals for Line A: ' + listA + '. Residuals for Line B: ' + listB + '. Find the missing residual for Line A at ' + v('x') + ' = ' + N(x3) + ', decide which line fits better, and say what Line A\'s intercept means.',
      fig: { manip: { pts: xsA.map(function (x, i) { return [x, ysA[i]]; }), xmax: c.xmax, ymax: c.ymax, xt: c.xt, yt: c.yt, xl: c.xl, yl: c.yl, lines: [{ m: m, b: b, name: 'A', cls: 'lof-la' }, { m: m, b: bB, name: 'B', cls: 'lof-lb', lx: c.xmax * 0.84 }], residBtn: true, noRead: true } },
      steps: [
        mc(R, { kind: 'decide', key: 'resid-what', q: 'What is a residual?', hint: 'It says how far the actual point is from what the line predicts, and which side it is on.', why: '<div class="eqbox">residual = actual ' + v('y') + ' − predicted ' + v('y') + '</div>' },
          [['Actual ' + v('y') + ' − predicted ' + v('y'), null], ['Predicted ' + v('y') + ' − actual ' + v('y'), 'That flips the sign. A point above the line has a positive residual: actual − predicted.'], ['The distance from the point to the ' + v('y') + '-axis', 'A residual is the vertical gap between the point and the line.']]),
        { kind: 'do', type: 'num', q: 'Line A\'s prediction at ' + v('x') + ' = ' + N(x3) + ': ' + N(m) + '(' + N(x3) + ') + ' + N(b) + ' = ?', ans: [pr3], hint: 'Multiply first, then add.', why: eq(v('y') + ' = ' + N(m) + '(' + N(x3) + ') + ' + N(b)) + eq(v('y') + ' = ' + N(pr3)), trap: { v: [r4(m + x3 + b)], say: N(m) + '(' + N(x3) + ') means multiply.' } },
        { kind: 'do', type: 'num', final: 1, lab: 'Residual at ' + v('x') + ' = ' + N(x3) + ':', raw: true, unit: c.yu, q: 'Residual = actual − predicted = ' + N(y3) + ' − ' + P(pr3) + ' = ?', ans: [res3], hint: 'The actual value is in the table. Keep the sign.',
          trap: { v: [-res3], say: 'Actual minus predicted, in that order: ' + N(y3) + ' − ' + P(pr3) + '.' }, why: eq('residual = ' + N(y3) + ' − ' + P(pr3)) + eq('residual = ' + N(res3)) + (res3 > 0 ? 'Positive: the point is above Line A.' : 'Negative: the point is below Line A.') },
        mc(R, { kind: 'decide', key: 'judge-fit', q: 'How do you judge which line fits better?', hint: 'Press 📏 Show residuals: a good line keeps the sticks short.', why: 'A good fit has small residuals, with some positive and some negative.' },
          [['Compare the residuals: smaller, and balanced above and below, is better', null], ['Pick the line with more positive residuals', 'All positive means the line is below every point: too low.'], ['Pick the steeper line', 'Both lines here have the same slope. Fit is about the residuals.']]),
        { kind: 'do', type: 'num', q: 'Add the sizes of Line A\'s residuals (ignore the signs): ' + rA.map(function (r) { return N(Math.abs(r)); }).join(' + ') + ' = ?', ans: [r4(sA)], hint: 'Use the size of each residual, so −2 counts as 2.', why: eq(rA.map(function (r) { return N(Math.abs(r)); }).join(' + ') + ' = ' + N(r4(sA))) + 'For Line B the sizes add to ' + N(r4(sB)) + '.',
          trap: { v: [r4(rA.reduce(function (a, r) { return a + r; }, 0))], say: 'Ignore the signs: add how big each residual is.' } },
        { kind: 'do', type: 'mc', final: 1, q: 'Which line fits better?', ownq: 'Which line fits the data better?', choices: mfit.choices, ans: mfit.ans, trap: mfit.trap, hint: 'Compare ' + N(r4(sA)) + ' with ' + N(r4(sB)) + ', and look at the signs.', why: 'Line A: total residual size ' + N(r4(sA)) + ' against ' + N(r4(sB)) + ', and points fall on both sides of it.' },
        { kind: 'do', type: 'mc', final: 1, q: 'What does Line A\'s intercept, ' + N(b) + ', mean?', ownq: 'What does Line A\'s intercept, ' + N(b) + ', mean in this situation?', choices: mint.choices, ans: mint.ans, trap: mint.trap, hint: 'The intercept is ' + v('y') + ' when ' + v('x') + ' = 0.', why: eq(v('y') + ' = ' + N(m) + '(0) + ' + N(b) + ' = ' + N(b)) + c.z + ', the line predicts ' + N(b) + ' ' + c.yu + '.' }
      ],
      verify: function () {
        var resA = xsA.map(function (x, i) { return ysA[i] - (m * x + b); }), resB = xsA.map(function (x, i) { return ysA[i] - (m * x + bB); });
        var tA = resA.reduce(function (a, r) { return a + Math.abs(r); }, 0), tB = resB.reduce(function (a, r) { return a + Math.abs(r); }, 0);
        return Math.abs(resA[k0] - res3) < 1e-9 && tA < tB && Math.abs(tA - sA) < 1e-9 && resB.every(function (r, i) { return Math.abs(r - rB[i]) < 1e-9; }) && mfit.choices[mfit.ans] === choicesFit[0][0];
      }
    };
  }

  var HOOKLINES = [{ m: 27 / 8, b: 61 - 27 / 8, name: 'A', cls: 'lof-la', lx: 9.55, below: true }, { m: 4.4, b: 54, name: 'B', cls: 'lof-lb', lx: 8.6 }, { m: 9, b: 30, name: 'C', cls: 'lof-lc', lx: 6.5 }];
  SK[ID] = {
    id: ID, area: 'SP', name: 'Lines of fit', full: 'Lines of fit and linear models of data',
    manip: manip, gen: gen,
    hook: {
      q: 'A class recorded how long each student studied and their test score. Three students drew a line for the data. Which line fits the data best?',
      fig: { manip: nc({ lines: HOOKLINES, noRead: true }) },
      choices: ['Line A: it joins the first and last points', 'Line B: it runs through the middle, with points on both sides', 'Line C: it is the steepest, so it climbs with the scores'], ans: 1,
      after: 'Line B follows the whole cloud of points, with some above and some below. Line A depends on just two points, and Line C misses most of them. A line through the middle of a scatter plot is a <b>line of fit</b>, and you can use it to predict.'
    },
    notes: [
      { text: 'A <b>line of fit</b> follows the trend of a scatter plot. Drag the two round handles so the line runs through the middle of the points.',
        manip: nc({ h: [[1, 90], [9, 60]], drag: true }),
        blank: { type: 'manip', check: goodFit, ans: 'a line through the middle', fill: function (mm) { mm.set({ h: [[1, Math.round((BEST.m + BEST.b) * 2) / 2], [9, Math.round((BEST.m * 9 + BEST.b) * 2) / 2]] }); }, no: 'The line should rise with the points, with about as many points above it as below it.' },
        keep: 'A <b>line of fit</b> runs through the middle of the data: about as many points above as below.' },
      { text: 'A <b>residual</b> is the vertical gap from a point to the line: actual ' + v('y') + ' − predicted ' + v('y') + '. Press <b>📏 Show residuals</b>, drag a handle, and watch the sticks.',
        manip: nc({ h: [[1, 46], [9, 78]], drag: true, residBtn: true }),
        blank: { type: 'choose', choices: ['Short sticks, on both sides of the line', 'Long sticks, all on one side of the line', 'Sticks don\'t matter: the line just has to touch two points'], ans: 0, no: 'Each stick is a miss. Short sticks on both sides mean the line is close to every point.' },
        keep: '<b>Residual</b> = actual − predicted. A good fit has <b>short</b> residuals, some above and some below.' },
      { text: 'Jay draws his line through the first and last points only. Spot the mistake.',
        blank: { type: 'choose', choices: ['No mistake: the end points decide the line', 'The end points can be unusual. A line of fit follows all the points.', 'He should join the two highest points'], ans: 1, no: 'Look at Line A in the opening question: it missed the middle of the data.' },
        keep: 'Trap: don\'t just join the first and last points. Follow the whole cloud.' },
      { text: 'This line of fit is ' + lineEq(5, 50) + ', with ' + v('x') + ' = hours studied and ' + v('y') + ' = test score. The slope is the change in ' + v('y') + ' for each 1 more ' + v('x') + '.',
        manip: nc({ fixed: { m: 5, b: 50 } }),
        blank: { type: 'type', text: 'Each extra hour of study adds about {{0}} points.', ans: [5], no: 'The slope is the number multiplying ' + v('x') + ': 5.' },
        keep: 'Slope ' + v('m') + ' = 5: about {{0}} more points for each extra hour (a <b>rate</b>).' },
      { text: 'The <b>' + v('y') + '-intercept</b> is the predicted ' + v('y') + ' when ' + v('x') + ' = 0. In ' + lineEq(5, 50) + ', put in ' + v('x') + ' = 0.',
        blank: { type: 'type', text: 'With 0 hours of study, the predicted score is {{0}} points.', ans: [50], no: '5(0) + 50 = 50.' },
        keep: v('y') + '-intercept ' + v('b') + ' = 50: the predicted score with 0 hours is {{0}}.' },
      { text: 'Ben says the 5 in ' + lineEq(5, 50) + ' means "students start with 5 points." True or false?',
        blank: { type: 'choose', choices: ['True', 'False: 5 is the change per hour. The start (at 0 hours) is 50.'], ans: 1, no: 'The slope multiplies ' + v('x') + ': it is points per hour, not the starting score.' },
        keep: 'Trap: the slope is a rate (per 1 of ' + v('x') + '), not the starting value.' },
      { text: 'To predict, substitute the ' + v('x') + '-value into the equation. The dashed guide at ' + v('x') + ' = 6 lets you check on the graph.',
        manip: nc({ fixed: { m: 5, b: 50 }, guide: 6, noRead: true }),
        blank: { type: 'type', text: '5(6) + 50 = {{0}} points', ans: [80], no: '5 × 6 = 30, and 30 + 50 = 80.' },
        keep: 'Predict for 6 hours: ' + v('y') + ' = 5(6) + 50 = {{0}} points.' },
      { text: 'The data run from 1 to 9 hours. For 30 hours the equation gives 5(30) + 50 = 200 points, on a test out of 100.',
        blank: { type: 'choose', choices: ['Trust it: the equation says 200', 'Don\'t trust it: 30 hours is far outside the data, so the pattern may not hold', 'Use the slope instead: 5 points'], ans: 1, no: 'A line of fit only describes the data you have. Far outside it, the pattern can change.' },
        keep: 'Trap: predictions far outside the data are not reliable.' }
    ],
    example: {
      q: 'A line of fit for basketball practice is <b>' + lineEq(0.4, 10) + '</b>, where ' + v('x') + ' is minutes of practice a week and ' + v('y') + ' is free throws made out of 50. Predict for <b>45 minutes</b>, and say what 0.4 and 10 mean.',
      fig: { manip: { pts: [[5, 13], [10, 13], [15, 17], [20, 17], [25, 21], [30, 22], [35, 22], [40, 28], [50, 29], [55, 33]], xmax: 60, ymax: 50, xt: 5, yt: 5, xl: 'Practice (minutes a week)', yl: 'Free throws made', fixed: { m: 0.4, b: 10 }, noRead: true } },
      steps: [
        { type: 'mc', q: 'What does the slope 0.4 mean?', choices: ['About 0.4 more free throws for each extra minute of practice', 'Players start with 0.4 free throws', 'Each free throw takes 0.4 minutes'], ans: 0 },
        { type: 'mc', q: 'How do you predict for 45 minutes?', choices: ['Substitute ' + v('x') + ' = 45', 'Substitute ' + v('y') + ' = 45', 'Add 0.4 + 45'], ans: 0 },
        { type: 'num', q: '0.4 × 45 = ?', ans: [18] },
        { type: 'num', q: '18 + 10 = ? free throws', ans: [28] },
        { type: 'mc', q: 'What does the intercept 10 mean?', choices: ['With 0 minutes of practice, about 10 free throws are predicted', '10 more free throws for each minute', 'You must practise at least 10 minutes'], ans: 0 }
      ],
      whys: ['The slope multiplies ' + v('x') + ': free throws per minute of practice.', '45 is a number of minutes, the ' + v('x') + '-value.', '', '', 'The intercept is ' + v('y') + ' when ' + v('x') + ' = 0. Check on the graph: the line meets the ' + v('y') + '-axis at 10.']
    },
    summaryTitle: 'Lines of fit'
  };
  (function () { var w = SK[ID].example.whys; w[2] = eq('0.4 × 45 = 18'); w[3] = eq(v('y') + ' = 0.4(45) + 10') + eq(v('y') + ' = 28') + 'About 28 free throws. 45 minutes is inside the data, so the prediction is reasonable.'; })();
})();
