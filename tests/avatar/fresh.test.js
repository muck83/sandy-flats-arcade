/* node --test tests/avatar/*.test.js : which effort items are newly earned (for the Wardrobe's reveal) */
'use strict';
var test = require('node:test'), assert = require('node:assert/strict');
var A = require('./load.js')();
function P(ef, more) { return Object.assign({ xp: 0, own: {}, ef: ef }, more); }
function names(l) { return Array.from(l, function (x) { return x.it.n; }).sort(); }

test('a profile that has never been marked has nothing new, however much it has earned', function () {
  assert.equal(A.freshEarned(P({ t: 500, days: 30, qd: 30 })).length, 0);
});
test('after marking, only what is earned next is new, once', function () {
  var p = A.markSeen(P({ qd: 2 })); assert.ok(Array.isArray(p.seenU));
  assert.deepEqual(names(A.freshEarned(p)), []);
  p.ef.qd = 3; var f = A.freshEarned(p); assert.deepEqual(names(f), ['Victory dance']);
  assert.equal(f[0].k, 'j'); assert.equal(A.CAT.j.items[f[0].i], f[0].it);
  A.markSeen(p); assert.deepEqual(names(A.freshEarned(p)), []);
});
test('a bought item is never earned', function () {
  var p = A.markSeen(P({})); p.own.h1 = 1; assert.equal(A.freshEarned(p).length, 0);
});
test('a damaged list acts as if it was never marked', function () {
  assert.equal(A.freshEarned(P({ qd: 50 }, { seenU: 'h1' })).length, 0);
  assert.ok(Array.isArray(A.markSeen(P({}, { seenU: 'h1' })).seenU));
});
