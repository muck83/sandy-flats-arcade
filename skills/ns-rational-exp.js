/* Skill: Meaning of rational exponents (ns-rational-exp).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a power ladder (each rung up multiplies by
   the same number, ⁿ√b, so n rungs make b itself: x^(1/n) = ⁿ√x and x^(m/n) = (ⁿ√x)^m, evaluated root first or power
   first), guided practice in decide / do steps, then On your own. Problems are generated fresh each time; every answer
   is computed and then checked a second, independent way (the value raised to n gives back b^m; exponents are checked by
   evaluating both forms at a sample number). */
(function () {
  'use strict';
  var ID = 'ns-rational-exp', SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var eq = function (h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; };
  var v = function (s) { return '<i class="mv">' + s + '</i>'; };
  var X = v('x');
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function close(a, b) { return Math.abs(a - b) < 1e-9; }
  function frac(a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; }
  function rad(inner, idx) { return '<span class="re-r">' + (idx && idx !== 2 ? '<sup class="re-ri">' + idx + '</sup>' : '') + '√<span class="re-o">' + inner + '</span></span>'; }
  function ef(p, q) { var g = gcd(p, q); p /= g; q /= g; var s = p < 0 ? '−' : ''; p = Math.abs(p); return q === 1 ? s + p : s + '<span class="re-ef"><span>' + p + '</span><span>' + q + '</span></span>'; }
  function pw(base, p, q) { return base + '<sup>' + ef(p, q == null ? 1 : q) + '</sup>'; }
  function expoQ(e) { for (var d = 1; d <= 60; d++) { var n = e * d; if (Math.abs(n - Math.round(n)) < 1e-6) return ef(Math.round(n), d); } return String(e); }
  var EFV = function (a, b) { return '<span class="re-ef"><span>' + a + '</span><span>' + b + '</span></span>'; };
  function mc(R, right, wrongs) {
    var seen = {}, items = [{ t: right, say: null }].concat(wrongs).filter(function (it) { var k = String(it.t); if (seen[k]) return false; seen[k] = 1; return true; });
    for (var i = items.length - 1; i > 0; i--) { var j = R.i(0, i), tmp = items[i]; items[i] = items[j]; items[j] = tmp; }
    var traps = []; items.forEach(function (it, k) { if (it.say) traps.push({ choice: k, say: it.say }); });
    return { choices: items.map(function (it) { return it.t; }), ans: items.findIndex(function (it) { return it.t === right; }), trap: traps };
  }
  var RW = { 2: 'square root', 3: 'cube root', 4: 'fourth root' };

  function css() {
    if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return;
    var s = document.createElement('style'); s.id = 'sk-' + ID;
    s.textContent = [
      '.re-r{white-space:nowrap}.re-o{border-top:1.5px solid currentColor;padding:0 .12em 0 .05em;margin-left:.02em}',
      '.re-ri{font-size:.62em;margin-right:-.42em;vertical-align:.75em}',
      '.re-ef{display:inline-flex;flex-direction:column;font-size:.8em;line-height:1.05;vertical-align:.15em;text-align:center}',
      '.re-ef>span:first-child{border-bottom:1px solid currentColor;padding:0 .1em}',
      '.re-manip{margin:10px 0;max-width:560px;background:var(--paper,#FBF8EE);color:var(--paperink,#1B1A22);border-radius:12px;padding:10px 12px}',
      '.re-lad{display:flex;flex-direction:column-reverse;gap:0;max-width:380px;margin:0 auto;border-radius:10px;outline:none}',
      '.re-lad:focus{outline:3px solid #B88A1A;outline-offset:3px}',
      '.re-row{display:grid;grid-template-columns:96px 1fr 96px;align-items:center;height:42px}',
      '.re-ex{text-align:right;padding-right:10px;font:600 20px "STIX Two Text","Cambria Math","Times New Roman",serif}',
      '.re-rung{position:relative;height:42px;border-left:5px solid #6B5A3A;border-right:5px solid #6B5A3A}',
      '.re-rung::after{content:"";position:absolute;left:0;right:0;top:19px;height:5px;background:#8C7A55;border-radius:3px}',
      '.re-row.full .re-rung::after{background:#1C7F45}',
      '.re-row.cur .re-rung::before{content:"";position:absolute;left:50%;top:6px;width:24px;height:24px;margin-left:-12px;border-radius:50%;background:#B3261E;z-index:1;box-shadow:0 0 0 3px #fff}',
      '.re-val{padding-left:10px;font:600 20px "STIX Two Text",serif}.re-val.q{color:#6A6478}',
      '.re-mul{font:600 12px var(--ui,sans-serif);color:#6B4500;display:block;line-height:1}',
      '.re-btns{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin-top:8px}',
      '.re-btns .btn{background:#fff;color:#1B1A22;border-color:#B9B09A}.re-btns .btn:disabled{opacity:.45}',
      '.re-read{font-size:15px;line-height:1.5;margin-top:6px;min-height:4.4em}.re-read b{color:#1F4F8A}',
      '.re-mv .mv{color:inherit}'
    ].join('\n');
    document.head.appendChild(s);
  }
  css();

  /* ---------------- the manipulative: a power ladder ----------------
     Rung k stands for b^(k/n). Each rung up multiplies by ⁿ√b = r, so rung n is b itself.
     cfg: { b, n, m (the rung you stand on), top (highest rung), still / noRead (On your own: only rungs 0 and n show values) } */
  function manip(cfg) {
    cfg = cfg || {};
    var b = cfg.b || 8, n = cfg.n || 3, top = cfg.top || Math.min(n + 2, 6), r = Math.round(Math.pow(b, 1 / n)), live = !cfg.still, locked = false;
    var st = { m: cfg.m || 0, seen: cfg.m || 0 };
    var node = document.createElement('div'); node.className = 're-manip';
    var lad = document.createElement('div'); lad.className = 're-lad'; lad.setAttribute('role', live ? 'slider' : 'img');
    if (live) { lad.setAttribute('tabindex', '0'); lad.setAttribute('aria-valuemin', '0'); lad.setAttribute('aria-valuemax', String(top)); }
    var btns = document.createElement('div'); btns.className = 're-btns';
    var read = document.createElement('div'); read.className = 're-read'; read.setAttribute('aria-live', 'polite');
    node.appendChild(lad);
    if (live) { node.appendChild(btns); if (!cfg.noRead) node.appendChild(read); }
    function valAt(k) { return Math.pow(r, k); }
    function draw() {
      lad.innerHTML = '';
      for (var k = 0; k <= top; k++) {
        var row = document.createElement('div'); row.className = 're-row' + (k === st.m && live ? ' cur' : '') + (k % n === 0 ? ' full' : '');
        var known = !live ? (k === 0 || k === n) : (k <= st.seen || k === 0 || k === n);
        row.innerHTML = '<div class="re-ex re-mv">' + pw(b, k, n) + '</div><div class="re-rung"></div><div class="re-val' + (known ? '' : ' q') + '">' + (known ? String(valAt(k)) : '?') + (live && k > 0 && k <= st.seen ? '<span class="re-mul">× ' + r + ' from below</span>' : '') + '</div>';
        lad.appendChild(row);
      }
      lad.setAttribute('aria-label', 'Power ladder for ' + b + ': rung k is ' + b + ' to the power k over ' + n + '.' + (live ? ' You are on rung ' + st.m + ', worth ' + valAt(st.m) + '. Up and down arrows climb.' : ''));
      if (live) lad.setAttribute('aria-valuenow', String(st.m));
      if (!live || cfg.noRead) { read.innerHTML = ''; return; }
      var m = st.m, h;
      if (m === 0) h = pw(b, 0, n) + ' = 1: the bottom rung. Climb up: each rung multiplies by the same number.';
      else {
        h = '<b>' + pw(b, m, n) + ' = ' + valAt(m) + '</b>: ' + m + ' rung' + (m > 1 ? 's' : '') + ' of × ' + r + '.';
        if (m === 1) h += ' ' + n + ' rungs make ' + b + ', so one rung is the number that, used ' + n + ' times, makes ' + b + ': ' + rad(b, n) + ' = ' + r + '.';
        else h += '<br>Root first: (' + rad(b, n) + ')<sup>' + m + '</sup> = ' + r + '<sup>' + m + '</sup> = ' + valAt(m) + '. Power first: ' + rad(b + '<sup>' + m + '</sup>', n) + ' = ' + rad(String(Math.pow(b, m)), n) + ' = ' + valAt(m) + '. Same answer.';
      }
      read.innerHTML = h;
    }
    function go(d) { if (locked) return; st.m = Math.max(0, Math.min(top, st.m + d)); st.seen = Math.max(st.seen, st.m); draw(); }
    if (live) {
      var up = document.createElement('button'); up.type = 'button'; up.className = 'btn small'; up.textContent = '▲ Climb one rung'; up.onclick = function () { go(1); }; btns.appendChild(up);
      var dn = document.createElement('button'); dn.type = 'button'; dn.className = 'btn small'; dn.textContent = '▼ Down one rung'; dn.onclick = function () { go(-1); }; btns.appendChild(dn);
      lad.addEventListener('keydown', function (e) { if (e.key === 'ArrowUp' || e.key === 'ArrowRight') { e.preventDefault(); go(1); } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') { e.preventDefault(); go(-1); } });
    }
    draw();
    return { node: node, get: function () { return { m: st.m, seen: st.seen }; }, set: function (o) { if (locked) return; if ('m' in o) { st.m = o.m; st.seen = Math.max(st.seen, o.m); } draw(); },
      lock: function () { locked = true; [].forEach.call(node.querySelectorAll('button'), function (x) { x.disabled = true; }); } };
  }

  /* ---------------- shared steps ---------------- */
  function meanStep(R, b, m, n) {
    var right = m === 1 ? 'Take the ' + RW[n] + ' of ' + b : 'Take the ' + RW[n] + ' of ' + b + ', then raise it to the power ' + m;
    var m1 = mc(R, right, [
      { t: 'Multiply ' + b + ' by ' + frac(m, n), say: 'A fractional exponent does not multiply the base: ' + pw(9, 1, 2) + ' is 3, not 4.5.' },
      { t: 'Divide ' + b + ' by ' + n + (m === 1 ? '' : ', then multiply by ' + m), say: 'The ' + n + ' in the exponent means a ' + RW[n] + ', not dividing by ' + n + '.' },
      { t: 'Raise ' + b + ' to the power ' + n, say: 'That would be ' + pw(b, n) + '. The bottom number of the exponent is a root.' }]);
    return { kind: 'decide', key: m === 1 ? 're-mean1' : 're-mean', type: 'mc', q: 'What does ' + pw(b, m, n) + ' mean?', choices: m1.choices, ans: m1.ans, trap: m1.trap,
      hint: 'On the ladder, ' + n + ' rungs make ' + b + '. The bottom of the exponent is the root; the top is the power.',
      why: m === 1 ? eq(pw(b, 1, n) + ' = ' + rad(b, n)) : eq(pw(b, m, n) + ' = (' + rad(b, n) + ')<sup>' + m + '</sup>') };
  }
  function rootStep(b, n, r, final) {
    return { kind: 'do', type: 'num', final: final ? 1 : undefined, lab: pw(b, 1, n) + ' =', q: rad(b, n) + ' = ?', ownq: pw(b, 1, n), ans: [r],
      hint: 'Which number ' + (n === 2 ? 'times itself' : 'used ' + n + ' times as a factor') + ' makes ' + b + '?',
      why: eq(rad(b, n) + ' = ' + r) + 'because ' + r + '<sup>' + n + '</sup> = ' + b + '.',
      trap: [{ v: [b / n], say: 'A ' + RW[n] + ' is not ' + b + ' ÷ ' + n + '. Which number ' + (n === 2 ? 'squared' : 'to the power ' + n) + ' makes ' + b + '?' }, { v: [Math.pow(b, n)], say: 'That raised ' + b + ' to the power ' + n + '. You need the root.' }] };
  }
  function whyStep(R, b, n, r) {
    var m = mc(R, '(' + pw(b, 1, n) + ')<sup>' + n + '</sup> = ' + pw(b, 1) + ' = ' + b + ', and ' + r + '<sup>' + n + '</sup> = ' + b, [
      { t: pw(b, 1, n) + ' = ' + b + ' ÷ ' + n, say: 'Trap: the exponent ' + frac(1, n) + ' does not divide. Use the power rule: (' + pw(b, 1, n) + ')<sup>' + n + '</sup> = ' + b + '.' },
      { t: pw(b, 1, n) + ' · ' + n + ' = ' + b, say: 'Multiplying by ' + n + ' does not undo an exponent. Raising to the power ' + n + ' does.' }]);
    return { kind: 'do', type: 'mc', q: 'Why is ' + pw(b, 1, n) + ' = ' + r + '? Which exponent rule shows it?', choices: m.choices, ans: m.ans, trap: m.trap,
      hint: '(' + X + '<sup>' + v('a') + '</sup>)<sup>' + v('b') + '</sup> = ' + X + '<sup>' + v('a') + v('b') + '</sup>. What is ' + frac(1, n) + ' × ' + n + '?',
      why: 'Power of a power: ' + frac(1, n) + ' × ' + n + ' = 1, so ' + pw(b, 1, n) + ' is the number whose ' + (n === 2 ? 'square' : n + 'th power') + ' is ' + b + '. That is ' + r + '.' };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): b^(1/n) and b^(3/2) with whole-number roots. level 2 (Developed): b^(m/n) in either order, why
     b^(1/n) is the n-th root by the exponent rules, and whether a rational number plus an irrational one is rational.
     level 3 (Deep, stretch): rewrite a root expression with rational exponents, e.g. (∛x)² · √x = x^(7/6). */
  function gen(level, R) {
    if (level === 1) {
      var n = R.pick([2, 2, 3]), r = n === 2 ? R.i(2, 10) : R.i(2, 5), m = n === 2 && R.f() < 0.4 ? 3 : 1, b = Math.pow(r, n), val = Math.pow(r, m);
      var steps = [meanStep(R, b, m, n), rootStep(b, n, r, m === 1)];
      if (m > 1) steps.push({ kind: 'do', type: 'num', final: 1, lab: pw(b, m, n) + ' =', q: r + '<sup>' + m + '</sup> = ?', ownq: pw(b, m, n), ans: [val], hint: r + ' × ' + r + ' × ' + r + '.',
        why: eq(pw(b, m, n) + ' = ' + r + '<sup>' + m + '</sup>') + eq(pw(b, m, n) + ' = ' + val), trap: [{ v: [b * m / n], say: 'That multiplies ' + b + ' by ' + frac(m, n) + '. Take the root, then the power.' }, { v: [r * m], say: r + '<sup>' + m + '</sup> means ' + r + ' × ' + r + ' × ' + r + '.' }] });
      steps.push({ kind: 'do', type: 'num', lab: 'Check:', q: 'Check on the ladder: ' + r + '<sup>' + n + '</sup> = ?', ans: [b], hint: 'Multiply ' + r + ' by itself ' + n + ' times.', why: eq(r + '<sup>' + n + '</sup> = ' + b) + n + ' rungs of × ' + r + ' make ' + b + ' ✓' });
      return {
        q: 'Write ' + pw(b, m, n) + ' as a whole number.',
        fig: { manip: { b: b, n: n, top: Math.min(n + 2, 5) } },
        steps: steps,
        verify: function () { return Math.pow(val, n) === Math.pow(b, m) && close(Math.pow(b, m / n), val); }
      };
    }
    if (level === 2) {
      var n2 = R.pick([2, 3, 3, 4]), r2 = n2 === 2 ? R.i(2, 9) : n2 === 3 ? R.i(2, 4) : R.pick([2, 3]), m2 = n2 === 2 ? 3 : R.pick(n2 === 3 ? [2, 4] : [3, 5]);
      var b2 = Math.pow(r2, n2), val2 = Math.pow(r2, m2), E2 = pw(b2, m2, n2);
      var dOrd = mc(R, 'Either order works; root first keeps the numbers small', [
        { t: 'Only power first works: ' + b2 + '<sup>' + m2 + '</sup>, then the root', say: 'Both orders give the same answer: (' + rad(v('b'), v('n')) + ')<sup>' + v('m') + '</sup> = ' + rad(v('b') + '<sup>' + v('m') + '</sup>', v('n')) + '. Root first is easier.' },
        { t: 'Multiply the root by ' + m2 + ' instead', say: 'The ' + m2 + ' is a power: multiply the root by itself ' + m2 + ' times.' }]);
      // rational or irrational? a sum or product with a square root
      var kind = R.pick(['sumIrr', 'prodIrr', 'sumRat', 'sumIrr']), a = R.i(1, 9), p = R.pick([2, 3, 5, 6, 7, 10, 11]), sq = R.pick([4, 9, 16, 25]), Ex, rational;
      if (kind === 'sumIrr') { Ex = a + ' + ' + rad(p); rational = false; }
      else if (kind === 'prodIrr') { Ex = a + rad(p); rational = false; }
      else { Ex = frac(1, 2) + ' + ' + rad(sq); rational = true; }
      var dRat = mc(R, rational ? 'Rational' : 'Irrational', [rational ? { t: 'Irrational', say: rad(sq) + ' = ' + Math.sqrt(sq) + ' is a whole number, so the sum is rational.' } : { t: 'Rational', say: 'Trap: if ' + Ex + ' were rational, then ' + rad(p) + ' would be rational too (undo the ' + (kind === 'sumIrr' ? '+ ' + a : '× ' + a) + '). But ' + rad(p) + ' is irrational.' }]);
      return {
        q: 'Write ' + E2 + ' as a whole number and explain it with exponent rules. Then decide: is ' + Ex + ' rational or irrational?',
        fig: { manip: { b: b2, n: n2, top: Math.min(Math.max(m2, n2) + 1, 6) } },
        steps: [
          meanStep(R, b2, m2, n2),
          rootStep(b2, n2, r2, false),
          whyStep(R, b2, n2, r2),
          { kind: 'decide', key: 're-order', type: 'mc', q: 'Root first or power first?', choices: dOrd.choices, ans: dOrd.ans, trap: dOrd.trap,
            hint: 'Climb the ladder: does the order matter?', why: 'Either order: (' + rad(b2, n2) + ')<sup>' + m2 + '</sup> = ' + rad(b2 + '<sup>' + m2 + '</sup>', n2) + '.' },
          { kind: 'do', type: 'num', final: 1, lab: E2 + ' =', q: r2 + '<sup>' + m2 + '</sup> = ?', ownq: E2, ans: [val2], hint: 'Multiply ' + r2 + ' by itself ' + m2 + ' times.',
            why: eq(E2 + ' = (' + rad(b2, n2) + ')<sup>' + m2 + '</sup>') + eq(E2 + ' = ' + r2 + '<sup>' + m2 + '</sup>') + eq(E2 + ' = ' + val2),
            trap: [{ v: [b2 * m2 / n2], say: 'Trap: the exponent ' + frac(m2, n2) + ' does not multiply ' + b2 + '. Root, then power.' }, { v: [r2 * m2], say: r2 + '<sup>' + m2 + '</sup> means ' + r2 + ' multiplied by itself ' + m2 + ' times.' }] },
          { kind: 'do', type: 'mc', final: 1, lab: 'Rational?', q: 'Is ' + Ex + ' rational or irrational?', choices: dRat.choices, ans: dRat.ans, trap: dRat.trap, raw: true,
            hint: 'First ask: is the square root a whole number? A rational number plus or times (not zero) an irrational number is irrational.',
            why: rational ? rad(sq) + ' = ' + Math.sqrt(sq) + ', so ' + Ex + ' = ' + frac(1, 2) + ' + ' + Math.sqrt(sq) + ' is rational.' : rad(p) + ' is irrational (' + p + ' is not a perfect square). A rational number ' + (kind === 'sumIrr' ? 'plus' : 'times') + ' an irrational number is irrational.' }
        ],
        verify: function () { return Math.pow(val2, n2) === Math.pow(b2, m2) && close(Math.pow(b2, m2 / n2), val2) && (rational ? close(Math.sqrt(sq) % 1, 0) : !close(Math.sqrt(p) % 1, 0)); }
      };
    }
    // level 3: rewrite with rational exponents
    var n3 = R.pick([2, 3, 4, 5]), m3 = R.i(1, 4), p3; do { p3 = R.pick([2, 3, 4]); } while (p3 === n3 && R.f() < 0.7);
    if (m3 % n3 === 0) m3++;
    var div = R.f() < 0.4, form = R.pick(['pow', 'in']), e1 = m3 / n3, e2 = 1 / p3, e = div ? e1 - e2 : e1 + e2;
    var A = form === 'pow' ? '(' + rad(X, n3) + ')<sup>' + m3 + '</sup>' : rad(X + '<sup>' + m3 + '</sup>', n3), B = rad(X, p3);
    var Q3 = div ? frac(A, B) : A + ' · ' + B;
    var d1 = mc(R, 'Write each root as a power of ' + X + ': ' + rad(X, v('n')) + ' = ' + X + '<sup>' + EFV(1, v('n')) + '</sup>', [
      { t: 'Write ' + rad(X, v('n')) + ' as ' + X + '<sup>' + v('n') + '</sup>', say: 'A root makes the exponent a fraction: ' + rad(X, v('n')) + ' = ' + X + '<sup>' + EFV(1, v('n')) + '</sup>, not ' + X + '<sup>' + v('n') + '</sup>.' },
      { t: 'Write ' + rad(X, v('n')) + ' as ' + X + ' ÷ ' + v('n'), say: 'Trap: a root does not divide ' + X + ' by ' + v('n') + '.' }]);
    var d2 = mc(R, div ? 'Dividing powers of the same base: subtract the exponents' : 'Multiplying powers of the same base: add the exponents', [
      { t: 'Multiply the exponents', say: 'Multiply exponents only for a power of a power.' },
      { t: div ? 'Add the exponents' : 'Subtract the exponents', say: div ? 'Dividing subtracts the exponents.' : 'Multiplying adds the exponents.' }]);
    return {
      q: 'Rewrite ' + Q3 + ' as a single power of ' + X + '. What is the exponent?',
      steps: [
        { kind: 'decide', key: 're-rewrite', type: 'mc', q: 'What do you do first?', choices: d1.choices, ans: d1.ans, trap: d1.trap, hint: rad(X) + ' = ' + pw(X, 1, 2) + '. The root index goes in the bottom of the exponent.', why: rad(X, v('n')) + ' = ' + X + '<sup>' + EFV(1, v('n')) + '</sup>, and ' + rad(X + '<sup>' + v('m') + '</sup>', v('n')) + ' = (' + rad(X, v('n')) + ')<sup>' + v('m') + '</sup> = ' + X + '<sup>' + EFV(v('m'), v('n')) + '</sup>.' },
        { kind: 'do', type: 'num', lab: 'Exponent:', q: A + ' = ' + X + '<sup>?</sup>', ans: [e1], hint: 'Root index ' + n3 + ' on the bottom, power ' + m3 + ' on top.', why: eq(A + ' = ' + pw(X, m3, n3)), trap: { v: [n3 / m3, m3 * n3], say: 'The power ' + m3 + ' goes on top, the root ' + n3 + ' on the bottom: ' + frac(m3, n3) + '.' } },
        { kind: 'do', type: 'num', lab: 'Exponent:', q: B + ' = ' + X + '<sup>?</sup>', ans: [e2], hint: 'A ' + RW[p3] + ' is the power ' + frac(1, p3) + '.', why: eq(B + ' = ' + pw(X, 1, p3)), trap: { v: [p3], say: 'A root gives a fraction: ' + frac(1, p3) + ', not ' + p3 + '.' } },
        { kind: 'decide', key: 're-rule', type: 'mc', q: 'Now ' + (div ? frac(pw(X, m3, n3), pw(X, 1, p3)) : pw(X, m3, n3) + ' · ' + pw(X, 1, p3)) + '. What next?', choices: d2.choices, ans: d2.ans, trap: d2.trap, hint: 'Same base ' + X + ': is it multiplying or dividing?', why: div ? X + '<sup>' + v('a') + '</sup> ÷ ' + X + '<sup>' + v('b') + '</sup> = ' + X + '<sup>' + v('a') + ' − ' + v('b') + '</sup>.' : X + '<sup>' + v('a') + '</sup> · ' + X + '<sup>' + v('b') + '</sup> = ' + X + '<sup>' + v('a') + ' + ' + v('b') + '</sup>.' },
        { kind: 'do', type: 'num', final: 1, lab: 'Exponent of ' + X + ':', q: frac(m3, n3) + (div ? ' − ' : ' + ') + frac(1, p3) + ' = ?', ownq: 'The exponent of ' + X, ans: [e], hint: 'Use a common denominator, ' + (n3 * p3 / gcd(n3, p3)) + '. A fraction is fine.',
          why: eq(Q3 + ' = ' + X + '<sup>' + ef(m3, n3) + (div ? ' − ' : ' + ') + ef(1, p3) + '</sup>') + eq(Q3 + ' = ' + X + '<sup>' + expoQ(e) + '</sup>'),
          trap: [{ v: [e1 * e2].filter(function (w) { return !close(w, e); }), say: div ? 'Dividing subtracts the exponents.' : 'Multiplying adds the exponents, it does not multiply them.' }, { v: [(m3 + 1) / (n3 + p3)].filter(function (w) { return !close(w, e); }), say: 'Add fractions with a common denominator, not top + top over bottom + bottom.' }, { v: [div ? e1 + e2 : e1 - e2].filter(function (w) { return !close(w, e); }), say: div ? 'Dividing subtracts.' : 'Multiplying adds.' }] }
      ],
      verify: function () { var t = 2.3, lhsA = form === 'pow' ? Math.pow(Math.pow(t, 1 / n3), m3) : Math.pow(Math.pow(t, m3), 1 / n3), lhsB = Math.pow(t, 1 / p3); return close(div ? lhsA / lhsB : lhsA * lhsB, Math.pow(t, e)); }
    };
  }

  function tidy(h) { return String(h).split(/(<div class="eqln">[\s\S]*?<\/div>)/).map(function (part) { return !part || /^<div class="eqln">/.test(part) || /^\s*$/.test(part) ? part : '<span>' + part + '</span>'; }).join(''); }
  function tidyGen(g) { return function (level, R) { var p = g(level, R); if (p && p.steps) p.steps.forEach(function (s) { if (s.why) s.why = tidy(s.why); }); return p; }; }

  SK[ID] = {
    id: ID, area: 'NS', name: 'Rational exponents', full: 'Meaning of rational exponents',
    manip: manip, gen: tidyGen(gen),
    hook: {
      q: 'What do you think ' + pw(9, 1, 2) + ' is?',
      choices: ['4.5', '3', '81'], ans: 1,
      after: '3. Two half-powers multiply to a whole one: ' + pw(9, 1, 2) + ' · ' + pw(9, 1, 2) + ' = ' + pw(9, 1) + ' = 9, and 3 · 3 = 9. A fractional exponent is a root, not a division. Here is why.'
    },
    notes: [
      { text: 'When you multiply powers of the same base, add the exponents. So ' + pw(9, 1, 2) + ' · ' + pw(9, 1, 2) + ' = 9 to the power ' + frac(1, 2) + ' + ' + frac(1, 2) + '.',
        blank: { type: 'type', text: '9^(1/2) · 9^(1/2) = 9^{{0}}', ans: [1], no: frac(1, 2) + ' + ' + frac(1, 2) + ' = 1.' },
        keep: pw(9, 1, 2) + ' · ' + pw(9, 1, 2) + ' = 9<sup>{{0}}</sup> = 9' },
      { text: 'So ' + pw(9, 1, 2) + ' is a number that times itself makes 9.',
        blank: { type: 'type', text: '9^(1/2) = {{0}}', ans: [3], no: '3 × 3 = 9.' },
        keep: pw(9, 1, 2) + ' = ' + rad(9) + ' = {{0}}: the exponent ' + frac(1, 2) + ' means square root.' },
      { text: 'On this ladder for 8, each rung is a third of a power: 3 rungs make 8. Climb to the rung ' + pw(8, 2, 3) + '.',
        manip: { b: 8, n: 3, top: 5 },
        blank: { type: 'manip', check: function (s) { return s.m === 2; }, ans: 'rung 2', fill: function (m) { m.set({ m: 2 }); }, no: 'Press ▲ twice (or use the up arrow key) to stand on ' + pw(8, 2, 3) + '.' },
        keep: 'Each rung multiplies by ' + rad(8, 3) + ' = 2, so ' + pw(8, 1, 3) + ' = 2.' },
      { text: 'Two rungs of × 2:',
        blank: { type: 'type', text: '8^(2/3) = (∛8)² = 2² = {{0}}', ans: [4], no: 'The cube root of 8 is 2, and 2 squared is 4.' },
        keep: '<div class="eqbox">' + X + '<sup>' + EFV(v('m'), v('n')) + '</sup> = (' + rad(X, v('n')) + ')<sup>' + v('m') + '</sup></div> e.g. ' + pw(8, 2, 3) + ' = {{0}}' },
      { text: 'You can also do the power first: 8<sup>2</sup> = 64, then take the cube root. What is ' + rad(64, 3) + '?',
        manip: { b: 8, n: 3, top: 5, m: 2 },
        blank: { type: 'choose', choices: ['4: the same answer, either order', '16', '21' + frac(1, 3)], ans: 0, no: '4 × 4 × 4 = 64, so ' + rad(64, 3) + ' = 4.' },
        keep: 'Either order: (' + rad(X, v('n')) + ')<sup>' + v('m') + '</sup> = ' + rad(X + '<sup>' + v('m') + '</sup>', v('n')) + '. Root first keeps numbers small.' },
      { text: 'Spot the mistake. Max wrote ' + pw(9, 1, 2) + ' = 4.5.',
        blank: { type: 'choose', choices: ['He divided 9 by 2; the exponent ' + frac(1, 2) + ' means a square root, 3', 'No mistake', 'It should be 18'], ans: 0, no: '4.5 × 4.5 = 20.25, not 9. The number whose square is 9 is 3.' },
        keep: 'Trap: a fractional exponent does not divide the base. ' + pw(9, 1, 2) + ' ≠ 9 ÷ 2.' },
      { text: 'Which is ' + rad(X) + ' written with an exponent?',
        blank: { type: 'choose', choices: [pw(X, 1, 2), X + '<sup>2</sup>', X + ' ÷ 2'], ans: 0, no: 'Square root = power one half.' },
        keep: rad(X) + ' = ' + pw(X, 1, 2) + ', ' + rad(X, 3) + ' = ' + pw(X, 1, 3) + ', ' + rad(X + '<sup>' + v('m') + '</sup>', v('n')) + ' = ' + X + '<sup>' + EFV(v('m'), v('n')) + '</sup>.' },
      { text: rad(3) + ' is irrational (3 is not a perfect square). Is 2 + ' + rad(3) + ' rational or irrational?',
        blank: { type: 'choose', choices: ['Irrational', 'Rational'], ans: 0, no: 'If 2 + √3 were a fraction, then √3 = that fraction − 2 would be a fraction too. It is not.' },
        keep: 'Rational + irrational = <b>irrational</b> (and rational, not 0, × irrational = irrational).' },
      { text: 'True or false: ' + rad(4) + ' + ' + frac(1, 2) + ' is irrational because it has a square root.',
        blank: { type: 'choose', choices: ['True', 'False: ' + rad(4) + ' = 2, so it is 2.5, a rational number'], ans: 1, no: rad(4) + ' = 2 is a whole number. A root is irrational only when it does not come out exactly.' },
        keep: 'Trap: check whether a root comes out exactly. ' + rad(4) + ' + ' + frac(1, 2) + ' = 2.5 is rational.' }
    ],
    example: {
      q: 'Write ' + pw(16, 3, 4) + ' as a whole number.',
      fig: { manip: { b: 16, n: 4, top: 5 } },
      steps: [
        { type: 'mc', q: 'What does ' + pw(16, 3, 4) + ' mean?', choices: ['The fourth root of 16, cubed', '16 × ' + frac(3, 4), '16 ÷ 4 × 3'], ans: 0 },
        { type: 'num', q: rad(16, 4) + ' = ?', ans: [2] },
        { type: 'num', q: '2<sup>3</sup> = ?', ans: [8] },
        { type: 'mc', q: 'Power first: 16<sup>3</sup> = 4096, and ' + rad(4096, 4) + ' = 8. Same answer?', choices: ['Yes: either order gives 8', 'No'], ans: 0 },
        { type: 'num', q: 'Exponent rule: ' + pw(16, 1, 4) + ' · ' + pw(16, 1, 4) + ' · ' + pw(16, 1, 4) + ' · ' + pw(16, 1, 4) + ' = 16 to the power ?', ans: [1] }
      ],
      whys: [
        eq(pw(16, 3, 4) + ' = (' + rad(16, 4) + ')<sup>3</sup>') + 'Bottom number: the root. Top number: the power.',
        eq(rad(16, 4) + ' = 2') + 'because 2<sup>4</sup> = 16.',
        eq(pw(16, 3, 4) + ' = 8') + 'Not 16 × ' + frac(3, 4) + ' = 12.',
        'Either order works; root first keeps the numbers small.',
        frac(1, 4) + ' + ' + frac(1, 4) + ' + ' + frac(1, 4) + ' + ' + frac(1, 4) + ' = 1: four rungs of ' + pw(16, 1, 4) + ' make 16, so ' + pw(16, 1, 4) + ' = ' + rad(16, 4) + ' = 2.'
      ].map(tidy)
    },
    summaryTitle: 'Rational exponents'
  };
})();