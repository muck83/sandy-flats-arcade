/* Module: Adding and subtracting fractions (g5-frac-add, Grade 5, 5.NF.1 and 5.NF.2), the Grade 5 flagship. Follows the
   Grade 5 section of curriculum/k10/MANIPULATIVES-RESEARCH.md and builds on g4-frac-equiv (renaming with an equivalent
   fraction is the tool for making units match) and the Grade 3 fraction modules.
   Key idea: only same-sized units can be added. 1/2 + 1/3 needs a common unit (sixths), just as 3 metres and
   2 centimetres cannot be added before converting.
   Representations, in this order: pieces on one scale (tape) with a ruler whose unit the student changes until it fits
   both pieces exactly (new tool g23/funit.js: it only snaps when every cut lands on a mark, and the equation renames the
   pieces as it does), the number line (benchmark estimates before computing, and subtraction as what is left), then
   symbols (rename, add or subtract the numerators, convert). The area model is left out on purpose: the research warns
   it is easily confused with the area model for multiplication (Vig, Murray & Star, 2014), and separate circles cut
   different ways are avoided too. Same whole, same unit, always on one scale.
   The detective separates the research's tags: add-across (1/2 + 1/3 = 2/5), add-num-multiply-den (2/6),
   rename-denominator-only (1/2 + 1/3 = 1/6 + 1/6), subtract-across (3/4 − 1/3 = 2/1), mixed-flip (3 1/4 − 1 3/4 =
   2 2/4), borrow-ten (3 1/4 → 2 11/4), no-estimate (a sum above 1 for 1/3 + 1/4, unchecked) and whole-part-dropped
   (2 1/2 + 1 1/3 = 5/6).
   Contexts: a walk to the AISR gate and on to the park, a ribbon for Sports Day, laban and water in a jug, a hike in
   Wadi Hanifa, dates by the kilogram from Al-Qassim; a kitchen in Cairo, a ribbon shop in Seoul and a cycle path in
   Toronto for transfer. Wording is our own.
   Every answer is computed from its numbers and re-derived by g23/tools/validate.js. */
(function () {
  var S = G23.S;
  var lineFig = G23FracKit.lineFig, pt = G23FracKit.pt, shop = G23FracKit.shop, flexScr = G23FracKit.flexScr, cyc = G23FracKit.cyc;
  var NUM = G23FracKit.NUM, TENS = G23FracKit.TENS;
  function words(n) { var r = n % 100; return r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : ''); }
  var ORD = ['', 'whole', 'half', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth', 'thirteenth', 'fourteenth', 'fifteenth', 'sixteenth', 'seventeenth', 'eighteenth', 'nineteenth', 'twentieth', 'twenty-first', 'twenty-second', 'twenty-third', 'twenty-fourth'];
  function ords(d) { return d === 2 ? 'halves' : ORD[d] + 's'; }
  function fw(n, d) { if (d === 1) return words(n) + ' over one'; return words(n) + ' ' + (n === 1 ? ORD[d] : ords(d)); }
  // the spoken form of a caption: mixed numbers, fractions, symbols and numbers in words; names respelled
  function spoken(cap) {
    return cap.replace(/Wadi Hanifa/g, 'WAH-dee ha-NEE-fa').replace(/Al-Qassim/g, 'al-ka-SEEM').replace(/laban/g, 'LAH-ban')
      .replace(/(\d+) \?\/(\d+)/g, function (m, w, d) { return words(+w) + ' and how many ' + ords(+d); })
      .replace(/(\d+) (\d+)\/(\d+)/g, function (m, w, n, d) { return words(+w) + ' and ' + fw(+n, +d); })
      .replace(/\?\/(\d+)/g, function (m, d) { return 'how many ' + ords(+d); })
      .replace(/(\d+)\/\?/g, function (m, n) { return words(+n) + ' over what number'; })
      .replace(/(\d+)\/(\d+)/g, function (m, n, d) { return fw(+n, +d); })
      .replace(/ km\b/g, ' kilometers').replace(/ kg\b/g, ' kilograms').replace(/ m\b/g, ' meters')
      .replace(/ \+ /g, ' plus ').replace(/ − /g, ' minus ').replace(/ = /g, ' equals ').replace(/ > /g, ' is greater than ').replace(/ < /g, ' is less than ')
      .replace(/\d+/g, function (n) { return words(+n); }).replace(/ {2,}/g, ' ').trim().replace(/(^|[.!?] ~* *)([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); });
  }
  function T(cap, sp) { var s = sp || spoken(cap); return s === cap ? S(cap) : S(cap, s); }

  /* ---------- numbers: a fraction or mixed number is { w, n, d } ---------- */
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function lcm(a, b) { return a / gcd(a, b) * b; }
  function P(n, d) { return { w: 0, n: n, d: d }; }
  function M(w, n, d) { return { w: w, n: n, d: d }; }
  function val(p) { return p.w + p.n / p.d; }
  function imp(p) { return p.w * p.d + p.n; }
  function inU(p, D) { var x = imp(p) * D / p.d; if (x % 1) throw new Error('g5-frac-add: ' + str(p) + ' has no ' + D + 'ths name'); return x; }
  function sum(a, b, op, D) { var x = op === '-' ? inU(a, D) - inU(b, D) : inU(a, D) + inU(b, D); if (x < 0) throw new Error('g5-frac-add: negative'); return x; }
  function asMixed(N, D) { return M(Math.floor(N / D), N % D, D); }
  function str(p) { return p.w && p.n ? p.w + ' ' + p.n + '/' + p.d : p.w ? String(p.w) : p.n + '/' + p.d; } // caption form
  function fr(n, d) { return '<span class="fr-frac"><b>' + n + '</b><i>' + d + '</i></span>'; }
  function mx(p) { return p.w && p.n ? '<span class="fu-mix"><span class="fu-w">' + p.w + '</span>' + fr(p.n, p.d) + '</span>' : p.w ? '<span class="fu-w">' + p.w + '</span>' : fr(p.n, p.d); }
  function mxq(w, d) { return '<span class="fu-mix"><span class="fu-w">' + w + '</span>' + fr('?', d) + '</span>'; }
  function eqFig(html) { return { html: '<div class="g23-eq">' + html + '</div>' }; }
  function sym(op) { return op === '-' ? ' − ' : ' + '; }
  // the ruler tool as a still picture: { unit: null } draws no ruler
  function uf(a, b, op, unit, eq, more) { return { tool: 'funit', cfg: Object.assign({ a: a, b: b, op: op, unit: unit == null ? undefined : unit, eq: eq || false }, more || {}) }; }
  function stripFig(rows) { return { tool: 'fraction', cfg: { stack: rows, guide: true, partLabels: true } }; }
  // help on request (engine sc.peek): the pieces over a ruler in the common unit, or with the 1/2 and 1 marks for an estimate
  function pk(it, a, b, op, unit, more, label) {
    if (!it.support) { it.peek = uf(a, b, op, unit, false, more); it.peekLabel = label || (unit == null ? 'Show me the pieces' : 'Show me the pieces on a ruler'); }
    return it;
  }
  var UNITS = []; for (var u0 = 1; u0 <= 24; u0++) UNITS.push(u0);
  // the right choice is found by value: exactly one listed answer must equal the target
  function only(list, target) { var hit = []; list.forEach(function (p, i) { if (Math.abs(val(p) - target) < 1e-9) hit.push(i); }); if (hit.length !== 1) throw new Error('g5-frac-add: ' + hit.length + ' choices equal ' + target); return hit[0]; }
  function distinct(list) { var seen = {}; list.forEach(function (p) { var k = str(p); if (seen[k]) throw new Error('g5-frac-add: duplicate choice ' + k); seen[k] = 1; }); }

  /* ---------- estimate with benchmarks ---------- */
  var BANDS = ['Less than ' + fr(1, 2), 'Between ' + fr(1, 2) + ' and 1', 'More than 1'];
  function band(v) { if (Math.abs(v - 0.5) < 1e-9 || Math.abs(v - 1) < 1e-9) throw new Error('g5-frac-add: estimate on a benchmark'); return v < 0.5 ? 0 : v < 1 ? 1 : 2; }
  function across(a, b, op) { return op === '-' ? (a.n - b.n) / Math.max(1, a.d - b.d) : (a.n + b.n) / (a.d + b.d); }
  function estItem(a, b, op, support) {
    var v = op === '-' ? val(a) - val(b) : val(a) + val(b), ans = band(v), acr = band(across(a, b, op));
    var it = { group: 'estimate', dim: 'concept', claim: 'estimate', kind: 'choose', choices: BANDS.slice(), ans: ans, fig: eqFig(mx(a) + sym(op) + mx(b)),
      say: T('Estimate, ~ do not work it out. ~ About how much is ' + str(a) + sym(op) + str(b) + '?'),
      detect: function (i) { if (i === acr && acr !== ans) return [op === '-' ? 'subtract-across' : 'add-across']; return i > ans ? ['no-estimate'] : ['slip']; } };
    if (support) { it.support = true; it.fig = uf(a, b, op, null, 'plain', { halves: true }); it.say = T('Look at the pieces and the marks for 1/2 and 1. ~ About how much is ' + str(a) + sym(op) + str(b) + '?'); }
    return pk(it, a, b, op, null, { halves: true });
  }
  function near(v) { var k = Math.round(v * 2); if (Math.abs(v * 2 - k) > 0.4) throw new Error('g5-frac-add: no clear benchmark for ' + v); return k; }
  function estLine(a, b, op, support) {
    var v = op === '-' ? val(a) - val(b) : val(a) + val(b), k = near(v), kAcr = Math.round(across(a, b, op) * 2);
    var it = { group: 'estimate', dim: 'concept', claim: 'estimate', kind: 'tool', tool: 'fline', fig: eqFig(mx(a) + sym(op) + mx(b)),
      cfg: { max: 2, parts: 2, allow: { parts: false }, labels: 'all', readout: 'hidden' },
      check: function (st) { return pt(st) === k && st.parts === 2; }, example: { point: { num: k, den: 2 } },
      detect: function (st) { var q = pt(st); if (q === null) return ['slip']; if (q === kAcr && kAcr !== k) return [op === '-' ? 'subtract-across' : 'add-across']; return q > k ? ['no-estimate'] : ['slip']; },
      diag: function (st) { return pt(st) === null ? T('Tap the line to put the point on a benchmark.') : T('Is each piece more or less than 1/2? ~ Think, ~ then move the point.'); },
      say: T('Estimate first. ~ Put the point on the benchmark nearest to ' + str(a) + sym(op) + str(b) + '.') };
    if (support) { it.support = true; it.fig = uf(a, b, op, null, 'plain', { halves: true }); it.say = T('The pieces are drawn above. ~ Put the point on the benchmark nearest to ' + str(a) + sym(op) + str(b) + '.'); }
    return it;
  }

  /* ---------- find a common unit with the ruler ---------- */
  function unitCfg(a, b, op, live, start) { return { a: a, b: b, op: op || '+', unit: start || 1, units: UNITS, readout: live ? 'live' : 'hidden' }; }
  function unitDetect(a, b) {
    return function (st) { var u = st && st.unit; if (!u) return ['slip']; if (u === a.d + b.d && u % a.d) return ['add-across']; if ((u === a.d || u === b.d) && !(u % a.d === 0 && u % b.d === 0)) return ['rename-denominator-only']; return ['slip']; };
  }
  function unitItem(a, b, op, opts) {
    opts = opts || {}; var common = lcm(a.d, b.d);
    var it = { group: 'unit', dim: 'procedure', claim: 'common-unit', kind: 'tool', tool: 'funit', cfg: unitCfg(a, b, op, opts.support),
      check: function (st) { return !!st && (opts.smallest ? st.smallest : st.fits); }, example: { unit: common },
      detect: unitDetect(a, b),
      diag: function (st) { if (st && st.fits && opts.smallest) return T('That ruler fits. ~ Is there a bigger unit that fits too?'); return T('Look for red marks: ~ those cuts miss the ruler. ~ Try another unit.'); },
      say: T(opts.smallest ? 'Find the biggest unit that fits both ' + str(a) + ' and ' + str(b) + ' exactly.' : 'Change the ruler until its unit fits both ' + str(a) + ' and ' + str(b) + ' exactly.') };
    if (opts.support) { it.support = true; it.say = T('Press + until every mark turns green. ~ Then the ruler fits both pieces.'); }
    return it;
  }
  function unitChoice(a, b, k) { // which denominator could you use? (right, add the denominators, one of the denominators)
    var common = lcm(a.d, b.d), one = a.d > b.d ? a.d : b.d, list = [common, a.d + b.d, one], c = cyc(list, k);
    if (one === common || a.d + b.d === common) throw new Error('g5-frac-add: unit choices clash');
    return pk({ group: 'unit', dim: 'concept', claim: 'common-unit', kind: 'choose', big: true, choices: c.choices.map(function (u) { return ords(u); }), ans: c.ans, fig: eqFig(mx(a) + ' + ' + mx(b)),
      say: T('Which unit could you use to add ' + str(a) + ' and ' + str(b) + '?'),
      detect: function (i) { return i === c.at(1) ? ['add-across'] : i === c.at(2) ? ['rename-denominator-only'] : []; } }, a, b, '+', null);
  }

  /* ---------- add and subtract: a missing numerator or denominator, or choose the sum ---------- */
  function missNum(a, b, op, D, support, group) {
    var N = sum(a, b, op, D), naive = op === '-' ? a.n - b.n : a.n + b.n;
    var it = { group: group || (op === '-' ? 'sub' : 'add'), dim: 'procedure', claim: op === '-' ? 'sub-unlike' : 'add-unlike', kind: 'dial', ans: N,
      data: { calc: [a.n, '×', D / a.d, op === '-' ? '-' : '+', b.n * D / b.d] }, dial: { places: ['t', 'o'] },
      fig: eqFig(mx(a) + sym(op) + mx(b) + ' = ' + fr('?', D)), say: T(str(a) + sym(op) + str(b) + ' = ?/' + D),
      detect: function (v) { if (v === naive && naive !== N) return ['rename-denominator-only']; return ['slip']; } };
    if (support) { it.support = true; it.fig = uf(a, b, op, D, 'hide'); it.say = T('The ruler is in ' + ords(D) + '. ~ Count them. ~ ' + str(a) + sym(op) + str(b) + ' = ?/' + D); }
    return pk(it, a, b, op, D);
  }
  function missDen(a, b, op) {
    var D = lcm(a.d, b.d), N = sum(a, b, op, D), wrong = op === '-' ? Math.abs(a.d - b.d) : a.d + b.d;
    if (N === 0) throw new Error('g5-frac-add: zero');
    return { group: op === '-' ? 'sub' : 'add', dim: 'procedure', claim: op === '-' ? 'sub-unlike' : 'add-unlike', kind: 'dial', ans: D,
      data: { calc: [a.d, '×', b.d, '÷', gcd(a.d, b.d)] }, dial: { places: ['t', 'o'] },
      fig: eqFig(mx(a) + sym(op) + mx(b) + ' = ' + fr(N, '?')), say: T(str(a) + sym(op) + str(b) + ' = ' + N + '/?'),
      detect: function (v) { if (v === wrong && wrong !== D) return [op === '-' ? 'subtract-across' : 'add-across']; return ['slip']; }, peek: uf(a, b, op, null, false), peekLabel: 'Show me the pieces' };
  }
  function sumChoice(a, b, op, k) {
    var D = lcm(a.d, b.d), N = sum(a, b, op, D), tags, list;
    if (op === '-') { list = [P(N, D), P(a.n - b.n, a.d - b.d), P(a.n - b.n, D)]; tags = ['subtract-across', 'rename-denominator-only']; }
    else if (a.d * b.d !== D) { list = [P(N, D), P(a.n + b.n, a.d + b.d), P(a.n + b.n, D)]; tags = ['add-across', 'rename-denominator-only']; }
    else { list = [P(N, D), P(a.n + b.n, a.d + b.d), P(a.n + b.n, a.d * b.d)]; tags = ['add-across', 'add-num-multiply-den']; }
    distinct(list); var c = cyc(list, k), ans = only(c.choices, val(a) + (op === '-' ? -val(b) : val(b)));
    if (ans !== c.ans) throw new Error('g5-frac-add: sum key');
    return { group: op === '-' ? 'sub' : 'add', dim: 'procedure', claim: op === '-' ? 'sub-unlike' : 'add-unlike', kind: 'choose', big: true, choices: c.choices.map(mx), ans: ans,
      fig: eqFig(mx(a) + sym(op) + mx(b) + ' = ' + fr('?', '?')), say: T(str(a) + sym(op) + str(b) + ' = ?'),
      detect: function (i) { return i === c.at(1) ? [tags[0]] : i === c.at(2) ? [tags[1]] : []; }, peek: uf(a, b, op, D, false), peekLabel: 'Show me the pieces on a ruler' };
  }

  /* ---------- mixed numbers ---------- */
  function mixAddMiss(A, B, support) { // the fraction parts add to less than 1: W ?/D
    var D = lcm(A.d, B.d), fa = A.n * D / A.d, fb = B.n * D / B.d, W = A.w + B.w;
    if (fa + fb >= D) throw new Error('g5-frac-add: carries');
    var it = { group: 'mixed', dim: 'procedure', claim: 'mixed', kind: 'dial', ans: fa + fb, data: { calc: [A.n, '×', D / A.d, '+', fb] }, dial: { places: ['t', 'o'] },
      fig: eqFig(mx(A) + ' + ' + mx(B) + ' = ' + mxq(W, D)), say: T(str(A) + ' + ' + str(B) + ' = ' + W + ' ?/' + D),
      detect: function (v) { return v === A.n + B.n && v !== fa + fb ? ['rename-denominator-only'] : ['slip']; } };
    if (support) { it.support = true; it.fig = uf(A, B, '+', D, 'hide'); it.say = T('Add the wholes, ~ then the ' + ords(D) + '. ~ ' + str(A) + ' + ' + str(B) + ' = ' + W + ' ?/' + D); }
    return pk(it, A, B, '+', D);
  }
  function wholeChoice(A, B, k) { // keep the wholes (right, dropped the wholes, added across)
    var D = lcm(A.d, B.d), N = A.n * D / A.d + B.n * D / B.d; if (N >= D) throw new Error('g5-frac-add: carries');
    var list = [M(A.w + B.w, N, D), P(N, D), M(A.w + B.w, A.n + B.n, A.d + B.d)]; distinct(list);
    var c = cyc(list, k), ans = only(c.choices, val(A) + val(B)); if (ans !== c.ans) throw new Error('g5-frac-add: whole key');
    return { group: 'mixed', dim: 'procedure', claim: 'mixed', kind: 'choose', big: true, choices: c.choices.map(mx), ans: ans, fig: eqFig(mx(A) + ' + ' + mx(B) + ' = ?'),
      say: T(str(A) + ' + ' + str(B) + ' = ?'), detect: function (i) { return i === c.at(1) ? ['whole-part-dropped'] : i === c.at(2) ? ['add-across'] : []; }, peek: uf(A, B, '+', D, false), peekLabel: 'Show me the pieces on a ruler' };
  }
  function regroupDial(A, B, support) { // A − B, same denominator, not enough parts: first A = (w − 1) ?/d
    if (A.d !== B.d || A.n >= B.n) throw new Error('g5-frac-add: no regroup');
    var it = { group: 'mixed', dim: 'procedure', claim: 'regroup', kind: 'dial', ans: A.n + A.d, data: { calc: [A.n, '+', A.d] }, dial: { places: ['t', 'o'] },
      fig: eqFig(mx(A) + ' = ' + mxq(A.w - 1, A.d)), say: T('To work out ' + str(A) + ' − ' + str(B) + ', ~ first regroup: ~ ' + str(A) + ' = ' + (A.w - 1) + ' ?/' + A.d),
      detect: function (v) { if (v === A.n + 10) return ['borrow-ten']; if (v === B.n - A.n) return ['mixed-flip']; return ['slip']; } };
    if (support) { it.support = true; it.fig = uf(A, B, '-', A.d, false, { regrouped: 1 }); it.say = T('One whole is cut into ' + ords(A.d) + '. ~ ' + str(A) + ' = ' + (A.w - 1) + ' ?/' + A.d); }
    return pk(it, A, B, '-', A.d);
  }
  function mixSubDial(A, B) { // A − B with regrouping: the whole is shown, the numerator is asked
    var D = lcm(A.d, B.d), N = inU(A, D) - inU(B, D), R = asMixed(N, D), fa = A.n * D / A.d, fb = B.n * D / B.d;
    if (fa >= fb) throw new Error('g5-frac-add: no regroup');
    return { group: 'mixed', dim: 'procedure', claim: 'regroup', kind: 'dial', ans: R.n, data: { calc: [fa, '+', D, '-', fb] }, dial: { places: ['t', 'o'] },
      fig: eqFig(mx(A) + ' − ' + mx(B) + ' = ' + mxq(R.w, D)), say: T(str(A) + ' − ' + str(B) + ' = ' + R.w + ' ?/' + D),
      detect: function (v) { if (v === fb - fa) return ['mixed-flip']; if (v === fa + 10 - fb) return ['borrow-ten']; return ['slip']; }, peek: uf(A, B, '-', D, false), peekLabel: 'Show me the pieces on a ruler' };
  }
  function mixSubChoice(A, B, k) {
    var D = lcm(A.d, B.d), fa = A.n * D / A.d, fb = B.n * D / B.d, N = inU(A, D) - inU(B, D);
    var list = [asMixed(N, D), M(A.w - B.w, fb - fa, D), M(A.w - 1 - B.w, fa + 10 - fb, D)]; distinct(list);
    var c = cyc(list, k), ans = only(c.choices, val(A) - val(B)); if (ans !== c.ans) throw new Error('g5-frac-add: sub key');
    return { group: 'mixed', dim: 'procedure', claim: 'regroup', kind: 'choose', big: true, choices: c.choices.map(mx), ans: ans, fig: eqFig(mx(A) + ' − ' + mx(B) + ' = ?'),
      say: T(str(A) + ' − ' + str(B) + ' = ?'), detect: function (i) { return i === c.at(1) ? ['mixed-flip'] : i === c.at(2) ? ['borrow-ten'] : []; }, peek: uf(A, B, '-', D, false), peekLabel: 'Show me the pieces on a ruler' };
  }
  function regroupTool(A, B, support) {
    var D = lcm(A.d, B.d);
    var it = { group: 'mixed', dim: 'procedure', claim: 'regroup', kind: 'tool', tool: 'funit', cfg: { a: A, b: B, op: '-', unit: D, units: UNITS, allow: { regroup: true, unit: false }, readout: support ? 'live' : 'hidden' },
      check: function (st) { return !!st && st.ready && st.regrouped >= 1; }, example: { unit: D, regrouped: 1 },
      diag: function () { return T('Tap a whole bar to cut it into ' + ords(D) + '.'); },
      say: T('There are not enough ' + ords(D) + ' to take away ' + str(B) + '. ~ Cut a whole into ' + ords(D) + '.') };
    if (support) { it.support = true; it.say = T('Tap a whole bar, ~ or press Cut a whole. ~ Then you can take away ' + str(B) + '.'); }
    return it;
  }

  /* ---------- micro-lessons ---------- */
  function microAcross() {
    return { group: 'add', dim: 'concept', support: true, micro: true, microFor: ['add-across', 'add-num-multiply-den'], screens: [
      { kind: 'talk', fig: uf(P(1, 3), P(1, 4), '+', 7, 'plain'), say: T('Adding the tops and the bottoms gives 2/7. ~ But 2/7 is less than 1/3 on its own! ~ Thirds and fourths are different sizes, ~ and a ruler in sevenths fits neither.') },
      { kind: 'tool', tool: 'funit', cfg: unitCfg(P(1, 3), P(1, 4), '+', true), check: function (st) { return !!st && st.fits; }, example: { unit: 12 },
        diag: function () { return T('Keep pressing + ~ until every mark is green.'); }, say: T('Find a unit that fits both pieces.'), done: T('Twelfths fit both: ~ 4/12 + 3/12 = 7/12.') }
    ] };
  }
  function microRename() {
    return { group: 'unit', dim: 'concept', support: true, micro: true, microFor: ['rename-denominator-only'], screens: [
      { kind: 'talk', fig: stripFig([{ parts: 2, shaded: 1 }, { parts: 6, shaded: 1 }]), say: T('1/2 and 1/6 are not the same amount. ~ When the unit gets smaller, ~ you need more of them ~ to make the same length.') },
      { kind: 'dial', fig: stripFig([{ parts: 2, shaded: 1 }, { parts: 6, shaded: 0 }]), ans: 3, data: { calc: [1, '×', 6, '÷', 2] }, dial: { places: ['t', 'o'] }, say: T('How many sixths reach the red line? ~ 1/2 = ?/6'), done: T('3 sixths. ~ 1/2 = 3/6. ~ Rename the top too, ~ not just the bottom.') }
    ] };
  }
  function microSub() {
    return { group: 'sub', dim: 'concept', support: true, micro: true, microFor: ['subtract-across'], screens: [
      { kind: 'talk', fig: uf(P(3, 4), P(1, 3), '-', null, 'plain'), say: T('Taking away tops and bottoms gives 2/1, ~ which is 2. ~ But taking away from 3/4 cannot leave more than 3/4!') },
      { kind: 'tool', tool: 'funit', cfg: unitCfg(P(3, 4), P(1, 3), '-', true), check: function (st) { return !!st && st.fits; }, example: { unit: 12 },
        diag: function () { return T('Keep pressing + ~ until every mark is green.'); }, say: T('Find a unit that fits both pieces.'), done: T('In twelfths: ~ 9/12 − 4/12 = 5/12.') }
    ] };
  }
  function microEstimate() {
    return { group: 'estimate', dim: 'concept', support: true, micro: true, microFor: ['no-estimate'], screens: [
      { kind: 'talk', fig: uf(P(1, 3), P(1, 4), '+', null, 'plain', { halves: true }), say: T('1/3 and 1/4 are each less than 1/2. ~ So together they are less than 1/2 + 1/2, ~ which is 1. ~ An answer above 1 cannot be right.') },
      { kind: 'tool', tool: 'fline', cfg: { max: 2, parts: 2, allow: { parts: false }, labels: 'all', readout: 'live' }, check: function (st) { return pt(st) === 1; }, example: { point: { num: 1, den: 2 } },
        diag: function () { return T('Each piece is a bit less than 1/2.'); }, say: T('Put the point on the benchmark nearest to 1/3 + 1/4.'), done: T('About 1/2. ~ The exact answer, 7/12, ~ is just over 1/2.') }
    ] };
  }
  function microRegroup() {
    return { group: 'mixed', dim: 'concept', support: true, micro: true, microFor: ['mixed-flip', 'borrow-ten'], screens: [
      { kind: 'talk', fig: uf(M(3, 1, 4), M(1, 3, 4), '-', 4, false, { regrouped: 1 }), say: T('You cannot take 3/4 from 1/4. ~ Do not swap them! ~ Cut 1 whole into fourths instead. ~ A whole is 4 fourths, ~ not 10: ~ 3 1/4 = 2 5/4.') },
      regroupTool(M(2, 1, 3), M(1, 2, 3), true)
    ] };
  }
  function microWhole() {
    return { group: 'mixed', dim: 'concept', support: true, micro: true, microFor: ['whole-part-dropped'], screens: [
      { kind: 'talk', fig: uf(M(2, 1, 2), M(1, 1, 3), '+', 6, true), say: T('The wholes count too! ~ 2 + 1 = 3 wholes, ~ and 3/6 + 2/6 = 5/6. ~ So the sum is 3 5/6.') },
      { kind: 'dial', fig: eqFig(mx(M(2, 1, 4)) + ' + ' + mx(M(1, 1, 2)) + ' = ' + mxq(3, 4)), ans: 3, data: { calc: [1, '+', 2] }, dial: { places: ['t', 'o'] }, say: T('2 1/4 + 1 1/2 = 3 ?/4'), done: T('2 1/4 + 1 2/4 = 3 3/4.') }
    ] };
  }
  function microTwoWays() {
    return { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: uf(P(1, 4), P(1, 6), '+', 12, true), say: T('Twelfths fit 1/4 and 1/6: ~ 3/12 + 2/12 = 5/12. ~ Twenty-fourths fit too: ~ 6/24 + 4/24 = 10/24. ~ Different names, ~ the same amount.') },
      { kind: 'tool', tool: 'funit', cfg: unitCfg(P(1, 4), P(1, 6), '+', true, 12), check: function (st) { return !!st && st.fits && st.unit !== 12; }, example: { unit: 24 },
        diag: function () { return T('Look for another unit ~ where every mark is green.'); }, say: T('The ruler is in twelfths. ~ Find another unit that also fits.'), done: T('Another common unit! ~ The sum is the same amount.') }
    ] };
  }

  /* ---------- more than one way (the Flexible dimension) ---------- */
  function flexUnits(a, b, D1, D2) { // the same sum with two different common denominators
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      flexScr(missNum(a, b, '+', D1)),
      flexScr(missNum(a, b, '+', D2), T('Now use a different unit: ~ ' + str(a) + ' + ' + str(b) + ' = ?/' + D2))
    ] };
  }
  function flexEstCompute(a, b, op) { // estimate on the line, then work it out
    var D = lcm(a.d, b.d);
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      flexScr(estLine(a, b, op)),
      flexScr(missNum(a, b, op, D), T('Now work it out exactly, ~ and check it against your estimate: ~ ' + str(a) + sym(op) + str(b) + ' = ?/' + D))
    ] };
  }
  function flexToolDial(a, b, op) { // the ruler, then symbols
    var D = lcm(a.d, b.d);
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      flexScr(unitItem(a, b, op, { smallest: true })),
      flexScr(missNum(a, b, op, D), T('Now write it with symbols: ~ ' + str(a) + sym(op) + str(b) + ' = ?/' + D))
    ] };
  }
  function flexSupport() {
    var it = unitItem(P(1, 2), P(1, 4), '+', { support: true }); it.group = 'twoways'; it.dim = 'flexible'; it.claim = 'flexible';
    it.say = T('Fourths fit 1/2 too. ~ Press + until every mark is green.');
    return it;
  }

  /* ---------- transfer: word problems (5.NF.2) and is it reasonable? ---------- */
  function story(a, b, op, ask, say, fig, claim) {
    var D = lcm(a.d, b.d), N = sum(a, b, op, D), R = asMixed(N, D), naive = op === '-' ? a.n - b.n : a.n + b.n;
    var whole = ask === 'mixed', ans = whole ? R.n : N;
    if (whole && R.w < 1) throw new Error('g5-frac-add: not a mixed answer');
    return { group: 'story', claim: claim || 'apply', kind: 'dial', ans: ans, data: { calc: whole ? [N, '-', R.w * D] : [N, '+', 0] }, dial: { places: ['t', 'o'] }, fig: { html: fig }, say: T(say + ' ~~ ' + (whole ? R.w + ' ?/' + D : '?/' + D)),
      detect: function (v) { if (v === naive && naive !== ans) return ['rename-denominator-only']; if (op === '-' && v === (b.n * D / b.d) - (a.n * D / a.d)) return ['mixed-flip']; return ['slip']; }, peek: uf(a, b, op, D, false), peekLabel: 'Show me the pieces on a ruler' };
  }
  function reasonable(a, b, op, shown, name, k, say, fig) {
    var v = op === '-' ? val(a) - val(b) : val(a) + val(b), sv = val(shown), right = Math.abs(sv - v) < 1e-9;
    var no = 'No: ' + (op === '+' && sv < val(a) ? str(shown) + ' is less than ' + str(a) : op === '+' && sv < val(b) ? str(shown) + ' is less than ' + str(b) : op === '-' && sv > val(a) ? str(shown) + ' is more than ' + str(a) : 'it is not close to the estimate');
    var c = cyc([right ? 'Yes: it is close to the estimate' : no, right ? 'No: it is too big' : 'Yes: it looks about right'], k);
    return { group: 'reasonable', claim: 'reasonable', kind: 'choose', choices: c.choices, ans: c.ans, fig: { html: fig }, say: T(say + ' ~ ' + name + ' says the answer is ' + str(shown) + '. ~~ Is that reasonable?'),
      detect: function (i) { return i === c.ans ? [] : right ? ['slip'] : ['no-estimate']; }, peek: uf(a, b, op, null, false, { halves: true }), peekLabel: 'Show me the pieces' };
  }

  G23.module({
    id: 'g5-frac-add', title: 'Adding and subtracting fractions', grade: '5', strand: 'Fractions', icon: '➕', retainGroups: ['add', 'sub', 'mixed'],
    autoFrac: true, // g23/engine.js draws plain fractions (3/4, 2 1/2) stacked in captions, feedback, choices, notes and figures
    claims: {
      'estimate': 'Estimates sums and differences with the benchmarks 0, 1/2 and 1 before working them out',
      'common-unit': 'Finds a common unit (denominator) that fits both fractions, and a smaller one when it exists (1/4 + 1/6 with twelfths)',
      'add-unlike': 'Adds fractions with unlike denominators by renaming them with a common denominator',
      'sub-unlike': 'Subtracts fractions with unlike denominators by renaming them with a common denominator',
      'mixed': 'Adds mixed numbers, keeping the wholes and the fractions',
      'regroup': 'Subtracts mixed numbers, regrouping 1 whole as n/n when there are not enough parts',
      'apply': 'Solves word problems with fractions and mixed numbers (5.NF.2)',
      'reasonable': 'Judges whether an answer is reasonable by comparing it with a benchmark estimate',
      'flexible': 'Shows the same sum more than one way: with the ruler and with symbols, with two different common denominators, or as an estimate and an exact answer'
    },
    misconceptions: {
      'add-across': { label: 'Adds the numerators and adds the denominators (1/2 + 1/3 = 2/5)', foundational: true, warmup: 'g5-across' },
      'add-num-multiply-den': { label: 'Adds the numerators and multiplies the denominators (1/2 + 1/3 = 2/6)', warmup: 'g5-across' },
      'rename-denominator-only': { label: 'Renames the denominators but keeps the numerators (1/2 + 1/3 = 1/6 + 1/6 = 2/6)', foundational: true, warmup: 'g5-unit' },
      'subtract-across': { label: 'Subtracts the numerators and the denominators (3/4 − 1/3 = 2/1)', warmup: 'g5-across' },
      'mixed-flip': { label: 'Takes the smaller fraction from the larger when subtracting mixed numbers (3 1/4 − 1 3/4 = 2 2/4)', warmup: 'g5-regroup' },
      'borrow-ten': { label: 'Regroups a whole as 10 parts, as with tens (3 1/4 → 2 11/4)', warmup: 'g5-regroup' },
      'no-estimate': { label: 'Accepts an answer without checking it against an estimate (more than 1 for 1/3 + 1/4)' },
      'whole-part-dropped': { label: 'Drops the whole numbers when adding mixed numbers (2 1/2 + 1 1/3 = 5/6)' }
    },
    probes: {
      'add-across': { confirm: [0],
        screen: { kind: 'choose', say: T('Quick question. ~ Is 1/2 + 1/2 equal to 2/4?'), choices: ['Yes: add the tops and add the bottoms', 'No: two halves make 1 whole'], ans: 1 } },
      'add-num-multiply-den': { confirm: [0], alt: { 2: 'add-across' },
        screen: { kind: 'choose', big: true, say: T('Quick question. ~ 1/3 + 1/3 = ?'), choices: [fr(2, 9), fr(2, 3), fr(2, 6)], ans: 1 } },
      'rename-denominator-only': { confirm: [0],
        screen: { kind: 'choose', fig: stripFig([{ parts: 2, shaded: 1 }, { parts: 6, shaded: 1 }]), say: T('Quick question. ~ Mona writes 1/2 = 1/6. ~~ Is she right?'), choices: ['Yes: just change the bottom number', 'No: 1/2 = 3/6'], ans: 1 } },
      'subtract-across': { confirm: [0],
        screen: { kind: 'choose', say: T('Quick question. ~ Omar says 3/4 − 1/3 = 2/1, ~ which is 2. ~~ Is he right?'), choices: ['Yes: 3 − 1 = 2 and 4 − 3 = 1', 'No: the answer must be less than 3/4'], ans: 1 } },
      'mixed-flip': { confirm: [0],
        screen: { kind: 'choose', say: T('Quick question. ~ To work out 3 1/4 − 3/4, ~ can you do 3/4 − 1/4 instead?'), choices: ['Yes: take the smaller from the bigger', 'No: cut a whole into fourths first'], ans: 1 } },
      'borrow-ten': { confirm: [0],
        screen: { kind: 'choose', big: true, say: T('Quick question. ~ 1 whole is how many fourths?'), choices: [fr(10, 4), fr(4, 4), fr(1, 4)], ans: 1 } },
      'no-estimate': { confirm: [0],
        screen: { kind: 'choose', say: T('Quick question. ~ 1/3 and 1/4 are both less than 1/2. ~~ Can 1/3 + 1/4 be more than 1?'), choices: ['Yes, it could be', 'No: it is less than 1/2 + 1/2'], ans: 1 } },
      'whole-part-dropped': { confirm: [1, 2],
        screen: { kind: 'choose', say: T('Quick question. ~ In 2 1/2 + 1 1/3, ~ what happens to the 2 and the 1?'), choices: ['Add them too: 3 wholes', 'Leave them out', 'Put them with the tops'], ans: 0 } }
    },
    warmups: {
      'g5-across': { title: 'Is 1/2 + 1/3 = 2/5?', skill: 'g5-frac-add',
        demo: { tool: 'funit', cfg: { a: [1, 2], b: [1, 3], op: '+', unit: 5, readout: 'live' } },
        launch: 'Write 1/2 + 1/3 = 2/5 on the board. Say: "Lina added the tops and added the bottoms. Is her answer reasonable?" Thumbs up or down.',
        steps: ['Take votes before showing anything.', 'Place 1/2 and 2/5 on a number line: 2/5 is less than 1/2, so it cannot be 1/2 plus more.', 'Show the ruler in fifths: red marks, it fits neither piece. Step to sixths: every mark is green, 3/6 + 2/6 = 5/6.'],
        talk: ['Why can we only add pieces of the same size?', 'Which other rulers fit both halves and thirds?'],
        listen: 'Listen for "the pieces have to be the same size" and for students who check against 1/2. Students who add across are treating the numerators and denominators as separate whole numbers.' },
      'g5-unit': { title: 'Rename the top too', skill: 'g5-frac-add',
        demo: { tool: 'funit', cfg: { a: [1, 2], b: [1, 6], op: '+', unit: 2, readout: 'live' } },
        launch: 'Write 1/2 + 1/6 = 1/6 + 1/6 = 2/6. Ask: "Faisal changed 1/2 into sixths. Did he keep the same amount?"',
        steps: ['Show 1/2 with a ruler in halves, then step to sixths: the half now covers 3 sixths.', 'Write 1/2 = 3/6 under the picture, then 3/6 + 1/6 = 4/6.', 'Compare 2/6 and 4/6 on the strip.'],
        talk: ['When the unit gets smaller, what happens to how many we need?', 'How do you rename 2/3 in twelfths?'],
        listen: 'Listen for "smaller pieces, so more of them". Students who change only the denominator have not connected renaming to the same length.' },
      'g5-regroup': { title: 'Not enough fourths', skill: 'g5-frac-add',
        demo: { tool: 'funit', cfg: { a: { w: 3, n: 1, d: 4 }, b: { w: 1, n: 3, d: 4 }, op: '-', unit: 4, allow: { regroup: true, unit: false }, readout: 'live' } },
        launch: 'Write 3 1/4 − 1 3/4 = 2 2/4. Ask: "Sofia took 1/4 from 3/4 because 3/4 is bigger. What do you think?"',
        steps: ['Show 3 wholes and 1 fourth; take away 1 3/4 from the right-hand end.', 'There is only 1 fourth: tap a whole to cut it into 4 fourths: 3 1/4 = 2 5/4.', 'Take away: 2 5/4 − 1 3/4 = 1 2/4. Compare with Sofia\'s 2 2/4.'],
        talk: ['How many fourths are in 1 whole? Why not 10?', 'How is this like breaking a ten, and how is it different?'],
        listen: 'Listen for "a whole is n parts of the denominator". Answers like 2 11/4 show the tens habit from whole-number subtraction.' }
    },
    fb: {
      right: [T('Yes! ~ That\'s it.'), T('Correct.'), T('Well done.')],
      tryAgain: T('Not quite. ~ Have another try.'),
      onePlace: T('Try one step at a time.'),
      reveal: T('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: T('Not this time. ~ Here is the answer. ~ Next, ~ let\'s look at it together.'),
      showMe: T('Here is one way. ~ Take a look.'),
      slip: T('That looks like a small slip. ~ Here is the answer. ~ Let\'s try another one.'),
      reversed: T('Check the numbers.'), packOnes: T('Check the ones.'), packTens: T('Check the tens.'),
      checkH: T('Check the hundreds.'), checkT: T('Check the tens.'), checkO: T('Check the ones.'), zeroTens: T('The tens digit is zero.'), zeroOnes: T('The ones digit is zero.'),
      dialHint: T('Not quite. ~ Rename both fractions with the same unit first.'),
      solveHint: T('Not quite. ~ Picture the ruler under the pieces.'),
      'hint_rename-denominator-only': T('When the unit changes, ~ the top number changes too.'),
      'hint_add-across': T('Only same-sized units can be added. ~ Find a common unit first.'),
      switchAsk: T('Yes! ~ Now show it a different way.'), switchAskTool: T('Yes! ~ Now show it with a tool.'), switchDifferent: T('Try a different way.'), switchLand: T('Use the tool to reach the answer, ~ then check.'), switchDone: T('Two different ways!'),
      howAsk: T('You did it without a tool! ~ How did you work it out?'), howThanks: T('Thank you for telling me how you did it.'),
      sameWay: T('You already found that way.'), anotherWay: T('Another way! ~ Keep going.'),
      noteTry: T('Try another word.'), notesDone: T('Your notes are complete. ~ You wrote them yourself.'),
      probeThanks: T('Thank you. ~ That helps me understand your thinking.'),
      finished: T('Done! ~ Look at everything you showed.'),
      timeUp: T('Time is up for today. ~ Your work is saved. ~ Look at what you showed.'),
      retainIntro: T('Welcome back! ~ Let\'s see what you remember. ~ Just a few questions.')
    },
    parts: [
      /* 1. challenge: half a kilometre and a third of a kilometre is not 2/5 of a kilometre */
      { key: 'challenge', screens: [
        { kind: 'choose', predict: true, fig: { html: shop('<span class="pv-ico">🏫</span>home to the AISR gate<b>' + fr(1, 2) + ' km</b>', '<span class="pv-ico">🌳</span>gate to the park<b>' + fr(1, 3) + ' km</b>') },
          say: T('Noura walks 1/2 km to the AISR gate, ~ then 1/3 km more to the park. ~ Her friend says that is 2/5 km altogether. ~~ What do you think?'), choices: ['2/5 km sounds right', 'It must be more than 1/2 km', 'Not sure'], after: T('Let\'s put the two pieces on one scale and see.') },
        { kind: 'talk', fig: uf(P(1, 2), P(1, 3), '+', null, 'plain', { halves: true }),
          say: T('The first piece alone is 1/2 km, ~ and 2/5 is less than 1/2. ~ So 2/5 cannot be the total. ~ Halves and thirds are different-sized pieces: ~ we cannot just count them.') }
      ] },

      /* 2. explore: change the ruler until it fits both pieces */
      { key: 'explore', screens: [
        { kind: 'tool', tool: 'funit', cfg: unitCfg(P(1, 2), P(1, 3), '+', true), example: { unit: 6 }, goal: function (st) { return !!st && st.fits; },
          say: T('Change the ruler with + and −. ~ Find a unit that fits both pieces exactly: ~ every mark green.'), goalSay: T('Sixths fit both! ~ 1/2 is 3 sixths ~ and 1/3 is 2 sixths. ~ Now they are the same-sized units.') }
      ] },

      /* 3. discover: now we can add; is a smaller unit possible?; always, sometimes or never */
      { key: 'discover', screens: [
        { kind: 'choose', ev: 'visual', claim: 'add-unlike', big: true, fig: uf(P(1, 2), P(1, 3), '+', 6, 'hide'), say: T('In sixths, ~ 1/2 + 1/3 = 3/6 + 2/6. ~~ So what is the total?'),
          choices: [fr(5, 6), fr(5, 12), fr(2, 5)], ans: only([P(5, 6), P(5, 12), P(2, 5)], 5 / 6), hint: T('3 sixths and 2 sixths. ~ How many sixths?'), right: T('5/6 km. ~ More than 1/2, ~ less than 1: ~ just as we expected.'),
          note: 'We can only add pieces of the [same size|same colour|same number].' },
        { kind: 'tool', tool: 'funit', claim: 'common-unit', cfg: unitCfg(P(1, 4), P(1, 6), '+', true, 24), check: function (st) { return !!st && st.smallest; }, example: { unit: 12 },
          diag: function (st) { return st && st.fits ? T('That fits. ~ Is there a bigger unit that fits too?') : T('Look for red marks.'); },
          say: T('The ruler is in 24ths, ~ and it fits 1/4 and 1/6. ~ Press − to find the biggest unit that still fits.'), done: T('Twelfths! ~ 1/4 = 3/12 and 1/6 = 2/12. ~ 4 × 6 = 24 always works, ~ but 12 is smaller and easier.') },
        { kind: 'choose', ev: 'visual', claim: 'estimate', fig: uf(P(1, 2), P(1, 3), '+', null, 'plain', { halves: true }), say: T('Always, sometimes or never? ~ Adding the tops and adding the bottoms ~ gives the right sum.'),
          choices: ['Always', 'Sometimes', 'Never'], ans: 2, hint: T('Look: ~ 2/5 is even less than 1/2.'), right: T('Never! ~ Adding across always gives an answer ~ between the two pieces, ~ smaller than the sum.'),
          note: 'Adding the tops and adding the bottoms is [never|sometimes|always] right.' }
      ] },

      /* 4. notes: words, the common unit, estimating, regrouping, mixed numbers */
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'talk', ev: null, fig: { html: '<div class="pv-shop"><div><span class="pv-ico">📏</span><b>common denominator</b><small>مقام مشترك · a unit that fits both</small></div><div><b>' + mx(M(2, 1, 3)) + '</b><small>عدد كسري · mixed number</small></div><div><span class="pv-ico">🎯</span><b>estimate</b><small>تقدير · about how much</small></div></div>' },
          say: T('A common denominator is a unit that fits both fractions. ~ 2 1/3 is a mixed number: ~ 2 wholes and 1/3.'), note: 'Pieces must be the [same size|same colour|same shape] before we add them.' },
        { kind: 'tool', claim: 'common-unit', tool: 'funit', cfg: unitCfg(P(2, 3), P(1, 4), '+', true), check: function (st) { return !!st && st.fits; }, example: { unit: 12 },
          diag: function () { return T('Keep going ~ until every mark is green.'); }, say: T('Find a common unit for 2/3 and 1/4.'), done: T('Twelfths: ~ 8/12 + 3/12 = 11/12.'),
          note: 'A common denominator is a unit that fits [both fractions|one fraction|the whole].' },
        { kind: 'tool', claim: 'estimate', tool: 'fline', fig: eqFig(fr(1, 2) + ' + ' + fr(3, 8)), cfg: { max: 2, parts: 2, allow: { parts: false }, labels: 'all', readout: 'live' }, check: function (st) { return pt(st) === 2; }, example: { point: { num: 2, den: 2 } },
          diag: function () { return T('1/2, ~ plus a bit less than 1/2.'); }, say: T('Estimate before adding. ~ Put the point on the benchmark nearest to 1/2 + 3/8.'), done: T('About 1. ~ The exact answer, 7/8, ~ is a little less than 1.'),
          note: 'Estimate first with the benchmarks 0, [1/2|1/3|1/10] and 1.' },
        { kind: 'tool', claim: 'regroup', tool: 'funit', cfg: { a: M(2, 1, 4), b: P(3, 4), op: '-', unit: 4, units: UNITS, allow: { regroup: true, unit: false }, readout: 'live' },
          check: function (st) { return !!st && st.regrouped >= 1; }, example: { unit: 4, regrouped: 1 }, diag: function () { return T('Tap a whole bar.'); },
          say: T('2 1/4 − 3/4. ~ There is only 1 fourth. ~ Tap a whole to cut it into fourths.'), done: T('2 1/4 = 1 5/4. ~ Now take away: ~ 1 5/4 − 3/4 = 1 2/4.'),
          note: 'When there are not enough parts, cut [1 whole|the answer|the denominator] into parts.' },
        { kind: 'choose', claim: 'mixed', big: true, fig: uf(M(2, 1, 2), M(1, 1, 3), '+', 6, 'hide'), say: T('2 1/2 + 1 1/3. ~ The ruler is in sixths. ~~ What is the sum?'),
          choices: [mx(M(3, 5, 6)), mx(P(5, 6)), mx(M(3, 2, 5))], ans: only([M(3, 5, 6), P(5, 6), M(3, 2, 5)], 3.5 + 1 / 3), hint: T('Add the wholes ~ and add the sixths.'), right: T('3 5/6: ~ 3 wholes and 5 sixths.'),
          note: 'With mixed numbers, add the [wholes and the fractions|fractions only|wholes only].' },
        { kind: 'mynotes', ev: null, say: T('Now write your notes. ~ Tap the missing word in each one.') }
      ] },

      /* 5. guided: decide what to do, then do it; a mistake to explain; mixed numbers */
      { key: 'guided', groups: ['unit', 'add', 'mistake', 'mixed'], bank: [
        { group: 'unit', dim: 'procedure', claim: 'common-unit', screens: [
          { kind: 'choose', ev: 'guided', fig: eqFig(fr(2, 3) + ' + ' + fr(1, 4)), say: T('2/3 + 1/4. ~~ Which unit fits both thirds and fourths?'), choices: ['Twelfths', 'Sevenths', 'Fourths'], ans: 0,
            hint: T('Thirds need a multiple of 3, ~ fourths a multiple of 4.'), right: T('Yes! ~ 12 is a multiple of 3 and of 4.') },
          { kind: 'tool', ev: 'guided', tool: 'funit', cfg: unitCfg(P(2, 3), P(1, 4), '+', true), check: function (st) { return !!st && st.unit === 12; }, example: { unit: 12 },
            diag: function () { return T('Set the ruler to twelfths.'); }, say: T('Set the ruler to twelfths.') },
          { kind: 'dial', ev: 'guided', fig: eqFig(fr(2, 3) + ' + ' + fr(1, 4) + ' = ' + fr('?', 12)), ans: 11, data: { calc: [2, '×', 4, '+', 3] }, dial: { places: ['t', 'o'] }, say: T('2/3 + 1/4 = ?/12'), done: T('8/12 + 3/12 = 11/12.') }
        ] },
        { group: 'unit', dim: 'procedure', claim: 'common-unit', screens: [
          { kind: 'choose', ev: 'guided', fig: eqFig(fr(5, 6) + ' − ' + fr(3, 8)), say: T('5/6 − 3/8. ~ 6 × 8 = 48 works. ~~ Is there a smaller common denominator?'), choices: ['Yes: 24', 'No: it must be 48', 'Yes: 14'], ans: 0,
            hint: T('Count in 8s: ~ 8, 16, 24. ~ Is 24 a multiple of 6?'), right: T('Yes! ~ 24 is a multiple of 6 and of 8.') },
          { kind: 'dial', ev: 'guided', fig: uf(P(5, 6), P(3, 8), '-', 24, 'hide'), ans: 11, data: { calc: [5, '×', 4, '-', 9] }, dial: { places: ['t', 'o'] }, say: T('In 24ths: ~ 5/6 − 3/8 = ?/24'), done: T('20/24 − 9/24 = 11/24.') }
        ] },
        { group: 'add', dim: 'procedure', claim: 'add-unlike', screens: [
          { kind: 'choose', ev: 'guided', fig: eqFig(fr(1, 2) + ' + ' + fr(3, 8)), say: T('1/2 + 3/8. ~~ What should we do first?'), choices: ['Rename 1/2 as 4/8', 'Add 1 + 3 and 2 + 8', 'Rename 3/8 as 3/2'], ans: 0,
            hint: T('Eighths fit halves.'), right: T('Yes! ~ Only one fraction needs a new name.') },
          { kind: 'dial', ev: 'guided', fig: uf(P(1, 2), P(3, 8), '+', 8, 'hide'), ans: 7, data: { calc: [4, '+', 3] }, dial: { places: ['t', 'o'] }, say: T('1/2 + 3/8 = ?/8'), done: T('4/8 + 3/8 = 7/8.') }
        ] },
        { group: 'add', dim: 'procedure', claim: 'sub-unlike', screens: [
          { kind: 'tool', ev: 'guided', tool: 'funit', cfg: unitCfg(P(3, 4), P(2, 5), '-', true), check: function (st) { return !!st && st.fits; }, example: { unit: 20 },
            diag: function () { return T('Keep pressing + ~ until every mark is green.'); }, say: T('3/4 − 2/5. ~ Find a unit that fits both.') },
          { kind: 'dial', ev: 'guided', fig: eqFig(fr(3, 4) + ' − ' + fr(2, 5) + ' = ' + fr('?', 20)), ans: 7, data: { calc: [3, '×', 5, '-', 8] }, dial: { places: ['t', 'o'] }, say: T('3/4 − 2/5 = ?/20'), done: T('15/20 − 8/20 = 7/20.') }
        ] },
        { group: 'mistake', dim: 'concept', claim: 'reasonable', screens: [
          { kind: 'choose', ev: 'guided', fig: uf(P(1, 3), P(1, 4), '+', null, 'plain', { halves: true }), say: T('Omar says 1/3 + 1/4 = 2/7. ~~ Is that reasonable?'), choices: ['Yes', 'No: 2/7 is less than 1/3'], ans: 1,
            hint: T('Compare 2/7 with the first piece, 1/3.'), right: T('Right! ~ The sum must be more than either piece.') },
          { kind: 'choose', ev: 'guided', big: true, fig: uf(P(1, 3), P(1, 4), '+', 12, 'hide'), say: T('What is the right sum?'), choices: [fr(7, 12), fr(2, 7), fr(2, 12)], ans: only([P(7, 12), P(2, 7), P(2, 12)], 7 / 12),
            hint: T('Rename both in twelfths.'), right: T('Yes! ~ 4/12 + 3/12 = 7/12.') }
        ] },
        { group: 'mistake', dim: 'concept', claim: 'regroup', screens: [
          { kind: 'choose', ev: 'guided', fig: uf(M(3, 1, 4), M(1, 3, 4), '-', 4, 'plain'), say: T('Sofia says 3 1/4 − 1 3/4 = 2 2/4. ~ She took 1/4 from 3/4. ~~ Is she right?'), choices: ['Yes', 'No: she swapped the fractions'], ans: 1,
            hint: T('Which fraction is being taken away?'), right: T('Right! ~ We take 3/4 away, ~ and there is only 1/4.') },
          { kind: 'choose', ev: 'guided', big: true, fig: uf(M(3, 1, 4), M(1, 3, 4), '-', 4, false, { regrouped: 1 }), say: T('3 1/4 = 2 5/4. ~~ So 3 1/4 − 1 3/4 = ?'), choices: [mx(M(1, 2, 4)), mx(M(2, 2, 4)), mx(M(1, 8, 4))], ans: only([M(1, 2, 4), M(2, 2, 4), M(1, 8, 4)], 1.5),
            hint: T('2 5/4 − 1 3/4.'), right: T('Yes! ~ 1 2/4, ~ which is also 1 1/2.') }
        ] },
        { group: 'mixed', dim: 'procedure', claim: 'mixed', screens: [
          { kind: 'dial', ev: 'guided', fig: uf(M(1, 2, 3), M(1, 1, 2), '+', 6, 'hide'), ans: 7, data: { calc: [4, '+', 3] }, dial: { places: ['t', 'o'] }, say: T('1 2/3 + 1 1/2. ~ The fractions: ~ 4/6 + 3/6 = ?/6'), done: T('7/6: ~ more than a whole!') },
          { kind: 'choose', ev: 'guided', big: true, say: T('So 1 2/3 + 1 1/2 = 2 7/6. ~~ How else can we write it?'), choices: [mx(M(3, 1, 6)), mx(M(2, 1, 6)), mx(M(3, 7, 6))], ans: only([M(3, 1, 6), M(2, 1, 6), M(3, 7, 6)], 1 + 2 / 3 + 1.5),
            hint: T('7/6 is 1 whole and 1/6.'), right: T('Yes! ~ 2 7/6 = 3 1/6.') }
        ] },
        { group: 'mixed', dim: 'procedure', claim: 'regroup', screens: [
          regroupTool(M(4, 1, 3), M(1, 2, 3), true),
          { kind: 'dial', ev: 'guided', fig: eqFig(mx(M(3, 4, 3)) + ' − ' + mx(M(1, 2, 3)) + ' = ' + mxq(2, 3)), ans: 2, data: { calc: [4, '-', 2] }, dial: { places: ['t', 'o'] }, say: T('4 1/3 = 3 4/3. ~ So 3 4/3 − 1 2/3 = 2 ?/3'), done: T('2 2/3.') }
        ] }
      ] },

      /* 6. on my own: six kinds; a miss brings a follow-up, a lesson and a fresh try */
      { key: 'own', ev: 'independent', adaptive: true, groups: ['estimate', 'unit', 'add', 'sub', 'mixed', 'twoways'], bank: [
        estItem(P(1, 2), P(3, 8), '+'), estItem(P(1, 5), P(1, 4), '+'), estItem(P(2, 3), P(3, 4), '+'), estLine(P(3, 4), P(2, 3), '+'), estLine(P(7, 8), P(1, 3), '-'), estItem(P(1, 3), P(1, 8), '+', true), microEstimate(),
        unitItem(P(2, 3), P(3, 4), '+'), unitItem(P(1, 6), P(3, 4), '+', { smallest: true }), unitChoice(P(3, 4), P(1, 6), 1), unitItem(P(5, 6), P(2, 9), '-', { smallest: true }), unitItem(P(1, 2), P(2, 5), '+', { support: true }), microRename(),
        missNum(P(1, 2), P(1, 3), '+', 6), missNum(P(1, 4), P(1, 6), '+', 12), missDen(P(2, 5), P(1, 3), '+'), sumChoice(P(3, 4), P(1, 8), '+', 2), sumChoice(P(1, 3), P(2, 5), '+', 1), missNum(P(1, 2), P(1, 5), '+', 10, true), microAcross(),
        missNum(P(3, 4), P(1, 3), '-', 12), missNum(P(5, 6), P(1, 4), '-', 12), missDen(P(4, 5), P(1, 2), '-'), sumChoice(P(5, 6), P(1, 4), '-', 0), missNum(P(2, 3), P(1, 6), '-', 6, true), microSub(),
        mixAddMiss(M(2, 1, 3), M(1, 1, 2)), wholeChoice(M(2, 1, 2), M(1, 1, 3), 2), regroupDial(M(3, 1, 4), M(1, 3, 4)), mixSubDial(M(4, 1, 3), M(1, 2, 3)), mixSubChoice(M(5, 1, 6), M(2, 5, 6), 1), mixSubDial(M(3, 1, 2), M(1, 3, 4)), mixAddMiss(M(1, 1, 4), M(2, 1, 2), true), microRegroup(), microWhole(),
        flexUnits(P(1, 4), P(1, 6), 12, 24), flexEstCompute(P(1, 2), P(2, 5), '+'), flexToolDial(P(5, 6), P(1, 4), '-'), flexUnits(P(1, 2), P(1, 3), 6, 12),
        flexSupport(), microTwoWays()
      ] },

      /* 7. transfer: word problems in new settings, and is the answer reasonable? */
      { key: 'transfer', ev: 'transfer', groups: ['story', 'reasonable'], bank: [
        story(P(3, 4), P(2, 3), '+', 'mixed', 'A recipe in Cairo uses 3/4 cup of milk ~ and 2/3 cup of water. ~ How much liquid is that altogether?', shop('<span class="pv-ico">🥛</span>milk<b>' + fr(3, 4) + ' cup</b>', '<span class="pv-ico">💧</span>water<b>' + fr(2, 3) + ' cup</b>')),
        story(M(2, 1, 2), M(1, 3, 4), '-', 'frac', 'Ji-woo buys 2 1/2 m of ribbon in Seoul. ~ She uses 1 3/4 m for a gift. ~ How much ribbon is left?', shop('<span class="pv-ico">🎀</span>bought<b>' + mx(M(2, 1, 2)) + ' m</b>', '<span class="pv-ico">🎁</span>used<b>' + mx(M(1, 3, 4)) + ' m</b>')),
        story(P(5, 6), P(3, 8), '-', 'frac', 'A Toronto cycle path is 5/6 km long. ~ Liam has ridden 3/8 km. ~ How far does he still have to ride?', shop('<span class="pv-ico">🚲</span>path<b>' + fr(5, 6) + ' km</b>', '<span class="pv-ico">✅</span>ridden<b>' + fr(3, 8) + ' km</b>')),
        story(M(1, 1, 2), M(2, 2, 5), '+', 'mixed', 'A family buys 1 1/2 kg of Sukkari dates from Al-Qassim ~ and 2 2/5 kg of Ajwa dates. ~ How many kilograms of dates is that?', shop('<span class="pv-ico">🌴</span>Sukkari<b>' + mx(M(1, 1, 2)) + ' kg</b>', '<span class="pv-ico">🌴</span>Ajwa<b>' + mx(M(2, 2, 5)) + ' kg</b>')),
        reasonable(P(2, 3), P(1, 4), '+', P(3, 7), 'Faisal', 0, 'On a hike in Wadi Hanifa ~ the class walks 2/3 km, ~ rests, ~ then walks 1/4 km.', shop('<span class="pv-ico">🥾</span>first part<b>' + fr(2, 3) + ' km</b>', '<span class="pv-ico">🥾</span>second part<b>' + fr(1, 4) + ' km</b>')),
        reasonable(P(1, 2), P(3, 5), '+', P(11, 10), 'Amara', 1, 'Amara mixes 1/2 L of laban ~ with 3/5 L of water.', shop('<span class="pv-ico">🥛</span>laban<b>' + fr(1, 2) + ' L</b>', '<span class="pv-ico">💧</span>water<b>' + fr(3, 5) + ' L</b>')),
        reasonable(P(7, 8), P(1, 3), '-', P(6, 5), 'Daniel', 1, 'A Sports Day ribbon is 7/8 m long. ~ Daniel cuts off 1/3 m.', shop('<span class="pv-ico">🎀</span>ribbon<b>' + fr(7, 8) + ' m</b>', '<span class="pv-ico">✂️</span>cut off<b>' + fr(1, 3) + ' m</b>'))
      ] }
    ]
  });
})();
