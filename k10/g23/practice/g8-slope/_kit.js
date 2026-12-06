/* Shared kit for the g8-slope Practice to 100 skills (g23/practice/g8-slope/*.js). Exposed as window.G23Slope.
   It holds every question generator (so the mixed review can interleave them), the misconception tags of the g8-slope
   lesson with their tips, the pictures (coordinate grids drawn by g23/cgrid.js, tables) and the whiteboard sketches.
   Levels follow the score, as in the research: L1 (0-29) model shown (labelled triangle, a table that steps by 1),
   L2 (30-59) a still graph or a table with bigger steps, L3 (60-79) numbers only, L4 (80-89) fractional or negative
   slopes and scaled axes, L5 (90-100) the earlier levels mixed. Integer answers are dialled (signed where they can be
   negative); fractional slopes and equations are chosen. Our own questions: no textbook or IXL wording.
   Whiteboards: worked examples on different numbers, drawn with the colour code of the lesson (m and rise orange-red,
   run blue, b green; classes in g23/cgrid.css). They show the visual and the symbols together, show two triangles on
   one line, put context, table, graph and equation in a 2 × 2 layout, and include one mistake to critique
   (run over rise, or m and b swapped). */
(function () {
  var M = '−', EPS = 1e-9;
  var VULGAR = { '1/2': '½', '1/3': '⅓', '2/3': '⅔', '1/4': '¼', '3/4': '¾', '1/5': '⅕', '2/5': '⅖', '3/5': '⅗', '4/5': '⅘' };
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function frac(v) { for (var d = 1; d <= 24; d++) { var n = Math.round(v * d); if (Math.abs(n / d - v) < EPS) return { n: n, d: d }; } return null; }
  function f(v) { if (v == null || !isFinite(v)) return 'undefined'; if (Math.abs(v) < EPS) return '0'; var q = frac(v), s = !q ? String(Math.round(Math.abs(v) * 100) / 100) : q.d === 1 ? String(Math.abs(q.n)) : Math.abs(q.n) + '/' + q.d; return (v < 0 ? M : '') + s; }
  function mxT(m, x) { x = x || 'x'; if (Math.abs(m) < EPS) return ''; var q = frac(Math.abs(m)), s = !q ? String(Math.abs(m)) : q.d === 1 ? (q.n === 1 ? '' : String(q.n)) : (VULGAR[q.n + '/' + q.d] || '(' + q.n + '/' + q.d + ')'); return (m < 0 ? M : '') + s + x; }
  function eq(m, b, y, x) { y = y || 'y'; var t = mxT(m, x); if (!t) return y + ' = ' + f(b); return Math.abs(b) < EPS ? y + ' = ' + t : y + ' = ' + t + ' ' + (b < 0 ? M : '+') + ' ' + f(Math.abs(b)); }
  function pt(p) { return '(' + f(p[0]) + ', ' + f(p[1]) + ')'; }
  function sayOf(t) { return t.replace(/(\d+)\/(\d+)/g, '$1 over $2').replace(/÷/g, ' divided by ').replace(/ − /g, ' minus ').replace(/−/g, 'negative ').replace(/ = /g, ' equals ').replace(/²/g, ' squared'); }
  function level(score) { return score < 30 ? 1 : score < 60 ? 2 : score < 80 ? 3 : score < 90 ? 4 : 5; }
  function lv(score, R) { var L = level(score); return L === 5 ? ri(2, 4, R) : L; }
  function fresh(gen, R, recent) { for (var g = 0; g < 120; g++) { var q = gen(); if (q && recent.indexOf(q.key) < 0) return q; } return gen(); }

  /* ---------- pictures ---------- */
  function node(html) { return function () { var d = document.createElement('div'); d.innerHTML = html; return d.firstChild; }; }
  function gridFig(cfg) { return { node: function () { return node(window.G23Fig.cgrid(cfg))(); } }; }
  function tblHTML(xn, yn, xs, ys, o) {
    o = o || {}; var h = '<table class="cg-table"><tbody><tr><th>' + xn + '</th>' + xs.map(function (x) { return '<td>' + f(x) + '</td>'; }).join('') + '</tr><tr><th>' + yn + '</th>' + ys.map(function (y, i) { return (o.hide || []).indexOf(i) >= 0 ? '<td class="cg-q">?</td>' : '<td>' + f(y) + '</td>'; }).join('') + '</tr>';
    if (o.diffs) h += '<tr class="cg-diff"><th></th>' + xs.map(function (x, i) { return i ? '<td><span class="cg-dx">+' + f(x - xs[i - 1]) + '</span><span class="cg-dy">' + (ys[i] - ys[i - 1] >= 0 ? '+' : '') + f(ys[i] - ys[i - 1]) + '</span></td>' : '<td></td>'; }).join('') + '</tr>';
    return h + '</tbody></table>';
  }
  function tblFig(xn, yn, xs, ys, o) { var h = '<div class="cg cg-still" style="padding:12px 8px">' + tblHTML(xn, yn, xs, ys, o) + '</div>'; return { node: node(h), html: h }; }
  function textFig(t) { var h = '<div class="cg cg-still"><div class="cg-strip" style="font-size:24px;padding:10px 14px">' + t + '</div></div>'; return { node: node(h) }; }
  // two relationships side by side: panels [{ title, html | grid }]
  function pairFig(panels) {
    return { node: function () {
      var d = document.createElement('div'); d.className = 'cg cg-still cg-pair'; d.style.cssText = 'flex-direction:row;flex-wrap:wrap;max-width:640px;align-items:stretch';
      panels.forEach(function (p) { var c = document.createElement('div'); c.style.cssText = 'flex:1 1 220px;min-width:0;display:flex;flex-direction:column;align-items:center;gap:4px'; c.innerHTML = '<b style="color:var(--nav);font-size:18px">' + p.title + '</b>' + (p.grid ? window.G23Fig.cgrid(Object.assign({ cell: 22 }, p.grid)) : '<div class="cg-strip" style="font-size:20px;flex:1;width:100%">' + p.html + '</div>'); d.appendChild(c); });
      return d; } };
  }

  /* ---------- tags and tips ---------- */
  var TIPS = {
    'run-over-rise': 'Slope is the change in y for each 1 in x, so the change in y goes on top: rise ÷ run.',
    'ignores-run': 'That is the change in y for the whole step. Divide by the change in x to get the change for each 1.',
    'subtraction-order-mixed': 'Start from the same point on top and on the bottom: (y₂ − y₁) ÷ (x₂ − x₁).',
    'sign-of-slope': 'Read the line from left to right. Going down means the rise is negative, so the slope is negative.',
    'steepness-only': 'The sign gives the direction; the size gives the steepness. −3 is steeper than 1.',
    'm-b-swap': 'm is the number multiplied by x (the change for each +1 in x); b is the value when x = 0, wherever they are written.',
    'intercept-as-x': 'b is where the line crosses the y-axis, at (0, b), not the x-axis.',
    'first-row-as-b': 'b is y when x = 0. If the table starts later, work back to x = 0 using the slope.',
    'count-squares-scale': 'Read the numbers on the axes, not the squares: one square may stand for 5 or 10.',
    'horizontal-vertical-confused': 'A flat line has rise 0, so slope 0. An upright line has run 0, and dividing by 0 is undefined.',
    'nonlinear-as-linear': 'Linear means y changes by the same amount for every equal step in x. Check the changes, not just "it grows".',
    'slip': 'Very close. Check the subtraction and the sign once more.',
    'slope-error': 'Use change in y ÷ change in x, and check the sign: up is +, down is −.'
  };
  function tip(tag) { return TIPS[tag] || TIPS['slope-error']; }
  // a slope answer read against the tags: rise, run, o = { order, b, sx, sy, scale }
  function detSlope(rise, run, o) {
    o = o || {}; var m = rise / run;
    return function (v) {
      if (v === m) return null;
      if (Math.abs(run) !== 1 && v === rise) return 'ignores-run';
      if (rise && Number.isInteger(run / rise) && v === run / rise) return 'run-over-rise';
      if (m && v === -m) return o.order ? 'subtraction-order-mixed' : 'sign-of-slope';
      if (o.sy && o.sy !== 1 && v === m / o.sy) return 'count-squares-scale';
      if (o.b != null && v === o.b && o.b !== m) return 'm-b-swap';
      if (Math.abs(v - m) === 1) return 'slip';
      return 'slope-error';
    };
  }
  // choice questions: list of [text, tag] with list[0] right; shuffled; duplicates dropped
  function choiceQ(q, list, R) {
    var seen = {}, l = list.filter(function (x) { var k = String(x[0]); if (seen[k]) return false; seen[k] = 1; return true; }), s = shuffle(l, R);
    q.input = 'choice'; q.choices = s.map(function (x) { return x[0]; }); q.ans = s.indexOf(l[0]); q.tags = s.map(function (x) { return x === l[0] ? null : x[1] || 'slope-error'; });
    q.check = function (i) { return i === q.ans; }; q.detect = function (i) { return i === q.ans ? null : q.tags[i] || 'slope-error'; }; q.tip = tip; q.tools = [];
    return q;
  }
  function dialQ(q, ans, det, signed) {
    q.ans = ans; q.signed = !!signed; q.places = Math.abs(ans) >= 100 ? ['h', 't', 'o'] : ['t', 'o'];
    q.check = function (v) { return v === ans; }; q.detect = function (v) { return v === ans ? null : det(v) || 'slope-error'; }; q.tip = tip; q.tools = [];
    return q;
  }

  /* ---------- contexts ---------- */
  var RATES = [
    { x: 'min', y: 'L', xw: 'minute', yw: 'litres', story: 'A water tank fills at a steady rate.', ask: 'How many litres per minute?' },
    { x: 'h', y: 'km', xw: 'hour', yw: 'km', story: 'A desert cyclist rides at a steady speed.', ask: 'How many km per hour?' },
    { x: 'kg', y: 'SAR', xw: 'kg', yw: 'SAR', story: 'Dates in the souq are sold at a fixed price.', ask: 'How many SAR per kg?' },
    { x: 'min', y: 'km', xw: 'minute', yw: 'km', story: 'A Riyadh Metro train runs at a steady speed.', ask: 'How many km per minute?' },
    { x: 'h', y: 'SAR', xw: 'hour', yw: 'SAR', story: 'A student tutor is paid by the hour.', ask: 'How many SAR per hour?' },
    { x: 'days', y: 'pages', xw: 'day', yw: 'pages', story: 'Lina reads the same number of pages every day.', ask: 'How many pages per day?' },
    { x: 'boxes', y: 'pens', xw: 'box', yw: 'pens', story: 'The school shop sells pens in full boxes.', ask: 'How many pens per box?' }
  ];
  var WORDS = [
    function (y, x) { return { t: 'Noura types ' + y + ' words in ' + x + ' minutes.', ask: 'How many words per minute?', yu: 'words', xu: 'minute' }; },
    function (y, x) { return { t: 'A car uses ' + x + ' litres of fuel to drive ' + y + ' km.', ask: 'How many km per litre?', yu: 'km', xu: 'litre' }; },
    function (y, x) { return { t: 'A printer prints ' + y + ' pages in ' + x + ' minutes.', ask: 'How many pages per minute?', yu: 'pages', xu: 'minute' }; },
    function (y, x) { return { t: 'Omar earns ' + y + ' SAR for ' + x + ' hours of work.', ask: 'How many SAR per hour?', yu: 'SAR', xu: 'hour' }; },
    function (y, x) { return { t: 'A falcon flies ' + y + ' km in ' + x + ' hours.', ask: 'How many km per hour?', yu: 'km', xu: 'hour' }; }
  ];
  // starting value + rate contexts (8.F.4): m per x, b at the start
  var LINES = [
    { y: 'C', x: 'm', yn: 'cost', xn: 'months', yu: 'SAR', xu: 'month', t: function (m, b) { return 'A gym charges ' + b + ' SAR to join and ' + m + ' SAR each month.'; }, ms: [50, 80, 100, 120, 150], bs: [100, 150, 200, 250, 300] },
    { y: 'F', x: 'd', yn: 'fare', xn: 'km', yu: 'SAR', xu: 'km', t: function (m, b) { return 'A Riyadh taxi charges ' + b + ' SAR to start and ' + m + ' SAR for every km.'; }, ms: [2, 3, 4, 5], bs: [5, 6, 8, 10, 12] },
    { y: 'h', x: 'w', yn: 'height', xn: 'weeks', yu: 'cm', xu: 'week', t: function (m, b) { return 'A plant is ' + b + ' cm tall and grows ' + m + ' cm each week.'; }, ms: [2, 3, 4, 5], bs: [6, 8, 10, 12, 15] },
    { y: 'S', x: 'w', yn: 'savings', xn: 'weeks', yu: 'SAR', xu: 'week', t: function (m, b) { return 'Sara has ' + b + ' SAR saved and adds ' + m + ' SAR every week.'; }, ms: [15, 20, 25, 30, 40], bs: [40, 50, 60, 80, 100] },
    { y: 'W', x: 't', yn: 'water', xn: 'minutes', yu: 'L', xu: 'minute', down: true, t: function (m, b) { return 'A tank holds ' + b + ' L and drains ' + m + ' L every minute.'; }, ms: [10, 15, 20, 25], bs: [300, 400, 500, 600] },
    { y: 'B', x: 'h', yn: 'battery', xn: 'hours', yu: '%', xu: 'hour', down: true, t: function (m, b) { return 'A phone battery is at ' + b + '% and drops ' + m + '% every hour.'; }, ms: [5, 10, 15, 20], bs: [80, 90, 100] },
    { y: 'A', x: 'm', yn: 'height', xn: 'minutes', yu: 'm', xu: 'minute', down: true, t: function (m, b) { return 'A hot-air balloon over AlUla is at ' + b + ' m and comes down ' + m + ' m every minute.'; }, ms: [20, 25, 30, 40], bs: [600, 800, 900, 1000] }
  ];

  /* ---------- 1. unit rate (proportional) ---------- */
  function genRate(score, R, recent) {
    var L = lv(score, R);
    return fresh(function () {
      var c = pick(RATES, R), q = { kind: 'rate', level: L };
      if (L === 1 || L === 2) {
        var d = L === 1 ? 1 : pick([2, 3, 4, 5], R), r = ri(2, L === 1 ? 25 : 20, R), xs = [0, d, 2 * d, 3 * d], ys = xs.map(function (x) { return x * r; });
        q.key = 'rate' + L + c.x + c.y + d + '-' + r; q.text = c.story + ' ' + c.ask; q.say = q.text; q.fig = tblFig(c.x, c.y, xs, ys);
        dialQ(q, r, function (v) { return d > 1 && v === r * d ? 'ignores-run' : Math.abs(v - r) === 1 ? 'slip' : 'slope-error'; });
        q.explain = { steps: ['Each step: x goes up ' + d + ', y goes up ' + r * d + '.', 'For each 1 in x: ' + r * d + ' ÷ ' + d + ' = ' + r + '.', 'The rate is ' + r + ' ' + c.yw + ' per ' + c.xw + ': the slope of the graph.'] };
        q.board = 'rate'; return q;
      }
      if (L === 3) {
        var sy = pick([2, 5, 10, 20, 50], R), k = pick([1, 2], R), rr = sy * k, a = ri(1, 3, R), b2 = ri(a + 1, 5, R);
        q.key = 'rate3' + sy + k + a + b2 + c.x; q.text = c.story + ' Use the graph. ' + c.ask; q.say = q.text;
        q.fig = gridFig({ x: [0, 5], y: [0, sy * 10], sy: sy, xLabel: c.x, yLabel: c.y, line: { m: rr, b: 0 }, points: [[a, a * rr, pt([a, a * rr])], [b2, b2 * rr, pt([b2, b2 * rr])]] });
        dialQ(q, rr, detSlope((b2 - a) * rr, b2 - a, { sy: sy }));
        q.explain = { steps: ['Use the two points: ' + pt([a, a * rr]) + ' and ' + pt([b2, b2 * rr]) + '.', 'Change in y: ' + (b2 * rr) + ' − ' + (a * rr) + ' = ' + (b2 - a) * rr + '. Change in x: ' + b2 + ' − ' + a + ' = ' + (b2 - a) + '.', (b2 - a) * rr + ' ÷ ' + (b2 - a) + ' = ' + rr + ' ' + c.yw + ' per ' + c.xw + '. Each square up is ' + sy + ', not 1.'] };
        q.board = 'rate'; return q;
      }
      var w = pick(WORDS, R), x = ri(2, 6, R), r4 = ri(3, 25, R) * (R() < 0.3 ? 5 : 1), y = r4 * x, W = w(y, x);
      if (r4 > 99) r4 = 60, y = r4 * x, W = w(y, x);
      q.key = 'rate4' + WORDS.indexOf(w) + x + '-' + r4; q.text = W.t + ' ' + W.ask; q.say = q.text;
      choiceQ(q, [[String(r4) + ' ' + W.yu + ' per ' + W.xu, null], [f(x / y) + ' ' + W.xu + ' per ' + W.yu.replace(/s$/, ''), 'run-over-rise'], [String(y) + ' ' + W.yu + ' per ' + W.xu, 'ignores-run'], [String(y * x) + ' ' + W.yu + ' per ' + W.xu, 'slope-error']], R);
      q.explain = { steps: [y + ' ' + W.yu + ' in ' + x + ' ' + W.xu + 's.', 'Per 1 ' + W.xu + ': ' + y + ' ÷ ' + x + ' = ' + r4 + '.', 'The unit rate is ' + r4 + ' ' + W.yu + ' per ' + W.xu + '.'] };
      q.board = 'rate'; return q;
    }, R, recent);
  }

  /* ---------- 2. compare two proportional relationships (8.EE.5) ---------- */
  var CMP = [
    { a: 'Train A', b: 'Train B', x: 'min', y: 'km', ask: 'Which train is faster?', same: 'They are the same speed', big: true },
    { a: 'Shop A', b: 'Shop B', x: 'kg', y: 'SAR', ask: 'Which shop charges more per kg?', same: 'They charge the same per kg', big: true },
    { a: 'Pump A', b: 'Pump B', x: 'min', y: 'L', ask: 'Which pump fills faster?', same: 'They fill at the same rate', big: true },
    { a: 'Plan A', b: 'Plan B', x: 'GB', y: 'SAR', ask: 'Which plan is cheaper per GB?', same: 'They cost the same per GB', big: false }
  ];
  function panel(form, c, r, R) {
    if (form === 'eq') return { html: c.y + ' = ' + r + ' × ' + c.x, desc: 'y = ' + r + 'x' };
    if (form === 'words') { var x = ri(2, 5, R); return { html: r * x + ' ' + c.y + ' for ' + x + ' ' + c.x, desc: r * x + ' per ' + x }; }
    if (form === 'table') { var d = form.d || 1, xs = [d, 2 * d, 3 * d]; return { html: tblHTML(c.x, c.y, xs, xs.map(function (v) { return v * r; })) }; }
    if (form === 'table2') { var d2 = pick([2, 3], R), xs2 = [0, d2, 2 * d2]; return { html: tblHTML(c.x, c.y, xs2, xs2.map(function (v) { return v * r; })), perRow: r * d2 }; }
    var sy = form === 'graphS' ? pick([2, 5], R) : 1, top = Math.max(sy * 6, r * 4);
    top = Math.ceil(top / sy) * sy; if (top / sy > 12) { sy = Math.ceil(top / 10 / 5) * 5; top = sy * 10; }
    return { grid: { x: [0, 4], y: [0, top], sy: sy, xLabel: c.x, yLabel: c.y, line: { m: r, b: 0 }, points: [[2, 2 * r, pt([2, 2 * r])]] }, squares: r / sy, sy: sy };
  }
  function genCompare(score, R, recent) {
    var L = lv(score, R);
    return fresh(function () {
      var c = pick(CMP, R), forms = L === 1 ? ['table', 'table'] : L === 2 ? ['table2', 'eq'] : L === 3 ? ['graph', 'eq'] : ['graphS', 'words'];
      forms = shuffle(forms, R);
      var ra = ri(2, 9, R), rb; do { rb = ri(2, 9, R); } while (rb === ra);
      var A = panel(forms[0], c, ra, R), B = panel(forms[1], c, rb, R), q = { kind: 'compare', level: L };
      var aWins = c.big ? ra > rb : ra < rb, win = aWins ? 'A' : 'B', lose = aWins ? 'B' : 'A', loser = aWins ? B : A, winR = aWins ? ra : rb, loseR = aWins ? rb : ra;
      // the trap behind choosing the wrong one
      var trap = loser.perRow && (c.big ? loser.perRow > winR : loser.perRow < winR) ? 'ignores-run' : loser.squares != null && loser.sy > 1 && (c.big ? loser.squares > winR : loser.squares < winR) ? 'count-squares-scale' : 'slope-error';
      q.key = 'cmp' + L + CMP.indexOf(c) + forms.join('') + ra + '-' + rb; q.text = c.ask; q.say = c.ask;
      q.fig = pairFig([Object.assign({ title: c.a }, A), Object.assign({ title: c.b }, B)]);
      choiceQ(q, [[win === 'A' ? c.a : c.b, null], [lose === 'A' ? c.a : c.b, trap], [c.same, 'slope-error']], R);
      q.explain = { steps: [c.a + ': ' + ra + ' ' + c.y + ' per ' + c.x + '.', c.b + ': ' + rb + ' ' + c.y + ' per ' + c.x + '.', 'Compare the rates for 1 ' + c.x + ': ' + (win === 'A' ? c.a : c.b) + ' (' + winR + ' against ' + loseR + ').'] };
      q.explain.fig = textFig(c.a + ': ' + ra + ' ' + c.y + ' per ' + c.x + '<br>' + c.b + ': ' + rb + ' ' + c.y + ' per ' + c.x);
      q.ra = ra; q.rb = rb; q.board = 'compare'; q.cmp = c; return q;
    }, R, recent);
  }

  /* ---------- 3. slope from a graph ---------- */
  // a line on the −6..6 grid through lattice points (x0, y0) and (x0 + run, y0 + rise)
  function lineOn(m, run, R) {
    var rise = m * run;
    for (var g = 0; g < 200; g++) { var x0 = ri(-6, 6 - run, R), y0 = ri(-6, 6, R), y1 = y0 + rise; if (y1 >= -6 && y1 <= 6 && Math.abs(y1 - y0) >= 1) return { x0: x0, y0: y0, run: run, rise: rise, b: y0 - m * x0 }; }
    return { x0: 0, y0: 0, run: run, rise: rise, b: 0 };
  }
  function genGraph(score, R, recent) {
    var L = lv(score, R);
    return fresh(function () {
      var q = { kind: 'graph', level: L }, m, run, sy = 1, frac4 = L === 4 && R() < 0.5;
      if (frac4) { var fr = pick([[1, 2], [2, 3], [3, 2], [1, 3], [3, 4], [2, 5], [4, 3]], R); m = fr[0] / fr[1] * (R() < 0.5 ? -1 : 1); run = fr[1]; }
      else { m = ri(1, L === 1 ? 4 : 5, R) * (L === 1 ? 1 : R() < 0.5 ? -1 : 1); run = pick(Math.abs(m) <= 2 ? [1, 2, 3] : [1, 2], R); if (L === 4) sy = pick([2, 5], R); }
      var P = lineOn(m, run, R), rise = P.rise, labels = L === 1 ? 'full' : 'none';
      var cfg = { line: { m: m * sy, b: P.b * sy }, sy: sy, y: [-6 * sy, 6 * sy], points: [[P.x0, P.y0 * sy], [P.x0 + run, (P.y0 + rise) * sy]] };
      if (L <= 2) cfg.tris = [{ x0: P.x0, run: run, labels: labels }];
      if (L >= 3) cfg.points = cfg.points.map(function (p) { return [p[0], p[1], pt(p)]; });
      q.fig = gridFig(cfg); q.key = 'gr' + L + f(m) + run + P.x0 + P.y0 + sy;
      var mm = m * sy, rr = rise * sy;
      q.text = L === 1 ? 'The slope triangle is labelled. What is the slope of the line?' : L === 2 ? 'Use the slope triangle. What is the slope of the line?' : L === 4 && sy > 1 ? 'Read the axes carefully. What is the slope of the line?' : 'What is the slope of the line through the two marked points?';
      q.say = q.text;
      if (frac4) choiceQ(q, [[f(m), null], [f(run / rise), 'run-over-rise'], [f(-m), 'sign-of-slope'], [f(rise), 'ignores-run']], R);
      else dialQ(q, mm, detSlope(rr, run, { sy: sy }), true);
      q.explain = { steps: ['Run (across): ' + run + '. Rise (up or down): ' + (rr > 0 ? '+' : '') + f(rr) + '.', 'Slope = rise ÷ run = ' + f(rr) + ' ÷ ' + run + ' = ' + f(mm) + '.', mm < 0 ? 'The line goes down from left to right, so the slope is negative.' : 'The line goes up from left to right, so the slope is positive.'] };
      q.m = mm; q.board = 'graph'; return q;
    }, R, recent);
  }

  /* ---------- 4. slope from two points ---------- */
  function genPoints(score, R, recent) {
    var L = lv(score, R);
    return fresh(function () {
      var q = { kind: 'points', level: L };
      if (L === 4 && R() < 0.4) { // flat or upright
        var flat = R() < 0.5, a = [ri(-8, 8, R), ri(-8, 8, R)], b = flat ? [a[0] + ri(2, 7, R) * (R() < 0.5 ? -1 : 1), a[1]] : [a[0], a[1] + ri(2, 7, R) * (R() < 0.5 ? -1 : 1)];
        q.key = 'hv' + pt(a) + pt(b); q.text = 'What is the slope of the line through ' + pt(a) + ' and ' + pt(b) + '?'; q.say = sayOf(q.text);
        choiceQ(q, flat ? [['0', null], ['undefined', 'horizontal-vertical-confused'], [f(a[1]) === '0' ? '1' : f(a[1]), 'slope-error'], [f(b[0] - a[0]), 'slope-error']] : [['undefined', null], ['0', 'horizontal-vertical-confused'], [f(b[1] - a[1]), 'ignores-run'], [f(a[0]) === '0' ? '1' : f(a[0]), 'slope-error']], R);
        q.explain = { steps: flat ? ['Both points have y = ' + f(a[1]) + ': the line is flat.', 'Rise 0 ÷ run ' + f(b[0] - a[0]) + ' = 0.'] : ['Both points have x = ' + f(a[0]) + ': the line is upright.', 'The run is 0, and we cannot divide by 0: the slope is undefined.'] };
        q.board = 'points'; return q;
      }
      var m, run;
      if (L === 4) { var fr = pick([[1, 2], [2, 3], [3, 2], [1, 3], [3, 4], [4, 3], [2, 5], [5, 2]], R); m = fr[0] / fr[1] * (R() < 0.5 ? -1 : 1); run = fr[1] * pick([1, 2], R); }
      else { m = ri(1, 5, R) * (L === 3 ? -1 : L === 2 && R() < 0.4 ? -1 : 1); run = ri(1, 4, R); }
      var lo = L === 1 ? 0 : -9, x1 = ri(lo, 9 - run, R), y1 = ri(lo, 9, R), y2 = y1 + m * run, g = 0;
      while ((y2 > 12 || y2 < (L === 1 ? 0 : -12)) && g++ < 50) { y1 = ri(lo, 9, R); y2 = y1 + m * run; }
      var p = [x1, y1], r = [x1 + run, y2]; if (R() < 0.4) { var t = p; p = r; r = t; }
      var rise = r[1] - p[1], rn = r[0] - p[0];
      q.key = 'pt' + L + pt(p) + pt(r); q.text = 'What is the slope of the line through ' + pt(p) + ' and ' + pt(r) + '?'; q.say = sayOf(q.text);
      if (L === 4) choiceQ(q, [[f(m), null], [f(rn / rise), 'run-over-rise'], [f(-m), 'subtraction-order-mixed'], [f(rise), 'ignores-run']], R);
      else dialQ(q, m, detSlope(rise, rn, { order: true }), true);
      q.explain = { steps: ['Change in y: ' + f(r[1]) + ' − ' + (p[1] < 0 ? '(' + f(p[1]) + ')' : f(p[1])) + ' = ' + f(rise) + '.', 'Change in x: ' + f(r[0]) + ' − ' + (p[0] < 0 ? '(' + f(p[0]) + ')' : f(p[0])) + ' = ' + f(rn) + '.', 'Slope = ' + f(rise) + ' ÷ ' + f(rn) + ' = ' + f(m) + '.'] };
      q.p = p; q.r = r; q.board = 'points'; return q;
    }, R, recent);
  }

  /* ---------- 5. slope and starting value from a table ---------- */
  function genTable(score, R, recent) {
    var L = lv(score, R);
    return fresh(function () {
      var q = { kind: 'table', level: L }, m = ri(1, 6, R) * (L === 4 ? -1 : 1), b = ri(-5, 9, R), d = L === 3 ? pick([2, 3], R) : 1, s = L === 1 ? 0 : ri(1, 3, R), askB = L === 2 ? true : L === 1 ? false : R() < 0.5;
      if (b === 0 || b === m) b = m + 3;
      var xs = [s, s + d, s + 2 * d, s + 3 * d], ys = xs.map(function (x) { return m * x + b; });
      q.key = 'tb' + L + m + b + d + s + (askB ? 'b' : 'm'); q.fig = tblFig('x', 'y', xs, ys);
      if (askB) {
        q.text = 'The table shows a linear relationship, y = mx + b. What is b, the value of y when x = 0?'; q.say = q.text;
        dialQ(q, b, function (v) { return v === ys[0] ? 'first-row-as-b' : v === m ? 'm-b-swap' : v === ys[0] + m * s ? 'sign-of-slope' : Math.abs(v - b) === 1 ? 'slip' : 'slope-error'; }, true);
        q.explain = { steps: ['Slope: y changes by ' + f(m * d) + ' when x goes up ' + d + ', so m = ' + f(m) + '.', 'Work back from x = ' + s + ' to x = 0: ' + f(ys[0]) + ' − ' + (s * m < 0 ? '(' + f(s * m) + ')' : f(s * m)) + ' = ' + f(b) + '.', 'So b = ' + f(b) + ' and y = ' + eq(m, b).slice(4) + '.'] };
      } else {
        q.text = 'The table shows a linear relationship. What is the slope, the change in y for each 1 in x?'; q.say = q.text;
        dialQ(q, m, function (v) { return d > 1 && v === m * d ? 'ignores-run' : v === -m ? 'sign-of-slope' : v === b ? 'm-b-swap' : Math.abs(v - m) === 1 ? 'slip' : 'slope-error'; }, true);
        q.explain = { steps: ['Each step: x goes up ' + d + ', y changes by ' + f(m * d) + '.', 'For each 1 in x: ' + f(m * d) + ' ÷ ' + d + ' = ' + f(m) + '.'] };
      }
      q.m = m; q.b = b; q.askB = askB; q.board = 'table'; return q;
    }, R, recent);
  }

  /* ---------- 6. write y = mx + b from a graph ---------- */
  function eqChoices(m, b, xint) {
    var l = [[eq(m, b), null]];
    if (b && b !== m) l.push([eq(b, m), 'm-b-swap']);
    l.push([eq(-m, b), 'sign-of-slope']);
    if (xint != null && Number.isInteger(xint) && xint !== b && xint) l.push([eq(m, xint), 'intercept-as-x']);
    if (l.length < 4 && b) l.push([eq(m, -b), 'slope-error']);
    if (l.length < 4) l.push([eq(m, b + 1), 'slip']);
    return l;
  }
  function genEqGraph(score, R, recent) {
    var L = lv(score, R);
    return fresh(function () {
      var q = { kind: 'eqgraph', level: L }, m;
      if (L === 4) m = pick([1 / 2, 2 / 3, 1 / 3, 3 / 2, 3 / 4], R) * (R() < 0.5 ? -1 : 1);
      else m = ri(1, 3, R) * (L === 1 ? 1 : R() < 0.5 ? -1 : 1);
      var b = ri(-4, 4, R); if (!b) b = 2;
      var cfg = { line: { m: m, b: b }, points: [[0, b]] }, run = frac(Math.abs(m)).d;
      if (L <= 2) cfg.tris = [{ x0: 0, run: run, labels: L === 1 ? 'full' : 'none' }];
      if (Math.abs(b + m * run) > 6) cfg.tris = L <= 2 ? [{ x0: -run, run: run, labels: L === 1 ? 'full' : 'none' }] : null;
      q.fig = gridFig(cfg); q.key = 'eg' + L + f(m) + b; q.text = 'Which equation matches this line?'; q.say = q.text;
      choiceQ(q, eqChoices(m, b, -b / m), R);
      q.explain = { steps: ['b: the line crosses the y-axis at (0, ' + f(b) + '), so b = ' + f(b) + '.', 'm: for every ' + run + ' across, the line goes ' + (m > 0 ? 'up ' : 'down ') + f(Math.abs(m * run)) + ', so m = ' + f(m) + '.', eq(m, b) + '.'] };
      q.m = m; q.b = b; q.board = 'eq'; return q;
    }, R, recent);
  }

  /* ---------- 7. write y = mx + b from a context or two points ---------- */
  function genEqContext(score, R, recent) {
    var L = lv(score, R);
    return fresh(function () {
      var q = { kind: 'eqcontext', level: L };
      if (L <= 2) {
        var cs = LINES.filter(function (c) { return L === 1 ? !c.down : c.down; }), c = pick(cs, R), m = pick(c.ms, R), b = pick(c.bs, R), mm = c.down ? -m : m;
        q.key = 'ec' + L + LINES.indexOf(c) + m + b; q.text = c.t(m, b) + ' Which equation gives the ' + c.yn + ' ' + c.y + ' after ' + c.x + ' ' + c.xn + '?'; q.say = q.text;
        choiceQ(q, [[eq(mm, b, c.y, c.x), null], [eq(b, mm, c.y, c.x), 'm-b-swap'], [eq(-mm, b, c.y, c.x), 'sign-of-slope'], [eq(m + b, 0, c.y, c.x), 'slope-error']], R);
        q.explain = { steps: ['Start (when ' + c.x + ' = 0): ' + b + ' ' + c.yu + '. That is b.', 'Change for each ' + c.xu + ': ' + (c.down ? '−' : '+') + m + ' ' + c.yu + '. That is m.', eq(mm, b, c.y, c.x) + '.'] };
        q.m = mm; q.b = b; q.ctx = c; q.board = 'eq'; return q;
      }
      var m2 = ri(1, 4, R) * (R() < 0.5 ? -1 : 1), b2 = ri(-6, 6, R); if (!b2 || b2 === m2) b2 = m2 + 2 || 3;
      var x1 = L === 3 ? 0 : ri(1, 3, R) * (R() < 0.5 ? -1 : 1), x2 = x1 + ri(1, 3, R), p = [x1, m2 * x1 + b2], r = [x2, m2 * x2 + b2];
      q.key = 'ep' + L + pt(p) + pt(r); q.text = 'A line goes through ' + pt(p) + ' and ' + pt(r) + '. Which is its equation?'; q.say = sayOf(q.text);
      choiceQ(q, eqChoices(m2, b2, -b2 / m2).concat(L === 4 && p[1] !== b2 && p[1] !== m2 ? [[eq(m2, p[1]), 'first-row-as-b']] : []).slice(0, 4), R);
      q.explain = { steps: ['m = (' + f(r[1]) + ' − ' + (p[1] < 0 ? '(' + f(p[1]) + ')' : f(p[1])) + ') ÷ (' + f(r[0]) + ' − ' + (p[0] < 0 ? '(' + f(p[0]) + ')' : f(p[0])) + ') = ' + f(m2) + '.', x1 === 0 ? 'The point (0, ' + f(b2) + ') is on the y-axis, so b = ' + f(b2) + '.' : 'Work back to x = 0: b = ' + f(p[1]) + ' − ' + (m2 * x1 < 0 ? '(' + f(m2 * x1) + ')' : f(m2 * x1)) + ' = ' + f(b2) + '.', eq(m2, b2) + '.'] };
      q.m = m2; q.b = b2; q.board = 'eq'; return q;
    }, R, recent);
  }

  /* ---------- 8. interpret m and b (8.F.4) ---------- */
  function genInterpret(score, R, recent) {
    var L = lv(score, R);
    return fresh(function () {
      var cs = LINES.filter(function (c) { return L === 3 ? c.down : L === 2 ? !c.down : true; }), c = pick(cs, R), m = pick(c.ms, R), b = pick(c.bs, R), mm = c.down ? -m : m, q = { kind: 'interpret', level: L };
      var e = eq(mm, b, c.y, c.x), lead = 'The ' + c.yn + ' is ' + e + ', where ' + c.y + ' is in ' + c.yu + ' and ' + c.x + ' is the number of ' + c.xn + '.';
      var up = mm > 0 ? 'goes up' : 'goes down', dn = mm > 0 ? 'goes down' : 'goes up';
      if (L === 1) {
        q.text = lead + ' What does ' + b + ' mean?';
        choiceQ(q, [['The ' + c.yn + ' at the start, when ' + c.x + ' = 0, is ' + b + ' ' + c.yu, null], ['The ' + c.yn + ' ' + (c.down ? 'goes down' : 'goes up') + ' by ' + b + ' ' + c.yu + ' each ' + c.xu, 'm-b-swap'], ['It takes ' + b + ' ' + c.xn + ' for the ' + c.yn + ' to reach 0', 'intercept-as-x']], R);
      } else if (L === 4) {
        q.text = lead + ' What are the units of the slope, ' + f(mm) + '?';
        choiceQ(q, [[c.yu + ' per ' + c.xu, null], [c.xn + ' per ' + c.yu, 'run-over-rise'], [c.yu + ' only', 'slope-error']], R);
      } else {
        q.text = lead + ' What does ' + f(mm) + ' mean?';
        choiceQ(q, [['The ' + c.yn + ' ' + up + ' by ' + m + ' ' + c.yu + ' every ' + c.xu, null], ['The ' + c.yn + ' ' + dn + ' by ' + m + ' ' + c.yu + ' every ' + c.xu, 'sign-of-slope'], ['The ' + c.yn + ' starts at ' + m + ' ' + c.yu, 'm-b-swap']], R);
      }
      q.say = sayOf(q.text); q.key = 'in' + L + LINES.indexOf(c) + m + b;
      q.explain = { steps: ['b = ' + b + ': the value when ' + c.x + ' = 0, the start: ' + b + ' ' + c.yu + '.', 'm = ' + f(mm) + ': the change for each +1 ' + c.xu + ': ' + (mm > 0 ? '+' : '') + f(mm) + ' ' + c.yu + ' per ' + c.xu + '.'] };
      q.m = mm; q.b = b; q.ctx = c; q.board = 'interpret'; return q;
    }, R, recent);
  }

  /* ---------- 9. linear or not (8.F.3) ---------- */
  function seqText(xs, ys) { return 'x ' + xs.join(', ') + ' → y ' + ys.map(f).join(', '); }
  function genLinear(score, R, recent) {
    var L = lv(score, R);
    return fresh(function () {
      var q = { kind: 'linear', level: L }, m = ri(2, 5, R), b = ri(0, 6, R), xs = [0, 1, 2, 3];
      if (L === 1) {
        var lin = xs.map(function (x) { return m * x + b; }), sq = xs.map(function (x) { return x * x + b; }), dbl = xs.map(function (x) { return (b || 1) * Math.pow(2, x); });
        q.key = 'li1' + m + b; q.text = 'Which table shows a linear relationship?'; q.say = q.text;
        choiceQ(q, [[seqText(xs, lin), null], [seqText(xs, sq), 'nonlinear-as-linear'], [seqText(xs, dbl), 'nonlinear-as-linear']], R);
        q.explain = { steps: ['Find the change in y for each +1 in x.', 'Linear: +' + m + ' every time. The others change by different amounts.'] };
      } else if (L === 2) {
        var c = ri(1, 9, R); q.key = 'li2' + m + c; q.text = 'Which equation has a straight-line graph?'; q.say = sayOf(q.text);
        choiceQ(q, [[eq(-m, c), null], ['y = x² + ' + c, 'nonlinear-as-linear'], ['y = ' + c + ' ÷ x', 'nonlinear-as-linear'], ['y = ' + m + 'ˣ', 'nonlinear-as-linear']], R);
        q.explain = { steps: ['A linear equation can be written y = mx + b: x is only multiplied by a number and added to.', 'x², ÷ x and powers like ' + m + 'ˣ make curves.'] };
      } else if (L === 3) {
        // uneven x steps: the trap has the same change in y per row but not per unit
        var X = [0, 1, 3, 4], good = X.map(function (x) { return m * x + b; }), trap = [b, b + m, b + 2 * m, b + 3 * m];
        q.key = 'li3' + m + b; q.text = 'Look at the x values carefully. Which table is linear?'; q.say = q.text;
        choiceQ(q, [[seqText(X, good), null], [seqText(X, trap), 'nonlinear-as-linear'], [seqText(X, X.map(function (x) { return x * x + b; })), 'nonlinear-as-linear']], R);
        q.explain = { steps: ['The x values jump by 1, 2, then 1.', 'Linear means the same change in y for each 1 in x: ' + m + ' per 1, so ' + 2 * m + ' when x jumps by 2.'] };
      } else {
        var LIN = ['A taxi charges 8 SAR plus 3 SAR for each km', 'A tank drains 20 L every minute', 'A plant grows 2 cm every week', 'A candle gets 1 cm shorter every hour', 'A gym charges 200 SAR to join and 100 SAR a month', 'A train covers 4 km every minute', 'A phone loses 10% of a full charge every hour', 'Sara saves 25 SAR every week'];
        var NON = ['Savings that double every year', 'The area of a square as its side grows', 'A ball\'s height as it is thrown up and falls', 'Bacteria that triple every hour', 'The area of a circle as its radius grows', 'Money that earns 10% of itself every year', 'A car that speeds up from a standstill: distance against time', 'The volume of a cube as its edge grows'];
        var li = ri(0, LIN.length - 1, R), n1 = ri(0, NON.length - 1, R), n2; do { n2 = ri(0, NON.length - 1, R); } while (n2 === n1);
        var cx = [LIN[li], NON[n1], NON[n2]];
        q.key = 'li4' + li + '-' + n1 + '-' + n2; q.text = 'Which one is a linear relationship?'; q.say = q.text;
        choiceQ(q, [[cx[0], null], [cx[1], 'nonlinear-as-linear'], [cx[2], 'nonlinear-as-linear']], R);
        q.explain = { steps: ['Linear: the same amount is added (or taken away) for each equal step.', '"' + cx[0] + '" changes by the same amount each time; the others grow faster and faster, or change direction.'] };
      }
      q.board = 'linear'; return q;
    }, R, recent);
  }

  /* ---------- whiteboards ---------- */
  function halo(t) { t.style = 'paint-order:stroke;stroke:#FDFDFB;stroke-width:7px;stroke-linejoin:round'; return t; }
  function Tx(x, y, txt, cls, anchor) { return { t: 'text', x: x, y: y, 'text-anchor': anchor || 'middle', cls: cls || 'sl-s', txt: txt }; }
  // a small grid at (gx, gy), size w x h, x range xr, y range yr
  function G(gx, gy, w, h, xr, yr) {
    var X = function (v) { return gx + (v - xr[0]) / (xr[1] - xr[0]) * w; }, Y = function (v) { return gy + (yr[1] - v) / (yr[1] - yr[0]) * h; }, ink = [], step = (xr[1] - xr[0]) > 14 ? 2 : 1, ys = (yr[1] - yr[0]) > 14 ? Math.ceil((yr[1] - yr[0]) / 12) : 1;
    // the grid is one path, so it draws in one pen stroke instead of holding up the steps that follow
    var d = '';
    for (var v = xr[0]; v <= xr[1]; v += step) d += 'M' + X(v).toFixed(1) + ' ' + gy + 'V' + (gy + h) + ' ';
    for (v = yr[0]; v <= yr[1]; v += ys) d += 'M' + gx + ' ' + Y(v).toFixed(1) + 'H' + (gx + w) + ' ';
    ink.push({ t: 'path', d: d, cls: 'sl-grid' });
    var ax = yr[0] <= 0 && yr[1] >= 0 ? 0 : yr[0], ay = xr[0] <= 0 && xr[1] >= 0 ? 0 : xr[0];
    ink.push({ t: 'line', x1: gx, y1: Y(ax), x2: gx + w, y2: Y(ax), cls: 'axis sl-thin' }, { t: 'line', x1: X(ay), y1: gy, x2: X(ay), y2: gy + h, cls: 'axis sl-thin' });
    return { X: X, Y: Y, ink: ink, xr: xr, yr: yr };
  }
  function lineInk(g, m, b, cls) {
    var lo = g.xr[0], hi = g.xr[1];
    if (m) { var a = (g.yr[0] - b) / m, c = (g.yr[1] - b) / m; lo = Math.max(lo, Math.min(a, c)); hi = Math.min(hi, Math.max(a, c)); }
    return { t: 'line', x1: g.X(lo), y1: g.Y(m * lo + b), x2: g.X(hi), y2: g.Y(m * hi + b), cls: cls || 'sl-line' };
  }
  function triInk(g, m, b, x0, run, lab) {
    var y0 = m * x0 + b, x1 = x0 + run, y1 = y0 + m * run, rise = m * run, out = [{ t: 'line', x1: g.X(x0), y1: g.Y(y0), x2: g.X(x1), y2: g.Y(y0), cls: 'sl-run' }, { t: 'line', x1: g.X(x1), y1: g.Y(y0), x2: g.X(x1), y2: g.Y(y1), cls: 'sl-m' }];
    // labels sit outside the triangle and carry a board-coloured halo, so the axis or the line never runs through them
    if (lab !== false) out.push(halo(Tx((g.X(x0) + g.X(x1)) / 2, g.Y(y0) + (rise >= 0 ? 22 : -10), 'run ' + f(run), 'sl-xs sl-run')), halo(Tx(g.X(x1) + 8, (g.Y(y0) + g.Y(y1)) / 2 + 6, 'rise ' + (rise > 0 ? '+' : '') + f(rise), 'sl-xs sl-m', 'start')));
    return out;
  }
  function dot(g, x, y, cls) { return { t: 'circle', cx: g.X(x), cy: g.Y(y), r: 6, cls: cls || 'sl-pt' }; }
  function tableInk(x, y, xs, ys, o) {
    o = o || {}; var cw = o.cw || 48, rh = 34, ink = [];
    ink.push({ t: 'rect', x: x, y: y, width: cw * (xs.length + 1), height: rh * 2, rx: 6, cls: 'axis sl-thin' }, { t: 'line', x1: x, y1: y + rh, x2: x + cw * (xs.length + 1), y2: y + rh, cls: 'axis sl-thin' });
    ink.push(Tx(x + cw / 2, y + 24, o.xn || 'x', 'sl-xs'), Tx(x + cw / 2, y + rh + 24, o.yn || 'y', 'sl-xs'));
    xs.forEach(function (v, i) { ink.push(Tx(x + cw * (i + 1.5), y + 24, f(v), 'sl-s'), Tx(x + cw * (i + 1.5), y + rh + 24, (o.hide || []).indexOf(i) >= 0 ? '?' : f(ys[i]), 'sl-s' + ((o.hide || []).indexOf(i) >= 0 ? ' red small' : ''))); });
    return ink;
  }
  function diffInk(x, y, xs, ys, cw) { cw = cw || 48; var ink = []; for (var i = 1; i < xs.length; i++) { var cx = x + cw * (i + 1); ink.push(Tx(cx, y - 8, '+' + f(xs[i] - xs[i - 1]), 'sl-xs sl-run'), Tx(cx, y + 92, (ys[i] - ys[i - 1] >= 0 ? '+' : '') + f(ys[i] - ys[i - 1]), 'sl-xs sl-m')); } return ink; }

  function boardGraph(q, R) {
    // a different line: slope from one triangle, then a second triangle on the same line (similar)
    var m, run, g0 = 0;
    do { m = q.m != null && Math.abs(q.m) <= 5 && Number.isInteger(q.m) ? pick([1, 2, 3, -1, -2, -3], R) : pick([2, -2, 1 / 2, -1 / 2, 3, -3], R); g0++; } while (m === q.m && g0 < 20);
    run = frac(Math.abs(m)).d; var b = m > 0 ? -2 : 2, g = G(30, 20, 290, 290, [-5, 5], [-5, 5]), x0 = -2 * run > -5 ? -2 : -1;
    if (Math.abs(m * x0 + b) > 5) x0 = 0;
    var x2 = x0 + 2 * run, big = 2 * run; if (x2 + big > 5 || Math.abs(m * (x2 + big) + b) > 5) big = run; if (x2 + big > 5 || Math.abs(m * (x2 + big) + b) > 5) x2 = x0 + run;
    var steps = [];
    steps.push({ say: 'Here is a line. Let’s find its slope.', ink: g.ink.concat([lineInk(g, m, b)]) });
    steps.push({ say: 'Pick two grid points on the line and draw a slope triangle. The run goes across: ' + run + '.', ink: [dot(g, x0, m * x0 + b), dot(g, x0 + run, m * (x0 + run) + b)].concat(triInk(g, m, b, x0, run).slice(0, 1)).concat([triInk(g, m, b, x0, run)[2]]) });
    steps.push({ say: 'The rise goes ' + (m > 0 ? 'up: +' : 'down: −') + f(Math.abs(m * run)) + '.' + (m < 0 ? ' Down means negative.' : ''), ink: [triInk(g, m, b, x0, run)[1], triInk(g, m, b, x0, run)[3]] });
    steps.push({ say: 'Slope = rise ÷ run = ' + f(m * run) + ' ÷ ' + run + ' = ' + f(m) + '.', ink: [Tx(460, 80, 'rise ÷ run', 'sl-s'), Tx(460, 120, f(m * run) + ' ÷ ' + run + ' = ' + f(m), 'sl-mid sl-m')] });
    steps.push({ say: 'Now ' + (big > run ? 'a bigger triangle' : 'a triangle somewhere else') + ' on the same line: rise ' + f(m * big) + ', run ' + big + '. ' + f(m * big) + ' ÷ ' + big + ' = ' + f(m) + ' again. The triangles are similar, so the ratio is the same.', ink: triInk(g, m, b, x2, big).concat([Tx(460, 190, f(m * big) + ' ÷ ' + big + ' = ' + f(m), 'sl-mid sl-m')]) });
    steps.push({ say: 'Any slope triangle on this line gives ' + f(m) + '. The slope is ' + f(m) + '.', ink: [Tx(460, 270, 'm = ' + f(m), 'big good'), { t: 'rect', x: 370, y: 228, width: 180, height: 60, rx: 14, cls: 'ring' }] });
    return { title: 'Slope from a graph', steps: steps };
  }
  function boardPoints(q, R) {
    var p, r; do { p = [ri(0, 3, R), ri(0, 3, R)]; var run = ri(2, 3, R), m = pick([2, 3], R); r = [p[0] + run, p[1] + m * run]; } while (q.p && pt(p) === pt(q.p));
    var rise = r[1] - p[1], rn = r[0] - p[0], m2 = rise / rn, g = G(330, 30, 240, 240, [0, 8], [0, 12]);
    return { title: 'Slope from two points', steps: [
      { say: 'Find the slope of the line through ' + pt(p) + ' and ' + pt(r) + '.', ink: [Tx(150, 50, pt(p) + ' and ' + pt(r), 'sl-mid')] },
      { say: 'Change in y: ' + r[1] + ' − ' + p[1] + ' = ' + rise + '. Start from the same point on top and bottom.', ink: [Tx(150, 110, 'm = (' + r[1] + ' − ' + p[1] + ') ÷ (' + r[0] + ' − ' + p[0] + ')', 'sl-s'), Tx(110, 150, 'rise ' + rise, 'sl-s sl-m')] },
      { say: 'Change in x: ' + r[0] + ' − ' + p[0] + ' = ' + rn + '. So the slope is ' + rise + ' ÷ ' + rn + ' = ' + f(m2) + '.', ink: [Tx(220, 150, 'run ' + rn, 'sl-s sl-run'), Tx(150, 195, 'm = ' + rise + ' ÷ ' + rn + ' = ' + f(m2), 'sl-mid good')] },
      { say: 'On a grid: up ' + rise + ' for every ' + rn + ' across.', ink: g.ink.concat([lineInk(g, m2, p[1] - m2 * p[0]), dot(g, p[0], p[1]), dot(g, r[0], r[1])]).concat(triInk(g, m2, p[1] - m2 * p[0], p[0], rn)) },
      { say: 'Find the mistake: Sam wrote ' + rn + ' ÷ ' + rise + ' = ' + f(rn / rise) + '. A slope of ' + f(rn / rise) + ' would rise only 1 for every ' + f(rise / rn) + ' across: the dashed line. It misses ' + pt(r) + '. Run over rise is upside down.', ink: [lineInk(g, rn / rise, p[1] - rn / rise * p[0], 'sl-dash'), Tx(150, 250, '✗ ' + rn + ' ÷ ' + rise + ' = ' + f(rn / rise), 'sl-s red small'), Tx(150, 290, 'rise ÷ run, not run ÷ rise', 'sl-xs')] }] };
  }
  function boardRate(q, R) {
    var c = pick(RATES, R), d = pick([2, 3, 4], R), r = ri(3, 12, R), xs = [0, d, 2 * d], ys = xs.map(function (x) { return x * r; }), g = G(360, 30, 210, 210, [0, 2 * d], [0, 2 * d * r]);
    return { title: 'Unit rate is slope', steps: [
      { say: c.story + ' The table shows ' + ys[1] + ' ' + c.yw + ' every ' + d + ' ' + c.xw + 's.', ink: tableInk(30, 60, xs, ys, { xn: c.x, yn: c.y, cw: 60 }) },
      { say: 'Each step: x goes up ' + d + ' and y goes up ' + ys[1] + '.', ink: diffInk(30, 60, xs, ys, 60) },
      { say: 'For 1 ' + c.xw + ', divide both by ' + d + ': ' + ys[1] + ' ÷ ' + d + ' = ' + r + ' ' + c.yw + ' per ' + c.xw + '.', ink: [Tx(130, 220, ys[1] + ' ÷ ' + d + ' = ' + r, 'sl-mid sl-m'), Tx(130, 260, c.yw + ' per ' + c.xw, 'sl-xs')] },
      { say: 'On the graph, that rate is the slope: the line rises ' + r + ' for every 1 across.', ink: g.ink.concat([lineInk(g, r, 0), dot(g, d, d * r), dot(g, 2 * d, 2 * d * r)]).concat(triInk(g, r, 0, d, 1, false)).concat([Tx(470, 290, 'slope = ' + r, 'sl-s sl-m')]) }] };
  }
  function boardCompare(q, R) {
    var ra = ri(3, 8, R), rb = ra + pick([-2, -1, 1, 2], R), d = 2, xs = [0, d, 2 * d];
    return { title: 'Compare the rates', steps: [
      { say: 'Pump A is a table. Pump B is y = ' + rb + 'x. Which fills faster?', ink: tableInk(30, 60, xs, xs.map(function (x) { return x * ra; }), { xn: 'min', yn: 'L', cw: 56 }).concat([Tx(450, 100, 'B: y = ' + rb + 'x', 'sl-mid')]) },
      { say: 'Pump A: ' + d * ra + ' litres every ' + d + ' minutes, so ' + d * ra + ' ÷ ' + d + ' = ' + ra + ' litres per minute.', ink: diffInk(30, 60, xs, xs.map(function (x) { return x * ra; }), 56).concat([Tx(140, 230, 'A: ' + ra + ' L per min', 'sl-s sl-m')]) },
      { say: 'Pump B: the slope of y = ' + rb + 'x is ' + rb + ' litres per minute.', ink: [Tx(450, 230, 'B: ' + rb + ' L per min', 'sl-s sl-m')] },
      { say: 'Compare the rates for 1 minute: ' + Math.max(ra, rb) + ' is more, so pump ' + (ra > rb ? 'A' : 'B') + ' fills faster. Compare per 1, not per row.', ink: [Tx(300, 300, (ra > rb ? 'A' : 'B') + ' is faster', 'big good')] }] };
  }
  function boardTable(q, R) {
    var m = pick([2, 3, 4, -2, -3], R), b = ri(1, 7, R); if (m === q.m && b === q.b) b++;
    var s = 2, xs = [s, s + 1, s + 2], ys = xs.map(function (x) { return m * x + b; }), xs0 = [0, 1].concat(xs), ys0 = xs0.map(function (x) { return m * x + b; });
    return { title: 'Slope and start from a table', steps: [
      { say: 'This table is linear. Find m and b.', ink: tableInk(150, 50, xs, ys, { cw: 60 }) },
      { say: 'For each +1 in x, y changes by ' + f(m) + '. So m = ' + f(m) + '.', ink: diffInk(150, 50, xs, ys, 60).concat([Tx(300, 190, 'm = ' + f(m), 'sl-mid sl-m')]) },
      { say: 'b is y when x = 0, but the table starts at x = ' + s + '. Work back one step at a time: each step back in x undoes the change of ' + f(m) + '.', ink: tableInk(90, 210, xs0, ys0, { cw: 60, hide: [0, 1] }) },
      { say: f(ys[0]) + ' → ' + f(ys0[1]) + ' → ' + f(b) + '. So b = ' + f(b) + ', not ' + f(ys[0]) + ', and y = ' + eq(m, b).slice(4) + '.', ink: [Tx(180, 300, 'b = ' + f(b), 'sl-mid sl-b'), Tx(420, 300, eq(m, b), 'sl-mid good')] }] };
  }
  // the 2 × 2: context, table, graph, equation with the colour code; one m-b mistake to critique
  function boardEq(q, R) {
    var c = pick(LINES.filter(function (x) { return !x.down && x.ms[0] < 10; }), R), m = pick(c.ms, R), b = pick(c.bs, R); if (q.m === m && q.b === b) b = c.bs[(c.bs.indexOf(b) + 1) % c.bs.length];
    var xs = [0, 1, 2, 3], ys = xs.map(function (x) { return m * x + b; }), top = Math.ceil((b + 4 * m) / 5) * 5, g = G(40, 186, 220, 140, [0, 4], [0, top]);
    return { title: 'Context, table, graph, equation', steps: [
      { say: c.t(m, b), ink: [Tx(150, 40, c.t(m, b).split(' and ')[0] + ' and', 'sl-xs'), Tx(150, 64, c.t(m, b).split(' and ')[1] || '', 'sl-xs'), { t: 'line', x1: 300, y1: 14, x2: 300, y2: 330, cls: 'sl-grid' }, { t: 'line', x1: 10, y1: 172, x2: 590, y2: 172, cls: 'sl-grid' }] },
      { say: 'Table: start at ' + b + ' when ' + c.x + ' = 0, then +' + m + ' for each ' + c.xu + '.', ink: tableInk(316, 40, xs, ys, { xn: c.x, yn: c.y, cw: 52 }).concat(diffInk(316, 40, xs, ys, 52)) },
      { say: 'Graph: the line starts at (0, ' + b + ') and rises ' + m + ' for every 1 across.', ink: g.ink.concat([lineInk(g, m, b), { t: 'circle', cx: g.X(0), cy: g.Y(b), r: 7, cls: 'sl-b' }]).concat(triInk(g, m, b, 1, 1, false)) },
      { say: 'Equation: m is the rate, ' + m + '; b is the start, ' + b + '. ' + eq(m, b, c.y, c.x) + '.', ink: [Tx(445, 250, eq(m, b, c.y, c.x), 'sl-mid'), Tx(410, 290, 'm = ' + m, 'sl-xs sl-m'), Tx(500, 290, 'b = ' + b, 'sl-xs sl-b')] },
      { say: 'Find the mistake: Amir wrote ' + eq(b, m, c.y, c.x) + '. That says +' + b + ' every ' + c.xu + ', starting at ' + m + '. He swapped m and b.', ink: [Tx(445, 322, '✗ ' + eq(b, m, c.y, c.x), 'sl-xs red small')] }] };
  }
  function boardInterp(q, R) {
    var c = pick(LINES, R), m = pick(c.ms, R), b = pick(c.bs, R), mm = c.down ? -m : m;
    return { title: 'What m and b mean', steps: [
      { say: c.t(m, b), ink: [Tx(300, 50, eq(mm, b, c.y, c.x), 'big')] },
      { say: 'b = ' + b + ' is the value when ' + c.x + ' = 0: the start. ' + b + ' ' + c.yu + '.', ink: [Tx(430, 120, 'b: start = ' + b + ' ' + c.yu, 'sl-s sl-b')] },
      { say: 'm = ' + f(mm) + ' is the change for each +1 ' + c.xu + ': ' + (mm > 0 ? 'up ' : 'down ') + m + ' ' + c.yu + ' per ' + c.xu + '.', ink: [Tx(220, 170, 'm: ' + f(mm) + ' ' + c.yu + ' per ' + c.xu, 'sl-s sl-m')] },
      { say: 'The units of m are always y-units per x-unit: ' + c.yu + ' per ' + c.xu + '.', ink: [Tx(300, 260, c.yu + ' per ' + c.xu, 'big good')] }] };
  }
  function boardLinear(q, R) {
    var m = ri(2, 4, R), b = ri(1, 5, R), xs = [0, 1, 2, 3], lin = xs.map(function (x) { return m * x + b; }), sq = xs.map(function (x) { return x * x + b; });
    return { title: 'Linear or not?', steps: [
      { say: 'Two tables. Which is linear?', ink: tableInk(40, 40, xs, lin, { cw: 52 }).concat(tableInk(340, 40, xs, sq, { cw: 52 })) },
      { say: 'Find the change in y for each +1 in x.', ink: diffInk(40, 40, xs, lin, 52).concat(diffInk(340, 40, xs, sq, 52)) },
      { say: 'The first changes by +' + m + ' every time: linear. The second changes by +1, +3, +5: not linear, its graph curves.', ink: [Tx(170, 220, '✓ linear', 'big good'), Tx(470, 220, '✗ not linear', 'big red')] },
      { say: 'Linear means the same change in y for every equal step in x.', ink: [Tx(300, 300, 'same change each step', 'sl-s')] }] };
  }
  var BOARDS = { rate: boardRate, compare: boardCompare, graph: boardGraph, points: boardPoints, table: boardTable, eq: boardEq, interpret: boardInterp, linear: boardLinear };
  function board(q, R) { return (BOARDS[q.board] || boardGraph)(q, R); }

  // audit: the answer re-derived from what the question stores
  function audit(q) {
    if (q.input === 'choice') { if (!(q.ans >= 0 && q.ans < q.choices.length)) return 'answer index'; for (var i = 0; i < q.choices.length; i++) if (i !== q.ans && !tip(q.detect(i))) return 'no tip'; if (q.choices.length < 3) return 'fewer than 3 choices'; }
    if (q.kind === 'points' && q.p && q.input !== 'choice' && q.ans !== (q.r[1] - q.p[1]) / (q.r[0] - q.p[0])) return 'points slope';
    if (q.kind === 'table' && q.input !== 'choice' && q.ans !== (q.askB ? q.b : q.m)) return 'table answer';
    if (q.kind === 'graph' && q.input !== 'choice' && q.ans !== q.m) return 'graph slope';
    if (q.kind === 'eqgraph' && q.choices[q.ans] !== eq(q.m, q.b)) return 'equation';
    if (q.kind === 'compare') { var c = q.cmp, aw = c.big ? q.ra > q.rb : q.ra < q.rb; if (q.choices[q.ans] !== (aw ? c.a : c.b)) return 'compare winner'; }
    if (q.level < 1 || q.level > 5) return 'level';
    return '';
  }
  function boardAudit(B) { return B.steps.some(function (s) { return /NaN|undefined|Infinity/.test(s.say + JSON.stringify(s.ink)); }) ? 'NaN or undefined on the board' : ''; }

  var GENS = { rate: genRate, compare: genCompare, graph: genGraph, points: genPoints, table: genTable, eqgraph: genEqGraph, eqcontext: genEqContext, interpret: genInterpret, linear: genLinear };
  // autoFrac: g23/practice.js draws fractions stacked in what the student reads, the whiteboard included: 2/3, ⅔x and the
  // ratios written rise ÷ run, 6 ÷ 3 or (8 − 2) ÷ (4 − 1) (div); q.choices and q.say stay plain text
  Object.keys(GENS).forEach(function (k) { var g = GENS[k]; GENS[k] = function (score, R, recent) { var q = g(score, R, recent); if (q) q.autoFrac = { div: true }; return q; }; });
  window.G23Slope = { f: f, eq: eq, pt: pt, ri: ri, pick: pick, level: level, GENS: GENS, board: board, audit: audit, boardAudit: boardAudit, tip: tip, TIPS: TIPS };
})();
