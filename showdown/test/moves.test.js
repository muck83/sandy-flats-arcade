var test = require('node:test'), assert = require('node:assert');
var X = require('./lib.js'), L = X.L, ALG = X.ALG;
var ALL = ['one', 'two', 'both', 'brackets', 'mixed'];
function res(S, m) { return ALG.eqTxt(ALG.apply(S, m.op, m.v)); }

test('choices are distinct and exactly the right ones are marked', function () {
  ALL.forEach(function (lv) {
    for (var s = 1; s <= 200; s++) L.makeEquations(s, lv, 3).forEach(function (e, i) {
      var S = L.parse(e), want = ALG.kind(S).v.n || 0, r = L.rng(s * 10 + i), n = 0;
      while (L.solved(S) === null) {
        assert.ok(++n <= 6, 'too many steps for ' + e);
        var right = L.rightMoves(S), ch = L.choices(S, r), labels = ch.map(function (m) { return m.label; });
        assert.ok(ch.length >= 3 && ch.length <= 4, e + ': ' + labels);
        assert.strictEqual(new Set(labels).size, labels.length, e + ': ' + labels);
        var oks = ch.filter(function (m) { return m.ok; });
        assert.ok(oks.length >= 1, e);
        var rl = right.map(function (m) { return m.label; }), rr = right.map(function (m) { return res(S, m); });
        oks.forEach(function (m) { assert.ok(rl.indexOf(m.label) >= 0, m.label); });
        ch.filter(function (m) { return !m.ok; }).forEach(function (m) {
          assert.ok(m.hint, 'hint for ' + m.label);
          if (!m.one) assert.ok(rr.indexOf(res(S, m)) < 0, e + ': wrong move ' + m.label + ' acts like a right one');
        });
        S = ALG.apply(S, oks[0].op, oks[0].v);
      }
      assert.strictEqual(L.solved(S), want, e);
    });
  });
});

test('accepts alternative valid move', function () {
  var S = ALG.parseEq('3x + 2 = x + 10'), labels = L.rightMoves(S).map(function (m) { return m.label; });
  assert.ok(labels.indexOf('Subtract x from both sides') >= 0, labels);
  assert.ok(labels.indexOf('Subtract 2 from both sides') >= 0, labels);
  L.rightMoves(S).forEach(function (m) {
    var T = ALG.apply(S, m.op, m.v), k = 0;
    while (L.solved(T) === null && k++ < 6) { var n = L.rightMoves(T)[0]; T = ALG.apply(T, n.op, n.v); }
    assert.strictEqual(L.solved(T), 4, m.label);
  });
});

test('one-side distractor has the balance hint', function () {
  var S = ALG.parseEq('2x + 3 = 11'), found = false;
  for (var s = 1; s < 30; s++) L.choices(S, L.rng(s)).forEach(function (m) {
    if (!m.ok && / only$/.test(m.label)) { found = true; assert.strictEqual(m.hint, "That only changes one side, so it's no longer balanced."); }
  });
  assert.ok(found);
});

test('labels read plainly', function () {
  assert.strictEqual(L.rightMoves(ALG.parseEq('2x + 3 = 11'))[0].label, 'Subtract 3 from both sides');
  assert.strictEqual(L.rightMoves(ALG.parseEq('2x − 3 = 11'))[0].label, 'Add 3 to both sides');
  assert.strictEqual(L.rightMoves(ALG.parseEq('−3x = 12'))[0].label, 'Divide both sides by −3');
  assert.strictEqual(L.rightMoves(ALG.parseEq('2(x + 1) = 8'))[0].label, 'Open the brackets');
});

test('never asks to add or subtract a negative number', function () {
  ALL.forEach(function (lv) {
    for (var s = 1; s <= 100; s++) L.makeEquations(s, lv, 3).forEach(function (e) {
      var S = L.parse(e), k = 0;
      while (L.solved(S) === null && k++ < 6) {
        L.choices(S, L.rng(s)).forEach(function (m) { assert.ok(!/^(Add|Subtract) −/.test(m.label), e + ': ' + m.label); });
        var m = L.rightMoves(S)[0]; S = ALG.apply(S, m.op, m.v);
      }
    });
  });
});

test('an equation with 0 on one side starts with a real move, not "collect"', function () {
  assert.strictEqual(L.rightMoves(L.parse('2x − 6 = 0'))[0].label, 'Add 6 to both sides');
  ALL.forEach(function (lv) {
    for (var s = 1; s <= 300; s++) L.makeEquations(s, lv, 3).forEach(function (e) {
      assert.notStrictEqual(L.rightMoves(L.parse(e))[0].label, 'Collect like terms', e);
    });
  });
});
