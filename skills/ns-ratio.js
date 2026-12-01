/* Skill: Ratios and equivalent-ratio tables (ns-ratio).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a tape diagram / ratio table that grows
   one batch at a time, guided practice in decide / do steps, then On your own. Problems are generated fresh each time;
   every answer is computed and then checked a second way before it is used. */
(function () {
  'use strict';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var v = function (s) { return '<i class="mv">' + s + '</i>'; };
  var fr = function (a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; };
  var rt = function () { return Array.prototype.slice.call(arguments).join(' : '); };   // a ratio, 3 : 2
  var eq = function (h) { return '<div class="eqln">' + h + '</div>'; };   // a line of working (the engine's eq, usable before it loads)
  var cap = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
  function gcd(a, b) { while (b) { var t = a % b; a = b; b = t; } return a; }

  function css() {
    if (typeof document === 'undefined' || document.getElementById('sk-ns-ratio')) return;
    var s = document.createElement('style'); s.id = 'sk-ns-ratio';
    s.textContent = '.nr-manip{margin:10px 0;max-width:560px}' +
      '.nr-svg{width:100%;height:auto;display:block;background:var(--paper,#F7F3E3);border-radius:12px;touch-action:manipulation}' +
      '.nr-svg:focus{outline:3px solid var(--marquee,#FFC94A);outline-offset:2px}' +
      '.nr-rl{font:700 14px var(--ui,sans-serif);fill:#2A2638}' +
      '.nr-cell{stroke:#fff;stroke-width:1.5}.nr-c0{fill:#E8A33D}.nr-c1{fill:#5B8FD6}.nr-c2{fill:#8E5BD6}' +
      '.nr-batch{fill:none;stroke:#1B1A22;stroke-width:2}' +
      '.nr-tl{stroke:#9A927C;stroke-width:1}.nr-th{font:700 13px var(--ui,sans-serif);fill:#5A5468}' +
      '.nr-tv{font:700 16px var(--mono,monospace);fill:#1B1A22;text-anchor:middle}.nr-tv.q{fill:#B03A2E}' +
      '.nr-tb{fill:#fff;stroke:#9A927C;stroke-width:1}.nr-tb.new{fill:#FFF1C9}' +
      '.nr-read{font-size:15px;margin-top:6px}.nr-btns{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}' +
      '.nr-tip{font-size:13px;color:var(--muted);margin-top:4px}';
    document.head.appendChild(s);
  }

  /* ---------------- the manipulative: a tape diagram with a ratio table under it ----------------
     cfg: { rows: [[name, unitsPerBatch], ...], k (batches shown), grow (+/− batch buttons and keys), max,
            table: fixed columns [[v1, v2, ...], ...] ('?' for an unknown; the tape then shows one batch only),
            total (add a "total" row to the table), unit, still, noRead } */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', rows = cfg.rows || [['flour', 3], ['sugar', 2]], max = cfg.max || 6;
    var st = { k: cfg.k || 1 }, locked = false, grow = !!cfg.grow && !cfg.still;
    var fixed = !!cfg.table, LBL = 92, W = 560;
    var maxU = Math.max.apply(null, rows.map(function (r) { return r[1]; }));
    var tapeK = fixed ? 1 : max, cell = Math.min(26, Math.floor((W - LBL - 20) / (maxU * tapeK)));
    var nT = rows.length + (cfg.total ? 1 : 0), tapeH = rows.length * 34 + 16, tblH = 30 + nT * 30 + 8;
    var H = tapeH + tblH + 10;
    function sv(tag, at, txt) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; return e; }
    var svg = sv('svg', { 'class': 'nr-svg', viewBox: '0 0 ' + W + ' ' + H, role: 'img' });
    var read = document.createElement('div'); read.className = 'nr-read'; read.setAttribute('aria-live', 'polite');
    function cols() {
      if (fixed) return cfg.table;
      var out = []; for (var j = 1; j <= st.k; j++) out.push(rows.map(function (r) { return r[1] * j; }));
      return out;
    }
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var kk = fixed ? 1 : st.k;
      // the tape: each batch is a box of unit cells, one row per quantity
      rows.forEach(function (r, i) {
        var y = 10 + i * 34;
        svg.appendChild(sv('text', { 'class': 'nr-rl', x: 10, y: y + 19 }, r[0]));
        for (var b = 0; b < kk; b++) {
          var x0 = LBL + b * r[1] * cell;
          for (var u = 0; u < r[1]; u++) svg.appendChild(sv('rect', { 'class': 'nr-cell nr-c' + i, x: x0 + u * cell, y: y, width: cell, height: 26 }));
          svg.appendChild(sv('rect', { 'class': 'nr-batch', x: x0, y: y, width: r[1] * cell, height: 26 }));
        }
      });
      // the ratio table: one column per batch (or the fixed columns), both rows scale together
      var cs = cols(), ty = tapeH + 6, cw = Math.min(78, Math.floor((W - LBL - 14) / Math.max(cs.length, 1)));
      var names = rows.map(function (r) { return r[0]; }).concat(cfg.total ? ['total'] : []);
      svg.appendChild(sv('text', { 'class': 'nr-th', x: 10, y: ty + 18 }, fixed ? 'ratio table' : 'batches'));
      names.forEach(function (n, i) { svg.appendChild(sv('text', { 'class': 'nr-rl', x: 10, y: ty + 30 + i * 30 + 20 }, n)); });
      cs.forEach(function (c, j) {
        var x = LBL + j * cw;
        if (!fixed) svg.appendChild(sv('text', { 'class': 'nr-tv', x: x + cw / 2, y: ty + 19 }, '×' + (j + 1)));
        var vals = c.slice(); if (cfg.total && vals.length === rows.length) vals.push(vals.every(function (q) { return typeof q === 'number'; }) ? vals.reduce(function (a, b) { return a + b; }, 0) : '?');
        vals.forEach(function (val, i) {
          var y = ty + 30 + i * 30;
          svg.appendChild(sv('rect', { 'class': 'nr-tb' + (!fixed && j === cs.length - 1 && j > 0 ? ' new' : ''), x: x + 2, y: y, width: cw - 4, height: 28, rx: 5 }));
          svg.appendChild(sv('text', { 'class': 'nr-tv' + (val === '?' ? ' q' : ''), x: x + cw / 2, y: y + 20 }, String(val)));
        });
      });
      var aria = fixed ? 'Ratio table with ' + cs.length + ' columns.' : st.k + ' batch' + (st.k > 1 ? 'es' : '') + ': ' + rows.map(function (r) { return r[1] * st.k + ' ' + r[0]; }).join(', ');
      svg.setAttribute('aria-label', aria + (grow ? ' Use the plus and minus keys or arrow keys to add or remove a batch.' : ''));
      if (cfg.noRead || fixed) { read.innerHTML = ''; return; }
      read.innerHTML = '<b>' + st.k + '</b> batch' + (st.k > 1 ? 'es' : '') + ': ' + rows.map(function (r) { return '<b>' + r[1] * st.k + '</b> ' + (cfg.unit ? cfg.unit + ' ' : '') + r[0]; }).join(' : ');
    }
    function set(o) { if (locked) return; st.k = Math.max(1, Math.min(max, o.k)); draw(); }
    var node = document.createElement('div'); node.className = 'nr-manip'; node.appendChild(svg); node.appendChild(read);
    if (grow) {
      svg.setAttribute('tabindex', '0'); svg.setAttribute('role', 'group');
      svg.addEventListener('keydown', function (e) {
        var d = { ArrowRight: 1, ArrowUp: 1, '+': 1, '=': 1, ArrowLeft: -1, ArrowDown: -1, '-': -1 }[e.key]; if (!d) return;
        e.preventDefault(); set({ k: st.k + d });
      });
      // tapping the tape to the right of the last batch adds one; tapping inside the last batch removes it
      svg.addEventListener('pointerdown', function (e) {
        if (locked) return; var r = svg.getBoundingClientRect(), x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height;
        if (y > tapeH) return; var end = LBL + st.k * maxU * cell; set({ k: st.k + (x > end ? 1 : -1) });
      });
      var btns = document.createElement('div'); btns.className = 'nr-btns';
      [['− Remove a batch', -1], ['+ Add a batch', 1]].forEach(function (x) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.textContent = x[0]; b.onclick = function () { set({ k: st.k + x[1] }); }; btns.appendChild(b); });
      node.appendChild(btns);
      var tip = document.createElement('div'); tip.className = 'nr-tip'; tip.textContent = 'Tap past the tape to add a batch, or on it to remove one (or focus the diagram and use the arrow keys).'; node.appendChild(tip);
    }
    draw();
    return { node: node, get: function () { return { k: st.k }; }, set: set, lock: function () { locked = true; node.querySelectorAll('button').forEach(function (b) { b.disabled = true; }); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): scale a two-term ratio by a whole number. level 2 (Developed): complete a ratio table and find
     an amount, including the ratio in the other order. level 3 (Deep, stretch): three quantities, part-to-part and
     part-to-whole. */
  var MIX = [['flour', 'sugar', 'cups'], ['blue paint', 'white paint', 'cans'], ['water', 'juice', 'cups'], ['sand', 'cement', 'buckets'], ['oats', 'nuts', 'cups']];
  function pair(R) { var a, b; do { a = R.i(2, 6); b = R.i(1, 6); } while (a === b || gcd(a, b) !== 1); return [a, b]; }
  function gen(level, R) {
    var en = E(), m = R.pick(MIX), A = m[0], B = m[1], u = m[2];
    if (level === 1) {
      var ab = pair(R), a = ab[0], b = ab[1], k = R.i(2, 5), fa = a * k, fb = b * k, add = b + (fa - a);
      return {
        q: 'A mix uses ' + A + ' and ' + B + ' in the ratio <b>' + rt(a, b) + '</b>. How many ' + u + ' of ' + B + ' go with <b>' + fa + ' ' + u + '</b> of ' + A + '?',
        fig: { manip: { rows: [[A, a], [B, b]], table: [[a, b], [fa, '?']] } },
        steps: [
          { kind: 'decide', key: 'scale-how', type: 'mc', q: 'How do you get from ' + a + ' ' + u + ' of ' + A + ' to ' + fa + ' ' + u + '?', choices: ['Find what ' + a + ' is multiplied by', 'Find what is added to ' + a + ', and add it to ' + b + ' too', 'Subtract ' + a + ' from ' + fa], ans: 0,
            hint: 'Equivalent ratios come from whole batches. How many batches of ' + a + ' make ' + fa + '?', why: 'Ratios scale by multiplying both terms, one whole batch at a time.' },
          { kind: 'do', type: 'num', q: a + ' × ? = ' + fa, lab: 'Multiplier =', ans: [k], hint: 'Count by ' + a + 's up to ' + fa + '.', why: en.eq(fa + ' ÷ ' + a + ' = ' + k) + 'That is ' + k + ' batches.', trap: { v: [fa - a], say: 'That is how much was added. Ratios grow by multiplying, so find how many times ' + a + ' fits into ' + fa + '.' } },
          { kind: 'decide', key: 'both-terms', type: 'mc', q: 'What do you do to the ' + b + ' ' + u + ' of ' + B + '?', choices: ['Multiply it by ' + k + ' too', 'Add ' + (fa - a) + ' to it', 'Leave it as ' + b], ans: 0,
            hint: 'Both rows of the table scale together.', why: 'Multiply both terms by the same number to keep the same mix.' },
          { kind: 'do', type: 'num', final: 1, lab: cap(B) + ' =', unit: u, q: b + ' × ' + k + ' = ? ' + u, ans: [fb], hint: k + ' batches of ' + b + '.', why: en.eq(b + ' × ' + k + ' = ' + fb) + 'So ' + rt(a, b) + ' is the same as ' + rt(fa, fb) + '.', trap: { v: [add], say: 'You added the same amount to both terms. Adding changes the mix: multiply ' + b + ' by ' + k + ' instead.' } }
        ],
        verify: function () { return fa * b === fb * a && fb / b === fa / a; }
      };
    }
    if (level === 2) {
      var ab2 = pair(R), a2 = ab2[0], b2 = ab2[1], k1 = R.i(2, 4), k2, k3;
      do { k2 = R.i(2, 5); } while (k2 === k1);
      do { k3 = R.i(4, 9); } while (k3 === k1 || k3 === k2);
      return {
        q: 'A recipe uses ' + A + ' and ' + B + ' in the ratio <b>' + rt(a2, b2) + '</b>. Complete the ratio table, then find the ' + B + ' for <b>' + a2 * k3 + ' ' + u + '</b> of ' + A + '.',
        fig: { manip: { rows: [[A, a2], [B, b2]], table: [[a2, b2], [a2 * k1, '?'], ['?', b2 * k2], [a2 * k3, '?']] } },
        steps: [
          { kind: 'do', type: 'mc', q: 'First, which is the ratio of ' + B + ' to ' + A + '?', choices: [rt(b2, a2), rt(a2, b2), rt(b2, a2 + b2)], ans: 0, hint: 'The first word named comes first.', why: cap(B) + ' to ' + A + ' is ' + rt(b2, a2) + ': the order of the words is the order of the numbers.' },
          { kind: 'decide', key: 'scale-how', type: 'mc', q: 'Column 2 has ' + a2 * k1 + ' ' + u + ' of ' + A + '. How do you find its ' + B + '?', choices: ['Find the multiplier ' + a2 + ' → ' + a2 * k1 + ', and multiply ' + b2 + ' by it', 'Add ' + (a2 * k1 - a2) + ' to ' + b2, 'Multiply ' + a2 * k1 + ' by ' + b2], ans: 0,
            hint: 'Each column is a whole number of batches.', why: en.eq(a2 * k1 + ' ÷ ' + a2 + ' = ' + k1) + 'Column 2 is ' + k1 + ' batches.' },
          { kind: 'do', type: 'num', q: cap(B) + ' in column 2: ' + b2 + ' × ' + k1 + ' = ?', ans: [b2 * k1], hint: k1 + ' batches of ' + b2 + '.', why: en.eq(b2 + ' × ' + k1 + ' = ' + b2 * k1), trap: { v: [b2 + a2 * k1 - a2], say: 'You added the same amount to both terms. Multiply by ' + k1 + ' instead.' } },
          { kind: 'do', type: 'num', final: 1, lab: cap(A) + ' in column 3 =', unit: u, q: 'Column 3 has ' + b2 * k2 + ' ' + u + ' of ' + B + '. How many ' + u + ' of ' + A + '?', ans: [a2 * k2], hint: 'How many batches of ' + b2 + ' make ' + b2 * k2 + '? Use that many batches of ' + A + '.', why: en.eq(b2 * k2 + ' ÷ ' + b2 + ' = ' + k2) + en.eq(a2 + ' × ' + k2 + ' = ' + a2 * k2), trap: { v: [a2 + b2 * k2 - b2], say: 'You added the same amount to both terms. Find the multiplier, then multiply.' } },
          { kind: 'decide', key: 'big-col', type: 'mc', q: 'Last column: ' + a2 * k3 + ' ' + u + ' of ' + A + '. What first?', choices: ['Divide ' + a2 * k3 + ' by ' + a2 + ' to get the multiplier', 'Divide ' + a2 * k3 + ' by ' + b2, 'Add ' + b2 + ' to ' + a2 * k3], ans: 0,
            hint: 'Compare it with the ' + a2 + ' in the first column: same row, same quantity.', why: en.eq(a2 * k3 + ' ÷ ' + a2 + ' = ' + k3) },
          { kind: 'do', type: 'num', final: 1, lab: cap(B) + ' =', unit: u, q: cap(B) + ': ' + b2 + ' × ' + k3 + ' = ? ' + u, ans: [b2 * k3], hint: k3 + ' batches of ' + b2 + '.', why: en.eq(b2 + ' × ' + k3 + ' = ' + b2 * k3) + 'Check: ' + rt(a2 * k3, b2 * k3) + ' simplifies to ' + rt(a2, b2) + ' ✓',
            trap: { v: [b2 + a2 * k3 - a2, a2 * k3 * a2 / b2], say: 'Check the order and the operation: ' + B + ' is the ' + b2 + ' in ' + rt(a2, b2) + ', and you multiply it by ' + k3 + '.' } }
        ],
        verify: function () { return (b2 * k3) * a2 === (a2 * k3) * b2 && gcd(a2 * k3, b2 * k3) === k3 && (a2 * k2) / (b2 * k2) === a2 / b2; }
      };
    }
    // level 3: three quantities. part-to-part, part-to-whole as a fraction, and a share of a total
    var T3 = [['nuts', 'raisins', 'chocolate', 'trail mix', 'cups'], ['red beads', 'blue beads', 'gold beads', 'necklace', 'beads'], ['cement', 'sand', 'gravel', 'concrete mix', 'buckets']];
    var t = R.pick(T3), p, q, r;
    do { p = R.i(1, 5); q = R.i(1, 5); r = R.i(1, 5); } while (p === q || q === r || p === r || gcd(gcd(p, q), r) !== 1);
    var tot = p + q + r, kk = R.i(2, 6), N = tot * kk;
    return {
      q: 'A ' + t[3] + ' uses ' + t[0] + ', ' + t[1] + ' and ' + t[2] + ' in the ratio <b>' + rt(p, q, r) + '</b>. What fraction of the ' + t[3] + ' is ' + t[1] + '? And in <b>' + N + ' ' + t[4] + '</b> of ' + t[3] + ', how many ' + t[4] + ' are ' + t[0] + '?',
      fig: { manip: { rows: [[t[0], p], [t[1], q], [t[2], r]], table: [[p, q, r], ['?', '?', '?', N]], total: true } },
      steps: [
        { kind: 'decide', key: 'p2w', type: 'mc', q: '"What fraction of the ' + t[3] + ' is ' + t[1] + '?" What do you compare ' + t[1] + ' with?', choices: ['The whole batch: ' + p + ' + ' + q + ' + ' + r, 'The ' + t[0] + ' only', 'The ' + t[2] + ' only'], ans: 0,
          hint: '"Of the ' + t[3] + '" means out of all of it.', why: 'Part-to-whole compares one part with the total of all the parts.' },
        { kind: 'do', type: 'num', lab: 'Whole batch =', q: 'One batch has ' + p + ' + ' + q + ' + ' + r + ' = ? parts', ans: [tot], hint: 'Add all three terms.', why: en.eq(p + ' + ' + q + ' + ' + r + ' = ' + tot) },
        { kind: 'do', type: 'num', final: 1, lab: 'Fraction that is ' + t[1] + ' =', q: 'What fraction of the ' + t[3] + ' is ' + t[1] + '? (Type it like 2/9.)', ans: [q / tot], hint: cap(t[1]) + ' parts over all the parts.', why: en.eq(fr(q, tot) + ' of the ' + t[3] + ' is ' + t[1]),
          trap: { v: [q / p, q / r], say: 'That compares ' + t[1] + ' with one other part (part-to-part). Part-to-whole divides by the total, ' + tot + '.' } },
        { kind: 'decide', key: 'share', type: 'mc', q: N + ' ' + t[4] + ' in all. How do you find the ' + t[0] + '?', choices: ['Find how many batches: ' + N + ' ÷ ' + tot, 'Divide ' + N + ' by 3, one share each', 'Divide ' + N + ' by ' + p], ans: 0,
          hint: 'One batch is ' + tot + ' ' + t[4] + '. How many batches make ' + N + '?', why: en.eq(N + ' ÷ ' + tot + ' = ' + kk) + 'That is ' + kk + ' batches.' },
        { kind: 'do', type: 'num', final: 1, lab: cap(t[0]) + ' =', unit: t[4], q: cap(t[0]) + ': ' + p + ' × ' + kk + ' = ? ' + t[4], ans: [p * kk], hint: kk + ' batches of ' + p + '.', why: en.eq(p + ' × ' + kk + ' = ' + p * kk) + 'Check: ' + rt(p * kk, q * kk, r * kk) + ' adds to ' + N + ' ✓',
          trap: { v: [N / 3, p * N / (q + r)], say: 'The parts are not equal shares. Use whole batches of ' + rt(p, q, r) + ': ' + N + ' ÷ ' + tot + ' batches.' } }
      ],
      verify: function () { return p * kk + q * kk + r * kk === N && Math.abs(q / tot - (q * kk) / N) < 1e-12; }
    };
  }

  SK['ns-ratio'] = {
    id: 'ns-ratio', area: 'NS', name: 'Ratios', full: 'Ratios and equivalent-ratio tables',
    manip: manip, gen: gen,
    hook: {
      q: 'Jug A uses <b>2 scoops</b> of lemonade mix for <b>3 cups</b> of water. Jug B uses <b>4 scoops</b> for <b>6 cups</b>. Which tastes stronger?',
      fig: { manip: { rows: [['mix', 2], ['water', 3]], k: 1, max: 2 } }, fig2: { manip: { rows: [['mix', 2], ['water', 3]], k: 2, max: 2 } },
      choices: ['Jug A', 'Jug B', 'They taste the same'], ans: 2,
      after: 'The same: Jug B is just two batches of Jug A. That is what equal <b>ratios</b> mean: the same mix, scaled up. Here is how to scale one.'
    },
    notes: [
      { text: 'A <b>ratio</b> compares two amounts in order. 3 cups of flour for every 2 cups of sugar is flour to sugar, ' + rt(3, 2) + '. Which is the ratio of sugar to flour?',
        blank: { type: 'choose', choices: [rt(2, 3), rt(3, 2), rt(2, 5)], ans: 0, no: 'Sugar is named first, so its amount (2) comes first.' },
        keep: 'A <b>ratio</b> compares amounts in order: flour to sugar is ' + rt(3, 2) + ', sugar to flour is ' + rt(2, 3) + '.' },
      { text: 'Every batch adds the whole ratio: 3 flour and 2 sugar. Add batches until there are <b>4 batches</b>.',
        manip: { rows: [['flour', 3], ['sugar', 2]], k: 1, grow: true, max: 6, unit: 'cups' },
        blank: { type: 'manip', check: function (s) { return s.k === 4; }, ans: '4 batches', fill: function (m) { m.set({ k: 4 }); }, no: 'Press + Add a batch until the readout says 4 batches.' },
        keep: 'Each batch adds the whole ratio, so both amounts grow together.' },
      { text: 'Read your 4 batches from the table.', blank: { type: 'type', text: '4 batches: {{0}} cups flour : {{1}} cups sugar', ans: [12, 8], no: 'Each batch is 3 flour and 2 sugar: 4 × 3 and 4 × 2.' },
        keep: '4 batches of ' + rt(3, 2) + ' is {{0}} : {{1}}.' },
      { text: 'So ' + rt(3, 2) + ' and ' + rt(12, 8) + ' make the same mix. How do you make an equivalent ratio?',
        blank: { type: 'choose', choices: ['Multiply both terms by the same number', 'Add the same number to both terms', 'Multiply only the first term'], ans: 0, no: 'Batches multiply: 4 batches is × 4 on both rows.' },
        keep: 'Equivalent ratio: <b>multiply (or divide) both terms by the same number</b>.' },
      { text: 'Leo says ' + rt(3, 2) + ' is the same mix as ' + rt(5, 4) + ', because he added 2 to both. Is he right?',
        blank: { type: 'choose', choices: ['Yes', 'No: adding is not scaling. ' + rt(5, 4) + ' is not a whole number of batches'], ans: 1, no: 'Try it on the tape: no number of batches gives 5 flour.' },
        keep: 'Trap: adding the same amount to both terms changes the mix.' },
      { text: 'A ratio table finds any amount: find the multiplier along one row, then use it on the other row.',
        manip: { rows: [['flour', 3], ['sugar', 2]], table: [[3, 2], [12, '?']] },
        blank: { type: 'type', text: '3 × {{0}} = 12, so sugar = 2 × 4 = {{1}} cups', ans: [4, 8], no: 'What times 3 makes 12? Do the same to 2.' },
        keep: 'Ratio table: 3 → 12 is × {{0}}, so 2 → {{1}}.' },
      { text: 'One batch of ' + rt(3, 2) + ' is 3 + 2 = 5 cups in all. A ratio can compare a part with the <b>whole</b>: which compares sugar with the whole batch?',
        blank: { type: 'choose', choices: [rt(2, 5) + ', so ' + fr(2, 5) + ' of the mix is sugar', rt(2, 3) + ', so ' + fr(2, 3) + ' of the mix is sugar', rt(3, 5)], ans: 0, no: 'Part-to-whole uses the total, 5 cups. ' + rt(2, 3) + ' is part-to-part.' },
        keep: 'Part-to-part: sugar to flour ' + rt(2, 3) + '. Part-to-whole: sugar to all ' + rt(2, 5) + ', or ' + fr(2, 5) + '.' }
    ],
    example: {
      q: 'A paint mix uses <b>' + rt(4, 3) + '</b>, blue to white. How many cans of white go with <b>20 cans</b> of blue? How many cans is that in all?',
      fig: { manip: { rows: [['blue', 4], ['white', 3]], table: [[4, 3], [20, '?']] } },
      steps: [
        { type: 'mc', q: 'What comes first?', choices: ['Find the multiplier from 4 to 20', 'Add 16 to both terms', 'Divide 20 by 3'], ans: 0 },
        { type: 'num', q: 'The multiplier: 20 ÷ 4 = ?', ans: [5] },
        { type: 'mc', q: 'What do you do to the 3 cans of white?', choices: ['Multiply by 5 too', 'Add 16', 'Leave it'], ans: 0 },
        { type: 'num', q: 'White: 3 × 5 = ? cans', ans: [15] },
        { type: 'num', q: 'In all: 20 + 15 = ? cans', ans: [35] }
      ],
      whys: ['Equivalent ratios multiply both terms by the same number, so find it first.', eq('20 ÷ 4 = 5') + '20 cans is 5 batches.', 'Both terms get the same multiplier, or the mix changes.', eq('3 × 5 = 15') + '15 cans of white. ' + rt(20, 15) + ' simplifies to ' + rt(4, 3) + ' ✓', eq('20 + 15 = 35') + '35 cans in all. The part-to-whole ratio of white is ' + rt(15, 35) + ', the same as ' + rt(3, 7) + '.']
    },
    summaryTitle: 'Ratios and ratio tables'
  };
})();
