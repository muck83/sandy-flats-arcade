/* Skill: Graph quadratics: zeros, axis of symmetry and vertex (oa-quad-graph). Algebra 1 extension (past the MAP map).
   Built for the Sandy Flats skill engine (warmup-engine.js) with the shared graph helper skills/x-plot.js: fill-in notes
   with a parabola manipulative in vertex form y = a(x − h)² + k (set a, h and k; the vertex, the dashed axis of symmetry
   and the zeros are marked, with up/down and minimum/maximum read out), guided practice in decide / do steps, then On
   your own. level 1: factored form → zeros, axis, vertex. level 2: standard form → axis x = −b/(2a), vertex, y-intercept.
   level 3 (stretch): vertex form → zeros by square roots → factored form.
   Every answer is computed, then checked a second, independent way (substituting back into the expanded equation). */
(function () {
  'use strict';
  var ID = 'oa-quad-graph', SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; }, XP = window.SFA_XPLOT;
  if (!XP) return;
  var N = XP.N, P = XP.P, num = XP.num, others = XP.others, mc = XP.mc, close = XP.close;
  var v = function (s) { return '<i class="mv">' + s + '</i>'; }, X = v('x'), Y = v('y'), X2 = X + '<sup>2</sup>';
  function eq(h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; }
  var pt = function (x, y) { return '(' + num(x) + ', ' + num(y) + ')'; };
  function ca(a) { return a === 1 ? '' : a === -1 ? '−' : num(a); }
  function br(r) { return r === 0 ? X : '(' + X + (r < 0 ? ' + ' + N(-r) : ' − ' + N(r)) + ')'; }
  function fact(a, p, q) { return Y + ' = ' + ca(a) + br(p) + br(q); }
  function vtx(a, h, k) { return Y + ' = ' + ca(a) + (h === 0 ? X2 : br(h) + '<sup>2</sup>') + (k ? (k < 0 ? ' − ' : ' + ') + num(Math.abs(k)) : ''); }
  function std(a, b, c) { var s = Y + ' = ' + ca(a) + X2; if (b) s += (b < 0 ? ' − ' : ' + ') + (Math.abs(b) === 1 ? '' : N(Math.abs(b))) + X; if (c) s += (c < 0 ? ' − ' : ' + ') + N(Math.abs(c)); return s; }
  function zeros(a, h, k) { var t = -k / a; if (t < -1e-12) return []; if (Math.abs(t) < 1e-12) return [h]; var d = Math.sqrt(t); return [h - d, h + d]; }

  /* ---------------- the manipulative: y = a(x − h)² + k ----------------
     cfg: { a, h, k }. still: hidden. */
  var AS = [[-2, '−2'], [-1, '−1'], [-0.5, '−½'], [0.5, '½'], [1, '1'], [2, '2']];
  function draw(st) {
    var a = st.a, h = st.h, k = st.k, f = function (x) { return a * (x - h) * (x - h) + k; }, z = zeros(a, h, k);
    var c = { x: [-7, 7], y: [-8, 8], curves: [{ f: f, c: 'c1' }], vlines: [{ x: h, c: 'c2', lab: 'x = ' + num(h).replace(/<[^>]+>/g, '') }], pts: [{ x: h, y: k, t: 'vertex', c: 'c2', below: a > 0 }] };
    z.forEach(function (x) { c.pts.push({ x: x, y: 0, c: 'c3' }); });
    c.aria = 'A parabola opening ' + (a > 0 ? 'up' : 'down') + ' with vertex (' + h + ', ' + k + ').';
    var zt = z.length === 0 ? 'none (it never crosses the ' + X + '-axis)' : z.map(function (x) { return Math.abs(x - Math.round(x)) < 1e-9 ? N(Math.round(x)) : '≈ ' + (Math.round(x * 100) / 100); }).join(' and ');
    return { svg: XP.svg(c), read: vtx(a, h, k) + '<br>Vertex <b>' + pt(h, k) + '</b> · axis of symmetry <span class="xp-k2">' + X + ' = ' + N(h) + '</span> · opens ' + (a > 0 ? 'up, so ' + N(k) + ' is the <b>minimum</b>' : 'down, so ' + N(k) + ' is the <b>maximum</b>') + '<br><span class="xp-rise">Zeros</span>: ' + zt };
  }
  function manip(cfg) { cfg = cfg || {}; return XP.live(cfg, { a: cfg.a == null ? 1 : cfg.a, h: cfg.h || 0, k: cfg.k || 0 }, [{ key: 'a', label: 'a =', opts: AS }, { key: 'h', label: 'h =', lo: -5, hi: 5 }, { key: 'k', label: 'k =', lo: -6, hi: 6 }], draw); }
  function figOf(f, yl, aria) { return XP.fig({ x: [-7, 7], y: yl || [-10, 10], step: [1, 2], curves: [{ f: f, c: 'c1' }], aria: aria }); }

  /* ---------------- the problems ---------------- */
  function gen(level, R) {
    if (level === 1) {
      var a = R.pick([1, 1, -1, 2, -2]), p = R.i(-5, 3), q = p + 2 * R.i(1, 4), h = (p + q) / 2, k = a * (h - p) * (h - q), f = function (x) { return a * (x - p) * (x - q); };
      if (q > 6) { p -= 2; q -= 2; h -= 2; }
      var yv = f(h);
      return {
        q: 'For ' + fact(a, p, q) + ', find the zeros, the axis of symmetry and the vertex.',
        fig: figOf(f, a > 0 ? [Math.min(-10, Math.floor(yv / 2) * 2 - 2), 10] : [-10, Math.max(10, Math.ceil(yv / 2) * 2 + 2)], 'The parabola ' + fact(a, p, q).replace(/<[^>]+>/g, '') + '.'),
        steps: [
          { kind: 'decide', key: 'qg-zero', type: 'mc', q: 'Why are the zeros easy to read from ' + fact(a, p, q) + '?', choices: ['A product is 0 when one of its factors is 0', 'The zeros are always the numbers in the brackets, signs and all', 'The ' + Y + '-intercept tells you'], ans: 0,
            trap: [{ choice: 1, say: br(p) + ' is 0 when ' + X + ' = ' + N(p) + ': the opposite of the number you see.' }], hint: 'When is ' + br(p) + ' equal to 0?', why: br(p) + ' = 0 when ' + X + ' = ' + N(p) + '; ' + br(q) + ' = 0 when ' + X + ' = ' + N(q) + '.' },
          { kind: 'do', type: 'num', anyOrder: true, lab: X + ' =', q: 'What are the zeros?', ans: [p, q], hint: 'Set each bracket equal to 0.', why: eq(br(p) + ' = 0 → ' + X + ' = ' + N(p)) + eq(br(q) + ' = 0 → ' + X + ' = ' + N(q)),
            trap: { v: others(p, [-p]).concat(others(q, [-q])), say: 'The zero is the value that makes the bracket 0: ' + br(p) + ' is 0 at ' + X + ' = ' + N(p) + '.' } },
          { kind: 'do', type: 'num', lab: 'Axis: ' + X + ' =', q: 'The axis of symmetry is halfway between the zeros. ' + X + ' = ?', ans: [h], hint: '(' + N(p) + ' + ' + P(q) + ') ÷ 2.', why: eq(X + ' = (' + N(p) + ' + ' + P(q) + ') ÷ 2 = ' + N(h)), trap: { v: others(h, [(q - p) / 2, p + q]), say: 'Halfway: add the zeros, then divide by 2.' } },
          { kind: 'do', type: 'num', final: 1, lab: 'Vertex: ' + Y + ' =', q: 'The vertex is on the axis. Find its ' + Y + '-value: put ' + X + ' = ' + N(h) + ' into the equation.', ans: [yv], hint: N(a) + ' × (' + N(h) + ' − ' + P(p) + ') × (' + N(h) + ' − ' + P(q) + ').', why: eq(Y + ' = ' + (a === 1 ? '' : N(a) + ' × ') + P(h - p) + ' × ' + P(h - q)) + eq(Y + ' = ' + N(yv)) + 'Vertex ' + pt(h, yv) + ', a ' + (a > 0 ? 'minimum' : 'maximum') + '.',
            trap: { v: others(yv, [-yv, a * (h + p) * (h + q)]), say: 'Work out each bracket: ' + N(h) + ' − ' + P(p) + ' = ' + N(h - p) + ' and ' + N(h) + ' − ' + P(q) + ' = ' + N(h - q) + '. Then multiply, signs included.' } }
        ],
        verify: function () { return f(p) === 0 && f(q) === 0 && close(f(h - 1), f(h + 1)) && close(yv, k); }
      };
    }
    if (level === 2) {
      var a2 = R.pick([1, 1, -1, 2, -2, 3]), h2 = R.pick([-3, -2, -1, 1, 2, 3, 4]), k2 = R.i(-7, 6), b2 = -2 * a2 * h2, c2 = a2 * h2 * h2 + k2, f2 = function (x) { return a2 * x * x + b2 * x + c2; };
      var form = mc(R, [[X + ' = ' + XP.fr('−' + v('b'), '2' + v('a')) + ' = ' + XP.fr('−' + P(b2), '2 × ' + P(a2)), null], [X + ' = ' + XP.fr(v('b'), '2' + v('a')) + ' = ' + XP.fr(N(b2), '2 × ' + P(a2)), 'You need the <b>opposite</b> of ' + v('b') + ': −' + v('b') + '.'], [X + ' = ' + XP.fr('−' + v('b'), v('a')) + ' = ' + XP.fr('−' + P(b2), N(a2)), 'Divide by 2' + v('a') + ', not ' + v('a') + '.']],
        { kind: 'decide', key: 'qg-axis', q: 'For ' + std(a2, b2, c2) + ' (' + v('a') + ' = ' + N(a2) + ', ' + v('b') + ' = ' + N(b2) + '), how do you find the axis of symmetry?', hint: 'The axis of ' + Y + ' = ' + v('a') + X2 + ' + ' + v('b') + X + ' + ' + v('c') + ' is ' + X + ' = −' + v('b') + ' ÷ 2' + v('a') + '.', why: eq(X + ' = ' + XP.fr('−' + v('b'), '2' + v('a'))) });
      var ud = mc(R, [[a2 > 0 ? 'Up, so the vertex is a minimum' : 'Down, so the vertex is a maximum', null], [a2 > 0 ? 'Down, so the vertex is a maximum' : 'Up, so the vertex is a minimum', 'Look at the sign of ' + v('a') + ' = ' + N(a2) + ': ' + (a2 > 0 ? 'positive opens up.' : 'negative opens down.')]], { kind: 'decide', key: 'qg-ud', q: 'Does the parabola open up or down?', hint: 'The sign of ' + v('a') + '.', why: v('a') + ' = ' + N(a2) + (a2 > 0 ? ' &gt; 0: opens up; the vertex is the lowest point.' : ' &lt; 0: opens down; the vertex is the highest point.') });
      return {
        q: 'For ' + std(a2, b2, c2) + ', find the axis of symmetry, the vertex and the ' + Y + '-intercept, and say whether the vertex is a minimum or a maximum.',
        steps: [
          form,
          { kind: 'do', type: 'num', lab: 'Axis: ' + X + ' =', q: 'Work it out: ' + X + ' = ?', ans: [h2], hint: '−' + P(b2) + ' = ' + N(-b2) + ', and 2 × ' + P(a2) + ' = ' + N(2 * a2) + '.', why: eq(X + ' = ' + XP.fr(N(-b2), N(2 * a2)) + ' = ' + N(h2)), trap: { v: others(h2, [-h2, b2 / (2 * a2) * 2, -b2 / a2]), say: X + ' = −' + v('b') + ' ÷ 2' + v('a') + ': ' + N(-b2) + ' ÷ ' + N(2 * a2) + '.' } },
          { kind: 'do', type: 'num', final: 1, lab: 'Vertex: ' + Y + ' =', q: 'Put ' + X + ' = ' + N(h2) + ' into the equation to find the vertex\'s ' + Y + '-value.', ans: [k2], hint: 'Square first: ' + P(h2) + '<sup>2</sup> = ' + h2 * h2 + '.', why: eq(Y + ' = ' + (a2 === 1 ? '' : N(a2) + ' × ') + P(h2) + '<sup>2</sup>' + (b2 < 0 ? ' − ' : ' + ') + Math.abs(b2) + ' × ' + P(h2) + (c2 ? (c2 < 0 ? ' − ' : ' + ') + Math.abs(c2) : '')) + eq(Y + ' = ' + N(a2 * h2 * h2) + (b2 * h2 < 0 ? ' − ' : ' + ') + Math.abs(b2 * h2) + (c2 ? (c2 < 0 ? ' − ' : ' + ') + Math.abs(c2) : '') + ' = ' + N(k2)) + 'Vertex ' + pt(h2, k2) + '.',
            trap: { v: others(k2, [-a2 * h2 * h2 + b2 * h2 + c2, a2 * 2 * h2 + b2 * h2 + c2, c2]), say: 'Square ' + P(h2) + ' first (it is ' + h2 * h2 + ', positive), then multiply by ' + N(a2) + '.' } },
          ud,
          { kind: 'do', type: 'num', final: 1, lab: Y + '-intercept =', q: 'Where does it cross the ' + Y + '-axis?', ans: [c2], hint: 'On the ' + Y + '-axis, ' + X + ' = 0.', why: eq(Y + ' = ' + ca(a2) + '(0)<sup>2</sup> + ' + P(b2) + '(0) + ' + P(c2) + ' = ' + N(c2)) + 'It crosses at (0, ' + N(c2) + ').', trap: { v: others(c2, [k2, h2]), say: 'Put ' + X + ' = 0 in: only the constant ' + v('c') + ' is left.' } }
        ],
        verify: function () { return close(f2(h2), k2) && close(f2(h2 - 2), f2(h2 + 2)) && f2(0) === c2 && form.choices[form.ans].indexOf('−' + v('b')) > 0; }
      };
    }
    // level 3: vertex form → zeros → factored form
    var a3 = R.pick([1, -1, 2, -2]), h3 = R.i(-3, 3), d = R.i(1, 3), k3 = -a3 * d * d, z1 = h3 - d, z2 = h3 + d, f3 = function (x) { return a3 * (x - h3) * (x - h3) + k3; };
    var fo = mc(R, [[fact(a3, z1, z2), null], [fact(a3, -z1, -z2), 'The zeros are ' + N(z1) + ' and ' + N(z2) + ': ' + br(z1) + ' is 0 at ' + X + ' = ' + N(z1) + '.'], [fact(1, z1, z2) + (a3 === 1 ? ' + 1' : ''), a3 === 1 ? 'There is no + 1: the factored form is just ' + v('a') + ' times the brackets.' : 'Keep the ' + v('a') + ' = ' + N(a3) + ' in front: it sets the shape.']],
      { kind: 'do', key: 'qg-fact', final: 1, q: 'Which is the same parabola in factored form?', hint: Y + ' = ' + v('a') + '(' + X + ' − first zero)(' + X + ' − second zero), with the same ' + v('a') + '.', why: eq(fact(a3, z1, z2)) + 'Check: multiplying out gives ' + std(a3, -2 * a3 * h3, a3 * h3 * h3 + k3) + ', the same as the vertex form.' });
    return {
      q: 'For ' + vtx(a3, h3, k3) + ', give the vertex, find the zeros, and write the equation in factored form.',
      fig: figOf(f3, a3 > 0 ? [Math.min(-10, k3 - 2), 10] : [-10, Math.max(10, k3 + 2)], 'The parabola ' + vtx(a3, h3, k3).replace(/<[^>]+>/g, '') + '.'),
      steps: [
        { kind: 'do', type: 'num', lab: 'Vertex (' + X + ', ' + Y + ') =', q: 'In ' + Y + ' = ' + v('a') + '(' + X + ' − ' + v('h') + ')<sup>2</sup> + ' + v('k') + ' the vertex is (' + v('h') + ', ' + v('k') + '). What is the vertex here?', ans: [h3, k3], hint: 'Careful with the sign of ' + v('h') + ': (' + X + ' − ' + v('h') + ').', why: eq('Vertex ' + pt(h3, k3)), trap: { v: others(h3, [-h3]), say: br(h3) + '<sup>2</sup> is 0 when ' + X + ' = ' + N(h3) + ', so ' + v('h') + ' = ' + N(h3) + '.' } },
        { kind: 'decide', key: 'qg-how', type: 'mc', q: 'Set ' + Y + ' = 0: ' + ca(a3) + br(h3) + '<sup>2</sup> ' + (k3 < 0 ? '− ' + (-k3) : '+ ' + k3) + ' = 0. What next?', choices: ['Get the square alone, then take square roots (±)', 'Take the square root of each term straight away', 'Expand and hope it factors'], ans: 0,
          trap: [{ choice: 1, say: 'Square roots don\'t split over + or −. Get ' + br(h3) + '<sup>2</sup> alone first.' }], hint: 'Undo in reverse order: the ' + N(k3) + ', then the ' + N(a3) + ', then the square.', why: eq(br(h3) + '<sup>2</sup> = ' + d * d) + eq(X + (h3 ? (h3 < 0 ? ' + ' + (-h3) : ' − ' + h3) : '') + ' = ±' + d) },
        { kind: 'do', type: 'num', anyOrder: true, final: 1, lab: X + ' =', q: 'What are the zeros?', ans: [z1, z2], hint: br(h3) + '<sup>2</sup> = ' + d * d + ', so ' + X + (h3 ? (h3 < 0 ? ' + ' + (-h3) : ' − ' + h3) : '') + ' = ' + d + ' or −' + d + '.', why: eq(X + ' = ' + N(h3) + ' + ' + d + ' = ' + N(z2)) + eq(X + ' = ' + N(h3) + ' − ' + d + ' = ' + N(z1)) + 'The zeros sit ' + d + ' either side of the axis ' + X + ' = ' + N(h3) + '.',
          trap: { v: others(z1, [-z1, h3 - d * d]).concat(others(z2, [-z2, h3 + d * d])), say: 'Square root of ' + d * d + ' is ±' + d + '; then ' + (h3 < 0 ? 'subtract ' + (-h3) : 'add ' + h3) + '.' } },
        fo
      ],
      verify: function () { return close(f3(z1), 0) && close(f3(z2), 0) && close(f3(0), a3 * z1 * z2) && fo.choices[fo.ans] === fact(a3, z1, z2); }
    };
  }

  SK[ID] = {
    id: ID, area: 'OA', name: 'Graph quadratics: zeros, axis and vertex', full: 'Graph quadratics: zeros, axis of symmetry and vertex',
    manip: manip, gen: function (level, R) { var p = gen(level, R); p.steps.forEach(function (s) { if (s.why) s.why = '<div>' + s.why + '</div>'; }); return p; },
    hook: {
      q: 'A ball is kicked and lands 40 m away. Its path is a parabola. How far from the kicker is it when it is highest?',
      choices: ['20 m', '40 m', 'We can\'t tell'], ans: 0,
      after: 'A parabola is symmetric: the highest point is halfway between where it starts (0 m) and lands (40 m). The zeros, the axis of symmetry and the vertex always fit together like that.'
    },
    notes: [
      { text: 'Vertex form: ' + Y + ' = ' + v('a') + '(' + X + ' − ' + v('h') + ')<sup>2</sup> + ' + v('k') + '. Make ' + Y + ' = (' + X + ' − 2)<sup>2</sup> − 4.',
        manip: { a: 1, h: 0, k: 0 }, blank: { type: 'manip', check: function (s) { return s.a === 1 && s.h === 2 && s.k === -4; }, ans: 'a = 1, h = 2, k = −4', fill: function (m) { m.set({ a: 1, h: 2, k: -4 }); }, no: 'Set a = 1, h = 2 and k = −4.' },
        keep: Y + ' = (' + X + ' − 2)<sup>2</sup> − 4: vertex (2, −4), axis ' + X + ' = 2, zeros 0 and 4.' },
      { text: 'Where is the vertex of ' + Y + ' = (' + X + ' − 2)<sup>2</sup> − 4?',
        blank: { type: 'choose', choices: ['(2, −4)', '(−2, −4)', '(−4, 2)'], ans: 0, no: '(' + X + ' − 2) is 0 when ' + X + ' = 2.' },
        keep: 'Vertex (' + v('h') + ', ' + v('k') + '). Trap: (' + X + ' − 2) means ' + v('h') + ' = 2, not −2.' },
      { text: 'The zeros 0 and 4 are each 2 away from the axis ' + X + ' = 2. The axis is always…',
        blank: { type: 'choose', choices: ['halfway between the zeros', 'at the bigger zero', 'the ' + Y + '-axis'], ans: 0, no: 'A parabola is symmetric.' },
        keep: 'Axis of symmetry: halfway between the zeros, through the vertex.' },
      { text: 'Factored form ' + Y + ' = (' + X + ' + 1)(' + X + ' − 5). Zeros: −1 and 5. Axis?',
        blank: { type: 'type', text: X + ' = (−1 + 5) ÷ 2 = {{0}}', ans: [2], no: '4 ÷ 2.' },
        keep: 'Factored form ' + Y + ' = ' + v('a') + '(' + X + ' − ' + v('p') + ')(' + X + ' − ' + v('q') + '): zeros ' + v('p') + ' and ' + v('q') + ', axis ' + X + ' = (' + v('p') + ' + ' + v('q') + ') ÷ 2.' },
      { text: 'Standard form ' + Y + ' = ' + v('a') + X2 + ' + ' + v('b') + X + ' + ' + v('c') + ': the axis is ' + X + ' = −' + v('b') + ' ÷ 2' + v('a') + '. For ' + Y + ' = ' + X2 + ' − 6' + X + ' + 5:',
        blank: { type: 'type', text: X + ' = −(−6) ÷ (2 × 1) = {{0}}', ans: [3], no: '6 ÷ 2.' },
        keep: '<div class="eqbox">axis: ' + X + ' = ' + XP.fr('−' + v('b'), '2' + v('a')) + '</div> For ' + X2 + ' − 6' + X + ' + 5 it is ' + X + ' = {{0}}; the vertex is (3, 9 − 18 + 5) = (3, −4).' },
      { text: 'Set ' + v('a') + ' = −1. Now the vertex is…',
        manip: { a: 1, h: 2, k: -4 }, blank: { type: 'choose', choices: ['the highest point (a maximum)', 'the lowest point (a minimum)', 'not on the graph'], ans: 0, no: 'Negative ' + v('a') + ' opens down.' },
        keep: v('a') + ' &gt; 0: opens up, vertex is a <b>minimum</b>. ' + v('a') + ' &lt; 0: opens down, vertex is a <b>maximum</b>.' }
    ],
    example: {
      q: 'For ' + Y + ' = −' + X2 + ' + 4' + X + ' + 5, find the axis, the vertex and the zeros.',
      steps: [
        { type: 'num', q: 'Axis: ' + X + ' = ?', ans: [2] },
        { type: 'num', q: 'Vertex ' + Y + '-value?', ans: [9] },
        { type: 'num', q: 'Zeros?', ans: [-1, 5] }
      ],
      whys: [eq(X + ' = ' + XP.fr('−4', '2 × (−1)') + ' = 2'), eq(Y + ' = −4 + 8 + 5 = 9') + 'Vertex (2, 9): a maximum.', eq('−' + X2 + ' + 4' + X + ' + 5 = −(' + X + ' + 1)(' + X + ' − 5)') + 'Zeros −1 and 5, each 3 from the axis.']
    },
    summaryTitle: 'Graph quadratics: zeros, axis and vertex'
  };
})();
