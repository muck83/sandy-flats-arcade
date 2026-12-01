/* Skill: Multi-step problems with rational numbers (ns-rational-problems).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a number-line planner (a start point,
   then hops for each repeated change: green hops up, red hops down; add hops one at a time, and an ≈ Estimate button
   that lands the same plan with friendly rounded numbers), guided practice in decide / do steps with an estimate check,
   then On your own. Contexts: temperatures, elevations and bank balances.
   level 1: whole-number repeated change (drops 3° an hour for 4 hours from 5°). level 2: decimals and fractions, with an
   estimate first (drops 2.5° an hour for 4 hours from 6°). level 3 (stretch): three steps mixing fractions, decimals and
   negatives (two changes in a row, or the mean of four temperatures).
   Every answer is computed, then checked a second, independent way (whole hundredths, or adding the hops one by one). */
(function () {
  'use strict';
  var ID = 'ns-rational-problems', SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  function eq(h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; }
  var fr = function (a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; };
  function r6(x) { return Math.round(x * 1e6) / 1e6; }
  function nf(x) { x = r6(x); return (x < 0 ? '−' : '') + String(Math.abs(x)); }
  function par(x) { return x < 0 ? '(' + nf(x) + ')' : nf(x); }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  // a quarter-valued number as a mixed number: 1¾ → 1 and a stacked 3/4
  function mixed(x) { var s = x < 0 ? '−' : '', a = Math.abs(x), w = Math.floor(a + 1e-9), q = Math.round((a - w) * 4), g = gcd(q, 4); return s + (q ? (w ? w : '') + fr(q / g, 4 / g) : String(w)); }
  function money(x) { x = r6(x); return (x < 0 ? '−' : '') + '$' + Math.abs(x).toFixed(2); }
  function shuffle(R, arr, right) {
    var idx = arr.map(function (_, i) { return i; });
    for (var i = idx.length - 1; i > 0; i--) { var j = Math.floor(R.f() * (i + 1)), t = idx[i]; idx[i] = idx[j]; idx[j] = t; }
    return { choices: idx.map(function (k) { return arr[k]; }), ans: idx.indexOf(right), idx: idx };
  }
  function mc(R, opts, extra) {
    var sh = shuffle(R, opts.map(function (o) { return o[0]; }), 0), o = { type: 'mc', choices: sh.choices, ans: sh.ans, trap: [] };
    sh.idx.forEach(function (k, i) { if (opts[k][1]) o.trap.push({ choice: i, say: opts[k][1] }); });
    for (var key in extra) o[key] = extra[key];
    return o;
  }
  function uniq(opts) { var seen = {}; return opts.filter(function (o) { if (seen[o[0]]) return false; seen[o[0]] = 1; return true; }); }

  function css() {
    if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return;
    var s = document.createElement('style'); s.id = 'sk-' + ID;
    s.textContent = [
      '.rp-manip{margin:10px 0;max-width:660px;background:var(--paper,#FBF8EE);color:var(--paperink,#1B1A22);border-radius:12px;padding:8px 10px 10px}',
      '.rp-svg{width:100%;height:auto;display:block;touch-action:none}.rp-svg:focus{outline:3px solid #B88A1A;outline-offset:2px;border-radius:8px}',
      '.rp-ax{stroke:#1B1A22;stroke-width:2.5}.rp-tk{stroke:#1B1A22;stroke-width:1.2}',
      '.rp-tl{font:600 12px var(--mono,monospace);fill:#2A2638;paint-order:stroke;stroke:#FBF8EE;stroke-width:4px}',
      '.rp-up{fill:none;stroke:#1C7F45;stroke-width:2.6}.rp-dn{fill:none;stroke:#B3261E;stroke-width:2.6}',
      '.rp-upt{font:700 12px var(--ui,sans-serif);fill:#14632F;paint-order:stroke;stroke:#FBF8EE;stroke-width:4px}',
      '.rp-dnt{font:700 12px var(--ui,sans-serif);fill:#8A1C14;paint-order:stroke;stroke:#FBF8EE;stroke-width:4px}',
      '.rp-gl{font:700 13px var(--ui,sans-serif);fill:#1B1A22;paint-order:stroke;stroke:#FBF8EE;stroke-width:4px}',
      '.rp-start{fill:#1B1A22}.rp-end{fill:#FFC94A;stroke:#1B1A22;stroke-width:2}',
      '.rp-est{fill:#fff;stroke:#5B5670;stroke-width:2.2;stroke-dasharray:3 2}.rp-estt{font:700 12px var(--ui,sans-serif);fill:#4A4458;paint-order:stroke;stroke:#FBF8EE;stroke-width:4px}',
      '.rp-pl{font:700 13px var(--ui,sans-serif);fill:#1B1A22;paint-order:stroke;stroke:#FBF8EE;stroke-width:4px}',
      '.rp-read{font-size:15px;line-height:1.6;margin-top:4px;min-height:3.3em}',
      '.rp-btns{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.rp-btns .btn{background:#fff;color:#1B1A22;border-color:#B9B09A}',
      '.rp-btns .btn[aria-pressed=true]{background:#FFF4D6;border-color:#B88A1A}.rp-btns .btn:disabled{opacity:.45}',
      '.rp-tip{font-size:13px;color:#5A5468;margin-top:4px}'
    ].join('\n');
    document.head.appendChild(s);
  }

  /* ---------------- the manipulative: a number-line planner ----------------
     cfg: { start, moves: [{ v (change per hop), n (hops) }], k (hops placed; default all), ctl (buttons and arrow keys add
            and remove hops), est (an ≈ Estimate button), unit ('°', 'm', '$'), ticks (false: a plan with no scale, the
            start labelled and the end a ?), still / noRead (nothing to press, no readout) } */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', live = !!(cfg.ctl && !cfg.still), noRead = !!(cfg.noRead || cfg.still), locked = false;
    var moves = cfg.moves || [], total = moves.reduce(function (a, m) { return a + m.n; }, 0), unit = cfg.unit || '', ticks = cfg.ticks !== false;
    var st = { k: cfg.k != null ? Math.min(cfg.k, total) : total, est: false };
    var two = moves.length > 1, W = 640, AY = 110, R1 = AY + (two ? 70 : 44), H = R1 + (cfg.est ? 46 : 26), X0 = 30, X1 = 610;
    function sv(tag, at, t) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (t != null) e.textContent = t; return e; }
    function u(x) { return unit === '$' ? money(x) : nf(x) + (unit === '°' ? '°' : unit ? ' ' + unit : ''); }
    var hops = []; moves.forEach(function (m, g) { for (var i = 0; i < m.n; i++) hops.push({ v: m.v, g: g }); });
    function rnd(x) { var r = Math.round(Math.abs(x)) * Math.sign(x); return r === 0 ? Math.sign(x) : r; }
    var estEnd = Math.round(cfg.start || 0) + moves.reduce(function (a, m) { return a + m.n * rnd(m.v); }, 0);
    var svg = sv('svg', { 'class': 'rp-svg', viewBox: '0 0 ' + W + ' ' + H, role: live ? 'application' : 'img' });
    if (live) svg.setAttribute('tabindex', '0');
    var read = document.createElement('div'); read.className = 'rp-read'; read.setAttribute('aria-live', 'polite');
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var pos = [cfg.start || 0]; hops.forEach(function (h) { pos.push(r6(pos[pos.length - 1] + h.v)); });
      var all = pos.concat(cfg.est ? [estEnd] : []), lo = Math.min.apply(null, all), hi = Math.max.apply(null, all), span = Math.max(hi - lo, 1);
      var step = [0.25, 0.5, 1, 2, 5, 10, 20, 25, 50, 100].filter(function (s) { return span / s <= 12; })[0] || 100;
      lo = Math.floor((lo - span * 0.06) / step) * step; hi = Math.ceil((hi + span * 0.06) / step) * step;
      var X = function (x) { return X0 + (x - lo) / (hi - lo) * (X1 - X0); };
      svg.appendChild(sv('line', { 'class': 'rp-ax', x1: X0 - 12, y1: AY, x2: X1 + 12, y2: AY }));
      // the hops: arcs above the line, the size on each when there is room, and one label per group of hops
      var k = st.k, groups = {};
      for (var i = 0; i < k; i++) {
        // the second group of hops goes under the line, so a plan that doubles back stays readable
        var a = X(pos[i]), b = X(pos[i + 1]), w = Math.abs(b - a), lowr = hops[i].g % 2 === 1, sgn = lowr ? 1 : -1, hgt = Math.max(14, Math.min(lowr ? 28 : 46, w * 0.7)), up = hops[i].v > 0, mid = (a + b) / 2;
        svg.appendChild(sv('path', { 'class': up ? 'rp-up' : 'rp-dn', d: 'M' + a + ',' + (AY + sgn * 3) + ' Q' + mid + ',' + (AY + sgn * (3 + 2 * hgt)) + ' ' + b + ',' + (AY + sgn * 3) }));
        var dir = b > a ? 1 : -1;
        svg.appendChild(sv('path', { 'class': up ? 'rp-up' : 'rp-dn', d: 'M' + (b - dir * 8) + ',' + (AY + sgn * 11) + ' L' + b + ',' + (AY + sgn * 3) + ' L' + (b - dir * 1) + ',' + (AY + sgn * 14), style: 'stroke-width:2.2' }));
        if (w >= 38) svg.appendChild(sv('text', { 'class': up ? 'rp-upt' : 'rp-dnt', x: mid, y: lowr ? AY + 16 + hgt : AY - 6 - hgt, style: 'text-anchor:middle' }, (up ? '+' : '') + nf(hops[i].v)));
        var gg = groups[hops[i].g] || (groups[hops[i].g] = { a: a, b: b, n: 0, v: hops[i].v }); gg.b = b; gg.n++;
      }
      Object.keys(groups).forEach(function (g, j) {
        var G = groups[g], cx = Math.max(70, Math.min(W - 70, (G.a + G.b) / 2));
        svg.appendChild(sv('text', { 'class': 'rp-gl', x: cx, y: 18 + j * 17, style: 'text-anchor:middle' }, G.n + ' × ' + par(G.v) + (noRead ? '' : ' = ' + nf(G.n * G.v))));
      });
      if (ticks) {
        var every = (hi - lo) / step > 10 ? 2 : 1, c = 0;
        for (var t = lo; t <= hi + 1e-9; t += step, c++) { svg.appendChild(sv('line', { 'class': 'rp-tk', x1: X(t), y1: AY - 6, x2: X(t), y2: AY + 6 })); if (c % every === 0) svg.appendChild(sv('text', { 'class': 'rp-tl', x: X(t), y: AY + 22, style: 'text-anchor:middle' }, nf(t))); }
        if (lo < 0 && hi > 0) svg.appendChild(sv('line', { 'class': 'rp-tk', x1: X(0), y1: AY - 10, x2: X(0), y2: AY + 10, style: 'stroke-width:2.6' }));
      }
      // start, end and estimate markers, their labels in two rows under the line so they never overlap
      var sx = X(pos[0]), ex = X(pos[k]);
      svg.appendChild(sv('circle', { 'class': 'rp-start', cx: sx, cy: AY, r: 6 }));
      var sLab = 'start ' + u(pos[0]), eLab = noRead && !ticks ? 'end ?' : (k ? 'now ' + u(pos[k]) : '');
      if (noRead && k === total && !ticks) eLab = 'end ?';
      if (k) svg.appendChild(sv('circle', { 'class': 'rp-end', cx: ex, cy: AY, r: 7 }));
      var row2 = Math.abs(ex - sx) < (sLab.length + eLab.length) * 4.2 + 14;
      function lab(x, y, t, cls) { var wd = t.length * 7.4; svg.appendChild(sv('text', { 'class': cls || 'rp-pl', x: Math.max(wd / 2 + 2, Math.min(W - wd / 2 - 2, x)), y: y, style: 'text-anchor:middle' }, t)); }
      lab(sx, R1, sLab);
      if (k && eLab) lab(ex, row2 ? R1 + 18 : R1, eLab);
      if (cfg.est && st.est) { var qx = X(estEnd); svg.appendChild(sv('rect', { 'class': 'rp-est', x: qx - 6, y: AY - 6, width: 12, height: 12, transform: 'rotate(45 ' + qx + ' ' + AY + ')' })); lab(qx, R1 + 38, 'estimate ≈ ' + u(estEnd), 'rp-estt'); }
      svg.setAttribute('aria-label', 'Number line plan: start at ' + u(pos[0]) + '. ' + moves.map(function (m) { return m.n + ' hops of ' + nf(m.v); }).join(', then ') + '. ' + k + ' of ' + total + ' hops placed' + (noRead ? '.' : ', now at ' + u(pos[k]) + '.') + (live ? ' Right arrow adds a hop, left arrow removes one.' : ''));
      if (bAdd) { bAdd.disabled = locked || k >= total; bDel.disabled = locked || k <= 0; }
      if (bEst) bEst.setAttribute('aria-pressed', st.est ? 'true' : 'false');
      if (noRead) { read.innerHTML = ''; read.style.display = 'none'; return; }
      var expr = nf(pos[0]), done = 0, parts = [];
      moves.forEach(function (m) { var n = Math.max(0, Math.min(m.n, k - done)); done += m.n; if (n) parts.push(n + ' × ' + par(m.v)); });
      var h = k ? 'Start ' + u(pos[0]) + ', then ' + k + ' hop' + (k > 1 ? 's' : '') + ': ' + expr + ' + ' + parts.join(' + ') + ' = <b>' + u(pos[k]) + '</b>.' : 'Start at ' + u(pos[0]) + '. Add hops to plan the changes.';
      if (k < total) h += ' ' + (total - k) + ' more hop' + (total - k > 1 ? 's' : '') + ' in the plan.';
      if (cfg.est && st.est) h += '<br>≈ Estimate with friendly numbers: ' + nf(Math.round(cfg.start || 0)) + ' + ' + moves.map(function (m) { return m.n + ' × ' + par(rnd(m.v)); }).join(' + ') + ' = ' + u(estEnd) + '.';
      read.innerHTML = h;
    }
    function set(o) { if (locked) return; if ('k' in o) st.k = Math.max(0, Math.min(total, o.k)); if ('est' in o) st.est = !!o.est; draw(); }
    var btns = document.createElement('div'), bAdd = null, bDel = null, bEst = null; btns.className = 'rp-btns';
    function btn(t, f) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.textContent = t; b.onclick = function () { if (!locked) f(); }; btns.appendChild(b); return b; }
    if (live) {
      bAdd = btn('＋ Add a hop', function () { set({ k: st.k + 1 }); }); bDel = btn('− Remove a hop', function () { set({ k: st.k - 1 }); });
      btn('⏩ All hops', function () { set({ k: total }); });
      svg.addEventListener('keydown', function (e) { var d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (d && !locked) { e.preventDefault(); set({ k: st.k + d }); } });
      svg.addEventListener('pointerdown', function () { if (!locked) set({ k: st.k + 1 }); });
    }
    if (cfg.est && !cfg.still) { bEst = btn('≈ Estimate', function () { set({ est: !st.est }); }); bEst.setAttribute('aria-pressed', 'false'); }
    var node = document.createElement('div'); node.className = 'rp-manip'; node.appendChild(svg); node.appendChild(read);
    if (btns.children.length) node.appendChild(btns);
    if (live) { var tp = document.createElement('div'); tp.className = 'rp-tip'; tp.textContent = 'Tap the line or press ＋ to add a hop (or focus the line and use the arrow keys).'; node.appendChild(tp); }
    draw();
    return { node: node, get: function () { var p = cfg.start || 0; for (var i = 0; i < st.k; i++) p = r6(p + hops[i].v); return { k: st.k, total: total, end: p, est: st.est }; }, set: set,
      lock: function () { locked = true; [].forEach.call(btns.querySelectorAll('button'), function (b) { b.disabled = true; }); draw(); } };
  }

  /* ---------------- the contexts ---------------- */
  // each: how to say the start and the change, the label and unit of the answer
  var CTX = {
    temp: { unit: '°', s: function (x) { return nf(x) + '°'; }, ask: 'What is the temperature then?', lab: 'Temperature:', per: 'hour', what: 'the temperature',
      q: function (s, c, n, cs) { return 'At 6 a.m. the temperature is <b>' + nf(s) + '°</b>. It ' + (c < 0 ? 'drops' : 'rises') + ' <b>' + cs + '°</b> each hour for <b>' + n + ' hours</b>.'; } },
    dive: { unit: 'm', s: function (x) { return nf(x) + ' m'; }, ask: 'What is her elevation then?', lab: 'Elevation:', per: 'minute', what: 'her elevation',
      q: function (s, c, n, cs) { return 'A diver is at an elevation of <b>' + nf(s) + ' m</b> (below sea level is negative). She ' + (c < 0 ? 'swims down' : 'rises') + ' <b>' + cs + ' m</b> each minute for <b>' + n + ' minutes</b>.'; } },
    bank: { unit: '$', s: money, ask: 'What is the balance then?', lab: 'Balance: $', per: 'week', what: 'the balance',
      q: function (s, c, n, cs) { return 'Sam’s bank balance is <b>' + money(s) + '</b>. Each week he ' + (c < 0 ? 'pays a <b>' + cs + '</b> fee' : 'deposits <b>' + cs + '</b>') + ' for <b>' + n + ' weeks</b>.'; } }
  };
  function signStep(R, C, c, csTxt) {
    var neg = c < 0, wrd = C === CTX.temp ? (neg ? 'drops' : 'rises') : C === CTX.dive ? (neg ? 'swims down' : 'rises') : (neg ? 'pays a fee' : 'deposits');
    return mc(R, [[(neg ? 'Negative: ' : 'Positive: ') + (neg ? '−' : '+') + csTxt + ' each ' + C.per], [(neg ? 'Positive: +' : 'Negative: −') + csTxt + ' each ' + C.per, neg ? 'It ' + wrd + ', so ' + C.what + ' goes down: the change is negative.' : 'It ' + wrd + ', so ' + C.what + ' goes up: the change is positive.']],
      { kind: 'decide', key: 'rp-sign', q: 'Is the change each ' + C.per + ' positive or negative?', hint: 'Does ' + C.what + ' go up or down?', why: (neg ? 'Going down: a negative change, ' : 'Going up: a positive change, ') + (neg ? '−' : '+') + csTxt + ' each ' + C.per + '.' });
  }
  function ansOf(C, x) { return C.unit === '$' ? money(x) : C.s(x); }

  /* ---------------- the problems ---------------- */
  function gen(level, R) {
    if (level <= 2) {
      var key = R.pick(['temp', 'temp', 'dive', 'bank']), C = CTX[key], s, c, n, frac = false, k = 0;
      do {
        k++;
        if (level === 1) {
          n = R.i(2, 6);
          if (key === 'temp') { s = R.i(-5, 12); c = R.pick([-1, 1]) * R.i(2, 5); if (R.f() < 0.7) c = -Math.abs(c); }
          else if (key === 'dive') { s = -R.i(2, 20); c = R.pick([-1, 1]) * R.i(2, 6); }
          else { s = R.i(20, 80); c = R.pick([-1, -1, 1]) * R.i(5, 15); }
        } else {
          n = R.i(3, 8);
          if (key === 'temp') { s = R.i(-12, 24) / 2; c = R.pick([-1, -1, 1]) * R.pick([0.5, 1.5, 2.5, 0.75, 1.25, 1.75, 2.25, 3.5, 1.2, 0.8, 2.4]); }
          else if (key === 'dive') { s = -R.i(10, 60) / 2; c = R.pick([-1, 1]) * R.pick([1.5, 2.5, 0.75, 1.25, 1.75, 2.25, 3.5, 4.5]); }
          else { s = R.i(40, 240) / 4; c = R.pick([-1, -1, 1]) * R.pick([2.75, 4.5, 3.25, 6.5, 7.75, 5.25]); n = R.i(3, 6); }
          frac = key !== 'bank' && Math.abs(c * 4 - Math.round(c * 4)) < 1e-9 && !Number.isInteger(c) && R.f() < 0.5;
        }
      } while (k < 200 && (Math.abs(s + n * c) > 60 || r6(s + n * c) === 0 || r6(s - n * c) === r6(s + n * c) || r6((s + c) * n) === r6(s + n * c)));
      var ch = r6(n * c), fin = r6(s + ch), cs = key === 'bank' ? money(Math.abs(c)) : frac ? mixed(Math.abs(c)) : nf(Math.abs(c)), csD = key === 'bank' ? money(Math.abs(c)) : (frac ? mixed(Math.abs(c)) : nf(Math.abs(c))) + (C.unit === '°' ? '°' : ' ' + C.unit);
      var unitOpt = C.unit === '$' ? null : C.unit;
      var steps = [signStep(R, C, c, csD)];
      var rs = Math.round(s), rc = Math.round(Math.abs(c)) || 1, sg = Math.sign(c), est = rs + n * sg * rc;
      if (level === 2) {
        var eo = uniq([['About ' + ansOf(C, est)], ['About ' + ansOf(C, rs - n * sg * rc), 'That uses the wrong sign for the change: ' + C.what + ' goes ' + (c < 0 ? 'down' : 'up') + '.'], ['About ' + ansOf(C, (rs + sg * rc) * n), 'That adds before multiplying: the repeated change is ' + n + ' × ' + par(sg * rc) + ' first.'], ['About ' + ansOf(C, n * sg * rc), 'That is only the change: start from ' + ansOf(C, s) + '.']]).slice(0, 3);
        steps.push(mc(R, eo, { kind: 'decide', key: 'rp-est', q: 'Estimate first with friendly numbers. About where does it end?', hint: 'Round ' + nf(s) + ' to ' + nf(rs) + ' and ' + nf(Math.abs(c)) + ' to ' + rc + '. Then ' + nf(rs) + ' + ' + n + ' × ' + par(sg * rc) + '.',
          why: eq(nf(rs) + ' + ' + n + ' × ' + par(sg * rc) + ' = ' + nf(est)) + 'So the answer should be near ' + ansOf(C, est) + '.' }));
        if (frac) {
          var a = Math.abs(c), w = Math.floor(a), q4 = Math.round((a - w) * 4), g = gcd(q4, 4), bad = +(w + '.' + q4 / g + 4 / g);
          steps.push({ kind: 'do', type: 'num', lab: mixed(a) + ' =', q: 'Mix fractions and decimals carefully. Write ' + mixed(a) + ' as a decimal.', ans: [a], hint: 'Divide the top by the bottom: ' + (q4 / g) + ' ÷ ' + (4 / g) + '.',
            why: eq((q4 / g) + ' ÷ ' + (4 / g) + ' = ' + nf(a - w)) + eq(mixed(a) + ' = ' + nf(a)), trap: { v: [bad].filter(function (z) { return Math.abs(z - a) > 1e-9; }), say: 'A fraction’s digits are not its decimal: divide ' + (q4 / g) + ' ÷ ' + (4 / g) + '.' } });
        }
      }
      steps.push({ kind: 'do', type: 'num', lab: C.unit === '$' ? 'Total change: $' : 'Total change:', unit: unitOpt, q: 'The total change over ' + n + ' ' + C.per + 's: ' + n + ' × ' + par(c) + ' = ?', ans: [ch], show: C.unit === '$' ? money(ch) : null,
        hint: 'Multiply ' + n + ' by the change each ' + C.per + '. Keep its sign.', why: eq(n + ' × ' + par(c) + ' = ' + nf(ch)) + (ch < 0 ? 'A negative total: down ' + nf(-ch) + '.' : 'A positive total: up ' + nf(ch) + '.'),
        trap: { v: [-ch], say: 'Check the sign: ' + (c < 0 ? 'a drop each ' + C.per + ' makes the total negative.' : 'a rise each ' + C.per + ' makes the total positive.') } });
      steps.push(mc(R, [['Add it to the start: ' + nf(s) + ' + ' + par(ch)], ['Subtract it from the start: ' + nf(s) + ' − ' + par(ch), 'The sign is already in the change. Add the change to the start.'], ['Multiply the start by it: ' + par(s) + ' × ' + par(ch), 'The change moves you along the number line: add it.']],
        { kind: 'decide', key: 'rp-add', q: 'You have the total change. How do you get the final value?', hint: 'Start at ' + ansOf(C, s) + ' and move by the change.', why: 'Final = start + total change.' }));
      var tr = [{ v: [r6(s - ch)], say: 'That moves the wrong way: ' + (c < 0 ? 'a negative change takes you down.' : 'a positive change takes you up.') }, { v: [r6((s + c) * n)], say: 'Wrong order: multiply the change by ' + n + ' first, then add it to the start.' }, { v: [ch], say: 'That is just the change. Add it to the start, ' + ansOf(C, s) + '.' }, { v: [r6(s + c)], say: 'That is only one ' + C.per + ' of change. There are ' + n + '.' }];
      steps.push({ kind: 'do', type: 'num', final: 1, lab: C.lab, unit: unitOpt, q: 'The final value: ' + nf(s) + ' + ' + par(ch) + ' = ?', ownq: C.ask, ans: [fin], show: C.unit === '$' ? money(fin) : null,
        hint: 'Start at ' + nf(s) + ' on the number line and move ' + (ch < 0 ? 'left ' + nf(-ch) : 'right ' + nf(ch)) + '.',
        why: eq(nf(s) + ' + ' + par(ch) + ' = ' + nf(fin)) + 'So ' + C.what + ' is ' + ansOf(C, fin) + (level === 2 ? '. Close to the estimate, ' + ansOf(C, est) + ' ✓' : '.'), trap: tr });
      return {
        q: C.q(s, c, n, cs) + ' ' + C.ask,
        fig: { manip: { start: s, moves: [{ v: c, n: n }], unit: C.unit, ticks: false, noRead: true } },
        steps: steps,
        verify: function () {
          // in whole hundredths, hop by hop
          var S = Math.round(s * 100), Cc = Math.round(c * 100), p = S; for (var i = 0; i < n; i++) p += Cc;
          return p === Math.round(fin * 100) && Math.abs(S - s * 100) < 1e-6 && Math.abs(Cc - c * 100) < 1e-6 && (level === 1 || Math.abs(fin - est) <= n * 0.5 + 0.5 + 1e-9);
        }
      };
    }
    return R.f() < 0.6 ? twoPhase(R) : meanTemps(R);
  }

  // stretch: a rise then a drop (or the reverse), one of them a mixed number
  function twoPhase(R) {
    var key = R.pick(['temp', 'dive']), C = CTX[key], s, a, b, n1, n2, k = 0;
    do {
      k++;
      s = key === 'temp' ? R.i(-16, 16) / 2 : -R.i(10, 50) / 2;
      a = R.i(1, 2) + R.pick([0.25, 0.5, 0.75]); b = R.pick([1.25, 2.25, 1.5, 2.5, 0.75, 3.25, 1.8, 2.6, 1.2]);
      n1 = R.i(2, 4); n2 = R.i(2, 5);
    } while (k < 200 && (n1 === n2 || Math.abs(a - b) < 1e-9 || r6(s + n1 * a - n2 * b) === 0));
    var up1 = R.f() < 0.5, c1 = up1 ? a : -b, c2 = up1 ? -b : a, m1 = up1 ? n1 : n2, m2 = up1 ? n2 : n1;   // phase 1: c1 for m1 periods, then c2 for m2
    var ch1 = r6(m1 * c1), ch2 = r6(m2 * c2), fin = r6(s + ch1 + ch2);
    var aTxt = mixed(a), w = Math.floor(a), q4 = Math.round((a - w) * 4), g = gcd(q4, 4), bad = +(w + '.' + (q4 / g) + (4 / g));
    var unitW = C.unit === '°' ? '°' : ' m', per = C.per;
    function say(c) { return key === 'temp' ? (c > 0 ? 'rises ' : 'drops ') : (c > 0 ? 'rises ' : 'swims down '); }
    function cTxt(c) { return (Math.abs(c) === a ? aTxt : nf(Math.abs(c))) + unitW; }
    var start = key === 'temp' ? 'At midnight the temperature is <b>' + nf(s) + '°</b>.' : 'A diver is at <b>' + nf(s) + ' m</b> (below sea level is negative).';
    var q = start + ' It ' + say(c1) + '<b>' + cTxt(c1) + '</b> each ' + per + ' for <b>' + m1 + ' ' + per + 's</b>, then ' + say(c2) + '<b>' + cTxt(c2) + '</b> each ' + per + ' for <b>' + m2 + ' ' + per + 's</b>. ' + (key === 'temp' ? 'What is the temperature then?' : 'What is her elevation then?');
    var rs = Math.round(s), rr = function (x) { return (Math.round(Math.abs(x)) || 1) * Math.sign(x); }, est = rs + m1 * rr(c1) + m2 * rr(c2);
    var eo = uniq([['About ' + C.s(est)], ['About ' + C.s(rs + m1 * Math.abs(rr(c1)) + m2 * Math.abs(rr(c2))), 'That treats both changes as rises. One of them goes down.'], ['About ' + C.s(rs + (rr(c1) + rr(c2)) * (m1 + m2)), 'Each change lasts its own number of ' + per + 's: multiply each one separately.']]);
    if (eo.length < 3) eo.push(['About ' + C.s(est + 10), 'Round each number, then work through the plan.']);
    return {
      q: q,
      fig: { manip: { start: s, moves: [{ v: c1, n: m1 }, { v: c2, n: m2 }], unit: C.unit, ticks: false, noRead: true } },
      steps: [
        mc(R, [['Find each total change, then add both to the start'], ['Add the two changes, then multiply by all ' + (m1 + m2) + ' ' + per + 's', 'The changes last different numbers of ' + per + 's (' + m1 + ' and ' + m2 + '), so each needs its own multiplication.'], ['Multiply the start by the number of ' + per + 's', 'The start is where you begin: changes are added to it, not multiplied.']],
          { kind: 'decide', key: 'rp-plan', q: 'Plan it before you calculate. Which plan works?', hint: 'Draw it: a start, then one group of hops, then another.', why: 'Final = start + first total change + second total change.' }),
        { kind: 'do', type: 'num', lab: aTxt + ' =', q: 'Write ' + aTxt + ' as a decimal so it mixes with the other numbers.', ans: [a], hint: 'Divide the top by the bottom: ' + (q4 / g) + ' ÷ ' + (4 / g) + '.',
          why: eq((q4 / g) + ' ÷ ' + (4 / g) + ' = ' + nf(a - w)) + eq(aTxt + ' = ' + nf(a)), trap: { v: [bad].filter(function (z) { return Math.abs(z - a) > 1e-9; }), say: 'A fraction’s digits are not its decimal: divide ' + (q4 / g) + ' ÷ ' + (4 / g) + '.' } },
        { kind: 'do', type: 'num', lab: 'First change:', unit: C.unit, q: 'The first total change: ' + m1 + ' × ' + par(c1) + ' = ?', ans: [ch1], hint: (c1 < 0 ? 'It goes down, so the change is negative.' : 'It goes up, so the change is positive.') + ' Multiply by ' + m1 + '.',
          why: eq(m1 + ' × ' + par(c1) + ' = ' + nf(ch1)), trap: { v: [-ch1], say: 'Check the sign: ' + (c1 < 0 ? 'going down is negative.' : 'going up is positive.') } },
        { kind: 'do', type: 'num', lab: 'Second change:', unit: C.unit, q: 'The second total change: ' + m2 + ' × ' + par(c2) + ' = ?', ans: [ch2], hint: (c2 < 0 ? 'It goes down, so the change is negative.' : 'It goes up, so the change is positive.') + ' Multiply by ' + m2 + '.',
          why: eq(m2 + ' × ' + par(c2) + ' = ' + nf(ch2)), trap: { v: [-ch2], say: 'Check the sign: ' + (c2 < 0 ? 'going down is negative.' : 'going up is positive.') } },
        mc(R, eo.slice(0, 3), { kind: 'decide', key: 'rp-est3', q: 'Estimate with friendly numbers. About where should it end?', hint: 'Round: ' + nf(rs) + ' + ' + m1 + ' × ' + par(rr(c1)) + ' + ' + m2 + ' × ' + par(rr(c2)) + '.',
          why: eq(nf(rs) + ' + ' + m1 + ' × ' + par(rr(c1)) + ' + ' + m2 + ' × ' + par(rr(c2)) + ' = ' + nf(est)) + 'The answer should be near ' + C.s(est) + '.' }),
        { kind: 'do', type: 'num', final: 1, lab: C.lab, unit: C.unit, q: 'The final value: ' + nf(s) + ' + ' + par(ch1) + ' + ' + par(ch2) + ' = ?', ans: [fin],
          hint: 'Add the first change to the start, then add the second.', why: eq(nf(s) + ' + ' + par(ch1) + ' = ' + nf(s + ch1)) + eq(nf(r6(s + ch1)) + ' + ' + par(ch2) + ' = ' + nf(fin)) + 'Close to the estimate, ' + C.s(est) + ' ✓',
          trap: [{ v: [r6(s - ch1 - ch2), r6(s + Math.abs(ch1) + Math.abs(ch2)), r6(s - Math.abs(ch1) - Math.abs(ch2))].filter(function (z) { return z !== fin; }), say: 'Check the signs: one change goes up and one goes down.' }, { v: [r6(s + (c1 + c2) * (m1 + m2))], say: 'Each change has its own number of ' + per + 's: multiply them separately.' }, { v: [r6(ch1 + ch2)], say: 'That is only the total change. Add the start.' }] }
      ],
      verify: function () {
        // hop by hop in whole hundredths
        var p = Math.round(s * 100), i; for (i = 0; i < m1; i++) p += Math.round(c1 * 100); for (i = 0; i < m2; i++) p += Math.round(c2 * 100);
        return p === Math.round(fin * 100) && Math.abs(fin - est) <= (m1 + m2) * 0.5 + 0.5 + 1e-9 && eo.length >= 3 && n1 !== n2;
      }
    };
  }

  // stretch: the mean of four temperatures, one written as a mixed number
  function meanTemps(R) {
    var vals, sum, k = 0, fi;
    do {
      k++;
      var v1 = -R.i(1, 32) / 4, v2 = R.i(1, 32) / 4, v3 = R.pick([-1, 1]) * R.i(1, 32) / 4, T = R.i(-10, 10);
      var v4 = r6(T - v1 - v2 - v3); vals = [v1, v2, v3, v4]; sum = T;
      fi = R.i(0, 3);
    } while (k < 300 && (Math.abs(vals[3]) > 9 || vals.some(function (x) { return x === 0; }) || Number.isInteger(vals[fi]) || T === 0 || new Set(vals).size < 4));
    var mean = r6(sum / 4), txt = vals.map(function (x, i) { return i === fi ? mixed(x) + '°' : nf(x) + '°'; });
    var fv = vals[fi], af = Math.abs(fv), w = Math.floor(af), q4 = Math.round((af - w) * 4), g = gcd(q4, 4);
    var absSum = r6(vals.reduce(function (s, x) { return s + Math.abs(x); }, 0));
    return {
      q: 'The low temperatures on four winter days were ' + txt.slice(0, 3).join(', ') + ' and ' + txt[3] + '. What was the mean (average) low temperature?',
      steps: [
        mc(R, [['Add all four temperatures, then divide by 4'], ['Add all four without their signs, then divide by 4', 'The signs matter: a temperature below zero pulls the mean down.'], ['Add the highest and the lowest, then divide by 2', 'That is the midpoint of the range, not the mean. Use all four values.']],
          { kind: 'decide', key: 'rp-mean', q: 'How do you find the mean of the four temperatures?', hint: 'Mean = total ÷ how many.', why: 'Mean = (sum of the values) ÷ (number of values).' }),
        { kind: 'do', type: 'num', lab: mixed(fv) + ' =', q: 'Write ' + mixed(fv) + ' as a decimal first.', ans: [fv], hint: 'Divide the top by the bottom: ' + (q4 / g) + ' ÷ ' + (4 / g) + '. Keep the sign.',
          why: eq((q4 / g) + ' ÷ ' + (4 / g) + ' = ' + nf(af - w)) + eq(mixed(fv) + ' = ' + nf(fv)), trap: { v: [-fv], say: 'Keep the sign: ' + mixed(fv) + ' is ' + (fv < 0 ? 'below zero.' : 'above zero.') } },
        { kind: 'do', type: 'num', lab: 'Sum:', unit: '°', q: 'Add all four: ' + vals.map(par).join(' + ') + ' = ?', ans: [sum], hint: 'Add the positives, add the negatives, then combine.',
          why: eq(vals.map(par).join(' + ') + ' = ' + nf(sum)), trap: { v: [absSum, -sum].filter(function (z) { return z !== sum; }), say: 'Keep each sign: below-zero temperatures are negative.' } },
        mc(R, [[sum < 0 ? 'Negative, because the sum is negative' : 'Positive, because the sum is positive'], [sum < 0 ? 'Positive: a mean is always positive' : 'Negative: most of the days were cold', sum < 0 ? 'A negative ÷ a positive is negative.' : 'The sign of the mean is the sign of the sum ÷ 4.']],
          { kind: 'decide', key: 'rp-msign', q: 'You will divide ' + nf(sum) + ' by 4. What sign will the mean have?', hint: 'Dividing by a positive number keeps the sign.', why: (sum < 0 ? 'Negative ÷ positive = negative.' : 'Positive ÷ positive = positive.') }),
        { kind: 'do', type: 'num', final: 1, lab: 'Mean:', unit: '°', q: 'The mean: ' + nf(sum) + ' ÷ 4 = ?', ans: [mean], hint: 'Divide the sum by 4.', why: eq(par(sum) + ' ÷ 4 = ' + nf(mean)) + 'The mean low was ' + nf(mean) + '°.',
          trap: [{ v: [r6(absSum / 4)].filter(function (z) { return z !== mean; }), say: 'Keep each temperature’s sign when you add.' }, { v: [sum], say: 'That is the sum. Divide by 4.' }, { v: [-mean], say: 'Check the sign: it is the sign of the sum.' }] }
      ],
      verify: function () { var c = 0; vals.forEach(function (x) { c += Math.round(x * 100); }); return c === Math.round(sum * 100) && Math.round(mean * 400) === Math.round(sum * 100) && Math.abs(vals[3]) <= 9 && !Number.isInteger(vals[fi]); }
    };
  }

  function wrapWhys(g) { return function (level, R) { var p = g(level, R); if (p && p.steps) p.steps.forEach(function (s) { if (s.why) s.why = '<div>' + s.why + '</div>'; }); return p; }; }

  SK[ID] = {
    id: ID, area: 'NS', name: 'Multi-step rational number problems', full: 'Multi-step problems with rational numbers',
    manip: manip, gen: wrapWhys(gen),
    hook: {
      q: 'At 6 a.m. it is <b>2°C</b>. The temperature drops <b>1.5°</b> every hour. Is it below zero at 9 a.m.?',
      choices: ['Yes, below zero', 'No, still above zero', 'Exactly zero'], ans: 0,
      after: 'Three hours of −1.5° is 3 × (−1.5) = −4.5°, and 2 + (−4.5) = −2.5°: below zero. Each hour is a hop of −1.5 on the number line. Today: planning problems with several steps and positive and negative fractions and decimals.'
    },
    notes: [
      { text: 'Dropping, going down, paying or losing is a <b>negative</b> change. The temperature drops 3°. What is the change?',
        blank: { type: 'choose', choices: ['−3°', '+3°'], ans: 0, no: 'A drop makes the temperature go down: negative.' },
        keep: 'Going down, dropping, paying, losing: a <b>negative</b> change. Going up, rising, earning: positive.' },
      { text: 'It is 6° and the temperature drops 2.5° each hour. Add hops until 4 hours have passed.',
        manip: { start: 6, moves: [{ v: -2.5, n: 4 }], k: 0, ctl: true, unit: '°' },
        blank: { type: 'manip', check: function (s) { return s.k === 4; }, ans: '4 hops', fill: function (m) { m.set({ k: 4 }); }, no: 'One hop for each hour: press ＋ until there are 4 red hops.' },
        keep: 'A repeated change: 4 hours of −2.5° is 4 × (−2.5) = −10°.' },
      { text: 'The final temperature is the start plus the total change.',
        blank: { type: 'type', text: '6 + 4 × (−2.5) = {{0}}', ans: [-4], no: 'Multiply first: 4 × (−2.5) = −10. Then 6 + (−10).' },
        keep: 'Final = start + total change: 6 + 4 × (−2.5) = {{0}}°.' },
      { text: 'Estimate first, with friendly numbers. Press ≈ Estimate: −2.9 rounds to −3.',
        manip: { start: 6, moves: [{ v: -2.9, n: 4 }], k: 4, est: true, unit: '°' },
        blank: { type: 'type', text: '6 + 4 × (−3) = {{0}}', ans: [-6], no: '4 × (−3) = −12, and 6 + (−12) = −6.' },
        keep: 'Estimate first: 6 + 4 × (−2.9) is about 6 + 4 × (−3) = {{0}}. The exact answer, −5.6, is close ✓' },
      { text: 'Spot the mistake: a diver at −8 m rises 1.5 m each minute for 4 minutes. Jo says she ends at −14 m.',
        blank: { type: 'choose', choices: ['Jo used −1.5. Rising is +1.5, so −8 + 6 = −2 m', 'Nothing: Jo is right', 'It should be −6 m'], ans: 0, no: 'Rising is a positive change: 4 × 1.5 = 6 up from −8.' },
        keep: 'Trap: ignoring the sign. Rising from −8 m: −8 + 4 × 1.5 = −2 m.' },
      { text: 'True or false: 6 + 4 × (−2.5) = 10 × (−2.5) = −25.',
        blank: { type: 'choose', choices: ['True', 'False: multiply first, then add, so 6 + (−10) = −4'], ans: 1, no: 'The 4 belongs with the hourly change: 4 hours of −2.5. Multiply before adding.' },
        keep: 'Trap: the wrong order. Find the repeated change (multiply) first, then add it to the start.' },
      { text: 'To mix fractions with decimals, change the fraction to a decimal: divide the top by the bottom.',
        blank: { type: 'type', text: '1' + fr(3, 4) + ' = {{0}}', ans: [1.75], no: '3 ÷ 4 = 0.75, so 1 and 3/4 is 1.75.' },
        keep: 'Convert carefully: 1' + fr(3, 4) + ' = 1 + 3 ÷ 4 = {{0}}. Trap: 1' + fr(3, 4) + ' is not 1.34.' },
      { text: 'Two-part plan: it is −3.5°, it rises 1.75° an hour for 2 hours, then drops 2.25° an hour for 3 hours. Add all the hops.',
        manip: { start: -3.5, moves: [{ v: 1.75, n: 2 }, { v: -2.25, n: 3 }], k: 0, ctl: true, est: true, unit: '°' },
        blank: { type: 'manip', check: function (s) { return s.k === s.total; }, ans: 'all 5 hops', fill: function (m) { m.set({ k: 5 }); }, no: '2 green hops up, then 3 red hops down: 5 hops in all.' },
        keep: 'Two steps: 2 × 1.75 = 3.5 up, then 3 × (−2.25) = −6.75 down. −3.5 + 3.5 + (−6.75) = −6.75°.' }
    ],
    example: {
      q: 'A submarine is at <b>−45.5 m</b>. It dives <b>12.25 m</b> each minute for <b>3 minutes</b>, then rises <b>20 m</b>. Where is it then?',
      fig: { manip: { start: -45.5, moves: [{ v: -12.25, n: 3 }, { v: 20, n: 1 }], unit: 'm', ticks: false, noRead: true } },
      steps: [
        { type: 'mc', raw: true, q: 'The dive is a change of …', choices: ['−12.25 m each minute', '+12.25 m each minute'], ans: 0 },
        { type: 'mc', raw: true, q: 'Estimate: about where does it end?', choices: ['About −62 m', 'About +10 m', 'About −82 m'], ans: 0 },
        { type: 'num', lab: 'Dive:', unit: 'm', q: 'The dive: 3 × (−12.25) = ?', ans: [-36.75] },
        { type: 'num', lab: 'After the dive:', unit: 'm', q: '−45.5 + (−36.75) = ?', ans: [-82.25] },
        { type: 'num', lab: 'Final:', unit: 'm', q: 'Then it rises 20 m: −82.25 + 20 = ?', ans: [-62.25] }
      ],
      whys: ['Diving goes down: a negative change.', eq('−46 + 3 × (−12) + 20 = −62') + 'Round, then follow the plan.', eq('3 × (−12.25) = −36.75') + 'Positive × negative = negative.',
        eq('−45.5 + (−36.75) = −82.25') + 'Two negatives: go further down.', eq('−82.25 + 20 = −62.25') + 'Close to the estimate, −62 ✓']
    },
    summaryTitle: 'Multi-step problems with rational numbers'
  };
})();
