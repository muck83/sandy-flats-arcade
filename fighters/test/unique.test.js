'use strict';
/* Unique fighters: every playable fighter has its own style tag and build, the same move times as everyone else, and
   well-formed shots and grabs (a grab always lets the defender go by the end of its move). */
var test = require('node:test');
var assert = require('node:assert/strict');
var R = require('../roster.js');
var RIG = require('../rig.js');

var STYLES = ['Acrobat', 'Kicker', 'Zoner', 'Counter', 'Grappler', 'Powerhouse', 'Wall'];
var PLAYABLE = R.filter(function (f) { return !f.boss && !f.cpu; });
var TIER_MS = { light: 400, medium: 500, heavy: 600, launcher: 700, blocked: 500, chain: 1100, special: 1300, stumble: 1200,
  hit: 370, knockdown: 1020, block: 820, taunt: 690, victory: 600 };
var BUILD = ['shoulders', 'hips', 'belly', 'chest', 'neck'], LEN = ['th', 'sh', 'tor', 'ua', 'head'];
var DEF = { shoulders: 1.3, hips: 0.9, belly: 0, chest: 0, neck: 1 };

function sum(keys) { return keys.reduce(function (a, k) { return a + k.t; }, 0); }
function build(f) { var b = f.build || {}, o = {}; BUILD.forEach(function (k) { o[k] = b[k] == null ? DEF[k] : b[k]; }); return o; }

test('the eight playable fighters', function () {
  assert.deepEqual(PLAYABLE.map(function (f) { return f.key; }).sort(), ['bea', 'bram', 'kes', 'moss', 'pip', 'rho', 'tansy', 'vee']);
});

test('every playable fighter has a style tag from the list', function () {
  PLAYABLE.forEach(function (f) { assert.ok(STYLES.indexOf(f.style) >= 0, f.key + ' style ' + f.style); });
});

test('bosses have no build or style, so they draw as before', function () {
  R.filter(function (f) { return f.boss; }).forEach(function (f) {
    assert.equal(f.build, undefined, f.key + ' build');
    assert.equal(f.style, undefined, f.key + ' style');
  });
});

test('builds are in range', function () {
  PLAYABLE.forEach(function (f) {
    assert.ok(f.build, f.key + ' has a build');
    var b = build(f);
    assert.ok(b.shoulders >= 0.9 && b.shoulders <= 2, f.key + ' shoulders ' + b.shoulders);
    assert.ok(b.hips >= 0.6 && b.hips <= 1.6, f.key + ' hips ' + b.hips);
    assert.ok(b.belly >= 0 && b.belly <= 1, f.key + ' belly ' + b.belly);
    assert.ok(b.chest >= 0 && b.chest <= 1, f.key + ' chest ' + b.chest);
    assert.ok(b.neck >= 0.5 && b.neck <= 2, f.key + ' neck ' + b.neck);
  });
});

test('builds differ', function () {
  var fails = [];
  PLAYABLE.forEach(function (a, i) {
    PLAYABLE.slice(i + 1).forEach(function (b) {
      var ba = build(a), bb = build(b), n = 0;
      BUILD.forEach(function (k) { if (Math.abs(ba[k] - bb[k]) >= 0.15 - 1e-9) n++; });
      LEN.forEach(function (k) { if (Math.abs(a.len[k] - b.len[k]) >= 0.15 - 1e-9) n++; });
      if (n < 2) fails.push(a.key + ' and ' + b.key + ' differ in only ' + n);
    });
  });
  assert.deepEqual(fails, []);
});

test('move times stay equal', function () {
  R.forEach(function (f) {
    Object.keys(TIER_MS).forEach(function (m) { assert.equal(sum(f.moves[m]), TIER_MS[m], f.key + ' ' + m); });
  });
});

test('shots and grabs are well formed', function () {
  var KINDS = ['wave', 'splash', 'stone', 'gust'];
  R.forEach(function (f) {
    Object.keys(f.moves).forEach(function (m) {
      var ks = f.moves[m], lastHit = -1;
      ks.forEach(function (k, i) { if (k.hit) lastHit = i; });
      ks.forEach(function (k, i) {
        if (k.shot != null) {
          assert.ok(KINDS.indexOf(k.shot) >= 0, f.key + ' ' + m + ' shot ' + k.shot);
          assert.ok(k.hit, f.key + ' ' + m + ' key ' + i + ' has a shot but no hit');
        }
        if (k.throw != null) assert.ok(typeof k.throw === 'number' && isFinite(k.throw), f.key + ' ' + m + ' throw ' + k.throw);
        if (k.grab) {
          var later = ks.slice(i + 1).some(function (q) { return q.throw != null || q.knock; });
          assert.ok(later || i === lastHit, f.key + ' ' + m + ' grab at key ' + i + ' is never thrown');
        }
      });
    });
  });
});

test('rig releases a grab', function () {
  assert.equal(typeof RIG.grabSpans, 'function');
  // a lift and throw: held from key 1 to the throw at key 3
  var lift = [{ p: 'a', t: 1 }, { p: 'b', t: 1, hit: 'hF', grab: true }, { p: 'c', t: 1 }, { p: 'd', t: 1, throw: 20 }, { p: 'e', t: 1 }];
  assert.deepEqual(RIG.grabSpans(lift), [{ from: 1, to: 3 }]);
  // a grab released by a knockdown
  assert.deepEqual(RIG.grabSpans([{ p: 'a', t: 1, hit: 'hF', grab: true }, { p: 'b', t: 1, hit: 'hF', knock: true }]), [{ from: 0, to: 1 }]);
  // no throw: held until the move ends
  assert.deepEqual(RIG.grabSpans([{ p: 'a', t: 1 }, { p: 'b', t: 1, hit: 'hF', grab: true }, { p: 'c', t: 1 }]), [{ from: 1, to: 2 }]);
  // a second grab while one is held starts nothing new
  assert.deepEqual(RIG.grabSpans([{ p: 'a', t: 1, grab: true }, { p: 'b', t: 1, grab: true }, { p: 'c', t: 1, throw: 5 }, { p: 'd', t: 1, grab: true }]), [{ from: 0, to: 2 }, { from: 3, to: 3 }]);
  assert.deepEqual(RIG.grabSpans([{ p: 'a', t: 1 }]), []);
  assert.deepEqual(RIG.grabSpans([]), []);
  R.forEach(function (f) {
    Object.keys(f.moves).forEach(function (m) {
      var ks = f.moves[m];
      RIG.grabSpans(ks).forEach(function (s) {
        assert.ok(s.from >= 0 && s.from <= s.to && s.to < ks.length, f.key + ' ' + m + ' grab span ' + JSON.stringify(s));
      });
    });
  });
});

test('the stage lets a held defender go', function () {
  assert.equal(typeof RIG.holdState, 'function');
  var move = [{ p: 'a', t: 1 }], other = [{ p: 'b', t: 1 }];
  function st(o) {
    var s = { heldKeys: move, attackerKeys: move, attackerOn: true, defenderOn: true, defenderDown: false, defenderWin: false, over: false, reduced: false }, k;
    for (k in o) s[k] = o[k];
    return RIG.holdState(s);
  }
  assert.equal(st({}), 'hold', 'the grabbing move is still playing');
  assert.equal(st({ attackerKeys: other }), 'release', 'the move was replaced');
  assert.equal(st({ attackerKeys: null }), 'release', 'the move ended or was cut short');
  assert.equal(st({ attackerOn: false }), 'release', 'the attacker was tagged out');
  assert.equal(st({ defenderOn: false }), 'release', 'the defender was tagged out');
  assert.equal(st({ defenderDown: true }), 'release', 'the defender is down');
  assert.equal(st({ defenderWin: true }), 'release', 'the defender is winning');
  assert.equal(st({ over: true }), 'release', 'the fight is over');
  assert.equal(st({ heldKeys: null }), 'release', 'nothing holds');
  assert.equal(RIG.holdState(null), 'release');
  // reduced motion only keeps the hold on the ground: it never keeps a defender held longer
  assert.equal(st({ reduced: true }), 'hold');
  assert.equal(st({ reduced: true, attackerKeys: null }), 'release', 'reduced motion: the move ended');
  assert.equal(st({ reduced: true, attackerKeys: other }), 'release', 'reduced motion: the move was replaced');
  assert.equal(st({ reduced: true, defenderOn: false }), 'release', 'reduced motion: a tag');
});

/* Each fighter's moves are its own: for every pair of redesigned fighters and each attack tier, the two pose sequences
   (each key's pose, joints aF, aB, lF, lB rounded to 10 degrees, air to 10 and rot to 90) and their rhythm (each key's
   time and whether it hits) are not both the same: two fighters may share a timing if their poses differ. Fighters join
   REDONE as their moves are redrawn; at the end it holds all eight. */
var SK = require('../skeleton.js');
var REDONE = ['kes', 'tansy', 'pip'];
var OWN_TIERS = ['light', 'medium', 'heavy', 'launcher', 'chain', 'special'];
function r(v, n) { return Math.round(v / n) * n; }
function shape(f, m) {
  return f.moves[m].map(function (k) {
    var p = SK.pose(f, k.p);
    return [p.aF[0], p.aF[1], p.aB[0], p.aB[1], p.lF[0], p.lF[1], p.lB[0], p.lB[1]].map(function (v) { return r(v, 10); })
      .concat([r(p.air, 10), r(p.rot, 90)]).join(',');
  }).join(' | ');
}
function rhythm(f, m) { return f.moves[m].map(function (k) { return k.t + (k.hit ? 'h' : ''); }).join(','); }

test("each fighter's moves are its own", function () {
  var fs = REDONE.map(function (k) { return R.filter(function (f) { return f.key === k; })[0]; }), same = [];
  fs.forEach(function (a, i) {
    fs.slice(i + 1).forEach(function (b) {
      OWN_TIERS.forEach(function (m) { if (shape(a, m) === shape(b, m) && rhythm(a, m) === rhythm(b, m)) same.push(a.key + ' and ' + b.key + ' ' + m); });
    });
  });
  assert.deepEqual(same, []);
});

test('Tansy never punches: no contact key uses a hand', function () {
  var f = R.filter(function (x) { return x.key === 'tansy'; })[0], hands = [];
  Object.keys(f.moves).forEach(function (m) {
    f.moves[m].forEach(function (k, i) { if (k.hit && /^h/.test(k.hit)) hands.push(m + ' key ' + i + ' ' + k.hit); });
  });
  assert.deepEqual(hands, []);
});
