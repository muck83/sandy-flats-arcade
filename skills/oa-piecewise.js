/* Skill: Piecewise functions (oa-piecewise). Algebra 1 extension (past the MAP map).
   Built for the Sandy Flats skill engine (warmup-engine.js) with the shared graph helper skills/x-plot.js: fill-in notes
   with a two-piece graph manipulative (move the break point and choose which piece owns it; the closed and open
   endpoints and the value at the break update live), guided practice in decide / do steps, then On your own.
   level 1: evaluate a piecewise function, including at the break. level 2: a parking-fee story as a piecewise function.
   level 3 (stretch): |x − h| as a piecewise function, then solving f(x) = k piece by piece and checking each piece's domain.
   Every answer is computed, then checked a second, independent way (a direct evaluation of the rule / brute force). */
(function () {
  'use strict';
  var ID = 'oa-piecewise', SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; }, XP = window.SFA_XPLOT;
  if (!XP) return;
  var N = XP.N, P = XP.P, num = XP.num, others = XP.others, mc = XP.mc, close = XP.close;
  var v = function (s) { return '<i class="mv">' + s + '</i>'; }, X = v('x'), Y = v('y'), F = function (a) { return v('f') + '(' + a + ')'; };
  function eq(h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; }
  function lin(m, b, x) { x = x || X; var s = m === 0 ? '' : (m === 1 ? '' : m === -1 ? '−' : num(m)) + x; if (m === 0) return N(b); return b ? s + (b < 0 ? ' − ' : ' + ') + num(Math.abs(b)) : s; }
  var SG = { lt: '&lt;', le: '≤', gt: '&gt;', ge: '≥' };
  // f(x) = { e1, if x op1 c ; e2, if x op2 c } with a tall brace
  function pw(name, rows) {
    return '<span style="display:inline-flex;align-items:center;gap:4px;vertical-align:middle"><span>' + name + ' =</span><span style="font-size:2.3em;line-height:1;font-weight:300">{</span><span style="display:inline-grid;grid-template-columns:auto auto;gap:2px 14px;text-align:left">' +
      rows.map(function (r) { return '<span>' + r[0] + ',</span><span>if ' + r[1] + '</span>'; }).join('') + '</span></span>';
  }
  function sub(m, b, x) { return (m === 1 ? P(x) : m === -1 ? (x === 0 ? '0' : '−' + P(x)) : N(m) + ' × ' + P(x)) + (b ? (b < 0 ? ' − ' + N(-b) : ' + ' + N(b)) : ''); }

  /* ---------------- the manipulative: two pieces and a break ----------------
     cfg: { c (break), own: 'left' | 'right' (which piece includes x = c) }. Left piece y = x + 2, right piece y = −x + 4. */
  function draw(st) {
    var c = st.c, L = function (x) { return x + 2; }, Rt = function (x) { return 4 - x; }, own = st.own, val = own === 'left' ? L(c) : Rt(c);
    var cfg = { x: [-6, 6], y: [-6, 8], curves: [{ f: L, c: 'c1', to: c }, { f: Rt, c: 'c2', from: c }], pts: [{ x: c, y: L(c), c: 'c1', open: own !== 'left' }, { x: c, y: Rt(c), c: 'c2', open: own !== 'right' }], aria: 'A two-piece graph with a break at x = ' + c + '.' };
    if (L(c) === Rt(c)) cfg.pts = [{ x: c, y: L(c), c: 'c5' }];
    return { svg: XP.svg(cfg), read: pw(F(X), [['<span class="xp-k1">' + lin(1, 2) + '</span>', X + ' ' + (own === 'left' ? '≤' : '&lt;') + ' ' + N(c)], ['<span class="xp-k2">' + lin(-1, 4) + '</span>', X + ' ' + (own === 'right' ? '≥' : '&gt;') + ' ' + N(c)]]) + '<br>' + F(N(c)) + ' = ' + N(val) + ' (from the ' + (own === 'left' ? 'first' : 'second') + ' piece: the filled dot). ' + (L(c) === Rt(c) ? 'Here the pieces meet, so there is no jump.' : 'The open dot is not part of the graph.') };
  }
  function manip(cfg) { cfg = cfg || {}; return XP.live(cfg, { c: cfg.c == null ? 2 : cfg.c, own: cfg.own || 'right' }, [{ key: 'c', label: 'break at x =', lo: -4, hi: 4 }, { key: 'own', label: 'x = break belongs to', opts: [['left', 'first piece'], ['right', 'second piece']] }], draw); }

  /* ---------------- the problems ---------------- */
  function gen(level, R) {
    if (level === 1) {
      var c = R.i(-2, 3), m1 = R.pick([2, 3, -1, -2, 1]), b1 = R.i(-4, 4), m2 = R.pick([-3, -1, 1, 2, 4].filter(function (m) { return m !== m1; })), b2 = R.i(-5, 5), leftOwns = R.f() < 0.5;
      var f1 = function (x) { return m1 * x + b1; }, f2 = function (x) { return m2 * x + b2; }, f = function (x) { return x < c || (x === c && leftOwns) ? f1(x) : f2(x); };
      if (f1(c) === f2(c)) b2 += 2, f2 = function (x) { return m2 * x + b2; };
      var xa = c - R.i(2, 4), xb = c + R.i(1, 4), op1 = leftOwns ? 'le' : 'lt', op2 = leftOwns ? 'gt' : 'ge';
      var def = pw(F(X), [[lin(m1, b1), X + ' ' + SG[op1] + ' ' + N(c)], [lin(m2, b2), X + ' ' + SG[op2] + ' ' + N(c)]]);
      return {
        q: 'Evaluate ' + def + '<br>at ' + X + ' = ' + N(xa) + ', ' + X + ' = ' + N(xb) + ' and ' + X + ' = ' + N(c) + '.',
        steps: [
          { kind: 'do', type: 'num', lab: F(N(xa)) + ' =', q: N(xa) + ' ' + SG.lt + ' ' + N(c) + ', so use the first piece. ' + F(N(xa)) + ' = ?', ans: [f1(xa)], hint: sub(m1, b1, xa) + '.', why: eq(F(N(xa)) + ' = ' + sub(m1, b1, xa) + ' = ' + N(f1(xa))), trap: { v: others(f1(xa), [f2(xa)]), say: N(xa) + ' is less than ' + N(c) + ', so it belongs to the <b>first</b> piece.' } },
          { kind: 'do', type: 'num', lab: F(N(xb)) + ' =', q: 'Which piece does ' + X + ' = ' + N(xb) + ' use? Find ' + F(N(xb)) + '.', ans: [f2(xb)], hint: N(xb) + ' &gt; ' + N(c) + ': the second piece.', why: eq(F(N(xb)) + ' = ' + sub(m2, b2, xb) + ' = ' + N(f2(xb))), trap: { v: others(f2(xb), [f1(xb)]), say: N(xb) + ' is greater than ' + N(c) + ': use the second piece.' } },
          { kind: 'decide', key: 'pw-break', type: 'mc', q: 'At the break, ' + X + ' = ' + N(c) + ', which piece do you use?', choices: ['The first: its condition is ' + X + ' ' + SG[op1] + ' ' + N(c), 'The second: its condition is ' + X + ' ' + SG[op2] + ' ' + N(c), 'Either one'], ans: leftOwns ? 0 : 1,
            trap: [{ choice: leftOwns ? 1 : 0, say: 'Look for the condition with the "or equal to" sign: ' + (leftOwns ? '≤ is in the first piece.' : '≥ is in the second piece.') }, { choice: 2, say: 'The two pieces give different values here (' + N(f1(c)) + ' and ' + N(f2(c)) + '), so only one can be right.' }], hint: 'Which condition includes "equal to"?', why: 'The ' + (leftOwns ? 'first' : 'second') + ' condition, ' + X + ' ' + (leftOwns ? '≤' : '≥') + ' ' + N(c) + ', includes ' + N(c) + '.' },
          { kind: 'do', type: 'num', final: 1, lab: F(N(c)) + ' =', q: F(N(c)) + ' = ?', ans: [f(c)], hint: 'Use the ' + (leftOwns ? 'first' : 'second') + ' piece.', why: eq(F(N(c)) + ' = ' + (leftOwns ? sub(m1, b1, c) : sub(m2, b2, c)) + ' = ' + N(f(c))), trap: { v: others(f(c), [leftOwns ? f2(c) : f1(c)]), say: 'That comes from the wrong piece: ' + N(c) + ' belongs to the ' + (leftOwns ? 'first' : 'second') + '.' } }
        ],
        verify: function () { return f(xa) === f1(xa) && f(xb) === f2(xb) && f1(c) !== f2(c) && f(c) === (leftOwns ? f1(c) : f2(c)); }
      };
    }
    if (level === 2) {
      var H = R.pick([1, 2, 3]), base = R.pick([4, 5, 6, 8, 10]), rate = R.pick([2, 3, 4, 5].filter(function (r) { return r !== base; })), t1 = R.i(0, H * 2) / 2, t2 = H + R.i(1, 5), cost = function (t) { return t <= H ? base : base + rate * (t - H); };
      if (t1 === 0) t1 = H / 2 || 0.5;
      var T = v('t'), C = v('C') + '(' + T + ')';
      var form = mc(R, [[base + ' + ' + rate + '(' + T + ' − ' + H + ')', null], [base + ' + ' + rate + T, 'The first ' + H + ' hour' + (H > 1 ? 's are' : ' is') + ' already in the $' + base + '. Charge only the hours <b>after</b> ' + H + ': ' + T + ' − ' + H + '.'], [rate + '(' + T + ' − ' + H + ')', 'Don\'t forget the $' + base + ' for the first ' + H + ' hour' + (H > 1 ? 's' : '') + '.']],
        { kind: 'decide', key: 'pw-rule', q: 'For more than ' + H + ' hour' + (H > 1 ? 's' : '') + ', which rule gives the cost?', hint: '$' + base + ', plus $' + rate + ' for each hour past ' + H + '.', why: eq(C + ' = ' + base + ' + ' + rate + '(' + T + ' − ' + H + '), if ' + T + ' &gt; ' + H) });
      return {
        q: 'Parking costs $' + base + ' for up to ' + H + ' hour' + (H > 1 ? 's' : '') + ', then $' + rate + ' for each extra hour. Write the cost ' + C + ' for ' + T + ' hours as a piecewise function, and find the cost for ' + num(t1) + ' hour' + (t1 === 1 ? '' : 's') + ' and for ' + t2 + ' hours.',
        fig: XP.fig({ x: [0, t2 + 1], y: [0, cost(t2 + 1) + 2], step: [1, cost(t2 + 1) > 20 ? 5 : 2], curves: [{ f: function () { return base; }, c: 'c1', from: 0, to: H }, { f: function (t) { return base + rate * (t - H); }, c: 'c2', from: H }], xName: 't', yName: 'C', aria: 'A flat line at ' + base + ' up to ' + H + ' hours, then a line rising by ' + rate + ' each hour.' }),
        steps: [
          { kind: 'decide', key: 'pw-flat', type: 'mc', q: 'For 0 &lt; ' + T + ' ≤ ' + H + ', what is the cost?', choices: ['$' + base + ', whatever the time', '$' + rate + ' × ' + T, '$' + base + ' × ' + T], ans: 0, trap: [{ choice: 2, say: 'The $' + base + ' covers the whole first ' + H + ' hour' + (H > 1 ? 's' : '') + ': it doesn\'t go up by the hour.' }], hint: 'Read the first sentence again.', why: eq(C + ' = ' + base + ', if 0 &lt; ' + T + ' ≤ ' + H) + 'On the graph: a flat piece.' },
          form,
          { kind: 'do', type: 'num', lab: 'Cost for ' + num(t1) + ' h: $', q: 'Cost for ' + num(t1) + ' hour' + (t1 === 1 ? '' : 's') + '?', ans: [base], hint: num(t1) + ' ≤ ' + H + ': the first piece.', why: num(t1) + ' ≤ ' + H + ', so ' + v('C') + ' = $' + base + '.', trap: { v: others(base, [base + rate * (t1 - H), rate * t1, base * t1]), say: num(t1) + ' hours is within the first ' + H + ': the cost is the flat $' + base + '.' } },
          { kind: 'do', type: 'num', final: 1, lab: 'Cost for ' + t2 + ' h: $', q: 'Cost for ' + t2 + ' hours?', ans: [cost(t2)], hint: base + ' + ' + rate + ' × (' + t2 + ' − ' + H + ').', why: eq(v('C') + '(' + t2 + ') = ' + base + ' + ' + rate + '(' + t2 + ' − ' + H + ')') + eq('= ' + base + ' + ' + rate * (t2 - H) + ' = $' + cost(t2)), trap: { v: others(cost(t2), [base + rate * t2, rate * (t2 - H)]), say: 'Charge $' + rate + ' only for the ' + (t2 - H) + ' hours past ' + H + ', on top of the $' + base + '.' } }
        ],
        verify: function () { return cost(t1) === base && cost(t2) === base + rate * (t2 - H) && form.choices[form.ans] === base + ' + ' + rate + '(' + T + ' − ' + H + ')'; }
      };
    }
    // level 3: |x − h| as pieces, then solve f(x) = k piece by piece
    var h = R.pick([-3, -2, -1, 1, 2, 3, 4]), abs = mc(R, [[pw(v('g') + '(' + X + ')', [[lin(1, -h), X + ' ≥ ' + N(h)], [lin(-1, h), X + ' &lt; ' + N(h)]]), null], [pw(v('g') + '(' + X + ')', [[lin(1, -h), X + ' ≥ ' + N(h)], [lin(1, h), X + ' &lt; ' + N(h)]]), 'For ' + X + ' &lt; ' + N(h) + ', ' + X + (h < 0 ? ' + ' + (-h) : ' − ' + h) + ' is negative, so |…| makes it positive: −(' + lin(1, -h) + ') = ' + lin(-1, h) + '.'], [pw(v('g') + '(' + X + ')', [[lin(1, -h), X + ' ≥ 0'], [lin(-1, h), X + ' &lt; 0']]), 'The break is where the inside is 0: ' + X + ' = ' + N(h) + ', not 0.']],
      { kind: 'decide', key: 'pw-abs', q: 'Which piecewise function is ' + v('g') + '(' + X + ') = |' + lin(1, -h) + '|?', hint: '|' + v('a') + '| = ' + v('a') + ' when ' + v('a') + ' ≥ 0, and −' + v('a') + ' when ' + v('a') + ' &lt; 0.', why: 'The inside, ' + lin(1, -h) + ', changes sign at ' + X + ' = ' + N(h) + '. Below that, take its opposite.' });
    var c3 = R.i(-1, 2), m1 = R.pick([2, 3, -2]), b1 = R.i(-3, 4), m2 = R.pick([-1, 1, -3, 4].filter(function (m) { return m !== m1; })), b2 = R.i(-4, 6), xs1, xs2, K, tries = 0;
    var both = R.f() < 0.5;
    do {   // pick a k so each piece's equation has a whole-number solution, and the valid count is what we want
      tries++; var u1 = R.i(-6, 6); K = m1 * u1 + b1; xs1 = u1; xs2 = (K - b2) / m2;
      var ok1 = xs1 < c3, ok2 = xs2 >= c3 && xs2 % 1 === 0;
      if (xs2 % 1 !== 0) continue;
      if (both ? (ok1 && ok2) : (ok1 !== ok2)) break;
    } while (tries < 400);
    var v1 = xs1 < c3, v2 = xs2 >= c3, count = (v1 ? 1 : 0) + (v2 ? 1 : 0);
    if (xs2 % 1 !== 0 || count === 0) return gen(3, R);
    var f3 = function (x) { return x < c3 ? m1 * x + b1 : m2 * x + b2; };
    var def3 = pw(F(X), [[lin(m1, b1), X + ' &lt; ' + N(c3)], [lin(m2, b2), X + ' ≥ ' + N(c3)]]);
    return {
      q: 'Part 1: write ' + v('g') + '(' + X + ') = |' + lin(1, -h) + '| as a piecewise function.<br>Part 2: solve ' + F(X) + ' = ' + N(K) + ' for ' + def3,
      steps: [
        abs,
        { kind: 'do', type: 'num', lab: X + ' =', q: 'Part 2: solve the first piece, ' + lin(m1, b1) + ' = ' + N(K) + '.', ans: [xs1], hint: (b1 < 0 ? 'Add ' + (-b1) : 'Subtract ' + b1) + ', then divide by ' + N(m1) + '.', why: eq(lin(m1, 0) + ' = ' + N(K - b1)) + eq(X + ' = ' + N(xs1)), trap: { v: others(xs1, [(K + b1) / m1, K / m1 - b1]), say: 'Undo the ' + (b1 < 0 ? '− ' + (-b1) : '+ ' + b1) + ' first, then divide by ' + N(m1) + '.' } },
        { kind: 'decide', key: 'pw-v1', type: 'mc', q: 'Is ' + X + ' = ' + N(xs1) + ' a real solution?', choices: ['Yes: ' + N(xs1) + ' &lt; ' + N(c3) + ', so it is in the first piece\'s domain', 'No: the first piece only counts for ' + X + ' &lt; ' + N(c3)], ans: v1 ? 0 : 1,
          trap: [{ choice: v1 ? 1 : 0, say: v1 ? N(xs1) + ' is less than ' + N(c3) + ': it is allowed.' : N(xs1) + ' is not less than ' + N(c3) + ', so the first rule doesn\'t apply there.' }], hint: 'Check the condition next to the piece.', why: v1 ? 'Allowed: keep it.' : 'Outside the first piece\'s domain: reject it.' },
        { kind: 'do', type: 'num', lab: X + ' =', q: 'Now the second piece: ' + lin(m2, b2) + ' = ' + N(K) + '.', ans: [xs2], hint: (b2 < 0 ? 'Add ' + (-b2) : 'Subtract ' + b2) + ', then divide by ' + N(m2) + '.', why: eq(lin(m2, 0) + ' = ' + N(K - b2)) + (m2 === 1 ? '' : eq(X + ' = ' + N(xs2))), trap: { v: others(xs2, [(K + b2) / m2, K / m2 - b2]), say: 'Undo the ' + (b2 < 0 ? '− ' + (-b2) : '+ ' + b2) + ' first, then divide by ' + N(m2) + '.' } },
        { kind: 'decide', key: 'pw-v2', type: 'mc', q: 'Is ' + X + ' = ' + N(xs2) + ' a real solution?', choices: ['Yes: ' + N(xs2) + ' ≥ ' + N(c3), 'No: the second piece only counts for ' + X + ' ≥ ' + N(c3)], ans: v2 ? 0 : 1,
          trap: [{ choice: v2 ? 1 : 0, say: v2 ? N(xs2) + ' ≥ ' + N(c3) + ': allowed.' : N(xs2) + ' is less than ' + N(c3) + ': the second rule doesn\'t apply there.' }], hint: 'Check ' + X + ' ≥ ' + N(c3) + '.', why: v2 ? 'Allowed: keep it.' : 'Reject it.' },
        { kind: 'do', type: 'num', final: 1, lab: 'Solutions:', q: 'How many solutions does ' + F(X) + ' = ' + N(K) + ' have?', ans: [count], hint: 'Count the ones you kept.', why: 'Solutions: ' + [v1 ? N(xs1) : null, v2 ? N(xs2) : null].filter(Boolean).join(' and ') + '. Check: ' + [v1 ? xs1 : null, v2 ? xs2 : null].filter(function (x) { return x != null; }).map(function (x) { return F(N(x)) + ' = ' + N(f3(x)); }).join(', ') + ' ✓', trap: { v: others(count, [2]), say: 'Only count solutions that sit inside their own piece\'s domain.' } }
      ],
      verify: function () { var n = 0; for (var x = -60; x <= 60; x++) if (f3(x) === K) n++; return n === count && m1 * xs1 + b1 === K && m2 * xs2 + b2 === K; }
    };
  }

  SK[ID] = {
    id: ID, area: 'OA', name: 'Piecewise functions', full: 'Piecewise functions',
    manip: manip, gen: function (level, R) { var p = gen(level, R); p.steps.forEach(function (s) { if (s.why) s.why = '<div>' + s.why + '</div>'; }); return p; },
    hook: {
      q: 'A phone plan costs $20 a month for up to 5 GB, then $4 for each extra GB. What does 8 GB cost?',
      choices: ['$32', '$52', '$20'], ans: 0,
      after: '$20 for the first 5 GB, plus 3 × $4 for the extra 3 GB: $32. One rule up to 5 GB, a different rule after: a <b>piecewise function</b>.'
    },
    notes: [
      { text: 'A piecewise function uses different rules on different parts of the ' + X + '-axis. Move the break to ' + X + ' = 1.',
        manip: { c: 3, own: 'right' }, blank: { type: 'manip', check: function (s) { return s.c === 1; }, ans: 'break at x = 1', fill: function (m) { m.set({ c: 1 }); }, no: 'Use the + and − buttons next to "break at x =".' },
        keep: 'Left of the break: ' + Y + ' = ' + X + ' + 2. From the break on: ' + Y + ' = −' + X + ' + 4.' },
      { text: 'With the break at 1 the pieces meet at (1, 3). Now move the break to 2: the left piece ends at 4, the right starts at 2. On the graph that is…',
        manip: { c: 2, own: 'right' }, blank: { type: 'choose', choices: ['a jump', 'a gap in the ' + X + '-values', 'a straight line'], ans: 0, no: 'The two pieces end at different heights.' },
        keep: 'When the pieces don\'t meet, the graph <b>jumps</b>.' },
      { text: 'At the jump, ' + F('2') + ' must have one value. The condition with ≤ or ≥ owns the break. Which dot is filled?',
        blank: { type: 'choose', choices: ['The one on the piece whose condition includes = (≤ or ≥)', 'Both', 'Neither'], ans: 0, no: 'Filled means included.' },
        keep: 'Filled dot ● = included. Open dot ○ = not included. A function has one value at each ' + X + '.' },
      { text: 'For ' + pw(F(X), [[X + ' + 2', X + ' &lt; 2'], ['−' + X + ' + 4', X + ' ≥ 2']]) + ' find ' + F('2') + '.',
        blank: { type: 'type', text: F('2') + ' = −2 + 4 = {{0}}', ans: [2], no: '2 ≥ 2, so use the second piece.' },
        keep: 'Evaluate: first find the piece whose condition fits, then use only that rule.' },
      { text: '|' + X + '| is piecewise too: ' + X + ' when ' + X + ' ≥ 0, and … when ' + X + ' &lt; 0?',
        blank: { type: 'choose', choices: ['−' + X, X, '0'], ans: 0, no: '|−3| = 3 = −(−3).' },
        keep: pw('|' + X + '|', [[X, X + ' ≥ 0'], ['−' + X, X + ' &lt; 0']]) },
      { text: 'Trap: solving ' + F(X) + ' = 6 for the function above, the first piece gives ' + X + ' + 2 = 6, ' + X + ' = 4. Is 4 a solution?',
        blank: { type: 'choose', choices: ['No: the first piece only counts for ' + X + ' &lt; 2', 'Yes'], ans: 0, no: '4 is not less than 2.' },
        keep: 'Trap: after solving a piece, check the answer is in that piece\'s domain.' }
    ],
    example: {
      q: 'Taxi: $3 for up to 2 km, then $2 per extra km. Find the cost for 1.5 km and for 7 km.',
      steps: [
        { type: 'num', q: 'Cost for 1.5 km?', ans: [3] },
        { type: 'mc', q: 'Rule past 2 km?', choices: ['3 + 2(' + v('d') + ' − 2)', '3 + 2' + v('d'), '2' + v('d')], ans: 0 },
        { type: 'num', q: 'Cost for 7 km?', ans: [13] }
      ],
      whys: ['1.5 ≤ 2: the flat $3.', 'The first 2 km are in the $3.', eq('3 + 2(7 − 2) = 3 + 10 = $13')]
    },
    summaryTitle: 'Piecewise functions'
  };
})();
