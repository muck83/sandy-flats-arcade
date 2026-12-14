var test = require('node:test'), assert = require('node:assert');
var R = require('../roster.js'), SK = require('../skeleton.js');

function sum(keys) { return keys.reduce(function (a, k) { return a + k.t; }, 0); }
function byKey(key) { return R.filter(function (f) { return f.key === key; })[0]; }
function allKeys(f) {
  var out = [];
  Object.keys(f.moves).forEach(function (m) { f.moves[m].forEach(function (k) { out.push({ move: m, key: k }); }); });
  return out;
}

test('roster has 8 players and Bob', function () {
  assert.ok(Array.isArray(R));
  assert.equal(R.length, 9);
  var cpu = R.filter(function (f) { return f.cpu; });
  assert.equal(cpu.length, 1);
  assert.equal(cpu[0].key, 'bob');
  var keys = R.map(function (f) { return f.key; });
  assert.equal(new Set(keys).size, 9);
});

test('every move key names a pose that exists', function () {
  R.forEach(function (f) {
    allKeys(f).forEach(function (e) {
      assert.ok(SK.pose(f, e.key.p), f.key + ' ' + e.move + ' pose ' + e.key.p);
      assert.ok(e.key.t > 0, f.key + ' ' + e.move + ' has a key with t ' + e.key.t);
    });
  });
});

test('moves fit their time budgets', function () {
  R.forEach(function (f) {
    Object.keys(SK.BUDGET).forEach(function (tier) {
      var t = sum(f.moves[tier]) + (tier === 'special' ? SK.SPECIAL_FREEZE : 0);
      var b = SK.BUDGET[tier];
      assert.ok(t >= b[0] && t <= b[1], f.key + ' ' + tier + ' is ' + t + ' ms, budget ' + b);
    });
  });
});

test('hits land', function () {
  var light = R.reduce(function (a, b) { return a.w.tor < b.w.tor ? a : b; });
  var heavy = R.reduce(function (a, b) { return a.w.tor > b.w.tor ? a : b; });
  assert.equal(light.key, 'tansy');
  assert.equal(heavy.key, 'rho');
  var tiers = ['light', 'medium', 'heavy', 'launcher', 'blocked', 'chain', 'special'];
  var fails = [], checked = 0;
  R.forEach(function (f) {
    tiers.forEach(function (m) {
      [light, heavy].forEach(function (d) {
        var dist = f.reach[m] * SK.SC;
        var half = d.w.tor * SK.SC / 2;
        for (var i = 0; i < f.moves[m].length; i++) {
          var k = f.moves[m][i];
          dist -= (k.dx || 0) * SK.SC;
          if (!k.hit) continue;
          var c = SK.fk(SK.pose(f, k.p), f)[k.hit].x;
          var short = (dist - half) - c - 4, past = c - dist - 6;
          checked++;
          if (short > 0 || past > 0) fails.push(f.key + ' ' + m + ' vs ' + d.key + ': contact ' + c.toFixed(1) + ' hip distance ' + dist.toFixed(1));
          if (k.knock) break;
          dist += (k.push || 7) * SK.SC;
        }
      });
    });
  });
  assert.ok(checked > 100, 'only checked ' + checked + ' contacts');
  assert.deepEqual(fails, []);
});

function keyPoses(f, m) { return f.moves[m].map(function (k) { return { key: k, pose: SK.pose(f, k.p) }; }); }

// air is in pixels; a fighter stands about 95 to 100 px tall, so 46 px is close to half their height
var JUMP = 46, FLIP = 40;

test('launchers jump in an arc', function () {
  R.forEach(function (f) {
    var ks = keyPoses(f, 'launcher'), peak = 0, top = -1, hit = -1;
    ks.forEach(function (e, i) { if (e.pose.air > peak) { peak = e.pose.air; top = i; } if (e.key.hit) hit = i; });
    assert.ok(peak >= JUMP, f.key + ' launcher peaks at ' + peak);
    assert.ok(ks[hit].pose.air >= peak * 0.85, f.key + ' launcher contact is below the peak');
    assert.ok(ks.slice(0, top).some(function (e) { return e.pose.air > 0 && e.pose.air < peak; }), f.key + ' launcher has no rise key');
    assert.ok(ks.slice(top + 1).some(function (e) { return e.pose.air < peak; }), f.key + ' launcher never comes down');
  });
});

test('heavy hits spin for most fighters', function () {
  var spinners = R.filter(function (f) {
    return keyPoses(f, 'heavy').some(function (e) { return Math.abs(e.pose.rot) >= 300; });
  });
  assert.ok(spinners.length >= 6, 'only ' + spinners.length + ' heavy hits spin');
});

test('flips turn high in the air', function () {
  R.forEach(function (f) {
    ['heavy', 'chain'].forEach(function (m) {
      keyPoses(f, m).forEach(function (e) {
        var r = Math.abs(e.pose.rot) % 360;
        if (r > 0) assert.ok(e.pose.air >= FLIP, f.key + ' ' + m + ' turns at rot ' + e.pose.rot + ' with air ' + e.pose.air);
      });
    });
  });
});

test('chains finish in the air', function () {
  R.forEach(function (f) {
    var ks = keyPoses(f, 'chain'), last = -1;
    ks.forEach(function (e, i) { if (e.key.hit) last = i; });
    assert.ok(last > 0, f.key + ' chain has no hit');
    var hit = ks[last].pose, before = ks[last - 1].pose;
    assert.ok(hit.air >= 10 || (Math.abs(before.rot) >= 300 && before.air >= 10), f.key + ' chain finishes on the ground');
  });
});

test('specials leave the ground', function () {
  R.forEach(function (f) {
    assert.ok(keyPoses(f, 'special').some(function (e) { return e.pose.air >= 15; }), f.key + ' special stays below 15 air');
  });
});

test('fk follows the prototype: a plain stance on a known fighter', function () {
  var f = byKey('rho');
  var p = SK.fk(SK.pose(f, 'st1'), f);
  ['hip', 'neck', 'head', 'hF', 'hB', 'tF', 'tB', 'eF', 'eB', 'kF', 'kB'].forEach(function (k) {
    assert.ok(isFinite(p[k].x) && isFinite(p[k].y), k);
  });
  assert.ok(p.head.y < p.hip.y, 'head above hip (y grows downwards)');
  assert.ok(p.low > 0, 'lowest point is below the hip');
  assert.ok(p.hF.x > p.hip.x, 'front hand towards the opponent');
});

test('mix and ease', function () {
  var a = SK.PO.st1, b = SK.PO.jab;
  assert.deepEqual(SK.mix(a, b, 0), a);
  assert.deepEqual(SK.mix(a, b, 1), b);
  assert.equal(SK.mix(a, b, 0.5).lean, (a.lean + b.lean) / 2);
  ['out', 'in', 'io', 'lin'].forEach(function (e) {
    assert.equal(SK.ease(e, 0), 0);
    assert.equal(SK.ease(e, 1), 1);
  });
  assert.equal(SK.ease('io', 0.5), 0.5);
  assert.equal(SK.SC, 1.4);
  assert.equal(SK.GY, 184);
});

test('no em dashes in fighter text', function () {
  assert.ok(JSON.stringify(R).indexOf('—') < 0);
});
