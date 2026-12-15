'use strict';
var test = require('node:test');
var assert = require('node:assert');
var crypto = require('crypto');
var P = require('../packs/unit3.js');

var EMDASH = String.fromCharCode(0x2014);
var SEEDS = [1, 7, 42, 2026, 99999];

// what a student reads: the text, and the options at half weight (they are short or read once)
function readLen(q) { return q.show.text.length + Math.ceil((q.show.choices || []).join('').length / 2); }
function numbers(t) { return (t.match(/\d+(\.\d+)?/g) || []).map(parseFloat); }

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
    assert.ok(!/²/.test(s.text), 'no quadratics: ' + s.text);
    assert.ok(s.text.length <= MAX_TEXT[q.lv], 'text within ' + MAX_TEXT[q.lv] + ' characters at level ' + q.lv + ': ' + s.text);
    assert.ok(typeof q.why === 'string' && q.why.length > 0 && !/[.!?]\s+\S/.test(q.why), 'why is one sentence: ' + q.why);
    assert.strictEqual(q.bonus, false);
  });
});

var MAX_TEXT = { 1: 90, 2: 110, 3: 140, 4: 140 };
var FRAC = /\d\s*\/\s*\(?[−-]?\d/, FRAC_INPUT = /[A-Za-z]\(−?\d+\/\d+\)/g;

test('fractions: inputs from level 3, answers only as level 4 options', function () {
  each(function (q, level) {
    var s = q.show, opts = s.choices || [];
    if (!s.choices) assert.ok(Number.isInteger(q.answer), 'typed answers are whole');
    if (level <= 2) {
      // no fraction anywhere at levels 1 and 2
      [s.text, q.why].concat(opts).forEach(function (t) { assert.ok(!FRAC.test(t), 'fraction at level ' + level + ': ' + t); });
    } else {
      // from level 3 a fraction in the text is only ever an input, like f(5/2)
      assert.ok(!FRAC.test(s.text.replace(FRAC_INPUT, '')), 'fraction in text that is not an input: ' + s.text);
      if (level === 3) opts.forEach(function (o) { assert.ok(!FRAC.test(o), 'fraction option at level 3: ' + o); });
      // level 4 options: halves at most (no 420 ÷ 25)
      else opts.forEach(function (o) { (o.match(/\/\d+/g) || []).forEach(function (d) { assert.strictEqual(d, '/2', 'calculator fraction: ' + o); }); });
    }
  });
});

test('reading time: no faster than 15 characters a second, and no faster at higher levels', function () {
  var p90 = [1, 2, 3, 4].map(function (level) {
    var cps = [];
    for (var s = 0; s < 10; s++) for (var i = 0; i < 40; i++) { var q = P.make(s, level, i); cps.push(readLen(q) / (q.T / 1000)); }
    cps.sort(function (a, b) { return a - b; });
    return cps[Math.floor(cps.length * 0.9)];
  });
  p90.forEach(function (v, k) {
    assert.ok(v <= 15, 'level ' + (k + 1) + ' reads ' + v.toFixed(1) + ' chars/s');
    if (k) assert.ok(v <= p90[k - 1] + 1e-9, 'level ' + (k + 1) + ' (' + v.toFixed(1) + ') faster than level ' + k + ' (' + p90[k - 1].toFixed(1) + ')');
  });
});

test('level 1 numbers stay small', function () {
  each(function (q, level) {
    if (level !== 1) return;
    var ns = numbers(q.show.text);
    // within 20, apart from one fixed total of at most 100 ("A candle is 24 cm tall")
    assert.ok(ns.every(function (n) { return n <= 100 && n === Math.round(n); }), 'level 1 text: ' + q.show.text);
    assert.ok(ns.filter(function (n) { return n > 20; }).length <= 1, 'level 1 text: ' + q.show.text);
    (q.show.choices || []).forEach(function (o) { numbers(o).forEach(function (n) { assert.ok(n <= 100, 'level 1 option: ' + o); }); });
    if (q.show.choices && q.show.choices.every(function (o) { return /^−?\d+$/.test(o); })) q.show.choices.forEach(function (o) { assert.ok(Math.abs(parseInt(o.replace('−', '-'), 10)) <= 20, 'level 1 answer option: ' + o); });
  });
});

test('mental maths: no big or decimal numbers in number questions', function () {
  each(function (q) {
    var numeric = !q.show.choices || q.show.choices.every(function (o) { return /^−?\d+$/.test(o); });
    if (!numeric) return;
    assert.ok(!/\d\.\d/.test(q.show.text), 'decimal: ' + q.show.text);
    (q.show.choices || []).forEach(function (o) { assert.ok(o.replace('−', '').length <= 2, 'three-digit option: ' + o); });
  });
});

test('banned patterns', function () {
  var BANNED = [
    /\d\. \d/,                                        // a decimal split as if a sentence ended ("2. 5d")
    /for this GB/,                                    // the adapter's "each" turned into "this"
    /^Is each line a function/, /\(the (vertical|horizontal) line\)/,   // the two-line Check question split badly
    /Use the (table|graph) of [a-z]\(x\)\. Use the/,   // said twice
    /Find the height .* read x/,                      // a hint, not the question
    /Which input gives the output/,                   // the same question twice
    /The number line\./, /Write the domain and range/, /Use set brackets/
  ];
  each(function (q, level) {
    [q.show.text].concat(q.show.choices || []).forEach(function (t) { BANNED.forEach(function (re) { assert.ok(!re.test(t), re + ' in ' + t); }); });
    // an interval option from a number to itself, like [1, 1]
    (q.show.choices || []).forEach(function (o) { assert.ok(!/^[([](−?\d+), \1[)\]]$/.test(o), 'empty interval: ' + o); });
    // level 4 is not level 2 again: one plain interval from an inequality
    if (level === 4) assert.ok(!(/^Write this (set|inequality) in interval notation\..*[<≤]/.test(q.show.text) && !(q.show.choices || []).some(function (o) { return /∪|∞/.test(o); })), 'too easy for level 4: ' + q.show.text);
  });
});

test('level 4 is the Champion fight: reasons, not YES / NO, and a wide mix', function () {
  var n = 0, yesNo = 0, by = {};
  for (var s = 0; s < 10; s++) for (var i = 0; i < 40; i++) {
    var q = P.make(s, 4, i); n++;
    by[q.skill] = (by[q.skill] || 0) + 1;
    if (q.show.choices && q.show.choices.join() === 'YES,NO') yesNo++;
    // a "which reason" option at level 4 is one short line
    if (/Which reason is right\?$/.test(q.show.text)) q.show.choices.forEach(function (o) { assert.ok(o.length <= 45, 'long reason: ' + o); });
  }
  assert.ok(yesNo / n <= 0.15, 'YES / NO at level 4: ' + yesNo + ' of ' + n);
  var wide = Object.keys(by).filter(function (k) { return by[k] / n >= 0.08; });
  assert.ok(wide.length >= 6, 'skills with at least 8%: ' + wide.join(' '));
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
    // time to think plus time to read: at least the reading length at 15 characters a second, within 5 to 12 s
    assert.ok(z.T >= 5000 && z.T <= (level === 4 ? 14000 : 12000), 'T ' + z.T);
    assert.ok(z.T >= readLen(q) / 15 * 1000 + 2000, 'reading time for ' + q.show.text);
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
