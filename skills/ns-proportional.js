/* Skill: Proportional relationships and the constant of proportionality (ns-proportional).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a table-and-graph manipulative (find
   y/x for each row; turn a line through (0, 0) until it passes through the points; a non-proportional row breaks it),
   guided practice in decide / do steps, then On your own. Problems are generated fresh each time; every answer is
   computed from y/x and then checked a second, independent way (k·x reproduces every y, or a row is shown to miss). */
(function () {
  'use strict';
  var ID = 'ns-proportional', SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var eq = function (h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; };
  var v = function (s) { return '<i class="mv">' + s + '</i>'; };
  var X = v('x'), Y = v('y');
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function close(a, b) { return Math.abs(a - b) < 1e-9; }
  function frac(a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; }
  function num(x) {
    var r = Math.round(x * 1e9) / 1e9, s = r < 0 ? '−' : '', a = Math.abs(r);
    if (close(a, Math.round(a))) return s + Math.round(a);
    if (close(a * 100, Math.round(a * 100))) return s + String(Math.round(a * 100) / 100);
    for (var d = 2; d <= 24; d++) { var n = a * d; if (Math.abs(n - Math.round(n)) < 1e-6) { var g = gcd(Math.round(n), d); return s + frac(Math.round(n) / g, d / g); } }
    return s + String(Math.round(a * 1000) / 1000);
  }
  function txt(x) { return String(num(x)).replace(/<span class="frac"><span>(\d+)<\/span><span>(\d+)<\/span><\/span>/g, '$1/$2'); }
  var YX = frac(Y, X);
  function kx(k) { return close(k, 1) ? X : num(k) + X; }
  function mc(R, right, wrongs) {
    var seen = {}, items = [{ t: right, say: null }].concat(wrongs).filter(function (it) { var k = String(it.t); if (seen[k]) return false; seen[k] = 1; return true; });
    for (var i = items.length - 1; i > 0; i--) { var j = R.i(0, i), tmp = items[i]; items[i] = items[j]; items[j] = tmp; }
    var traps = []; items.forEach(function (it, k) { if (it.say) traps.push({ choice: k, say: it.say }); });
    return { choices: items.map(function (it) { return it.t; }), ans: items.findIndex(function (it) { return it.t === right; }), trap: traps };
  }
  function pickX(R, n, lo, hi, even) { var out = []; while (out.length < n) { var x = R.i(lo, hi) * (even ? 2 : 1); if (out.indexOf(x) < 0) out.push(x); } return out.sort(function (a, b) { return a - b; }); }

  /* ---------------- styles (once) ---------------- */
  function css() {
    if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return;
    var s = document.createElement('style'); s.id = 'sk-' + ID;
    s.textContent = [
      '.pr-manip{margin:10px 0;max-width:660px;background:var(--paper,#FBF8EE);color:var(--paperink,#1B1A22);border-radius:12px;padding:10px 12px}',
      '.pr-wrap{display:flex;flex-wrap:wrap;gap:12px;align-items:flex-start;justify-content:center}',
      '.pr-tab{border-collapse:collapse;font:600 17px "STIX Two Text","Cambria Math","Times New Roman",serif;margin:2px auto}',
      '.pr-tab th,.pr-tab td{border:1.5px solid #8C8799;padding:5px 12px;text-align:center;min-width:44px;height:30px}',
      '.pr-tab th{background:#EFE7CF;color:#1B1A22}.pr-tab .mv{color:inherit}',
      '.pr-tab td.pr-k{min-width:86px;font-size:16px}',
      '.pr-tab td.pr-k.same{background:#D8F0E1;color:#14532D}.pr-tab td.pr-k.diff{background:#FBDAD5;color:#8A1F14}',
      '.pr-kb{font:600 13px var(--ui,sans-serif);padding:3px 8px;border-radius:8px;border:1.5px solid #B9B09A;background:#fff;color:#1B1A22;cursor:pointer}',
      '.pr-kb:focus,.pr-rng:focus{outline:3px solid #B88A1A;outline-offset:2px}',
      '.pr-svg{width:300px;max-width:100%;height:auto;display:block}',
      '.pr-gl{stroke:#D9D1BC;stroke-width:1}.pr-ax{stroke:#1B1A22;stroke-width:2}',
      '.pr-tl{font:600 11px var(--mono,monospace);fill:#2A2638}.pr-axl{font:italic 600 14px "STIX Two Text",serif;fill:#1B1A22}',
      '.pr-pt{fill:#1F5FA8}.pr-pt.on{stroke:#1C7F45;stroke-width:4}.pr-pt.off{fill:#B3261E}',
      '.pr-line{stroke:#8A5A00;stroke-width:3}.pr-o{fill:#1B1A22}',
      '.pr-plab{font:600 12px var(--mono,monospace);fill:#1B1A22;paint-order:stroke;stroke:#FBF8EE;stroke-width:3px}',
      '.pr-ctl{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px;margin-top:6px;font:600 15px var(--ui,sans-serif)}',
      '.pr-rng{width:220px;accent-color:#8A5A00}',
      '.pr-kv{font:600 18px "STIX Two Text",serif;min-width:6.5em}.pr-kv .mv{color:inherit}',
      '.pr-read{font-size:15px;line-height:1.45;margin-top:6px;min-height:2.9em}.pr-read b{color:#1F4F8A}',
      '.wu-fig .pr-tabq{margin:6px 0}'
    ].join('\n');
    document.head.appendChild(s);
  }
  css();

  /* ---------------- the manipulative: a table and a graph ----------------
     cfg: { rows: [[x, y]...], find (a y ÷ x button on each row), line (a line y = kx through (0, 0) to turn), k0,
            kmax, kstep, origin (draw the point (0, 0)), labels (write the points' coordinates), xl, yl (axis words),
            table (default true), graph (default true), still / noRead (On your own: points only, no buttons or readout) } */
  function manip(cfg) {
    cfg = cfg || {};
    var live = !cfg.still, rows = cfg.rows || [[1, 2], [2, 4], [3, 6]], locked = false;
    var kmax = cfg.kmax || 8, kstep = cfg.kstep || 0.5;
    var st = { k: cfg.k0 != null ? cfg.k0 : 1, shown: rows.map(function () { return false; }) };
    var node = document.createElement('div'); node.className = 'pr-manip';
    var wrap = document.createElement('div'); wrap.className = 'pr-wrap'; node.appendChild(wrap);
    var tab = document.createElement('table'); tab.className = 'pr-tab';
    var NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'pr-svg'); svg.setAttribute('role', 'img');
    if (cfg.table !== false) wrap.appendChild(tab);
    if (cfg.graph !== false) wrap.appendChild(svg);
    var ctl = document.createElement('div'); ctl.className = 'pr-ctl';
    var read = document.createElement('div'); read.className = 'pr-read'; read.setAttribute('aria-live', 'polite');
    var rng = null, kv = null;
    if (live && cfg.line) {
      var lbl = document.createElement('label'); lbl.textContent = 'Turn the line: '; lbl.style.display = 'inline-flex'; lbl.style.alignItems = 'center'; lbl.style.gap = '6px';
      rng = document.createElement('input'); rng.type = 'range'; rng.className = 'pr-rng'; rng.min = String(kstep); rng.max = String(kmax); rng.step = String(kstep); rng.value = String(st.k);
      rng.setAttribute('aria-label', 'Steepness k of the line y = k x');
      rng.addEventListener('input', function () { if (!locked) { st.k = +rng.value; draw(); } });
      lbl.appendChild(rng); ctl.appendChild(lbl);
      kv = document.createElement('span'); kv.className = 'pr-kv'; ctl.appendChild(kv);
      node.appendChild(ctl);
    }
    if (live && !cfg.noRead) node.appendChild(read);
    var ratios = rows.map(function (r) { return r[1] / r[0]; });
    var mode = (function () { var best = ratios[0], bc = 0; ratios.forEach(function (a) { var c = ratios.filter(function (b) { return close(a, b); }).length; if (c > bc) { bc = c; best = a; } }); return bc >= 2 ? best : null; })();
    // the graph's scale: a square grid, nice steps
    function nice(m) { var c = [1, 2, 5, 10, 20, 25, 50, 100]; for (var i = 0; i < c.length; i++) if (m / c[i] <= 6) return c[i]; return 200; }
    var xm = Math.max.apply(null, rows.map(function (r) { return r[0]; })), ym = Math.max.apply(null, rows.map(function (r) { return r[1]; }));
    var xs = nice(xm), ys = nice(ym), nx = Math.ceil(xm / xs) + (xm % xs === 0 ? 1 : 0), ny = Math.ceil(ym / ys) + (ym % ys === 0 ? 1 : 0);
    if (nx < 4) nx = 4; if (ny < 4) ny = 4;
    var cell = Math.min(240 / nx, 220 / ny), L = 44, T = 24, gw = nx * cell, gh = ny * cell, Wv = L + gw + 18, Hv = T + gh + 40;
    svg.setAttribute('viewBox', '0 0 ' + Wv + ' ' + Hv);
    function GX(x) { return L + x / xs * cell; } function GY(y) { return T + gh - y / ys * cell; }
    function sv(tag, at, t) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (t != null) e.textContent = t; svg.appendChild(e); return e; }
    function onLine(r) { return close(r[1], st.k * r[0]); }
    function draw() {
      // table
      tab.innerHTML = '';
      var head = document.createElement('tr'); head.innerHTML = '<th>' + (cfg.xl ? cfg.xl + ', ' : '') + X + '</th><th>' + (cfg.yl ? cfg.yl + ', ' : '') + Y + '</th>' + (live && cfg.find ? '<th>' + YX + '</th>' : '');
      tab.appendChild(head);
      rows.forEach(function (r, i) {
        var tr = document.createElement('tr'); tr.innerHTML = '<td>' + num(r[0]) + '</td><td>' + num(r[1]) + '</td>';
        if (live && cfg.find) {
          var td = document.createElement('td'); td.className = 'pr-k';
          if (st.shown[i]) { td.innerHTML = frac(num(r[1]), num(r[0])) + ' = ' + num(ratios[i]); td.className += mode != null && close(ratios[i], mode) ? ' same' : ' diff'; }
          else { var b = document.createElement('button'); b.type = 'button'; b.className = 'pr-kb'; b.textContent = 'y ÷ x'; b.setAttribute('aria-label', 'Find y divided by x for the row x = ' + txt(r[0])); b.onclick = function () { if (!locked) { st.shown[i] = true; draw(); var nb = tab.querySelector('.pr-kb'); if (nb) nb.focus(); } }; td.appendChild(b); }
          tr.appendChild(td);
        }
        tab.appendChild(tr);
      });
      // graph
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      for (var i = 0; i <= nx; i++) { sv('line', { 'class': 'pr-gl', x1: GX(i * xs), y1: T, x2: GX(i * xs), y2: T + gh }); sv('text', { 'class': 'pr-tl', x: GX(i * xs), y: T + gh + 15, 'text-anchor': 'middle' }, String(i * xs)); }
      for (var j = 0; j <= ny; j++) { sv('line', { 'class': 'pr-gl', x1: L, y1: GY(j * ys), x2: L + gw, y2: GY(j * ys) }); if (j) sv('text', { 'class': 'pr-tl', x: L - 6, y: GY(j * ys) + 4, 'text-anchor': 'end' }, String(j * ys)); }
      sv('line', { 'class': 'pr-ax', x1: L, y1: T + gh, x2: L + gw + 8, y2: T + gh }); sv('line', { 'class': 'pr-ax', x1: L, y1: T + gh, x2: L, y2: T - 6 });
      sv('text', { 'class': 'pr-axl', x: L + gw + 10, y: T + gh + 4 }, 'x'); sv('text', { 'class': 'pr-axl', x: L + 7, y: T - 8 }, 'y');
      if (live && cfg.line) {
        var xe = Math.min(nx * xs, ny * ys / st.k);
        sv('line', { 'class': 'pr-line', x1: GX(0), y1: GY(0), x2: GX(xe), y2: GY(st.k * xe) });
      }
      if (cfg.origin !== false) sv('circle', { 'class': 'pr-o', cx: GX(0), cy: GY(0), r: 4 });
      rows.forEach(function (r) {
        var cls = 'pr-pt' + (live && cfg.line ? (onLine(r) ? ' on' : '') : '');
        sv('circle', { 'class': cls, cx: GX(r[0]), cy: GY(r[1]), r: 5.5 });
        if (cfg.labels) sv('text', { 'class': 'pr-plab', x: GX(r[0]) + (GX(r[0]) > L + gw - 50 ? -8 : 8), y: GY(r[1]) - 8, 'text-anchor': GX(r[0]) > L + gw - 50 ? 'end' : 'start' }, '(' + txt(r[0]) + ', ' + txt(r[1]) + ')');
      });
      if (cfg.labels && cfg.origin !== false) sv('text', { 'class': 'pr-plab', x: GX(0) + 6, y: GY(0) - 6 }, '(0, 0)');
      svg.setAttribute('aria-label', 'Graph with points ' + rows.map(function (r) { return '(' + txt(r[0]) + ', ' + txt(r[1]) + ')'; }).join(', ') + (live && cfg.line ? '. A line y = ' + txt(st.k) + 'x through (0, 0).' : '.'));
      if (kv) kv.innerHTML = Y + ' = ' + kx(st.k) + ' &nbsp;(' + v('k') + ' = ' + num(st.k) + ')';
      if (cfg.noRead || !live) { read.innerHTML = ''; return; }
      var h = '';
      if (cfg.line) { var n = rows.filter(onLine).length; h += 'The line ' + Y + ' = ' + kx(st.k) + ' goes through (0, 0) and <b>' + n + ' of ' + rows.length + '</b> points.' + (n === rows.length ? ' ✓ Every point: ' + v('k') + ' = ' + num(st.k) + '.' : ''); }
      if (cfg.find) { var shown = st.shown.filter(Boolean).length; h += (h ? '<br>' : '') + (shown ? 'Found ' + YX + ' for ' + shown + ' of ' + rows.length + ' rows.' : 'Press <b>y ÷ x</b> on each row.') + (shown === rows.length ? (mode != null && ratios.every(function (a) { return close(a, mode); }) ? ' Every row gives the same number.' : ' Not every row gives the same number.') : ''); }
      read.innerHTML = h;
    }
    draw();
    return { node: node,
      get: function () { return { k: st.k, shown: st.shown.slice(), onAll: rows.every(onLine) }; },
      set: function (o) { if (locked) return; if ('k' in o) { st.k = o.k; if (rng) rng.value = String(o.k); } if (o.shown) st.shown = o.shown.slice(); draw(); },
      lock: function () { locked = true; if (rng) rng.disabled = true; [].forEach.call(node.querySelectorAll('button'), function (b) { b.disabled = true; }); } };
  }

  /* ---------------- shared steps ---------------- */
  function howStep(R) {
    var m = mc(R, 'Divide ' + Y + ' by ' + X + ' in each row: ' + v('k') + ' = ' + YX, [
      { t: 'Divide ' + X + ' by ' + Y + ': ' + v('k') + ' = ' + frac(X, Y), say: v('k') + ' is how much ' + Y + ' there is for each 1 of ' + X + ': ' + Y + ' over ' + X + ', not ' + X + ' over ' + Y + '.' },
      { t: 'Find how much ' + Y + ' goes up from row to row', say: 'A constant difference is not the test. Proportional means ' + YX + ' is the same in every row.' },
      { t: 'Subtract: ' + v('k') + ' = ' + Y + ' − ' + X, say: 'Proportional means ' + Y + ' is a <i>multiple</i> of ' + X + ', so divide.' }]);
    return { kind: 'decide', key: 'pr-how', type: 'mc', q: 'How do you find the constant of proportionality?', choices: m.choices, ans: m.ans, trap: m.trap,
      hint: 'In ' + Y + ' = ' + v('k') + X + ', ' + v('k') + ' is what you multiply ' + X + ' by. What undoes multiplying?', why: 'If ' + Y + ' = ' + v('k') + X + ', then ' + v('k') + ' = ' + YX + ' for every row.' };
  }
  function allStep(R) {
    var m = mc(R, 'Find ' + YX + ' for every row and compare', [
      { t: 'One row is enough', say: 'One row always gives some number. Proportional means <b>every</b> row gives the same one.' },
      { t: 'Check that ' + Y + ' goes up by the same amount each row', say: 'A constant difference can happen without being proportional (' + Y + ' = 2' + X + ' + 3). Compare ' + YX + '.' }]);
    return { kind: 'decide', key: 'pr-all', type: 'mc', q: 'How do you decide if the relationship is proportional?', choices: m.choices, ans: m.ans, trap: m.trap,
      hint: 'Press y ÷ x on every row of the table.', why: 'Proportional: the same ' + YX + ' in every row (and the graph is a line through (0, 0)).' };
  }
  function eqnStep(R, k, final) {
    var m = mc(R, Y + ' = ' + kx(k), [
      { t: Y + ' = ' + X + ' + ' + num(k), say: 'Proportional means multiply: ' + Y + ' = ' + v('k') + X + '.' },
      { t: Y + ' = ' + kx(1 / k), say: 'That uses ' + frac(X, Y) + '. ' + v('k') + ' is ' + YX + '.' },
      { t: Y + ' = ' + kx(k) + ' + ' + num(k), say: 'A proportional graph goes through (0, 0), so there is no added number.' }]);
    return { kind: 'do', type: 'mc', final: final ? 1 : undefined, lab: 'Equation', q: 'Which equation matches?', ownq: 'Which equation matches the table?', choices: m.choices, ans: m.ans, trap: m.trap,
      hint: 'Put ' + v('k') + ' into ' + Y + ' = ' + v('k') + X + '.', why: eq(Y + ' = ' + kx(k)) };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): a proportional table with a whole-number k: find k and the equation. level 2 (Developed): decide
     whether a table is proportional (sometimes one row breaks it, sometimes it only has a constant difference), with
     decimal k. level 3 (Deep, stretch): a graph through (0, 0) in a context; what (1, k) and (0, 0) mean. */
  var CTX = [
    { x: 'pounds of apples', y: 'cost in dollars', xs: 'pounds', one: 'The cost of 1 pound: the price per pound', inv: 'The number of pounds you get for $1', fee: 'A starting fee you pay before buying any', zero: '0 pounds cost $0', zeroW: 'There is a fee even when you buy nothing', r0: 'Apples cost $0 per pound', u: '$ per pound', K: [1.5, 2.5, 3.5, 4.5, 1.25, 2.25] },
    { x: 'hours driven', y: 'miles', xs: 'hours', one: 'The miles driven in 1 hour: the speed', inv: 'The hours it takes to drive 1 mile', fee: 'The miles driven before the trip started', zero: 'In 0 hours the car drives 0 miles', zeroW: 'The car had already driven some miles at the start', r0: 'The speed is 0 miles per hour', u: 'miles per hour', K: [45, 50, 55, 60, 65] },
    { x: 'minutes reading', y: 'pages read', xs: 'minutes', one: 'The pages read in 1 minute: the reading rate', inv: 'The minutes it takes to read 1 page', fee: 'The pages read before the timer started', zero: 'In 0 minutes 0 pages are read', zeroW: 'Some pages were read before starting', r0: 'The reading rate is 0 pages per minute', u: 'pages per minute', K: [0.5, 1.5, 2.5, 0.75, 1.25] },
    { x: 'gallons of gas', y: 'miles driven', xs: 'gallons', one: 'The miles driven on 1 gallon', inv: 'The gallons used to drive 1 mile', fee: 'The miles driven with an empty tank', zero: '0 gallons of gas drive the car 0 miles', zeroW: 'The car goes some miles on no gas', r0: 'The car gets 0 miles per gallon', u: 'miles per gallon', K: [24, 28, 32, 35, 40] }
  ];
  function gen(level, R) {
    if (level === 1) {
      var k = R.i(2, 9), xsL = pickX(R, 4, 1, 10), rows = xsL.map(function (x) { return [x, k * x]; });
      return {
        q: 'Is ' + Y + ' proportional to ' + X + '? Find the constant of proportionality ' + v('k') + ' and the equation.',
        fig: { manip: { rows: rows, find: true, line: true, k0: 1, kmax: 10, kstep: 0.5 } },
        steps: [
          howStep(R),
          { kind: 'do', type: 'num', final: 1, lab: v('k') + ' =', q: 'First row: ' + frac(num(rows[0][1]), num(rows[0][0])) + ' = ?', ownq: 'What is ' + v('k') + '?', ans: [k],
            hint: rows[0][0] + ' × ? = ' + rows[0][1], why: eq(v('k') + ' = ' + frac(rows[0][1], rows[0][0])) + eq(v('k') + ' = ' + k),
            trap: { v: [1 / k, rows[0][1] - rows[0][0]], say: v('k') + ' = ' + YX + ': divide ' + Y + ' by ' + X + '.' } },
          allStep(R),
          { kind: 'do', type: 'num', q: 'Check another row: ' + frac(num(rows[3][1]), num(rows[3][0])) + ' = ?', ans: [k], hint: 'Divide ' + rows[3][1] + ' by ' + rows[3][0] + '.', why: eq(frac(rows[3][1], rows[3][0]) + ' = ' + k) + 'Same as the first row ✓ (every row gives ' + k + ').' },
          eqnStep(R, k, true)
        ],
        verify: function () { return rows.every(function (r) { return r[1] === k * r[0] && close(r[1] / r[0], k); }); }
      };
    }
    if (level === 2) {
      var kind = R.pick(['prop', 'prop', 'break', 'line']), K2 = R.pick([1.5, 2.5, 3.5, 0.5, 4, 6, 1.25, 0.75, 3, 5]);
      var whole = close(K2, Math.round(K2)), half = close(K2 * 2, Math.round(K2 * 2)), rows2, bi = -1, b0 = 0;
      var xs2 = whole ? pickX(R, 4, 1, 10) : half ? pickX(R, 4, 1, 6, true) : pickX(R, 4, 1, 5).map(function (x) { return 4 * x; });
      rows2 = xs2.map(function (x) { return [x, K2 * x]; });
      if (kind === 'break') { bi = R.i(1, 3); rows2[bi][1] += R.pick([1, 2, -1, 3]); }
      if (kind === 'line') { var m = R.i(2, 6); b0 = R.pick([1, 2, 3, 4, 5]); var st = R.i(1, 3), d = R.pick([1, 2]); rows2 = [0, 1, 2, 3].map(function (i) { var x = st + d * i; return [x, m * x + b0]; }); K2 = m; }
      var rat = rows2.map(function (r) { return r[1] / r[0]; }), prop = rat.every(function (a) { return close(a, rat[0]); }), lastR = rows2[3], r0 = rat[0];
      var okText = 'Yes: ' + Y + ' = ' + kx(K2), noText = 'No: ' + YX + ' is not the same in every row';
      var dec = mc(R, prop ? okText : noText, [
        prop ? { t: noText, say: 'Check again: every row gives ' + num(K2) + '.' } : { t: 'Yes: ' + Y + ' = ' + kx(r0), say: 'The first row gives ' + num(r0) + ', but not every row does. One row is not enough.' },
        { t: 'Yes: ' + Y + ' = ' + kx(1 / (prop ? K2 : r0)), say: 'That uses ' + frac(X, Y) + '. ' + v('k') + ' is ' + YX + '.' },
        kind === 'line' ? { t: 'Yes: ' + Y + ' goes up by the same amount each row', say: 'A constant difference is not enough. Here ' + YX + ' changes, and at ' + X + ' = 0, ' + Y + ' would be ' + b0 + ', not 0.' } : { t: 'Yes: ' + Y + ' = ' + X + ' + ' + num(rows2[0][1] - rows2[0][0]), say: 'Proportional means ' + Y + ' is ' + X + ' times a number, not plus a number.' }]);
      var rowsT = rows2.map(function (r, i) { return frac(num(r[1]), num(r[0])) + ' = ' + num(rat[i]); }).join(', ');
      var steps2 = [
        howStep(R),
        { kind: 'do', type: 'num', q: 'First row: ' + frac(num(rows2[0][1]), num(rows2[0][0])) + ' = ?', ans: [r0], hint: 'Divide ' + num(rows2[0][1]) + ' by ' + num(rows2[0][0]) + '. A decimal is fine.',
          why: eq(frac(num(rows2[0][1]), num(rows2[0][0])) + ' = ' + num(r0)), trap: { v: [1 / r0].filter(function (w) { return !close(w, r0); }), say: 'Divide ' + Y + ' by ' + X + ', not ' + X + ' by ' + Y + '.' } },
        allStep(R),
        { kind: 'do', type: 'num', final: 1, lab: YX + ' for ' + X + ' = ' + num(lastR[0]) + ':', q: 'Last row: ' + frac(num(lastR[1]), num(lastR[0])) + ' = ?', ownq: 'What is ' + YX + ' for the last row?', ans: [rat[3]],
          hint: 'Divide ' + num(lastR[1]) + ' by ' + num(lastR[0]) + '.', why: eq(frac(num(lastR[1]), num(lastR[0])) + ' = ' + num(rat[3])) + (close(rat[3], r0) ? 'Same as the first row.' : 'Not the same as the first row (' + num(r0) + ').'),
          trap: { v: [1 / rat[3]].filter(function (w) { return !close(w, rat[3]); }), say: 'Divide ' + Y + ' by ' + X + '.' } },
        { kind: 'do', type: 'mc', final: 1, lab: 'Proportional?', q: 'All the rows: ' + rowsT + '. Is ' + Y + ' proportional to ' + X + '?', ownq: 'Is ' + Y + ' proportional to ' + X + '? If so, what is the equation?', choices: dec.choices, ans: dec.ans, trap: dec.trap,
          hint: 'Are all the values of ' + YX + ' the same?', why: prop ? 'Every row gives ' + num(K2) + ', so ' + Y + ' is proportional to ' + X + ' with ' + v('k') + ' = ' + num(K2) + ':' + eq(Y + ' = ' + kx(K2)) : kind === 'break' ? 'The row with ' + X + ' = ' + num(rows2[bi][0]) + ' gives ' + num(rat[bi]) + ', not ' + num(K2) + '. One row breaks it: not proportional.' : 'The values of ' + YX + ' change, so it is not proportional, even though ' + Y + ' goes up by the same amount each row. Back at ' + X + ' = 0, ' + Y + ' would be ' + b0 + ', not 0.' }
      ];
      return {
        q: 'Is ' + Y + ' proportional to ' + X + '? If it is, give ' + v('k') + ' and the equation.',
        fig: { manip: { rows: rows2, find: true, line: true, k0: 1, kmax: Math.max(8, Math.ceil(K2) + 2), kstep: 0.25 } },
        steps: steps2,
        verify: function () {
          var fits = rows2.filter(function (r) { return close(r[1], K2 * r[0]); }).length;
          return kind === 'prop' ? prop && fits === 4 : kind === 'break' ? !prop && fits === 3 : !prop && fits === 0 && close(rows2[1][1] - rows2[0][1], rows2[2][1] - rows2[1][1]);
        }
      };
    }
    // level 3: a graph in a context
    var c = R.pick(CTX), k3 = R.pick(c.K), x1 = close(k3 * 4 % 1, 0) && !close(k3 * 2 % 1, 0) ? R.pick([4, 8]) : !close(k3 % 1, 0) ? R.pick([2, 4, 6, 8]) : R.i(2, 8), y1 = k3 * x1, n3 = R.i(3, 12);
    if (n3 === x1) n3 = x1 + 1;
    var mk = mc(R, 'Divide: ' + v('k') + ' = ' + frac(num(y1), num(x1)), [
      { t: 'Divide: ' + v('k') + ' = ' + frac(num(x1), num(y1)), say: v('k') + ' is ' + Y + ' for each 1 of ' + X + ': ' + Y + ' over ' + X + '.' },
      { t: 'Subtract: ' + v('k') + ' = ' + num(y1) + ' − ' + num(x1), say: 'Proportional means ' + Y + ' = ' + v('k') + X + ', so divide.' }]);
    var m1 = mc(R, c.one, [{ t: c.inv, say: 'That would be the point (' + v('k') + ', 1). At (1, ' + v('k') + '), ' + X + ' is 1.' }, { t: c.fee, say: 'A starting amount would show at ' + X + ' = 0. This point has ' + X + ' = 1.' }]);
    var m0 = mc(R, c.zero, [{ t: c.zeroW, say: 'The graph goes through (0, 0): when ' + X + ' is 0, ' + Y + ' is 0 too.' }, { t: c.r0, say: '(0, 0) is a point, not the rate. The rate is ' + v('k') + '.' }]);
    return {
      q: 'The graph shows a proportional relationship between ' + X + ', the ' + c.x + ', and ' + Y + ', the ' + c.y + '. It goes through (0, 0) and (' + num(x1) + ', ' + num(y1) + '). Find ' + v('k') + ', and explain what the points (1, ' + v('k') + ') and (0, 0) mean.',
      fig: { manip: { rows: [[x1, y1]], labels: true, find: false, line: true, k0: 1, kmax: Math.max(8, Math.ceil(k3) + 4), kstep: k3 >= 20 ? 1 : 0.25, table: false } },
      steps: [
        { kind: 'decide', key: 'pr-k-graph', type: 'mc', q: 'How do you find ' + v('k') + ' from the point (' + num(x1) + ', ' + num(y1) + ')?', choices: mk.choices, ans: mk.ans, trap: mk.trap,
          hint: 'On a proportional graph, ' + Y + ' = ' + v('k') + X + ' at every point.', why: v('k') + ' = ' + YX + ' at any point on the line except (0, 0).' },
        { kind: 'do', type: 'num', final: 1, lab: v('k') + ' =', unit: c.u, q: v('k') + ' = ' + frac(num(y1), num(x1)) + ' = ?', ownq: 'What is ' + v('k') + '?', ans: [k3],
          hint: num(x1) + ' × ? = ' + num(y1), why: eq(v('k') + ' = ' + frac(num(y1), num(x1))) + eq(v('k') + ' = ' + num(k3) + ' ' + c.u), trap: { v: [1 / k3, y1 - x1], say: 'Divide ' + Y + ' by ' + X + '.' } },
        { kind: 'do', type: 'mc', final: 1, lab: '(1, k) means', raw: true, q: 'What does the point (1, ' + num(k3) + ') mean here?', ownq: 'What does the point (1, k) mean in this situation?', choices: m1.choices, ans: m1.ans, trap: m1.trap,
          hint: 'At this point ' + X + ' = 1. What is 1 here?', why: 'At ' + X + ' = 1, ' + Y + ' = ' + v('k') + ' = ' + num(k3) + ': the unit rate, ' + num(k3) + ' ' + c.u + '.' },
        { kind: 'do', type: 'mc', final: 1, lab: '(0, 0) means', raw: true, q: 'What does the point (0, 0) mean here?', choices: m0.choices, ans: m0.ans, trap: m0.trap,
          hint: 'At (0, 0) both ' + X + ' and ' + Y + ' are 0.', why: c.zero + '. Every proportional graph goes through (0, 0).' },
        { kind: 'do', type: 'num', lab: Y + ' =', q: 'Use ' + Y + ' = ' + kx(k3) + ': what is ' + Y + ' when ' + X + ' = ' + n3 + '?', ans: [k3 * n3],
          hint: 'Multiply ' + num(k3) + ' × ' + n3 + '.', why: eq(Y + ' = ' + num(k3) + '(' + n3 + ')') + eq(Y + ' = ' + num(k3 * n3)) },
      ],
      verify: function () { return close(y1 / x1, k3) && close(k3 * x1, y1) && close((k3 * n3) / n3, y1 / x1); }
    };
  }

  // in a finished guided step the "why" is a flex row: keep each sentence in one span so its words and symbols stay together
  function tidy(h) { return String(h).split(/(<div class="eqln">[\s\S]*?<\/div>)/).map(function (part) { return !part || /^<div class="eqln">/.test(part) || /^\s*$/.test(part) ? part : '<span>' + part + '</span>'; }).join(''); }
  function tidyGen(g) { return function (level, R) { var p = g(level, R); if (p && p.steps) p.steps.forEach(function (s) { if (s.why) s.why = tidy(s.why); }); return p; }; }

  SK[ID] = {
    id: ID, area: 'NS', name: 'Proportional relationships', full: 'Proportional relationships and the constant of proportionality',
    manip: manip, gen: tidyGen(gen),
    hook: {
      q: 'Gym A charges <b>$10 per visit</b>. Gym B charges <b>$20 to join plus $5 per visit</b>. At which gym does <b>doubling</b> your visits double your cost?',
      choices: ['Gym A', 'Gym B', 'Both'], ans: 0,
      after: 'Gym A: 2 visits cost $20, 4 visits cost $40. Gym B: 2 visits cost $30, but 4 visits cost $40, not $60. Gym A is <b>proportional</b>: cost = 10 × visits. Here is how to spot one in a table and on a graph.'
    },
    notes: [
      { text: Y + ' is <b>proportional</b> to ' + X + ' when ' + Y + ' = ' + v('k') + X + ' for one number ' + v('k') + '. Press <b>y ÷ x</b> on the first row.',
        manip: { rows: [[1, 3], [2, 6], [4, 12], [5, 15]], find: true },
        blank: { type: 'type', text: 'First row: y ÷ x = {{0}}', ans: [3], no: '3 ÷ 1 = 3.' },
        keep: 'Proportional: ' + Y + ' = ' + v('k') + X + ' for one number ' + v('k') + '.' },
      { text: 'Turn the line through (0, 0) until it passes through <b>every</b> point.',
        manip: { rows: [[1, 3], [2, 6], [4, 12], [5, 15]], line: true, k0: 1, kmax: 6, kstep: 0.5, table: false },
        blank: { type: 'manip', check: function (s) { return close(s.k, 3); }, ans: 'k = 3', fill: function (m) { m.set({ k: 3 }); }, no: 'Slide until the readout says 4 of 4 points: k = 3.' },
        keep: 'The line ' + Y + ' = 3' + X + ' goes through (0, 0) and every point.' },
      { text: 'That number is the <b>constant of proportionality</b>, ' + v('k') + '. It is the same in every row. Which gives ' + v('k') + '?',
        blank: { type: 'choose', choices: [v('k') + ' = ' + YX, v('k') + ' = ' + frac(X, Y), v('k') + ' = ' + Y + ' − ' + X], ans: 0, no: v('k') + ' is how much ' + Y + ' for each 1 of ' + X + ': divide ' + Y + ' by ' + X + '.' },
        keep: '<div class="eqbox">' + v('k') + ' = ' + YX + '</div>' },
      { text: 'Write the equation for the table: ' + Y + ' is ' + v('k') + ' times ' + X + '.',
        blank: { type: 'type', text: 'y = {{0}}x', ans: [3], no: 'k = 3, so y = 3x.' },
        keep: 'Equation: ' + Y + ' = ' + v('k') + X + '. Here ' + Y + ' = {{0}}' + X + '.' },
      { text: 'One row can break it. Press <b>y ÷ x</b> on every row. Which row breaks the pattern?',
        manip: { rows: [[2, 5], [4, 10], [6, 16], [8, 20]], find: true },
        blank: { type: 'choose', choices: ['The row ' + X + ' = 2', 'The row ' + X + ' = 4', 'The row ' + X + ' = 6', 'The row ' + X + ' = 8'], ans: 2, no: '5/2, 10/4 and 20/8 are all 2.5; 16/6 is not.' },
        keep: 'Every row must give the same ' + YX + '. One different row: <b>not</b> proportional.' },
      { text: 'Spot the mistake. Sam says ' + X + ' = 1, 2, 3 and ' + Y + ' = 5, 7, 9 is proportional because ' + Y + ' goes up by 2 each time.',
        blank: { type: 'choose', choices: ['Not proportional: ' + frac(5, 1) + ' and ' + frac(7, 2) + ' are different', 'He is right: it goes up by the same amount'], ans: 0, no: 'Divide: 5 ÷ 1 = 5 but 7 ÷ 2 = 3.5. The ratios change.' },
        keep: 'Trap: a constant difference is not enough. Check ' + YX + ' in every row.' },
      { text: 'A proportional graph is a straight line <b>through (0, 0)</b>. A straight line crosses the ' + Y + '-axis at (0, 4). Proportional?',
        blank: { type: 'choose', choices: ['Yes: it is a straight line', 'No: it does not go through (0, 0)'], ans: 1, no: 'At ' + X + ' = 0 a proportional relationship gives ' + Y + ' = ' + v('k') + ' × 0 = 0.' },
        keep: 'Trap: a straight line that misses (0, 0) is <b>not</b> proportional.' },
      { text: 'When ' + X + ' = 1, ' + Y + ' = ' + v('k') + ' × 1 = ' + v('k') + ', so the point (1, ' + v('k') + ') is on every proportional graph. For ' + Y + ' = 3' + X + ':',
        blank: { type: 'type', text: 'the point (1, {{0}})', ans: [3], no: 'y = 3 × 1 = 3.' },
        keep: '(1, ' + v('k') + ') shows the unit rate; (0, 0) means 0 of ' + X + ' gives 0 of ' + Y + '. For ' + Y + ' = 3' + X + ': (1, {{0}}).' }
    ],
    example: {
      q: 'Is ' + Y + ' proportional to ' + X + '? Give ' + v('k') + ' and the equation.',
      fig: { manip: { rows: [[2, 7], [4, 14], [6, 21]], find: true, line: true, k0: 1, kmax: 6, kstep: 0.5 } },
      steps: [
        { type: 'mc', q: 'How do you find ' + v('k') + '?', choices: ['Divide ' + Y + ' by ' + X, 'Divide ' + X + ' by ' + Y, 'Subtract ' + X + ' from ' + Y], ans: 0 },
        { type: 'num', q: 'First row: ' + frac(7, 2) + ' = ?', ans: [3.5] },
        { type: 'num', q: 'Second row: ' + frac(14, 4) + ' = ?', ans: [3.5] },
        { type: 'mc', q: 'The third row gives ' + frac(21, 6) + ' = 3.5 too. Proportional?', choices: ['Yes: every row gives 3.5', 'No'], ans: 0 },
        { type: 'mc', q: 'Which equation?', choices: [Y + ' = 3.5' + X, Y + ' = ' + X + ' + 3.5', Y + ' = ' + frac(2, 7) + X], ans: 0 }
      ],
      whys: [
        v('k') + ' = ' + YX + ': how much ' + Y + ' for each 1 of ' + X + '.',
        eq(frac(7, 2) + ' = 3.5'),
        eq(frac(14, 4) + ' = 3.5') + 'Same as the first row.',
        'Every row gives the same ' + YX + ', so it is proportional, with ' + v('k') + ' = 3.5.',
        eq(Y + ' = 3.5' + X) + 'Check: 3.5 × 6 = 21 ✓'
      ].map(tidy)
    },
    summaryTitle: 'Proportional relationships'
  };
})();