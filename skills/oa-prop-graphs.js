/* Skill: Proportional graphs: unit rate as slope (oa-prop-graphs).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a graph manipulative (a line through the
   origin with a draggable point, the unit rate shown at x = 1 and as rise over run), guided practice in decide / do
   steps, then On your own. Rise (change in y) is orange and run (change in x) is blue, as in the slope skill.
   Problems are generated fresh each time; every answer is computed and then checked a second, independent way. */
(function () {
  'use strict';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var v = function (s) { return '<i class="mv">' + s + '</i>'; };
  var eq = function (h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; };
  var fr = function (a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; };
  var RISE = function (h) { return '<span class="pg-rise">' + h + '</span>'; }, RUN = function (h) { return '<span class="pg-run">' + h + '</span>'; };
  var X = v('x'), Y = v('y'), K = v('k');
  function nm(n) { return String(Math.round(n * 100) / 100); }

  function css() {
    if (typeof document === 'undefined' || document.getElementById('sk-oa-prop-graphs')) return;
    var s = document.createElement('style'); s.id = 'sk-oa-prop-graphs';
    s.textContent = '.pg-rise{color:#FF9B6A;font-weight:700}.pg-run{color:#8DB8FF;font-weight:700}' +
      '.pg-manip .pg-rise,.pg-paper .pg-rise,.eqbox .pg-rise{color:#C2410C}.pg-manip .pg-run,.pg-paper .pg-run,.eqbox .pg-run{color:#1D4ED8}' +
      '.pg-manip{margin:10px 0;max-width:460px;background:var(--paper,#F7F3E3);color:var(--paperink,#1B1A22);border-radius:12px;padding:8px}' +
      '.pg-svg{width:100%;height:auto;display:block;touch-action:none}' +
      '.pg-gl{stroke:#D6CFBA;stroke-width:1}.pg-ax{stroke:#1B1A22;stroke-width:2}' +
      '.pg-tl{font:600 12px var(--mono,monospace);fill:#3A3550}.pg-axl{font:700 13px var(--ui,sans-serif);fill:#1B1A22}' +
      '.pg-axl.v{font:italic 600 17px "STIX Two Text","Times New Roman",serif}.pg-line{stroke:#1B1A22;stroke-width:3}.pg-line.b{stroke:#7A3FC0;stroke-dasharray:9 5}' +
      '.pg-runa{stroke:#1D4ED8;stroke-width:4}.pg-risea{stroke:#C2410C;stroke-width:4}' +
      '.pg-runt{font:700 13px var(--ui,sans-serif);fill:#1D4ED8;paint-order:stroke;stroke:#F7F3E3;stroke-width:4px}' +
      '.pg-riset{font:700 13px var(--ui,sans-serif);fill:#C2410C;paint-order:stroke;stroke:#F7F3E3;stroke-width:4px}' +
      '.pg-unit{stroke:#2E8F63;stroke-width:2.5;stroke-dasharray:5 4}.pg-unitt{font:700 13px var(--ui,sans-serif);fill:#1F6F49;paint-order:stroke;stroke:#F7F3E3;stroke-width:4px}' +
      '.pg-pt{fill:#1B1A22;stroke:#F7F3E3;stroke-width:2}.pg-pt.live{fill:#FFC94A;stroke:#1B1A22;stroke-width:3;cursor:move}.pg-pt.live:focus{outline:none;stroke:#C2410C;stroke-width:4}' +
      '.pg-ptl{font:700 13px var(--ui,sans-serif);fill:#1B1A22;paint-order:stroke;stroke:#F7F3E3;stroke-width:4px}' +
      '.pg-lname{font:800 14px var(--ui,sans-serif);paint-order:stroke;stroke:#F7F3E3;stroke-width:4px}' +
      '.pg-read{font-size:16px;margin:6px 4px 2px;min-height:1.4em;line-height:2}' +
      '.pg-tip{font-size:13px;color:#5A5468;margin:2px 4px}' +
      '.pg-paper{display:inline-block;vertical-align:top;background:var(--paper,#F7F3E3);color:var(--paperink,#1B1A22);border-radius:10px;padding:8px 14px;margin:6px 0}' +
      '.pg-tab{border-collapse:collapse;font:600 16px var(--ui,sans-serif)}.pg-tab th,.pg-tab td{border:1.5px solid #6B6480;padding:4px 14px;text-align:center}.pg-tab th{background:#EFE7CF}' +
      '.pg-cap{font:700 14px var(--ui,sans-serif);margin-bottom:4px}';
    document.head.appendChild(s);
  }

  /* ---------------- the manipulative: a proportional graph ----------------
     cfg: { xmax, ymax, ystep (value of one grid row), xl, yl (axis names), lines: [{ k, name, b (second style) }],
            pts: [{ x, y, lab }], drag: [x, y] (a draggable point P; the line goes through it), unit (show y at x = 1),
            tri (rise/run arrows from the origin to P), still / noRead } */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', still = !!cfg.still, noRead = !!cfg.noRead || still, locked = false;
    var xmax = cfg.xmax || 8, ymax = cfg.ymax || 24, ys = cfg.ystep || 2, rows = Math.round(ymax / ys), snap = cfg.ysnap || ys / 2;
    var live = !!cfg.drag && !still, st = { p: cfg.drag ? cfg.drag.slice() : null };
    var L = 52, T = 18, Rr = 34, B = 44, CW = Math.min(46, 360 / xmax), CH = Math.min(40, 280 / rows), W = L + xmax * CW + Rr, H = T + rows * CH + B;
    function sv(tag, at, t) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (t != null) e.textContent = t; return e; }
    function PX(x) { return L + x * CW; } function PY(y) { return T + (ymax - y) / ys * CH; }
    var svg = sv('svg', { 'class': 'pg-svg', viewBox: '0 0 ' + W + ' ' + H, role: 'img' });
    var read = document.createElement('div'); read.className = 'pg-read'; read.setAttribute('aria-live', 'polite');
    function lineTo(k, cls) {   // from the origin to the edge of the grid
      var xe = Math.min(xmax, ymax / k); svg.appendChild(sv('line', { 'class': 'pg-line' + (cls ? ' ' + cls : ''), x1: PX(0), y1: PY(0), x2: PX(xe), y2: PY(k * xe) })); return xe;
    }
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var i;
      for (i = 0; i <= xmax; i++) svg.appendChild(sv('line', { 'class': 'pg-gl', x1: PX(i), y1: PY(0), x2: PX(i), y2: PY(ymax) }));
      for (i = 0; i <= rows; i++) svg.appendChild(sv('line', { 'class': 'pg-gl', x1: PX(0), y1: PY(i * ys), x2: PX(xmax), y2: PY(i * ys) }));
      svg.appendChild(sv('line', { 'class': 'pg-ax', x1: PX(0), y1: PY(0), x2: PX(xmax), y2: PY(0) }));
      svg.appendChild(sv('line', { 'class': 'pg-ax', x1: PX(0), y1: PY(0), x2: PX(0), y2: PY(ymax) }));
      var lstep = rows > 12 ? 2 : 1;
      for (i = 0; i <= xmax; i++) svg.appendChild(sv('text', { 'class': 'pg-tl', x: PX(i), y: PY(0) + 16, 'text-anchor': 'middle' }, String(i)));
      for (i = lstep; i <= rows; i += lstep) svg.appendChild(sv('text', { 'class': 'pg-tl', x: PX(0) - 6, y: PY(i * ys) + 4, 'text-anchor': 'end' }, nm(i * ys)));
      var xl = cfg.xl || 'x', ylab = cfg.yl || 'y', my = (PY(0) + PY(ymax)) / 2;   // a lone x or y is a variable: italic serif, not turned
      svg.appendChild(sv('text', { 'class': 'pg-axl' + (xl.length === 1 ? ' v' : ''), x: (PX(0) + PX(xmax)) / 2, y: H - 6, 'text-anchor': 'middle' }, xl));
      svg.appendChild(sv('text', ylab.length === 1 ? { 'class': 'pg-axl v', x: 16, y: my + 5, 'text-anchor': 'middle' } : { 'class': 'pg-axl', x: 14, y: my, 'text-anchor': 'middle', transform: 'rotate(-90 14 ' + my + ')' }, ylab));
      (cfg.lines || []).forEach(function (ln) {
        var xe = lineTo(ln.k, ln.b ? 'b' : '');
        if (ln.name) { var top = ln.k * xe >= ymax - 0.01; svg.appendChild(sv('text', { 'class': 'pg-lname', x: PX(xe) - (top ? 12 : 4), y: PY(ln.k * xe) + (top ? 6 : -12), 'text-anchor': 'end', fill: ln.b ? '#7A3FC0' : '#1B1A22' }, ln.name)); }
      });
      var p = st.p;
      if (p && p[0] > 0) {
        var k = p[1] / p[0];
        lineTo(k);
        if (cfg.tri && !still) {
          svg.appendChild(sv('line', { 'class': 'pg-runa', x1: PX(0), y1: PY(0), x2: PX(p[0]), y2: PY(0) }));
          svg.appendChild(sv('line', { 'class': 'pg-risea', x1: PX(p[0]), y1: PY(0), x2: PX(p[0]), y2: PY(p[1]) }));
          svg.appendChild(sv('text', { 'class': 'pg-runt', x: PX(p[0] / 2), y: PY(0) - 6, 'text-anchor': 'middle' }, 'run ' + nm(p[0])));
          svg.appendChild(sv('text', { 'class': 'pg-riset', x: PX(p[0]) + 6, y: (PY(0) + PY(p[1])) / 2 + 12, 'text-anchor': 'start' }, 'rise ' + nm(p[1])));
        }
        if (cfg.unit && !still && k <= ymax) {
          svg.appendChild(sv('line', { 'class': 'pg-unit', x1: PX(1), y1: PY(0), x2: PX(1), y2: PY(k) }));
          svg.appendChild(sv('circle', { cx: PX(1), cy: PY(k), r: 5, fill: '#2E8F63' }));
          svg.appendChild(sv('text', { 'class': 'pg-unitt', x: PX(1) - 8, y: PY(k) - 8, 'text-anchor': 'end' }, 'x = 1'));
        }
      }
      (cfg.pts || []).forEach(function (q) {
        svg.appendChild(sv('circle', { 'class': 'pg-pt', cx: PX(q.x), cy: PY(q.y), r: 6 }));
        // the label sits above-left of the point, clear of a line rising to the right (below-right when near the y-axis)
        var lft = q.x >= 1.5; if (q.lab) svg.appendChild(sv('text', { 'class': 'pg-ptl', x: PX(q.x) + (lft ? -10 : 10), y: PY(q.y) + (lft ? -8 : 18), 'text-anchor': lft ? 'end' : 'start' }, q.lab));
      });
      if (p) {
        var c = sv('circle', { 'class': 'pg-pt' + (live && !locked ? ' live' : ''), cx: PX(p[0]), cy: PY(p[1]), r: live ? 9 : 6 });
        if (live && !locked) {
          c.setAttribute('tabindex', '0'); c.setAttribute('role', 'slider'); c.setAttribute('aria-label', 'Point P at (' + nm(p[0]) + ', ' + nm(p[1]) + '). Arrow keys move it.');
          c.addEventListener('keydown', function (e) {
            var d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, snap], ArrowDown: [0, -snap] }[e.key]; if (!d) return;
            e.preventDefault(); move([st.p[0] + d[0], st.p[1] + d[1]]); setTimeout(function () { var h = svg.querySelector('.pg-pt.live'); if (h) h.focus(); }, 0);
          });
        }
        svg.appendChild(c);
        var pl = p[0] >= 2; svg.appendChild(sv('text', { 'class': 'pg-ptl', x: PX(p[0]) + (pl ? -13 : 13), y: PY(p[1]) + (pl ? (p[1] > ymax * 0.9 ? 22 : -10) : 20), 'text-anchor': pl ? 'end' : 'start' }, 'P(' + nm(p[0]) + ', ' + nm(p[1]) + ')'));
      }
      svg.setAttribute('aria-label', 'Graph, ' + (cfg.xl || 'x') + ' from 0 to ' + xmax + ', ' + (cfg.yl || 'y') + ' from 0 to ' + ymax + '.' + (p ? ' A line from the origin through P(' + nm(p[0]) + ', ' + nm(p[1]) + ').' : '') +
        (cfg.pts || []).map(function (q) { return ' Point ' + (q.lab || '(' + q.x + ', ' + q.y + ')') + '.'; }).join(''));
      if (noRead || !p) { read.style.display = 'none'; return; }
      read.innerHTML = 'P(' + nm(p[0]) + ', ' + nm(p[1]) + ') · ' + Y + ' ÷ ' + X + ' = ' + fr(RISE(nm(p[1])), RUN(nm(p[0]))) + ' = <b>' + nm(p[1] / p[0]) + '</b> per 1' + (cfg.unit ? ' · at ' + X + ' = 1, ' + Y + ' = <b>' + nm(p[1] / p[0]) + '</b>' : '');
    }
    function move(q) { if (locked) return; var x = Math.max(1, Math.min(xmax, Math.round(q[0]))), y = Math.max(snap, Math.min(ymax, Math.round(q[1] / snap) * snap)); st.p = [x, Math.round(y * 1000) / 1000]; draw(); }
    var dragging = false;
    function at(e) { var r = svg.getBoundingClientRect(); return [((e.clientX - r.left) * (W / r.width) - L) / CW, ymax - ((e.clientY - r.top) * (H / r.height) - T) / CH * ys]; }
    if (live) {
      svg.addEventListener('pointerdown', function (e) { if (locked) return; dragging = true; try { svg.setPointerCapture(e.pointerId); } catch (er) { } move(at(e)); e.preventDefault(); });
      svg.addEventListener('pointermove', function (e) { if (dragging) move(at(e)); });
      svg.addEventListener('pointerup', function () { dragging = false; });
    }
    var node = document.createElement('div'); node.className = 'pg-manip'; node.appendChild(svg); node.appendChild(read);
    if (live) { var tp = document.createElement('div'); tp.className = 'pg-tip'; tp.textContent = 'Drag P (or tab to it and use the arrow keys). The line always goes through (0, 0).'; node.appendChild(tp); }
    draw();
    return { node: node, get: function () { return st.p ? { x: st.p[0], y: st.p[1], k: st.p[1] / st.p[0] } : {}; }, set: function (o) { if (locked) return; if (o.p) { st.p = o.p.slice(); draw(); } }, lock: function () { locked = true; draw(); } };
  }

  /* ---------------- the problems ---------------- */
  var CTX = [
    { who: 'Runner', x: 'time (s)', y: 'distance (m)', xu: 's', yu: 'm', per: 'metres per second', more: 'faster', verb: 'runs' },
    { who: 'Printer', x: 'time (min)', y: 'pages printed', xu: 'min', yu: 'pages', per: 'pages per minute', more: 'faster', verb: 'prints' },
    { who: 'Cyclist', x: 'time (h)', y: 'distance (km)', xu: 'h', yu: 'km', per: 'kilometres per hour', more: 'faster', verb: 'rides' },
    { who: 'Pump', x: 'time (min)', y: 'water (L)', xu: 'min', yu: 'L', per: 'litres per minute', more: 'faster', verb: 'pumps' }
  ];
  var RATES = [3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9];
  function shuffle(R, arr) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R.f() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function mc(R, opts, extra) {
    var idx = shuffle(R, opts.map(function (_, i) { return i; })), o = { type: 'mc', choices: idx.map(function (k) { return opts[k][0]; }), ans: idx.indexOf(0), trap: [] };
    idx.forEach(function (k, i) { if (opts[k][1]) o.trap.push({ choice: i, say: opts[k][1] }); });
    for (var key in extra) o[key] = extra[key];
    return o;
  }
  function xFor(R, k, lo, hi) { var x; do { x = R.i(lo, hi); } while (!Number.isInteger(k * x)); return x; }
  function grid(kmax, xmax) { var top = kmax * xmax, ys = top <= 24 ? 2 : top <= 48 ? 4 : top <= 60 ? 5 : 10; return { ystep: ys, ymax: Math.ceil(top / ys) * ys }; }

  function gen(level, R) {
    var c = R.pick(CTX);
    if (level === 1) {
      var k = R.pick([1.5, 2, 2.5, 3, 3.5, 4, 5]), x0 = xFor(R, k, 2, 6), y0 = k * x0, n = R.i(3, 12); if (n === x0) n++;
      var g = grid(k, 8);
      return {
        q: 'The graph shows a ' + c.who.toLowerCase() + '’s ' + c.y.replace(/ \(.*\)/, '') + ' over ' + c.x.replace(/ \(.*\)/, '') + '. It is a straight line through (0, 0) and the point (' + x0 + ', ' + y0 + '). Find the unit rate, and then ' + Y + ' when ' + X + ' = ' + n + '.',
        fig: { manip: { xmax: 8, ymax: g.ymax, ystep: g.ystep, xl: c.x, yl: c.y, lines: [{ k: k }], pts: [{ x: x0, y: y0, lab: '(' + x0 + ', ' + y0 + ')' }], noRead: true } },
        steps: [
          mc(R, [['Divide ' + Y + ' by ' + X + ': ' + y0 + ' ÷ ' + x0, null], ['Divide ' + X + ' by ' + Y + ': ' + x0 + ' ÷ ' + y0, 'That is ' + X + ' over ' + Y + '. The unit rate is ' + Y + ' for each 1 of ' + X + ': ' + Y + ' ÷ ' + X + '.'],
            ['Subtract: ' + y0 + ' − ' + x0, 'A rate compares by dividing, not subtracting.']],
            { kind: 'decide', key: 'pg-how', q: 'How do you get the unit rate from the point (' + x0 + ', ' + y0 + ')?', hint: 'The unit rate is how much ' + Y + ' there is for 1 of ' + X + '. Share ' + Y + ' out over the ' + X + '-steps.', why: 'Unit rate = ' + fr(Y, X) + ' for any point on a line through (0, 0).' }),
          { kind: 'do', type: 'num', final: 1, lab: 'unit rate =', unit: c.yu + ' per ' + c.xu, q: 'Unit rate = ' + y0 + ' ÷ ' + x0 + ' = ?', ans: [k], hint: 'How many ' + c.yu + ' for each 1 ' + c.xu + '?',
            why: eq(fr(RISE(y0), RUN(x0)) + ' = ' + nm(k)) + nm(k) + ' ' + c.yu + ' for every 1 ' + c.xu + '.', trap: { v: [x0 / y0], say: 'That is ' + X + ' ÷ ' + Y + '. Put ' + Y + ' on top.' } },
          mc(R, [['The ' + Y + '-value at ' + X + ' = 1, which is also the slope', null], ['The ' + Y + '-value where the line leaves the grid', 'That depends on how big the grid is. The unit rate is the ' + Y + '-value for 1 of ' + X + '.'],
            ['The ' + X + '-value where ' + Y + ' = 1', 'That is ' + X + ' per 1 of ' + Y + ': the rate flipped.']],
            { kind: 'decide', key: 'pg-where', q: 'Where can you see the unit rate on the graph?', hint: '“Per 1” means when ' + X + ' is 1.', why: 'At ' + X + ' = 1 the line is at ' + Y + ' = ' + nm(k) + '. That is also the slope: up ' + nm(k) + ' for every 1 across.' }),
          { kind: 'do', type: 'num', final: 1, lab: Y + ' =', unit: c.yu, q: 'Each 1 ' + c.xu + ' adds ' + nm(k) + ' ' + c.yu + '. When ' + X + ' = ' + n + ', ' + Y + ' = ?', ans: [k * n], hint: n + ' lots of the unit rate.',
            why: eq(Y + ' = ' + nm(k) + ' × ' + n) + eq(Y + ' = ' + nm(k * n) + ' ' + c.yu) + 'The equation is ' + Y + ' = ' + nm(k) + X + '.', trap: { v: [n / k, n + k], say: 'Multiply: ' + Y + ' = unit rate × ' + X + '.' } }
        ],
        verify: function () { return Math.abs(y0 / x0 - k) < 1e-9 && Math.abs((k * n) / n - y0 / x0) < 1e-9 && y0 <= g.ymax; }
      };
    }
    if (level === 2) {
      var kA = R.pick(RATES), kB; do { kB = R.pick(RATES); } while (Math.abs(kA - kB) < 0.5);
      var xs = [], t = 0; while (xs.length < 3 && t++ < 200) { var xx = xFor(R, kA, 2, 10); if (xs.indexOf(xx) < 0) xs.push(xx); } xs.sort(function (p, q) { return p - q; });
      var rowsA = xs.map(function (x) { return [x, kA * x]; }), lastY = rowsA[2][1], aWins = kA > kB;
      var tab = '<div class="pg-paper"><div class="pg-cap">' + c.who + ' A</div><table class="pg-tab"><tr><th>' + c.x + '</th>' + rowsA.map(function (r) { return '<td>' + r[0] + '</td>'; }).join('') + '</tr><tr><th>' + c.y + '</th>' + rowsA.map(function (r) { return '<td>' + nm(r[1]) + '</td>'; }).join('') + '</tr></table></div>' +
        ' <div class="pg-paper"><div class="pg-cap">' + c.who + ' B</div><span style="font:22px \'STIX Two Text\',serif">' + Y + ' = ' + nm(kB) + X + '</span></div>';
      return {
        q: c.who + ' A is shown in the table. ' + c.who + ' B follows ' + Y + ' = ' + nm(kB) + X + ', where ' + X + ' is ' + c.x + ' and ' + Y + ' is ' + c.y + '. Which one is ' + c.more + '?',
        fig: { html: tab },
        steps: [
          mc(R, [['Find each unit rate (per 1 ' + c.xu + ') and compare them', null], ['Compare the last number in A’s table, ' + nm(lastY) + ', with ' + nm(kB), 'Those are at different times: ' + nm(lastY) + ' is after ' + xs[2] + ' ' + c.xu + ', ' + nm(kB) + ' is after 1. Compare at the same ' + X + '.'],
            ['Compare the first numbers in each: ' + xs[0] + ' and ' + nm(kB), 'One is an ' + X + '-value and one is a rate. Compare the same thing: the amount per 1 ' + c.xu + '.']],
            { kind: 'decide', key: 'pg-compare', q: 'How can you compare a table with an equation?', hint: 'A fair comparison uses the same ' + X + '. Which ' + X + ' makes it easiest?', why: 'Compare unit rates: the amount for 1 ' + c.xu + ', the slope of each graph.' }),
          { kind: 'do', type: 'num', final: 1, lab: 'A’s unit rate =', unit: c.per, q: 'A’s unit rate: ' + Y + ' ÷ ' + X + ' for any row of the table = ?', ans: [kA], hint: 'Try the first row: ' + nm(rowsA[0][1]) + ' ÷ ' + xs[0] + '. Check another row gives the same.',
            why: eq(fr(nm(rowsA[0][1]), xs[0]) + ' = ' + nm(kA)) + 'Every row gives ' + nm(kA) + ', so A is proportional.', trap: { v: [xs[0] / rowsA[0][1]], say: 'That is ' + X + ' ÷ ' + Y + '. The unit rate is ' + Y + ' ÷ ' + X + '.' } },
          { kind: 'do', type: 'num', lab: 'B’s unit rate =', unit: c.per, q: 'In ' + Y + ' = ' + nm(kB) + X + ', what is B’s unit rate?', ans: [kB], hint: 'In ' + Y + ' = ' + K + X + ', the unit rate is ' + K + ', the number multiplying ' + X + '.',
            why: eq(Y + ' = ' + K + X) + K + ' = ' + nm(kB) + ': when ' + X + ' = 1, ' + Y + ' = ' + nm(kB) + '.', trap: { v: [1 / kB], say: 'The unit rate is the number that multiplies ' + X + ', as it is.' } },
          mc(R, [[c.who + ' ' + (aWins ? 'A' : 'B'), null], [c.who + ' ' + (aWins ? 'B' : 'A'), 'The ' + c.more + ' one has the greater unit rate. Compare the two numbers per 1 ' + c.xu + '.'], ['They are the same', 'The unit rates are not equal.']],
            { kind: 'do', final: 1, q: 'Which is ' + c.more + '?', hint: 'Greater unit rate = more ' + c.yu + ' every ' + c.xu + '.',
              why: nm(Math.max(kA, kB)) + ' > ' + nm(Math.min(kA, kB)) + ', so ' + c.who + ' ' + (aWins ? 'A' : 'B') + ' is ' + c.more + '. Its line would be steeper.' })
        ],
        verify: function () { return rowsA.every(function (r) { return Math.abs(r[1] - kA * r[0]) < 1e-9; }) && (kA > kB) === aWins && kA !== kB; }
      };
    }
    // level 3: a graph for A, a sentence for B
    var a3 = R.pick(RATES), b3; do { b3 = R.pick(RATES); } while (Math.abs(a3 - b3) < 0.5);
    var gx = xFor(R, a3, 2, 7), gy = a3 * gx, bx = xFor(R, b3, 6, 18), by = b3 * bx, aw = a3 > b3, gg = grid(a3, 8);
    var steep = mc(R, [[c.who + ' ' + (aw ? 'A' : 'B') + ' is ' + c.more + ', and its line is steeper', null],
      [c.who + ' ' + (aw ? 'A' : 'B') + ' is ' + c.more + ', but its line is less steep', 'A steeper line climbs more ' + c.yu + ' per ' + c.xu + ': steeper means a greater rate, not a smaller one.'],
      [c.who + ' ' + (aw ? 'B' : 'A') + ' is ' + c.more + ', and its line is steeper', 'Compare the unit rates again: the greater one is ' + c.more + '.'],
      [c.who + ' ' + (aw ? 'B' : 'A') + ' is ' + c.more + ', but its line is less steep', 'Compare the unit rates again, and remember steeper means a greater rate.']]);
    return {
      q: 'The graph shows ' + c.who + ' A. ' + c.who + ' B ' + c.verb + ' ' + nm(by) + ' ' + c.yu + ' in ' + bx + ' ' + c.xu + ' at a steady rate. Find both unit rates. Which is ' + c.more + ', and whose line would be steeper on the same axes?',
      fig: { manip: { xmax: 8, ymax: gg.ymax, ystep: gg.ystep, xl: c.x, yl: c.y, lines: [{ k: a3, name: 'A' }], pts: [{ x: gx, y: gy, lab: '(' + gx + ', ' + nm(gy) + ')' }], noRead: true } },
      steps: [
        mc(R, [['Pick a point on the line and divide its ' + Y + ' by its ' + X, null], ['Read the ' + Y + '-value where the line leaves the grid', 'That is at a different ' + X + ' for each line. Use ' + Y + ' ÷ ' + X + ' for a point.'], ['Divide the point’s ' + X + ' by its ' + Y, 'That is ' + X + ' per ' + Y + ', the rate flipped.']],
          { kind: 'decide', key: 'pg-graph', q: 'How do you read A’s unit rate from the graph?', hint: 'Use the labelled point.', why: 'Any point (' + X + ', ' + Y + ') on a line through (0, 0) gives the unit rate ' + fr(Y, X) + '.' }),
        { kind: 'do', type: 'num', final: 1, lab: 'A’s unit rate =', unit: c.per, q: 'A’s unit rate = ' + nm(gy) + ' ÷ ' + gx + ' = ?', ans: [a3], hint: 'Use the point (' + gx + ', ' + nm(gy) + ').', why: eq(fr(RISE(nm(gy)), RUN(gx)) + ' = ' + nm(a3)), trap: { v: [gx / gy], say: 'That is ' + X + ' ÷ ' + Y + '. Put ' + Y + ' on top.' } },
        mc(R, [[nm(by) + ' ÷ ' + bx, null], [bx + ' ÷ ' + nm(by), 'That gives ' + c.xu + ' per ' + c.yu.replace(/s$/, '') + ', the rate flipped.'], [nm(by) + ' − ' + bx, 'A rate divides; it does not subtract.']],
          { kind: 'decide', key: 'pg-words', q: 'How do you get B’s unit rate from the sentence?', hint: 'You want ' + c.yu + ' for 1 ' + c.xu + '.', why: 'Unit rate = amount ÷ time, so ' + c.yu + ' per 1 ' + c.xu + '.' }),
        { kind: 'do', type: 'num', final: 1, lab: 'B’s unit rate =', unit: c.per, q: 'B’s unit rate = ' + nm(by) + ' ÷ ' + bx + ' = ?', ans: [b3], hint: 'Share ' + nm(by) + ' ' + c.yu + ' equally over ' + bx + ' ' + c.xu + '.', why: eq(fr(nm(by), bx) + ' = ' + nm(b3)), trap: { v: [bx / by], say: 'That is time ÷ amount. Divide the amount by the time.' } },
        (function () { var s = steep; s.kind = 'do'; s.final = 1; s.q = 'Which is true?'; s.hint = 'Greater unit rate means a steeper line.';
          s.why = nm(Math.max(a3, b3)) + ' > ' + nm(Math.min(a3, b3)) + ': ' + c.who + ' ' + (aw ? 'A' : 'B') + ' is ' + c.more + ' and its line climbs more for each 1 across, so it is steeper.'; return s; })()
      ],
      verify: function () { return Math.abs(gy / gx - a3) < 1e-9 && Math.abs(by / bx - b3) < 1e-9 && (a3 > b3) === aw && gy <= gg.ymax; }
    };
  }

  SK['oa-prop-graphs'] = {
    id: 'oa-prop-graphs', area: 'OA', name: 'Proportional graphs', full: 'Proportional graphs: unit rate as slope',
    manip: manip, gen: gen,
    hook: {
      q: 'Two runners. Ana runs 30 m in 5 s. Ben runs 40 m in 8 s. Who is faster?',
      fig: { manip: { xmax: 8, ymax: 48, ystep: 4, xl: 'time (s)', yl: 'distance (m)', lines: [{ k: 6, name: 'Ana' }, { k: 5, name: 'Ben', b: 1 }], pts: [{ x: 5, y: 30 }, { x: 8, y: 40 }], noRead: true } },
      choices: ['Ana', 'Ben: he ran further', 'The same'], ans: 0,
      after: 'Ana runs 6 m every second; Ben only 5. Ben ran further only because he ran longer. To compare fairly, find the amount <b>per 1 second</b>: the <b>unit rate</b>. On a graph, it is the slope, so Ana’s line is steeper.'
    },
    notes: [
      { text: 'A proportional relationship graphs as a straight line through (0, 0). Drag P so the line goes through (4, 10).',
        manip: { xmax: 8, ymax: 24, ystep: 2, drag: [2, 8], tri: true, xl: 'x', yl: 'y' },
        blank: { type: 'manip', check: function (s) { return s.x === 4 && Math.abs(s.y - 10) < 1e-9; }, ans: '(4, 10)', fill: function (m) { m.set({ p: [4, 10] }); }, no: 'Drag P to 4 across and 10 up; the readout shows where it is.' },
        keep: 'Proportional: a straight line through (0, 0).' },
      { text: 'The <b>unit rate</b> is how much ' + Y + ' there is for each 1 of ' + X + '. Read it on the line at ' + X + ' = 1.',
        manip: { xmax: 8, ymax: 24, ystep: 2, drag: [4, 10], unit: true, noRead: true, xl: 'x', yl: 'y' },
        blank: { type: 'type', text: 'At x = 1, y = {{0}}', ans: [2.5], no: 'The green dashed line meets the line halfway between 2 and 3. Or work it out: 10 ÷ 4.' },
        keep: 'Unit rate = the ' + Y + '-value at ' + X + ' = 1. Through (4, 10): {{0}}.' },
      { text: 'The unit rate is also the slope: ' + RISE('rise') + ' over ' + RUN('run') + ' from (0, 0) to any point. From (0, 0) to (4, 10):',
        blank: { type: 'type', text: 'm = ' + fr(RISE('10'), RUN('4')) + ' = {{0}}', ans: [2.5], no: '10 ÷ 4 = 2.5.' },
        keep: 'Unit rate = slope = ' + fr(Y, X) + ' for any point. ' + fr(RISE('10'), RUN('4')) + ' = {{0}}.' },
      { text: 'The equation of a proportional line is ' + Y + ' = ' + K + X + ', where ' + K + ' is the unit rate. Which is the equation of the line through (4, 10)?',
        blank: { type: 'choose', choices: ['y = 2.5x', 'y = 4x', 'y = x + 2.5', 'y = 10x'], fmt: true, ans: 0, no: 'The number multiplying ' + X + ' is the unit rate, 2.5.' },
        keep: '<div class="eqbox">' + Y + ' = ' + K + X + '</div> ' + K + ' = unit rate = slope.' },
      { text: 'Spot the mistake: Mo finds the unit rate from (4, 10) as 4 ÷ 10 = 0.4.',
        blank: { type: 'choose', choices: ['He divided ' + X + ' by ' + Y + '; the unit rate is ' + Y + ' ÷ ' + X + ' = 2.5', 'Nothing: 0.4 is right', 'He should subtract: 10 − 4 = 6'], ans: 0, no: 'The unit rate is ' + Y + ' for each 1 of ' + X + ', so ' + Y + ' goes on top.' },
        keep: 'Trap: ' + fr(X, Y) + ' is the rate flipped. Unit rate = ' + fr(Y, X) + '.' },
      { text: 'Drag P to make the line steeper and watch the readout. What happens to the unit rate?',
        manip: { xmax: 8, ymax: 24, ystep: 2, drag: [4, 8], tri: true, xl: 'x', yl: 'y' },
        blank: { type: 'choose', choices: ['It goes up: a steeper line has a greater unit rate', 'It goes down: steeper means slower', 'It stays the same'], ans: 0, no: 'A steeper line climbs more for each 1 across, so ' + Y + ' ÷ ' + X + ' is bigger.' },
        keep: 'Steeper line = greater unit rate (faster). Trap: thinking steeper is slower.' },
      { text: 'True or false: Runner A has gone 40 m after 8 s and Runner B 30 m after 5 s, so A is faster.',
        blank: { type: 'choose', choices: ['True: 40 is more than 30', 'False: compare at the same time. A runs 5 m per s, B runs 6 m per s'], ans: 1, no: '40 m and 30 m are at different times. Per 1 second: 40 ÷ 8 = 5 and 30 ÷ 5 = 6.' },
        keep: 'Trap: comparing ' + Y + '-values at different ' + X + '. Compare unit rates instead.' },
      { text: 'A table is proportional when ' + Y + ' ÷ ' + X + ' is the same in every row: 2 → 13, 4 → 26, 6 → 39.',
        blank: { type: 'type', text: 'y ÷ x = {{0}} in every row', ans: [6.5], no: '13 ÷ 2 = 6.5, 26 ÷ 4 = 6.5, 39 ÷ 6 = 6.5.' },
        keep: 'Table: the unit rate is ' + Y + ' ÷ ' + X + ' in any row. 2 → 13 gives {{0}}.' }
    ],
    example: {
      q: 'Runner A: 21 m in 3 s and 35 m in 5 s (a table). Runner B: ' + Y + ' = 6.5' + X + '. Who is faster?',
      fig: { manip: { xmax: 6, ymax: 42, ystep: 6, xl: 'time (s)', yl: 'distance (m)', lines: [{ k: 7, name: 'A' }], pts: [{ x: 3, y: 21, lab: '(3, 21)' }, { x: 5, y: 35, lab: '(5, 35)' }], noRead: true } },
      steps: [
        { type: 'mc', q: 'How do you compare them?', choices: ['Find each unit rate and compare', 'Compare 35 with 6.5', 'Compare 3 with 6.5'], ans: 0 },
        { type: 'num', q: 'A’s unit rate: 21 ÷ 3 = ? m per s', ans: [7] },
        { type: 'num', q: 'B’s unit rate in ' + Y + ' = 6.5' + X + ': ? m per s', ans: [6.5] },
        { type: 'mc', q: 'Who is faster?', choices: ['Runner A', 'Runner B'], ans: 0 },
        { type: 'mc', q: 'Whose line is steeper?', choices: ['A’s line', 'B’s line'], ans: 0 }
      ],
      whys: ['A fair comparison uses the same time: 1 second. That is the unit rate.', eq(fr(RISE('21'), RUN('3')) + ' = 7') + 'And 35 ÷ 5 = 7 too, so A is proportional.', eq(Y + ' = ' + K + X) + K + ' = 6.5 m per s.', '7 > 6.5, so A is faster.', 'A greater unit rate is a greater slope: A’s line is steeper.']
    },
    summaryTitle: 'Proportional graphs'
  };
})();
