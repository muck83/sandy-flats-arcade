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
