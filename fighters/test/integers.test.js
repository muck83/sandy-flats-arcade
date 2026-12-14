'use strict';
var test = require('node:test');
var assert = require('node:assert');
var FMT = require('../packs/fmt.js');
var P = require('../packs/integers.js');

var M = '−';

test('fmt brackets and minus', function () {
  assert.strictEqual(FMT.num(-4, true), M + '4');
  assert.strictEqual(FMT.num(-9, false), '(' + M + '9)');
  assert.strictEqual(FMT.num(3, false), '3');
  assert.strictEqual(FMT.num(0, false), '0');
});

test('same seed same question', function () {
  assert.deepStrictEqual(P.make(7, 2, 5), P.make(7, 2, 5));
  var diff = 0;
  for (var s = 0; s < 100; s++) if (P.make(s, 2, 5).show.text !== P.make(s + 1, 2, 5).show.text) diff++;
  assert.ok(diff >= 90, 'differs for ' + diff);
});

test('quiz matches make', function () {
  for (var level = 1; level <= 3; level++) {
    for (var s = 0; s < 500; s++) {
      for (var i = 0; i <= 40; i++) {
        var q = P.make(s, level, i), z = P.quiz(level, i);
        assert.strictEqual(q.form, z.form);
        assert.strictEqual(q.bonus, z.bonus);
        assert.strictEqual(q.T, z.T);
      }
    }
  }
});

test('answers check a second way', function () {
  for (var level = 1; level <= 3; level++) {
    for (var s = 0; s < 2000; s++) {
      for (var i = 0; i <= 30; i++) {
        var q = P.make(s, level, i);
        assert.strictEqual(q.answer, q.check2, q.show.text);
        assert.ok(Number.isInteger(q.answer), q.show.text);
        assert.ok(Math.abs(q.answer) <= 144, q.show.text);
      }
    }
  }
});

function nums(text) {
  var out = [], re = /(−?\d+)/g, m;
  while ((m = re.exec(text.split('=')[0]))) out.push(parseInt(m[1].replace(M, '-'), 10));
  return out;
}

test('level ranges', function () {
  var forms = { 1: {}, 2: {}, 3: {} }, s, i, q;
  for (s = 0; s < 300; s++) for (i = 0; i < 30; i++) {
    for (var level = 1; level <= 3; level++) {
      q = P.make(s, level, i);
      forms[level][q.form] = true;
      var left = nums(q.show.text);
      if (level === 1) {
        left.forEach(function (n) { assert.ok(n >= -12 && n <= 12, q.show.text); });
        assert.ok(['add', 'sub', 'missing'].indexOf(q.form) >= 0);
        assert.ok(!/[×÷]/.test(q.show.text), q.show.text);
      }
      if (level === 3 && (q.form === 'add' || q.form === 'sub')) assert.ok(Math.abs(q.answer) <= 50, q.show.text);
      if (level === 3 && (q.form === 'mul' || q.form === 'div')) left.forEach(function (n) { assert.ok(Math.abs(n) <= 144 && (q.form === 'div' || Math.abs(n) <= 12), q.show.text); });
      if (level === 2 && (q.form === 'mul')) left.forEach(function (n) { assert.ok(Math.abs(n) <= 10, q.show.text); });
    }
  }
  assert.ok(forms[1].add && forms[1].sub && !forms[1].mul && !forms[1].div);
  assert.ok(forms[2].mul && forms[2].div);
  assert.ok(forms[3].add && forms[3].sub && forms[3].mul && forms[3].div && forms[3].missing);
});

test('level 2 add and sub favour a negative second operand', function () {
  var neg = 0, total = 0;
  for (var s = 0; s < 500; s++) for (var i = 0; i < 30; i++) {
    var q = P.make(s, 2, i);
    if (q.form !== 'add' && q.form !== 'sub') continue;
    total++;
    if (new RegExp('[+' + M + '] \\(' + M).test(q.show.text)) neg++;
  }
  assert.ok(total > 1000);
  assert.ok(neg / total >= 0.5, neg + '/' + total);
});

test('missing number questions show a ?', function () {
  var q = null;
  for (var i = 0; i < 40 && !q; i++) if (P.quiz(1, i).bonus) q = P.make(3, 1, i);
  assert.strictEqual(q.form, 'missing');
  assert.strictEqual(q.T, 4000);
  assert.ok(/\?/.test(q.show.text) && /=/.test(q.show.text));
});

test('bonus about 1 in 5', function () {
  var n = 0, prev = false;
  for (var i = 0; i < 1000; i++) {
    var b = FMT.isBonus(i, 5);
    if (b) n++;
    assert.ok(!(b && prev), 'two in a row at ' + i);
    if (i < 2) assert.strictEqual(b, false);
    prev = b;
  }
  assert.ok(n / 1000 >= 0.17 && n / 1000 <= 0.23, String(n));
});

test('text style', function () {
  for (var level = 1; level <= 3; level++) for (var s = 0; s < 300; s++) for (var i = 0; i < 30; i++) {
    var t = P.make(s, level, i).show.text;
    assert.ok(t.indexOf('-') < 0 && t.indexOf('\u2014') < 0, t);
    assert.ok(!/[^(]−\d/.test(t.split('=')[0].replace(/^−/, '')), t);
  }
  var neg = 0;
  for (s = 0; s < 300; s++) for (i = 0; i < 30; i++) {
    t = P.make(s, 3, i).show.text;
    assert.ok(t.indexOf('= (') < 0, t);
    if (t.indexOf('= −') >= 0) neg++;
  }
  assert.ok(neg > 0, 'some result shows = −');
});

test('hint on sign slip', function () {
  var q = null, s, both = null;
  for (s = 0; s < 500 && !both; s++) {
    for (var i = 0; i < 12 && !both; i++) {
      q = P.make(s, 2, i);
      if (q.form === 'mul' && /^−\d+ × \(−/.test(q.show.text)) both = q;
    }
  }
  assert.ok(both, 'found a negative x negative');
  assert.ok(P.hint(both, -both.answer).indexOf('Negative × negative is positive.') >= 0);
  assert.strictEqual(P.hint(both, both.answer + 1), '');
  var sub = null;
  for (s = 0; s < 500 && !sub; s++) for (i = 0; i < 12 && !sub; i++) {
    q = P.make(s, 2, i);
    if (q.form === 'sub' && /− \(−/.test(q.show.text) && q.answer !== 0) sub = q;
  }
  assert.ok(sub, 'found a subtract-a-negative');
  assert.strictEqual(P.hint(sub, -sub.answer), 'Subtracting a negative is the same as adding.');
});

test('forms cycle evenly within every block', function () {
  for (var level = 1; level <= 3; level++) {
    var list = level === 1 ? ['add', 'sub'] : ['add', 'sub', 'mul', 'div'], n = list.length;
    for (var blk = 0; blk < 60; blk++) {
      var seen = {}, count = 0, i = 0, k;
      // walk the ordinary (non-bonus) questions; each run of n has every form once
      for (k = 0; count < (blk + 1) * n; i++) {
        var z = P.quiz(level, i);
        if (z.bonus) continue;
        if (count >= blk * n) seen[z.form] = (seen[z.form] || 0) + 1;
        count++;
      }
      assert.deepStrictEqual(Object.keys(seen).sort(), list.slice().sort(), 'level ' + level + ' block ' + blk);
      list.forEach(function (f) { assert.strictEqual(seen[f], 1); });
    }
  }
  // the first 18 questions at level 3 are not lopsided
  var c = {};
  for (var j = 0; j < 18; j++) { var f = P.quiz(3, j).form; c[f] = (c[f] || 0) + 1; }
  ['add', 'sub', 'mul', 'div'].forEach(function (f) { assert.ok(c[f] >= 3 && c[f] <= 4, f + ' ' + c[f]); });
});

test('the division hint says divide', function () {
  var q = null;
  for (var s = 0; s < 500 && !q; s++) for (var i = 0; i < 12 && !q; i++) {
    var c = P.make(s, 2, i);
    if (c.form === 'div' && /^−\d+ ÷ \(−/.test(c.show.text)) q = c;
  }
  assert.ok(q);
  assert.strictEqual(P.hint(q, -q.answer), 'Negative ÷ negative is positive.');
});

test('no em dashes in the pack files', function () {
  var fs = require('fs');
  ['../packs/fmt.js', '../packs/integers.js'].forEach(function (f) {
    assert.ok(fs.readFileSync(require('path').join(__dirname, f), 'utf8').indexOf('\u2014') < 0, f);
  });
});
