/* Skill: Operations with radicals (ns-radical-ops). Algebra 1 extension (past the MAP map).
   Built for the Sandy Flats skill engine (warmup-engine.js) with the shared helper skills/x-plot.js: fill-in notes
   with a radical manipulative (multiply √a · √b, or divide a ÷ √b; the work shows the product under one root and its
   simplest form, or the denominator made rational, live), guided practice in decide / do steps, then On your own.
   level 1: √a · √b, then simplify. level 2: c√a · d√b (outside numbers together, inside numbers together).
   level 3 (stretch): rationalize a ÷ √b, then divide one root by another.
   (Adding like radicals is in ns-radicals.) Every answer is computed, then checked a second, independent way
   (the decimal values of both sides with Math.sqrt, and the number left under the root has no square factor). */
(function () {
  'use strict';
  var ID = 'ns-radical-ops', SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; }, XP = window.SFA_XPLOT;
  if (!XP) return;
  var N = XP.N, num = XP.num, fr = XP.fr, others = XP.others, mc = XP.mc, close = XP.close;
  var v = function (s) { return '<i class="mv">' + s + '</i>'; };
  function eq(h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; }
  function rad(inner) { return '<span class="rx-r">√<span class="rx-o">' + inner + '</span></span>'; }
  function simp(n) { var r = 1; for (var k = 2; k * k <= n; k++) while (n % (k * k) === 0) { n /= k * k; r *= k; } return { out: r, inn: n }; }   // √n = out·√inn
  function sqFree(n) { return simp(n).out === 1; }
  // c√n as text (c may be a fraction; n = 1 means no root)
  function cr(c, n) { if (n === 1) return num(c); return (close(c, 1) ? '' : num(c)) + rad(n); }
  var CSS = '.rx-r{white-space:nowrap}.rx-o{border-top:1.5px solid currentColor;padding:0 .12em 0 .05em;margin-left:.02em}' +
    '.rx-big{text-align:center;font:600 24px "STIX Two Text","Cambria Math","Times New Roman",serif;line-height:2.4;padding:10px 4px;background:#fff;border-radius:10px;color:#1B1A22}' +
    '.rx-big .frac{font-size:.95em}.rx-k{color:#B5400B}.rx-g{color:#0F766E}';
  function css() { if (typeof document === 'undefined' || document.getElementById('sk-rx')) return; var s = document.createElement('style'); s.id = 'sk-rx'; s.textContent = CSS; document.head.appendChild(s); }
  if (typeof document !== 'undefined') { if (document.head) css(); else document.addEventListener('DOMContentLoaded', css); }

  /* ---------------- the manipulative ----------------
     cfg: { op: 'mul' | 'div', a, b } — √a · √b, or a ÷ √b. still: hidden. */
  function draw(st) {
    var a = st.a, b = st.b, K = function (h) { return '<span class="rx-k">' + h + '</span>'; }, G = function (h) { return '<span class="rx-g">' + h + '</span>'; };
    if (st.op === 'mul') {
      var n = a * b, s = simp(n);
      return { svg: '<div class="rx-big" role="img" aria-label="root ' + a + ' times root ' + b + '">' + rad(a) + ' · ' + rad(b) + ' = ' + rad(a + ' × ' + b) + ' = ' + rad(n) + (s.out > 1 ? ' = ' + G(cr(s.out, s.inn)) : '') + '</div>',
        read: 'Multiply under one root: ' + rad(a) + ' · ' + rad(b) + ' = ' + rad(n) + '. ' + (s.out > 1 ? K(N(s.out * s.out)) + ' is the biggest square factor of ' + n + ', so ' + rad(n) + ' = ' + rad(s.out * s.out) + ' · ' + rad(s.inn) + ' = ' + G(cr(s.out, s.inn)) + '.' : n + ' has no square factor, so ' + rad(n) + ' is already simplest.') };
    }
    var sb = simp(b), c = a / b;
    return { svg: '<div class="rx-big" role="img" aria-label="' + a + ' divided by root ' + b + '">' + fr(a, rad(b)) + ' = ' + fr(a + ' · ' + K(rad(b)), rad(b) + ' · ' + K(rad(b))) + ' = ' + fr(a + rad(b), b) + ' = ' + G(cr(c * sb.out, sb.inn)) + '</div>',
      read: 'Multiply top and bottom by ' + K(rad(b)) + ' (that is multiplying by 1). On the bottom, ' + rad(b) + ' · ' + rad(b) + ' = ' + b + ': no root left in the denominator.' };
  }
  function manip(cfg) {
    cfg = cfg || {}; css();
    var st = { op: cfg.op || 'mul', a: cfg.a == null ? 2 : cfg.a, b: cfg.b == null ? 3 : cfg.b };
    return XP.live(cfg, st, [{ key: 'op', opts: [['mul', '√a · √b'], ['div', 'a ÷ √b']] }, { key: 'a', label: 'a =', lo: 1, hi: 12 }, { key: 'b', label: 'b =', lo: 2, hi: 12 }], draw);
  }

  // a, b (both 2 or more, neither the whole product) with a·b = s·m, s a perfect square and m square-free
  function pair(R, sqs) {
    for (;;) {
      var s = R.pick(sqs), m = R.pick([2, 3, 5, 6, 7]), n = s * m, ds = [];
      for (var d = 2; d * d <= n; d++) if (n % d === 0 && d !== s && n / d !== s) ds.push(d);
      if (!ds.length) continue;
      var a = R.pick(ds), b = n / a;
      if (R.f() < 0.5) { var t = a; a = b; b = t; }
      if (a <= 30 && b <= 30) return { a: a, b: b, n: n, out: Math.sqrt(s), inn: m };
    }
  }

  /* ---------------- the problems ---------------- */
  function gen(level, R) {
    if (level === 1) {
      var p = pair(R, [4, 9, 16, 25]), a = p.a, b = p.b, n = p.n;
      var rule = mc(R, [[rad(a) + ' · ' + rad(b) + ' = ' + rad(a + ' × ' + b), null], [rad(a) + ' · ' + rad(b) + ' = ' + rad(a + ' + ' + b), 'Multiplying roots multiplies the numbers under them; it doesn\'t add them.'], [rad(a) + ' · ' + rad(b) + ' = ' + a + ' × ' + b, 'The root doesn\'t disappear: ' + rad(a) + ' · ' + rad(b) + ' is the root of ' + a + ' × ' + b + '.']],
        { kind: 'decide', key: 'ro-rule', q: 'How do you multiply two square roots?', hint: rad(4) + ' · ' + rad(9) + ' = 2 × 3 = 6, and ' + rad(36) + ' = 6 too.', why: rad(v('a')) + ' · ' + rad(v('b')) + ' = ' + rad(v('a') + v('b')) + '.' });
      return {
        q: 'Multiply and simplify: ' + rad(a) + ' · ' + rad(b) + '. Write it as ' + v('a') + rad(v('b')) + '.',
        steps: [
          rule,
          { kind: 'do', type: 'num', lab: rad(a) + ' · ' + rad(b) + ' = √', raw: true, q: 'Write it as one root: ' + rad(a) + ' · ' + rad(b) + ' = √?', ans: [n], hint: 'Multiply ' + a + ' × ' + b + '.', why: eq(rad(a) + ' · ' + rad(b) + ' = ' + rad(n)),
            trap: { v: others(n, [a + b]), say: 'Multiply the numbers under the roots: ' + a + ' × ' + b + '.' } },
          { kind: 'do', type: 'num', final: 1, lab: 'In front, under the root =', q: 'Simplify ' + rad(n) + ': the biggest square factor of ' + n + ' is ' + (p.out * p.out) + '.', ownq: 'Write ' + rad(a) + ' · ' + rad(b) + ' as ' + v('a') + rad(v('b')) + ': the number in front, then the number under the root.', raw: true, ans: [p.out, p.inn],
            hint: rad(n) + ' = ' + rad(p.out * p.out) + ' · ' + rad(p.inn) + '. Take the root of the square.', why: eq(rad(n) + ' = ' + rad(p.out * p.out) + ' · ' + rad(p.inn) + ' = ' + cr(p.out, p.inn)),
            trap: [{ v: others(p.out, [p.out * p.out]), say: 'Take the square root of ' + (p.out * p.out) + ': it is ' + p.out + '.' }, { v: others(p.inn, [n]), say: 'Only ' + p.inn + ' stays under the root once ' + (p.out * p.out) + ' comes out.' }] }
        ],
        verify: function () { return close(Math.sqrt(a) * Math.sqrt(b), p.out * Math.sqrt(p.inn)) && sqFree(p.inn) && p.inn > 1 && rule.choices[rule.ans].indexOf(' × ') > 0; }
      };
    }
    if (level === 2) {
      var q = pair(R, [4, 9, 16]), c = R.i(2, 5), d = R.i(2, 6), cd = c * d, front = cd * q.out;
      var how = mc(R, [['Multiply the outside numbers together and the inside numbers together', null], ['Multiply each outside number by the number under its root', c + rad(q.a) + ' means ' + c + ' × ' + rad(q.a) + ': the ' + c + ' stays outside the root.'], ['Add the outside numbers and multiply the inside numbers', 'It is all multiplication: (' + c + ' × ' + d + ') and (' + rad(q.a) + ' × ' + rad(q.b) + ').']],
        { kind: 'decide', key: 'ro-how', q: 'How do you multiply ' + c + rad(q.a) + ' · ' + d + rad(q.b) + '?', hint: 'You can multiply in any order: (' + c + ' × ' + d + ') · (' + rad(q.a) + ' · ' + rad(q.b) + ').', why: 'Outside with outside, inside with inside.' });
      return {
        q: 'Multiply and simplify: ' + c + rad(q.a) + ' · ' + d + rad(q.b) + '. Write it as ' + v('a') + rad(v('b')) + '.',
        steps: [
          how,
          { kind: 'do', type: 'num', lab: 'Outside, inside =', q: 'Outside: ' + c + ' × ' + d + ' = ?  Inside: ' + q.a + ' × ' + q.b + ' = ?', ans: [cd, q.n], hint: 'Two products: ' + c + ' × ' + d + ' and ' + q.a + ' × ' + q.b + '.', why: eq(c + rad(q.a) + ' · ' + d + rad(q.b) + ' = ' + cd + rad(q.n)),
            trap: { v: others(cd, [c + d, c * q.a, d * q.b]).concat(others(q.n, [q.a + q.b])), say: 'Multiply outside by outside (' + c + ' × ' + d + ') and inside by inside (' + q.a + ' × ' + q.b + ').' } },
          { kind: 'decide', key: 'ro-simp', type: 'mc', q: 'Is ' + cd + rad(q.n) + ' finished?', choices: ['No: ' + q.n + ' has a square factor, ' + (q.out * q.out), 'Yes: there is one root left', 'No: you must add ' + cd + ' and ' + q.n], ans: 0,
            trap: [{ choice: 1, say: 'Check the number under the root for a square factor: ' + q.n + ' = ' + (q.out * q.out) + ' × ' + q.inn + '.' }, { choice: 2, say: cd + rad(q.n) + ' means ' + cd + ' × ' + rad(q.n) + ': nothing to add.' }], hint: 'Does a square number (4, 9, 16, 25, …) divide ' + q.n + '?', why: q.n + ' = ' + (q.out * q.out) + ' × ' + q.inn + ', so ' + rad(q.n) + ' = ' + cr(q.out, q.inn) + '.' },
          { kind: 'do', type: 'num', final: 1, lab: 'In front, under the root =', raw: true, q: cd + rad(q.n) + ' = ' + cd + ' · ' + cr(q.out, q.inn) + ' = ?', ownq: 'Write ' + c + rad(q.a) + ' · ' + d + rad(q.b) + ' as ' + v('a') + rad(v('b')) + ': the number in front, then the number under the root.', ans: [front, q.inn],
            hint: 'Multiply ' + cd + ' by the ' + q.out + ' that came out of the root.', why: eq(cd + rad(q.n) + ' = ' + cd + ' · ' + q.out + rad(q.inn) + ' = ' + cr(front, q.inn)),
            trap: [{ v: others(front, [cd, cd + q.out, q.out]), say: 'The ' + q.out + ' that comes out of ' + rad(q.n) + ' multiplies the ' + cd + ' already in front: ' + cd + ' × ' + q.out + '.' }, { v: others(q.inn, [q.n]), say: 'Simplify: only ' + q.inn + ' stays under the root.' }] }
        ],
        verify: function () { return close(c * Math.sqrt(q.a) * d * Math.sqrt(q.b), front * Math.sqrt(q.inn)) && sqFree(q.inn) && q.inn > 1; }
      };
    }
    // level 3: rationalize a ÷ √b, then √p ÷ √q
    var b3 = R.pick([2, 3, 5, 6, 7, 10]), a3; do { a3 = R.i(1, 12); } while (a3 === b3);
    var co = a3 / b3, t = R.pick([4, 9, 16, 25]), q3 = R.pick([2, 3, 5, 6]), p3 = t * q3, rt = Math.sqrt(t);
    var how3 = mc(R, [['Multiply the top and the bottom by ' + rad(b3), null], ['Multiply the top and the bottom by ' + b3, 'Then the bottom is ' + b3 + rad(b3) + ': still a root. Use ' + rad(b3) + ', because ' + rad(b3) + ' · ' + rad(b3) + ' = ' + b3 + '.'], ['Square the top and the bottom', 'That changes the value: ' + fr(a3 * a3, b3) + ' is not equal to ' + fr(a3, rad(b3)) + '.']],
      { kind: 'decide', key: 'ro-rat', q: 'To get the root out of the denominator of ' + fr(a3, rad(b3)) + '…', hint: 'What times ' + rad(b3) + ' gives a whole number?', why: 'Multiplying by ' + fr(rad(b3), rad(b3)) + ' is multiplying by 1, and ' + rad(b3) + ' · ' + rad(b3) + ' = ' + b3 + '.' });
    return {
      q: 'Part 1: write ' + fr(a3, rad(b3)) + ' with no root in the denominator.<br>Part 2: divide ' + rad(p3) + ' ÷ ' + rad(q3) + '.',
      steps: [
        how3,
        { kind: 'do', type: 'num', lab: rad(b3) + ' · ' + rad(b3) + ' =', raw: true, q: 'What is the new denominator, ' + rad(b3) + ' · ' + rad(b3) + '?', ans: [b3], hint: 'A square root times itself gives the number under it.', why: eq(fr(a3, rad(b3)) + ' · ' + fr(rad(b3), rad(b3)) + ' = ' + fr(a3 + rad(b3), b3)),
          trap: { v: others(b3, [b3 * b3, 2 * b3]), say: rad(b3) + ' · ' + rad(b3) + ' = ' + rad(b3 * b3) + ' = ' + b3 + '.' } },
        { kind: 'do', type: 'num', final: 1, frac: true, lab: 'In front, under the root =', raw: true, q: fr(a3 + rad(b3), b3) + ' = ?' + rad('?') + '  (simplify the number in front; it can be a fraction)', ownq: 'Write ' + fr(a3, rad(b3)) + ' with no root in the denominator, as (number)' + rad('number') + '. The number in front can be a fraction.', ans: [co, b3],
          hint: fr(a3 + rad(b3), b3) + ' = ' + fr(a3, b3) + ' · ' + rad(b3) + '. Simplify ' + fr(a3, b3) + '.', why: eq(fr(a3 + rad(b3), b3) + ' = ' + cr(co, b3)),
          trap: [{ v: others(co, [a3, a3 * b3, b3 / a3]), say: 'The number in front is ' + a3 + ' ÷ ' + b3 + ', simplified.' }, { v: others(b3, [1, b3 * b3]), say: rad(b3) + ' stays on top: the number under the root is ' + b3 + '.' }] },
        { kind: 'do', type: 'num', final: 1, lab: rad(p3) + ' ÷ ' + rad(q3) + ' =', raw: true, q: 'Part 2: ' + rad(p3) + ' ÷ ' + rad(q3) + ' = ' + rad(p3 + ' ÷ ' + q3) + ' = ?', ans: [rt], hint: 'Divide under one root: ' + p3 + ' ÷ ' + q3 + ' = ' + t + '. Then take the root.', why: eq(rad(p3) + ' ÷ ' + rad(q3) + ' = ' + rad(t) + ' = ' + rt),
          trap: { v: others(rt, [t, p3 - q3, Math.sqrt(p3 - q3)]), say: 'Divide the numbers under the roots (' + p3 + ' ÷ ' + q3 + ' = ' + t + '), then take the square root.' } }
      ],
      verify: function () { return close(a3 / Math.sqrt(b3), co * Math.sqrt(b3)) && close(Math.sqrt(p3) / Math.sqrt(q3), rt) && sqFree(b3); }
    };
  }

  SK[ID] = {
    id: ID, area: 'NS', name: 'Operations with radicals', full: 'Operations with radicals: multiply, divide and rationalize',
    manip: manip, gen: function (level, R) { var p = gen(level, R); p.steps.forEach(function (s) { if (s.why) s.why = '<div>' + s.why + '</div>'; }); return p; },
    hook: {
      q: rad(4) + ' × ' + rad(9) + ' = 2 × 3 = 6. What is ' + rad(36) + '?',
      choices: ['6: the same', '18', '13'], ans: 0,
      after: 'Both are 6. Multiplying square roots is the same as taking the root of the product: ' + rad(4) + ' · ' + rad(9) + ' = ' + rad(36) + '.'
    },
    notes: [
      { text: 'Set the manipulative to ' + rad(2) + ' · ' + rad(8) + '.',
        manip: { op: 'mul', a: 2, b: 3 }, blank: { type: 'manip', check: function (s) { return s.op === 'mul' && ((s.a === 2 && s.b === 8) || (s.a === 8 && s.b === 2)); }, ans: 'a = 2, b = 8', fill: function (m) { m.set({ op: 'mul', a: 2, b: 8 }); }, no: 'Choose √a · √b, then set a to 2 and b to 8.' },
        keep: rad(2) + ' · ' + rad(8) + ' = ' + rad(16) + ' = 4. Two irrational roots can multiply to a whole number.' },
      { text: 'Multiply under one root, then simplify.',
        blank: { type: 'type', text: '√3 · √12 = √{{0}} = {{1}}', ans: [36, 6], no: '3 × 12 = 36, and 6 × 6 = 36.' },
        keep: '<div class="eqbox">' + rad(v('a')) + ' · ' + rad(v('b')) + ' = ' + rad(v('a') + v('b')) + '</div> ' + rad(3) + ' · ' + rad(12) + ' = ' + rad('{{0}}') + ' = {{1}}.' },
      { text: 'Does it work for adding? Is ' + rad(9) + ' + ' + rad(16) + ' the same as ' + rad(25) + '?',
        blank: { type: 'choose', choices: ['No: 3 + 4 = 7, but ' + rad(25) + ' = 5', 'Yes: 9 + 16 = 25', 'Only sometimes'], ans: 0, no: 'Work out both: 3 + 4 and ' + rad(25) + '.' },
        keep: 'Trap: roots multiply and divide under one root, but they do <b>not</b> add that way.' },
      { text: 'With numbers in front: outside × outside, inside × inside.',
        blank: { type: 'type', text: '2√3 · 4√5 = {{0}}√{{1}}', ans: [8, 15], no: '2 × 4 = 8 and 3 × 5 = 15.' },
        keep: '2' + rad(3) + ' · 4' + rad(5) + ' = {{0}}' + rad('{{1}}') + '. Then check whether the root simplifies.' },
      { text: 'Now divide: choose ' + v('a') + ' ÷ ' + rad(v('b')) + ' and set it to 6 ÷ ' + rad(3) + '.',
        manip: { op: 'div', a: 2, b: 2 }, blank: { type: 'manip', check: function (s) { return s.op === 'div' && s.a === 6 && s.b === 3; }, ans: 'a = 6, b = 3', fill: function (m) { m.set({ op: 'div', a: 6, b: 3 }); }, no: 'Choose a ÷ √b, then set a to 6 and b to 3.' },
        keep: fr(6, rad(3)) + ' = ' + fr('6' + rad(3), 3) + ' = 2' + rad(3) + '. This is <b>rationalizing the denominator</b>: no root left on the bottom.' },
      { text: 'Why is it fine to multiply by ' + fr(rad(3), rad(3)) + '?',
        blank: { type: 'choose', choices: ['It equals 1, so the value doesn\'t change', 'Roots can be moved anywhere', 'It makes the number bigger'], ans: 0, no: 'Any number over itself is 1.' },
        keep: 'Multiply top and bottom by the same root: that is multiplying by 1.' },
      { text: 'Dividing two roots works under one root too.',
        blank: { type: 'type', text: '√50 ÷ √2 = √{{0}} = {{1}}', ans: [25, 5], no: '50 ÷ 2 = 25, and 5 × 5 = 25.' },
        keep: '<div class="eqbox">' + rad(v('a')) + ' ÷ ' + rad(v('b')) + ' = ' + rad(v('a') + ' ÷ ' + v('b')) + '</div> ' + rad(50) + ' ÷ ' + rad(2) + ' = {{1}}.' }
    ],
    example: {
      q: 'Multiply and simplify: ' + rad(6) + ' · ' + rad(15) + '.',
      steps: [
        { type: 'num', q: 'As one root: √?', ans: [90] },
        { type: 'num', q: 'The number in front?', ans: [3] },
        { type: 'num', q: 'The number left under the root?', ans: [10] }
      ],
      whys: [eq(rad(6) + ' · ' + rad(15) + ' = ' + rad(90)), eq('90 = 9 × 10, and ' + rad(9) + ' = 3'), eq(rad(90) + ' = 3' + rad(10))]
    },
    summaryTitle: 'Operations with radicals'
  };
})();
