/* Skill: Add, subtract and multiply polynomials (oa-poly-ops).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with algebra tiles (combine like terms, flip a
   bracket to subtract) and an area-model box for multiplying, guided practice in decide / do steps, then On your own.
   Problems are generated fresh each time; every answer is computed as a list of coefficients and checked a second way by
   evaluating both the question and the answer at several values of x. */
(function () {
  'use strict';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var eq = function (h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; };
  var v = function (s) { return '<i class="mv">' + s + '</i>'; };
  var X = v('x');
  function sg(n) { return (n < 0 ? '−' : '') + Math.abs(n); }
  function par(n) { return n < 0 ? '(' + sg(n) + ')' : String(n); }
  function xp(d) { return d === 0 ? '' : d === 1 ? X : X + '<sup>' + d + '</sup>'; }
  // a polynomial from its coefficients [c0, c1, c2, ...] (c[k] goes with x^k), highest power first, textbook style
  function poly(c, degs) {
    var s = '';
    for (var k = c.length - 1; k >= 0; k--) {
      var co = c[k]; if (!co) continue;
      var d = degs ? degs[k] : k, mag = Math.abs(co), body = (mag === 1 && d > 0) ? xp(d) : mag + xp(d);
      s += s ? (co < 0 ? ' − ' : ' + ') + body : (co < 0 ? '−' : '') + body;
    }
    return s || '0';
  }
  function term(co, d) { return poly(d === 0 ? [co] : d === 1 ? [0, co] : d === 2 ? [0, 0, co] : [0, 0, 0, co]); }
  function br(c) { return '(' + poly(c) + ')'; }
  function addP(a, b, s) { var n = Math.max(a.length, b.length), r = []; for (var i = 0; i < n; i++) r.push((a[i] || 0) + (s || 1) * (b[i] || 0)); return r; }
  function mulP(a, b) { var r = []; for (var i = 0; i < a.length + b.length - 1; i++) r.push(0); a.forEach(function (x, i) { b.forEach(function (y, j) { r[i + j] += x * y; }); }); return r; }
  function val(c, x) { return c.reduce(function (s, co, k) { return s + co * Math.pow(x, k); }, 0); }
  function sameAt(f, g) { return [-3, -1, 0, 2, 5].every(function (x) { return Math.abs(f(x) - g(x)) < 1e-9; }); }
  function nz(R, lo, hi) { var n = 0; while (!n) n = R.i(lo, hi); return n; }
  // choices: the right one first in opts; distractors that repeat it (or each other) are dropped
  function shuffle(R, opts) {
    var seen = {}, keep = [];
    opts.forEach(function (o, i) { if (!seen[o.t]) { seen[o.t] = 1; keep.push(o); } });
    var idx = keep.map(function (_, i) { return i; });
    for (var i = idx.length - 1; i > 0; i--) { var j = R.i(0, i), t = idx[i]; idx[i] = idx[j]; idx[j] = t; }
    var ch = idx.map(function (i) { return keep[i]; });
    return { choices: ch.map(function (o) { return o.t; }), ans: ch.indexOf(keep[0]), trap: ch.map(function (o, i) { return o.say ? { choice: i, say: o.say } : null; }).filter(Boolean) };
  }

  function css() {
    if (typeof document === 'undefined' || document.getElementById('sk-oa-poly-ops')) return;
    var s = document.createElement('style'); s.id = 'sk-oa-poly-ops';
    s.textContent = [
      '.po-manip{margin:10px 0;max-width:660px;background:var(--paper,#F7F3E3);color:var(--paperink,#1B1A22);border-radius:12px;padding:10px 12px}',
      '.po-lab{font:600 17px "STIX Two Text","Times New Roman",serif;margin:4px 0}.po-lab sup{font-size:.65em}',
      '.po-row{display:flex;flex-wrap:wrap;align-items:flex-end;gap:4px;min-height:44px;padding:4px 6px;border:1.5px dashed #B9B09A;border-radius:8px;margin-bottom:6px}',
      '.po-t{display:inline-block;border:1.5px solid #1B1A22;border-radius:3px;position:relative}',
      '.po-t.x2{width:40px;height:40px;background:#5B8FD6}.po-t.x1{width:12px;height:40px;background:#4FB286}.po-t.x0{width:12px;height:12px;background:#F2C94C}',
      '.po-t.neg{background:#E07A6E}',
      '.po-t.gone{opacity:.25}',
      '.po-key{font-size:13px;color:#4A4458;margin:2px 0 4px}',
      '.po-box{border-collapse:collapse;margin:6px auto;font:600 19px "STIX Two Text","Times New Roman",serif}',
      '.po-box th{padding:6px 12px;color:#1B1A22;background:#EFE7CF;border:1.5px solid #8C8799;font-weight:600}',
      '.po-box td{border:1.5px solid #1B1A22;min-width:86px;height:52px;text-align:center;padding:2px}',
      '.po-box sup{font-size:.65em}',
      '.po-cell{width:100%;height:48px;border:0;border-radius:6px;background:#fff;color:#5A5468;font:600 15px var(--ui,sans-serif);cursor:pointer}',
      '.po-cell:focus{outline:3px solid #B88A1A}',
      '.po-cell.done{color:#1B1A22;font:600 19px "STIX Two Text","Times New Roman",serif;cursor:default}',
      '.po-cell.d3{background:#D9C8F2}.po-cell.d2{background:#BFD6F5}.po-cell.d1{background:#C5EBD6}.po-cell.d0{background:#F8E7A8}',
      '.po-btns{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin-top:6px}',
      '.po-btns .btn{background:#fff;color:#1B1A22;border-color:#B9B09A}.po-btns .btn:disabled{opacity:.45}',
      '.po-read{font-size:16px;line-height:1.5;margin-top:6px;min-height:1.4em}.po-read sup{font-size:.7em}'
    ].join('\n');
    document.head.appendChild(s);
  }

  /* ---------------- the manipulative: algebra tiles and an area-model box ----------------
     cfg.mode 'tiles': { a, b (coefficient lists, degree ≤ 2), op: 'add' | 'sub', live (Flip and Combine buttons) }
     cfg.mode 'box':   { f, g (coefficient lists), live (tap each box to multiply; then collect like terms) }
     cfg.parts: [cfg, cfg] shows two at once. Without live (and always when still) only the setup is drawn:
     tiles in piles, or the box with its edge labels and empty boxes, so nothing gives an answer away. */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var node = document.createElement('div'); node.className = 'po-manip';
    if (cfg.parts) { cfg.parts.forEach(function (p) { p.still = cfg.still; p.noRead = cfg.noRead; var m = manip(p); m.node.style.margin = '0 0 6px'; m.node.style.padding = '0'; node.appendChild(m.node); }); return { node: node, get: function () { return {}; }, set: function () { }, lock: function () { } }; }
    var live = cfg.live && !cfg.still, locked = false;
    var read = document.createElement('div'); read.className = 'po-read'; read.setAttribute('aria-live', 'polite');
    var btns = document.createElement('div'); btns.className = 'po-btns';
    function btn(t, f) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.textContent = t; b.onclick = function () { if (!locked) { f(); draw(); } }; btns.appendChild(b); return b; }
    var draw, get, set;
    if ((cfg.mode || 'tiles') === 'tiles') {
      var st = { flipped: false, combined: false }, a = cfg.a || [0, 0, 0], b = cfg.b || [0, 0, 0];
      var lab = document.createElement('div'); lab.className = 'po-lab';
      var r1 = document.createElement('div'), r2 = document.createElement('div'), r3 = document.createElement('div');
      [r1, r2, r3].forEach(function (r) { r.className = 'po-row'; });
      var key = document.createElement('div'); key.className = 'po-key'; key.textContent = 'Key: blue square = x², green bar = x, yellow = 1, red = negative.';
      node.appendChild(lab); node.appendChild(r1); node.appendChild(r2); node.appendChild(r3); node.appendChild(key); if (live) node.appendChild(btns); node.appendChild(read);
      function tiles(row, c, goneN) {
        row.innerHTML = ''; var parts = [];
        [2, 1, 0].forEach(function (k) { var n = Math.abs(c[k] || 0); for (var i = 0; i < n; i++) { var t = document.createElement('span'); t.className = 'po-t x' + k + ((c[k] || 0) < 0 ? ' neg' : '') + (goneN && i < goneN[k] ? ' gone' : ''); row.appendChild(t); } if (n) parts.push(n + ((c[k] || 0) < 0 ? ' negative ' : ' ') + ['unit', 'x', 'x-squared'][k] + ' tile' + (n > 1 ? 's' : '')); });
        row.setAttribute('role', 'img'); row.setAttribute('aria-label', parts.join(', ') || 'no tiles');
      }
      var sub = cfg.op === 'sub', bShow = function () { return st.flipped ? b.map(function (x) { return -x; }) : b; };
      var bFlip = sub && live ? btn('± Flip the second bracket (subtract)', function () { st.flipped = !st.flipped; st.combined = false; }) : null;
      var bComb = live ? btn('🧲 Combine like terms', function () { st.combined = true; }) : null;
      if (live) btn('↺ Reset', function () { st.flipped = false; st.combined = false; });
      draw = function () {
        var B = bShow(), res = addP(a, B);
        lab.innerHTML = br(a) + (sub && !st.flipped ? ' − ' : ' + ') + (sub && st.flipped ? br(B) : br(b));
        tiles(r1, a); tiles(r2, B);
        if (st.combined) tiles(r3, res); else { r3.innerHTML = ''; r3.setAttribute('aria-label', 'result: not combined yet'); }
        r3.style.display = live ? '' : 'none';
        if (bComb) bComb.disabled = locked || st.combined || (sub && !st.flipped);
        if (bFlip) bFlip.disabled = locked;
        if (cfg.noRead || !live) { read.innerHTML = ''; return; }
        read.innerHTML = st.combined ? 'Like terms combined (zero pairs of red and colour cancel): <b>' + poly(res) + '</b>.' : sub && !st.flipped ? 'Subtracting: first flip the colour of <b>every</b> tile in the second bracket.' : 'Press <b>🧲 Combine like terms</b>: same-shape tiles go together, and a red with a coloured tile of the same shape makes zero.';
      };
      get = function () { return { flipped: st.flipped, combined: st.combined, result: addP(a, bShow()) }; };
      set = function (o) { if (locked) return; for (var k in o) st[k] = o[k]; draw(); };
    } else {
      var f = cfg.f, g = cfg.g, fd = [], gd = [], filled = {}, collected = false;
      for (var i = f.length - 1; i >= 0; i--) if (f[i]) fd.push(i);
      for (var j = g.length - 1; j >= 0; j--) if (g[j]) gd.push(j);
      var lab2 = document.createElement('div'); lab2.className = 'po-lab'; lab2.innerHTML = br(f) + br(g);
      var tbl = document.createElement('table'); tbl.className = 'po-box';
      node.appendChild(lab2); node.appendChild(tbl); if (live) node.appendChild(btns); node.appendChild(read);
      var total = fd.length * gd.length, bCol = live ? btn('🧺 Collect like terms', function () { collected = true; }) : null;
      if (live) btn('↺ Reset', function () { filled = {}; collected = false; });
      draw = function () {
        tbl.innerHTML = '';
        var hr = document.createElement('tr'); hr.appendChild(document.createElement('th')).innerHTML = '×';
        gd.forEach(function (d) { var th = document.createElement('th'); th.innerHTML = term(g[d], d); hr.appendChild(th); }); tbl.appendChild(hr);
        fd.forEach(function (df, ri) {
          var tr = document.createElement('tr'), th = document.createElement('th'); th.innerHTML = term(f[df], df); tr.appendChild(th);
          gd.forEach(function (dg, ci) {
            var td = document.createElement('td'), id = ri + '-' + ci;
            if (live) {
              var bt = document.createElement('button'); bt.type = 'button'; bt.className = 'po-cell' + (filled[id] ? ' done' + (collected ? ' d' + (df + dg) : '') : '');
              bt.innerHTML = filled[id] ? term(f[df] * g[dg], df + dg) : 'tap';
              bt.setAttribute('aria-label', filled[id] ? 'Box: ' + bt.textContent : 'Multiply ' + th.textContent + ' by the column term');
              bt.onclick = function () { if (locked) return; filled[id] = 1; draw(); var nb = tbl.querySelectorAll('.po-cell')[ri * gd.length + ci]; if (nb) nb.focus(); };
              td.appendChild(bt);
            }
            tr.appendChild(td);
          });
          tbl.appendChild(tr);
        });
        tbl.setAttribute('aria-label', 'Area model: rows ' + fd.length + ', columns ' + gd.length);
        var n = Object.keys(filled).length;
        if (bCol) bCol.disabled = locked || n < total || collected;
        if (cfg.noRead || !live) { read.innerHTML = live ? '' : 'Each box is a row term × a column term.'; return; }
        read.innerHTML = n < total ? n + ' of ' + total + ' boxes multiplied. Every term meets every term, so there are ' + total + ' products.' : collected ? 'Same colour = like terms. Collected: <b>' + poly(mulP(f, g)) + '</b>.' : 'All ' + total + ' boxes done. Press <b>🧺 Collect like terms</b> to colour the like terms.';
      };
      get = function () { return { filled: Object.keys(filled).length, total: total, collected: collected }; };
      set = function (o) { if (locked) return; if (o.all) { fd.forEach(function (_, ri) { gd.forEach(function (_, ci) { filled[ri + '-' + ci] = 1; }); }); } if (o.collected) collected = true; draw(); };
    }
    draw();
    return { node: node, get: get, set: set, lock: function () { locked = true; draw(); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): add two trinomials; multiply a monomial by a binomial.
     level 2 (Developed): subtract two trinomials; expand (px + q)(x + s).
     level 3 (Deep, stretch): multiply a binomial by a trinomial. */
  function coefSteps(lbl, res, why3, trapFn) {   // three "do" steps: the x², x and constant coefficients of a result
    return [[2, X + '<sup>2</sup>'], [1, X], [0, 'number']].map(function (p) {
      return { kind: 'do', type: 'num', q: lbl + ': what is the ' + (p[0] ? 'coefficient of ' + p[1] : 'constant (number) term') + '?', ans: [res[p[0]]], hint: why3[p[0]].hint, why: eq(why3[p[0]].w), trap: trapFn ? trapFn(p[0]) : undefined };
    });
  }
  function gen(level, R) {
    if (level === 1 || level === 2) {
      var sub = level === 2, a = [nz(R, -9, 9), nz(R, -7, 7), R.i(1, 5)], b = [nz(R, -9, 9), nz(R, -7, 7), R.i(1, 4)];
      if (sub && a[2] === b[2]) a[2]++;
      var res = addP(a, b, sub ? -1 : 1), op = sub ? ' − ' : ' + ';
      var addOpts = sub ? [{ t: poly(res) }, { t: poly([a[0] + b[0], a[1] + b[1], a[2] - b[2]]), say: 'You subtracted only the first term. The minus sign flips every term in the second bracket.' }, { t: poly(addP(a, b)), say: 'That adds the brackets. Subtracting flips every sign in the second bracket.' }, { t: poly([res[0], a[1] + b[1], res[2]]), say: 'Check the ' + X + ' terms: ' + term(a[1], 1) + ' − (' + term(b[1], 1) + ').' }]
        : [{ t: poly(res) }, { t: poly([res[0], a[1] - b[1], res[2]]), say: 'Check the sign of the ' + X + ' terms: ' + term(a[1], 1) + ' + (' + term(b[1], 1) + ').' }, { t: poly([res[0], res[1], 0, 0, res[2]]), say: X + '<sup>2</sup> + ' + X + '<sup>2</sup> is 2' + X + '<sup>2</sup>, not ' + X + '<sup>4</sup>: adding like terms keeps the exponent.' }, { t: poly([res[0], res[1], a[2] * b[2]]), say: 'Adding like terms adds their coefficients: ' + a[2] + ' + ' + b[2] + ', not ' + a[2] + ' × ' + b[2] + '.' }];
      var o1 = shuffle(R, addOpts);
      var bS = sub ? b.map(function (x) { return -x; }) : b;
      var why3 = [0, 1, 2].map(function (k) { var t = function (c) { return term(c, k) === '0' ? '0' : term(c, k); }; return { hint: sub ? 'Flip the sign of the second one, then combine.' : 'Add the coefficients of the like terms.', w: t(a[k]) + (sub ? ' − ' : ' + ') + '(' + t(b[k]) + ') = ' + (res[k] ? term(res[k], k) : '0') }; });
      var p1 = { mode: 'tiles', a: a, b: b, op: sub ? 'sub' : 'add' };
      var steps = [];
      if (sub) steps.push({ kind: 'decide', key: 'po-sub', type: 'mc', q: 'Part 1: how do you subtract ' + br(b) + '?', choices: ['Change the sign of every term in it, then combine like terms', 'Change the sign of its first term only', 'Subtract the first terms and add the rest'], ans: 0,
        trap: [{ choice: 1, say: 'The minus sign is in front of the whole bracket: −' + br(b) + ' = ' + poly(bS) + '.' }, { choice: 2, say: 'Every term of the bracket is subtracted, not just the first.' }], hint: 'Subtracting a bracket means adding the opposite of each term in it.', why: eq('−' + br(b) + ' = ' + poly(bS)) });
      else steps.push({ kind: 'decide', key: 'po-like', type: 'mc', q: 'Part 1: which terms can you add together?', choices: ['Like terms: same variable, same exponent', 'Any two terms', 'Only the numbers'], ans: 0,
        trap: [{ choice: 1, say: X + '<sup>2</sup> and ' + X + ' are different shapes of tile: they can\'t be combined.' }], hint: 'Look at the tile shapes: only matching shapes combine.', why: 'Only like terms combine: ' + X + '<sup>2</sup> with ' + X + '<sup>2</sup>, ' + X + ' with ' + X + ', numbers with numbers.' });
      steps = steps.concat(coefSteps('Part 1', res, why3, function (k) { return sub ? { v: [a[k] + b[k]].filter(function (x) { return x !== res[k]; }), say: 'Flip the sign: subtract ' + par(b[k]) + '.' } : { v: [a[k] - b[k]].filter(function (x) { return x !== res[k]; }), say: 'Add the coefficients, keeping their signs.' }; }).slice(sub ? 0 : 1));
      steps.push({ kind: 'do', type: 'mc', final: 1, q: 'Part 1: ' + br(a) + op + br(b) + ' = ?', choices: o1.choices, ans: o1.ans, trap: o1.trap, hint: 'Put your three coefficients together.', why: eq(br(a) + op + br(b) + ' = ' + poly(res)) });
      // part 2
      var f, g, prod, o2, p2;
      if (!sub) {
        var k1 = R.i(2, 6), m1 = nz(R, -7, 7); f = [0, k1]; g = [m1, 1]; prod = mulP(f, g);
        o2 = shuffle(R, [{ t: poly(prod) }, { t: poly([m1, 0, k1]), say: 'Multiply ' + term(k1, 1) + ' by <b>both</b> terms: ' + term(k1, 1) + ' × ' + sg(m1) + ' too.' }, { t: poly([0, 2 * k1 + k1 * m1]), say: X + ' · ' + X + ' = ' + X + '<sup>2</sup>, not 2' + X + '.' }, { t: poly([0, k1 + m1, k1]), say: 'Multiply ' + term(k1, 1) + ' × ' + sg(m1) + '; don\'t add.' }]);
        steps.push({ kind: 'decide', key: 'po-dist', type: 'mc', q: 'Part 2: ' + term(k1, 1) + br(g) + '. What do you do?', choices: ['Multiply ' + term(k1, 1) + ' by each term in the bracket', 'Multiply ' + term(k1, 1) + ' by the first term only', 'Add ' + term(k1, 1) + ' to each term'], ans: 0,
          trap: [{ choice: 1, say: 'The distributive property: the outside term multiplies <b>every</b> term inside.' }, { choice: 2, say: 'A term next to a bracket means multiply.' }], hint: 'Use the box: one row, two columns.', why: 'Distribute: ' + term(k1, 1) + ' multiplies both terms.' });
        steps.push({ kind: 'do', type: 'num', q: term(k1, 1) + ' · ' + X + ' = ? ' + X + '<sup>2</sup>', ans: [k1], hint: 'Multiply the numbers; ' + X + ' · ' + X + ' is ' + X + '<sup>2</sup>.', why: eq(term(k1, 1) + ' · ' + X + ' = ' + term(k1, 2)) });
        steps.push({ kind: 'do', type: 'num', q: term(k1, 1) + ' · ' + par(m1) + ' = ? ' + X, ans: [k1 * m1], hint: 'Multiply ' + k1 + ' × ' + par(m1) + '.', why: eq(term(k1, 1) + ' · ' + par(m1) + ' = ' + term(k1 * m1, 1)), trap: { v: [k1 + m1], say: 'Multiply, don\'t add.' } });
        steps.push({ kind: 'do', type: 'mc', final: 1, q: 'Part 2: ' + term(k1, 1) + br(g) + ' = ?', choices: o2.choices, ans: o2.ans, trap: o2.trap, hint: 'Put the two products together.', why: eq(term(k1, 1) + br(g) + ' = ' + poly(prod)) });
      } else {
        var pp = R.i(2, 4), q = nz(R, -6, 6), s2 = nz(R, -6, 6); f = [q, pp]; g = [s2, 1]; prod = mulP(f, g);
        if (prod[1] === 0) { s2 = s2 > 0 ? s2 + 1 : s2 - 1; g = [s2, 1]; prod = mulP(f, g); }
        o2 = shuffle(R, [{ t: poly(prod) }, { t: poly([q * s2, 0, pp]), say: 'You missed the middle terms: ' + term(pp, 1) + ' × ' + sg(s2) + ' and ' + sg(q) + ' × ' + X + '. There are 4 products.' }, { t: poly([q * s2, 2 * pp + pp * s2 + q]), say: X + ' · ' + X + ' = ' + X + '<sup>2</sup>, not 2' + X + '.' }, { t: poly([q * s2, pp * s2 - q, pp]), say: 'Check the sign of ' + sg(q) + ' × ' + X + ' when you collect the middle terms.' }, { t: poly([-q * s2, prod[1], pp]), say: 'Check the sign: ' + par(q) + ' × ' + par(s2) + '.' }].slice(0, 4));
        steps.push({ kind: 'decide', key: 'po-foil', type: 'mc', q: 'Part 2: ' + br(f) + br(g) + '. How many products do you need?', choices: ['4: each term times each term', '2: first × first, last × last', '3'], ans: 0,
          trap: [{ choice: 1, say: 'That misses the middle terms. In the box there are 2 × 2 = 4 boxes.' }, { choice: 2, say: '2 terms × 2 terms makes 4 products.' }], hint: 'Draw the box: 2 rows, 2 columns.', why: 'Every term meets every term: 2 × 2 = 4 products.' });
        steps.push({ kind: 'do', type: 'num', q: term(pp, 1) + ' · ' + X + ' = ? ' + X + '<sup>2</sup>', ans: [pp], hint: X + ' · ' + X + ' is ' + X + '<sup>2</sup>.', why: eq(term(pp, 1) + ' · ' + X + ' = ' + term(pp, 2)), trap: { v: [2 * pp], say: X + ' · ' + X + ' = ' + X + '<sup>2</sup>: the 2 is an exponent, not a coefficient.' } });
        steps.push({ kind: 'do', type: 'num', q: 'The middle terms: ' + term(pp, 1) + ' · ' + par(s2) + ' + ' + par(q) + ' · ' + X + ' = ? ' + X, ans: [prod[1]], hint: 'Find both products, then combine them.', why: eq(term(pp * s2, 1) + (q < 0 ? ' − ' : ' + ') + term(Math.abs(q), 1) + ' = ' + term(prod[1], 1)), trap: { v: [pp * s2, q, pp * s2 - q].filter(function (x) { return x !== prod[1]; }), say: 'There are two middle products. Find both, and keep their signs.' } });
        steps.push({ kind: 'do', type: 'num', q: 'The last product: ' + par(q) + ' · ' + par(s2) + ' = ?', ans: [q * s2], hint: 'Watch the signs.', why: eq(par(q) + ' · ' + par(s2) + ' = ' + sg(q * s2)), trap: { v: [-q * s2, q + s2].filter(function (x) { return x !== q * s2; }), say: 'Multiply, and check the sign.' } });
        steps.push({ kind: 'do', type: 'mc', final: 1, q: 'Part 2: ' + br(f) + br(g) + ' = ?', choices: o2.choices, ans: o2.ans, trap: o2.trap, hint: 'Write the ' + X + '<sup>2</sup> term, the middle term and the number.', why: eq(br(f) + br(g) + ' = ' + term(pp, 2) + (s2 < 0 ? ' − ' : ' + ') + term(Math.abs(pp * s2), 1) + (q < 0 ? ' − ' : ' + ') + term(Math.abs(q), 1) + (q * s2 < 0 ? ' − ' : ' + ') + Math.abs(q * s2)) + eq(br(f) + br(g) + ' = ' + poly(prod)) });
      }
      p2 = { mode: 'box', f: f, g: g };
      return {
        q: 'Simplify each one.<br>Part 1: ' + br(a) + op + br(b) + '<br>Part 2: ' + (sub ? br(f) + br(g) : term(f[1], 1) + br(g)),
        fig: { manip: { parts: [p1, p2] } },
        steps: steps,
        verify: function () { return sameAt(function (x) { return sub ? val(a, x) - val(b, x) : val(a, x) + val(b, x); }, function (x) { return val(res, x); }) && sameAt(function (x) { return val(f, x) * val(g, x); }, function (x) { return val(prod, x); }) && o1.choices[o1.ans] === poly(res) && o2.choices[o2.ans] === poly(prod); }
      };
    }
    // level 3: (px + m)(x² + bx + c)
    var p3 = R.pick([1, 1, 2]), m = nz(R, -5, 5), bb = nz(R, -5, 5), c = nz(R, -6, 6), F = [m, p3], G = [c, bb, 1], P = mulP(F, G);
    var o3 = shuffle(R, [{ t: poly(P) }, { t: poly([m * c, 0, 0, p3]), say: 'You missed the middle terms. There are 2 × 3 = 6 products.' },
      { t: poly([m * c, p3 * c, p3 * bb, p3]), say: 'You multiplied ' + sg(m) + ' only by the last term. It multiplies all three terms.' },
      { t: poly([m * c, p3 * c + m * bb + 2 * p3 * bb, m, p3]), say: X + ' · ' + X + ' = ' + X + '<sup>2</sup>, not 2' + X + '.' },
      { t: poly([m * c, p3 * c - m * bb, P[2], p3]), say: 'Check the signs when you collect the ' + X + ' terms.' }]);
    if (o3.choices.length > 4) { var ri = o3.choices.length - 1 === o3.ans ? o3.choices.length - 2 : o3.choices.length - 1; o3.choices.splice(ri, 1); o3.trap = o3.trap.filter(function (t) { return t.choice !== ri; }).map(function (t) { return { choice: t.choice > ri ? t.choice - 1 : t.choice, say: t.say }; }); if (o3.ans > ri) o3.ans--; }
    var px = term(p3, 1);
    return {
      q: 'Multiply and simplify: ' + br(F) + br(G),
      fig: { manip: { mode: 'box', f: F, g: G } },
      steps: [
        { kind: 'decide', key: 'po-six', type: 'mc', q: 'How many products do you need?', choices: ['6: each of the 2 terms times each of the 3 terms', '3: one for each term of the trinomial', '2: first × first and last × last'], ans: 0,
          trap: [{ choice: 1, say: 'Both terms of ' + br(F) + ' multiply all three terms: 2 × 3 = 6.' }, { choice: 2, say: 'That misses the middle terms. The box has 2 rows and 3 columns.' }], hint: 'Draw the box: 2 rows, 3 columns.', why: '2 × 3 = 6 boxes, one product in each.' },
        { kind: 'do', type: 'num', q: 'Top row, first box: ' + px + ' · ' + X + '<sup>2</sup> = ? ' + X + '<sup>3</sup>', ans: [p3], hint: X + ' · ' + X + '<sup>2</sup>: add the exponents, 1 + 2.', why: eq(px + ' · ' + X + '<sup>2</sup> = ' + term(p3, 3)), trap: { v: [2 * p3, 3 * p3].filter(function (x) { return x !== p3; }), say: 'Multiplying adds exponents: ' + X + ' · ' + X + '<sup>2</sup> = ' + X + '<sup>3</sup>. The coefficient is just ' + p3 + '.' } },
        { kind: 'do', type: 'num', q: 'The ' + X + '<sup>2</sup> boxes: ' + px + ' · ' + term(bb, 1) + ' and ' + par(m) + ' · ' + X + '<sup>2</sup>. Together they make ? ' + X + '<sup>2</sup>', ans: [P[2]], hint: 'Find both products, then add their coefficients.', why: eq(term(p3 * bb, 2) + (m < 0 ? ' − ' : ' + ') + term(Math.abs(m), 2) + ' = ' + (P[2] ? term(P[2], 2) : '0')),
          trap: { v: [p3 * bb, m, 2 * p3 * bb].filter(function (x) { return x !== P[2]; }), say: 'Two boxes make ' + X + '<sup>2</sup>. Find both and add them.' } },
        { kind: 'do', type: 'num', q: 'The ' + X + ' boxes: ' + px + ' · ' + par(c) + ' and ' + par(m) + ' · ' + term(bb, 1) + '. Together they make ? ' + X, ans: [P[1]], hint: 'Two boxes again. Watch the signs.', why: eq(term(p3 * c, 1) + (m * bb < 0 ? ' − ' : ' + ') + term(Math.abs(m * bb), 1) + ' = ' + (P[1] ? term(P[1], 1) : '0')),
          trap: { v: [p3 * c, m * bb, p3 * c - m * bb].filter(function (x) { return x !== P[1]; }), say: 'Find both ' + X + ' products and keep their signs.' } },
        { kind: 'do', type: 'num', q: 'The number box: ' + par(m) + ' · ' + par(c) + ' = ?', ans: [m * c], hint: 'Watch the signs.', why: eq(par(m) + ' · ' + par(c) + ' = ' + sg(m * c)), trap: { v: [-m * c, m + c].filter(function (x) { return x !== m * c; }), say: 'Multiply, and check the sign.' } },
        { kind: 'decide', key: 'po-collect', type: 'mc', q: 'You have six products. What next?', choices: ['Collect like terms: add the boxes with the same power of ' + X, 'Add all six coefficients into one number', 'Nothing: write the six products as they are'], ans: 0,
          trap: [{ choice: 1, say: 'Only like terms (same power of ' + X + ') combine.' }, { choice: 2, say: 'Simplify means collect the like terms.' }], hint: 'Same colour boxes in the area model are like terms.', why: 'The two ' + X + '<sup>2</sup> boxes combine, and so do the two ' + X + ' boxes.' },
        { kind: 'do', type: 'mc', final: 1, q: br(F) + br(G) + ' = ?', choices: o3.choices, ans: o3.ans, trap: o3.trap, hint: 'Use your four results, highest power first.', why: eq(br(F) + br(G) + ' = ' + poly(P)) }
      ],
      verify: function () { return sameAt(function (x) { return val(F, x) * val(G, x); }, function (x) { return val(P, x); }) && o3.choices[o3.ans] === poly(P) && o3.choices.length >= 3; }
    };
  }

  var X2 = X + '<sup>2</sup>';
  SK['oa-poly-ops'] = {
    id: 'oa-poly-ops', area: 'OA', name: 'Add, subtract and multiply polynomials', full: 'Add, subtract and multiply polynomials',
    manip: manip, gen: gen,
    hook: {
      q: 'A square garden is ' + X + ' m on each side. You make it 3 m longer and 2 m wider. Which expression is the new area?',
      choices: [X2 + ' + 5' + X + ' + 6', X2 + ' + 6', '2' + X + ' + 5' + X + ' + 6'], ans: 0,
      after: 'The new garden is (' + X + ' + 3) by (' + X + ' + 2). Split it into four rectangles: ' + X2 + ', 3' + X + ', 2' + X + ' and 6, which make ' + X2 + ' + 5' + X + ' + 6. Forgetting the two middle rectangles is the most common slip. Here is how to add, subtract and multiply polynomials.'
    },
    notes: [
      { text: '<b>Like terms</b> have the same variable and exponent, so they are the same shape of tile. Press 🧲 Combine like terms.',
        manip: { mode: 'tiles', a: [-1, 3, 2], b: [4, -5, 1], op: 'add', live: true }, blank: { type: 'type', text: '2' + X2 + ' + ' + X2 + ' = {{0}}' + X2, ans: [3], no: 'Count the blue squares: 2 and 1.' },
        keep: 'Like terms: same variable, same exponent. 2' + X2 + ' + ' + X2 + ' = {{0}}' + X2 + ' (the exponent stays 2).' },
      { text: 'A red tile and a coloured tile of the same shape make a zero pair. There are 3 green ' + X + ' tiles and 5 red ones.',
        blank: { type: 'type', text: 'After the zero pairs cancel, {{0}} red ' + X + ' tiles are left.', ans: [2], no: '3 pairs cancel, leaving 5 − 3 red tiles.' },
        keep: '3' + X + ' − 5' + X + ' = −2' + X + ': {{0}} red ' + X + ' tiles are left.' },
      { text: 'So which is (2' + X2 + ' + 3' + X + ' − 1) + (' + X2 + ' − 5' + X + ' + 4)?',
        blank: { type: 'choose', choices: ['3' + X2 + ' − 2' + X + ' + 3', '3' + X + '<sup>4</sup> − 2' + X2 + ' + 3', '2' + X2 + ' − 2' + X + ' + 3'], ans: 0, no: 'Combine each shape: 2 + 1 blue, 3 − 5 green, −1 + 4 yellow. Exponents don\'t change when you add.' },
        keep: '(2' + X2 + ' + 3' + X + ' − 1) + (' + X2 + ' − 5' + X + ' + 4) = 3' + X2 + ' − 2' + X + ' + 3' },
      { text: 'Subtracting a bracket means adding the opposite of <b>every</b> term in it. Press ± Flip, then 🧲 Combine.',
        manip: { mode: 'tiles', a: [5, -2, 3], b: [-1, 4, 1], op: 'sub', live: true }, blank: { type: 'manip', check: function (s) { return s.flipped && s.combined; }, ans: 'flipped and combined', fill: function (m) { m.set({ flipped: true, combined: true }); }, no: 'Press ± Flip the second bracket, then 🧲 Combine like terms.' },
        keep: '(3' + X2 + ' − 2' + X + ' + 5) − (' + X2 + ' + 4' + X + ' − 1) = 3' + X2 + ' − 2' + X + ' + 5 − ' + X2 + ' − 4' + X + ' + 1, which is 2' + X2 + ' − 6' + X + ' + 6.' },
      { text: 'Kim writes (3' + X2 + ' − 2' + X + ' + 5) − (' + X2 + ' + 4' + X + ' − 1) = 2' + X2 + ' + 2' + X + ' + 4. What went wrong?',
        blank: { type: 'choose', choices: ['She subtracted only the first term: 4' + X + ' and −1 must flip too', 'Nothing: it is right', 'She should have added the ' + X2 + ' terms'], ans: 0, no: 'The minus sign in front of the bracket flips every term inside it.' },
        keep: 'Trap: subtracting only the first term. The minus flips <b>every</b> term in the bracket.' },
      { text: 'Multiplying adds exponents, so ' + X + ' · ' + X + ' = ' + X + '<sup>1 + 1</sup>. What is ' + X + ' · ' + X + '?',
        blank: { type: 'choose', choices: [X2, '2' + X], ans: 0, no: X + ' + ' + X + ' is 2' + X + ', but ' + X + ' · ' + X + ' is ' + X2 + '.' },
        keep: 'Trap: ' + X + ' · ' + X + ' = ' + X2 + ', not 2' + X + ' (that is ' + X + ' + ' + X + ').' },
      { text: 'To multiply (2' + X + ' + 3)(' + X + ' − 4), every term meets every term. Tap each box of the area model.',
        manip: { mode: 'box', f: [3, 2], g: [-4, 1], live: true }, blank: { type: 'manip', check: function (s) { return s.filled === s.total; }, ans: 'all four boxes', fill: function (m) { m.set({ all: true }); }, no: 'Tap all four boxes: each is a row term × a column term.' },
        keep: 'Box: 2' + X + ' · ' + X + ' = 2' + X2 + ', 2' + X + ' · (−4) = −8' + X + ', 3 · ' + X + ' = 3' + X + ', 3 · (−4) = −12.' },
      { text: 'Now collect the like terms: the two middle boxes are both ' + X + ' terms, −8' + X + ' and 3' + X + '.',
        blank: { type: 'type', text: '(2' + X + ' + 3)(' + X + ' − 4) = 2' + X2 + ' − {{0}}' + X + ' − 12', ans: [5], no: '−8 + 3 is −5.' },
        keep: '(2' + X + ' + 3)(' + X + ' − 4) = 2' + X2 + ' − {{0}}' + X + ' − 12. Trap: don\'t miss the middle terms.' }
    ],
    example: {
      q: 'Expand and simplify (3' + X + ' − 2)(' + X + ' + 5).',
      fig: { manip: { mode: 'box', f: [-2, 3], g: [5, 1] } },
      steps: [
        { type: 'mc', q: 'How many products do you need?', choices: ['4', '2', '3'], ans: 0 },
        { type: 'num', q: '3' + X + ' · ' + X + ' = ? ' + X2, ans: [3] },
        { type: 'num', q: 'The middle terms: 3' + X + ' · 5 + (−2) · ' + X + ' = ? ' + X, ans: [13] },
        { type: 'num', q: 'The last product: (−2) · 5 = ?', ans: [-10] },
        { type: 'mc', q: 'So (3' + X + ' − 2)(' + X + ' + 5) = ?', choices: ['3' + X2 + ' + 13' + X + ' − 10', '3' + X2 + ' − 10', '3' + X2 + ' + 17' + X + ' − 10'], ans: 0 }
      ],
      whys: ['2 terms × 2 terms: 4 boxes.', eq('3' + X + ' · ' + X + ' = 3' + X2), eq('15' + X + ' − 2' + X + ' = 13' + X), eq('(−2) · 5 = −10'),
        eq('(3' + X + ' − 2)(' + X + ' + 5) = 3' + X2 + ' + 15' + X + ' − 2' + X + ' − 10') + eq('(3' + X + ' − 2)(' + X + ' + 5) = 3' + X2 + ' + 13' + X + ' − 10')]
    },
    summaryTitle: 'Polynomial operations'
  };
})();
