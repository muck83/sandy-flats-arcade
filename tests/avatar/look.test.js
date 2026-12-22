/* node --test tests/avatar/*.test.js : the look code, and the mood it can carry */
'use strict';
var test = require('node:test'), assert = require('node:assert/strict');
var A = require('./load.js')(), BEFORE = require('./looks-before.json');
function plain(o) { return JSON.parse(JSON.stringify(o)); }
function busy(v) { return A.encode({ b: 40, e: 25, m: 22, h: 50, t: 40, n: 30, k: 40, p: 48, r: 40, c: 20, o: 30, q: 20, w: 20, f: 20, g: 20, j: 20, u: 40, y: 40, x: [37, 38, 45, 52], fav: [1, 2, 3], dh: 2, dx: 3, dp: 4, v: v }); }

test('old codes decode to the same parts, as classic', function () {
  assert.equal(BEFORE.length, 300);
  BEFORE.forEach(function (r) { var d = plain(A.decode(r[0])); assert.equal(d.v, 0); delete d.v; assert.deepEqual(d, r[1], r[0]); });
});
test('a mood survives encode, decode, setLook, the wire and every length limit', function () {
  [1, 2].forEach(function (v) {
    var c = busy(v);
    assert.equal(A.decode(c).v, v);
    assert.equal(A.decode(A.myLook(A.setLook({}, c))).v, v);
    [32, 40, 80].forEach(function (n) { assert.equal(A.decode(A.fit(c, n)).v, v); });
    assert.equal(A.decode(A.fromWire('lk1;' + c.slice(0, 12) + ';3;' + c.slice(12, 52))).v, v);
    var a = plain(A.decode(c)), b = plain(A.decode(busy(0))); delete a.v; delete b.v; assert.deepEqual(a, b);
  });
});
test('a mood value nobody has is classic', function () {
  var c = A.encode({ v: 1 }); assert.match(c, /v1$/);
  assert.equal(A.decode(c.replace(/v1$/, 'v9')).v, 0); assert.equal(A.decode(c.replace(/v1$/, 'v')).v, 0);
});
test('classic adds nothing to a code', function () { assert.equal(A.encode({ b: 2, v: 0 }), A.encode({ b: 2 })); });
test('the moods are named, classic first', function () { assert.deepEqual(plain(A.MOODS), [{ n: 'Classic', e: '🙂' }, { n: 'Fierce', e: '😈' }, { n: 'Cute', e: '🥰' }]); });
