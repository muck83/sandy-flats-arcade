/* Skill: Simplify radicals and rewrite with rational exponents (ns-radicals).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a perfect-square factor tree (try a
   perfect square; the tree splits √72 into √36 · √2 = 6√2, highlights the largest perfect-square factor, warns when a
   square is still left inside, and can show the same split with exponents of one half), guided practice in decide / do
   steps, then On your own. Problems are generated fresh each time; every answer is computed and then checked a second,
   independent way (a² · b gives back the number and b has no square factor; root^n gives back the base). */
(function () {
  'use strict';
  var ID = 'ns-radicals', SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var eq = function (h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; };
  var v = function (s) { return '<i class="mv">' + s + '</i>'; };
  var X = v('x');
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function close(a, b) { return Math.abs(a - b) < 1e-9; }
  function frac(a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; }
  function num(x) {
    var s = x < 0 ? '−' : '', a = Math.abs(x);
    if (close(a, Math.round(a))) return s + Math.round(a);
    for (var d = 2; d <= 24; d++) { var n = a * d; if (Math.abs(n - Math.round(n)) < 1e-6) { var g = gcd(Math.round(n), d); return s + frac(Math.round(n) / g, d / g); } }
    return s + String(Math.round(a * 1000) / 1000);
  }
  // a radical with an overline: √72, ∛8 (idx 3), ⁿ√x
  function rad(inner, idx) { return '<span class="rd-r">' + (idx && idx !== 2 ? '<sup class="rd-ri">' + idx + '</sup>' : '') + '√<span class="rd-o">' + inner + '</span></span>'; }
  // a rational exponent as a small stacked fraction: 8^(2/3)
  function ef(p, q) { var g = gcd(p, q); p /= g; q /= g; var s = p < 0 ? '−' : ''; p = Math.abs(p); return q === 1 ? s + p : s + '<span class="rd-ef"><span>' + p + '</span><span>' + q + '</span></span>'; }
  function pw(base, p, q) { return base + '<sup>' + ef(p, q == null ? 1 : q) + '</sup>'; }
  function expoQ(e) { for (var d = 1; d <= 24; d++) { var n = e * d; if (Math.abs(n - Math.round(n)) < 1e-6) return ef(Math.round(n), d); } return num(e); }
  function simp(n) { var r = 1; for (var k = 2; k * k <= n; k++) while (n % (k * k) === 0) { n /= k * k; r *= k; } return { out: r, in: n }; }   // √n = out·√in
  function sqFree(m) { for (var k = 2; k * k <= m; k++) if (m % (k * k) === 0) return false; return true; }
  function rT(a, b) { return (a === 1 ? '' : a) + (b === 1 ? '' : rad(b)); }   // a√b
  var SQ = [4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144];
  function mc(R, right, wrongs) {
    var seen = {}, items = [{ t: right, say: null }].concat(wrongs).filter(function (it) { var k = String(it.t); if (seen[k]) return false; seen[k] = 1; return true; });
    for (var i = items.length - 1; i > 0; i--) { var j = R.i(0, i), tmp = items[i]; items[i] = items[j]; items[j] = tmp; }
    var traps = []; items.forEach(function (it, k) { if (it.say) traps.push({ choice: k, say: it.say }); });
    return { choices: items.map(function (it) { return it.t; }), ans: items.findIndex(function (it) { return it.t === right; }), trap: traps };
  }

  /* ---------------- styles (loaded at once: questions use the radical and exponent styles) ---------------- */
  function css() {
    if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return;
    var s = document.createElement('style'); s.id = 'sk-' + ID;
    s.textContent = [
      '.rd-r{white-space:nowrap}.rd-o{border-top:1.5px solid currentColor;padding:0 .12em 0 .05em;margin-left:.02em}',
      '.rd-ri{font-size:.62em;margin-right:-.42em;vertical-align:.75em}',
      '.rd-ef{display:inline-flex;flex-direction:column;font-size:.8em;line-height:1.05;vertical-align:.15em;text-align:center}',
      '.rd-ef>span:first-child{border-bottom:1px solid currentColor;padding:0 .1em}',
      '.rd-manip{margin:10px 0;max-width:600px;background:var(--paper,#FBF8EE);color:var(--paperink,#1B1A22);border-radius:12px;padding:10px 12px}',
      '.rd-tree{position:relative;height:178px;max-width:420px;margin:0 auto}',
      '.rd-tree svg{position:absolute;inset:0;width:100%;height:100%}',
      '.rd-ln{stroke:#4A4458;stroke-width:2}',
      '.rd-n{position:absolute;transform:translate(-50%,-50%);font:600 21px "STIX Two Text","Cambria Math","Times New Roman",serif;padding:2px 10px;border-radius:10px;background:#fff;border:2px solid #B9B09A;white-space:nowrap}',
      '.rd-n.sq{background:#FFE7A3;border-color:#B88A1A}.rd-n.big{box-shadow:0 0 0 3px #1C7F45}.rd-n.left{background:#E3EEF9;border-color:#1F5FA8}',
      '.rd-n.out{background:#D8F0E1;border-color:#1C7F45}',
      '.rd-res{text-align:center;font:600 22px "STIX Two Text","Cambria Math","Times New Roman",serif;min-height:32px}',
      '.rd-exp{text-align:center;font:600 19px "STIX Two Text","Cambria Math","Times New Roman",serif;min-height:30px;color:#2A2638}',
      '.rd-btns{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:5px;margin-top:6px;font:600 14px var(--ui,sans-serif)}',
      '.rd-btns .btn{background:#fff;color:#1B1A22;border-color:#B9B09A;min-width:44px}',
      '.rd-btns .btn[aria-pressed=true]{background:#FFF4D6;border-color:#B88A1A}',
      '.rd-read{font-size:15px;line-height:1.45;margin-top:6px;min-height:2.9em}.rd-read b{color:#1F4F8A}'
    ].join('\n');
    document.head.appendChild(s);
  }
  css();

  /* ---------------- the manipulative: a perfect-square factor tree ----------------
     cfg: { n, s (the perfect square tried, or null), exp (show the same split with exponents), still / noRead } */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var n = cfg.n || 72, live = !cfg.still, locked = false, st = { s: cfg.s || null, exp: !!cfg.exp };
    var best = simp(n), bigSq = best.out * best.out;
    var node = document.createElement('div'); node.className = 'rd-manip';
    var tree = document.createElement('div'); tree.className = 'rd-tree'; tree.setAttribute('role', 'img');
    var res = document.createElement('div'); res.className = 'rd-res';
    var ex = document.createElement('div'); ex.className = 'rd-exp';
    var btns = document.createElement('div'); btns.className = 'rd-btns';
    var read = document.createElement('div'); read.className = 'rd-read'; read.setAttribute('aria-live', 'polite');
    node.appendChild(tree);
    if (live) { node.appendChild(res); node.appendChild(ex); node.appendChild(btns); if (!cfg.noRead) node.appendChild(read); }
    var sqBtns = [];
    if (live) {
      btns.appendChild(document.createTextNode('Try a perfect square: '));
      SQ.filter(function (q) { return q < n; }).forEach(function (q) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.textContent = String(q); b.setAttribute('aria-pressed', 'false');
        b.setAttribute('aria-label', 'Try ' + q + ' (' + Math.sqrt(q) + ' squared)');
        b.onclick = function () { if (!locked) { st.s = q; draw(); } }; btns.appendChild(b); sqBtns.push([q, b]);
      });
      var eb = document.createElement('button'); eb.type = 'button'; eb.className = 'btn small'; eb.textContent = 'Show with exponents';
      eb.onclick = function () { if (!locked) { st.exp = !st.exp; draw(); } }; btns.appendChild(eb);
    }
    function nd(x, y, h, cls) { return '<div class="rd-n ' + (cls || '') + '" style="left:' + x + '%;top:' + y + 'px">' + h + '</div>'; }
    function draw() {
      var s = st.s, ok = s && n % s === 0 && s > 1, m = ok ? n / s : 0, r = ok ? Math.round(Math.sqrt(s)) : 0;
      var h = '<svg viewBox="0 0 100 178" preserveAspectRatio="none" aria-hidden="true">';
      if (ok && live) h += '<line class="rd-ln" x1="50" y1="34" x2="28" y2="84" vector-effect="non-scaling-stroke"/><line class="rd-ln" x1="50" y1="34" x2="72" y2="84" vector-effect="non-scaling-stroke"/><line class="rd-ln" x1="28" y1="104" x2="28" y2="142" vector-effect="non-scaling-stroke"/>';
      h += '</svg>' + nd(50, 22, rad(n));
      if (ok && live) h += nd(28, 94, rad(s), 'sq' + (s === bigSq ? ' big' : '')) + nd(72, 94, rad(m), 'left') + nd(28, 156, String(r), 'out');
      tree.innerHTML = h;
      tree.setAttribute('aria-label', ok && live ? 'Factor tree: square root of ' + n + ' splits into root ' + s + ' times root ' + m + '; root ' + s + ' is ' + r + '.' : 'The square root of ' + n + '.');
      sqBtns.forEach(function (p) { p[1].setAttribute('aria-pressed', p[0] === s ? 'true' : 'false'); });
      if (!live) return;
      res.innerHTML = ok ? rad(n) + ' = ' + rad(s) + ' · ' + rad(m) + ' = ' + rT(r, m) : s ? '' : rad(n) + ' = ?';
      ex.innerHTML = ok && st.exp ? pw(n, 1, 2) + ' = ' + pw(s, 1, 2) + ' · ' + pw(m, 1, 2) + ' = ' + r + ' · ' + pw(m, 1, 2) : '';
      if (cfg.noRead) { read.innerHTML = ''; return; }
      if (!s) read.innerHTML = 'Pick a perfect square that might divide ' + n + '. Its square root comes out of the root.';
      else if (!ok) read.innerHTML = '✗ ' + s + ' is not a factor of ' + n + ' (' + n + ' ÷ ' + s + ' is not a whole number). Try another.';
      else if (s === bigSq) read.innerHTML = '✓ ' + n + ' = ' + s + ' × ' + m + ', and ' + s + ' is the <b>largest</b> perfect-square factor: ' + m + ' has no perfect square left inside. Simplified: <b>' + rT(r, m) + '</b>.';
      else read.innerHTML = n + ' = ' + s + ' × ' + m + ' works, but ' + rad(m) + ' still has a perfect square inside (' + simp(m).out * simp(m).out + ' divides ' + m + '). Try a bigger square.';
    }
    draw();
    return { node: node, get: function () { return { s: st.s, exp: st.exp }; }, set: function (o) { if (locked) return; for (var k in o) st[k] = o[k]; draw(); },
      lock: function () { locked = true; [].forEach.call(node.querySelectorAll('button'), function (b) { b.disabled = true; }); } };
  }

  /* ---------------- shared steps ---------------- */
  function sqSteps(R, n, final) {
    var b = simp(n), s = b.out * b.out, r = b.out, m = b.in;
    var smaller = SQ.filter(function (q) { return q < s && n % q === 0; }), notF = SQ.filter(function (q) { return q <= n / 2 && n % q !== 0; });
    var wrongs = [];
    if (smaller.length) { var q = R.pick(smaller); wrongs.push({ t: n + ' = ' + q + ' × ' + n / q, say: q + ' works, but ' + n / q + ' still has a perfect-square factor. Use the largest one.' }); }
    if (notF.length) { var q2 = R.pick(notF); wrongs.push({ t: n + ' = ' + q2 + ' × ' + num(n / q2), say: q2 + ' is not a factor of ' + n + ': ' + n + ' ÷ ' + q2 + ' is not a whole number.' }); }
    var odd = [2, 3, 5, 6, 7].filter(function (k) { return n % k === 0 && !close(Math.sqrt(n / k), Math.round(Math.sqrt(n / k))) || false; })[0];
    if (odd) wrongs.push({ t: n + ' = ' + odd + ' × ' + n / odd, say: 'Neither ' + odd + ' nor ' + n / odd + ' is a perfect square, so nothing comes out of the root.' });
    wrongs.push({ t: 'Divide ' + n + ' by 2 (a square root is half the number)', say: 'A square root is not half: ' + rad(n) + ' is the number that times itself makes ' + n + '. Look for a perfect-square factor.' });
    var d = mc(R, n + ' = ' + s + ' × ' + m, wrongs);
    return [
      { kind: 'decide', key: 'rd-largest', type: 'mc', q: 'How do you split ' + n + ' to simplify ' + rad(n) + '?', choices: d.choices, ans: d.ans, trap: d.trap,
        hint: 'Try the perfect squares 4, 9, 16, 25, 36, 49, 64, 81, 100. Which is the biggest one that divides ' + n + '?', why: eq(rad(n) + ' = ' + rad(s) + ' · ' + rad(m)) + s + ' is the largest perfect-square factor of ' + n + '.' },
      { kind: 'do', type: 'num', final: final ? 1 : undefined, lab: 'Outside the root:', q: rad(s) + ' = ?', ownq: 'The number outside the root', ans: [r],
        hint: 'What number times itself makes ' + s + '?', why: eq(rad(s) + ' = ' + r) + r + ' comes out in front of the root.',
        trap: [{ v: [s], say: 'Take the square root: ' + rad(s) + ' = ' + r + ', not ' + s + '.' }].concat(smaller.length ? [{ v: smaller.map(Math.sqrt), say: 'That comes from a smaller square. Use the largest perfect-square factor, ' + s + '.' }] : []) },
      { kind: 'do', type: 'num', final: final ? 1 : undefined, lab: 'Left inside the root:', q: n + ' ÷ ' + s + ' = ?', ans: [m],
        hint: 'What is left after taking out ' + s + '?', why: eq(rad(n) + ' = ' + rT(r, m)) + m + ' has no perfect-square factor, so it is fully simplified.',
        trap: smaller.length ? { v: smaller.map(function (q) { return n / q; }), say: 'That still has a perfect square inside. Take out the largest one.' } : undefined }
    ];
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): simplify √(s·m) with a small perfect square. level 2 (Developed): simplify √72-style radicals
     with a larger square, and write 8^(2/3) as a whole number. level 3 (Deep, stretch): (x^(1/2))^4 · x^(−1), or
     3√12 − √27. */
  function gen(level, R) {
    if (level === 1) {
      var s = R.pick([4, 9, 16, 25]), m = R.pick([2, 3, 5, 6, 7]), n = s * m, r = Math.sqrt(s);
      var steps = sqSteps(R, n, true);
      steps.push({ kind: 'do', type: 'num', lab: 'Check:', q: 'Check: (' + rT(r, m) + ')<sup>2</sup> = ' + r + '<sup>2</sup> × ' + m + ' = ?', ans: [n],
        hint: r + ' × ' + r + ' = ' + s + '. Then times ' + m + '.', why: eq(r + '<sup>2</sup> × ' + m + ' = ' + n) + 'It gives back ' + n + ' ✓' });
      return {
        q: 'Simplify ' + rad(n) + '. Write it as ' + v('a') + rad(v('b')) + '.',
        fig: { manip: { n: n } },
        steps: steps,
        verify: function () { var b = simp(n); return b.out === r && b.in === m && r * r * m === n && sqFree(m); }
      };
    }
    if (level === 2) {
      var s2, m2, n2; do { s2 = R.pick([16, 25, 36, 49, 64, 100, 36, 81]); m2 = R.pick([2, 3, 5, 6, 7]); n2 = s2 * m2; } while (n2 > 400);
      var q = R.pick([2, 3, 3]), r2 = q === 2 ? R.i(2, 9) : R.i(2, 4), p = q === 2 ? 3 : R.pick([2, 4]), b = Math.pow(r2, q), val = Math.pow(r2, p);
      var steps2 = sqSteps(R, n2, true), E2 = pw(b, p, q), rootW = q === 2 ? 'square root' : 'cube root';
      var de = mc(R, 'Take the ' + rootW + ' of ' + b + ', then raise it to the power ' + p, [
        { t: 'Multiply ' + b + ' by ' + frac(p, q), say: 'A fractional exponent is not multiplying: ' + b + ' × ' + frac(p, q) + ' = ' + num(b * p / q) + ' is a trap. The bottom number is a root.' },
        { t: 'Divide ' + b + ' by ' + q + ', then multiply by ' + p, say: 'The ' + q + ' in the exponent means a ' + rootW + ', not dividing by ' + q + '.' },
        { t: 'Raise ' + b + ' to the power ' + q + ', then take the root ' + p, say: 'Upside down: the bottom number (' + q + ') is the root, the top (' + p + ') is the power.' }]);
      steps2 = steps2.concat([
        { kind: 'decide', key: 'rd-exp', type: 'mc', q: 'Now ' + E2 + '. What does the exponent ' + ef(p, q) + ' tell you to do?', choices: de.choices, ans: de.ans, trap: de.trap,
          hint: 'In ' + X + '<sup><span class="rd-ef"><span>' + v('m') + '</span><span>' + v('n') + '</span></span></sup>, the bottom number ' + v('n') + ' is the root and the top ' + v('m') + ' is the power.',
          why: eq(E2 + ' = (' + rad(b, q) + ')<sup>' + p + '</sup>') },
        { kind: 'do', type: 'num', lab: rad(b, q) + ' =', q: rad(b, q) + ' = ?', ans: [r2], hint: 'What number ' + (q === 2 ? 'times itself' : 'used three times as a factor') + ' makes ' + b + '?',
          why: eq(rad(b, q) + ' = ' + r2) + 'because ' + r2 + '<sup>' + q + '</sup> = ' + b + '.', trap: { v: [b / q], say: 'A root is not dividing by ' + q + '. Which number ' + (q === 2 ? 'squared' : 'cubed') + ' makes ' + b + '?' } },
        { kind: 'do', type: 'num', final: 1, lab: E2 + ' =', q: r2 + '<sup>' + p + '</sup> = ?', ownq: E2, ans: [val], hint: 'Multiply ' + r2 + ' by itself ' + p + ' times.',
          why: eq(E2 + ' = (' + rad(b, q) + ')<sup>' + p + '</sup>') + eq(E2 + ' = ' + r2 + '<sup>' + p + '</sup>') + eq(E2 + ' = ' + val),
          trap: [{ v: [b * p / q], say: 'That multiplies by ' + frac(p, q) + '. The exponent means a root and a power: (' + rad(b, q) + ')<sup>' + p + '</sup>.' }, { v: [r2 * p], say: r2 + '<sup>' + p + '</sup> means ' + r2 + ' multiplied by itself ' + p + ' times, not ' + r2 + ' × ' + p + '.' }] }
      ]);
      return {
        q: 'Simplify ' + rad(n2) + ' (write it as ' + v('a') + rad(v('b')) + '). Then write ' + E2 + ' as a whole number.',
        fig: { manip: { n: n2 } },
        steps: steps2,
        verify: function () { var bb = simp(n2); return bb.out * bb.out === s2 && bb.in === m2 && sqFree(m2) && Math.pow(r2, q) === b && Math.round(Math.pow(b, p / q)) === val && Math.pow(val, q) === Math.pow(b, p); }
      };
    }
    if (R.f() < 0.5) {   // (x^(1/a))^b · x^c
      var a = R.pick([2, 3, 4]), bb2 = R.i(2, 6), c = R.pick([-3, -2, -1, 1, 2]); if (bb2 % a === 0 && bb2 / a + c === 0) c = c > 0 ? c + 1 : c - 1;
      var e1 = bb2 / a, e = e1 + c, Q3 = '(' + pw(X, 1, a) + ')<sup>' + bb2 + '</sup> · ' + pw(X, c, 1);
      var d1 = mc(R, 'Power of a power: multiply the exponents, ' + frac(1, a) + ' × ' + bb2, [
        { t: 'Add the exponents: ' + frac(1, a) + ' + ' + bb2, say: 'Adding is for multiplying powers of the same base. A power of a power multiplies the exponents.' },
        { t: 'Raise ' + X + ' to the power ' + bb2 + ' and drop the ' + frac(1, a), say: 'The ' + frac(1, a) + ' is still there: (' + pw(X, 1, a) + ')<sup>' + bb2 + '</sup> = ' + pw(X, bb2, a) + '.' }]);
      var d2 = mc(R, 'Same base, multiplying: add the exponents', [
        { t: 'Multiply the exponents', say: 'Multiply exponents only for a power of a power. ' + X + '<sup>' + v('a') + '</sup> · ' + X + '<sup>' + v('b') + '</sup> = ' + X + '<sup>' + v('a') + ' + ' + v('b') + '</sup>.' },
        { t: 'Subtract the exponents', say: 'Subtract only when dividing powers.' }]);
      return {
        q: 'Simplify ' + Q3 + '. Write it as a single power of ' + X + ': what is the exponent?',
        steps: [
          { kind: 'decide', key: 'rd-pp', type: 'mc', q: 'What happens to (' + pw(X, 1, a) + ')<sup>' + bb2 + '</sup>?', choices: d1.choices, ans: d1.ans, trap: d1.trap, hint: '(' + X + '<sup>' + v('m') + '</sup>)<sup>' + v('n') + '</sup> = ' + X + '<sup>' + v('m') + v('n') + '</sup>.', why: '(' + X + '<sup>' + v('m') + '</sup>)<sup>' + v('n') + '</sup> = ' + X + '<sup>' + v('m') + v('n') + '</sup>.' },
          { kind: 'do', type: 'num', lab: 'Exponent:', q: frac(1, a) + ' × ' + bb2 + ' = ?', ans: [e1], hint: bb2 + ' ÷ ' + a + '. A fraction is fine.', why: eq('(' + pw(X, 1, a) + ')<sup>' + bb2 + '</sup> = ' + X + '<sup>' + expoQ(e1) + '</sup>'), trap: { v: [bb2 + 1 / a], say: 'Multiply the exponents, don\'t add them.' } },
          { kind: 'decide', key: 'rd-prod', type: 'mc', q: 'Now ' + X + '<sup>' + expoQ(e1) + '</sup> · ' + pw(X, c, 1) + '. What next?', choices: d2.choices, ans: d2.ans, trap: d2.trap, hint: 'Same base, multiplied together.', why: X + '<sup>' + v('a') + '</sup> · ' + X + '<sup>' + v('b') + '</sup> = ' + X + '<sup>' + v('a') + ' + ' + v('b') + '</sup>.' },
          { kind: 'do', type: 'num', final: 1, lab: 'Exponent of ' + X + ':', q: expoQ(e1) + ' + ' + (c < 0 ? '(' + num(c) + ')' : num(c)) + ' = ?', ownq: 'The exponent of ' + X, ans: [e], hint: 'Add with signs. A fraction is fine.',
            why: eq(Q3 + ' = ' + X + '<sup>' + expoQ(e1) + '</sup> · ' + pw(X, c, 1)) + eq(Q3 + ' = ' + X + '<sup>' + expoQ(e) + '</sup>'), trap: [{ v: [e1 * c].filter(function (w) { return !close(w, e); }), say: 'Same base, multiplying: add the exponents, don\'t multiply them.' }, { v: [bb2 + 1 / a + c, bb2 / a - c].filter(function (w) { return !close(w, e); }), say: 'Check each rule: power of a power multiplies; a product adds (with the sign of ' + num(c) + ').' }] }
        ],
        verify: function () { var t = 1.7; return close(Math.pow(Math.pow(t, 1 / a), bb2) * Math.pow(t, c), Math.pow(t, e)) && !close(e, 0); }
      };
    }
    // a√(s1·m) ± b√(s2·m)
    var mm = R.pick([2, 3, 5]), sq = [4, 9, 16, 25], i1 = R.i(0, 3), i2; do { i2 = R.i(0, 3); } while (i2 === i1);
    var A1 = R.i(1, 4), B1 = R.i(1, 3), sgn = R.pick([1, -1]), s1 = sq[i1], s3 = sq[i2], n1 = s1 * mm, n3 = s3 * mm, rr1 = Math.sqrt(s1), rr3 = Math.sqrt(s3);
    var c1 = A1 * rr1, c3 = B1 * rr3, co = c1 + sgn * c3; if (co === 0) { A1++; c1 = A1 * rr1; co = c1 + sgn * c3; }
    var opT = sgn > 0 ? ' + ' : ' − ', Q4 = (A1 === 1 ? '' : A1) + rad(n1) + opT + (B1 === 1 ? '' : B1) + rad(n3);
    var dd = mc(R, 'Simplify each radical first, then combine like radicals', [
      { t: 'Add (or subtract) the numbers under the roots: ' + rad(n1 + sgn * n3 > 0 ? n1 + sgn * n3 : Math.abs(n1 + sgn * n3)), say: 'Trap: ' + rad(v('a')) + ' + ' + rad(v('b')) + ' is not ' + rad(v('a') + ' + ' + v('b')) + '. Only like radicals combine, after simplifying.' },
      { t: 'Combine the numbers in front: ' + (A1 + sgn * B1) + rad(n1), say: rad(n1) + ' and ' + rad(n3) + ' are not like radicals yet. Simplify both first.' }]);
    var dc = mc(R, 'Both have ' + rad(mm) + ': combine the numbers in front', [
      { t: 'Multiply them: ' + c1 + ' × ' + c3 + ' = ' + c1 * c3, say: 'Like radicals combine like like terms: ' + c1 + rad(mm) + opT + c3 + rad(mm) + ' = (' + c1 + opT + c3 + ')' + rad(mm) + '.' },
      { t: 'They can\'t be combined', say: 'Now both are multiples of ' + rad(mm) + ', so they are like radicals.' }]);
    return {
      q: 'Simplify ' + Q4 + '. Write it as ' + v('a') + rad(v('b')) + '.',
      fig: { manip: { n: n1 } },
      steps: [
        { kind: 'decide', key: 'rd-first', type: 'mc', q: 'What do you do first?', choices: dd.choices, ans: dd.ans, trap: dd.trap, hint: 'Like radicals have the same number under the root. Are these alike yet?', why: 'Simplify first. Only radicals with the same number under the root combine.' },
        { kind: 'do', type: 'num', lab: (A1 === 1 ? '' : A1) + rad(n1) + ' = ? ' + rad(mm), raw: true, q: 'Simplify ' + (A1 === 1 ? '' : A1) + rad(n1) + ' = ?' + rad(mm), ans: [c1], hint: rad(n1) + ' = ' + rad(s1) + ' · ' + rad(mm) + '. Then multiply by ' + A1 + '.', why: eq((A1 === 1 ? '' : A1) + rad(n1) + ' = ' + c1 + rad(mm)), trap: { v: [A1 * s1], say: 'Take the root: ' + rad(s1) + ' = ' + rr1 + '.' } },
        { kind: 'do', type: 'num', lab: (B1 === 1 ? '' : B1) + rad(n3) + ' = ? ' + rad(mm), raw: true, q: 'Simplify ' + (B1 === 1 ? '' : B1) + rad(n3) + ' = ?' + rad(mm), ans: [c3], hint: rad(n3) + ' = ' + rad(s3) + ' · ' + rad(mm) + '.', why: eq((B1 === 1 ? '' : B1) + rad(n3) + ' = ' + c3 + rad(mm)), trap: { v: [B1 * s3], say: 'Take the root: ' + rad(s3) + ' = ' + rr3 + '.' } },
        { kind: 'decide', key: 'rd-like', type: 'mc', q: 'Now ' + c1 + rad(mm) + opT + c3 + rad(mm) + '. What next?', choices: dc.choices, ans: dc.ans, trap: dc.trap, hint: 'Think of ' + rad(mm) + ' like ' + X + ': ' + c1 + X + opT + c3 + X + '.', why: 'Like radicals combine like like terms.' },
        { kind: 'do', type: 'num', final: 1, lab: 'Number in front:', q: c1 + opT + c3 + ' = ?', ownq: 'The number in front of the root', ans: [co], hint: 'Combine ' + c1 + opT + c3 + '.', why: eq(Q4 + ' = ' + c1 + rad(mm) + opT + c3 + rad(mm)) + eq(Q4 + ' = ' + (co === 1 ? '' : co === -1 ? '−' : num(co)) + rad(mm)), trap: { v: [A1 + sgn * B1], say: 'Simplify each radical before combining.' } },
        { kind: 'do', type: 'num', final: 1, lab: 'Under the root:', q: 'What number is under the root?', ans: [mm], hint: 'Both simplified radicals have the same number inside.', why: 'The answer is ' + (co === 1 ? '' : co === -1 ? '−' : num(co)) + rad(mm) + '.', trap: { v: [n1 + sgn * n3, mm * 2], say: 'The radicand stays ' + mm + ': only the numbers in front combine.' } }
      ],
      verify: function () { return close(A1 * Math.sqrt(n1) + sgn * B1 * Math.sqrt(n3), co * Math.sqrt(mm)) && sqFree(mm); }
    };
  }

  // in a finished guided step the "why" is a flex row: keep each sentence in one span so its words and symbols stay together
  function tidy(h) { return String(h).split(/(<div class="eqln">[\s\S]*?<\/div>)/).map(function (part) { return !part || /^<div class="eqln">/.test(part) || /^\s*$/.test(part) ? part : '<span>' + part + '</span>'; }).join(''); }
  function tidyGen(g) { return function (level, R) { var p = g(level, R); if (p && p.steps) p.steps.forEach(function (s) { if (s.why) s.why = tidy(s.why); }); return p; }; }

  SK[ID] = {
    id: ID, area: 'NS', name: 'Simplify radicals', full: 'Simplify radicals and rewrite with rational exponents',
    manip: manip, gen: tidyGen(gen),
    hook: {
      q: 'Is ' + rad(4) + ' · ' + rad(9) + ' the same as ' + rad(36) + '?',
      choices: ['Yes: both are 6', 'No: ' + rad(36) + ' is bigger', 'No: ' + rad(4) + ' · ' + rad(9) + ' is bigger'], ans: 0,
      after: 'Yes: ' + rad(4) + ' · ' + rad(9) + ' = 2 · 3 = 6, and ' + rad(36) + ' = 6. Square roots can be split over a product: ' + rad(v('a') + v('b')) + ' = ' + rad(v('a')) + ' · ' + rad(v('b')) + '. That lets you pull perfect squares out of a root.'
    },
    notes: [
      { text: 'A <b>perfect square</b> is a whole number times itself: 4, 9, 16, 25, 36, 49, 64, 81, 100. Which is a perfect square?',
        blank: { type: 'choose', choices: ['49', '50', '18'], ans: 0, no: '49 = 7 × 7. No whole number times itself makes 50 or 18.' },
        keep: 'Perfect squares: 4, 9, 16, 25, 36, 49, 64, 81, 100, …' },
      { text: 'A square root can be split over a product: ' + rad(4) + ' · ' + rad(9) + ' = 2 · 3.',
        blank: { type: 'type', text: '√4 · √9 = 6 and √36 = {{0}}', ans: [6], no: '6 × 6 = 36, so √36 = 6.' },
        keep: rad(v('a') + v('b')) + ' = ' + rad(v('a')) + ' · ' + rad(v('b')) + ': ' + rad(36) + ' = ' + rad(4) + ' · ' + rad(9) + ' = {{0}}' },
      { text: 'To simplify ' + rad(72) + ', split 72 using its <b>largest</b> perfect-square factor. Try squares in the tree until it says largest.',
        manip: { n: 72 },
        blank: { type: 'manip', check: function (s) { return s.s === 36; }, ans: '36', fill: function (m) { m.set({ s: 36 }); }, no: '72 = 36 × 2, and 36 is the biggest perfect square that divides 72. Press 36.' },
        keep: 'Use the <b>largest</b> perfect-square factor: ' + rad(72) + ' = ' + rad(36) + ' · ' + rad(2) + '.' },
      { text: rad(36) + ' = 6 comes out in front; the 2 stays inside.',
        blank: { type: 'type', text: '√72 = {{0}} √{{1}}', ans: [6, 2], no: '√36 = 6 comes out; 2 stays under the root: 6√2.' },
        keep: rad(72) + ' = {{0}}' + rad('{{1}}') },
      { text: 'What if you pick 4 instead? Press 4 in the tree: ' + rad(72) + ' = 2' + rad(18) + '. Is that fully simplified?',
        manip: { n: 72, s: 4 },
        blank: { type: 'choose', choices: ['No: 18 still has the perfect-square factor 9', 'Yes: it has a number outside the root'], ans: 0, no: '18 = 9 × 2, so ' + rad(18) + ' = 3' + rad(2) + ' and 2' + rad(18) + ' = 6' + rad(2) + '.' },
        keep: 'Fully simplified: no perfect-square factor is left under the root.' },
      { text: 'Spot the mistake. Leo wrote ' + rad(72) + ' = 36' + rad(2) + '.',
        blank: { type: 'choose', choices: ['He put 36 outside instead of ' + rad(36) + ' = 6', 'Nothing: it is right', 'It should be 2' + rad(36)], ans: 0, no: 'Only the square root of 36 comes out: ' + rad(36) + ' = 6, so ' + rad(72) + ' = 6' + rad(2) + '.' },
        keep: 'Trap: ' + rad(72) + ' ≠ 36' + rad(2) + '. The <i>square root</i> of the square comes out: 6' + rad(2) + '.' },
      { text: 'A square root is a power of one half: ' + rad(X) + ' = ' + pw(X, 1, 2) + ', because (' + pw(X, 1, 2) + ')<sup>2</sup> = ' + X + '<sup>1</sup>. Press <b>Show with exponents</b> to see the tree that way.',
        manip: { n: 72, s: 36 },
        blank: { type: 'type', text: '9^(1/2) = √9 = {{0}}', ans: [3], no: '3 × 3 = 9, so 9 to the power one half is 3.' },
        keep: rad(X) + ' = ' + pw(X, 1, 2) + ': ' + pw(9, 1, 2) + ' = ' + rad(9) + ' = {{0}}' },
      { text: 'In ' + pw(X, 2, 3) + ', the bottom number is the root and the top is the power: ' + pw(8, 2, 3) + ' = (' + rad(8, 3) + ')<sup>2</sup> = 2<sup>2</sup>.',
        blank: { type: 'type', text: '8^(2/3) = {{0}}', ans: [4], no: 'The cube root of 8 is 2, and 2 squared is 4.' },
        keep: pw(8, 2, 3) + ' = (' + rad(8, 3) + ')<sup>2</sup> = 2<sup>2</sup> = {{0}}. Trap: it is not 8 × ' + frac(2, 3) + '.' },
      { text: 'True or false: ' + rad(2) + ' + ' + rad(3) + ' = ' + rad(5) + '.',
        blank: { type: 'choose', choices: ['True', 'False: only like radicals combine'], ans: 1, no: rad(2) + ' + ' + rad(3) + ' ≈ 1.41 + 1.73 = 3.14, but ' + rad(5) + ' ≈ 2.24.' },
        keep: 'Trap: ' + rad(v('a')) + ' + ' + rad(v('b')) + ' ≠ ' + rad(v('a') + ' + ' + v('b')) + '. Only like radicals combine: 2' + rad(3) + ' + 5' + rad(3) + ' = 7' + rad(3) + '.' }
    ],
    example: {
      q: 'Simplify ' + rad(75) + '.',
      fig: { manip: { n: 75 } },
      steps: [
        { type: 'mc', q: 'How do you split 75?', choices: ['75 = 25 × 3', '75 = 5 × 15', '75 = 9 × 8'], ans: 0 },
        { type: 'num', q: rad(25) + ' = ?', ans: [5] },
        { type: 'num', q: 'What stays inside the root? 75 ÷ 25 = ?', ans: [3] },
        { type: 'num', q: 'Check: 5<sup>2</sup> × 3 = ?', ans: [75] },
        { type: 'mc', q: 'Is 5' + rad(3) + ' fully simplified?', choices: ['Yes: 3 has no perfect-square factor', 'No'], ans: 0 }
      ],
      whys: [
        '25 is the largest perfect square that divides 75 (5 and 15 are not perfect squares; 9 is not a factor).',
        eq(rad(25) + ' = 5') + '5 comes out in front.',
        eq(rad(75) + ' = 5' + rad(3)),
        eq('5<sup>2</sup> × 3 = 75') + 'It gives back 75 ✓',
        'Yes: no perfect square is left under the root.'
      ].map(tidy)
    },
    summaryTitle: 'Simplifying radicals'
  };
})();