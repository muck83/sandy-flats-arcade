var test = require('node:test'), assert = require('node:assert');
var X = require('./lib.js'), L = X.L, ALG = X.ALG;
var ALL = ['one', 'two', 'both', 'brackets', 'mixed'];

test('same seed gives same equations', function () {
  assert.deepStrictEqual(L.makeEquations(7, 'two', 3), L.makeEquations(7, 'two', 3));
  assert.notDeepStrictEqual(L.makeEquations(7, 'two', 3), L.makeEquations(8, 'two', 3));
});

test('every level gives one integer solution', function () {
  ALL.forEach(function (lv) {
    for (var s = 1; s <= 200; s++) L.makeEquations(s, lv, 3).forEach(function (e) {
      var k = ALG.kind(ALG.parseEq(e));
      assert.strictEqual(k.k, 'one', lv + ' ' + e);
      assert.strictEqual(k.v.d, 1, e);
      assert.ok(Math.abs(k.v.n) <= 12, e);
    });
  });
});

test('levels have their shape', function () {
  for (var s = 1; s <= 100; s++) {
    L.makeEquations(s, 'one', 3).forEach(function (e) {
      assert.ok(e.indexOf('(') < 0, e);
      var S = ALG.parseEq(e); assert.strictEqual(S.L.concat(S.R).filter(function (t) { return t.k === 'x'; }).length, 1, e);
    });
    L.makeEquations(s, 'both', 3).forEach(function (e) {
      var S = ALG.parseEq(e);
      assert.ok(S.L.some(function (t) { return t.k === 'x'; }) && S.R.some(function (t) { return t.k === 'x'; }), e);
    });
    L.makeEquations(s, 'brackets', 3).forEach(function (e) { assert.ok(e.indexOf('(') >= 0, e); });
  }
});

test('mixed moves up a level each equation', function () {
  var m = L.makeEquations(3, 'mixed', 4);
  assert.ok(m[3].indexOf('(') >= 0, m[3]);
});

test('numbers stay small enough to show as tiles', function () {
  ALL.forEach(function (lv) {
    for (var s = 1; s <= 300; s++) L.makeEquations(s, lv, 3).forEach(function (e) {
      var S = ALG.parseEq(e);
      S.L.concat(S.R).forEach(function f(t) {
        var v = Math.abs(t.q.n / t.q.d);
        if (t.k === 'c') assert.ok(v <= 20, e); if (t.k === 'x') assert.ok(v <= 8, e); if (t.in) t.in.forEach(f);
      });
    });
  });
});
