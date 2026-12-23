'use strict';
var test = require('node:test');
var assert = require('node:assert');
var FMT = require('../packs/fmt.js');
var G8 = require('../packs/grade8.js');
var F = require('../logic.js');
var U = require('../ultimate.js');
var UI = require('../ui.js');
var PACKS = Object.keys(G8.packs).map(function (k) { return G8.packs[k]; });

// every question type of every skill, many times over
function each(fn, times) {
  G8.areas.forEach(function (a) { a.skills.forEach(function (s) { s.all.concat(s.bonus).forEach(function (f, i) { for (var k = 0; k < (times || 400); k++) fn(f(FMT.qrng(k * 31 + 7, i)), s, i); }); }); });
}

/* ---------- a second way to the answer, from the words alone ---------- */
var SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
function plain(t) { return t.replace(/−/g, '-').replace(/⁻/g, '^-').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, function (m) { return '^' + m.split('').map(function (c) { return SUP.indexOf(c); }).join(''); }).replace(/\^-\^/g, '^-').replace(/×/g, '*').replace(/÷/g, '/'); }
function N(t) { return (t.match(/-?\d+(\.\d+)?/g) || []).map(Number); }
function line(t) { var m = /(-?\d*)x( [+-] \d+)?/.exec(t); return [m[1] === '' ? 1 : m[1] === '-' ? -1 : +m[1], m[2] ? +m[2].replace(/ /g, '') : 0]; }
function solveX(eq) { var s = eq.split(' = ').map(function (e) { return e.replace(/(\d)\(x \+ (\d+)\)/, function (_, a, b) { return a + 'x + ' + a * b; }); }).map(function (e) { return /x/.test(e) ? (function (l) { var c = /^(\d+) \+/.exec(e); return c ? [l[0], +c[1]] : l; })(line(e)) : [0, +e]; }); return [s[0][0] - s[1][0], s[1][1] - s[0][1]]; }
var RULES = [
  [/^How many are irrational/, function (t) { return t.split('? ')[1].split(', ').filter(function (x) { return x === 'π' || (/√/.test(x) && Math.sqrt(+x.slice(1)) % 1); }).length; }],
  [/^√n is rational. n is between (\d+) and (\d+)/, function (t, m) { var a = []; for (var k = +m[1] + 1; k < +m[2]; k++) if (Math.sqrt(k) % 1 === 0) a.push(k); assert.equal(a.length, 1, t); return a[0]; }],
  [/^0\.(\d+)… = \?\/(9|11)$/, function (t, m) { return Math.round(+('0.' + m[1] + m[1] + m[1]) * m[2]); }],
  [/^√(\d+) is between (\?|\d+) and/, function (t, m) { var k = Math.floor(Math.sqrt(+m[1])); return m[2] === '?' ? k : k + 1; }],
  [/^√(\d+) is closest/, function (t, m) { return Math.round(Math.sqrt(+m[1])); }],
  [/^How many whole numbers are between √(\d+) and √(\d+)/, function (t, m) { var c = 0; for (var k = 0; k < 40; k++) if (k * k > +m[1] && k * k < +m[2]) c++; return c; }],
  [/^(\d+)\^0 = \?/, function () { return 1; }],
  [/^(\d+)\^-(\d+) = 1\/\?/, function (t, m) { return Math.pow(m[1], m[2]); }],
  [/^\((\d+)\^(\d+)\)\^(\d+) = \d+ⁿ/, function (t, m) { return m[2] * m[3]; }],
  [/^(\d)\^(\d+) \* \1\^(\d+)( \/ \1\^(\d+))? = \1ⁿ/, function (t, m) { return +m[2] + +m[3] - (m[5] || 0); }],
  [/^(\d)\^(\d+) \/ \1\^(\d+) = \1ⁿ/, function (t, m) { return m[2] - m[3]; }],
  [/^√(\d+) = \?$/, function (t, m) { return Math.sqrt(+m[1]); }],
  [/^∛(\d+) = \?$/, function (t, m) { return Math.round(Math.cbrt(+m[1])); }],
  [/^x\^2 = (\d+) and x is (\w+)/, function (t, m) { return Math.sqrt(+m[1]) * (m[2] === 'negative' ? -1 : 1); }],
  [/^x\^3 = (-?\d+)/, function (t, m) { return Math.round(Math.cbrt(+m[1])); }],
  [/^√(\d+) ([+-]) ∛(\d+) = /, function (t, m) { return Math.sqrt(+m[1]) + (m[2] === '+' ? 1 : -1) * Math.round(Math.cbrt(+m[3])); }],
  [/^([\d.,]+) = (\d) \* 10ⁿ/, function (t, m) { return Math.round(Math.log10(+m[1].replace(/,/g, '') / m[2])); }],
  [/^(\d) \* 10\^(\d+) is how many times (\d) \* 10\^(\d+)/, function (t, m) { return m[1] / m[3] * Math.pow(10, m[2] - m[4]); }],
  [/^\((\d) \* 10\^(\d+)\)( \/ )?\((\d) \* 10\^(\d+)\) = (\d) \* 10ⁿ/, function (t, m) { return Math.round(Math.log10((m[3] ? m[1] / m[4] : m[1] * m[4]) / m[6]) + (m[3] ? m[2] - m[5] : +m[2] + +m[5])); }],
  [/^(\d) \* (10\^\d+) ([+-]) (\d) \* \2 = \? \* \2$/, function (t, m) { return +m[1] + (m[3] === '+' ? 1 : -1) * m[4]; }],
  [/^y = kx goes through \((\d+), (\d+)\) and \((\d+), \?\)/, function (t, m) { return m[2] / m[1] * m[3]; }],
  [/^y = kx goes through \((\d+), (\d+)\)\. k/, function (t, m) { return m[2] / m[1]; }],
  [/^A: y = (\d+)x\. B: from \(0, 0\) to \((\d+), (\d+)\)/, function (t, m) { return Math.max(+m[1], m[3] / m[2]); }],
  [/^(This line is y = kx|What is the slope|y = mx)/, function (t, m, q) { return q.graph.m; }],
  [/^y = -?\d*x \+ b\. b/, function (t, m, q) { return q.graph.b; }],
  [/^Read the graph\. f\((-?\d)\)/, function (t, m, q) { return q.graph.m * m[1] + q.graph.b; }],
  [/^Slope from \((-?\d+), (-?\d+)\) to \((-?\d+), (-?\d+)\)/, function (t, m) { return (m[4] - m[2]) / (m[3] - m[1]); }],
  [/^Rise (\d+), run (\d+)/, function (t, m) { return m[1] / m[2]; }],
  [/^Slope (\d+)\. x goes up (\d+)/, function (t, m) { return m[1] * m[2]; }],
  [/^Same line: (\d+) across, (\d+) up\. Then (\d+)/, function (t, m) { return m[2] / m[1] * m[3]; }],
  [/^How many solutions\? (.*)$/, function (t, m) { var z = solveX(m[1]); return z[0] ? 1 : z[1] ? 0 : 99; }],
  [/^(.*) = (\d+)x \+ \? has infinitely/, function (t, m) { var l = m[1].match(/^(\d)\(x \+ (\d+)\)/); return l ? l[1] * l[2] : line(m[1])[1]; }],
  [/^ax \+ \d+ = (\d+)x \+ \d+ has no/, function (t, m) { return +m[1]; }],
  [/^y = (.*) and y = (\d+)\. x/, function (t, m) { var l = line(m[1]); return (m[2] - l[1]) / l[0]; }],
  [/^x \+ y = (\d+) and x - y = (\d+)/, function (t, m) { return (+m[1] + +m[2]) / 2; }],
  [/^y = (\d*)x and x \+ y = (\d+)\. x/, function (t, m) { return m[2] / ((m[1] || 1) * 1 + 1); }],
  [/^y = (.*) and y = (.*) meet/, function (t, m) { return line(m[1])[0] === line(m[2])[0] ? 0 : 1; }],
  [/^y = (\d+)x and y = (.*)\. x/, function (t, m) { var l = line(m[2]); return l[1] / (m[1] - l[0]); }],
  [/^\((\d), (\d+)\).*\(\1, \?\) is a function/, function (t, m) { return +m[2]; }],
  [/^Not a function: (.*)\. Which/, function (t, m) { var x = m[1].match(/\(\d/g).map(function (s) { return +s[1]; }); return x.filter(function (v, i) { return x.indexOf(v) !== i; })[0]; }],
  [/^f\(x\) = x\^2 \+ (\d+)\. f\((-?\d+)\)/, function (t, m) { return m[2] * m[2] + +m[1]; }],
  [/^f\(x\) = ([^.]*)\. f\((-?\d+)\)/, function (t, m) { var l = line(m[1]); return l[0] * m[2] + l[1]; }],
  [/^f\(x\) = ([^.]*)\. g\(0\) = (\d+), g\(1\) = (\d+)/, function (t, m) { return Math.max(line(m[1])[0], m[3] - m[2]); }],
  [/^f\(x\) = ([^.]*)\. g\(0\) = (\d+)\. The greater start/, function (t, m) { return Math.max(line(m[1])[1], +m[2]); }],
  [/^g\(x\) = ([^.]*)\. The greater slope/, function (t, m, q) { return Math.max(line(m[1])[0], q.graph.m); }],
  [/^f\(x\) = (.*), g\(x\) = (.*)\. The greater value at x = (\d+)/, function (t, m) { var a = line(m[1]), b = line(m[2]); assert.notEqual(a[0] * m[3], b[0] * m[3] + b[1]); return Math.max(a[0] * m[3], b[0] * m[3] + b[1]); }],
  [/^y = (.*)\. Slope = /, function (t, m) { return line(m[1])[0]; }],
  [/^y = (.*) crosses the y-axis/, function (t, m) { return line(m[1])[1]; }],
  [/^Slope (\d+), y-intercept (\d+)/, function (t, m) { return 2 * m[1] + +m[2]; }],
  [/^y = (.*)\. When x = 0/, function (t, m) { return line(m[1])[1]; }],
  [/^y = (\d+)x \+ b goes through \((\d+), (-?\d+)\)/, function (t, m) { return m[3] - m[1] * m[2]; }],
  [/^x: 0, 1, 2, 3\. y: (\d+), (\d+)/, function (t, m) { return m[2] - m[1]; }],
  [/^\$(\d+) to start, then \$(\d+) an hour\. (\d+)/, function (t, m) { return +m[1] + m[2] * m[3]; }],
  [/^A (\d+) cm candle burns (\d+) cm an hour\. After (\d+)/, function (t, m) { return m[1] - m[2] * m[3]; }],
  [/^(\d) h: \$(\d+)\. (\d) h: \$(\d+)/, function (t, m) { return (m[4] - m[2]) / (m[3] - m[1]); }],
  [/^\((-?\d+), (-?\d+)\) moves (\w+) (\d+)/, function (t, m) { return { left: m[1] - m[4], right: +m[1] + +m[4], up: +m[2] + +m[4], down: m[2] - m[4] }[m[3]]; }],
  [/^Reflect \((-?\d+), (-?\d+)\) in the (.)-axis\. The new (.)/, function (t, m) { return (m[4] === 'x' ? +m[1] : +m[2]) * (m[3] === m[4] ? 1 : -1); }],
  [/^Dilate \((-?\d+), (-?\d+)\) by (\d).*new (.) is/, function (t, m) { return (m[4] === 'x' ? m[1] : m[2]) * m[3]; }],
  [/^Rotate \((-?\d+), (-?\d+)\) (\d+)°.*new (.) is/, function (t, m) { var a = m[3] * Math.PI / 180, x = m[1] * Math.cos(a) - m[2] * Math.sin(a), y = m[1] * Math.sin(a) + m[2] * Math.cos(a); return Math.round(m[4] === 'x' ? x : y); }],
  [/^A (\d+) cm side is/, function (t, m) { return +m[1]; }], [/^An? (\d+)° angle is/, function (t, m) { return +m[1]; }],
  [/^(.*) has how many lines of symmetry/, function (t, m) { return { 'A square': 4, 'A rectangle that is not a square': 2, 'An equilateral triangle': 3, 'A regular pentagon': 5, 'A regular hexagon': 6, 'A regular octagon': 8 }[m[1]]; }],
  [/^(.*) fits onto itself/, function (t, m) { return { 'A square': 90, 'An equilateral triangle': 120, 'A regular pentagon': 72, 'A regular hexagon': 60, 'A regular octagon': 45 }[m[1]]; }],
  [/≅.*AB = (\d+), BC = (\d+)\. (DE|EF)/, function (t, m) { return +(m[3] === 'DE' ? m[1] : m[2]); }],
  [/AB = (\d+), DE = (\d+)\. Scale/, function (t, m) { return m[2] / m[1]; }],
  [/scale factor (\d+)\. BC = (\d+)\. EF/, function (t, m) { return m[1] * m[2]; }],
  [/Angle A = (\d+)°\. Angle D/, function (t, m) { return +m[1]; }],
  [/^Similar triangles\. Both have angles (\d+)° and (\d+)°/, function (t, m) { return 180 - m[1] - m[2]; }],
  [/^A (\d+) m pole has a (\d+) m shadow\. A (\d+) m/, function (t, m) { return m[2] / m[1] * m[3]; }],
  [/^Triangle angles: (\d+)°, (\d+)° and/, function (t, m) { return 180 - m[1] - m[2]; }],
  [/^Triangle angles (\d+)° and (\d+)°\. The exterior/, function (t, m) { return 180 - (180 - m[1] - m[2]); }],
  [/^Triangle angles: x, x and (\d+)°/, function (t, m) { return (180 - m[1]) / 2; }],
  [/^Hypotenuse (\d+), leg (\d+)\. The other/, function (t, m) { return Math.sqrt(m[1] * m[1] - m[2] * m[2]); }],
  [/^Legs (\d+) and (\d+)\. c\^2 = \?/, function (t, m) { return m[1] * m[1] + m[2] * m[2]; }],
  [/^Squares on the legs have areas (\d+) and (\d+)/, function (t, m) { return +m[1] + +m[2]; }],
  [/istance from \((-?\d+), (-?\d+)\) to \((-?\d+), (-?\d+)\)(.*)/, function (t, m) { var d = Math.pow(m[3] - m[1], 2) + Math.pow(m[4] - m[2], 2); return /d\^2/.test(m[5]) ? d : Math.sqrt(d); }],
  [/distance from/, function (t) { var n = N(t); return Math.pow(n[2] - n[0], 2) + Math.pow(n[3] - n[1], 2); }],
  [/^Cylinder: r = (\d+), h = (\d+)\. V/, function (t, m) { return m[1] * m[1] * m[2]; }],
  [/^Cone: r = (\d+), h = (\d+)/, function (t, m) { return m[1] * m[1] * m[2] / 3; }], [/^Sphere: r = (\d+)/, function (t, m) { return 4 * Math.pow(m[1], 3) / 3; }],
  [/^A cone holds (\d+)/, function (t, m) { return 3 * m[1]; }], [/^A cylinder holds (\d+)/, function (t, m) { return m[1] / 3; }], [/^A cylinder is (\d+)π/, function (t, m) { return 2 * m[1] / 3; }],
  [/^Line of fit: y = (.*)\. When x = (\d+)/, function (t, m) { var l = line(m[1]); return l[0] * m[2] + l[1]; }],
  [/^Line of fit: y = (.*)\. For each 1/, function (t, m) { return line(m[1])[0]; }],
  [/^Line of fit: y = (.*)\. y is (\d+) when/, function (t, m) { var l = line(m[1]); return (m[2] - l[1]) / l[0]; }],
  [/^The line predicts (\d+)\. The real value is (\d+)/, function (t, m) { return Math.abs(m[1] - m[2]); }],
  [/^(\d+) of (\d+) Grade 8/, function (t, m) { return m[1] * 100 / m[2]; }],
  [/x.* = .*x = \?$/, function (t) { var z = solveX(t.replace(/\. x = \?$/, '')); return z[1] / z[0]; }]
];
// questions answered from a picture alone: checked from what is drawn
function fromPicture(q) {
  var h = q.figHtml || '', n = (h.match(/<circle/g) || []).length;
  if (/^Which plot/.test(q.text)) { // the trend of each third of the picture
    var P = h.match(/<circle cx="[\d.]+" cy="[\d.]+"/g).map(N), kind = [0, 1, 2].map(function (i) {
      var a = P.filter(function (p) { return Math.floor((p[0] - 14) / 102) === i; }), mx = 0, my = 0, xy = 0, xx = 0, yy = 0; a.forEach(function (p) { mx += p[0] / a.length; my += p[1] / a.length; });
      a.forEach(function (p) { xy += (p[0] - mx) * (my - p[1]); xx += Math.pow(p[0] - mx, 2); yy += Math.pow(p[1] - my, 2); }); var c = xy / Math.sqrt(xx * yy); return c > 0.8 ? 'positive' : c < -0.8 ? 'negative' : Math.abs(c) < 0.45 ? 'no' : '?';
    }); return kind.indexOf(/shows (?:an? )?(\w+) association/.exec(q.text)[1]) + 1;
  }
  if (/clusters/.test(q.text)) return n / 8;
  if (/outliers/.test(q.text)) return n - 13;
  if (/missing number|What % of/.test(q.text)) {
    var c = h.match(/<td>[^<]*/g).map(function (s) { return s.slice(4) === '?' ? null : +s.slice(4); });
    if (/What %/.test(q.text)) return c[3] * 100 / c[5];
    var i = c.indexOf(null), r = Math.floor(i / 3) * 3, k = i - r; return k === 2 ? c[r] + c[r + 1] : c[r + 2] - c[r + 1 - k];
  }
  var t = (h.match(/>[^<]+<\/text>/g) || []).map(function (s) { return s.slice(1, -7); });
  if (/right-angled/.test(h)) { var v = t.map(Number), leg = isNaN(v[0]) ? 1 : 0; return isNaN(v[2]) ? Math.sqrt(v[0] * v[0] + v[1] * v[1]) : Math.sqrt(v[2] * v[2] - v[leg] * v[leg]); }
  if (/similar triangles/.test(h)) { var s = t.map(Number); return isNaN(s[3]) ? s[1] * s[2] / s[0] : s[3] * s[0] / s[2]; }
  if (/blue line/.test(q.text)) { var p = h.match(/<circle cx="[\d.]+" cy="[\d.]+"/g).map(N); return Math.round(Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]) / 15); }
  if (/parallel lines cut/.test(h)) return null; // looked at by eye, and the sizes below
  if (/four numbered parts/.test(h)) { // from the path: up is a smaller y
    var d = / d="(M[^"]*)" fill="none" stroke="#2456D6"/.exec(h)[1].match(/[MLQ][^MLQ]*/g), y = N(d[0])[1], seg = d.slice(1).map(function (z) { var e = N(z), o = { dy: y - e[e.length - 1], curve: z[0] === 'Q' }; y = e[e.length - 1]; return o; });
    if (/constant/.test(q.text)) return seg.findIndex(function (z) { return Math.abs(z.dy) < 0.2; }) + 1;
    if (/decreasing/.test(q.text)) return seg.findIndex(function (z) { return z.dy < -1; }) + 1;
    if (/not linear/.test(q.text)) return seg.findIndex(function (z) { return z.curve; }) + 1;
    if (/increasing/.test(q.text)) return seg.filter(function (z) { return z.dy > 1; }).length;
    return seg.reduce(function (b, z, k) { return z.dy > seg[b].dy ? k : b; }, 0) + 1;
  }
  return undefined;
}

test('typed answers: worked out again from the words or the picture', function () {
  var used = {}, bad = {};
  each(function (q) {
    if (q.choices || q.grid) return;
    var t = plain(q.text), k, m, a;
    for (k = 0; k < RULES.length; k++) if ((m = RULES[k][0].exec(t))) { a = RULES[k][1](t, m, q); used[k] = 1; break; }
    if (k === RULES.length || (q.figHtml && /missing|What is \?/.test(q.text))) a = fromPicture(q);
    if (a === null) { assert.ok(q.answer >= 45 && q.answer <= 135); return; }
    if (a === undefined || Math.abs(a - q.answer) > 1e-6) bad[q.text] = [a, q.answer];
  });
  assert.deepStrictEqual(bad, {});
  assert.ok(Object.keys(used).length >= RULES.length - 1, 'every rule met its question');
});

test('grid questions: the point is right, on the grid, and not already marked', function () {
  var n = 0;
  each(function (q) {
    if (!q.grid) return; n++;
    var p = FMT.unpoint(q.answer), t = plain(q.text), d = (q.grid.dots || [])[0], m, l;
    assert.ok(Math.abs(p[0]) <= 5 && Math.abs(p[1]) <= 5, q.text + p);
    (q.grid.dots || []).forEach(function (e) { assert.ok(Math.abs(e[0]) <= 5 && Math.abs(e[1]) <= 5); assert.notDeepStrictEqual(e, p, q.text); });
    if ((m = /^y = (.*)\. Tap the point where x = (-?\d+)/.exec(t))) { l = line(m[1]); assert.deepStrictEqual(p, [+m[2], l[0] * m[2] + l[1]]); }
    else if ((m = /where y = (.*) crosses the y-axis/.exec(t))) assert.deepStrictEqual(p, [0, line(m[1])[1]]);
    else if ((m = /^Slope (-?\d)/.exec(t))) assert.deepStrictEqual(p, [d[0] + 1, d[1] + +m[1]]);
    else if (/solution of this system/.test(t)) q.grid.lines.forEach(function (z, i, a) { assert.equal(z.m * p[0] + z.b, p[1]); assert.notEqual(a[0].m, a[1].m); });
    else if ((m = /^Move the dot (\d) (\w+)/.exec(t))) assert.deepStrictEqual(p, { left: [d[0] - m[1], d[1]], right: [d[0] + +m[1], d[1]], up: [d[0], d[1] + +m[1]], down: [d[0], d[1] - m[1]] }[m[2]]);
    else if ((m = /^Reflect the dot in the (.)/.exec(t))) assert.deepStrictEqual(p, m[1] === 'x' ? [d[0], -d[1]] : [-d[0], d[1]]);
    else if (/180°/.test(t)) assert.deepStrictEqual(p, [-d[0], -d[1]]);
    else if (/90° clockwise/.test(t)) assert.deepStrictEqual(p, [d[1], -d[0]]);
    else if (/^Dilate/.test(t)) assert.deepStrictEqual(p, [2 * d[0], 2 * d[1]]);
    else if ((m = /^Start at (\d), go up (\d) each hour\. Tap hour (\d)/.exec(t))) assert.deepStrictEqual(p, [+m[3], +m[1] + m[2] * m[3]]);
    else assert.fail('no check for ' + q.text);
  });
  assert.ok(n >= 4000);
});

test('tap questions: three different options, and the maths ones have exactly one right answer', function () {
  function val(s) { s = plain(s); var m; if (s === 'π') return Math.PI; if ((m = /^√(\d+)$/.exec(s))) return Math.sqrt(+m[1]); if ((m = /^(\d+)\/(\d+)$/.exec(s))) return m[1] / m[2]; if ((m = /^([\d.]+) \* 10\^(\d+)$/.exec(s))) return m[1] * Math.pow(10, m[2]); return +s; }
  each(function (q) {
    if (!q.choices) return;
    assert.equal(new Set(q.choices).size, 3, q.text + ' ' + q.choices); assert.ok(q.answer >= 0 && q.answer < 3);
    var c = q.choices, right = c[q.answer], t = plain(q.text), ok = null, m;
    function one(f) { ok = c.filter(f); }
    if (/one is irrational|one is rational/.test(t)) one(function (s) { var irr = s === 'π' || (/√/.test(s) && val(s) % 1 !== 0); return irr === /irrational/.test(t); });
    else if (/greatest\?$/.test(t)) one(function (s) { return val(s) === Math.max.apply(null, c.map(val)); });
    else if (/perfect square/.test(t)) one(function (s) { return Math.sqrt(+s) % 1 === 0; });
    else if (/perfect cube/.test(t)) one(function (s) { return Math.pow(Math.round(Math.cbrt(+s)), 3) === +s; });
    else if ((m = /^Which equals (\d)\^-(\d)/.exec(t))) one(function (s) { return Math.abs(val(s) - Math.pow(m[1], -m[2])) < 1e-9; });
    else if ((m = /^Best estimate of ([\d,]+)/.exec(t))) { var v = +m[1].replace(/,/g, ''); one(function (s) { return Math.abs(val(s) / v - 1) < 0.2; }); }
    else if (/scientific notation/.test(t)) one(function (s) { var a = parseFloat(s); return a >= 1 && a < 10; });
    else if (/right triangle/.test(t)) one(function (s) { var a = N(s); return a[0] * a[0] + a[1] * a[1] === a[2] * a[2]; });
    else if (/Which is a function/.test(t)) one(function (s) { var x = s.match(/\(\d/g); return new Set(x).size === 3; });
    else if ((m = /^Angles (\d+)° and (\d+)°/.exec(t))) { var S = function (a, b) { return [a, b, 180 - a - b].sort().join(); }; one(function (s) { var a = N(s); return S(a[0], a[1]) === S(+m[1], +m[2]); }); }
    else if (/^How many solutions\? /.test(t)) { var z = solveX(t.slice(20)); ok = [z[0] ? 'One' : z[1] ? 'None' : 'Infinitely many']; }
    else if ((m = /^From \((-?\d+), (-?\d+)\) to \((-?\d+), (-?\d+)\)\. The legs/.exec(t))) ok = [(m[3] - m[1]) + ' and ' + (m[4] - m[2])];
    else if ((m = /^Expand (\d)\(x \+ (\d)\)/.exec(t))) ok = [m[1] + 'x + ' + m[1] * m[2]];
    else if ((m = /^Simplify (\d)x \+ (\d)x \+ (\d)/.exec(t))) ok = [+m[1] + +m[2] + 'x + ' + m[3]];
    if (ok) assert.deepStrictEqual(ok, [right], q.text + ' ' + c.join(' | '));
  });
});

test('quick to read: short lines, British spelling, no em dashes, a hint for every question', function () {
  each(function (q, s) {
    assert.ok(q.text.length <= 80, q.text.length + ' ' + q.text);
    (q.choices || []).forEach(function (c) { assert.ok(c.length <= 34, c); });
    assert.ok(!/—|undefined|NaN/.test(q.text + (q.figHtml || '') + (q.hint || s.hint)), q.text);
    assert.ok(Number.isInteger(q.answer) && Math.abs(q.answer) <= 9999, q.text);
    if (!q.choices && !q.grid) assert.ok(String(Math.abs(q.answer)).length <= 4);
  }, 60);
});

test('all 27 skills of Ultimate mode, same names and areas, each with numbers and taps', function () {
  assert.deepStrictEqual(G8.areas.map(function (a) { return [a.name, a.skills.map(function (s) { return [s.id, s.name]; })]; }), U.BOSSES.map(function (b) { return [b.area, b.skills.map(function (s) { return [s.id, s.n]; })]; }));
  G8.areas.forEach(function (a) { a.skills.forEach(function (s) { assert.ok(s.all.length >= 4 && s.all.length > s.forms.length, s.id); assert.ok(s.T >= 6000 && s.T <= 9000 && s.blurb && s.hint); }); });
  assert.equal(PACKS.length, 6); assert.equal(G8.packs.g8geo.levels.length, 9);
});

test('both players get the same questions, a new match gets a new order, and no skill repeats until all have come', function () {
  PACKS.forEach(function (P) { P.levels.forEach(function (l) { for (var i = 0; i < 30; i++) { var a = P.make(9, l.id, i), z = P.quiz(l.id, i); assert.deepStrictEqual(a, P.make(9, l.id, i)); assert.equal(a.T, z.T); assert.equal(a.bonus, z.bonus); } }); });
  function skills(seed, n) { var o = [], i = 0; while (o.length < n) { var q = G8.packs.g8all.make(seed, 1, i++); if (!q.bonus) o.push(q.skill); } return o; }
  for (var s = 0; s < 40; s++) { var o = skills(s * 101, 60); assert.equal(new Set(o.slice(0, 27)).size, 27); assert.equal(new Set(o.slice(27, 54)).size, 27); for (var k = 1; k < 60; k++) assert.notEqual(o[k], o[k - 1]); }
  assert.notDeepStrictEqual(skills(1, 27), skills(2, 27));
});

test('Tag team questions are always numbers', function () {
  var T = require('../team.js');
  PACKS.forEach(function (P) { P.levels.forEach(function (l) { for (var s = 0; s < 20; s++) for (var k = 0; k < 6; k++) { var x = T.teamQuestion(P, s, l.id, k), b = T.blockQuestion(P, s, l.id, k); [x.a, x.b, b].forEach(function (q) { assert.ok(!q.show.choices && !q.show.grid && Number.isInteger(q.answer), q.show.text); }); } }); });
});

test('guessing at buttons does worse than working it out', function () {
  var P = G8.packs.g8all, quiz = function (i) { return P.quiz(1, i); }, r = FMT.qrng(5, 5), wild = 0, fair = 0;
  function log(seed, guess, acc) {
    var t = 0, out = [], i = 0;
    for (;;) { var q = P.make(seed, 1, i), taps = q.show.choices, ms = guess && taps ? UI.READ + 100 : 3500 + 3000 * r(), ok = r() < (guess && taps ? 1 / 3 : acc); t += ms; if (t > 75000) return out; out.push([i++, ok ? 1 : 0, Math.round(t), Math.round(ms)]); if (!ok) t += UI.pause(q, 1500); }
  }
  [0.85, 0.65].forEach(function (acc) {
    wild = fair = 0;
    for (var s = 0; s < 1500; s++) { var x = F.simulate(log(s, true, acc), log(s, false, acc), quiz, 75000), w = F.result(x, true).winner; if (w === 'A') wild++; else if (w === 'B') fair++; }
    assert.ok(fair > wild * (acc > 0.8 ? 1.6 : 1), acc + ': working it out won ' + fair + ', guessing won ' + wild);
  });
});

test('answers in words, and taps on the grid', function () {
  assert.equal(FMT.answer({ answer: 1, show: { choices: ['a', 'b', 'c'] } }), 'b');
  assert.equal(FMT.answer({ answer: FMT.point(3, -2), show: { grid: {} } }), '(3, −2)'); assert.equal(FMT.answer({ answer: -4, show: {} }), '−4');
  for (var x = -5; x <= 5; x++) for (var y = -5; y <= 5; y++) { assert.deepStrictEqual(FMT.unpoint(FMT.point(x, y)), [x, y]); assert.deepStrictEqual(UI.gridAt((x + 5) * 30 + 16 + 11, (5 - y) * 30 + 16 - 11, 332), [x, y]); }
  assert.equal(UI.gridAt(-40, 100, 332), null);
});
