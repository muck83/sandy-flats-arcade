/* Skill: Samples, populations and inferences (sp-sampling).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a population of 100 people (two colours)
   from which the student draws random samples of a chosen size, or biased ones (the first row by the door, or
   volunteers), and compares each sample percent with the population; every sample adds a dot to a dot plot of sample
   percents. Guided practice in decide / do steps, then On your own. Problems never show the population readout.
   Problems are generated fresh each time; every answer is computed and then checked a second, independent way. */
(function () {
  'use strict';
  var ID = 'sp-sampling';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {};
  var fr = function (a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; };
  var eq = function (h) { return window.SFA_ENGINE && window.SFA_ENGINE.eq ? window.SFA_ENGINE.eq(h) : '<div class="eqln">' + h + '</div>'; };
  function dec(x) { return String(+x.toFixed(4)); }

  var CSS = [
    '.smp-manip{margin:10px 0;max-width:620px}',
    '.smp-svg{width:100%;height:auto;display:block;background:var(--paper,#FBF7EC);border-radius:12px;-webkit-user-select:none;user-select:none}',
    '.smp-yes{fill:#1F5FA8;stroke:#0E2F5A;stroke-width:1}',
    '.smp-no{fill:#F2B27A;stroke:#9A4A00;stroke-width:1}',
    '.smp-ring{fill:none;stroke:#1B1A22;stroke-width:2.5}',
    '.smp-door{fill:#6B47C7}',
    '.smp-vol{fill:#1B1A22;font:700 9px var(--ui,system-ui,sans-serif);text-anchor:middle}',
    '.smp-t{font:700 13px var(--ui,system-ui,sans-serif);fill:#1B1A22}',
    '.smp-s{font:600 12px var(--ui,system-ui,sans-serif);fill:#1B1A22}',
    '.smp-ax{stroke:#1B1A22;stroke-width:2}.smp-tk{stroke:#1B1A22;stroke-width:1.5}',
    '.smp-tl{font:600 12px var(--ui,system-ui,sans-serif);fill:#1B1A22;text-anchor:middle}',
    '.smp-pd{fill:#6B47C7;stroke:#2E1A66;stroke-width:1}',
    '.smp-bd{fill:#C2392B;stroke:#5A1B14;stroke-width:1}',
    '.smp-pop{stroke:#1E6B47;stroke-width:2;stroke-dasharray:5 4}',
    '.smp-popt{font:700 12px var(--ui,system-ui,sans-serif);fill:#1E6B47;text-anchor:middle;paint-order:stroke;stroke:#FBF8EE;stroke-width:4px}',
    '.smp-read{font-size:15px;margin-top:6px;min-height:3.9em;line-height:1.6;color:var(--ink)}',
    '.smp-read .y{color:#1F5FA8;font-weight:700}.smp-read .r{color:#5B3AB0;font-weight:700}.smp-read .b{color:#A12F24;font-weight:700}.smp-read .p{color:#1A6440;font-weight:700}',
    '.smp-btns{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;align-items:center}',
    '.smp-btns .btn[aria-pressed=true]{background:#FFF4D6;border-color:#E0A91F;color:#1F1B2D}',
    '.smp-btns .smp-lab{font:700 13px var(--ui,system-ui,sans-serif);color:var(--muted)}'
  ].join('\n');
  function css() { if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return; var s = document.createElement('style'); s.id = 'sk-' + ID; s.textContent = CSS; document.head.appendChild(s); }

  /* the population: 100 people in a 10 × 10 grid. Row 0 (by the door) and the 10 volunteers are mostly "yes", so those
     samples are biased; the rest are placed by a fixed shuffle so the total is exactly cfg.yes */
  function population(yes, seed) {
    var a = (seed >>> 0) || 5; function f() { a = (a * 16807) % 2147483647; return a / 2147483647; }
    var cells = [], i, vol = [13, 27, 34, 46, 52, 68, 71, 85, 89, 96];
    for (i = 0; i < 100; i++) cells.push(0);
    for (i = 0; i < 9; i++) cells[i] = 1;              // the first row: 9 of 10 say yes
    vol.slice(0, 8).forEach(function (k) { cells[k] = 1; });   // volunteers: 8 of 10 say yes
    var left = yes - 17, rest = []; for (i = 10; i < 100; i++) if (vol.indexOf(i) < 0) rest.push(i);
    for (i = rest.length - 1; i > 0; i--) { var j = Math.floor(f() * (i + 1)), t = rest[i]; rest[i] = rest[j]; rest[j] = t; }
    rest.slice(0, Math.max(0, left)).forEach(function (k) { cells[k] = 1; });
    return { cells: cells, vol: vol };
  }

  /* ---------------- the manipulative ----------------
     cfg: { yes (how many of the 100 say yes, default 40), seed, yesLab, noLab, tools (sample buttons), n (start size),
            hidePop (no population line or count), plotOnly + props: [percents] (just a still dot plot of sample percents,
            lo, hi, step), still, noRead } */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', still = !!cfg.still, noRead = !!cfg.noRead || still, locked = false;
    function sv(tag, at, txt) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; return e; }
    var node = document.createElement('div'); node.className = 'smp-manip';
    var read = document.createElement('div'); read.className = 'smp-read'; read.setAttribute('aria-live', 'polite');
    if (cfg.plotOnly) {   // a dot plot of sample percents (for problems)
      var props = cfg.props || [], lo = cfg.lo != null ? cfg.lo : 0, hi = cfg.hi != null ? cfg.hi : 100, stp = cfg.step || 10, W0 = 600, cnt = {}, mx = 1;
      props.forEach(function (p) { cnt[p] = (cnt[p] || 0) + 1; mx = Math.max(mx, cnt[p]); });
      var H0 = 70 + mx * 14 + 10, AY0 = H0 - 44, sv0 = sv('svg', { 'class': 'smp-svg', viewBox: '0 0 ' + W0 + ' ' + H0, role: 'img' }), X0 = function (p) { return 40 + (p - lo) / (hi - lo) * (W0 - 80); };
      sv0.appendChild(sv('text', { 'class': 'smp-t', x: 14, y: 22 }, cfg.title || 'Sample percents (each dot is one sample)'));
      sv0.appendChild(sv('line', { 'class': 'smp-ax', x1: 30, y1: AY0, x2: W0 - 30, y2: AY0 }));
      for (var t = lo; t <= hi; t += stp / 2) { var major = (t - lo) % stp === 0; sv0.appendChild(sv('line', { 'class': 'smp-tk', x1: X0(t), y1: AY0, x2: X0(t), y2: AY0 + (major ? 6 : 3) })); if (major) sv0.appendChild(sv('text', { 'class': 'smp-tl', x: X0(t), y: AY0 + 21 }, t + '%')); }
      var c2 = {}; props.forEach(function (p) { c2[p] = (c2[p] || 0) + 1; sv0.appendChild(sv('circle', { 'class': 'smp-pd', cx: X0(p), cy: AY0 - 7 - (c2[p] - 1) * 14, r: 6 })); });
      sv0.setAttribute('aria-label', 'Dot plot of ' + props.length + ' sample percents: ' + props.slice().sort(function (p, q) { return p - q; }).join('%, ') + '%.');
      node.appendChild(sv0);
      return { node: node, get: function () { return {}; }, set: function () { }, lock: function () { } };
    }
    var yes = cfg.yes != null ? cfg.yes : 40, P = population(yes, cfg.seed || 5), st = { n: cfg.n || 10, sel: [], hist: [], last: null };
    var yl = cfg.yesLab || 'yes', nl = cfg.noLab || 'no', tools = !!cfg.tools && !still;
    var W = 620, H = 340, GX = 62, GY = 58, GS = 26, PX0 = 340, PX1 = 600, AY = 296;
    var svg = sv('svg', { 'class': 'smp-svg', viewBox: '0 0 ' + W + ' ' + H, role: 'img' });
    function PXp(p) { return PX0 + p / 100 * (PX1 - PX0); }
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      svg.appendChild(sv('text', { 'class': 'smp-t', x: 14, y: 22 }, 'Population: 100 people'));
      svg.appendChild(sv('circle', { 'class': 'smp-yes', cx: 22, cy: 38, r: 6 })); svg.appendChild(sv('text', { 'class': 'smp-s', x: 32, y: 42 }, yl));
      var nx = 54 + yl.length * 7; svg.appendChild(sv('circle', { 'class': 'smp-no', cx: nx, cy: 38, r: 6 })); svg.appendChild(sv('text', { 'class': 'smp-s', x: nx + 10, y: 42 }, nl));
      svg.appendChild(sv('rect', { 'class': 'smp-door', x: GX - 34, y: GY - 11, width: 8, height: 22, rx: 2 })); svg.appendChild(sv('text', { 'class': 'smp-s', x: GX - 30, y: GY + 26, 'text-anchor': 'middle' }, 'door'));
      P.cells.forEach(function (c, i) {
        var x = GX + (i % 10) * GS, y = GY + Math.floor(i / 10) * GS;
        svg.appendChild(sv('circle', { 'class': c ? 'smp-yes' : 'smp-no', cx: x, cy: y, r: 8 }));
        if (P.vol.indexOf(i) >= 0) svg.appendChild(sv('text', { 'class': 'smp-vol', x: x + 9, y: y - 6 }, '✋'));
        if (st.sel.indexOf(i) >= 0) svg.appendChild(sv('circle', { 'class': 'smp-ring', cx: x, cy: y, r: 11.5 }));
      });
      svg.appendChild(sv('text', { 'class': 'smp-s', x: GX - 10, y: GY + 10 * GS + 4 }, '✋ = volunteers'));
      // the dot plot of sample percents
      svg.appendChild(sv('text', { 'class': 'smp-t', x: PX0 - 10, y: 22 }, 'Sample percents saying ' + yl));
      svg.appendChild(sv('text', { 'class': 'smp-s', x: PX0 - 10, y: 40 }, '● random   ◆ biased   (one mark per sample)'));
      svg.appendChild(sv('line', { 'class': 'smp-ax', x1: PX0 - 8, y1: AY, x2: PX1 + 8, y2: AY }));
      for (var t = 0; t <= 100; t += 10) { svg.appendChild(sv('line', { 'class': 'smp-tk', x1: PXp(t), y1: AY, x2: PXp(t), y2: AY + (t % 20 ? 3 : 6) })); if (t % 20 === 0) svg.appendChild(sv('text', { 'class': 'smp-tl', x: PXp(t), y: AY + 21 }, t + '%')); }
      if (!cfg.hidePop && !noRead) { svg.appendChild(sv('line', { 'class': 'smp-pop', x1: PXp(yes), y1: 66, x2: PXp(yes), y2: AY })); svg.appendChild(sv('text', { 'class': 'smp-popt', x: PXp(yes), y: 60 }, 'population ' + yes + '%')); }
      var cnt = {}; st.hist.forEach(function (h) {
        var b = Math.round(h.pct), k = cnt[b] = (cnt[b] || 0) + 1, cx = PXp(h.pct), cy = AY - 6 - (k - 1) * 10; if (cy < 72) return;
        svg.appendChild(h.kind === 'random' ? sv('circle', { 'class': 'smp-pd', cx: cx, cy: cy, r: 4.5 }) : sv('path', { 'class': 'smp-bd', d: 'M' + cx + ' ' + (cy - 5.5) + ' l5.5 5.5 l-5.5 5.5 l-5.5 -5.5 Z' }));
      });
      svg.setAttribute('aria-label', 'A population of 100 people, ' + (cfg.hidePop || noRead ? 'some saying ' + yl : yes + ' saying ' + yl) + ', with ' + st.hist.length + ' samples on the dot plot.');
      if (noRead) { read.style.display = 'none'; return; }
      var L = st.last, nr = st.hist.filter(function (h) { return h.kind === 'random'; }).length, KN = { random: '<span class="r">random</span>', row: '<span class="b">first row only (biased)</span>', vol: '<span class="b">volunteers (biased)</span>' };
      read.innerHTML = (L ? 'Last sample: ' + KN[L.kind] + ', ' + L.n + ' people: <span class="y">' + L.k + '</span> of ' + L.n + ' say ' + yl + ' → <b>' + dec(L.pct) + '%</b>.' : 'Choose a sample size, then draw a sample.') +
        (cfg.hidePop ? '' : '<br>Population: <span class="p">' + yes + ' of 100 → ' + yes + '%</span>.') + '<br>Samples drawn: ' + st.hist.length + ' (' + nr + ' random).';
    }
    function take(kind) {
      if (locked) return; var idx = [], i;
      if (kind === 'random') { var all = []; for (i = 0; i < 100; i++) all.push(i); for (i = 0; i < st.n; i++) { var j = i + Math.floor(Math.random() * (100 - i)), t = all[i]; all[i] = all[j]; all[j] = t; idx.push(all[i]); } }
      else if (kind === 'row') { for (i = 0; i < 10; i++) idx.push(i); }
      else idx = P.vol.slice();
      var k = idx.filter(function (q) { return P.cells[q]; }).length; st.sel = idx; st.last = { kind: kind, n: idx.length, k: k, pct: 100 * k / idx.length }; st.hist.push(st.last); draw();
    }
    node.appendChild(svg); node.appendChild(read);
    var bs = [], nb = [];
    if (tools) {
      var row1 = document.createElement('div'), row2 = document.createElement('div'); row1.className = row2.className = 'smp-btns';
      var lab = document.createElement('span'); lab.className = 'smp-lab'; lab.textContent = 'Sample size:'; row1.appendChild(lab);
      [5, 10, 20].forEach(function (n) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.textContent = 'n = ' + n; b.onclick = function () { if (locked) return; st.n = n; nb.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); }; b.setAttribute('aria-pressed', n === st.n ? 'true' : 'false'); row1.appendChild(b); nb.push(b); bs.push(b); });
      [['🎲 Random sample', 'random', row1], ['🚪 First row only', 'row', row2], ['✋ Volunteers', 'vol', row2], ['Clear the dot plot', 'clear', row2]].forEach(function (d) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.textContent = d[0];
        b.onclick = function () { if (locked) return; if (d[1] === 'clear') { st.hist = []; st.sel = []; st.last = null; draw(); } else take(d[1]); };
        d[2].appendChild(b); bs.push(b);
      });
      node.appendChild(row1); node.appendChild(row2);
    }
    draw();
    return { node: node, get: function () { return { hist: st.hist.slice(), last: st.last, random: st.hist.filter(function (h) { return h.kind === 'random'; }).length }; },
      set: function (o) { if (locked) return; if (o.take) { for (var i = 0; i < (o.times || 1); i++) take(o.take); } if (o.n) st.n = o.n; },
      lock: function () { locked = true; bs.forEach(function (b) { b.disabled = true; }); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): which method gives a random sample, and a sample percent.
     level 2 (Developed): which sample is random and representative (a big biased one is a trap), then scale the sample
       up to estimate for the population.
     level 3 (Deep, stretch): a dot plot of 20 repeated samples: estimate, variation, and the effect of a bigger sample. */
  var CTX = [
    { pop: 'students at a school', who: 'students', q: 'prefer pizza for lunch',
      rnd: 'Number every student on the school list and use a random number generator to pick {n}', conv: 'Ask the first {n} students in the pizza line', vol: 'Post an online poll and use the first {n} students who reply', big: 'Ask {b} students in the pizza line over a week' },
    { pop: 'adults in a town', who: 'adults', q: 'want a new skate park',
      rnd: 'Pick {n} names at random from a list of every adult in the town', conv: 'Ask {n} people at the skate shop', vol: 'Ask adults to phone in and use the first {n} calls', big: 'Ask {b} people at skateboard competitions' },
    { pop: 'students at a school', who: 'students', q: 'walk to school',
      rnd: 'Draw {n} names at random from a hat holding every student\'s name', conv: 'Ask {n} students waiting at the bus stop', vol: 'Ask students to come to a meeting about walking, and survey the first {n} who come', big: 'Ask {b} students arriving on the school buses' },
    { pop: 'visitors to a museum this year', who: 'visitors', q: 'would pay for a guided tour',
      rnd: 'Pick {n} visitors at random from the year\'s ticket list', conv: 'Ask {n} people already on a guided tour', vol: 'Leave a comment box and use the first {n} cards', big: 'Ask {b} people at the guided-tour desk' }
  ];
  function fill(t, n, b) { return t.replace('{n}', n).replace('{b}', b); }
  function shuffle(a, R) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = R.i(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function methodStep(c, n, R, withBig) {
    var M = [{ t: fill(c.rnd, n), k: 'rnd' }, { t: fill(c.conv, n), k: 'conv' }, { t: fill(c.vol, n), k: 'vol' }]; if (withBig) M.push({ t: fill(c.big, n, n * 5), k: 'big' });
    M = shuffle(M, R); var ai = M.map(function (m) { return m.k; }).indexOf('rnd'), SAY = { conv: 'Those people are easy to reach, but they are not chosen at random: that is a convenience sample, and it is biased.', vol: 'Volunteers choose themselves, and people with strong opinions reply most: that sample is biased.', big: 'A bigger sample from a biased place is still biased. Size does not fix bias.' };
    return { kind: 'do', type: 'mc', final: 1, raw: true, q: 'Which method gives a random sample that represents all the ' + c.who + '?', choices: M.map(function (m) { return m.t; }), ans: ai,
      hint: 'Which method gives every one of the ' + c.who + ' the same chance of being picked?', why: '“' + M[ai].t + '” gives every member of the population the same chance, so it is random and should represent the population.',
      trap: M.map(function (m, k) { return { choice: k, say: SAY[m.k] }; }).filter(function (t) { return t.choice !== ai; }) };
  }
  var RANDQ = { kind: 'decide', key: 'random-what', type: 'mc', q: 'What makes a sample random?', choices: ['Every member of the population has the same chance of being chosen', 'The people are easy to reach', 'People choose for themselves whether to take part'], ans: 0,
    hint: 'Think about fairness: could anyone be left out?', why: 'Random: everyone in the population has the same chance of being chosen. That is what makes it representative.', trap: [{ choice: 1, say: 'Easy to reach is a convenience sample, which is biased.' }, { choice: 2, say: 'Volunteers choose themselves, so the sample is biased.' }] };
  function gen(level, R) {
    var c = R.pick(CTX);
    if (level === 1) {
      var n = R.pick([20, 25, 50]), k, pct; do { k = R.i(3, n - 3); pct = 100 * k / n; } while (pct !== Math.round(pct) || pct === 50);
      return {
        q: 'A survey asks ' + c.pop + ' whether they ' + c.q + '. Which method gives a random sample? In a random sample of ' + n + ', ' + k + ' said yes: what percent is that?',
        steps: [RANDQ, methodStep(c, n, R, false),
          { kind: 'decide', key: 'pct-how', type: 'mc', q: k + ' out of ' + n + ' said yes. How do you find the percent?', choices: ['Divide ' + k + ' by ' + n + ', then multiply by 100', 'Divide ' + n + ' by ' + k + ', then multiply by 100', 'Subtract ' + k + ' from ' + n], ans: 0,
            hint: 'A percent compares the part with the whole.', why: 'Percent = part ÷ whole × 100.', trap: { choice: 1, say: 'That divides the whole by the part: it is upside down.' } },
          { kind: 'do', type: 'num', final: 1, lab: 'Percent =', unit: '%', q: k + ' out of ' + n + ' as a percent = ?', ans: [pct], hint: 'What is ' + k + ' ÷ ' + n + '?', why: eq(fr(k, n) + ' = ' + dec(k / n)) + eq(dec(k / n) + ' × 100 = ' + pct + '%'), trap: [{ v: [dec(100 * n / k) * 1], say: 'That is ' + n + ' ÷ ' + k + '. Divide the part by the whole.' }, { v: [n - k].filter(function (x) { return x !== pct; }), say: 'That is how many said no, not a percent.' }] }
        ],
        verify: function () { return Math.abs(pct * n - 100 * k) < 1e-9 && pct > 0 && pct < 100; }
      };
    }
    if (level === 2) {
      var n2, k2, N, est, tr = 0;
      do { n2 = R.pick([40, 50, 60, 80]); k2 = R.i(4, n2 - 4); N = R.pick([600, 750, 800, 900, 1200, 1500]); est = N * k2 / n2; tr++; } while (tr < 200 && (est !== Math.round(est) || (100 * k2 / n2) !== Math.round(100 * k2 / n2) || k2 * 2 === n2));
      var p2 = 100 * k2 / n2, wrong = N * n2 / k2;
      return {
        q: 'A survey of ' + c.pop + ' asks whether they ' + c.q + '. There are ' + N + ' ' + c.who + ' in all. <b>(a)</b> Which method gives a random, representative sample? <b>(b)</b> In that random sample of ' + n2 + ', ' + k2 + ' said yes. Estimate how many of the ' + N + ' would say yes.',
        steps: [RANDQ, methodStep(c, n2, R, true),
          { kind: 'decide', key: 'scale', type: 'mc', q: 'How do you scale the sample up to all ' + N + '?', choices: ['Find the fraction (or percent) of the sample who said yes, then take that much of ' + N, 'Multiply ' + N + ' by ' + fr(n2, k2), 'Add ' + k2 + ' to ' + N], ans: 0, raw: true,
            hint: 'A random sample should look like the population: the same fraction says yes.', why: 'The same fraction of the population should say yes as in the random sample.', trap: { choice: 1, say: 'That fraction is upside down: it would give more people than there are.' } },
          { kind: 'do', type: 'num', lab: 'Percent =', unit: '%', q: 'What percent of the sample said yes?', ans: [p2], hint: k2 + ' ÷ ' + n2 + ', then × 100.', why: eq(fr(k2, n2) + ' = ' + p2 + '%') },
          { kind: 'do', type: 'num', final: 1, lab: 'Estimate ≈', unit: c.who, q: p2 + '% of ' + N + ' = ?', ownq: 'About how many of the ' + N + ' would say yes?', ans: [est], hint: 'Multiply ' + N + ' by ' + dec(p2 / 100) + '.', why: eq(dec(p2 / 100) + ' × ' + N + ' = ' + est) + 'About ' + est + ' of the ' + N + ' ' + c.who + '. (A different random sample could give a slightly different estimate.)',
            trap: [{ v: [wrong], say: 'You scaled the wrong way (' + N + ' × ' + n2 + ' ÷ ' + k2 + '). Use ' + k2 + ' ÷ ' + n2 + ' of ' + N + '.' }, { v: [k2], say: 'That is the number in the sample. Scale it up to all ' + N + '.' }] }
        ],
        verify: function () { return Math.abs(est / N - k2 / n2) < 1e-12 && est === Math.round(est) && est < N && wrong !== est; }
      };
    }
    // level 3: variation between repeated samples
    var PATS = [[1, 2, 4, 6, 4, 2, 1], [1, 2, 3, 8, 3, 2, 1], [1, 3, 4, 4, 4, 3, 1]], pat = R.pick(PATS), p = R.pick([30, 35, 40, 45, 55, 60, 65, 70]), N3 = R.pick([400, 600, 800, 1000, 1200]);
    var props = []; pat.forEach(function (cnt, j) { for (var q = 0; q < cnt; q++) props.push(p + (j - 3) * 5); });
    var srt = props.slice().sort(function (a, b) { return a - b; }), lo = srt[0], hi = srt[srt.length - 1], est3 = N3 * p / 100, BIG = ['Less spread out: bigger samples vary less', 'More spread out: bigger samples vary more', 'Centred on a different percent'];
    return {
      q: 'Twenty different random samples of 20 ' + c.who + ' were asked whether they ' + c.q + '. The dot plot shows each sample\'s percent saying yes. Estimate the population percent, find the spread of the sample percents, and estimate how many of all ' + N3 + ' ' + c.who + ' would say yes.',
      fig: { manip: { plotOnly: true, props: props, lo: 0, hi: 100, step: 10 } },
      steps: [
        { kind: 'decide', key: 'centre-est', type: 'mc', q: 'Which gives the best estimate of the population percent?', choices: ['The centre of the dot plot, where the samples cluster', 'The highest sample percent', 'The first sample that was drawn'], ans: 0,
          hint: 'Each sample is a little off, in either direction.', why: 'Random samples scatter around the true percent, so their centre is the best estimate.' },
        { kind: 'do', type: 'num', final: 1, lab: 'Population percent ≈', unit: '%', q: 'Where do the sample percents cluster? (Their median.)', ownq: 'Best estimate of the population percent:', ans: [p], hint: 'Find the middle of the 20 dots: the 10th and 11th in order.', why: eq('median = ' + p + '%') + 'The dot plot is symmetric about ' + p + '%.', trap: { v: [hi], say: 'That is the highest sample, not the centre.' } },
        { kind: 'do', type: 'num', final: 1, lab: 'Range =', unit: 'percentage points', q: 'Lowest sample: ' + lo + '%. Highest: ' + hi + '%. How far apart are they?', ownq: 'Range of the sample percents (highest − lowest):', ans: [hi - lo], hint: 'Highest − lowest.', why: eq(hi + ' − ' + lo + ' = ' + (hi - lo)) + 'Random samples of 20 can differ from each other by this much.' },
        { kind: 'do', type: 'num', final: 1, lab: 'Number saying yes ≈', unit: c.who, q: p + '% of ' + N3 + ' = ?', ownq: 'About how many of the ' + N3 + ' ' + c.who + ' would say yes?', ans: [est3], hint: 'Multiply ' + N3 + ' by ' + dec(p / 100) + '.', why: eq(dec(p / 100) + ' × ' + N3 + ' = ' + est3), trap: { v: [N3 * 100 / p].filter(function (x) { return x !== est3; }), say: 'You scaled the wrong way. Take ' + p + '% of ' + N3 + '.' } },
        { kind: 'do', type: 'mc', final: 1, q: 'If each sample had 80 people instead of 20, the dot plot would be…', ownq: 'If each sample had 80 people instead of 20, how would the dot plot change?', choices: BIG, ans: 0, hint: 'With more people in each sample, one unusual person matters less.', why: 'Bigger random samples vary less, so the dots bunch closer to the population percent. (The centre stays about the same.)',
          trap: { choice: 2, say: 'The samples are still random, so they still centre on the population percent.' } }
      ],
      verify: function () { var m = props.reduce(function (s, x) { return s + x; }, 0) / props.length; return props.length === 20 && (srt[9] + srt[10]) / 2 === p && Math.abs(m - p) < 1e-9 && est3 === Math.round(est3) && lo >= 0 && hi <= 100; }
    };
  }

  SK[ID] = {
    id: ID, area: 'SP', name: 'Samples, populations and inferences', full: 'Samples, populations and inferences',
    manip: manip, gen: gen,
    hook: {
      q: 'A school wants to know how many of its 900 students would like a longer lunch break. Which way of asking gives the fairest picture?',
      choices: ['Ask the 30 students at the front of the lunch line', 'Pick 30 names at random from the whole school list', 'Ask for volunteers on the school website'], ans: 1,
      after: 'The lunch line and the volunteers are not typical students: hungry students and students with strong opinions would be over-counted. Picking names at random gives everyone the same chance. Today: <b>random samples</b>, <b>bias</b>, and using a sample to estimate for a whole <b>population</b>.'
    },
    notes: [
      { text: 'The <b>population</b> is the whole group you want to know about. A <b>sample</b> is the part of it you actually ask. Here, 100 people were asked, "Do you like pizza?"',
        manip: { yes: 40, yesLab: 'likes pizza', noLab: 'does not' },
        blank: { type: 'choose', choices: ['The 100 people are the population', 'The 100 people are a sample'], ans: 0, no: 'The 100 people are everyone we care about here, so they are the population. A sample is a part of them.' },
        keep: '<b>Population</b>: the whole group. <b>Sample</b>: the part you ask.' },
      { text: 'In a <b>random sample</b>, every member of the population has the same chance of being chosen. Press <b>🎲 Random sample</b> to pick 10 people at random.',
        manip: { yes: 40, yesLab: 'likes pizza', noLab: 'does not', tools: true },
        blank: { type: 'manip', check: function (s) { return s.random >= 1; }, ans: 'a random sample', fill: function (m) { m.set({ take: 'random' }); }, no: 'Press the 🎲 Random sample button under the picture.' },
        keep: 'Random sample: everyone has the <b>same chance</b> of being chosen.' },
      { text: 'Is a random sample\'s percent always exactly the population\'s 40%?',
        blank: { type: 'choose', choices: ['Yes, always exactly 40%', 'Usually close to 40%, but it varies from sample to sample'], ans: 1, no: 'Each random sample picks different people, so its percent changes a little each time.' },
        keep: 'Random samples <b>vary</b>, but they are usually close to the population value.' },
      { text: 'Draw <b>at least 8 random samples</b> and watch the dot plot of sample percents grow. Where do the dots pile up?',
        manip: { yes: 40, yesLab: 'likes pizza', noLab: 'does not', tools: true },
        blank: { type: 'manip', check: function (s) { return s.random >= 8; }, ans: '8 random samples', fill: function (m) { m.set({ take: 'random', times: 8 }); }, no: 'Keep pressing 🎲 Random sample until there are 8 dots or more.' },
        keep: 'Many random samples pile up around the population percent.' },
      { text: 'The first row is the 10 people who sat nearest the door (the pizza stand is outside). Press <b>🚪 First row only</b>. What do you notice?',
        manip: { yes: 40, yesLab: 'likes pizza', noLab: 'does not', tools: true },
        blank: { type: 'choose', choices: ['It gives about 40%, like the random samples', 'It gives 90%, far above 40%: the sample is biased'], ans: 1, no: 'Press 🚪 First row only: 9 of the 10 like pizza. That row is not typical.' },
        keep: 'A <b>biased</b> sample over-represents some people, so it misses the population value.' },
      { text: 'True or false? "Asking volunteers, or whoever is easy to reach, gives a random sample."',
        blank: { type: 'choose', choices: ['True', 'False: volunteer and convenience samples are biased'], ans: 1, no: 'Volunteers choose themselves (often people with strong views), and easy-to-reach people may not be typical. Not everyone has the same chance.' },
        keep: 'Trap: volunteer and convenience samples are <b>not</b> random.' },
      { text: 'Spot the mistake. Ava surveys 500 people at a pizza restaurant and says, "My sample is huge, so it must represent the whole town."',
        blank: { type: 'choose', choices: ['Ava is right: 500 is plenty', 'Ava is wrong: a large sample from a biased place is still biased'], ans: 1, no: 'Everyone at a pizza restaurant probably likes pizza. More of them does not make the sample fair.' },
        keep: 'Trap: <b>bigger is not always better</b>. A large biased sample is still biased.' },
      { text: 'Use a random sample to estimate: 12 of 60 sampled students prefer pizza, and the school has 900 students. Find the sample percent, then take that percent of 900.',
        blank: { type: 'type', text: '12 out of 60 = {{0}}%, so about {{1}} of the 900 students', ans: [20, 180], no: '12 ÷ 60 = 0.2 = 20%, and 0.2 × 900 = 180. (Not 900 × 60 ÷ 12: that scales the wrong way.)' },
        keep: 'Estimate: sample fraction × population. 12 of 60 = {{0}}%, so about {{1}} of 900.' }
    ],
    example: {
      q: 'A random sample of 50 students found that 18 walk to school. The school has 800 students. Estimate how many walk.',
      steps: [
        { type: 'mc', q: 'Can this sample be used to estimate for the whole school?', choices: ['Yes: it is random, so it should represent the school', 'No: 50 is too few to say anything', 'Only if all 800 are asked'], ans: 0 },
        { type: 'mc', q: 'What do you find first?', choices: ['The fraction of the sample who walk: 18 out of 50', 'How many students did not walk', '800 ÷ 18'], ans: 0 },
        { type: 'num', q: '18 out of 50 as a percent = ?', ans: [36], unit: '%' },
        { type: 'num', q: '36% of 800 = ?', ans: [288] },
        { type: 'mc', q: 'Which statement is best?', choices: ['About 288 students walk; another random sample might give a slightly different estimate', 'Exactly 288 students walk', 'About 2222 students walk'], ans: 0 }
      ],
      whys: ['Every student had the same chance of being picked, so the sample should look like the school.', 'Scale up the part that walks, as a fraction of the sample.', '', '', 'A sample gives an estimate, not an exact count. (800 × 50 ÷ 18 ≈ 2222 scales the wrong way: more than the whole school!)']
    },
    summaryTitle: 'Samples and populations'
  };
  (function () { var w = SK[ID].example.whys; w[2] = eq(fr(18, 50) + ' = 0.36') + eq('0.36 × 100 = 36%'); w[3] = eq('0.36 × 800 = 288'); })();
})();
