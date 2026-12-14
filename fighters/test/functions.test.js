'use strict';
var test = require('node:test');
var assert = require('node:assert');
var P = require('../packs/functions.js');

var M = '−';
var EMDASH = String.fromCharCode(0x2014);
var FORM_SEQ = ['equation', 'table', 'graph', 'word'];

test('forms rotate and quiz matches make', function () {
  for (var level = 1; level <= 3; level++) {
    for (var s = 0; s < 200; s++) {
      for (var i = 0; i <= 40; i++) {
        var q = P.make(s, level, i), z = P.quiz(level, i);
        assert.strictEqual(q.form, FORM_SEQ[(i + Math.floor(i / 4)) % 4]);
        assert.strictEqual(q.form, z.form);
        assert.strictEqual(q.bonus, z.bonus);
        assert.strictEqual(q.T, z.T);
      }
    }
  }
  assert.deepStrictEqual([0, 1, 2, 3].map(function (i) { return P.quiz(1, i).form; }), FORM_SEQ);
});

test('same seed same question', function () {
  assert.deepStrictEqual(P.make(7, 2, 5), P.make(7, 2, 5));
  for (var i = 0; i < 4; i++) {
    var diff = 0;
    for (var s = 0; s < 100; s++) if (JSON.stringify(P.make(s, 2, 8 + i).show) !== JSON.stringify(P.make(s + 1, 2, 8 + i).show)) diff++;
    assert.ok(diff >= 80, 'form ' + i + ' differs for ' + diff);
  }
});

test('T by form', function () {
  var base = { equation: 6000, table: 5000, graph: 7000, word: 10000 };
  var seenBonus = {};
  for (var level = 1; level <= 3; level++) for (var i = 0; i < 60; i++) {
    var z = P.quiz(level, i);
    assert.strictEqual(z.T, base[z.form] + (z.bonus ? 3000 : 0));
    if (z.bonus) seenBonus[z.form] = z.T;
  }
  assert.strictEqual(P.quiz(1, 0).T, 6000);
  assert.strictEqual(P.quiz(1, 3).T, 10000);
  assert.ok(Object.keys(seenBonus).length === 4);
  assert.strictEqual(seenBonus.equation, 9000);
});

test('bonus reaches every form', function () {
  for (var level = 1; level <= 3; level++) {
    var forms = {};
    for (var i = 0; i < 400; i++) if (P.quiz(level, i).bonus) forms[P.quiz(level, i).form] = true;
    assert.deepStrictEqual(Object.keys(forms).sort(), ['equation', 'graph', 'table', 'word']);
  }
});

test('answers check a second way', function () {
  for (var level = 1; level <= 3; level++) {
    for (var s = 0; s < 2000; s++) {
      for (var i = 0; i <= 23; i++) {
        var q = P.make(s, level, i);
        assert.strictEqual(q.answer, q.check2, JSON.stringify(q.show));
        assert.ok(Number.isInteger(q.answer), JSON.stringify(q.show));
        assert.ok(Math.abs(q.answer) <= 100, JSON.stringify(q.show));
      }
    }
  }
});

test('graph points fit the grid', function () {
  var n = 0;
  for (var level = 1; level <= 3; level++) for (var s = 0; s < 500; s++) for (var i = 0; i < 40; i++) {
    var q = P.make(s, level, i), g = q.show.graph;
    if (q.form !== 'graph') continue;
    assert.ok(g.pts.length >= 3 && g.pts.length <= 4);
    g.pts.forEach(function (p) {
      assert.ok(Math.abs(p[0]) <= 10 && Math.abs(p[1]) <= 10, JSON.stringify(g));
      assert.strictEqual(p[1], g.m * p[0] + g.b);
    });
    var asked = /(−?\d+)[).?]/.exec(q.show.text), x = q.bonus ? q.answer : parseInt(asked[1].replace(M, '-'), 10);
    assert.ok(Math.abs(x) <= 10 && Math.abs(g.m * x + g.b) <= 10, q.show.text);
    if (level === 3) assert.strictEqual(x, g.pts[g.pts.length - 1][0] + 1);
    else assert.ok(g.pts.every(function (p) { return p[0] !== x; }));
    n++;
  }
  assert.ok(n > 0);
});

test('table cells are numbers except the asked one', function () {
  for (var level = 1; level <= 3; level++) for (var s = 0; s < 300; s++) for (var i = 0; i < 40; i++) {
    var q = P.make(s, level, i), t = q.show.table;
    if (q.form !== 'table') continue;
    assert.strictEqual(t.x.length, 4);
    assert.strictEqual(t.y.length, 4);
    // ordinary tables count up by 1; a bonus table skips (steps of 2 or 3)
    for (var k = 1; k < 4; k++) if (typeof t.x[k] === 'number' && typeof t.x[k - 1] === 'number') {
      if (!q.bonus) assert.strictEqual(t.x[k] - t.x[k - 1], 1);
      else assert.ok(t.x[k] - t.x[k - 1] >= 2, JSON.stringify(t));
    }
    var qs = t.y.filter(function (v) { return v === '?'; }).length + t.x.filter(function (v) { return v === '?'; }).length;
    assert.strictEqual(qs, level === 3 ? 0 : 1);
    t.y.forEach(function (v) { assert.ok(v === '?' || typeof v === 'number'); });
    if (!q.bonus) t.x.forEach(function (v) { assert.strictEqual(typeof v, 'number'); });
  }
});

test('level 3 extends the pattern', function () {
  for (var level = 1; level <= 3; level++) for (var s = 0; s < 300; s++) for (var i = 0; i < 40; i++) {
    var q = P.make(s, level, i), t = q.show.table;
    if (q.form !== 'table') continue;
    if (level === 3) {
      var x = q.bonus ? q.answer : parseInt(/when x = (−?\d+)\./.exec(q.show.text)[1].replace(M, '-'), 10);
      assert.ok(t.x.indexOf(x) < 0, q.show.text);
      assert.ok(x > t.x[3] && x <= 10);
    } else if (!q.bonus) {
      var j = t.y.indexOf('?');
      assert.ok(j >= 0);
      assert.strictEqual(q.answer, q.check2);
    } else {
      assert.ok(t.x.indexOf('?') >= 0);
    }
  }
});

test('bonus table x rows are never four consecutive integers', function () {
  var n = 0;
  for (var level = 1; level <= 3; level++) for (var s = 0; s < 400; s++) for (var i = 0; i < 40; i++) {
    var q = P.make(s, level, i);
    if (q.form !== 'table' || !q.bonus) continue;
    var xs = q.show.table.x.map(function (v) { return v === '?' ? q.answer : v; });   // the row with the gap filled in
    var d = [xs[1] - xs[0], xs[2] - xs[1], xs[3] - xs[2]];
    assert.ok(d[0] >= 2 && d[0] === d[1] && d[1] === d[2], JSON.stringify(xs));
    xs.forEach(function (v) { assert.ok(Math.abs(v) <= 10, JSON.stringify(xs)); });
    n++;
  }
  assert.ok(n > 0);
});

test('table and graph wording uses f(x)', function () {
  var seen = {};
  for (var level = 1; level <= 3; level++) for (var s = 0; s < 100; s++) for (var i = 0; i < 40; i++) {
    var q = P.make(s, level, i);
    if (q.form !== 'table') continue;
    assert.ok(!/\by\b/.test(q.show.text), q.show.text);
    seen[q.show.text.replace(/−?\d+/, 'N')] = true;
  }
  assert.ok(seen['Find the missing value of f(x).'] && seen['Find the missing value of x.']);
  assert.ok(seen['Extend the pattern. Find f(x) when x = N.'] && seen['Extend the pattern. Which x gives f(x) = N?']);
});

test('level 3 graphs draw a segment across the marked points only', function () {
  var n = 0;
  for (var level = 1; level <= 3; level++) for (var s = 0; s < 300; s++) for (var i = 0; i < 40; i++) {
    var q = P.make(s, level, i);
    if (q.form !== 'graph') continue;
    var g = q.show.graph, xs = g.pts.map(function (p) { return p[0]; });
    if (level === 3) {
      assert.deepStrictEqual(g.seg, [Math.min.apply(null, xs), Math.max.apply(null, xs)]);
      n++;
    } else assert.strictEqual(g.seg, undefined);
  }
  assert.ok(n > 0);
});

test('forms and bonuses are balanced within every block', function () {
  // bonus slots land on each form equally often within every 16 questions
  for (var level = 1; level <= 3; level++) for (var g = 0; g < 50; g++) {
    var c = {}, total = 0;
    for (var i = g * 16; i < g * 16 + 16; i++) {
      var z = P.quiz(level, i);
      if (z.bonus) { c[z.form] = (c[z.form] || 0) + 1; total++; }
    }
    assert.strictEqual(total, 4);
    assert.deepStrictEqual(c, { equation: 1, table: 1, graph: 1, word: 1 }, 'run ' + g);
  }
  assert.ok(!P.quiz(1, 0).bonus && !P.quiz(1, 1).bonus);
  var prev = false;
  for (i = 0; i < 800; i++) { var b = P.quiz(1, i).bonus; assert.ok(!(b && prev), 'two in a row at ' + i); prev = b; }
});

test('equation text is tidy', function () {
  var seen = { oneX: false, negX: false };
  for (var level = 1; level <= 3; level++) for (var s = 0; s < 500; s++) for (var i = 0; i < 24; i++) {
    var q = P.make(s, level, i), texts = [q.show.text];
    texts.forEach(function (t) {
      assert.ok(!/(^|[^0-9])1x/.test(t), t);
      assert.ok(!/\+ 0\b/.test(t) && !/− 0\b/.test(t), t);
      assert.ok(!/\+ −|\+ \(|− −/.test(t), t);
      assert.ok(t.indexOf('-') < 0 && t.indexOf(EMDASH) < 0, t);
      assert.ok(!/\(−\d+\)\)/.test(t), t);
    });
    if (q.form === 'equation') {
      if (/= x/.test(q.show.text)) seen.oneX = true;
      if (/= −x/.test(q.show.text)) seen.negX = true;
    }
  }
  assert.ok(seen.oneX && seen.negX);
  assert.strictEqual(P.make(1, 2, 0).show.text.slice(0, 7), 'f(x) = ');
});

test('level rules', function () {
  var neg = 0, total = 0;
  for (var level = 1; level <= 3; level++) for (var s = 0; s < 1000; s++) {
    var q = P.make(s, level, 0), m = /^f\(x\) = (−?)(\d*)x(?: ([+−]) (\d+))?/.exec(q.show.text);
    var slope = (m[2] === '' ? 1 : parseInt(m[2], 10)), b = m[4] ? parseInt(m[4], 10) : 0;
    assert.ok(slope !== 0 && slope <= (level === 3 ? 7 : 5));
    if (level === 1) assert.ok((slope === 1 && !m[1] && b !== 0) || (b === 0 && slope >= 2), q.show.text);
    if (level === 2) assert.ok(b !== 0 && b <= 9, q.show.text);
    if (level === 3) { assert.ok(slope >= 2 && b <= 12, q.show.text); total++; if (m[1]) neg++; }
  }
  assert.ok(neg / total >= 1 / 3, 'negative slopes ' + neg / total);
});

var STARTS = P.START_WORDS;
function sentences(t) { return t.split(/(?<=[.?])\s+/); }

test('word problems use no names', function () {
  var seenTpl = {};
  for (var level = 1; level <= 3; level++) for (var s = 0; s < 600; s++) for (var i = 0; i < 40; i++) {
    var q = P.make(s, level, i);
    if (q.form !== 'word') continue;
    var parts = sentences(q.show.text);
    assert.strictEqual(parts.length, level === 3 ? 2 : 1, q.show.text);
    parts.forEach(function (sent) {
      var words = sent.split(/\s+/);
      assert.ok(STARTS.indexOf(words[0]) >= 0, 'start word in: ' + q.show.text);
      words.slice(1).forEach(function (w) { assert.ok(!/^[A-Z][a-z]+$/.test(w.replace(/[^A-Za-z]/g, '')), q.show.text); });
    });
    assert.ok(q.show.text.indexOf('-') < 0 && q.show.text.indexOf(EMDASH) < 0, q.show.text);
    seenTpl[q.show.text.split(' ').slice(0, 2).join(' ')] = true;
  }
  assert.ok(Object.keys(seenTpl).length >= 6, Object.keys(seenTpl).join('|'));
});

test('word sentences stay short', function () {
  var worst = { 1: 0, 2: 0, 3: 0 };
  for (var level = 1; level <= 3; level++) for (var s = 0; s < 600; s++) for (var i = 0; i < 40; i++) {
    var q = P.make(s, level, i);
    if (q.form !== 'word') continue;
    sentences(q.show.text).forEach(function (sent) {
      var n = sent.split(/\s+/).length;
      worst[level] = Math.max(worst[level], n);
      assert.ok(n <= (level === 3 ? 22 : 18), n + ' words: ' + sent);
    });
  }
  assert.ok(worst[1] > 0);
});

test('word contexts stay plausible', function () {
  var seen = {}, n = 0;
  for (var level = 1; level <= 3; level++) for (var s = 0; s < 1500; s++) for (var i = 0; i < 40; i++) {
    var q = P.make(s, level, i);
    if (q.form !== 'word') continue;
    var t = q.show.text, key = /^(A submarine|A diver|A miner|A lift|The temperature|Your balance)/.exec(t)[1];
    seen[key] = true;
    // the first signed number is the start; a bonus states the output, a forward question's output is the answer
    var nums = (t.match(/−?\d+/g) || []).map(function (v) { return parseInt(v.replace(M, '-'), 10); });
    var start = nums[0], end = q.bonus ? nums[nums.length - 1] : q.answer;
    if (/^A (submarine|diver|miner)/.test(t)) assert.ok(start <= 0 && end <= 0, t + ' => ' + end);
    if (key === 'The temperature') assert.ok(start >= -30 && start <= 40 && end >= -30 && end <= 40, t + ' => ' + end);
    if (key === 'Your balance') assert.ok(start >= -60 && start <= 200 && end >= -60 && end <= 200, t + ' => ' + end);
    if (/^A (miner|diver)/.test(t)) assert.ok(!/\bits\b|\bit\b/.test(t), t);
    if (key === 'A lift') assert.ok(start >= -5 && start <= 30 && end >= -5 && end <= 30, t + ' => ' + end);
    n++;
  }
  assert.ok(n > 0);
  assert.strictEqual(Object.keys(seen).length, 6);
});

test('word problems use units in words and have no hyphens', function () {
  for (var s = 0; s < 400; s++) {
    var t = P.make(s, 3, 3).show.text;
    assert.ok(t.indexOf('-') < 0 && t.indexOf(EMDASH) < 0, t);
    assert.ok(!/ 1 (metres|degrees|dollars|floors|minutes|hours|weeks|seconds)/.test(t), t);
  }
});

test('bonus about 1 in 4', function () {
  var b = 0, n = 0;
  for (var i = 0; i < 4000; i++) { n++; if (P.quiz(1, i).bonus) b++; }
  assert.ok(b / n > 0.21 && b / n < 0.29, 'share ' + b / n);
  for (var level = 1; level <= 3; level++) assert.strictEqual(P.make(3, level, 1 + 4 * 2).bonus, P.quiz(level, 9).bonus);
});

test('hints', function () {
  var tq = { form: 'table', answer: 5 }, eq = { form: 'equation', answer: 5 };
  assert.strictEqual(P.hint(tq, -5), 'Check the sign of the slope.');
  assert.strictEqual(P.hint({ form: 'graph', answer: 5 }, -5), 'Check the sign of the slope.');
  assert.strictEqual(P.hint(eq, -5), 'Multiply first, then add or subtract.');
  assert.strictEqual(P.hint({ form: 'word', answer: 5 }, -5), 'Multiply first, then add or subtract.');
  var bonusQ = { form: 'equation', bonus: true, answer: 2 };
  assert.strictEqual(P.hint(bonusQ, -2), 'Undo the steps in reverse order.');
  assert.strictEqual(P.hint({ form: 'table', bonus: true, answer: 2 }, -2), 'Undo the steps in reverse order.');
  assert.strictEqual(P.hint(eq, 4), '');
  assert.strictEqual(P.hint({ form: 'equation', answer: 0 }, 0), '');
});
