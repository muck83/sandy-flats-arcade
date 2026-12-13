/* Skill: Residuals and how good a line of fit is (sp-residuals). Algebra 1 extension (past the MAP map).
   Built for the Sandy Flats skill engine (warmup-engine.js) with the shared graph helper skills/x-plot.js: fill-in notes
   with a scatter-plot manipulative (change the slope and the intercept of a line through six points; each point's
   residual is drawn as a stick, orange above the line and blue below, and the sum of squared residuals updates live),
   guided practice in decide / do steps, then On your own.
   level 1: one residual from a model, and what its sign means. level 2: four residuals, the worst prediction, and
   whether the line is too low, too high or a fair fit. level 3 (stretch): compare two lines by the sum of squared
   residuals, then read a residual plot (a curved pattern means a line is the wrong model).
   Every answer is computed, then checked a second, independent way (each data point rebuilt from its residual). */
(function () {
  'use strict';
  var ID = 'sp-residuals', SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; }, XP = window.SFA_XPLOT;
  if (!XP) return;
  var N = XP.N, P = XP.P, num = XP.num, others = XP.others, mc = XP.mc, close = XP.close;
  var v = function (s) { return '<i class="mv">' + s + '</i>'; }, X = v('x'), YH = v('ŷ');
  function eq(h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; }
  var UP = function (h) { return '<span class="xp-rise">' + h + '</span>'; }, DN = function (h) { return '<span class="xp-run">' + h + '</span>'; };
  var S = function (r) { return r > 0 ? '+' + N(r) : N(r); };   // a residual with its sign
  // ŷ = mx + b as text
  function lineT(m, b) { var mt = m === 1 ? '' : m === -1 ? '−' : N(m); return YH + ' = ' + mt + X + (b ? (b < 0 ? ' − ' + N(-b) : ' + ' + N(b)) : ''); }

  /* ---------------- the manipulative: six points and a line you can move ----------------
     cfg: { m, b } — the starting line. still: hidden. */
  var MP = [[1, 3], [2, 4], [3, 7], [4, 8], [5, 9], [6, 12]];
  function draw(st) {
    var m = st.m, b = st.b, c = { x: [-0.5, 7.5], y: [-1, 15], step: [1, 1], labStep: [1, 2], curves: [{ f: function (x) { return m * x + b; }, c: 'c2' }], pts: [], segs: [] }, ss = 0, up = 0, dn = 0, rs = [];
    MP.forEach(function (p) {
      var yh = m * p[0] + b, r = Math.round((p[1] - yh) * 100) / 100; rs.push(r); ss += r * r;
      if (r > 0) up++; else if (r < 0) dn++;
      if (r) c.segs.push({ p: [p[0], yh], q: [p[0], p[1]], c: r > 0 ? 'c3' : 'c4', wd: 3.5 });
      c.pts.push({ x: p[0], y: p[1], c: 'c1' });
    });
    c.aria = 'Six data points and the line ' + lineT(m, b).replace(/<[^>]+>/g, '') + ', with the residuals drawn as sticks.';
    return { svg: XP.svg(c), read: lineT(m, b) + '. Residuals: ' + rs.map(function (r) { return r > 0 ? UP(S(r)) : r < 0 ? DN(S(r)) : '0'; }).join(', ') + '.<br>' +
      UP(up + ' above') + ', ' + DN(dn + ' below') + '. Sum of squared residuals = <b>' + N(Math.round(ss * 100) / 100) + '</b> (smaller is a better fit).' };
  }
  function manip(cfg) {
    cfg = cfg || {};
    var st = { m: cfg.m == null ? 1 : cfg.m, b: cfg.b == null ? 3 : cfg.b };
    return XP.live(cfg, st, [{ key: 'm', label: 'slope', lo: 0, hi: 3, step: 0.5 }, { key: 'b', label: 'intercept', lo: -3, hi: 6 }], draw);
  }

  var CTX = [
    { x: 'hours of practice', y: 'test score', u: 'points', m: [3, 4, 5], b: [50, 55, 60], xs: [1, 8], ymax: 110, ys: 10 },
    { x: 'age of a tree (years)', y: 'height (ft)', u: 'ft', m: [2, 3], b: [1, 2, 4], xs: [2, 10], ymax: 40, ys: 5 },
    { x: 'temperature drop (°C)', y: 'cups of cocoa sold', u: 'cups', m: [4, 5, 6], b: [10, 12, 20], xs: [1, 9], ymax: 90, ys: 10 }
  ];
  function scatter(cx, pts, m, b, extra) {
    return XP.fig({ x: [-0.5, cx.xs[1] + 1.5], y: [0, cx.ymax], step: [1, cx.ys], curves: [{ f: function (x) { return m * x + b; }, c: 'c2' }], pts: pts.map(function (p) { return { x: p[0], y: p[1], c: 'c1', t: p[2] }; }),
      aria: 'A scatter plot of ' + cx.y + ' against ' + cx.x + ', with the line ' + lineT(m, b).replace(/<[^>]+>/g, '') + '.' }, extra);
  }

  /* ---------------- the problems ---------------- */
  function gen(level, R) {
    if (level === 1) {
      var cx = R.pick(CTX), m = R.pick(cx.m), b = R.pick(cx.b), x = R.i(cx.xs[0], cx.xs[1]), yh = m * x + b, r;
      do { r = R.i(-6, 6); } while (r === 0);
      var y = yh + r;
      var form = mc(R, [['actual − predicted', null], ['predicted − actual', 'That flips the sign. A point above the line should give a positive residual: actual − predicted.'], ['the predicted value', 'The prediction is only half of it. The residual is how far the actual value is from it.']],
        { kind: 'decide', key: 'rs-form', q: 'A residual is…', hint: 'It measures how far the real point is from the line, up being positive.', why: 'Residual = actual ' + v('y') + ' − predicted ' + YH + '.' });
      var sign = mc(R, [[r > 0 ? 'Above the line: it did better than the model predicted' : 'Below the line: it did worse than the model predicted', null],
        [r > 0 ? 'Below the line: it did worse than the model predicted' : 'Above the line: it did better than the model predicted', 'Look at the sign: actual − predicted = ' + S(r) + ' means the actual value is ' + (r > 0 ? 'more' : 'less') + ' than predicted.'],
        ['On the line: the model is exact', 'The residual isn\'t 0, so the point is off the line.']],
        { kind: 'do', key: 'rs-sign', final: 1, q: 'The residual is ' + S(r) + '. Where is the point?', ownq: 'A residual of ' + S(r) + ' means the point is…', hint: 'Positive: actual is bigger than predicted.', why: 'A ' + (r > 0 ? 'positive' : 'negative') + ' residual means the point is ' + (r > 0 ? 'above' : 'below') + ' the line.' });
      return {
        q: 'A model for ' + cx.y + ' from ' + cx.x + ' is ' + lineT(m, b) + '. One data point is (' + x + ', ' + y + '). Find its residual.',
        fig: scatter(cx, [[x, y, '(' + x + ', ' + y + ')']], m, b),
        steps: [
          form,
          { kind: 'do', type: 'num', lab: 'Predicted ' + YH + ' =', raw: true, unit: cx.u, q: 'What does the model predict when ' + X + ' = ' + x + '?', ans: [yh], hint: 'Put ' + x + ' in for ' + X + '.', why: eq(YH + ' = ' + N(m) + ' × ' + x + ' + ' + N(b) + ' = ' + N(yh)),
            trap: { v: others(yh, [y, m * x, m + x + b]), say: 'Substitute ' + X + ' = ' + x + ' into the model: ' + N(m) + ' × ' + x + ' + ' + N(b) + '.' } },
          { kind: 'do', type: 'num', final: 1, lab: 'Residual =', unit: cx.u, q: 'Residual = ' + N(y) + ' − ' + P(yh) + ' = ?', ownq: 'The residual for (' + N(x) + ', ' + N(y) + ')', ans: [r], hint: 'Actual − predicted. It can be negative.', why: eq(N(y) + ' − ' + P(yh) + ' = ' + N(r) + ' ' + cx.u),
            trap: { v: others(r, [-r, Math.abs(r)]), say: 'Actual minus predicted: ' + N(y) + ' − ' + P(yh) + '. Keep the sign.' } },
          sign
        ],
        verify: function () { return close(m * x + b + r, y) && r !== 0 && form.choices[form.ans] === 'actual − predicted'; }
      };
    }
    if (level === 2) {
      var c2 = R.pick(CTX), m2 = R.pick(c2.m), b2 = R.pick(c2.b), mode = R.pick(['low', 'high', 'fair']), xs = [], rs, k;
      while (xs.length < 4) { k = R.i(c2.xs[0], c2.xs[1]); if (xs.indexOf(k) < 0) xs.push(k); }
      xs.sort(function (p, q) { return p - q; });
      for (;;) {
        rs = xs.map(function () { return mode === 'low' ? R.i(1, 5) : mode === 'high' ? -R.i(1, 5) : R.pick([-4, -3, -2, -1, 1, 2, 3, 4]); });
        var mx = Math.max.apply(null, rs.map(Math.abs)), nmax = rs.filter(function (r) { return Math.abs(r) === mx; }).length;
        var pos = rs.filter(function (r) { return r > 0; }).length;
        if (nmax === 1 && (mode !== 'fair' || pos === 2)) break;
      }
      var ys = xs.map(function (x, i) { return m2 * x + b2 + rs[i]; }), worst = rs.map(Math.abs).indexOf(Math.max.apply(null, rs.map(Math.abs)));
      var nm = ['A', 'B', 'C', 'D'];
      var wo = [['Point ' + nm[worst] + ' (' + xs[worst] + ', ' + ys[worst] + ')', null]];
      [0, 1, 2, 3].filter(function (i) { return i !== worst; }).slice(0, 2).forEach(function (i) { wo.push(['Point ' + nm[i] + ' (' + xs[i] + ', ' + ys[i] + ')', 'Its residual is ' + S(rs[i]) + '. Look for the residual farthest from 0, whatever its sign.']); });
      var worstQ = mc(R, wo, { kind: 'do', key: 'rs-worst', q: 'Which point does the model predict worst?', hint: 'The biggest residual ignoring the sign (a residual of −5 is a worse miss than +3).', why: 'Point ' + nm[worst] + ' has the residual farthest from 0: ' + S(rs[worst]) + '.' });
      var V = { low: 'Too low: every point is above the line', high: 'Too high: every point is below the line', fair: 'A fair fit: points above and below, residuals small' };
      var say = { low: 'Every residual is positive, so every point is above the line: the line is too low.', high: 'Every residual is negative, so every point is below the line: the line is too high.', fair: 'The residuals have mixed signs and are small: a fair fit.' };
      var vo = [[V[mode], null]].concat(['low', 'high', 'fair'].filter(function (t) { return t !== mode; }).map(function (t) { return [V[t], say[mode]]; }));
      var verdict = mc(R, vo, { kind: 'do', key: 'rs-verdict', final: 1, q: 'The residuals are ' + rs.map(S).join(', ') + '. How good is the line?', ownq: 'How good is the line ' + lineT(m2, b2) + ' for these points?', hint: 'A good line has points on both sides: some residuals positive, some negative.', why: say[mode] });
      return {
        q: 'The line ' + lineT(m2, b2) + ' models ' + c2.y + ' from ' + c2.x + '. Find the residual of each point, then judge the line.',
        fig: scatter(c2, xs.map(function (x, i) { return [x, ys[i], nm[i]]; }), m2, b2, XP.table([['', 'A', 'B', 'C', 'D'], [X, xs[0], xs[1], xs[2], xs[3]], [v('y'), ys[0], ys[1], ys[2], ys[3]]])),
        steps: [
          { kind: 'do', type: 'num', lab: 'Residuals A, B, C, D =', unit: c2.u, q: 'Find the four residuals (actual − predicted).', ans: rs, hint: 'For each point: ' + v('y') + ' − (' + N(m2) + X + ' + ' + N(b2) + ').', why: xs.map(function (x, i) { return eq(nm[i] + ': ' + ys[i] + ' − ' + (m2 * x + b2) + ' = ' + N(rs[i])); }).join(''),
            trap: { v: others(0, rs.map(function (r) { return -r; })).filter(function (t) { return rs.every(function (r) { return !close(t, r); }); }), say: 'Actual − predicted, not predicted − actual: a point above the line has a positive residual.' } },
          worstQ,
          verdict
        ],
        verify: function () { return xs.every(function (x, i) { return close(ys[i] - (m2 * x + b2), rs[i]); }) && (mode === 'low' ? rs.every(function (r) { return r > 0; }) : mode === 'high' ? rs.every(function (r) { return r < 0; }) : rs.some(function (r) { return r > 0; }) && rs.some(function (r) { return r < 0; })); }
      };
    }
    // level 3: two lines by the sum of squared residuals, then a residual plot
    var x3 = [1, 2, 3, 4], mA = R.pick([2, 3]), bA = R.i(1, 4), rA, rB, mB, bB, ssA, ssB, y3, tries = 0;
    for (;;) {
      tries++;
      rA = x3.map(function () { return R.pick([-2, -1, 0, 1, 2]); });
      y3 = x3.map(function (x, i) { return mA * x + bA + rA[i]; });
      mB = mA + R.pick([-1, 1]); bB = bA + (mB > mA ? -R.i(1, 2) : R.i(1, 2));
      rB = x3.map(function (x, i) { return y3[i] - (mB * x + bB); });
      ssA = rA.reduce(function (s, r) { return s + r * r; }, 0); ssB = rB.reduce(function (s, r) { return s + r * r; }, 0);
      if (ssA !== ssB && rB.every(function (r) { return Math.abs(r) <= 6; }) && y3.every(function (y) { return y > 0; })) break;
    }
    var better = ssA < ssB ? 'A' : 'B', curved = R.f() < 0.5;
    var cmp = mc(R, [['Line ' + better + ': its sum of squared residuals is smaller', null], ['Line ' + (better === 'A' ? 'B' : 'A') + ': its sum is bigger, so it covers more points', 'A bigger sum means the points are farther from the line. Smaller is better.'], ['They fit equally well: both have residuals of both signs', 'Signs alone don\'t settle it. Compare the sums of squares: ' + ssA + ' and ' + ssB + '.']],
      { kind: 'do', key: 'rs-cmp', final: 1, q: 'Sums of squared residuals: A ' + ssA + ', B ' + ssB + '. Which line fits better?', ownq: 'Which line fits the four points better?', hint: 'The line closer to the points overall has the smaller sum.', why: 'Line ' + better + ' (' + Math.min(ssA, ssB) + ' &lt; ' + Math.max(ssA, ssB) + ').' });
    var plot = mc(R, [[curved ? 'No: the residuals make a curved pattern, so the data curves' : 'Yes: the residuals are scattered with no pattern', null], [curved ? 'Yes: the residuals are small' : 'No: some residuals are negative', curved ? 'Small isn\'t enough: a U-shaped pattern means a curve would fit better than any line.' : 'Negative residuals are normal. What matters is whether they make a pattern.'], [curved ? 'Yes: there are points above and below 0' : 'No: the points are not on a straight line', curved ? 'Above and below in a U shape is a pattern, not random scatter.' : 'A residual plot should look random, and this one does.']],
      { kind: 'do', key: 'rs-plot', final: 1, q: 'Part 2: the second graph is a residual plot for a different data set. Is a linear model right for that data?', hint: 'Random scatter around 0: a line is fine. A curve or U shape: it is not.', why: curved ? 'The residuals go down then up: the data bends, so a line is the wrong model.' : 'No pattern around 0: a linear model is appropriate.' });
    var rp = [1, 2, 3, 4, 5, 6, 7].map(function (x) { return [x, curved ? Math.round(((x - 4) * (x - 4) - 4) * 0.7 * 10) / 10 : [0.8, -1.2, 0.4, 1.4, -0.9, -0.3, 1][x - 1] * (R.f() < 0.5 ? 1 : -1)]; });
    var plotSvg = XP.svg({ x: [-0.5, 8], y: [-4, 6], step: [1, 1], labStep: [1, 2], yName: 'residual', pts: rp.map(function (p) { return { x: p[0], y: p[1], c: 'c3' }; }), segs: [{ p: [0, 0], q: [8, 0], c: 'c5', dash: true, wd: 2 }], aria: curved ? 'A residual plot whose points make a U shape.' : 'A residual plot whose points are scattered above and below 0 with no pattern.' });
    var tab = XP.table([[X, 1, 2, 3, 4], [v('y'), y3[0], y3[1], y3[2], y3[3]], ['A: residual', S(rA[0]), S(rA[1]), S(rA[2]), S(rA[3])]]);
    return {
      q: 'Line A is ' + lineT(mA, bA) + ' and line B is ' + lineT(mB, bB) + '. The residuals for line A are in the table. Find line B\'s residuals, compare the sums of squared residuals, then read the residual plot.',
      fig: { html: '<div class="xp-fig">' + XP.svg({ x: [-0.5, 5], y: [-1, Math.max.apply(null, y3) + 3], step: [1, 2], curves: [{ f: function (x) { return mA * x + bA; }, c: 'c2', lab: 'A' }, { f: function (x) { return mB * x + bB; }, c: 'c4', dash: true, lab: 'B', labX: 4.6 }], pts: x3.map(function (x, i) { return { x: x, y: y3[i], c: 'c1' }; }), aria: 'Four points with line A and line B drawn.' }) + '</div>' + tab + '<div class="xp-fig">' + plotSvg + '</div>' },
      steps: [
        { kind: 'do', type: 'num', lab: 'Line B residuals =', q: 'Find line B\'s residual at ' + X + ' = 1, 2, 3, 4.', ans: rB, hint: 'Line B predicts ' + lineT(mB, bB) + '. Actual − predicted for each.', why: x3.map(function (x, i) { return eq(y3[i] + ' − ' + P(mB * x + bB) + ' = ' + N(rB[i])); }).join(''),
          trap: { v: others(0, rA.concat(rB.map(function (r) { return -r; }))).filter(function (t) { return rB.every(function (r) { return !close(t, r); }); }), say: 'Use line B\'s predictions (' + lineT(mB, bB) + '), and actual − predicted.' } },
        { kind: 'decide', key: 'rs-sq', type: 'mc', q: 'Why square the residuals before adding them?', choices: ['So negatives don\'t cancel positives', 'To make the numbers bigger', 'Because residuals are areas'], ans: 0, trap: [{ choice: 1, say: 'Bigger isn\'t the point: −3 and +3 would add to 0 and hide two misses.' }, { choice: 2, say: 'A residual is a vertical distance. Squaring just makes every miss count as positive.' }], hint: 'What is −2 + 2?', why: 'Squares are never negative, so every miss adds to the total.' },
        { kind: 'do', type: 'num', lab: 'Sum of squares: A, B =', q: 'Add the squared residuals for each line.', ans: [ssA, ssB], hint: 'Square each residual (a negative squared is positive), then add.', why: eq('A: ' + rA.map(function (r) { return P(r) + '<sup>2</sup>'; }).join(' + ') + ' = ' + ssA) + eq('B: ' + rB.map(function (r) { return P(r) + '<sup>2</sup>'; }).join(' + ') + ' = ' + ssB),
          trap: { v: others(ssA, [rA.reduce(function (s, r) { return s + r; }, 0), rA.reduce(function (s, r) { return s + Math.abs(r); }, 0)]).concat(others(ssB, [rB.reduce(function (s, r) { return s + r; }, 0), rB.reduce(function (s, r) { return s + Math.abs(r); }, 0)])), say: 'Square each residual first, then add the squares.' } },
        cmp,
        plot
      ],
      verify: function () { return x3.every(function (x, i) { return close(mA * x + bA + rA[i], y3[i]) && close(mB * x + bB + rB[i], y3[i]); }) && (better === 'A') === (ssA < ssB) && tries < 400; }
    };
  }

  SK[ID] = {
    id: ID, area: 'SP', name: 'Residuals and how good a line of fit is', full: 'Residuals and how good a line of fit is',
    manip: manip, gen: function (level, R) { var p = gen(level, R); p.steps.forEach(function (s) { if (s.why) s.why = '<div>' + s.why + '</div>'; }); return p; },
    hook: {
      q: 'A weather app predicted 24 °C. It was really 21 °C. By how much did the prediction miss?',
      choices: ['It was 3 degrees too high (21 − 24 = −3)', 'It was 3 degrees too low', 'It was right'], ans: 0,
      after: 'Actual − predicted = 21 − 24 = −3. That miss is a residual. Its sign says which way the model was wrong, and its size says by how much.'
    },
    notes: [
      { text: 'Six points and a line. Set the line to ' + YH + ' = 2' + X + ' + 1.',
        manip: { m: 1, b: 3 }, blank: { type: 'manip', check: function (s) { return s.m === 2 && s.b === 1; }, ans: 'slope 2, intercept 1', fill: function (m) { m.set({ m: 2, b: 1 }); }, no: 'Set the slope to 2 and the intercept to 1.' },
        keep: 'Each stick joins a point to the line, straight up or down. Its length is that point\'s <b>residual</b>.' },
      { text: 'At ' + X + ' = 3 the line predicts 2 × 3 + 1 = 7, and the point is (3, 7). The residual is…',
        blank: { type: 'type', text: '7 − 7 = {{0}}', ans: [0], no: 'Actual 7 − predicted 7.' },
        keep: '<div class="eqbox">residual = actual ' + v('y') + ' − predicted ' + YH + '</div> At (3, 7) it is {{0}}: the point is on the line.' },
      { text: 'At ' + X + ' = 6 the line predicts 13, but the point is (6, 12). The residual is…',
        blank: { type: 'type', text: '12 − 13 = {{0}}', ans: [-1], no: 'Actual minus predicted: 12 − 13.' },
        keep: '(6, 12) has residual {{0}}. ' + UP('Positive') + ': the point is above the line. ' + DN('Negative') + ': below it.' },
      { text: 'Look at ' + YH + ' = 2' + X + ' + 1 again: every stick points down, so no point is above the line. What does that tell you?',
        blank: { type: 'choose', choices: ['The line is too high: a good line has points on both sides', 'It is a great fit', 'Residuals are always negative'], ans: 0, no: 'All the misses go the same way, so the line misses in one direction.' },
        keep: 'A good line has residuals of both signs, scattered with no pattern.' },
      { text: 'To compare lines we add up the <b>squared</b> residuals. Why squared?',
        blank: { type: 'choose', choices: ['So negative residuals don\'t cancel positive ones', 'To make the numbers easier', 'Because the graph is a square'], ans: 0, no: '−2 + 2 = 0, but those are two misses.' },
        keep: 'Sum of squared residuals: the smaller it is, the better the line fits.' },
      { text: 'Find the slope and intercept that make the sum smallest. Which is best?',
        blank: { type: 'choose', choices: ['Slope 1.5, intercept 2 (sum 2.75)', 'Slope 1, intercept 3 (sum 14)', 'Slope 2, intercept 1 (sum 7)'], ans: 0, no: 'Try each one and read the sum below the graph.' },
        keep: 'The best line (the least-squares line) makes the sum of squared residuals as small as possible.' },
      { text: 'A residual plot shows a U shape. That means…',
        blank: { type: 'choose', choices: ['The data curves, so a line is the wrong model', 'The line is perfect', 'There is no relationship'], ans: 0, no: 'A pattern in the residuals is something the line missed.' },
        keep: 'Residual plot: random scatter → a line is fine. A curve or U shape → use a curved model.' }
    ],
    example: {
      q: 'A model is ' + YH + ' = 3' + X + ' + 5. The data point (4, 14) has what residual? Is it above or below the line?',
      steps: [
        { type: 'num', q: 'Predicted ' + YH + ' at ' + X + ' = 4?', ans: [17] },
        { type: 'num', q: 'Residual?', ans: [-3] },
        { type: 'mc', q: 'Above or below the line?', choices: ['Below', 'Above'], ans: 0 }
      ],
      whys: [eq(YH + ' = 3 × 4 + 5 = 17'), eq('14 − 17 = −3'), 'Negative residual: the point is 3 below the line.']
    },
    summaryTitle: 'Residuals and how good a line of fit is'
  };
})();
