/* Module: The coordinate plane (g5-coord, Grade 5, 5.G.1-2, with 5.OA.3 patterns as points). First quadrant only.
   Follows the Grade 5 coordinate plane section of curriculum/k10/MANIPULATIVES-RESEARCH.md.
   Representations, in the research's order: one number line recalled, then a second one turned upright through the
   same 0 (the challenge and explore screens); a walk from the origin, along the corridor then up the stairs; the
   first-quadrant grid (g23/cgrid.js in its point mode: the point snaps to grid-line crossings, moves with arrows or a
   tap, and the walk and the ordered pair are written live); maps and graphs (the AISR campus, Riyadh Metro, the souq);
   axes that count by 2s and 5s; two number patterns lined up into ordered pairs and plotted (5.OA.3).
   The detective reads wrong answers against the research tags: swap-xy (goes up first: (3, 5) read as (5, 3)),
   in-boxes (puts points in the squares, not on the lines), start-at-1 (counts the origin line as 1: one too many),
   scale-ignored (counts squares when each square is 2 or 5), end-as-distance (the end point's coordinate given as the
   distance), recursive-only (describes two patterns only by their own rules, not across the pairs) and pair-shift
   (lines up the wrong terms).
   "More than one way" has its own group (twoways): a distance by counting hops and by subtracting; a pattern pair from
   the rule across and from the graph.
   Contexts: an AISR campus map, Riyadh Metro, a souq in Riyadh, a date farm, a desert walk; a museum in Cairo, a
   Tokyo street grid and a cyclist in the Netherlands for transfer. Wording is our own.
   Every answer is computed from its numbers and re-derived by g23/tools/validate.js (data.calc / data.value). */
(function () {
  var S = G23.S;
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function words(n) { if (n < 20) return NUM[n]; if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? '-' + NUM[n % 10] : ''); return String(n); }
  // the spoken form: pairs read as "three, five", signs read out, numbers in words
  function sp(c) {
    return c.replace(/\((\d+), (\d+)\)/g, '$1, $2').replace(/x-axis/g, 'x axis').replace(/y-axis/g, 'y axis').replace(/=\s*\?/g, ' equals what?')
      .replace(/×/g, ' times ').replace(/−/g, ' minus ').replace(/\+/g, ' plus ').replace(/=/g, ' equals ').replace(/→/g, ', then ')
      .replace(/\d+/g, function (m) { return words(+m); }).replace(/ {2,}/g, ' ').replace(/ ([.,?!])/g, '$1').trim()
      .replace(/(^|[.!?] +(?:~+ +)?)([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); });
  }
  function Q(c, s) { var t = s || sp(c); return t === c ? S(c) : S(c, t); }
  function pt(p) { return '(' + p[0] + ', ' + p[1] + ')'; }
  function cyc(list, k) { var n = list.length, out = []; for (var i = 0; i < n; i++) out.push(list[(i - k + n * 3) % n]); return { choices: out, ans: k % n, orig: function (j) { return (j - k + n * 3) % n; } }; }
  // choices with one tag per wrong option: list[0] is right, [text, tag]
  function opts(list, k) { var c = cyc(list.map(function (x) { return x[0]; }), k); return { choices: c.choices, ans: c.ans, detect: function (i) { var j = c.orig(i); return j === 0 ? [] : [list[j][1] || 'slip']; } }; }
  var D2 = { places: ['t', 'o'] };
  // still grids (cgrid draws them in the browser; the validator never builds figures)
  function grid(cfg) { return { tool: 'cgrid', cfg: Object.assign({ still: true, x: [0, 10], y: [0, 10] }, cfg) }; }
  function words2(t) { return { html: '<div class="cg cg-still"><div class="cg-strip" style="font-size:24px;padding:10px 14px">' + t + '</div></div>' }; }
  function tbl(an, bn, as, bs, o) {
    o = o || {}; var h = '<table class="cg-table"><tbody><tr><th>' + an + '</th>' + as.map(function (v) { return '<td>' + v + '</td>'; }).join('') + '</tr><tr><th>' + bn + '</th>' + bs.map(function (v, i) { return (o.hide || []).indexOf(i) >= 0 ? '<td class="cg-q">?</td>' : '<td>' + v + '</td>'; }).join('') + '</tr>';
    if (o.pairs) h += '<tr><th>pair</th>' + as.map(function (v, i) { return '<td style="font-size:14px">' + ((o.hide || []).indexOf(i) >= 0 ? '?' : pt([v, bs[i]])) + '</td>'; }).join('') + '</tr>';
    return '<div class="cg cg-still" style="padding:10px 8px">' + h + '</tbody></table>' + (o.cap ? '<div class="cg-strip">' + o.cap + '</div>' : '') + '</div>';
  }
  function seq(start, add, n) { var out = []; for (var i = 0; i < n; i++) out.push(start + add * i); return out; }

  /* ---------- detectors ---------- */
  // a coordinate dialled from a point p; ask 'x' or 'y'; s: the units per square on that axis
  function detRead(p, ask, s) {
    var val = ask === 'x' ? p[0] : p[1], other = ask === 'x' ? p[1] : p[0]; s = s || 1;
    return function (v) { if (v === other && other !== val) return ['swap-xy']; if (s !== 1 && v * s === val) return ['scale-ignored']; if (v === val + s) return ['start-at-1']; return ['slip']; };
  }
  // the point plotted with the tool, against the target (x, y); sx, sy the units per square
  function detPlot(x, y, sx, sy) {
    sx = sx || 1; sy = sy || 1;
    return function (st) {
      if (!st || st.x == null) return ['slip'];
      if (st.x === y && st.y === x && x !== y) return ['swap-xy'];
      if ((sx !== 1 && st.x === x * sx) || (sy !== 1 && st.y === y * sy)) return ['scale-ignored'];
      if ((st.x === x - sx && st.y === y) || (st.y === y - sy && st.x === x) || (st.x === x - sx && st.y === y - sy)) return ['start-at-1'];
      return ['slip'];
    };
  }
  // a distance between a and b on one grid line
  function detDist(a, b) { var hz = a[1] === b[1], d = Math.abs(hz ? b[0] - a[0] : b[1] - a[1]), end = Math.max(hz ? a[0] : a[1], hz ? b[0] : b[1]), lo = Math.min(hz ? a[0] : a[1], hz ? b[0] : b[1]); return function (v) { if (v === end && lo) return ['end-as-distance']; if (v === d + 1) return ['start-at-1']; if (v === end + lo) return ['end-as-distance']; return ['slip']; }; }
  // the B term matching an A term: rule across is ×k, both start at 0 (A adds a, B adds a·k)
  function detPattern(a, k, n) { var ans = a * k * n; return function (v) { if (v === a * n + (a * k - a)) return ['recursive-only']; if (v === a * k * (n + 1) || v === a * k * (n - 1)) return ['pair-shift']; if (v === ans + a * k || v === ans - a * k) return ['pair-shift']; return ['slip']; }; }

  /* ---------- on my own: axes, origin and ordered pairs ---------- */
  function axesChoose(say, list, k, fig) { var o = opts(list, k); return { group: 'axes', dim: 'concept', claim: 'axes', kind: 'choose', fig: fig, say: Q(say), choices: o.choices, ans: o.ans, detect: o.detect }; }
  // labelled points: the right one and wrong ones [[x, y], tag], named P, Q, R in turn (rotated by k)
  function labelled(right, wrongs, k) {
    var all = [[right, null]].concat(wrongs), n = all.length, kinds = [], names = ['P', 'Q', 'R', 'S'].slice(0, n);
    for (var i = 0; i < n; i++) kinds.push((i + k) % n);
    return { names: names, ans: kinds.indexOf(0), points: kinds.map(function (j, i) { return [all[j][0][0], all[j][0][1], names[i], all[j][1] === 'in-boxes' ? '#1D4E80' : null]; }).map(function (q) { if (!q[3]) q.pop(); return q; }),
      detect: function (i) { var t = all[kinds[i]][1]; return t ? [t] : []; } };
  }
  function boxChoose(p, k) { // which dot is at (x, y)? one on the crossing, one in a box, one swapped
    var L = labelled(p, [[[p[0] + 0.5, p[1] + 0.5], 'in-boxes'], [[p[1], p[0]], 'swap-xy']], k);
    return { group: 'axes', dim: 'concept', claim: 'axes', kind: 'choose', fig: grid({ x: [0, 8], y: [0, 8], points: L.points, alt: 'Three dots on a grid, labelled P, Q and R' }), say: Q('Which dot is at ' + pt(p) + '?'), choices: L.names, ans: L.ans, detect: L.detect };
  }
  function axesSupport() {
    return { group: 'axes', dim: 'concept', claim: 'axes', support: true, kind: 'choose', fig: grid({ x: [0, 8], y: [0, 8], walks: [[4, 2]], points: [[4, 2, '(4, 2)']] }),
      say: Q('The walk to (4, 2) goes along 4, ~ then up 2. ~~ Which number in (4, 2) tells you how far along?'), choices: ['4, the first number', '2, the second number'], ans: 0, detect: function (i) { return i === 0 ? [] : ['swap-xy']; } };
  }
  function microAxes() {
    return { group: 'axes', dim: 'concept', support: true, micro: true, microFor: ['swap-xy', 'in-boxes'], screens: [
      { kind: 'talk', fig: grid({ x: [0, 8], y: [0, 8], walks: [[3, 5]], points: [[3, 5, '(3, 5)'], [5, 3, '(5, 3)', '#7A3FB0']] }), say: Q('Start at the origin, (0, 0). ~ The first number tells you how far along the x-axis: ~ along the corridor. ~ The second tells you how far up: ~ up the stairs. ~ (3, 5) and (5, 3) are different places. ~ And a point always sits where two grid lines cross, ~ never in the middle of a square.') },
      { kind: 'choose', fig: grid({ x: [0, 8], y: [0, 8], points: [[2, 6, 'A'], [6, 2, 'B'], [2.5, 6.5, 'C', '#B03A2E']] }), say: Q('Which dot is at (2, 6)?'), choices: ['A', 'B', 'C'], ans: 0, hint: Q('Along 2 first, ~ then up 6, ~ to a crossing.'), right: Q('A. ~ Along 2, ~ up 6, ~ on a crossing.') }
    ] };
  }

  /* ---------- on my own: read a point ---------- */
  function readDial(p, ask, o) {
    o = o || {}; var it = { group: 'read', dim: 'procedure', claim: 'read', kind: 'dial', ans: ask === 'x' ? p[0] : p[1], data: { value: ask === 'x' ? p[0] : p[1] }, dial: D2,
      fig: grid({ x: [0, 10], y: [0, 10], points: [[p[0], p[1], o.name || 'P']], alt: 'A point on a grid' }),
      say: Q('What is the ' + ask + '-coordinate of point ' + (o.name || 'P') + '? ~ ' + (ask === 'x' ? 'How far along?' : 'How far up?')), detect: detRead(p, ask) };
    if (o.support) { it.support = true; it.fig = grid({ x: [0, 10], y: [0, 10], walks: [[p[0], p[1], null, false]], points: [[p[0], p[1], o.name || 'P']] }); it.say = Q('Follow the walk from the origin: ~ along, ~ then up. ~ Count the hops. ~~ What is the ' + ask + '-coordinate of point ' + (o.name || 'P') + '?'); }
    else { it.peek = grid({ x: [0, 10], y: [0, 10], walks: [[p[0], p[1], null, false]], points: [[p[0], p[1], o.name || 'P']] }); it.peekLabel = 'Show me the walk'; }
    return it;
  }
  function readChoose(p, k) {
    var o = opts([[pt(p), null], [pt([p[1], p[0]]), 'swap-xy'], [pt([p[0] + 1, p[1] + 1]), 'start-at-1']], k);
    return { group: 'read', dim: 'procedure', claim: 'read', kind: 'choose', fig: grid({ x: [0, 10], y: [0, 10], points: [[p[0], p[1], 'M']] }), peek: grid({ x: [0, 10], y: [0, 10], walks: [[p[0], p[1], null, false]], points: [[p[0], p[1], 'M']] }), peekLabel: 'Show me the walk',
      say: Q('What are the coordinates of point M?'), choices: o.choices, ans: o.ans, detect: o.detect };
  }
  function microRead() {
    return { group: 'read', dim: 'procedure', support: true, micro: true, microFor: ['swap-xy', 'start-at-1'], screens: [
      { kind: 'talk', fig: grid({ x: [0, 8], y: [0, 8], walks: [[4, 3]], points: [[4, 3, '(4, 3)']] }), say: Q('To read a point, ~ walk to it from the origin. ~ Count the hops, ~ not the lines: ~ the origin is 0, ~ the first line after it is 1. ~ Along 4, ~ up 3: ~ (4, 3). ~ The along number comes first.') },
      { kind: 'dial', fig: grid({ x: [0, 8], y: [0, 8], walks: [[6, 2, null, false]], points: [[6, 2, 'K']] }), ans: 6, data: { value: 6 }, dial: D2, say: Q('Count the hops along. ~ What is the x-coordinate of K?'), done: Q('6. ~ K is at (6, 2).') }
    ] };
  }

  /* ---------- on my own: plot a point (the tool) ---------- */
  function plotTool(p, o) {
    o = o || {}; var cfg = Object.assign({ mode: 'point', x: [0, 10], y: [0, 10], readout: 'toggle' }, o.cfg || {});
    var it = { group: 'plot', dim: 'procedure', claim: 'plot', kind: 'tool', tool: 'cgrid', cfg: cfg, check: function (st) { return st.x === p[0] && st.y === p[1]; }, example: { pts: [p] }, data: { value: p[0] }, detect: detPlot(p[0], p[1], cfg.sx, cfg.sy),
      diag: function (st) { return st.x == null ? Q('Use the arrows, ~ or tap a crossing.') : st.x === p[1] && st.y === p[0] ? Q('Along first, ~ then up.') : Q('Count the hops from the origin again.'); },
      say: Q(o.say || 'Plot the point ' + pt(p) + '. ~ Then check.'), done: Q('Along ' + p[0] + ', ~ up ' + p[1] + ': ~ ' + pt(p) + '.') };
    if (o.support) { it.support = true; it.cfg = Object.assign({}, cfg, { readout: 'live' }); it.say = Q('Plot ' + pt(p) + '. ~ The pair is written as you move: ~ along ' + p[0] + ' first, ~ then up ' + p[1] + '.'); }
    return it;
  }
  function plotChoose(p, k) { // which marked point is at p? swapped and off-by-one points as distractors
    var L = labelled(p, [[[p[1], p[0]], 'swap-xy'], [[p[0] + 1, p[1] + 1], 'start-at-1']], k);
    return { group: 'plot', dim: 'concept', claim: 'plot', kind: 'choose', fig: grid({ x: [0, 10], y: [0, 10], points: L.points, alt: 'Three labelled points on a grid' }), say: Q('Which point is at ' + pt(p) + '?'), choices: L.names, ans: L.ans, detect: L.detect };
  }
  function microPlot() {
    return { group: 'plot', dim: 'procedure', support: true, micro: true, microFor: ['swap-xy', 'start-at-1', 'in-boxes'], screens: [
      { kind: 'talk', fig: grid({ x: [0, 8], y: [0, 8], walks: [[2, 5]], points: [[2, 5, '(2, 5)']] }), say: Q('To plot (2, 5): ~ start at the origin. ~ Along the corridor 2: ~ 1, 2. ~ Then up the stairs 5: ~ 1, 2, 3, 4, 5. ~ Put the point where the lines cross.') },
      { kind: 'tool', tool: 'cgrid', cfg: { mode: 'point', x: [0, 8], y: [0, 8] }, check: function (st) { return st.x === 5 && st.y === 1; }, example: { pts: [[5, 1]] }, diag: function (st) { return st.x === 1 && st.y === 5 ? Q('Along first: ~ 5. ~ Then up 1.') : Q('Count the hops from the origin.'); },
        say: Q('Plot (5, 1).'), done: Q('Along 5, ~ up 1.') }
    ] };
  }

  /* ---------- on my own: scales of 2 and 5 ---------- */
  function scaleDial(p, ask, sx, sy, o) {
    o = o || {}; var xr = [0, 10 * sx], yr = [0, 10 * sy], s = ask === 'x' ? sx : sy;
    var it = { group: 'scale', dim: 'procedure', claim: 'scale', kind: 'dial', ans: ask === 'x' ? p[0] : p[1], data: { value: ask === 'x' ? p[0] : p[1] }, dial: D2,
      fig: grid({ x: xr, y: yr, sx: sx, sy: sy, xLabel: o.xl, yLabel: o.yl, points: [[p[0], p[1], o.name || 'P']] }),
      say: Q(o.say || 'Read the numbers on the axes. ~ What is the ' + ask + '-coordinate of point P?'), detect: detRead(p, ask, s) };
    if (o.support) { it.support = true; it.fig = grid({ x: xr, y: yr, sx: sx, sy: sy, walks: [[p[0], p[1]]], points: [[p[0], p[1], 'P']] }); it.say = Q('Each square on this axis is ' + s + '. ~ Count in ' + s + 's along the walk. ~~ What is the ' + ask + '-coordinate of P?'); }
    else { it.peek = grid({ x: xr, y: yr, sx: sx, sy: sy, walks: [[p[0], p[1], null, false]], points: [[p[0], p[1], 'P']] }); it.peekLabel = 'Show me the walk'; }
    return it;
  }
  function scaleTool(p, sx, sy) {
    var it = plotTool(p, { cfg: { x: [0, 10 * sx], y: [0, 10 * sy], sx: sx, sy: sy }, say: 'Each square is worth ' + (sx !== 1 ? sx : sy) + ' on ' + (sx !== 1 && sy !== 1 ? 'both axes' : sx !== 1 ? 'the x-axis' : 'the y-axis') + '. ~ Plot ' + pt(p) + '.' });
    it.group = 'scale'; it.claim = 'scale'; return it;
  }
  function microScale() {
    return { group: 'scale', dim: 'procedure', support: true, micro: true, microFor: ['scale-ignored'], screens: [
      { kind: 'talk', fig: grid({ x: [0, 20], y: [0, 10], sx: 2, walks: [[8, 3]], points: [[8, 3, '(8, 3)']] }), say: Q('Read the numbers on the axis, ~ not the squares. ~ Here each square along is worth 2: ~ 2, 4, 6, 8. ~ The point is 4 squares along, ~ but its x-coordinate is 8.') },
      { kind: 'dial', fig: grid({ x: [0, 10], y: [0, 50], sy: 5, points: [[3, 20, 'T']] }), ans: 20, data: { value: 20 }, dial: D2, say: Q('Each square up is worth 5. ~ What is the y-coordinate of T?'), done: Q('20: ~ 5, 10, 15, 20. ~ 4 squares, ~ but 20.') }
    ] };
  }

  /* ---------- on my own: distance along a grid line ---------- */
  function distDial(a, b, o) {
    o = o || {}; var hz = a[1] === b[1], d = Math.abs(hz ? b[0] - a[0] : b[1] - a[1]), hi = hz ? Math.max(a[0], b[0]) : Math.max(a[1], b[1]), lo = hz ? Math.min(a[0], b[0]) : Math.min(a[1], b[1]);
    var it = { group: 'distance', dim: 'procedure', claim: 'distance', kind: 'dial', ans: d, data: { calc: [hi, '-', lo] }, dial: D2,
      fig: grid({ x: [0, 10], y: [0, 10], points: [[a[0], a[1], 'A ' + pt(a)], [b[0], b[1], 'B ' + pt(b)]] }),
      say: Q(o.say || 'How many units is it from A to B?'), detect: detDist(a, b) };
    if (o.support) { it.support = true; it.fig = grid({ x: [0, 10], y: [0, 10], segs: [{ a: a, b: b }], points: [[a[0], a[1], 'A ' + pt(a)], [b[0], b[1], 'B ' + pt(b)]] }); it.say = Q('Count the hops from A to B, ~ not the lines. ~~ How many units?'); }
    else { it.peek = grid({ x: [0, 10], y: [0, 10], segs: [{ a: a, b: b }], points: [[a[0], a[1], 'A'], [b[0], b[1], 'B']] }); it.peekLabel = 'Show me the hops'; }
    return it;
  }
  function distChoose(a, b, k) {
    var hz = a[1] === b[1], hi = hz ? Math.max(a[0], b[0]) : Math.max(a[1], b[1]), lo = hz ? Math.min(a[0], b[0]) : Math.min(a[1], b[1]);
    var o = opts([[hi + ' − ' + lo + ' = ' + (hi - lo), null], [hi + ' + ' + lo + ' = ' + (hi + lo), 'end-as-distance'], [(hz ? a[1] : a[0]) + ' − ' + (hz ? b[1] : b[0]) + ' = 0', 'swap-xy']], k);
    return { group: 'distance', dim: 'concept', claim: 'distance', kind: 'choose', fig: words2(pt(a) + ' and ' + pt(b)), say: Q('Which calculation gives the distance from ' + pt(a) + ' to ' + pt(b) + '?'), choices: o.choices, ans: o.ans, detect: o.detect };
  }
  function microDist() {
    return { group: 'distance', dim: 'procedure', support: true, micro: true, microFor: ['end-as-distance', 'start-at-1'], screens: [
      { kind: 'talk', fig: grid({ x: [0, 10], y: [0, 10], segs: [{ a: [2, 4], b: [7, 4], label: '5 hops' }], points: [[2, 4, 'A (2, 4)'], [7, 4, 'B (7, 4)']] }), say: Q('A and B are on the same row. ~ Count the hops between them: ~ 5. ~ Count the spaces, ~ not the lines, ~ or you get 6. ~ And start at A, ~ not at 0, ~ or you get 7. ~ Or subtract: ~ 7 − 2 = 5.') },
      { kind: 'dial', fig: grid({ x: [0, 10], y: [0, 10], points: [[3, 1, 'C (3, 1)'], [3, 8, 'D (3, 8)']] }), ans: 7, data: { calc: [8, '-', 1] }, dial: D2, say: Q('C and D are on the same column. ~ How many units apart are they?'), done: Q('8 − 1 = 7 units.') }
    ] };
  }

  /* ---------- on my own: maps and graphs ---------- */
  var CAMPUS = [[2, 7, '📚 Library'], [7, 2, '🏊 Pool'], [6, 7, '🏀 Gym'], [3, 2, '🍽️ Café']];
  var METRO = [[1, 2, 'Ⓜ️ Olaya'], [6, 2, 'Ⓜ️ KAFD'], [6, 8, 'Ⓜ️ Qasr'], [2, 6, 'Ⓜ️ Malaz']];
  var SOUQ = [[2, 3, '🌴 Dates'], [3, 2, '🧵 Cloth'], [5, 6, '🌶️ Spices'], [8, 6, '🫖 Tea']];
  function mapFig(places, o) { o = o || {}; return grid(Object.assign({ x: [0, 10], y: [0, 10], points: places, xLabel: o.xl || 'blocks east', yLabel: o.yl || 'blocks north', alt: 'A map on a grid with places marked' }, o.extra || {})); }
  function mapWhich(places, k, say) { // which place is at a pair? the swapped pair is another place
    var t = places[k], sw = places.filter(function (p) { return p[0] === t[1] && p[1] === t[0]; })[0], rest = places.filter(function (p) { return p !== t && p !== sw; });
    var list = [[t[2], null]].concat(sw ? [[sw[2], 'swap-xy']] : []).concat(rest.slice(0, sw ? 1 : 2).map(function (p) { return [p[2], 'slip']; })), o = opts(list, k);
    return { group: 'map', dim: 'concept', claim: 'map', kind: 'choose', fig: mapFig(places), say: Q(say || 'Which place is at ' + pt(t) + '?'), choices: o.choices, ans: o.ans, detect: o.detect };
  }
  function mapDist(places, i, j, say) {
    var a = places[i], b = places[j], it = distDial([a[0], a[1]], [b[0], b[1]], { say: say });
    it.group = 'map'; it.claim = 'map'; it.dim = 'concept'; it.fig = mapFig(places); delete it.peek;
    it.peek = mapFig(places, { extra: { segs: [{ a: [a[0], a[1]], b: [b[0], b[1]] }] } }); it.peekLabel = 'Show me the hops';
    return it;
  }
  function mapGraph() { // a real-world graph: a camel trek across the desert, km against hours, y by 5s
    return { group: 'map', dim: 'concept', claim: 'map', kind: 'dial', ans: 30, data: { value: 30 }, dial: D2,
      fig: grid({ x: [0, 8], y: [0, 50], sy: 5, xLabel: 'time (hours)', yLabel: 'distance (km)', points: [[1, 10], [2, 20], [3, 30, '(3, ?)'], [4, 40]] }),
      say: Q('A camel trek in the desert. ~ The graph shows how far it has gone. ~~ How many km after 3 hours?'), detect: detRead([3, 30], 'y', 5) };
  }
  function mapSupport() {
    return { group: 'map', dim: 'concept', claim: 'map', support: true, kind: 'choose', fig: mapFig(CAMPUS, { extra: { walks: [[6, 7]] } }),
      say: Q('The AISR campus map. ~ The walk goes 6 blocks east, ~ then 7 blocks north. ~~ Which place is at (6, 7)?'), choices: ['🏀 Gym', '📚 Library', '🏊 Pool'], ans: 0, detect: function (i) { return i === 0 ? [] : ['swap-xy']; } };
  }
  function microMap() {
    return { group: 'map', dim: 'concept', support: true, micro: true, microFor: ['swap-xy', 'end-as-distance'], screens: [
      { kind: 'talk', fig: mapFig(METRO, { extra: { walks: [[6, 2]] } }), say: Q('On a map, ~ the first number is how far east: ~ along. ~ The second is how far north: ~ up. ~ KAFD station is at (6, 2): ~ 6 east, ~ 2 north. ~ From Olaya at (1, 2) ~ to KAFD is 6 − 1 = 5 blocks, ~ not 6.') },
      { kind: 'choose', fig: mapFig(METRO), say: Q('Which station is at (2, 6)?'), choices: ['Ⓜ️ Malaz', 'Ⓜ️ KAFD', 'Ⓜ️ Qasr'], ans: 0, hint: Q('2 east first, ~ then 6 north.'), right: Q('Malaz. ~ KAFD is at (6, 2): ~ the numbers swapped.') }
    ] };
  }

  /* ---------- on my own: two patterns as points (5.OA.3) ---------- */
  function patDial(a, k, n, o) { // A: start 0, add a. B: start 0, add a·k. When A is a·n, what is B?
    o = o || {}; var A = seq(0, a, 4), B = seq(0, a * k, 4);
    var it = { group: 'pattern', dim: 'procedure', claim: 'pattern', kind: 'dial', ans: a * k * n, data: { calc: [a * n, '×', k] }, dial: D2, fig: { html: tbl('A: add ' + a, 'B: add ' + a * k, A, B) },
      say: Q('Pattern A starts at 0 and adds ' + a + '. ~ Pattern B starts at 0 and adds ' + a * k + '. ~~ When A is ' + a * n + ', ~ what is the matching term in B?'), detect: detPattern(a, k, n) };
    if (o.support) { it.support = true; it.fig = { html: tbl('A: add ' + a, 'B: add ' + a * k, A, B, { cap: 'each B is ' + k + ' times its A' }) }; it.say = Q('Look across each pair: ~ each B term is ' + k + ' times its A term. ~~ When A is ' + a * n + ', ~ what is B?'); }
    else { it.peek = { html: tbl('A', 'B', A, B, { cap: 'compare across: ' + A[1] + ' → ' + B[1] + ', ' + A[2] + ' → ' + B[2] }) }; it.peekLabel = 'Show me a hint'; }
    return it;
  }
  function patRelation(a, k, kk) {
    var o = opts([['Each B term is ' + k + ' times its A term', null], ['Each B term is ' + (a * k - a) + ' more than its A term', 'recursive-only'], ['B adds ' + a * k + ' and A adds ' + a + ', so they cannot be compared', 'recursive-only']], kk);
    return { group: 'pattern', dim: 'concept', claim: 'pattern', kind: 'choose', fig: { html: tbl('A', 'B', seq(0, a, 5), seq(0, a * k, 5)) }, say: Q('Look across the pairs. ~ Which sentence compares each B term with its matching A term?'), choices: o.choices, ans: o.ans, detect: o.detect };
  }
  function patPairs(a, k, kk) {
    var A = seq(0, a, 3), B = seq(0, a * k, 4), right = A.map(function (v, i) { return pt([v, B[i]]); }).join(' '), shift = A.map(function (v, i) { return pt([v, B[i + 1]]); }).join(' '), swap = A.map(function (v, i) { return pt([B[i], v]); }).join(' ');
    var o = opts([[right, null], [shift, 'pair-shift'], [swap, 'swap-xy']], kk);
    return { group: 'pattern', dim: 'concept', claim: 'pattern', kind: 'choose', fig: { html: tbl('A (x)', 'B (y)', A, B.slice(0, 3)) }, say: Q('Make ordered pairs: ~ (A term, B term). ~~ Which list is right?'), choices: o.choices, ans: o.ans, detect: o.detect };
  }
  function patTool(a, k, n) { // plot the first n pairs (0 included); A along, B up
    var pts = seq(0, a, n).map(function (v, i) { return [v, a * k * i]; }), key = JSON.stringify(pts.slice().sort());
    return { group: 'pattern', dim: 'procedure', claim: 'pattern', kind: 'tool', tool: 'cgrid', support: true,
      cfg: { mode: 'point', x: [0, 10], y: [0, Math.max(10, a * k * (n - 1))], sy: a * k * (n - 1) > 10 ? 2 : 1, max: n, readout: 'live' },
      check: function (st) { return !!st.pts && JSON.stringify(st.pts.slice().sort()) === key; }, example: { pts: pts }, data: { value: n },
      detect: function (st) { if (!st || !st.pts) return ['slip']; var sw = JSON.stringify(st.pts.map(function (q) { return [q[1], q[0]]; }).sort()); return sw === key ? ['swap-xy'] : ['pair-shift']; },
      diag: function (st) { return st.n < n ? Q('Plot all ' + n + ' pairs. ~ Use New point for each one.') : Q('Check each pair: ~ A term along, ~ B term up.'); },
      say: Q('A: start at 0, add ' + a + '. ~ B: start at 0, add ' + a * k + '. ~ Plot the ' + n + ' pairs ' + pts.map(pt).join(', ') + '.'), done: Q('They line up! ~ Each point is ' + k + ' times as high as it is far along.') };
  }
  function microPattern() {
    return { group: 'pattern', dim: 'concept', support: true, micro: true, microFor: ['recursive-only', 'pair-shift'], screens: [
      { kind: 'talk', fig: { html: tbl('A: add 2', 'B: add 6', [0, 2, 4, 6], [0, 6, 12, 18], { pairs: true, cap: 'across: × 3 every time' }) }, say: Q('Looking down, ~ A adds 2 ~ and B adds 6. ~ Now look across each pair: ~ 2 → 6, ~ 4 → 12, ~ 6 → 18. ~ Each B term is 3 times its A term. ~ Line up terms in the same place: ~ the first with the first, ~ the second with the second.') },
      { kind: 'choose', fig: { html: tbl('A', 'B', [0, 3, 6, 9], [0, 6, 12, 18]) }, say: Q('When A is 15, ~ what is B?'), choices: ['30', '18', '21'], ans: 0, hint: Q('Each B is 2 times its A.'), right: Q('30. ~ 15 × 2 = 30.') }
    ] };
  }

  /* ---------- more than one way (the Flexible dimension) ---------- */
  function flexDist(a, b) {
    var hz = a[1] === b[1], d = Math.abs(hz ? b[0] - a[0] : b[1] - a[1]), hi = hz ? Math.max(a[0], b[0]) : Math.max(a[1], b[1]), lo = hz ? Math.min(a[0], b[0]) : Math.min(a[1], b[1]);
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      { kind: 'dial', fig: grid({ x: [0, 10], y: [0, 10], segs: [{ a: a, b: b }], points: [[a[0], a[1], 'A'], [b[0], b[1], 'B']] }), ans: d, data: { calc: [hi, '-', lo] }, dial: D2, detect: detDist(a, b), say: Q('Count the hops. ~ How far is it from A to B?') },
      { kind: 'dial', fig: words2('A ' + pt(a) + ' &nbsp; B ' + pt(b) + '<br>' + hi + ' − ' + lo + ' = ?'), ans: d, data: { calc: [hi, '-', lo] }, dial: D2, detect: detDist(a, b), say: Q('A second way: ~ subtract the coordinates that change. ~ ' + hi + ' − ' + lo + ' = ?'), done: Q('The same distance, ~ two ways: ~ counting and subtracting.') }
    ] };
  }
  function flexPattern(a, k, n) {
    var A = seq(0, a, 4), B = seq(0, a * k, 4), y = a * k * n;
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      { kind: 'dial', fig: { html: tbl('A', 'B', A, B) }, ans: y, data: { calc: [a * n, '×', k] }, dial: D2, detect: detPattern(a, k, n), say: Q('Use the rule across. ~ When A is ' + a * n + ', ~ what is B?') },
      { kind: 'dial', fig: grid({ x: [0, 10], y: [0, Math.max(10, y + 2)], sy: y + 2 > 10 ? 2 : 1, points: seq(0, a, n + 1).map(function (v, i) { return [v, a * k * i, i === n ? '(' + v + ', ?)' : '']; }) }), ans: y, data: { value: y }, dial: D2, detect: detRead([a * n, y], 'y', y + 2 > 10 ? 2 : 1),
        say: Q('A second way: ~ read it from the graph of the pairs. ~ What is the y-coordinate of the last point?'), done: Q('The table and the graph agree: ~ ' + pt([a * n, y]) + '.') }
    ] };
  }
  function flexSupport() {
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', support: true, kind: 'choose', fig: grid({ x: [0, 10], y: [0, 10], segs: [{ a: [1, 5], b: [9, 5], label: '8 hops' }], points: [[1, 5, '(1, 5)'], [9, 5, '(9, 5)']] }),
      say: Q('Rami counts 8 hops. ~ Dana works out 9 − 1 = 8. ~~ Who is right?'), choices: ['Both: two ways, one distance', 'Only Rami', 'Only Dana'], ans: 0, detect: function () { return ['slip']; } };
  }
  function microTwoWays() {
    return { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: { html: '<div class="ad-ways"><div><b>Count the hops</b>(2, 3) to (8, 3)<br>6 hops along</div><div><b>Subtract</b>8 − 2 = 6</div><div><b>Check</b>2 + 6 = 8</div></div>' }, say: Q('Two ways to find a distance on a grid line. ~ Count the hops, ~ or subtract the coordinates that change. ~ They always agree.') },
      { kind: 'choose', fig: words2('(4, 1) and (4, 9)'), say: Q('Which way gives the distance from (4, 1) to (4, 9)?'), choices: ['9 − 1 = 8', '4 − 4 = 0', '9 + 1 = 10'], ans: 0, hint: Q('Which coordinate changes?'), right: Q('8. ~ The y-coordinate changes, ~ from 1 to 9.') }
    ] };
  }

  /* ---------- transfer: new settings ---------- */
  function transfer(group, say, list, k, fig) { var o = opts(list, k); return { group: group, claim: 'apply', kind: 'choose', fig: fig, say: Q(say), choices: o.choices, ans: o.ans, detect: o.detect }; }
  function transferDial(group, say, ans, data, fig, detect) { return { group: group, claim: 'apply', kind: 'dial', ans: ans, data: data, dial: D2, fig: fig, say: Q(say), detect: detect }; }

  G23.module({
    id: 'g5-coord', title: 'The coordinate plane', grade: '5', strand: 'Geometry', icon: '📍', retainGroups: ['read', 'plot', 'distance'],
    claims: {
      'axes': 'Knows the axes, the origin and the order of an ordered pair: along the x-axis first, then up (5.G.1)',
      'read': 'Reads the coordinates of a point in the first quadrant',
      'plot': 'Plots a point from its ordered pair, on the grid lines',
      'scale': 'Reads and plots points on axes that count by 2s or 5s',
      'distance': 'Finds the distance between two points on a horizontal or vertical line, by counting or subtracting',
      'map': 'Uses coordinates on maps and real-world graphs and says what they mean (5.G.2)',
      'pattern': 'Makes ordered pairs from two number patterns, graphs them and compares the terms across (5.OA.3)',
      'apply': 'Uses coordinates in new places (a museum map, a street grid, a graph)',
      'flexible': 'Finds the same answer two ways: counting hops and subtracting; a pattern from its rule and from its graph'
    },
    misconceptions: {
      'swap-xy': { label: 'Swaps x and y: plots or reads (3, 5) as (5, 3)', foundational: true, warmup: 'g5c-swap' },
      'in-boxes': { label: 'Puts points in the squares instead of where the grid lines cross', foundational: true, warmup: 'g5c-lines' },
      'start-at-1': { label: 'Starts counting at 1, not 0: counts the origin line, so one too many', foundational: true, warmup: 'g5c-lines' },
      'scale-ignored': { label: 'Counts squares when each square is worth 2 or 5', warmup: 'g5c-scale' },
      'end-as-distance': { label: 'Gives the end point\'s coordinate as the distance (from (2, 4) to (7, 4) is "7")', warmup: 'g5c-scale' },
      'recursive-only': { label: 'Describes two patterns only by their own rules, not by how matching terms compare', warmup: 'g5c-pattern' },
      'pair-shift': { label: 'Lines up the wrong terms of two patterns, so the pairs are shifted', warmup: 'g5c-pattern' }
    },
    probes: {
      'swap-xy': { confirm: [1], screen: { kind: 'choose', say: Q('Quick question. ~ To plot (2, 6), ~ which way do you go first?'), choices: ['Along 2', 'Up 2', 'Along 6'], ans: 0 } },
      'in-boxes': { confirm: [1], screen: { kind: 'choose', fig: grid({ x: [0, 6], y: [0, 6], points: [[3, 2, 'A'], [3.5, 2.5, 'B', '#B03A2E']] }), say: Q('Quick question. ~ Which dot is at (3, 2)?'), choices: ['A, on the crossing', 'B, in the square'], ans: 0 } },
      'start-at-1': { confirm: [1], alt: { 2: 'end-as-distance' }, screen: { kind: 'choose', say: Q('Quick question. ~ From (2, 5) to (6, 5): ~ how many units?'), choices: ['4', '5', '6'], ans: 0 } },
      'scale-ignored': { confirm: [1], screen: { kind: 'choose', fig: grid({ x: [0, 20], y: [0, 6], sx: 2, points: [[10, 3, 'P']] }), say: Q('Quick question. ~ Each square along is 2. ~ What is the x-coordinate of P?'), choices: ['10', '5', '3'], ans: 0 } },
      'end-as-distance': { confirm: [1], screen: { kind: 'choose', say: Q('Quick question. ~ How far is it from (3, 1) to (9, 1)?'), choices: ['6', '9', '12'], ans: 0 } },
      'recursive-only': { confirm: [1], screen: { kind: 'choose', fig: { html: tbl('A', 'B', [0, 1, 2, 3], [0, 4, 8, 12]) }, say: Q('Quick question. ~ When A is 10, ~ what is B?'), choices: ['40', '13', '14'], ans: 0 } },
      'pair-shift': { confirm: [1], screen: { kind: 'choose', fig: { html: tbl('A', 'B', [0, 2, 4], [0, 10, 20]) }, say: Q('Quick question. ~ Which is the second pair?'), choices: ['(2, 10)', '(2, 20)', '(10, 2)'], ans: 0 } }
    },
    howOptions: ['I walked along, then up', 'I counted the hops', 'I subtracted the coordinates', 'I just knew it'],
    warmups: {
      'g5c-swap': { title: 'Is (3, 5) the same place as (5, 3)?', skill: 'g5-coord',
        demo: { tool: 'cgrid', cfg: { mode: 'point', x: [0, 8], y: [0, 8], max: 2 } },
        launch: 'Draw a 0 to 8 grid. Say: "The treasure is at (3, 5)." Ask two students to point to where they would dig.',
        steps: ['Collect the two places: usually (3, 5) and (5, 3).', 'On the tool, plot both. Read the walk aloud: along 3, up 5; along 5, up 3. Different places.', 'Agree the rule: along the corridor (x), then up the stairs (y). x comes before y, as in the alphabet.'],
        talk: ['When are (a, b) and (b, a) the same point?', 'Why do maps and graphs need an agreed order?'],
        listen: 'Listen for "along first" and for the axis names. Students who dig at (5, 3) go up first.' },
      'g5c-lines': { title: 'On the lines or in the boxes?', skill: 'g5-coord',
        demo: { tool: 'cgrid', cfg: { mode: 'point', x: [0, 8], y: [0, 8], readout: 'toggle' } },
        launch: 'Show a grid with one dot on a crossing and one in the middle of a square. Ask: "Which dot is at (3, 2)? What are the coordinates of the other one?"',
        steps: ['Recall the number line: numbers are at the marks, the spaces between are the units.', 'Show that the grid is two number lines, so points sit where lines cross. A tap in a square snaps to the nearest crossing.', 'Count hops from the origin: 0 is the origin, the first line after it is 1. From (2, 5) to (6, 5) is 4 hops, not 5.'],
        talk: ['Why is the origin 0, not 1?', 'How many hops from (1, 1) to (1, 7)?'],
        listen: 'Listen for "the spaces are the units". Students who say 5 hops count the lines.' },
      'g5c-scale': { title: 'Count squares or read numbers?', skill: 'g5-coord',
        demo: { tool: 'cgrid', cfg: { mode: 'point', x: [0, 20], y: [0, 50], sx: 2, sy: 5 } },
        launch: 'Plot a point at (8, 30) on a grid that counts by 2s along and by 5s up. Ask: "What are its coordinates?" Answers often include (4, 6).',
        steps: ['Read the axis numbers aloud: 2, 4, 6, 8 and 5, 10 ... 30.', 'Ask what the squares would say, and why it is wrong: each square is worth 2 along and 5 up.', 'Find the distance from (2, 30) to (8, 30): 8 − 2 = 6, not 8 and not 3 squares.'],
        talk: ['When can you count squares safely?', 'Why might a graph count by 5s?'],
        listen: 'Listen for students reading the axis labels first.' },
      'g5c-pattern': { title: 'Two patterns, one graph', skill: 'g5-coord',
        demo: { tool: 'cgrid', cfg: { mode: 'point', x: [0, 10], y: [0, 20], sy: 2, max: 4, readout: 'live' } },
        launch: 'Write A: start at 0, add 2 and B: start at 0, add 6. Ask: "When A is 10, what is B?"',
        steps: ['Make a table and write the pairs (0, 0), (2, 6), (4, 12), (6, 18).', 'Plot the pairs on the tool: they line up.', 'Look across: 6 is 3 times 2, 12 is 3 times 4. So when A is 10, B is 30. Ask why "B is always 4 more" fails.'],
        talk: ['What is the difference between looking down and looking across?', 'What would the graph look like if B added 4?'],
        listen: 'Listen for "times 3 across". Students who say 14 add the first difference.' }
    },
    fb: {
      right: [Q('Yes! ~ That\'s it.'), Q('You got it!'), Q('Well done!')],
      tryAgain: Q('Not quite. ~ Have another try.'),
      onePlace: Q('Try one step at a time.'),
      reveal: Q('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: Q('Not this time. ~ Here is the answer. ~ Next, ~ let\'s look at it on the grid.'),
      showMe: Q('Here is one way. ~ Take a look.'),
      slip: Q('That looks like a small slip. ~ Here is the answer. ~ Let\'s try another one.'),
      dialHint: Q('Not quite. ~ Start at the origin: ~ along first, ~ then up. ~ Count the hops.'),
      solveHint: Q('Not quite. ~ Walk it on the grid.'),
      switchAsk: Q('Yes! ~ Now show it a different way.'), switchAskTool: Q('Yes! ~ Now show it with a tool.'), switchDifferent: Q('Try a different way.'), switchLand: Q('Use the tool to reach the answer, ~ then check.'), switchDone: Q('Two different ways!'),
      howAsk: Q('You did it without a tool! ~ How did you work it out?'), howThanks: Q('Thank you for telling me how you did it.'),
      sameWay: Q('You already found that way.'), anotherWay: Q('Another way! ~ Keep going.'),
      noteTry: Q('Try another word.'), notesDone: Q('Your notes are complete! ~ You wrote them yourself.'),
      probeThanks: Q('Thank you! ~ That helps me understand your thinking.'),
      finished: Q('You did it! ~ Look at everything you can do.'),
      timeUp: Q('Time is up for today! ~ Your work is saved. ~ Look at what you showed.'),
      retainIntro: Q('Welcome back! ~ Let\'s see what you remember. ~ Just a few questions.')
    },
    parts: [
      /* 1. challenge: a treasure map, before any teaching */
      { key: 'challenge', screens: [
        { kind: 'choose', predict: true, fig: grid({ x: [0, 8], y: [0, 8], points: [[2, 5, 'A'], [5, 2, 'B']], xLabel: 'steps east', yLabel: 'steps north', alt: 'A grid with two spots, A and B' }),
          say: Q('A treasure map at AISR says: ~ dig at (2, 5). ~ Omar digs at A. ~ Lina digs at B. ~~ Who finds the treasure?'), choices: ['Omar, at A', 'Lina, at B', 'Not sure'], after: Q('They used the same two numbers ~ in a different order. ~ Let\'s find out which order is right.') },
        { kind: 'talk', fig: grid({ x: [0, 8], y: [0, 8], walks: [[2, 5]], points: [[2, 5, '(2, 5)'], [5, 2, 'B', '#8B95A1']] }), say: Q('Maps and graphs agree on one rule: ~ the first number goes along, ~ the second goes up. ~ Along the corridor, ~ then up the stairs. ~ Omar went along 2 ~ and up 5. ~ Omar finds the treasure.') }
      ] },

      /* 2. explore: from one number line to two; walk the point */
      { key: 'explore', screens: [
        { kind: 'talk', fig: grid({ x: [0, 10], y: [0, 10], points: [[4, 0, '4 on the x-axis'], [0, 6, '6 on the y-axis', '#B4451F']] }), say: Q('You know the number line. ~ Here is one, ~ lying down: ~ the x-axis. ~ Now turn a second number line upright ~ so its 0 sits on the same 0: ~ the y-axis. ~ They meet at the origin, ~ (0, 0). ~ Two number lines give every point two numbers.') },
        { kind: 'tool', tool: 'cgrid', cfg: { mode: 'point', x: [0, 10], y: [0, 10], points: [[4, 6, '📚']] }, example: { acts: [['right', 4], ['up', 6]] },
          goal: function (st) { return st.x === 4 && st.y === 6; },
          say: Q('Walk the point to the library. ~ Use the arrows, ~ or tap a crossing. ~ Watch the pair change.'),
          goalSay: Q('You are at (4, 6): ~ along 4, ~ up 6. ~ The pair tells the walk.') }
      ] },

      /* 3. discover: order matters; points on lines; the scale; always, sometimes or never */
      { key: 'discover', screens: [
        { kind: 'choose', predict: true, fig: words2('(3, 5) &nbsp; and &nbsp; (5, 3)'), say: Q('Is (3, 5) the same place as (5, 3)?'), choices: ['Yes', 'No', 'Not sure'], after: Q('Let\'s plot one and see.') },
        { kind: 'tool', ev: 'visual', claim: 'plot', tool: 'cgrid', cfg: { mode: 'point', x: [0, 8], y: [0, 8], points: [[5, 3, '(5, 3)', '#8B95A1']] }, check: function (st) { return st.x === 3 && st.y === 5; }, example: { pts: [[3, 5]] }, detect: detPlot(3, 5),
          diag: function (st) { return st.x === 5 && st.y === 3 ? Q('That is (5, 3). ~ Go along 3 first.') : Q('Along 3, ~ then up 5.'); }, say: Q('(5, 3) is shown in grey. ~ Now plot (3, 5).'), done: Q('Different places! ~ Order matters.') },
        { kind: 'choose', ev: 'visual', claim: 'axes', fig: grid({ x: [0, 6], y: [0, 6], points: [[4, 2, 'A'], [3.5, 1.5, 'B', '#B03A2E']] }), say: Q('Which dot is at (4, 2)?'), choices: ['A', 'B'], ans: 0, detect: function (i) { return i === 1 ? ['in-boxes'] : []; },
          hint: Q('The grid is two number lines. ~ Where are the numbers on a number line?'), right: Q('A. ~ Numbers live on the lines, ~ so points sit where lines cross.'), note: 'A point sits where two grid lines [cross|make a square|end].' },
        { kind: 'choose', ev: 'visual', claim: 'scale', fig: grid({ x: [0, 20], y: [0, 10], sx: 2, points: [[12, 4, 'P']] }), say: Q('Each square along is worth 2. ~ What is the x-coordinate of P?'), choices: ['12', '6', '13'], ans: 0, detect: function (i) { return i === 1 ? ['scale-ignored'] : i === 2 ? ['start-at-1'] : []; },
          hint: Q('Read the numbers on the axis: ~ 2, 4, 6 ...'), right: Q('12. ~ 6 squares, ~ but each is worth 2.'), note: 'On a scaled axis, read the [numbers|squares|lines] on the axis.' },
        { kind: 'choose', ev: 'visual', claim: 'axes', fig: grid({ x: [0, 8], y: [0, 8], points: [[2, 6, '(2, 6)'], [6, 2, '(6, 2)'], [4, 4, '(4, 4)', '#2E7D4F']] }), say: Q('Always, sometimes or never? ~ Swapping the two numbers of a pair gives the same point.'),
          choices: ['Always', 'Sometimes', 'Never'], ans: 1, hint: Q('Try (4, 4).'), right: Q('Sometimes! ~ Only when both numbers are the same, ~ like (4, 4).'), note: 'The first number goes [along|up|down], the second goes up.' }
      ] },

      /* 4. notes: words, the walk, distance, patterns */
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'talk', ev: null, fig: { html: '<div class="pv-shop"><div><span class="pv-ico">⭕</span><b style="font-size:clamp(22px,6vw,34px)">origin</b><small><bdi>نقطة الأصل</bdi> · <bdi>(0, 0)</bdi></small></div><div><span class="pv-ico">➡️</span><b style="font-size:clamp(22px,6vw,34px)">x-axis</b><small><bdi>المحور السيني</bdi> · <bdi>along</bdi></small></div><div><span class="pv-ico">⬆️</span><b style="font-size:clamp(22px,6vw,34px)">y-axis</b><small><bdi>المحور الصادي</bdi> · <bdi>up</bdi></small></div><div><span class="pv-ico">📍</span><b style="font-size:clamp(22px,6vw,34px)">ordered pair</b><small><bdi>زوج مرتب</bdi> · <bdi>(x, y)</bdi></small></div></div>' },
          say: Q('The origin is (0, 0), ~ where the axes meet. ~ The x-axis goes along. ~ The y-axis goes up. ~ An ordered pair (x, y) ~ gives the x-coordinate first, ~ then the y-coordinate.'), note: 'In an ordered pair, the [x-coordinate|y-coordinate|origin] comes first.' },
        { kind: 'dial', claim: 'read', fig: grid({ x: [0, 8], y: [0, 8], walks: [[5, 2, null, false]], points: [[5, 2, 'Q']] }), ans: 2, data: { value: 2 }, dial: D2, detect: detRead([5, 2], 'y'), say: Q('Follow the walk to Q. ~ What is its y-coordinate?'), done: Q('2. ~ Q is at (5, 2).'),
          note: 'Count the hops from the origin, which is [0|1|10].' },
        { kind: 'dial', claim: 'distance', fig: grid({ x: [0, 10], y: [0, 10], segs: [{ a: [3, 6], b: [8, 6] }], points: [[3, 6, '(3, 6)'], [8, 6, '(8, 6)']] }), ans: 5, data: { calc: [8, '-', 3] }, dial: D2, detect: detDist([3, 6], [8, 6]), say: Q('How far is it from (3, 6) to (8, 6)?'), done: Q('5 hops. ~ 8 − 3 = 5.'),
          note: 'On a grid line, the distance is the [difference|sum|bigger number] of the coordinates that change.' },
        { kind: 'choose', claim: 'pattern', fig: { html: tbl('A: add 1', 'B: add 3', [0, 1, 2, 3], [0, 3, 6, 9], { pairs: true }) }, say: Q('Look across each pair. ~ How does each B term compare with its A term?'), choices: ['B is 3 times A', 'B is 2 more than A', 'B adds 3'], ans: 0, hint: Q('1 → 3, ~ 2 → 6, ~ 3 → 9.'), right: Q('3 times. ~ The pairs are (0, 0), (1, 3), (2, 6), (3, 9).'),
          note: 'To compare two patterns, look [across|down|up] each pair.' },
        { kind: 'mynotes', ev: null, say: Q('Now write your notes. ~ Tap the missing word in each one.') }
      ] },

      /* 5. guided: decide, then do */
      { key: 'guided', groups: ['plot', 'distance', 'pattern', 'map'], bank: [
        { group: 'plot', dim: 'procedure', claim: 'plot', screens: [
          { kind: 'choose', ev: 'guided', fig: words2('(6, 1)'), say: Q('To plot (6, 1), ~ what do we do first?'), choices: ['Go along 6', 'Go up 6', 'Go along 1'], ans: 0, hint: Q('Along the corridor first.'), right: Q('Yes! ~ Along 6, ~ then up 1.') },
          { kind: 'tool', ev: 'guided', tool: 'cgrid', cfg: { mode: 'point', x: [0, 8], y: [0, 8] }, check: function (st) { return st.x === 6 && st.y === 1; }, example: { pts: [[6, 1]] }, diag: function () { return Q('Along 6, ~ then up 1.'); }, say: Q('Plot (6, 1).'), done: Q('(6, 1).') }
        ] },
        { group: 'distance', dim: 'procedure', claim: 'distance', screens: [
          { kind: 'choose', ev: 'guided', fig: grid({ x: [0, 10], y: [0, 10], points: [[2, 2, 'A (2, 2)'], [2, 9, 'B (2, 9)']] }), say: Q('A and B are on the same column. ~ Which coordinate changes?'), choices: ['The y-coordinate', 'The x-coordinate', 'Both'], ans: 0, hint: Q('Both have x = 2.'), right: Q('The y-coordinate: ~ from 2 to 9.') },
          { kind: 'dial', ev: 'guided', fig: grid({ x: [0, 10], y: [0, 10], segs: [{ a: [2, 2], b: [2, 9] }], points: [[2, 2, 'A'], [2, 9, 'B']] }), ans: 7, data: { calc: [9, '-', 2] }, dial: D2, say: Q('Count the hops, ~ or subtract. ~ How far from A to B?'), done: Q('9 − 2 = 7.') }
        ] },
        { group: 'pattern', dim: 'procedure', claim: 'pattern', screens: [
          { kind: 'dial', ev: 'guided', fig: { html: tbl('A: add 2', 'B: add 4', [0, 2, 4], [0, 4, 8], { hide: [] }) }, ans: 12, data: { calc: [8, '+', 4] }, dial: D2, say: Q('B starts at 0 and adds 4. ~ What is the next B term after 8?'), done: Q('12. ~ The next pair is (6, 12).') },
          { kind: 'choose', ev: 'guided', fig: { html: tbl('A', 'B', [0, 2, 4, 6], [0, 4, 8, 12], { pairs: true }) }, say: Q('Look across the pairs. ~ What is true?'), choices: ['Each B is 2 times its A', 'Each B is 2 more than its A', 'B is always 4'], ans: 0, hint: Q('2 → 4, ~ 4 → 8, ~ 6 → 12.'), right: Q('Yes: ~ 2 times every time.') }
        ] },
        { group: 'map', dim: 'concept', claim: 'map', screens: [
          { kind: 'choose', ev: 'guided', fig: mapFig(SOUQ), say: Q('A map of the souq. ~ Which stall is at (3, 2)?'), choices: ['🧵 Cloth', '🌴 Dates', '🌶️ Spices'], ans: 0, hint: Q('3 east, ~ then 2 north.'), right: Q('Cloth. ~ The dates are at (2, 3): ~ the numbers swapped.') },
          { kind: 'dial', ev: 'guided', fig: mapFig(SOUQ), ans: 3, data: { calc: [8, '-', 5] }, dial: D2, say: Q('Walk from the spices to the tea along the row. ~ How many blocks?'), done: Q('8 − 5 = 3 blocks.') }
        ] }
      ] },

      /* 6. on my own: eight kinds; a miss brings a follow-up, a lesson and a fresh try */
      { key: 'own', ev: 'independent', adaptive: true, groups: ['axes', 'read', 'plot', 'scale', 'distance', 'map', 'pattern', 'twoways'], bank: [
        axesChoose('In the ordered pair (7, 2), ~ which number tells you how far up?', [['2', null], ['7', 'swap-xy'], ['Both', 'slip']], 1, words2('(7, 2)')),
        axesChoose('Where is the point (0, 4)?', [['On the y-axis, 4 up', null], ['On the x-axis, 4 along', 'swap-xy'], ['At the origin', 'slip']], 2, grid({ x: [0, 6], y: [0, 6] })),
        boxChoose([4, 3], 1), boxChoose([2, 5], 2),
        axesSupport(), microAxes(),
        readDial([3, 7], 'x'), readDial([6, 4], 'y'), readChoose([5, 8], 1), readChoose([7, 3], 2), readDial([8, 2], 'x', { support: true }), microRead(),
        plotTool([4, 7]), plotTool([8, 3]), plotChoose([6, 2], 1), plotChoose([3, 5], 2), plotTool([2, 6], { support: true }), microPlot(),
        scaleDial([8, 6], 'x', 2, 1), scaleDial([3, 35], 'y', 1, 5), scaleTool([14, 4], 2, 1), scaleDial([6, 25], 'y', 1, 5), scaleDial([16, 3], 'x', 2, 1, { support: true }), microScale(),
        distDial([1, 3], [7, 3]), distDial([5, 2], [5, 9]), distChoose([2, 6], [9, 6], 1), distDial([3, 8], [3, 1]), distDial([2, 5], [8, 5], { support: true }), microDist(),
        mapWhich(CAMPUS, 1, 'The AISR campus map. ~ Which place is at (7, 2)?'), mapWhich(METRO, 1, 'A Riyadh Metro map. ~ Which station is at (6, 2)?'),
        mapDist(METRO, 1, 2, 'Riyadh Metro: ~ how many blocks from KAFD to Qasr, ~ straight north?'), mapDist(SOUQ, 2, 3, 'In the souq, ~ how many blocks from the spices to the tea?'), mapGraph(), mapSupport(), microMap(),
        patDial(2, 3, 5), patDial(5, 2, 4), patRelation(3, 2, 1), patPairs(2, 4, 2), patTool(2, 3, 4), microPattern(),
        flexDist([2, 4], [9, 4]), flexDist([6, 1], [6, 8]), flexPattern(2, 2, 4), flexSupport(), microTwoWays()
      ] },

      /* 7. transfer: new settings and new kinds of task */
      { key: 'transfer', ev: 'transfer', groups: ['travel', 'graph'], bank: [
        transfer('travel', 'A museum in Cairo has a floor map. ~ The mummy room is at (6, 3). ~ The gift shop is at (3, 6). ~~ A guide walks 3 east and 6 north from the door at (0, 0). ~ Where is she?', [['The gift shop', null], ['The mummy room', 'swap-xy'], ['Halfway between them', 'slip']], 1,
          grid({ x: [0, 8], y: [0, 8], xLabel: 'east', yLabel: 'north', points: [[6, 3, '🏺 Mummies'], [3, 6, '🎁 Shop']] })),
        transferDial('travel', 'Tokyo streets make a grid. ~ Aiko walks from (2, 7) to (9, 7). ~~ How many blocks does she walk?', 7, { calc: [9, '-', 2] }, words2('(2, 7) → (9, 7)'), detDist([2, 7], [9, 7])),
        transferDial('graph', 'A cyclist in the Netherlands. ~ The graph counts by 5s up. ~~ How many km has she ridden after 4 hours?', 40, { value: 40 },
          grid({ x: [0, 8], y: [0, 50], sy: 5, xLabel: 'time (hours)', yLabel: 'distance (km)', points: [[1, 10], [2, 20], [3, 30], [4, 40, '(4, ?)']] }), detRead([4, 40], 'y', 5)),
        transfer('graph', 'A date farm packs 6 dates in each box. ~ Boxes along, ~ dates up. ~~ Which point belongs on the graph?', [['(5, 30)', null], ['(30, 5)', 'swap-xy'], ['(5, 11)', 'recursive-only']], 2,
          { html: tbl('boxes', 'dates', [0, 1, 2, 3], [0, 6, 12, 18]) })
      ] }
    ]
  });
})();
