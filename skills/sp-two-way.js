/* Skill: Two-way tables and relative frequency (sp-two-way).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a card-sorting two-way table, guided
   practice in decide / do steps, then On your own. Problems are generated fresh each time; every answer is computed
   and then checked a second way before it is used. */
(function () {
  'use strict';
  var ID = 'sp-two-way';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var fr = function (a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; };
  function dec(x) { return String(+x.toFixed(4)); }

  var CSS = [
    '.stw-manip{margin:10px 0;max-width:600px}',
    '.stw-paper{background:var(--paper,#FBF7EC);color:#1B1A22;border-radius:12px;padding:12px;overflow-x:auto}',
    '.stw-cap{font:700 14px var(--ui,system-ui,sans-serif);color:#4A4560;margin:0 0 8px}',
    '.stw-t{border-collapse:collapse;width:100%;font:600 16px var(--ui,system-ui,sans-serif);color:#1B1A22}',
    '.stw-t th,.stw-t td{border:1.5px solid #B9B19A;padding:8px 6px;text-align:center;min-width:64px}',
    '.stw-t thead th{background:#EDE6D2}',
    '.stw-t th[scope=row]{background:#EDE6D2;text-align:left}',
    '.stw-t .tot{background:#F3EEDF;font-weight:800}',
    '.stw-t .den{background:#FFE6A8;box-shadow:inset 0 0 0 2.5px #B86A00}',
    '.stw-t .q{color:#B0362A;font-weight:800}',
    '.stw-cell{font:inherit;width:100%;min-height:44px;border:2px dashed #9C93B8;border-radius:8px;background:#FFFFFF;color:#1B1A22;cursor:pointer}',
    '.stw-cell:hover,.stw-cell:focus{border-color:#6B33B8;outline:none;background:#F2EAFF}',
    '.stw-cell.bad{border-color:#B0362A;background:#FDE3E0}',
    '.stw-rf{display:block;font-size:12px;color:#5A5470;font-weight:600;margin-top:2px}',
    '.stw-card{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:0 0 10px;font:600 15px var(--ui,system-ui,sans-serif)}',
    '.stw-chip{display:inline-block;background:#FFFFFF;border:2px solid #6B33B8;border-radius:10px;padding:6px 12px;color:#1B1A22;box-shadow:0 2px 0 #6B33B8}',
    '.stw-pile{color:#4A4560;font-size:13px}',
    '.stw-read{font-size:15px;margin-top:6px;min-height:1.3em}',
    '.stw-btns{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}',
    '.stw-btns .btn[aria-pressed=true]{outline:2px solid var(--marquee,#FFC94A)}'
  ].join('\n');
  function css() { if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return; var s = document.createElement('style'); s.id = 'sk-' + ID; s.textContent = CSS; document.head.appendChild(s); }

  /* ---------------- the manipulative: a two-way table, filled by sorting cards ----------------
     cfg: { rows: [2 labels], cols: [2 labels], counts: [[a, b], [c, d]], cap (a caption), cards (start empty and sort a
            shuffled deck into the cells), totals (show the total row and column, default true), view: 'count' | 'row' |
            'col' | 'all', toggle (buttons to switch the view), hide: ['10', 'r1', 'c0', 'n'] (cells shown as ?), still, noRead } */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var still = !!cfg.still, noRead = !!cfg.noRead || still, locked = false;
    var rows = cfg.rows || ['Row 1', 'Row 2'], cols = cfg.cols || ['Col 1', 'Col 2'], K = cfg.counts || [[1, 1], [1, 1]];
    var hide = cfg.hide || [], showTot = cfg.totals !== false;
    var cards = !!cfg.cards && !still, deck = [], got = [[0, 0], [0, 0]], st = { view: (noRead ? 'count' : cfg.view || 'count'), sorted: 0, miss: '' };
    var N = K[0][0] + K[0][1] + K[1][0] + K[1][1];
    if (cards) {   // a fixed shuffle, so the deck is the same every time
      for (var i = 0; i < 2; i++) for (var j = 0; j < 2; j++) for (var n = 0; n < K[i][j]; n++) deck.push([i, j]);
      var seed = 7; for (var k = deck.length - 1; k > 0; k--) { seed = (seed * 16807) % 2147483647; var r = seed % (k + 1), tmp = deck[k]; deck[k] = deck[r]; deck[r] = tmp; }
    } else got = K;
    var node = document.createElement('div'); node.className = 'stw-manip';
    var paper = document.createElement('div'); paper.className = 'stw-paper'; node.appendChild(paper);
    var read = document.createElement('div'); read.className = 'stw-read'; read.setAttribute('aria-live', 'polite'); node.appendChild(read);
    function h(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
    function cellText(num, den, isTotal) {   // a count, or a relative frequency with its division underneath
      if (st.view === 'count' || den == null) return String(num);
      var x = num / den, s = Math.abs(x * 100 - Math.round(x * 100)) < 1e-9 ? dec(x) : '≈ ' + x.toFixed(2);
      return s + '|' + num + ' ÷ ' + den;
    }
    function draw() {
      paper.innerHTML = '';
      if (cfg.cap) paper.appendChild(h('div', 'stw-cap', cfg.cap));
      var done = !cards || st.sorted >= deck.length;
      if (cards && !done) {
        var cd = deck[st.sorted], row = h('div', 'stw-card');
        row.appendChild(h('span', '', 'Card ' + (st.sorted + 1) + ' of ' + deck.length + ':'));
        row.appendChild(h('span', 'stw-chip', rows[cd[0]] + ' · ' + cols[cd[1]]));
        row.appendChild(h('span', 'stw-pile', 'Click the cell where it belongs.'));
        paper.appendChild(row);
      }
      var R1 = got[0][0] + got[0][1], R2 = got[1][0] + got[1][1], C1 = got[0][0] + got[1][0], C2 = got[0][1] + got[1][1], T = R1 + R2;
      var rt = [R1, R2], ct = [C1, C2], v = st.view;
      var t = h('table', 'stw-t'), thead = h('thead'), tr = h('tr');
      tr.appendChild(h('th', '', '')); cols.forEach(function (c) { var th = h('th', '', c); th.scope = 'col'; tr.appendChild(th); }); if (showTot) { var tt = h('th', 'tot', 'Total'); tt.scope = 'col'; tr.appendChild(tt); }
      thead.appendChild(tr); t.appendChild(thead);
      var tb = h('tbody');
      function put(td, key, num, den) {
        if (hide.indexOf(key) >= 0) { td.textContent = '?'; td.classList.add('q'); return; }
        var s = cellText(num, den).split('|'); td.textContent = s[0]; if (s[1] && !noRead) td.appendChild(h('span', 'stw-rf', s[1]));
      }
      [0, 1].forEach(function (i) {
        var r = h('tr'), th = h('th', '', rows[i]); th.scope = 'row'; r.appendChild(th);
        [0, 1].forEach(function (j) {
          var td = h('td');
          if (cards && !done && !locked) {
            var b = h('button', 'stw-cell', String(got[i][j])); b.type = 'button'; b.setAttribute('aria-label', rows[i] + ', ' + cols[j] + ': ' + got[i][j] + ' so far. Put the card here.');
            b.onclick = function () { place(i, j); }; td.appendChild(b);
          } else put(td, '' + i + j, got[i][j], v === 'row' ? rt[i] : v === 'col' ? ct[j] : v === 'all' ? T : null);
          r.appendChild(td);
        });
        if (showTot) { var tdt = h('td', 'tot' + (v === 'row' ? ' den' : '')); put(tdt, 'r' + i, rt[i], v === 'row' ? rt[i] : v === 'col' ? null : v === 'all' ? T : null); if (v === 'col') tdt.textContent = hide.indexOf('r' + i) >= 0 ? '?' : String(rt[i]); r.appendChild(tdt); }
        tb.appendChild(r);
      });
      if (showTot) {
        var rr = h('tr'), th2 = h('th', 'tot', 'Total'); th2.scope = 'row'; rr.appendChild(th2);
        [0, 1].forEach(function (j) { var td = h('td', 'tot' + (v === 'col' ? ' den' : '')); if (v === 'row') td.textContent = hide.indexOf('c' + j) >= 0 ? '?' : String(ct[j]); else put(td, 'c' + j, ct[j], v === 'col' ? ct[j] : v === 'all' ? T : null); rr.appendChild(td); });
        var tdn = h('td', 'tot' + (v === 'all' ? ' den' : '')); if (v === 'row' || v === 'col') tdn.textContent = hide.indexOf('n') >= 0 ? '?' : String(T); else put(tdn, 'n', T, v === 'all' ? T : null); rr.appendChild(tdn);
        tb.appendChild(rr);
      }
      t.appendChild(tb); paper.appendChild(t);
      if (noRead) { read.innerHTML = ''; return; }
      var msg = cards && !done ? (st.miss || st.sorted + ' of ' + deck.length + ' cards sorted.') : cards && st.view === 'count' ? 'All ' + deck.length + ' cards sorted. Each total adds across a row or down a column.' : '';
      if (v === 'row') msg = '<b>Row relative frequency</b>: each count ÷ its <b>row</b> total (highlighted). Each row adds to 1.';
      if (v === 'col') msg = '<b>Column relative frequency</b>: each count ÷ its <b>column</b> total (highlighted). Each column adds to 1.';
      if (v === 'all') msg = '<b>Total relative frequency</b>: each count ÷ the grand total, ' + T + '.';
      read.innerHTML = msg;
    }
    function place(i, j) {
      if (locked || st.sorted >= deck.length) return;
      var cd = deck[st.sorted];
      if (cd[0] === i && cd[1] === j) { got[i][j]++; st.sorted++; st.miss = st.sorted >= deck.length ? '' : 'Yes. ' + st.sorted + ' of ' + deck.length + ' sorted.'; }
      else st.miss = 'Not that cell: this card is <b>' + rows[cd[0]] + '</b> (a row) and <b>' + cols[cd[1]] + '</b> (a column). Find where they meet.';
      draw();
      var nb = paper.querySelectorAll('.stw-cell')[i * 2 + j]; if (nb) nb.focus();
    }
    var btns = h('div', 'stw-btns'), vbs = [];
    if (cfg.toggle && !noRead) [['count', 'Counts'], ['row', 'Row ÷ row total'], ['col', 'Column ÷ column total'], ['all', 'All ÷ grand total']].forEach(function (x) {
      var b = h('button', 'btn small', x[1]); b.type = 'button'; b.dataset.v = x[0]; b.onclick = function () { set({ view: x[0] }); }; btns.appendChild(b); vbs.push(b);
    });
    if (vbs.length) node.appendChild(btns);
    function set(o) {
      if (locked) return;
      if (o.view) st.view = o.view;
      if (o.sortAll && cards) { while (st.sorted < deck.length) { var cd = deck[st.sorted]; got[cd[0]][cd[1]]++; st.sorted++; } st.miss = ''; }
      vbs.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === st.view ? 'true' : 'false'); });
      draw();
    }
    set({});
    return { node: node, get: function () { return { view: st.view, sorted: cards ? st.sorted : N, total: N }; }, set: set, lock: function () { locked = true; vbs.forEach(function (b) { b.disabled = true; }); draw(); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): a row total, and a share of ALL the people (÷ the grand total).
     level 2 (Developed): the percent of each row group in one column, and whether there is an association.
     level 3 (Deep, stretch): a column relative frequency and a row relative frequency for the same cell, and why
     they differ. */
  var CTX = [
    { rows: ['7th grade', '8th grade'], who: ['7th graders', '8th graders'], cols: ['Soccer', 'Basketball'], does: 'prefer soccer', fans: 'students who prefer soccer', cap: 'Favourite sport' },
    { rows: ['Has a pet', 'No pet'], who: ['students with a pet', 'students without a pet'], cols: ['Walks to school', 'Rides to school'], does: 'walk to school', fans: 'students who walk to school', cap: 'Pets and getting to school' },
    { rows: ['Plays an instrument', 'No instrument'], who: ['students who play an instrument', 'students who do not play an instrument'], cols: ['Math', 'Art'], does: 'like math best', fans: 'students who like math best', cap: 'Favourite subject' }
  ];
  var GOOD = [10, 20, 25, 50];   // totals that divide 100, so every share is a short decimal or a whole percent
  function gen(level, R) {
    var en = E(), cx = R.pick(CTX), a, b, c, d, R1, R2, C1, N;
    if (level === 1) {
      N = R.pick([20, 25, 50, 100]); R1 = R.i(Math.ceil(N * 0.3), Math.floor(N * 0.7)); R2 = N - R1;
      a = R.i(2, R1 - 2); b = R1 - a; c = R.i(2, R2 - 2); d = R2 - c; if (c + d === a + c) { c = c === 2 ? 3 : c - 1; d = R2 - c; }
      C1 = a + c; var share = c / N;
      return {
        q: 'The table shows ' + N + ' students. How many ' + cx.who[1] + ' are there? What share of <b>all</b> ' + N + ' students are ' + cx.who[1] + ' who ' + cx.does + '? (Type a decimal or a fraction.)',
        fig: { manip: { rows: cx.rows, cols: cx.cols, counts: [[a, b], [c, d]], cap: cx.cap, totals: false, noRead: true } },
        steps: [
          { kind: 'decide', key: 'total-how', type: 'mc', q: 'How do you find how many ' + cx.who[1] + ' there are?', choices: ['Add across the ' + cx.rows[1] + ' row', 'Add down the ' + cx.cols[0] + ' column', 'Add all four cells'], ans: 0,
            hint: 'The ' + cx.who[1] + ' are all in one row.', why: 'A row total adds across the row: everyone in that group.' },
          { kind: 'do', type: 'num', final: 1, lab: cx.rows[1] + ' total =', q: c + ' + ' + d + ' = ?', ans: [R2], hint: 'Add the two cells in that row.', why: en.eq(c + ' + ' + d + ' = ' + R2), trap: { v: [C1].filter(function (x) { return x !== R2; }), say: 'That adds down a column. Add across the row.' } },
          { kind: 'decide', key: 'denom-all', type: 'mc', q: 'The question says "of all ' + N + ' students". What do you divide by?', choices: ['The grand total, ' + N, 'The ' + cx.rows[1] + ' row total', 'The ' + cx.cols[0] + ' column total'], ans: 0,
            hint: 'Who is the question about: one group, or everyone?', why: '"Of all students" means divide by the grand total.' },
          { kind: 'do', type: 'num', final: 1, lab: 'Share =', q: 'Share = ' + c + ' ÷ ' + N + ' = ?', ans: [share], hint: 'Divide the cell by the grand total. A fraction like ' + c + '/' + N + ' is fine.', why: en.eq(fr(c, N) + ' = ' + dec(share)),
            trap: { v: [c / R2, c / C1].filter(function (x) { return Math.abs(x - share) > 1e-9; }), say: 'The question is about all ' + N + ' students, so divide by the grand total, not a row or column total.' } }
        ],
        verify: function () { return a + b + c + d === N && R2 === N - (a + b) && Math.abs(share * N - c) < 1e-9; }
      };
    }
    if (level === 2) {
      var assoc = R.f() < 0.6, p1, p2, tries = 0;
      do {
        R1 = R.pick([20, 25, 50]); R2 = R.pick([20, 25, 50].filter(function (x) { return x !== R1; }));
        a = R.i(2, R1 - 2); c = R.i(2, R2 - 2); p1 = Math.round(a / R1 * 100); p2 = Math.round(c / R2 * 100); tries++;
      } while (tries < 200 && (assoc ? Math.abs(p1 - p2) < 20 : Math.abs(p1 - p2) > 5 || a === c));
      if (tries >= 200) { R1 = 20; R2 = 50; a = 8; c = 30; p1 = 40; p2 = 60; assoc = true; }
      b = R1 - a; d = R2 - c; N = R1 + R2; C1 = a + c;
      var mcAns = assoc ? (p2 > p1 ? 0 : 1) : 2;
      var CH = ['Yes: a larger share of ' + cx.who[1] + ' ' + cx.does, 'Yes: a larger share of ' + cx.who[0] + ' ' + cx.does, 'No: the shares are about the same', 'You can\'t tell, because the groups are different sizes'];
      return {
        q: 'What percent of ' + cx.who[1] + ' ' + cx.does + '? What percent of ' + cx.who[0] + ' ' + cx.does + '? Is there an association between the two things in the table? (Count a difference of 5 percentage points or less as "about the same".)',
        fig: { manip: { rows: cx.rows, cols: cx.cols, counts: [[a, b], [c, d]], cap: cx.cap, totals: false, noRead: true } },
        steps: [
          { kind: 'decide', key: 'denom-row', type: 'mc', q: 'The first question is only about ' + cx.who[1] + '. What do you divide by?', choices: ['The ' + cx.rows[1] + ' row total', 'The grand total of everyone', 'The ' + cx.cols[0] + ' column total'], ans: 0,
            hint: '"What percent of ' + cx.who[1] + '": the whole is the ' + cx.who[1] + '.', why: 'A question about one row group divides by that row\'s total: a row relative frequency.' },
          { kind: 'do', type: 'num', q: cx.rows[1] + ' row total = ' + c + ' + ' + d + ' = ?', ans: [R2], hint: 'Add across the row.', why: en.eq(c + ' + ' + d + ' = ' + R2) },
          { kind: 'do', type: 'num', final: 1, lab: cx.who[1].replace(/^./, function (s) { return s.toUpperCase(); }) + ':', unit: '%', q: 'Percent = ' + c + ' ÷ ' + R2 + ' × 100 = ?%', ans: [p2], hint: 'Divide, then multiply by 100.', why: en.eq(fr(c, R2) + ' = ' + dec(c / R2) + ' = ' + p2 + '%'),
            trap: { v: [c / N * 100, c / C1 * 100].filter(function (x) { return Math.abs(x - p2) > 1e-9; }), say: 'Divide by the ' + cx.rows[1] + ' row total (' + cx.who[1] + ' only), not by everyone or by the column.' } },
          { kind: 'do', type: 'num', final: 1, lab: cx.who[0].replace(/^./, function (s) { return s.toUpperCase(); }) + ':', unit: '%', q: 'Now the ' + cx.rows[0] + ' row: ' + a + ' ÷ (' + a + ' + ' + b + ') × 100 = ?%', ans: [p1], hint: 'Same method, with the ' + cx.rows[0] + ' row total.', why: en.eq(fr(a, R1) + ' = ' + dec(a / R1) + ' = ' + p1 + '%'),
            trap: { v: [a / N * 100, a / C1 * 100].filter(function (x) { return Math.abs(x - p1) > 1e-9; }), say: 'Use this row\'s own total, ' + a + ' + ' + b + '.' } },
          { kind: 'decide', key: 'assoc-how', type: 'mc', q: 'How do you decide whether there is an association?', choices: ['Compare the two row percents', 'Compare the two counts in the ' + cx.cols[0] + ' column', 'Compare the two row totals'], ans: 0,
            hint: 'The groups are different sizes, so raw counts are not fair.', why: 'Compare rates (percents), not counts: the groups have different sizes.' },
          { kind: 'do', type: 'mc', final: 1, q: 'Is there an association?', choices: CH, ans: mcAns, hint: 'More than 5 percentage points apart suggests an association; 5 or less counts as about the same.',
            why: (assoc ? p2 + '% vs ' + p1 + '%: a big difference, so yes.' : p2 + '% vs ' + p1 + '%: about the same, so no association.') + ' Comparing counts (' + c + ' vs ' + a + ') would be unfair: the groups have ' + R2 + ' and ' + R1 + ' people.' }
        ],
        verify: function () { return Math.abs(p2 - 100 * c / (N - R1)) < 1e-9 && Math.abs(p1 - 100 * (N - R2 - b) / R1) < 1e-9 && (assoc ? Math.abs(p1 - p2) >= 20 : Math.abs(p1 - p2) <= 5); }
      };
    }
    // level 3: row vs column relative frequency for the same cell
    var pairs = [], t3 = 0;
    GOOD.forEach(function (x) { GOOD.forEach(function (y) { pairs.push([x, y]); }); });
    var rp, cp, ok = false;
    while (!ok && t3 < 300) {
      t3++; rp = R.pick(pairs); N = rp[0] + rp[1];
      var cands = pairs.filter(function (p) { return p[0] + p[1] === N; }); cp = R.pick(cands);
      R1 = rp[0]; R2 = rp[1]; C1 = cp[0];
      var lo = Math.max(2, R1 + C1 - N + 2), hi = Math.min(R1, C1) - 2;
      if (hi < lo || C1 === R2) continue;
      a = R.i(lo, hi); b = R1 - a; c = C1 - a; d = N - R1 - C1 + a; ok = b >= 2 && c >= 2 && d >= 2;
    }
    if (!ok) { R1 = 25; R2 = 25; C1 = 20; N = 50; a = 5; b = 20; c = 15; d = 10; }
    var colRf = c / C1, rowRf = c / R2;
    return {
      q: 'Of the ' + cx.fans + ', what fraction are ' + cx.who[1] + '? Of the ' + cx.who[1] + ', what fraction ' + cx.does + '? (Decimals or fractions.) Then explain why the answers differ.',
      fig: { manip: { rows: cx.rows, cols: cx.cols, counts: [[a, b], [c, d]], cap: cx.cap, noRead: true } },
      steps: [
        { kind: 'decide', key: 'which-col', type: 'mc', q: '"Of the ' + cx.fans + '": which total is the whole?', choices: ['The ' + cx.cols[0] + ' column total', 'The ' + cx.rows[1] + ' row total', 'The grand total'], ans: 0,
          hint: 'The words after "of the" name the whole group.', why: 'The whole is everyone in the ' + cx.cols[0] + ' column: a column relative frequency.' },
        { kind: 'do', type: 'num', final: 1, lab: 'Of the column:', q: c + ' ÷ ' + C1 + ' = ?', ans: [colRf], hint: 'The cell ÷ the column total.', why: en.eq(fr(c, C1) + ' = ' + dec(colRf)), trap: { v: [rowRf, c / N].filter(function (x) { return Math.abs(x - colRf) > 1e-9; }), say: 'The whole here is the ' + cx.cols[0] + ' column, so divide by its total, ' + C1 + '.' } },
        { kind: 'decide', key: 'which-row', type: 'mc', q: '"Of the ' + cx.who[1] + '": which total now?', choices: ['The ' + cx.rows[1] + ' row total', 'The ' + cx.cols[0] + ' column total', 'The grand total'], ans: 0,
          hint: 'Read the words after "of the" again.', why: 'Now the whole is the ' + cx.rows[1] + ' row: a row relative frequency.' },
        { kind: 'do', type: 'num', final: 1, lab: 'Of the row:', q: c + ' ÷ ' + R2 + ' = ?', ans: [rowRf], hint: 'The same cell ÷ the row total.', why: en.eq(fr(c, R2) + ' = ' + dec(rowRf)), trap: { v: [colRf, c / N].filter(function (x) { return Math.abs(x - rowRf) > 1e-9; }), say: 'This time the whole is the ' + cx.rows[1] + ' row: divide by ' + R2 + '.' } },
        { kind: 'do', type: 'mc', final: 1, q: 'Both answers use the same cell, ' + c + '. Why are they different?', choices: ['They divide by different wholes: one column, one row', 'One of them must be a mistake', 'Row and column frequencies are always equal, so the table is wrong', 'One is a count and the other is a percent'], ans: 0,
          hint: 'Look at the bottom of each fraction.', why: fr(c, C1) + ' answers "of the ' + cx.fans + '"; ' + fr(c, R2) + ' answers "of the ' + cx.who[1] + '". Same top, different whole.' }
      ],
      verify: function () { return a + b === R1 && a + c === C1 && a + b + c + d === N && Math.abs(colRf - rowRf) > 1e-9 && Math.abs(colRf * C1 - c) < 1e-9; }
    };
  }

  var NOTE_T = { rows: ['7th grade', '8th grade'], cols: ['Soccer', 'Basketball'], counts: [[5, 20], [15, 10]], cap: 'Favourite sport: 50 students' };
  function nt(extra) { var o = JSON.parse(JSON.stringify(NOTE_T)); for (var k in extra) o[k] = extra[k]; return o; }
  SK[ID] = {
    id: ID, area: 'SP', name: 'Two-way tables', full: 'Two-way tables and relative frequency',
    manip: manip, gen: gen,
    hook: {
      q: 'In Club A, 18 of the 30 members pick pizza as their favourite food. In Club B, 15 of the 20 members do. Which club likes pizza more?',
      choices: ['Club A: 18 is more than 15', 'Club B: a bigger share of its members', 'They like it the same'], ans: 1,
      after: 'Club B: 15 of 20 is 75%, but 18 of 30 is only 60%. Club A has more pizza fans only because it is bigger. To compare groups of different sizes, compare <b>shares</b> (relative frequencies), not counts. A two-way table helps you find them.'
    },
    notes: [
      { text: 'A <b>two-way table</b> sorts people by two things at once. Put each card in its cell: its row (grade) and its column (sport).',
        manip: { rows: ['7th grade', '8th grade'], cols: ['Soccer', 'Basketball'], counts: [[2, 4], [5, 1]], cards: true, cap: 'Favourite sport: 12 cards' },
        blank: { type: 'manip', check: function (s) { return s.sorted >= s.total; }, ans: 'all 12 sorted', fill: function (m) { m.set({ sortAll: true }); }, no: 'Click the cell where the card\'s row and column meet, until all 12 cards are in.' },
        keep: 'A two-way table counts people by two categories: rows × columns.' },
      { text: 'Here is a bigger class. Add across a row to get a row total.',
        manip: nt({ hide: ['r1', 'n'] }),
        blank: { type: 'type', text: '8th graders in all: 15 + 10 = {{0}}. Grand total: {{1}}', ans: [25, 50], no: 'Add across the 8th grade row. The grand total is everyone: both row totals.' },
        keep: 'Row total: add across (8th graders: {{0}}). Grand total: everyone ({{1}}).' },
      { text: 'A <b>relative frequency</b> is a count divided by a total. "What share of <b>all</b> 50 students are 8th graders who prefer soccer?" divides by which total?',
        blank: { type: 'choose', choices: ['The grand total, 50', 'The 8th grade row total, 25', 'The soccer column total, 20'], ans: 0, no: '"Of all students" means the whole is everyone: the grand total.' },
        keep: '"Of all …" → divide by the grand total: ' + fr(15, 50) + ' = 0.3.' },
      { text: 'Press <b>Row ÷ row total</b>. Now each cell is divided by its own row total. Of the 25 8th graders, 15 prefer soccer.',
        manip: nt({ toggle: true }),
        blank: { type: 'type', text: '15 ÷ 25 = {{0}}', ans: [0.6], no: 'Divide 15 by 25 (or press the button and read the 8th grade row).' },
        keep: '<b>Row</b> relative frequency: ÷ the row total. Of 8th graders, ' + fr(15, 25) + ' = {{0}} prefer soccer.' },
      { text: 'Lena says the share of 8th graders who prefer soccer is 15 ÷ 50 = 0.3. Spot the mistake.',
        blank: { type: 'choose', choices: ['No mistake', 'She divided by all 50 students. A question about 8th graders divides by the 25 8th graders.', 'She should divide 50 by 15'], ans: 1, no: '"Of 8th graders" means the whole is the 8th grade row, not everyone.' },
        keep: 'Trap: a question about one row group uses the <b>row</b> total, not the grand total.' },
      { text: 'Press <b>Column ÷ column total</b>. Now each cell is divided by its column total. Of the 20 soccer fans, 15 are 8th graders.',
        manip: nt({ toggle: true, view: 'col' }),
        blank: { type: 'type', text: '15 ÷ 20 = {{0}}', ans: [0.75], no: 'Divide 15 by the soccer column total, 20.' },
        keep: '<b>Column</b> relative frequency: ÷ the column total. Of soccer fans, ' + fr(15, 20) + ' = {{0}} are 8th graders.' },
      { text: '0.6 of 8th graders prefer soccer, but only 0.2 of 7th graders do (5 ÷ 25). Is there an association between grade and sport?',
        blank: { type: 'choose', choices: ['Yes: the row shares are very different', 'No: you can only compare counts', 'No: both rows have 25 students'], ans: 0, no: 'Compare the shares: 0.6 and 0.2 are far apart, so grade and sport are related.' },
        keep: '<b>Association</b>: compare row shares. 0.6 vs 0.2 → yes, they are related.' },
      { text: 'Class A: 12 of 40 students walk to school. Class B: 9 of 15 walk. Raj says Class A walks more, because 12 > 9.',
        blank: { type: 'choose', choices: ['Raj is right', 'Raj compared counts. As shares, A is 12 ÷ 40 = 0.3 and B is 9 ÷ 15 = 0.6, so B walks more.'], ans: 1, no: 'The classes are different sizes, so compare shares, not counts.' },
        keep: 'Trap: compare <b>rates</b>, not counts, when the groups are different sizes.' }
    ],
    example: {
      q: 'What percent of 8th graders prefer soccer? Is there an association between grade and favourite sport?',
      fig: { manip: { rows: ['7th grade', '8th grade'], cols: ['Soccer', 'Basketball'], counts: [[8, 12], [18, 12]], cap: 'Favourite sport', totals: false, noRead: true } },
      steps: [
        { type: 'mc', q: 'The question is about 8th graders. What do you divide by?', choices: ['The 8th grade row total', 'The grand total', 'The soccer column total'], ans: 0 },
        { type: 'num', q: '8th grade row total = 18 + 12 = ?', ans: [30] },
        { type: 'num', q: 'Percent of 8th graders who prefer soccer = 18 ÷ 30 × 100 = ?%', ans: [60] },
        { type: 'num', q: 'Percent of 7th graders who prefer soccer = 8 ÷ 20 × 100 = ?%', ans: [40] },
        { type: 'mc', q: 'Is there an association?', choices: ['Yes: a larger share of 8th graders prefer soccer', 'No: the same number (12) prefer basketball in each grade', 'No: you can\'t compare groups of different sizes'], ans: 0 }
      ],
      whys: ['"Of 8th graders": the whole is the 8th grade row.', '18 + 12 = 30 8th graders.', '', '', '60% vs 40% is a big gap, so grade and sport are associated. Counts (12 and 12) would mislead: the grades are different sizes.']
    },
    summaryTitle: 'Two-way tables'
  };
  (function () { var eq = function (h) { return window.SFA_ENGINE ? window.SFA_ENGINE.eq(h) : '<div class="eqln">' + h + '</div>'; }, w = SK[ID].example.whys; w[2] = eq(fr(18, 30) + ' = 0.6 = 60%'); w[3] = eq(fr(8, 20) + ' = 0.4 = 40%'); })();
})();
