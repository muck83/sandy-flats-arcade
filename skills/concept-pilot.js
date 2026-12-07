/* The concept pilot: three extra parts for six fraction and ratio skills, added to skills that are already loaded.
   It is not a skill itself (like x-plot). Each part is optional for the engine (see warmup-engine.js):
     concept(R)  one "why does it work" question (estimate, meaning, or spot the wrong reasoning), offered once the skill
                 is Developed and in the daily review until it is right. It never changes the level.
     transfer(R) the same idea in a new setting or form, used for the 14- and 30-day reviews.
     pose(R)     "make your own": the student invents an example that meets a condition, and the check below decides.
   concept and transfer return the same shape as a skill's gen: { q, steps: [one final step], verify }. pose returns
   { q, boxes: [{ lab, unit }], check(vals, nums) -> { ok, say }, model, why }. Answers are worked out in whole numbers
   (numerators and denominators), and verify checks them a second way with decimals. */
(function () {
  'use strict';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {};

  /* ---------------- helpers ---------------- */
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function lcm(a, b) { return a / gcd(a, b) * b; }
  function near(a, b) { return Math.abs(a - b) < 1e-9; }
  function fr(n, d) { return '<span class="frac"><span>' + n + '</span><span>' + d + '</span></span>'; }
  function red(n, d) { var g = gcd(n, d); return [n / g, d / g]; }
  // a fraction in simplest form, as a whole, a stacked fraction or a mixed number
  function Q(n, d) { var q = red(n, d); n = q[0]; d = q[1]; if (d === 1) return String(n); if (n > d) return Math.floor(n / d) + fr(n % d, d); return fr(n, d); }
  function qd(n, d) { var q = red(n, d); return q[1] === 1 ? String(q[0]) : fr(q[0], q[1]); }   // simplest form, never mixed
  function eq(h) { return '<div class="eqln">' + h + '</div>'; }
  function shuffle(a, R) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = R.i(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  // a one-question multiple choice: opts[0] is the right one
  function mcStep(R, q, opts, why) { var idx = shuffle(opts.map(function (_, i) { return i; }), R); return { kind: 'do', type: 'mc', final: 1, raw: true, q: q, choices: idx.map(function (k) { return opts[k]; }), ans: idx.indexOf(0), why: why }; }
  function numStep(lab, val, show, why, unit) { return { kind: 'do', type: 'num', final: 1, raw: true, lab: lab, ans: [val], show: show, why: why, unit: unit || '' }; }
  function money(c) { return '$' + (c / 100).toFixed(2); }
  var NAME = { 2: 'halves', 3: 'thirds', 4: 'quarters', 5: 'fifths', 6: 'sixths', 8: 'eighths', 10: 'tenths', 12: 'twelfths' };
  function proper(R, d) { var n; do { n = R.i(1, d - 1); } while (gcd(n, d) !== 1); return n; }
  function twoDens(R, list) { var b, d; do { b = R.pick(list); d = R.pick(list); } while (b === d); return [b, d]; }
  // what a student typed, as a fraction: 3/4, 1 1/2, 5 (a decimal is not a fraction here)
  function rawFrac(s) {
    s = String(s || '').trim().replace(/[−–—]/g, '-');
    var m = s.match(/^(-?\d+)\s*\/\s*(\d+)$/); if (m && +m[2]) return red(+m[1], +m[2]);
    m = s.match(/^(\d+)\s+(\d+)\/(\d+)$/); if (m && +m[3] && +m[2] < +m[3]) return red(+m[1] * +m[3] + +m[2], +m[3]);
    m = s.match(/^-?\d+$/); if (m) return [+s, 1];
    return null;
  }
  function wholeOf(s) { s = String(s || '').trim(); return /^\d+$/.test(s) ? +s : null; }
  function table(head, rows) {
    var cell = 'border:1.5px solid currentColor;padding:4px 14px;text-align:center';
    return '<table style="border-collapse:collapse;margin:8px 0;font-size:17px"><tr>' + head.map(function (h) { return '<th style="' + cell + '"><i>' + h + '</i></th>'; }).join('') + '</tr>' +
      rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td style="' + cell + '">' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>';
  }
  function attach(id, parts) { var s = SK[id]; if (!s) return; Object.keys(parts).forEach(function (k) { s[k] = parts[k]; }); }

  /* ---------------- add and subtract fractions ---------------- */
  attach('ns-frac-add', {
    concept: function (R) {
      var dd = twoDens(R, [2, 3, 4, 5, 6, 8]), b = dd[0], d = dd[1], L = lcm(b, d);
      if (R.f() < 0.5) {   // why adding tops and bottoms can't be right
        var a = proper(R, b), c = proper(R, d), big = a / b > c / d ? [a, b] : [c, d], A = a * L / b, C = c * L / d;
        return {
          q: 'Sam says ' + fr(a, b) + ' + ' + fr(c, d) + ' = ' + fr(a + c, b + d) + '.',
          steps: [mcStep(R, 'Which reason shows Sam is wrong?', [
            'The answer is less than ' + fr(big[0], big[1]) + ', so it is too small. ' + cap(NAME[b]) + ' and ' + NAME[d] + ' are different sizes.',
            'Sam is right. Add the numerators, then add the denominators, like two test scores.',
            'Sam is wrong. With different denominators you multiply the numerators instead.'],
            eq(fr(a + c, b + d) + ' is less than ' + fr(big[0], big[1]) + ', so it can\'t be the sum.') + eq('Rename to ' + L + 'ths: ' + fr(a, b) + ' + ' + fr(c, d) + ' = ' + fr(A, L) + ' + ' + fr(C, L) + ' = ' + Q(A + C, L)))],
          verify: function () { return (a + c) / (b + d) < Math.max(a / b, c / d) && near((A + C) / L, a / b + c / d); }
        };
      }
      // estimate against ½: both more than ½, or both less
      dd = twoDens(R, [3, 4, 5, 6, 8]); b = dd[0]; d = dd[1]; L = lcm(b, d);
      var up = R.f() < 0.5, a2, c2, z = 0;
      do { a2 = proper(R, b); c2 = proper(R, d); z++; } while (z < 200 && !(up ? (2 * a2 > b && 2 * c2 > d) : (2 * a2 < b && 2 * c2 < d)));
      var s = a2 / b + c2 / d;
      return {
        q: 'Don\'t work it out exactly. Is ' + fr(a2, b) + ' + ' + fr(c2, d) + ' less than 1 or more than 1?',
        steps: [mcStep(R, 'Choose one, then check the reason.', [up ? 'More than 1' : 'Less than 1', up ? 'Less than 1' : 'More than 1', 'Exactly 1'],
          eq(fr(a2, b) + ' is ' + (up ? 'more' : 'less') + ' than ' + fr(1, 2) + ' (' + a2 + ' is ' + (up ? 'more' : 'less') + ' than half of ' + b + '), and so is ' + fr(c2, d) + '.') +
          eq('So the sum is ' + (up ? 'more' : 'less') + ' than ' + fr(1, 2) + ' + ' + fr(1, 2) + ' = 1. (Exactly: ' + Q(a2 * L / b + c2 * L / d, L) + '.)'))],
        verify: function () { return up ? s > 1 && 2 * a2 > b && 2 * c2 > d : s < 1 && 2 * a2 < b && 2 * c2 < d; }
      };
    },
    transfer: function (R) {
      var dd = twoDens(R, [2, 3, 4, 5, 6, 8]), b = dd[0], d = dd[1], L = lcm(b, d), a = proper(R, b), c = proper(R, d), A = a * L / b, C = c * L / d;
      if (R.f() < 0.5) {   // how much more: a missing part
        if (A > C) { var t = a; a = c; c = t; t = b; b = d; d = t; t = A; A = C; C = t; }
        var nm = R.pick(['Lena', 'Omar', 'Kofi', 'Sara']);
        return {
          q: nm + '\'s water tank is ' + fr(a, b) + ' full. How much more of the tank must ' + nm + ' fill to make it ' + fr(c, d) + ' full? Type a fraction.',
          steps: [numStep('More to fill:', (C - A) / L, Q(C - A, L), eq(fr(a, b) + ' + ? = ' + fr(c, d)) + eq('? = ' + fr(c, d) + ' − ' + fr(a, b) + ' = ' + fr(C, L) + ' − ' + fr(A, L)) + eq('= ' + Q(C - A, L)), 'of the tank')],
          verify: function () { return C > A && near((C - A) / L, c / d - a / b); }
        };
      }
      var W = R.i(2, 3), left = W * L - A - C;
      return {
        q: 'A recipe needs ' + fr(a, b) + ' cup of milk for the sauce and ' + fr(c, d) + ' cup for the batter. The jug holds ' + W + ' cups. How much milk is left after both? Type a fraction or a mixed number.',
        steps: [numStep('Milk left:', left / L, Q(left, L), eq(fr(a, b) + ' + ' + fr(c, d) + ' = ' + fr(A, L) + ' + ' + fr(C, L) + ' = ' + Q(A + C, L) + ' cups used') + eq(W + ' − ' + Q(A + C, L) + ' = ' + fr(W * L, L) + ' − ' + fr(A + C, L) + ' = ' + Q(left, L) + ' cups left'), 'cups')],
        verify: function () { return left > 0 && near(left / L, W - a / b - c / d); }
      };
    },
    pose: function (R) {
      var T = R.pick([[1, 1], [5, 6], [3, 4], [7, 12], [1, 2], [11, 12], [3, 2], [7, 10]]), Tn = T[0], Td = T[1], ex = null;
      for (var d1 = 2; d1 <= 12 && !ex; d1++) for (var n1 = 1; n1 < d1 && !ex; n1++) {
        if (gcd(n1, d1) !== 1) continue; var rn = Tn * d1 - n1 * Td, rd = Td * d1; if (rn <= 0) continue; var r = red(rn, rd);
        if (r[1] !== d1 && r[1] > 1 && R.f() < 0.5) ex = [n1, d1, r[0], r[1]];
      }
      if (!ex) ex = Tn === 1 && Td === 1 ? [1, 2, 1, 2] : null;
      if (!ex || ex[1] === ex[3]) return null;
      return {
        q: 'Find two fractions with <b>different denominators</b> that add to <b>' + qd(Tn, Td) + '</b>. Both must be more than 0, and not whole numbers. Type each one as a fraction, like 1/3.',
        boxes: [{ lab: 'First fraction:' }, { lab: '+ Second fraction:' }],
        check: function (v) {
          var f = v.map(rawFrac); if (!f[0] || !f[1]) return { ok: false, say: 'Type each one as a fraction, like 2/5.' };
          if (f[0][0] <= 0 || f[1][0] <= 0) return { ok: false, say: 'Both fractions must be more than 0.' };
          if (f[0][1] === 1 || f[1][1] === 1) return { ok: false, say: 'Use fractions that are not whole numbers.' };
          if (f[0][1] === f[1][1]) return { ok: false, say: 'In simplest form, those both have the denominator ' + f[0][1] + '. Find two with different denominators.' };
          var L = lcm(f[0][1], f[1][1]), A = f[0][0] * L / f[0][1], C = f[1][0] * L / f[1][1], sum = red(A + C, L);
          if (sum[0] * Td !== Tn * sum[1]) return { ok: false, say: 'Renamed to ' + L + 'ths: ' + fr(A, L) + ' + ' + fr(C, L) + ' = ' + Q(A + C, L) + ', not ' + qd(Tn, Td) + '.' };
          return { ok: true, say: fr(f[0][0], f[0][1]) + ' + ' + fr(f[1][0], f[1][1]) + ' = ' + fr(A, L) + ' + ' + fr(C, L) + ' = ' + qd(Tn, Td) + '. That works.' };
        },
        model: fr(ex[0], ex[1]) + ' + ' + fr(ex[2], ex[3]) + ' = ' + qd(Tn, Td),
        why: 'Different denominators are fine: rename both to the same-sized parts, and the numerators must add up to the target.'
      };
    }
  });

  /* ---------------- multiply fractions ---------------- */
  attach('ns-frac-mult', {
    concept: function (R) {
      if (R.f() < 0.5) {   // is the product more or less than what you started with?
        var N = R.pick([6, 8, 9, 10, 12, 15, 18, 20, 24]), kind = R.i(0, 1), mn, md;
        if (kind === 0) { md = R.pick([3, 4, 5, 6, 8]); mn = proper(R, md); } else { md = R.pick([2, 3, 4]); mn = md + proper(R, md); }
        var less = mn < md, P = red(N * mn, md);
        return {
          q: 'Don\'t work it out. Is ' + N + ' × ' + Q(mn, md) + ' less than ' + N + ' or more than ' + N + '?',
          steps: [mcStep(R, 'Choose one, then check the reason.', [less ? 'Less than ' + N : 'More than ' + N, less ? 'More than ' + N : 'Less than ' + N, 'Equal to ' + N],
            eq(N + ' × ' + Q(mn, md) + ' means ' + Q(mn, md) + ' of ' + N + '.') + eq(Q(mn, md) + ' is ' + (less ? 'less' : 'more') + ' than 1, so it is ' + (less ? 'less than one whole ' : 'more than one whole ') + N + '. (Exactly: ' + Q(P[0], P[1]) + '.)'))],
          verify: function () { return less ? N * mn / md < N : N * mn / md > N; }
        };
      }
      var dd = twoDens(R, [2, 3, 4, 5, 6]), b = dd[0], d = dd[1], a = proper(R, b), c = proper(R, d);
      return {
        q: 'What does ' + fr(a, b) + ' × ' + fr(c, d) + ' mean?',
        steps: [mcStep(R, 'Choose the meaning.', [fr(a, b) + ' <b>of</b> ' + fr(c, d), fr(a, b) + ' <b>plus</b> ' + fr(c, d), 'How many ' + fr(c, d) + ' fit into ' + fr(a, b)],
          eq(fr(a, b) + ' × ' + fr(c, d) + ' means take ' + fr(c, d) + ', then take ' + fr(a, b) + ' of it.') + eq('A part of a part: ' + fr(a, b) + ' × ' + fr(c, d) + ' = ' + qd(a * c, b * d) + ', smaller than both.') + eq('"How many fit into" is division, and "plus" is addition.'))],
        verify: function () { return a * c / (b * d) < Math.min(a / b, c / d); }
      };
    },
    transfer: function (R) {
      if (R.f() < 0.5) {   // a fraction of a fraction of a group
        var dd = twoDens(R, [2, 3, 4, 5]), b = dd[0], d = dd[1], a = proper(R, b), c = proper(R, d);
        return {
          q: fr(c, d) + ' of the students at a school walk to school. ' + fr(a, b) + ' of the walkers live less than 1 km away. What fraction of <b>all</b> the students are walkers who live less than 1 km away?',
          steps: [numStep('Fraction of all the students:', a * c / (b * d), qd(a * c, b * d), eq(fr(a, b) + ' of ' + fr(c, d) + ' = ' + fr(a, b) + ' × ' + fr(c, d)) + eq('= ' + fr(a * c, b * d) + (gcd(a * c, b * d) > 1 ? ' = ' + qd(a * c, b * d) : '')))],
          verify: function () { return near(a * c / (b * d), (a / b) * (c / d)); }
        };
      }
      var b2 = R.pick([2, 3, 4, 5, 8]), a2 = proper(R, b2), k = R.pick([[3, 2, 4, 6], [5, 4, 4, 5], [3, 2, 2, 3], [5, 2, 2, 5]]), Pn = a2 * k[0], Pd = b2 * k[1];
      return {
        q: 'A recipe for ' + k[2] + ' people uses ' + fr(a2, b2) + ' cup of oil. You cook for ' + k[3] + ' people, which is ' + Q(k[0], k[1]) + ' times the recipe. How much oil do you need? Type a fraction or a mixed number.',
        steps: [numStep('Oil:', Pn / Pd, Q(Pn, Pd), eq(fr(a2, b2) + ' × ' + Q(k[0], k[1]) + ' = ' + fr(a2, b2) + ' × ' + fr(k[0], k[1])) + eq('= ' + fr(Pn, Pd) + (gcd(Pn, Pd) > 1 || Pn > Pd ? ' = ' + Q(Pn, Pd) : '') + ' cups'), 'cups')],
        verify: function () { return near(Pn / Pd, a2 / b2 * k[3] / k[2]); }
      };
    },
    pose: function (R) {
      var T = R.pick([[1, 6], [1, 8], [3, 10], [2, 15], [1, 12], [3, 8], [2, 9], [1, 10]]), Tn = T[0], Td = T[1], ex = null;
      for (var d1 = 2; d1 <= 6 && !ex; d1++) for (var n1 = 1; n1 < d1 && !ex; n1++) { var q = red(Tn * d1, Td * n1); if (gcd(n1, d1) === 1 && q[0] < q[1] && R.f() < 0.6) ex = [n1, d1, q[0], q[1]]; }
      if (!ex) return null;
      return {
        q: 'Find two fractions, <b>both less than 1</b>, whose product is <b>' + fr(Tn, Td) + '</b>. Type each one as a fraction, like 2/3.',
        boxes: [{ lab: 'First fraction:' }, { lab: '× Second fraction:' }],
        check: function (v) {
          var f = v.map(rawFrac); if (!f[0] || !f[1]) return { ok: false, say: 'Type each one as a fraction, like 2/5.' };
          if (f[0][0] <= 0 || f[1][0] <= 0) return { ok: false, say: 'Both fractions must be more than 0.' };
          if (f[0][0] >= f[0][1] || f[1][0] >= f[1][1]) return { ok: false, say: 'Both fractions must be less than 1.' };
          var p = red(f[0][0] * f[1][0], f[0][1] * f[1][1]);
          if (p[0] * Td !== Tn * p[1]) return { ok: false, say: fr(f[0][0], f[0][1]) + ' × ' + fr(f[1][0], f[1][1]) + ' = ' + qd(p[0], p[1]) + ', not ' + fr(Tn, Td) + '.' };
          return { ok: true, say: fr(f[0][0], f[0][1]) + ' × ' + fr(f[1][0], f[1][1]) + ' = ' + fr(f[0][0] * f[1][0], f[0][1] * f[1][1]) + (gcd(f[0][0] * f[1][0], f[0][1] * f[1][1]) > 1 ? ' = ' + fr(Tn, Td) : '') + '. That works.' };
        },
        model: fr(ex[0], ex[1]) + ' × ' + fr(ex[2], ex[3]) + ' = ' + fr(Tn, Td),
        why: 'Numerators multiply to give the top and denominators to give the bottom. Each fraction less than 1 takes a part of a part, so the product is smaller than both.'
      };
    }
  });

  /* ---------------- divide fractions ---------------- */
  attach('ns-frac-div', {
    concept: function (R) {
      if (R.f() < 0.5) {   // more or less than what you started with?
        var N = R.pick([3, 4, 5, 6, 8, 10, 12]), small = R.f() < 0.5, md = R.pick([2, 3, 4, 5]), mn = small ? proper(R, md) : md + proper(R, md), q = red(N * md, mn);
        return {
          q: 'Don\'t work it out. Is ' + N + ' ÷ ' + Q(mn, md) + ' less than ' + N + ' or more than ' + N + '?',
          steps: [mcStep(R, 'Choose one, then check the reason.', [small ? 'More than ' + N : 'Less than ' + N, small ? 'Less than ' + N : 'More than ' + N, 'Equal to ' + N],
            eq(N + ' ÷ ' + Q(mn, md) + ' asks: how many ' + Q(mn, md) + 's fit into ' + N + '?') + eq(Q(mn, md) + ' is ' + (small ? 'less' : 'more') + ' than 1, so it fits ' + (small ? 'more' : 'fewer') + ' than ' + N + ' times. (Exactly: ' + Q(q[0], q[1]) + '.)'))],
          verify: function () { return small ? N * md / mn > N : N * md / mn < N; }
        };
      }
      var W = R.i(2, 5), b = R.pick([2, 3, 4, 5, 6, 8]);
      return {
        q: 'Which question does ' + W + ' ÷ ' + fr(1, b) + ' answer?',
        steps: [mcStep(R, 'Choose one.', ['How many ' + NAME[b] + ' fit into ' + W + '?', 'What is ' + fr(1, b) + ' of ' + W + '?', 'What is ' + W + ' shared between ' + b + ' people?'],
          eq(W + ' ÷ ' + fr(1, b) + ' asks how many ' + fr(1, b) + 's make ' + W + '. Each whole holds ' + b + ' of them, so ' + W + ' × ' + b + ' = ' + W * b + '.') + eq('"' + fr(1, b) + ' of ' + W + '" is ' + W + ' × ' + fr(1, b) + ', and "shared between ' + b + '" is ' + W + ' ÷ ' + b + '.'))],
        verify: function () { return near(W / (1 / b), W * b); }
      };
    },
    transfer: function (R) {
      if (R.f() < 0.5) {   // full pieces only: the quotient is not whole
        var W, n, d, q, z = 0;
        do { W = R.i(2, 6); d = R.pick([3, 4, 5, 8]); n = proper(R, d); q = W * d / n; z++; } while (z < 100 && (Number.isInteger(q) || q < 2));
        var full = Math.floor(q), used = full * n, left = red(W * d - used, d);
        return {
          q: 'A ribbon is ' + W + ' m long. You cut pieces that are each ' + fr(n, d) + ' m long. How many <b>full</b> pieces can you cut?',
          steps: [numStep('Full pieces:', full, String(full), eq(W + ' ÷ ' + fr(n, d) + ' = ' + W + ' × ' + fr(d, n) + ' = ' + Q(W * d, n)) + eq('That is ' + full + ' full pieces, with ' + qd(left[0], left[1]) + ' m of ribbon left over.'))],
          verify: function () { return full === Math.floor(W / (n / d) + 1e-9) && left[0] > 0; }
        };
      }
      var dd = twoDens(R, [2, 3, 4, 5, 6]), b = dd[0], dd2 = dd[1], a = proper(R, b), c = proper(R, dd2), h = red(a * dd2, b * c);
      return {
        q: 'A tank fills at a steady rate. After ' + fr(a, b) + ' of an hour it is ' + fr(c, dd2) + ' full. How many hours does it take to fill the whole tank? Type a fraction or a mixed number.',
        steps: [numStep('Time to fill:', h[0] / h[1], Q(h[0], h[1]), eq('Hours for the whole tank = ' + fr(a, b) + ' ÷ ' + fr(c, dd2)) + eq('= ' + fr(a, b) + ' × ' + fr(dd2, c) + ' = ' + fr(a * dd2, b * c) + (gcd(a * dd2, b * c) > 1 || a * dd2 > b * c ? ' = ' + Q(h[0], h[1]) : '') + ' hours'), 'hours')],
        verify: function () { return near(h[0] / h[1], (a / b) / (c / dd2)); }
      };
    },
    pose: function (R) {
      var T = R.pick([[2, 1], [3, 1], [4, 1], [3, 2], [5, 2], [2, 3]]), Tn = T[0], Td = T[1], ex = null;
      for (var d2 = 2; d2 <= 8 && !ex; d2++) for (var n2 = 1; n2 < d2 && !ex; n2++) { if (gcd(n2, d2) !== 1) continue; var f1 = red(n2 * Tn, d2 * Td); if (f1[1] > 1 && f1[1] !== d2 && R.f() < 0.6) ex = [f1[0], f1[1], n2, d2]; }
      if (!ex) return null;
      return {
        q: 'Find two fractions with <b>different denominators</b> where the first ÷ the second = <b>' + qd(Tn, Td) + '</b>. Both must be more than 0, and not whole numbers. Type each one as a fraction, like 3/4.',
        boxes: [{ lab: 'First fraction:' }, { lab: '÷ Second fraction:' }],
        check: function (v) {
          var f = v.map(rawFrac); if (!f[0] || !f[1]) return { ok: false, say: 'Type each one as a fraction, like 2/5.' };
          if (f[0][0] <= 0 || f[1][0] <= 0) return { ok: false, say: 'Both fractions must be more than 0.' };
          if (f[0][1] === 1 || f[1][1] === 1) return { ok: false, say: 'Use fractions that are not whole numbers.' };
          if (f[0][1] === f[1][1]) return { ok: false, say: 'In simplest form, those both have the denominator ' + f[0][1] + '. Find two with different denominators.' };
          var q = red(f[0][0] * f[1][1], f[0][1] * f[1][0]);
          if (q[0] * Td !== Tn * q[1]) return { ok: false, say: fr(f[0][0], f[0][1]) + ' ÷ ' + fr(f[1][0], f[1][1]) + ' = ' + fr(f[0][0], f[0][1]) + ' × ' + fr(f[1][1], f[1][0]) + ' = ' + Q(q[0], q[1]) + ', not ' + qd(Tn, Td) + '.' };
          return { ok: true, say: fr(f[0][0], f[0][1]) + ' ÷ ' + fr(f[1][0], f[1][1]) + ' = ' + fr(f[0][0], f[0][1]) + ' × ' + fr(f[1][1], f[1][0]) + ' = ' + qd(Tn, Td) + '. That works.' };
        },
        model: fr(ex[0], ex[1]) + ' ÷ ' + fr(ex[2], ex[3]) + ' = ' + qd(Tn, Td),
        why: 'The quotient is ' + qd(Tn, Td) + ' when ' + qd(Tn, Td) + ' lots of the second fraction make the first. So multiply any fraction by ' + qd(Tn, Td) + ' to get a first fraction that works.'
      };
    }
  });

  /* ---------------- ratios and equivalent-ratio tables ---------------- */
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function coprime(R, lo, hi) { var a, b; do { a = R.i(lo, hi); b = R.i(lo, hi); } while (a === b || gcd(a, b) !== 1); return [a, b]; }
  attach('ns-ratio', {
    concept: function (R) {
      var p = coprime(R, 2, 7), a = p[0], b = p[1], k = R.i(2, 4);
      var c = R.pick([['blue', 'white', 'paint', 'cups'], ['orange juice', 'water', 'drink', 'cups'], ['cement', 'sand', 'mortar', 'buckets']]);
      if (R.f() < 0.5) {
        return {
          q: 'A ' + c[2] + ' mix uses <b>' + a + ' ' + c[3] + ' of ' + c[0] + '</b> to <b>' + b + ' ' + c[3] + ' of ' + c[1] + '</b>. Which mix is exactly the same?',
          steps: [mcStep(R, 'Choose one.', [(k * a) + ' ' + c[0] + ' to ' + (k * b) + ' ' + c[1], (a + k) + ' ' + c[0] + ' to ' + (b + k) + ' ' + c[1], (k * b) + ' ' + c[0] + ' to ' + (k * a) + ' ' + c[1]],
            eq(a + ' : ' + b + ' means ' + a + ' ' + c[0] + ' for every ' + b + ' ' + c[1] + '. ' + k + ' batches: ' + (k * a) + ' : ' + (k * b) + ', so both numbers are multiplied by ' + k + '.') + eq('Adding ' + k + ' to both is not ' + k + ' batches: it changes the mix.'))],
          verify: function () { return (k * a) * b === a * (k * b) && (a + k) * b !== a * (b + k); }
        };
      }
      return {
        q: 'Is ' + a + ' : ' + b + ' the same ratio as ' + (a + k) + ' : ' + (b + k) + '?',
        steps: [mcStep(R, 'Choose the right answer and reason.', ['No. Adding ' + k + ' to both is not the same as multiplying both by one number.', 'Yes. Both went up by ' + k + ', so the gap between them stays the same.', 'Yes. It is the same mix with ' + k + ' more of each part.'],
          eq('Same ratio: ' + a + ' : ' + b + ' = ' + (k * a) + ' : ' + (k * b) + ' (both × ' + k + ').') + eq('Check with fractions: ' + fr(a, b) + ' and ' + fr(a + k, b + k) + ' are not equal.'))],
        verify: function () { return (a + k) * b !== a * (b + k); }
      };
    },
    transfer: function (R) {
      var p = coprime(R, 1, 6), a = p[0], b = p[1];
      if (R.f() < 0.5) {   // part to whole: the total is given
        var k = R.i(3, 9), N = (a + b) * k;
        return {
          q: 'In a club, the ratio of girls to boys is <b>' + a + ' : ' + b + '</b>. There are <b>' + N + '</b> members in all. How many girls are there?',
          steps: [numStep('Girls:', a * k, String(a * k), eq('Each group of ' + (a + b) + ' members has ' + a + ' girls and ' + b + ' boys.') + eq(N + ' ÷ ' + (a + b) + ' = ' + k + ' groups, so ' + a + ' × ' + k + ' = ' + (a * k) + ' girls.'))],
          verify: function () { return a * k + b * k === N && near(a * k / N, a / (a + b)); }
        };
      }
      // the given amount is not a multiple of the table's column: go back to the smallest batch first
      var m = R.i(2, 4), n; do { n = R.i(2, 9); } while (n % m === 0);
      var it = R.pick([['eggs', 'cups of flour'], ['cups of rice', 'cups of water'], ['scoops of powder', 'litres of water']]);
      return {
        q: 'A recipe uses ' + (m * a) + ' ' + it[0] + ' for every ' + (m * b) + ' ' + it[1] + '. You use ' + (n * b) + ' ' + it[1] + '. How many ' + it[0] + ' keep the same ratio?',
        steps: [numStep(cap(it[0]) + ':', n * a, String(n * a), eq((m * a) + ' : ' + (m * b) + ' = ' + a + ' : ' + b + ' (both ÷ ' + m + ').') + eq(a + ' : ' + b + ' = ' + (n * a) + ' : ' + (n * b) + ' (both × ' + n + ').'))],
        verify: function () { return near((n * a) / (n * b), (m * a) / (m * b)); }
      };
    },
    pose: function (R) {
      var p = coprime(R, 2, 7), a = p[0], b = p[1], k = Math.ceil(21 / Math.min(a, b));
      return {
        q: 'Write a ratio equivalent to <b>' + a + ' : ' + b + '</b> where <b>both numbers are more than 20</b>. Use whole numbers.',
        boxes: [{ lab: 'First number:' }, { lab: ':' }],
        check: function (v) {
          var x = wholeOf(v[0]), y = wholeOf(v[1]); if (x == null || y == null) return { ok: false, say: 'Use whole numbers, like 24 and 30.' };
          if (x <= 20 || y <= 20) return { ok: false, say: 'Both numbers must be more than 20.' };
          if (x * b !== y * a) return { ok: false, say: x - a === y - b ? 'You added ' + (x - a) + ' to both. Multiply both by the same number instead.' : x + ' : ' + y + ' is not equivalent: ' + x + ' ÷ ' + a + ' and ' + y + ' ÷ ' + b + ' are not the same.' };
          return { ok: true, say: a + ' : ' + b + ' = ' + x + ' : ' + y + ' (both × ' + (x / a) + '). That works.' };
        },
        model: a + ' : ' + b + ' = ' + (k * a) + ' : ' + (k * b) + ' (both × ' + k + ')',
        why: 'Every equivalent ratio is some number of batches: multiply both numbers by the same number.'
      };
    }
  });

  /* ---------------- proportional relationships ---------------- */
  attach('ns-proportional', {
    concept: function (R) {
      if (R.f() < 0.6) {   // is this table proportional?
        var k = R.i(2, 6), c = R.f() < 0.5 ? 0 : R.i(1, 5), xs = [1, 2, 3, 4], ys = xs.map(function (x) { return k * x + c; });
        var tab = table(['x', 'y'], xs.map(function (x, i) { return [x, ys[i]]; })), prop = c === 0;
        var opts = prop ? ['Yes. y ÷ x = ' + k + ' in every row.', 'No. y goes up by ' + k + ' each time, not by 1.', 'No. The y values grow faster than x.']
          : ['No. y ÷ x changes from row to row.', 'Yes. y goes up by ' + k + ' every time.', 'Yes. x and y get bigger together.'];
        return {
          q: 'Is this relationship proportional?' + tab,
          steps: [mcStep(R, 'Choose the right answer and reason.', opts, prop ? eq('Proportional means y = kx: y ÷ x is the same in every row. Here it is ' + k + ' each time, so y = ' + k + '<i>x</i>.')
            : eq('y ÷ x: ' + ys[0] + ' ÷ 1 = ' + ys[0] + ', but ' + ys[1] + ' ÷ 2 = ' + (ys[1] / 2) + '. Not the same, so there is no single k.') + eq('Going up by the same amount makes a straight line, but proportional also needs y ÷ x the same in every row.') + eq('Here y = ' + k + '<i>x</i> + ' + c + ': it starts at ' + c + ', so it is not proportional.'))],
          verify: function () { return prop ? ys.every(function (y, i) { return y / xs[i] === k; }) : !near(ys[0] / xs[0], ys[1] / xs[1]); }
        };
      }
      var p = R.pick([['tickets', 'cost', '$'], ['hours worked', 'pay', '$'], ['litres of petrol', 'cost', '$']]), k2 = R.i(3, 12);
      return {
        q: 'The ' + p[1] + ' is proportional to the number of ' + p[0] + ': ' + p[1] + ' = ' + k2 + ' × ' + p[0] + '. Why does its graph go through (0, 0)?',
        steps: [mcStep(R, 'Choose the reason.', ['0 ' + p[0] + ' give ' + k2 + ' × 0 = 0.', 'Every graph starts at (0, 0).', 'The constant ' + k2 + ' is where it starts.'],
          eq('y = ' + k2 + '<i>x</i>: when x = 0, y = ' + k2 + ' × 0 = 0.') + eq('Not every graph does: y = ' + k2 + '<i>x</i> + 5 starts at 5. That one is linear but not proportional.'))],
        verify: function () { return true; }
      };
    },
    transfer: function (R) {
      if (R.f() < 0.5) {   // from one point on the graph
        var q = R.pick([2, 4, 5]), pp; do { pp = R.i(1, 12); } while (gcd(pp, q) !== 1); var m = R.i(1, 3), a = q * m, b = pp * m, c; do { c = R.i(2, 15); } while (c === a);
        var y = pp * c / q;
        return {
          q: 'The graph of a proportional relationship goes through the point (' + a + ', ' + b + '). What is y when x = ' + c + '? Type a number or a fraction.',
          steps: [numStep('y =', y, Number.isInteger(y) ? String(y) : String(+y.toFixed(3)), eq('k = y ÷ x = ' + b + ' ÷ ' + a + ' = ' + qd(pp, q)) + eq('y = ' + qd(pp, q) + ' × ' + c + ' = ' + (Number.isInteger(y) ? y : +y.toFixed(3))))],
          verify: function () { return near(y, b / a * c); }
        };
      }
      var k = R.pick([[3, 1], [5, 2], [4, 1], [3, 4], [6, 1], [7, 2]]), x = R.i(2, 12) * k[1], Y = k[0] * x / k[1];
      return {
        q: 'y = ' + qd(k[0], k[1]) + '<i>x</i>. What value of x makes y = ' + Y + '?',
        steps: [numStep('x =', x, String(x), eq(Y + ' = ' + qd(k[0], k[1]) + '<i>x</i>') + eq('x = ' + Y + ' ÷ ' + qd(k[0], k[1]) + ' = ' + x) + eq('Check: ' + qd(k[0], k[1]) + ' × ' + x + ' = ' + Y + ' ✓'))],
        verify: function () { return near(k[0] / k[1] * x, Y); }
      };
    },
    pose: function (R) {
      var p = R.pick([[4, 6], [2, 5], [4, 10], [6, 9], [3, 7], [5, 8]]), a = p[0], b = p[1], g = red(b, a);
      var mx = Math.ceil(11 / g[1]) * g[1];
      return {
        q: 'A proportional relationship goes through (' + a + ', ' + b + '). Give another point (x, y) on its graph with <b>x more than 10</b>.',
        boxes: [{ lab: '( x =' }, { lab: ', y =', unit: ')' }],
        check: function (v, n) {
          var x = n[0], y = n[1]; if (!(x > 10)) return { ok: false, say: 'x must be more than 10.' };
          if (!near(y * a, x * b)) return { ok: false, say: near(x - a, y - b) ? 'You added the same to x and y. A proportional graph keeps y ÷ x the same.' : 'For (' + v[0] + ', ' + v[1] + '), y ÷ x is not ' + qd(b, a) + ', the same as for (' + a + ', ' + b + ').' };
          return { ok: true, say: 'y ÷ x = ' + qd(b, a) + ' for both points. That works.' };
        },
        model: '(' + mx + ', ' + (mx * g[0] / g[1]) + '): y ÷ x = ' + qd(b, a),
        why: 'Every point on a proportional graph has the same y ÷ x, the constant k = ' + qd(b, a) + '. So y = ' + qd(b, a) + ' × x.'
      };
    }
  });

  /* ---------------- unit rates ---------------- */
  attach('ns-unit-rate', {
    concept: function (R) {
      if (R.f() < 0.5) {   // the two unit rates from one pair of numbers
        var pq = R.pick([[6, 4], [10, 4], [9, 2], [12, 5], [15, 6], [8, 5]]), P = pq[0], kg = pq[1], r1 = P / kg, r2 = kg / P, askPer = R.f() < 0.5;
        var a1 = 'the cost of 1 kg, in dollars', a2 = 'how many kg you get for $1';
        var v = askPer ? r1 : r2, vs = Number.isInteger(v * 100) ? String(+v.toFixed(2)) : 'about ' + v.toFixed(2);
        return {
          q: 'Apples cost $' + P + ' for ' + kg + ' kg. ' + (askPer ? P + ' ÷ ' + kg : kg + ' ÷ ' + P) + ' = ' + vs + '. What does ' + vs.replace('about ', '') + ' tell you?',
          steps: [mcStep(R, 'Choose one.', [cap(askPer ? a1 : a2), cap(askPer ? a2 : a1), 'The total cost'],
            eq('$ ÷ kg = dollars per kg: ' + P + ' ÷ ' + kg + ' = ' + (+r1.toFixed(2)) + ', the cost of 1 kg.') + eq('kg ÷ $ = kg per dollar: ' + kg + ' ÷ ' + P + ' ≈ ' + r2.toFixed(2) + ', the kg for $1. The unit after "per" is the one you divide by.'))],
          verify: function () { return near(r1 * r2, 1); }
        };
      }
      var dd = twoDens(R, [2, 3, 4, 5, 6]), b = dd[0], d = dd[1], a = proper(R, b), c = proper(R, d), s = red(a * d, b * c);
      return {
        q: 'Mia walks ' + fr(a, b) + ' km in ' + fr(c, d) + ' of an hour. To find her speed in km per hour, why do we work out ' + fr(a, b) + ' ÷ ' + fr(c, d) + '?',
        steps: [mcStep(R, 'Choose the reason.', ['To find the distance for 1 whole hour.', 'To find the time for 1 whole km.', 'The bigger number always goes first.'],
          eq('km per hour = km ÷ hours: the distance for 1 hour.') + eq(fr(a, b) + ' ÷ ' + fr(c, d) + ' = ' + fr(a, b) + ' × ' + fr(d, c) + ' = ' + Q(s[0], s[1]) + ' km per hour.') + eq('Hours ÷ km would give the time for 1 km, the other way round.'))],
        verify: function () { return near(s[0] / s[1], (a / b) / (c / d)); }
      };
    },
    transfer: function (R) {
      if (R.f() < 0.5) {   // compare a rate in words with a rate in a table
        var r1 = R.i(40, 90), r2; do { r2 = R.i(40, 90); } while (Math.abs(r1 - r2) < 4);
        var h1 = R.i(2, 4), h2; do { h2 = R.i(2, 5); } while (h2 === h1);
        var tab = table(['hours', 'km'], [[1, '?'], [h2, r2 * h2]]);
        return {
          q: 'Car A travels ' + (r1 * h1) + ' km in ' + h1 + ' hours. Car B is shown in the table, at a steady speed.' + tab + 'How many km per hour faster is the faster car?',
          steps: [numStep('Faster by:', Math.abs(r1 - r2), String(Math.abs(r1 - r2)), eq('Car A: ' + (r1 * h1) + ' ÷ ' + h1 + ' = ' + r1 + ' km per hour.') + eq('Car B: ' + (r2 * h2) + ' ÷ ' + h2 + ' = ' + r2 + ' km per hour.') + eq('Car ' + (r1 > r2 ? 'A' : 'B') + ' is faster by ' + Math.abs(r1 - r2) + ' km per hour.'), 'km per hour')],
          verify: function () { return near(Math.abs(r1 * h1 / h1 - r2 * h2 / h2), Math.abs(r1 - r2)); }
        };
      }
      var sp = R.pick([[1, 2, 1, 6], [3, 4, 1, 4], [2, 3, 1, 6], [1, 2, 1, 5], [3, 4, 1, 3]]), W = R.i(2, 6), mph = red(sp[0] * sp[3], sp[1] * sp[2]), T = red(W * mph[1], mph[0]);
      return {
        q: 'Jo runs ' + fr(sp[0], sp[1]) + ' mile in ' + fr(sp[2], sp[3]) + ' of an hour. At that speed, how many hours does ' + W + ' miles take? Type a fraction or a mixed number.',
        steps: [numStep('Time:', T[0] / T[1], Q(T[0], T[1]), eq('Speed: ' + fr(sp[0], sp[1]) + ' ÷ ' + fr(sp[2], sp[3]) + ' = ' + Q(mph[0], mph[1]) + ' miles per hour.') + eq('Time = distance ÷ speed = ' + W + ' ÷ ' + Q(mph[0], mph[1]) + ' = ' + Q(T[0], T[1]) + ' hours.'), 'hours')],
        verify: function () { return near(T[0] / T[1], W / ((sp[0] / sp[1]) / (sp[2] / sp[3]))); }
      };
    },
    pose: function (R) {
      var d = R.pick([[4, 600], [3, 450], [5, 800], [6, 900], [2, 350], [4, 500]]), N = d[0], P = d[1];
      return {
        q: 'A shop sells <b>' + N + ' notebooks for ' + money(P) + '</b>. Invent a deal that is a <b>better buy</b> (less per notebook) but <b>costs more in total</b>.',
        boxes: [{ lab: 'Notebooks:' }, { lab: 'for $' }],
        check: function (v, n) {
          var k = wholeOf(v[0]), c = Math.round(n[1] * 100); if (k == null || k < 1) return { ok: false, say: 'Type a whole number of notebooks.' };
          if (!(c > 0)) return { ok: false, say: 'Type a price in dollars, like 7.50.' };
          if (c <= P) return { ok: false, say: 'Your deal costs ' + money(c) + ' in total, which is not more than ' + money(P) + '.' };
          if (c * N >= P * k) return { ok: false, say: 'Per notebook: ' + money(c) + ' ÷ ' + k + ' = ' + money(c / k) + ', which is not less than ' + money(P) + ' ÷ ' + N + ' = ' + money(P / N) + '.' };
          return { ok: true, say: money(c) + ' ÷ ' + k + ' = ' + money(c / k) + ' per notebook, less than ' + money(P / N) + ', and ' + money(c) + ' is more than ' + money(P) + '. That works.' };
        },
        model: (2 * N) + ' notebooks for ' + money(2 * P - 100) + ': ' + money((2 * P - 100) / (2 * N)) + ' each, less than ' + money(P / N),
        why: 'A better buy has a lower unit price (price ÷ number). A bigger pack can cost more in total and still be cheaper per notebook.'
      };
    }
  });
})();
