/* Skill: Linear vs exponential growth (oa-lin-vs-exp).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a growth-table manipulative: two tables
   side by side, "add d each step" (linear, blue) and "multiply by r each step" (exponential, orange), with sliders for
   the starts, d and r, a step marker, and a graph that shows the exponential overtaking. A second face shows one given
   table with buttons to show its differences and ratios. Guided practice in decide / do steps, then On your own.
   Problems are generated fresh; every answer is computed and then checked a second, independent way. */
(function () {
  'use strict';
  var ID = 'oa-lin-vs-exp', SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var v = function (s) { return '<i class="mv">' + s + '</i>'; }, X = v('x'), Y = v('y'), T = v('t'), F = v('f'), G = v('g');
  function eq(h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; }
  function frac(a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function close(a, b) { return Math.abs(a - b) < 1e-9; }
  function num(n) {
    var r = Math.round(n * 1e9) / 1e9, s = r < 0 ? '−' : '', a = Math.abs(r);
    if (close(a, Math.round(a))) return s + Math.round(a);
    if (close(a * 100, Math.round(a * 100))) return s + String(Math.round(a * 100) / 100);
    for (var d = 2; d <= 30; d++) { var k = a * d; if (Math.abs(k - Math.round(k)) < 1e-6) { var g = gcd(Math.round(k), d); return s + frac(Math.round(k) / g, d / g); } }
    return s + String(Math.round(a * 100) / 100);
  }
  function dec(n) { var r = Math.round(n * 100) / 100; return (r < 0 ? '−' : '') + String(Math.abs(r)); }
  function RED(h) { return '<span class="le-lin">' + h + '</span>'; } function ORA(h) { return '<span class="le-exp">' + h + '</span>'; }
  function shuffle(arr, R) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = R.i(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function mc(right, wrongs, R) {
    var items = [{ t: right, say: null }].concat(wrongs), sh = shuffle(items, R), traps = [];
    sh.forEach(function (it, i) { if (it.say) traps.push({ choice: i, say: it.say }); });
    return { choices: sh.map(function (it) { return it.t; }), ans: sh.indexOf(items[0]), trap: traps };
  }
  function pw(b, e) { return b + '<sup>' + e + '</sup>'; }

  /* ---------------- styles (once) ---------------- */
  function css() {
    if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return;
    var s = document.createElement('style'); s.id = 'sk-' + ID;
    s.textContent = [
      '.le-lin{color:#1D4ED8;font-weight:700}.le-exp{color:#C2410C;font-weight:700}',
      '.le-manip{margin:10px 0;max-width:480px}',
      '.le-pad{background:var(--paper,#FBF8EE);color:var(--paperink,#1B1A22);border-radius:12px;padding:10px}',
      '.le-tabs{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}',
      '.le-tab{border-collapse:collapse;font:15px "STIX Two Text",serif}',
      '.le-tab caption{font:700 13px var(--ui,sans-serif);padding-bottom:4px}',
      '.le-tab th{font:italic 700 15px "STIX Two Text",serif;padding:2px 10px;border-bottom:2px solid #1B1A22}',
      '.le-tab td{padding:0 10px;text-align:center;height:21px;min-width:2.6em}',
      '.le-tab td.le-st{font:700 11px var(--ui,sans-serif);padding:0 2px;min-width:2.4em;text-align:left;vertical-align:top}',
      '.le-tab tr.on td{background:#FFE3B3}',
      '.le-tab .le-q{color:#5A5468}',
      '.le-svg{display:block;width:100%;height:auto;margin-top:8px;touch-action:none;user-select:none}',
      '.le-gl{stroke:#D9D1BB;stroke-width:1}.le-ax{stroke:#1B1A22;stroke-width:1.6}',
      '.le-tl{font:600 11px var(--mono,monospace);fill:#3A3550}',
      '.le-axl{font:700 12px var(--ui,sans-serif);fill:#1B1A22}',
      '.le-pl{stroke:#1D4ED8;stroke-width:2.5;fill:none}.le-pe{stroke:#C2410C;stroke-width:2.5;fill:none}',
      '.le-dl{fill:#1D4ED8}.le-de{fill:#C2410C}.le-dd{fill:#6B47C7}',
      '.le-mk{stroke:#1B1A22;stroke-width:1.5;stroke-dasharray:5 4}',
      '.le-sl{display:grid;grid-template-columns:auto 1fr auto;gap:2px 10px;align-items:center;margin-top:8px}',
      '.le-sl label{font:600 14px var(--ui,sans-serif)}',
      '.le-sl input[type=range]{width:100%;accent-color:#6B47C7}',
      '.le-sl output{font:700 16px "STIX Two Text",serif;min-width:2.6em;text-align:right}',
      '.le-btns{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.le-btns .btn{background:#fff;color:#1B1A22;border-color:#B9B09A}',
      '.le-btns .btn[aria-pressed=true]{background:#FFF4D6}',
      '.le-read{font-size:15px;margin-top:6px;min-height:3.2em;color:var(--ink,#1B1A22);line-height:1.6}',
      '.le-tip{font-size:13px;color:var(--muted,#5A5468);margin-top:2px}',
      '.le-ftab{border-collapse:collapse;margin:8px 0;font:18px "STIX Two Text",serif;color:var(--ink,#1B1A22)}',
      '.le-ftab th,.le-ftab td{border:1.5px solid var(--line,#CFC8B4);padding:4px 12px;text-align:center;background:#fff}',
      '.le-ftab th{font-style:italic;background:var(--paper,#FBF8EE)}'
    ].join('\n');
    document.head.appendChild(s);
  }
  css();

  /* ---------------- the manipulative ----------------
     pair (default): cfg { aL, d, aE, r, n (step marker), controls (sliders for the starts, d and r), upto (rows after
       this step show "?": the student works them out), names: [linear name, exponential name] }
     data: cfg { data: { xs, ys } } one given table, with buttons to show the differences and the ratios.
     still / noRead: On your own (no buttons, no marker, no readout). */
  var RS = [1.5, 2, 3];
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', live = !cfg.still, locked = false, N = 8;
    var st = { aL: cfg.aL != null ? cfg.aL : 5, d: cfg.d != null ? cfg.d : 1, aE: cfg.aE != null ? cfg.aE : 1, r: cfg.r || 2, n: cfg.n || 0 };
    var showD = false, showR = false;
    function sv(tag, at, t) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (t != null) e.textContent = t; return e; }
    var node = document.createElement('div'); node.className = 'le-manip';
    var pad = document.createElement('div'); pad.className = 'le-pad'; node.appendChild(pad);
    var tabs = document.createElement('div'); tabs.className = 'le-tabs'; pad.appendChild(tabs);
    var W = 440, H = 180, L = 46, B = 26, TP = 10, RP = 12;
    var svg = sv('svg', { 'class': 'le-svg', viewBox: '0 0 ' + W + ' ' + H, role: 'img' }); pad.appendChild(svg);
    var read = document.createElement('div'); read.className = 'le-read'; read.setAttribute('aria-live', 'polite');
    var names = cfg.names || ['Linear:', 'Exponential:'];
    function lin(n) { return st.aL + st.d * n; } function ex(n) { return st.aE * Math.pow(st.r, n); }
    function nice(m) { var p = Math.pow(10, Math.floor(Math.log(m) / Math.LN10)), k = m / p; return (k <= 1 ? 1 : k <= 2 ? 2 : k <= 5 ? 5 : 10) * p; }
    function graph(series, xs) {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var all = []; series.forEach(function (s) { s.ys.forEach(function (y, k) { if (y != null) all.push(y); }); });
      var top = nice(Math.max(1, Math.max.apply(null, all))), bot = Math.min(0, Math.min.apply(null, all)); if (bot < 0) bot = -nice(-bot);
      var x0 = xs[0], x1 = xs[xs.length - 1];
      function gx(x) { return L + (x - x0) / (x1 - x0) * (W - L - RP); } function gy(y) { return TP + (top - y) / (top - bot) * (H - TP - B); }
      var k;
      for (k = 0; k <= 5; k++) { var yv = bot + (top - bot) * k / 5; svg.appendChild(sv('line', { 'class': 'le-gl', x1: L, y1: gy(yv), x2: W - RP, y2: gy(yv) })); svg.appendChild(sv('text', { 'class': 'le-tl', x: L - 5, y: gy(yv) + 4, style: 'text-anchor:end' }, dec(yv))); }
      xs.forEach(function (x) { svg.appendChild(sv('line', { 'class': 'le-gl', x1: gx(x), y1: TP, x2: gx(x), y2: H - B })); svg.appendChild(sv('text', { 'class': 'le-tl', x: gx(x), y: H - B + 14, style: 'text-anchor:middle' }, dec(x))); });
      svg.appendChild(sv('line', { 'class': 'le-ax', x1: L, y1: gy(0), x2: W - RP, y2: gy(0) })); svg.appendChild(sv('line', { 'class': 'le-ax', x1: L, y1: TP, x2: L, y2: H - B }));
      svg.appendChild(sv('text', { 'class': 'le-axl', x: W - RP, y: H - 2, style: 'text-anchor:end' }, cfg.data ? 'x' : 'step'));
      if (live && !cfg.data && cfg.upto == null) svg.appendChild(sv('line', { 'class': 'le-mk', x1: gx(st.n), y1: TP, x2: gx(st.n), y2: H - B }));
      series.forEach(function (s) {
        var d = ''; s.ys.forEach(function (y, j) { if (y == null) return; var py = Math.max(TP - 4, gy(y)); d += (d ? ' L' : 'M') + gx(xs[j]).toFixed(1) + ',' + py.toFixed(1); });
        svg.appendChild(sv('path', { 'class': s.line, d: d }));
        s.ys.forEach(function (y, j) { if (y != null && gy(y) >= TP - 1) svg.appendChild(sv('circle', { 'class': s.dot, cx: gx(xs[j]), cy: gy(y), r: 3.6 })); });
      });
      return { gx: gx };
    }
    function drawData() {
      var D = cfg.data, h = '<table class="le-tab" aria-label="Table of values"><thead><tr><th>x</th><th>y</th><td></td></tr></thead><tbody>';
      D.xs.forEach(function (x, k) {
        var note = '';
        if (k && live) { var parts = []; if (showD) parts.push('<span class="le-lin">' + (D.ys[k] - D.ys[k - 1] < 0 ? '−' : '+') + num(Math.abs(D.ys[k] - D.ys[k - 1])) + '</span>'); if (showR) parts.push('<span class="le-exp">×' + num(D.ys[k] / D.ys[k - 1]) + '</span>'); note = parts.join(' '); }
        h += '<tr><td>' + num(x) + '</td><td>' + num(D.ys[k]) + '</td><td class="le-st">' + note + '</td></tr>';
      });
      tabs.innerHTML = h + '</tbody></table>';
      graph([{ ys: D.ys, line: 'le-pl', dot: 'le-dd' }], D.xs);
      svg.setAttribute('aria-label', 'Graph of the table: ' + D.xs.map(function (x, k) { return '(' + dec(x) + ', ' + dec(D.ys[k]) + ')'; }).join(', '));
      if (!live || cfg.noRead) { read.innerHTML = ''; return; }
      read.innerHTML = showD || showR ? 'Next to each row: ' + (showD ? '<span class="le-lin">the difference</span> from the row above' : '') + (showD && showR ? ' and ' : '') + (showR ? '<span class="le-exp">the ratio</span> (this ÷ the row above)' : '') + '. Which one stays the same?' : 'Press a button to compare each row with the row above it.';
    }
    function drawPair() {
      var up = cfg.upto, rows = [], k;
      for (k = 0; k <= N; k++) rows.push(k);
      function one(cap, f, cls, op) {
        var h = '<table class="le-tab"><caption class="' + cls + '">' + cap + '</caption><thead><tr><th>step</th><th>value</th><td></td></tr></thead><tbody>';
        rows.forEach(function (n) {
          var hide = up != null && n > up;
          h += '<tr' + (live && up == null && n === st.n ? ' class="on"' : '') + '><td>' + n + '</td><td' + (hide ? ' class="le-q"' : '') + '>' + (hide ? '?' : dec(f(n))) + '</td><td class="le-st ' + cls + '">' + (n && !hide ? op : '') + '</td></tr>';
        });
        return h + '</tbody></table>';
      }
      tabs.innerHTML = one(names[0] + ' ' + (st.d < 0 ? '−' : '+') + num(Math.abs(st.d)), lin, 'le-lin', (st.d < 0 ? '−' : '+') + num(Math.abs(st.d))) + one(names[1] + ' ×' + num(st.r), ex, 'le-exp', '×' + num(st.r));
      var ys1 = rows.map(function (n) { return up != null && n > up ? null : lin(n); }), ys2 = rows.map(function (n) { return up != null && n > up ? null : ex(n); });
      graph([{ ys: ys1, line: 'le-pl', dot: 'le-dl' }, { ys: ys2, line: 'le-pe', dot: 'le-de' }], rows);
      svg.setAttribute('aria-label', 'Graph of both tables: the blue linear points lie on a straight line; the orange exponential points curve upward.');
      if (sl) { aLo.innerHTML = num(st.aL); dO.innerHTML = num(st.d); aEo.innerHTML = num(st.aE); rO.innerHTML = num(st.r); nO.innerHTML = String(st.n); aLi.value = st.aL; dI.value = st.d; aEi.value = st.aE; rI.value = RS.indexOf(st.r); nI.value = st.n; rI.setAttribute('aria-valuetext', 'times ' + st.r); }
      if (!live || cfg.noRead || up != null) { read.innerHTML = ''; return; }
      var a = lin(st.n), b = ex(st.n), first = -1; for (k = 0; k <= 40; k++) if (ex(k) > lin(k) && (k === 0 || ex(k - 1) <= lin(k - 1))) { first = k; if (k) break; }
      read.innerHTML = 'Step <b>' + st.n + '</b>: ' + RED('linear ' + dec(a)) + ', ' + ORA('exponential ' + dec(b)) + ' → ' + (close(a, b) ? 'the same.' : a > b ? RED('linear') + ' is bigger.' : ORA('exponential') + ' is bigger.') +
        '<br>' + (ex(0) > lin(0) ? 'Exponential starts bigger and stays ahead.' : first > 0 ? 'Exponential passes linear at step ' + first + '.' : 'Keep going: the exponential always catches up in the end.');
    }
    var sl = null, aLi, aLo, dI, dO, aEi, aEo, rI, rO, nI, nO;
    function slider(lab, min, max, step, val) {
      var l = document.createElement('label'), i = document.createElement('input'), o = document.createElement('output');
      i.type = 'range'; i.min = min; i.max = max; i.step = step; i.value = val; var idn = 'le' + Math.floor(Math.random() * 1e9); i.id = idn; l.htmlFor = idn; l.innerHTML = lab;
      sl.appendChild(l); sl.appendChild(i); sl.appendChild(o); return [i, o];
    }
    if (cfg.data) {
      if (live) {
        var bx = document.createElement('div'); bx.className = 'le-btns';
        [['− Show differences', function () { showD = !showD; return showD; }], ['÷ Show ratios', function () { showR = !showR; return showR; }]].forEach(function (p) {
          var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.textContent = p[0]; b.setAttribute('aria-pressed', 'false');
          b.onclick = function () { if (locked) return; b.setAttribute('aria-pressed', p[1]() ? 'true' : 'false'); drawData(); }; bx.appendChild(b);
        });
        pad.appendChild(bx);
      }
      drawData();
      if (live) node.appendChild(read);
      return { node: node, get: function () { return { d: showD, r: showR }; }, set: function () { }, lock: function () { locked = true; } };
    }
    if (live && cfg.upto == null) {
      sl = document.createElement('div'); sl.className = 'le-sl';
      if (cfg.controls) {
        var a1 = slider(RED('linear start'), 0, 30, 1, st.aL); aLi = a1[0]; aLo = a1[1];
        var a2 = slider(RED('add ' + v('d')), -5, 10, 1, st.d); dI = a2[0]; dO = a2[1];
        var a3 = slider(ORA('exponential start'), 1, 10, 1, st.aE); aEi = a3[0]; aEo = a3[1];
        var a4 = slider(ORA('multiply by ' + v('r')), 0, RS.length - 1, 1, RS.indexOf(st.r)); rI = a4[0]; rO = a4[1];
        aLi.addEventListener('input', function () { set({ aL: +aLi.value }); }); dI.addEventListener('input', function () { set({ d: +dI.value }); });
        aEi.addEventListener('input', function () { set({ aE: +aEi.value }); }); rI.addEventListener('input', function () { set({ r: RS[+rI.value] }); });
      } else { aLi = dI = aEi = rI = document.createElement('input'); aLo = dO = aEo = rO = document.createElement('output'); }
      var a5 = slider('step marker', 0, N, 1, st.n); nI = a5[0]; nO = a5[1];
      nI.addEventListener('input', function () { set({ n: +nI.value }); });
      pad.appendChild(sl);
    }
    function set(o) {
      if (locked) return;
      if (o.aL != null) st.aL = Math.max(0, Math.min(30, Math.round(o.aL))); if (o.d != null) st.d = Math.max(-5, Math.min(10, Math.round(o.d)));
      if (o.aE != null) st.aE = Math.max(1, Math.min(10, Math.round(o.aE))); if (o.r != null && RS.indexOf(o.r) >= 0) st.r = o.r;
      if (o.n != null) st.n = Math.max(0, Math.min(N, Math.round(o.n)));
      drawPair();
    }
    // tap or drag on the graph to move the step marker
    var drag = false;
    function at(e) { var r = svg.getBoundingClientRect(); return ((e.clientX - r.left) * (W / r.width) - L) / (W - L - RP) * N; }
    svg.addEventListener('pointerdown', function (e) { if (!live || locked || cfg.upto != null) return; drag = true; try { svg.setPointerCapture(e.pointerId); } catch (er) { } set({ n: at(e) }); });
    svg.addEventListener('pointermove', function (e) { if (drag) set({ n: at(e) }); });
    svg.addEventListener('pointerup', function () { drag = false; });
    drawPair();
    if (live && cfg.upto == null) { node.appendChild(read); var tip = document.createElement('div'); tip.className = 'le-tip'; tip.textContent = 'Move the sliders, or tap the graph to move the step marker.'; node.appendChild(tip); }
    return { node: node, get: function () { return { aL: st.aL, d: st.d, aE: st.aE, r: st.r, n: st.n }; }, set: set,
      lock: function () { locked = true; if (sl) [].forEach.call(sl.querySelectorAll('input'), function (i) { i.disabled = true; }); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): linear or exponential from a table, and the next value. level 2 (Developed): a story with a
     percent or a fixed amount: linear or exponential, the model, the value after 1 year. level 3 (Deep, stretch): when
     does an exponential overtake a linear function? */
  function htab(xs, ys, nx, ny) { return '<table class="le-ftab" aria-label="Table of values"><tr><th>' + (nx || 'x') + '</th>' + xs.map(function (x) { return '<td>' + num(x) + '</td>'; }).join('') + '</tr><tr><th>' + (ny || 'y') + '</th>' + ys.map(function (y) { return '<td>' + num(y) + '</td>'; }).join('') + '</tr></table>'; }
  function gen(level, R) {
    if (level === 1) {
      var isExp = R.f() < 0.5, xs = [0, 1, 2, 3, 4], ys, a, d, r, nxt, kind;
      if (isExp) {
        if (R.f() < 0.3) { r = 0.5; a = R.pick([32, 64, 96, 160]); kind = 'decay'; } else { r = R.pick([2, 3]); a = r === 2 ? R.i(1, 6) : R.i(1, 3); kind = 'grow'; }
        ys = xs.map(function (x) { return a * Math.pow(r, x); }); nxt = a * Math.pow(r, 5);
      } else {
        d = R.f() < 0.3 ? -R.i(2, 6) : R.i(2, 9); a = d < 0 ? R.i(30, 45) : R.i(1, 20); ys = xs.map(function (x) { return a + d * x; }); nxt = a + 5 * d;
      }
      var d1 = ys[1] - ys[0], d2 = ys[2] - ys[1], q1 = ys[1] / ys[0], q2 = ys[2] / ys[1];
      var w = mc(isExp ? 'Exponential: the ratios are all ' + num(r) : 'Linear: the differences are all ' + num(d), [
        isExp ? { t: 'Linear: the ' + Y + '-values go ' + (r > 1 ? 'up' : 'down') + ' every time', say: 'Both kinds go up (or down) every time. Linear needs equal <b>differences</b>; here the differences are ' + num(d1) + ', ' + num(d2) + ', … : not equal.' }
          : { t: 'Exponential: the differences are all ' + num(d), say: 'Trap: equal differences mean <b>linear</b> (add the same amount each step). Exponential has equal <b>ratios</b>.' },
        { t: 'Neither: ' + Y + ' does not change by a constant amount or factor', say: 'Check again: the ' + (isExp ? 'ratios are all ' + num(r) : 'differences are all ' + num(d)) + '.' }], R);
      var nx = mc(isExp ? 'Multiply the last value by ' + num(r) : 'Add ' + num(d) + ' to the last value', [
        { t: isExp ? 'Add ' + num(ys[4] - ys[3]) + ' to the last value' : 'Multiply the last value by ' + num(ys[4] / ys[3]), say: isExp ? 'The differences change each step. The ratio stays ' + num(r) + ', so multiply.' : 'The ratios change each step. The difference stays ' + num(d) + ', so add it.' },
        { t: 'Multiply the first value by 5', say: 'Build on the last value: one more step of the same pattern.' }], R);
      return {
        q: 'Is the relationship in this table linear or exponential? What will ' + Y + ' be when ' + X + ' = 5?<br>' + htab(xs, ys),
        fig: { manip: { data: { xs: xs, ys: ys } } },
        steps: [
          { kind: 'decide', key: 'le-test', type: 'mc', q: 'How do you tell linear from exponential in a table?', choices: ['Compare neighbouring ' + Y + '-values: subtract (differences) and divide (ratios)', 'See whether ' + Y + ' gets bigger', 'See whether the table starts at 0'], ans: 0,
            trap: [{ choice: 1, say: 'Both kinds can grow. What matters is <i>how</i>: adding the same amount, or multiplying by the same number.' }, { choice: 2, say: 'The start doesn\'t decide it. Compare each ' + Y + '-value with the one before.' }],
            hint: 'Linear adds the same amount each step; exponential multiplies by the same number.', why: 'Equal differences → linear. Equal ratios → exponential.' },
          { kind: 'do', type: 'num', lab: 'Differences:', q: 'Subtract: ' + num(ys[1]) + ' − ' + num(ys[0]) + ' and ' + num(ys[2]) + ' − ' + num(ys[1]) + '. The two differences?', ans: [d1, d2],
            hint: 'Later value minus earlier value. Or press "Show differences".', why: 'The differences are ' + num(d1) + ' and ' + num(d2) + (close(d1, d2) ? ': the same.' : ': not the same.') },
          { kind: 'do', type: 'num', frac: true, lab: 'Ratios:', q: 'Divide: ' + frac(num(ys[1]), num(ys[0])) + ' and ' + frac(num(ys[2]), num(ys[1])) + '. The two ratios?', ans: [q1, q2],
            hint: 'Each value ÷ the one before. A fraction is fine. Or press "Show ratios".', why: 'The ratios are ' + num(q1) + ' and ' + num(q2) + (close(q1, q2) ? ': the same.' : ': not the same.') },
          { kind: 'do', type: 'mc', final: 1, q: 'So is the relationship linear or exponential?', ownq: 'Linear or exponential?', choices: w.choices, ans: w.ans, trap: w.trap,
            hint: 'Which stays the same: the differences or the ratios?', why: isExp ? 'Every step multiplies by ' + num(r) + ': exponential, ' + Y + ' = ' + num(a) + '(' + num(r) + ')' + '<sup>' + X + '</sup>.' : 'Every step adds ' + num(d) + ': linear, ' + Y + ' = ' + num(a) + (d < 0 ? ' − ' : ' + ') + num(Math.abs(d)) + X + '.' },
          { kind: 'decide', key: 'le-next', type: 'mc', q: 'How do you get ' + Y + ' when ' + X + ' = 5?', choices: nx.choices, ans: nx.ans, trap: nx.trap,
            hint: 'Do one more step of the pattern you found.', why: isExp ? 'One more step: × ' + num(r) + '.' : 'One more step: ' + (d < 0 ? '− ' : '+ ') + num(Math.abs(d)) + '.' },
          { kind: 'do', type: 'num', final: 1, frac: true, lab: Y + ' at ' + X + ' = 5:', ownq: Y + ' when ' + X + ' = 5', q: Y + ' when ' + X + ' = 5 = ?', ans: [nxt],
            hint: isExp ? num(ys[4]) + ' × ' + num(r) : num(ys[4]) + (d < 0 ? ' − ' : ' + ') + num(Math.abs(d)), why: eq(Y + ' = ' + num(ys[4]) + (isExp ? ' × ' + num(r) : (d < 0 ? ' − ' : ' + ') + num(Math.abs(d)))) + eq(Y + ' = ' + num(nxt)),
            trap: { v: isExp ? [ys[4] + (ys[4] - ys[3])] : [ys[4] * ys[4] / ys[3]].filter(function (z) { return !close(z, nxt); }), say: isExp ? 'Exponential: multiply by ' + num(r) + ', don\'t add the last difference.' : 'Linear: add ' + num(d) + ' again.' } }
        ],
        verify: function () {
          var lin = close(ys[3] - ys[2], ys[1] - ys[0]) && close(ys[4] - ys[3], ys[1] - ys[0]);
          var ex = close(ys[3] * ys[1], ys[2] * ys[2]) && close(ys[4] * ys[2], ys[3] * ys[3]);
          return lin !== ex && lin === !isExp && (isExp ? close(nxt * ys[3], ys[4] * ys[4]) : close(nxt - ys[4], ys[4] - ys[3]));
        }
      };
    }
    if (level === 2) {
      var expo = R.f() < 0.6, down = R.f() < 0.35, a2 = R.pick([200, 400, 500, 800, 1000, 1200, 2000]), p, b, k, after, story, unit, what;
      var S = R.pick([
        { up: 'A town has ', thing: 'people', upv: 'grows', dnv: 'shrinks', u: 'people' },
        { up: 'A lake has ', thing: 'fish', upv: 'grows', dnv: 'shrinks', u: 'fish' },
        { up: 'A website has ', thing: 'members', upv: 'grows', dnv: 'shrinks', u: 'members' }]);
      if (expo) {
        p = down ? R.pick([5, 10, 20, 25]) : R.pick([2, 3, 4, 5, 6, 8, 10, 12, 15]); b = down ? 1 - p / 100 : 1 + p / 100; after = a2 * b;
        story = S.up + a2 + ' ' + S.thing + '. The number ' + (down ? S.dnv : S.upv) + ' by <b>' + p + '% each year</b>.';
      } else {
        k = R.pick([20, 25, 30, 40, 50, 60, 75]); if (down) k = -k; after = a2 + k;
        story = S.up + a2 + ' ' + S.thing + '. The number ' + (down ? S.dnv : S.upv) + ' by <b>' + Math.abs(k) + ' ' + S.u + ' each year</b>.';
      }
      var bS = expo ? num(b) : '', MOD = function (m) { return Y + ' = ' + m; };
      var right = expo ? MOD(a2 + '(' + bS + ')<sup>' + T + '</sup>') : MOD(a2 + (k < 0 ? ' − ' : ' + ') + Math.abs(k) + T);
      var wrongs = expo ? [
        { t: MOD(a2 + '(' + num(p / 100) + ')<sup>' + T + '</sup>'), say: 'Trap: ' + p + '% of the number is the change, but the multiplier keeps the number too: ' + (down ? '1 − ' : '1 + ') + num(p / 100) + ' = ' + bS + '.' },
        { t: MOD(a2 + (down ? ' − ' : ' + ') + num(p / 100) + T), say: 'A percent each year multiplies; it doesn\'t add the same amount.' },
        { t: MOD(a2 + (down ? ' − ' : ' + ') + (a2 * p / 100) + T), say: 'That adds the same ' + (a2 * p / 100) + ' every year. A percent of a growing number is not the same amount each year.' }]
        : [{ t: MOD(a2 + '(' + Math.abs(k) + ')<sup>' + T + '</sup>'), say: 'The same <b>amount</b> each year is added, not multiplied: linear.' },
          { t: MOD(Math.abs(k) + (k < 0 ? ' − ' : ' + ') + a2 + T), say: 'The start, ' + a2 + ', is the number on its own; the change per year multiplies ' + T + '.' },
          { t: MOD(a2 + (k < 0 ? ' + ' : ' − ') + Math.abs(k) + T), say: 'Check the direction: the number ' + (k < 0 ? 'shrinks' : 'grows') + '.' }];
      var md = mc(right, wrongs, R);
      var ty = mc(expo ? 'Exponential' : 'Linear', [{ t: expo ? 'Linear' : 'Exponential', say: expo ? 'A percent of the current number changes as the number changes: each year multiplies by the same factor. That is exponential.' : 'The same number of ' + S.u + ' each year: equal differences, so linear.' }], R);
      var dd = mc(expo ? 'It changes by the same <b>percent</b>: multiply by the same number each year' : 'It changes by the same <b>amount</b>: add the same number each year', [
        { t: expo ? 'It changes by the same <b>amount</b>: add the same number each year' : 'It changes by the same <b>percent</b>: multiply by the same number each year', say: expo ? p + '% of a bigger number is a bigger amount, so the amount changes each year.' : Math.abs(k) + ' ' + S.u + ' is a fixed amount, not a percent.' },
        { t: 'It doesn\'t change at a steady rate at all', say: 'The story gives a steady rule: read it again.' }], R);
      var steps = [
        { kind: 'decide', key: 'le-story', type: 'mc', q: 'What kind of change does the story describe?', choices: dd.choices, ans: dd.ans, trap: dd.trap,
          hint: 'Is the change a fixed number of ' + S.u + ', or a percent of however many there are?', why: expo ? 'A percent each year means multiply by the same factor.' : 'A fixed amount each year means add the same number.' },
        { kind: 'do', type: 'mc', final: 1, raw: true, q: 'Is the model linear or exponential?', choices: ty.choices, ans: ty.ans, trap: ty.trap,
          hint: 'Same amount → linear. Same percent → exponential.', why: expo ? 'Same percent each year: exponential.' : 'Same amount each year: linear.' }
      ];
      if (expo) steps.push(
        { kind: 'decide', key: 'le-pct', type: 'mc', q: (down ? 'Losing ' : 'Growing by ') + p + '% each year. What does the number get multiplied by each year?', choices: shuffle([(down ? '1 − ' : '1 + ') + p + '% = ' + bS, p + '% = ' + num(p / 100), num(p)], R), ans: 0,
          hint: 'You keep 100% of what you had, ' + (down ? 'minus' : 'plus') + ' ' + p + '%.', why: 'Keep 100% ' + (down ? '− ' : '+ ') + p + '% = ' + (100 + (down ? -p : p)) + '% = ' + bS + '.' },
        { kind: 'do', type: 'num', lab: 'Multiplier ' + v('b') + ' =', q: 'So each year multiplies by ' + v('b') + ' = ?', ans: [b], hint: 'Write ' + (100 + (down ? -p : p)) + '% as a decimal.', why: eq(v('b') + ' = 1 ' + (down ? '− ' : '+ ') + num(p / 100)) + eq(v('b') + ' = ' + bS),
          trap: [{ v: [p / 100], say: 'Trap: ' + num(p / 100) + ' is just the ' + p + '% change. Add (or take) it from 1, the whole.' }, { v: [p, 1 + p / 10], say: p + '% as a decimal is ' + num(p / 100) + '.' }] });
      else steps.push(
        { kind: 'decide', key: 'le-amt', type: 'mc', q: 'What is the rate of change per year?', choices: shuffle([(k < 0 ? '−' : '+') + Math.abs(k) + ' ' + S.u + ' per year', (k < 0 ? '+' : '−') + Math.abs(k) + ' ' + S.u + ' per year', a2 + ' ' + S.u + ' per year'], R), ans: 0,
          hint: 'How many ' + S.u + ' are added or lost each year?', why: 'The number ' + (k < 0 ? 'falls' : 'rises') + ' by ' + Math.abs(k) + ' each year.' },
        { kind: 'do', type: 'num', lab: 'Rate per year =', q: 'So the slope (change per year) is ?', ans: [k], hint: (k < 0 ? 'Shrinking means negative.' : 'Growing means positive.'), why: 'Slope = ' + num(k) + ' ' + S.u + ' per year.', trap: { v: [-k], say: 'Check the sign: the number ' + (k < 0 ? 'shrinks' : 'grows') + '.' } });
      // the "which is right" step's first choice above is the right one before shuffling: fix the index
      var dz = steps[2]; dz.ans = dz.choices.indexOf(expo ? (down ? '1 − ' : '1 + ') + p + '% = ' + bS : (k < 0 ? '−' : '+') + Math.abs(k) + ' ' + S.u + ' per year');
      steps.push(
        { kind: 'do', type: 'mc', final: 1, q: 'Which equation models the number ' + Y + ' after ' + T + ' years?', ownq: 'The model for the number ' + Y + ' after ' + T + ' years', choices: md.choices, ans: md.ans, trap: md.trap,
          hint: expo ? 'Start × multiplier, once for each year: ' + Y + ' = ' + v('a') + '·' + pw(v('b'), T) + '.' : 'Start + rate × years: ' + Y + ' = ' + v('a') + ' + ' + v('m') + T + '.', why: right + (expo ? ': start ' + a2 + ', multiplied by ' + bS + ' each year.' : ': start ' + a2 + ', ' + (k < 0 ? 'minus ' : 'plus ') + Math.abs(k) + ' each year.') },
        { kind: 'do', type: 'num', final: 1, lab: 'After 1 year:', unit: S.u, ownq: 'How many ' + S.u + ' after 1 year?', q: 'How many ' + S.u + ' after 1 year? ' + (expo ? a2 + ' × ' + bS : a2 + (k < 0 ? ' − ' : ' + ') + Math.abs(k)) + ' = ?', ans: [after],
          hint: 'Put ' + T + ' = 1 into the model.', why: eq(Y + ' = ' + (expo ? a2 + '(' + bS + ')<sup>1</sup>' : a2 + (k < 0 ? ' − ' : ' + ') + Math.abs(k) + '(1)')) + eq(Y + ' = ' + num(after)),
          trap: expo ? [{ v: [a2 * p / 100], say: 'That is only the change. Add it to (or take it from) the ' + a2 + ' you started with.' }, { v: [a2 + p, a2 - p], say: p + '% of ' + a2 + ' is ' + (a2 * p / 100) + ', not ' + p + '.' }] : { v: [a2 - k], say: 'Check the direction of the change.' } });
      return {
        q: story + ' Is this linear or exponential? Write the model, and find the number after 1 year.',
        steps: steps,
        verify: function () {
          if (expo) { var y1 = a2 + (down ? -1 : 1) * a2 * p / 100, y2 = y1 + (down ? -1 : 1) * y1 * p / 100; return close(y1, after) && close(y2 / y1, b) && !close(y2 - y1, y1 - a2); }
          return close(after - a2, k) && close(a2 + 2 * k - after, k);
        }
      };
    }
    // level 3: when does an exponential overtake a linear function?
    var A, D, c, r3, n0, t = 0, fL, gE;
    for (;;) {
      t++; A = R.i(10, 60); D = R.i(2, 12); c = R.pick([1, 2, 3]); r3 = R.pick([2, 2, 3]);
      fL = function (x) { return A + D * x; }; gE = function (x) { return c * Math.pow(r3, x); };
      n0 = -1; var tie = false; for (var xx = 0; xx <= 12; xx++) { if (close(fL(xx), gE(xx))) tie = true; if (gE(xx) > fL(xx)) { n0 = xx; break; } }
      if (!tie && n0 >= 3 && n0 <= 7) break;
      if (t > 500) { A = 20; D = 5; c = 1; r3 = 2; n0 = 6; break; }
    }
    var f3 = fL(3), g3 = gE(3), big = 20;
    var o1 = mc('Make a table of both functions and compare them at each ' + X, [
      { t: 'Set the starting values equal: ' + c + ' = ' + A, say: 'The starts are just the values at ' + X + ' = 0. You need to follow both as ' + X + ' grows.' },
      { t: 'Nothing: the linear one starts bigger, so it stays bigger', say: 'Trap: an exponential always catches up with a linear function in the end.' }], R);
    var o2 = mc(G + ', the exponential', [{ t: F + ', the linear function', say: 'Trap: linear does not stay bigger. ' + G + ' passed ' + F + ' at ' + X + ' = ' + n0 + ' and multiplies from there.' }, { t: 'They are equal', say: 'Compare: ' + F + '(20) = ' + fL(big) + ', but ' + G + '(20) is huge.' }], R);
    var rowsTo = []; for (var q = 0; q <= n0; q++) rowsTo.push(q);
    var tblWhy = '<table class="le-ftab"><tr><th>x</th>' + rowsTo.map(function (z) { return '<td>' + z + '</td>'; }).join('') + '</tr><tr><th>' + F + '(' + X + ')</th>' + rowsTo.map(function (z) { return '<td>' + fL(z) + '</td>'; }).join('') + '</tr><tr><th>' + G + '(' + X + ')</th>' + rowsTo.map(function (z) { return '<td>' + gE(z) + '</td>'; }).join('') + '</tr></table>';
    var gTxt = (c === 1 ? '' : c + '·') + pw(r3, X);
    return {
      q: F + '(' + X + ') = ' + A + ' + ' + D + X + ' and ' + G + '(' + X + ') = ' + gTxt + '. Find the first whole number ' + X + ' where ' + G + '(' + X + ') &gt; ' + F + '(' + X + '). Which is bigger at ' + X + ' = 20?',
      fig: { manip: { aL: A, d: D, aE: c, r: r3, upto: 2, names: [F + '(' + X + '):', G + '(' + X + '):'] } },
      steps: [
        { kind: 'decide', key: 'le-over', type: 'mc', q: F + ' starts at ' + A + ' and ' + G + ' starts at ' + c + '. How can you find when ' + G + ' passes ' + F + '?', choices: o1.choices, ans: o1.ans, trap: o1.trap,
          hint: 'Continue the tables in the picture.', why: 'Compare the two step by step: ' + F + ' adds ' + D + ', ' + G + ' multiplies by ' + r3 + '.' },
        { kind: 'do', type: 'num', lab: F + '(3), ' + G + '(3) =', q: 'Work out both at ' + X + ' = 3: ' + F + '(3) and ' + G + '(3)?', ans: [f3, g3],
          hint: F + '(3) = ' + A + ' + ' + D + '(3). ' + G + '(3) = ' + (c === 1 ? '' : c + ' × ') + pw(r3, 3) + '.', why: eq(F + '(3) = ' + A + ' + ' + D + '(3) = ' + f3) + eq(G + '(3) = ' + (c === 1 ? '' : c + ' × ') + pw(r3, 3) + ' = ' + g3) + (g3 > f3 ? G + ' is already bigger.' : F + ' is still bigger. Keep going.'),
          trap: { v: [c * r3 * 3, A + D], say: G + '(3) multiplies by ' + r3 + ' three times; ' + F + '(3) adds ' + D + ' three times.' } },
        { kind: 'do', type: 'num', final: 1, lab: 'First ' + X + ' with ' + G + ' &gt; ' + F + ': ' + X + ' =', ownq: 'The first whole number ' + X + ' where ' + G + '(' + X + ') &gt; ' + F + '(' + X + ')', q: 'Keep going, one ' + X + ' at a time. At which ' + X + ' is ' + G + ' bigger for the first time?', ans: [n0],
          hint: 'Each step: add ' + D + ' to ' + F + ', multiply ' + G + ' by ' + r3 + '.', why: tblWhy + 'At ' + X + ' = ' + (n0 - 1) + ', ' + G + ' = ' + gE(n0 - 1) + ' &lt; ' + fL(n0 - 1) + '. At ' + X + ' = ' + n0 + ', ' + G + ' = ' + gE(n0) + ' &gt; ' + fL(n0) + '.',
          trap: [{ v: [n0 - 1], say: 'At ' + X + ' = ' + (n0 - 1) + ', ' + G + ' is ' + gE(n0 - 1) + ' and ' + F + ' is ' + fL(n0 - 1) + ': not yet.' }, { v: [n0 + 1], say: 'Check ' + X + ' = ' + n0 + ': ' + G + ' is already bigger there.' }] },
        { kind: 'do', type: 'mc', final: 1, raw: true, q: 'Which is bigger at ' + X + ' = 20?', choices: o2.choices, ans: o2.ans, trap: o2.trap,
          hint: 'After ' + G + ' passes ' + F + ', does ' + F + ' ever catch up?', why: F + '(20) = ' + fL(big) + '. ' + G + '(20) = ' + (c === 1 ? '' : c + ' × ') + pw(r3, 20) + ', in the millions or more. An exponential always overtakes a linear function and stays ahead.' }
      ],
      verify: function () { var lo = 0; while (c * Math.pow(r3, lo) <= A + D * lo) lo++; return lo === n0 && gE(big) > fL(big) && gE(n0 - 1) < fL(n0 - 1); }
    };
  }

  function wrapWhys(g) { return function (level, R) { var p = g(level, R); p.steps.forEach(function (s) { if (s.why) s.why = '<div>' + s.why + '</div>'; }); return p; }; }
  SK[ID] = {
    id: ID, area: 'OA', name: 'Linear vs exponential growth', full: 'Linear vs exponential growth',
    manip: manip, gen: wrapWhys(gen),
    hook: {
      q: 'Pick your prize. <b>Offer A:</b> $100 every day for 30 days. <b>Offer B:</b> 1 cent on day 1, and each day double the day before. Which pays more on day 30?',
      choices: ['Offer A', 'Offer B', 'About the same'], ans: 1,
      after: 'Offer B, by far. Offer A adds $100 a day: on day 30 it pays $100. Offer B multiplies by 2 each day: on day 30 it pays 1 cent × 2<sup>29</sup>, more than <b>$5 million</b>. Adding the same amount is <b>linear</b> growth; multiplying by the same number is <b>exponential</b> growth, and it always wins in the end.'
    },
    notes: [
      { text: '<b>Linear</b> growth adds the same amount, ' + v('d') + ', every step. Set the ' + RED('linear') + ' table to start at 2 and add 3 each step.',
        manip: { aL: 5, d: 1, aE: 1, r: 2, controls: true },
        blank: { type: 'manip', check: function (s) { return s.aL === 2 && s.d === 3; }, ans: 'start 2, add 3', fill: function (m) { m.set({ aL: 2, d: 3 }); }, no: 'Slide "linear start" to 2 and "add d" to 3.' },
        keep: RED('Linear') + ': add the same amount ' + v('d') + ' each step.' },
      { text: 'Your linear table reads 2, 5, 8, 11, … Subtract each value from the next one.',
        blank: { type: 'type', text: 'Every difference is {{0}}', ans: [3], no: '5 − 2 = 3, 8 − 5 = 3, 11 − 8 = 3.' },
        keep: 'Linear tables have equal <b>differences</b>: 2, 5, 8, 11 adds {{0}} each step.' },
      { text: '<b>Exponential</b> growth multiplies by the same number, ' + v('r') + ', every step. Set the ' + ORA('exponential') + ' table to start at 1 and multiply by 2.',
        manip: { aL: 2, d: 3, aE: 3, r: 3, controls: true },
        blank: { type: 'manip', check: function (s) { return s.aE === 1 && s.r === 2; }, ans: 'start 1, multiply by 2', fill: function (m) { m.set({ aE: 1, r: 2 }); }, no: 'Slide "exponential start" to 1 and "multiply by r" to 2.' },
        keep: ORA('Exponential') + ': multiply by the same number ' + v('r') + ' each step.' },
      { text: 'Your exponential table reads 1, 2, 4, 8, 16, … Divide each value by the one before it.',
        blank: { type: 'type', text: 'Every ratio is {{0}}', ans: [2], no: '2 ÷ 1 = 2, 4 ÷ 2 = 2, 8 ÷ 4 = 2.' },
        keep: 'Exponential tables have equal <b>ratios</b>: 1, 2, 4, 8 multiplies by {{0}} each step.' },
      { text: 'The table 5, 10, 15, 20 has equal differences of 5. Ana says that makes it exponential. True or false?',
        blank: { type: 'choose', choices: ['True: it grows fast', 'False: equal differences mean linear'], ans: 1, no: 'Equal differences (adding 5 each time) is linear. Exponential has equal ratios: 5, 10, 20, 40.' },
        keep: 'Trap: equal differences mean <b>linear</b>, not exponential.' },
      { text: 'Linear starts far ahead: 20, adding 5. Exponential starts at 1, doubling. Move the step marker to the first step where the exponential is bigger.',
        manip: { aL: 20, d: 5, aE: 1, r: 2, n: 0 },
        blank: { type: 'manip', check: function (s) { return s.n === 6; }, ans: 'step 6', fill: function (m) { m.set({ n: 6 }); }, no: 'At step 5: 32 < 45. At step 6: 64 > 50.' },
        keep: 'An exponential always overtakes a linear function: 2<sup>6</sup> = 64 passes 20 + 5(6) = 50 at step 6.' },
      { text: 'Growing by 4% a year keeps the 100% you had and adds 4%: 104%. What do you multiply by each year?',
        blank: { type: 'choose', choices: ['× 1.04', '× 0.04', '+ 4'], ans: 0, no: '104% = 1.04. Multiplying by 0.04 would leave only 4% of what you had.' },
        keep: 'Grow ' + v('p') + '% a year: multiply by 1 + ' + v('p') + '%. 4% → × 1.04 (not × 0.04).' },
      { text: 'Losing 10% a year leaves 90% of what you had.',
        blank: { type: 'type', text: 'Multiply by {{0}} each year', ans: [0.9], no: '100% − 10% = 90% = 0.9.' },
        keep: 'Lose 10% a year: multiply by {{0}}.' },
      { text: 'Put it together: a town of 500 people grows 4% a year. Which equation models the population ' + Y + ' after ' + T + ' years?',
        blank: { type: 'choose', choices: [Y + ' = 500(1.04)<sup>' + T + '</sup>', Y + ' = 500 + 4' + T, Y + ' = 500(0.04)<sup>' + T + '</sup>'], ans: 0, no: 'Start at 500 and multiply by 1.04 once for each year.' },
        keep: 'Exponential model: ' + Y + ' = ' + v('a') + '·' + pw(v('b'), T) + ', start ' + v('a') + ', multiplier ' + v('b') + '. Here ' + Y + ' = 500(1.04)<sup>' + T + '</sup>.' }
    ],
    example: {
      q: 'A phone is worth $800. It loses 25% of its value each year. Is this linear or exponential? Write the model and find its value after 1 year.',
      steps: [
        { type: 'mc', q: 'What kind of change is it?', choices: ['The same percent each year: multiply', 'The same amount each year: add'], ans: 0 },
        { type: 'mc', q: 'Linear or exponential?', choices: ['Exponential', 'Linear'], ans: 0, raw: true },
        { type: 'num', lab: 'Multiplier b =', q: 'Losing 25% leaves what part? Multiplier b = ?', ans: [0.75] },
        { type: 'mc', q: 'Which model?', choices: [Y + ' = 800(0.75)<sup>' + T + '</sup>', Y + ' = 800(0.25)<sup>' + T + '</sup>', Y + ' = 800 − 25' + T], ans: 0 },
        { type: 'num', lab: 'After 1 year: $', q: 'Value after 1 year?', ans: [600] }
      ],
      whys: ['25% of the value is a different amount every year, but the percent is the same: multiply.', 'Multiplying by the same number each year is exponential.',
        eq(v('b') + ' = 1 − 0.25') + eq(v('b') + ' = 0.75'), 'Start at 800, multiply by 0.75 once for each year. (0.25 is the part lost, not the part kept.)', eq(Y + ' = 800(0.75)') + eq(Y + ' = 600') + 'After 2 years: 600 × 0.75 = 450. It drops by $200, then $150: not the same amount, so not linear.']
    },
    summaryTitle: 'Linear vs exponential growth'
  };
})();
