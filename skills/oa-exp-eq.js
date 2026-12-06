/* Skill: Exponential equations with the same base (oa-exp-eq). Algebra 1 extension (past the MAP map).
   Built for the Sandy Flats skill engine (warmup-engine.js) with the shared helper skills/x-plot.js: fill-in notes
   with a powers manipulative (choose a base 2, 3, 5 or 10 and an exponent from −3 to 6; a ladder of powers shows the
   value, and that each step up multiplies by the base), guided practice in decide / do steps, then On your own.
   level 1: b^(x + c) = N: write N as a power of b, set the exponents equal. level 2: two different powers of the same
   base, 4^x = 8^(x − 1). level 3 (stretch): negative and fractional exponents, 1/9 = 3^x and 27^x = 9.
   Every answer is computed, then checked a second, independent way (both sides evaluated with Math.pow). */
(function () {
  'use strict';
  var ID = 'oa-exp-eq', SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; }, XP = window.SFA_XPLOT;
  if (!XP) return;
  var N = XP.N, num = XP.num, fr = XP.fr, others = XP.others, mc = XP.mc, close = XP.close;
  var v = function (s) { return '<i class="mv">' + s + '</i>'; }, X = v('x');
  function eq(h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; }
  function pw(b, e) { return b + '<sup>' + e + '</sup>'; }
  // x + c (or x − c, or x) as text
  function lin(k, c) { var kx = k === 1 ? X : k === -1 ? '−' + X : k + X; return c === 0 ? kx : kx + (c < 0 ? ' − ' + (-c) : ' + ' + c); }
  function val(b, e) { return e >= 0 ? N(Math.pow(b, e)) : fr(1, Math.pow(b, -e)); }
  var CSS = '.ee-lad{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;background:#fff;border-radius:10px;padding:10px;color:#1B1A22}' +
    '.ee-st{min-width:56px;text-align:center;border:1.5px solid #D8D0BA;border-radius:8px;padding:4px 6px;font:600 15px "STIX Two Text","Times New Roman",serif}' +
    '.ee-st small{display:block;font:600 12px system-ui,sans-serif;color:#5A5468}.ee-st.on{background:#1B1A22;color:#fff;border-color:#1B1A22}.ee-st.on small{color:#ddd}';
  function css() { if (typeof document === 'undefined' || document.getElementById('sk-ee')) return; var s = document.createElement('style'); s.id = 'sk-ee'; s.textContent = CSS; document.head.appendChild(s); }
  if (typeof document !== 'undefined') { if (document.head) css(); else document.addEventListener('DOMContentLoaded', css); }

  /* ---------------- the manipulative ----------------
     cfg: { b, n } — the base and the exponent. still: hidden. */
  function draw(st) {
    var b = st.b, n = st.n, cells = [];
    for (var e = -3; e <= 6; e++) cells.push('<div class="ee-st' + (e === n ? ' on' : '') + '">' + pw(b, e) + '<small>' + (e < 0 ? '1/' + Math.pow(b, -e) : Math.pow(b, e)) + '</small></div>');
    return { svg: '<div class="ee-lad" role="img" aria-label="Powers of ' + b + ' from exponent −3 to 6">' + cells.join('') + '</div>',
      read: '<b>' + pw(b, n) + ' = ' + val(b, n) + '</b>. ' + (n > 0 ? n + ' factors of ' + b + '.' : n === 0 ? 'Any base to the power 0 is 1.' : 'A negative exponent means 1 over: ' + pw(b, n) + ' = ' + fr(1, pw(b, -n)) + '.') + ' Each step right multiplies by ' + b + '. Every value appears once, so if ' + pw(b, v('a')) + ' = ' + pw(b, v('c')) + ', then ' + v('a') + ' = ' + v('c') + '.' };
  }
  function manip(cfg) {
    cfg = cfg || {}; css();
    var st = { b: cfg.b || 2, n: cfg.n == null ? 3 : cfg.n };
    return XP.live(cfg, st, [{ key: 'b', label: 'base', opts: [[2, '2'], [3, '3'], [5, '5'], [10, '10']] }, { key: 'n', label: 'exponent', lo: -3, hi: 6 }], draw);
  }

  /* ---------------- the problems ---------------- */
  function gen(level, R) {
    if (level === 1) {
      var b = R.pick([2, 3, 5]), k = b === 2 ? R.i(3, 7) : b === 3 ? R.i(2, 5) : R.i(2, 4), Nn = Math.pow(b, k), c = R.i(-4, 4), x = k - c;
      var how = mc(R, [['Write ' + Nn + ' as a power of ' + b + ', then set the exponents equal', null], ['Divide ' + Nn + ' by ' + b, Nn + ' ÷ ' + b + ' = ' + (Nn / b) + ', but ' + b + '<sup>' + lin(1, c) + '</sup> is not ' + b + ' × (' + lin(1, c) + ').'], ['Take the square root of both sides', 'A square root won\'t free the exponent. Match the bases instead.']],
        { kind: 'decide', key: 'ee-how', q: 'How do you solve ' + pw(b, lin(1, c)) + ' = ' + Nn + '?', hint: 'Is ' + Nn + ' a power of ' + b + '?', why: 'Same base on both sides → the exponents must be equal.' });
      return {
        q: 'Solve ' + pw(b, lin(1, c)) + ' = ' + Nn + '.',
        steps: [
          how,
          { kind: 'do', type: 'num', lab: Nn + ' = ' + b + '<sup>?</sup>', raw: true, q: Nn + ' = ' + b + ' to what power?', ans: [k], hint: 'Keep multiplying by ' + b + ': ' + b + ', ' + (b * b) + ', ' + (b * b * b) + ', …', why: eq(Nn + ' = ' + pw(b, k)), trap: { v: others(k, [Nn / b, Math.sqrt(Nn)]), say: 'Count the factors of ' + b + ': ' + Nn + ' = ' + Array(k + 1).join(b + ' × ').slice(0, -3) + '.' } },
          { kind: 'do', type: 'num', final: 1, lab: X + ' =', q: 'So ' + lin(1, c) + ' = ' + k + '. ' + X + ' = ?', ownq: 'Solve ' + pw(b, lin(1, c)) + ' = ' + Nn + ': ' + X + ' =', ans: [x], hint: c > 0 ? 'Subtract ' + c + '.' : c < 0 ? 'Add ' + (-c) + '.' : 'It is already ' + X + '.', why: eq(lin(1, c) + ' = ' + k + ', so ' + X + ' = ' + N(x)) + eq('Check: ' + pw(b, N(x + c)) + ' = ' + Nn + ' ✓'),
            trap: { v: others(x, [k + c, k, Nn - c]), say: 'Solve ' + lin(1, c) + ' = ' + k + ' for ' + X + '.' } }
        ],
        verify: function () { return close(Math.pow(b, x + c), Nn) && how.choices[how.ans].indexOf('Write') === 0; }
      };
    }
    if (level === 2) {
      var BS = [[2, [4, 8, 16, 32]], [3, [9, 27, 81]], [5, [25, 125]]], pick = R.pick(BS), base = pick[0], pp, qq, p, q;
      do { pp = R.pick(pick[1]); qq = R.pick(pick[1]); } while (pp === qq);
      p = Math.round(Math.log(pp) / Math.log(base)); q = Math.round(Math.log(qq) / Math.log(base));
      var x2, c2, e2, tries = 0;
      do { x2 = R.i(-3, 6); c2 = R.i(-3, 3); e2 = (p * (x2 + c2)) / q - x2; tries++; } while ((!Number.isInteger(e2) || e2 === 0 || e2 === c2 || Math.abs(e2) > 9) && tries < 500);
      var Lh = pw(pp, lin(1, c2)), Rh = pw(qq, lin(1, e2));
      var common = mc(R, [['Write both as powers of ' + base + ': ' + pp + ' = ' + pw(base, p) + ', ' + qq + ' = ' + pw(base, q), null], ['Set ' + lin(1, c2) + ' = ' + lin(1, e2) + ' straight away', 'The bases are different (' + pp + ' and ' + qq + '), so the exponents needn\'t match yet. Rewrite with a common base first.'], ['Divide both sides by ' + pp, 'Exponents don\'t come down that way. Find a base that both ' + pp + ' and ' + qq + ' are powers of.']],
        { kind: 'decide', key: 'ee-common', q: 'How do you start ' + Lh + ' = ' + Rh + '?', hint: pp + ' and ' + qq + ' are both powers of the same small number.', why: 'Rewrite with base ' + base + ', then the exponents can be set equal.' });
      return {
        q: 'Solve ' + Lh + ' = ' + Rh + '.',
        steps: [
          common,
          { kind: 'do', type: 'num', lab: pp + ' = ' + base + '<sup>?</sup>, ' + qq + ' = ' + base + '<sup>?</sup>', raw: true, q: 'Write ' + pp + ' and ' + qq + ' as powers of ' + base + '.', ans: [p, q], hint: 'Count the factors of ' + base + ' in each.', why: eq(pp + ' = ' + pw(base, p) + ',&nbsp; ' + qq + ' = ' + pw(base, q)), trap: { v: others(p, [pp / base]).concat(others(q, [qq / base])), say: 'How many ' + base + 's multiply to make it? ' + base + ' × ' + base + ' = ' + (base * base) + ', and so on.' } },
          { kind: 'decide', key: 'ee-mult', type: 'mc', q: 'So ' + Lh + ' = (' + pw(base, p) + ')<sup>' + lin(1, c2) + '</sup>. Which exponent equation follows?', choices: [p + '(' + lin(1, c2) + ') = ' + q + '(' + lin(1, e2) + ')', p + ' + ' + lin(1, c2) + ' = ' + q + ' + ' + lin(1, e2), lin(1, c2) + ' = ' + lin(1, e2)], ans: 0, raw: false,
            trap: [{ choice: 1, say: 'A power of a power multiplies the exponents: (' + pw(base, p) + ')<sup>' + v('n') + '</sup> = ' + pw(base, p + v('n')) + '.' }, { choice: 2, say: 'First rewrite each side with base ' + base + ': the ' + p + ' and ' + q + ' multiply the exponents.' }], hint: '(' + pw(v('a'), v('m')) + ')<sup>' + v('n') + '</sup> = ' + v('a') + '<sup>' + v('m') + v('n') + '</sup>.', why: eq(pw(base, p + '(' + lin(1, c2) + ')') + ' = ' + pw(base, q + '(' + lin(1, e2) + ')')) },
          { kind: 'do', type: 'num', final: 1, lab: X + ' =', q: 'Solve ' + p + '(' + lin(1, c2) + ') = ' + q + '(' + lin(1, e2) + ').', ownq: 'Solve ' + Lh + ' = ' + Rh + ': ' + X + ' =', ans: [x2], hint: 'Expand both sides: ' + lin(p, p * c2) + ' = ' + lin(q, q * e2) + '. Then collect the ' + X + ' terms.', why: eq(lin(p, p * c2) + ' = ' + lin(q, q * e2)) + eq(X + ' = ' + N(x2)),
            trap: { v: others(x2, [e2 - c2, c2 - e2, (q * e2 - p * c2)]), say: 'Multiply out both brackets first: ' + lin(p, p * c2) + ' = ' + lin(q, q * e2) + '.' } }
        ],
        verify: function () { return close(Math.log(Math.pow(pp, x2 + c2)), Math.log(Math.pow(qq, x2 + e2))) && Number.isInteger(e2) && e2 !== 0 && e2 !== c2 && tries < 500; }
      };
    }
    // level 3: a negative exponent, then a fractional one
    var b3 = R.pick([2, 3, 5]), k3 = b3 === 2 ? R.i(2, 5) : R.i(2, 3), den = Math.pow(b3, k3), c3 = R.i(-3, 3), x3 = -k3 - c3;
    var PAIRS = [[4, 8, 2, 2, 3], [8, 4, 2, 3, 2], [27, 9, 3, 3, 2], [9, 27, 3, 2, 3], [8, 16, 2, 3, 4], [16, 8, 2, 4, 3], [4, 32, 2, 2, 5], [32, 4, 2, 5, 2], [125, 25, 5, 3, 2], [25, 125, 5, 2, 3], [16, 32, 2, 4, 5]];
    var pr = R.pick(PAIRS), A3 = pr[0], B3 = pr[1], pa = pr[3], pb = pr[4], x4 = pb / pa;
    return {
      q: 'Part 1: solve ' + fr(1, den) + ' = ' + pw(b3, lin(1, c3)) + '.<br>Part 2: solve ' + pw(A3, X) + ' = ' + B3 + '.',
      steps: [
        { kind: 'decide', key: 'ee-neg', type: 'mc', q: 'How do you write ' + fr(1, den) + ' as a power of ' + b3 + '?', choices: [pw(b3, '−' + k3), pw(b3, k3), pw('−' + b3, k3)], ans: 0, raw: false,
          trap: [{ choice: 1, say: pw(b3, k3) + ' = ' + den + ', not 1 over it. One over a power has a negative exponent.' }, { choice: 2, say: 'A negative base gives a negative or positive whole number, never a fraction. Put the minus in the exponent.' }], hint: pw(v('b'), '−' + v('n')) + ' = ' + fr(1, pw(v('b'), v('n'))) + '.', why: fr(1, den) + ' = ' + fr(1, pw(b3, k3)) + ' = ' + pw(b3, '−' + k3) + '.' },
        { kind: 'do', type: 'num', final: 1, lab: X + ' =', q: 'So ' + lin(1, c3) + ' = −' + k3 + '. ' + X + ' = ?', ownq: 'Part 1: ' + X + ' =', ans: [x3], hint: 'Solve ' + lin(1, c3) + ' = −' + k3 + '.', why: eq(lin(1, c3) + ' = −' + k3 + ', so ' + X + ' = ' + N(x3)), trap: { v: others(x3, [k3 - c3, -k3 + c3, k3]), say: 'The exponent is −' + k3 + ' (negative). Then solve for ' + X + '.' } },
        { kind: 'do', type: 'num', lab: A3 + ' = ' + pr[2] + '<sup>?</sup>, ' + B3 + ' = ' + pr[2] + '<sup>?</sup>', raw: true, q: 'Part 2: write ' + A3 + ' and ' + B3 + ' as powers of ' + pr[2] + '.', ans: [pa, pb], hint: 'Count the factors of ' + pr[2] + '.', why: eq(A3 + ' = ' + pw(pr[2], pa) + ',&nbsp; ' + B3 + ' = ' + pw(pr[2], pb)), trap: { v: others(pa, [A3 / pr[2]]).concat(others(pb, [B3 / pr[2]])), say: 'How many factors of ' + pr[2] + ' make each number?' } },
        { kind: 'do', type: 'num', final: 1, frac: true, lab: X + ' =', q: pw(pr[2], pa + X) + ' = ' + pw(pr[2], pb) + ', so ' + pa + X + ' = ' + pb + '. ' + X + ' = ? (a fraction is fine)', ownq: 'Part 2: ' + X + ' = (a fraction is fine)', ans: [x4], hint: 'Divide ' + pb + ' by ' + pa + '.', why: eq(X + ' = ' + fr(pb, pa)) + eq('Check: ' + pw(A3, fr(pb, pa)) + ' = (' + pw(pr[2], pa) + ')<sup>' + pb + '/' + pa + '</sup> = ' + pw(pr[2], pb) + ' = ' + B3 + ' ✓'),
          trap: { v: others(x4, [pa / pb, B3 / A3, pb - pa]), say: pa + X + ' = ' + pb + ', so ' + X + ' = ' + pb + ' ÷ ' + pa + '.' } }
      ],
      verify: function () { return close(Math.pow(b3, x3 + c3), 1 / den) && close(Math.pow(A3, x4), B3); }
    };
  }

  SK[ID] = {
    id: ID, area: 'OA', name: 'Exponential equations with the same base', full: 'Exponential equations with the same base',
    manip: manip, gen: function (level, R) { var p = gen(level, R); p.steps.forEach(function (s) { if (s.why) s.why = '<div>' + s.why + '</div>'; }); return p; },
    hook: {
      q: 'A rumour doubles the number of people who know it every hour: 1, 2, 4, 8, … After how many hours do 64 people know?',
      choices: ['6 hours: 2⁶ = 64', '32 hours', '8 hours'], ans: 0,
      after: 'You solved 2<sup>' + X + '</sup> = 64 by writing 64 as 2<sup>6</sup>. That is the whole idea: make the bases match, then match the exponents.'
    },
    notes: [
      { text: 'Set the base to 2 and the exponent to 5.',
        manip: { b: 2, n: 3 }, blank: { type: 'manip', check: function (s) { return s.b === 2 && s.n === 5; }, ans: 'base 2, exponent 5', fill: function (m) { m.set({ b: 2, n: 5 }); }, no: 'Choose base 2, then make the exponent 5.' },
        keep: '2<sup>5</sup> = 32. Each value on the ladder appears once, so 2<sup>' + X + '</sup> = 32 means ' + X + ' = 5.' },
      { text: 'Solve 3<sup>' + X + ' + 1</sup> = 81. First 81 = 3 to what power?',
        blank: { type: 'type', text: '81 = 3^{{0}}, so x = {{1}}', ans: [4, 3], no: '3 × 3 × 3 × 3 = 81.' },
        keep: '<div class="eqbox">' + pw(v('b'), v('m')) + ' = ' + pw(v('b'), v('n')) + ' → ' + v('m') + ' = ' + v('n') + '</div> 3<sup>' + X + ' + 1</sup> = 3<sup>4</sup>, so ' + X + ' = 3.' },
      { text: 'For 4<sup>' + X + '</sup> = 8, the bases differ. Write both as powers of 2.',
        blank: { type: 'type', text: '4 = 2^{{0}}, 8 = 2^{{1}}', ans: [2, 3], no: '2 × 2 = 4; 2 × 2 × 2 = 8.' },
        keep: 'Different bases: rewrite both with a common base first (4 and 8 → base 2).' },
      { text: '(2<sup>2</sup>)<sup>' + X + '</sup> = 2<sup>3</sup>. What is (2<sup>2</sup>)<sup>' + X + '</sup>?',
        blank: { type: 'choose', choices: ['2^(2x): multiply the exponents', '2^(2 + x)', '4x'], ans: 0, no: 'A power of a power multiplies exponents.' },
        keep: 'Power of a power: (2<sup>2</sup>)<sup>' + X + '</sup> = 2<sup>2' + X + '</sup>. So 2' + X + ' = 3 and ' + X + ' = ' + fr(3, 2) + '.' },
      { text: 'Use the ladder: base 3, exponent −2. What is 3<sup>−2</sup>?',
        blank: { type: 'choose', choices: ['1/9', '−9', '−6'], ans: 0, no: 'A negative exponent means one over the power.' },
        keep: 'Negative exponent: 3<sup>−2</sup> = ' + fr(1, 9) + '. So ' + fr(1, 9) + ' = 3<sup>' + X + '</sup> gives ' + X + ' = −2.' },
      { text: 'Trap: Leo solves 2<sup>' + X + '</sup> = 16 as ' + X + ' = 8, because 2 × 8 = 16. Right?',
        blank: { type: 'choose', choices: ['No: 2^x is repeated multiplication; 2⁴ = 16, so x = 4', 'Yes', 'x = 14'], ans: 0, no: '2⁸ = 256, not 16.' },
        keep: 'Trap: ' + pw(2, X) + ' is not 2 × ' + X + '. Count the factors: 2 × 2 × 2 × 2 = 16, so ' + X + ' = 4.' }
    ],
    example: {
      q: 'Solve 9<sup>' + X + '</sup> = 27<sup>' + X + ' − 1</sup>.',
      steps: [
        { type: 'mc', q: 'With base 3, the equation becomes…', choices: ['3<sup>2' + X + '</sup> = 3<sup>3(' + X + ' − 1)</sup>', '3<sup>' + X + ' + 2</sup> = 3<sup>' + X + ' + 2</sup>', '9' + X + ' = 27' + X + ' − 27'], ans: 0 },
        { type: 'num', q: X + ' = ?', ans: [3] }
      ],
      whys: ['9 = 3<sup>2</sup> and 27 = 3<sup>3</sup>; a power of a power multiplies the exponents.', eq('2' + X + ' = 3' + X + ' − 3, so ' + X + ' = 3. Check: 9<sup>3</sup> = 729 = 27<sup>2</sup> ✓')]
    },
    summaryTitle: 'Exponential equations with the same base'
  };
})();
