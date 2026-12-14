'use strict';
var test = require('node:test');
var assert = require('node:assert/strict');
var RIG = require('../rig.js');

function near(a, b) { return Math.abs(a - b) < 1e-9; }

test('limb makes a tapered quad', function () {
  var q = RIG.limb({ x: 0, y: 0 }, { x: 0, y: 10 }, 6, 4);
  assert.equal(q.length, 4);
  var top = q.filter(function (p) { return near(p.y, 0); }).map(function (p) { return p.x; }).sort(function (a, b) { return a - b; });
  var bot = q.filter(function (p) { return near(p.y, 10); }).map(function (p) { return p.x; }).sort(function (a, b) { return a - b; });
  assert.equal(top.length, 2); assert.equal(bot.length, 2);
  assert.ok(near(top[0], -3) && near(top[1], 3), 'width 6 at a: ' + top);
  assert.ok(near(bot[0], -2) && near(bot[1], 2), 'width 4 at b: ' + bot);
});

test('limb is perpendicular to its bone at any angle', function () {
  var a = { x: 2, y: 3 }, b = { x: 12, y: 3 }, q = RIG.limb(a, b, 4, 2);
  assert.ok(near(q[0].x, 2) && near(Math.abs(q[0].y - 3), 2));
  assert.ok(near(q[1].x, 12) && near(Math.abs(q[1].y - 3), 1));
});

test('mood follows the fight', function () {
  assert.equal(RIG.mood({ down: true }), 'ko');
  assert.equal(RIG.mood({ win: [1] }), 'win');
  assert.equal(RIG.mood({ hurtT: 100 }), 'hurt');
  assert.equal(RIG.mood({}), 'fight');
  assert.equal(RIG.mood({ down: true, win: [1], hurtT: 100 }), 'ko', 'a knockout outranks everything');
  assert.equal(RIG.mood({ hurtT: 0 }), 'fight');
});
