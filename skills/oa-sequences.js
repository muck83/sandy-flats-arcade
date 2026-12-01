/* Skill: Arithmetic and geometric sequences (oa-sequences).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a growth chart of term cards that
   toggles between "add d" and "multiply by r", guided practice in decide / do steps, then On your own. Problems are
   generated fresh each time; every answer is computed from the explicit formula and checked a second way by stepping
   through the sequence term by term with the recursive rule. */
(function () {
  'use strict';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var eq = function (h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; };
  var v = function (s) { return '<i class="mv">' + s + '</i>'; };
  function sg(n) { return (n < 0 ? '−' : '') + Math.abs(n); }
  function par(n) { return n < 0 ? '(' + sg(n) + ')' : String(n); }
  var N = v('n'), AN = v('a') + '<sub>' + N + '</sub>', AN1 = v('a') + '<sub>' + N + ' − 1</sub>';
  function ak(k) { return v('a') + '<sub>' + k + '</sub>'; }
  function list(t) { return t.map(sg).join(', ') + ', …'; }
  // a + d(n − 1), written the textbook way
  function arith(a, d) { return AN + ' = ' + sg(a) + (d < 0 ? ' − ' : ' + ') + (Math.abs(d) === 1 ? '' : Math.abs(d)) + '(' + N + ' − 1)'; }
  function arithN(a, d) { return AN + ' = ' + sg(a) + (d < 0 ? ' − ' : ' + ') + (Math.abs(d) === 1 ? '' : Math.abs(d)) + N; }
  function geo(a, r, ex) { return AN + ' = ' + (a === 1 ? '' : sg(a) + ' · ') + par(r) + '<sup>' + (ex || N + ' − 1') + '</sup>'; }
  function recA(a, d) { return ak(1) + ' = ' + sg(a) + ';&nbsp; ' + AN + ' = ' + AN1 + (d < 0 ? ' − ' : ' + ') + Math.abs(d); }
  function recG(a, r) { return ak(1) + ' = ' + sg(a) + ';&nbsp; ' + AN + ' = ' + r + ' · ' + AN1; }
  function walkA(a, d, k) { var t = a; for (var i = 1; i < k; i++) t += d; return t; }   // the independent check: step by step
  function walkG(a, r, k) { var t = a; for (var i = 1; i < k; i++) t *= r; return t; }
  function shuffle(R, opts) {   // opts[0] is right; returns { choices, ans, order }
    var idx = opts.map(function (_, i) { return i; });
    for (var i = idx.length - 1; i > 0; i--) { var j = R.i(0, i), t = idx[i]; idx[i] = idx[j]; idx[j] = t; }
    return { choices: idx.map(function (i) { return opts[i]; }), ans: idx.indexOf(0), pos: function (k) { return idx.indexOf(k); } };
  }

  function css() {
    if (typeof document === 'undefined' || document.getElementById('sk-oa-sequences')) return;
    var s = document.createElement('style'); s.id = 'sk-oa-sequences';
    s.textContent = [
      '.sq-manip{margin:10px 0;max-width:660px;background:var(--paper,#F7F3E3);color:var(--paperink,#1B1A22);border-radius:12px;padding:10px 12px}',
      '.sq-svg{width:100%;height:auto;display:block}',
      '.sq-bar{fill:#9CC8F2;stroke:#1F5FA8;stroke-width:2}.sq-bar.g{fill:#F6C08E;stroke:#B25E14}',
      '.sq-unk{fill:#fff;stroke:#5A5468;stroke-width:2;stroke-dasharray:6 4}',
      '.sq-val{font:600 16px "STIX Two Text","Times New Roman",serif;fill:#1B1A22;text-anchor:middle}',
      '.sq-n{font:italic 600 15px "STIX Two Text","Times New Roman",serif;fill:#1B1A22;text-anchor:middle}',
      '.sq-ar{stroke:#7A3FC4;stroke-width:2;fill:none}.sq-al{font:700 14px var(--ui,sans-serif);fill:#5B2A99;text-anchor:middle}',
      '.sq-base{stroke:#1B1A22;stroke-width:1.5}',
      '.sq-cap{font:700 13px var(--ui,sans-serif);color:#3A3550;margin:2px 0}',
      '.sq-ctl{display:flex;flex-wrap:wrap;gap:6px 14px;justify-content:center;align-items:center;margin-top:6px;font-size:14px}',
      '.sq-ctl span{display:flex;align-items:center;gap:4px}.sq-ctl b{min-width:2em;text-align:center;font-family:var(--mono)}',
      '.sq-ctl .btn{background:#fff;color:#1B1A22;border-color:#B9B09A}.sq-ctl .btn[aria-pressed=true]{background:#1B1A22;color:#fff}',
      '.sq-read{font-size:16px;line-height:1.5;margin-top:6px;min-height:1.4em}'
    ].join('\n');
    document.head.appendChild(s);
  }

  /* ---------------- the manipulative: a growth chart of term cards ----------------
     Interactive: cfg { mode: 'add' | 'mul', a1, d, r, count } with buttons to switch the rule, change a₁, d or r, and add
     or remove terms. Fixed (for problems): cfg.seqs = [{ terms: [7, 11, null, ...], cap, mul }] draws the given terms
     only, with dashed "?" cards for unknown terms and no step labels. */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', locked = false;
    function sv(tag, at, t) { var x = document.createElementNS(NS, tag); for (var k in at) x.setAttribute(k, at[k]); if (t != null) x.textContent = t; return x; }
    var node = document.createElement('div'); node.className = 'sq-manip';
    function chart(terms, mul, labels, startN) {
      var n = terms.length, W = Math.max(360, 70 * n + 40), H = 200, base = 160, top = 34, bw = 40, gap = (W - 40 - bw * n) / Math.max(1, n - 1);
      var mx = Math.max.apply(null, terms.filter(function (t) { return t != null; }).map(Math.abs).concat([1]));
      var svg = sv('svg', { 'class': 'sq-svg', viewBox: '0 0 ' + W + ' ' + H, role: 'img' });
      svg.style.maxWidth = Math.round(W * 1.15) + 'px';
      svg.appendChild(sv('line', { 'class': 'sq-base', x1: 10, y1: base, x2: W - 10, y2: base }));
      var X = function (i) { return 20 + i * (bw + gap); }, desc = [];
      terms.forEach(function (t, i) {
        var x = X(i);
        if (t == null) { svg.appendChild(sv('rect', { 'class': 'sq-unk', x: x, y: top, width: bw, height: base - top, rx: 4 })); svg.appendChild(sv('text', { 'class': 'sq-val', x: x + bw / 2, y: (top + base) / 2 + 6 }, '?')); desc.push('unknown'); }
        else { var h = Math.max(4, (base - top) * Math.abs(t) / mx); svg.appendChild(sv('rect', { 'class': 'sq-bar' + (mul ? ' g' : ''), x: x, y: base - h, width: bw, height: h, rx: 4 })); svg.appendChild(sv('text', { 'class': 'sq-val', x: x + bw / 2, y: base - h - 6 }, sg(t))); desc.push(sg(t)); }
        var lab = sv('text', { 'class': 'sq-n', x: x + bw / 2, y: base + 22 }, 'a'); lab.appendChild(sv('tspan', { dy: 5, 'font-size': 11 }, String((startN || 1) + i))); svg.appendChild(lab);
        if (labels && i < n - 1) {
          var x1 = x + bw / 2 + 6, x2 = X(i + 1) + bw / 2 - 6, y = 22;
          svg.appendChild(sv('path', { 'class': 'sq-ar', d: 'M' + x1 + ' ' + (y + 8) + ' Q' + (x1 + x2) / 2 + ' ' + (y - 8) + ' ' + x2 + ' ' + (y + 8) }));
          svg.appendChild(sv('text', { 'class': 'sq-al', x: (x1 + x2) / 2, y: y - 4 }, labels));
        }
      });
      svg.setAttribute('aria-label', 'Term cards: ' + desc.join(', ') + '.');
      return svg;
    }
    if (cfg.seqs) {   // fixed figure for a problem: nothing to operate, nothing that gives an answer
      cfg.seqs.forEach(function (q) { if (q.cap) { var c = document.createElement('div'); c.className = 'sq-cap'; c.textContent = q.cap; node.appendChild(c); } node.appendChild(chart(q.terms, q.mul, null, q.start)); });
      return { node: node, get: function () { return {}; }, set: function () { }, lock: function () { } };
    }
    if (cfg.still) { node.style.display = 'none'; return { node: node, get: function () { return {}; }, set: function () { }, lock: function () { } }; }
    var st = { mode: cfg.mode || 'add', a1: cfg.a1 == null ? 2 : cfg.a1, d: cfg.d == null ? 3 : cfg.d, r: cfg.r == null ? 2 : cfg.r, count: cfg.count || 4 };
    var host = document.createElement('div'), ctl = document.createElement('div'), read = document.createElement('div');
    ctl.className = 'sq-ctl'; read.className = 'sq-read'; read.setAttribute('aria-live', 'polite');
    node.appendChild(host); node.appendChild(ctl); node.appendChild(read);
    function terms() { var t = [st.a1]; for (var i = 1; i < st.count; i++) t.push(st.mode === 'add' ? t[i - 1] + st.d : t[i - 1] * st.r); return t; }
    function draw(focusLabel) {
      host.innerHTML = ''; var t = terms(), add = st.mode === 'add';
      host.appendChild(chart(t, !add, add ? (st.d < 0 ? '− ' + Math.abs(st.d) : '+ ' + st.d) : '× ' + st.r));
      ctl.innerHTML = '';
      function b(txt, lab, f, pressed) { var x = document.createElement('button'); x.type = 'button'; x.className = 'btn small'; x.textContent = txt; x.setAttribute('aria-label', lab); if (pressed != null) x.setAttribute('aria-pressed', pressed ? 'true' : 'false'); x.disabled = locked; x.onclick = function () { f(); draw(lab); }; return x; }
      var rule = document.createElement('span');
      rule.appendChild(b('➕ add d', 'Rule: add d each time', function () { st.mode = 'add'; }, add));
      rule.appendChild(b('✖ multiply by r', 'Rule: multiply by r each time', function () { st.mode = 'mul'; }, !add));
      ctl.appendChild(rule);
      function grp(label, key, lo, hi) {
        var sp = document.createElement('span'), out = document.createElement('b');
        sp.appendChild(document.createTextNode(label + ' ')); out.textContent = sg(st[key]);
        sp.appendChild(b('−', label + ' down', function () { st[key] = Math.max(lo, st[key] - 1); if (key === 'r' && st.r === 0) st.r = -1; }));
        sp.appendChild(out);
        sp.appendChild(b('+', label + ' up', function () { st[key] = Math.min(hi, st[key] + 1); if (key === 'r' && st.r === 0) st.r = 1; }));
        ctl.appendChild(sp);
      }
      grp('first term', 'a1', 1, 20);
      if (add) grp('d', 'd', -9, 9); else grp('r', 'r', 2, 5);
      var nb = document.createElement('span');
      nb.appendChild(b('◀ Remove', 'Remove the last term', function () { st.count = Math.max(2, st.count - 1); }));
      nb.appendChild(b('Next term ▶', 'Add the next term', function () { st.count = Math.min(8, st.count + 1); }));
      ctl.appendChild(nb);
      if (focusLabel) { var f = ctl.querySelector('[aria-label="' + focusLabel + '"]'); if (f) f.focus(); }
      if (cfg.noRead) { read.innerHTML = ''; return; }
      read.innerHTML = 'Terms: ' + t.map(sg).join(', ') + '. ' + (add ? 'Arithmetic: each term is the one before ' + (st.d < 0 ? '− ' + Math.abs(st.d) : '+ ' + st.d) + ' (common difference ' + v('d') + ' = ' + sg(st.d) + ').' : 'Geometric: each term is the one before × ' + st.r + ' (common ratio ' + v('r') + ' = ' + st.r + ').');
    }
    draw();
    return { node: node, get: function () { return { mode: st.mode, a1: st.a1, d: st.d, r: st.r, count: st.count, terms: terms() }; },
      set: function (o) { if (locked) return; for (var k in o) st[k] = o[k]; draw(); }, lock: function () { locked = true; draw(); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): an arithmetic sequence: find d and a far term.
     level 2 (Developed): the nth term of an arithmetic sequence, and a term of a geometric sequence.
     level 3 (Deep, stretch): find a sequence from two of its terms; recursive and explicit forms. */
  function typeStep(key, t, mul) {
    return { kind: 'decide', key: key, type: 'mc', q: list(t) + ': what kind of sequence is it?', choices: ['Arithmetic: add the same number each time', 'Geometric: multiply by the same number each time', 'Neither'], ans: mul ? 1 : 0,
      trap: mul ? [{ choice: 0, say: 'The jumps are not the same size: ' + sg(t[1] - t[0]) + ', then ' + sg(t[2] - t[1]) + '. Try dividing instead.' }] : [{ choice: 1, say: 'Check: ' + sg(t[1]) + ' ÷ ' + par(t[0]) + ' and ' + sg(t[2]) + ' ÷ ' + par(t[1]) + ' are not equal, but the differences are.' }],
      hint: 'Find the difference between neighbours. Is it the same each time? If not, try dividing.', why: mul ? 'Each term is the one before × ' + (t[1] / t[0]) + ': geometric.' : 'Each term is the one before ' + (t[1] - t[0] < 0 ? '− ' + Math.abs(t[1] - t[0]) : '+ ' + (t[1] - t[0])) + ': arithmetic.' };
  }
  function gen(level, R) {
    if (level === 1) {
      var a = R.i(2, 15), d = R.i(2, 9), k = R.i(8, 15), t = [a, a + d, a + 2 * d, a + 3 * d], ans = a + (k - 1) * d;
      return {
        q: 'The sequence ' + list(t) + ' keeps going the same way. Find the common difference ' + v('d') + ' and the ' + k + 'th term, ' + ak(k) + '.',
        fig: { manip: { seqs: [{ terms: t }] } },
        steps: [
          typeStep('sq-type', t, false),
          { kind: 'do', type: 'num', final: 1, lab: 'Common difference ' + v('d') + ' =', q: 'What is the common difference ' + v('d') + '?', ans: [d], hint: 'Take any term away from the next one.', why: eq(v('d') + ' = ' + sg(t[1]) + ' − ' + sg(t[0])) + eq(sg(t[1]) + ' − ' + sg(t[0]) + ' = ' + d),
            trap: { v: [t[1] / t[0]].filter(function (x) { return x !== d; }), say: 'An arithmetic sequence has a common <b>difference</b>: subtract, don\'t divide.' } },
          { kind: 'decide', key: 'sq-jumps', type: 'mc', q: 'How many jumps of ' + d + ' are there from ' + ak(1) + ' to ' + ak(k) + '?', choices: [String(k - 1), String(k), String(k + 1)], ans: 0,
            trap: [{ choice: 1, say: 'From ' + ak(1) + ' to ' + ak(2) + ' is one jump, so from ' + ak(1) + ' to ' + ak(k) + ' is ' + k + ' − 1 jumps.' }, { choice: 2, say: 'Count the gaps between the cards, not the cards.' }],
            hint: 'From the 1st term to the 2nd is 1 jump. From the 1st to the 3rd?', why: 'From ' + ak(1) + ' to ' + ak(k) + ' is ' + (k - 1) + ' jumps: that is why the formula uses ' + N + ' − 1.' },
          { kind: 'do', type: 'num', final: 1, lab: ak(k) + ' =', q: ak(k) + ' = ' + a + ' + ' + (k - 1) + ' × ' + d + ' = ?', ans: [ans], hint: 'Multiply first, then add.', why: eq(ak(k) + ' = ' + a + ' + ' + d + '(' + k + ' − 1)') + eq(ak(k) + ' = ' + a + ' + ' + d * (k - 1)) + eq(ak(k) + ' = ' + ans),
            trap: [{ v: [a + k * d], say: 'That uses ' + k + ' jumps. There are only ' + (k - 1) + '.' }, { v: [(a + (k - 1)) * d, k * d], say: 'Multiply the jumps by ' + d + ' first, then add the first term.' }] }
        ],
        verify: function () { return walkA(a, d, k) === ans; }
      };
    }
    if (level === 2) {
      var a2 = R.i(2, 20), d2 = R.pick([2, 3, 4, 5, 6, 7, 8, -2, -3, -4]), t2 = [a2, a2 + d2, a2 + 2 * d2, a2 + 3 * d2];
      if (d2 < 0 && a2 < 10) { a2 += 12; t2 = [a2, a2 + d2, a2 + 2 * d2, a2 + 3 * d2]; }
      var opts = shuffle(R, [arith(a2, d2), arithN(a2, d2), arith(a2, -d2), geo(a2, d2)]);
      var g1 = R.i(1, 5), r = R.pick([2, 2, 3, 3, 4]), k2 = R.i(5, 7), tg = [g1, g1 * r, g1 * r * r], gAns = g1 * Math.pow(r, k2 - 1), dd = tg[1] - tg[0];
      var gTraps = [g1 * Math.pow(r, k2), g1 + (k2 - 1) * dd, dd > 1 && dd !== r ? g1 * Math.pow(dd, k2 - 1) : null].filter(function (x) { return x != null && x !== gAns; });
      return {
        q: 'Part 1: write the ' + N + 'th term of ' + list(t2) + '<br>Part 2: find the ' + k2 + 'th term of ' + list(tg),
        fig: { manip: { seqs: [{ terms: t2, cap: 'Part 1' }, { terms: tg, mul: true, cap: 'Part 2' }] } },
        steps: [
          typeStep('sq-type', t2, false),
          { kind: 'do', type: 'num', q: 'Part 1: what is the common difference ' + v('d') + '?', ans: [d2], hint: 'Subtract a term from the one after it. Is the sequence going up or down?', why: eq(v('d') + ' = ' + sg(t2[1]) + ' − ' + sg(t2[0])) + eq(sg(t2[1]) + ' − ' + sg(t2[0]) + ' = ' + sg(d2)),
            trap: { v: [-d2], say: 'Check the sign: the terms go ' + (d2 < 0 ? 'down, so ' + v('d') + ' is negative.' : 'up, so ' + v('d') + ' is positive.') } },
          { kind: 'decide', key: 'sq-n1', type: 'mc', q: 'The explicit formula is ' + AN + ' = ' + ak(1) + ' + ' + v('d') + '(' + N + ' − 1). Why ' + N + ' − 1 and not ' + N + '?', choices: ['The 1st term has had no jumps yet: the ' + N + 'th term has had ' + N + ' − 1', 'It makes the numbers smaller', 'It doesn\'t matter: both work'], ans: 0,
            trap: [{ choice: 2, say: 'Test ' + N + ' = 1: ' + a2 + ' + ' + par(d2) + ' × 1 is ' + (a2 + d2) + ', not the first term ' + a2 + '.' }],
            hint: 'Put ' + N + ' = 1 into each version. Which gives the first term?', why: 'The ' + N + 'th term is ' + N + ' − 1 jumps after the first.' },
          { kind: 'do', type: 'mc', final: 1, q: 'Which is the ' + N + 'th term of ' + list(t2) + '?', choices: opts.choices, ans: opts.ans,
            trap: [{ choice: opts.pos(1), say: 'Test ' + N + ' = 1: it gives ' + (a2 + d2) + ', not ' + a2 + '. Use ' + N + ' − 1.' }, { choice: opts.pos(2), say: 'Check the sign of ' + v('d') + ': the terms go ' + (d2 < 0 ? 'down' : 'up') + '.' }, { choice: opts.pos(3), say: 'That is a geometric formula (multiplying). This sequence adds the same number.' }],
            hint: 'Check your choice with ' + N + ' = 1 and ' + N + ' = 2.', why: eq(arith(a2, d2)) + 'Check: ' + N + ' = 2 gives ' + a2 + ' + ' + par(d2) + ' = ' + sg(t2[1]) + ' ✓' },
          typeStep('sq-type2', tg, true),
          { kind: 'decide', key: 'sq-ratio', type: 'mc', q: 'Part 2: how do you find the common ratio ' + v('r') + '?', choices: ['Divide: ' + tg[1] + ' ÷ ' + tg[0], 'Subtract: ' + tg[1] + ' − ' + tg[0], 'Add: ' + tg[0] + ' + ' + tg[1]], ans: 0,
            trap: [{ choice: 1, say: 'Subtracting finds a difference. A <b>ratio</b> comes from dividing.' }],
            hint: 'What do you multiply ' + tg[0] + ' by to get ' + tg[1] + '?', why: eq(v('r') + ' = ' + tg[1] + ' ÷ ' + tg[0]) + eq(tg[1] + ' ÷ ' + tg[0] + ' = ' + r) },
          { kind: 'do', type: 'num', q: 'The ' + k2 + 'th term is ' + tg[0] + ' × ' + v('r') + ' to what power?', ans: [k2 - 1], hint: 'From ' + ak(1) + ' to ' + ak(k2) + ' is how many multiplications?', why: eq(ak(k2) + ' = ' + tg[0] + ' · ' + r + '<sup>' + (k2 - 1) + '</sup>'),
            trap: { v: [k2], say: 'Only ' + (k2 - 1) + ' multiplications get you from the 1st term to the ' + k2 + 'th.' } },
          { kind: 'do', type: 'num', final: 1, lab: ak(k2) + ' =', q: ak(k2) + ' = ' + tg[0] + ' · ' + r + '<sup>' + (k2 - 1) + '</sup> = ?', ans: [gAns], hint: 'Work out ' + r + '<sup>' + (k2 - 1) + '</sup> first, then multiply by ' + tg[0] + '.', why: eq(ak(k2) + ' = ' + tg[0] + ' · ' + Math.pow(r, k2 - 1)) + eq(ak(k2) + ' = ' + gAns),
            trap: { v: gTraps, say: 'Use ' + ak(1) + ' · ' + v('r') + '<sup>' + N + ' − 1</sup>: multiply by ' + r + ' each time (not add), and use ' + (k2 - 1) + ' as the exponent.' } }
        ],
        verify: function () { var ok = true; for (var n = 1; n <= 6; n++) ok = ok && walkA(a2, d2, n) === a2 + d2 * (n - 1); return ok && walkG(g1, r, k2) === gAns && opts.choices[opts.ans] === arith(a2, d2); }
      };
    }
    // level 3: two terms given
    if (R.f() < 0.6) {
      var d3 = R.pick([2, 3, 4, 5, 6, -2, -3, -4]), p = R.i(2, 4), q = p + R.i(2, 5), a3 = R.i(1, 12) + (d3 < 0 ? 30 : 0), ap = a3 + (p - 1) * d3, aq = a3 + (q - 1) * d3, gap = q - p;
      var K3 = R.i(12, 20), ro = shuffle(R, [recA(a3, d3), recA(a3, aq - ap), recA(ap, d3), recG(a3, Math.abs(d3))]);
      var terms3 = []; for (var i = 1; i <= q; i++) terms3.push(i === p ? ap : i === q ? aq : null);
      return {
        q: 'An arithmetic sequence has ' + ak(p) + ' = ' + sg(ap) + ' and ' + ak(q) + ' = ' + sg(aq) + '. Find the common difference ' + v('d') + ', the first term ' + ak(1) + ', and a recursive rule.',
        fig: { manip: { seqs: [{ terms: terms3 }] } },
        steps: [
          { kind: 'decide', key: 'sq-gap', type: 'mc', q: 'How many jumps of ' + v('d') + ' are there from ' + ak(p) + ' to ' + ak(q) + '?', choices: [String(gap), String(q), String(gap + 1)], ans: 0,
            trap: [{ choice: 1, say: 'Start counting at term ' + p + ', not at term 1.' }, { choice: 2, say: 'Count the gaps between the terms, not the terms.' }], hint: 'Subtract the term numbers.', why: q + ' − ' + p + ' = ' + gap + ' jumps, so ' + sg(aq) + ' − ' + par(ap) + ' is ' + gap + ' lots of ' + v('d') + '.' },
          { kind: 'do', type: 'num', final: 1, lab: v('d') + ' =', q: 'Find ' + v('d') + ': (' + sg(aq) + ' − ' + par(ap) + ') ÷ ' + gap + ' = ?', ans: [d3], hint: 'The total change, shared between ' + gap + ' jumps.', why: eq(v('d') + ' = (' + sg(aq) + ' − ' + par(ap) + ') ÷ ' + gap) + eq(v('d') + ' = ' + sg(aq - ap) + ' ÷ ' + gap) + eq(v('d') + ' = ' + sg(d3)),
            trap: [{ v: [aq - ap], say: 'That is the change over ' + gap + ' jumps. Divide by ' + gap + '.' }, { v: [(aq - ap) / q, -d3].filter(function (x) { return x !== d3; }), say: 'Divide the change by the number of jumps (' + gap + '), and keep the sign.' }] },
          { kind: 'decide', key: 'sq-back', type: 'mc', q: 'How do you get from ' + ak(p) + ' back to ' + ak(1) + '?', choices: ['Go back ' + (p - 1) + ' jumps: ' + sg(ap) + ' − ' + (p - 1) + ' × ' + par(d3), 'Go back ' + p + ' jumps: ' + sg(ap) + ' − ' + p + ' × ' + par(d3), ak(1) + ' is ' + sg(ap)], ans: 0,
            trap: [{ choice: 1, say: 'From ' + ak(1) + ' to ' + ak(p) + ' is ' + (p - 1) + ' jumps, not ' + p + '.' }, { choice: 2, say: sg(ap) + ' is the ' + p + 'th term, not the first.' }], hint: 'From ' + ak(1) + ' to ' + ak(p) + ' is ' + p + ' − 1 jumps.', why: 'Undo ' + (p - 1) + ' jumps.' },
          { kind: 'do', type: 'num', final: 1, lab: ak(1) + ' =', q: ak(1) + ' = ' + sg(ap) + ' − ' + (p - 1) + ' × ' + par(d3) + ' = ?', ans: [a3], hint: 'Multiply first. Subtracting a negative adds.', why: eq(ak(1) + ' = ' + sg(ap) + ' − ' + (p - 1) + ' × ' + par(d3)) + eq(ak(1) + ' = ' + sg(a3)),
            trap: { v: [ap - p * d3, ap + (p - 1) * d3].filter(function (x) { return x !== a3; }), say: 'Go back ' + (p - 1) + ' jumps of ' + sg(d3) + ': ' + sg(ap) + ' − ' + (p - 1) + ' × ' + par(d3) + '.' } },
          { kind: 'decide', key: 'sq-rec', type: 'mc', q: 'What does a <b>recursive</b> rule tell you?', choices: ['The first term, and how to get each term from the one before', 'A formula for any term straight from ' + N, 'Only the first term'], ans: 0,
            trap: [{ choice: 1, say: 'That is the explicit formula. Recursive means "from the one before".' }], hint: 'Recursive: ' + AN1 + ' is the term before ' + AN + '.', why: 'Recursive: start at ' + ak(1) + ', then each term from the one before. Explicit: any term straight from ' + N + '.' },
          { kind: 'do', type: 'mc', q: 'Which is a recursive rule for this sequence?', choices: ro.choices, ans: ro.ans,
            trap: [{ choice: ro.pos(1), say: sg(aq - ap) + ' is the change over ' + gap + ' jumps, not one jump.' }, { choice: ro.pos(2), say: sg(ap) + ' is ' + ak(p) + ', not the first term.' }, { choice: ro.pos(3), say: 'That multiplies: it is geometric. This sequence adds ' + sg(d3) + ' each time.' }],
            hint: 'You found ' + ak(1) + ' and ' + v('d') + '. Each term is the one before plus ' + v('d') + '.', why: eq(recA(a3, d3)) + 'Explicit form: ' + arith(a3, d3) + '.' },
          { kind: 'do', type: 'num', final: 1, lab: ak(K3) + ' =', q: 'Use the explicit form ' + arith(a3, d3) + ' to find ' + ak(K3) + '.', ans: [a3 + (K3 - 1) * d3], hint: 'Put ' + N + ' = ' + K3 + ' in. Multiply before you add.', why: eq(ak(K3) + ' = ' + sg(a3) + ' + ' + par(d3) + '(' + K3 + ' − 1)') + eq(ak(K3) + ' = ' + sg(a3 + (K3 - 1) * d3)),
            trap: { v: [a3 + K3 * d3, ap + (K3 - 1) * d3], say: 'Use ' + ak(1) + ' = ' + sg(a3) + ' and ' + N + ' − 1 = ' + (K3 - 1) + ' jumps.' } }
        ],
        verify: function () { return walkA(a3, d3, K3) === a3 + (K3 - 1) * d3 && walkA(a3, d3, p) === ap && walkA(a3, d3, q) === aq && (aq - ap) / gap === d3 && ro.choices[ro.ans] === recA(a3, d3); }
      };
    }
    var r3 = R.pick([2, 3]), g3 = R.i(1, 4), pg = R.i(1, 2), qg = pg + (r3 === 2 ? R.i(2, 4) : R.i(2, 3)), gpv = walkG(g3, r3, pg), gqv = walkG(g3, r3, qg), gg = qg - pg, big = Math.pow(r3, gg);
    if (g3 === 1 && pg === 1) g3 = 2, gpv = walkG(g3, r3, pg), gqv = walkG(g3, r3, qg);
    var KG = qg + 1, eo = shuffle(R, [geo(g3, r3), geo(g3, r3, N), AN + ' = ' + g3 + ' + ' + r3 + '(' + N + ' − 1)', geo(gpv === g3 ? g3 * r3 : gpv, r3)]);
    var tg3 = []; for (var j = 1; j <= qg; j++) tg3.push(j === pg ? gpv : j === qg ? gqv : null);
    return {
      q: 'A geometric sequence has ' + ak(pg) + ' = ' + gpv + ' and ' + ak(qg) + ' = ' + gqv + '. Find the common ratio ' + v('r') + ', the first term ' + ak(1) + ', and the explicit formula.',
      fig: { manip: { seqs: [{ terms: tg3, mul: true }] } },
      steps: [
        { kind: 'decide', key: 'sq-gapg', type: 'mc', q: 'From ' + ak(pg) + ' to ' + ak(qg) + ', what happens?', choices: ['It is multiplied by ' + v('r') + ', ' + gg + ' times: ' + gpv + ' · ' + v('r') + '<sup>' + gg + '</sup> = ' + gqv, v('r') + ' is added ' + gg + ' times', 'It is multiplied by ' + v('r') + ', ' + qg + ' times'], ans: 0,
          trap: [{ choice: 1, say: 'Geometric sequences multiply by ' + v('r') + '; they don\'t add.' }, { choice: 2, say: 'Start counting at term ' + pg + ': that is ' + qg + ' − ' + pg + ' steps.' }], hint: 'How many steps from term ' + pg + ' to term ' + qg + '?', why: eq(gpv + ' · ' + v('r') + '<sup>' + gg + '</sup> = ' + gqv) },
        { kind: 'do', type: 'num', q: v('r') + '<sup>' + gg + '</sup> = ' + gqv + ' ÷ ' + gpv + ' = ?', ans: [big], hint: 'Divide the later term by the earlier one.', why: eq(v('r') + '<sup>' + gg + '</sup> = ' + big),
          trap: { v: [gqv - gpv], say: 'For a ratio, divide: ' + gqv + ' ÷ ' + gpv + '.' } },
        { kind: 'do', type: 'num', final: 1, lab: v('r') + ' =', q: 'Which number to the power ' + gg + ' is ' + big + '? ' + v('r') + ' = ?', ans: [r3], hint: 'Try 2: 2<sup>' + gg + '</sup> is ' + Math.pow(2, gg) + '. Try 3.', why: eq(par(r3) + '<sup>' + gg + '</sup> = ' + big) + 'So ' + v('r') + ' = ' + r3 + '.',
          trap: { v: [big / gg, big].filter(function (x) { return x !== r3; }), say: v('r') + '<sup>' + gg + '</sup> means ' + gg + ' factors of ' + v('r') + ', not ' + v('r') + ' × ' + gg + '.' } },
        { kind: 'decide', key: 'sq-backg', type: 'mc', q: 'How do you get from ' + ak(pg) + ' back to ' + ak(1) + '?', choices: pg === 1 ? [ak(1) + ' is ' + gpv + ' already', 'Divide by ' + r3 + ' once', 'Subtract ' + r3] : ['Divide by ' + r3 + ', ' + (pg - 1) + ' time' + (pg > 2 ? 's' : ''), 'Subtract ' + r3 + ', ' + (pg - 1) + ' time' + (pg > 2 ? 's' : ''), 'Divide by ' + r3 + ', ' + pg + ' times'], ans: 0,
          trap: [{ choice: 1, say: pg === 1 ? 'It is the first term already.' : 'Undo multiplying by dividing, not subtracting.' }], hint: 'Undo multiplying by ' + r3 + '.', why: pg === 1 ? ak(1) + ' is given.' : 'Undo ' + (pg - 1) + ' multiplication' + (pg > 2 ? 's' : '') + ' by ' + r3 + '.' },
        { kind: 'do', type: 'num', final: 1, lab: ak(1) + ' =', q: ak(1) + ' = ?', ans: [g3], hint: pg === 1 ? 'Read it from the question.' : gpv + ' ÷ ' + r3 + (pg > 2 ? ' ÷ ' + r3 : '') + '.', why: eq(ak(1) + ' = ' + g3),
          trap: { v: [gpv - r3 * (pg - 1)].filter(function (x) { return x !== g3; }), say: 'Undo multiplying by dividing by ' + r3 + '.' } },
        { kind: 'do', type: 'mc', q: 'Which is the explicit formula?', choices: eo.choices, ans: eo.ans,
          trap: [{ choice: eo.pos(1), say: 'Test ' + N + ' = 1: it gives ' + g3 * r3 + ', not ' + g3 + '. Use ' + N + ' − 1.' }, { choice: eo.pos(2), say: 'That adds ' + r3 + ' each time: arithmetic, not geometric.' }, { choice: eo.pos(3), say: 'Start from ' + ak(1) + ' = ' + g3 + '.' }],
          hint: 'Geometric: ' + AN + ' = ' + ak(1) + ' · ' + v('r') + '<sup>' + N + ' − 1</sup>.', why: eq(geo(g3, r3)) + 'Recursive form: ' + recG(g3, r3) + '.' },
        { kind: 'do', type: 'num', final: 1, lab: ak(KG) + ' =', q: 'Use the formula to find ' + ak(KG) + '.', ans: [g3 * Math.pow(r3, KG - 1)], hint: 'Put ' + N + ' = ' + KG + ' in: ' + g3 + ' · ' + r3 + '<sup>' + (KG - 1) + '</sup>.', why: eq(ak(KG) + ' = ' + g3 + ' · ' + r3 + '<sup>' + (KG - 1) + '</sup>') + eq(ak(KG) + ' = ' + g3 * Math.pow(r3, KG - 1)),
          trap: { v: [g3 * Math.pow(r3, KG), gqv + (KG - qg) * r3].filter(function (x) { return x !== g3 * Math.pow(r3, KG - 1); }), say: 'Multiply by ' + r3 + ' for each step, with ' + N + ' − 1 = ' + (KG - 1) + ' as the exponent.' } }
      ],
      verify: function () { return walkG(g3, r3, KG) === g3 * Math.pow(r3, KG - 1) && walkG(g3, r3, pg) === gpv && walkG(g3, r3, qg) === gqv && g3 * Math.pow(r3, qg - 1) === gqv && eo.choices[eo.ans] === geo(g3, r3); }
    };
  }

  SK['oa-sequences'] = {
    id: 'oa-sequences', area: 'OA', name: 'Arithmetic and geometric sequences', full: 'Arithmetic and geometric sequences',
    manip: manip, gen: gen,
    hook: {
      q: 'Offer A: $10 on day 1, and $10 more each day. Offer B: 1 cent on day 1, doubled each day. Which pays more on day 20?',
      choices: ['Offer A', 'Offer B', 'They are about the same'], ans: 1,
      after: 'Offer A pays $200 on day 20. Offer B pays 2<sup>19</sup> cents: $5,242.88! Adding the same amount (arithmetic) grows steadily; multiplying (geometric) explodes. Here is how to tell them apart and find any term.'
    },
    notes: [
      { text: 'An <b>arithmetic</b> sequence adds the same number each time. Build 7, 11, 15, 19: first term 7, add 4, four terms.',
        manip: { mode: 'add', a1: 2, d: 3, count: 3 }, blank: { type: 'manip', check: function (s) { return s.mode === 'add' && s.a1 === 7 && s.d === 4 && s.count >= 4; }, ans: '7, 11, 15, 19', fill: function (m) { m.set({ mode: 'add', a1: 7, d: 4, count: 4 }); }, no: 'Set the first term to 7 and d to 4, and show four terms (Next term ▶).' },
        keep: 'Arithmetic: add the same <b>common difference</b> ' + v('d') + '. 7, 11, 15, 19 has ' + v('d') + ' = 4.' },
      { text: 'To get from the 1st term to the 10th, count the jumps.',
        blank: { type: 'type', text: 'From ' + ak(1) + ' to ' + ak(10) + ' there are {{0}} jumps.', ans: [9], no: 'From the 1st to the 2nd is one jump; to the 10th is 10 − 1.' },
        keep: 'From ' + ak(1) + ' to ' + ak(10) + ' is {{0}} jumps, so ' + ak(10) + ' = 7 + 9 × 4, which is 43.' },
      { text: 'So the ' + N + 'th term is ' + N + ' − 1 jumps after the first. Which is the explicit formula?',
        blank: { type: 'choose', choices: [AN + ' = ' + ak(1) + ' + ' + v('d') + '(' + N + ' − 1)', AN + ' = ' + ak(1) + ' + ' + v('d') + N, AN + ' = ' + ak(1) + ' · ' + v('d') + '<sup>' + N + '</sup>'], ans: 0, no: 'The first term has had no jumps, so use ' + N + ' − 1.' },
        keep: '<div class="eqbox">' + AN + ' = ' + ak(1) + ' + ' + v('d') + '(' + N + ' − 1)</div>' },
      { text: 'Rosa writes the ' + N + 'th term of 7, 11, 15, … as ' + AN + ' = 7 + 4' + N + '. Test it with ' + N + ' = 1. Is she right?',
        blank: { type: 'choose', choices: ['Yes', 'No: ' + N + ' = 1 gives 11, not 7. It should be ' + AN + ' = 7 + 4(' + N + ' − 1)'], ans: 1, no: '7 + 4 × 1 is 11, but the first term is 7.' },
        keep: 'Trap: use ' + N + ' − 1, not ' + N + '. Always test ' + N + ' = 1.' },
      { text: 'A <b>geometric</b> sequence multiplies by the same number each time. Switch to ✖ multiply by r and build 3, 6, 12, 24.',
        manip: { mode: 'mul', a1: 3, r: 3, count: 4 }, blank: { type: 'type', text: 'Common ratio ' + v('r') + ' = {{0}}', ans: [2], no: 'What do you multiply 3 by to get 6?' },
        keep: 'Geometric: multiply by the same <b>common ratio</b> ' + v('r') + '. 3, 6, 12, 24 has ' + v('r') + ' = {{0}}.' },
      { text: 'True or false: the common ratio of 3, 6, 12, … is 3, because 6 − 3 = 3.',
        blank: { type: 'choose', choices: ['True', 'False: 6 ÷ 3 = 2, so ' + v('r') + ' = 2'], ans: 1, no: 'A ratio comes from dividing. Subtracting gives a difference, and the differences (3, 6) are not equal.' },
        keep: 'Trap: find ' + v('r') + ' by <b>dividing</b> (6 ÷ 3), not subtracting.' },
      { text: 'The ' + N + 'th term has been multiplied by ' + v('r') + ' exactly ' + N + ' − 1 times. Which is the explicit formula?',
        blank: { type: 'choose', choices: [AN + ' = ' + ak(1) + ' · ' + v('r') + '<sup>' + N + ' − 1</sup>', AN + ' = ' + ak(1) + ' + ' + v('r') + '(' + N + ' − 1)', AN + ' = ' + ak(1) + ' · ' + v('r') + '<sup>' + N + '</sup>'], ans: 0, no: 'Geometric multiplies, and the first term has had no multiplications.' },
        keep: '<div class="eqbox">' + AN + ' = ' + ak(1) + ' · ' + v('r') + '<sup>' + N + ' − 1</sup></div>' },
      { text: 'Use it: the 6th term of 3, 6, 12, … is 3 · 2<sup>5</sup>.',
        blank: { type: 'type', text: '3 · 2<sup>5</sup> = 3 · 32 = {{0}}', ans: [96], no: '2<sup>5</sup> is 32, and 3 × 32 is 96.' },
        keep: ak(6) + ' = 3 · 2<sup>5</sup>, which is {{0}}. Trap: treating it as arithmetic (adding 3s) gives 18.' },
      { text: 'A <b>recursive</b> rule gives the first term and how to get each term from the one before (' + AN1 + '). Which fits 3, 6, 12, …?',
        blank: { type: 'choose', choices: [recG(3, 2), recA(3, 3), recG(2, 3)], ans: 0, no: 'Start at 3 and double each time.' },
        keep: 'Recursive: ' + recG(3, 2) + '. Explicit: ' + AN + ' = 3 · 2<sup>' + N + ' − 1</sup>.' }
    ],
    example: {
      q: 'Write the ' + N + 'th term of 20, 17, 14, 11, … and find ' + ak(30) + '.',
      fig: { manip: { seqs: [{ terms: [20, 17, 14, 11] }] } },
      steps: [
        { type: 'mc', q: 'What kind of sequence is it?', choices: ['Arithmetic', 'Geometric'], ans: 0 },
        { type: 'num', q: 'Common difference ' + v('d') + ' = ?', ans: [-3] },
        { type: 'mc', q: 'Which is the ' + N + 'th term?', choices: [arith(20, -3), arithN(20, -3), arith(20, 3)], ans: 0 },
        { type: 'num', q: 'How many jumps from ' + ak(1) + ' to ' + ak(30) + '?', ans: [29] },
        { type: 'num', q: ak(30) + ' = 20 − 3 × 29 = ?', ans: [-67] }
      ],
      whys: ['It goes down by the same amount each time: arithmetic.', eq(v('d') + ' = 17 − 20') + eq(v('d') + ' = −3') + 'Going down, so ' + v('d') + ' is negative.',
        eq(arith(20, -3)) + 'Test ' + N + ' = 1: 20 − 3(0) = 20 ✓', '30 − 1 = 29 jumps.', eq(ak(30) + ' = 20 − 87') + eq(ak(30) + ' = −67')]
    },
    summaryTitle: 'Arithmetic and geometric sequences'
  };
})();
