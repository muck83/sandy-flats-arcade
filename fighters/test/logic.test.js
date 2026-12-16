'use strict';
var test = require('node:test');
var assert = require('node:assert/strict');
var F = require('../logic.js');

function q() { return { T: 5000, bonus: false }; }
function sim(a, b, qq, up) { return F.simulate(a, b, qq || q, up); }
// right answers with given took, spaced 1000ms apart
function rights(tooks, start) {
  return tooks.map(function (t, k) { return [k, 1, (start || 0) + (k + 1) * 1000, t]; });
}

test('tiers at the boundaries', function () {
  var exp = [[2999, 'launcher'], [3000, 'heavy'], [4999, 'heavy'], [5000, 'medium'], [7999, 'medium'],
    [8000, 'light'], [12499, 'light'], [12500, 'blocked']];
  exp.forEach(function (p) { assert.equal(F.tier(p[0], 5000), p[1], String(p[0])); });
});

test('damage rows', function () {
  [[2000, 89], [4000, 91], [6000, 93], [10000, 95], [13000, 100]].forEach(function (p) {
    assert.equal(sim([[0, 1, 1000, p[0]]], []).hp.B, p[1], String(p[0]));
  });
});

test('chain every third right', function () {
  var s = sim(rights([1000, 1000, 1000]), []);
  assert.deepEqual(s.events.map(function (e) { return e.move; }), ['launcher', 'launcher', 'chain']);
  assert.equal(s.hp.B, 100 - 11 - 11 - 14);
  assert.equal(s.meter.A, 1);
});

test('meter fills, special fires and empties', function () {
  var s = sim(rights([10000, 10000, 10000, 10000, 10000, 10000, 10000, 10000, 10000, 10000]), []);
  assert.equal(s.events[8].move, 'chain');
  assert.equal(s.events[8].meter.A, 3);
  var e = s.events[9];
  assert.equal(e.move, 'special'); assert.equal(e.dmg, 20); assert.equal(e.meter.A, 0);
  assert.equal(e.streak.A, 10);
});

test('wrong resets streak and loses a pip', function () {
  var log = [[0, 1, 1000, 1000], [1, 1, 2000, 1000], [2, 0, 3000, 1000], [3, 1, 4000, 1000]];
  var s = sim(log, []);
  assert.deepEqual(s.events.map(function (e) { return e.move; }), ['launcher', 'launcher', 'stumble', 'launcher']);
  var c = sim([[0, 1, 1, 1000], [1, 1, 2, 1000], [2, 1, 3, 1000], [3, 0, 4, 1000]], []);
  assert.equal(c.events[2].meter.A, 1);
  assert.equal(c.meter.A, 0);
  assert.equal(c.streak.A, 0);
});

test('blocked keeps streak', function () {
  var log = [[0, 1, 1000, 1000], [1, 1, 2000, 1000], [2, 1, 3000, 13000], [3, 1, 16000, 1000]];
  var s = sim(log, []);
  assert.equal(s.events[2].move, 'blocked');
  assert.equal(s.events[3].move, 'chain');
});

test('bonus rows', function () {
  var qb = function (i) { return { T: 5000, bonus: i === 1 }; };
  var s = sim([[0, 1, 1000, 1000], [1, 1, 2000, 1000]], [], qb);
  assert.equal(s.events[1].move, 'bonus'); assert.equal(s.events[1].dmg, 7);
  assert.equal(s.events[1].meter.A, 1); assert.equal(s.events[1].streak.A, 1);
  var m = sim([[0, 1, 1000, 1000], [1, 0, 2000, 1000], [2, 1, 3000, 1000], [3, 1, 4000, 1000]], [], qb);
  assert.equal(m.events[1].move, 'bonusMiss');
  assert.equal(m.events[3].move, 'chain');
});

test('meter caps at 3 for bonus gains', function () {
  var qb = function () { return { T: 5000, bonus: true }; };
  var s = sim(rights([1, 1, 1, 1, 1]), [], qb);
  assert.equal(s.meter.A, 3);
});

test('knockout stops the fight', function () {
  var a = [], k;
  for (k = 0; k < 9; k++) a.push([k, 1, 31000 + k * 1000, 1000]);
  // 9 fast rights: 11,11,14 x3 = 108, so the 9th is the knockout, moved to exactly 40000
  a = a.map(function (e, k) { return [e[0], e[1], k === 8 ? 40000 : e[2], e[3]]; });
  var b = [[0, 1, 40001, 1000]];
  var s = sim(a, b);
  assert.equal(s.ko, 'B'); assert.equal(s.endAt, 40000);
  assert.equal(s.hp.B, 0);
  assert.equal(s.hp.A, 100);
  assert.equal(s.events.filter(function (e) { return e.side === 'B'; }).length, 0);
  assert.equal(F.result(s, false).reason, 'ko');
  assert.equal(F.result(s, false).winner, 'A');
});

test('timer and tie-breaks', function () {
  var s = sim([[0, 1, 1000, 1000]], [[0, 1, 2000, 4000]]);
  assert.deepEqual(F.result(s, false), { winner: null, draw: false, reason: null });
  assert.deepEqual(F.result(s, true), { winner: 'A', draw: false, reason: 'hp' });
  var t = sim([[0, 1, 1000, 1000]], [[0, 1, 1000, 1500]]);
  assert.equal(t.hp.A, t.hp.B);
  assert.deepEqual(F.result(t, true), { winner: 'A', draw: false, reason: 'time' });
  var d = sim([[0, 1, 1000, 1000]], [[0, 1, 2000, 1000]]);
  assert.deepEqual(F.result(d, true), { winner: null, draw: true, reason: 'draw' });
});

test('equal health at the bell: more right answers first, then time', function () {
  // A: one right answer, too slow to land (blocked); B: one quick wrong answer. Same health, A took longer.
  var s = sim([[0, 1, 13000, 13000]], [[0, 0, 1000, 1000]]);
  assert.equal(s.hp.A, s.hp.B);
  assert.ok(s.took.A > s.took.B);
  assert.deepEqual(s.right, { A: 1, B: 0 });
  assert.deepEqual(F.result(s, true), { winner: 'A', draw: false, reason: 'right' });
  // not answering at all never beats answering
  assert.deepEqual(F.result(sim([], [[0, 1, 14000, 14000]]), true), { winner: 'B', draw: false, reason: 'right' });
  // right answers after the bell do not count
  var late = sim([[0, 1, 13000, 13000], [1, 1, 76000, 63000]], [[0, 1, 13000, 13000]]);
  assert.deepEqual(late.right, { A: 1, B: 1 });
});

test('edges: bell, same ms, after KO', function () {
  assert.equal(sim([[0, 1, 75000, 1000]], []).events.length, 1);
  assert.equal(sim([[0, 1, 75001, 1000]], []).events.length, 0);
  assert.equal(sim([[0, 1, 75000, 1000]], [], q, 999999).events.length, 1);
  var a = [[0, 1, 5000, 1000]], b = [[0, 1, 5000, 1000]];
  assert.deepEqual(sim(a, b).events.map(function (e) { return e.side; }), ['A', 'B']);
  var same = [[1, 1, 3000, 1000], [0, 1, 3000, 1000]];
  assert.deepEqual(sim(same, []).events.map(function (e) { return e.i; }), [0, 1]);
});

test('order independent', function () {
  var seed = 12345;
  function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
  function shuffle(a) { a = a.slice(); for (var k = a.length - 1; k > 0; k--) { var j = Math.floor(rnd() * (k + 1)); var t = a[k]; a[k] = a[j]; a[j] = t; } return a; }
  function toObj(a) { var o = {}; a.forEach(function (e, k) { o[k] = e; }); return o; }
  function mk() {
    var n = 5 + Math.floor(rnd() * 25), log = [];
    for (var k = 0; k < n; k++) log.push([k, rnd() < 0.7 ? 1 : 0, Math.floor(rnd() * 80000), Math.floor(rnd() * 14000)]);
    return log;
  }
  var qq = function (i) { return { T: 4000 + (i % 3) * 1000, bonus: i % 7 === 0 }; };
  for (var r = 0; r < 200; r++) {
    var a = mk(), b = mk();
    var base = F.simulate(a, b, qq);
    assert.deepEqual(F.simulate(shuffle(a), shuffle(b), qq), base);
    assert.deepEqual(F.simulate(toObj(shuffle(a)), toObj(shuffle(b)), qq), base);
  }
});

test('normLog cleans Firebase shapes', function () {
  var raw = { '0': [0, 1, 500, 400], '1': null, '2': 'x', '3': [1, 1, 100], '4': [2, 2, 300, 200],
    '5': [3, true, 200, 100], '6': [0, 0, 900, 900], '7': [-1, 1, 1, 1], '8': [4, 1, NaN, 1] };
  var copy = JSON.stringify(raw);
  var out = F.normLog(raw);
  assert.deepEqual(out, [[3, 1, 200, 100], [0, 1, 500, 400]]);
  assert.equal(JSON.stringify(raw), copy);
  assert.deepEqual(F.normLog([[1.5, 1, 5, 5], [0, 1, -1, 5]]), []);
  assert.deepEqual(F.normLog(null), []);
  assert.deepEqual(F.normLog([[1, 1, 5, 5], null, [0, 0, 5, 5]]), [[0, 0, 5, 5], [1, 1, 5, 5]]);
});

test('upTo shows the fight so far', function () {
  var a = rights([1000, 2000, 3000, 1000, 1000, 1000]);
  var b = [[0, 1, 2500, 1500], [1, 0, 9000, 1000]];
  var full = sim(a, b), part = sim(a, b, q, 4000);
  assert.ok(part.events.length > 0 && part.events.length < full.events.length);
  assert.deepEqual(part.events, full.events.slice(0, part.events.length));
  assert.equal(part.endAt, 4000);
});

test('event snapshots and no negative hp', function () {
  var s = sim(rights([1000, 1000, 1000]), [[0, 0, 500, 100]]);
  assert.deepEqual(s.events[0].hp, { A: 100, B: 100 });
  assert.deepEqual(s.events[0].meter, { A: 0, B: 0 });
  assert.ok(s.events[0].streak && s.events[1].streak.A === 1);
  var big = [];
  for (var k = 0; k < 30; k++) big.push([k, 1, 1000 + k, 1]);
  assert.equal(sim(big, []).hp.B, 0);
});

function perms(a) {
  if (a.length <= 1) return [a];
  var out = [];
  a.forEach(function (x, k) {
    perms(a.slice(0, k).concat(a.slice(k + 1))).forEach(function (r) { out.push([x].concat(r)); });
  });
  return out;
}

test('conflicting duplicates and same-at ties are order invariant', function () {
  var dup = [[0, 1, 100, 1000], [0, 0, 50, 1000], [1, 1, 300, 2000], [1, 1, 300, 1000], [1, 0, 300, 1000], [2, 1, 300, 500]];
  var base = F.normLog(dup);
  assert.deepEqual(base, [[0, 0, 50, 1000], [1, 0, 300, 1000], [2, 1, 300, 500]]);
  var baseSim = sim(dup, []);
  perms(dup).forEach(function (p) {
    assert.deepEqual(F.normLog(p), base);
    assert.deepEqual(sim(p, []), baseSim);
  });
  var tied = [[3, 1, 700, 1000], [1, 1, 700, 1000], [2, 0, 700, 1000], [0, 1, 700, 1000]];
  var tb = [[2, 1, 700, 1000], [0, 1, 700, 2000], [1, 1, 700, 1000]];
  var ref = sim(tied, tb);
  perms(tied).forEach(function (pa) {
    perms(tb).forEach(function (pb) { assert.deepEqual(sim(pa, pb), ref); });
  });
  assert.deepEqual(ref.events.slice(0, 4).map(function (e) { return e.side + e.i; }), ['A0', 'A1', 'A2', 'A3']);
});

/* F.simulate's per-answer rules now live in F.step, shared with Tag team. This is the rule as it was written inline in
   F.simulate before that, frozen here, to prove Solo's results didn't change. */
function oldSimulate(logA, logB, quiz) {
  var R = F.RULES, all = [];
  function tierDmg(name) { for (var k = 0; k < R.tiers.length; k++) if (R.tiers[k][1] === name) return R.tiers[k][2]; return R.blocked; }
  F.normLog(logA).forEach(function (e) { all.push({ side: 'A', e: e }); });
  F.normLog(logB).forEach(function (e) { all.push({ side: 'B', e: e }); });
  all.sort(function (x, y) { return x.e[2] - y.e[2] || (x.side === y.side ? x.e[0] - y.e[0] : x.side === 'A' ? -1 : 1); });
  var hp = { A: R.HP, B: R.HP }, meter = { A: 0, B: 0 }, streak = { A: 0, B: 0 }, took = { A: 0, B: 0 }, right = { A: 0, B: 0 };
  var events = [], ko = null, endAt = R.MATCH_MS;
  for (var n = 0; n < all.length; n++) {
    var side = all[n].side, e = all[n].e, i = e[0], ok = e[1], at = e[2];
    if (at > R.MATCH_MS) break;
    var foe = side === 'A' ? 'B' : 'A', q = quiz(i) || {}, move, dmg = 0;
    took[side] += e[3];
    if (ok) right[side] += 1;
    if (q.bonus) {
      if (ok) { move = 'bonus'; dmg = R.bonus; meter[side] = Math.min(R.PIPS, meter[side] + 1); } else move = 'bonusMiss';
    } else if (!ok) {
      move = 'stumble'; streak[side] = 0; meter[side] = Math.max(0, meter[side] - 1);
    } else {
      var t = F.tier(e[3], q.T);
      if (t === 'blocked') move = 'blocked';
      else {
        streak[side] += 1;
        if (meter[side] >= R.PIPS) { move = 'special'; dmg = R.special; meter[side] = 0; }
        else if (streak[side] % R.chainEvery === 0) { move = 'chain'; dmg = R.chain; meter[side] += 1; }
        else { move = t; dmg = tierDmg(t); }
      }
    }
    hp[foe] = Math.max(0, hp[foe] - dmg);
    events.push({ at: at, side: side, i: i, move: move, dmg: dmg, hp: { A: hp.A, B: hp.B }, meter: { A: meter.A, B: meter.B }, streak: { A: streak.A, B: streak.B } });
    if (hp[foe] === 0) { ko = foe; endAt = at; break; }
  }
  return { events: events, hp: hp, meter: meter, streak: streak, took: took, right: right, ko: ko, endAt: endAt };
}

test('shared step: 300 random fights match the old Solo rules', function () {
  var rng = require('../../showdown/logic.js').rng, seen = {};
  function quiz(i) { return { T: 3000 + (i % 4) * 1000, bonus: i % 7 === 6 }; }
  function log(r) {
    var out = [], at = 0;
    for (var i = 0; at < 80000; i++) {
      var T = quiz(i).T, took = Math.round(T * (0.3 + 2.7 * r()));
      at += took;
      out.push([i, r() < 0.15 ? 0 : 1, at, took]);
    }
    return out;
  }
  for (var s = 1; s <= 300; s++) {
    var r = rng(s), a = log(r), b = log(r);
    var now = F.simulate(a, b, quiz), was = oldSimulate(a, b, quiz);
    delete now.dance; // the dance counts are new; every old field must be identical
    assert.deepEqual(now, was, 'fight ' + s);
    now.events.forEach(function (e) { seen[e.move] = 1; });
  }
  ['bonus', 'bonusMiss', 'special', 'chain', 'stumble', 'blocked', 'launcher', 'heavy', 'medium', 'light'].forEach(function (m) {
    assert.ok(seen[m], 'the fights include ' + m);
  });
});
