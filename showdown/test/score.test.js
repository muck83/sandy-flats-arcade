var test = require('node:test'), assert = require('node:assert');
var L = require('./lib.js').L;

test('step points: 100 plus a speed bonus that runs out over 10 s', function () {
  assert.strictEqual(L.stepPoints(0, true), 150);
  assert.strictEqual(L.stepPoints(5000, true), 125);
  assert.strictEqual(L.stepPoints(12000, true), 100);
  assert.strictEqual(L.stepPoints(1000, false), 0);
  assert.strictEqual(L.CLEAN_BONUS, 100);
  assert.strictEqual(L.LOCK_MS, 3000);
});

test('match winner: points, then time', function () {
  assert.strictEqual(L.matchWinner({ pts: 500, ms: 9 }, { pts: 400, ms: 1 }), 'a');
  assert.strictEqual(L.matchWinner({ pts: 400, ms: 9 }, { pts: 400, ms: 5 }), 'b');
  assert.strictEqual(L.matchWinner({ pts: 400, ms: 5 }, { pts: 400, ms: 5 }), 'a');
  assert.strictEqual(L.matchWinner(null, { pts: 10, ms: 5 }), 'b');
});

test('bot plan: one entry per step, sensible times, some mistakes', function () {
  var p = L.botPlan(4, 'two', 3), wrong = 0, steps = 0;
  p.forEach(function (eq) { eq.forEach(function (s) { steps++; if (!s.ok) wrong++; assert.ok(s.ms >= 4000 && s.ms <= 8000, s.ms); }); });
  assert.strictEqual(p.length, 3);
  var many = 0, bad = 0; for (var i = 1; i < 60; i++) L.botPlan(i, 'both', 3).forEach(function (eq) { eq.forEach(function (s) { many++; if (!s.ok) bad++; assert.ok(s.ms >= 5000 && s.ms <= 10000); }); });
  assert.ok(bad / many > 0.08 && bad / many < 0.25, bad / many);
  assert.deepStrictEqual(L.botPlan(4, 'two', 3), p);
});
