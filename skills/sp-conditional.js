/* Skill: Conditional probability and independence (sp-conditional).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a two-way table and an area model where
   the student picks the "given" row or column and everything else greys out, so P(A | B) = (count in A and B) ÷ (count
   in B) is read straight from what is left. Independence is checked by comparing P(A | B) with P(A). Guided practice
   in decide / do steps, then On your own. Problems are generated fresh each time; every answer is computed and then
   checked a second, independent way (cross-multiplying the counts, or rebuilding P(A and B) from the answer). */
(function () {
  'use strict';
  var ID = 'sp-conditional';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {};
  var v = function (s) { return '<i class="mv">' + s + '</i>'; };
  var eq = function (h) { return window.SFA_ENGINE && window.SFA_ENGINE.eq ? window.SFA_ENGINE.eq(h) : '<div class="eqln">' + h + '</div>'; };
  var F = function (a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; };
  var P = function (inner) { return v('P') + '(' + inner + ')'; };
  var G = function (a, b) { return P(a + ' | ' + b); };
  var VA = v('A'), VB = v('B');
  function dec(x) { return String(+x.toFixed(4)); }
  function near(a, b) { return Math.abs(a - b) < 1e-9; }
  function pct(x) { return Math.abs(x * 100 - Math.round(x * 100)) < 1e-9 ? dec(x) : '≈ ' + x.toFixed(2); }

  var CSS = [
    '.spcd-manip{margin:10px 0;max-width:600px}',
    '.spcd-paper{background:var(--paper,#FBF7EC);color:#1B1A22;border-radius:12px;padding:12px}',
    '.spcd-cap{font:700 14px var(--ui,system-ui,sans-serif);color:#4A4560;margin:0 0 8px}',
    '.spcd-t{border-collapse:collapse;width:100%;font:600 16px var(--ui,system-ui,sans-serif);color:#1B1A22}',
    '.spcd-t th,.spcd-t td{border:1.5px solid #B9B19A;padding:8px 6px;text-align:center;min-width:64px;transition:background .15s,color .15s}',
    '.spcd-t thead th{background:#EDE6D2}.spcd-t th[scope=row]{background:#EDE6D2;text-align:left}',
    '.spcd-t .tot{background:#F3EEDF;font-weight:800}',
    '.spcd-t .off{background:#E4E1DA !important;color:#7D796F}',
    '.spcd-t .in{background:#E5F0FB}',
    '.spcd-t .den{background:#FFE6A8 !important;box-shadow:inset 0 0 0 2.5px #B86A00;color:#1B1A22}',
    '.spcd-t .q{color:#B0362A;font-weight:800}',
    '.spcd-svg{width:100%;height:auto;display:block;margin-top:10px}',
    '.spcd-r0{fill:#9CC3EA;stroke:#1B1A22;stroke-width:1.5}.spcd-r1{fill:#F5C27A;stroke:#1B1A22;stroke-width:1.5}',
    '.spcd-grey{fill:#D9D6CF;stroke:#A9A598;stroke-width:1.2}',
    '.spcd-frame{fill:none;stroke:#B86A00;stroke-width:3.5}',
    '.spcd-tx{font:700 14px var(--ui,system-ui,sans-serif);fill:#1B1A22;text-anchor:middle;dominant-baseline:central}',
    '.spcd-tx.dim{fill:#77736A}',
    '.spcd-read{font-size:15px;margin-top:6px;min-height:3.2em;line-height:1.6;color:var(--ink,#1B1A22)}',
    '.spcd-btns{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}',
    '.spcd-b{font:600 14px var(--ui,sans-serif);padding:6px 12px;border-radius:10px;border:2px solid #CFC6B2;background:#fff;color:#1B1A22;cursor:pointer}',
    '.spcd-b[aria-pressed=true]{background:#FFF4D6;border-color:#E0A91F}.spcd-b:disabled{opacity:.55;cursor:default}.spcd-b:focus-visible{outline:3px solid #1F5FA8;outline-offset:2px}'
  ].join('\n');
  function css() { if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return; var s = document.createElement('style'); s.id = 'sk-' + ID; s.textContent = CSS; document.head.appendChild(s); }

  /* ---------------- the manipulative: a two-way table and an area model, restricted to the "given" group ----------------
     cfg: { rows: [2 labels], cols: [2 labels], counts: [[a, b], [c, d]], cap, totals (default true), hide: ['10', 'r1',
            'c0', 'n'] (cells shown as ?), area (draw the area model), given: '' | 'r0' | 'r1' | 'c0' | 'c1', probs (false: the readout names the whole but works out no probabilities),
            pick (buttons to choose the given group), still, noRead } */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var still = !!cfg.still, noRead = !!cfg.noRead || still, locked = false;
    var rows = cfg.rows || ['Row 1', 'Row 2'], cols = cfg.cols || ['Col 1', 'Col 2'], K = cfg.counts || [[1, 1], [1, 1]];
    var hide = cfg.hide || [], showTot = cfg.totals !== false, st = { given: still ? '' : (cfg.given || '') };
    var RT = [K[0][0] + K[0][1], K[1][0] + K[1][1]], CT = [K[0][0] + K[1][0], K[0][1] + K[1][1]], N = RT[0] + RT[1];
    function h(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
    var node = h('div', 'spcd-manip'), paper = h('div', 'spcd-paper'); node.appendChild(paper);
    var read = h('div', 'spcd-read'); read.setAttribute('aria-live', 'polite');
    var NS = 'http://www.w3.org/2000/svg';
    function sv(tag, at, txt) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; return e; }
    function lc(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
    function drawTable() {
      var g = st.given, gr = g.charAt(0) === 'r' ? +g.charAt(1) : -1, gc = g.charAt(0) === 'c' ? +g.charAt(1) : -1;
      var t = h('table', 'spcd-t'), thead = h('thead'), tr = h('tr');
      tr.appendChild(h('th', '', ''));
      cols.forEach(function (c, j) { var th = h('th', gr < 0 && gc >= 0 && gc !== j ? 'off' : '', c); th.scope = 'col'; tr.appendChild(th); });
      if (showTot) { var tt = h('th', 'tot', 'Total'); tt.scope = 'col'; tr.appendChild(tt); }
      thead.appendChild(tr); t.appendChild(thead);
      var tb = h('tbody');
      function put(td, key, num) { if (hide.indexOf(key) >= 0) { td.textContent = '?'; td.classList.add('q'); } else td.textContent = String(num); }
      [0, 1].forEach(function (i) {
        var r = h('tr'), th = h('th', gc < 0 && gr >= 0 && gr !== i ? 'off' : '', rows[i]); th.scope = 'row'; r.appendChild(th);
        [0, 1].forEach(function (j) {
          var inG = (gr < 0 && gc < 0) || gr === i || gc === j, td = h('td', g ? (inG ? 'in' : 'off') : '');
          put(td, '' + i + j, K[i][j]); r.appendChild(td);
        });
        if (showTot) { var tdt = h('td', 'tot' + (gr === i ? ' den' : gc >= 0 ? ' off' : gr >= 0 ? ' off' : '')); put(tdt, 'r' + i, RT[i]); r.appendChild(tdt); }
        tb.appendChild(r);
      });
      if (showTot) {
        var rr = h('tr'), th2 = h('th', 'tot', 'Total'); th2.scope = 'row'; rr.appendChild(th2);
        [0, 1].forEach(function (j) { var td = h('td', 'tot' + (gc === j ? ' den' : g ? ' off' : '')); put(td, 'c' + j, CT[j]); rr.appendChild(td); });
        var tdn = h('td', 'tot' + (g ? ' off' : ' den')); put(tdn, 'n', N); rr.appendChild(tdn);
        tb.appendChild(rr);
      }
      t.appendChild(tb); return t;
    }
    // the area model: one strip per group of the "given" variable (rows unless a column is given), split by the other
    function drawArea() {
      var W = 560, H = 190, x0 = 120, x1 = 540, y0 = 34, y1 = 160, g = st.given, byCol = g.charAt(0) === 'c';
      var svg = sv('svg', { 'class': 'spcd-svg', viewBox: '0 0 ' + W + ' ' + H, role: 'img' });
      var other = byCol ? rows : cols;
      // legend: the colours stand for the other variable
      var lx = x0;
      other.forEach(function (nm, k) { svg.appendChild(sv('rect', { x: lx, y: 6, width: 16, height: 16, 'class': 'spcd-r' + k })); var tx = sv('text', { 'class': 'spcd-tx', x: lx + 22, y: 14 }, nm); tx.style.textAnchor = 'start'; svg.appendChild(tx); lx += 34 + nm.length * 8.5; });
      var frame = null, desc = [];
      if (!byCol) {
        var yy = y0;
        [0, 1].forEach(function (i) {
          var hh = (y1 - y0) * RT[i] / N, on = !g || g === 'r' + i, xx = x0;
          var lab = sv('text', { 'class': 'spcd-tx' + (on ? '' : ' dim'), x: x0 - 8, y: yy + hh / 2 }, rows[i]); lab.style.textAnchor = 'end'; svg.appendChild(lab);
          [0, 1].forEach(function (j) {
            var ww = (x1 - x0) * K[i][j] / RT[i];
            svg.appendChild(sv('rect', { x: xx.toFixed(1), y: yy.toFixed(1), width: ww.toFixed(1), height: hh.toFixed(1), 'class': on ? 'spcd-r' + j : 'spcd-grey' }));
            if (ww > 24 && hh > 18 && hide.indexOf('' + i + j) < 0) svg.appendChild(sv('text', { 'class': 'spcd-tx' + (on ? '' : ' dim'), x: (xx + ww / 2).toFixed(1), y: (yy + hh / 2).toFixed(1) }, String(K[i][j])));
            xx += ww;
          });
          if (g === 'r' + i) frame = [x0, yy, x1 - x0, hh];
          desc.push(rows[i] + ': ' + K[i][0] + ' ' + lc(cols[0]) + ', ' + K[i][1] + ' ' + lc(cols[1]) + (on ? '' : ' (greyed out)'));
          yy += hh;
        });
      } else {
        var xx2 = x0;
        [0, 1].forEach(function (j) {
          var ww = (x1 - x0) * CT[j] / N, on = g === 'c' + j, yy2 = y0;
          svg.appendChild(sv('text', { 'class': 'spcd-tx' + (on ? '' : ' dim'), x: (xx2 + ww / 2).toFixed(1), y: y1 + 16 }, cols[j]));
          [0, 1].forEach(function (i) {
            var hh = (y1 - y0) * K[i][j] / CT[j];
            svg.appendChild(sv('rect', { x: xx2.toFixed(1), y: yy2.toFixed(1), width: ww.toFixed(1), height: hh.toFixed(1), 'class': on ? 'spcd-r' + i : 'spcd-grey' }));
            if (ww > 24 && hh > 18 && hide.indexOf('' + i + j) < 0) svg.appendChild(sv('text', { 'class': 'spcd-tx' + (on ? '' : ' dim'), x: (xx2 + ww / 2).toFixed(1), y: (yy2 + hh / 2).toFixed(1) }, String(K[i][j])));
            yy2 += hh;
          });
          if (on) frame = [xx2, y0, ww, y1 - y0];
          desc.push(cols[j] + ': ' + K[0][j] + ' ' + lc(rows[0]) + ', ' + K[1][j] + ' ' + lc(rows[1]) + (on ? '' : ' (greyed out)'));
          xx2 += ww;
        });
      }
      if (frame) svg.appendChild(sv('rect', { 'class': 'spcd-frame', x: frame[0].toFixed(1), y: frame[1].toFixed(1), width: frame[2].toFixed(1), height: frame[3].toFixed(1) }));
      svg.setAttribute('aria-label', 'Area model. ' + desc.join('. ') + '.');
      return svg;
    }
    function draw() {
      paper.innerHTML = '';
      if (cfg.cap) paper.appendChild(h('div', 'spcd-cap', cfg.cap));
      paper.appendChild(drawTable());
      if (cfg.area) paper.appendChild(drawArea());
      bs.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.g === st.given ? 'true' : 'false'); b.disabled = locked; });
      if (noRead) { read.innerHTML = ''; return; }
      var g = st.given, msg;
      if (cfg.probs === false) {
        read.innerHTML = !g ? '<b>Everyone counts</b>: ' + N + ' in all.' : g.charAt(0) === 'r' ? '<b>Given ' + lc(rows[+g.charAt(1)]) + '</b>: only the ' + RT[+g.charAt(1)] + ' in that row count. Everyone else is greyed out.' : '<b>Given ' + lc(cols[+g.charAt(1)]) + '</b>: only the ' + CT[+g.charAt(1)] + ' in that column count. Everyone else is greyed out.';
        return;
      }
      if (!g) msg = '<b>Everyone counts</b>: ' + N + ' in all. ' + P(lc(cols[0])) + ' = ' + CT[0] + ' ÷ ' + N + ' = ' + pct(CT[0] / N) + ' · ' + P(lc(rows[0])) + ' = ' + RT[0] + ' ÷ ' + N + ' = ' + pct(RT[0] / N);
      else if (g.charAt(0) === 'r') { var i = +g.charAt(1); msg = '<b>Given ' + lc(rows[i]) + '</b>: only the ' + RT[i] + ' in that row count. ' + [0, 1].map(function (j) { return G(lc(cols[j]), lc(rows[i])) + ' = ' + K[i][j] + ' ÷ ' + RT[i] + ' = ' + pct(K[i][j] / RT[i]); }).join(' · '); }
      else { var j = +g.charAt(1); msg = '<b>Given ' + lc(cols[j]) + '</b>: only the ' + CT[j] + ' in that column count. ' + [0, 1].map(function (i2) { return G(lc(rows[i2]), lc(cols[j])) + ' = ' + K[i2][j] + ' ÷ ' + CT[j] + ' = ' + pct(K[i2][j] / CT[j]); }).join(' · '); }
      read.innerHTML = msg;
    }
    var btns = h('div', 'spcd-btns'), bs = [];
    if (cfg.pick && !still) [['', 'Everyone'], ['r0', 'Given: ' + rows[0]], ['r1', 'Given: ' + rows[1]], ['c0', 'Given: ' + cols[0]], ['c1', 'Given: ' + cols[1]]].forEach(function (x) {
      var b = h('button', 'spcd-b', x[1]); b.type = 'button'; b.dataset.g = x[0]; b.onclick = function () { set({ given: x[0] }); }; btns.appendChild(b); bs.push(b);
    });
    if (bs.length) node.appendChild(btns);
    if (!noRead) node.appendChild(read);
    function set(o) { if (locked) return; if (o.given != null) st.given = o.given; draw(); }
    draw();
    return { node: node, get: function () { return { given: st.given }; }, set: set, lock: function () { locked = true; draw(); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): a table with totals: P(column | row) or P(row | column), by restricting to the given group.
     level 2 (Developed): no totals: P(A | B), then P(A), then decide whether the two variables are independent.
     level 3 (Deep, stretch): no table: P(A | B) = P(A and B) ÷ P(B), or P(A and B) = P(A | B) × P(B), and independence. */
  var CTX = [
    { rows: ['7th grade', '8th grade'], cols: ['Soccer', 'Basketball'], cap: 'Favourite sport', rv: 'grade', cv: 'favourite sport', who: 'student' },
    { rows: ['Has a pet', 'No pet'], cols: ['Walks to school', 'Rides to school'], cap: 'Pets and getting to school', rv: 'having a pet', cv: 'how they get to school', who: 'student' },
    { rows: ['Plays an instrument', 'No instrument'], cols: ['Likes math best', 'Likes art best'], cap: 'Music and favourite subject', rv: 'playing an instrument', cv: 'favourite subject', who: 'student' },
    { rows: ['Morning', 'Afternoon'], cols: ['Ordered juice', 'Ordered water'], cap: 'Café orders', rv: 'time of day', cv: 'drink', who: 'customer' }
  ];
  var D = [10, 20, 25, 40, 50, 100];   // totals that divide 100, so every probability is a short decimal
  function lc(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
  var STORY = [
    { A: 'a student is in the choir', B: 'a student plays an instrument' },
    { A: 'it rains in the afternoon', B: 'the morning is cloudy' },
    { A: 'a customer buys a drink', B: 'a customer buys a sandwich' },
    { A: 'a player scores a goal', B: 'the player starts the game' }
  ];
  function gen(level, R) {
    var cx = R.pick(CTX), K, i, j, a, tries = 0;
    if (level === 1) {
      var byRow = R.f() < 0.6, T1, T2, x, y;
      do {
        T1 = R.pick([10, 20, 25, 40, 50]); T2 = R.pick([10, 20, 25, 40, 50]); x = R.i(2, T1 - 2); y = R.i(2, T2 - 2); tries++;
        K = byRow ? [[x, T1 - x], [y, T2 - y]] : [[x, y], [T1 - x, T2 - y]];
        i = R.i(0, 1); j = R.i(0, 1);
        var Rt = K[i][0] + K[i][1], Ct = K[0][j] + K[1][j], N0 = T1 + T2, cell = K[i][j];
        var den = byRow ? Rt : Ct, other = byRow ? Ct : Rt;
      } while (tries < 200 && (near(cell / den, cell / N0) || near(cell / den, cell / other) || other === den));
      var Nn = K[0][0] + K[0][1] + K[1][0] + K[1][1], ans = cell / den;
      var gName = byRow ? lc(cx.rows[i]) : lc(cx.cols[j]), eName = byRow ? lc(cx.cols[j]) : lc(cx.rows[i]);
      var gKind = byRow ? 'row' : 'column', oKind = byRow ? 'column' : 'row';
      return {
        q: 'A ' + cx.who + ' is picked at random from the table. Find ' + G(eName, gName) + ': the probability of <b>' + eName + '</b>, given <b>' + gName + '</b>. (A fraction or a decimal.)',
        fig: { manip: { rows: cx.rows, cols: cx.cols, counts: K, cap: cx.cap, noRead: true } },
        steps: [
          { kind: 'decide', key: 'cp-whole', type: 'mc', q: 'The condition is "given ' + gName + '". Who counts now?', choices: ['Only the ' + gName + ' ' + gKind + ': ' + den, 'Everyone in the table: ' + Nn, 'Only the ' + eName + ' ' + oKind + ': ' + other], ans: 0,
            trap: [{ choice: 1, say: '"Given ' + gName + '" shrinks the whole to that group only.' }, { choice: 2, say: 'That swaps the two parts. The group after the bar | is the whole.' }],
            hint: 'The part after the bar | is what you already know about the ' + cx.who + '.', why: 'Given ' + gName + ': grey out everything else. The whole is ' + den + '.' },
          { kind: 'do', type: 'num', lab: 'Both =', raw: true, q: 'Of those ' + den + ', how many are also in the ' + eName + ' ' + oKind + '?', ans: [cell], hint: 'Find the cell where the ' + gName + ' ' + gKind + ' and the ' + eName + ' ' + oKind + ' meet.',
            why: cell + ' are both ' + gName + ' and ' + eName + '.', trap: { v: [other], say: 'That is the whole ' + eName + ' ' + oKind + '. Keep only the ' + gName + ' ones.' } },
          { kind: 'do', type: 'num', final: 1, lab: G(eName, gName) + ' =', raw: true, q: G(eName, gName) + ' = ' + cell + ' ÷ ' + den + ' = ?', ans: [ans], hint: 'Both ÷ the given group.',
            why: eq(G(eName, gName) + ' = ' + F(cell, den)) + eq(G(eName, gName) + ' = ' + dec(ans)),
            trap: [{ v: [cell / Nn].filter(function (z) { return !near(z, ans); }), say: 'You divided by everyone. Given ' + gName + ', divide by the ' + den + ' ' + gName + ' only.' }, { v: [cell / other].filter(function (z) { return !near(z, ans); }), say: 'That is ' + G(gName, eName) + ': the bar is the wrong way round.' }] }
        ],
        verify: function () { var tot = byRow ? K[i][0] + K[i][1] : K[0][j] + K[1][j]; return Math.abs(ans * tot - K[i][j]) < 1e-9 && tot === den && K.every(function (r) { return r.every(function (z) { return z >= 2; }); }); }
      };
    }
    if (level === 2) {
      var indep = R.f() < 0.45, R1, N2, a2, c2, p;
      do {
        tries++; R1 = R.pick([10, 20, 25, 40, 50]); N2 = R.pick(D.filter(function (z) { return z >= R1 + 10; }));
        if (indep) { p = R.pick([0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8]); a2 = p * R1; c2 = p * (N2 - R1); }
        else { a2 = R.i(2, R1 - 2); c2 = R.i(2, N2 - R1 - 2); }
      } while (tries < 300 && (Math.abs(a2 - Math.round(a2)) > 1e-9 || Math.abs(c2 - Math.round(c2)) > 1e-9 || a2 < 2 || c2 < 2 || R1 - a2 < 2 || N2 - R1 - c2 < 2 ||
        (!indep && Math.abs(a2 / R1 - (a2 + c2) / N2) < 0.1) || (indep && Math.abs(a2 / R1 - (a2 + c2) / N2) > 1e-9)));
      if (tries >= 300) { indep = true; R1 = 20; N2 = 50; a2 = 8; c2 = 12; }
      a2 = Math.round(a2); c2 = Math.round(c2);
      i = R.i(0, 1); j = R.i(0, 1);
      var oi = 1 - i, oj = 1 - j, R2 = N2 - R1;
      K = [[0, 0], [0, 0]]; K[i][j] = a2; K[i][oj] = R1 - a2; K[oi][j] = c2; K[oi][oj] = R2 - c2;
      var gN = lc(cx.rows[i]), eN = lc(cx.cols[j]), pAB = a2 / R1, pA = (a2 + c2) / N2;
      var C1 = a2 + c2, ind = near(pAB, pA);
      var ownCh = ['Yes, independent: the condition doesn\'t change the chance', 'No, not independent: the condition changes the chance', 'No: a ' + cx.who + ' can be in both groups, so they can\'t be independent'];
      return {
        q: 'Find ' + G(eN, gN) + ' and ' + P(eN) + '. Are ' + cx.rv + ' and ' + cx.cv + ' independent?',
        fig: { manip: { rows: cx.rows, cols: cx.cols, counts: K, cap: cx.cap, totals: false, noRead: true } },
        steps: [
          { kind: 'decide', key: 'cp-whole', type: 'mc', q: 'For ' + G(eN, gN) + ', who counts?', choices: ['Only the ' + gN + ' row', 'Everyone in the table', 'Only the ' + eN + ' column'], ans: 0,
            trap: [{ choice: 1, say: '"Given ' + gN + '" means only that row counts.' }, { choice: 2, say: 'That would be ' + G(gN, eN) + ': the bar is the wrong way round.' }],
            hint: 'The part after the bar | is the whole.', why: 'Given ' + gN + ': only that row counts.' },
          { kind: 'do', type: 'num', lab: cx.rows[i] + ' total =', raw: true, q: cx.rows[i] + ' row total = ' + K[i][0] + ' + ' + K[i][1] + ' = ?', ans: [R1], hint: 'Add across the row.', why: eq(K[i][0] + ' + ' + K[i][1] + ' = ' + R1),
            trap: { v: [C1].filter(function (z) { return z !== R1; }), say: 'That adds down a column. Add across the row.' } },
          { kind: 'do', type: 'num', final: 1, lab: G(eN, gN) + ' =', raw: true, q: G(eN, gN) + ' = ' + a2 + ' ÷ ' + R1 + ' = ?', ans: [pAB], hint: 'Both ÷ the row total.',
            why: eq(G(eN, gN) + ' = ' + F(a2, R1)) + eq(G(eN, gN) + ' = ' + dec(pAB)),
            trap: [{ v: [a2 / N2].filter(function (z) { return !near(z, pAB); }), say: 'You divided by everyone. Only the ' + gN + ' row counts.' }, { v: [a2 / C1].filter(function (z) { return !near(z, pAB); }), say: 'That is ' + G(gN, eN) + '. Divide by the row total.' }] },
          { kind: 'do', type: 'num', final: 1, lab: P(eN) + ' =', raw: true, q: 'Now with no condition: ' + P(eN) + ' = (' + a2 + ' + ' + c2 + ') ÷ ' + N2 + ' = ?', ownq: 'With no condition:', ans: [pA], hint: 'Everyone counts: the ' + eN + ' column total ÷ the grand total, ' + N2 + '.',
            why: eq(P(eN) + ' = ' + F(C1, N2)) + eq(P(eN) + ' = ' + dec(pA)),
            trap: { v: [C1 / R1, a2 / N2].filter(function (z) { return !near(z, pA); }), say: 'With no condition, divide the whole ' + eN + ' column by everyone, ' + N2 + '.' } },
          { kind: 'decide', key: 'cp-indep', type: 'mc', q: 'How do you check whether they are independent?', choices: ['Compare ' + G(eN, gN) + ' with ' + P(eN), 'Check whether any cell is 0', 'Compare the two counts in the ' + eN + ' column'], ans: 0,
            trap: [{ choice: 1, say: 'A 0 cell means the events can\'t happen together (mutually exclusive). That is not the same as independent.' }, { choice: 2, say: 'The groups can be different sizes, so compare probabilities, not counts.' }],
            hint: 'Independent means the condition makes no difference.', why: 'Independent when ' + G(VA, VB) + ' = ' + P(VA) + ': knowing ' + VB + ' doesn\'t change the chance of ' + VA + '.' },
          { kind: 'do', type: 'mc', final: 1, q: dec(pAB) + ' and ' + dec(pA) + ': are ' + cx.rv + ' and ' + cx.cv + ' independent?', ownq: 'Are ' + cx.rv + ' and ' + cx.cv + ' independent?', choices: ownCh, ans: ind ? 0 : 1,
            trap: [ind ? { choice: 1, say: 'The two probabilities are equal, so the condition makes no difference.' } : { choice: 0, say: 'The two probabilities are different, so the condition does change the chance.' }, { choice: 2, say: 'Being in both groups is fine. Independent means the condition doesn\'t change the probability.' }],
            hint: 'Equal → independent. Different → not independent.', why: ind ? eq(G(eN, gN) + ' = ' + P(eN)) + 'Both are ' + dec(pA) + ', so they are independent.' : eq(G(eN, gN) + ' ≠ ' + P(eN)) + dec(pAB) + ' is not ' + dec(pA) + ', so they are not independent.' }
        ],
        verify: function () { var n = K[0][0] + K[0][1] + K[1][0] + K[1][1], rt = K[i][0] + K[i][1], ct = K[0][j] + K[1][j]; return n === N2 && rt === R1 && near(pAB * rt, K[i][j]) && ((K[i][j] * n === rt * ct) === ind) && K.every(function (r) { return r.every(function (z) { return z >= 2; }); }); }
      };
    }
    // level 3: no table
    var sy = R.pick(STORY), pB, pAgB, pAB3, pA3, ind3 = R.f() < 0.4, findAnd = R.f() < 0.4;
    do {
      tries++; pB = R.pick([0.2, 0.25, 0.4, 0.5, 0.6, 0.8]); pAgB = R.pick([0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.7, 0.75, 0.8, 0.9]);
      pAB3 = Math.round(pB * pAgB * 10000) / 10000;
      pA3 = ind3 ? pAgB : Math.round((pAgB + R.pick([-0.3, -0.2, -0.1, 0.1, 0.2, 0.3])) * 100) / 100;
    } while (tries < 300 && (pA3 <= 0.05 || pA3 >= 0.95 || near(pAB3, pB) || near(pAB3 / pA3, pAgB) && !ind3 || near(pA3, pB) || near(pAgB, pB) || near(pAB3, pA3) || pAB3 > Math.min(pA3, pB) || pA3 + pB - pAB3 > 1));
    var defs = 'Let ' + VA + ' = ' + sy.A + ' and ' + VB + ' = ' + sy.B + '. ';
    var c3 = ['Yes, independent: ' + G(VA, VB) + ' = ' + P(VA), 'No, not independent: ' + G(VA, VB) + ' ≠ ' + P(VA), 'No: ' + VA + ' and ' + VB + ' can happen together, so they can\'t be independent'];
    var indSteps = [
      { kind: 'decide', key: 'cp-indep', type: 'mc', q: 'How do you check whether ' + VA + ' and ' + VB + ' are independent?', choices: ['Compare ' + G(VA, VB) + ' with ' + P(VA), 'Check whether ' + P(VA + ' and ' + VB) + ' = 0', 'Compare ' + P(VA) + ' with ' + P(VB)], ans: 0,
        trap: [{ choice: 1, say: 'That tests mutually exclusive (can\'t happen together), which is not the same as independent.' }, { choice: 2, say: 'Two events can have different probabilities and still be independent.' }],
        hint: 'Does knowing ' + VB + ' change the chance of ' + VA + '?', why: 'Independent when ' + G(VA, VB) + ' = ' + P(VA) + '.' },
      { kind: 'do', type: 'mc', final: 1, q: G(VA, VB) + ' = ' + dec(pAgB) + ' and ' + P(VA) + ' = ' + dec(pA3) + '. Are ' + VA + ' and ' + VB + ' independent?', ownq: 'Are ' + VA + ' and ' + VB + ' independent?', choices: c3, ans: ind3 ? 0 : 1,
        trap: [ind3 ? { choice: 1, say: 'They are equal, so knowing ' + VB + ' makes no difference.' } : { choice: 0, say: dec(pAgB) + ' and ' + dec(pA3) + ' are different, so knowing ' + VB + ' does change the chance.' }, { choice: 2, say: 'Happening together is allowed. Independent is about whether ' + VB + ' changes the chance of ' + VA + '.' }],
        hint: 'Equal → independent.', why: ind3 ? eq(G(VA, VB) + ' = ' + P(VA)) + 'Both are ' + dec(pA3) + ': independent.' : eq(G(VA, VB) + ' ≠ ' + P(VA)) + dec(pAgB) + ' ≠ ' + dec(pA3) + ': not independent.' }
    ];
    if (findAnd) {
      return {
        q: defs + G(VA, VB) + ' = ' + dec(pAgB) + ', ' + P(VB) + ' = ' + dec(pB) + ' and ' + P(VA) + ' = ' + dec(pA3) + '. Find ' + P(VA + ' and ' + VB) + '. Are ' + VA + ' and ' + VB + ' independent?',
        steps: [
          { kind: 'decide', key: 'cp-and', type: 'mc', q: 'Which equation gives ' + P(VA + ' and ' + VB) + '?', choices: [P(VA + ' and ' + VB) + ' = ' + G(VA, VB) + ' × ' + P(VB), P(VA + ' and ' + VB) + ' = ' + G(VA, VB) + ' ÷ ' + P(VB), P(VA + ' and ' + VB) + ' = ' + G(VA, VB) + ' + ' + P(VB)], ans: 0,
            trap: [{ choice: 1, say: G(VA, VB) + ' = ' + P(VA + ' and ' + VB) + ' ÷ ' + P(VB) + ', so multiply both sides by ' + P(VB) + '.' }, { choice: 2, say: 'Probabilities of "and" never come from adding.' }],
            hint: 'Start from ' + G(VA, VB) + ' = ' + F(P(VA + ' and ' + VB), P(VB)) + ' and undo the division.', why: eq(G(VA, VB) + ' = ' + F(P(VA + ' and ' + VB), P(VB))) + eq(P(VA + ' and ' + VB) + ' = ' + G(VA, VB) + ' × ' + P(VB)) },
          { kind: 'do', type: 'num', final: 1, lab: P(VA + ' and ' + VB) + ' =', raw: true, q: P(VA + ' and ' + VB) + ' = ' + dec(pAgB) + ' × ' + dec(pB) + ' = ?', ans: [pAB3], hint: 'Multiply the decimals.',
            why: eq(P(VA + ' and ' + VB) + ' = ' + dec(pAgB) + ' × ' + dec(pB)) + eq(P(VA + ' and ' + VB) + ' = ' + dec(pAB3)),
            trap: [{ v: [Math.round(pAgB / pB * 1000) / 1000].filter(function (z) { return !near(z, pAB3); }), say: 'You divided. Multiply ' + G(VA, VB) + ' by ' + P(VB) + '.' }, { v: [Math.round(pA3 * pB * 1000) / 1000].filter(function (z) { return !near(z, pAB3); }), say: 'Use ' + G(VA, VB) + ', not ' + P(VA) + ': the events may not be independent.' }] }
        ].concat(indSteps),
        verify: function () { return Math.abs(pAB3 / pB - pAgB) < 1e-9 && (near(pAgB, pA3) === ind3); }
      };
    }
    return {
      q: defs + P(VA + ' and ' + VB) + ' = ' + dec(pAB3) + ', ' + P(VB) + ' = ' + dec(pB) + ' and ' + P(VA) + ' = ' + dec(pA3) + '. Find ' + G(VA, VB) + '. Are ' + VA + ' and ' + VB + ' independent?',
      steps: [
        { kind: 'decide', key: 'cp-formula', type: 'mc', q: 'Which formula gives ' + G(VA, VB) + '?', choices: [G(VA, VB) + ' = ' + F(P(VA + ' and ' + VB), P(VB)), G(VA, VB) + ' = ' + F(P(VA + ' and ' + VB), P(VA)), G(VA, VB) + ' = ' + P(VA) + ' × ' + P(VB)], ans: 0,
          trap: [{ choice: 1, say: 'Dividing by ' + P(VA) + ' gives ' + G(VB, VA) + '. The given event, ' + VB + ', goes on the bottom.' }, { choice: 2, say: 'That only works for independent events, and finds ' + P(VA + ' and ' + VB) + ' anyway.' }],
          hint: 'Like the table: both ÷ the given group.', why: eq(G(VA, VB) + ' = ' + F(P(VA + ' and ' + VB), P(VB))) },
        { kind: 'do', type: 'num', final: 1, lab: G(VA, VB) + ' =', raw: true, q: G(VA, VB) + ' = ' + dec(pAB3) + ' ÷ ' + dec(pB) + ' = ?', ans: [pAgB], hint: 'Divide. Multiplying both by 100 first can help.',
          why: eq(G(VA, VB) + ' = ' + F(dec(pAB3), dec(pB))) + eq(G(VA, VB) + ' = ' + dec(pAgB)),
          trap: [{ v: [pAB3 / pA3].filter(function (z) { return !near(z, pAgB); }), say: 'That divides by ' + P(VA) + ', which gives ' + G(VB, VA) + '. Divide by ' + P(VB) + '.' }, { v: [pAB3].filter(function (z) { return !near(z, pAgB); }), say: 'That is ' + P(VA + ' and ' + VB) + '. Now divide by ' + P(VB) + '.' }] }
      ].concat(indSteps),
      verify: function () { return Math.abs(pAgB * pB - pAB3) < 1e-9 && (near(pAgB, pA3) === ind3) && pAB3 <= Math.min(pA3, pB) + 1e-9; }
    };
  }

  var NOTE = { rows: ['7th grade', '8th grade'], cols: ['Soccer', 'Basketball'], counts: [[5, 20], [15, 10]], cap: 'Favourite sport: 50 students' };
  function nt(extra) { var o = JSON.parse(JSON.stringify(NOTE)); for (var k in extra) o[k] = extra[k]; return o; }
  SK[ID] = {
    id: ID, area: 'SP', name: 'Conditional probability', full: 'Conditional probability and independence',
    manip: manip, gen: gen,
    hook: {
      q: 'A class has 30 students, and 12 of them play soccer. The 10 students in the chess club are in the class too, and 8 of them play soccer. You pick a <b>chess club member</b> at random. What is the chance they play soccer?',
      choices: ['12 out of 30', '8 out of 10', '8 out of 30', '12 out of 10'], ans: 1,
      after: '8 out of 10. Knowing the student is in the chess club shrinks the whole to just those 10 people. That is a <b>conditional probability</b>: the probability of one thing, given another.'
    },
    notes: [
      { text: G('soccer', '8th grade') + ' means "the probability of soccer, <b>given</b> the student is in 8th grade". Press <b>Given: 8th grade</b>.',
        manip: nt({ pick: true, area: true }),
        blank: { type: 'manip', check: function (s) { return s.given === 'r1'; }, fill: function (m) { m.set({ given: 'r1' }); }, ans: 'Given: 8th grade', no: 'Press the button "Given: 8th grade" under the table.' },
        keep: G(VA, VB) + ': the probability of ' + VA + ', <b>given</b> ' + VB + '. The bar | reads "given".' },
      { text: 'Everyone outside 8th grade is greyed out: only the 25 8th graders count. Of them, 15 prefer soccer.',
        manip: nt({ given: 'r1', area: true, probs: false }),
        blank: { type: 'type', text: G('soccer', '8th grade') + ' = 15 ÷ {{0}} = {{1}}', ans: [25, 0.6], no: 'Divide by the 8th graders only: 15 ÷ 25 = 0.6.' },
        keep: 'Given 8th grade: 15 ÷ {{0}} = {{1}}.' },
      { text: 'So for any events, what goes on the bottom of ' + G(VA, VB) + '?',
        blank: { type: 'choose', choices: [G(VA, VB) + ' = ' + F('count in both ' + VA + ' and ' + VB, 'count in ' + VB), G(VA, VB) + ' = ' + F('count in both ' + VA + ' and ' + VB, 'grand total'), G(VA, VB) + ' = ' + F('count in both ' + VA + ' and ' + VB, 'count in ' + VA)], ans: 0, no: 'The given event, ' + VB + ', is the new whole, so its count goes on the bottom.' },
        keep: '<div class="eqbox">' + G(VA, VB) + ' = ' + F('count in ' + VA + ' and ' + VB, 'count in ' + VB) + '</div>' },
      { text: 'Now press <b>Given: Soccer</b>. The area model keeps only the soccer strip. What share of it is 8th grade?',
        manip: nt({ pick: true, area: true, probs: false }),
        blank: { type: 'type', text: G('8th grade', 'soccer') + ' = 15 ÷ 20 = {{0}}', ans: [0.75], no: 'Only the 20 soccer fans count now: 15 ÷ 20 = 0.75.' },
        keep: 'Given soccer: ' + G('8th grade', 'soccer') + ' = 15 ÷ 20 = {{0}}.' },
      { text: 'Zara says ' + G('8th grade', 'soccer') + ' and ' + G('soccer', '8th grade') + ' are the same thing. True or false?',
        blank: { type: 'choose', choices: ['True', 'False: 0.75 is not 0.6. The given part decides which whole you divide by.'], ans: 1, no: 'One divides by the 20 soccer fans, the other by the 25 8th graders.' },
        keep: 'Trap: ' + G(VA, VB) + ' ≠ ' + G(VB, VA) + '. Swap them and the whole changes.' },
      { text: 'Leo finds ' + G('soccer', '8th grade') + ' = 15 ÷ 50 = 0.3. Spot the mistake.',
        blank: { type: 'choose', choices: ['No mistake', 'He divided by everyone. Given 8th grade, divide by the 25 8th graders.', 'He should divide 50 by 15'], ans: 1, no: '"Given 8th grade" means only the 8th grade row counts.' },
        keep: 'Trap: don\'t divide by the grand total. That is ' + P('8th grade and soccer') + '.' },
      { text: '<b>Independent</b> means knowing ' + VB + ' doesn\'t change the chance of ' + VA + ': ' + G(VA, VB) + ' = ' + P(VA) + '. Here ' + P('soccer') + ' = 20 ÷ 50 = 0.4, but ' + G('soccer', '8th grade') + ' = 0.6.',
        blank: { type: 'choose', choices: ['Not independent: 0.6 ≠ 0.4, so knowing the grade changes the chance', 'Independent: both are about soccer', 'You can\'t tell without more students'], ans: 0, no: 'Compare the two probabilities. They are different, so grade matters.' },
        keep: '<b>Independent</b> ⇔ ' + G(VA, VB) + ' = ' + P(VA) + '. Grade and sport: 0.6 ≠ 0.4 → not independent.' },
      { text: 'Another class: ' + P('soccer') + ' = 15 ÷ 50 = 0.3. Press <b>Given: 7th grade</b> and find ' + G('soccer', '7th grade') + '.',
        manip: { rows: ['7th grade', '8th grade'], cols: ['Soccer', 'Basketball'], counts: [[6, 14], [9, 21]], cap: 'Another class: 50 students', pick: true, area: true, probs: false },
        blank: { type: 'type', text: G('soccer', '7th grade') + ' = 6 ÷ 20 = {{0}}', ans: [0.3], no: 'Only the 20 7th graders count: 6 ÷ 20 = 0.3.' },
        keep: 'Same as ' + P('soccer') + ' = 0.3, so here grade and sport are <b>independent</b> ({{0}} = 0.3).' },
      { text: '"Mutually exclusive" events can\'t happen together. True or false: mutually exclusive events are independent.',
        blank: { type: 'choose', choices: ['True', 'False: if they can\'t happen together, knowing one happened makes the other impossible, so the chance changes'], ans: 1, no: 'If ' + VB + ' happened, ' + VA + ' can\'t: ' + G(VA, VB) + ' = 0, which is not ' + P(VA) + '.' },
        keep: 'Trap: independent is <b>not</b> the same as mutually exclusive.' }
    ],
    example: {
      q: 'Find ' + G('walks', 'has a pet') + '. Are having a pet and walking to school independent?',
      fig: { manip: { rows: ['Has a pet', 'No pet'], cols: ['Walks to school', 'Rides to school'], counts: [[12, 8], [18, 12]], cap: 'Pets and getting to school', totals: false, noRead: true } },
      steps: [
        { type: 'mc', q: 'Given "has a pet": who counts?', choices: ['Only the Has a pet row', 'Everyone', 'Only the Walks column'], ans: 0 },
        { type: 'num', lab: G('walks', 'has a pet') + ' =', q: G('walks', 'has a pet') + ' = 12 ÷ (12 + 8) = ?', ans: [0.6] },
        { type: 'num', lab: P('walks') + ' =', q: 'With no condition: ' + P('walks') + ' = (12 + 18) ÷ 50 = ?', ans: [0.6] },
        { type: 'mc', q: 'How do you check independence?', choices: ['Compare ' + G('walks', 'has a pet') + ' with ' + P('walks'), 'Look for a 0 in the table', 'Compare 12 and 18'], ans: 0 },
        { type: 'mc', q: 'Are they independent?', choices: ['Yes: having a pet doesn\'t change the chance of walking', 'No: more students without pets walk (18 vs 12)', 'No: a student can have a pet and walk'], ans: 0 }
      ],
      whys: ['', '', '', '', '']
    },
    summaryTitle: 'Conditional probability and independence'
  };
  (function () {
    var w = SK[ID].example.whys;
    w[0] = 'The part after the bar is the whole: the 12 + 8 = 20 pet owners.';
    w[1] = eq(G('walks', 'has a pet') + ' = ' + F(12, 20)) + eq(G('walks', 'has a pet') + ' = 0.6');
    w[2] = eq(P('walks') + ' = ' + F(30, 50)) + eq(P('walks') + ' = 0.6');
    w[3] = 'Independent when the condition makes no difference: ' + G(VA, VB) + ' = ' + P(VA) + '.';
    w[4] = '0.6 = 0.6, so they are independent. Comparing 18 and 12 is unfair: the groups have 30 and 20 students.';
  })();
})();
