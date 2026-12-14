'use strict';
var test = require('node:test');
var assert = require('node:assert');
var P = require('../packs/functions.js');

var M = '−';
var EMDASH = String.fromCharCode(0x2014);
var FORM_SEQ = ['equation', 'table', 'graph'];

function each(fn, seeds, upto) {
  for (var level = 1; level <= 3; level++) for (var s = 0; s < (seeds || 300); s++) for (var i = 0; i < (upto || 36); i++) fn(P.make(s, level, i), level, i);
}
function num(s) { return parseInt(s.replace(M, '-'), 10); }

test('forms rotate and quiz matches make', function () {
  each(function (q, level, i) {
    var z = P.quiz(level, i);
    assert.strictEqual(q.form, FORM_SEQ[i % 3]);
    assert.strictEqual(q.form, z.form);
    assert.strictEqual(q.bonus, z.bonus);
    assert.strictEqual(q.T, z.T);
  }, 50, 41);
  assert.deepStrictEqual([0, 1, 2].map(function (i) { return P.quiz(1, i).form; }), FORM_SEQ);
});

test('no word problems remain', function () {
  assert.strictEqual(P.START_WORDS, undefined);
  each(function (q) { assert.ok(FORM_SEQ.indexOf(q.form) >= 0); }, 20);
});

test('same seed same question, different seeds differ', function () {
  assert.deepStrictEqual(P.make(7, 2, 5), P.make(7, 2, 5));
  for (var i = 0; i < 6; i++) {
    var diff = 0;
    for (var s = 0; s < 100; s++) if (JSON.stringify(P.make(s, 2, 8 + i).show) !== JSON.stringify(P.make(s + 1, 2, 8 + i).show)) diff++;
    assert.ok(diff >= 60, 'question ' + (8 + i) + ' differs for ' + diff);
  }
});

test('T is quick: 5 s to read, 6 s for two steps, 3 s more for a bonus', function () {
  for (var level = 1; level <= 3; level++) for (var i = 0; i < 60; i++) {
    var z = P.quiz(level, i), two = level === 3 && z.form !== 'graph';
    assert.strictEqual(z.T, 5000 + (two ? 1000 : 0) + (z.bonus ? 3000 : 0), level + ' ' + i);
  }
  assert.strictEqual(P.quiz(1, 0).T, 5000);
  assert.strictEqual(P.quiz(3, 0).T, 6000);
  assert.strictEqual(P.quiz(1, 2).T, 8000);
});

test('answers check a second way from the shown text', function () {
  each(function (q) {
    assert.strictEqual(q.answer, q.check2, JSON.stringify(q.show));
    assert.ok(Number.isInteger(q.answer), JSON.stringify(q.show));
    assert.ok(Math.abs(q.answer) <= 25, JSON.stringify(q.show));
  }, 1000, 24);
});

test('question text is short, plain and British', function () {
  var seen = {};
  each(function (q) {
    var t = q.show.text;
    assert.ok(t.split(/\s+/).length <= 12, t);
    assert.ok(t.indexOf('-') < 0 || /y-axis/.test(t), t);
    assert.ok(t.replace('y-axis', '').indexOf('-') < 0 && t.indexOf(EMDASH) < 0, t);
    assert.ok(!/(^|[^0-9])1x/.test(t) && !/\+ 0\b/.test(t) && !/− 0\b/.test(t) && !/\+ −|\+ \(|− −/.test(t), t);
    seen[q.form + ':' + t.replace(/f\(x\) = [^.]*\./, 'RULE.').replace(/−?\d+/g, 'N')] = true;
  }, 200);
  [
    'equation:RULE. Find f(N).', 'equation:RULE. Which x gives f(x) = N?',
    'equation:RULE. What is the rate of change?', 'equation:RULE. What is the start value, f(N)?',
    'table:Find the missing value of f(x).', 'table:Which x gives f(x) = N?',
    'table:How much does f(x) change when x goes up N?', 'table:What is f(N)?',
    'graph:Find f(N).', 'graph:Which x gives f(x) = N?', 'graph:What is the slope?',
    'graph:It crosses the y-axis at y = ?'
  ].forEach(function (k) { assert.ok(seen[k], 'never seen ' + k); });
});

test('level 1 reads an output: small inputs, one step rules, read straight off the table and graph', function () {
  each(function (q, level) {
    if (level !== 1) return;
    if (q.form === 'equation') {
      var m = /^f\(x\) = (\d*)x(?: \+ (\d+))?\. (.*)$/.exec(q.show.text);
      assert.ok(m, q.show.text);
      var slope = m[1] === '' ? 1 : +m[1], b = m[2] ? +m[2] : 0;
      assert.ok((slope === 1 && b >= 1 && b <= 5) || (slope >= 2 && slope <= 3 && b === 0), q.show.text);
      var x = q.bonus ? q.answer : num(/\((\d+)\)/.exec(m[3])[1]);
      assert.ok(x >= 0 && x <= 5, q.show.text);
    } else if (q.form === 'table') {
      var t = q.show.table;
      assert.strictEqual(t.x.length, 4);
      for (var k = 1; k < 4; k++) assert.strictEqual(t.x[k] - t.x[k - 1], 1);
      assert.ok(t.x[0] >= 0 && t.x[3] <= 5);
      if (q.bonus) assert.ok(t.y.every(function (v) { return typeof v === 'number'; }) && t.x.indexOf(q.answer) >= 0);
      else { var j = t.y.indexOf('?'); assert.ok(j === 1 || j === 2, 'missing value is in the middle'); }
    } else {
      var g = q.show.graph, asked = q.bonus ? null : num(/\((−?\d+)\)/.exec(q.show.text)[1]);
      if (q.bonus) assert.ok(g.pts.some(function (p) { return p[0] === q.answer; }));
      else assert.ok(g.pts.some(function (p) { return p[0] === asked && p[1] === q.answer; }), 'asked point is a dot');
      assert.ok(g.pts.length >= 3 && g.pts.length <= 4);
    }
  }, 300, 30);
});

test('level 2 asks rate of change and start value', function () {
  var kinds = {}, negBonus = 0, bonusN = 0;
  each(function (q, level) {
    if (level !== 2) return;
    kinds[q.kind] = true;
    assert.ok(q.kind === 'rate' || q.kind === 'start');
    if (q.kind === 'rate') assert.ok(Math.abs(q.answer) >= 1 && Math.abs(q.answer) <= 4, q.show.text);
    if (q.kind === 'start') assert.ok(q.answer !== 0 && Math.abs(q.answer) <= 6, q.show.text);
    if (q.bonus) { bonusN++; assert.strictEqual(q.kind, 'rate'); if (q.answer < 0) negBonus++; }
    else if (q.kind === 'rate') assert.ok(q.answer > 0, 'only the bonus asks for a negative rate: ' + q.show.text);
    if (q.form === 'table') {
      var t = q.show.table;
      t.x.forEach(function (v, k) { assert.strictEqual(typeof t.y[k], 'number'); if (k) assert.strictEqual(v - t.x[k - 1], 1); });
      if (q.kind === 'start') assert.ok(t.x[0] === 0 || t.x[0] === 1, 'f(0) is shown or one step back');
    }
  }, 300, 36);
  assert.ok(kinds.rate && kinds.start);
  assert.strictEqual(negBonus, bonusN, 'every level 2 bonus is a negative rate');
});

test('level 3 mixes: two-step rules, steps of 2 in tables, negative slopes on graphs', function () {
  var seen = {};
  each(function (q, level) {
    if (level !== 3) return;
    seen[q.form + q.kind + (q.bonus ? 'B' : '')] = true;
    if (q.form === 'equation') {
      var x = q.bonus ? q.answer : num(/\((−?\d+)\)/.exec(q.show.text)[1]);
      assert.ok(x !== 0 && Math.abs(x) <= 3, q.show.text);
      var m = /^f\(x\) = (−?)(\d+)x/.exec(q.show.text);
      assert.ok(+m[2] >= 2 && +m[2] <= 4, q.show.text);
    } else if (q.form === 'table') {
      var t = q.show.table;
      assert.strictEqual(t.x.length, 3);
      t.x.forEach(function (v, k) { assert.strictEqual(typeof t.y[k], 'number'); if (k) assert.strictEqual(v - t.x[k - 1], 2); });
      if (q.kind === 'rate') assert.strictEqual(t.y[1] - t.y[0], 2 * q.answer);
      else assert.strictEqual(t.x[0], 2);
    } else {
      assert.ok(q.show.graph.m < 0, 'negative slopes');
    }
  }, 300, 36);
  assert.ok(seen.equationevalB === undefined && seen.equationinvB && seen.equationeval && seen.tablerate && seen.tablestartB);
  assert.ok(seen.graphrate && seen.graphstartB);
});

test('graph dots sit on the line inside the -6..6 grid', function () {
  var n = 0;
  each(function (q) {
    if (q.form !== 'graph') return;
    var g = q.show.graph;
    g.pts.forEach(function (p) {
      assert.ok(Math.abs(p[0]) <= 5 && Math.abs(p[1]) <= 6, JSON.stringify(g));
      assert.strictEqual(p[1], g.m * p[0] + g.b);
    });
    assert.ok(g.pts.length >= 2);
    assert.ok(Math.abs(g.b) <= 6, 'y-axis crossing is inside the grid');
    if (/crosses?/.test(q.show.text)) assert.ok(g.pts.every(function (p) { return p[0] !== 0; }), 'the crossing is not marked');
    n++;
  }, 300, 30);
  assert.ok(n > 0);
});

test('table values stay within x -6..6 and each table is a straight rule', function () {
  each(function (q) {
    if (q.form !== 'table') return;
    var t = q.show.table;
    t.x.forEach(function (v) { assert.ok(Math.abs(v) <= 6, JSON.stringify(t)); });
    var known = [];
    t.y.forEach(function (v, k) { if (typeof v === 'number') known.push([t.x[k], v]); });
    var m = (known[1][1] - known[0][1]) / (known[1][0] - known[0][0]);
    known.forEach(function (c) { assert.strictEqual((c[1] - known[0][1]) / (c[0] - known[0][0]) || m, m); });
  }, 200, 30);
});

test('forms and bonuses are balanced within every run of 12', function () {
  for (var level = 1; level <= 3; level++) for (var g = 0; g < 50; g++) {
    var c = {}, total = 0;
    for (var i = g * 12; i < g * 12 + 12; i++) {
      var z = P.quiz(level, i);
      if (z.bonus) { c[z.form] = (c[z.form] || 0) + 1; total++; }
    }
    assert.strictEqual(total, 3);
    assert.deepStrictEqual(c, { equation: 1, table: 1, graph: 1 }, 'run ' + g);
  }
  assert.ok(!P.quiz(1, 0).bonus && !P.quiz(1, 1).bonus);
  var prev = false;
  for (i = 0; i < 800; i++) { var b = P.quiz(1, i).bonus; assert.ok(!(b && prev), 'two in a row at ' + i); prev = b; }
});

test('bonus about 1 in 4, and it is a function of i only', function () {
  var b = 0, n = 0;
  for (var i = 0; i < 4000; i++) { n++; if (P.quiz(1, i).bonus) b++; }
  assert.ok(b / n > 0.23 && b / n < 0.27, 'share ' + b / n);
  for (var level = 1; level <= 3; level++) assert.strictEqual(P.make(3, level, 9).bonus, P.quiz(level, 9).bonus);
});

test('hints are one short idea, shown for a sign slip only', function () {
  var rate = P.make(1, 2, 2);   // a level 2 bonus: a negative rate
  assert.strictEqual(rate.kind, 'rate');
  assert.strictEqual(P.hint(rate, -rate.answer), 'Rate of change: how much f(x) changes when x goes up 1.');
  assert.strictEqual(P.hint({ form: 'graph', kind: 'start', answer: 3 }, -3), 'The start value is f(0), where the line crosses the y-axis.');
  assert.strictEqual(P.hint({ form: 'equation', kind: 'eval', answer: 5 }, -5), 'Multiply first, then add or subtract.');
  assert.strictEqual(P.hint({ form: 'equation', kind: 'inv', bonus: true, answer: 2 }, -2), 'Undo the steps in reverse order.');
  assert.strictEqual(P.hint({ form: 'table', kind: 'inv', bonus: true, answer: 2 }, -2), 'Find that f(x) value, then read its x.');
  assert.strictEqual(P.hint({ form: 'table', kind: 'read', answer: 5 }, -5), 'Read the value straight from the table or graph.');
  assert.strictEqual(P.hint({ form: 'equation', kind: 'eval', answer: 5 }, 4), '');
  assert.strictEqual(P.hint({ form: 'equation', kind: 'eval', answer: 0 }, 0), '');
  assert.strictEqual(P.hint({ form: 'equation', answer: 5 }, -5), 'Multiply first, then add or subtract.');
});
