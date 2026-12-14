var test = require('node:test'), assert = require('node:assert');
var lib = require('./lib.js'), L = lib.L, ALG = lib.ALG;

// prints a template with its answers filled in, the way the page would show the right answer
function show(t) { return t.map(function (p) { return p.t === 's' ? p.s : (p.one && p.v === 1 ? '' : String(p.v)); }).join(''); }
function boxes(t) { return t.filter(function (p) { return p.t === 'b'; }).map(function (p) { return p.v; }); }

test('template: one box per number, signs outside', function () {
  var S = ALG.parseEq('2x - 6 = 0'), t = L.template(S);
  assert.deepStrictEqual(boxes(t), [2, 6, 0]);
  assert.strictEqual(show(t), ALG.eqTxt(S));
});
test('template: a negative leading term keeps its sign outside the box', function () {
  var S = ALG.parseEq('-3x + 4 = 10'), t = L.template(S);
  assert.deepStrictEqual(boxes(t), [3, 4, 10]);
  assert.strictEqual(show(t), ALG.eqTxt(S));
});
test('template: brackets, with a box for the multiplier and each number inside', function () {
  var S = ALG.parseEq('3(x + 2) = 2x + 11'), t = L.template(S);
  assert.deepStrictEqual(boxes(t), [3, 1, 2, 2, 11]);
  assert.strictEqual(show(t), ALG.eqTxt(S));
  var N = ALG.parseEq('-2(x - 1) = 8');
  assert.deepStrictEqual(boxes(L.template(N)), [2, 1, 1, 8]);
  assert.strictEqual(show(L.template(N)), ALG.eqTxt(N));
});
test('template: x = 5 still asks for the coefficient', function () {
  var t = L.template(ALG.parseEq('x = 5'));
  assert.deepStrictEqual(boxes(t), [1, 5]);
  assert.strictEqual(t[0].one, true);
});
test('template: an empty side is a 0 box', function () {
  var t = L.template({ L: [{ k: 'x', q: ALG.Q(2) }], R: [] });
  assert.deepStrictEqual(boxes(t), [2, 0]);
});
test('template matches eqTxt for every right move the games can make', function () {
  ['one', 'two', 'both', 'brackets', 'mixed'].forEach(function (lv) {
    for (var s = 1; s < 120; s++) L.makeEquations(s, lv, 3).forEach(function (e) {
      var S = L.parse(e);
      for (var i = 0; i < 12 && L.solved(S) === null; i++) {
        L.rightMoves(S).forEach(function (mv) {
          var T = ALG.apply(S, mv.op, mv.v);
          assert.strictEqual(show(L.template(T)), ALG.eqTxt(T), e + ' / ' + mv.label);
          boxes(L.template(T)).forEach(function (v) { assert.ok(Number.isInteger(v) && v >= 0, e + ' / ' + mv.label); });
        });
        var m = L.rightMoves(S)[0]; S = ALG.apply(S, m.op, m.v);
      }
    });
  });
});

test('checkFill: right, wrong, empty-means-1 and junk', function () {
  var S = ALG.parseEq('x + 4 = 9');
  assert.deepStrictEqual(L.checkFill(S, ['', '4', '9']), [true, true, true]);
  assert.deepStrictEqual(L.checkFill(S, [' 1 ', '4', '9']), [true, true, true]);
  assert.deepStrictEqual(L.checkFill(S, ['1', '5', 'nine']), [true, false, false]);
  var T = ALG.parseEq('2x = 0');
  assert.deepStrictEqual(L.checkFill(T, ['2', '']), [true, false], 'an empty constant box is not 0');
  assert.deepStrictEqual(L.checkFill(T, ['', '0']), [false, true], 'an empty x box is 1, not 2');
});

test('botPlan: standard plans are unchanged by the mode argument', function () {
  [1, 7, 42].forEach(function (seed) {
    assert.deepStrictEqual(L.botPlan(seed, 'both', 3, 'std'), L.botPlan(seed, 'both', 3));
  });
});
test('botPlan: fill mode adds a fill time and a first-try flag to every step', function () {
  var plan = L.botPlan(5, 'mixed', 4, 'fill'), std = L.botPlan(5, 'mixed', 4), n = 0, ok = 0;
  assert.strictEqual(plan.length, std.length);
  plan.forEach(function (eq, i) {
    assert.strictEqual(eq.length, std[i].length);
    eq.forEach(function (s) {
      assert.ok(s.fms >= 4000 && s.fms <= 9000, 'fms ' + s.fms);
      assert.strictEqual(typeof s.fok, 'boolean'); n++; if (s.fok) ok++;
    });
  });
  var all = 0, good = 0;
  for (var seed = 1; seed < 200; seed++) L.botPlan(seed, 'two', 3, 'fill').forEach(function (eq) { eq.forEach(function (s) { all++; if (s.fok) good++; }); });
  assert.ok(good / all > 0.78 && good / all < 0.92, 'first-try rate ' + good / all);
});
