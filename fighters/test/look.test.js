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

// Tag team stage (pure helpers)
test('teamLayout keeps four fighters on screen at 390 and 1366 widths', function () {
  [390, 1366, RIG.W].forEach(function (w) {
    var L = RIG.teamLayout(w), full = 0.09 * w, small = full * L.scale; // half a fighter's width, full size and benched
    assert.ok(L.scale > 0.4 && L.scale < 0.9, 'the bench is smaller: ' + L.scale);
    [0, 1].forEach(function (i) {
      assert.ok(L.bench[i] - small >= 0 && L.bench[i] + small <= w, 'bench ' + i + ' on screen at ' + w + ': ' + L.bench[i]);
      assert.ok(L.active[i] - full >= 0 && L.active[i] + full <= w, 'active ' + i + ' on screen at ' + w + ': ' + L.active[i]);
      assert.ok(L.back[i] - full >= 0 && L.back[i] + full <= w, 'backed off ' + i + ' on screen at ' + w + ': ' + L.back[i]);
      assert.ok(L.bench[i] >= w * 40 / RIG.W, 'the rig never has to push a benched fighter in from the edge');
    });
    assert.ok(L.bench[0] < L.back[0] && L.back[0] < L.active[0] && L.active[0] < L.active[1] && L.active[1] < L.back[1] && L.back[1] < L.bench[1], 'left bench, left fighter, right fighter, right bench');
    assert.ok(L.active[0] - full > L.bench[0] + small && L.bench[1] - small > L.active[1] + full, 'the bench stands clear of the fight');
    assert.ok(Math.abs(L.active[0] + L.active[1] - w) <= 1 && Math.abs(L.bench[0] + L.bench[1] - w) <= 1, 'symmetric');
  });
});

test('signature timing within 2000-3000 ms', function () {
  var t = RIG.signatureTiming(false), r = RIG.signatureTiming(true);
  assert.ok(RIG.SIGNATURE_MS >= 2000 && RIG.SIGNATURE_MS <= 3000, 'about 2.5 s: ' + RIG.SIGNATURE_MS);
  assert.equal(t.total, RIG.SIGNATURE_MS);
  assert.equal(t.intro + t.rush + t.strike + t.out, t.total, 'the phases add up');
  assert.equal(t.impact, t.intro + t.rush + t.strike, 'the hit lands as the strike ends');
  assert.ok(t.total > 2.0 * 1000 && t.impact < t.total);
  assert.ok(r.total < t.total && r.total >= 1000, 'reduced motion: shorter, still readable: ' + r.total);
  assert.equal(r.intro + r.rush + r.strike + r.out, r.total);
  assert.equal(r.slow, 1, 'reduced motion: no slow motion'); assert.equal(r.zoom, 1, 'reduced motion: no zoom');
  assert.ok(t.slow < 1 && t.zoom > 1, 'slow motion and a zoom otherwise');
});
