'use strict';
var test = require('node:test');
var assert = require('node:assert/strict');
var F = require('../logic.js');
var R = F.RULES;

function quiz(i) { return { T: 4000, bonus: i % 5 === 4 }; }
// n right answers 1000 ms apart (at from+1000 ... ), took 1500; indexes start at `from`
function rights(n, from, took) {
  var out = [], f = from || 0;
  for (var k = 0; k < n; k++) out.push([f + k, 1, (f + k + 1) * 1000, took || 1500]);
  return out;
}
function danceEvents(sim) { return sim.events.filter(function (e) { return e.move === 'dance' || e.move === 'danceMiss'; }); }
function dmgOf(events) { return events.reduce(function (s, e) { return s + e.dmg; }, 0); }

test('rules', function () {
  assert.equal(R.DANCE_EVERY, 5);
  assert.equal(R.DANCE_ARROWS, 4);
  assert.equal(R.DANCE_MS, 5500);
  assert.equal(R.danceAll, 18);
  assert.equal(R.danceThree, 10);
  assert.deepEqual([0, 1, 2, 3, 4].map(F.danceDmg), [0, 0, 0, 10, 18]);
  assert.equal(F.simulate.length, 4);
});

test('dances: malformed dropped', function () {
  var raw = { a: ['dnc', 4, 9000], b: ['dnc', 7, 1], c: ['dnc', -1, 2], d: ['dnc', '4', 3], e: ['dnc', 2.5, 4],
    f: ['dnc', 3, -5], g: ['dnc', 3, 9000], h: [0, 1, 100, 900] };
  var copy = JSON.stringify(raw);
  assert.deepEqual(F.dances(raw), [{ hits: 3, at: 9000 }]);
  assert.equal(JSON.stringify(raw), copy, 'input not mutated');
  assert.deepEqual(F.normLog(raw), [[0, 1, 100, 900]]);
});

test('a dance after 5 correct lands', function () {
  var base = F.simulate(rights(5), [], quiz);
  var answersDmg = dmgOf(base.events);
  var sim = F.simulate(rights(5).concat([['dnc', 4, 9000]]), [], quiz);
  var last = sim.events[sim.events.length - 1];
  assert.equal(last.move, 'dance');
  assert.equal(last.hits, 4);
  assert.equal(last.dmg, 18);
  assert.equal(last.side, 'A');
  assert.equal(last.at, 9000);
  assert.equal(sim.hp.B, 100 - answersDmg - 18);
  assert.equal(sim.dance.A, 0);
  assert.equal('i' in last, false);
  var three = F.simulate(rights(5).concat([['dnc', 3, 9000]]), [], quiz);
  assert.equal(three.events[three.events.length - 1].dmg, 10);
  var two = F.simulate(rights(5).concat([['dnc', 2, 9000]]), [], quiz);
  var l2 = two.events[two.events.length - 1];
  assert.equal(l2.move, 'danceMiss');
  assert.equal(l2.dmg, 0);
  assert.equal(two.hp.B, 100 - answersDmg);
});

test('not entitled is ignored', function () {
  var base = F.simulate(rights(4), [], quiz);
  var sim = F.simulate(rights(4).concat([['dnc', 4, 9000]]), [], quiz);
  assert.equal(danceEvents(sim).length, 0);
  assert.equal(sim.hp.B, base.hp.B);
  assert.equal(sim.dance.A, 4);
  assert.equal(F.danceReady(sim, 'A'), false);
  var ready = F.simulate(rights(5), [], quiz);
  assert.equal(F.danceReady(ready, 'A'), true);
  assert.equal(F.danceReady(F.simulate(rights(5).concat([['dnc', 4, 9000]]), [], quiz), 'A'), false);
});

test('entitlement caps damage', function () {
  var log = rights(10, 0, 20000).concat([['dnc', 4, 5500], ['dnc', 4, 5600], ['dnc', 4, 12000], ['dnc', 4, 13000]]);
  var ev = danceEvents(F.simulate(log, [], quiz));
  assert.deepEqual(ev.map(function (e) { return e.at; }), [5500, 12000]);
});

test('a skip resets the count', function () {
  var sim = F.simulate(rights(5).concat([['dnc', 0, 6000]]), [], quiz);
  var ev = danceEvents(sim);
  assert.equal(ev.length, 1);
  assert.equal(ev[0].move, 'danceMiss');
  assert.equal(sim.dance.A, 0);
});

test('wrong answers don\'t count, bonus and blocked do', function () {
  // 4 rights, a wrong, then a blocked right (took 20000): 5 correct only because the blocked one counts
  var log = rights(4).concat([[4, 0, 5000, 1500], [5, 1, 6000, 20000], ['dnc', 4, 9000].slice()]);
  log = log.slice(0, 6).concat([['dnc', 4, 9000]]);
  var sim = F.simulate(log, [], quiz);
  assert.equal(danceEvents(sim).length, 1);
  // without the blocked one it is only 4 correct
  var no = F.simulate(rights(4).concat([[4, 0, 5000, 1500], ['dnc', 4, 9000]]), [], quiz);
  assert.equal(danceEvents(no).length, 0);
  // bonus questions (i % 5 === 4) count: indexes 0..4 are 4 plain rights plus a bonus right
  var bonus = F.simulate(rights(5).concat([['dnc', 4, 9000]]), [], quiz);
  assert.equal(bonus.events[4].move, 'bonus');
  assert.equal(danceEvents(bonus).length, 1);
});

test('results unchanged by dances', function () {
  var log = rights(5);
  var base = F.simulate(log, [], quiz);
  var sim = F.simulate(log.concat([['dnc', 4, 9000]]), [], quiz);
  assert.deepEqual(sim.right, base.right);
  assert.deepEqual(sim.took, base.took);
  var ev = sim.events;
  var d = ev[ev.length - 1], prev = ev[ev.length - 2];
  assert.deepEqual(d.meter, prev.meter);
  assert.deepEqual(d.streak, prev.streak);
});

test('ties and late entries', function () {
  var five = rights(4).concat([[4, 1, 9000, 1500]]);
  assert.equal(danceEvents(F.simulate(five.concat([['dnc', 4, 9000]]), [], quiz)).length, 1);
  assert.equal(danceEvents(F.simulate(rights(5).concat([['dnc', 4, R.MATCH_MS + 1]]), [], quiz)).length, 0);
  // B is knocked out by A, then a later dance from A is ignored
  var big = [];
  for (var k = 0; k < 30; k++) big.push([k, 1, (k + 1) * 1000, 500]);
  var sim = F.simulate(big.concat([['dnc', 4, 60000]]), [], quiz);
  assert.equal(sim.ko, 'B');
  assert.equal(danceEvents(sim).length, 0);
  assert.equal(F.danceReady(sim, 'A'), false);
});

test('featured counts a dance', function () {
  var quiet = { events: [{ at: 1000, move: 'light' }], hp: { A: 50, B: 50 }, ko: null, right: { A: 1, B: 1 }, took: { A: 1, B: 1 } };
  var dancing = { events: [{ at: 9000, move: 'dance' }], hp: { A: 90, B: 20 }, ko: null, right: { A: 1, B: 1 }, took: { A: 1, B: 1 } };
  var list = [{ id: 'm1', sim: quiet }, { id: 'm2', sim: dancing }];
  assert.equal(F.featured(list, null, 10000).id, 'm2');
});

test('bot dances', function () {
  var plan = F.botPlan(7, 1, 0, quiz);
  assert.deepEqual(F.normLog(F.botFullLog(7, 1, 0, quiz)), plan);
  assert.deepEqual(F.botFullLog(7, 1, 0, quiz), F.botFullLog(7, 1, 0, quiz));
  assert.notDeepEqual(F.botFullLog(7, 1, 0, quiz), F.botFullLog(8, 1, 0, quiz));
  var four = 0, total = 0;
  for (var s = 1; s <= 200; s++) {
    var log = F.botFullLog(s, 1, 0, quiz), ds = F.dances(log);
    ds.forEach(function (d) { total += 1; if (d.hits === 4) four += 1; });
    if (s <= 20) {
      assert.ok(ds.length > 0, 'seed ' + s + ' dances');
      // Bob alone can knock the foe out; dances after that are rightly ignored, so count the ones before it
      var sim = F.simulate(log, [], quiz, R.MATCH_MS);
      var before = ds.filter(function (d) { return d.at <= sim.endAt; }).length;
      assert.equal(danceEvents(sim).length, before, 'seed ' + s);
    }
  }
  assert.ok(four / total > 0.4 && four / total < 0.6, 'share ' + four / total);
});

/* ---------- Tag team ---------- */
var T = require('../team.js');
function tq() { return { T: 5000, bonus: false }; }
function tfight(a, b, first, bots) { return { A: a, B: b, first: first || { A: 0, B: 0 }, bots: bots }; }
function tsim(a, b, up, first, bots) { return T.simulate(tfight(a, b, first, bots), tq, up); }
function tDance(s) { return s.events.filter(function (e) { return e.move === 'dance' || e.move === 'danceMiss'; }); }

test('team: a dance on the floor hits the other team\'s fighter', function () {
  var a0 = rights(5, 0, 1000).concat([['dnc', 4, 9000]]);
  var base = tsim([rights(5, 0, 1000), []], [[], []]);
  var s = tsim([a0, []], [[], []]);
  var d = tDance(s);
  assert.equal(d.length, 1);
  assert.equal(d[0].move, 'dance');
  assert.equal(d[0].team, 'A');
  assert.equal(d[0].idx, 0);
  assert.equal(d[0].dmg, 18);
  assert.equal(d[0].target, 0);
  assert.equal(d[0].hits, 4);
  assert.equal(s.dance.A[0], 0);
  assert.equal(s.hp.B[0], base.hp.B[0] - 18);
  assert.equal(base.dance.A[0], 5);
  var miss = tDance(tsim([rights(5, 0, 1000).concat([['dnc', 2, 9000]]), []], [[], []]));
  assert.equal(miss[0].move, 'danceMiss');
  assert.equal(miss[0].dmg, 0);
});

test('team: bench answers don\'t count, the count carries across tags', function () {
  var log = [
    [0, 1, 1000, 1000], [1, 1, 2000, 1000], [2, 1, 3000, 1000],
    ['tag', 3500],
    [3, 1, 4000, 1000], [4, 1, 5000, 1000],
    ['tag', 7000],
    [5, 1, 8000, 1000], [6, 1, 9000, 1000]
  ];
  var s = tsim([log, [['tag', 3500], ['tag', 7000]]], [[], []]);
  assert.equal(s.dance.A[0], 5);
  assert.equal(T.danceReady(s, 'A', 0), true);
  assert.equal(T.danceReady(s, 'A', 1), false);
  var early = tsim([log, []], [[], []], 6000);
  assert.equal(early.dance.A[0], 3, 'bench answers did not count');
  assert.equal(T.danceReady(early, 'A', 0), false);
});

test('team: a dance while benched or during a tag question is ignored and the count is kept', function () {
  // benched: A[0] earns 5, then a tag (written by either partner) swaps them out before the dance lands
  var five = rights(5, 0, 1000);
  var s1 = tsim([five.concat([['dnc', 4, 9000]]), [['tag', 6000]]], [[], []]);
  assert.equal(s1.active.A, 1);
  assert.equal(tDance(s1).length, 0);
  assert.ok(s1.dance.A[0] >= 5);
  // tag question open: B's bench fills the bar and opens question 0 at 6500; A[0]'s dance lands inside it
  var bLog = rights(5, 0, 1000).concat([['tt', 6500]]);
  var s2 = tsim([five.concat([['dnc', 4, 8000]]), []], [bLog, []], undefined, { A: 0, B: 1 });
  assert.equal(s2.events.filter(function (e) { return e.move === 'tagq'; }).length, 1);
  assert.equal(tDance(s2).length, 0);
  assert.ok(s2.dance.A[0] >= 5);
});

test('team: a student\'s dncd is ignored; a bot\'s lands', function () {
  var five = rights(5, 0, 1000);
  var log = five.concat([['dncd', 0, 4]]);
  var asBot = tsim([log, []], [[], []], undefined, undefined, { A: [true, false], B: [false, false] });
  var d = tDance(asBot);
  assert.equal(d.length, 1);
  assert.equal(d[0].at, 5000 + R.DANCE_MS);
  assert.equal(d[0].hits, 4);
  assert.equal(d[0].dmg, 18);
  assert.equal(asBot.dance.A[0], 0);
  var asStudent = tsim([log, []], [[], []]);
  assert.equal(tDance(asStudent).length, 0);
  assert.equal(asStudent.dance.A[0], 5);
  // one dance per 5 right: the second dncd waits for the next 5
  var ten = rights(5, 0, 90000).concat(rights(5, 12, 90000), [['dncd', 0, 3], ['dncd', 1, 4]]);
  var two = tDance(tsim([ten, []], [[], []], undefined, undefined, { A: [true, false], B: [false, false] }));
  assert.deepEqual(two.map(function (e) { return e.hits; }), [3, 4]);
});

test('team: botLog keeps its answers and tags', function () {
  var log = T.botLog(7, 1, tq, 'team');
  assert.deepEqual(T.botDances(log).length, 20);
  assert.deepEqual(T.botLog(7, 1, tq, 'partner').slice(0, F.botPlan(7, 1, 0, tq).length), F.botPlan(7, 1, 0, tq));
  var ds = T.botDances(log);
  ds.forEach(function (d, k) { assert.equal(d.k, k); assert.ok(d.hits >= 2 && d.hits <= 4); });
  assert.deepEqual(F.dances(log), [], 'no student-style dnc entries');
  assert.deepEqual(T.botDances({ a: ['dncd', 1, 3], b: ['dncd', 1, 2], c: ['dncd', 0, 5], d: ['dncd', 0.5, 2], e: ['dncd', 2, 4] }),
    [{ k: 1, hits: 2 }, { k: 2, hits: 4 }]);
});

test('team: featured counts a dance', function () {
  function s(move, at, hpB) {
    return { events: [{ at: at, move: move }], hp: { A: [100, 100], B: [hpB, 100] }, ko: null, right: { A: 1, B: 1 }, took: { A: 1, B: 1 }, endAt: 60000 };
  }
  var list = [{ id: 'm1', sim: s('light', 1000, 90) }, { id: 'm2', sim: s('dance', 9000, 82) }];
  assert.equal(T.featured(list, null, 10000).id, 'm2');
});

/* ---------- Task 5: the final's cut, and the offer on resume ---------- */
test('upTo keeps the answers and the dance entries up to t', function () {
  var log = rights(5).concat([['dnc', 4, 9000], ['tag', 9500], ['dnc', 3, 'x'], [5, 1, 12000, 1500]]);
  assert.deepEqual(F.upTo(log, 9000), rights(5).concat([['dnc', 4, 9000]]));
  assert.deepEqual(F.upTo(log, 8999), rights(5));
  // a Firebase object as saved, cut the same way; the simulated fight equals the one from the whole log at that time
  var obj = {}; log.forEach(function (e, k) { obj[k] = e; });
  assert.deepEqual(F.upTo(obj, 9000), F.upTo(log, 9000));
  assert.deepEqual(F.simulate(F.upTo(obj, 10000), [], quiz, 10000), F.simulate(log, [], quiz, 10000));
  assert.equal(danceEvents(F.simulate(F.upTo(log, 10000), [], quiz, 10000)).length, 1);
  assert.deepEqual(F.upTo(null, 5000), []);
});

test('resume: a saved log with 5 right and no dance offers it at once; after a skip or a dance it does not', function () {
  function saved(log) { var o = {}; log.forEach(function (e, k) { o[k] = e; }); return o; } // as Firebase gives it back
  assert.equal(F.danceReady(F.simulate(saved(rights(5)), [], quiz, 6000), 'A'), true, 'reload mid-dance: offered again');
  assert.equal(F.danceReady(F.simulate(saved(rights(5).concat([['dnc', 0, 6000]])), [], quiz, 7000), 'A'), false, 'after a skip');
  assert.equal(F.danceReady(F.simulate(saved(rights(5).concat([['dnc', 4, 6000]])), [], quiz, 7000), 'A'), false, 'after a dance');
  assert.equal(F.danceReady(F.simulate(saved(rights(4)), [], quiz, 6000), 'A'), false);
  // side B (the right-hand student in a live match) the same
  assert.equal(F.danceReady(F.simulate([], saved(rights(5)), quiz, 6000), 'B'), true);
});

test('team resume: offered on the floor with no tag question open, not on the bench or during one', function () {
  var five = rights(5, 0, 1000);
  assert.equal(T.danceReady(tsim([five, []], [[], []], 6000), 'A', 0), true);
  assert.equal(T.danceReady(tsim([five, [['tag', 6000]]], [[], []], 6500), 'A', 0), false, 'benched');
  var bLog = rights(5, 0, 1000).concat([['tt', 6500]]);
  var open = tsim([five, []], [bLog, []], 7000, { A: 0, B: 1 });
  assert.ok(open.open);
  assert.equal(T.danceReady(open, 'A', 0), false, 'tag question open');
});
