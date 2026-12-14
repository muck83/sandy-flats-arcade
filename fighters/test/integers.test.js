'use strict';
var test = require('node:test');
var assert = require('node:assert');
var FMT = require('../packs/fmt.js');
var P = require('../packs/integers.js');

var M = '−';
var FORMS = {
  1: ['addneg', 'subneg', 'zero', 'dist'],
  2: ['mul', 'div', 'chain', 'sign'],
  3: ['add', 'mul', 'div', 'two']
};

// every integer in the shown text, left to right
function nums(text) {
  var out = [], re = /(−?\d+)/g, m;
  while ((m = re.exec(text))) out.push(parseInt(m[1].replace(M, '-'), 10));
  return out;
}
// the numbers left of the "=" or before the "?" (the question's own operands)
function operands(text) { return nums(text.split('=')[0].replace(/\?.*$/, '')); }

// an independent reading of the shown text: turn it into JavaScript and let the engine evaluate it
function reference(text) {
  var m = /^How far is it from (−?\d+) to (−?\d+)\?$/.exec(text);
  if (m) return Math.abs(parseInt(m[1].replace(M, '-'), 10) - parseInt(m[2].replace(M, '-'), 10));
  if (/^Sign of /.test(text)) return Function('return Math.sign(' + js(text.replace(/^Sign of /, '').replace(/\?.*$/, '')) + ')')();
  var parts = text.split('=');
  if (text.indexOf('?') < 0) return Function('return ' + js(parts[0]))();
  // a ? in the sum: try every whole number a student could type
  for (var x = -150; x <= 150; x++) {
    var left = parts[0].indexOf('?') >= 0 ? js(parts[0].replace('?', '(' + x + ')')) : js(parts[0]);
    var right = parts[1].indexOf('?') >= 0 ? js(parts[1].replace('?', '(' + x + ')')) : js(parts[1]);
    if (Function('return (' + left + ') === (' + right + ')')()) return x;
  }
  return NaN;
}
function js(s) { return s.replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/'); }

test('fmt brackets and minus', function () {
  assert.strictEqual(FMT.num(-4, true), M + '4');
  assert.strictEqual(FMT.num(-9, false), '(' + M + '9)');
  assert.strictEqual(FMT.num(3, false), '3');
  assert.strictEqual(FMT.num(0, false), '0');
});

test('level names and blurbs', function () {
  assert.deepStrictEqual(P.levels.map(function (l) { return l.name; }), ['Adding and subtracting', 'Multiplying and dividing', 'Mixed']);
  P.levels.forEach(function (l) { assert.ok(l.blurb.length > 10 && l.blurb.indexOf('—') < 0); });
});

test('same seed same question', function () {
  assert.deepStrictEqual(P.make(7, 2, 5), P.make(7, 2, 5));
  for (var level = 1; level <= 3; level++) {
    var diff = 0;
    for (var s = 0; s < 100; s++) if (P.make(s, level, 5).show.text !== P.make(s + 1, level, 5).show.text) diff++;
    assert.ok(diff >= 80, 'level ' + level + ' differs for ' + diff);
  }
});

test('quiz matches make', function () {
  for (var level = 1; level <= 3; level++) {
    for (var s = 0; s < 300; s++) {
      for (var i = 0; i <= 40; i++) {
        var q = P.make(s, level, i), z = P.quiz(level, i);
        assert.strictEqual(q.form, z.form);
        assert.strictEqual(q.bonus, z.bonus);
        assert.strictEqual(q.T, z.T);
      }
    }
  }
});

test('answers are whole numbers and agree with check2 and with a reading of the shown text', function () {
  for (var level = 1; level <= 3; level++) {
    for (var s = 0; s < 400; s++) {
      for (var i = 0; i <= 30; i++) {
        var q = P.make(s, level, i);
        assert.ok(Number.isInteger(q.answer) && !Object.is(q.answer, -0), q.show.text);
        assert.strictEqual(q.answer, q.check2, q.show.text);
        assert.strictEqual(q.answer, reference(q.show.text), q.show.text);
        assert.ok(Math.abs(q.answer) <= 100, q.show.text);
      }
    }
  }
});

test('each level only uses its own forms', function () {
  for (var level = 1; level <= 3; level++) {
    var seen = {};
    for (var s = 0; s < 100; s++) for (var i = 0; i < 40; i++) {
      var q = P.make(s, level, i);
      seen[q.form] = true;
      assert.ok(q.bonus ? q.form === 'missing' : FORMS[level].indexOf(q.form) >= 0, level + ' ' + q.form);
      if (level === 1) assert.ok(!/[×÷]/.test(q.show.text), q.show.text);
      if (level === 2) assert.ok(!/[+](?! |$)|\s[+]\s/.test(q.show.text), q.show.text);
    }
    assert.deepStrictEqual(Object.keys(seen).sort(), FORMS[level].concat('missing').sort());
  }
});

test('small numbers and facts at every level', function () {
  var s, i, q, n;
  for (s = 0; s < 400; s++) for (i = 0; i < 30; i++) {
    // level 1: everything within -10..10, answers within -20..20
    q = P.make(s, 1, i);
    nums(q.show.text).forEach(function (v) { assert.ok(Math.abs(v) <= 12, q.show.text); });
    operands(q.show.text).forEach(function (v) { assert.ok(Math.abs(v) <= 9, q.show.text); });
    assert.ok(Math.abs(q.answer) <= 18, q.show.text);
    if (q.form === 'dist') assert.ok(q.answer > 0);
    if (q.form === 'zero') assert.ok(/= 0$/.test(q.show.text));

    // level 2: facts up to 6 x 6
    q = P.make(s, 2, i);
    n = operands(q.show.text);
    if (q.bonus) nums(q.show.text).forEach(function (v) { assert.ok(Math.abs(v) <= 36, q.show.text); });
    else if (q.form === 'div') {
      assert.ok(Math.abs(n[0]) <= 36 && Math.abs(n[1]) <= 6 && Math.abs(q.answer) <= 6 && Math.abs(n[1]) >= 2 && Math.abs(q.answer) >= 2, q.show.text);
      assert.strictEqual(n[0], n[1] * q.answer);
    } else if (q.form === 'chain') {
      assert.strictEqual(n.length, 3);
      n.forEach(function (v) { assert.ok(Math.abs(v) >= 1 && Math.abs(v) <= 3, q.show.text); });
      assert.ok(n.some(function (v) { return v < 0; }));
    } else {
      n.forEach(function (v) { assert.ok(Math.abs(v) >= 2 && Math.abs(v) <= 6, q.show.text); });
      if (q.form !== 'sign') assert.ok(n.some(function (v) { return v < 0; }), 'a negative: ' + q.show.text);
      if (q.form === 'sign') { assert.strictEqual(Math.abs(q.answer), 1); assert.ok(/−/.test(q.show.text.replace('Type 1 or −1', '')), q.show.text); }
    }

    // level 3: facts up to 10 x 10, two-step answers up to 40
    q = P.make(s, 3, i);
    n = operands(q.show.text);
    if (q.bonus) continue;
    if (q.form === 'add') n.forEach(function (v) { assert.ok(Math.abs(v) <= 10, q.show.text); });
    if (q.form === 'mul') { n.forEach(function (v) { assert.ok(Math.abs(v) >= 2 && Math.abs(v) <= 10, q.show.text); }); assert.ok(q.answer < 0 || n[0] < 0, q.show.text); }
    if (q.form === 'div') {
      assert.ok(Math.abs(n[0]) <= 100 && Math.abs(n[1]) >= 2 && Math.abs(n[1]) <= 10 && Math.abs(q.answer) >= 2 && Math.abs(q.answer) <= 10, q.show.text);
      assert.strictEqual(n[0], n[1] * q.answer);
    }
    if (q.form === 'two') {
      assert.strictEqual(n.length, 3);
      assert.ok(Math.abs(q.answer) <= 40, q.show.text);
      assert.ok(/[×÷]/.test(q.show.text) && /[+−] /.test(q.show.text.replace(/^−/, '')), q.show.text);
    }
  }
});

test('missing numbers: one ?, small, and the right kind for the level', function () {
  var seen = { 1: {}, 2: {}, 3: {} };
  for (var level = 1; level <= 3; level++) for (var s = 0; s < 400; s++) for (var i = 0; i < 40; i++) {
    var q = P.quiz(level, i).bonus ? P.make(s, level, i) : null;
    if (!q) continue;
    assert.strictEqual(q.form, 'missing');
    assert.strictEqual(q.show.text.split('?').length, 2, q.show.text);
    assert.ok(/ = /.test(q.show.text), q.show.text);
    assert.ok(Math.abs(q.answer) <= (level === 3 ? 100 : level === 2 ? 6 : 9), q.show.text);
    if (level === 3) nums(q.show.text).forEach(function (v) { assert.ok(Math.abs(v) <= 100, q.show.text); });
    if (level === 3 && /[+−] /.test(q.show.text.replace(/^−/, '')) && !/[×÷]/.test(q.show.text)) nums(q.show.text).forEach(function (v) { assert.ok(Math.abs(v) <= 15, q.show.text); });
    seen[level][q.show.text.replace(/[^+×÷−]/g, '').replace(/^−/, '').charAt(0)] = true;
    if (level === 1) assert.ok(!/[×÷]/.test(q.show.text), q.show.text);
    if (level === 2) assert.ok(/ × /.test(q.show.text), q.show.text);
  }
  assert.ok(seen[1]['+'] && seen[1][M]);
  assert.ok(seen[3]['+'] && seen[3][M] && seen[3]['×'] && seen[3]['÷']);
});

test('bonus about 1 in 4, one per block, never before question 2', function () {
  var n = 0, prev = false, blk, c;
  for (var i = 0; i < 1000; i++) {
    var b = P.quiz(1, i).bonus;
    if (b) n++;
    assert.ok(!(b && prev), 'two in a row at ' + i);
    if (i < 2) assert.strictEqual(b, false);
    prev = b;
  }
  assert.ok(n / 1000 >= 0.22 && n / 1000 <= 0.26, String(n));
  for (blk = 1; blk < 250; blk++) {
    c = 0;
    for (i = blk * 4; i < blk * 4 + 4; i++) if (P.quiz(3, i).bonus) c++;
    assert.strictEqual(c, 1, 'block ' + blk);
  }
  for (var level = 1; level <= 3; level++) for (i = 0; i < 200; i++) assert.strictEqual(P.quiz(level, i).bonus, P.quiz(1, i).bonus);
});

test('timings: short, by form', function () {
  var want = {
    1: { addneg: 4000, subneg: 4000, zero: 4000, dist: 5000, missing: 7000 },
    2: { mul: 5000, div: 5000, chain: 5000, sign: 4000, missing: 8000 },
    3: { add: 4000, mul: 5000, div: 5000, two: 6000, missing: 8000 }
  };
  for (var level = 1; level <= 3; level++) {
    for (var i = 0; i < 80; i++) {
      var z = P.quiz(level, i);
      assert.strictEqual(z.T, want[level][z.form], level + ' ' + z.form);
      assert.ok(z.T <= 8000);
    }
    // the bonus gets 3 s more than the slowest ordinary form of the level's one-step kind
    assert.ok(want[level].missing - 3000 >= 4000 && want[level].missing - 3000 <= 5000);
  }
});

test('text is short and styled', function () {
  var neg = 0, s, i, t, level;
  for (level = 1; level <= 3; level++) for (s = 0; s < 300; s++) for (i = 0; i < 30; i++) {
    t = P.make(s, level, i).show.text;
    assert.ok(t.split(/\s+/).length < 12, t);
    assert.ok(t.indexOf('-') < 0 && t.indexOf('—') < 0, t);
    // a negative after an operator is bracketed
    assert.ok(!/[+−×÷] −\d/.test(t), t);
    // never a bracket after "="
    assert.ok(t.indexOf('= (') < 0, t);
    if (level === 3 && t.indexOf('= −') >= 0) neg++;
  }
  assert.ok(neg > 0, 'some result shows = −');
});

test('hint on sign slip', function () {
  var q, s, i, found = {};
  for (s = 0; s < 400; s++) for (i = 0; i < 24; i++) {
    for (var level = 1; level <= 3; level++) {
      q = P.make(s, level, i);
      if (q.answer === 0) continue;
      var h = P.hint(q, -q.answer);
      assert.ok(h.length > 0 && h.split(/\s+/).length <= 8 && h.indexOf('—') < 0, q.show.text + ' ' + h);
      assert.strictEqual(P.hint(q, q.answer + 1), '', 'only the sign slip gets a hint');
      assert.strictEqual(P.hint(q, q.answer), '');
      if (q.form === 'mul' && /^−\d+ × \(−/.test(q.show.text)) { assert.strictEqual(h, 'Negative × negative is positive.'); found.nn = true; }
      if (q.form === 'mul' && level === 2 && /^\d+ × \(−/.test(q.show.text)) { assert.strictEqual(h, 'Different signs: the answer is negative.'); found.diff = true; }
      if (q.form === 'div' && /^−\d+ ÷ \(−/.test(q.show.text)) { assert.strictEqual(h, 'Negative ÷ negative is positive.'); found.div = true; }
      if (q.form === 'subneg') { assert.strictEqual(h, 'Subtracting a negative is adding.'); found.sub = true; }
      if (q.form === 'sign' && /\(−/.test(q.show.text) === false && /^Sign of −\d+ × \d+\?/.test(q.show.text)) { assert.ok(/^Odd/.test(h)); found.odd = true; }
    }
  }
  ['nn', 'diff', 'div', 'sub', 'odd'].forEach(function (k) { assert.ok(found[k], 'saw ' + k); });
  assert.strictEqual(P.hint({ form: 'mul', answer: 0, show: { text: '0 × 3 =' } }, 0), '');
});

test('forms cycle evenly within every block', function () {
  for (var level = 1; level <= 3; level++) {
    var list = FORMS[level], n = list.length;
    for (var blk = 0; blk < 60; blk++) {
      var seen = {}, count = 0, i = 0;
      // walk the ordinary (non-bonus) questions; each run of n has every form once
      for (; count < (blk + 1) * n; i++) {
        var z = P.quiz(level, i);
        if (z.bonus) continue;
        if (count >= blk * n) seen[z.form] = (seen[z.form] || 0) + 1;
        count++;
      }
      assert.deepStrictEqual(Object.keys(seen).sort(), list.slice().sort(), 'level ' + level + ' block ' + blk);
      list.forEach(function (f) { assert.strictEqual(seen[f], 1); });
    }
    // the first 20 questions are not lopsided
    var c = {};
    for (var j = 0; j < 20; j++) { var f = P.quiz(level, j).form; c[f] = (c[f] || 0) + 1; }
    list.forEach(function (f2) { assert.ok(c[f2] >= 3 && c[f2] <= 4, level + ' ' + f2 + ' ' + c[f2]); });
  }
});

test('no em dashes in the pack files', function () {
  var fs = require('fs');
  ['../packs/fmt.js', '../packs/integers.js'].forEach(function (f) {
    assert.ok(fs.readFileSync(require('path').join(__dirname, f), 'utf8').indexOf('—') < 0, f);
  });
});
