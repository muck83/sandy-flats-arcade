/* node --test tests/avatar/*.test.js : putting one item on a look */
'use strict';
var test = require('node:test'), assert = require('node:assert/strict'), A = require('./load.js')();
function on(L, k, i) { return A.decode(A.putOn(A.encode(L), k, i)); }
test('an item goes on and the rest of the look stays', function () {
  var L = on({ b: 3, v: 2, dh: 2, h: 1 }, 'p', 5); assert.equal(L.p, 5); assert.deepEqual([L.b, L.v, L.dh, L.h, L.o, L.r], [3, 2, 2, 1, 0, 0]);
  assert.deepEqual(Array.from(on({ x: [1] }, 'a', 3).x), [1, 3]); assert.deepEqual(Array.from(on({ x: [1] }, 'a', 1).x), [1]);
});
test('a pattern or a hair colour brings the free part it shows on, but never swaps one', function () {
  assert.equal(on({}, 'w', 5).o, 1); assert.equal(on({ o: 7 }, 'w', 5).o, 7); assert.equal(on({}, 'c', 9).r, 1); assert.equal(on({ r: 6 }, 'c', 9).r, 6);
  assert.equal(on({ h: 31 }, 'q', 2).o, 0); assert.equal(on({}, 'q', 2).o, 1);
});
