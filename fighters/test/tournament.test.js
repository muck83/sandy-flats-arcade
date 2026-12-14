'use strict';
var test = require('node:test');
var assert = require('node:assert/strict');
var F = require('../logic.js');
var SD = require('../../showdown/logic.js');

function mk(n) { var p = {}; for (var k = 1; k <= n; k++) p['p' + k] = {}; return p; }
function quiz() { return { T: 5000, bonus: false }; }

/* play rounds: first of each pair wins; the bot gets no result row */
function play(players, rounds, seed) {
  var results = {}, done = [], r = SD.rng(seed || 7);
  for (var k = 0; k < rounds; k++) {
    var pairs = F.pairRound(players, results, done, r);
    done.push(pairs);
    results[k] = {};
    pairs.forEach(function (p) {
      results[k][p[0]] = { w: 1, dmg: 20 };
      if (p[1] !== 'bot') results[k][p[1]] = { w: 0, dmg: 5 };
    });
  }
  return done;
}

test('standings sort by wins then damage', function () {
  var s = F.standings({ a: {}, b: {}, c: {}, d: {} }, {
    0: { a: { w: 1, dmg: 30 }, b: { w: 0, dmg: 10 }, c: { w: 1, dmg: 50 }, d: { w: 0, dmg: 10 } },
    1: { a: { w: 0.5, dmg: 10 }, b: { w: 0.5, dmg: 10 } }
  });
  assert.deepEqual(s.map(function (x) { return x.id; }), ['a', 'c', 'b', 'd']);
  assert.deepEqual(s[0], { id: 'a', wins: 1.5, dmg: 40, played: 2 });
  assert.equal(s[3].played, 1);
  assert.ok(!s.some(function (x) { return x.id === 'bot'; }));
});

test('pairing: odd number fights Bob, never twice in a row', function () {
  var rounds = play(mk(5), 4), prev = null;
  rounds.forEach(function (pairs) {
    var bob = pairs.filter(function (p) { return p[1] === 'bot'; });
    assert.equal(bob.length, 1);
    assert.equal(pairs.length, 3);
    assert.notEqual(bob[0][0], prev);
    prev = bob[0][0];
  });
});

test('pairing avoids rematches', function () {
  /* 6 players, 2 rounds: always avoidable. Later rounds can run out of fresh opponents with L.pair's greedy pairing. */
  for (var seed = 1; seed <= 30; seed++) {
    var rounds = play(mk(6), 2, seed), seen = {};
    rounds.forEach(function (pairs) {
      pairs.forEach(function (p) {
        var key = [p[0], p[1]].sort().join('|');
        assert.ok(!seen[key], 'rematch ' + key + ' seed ' + seed);
        seen[key] = 1;
      });
    });
  }
});

test('gone players are not paired', function () {
  var players = mk(4); players.p2.gone = true;
  var pairs = F.pairRound(players, {}, [], SD.rng(3));
  var ids = [].concat.apply([], pairs);
  assert.ok(ids.indexOf('p2') < 0);
  assert.equal(pairs.length, 2);
  assert.ok(pairs.some(function (p) { return p[1] === 'bot'; }));
});

test('finalists are the top two; fewer than two gives null', function () {
  var s = F.standings(mk(3), { 0: { p3: { w: 1, dmg: 9 }, p1: { w: 0, dmg: 1 } } });
  assert.deepEqual(F.finalists(s), ['p3', 'p1']);
  assert.equal(F.finalists(F.standings(mk(1), {})), null);
  assert.equal(F.finalists([]), null);
});

test('best of three', function () {
  assert.equal(F.finalWinner(['A', 'A']), 'A');
  assert.equal(F.finalWinner(['A', 'B']), null);
  assert.equal(F.finalWinner(['A', 'B', 'B']), 'B');
  assert.equal(F.finalWinner(['D', 'A']), null);
  assert.equal(F.finalWinner(['D', 'A', 'A']), 'A');
  assert.equal(F.finalWinner([]), null);
});

test('finals cap at five rounds: more wins, or A when level', function () {
  assert.equal(F.finalWinner(['D', 'D', 'D', 'D', 'B']), 'B');
  assert.equal(F.finalWinner(['D', 'D', 'D', 'D', 'D']), 'A');
  assert.equal(F.finalWinner(['D', 'D', 'D', 'D']), null);
});

test("Bob's plan is deterministic and paced", function () {
  var a = F.botPlan(11, 2, 0, quiz), b = F.botPlan(11, 2, 0, quiz), c = F.botPlan(12, 2, 0, quiz);
  assert.deepEqual(a, b);
  assert.notDeepEqual(a, c);
  assert.deepEqual(F.normLog(a), a);
  assert.ok(a.length > 5);
  a.forEach(function (e) { assert.ok(e[2] <= 75000); });
  var wrong = 0, n = 0, m0 = 0, m4 = 0, c0 = 0, c4 = 0;
  for (var s = 1; s <= 50; s++) {
    F.botPlan(s, 1, 0, quiz).forEach(function (e) { n++; if (!e[1]) wrong++; m0 += e[3]; c0++; });
    F.botPlan(s, 1, 4, quiz).forEach(function (e) { m4 += e[3]; c4++; });
  }
  var share = wrong / n;
  assert.ok(share > 0.07 && share < 0.17, 'wrong share ' + share);
  assert.ok(m4 / c4 < m0 / c0);
});

test("Bob's plan leaves a 1.5 s gap after a wrong answer and answers bonus questions", function () {
  var plan = F.botPlan(5, 1, 0, function (i) { return { T: 4000, bonus: i % 4 === 3 }; });
  for (var k = 1; k < plan.length; k++) {
    var gap = plan[k][2] - plan[k][3] - plan[k - 1][2];
    assert.equal(gap, plan[k - 1][1] ? 0 : 1500);
  }
});

test('seedFor is deterministic and varies', function () {
  assert.equal(F.seedFor(5, 1, 2), F.seedFor(5, 1, 2));
  assert.notEqual(F.seedFor(5, 1, 2), F.seedFor(5, 2, 1));
  assert.ok(F.seedFor(5, 1, 2) >= 0);
});

test('crowd index follows the faster finalist', function () {
  assert.equal(F.crowdIndex([[0, 1, 1000, 1000]], [[0, 1, 1000, 1000], [1, 1, 2000, 1000], [2, 0, 3000, 1000]]), 3);
  assert.equal(F.crowdIndex([], []), 0);
});

test('reveal waits for both finalists', function () {
  var a = [[0, 1, 1000, 1000], [1, 1, 2000, 1000]], b = [[0, 1, 1500, 1500]];
  assert.equal(F.revealable(a, b, 0, false), true);
  assert.equal(F.revealable(a, b, 1, false), false);
  assert.equal(F.revealable(a, b, 1, true), true);
  assert.equal(F.revealable(a, [], 0, false), false);
});

test('crowd tally counts once per spectator per index', function () {
  var crowd = { s1: [[3, 1], [3, 0]], s2: [[3, 0], [3, 1]], s3: [[2, 1]], s4: { 0: [3, 1] } };
  assert.deepEqual(F.crowdTally(crowd, 3), { right: 2, total: 3 });
  assert.deepEqual(F.crowdTally(crowd, 2), { right: 1, total: 1 });
  assert.deepEqual(F.crowdTally({}, 0), { right: 0, total: 0 });
});

test('cheer every 5 seconds', function () {
  assert.equal(F.canCheer(1000, 5999), false);
  assert.equal(F.canCheer(1000, 6000), true);
  assert.equal(F.canCheer(null, 10), true);
});

test('practice XP caps per day and resets', function () {
  var r = F.practiceXp(undefined, '2026-12-14', 30);
  assert.deepEqual(r, { give: 30, got: { day: '2026-12-14', xp: 30 } });
  r = F.practiceXp({ day: '2026-12-14', xp: 140 }, '2026-12-14', 30);
  assert.deepEqual(r, { give: 10, got: { day: '2026-12-14', xp: 150 } });
  r = F.practiceXp(r.got, '2026-12-14', 30);
  assert.deepEqual(r, { give: 0, got: { day: '2026-12-14', xp: 150 } });
  r = F.practiceXp(r.got, '2026-12-15', 30);
  assert.deepEqual(r, { give: 30, got: { day: '2026-12-15', xp: 30 } });
  assert.equal(F.XP.practicePerDay, 150);
});
