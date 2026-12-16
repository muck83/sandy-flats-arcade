'use strict';
var test = require('node:test');
var assert = require('node:assert');
var FMT = require('../packs/fmt.js');
var P = require('../packs/ratios.js');

var FORMS = {
  1: ['equiv', 'simplify', 'unit', 'share'],
  2: ['better', 'scale', 'recipe', 'missing'],
  3: ['pct', 'whatpct', 'change'],
  4: ['equiv', 'better', 'pct', 'change']
};
function each(fn, seeds, upto) {
  for (var level = 1; level <= 4; level++) for (var s = 0; s < (seeds || 300); s++) for (var i = 0; i < (upto || 32); i++) fn(P.make(s, level, i), level, i, s);
}

test('four levels with names and blurbs', function () {
  assert.strictEqual(P.id, 'ratios');
  assert.deepStrictEqual(P.levels.map(function (l) { return l.id; }), [1, 2, 3, 4]);
  P.levels.forEach(function (l) { assert.ok(l.name && l.blurb); });
});

test('same seed same question, and seeds differ', function () {
  assert.deepStrictEqual(P.make(7, 2, 5), P.make(7, 2, 5));
  var diff = 0;
  for (var s = 0; s < 100; s++) if (P.make(s, 3, 6).show.text !== P.make(s + 1, 3, 6).show.text) diff++;
  assert.ok(diff >= 60, 'only ' + diff + ' differ');
});

test('quiz matches make', function () {
  each(function (q, level, i) {
    var z = P.quiz(level, i);
    assert.strictEqual(q.form, z.form); assert.strictEqual(q.bonus, z.bonus); assert.strictEqual(q.T, z.T);
  }, 30);
});

test('friendly answers: whole numbers from 0 to 200, and the words give the same answer', function () {
  each(function (q) {
    assert.ok(Number.isInteger(q.answer), q.show.text + ' -> ' + q.answer);
    assert.ok(q.answer >= 0 && q.answer <= 200, q.show.text + ' -> ' + q.answer);
    assert.ok(Math.abs(q.check2 - q.answer) < 1e-9, q.show.text + ' -> ' + q.answer + ' vs ' + q.check2);
  });
});

test('friendly numbers in the question too', function () {
  each(function (q) {
    (q.show.text.match(/\d+/g) || []).map(Number).forEach(function (n) { assert.ok(n <= 200, q.show.text); });
    var pc = /(\d+)%/.exec(q.show.text);
    if (pc && !/\?%/.test(q.show.text)) assert.ok([5, 10, 20, 25, 30, 40, 50, 75].indexOf(+pc[1]) >= 0, q.show.text);
  });
});

test('each level uses its own forms, and a bonus about 1 in 4, never before question 2', function () {
  each(function (q, level, i) {
    if (q.bonus) { assert.ok(i >= 2); assert.strictEqual(q.form, 'bonus'); }
    else assert.ok(FORMS[level].indexOf(q.form) >= 0, level + ' ' + q.form);
  }, 5, 40);
  for (var level = 1; level <= 4; level++) {
    var b = 0; for (var i = 0; i < 40; i++) if (P.quiz(level, i).bonus) b++;
    assert.ok(b >= 8 && b <= 10, 'level ' + level + ': ' + b);
  }
});

test('timings: 5 to 7 s, 9 s for a bonus', function () {
  each(function (q) {
    if (q.bonus) assert.strictEqual(q.T, 9000);
    else assert.ok(q.T >= 5000 && q.T <= 7000, q.form + ' ' + q.T);
  }, 3, 40);
});

test('short text, no em dashes, British-friendly wording', function () {
  each(function (q) {
    assert.ok(q.show.text.length <= 70, q.show.text);
    assert.ok(q.show.text.indexOf(String.fromCharCode(0x2014)) < 0);
    assert.ok(q.show.text.indexOf('?') >= 0 || /=$/.test(q.show.text), q.show.text);
  });
  var src = require('fs').readFileSync(require('path').join(__dirname, '../packs/ratios.js'), 'utf8');
  assert.ok(src.indexOf(String.fromCharCode(0x2014)) < 0);
});

test('hints for the usual slips', function () {
  var q = { show: { text: 'A $40 game is 25% off. It now costs $?' }, answer: 30 };
  assert.match(P.hint(q, 10), /discount/);
  q = { show: { text: '60 goes up by 10%. It is now ?' }, answer: 66 };
  assert.match(P.hint(q, 6), /increase/);
  assert.strictEqual(P.hint(q, 66), '');
  q = { show: { text: 'Share 20 in the ratio 1 : 3. The bigger share is ?' }, answer: 15 };
  assert.ok(P.hint(q, 3));
});

test('works with the bot planner like the other packs', function () {
  var F = require('../logic.js');
  var plan = F.botPlan(42, 3, 1, P.quiz);
  assert.ok(Array.isArray(plan) && plan.length > 3);
  assert.strictEqual(FMT.isBonus(0, 4), false);
});
