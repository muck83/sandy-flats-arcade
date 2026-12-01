/* Skill: Key features of graphs and tables (oa-key-features).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a graph explorer: a function graph on a
   square grid with a vertical tracer the student drags (or moves with the arrow keys). The tracer's point, a live
   readout (is the graph going up or down here?) and a linked table all update together. Guided practice in decide / do
   steps, then On your own. Problems are generated fresh; every answer is computed and then checked a second,
   independent way (sampling the graph point by point). */
(function () {
  'use strict';
  var ID = 'oa-key-features', SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var v = function (s) { return '<i class="mv">' + s + '</i>'; }, X = v('x'), Y = v('y'), F = v('f');
  function eq(h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; }
  function frac(a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function close(a, b) { return Math.abs(a - b) < 1e-9; }
  function num(n) {
    var r = Math.round(n * 1e9) / 1e9, s = r < 0 ? '−' : '', a = Math.abs(r);
    if (close(a, Math.round(a))) return s + Math.round(a);
    for (var d = 2; d <= 24; d++) { var k = a * d; if (Math.abs(k - Math.round(k)) < 1e-6) { var g = gcd(Math.round(k), d); return s + frac(Math.round(k) / g, d / g); } }
    return s + String(Math.round(a * 100) / 100);
  }
  function txt(n) { var r = Math.round(n * 100) / 100; return (r < 0 ? '−' : '') + Math.abs(r); }
  function par(n) { return n < 0 ? '(' + num(n) + ')' : num(n); }
  function fx(a) { return F + '(' + num(a) + ')'; }
  function shuffle(arr, R) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = R.i(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function mc(right, wrongs, R) {
    var items = [{ t: right, say: null }].concat(wrongs), sh = shuffle(items, R), traps = [];
    sh.forEach(function (it, i) { if (it.say) traps.push({ choice: i, say: it.say }); });
    return { choices: sh.map(function (it) { return it.t; }), ans: sh.indexOf(items[0]), trap: traps };
  }

  /* ---------------- the function behind a graph ----------------
     { type: 'para', a, h, k, dom?: [lo, hi] }: a(x − h)² + k.   { type: 'poly', pts: [[x, y], ...] }: line segments. */
  function evalF(fn, x) {
    if (fn.type === 'para') return fn.a * (x - fn.h) * (x - fn.h) + fn.k;
    var p = fn.pts;
    for (var i = 1; i < p.length; i++) if (x <= p[i][0] + 1e-9) return p[i - 1][1] + (p[i][1] - p[i - 1][1]) * (x - p[i - 1][0]) / (p[i][0] - p[i - 1][0]);
    return p[p.length - 1][1];
  }
  function domain(fn) { return fn.type === 'poly' ? [fn.pts[0][0], fn.pts[fn.pts.length - 1][0]] : (fn.dom || [-8, 8]); }

  /* ---------------- styles (once) ---------------- */
  function css() {
    if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return;
    var s = document.createElement('style'); s.id = 'sk-' + ID;
    s.textContent = [
      '.kf-manip{margin:10px 0;max-width:460px}',
      '.kf-pad{background:var(--paper,#FBF8EE);color:var(--paperink,#1B1A22);border-radius:12px;padding:10px}',
      '.kf-svg{display:block;width:100%;max-width:400px;height:auto;margin:0 auto;touch-action:none;user-select:none}',
      '.kf-gl{stroke:#D9D1BB;stroke-width:1}.kf-ax{stroke:#1B1A22;stroke-width:2}',
      '.kf-tl{font:600 11px var(--mono,monospace);fill:#3A3550;paint-order:stroke;stroke:#FBF8EE;stroke-width:3px}',
      '.kf-axl{font:italic 700 16px "STIX Two Text",serif;fill:#1B1A22}',
      '.kf-curve{stroke:#6B47C7;stroke-width:3;fill:none}.kf-end{fill:#6B47C7;stroke:#1B1A22;stroke-width:1}',
      '.kf-tr{stroke:#C2410C;stroke-width:2;stroke-dasharray:6 4}',
      '.kf-knob{fill:#FFC94A;stroke:#1B1A22;stroke-width:2.5;cursor:ew-resize}.kf-knob:focus{outline:none;stroke:#C2410C;stroke-width:4}',
      '.kf-dot{fill:#C2410C;stroke:#FBF8EE;stroke-width:2}',
      '.kf-tab{border-collapse:collapse;margin:8px auto 0;font:16px "STIX Two Text",serif}',
      '.kf-tab th{font:italic 700 16px "STIX Two Text",serif;padding:3px 8px;border:1.5px solid #CFC8B4;background:#F2ECDB}',
      '.kf-tab td{padding:3px 8px;text-align:center;border:1.5px solid #CFC8B4;min-width:2em;background:#fff}',
      '.kf-tab td.on{background:#FFE3B3;font-weight:700}',
      '.kf-read{font-size:15px;margin-top:6px;min-height:3.2em;color:var(--ink,#1B1A22);line-height:1.6}',
      '.kf-tip{font-size:13px;color:var(--muted,#5A5468);margin-top:2px}',
      '.kf-ftab{border-collapse:collapse;margin:8px 0;font:18px "STIX Two Text",serif;color:var(--ink,#1B1A22)}',
      '.kf-ftab th,.kf-ftab td{border:1.5px solid var(--line,#CFC8B4);padding:4px 12px;text-align:center;background:#fff}',
      '.kf-ftab th{font-style:italic;background:var(--paper,#FBF8EE)}'
    ].join('\n');
    document.head.appendChild(s);
  }
  css();

  /* ---------------- the manipulative: a graph explorer with a vertical tracer ----------------
     cfg: { fn, x (tracer start), table: [x-values] (a linked table), quiet (the readout gives only the tracer's x: the
            student reads the graph), xname, yname, still / noRead (On your own: no tracer, no readout) } */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', lo = -8, hi = 8, C = 21, P = 24, S = (hi - lo) * C + 2 * P, HB = S + 18;
    var fn = cfg.fn || { type: 'para', a: 1, h: 0, k: 0 }, dm = domain(fn), live = !cfg.still, locked = false;
    var st = { x: cfg.x != null ? cfg.x : 0 };
    function sv(tag, at, t) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (t != null) e.textContent = t; return e; }
    function gx(x) { return P + (x - lo) * C; } function gy(y) { return P + (hi - y) * C; }
    var node = document.createElement('div'); node.className = 'kf-manip';
    var pad = document.createElement('div'); pad.className = 'kf-pad'; node.appendChild(pad);
    var svg = sv('svg', { 'class': 'kf-svg', viewBox: '0 0 ' + S + ' ' + (live ? HB : S), role: 'img' }); pad.appendChild(svg);
    var tab = document.createElement('table'); tab.className = 'kf-tab'; if (cfg.table) pad.appendChild(tab);
    var read = document.createElement('div'); read.className = 'kf-read'; read.setAttribute('aria-live', 'polite');
    var cid = 'kfc' + Math.floor(Math.random() * 1e9), xn = cfg.xname || 'x', yn = cfg.yname || 'y';
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var cp = sv('clipPath', { id: cid }); cp.appendChild(sv('rect', { x: gx(lo), y: gy(hi), width: (hi - lo) * C, height: (hi - lo) * C })); svg.appendChild(cp);
      var i;
      for (i = lo; i <= hi; i++) { svg.appendChild(sv('line', { 'class': 'kf-gl', x1: gx(i), y1: gy(lo), x2: gx(i), y2: gy(hi) })); svg.appendChild(sv('line', { 'class': 'kf-gl', x1: gx(lo), y1: gy(i), x2: gx(hi), y2: gy(i) })); }
      svg.appendChild(sv('line', { 'class': 'kf-ax', x1: gx(lo), y1: gy(0), x2: gx(hi), y2: gy(0) })); svg.appendChild(sv('line', { 'class': 'kf-ax', x1: gx(0), y1: gy(lo), x2: gx(0), y2: gy(hi) }));
      // tick numbers move to the other side of an axis when the graph runs through their usual spot
      function near(x, y0, y1) { if (x < dm[0] - 0.3 || x > dm[1] + 0.3) return false; var yv = evalF(fn, Math.max(dm[0], Math.min(dm[1], x))); return yv >= y0 && yv <= y1; }
      for (i = lo + 2; i < hi; i += 2) if (i) {
        var below = !(near(i - 0.3, -1.3, 0.1) || near(i, -1.3, 0.1) || near(i + 0.3, -1.3, 0.1));
        svg.appendChild(sv('text', { 'class': 'kf-tl', x: gx(i), y: below ? gy(0) + 15 : gy(0) - 6, style: 'text-anchor:middle' }, txt(i)));
        var left = !(near(-0.25, i - 0.8, i + 0.8) || near(-0.7, i - 0.8, i + 0.8));
        svg.appendChild(sv('text', { 'class': 'kf-tl', x: left ? gx(0) - 5 : gx(0) + 5, y: gy(i) + 4, style: 'text-anchor:' + (left ? 'end' : 'start') }, txt(i)));
      }
      svg.appendChild(sv('text', { 'class': 'kf-axl', x: gx(hi) - 2, y: gy(0) - 7, style: 'text-anchor:end' }, xn));
      svg.appendChild(sv('text', { 'class': 'kf-axl', x: gx(0) + 8, y: gy(hi) + 14, style: 'text-anchor:start' }, yn));
      var d = '', x;
      for (x = dm[0]; x <= dm[1] + 1e-9; x += 0.05) d += (d ? ' L' : 'M') + gx(x).toFixed(1) + ',' + gy(evalF(fn, x)).toFixed(1);
      if (fn.type === 'poly') { d = ''; fn.pts.forEach(function (p, k) { d += (k ? ' L' : 'M') + gx(p[0]) + ',' + gy(p[1]); }); }
      svg.appendChild(sv('path', { 'class': 'kf-curve', d: d, 'clip-path': 'url(#' + cid + ')' }));
      if (fn.type === 'poly' || fn.dom) [dm[0], dm[1]].forEach(function (e) { var ye = evalF(fn, e); if (Math.abs(ye) <= hi) svg.appendChild(sv('circle', { 'class': 'kf-end', cx: gx(e), cy: gy(ye), r: 4.5 })); });
      if (live) {
        var tx = st.x, inD = tx >= dm[0] - 1e-9 && tx <= dm[1] + 1e-9, ty = inD ? evalF(fn, tx) : null;
        svg.appendChild(sv('line', { 'class': 'kf-tr', x1: gx(tx), y1: gy(hi), x2: gx(tx), y2: gy(lo) }));
        if (inD && Math.abs(ty) <= hi) svg.appendChild(sv('circle', { 'class': 'kf-dot', cx: gx(tx), cy: gy(ty), r: 6 }));
        var kb = sv('circle', { 'class': 'kf-knob', cx: gx(tx), cy: S + 4, r: 10 });
        if (!locked) {
          kb.setAttribute('tabindex', '0'); kb.setAttribute('role', 'slider'); kb.setAttribute('aria-valuemin', String(lo)); kb.setAttribute('aria-valuemax', String(hi)); kb.setAttribute('aria-valuenow', String(tx));
          kb.setAttribute('aria-label', 'Tracer at x = ' + txt(tx) + '. Left and right arrows move it.');
          kb.addEventListener('keydown', function (e) { var dd = { ArrowRight: 1, ArrowLeft: -1, ArrowUp: 1, ArrowDown: -1 }[e.key]; if (!dd) return; e.preventDefault(); set({ x: st.x + dd }); setTimeout(function () { var c = svg.querySelector('.kf-knob'); if (c) c.focus(); }, 0); });
        }
        svg.appendChild(kb);
      }
      svg.setAttribute('aria-label', 'Graph of a function on a grid from −8 to 8.' + (fn.type === 'poly' ? ' It is made of line segments joining ' + fn.pts.map(function (p) { return '(' + txt(p[0]) + ', ' + txt(p[1]) + ')'; }).join(', ') + '.' : ''));
      if (cfg.table) {
        var h = '<tr><th>' + xn + '</th>' + cfg.table.map(function (x) { return '<td' + (live && close(x, st.x) ? ' class="on"' : '') + '>' + num(x) + '</td>'; }).join('') + '</tr>';
        h += '<tr><th>' + (yn === 'y' ? 'f(x)' : yn) + '</th>' + cfg.table.map(function (x) { return '<td' + (live && close(x, st.x) ? ' class="on"' : '') + '>' + num(evalF(fn, x)) + '</td>'; }).join('') + '</tr>';
        tab.innerHTML = h;
      }
      if (cfg.noRead || !live) { read.innerHTML = ''; return; }
      if (cfg.quiet) { read.innerHTML = 'Tracer at ' + v(xn) + ' = <b>' + num(st.x) + '</b>. Read the graph where the tracer crosses it.'; return; }
      if (!inD) { read.innerHTML = 'Tracer at ' + v(xn) + ' = <b>' + num(st.x) + '</b>: the graph doesn\'t reach here.'; return; }
      var a = evalF(fn, Math.max(dm[0], st.x - 0.01)), b = evalF(fn, Math.min(dm[1], st.x + 0.01)), yv = evalF(fn, st.x), way;
      if (close(st.x, dm[0])) way = 'the left end of the graph';
      else if (close(st.x, dm[1])) way = 'the right end of the graph';
      else if (a < yv - 1e-9 && b < yv - 1e-9) way = '<b>a peak</b>: the graph goes up, then down';
      else if (a > yv + 1e-9 && b > yv + 1e-9) way = '<b>a valley</b>: the graph goes down, then up';
      else way = 'going <b>' + (b > a ? 'up ↗' : 'down ↘') + '</b> (reading left to right)';
      read.innerHTML = 'Tracer at ' + v(xn) + ' = <b>' + num(st.x) + '</b> · point (' + num(st.x) + ', ' + num(yv) + ')' + (close(yv, 0) ? ' · on the x-axis' : '') + (close(st.x, 0) ? ' · on the y-axis' : '') + '<br>Here the graph is ' + way + '.';
    }
    function set(o) { if (locked || !live) return; if (o.x != null) st.x = Math.max(lo, Math.min(hi, Math.round(o.x))); draw(); }
    var drag = false;
    function at(e) { var r = svg.getBoundingClientRect(); return ((e.clientX - r.left) * (S / r.width) - P) / C + lo; }
    svg.addEventListener('pointerdown', function (e) { if (!live || locked) return; drag = true; try { svg.setPointerCapture(e.pointerId); } catch (er) { } set({ x: at(e) }); e.preventDefault(); });
    svg.addEventListener('pointermove', function (e) { if (drag) set({ x: at(e) }); });
    svg.addEventListener('pointerup', function () { drag = false; });
    if (live) { node.appendChild(read); var tip = document.createElement('div'); tip.className = 'kf-tip'; tip.textContent = 'Drag across the graph to move the tracer (or tab to the yellow knob and use the arrow keys).'; node.appendChild(tip); }
    draw();
    return { node: node, get: function () { return { x: st.x }; }, set: set, lock: function () { locked = true; draw(); } };
  }

  /* ---------------- independent checks: sample the graph point by point ---------------- */
  function sample(fn) { var dm = domain(fn), out = []; for (var x = dm[0]; x <= dm[1] + 1e-9; x += 0.25) out.push([x, evalF(fn, x)]); return out; }

  /* ---------------- the problems ----------------
     level 1 (Emerging): a parabola: maximum or minimum, its value, the y-intercept. level 2 (Developed): a graph of line
     segments: x- and y-intercepts, the maximum, where it increases. level 3 (Deep, stretch): average rate of change
     over two intervals from a table. */
  function gen(level, R) {
    if (level === 1) {
      var a, h, k, y0, t = 0;
      do { a = R.f() < 0.5 ? 1 : -1; h = R.i(-4, 4); k = a > 0 ? R.i(-6, 2) : R.i(-2, 6); y0 = a * h * h + k; t++; }
      while ((h === 0 || k === h || Math.abs(y0) > 7 || y0 === 0 || y0 === k) && t < 200);
      var fn = { type: 'para', a: a, h: h, k: k }, isMax = a < 0;
      var d1 = mc('Find the turning point (the vertex) and read its ' + Y + '-coordinate', [
        { t: 'Find the turning point and read its ' + X + '-coordinate', say: 'The ' + X + '-coordinate says <i>where</i> it turns. The maximum or minimum <i>value</i> is how high or low: the ' + Y + '-coordinate.' },
        { t: 'Read where the graph crosses the y-axis', say: 'That is the y-intercept. The max or min is at the turning point.' }], R);
      var d2 = mc(isMax ? 'A maximum: the vertex is the highest point' : 'A minimum: the vertex is the lowest point', [
        { t: isMax ? 'A minimum: the vertex is the lowest point' : 'A maximum: the vertex is the highest point', say: 'Look at the shape: the graph opens ' + (isMax ? 'downward, so its vertex is the top.' : 'upward, so its vertex is the bottom.') }], R);
      var d3 = mc('Read the ' + Y + '-value where the graph crosses the y-axis (where ' + X + ' = 0)', [
        { t: 'Read where the graph crosses the x-axis', say: 'That is an x-intercept. The y-intercept is on the y-axis.' },
        { t: 'Read the ' + Y + '-value of the vertex', say: 'The vertex is the turning point, which is not on the y-axis here.' }], R);
      return {
        q: 'Here is the graph of ' + F + '. Does ' + F + ' have a maximum or a minimum, and what is its value? What is the y-intercept?',
        fig: { manip: { fn: fn, x: h > 0 ? -3 : 3, quiet: true } },
        steps: [
          { kind: 'decide', key: 'kf-maxhow', type: 'mc', q: 'How do you find the maximum or minimum value of a graph?', choices: d1.choices, ans: d1.ans, trap: d1.trap,
            hint: 'The value of a function is its output, ' + Y + '.', why: 'The max or min <b>value</b> is the ' + Y + '-coordinate of the turning point.' },
          { kind: 'do', type: 'mc', final: 1, q: 'The graph turns at (' + num(h) + ', ' + num(k) + '). Is that a maximum or a minimum?', ownq: 'Does ' + F + ' have a maximum or a minimum?', choices: d2.choices, ans: d2.ans, trap: d2.trap,
            hint: 'Does the graph open up (a valley) or down (a peak)?', why: 'It opens ' + (isMax ? 'down, so (' + num(h) + ', ' + num(k) + ') is the highest point: a maximum.' : 'up, so (' + num(h) + ', ' + num(k) + ') is the lowest point: a minimum.') },
          { kind: 'do', type: 'num', final: 1, lab: 'Max or min value =', ownq: 'Its maximum or minimum value', q: 'What is the ' + (isMax ? 'maximum' : 'minimum') + ' value of ' + F + '?', ans: [k],
            hint: 'Read across from the turning point to the y-axis.', why: 'The ' + (isMax ? 'maximum' : 'minimum') + ' value is ' + num(k) + ', at ' + X + ' = ' + num(h) + '.',
            trap: { v: [h], say: 'That is the ' + X + '-coordinate, where it happens. The value is the ' + Y + '-coordinate.' } },
          { kind: 'decide', key: 'kf-yint', type: 'mc', q: 'How do you find the y-intercept?', choices: d3.choices, ans: d3.ans, trap: d3.trap,
            hint: 'Every point on the y-axis has ' + X + ' = 0.', why: 'The y-intercept is the point where ' + X + ' = 0.' },
          { kind: 'do', type: 'num', final: 1, lab: 'y-intercept: ' + Y + ' =', q: 'Where does the graph cross the y-axis? ' + Y + ' = ?', ans: [y0],
            hint: 'Slide the tracer to ' + X + ' = 0 and read the height.', why: 'The graph crosses the y-axis at (0, ' + num(y0) + '), so ' + fx(0) + ' = ' + num(y0) + '.',
            trap: { v: [k], say: 'That is the vertex. The y-intercept is where the graph crosses the y-axis, at ' + X + ' = 0.' } }
        ],
        verify: function () {
          var s = sample(fn), best = s[0]; s.forEach(function (p) { if (isMax ? p[1] > best[1] : p[1] < best[1]) best = p; });
          return close(best[1], k) && close(best[0], h) && close(evalF(fn, 0), y0) && close(1 * 0 * 0 + a * h * h + k, y0);
        }
      };
    }
    if (level === 2) {
      var pts, r1, p, r2, Lx, Rx, M, yL, yR, y0b, tries = 0;
      for (;;) {
        tries++;
        r1 = R.i(-6, 1); p = r1 + R.i(2, 4); r2 = p + R.i(2, 4); Lx = r1 - R.i(1, 2); Rx = r2 + R.i(1, 2);
        M = R.i(2, 7); yL = -R.i(1, 4); yR = -R.i(1, 5);
        if (Lx < -7 || Rx > 7 || Lx >= 0 || Rx <= 0 || r1 === 0 || r2 === 0 || p === 0 || M === p) { if (tries < 400) continue; }
        pts = [[Lx, yL], [r1, 0], [p, M], [r2, 0], [Rx, yR]];
        // the y-axis crossing gets its own corner, with a whole-number height that keeps that piece going the same way
        var seg = -1; for (var j = 1; j < pts.length; j++) if (pts[j - 1][0] < 0 && pts[j][0] > 0) seg = j;
        if (seg < 0) { if (tries < 400) continue; }
        var ya = pts[seg - 1][1], yb = pts[seg][1], lowY = Math.min(ya, yb), highY = Math.max(ya, yb);
        if (highY - lowY < 2) { if (tries < 400) continue; }
        y0b = R.i(lowY + 1, highY - 1);
        if (y0b === r1 || y0b === r2 || y0b === 0 || y0b === M) { if (tries < 400) continue; }
        pts.splice(seg, 0, [0, y0b]);
        break;
      }
      var fn2 = { type: 'poly', pts: pts };
      var e1 = mc('Where the graph crosses the x-axis (where ' + Y + ' = 0)', [
        { t: 'Where the graph crosses the y-axis (where ' + X + ' = 0)', say: 'That is the y-intercept. The x-intercepts are on the x-axis.' },
        { t: 'At the highest point', say: 'The highest point is the maximum. Intercepts are where the graph meets an axis.' }], R);
      var e2 = mc('The ' + Y + '-coordinate of the highest point', [
        { t: 'The ' + X + '-coordinate of the highest point', say: 'That says where the peak is. The maximum value is how high it is: the ' + Y + '-coordinate.' },
        { t: 'The biggest ' + X + '-value on the graph', say: 'That is the right end of the graph, not its highest point.' }], R);
      var e3 = mc('Read left to right and find where the graph goes uphill', [
        { t: 'Read right to left and find where the graph goes uphill', say: 'Graphs are read left to right, like a sentence. Right to left, uphill is really downhill.' },
        { t: 'Find where the graph is above the x-axis', say: 'Above the axis means positive, not increasing. A graph can be above the axis and still go down.' }], R);
      return {
        q: 'Here is the graph of ' + F + ', made of line segments. Find the x-intercepts, the y-intercept and the maximum value of ' + F + ', and the interval where ' + F + ' increases.',
        fig: { manip: { fn: fn2, x: Rx, quiet: true } },
        steps: [
          { kind: 'decide', key: 'kf-xint', type: 'mc', q: 'Where are the x-intercepts?', choices: e1.choices, ans: e1.ans, trap: e1.trap,
            hint: 'An x-intercept is on the x-axis. What is ' + Y + ' there?', why: 'x-intercepts: the points where ' + Y + ' = 0.' },
          { kind: 'do', type: 'num', final: 1, lab: 'x-intercepts: ' + X + ' =', ownq: 'The x-intercepts (smaller one first)', q: 'Where does the graph cross the x-axis? Smaller one first.', ans: [r1, r2],
            hint: 'Find the two places the graph touches the horizontal axis.', why: 'The graph crosses the x-axis at (' + num(r1) + ', 0) and (' + num(r2) + ', 0).',
            trap: { v: [y0b], say: 'That number comes from the y-axis. The x-intercepts are on the x-axis.' } },
          { kind: 'do', type: 'num', final: 1, lab: 'y-intercept: ' + Y + ' =', q: 'Now the y-intercept: where does the graph cross the y-axis? ' + Y + ' = ?', ans: [y0b],
            hint: 'Slide the tracer to ' + X + ' = 0.', why: 'The graph crosses the y-axis at (0, ' + num(y0b) + ').',
            trap: { v: [r1, r2].filter(function (w) { return w !== y0b; }), say: 'That is an x-intercept. The y-intercept is where ' + X + ' = 0.' } },
          { kind: 'decide', key: 'kf-max', type: 'mc', q: 'What is the maximum value of ' + F + '?', choices: e2.choices, ans: e2.ans, trap: e2.trap,
            hint: 'The value of a function is its output.', why: 'The maximum value is the ' + Y + '-coordinate of the highest point.' },
          { kind: 'do', type: 'num', final: 1, lab: 'Maximum value =', q: 'The highest point is at ' + X + ' = ' + num(p) + '. What is the maximum value?', ans: [M],
            hint: 'Read across from the peak to the y-axis.', why: 'The peak is (' + num(p) + ', ' + num(M) + '), so the maximum value is ' + num(M) + '.',
            trap: { v: [p], say: 'That is where the peak is (its ' + X + '-coordinate). The maximum value is its height.' } },
          { kind: 'decide', key: 'kf-inc', type: 'mc', q: 'How do you find where ' + F + ' increases?', choices: e3.choices, ans: e3.ans, trap: e3.trap,
            hint: 'Move the tracer from left to right. When does the point rise?', why: 'Increasing: as ' + X + ' goes up (left to right), ' + Y + ' goes up too.' },
          { kind: 'do', type: 'num', final: 1, lab: 'From ' + X + ' =, to ' + X + ' =', ownq: F + ' increases from ' + X + ' = ? to ' + X + ' = ? (left end first)', q: F + ' increases from ' + X + ' = ? to ' + X + ' = ?', ans: [Lx, p],
            hint: 'Start at the left end of the graph and follow it uphill. Where does uphill stop?', why: 'From ' + X + ' = ' + num(Lx) + ' to ' + X + ' = ' + num(p) + ' the graph goes up. After the peak it goes down, from ' + X + ' = ' + num(p) + ' to ' + X + ' = ' + num(Rx) + '.',
            trap: [{ v: [Rx], say: 'From ' + X + ' = ' + num(p) + ' to ' + num(Rx) + ' the graph goes down (read it left to right).' }, { v: [M, yL].filter(function (w) { return w !== Lx && w !== p; }), say: 'An interval uses ' + X + '-values: where along the x-axis it goes up.' }] }
        ],
        verify: function () {
          var s = sample(fn2), best = s[0], ok = true; s.forEach(function (q) { if (q[1] > best[1]) best = q; });
          s.forEach(function (q, i) { if (i && q[0] <= p + 1e-9 && !(q[1] > s[i - 1][1])) ok = false; if (i && s[i - 1][0] >= p - 1e-9 && !(q[1] < s[i - 1][1])) ok = false; });
          var zeros = s.filter(function (q) { return close(q[1], 0); }).map(function (q) { return q[0]; });
          return ok && close(best[1], M) && close(best[0], p) && zeros.length === 2 && close(zeros[0], r1) && close(zeros[1], r2) && close(evalF(fn2, 0), y0b);
        }
      };
    }
    // level 3: average rate of change over two intervals, from a table (the graph is there too)
    var a3, h3, k3, xs, c, t3 = 0;
    a3 = R.f() < 0.5 ? 1 : -1; h3 = R.i(-2, 2); k3 = a3 > 0 ? R.i(-8, -1) : R.i(1, 8);
    xs = []; for (c = h3 - 3; c <= h3 + 3; c++) xs.push(c);
    var fn3 = { type: 'para', a: a3, h: h3, k: k3 }, fv = function (x) { return evalF(fn3, x); };
    var i1, j1, i2, j2, rA, rB;
    do { i1 = R.i(0, 4); j1 = i1 + R.i(2, 3); i2 = R.i(0, 4); j2 = i2 + R.i(2, 3); if (j1 > 6) j1 = 6; if (j2 > 6) j2 = 6;
      rA = (fv(xs[j1]) - fv(xs[i1])) / (xs[j1] - xs[i1]); rB = (fv(xs[j2]) - fv(xs[i2])) / (xs[j2] - xs[i2]); t3++;
    } while ((j1 - i1 < 2 || j2 - i2 < 2 || (i1 === i2 && j1 === j2) || close(rA, rB) || close(rA, 0) || close(rB, 0) || close(rA, fv(xs[j1]) - fv(xs[i1])) || close(rB, fv(xs[j2]) - fv(xs[i2]))) && t3 < 300);
    var xa = xs[i1], xb = xs[j1], xc = xs[i2], xd = xs[j2], dA = fv(xb) - fv(xa), dB = fv(xd) - fv(xc);
    var RATE = frac(F + '(' + v('b') + ') − ' + F + '(' + v('a') + ')', v('b') + ' − ' + v('a'));
    var g1 = mc(RATE, [
      { t: F + '(' + v('b') + ') − ' + F + '(' + v('a') + ')', say: 'That is only the change in ' + F + '. A rate divides it by the change in ' + X + '.' },
      { t: frac(v('b') + ' − ' + v('a'), F + '(' + v('b') + ') − ' + F + '(' + v('a') + ')'), say: 'Upside down: the change in ' + F + ' goes on top.' }], R);
    var lA = 'from ' + X + ' = ' + num(xa) + ' to ' + X + ' = ' + num(xb), lB = 'from ' + X + ' = ' + num(xc) + ' to ' + X + ' = ' + num(xd);
    var g5 = mc('From ' + X + ' = ' + num(rA > rB ? xa : xc) + ' to ' + X + ' = ' + num(rA > rB ? xb : xd), [
      { t: 'From ' + X + ' = ' + num(rA > rB ? xc : xa) + ' to ' + X + ' = ' + num(rA > rB ? xd : xb), say: 'Compare the two rates: ' + num(rA) + ' and ' + num(rB) + '. The greater number wins (a negative rate is less than a positive one).' },
      { t: 'They are the same', say: 'Work out both rates: ' + num(rA) + ' and ' + num(rB) + ' are different.' }], R);
    var tbl = { manip: { fn: fn3, table: xs, x: xs[0], quiet: true } };
    return {
      q: 'The table and graph show ' + F + '. Find the average rate of change of ' + F + ' ' + lA + ', and ' + lB + '. Which interval has the greater average rate of change?',
      fig: tbl,
      steps: [
        { kind: 'decide', key: 'kf-arc', type: 'mc', q: 'How do you find the average rate of change from ' + X + ' = ' + v('a') + ' to ' + X + ' = ' + v('b') + '?', choices: g1.choices, ans: g1.ans, trap: g1.trap,
          hint: 'It is the slope of the straight line joining the two points.', why: 'Average rate of change = ' + RATE + ': change in ' + F + ' over change in ' + X + '.' },
        { kind: 'do', type: 'num', q: 'Read the table: ' + fx(xb) + ' − ' + fx(xa) + ' = ?', ans: [dA], hint: fx(xb) + ' = ' + num(fv(xb)) + ' and ' + fx(xa) + ' = ' + num(fv(xa)) + '.',
          why: eq(fx(xb) + ' − ' + fx(xa) + ' = ' + num(fv(xb)) + ' − ' + par(fv(xa))) + eq(fx(xb) + ' − ' + fx(xa) + ' = ' + num(dA)), trap: { v: [fv(xa) - fv(xb)].filter(function (w) { return w !== dA; }), say: 'Subtract in order: the later value minus the earlier one.' } },
        { kind: 'do', type: 'num', final: 1, frac: true, lab: 'Rate ' + lA + ' =', q: 'Divide by the change in ' + X + ': ' + num(xb) + ' − ' + par(xa) + ' = ' + (xb - xa) + '. Average rate = ?', ans: [rA],
          hint: 'Change in ' + F + ' ÷ change in ' + X + ' = ' + num(dA) + ' ÷ ' + (xb - xa) + '.', why: eq('rate = ' + frac(num(dA), xb - xa)) + eq('rate = ' + num(rA)),
          trap: { v: [dA, (xb - xa) / dA], say: 'Divide the change in ' + F + ' by the change in ' + X + '.' } },
        { kind: 'do', type: 'num', final: 1, frac: true, lab: 'Rate ' + lB + ' =', q: 'Same again ' + lB + ': ' + frac(fx(xd) + ' − ' + fx(xc), num(xd) + ' − ' + par(xc)) + ' = ?', ans: [rB],
          hint: fx(xd) + ' = ' + num(fv(xd)) + ', ' + fx(xc) + ' = ' + num(fv(xc)) + '. The change in ' + X + ' is ' + (xd - xc) + '.', why: eq('rate = ' + frac(num(fv(xd)) + ' − ' + par(fv(xc)), xd - xc)) + eq('rate = ' + frac(num(dB), xd - xc)) + eq('rate = ' + num(rB)),
          trap: { v: [dB, -rB], say: 'Change in ' + F + ' (later minus earlier) over change in ' + X + '.' } },
        { kind: 'do', type: 'mc', final: 1, raw: false, q: 'Which interval has the greater average rate of change?', choices: g5.choices, ans: g5.ans, trap: g5.trap,
          hint: 'Compare ' + num(rA) + ' and ' + num(rB) + '.', why: num(Math.max(rA, rB)) + ' > ' + num(Math.min(rA, rB)) + '. A curve has no single slope: its average rate changes from interval to interval.' }
      ],
      verify: function () {
        var slopeA = (a3 * (xb - h3) * (xb - h3) - a3 * (xa - h3) * (xa - h3)) / (xb - xa), slopeB = a3 * (xc + xd - 2 * h3);
        return close(slopeA, rA) && close(slopeB, rB) && close(a3 * (xa + xb - 2 * h3), rA);
      }
    };
  }

  var NOTE_F = { type: 'para', a: -1, h: 1, k: 4 }, NOTE_T = [-2, -1, 0, 1, 2, 3, 4];
  function wrapWhys(g) { return function (level, R) { var p = g(level, R); p.steps.forEach(function (s) { if (s.why) s.why = '<div>' + s.why + '</div>'; }); return p; }; }
  SK[ID] = {
    id: ID, area: 'OA', name: 'Key features of graphs and tables', full: 'Key features of graphs and tables',
    manip: manip, gen: wrapWhys(gen),
    hook: {
      q: 'A ball is thrown up from a 3 m ledge. The graph shows its height ' + v('h') + ' (metres) after ' + v('t') + ' seconds. How high does the ball go?',
      fig: { manip: { fn: { type: 'para', a: -1, h: 1, k: 4, dom: [0, 3] }, x: 0, quiet: true, xname: 't', yname: 'h' } },
      choices: ['4 m', '1 m: that\'s where the top is', '3 m: that\'s where it starts'], ans: 0,
      after: '4 m. The top of the graph is the point (1, 4): it happens at 1 second (the ' + X + '-coordinate), and the height there, the <b>maximum value</b>, is 4 m (the ' + Y + '-coordinate). Intercepts, maximums and where a graph goes up are its <b>key features</b>.'
    },
    notes: [
      { text: 'The <b>y-intercept</b> is where a graph crosses the y-axis, where ' + X + ' = 0. Drag the tracer to ' + X + ' = 0.',
        manip: { fn: NOTE_F, x: -3, table: NOTE_T },
        blank: { type: 'manip', check: function (s) { return s.x === 0; }, ans: 'x = 0', fill: function (m) { m.set({ x: 0 }); }, no: 'Drag until the readout says x = 0 (the tracer sits on the y-axis).' },
        keep: '<b>y-intercept</b>: where the graph crosses the y-axis, at ' + X + ' = 0.' },
      { text: 'At ' + X + ' = 0 the graph is 3 units up (look at the table too).',
        blank: { type: 'type', text: 'f(0) = {{0}}, so the y-intercept is (0, {{0}})', ans: [3], no: 'Read the dot where the tracer crosses the graph at x = 0: it is at height 3.' },
        keep: 'Here ' + fx(0) + ' = {{0}}: the y-intercept is (0, {{0}}).' },
      { text: 'The <b>x-intercepts</b> are where a graph crosses the x-axis, where ' + Y + ' = 0. Find both: slide the tracer or look for 0 in the table.',
        manip: { fn: NOTE_F, x: 0, table: NOTE_T },
        blank: { type: 'type', text: 'x = {{0}} and x = {{1}}', ans: [-1, 3], anyOrder: true, no: 'The table has f(x) = 0 at x = −1 and x = 3.' },
        keep: '<b>x-intercepts</b>: where ' + Y + ' = 0. Here ' + X + ' = {{0}} and ' + X + ' = {{1}}.' },
      { text: 'The highest point of a graph gives its <b>maximum</b>. Move the tracer to the very top of this graph.',
        manip: { fn: NOTE_F, x: -2, table: NOTE_T },
        blank: { type: 'manip', check: function (s) { return s.x === 1; }, ans: 'x = 1', fill: function (m) { m.set({ x: 1 }); }, no: 'The top is where the readout says "a peak", at x = 1.' },
        keep: 'The highest point is (1, 4).' },
      { text: 'Sam says the maximum of this graph is 1, because the top is at ' + X + ' = 1. True or false?',
        blank: { type: 'choose', choices: ['True', 'False: the maximum value is 4, the height of the top'], ans: 1, no: 'The maximum value is how high the graph goes (the y-coordinate, 4). The 1 only says where.' },
        keep: 'Trap: the maximum <b>value</b> is the ' + Y + '-coordinate (4), not the ' + X + '-coordinate (1).' },
      { text: 'A graph <b>increases</b> where it goes uphill as you read it <b>left to right</b>. Slide the tracer across: where does this graph go up?',
        manip: { fn: NOTE_F, x: -3 },
        blank: { type: 'choose', choices: ['For x < 1', 'For x > 1', 'For y < 4'], fmt: true, ans: 0, no: 'Left of x = 1 the readout says "going up". After the peak it goes down.' },
        keep: 'This graph increases for ' + X + ' &lt; 1 and decreases for ' + X + ' &gt; 1.' },
      { text: 'Mia reads the graph from right to left and says it increases for ' + X + ' &gt; 1. What went wrong?',
        blank: { type: 'choose', choices: ['Nothing: it climbs as you go from right to left', 'Graphs are read left to right: for x > 1 the graph goes down'], fmt: true, ans: 1, no: 'Increasing means y goes up as x goes up, so always read left to right.' },
        keep: 'Trap: read graphs <b>left to right</b>. Increasing means ' + Y + ' goes up as ' + X + ' goes up.' },
      { text: 'The <b>average rate of change</b> from ' + X + ' = −1 to ' + X + ' = 1 is the change in ' + F + ' over the change in ' + X + ': ' + frac(F + '(1) − ' + F + '(−1)', '1 − (−1)') + '.',
        blank: { type: 'type', text: '(4 − 0) ÷ 2 = {{0}}', ans: [2], no: 'f(1) = 4 and f(−1) = 0, so the change is 4. The change in x is 2. 4 ÷ 2 = 2.' },
        keep: 'Average rate of change = ' + frac('change in ' + F, 'change in ' + X) + '. From ' + X + ' = −1 to 1: {{0}}.' }
    ],
    example: {
      q: 'The graph of ' + F + ' is made of line segments. Find the x-intercepts, the y-intercept, the maximum value and where ' + F + ' increases.',
      fig: { manip: { fn: { type: 'poly', pts: [[-6, -2], [-4, 0], [0, 2], [2, 5], [5, 0], [7, -3]] }, x: 7, quiet: true } },
      steps: [
        { type: 'mc', q: 'Where are the x-intercepts?', choices: ['Where the graph crosses the x-axis (y = 0)', 'Where it crosses the y-axis (x = 0)', 'At the highest point'], ans: 0 },
        { type: 'num', lab: 'x-intercepts: x =', q: 'The x-intercepts, smaller one first?', ans: [-4, 5] },
        { type: 'num', lab: 'y-intercept: y =', q: 'The y-intercept?', ans: [2] },
        { type: 'num', lab: 'Maximum value =', q: 'The highest point is at x = 2. The maximum value?', ans: [5] },
        { type: 'num', lab: 'From x =, to x =', q: 'f increases from x = ? to x = ?', ans: [-6, 2] }
      ],
      whys: ['An x-intercept is on the x-axis, where ' + Y + ' = 0.', 'The graph meets the x-axis at (−4, 0) and (5, 0).', 'It crosses the y-axis at (0, 2), so ' + fx(0) + ' = 2.',
        'The peak is (2, 5): the maximum value is 5, the height. (2 only says where.)', 'Reading left to right, the graph climbs from the left end, ' + X + ' = −6, up to the peak at ' + X + ' = 2. Then it goes down to ' + X + ' = 7.']
    },
    summaryTitle: 'Key features of graphs and tables'
  };
})();
