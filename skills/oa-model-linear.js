/* Skill: Construct a linear model: rate and initial value (oa-model-linear).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a "step back" staircase: two data
   points on a graph with a table beside it. The rate is the change in y over the change in x (rise orange, run blue,
   everywhere in the skill). From the first point the student steps back one run at a time, taking off one rise each
   step, until x = 0: that y is the initial value b. Guided practice in decide / do steps, then On your own. Problems
   are generated fresh; every answer is computed from the two points and then checked a second, independent way (the
   model must give back both points, or every column of the table). */
(function () {
  'use strict';
  var ID = 'oa-model-linear', SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var v = function (s) { return '<i class="mv">' + s + '</i>'; }, X = v('x'), Y = v('y'), M = v('m'), B = v('b');
  function EQ(h) { return '<div class="eqln">' + h + '</div>'; }
  function eq(h) { return E() && E().eq ? E().eq(h) : EQ(h); }
  function frac(a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function close(a, b) { return Math.abs(a - b) < 1e-9; }
  function num(n) {
    var r = Math.round(n * 1e9) / 1e9, s = r < 0 ? '−' : '', a = Math.abs(r);
    if (close(a, Math.round(a))) return s + Math.round(a);
    for (var d = 2; d <= 24; d++) { var k = a * d; if (close(k, Math.round(k))) { var g = gcd(Math.round(k), d); return s + frac(Math.round(k) / g, d / g); } }
    return s + String(Math.round(a * 1000) / 1000);
  }
  function txt(n) { var r = Math.round(n * 1e9) / 1e9; if (close(r, Math.round(r))) return (r < 0 ? '−' : '') + Math.abs(Math.round(r)); for (var d = 2; d <= 24; d++) { var k = Math.abs(r) * d; if (close(k, Math.round(k))) { var g = gcd(Math.round(k), d); return (r < 0 ? '−' : '') + Math.round(k) / g + '/' + d / g; } } return String(r); }
  function par(n) { return n < 0 ? '(' + num(n) + ')' : num(n); }
  function plus(b) { return (b < 0 ? ' − ' : ' + ') + num(Math.abs(b)); }
  function xT(a) { return close(a, 1) ? X : close(a, -1) ? '−' + X : num(a) + X; }
  function line(m, b) { return Y + ' = ' + (close(m, 0) ? num(b) : xT(m) + (close(b, 0) ? '' : plus(b))); }
  function RISE(h) { return '<span class="ml-rise">' + h + '</span>'; } function RUN(h) { return '<span class="ml-run">' + h + '</span>'; }
  function shuffle(arr, R) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = R.i(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function mc(right, wrongs, R) {
    var items = [{ t: right, say: null }].concat(wrongs), sh = shuffle(items, R), traps = [];
    sh.forEach(function (it, i) { if (it.say) traps.push({ choice: i, say: it.say }); });
    return { choices: sh.map(function (it) { return it.t; }), ans: sh.indexOf(items[0]), trap: traps };
  }
  function pt(x, y) { return '(' + num(x) + ', ' + num(y) + ')'; }

  /* ---------------- styles (once) ---------------- */
  function css() {
    if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return;
    var s = document.createElement('style'); s.id = 'sk-' + ID;
    s.textContent = [
      '.ml-rise{color:#C2410C;font-weight:700}.ml-run{color:#1D4ED8;font-weight:700}',
      '.ml-manip{margin:10px 0;max-width:620px}',
      '.ml-pad{background:var(--paper,#FBF8EE);color:var(--paperink,#1B1A22);border-radius:12px;padding:10px;display:flex;flex-wrap:wrap;gap:8px 14px;align-items:flex-start}',
      '.ml-svg{display:block;flex:1 1 280px;max-width:380px;width:100%;height:auto}',
      '.ml-gl{stroke:#DDD5BF;stroke-width:1}.ml-ax{stroke:#1B1A22;stroke-width:2}',
      '.ml-tl{font:600 14px var(--mono,monospace);fill:#3A3550}',
      '.ml-axl{font:600 15px var(--ui,sans-serif);fill:#1B1A22}',
      '.ml-seg{stroke:#6B47C7;stroke-width:3}.ml-ext{stroke:#6B47C7;stroke-width:2.5;stroke-dasharray:7 6}',
      '.ml-runa{stroke:#1D4ED8;stroke-width:3.5;fill:none}.ml-risea{stroke:#C2410C;stroke-width:3.5;fill:none}',
      '.ml-pt{fill:#6B47C7;stroke:#fff;stroke-width:2}.ml-sp{fill:#fff;stroke:#1B1A22;stroke-width:2}.ml-b{fill:#FFC94A;stroke:#1B1A22;stroke-width:2.5}',
      '.ml-ptl{font:700 15px var(--ui,sans-serif);fill:#1B1A22;paint-order:stroke;stroke:#FBF8EE;stroke-width:4px}',
      '.ml-tw{flex:0 0 auto;min-height:230px}',
      '.ml-tab{border-collapse:collapse;font:16px "STIX Two Text",serif}',
      '.ml-tab th{font:italic 700 17px "STIX Two Text",serif;padding:3px 12px;border-bottom:2px solid #1B1A22}',
      '.ml-tab td{padding:2px 12px;text-align:center;height:24px}',
      '.ml-tab tr.new td.v{background:#FFF1C9}.ml-tab tr.b0 td.v{background:#FFD86B;font-weight:700}',
      '.ml-tab td.d{font:700 12px var(--ui,sans-serif);padding:0 4px;text-align:left;vertical-align:top}',
      '.ml-tab td.dx{text-align:right}',
      '.ml-btns{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}',
      '.ml-btns .btn{background:#fff;color:#1B1A22;border-color:#B9B09A}',
      '.ml-read{font-size:15px;margin-top:6px;min-height:2.9em;color:var(--ink,#1B1A22);line-height:1.6}',
      '.ml-tip{font-size:13px;color:var(--muted,#5A5468);margin-top:2px}',
      '.ml-ftab{border-collapse:collapse;margin:8px 0;font:18px "STIX Two Text",serif;color:var(--ink,#1B1A22)}',
      '.ml-ftab th,.ml-ftab td{border:1.5px solid var(--line,#CFC8B4);padding:4px 14px;text-align:center;background:#fff}',
      '.ml-ftab th{background:var(--paper,#FBF8EE);font:600 14px var(--ui,sans-serif);text-align:left}'
    ].join('\n');
    document.head.appendChild(s);
  }
  css();

  /* ---------------- the manipulative: two points, a table, and a staircase that steps back to x = 0 ----------------
     cfg: { p1: [x, y], p2: [x, y] (x1 < x2), run (the step size, default 1: x1 must be a multiple of it), xl, yl (axis
            words), stairs (default true: the ◀ Step back buttons), between ('plain': rise and run arrows from p1 to p2
            with no numbers), fixed (points and table only), still, noRead } */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', p1 = cfg.p1 || [2, 7], p2 = cfg.p2 || [6, 15], run = cfg.run || 1;
    var m = (p2[1] - p1[1]) / (p2[0] - p1[0]), b = p1[1] - m * p1[0], rise = m * run, nSteps = Math.round(p1[0] / run);
    var live = !cfg.still && !cfg.fixed && cfg.stairs !== false, locked = false, st = { k: 0 };
    if (cfg.k) st.k = Math.max(0, Math.min(Math.round(p1[0] / run), cfg.k));
    function sv(tag, at, t) { var e = document.createElementNS(NS, tag); for (var kk in at) e.setAttribute(kk, at[kk]); if (t != null) e.textContent = t; return e; }
    var W = 380, H = 300, L = 50, Rr = W - 16, T = 16, Bt = H - 40;
    var xmax = Math.max(p2[0] + 1, 4), ys = [p1[1], p2[1], b, 0], lo = Math.min.apply(null, ys), hi = Math.max.apply(null, ys);
    var steps = [1, 2, 5, 10, 20, 25, 50, 100], ystep = steps.filter(function (s) { return (hi - lo) / s <= 9; })[0] || 200;
    var ymin = Math.floor(lo / ystep) * ystep, ymax = Math.ceil(hi / ystep) * ystep + ystep;
    var xstep = xmax > 12 ? 2 : 1;
    function gx(x) { return L + (x / xmax) * (Rr - L); } function gy(y) { return Bt - ((y - ymin) / (ymax - ymin)) * (Bt - T); }
    var node = document.createElement('div'); node.className = 'ml-manip';
    var pad = document.createElement('div'); pad.className = 'ml-pad'; node.appendChild(pad);
    var svg = sv('svg', { 'class': 'ml-svg', viewBox: '0 0 ' + W + ' ' + H, role: 'img' }); pad.appendChild(svg);
    var tw = document.createElement('div'); tw.className = 'ml-tw'; pad.appendChild(tw);
    var read = document.createElement('div'); read.className = 'ml-read'; read.setAttribute('aria-live', 'polite');
    var mid = 'mla' + Math.floor(Math.random() * 1e9);
    function arrow(x1, y1, x2, y2, cls, col) { return sv('line', { 'class': cls, x1: x1, y1: y1, x2: x2, y2: y2, 'marker-end': 'url(#' + mid + col + ')' }); }
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var defs = sv('defs', {}); [['r', '#1D4ED8'], ['o', '#C2410C']].forEach(function (c) { var mk = sv('marker', { id: mid + c[0], viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 4, markerHeight: 4, orient: 'auto-start-reverse' }); mk.appendChild(sv('path', { d: 'M0,0 L10,5 L0,10 z', fill: c[1] })); defs.appendChild(mk); }); svg.appendChild(defs);
      var i, x, y;
      for (x = 0; x <= xmax; x += xstep) { svg.appendChild(sv('line', { 'class': 'ml-gl', x1: gx(x), y1: gy(ymin), x2: gx(x), y2: gy(ymax) })); svg.appendChild(sv('text', { 'class': 'ml-tl', x: gx(x), y: Bt + 14, style: 'text-anchor:middle' }, txt(x))); }
      for (y = ymin; y <= ymax + 1e-9; y += ystep) { svg.appendChild(sv('line', { 'class': 'ml-gl', x1: gx(0), y1: gy(y), x2: gx(xmax), y2: gy(y) })); svg.appendChild(sv('text', { 'class': 'ml-tl', x: L - 5, y: gy(y) + 4, style: 'text-anchor:end' }, txt(y))); }
      svg.appendChild(sv('line', { 'class': 'ml-ax', x1: gx(0), y1: gy(ymin), x2: gx(0), y2: gy(ymax) }));
      svg.appendChild(sv('line', { 'class': 'ml-ax', x1: gx(0), y1: gy(Math.max(0, ymin)), x2: gx(xmax), y2: gy(Math.max(0, ymin)) }));
      svg.appendChild(sv('text', { 'class': 'ml-axl', x: gx(xmax), y: Bt + 32, style: 'text-anchor:end' + (cfg.xl ? '' : ';font:italic 700 16px "STIX Two Text",serif') }, cfg.xl ? cfg.xl + ' →' : 'x'));
      svg.appendChild(sv('text', { 'class': 'ml-axl', x: 6, y: T - 2, style: 'text-anchor:start' + (cfg.yl ? '' : ';font:italic 700 16px "STIX Two Text",serif') }, (cfg.yl ? '↑ ' + cfg.yl : 'y')));
      var done = st.k >= nSteps && nSteps > 0;
      if (done) svg.appendChild(sv('line', { 'class': 'ml-ext', x1: gx(0), y1: gy(b), x2: gx(p1[0]), y2: gy(p1[1]) }));
      svg.appendChild(sv('line', { 'class': 'ml-seg', x1: gx(p1[0]), y1: gy(p1[1]), x2: gx(p2[0]), y2: gy(p2[1]) }));
      if (cfg.between) {   // rise and run from p1 to p2, no numbers
        svg.appendChild(arrow(gx(p1[0]), gy(p1[1]), gx(p2[0]) - 4, gy(p1[1]), 'ml-runa', 'r'));
        svg.appendChild(arrow(gx(p2[0]), gy(p1[1]), gx(p2[0]), gy(p2[1]) + (m > 0 ? 6 : -6), 'ml-risea', 'o'));
      }
      for (i = 0; i < st.k; i++) {   // the staircase back towards x = 0: run left (blue), then undo one rise (orange)
        var xa = p1[0] - i * run, ya = p1[1] - i * rise, xb = xa - run, yb = ya - rise;
        svg.appendChild(arrow(gx(xa), gy(ya), gx(xb) + 4, gy(ya), 'ml-runa', 'r'));
        if (!close(rise, 0)) svg.appendChild(arrow(gx(xb), gy(ya), gx(xb), gy(yb) + (yb < ya ? -5 : 5), 'ml-risea', 'o'));
        if (i < st.k - 1 || !done) svg.appendChild(sv('circle', { 'class': 'ml-sp', cx: gx(xb), cy: gy(yb), r: 4.5 }));
      }
      [p1, p2].forEach(function (p) {
        svg.appendChild(sv('circle', { 'class': 'ml-pt', cx: gx(p[0]), cy: gy(p[1]), r: 6 }));
        var up = m > 0; svg.appendChild(sv('text', { 'class': 'ml-ptl', x: gx(p[0]) + (up ? -9 : 9), y: gy(p[1]) - 10, style: 'text-anchor:' + (up ? 'end' : 'start') }, '(' + txt(p[0]) + ', ' + txt(p[1]) + ')'));
      });
      if (done) {
        svg.appendChild(sv('circle', { 'class': 'ml-b', cx: gx(0), cy: gy(b), r: 7 }));
        svg.appendChild(sv('text', { 'class': 'ml-ptl', x: gx(0) + 11, y: gy(b) + (m > 0 ? 18 : -10), style: 'text-anchor:start' }, '(0, ' + txt(b) + ')'));
      }
      svg.setAttribute('aria-label', 'Graph with points (' + txt(p1[0]) + ', ' + txt(p1[1]) + ') and (' + txt(p2[0]) + ', ' + txt(p2[1]) + ')' + (st.k ? ', stepped back ' + st.k + ' time' + (st.k > 1 ? 's' : '') + ' to x = ' + txt(p1[0] - st.k * run) : '') + '.');
      // the table: the stepped-back rows appear above the first point
      var rows = [];
      for (i = st.k; i >= 1; i--) rows.push({ x: p1[0] - i * run, y: p1[1] - i * rise, cls: (i === nSteps ? 'b0 ' : '') + 'new' });
      rows.push({ x: p1[0], y: p1[1], cls: '' }); rows.push({ x: p2[0], y: p2[1], cls: '' });
      var h = '<table class="ml-tab" aria-label="Table of values"><thead><tr><td></td><th>x</th><th>y</th><td></td></tr></thead><tbody>';
      rows.forEach(function (r, j) {
        var stepRow = j < st.k;   // a stepped row: the change to the row below it
        h += '<tr class="' + r.cls + '"><td class="d dx">' + (stepRow ? RUN('+' + txt(run)) : '') + '</td><td class="v">' + num(r.x) + '</td><td class="v">' + num(r.y) + '</td><td class="d">' + (stepRow ? RISE((rise < 0 ? '−' : '+') + num(Math.abs(rise))) : '') + '</td></tr>';
      });
      tw.innerHTML = h + '</tbody></table>';
      if (cfg.noRead || cfg.still || cfg.fixed) { read.innerHTML = ''; return; }
      var cx = p1[0] - st.k * run, cy = p1[1] - st.k * rise;
      read.innerHTML = done ? 'At ' + X + ' = 0, ' + Y + ' = <b>' + num(cy) + '</b>: that is the <b>initial value</b> ' + B + ' = ' + num(cy) + '.'
        : 'At ' + pt(cx, cy) + '. One step back: ' + RUN(X + ' − ' + txt(run)) + ' and ' + RISE(Y + (rise < 0 ? ' + ' : ' − ') + num(Math.abs(rise))) + '. Steps left to ' + X + ' = 0: <b>' + (nSteps - st.k) + '</b>.';
    }
    var btns = document.createElement('div'); btns.className = 'ml-btns';
    function btn(t, f) { var bb = document.createElement('button'); bb.type = 'button'; bb.className = 'btn small'; bb.textContent = t; bb.onclick = f; btns.appendChild(bb); return bb; }
    if (live) {
      btn('◀ Step back', function () { set({ k: st.k + 1 }); });
      btn('Step forward ▶', function () { set({ k: st.k - 1 }); });
      btn('↺ Start again', function () { set({ k: 0 }); });
      node.appendChild(btns); node.appendChild(read);
      var tip = document.createElement('div'); tip.className = 'ml-tip'; tip.textContent = 'Each step back goes one run left and takes off one rise. The new row shows in the table.'; node.appendChild(tip);
    }
    function set(o) { if (locked) return; if (o.k != null) st.k = Math.max(0, Math.min(nSteps, Math.round(o.k))); draw(); }
    draw();
    return { node: node, get: function () { return { k: st.k, x: p1[0] - st.k * run, y: p1[1] - st.k * rise }; }, set: set, lock: function () { locked = true; [].forEach.call(btns.querySelectorAll('button'), function (bb) { bb.disabled = true; }); draw(); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): the line through two points (whole-number rate), or a story that states the rate and the start.
     level 2 (Developed): two points with negative or fraction rates, or a story with two data points.
     level 3 (Deep, stretch): a table whose x does not start at 0, with the meaning of the rate or the initial value. */
  var CTX = [
    { story: 'A gym charges a joining fee plus the same fee every month.', xw: 'months', x1w: 'month', yw: 'total paid', money: 1, ms: [15, 20, 25, 30, 35], bs: [20, 30, 40, 50, 60, 75], rate: 'monthly fee', init: 'joining fee', start: 'the joining fee, paid before any months', paid: function (x, y) { return 'After ' + x + ' months a member has paid <b>' + money(y) + '</b> in total'; } },
    { story: 'A taxi charges a starting fare plus the same amount for every mile.', xw: 'miles', x1w: 'mile', yw: 'fare', money: 1, ms: [2, 3, 4], bs: [3, 4, 5, 6], rate: 'charge per mile', init: 'starting fare', start: 'the fare before the taxi moves', paid: function (x, y) { return 'A ' + x + '-mile ride costs <b>' + money(y) + '</b>'; } },
    { story: 'A plant grows the same amount every week.', xw: 'weeks', x1w: 'week', yw: 'height', unit: 'cm', ms: [2, 3, 4], bs: [5, 6, 8, 10, 12], rate: 'growth per week', init: 'starting height', start: 'its height when it was planted (week 0)', paid: function (x, y) { return 'After ' + x + ' weeks it is <b>' + y + ' cm</b> tall'; } },
    { story: 'A candle burns down at a steady rate.', xw: 'hours', x1w: 'hour', yw: 'height', unit: 'cm', ms: [-1, -2, -3], bs: [20, 24, 25, 28, 30], rate: 'change in height per hour', init: 'starting height', start: 'its height before it was lit', paid: function (x, y) { return 'After burning for ' + x + ' hours it is <b>' + y + ' cm</b> tall'; } },
    { story: 'A tank of water drains at a steady rate.', xw: 'minutes', x1w: 'minute', yw: 'water left', unit: 'L', ms: [-4, -5, -6], bs: [60, 70, 80, 90, 100], rate: 'change per minute', init: 'starting amount', start: 'the water in the tank before it starts draining', paid: function (x, y) { return 'After ' + x + ' minutes <b>' + y + ' L</b> are left'; } }];
  function money(y) { return '$' + y; }
  function amt(c, y) { return c.money ? '$' + num(y) : num(y) + ' ' + c.unit; }
  function rateSteps(x1, y1, x2, y2, m, R, ctx) {   // decide + do: the rate from two points
    var dy = y2 - y1, dx = x2 - x1;
    var d = mc('Divide the change in ' + Y + ' by the change in ' + X, [
      { t: 'Divide ' + Y + ' by ' + X + ' for one point: ' + num(y2) + ' ÷ ' + num(x2), say: 'That only works for a line through (0, 0). Use the change between the two points.' },
      { t: 'Divide the change in ' + X + ' by the change in ' + Y, say: 'That is run over rise, upside down. Rate = change in ' + Y + ' ÷ change in ' + X + '.' }], R);
    var r = frac(RISE(num(y2) + ' − ' + par(y1)), RUN(num(x2) + ' − ' + par(x1)));
    return [
      { kind: 'decide', key: 'ml-rate', type: 'mc', q: 'How do you find the rate of change' + (ctx ? ' (the ' + ctx.rate + ')' : '') + '?', choices: d.choices, ans: d.ans, trap: d.trap,
        hint: 'The rate says how much ' + Y + ' changes for each 1 that ' + X + ' goes up.', why: 'Rate ' + M + ' = ' + frac(RISE('change in ' + Y), RUN('change in ' + X)) + '.' },
      { kind: 'do', type: 'num', final: 1, lab: (ctx ? ctx.rate + ' ' : 'rate ') + M + ' =', q: M + ' = ' + r + ' = ?', ans: [m], hint: 'Change in ' + Y + ': ' + num(y2) + ' − ' + par(y1) + ' = ' + num(dy) + '. Divide by ' + num(dx) + '.',
        why: eq(M + ' = ' + r) + eq(M + ' = ' + frac(RISE(num(dy)), RUN(num(dx)))) + (close(Math.abs(dx), 1) ? '' : eq(M + ' = ' + num(m))) + (ctx ? 'So ' + amt(ctx, m).replace('$−', '−$') + ' per ' + ctx.x1w + '.' : ''),
        trap: [{ v: [y2 / x2, y1 / x1].filter(function (w) { return isFinite(w) && !close(w, m); }), say: 'That uses one point only. Use the change between the two points.' }, { v: [dx / dy, dy].filter(function (w) { return isFinite(w) && !close(w, m); }), say: 'Rate = change in ' + Y + ' ÷ change in ' + X + '.' }, { v: [-m], say: 'Check the sign: ' + Y + (m < 0 ? ' goes down' : ' goes up') + ' as ' + X + ' goes up.' }] }];
  }
  function initSteps(x1, y1, m, b, run, R, ctx) {   // decide + do: step back to x = 0
    var n = x1 / run, d = mc('Step back from ' + pt(x1, y1) + ' to ' + X + ' = 0, undoing one rate for each step', [
      { t: B + ' is the first ' + Y + '-value in the problem, ' + num(y1), say: num(y1) + ' is ' + Y + ' when ' + X + ' = ' + num(x1) + ', not when ' + X + ' = 0.' },
      { t: B + ' is the rate times the first ' + X + ': ' + num(m) + ' × ' + num(x1), say: 'That is how much the rate adds over ' + num(x1) + (ctx ? ' ' + ctx.xw : '') + ', not where it started.' }], R);
    return [
      { kind: 'decide', key: 'ml-init', type: 'mc', q: 'How do you find the initial value ' + B + (ctx ? ' (the ' + ctx.init + ')' : '') + '?', choices: d.choices, ans: d.ans, trap: d.trap,
        hint: B + ' is ' + Y + ' when ' + X + ' = 0. How far is ' + pt(x1, y1) + ' from ' + X + ' = 0?', why: B + ' is ' + Y + ' at ' + X + ' = 0. Stepping back ' + RUN(num(x1) + ' left') + ' takes off ' + num(x1) + ' × ' + par(m) + '.' },
      { kind: 'do', type: 'num', final: 1, lab: (ctx ? ctx.init + ' ' : 'initial value ') + B + ' =', q: 'Step back ' + num(x1) + ' from ' + X + ' = ' + num(x1) + ' to ' + X + ' = 0: ' + B + ' = ' + num(y1) + ' − ' + num(x1) + ' × ' + par(m) + ' = ?', ans: [b],
        hint: num(x1) + ' × ' + par(m) + ' = ' + num(x1 * m) + '. Take that off ' + num(y1) + '.',
        why: eq(B + ' = ' + num(y1) + ' − ' + num(x1) + '(' + num(m) + ')') + eq(B + ' = ' + num(y1) + ' − ' + par(x1 * m)) + eq(B + ' = ' + num(b)) + (run !== 1 ? 'That is ' + n + (n === 1 ? ' step' : ' steps') + ' of ' + RUN('run ' + run) + ', ' + RISE('rise ' + num(m * run)) + '.' : ''),
        trap: [{ v: [y1].filter(function (w) { return !close(w, b); }), say: num(y1) + ' is ' + Y + ' at ' + X + ' = ' + num(x1) + '. Step back to ' + X + ' = 0.' }, { v: [y1 + x1 * m].filter(function (w) { return !close(w, b); }), say: 'Stepping BACK undoes the rate: take ' + num(x1 * m) + ' off.' }, { v: [m].filter(function (w) { return !close(w, b); }), say: 'That is the rate. ' + B + ' is the value at ' + X + ' = 0.' }] }];
  }
  function eqStep(m, b, x2, y2, y1, R, ctx) {
    var d = mc(line(m, b), [
      { t: line(b, m), say: 'Rate and initial value are swapped. The rate multiplies ' + X + '; the initial value is added on.' },
      { t: line(m, y1), say: num(y1) + ' is not the value at ' + X + ' = 0.' }], R);
    if (close(b, y1) || close(m, b)) d = mc(line(m, b), [{ t: line(-m, b), say: 'Check the sign of the rate.' }, { t: line(m, -b), say: 'Check the sign of the initial value.' }], R);
    return { kind: 'do', type: 'mc', q: 'Which equation is the model?', choices: d.choices, ans: d.ans, trap: d.trap, hint: Y + ' = (rate)' + X + ' + (initial value).',
      why: eq(line(m, b)) + 'Check with ' + pt(x2, y2) + ': ' + num(m) + '(' + num(x2) + ')' + plus(b) + ' = ' + num(y2) + ' ✓' + (ctx ? ' Here ' + X + ' = ' + ctx.xw + ' and ' + Y + ' = ' + ctx.yw + '.' : '') };
  }
  function gen(level, R) {
    if (level === 1) {
      if (R.f() < 0.6) {
        var m = R.i(2, 5), b = R.i(1, 8), x1 = R.i(1, 3), x2 = x1 + R.i(2, 4), y1 = m * x1 + b, y2 = m * x2 + b;
        return {
          q: 'A line passes through ' + pt(x1, y1) + ' and ' + pt(x2, y2) + '. Find its rate of change ' + M + ' and its initial value ' + B + ' (the ' + Y + '-intercept), then write its equation.',
          fig: { manip: { p1: [x1, y1], p2: [x2, y2], fixed: true } },
          steps: rateSteps(x1, y1, x2, y2, m, R).concat(initSteps(x1, y1, m, b, 1, R)).concat([eqStep(m, b, x2, y2, y1, R)]),
          verify: function () { var mm = (y2 - y1) / (x2 - x1), bb = y2 - mm * x2; return close(mm, m) && close(bb, b) && close(m * x1 + b, y1); }
        };
      }
      // a story that says the rate and the start: which is which?
      var c = R.pick(CTX.filter(function (k) { return k.money; })), m1 = R.pick(c.ms), b1 = R.pick(c.bs), n1 = R.i(3, 9), yv = m1 * n1 + b1;
      var said = c === CTX[0] ? 'It costs <b>$' + b1 + '</b> to join and <b>$' + m1 + '</b> a month.' : 'The starting fare is <b>$' + b1 + '</b> and each mile costs <b>$' + m1 + '</b>.';
      var dw = mc('The amount for each ' + c.x1w + ', $' + m1, [{ t: 'The one-time amount, $' + b1, say: '$' + b1 + ' is paid once, at the start: that is the initial value.' }, { t: 'The total, $' + (m1 + b1), say: 'Keep the two apart: one is paid once, the other every ' + c.x1w + '.' }], R);
      return {
        q: c.story + ' ' + said + ' Write the cost ' + Y + ' (in dollars) for ' + X + ' ' + c.xw + ' as ' + Y + ' = ' + M + X + ' + ' + B + ', then find the cost for ' + n1 + ' ' + c.xw + '.',
        steps: [
          { kind: 'decide', key: 'ml-which', type: 'mc', q: 'Which amount is the rate ' + M + '?', choices: dw.choices, ans: dw.ans, trap: dw.trap, hint: 'The rate is what you pay again every ' + c.x1w + '.', why: 'The rate is per ' + c.x1w + ': it multiplies ' + X + '.' },
          { kind: 'do', type: 'num', final: 1, lab: 'rate ' + M + ' =', q: M + ' = ?', ans: [m1], hint: 'Per ' + c.x1w + '.', why: M + ' = ' + m1 + ' dollars per ' + c.x1w + '.', trap: { v: [b1], say: 'That is paid once: it is ' + B + '.' } },
          { kind: 'do', type: 'num', final: 1, lab: 'initial value ' + B + ' =', q: 'The initial value is the cost at 0 ' + c.xw + '. ' + B + ' = ?', ans: [b1], hint: 'What do you pay before any ' + c.xw + '?', why: B + ' = ' + b1 + ': the cost at ' + X + ' = 0.', trap: { v: [m1], say: 'That is paid every ' + c.x1w + ': it is ' + M + '.' } },
          { kind: 'do', type: 'num', final: 1, lab: 'cost for ' + n1 + ' ' + c.xw + ' =', raw: 1, q: line(m1, b1) + '. For ' + X + ' = ' + n1 + ': ' + Y + ' = ' + m1 + '(' + n1 + ') + ' + b1 + ' = ?', ans: [yv], unit: 'dollars', hint: 'Multiply first: ' + m1 + ' × ' + n1 + '.',
            why: eq(Y + ' = ' + m1 + '(' + n1 + ') + ' + b1) + eq(Y + ' = ' + yv) + 'It costs $' + yv + '.', trap: { v: [b1 * n1 + m1], say: 'The rate multiplies the ' + c.xw + ': ' + m1 + ' × ' + n1 + ', then add ' + b1 + ' once.' } }
        ],
        verify: function () { return yv - b1 === m1 * n1 && (m1 * (n1 + 1) + b1) - yv === m1; }
      };
    }
    if (level === 2) {
      if (R.f() < 0.5) {   // two points: negative rates, negative intercepts or a rate in halves
        var half = R.f() < 0.35, run = half ? 2 : 1, mm, bb, xa, xb;
        mm = half ? R.pick([1, 3, 5, -1, -3]) / 2 : R.pick([-4, -3, -2, -1, 2, 3, 4]);
        bb = R.i(-6, 8); if (bb === 0) bb = -3;
        xa = half ? R.pick([2, 4]) : R.i(1, 4); xb = xa + run * R.i(1, 3);
        var ya = mm * xa + bb, yb = mm * xb + bb;
        return {
          q: 'Write the equation of the line through ' + pt(xa, ya) + ' and ' + pt(xb, yb) + ' in the form ' + Y + ' = ' + M + X + ' + ' + B + '.',
          fig: { manip: { p1: [xa, ya], p2: [xb, yb], run: run, fixed: true } },
          steps: rateSteps(xa, ya, xb, yb, mm, R).concat(initSteps(xa, ya, mm, bb, run, R)).concat([eqStep(mm, bb, xb, yb, ya, R)]),
          verify: function () { var m2 = (yb - ya) / (xb - xa), b2 = ya - m2 * xa; return close(m2, mm) && close(b2, bb) && close(mm * xb + bb, yb); }
        };
      }
      var cx = R.pick(CTX), mr = R.pick(cx.ms), br = R.pick(cx.bs), p = R.i(1, 4), q = p + R.i(2, 5); while (mr * q + br <= 0 && q > p + 1) q--; var yp = mr * p + br, yq = mr * q + br;
      return {
        q: cx.story + ' ' + cx.paid(p, yp) + '; ' + cx.paid(q, yq).charAt(0).toLowerCase() + cx.paid(q, yq).slice(1) + '. Find the ' + cx.rate + ' (the rate ' + M + ') and the ' + cx.init + ' (the initial value ' + B + '), and write the model ' + Y + ' = ' + M + X + ' + ' + B + '.',
        fig: { manip: { p1: [p, yp], p2: [q, yq], fixed: true, xl: cx.xw, yl: cx.yw + (cx.money ? ' ($)' : ' (' + cx.unit + ')') } },
        steps: rateSteps(p, yp, q, yq, mr, R, cx).concat(initSteps(p, yp, mr, br, 1, R, cx)).concat([eqStep(mr, br, q, yq, yp, R, cx)]),
        verify: function () { var m2 = (yq - yp) / (q - p), b2 = yq - m2 * q; return close(m2, mr) && close(b2, br) && yp > 0 && yq > 0; }
      };
    }
    // level 3: a table whose x does not start at 0; the meaning of the rate or of the initial value
    var c3 = R.pick(CTX), m3 = R.pick(c3.ms), b3 = R.pick(c3.bs), s3 = R.pick([2, 3, 5]), x0 = R.pick([2, 3, 4]), xs = [0, 1, 2, 3].map(function (i) { return x0 + i * s3; });
    if (m3 < 0) { while (m3 * xs[3] + b3 <= 0) b3 += 10; }
    var ys = xs.map(function (x) { return m3 * x + b3; }), dy = ys[1] - ys[0];
    var tbl = '<table class="ml-ftab" aria-label="Table of values"><tr><th>' + c3.xw + ', ' + X + '</th>' + xs.map(function (x) { return '<td>' + x + '</td>'; }).join('') + '</tr><tr><th>' + c3.yw + (c3.money ? ' ($)' : ' (' + c3.unit + ')') + ', ' + Y + '</th>' + ys.map(function (y) { return '<td>' + y + '</td>'; }).join('') + '</tr></table>';
    var askB = R.f() < 0.5, per = amt(c3, Math.abs(m3)) + ' per ' + c3.x1w;
    var meaning = askB ? mc('The ' + c3.yw + ' at 0 ' + c3.xw + ': ' + c3.start, [
      { t: 'The ' + c3.yw + ' at ' + xs[0] + ' ' + c3.xw + ', the first column', say: 'The first column is ' + X + ' = ' + xs[0] + ', not 0. The initial value is at ' + X + ' = 0.' },
      { t: 'How much the ' + c3.yw + ' changes each ' + c3.x1w, say: 'That is the rate ' + M + ', not the initial value.' }], R)
      : mc('How much the ' + c3.yw + ' changes for each 1 ' + c3.x1w, [
        { t: 'How much the ' + c3.yw + ' changes from one column of the table to the next', say: 'The ' + X + '-values go up by ' + s3 + ', not 1. Divide by ' + s3 + '.' },
        { t: 'The ' + c3.yw + ' at the start', say: 'That is the initial value ' + B + '. The rate is the change per ' + c3.x1w + '.' }], R);
    var dR = mc('Divide the change in ' + Y + ' by ' + s3 + ', the change in ' + X, [{ t: 'The rate is the change in ' + Y + ' from one column to the next', say: 'Each column is ' + s3 + ' ' + c3.xw + ', not 1. Divide by ' + s3 + '.' }, { t: 'Divide the first ' + Y + ' by the first ' + X, say: 'One point only works for a line through (0, 0).' }], R);
    var dB = mc('Step back ' + xs[0] + ' ' + c3.xw + ' from ' + pt(xs[0], ys[0]) + ', undoing the rate each ' + c3.x1w, [{ t: B + ' is the first ' + Y + ' in the table, ' + ys[0], say: ys[0] + ' is at ' + X + ' = ' + xs[0] + '. ' + B + ' is at ' + X + ' = 0.' }, { t: 'Step back one column: ' + ys[0] + (dy < 0 ? ' + ' + (-dy) : ' − ' + dy), say: 'One column back is ' + X + ' = ' + (xs[0] - s3) + ', not 0. Step back ' + xs[0] + ' single ' + c3.xw + '.' }], R);
    return {
      q: c3.story + ' The table shows some values. Find the rate ' + M + ' and the initial value ' + B + ', and say what one of them means.',
      fig: { html: tbl },
      steps: [
        { kind: 'decide', key: 'ml-table-rate', type: 'mc', q: 'The ' + X + '-values go up by ' + s3 + '. How do you find the rate?', choices: dR.choices, ans: dR.ans, trap: dR.trap,
          hint: 'Rate = change in ' + Y + ' ÷ change in ' + X + '. The ' + X + '-step is not 1 here.', why: 'Rate ' + M + ' = ' + frac(RISE('change in ' + Y), RUN('change in ' + X)) + '.' },
        { kind: 'do', type: 'num', final: 1, lab: 'rate ' + M + ' =', q: M + ' = ' + frac(RISE(num(ys[1]) + ' − ' + num(ys[0])), RUN(xs[1] + ' − ' + xs[0])) + ' = ?', ans: [m3], hint: 'Change in ' + Y + ' is ' + num(dy) + '; divide by ' + s3 + '.',
          why: eq(M + ' = ' + frac(RISE(num(dy)), RUN(s3))) + eq(M + ' = ' + num(m3)) + 'So ' + per + (m3 < 0 ? ' less.' : ' more.'), trap: [{ v: [dy], say: 'That is the change over ' + s3 + ' ' + c3.xw + '. Divide by ' + s3 + '.' }, { v: [ys[0] / xs[0]].filter(function (w) { return !close(w, m3); }), say: 'Use the change between two columns.' }] },
        { kind: 'decide', key: 'ml-table-b', type: 'mc', q: 'The table starts at ' + X + ' = ' + xs[0] + '. How do you find ' + B + '?', choices: dB.choices, ans: dB.ans, trap: dB.trap,
          hint: 'How many ' + c3.xw + ' is ' + X + ' = ' + xs[0] + ' from ' + X + ' = 0?', why: 'Step back ' + RUN(xs[0] + ' left') + ', taking off ' + xs[0] + ' × ' + par(m3) + '.' },
        { kind: 'do', type: 'num', final: 1, lab: 'initial value ' + B + ' =', q: B + ' = ' + ys[0] + ' − ' + xs[0] + ' × ' + par(m3) + ' = ?', ans: [b3], hint: xs[0] + ' × ' + par(m3) + ' = ' + num(xs[0] * m3) + '.',
          why: eq(B + ' = ' + ys[0] + ' − ' + xs[0] + '(' + num(m3) + ')') + eq(B + ' = ' + num(b3)) + eq(line(m3, b3)) + 'Check the last column: ' + num(m3) + '(' + xs[3] + ')' + plus(b3) + ' = ' + ys[3] + ' ✓',
          trap: [{ v: [ys[0]], say: 'That is the value at ' + X + ' = ' + xs[0] + '. Step back to 0.' }, { v: [ys[0] - dy], say: 'That is only one column back (' + X + ' = ' + (xs[0] - s3) + ').' }] },
        { kind: 'do', type: 'mc', final: 1, q: 'What does ' + (askB ? 'the initial value ' + B : 'the rate ' + M) + ' mean in this situation?', choices: meaning.choices, ans: meaning.ans, trap: meaning.trap,
          hint: askB ? B + ' is the value when ' + X + ' = 0.' : M + ' is the change for each 1 that ' + X + ' goes up.', why: askB ? B + ' = ' + amt(c3, b3) + ' is ' + c3.start + '.' : M + ' = ' + num(m3) + ': the ' + c3.yw + (m3 < 0 ? ' goes down by ' : ' goes up by ') + per + '.' }
      ],
      verify: function () { for (var i = 0; i < 4; i++) if (m3 * xs[i] + b3 !== ys[i]) return false; return close((ys[3] - ys[0]) / (xs[3] - xs[0]), m3) && ys[3] > 0; }
    };
  }

  function wrapWhys(g) { return function (level, R) { var p = g(level, R); p.steps.forEach(function (s) { if (s.why) s.why = '<div>' + s.why + '</div>'; }); return p; }; }
  SK[ID] = {
    id: ID, area: 'OA', name: 'Construct a linear model', full: 'Construct a linear model: rate and initial value',
    manip: manip, gen: wrapWhys(gen),
    hook: {
      q: 'A taxi ride of 2 miles costs <b>$9</b>. A ride of 5 miles costs <b>$15</b>. Every mile costs the same. What do you pay just for getting in (0 miles)?',
      choices: ['$5', '$9', '$4.50'], ans: 0,
      after: '3 more miles cost $6 more, so each mile costs $2. Step back from 2 miles to 0: $9 − $2 − $2 = $5. The $2 per mile is the <b>rate</b>; the $5 at 0 miles is the <b>initial value</b>. Together: ' + line(2, 5) + '.'
    },
    notes: [
      { text: 'A linear model ' + Y + ' = ' + M + X + ' + ' + B + ' has a <b>rate</b> ' + M + ' (the change for each 1 in ' + X + ') and an <b>initial value</b> ' + B + ' (the value when ' + X + ' = 0). A gym costs $40 to join and $25 a month. What is the rate?',
        blank: { type: 'choose', choices: ['$25 per month', '$40', '$65'], ans: 0, no: 'The rate is paid again every month: $25. The $40 is paid once, at the start: the initial value.' },
        keep: Y + ' = ' + M + X + ' + ' + B + ': ' + M + ' = rate (per 1 of ' + X + '), ' + B + ' = initial value (at ' + X + ' = 0). Gym: ' + line(25, 40) + '.' },
      { text: 'A line passes through (2, 7) and (6, 15). Find the ' + RISE('change in ' + Y) + ' and the ' + RUN('change in ' + X) + ' from one point to the other.',
        manip: { p1: [2, 7], p2: [6, 15], between: 'plain', stairs: false },
        blank: { type: 'type', text: 'change in y = 15 − 7 = {{0}}, change in x = 6 − 2 = {{1}}', ans: [8, 4], no: '15 − 7 = 8 and 6 − 2 = 4.' },
        keep: 'From (2, 7) to (6, 15): ' + RISE('change in ' + Y + ' = {{0}}') + ', ' + RUN('change in ' + X + ' = {{1}}') + '.' },
      { text: 'The rate is the change in ' + Y + ' for each 1 in ' + X + ': divide.',
        blank: { type: 'type', text: 'm = 8 ÷ 4 = {{0}}', ans: [2], no: '8 ÷ 4 = 2: y goes up 2 for every 1 in x.' },
        keep: M + ' = ' + frac(RISE('change in ' + Y), RUN('change in ' + X)) + ' = ' + frac(RISE(8), RUN(4)) + ' = {{0}}' },
      { text: 'Now find ' + B + ' by stepping back from (2, 7). Each step goes ' + RUN('1 left') + ' and ' + RISE('down 2') + '. Press <b>◀ Step back</b> until you reach ' + X + ' = 0.',
        manip: { p1: [2, 7], p2: [6, 15] },
        blank: { type: 'manip', check: function (s) { return s.x === 0; }, ans: 'x = 0', fill: function (mp) { mp.set({ k: 2 }); }, no: 'Press ◀ Step back twice: from x = 2 to x = 1, then to x = 0.' },
        keep: 'Step back to ' + X + ' = 0: ' + RUN('1 left') + ', ' + RISE('2 down') + ', each step: (2, 7) → (1, 5) → (0, 3).' },
      { text: 'Read the table at ' + X + ' = 0.',
        manip: { p1: [2, 7], p2: [6, 15], stairs: false, k: 2 },
        blank: { type: 'type', text: 'The initial value is b = {{0}}', ans: [3], no: '7 − 2 − 2 = 3: at x = 0, y = 3.' },
        keep: 'Initial value: ' + B + ' = 7 − 2(2) = {{0}}.' },
      { text: 'Sam says ' + B + ' = 7, because 7 is the first ' + Y + '-value he was given. Is he right?',
        blank: { type: 'choose', choices: ['Yes', 'No: 7 is y when x = 2, not when x = 0'], ans: 1, no: 'b is the value at x = 0. The point (2, 7) is two steps away from x = 0.' },
        keep: 'Trap: the first ' + Y + '-value is NOT ' + B + ' unless its ' + X + ' is 0.' },
      { text: 'Put the rate and the initial value together. Which is the equation of the line?',
        blank: { type: 'choose', choices: [line(2, 3), line(3, 2), line(2, 7)], ans: 0, no: 'The rate 2 multiplies x; the initial value 3 is added on.' },
        keep: '<div class="eqbox">' + line(2, 3) + '</div>' },
      { text: 'Always check with the other point, (6, 15).',
        blank: { type: 'type', text: '2(6) + 3 = {{0}}', ans: [15], no: '2 × 6 = 12, and 12 + 3 = 15 ✓.' },
        keep: 'Check: 2(6) + 3 = {{0}} ✓. The model gives back both points.' },
      { text: 'A taxi charges $4 to start plus $3 per mile. Lee writes ' + line(4, 3) + '. What went wrong?',
        blank: { type: 'choose', choices: ['Nothing', 'He swapped them: the rate $3 multiplies x, so y = 3x + 4'], fmt: true, ans: 1, no: 'The amount per mile multiplies x. The one-time $4 is added on.' },
        keep: 'Trap: don\'t swap them. Taxi: ' + line(3, 4) + ' (rate × ' + X + ' + start).' }
    ],
    example: {
      q: 'A gym charges a joining fee plus a monthly fee. After 2 months a member has paid <b>$90</b>; after 5 months, <b>$165</b>. Find the monthly fee and the joining fee, and write the model.',
      fig: { manip: { p1: [2, 90], p2: [5, 165], fixed: true, xl: 'months', yl: 'total paid ($)' } },
      steps: [
        { type: 'mc', q: 'What do you do first?', choices: ['Find the rate: change in cost ÷ change in months', 'Divide 90 by 2', 'Use 90 as the joining fee'], ans: 0 },
        { type: 'num', q: 'Change in cost: 165 − 90 = ? dollars', ans: [75] },
        { type: 'num', q: 'Monthly fee ' + M + ' = 75 ÷ 3 = ?', ans: [25] },
        { type: 'num', q: 'Joining fee: step back 2 months from $90. ' + B + ' = 90 − 2 × 25 = ?', ans: [40] },
        { type: 'mc', q: 'Which is the model?', choices: [line(25, 40), line(40, 25), line(25, 90)], ans: 0 }
      ],
      whys: ['The rate is the change in ' + Y + ' over the change in ' + X + '. 90 ÷ 2 would only work if there were no joining fee.',
        RISE('Change in cost: 165 − 90 = 75') + ' over ' + RUN('5 − 2 = 3 months') + '.',
        EQ(M + ' = ' + frac(RISE(75), RUN(3))) + EQ(M + ' = 25') + '$25 per month.',
        EQ(B + ' = 90 − 2(25)') + EQ(B + ' = 40') + 'The joining fee is $40: the cost at 0 months.',
        EQ(line(25, 40)) + 'Check: 25(5) + 40 = 165 ✓']
    },
    summaryTitle: 'Linear models: rate and initial value'
  };
})();
