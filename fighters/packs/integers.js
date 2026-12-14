/* Integer Fighters: the Integers question pack. Question i of a match comes from the seed and level alone,
   so both players (and later the crowd) get the same one. `form`, `bonus` and `T` depend on level and i only. */
(function (root) {
  'use strict';
  var isNode = typeof module !== 'undefined' && module.exports;
  var FMT = isNode ? require('./fmt.js') : root.SFA_PACKFMT;
  var MINUS = '−', TIMES = '×', DIV = '÷';
  var T = 4000, EVERY = 5;
  var SYM = { add: '+', sub: MINUS, mul: TIMES, div: DIV };
  var FORMS = { 1: ['add', 'sub'], 2: ['add', 'sub', 'mul', 'div'], 3: ['add', 'sub', 'mul', 'div'] };

  var P = {
    id: 'integers',
    name: 'Integers',
    answerType: 'number',
    levels: [
      { id: 1, name: 'Add and subtract', blurb: 'Adding and subtracting positive and negative numbers.' },
      { id: 2, name: 'Subtract negatives', blurb: 'Subtracting negatives, and multiplying and dividing up to 10 × 10.' },
      { id: 3, name: 'All four', blurb: 'Add, subtract, multiply and divide with negatives.' }
    ]
  };

  function lv(level) { return level === 2 || level === 3 ? level : 1; }
  function int(r, lo, hi) { return lo + Math.floor(r() * (hi - lo + 1)); }
  function nz(r, lo, hi) { var v; do { v = int(r, lo, hi); } while (v === 0); return v; }
  function signed(r, n) { return r() < 0.5 ? -n : n; }

  // the form of question i: depends on (level, i) only
  // The ordinary questions go through every form once per block (a shuffled block), so the mix is even.
  // The shuffle comes from the block number and level, never the seed. Bonus slots are not counted.
  function formOf(level, i) {
    if (FMT.isBonus(i, EVERY)) return 'missing';
    var list = FORMS[level], n = list.length, k = 0, j, block, order, swap, h;
    for (j = 0; j < i; j++) if (!FMT.isBonus(j, EVERY)) k++;
    block = Math.floor(k / n);
    order = list.slice();
    for (j = n - 1; j > 0; j--) {
      h = FMT.hash(block * 16 + level * 4 + j) % (j + 1);
      swap = order[j]; order[j] = order[h]; order[h] = swap;
    }
    return order[k % n];
  }

  P.quiz = function (level, i) {
    level = lv(level);
    var form = formOf(level, i);
    return { form: form, bonus: form === 'missing', T: T };
  };

  // [a, b, c] with a op b = c, within the level's limits
  function operands(r, level, op) {
    var a, b, c;
    if (op === 'add' || op === 'sub') {
      var lim = level === 3 ? 30 : 12;
      for (;;) {
        a = int(r, -lim, lim);
        b = int(r, 0, lim);
        // level 2: most second operands are negative, so "minus a negative" turns up a lot
        var neg = level === 2 ? r() < 0.75 : r() < 0.5;
        if (neg) b = 0 - b; // 0 - b so zero stays +0
        c = op === 'add' ? a + b : a - b;
        if (level === 3 && Math.abs(c) > 50) continue;
        return [a, b, c];
      }
    }
    var max = level === 3 ? 12 : 10;
    if (op === 'mul') { a = signed(r, int(r, 1, max)); b = signed(r, int(r, 1, max)); return [a, b, a * b]; }
    b = signed(r, int(r, 1, max));
    c = signed(r, int(r, 1, max));
    return [b * c, b, c];
  }

  function text(parts) { return parts.join(' '); }

  P.make = function (seed, level, i) {
    level = lv(level);
    var r = FMT.qrng(seed, i), z = P.quiz(level, i), form = z.form, op, v, t;
    if (form !== 'missing') {
      v = operands(r, level, form);
      t = text([FMT.num(v[0], true), SYM[form], FMT.num(v[1], false), '=']);
      return { form: form, bonus: false, T: T, show: { text: t }, answer: v[2], check2: evalText(t) };
    }
    op = FORMS[level][Math.floor(r() * FORMS[level].length)];
    v = operands(r, level, op);
    var hideFirst = r() < 0.5, answer = hideFirst ? v[0] : v[1];
    t = hideFirst
      ? text(['?', SYM[op], FMT.num(v[1], false), '=', FMT.num(v[2], true)])
      : text([FMT.num(v[0], true), SYM[op], '?', '=', FMT.num(v[2], true)]);
    return { form: 'missing', bonus: true, T: T, show: { text: t }, answer: answer, check2: solveMissing(t) };
  };

  /* ---------- checking the shown text a second way (no eval) ---------- */
  // 'a op b =' or 'a op b = c' or with a ?, back to numbers and operator
  function parse(t) {
    var re = /\((−?\d+)\)|(−?\d+)|([+−×÷])|(\?)|(=)/g, m, toks = [];
    while ((m = re.exec(t))) {
      if (m[1] !== undefined) toks.push(parseInt(m[1].replace(MINUS, '-'), 10));
      else if (m[2] !== undefined) toks.push(parseInt(m[2].replace(MINUS, '-'), 10));
      else if (m[3] !== undefined) toks.push(m[3]);
      else if (m[4] !== undefined) toks.push('?');
      else toks.push('=');
    }
    return toks;
  }
  function apply(a, op, b) {
    if (op === '+') return a + b;
    if (op === MINUS) return a - b;
    if (op === TIMES) return a * b;
    return a / b;
  }
  function evalText(t) { var k = parse(t); return apply(k[0], k[1], k[2]) + 0; } // + 0 turns -0 into 0
  function solveMissing(t) { return solveRaw(t) + 0; }
  function solveRaw(t) {
    var k = parse(t), a = k[0], op = k[1], b = k[2], c = k[4];
    if (a === '?') {
      if (op === '+') return c - b;
      if (op === MINUS) return c + b;
      if (op === TIMES) return c / b;
      return c * b;
    }
    if (op === '+') return c - a;
    if (op === MINUS) return a - c;
    if (op === TIMES) return c / a;
    return a / c;
  }

  P.hint = function (q, given) {
    if (given !== -q.answer || q.answer === 0) return '';
    var k = parse(q.show.text);
    if (q.form === 'mul' || q.form === 'div') {
      var sym = q.form === 'div' ? DIV : TIMES;
      if (k[0] < 0 && k[2] < 0) return 'Negative ' + sym + ' negative is positive.';
      if (k[0] < 0 || k[2] < 0) return 'Negative ' + sym + ' positive is negative.';
    }
    if (q.form === 'sub' && k[2] < 0) return 'Subtracting a negative is the same as adding.';
    return 'Check the sign.';
  };

  if (isNode) module.exports = P;
  else { root.SFA_PACKS = root.SFA_PACKS || {}; root.SFA_PACKS.integers = P; }
})(typeof window !== 'undefined' ? window : this);
