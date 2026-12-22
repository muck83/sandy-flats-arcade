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
          var own = f.art && f.art.shots;
          assert.ok(KINDS.indexOf(k.shot) >= 0 || (own && typeof own[k.shot] === 'function'), f.key + ' ' + m + ' shot ' + k.shot);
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
var REDONE = ['kes', 'tansy', 'pip', 'bea', 'vee', 'rho', 'bram', 'moss'];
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

/* Task 3's styles: Bea (Zoner) splashes from a distance and sweeps with long kicks, Vee (Counter) parries, catches and
   turns, Rhonda (Grappler) grabs, lifts and slams. */
function fighter(key) { return R.filter(function (x) { return x.key === key; })[0]; }
var ATTACKS = ['light', 'medium', 'heavy', 'launcher', 'chain'];

test('Bea splashes from a distance, backing off first, and sweeps with long kicks', function () {
  var f = fighter('bea'), shotTiers = [], kicks = 0, close = [];
  ATTACKS.concat('blocked', 'special').forEach(function (m) {
    var back = 0;
    f.moves[m].forEach(function (k, i) {
      back += k.dx || 0;
      if (k.shot) {
        assert.equal(k.shot, 'splash', 'bea ' + m + ' shot');
        if (shotTiers.indexOf(m) < 0) shotTiers.push(m);
        if (back > -20) close.push(m + ' key ' + i + ' backs off only ' + back);
      }
      if (k.hit) back = 0;
      if (k.hit && !k.shot && /^t/.test(k.hit) && ATTACKS.indexOf(m) >= 0) kicks++;
    });
  });
  assert.ok(shotTiers.length >= 3, 'splashes in ' + shotTiers.join(', '));
  assert.deepEqual(close, []);
  assert.ok(kicks >= 3, 'only ' + kicks + ' kicks');
  // her own rhythm: never Pip's light, medium or chain timing
  var pip = fighter('pip');
  ['light', 'medium', 'chain', 'blocked'].forEach(function (m) { assert.notEqual(rhythm(f, m), rhythm(pip, m), 'bea ' + m + ' has Pip\'s rhythm'); });
  // the special rides a wave high over the opponent
  assert.ok(f.moves.special.some(function (k) { return SK.pose(f, k.p).air >= 50; }), 'bea special stays low');
});

test('Vee parries and strikes back, and catches and turns', function () {
  var f = fighter('vee');
  assert.ok(f.moves.blocked.filter(function (k) { return k.hit; }).length >= 2, 'vee blocked: parry and a strike back');
  ['medium', 'heavy'].forEach(function (m) {
    var ks = f.moves[m], g = -1;
    ks.forEach(function (k, i) { if (k.grab && g < 0) g = i; });
    assert.ok(g >= 0, 'vee ' + m + ' catches');
    assert.ok(ks.slice(g + 1).some(function (k) { return k.throw != null; }), 'vee ' + m + ' throws');
  });
  // the special pairs two mirror images that hit together: both hands strike in one key, mirrored, with the pair effect
  var sp = f.moves.special;
  assert.ok(sp.some(function (k) { return k.fx === 'pair'; }), 'vee special pair');
  assert.ok(sp.some(function (k) { var p = SK.pose(f, k.p); return k.hit && Math.abs(p.aF[0] - p.aB[0]) < 1 && Math.abs(p.aF[1] - p.aB[1]) < 1; }), 'vee special has no mirrored strike');
});

test('Rhonda grabs, lifts and slams', function () {
  var f = fighter('rho');
  var grabs = ATTACKS.filter(function (m) { return f.moves[m].some(function (k) { return k.grab; }); });
  assert.ok(grabs.length >= 3, 'grabs only in ' + grabs.join(', '));
  assert.ok(f.moves.launcher.some(function (k) { return k.grab; }), 'the launcher is a lift and toss');
  assert.ok(f.moves.special.some(function (k) { return k.fx === 'ring'; }), 'a shock ring');
  assert.ok(f.moves.special.some(function (k) { return SK.pose(f, k.p).air >= 40; }), 'a jump before the slam');
  // the heaviest body in the playable roster
  PLAYABLE.forEach(function (o) { if (o !== f) assert.ok(o.w.tor < f.w.tor, o.key + ' is as wide as Rhonda'); });
});

/* Task 4's styles: Bram (Powerhouse) roars and lands huge two-handed blows, Moss (Wall) shuts into the shell, sweeps low
   and rolls the shell into the opponent. */
function both(p) { return Math.abs(p.aF[0] - p.aB[0]) <= 12; }

test('Bram roars from a distance and lands two-handed overhead blows', function () {
  var f = fighter('bram'), roars = [], close = [], twoHanded = [];
  ATTACKS.concat('blocked', 'special').forEach(function (m) {
    var back = 0, overhead = false;
    f.moves[m].forEach(function (k, i) {
      var p = SK.pose(f, k.p);
      back += k.dx || 0;
      if (p.aF[0] >= 150 && p.aB[0] >= 150) overhead = true;
      if (k.shot) {
        assert.equal(k.shot, 'gust', 'bram ' + m + ' shot');
        if (roars.indexOf(m) < 0) roars.push(m);
        if (back > -20) close.push(m + ' key ' + i + ' backs off only ' + back);
      }
      if (k.hit && !k.shot && /^h/.test(k.hit) && overhead && both(p) && twoHanded.indexOf(m) < 0) twoHanded.push(m);
      if (k.hit) back = 0;
    });
  });
  assert.ok(roars.length >= 2, 'roars in ' + roars.join(', '));
  assert.deepEqual(close, []);
  assert.ok(twoHanded.length >= 3, 'two-handed overhead blows only in ' + twoHanded.join(', '));
  assert.ok(ATTACKS.some(function (m) { return f.moves[m].some(function (k) { return k.hit === 'chest'; }); }), 'no shoulder charge');
  // the special is a leaping double-paw smash
  assert.ok(f.moves.special.some(function (k) { return SK.pose(f, k.p).air >= 60; }), 'bram special leaps only low');
  assert.ok(twoHanded.indexOf('special') >= 0, 'the special smash is not two-handed');
  // the biggest chest and shoulders in the playable roster
  PLAYABLE.forEach(function (o) {
    if (o === f) return;
    assert.ok(build(o).chest < build(f).chest || (build(o).chest === build(f).chest && build(o).shoulders < build(f).shoulders), o.key + ' has as big a chest as Bram');
    assert.ok(build(o).shoulders < build(f).shoulders, o.key + ' has shoulders as broad as Bram');
  });
});

test('Moss is low and round, sweeps low, rolls the shell in the air and bounces off it', function () {
  var f = fighter('moss');
  function height(k) { var p = SK.pose(f, k.p), P = SK.fk(p, f); return P.low + p.air - P[k.hit].y; }
  // round and low: a belly, the widest hips and the shortest legs in the playable roster
  assert.ok(build(f).belly >= 0.5, 'moss belly ' + build(f).belly);
  PLAYABLE.forEach(function (o) {
    if (o === f) return;
    assert.ok(build(o).hips < build(f).hips, o.key + ' has hips as wide as Moss');
    assert.ok(o.len.th + o.len.sh > f.len.th + f.len.sh, o.key + ' has legs as short as Moss');
  });
  var sweeps = ATTACKS.filter(function (m) { return f.moves[m].some(function (k) { return k.hit && /^t/.test(k.hit) && height(k) <= 12; }); });
  assert.ok(sweeps.length >= 2, 'low sweeps only in ' + sweeps.join(', '));
  // the rolling shell hit: the contact lands upside down, high in the air
  assert.ok(f.moves.heavy.some(function (k) { var p = SK.pose(f, k.p), r = ((p.rot % 360) + 360) % 360; return k.hit && r >= 90 && r <= 270 && p.air >= 40; }), 'moss heavy is no shell roll');
  // the shell bounce: rocks back onto the shell on the sand before the launcher's peak
  var ks = f.moves.launcher, hit = -1;
  ks.forEach(function (k, i) { if (k.hit) hit = i; });
  assert.ok(ks.slice(0, hit).some(function (k) { var p = SK.pose(f, k.p); return p.rot <= -30 && p.air === 0; }), 'moss launcher never rocks on the shell');
  // the special spins across the sand in the shell, then pops up to hit
  var sp = f.moves.special, spin = 0, travel = 0, pop = false;
  sp.forEach(function (k) {
    var p = SK.pose(f, k.p);
    if (Math.abs(p.rot) >= 360 && p.air < 10 && !pop) { spin = Math.max(spin, Math.abs(p.rot)); travel += k.dx || 0; }
    if (k.hit && k.knock && p.air >= 40) pop = true;
  });
  assert.ok(spin >= 720, 'moss special spins only to ' + spin);
  assert.ok(travel >= 20, 'moss special spins only ' + travel + ' across the sand');
  assert.ok(pop, 'moss special has no pop-up hit');
});

test('a gust leaves from the head, not the foot', function () {
  var o = RIG.shotOrigin({ head: [100, 80], hip: [100, 140], tF: [130, 190], hF: [140, 120] }, 'gust', 100);
  assert.ok(o[1] < 140, 'gust origin is above the hips');
  assert.equal(RIG.shotOrigin({ hF: [140, 120], tF: [130, 190] }, 'wave', 0)[1], 120);
});

test('contact pose skips grab and shot keys', function () {
  var keys = [{ p: 'catch', hit: 'hF', grab: true }, { p: 'throw', hit: 'hF', shot: 'wave' }, { p: 'punch', hit: 'hF' }];
  assert.equal(RIG.contactPose(keys), 'punch');
  assert.equal(RIG.contactPose(keys.slice(0, 2)), 'catch');
  assert.equal(RIG.contactPose([]), 'jab');
});
