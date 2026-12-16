'use strict';
var test = require('node:test');
var assert = require('node:assert/strict');
var F = require('../logic.js');
var R = require('../roster.js');
var RIG_MOVES = require('../moves.js');

function quiz(i) { return { T: 4000, bonus: i % 5 === 4 }; }
// A mixed pair of logs: fast, slow, wrong, bonus, enough rights for chains and a special.
var LOG_A = [[0, 1, 2000, 1500], [1, 1, 5000, 2600], [2, 1, 8000, 2000], [3, 0, 11000, 3000], [4, 1, 14000, 2500],
  [5, 1, 17000, 1000], [6, 1, 20000, 900], [7, 1, 23000, 2000], [8, 1, 26000, 11000], [9, 1, 30000, 1200],
  [10, 1, 33000, 1100], [11, 1, 36000, 1000], [12, 1, 39000, 900], [13, 1, 42000, 800], [14, 1, 45000, 700]];
var LOG_B = [[0, 1, 2500, 3000], [1, 0, 6000, 3000], [2, 1, 9500, 6000], [3, 1, 13000, 3000], [4, 0, 16000, 3000],
  [5, 1, 19000, 2000], [6, 1, 22500, 3500], [7, 1, 26000, 3000]];

function contacts(keys) { return keys.filter(function (k) { return k.hit; }).length; }

test('every fighter does the same damage for the same log', function () {
  assert.equal(F.simulate.length, 4, 'simulate takes logs, quiz and time only: no fighter');
  var base = F.simulate(LOG_A, LOG_B, quiz);
  assert.ok(base.events.length > 10);
  R.forEach(function (a) {
    R.forEach(function (b) {
      assert.deepEqual(F.simulate(LOG_A, LOG_B, quiz), base, a.key + ' v ' + b.key);
    });
  });
});

test('every fighter does the same damage for the same log, dances included', function () {
  // simulate takes no fighter (checked above), so a loop over fighter pairs could not tell them apart: instead the
  // dance damage is checked once against the shared rules table, which holds the only dance numbers
  // each side's DANCE_EVERY-th (8th) right answer earns its dance: A's at 26000, B's (two more rights) at 28000;
  // the foe is knocked out at 33000 in these logs, so the dances sit before that
  assert.equal(F.RULES.DANCE_EVERY, 8);
  var A = LOG_A.concat([['dnc', 3, 26500]]), B = LOG_B.concat([[8, 1, 27000, 3000], [9, 1, 28000, 3000], ['dnc', 4, 28500]]);
  var base = F.simulate(A, B, quiz);
  var dances = base.events.filter(function (e) { return e.move === 'dance'; });
  assert.deepEqual(dances.map(function (e) { return e.dmg; }), [F.RULES.danceThree, F.RULES.danceAll]);
  assert.deepEqual([F.RULES.danceThree, F.RULES.danceAll], [10, 18]);
  assert.deepEqual(F.simulate(A, B, quiz), base, 'the same logs, the same fight');
  R.forEach(function (f) { assert.ok(!('dmg' in f) && !('damage' in f) && !('danceDmg' in f), f.key + ' carries no damage of its own'); });
});

test('move names the director uses exist on every fighter', function () {
  var used = RIG_MOVES.used();
  assert.ok(used.indexOf('hit') >= 0 && used.indexOf('knockdown') >= 0 && used.indexOf('taunt') >= 0);
  R.forEach(function (f) {
    used.forEach(function (m) {
      assert.ok(Array.isArray(f.moves[m]) && f.moves[m].length > 0, f.key + ' has no move ' + m);
    });
  });
});

test('every simulate event has a mapping', function () {
  ['launcher', 'heavy', 'medium', 'light', 'blocked', 'chain', 'special', 'stumble', 'bonus', 'bonusMiss', 'dance', 'danceMiss'].forEach(function (m) {
    assert.ok(m in RIG_MOVES.EVENTS, m);
  });
  assert.equal(RIG_MOVES.EVENTS.bonusMiss, null);
  assert.equal(RIG_MOVES.EVENTS.danceMiss, null);
  assert.equal(RIG_MOVES.EVENTS.dance.move, 'special');
  assert.equal(RIG_MOVES.CALLOUT.dance('Kes'), 'Kes is dancing!');
  assert.equal(RIG_MOVES.EVENTS.bonus.move, 'medium');
  assert.equal(RIG_MOVES.EVENTS.stumble.foe, 'taunt');
  assert.equal(RIG_MOVES.EVENTS.chain.callout, '4 HIT CHAIN');
  assert.ok(RIG_MOVES.EVENTS.special.splash);
});

test('the chain has four contacts on every fighter, so its callout reads 4 HIT CHAIN', function () {
  R.forEach(function (f) {
    assert.equal(contacts(f.moves.chain), 4, f.key);
    assert.equal(RIG_MOVES.chainText(contacts(f.moves.chain)), RIG_MOVES.EVENTS.chain.callout);
  });
});

test('callouts keep the arcade vocabulary and have no em dashes', function () {
  var C = RIG_MOVES.CALLOUT;
  assert.equal(C.live, 'GO LIVE!');
  assert.equal(C.ko, 'FLATTENED!');
  assert.equal(C.round(1), 'ROUND 1');
  assert.equal(C.cast, '📣 Flats Cast');
  assert.ok(!/\u2014/.test(JSON.stringify(RIG_MOVES.EVENTS) + JSON.stringify(C) + C.round(2) + C.danceBanner + C.dance('x')));
});
