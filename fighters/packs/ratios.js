/* Integer Fighters: the Grade 7 Ratios, proportions and percentages pack. Friendly numbers only: small ratios,
   whole-number answers, and the percentages students can do in their heads (10%, 20%, 25%, 50%, 75%, and so on).
   Question i of a match comes from the seed and level alone, so both players (and the crowd) get the same one.
   `form`, `bonus` and `T` depend on level and i only. Every answer is a whole number from 0 to 200. */
(function (root) {
  'use strict';
  var isNode = typeof module !== 'undefined' && module.exports;
  var FMT = isNode ? require('./fmt.js') : root.SFA_PACKFMT;
  var EVERY = 4; // about one bonus in 4 (never before question 2)

  // ordinary forms per level (each appears once in every block of 4 ordinary questions)
  var FORMS = {
    1: ['equiv', 'simplify', 'unit', 'share'],
    2: ['better', 'scale', 'recipe', 'missing'],
    3: ['pct', 'pct', 'whatpct', 'change'],
    4: ['equiv', 'better', 'pct', 'change']
  };
  // time to answer, in ms: 5 s for a short sum, 6 s for a one-line sentence, 7 s for a sentence with two steps
  var TIME = {
    equiv: 5000, simplify: 5000, unit: 6000, share: 7000,
    better: 6000, scale: 6000, recipe: 7000, missing: 5000,
    pct: 5000, whatpct: 6000, change: 7000
  };
  var BONUS_TIME = 9000; // two steps in a sentence, plus time to read

  var P = {
    id: 'ratios',
    name: 'Ratios and percentages',
    answerType: 'number',
    levels: [
      { id: 1, name: 'Ratios and rates', blurb: 'Equivalent ratios, simplest form, unit rates and sharing in a ratio.' },
      { id: 2, name: 'Proportions', blurb: 'Scaling up and down: price for more, map scales, recipes and missing numbers.' },
      { id: 3, name: 'Percentages', blurb: 'Percent of a number, what percent, and a percent off or added on.' },
      { id: 4, name: 'Mixed', blurb: 'Ratios, proportions and percentages together.' }
    ]
  };

  function lv(level) { return level === 2 || level === 3 || level === 4 ? level : 1; }
  function int(r, lo, hi) { return lo + Math.floor(r() * (hi - lo + 1)); }
  function pick(r, a) { return a[Math.floor(r() * a.length)]; }
  function gcd(a, b) { while (b) { var t = a % b; a = b; b = t; } return a; }
  function ratio(a, b) { return a + ' : ' + b; }

  // the form of question i: depends on (level, i) only. Each block of ordinary questions goes through the level's
  // forms once, in an order shuffled by the block number and level (never the seed). Bonus slots are not counted.
  function formOf(level, i) {
    if (FMT.isBonus(i, EVERY)) return 'bonus';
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
    return { form: form, bonus: form === 'bonus', T: form === 'bonus' ? BONUS_TIME : TIME[form] };
  };

  // friendly percent facts: [percent, the numbers it is easy to take it of]
  var PCT = [
    [10, [20, 30, 40, 50, 60, 70, 80, 90, 120, 150, 200]],
    [20, [10, 15, 20, 25, 30, 35, 40, 45, 50, 60, 80]],
    [25, [8, 12, 16, 20, 24, 28, 40, 60, 80, 100]],
    [50, [8, 14, 18, 22, 26, 30, 36, 44, 50, 70, 90]],
    [75, [4, 8, 12, 16, 20, 24, 40, 80, 100]],
    [5, [20, 40, 60, 80, 100, 120, 200]],
    [30, [10, 20, 30, 40, 50, 60, 100]],
    [40, [10, 15, 20, 25, 30, 50, 100]]
  ];
  var THINGS = [['pens', 'pen'], ['apples', 'apple'], ['tickets', 'ticket'], ['stickers', 'sticker'], ['buns', 'bun'], ['cards', 'card']];

  /* ---------- the questions: each returns { text, answer } ---------- */
  var GEN = {
    // 2 : 3 = 8 : ?
    equiv: function (r) {
      var a = int(r, 1, 5), b = int(r, 2, 9), k = int(r, 2, 6);
      while (b === a) b = int(r, 2, 9);
      return r() < 0.5 ? { text: ratio(a, b) + ' = ' + ratio(a * k, '?'), answer: b * k }
        : { text: ratio(a, b) + ' = ' + ratio('?', b * k), answer: a * k };
    },
    // 12 : 18 in simplest form is 2 : ?
    simplify: function (r) {
      var a, b, k;
      do { a = int(r, 1, 5); b = int(r, 2, 7); } while (a === b || gcd(a, b) !== 1);
      k = int(r, 2, 6);
      return { text: ratio(a * k, b * k) + ' in simplest form is ' + ratio(a, '?'), answer: b };
    },
    // 4 pens cost $12. 1 pen costs $?
    unit: function (r) {
      var t = pick(r, THINGS), n = int(r, 2, 6), each = int(r, 2, 9);
      return { text: n + ' ' + t[0] + ' cost $' + n * each + '. One ' + t[1] + ' costs $?', answer: each };
    },
    // Share 20 in the ratio 1 : 3. The bigger share is ?
    share: function (r) {
      var a = int(r, 1, 3), b = int(r, a + 1, 5), k = int(r, 2, 8), big = r() < 0.6;
      if (gcd(a, b) !== 1) { a = 1; }
      return { text: 'Share ' + (a + b) * k + ' in the ratio ' + ratio(a, b) + '. The ' + (big ? 'bigger' : 'smaller') + ' share is ?', answer: (big ? b : a) * k };
    },
    // 3 tickets cost $15. 5 tickets cost $?
    better: function (r) {
      var t = pick(r, THINGS), n = int(r, 2, 5), each = int(r, 2, 8), m = int(r, 2, 10);
      while (m === n) m = int(r, 2, 10);
      return { text: n + ' ' + t[0] + ' cost $' + n * each + '. ' + m + ' ' + t[0] + ' cost $?', answer: m * each };
    },
    // 1 cm on the map is 5 km. 6 cm is ? km
    scale: function (r) {
      var km = pick(r, [2, 3, 4, 5, 10, 20, 25]), cm = int(r, 2, 8);
      return r() < 0.7 ? { text: '1 cm on the map is ' + km + ' km. ' + cm + ' cm is ? km', answer: km * cm }
        : { text: '1 cm on the map is ' + km + ' km. ' + km * cm + ' km is ? cm', answer: cm };
    },
    // 2 cups of flour make 6 muffins. ? cups make 18 muffins
    recipe: function (r) {
      var c = int(r, 1, 4), per = pick(r, [2, 3, 4, 5, 6]), k = int(r, 2, 5);
      return r() < 0.5 ? { text: c + ' cup' + (c > 1 ? 's' : '') + ' of flour make' + (c > 1 ? '' : 's') + ' ' + c * per + ' muffins. ? cups make ' + c * per * k + ' muffins', answer: c * k }
        : { text: c + ' cup' + (c > 1 ? 's' : '') + ' of flour make' + (c > 1 ? '' : 's') + ' ' + c * per + ' muffins. ' + c * k + ' cups make ? muffins', answer: c * per * k };
    },
    // 3 out of 4 = ? out of 20
    missing: function (r) {
      var a, b, k;
      do { a = int(r, 1, 7); b = int(r, a + 1, 10); } while (gcd(a, b) !== 1);
      k = pick(r, [2, 3, 4, 5, 10]);
      return r() < 0.5 ? { text: a + ' out of ' + b + ' = ? out of ' + b * k, answer: a * k }
        : { text: a * k + ' out of ' + b * k + ' = ? out of ' + b, answer: a };
    },
    // 25% of 80 =
    pct: function (r) {
      var f = pick(r, PCT), n = pick(r, f[1]);
      return { text: f[0] + '% of ' + n + ' =', answer: f[0] * n / 100 };
    },
    // 6 out of 20 is ?%
    whatpct: function (r) {
      var whole = pick(r, [2, 4, 5, 10, 20, 25, 50]), part = int(r, 1, whole - 1);
      while ((part * 100) % whole) part = int(r, 1, whole - 1);
      return { text: part + ' out of ' + whole + ' is ?%', answer: part * 100 / whole };
    },
    // A $40 game is 25% off. It now costs $?   /   60 goes up by 10%. It is now ?
    change: function (r) {
      var f = pick(r, PCT.slice(0, 5)), n = pick(r, f[1].filter(function (x) { return x >= 10; })), d = f[0] * n / 100;
      if (r() < 0.6) return { text: 'A $' + n + ' game is ' + f[0] + '% off. It now costs $?', answer: n - d };
      f = pick(r, PCT.slice(0, 3)); n = pick(r, f[1].filter(function (x) { return x >= 10 && x <= 150; })); d = f[0] * n / 100;
      return { text: n + ' goes up by ' + f[0] + '%. It is now ?', answer: n + d };
    }
  };

  // the bonus: two steps, still friendly numbers
  var BONUS = {
    // Share 35 in the ratio 2 : 5. The bigger share is ?
    1: function (r) {
      var a, b, k;
      do { a = int(r, 2, 4); b = int(r, a + 1, 7); } while (gcd(a, b) !== 1);
      k = int(r, 2, 6);
      return { text: 'Share ' + (a + b) * k + ' in the ratio ' + ratio(a, b) + '. The bigger share is ?', answer: b * k };
    },
    // 4 pens cost $10. 6 pens cost $?  (the unit price is not whole: go through 2 pens)
    2: function (r) {
      var t = pick(r, THINGS), half = int(r, 3, 9), m = pick(r, [6, 8, 10]);
      return { text: '4 ' + t[0] + ' cost $' + 2 * half + '. ' + m + ' ' + t[0] + ' cost $?', answer: half * m / 2 };
    },
    // 15 is 30% of ?
    3: function (r) {
      var p = pick(r, [10, 20, 25, 50, 30, 40, 75]), whole;
      do { whole = pick(r, [20, 40, 60, 80, 100, 120, 200]); } while ((p * whole) % 100); // the part is a whole number
      return { text: p * whole / 100 + ' is ' + p + '% of ?', answer: whole };
    }
  };
  BONUS[4] = function (r) { return BONUS[pick(r, [1, 2, 3])](r); };

  P.make = function (seed, level, i) {
    level = lv(level);
    var r = FMT.qrng(seed, i), z = P.quiz(level, i);
    var g = z.bonus ? BONUS[level](r) : GEN[z.form](r);
    return { form: z.form, bonus: z.bonus, T: z.T, show: { text: g.text }, answer: g.answer + 0, check2: check(g.text) };
  };

  /* ---------- checking the shown text a second way, from the words alone ---------- */
  function nums(t) { return (t.match(/\d+/g) || []).map(Number); }
  function check(t) {
    var n = nums(t), m;
    if (/^\d+ : \d+ = /.test(t)) return t.indexOf('= ? :') >= 0 ? n[0] * n[2] / n[1] : n[1] * n[2] / n[0];
    if (/simplest form/.test(t)) return n[1] * n[2] / n[0];
    if (/^Share /.test(t)) return (/bigger/.test(t) ? Math.max(n[1], n[2]) : Math.min(n[1], n[2])) * n[0] / (n[1] + n[2]);
    if (/ cost \$\d+\. One /.test(t)) return n[1] / n[0];
    if (/ cost \$\d+\. \d+ /.test(t)) return n[1] / n[0] * n[2];
    if (/on the map/.test(t)) return / cm is \? km/.test(t) ? n[1] * n[2] : n[2] / n[1];
    if (/flour/.test(t)) return /\. \? cups/.test(t) ? n[0] * n[2] / n[1] : n[1] * n[2] / n[0];
    if ((m = /^(\d+) out of (\d+) = \? out of (\d+)$/.exec(t))) return +m[1] * +m[3] / +m[2];
    if (/^\d+% of \d+ =$/.test(t)) return n[0] * n[1] / 100;
    if (/ is \?%$/.test(t)) return n[0] * 100 / n[1];
    if (/% off/.test(t)) return n[0] - n[0] * n[1] / 100;
    if (/goes up by/.test(t)) return n[0] + n[0] * n[1] / 100;
    if (/ is \d+% of \?$/.test(t)) return n[0] * 100 / n[1];
    return NaN;
  }
  P.check = check;

  /* ---------- hints for the usual slips ---------- */
  P.hint = function (q, given) {
    var t = q.show.text, n = nums(t);
    if (typeof given !== 'number' || given === q.answer) return '';
    if (/% off/.test(t) && given === n[0] * n[1] / 100) return 'That is the discount. Take it away from the price.';
    if (/goes up by/.test(t) && given === n[0] * n[1] / 100) return 'That is the increase. Add it on.';
    if (/^Share /.test(t)) return 'Add the parts to find one part, then multiply.';
    if (/ is \d+% of \?$/.test(t)) return 'The part is smaller than the whole.';
    if (/% of/.test(t)) return '10% is a tenth, 25% a quarter, 50% a half.';
    if (/ is \?%$/.test(t)) return 'Scale the whole up to 100.';
    if (/ : /.test(t)) return 'Multiply or divide both parts by the same number.';
    return 'Find the value for one, then scale.';
  };

  if (isNode) module.exports = P;
  else { root.SFA_PACKS = root.SFA_PACKS || {}; root.SFA_PACKS.ratios = P; }
})(typeof window !== 'undefined' ? window : this);
