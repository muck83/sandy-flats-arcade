/* Skill: Complete the square: vertex form and solving (oa-complete-square). Algebra 1 extension (past the MAP map).
   Built for the Sandy Flats skill engine (warmup-engine.js) with the shared helper skills/x-plot.js: fill-in notes with
   an area-model manipulative (an x-by-x square and two strips of b/2 for x² + bx; the missing corner (b/2)² that
   completes the square is shown dashed until "Fill the corner" is pressed), guided practice in decide / do steps, then
   On your own. level 1: solve x² + bx + c = 0 by completing the square. level 2: rewrite y = x² + bx + c in vertex form.
   level 3 (stretch): a leading coefficient a ≠ 1: factor it out first, then complete the square.
   Every answer is computed, then checked a second, independent way (expanding the result back out / substituting). */
(function () {
  'use strict';
  var ID = 'oa-complete-square', SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; }, XP = window.SFA_XPLOT;
  if (!XP) return;
  var N = XP.N, P = XP.P, num = XP.num, others = XP.others, mc = XP.mc, close = XP.close;
  var v = function (s) { return '<i class="mv">' + s + '</i>'; }, X = v('x'), Y = v('y'), X2 = X + '<sup>2</sup>';
  function eq(h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; }
  function lin(b) { return b ? (b < 0 ? ' − ' : ' + ') + (Math.abs(b) === 1 ? '' : num(Math.abs(b))) + X : ''; }
  function con(c) { return c ? (c < 0 ? ' − ' : ' + ') + num(Math.abs(c)) : ''; }
  function ca(a) { return a === 1 ? '' : a === -1 ? '−' : num(a); }
  function quad(a, b, c) { return ca(a) + X2 + lin(b) + con(c); }
  function sq(h) { return h === 0 ? X2 : '(' + X + (h < 0 ? ' − ' + num(-h) : ' + ' + num(h)) + ')<sup>2</sup>'; }   // (x + h)²
  function esc(s) { return String(s).replace(/</g, '&lt;'); }

  /* ---------------- the manipulative: the area model for x² + bx ----------------
     cfg: { b (even, 2–10), fill (corner filled) }. still: hidden. */
  function draw(st) {
    var b = st.b, hb = b / 2, U = 15, S = 150, W = S + hb * U, o = [], Pd = 30;
    o.push('<svg class="xp-svg" viewBox="0 0 ' + (W + 2 * Pd) + ' ' + (W + 2 * Pd) + '" role="img" aria-label="An x by x square with two strips of ' + hb + ' by x and a corner of ' + hb + ' by ' + hb + (st.fill ? ', filled in.' : ', missing.') + '">');
    o.push('<rect x="' + Pd + '" y="' + Pd + '" width="' + S + '" height="' + S + '" style="fill:rgba(15,118,110,.18);stroke:#0F766E;stroke-width:2.5"/>');
    o.push('<rect x="' + (Pd + S) + '" y="' + Pd + '" width="' + hb * U + '" height="' + S + '" style="fill:rgba(109,40,217,.18);stroke:#6D28D9;stroke-width:2.5"/>');
    o.push('<rect x="' + Pd + '" y="' + (Pd + S) + '" width="' + S + '" height="' + hb * U + '" style="fill:rgba(109,40,217,.18);stroke:#6D28D9;stroke-width:2.5"/>');
    o.push('<rect x="' + (Pd + S) + '" y="' + (Pd + S) + '" width="' + hb * U + '" height="' + hb * U + '" style="fill:' + (st.fill ? 'rgba(181,64,11,.35)' : 'none') + ';stroke:#B5400B;stroke-width:2.5' + (st.fill ? '' : ';stroke-dasharray:6 5') + '"/>');
    var T = function (x, y, t, c) { o.push('<text class="xp-t xp-d' + c + '" x="' + x + '" y="' + y + '" text-anchor="middle">' + esc(t) + '</text>'); };
    T(Pd + S / 2, Pd + S / 2 + 5, 'x²', '1'); T(Pd + S + hb * U / 2, Pd + S / 2 + 5, hb + 'x', '2'); T(Pd + S / 2, Pd + S + hb * U / 2 + 5, hb + 'x', '2');
    T(Pd + S + hb * U / 2, Pd + S + hb * U / 2 + 5, st.fill ? String(hb * hb) : '?', '3');
    T(Pd + S / 2, Pd - 8, 'x', '5'); T(Pd + S + hb * U / 2, Pd - 8, String(hb), '5'); T(Pd - 12, Pd + S / 2 + 5, 'x', '5'); T(Pd - 12, Pd + S + hb * U / 2 + 5, String(hb), '5');
    o.push('</svg>');
    return { svg: o.join(''), read: X2 + ' + ' + b + X + ' is a square with two strips of ' + hb + X + ' (half of ' + b + X + ' each). ' + (st.fill ? 'Add the corner ' + hb + ' × ' + hb + ' = <span class="xp-rise">' + hb * hb + '</span>: ' + X2 + ' + ' + b + X + ' + ' + hb * hb + ' = ' + sq(hb) + ', a perfect square.' : 'The corner is missing: what fills it?') };
  }
  function manip(cfg) { cfg = cfg || {}; return XP.live(cfg, { b: cfg.b || 6, fill: !!cfg.fill }, [{ key: 'b', label: 'b =', lo: 2, hi: 10, step: 2 }, { key: 'fill', opts: [[false, 'Corner empty'], [true, 'Fill the corner']] }], draw); }

  /* ---------------- the problems ---------------- */
  function gen(level, R) {
    if (level === 1) {
      var h = R.pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]), d = R.i(1, 6), b = 2 * h, c = h * h - d * d, add = h * h, rhs = d * d, z1 = -h - d, z2 = -h + d;
      if (c === 0) { d += 1; c = h * h - d * d; rhs = d * d; z1 = -h - d; z2 = -h + d; }
      return {
        q: 'Solve ' + quad(1, b, c) + ' = 0 by completing the square.',
        steps: [
          { kind: 'decide', key: 'cs-move', type: 'mc', q: 'First, move the constant: which equation comes next?', choices: [X2 + lin(b) + ' = ' + N(-c), X2 + lin(b) + ' = ' + N(c), X2 + ' = ' + N(-c) + lin(-b)], ans: 0,
            trap: [{ choice: 1, say: (c < 0 ? 'Adding ' + (-c) : 'Subtracting ' + c) + ' on both sides changes its sign on the right.' }, { choice: 2, say: 'Keep the ' + X2 + ' and ' + X + ' terms together on the left: they are the square and its strips.' }], hint: (c < 0 ? 'Add ' + (-c) : 'Subtract ' + c) + ' on both sides.', why: eq(X2 + lin(b) + ' = ' + N(-c)) },
          { kind: 'do', type: 'num', lab: 'Add', q: 'What number completes the square ' + X2 + lin(b) + ' + ?', ans: [add], hint: 'Half of ' + N(b) + ' is ' + N(h) + '. Square it.', why: eq('(' + N(b) + ' ÷ 2)<sup>2</sup> = ' + P(h) + '<sup>2</sup> = ' + add),
            trap: { v: others(add, [Math.abs(b), b * b, h]), say: 'Halve ' + v('b') + ', then square: (' + N(b) + ' ÷ 2)<sup>2</sup>.' } },
          { kind: 'do', type: 'num', lab: sq(h) + ' =', q: 'Add ' + add + ' to <b>both</b> sides: ' + sq(h) + ' = ?', ans: [rhs], hint: N(-c) + ' + ' + add + '.', why: eq(X2 + lin(b) + ' + ' + add + ' = ' + N(-c) + ' + ' + add) + eq(sq(h) + ' = ' + rhs),
            trap: { v: others(rhs, [-c, -c - add]), say: 'Whatever you add on the left, add on the right too: ' + N(-c) + ' + ' + add + '.' } },
          { kind: 'do', type: 'num', final: 1, anyOrder: true, lab: X + ' =', q: 'Take square roots (±) and solve.', ans: [z1, z2], hint: X + (h < 0 ? ' − ' + (-h) : ' + ' + h) + ' = ±' + d + '.', why: eq(X + (h < 0 ? ' − ' + (-h) : ' + ' + h) + ' = ±' + d) + eq(X + ' = ' + N(-h) + ' + ' + d + ' = ' + N(z2) + '&nbsp; or &nbsp;' + X + ' = ' + N(-h) + ' − ' + d + ' = ' + N(z1)),
            trap: { v: others(z1, [h - d, -z1]).concat(others(z2, [h + d, -z2])), say: 'From ' + X + (h < 0 ? ' − ' + (-h) : ' + ' + h) + ' = ±' + d + ', ' + (h < 0 ? 'add ' + (-h) : 'subtract ' + h) + ': both the + and the − root.' } }
        ],
        verify: function () { return z1 * z1 + b * z1 + c === 0 && z2 * z2 + b * z2 + c === 0 && (z1 + h) * (z1 + h) === rhs; }
      };
    }
    if (level === 2) {
      var h2 = R.pick([-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6]), k2 = R.pick([-9, -8, -7, -6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7, 8, 9]), b2 = 2 * h2, c2 = h2 * h2 + k2;
      var vx = mc(R, [[Y + ' = ' + sq(h2) + con(k2), null], [Y + ' = ' + sq(-h2) + con(k2), 'Half of ' + N(b2) + ' is ' + N(h2) + ': the bracket is ' + sq(h2).replace('<sup>2</sup>', '') + '.'], [Y + ' = ' + sq(h2) + con(c2 + h2 * h2), 'You <b>added</b> ' + h2 * h2 + ' to complete the square, so take it away again: ' + N(c2) + ' − ' + h2 * h2 + '.']],
        { kind: 'do', key: 'cs-vform', q: 'Which is ' + Y + ' = ' + quad(1, b2, c2) + ' in vertex form?', hint: Y + ' = (' + X2 + lin(b2) + ' + ' + h2 * h2 + ')' + con(c2) + ' − ' + h2 * h2 + '.', why: eq(Y + ' = ' + X2 + lin(b2) + ' + ' + h2 * h2 + con(c2) + ' − ' + h2 * h2) + eq(Y + ' = ' + sq(h2) + con(k2)) });
      return {
        q: 'Write ' + Y + ' = ' + quad(1, b2, c2) + ' in vertex form ' + Y + ' = (' + X + ' − ' + v('h') + ')<sup>2</sup> + ' + v('k') + ' and give its vertex.',
        steps: [
          { kind: 'do', type: 'num', lab: 'Add and subtract', q: 'What number completes the square ' + X2 + lin(b2) + ' + ?', ans: [h2 * h2], hint: '(' + N(b2) + ' ÷ 2)<sup>2</sup>.', why: eq('(' + N(b2) + ' ÷ 2)<sup>2</sup> = ' + h2 * h2), trap: { v: others(h2 * h2, [Math.abs(b2), b2 * b2]), say: 'Halve ' + N(b2) + ' first, then square.' } },
          { kind: 'decide', key: 'cs-bal', type: 'mc', q: 'This time there is no "= 0" to add to both sides. How do you keep ' + Y + ' the same?', choices: ['Add ' + h2 * h2 + ' and subtract ' + h2 * h2 + ' on the same side', 'Just add ' + h2 * h2, 'Multiply by ' + h2 * h2], ans: 0,
            trap: [{ choice: 1, say: 'Adding ' + h2 * h2 + ' alone changes the function. Adding and subtracting it adds 0.' }], hint: 'Adding 0 changes nothing: ' + h2 * h2 + ' − ' + h2 * h2 + ' = 0.', why: eq(Y + ' = ' + X2 + lin(b2) + ' + ' + h2 * h2 + ' − ' + h2 * h2 + con(c2)) },
          vx,
          { kind: 'do', type: 'num', final: 1, lab: 'Vertex (' + X + ', ' + Y + ') =', q: 'What is the vertex?', ans: [-h2, k2], hint: sq(h2) + ' is 0 when ' + X + ' = ' + N(-h2) + '.', why: eq('Vertex (' + N(-h2) + ', ' + N(k2) + ')') + 'Check: ' + Y + '(' + N(-h2) + ') = ' + P(-h2) + '<sup>2</sup>' + (b2 < 0 ? ' − ' : ' + ') + Math.abs(b2) + ' × ' + P(-h2) + con(c2) + ' = ' + N(k2) + ' ✓',
            trap: { v: others(-h2, [h2]).concat(others(k2, [c2])), say: '(' + X + (h2 < 0 ? ' − ' + (-h2) : ' + ' + h2) + ')<sup>2</sup> means ' + v('h') + ' = ' + N(-h2) + '; ' + v('k') + ' is what is left after the square.' } }
        ],
        verify: function () { var f = function (x) { return x * x + b2 * x + c2; }; return f(-h2) === k2 && f(-h2 + 3) === 9 + k2 && vx.choices[vx.ans] === Y + ' = ' + sq(h2) + con(k2); }
      };
    }
    // level 3: a ≠ 1
    var a3 = R.pick([2, 3, -2, -1]), h3 = R.pick([-4, -3, -2, -1, 1, 2, 3, 4]), k3 = R.i(-9, 9), b3 = 2 * a3 * h3, c3 = a3 * h3 * h3 + k3, inner = 2 * h3;
    return {
      q: 'Write ' + Y + ' = ' + quad(a3, b3, c3) + ' in vertex form by completing the square, and give the vertex.',
      steps: [
        { kind: 'decide', key: 'cs-fact', type: 'mc', q: 'With ' + N(a3) + ' in front of ' + X2 + ', what do you do first?', choices: ['Factor ' + N(a3) + ' out of the ' + X2 + ' and ' + X + ' terms: ' + Y + ' = ' + ca(a3) + '(' + X2 + lin(inner) + ')' + con(c3), 'Divide everything by ' + N(a3), 'Complete the square of ' + quad(a3, b3, 0) + ' as it is'], ans: 0,
          trap: [{ choice: 1, say: 'Dividing would change ' + Y + '. You can only do that in an equation set to 0.' }, { choice: 2, say: 'The square trick needs ' + X2 + ' on its own inside the bracket.' }], hint: 'Get a plain ' + X2 + ' inside a bracket.', why: eq(Y + ' = ' + ca(a3) + '(' + X2 + lin(inner) + ')' + con(c3)) },
        { kind: 'do', type: 'num', lab: 'Inside, add', q: 'Inside the bracket, what completes the square ' + X2 + lin(inner) + ' + ?', ans: [h3 * h3], hint: '(' + N(inner) + ' ÷ 2)<sup>2</sup>.', why: eq('(' + N(inner) + ' ÷ 2)<sup>2</sup> = ' + h3 * h3), trap: { v: others(h3 * h3, [(b3 / 2) * (b3 / 2), Math.abs(inner)]), say: 'Use the ' + X + '-coefficient <b>inside</b> the bracket, ' + N(inner) + ', not ' + N(b3) + '.' } },
        { kind: 'do', type: 'num', lab: 'Really added', q: 'Adding ' + h3 * h3 + ' inside the bracket adds how much to ' + Y + '? (It is multiplied by ' + N(a3) + '.)', ans: [a3 * h3 * h3], hint: N(a3) + ' × ' + h3 * h3 + '.', why: eq(N(a3) + ' × ' + h3 * h3 + ' = ' + N(a3 * h3 * h3)) + 'So subtract ' + N(a3 * h3 * h3) + ' outside to balance it.', trap: { v: others(a3 * h3 * h3, [h3 * h3]), say: 'The bracket is multiplied by ' + N(a3) + ', so you really added ' + N(a3) + ' × ' + h3 * h3 + '.' } },
        { kind: 'do', type: 'num', final: 1, lab: v('k') + ' =', q: Y + ' = ' + ca(a3) + sq(h3) + ' + ' + v('k') + '. What is ' + v('k') + '?', ans: [k3], hint: N(c3) + ' − ' + P(a3 * h3 * h3) + '.', why: eq(Y + ' = ' + ca(a3) + '(' + X2 + lin(inner) + ' + ' + h3 * h3 + ')' + con(c3) + ' − ' + P(a3 * h3 * h3)) + eq(Y + ' = ' + ca(a3) + sq(h3) + con(k3)),
          trap: { v: others(k3, [c3 - h3 * h3, c3 + a3 * h3 * h3]), say: 'Take away what you really added: ' + N(a3) + ' × ' + h3 * h3 + ' = ' + N(a3 * h3 * h3) + '.' } },
        { kind: 'do', type: 'num', final: 1, lab: 'Vertex (' + X + ', ' + Y + ') =', q: 'What is the vertex?', ans: [-h3, k3], hint: sq(h3) + ' is 0 when ' + X + ' = ' + N(-h3) + '.', why: eq('Vertex (' + N(-h3) + ', ' + N(k3) + ')') + 'Check with ' + X + ' = −' + v('b') + ' ÷ 2' + v('a') + ': ' + N(-b3) + ' ÷ ' + N(2 * a3) + ' = ' + N(-h3) + ' ✓', trap: { v: others(-h3, [h3]), say: 'The sign flips: (' + X + (h3 < 0 ? ' − ' + (-h3) : ' + ' + h3) + ') is 0 at ' + X + ' = ' + N(-h3) + '.' } }
      ],
      verify: function () { var f = function (x) { return a3 * x * x + b3 * x + c3; }; return f(-h3) === k3 && f(1) === a3 * (1 + h3) * (1 + h3) + k3 && -b3 / (2 * a3) === -h3; }
    };
  }

  SK[ID] = {
    id: ID, area: 'OA', name: 'Complete the square', full: 'Complete the square: vertex form and solving',
    manip: manip, gen: function (level, R) { var p = gen(level, R); p.steps.forEach(function (s) { if (s.why) s.why = '<div>' + s.why + '</div>'; }); return p; },
    hook: {
      q: X2 + ' + 6' + X + ' + ? is a perfect square, like (' + X + ' + something)<sup>2</sup>. What number goes in the gap?',
      choices: ['9', '6', '36'], ans: 0,
      after: '(' + X + ' + 3)<sup>2</sup> = ' + X2 + ' + 6' + X + ' + 9. Half of 6 is 3, and 3<sup>2</sup> = 9. Adding that one number turns any ' + X2 + ' + ' + v('b') + X + ' into a square: that is <b>completing the square</b>.'
    },
    notes: [
      { text: X2 + ' + 6' + X + ' as areas: an ' + X + '-by-' + X + ' square and 6' + X + ' split into two strips of 3' + X + '. Set ' + v('b') + ' = 6 and fill the corner.',
        manip: { b: 4, fill: false }, blank: { type: 'manip', check: function (s) { return s.b === 6 && s.fill; }, ans: 'b = 6, corner filled', fill: function (m) { m.set({ b: 6, fill: true }); }, no: 'Set b to 6, then press "Fill the corner".' },
        keep: 'Split ' + v('b') + X + ' into two strips of ' + XP.fr(v('b'), '2') + X + '. The missing corner is ' + XP.fr(v('b'), '2') + ' × ' + XP.fr(v('b'), '2') + '.' },
      { text: 'The corner for ' + X2 + ' + 6' + X + ' is 3 × 3.',
        blank: { type: 'type', text: X2 + ' + 6' + X + ' + {{0}} = (' + X + ' + 3)<sup>2</sup>', ans: [9], no: '3 × 3.' },
        keep: '<div class="eqbox">add (' + XP.fr(v('b'), '2') + ')<sup>2</sup>: ' + X2 + ' + ' + v('b') + X + ' + (' + XP.fr(v('b'), '2') + ')<sup>2</sup> = (' + X + ' + ' + XP.fr(v('b'), '2') + ')<sup>2</sup></div>' },
      { text: 'For ' + X2 + ' − 10' + X + ', half of −10 is −5. What completes the square?',
        blank: { type: 'type', text: X2 + ' − 10' + X + ' + {{0}} = (' + X + ' − 5)<sup>2</sup>', ans: [25], no: '(−5)<sup>2</sup> = 25: always positive.' },
        keep: 'The number you add is always positive: (−5)<sup>2</sup> = {{0}}.' },
      { text: 'Solve ' + X2 + ' + 6' + X + ' = 7. Add 9 to both sides: (' + X + ' + 3)<sup>2</sup> = 16. So ' + X + ' + 3 = ±4.',
        blank: { type: 'choose', choices: [X + ' = 1 or ' + X + ' = −7', X + ' = 1 only', X + ' = 7 or ' + X + ' = −1'], ans: 0, no: '−3 + 4 and −3 − 4.' },
        keep: 'Solve: move the constant, add (' + XP.fr(v('b'), '2') + ')<sup>2</sup> to <b>both</b> sides, take ± square roots.' },
      { text: 'Vertex form: ' + Y + ' = ' + X2 + ' + 6' + X + ' + 5 = (' + X2 + ' + 6' + X + ' + 9) + 5 − 9. What is it?',
        blank: { type: 'choose', choices: [Y + ' = (' + X + ' + 3)<sup>2</sup> − 4', Y + ' = (' + X + ' + 3)<sup>2</sup> + 14', Y + ' = (' + X + ' − 3)<sup>2</sup> − 4'], ans: 0, no: '5 − 9 = −4, and half of +6 is +3.' },
        keep: 'For a function, add <b>and subtract</b> the same number: ' + Y + ' = (' + X + ' + 3)<sup>2</sup> − 4, vertex (−3, −4).' },
      { text: 'Trap: with ' + Y + ' = 2' + X2 + ' + 12' + X + ' + 1, first factor out the 2: ' + Y + ' = 2(' + X2 + ' + 6' + X + ') + 1. Adding 9 inside the bracket really adds…',
        blank: { type: 'type', text: '2 × 9 = {{0}}', ans: [18], no: 'The bracket is doubled.' },
        keep: 'With ' + v('a') + ' ≠ 1: factor ' + v('a') + ' out, complete the square inside, and subtract ' + v('a') + ' × (what you added) outside.' }
    ],
    example: {
      q: 'Write ' + Y + ' = ' + X2 + ' − 8' + X + ' + 3 in vertex form.',
      steps: [
        { type: 'num', q: 'What completes ' + X2 + ' − 8' + X + '?', ans: [16] },
        { type: 'mc', q: 'Vertex form?', choices: [Y + ' = (' + X + ' − 4)<sup>2</sup> − 13', Y + ' = (' + X + ' − 4)<sup>2</sup> + 19', Y + ' = (' + X + ' + 4)<sup>2</sup> − 13'], ans: 0 },
        { type: 'num', q: 'Vertex?', ans: [4, -13] }
      ],
      whys: ['(−8 ÷ 2)<sup>2</sup> = 16.', eq(Y + ' = (' + X2 + ' − 8' + X + ' + 16) + 3 − 16') + eq(Y + ' = (' + X + ' − 4)<sup>2</sup> − 13'), 'Vertex (4, −13), a minimum.']
    },
    summaryTitle: 'Complete the square'
  };
})();
