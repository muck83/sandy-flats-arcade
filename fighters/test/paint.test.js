'use strict';
var test = require('node:test');
var assert = require('node:assert/strict');
var P = require('../paint.js');

test('a slow device draws less at once, and never less than simple', function () {
  assert.equal(P.nextQuality(1, 20, 30), 0);
  assert.equal(P.nextQuality(2, 40, 20), 1);
  assert.equal(P.nextQuality(0, 10, 60), 0);
});
test('only a device with plenty to spare moves up to fine pixels', function () {
  assert.equal(P.nextQuality(1, 60, 2), 2);
  assert.equal(P.nextQuality(1, 60, 9), 1, 'busy');
  assert.equal(P.nextQuality(1, 40, 2), 1, 'not smooth');
  assert.equal(P.nextQuality(1, 60, 2, true), 1, 'fine was too much for it before');
  assert.equal(P.nextQuality(2, 60, 2), 2);
  assert.equal(P.nextQuality(0, 60, 2), 0, 'simple stays simple: no bouncing up and down');
});
test('colour helpers', function () {
  assert.equal(P.darken('#808080', 0.5), '#404040');
  assert.equal(P.darken('#ffffff', 2), '#ffffff');
  assert.equal(P.mixHex('#000000', '#ffffff', 0.5), '#808080');
  assert.deepEqual(P.hexRgb('#ff8000'), [255, 128, 0]);
});
