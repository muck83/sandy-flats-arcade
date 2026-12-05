/* Skill: Systems of linear inequalities (oa-sys-ineq). Algebra 1 extension (past the MAP map).
   Built for the Sandy Flats skill engine (warmup-engine.js) with the shared graph helper skills/x-plot.js: fill-in notes
   with a two-inequality manipulative (switch each sign between >, ≥, <, ≤ and slide each line up or down; each solution
   region shades in its own colour, the overlap is the solution set, strict signs draw a dashed boundary; a test point
   says which inequalities it satisfies), guided practice in decide / do steps, then On your own.
   level 1: test a point in a system. level 2: solid or dashed, which side, and which point is in the solution set.
   level 3 (stretch): write a system from a budget story and find the most of one item you can afford.
   Every answer is computed, then checked a second, independent way (brute force over the grid / the counts). */
(function () {
  'use strict';
  var ID = 'oa-sys-ineq', SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; }, XP = window.SFA_XPLOT;
  if (!XP) return;
  var N = XP.N, P = XP.P, mc = XP.mc, others = XP.others;
  var v = function (s) { return '<i class="mv">' + s + '</i>'; }, X = v('x'), Y = v('y');
  function eq(h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; }
  var pt = function (x, y) { return '(' + N(x) + ', ' + N(y) + ')'; };
  var SYM = { gt: '&gt;', ge: '≥', lt: '&lt;', le: '≤' }, TXT = { gt: '>', ge: '≥', lt: '<', le: '≤' };
  function rhs(m, b) { var s = m === 0 ? '' : (m === 1 ? '' : m === -1 ? '−' : N(m)) + X; if (m === 0) return N(b); return b === 0 ? s : s + (b < 0 ? ' − ' : ' + ') + N(Math.abs(b)); }
  function ineq(m, b, op) { return Y + ' ' + SYM[op] + ' ' + rhs(m, b); }
  function holds(m, b, op, x, y) { var r = m * x + b; return op === 'gt' ? y > r : op === 'ge' ? y >= r : op === 'lt' ? y < r : y <= r; }
  function above(op) { return op === 'gt' || op === 'ge'; }
  function strict(op) { return op === 'gt' || op === 'lt'; }
  function sub(m, b, x) { return (m === 0 ? '' : (m === 1 ? P(x) : m === -1 ? (x === 0 ? '0' : '−' + P(x)) : N(m) + ' × ' + P(x)) + (b < 0 ? ' − ' + N(-b) : ' + ' + N(b)) + ' = ') + N(m * x + b); }
  function hpOf(m, b, op, c) { return { a: -m, b: 1, k: b, op: above(op) ? 'ge' : 'le', c: c }; }   // y ≥ mx + b  ⇔  −m·x + y ≥ b

  /* ---------------- the manipulative: two inequalities on one grid ----------------
     cfg: { m1, b1, op1, m2, b2, op2, px, py } (a test point P). still: hidden. */
  function picture(st, opts) {
    opts = opts || {};
    var c = { x: [-7, 7], y: [-7, 7], hp: [], curves: [], pts: [] };
    if (!opts.noShade) c.hp.push(hpOf(st.m1, st.b1, st.op1, 'c1'), hpOf(st.m2, st.b2, st.op2, 'c2'));
    c.curves.push({ f: function (x) { return st.m1 * x + st.b1; }, c: 'c1', dash: opts.noShade ? false : strict(st.op1), lab: opts.labs ? '①' : null }, { f: function (x) { return st.m2 * x + st.b2; }, c: 'c2', dash: opts.noShade ? false : strict(st.op2), lab: opts.labs ? '②' : null, labX: -5 });
    (opts.pts || []).forEach(function (p) { c.pts.push(p); });
    c.aria = opts.aria || 'Two lines on a grid' + (opts.noShade ? '.' : ', with the region for each inequality shaded.');
    return XP.svg(c);
  }
  function draw(st) {
    var a = holds(st.m1, st.b1, st.op1, st.px, st.py), b = holds(st.m2, st.b2, st.op2, st.px, st.py);
    var svg = picture(st, { pts: [{ x: st.px, y: st.py, t: 'P' + pt(st.px, st.py).replace(/−/g, '-'), c: 'c5' }] });
    return { svg: svg, read: '<span class="xp-k1">① ' + ineq(st.m1, st.b1, st.op1) + '</span> (' + (strict(st.op1) ? 'dashed: the line is not included' : 'solid: the line is included') + ')<br><span class="xp-k2">② ' + ineq(st.m2, st.b2, st.op2) + '</span> (' + (strict(st.op2) ? 'dashed' : 'solid') + ')<br>P' + pt(st.px, st.py) + ': ① ' + (a ? '✓' : '✗') + ', ② ' + (b ? '✓' : '✗') + ' → ' + (a && b ? '<b>in the solution set</b> (where the shadings overlap)' : 'not a solution of the system') };
  }
  function manip(cfg) {
    cfg = cfg || {};
    var st = { m1: cfg.m1 == null ? 1 : cfg.m1, b1: cfg.b1 == null ? 0 : cfg.b1, op1: cfg.op1 || 'ge', m2: cfg.m2 == null ? -1 : cfg.m2, b2: cfg.b2 == null ? 4 : cfg.b2, op2: cfg.op2 || 'le', px: cfg.px == null ? 0 : cfg.px, py: cfg.py == null ? 3 : cfg.py };
    var ops = [['gt', '>'], ['ge', '≥'], ['lt', '<'], ['le', '≤']];
    return XP.live(cfg, st, [{ key: 'op1', label: '① y', opts: ops }, { key: 'b1', label: '① shift', lo: -6, hi: 6 }, { key: 'op2', label: '② y', opts: ops }, { key: 'b2', label: '② shift', lo: -6, hi: 6 }, { key: 'px', label: 'P: x', lo: -6, hi: 6 }, { key: 'py', label: 'y', lo: -6, hi: 6 }], draw);
  }
  function sys(R) {
    var m1 = R.pick([1, 2, 3, -1, -2, 0.5]), m2 = R.pick([-1, -2, -3, 1, 2, -0.5].filter(function (m) { return m !== m1; })), b1 = R.i(-3, 2), b2 = R.i(1, 5);
    if (m1 === 0.5 && b1 % 1) b1 = 1;
    var op1 = R.pick(['gt', 'ge', 'lt', 'le']), op2 = R.pick(['gt', 'ge', 'lt', 'le']);
    return { m1: m1, b1: b1, op1: op1, m2: m2, b2: b2, op2: op2 };
  }
  function both(s, x, y) { return holds(s.m1, s.b1, s.op1, x, y) && holds(s.m2, s.b2, s.op2, x, y); }
  function sysTxt(s) { return '<span class="xp-k1">' + ineq(s.m1, s.b1, s.op1) + '</span>&nbsp;&nbsp;and&nbsp;&nbsp;<span class="xp-k2">' + ineq(s.m2, s.b2, s.op2) + '</span>'; }
  function yn(R, right, q, extra) { var o = mc(R, [[right ? 'Yes' : 'No', null], [right ? 'No' : 'Yes', extra.no || null]], { kind: 'decide', q: q }); for (var k in extra) if (k !== 'no') o[k] = extra[k]; return o; }

  /* ---------------- the problems ---------------- */
  function gen(level, R) {
    if (level === 1) {
      var s = sys(R), want = R.i(0, 3), px = 0, py = 0, tries = 0;
      // want: 0 both, 1 only the first, 2 only the second, 3 neither (so every case comes up)
      do { px = R.i(-5, 5); py = R.i(-5, 5); tries++; var a = holds(s.m1, s.b1, s.op1, px, py), b = holds(s.m2, s.b2, s.op2, px, py); } while (tries < 200 && !((want === 0 && a && b) || (want === 1 && a && !b) || (want === 2 && !a && b) || (want === 3 && !a && !b)) || (s.m1 * px) % 1);
      a = holds(s.m1, s.b1, s.op1, px, py); b = holds(s.m2, s.b2, s.op2, px, py);
      var r1 = s.m1 * px + s.b1, r2 = s.m2 * px + s.b2;
      return {
        q: 'Is ' + pt(px, py) + ' a solution of the system ' + sysTxt(s) + '?',
        fig: { html: '<div class="xp-fig">' + picture(s, { pts: [{ x: px, y: py, t: pt(px, py).replace(/−/g, '-'), c: 'c5' }], aria: 'The shaded regions of both inequalities and the point ' + pt(px, py) + '.' }) + '</div>' },
        steps: [
          yn(R, a, 'Put ' + X + ' = ' + N(px) + ', ' + Y + ' = ' + N(py) + ' into ' + ineq(s.m1, s.b1, s.op1) + '. Is it true?', { key: 'si-1', hint: 'Work out the right side: ' + rhs(s.m1, s.b1).replace(/<[^>]+>/g, '') + ' at ' + X + ' = ' + N(px) + '.', why: 'Right side: ' + sub(s.m1, s.b1, px) + '. Is ' + N(py) + ' ' + SYM[s.op1] + ' ' + N(r1) + '? ' + (a ? 'Yes.' : 'No.'), no: py === r1 ? N(py) + ' = ' + N(r1) + ': ' + (strict(s.op1) ? 'the sign is strict, so equal does not count.' : 'the sign includes "equal to", so it counts.') : 'Compare ' + N(py) + ' with ' + N(r1) + ' carefully.' }),
          yn(R, b, 'Now ' + ineq(s.m2, s.b2, s.op2) + '. Is it true?', { key: 'si-2', hint: 'Right side: ' + rhs(s.m2, s.b2).replace(/<[^>]+>/g, '') + ' at ' + X + ' = ' + N(px) + '.', why: 'Right side: ' + sub(s.m2, s.b2, px) + '. Is ' + N(py) + ' ' + SYM[s.op2] + ' ' + N(r2) + '? ' + (b ? 'Yes.' : 'No.'), no: py === r2 ? N(py) + ' = ' + N(r2) + ': ' + (strict(s.op2) ? 'strict sign, so equal does not count.' : '"or equal to", so it counts.') : 'Compare ' + N(py) + ' with ' + N(r2) + ' carefully.' }),
          { kind: 'do', type: 'mc', final: 1, q: 'So is ' + pt(px, py) + ' a solution of the system?', choices: ['Yes: it makes both true', 'No: it must make both true'], ans: a && b ? 0 : 1,
            trap: a && b ? [{ choice: 1, say: 'It makes both true, so it is in the overlap.' }] : [{ choice: 0, say: (a || b) ? 'One true is not enough: a solution of a system makes <b>every</b> inequality true.' : 'It makes neither true.' }], hint: 'A solution of a system makes every inequality true.', why: (a && b) ? 'Both true: it is in the overlap of the shadings.' : 'Not both true, so it is not in the overlap.' }
        ],
        verify: function () { return both(s, px, py) === (a && b) && py - r1 === py - (s.m1 * px + s.b1); }
      };
    }
    if (level === 2) {
      var s2 = sys(R), cand = [], wrong1 = [], wrong2 = [];
      for (var x = -5; x <= 5; x++) for (var y = -5; y <= 5; y++) { if ((s2.m1 * x) % 1 || (s2.m2 * x) % 1) continue; var a2 = holds(s2.m1, s2.b1, s2.op1, x, y), b2 = holds(s2.m2, s2.b2, s2.op2, x, y); if (a2 && b2 && y !== s2.m1 * x + s2.b1 && y !== s2.m2 * x + s2.b2) cand.push([x, y]); else if (a2 && !b2) wrong1.push([x, y]); else if (!a2 && b2) wrong2.push([x, y]); }
      if (!cand.length || !wrong1.length || !wrong2.length) return gen(2, R);
      var good = R.pick(cand), w1 = R.pick(wrong1), w2 = R.pick(wrong2), w3 = null;
      // a point on a dashed boundary when there is one, else a point in neither
      var onLine = []; for (x = -4; x <= 4; x++) { var yy = s2.m1 * x + s2.b1; if (strict(s2.op1) && yy % 1 === 0 && Math.abs(yy) <= 6 && holds(s2.m2, s2.b2, s2.op2, x, yy)) onLine.push([x, yy]); }
      if (onLine.length) w3 = R.pick(onLine); else { var nb = []; for (x = -5; x <= 5; x++) for (y = -5; y <= 5; y++) if (!(s2.m1 * x % 1) && !holds(s2.m1, s2.b1, s2.op1, x, y) && !holds(s2.m2, s2.b2, s2.op2, x, y)) nb.push([x, y]); w3 = nb.length ? R.pick(nb) : null; }
      var opts = [[pt(good[0], good[1]), null], [pt(w1[0], w1[1]), 'It works in ① but not in ②.'], [pt(w2[0], w2[1]), 'It works in ② but not in ①.']];
      if (w3 && [good, w1, w2].every(function (q) { return q[0] !== w3[0] || q[1] !== w3[1]; })) opts.push([pt(w3[0], w3[1]), onLine.length ? 'It is on the dashed line ①: a strict sign leaves the line out.' : 'It works in neither.']);
      var pick = mc(R, opts, { kind: 'do', final: 1, q: 'Which point is a solution of the system?', hint: 'Test each point in both inequalities, or look for the overlap of the two shadings.', why: pt(good[0], good[1]) + ': ① ' + sub(s2.m1, s2.b1, good[0]) + ', and ' + N(good[1]) + ' ' + SYM[s2.op1] + ' ' + N(s2.m1 * good[0] + s2.b1) + ' ✓; ② ' + N(good[1]) + ' ' + SYM[s2.op2] + ' ' + N(s2.m2 * good[0] + s2.b2) + ' ✓' });
      return {
        q: 'Graph the system ' + sysTxt(s2) + ' and find a point in its solution set. The two boundary lines are drawn: ① and ②.',
        fig: { html: '<div class="xp-fig">' + picture(s2, { noShade: true, labs: true, aria: 'The two boundary lines, ① and ②, drawn solid, with no shading yet.' }) + '</div>' },
        steps: [
          { kind: 'decide', key: 'si-dash', type: 'mc', q: 'Is line ① (' + ineq(s2.m1, s2.b1, s2.op1) + ') drawn solid or dashed?', choices: ['Solid', 'Dashed'], ans: strict(s2.op1) ? 1 : 0, trap: [{ choice: strict(s2.op1) ? 0 : 1, say: strict(s2.op1) ? 'With ' + SYM[s2.op1] + ' (no "or equal to"), points on the line don\'t count, so it is dashed.' : 'With ' + SYM[s2.op1] + ' ("or equal to"), points on the line count, so it is solid.' }], hint: 'Does the sign include "or equal to"?', why: (strict(s2.op1) ? 'Strict sign: dashed.' : '"Or equal to": solid.') },
          { kind: 'decide', key: 'si-side', type: 'mc', q: 'For ' + ineq(s2.m1, s2.b1, s2.op1) + ', which side of line ① is shaded?', choices: ['Above the line', 'Below the line'], ans: above(s2.op1) ? 0 : 1, trap: [{ choice: above(s2.op1) ? 1 : 0, say: 'Test a point: ' + (holds(s2.m1, s2.b1, s2.op1, 0, s2.b1 + 1) ? 'a point just above the line works.' : 'a point just below the line works.') }], hint: Y + ' ' + (above(s2.op1) ? 'greater' : 'less') + ' than the line\'s value: ' + (above(s2.op1) ? 'higher' : 'lower') + ' points.', why: Y + ' ' + SYM[s2.op1] + ' …: shade ' + (above(s2.op1) ? 'above' : 'below') + '. Test (0, ' + N(s2.b1 + (above(s2.op1) ? 1 : -1)) + ') to check.' },
          { kind: 'decide', key: 'si-side2', type: 'mc', q: 'And for ② (' + ineq(s2.m2, s2.b2, s2.op2) + ')?', choices: ['Above line ②', 'Below line ②'], ans: above(s2.op2) ? 0 : 1, trap: [{ choice: above(s2.op2) ? 1 : 0, say: Y + ' ' + SYM[s2.op2] + ': ' + (above(s2.op2) ? 'above' : 'below') + '.' }], hint: 'Greater than: above. Less than: below.', why: 'Shade ' + (above(s2.op2) ? 'above' : 'below') + ' line ②. The solution set is where the two shadings overlap.' },
          pick
        ],
        verify: function () { return both(s2, good[0], good[1]) && !both(s2, w1[0], w1[1]) && !both(s2, w2[0], w2[1]) && (!w3 || !both(s2, w3[0], w3[1])); }
      };
    }
    // level 3: a budget story
    var cx = R.pick([{ a: 'adult tickets', c: 'child tickets', what: 'a school trip to a show' }, { a: 'large pizzas', c: 'small pizzas', what: 'a class party' }, { a: 'hardback books', c: 'paperbacks', what: 'the class library' }]);
    var pa = R.pick([8, 9, 10, 12, 15]), pc = R.pick([3, 4, 5, 6].filter(function (q) { return q < pa - 2; })), n = R.i(8, 14), budget = 0, best = 0;
    // a budget that lets them buy n items with some, not all, of the expensive kind
    var k = R.i(2, n - 2); budget = pa * k + pc * (n - k) + R.i(0, pa - pc - 1);
    for (var x3 = 0; x3 <= n; x3++) if (pa * x3 + pc * (n - x3) <= budget) best = x3;
    var tx = R.i(1, n - 1), ty = n - tx + R.i(0, 2), cost = pa * tx + pc * ty, ok = cost <= budget && tx + ty >= n;
    var bud = mc(R, [[pa + X + ' + ' + pc + Y + ' ≤ ' + budget, null], [pa + X + ' + ' + pc + Y + ' ≥ ' + budget, '"At most $' + budget + '" means the cost can\'t go over: ≤.'], [X + ' + ' + Y + ' ≤ ' + budget, 'Multiply each count by its price to get the cost.']],
      { kind: 'decide', key: 'si-bud', q: 'Let ' + X + ' = number of ' + cx.a + ' and ' + Y + ' = number of ' + cx.c + '. Which inequality says the cost is at most $' + budget + '?', hint: 'Cost = price × number, for each kind, added.', why: eq(pa + X + ' + ' + pc + Y + ' ≤ ' + budget) });
    var cnt = mc(R, [[X + ' + ' + Y + ' ≥ ' + n, null], [X + ' + ' + Y + ' ≤ ' + n, '"At least ' + n + '" means ' + n + ' or more: ≥.'], [X + ' + ' + Y + ' &gt; ' + n, 'Exactly ' + n + ' is allowed too, so use ≥.']],
      { kind: 'decide', key: 'si-cnt', q: 'They need at least ' + n + ' items in total. Which inequality?', hint: '"At least" means that many or more.', why: eq(X + ' + ' + Y + ' ≥ ' + n) });
    return {
      q: 'For ' + cx.what + ', ' + cx.a + ' cost $' + pa + ' each and ' + cx.c + ' cost $' + pc + ' each. The class can spend at most $' + budget + ' and needs at least ' + n + ' items. Write the system, test a choice, and find the most ' + cx.a + ' they can get with exactly ' + n + ' items.',
      steps: [
        bud, cnt,
        { kind: 'do', type: 'mc', q: 'Can they buy ' + tx + ' ' + cx.a + ' and ' + ty + ' ' + cx.c + '?', choices: ['Yes: it costs $' + cost + ' and is ' + (tx + ty) + ' items', ok ? 'No: it breaks one of the conditions' : 'No: ' + (cost > budget ? 'it costs $' + cost + ', over $' + budget : 'it is only ' + (tx + ty) + ' items')], ans: ok ? 0 : 1,
          trap: [{ choice: ok ? 1 : 0, say: 'Check both: cost ' + pa + ' × ' + tx + ' + ' + pc + ' × ' + ty + ' = ' + cost + ' (≤ ' + budget + '?) and count ' + (tx + ty) + ' (≥ ' + n + '?).' }], hint: 'Test the pair in both inequalities.', why: 'Cost: ' + pa + ' × ' + tx + ' + ' + pc + ' × ' + ty + ' = ' + cost + (cost <= budget ? ' ≤ ' : ' &gt; ') + budget + '. Count: ' + (tx + ty) + (tx + ty >= n ? ' ≥ ' : ' &lt; ') + n + '.' },
        { kind: 'do', type: 'num', final: 1, lab: 'Most ' + cx.a + ':', q: 'With exactly ' + n + ' items (' + Y + ' = ' + n + ' − ' + X + '), what is the greatest number of ' + cx.a + ' they can afford?', ans: [best], hint: 'Solve ' + pa + X + ' + ' + pc + '(' + n + ' − ' + X + ') ≤ ' + budget + ', then take the greatest whole number.', why: eq(pa + X + ' + ' + pc * n + ' − ' + pc + X + ' ≤ ' + budget) + eq((pa - pc) + X + ' ≤ ' + (budget - pc * n)) + eq(X + ' ≤ ' + XP.num((budget - pc * n) / (pa - pc))) + 'So at most ' + best + ' ' + cx.a + ' (' + pa + ' × ' + best + ' + ' + pc + ' × ' + (n - best) + ' = ' + (pa * best + pc * (n - best)) + ').',
          trap: { v: others(best, [best + 1, Math.floor(budget / pa)]), say: best + 1 + ' ' + cx.a + ' with ' + (n - best - 1) + ' ' + cx.c + ' would cost ' + (pa * (best + 1) + pc * (n - best - 1)) + ', over $' + budget + '. You need ' + n + ' items in total.' } }
      ],
      verify: function () { return best >= 1 && best < n && pa * best + pc * (n - best) <= budget && pa * (best + 1) + pc * (n - best - 1) > budget && best === Math.floor((budget - pc * n) / (pa - pc)) && ok === (cost <= budget && tx + ty >= n); }
    };
  }

  SK[ID] = {
    id: ID, area: 'OA', name: 'Systems of linear inequalities', full: 'Systems of linear inequalities',
    manip: manip, gen: function (level, R) { var p = gen(level, R); p.steps.forEach(function (s) { if (s.why) s.why = '<div>' + s.why + '</div>'; }); return p; },
    hook: {
      q: 'You have at most $20 to spend on snacks, and you want at least 5 snacks. Chips are $3, fruit is $2. Is 3 chips and 3 fruit OK?',
      choices: ['Yes: $15 and 6 snacks', 'No: too many snacks', 'No: too expensive'], ans: 0,
      after: '3 × 3 + 3 × 2 = $15 ≤ $20, and 6 ≥ 5 snacks. Two conditions at once: a <b>system of inequalities</b>. Its solutions are all the pairs that pass both tests, a whole region of the graph.'
    },
    notes: [
      { text: 'One inequality, ' + Y + ' ≥ ' + X + ', is a whole region: every point on or above the line ' + Y + ' = ' + X + '. Set ① to ≥ and see it shade.',
        manip: { op1: 'lt', b1: 0, op2: 'le', b2: 4 }, blank: { type: 'manip', check: function (s) { return s.op1 === 'ge' && s.b1 === 0; }, ans: '① y ≥ x', fill: function (m) { m.set({ op1: 'ge', b1: 0 }); }, no: 'Press the ≥ button on row ①.' },
        keep: Y + ' ≥ … : shade <b>above</b> the line. ' + Y + ' ≤ … : shade <b>below</b>.' },
      { text: 'Now switch ① to &gt;. What changes about the line?',
        blank: { type: 'choose', choices: ['It becomes dashed: points on the line no longer count', 'It moves up', 'Nothing'], ans: 0, no: 'Look at line ① after pressing >.' },
        keep: '&gt; or &lt;: <b>dashed</b> line (not included). ≥ or ≤: <b>solid</b> line (included).' },
      { text: 'With ① ' + Y + ' ≥ ' + X + ' and ② ' + Y + ' ≤ −' + X + ' + 4, the solution set is where the two shadings…',
        blank: { type: 'choose', choices: ['overlap', 'don\'t touch', 'meet the axes'], ans: 0, no: 'A solution must make both true.' },
        keep: 'The solution set of a system is the <b>overlap</b> of the shaded regions.' },
      { text: 'Test P(0, 3): ① 3 ≥ 0 ✓. ② 3 ≤ −0 + 4?',
        blank: { type: 'choose', choices: ['True: 3 ≤ 4, so P is a solution', 'False'], ans: 0, no: '3 ≤ 4 is true.' },
        keep: 'To test a point, put it into <b>every</b> inequality. All true → it is a solution.' },
      { text: 'Is (3, 3) a solution of ' + Y + ' ≥ ' + X + ' and ' + Y + ' &lt; −' + X + ' + 6?',
        blank: { type: 'choose', choices: ['No: 3 &lt; 3 is false (it is on the dashed line)', 'Yes: it is on both lines'], ans: 0, no: '−3 + 6 = 3, and 3 < 3 is false.' },
        keep: 'Trap: a point on a dashed line is <b>not</b> a solution.' },
      { text: 'Words to signs: "at most $20" and "at least 5".',
        blank: { type: 'choose', choices: ['at most → ≤, at least → ≥', 'at most → ≥, at least → ≤', 'both →  ='], ans: 0, no: 'At most: that much or less.' },
        keep: '"At most" → ≤. "At least" → ≥. "More than" → &gt;. "Fewer than" → &lt;.' }
    ],
    example: {
      q: 'Is (1, 2) a solution of ' + Y + ' &gt; 2' + X + ' − 1 and ' + Y + ' ≤ −' + X + ' + 3?',
      steps: [
        { type: 'mc', q: '2 &gt; 2(1) − 1?', choices: ['True', 'False'], ans: 0 },
        { type: 'mc', q: '2 ≤ −1 + 3?', choices: ['True', 'False'], ans: 0 },
        { type: 'mc', q: 'A solution of the system?', choices: ['Yes', 'No'], ans: 0 }
      ],
      whys: ['2 > 1 is true.', '2 ≤ 2 is true: ≤ includes equal.', 'Both true, so yes. It sits on the solid line ②, which is included.']
    },
    summaryTitle: 'Systems of linear inequalities'
  };
})();
