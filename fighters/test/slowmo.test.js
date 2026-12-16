'use strict';
var test = require('node:test');
var assert = require('node:assert/strict');
var RIG = require('../rig.js');

var NONE = { kind: null, factor: 1, left: 0 };

test('slowmo full when nothing waits', function () {
  assert.deepEqual(RIG.slowmo(0), { factor: 0.33, ms: 1200, zoom: 1.35 });
  assert.deepEqual(RIG.slowmo(0, false), { factor: 0.33, ms: 1200, zoom: 1.35 });
});

test('slowmo shortens when moves are queued', function () {
  assert.deepEqual(RIG.slowmo(1), { factor: 0.6, ms: 500, zoom: 1.15 });
  assert.deepEqual(RIG.slowmo(2), { factor: 1, ms: 0, zoom: 1 });
  assert.deepEqual(RIG.slowmo(3), { factor: 1, ms: 0, zoom: 1 });
});

test('a dance finisher is always slowed in full', function () {
  assert.deepEqual(RIG.slowmo(2, false, true), RIG.slowmo(0));
  assert.deepEqual(RIG.slowmo(3, true, true), RIG.slowmo(0, true));
});

test('reduced motion has no zoom', function () {
  assert.deepEqual(RIG.slowmo(0, true), { factor: 0.33, ms: 600, zoom: 1 });
  assert.deepEqual(RIG.slowmo(1, true), { factor: 0.6, ms: 250, zoom: 1 });
  assert.deepEqual(RIG.slowmo(3, true), { factor: 1, ms: 0, zoom: 1 });
});

test('ko replaces special slow motion', function () {
  var KO = { kind: 'ko', factor: 0.3, left: 1100 };
  var sp = RIG.slowState(NONE, 'special', RIG.slowmo(0));
  assert.deepEqual(sp, { kind: 'special', factor: 0.33, left: 1200 });
  assert.deepEqual(RIG.slowState(sp, 'ko'), KO, 'a knockout during a special');
  assert.deepEqual(RIG.slowState(NONE, 'ko'), KO);
  assert.deepEqual(RIG.slowState(null, 'ko'), KO);
  assert.deepEqual(RIG.slowState({ kind: 'ko', factor: 0.3, left: 200 }, 'ko'), KO);
  var ko = { kind: 'ko', factor: 0.3, left: 700 };
  assert.deepEqual(RIG.slowState(ko, 'special', RIG.slowmo(0)), ko, 'a special never replaces a running knockout');
  assert.deepEqual(RIG.slowState(ko, 'snap'), ko, 'a snap does not end a knockout');
  assert.deepEqual(RIG.slowState(sp, 'snap'), NONE, 'a snap ends a special at once');
  assert.deepEqual(RIG.slowState(NONE, 'snap'), NONE);
});

test('a running special only ever gets shorter', function () {
  var sp = { kind: 'special', factor: 0.33, left: 800 };
  assert.deepEqual(RIG.slowState(sp, 'special', RIG.slowmo(1)), { kind: 'special', factor: 0.6, left: 500 });
  assert.deepEqual(RIG.slowState(sp, 'special', RIG.slowmo(2)), NONE, 'two waiting: skip the rest');
  var late = { kind: 'special', factor: 0.33, left: 300 };
  assert.deepEqual(RIG.slowState(late, 'special', RIG.slowmo(1)), { kind: 'special', factor: 0.6, left: 300 }, 'never longer');
  assert.deepEqual(RIG.slowState(NONE, 'special', RIG.slowmo(3)), NONE, 'no slow motion when the queue is full');
  assert.deepEqual(RIG.slowState(NONE, 'special'), { kind: 'special', factor: 0.33, left: 1200 }, 'defaults to the full slow motion');
});

test('hit looks scale with the hit', function () {
  var small = RIG.hitLook({ big: false, guard: false }), big = RIG.hitLook({ big: true, guard: false }), block = RIG.hitLook({ guard: true, big: true });
  assert.equal(small.burst, 'small'); assert.equal(big.burst, 'big'); assert.equal(block.burst, 'block');
  assert.ok(small.flashMs > 0 && small.flashMs <= 50, 'about 2 frames: ' + small.flashMs);
  assert.ok(big.flashMs >= small.flashMs && big.flashMs <= 60);
  assert.ok(small.lines >= 3 && small.lines <= 5 && big.lines >= 3 && big.lines <= 5 && big.lines >= small.lines);
  assert.equal(small.ring, false); assert.equal(small.pulse, false);
  assert.equal(big.ring, true); assert.equal(big.pulse, true);
  assert.deepEqual(block, { burst: 'block', flashMs: 0, lines: 0, ring: false, pulse: false }, 'a block keeps its small blue spark only');
  var calm = RIG.hitLook({ big: true, reduce: true });
  assert.equal(calm.pulse, false, 'reduced motion: no screen pulse');
  assert.equal(calm.burst, 'big', 'reduced motion: the burst still shows');
});

test('the dance callout has its own slot, clear of the special splash', function () {
  assert.equal(RIG.calloutClass('Rumi is dancing!', 'dance'), 'sfr-call dnc');
  assert.equal(RIG.calloutClass('2 HIT CHAIN'), 'sfr-call chain');
  assert.equal(RIG.calloutClass('ROUND 1'), 'sfr-call small');
  assert.equal(RIG.calloutClass('TIME!'), 'sfr-call');
  // the splash band runs from its top for its height; the dance line sits wholly below it
  var src = require('fs').readFileSync(require('path').join(__dirname, '../rig.js'), 'utf8');
  var sp = /\.sfr-splash\{position:absolute;[^}]*top:(\d+)%;height:(\d+)%/.exec(src), dn = /\.sfr-call\.dnc\{[^}]*top:(\d+)%/.exec(src);
  assert.ok(sp && dn, 'splash and dance callout rules found');
  assert.ok(+dn[1] >= +sp[1] + +sp[2], 'dance callout top ' + dn[1] + '% is below the splash (' + sp[1] + '% + ' + sp[2] + '%)');
});
