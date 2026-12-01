/* Skill: Probability models, uniform and non-uniform (sp-prob-models).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a bag of counters (and its matching
   spinner) that the student edits and draws from, guided practice in decide / do steps, then On your own. Problems are
   generated fresh each time; every answer is computed and then checked a second way (by listing every counter in the
   bag and counting) before it is used. */
(function () {
  'use strict';
  var ID = 'sp-prob-models';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var v = function (s) { return '<i class="mv">' + s + '</i>'; };
  var fr = function (a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; };
  var Pr = function (x) { return v('P') + '(' + x + ')'; };
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function low(n, d) { var g = gcd(n, d); return [n / g, d / g]; }
  function frl(n, d) { var r = low(n, d); return r[1] === 1 ? String(r[0]) : fr(r[0], r[1]); }
  function frs(n, d) { var r = low(n, d); return fr(n, d) + (r[1] !== d ? ' = ' + frl(n, d) : ''); }   // 6/12 = 1/2
  function askFmt(n, d) { var q = low(n, d)[1]; while (q % 2 === 0) q /= 2; while (q % 5 === 0) q /= 5; return q === 1 ? '(lowest terms or a decimal)' : '(type a fraction in lowest terms, like 3/8)'; }
  function dec(x) { return String(+x.toFixed(4)); }
  var COL = { red: '#D8463B', blue: '#2F6FC0', green: '#2E9B50', yellow: '#E8B828', purple: '#8A55C8' };

  var CSS = [
    '.spm-manip{margin:10px 0;max-width:600px}',
    '.spm-svg{width:100%;height:auto;display:block;background:var(--paper,#F7F3E3);border-radius:12px}',
    '.spm-bag{fill:#E9DFC4;stroke:#6B5B3A;stroke-width:3}',
    '.spm-tie{fill:none;stroke:#6B5B3A;stroke-width:4;stroke-linecap:round}',
    '.spm-c{stroke:#1B1A22;stroke-width:1.5}',
    '.spm-ci{font:800 11px var(--ui,system-ui,sans-serif);text-anchor:middle;dominant-baseline:central}',
    '.spm-sec{stroke:#1B1A22;stroke-width:2}',
    '.spm-cap{font:700 13px var(--ui,system-ui,sans-serif);fill:#2A2638;text-anchor:middle}',
    '.spm-flash{fill:none;stroke:#1B1A22;stroke-width:3;stroke-dasharray:4 3}',
    '.spm-ctl{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}',
    '.spm-row{display:inline-flex;align-items:center;gap:4px;background:var(--panel2,#2A2638);border:2px solid var(--line,#444);border-radius:999px;padding:2px 4px 2px 10px;font:700 14px var(--ui,system-ui,sans-serif)}',
    '.spm-row i{display:inline-block;width:12px;height:12px;border-radius:50%;border:1.5px solid #fff}',
    '.spm-row .btn{min-width:34px;padding:2px 8px}',
    '.spm-btns{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}',
    '.spm-read{font-size:15px;margin-top:6px;min-height:1.3em;line-height:1.9}',
    '.spm-tbl{border-collapse:collapse;background:var(--paper,#F7F3E3);color:#1B1A22;border-radius:10px;overflow:hidden;font:600 15px var(--ui,system-ui,sans-serif);margin:8px 0 0}',
    '.spm-tbl caption{caption-side:top;text-align:left;font:700 14px var(--ui,system-ui,sans-serif);color:var(--ink,#fff);padding:0 0 6px}',
    '.spm-tbl th,.spm-tbl td{border:1.5px solid #C9C0A6;padding:6px 14px;text-align:center}',
    '.spm-tbl th{background:#ECE4CC}'
  ].join('\n');
  function css() { if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return; var s = document.createElement('style'); s.id = 'sk-' + ID; s.textContent = CSS; document.head.appendChild(s); }

  /* ---------------- the manipulative: a bag of coloured counters and the spinner that matches it ----------------
     cfg: { cols: [{ name, n }], edit (+ and − for each colour), spinner (draw the matching spinner), draw (draw with
            replacement and keep a tally), model (list each outcome's probability and their sum in the readout),
            obs: { cap, n: [counts] } (an observed-results table), seed, still, noRead } */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', still = !!cfg.still, noRead = !!cfg.noRead || still, locked = false;
    var cols = (cfg.cols || [{ name: 'red', n: 1 }, { name: 'blue', n: 1 }]).map(function (c) { return { name: c.name, n: c.n }; });
    var st = { draws: 0, tally: cols.map(function () { return 0; }), last: -1 }, seed = cfg.seed || 7331;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    function sv(tag, at, txt) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; return e; }
    function h(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
    var spin = !!cfg.spinner, W = spin ? 560 : 320, H = 230;
    var node = h('div', 'spm-manip'), svg = sv('svg', { 'class': 'spm-svg', viewBox: '0 0 ' + W + ' ' + H, role: 'img' });
    if (!spin) svg.style.maxWidth = '340px';
    node.appendChild(svg);
    var read = h('div', 'spm-read'); read.setAttribute('aria-live', 'polite');
    function total() { return cols.reduce(function (a, c) { return a + c.n; }, 0); }
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var T = total();
      // the bag
      svg.appendChild(sv('path', { 'class': 'spm-bag', d: 'M70 40 Q40 40 30 90 L20 190 Q20 218 50 218 L270 218 Q300 218 300 190 L290 90 Q280 40 250 40 Z' }));
      svg.appendChild(sv('path', { 'class': 'spm-tie', d: 'M80 40 Q160 22 240 40' }));
      var per = T > 24 ? 7 : 6, r = T > 24 ? 13 : 15, gap = r * 2 + 6, k = 0, rowsN = Math.ceil(T / per), y0 = 140 - (rowsN - 1) * gap / 2;
      cols.forEach(function (c, ci) {
        for (var j = 0; j < c.n; j++, k++) {
          var row = Math.floor(k / per), inRow = Math.min(per, T - row * per), x = 160 - (inRow - 1) * gap / 2 + (k % per) * gap, y = y0 + row * gap;
          svg.appendChild(sv('circle', { 'class': 'spm-c', cx: x, cy: y, r: r, fill: COL[c.name] || '#999' }));
          svg.appendChild(sv('text', { 'class': 'spm-ci', x: x, y: y, fill: c.name === 'yellow' ? '#1B1A22' : '#fff' }, c.name.charAt(0).toUpperCase()));
        }
      });
      if (!T) svg.appendChild(sv('text', { 'class': 'spm-cap', x: 160, y: 140 }, 'The bag is empty'));
      // the matching spinner: each colour gets the same share of the circle as of the bag
      if (spin && T) {
        var a0 = -Math.PI / 2, cx = 440, cy = 106, rr = 86;
        cols.forEach(function (c) {
          if (!c.n) return;
          var a1 = a0 + c.n / T * 2 * Math.PI;
          if (c.n === T) svg.appendChild(sv('circle', { 'class': 'spm-sec', cx: cx, cy: cy, r: rr, fill: COL[c.name] }));
          else svg.appendChild(sv('path', { 'class': 'spm-sec', fill: COL[c.name], d: 'M' + cx + ' ' + cy + ' L' + (cx + rr * Math.cos(a0)) + ' ' + (cy + rr * Math.sin(a0)) + ' A' + rr + ' ' + rr + ' 0 ' + (a1 - a0 > Math.PI ? 1 : 0) + ' 1 ' + (cx + rr * Math.cos(a1)) + ' ' + (cy + rr * Math.sin(a1)) + ' Z' }));
          a0 = a1;
        });
        svg.appendChild(sv('circle', { cx: cx, cy: cy, r: 5, fill: '#1B1A22' }));
        svg.appendChild(sv('text', { 'class': 'spm-cap', x: cx, y: cy + rr + 22 }, 'the same model as a spinner'));
      }
      svg.setAttribute('aria-label', 'A bag with ' + cols.map(function (c) { return c.n + ' ' + c.name; }).join(', ') + ' counters' + (spin ? ', and a spinner with the same shares' : '') + '.');
      if (noRead) { read.innerHTML = ''; return; }
      var bits = [];
      if (cfg.model) {
        if (!T) bits.push('Add some counters.');
        else {
          var uni = cols.every(function (c) { return c.n === cols[0].n; });
          bits.push('<b>' + T + '</b> counters. ' + cols.map(function (c) { return Pr(c.name) + ' = ' + frs(c.n, T); }).join(' · '));
          bits.push('Sum: ' + cols.map(function (c) { return fr(c.n, T); }).join(' + ') + ' = <b>1</b> · ' + (uni ? '<b>Uniform</b>: every colour is equally likely.' : '<b>Not uniform</b>: the colours are not equally likely.'));
        }
      }
      if (cfg.draw) bits.push(st.draws ? (st.last >= 0 ? 'Last draw: <b>' + cols[st.last].name + '</b> (put back). ' : '') + 'Observed in <b>' + st.draws + '</b> draws: ' + cols.map(function (c, i) { return c.name + ' <b>' + st.tally[i] + '</b>'; }).join(', ') + '. Expected from the model: ' + cols.map(function (c) { return c.name + ' ' + dec(c.n / T * st.draws); }).join(', ') + '.' : 'No draws yet.');
      read.innerHTML = bits.join('<br>');
    }
    var ctl = h('div', 'spm-ctl'), bs = [];
    if (cfg.edit && !still) cols.forEach(function (c, i) {
      var row = h('span', 'spm-row'), dot = h('i'); dot.style.background = COL[c.name]; row.appendChild(dot); row.appendChild(document.createTextNode(c.name));
      [['−', -1], ['+', 1]].forEach(function (x) { var b = h('button', 'btn small', x[0]); b.type = 'button'; b.setAttribute('aria-label', (x[1] > 0 ? 'Add a ' : 'Take out a ') + c.name + ' counter'); b.onclick = function () { set({ i: i, d: x[1] }); }; row.appendChild(b); bs.push(b); });
      ctl.appendChild(row);
    });
    if (ctl.childNodes.length) node.appendChild(ctl);
    var btns = h('div', 'spm-btns');
    if (cfg.draw && !still) {
      [[1, 'Draw 1'], [10, 'Draw 10'], [50, 'Draw 50']].forEach(function (x) { var b = h('button', 'btn small', x[1]); b.type = 'button'; b.onclick = function () { set({ draw: x[0] }); }; btns.appendChild(b); bs.push(b); });
      var rb = h('button', 'btn small', '↺ Start again'); rb.type = 'button'; rb.onclick = function () { set({ reset: true }); }; btns.appendChild(rb); bs.push(rb);
      node.appendChild(btns);
    }
    if (cfg.obs) {
      var tb = h('table', 'spm-tbl'); tb.appendChild(h('caption', '', cfg.obs.cap || 'Observed results'));
      var tr0 = h('tr'), tr1 = h('tr'), th0 = h('th', '', 'Colour'), th1 = h('th', '', 'Times drawn'); th0.scope = 'row'; th1.scope = 'row'; tr0.appendChild(th0); tr1.appendChild(th1);
      cols.forEach(function (c, i) { tr0.appendChild(h('th', '', c.name)); tr1.appendChild(h('td', '', String(cfg.obs.n[i]))); });
      tb.appendChild(tr0); tb.appendChild(tr1); node.appendChild(tb);
    }
    node.appendChild(read);
    function set(o) {
      if (locked) return;
      if (o.i != null) { cols[o.i].n = Math.max(0, Math.min(12, cols[o.i].n + o.d)); st.draws = 0; st.tally = cols.map(function () { return 0; }); st.last = -1; }
      if (o.counts) { o.counts.forEach(function (n, i) { cols[i].n = n; }); st.draws = 0; st.tally = cols.map(function () { return 0; }); }
      if (o.reset) { st.draws = 0; st.tally = cols.map(function () { return 0; }); st.last = -1; }
      if (o.draw && total()) for (var k = 0; k < o.draw && st.draws < 5000; k++) {
        var r = rnd() * total(), acc = 0, j = 0; for (; j < cols.length; j++) { acc += cols[j].n; if (r < acc) break; } j = Math.min(j, cols.length - 1);
        st.tally[j]++; st.draws++; st.last = j;
      }
      draw();
    }
    draw();
    return { node: node, get: function () { return { counts: cols.map(function (c) { return c.n; }), draws: st.draws, tally: st.tally.slice() }; }, set: set, lock: function () { locked = true; bs.forEach(function (b) { b.disabled = true; }); draw(); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): the probability of one colour, and whether the model is uniform.
     level 2 (Developed): P(not a colour), and the expected count in many draws with replacement.
     level 3 (Deep, stretch): compare the model with observed frequencies and decide whether it fits. */
  var NAMES = ['red', 'blue', 'green', 'yellow', 'purple'];
  function bagList(cols) { var a = []; cols.forEach(function (c) { for (var k = 0; k < c.n; k++) a.push(c.name); }); return a; }
  function countIn(list, test) { return list.filter(test).length; }
  function pickCols(R, k) { var pool = NAMES.slice(), out = []; while (out.length < k) { var i = R.i(0, pool.length - 1); out.push(pool.splice(i, 1)[0]); } return out; }
  function bagText(cols) { return cols.map(function (c) { return '<b>' + c.n + '</b> ' + c.name; }).join(', ').replace(/, ([^,]*)$/, ' and $1'); }

  function gen(level, R) {
    var en = E(), names, cols, T, tries = 0;
    if (level === 1) {
      var k = R.pick([2, 3, 3]); names = pickCols(R, k);
      var uniform = R.f() < 0.35;
      do { var base = R.i(2, 5); cols = names.map(function (nm) { return { name: nm, n: uniform ? base : R.i(1, 7) }; }); T = cols.reduce(function (a, c) { return a + c.n; }, 0); tries++; }
      while (!uniform && (cols.every(function (c) { return c.n === cols[0].n; }) || T < 5) && tries < 50);
      var tgt = R.i(0, k - 1), c0 = cols[tgt], isU = cols.every(function (c) { return c.n === cols[0].n; });
      var others = T - c0.n;
      return {
        q: 'A bag holds ' + bagText(cols) + ' counters. You pick one without looking. What is ' + Pr(c0.name) + '? Is this a uniform probability model?',
        fig: { manip: { cols: cols, spinner: false, noRead: true } },
        steps: [
          { kind: 'decide', key: 'model-total', type: 'mc', q: 'What do you need for the bottom of every probability in this model?', choices: ['The total number of counters', 'The number of ' + c0.name + ' counters', 'The number of colours'], ans: 0,
            trap: [{ choice: 1, say: 'That goes on top. The bottom counts every counter you could pick.' }, { choice: 2, say: 'There are ' + k + ' colours, but the colours do not all have the same number of counters. Count counters, not colours.' }],
            hint: 'Each counter is one equally likely outcome. How many could you pick?', why: 'Each counter is equally likely to be picked, so the bottom is the total number of counters.' },
          { kind: 'do', type: 'num', lab: 'Total =', q: 'How many counters are in the bag?', ans: [T], hint: 'Add the counts of every colour.', why: en.eq(cols.map(function (c) { return c.n; }).join(' + ') + ' = ' + T) },
          { kind: 'do', type: 'num', final: 1, lab: Pr(c0.name) + ' =', q: Pr(c0.name) + ' = ' + fr(c0.n, T) + ' = ? ' + askFmt(c0.n, T), ans: [c0.n / T], show: frl(c0.n, T),
            trap: [{ v: [c0.n], say: 'That is a count of counters. A probability is a fraction of the total.' }, { v: [others / T], say: 'That is the chance of NOT getting ' + c0.name + '.' }, { v: [1 / k], say: 'That treats every colour as equally likely. Count the counters.' }],
            hint: 'Simplify if the top and bottom share a factor.', why: en.eq(Pr(c0.name) + ' = ' + frs(c0.n, T)) },
          { kind: 'decide', key: 'uniform-how', type: 'mc', q: 'How do you decide whether the model is uniform?', choices: ['Check whether every colour has the same probability', 'Check whether there are more than two colours', 'Check whether the probabilities add to 1'], ans: 0,
            trap: [{ choice: 1, say: 'The number of colours does not matter. Uniform means equally likely.' }, { choice: 2, say: 'Every correct model adds to 1, uniform or not.' }],
            hint: 'Uniform means every outcome is equally likely.', why: 'A model is uniform when every outcome has the same probability.' },
          { kind: 'do', type: 'mc', final: 1, q: 'Is this a uniform model?', choices: ['Yes: every colour is equally likely', 'No: the colours are not equally likely'], ans: isU ? 0 : 1,
            trap: isU ? [{ choice: 1, say: 'Each colour has the same number of counters, so each has the same probability.' }] : [{ choice: 0, say: 'Each counter is equally likely, but the colours have different numbers of counters.' }],
            hint: 'Compare the counts of each colour.', why: cols.map(function (c) { return Pr(c.name) + ' = ' + frl(c.n, T); }).join(', ') + (isU ? ': all equal, so uniform.' : ': not all equal, so not uniform.') }
        ],
        verify: function () { var L = bagList(cols); return L.length === T && countIn(L, function (x) { return x === c0.name; }) === c0.n && (isU === (cols.every(function (c) { return countIn(L, function (x) { return x === c.name; }) === countIn(L, function (x) { return x === cols[0].name; }); }))); }
      };
    }
    if (level === 2) {
      var Mx, nb, ng, nr, M, expG;
      do {
        names = pickCols(R, 3); nr = R.i(2, 7); nb = R.i(2, 8); ng = R.i(1, 6); T = nr + nb + ng;
        M = R.pick([30, 40, 50, 60, 80, 100, 120, 200]); expG = M * ng / T; tries++;
      } while ((expG % 1 !== 0 || nb * 2 === T || nb === nr + ng || ng === nr || nb === ng || nb === nr || T - nb === ng || expG === ng) && tries < 400);
      if (tries >= 400) { names = ['red', 'blue', 'green']; nr = 3; nb = 5; ng = 2; T = 10; M = 50; expG = 10; }
      cols = [{ name: names[0], n: nr }, { name: names[1], n: nb }, { name: names[2], n: ng }];
      var B = names[1], G = names[2], notB = T - nb, pNot = notB / T, pG = ng / T;
      return {
        q: 'A bag holds ' + bagText(cols) + ' counters. What is ' + Pr('not ' + B) + '? You draw a counter, note its colour and put it back, <b>' + M + '</b> times. How many times do you expect to draw ' + G + '?',
        fig: { manip: { cols: cols, noRead: true } },
        steps: [
          { kind: 'decide', key: 'not-how', type: 'mc', q: 'How do you find ' + Pr('not ' + B) + '?', choices: ['Count the counters that are not ' + B + ', over the total (or 1 − ' + Pr(B) + ')', 'Use the ' + B + ' counters over the total', 'Count the counters that are not ' + B + ', with no fraction'], ans: 0,
            trap: [{ choice: 1, say: 'That is ' + Pr(B) + ', the opposite of what you want.' }, { choice: 2, say: 'A count is not a probability. Put it over the total.' }],
            hint: '"Not ' + B + '" means every other colour.', why: Pr('not ' + B) + ' = 1 − ' + Pr(B) + ': the other colours together.' },
          { kind: 'do', type: 'num', lab: 'Not ' + B + ':', q: 'How many counters are not ' + B + '? (Total: ' + T + ')', ans: [notB], hint: 'Add the counts of the other two colours.', why: en.eq(nr + ' + ' + ng + ' = ' + notB) },
          { kind: 'do', type: 'num', final: 1, lab: Pr('not ' + B) + ' =', q: Pr('not ' + B) + ' = ' + fr(notB, T) + ' = ? ' + askFmt(notB, T), ans: [pNot], show: frl(notB, T),
            trap: [{ v: [nb / T], say: 'That is ' + Pr(B) + '. You want every counter that is NOT ' + B + '.' }, { v: [notB], say: 'That is a count of counters, not a probability. Put it over ' + T + '.' }, { v: [notB / nb], say: 'Divide by the total number of counters, ' + T + '.' }],
            hint: 'Write it over the total, then simplify.', why: en.eq(Pr('not ' + B) + ' = ' + frs(notB, T)) + 'Check: 1 − ' + fr(nb, T) + ' = ' + fr(notB, T) + ' ✓' },
          { kind: 'decide', key: 'expect-how', type: 'mc', q: 'How do you find the expected number of ' + G + ' in ' + M + ' draws?', choices: ['Multiply ' + Pr(G) + ' × ' + M, 'Use ' + Pr(G) + ' itself: that is the expected number', 'Multiply the ' + ng + ' ' + G + ' counters × ' + M], ans: 0,
            trap: [{ choice: 1, say: 'A probability is a share, not a number of draws. Multiply it by the number of draws.' }, { choice: 2, say: 'That would expect ' + ng * M + ' greens from only ' + M + ' draws.' }],
            hint: 'You expect the same share of the draws as the share of the bag.', why: 'Expected count = probability × number of trials.' },
          { kind: 'do', type: 'num', lab: Pr(G) + ' =', q: Pr(G) + ' = ' + fr(ng, T) + ' = ?', ans: [pG], show: frl(ng, T), hint: 'Over the total, then simplify.', why: en.eq(Pr(G) + ' = ' + frs(ng, T)), trap: { v: [ng], say: 'Put the count over the total.' } },
          { kind: 'do', type: 'num', final: 1, lab: 'Expected ' + G + ':', q: frl(ng, T) + ' × ' + M + ' = ?', ans: [expG],
            trap: [{ v: [pG], say: 'That is the probability. The expected count is a number of draws: multiply by ' + M + '.' }, { v: [ng * M], say: 'Multiply the probability, not the count of counters.' }, { v: [ng], say: 'That is the number of ' + G + ' counters in the bag, not draws.' }],
            hint: 'Divide ' + M + ' by the bottom, then multiply by the top.', why: en.eq(frl(ng, T) + ' × ' + M + ' = ' + expG) + 'About ' + expG + ' times, not exactly.' }
        ],
        verify: function () { var L = bagList(cols); return countIn(L, function (x) { return x !== B; }) === notB && Math.abs(pNot * L.length - notB) < 1e-9 && expG * L.length === countIn(L, function (x) { return x === G; }) * M; }
      };
    }
    // level 3: compare the model with observed frequencies
    var fits = R.f() < 0.5, exp, obs, ok = false;
    while (!ok && tries < 300) {
      tries++; names = pickCols(R, 3); M = R.pick([50, 100, 200]);
      var tri = R.pick([[1, 2, 2], [2, 3, 5], [1, 1, 2], [3, 1, 1], [2, 2, 1], [1, 3, 1], [3, 2, 5], [1, 2, 7]]), mult = R.pick([1, 2]);
      cols = names.map(function (nm, i) { return { name: nm, n: tri[i] * mult }; }); T = cols.reduce(function (a, c) { return a + c.n; }, 0);
      exp = cols.map(function (c) { return M * c.n / T; });
      if (!exp.every(function (e) { return e % 1 === 0; })) continue;
      obs = exp.slice();
      if (fits) { var d = R.i(1, Math.max(2, Math.round(M * 0.05))); obs[0] += R.f() < 0.5 ? d : -d; var d2 = R.i(0, Math.max(1, Math.round(M * 0.03))); obs[1] += d2; obs[2] = M - obs[0] - obs[1]; }
      else { var sh = Math.round(M * (0.2 + 0.1 * R.f())), from = R.i(0, 2), to = (from + R.i(1, 2)) % 3; obs[from] -= sh; obs[to] += sh; }
      var maxDiff = Math.max.apply(null, obs.map(function (o, i) { return Math.abs(o - exp[i]); }));
      ok = obs.every(function (o) { return o >= 1; }) && (fits ? maxDiff <= M * 0.08 && obs[0] !== exp[0] : maxDiff >= M * 0.2);
    }
    if (!ok) { names = ['red', 'blue', 'green']; cols = [{ name: 'red', n: 2 }, { name: 'blue', n: 3 }, { name: 'green', n: 5 }]; T = 10; M = 100; exp = [20, 30, 50]; obs = [23, 31, 46]; fits = true; }
    var C0 = cols[0], e0 = exp[0], o0 = obs[0];
    return {
      q: 'A bag is supposed to hold ' + bagText(cols) + ' counters. Jordan draws a counter and puts it back <b>' + M + '</b> times (results below). How many times does the model predict ' + C0.name + '? What is the observed relative frequency of ' + C0.name + '? Does the model fit the results?',
      fig: { manip: { cols: cols, noRead: true, obs: { cap: 'Jordan\'s ' + M + ' draws', n: obs } } },
      steps: [
        { kind: 'decide', key: 'cmp-first', type: 'mc', q: 'What do you work out first?', choices: ['The expected number of ' + C0.name + ' from the model: ' + Pr(C0.name) + ' × ' + M, 'The number of ' + C0.name + ' counters × ' + M, 'The observed count, ' + o0 + ', is the model\'s prediction'], ans: 0,
          trap: [{ choice: 1, say: 'Multiply the probability, not the count of counters.' }, { choice: 2, say: 'The observed count is what happened. The model predicts what should happen on average.' }],
          hint: 'The model gives a probability. Turn it into a number of draws.', why: 'Expected count = probability × number of trials.' },
        { kind: 'do', type: 'num', final: 1, lab: 'Expected ' + C0.name + ':', q: frs(C0.n, T) + ', and ' + frl(C0.n, T) + ' × ' + M + ' = ?', ans: [e0],
          trap: [{ v: [C0.n / T], say: 'That is the probability. Multiply by ' + M + ' to get a count.' }, { v: [o0].filter(function (x) { return x !== e0; }), say: 'That is the observed count. The model\'s prediction comes from the bag.' }, { v: [C0.n * M], say: 'Multiply the probability, not the count of counters.' }],
          hint: 'Probability of ' + C0.name + ' (from the bag) × the number of draws.', why: en.eq(frl(C0.n, T) + ' × ' + M + ' = ' + e0) },
        { kind: 'do', type: 'num', final: 1, lab: 'Observed rel. freq. of ' + C0.name + ':', q: 'Observed relative frequency of ' + C0.name + ' = ' + fr(o0, M) + ' = ? ' + askFmt(o0, M), ans: [o0 / M], show: frl(o0, M),
          trap: [{ v: [C0.n / T].filter(function (x) { return Math.abs(x - o0 / M) > 1e-9; }), say: 'That is the model\'s probability. The observed frequency uses Jordan\'s results.' }, { v: [o0], say: 'That is a count. A relative frequency is a fraction of all ' + M + ' draws.' }],
          hint: 'Times drawn over the number of draws.', why: en.eq(fr(o0, M) + ' = ' + dec(o0 / M)) + 'The model says ' + frl(C0.n, T) + ' = ' + dec(C0.n / T) + '.' },
        { kind: 'decide', key: 'fit-how', type: 'mc', q: 'How do you judge whether the model fits?', choices: ['Compare expected and observed counts for every colour: small gaps are chance, big gaps are not', 'The model is wrong if any count differs at all', 'Observed results always match the model, so it fits'], ans: 0,
          trap: [{ choice: 1, say: 'Random draws almost never match exactly. Small differences are expected.' }, { choice: 2, say: 'They rarely match exactly. Look at how big the differences are.' }],
          hint: 'Think of the simulator: 100 draws never land exactly on the expected counts.', why: 'Chance gives small differences. A big, one-sided gap suggests the model does not describe the bag.' },
        { kind: 'do', type: 'mc', final: 1, q: 'Expected: ' + cols.map(function (c, i) { return c.name + ' ' + exp[i]; }).join(', ') + '. Observed: ' + cols.map(function (c, i) { return c.name + ' ' + obs[i]; }).join(', ') + '. Does the model fit?',
          choices: ['Yes: the differences are small, as chance would give', 'No: the differences are too big to be chance, so the bag is probably not what we were told', 'No: any difference at all means the model is wrong', 'Yes: observed results always match a model exactly'], ans: fits ? 0 : 1,
          trap: (fits ? [{ choice: 1, say: 'Every gap is small (a few draws out of ' + M + '). That is normal chance variation.' }] : [{ choice: 0, say: 'One gap is ' + Math.max.apply(null, obs.map(function (o, i) { return Math.abs(o - exp[i]); })) + ' draws out of ' + M + ': too big for chance.' }]).concat([{ choice: 2, say: 'Random results almost never match a model exactly.' }, { choice: 3, say: 'Observed results vary. They rarely match exactly.' }]),
          hint: 'How many draws off is the biggest gap, out of ' + M + '?', why: cols.map(function (c, i) { return c.name + ': ' + obs[i] + ' vs ' + exp[i]; }).join(' · ') + '. ' + (fits ? 'All close: the model fits, and the gaps are chance.' : 'A gap of ' + Math.max.apply(null, obs.map(function (o, i) { return Math.abs(o - exp[i]); })) + ' is too big for chance: the model probably does not fit.') }
      ],
      verify: function () { var L = bagList(cols); return L.length === T && cols.every(function (c, i) { return exp[i] * T === countIn(L, function (x) { return x === c.name; }) * M; }) && obs.reduce(function (a, b) { return a + b; }, 0) === M; }
    };
  }

  var NB = [{ name: 'red', n: 3 }, { name: 'blue', n: 5 }, { name: 'green', n: 4 }];
  SK[ID] = {
    id: ID, area: 'SP', name: 'Probability models', full: 'Probability models: uniform and non-uniform',
    manip: manip, gen: gen,
    hook: {
      q: 'Bag A has 9 blue counters and 1 red counter. Spinner B is half red and half blue. You win if you get red. Which should you choose?',
      fig: { manip: { cols: [{ name: 'blue', n: 9 }, { name: 'red', n: 1 }] } },
      choices: ['Bag A: it has two colours too', 'Spinner B', 'It makes no difference: both have red and blue'], ans: 1,
      after: 'Spinner B: red is ' + fr(1, 2) + ' there, but only ' + fr(1, 10) + ' in the bag. Having two outcomes does not make them equally likely. A <b>probability model</b> gives each outcome its own probability.'
    },
    notes: [
      { text: 'A <b>probability model</b> lists every outcome with its probability. This bag has 3 red, 5 blue and 4 green counters, 12 in all; the spinner shows the same model.',
        manip: { cols: NB, spinner: true },
        blank: { type: 'type', text: Pr('red') + ' = {{0}} out of {{1}}', ans: [3, 12], no: 'Top: the red counters. Bottom: every counter in the bag.' },
        keep: 'Model for the bag: ' + Pr('red') + ' = ' + fr(3, 12) + ', ' + Pr('blue') + ' = ' + fr(5, 12) + ', ' + Pr('green') + ' = ' + fr(4, 12) + '.' },
      { text: 'Every outcome is in the list exactly once, so the probabilities in a model always add up to the same number.',
        blank: { type: 'type', text: fr(3, 12) + ' + ' + fr(5, 12) + ' + ' + fr(4, 12) + ' = {{0}}', ans: [1], no: '3 + 5 + 4 = 12, and 12 out of 12 is 1.' },
        keep: 'The probabilities in a model add to <b>{{0}}</b>.' },
      { text: 'A model is <b>uniform</b> when every outcome is equally likely. Use + and − to make this bag uniform: the same number of each colour.',
        manip: { cols: NB, edit: true, spinner: true, model: true },
        blank: { type: 'manip', check: function (s) { return s.counts[0] > 0 && s.counts.every(function (n) { return n === s.counts[0]; }); }, ans: 'equal counts', fill: function (m) { m.set({ counts: [4, 4, 4] }); }, no: 'Make the red, blue and green counts all the same (for example 4, 4, 4). Watch the spinner sections become equal.' },
        keep: '<b>Uniform</b> model: every outcome has the same probability (equal counts, equal spinner sections).' },
      { text: 'A spinner is half red, one quarter blue and one quarter green. Is its model uniform?',
        blank: { type: 'choose', choices: ['Yes: it has three outcomes', 'No: red is ' + fr(1, 2) + ' but blue and green are ' + fr(1, 4)], ans: 1, no: 'Uniform needs every outcome to have the same probability.' },
        keep: '<b>Non-uniform</b>: ' + Pr('red') + ' = ' + fr(1, 2) + ', ' + Pr('blue') + ' = ' + Pr('green') + ' = ' + fr(1, 4) + '. Still adds to 1.' },
      { text: '"Not blue" means every counter that is not blue: the 3 red and the 4 green. Back to the 3 red, 5 blue, 4 green bag.',
        blank: { type: 'type', text: Pr('not blue') + ' = {{0}} out of 12', ans: [7], no: '3 red + 4 green = 7 counters are not blue.' },
        keep: Pr('not blue') + ' = ' + fr(7, 12) + ' = 1 − ' + fr(5, 12) + '. So ' + Pr('not ' + v('A')) + ' = 1 − ' + Pr(v('A')) + '.' },
      { text: 'Leo says ' + Pr('not blue') + ' = ' + fr(5, 12) + '. Spot the mistake.',
        blank: { type: 'choose', choices: ['No mistake', 'He used the 5 blue counters. Not blue is the other 7, so it is ' + fr(7, 12) + '.', 'He should write 12 over 5'], ans: 1, no: fr(5, 12) + ' is the chance of blue, the opposite event.' },
        keep: 'Trap: ' + Pr('not blue') + ' is not ' + Pr('blue') + '. Use the other outcomes, or 1 − ' + Pr('blue') + '.' },
      { text: 'You draw and put the counter back 60 times. The <b>expected number</b> of greens is ' + Pr('green') + ' × 60, a count of draws (not a probability).',
        blank: { type: 'type', text: fr(4, 12) + ' × 60 = {{0}} greens', ans: [20], no: fr(4, 12) + ' = ' + fr(1, 3) + ', and ' + fr(1, 3) + ' of 60 is 20.' },
        keep: 'Expected count = probability × trials: ' + fr(1, 3) + ' × 60 = {{0}} greens. Trap: the answer is a count, not ' + fr(1, 3) + '.' },
      { text: 'Now test the model. Press <b>Draw 10</b> and <b>Draw 50</b> until there are at least 100 draws, and compare observed with expected.',
        manip: { cols: NB, draw: true, seed: 4242 },
        blank: { type: 'manip', check: function (s) { return s.draws >= 100; }, ans: '100 draws', fill: function (m) { m.set({ draw: 100 }); }, no: 'Keep drawing until the readout shows at least 100 draws.' },
        keep: 'Observed counts come <b>close</b> to the model but rarely match exactly. A very big gap suggests the model is wrong.' }
    ],
    example: {
      q: 'A bag holds <b>4</b> red, <b>2</b> yellow and <b>6</b> blue counters. Find ' + Pr('not red') + '. You draw and replace a counter <b>30</b> times: how many yellows do you expect?',
      fig: { manip: { cols: [{ name: 'red', n: 4 }, { name: 'yellow', n: 2 }, { name: 'blue', n: 6 }], noRead: true } },
      steps: [
        { type: 'num', q: 'How many counters in all?', ans: [12] },
        { type: 'mc', q: 'How do you find ' + Pr('not red') + '?', choices: ['The 8 counters that are not red, over 12', 'The 4 red counters over 12', 'Just the 8 counters'], ans: 0 },
        { type: 'num', q: Pr('not red') + ' = ' + fr(8, 12) + ' = ? (lowest terms)', ans: [2 / 3] },
        { type: 'num', q: Pr('yellow') + ' = ' + fr(2, 12) + ' = ?', ans: [1 / 6] },
        { type: 'num', q: 'Expected yellows = ' + fr(1, 6) + ' × 30 = ?', ans: [5] }
      ],
      whys: ['', '"Not red" means yellow or blue: 2 + 6 = 8 counters.', '', '', '']
    },
    summaryTitle: 'Probability models'
  };
  (function () { var eq = function (s) { return window.SFA_ENGINE ? window.SFA_ENGINE.eq(s) : '<div class="eqln">' + s + '</div>'; }, w = SK[ID].example.whys;
    w[0] = eq('4 + 2 + 6 = 12'); w[2] = eq(Pr('not red') + ' = ' + fr(8, 12) + ' = ' + fr(2, 3)) + 'Check: 1 − ' + fr(4, 12) + ' = ' + fr(8, 12) + ' ✓'; w[3] = eq(Pr('yellow') + ' = ' + fr(2, 12) + ' = ' + fr(1, 6)); w[4] = eq(fr(1, 6) + ' × 30 = 5') + 'About 5 yellows: a count of draws, not a probability.'; })();
})();
