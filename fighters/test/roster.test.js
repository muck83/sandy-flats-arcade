var test = require('node:test'), assert = require('node:assert');
var R = require('../roster.js'), SK = require('../skeleton.js');

function sum(keys) { return keys.reduce(function (a, k) { return a + k.t; }, 0); }
function byKey(key) { return R.filter(function (f) { return f.key === key; })[0]; }
function allKeys(f) {
  var out = [];
  Object.keys(f.moves).forEach(function (m) { f.moves[m].forEach(function (k) { out.push({ move: m, key: k }); }); });
  return out;
}

var BOSSES = ['dusty', 'juno', 'cass', 'otto', 'tex', 'nova'];
var PLAYABLE = R.filter(function (f) { return !f.boss && !f.cpu; });
var TIERS = ['light', 'medium', 'heavy', 'launcher', 'blocked', 'chain', 'special', 'stumble', 'hit', 'knockdown', 'block', 'taunt', 'victory'];
function total(f, m) { return sum(f.moves[m]); }

test('roster has 8 players, Bob and six bosses', function () {
  assert.ok(Array.isArray(R));
  assert.equal(R.length, 15);
  var cpu = R.filter(function (f) { return f.cpu; });
  assert.equal(cpu.length, 1);
  assert.equal(cpu[0].key, 'bob');
  var keys = R.map(function (f) { return f.key; });
  assert.equal(new Set(keys).size, 15);
});

test('the six new bosses and Bob are the bosses', function () {
  var bosses = R.filter(function (f) { return f.boss; }).map(function (f) { return f.key; }).sort();
  assert.deepEqual(bosses, BOSSES.concat('bob').sort());
  BOSSES.forEach(function (k) { assert.equal(byKey(k).cpu, false, k + ' is not a computer fighter'); });
  assert.equal(byKey('bob').cpu, true);
  var names = { dusty: 'Dusty Gale|the Dust Devil', juno: 'Juno Spark|the Neon Flicker', cass: 'Cass Quarry|the Rockbreaker',
    otto: 'Otto Mirage|the Heat Haze', tex: 'Tex Anvil|the Ironworker', nova: 'Nova Crown|the Champion' };
  BOSSES.forEach(function (k) { assert.equal(byKey(k).name + '|' + byKey(k).title, names[k]); });
});

test('bosses are built within the roster: no lighter or heavier than the playable fighters', function () {
  var tors = PLAYABLE.map(function (f) { return f.w.tor; }), lo = Math.min.apply(null, tors), hi = Math.max.apply(null, tors);
  BOSSES.forEach(function (k) {
    var t = byKey(k).w.tor;
    assert.ok(t > lo && t < hi, k + ' torso ' + t + ' is outside ' + lo + ' to ' + hi);
  });
});

test('each boss has a named special, colours, a look and lines like the cast', function () {
  var kes = byKey('kes');
  BOSSES.forEach(function (k) {
    var f = byKey(k);
    assert.ok(/^[A-Z][A-Z' ]+[A-Z]$/.test(f.special), k + ' special name ' + f.special);
    Object.keys(kes.col).forEach(function (c) { assert.ok(/^#[0-9a-f]{6}$/.test(f.col[c]), k + ' colour ' + c); });
    ['hair', 'headwear', 'trail', 'torso'].forEach(function (g) { assert.ok(f.features[g] && f.features[g].style, k + ' feature ' + g); });
    Object.keys(kes.lines).forEach(function (m) { assert.ok(f.lines[m] && f.lines[m].length >= 2, k + ' lines ' + m); });
    assert.ok(f.effects && f.effects.special && f.effects.special.length, k + ' special effects');
    assert.ok(f.po.st1 && f.po.st2 && f.po.cheer && f.po.cheer2, k + ' has its own idle and victory poses');
  });
});

test('each boss has its boss detail', function () {
  var ft = function (k) { return byKey(k).features; };
  assert.equal(ft('dusty').trail.style, 'longscarf');
  assert.equal(ft('juno').gloves.style, 'glow');
  assert.equal(ft('cass').gloves.style, 'stone');
  assert.ok(byKey('otto').moves.special.filter(function (k) { return k.fx === 'mirage'; }).length >= 2, 'Otto leaves afterimages');
  assert.equal(ft('tex').torso.style, 'apron');
  assert.equal(ft('tex').boots.style, 'heavy');
  assert.equal(ft('nova').trail.style, 'cape');
  assert.equal(ft('nova').belt.style, 'gold');
});

test('bosses fight by the same rules: move times and reach of their weight class', function () {
  BOSSES.forEach(function (k) {
    var f = byKey(k);
    var peers = R.filter(function (p) { return !p.boss && p.reach.light === f.reach.light; });
    assert.ok(peers.length >= 2, k + ' reach ' + f.reach.light + ' matches no weight class');
    peers.forEach(function (p) {
      TIERS.forEach(function (m) { assert.equal(total(f, m), total(p, m), k + ' ' + m + ' time differs from ' + p.key); });
      ['light', 'medium', 'heavy', 'launcher', 'blocked', 'chain', 'stumble'].forEach(function (m) { assert.equal(f.reach[m], p.reach[m], k + ' ' + m + ' reach'); });
      var minor = function (x) { return x.moves.chain.filter(function (q) { return q.hit; }).length; };
      assert.equal(minor(f), minor(p), k + ' chain contacts');
      var knocks = function (x) { return x.moves.special.filter(function (q) { return q.knock; }).length; };
      assert.equal(knocks(f), 1, k + ' special knocks down once');
    });
  });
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
  // against the lightest and the heaviest body in the whole roster; a shot flies to the defender, so it has no reach check
  var light = R.reduce(function (a, b) { return a.w.tor < b.w.tor ? a : b; });
  var heavy = R.reduce(function (a, b) { return a.w.tor > b.w.tor ? a : b; });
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
          if (k.shot || k.tool) { if (k.knock) break; dist += (k.push || 7) * SK.SC; continue; }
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

// a grab launcher (a lift and toss) throws the defender instead of jumping
function grabs(f, m) { return f.moves[m].some(function (k) { return k.grab; }); }

test('launchers jump in an arc', function () {
  R.forEach(function (f) {
    if (grabs(f, 'launcher')) {
      assert.ok(f.moves.launcher.some(function (k) { return k.throw != null || k.knock; }), f.key + ' grab launcher never throws');
      return;
    }
    var ks = keyPoses(f, 'launcher'), peak = 0, top = -1, hit = -1;
    ks.forEach(function (e, i) { if (e.pose.air > peak) { peak = e.pose.air; top = i; } if (e.key.hit) hit = i; });
    assert.ok(peak >= JUMP, f.key + ' launcher peaks at ' + peak);
    assert.ok(ks[hit].pose.air >= peak * 0.85, f.key + ' launcher contact is below the peak');
    assert.ok(ks.slice(0, top).some(function (e) { return e.pose.air > 0 && e.pose.air < peak; }), f.key + ' launcher has no rise key');
    assert.ok(ks.slice(top + 1).some(function (e) { return e.pose.air < peak; }), f.key + ' launcher never comes down');
  });
});

test('at least four fighters spin in a heavy or chain', function () {
  var spinners = PLAYABLE.filter(function (f) {
    return ['heavy', 'chain'].some(function (m) { return keyPoses(f, m).some(function (e) { return Math.abs(e.pose.rot) >= 300; }); });
  });
  assert.ok(spinners.length >= 4, 'only ' + spinners.length + ' fighters spin');
});

test('each playable fighter has at least two moves besides the special that leave the ground', function () {
  PLAYABLE.forEach(function (f) {
    // their own attacks, not the reactions (a knockdown always flies)
    var up = ['light', 'medium', 'heavy', 'launcher', 'blocked', 'chain', 'stumble'].filter(function (m) {
      return keyPoses(f, m).some(function (e) { return e.pose.air >= 15; });
    });
    assert.ok(up.length >= 2, f.key + ' leaves the ground only in ' + up.join(', '));
  });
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

test('every fighter has its own 4-arrow dance', function () {
  var list = R;
  assert.equal(list.length, 15);
  list.forEach(function (f) {
    assert.equal(f.dance.length, 4, f.key);
    f.dance.forEach(function (d, k) {
      assert.ok(['up', 'down', 'left', 'right'].indexOf(d) >= 0, f.key + ' arrow ' + k);
      if (k) assert.notEqual(d, f.dance[k - 1], f.key + ' repeats an arrow');
    });
  });
  assert.equal(new Set(list.map(function (f) { return f.dance.join(); })).size, 15);
});
