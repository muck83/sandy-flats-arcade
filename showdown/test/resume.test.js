var test = require('node:test'), assert = require('node:assert');
var L = require('./lib.js').L;

test('resume: carry on from a saved equation, but not from a solved or empty one', function () {
  assert.strictEqual(L.resume(''), null);
  assert.strictEqual(L.resume(undefined), null);
  assert.strictEqual(L.resume('x = 4'), null);
  assert.strictEqual(L.resume('4 = x'), null);
  assert.strictEqual(L.resume('not an equation'), null);
  var S = L.resume('2x = −10');
  assert.ok(S && L.choices(S, L.rng(1)).length >= 3);
});
