/* Skill: Add and subtract fractions and mixed numbers (ns-frac-add).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with fraction bars that the student re-cuts
   until the parts are the same size, then combines (or, to subtract, breaks a whole into parts and takes away), guided
   practice in decide / do steps, then On your own. Problems are generated fresh each time; every answer is computed
   in parts of the common denominator and then checked a second, independent way (with decimals). */
(function () {
  'use strict';
  var ID = 'ns-frac-add', SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  function eq(h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; }
  function fr(a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function lcm(a, b) { return a / gcd(a, b) * b; }
  function near(a, b) { return Math.abs(a - b) < 1e-9; }
  // w n/d as written (not simplified), and a value in simplest form as a mixed number
  function mx(w, n, d) { return (w ? w : '') + (n ? fr(n, d) : (w ? '' : '0')); }
  function simp(N, D) { var g = gcd(N, D); N /= g; D /= g; return D === 1 ? String(N) : mx(Math.floor(N / D), N % D, D); }
  function shuffle(a, R) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = R.i(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function mc(R, opts, extra) {
    var idx = shuffle(opts.map(function (_, i) { return i; }), R), o = { type: 'mc', choices: idx.map(function (k) { return opts[k][0]; }), ans: idx.indexOf(0), trap: [] };
    idx.forEach(function (k, i) { if (opts[k][1]) o.trap.push({ choice: i, say: opts[k][1] }); });
    for (var key in extra) o[key] = extra[key];
    return o;
  }

  function css() {
    if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return;
    var s = document.createElement('style'); s.id = 'sk-' + ID;
    s.textContent = [
      '.nfa-manip{margin:10px 0;max-width:640px}',
      '.nfa-svg{width:100%;height:auto;display:block;background:var(--paper,#FBF8EE);border-radius:12px}',
      '.nfa-cell{fill:#FFFFFF;stroke:#5A5468;stroke-width:1}',
      '.nfa-a{fill:#7FB2EE}.nfa-b{fill:#F6B26B}.nfa-c{fill:#7CC69A}',
      '.nfa-out{fill:none;stroke:#1B1A22;stroke-width:2.2}',
      '.nfa-t{font:700 18px "STIX Two Text",serif;fill:#1B1A22;text-anchor:middle}',
      '.nfa-ts{font:700 14px "STIX Two Text",serif;fill:#1B1A22;text-anchor:middle}',
      '.nfa-fb{stroke:#1B1A22;stroke-width:1.4}',
      '.nfa-op{font:800 20px var(--ui,sans-serif);fill:#1B1A22;text-anchor:middle}',
      '.nfa-hint{font:600 13px var(--ui,sans-serif);fill:#5A5468}',
      '.nfa-read{font-size:15px;margin-top:6px;min-height:1.5em;line-height:1.8}',
      '.nfa-btns{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:6px;align-items:center}',
      '.nfa-grp{display:flex;gap:4px;align-items:center}.nfa-l{font:700 14px var(--ui,sans-serif);margin-right:2px}',
      '.nfa-tip{font-size:13px;color:var(--muted);margin-top:4px}'
    ].join('\n');
    document.head.appendChild(s);
  }

  /* ---------------- the manipulative: fraction bars ----------------
     cfg: { a: [whole, num, den], b: [whole, num, den], op: '+' | '−', recut (− / + buttons to cut each bar's parts
            finer), act (Combine, or Break a whole and Take away), still / noRead }
     The still version (On your own) shows nothing: the bars would be the student's working. */
  function manip(cfg) {
    cfg = cfg || {}; css();
    if (cfg.still) { var none = document.createElement('div'); return { node: none, get: function () { return {}; }, set: function () { }, lock: function () { } }; }
    var NS = 'http://www.w3.org/2000/svg', noRead = !!cfg.noRead, locked = false, A = cfg.a || [0, 1, 2], B = cfg.b || [0, 1, 3], sub = cfg.op === '−';
    var st = { da: A[2], wa: A[0], na: A[1], db: B[2], wb: B[0], nb: B[1], broken: false, done: false, msg: '' };
    var units = sub ? A[0] + 1 : A[0] + B[0] + 2, W = 620, H = 236, LX = 112, UW = Math.min(170, (W - LX - 14) / units), BH = 38, ROWS = [24, 98, 172];
    function sv(tag, at, txt) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; return e; }
    var svg = sv('svg', { 'class': 'nfa-svg', viewBox: '0 0 ' + W + ' ' + H, role: 'img' });
    var read = document.createElement('div'); read.className = 'nfa-read'; read.setAttribute('aria-live', 'polite');
    function label(y, w, n, d, op) {   // the value written at the left, as cut now (not simplified)
      var cy = y + BH / 2, x = 66;
      if (op) svg.appendChild(sv('text', { 'class': 'nfa-op', x: 16, y: cy + 7 }, op));
      var wpx = w ? String(w).length * 11 : 0, fpx = n || !w ? Math.max(String(n).length, String(d).length) * 9 + 6 : 0, x0 = x - (wpx + fpx) / 2;
      if (w) svg.appendChild(sv('text', { 'class': 'nfa-t', x: x0 + wpx / 2, y: cy + 7 }, String(w)));
      if (n || !w) { var fx = x0 + wpx + fpx / 2; svg.appendChild(sv('text', { 'class': 'nfa-ts', x: fx, y: cy - 4 }, String(n))); svg.appendChild(sv('line', { 'class': 'nfa-fb', x1: fx - fpx / 2, x2: fx + fpx / 2, y1: cy + 1, y2: cy + 1 })); svg.appendChild(sv('text', { 'class': 'nfa-ts', x: fx, y: cy + 17 }, String(d))); }
    }
    function bars(y, w, n, d, cls) {   // w whole bars, then n parts of size 1/d spread over as many bars as they need
      var x = LX, i, k, extra = Math.max(1, Math.ceil(n / d));
      for (i = 0; i < w; i++) { for (k = 0; k < d; k++) svg.appendChild(sv('rect', { 'class': 'nfa-cell ' + cls, x: x + k * (UW - 6) / d, y: y, width: (UW - 6) / d, height: BH })); svg.appendChild(sv('rect', { 'class': 'nfa-out', x: x, y: y, width: UW - 6, height: BH })); x += UW; }
      for (i = 0; i < extra; i++) {
        for (k = 0; k < d; k++) svg.appendChild(sv('rect', { 'class': 'nfa-cell' + (i * d + k < n ? ' ' + cls : ''), x: x + k * (UW - 6) / d, y: y, width: (UW - 6) / d, height: BH }));
        svg.appendChild(sv('rect', { 'class': 'nfa-out', x: x, y: y, width: UW - 6, height: BH })); x += UW;
      }
    }
    function result() {
      var D = st.da;
      if (!sub) { var tot = (st.wa + st.wb) * D + st.na + st.nb; return { w: Math.floor(tot / D), n: tot % D, d: D, raw: [st.wa + st.wb, st.na + st.nb] }; }
      return { w: st.wa - st.wb, n: st.na - st.nb, d: D };
    }
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      label(ROWS[0], st.wa, st.na, st.da); bars(ROWS[0], st.wa, st.na, st.da, 'nfa-a');
      label(ROWS[1], st.wb, st.nb, st.db, cfg.op || '+'); bars(ROWS[1], st.wb, st.nb, st.db, 'nfa-b');
      if (st.done) { var r = result(); label(ROWS[2], r.w, r.n, r.d, '='); bars(ROWS[2], r.w, r.n, r.d, 'nfa-c'); }
      else svg.appendChild(sv('text', { 'class': 'nfa-hint', x: LX, y: ROWS[2] + 24 }, st.da === st.db ? (sub ? 'Same-size parts: you can take away.' : 'Same-size parts: you can combine.') : 'The parts are different sizes: re-cut first.'));
      svg.setAttribute('aria-label', 'Fraction bars: ' + st.wa + ' and ' + st.na + ' ' + st.da + 'ths, ' + (sub ? 'minus ' : 'plus ') + st.wb + ' and ' + st.nb + ' ' + st.db + 'ths.');
      if (noRead) { read.innerHTML = ''; return; }
      var same = st.da === st.db, bits = ['First: <b>' + mx(st.wa, st.na, st.da) + '</b>', 'second: <b>' + mx(st.wb, st.nb, st.db) + '</b>', same ? 'same-size parts ✓' : 'different-size parts'];
      if (st.done) { var rr = result(); bits.push('result: <b>' + mx(rr.w, rr.n, rr.d) + '</b>' + (!sub && rr.raw && rr.raw[1] >= rr.d ? ' (' + rr.raw[1] + ' parts make ' + fr(rr.raw[1], rr.d) + ', so one whole is regrouped)' : '')); }
      read.innerHTML = (st.msg ? st.msg + ' ' : '') + bits.join(' · ');
    }
    function recut(which, dir) {
      var base = which === 'a' ? A[2] : B[2], cur = st['d' + which], nd = cur + dir * base;
      if (nd < base || nd > 24) return;
      st['n' + which] = st['n' + which] * nd / cur; st['d' + which] = nd; st.done = false; st.msg = ''; draw();
    }
    var node = document.createElement('div'); node.className = 'nfa-manip'; node.appendChild(svg); node.appendChild(read);
    var buttons = [];
    if (cfg.recut || cfg.act) {
      var row = document.createElement('div'); row.className = 'nfa-btns';
      var mk = function (parent, t, aria, f) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.textContent = t; if (aria) b.setAttribute('aria-label', aria); b.onclick = function () { if (!locked) f(); }; parent.appendChild(b); buttons.push(b); return b; };
      if (cfg.recut) [['a', 'First bar'], ['b', 'Second bar']].forEach(function (q) {
        var g = document.createElement('div'); g.className = 'nfa-grp'; var s = document.createElement('span'); s.className = 'nfa-l'; s.textContent = q[1] + ':'; g.appendChild(s);
        mk(g, '− parts', 'fewer parts in the ' + q[1].toLowerCase(), function () { recut(q[0], -1); });
        mk(g, '+ parts', 'cut the ' + q[1].toLowerCase() + ' into more parts', function () { recut(q[0], 1); });
        row.appendChild(g);
      });
      if (cfg.act && !sub) mk(row, '⊕ Combine', null, function () { if (st.da !== st.db) { st.msg = 'Re-cut first: the parts must be the same size.'; draw(); return; } st.done = true; st.msg = ''; draw(); });
      if (cfg.act && sub) {
        mk(row, '🔨 Break a whole', null, function () { if (st.wa < 1) return; st.wa -= 1; st.na += st.da; st.broken = true; st.done = false; st.msg = 'One whole is now ' + fr(st.da, st.da) + '.'; draw(); });
        mk(row, '✋ Take away', null, function () {
          if (st.da !== st.db) { st.msg = 'Re-cut first: the parts must be the same size.'; draw(); return; }
          if (st.na < st.nb) { st.msg = 'Only ' + st.na + ' parts to take ' + st.nb + ' from: break a whole first.'; draw(); return; }
          st.done = true; st.msg = ''; draw();
        });
      }
      node.appendChild(row);
      var tip = document.createElement('div'); tip.className = 'nfa-tip'; tip.textContent = '“+ parts” cuts every part of that bar into smaller equal parts. The buttons work with Tab and Enter.'; node.appendChild(tip);
    }
    draw();
    return { node: node, get: function () { return { da: st.da, db: st.db, na: st.na, nb: st.nb, wa: st.wa, wb: st.wb, broken: st.broken, done: st.done }; },
      set: function (o) { if (locked) return; for (var k in o) st[k] = o[k]; draw(); },
      lock: function () { locked = true; buttons.forEach(function (b) { b.disabled = true; }); draw(); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): two proper fractions with unlike denominators. level 2 (Developed): a mixed-number subtraction
     that needs regrouping, like 2¾ − 1⅚. level 3 (Deep, stretch): a word problem with three unlike denominators and
     regrouping. */
  var DENS = [2, 3, 4, 5, 6, 8, 10, 12];
  function pickPair(R) {
    var b, d, t = 0; do { b = R.pick(DENS); d = R.pick(DENS); t++; } while (t < 80 && (b === d || lcm(b, d) > 24 || lcm(b, d) === Math.max(b, d) && R.f() < 0.5));
    return [b, d];
  }
  function properN(R, d) { var n, t = 0; do { n = R.i(1, d - 1); t++; } while (t < 30 && gcd(n, d) !== 1); return n; }
  function commonStep(R) {
    return mc(R, [['Rename both fractions with a common denominator, then add or subtract the numerators', null],
      ['Add (or subtract) the numerators, and add (or subtract) the denominators', 'The parts are different sizes, so their counts can’t be combined yet. And denominators name the part size: they are never added.'],
      ['Use the bigger denominator and keep both numerators', 'The numerators must change too: renaming multiplies the top and the bottom by the same number.']],
      { kind: 'decide', key: 'fa-common', q: 'The denominators are different. What do you do?', hint: 'Can you add thirds to quarters? Re-cut the bars until the parts are the same size.', why: 'Only same-size parts can be counted together, so first find a common denominator.' });
  }
  function lcdStep(den, L) {
    var lab = den.join(' and ').replace(/ and (?=[^ ]+ and)/, ', ');
    return { kind: 'do', type: 'num', lab: 'LCD =', q: 'The least common denominator of ' + lab + ' (the smallest number they all divide into) = ?', ans: [L],
      hint: 'List multiples of ' + Math.max.apply(null, den) + ' until the others divide into one.', why: eq('LCD = ' + L) + den.map(function (d) { return L + ' ÷ ' + d + ' = ' + L / d; }).join(', ') + '.',
      trap: { v: [den.reduce(function (s, d) { return s + d; }, 0)], say: 'Adding the denominators doesn’t give a common multiple. Find a number they all divide into.' } };
  }
  function renameStep(fs, L, lab) {
    return { kind: 'do', type: 'num', lab: lab || 'numerators:', q: 'Rename: ' + fs.map(function (f) { return fr(f[0], f[1]) + ' = ' + fr('?', L); }).join(', ') + '. The new numerators are ?',
      ans: fs.map(function (f) { return f[0] * L / f[1]; }), hint: 'Multiply each top by the same number as its bottom: ' + fs.map(function (f) { return f[1] + ' × ' + L / f[1] + ' = ' + L; }).join(', ') + '.',
      why: fs.map(function (f) { return eq(fr(f[0], f[1]) + ' = ' + fr(f[0] + ' × ' + L / f[1], f[1] + ' × ' + L / f[1]) + ' = ' + fr(f[0] * L / f[1], L)); }).join(''),
      trap: { v: fs.map(function (f) { return f[0]; }).filter(function (n, i) { return n !== fs[i][0] * L / fs[i][1]; }), say: 'Change the numerator too: multiply the top by the same number as the bottom.' } };
  }
  function gen(level, R) {
    if (level === 1) {
      var pr = pickPair(R), b = pr[0], d = pr[1], a = properN(R, b), c = properN(R, d), L = lcm(b, d), A = a * L / b, C = c * L / d, S = A + C, val = a / b + c / d;
      return {
        q: 'Work out ' + fr(a, b) + ' + ' + fr(c, d) + '. Type a fraction or a mixed number (like 7/12 or 1 1/6).',
        fig: { manip: { a: [0, a, b], b: [0, c, d], op: '+', recut: true, act: true } },
        steps: [
          commonStep(R),
          lcdStep([b, d], L),
          renameStep([[a, b], [c, d]], L),
          mc(R, [['Add the numerators and keep the denominator ' + L, null], ['Add the numerators and add the denominators', 'The parts are all ' + fr(1, L) + ' now. Adding ' + L + ' + ' + L + ' would change their size.'], ['Multiply the numerators', 'You are adding parts, so count them together: add.']],
            { kind: 'decide', key: 'fa-tops', q: 'Both are in ' + L + 'ths now. What next?', hint: 'How many ' + fr(1, L) + ' parts are there altogether?', why: 'Same-size parts: add how many there are; the size (' + L + 'ths) stays.' }),
          { kind: 'do', type: 'num', final: 1, lab: 'Sum =', q: fr(A, L) + ' + ' + fr(C, L) + ' = ?', ownq: fr(a, b) + ' + ' + fr(c, d) + ' =', ans: [val], show: simp(S, L), hint: 'Add the numerators over ' + L + ', then simplify if you can.',
            why: eq(fr(a, b) + ' + ' + fr(c, d) + ' = ' + fr(A, L) + ' + ' + fr(C, L)) + eq('= ' + fr(S, L)) + (gcd(S, L) > 1 || S >= L ? eq('= ' + simp(S, L)) : ''),
            trap: [{ v: [(a + c) / (b + d)], say: 'That adds tops and bottoms. Rename to ' + L + 'ths first, then add only the numerators.' }, { v: [(a + c) / L, (a + c) / Math.max(b, d)].filter(function (z) { return !near(z, val); }), say: 'Rename the numerators too: ' + fr(a, b) + ' = ' + fr(A, L) + ' and ' + fr(c, d) + ' = ' + fr(C, L) + '.' }] }
        ],
        verify: function () { return near(S / L, val) && near(val, (a * d + c * b) / (b * d)); }
      };
    }
    if (level === 2) {
      var p2, w1, w2, n1, n2, d1, d2, L2, N1, N2, z = 0;
      do { p2 = pickPair(R); d1 = p2[0]; d2 = p2[1]; n1 = properN(R, d1); n2 = properN(R, d2); w1 = R.i(2, 6); w2 = R.i(1, w1 - 1); L2 = lcm(d1, d2); N1 = n1 * L2 / d1; N2 = n2 * L2 / d2; z++; } while (z < 100 && N1 >= N2);
      var tot1 = w1 * L2 + N1, tot2 = w2 * L2 + N2, R2 = tot1 - tot2, val2 = (w1 + n1 / d1) - (w2 + n2 / d2), noReg = (w1 - w2) + (N2 - N1) / L2;
      var M1 = mx(w1, n1, d1), M2 = mx(w2, n2, d2);
      return {
        q: 'Work out ' + M1 + ' − ' + M2 + '. Type a fraction or a mixed number (like 1 5/12).',
        fig: { manip: { a: [w1, n1, d1], b: [w2, n2, d2], op: '−', recut: true, act: true } },
        steps: [
          commonStep(R),
          lcdStep([d1, d2], L2),
          renameStep([[n1, d1], [n2, d2]], L2, 'numerators:'),
          mc(R, [['Break one whole into ' + fr(L2, L2) + ': ' + mx(w1, N1, L2) + ' = ' + mx(w1 - 1, N1 + L2, L2), null],
            ['Subtract the other way round: ' + N2 + ' − ' + N1, 'Subtraction doesn’t switch round. You need to take ' + N2 + ' parts away from the first number.'],
            ['Make the fraction part negative', 'A mixed number can’t have a negative part. Regroup: borrow a whole as ' + fr(L2, L2) + '.']],
            { kind: 'decide', key: 'fa-regroup', q: 'You need to take ' + fr(N2, L2) + ' from ' + fr(N1, L2) + ', and ' + N1 + ' < ' + N2 + '. What do you do?', hint: 'Use 🔨 Break a whole on the bars: one whole is ' + L2 + ' parts.', why: 'Regroup: one whole = ' + fr(L2, L2) + ', so ' + mx(w1, N1, L2) + ' = ' + mx(w1 - 1, N1 + L2, L2) + '.' }),
          { kind: 'do', type: 'num', lab: 'numerator =', q: mx(w1, N1, L2) + ' = ' + (w1 - 1) + fr('?', L2) + '. The new numerator is ' + N1 + ' + ' + L2 + ' = ?', ans: [N1 + L2], hint: 'The whole you broke adds ' + L2 + ' parts.',
            why: eq(mx(w1, N1, L2) + ' = ' + (w1 - 1) + ' + ' + fr(L2, L2) + ' + ' + fr(N1, L2)) + eq('= ' + mx(w1 - 1, N1 + L2, L2)), trap: { v: [N1 + 10, N1 + 1].filter(function (q) { return q !== N1 + L2; }), say: 'One whole is ' + fr(L2, L2) + ', so add ' + L2 + ' (not 10 or 1).' } },
          { kind: 'do', type: 'num', final: 1, lab: 'Answer:', q: mx(w1 - 1, N1 + L2, L2) + ' − ' + mx(w2, N2, L2) + ' = ?', ownq: M1 + ' − ' + M2 + ' =', ans: [val2], show: simp(R2, L2),
            hint: 'Subtract the wholes (' + (w1 - 1) + ' − ' + w2 + ') and the parts (' + (N1 + L2) + ' − ' + N2 + ').',
            why: eq(M1 + ' − ' + M2 + ' = ' + mx(w1, N1, L2) + ' − ' + mx(w2, N2, L2)) + eq('= ' + mx(w1 - 1, N1 + L2, L2) + ' − ' + mx(w2, N2, L2)) + eq('= ' + mx(w1 - 1 - w2, N1 + L2 - N2, L2)) + (gcd(N1 + L2 - N2, L2) > 1 ? eq('= ' + simp(R2, L2)) : ''),
            trap: [{ v: [noReg], say: 'That subtracts the parts the wrong way round (' + N2 + ' − ' + N1 + '). Regroup a whole into ' + fr(L2, L2) + ' first.' }, { v: [(w1 - w2) + (n1 - n2) / Math.abs(d1 - d2 || 1)].filter(function (q) { return !near(q, val2); }), say: 'Rename both fractions to ' + L2 + 'ths before subtracting.' }, { v: [w1 - w2 - 1, w1 - w2].filter(function (q) { return !near(q, val2); }), say: 'Don’t drop the fraction part: subtract the ' + L2 + 'ths too.' }] }
        ],
        verify: function () { return near(R2 / L2, val2) && val2 > 0 && N1 < N2 && near(val2, (w1 * d1 + n1) / d1 - (w2 * d2 + n2) / d2); }
      };
    }
    // level 3: a word problem with three unlike denominators and regrouping
    var TRIPLES = [[2, 3, 4], [3, 4, 6], [2, 3, 8], [4, 6, 8], [2, 4, 5], [3, 6, 8], [2, 5, 10], [3, 4, 12]];
    var tr = shuffle(R.pick(TRIPLES), R), L3 = lcm(lcm(tr[0], tr[1]), tr[2]), f = tr.map(function (d) { return [properN(R, d), d]; }), Nn = f.map(function (q) { return q[0] * L3 / q[1]; });
    var name = R.pick(['Maya', 'Omar', 'Lena', 'Kofi', 'Sara', 'Jun']);
    if (R.f() < 0.5) {   // a total
      var t = 0; while (t < 40 && Nn[0] + Nn[1] + Nn[2] < L3) { f = tr.map(function (d) { return [properN(R, d), d]; }); Nn = f.map(function (q) { return q[0] * L3 / q[1]; }); t++; }
      var ws = [R.i(1, 3), R.i(0, 2), R.i(1, 2)], ctx = R.pick([['trail mix', 'cups of nuts', 'cups of raisins', 'cups of seeds', 'cups'], ['a hike', 'km before lunch', 'km after lunch', 'km on the way back', 'km'], ['paint', 'litres of blue', 'litres of white', 'litres of yellow', 'litres']]);
      var parts = ws.map(function (w, i) { return mx(w, f[i][0], f[i][1]); }), sumN = Nn[0] + Nn[1] + Nn[2], W3 = ws[0] + ws[1] + ws[2], total = W3 + sumN / L3;
      return {
        q: name + ' ' + (ctx[0] === 'a hike' ? 'walks ' + parts[0] + ' ' + ctx[1] + ', ' + parts[1] + ' ' + ctx[2] + ' and ' + parts[2] + ' ' + ctx[3] + '. How far does ' + name + ' walk in all?' : 'mixes ' + parts[0] + ' ' + ctx[1] + ', ' + parts[1] + ' ' + ctx[2] + ' and ' + parts[2] + ' ' + ctx[3] + ' for ' + ctx[0] + '. How much is that altogether?') + ' Type a mixed number like 5 1/12.',
        steps: [
          commonStep(R),
          lcdStep(tr, L3),
          renameStep(f, L3),
          mc(R, [['Add the wholes, add the numerators, then regroup ' + L3 + ' parts as 1 whole', null], ['Add the wholes and add the numerators, and leave ' + fr(sumN, L3) + ' as it is', 'Correct maths, but a mixed number’s fraction part should be less than 1: regroup ' + fr(L3, L3) + ' as a whole.'], ['Add the wholes and ignore the fractions', 'The fraction parts add up to more than a whole, so they change the answer.']],
            { kind: 'decide', key: 'fa-regroup-add', q: 'The fraction parts add to ' + fr(sumN, L3) + ', which is more than 1. What do you do?', hint: fr(L3, L3) + ' is one whole.', why: eq(fr(sumN, L3) + ' = ' + mx(Math.floor(sumN / L3), sumN % L3, L3)) + 'Carry the whole to the whole numbers.' }),
          { kind: 'do', type: 'num', final: 1, lab: 'Total =', unit: ctx[4], q: 'Total = ' + W3 + ' + ' + fr(sumN, L3) + ' = ?', ownq: 'Total:', ans: [total], show: simp(W3 * L3 + sumN, L3) + ' ' + ctx[4], hint: 'Turn ' + fr(sumN, L3) + ' into a mixed number, then add ' + W3 + '.',
            why: eq(ws.join(' + ') + ' = ' + W3) + eq(fr(Nn[0], L3) + ' + ' + fr(Nn[1], L3) + ' + ' + fr(Nn[2], L3) + ' = ' + fr(sumN, L3)) + eq(W3 + ' + ' + fr(sumN, L3) + ' = ' + simp(W3 * L3 + sumN, L3)),
            trap: [{ v: [W3 + (f[0][0] + f[1][0] + f[2][0]) / (tr[0] + tr[1] + tr[2])], say: 'That adds tops and bottoms. Rename everything to ' + L3 + 'ths first.' }, { v: [W3], say: 'The fractions count too: they add to more than a whole.' }] }
        ],
        verify: function () { return near(total, ws[0] + ws[1] + ws[2] + f[0][0] / f[0][1] + f[1][0] / f[1][1] + f[2][0] / f[2][1]); }
      };
    }
    // what is left: start − used − used, with regrouping
    var t2 = 0; while (t2 < 40 && Nn[0] >= Nn[1] + Nn[2]) { f = tr.map(function (d) { return [properN(R, d), d]; }); Nn = f.map(function (q) { return q[0] * L3 / q[1]; }); t2++; }
    var u1 = R.i(0, 2), u2 = R.i(1, 2), s0 = u1 + u2 + R.i(2, 4), usedN = Nn[1] + Nn[2], usedW = u1 + u2, unit = R.pick(['m', 'kg', 'L']);
    var startT = s0 * L3 + Nn[0], usedT = usedW * L3 + usedN, leftT = startT - usedT, left = leftT / L3;
    var S0 = mx(s0, f[0][0], f[0][1]), U1 = mx(u1, f[1][0], f[1][1]), U2 = mx(u2, f[2][0], f[2][1]);
    var thing = unit === 'm' ? 'ribbon' : unit === 'kg' ? 'flour' : 'juice';
    var usedS = usedN >= L3 ? mx(usedW + 1, usedN - L3, L3) : mx(usedW, usedN, L3);
    var usedWW = usedN >= L3 ? usedW + 1 : usedW, usedNN = usedN >= L3 ? usedN - L3 : usedN;
    var regroupNeeded = Nn[0] < usedNN;
    return {
      q: name + ' has ' + S0 + ' ' + unit + ' of ' + thing + '. ' + name + ' uses ' + U1 + ' ' + unit + ', then ' + U2 + ' ' + unit + '. How much is left? Type a mixed number like 1 7/12.',
      steps: [
        commonStep(R),
        lcdStep(tr, L3),
        renameStep(f, L3),
        { kind: 'do', type: 'num', lab: 'used =', unit: unit, q: 'Total used: ' + mx(u1, Nn[1], L3) + ' + ' + mx(u2, Nn[2], L3) + ' = ?', ans: [usedT / L3], show: usedS + ' ' + unit, hint: 'Add the wholes and the ' + L3 + 'ths; regroup if the parts make a whole.',
          why: eq(mx(u1, Nn[1], L3) + ' + ' + mx(u2, Nn[2], L3) + ' = ' + mx(usedW, usedN, L3)) + (usedN >= L3 ? eq('= ' + usedS) : '') },
        mc(R, regroupNeeded ? [['Break one whole of ' + mx(s0, Nn[0], L3) + ' into ' + fr(L3, L3) + ' first', null], ['Subtract the parts the other way round: ' + usedNN + ' − ' + Nn[0], 'Subtraction doesn’t switch round. Regroup a whole instead.'], ['Add instead', 'Using some up means less is left: subtract.']]
          : [['Subtract the wholes and subtract the ' + L3 + 'ths', null], ['Break a whole first anyway', 'Only regroup when there are too few parts. Here ' + Nn[0] + ' ≥ ' + usedNN + '.'], ['Add instead', 'Using some up means less is left: subtract.']],
          { kind: 'decide', key: regroupNeeded ? 'fa-regroup' : 'fa-sub', q: 'Now ' + mx(s0, Nn[0], L3) + ' − ' + usedS + '. What do you do?', hint: 'Compare the parts: ' + Nn[0] + ' and ' + usedNN + '.', why: regroupNeeded ? eq(mx(s0, Nn[0], L3) + ' = ' + mx(s0 - 1, Nn[0] + L3, L3)) : 'There are enough parts to take away.' }),
        { kind: 'do', type: 'num', final: 1, lab: 'Left =', unit: unit, q: 'Left = ' + (regroupNeeded ? mx(s0 - 1, Nn[0] + L3, L3) : mx(s0, Nn[0], L3)) + ' − ' + usedS + ' = ?', ownq: 'Amount left:', ans: [left], show: simp(leftT, L3) + ' ' + unit, hint: 'Subtract the wholes, then the parts, then simplify.',
          why: eq(S0 + ' − ' + usedS + ' = ' + mx(s0, Nn[0], L3) + ' − ' + usedS) + (regroupNeeded ? eq('= ' + mx(s0 - 1, Nn[0] + L3, L3) + ' − ' + usedS) : '') + eq('= ' + simp(leftT, L3) + ' ' + unit),
          trap: [{ v: [(s0 - usedWW) + (usedNN - Nn[0]) / L3].filter(function (q) { return !near(q, left); }), say: 'The parts were subtracted the wrong way round. Regroup a whole into ' + fr(L3, L3) + ' first.' }, { v: [(startT + usedT) / L3], say: 'Using some up means less is left: subtract both amounts.' }, { v: [(startT - usedW * L3 - Nn[1]) / L3], say: 'Only one amount was taken away. Subtract both.' }] }
      ],
      verify: function () { return near(left, (s0 + f[0][0] / f[0][1]) - (u1 + f[1][0] / f[1][1]) - (u2 + f[2][0] / f[2][1])) && left > 0; }
    };
  }

  SK[ID] = {
    id: ID, area: 'NS', name: 'Add and subtract fractions', full: 'Add and subtract fractions and mixed numbers',
    manip: manip, gen: gen,
    hook: {
      q: 'Zoe ate ' + fr(1, 2) + ' of a pizza and Ben ate ' + fr(1, 3) + ' of the same pizza. Zoe says together they ate ' + fr(2, 5) + '. Is she right?',
      choices: ['Yes: 1 + 1 = 2 and 2 + 3 = 5', 'No: ' + fr(2, 5) + ' is less than Zoe’s ' + fr(1, 2) + ' alone', 'You can’t add halves and thirds at all'], ans: 1,
      after: 'Together they ate more than Zoe’s half, so ' + fr(2, 5) + ' can’t be right. Halves and thirds are different-size pieces: cut them into sixths first, and ' + fr(3, 6) + ' + ' + fr(2, 6) + ' = ' + fr(5, 6) + '. Here is how.'
    },
    notes: [
      { text: 'These bars show ' + fr(1, 2) + ' and ' + fr(1, 3) + '. The parts are different sizes, so re-cut the bars (with “+ parts”) until both have the same size parts.',
        manip: { a: [0, 1, 2], b: [0, 1, 3], op: '+', recut: true, act: true },
        blank: { type: 'manip', check: function (s) { return s.da === s.db; }, ans: 'same-size parts', fill: function (m) { m.set({ da: 6, na: 3, db: 6, nb: 2 }); }, no: 'Cut the first bar into 6 parts (press + parts twice) and the second into 6 parts (once).' },
        keep: 'Only same-size parts can be added. Re-cut to a <b>common denominator</b>.' },
      { text: 'Both bars are now in sixths.', blank: { type: 'type', text: fr(1, 2) + ' = {{0}} sixths and ' + fr(1, 3) + ' = {{1}} sixths', ans: [3, 2], no: 'Each half is 3 sixths; each third is 2 sixths.' },
        keep: fr(1, 2) + ' = ' + fr('{{0}}', 6) + ' and ' + fr(1, 3) + ' = ' + fr('{{1}}', 6) + '.' },
      { text: 'Now count the sixths together. The denominator (the part size) stays the same.', blank: { type: 'type', text: fr(3, 6) + ' + ' + fr(2, 6) + ' = {{0}} sixths', ans: [5], no: '3 sixths + 2 sixths = 5 sixths.' },
        keep: '<div class="eqbox">' + fr('<i class="mv">a</i>', '<i class="mv">d</i>') + ' + ' + fr('<i class="mv">b</i>', '<i class="mv">d</i>') + ' = ' + fr('<i class="mv">a</i> + <i class="mv">b</i>', '<i class="mv">d</i>') + '</div> ' + fr(3, 6) + ' + ' + fr(2, 6) + ' = ' + fr('{{0}}', 6) },
      { text: 'Spot the mistake. Zoe wrote ' + fr(1, 2) + ' + ' + fr(1, 3) + ' = ' + fr('1 + 1', '2 + 3') + ' = ' + fr(2, 5) + '. What went wrong?',
        blank: { type: 'choose', choices: ['Nothing', 'She added the denominators: they name the part size and never get added', 'She should have multiplied the numerators'], ans: 1, no: 'Fifths aren’t halves or thirds. Rename to sixths, then add only the numerators.' },
        keep: 'Trap: never add the denominators. ' + fr(1, 2) + ' + ' + fr(1, 3) + ' ≠ ' + fr(2, 5) + '.' },
      { text: 'A common denominator is a number both denominators divide into; the least one keeps the numbers small. Which is the least common denominator of 4 and 6?',
        blank: { type: 'choose', choices: ['12', '24', '10'], ans: 0, no: '4 and 6 both divide into 12 (24 works too, but it is not the least; 10 is 4 + 6).' },
        keep: 'Least common denominator: the smallest common multiple. For 4 and 6 it is 12.' },
      { text: 'True or false: ' + fr(3, 4) + ' = ' + fr(3, 12) + ', because the denominator is now 12.',
        blank: { type: 'choose', choices: ['True', 'False: multiply the top by 3 as well, so ' + fr(3, 4) + ' = ' + fr(9, 12)], ans: 1, no: '4 × 3 = 12, so the numerator is multiplied by 3 too: 3 × 3 = 9.' },
        keep: 'Trap: change the numerator too. ' + fr(3, 4) + ' = ' + fr('3 × 3', '4 × 3') + ' = ' + fr(9, 12) + '.' },
      { text: 'Now 2' + fr(3, 4) + ' − 1' + fr(5, 6) + '. Re-cut both to twelfths; there are fewer twelfths on top than you need, so press 🔨 Break a whole, then ✋ Take away.',
        manip: { a: [2, 3, 4], b: [1, 5, 6], op: '−', recut: true, act: true },
        blank: { type: 'manip', check: function (s) { return s.done && s.broken; }, ans: 'regrouped, then taken away', fill: function (m) { m.set({ da: 12, db: 12, wa: 1, na: 21, wb: 1, nb: 10, broken: true, done: true }); }, no: 'Make both bars twelfths, break a whole (2' + fr(9, 12) + ' becomes 1' + fr(21, 12) + '), then take away.' },
        keep: 'Regroup when there are too few parts: 2' + fr(9, 12) + ' = 1' + fr(21, 12) + '.' },
      { text: 'After regrouping, subtract the wholes and the parts.', blank: { type: 'type', text: '1' + fr(21, 12) + ' − 1' + fr(10, 12) + ' = ' + fr('{{0}}', 12), ans: [11], no: '1 − 1 = 0 wholes, and 21 − 10 = 11 twelfths.' },
        keep: '2' + fr(3, 4) + ' − 1' + fr(5, 6) + ' = 1' + fr(21, 12) + ' − 1' + fr(10, 12) + ' = ' + fr('{{0}}', 12) + '. Don’t subtract 10 − 9 the wrong way round.' },
      { text: 'Adding can regroup too. In 1' + fr(2, 3) + ' + 2' + fr(1, 2) + ' = 3' + fr(7, 6) + ', the ' + fr(7, 6) + ' is more than one whole.',
        blank: { type: 'type', text: '3' + fr(7, 6) + ' = {{0}}' + fr(1, 6), ans: [4], no: fr(7, 6) + ' = ' + fr(6, 6) + ' + ' + fr(1, 6) + ' = 1' + fr(1, 6) + ', so 3 + 1 = 4.' },
        keep: 'Regroup a sum: 3' + fr(7, 6) + ' = {{0}}' + fr(1, 6) + '.' }
    ],
    example: {
      q: 'Work out 3' + fr(1, 4) + ' − 1' + fr(2, 3) + '.',
      fig: { manip: { a: [3, 1, 4], b: [1, 2, 3], op: '−' } },
      steps: [
        { type: 'mc', q: 'What comes first?', choices: ['Rename both with a common denominator', 'Subtract 2 − 1 in the numerators', 'Subtract the denominators'], ans: 0 },
        { type: 'num', q: 'The least common denominator of 4 and 3 = ?', ans: [12] },
        { type: 'num', q: fr(1, 4) + ' = ' + fr('?', 12) + ' and ' + fr(2, 3) + ' = ' + fr('?', 12), ans: [3, 8] },
        { type: 'num', q: '3 < 8, so regroup: 3' + fr(3, 12) + ' = 2' + fr('?', 12), ans: [15] },
        { type: 'num', q: '2' + fr(15, 12) + ' − 1' + fr(8, 12) + ' = ? (a mixed number like 1 7/12)', ans: [19 / 12] }
      ],
      whys: [
        'Quarters and thirds are different-size parts.',
        eq('12 ÷ 4 = 3, 12 ÷ 3 = 4') + '12 is the smallest number both divide into.',
        eq(fr(1, 4) + ' = ' + fr(3, 12)) + eq(fr(2, 3) + ' = ' + fr(8, 12)),
        eq('3' + fr(3, 12) + ' = 2 + ' + fr(12, 12) + ' + ' + fr(3, 12)) + eq('= 2' + fr(15, 12)),
        eq('2' + fr(15, 12) + ' − 1' + fr(8, 12) + ' = 1' + fr(7, 12))
      ]
    },
    summaryTitle: 'Add and subtract fractions'
  };
})();
