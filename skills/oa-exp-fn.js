/* Skill: Exponential growth and decay, y = a · bˣ (oa-exp-fn). Algebra 1 extension (past the MAP map).
   Built for the Sandy Flats skill engine (warmup-engine.js) with the shared graph helper skills/x-plot.js: fill-in notes
   with an exponential manipulative (set the starting value a and the factor b; the curve, a table for x = 0 to 4, and
   whether it is growth or decay update live), guided practice in decide / do steps, then On your own.
   level 1: a and b from a table, then a later value. level 2: percent growth or decay (factor 1 ± r) and the value after
   2 years. level 3 (stretch): the factor from two values, and doubling / halving periods.
   Every answer is computed, then checked a second, independent way (multiplying step by step from the start). */
(function () {
  'use strict';
  var ID = 'oa-exp-fn', SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; }, XP = window.SFA_XPLOT;
  if (!XP) return;
  var N = XP.N, num = XP.num, others = XP.others, mc = XP.mc, close = XP.close;
  var v = function (s) { return '<i class="mv">' + s + '</i>'; }, X = v('x'), Y = v('y'), A = v('a'), B = v('b'), T = v('t');
  function eq(h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; }
  function walk(a, b, n) { var y = a; for (var i = 0; i < n; i++) y *= b; return Math.round(y * 1e6) / 1e6; }   // the independent check
  function expTxt(a, b, x) { return Y + ' = ' + (a === 1 ? '' : N(a) + ' · ') + (b < 1 || b % 1 ? '(' + N(b) + ')' : N(b)) + '<sup>' + (x || X) + '</sup>'; }
  function money(n) { return '$' + (Math.round(n * 100) % 100 ? (Math.round(n * 100) / 100).toFixed(2) : String(Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  /* ---------------- the manipulative: y = a · bˣ ----------------
     cfg: { a, b } (b one of 0.5, 0.8, 1.5, 2, 3). still: hidden. */
  var BS = [[0.5, '0.5'], [0.8, '0.8'], [1.5, '1.5'], [2, '2'], [3, '3']];
  function draw(st) {
    var a = st.a, b = st.b, f = function (x) { return a * Math.pow(b, x); }, xs = [0, 1, 2, 3, 4], ys = xs.map(function (x) { return walk(a, b, x); });
    var top = Math.max(10, Math.min(60, Math.ceil(Math.max.apply(null, ys) / 5) * 5));
    var svg = XP.svg({ x: [-2.5, 4.5], y: [-2, top], step: [1, top > 30 ? 10 : 5], curves: [{ f: f, c: b > 1 ? 'c1' : 'c3' }], pts: xs.map(function (x, i) { return { x: x, y: ys[i], c: b > 1 ? 'c1' : 'c3' }; }).filter(function (p) { return p.y <= top; }), aria: 'The graph of y = ' + a + ' times ' + b + ' to the x.' });
    var pct = Math.round(Math.abs(b - 1) * 100);
    return { svg: svg + XP.table([[X].concat(xs.map(N)), [Y].concat(ys.map(num))]), read: expTxt(a, b) + ': starts at ' + A + ' = ' + a + ' (when ' + X + ' = 0), then × ' + N(b) + ' each step. ' + (b > 1 ? '<span class="xp-k1">Growth</span> (' + B + ' &gt; 1): up ' + pct + '% each step.' : '<span class="xp-rise">Decay</span> (0 &lt; ' + B + ' &lt; 1): down ' + pct + '% each step.') };
  }
  function manip(cfg) { cfg = cfg || {}; return XP.live(cfg, { a: cfg.a || 2, b: cfg.b || 3 }, [{ key: 'a', label: 'start ' + 'a =', lo: 1, hi: 8 }, { key: 'b', label: 'factor b =', opts: BS }], draw); }

  /* ---------------- the problems ---------------- */
  function gen(level, R) {
    if (level === 1) {
      var half = R.f() < 0.3, b = half ? 0.5 : R.pick([2, 3, 4]), a = half ? R.pick([64, 96, 128, 160, 192]) : R.i(2, 9), xs = [0, 1, 2, 3], ys = xs.map(function (x) { return walk(a, b, x); }), k = half ? 5 : R.i(5, 6);
      if (!half && b === 4) k = 5;
      var yk = walk(a, b, k), kind = mc(R, [[half ? 'Decay: it is multiplied by a number less than 1' : 'Growth: it is multiplied by a number greater than 1', null], ['Linear: it ' + (half ? 'goes down' : 'goes up') + ' by the same amount each time', 'Check the differences: ' + N(ys[1] - ys[0]) + ', ' + N(ys[2] - ys[1]) + '. Not the same, but the ratios are.'], [half ? 'Growth: it is multiplied by a number greater than 1' : 'Decay: it is multiplied by a number less than 1', half ? 'It is getting smaller.' : 'It is getting bigger.']],
        { kind: 'decide', key: 'ex-kind', q: 'How does ' + Y + ' change as ' + X + ' goes up by 1?', hint: 'Divide each ' + Y + ' by the one before.', why: 'Each ' + Y + ' is the one before × ' + N(b) + '.' });
      return {
        q: 'The table shows an exponential function ' + Y + ' = ' + A + ' · ' + B + '<sup>' + X + '</sup>. Find ' + A + ' and ' + B + ', then find ' + Y + ' when ' + X + ' = ' + k + '.',
        fig: { html: XP.table([[X].concat(xs.map(N)), [Y].concat(ys.map(num))]) },
        steps: [
          kind,
          { kind: 'do', type: 'num', lab: A + ' =', q: 'The starting value ' + A + ' is ' + Y + ' when ' + X + ' = 0. What is ' + A + '?', ans: [a], hint: 'Read the table at ' + X + ' = 0: ' + B + '<sup>0</sup> = 1.', why: eq(Y + ' = ' + A + ' · ' + B + '<sup>0</sup> = ' + A) + eq(A + ' = ' + a), trap: { v: others(a, [ys[1]]), say: 'That is ' + Y + ' at ' + X + ' = 1. The start is at ' + X + ' = 0.' } },
          { kind: 'do', type: 'num', lab: B + ' =', q: 'The factor ' + B + ' is what ' + Y + ' is multiplied by each time. What is ' + B + '?', ans: [b], hint: N(ys[1]) + ' ÷ ' + N(ys[0]) + '.', why: eq(B + ' = ' + N(ys[1]) + ' ÷ ' + N(ys[0]) + ' = ' + N(b)), trap: { v: others(b, [ys[1] - ys[0]]), say: 'The factor comes from dividing, not subtracting.' } },
          { kind: 'do', type: 'num', final: 1, lab: Y + ' =', q: 'Use ' + expTxt(a, b) + ': what is ' + Y + ' when ' + X + ' = ' + k + '?', ans: [yk], hint: 'Work out ' + N(b) + '<sup>' + k + '</sup> first, then multiply by ' + a + '. Or keep multiplying the table by ' + N(b) + '.', why: eq(expTxt(a, b, k)) + eq(Y + ' = ' + a + ' · ' + num(Math.pow(b, k))) + eq(Y + ' = ' + num(yk)),
            trap: { v: others(yk, [Math.pow(a * b, k), a * b * k, walk(a, b, k - 1), walk(a, b, k + 1)]), say: 'Only ' + N(b) + ' is raised to the power ' + k + ', then multiply by ' + a + '. (' + a + ' · ' + N(b) + ')<sup>' + k + '</sup> is not the same.' } }
        ],
        verify: function () { return ys.every(function (y, x) { return close(y, a * Math.pow(b, x)); }) && close(yk, a * Math.pow(b, k)); }
      };
    }
    if (level === 2) {
      var grow = R.f() < 0.5, r = grow ? R.pick([10, 20, 5, 25]) : R.pick([10, 20, 25, 40]), f = grow ? 1 + r / 100 : 1 - r / 100, cx = grow ? R.pick([{ w: 'A town has', u: ' people', s: 'Its population grows', m: false }, { w: 'A savings account holds', u: '', s: 'It grows', m: true, tail: ' from interest' }]) : R.pick([{ w: 'A new car is worth', u: '', s: 'Its value drops', m: true }, { w: 'A lake has', u: ' fish', s: 'The number of fish falls', m: false }]);
      var start = cx.m ? R.pick([1000, 2000, 4000, 8000, 10000]) : R.pick([1000, 2000, 4000, 6000, 8000]), yrs = 2, end = walk(start, f, yrs), fmt = function (n) { return cx.m ? money(n) : N(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + cx.u; };
      var opt = mc(R, [[expTxt(start, f, T), null], [expTxt(start, r / 100, T), 'Multiplying by ' + N(r / 100) + ' would leave only ' + r + '% each year. ' + (grow ? 'Keep 100% and add ' + r + '%.' : 'Keep the 100% − ' + r + '% that is left.')], [Y + ' = ' + N(start) + (grow ? ' + ' : ' − ') + N(r / 100 * start) + T, 'That changes by the same amount every year: linear. A percent change multiplies.']],
        { kind: 'do', key: 'ex-eq', q: 'Which equation gives the ' + (cx.m ? 'value' : 'number') + ' ' + Y + ' after ' + T + ' years?', hint: 'Start × factor<sup>' + T + '</sup>.', why: eq(expTxt(start, f, T)) });
      return {
        q: cx.w + ' ' + fmt(start) + '. ' + cx.s + ' by ' + r + '% each year' + (cx.tail || '') + '. Write an equation for after ' + T + ' years, and find the ' + (cx.m ? 'value' : 'number') + ' after ' + yrs + ' years.',
        steps: [
          { kind: 'decide', key: 'ex-factor', type: 'mc', q: grow ? 'Growing by ' + r + '% a year means each year it is multiplied by…' : 'Dropping by ' + r + '% a year means each year it is multiplied by…', choices: [N(f), N(r / 100), grow ? N(1 - r / 100) : N(1 + r / 100)], ans: 0,
            trap: [{ choice: 1, say: '× ' + N(r / 100) + ' keeps only ' + r + '% of it. ' + (grow ? 'You keep all of it (100%) plus ' + r + '%: 1 + ' + N(r / 100) + '.' : 'It keeps 100% − ' + r + '%: 1 − ' + N(r / 100) + '.') }, { choice: 2, say: grow ? 'That is a ' + r + '% drop. Growth adds: 1 + ' + N(r / 100) + '.' : 'That is a ' + r + '% rise. A drop takes away: 1 − ' + N(r / 100) + '.' }],
            hint: 'A ' + (grow ? 'rise' : 'drop') + ' of ' + r + '% leaves ' + (grow ? 100 + r : 100 - r) + '% of last year\'s.', why: (grow ? 100 + r : 100 - r) + '% = ' + N(f) + ', so the factor is ' + B + ' = ' + N(f) + '.' },
          { kind: 'do', type: 'num', lab: B + ' =', q: 'Type the factor ' + B + ' as a decimal.', ans: [f], hint: (grow ? '1 + ' : '1 − ') + N(r / 100) + '.', why: eq(B + ' = 1 ' + (grow ? '+' : '−') + ' ' + N(r / 100) + ' = ' + N(f)), trap: { v: others(f, [r / 100, grow ? 1 - r / 100 : 1 + r / 100]), say: grow ? 'Growth: 1 + ' + N(r / 100) + '.' : 'Decay: 1 − ' + N(r / 100) + '.' } },
          opt,
          { kind: 'do', type: 'num', final: 1, lab: 'After ' + yrs + ' years:', q: 'What is the ' + (cx.m ? 'value in dollars' : 'number') + ' after ' + yrs + ' years?', ans: [end], hint: N(start) + ' × ' + N(f) + ' × ' + N(f) + '.', why: eq(Y + ' = ' + N(start) + ' · ' + N(f) + '<sup>2</sup>') + eq(Y + ' = ' + N(start) + ' · ' + N(Math.round(f * f * 1e6) / 1e6)) + eq(Y + ' = ' + N(end)),
            trap: { v: others(end, [start + (grow ? 2 : -2) * r / 100 * start, walk(start, f, 1)]), say: 'The ' + r + '% is taken of a new amount each year, so it isn\'t the same change twice. Multiply by ' + N(f) + ' twice.' } }
        ],
        verify: function () { return close(end, start * Math.pow(f, yrs)) && (grow ? f > 1 : f < 1) && opt.choices[opt.ans] === expTxt(start, f, T); }
      };
    }
    // level 3: factor from two values, then doubling or halving periods
    var a3 = R.pick([2, 3, 4, 5, 6]), b3 = R.pick([2, 3, 4, 5]), g = R.pick([2, 3]), yg = walk(a3, b3, g), dbl = R.f() < 0.5;
    var start3 = dbl ? R.pick([20, 25, 40, 50, 100]) : R.pick([320, 640, 960, 1280, 1600]), per = R.pick([2, 3, 4, 5, 6]), times = R.pick([3, 4, 5]), hrs = per * times, end3 = walk(start3, dbl ? 2 : 0.5, times);
    return {
      q: 'Part 1: an exponential function ' + Y + ' = ' + A + ' · ' + B + '<sup>' + X + '</sup> passes through (0, ' + a3 + ') and (' + g + ', ' + N(yg) + '). Find ' + B + '.<br>Part 2: ' + (dbl ? 'A colony of ' + start3 + ' bacteria doubles every ' + per + ' hours. How many are there after ' + hrs + ' hours?' : 'A medicine has ' + start3 + ' mg in the blood, and the amount halves every ' + per + ' hours. How much is left after ' + hrs + ' hours?'),
      fig: XP.fig({ x: [-1, g + 1], y: [-Math.ceil(yg / 10), Math.ceil(yg * 1.2 / 10) * 10], step: [1, yg > 100 ? 50 : yg > 40 ? 10 : 5], pts: [{ x: 0, y: a3, t: '(0, ' + a3 + ')', c: 'c1' }, { x: g, y: yg, t: '(' + g + ', ' + yg + ')', c: 'c1' }], aria: 'Two points on an exponential graph: (0, ' + a3 + ') and (' + g + ', ' + yg + ').' }),
      steps: [
        { kind: 'do', type: 'num', lab: A + ' =', q: 'What is ' + A + '?', ans: [a3], hint: 'At ' + X + ' = 0, ' + Y + ' = ' + A + '.', why: 'The point (0, ' + a3 + ') gives ' + A + ' = ' + a3 + '.', trap: { v: others(a3, [yg]), say: A + ' is the value at ' + X + ' = 0.' } },
        { kind: 'do', type: 'num', lab: B + '<sup>' + g + '</sup> =', q: 'Put in (' + g + ', ' + N(yg) + '): ' + N(yg) + ' = ' + a3 + ' · ' + B + '<sup>' + g + '</sup>. What is ' + B + '<sup>' + g + '</sup>?', ans: [yg / a3], hint: 'Divide both sides by ' + a3 + '.', why: eq(B + '<sup>' + g + '</sup> = ' + N(yg) + ' ÷ ' + a3 + ' = ' + N(yg / a3)), trap: { v: others(yg / a3, [yg - a3]), say: A + ' multiplies, so divide by ' + a3 + '.' } },
        { kind: 'do', type: 'num', final: 1, lab: B + ' =', q: 'Which positive number to the power ' + g + ' is ' + N(yg / a3) + '?', ans: [b3], hint: g === 2 ? 'Take the square root.' : 'Try 2: 2<sup>3</sup> = 8. Try 3, 4, 5.', why: eq(N(b3) + '<sup>' + g + '</sup> = ' + N(yg / a3)) + 'So ' + B + ' = ' + b3 + ' and ' + expTxt(a3, b3) + '.', trap: { v: others(b3, [yg / a3 / g]), say: B + '<sup>' + g + '</sup> means ' + g + ' factors of ' + B + ', not ' + B + ' × ' + g + '.' } },
        { kind: 'do', type: 'num', lab: (dbl ? 'Doublings' : 'Halvings') + ' =', q: 'Part 2: how many times does it ' + (dbl ? 'double' : 'halve') + ' in ' + hrs + ' hours?', ans: [times], hint: hrs + ' ÷ ' + per + '.', why: eq(hrs + ' ÷ ' + per + ' = ' + times), trap: { v: others(times, [hrs]), say: 'It ' + (dbl ? 'doubles' : 'halves') + ' once every ' + per + ' hours, not every hour.' } },
        { kind: 'do', type: 'num', final: 1, lab: dbl ? 'Bacteria:' : 'Medicine:', unit: dbl ? '' : 'mg', q: 'How ' + (dbl ? 'many bacteria are there' : 'much is left') + ' after ' + hrs + ' hours?', ans: [end3], hint: start3 + ' × ' + (dbl ? '2' : '(0.5)') + '<sup>' + times + '</sup>.', why: eq(start3 + ' · ' + (dbl ? '2' : '(0.5)') + '<sup>' + times + '</sup> = ' + start3 + ' · ' + (dbl ? Math.pow(2, times) : '<span class="frac"><span>1</span><span>' + Math.pow(2, times) + '</span></span>')) + eq('= ' + num(end3)),
          trap: { v: others(end3, [dbl ? start3 * 2 * times : start3 / (2 * times), walk(start3, dbl ? 2 : 0.5, hrs)]), say: (dbl ? 'Doubling' : 'Halving') + ' ' + times + ' times multiplies by ' + (dbl ? '2' : '½') + ', ' + times + ' times over: ' + (dbl ? '2' : '(½)') + '<sup>' + times + '</sup>.' } }
      ],
      verify: function () { return close(a3 * Math.pow(b3, g), yg) && close(end3, start3 * Math.pow(dbl ? 2 : 0.5, hrs / per)); }
    };
  }

  SK[ID] = {
    id: ID, area: 'OA', name: 'Exponential growth and decay', full: 'Exponential growth and decay: y = a · bˣ',
    manip: manip, gen: function (level, R) { var p = gen(level, R); p.steps.forEach(function (s) { if (s.why) s.why = '<div>' + s.why + '</div>'; }); return p; },
    hook: {
      q: 'A phone loses 20% of its value every year. After 5 years, is it worth nothing?',
      choices: ['Yes: 5 × 20% = 100%', 'No: it keeps 80% of what is left each year, so it never reaches 0'], ans: 1,
      after: 'Each year it is multiplied by 0.8. After 5 years it still has 0.8<sup>5</sup> ≈ 33% of its value. Repeated percent changes multiply: that is exponential decay.'
    },
    notes: [
      { text: 'An <b>exponential</b> function multiplies by the same factor each step: ' + Y + ' = ' + A + ' · ' + B + '<sup>' + X + '</sup>. Make ' + Y + ' = 3 · 2<sup>' + X + '</sup>.',
        manip: { a: 1, b: 3 }, blank: { type: 'manip', check: function (s) { return s.a === 3 && s.b === 2; }, ans: 'a = 3, b = 2', fill: function (m) { m.set({ a: 3, b: 2 }); }, no: 'Set a to 3 and choose factor b = 2.' },
        keep: Y + ' = 3 · 2<sup>' + X + '</sup>: 3, 6, 12, 24, 48.' },
      { text: 'What is ' + Y + ' when ' + X + ' = 0?',
        blank: { type: 'type', text: Y + ' = 3 · 2<sup>0</sup> = {{0}}', ans: [3], no: '2<sup>0</sup> = 1.' },
        keep: A + ' is the <b>starting value</b> (at ' + X + ' = 0): here {{0}}. ' + B + ' is the <b>factor</b>.' },
      { text: 'Choose ' + B + ' = 0.5. What happens?',
        manip: { a: 8, b: 2 }, blank: { type: 'choose', choices: ['It halves each step: decay', 'It goes down by 0.5 each step', 'It grows'], ans: 0, no: 'Multiplying by 0.5 halves.' },
        keep: B + ' &gt; 1: <b>growth</b>. 0 &lt; ' + B + ' &lt; 1: <b>decay</b>.' },
      { text: 'Up 10% a year: each year you keep 100% and add 10%. What is the factor?',
        blank: { type: 'type', text: B + ' = 1 + 0.10 = {{0}}', ans: [1.1], no: '110% = 1.1.' },
        keep: 'Up ' + v('r') + '%: ' + B + ' = 1 + ' + v('r') + '. Down ' + v('r') + '%: ' + B + ' = 1 − ' + v('r') + ' (' + v('r') + ' as a decimal).' },
      { text: 'Down 20% a year?',
        blank: { type: 'choose', choices: ['0.8', '0.2', '1.2'], ans: 0, no: '100% − 20% = 80% is left.' },
        keep: 'Down 20%: ' + B + ' = 0.8. Trap: 0.2 would keep only 20%.' },
      { text: 'Omar says $1000 up 10% a year for 2 years is $1200. Is he right?',
        blank: { type: 'choose', choices: ['No: 1000 · 1.1<sup>2</sup> = $1210, because year 2\'s 10% is of $1100', 'Yes: 10% + 10% = 20%'], ans: 0, no: '1000 × 1.1 = 1100, then 1100 × 1.1 = 1210.' },
        keep: 'Trap: percent changes multiply. 1000 · 1.1<sup>2</sup> = 1210, not 1200.' }
    ],
    example: {
      q: 'A painting is worth $5000 and gains 20% in value each year. Find its value after 3 years.',
      steps: [
        { type: 'num', q: 'Factor ' + B + ' = ?', ans: [1.2] },
        { type: 'mc', q: 'Which equation?', choices: [expTxt(5000, 1.2, T), expTxt(5000, 0.2, T), Y + ' = 5000 + 1000' + T], ans: 0 },
        { type: 'num', q: 'Value after 3 years?', ans: [8640] }
      ],
      whys: ['Up 20%: 1 + 0.2 = 1.2.', 'Start × factor<sup>' + T + '</sup>.', eq('5000 · 1.2<sup>3</sup> = 5000 · 1.728') + eq('= $8,640')]
    },
    summaryTitle: 'Exponential growth and decay'
  };
})();
