/* Integer Fighters: the Integers question pack. Question i of a match comes from the seed and level alone,
   so both players (and later the crowd) get the same one. `form`, `bonus` and `T` depend on level and i only.
   Every question is one simple idea, small numbers, answerable in a few seconds. */
(function (root) {
  'use strict';
  var isNode = typeof module !== 'undefined' && module.exports;
  var FMT = isNode ? require('./fmt.js') : root.SFA_PACKFMT;
  var MINUS = '−', TIMES = '×', DIV = '÷';
  var EVERY = 4; // about one bonus in 4 (never before question 2)
  var SYM = { add: '+', sub: MINUS, mul: TIMES, div: DIV };

  // ordinary forms per level (each appears once in every block of 4 ordinary questions)
  var FORMS = {
    1: ['addneg', 'subneg', 'zero', 'dist'],
    2: ['mul', 'div', 'chain', 'sign'],
    3: ['add', 'mul', 'div', 'two']
  };
  // time to answer, in ms: about 4 s for one step, 5 s for multiply/divide and distance, 6 s for two operations
  var TIME = {
    1: { addneg: 4000, subneg: 4000, zero: 4000, dist: 5000 },
    2: { mul: 5000, div: 5000, chain: 5000, sign: 4000 },
    3: { add: 4000, mul: 5000, div: 5000, two: 6000 }
  };
  var BONUS_TIME = { 1: 7000, 2: 8000, 3: 8000 }; // the slowest step of the level, plus 3 s

  var P = {
    id: 'integers',
    name: 'Integers',
    answerType: 'number',
    levels: [
      { id: 1, name: 'Adding and subtracting', blurb: 'Adding a negative, subtracting a negative, zero pairs and distance on a number line.' },
      { id: 2, name: 'Multiplying and dividing', blurb: 'Sign rules with small times-table facts.' },
      { id: 3, name: 'Mixed', blurb: 'All four operations, two-step sums and missing numbers.' }
    ]
  };

  function lv(level) { return level === 2 || level === 3 ? level : 1; }
  function int(r, lo, hi) { return lo + Math.floor(r() * (hi - lo + 1)); }
  function nz(r, lo, hi) { var v; do { v = int(r, lo, hi); } while (v === 0); return v; }
  function signed(r, n) { return r() < 0.5 ? -n : n; }
  function plain(n) { return n < 0 ? MINUS + (-n) : String(n); } // for text that is not an expression
  function text(parts) { return parts.join(' '); }
  function num(n, first) { return FMT.num(n, first); }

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
    return { form: form, bonus: form === 'missing', T: form === 'missing' ? BONUS_TIME[level] : TIME[level][form] };
  };

  /* ---------- the questions: each returns { text, answer } ---------- */
  // a signed small number: a positive start most of the time
  function mixed(r, lo, hi, pPos) { var n = int(r, lo, hi); return r() < pPos ? n : -n; }

  var GEN = {
    1: {
      // 5 + (−3) =
      addneg: function (r) {
        for (;;) {
          var a = mixed(r, 1, 9, 0.6), b = -int(r, 1, 9), c = a + b;
          if (Math.abs(c) <= 12) return { text: text([num(a, true), '+', num(b, false), '=']), answer: c };
        }
      },
      // −2 − (−6) =
      subneg: function (r) {
        for (;;) {
          var a = mixed(r, 1, 9, 0.5), b = -int(r, 1, 9), c = a - b;
          if (Math.abs(c) <= 12) return { text: text([num(a, true), MINUS, num(b, false), '=']), answer: c };
        }
      },
      // −7 + ? = 0
      zero: function (r) {
        var a = signed(r, int(r, 1, 9));
        return {
          text: r() < 0.5 ? text(['?', '+', num(a, false), '=', '0']) : text([num(a, true), '+', '?', '=', '0']),
          answer: -a
        };
      },
      // How far is it from −3 to 4?
      dist: function (r) {
        var x, y;
        if (r() < 0.7) { x = -int(r, 1, 9); y = int(r, 1, 9); }
        else { x = int(r, 1, 9); do { y = int(r, 1, 9); } while (y === x); if (r() < 0.5) { x = -x; y = -y; } }
        if (r() < 0.5) { var s = x; x = y; y = s; }
        return { text: 'How far is it from ' + plain(x) + ' to ' + plain(y) + '?', answer: Math.abs(x - y) };
      }
    },
    2: {
      // −3 × 4 =, always at least one negative
      mul: function (r) {
        var a, b;
        do { a = signed(r, int(r, 2, 6)); b = signed(r, int(r, 2, 6)); } while (a > 0 && b > 0);
        return { text: text([num(a, true), TIMES, num(b, false), '=']), answer: a * b };
      },
      // −12 ÷ (−3) =
      div: function (r) {
        var d, q;
        do { d = signed(r, int(r, 2, 6)); q = signed(r, int(r, 2, 6)); } while (d > 0 && q > 0);
        return { text: text([num(d * q, true), DIV, num(d, false), '=']), answer: q };
      },
      // −2 × (−2) × (−1) =
      chain: function (r) {
        var a, b, c;
        do { a = signed(r, int(r, 1, 3)); b = signed(r, int(r, 1, 3)); c = signed(r, int(r, 1, 3)); } while (a > 0 && b > 0 && c > 0);
        return { text: text([num(a, true), TIMES, num(b, false), TIMES, num(c, false), '=']), answer: a * b * c };
      },
      // Sign of −3 × (−4) × 2? Type 1 or −1
      sign: function (r) {
        var f, parts = [], p = 1, j;
        do {
          f = [signed(r, int(r, 2, 6)), signed(r, int(r, 2, 6))];
          if (r() < 0.5) f.push(signed(r, int(r, 2, 6)));
        } while (negatives(f) === 0);
        for (j = 0; j < f.length; j++) { if (j) parts.push(TIMES); parts.push(num(f[j], j === 0)); p *= f[j] < 0 ? -1 : 1; }
        return { text: 'Sign of ' + parts.join(' ') + '? Type 1 or ' + MINUS + '1', answer: p };
      }
    },
    3: {
      // −6 − 4 =, 3 + (−8) =
      add: function (r) {
        var a = nz(r, -10, 10), b = mixed(r, 1, 10, 0.4), op = r() < 0.5 ? 'add' : 'sub';
        return { text: text([num(a, true), SYM[op], num(b, false), '=']), answer: op === 'add' ? a + b : a - b };
      },
      // −7 × 8 =
      mul: function (r) {
        var a, b;
        do { a = signed(r, int(r, 2, 10)); b = signed(r, int(r, 2, 10)); } while (a > 0 && b > 0);
        return { text: text([num(a, true), TIMES, num(b, false), '=']), answer: a * b };
      },
      // −56 ÷ 7 =
      div: function (r) {
        var d, q;
        do { d = signed(r, int(r, 2, 10)); q = signed(r, int(r, 2, 10)); } while (d > 0 && q > 0);
        return { text: text([num(d * q, true), DIV, num(d, false), '=']), answer: q };
      },
      // −2 × 3 + 5 =, 5 − 2 × 3 =, 12 ÷ (−4) + 1 =
      two: function (r) {
        for (;;) {
          var kind = int(r, 0, 2), op = r() < 0.5 ? 'add' : 'sub', c = mixed(r, 1, 9, kind === 1 ? 1 : 0.7), a, b, q, body, ans, t;
          if (kind === 2) { b = signed(r, int(r, 2, 6)); q = signed(r, int(r, 2, 6)); a = b * q; body = q; }
          else { a = signed(r, int(r, 2, 6)); b = signed(r, int(r, 2, 6)); body = a * b; }
          if (kind === 0) { t = [num(a, true), TIMES, num(b, false), SYM[op], num(c, false), '=']; ans = op === 'add' ? body + c : body - c; }
          else if (kind === 1) { t = [num(c, true), SYM[op], num(a, false), TIMES, num(b, false), '=']; ans = op === 'add' ? c + body : c - body; }
          else { t = [num(a, true), DIV, num(b, false), SYM[op], num(c, false), '=']; ans = op === 'add' ? body + c : body - c; }
          if (Math.abs(ans) <= 40) return { text: text(t), answer: ans };
        }
      }
    }
  };

  // the bonus: a missing number (a op b = c with a ? in place of a or b)
  function missing(r, level) {
    var op, a, b, c, hideFirst = r() < 0.5, answer, t;
    if (level === 2) {
      op = 'mul';
      do { a = signed(r, int(r, 2, 6)); b = signed(r, int(r, 2, 6)); } while (a > 0 && b > 0);
      c = a * b;
    } else {
      op = level === 1 ? ['add', 'sub'][int(r, 0, 1)] : ['add', 'sub', 'mul', 'div'][int(r, 0, 3)];
      if (op === 'mul') { a = signed(r, int(r, 2, 10)); b = signed(r, int(r, 2, 10)); c = a * b; }
      else if (op === 'div') { b = signed(r, int(r, 2, 10)); c = signed(r, int(r, 2, 10)); a = b * c; }
      else {
        for (;;) {
          a = nz(r, -9, 9); b = mixed(r, 1, 9, level === 1 ? 0.4 : 0.5);
          c = op === 'add' ? a + b : a - b;
          if (Math.abs(c) <= (level === 1 ? 12 : 15)) break;
        }
      }
    }
    answer = hideFirst ? a : b;
    t = hideFirst
      ? text(['?', SYM[op], num(b, false), '=', num(c, true)])
      : text([num(a, true), SYM[op], '?', '=', num(c, true)]);
    return { text: t, answer: answer };
  }

  P.make = function (seed, level, i) {
    level = lv(level);
    var r = FMT.qrng(seed, i), z = P.quiz(level, i);
    var g = z.bonus ? missing(r, level) : GEN[level][z.form](r);
    return { form: z.form, bonus: z.bonus, T: z.T, show: { text: g.text }, answer: g.answer + 0, check2: check(g.text) }; // + 0 turns -0 into 0
  };

  /* ---------- checking the shown text a second way (no eval) ---------- */
  function toInt(s) { return parseInt(s.replace(MINUS, '-'), 10); }
  // numbers, operators, ? and = in order
  function parse(t) {
    var re = /\((−?\d+)\)|(−?\d+)|([+−×÷])|(\?)|(=)/g, m, toks = [];
    while ((m = re.exec(t))) {
      if (m[1] !== undefined) toks.push(toInt(m[1]));
      else if (m[2] !== undefined) toks.push(toInt(m[2]));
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
  // numbers and operators with × ÷ before + −
  function evalExpr(k) {
    var nums = [k[0]], ops = [], j, out, o;
    for (j = 1; j < k.length; j += 2) {
      if (k[j] === TIMES || k[j] === DIV) nums[nums.length - 1] = apply(nums[nums.length - 1], k[j], k[j + 1]);
      else { ops.push(k[j]); nums.push(k[j + 1]); }
    }
    out = nums[0];
    for (o = 0; o < ops.length; o++) out = apply(out, ops[o], nums[o + 1]);
    return out;
  }
  function negatives(k) { var n = 0; k.forEach(function (v) { if (typeof v === 'number' && v < 0) n++; }); return n; }
  function signBody(t) { return parse(t.replace(/^Sign of /, '').replace(/\?.*$/, '')); }
  function solveMissing(k) { // a op b = c with one ?
    var a = k[0], op = k[1], b = k[2], c = k[4];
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
  function check(t) {
    var m = /^How far is it from (−?\d+) to (−?\d+)\?$/.exec(t), k;
    if (m) return Math.abs(toInt(m[1]) - toInt(m[2])) + 0;
    if (/^Sign of /.test(t)) return (negatives(signBody(t)) % 2 ? -1 : 1);
    k = parse(t);
    if (k.indexOf('?') >= 0) return solveMissing(k) + 0;
    return evalExpr(k.slice(0, k.indexOf('='))) + 0;
  }

  /* ---------- hints for the sign slip (the answer typed with the wrong sign) ---------- */
  P.hint = function (q, given) {
    if (given !== -q.answer || q.answer === 0) return '';
    var t = q.show.text, k, n;
    switch (q.form) {
      case 'addneg': return 'Adding a negative is subtracting.';
      case 'subneg': return 'Subtracting a negative is adding.';
      case 'zero': return 'A zero pair needs the opposite.';
      case 'dist': return 'Distance is never negative.';
      case 'mul':
      case 'div':
        k = parse(t); n = negatives([k[0], k[2]]);
        if (n === 2) return 'Negative ' + (q.form === 'div' ? DIV : TIMES) + ' negative is positive.';
        if (n === 1) return 'Different signs: the answer is negative.';
        return 'Same signs: the answer is positive.';
      case 'chain':
      case 'sign':
        return negatives(q.form === 'sign' ? signBody(t) : parse(t)) % 2 ? 'Odd number of negatives: negative.' : 'Even number of negatives: positive.';
      case 'add':
        k = parse(t);
        if (k[2] < 0 && k[1] === MINUS) return 'Subtracting a negative is adding.';
        if (k[2] < 0 && k[1] === '+') return 'Adding a negative is subtracting.';
        return 'Check the sign.';
      default: return 'Check the sign.';
    }
  };

  if (isNode) module.exports = P;
  else { root.SFA_PACKS = root.SFA_PACKS || {}; root.SFA_PACKS.integers = P; }
})(typeof window !== 'undefined' ? window : this);
