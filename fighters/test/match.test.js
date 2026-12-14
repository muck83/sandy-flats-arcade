'use strict';
var test = require('node:test');
var assert = require('node:assert/strict');
var M = require('../match.js');
var F = require('../logic.js');
var INT = require('../packs/integers.js');

function clock(t) { var c = { t: t, now: function () { return c.t; } }; return c; }
function wrong(q) { return q.answer + 1; }

test('answers build the log', function () {
  var c = clock(1000);
  var r = M.create({ pack: INT, level: 1, seed: 42, start: 1000, now: c.now });
  var q0 = r.question();
  assert.deepEqual(q0, INT.make(42, 1, 0));
  c.t = 3100;
  var a = r.answer(q0.answer);
  assert.equal(a.ok, true);
  assert.equal(a.answer, q0.answer);
  assert.deepEqual(a.entry, [0, 1, 2100, 2100]);
  var q1 = r.question();
  assert.deepEqual(q1, INT.make(42, 1, 1));
  c.t = 7600;
  var b = r.answer(wrong(q1));
  assert.equal(b.ok, false);
  assert.equal(b.answer, q1.answer);
  assert.equal(typeof b.hint, 'string');
  assert.deepEqual(r.log, [[0, 1, 2100, 2100], [1, 0, 6600, 4500]]);
  assert.deepEqual(F.normLog(r.log), r.log, 'entries are valid log entries');
});

test('a sign slip gets the pack hint', function () {
  var c = clock(0), r = M.create({ pack: INT, level: 2, seed: 7, start: 0, now: c.now }), q, k = 0;
  // find a question with a non-zero answer, answering the others right
  while ((q = r.question()).answer === 0) { c.t += 1000; r.answer(q.answer); k++; }
  c.t += 1000;
  var a = r.answer(-q.answer);
  assert.equal(a.ok, false);
  assert.equal(a.hint, INT.hint(q, -q.answer));
  assert.ok(a.hint.length > 0);
});

test('feedback time is not counted', function () {
  var c = clock(0), r = M.create({ pack: INT, level: 1, seed: 5, start: 0, now: c.now });
  c.t = 2000;
  r.answer(wrong(r.question()));
  c.t = 3500;
  r.shown();
  c.t = 5000;
  var a = r.answer(r.question().answer);
  assert.deepEqual(a.entry, [1, 1, 5000, 1500]);
});

test('no questions before the start or after the bell', function () {
  var c = clock(0), r = M.create({ pack: INT, level: 1, seed: 9, start: 3000, now: c.now });
  assert.equal(r.answer(1), null, 'nothing counts during the countdown');
  assert.equal(r.log.length, 0);
  c.t = 3000 + F.RULES.MATCH_MS;
  var q = r.question();
  assert.ok(q, 'question still up at exactly 75 s');
  var a = r.answer(q.answer);
  assert.equal(a.entry[2], F.RULES.MATCH_MS, 'an answer at exactly 75000 counts');
  c.t = 3000 + F.RULES.MATCH_MS + 1;
  assert.equal(r.question(), null);
  assert.equal(r.answer(0), null);
  assert.equal(r.log.length, 1);
});

test('resume picks up at the next question', function () {
  var old = [[0, 1, 2000, 2000], [1, 1, 4000, 2000], [2, 0, 6000, 2000], [3, 1, 9500, 2000], [4, 1, 12000, 2500]];
  var c = clock(20000), r = M.create({ pack: INT, level: 3, seed: 11, start: 5000, now: c.now, log: old });
  assert.deepEqual(r.question(), INT.make(11, 3, 5));
  c.t = 21000;
  var a = r.answer(r.question().answer);
  assert.deepEqual(a.entry, [5, 1, 16000, 1000], 'took counts from the resume, at from the stored start');
  assert.equal(r.log.length, 6);
  assert.equal(old.length, 5, 'the given log is not changed');
});

test('live clock uses the server offset', function () {
  // a device whose clock is off by offset reads server time as now() + offset; start is in server time
  [0, 250000].forEach(function (offset) {
    var t = 1000, now = function () { return t + offset; };
    var r = M.create({ pack: INT, level: 2, seed: 7, start: 4000 + offset, now: now });
    assert.equal(r.answer(0), null, 'nothing counts before the start');
    t = 6500;
    var q0 = r.question(), a = r.answer(q0.answer);
    assert.deepEqual(a.entry, [0, 1, 2500, 2500]);
    t = 9000;
    var b = r.answer(r.question().answer + 1);
    assert.deepEqual(b.entry, [1, 0, 5000, 2500]);
    t = 4000 + 75001;
    assert.equal(r.question(), null, 'the bell is the same on every device');
  });
});

test('resume after a duplicate write', function () {
  // Firebase can give the log back as an object, and a retried write can repeat an index
  var old = { 0: [0, 1, 2000, 2000], 1: [1, 1, 4000, 2000], 2: [1, 1, 4000, 2000], 3: [2, 0, 6000, 2000], 4: 'junk' };
  var c = clock(20000), r = M.create({ pack: INT, level: 2, seed: 5, start: 0, now: c.now, log: old });
  assert.deepEqual(r.question(), INT.make(5, 2, 3), 'next question is max(i) + 1');
  var a = r.answer(r.question().answer);
  assert.equal(a.entry[0], 3);
  assert.deepEqual(r.log.map(function (e) { return e[0]; }), [0, 1, 2, 3]);
  // a gap (a lost write in the middle) still moves on past the highest index
  var g = M.create({ pack: INT, level: 2, seed: 5, start: 0, now: c.now, log: [[0, 1, 2000, 2000], [2, 1, 6000, 2000]] });
  assert.deepEqual(g.question(), INT.make(5, 2, 3));
});
