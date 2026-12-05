/* Skill: Inverse functions (oa-inverse-fn). Algebra 1 extension (past the MAP map).
   Built for the Sandy Flats skill engine (warmup-engine.js) with the shared graph helper skills/x-plot.js: fill-in notes
   with a reflection manipulative (set the slope and intercept of f(x) = mx + b; the line y = f(x), its mirror image
   y = f⁻¹(x) in the dashed line y = x, and a matching pair of points (p, f(p)) and (f(p), p) are drawn, with both
   formulas read out), guided practice in decide / do steps, then On your own.
   level 1: undo a linear function to find f⁻¹ of a value. level 2: the formula for f⁻¹ by swapping x and y, and
   f⁻¹(f(k)) = k. level 3 (stretch): inverse points from a table and a graph, and the inverse of f(x) = (x − c) ÷ k.
   Every answer is computed, then checked a second, independent way (f of the answer gives back the input). */
(function () {
  'use strict';
  var ID = 'oa-inverse-fn', SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; }, XP = window.SFA_XPLOT;
  if (!XP) return;
  var N = XP.N, P = XP.P, num = XP.num, others = XP.others, mc = XP.mc, close = XP.close, fr = XP.fr;
  var v = function (s) { return '<i class="mv">' + s + '</i>'; }, X = v('x'), Y = v('y'), Fi = v('f') + '<sup>−1</sup>';
  function eq(h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; }
  var f_ = function (a) { return v('f') + '(' + a + ')'; }, fi = function (a) { return Fi + '(' + a + ')'; };
  function lin(m, b, x) { x = x || X; var s = (m === 1 ? '' : m === -1 ? '−' : num(m)) + x; return b ? s + (b < 0 ? ' − ' : ' + ') + num(Math.abs(b)) : s; }
  // (x − b) ÷ m written as a fraction
  function undo(m, b, x) { x = x || X; var top = b ? x + (b < 0 ? ' + ' : ' − ') + num(Math.abs(b)) : x; return m === 1 ? top : m === -1 ? '−(' + top + ')' : fr(top, num(m)); }

  /* ---------------- the manipulative: a line and its mirror image in y = x ----------------
     cfg: { m, b, p }. still: hidden. */
  var MS = [[-2, '−2'], [-0.5, '−½'], [0.5, '½'], [1, '1'], [2, '2'], [3, '3']];
  function draw(st) {
    var m = st.m, b = st.b, p = st.p, f = function (x) { return m * x + b; }, g = function (x) { return (x - b) / m; }, q = f(p);
    var c = { x: [-7, 7], y: [-7, 7], curves: [{ f: function (x) { return x; }, c: 'c5', dash: true, lab: 'y = x', labX: 6 }, { f: f, c: 'c1', lab: 'f', labX: -4.5 }, { f: g, c: 'c2', lab: 'f⁻¹', labX: 5 }], pts: [], segs: [] };
    if (Math.abs(q) <= 7) { c.pts.push({ x: p, y: q, c: 'c1', t: '(' + N(p) + ', ' + N(q) + ')'.replace(/−/g, '-') }, { x: q, y: p, c: 'c2', t: '(' + N(q) + ', ' + N(p) + ')'.replace(/−/g, '-') }); c.segs.push({ p: [p, q], q: [q, p], c: 'c5', dash: true, wd: 1.5 }); }
    c.aria = 'The line y = f(x), its inverse, and the mirror line y = x.';
    return { svg: XP.svg(c), read: '<span class="xp-k1">' + f_(X) + ' = ' + lin(m, b) + '</span> · <span class="xp-k2">' + fi(X) + ' = ' + undo(m, b) + '</span><br>' + f_(N(p)) + ' = ' + num(q) + ', so ' + fi(num(q)) + ' = ' + N(p) + ': the point (' + N(p) + ', ' + num(q) + ') flips to (' + num(q) + ', ' + N(p) + ').' };
  }
  function manip(cfg) { cfg = cfg || {}; return XP.live(cfg, { m: cfg.m || 2, b: cfg.b || 0, p: cfg.p == null ? 1 : cfg.p }, [{ key: 'm', label: 'm =', opts: MS }, { key: 'b', label: 'b =', lo: -4, hi: 4 }, { key: 'p', label: 'point at x =', lo: -4, hi: 4 }], draw); }

  /* ---------------- the problems ---------------- */
  function gen(level, R) {
    if (level === 1) {
      var m = R.pick([2, 3, 4, 5, -2, -3]), b = R.pick([-9, -7, -5, -3, -1, 1, 2, 4, 6, 8]), k = R.i(-4, 8), out = m * k + b;
      var ord = mc(R, [[(b < 0 ? 'Add ' + (-b) : 'Subtract ' + b) + ', then divide by ' + N(m), null], ['Divide by ' + N(m) + ', then ' + (b < 0 ? 'add ' + (-b) : 'subtract ' + b), 'Undo in reverse order: ' + v('f') + ' multiplies first and ' + (b < 0 ? 'subtracts' : 'adds') + ' last, so undo the ' + (b < 0 ? 'subtracting' : 'adding') + ' first.'], ['Multiply by ' + N(m) + ', then ' + (b < 0 ? 'subtract ' + (-b) : 'add ' + b), 'That does ' + v('f') + ' again. Undo each step with its opposite.']],
        { kind: 'decide', key: 'if-order', q: f_(X) + ' = ' + lin(m, b) + ' multiplies by ' + N(m) + ', then ' + (b < 0 ? 'subtracts ' + (-b) : 'adds ' + b) + '. How do you undo it?', hint: 'Undo the last step first, like taking off shoes before socks.', why: 'Reverse order, opposite operations: ' + (b < 0 ? 'add ' + (-b) : 'subtract ' + b) + ', then divide by ' + N(m) + '.' });
      return {
        q: 'For ' + f_(X) + ' = ' + lin(m, b) + ', find ' + fi(N(out)) + ': the input that gives an output of ' + N(out) + '.',
        steps: [
          { kind: 'decide', key: 'if-mean', type: 'mc', q: 'What does ' + fi(N(out)) + ' ask for?', choices: ['The ' + X + ' with ' + f_(X) + ' = ' + N(out), '1 ÷ ' + f_(N(out)), f_(N(out)) + ' with a minus sign'], ans: 0,
            trap: [{ choice: 1, say: 'The −1 is not a power here: ' + Fi + ' means the inverse function, the one that undoes ' + v('f') + '.' }], hint: Fi + ' undoes ' + v('f') + ': it turns outputs back into inputs.', why: fi(N(out)) + ' is the input that ' + v('f') + ' sends to ' + N(out) + '.' },
          ord,
          { kind: 'do', type: 'num', final: 1, frac: true, lab: fi(N(out)) + ' =', q: 'Undo ' + v('f') + ' on ' + N(out) + '.', ans: [k], hint: '(' + N(out) + (b < 0 ? ' + ' + (-b) : ' − ' + b) + ') ÷ ' + P(m) + '.', why: eq(N(out) + (b < 0 ? ' + ' + (-b) : ' − ' + b) + ' = ' + N(out - b)) + eq(N(out - b) + ' ÷ ' + P(m) + ' = ' + N(k)) + 'Check: ' + f_(N(k)) + ' = ' + N(m) + ' × ' + P(k) + (b < 0 ? ' − ' + (-b) : ' + ' + b) + ' = ' + N(out) + ' ✓',
            trap: [{ v: others(k, [m * out + b]), say: 'That is ' + f_(N(out)) + '. You want the input that <b>gives</b> ' + N(out) + '.' }, { v: others(k, [out / m - b, (out + b) / m]), say: (b < 0 ? 'Add ' + (-b) : 'Subtract ' + b) + ' first, then divide by ' + N(m) + '.' }, { v: others(k, [1 / out]), say: Fi + ' is not 1 ÷ ' + v('f') + '.' }] }
        ],
        verify: function () { return m * k + b === out; }
      };
    }
    if (level === 2) {
      var m2 = R.pick([2, 3, 4, -2, -4, 5]), b2 = R.pick([-8, -6, -3, -1, 1, 3, 5, 7]), kk = R.i(-5, 9), g = function (x) { return (x - b2) / m2; };
      var formula = mc(R, [[fi(X) + ' = ' + undo(m2, b2), null], [fi(X) + ' = ' + undo(m2, -b2), 'To undo ' + (b2 < 0 ? 'subtracting ' + (-b2) : 'adding ' + b2) + ', ' + (b2 < 0 ? 'add' : 'subtract') + ' it.'], [fi(X) + ' = ' + fr(X, num(m2)) + (b2 < 0 ? ' + ' + (-b2) : ' − ' + b2), 'Undo the ' + (b2 < 0 ? '−' : '+') + ' ' + Math.abs(b2) + ' <b>before</b> dividing: it was the last thing ' + v('f') + ' did.'], [fi(X) + ' = ' + fr('1', lin(m2, b2)), 'The −1 means inverse, not 1 over.']],
        { kind: 'do', key: 'if-formula', final: 1, q: 'Solve ' + X + ' = ' + lin(m2, b2, Y) + ' for ' + Y + '. Which is ' + fi(X) + '?', hint: (b2 < 0 ? 'Add ' + (-b2) : 'Subtract ' + b2) + ' on both sides, then divide by ' + N(m2) + '.', why: eq(X + ' = ' + lin(m2, b2, Y)) + eq(X + (b2 < 0 ? ' + ' + (-b2) : ' − ' + b2) + ' = ' + num(m2) + Y) + eq(Y + ' = ' + undo(m2, b2)) });
      return {
        q: 'Find a formula for the inverse of ' + f_(X) + ' = ' + lin(m2, b2) + ', and use it to check that ' + Fi + ' undoes ' + v('f') + '.',
        steps: [
          { kind: 'decide', key: 'if-swap', type: 'mc', q: 'Write ' + Y + ' = ' + lin(m2, b2) + '. What is the first step to find the inverse?', choices: ['Swap ' + X + ' and ' + Y + ': ' + X + ' = ' + lin(m2, b2, Y), 'Change the signs: ' + Y + ' = ' + lin(-m2, -b2), 'Flip it over: ' + Y + ' = ' + fr('1', lin(m2, b2))], ans: 0,
            trap: [{ choice: 1, say: 'Changing signs gives a different function, not the one that undoes ' + v('f') + '.' }, { choice: 2, say: 'The inverse undoes ' + v('f') + '; it is not 1 over ' + v('f') + '.' }], hint: 'The inverse swaps inputs and outputs.', why: 'Inputs and outputs trade places, so swap ' + X + ' and ' + Y + ', then solve for ' + Y + '.' },
          formula,
          { kind: 'do', type: 'num', lab: f_(N(kk)) + ' =', q: 'Find ' + f_(N(kk)) + '.', ans: [m2 * kk + b2], hint: N(m2) + ' × ' + P(kk) + (b2 < 0 ? ' − ' + (-b2) : ' + ' + b2) + '.', why: eq(f_(N(kk)) + ' = ' + N(m2 * kk) + (b2 < 0 ? ' − ' + (-b2) : ' + ' + b2) + ' = ' + N(m2 * kk + b2)), trap: { v: others(m2 * kk + b2, [m2 * (kk + b2), -m2 * kk + b2]), say: 'Multiply first, then ' + (b2 < 0 ? 'subtract ' + (-b2) : 'add ' + b2) + '.' } },
          { kind: 'do', type: 'num', final: 1, lab: fi(N(m2 * kk + b2)) + ' =', q: 'Now put that into your inverse: ' + fi(N(m2 * kk + b2)) + ' = ?', ans: [kk], hint: undo(m2, b2, '(' + N(m2 * kk + b2) + ')') + '.', why: eq(fi(N(m2 * kk + b2)) + ' = ' + fr(N(m2 * kk + b2) + (b2 < 0 ? ' + ' + (-b2) : ' − ' + b2), num(m2)) + ' = ' + fr(N(m2 * kk), num(m2)) + ' = ' + N(kk)) + 'Back to ' + N(kk) + ': ' + Fi + ' undoes ' + v('f') + '.',
            trap: { v: others(kk, [m2 * (m2 * kk + b2) + b2, (m2 * kk + 2 * b2) / m2]), say: 'Use the inverse: ' + (b2 < 0 ? 'add ' + (-b2) : 'subtract ' + b2) + ', then divide by ' + N(m2) + '.' } }
        ],
        verify: function () { return close(g(m2 * kk + b2), kk) && close(g(m2 * 3 + b2), 3) && formula.choices[formula.ans] === fi(X) + ' = ' + undo(m2, b2); }
      };
    }
    // level 3: table and graph points, then f(x) = (x − c) ÷ k
    var ms = R.pick([2, 3, -2]), bs = R.pick([-4, -3, -1, 1, 3, 4]), xs = [-1, 0, 1, 2], ys = xs.map(function (x) { return ms * x + bs; }), j = R.i(0, 3),
      okj = [0, 1, 2, 3].filter(function (i) { return i !== j && xs[i] !== 0 && ys[i] !== 0 && Math.abs(xs[i]) !== Math.abs(ys[i]); }), jj = okj.length ? R.pick(okj) : -1;
    if (jj < 0) return gen(3, R);
    var kq = R.pick([2, 3, 4, 5]); var cq = R.pick([-6, -4, -2, 1, 3, 5, 7]), w = R.i(-3, 6);
    var inv = mc(R, [[fi(X) + ' = ' + lin(kq, cq), null], [fi(X) + ' = ' + lin(kq, -cq), 'Undo ' + (cq < 0 ? 'adding ' + (-cq) : 'subtracting ' + cq) + ' by ' + (cq < 0 ? 'subtracting it' : 'adding it') + '.'], [fi(X) + ' = ' + fr(X, num(kq)) + (cq < 0 ? ' − ' + (-cq) : ' + ' + cq), v('f') + ' divides by ' + kq + '; the inverse multiplies by ' + kq + '.'], [fi(X) + ' = ' + kq + '(' + X + (cq < 0 ? ' − ' + (-cq) : ' + ' + cq) + ')', 'Reverse order: ' + v('f') + ' subtracts first and divides last, so the inverse multiplies first, then ' + (cq < 0 ? 'subtracts ' + (-cq) : 'adds ' + cq) + '.']],
      { kind: 'do', key: 'if-inv3', final: 1, q: 'Part 2: ' + f_(X) + ' = ' + fr(X + (cq < 0 ? ' + ' + (-cq) : ' − ' + cq), String(kq)) + '. Which is ' + fi(X) + '?', hint: 'Swap and solve: ' + X + ' = ' + fr(Y + (cq < 0 ? ' + ' + (-cq) : ' − ' + cq), String(kq)) + '. Multiply both sides by ' + kq + ' first.', why: eq(kq + X + ' = ' + Y + (cq < 0 ? ' + ' + (-cq) : ' − ' + cq)) + eq(Y + ' = ' + lin(kq, cq)) });
    var g3 = function (x) { return (x - cq) / kq; }, h3 = function (x) { return kq * x + cq; };
    return {
      q: 'Part 1: the table shows ' + v('f') + '. Find ' + fi(N(ys[j])) + ', and the point on the graph of ' + Fi + ' that matches (' + N(xs[jj]) + ', ' + N(ys[jj]) + ') on ' + v('f') + '.<br>Part 2: find the inverse of ' + f_(X) + ' = ' + fr(X + (cq < 0 ? ' + ' + (-cq) : ' − ' + cq), String(kq)) + ' and use it.',
      fig: { html: XP.table([[X].concat(xs.map(N)), [f_(X)].concat(ys.map(N))]) },
      steps: [
        { kind: 'do', type: 'num', lab: fi(N(ys[j])) + ' =', q: 'Use the table backwards: ' + fi(N(ys[j])) + ' = ?', ans: [xs[j]], hint: 'Find ' + N(ys[j]) + ' in the ' + f_(X) + ' row.', why: f_(N(xs[j])) + ' = ' + N(ys[j]) + ', so ' + fi(N(ys[j])) + ' = ' + N(xs[j]) + '.', trap: { v: others(xs[j], [ms * ys[j] + bs]), say: 'That is ' + f_(N(ys[j])) + '. Read the table from the bottom row up.' } },
        { kind: 'decide', key: 'if-pt', type: 'mc', q: '(' + N(xs[jj]) + ', ' + N(ys[jj]) + ') is on the graph of ' + v('f') + '. Which point is on the graph of ' + Fi + '?', choices: ['(' + N(ys[jj]) + ', ' + N(xs[jj]) + ')', '(' + N(-xs[jj]) + ', ' + N(-ys[jj]) + ')', '(' + N(xs[jj]) + ', ' + N(-ys[jj]) + ')'], ans: 0,
          trap: [{ choice: 1, say: 'The inverse swaps the coordinates; it does not change their signs.' }, { choice: 2, say: 'Swap ' + X + ' and ' + Y + ': the graph is reflected in the line ' + Y + ' = ' + X + '.' }], hint: 'Inputs and outputs trade places.', why: 'Swap the coordinates: the graph of ' + Fi + ' is the reflection of ' + v('f') + ' in the line ' + Y + ' = ' + X + '.' },
        inv,
        { kind: 'do', type: 'num', final: 1, lab: fi(N(w)) + ' =', q: 'Use it: ' + fi(N(w)) + ' = ?', ans: [h3(w)], hint: kq + ' × ' + P(w) + (cq < 0 ? ' − ' + (-cq) : ' + ' + cq) + '.', why: eq(fi(N(w)) + ' = ' + kq + ' × ' + P(w) + (cq < 0 ? ' − ' + (-cq) : ' + ' + cq) + ' = ' + N(h3(w))) + 'Check: ' + f_(N(h3(w))) + ' = (' + N(h3(w)) + (cq < 0 ? ' + ' + (-cq) : ' − ' + cq) + ') ÷ ' + kq + ' = ' + N(w) + ' ✓',
          trap: { v: others(h3(w), [g3(w), kq * (w + cq)]), say: 'Use the inverse, not ' + v('f') + ': multiply by ' + kq + ', then ' + (cq < 0 ? 'subtract ' + (-cq) : 'add ' + cq) + '.' } }
      ],
      verify: function () { return ms * xs[j] + bs === ys[j] && close(g3(h3(w)), w) && close(h3(g3(5)), 5) && inv.choices[inv.ans] === fi(X) + ' = ' + lin(kq, cq) && xs[jj] !== 0; }
    };
  }

  SK[ID] = {
    id: ID, area: 'OA', name: 'Inverse functions', full: 'Inverse functions: undoing a function',
    manip: manip, gen: function (level, R) { var p = gen(level, R); p.steps.forEach(function (s) { if (s.why) s.why = '<div>' + s.why + '</div>'; }); return p; },
    hook: {
      q: 'To convert °C to °F you multiply by 1.8, then add 32. It is 77 °F outside. What is that in °C?',
      choices: ['25 °C', '170.6 °C', '45 °C'], ans: 0,
      after: 'Undo it in reverse: 77 − 32 = 45, then 45 ÷ 1.8 = 25 °C. The rule that undoes a function is its <b>inverse</b>.'
    },
    notes: [
      { text: 'Make ' + f_(X) + ' = 2' + X + ' + 1 (' + v('m') + ' = 2, ' + v('b') + ' = 1) and look at the purple line.',
        manip: { m: 3, b: 0, p: 1 }, blank: { type: 'manip', check: function (s) { return s.m === 2 && s.b === 1; }, ans: 'm = 2, b = 1', fill: function (m) { m.set({ m: 2, b: 1 }); }, no: 'Choose m = 2 and set b to 1.' },
        keep: 'The graph of ' + Fi + ' is the mirror image of ' + v('f') + ' in the line ' + Y + ' = ' + X + '.' },
      { text: f_('1') + ' = 3. So the inverse sends 3 back to…',
        blank: { type: 'type', text: fi('3') + ' = {{0}}', ans: [1], no: Fi + ' turns the output 3 back into the input.' },
        keep: 'If ' + f_(v('a')) + ' = ' + v('b') + ', then ' + fi(v('b')) + ' = ' + v('a') + '. The point (1, 3) on ' + v('f') + ' becomes (3, 1) on ' + Fi + '.' },
      { text: v('f') + ' doubles, then adds 1. To undo it…',
        blank: { type: 'choose', choices: ['subtract 1, then halve', 'halve, then subtract 1', 'double, then subtract 1'], ans: 0, no: 'Undo the last step first.' },
        keep: 'Undo in <b>reverse order</b> with opposite operations: ' + fi(X) + ' = ' + fr(X + ' − 1', '2') + '.' },
      { text: 'The algebra way: write ' + Y + ' = 2' + X + ' + 1, swap ' + X + ' and ' + Y + ', and solve for ' + Y + '.',
        blank: { type: 'choose', choices: [X + ' = 2' + Y + ' + 1, so ' + Y + ' = ' + fr(X + ' − 1', '2'), X + ' = 2' + Y + ' + 1, so ' + Y + ' = ' + fr(X, '2') + ' − 1', Y + ' = −2' + X + ' − 1'], ans: 0, no: 'Subtract 1 from both sides, then divide by 2.' },
        keep: 'Swap ' + X + ' and ' + Y + ', then solve for ' + Y + '.' },
      { text: 'Trap: ' + Fi + ' is NOT 1 ÷ ' + v('f') + '. For ' + f_(X) + ' = 2' + X + ' + 1, is ' + fi('3') + ' equal to 1/3?',
        blank: { type: 'choose', choices: ['No: ' + fi('3') + ' = 1', 'Yes'], ans: 0, no: f_('1') + ' = 3, so ' + fi('3') + ' = 1.' },
        keep: 'Trap: the −1 in ' + Fi + ' is a name, not a power.' },
      { text: 'Check: ' + fi(f_('5')) + ' = ' + fi('11') + ' = ?',
        blank: { type: 'type', text: '(11 − 1) ÷ 2 = {{0}}', ans: [5], no: '10 ÷ 2.' },
        keep: Fi + ' undoes ' + v('f') + ': ' + fi(f_(X)) + ' = ' + X + '.' }
    ],
    example: {
      q: 'Find the inverse of ' + f_(X) + ' = 5' + X + ' − 4 and find ' + fi('21') + '.',
      steps: [
        { type: 'mc', q: 'Swap and solve: ' + X + ' = 5' + Y + ' − 4 gives…', choices: [Y + ' = ' + fr(X + ' + 4', '5'), Y + ' = ' + fr(X + ' − 4', '5'), Y + ' = ' + fr(X, '5') + ' + 4'], ans: 0 },
        { type: 'num', q: fi('21') + ' = ?', ans: [5] }
      ],
      whys: [eq(X + ' + 4 = 5' + Y) + eq(Y + ' = ' + fr(X + ' + 4', '5')), eq(fr('21 + 4', '5') + ' = 5') + 'Check: ' + f_('5') + ' = 25 − 4 = 21 ✓']
    },
    summaryTitle: 'Inverse functions'
  };
})();
