'use strict';
var test = require('node:test');
var assert = require('node:assert');
var crypto = require('crypto');
var P = require('../packs/unit3.js');

var EMDASH = String.fromCharCode(0x2014);
var SEEDS = [1, 7, 42, 2026, 99999];

function each(fn) {
  for (var level = 1; level <= 4; level++) SEEDS.forEach(function (s) {
    for (var i = 0; i < 60; i++) fn(P.make(s, level, i), level, i, s);
  });
}

test('pack shape', function () {
  assert.strictEqual(P.id, 'unit3');
  assert.strictEqual(P.name, 'Functions (Unit 3)');
  assert.deepStrictEqual(P.levels.map(function (l) { return l.id; }), [1, 2, 3, 4]);
  P.levels.forEach(function (l) { assert.ok(l.name && l.blurb); });
});

test('every unit3 question is answerable', function () {
  each(function (q) {
    var s = q.show;
    assert.ok(typeof s.text === 'string' && s.text.trim().length > 0, 'text');
    assert.ok(s.text.indexOf(EMDASH) < 0, 'no em dash: ' + s.text);
    assert.ok(s.text.indexOf('*') < 0, 'no bold markers: ' + s.text);
    if (s.choices) {
      assert.ok(s.choices.length >= 2 && s.choices.length <= 4, 'choices 2..4');
      assert.strictEqual(new Set(s.choices).size, s.choices.length, 'distinct choices');
      s.choices.forEach(function (c) { assert.ok(typeof c === 'string' && c.length > 0 && c.indexOf(EMDASH) < 0); });
      assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < s.choices.length, 'answer index in range');
    } else {
      assert.ok(Number.isInteger(q.answer) && q.answer >= -20 && q.answer <= 20, 'typed answer ' + q.answer + ': ' + s.text);
    }
    // a fraction input like f(1/2) from level 3; fraction options only at level 4; no quadratics
    if (q.lv < 3) assert.ok(!/\d\s*\/\s*\(?[−-]?\d/.test(s.text), 'no fraction in text below level 3: ' + s.text);
    assert.ok(!/²/.test(s.text), 'no quadratics: ' + s.text);
    assert.ok(s.text.length <= 140, 'short text: ' + s.text);
    if (q.lv < 4 && s.choices) s.choices.forEach(function (c) { assert.ok(!/\d\s*\/\s*\(?[−-]?\d/.test(c), 'fraction below level 4: ' + c); });
    assert.ok(typeof q.why === 'string' && q.why.length > 0 && !/[.!?]\s+\S/.test(q.why), 'why is one sentence: ' + q.why);
    assert.strictEqual(q.bonus, false);
  });
});

test('levels differ', function () {
  each(function (q, level) { assert.strictEqual(q.lv, level); });
});

test('deterministic', function () {
  each(function (q, level, i, s) { assert.deepStrictEqual(P.make(s, level, i), q); });
});

test('every level covers the skills', function () {
  [1, 2, 3, 4].forEach(function (level) {
    var skills = new Set(), texts = new Set();
    for (var s = 0; s < 10; s++) for (var i = 0; i < 40; i++) { var q = P.make(s, level, i); skills.add(q.skill); texts.add(q.show.text); }
    assert.ok(skills.size >= 8, 'level ' + level + ' skills: ' + Array.from(skills).sort().join(' '));
    assert.ok(texts.size >= 60, 'level ' + level + ' distinct texts: ' + texts.size);
    if (level === 3) ['e1', 'e3', 'e4'].forEach(function (sk) { assert.ok(skills.has(sk), 'level 3 has ' + sk); });
  });
});

test('a fight rotates across the three success criteria', function () {
  [1, 2, 3, 4].forEach(function (level) {
    for (var i = 0; i < 30; i++) assert.strictEqual(P.make(3, level, i).skill.charAt(0), 'fed'.charAt(i % 3), 'level ' + level + ' slot ' + i);
  });
});

test('seeds change the questions', function () {
  var a = [], b = [];
  for (var i = 0; i < 12; i++) { a.push(P.make(1, 2, i).show.text); b.push(P.make(2, 2, i).show.text); }
  assert.notDeepStrictEqual(a, b);
});

test('no repeats inside a fight', function () {
  // a 75 s fight asks about a dozen questions; the first 15 of a level are all different
  [1, 2, 3, 4].forEach(function (level) {
    SEEDS.forEach(function (s) {
      var seen = new Set();
      for (var i = 0; i < 15; i++) { var q = P.make(s, level, i); var k = q.show.text + '|' + (q.show.choices || []).join('|') + '|' + (q.show.figHtml || ''); assert.ok(!seen.has(k), 'repeat at ' + level + '/' + i); seen.add(k); }
    });
  });
});

test('quiz agrees with make', function () {
  each(function (q, level, i) {
    var z = P.quiz(level, i);
    assert.strictEqual(q.form, z.form);
    assert.strictEqual(q.T, z.T);
    assert.strictEqual(z.bonus, false);
    var tap = !!q.show.choices, fig = !!q.show.figHtml;
    assert.strictEqual(z.T, (tap ? 6000 : 7000) + 1000 * (level - 1) + (fig ? 2000 : 0));
  });
});

test('hint is the one-line why on a wrong answer only', function () {
  var q = P.make(3, 1, 0);
  assert.strictEqual(P.hint(q, q.answer), '');
  assert.strictEqual(P.hint(q, q.show.choices ? (q.answer + 1) % q.show.choices.length : q.answer + 1), q.why);
});

test('lane clash pool unchanged', function () {
  var win = P._lib();
  var pool = win.SFA_LESSON_POOL();
  var snap = pool.map(function (q) { return [q.k, q.q, q.opts || null, q.ans, q.lv, q.skill]; });
  // the pool before clash-u3.js was refactored for the Path to Glory
  assert.strictEqual(crypto.createHash('sha256').update(JSON.stringify(snap)).digest('hex'), 'bdbe14c31f2a1d25e0d00f4d42b2c22abd971833d5f6e4270228954a14a49926');
  assert.strictEqual(typeof win.SFA_U3_BATTLE.items, 'function');
  // the same items in the same order; a figure's element ids (clip paths, arrow heads) come from a running counter,
  // so they differ from one build to the next
  function sameIds(list) { return list.map(function (q) { return Object.assign({}, q, { figHtml: String(q.figHtml).replace(/id="[^"]*"/g, 'id=""').replace(/url\(#[^)]*\)/g, 'url(#)') }); }); }
  assert.deepStrictEqual(sameIds(win.SFA_U3_BATTLE.items()), sameIds(pool));
});
