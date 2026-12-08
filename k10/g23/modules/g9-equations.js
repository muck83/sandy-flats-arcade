/* Module: Solving linear equations (g9-equations, Grade 9 / Algebra 1, A.REI.1 and A.REI.3). The Grade 9 flagship.
   Follows curriculum/k10/MANIPULATIVES-RESEARCH.md (Grade 9). Order of representations: the existing equation balance
   (g23/eqbalance.js) for what "=" means, with positive amounts only; then the same mat drawn as a balance with tiles
   (g23/algtiles.js, skin 'balance') for "do the same to both sides", including the point where a balance breaks down
   (it cannot hold −3: Vlassis, 2002); then algebra tiles with negative tiles and zero pairs, where every move is made to
   both sides and writes a justified line of algebra; then symbols with justifications. "Move it over and change the
   sign" is never taught: taking x away from a side with no x adds a −x tile there. Correct and incorrect worked
   solutions are compared side by side (Booth et al., 2013), and two correct methods are compared (divide first or
   distribute first; collect x on the left or on the right: Rittle-Johnson & Star, 2007).
   Misconception tags are the research's eight (same-op-not-inverse, one-side-only, distribute-first-only, combine-unlike,
   sign-drop-moving, divide-wrong, neg-coefficient, no-solution-as-zero) plus equals-as-answer (the operational reading
   of "=", the research's first key idea) and calc-error (no clear pattern yet).
   Negative solutions use the signed dial (sign wheel). Contexts: an AISR gym membership, a Riyadh taxi, saving for a
   calculator, phone data plans, water tanks. Every dial answer is re-derived from data.calc by g23/tools/validate.js
   (worked left to right, so [d, '-', b, '÷', a] is (d − b) ÷ a), and every tile task is replayed by the tiles' own
   model (G23Tools.algtiles.state). */
(function () {
  var S = G23.S, M = '−';
  function sp(cap) {
    return cap.replace(/(\d)x/g, '$1 x').replace(/x\/(\d)/g, 'x over $1').replace(/(\d)\(/g, '$1 times (').replace(/−/g, ' minus ').replace(/\+/g, ' plus ')
      .replace(/=/g, ' equals ').replace(/÷/g, ' divided by ').replace(/×/g, ' times ').replace(/□/g, ' box ').replace(/ {2,}/g, ' ').replace(/ ([.,?!:])/g, '$1').trim();
  }
  function T(cap) { var s = sp(cap); return s === cap ? S(cap) : S(cap, s); }
  function cyc(list, k) { var n = list.length, out = []; for (var i = 0; i < n; i++) out.push(list[(i - k + n * 3) % n]); return { choices: out, ans: k % n, orig: function (j) { return (j - k + n * 3) % n; } }; }
  function neg(n) { return n < 0 ? M + Math.abs(n) : String(n); }
  // ax + b written the usual way: side(3, 2) = '3x + 2', side(-1, 0) = '−x', side(0, 8) = '8'
  function side(a, b) {
    var s = a === 0 ? '' : (a < 0 ? M : '') + (Math.abs(a) === 1 ? '' : Math.abs(a)) + 'x';
    if (b) s += s ? (b < 0 ? ' ' + M + ' ' : ' + ') + Math.abs(b) : neg(b);
    return s || '0';
  }
  function ascii(s) { return s.replace(/−/g, '-'); }
  function eqFig(l, r) { return { html: '<p class="at-eqbig">' + l + ' = ' + r + '</p>' }; }
  function tiles(l, r, skin) { return { tool: 'algtiles', cfg: { left: ascii(l), right: ascii(r), skin: skin } }; }
  var SDIAL = { places: ['t', 'o'], signed: true }, UDIAL = { places: ['t', 'o'] };

  /* ---------- detectors: the misconception a wrong value points to ---------- */
  function is(e, v) { return isFinite(e) && Math.abs(e - v) < 1e-9; }
  // ax + b = cx + d
  function detLin(a, b, c, d) {
    var den = a - c, x0 = (d - b) / den;
    return function (v) {
      if (v === x0) return [];
      if (c !== 0) { if (a + c !== 0 && is((d - b) / (a + c), v)) return ['sign-drop-moving']; if (b && is((d + b) / den, v)) return ['sign-drop-moving']; }
      else { if (b && is((d + b) / a, v)) return ['same-op-not-inverse']; if (b && is(d / a, v)) return ['one-side-only']; }
      if (den < 0 && is(-x0, v)) return ['neg-coefficient'];
      if (den !== 1 && (is(d - b, v) || is((d - b) * den, v) || (d !== b && is(den / (d - b), v)) || is(d - b - den, v))) return ['divide-wrong'];
      if (is(-x0, v) || Math.abs(v - x0) === 1) return ['slip'];
      return ['calc-error'];
    };
  }
  // k(x + m) = n
  function detDist(k, m, n) {
    var x0 = n / k - m;
    return function (v) {
      if (v === x0) return [];
      if (is((n - m) / k, v)) return ['distribute-first-only'];
      if (is(n / k + m, v)) return ['same-op-not-inverse'];
      if (is(n - k * m, v) || is(n - m, v)) return ['divide-wrong'];
      if (is(-x0, v) || Math.abs(v - x0) === 1) return ['slip'];
      return ['calc-error'];
    };
  }
  // x/k + b = d
  function detFrac(k, b, d) {
    var x0 = (d - b) * k;
    return function (v) {
      if (v === x0) return [];
      if (is((d - b) / k, v)) return ['divide-wrong'];
      if (is((d + b) * k, v)) return ['same-op-not-inverse'];
      if (is(d * k - b, v)) return ['one-side-only'];
      if (Math.abs(v - x0) === 1) return ['slip'];
      return ['calc-error'];
    };
  }
  var HINT = {
    'same-op-not-inverse': T('Undo each operation: to undo + 5, subtract 5 from both sides.'),
    'one-side-only': T('Whatever you do to one side, do to the other side as well.'),
    'distribute-first-only': T('The number outside the brackets multiplies every term inside.'),
    'combine-unlike': T('Only like terms combine: x terms with x terms, numbers with numbers.'),
    'sign-drop-moving': T('Subtract the x term from both sides. Do not just move it across.'),
    'divide-wrong': T('To undo 4 times x, divide both sides by 4.'),
    'neg-coefficient': T('The coefficient is negative. Divide by it, sign and all.'),
    'calc-error': T('Not quite. Write each step as a new equation and check it.'),
    'slip': T('Close. Check the last step.')
  };
  function diagFrom(det) { return function (v) { var t = det(v)[0]; return HINT[t] || null; }; }

  /* ---------- on my own: items ---------- */
  function solveItem(group, claim, l, r, ans, calc, det, say) {
    return { group: group, dim: 'procedure', claim: claim, kind: 'dial', ans: ans, data: { calc: calc }, dial: SDIAL, fig: eqFig(l, r), say: T(say || 'Solve ' + l + ' = ' + r + '. What is x?'), detect: det, diag: diagFrom(det) };
  }
  function lin(group, a, b, c, d, claim, say) {
    var l = side(a, b), r = side(c, d), x0 = (d - b) / (a - c);
    return solveItem(group, claim || (c ? 'both' : 'inverse'), l, r, x0, [d, '-', b, '÷', a - c], detLin(a, b, c, d), say);
  }
  function dist(group, k, m, n, claim) {
    var l = k + '(' + side(1, m) + ')';
    return solveItem(group, claim || 'distribute', l, String(n), n / k - m, [n, '÷', k, '-', m], detDist(k, m, n));
  }
  function frac(group, k, b, d) { var l = 'x/' + k + (b < 0 ? ' ' + M + ' ' + -b : ' + ' + b); return solveItem(group, 'inverse', l, String(d), (d - b) * k, [d, '-', b, '×', k], detFrac(k, b, d)); }
  // "□" puzzles for the meaning of =
  function boxEq(a, op, b, c) {
    var lv = op === '+' ? a + b : a - b, ans = lv - c, cap = a + ' ' + (op === '+' ? '+' : M) + ' ' + b + ' = □ + ' + c;
    return { group: 'equal', dim: 'concept', claim: 'equal', kind: 'dial', ans: ans, data: { calc: [a, op === '+' ? '+' : '-', b, '-', c] }, dial: UDIAL, fig: { tool: 'eqbalance', cfg: { left: a + ' ' + (op === '+' ? '+' : '-') + ' ' + b, right: '□ + ' + c } },
      say: T('What number goes in the box? ' + cap), detect: function (v) { return v === ans ? [] : v === lv || v === lv + c ? ['equals-as-answer'] : Math.abs(v - ans) === 1 ? ['slip'] : ['calc-error']; } };
  }
  function truth(l, r, lv, rv, k) {
    var ok = lv === rv, ch = cyc(ok ? ['True: both sides are ' + lv, 'False: ' + l + ' is ' + lv + ', not ' + r.split(' ')[0]] : ['False: ' + lv + ' is not ' + rv, 'True: both sides use the same numbers'], k);
    return { group: 'equal', dim: 'concept', claim: 'equal', kind: 'choose', fig: { tool: 'eqbalance', cfg: { left: l.replace(/−/g, '-'), right: r.replace(/−/g, '-') } }, say: T('Is ' + l + ' = ' + r + ' true?'), choices: ch.choices, ans: ch.ans, detect: function () { return ['equals-as-answer']; } };
  }
  function substCheck(name, a, b, c, d, v, k) {
    var lv = a * v + b, rv = c * v + d, ch = cyc(['Yes: both sides are ' + lv, 'No: ' + side(a, b) + ' and ' + side(c, d) + ' are different expressions', 'You cannot tell without solving'], k);
    return { group: 'equal', dim: 'concept', claim: 'justify', kind: 'choose', fig: eqFig(side(a, b), side(c, d)), say: T(name + ' says x = ' + v + ' solves ' + side(a, b) + ' = ' + side(c, d) + '. Substitute to check. Is ' + name + ' right?'),
      choices: ch.choices, ans: ch.ans, detect: function (i) { return ch.orig(i) === 1 ? ['equals-as-answer'] : ['calc-error']; } };
  }
  function whichValue(a, b, c, d, k) {
    var x0 = (d - b) / (a - c), w1 = (d - b) / (a + c), w2 = d - b;
    var ch = cyc(['x = ' + x0, 'x = ' + (Number.isInteger(w1) && w1 !== x0 ? w1 : x0 + 2), 'x = ' + (w2 !== x0 ? w2 : x0 + 3)], k);
    return { group: 'equal', dim: 'concept', claim: 'justify', kind: 'choose', fig: eqFig(side(a, b), side(c, d)), say: T('Which value of x makes ' + side(a, b) + ' = ' + side(c, d) + ' true?'), choices: ch.choices, ans: ch.ans,
      detect: function (i) { var j = ch.orig(i); return j === 1 ? ['sign-drop-moving'] : j === 2 ? ['divide-wrong'] : []; } };
  }
  function simplify(expr, right, k, w1, w2) {
    var ch = cyc([right, w1[0], w2[0]], k);
    return { group: 'distribute', dim: 'concept', claim: 'like', kind: 'choose', fig: eqFig(expr, '?'), say: T('Which is ' + expr + ' written more simply?'), choices: ch.choices, ans: ch.ans,
      detect: function (i) { var j = ch.orig(i); return j === 1 ? [w1[1]] : j === 2 ? [w2[1]] : []; } };
  }
  function special(l, r, kind, v, k) {
    var list = kind === 'one' ? ['x = ' + v, 'x = 0', 'No solution', 'Every number is a solution'] : kind === 'none' ? ['No solution', 'x = 0', 'Every number is a solution'] : ['Every number is a solution', 'x = 0', 'No solution'];
    var ch = cyc(list, k);
    return { group: 'special', dim: 'concept', claim: 'special', kind: 'choose', fig: eqFig(l, r), say: T('Solve ' + l + ' = ' + r + '. Which is true?'), choices: ch.choices, ans: ch.ans,
      detect: function (i) { var j = ch.orig(i); return j === 1 ? ['no-solution-as-zero'] : j === 0 ? [] : ['calc-error']; } };
  }
  // support (with the tiles): one x on its own
  function tileTask(group, l, r, moves, say, extra) {
    var cfg = { left: ascii(l), right: ascii(r) };
    var it = { group: group, dim: 'procedure', claim: extra && extra.claim || (group === 'both' ? 'both' : group === 'distribute' ? 'distribute' : 'inverse'), kind: 'tool', tool: 'algtiles', cfg: cfg, example: { moves: moves }, say: T(say),
      check: function (st) { return st.kind === 'one'; }, diag: function (st) { return st.note ? null : T('Keep going: aim for one x on its own on one side.'); }, done: T('x is on its own, and the check line shows both sides match.') };
    for (var k in extra || {}) it[k] = extra[k];
    return it;
  }
  function support(it) { it.support = true; return it; }

  /* ---------- side-by-side worked solutions (Booth et al.: compare a correct and an incorrect one) ---------- */
  function compare(a, b) {
    function col(c) { return '<div class="at-cmpcol' + (c.bad ? ' at-cmpbad' : '') + '"><b>' + c.name + '</b><ol>' + c.lines.map(function (l, i) { return '<li' + (c.bad === i ? ' class="at-cmpx"' : '') + '>' + l + '</li>'; }).join('') + '</ol></div>'; }
    return { html: '<div class="at-cmp">' + col(a) + col(b) + '</div>' };
  }

  /* ---------- more than one way (the Flexible dimension) ---------- */
  function flexDist(k, m, n, kk) {
    var x0 = n / k - m, inner = side(1, m), ch = cyc([inner + ' = ' + n / k, inner + ' = ' + n, k + 'x' + (m < 0 ? ' ' + M + ' ' + -m : ' + ' + m) + ' = ' + n / k], kk);
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      { kind: 'dial', ans: x0, data: { calc: [n, '÷', k, '-', m] }, dial: SDIAL, fig: eqFig(k + '(' + inner + ')', String(n)), detect: detDist(k, m, n), say: T('Solve ' + k + '(' + inner + ') = ' + n + ' your way. What is x?') },
      { kind: 'choose', fig: eqFig(k + '(' + inner + ')', String(n)), say: T('Now another way: divide both sides by ' + k + ' first. Which line comes next?'), choices: ch.choices, ans: ch.ans,
        detect: function (i) { var j = ch.orig(i); return j === 1 ? ['one-side-only'] : ['distribute-first-only']; } }
    ] };
  }
  function flexSide(a, b, c, d, kk) {
    var x0 = (d - b) / (a - c), ch = cyc([side(a - c, b) + ' = ' + side(0, d), side(a + c, b) + ' = ' + side(0, d), side(a - c, b) + ' = ' + side(0, -d)], kk);
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      { kind: 'dial', ans: x0, data: { calc: [d, '-', b, '÷', a - c] }, dial: SDIAL, fig: eqFig(side(a, b), side(c, d)), detect: detLin(a, b, c, d), say: T('Solve ' + side(a, b) + ' = ' + side(c, d) + '. What is x?') },
      { kind: 'choose', fig: eqFig(side(a, b), side(c, d)), say: T('Rami collects the x terms on the left instead: he subtracts ' + side(c, 0) + ' from both sides. Which line does he get?'), choices: ch.choices, ans: ch.ans,
        detect: function () { return ['sign-drop-moving']; } }
    ] };
  }

  /* ---------- micro-lessons ---------- */
  function microEqual() {
    return { group: 'equal', dim: 'concept', support: true, micro: true, microFor: ['equals-as-answer'], screens: [
      { kind: 'talk', fig: { tool: 'eqbalance', cfg: { left: '8 + 4', right: '7 + 5' } }, say: T('= means "has the same value as". 8 + 4 and 7 + 5 are both 12, so the balance is level and 8 + 4 = 7 + 5 is true. = does not mean "write the answer next".') },
      { kind: 'tool', tool: 'eqbalance', cfg: { left: '9 + 6', right: '□ + 10' }, example: { answer: 5 }, check: function (st) { return st.balanced; }, diag: function (st) { return st.answer === 15 ? T('15 is the left side. What added to 10 also makes 15?') : null; },
        say: T('Make the balance level: 9 + 6 = □ + 10.'), done: T('5. Both sides are 15.') }
    ] };
  }
  function microInverse() {
    return { group: 'twostep', dim: 'concept', support: true, micro: true, microFor: ['same-op-not-inverse', 'one-side-only', 'divide-wrong', 'calc-error'], screens: [
      { kind: 'talk', fig: tiles('2x + 5', '11'), say: T('2x + 5 = 11. To get x alone, undo the + 5 by subtracting 5, from both sides, so they stay equal. Then undo the 2 times x by dividing both sides by 2.') },
      tileTask('twostep', '2x + 5', '11', ['-1', '-1', '-1', '-1', '-1', 'div'], 'Use the tiles. Take 1 from both sides until the units next to 2x are gone, then split.'),
      { kind: 'dial', ans: 4, data: { calc: [15, '-', 3, '÷', 3] }, dial: SDIAL, fig: eqFig('3x + 3', '15'), detect: detLin(3, 3, 0, 15), say: T('Now without tiles: 3x + 3 = 15. What is x?'), done: T('x = 4. Check: 3 times 4 plus 3 is 15.') }
    ] };
  }
  function microNeg() {
    return { group: 'twostep', dim: 'concept', support: true, micro: true, microFor: ['neg-coefficient'], screens: [
      { kind: 'talk', fig: tiles('-3x', '12'), say: T('−3x = 12: three −x tiles balance 12 units. Split into 3 groups: −x = 4. If the opposite of x is 4, then x = −4.') },
      tileTask('twostep', '−3x', '12', ['div', 'neg'], 'Split both sides into 3 groups, then take the opposite of both sides.'),
      { kind: 'dial', ans: -5, data: { calc: [10, '÷', -2] }, dial: SDIAL, fig: eqFig('−2x', '10'), detect: detLin(-2, 0, 0, 10), say: T('−2x = 10. What is x?'), done: T('x = −5. Check: −2 times −5 is 10.') }
    ] };
  }
  function microDist() {
    return { group: 'distribute', dim: 'concept', support: true, micro: true, microFor: ['distribute-first-only'], screens: [
      { kind: 'talk', fig: tiles('3(x + 2)', '18'), say: T('3(x + 2) means 3 groups of x + 2. Count the tiles: 3 x tiles and 6 units, so 3(x + 2) = 3x + 6, not 3x + 2.') },
      tileTask('distribute', '3(x + 2)', '18', ['dist', '-1', '-1', '-1', '-1', '-1', '-1', 'div'], 'Distribute, then solve with the tiles.'),
      { kind: 'dial', ans: 6, data: { calc: [16, '÷', 2, '-', 2] }, dial: SDIAL, fig: eqFig('2(x + 2)', '16'), detect: detDist(2, 2, 16), say: T('2(x + 2) = 16. What is x?'), done: T('x = 6: 2x + 4 = 16, so 2x = 12.') }
    ] };
  }
  function microLike() {
    return { group: 'distribute', dim: 'concept', support: true, micro: true, microFor: ['combine-unlike'], screens: [
      { kind: 'talk', fig: tiles('2x + 3', '0'), say: T('An x tile and a unit tile are different shapes. 2x + 3 is two x tiles and three units: it cannot become 5x. Only like terms combine.') },
      tileTask('distribute', '4x + 3 − x', '12', ['comb', '-1', '-1', '-1', 'div'], 'Combine like terms, then solve: 4x + 3 − x = 12.', { claim: 'like' }),
      { kind: 'dial', ans: 4, data: { calc: [21, '-', 5, '÷', 4] }, dial: SDIAL, fig: eqFig('6x + 5 − 2x', '21'), detect: detLin(4, 5, 0, 21), say: T('6x + 5 − 2x = 21. What is x?'), done: T('x = 4: 4x + 5 = 21.') }
    ] };
  }
  function microBoth() {
    return { group: 'both', dim: 'concept', support: true, micro: true, microFor: ['sign-drop-moving'], screens: [
      { kind: 'talk', fig: compare({ name: 'Sam', bad: 1, lines: ['5x = 2x + 21', '7x = 21', 'x = 3'] }, { name: 'Noor', lines: ['5x = 2x + 21', '5x − 2x = 2x + 21 − 2x', '3x = 21', 'x = 7'] }),
        say: T('Sam moved 2x across and kept it positive: 7x. Noor subtracted 2x from both sides: 3x. Check x = 3 in the first line: 15 is not 27. Noor is right.') },
      tileTask('both', '5x', '2x + 21', ['-x', '-x', 'div'], 'Take x away from both sides until the x tiles are on one side only.'),
      { kind: 'dial', ans: 5, data: { calc: [20, '÷', 4] }, dial: SDIAL, fig: eqFig('6x', '2x + 20'), detect: detLin(6, 0, 2, 20), say: T('6x = 2x + 20. What is x?'), done: T('x = 5: subtract 2x from both sides, 4x = 20.') }
    ] };
  }
  function microSpecial() {
    return { group: 'special', dim: 'concept', support: true, micro: true, microFor: ['no-solution-as-zero'], screens: [
      { kind: 'talk', fig: tiles('2x + 1', '2x + 5'), say: T('2x + 1 = 2x + 5. Subtract 2x from both sides: 1 = 5. That is false, and x has gone. No value of x can make it true: no solution. It does not mean x = 0.') },
      tileTask('special', '2x + 6', '2(x + 3)', ['dist', '-x', '-x'], 'Distribute, then subtract 2x from both sides.', { claim: 'special', check: function (st) { return st.kind === 'all'; }, done: T('6 = 6 is true whatever x is: every number is a solution.') }),
      { kind: 'choose', fig: eqFig('3x − 4', '3x + 2'), say: T('3x − 4 = 3x + 2. Which is true?'), choices: ['x = 0', 'No solution', 'Every number is a solution'], ans: 1, detect: function (i) { return i === 0 ? ['no-solution-as-zero'] : ['calc-error']; }, right: T('Yes. −4 = 2 is false for every x.') }
    ] };
  }
  function microTwoWays() {
    return { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: compare({ name: 'Divide first', lines: ['4(x + 1) = 24', 'x + 1 = 6', 'x = 5'] }, { name: 'Distribute first', lines: ['4(x + 1) = 24', '4x + 4 = 24', '4x = 20', 'x = 5'] }),
        say: T('Two correct ways to solve 4(x + 1) = 24. Dividing first is shorter here because 24 splits into 4 equal groups. Both give x = 5.') },
      { kind: 'choose', fig: eqFig('5(x − 2)', '23'), say: T('5(x − 2) = 23. Which way is easier to start?'), choices: ['Distribute first: 23 does not split into 5 equal whole groups', 'Divide first: it always works best'], ans: 0, right: T('Yes. 5x − 10 = 23, so 5x = 33.') }
    ] };
  }

  /* ---------- transfer ---------- */
  function story(group, say, ans, calc, det, fig) { return { group: group, claim: 'apply', kind: 'dial', ans: ans, data: { calc: calc }, dial: UDIAL, detect: det, fig: fig, say: T(say) }; }
  function card(rows) { return { html: '<div class="at-card">' + rows.map(function (r) { return '<div><b>' + r[0] + '</b><span>' + r[1] + '</span></div>'; }).join('') + '</div>' }; }

  G23.module({
    id: 'g9-equations', title: 'Solving linear equations', grade: '9', strand: 'Algebra', icon: '⚖️', retainGroups: ['twostep', 'both', 'special'],
    autoFrac: true, // g23/engine.js draws plain fractions (x/3, 1/2) stacked in captions, feedback, choices, notes and figures
    claims: {
      'equal': 'Reads = as "has the same value as" and decides whether an equation is true',
      'inverse': 'Undoes operations on both sides to solve one- and two-step equations, including negative coefficients and answers',
      'like': 'Combines only like terms before solving',
      'distribute': 'Multiplies every term in a bracket to solve equations with brackets',
      'both': 'Solves equations with x on both sides by subtracting an x term from both sides',
      'special': 'Recognises when an equation has no solution or every number is a solution',
      'justify': 'Justifies each step as an equivalent equation and checks a solution by substituting (A.REI.1)',
      'flexible': 'Solves the same equation two ways (divide first or distribute first; collect x on either side)',
      'apply': 'Writes and solves an equation for a situation'
    },
    misconceptions: {
      'same-op-not-inverse': { label: 'Does the same operation instead of the inverse (x + 5 = 12 gives x = 17)', foundational: true, warmup: 'g9-inverse' },
      'one-side-only': { label: 'Changes one side only (3x + 4 = 10 becomes 3x = 10)', foundational: true, warmup: 'g9-inverse' },
      'distribute-first-only': { label: 'Multiplies only the first term in a bracket (3(x + 2) = 3x + 2)', warmup: 'g9-distribute' },
      'combine-unlike': { label: 'Combines unlike terms (2x + 3 = 5x)', warmup: 'g9-distribute' },
      'sign-drop-moving': { label: 'Moves a term across without changing it (5x = 2x + 9 becomes 7x = 9)', warmup: 'g9-signdrop' },
      'divide-wrong': { label: 'Undoes multiplication the wrong way (4x = 2 gives x = 2)', warmup: 'g9-inverse' },
      'neg-coefficient': { label: 'Ignores a negative coefficient (−3x = 12 gives x = 4)', warmup: 'g9-signdrop' },
      'no-solution-as-zero': { label: 'Reports x = 0 when the x terms cancel (2x + 1 = 2x + 5)', warmup: 'g9-special' },
      'equals-as-answer': { label: 'Reads = as "the answer comes next" (8 + 4 = □ + 5 gives 12)', foundational: true, warmup: 'g9-inverse' },
      'calc-error': { label: 'Arithmetic slips, no clear pattern yet' }
    },
    probes: {
      'same-op-not-inverse': { confirm: [0], alt: { 2: 'one-side-only' },
        screen: { kind: 'choose', fig: eqFig('x + 5', '12'), say: T('Quick question. To undo the + 5 in x + 5 = 12, what do you do?'), choices: ['Add 5 to both sides', 'Subtract 5 from both sides', 'Subtract 5 from the left side only'], ans: 1 } },
      'one-side-only': { confirm: [0],
        screen: { kind: 'choose', fig: eqFig('3x + 4', '10'), say: T('Quick question. Ana subtracts 4 from the left side only and writes 3x = 10. Is that still the same equation?'), choices: ['Yes, it is fine', 'No: she must subtract 4 from both sides, so 3x = 6'], ans: 1 } },
      'distribute-first-only': { confirm: [0],
        screen: { kind: 'choose', fig: tiles('3(x + 2)', '0'), say: T('Quick question. What is 3(x + 2) without brackets?'), choices: ['3x + 2', '3x + 6', 'x + 6'], ans: 1 } },
      'combine-unlike': { confirm: [0],
        screen: { kind: 'choose', say: T('Quick question. Can 2x + 3 be written as 5x?'), choices: ['Yes', 'No: x terms and numbers are unlike terms'], ans: 1 } },
      'sign-drop-moving': { confirm: [1, 2],
        screen: { kind: 'choose', fig: eqFig('5x', '2x + 9'), say: T('Quick question. To get the x terms together in 5x = 2x + 9, what do you do?'), choices: ['Subtract 2x from both sides', 'Add 2x to both sides', 'Move 2x over: 7x = 9'], ans: 0 } },
      'divide-wrong': { confirm: [0, 2],
        screen: { kind: 'choose', fig: eqFig('4x', '2'), say: T('Quick question. 4x = 2. What is x?'), choices: ['x = 2', 'x = 1/2', 'x = 8'], ans: 1 } },
      'neg-coefficient': { confirm: [0], alt: { 2: 'divide-wrong' },
        screen: { kind: 'choose', fig: eqFig('−3x', '12'), say: T('Quick question. −3x = 12. What is x?'), choices: ['x = 4', 'x = −4', 'x = 15'], ans: 1 } },
      'no-solution-as-zero': { confirm: [0],
        screen: { kind: 'choose', fig: eqFig('2x + 1', '2x + 5'), say: T('Quick question. Subtracting 2x from both sides gives 1 = 5. What does that tell you?'), choices: ['x = 0', 'No value of x makes it true', 'Every value of x works'], ans: 1 } },
      'equals-as-answer': { confirm: [0],
        screen: { kind: 'choose', say: T('Quick question. What does = mean in 8 + 4 = □ + 5?'), choices: ['The answer comes next', 'Both sides have the same value'], ans: 1 } }
    },
    warmups: {
      'g9-inverse': { title: 'Undo it, on both sides', skill: 'g9-equations', demo: { tool: 'algtiles', cfg: { left: '3x + 4', right: '19' } },
        launch: 'Write 3x + 4 = 19. Say: "Lina got x = 5. Omar got 23/3. Faisal got 7.67. Who is right, and what did the others do?"',
        steps: ['Show the tiles. Take 1 from both sides four times: each line is written with its reason.', 'Ask why the 19 must lose 4 as well (Omar subtracted from the left only).', 'Split both sides into 3 groups: x = 5. Substitute to check: 3(5) + 4 = 19.'],
        talk: ['Why do we subtract 4 rather than add 4?', 'What would happen to the solution if we changed only one side?'],
        listen: 'Listen for "do the same to both sides" and "undo the last operation first". Students who add 4 are doing the same operation, not the inverse.' },
      'g9-distribute': { title: 'Every term in the bracket', skill: 'g9-equations', demo: { tool: 'algtiles', cfg: { left: '3(x + 2)', right: '21' } },
        launch: 'Write 3(x + 2) = 21. Ask: "Is this the same as 3x + 2 = 21?"',
        steps: ['Show 3(x + 2) as 3 groups of tiles. Count: 3 x tiles and 6 units.', 'Solve two ways: distribute first, or split into 3 groups first. Both give x = 5.', 'Contrast 2x + 3 with 5x: different tile shapes do not combine.'],
        talk: ['When is dividing first easier?', 'Why can 2x and 3x combine, but 2x and 3 cannot?'],
        listen: 'Listen for "the 3 multiplies both terms". Students who write 3x + 2 multiply only the first term.' },
      'g9-signdrop': { title: 'Subtract it, do not move it', skill: 'g9-equations', demo: { tool: 'algtiles', cfg: { left: '5x', right: '2x + 21' } },
        launch: 'Show two solutions of 5x = 2x + 21: Sam writes 7x = 21, x = 3; Noor writes 3x = 21, x = 7. Ask who is right.',
        steps: ['Substitute both answers into the first line: only 7 works.', 'With tiles, take x from both sides twice: the line 3x = 21 appears with "subtract 2x from both sides".', 'Repeat with −3x = 12: split into groups, then take the opposite: x = −4.'],
        talk: ['What did Sam do with the 2x?', 'Why does "move it over and change the sign" cause mistakes?'],
        listen: 'Listen for "subtract 2x from both sides". Students who say 7x moved the term without changing the equation.' },
      'g9-special': { title: 'When x disappears', skill: 'g9-equations', demo: { tool: 'algtiles', cfg: { left: '2x + 1', right: '2x + 5' } },
        launch: 'Write 2x + 1 = 2x + 5 and 2(x + 3) = 2x + 6. Ask: "Solve each one. What happens?"',
        steps: ['Subtract 2x from both sides of the first: 1 = 5, false for every x. No solution.', 'Distribute the second, subtract 2x: 6 = 6, true for every x. Every number is a solution.', 'Try x = 0 in the first equation: 1 is not 5, so x = 0 is not a solution.'],
        talk: ['Why is "x = 0" wrong for the first equation?', 'Make up an equation with no solution.'],
        listen: 'Listen for "no value works" and "every value works". Students who write x = 0 read the vanished x as zero.' }
    },
    fb: {
      right: [S('Correct.'), S('Yes, that is right.'), S('Well done.')],
      tryAgain: S('Not quite. Have another go.'),
      onePlace: S('Check one step at a time.'),
      reveal: S('Not this time. Here is the answer. Take a look.'),
      supportNext: S('Not this time. Here is the answer. Next, we will look at it with tiles.'),
      showMe: S('Here is one way. Take a look.'),
      slip: S('That looks like a small slip. Here is the answer. Try another one.'),
      dialHint: S('Not quite. Write each step as a new equation and check it.'),
      solveHint: S('Not quite.'),
      probeThanks: S('Thanks. That helps me see your thinking.'),
      noteTry: S('Try another word.'), notesDone: S('Your notes are complete.'),
      finished: S('Finished. Here is what you showed.'),
      timeUp: S('Time is up for today. Your work is saved.'),
      retainIntro: S('Welcome back. A few questions to see what you remember.')
    },
    parts: [
      /* 1. challenge: before any teaching */
      { key: 'challenge', screens: [
        { kind: 'choose', predict: true, fig: card([['Plan A', '50 SAR to join, then 20 SAR a month'], ['Plan B', 'No joining fee, 30 SAR a month']]),
          say: T('A gym near AISR has two plans. After how many months do they cost the same?'), choices: ['Fewer than 3 months', 'About 5 months', 'More than 10 months'], after: T('An equation will tell us exactly. We will come back to it.') }
      ] },
      /* 2. explore: what = means (positive amounts on a balance), then the balance with tiles */
      { key: 'explore', screens: [
        { kind: 'tool', tool: 'eqbalance', cfg: { left: 'x + 5', right: '12', unknown: 'x' }, example: { answer: 7 }, goal: function (st) { return st.balanced; },
          say: T('A balance is level only when both sides have the same value. What must x be for x + 5 to balance 12? Type it into the box.'), goalSay: T('Level: 7 + 5 has the same value as 12. That is what = means.') },
        { kind: 'tool', tool: 'algtiles', cfg: { skin: 'balance', left: '3x + 2', right: 'x + 8' }, example: { moves: ['-x', '-1', '-1', 'div'] }, goal: function (st) { return st.kind === 'one'; },
          say: T('Each x tile is the same unknown weight. 3x + 2 balances x + 8. Take the same thing off both pans until one x is on its own.'), goalSay: T('x = 3. Each move kept the pans level, and each one wrote a line of algebra.') },
        { kind: 'talk', fig: tiles('x + 5', '2', 'balance'), say: T('Now try x + 5 = 2 on a balance. You cannot take 5 off the right pan: it only has 2, and no pan holds −3. This is where the balance stops working. Tiles can show negative amounts.') }
      ] },
      /* 3. discover: tiles with negatives and zero pairs */
      { key: 'discover', screens: [
        { kind: 'tool', ev: 'visual', claim: 'inverse', tool: 'algtiles', cfg: { left: '2x - 3', right: '7' }, example: { moves: ['+1', '+1', '+1', 'div'] }, goal: function (st) { return st.kind === 'one'; },
          say: T('A red tile is negative: −1 or −x. A tile and its opposite make zero, a zero pair. Solve 2x − 3 = 7: add 1 to both sides until the −1 tiles are gone, then split.'), goalSay: T('x = 5. Adding 3 to both sides cancelled the −3. Nothing was "moved over".') },
        { kind: 'choose', ev: 'visual', claim: 'justify', fig: eqFig('5x + 4', '2x + 13'), say: T('Which line correctly follows 5x + 4 = 2x + 13?'), choices: ['3x + 4 = 13', '7x + 4 = 13', '3x = 13'], ans: 0,
          hint: T('Subtract 2x from both sides. What is left on each side?'), right: T('Yes: subtract 2x from both sides.'), note: 'Each new line must be an [equivalent|shorter|simpler] equation: do the same thing to both sides.' },
        { kind: 'choose', ev: 'visual', claim: 'justify', say: T('Always, sometimes or never? Subtracting the same amount from both sides of an equation keeps the same solution.'), choices: ['Always', 'Sometimes', 'Never'], ans: 0,
          hint: T('If both sides were equal before, are they still equal after?'), right: T('Always. Equal amounts minus the same amount are still equal.'), note: 'Doing the same to both sides keeps [the same solution|the same numbers|the same sign].' }
      ] },
      /* 4. interactive notes */
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'tool', claim: 'distribute', tool: 'algtiles', cfg: { left: '3(x + 2)', right: '15' }, example: { moves: ['dist', '-1', '-1', '-1', '-1', '-1', '-1', 'div'] }, check: function (st) { return st.kind === 'one'; },
          diag: function (st) { return st.note ? null : T('Keep going: one x on its own.'); }, say: T('3(x + 2) = 15 is 3 groups of x + 2. Solve it with the tiles: distribute, or split into 3 groups first.'), done: T('x = 3.'),
          note: 'To remove brackets, multiply [every term inside|only the first term inside|only the last term inside] by the number outside.' },
        { kind: 'choose', claim: 'special', fig: tiles('2x + 1', '2x + 5'), say: T('Subtract 2x from both sides of 2x + 1 = 2x + 5 and you get 1 = 5. What does that tell you?'), choices: ['No value of x makes it true', 'x = 0', 'Every value of x works'], ans: 0,
          hint: T('Is 1 = 5 ever true?'), right: T('Right. No solution.'), note: 'If the x terms cancel and a false statement is left, there is [no solution|one solution, x = 0|every number as a solution].' },
        { kind: 'choose', claim: 'special', fig: eqFig('2(x + 3)', '2x + 6'), say: T('2(x + 3) = 2x + 6 becomes 6 = 6. What does that tell you?'), choices: ['Every value of x works', 'x = 6', 'No solution'], ans: 0,
          hint: T('Is 6 = 6 ever false?'), right: T('Right. Every number is a solution.'), note: 'If the x terms cancel and a true statement is left, [every number is a solution|x = 0|there is no solution].' },
        { kind: 'mynotes', ev: null, say: T('Now write your notes. Choose the missing words.') }
      ] },
      /* 5. guided: with tiles, correct and incorrect examples, two ways */
      { key: 'guided', groups: ['model', 'mistake', 'twoways'], bank: [
        { group: 'model', dim: 'procedure', claim: 'both', screens: [tileTask('model', '4x + 1', 'x + 10', ['-x', '-1', 'div'], 'Use the tiles: 4x + 1 = x + 10.', { ev: 'guided', claim: 'both' })] },
        { group: 'model', dim: 'procedure', claim: 'distribute', screens: [tileTask('model', '3(x − 1)', 'x + 7', ['dist', '-x', '+1', '+1', '+1', 'div'], 'Use the tiles: 3(x − 1) = x + 7.', { ev: 'guided', claim: 'distribute' })] },
        { group: 'mistake', dim: 'concept', claim: 'both', screens: [
          { kind: 'choose', ev: 'guided', fig: compare({ name: 'Sam', lines: ['5x = 2x + 21', '7x = 21', 'x = 3'] }, { name: 'Noor', lines: ['5x = 2x + 21', '3x = 21', 'x = 7'] }), say: T('Sam and Noor solve 5x = 2x + 21. Who is right? Substitute to check.'), choices: ['Sam', 'Noor', 'Both'], ans: 1,
            data: { n: 7, wrongN: 3 }, hint: T('Try x = 3 in 5x = 2x + 21: is 15 equal to 27?'), right: T('Noor. 5 times 7 is 35, and 2 times 7 plus 21 is 35.') },
          { kind: 'choose', ev: 'guided', fig: compare({ name: 'Sam', bad: 1, lines: ['5x = 2x + 21', '7x = 21', 'x = 3'] }, { name: 'Noor', lines: ['5x = 2x + 21', '3x = 21', 'x = 7'] }), say: T('What did Sam do wrong, and why does it matter?'),
            choices: ['He moved 2x across instead of subtracting it from both sides, so the equation changed', 'He divided by the wrong number', 'Nothing: both ways are fine'], ans: 0, hint: T('Where did his 7x come from?'), right: T('Yes. Subtract 2x from both sides: 3x = 21.') }
        ] },
        { group: 'mistake', dim: 'concept', claim: 'distribute', screens: [
          { kind: 'choose', ev: 'guided', fig: compare({ name: 'Omar', lines: ['2(x + 5) = 18', '2x + 5 = 18', 'x = 6.5'] }, { name: 'Lina', lines: ['2(x + 5) = 18', '2x + 10 = 18', 'x = 4'] }), say: T('Omar and Lina solve 2(x + 5) = 18. Who is right?'), choices: ['Omar', 'Lina', 'Both'], ans: 1,
            data: { n: 4, wrongN: 6.5 }, hint: T('Substitute: 2 times (4 + 5) is 18.'), right: T('Lina. 2(4 + 5) = 18.') },
          { kind: 'choose', ev: 'guided', fig: compare({ name: 'Omar', bad: 1, lines: ['2(x + 5) = 18', '2x + 5 = 18', 'x = 6.5'] }, { name: 'Lina', lines: ['2(x + 5) = 18', '2x + 10 = 18', 'x = 4'] }), say: T('What did Omar do?'),
            choices: ['He multiplied only the x by 2, not the 5', 'He subtracted on one side only', 'He divided wrongly'], ans: 0, hint: T('What should 2 times 5 be?'), right: T('Yes. The 2 multiplies every term in the bracket.') }
        ] },
        { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
          { kind: 'choose', ev: 'guided', fig: compare({ name: 'Lina: divide first', lines: ['3(x + 2) = 21', 'x + 2 = 7', 'x = 5'] }, { name: 'Omar: distribute first', lines: ['3(x + 2) = 21', '3x + 6 = 21', '3x = 15', 'x = 5'] }), say: T('Both are correct. Which is shorter here, and why?'),
            choices: ['Lina: 21 splits evenly into 3 groups', 'Omar: you must always distribute first', 'Neither is allowed'], ans: 0, hint: T('Count the steps. Is dividing first allowed?'), right: T('Yes. Dividing both sides by 3 is allowed, and here it is quicker.') }
        ] },
        { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
          { kind: 'choose', ev: 'guided', fig: compare({ name: 'Mei: x on the left', lines: ['2x + 9 = 5x − 3', '−3x + 9 = −3', '−3x = −12', 'x = 4'] }, { name: 'Jonas: x on the right', lines: ['2x + 9 = 5x − 3', '9 = 3x − 3', '12 = 3x', '4 = x'] }), say: T('Mei subtracts 5x from both sides; Jonas subtracts 2x. Who is right?'),
            choices: ['Both: either side works', 'Only Mei', 'Only Jonas'], ans: 0, hint: T('Did they get the same value?'), right: T('Both. Jonas avoids the negative coefficient, so his way has fewer sign traps.') }
        ] }
      ] },
      /* 6. on my own: six kinds; a miss brings a follow-up question, a short lesson and a fresh try */
      { key: 'own', ev: 'independent', adaptive: true, groups: ['equal', 'twostep', 'distribute', 'both', 'special', 'twoways'], bank: [
        boxEq(8, '+', 4, 5), boxEq(15, '-', 6, 4), truth('7 + 6', '20 − 7', 13, 13, 0), whichValue(4, -3, 2, 5, 1), substCheck('Mei', 5, -4, 2, 5, 3, 2),
        support({ group: 'equal', dim: 'concept', claim: 'equal', kind: 'tool', tool: 'eqbalance', cfg: { left: 'x + 6', right: '14', unknown: 'x' }, example: { answer: 8 }, check: function (st) { return st.balanced; }, say: T('Make the balance level: x + 6 = 14. What is x?'), done: T('x = 8: 8 + 6 has the same value as 14.') }), microEqual(),
        lin('twostep', 1, 9, 0, 4), lin('twostep', 3, 4, 0, 19), lin('twostep', 2, -7, 0, 9), lin('twostep', -4, 0, 0, 20), lin('twostep', 5, 6, 0, -14), frac('twostep', 3, 2, 6),
        support(tileTask('twostep', '2x + 5', '11', ['-1', '-1', '-1', '-1', '-1', 'div'], 'Use the tiles: 2x + 5 = 11.')), microInverse(), microNeg(),
        dist('distribute', 2, 4, 18), dist('distribute', 3, -3, 12), dist('distribute', 4, -4, 8),
        Object.assign(lin('distribute', 3, 3, 0, 18, 'like', 'Solve 5x + 3 − 2x = 18. What is x?'), { fig: eqFig('5x + 3 − 2x', '18') }),
        Object.assign(lin('distribute', 3, 10, 0, 22, 'distribute', 'Solve 2(x + 5) + x = 22. What is x?'), { fig: eqFig('2(x + 5) + x', '22') }),
        simplify('6x + 4 − 2x + 1', '4x + 5', 1, ['8x + 5', 'calc-error'], ['9x', 'combine-unlike']),
        support(tileTask('distribute', '2(x + 3)', '14', ['div', '-1', '-1', '-1'], 'Use the tiles: 2(x + 3) = 14. Split into 2 groups, or distribute.')), microDist(), microLike(),
        lin('both', 5, 0, 2, 21), lin('both', 7, -4, 3, 12), lin('both', 2, 9, 5, -3), lin('both', 1, 8, 4, -1), lin('both', 3, 10, 1, 4), lin('both', 6, -5, 2, 7),
        support(tileTask('both', '3x + 2', 'x + 8', ['-x', '-1', '-1', 'div'], 'Use the tiles: 3x + 2 = x + 8.')), microBoth(),
        special('2x + 1', '2x + 5', 'none', 0, 0), special('3(x + 2)', '3x + 6', 'all', 0, 1), special('4x − 3', '2x + 5', 'one', 4, 2), special('5x − 5', '5(x − 1)', 'all', 0, 2), special('6 + 3x', '3x − 2', 'none', 0, 1),
        support(tileTask('special', '2x + 1', '2x + 5', ['-x', '-x'], 'Use the tiles: 2x + 1 = 2x + 5. Take x from both sides.', { claim: 'special', check: function (st) { return st.kind === 'none'; }, done: T('1 = 5 is false for every x: no solution.') })), microSpecial(),
        flexDist(3, 2, 21, 0), flexDist(4, -1, 20, 1), flexSide(2, 9, 5, -3, 2), flexSide(1, 8, 4, -1, 0),
        support(tileTask('twoways', '2(x + 4)', '14', ['div', '-1', '-1', '-1', '-1'], 'Use the tiles: 2(x + 4) = 14. This time split into 2 groups first.', { dim: 'flexible', claim: 'flexible' })), microTwoWays()
      ] },
      /* 7. transfer: write the equation for a situation */
      { key: 'transfer', ev: 'transfer', groups: ['write', 'compare'], bank: [
        story('write', 'A taxi in Riyadh charges 8 SAR, plus 2 SAR for each kilometre. A ride cost 30 SAR. How many kilometres was it?', 11, [30, '-', 8, '÷', 2], detLin(2, 8, 0, 30), card([['Start fee', '8 SAR'], ['Per km', '2 SAR'], ['Total', '30 SAR']])),
        story('write', 'Noura has 40 SAR and saves 15 SAR each week. A graphing calculator costs 145 SAR. After how many weeks can she buy it?', 7, [145, '-', 40, '÷', 15], detLin(15, 40, 0, 145), card([['Has', '40 SAR'], ['Saves', '15 SAR a week'], ['Needs', '145 SAR']])),
        story('compare', 'Gym plan A: 50 SAR to join, then 20 SAR a month. Plan B: 30 SAR a month. After how many months do they cost the same?', 5, [50, '÷', 10], detLin(20, 50, 30, 0), card([['Plan A', '50 + 20m'], ['Plan B', '30m']])),
        story('compare', 'Phone plan A: 35 SAR plus 1 SAR per GB. Plan B: 15 SAR plus 5 SAR per GB. For how many GB do they cost the same?', 5, [35, '-', 15, '÷', 4], detLin(1, 35, 5, 15), card([['Plan A', '35 + g'], ['Plan B', '15 + 5g']])),
        { group: 'compare', claim: 'apply', kind: 'choose', fig: card([['Tank A', '90 L, loses 3 L a minute'], ['Tank B', '60 L, loses 3 L a minute']]), say: T('Two water tanks leak. When will they hold the same amount?'),
          choices: ['After 10 minutes', 'Never: 90 − 3m = 60 − 3m has no solution', 'At m = 0'], ans: 1, detect: function (i) { return i === 2 ? ['no-solution-as-zero'] : ['calc-error']; } }
      ] }
    ]
  });
})();
