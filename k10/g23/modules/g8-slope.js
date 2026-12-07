/* Module: Slope and linear equations (g8-slope, Grade 8, 8.EE.5-6 and 8.F.3-4). The Grade 8 flagship
   (curriculum/k10/MANIPULATIVES-RESEARCH.md, Grade 8 section).
   Representations, in the research's order: (1) a ratio table becomes points on a graph of a proportional context, and
   the unit rate is the slope (Lobato: slope grows out of ratio-as-measure: steepness of ramps, litres per minute,
   km per hour, not out of counting squares); (2) slope triangles on a grid (g23/cgrid.js, triangle mode): slide and
   resize the triangle and rise ÷ run never changes, because the triangles are similar (8.EE.6); (3) a linked
   table-graph-equation with a starting value (cgrid line mode: sliders for m and b move the line, the table with its
   "+m" between rows and the equation y = mx + b together); (4) the symbols: m = change in y ÷ change in x from two
   points, then y = mx + b. "For every +1 in x, y changes by m" is the language throughout; the slope is never called
   "the number in front of x" before the rate meaning is there, and lines that miss the origin come early.
   The detective reads wrong answers against the research tags: run-over-rise ((1, 2) to (3, 8) gives 1/3),
   subtraction-order-mixed ((8 − 2) ÷ (1 − 3) = −3), sign-of-slope (a falling line given m = 2), m-b-swap
   (y = 3 + 2x gives m = 3), intercept-as-x (y = 2x + 4 crosses (4, 0)), count-squares-scale (counts squares when each
   is 5 units), horizontal-vertical-confused (flat line "undefined"), steepness-only (m = −3 "less steep" than m = 1),
   plus three of our own: ignores-run (takes the change per row as the rate when x goes up by 2 or 3), first-row-as-b
   (reads the first y in a table as b when the table does not start at x = 0) and nonlinear-as-linear (transfer, 8.F.3).
   "More than one way" has its own group (twoways): the slope from two different triangles, from a table and then the
   graph, or from two points and then two other points on the same line.
   Contexts: ramps at AISR, a water tank, the Riyadh Metro, a desert cyclist, a Riyadh taxi, a phone battery, a gym
   membership, a date shop in the souq, a Tokyo bullet train. Slopes that are negative are dialled with the signed dial;
   fractional slopes are chosen. Every answer is computed from its numbers and re-derived by g23/tools/validate.js. */
(function () {
  var S = G23.S, M = '−';
  var VULGAR = { '1/2': '½', '1/3': '⅓', '2/3': '⅔', '1/4': '¼', '3/4': '¾', '1/5': '⅕', '2/5': '⅖', '3/5': '⅗', '4/5': '⅘' };
  function frac(v) { for (var d = 1; d <= 24; d++) { var n = Math.round(v * d); if (Math.abs(n / d - v) < 1e-9) return { n: n, d: d }; } return null; }
  function f(v) { if (v == null || !isFinite(v)) return 'undefined'; if (Math.abs(v) < 1e-9) return '0'; var q = frac(v), s = !q ? String(Math.abs(v)) : q.d === 1 ? String(Math.abs(q.n)) : Math.abs(q.n) + '/' + q.d; return (v < 0 ? M : '') + s; }
  function mxT(m) { if (!m) return ''; var q = frac(Math.abs(m)), s = q.d === 1 ? (q.n === 1 ? '' : String(q.n)) : (VULGAR[q.n + '/' + q.d] || '(' + q.n + '/' + q.d + ')'); return (m < 0 ? M : '') + s + 'x'; }
  function eq(m, b, y, x) { var t = mxT(m); if (x) t = t.replace(/x$/, x); y = y || 'y'; if (!t) return y + ' = ' + f(b); return b ? y + ' = ' + t + ' ' + (b < 0 ? M : '+') + ' ' + f(Math.abs(b)) : y + ' = ' + t; }
  function pt(p) { return '(' + f(p[0]) + ', ' + f(p[1]) + ')'; }
  // the spoken form: fractions, signs and units read aloud
  function spoken(cap) {
    return cap.replace(/½/g, ' one half ').replace(/⅔/g, ' two thirds ').replace(/⅓/g, ' one third ').replace(/(\d+)\/(\d+)/g, '$1 over $2').replace(/÷/g, ' divided by ')
      .replace(/ − /g, ' minus ').replace(/−(?=[\dx(])/g, 'negative ').replace(/ \+ /g, ' plus ').replace(/ = /g, ' equals ').replace(/²/g, ' squared')
      .replace(/ SAR/g, ' riyals').replace(/ km\b/g, ' kilometres').replace(/ L\b/g, ' litres').replace(/ {2,}/g, ' ').replace(/ ([.,?!:])/g, '$1').trim();
  }
  function T(cap, sp) { var s = sp || spoken(cap); return s === cap ? S(cap) : S(cap, s); }
  function cyc(list, k) { var n = list.length, out = []; for (var i = 0; i < n; i++) out.push(list[(i - k + n * 3) % n]); return { choices: out, ans: k % n, orig: function (j) { return (j - k + n * 3) % n; } }; }
  // choices with one tag per wrong option: list[0] is right, [text, tag]
  function opts(list, k) { var c = cyc(list.map(function (x) { return x[0]; }), k); return { choices: c.choices, ans: c.ans, detect: function (i) { var j = c.orig(i); return j === 0 ? [] : [list[j][1] || 'slope-error']; } }; }
  var D = { places: ['t', 'o'], signed: true }, DU = { places: ['t', 'o'] }, D3 = { places: ['h', 't', 'o'] }, D3S = { places: ['h', 't', 'o'], signed: true };
  function grid(cfg) { return { tool: 'cgrid', cfg: Object.assign({ still: true }, cfg) }; }
  function tbl(xn, yn, xs, ys, o) {
    o = o || {}; var h = '<table class="cg-table"><tbody><tr><th>' + xn + '</th>' + xs.map(function (x) { return '<td>' + f(x) + '</td>'; }).join('') + '</tr><tr><th>' + yn + '</th>' + ys.map(function (y, i) { return '<td' + ((o.hide || []).indexOf(i) >= 0 ? ' class="cg-q">?' : '>' + f(y)) + '</td>'; }).join('') + '</tr>';
    if (o.diffs) h += '<tr class="cg-diff"><th></th>' + xs.map(function (x, i) { return i ? '<td><span class="cg-dx">+' + f(x - xs[i - 1]) + '</span>' + (o.diffs === 'x' ? '' : '<span class="cg-dy">' + (ys[i] - ys[i - 1] >= 0 ? '+' : '') + f(ys[i] - ys[i - 1]) + '</span>') + '</td>' : '<td></td>'; }).join('') + '</tr>';
    return '<div class="cg cg-still" style="padding:10px 8px">' + h + '</tbody></table>' + (o.cap ? '<div class="cg-strip">' + o.cap + '</div>' : '') + '</div>';
  }
  function words(t) { return '<div class="cg cg-still"><div class="cg-strip" style="font-size:22px">' + t + '</div></div>'; }

  /* ---------- detectors ---------- */
  // a slope dialled from a rise and a run. o: { order: two points given (−m reads as subtraction order), b, sx, sy }
  function detSlope(rise, run, o) {
    o = o || {}; var m = rise / run;
    return function (v) {
      if (run !== 1 && Math.abs(run) !== 1 && v === rise) return ['ignores-run'];
      if (rise && Number.isInteger(run / rise) && v === run / rise) return ['run-over-rise'];
      if (m && v === -m) return [o.order ? 'subtraction-order-mixed' : 'sign-of-slope'];
      if (o.sy && o.sy !== (o.sx || 1) && v === m * (o.sx || 1) / o.sy) return ['count-squares-scale'];
      if (o.b != null && v === o.b) return ['m-b-swap'];
      if (Math.abs(v - m) === 1) return ['slip'];
      return ['slope-error'];
    };
  }
  // b dialled from a table that starts at x0 (not 0)
  function detB(b, m, y0) { return function (v) { return v === y0 ? ['first-row-as-b'] : v === m ? ['m-b-swap'] : Math.abs(v - b) === Math.abs(m) || Math.abs(v - b) === 1 ? ['slip'] : ['slope-error']; }; }
  // a line set on the sliders
  function detLine(m, b, xint) { return function (st) { if (!st || st.m == null) return ['slope-error']; if (st.m === b && st.b === m && m !== b) return ['m-b-swap']; if (st.m === -m && m) return ['sign-of-slope']; if (xint != null && st.b === xint) return ['intercept-as-x']; return ['slope-error']; }; }

  /* ---------- on my own: rate (unit rate, proportional) ---------- */
  function rateTable(ctx, xn, yn, xs, rate, say, k) {
    var ys = xs.map(function (x) { return x * rate; }), dx = xs[1] - xs[0];
    return { group: 'rate', dim: 'procedure', claim: 'rate', kind: 'dial', ans: rate, data: { calc: [ys[1], '-', ys[0], '/', dx] }, dial: rate >= 100 ? D3 : DU, fig: { html: tbl(xn, yn, xs, ys) }, say: T(say),
      detect: function (v) { return dx !== 1 && v === ys[1] - ys[0] ? ['ignores-run'] : Math.abs(v - rate) === 1 ? ['slip'] : ['slope-error']; } };
  }
  function rateGraph(rate, sy, xMax, p1, p2, xl, yl, say) {
    return { group: 'rate', dim: 'procedure', claim: 'rate', kind: 'dial', ans: rate, data: { calc: [p2[1], '-', p1[1], '/', p2[0] - p1[0]] }, dial: DU,
      fig: grid({ x: [0, xMax], y: [0, sy * 10], sy: sy, xLabel: xl, yLabel: yl, line: { m: rate, b: 0 }, points: [[p1[0], p1[1], pt(p1)], [p2[0], p2[1], pt(p2)]], alt: 'A straight line through the origin with two points marked' }),
      say: T(say), detect: detSlope(p2[1] - p1[1], p2[0] - p1[0], { sy: sy }) };
  }
  function rateWords(say, list, k) { var o = opts(list, k); return { group: 'rate', dim: 'concept', claim: 'rate', kind: 'choose', say: T(say), choices: o.choices, ans: o.ans, detect: o.detect }; }
  function rateSupport() {
    return { group: 'rate', dim: 'procedure', claim: 'rate', support: true, kind: 'tool', tool: 'cgrid',
      cfg: { mode: 'line', x: [0, 6], y: [0, 24], sy: 2, ms: [0, 1, 2, 3, 4, 5, 6], m0: 1, b0: 0, lockB: true, eq: 'live', xLabel: 'time (min)', yLabel: 'water (L)', points: [[1, 4], [2, 8], [3, 12], [5, 20]], table: { xs: [0, 1, 2, 3], xName: 'min', yName: 'L' } },
      check: function (st) { return st.m === 4 && st.b === 0; }, example: { m: 4 }, data: { value: 4 }, detect: function (st) { return st && st.m === 0.25 ? ['run-over-rise'] : ['slope-error']; },
      diag: function (st) { return st.m < 4 ? T('The line is below the points. ~ Make it steeper.') : T('The line is above the points. ~ Make it less steep.'); },
      say: T('A tank fills at a steady rate. ~ Move the slope slider until the line goes through the points. ~ How many litres each minute?'), done: T('4 litres every minute. ~ The rate is the slope: ~ +4 in the table for every +1 minute.') };
  }
  function microRate() {
    return { group: 'rate', dim: 'concept', support: true, micro: true, microFor: ['ignores-run', 'run-over-rise'], screens: [
      { kind: 'talk', fig: { html: tbl('min', 'L', [0, 2, 4, 6], [0, 30, 60, 90], { diffs: true, cap: '30 L every 2 min → 15 L every 1 min' }) }, say: T('Each row is 2 minutes later, ~ and 30 more litres. ~ That is 30 litres per 2 minutes. ~ For 1 minute, ~ halve both: ~ 15 litres per minute. ~ The rate is y per one x.') },
      { kind: 'dial', fig: { html: tbl('h', 'km', [0, 3, 6, 9], [0, 36, 72, 108], { diffs: true }) }, ans: 12, data: { calc: [36, '/', 3] }, dial: DU, say: T('A cyclist rides 36 km every 3 hours. ~ How many km in one hour?'), done: T('12 km per hour. ~ 36 ÷ 3: ~ the change in y ÷ the change in x.') }
    ] };
  }

  /* ---------- on my own: slope from a graph ---------- */
  function graphDial(m, b, x0, run, say, o) {
    o = o || {};
    var it = { group: 'graph', dim: 'procedure', claim: 'graph', kind: 'dial', ans: m, data: { calc: [m * run, '/', run] }, dial: D,
      fig: grid({ line: { m: m, b: b }, tris: [{ x0: x0, run: run, labels: o.labels || 'none' }], points: [[x0, m * x0 + b], [x0 + run, m * (x0 + run) + b]], alt: 'A line with a slope triangle drawn on it' }),
      say: T(say), detect: detSlope(m * run, run, { b: b }) };
    if (o.sup) it.support = true;
    return it;
  }
  function graphChoose(m, b, x0, run, k, say) {
    var rise = m * run, o = opts([[f(m), null], [f(run / rise), 'run-over-rise'], [f(-m), 'sign-of-slope'], [f(rise), 'ignores-run']], k);
    return { group: 'graph', dim: 'procedure', claim: 'graph', kind: 'choose', fig: grid({ line: { m: m, b: b }, tris: [{ x0: x0, run: run, labels: 'none' }], points: [[x0, m * x0 + b], [x0 + run, m * (x0 + run) + b]] }), say: T(say), choices: o.choices, ans: o.ans, detect: o.detect };
  }
  function scaleDial(m, sy, say) {
    return { group: 'graph', dim: 'procedure', claim: 'graph', kind: 'dial', ans: m, data: { calc: [3 * m, '/', 3] }, dial: DU,
      fig: grid({ x: [0, 6], y: [0, sy * 8], sy: sy, line: { m: m, b: 0 }, points: [[1, m, pt([1, m])], [4, 4 * m, pt([4, 4 * m])]] }), say: T(say), detect: detSlope(3 * m, 3, { sy: sy }) };
  }
  function steepChoose(mA, mB, k) {
    var steep = Math.abs(mA) > Math.abs(mB) ? 'A' : 'B', o = opts([['Line ' + steep, null], ['Line ' + (steep === 'A' ? 'B' : 'A'), 'steepness-only'], ['They are equally steep', 'slope-error']], k);
    return { group: 'graph', dim: 'concept', claim: 'graph', kind: 'choose', fig: grid({ lines: [{ m: mA, b: 1, label: 'A: m = ' + f(mA), col: '#7A3FB0' }, { m: mB, b: -1, label: 'B: m = ' + f(mB), col: '#2E6DA4' }] }),
      say: T('Line A has slope ' + f(mA) + '. ~ Line B has slope ' + f(mB) + '. ~ Which line is steeper?'), choices: o.choices, ans: o.ans, detect: o.detect };
  }
  function microSign() {
    return { group: 'graph', dim: 'concept', support: true, micro: true, microFor: ['sign-of-slope'], screens: [
      { kind: 'talk', fig: grid({ line: { m: -2, b: 3 }, tris: [{ x0: 0, run: 2, labels: 'full' }] }), say: T('Read every line from left to right, ~ like a sentence. ~ This line goes down. ~ For every +1 in x, ~ y changes by −2. ~ The rise is negative, ~ so the slope is negative: ~ −2.') },
      { kind: 'dial', fig: grid({ line: { m: -3, b: 4 }, tris: [{ x0: 0, run: 2, labels: 'full' }] }), ans: -3, data: { calc: [-6, '/', 2] }, dial: D, say: T('The rise is −6 and the run is 2. ~ What is the slope? ~ Use the sign wheel.'), done: T('−3. ~ Down from left to right, ~ so negative.') }
    ] };
  }
  function microRiseRun() {
    return { group: 'graph', dim: 'concept', support: true, micro: true, microFor: ['run-over-rise', 'ignores-run'], screens: [
      { kind: 'talk', fig: grid({ line: { m: 1.5, b: -3 }, tris: [{ x0: 0, run: 2, labels: 'full' }], ratio: true }), say: T('Slope is how much y changes for each 1 in x. ~ So the change in y goes on top: ~ rise ÷ run. ~ Here, ~ 3 ÷ 2 = 3/2. ~ Up 3 for every 2 across.') },
      { kind: 'choose', fig: grid({ line: { m: 0.5, b: -1 }, tris: [{ x0: -2, run: 4, labels: 'full' }] }), say: T('The rise is 2 and the run is 4. ~ What is the slope?'), choices: ['2/4 = 1/2', '4/2 = 2', '2'], ans: 0, hint: T('Rise on top.'), right: T('1/2. ~ Up 1 for every 2 across.') }
    ] };
  }
  function microScale() {
    return { group: 'graph', dim: 'concept', support: true, micro: true, microFor: ['count-squares-scale'], screens: [
      { kind: 'talk', fig: grid({ x: [0, 6], y: [0, 40], sy: 5, line: { m: 5, b: 0 }, tris: [{ x0: 1, run: 2, labels: 'full' }], ratio: true }), say: T('Look at the numbers on the axes, ~ not the squares. ~ Here each square up is 5. ~ The triangle goes up 2 squares, ~ but that is 10. ~ 10 ÷ 2 = 5.') },
      { kind: 'dial', fig: grid({ x: [0, 6], y: [0, 100], sy: 10, line: { m: 20, b: 0 }, points: [[1, 20, '(1, 20)'], [3, 60, '(3, 60)']] }), ans: 20, data: { calc: [60, '-', 20, '/', 2] }, dial: DU, say: T('Use the coordinates. ~ What is the slope?'), done: T('40 ÷ 2 = 20. ~ The squares would have said 2.') }
    ] };
  }
  function microSteep() {
    return { group: 'graph', dim: 'concept', support: true, micro: true, microFor: ['steepness-only'], screens: [
      { kind: 'talk', fig: grid({ lines: [{ m: -3, b: 1, label: 'm = −3', col: '#7A3FB0' }, { m: 1, b: -1, label: 'm = 1', col: '#2E6DA4' }] }), say: T('The sign tells the direction: ~ up or down. ~ The size tells the steepness. ~ −3 falls 3 for every 1 across. ~ That is steeper than rising 1.') },
      { kind: 'choose', say: T('Which line is steepest?'), choices: ['m = −5', 'm = 2', 'm = 4'], ans: 0, hint: T('Ignore the sign: ~ which size is biggest?'), right: T('−5. ~ 5 for every 1 across, ~ downhill.') }
    ] };
  }

  /* ---------- on my own: slope from two points ---------- */
  function ptsDial(p, q, say) {
    var rise = q[1] - p[1], run = q[0] - p[0];
    return { group: 'points', dim: 'procedure', claim: 'points', kind: 'dial', ans: rise / run, data: { calc: [q[1], '-', p[1], '/', run] }, dial: D, fig: { html: words(pt(p) + ' and ' + pt(q)) }, say: T(say || ('A line goes through ' + pt(p) + ' and ' + pt(q) + '. ~ What is its slope?')), detect: detSlope(rise, run, { order: true }) };
  }
  function ptsChoose(p, q, k) {
    var rise = q[1] - p[1], run = q[0] - p[0], m = rise / run, o = opts([[f(m), null], [f(run / rise), 'run-over-rise'], [f(-m), 'subtraction-order-mixed'], [f(rise), 'ignores-run']], k);
    return { group: 'points', dim: 'procedure', claim: 'points', kind: 'choose', fig: { html: words(pt(p) + ' and ' + pt(q)) }, say: T('What is the slope of the line through ' + pt(p) + ' and ' + pt(q) + '?'), choices: o.choices, ans: o.ans, detect: o.detect };
  }
  function hvChoose(p, q, k) {
    var flat = p[1] === q[1], o = opts(flat ? [['0', null], ['undefined', 'horizontal-vertical-confused'], [f(p[1]), 'slope-error'], ['1', 'slope-error']] : [['undefined', null], ['0', 'horizontal-vertical-confused'], [f(q[1] - p[1]), 'ignores-run'], ['1', 'slope-error']], k);
    return { group: 'points', dim: 'concept', claim: 'points', kind: 'choose', fig: { html: words(pt(p) + ' and ' + pt(q)) }, say: T('What is the slope of the line through ' + pt(p) + ' and ' + pt(q) + '?'), choices: o.choices, ans: o.ans, detect: o.detect };
  }
  function ptsSupport() {
    return { group: 'points', dim: 'procedure', claim: 'points', support: true, kind: 'tool', tool: 'cgrid', cfg: { mode: 'plot', max: 2 },
      check: function (st) { var s = JSON.stringify(st.pts); return st.n === 2 && s.indexOf('[1,2]') >= 0 && s.indexOf('[4,-4]') >= 0; }, example: { pts: [[1, 2], [4, -4]] }, data: { value: -2 }, detect: function () { return ['slope-error']; },
      diag: function (st) { return st.n < 2 ? T('Plot both points: ~ (1, 2) and (4, −4).') : T('Check each point: ~ x first, across; ~ then y, up or down.'); },
      say: T('Plot (1, 2) and (4, −4). ~ The grid shows the change in y and the change in x.'), done: T('Down 6, ~ across 3. ~ −6 ÷ 3 = −2.') };
  }
  function microOrder() {
    return { group: 'points', dim: 'concept', support: true, micro: true, microFor: ['subtraction-order-mixed'], screens: [
      { kind: 'talk', fig: { html: words('(1, 8) → (3, 2)<br>(2 − 8) ÷ (3 − 1) = −6 ÷ 2 = −3') }, say: T('Go from one point to the other. ~ Start with the same point on top and on the bottom. ~ From (1, 8) to (3, 2): ~ y changes by 2 − 8 = −6, ~ x changes by 3 − 1 = 2. ~ −6 ÷ 2 = −3.') },
      { kind: 'dial', fig: { html: words('(−1, 2) → (3, 10)') }, ans: 2, data: { calc: [10, '-', 2, '/', 4] }, dial: D, say: T('From (−1, 2) to (3, 10). ~ What is the slope?'), done: T('8 ÷ 4 = 2. ~ Same order, top and bottom.') }
    ] };
  }
  function microHV() {
    return { group: 'points', dim: 'concept', support: true, micro: true, microFor: ['horizontal-vertical-confused'], screens: [
      { kind: 'talk', fig: grid({ lines: [{ m: 0, b: 3, label: 'flat: rise 0', col: '#2E6DA4' }, { vx: -3, label: 'upright: run 0', col: '#7A3FB0' }] }), say: T('A flat line never rises: ~ 0 ÷ run = 0. ~ An upright line has no run, ~ and we cannot divide by 0. ~ Its slope is undefined.') },
      { kind: 'choose', say: T('A line goes through (−2, 4) and (5, 4). ~ What is its slope?'), choices: ['0', 'undefined', '4'], ans: 0, hint: T('Does y change at all?'), right: T('0. ~ y stays 4: ~ a flat line.') }
    ] };
  }

  /* ---------- on my own: writing y = mx + b ---------- */
  function eqGraph(m, b, k) {
    var xi = -b / m, list = [[eq(m, b), null], [eq(b, m), 'm-b-swap'], [eq(-m, b), 'sign-of-slope']];
    list.push(Number.isInteger(xi) && xi !== b ? [eq(m, xi), 'intercept-as-x'] : [eq(m, -b), 'slope-error']);
    var o = opts(list, k);
    return { group: 'equation', dim: 'procedure', claim: 'equation', kind: 'choose', fig: grid({ line: { m: m, b: b }, alt: 'A straight line on a grid' }), say: T('Which equation matches this line?'), choices: o.choices, ans: o.ans, detect: o.detect };
  }
  function bTable(xs, m, b, say) {
    var ys = xs.map(function (x) { return m * x + b; });
    return { group: 'equation', dim: 'procedure', claim: 'intercept', kind: 'dial', ans: b, data: { calc: [ys[0], '-', m * xs[0]] }, dial: D, fig: { html: tbl('x', 'y', xs, ys) }, say: T(say || 'This table is linear. ~ The line is y = mx + b. ~ What is b, ~ the value of y when x = 0?'), detect: detB(b, m, ys[0]) };
  }
  function eqTool(p, q, say) {
    var m = (q[1] - p[1]) / (q[0] - p[0]), b = p[1] - m * p[0];
    return { group: 'equation', dim: 'procedure', claim: 'equation', kind: 'tool', tool: 'cgrid', cfg: { mode: 'line', m0: 1, b0: 0, eq: 'live', points: [[p[0], p[1], pt(p)], [q[0], q[1], pt(q)]] },
      check: function (st) { return st.m === m && st.b === b; }, example: { m: m, b: b }, data: { value: m }, detect: detLine(m, b, -b / m),
      say: T(say || ('Set m and b so the line goes through ' + pt(p) + ' and ' + pt(q) + '.')), done: T('Yes: ~ ' + eq(m, b) + '.') };
  }
  function eqPoints(p, q, k) {
    var m = (q[1] - p[1]) / (q[0] - p[0]), b = p[1] - m * p[0], xi = -b / m;
    var list = [[eq(m, b), null], [eq(b, m), 'm-b-swap'], [eq(-m, b), 'sign-of-slope'], [Number.isInteger(xi) && xi !== b ? eq(m, xi) : eq(m, -b), Number.isInteger(xi) && xi !== b ? 'intercept-as-x' : 'slope-error']], o = opts(list, k);
    return { group: 'equation', dim: 'procedure', claim: 'equation', kind: 'choose', fig: { html: words(pt(p) + ' and ' + pt(q)) }, say: T('A line goes through ' + pt(p) + ' and ' + pt(q) + '. ~ Which is its equation?'), choices: o.choices, ans: o.ans, detect: o.detect };
  }
  function eqSupport() {
    return { group: 'equation', dim: 'procedure', claim: 'equation', support: true, kind: 'tool', tool: 'cgrid',
      cfg: { mode: 'line', x: [-1, 6], y: [-2, 12], ms: [-2, -1, 0, 1, 2, 3], m0: 0, b0: 0, bs: [-2, 6], eq: 'live', table: { xs: [0, 1, 2, 3] }, points: [[0, 3], [1, 5], [2, 7], [3, 9]] },
      check: function (st) { return st.m === 2 && st.b === 3; }, example: { m: 2, b: 3 }, data: { value: 2 }, detect: detLine(2, 3, null),
      diag: function (st) { return st.b !== 3 ? T('Where is the line when x = 0? ~ That is b.') : T('b is right. ~ Now: for every +1 in x, ~ how much does y go up?'); },
      say: T('Match the points: ~ x = 0, 1, 2, 3 ~ and y = 3, 5, 7, 9. ~ Start with b, ~ then m.'), done: T('y = 2x + 3: ~ start at 3, ~ +2 for every 1 across.') };
  }
  function microMB() {
    return { group: 'equation', dim: 'concept', support: true, micro: true, microFor: ['m-b-swap'], screens: [
      { kind: 'talk', fig: grid({ line: { m: 2, b: 3 }, x: [-2, 5], y: [-1, 12], tris: [{ x0: 0, run: 1 }], points: [[0, 3, 'b = 3', '#2E7D4F']], eqText: '<span class="cg-eqv">y = 3 + <b class="cg-mv">2</b>x</span>' }), say: T('In y = 3 + 2x, ~ the slope is the number multiplied by x: ~ 2, ~ wherever it is written. ~ It is the change for each +1 in x. ~ The 3 is where the line starts, ~ when x = 0.') },
      { kind: 'choose', say: T('In y = 7 − 4x, ~ what is the slope?'), choices: ['−4', '7', '4'], ans: 0, hint: T('Which number is multiplied by x? ~ Keep its sign.'), right: T('−4. ~ It starts at 7, ~ and falls 4 for each +1 in x.') }
    ] };
  }
  function microFirstRow() {
    return { group: 'equation', dim: 'concept', support: true, micro: true, microFor: ['first-row-as-b'], screens: [
      { kind: 'talk', fig: { html: tbl('x', 'y', [0, 1, 2, 3], [5, 8, 11, 14], { diffs: true, hide: [0], cap: 'work back: 8 − 3 = 5' }) }, say: T('b is y when x is 0. ~ This table starts at x = 1. ~ Work back one step: ~ y goes up 3 each time, ~ so at x = 0, ~ y is 8 − 3 = 5.') },
      { kind: 'dial', fig: { html: tbl('x', 'y', [2, 3, 4], [9, 11, 13], { diffs: true }) }, ans: 5, data: { calc: [9, '-', 4] }, dial: D, say: T('Work back to x = 0. ~ What is b?'), done: T('5: ~ back 2 steps of 2 from 9.') }
    ] };
  }
  function microIntercept() {
    return { group: 'equation', dim: 'concept', support: true, micro: true, microFor: ['intercept-as-x'], screens: [
      { kind: 'talk', fig: grid({ line: { m: 2, b: -4 }, points: [[0, -4, '(0, −4): b', '#2E7D4F'], [2, 0, '(2, 0)']] }), say: T('b is where the line crosses the y-axis, ~ the upright one, ~ where x = 0. ~ For y = 2x − 4 ~ that is (0, −4). ~ It crosses the x-axis somewhere else: ~ (2, 0).') },
      { kind: 'choose', say: T('Where does y = 3x + 6 cross the y-axis?'), choices: ['(0, 6)', '(6, 0)', '(0, 3)'], ans: 0, hint: T('Put x = 0.'), right: T('(0, 6). ~ When x = 0, ~ y = 6.') }
    ] };
  }

  /* ---------- on my own: interpreting m and b ---------- */
  function interp(say, list, k, fig) { var o = opts(list, k); return { group: 'interpret', dim: 'concept', claim: 'interpret', kind: 'choose', fig: fig, say: T(say), choices: o.choices, ans: o.ans, detect: o.detect }; }
  function battery() {
    return { group: 'interpret', dim: 'procedure', claim: 'interpret', kind: 'dial', ans: -15, data: { calc: [60, '-', 90, '/', 2] }, dial: D3S,
      fig: grid({ x: [0, 6], y: [0, 100], sy: 10, xLabel: 'time (h)', yLabel: 'battery (%)', line: { m: -15, b: 90 }, points: [[0, 90, '(0, 90)'], [2, 60, '(2, 60)']] }),
      say: T('A phone battery runs down at a steady rate. ~ What is the slope of the line, ~ in % per hour?'), detect: detSlope(-30, 2, { b: 90, sy: 10 }) };
  }
  function interpSupport() {
    return { group: 'interpret', dim: 'procedure', claim: 'interpret', support: true, kind: 'tool', tool: 'cgrid',
      cfg: { mode: 'line', x: [0, 8], y: [0, 40], sy: 5, ms: [0, 1, 2, 3, 4, 5], m0: 1, b0: 0, bs: [0, 12], bStep: 1, eq: 'live', xLabel: 'distance (km)', yLabel: 'fare (SAR)', table: { xs: [0, 1, 2, 3], xName: 'km', yName: 'SAR' } },
      check: function (st) { return st.m === 3 && st.b === 8; }, example: { m: 3, b: 8 }, data: { value: 3 }, detect: detLine(3, 8, null),
      diag: function (st) { return st.b !== 8 ? T('What do you pay at 0 km? ~ That is b.') : T('What does each extra km cost? ~ That is m.'); },
      say: T('A Riyadh taxi: ~ 8 SAR to start, ~ then 3 SAR for every km. ~ Set the sliders to match.'), done: T('y = 3x + 8. ~ m is the cost per km, ~ b is the fare at 0 km.') };
  }
  function microInterp() {
    return { group: 'interpret', dim: 'concept', support: true, micro: true, microFor: ['m-b-swap', 'sign-of-slope', 'intercept-as-x'], screens: [
      { kind: 'talk', fig: grid({ x: [0, 10], y: [0, 500], sy: 50, xLabel: 'time (min)', yLabel: 'water (L)', line: { m: -40, b: 400 }, points: [[0, 400, 'start: 400 L', '#2E7D4F']], tris: [{ x0: 2, run: 1 }] }), say: T('A tank drains: ~ y = −40x + 400. ~ b = 400 is the starting amount, ~ at 0 minutes. ~ m = −40 is the change every minute: ~ it loses 40 litres each minute. ~ Ask: ~ what happens at x = 0, ~ and what happens for each +1?') },
      { kind: 'choose', say: T('A plant is 12 cm tall and grows 2 cm each week: ~ h = 2w + 12. ~ What does 12 mean?'), choices: ['Its height at the start', 'It grows 12 cm each week', 'It grows for 12 weeks'], ans: 0, hint: T('What is h when w = 0?'), right: T('Its height at week 0. ~ 2 is the growth per week.') }
    ] };
  }

  /* ---------- more than one way (the Flexible dimension): two scored screens on one line ---------- */
  function flexTri(m, b, a, bb) {
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      { kind: 'dial', fig: grid({ line: { m: m, b: b }, tris: [{ x0: a[0], run: a[1], labels: 'full' }] }), ans: m, data: { calc: [m * a[1], '/', a[1]] }, dial: D, detect: detSlope(m * a[1], a[1]), say: T('Use the small triangle. ~ What is the slope?') },
      { kind: 'dial', fig: grid({ line: { m: m, b: b }, tris: [{ x0: a[0], run: a[1], labels: 'none', col: '#9AA3AE', runCol: '#9AA3AE' }, { x0: bb[0], run: bb[1], labels: 'full', col: '#7A3FB0' }] }), ans: m, data: { calc: [m * bb[1], '/', bb[1]] }, dial: D, detect: detSlope(m * bb[1], bb[1]),
        say: T('Now a bigger triangle on the same line. ~ What is rise ÷ run this time?'), done: T('The same slope. ~ The triangles are similar, ~ so the ratio does not change.') }
    ] };
  }
  function flexTable(m, b) {
    var xs = [0, 2, 4, 6], ys = xs.map(function (x) { return m * x + b; });
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      { kind: 'dial', fig: { html: tbl('x', 'y', xs, ys) }, ans: m, data: { calc: [ys[1], '-', ys[0], '/', 2] }, dial: D, detect: detSlope(ys[1] - ys[0], 2), say: T('Find the slope from the table.') },
      { kind: 'tool', tool: 'cgrid', cfg: { mode: 'triangle', line: { m: m, b: b }, run0: 1, x: [-2, 6], y: [-2, 12] }, check: function (st) { return st.run === 2; }, example: { x0: 0, run: 2 }, data: { value: m },
        detect: function () { return ['slope-error']; }, diag: function () { return T('Use Bigger or Smaller until the run is 2.'); }, say: T('Now check it on the graph. ~ Make the slope triangle\'s run 2. ~ Does rise ÷ run match?'), done: T('Rise ' + f(2 * m) + ', ~ run 2: ~ ' + f(m) + ' again.') }
    ] };
  }
  function flexPts(p, q, m, b) {
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      ptsDial(p, q),
      { kind: 'tool', tool: 'cgrid', cfg: { mode: 'plot', max: 2, line: { m: m, b: b } },
        check: function (st) { var s = JSON.stringify(st.pts); return st.n === 2 && st.onLine === 2 && s.indexOf(JSON.stringify(p)) < 0 && s.indexOf(JSON.stringify(q)) < 0; }, example: { pts: [[0, b], [1, m + b]] }, data: { value: m }, detect: function () { return ['slope-error']; },
        diag: function (st) { return st.onLine < st.n ? T('Put both points exactly on the line.') : T('Pick two points that were not given.'); },
        say: T('A second way: ~ plot two different points on this line. ~ Is the change in y ÷ change in x the same?'), done: T('Yes: ~ any two points on a line give the same slope.') }
    ] };
  }
  function flexSupport() {
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', support: true, kind: 'dial', fig: grid({ line: { m: -1, b: 2 }, tris: [{ x0: -4, run: 2, labels: 'full' }, { x0: 0, run: 4, labels: 'full', col: '#7A3FB0' }] }), ans: -1, data: { calc: [-4, '/', 4] }, dial: D, detect: detSlope(-4, 4),
      say: T('Two triangles on one line: ~ −2 ÷ 2 and −4 ÷ 4. ~ What slope do both give?') };
  }
  function microTwoWays() {
    return { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: grid({ line: { m: 0.5, b: -2 }, tris: [{ x0: -4, run: 2, labels: 'full' }, { x0: 2, run: 4, labels: 'full', col: '#7A3FB0' }] }), say: T('Pick any two points on a line. ~ Small triangle: ~ 1 ÷ 2. ~ Big triangle: ~ 2 ÷ 4. ~ Both are 1/2. ~ Choose the triangle that is easiest to count.') },
      { kind: 'tool', tool: 'cgrid', cfg: { mode: 'triangle', line: { m: 0.5, b: -2 } }, goal: function (st) { return st.tried >= 3; }, example: { acts: [['right', 1], ['bigger', 1], ['left', 1]] }, say: T('Slide and resize the triangle. ~ Watch rise ÷ run.'), goalSay: T('Always 1/2. ~ Same line, ~ same slope.') }
    ] };
  }

  /* ---------- transfer: new tasks (compare two relationships, linear or not) ---------- */
  function compare(say, list, k, fig) { var o = opts(list, k); return { group: 'compare', claim: 'compare', kind: 'choose', fig: fig, say: T(say), choices: o.choices, ans: o.ans, detect: o.detect }; }
  function linear(say, list, k, fig) { var o = opts(list, k); return { group: 'linear', claim: 'linear', kind: 'choose', fig: fig, say: T(say), choices: o.choices, ans: o.ans, detect: o.detect }; }

  G23.module({
    id: 'g8-slope', title: 'Slope and linear equations', grade: '8', strand: 'Functions', icon: '📈', retainGroups: ['graph', 'points', 'equation'],
    autoFrac: { div: true }, // g23/engine.js stacks 2/3, ⅔ and the ratios written rise ÷ run or 6 ÷ 3 in what students read
    claims: {
      'rate': 'Finds a unit rate from a table, a graph or words, and sees it as the slope (8.EE.5)',
      'graph': 'Finds the slope of a line from a graph with a slope triangle, rising or falling, on any scale',
      'similar': 'Explains why every slope triangle on a line gives the same rise ÷ run (similar triangles, 8.EE.6)',
      'points': 'Finds the slope from two points, including flat and upright lines',
      'intercept': 'Finds the starting value b from a table that does not start at x = 0',
      'equation': 'Writes y = mx + b from a graph, a table or two points (8.EE.6, 8.F.4)',
      'interpret': 'Explains what m and b mean in a context, with units (8.F.4)',
      'flexible': 'Finds the same slope two ways (two triangles, a table and a graph, two pairs of points)',
      'compare': 'Compares two rates shown in different ways (8.EE.5)',
      'linear': 'Tells linear from non-linear relationships in tables and equations (8.F.3)'
    },
    misconceptions: {
      'run-over-rise': { label: 'Puts the run on top: from (1, 2) to (3, 8) gives 1/3', foundational: true, warmup: 'g8-rise-run' },
      'ignores-run': { label: 'Takes the change in y per row as the rate when x goes up by more than 1', warmup: 'g8-rise-run' },
      'subtraction-order-mixed': { label: 'Mixes the order of subtraction: (8 − 2) ÷ (1 − 3) = −3', warmup: 'g8-falling' },
      'sign-of-slope': { label: 'Gives a falling line a positive slope', foundational: true, warmup: 'g8-falling' },
      'steepness-only': { label: 'Judges steepness by the sign: m = −3 "less steep" than m = 1', warmup: 'g8-falling' },
      'm-b-swap': { label: 'Swaps the slope and the starting value: y = 3 + 2x gives m = 3', foundational: true, warmup: 'g8-start' },
      'intercept-as-x': { label: 'Reads b as where the line crosses the x-axis: y = 2x + 4 crosses (4, 0)', warmup: 'g8-start' },
      'first-row-as-b': { label: 'Reads the first y in a table as b when the table does not start at x = 0', warmup: 'g8-start' },
      'count-squares-scale': { label: 'Counts squares and ignores the axis scale', warmup: 'g8-scale' },
      'horizontal-vertical-confused': { label: 'Mixes up flat (slope 0) and upright (undefined) lines', warmup: 'g8-scale' },
      'nonlinear-as-linear': { label: 'Calls a growing pattern linear when the change is not constant (8.F.3)' },
      'slope-error': { label: 'Slope errors, no clear pattern yet' }
    },
    probes: {
      'run-over-rise': { confirm: [1], alt: { 2: 'ignores-run' },
        screen: { kind: 'choose', say: T('Quick question. ~ From (1, 2) to (3, 8), ~ y goes up 6 and x goes up 2. ~ What is the slope?'), choices: ['6 ÷ 2 = 3', '2 ÷ 6 = 1/3', '6'], ans: 0 } },
      'ignores-run': { confirm: [1], alt: { 2: 'slope-error' },
        screen: { kind: 'choose', fig: { html: tbl('x', 'y', [0, 2, 4], [0, 10, 20]) }, say: T('Quick question. ~ x goes up by 2 in each row, ~ and y goes up by 10. ~ How much does y go up for each 1 in x?'), choices: ['5', '10', '20'], ans: 0 } },
      'subtraction-order-mixed': { confirm: [1, 2],
        screen: { kind: 'choose', say: T('Quick question. ~ Slope from (1, 8) to (3, 2). ~ Which is set up correctly?'), choices: ['(2 − 8) ÷ (3 − 1)', '(2 − 8) ÷ (1 − 3)', '(8 − 2) ÷ (3 − 1)'], ans: 0 } },
      'sign-of-slope': { confirm: [0], alt: { 2: 'horizontal-vertical-confused' },
        screen: { kind: 'choose', fig: grid({ line: { m: -2, b: 1 } }), say: T('Quick question. ~ This line goes down from left to right. ~ Its slope is…'), choices: ['positive', 'negative', 'zero'], ans: 1 } },
      'steepness-only': { confirm: [1],
        screen: { kind: 'choose', say: T('Quick question. ~ Which line is steeper: ~ slope −4 or slope 2?'), choices: ['slope −4', 'slope 2', 'They are the same'], ans: 0 } },
      'm-b-swap': { confirm: [1],
        screen: { kind: 'choose', say: T('Quick question. ~ In y = 4 + 3x, ~ what is the slope?'), choices: ['3', '4', '7'], ans: 0 } },
      'intercept-as-x': { confirm: [1], alt: { 2: 'm-b-swap' },
        screen: { kind: 'choose', say: T('Quick question. ~ Where does y = 2x + 6 cross the y-axis?'), choices: ['(0, 6)', '(6, 0)', '(0, 2)'], ans: 0 } },
      'first-row-as-b': { confirm: [1], alt: { 2: 'm-b-swap' },
        screen: { kind: 'choose', fig: { html: tbl('x', 'y', [1, 2, 3], [7, 9, 11]) }, say: T('Quick question. ~ What is y when x = 0?'), choices: ['5', '7', '2'], ans: 0 } },
      'count-squares-scale': { confirm: [1], alt: { 2: 'run-over-rise' },
        screen: { kind: 'choose', fig: grid({ x: [0, 6], y: [0, 30], sy: 5, line: { m: 5, b: 0 } }), say: T('Quick question. ~ Look at the numbers on the axes. ~ What is the slope of this line?'), choices: ['5', '1', '1/5'], ans: 0 } },
      'horizontal-vertical-confused': { confirm: [1],
        screen: { kind: 'choose', say: T('Quick question. ~ What is the slope of a flat, horizontal line?'), choices: ['0', 'undefined', '1'], ans: 0 } }
    },
    howOptions: ['I used a slope triangle', 'I subtracted the coordinates', 'I used the table', 'I just knew it'],
    warmups: {
      'g8-rise-run': { title: 'Litres per minute, or minutes per litre?', skill: 'g8-slope',
        demo: { tool: 'cgrid', cfg: { mode: 'triangle', line: { m: 1.5, b: 0 }, x: [0, 8], y: [0, 12], readout: 'toggle' } },
        launch: 'Write: a tank fills 6 L every 4 minutes. Ask: "How fast is it filling?" Collect answers: 1.5, 2/3, 6 or 24.',
        steps: ['Put the answers on the board without judging. Ask what each number would mean ("2/3 of what, per what?").', 'Show the slope triangle: run 4 (minutes), rise 6 (litres). Slide and resize it with the class and reveal rise ÷ run each time: always 6/4 = 1.5.', 'Agree the meaning: litres for each 1 minute. That is change in y ÷ change in x. 2/3 is a true rate too, but in minutes per litre, which is not what the graph\'s slope measures.'],
        talk: ['Why does the triangle\'s ratio never change as it slides or grows?', 'A table goes up 30 L for every 2 minutes. Is the slope 30?'],
        listen: 'Listen for "y per one x". Students who say 2/3 put the run on top; students who say 6 or 30 forget to divide by the run.' },
      'g8-falling': { title: 'Downhill lines', skill: 'g8-slope',
        demo: { tool: 'cgrid', cfg: { mode: 'line', m0: -2, b0: 4, table: { xs: [-1, 0, 1, 2, 3] } } },
        launch: 'Show y = −2x + 4. Ask: "Is the slope 2 or −2? Is this line steeper or less steep than y = x?"',
        steps: ['Read the line left to right: for every +1 in x the table shows −2. That is the rise per run, so m = −2.', 'Slide m from −4 to 4. Ask the class to call out "steeper" or "less steep" as it moves: the size decides steepness, the sign decides direction.', 'Write (1, 8) and (3, 2) on the board. Work out (2 − 8) ÷ (3 − 1) and then (8 − 2) ÷ (1 − 3): both are −3. Then (8 − 2) ÷ (3 − 1): why is that one wrong?'],
        talk: ['Which is steeper, m = −3 or m = 1? How do you know?', 'Why must the same point come first on top and on the bottom?'],
        listen: 'Listen for "down from left to right means negative" and "size is steepness". Students who say m = 2 for this line ignore the direction.' },
      'g8-start': { title: 'Where does the line start?', skill: 'g8-slope',
        demo: { tool: 'cgrid', cfg: { mode: 'line', x: [-1, 8], y: [0, 30], sy: 2, ms: [0, 1, 2, 3, 4], m0: 2, b0: 5, bs: [0, 10], bStep: 1, xLabel: 'distance (km)', yLabel: 'fare (SAR)', table: { xs: [0, 1, 2, 3], xName: 'km', yName: 'SAR' } } },
        launch: 'Write y = 5 + 2x for a taxi fare in SAR. Ask: "Which number is the cost per km? Which is the fare before you move?"',
        steps: ['Move b on the slider: only the starting point moves, the steepness does not.', 'Move m: the line turns about the point (0, b) and the table\'s +m changes.', 'Show a table that starts at x = 2 (y = 9, 11, 13). Ask for b and work back to x = 0 together: 5. Then ask where y = 2x + 4 crosses the y-axis: (0, 4), not (4, 0).'],
        talk: ['What does b mean for the taxi? What does m mean?', 'How do you find b when the table does not start at 0?'],
        listen: 'Listen for "b is the value when x is 0" and "m is per km". Students who say m = 5 read the first number; students who say b = 9 read the first row.' },
      'g8-scale': { title: 'Count squares or read numbers?', skill: 'g8-slope',
        demo: { tool: 'cgrid', cfg: { mode: 'plot', x: [0, 6], y: [0, 60], sy: 10, max: 2, xLabel: 'time (h)', yLabel: 'distance (km)' } },
        launch: 'Plot (1, 20) and (3, 60) on a grid where each square up is 10 km. Ask: "What is the speed?" Answers often include 2.',
        steps: ['Read the readout: change in y 40, change in x 2, so 20 km per hour. Point at the axis numbers.', 'Ask what the squares would say (2) and why it is wrong: each square is 10.', 'Plot two points on one row, then two points in one column. Read the slopes: 0, and undefined because the run is 0.'],
        talk: ['When can you count squares safely?', 'Why can we not divide by a run of 0?'],
        listen: 'Listen for students reading the axis labels first. Students who say 2 count squares; students who call a flat line "undefined" have the two cases swapped.' }
    },
    fb: {
      right: [S('Correct.'), S('Yes, that\'s it.'), S('Well done.')],
      tryAgain: S('Not quite. ~ Have another try.'),
      onePlace: S('Check one step at a time.'),
      reveal: S('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: S('Not this time. ~ Here is the answer. ~ Next, ~ let\'s look at it on the grid.'),
      showMe: S('Here is one way. ~ Take a look.'),
      slip: S('That looks like a small slip. ~ Here is the answer. ~ Let\'s try another one.'),
      dialHint: S('Not quite. ~ Change in y on top, ~ change in x below, ~ and check the sign.'),
      solveHint: S('Not quite. ~ Try a slope triangle.'),
      howAsk: S('You did it without a tool. ~ How did you work it out?'),
      howThanks: S('Thanks for telling me how you did it.'),
      sameWay: S('You already found that way.'), anotherWay: S('Another way. ~ Keep going.'),
      noteTry: S('Try another word.'), notesDone: S('Your notes are complete. ~ You wrote them yourself.'),
      probeThanks: S('Thanks. ~ That helps me understand your thinking.'),
      finished: S('Done. ~ Here is what you showed.'),
      timeUp: S('Time is up for today. ~ Your work is saved. ~ Here is what you showed.'),
      retainIntro: S('Welcome back. ~ Let\'s see what you remember. ~ Just a few questions.')
    },
    parts: [
      /* 1. challenge: steepness as a ratio (Lobato), before any teaching */
      { key: 'challenge', screens: [
        { kind: 'choose', predict: true, fig: grid({ x: [0, 14], y: [0, 4], cell: 30, tris: [{ m: 2 / 5, b: 0, x0: 0, run: 5, hyp: '#7A3FB0' }, { m: 3 / 8, b: -18 / 8, x0: 6, run: 8, hyp: '#2E6DA4' }], points: [[0.3, 3.3, 'Ramp A', '#7A3FB0', 'text'], [6.3, 3.3, 'Ramp B', '#2E6DA4', 'text']], alt: 'Ramp A rises 2 over a run of 5; ramp B rises 3 over a run of 8' }),
          say: T('Two ramps at AISR. ~ Ramp A rises 2 m over 5 m across. ~ Ramp B rises 3 m over 8 m across. ~~ Which ramp is steeper?'),
          choices: ['Ramp A', 'Ramp B', 'They are equally steep'], after: T('Ramp B rises more, ~ but over a longer run. ~ We need a way to measure steepness: ~ rise for each 1 across. ~ A: 2 ÷ 5 = 0.4. ~ B: 3 ÷ 8 = 0.375. ~ A is steeper.') }
      ] },
      /* 2. explore: a ratio table becomes a graph; the unit rate is the slope */
      { key: 'explore', screens: [
        { kind: 'tool', tool: 'cgrid', cfg: { mode: 'line', x: [0, 6], y: [0, 18], sy: 2, ms: [0, 1, 2, 3, 4, 5], m0: 1, b0: 0, lockB: true, eq: 'live', xLabel: 'time (min)', yLabel: 'water (L)', points: [[1, 3], [2, 6], [4, 12]], table: { xs: [0, 1, 2, 3, 4], xName: 'min', yName: 'L' } },
          say: T('A tank fills 6 litres every 2 minutes. ~ Move the slider until the line goes through every dot.'),
          goal: function (st) { return st.m === 3; }, example: { m: 3 }, goalSay: T('3 litres per minute: ~ +3 for each +1 minute. ~ The unit rate is the slope.') }
      ] },
      /* 3. discover: similar slope triangles, a starting value, a falling line */
      { key: 'discover', screens: [
        { kind: 'tool', ev: 'visual', claim: 'similar', tool: 'cgrid', cfg: { mode: 'triangle', line: { m: 2 / 3, b: -2 } },
          say: T('Here is a line with a slope triangle. ~ Slide it, ~ and make it bigger and smaller. ~ Watch rise ÷ run.'),
          goal: function (st) { return st.tried >= 3; }, example: { acts: [['right', 1], ['bigger', 1], ['left', 1]] }, goalSay: T('Every triangle gives 2/3. ~ They are similar: ~ the same shape, ~ only the size changes, ~ so rise ÷ run stays the same.') },
        { kind: 'choose', ev: 'visual', claim: 'similar', fig: grid({ line: { m: 2 / 3, b: -2 }, tris: [{ x0: -3, run: 3 }, { x0: 0, run: 6, col: '#7A3FB0' }] }), say: T('Always, sometimes or never? ~ Any two slope triangles on the same straight line give the same rise ÷ run.'),
          choices: ['Always', 'Sometimes', 'Never'], ans: 0, hint: T('Compare 2 ÷ 3 and 4 ÷ 6.'), right: T('Always. ~ The triangles are similar, ~ so their sides are in the same ratio.'), note: 'Every slope triangle on a straight line gives the same [rise ÷ run|rise|run], because the triangles are similar.' },
        { kind: 'tool', ev: 'visual', claim: 'equation', tool: 'cgrid', cfg: { mode: 'line', x: [0, 8], y: [0, 24], sy: 2, ms: [0, 1, 2, 3, 4], m0: 1, b0: 0, bs: [0, 10], bStep: 1, xLabel: 'distance (km)', yLabel: 'fare (SAR)', table: { xs: [0, 1, 2, 3], xName: 'km', yName: 'SAR' } },
          check: function (st) { return st.m === 2 && st.b === 5; }, example: { m: 2, b: 5 }, data: { value: 2 }, diag: function (st) { return st.b !== 5 ? T('What do you pay before the taxi moves? ~ Set b.') : T('Now the cost for each km: ~ set m.'); },
          say: T('A Riyadh taxi: ~ 5 SAR to start, ~ then 2 SAR for every km. ~ Set b and m to match.'), done: T('y = 2x + 5. ~ The line starts at 5 ~ and rises 2 for every km.'), note: 'In y = mx + b, b is the [starting value, the y when x = 0|slope|point where the line crosses the x-axis].' },
        { kind: 'choose', ev: 'visual', claim: 'interpret', fig: grid({ x: [0, 6], y: [0, 100], sy: 10, xLabel: 'time (h)', yLabel: 'battery (%)', line: { m: -20, b: 80 }, tris: [{ x0: 1, run: 1 }] }), say: T('A phone battery starts at 80% ~ and loses 20% every hour. ~ What is the slope?'),
          choices: ['−20', '20', '80'], ans: 0, hint: T('Does the battery go up or down each hour?'), right: T('−20: ~ a change of −20 for every +1 hour. ~ The line falls.'), note: 'A line that goes down from left to right has a [negative|positive|zero] slope.' }
      ] },
      /* 4. interactive notes */
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'dial', claim: 'points', fig: { html: words('(1, 2) → (4, 11)<br>(11 − 2) ÷ (4 − 1)') }, ans: 3, data: { calc: [11, '-', 2, '/', 3] }, dial: D, say: T('From (1, 2) to (4, 11). ~ Change in y ÷ change in x. ~ What is the slope?'),
          done: T('9 ÷ 3 = 3.'), note: 'Slope = change in y ÷ change in [x|y|b], with the same point first on top and on the bottom.' },
        { kind: 'choose', claim: 'equation', say: T('In y = 3 + 2x, ~ which number is the slope?'), choices: ['2', '3', '5'], ans: 0, hint: T('Which number is multiplied by x?'), right: T('2. ~ For every +1 in x, ~ y changes by 2.'),
          note: 'In y = mx + b, m is the [rate of change for each +1 in x|starting value|first number written].' },
        { kind: 'mynotes', ev: null, say: T('Now write your notes. ~ Tap the missing words in each one.') }
      ] },
      /* 5. guided reasoning */
      { key: 'guided', groups: ['model', 'mistake', 'twoways'], bank: [
        { group: 'model', dim: 'procedure', claim: 'points', screens: [{ kind: 'tool', ev: 'guided', tool: 'cgrid', cfg: { mode: 'plot', max: 2 }, check: function (st) { var s = JSON.stringify(st.pts); return st.n === 2 && s.indexOf('[-2,5]') >= 0 && s.indexOf('[2,-3]') >= 0; }, example: { pts: [[-2, 5], [2, -3]] }, data: { value: -2 },
          diag: function () { return T('x first: ~ across. ~ Then y: ~ up or down.'); }, say: T('Plot (−2, 5) and (2, −3). ~ Read the change in y and the change in x.'), done: T('Down 8, ~ across 4: ~ −8 ÷ 4 = −2.') }] },
        { group: 'model', dim: 'procedure', claim: 'equation', screens: [{ kind: 'tool', ev: 'guided', tool: 'cgrid', cfg: { mode: 'line', m0: 1, b0: 0, table: { xs: [-1, 0, 1, 2] }, points: [[-1, 5], [0, 4], [1, 3], [2, 2]] }, check: function (st) { return st.m === -1 && st.b === 4; }, example: { m: -1, b: 4 }, data: { value: -1 },
          diag: function (st) { return st.b !== 4 ? T('Find the point where x = 0.') : T('For each +1 in x, ~ y goes down 1.'); }, say: T('Set m and b so the line goes through all four points.'), done: T('y = −x + 4.') }] },
        { group: 'mistake', dim: 'concept', claim: 'points', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: words('(1, 2) and (3, 8)') }, say: T('Omar says the slope through (1, 2) and (3, 8) is 1/3. ~ Lina says 3. ~~ Who is right?'), choices: ['Omar', 'Lina', 'Neither'], ans: 1, hint: T('Change in y on top.'), right: T('Lina. ~ y changes by 6, ~ x by 2: ~ 6 ÷ 2 = 3.') },
          { kind: 'choose', ev: 'guided', say: T('If the slope really were 1/3, ~ what would the line look like?'), choices: ['Up 1 for every 3 across: a gentle slope', 'Up 3 for every 1 across: steep', 'Going down'], ans: 0, hint: T('1/3 means 1 up for each 3 across.'), right: T('Gentle. ~ From (1, 2) it would reach only (4, 3), ~ never (3, 8).') }
        ] },
        { group: 'mistake', dim: 'concept', claim: 'equation', screens: [
          { kind: 'choose', ev: 'guided', fig: grid({ x: [-2, 5], y: [-1, 14], line: { m: 2, b: 3 } }), say: T('Yousef writes this line as y = 3x + 2. ~ Reem writes y = 2x + 3. ~~ Who is right?'), choices: ['Reem', 'Yousef', 'Both'], ans: 0, hint: T('Where does the line cross the y-axis?'), right: T('Reem. ~ It starts at 3 ~ and rises 2 for every 1 across.') },
          { kind: 'choose', ev: 'guided', say: T('What did Yousef do?'), choices: ['He swapped the slope and the start', 'He got the sign wrong', 'He read the x-axis'], ans: 0, hint: T('Compare 3x + 2 with 2x + 3.'), right: T('He swapped m and b.') }
        ] },
        { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
          { kind: 'dial', ev: 'guided', fig: grid({ line: { m: 3, b: -2 }, tris: [{ x0: 0, run: 1, labels: 'full' }] }), ans: 3, data: { calc: [3, '/', 1] }, dial: D, say: T('Use the triangle. ~ What is the slope?'), detect: detSlope(3, 1) },
          { kind: 'dial', ev: 'guided', fig: { html: words('(0, −2) and (2, 4)') }, ans: 3, data: { calc: [4, '-', -2, '/', 2] }, dial: D, say: T('Now use the points (0, −2) and (2, 4) on the same line. ~ What is the slope?'), detect: detSlope(6, 2, { order: true }), done: T('3 again: ~ 6 ÷ 2.') }
        ] }
      ] },
      /* 6. on my own: six kinds; a miss brings a follow-up, a short lesson and a fresh try */
      { key: 'own', ev: 'independent', adaptive: true, groups: ['rate', 'graph', 'points', 'equation', 'interpret', 'twoways'], bank: [
        rateTable('tank', 'min', 'L', [0, 2, 4, 6], 15, 'A water tank fills at a steady rate. ~ How many litres per minute?'),
        rateTable('metro', 'min', 'km', [0, 3, 6, 9], 2, 'A Riyadh Metro train runs at a steady speed. ~ How many km per minute?'),
        rateGraph(20, 10, 5, [1, 20], [3, 60], 'time (h)', 'distance (km)', 'A desert cyclist rides at a steady speed. ~ How many km per hour?'),
        rateWords('Noura types 150 words in 3 minutes. ~ How many words per minute?', [['50', null], ['1/50', 'run-over-rise'], ['150', 'ignores-run'], ['450', 'slope-error']], 1),
        rateSupport(), microRate(),
        graphDial(2, -1, 0, 2, 'What is the slope of this line? ~ Use the triangle.'),
        graphDial(-3, 4, 0, 2, 'What is the slope of this line?'),
        graphChoose(2 / 3, -1, -3, 3, 2, 'What is the slope of this line?'),
        scaleDial(5, 5, 'Read the axes carefully. ~ What is the slope of this line?'),
        steepChoose(-3, 1, 0),
        graphDial(-2, 3, 0, 1, 'The triangle is labelled. ~ What is the slope?', { labels: 'full', sup: true }),
        microSign(), microRiseRun(), microScale(), microSteep(),
        ptsDial([-2, 7], [1, -2]), ptsDial([-1, -4], [3, 4]), ptsChoose([2, 1], [8, 5], 3), hvChoose([-3, 5], [4, 5], 1), hvChoose([2, -1], [2, 6], 2),
        ptsSupport(), microOrder(), microHV(),
        eqGraph(2, -4, 1), eqGraph(-1, 3, 2), bTable([2, 3, 4, 5], 3, 5), eqTool([1, -1], [3, 3]), eqPoints([0, 4], [2, 0], 3), bTable([1, 2, 3, 4], -2, 6),
        eqSupport(), microMB(), microFirstRow(), microIntercept(),
        interp('A Riyadh gym: ~ C = 150m + 300, ~ where C is the cost in SAR after m months. ~ What does 300 mean?', [['A 300 SAR joining fee, paid at the start', null], ['300 SAR for each month', 'm-b-swap'], ['300 months', 'slope-error']], 1),
        interp('A tank drains: ~ y = −20x + 400, ~ y in litres, x in minutes. ~ What does −20 mean?', [['It loses 20 litres every minute', null], ['It gains 20 litres every minute', 'sign-of-slope'], ['It starts with 20 litres', 'm-b-swap'], ['It is empty after 20 minutes', 'intercept-as-x']], 2),
        interp('A taxi fare: ~ y = 2.5x + 10, ~ y in SAR, x in km. ~ What are the units of the slope?', [['SAR per km', null], ['km per SAR', 'run-over-rise'], ['SAR', 'slope-error'], ['km', 'slope-error']], 3),
        battery(), interpSupport(), microInterp(),
        flexTri(-2, 3, [-1, 1], [0, 3]), flexTable(3, 1), flexPts([-1, 5], [2, -1], -2, 3), flexSupport(), microTwoWays()
      ] },
      /* 7. transfer: compare two relationships shown differently (8.EE.5); linear or not (8.F.3) */
      { key: 'transfer', ev: 'transfer', groups: ['compare', 'linear'], bank: [
        compare('Train A: ~ d = 4t ~ (km, minutes). ~ Train B is on the graph. ~~ Which train is faster?', [['Train A', null], ['Train B', 'run-over-rise'], ['They are the same speed', 'slope-error']], 1,
          grid({ x: [0, 6], y: [0, 18], xLabel: 'time (min)', yLabel: 'distance (km)', line: { m: 3, b: 0 }, points: [[5, 15, '(5, 15)']] })),
        compare('Dates in the souq. ~ Shop A: the table. ~ Shop B: y = 22x, ~ SAR for x kg. ~~ Which shop is cheaper per kg?', [['Shop B', null], ['Shop A', 'ignores-run'], ['They cost the same per kg', 'slope-error']], 2,
          { html: tbl('kg', 'SAR', [2, 4, 6], [50, 100, 150]) }),
        compare('A Tokyo bullet train covers 240 km in 1 hour. ~ A Riyadh–Makkah train covers 450 km in 2 hours. ~~ Which is faster?', [['The Tokyo train', null], ['The Riyadh–Makkah train', 'ignores-run'], ['They are the same speed', 'slope-error']], 0),
        linear('Which table shows a linear relationship?', [['x 0, 1, 2, 3 → y 1, 4, 7, 10', null], ['x 0, 1, 2, 3 → y 1, 2, 4, 8', 'nonlinear-as-linear'], ['x 0, 1, 2, 3 → y 0, 1, 4, 9', 'nonlinear-as-linear']], 1),
        linear('Which equation has a straight-line graph?', [['y = −4x + 7', null], ['y = x² + 1', 'nonlinear-as-linear'], ['y = 2 × 2ˣ', 'nonlinear-as-linear']], 2),
        linear('Square tiles: ~ side 1, 2, 3, 4 cm, ~ area 1, 4, 9, 16 cm². ~~ Is area against side length linear?', [['No: the area goes up by 3, 5, 7, not by the same amount', null], ['Yes: the area always goes up', 'nonlinear-as-linear'], ['Yes: it starts near 0', 'nonlinear-as-linear']], 0)
      ] }
    ]
  });
})();
