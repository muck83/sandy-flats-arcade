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

// is there a pairing of these ids with no repeat of an earlier round? (brute force, for the test)
function freePairing(ids, met) {
  if (!ids.length) return true;
  for (var k = 1; k < ids.length; k++) {
    if (met[ids[0] + '|' + ids[k]]) continue;
    if (freePairing(ids.slice(1, k).concat(ids.slice(k + 1)), met)) return true;
  }
  return false;
}

test('pairing avoids rematches whenever it can', function () {
  /* 6 players, 4 rounds, the winners' results from play(). Showdown's greedy pairing repeats a match for some seeds;
     pairRound must not, whenever a pairing with no rematch exists. */
  var greedyRepeats = 0;
  for (var seed = 1; seed <= 40; seed++) {
    var players = mk(6), results = {}, done = [], r = SD.rng(seed);
    for (var k = 0; k < 4; k++) {
      var met = {};
      done.forEach(function (rd) { rd.forEach(function (p) { met[p[0] + '|' + p[1]] = met[p[1] + '|' + p[0]] = 1; }); });
      var greedy = SD.pair(F.standings(players, results).map(function (x) { return { id: x.id, wins: x.wins, pts: x.dmg }; }), done, SD.rng(seed * 31 + k));
      if (greedy.some(function (p) { return met[p[0] + '|' + p[1]]; })) greedyRepeats++;
      var pairs = F.pairRound(players, results, done, r);
      var ids = [].concat.apply([], pairs);
      assert.equal(pairs.length, 3); assert.equal(new Set(ids).size, 6);
      var repeat = pairs.some(function (p) { return met[p[0] + '|' + p[1]]; });
      if (repeat) assert.ok(!freePairing(Object.keys(players), met), 'avoidable rematch, seed ' + seed + ' round ' + (k + 1));
      done.push(pairs); results[k] = {};
      pairs.forEach(function (p) { results[k][p[0]] = { w: 1, dmg: 20 }; results[k][p[1]] = { w: 0, dmg: 5 }; });
    }
  }
  assert.ok(greedyRepeats > 0, 'the greedy pairing does repeat here, so the test means something');
});

test('pairing is the same for the same seed', function () {
  var a = play(mk(7), 4, 11), b = play(mk(7), 4, 11);
  assert.deepEqual(a, b);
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
  var crowd = { s1: [[3, 1, '2'], [3, 0, '2']], s2: [[3, 0, '2'], [3, 1, '2']], s3: [[2, 1, '2']], s4: { 0: [3, 1, '2'] } };
  assert.deepEqual(F.crowdTally(crowd, 3, '2'), { right: 2, total: 3 });
  assert.deepEqual(F.crowdTally(crowd, 2, '2'), { right: 1, total: 1 });
  assert.deepEqual(F.crowdTally({}, 0, '1'), { right: 0, total: 0 });
});

test('crowd tally keeps final rounds apart', function () {
  // index 0 comes round again in every final round: each round counts only its own answers
  var crowd = { s1: [[0, 1, 'f1'], [1, 1, 'f1'], [0, 0, 'f2']], s2: [[0, 0, 'f1'], [0, 1, 'f2'], [0, 0, 'f2']], s3: [[0, 1, '3']], s4: [[0, 1]] };
  assert.deepEqual(F.crowdTally(crowd, 0, 'f1'), { right: 1, total: 2 });
  assert.deepEqual(F.crowdTally(crowd, 0, 'f2'), { right: 1, total: 2 });
  assert.deepEqual(F.crowdTally(crowd, 1, 'f1'), { right: 1, total: 1 });
  assert.deepEqual(F.crowdTally(crowd, 0, 'f3'), { right: 0, total: 0 });
  assert.deepEqual(F.crowdTally(crowd, 0, '3'), { right: 1, total: 1 });
});

test('unknown cheers are dropped', function () {
  assert.deepEqual(F.CHEERS.map(function (c) { return c.id; }), ['fire', 'clap', 'goA', 'goB', 'chain']);
  assert.equal(F.cheerText('fire', 'Kes', 'Pip'), '🔥');
  assert.equal(F.cheerText('clap'), '👏');
  assert.equal(F.cheerText('goA', 'Kes', 'Pip'), 'Go Kes!');
  assert.equal(F.cheerText('goB', 'Kes', 'Pip'), 'Go Pip!');
  assert.equal(F.cheerText('chain', 'Kes', 'Pip'), 'What a chain!');
  assert.equal(F.cheerText('You are rubbish', 'Kes', 'Pip'), null);
  assert.equal(F.cheerText('Go Kes!', 'Kes', 'Pip'), null, 'words are not ids');
  assert.equal(F.cheerText('goA', null, 'Pip'), null, 'a Go cheer needs a name');
  assert.equal(F.cheerText(undefined), null);
  assert.equal(F.cheerText({ id: 'fire' }), null);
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

/* ---------- the board: featured fight and round end ---------- */
function ev(at, side, move, hp) { return { at: at, side: side, i: 0, move: move, dmg: 0, hp: hp, meter: { A: 0, B: 0 }, streak: { A: 0, B: 0 } }; }
function sim(hpA, hpB, events, ko) { return { events: events || [], hp: { A: hpA, B: hpB }, meter: { A: 0, B: 0 }, streak: { A: 0, B: 0 }, took: { A: 0, B: 0 }, ko: ko || null, endAt: 75000 }; }

test('featured prefers a fresh special, then the closest match', function () {
  var sims = [
    { id: 0, sim: sim(100, 40) },
    { id: 1, sim: sim(60, 55) },
    { id: 2, sim: sim(80, 50, [ev(19000, 'A', 'special', { A: 80, B: 50 })]) }
  ];
  // a special 1 s ago wins over the closest match
  assert.deepEqual(F.featured(sims, null, 20000), { id: 2, at: 20000 });
  // the special is stale after 3 s: the closest unfinished match (hp gap 5) wins
  assert.deepEqual(F.featured(sims, null, 22001), { id: 1, at: 22001 });
  // a special exactly 3 s ago still counts
  assert.equal(F.featured(sims, null, 22000).id, 2);
  // a special still in the future (Bob's plan) does not count
  assert.equal(F.featured(sims, null, 18000).id, 1);
  // a knocked-out match is finished, so it is not the closest
  var withKo = sims.concat([{ id: 3, sim: sim(0, 2, [], 'A') }]);
  assert.equal(F.featured(withKo, null, 30000).id, 1);
  assert.deepEqual(F.featured([], null, 1000), null);
});

test('featured switches at most every 8 seconds', function () {
  var sims = [{ id: 0, sim: sim(100, 40) }, { id: 1, sim: sim(60, 55) }];
  var last = { id: 0, at: 10000 };
  assert.equal(F.featured(sims, last, 17999), last);
  assert.deepEqual(F.featured(sims, last, 18000), { id: 1, at: 18000 });
  // a fresh special waits for the hold too
  var sp = [{ id: 0, sim: sim(100, 40) }, { id: 1, sim: sim(60, 55, [ev(15000, 'B', 'special', { A: 60, B: 55 })]) }];
  assert.equal(F.featured(sp, last, 16000), last);
  // staying on the same match keeps the old time, so a better one can take over straight away
  var same = { id: 1, at: 1000 };
  assert.equal(F.featured(sims, same, 20000), same);
  // the held match vanished (a new round): choose again
  assert.deepEqual(F.featured(sims, { id: 9, at: 19000 }, 20000), { id: 1, at: 20000 });
  // everything finished: stay where we are
  var done = [{ id: 0, sim: sim(0, 50, [], 'A') }, { id: 1, sim: sim(20, 0, [], 'B') }];
  assert.equal(F.featured(done, { id: 1, at: 0 }, 50000).id, 1);
  assert.equal(F.featured(done, null, 50000).id, 0);
});

test('round over when every match has a result', function () {
  var grace = F.RULES.MATCH_MS + F.RULES.GRACE_MS;
  var ko = sim(0, 30, [], 'A'), live = sim(50, 60), level = sim(50, 50);
  assert.equal(F.roundOver([ko, ko], 1000), true);
  assert.equal(F.roundOver([ko, live], 74000), false);
  // the bell, then a short grace for late answers to arrive
  assert.equal(F.roundOver([ko, live], grace - 1), false);
  assert.equal(F.roundOver([ko, live], grace), true);
  // a dead heat on health and time is a draw, which is a result
  assert.equal(F.roundOver([level], grace), true);
  assert.equal(F.roundOver([], grace), false);
});
