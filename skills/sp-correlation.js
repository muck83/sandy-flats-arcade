/* Skill: Correlation and causation (sp-correlation).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a scatter plot whose strength slider sets
   the correlation coefficient r (the points tighten onto a line or spread into a cloud), paired scenarios with a "hidden
   third variable" switch, and side-by-side plots to match; guided practice in decide / do steps, then On your own.
   Problems never show the slider or readout. Problems are generated fresh each time; every answer is computed and then
   checked a second, independent way (r is recomputed from the plotted points) before it is used. */
(function () {
  'use strict';
  var ID = 'sp-correlation';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {};
  var RV = '<i class="mv">r</i>';

  var CSS = [
    '.cor-manip{margin:10px 0;max-width:600px}',
    '.cor-svg{width:100%;height:auto;display:block;background:var(--paper,#FBF7EC);border-radius:12px;-webkit-user-select:none;user-select:none}',
    '.cor-gl{stroke:#E2DBC6;stroke-width:1}',
    '.cor-ax{stroke:#1B1A22;stroke-width:2}',
    '.cor-at{font:700 13px var(--ui,system-ui,sans-serif);fill:#1B1A22;text-anchor:middle}',
    '.cor-title{font:800 14px var(--ui,system-ui,sans-serif);fill:#1B1A22}',
    '.cor-pt{stroke:#0E2F5A;stroke-width:1.1}',
    '.cor-leg{font:600 12px var(--ui,system-ui,sans-serif);fill:#1B1A22}',
    '.cor-read{font-size:15px;margin-top:6px;min-height:2.6em;line-height:1.6;color:var(--ink)}',
    '.cor-read b.s{color:#1A6440}.cor-read b.w{color:#8A4200}.cor-read b.n{color:#A12F24}',
    '.cor-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:8px;font:600 15px var(--ui,system-ui,sans-serif);color:var(--ink)}',
    '.cor-ctl input[type=range]{flex:1;min-width:180px;accent-color:#6B47C7}',
    '.cor-ctl .cor-rv{min-width:6.5em;font-family:var(--mono,monospace)}',
    '.cor-btns{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}',
    '.cor-btns .btn[aria-pressed=true]{background:#FFF4D6;border-color:#E0A91F;color:#1F1B2D}',
    '.cor-note{font-size:14px;margin-top:6px;padding:6px 10px;border-left:4px solid #B0362A;background:#FBF1EF;color:#4A1A14;border-radius:6px}'
  ].join('\n');
  function css() { if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return; var s = document.createElement('style'); s.id = 'sk-' + ID; s.textContent = CSS; document.head.appendChild(s); }

  /* ---------------- statistics ---------------- */
  function corr(p) {
    var n = p.length, mx = 0, my = 0; p.forEach(function (q) { mx += q[0]; my += q[1]; }); mx /= n; my /= n;
    var sxy = 0, sxx = 0, syy = 0; p.forEach(function (q) { sxy += (q[0] - mx) * (q[1] - my); sxx += (q[0] - mx) * (q[0] - mx); syy += (q[1] - my) * (q[1] - my); });
    return sxx && syy ? sxy / Math.sqrt(sxx * syy) : 0;
  }
  // points on a 0 to 12 grid whose correlation is r: x spread across the grid, y = r·x + √(1 − r²)·noise, with the noise
  // made exactly uncorrelated with x (the same seed gives the same cloud, so the slider only changes how tight it is)
  function cloud(r, seed, n) {
    var a = (seed >>> 0) || 1; function f() { a = (a * 16807) % 2147483647; return a / 2147483647; }
    n = n || 16; var xs = [], z = [], i;
    for (i = 0; i < n; i++) { xs.push(1 + (10 * i) / (n - 1) + (f() - 0.5) * 0.5); z.push((f() + f() + f() - 1.5) * 2); }
    function stdz(v) { var m = v.reduce(function (s, x) { return s + x; }, 0) / v.length, sd = Math.sqrt(v.reduce(function (s, x) { return s + (x - m) * (x - m); }, 0) / v.length); return v.map(function (x) { return (x - m) / sd; }); }
    var X = stdz(xs), Z = stdz(z), dot = X.reduce(function (s, x, k) { return s + x * Z[k]; }, 0) / n; Z = stdz(Z.map(function (v, k) { return v - dot * X[k]; }));
    return X.map(function (x, k) { var y = r * x + Math.sqrt(Math.max(0, 1 - r * r)) * Z[k]; return [xs[k], 6 + 2.1 * y]; });
  }
  function strength(r) { var a = Math.abs(r); return a >= 0.7 ? 'strong' : a >= 0.4 ? 'moderate' : a >= 0.15 ? 'weak' : 'almost no'; }
  function rTxt(r) { return (r < 0 ? '−' : '') + String(+Math.abs(r).toFixed(2)); }

  /* ---------------- the manipulative ----------------
     cfg: { r, seed, n, slider (a strength slider), xl, yl (axis titles), third: { name, lo, hi, note } (the hidden
            variable, coloured cool → hot), thirdBtn, thirdOn, rLabel (print r in the title), title,
            panels: [{ r, seed, title }] (side-by-side plots to match), still, noRead } */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', still = !!cfg.still, noRead = !!cfg.noRead || still, locked = false;
    var st = { r: cfg.r != null ? cfg.r : 0.5, third: !!cfg.thirdOn && !noRead && !!cfg.third };
    function sv(tag, at, txt) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; return e; }
    var multi = !!cfg.panels, W = multi ? 600 : 560, H = multi ? 230 : 380;
    var svg = sv('svg', { 'class': 'cor-svg', viewBox: '0 0 ' + W + ' ' + H, role: 'img' });
    var read = document.createElement('div'); read.className = 'cor-read'; read.setAttribute('aria-live', 'polite');
    function plot(x0, y0, w, h, pts, colour) {
      for (var g = 0; g <= 12; g += 2) { svg.appendChild(sv('line', { 'class': 'cor-gl', x1: x0 + g * w / 12, y1: y0, x2: x0 + g * w / 12, y2: y0 + h })); svg.appendChild(sv('line', { 'class': 'cor-gl', x1: x0, y1: y0 + g * h / 12, x2: x0 + w, y2: y0 + g * h / 12 })); }
      svg.appendChild(sv('line', { 'class': 'cor-ax', x1: x0, y1: y0 + h, x2: x0 + w, y2: y0 + h })); svg.appendChild(sv('line', { 'class': 'cor-ax', x1: x0, y1: y0, x2: x0, y2: y0 + h }));
      var rank = pts.map(function (q, i) { return i; }).sort(function (a, b) { return pts[a][0] - pts[b][0]; });
      pts.forEach(function (q, i) {
        var y = Math.max(0.3, Math.min(11.7, q[1])), t = rank.indexOf(i) / (pts.length - 1);
        var fill = colour ? 'rgb(' + Math.round(40 + 175 * t) + ',' + Math.round(95 - 40 * t) + ',' + Math.round(200 - 160 * t) + ')' : '#1F5FA8';
        svg.appendChild(sv('circle', { 'class': 'cor-pt', cx: x0 + q[0] * w / 12, cy: y0 + h - y * h / 12, r: multi ? 4.5 : 6.5, fill: fill }));
      });
    }
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      if (multi) {
        var pw = 168, gapx = (W - 3 * pw) / 4;
        cfg.panels.forEach(function (P, k) { var x0 = gapx + k * (pw + gapx); svg.appendChild(sv('text', { 'class': 'cor-title', x: x0 + pw / 2, y: 22, 'text-anchor': 'middle' }, P.title)); plot(x0, 34, pw, 168, cloud(P.r, P.seed, cfg.n)); });
        svg.setAttribute('aria-label', 'Three scatter plots: ' + cfg.panels.map(function (P) { var r = P.r; return P.title + ', points ' + (Math.abs(r) < 0.15 ? 'scattered with no trend' : (Math.abs(r) >= 0.7 ? 'tightly ' : 'loosely ') + (r > 0 ? 'rising' : 'falling')); }).join('; ') + '.');
        read.style.display = 'none'; return;
      }
      var top = cfg.title || cfg.rLabel ? 30 : 12, x0 = 56, w = W - x0 - 20, h = H - top - 46, pts = cloud(st.r, cfg.seed || 7, cfg.n);
      if (cfg.title || cfg.rLabel) svg.appendChild(sv('text', { 'class': 'cor-title', x: 12, y: 20 }, (cfg.title || '') + (cfg.rLabel ? (cfg.title ? '   ' : '') + 'r = ' + rTxt(st.r) : '')));
      plot(x0, top, w, h, pts, st.third);
      svg.appendChild(sv('text', { 'class': 'cor-at', x: x0 + w / 2, y: H - 14 }, cfg.xl || 'x'));
      svg.appendChild(sv('text', { 'class': 'cor-at', x: 0, y: 0, transform: 'translate(22 ' + (top + h / 2) + ') rotate(-90)' }, cfg.yl || 'y'));
      if (st.third) {
        var lx = x0 + 12, ly = top + 10, gid = 'corg' + Math.floor(Math.random() * 1e9), defs = sv('defs', {}), lg = sv('linearGradient', { id: gid });
        lg.appendChild(sv('stop', { offset: '0', 'stop-color': 'rgb(40,95,200)' })); lg.appendChild(sv('stop', { offset: '1', 'stop-color': 'rgb(215,55,40)' })); defs.appendChild(lg); svg.appendChild(defs);
        svg.appendChild(sv('rect', { x: lx - 6, y: ly - 4, width: 250, height: 26, rx: 6, fill: '#FBF8EE', stroke: '#C9C2AE' }));
        svg.appendChild(sv('rect', { x: lx, y: ly + 3, width: 60, height: 12, fill: 'url(#' + gid + ')' }));
        svg.appendChild(sv('text', { 'class': 'cor-leg', x: lx + 68, y: ly + 14 }, 'colour = ' + cfg.third.name + ': ' + cfg.third.lo + ' → ' + cfg.third.hi));
      }
      svg.setAttribute('aria-label', 'Scatter plot of ' + (cfg.yl || 'y') + ' against ' + (cfg.xl || 'x') + (cfg.rLabel ? ', r = ' + rTxt(st.r) : '') + ': the points are ' + (Math.abs(st.r) < 0.15 ? 'scattered with no trend' : (Math.abs(st.r) >= 0.7 ? 'tightly ' : 'loosely ') + (st.r > 0 ? 'rising' : 'falling')) + '.');
      if (noRead) { read.style.display = 'none'; return; }
      var s = strength(st.r), cls = s === 'strong' ? 's' : s === 'almost no' ? 'n' : 'w';
      read.innerHTML = RV + ' = <b>' + rTxt(st.r) + '</b>: <b class="' + cls + '">' + s + (s === 'almost no' ? ' linear correlation' : ' ' + (st.r > 0 ? 'positive' : 'negative') + ' correlation') + '</b>. ' +
        (Math.abs(st.r) >= 0.95 ? 'The points almost sit on a line.' : Math.abs(st.r) >= 0.7 ? 'The points hug a line.' : Math.abs(st.r) >= 0.15 ? 'The points loosely follow a line.' : 'The points form a cloud.');
      if (note) note.style.display = st.third ? '' : 'none';
    }
    var node = document.createElement('div'); node.className = 'cor-manip'; node.appendChild(svg); node.appendChild(read);
    var slider = null, rv = null, tb = null, note = null;
    if (cfg.slider && !still) {
      var ctl = document.createElement('label'); ctl.className = 'cor-ctl';
      var lab = document.createElement('span'); lab.textContent = 'Strength: −1'; slider = document.createElement('input'); slider.type = 'range'; slider.min = '-1'; slider.max = '1'; slider.step = '0.1'; slider.value = String(st.r); slider.setAttribute('aria-label', 'Correlation coefficient r, from −1 to 1');
      var end = document.createElement('span'); end.textContent = '1'; rv = document.createElement('span'); rv.className = 'cor-rv';
      slider.addEventListener('input', function () { if (locked) return; set({ r: +slider.value }); });
      ctl.appendChild(lab); ctl.appendChild(slider); ctl.appendChild(end); ctl.appendChild(rv); node.appendChild(ctl);
    }
    if (cfg.third && !noRead) {
      if (cfg.thirdBtn) { var bw = document.createElement('div'); bw.className = 'cor-btns'; tb = document.createElement('button'); tb.type = 'button'; tb.className = 'btn small'; tb.onclick = function () { if (!locked) set({ third: !st.third }); }; bw.appendChild(tb); node.appendChild(bw); }
      note = document.createElement('div'); note.className = 'cor-note'; note.innerHTML = cfg.third.note; node.appendChild(note);
    }
    function set(o) {
      if (locked) return; if (o.r != null) st.r = Math.round(Math.max(-1, Math.min(1, o.r)) * 10) / 10; if (o.third != null) st.third = !!o.third && !!cfg.third;
      if (slider) { slider.value = String(st.r); rv.innerHTML = RV + ' = ' + rTxt(st.r); slider.setAttribute('aria-valuetext', 'r = ' + rTxt(st.r) + ', ' + strength(st.r)); }
      if (tb) { tb.textContent = st.third ? '🔍 Hide the hidden variable' : '🔍 Show the hidden variable'; tb.setAttribute('aria-pressed', st.third ? 'true' : 'false'); }
      draw();
    }
    set({});
    return { node: node, get: function () { return { r: st.r, third: st.third }; }, set: set, lock: function () { locked = true; if (slider) slider.disabled = true; if (tb) tb.disabled = true; } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): r is given with its plot: the direction and the strength of the correlation.
     level 2 (Developed): match three values of r to three plots; then, does a strong r show causation?
     level 3 (Deep, stretch): a strong correlation between two things: name the lurking variable and explain it. */
  var SCEN = [
    { fam: 'temp', xl: 'Ice cream sales', yl: 'Drownings', r: 0.8, lurk: 'Temperature (hot weather)', how: 'Hot weather makes people buy ice cream and also go swimming, so both rise together' },
    { fam: 'fire', xl: 'Firefighters at a fire', yl: 'Fire damage', r: 0.85, lurk: 'The size of the fire', how: 'Bigger fires bring more firefighters and also cause more damage' },
    { fam: 'age', xl: 'Shoe size of children', yl: 'Reading score', r: 0.75, lurk: 'The children\'s age', how: 'Older children have bigger feet and also read better' },
    { fam: 'rain', xl: 'Umbrellas sold', yl: 'Car accidents', r: 0.75, lurk: 'Rainy weather', how: 'Rainy days bring umbrella sales and also slippery roads' },
    { fam: 'temp', xl: 'Hot chocolate sales', yl: 'Flu cases', r: 0.8, lurk: 'Cold winter weather', how: 'Cold months bring more hot chocolate and also more flu' },
    { fam: 'temp', xl: 'Heating bills', yl: 'Ice cream sales', r: -0.8, lurk: 'Temperature (cold weather)', how: 'Cold weather raises heating bills and also lowers ice cream sales' },
    { fam: 'wealth', xl: 'Number of TVs in a home', yl: 'Life expectancy in a country', r: 0.75, lurk: 'How wealthy the country is', how: 'Wealthier countries have more TVs and also better health care' }
  ];
  function nm(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
  function shuffle(a, R) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = R.i(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function plotted(r, seed, n) { return cloud(r, seed, n).map(function (q) { return [q[0], Math.max(0.3, Math.min(11.7, q[1]))]; }); }
  var DIRS = ['Positive', 'Negative'], STR = ['Strong', 'Moderate', 'Weak'];
  function strIdx(r) { var a = Math.abs(r); return a >= 0.7 ? 0 : a >= 0.4 ? 1 : 2; }
  function causeSteps(sc, final) {
    var C = ['No: correlation alone does not show that one causes the other', 'Yes: ' + RV + ' = ' + rTxt(sc.r) + ' is strong, so it proves causation', 'Yes: whenever two things are correlated, the first causes the second'];
    return [
      { kind: 'decide', key: 'cause', type: 'mc', q: 'What does a strong correlation tell you?', choices: ['The two variables tend to change together', 'One variable causes the other to change', 'The data have no outliers'], ans: 0,
        hint: 'Correlation measures how two things move together.', why: 'A strong ' + RV + ' means the variables move together. It says nothing about why.', trap: { choice: 1, say: 'Moving together is not the same as causing. Something else could drive both.' }, raw: true },
      { kind: 'do', type: 'mc', final: final, raw: true, q: nm(sc.xl).charAt(0).toUpperCase() + nm(sc.xl).slice(1) + ' and ' + nm(sc.yl) + ' have ' + RV + ' = ' + rTxt(sc.r) + '. Does this show that changes in ' + nm(sc.xl) + ' cause the changes in ' + nm(sc.yl) + '?', choices: C, ans: 0,
        hint: 'Could something else be making both change?', why: 'No. ' + sc.how + '. Correlation does not prove causation.', trap: [{ choice: 1, say: 'Even a very strong correlation does not prove causation.' }, { choice: 2, say: 'Correlation never shows which (if either) causes the other.' }] }
    ];
  }
  function gen(level, R) {
    if (level === 1) {
      var rr = R.pick([0.95, 0.9, 0.85, 0.8, 0.6, 0.5, 0.25, 0.2]) * (R.f() < 0.5 ? -1 : 1), seed = R.i(1, 999999), di = rr > 0 ? 0 : 1, si = strIdx(rr), pts = plotted(rr, seed);
      return {
        q: 'A scatter plot has ' + RV + ' = ' + rTxt(rr) + '. Describe the direction and the strength of the correlation.',
        fig: { manip: { r: rr, seed: seed, xl: 'x', yl: 'y', noRead: true } },
        steps: [
          { kind: 'decide', key: 'sign', type: 'mc', raw: true, q: 'Which part of ' + RV + ' tells you the direction?', choices: ['Its sign (+ or −)', 'How close it is to 1 or −1', 'Whether it is bigger than 1'], ans: 0, hint: 'Direction is up or down.', why: 'Positive ' + RV + ': the points rise. Negative ' + RV + ': the points fall.' },
          { kind: 'do', type: 'mc', final: 1, q: 'Direction:', ownq: 'What is the direction of the correlation?', choices: DIRS, ans: di, hint: 'Is ' + rTxt(rr) + ' positive or negative?', why: rTxt(rr) + ' is ' + (di ? 'negative: the points fall from left to right.' : 'positive: the points rise from left to right.') },
          { kind: 'decide', key: 'size', type: 'mc', raw: true, q: 'Which part of ' + RV + ' tells you the strength?', choices: ['How close it is to 1 or −1 (ignore the sign)', 'Its sign: negative means weak', 'How steep the points are'], ans: 0, hint: 'The sign is already used for direction.',
            why: 'The closer ' + RV + ' is to 1 or −1, the tighter the points hug a line.', trap: [{ choice: 1, say: 'The sign gives direction only. −0.9 is as strong as 0.9.' }, { choice: 2, say: RV + ' is not the slope: it measures how tightly the points hug a line.' }] },
          { kind: 'do', type: 'mc', final: 1, q: 'Strength:', ownq: 'What is the strength of the correlation?', choices: STR, ans: si, hint: 'About ±0.7 to ±1 is strong; about ±0.4 to ±0.7 is moderate; closer to 0 is weak.',
            why: 'The size of ' + RV + ' is ' + String(Math.abs(rr)) + ', so the correlation is ' + STR[si].toLowerCase() + '.', trap: rr < 0 && si === 0 ? { choice: 2, say: 'A negative sign does not mean weak. ' + rTxt(rr) + ' is close to −1, so it is strong.' } : null }
        ],
        verify: function () { var c = corr(pts); return Math.abs(c - rr) < 0.06 && (c > 0 ? 0 : 1) === di && strIdx(c) === si; }
      };
    }
    if (level === 2) {
      var TR = [[-0.9, 0.1, 0.7], [0.9, -0.5, 0.1], [-0.7, 0.95, -0.1], [0.8, -0.9, 0.2], [0.6, -0.95, 0], [-0.6, 0.9, 0.1], [-0.9, 0.5, -0.1]], tr = R.pick(TR);
      var order = shuffle([0, 1, 2], R), seeds = [R.i(1, 999999), R.i(1, 999999), R.i(1, 999999)], L = ['Plot A', 'Plot B', 'Plot C'];
      var panels = order.map(function (k, j) { return { r: tr[k], seed: seeds[j], title: L[j] }; }), sc = R.pick(SCEN), asks = shuffle([0, 1, 2], R);
      function desc(r) { return Math.abs(r) < 0.15 ? 'no clear trend: a cloud' : (Math.abs(r) >= 0.85 ? 'a tight ' : Math.abs(r) >= 0.65 ? 'a fairly tight ' : 'a loose ') + (r > 0 ? 'rising' : 'falling') + ' pattern'; }
      var match = asks.map(function (k) { var j = order.indexOf(k); return { kind: 'do', type: 'mc', final: 1, raw: true, q: 'Which plot has ' + RV + ' = ' + rTxt(tr[k]) + '?', choices: L.slice(), ans: j, hint: Math.abs(tr[k]) < 0.15 ? 'Close to 0: look for points with no trend at all.' : rTxt(tr[k]) + ': look for ' + (tr[k] > 0 ? 'rising' : 'falling') + ' points, ' + (Math.abs(tr[k]) >= 0.7 ? 'tightly packed.' : 'loosely spread.'), why: RV + ' = ' + rTxt(tr[k]) + ' is ' + L[j] + ': ' + desc(tr[k]) + '.' }; });
      return {
        q: '<b>(a)</b> Match ' + RV + ' = ' + rTxt(tr[0]) + ', ' + rTxt(tr[1]) + ' and ' + rTxt(tr[2]) + ' to the scatter plots. <b>(b)</b> ' + sc.xl + ' and ' + nm(sc.yl) + ' have ' + RV + ' = ' + rTxt(sc.r) + '. Does that show one causes the other?',
        fig: { manip: { panels: panels, noRead: true } },
        steps: [
          { kind: 'decide', key: 'match-how', type: 'mc', raw: true, q: 'How do you match a value of ' + RV + ' to a plot?', choices: ['Sign for direction (rising or falling), size for how tightly the points hug a line', 'The bigger ' + RV + ', the steeper the points', 'A negative ' + RV + ' means the points are spread out'], ans: 0,
            hint: RV + ' has two parts: a sign and a size.', why: 'Sign: rising (+) or falling (−). Size: close to 1 or −1 means a tight line; close to 0 means a cloud.', trap: [{ choice: 1, say: RV + ' is not the slope: two plots with different steepness can have the same ' + RV + '.' }, { choice: 2, say: 'The sign is only direction. −0.9 is a tight falling pattern.' }] }
        ].concat(match).concat(causeSteps(sc, 1)),
        verify: function () { return panels.every(function (P) { return Math.abs(corr(plotted(P.r, P.seed)) - P.r) < 0.06; }) && match.every(function (s, k) { return Math.abs(panels[s.ans].r - tr[asks[k]]) < 1e-9; }); }
      };
    }
    // level 3: explain a lurking variable
    var s3 = R.pick(SCEN), seed3 = R.i(1, 999999), others = shuffle(SCEN.filter(function (x) { return x.fam !== s3.fam; }), R).filter(function (x, k, a) { return a.map(function (y) { return y.fam; }).indexOf(x.fam) === k; }).slice(0, 2);
    var LK = shuffle([s3.lurk, others[0].lurk, others[1].lurk], R), li = LK.indexOf(s3.lurk);
    var HOW = shuffle([s3.how, 'More ' + nm(s3.xl) + ' directly cause the change in ' + nm(s3.yl), 'The change in ' + nm(s3.yl) + ' directly causes the change in ' + nm(s3.xl)], R), hi = HOW.indexOf(s3.how);
    var D4 = ['Strong positive', 'Weak positive', 'Strong negative', 'Weak negative'], d4 = s3.r > 0 ? 0 : 2, p3 = plotted(s3.r, seed3);
    return {
      q: 'Data from many towns show that ' + nm(s3.xl) + ' and ' + nm(s3.yl) + ' have ' + RV + ' = ' + rTxt(s3.r) + '. Describe the correlation, then explain it with a lurking variable.',
      fig: { manip: { r: s3.r, seed: seed3, xl: s3.xl, yl: s3.yl, noRead: true } },
      steps: [
        { kind: 'do', type: 'mc', final: 1, q: RV + ' = ' + rTxt(s3.r) + ' is a…', ownq: 'Describe the correlation.', raw: true, choices: D4, ans: d4, hint: 'The sign gives the direction; the size (how close to 1) gives the strength.', why: rTxt(s3.r) + ' is close to ' + (s3.r > 0 ? '1' : '−1') + ': a ' + D4[d4].toLowerCase() + ' correlation.', trap: { choice: d4 + 1, say: 'The size of ' + RV + ' is ' + Math.abs(s3.r) + ', close to 1: that is strong.' } },
        causeSteps(s3, 0)[0],
        { kind: 'decide', key: 'lurk-what', type: 'mc', q: 'What is a lurking variable?', choices: ['A third variable that affects both variables, making them move together', 'An outlier in the data', 'The variable on the x-axis'], ans: 0, hint: 'It is hidden: it is not on either axis.', why: 'A lurking variable is a hidden third variable that drives both, so they are correlated without one causing the other.' },
        { kind: 'do', type: 'mc', final: 1, raw: true, q: 'Which is the most likely lurking variable?', choices: LK, ans: li, hint: 'Which one could change both ' + nm(s3.xl) + ' and ' + nm(s3.yl) + '?', why: s3.lurk + '. ' + s3.how + '.' },
        { kind: 'do', type: 'mc', final: 1, raw: true, q: 'Which statement best explains the correlation?', choices: HOW, ans: hi, hint: 'Pick the one that uses the lurking variable, not direct cause.', why: s3.how + '. Neither variable causes the other.', trap: HOW.map(function (h, k) { return { choice: k, say: 'That claims direct causation. Correlation alone cannot show that, and a lurking variable explains it better.' }; }).filter(function (t) { return t.choice !== hi; }) }
      ],
      verify: function () { var c = corr(p3); return Math.abs(c - s3.r) < 0.06 && (c > 0 ? 0 : 2) === d4 && strIdx(c) === 0 && LK[li] === s3.lurk && HOW[hi] === s3.how; }
    };
  }

  var ICE = { name: 'temperature', lo: 'cool', hi: 'hot', note: 'The colour shows each day\'s <b>temperature</b>. Hot days (red) have high ice cream sales <b>and</b> many drownings, because more people swim. Temperature is a <b>lurking variable</b>: it drives both.' };
  SK[ID] = {
    id: ID, area: 'SP', name: 'Correlation and causation', full: 'Correlation and causation',
    manip: manip, gen: gen,
    hook: {
      q: 'Across a summer, days with more ice cream sales also have more drownings. Should the town ban ice cream to stop drownings?',
      fig: { manip: { r: 0.8, seed: 41, xl: 'Ice cream sales', yl: 'Drownings', noRead: true } },
      choices: ['Yes: ice cream causes drownings', 'No: something else could cause both', 'Yes, but only in summer'], ans: 1,
      after: 'The two rise together, but hot weather is behind both: people buy ice cream and go swimming. Today: how to measure how strongly two variables move together with <b>' + RV + '</b>, and why <b>correlation is not causation</b>.'
    },
    notes: [
      { text: 'The <b>correlation coefficient</b> ' + RV + ' is a number from −1 to 1 that describes a linear association. Slide it and make a <b>strong negative</b> correlation: ' + RV + ' = −0.8 or lower.',
        manip: { r: 0.3, seed: 11, slider: true, xl: 'x', yl: 'y' },
        blank: { type: 'manip', check: function (s) { return s.r <= -0.8 + 1e-9; }, ans: 'r of −0.8 or lower', fill: function (m) { m.set({ r: -0.9 }); }, no: 'Slide left, past −0.8: the points fall and pack tightly onto a line.' },
        keep: RV + ' runs from −1 to 1. Near −1: the points fall along a tight line.' },
      { text: 'Slide from −1 to 1 and watch. What does the <b>sign</b> of ' + RV + ' (+ or −) tell you?',
        manip: { r: -0.5, seed: 12, slider: true, xl: 'x', yl: 'y' },
        blank: { type: 'choose', choices: ['The direction: + rises, − falls', 'The strength: − means weak', 'The slope of the line'], ans: 0, no: 'Positive values make the points rise left to right; negative values make them fall.' },
        keep: 'Sign of ' + RV + ' = <b>direction</b>: positive rises, negative falls.' },
      { text: 'True or false? "' + RV + ' = −0.9 is a weak correlation, because it is negative."',
        manip: { r: -0.9, seed: 13, xl: 'x', yl: 'y', rLabel: true, noRead: true },
        blank: { type: 'choose', choices: ['True', 'False: −0.9 is close to −1, so it is strong'], ans: 1, no: 'Look at the plot: the points hug a line tightly. The sign is only the direction.' },
        keep: 'Size of ' + RV + ' (ignore the sign) = <b>strength</b>. −0.9 is strong; 0.1 is very weak.' },
      { text: 'Which value shows the stronger correlation: 0.3 or −0.8? Compare how close each is to 1 or −1.',
        blank: { type: 'type', text: 'The stronger one is r = {{0}}', ans: [-0.8], no: '−0.8 is 0.2 away from −1; 0.3 is 0.7 away from 1. So −0.8 is stronger.' },
        keep: 'Stronger means closer to 1 or −1: {{0}} beats 0.3.' },
      { text: 'Spot the mistake. Jo says, "' + RV + ' is the slope, so a steep line has a bigger ' + RV + '."',
        blank: { type: 'choose', choices: ['Jo is right', 'Jo is wrong: ' + RV + ' measures how tightly points hug a line, not how steep it is'], ans: 1, no: 'A gentle line of points sitting exactly on it has ' + RV + ' = 1, the same as a steep one.' },
        keep: 'Trap: ' + RV + ' is <b>not</b> the slope. It measures tightness around a line.' },
      { text: 'Ice cream sales and drownings have ' + RV + ' = 0.8. Press <b>🔍 Show the hidden variable</b> to colour each day by temperature.',
        manip: { r: 0.8, seed: 41, xl: 'Ice cream sales', yl: 'Drownings', third: ICE, thirdBtn: true },
        blank: { type: 'manip', check: function (s) { return s.third; }, ans: 'the hidden variable shown', fill: function (m) { m.set({ third: true }); }, no: 'Press the 🔍 button under the plot.' },
        keep: 'A hidden third variable (here, temperature) can make two variables rise together.' },
      { text: 'So does buying ice cream cause drownings?',
        blank: { type: 'choose', choices: ['Yes: ' + RV + ' = 0.8 is strong', 'No: hot weather raises both, so they are correlated without one causing the other'], ans: 1, no: 'The colours show hot days at the top right: temperature drives both.' },
        keep: 'Trap: a strong correlation does <b>not</b> prove causation.' },
      { text: 'A hidden variable that affects both variables, making them look linked, has a name.',
        blank: { type: 'choose', choices: ['An outlier', 'A lurking variable', 'A cluster'], ans: 1, no: 'It "lurks" behind the data: a lurking (or confounding) variable.' },
        keep: 'A <b>lurking variable</b> is a hidden third variable that drives both.' }
    ],
    example: {
      q: 'Match ' + RV + ' = −0.9, 0.1 and 0.7 to the plots. Then: ice cream sales and drownings have ' + RV + ' = 0.8. Does ice cream cause drownings?',
      fig: { manip: { panels: [{ r: 0.7, seed: 21, title: 'Plot A' }, { r: -0.9, seed: 22, title: 'Plot B' }, { r: 0.1, seed: 23, title: 'Plot C' }], noRead: true } },
      steps: [
        { type: 'mc', raw: true, q: 'Which value of ' + RV + ' is the strongest?', choices: ['0.7', '−0.9', '0.1'], ans: 1 },
        { type: 'mc', raw: true, q: 'Which plot has ' + RV + ' = −0.9?', choices: ['Plot A', 'Plot B', 'Plot C'], ans: 1 },
        { type: 'mc', raw: true, q: 'Which plot has ' + RV + ' = 0.7?', choices: ['Plot A', 'Plot B', 'Plot C'], ans: 0 },
        { type: 'mc', raw: true, q: 'Which plot has ' + RV + ' = 0.1?', choices: ['Plot A', 'Plot B', 'Plot C'], ans: 2 },
        { type: 'mc', raw: true, q: 'Does ' + RV + ' = 0.8 show that ice cream causes drownings?', choices: ['Yes: it is strong', 'No: hot weather is a lurking variable that raises both'], ans: 1 }
      ],
      whys: ['−0.9 is closest to 1 or −1 (0.1 away), so it is the strongest even though it is negative.', 'Negative and strong: a tight falling pattern.', 'Positive and fairly strong: a rising pattern that loosely hugs a line.', 'Close to 0: a cloud with no clear trend.', 'Correlation is not causation: a third variable, temperature, drives both.']
    },
    summaryTitle: 'Correlation and causation'
  };
})();
