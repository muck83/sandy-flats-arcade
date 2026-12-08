/* Module: Rational expressions (g10-rat-expr, Grade 10 Integrated Math, A-APR.7 with a little A-APR.6). Module B of the
   Grade 10 rational-functions sequence (after g10-rat-graphs, before g10-rat-eq).
   Follows curriculum/k10/MANIPULATIVES-RESEARCH.md (Grade 10 Integrated Math, Module B): a rational expression follows
   exactly the rules of numerical fractions, so every new rule is shown beside its numerical twin (12/18 = (6·2)/(6·3);
   2/7 + 3/7), and the component (g23/ratexpr.js) keeps a "check with x = 2" row beside the algebra on every screen.
   Representations in order: the number-first parallel; the factored strip as chips (each bracket, x or number is one
   chip) where only a whole factor shared by the top and the bottom divides out, and pairing two factors that merely
   share a term is refused with a number check ((2 + 3)/(2 + 5) = 5/7, not 3/5); the substitution check (the original
   and the simplified forms agree except at an excluded value, the link back to holes in g10-rat-graphs); dividing as
   multiplying by the reciprocal (the tool will not cancel across ÷ until the second fraction is flipped, and the
   divisor's top joins the excluded values); then the common-denominator builder, where the LCD is assembled from the
   factored denominators as a union, not a product, and the second numerator is bracketed when subtracting. Excluded
   values are stated before simplifying and stay in a box on screen until the end.
   Not used, as the research advises: "cross out what is the same" as a rule, the LCD as "multiply the denominators",
   and area-model tiles (Grade 10 students factor quadratics fluently; the research says to fade to the factored strip).
   Misconception tags are the research's nine (cancel-terms, cancel-partial, cancel-to-zero, excluded-dropped,
   opposite-not-seen, add-across, subtract-sign, divide-no-reciprocal, lcd-product-only) plus excluded-numerator (takes
   the zeros of the numerator as excluded values) and calc-error (no clear pattern yet). Complex fractions are brief and
   sit in the "two ways" group (multiply by the LCD, or rewrite as a division). Correct and incorrect worked examples are
   compared side by side (Booth et al., 2013); two correct methods for addition are compared for efficiency (IES Rec. 3).
   Contexts: a Riyadh bus trip cost shared between students, a runner on the AISR track, two pumps filling a tank, a
   garden plot. Every dial answer is re-derived from data.calc by g23/tools/validate.js, and every tool task is replayed
   by the component's own model (G23Tools.ratexpr.state). */
(function () {
  var S = G23.S, M = '−';
  function sp(cap) {
    return cap.replace(/≠/g, ' is not ').replace(/²/g, ' squared').replace(/(\d)x/g, '$1 x').replace(/\//g, ' over ').replace(/−/g, ' minus ').replace(/\+/g, ' plus ')
      .replace(/=/g, ' equals ').replace(/÷/g, ' divided by ').replace(/×/g, ' times ').replace(/·/g, ' times ').replace(/ {2,}/g, ' ').replace(/ ([.,?!:])/g, '$1').trim();
  }
  function T(cap) { var s = sp(cap); return s === cap ? S(cap) : S(cap, s); }
  // a stacked fraction (the markup g23/ratexpr.js and ratexpr.css use)
  function fr(n, d, cls) { return '<span class="rx-f' + (cls ? ' ' + cls : '') + '"><span class="rx-n">' + n + '</span><span class="rx-d">' + d + '</span></span>'; }
  // choices with their misconception tags, rotated by k: list [[html, tag]] with the right one first (tag null)
  function ch(list, k) {
    var n = list.length, out = []; for (var i = 0; i < n; i++) out.push(list[(i - k + n * 3) % n]);
    return { choices: out.map(function (x) { return x[0]; }), ans: k % n, detect: function (j) { var t = out[j] && out[j][1]; return t ? [t] : []; } };
  }
  function big(html, cap) { return { html: '<div class="rx-big1">' + html + (cap ? '<span class="rx-cap">' + cap + '</span>' : '') + '</div>' }; }
  function pic(cfg) { var c = { twin: false }; for (var k in cfg) c[k] = cfg[k]; return { tool: 'ratexpr', cfg: c }; }
  function compare(a, b) {
    function col(c) { return '<div class="rx-cmpcol' + (c.bad != null ? ' rx-cmpbad' : '') + '"><b>' + c.name + '</b><ol>' + c.lines.map(function (l, i) { return '<li' + (c.bad === i ? ' class="rx-cmpx"' : '') + '>' + l + '</li>'; }).join('') + '</ol></div>'; }
    return { html: '<div class="rx-cmp">' + col(a) + col(b) + '</div>' };
  }
  function table(rows) { return '<table class="rx-tab" style="border-collapse:collapse;margin:6px auto;font-size:17px">' + rows.map(function (r, i) { return '<tr>' + r.map(function (c) { return '<' + (i ? 'td' : 'th') + ' style="border:1px solid #D5DDD8;padding:4px 10px;text-align:center">' + c + '</' + (i ? 'td' : 'th') + '>'; }).join('') + '</tr>'; }).join('') + '</table>'; }
  var SDIAL = { places: ['t', 'o'], signed: true };

  /* ---------- items ---------- */
  function choose(group, claim, say, fig, list, k, extra) {
    var c = ch(list, k), it = { group: group, dim: 'concept', claim: claim, kind: 'choose', fig: fig, say: T(say), choices: c.choices, ans: c.ans, detect: c.detect };
    for (var key in extra || {}) it[key] = extra[key];
    return it;
  }
  // a dial: ans re-derived from calc by the validator; det(v) names the misconception a wrong value points to
  function dial(group, claim, say, fig, ans, calc, det, extra) {
    var it = { group: group, dim: 'procedure', claim: claim, kind: 'dial', ans: ans, data: { calc: calc }, dial: SDIAL, fig: fig, say: T(say),
      detect: function (v) { if (v === ans) return []; var t = det && det(v); return t ? [t] : Math.abs(v - ans) === 1 ? ['slip'] : ['calc-error']; } };
    it.diag = function (v) { var t = it.detect(v)[0]; return HINT[t] || null; };
    for (var key in extra || {}) it[key] = extra[key];
    return it;
  }
  // a task with the component: simplify (cancel mode) or reach a common denominator (lcd mode)
  function task(group, claim, cfg, moves, say, done, extra) {
    var lcd = cfg.mode === 'lcd';
    var it = { group: group, dim: 'procedure', claim: claim, kind: 'tool', tool: 'ratexpr', cfg: cfg, example: { moves: moves }, say: T(say),
      check: function (st) { return lcd ? !!st.same : !!st.simplified; },
      diag: function (st) { return lcd ? T('Not yet: multiply each fraction by the factors its denominator is missing, until both denominators match.') : st && st.op === '÷' ? T('This is still a division. Flip the second fraction first.') : T('Not yet simplest: a factor on the top still matches one on the bottom.'); },
      done: T(done) };
    for (var key in extra || {}) it[key] = extra[key];
    return it;
  }
  function support(it) { it.support = true; return it; }
  var HINT = {
    'cancel-terms': T('Only factors divide out. Check with a number: put x = 2 into both versions.'),
    'cancel-partial': T('Dividing by 2 means dividing every term on top by 2, or taking 2 out as a factor first.'),
    'cancel-to-zero': T('A factor divided by itself is 1, not 0.'),
    'excluded-dropped': T('Find excluded values from the original denominators, before anything cancels.'),
    'excluded-numerator': T('Only the denominator cannot be 0. The numerator can.'),
    'opposite-not-seen': T('(a − b) and (b − a) are opposites: they divide to −1.'),
    'add-across': T('Add numerators only when the denominators are the same: same-sized pieces.'),
    'subtract-sign': T('Subtract every term of the second numerator: put it in brackets first.'),
    'divide-no-reciprocal': T('To divide, multiply by the reciprocal of the second fraction.'),
    'lcd-product-only': T('Use each factor as often as it appears in one denominator, not the full product.'),
    'calc-error': T('Not quite. Factor first, and check one value of x in both forms.')
  };

  /* ---------- micro-lessons ---------- */
  function microTerms() {
    return { group: 'simplify', dim: 'concept', support: true, micro: true, microFor: ['cancel-terms', 'cancel-partial', 'calc-error'], screens: [
      { kind: 'talk', fig: big(fr('12', '18') + ' = ' + fr('6 · 2', '6 · 3') + ' = ' + fr('2', '3') + '&nbsp;&nbsp;but&nbsp;&nbsp;' + fr('2 + 3', '2 + 5') + ' = ' + fr('5', '7') + ' ≠ ' + fr('3', '5'), 'Factors are multiplied. Terms are added.'),
        say: T('{{frac:12|18}} is 6 times 2 over 6 times 3: the 6 is a factor of both, so it divides out to give {{frac:2|3}}. In {{frac:2 + 3|2 + 5}}, the 2 is only a term. It is {{frac:5|7}}, not {{frac:3|5}}. Only factors divide out.') },
      task('simplify', 'factor', { num: ['x + 4', 'x + 1'], den: ['x + 4', 'x + 6'] }, ['c:0n0:0d0'], 'Try it. Pair (x + 1) with (x + 6) first and read the number check, then divide out the factor that really is shared.', 'Only (x + 4) divides out. {{frac:x + 1|x + 6}} is simplest.'),
      choose('simplify', 'factor', 'Which is {{frac:3x + 9|3}} in simplest form?', big(fr('3x + 9', '3')), [['x + 3', null], ['x + 9', 'cancel-partial'], ['3x + 3', 'cancel-partial']], 1, { right: T('Yes. 3x + 9 = 3(x + 3), and the 3s divide out.') })
    ] };
  }
  function microOne() {
    return { group: 'simplify', dim: 'concept', support: true, micro: true, microFor: ['cancel-to-zero', 'opposite-not-seen'], screens: [
      { kind: 'talk', fig: big(fr('7', '7') + ' = 1&nbsp;&nbsp;&nbsp;' + fr('x − 2', 'x − 2') + ' = 1&nbsp;&nbsp;&nbsp;' + fr('2 − x', 'x − 2') + ' = −1', 'At x = 5: {{frac:3|3}} = 1 and {{frac:−3|3}} = −1'),
        say: T('Any nonzero amount divided by itself is 1, not 0. And 2 − x is the opposite of x − 2: at x = 5 they are −3 and 3. So {{frac:2 − x|x − 2}} = −1.') },
      task('simplify', 'simplify', { num: ['3 - x', 'x + 2'], den: ['x - 3'] }, ['c:0n0:0d0'], 'Divide out the opposite pair and watch what appears on top.', 'A −1 appears: the result is −(x + 2), with x ≠ 3.'),
      choose('simplify', 'simplify', 'What is {{frac:4 − x|x − 4}}, for x ≠ 4?', big(fr('4 − x', 'x − 4')), [['−1', null], ['1', 'opposite-not-seen'], ['0', 'cancel-to-zero']], 2, { right: T('Yes. They are opposites, so they divide to −1.') })
    ] };
  }
  function microExcl() {
    return { group: 'excluded', dim: 'concept', support: true, micro: true, microFor: ['excluded-dropped', 'excluded-numerator', 'calc-error'], screens: [
      { kind: 'talk', fig: big(fr('(x + 2)(x + 3)', '(x + 2)(x − 1)') + ' = ' + fr('x + 3', 'x − 1') + table([['x', '−3', '−2', '0', '2'], ['start', '0', 'undefined', '−3', '5'], ['simplified', '0', '{{frac:1|3}}', '−3', '5']])),
        say: T('Excluded values make the ORIGINAL denominator 0, so find them first: x ≠ −2 and x ≠ 1. The two forms agree everywhere except x = −2, where the start is undefined. That is why −2 stays excluded after (x + 2) divides out. The numerator may be 0: that just makes the value 0.') },
      task('excluded', 'excluded', { num: ['x - 3'], den: ['x - 3', 'x + 3'], expand: 'd' }, ['f:0d', 'c:0n0:0d0'], 'Factor the bottom and simplify. Keep an eye on the excluded values box.', 'Simplest form {{frac:1|x + 3}}, and both x ≠ 3 and x ≠ −3 still apply.'),
      dial('excluded', 'excluded', '{{frac:x + 5|x² − 4}}. One excluded value is 2. What is the other?', big(fr('x + 5', 'x² − 4')), -2, [0, '-', 2], function (v) { return v === -5 ? 'excluded-numerator' : v === 4 ? 'calc-error' : null; }, { done: T('−2: x² − 4 = (x − 2)(x + 2).') })
    ] };
  }
  function microDivide() {
    return { group: 'muldiv', dim: 'concept', support: true, micro: true, microFor: ['divide-no-reciprocal', 'calc-error'], screens: [
      { kind: 'talk', fig: big(fr('2', '3') + ' ÷ ' + fr('4', '5') + ' = ' + fr('2', '3') + ' × ' + fr('5', '4') + ' = ' + fr('10', '12'), 'How many {{frac:4|5}}s fit in {{frac:2|3}}? Multiply by the reciprocal.'),
        say: T('With numbers, {{frac:2|3}} divided by {{frac:4|5}} is {{frac:2|3}} times {{frac:5|4}}. The same with expressions: flip the SECOND fraction, then multiply. Its top becomes a bottom, so it cannot be 0 either.') },
      task('muldiv', 'muldiv', { fracs: [{ num: ['x + 3'], den: ['x - 2'] }, { num: ['x + 3'], den: ['x + 4'] }], op: '÷' }, ['flip', 'c:0n0:1d0'], 'Divide {{frac:x + 3|x − 2}} by {{frac:x + 3|x + 4}}: flip the second fraction and multiply, then divide out the shared factor.', '{{frac:x + 4|x − 2}}. x ≠ 2, −4 and −3: the −3 comes from the divisor’s top.'),
      choose('muldiv', 'muldiv', 'Which line correctly starts {{frac:x + 3|x}} ÷ {{frac:x + 3|x − 1}}?', big(fr('x + 3', 'x') + ' ÷ ' + fr('x + 3', 'x − 1')), [[fr('x + 3', 'x') + ' × ' + fr('x − 1', 'x + 3'), null], [fr('x + 3', 'x') + ' × ' + fr('x + 3', 'x − 1'), 'divide-no-reciprocal'], [fr('x', 'x + 3') + ' × ' + fr('x + 3', 'x − 1'), 'divide-no-reciprocal']], 1, { right: T('Yes. Keep the first, flip the second, then multiply.') })
    ] };
  }
  function microSame() {
    return { group: 'addsub', dim: 'concept', support: true, micro: true, microFor: ['add-across', 'subtract-sign', 'calc-error'], screens: [
      { kind: 'talk', fig: big(fr('2', '7') + ' + ' + fr('3', '7') + ' = ' + fr('5', '7') + '&nbsp;&nbsp;so&nbsp;&nbsp;' + fr('2', 'x') + ' + ' + fr('3', 'x') + ' = ' + fr('5', 'x'), '2 sevenths + 3 sevenths = 5 sevenths, not 5 fourteenths'),
        say: T('2 sevenths plus 3 sevenths is 5 sevenths: the pieces stay the same size, so the denominator stays. The same for {{frac:2|x}} + {{frac:3|x}} = {{frac:5|x}}. When you subtract, the whole second numerator is taken away, so put it in brackets.') },
      { kind: 'talk', fig: compare({ name: 'Omar', bad: 1, lines: [fr('3x', 'x + 1') + ' − ' + fr('x − 2', 'x + 1'), fr('3x − x − 2', 'x + 1'), fr('2x − 2', 'x + 1')] }, { name: 'Lina', lines: [fr('3x', 'x + 1') + ' − ' + fr('x − 2', 'x + 1'), fr('3x − (x − 2)', 'x + 1'), fr('2x + 2', 'x + 1')] }),
        say: T('Omar subtracted only the x. Lina put x − 2 in brackets, so she subtracted the − 2 as well: minus minus 2 is plus 2. Check x = 1: {{frac:3|2}} − ({{frac:−1|2}}) = 2, and Lina’s {{frac:4|2}} = 2. Omar’s {{frac:0|2}} is not 2.') },
      dial('addsub', 'addsub', '{{frac:5x|x + 3}} − {{frac:2x − 4|x + 3}} = {{frac:3x + □|x + 3}}. What number goes in the box?', big(fr('5x', 'x + 3') + ' − ' + fr('2x − 4', 'x + 3')), 4, [0, '+', 4], function (v) { return v === -4 ? 'subtract-sign' : null; }, { done: T('+4: 5x − (2x − 4) = 3x + 4.') })
    ] };
  }
  function microLcd() {
    return { group: 'lcd', dim: 'concept', support: true, micro: true, microFor: ['lcd-product-only', 'add-across', 'subtract-sign', 'calc-error'], screens: [
      { kind: 'talk', fig: big(fr('1', '4') + ' + ' + fr('1', '6') + ' = ' + fr('3', '12') + ' + ' + fr('2', '12') + ' = ' + fr('5', '12'), '4 = 2·2 and 6 = 2·3, so the LCD is 2·2·3 = 12, not 24'),
        say: T('For {{frac:1|4}} + {{frac:1|6}}, write each denominator as factors: 2 times 2, and 2 times 3. The LCD needs each factor as often as it appears in ONE denominator: 2 times 2 times 3 is 12. The product 24 works too, but it is bigger than needed.') },
      task('lcd', 'lcd', { mode: 'lcd', fracs: [{ num: ['2'], den: ['x', 'x - 1'] }, { num: ['3'], den: ['x - 1'] }], op: '+' }, ['m1:x'], 'Build the LCD of {{frac:2|x(x − 1)}} + {{frac:3|x − 1}}. Which fraction is missing a factor?', 'The LCD is x(x − 1): only the second fraction needed × x. Result {{frac:3x + 2|x(x − 1)}}.'),
      choose('lcd', 'lcd', 'What is the LCD of {{frac:1|(x + 2)(x − 3)}} and {{frac:4|x + 2}}?', big(fr('1', '(x + 2)(x − 3)') + ' , ' + fr('4', 'x + 2')), [['(x + 2)(x − 3)', null], ['(x + 2)²(x − 3)', 'lcd-product-only'], ['x + 2', 'calc-error']], 2, { right: T('Yes. (x + 2) is needed once, (x − 3) once.') })
    ] };
  }
  function microTwo() {
    return { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: compare({ name: 'Multiply top and bottom by x', lines: [fr('1 + ' + fr('1', 'x', 'rx-sm'), '1 − ' + fr('1', 'x', 'rx-sm')), fr('x + 1', 'x − 1')] }, { name: 'Rewrite as a division', lines: [fr('x + 1', 'x') + ' ÷ ' + fr('x − 1', 'x'), fr('x + 1', 'x') + ' × ' + fr('x', 'x − 1'), fr('x + 1', 'x − 1')] }),
        say: T('A complex fraction has fractions inside it. Two correct ways: multiply its top and bottom by the LCD of the small fractions, here x; or write the top and bottom as single fractions and divide. Both give {{frac:x + 1|x − 1}}, with x ≠ 0 and x ≠ 1.') },
      choose('twoways', 'complex', 'Which is {{frac:{{frac:1|x}}|{{frac:1|x²}}}} simplified, for x ≠ 0?', big(fr(fr('1', 'x', 'rx-sm'), fr('1', 'x²', 'rx-sm'))), [['x', null], [fr('1', 'x'), 'divide-no-reciprocal'], [fr('1', 'x³'), 'divide-no-reciprocal']], 0, { right: T('Yes. Multiply top and bottom by x²: {{frac:x|1}} = x.') })
    ] };
  }

  /* ---------- more than one way (the flexible dimension) ---------- */
  function flexComplex(a, k) {
    // (a/x)/(2a/x²) = x/2; at x = 2k the value is k
    var c = ch([['{{frac:' + a + 'x|' + 2 * a + '}} = {{frac:x|2}}', null], ['{{frac:' + a + '|' + 2 * a + '}} = {{frac:1|2}}', 'cancel-terms'], ['{{frac:' + 2 * a + 'x|' + a + '}} = 2x', 'divide-no-reciprocal']], k % 3);
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      { kind: 'dial', ans: k, data: { calc: [2 * k, '÷', 2] }, dial: SDIAL, fig: big(fr(fr(a, 'x', 'rx-sm'), fr(2 * a, 'x²', 'rx-sm'))), detect: function (v) { return v === k ? [] : v === 4 * k ? ['divide-no-reciprocal'] : ['calc-error']; },
        say: T('Simplify {{frac:{{frac:' + a + '|x}}|{{frac:' + 2 * a + '|x²}}}} your way, then find its value at x = ' + 2 * k + '.') },
      { kind: 'choose', fig: big(fr(fr(a, 'x', 'rx-sm'), fr(2 * a, 'x²', 'rx-sm'))), say: T('Now another way: multiply the top and the bottom by x². What do you get?'), choices: c.choices, ans: c.ans, detect: c.detect }
    ] };
  }
  function flexLcd(k) {
    var opts = ch([['The LCD: the product repeats (x + 1), so the result needs simplifying afterwards', null], ['The product: it is always the LCD', 'lcd-product-only'], ['Neither is correct', 'calc-error']], k);
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', kind: 'choose', fig: compare({ name: 'Product of denominators', lines: [fr('1', 'x(x + 1)') + ' + ' + fr('1', 'x + 1'), fr('(x + 1) + x(x + 1)', 'x(x + 1)²'), fr('x² + 2x + 1', 'x(x + 1)²') + ' = ' + fr('x + 1', 'x(x + 1)')] }, { name: 'LCD', lines: [fr('1', 'x(x + 1)') + ' + ' + fr('1', 'x + 1'), fr('1 + x', 'x(x + 1)'), fr('1', 'x')] }),
      say: T('Both methods add {{frac:1|x(x + 1)}} + {{frac:1|x + 1}}. Which is more efficient, and why?'), choices: opts.choices, ans: opts.ans, detect: opts.detect };
  }

  /* ---------- transfer ---------- */
  function card(rows) { return { html: '<div class="at-card" style="display:grid;gap:6px;max-width:460px;margin:0 auto;background:#fff;border:2px solid var(--line,#E2DED3);border-radius:14px;padding:10px 14px">' + rows.map(function (r) { return '<div style="display:flex;justify-content:space-between;gap:12px;font-size:18px"><b style="color:var(--nav,#254761)">' + r[0] + '</b><span>' + r[1] + '</span></div>'; }).join('') + '</div>' }; }

  G23.module({
    id: 'g10-rat-expr', title: 'Rational expressions', grade: '10', strand: 'Algebra', icon: '➗', retainGroups: ['simplify', 'muldiv', 'lcd'],
    claims: {
      'excluded': 'States the excluded values of a rational expression from its factored denominator, before simplifying, and carries them through',
      'factor': 'Tells factors from terms and shows with a number check why only factors divide out',
      'simplify': 'Simplifies a rational expression by factoring and dividing out common factors, including opposite factors',
      'muldiv': 'Multiplies and divides rational expressions (dividing by multiplying by the reciprocal, with the divisor’s numerator excluded)',
      'addsub': 'Adds and subtracts rational expressions with a common denominator, subtracting every term of the second numerator',
      'lcd': 'Builds the least common denominator from factored denominators and adds or subtracts with unlike denominators',
      'complex': 'Simplifies a simple complex fraction',
      'flexible': 'Uses and compares two methods (LCD or product of denominators; multiply by the LCD or divide) and picks the more efficient',
      'apply': 'Writes and simplifies rational expressions for a situation and interprets the excluded values'
    },
    misconceptions: {
      'cancel-terms': { label: 'Cancels terms instead of factors ((x + 3)/(x + 5) gives 3/5)', foundational: true, warmup: 'g10-factors' },
      'cancel-partial': { label: 'Divides only one term by the number ((2x + 6)/2 gives x + 6)', warmup: 'g10-factors' },
      'cancel-to-zero': { label: 'Says a factor divided by itself is 0 ((x − 2)/(x − 2) gives 0)', warmup: 'g10-factors' },
      'excluded-dropped': { label: 'Gives excluded values from the simplified form only, or none at all', foundational: true, warmup: 'g10-excluded' },
      'excluded-numerator': { label: 'Takes the zeros of the numerator as excluded values', warmup: 'g10-excluded' },
      'opposite-not-seen': { label: 'Misses opposite factors ((2 − x)/(x − 2) left as it is, or given as 1)', warmup: 'g10-factors' },
      'add-across': { label: 'Adds tops and bottoms (1/x + 1/y = 2/(x + y))', foundational: true, warmup: 'g10-lcd' },
      'subtract-sign': { label: 'Subtracts only the first term of the second numerator', warmup: 'g10-lcd' },
      'divide-no-reciprocal': { label: 'Divides without the reciprocal (multiplies by the divisor, or flips the first fraction)', warmup: 'g10-excluded' },
      'lcd-product-only': { label: 'Uses the product of the denominators when they share a factor (works, but inefficient)', warmup: 'g10-lcd' },
      'calc-error': { label: 'Slips in factoring or arithmetic, no clear pattern yet' }
    },
    probes: {
      'cancel-terms': { confirm: [0], alt: { 2: 'cancel-to-zero' },
        screen: { kind: 'choose', fig: big(fr('x + 3', 'x + 5')), say: T('Quick question. Can the x on top and the x underneath be crossed out in {{frac:x + 3|x + 5}}?'), choices: ['Yes, that gives {{frac:3|5}}', 'No: x is a term here, not a factor', 'Yes, that gives 0'], ans: 1 } },
      'cancel-partial': { confirm: [0],
        screen: { kind: 'choose', fig: big(fr('2x + 6', '2')), say: T('Quick question. What is {{frac:2x + 6|2}}?'), choices: ['x + 6', 'x + 3', '2x + 3'], ans: 1 } },
      'cancel-to-zero': { confirm: [0],
        screen: { kind: 'choose', fig: big(fr('x − 2', 'x − 2')), say: T('Quick question. For x ≠ 2, what is {{frac:x − 2|x − 2}}?'), choices: ['0', '1', 'x'], ans: 1 } },
      'excluded-dropped': { confirm: [1], alt: { 2: 'excluded-numerator' },
        screen: { kind: 'choose', fig: big(fr('(x + 1)(x − 4)', '(x + 1)(x + 2)') + ' = ' + fr('x − 4', 'x + 2')), say: T('Quick question. Which values of x are excluded?'), choices: ['x ≠ −1 and x ≠ −2', 'x ≠ −2 only: (x + 1) cancelled', 'x ≠ 4 and x ≠ −2'], ans: 0 } },
      'excluded-numerator': { confirm: [0],
        screen: { kind: 'choose', fig: big(fr('x − 6', 'x + 1')), say: T('Quick question. Is x = 6 allowed in {{frac:x − 6|x + 1}}?'), choices: ['No: it makes something 0', 'Yes: the value is {{frac:0|7}} = 0'], ans: 1 } },
      'opposite-not-seen': { confirm: [0, 2],
        screen: { kind: 'choose', fig: big(fr('5 − x', 'x − 5')), say: T('Quick question. Try x = 7 in {{frac:5 − x|x − 5}}. What do you get?'), choices: ['1', '−1', 'It cannot be simplified'], ans: 1 } },
      'add-across': { confirm: [0],
        screen: { kind: 'choose', fig: big(fr('1', '2') + ' + ' + fr('1', '3')), say: T('Quick question. What is {{frac:1|2}} + {{frac:1|3}}?'), choices: ['{{frac:2|5}}', '{{frac:5|6}}', '{{frac:1|6}}'], ans: 1 } },
      'subtract-sign': { confirm: [0],
        screen: { kind: 'choose', fig: big('7x − (2x − 3)'), say: T('Quick question. What is 7x − (2x − 3)?'), choices: ['5x − 3', '5x + 3', '9x − 3'], ans: 1 } },
      'divide-no-reciprocal': { confirm: [0, 2],
        screen: { kind: 'choose', fig: big(fr('3', '4') + ' ÷ ' + fr('1', '2')), say: T('Quick question. What is {{frac:3|4}} ÷ {{frac:1|2}}?'), choices: ['{{frac:3|8}}', '{{frac:3|2}}', '{{frac:4|6}}'], ans: 1 } },
      'lcd-product-only': { confirm: [0],
        screen: { kind: 'choose', fig: big(fr('1', 'x(x + 1)') + ' + ' + fr('1', 'x')), say: T('Quick question. What is the least common denominator here?'), choices: ['x²(x + 1)', 'x(x + 1)', 'x + 1'], ans: 1 } }
    },
    warmups: {
      'g10-factors': { title: 'Factors divide out, terms do not', skill: 'g10-rat-expr', demo: { tool: 'ratexpr', cfg: { num: ['x + 2', 'x + 3'], den: ['x + 2', 'x + 5'] } },
        launch: 'Write (x + 3)/(x + 5) and 12/18. Ask: "Sam says the first is 3/5. Is he right? How could you check?"',
        steps: ['Substitute x = 2: (2 + 3)/(2 + 5) = 5/7, not 3/5. Sam crossed out a term.', 'Write 12/18 = (6·2)/(6·3): the 6 is a factor of both and divides out.', 'On the tool, pair (x + 3) with (x + 5) (refused, with the number check), then divide out (x + 2).', 'Finish with (2 − x)/(x − 2) = −1: try x = 5.'],
        talk: ['What is the difference between a term and a factor?', 'Why is (x − 2)/(x − 2) equal to 1 and not 0?'],
        listen: 'Listen for "things multiplied" versus "things added", and for a number check offered as proof. Students who cross out matching symbols are reading the expression visually.' },
      'g10-excluded': { title: 'Excluded values stay excluded', skill: 'g10-rat-expr', demo: { tool: 'ratexpr', cfg: { fracs: [{ num: ['x + 1'], den: ['x - 3'] }, { num: ['x + 1'], den: ['x + 4'] }], op: '÷' } },
        launch: 'Write (x + 2)(x + 3)/((x + 2)(x − 1)) and its simplified form. Ask: "Are these the same expression?"',
        steps: ['Make a table at x = −3, −2, 0, 2: the two agree except at x = −2 (a hole in the graph, from g10-rat-graphs).', 'State excluded values before simplifying: x ≠ −2, 1.', 'Divide (x + 1)/(x − 3) by (x + 1)/(x + 4): flip and multiply; x + 1 becomes a denominator, so x ≠ −1 joins the list, even after (x + 1) divides out.'],
        talk: ['Why can the numerator be 0 but not the denominator?', 'Where does the extra excluded value in a division come from?'],
        listen: 'Listen for "the original denominator". Students who list only the simplified denominator’s zeros drop the hole.' },
      'g10-lcd': { title: 'Same-sized pieces', skill: 'g10-rat-expr', demo: { tool: 'ratexpr', cfg: { mode: 'lcd', fracs: [{ num: ['3'], den: ['x', 'x + 1'] }, { num: ['x - 2'], den: ['x + 1'] }], op: '-' } },
        launch: 'Write 1/2 + 1/3 = 2/5? and 1/x + 1/y = 2/(x + y)? Ask who agrees.',
        steps: ['1/2 + 1/3 is 3/6 + 2/6 = 5/6: same-sized pieces first.', 'Factor the denominators, then build the LCD as a union of factors on the tool.', 'Subtract (x − 2)/(x + 1): the tool puts the second numerator in brackets. Expand and collect.', 'Compare with the product of the denominators: correct, but longer.'],
        talk: ['Why must the denominators match before adding?', 'When is the product of the denominators not the LCD?'],
        listen: 'Listen for "same-sized pieces" and "every term of the second numerator". Students who add across treat the fraction bar as two separate sums.' }
    },
    fb: {
      right: [S('Correct.'), S('Yes, that is right.'), S('Well done.')],
      tryAgain: S('Not quite. Have another go.'),
      onePlace: S('Check one step at a time.'),
      reveal: S('Not this time. Here is the answer. Take a look.'),
      supportNext: S('Not this time. Here is the answer. Next, we will look at it with the factor tool.'),
      showMe: S('Here is one way. Take a look.'),
      slip: S('That looks like a small slip. Here is the answer. Try another one.'),
      dialHint: S('Not quite. Factor first, and check one value of x.'),
      solveHint: S('Not quite.'),
      probeThanks: S('Thanks. That helps me see your thinking.'),
      noteTry: S('Try another word.'), notesDone: S('Your notes are complete.'),
      finished: S('Finished. Here is what you showed.'),
      timeUp: S('Time is up for today. Your work is saved.'),
      retainIntro: S('Welcome back. A few questions to see what you remember.')
    },
    parts: [
      /* 1. challenge: before any teaching */
      { key: 'challenge', screens: [
        { kind: 'choose', predict: true, fig: big(fr('x + 3', 'x + 5') + ' = ' + fr('3', '5') + ' ?'),
          say: T('Rami simplifies {{frac:x + 3|x + 5}} by crossing out both x’s and gets {{frac:3|5}}. What do you think?'), choices: ['He is right', 'He is wrong', 'It depends on x'], after: T('We will test it with numbers soon.') }
      ] },
      /* 2. explore: the numerical twin, the factor chips, the substitution check */
      { key: 'explore', screens: [
        { kind: 'talk', fig: big(fr('12', '18') + ' = ' + fr('6 · 2', '6 · 3') + ' = ' + fr('2', '3') + '&nbsp;&nbsp;&nbsp;' + fr('(x + 2)(x + 3)', '(x + 2)(x − 1)') + ' = ' + fr('x + 3', 'x − 1'), 'The same rule: a factor shared by the top and the bottom divides to 1'),
          say: T('A rational expression is a fraction of polynomials, and it follows the rules of number fractions. {{frac:12|18}} simplifies because 6 is a factor of the top and the bottom. In the same way, (x + 2) is a factor of the top and the bottom, so it divides out.') },
        { kind: 'tool', tool: 'ratexpr', cfg: { num: ['x + 2', 'x + 3'], den: ['x + 2', 'x + 5'] }, example: { moves: ['c:0n0:0d0'] }, goal: function (st) { return !!st.simplified; },
          say: T('Each chip is one factor. Tap a chip on top, then one underneath. Try Rami’s idea first: pair (x + 3) with (x + 5). Then simplify the expression.'), goalSay: T('Only (x + 2) divides out. The number check shows {{frac:x + 3|x + 5}} is not {{frac:3|5}}: at x = 2 it is {{frac:5|7}}.') },
        { kind: 'talk', fig: big(fr('(x + 2)(x + 3)', '(x + 2)(x + 5)') + ' and ' + fr('x + 3', 'x + 5') + table([['x', '−3', '−2', '0', '1'], ['start', '0', 'undefined', '{{frac:3|5}}', '{{frac:2|3}}'], ['simplified', '0', '{{frac:1|3}}', '{{frac:3|5}}', '{{frac:2|3}}']])),
          say: T('The start and the simplified form give the same value for every x except −2, where the start has 0 on the bottom. So we write {{frac:x + 3|x + 5}} with x ≠ −2 and x ≠ −5. On a graph, x = −2 is a hole.') }
      ] },
      /* 3. discover: factor or term, opposites, excluded values */
      { key: 'discover', screens: [
        { kind: 'choose', ev: 'visual', claim: 'factor', fig: big(fr('(x + 4)(x − 1)', '(x + 4)(x + 6)')), say: T('Which can be divided out of this expression?'), choices: ['(x + 4)', 'x', '1 and 6'], ans: 0,
          hint: T('Which bracket is multiplied on the top AND on the bottom?'), right: T('Yes. (x + 4) is a factor of both. x and the numbers are only terms.'), note: 'Only [factors|terms|numbers] divide out: things multiplied, not things added.' },
        { kind: 'choose', ev: 'visual', claim: 'simplify', fig: pic({ num: ['2 - x'], den: ['x - 2'] }), say: T('Try x = 5 in {{frac:2 − x|x − 2}}. What does the expression simplify to?'), choices: ['−1', '1', '0'], ans: 0,
          hint: T('At x = 5: the top is −3 and the bottom is 3.'), right: T('Yes. 2 − x is the opposite of x − 2, so they divide to −1.'), note: 'Opposite factors such as (2 − x) and (x − 2) divide to [−1|1|0].' },
        { kind: 'choose', ev: 'visual', claim: 'excluded', fig: big(fr('(x + 2)(x + 3)', '(x + 2)(x − 1)') + ' = ' + fr('x + 3', 'x − 1')), say: T('After simplifying, is x = −2 allowed?'), choices: ['No: −2 makes the original bottom 0, so it stays excluded', 'Yes: (x + 2) has gone', 'Only if the top is 0'], ans: 0,
          hint: T('Put x = −2 into the first expression.'), right: T('Right. Excluded values come from the original expression.'), note: 'Excluded values come from the [original|simplified|final] denominator, found before anything divides out.' }
      ] },
      /* 4. interactive notes */
      { key: 'notes', ev: 'visual', screens: [
        task(null, 'muldiv', { fracs: [{ num: ['x + 1'], den: ['x - 3'] }, { num: ['x + 1'], den: ['x + 4'] }], op: '÷' }, ['flip', 'c:0n0:1d0'], 'Divide {{frac:x + 1|x − 3}} by {{frac:x + 1|x + 4}}. The tool will not cancel across ÷ until you flip.', '{{frac:x + 4|x − 3}}. The new bottom x + 1 adds x ≠ −1 to x ≠ 3 and x ≠ −4.',
          { group: undefined, note: 'To divide, multiply by the [reciprocal of the second fraction|second fraction as it is|reciprocal of the first fraction]; its top becomes an excluded value.' }),
        { kind: 'choose', claim: 'addsub', fig: big(fr('2', 'x') + ' + ' + fr('5', 'x')), say: T('{{frac:2|x}} + {{frac:5|x}} = ?'), choices: [fr('7', 'x'), fr('7', '2x'), fr('10', 'x')], ans: 0,
          hint: T('2 sevenths + 5 sevenths = 7 sevenths.'), right: T('Yes. Same-sized pieces: add the tops, keep the bottom.'), note: 'With a common denominator, add the [numerators|denominators|numerators and the denominators] and keep the denominator.' },
        task(null, 'lcd', { mode: 'lcd', fracs: [{ num: ['3'], den: ['x', 'x + 1'] }, { num: ['x - 2'], den: ['x + 1'] }], op: '-' }, ['m1:x'], 'Subtract: {{frac:3|x(x + 1)}} − {{frac:x − 2|x + 1}}. Build the LCD from the factors.', 'LCD x(x + 1). The second top is in brackets: 3 − (x² − 2x) = −x² + 2x + 3 = −(x − 3)(x + 1). So it simplifies further to {{frac:3 − x|x}}, still with x ≠ 0 and x ≠ −1.',
          { group: undefined, note: 'The LCD uses each factor [as often as it appears in one denominator|once for every denominator|only if both denominators have it].' }),
        { kind: 'mynotes', ev: null, say: T('Now write your notes. Choose the missing words.') }
      ] },
      /* 5. guided: with the tool, correct and incorrect examples, two ways */
      { key: 'guided', groups: ['model', 'mistake', 'twoways'], bank: [
        { group: 'model', dim: 'procedure', claim: 'simplify', screens: [task('model', 'simplify', { num: ['x + 2', 'x + 3'], den: ['x + 2', 'x - 4'], expand: 'nd' }, ['f:0n', 'f:0d', 'c:0n0:0d0'], 'Simplify {{frac:x² + 5x + 6|x² − 2x − 8}}. Factor the top and the bottom first.', '{{frac:x + 3|x − 4}}, with x ≠ −2 and x ≠ 4.', { ev: 'guided' })] },
        { group: 'model', dim: 'procedure', claim: 'muldiv', screens: [task('model', 'muldiv', { fracs: [{ num: ['x + 3', 'x - 3'], den: ['x', 'x + 1'], expand: 'n' }, { num: ['x', 'x'], den: ['x + 3'] }], op: '×' }, ['f:0n', 'c:0n0:1d0', 'c:1n0:0d0'], 'Multiply {{frac:x² − 9|x(x + 1)}} by {{frac:x²|x + 3}}. Factor, divide out across the fractions, then multiply.', '{{frac:x(x − 3)|x + 1}}, with x ≠ 0, −1 and −3.', { ev: 'guided' })] },
        { group: 'mistake', dim: 'concept', claim: 'factor', screens: [
          { kind: 'choose', ev: 'guided', fig: compare({ name: 'Sam', lines: [fr('x + 3', 'x + 5'), fr('3', '5')] }, { name: 'Noor', lines: [fr('x + 3', 'x + 5'), 'already simplest'] }), say: T('Sam and Noor simplify {{frac:x + 3|x + 5}}. Who is right? Check with x = 2.'), choices: ['Sam', 'Noor', 'Both'], ans: 1,
            hint: T('At x = 2, {{frac:x + 3|x + 5}} is {{frac:5|7}}. Is that {{frac:3|5}}?'), right: T('Noor. At x = 2 the expression is {{frac:5|7}}, not {{frac:3|5}}.') },
          { kind: 'choose', ev: 'guided', fig: compare({ name: 'Sam', bad: 1, lines: [fr('x + 3', 'x + 5'), fr('3', '5')] }, { name: 'Noor', lines: [fr('x + 3', 'x + 5'), 'already simplest'] }), say: T('What did Sam do wrong?'),
            choices: ['He crossed out x, which is a term, not a factor', 'He should have crossed out the 3 and the 5', 'Nothing: {{frac:x|x}} = 1'], ans: 0, hint: T('Is x multiplied by everything on the top, or added?'), right: T('Yes. Only factors divide out.') }
        ] },
        { group: 'mistake', dim: 'concept', claim: 'addsub', screens: [
          { kind: 'choose', ev: 'guided', fig: compare({ name: 'Omar', lines: [fr('3x', 'x + 1') + ' − ' + fr('x − 2', 'x + 1'), fr('3x − x − 2', 'x + 1'), fr('2x − 2', 'x + 1')] }, { name: 'Lina', lines: [fr('3x', 'x + 1') + ' − ' + fr('x − 2', 'x + 1'), fr('3x − (x − 2)', 'x + 1'), fr('2x + 2', 'x + 1')] }), say: T('Omar and Lina subtract. Who is right? Check with x = 1.'), choices: ['Omar', 'Lina', 'Both'], ans: 1,
            hint: T('At x = 1: {{frac:3|2}} − {{frac:−1|2}} = {{frac:4|2}} = 2.'), right: T('Lina. Her answer is {{frac:4|2}} = 2 at x = 1, and so is the start.') },
          { kind: 'choose', ev: 'guided', fig: compare({ name: 'Omar', bad: 1, lines: [fr('3x', 'x + 1') + ' − ' + fr('x − 2', 'x + 1'), fr('3x − x − 2', 'x + 1'), fr('2x − 2', 'x + 1')] }, { name: 'Lina', lines: [fr('3x', 'x + 1') + ' − ' + fr('x − 2', 'x + 1'), fr('3x − (x − 2)', 'x + 1'), fr('2x + 2', 'x + 1')] }), say: T('What did Omar do?'),
            choices: ['He subtracted the x but not the − 2: the second top needs brackets', 'He added the denominators', 'He divided out x'], ans: 0, hint: T('What is −(x − 2)?'), right: T('Yes. −(x − 2) = −x + 2.') }
        ] },
        { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [Object.assign(flexLcd(0), { ev: 'guided', hint: T('Look at the last line of each method.'), right: T('Yes. Both are correct, but the LCD avoids the repeated factor and the extra simplifying.') })] },
        { group: 'twoways', dim: 'flexible', claim: 'complex', screens: [
          { kind: 'choose', ev: 'guided', fig: compare({ name: 'Mei: multiply by x', lines: [fr('1 + ' + fr('1', 'x', 'rx-sm'), '1 − ' + fr('1', 'x', 'rx-sm')), fr('x + 1', 'x − 1')] }, { name: 'Jonas: divide', lines: [fr('x + 1', 'x') + ' ÷ ' + fr('x − 1', 'x'), fr('x + 1', 'x') + ' × ' + fr('x', 'x − 1'), fr('x + 1', 'x − 1')] }), say: T('Mei and Jonas simplify the same complex fraction. Who is right?'),
            choices: ['Both: two correct methods', 'Only Mei', 'Only Jonas'], ans: 0, hint: T('Did they reach the same expression?'), right: T('Both. Mei’s way is shorter here; Jonas’s way reuses division.') }
        ] }
      ] },
      /* 6. on my own: six kinds; a miss brings a follow-up question, a short lesson and a fresh try */
      { key: 'own', ev: 'independent', adaptive: true, groups: ['excluded', 'simplify', 'muldiv', 'addsub', 'lcd', 'twoways'], bank: [
        dial('excluded', 'excluded', 'What value of x is excluded from {{frac:x + 4|x − 7}}?', big(fr('x + 4', 'x − 7')), 7, [0, '-', -7], function (v) { return v === -4 ? 'excluded-numerator' : v === -7 ? 'calc-error' : null; }),
        dial('excluded', 'excluded', '{{frac:x + 2|x² − x − 12}}. One excluded value is 4. What is the other?', big(fr('x + 2', 'x² − x − 12')), -3, [0, '-', 3], function (v) { return v === -2 ? 'excluded-numerator' : v === 3 ? 'calc-error' : null; }),
        choose('excluded', 'excluded', 'Which values of x are excluded from {{frac:x − 3|x² − 9}}?', big(fr('x − 3', 'x² − 9')), [['x ≠ 3 and x ≠ −3', null], ['x ≠ −3 only: the 3s cancel', 'excluded-dropped'], ['x ≠ 3 only', 'excluded-numerator']], 1),
        choose('excluded', 'excluded', 'Which value is excluded from {{frac:x − 2|x + 6}}?', big(fr('x − 2', 'x + 6')), [['x ≠ −6', null], ['x ≠ 2', 'excluded-numerator'], ['x ≠ 6', 'calc-error']], 2),
        support(task('excluded', 'excluded', { num: ['x - 3'], den: ['x - 3', 'x + 3'], expand: 'd' }, ['f:0d', 'c:0n0:0d0'], 'Factor the bottom of {{frac:x − 3|x² − 9}}, then simplify. Watch the excluded values box.', '{{frac:1|x + 3}}, with x ≠ 3 and x ≠ −3.')), microExcl(),
        choose('simplify', 'factor', 'Simplify {{frac:x + 3|x + 5}}.', big(fr('x + 3', 'x + 5')), [['It is already simplest', null], [fr('3', '5'), 'cancel-terms'], ['1 + ' + fr('3', '5'), 'cancel-terms']], 1),
        choose('simplify', 'factor', 'Simplify {{frac:2x + 6|2}}.', big(fr('2x + 6', '2')), [['x + 3', null], ['x + 6', 'cancel-partial'], ['2x + 3', 'cancel-partial']], 2),
        choose('simplify', 'simplify', 'Simplify {{frac:x − 6|x − 6}}, for x ≠ 6.', big(fr('x − 6', 'x − 6')), [['1', null], ['0', 'cancel-to-zero'], ['x', 'calc-error']], 0),
        choose('simplify', 'simplify', 'Simplify {{frac:5 − x|x − 5}}, for x ≠ 5.', big(fr('5 − x', 'x − 5')), [['−1', null], ['1', 'opposite-not-seen'], ['It is already simplest', 'opposite-not-seen']], 1),
        dial('simplify', 'simplify', '{{frac:x² + 7x + 12|x + 3}} simplifies to x + □. What number goes in the box?', big(fr('x² + 7x + 12', 'x + 3')), 4, [12, '÷', 3], function (v) { return v === 7 || v === 9 ? 'cancel-terms' : null; }),
        dial('simplify', 'simplify', '{{frac:3x + 12|x + 4}} simplifies to a single number. What is it?', big(fr('3x + 12', 'x + 4')), 3, [12, '÷', 4], function (v) { return v === 12 || v === 15 ? 'cancel-terms' : v === 0 ? 'cancel-to-zero' : null; }),
        support(task('simplify', 'simplify', { num: ['x + 1', 'x + 5'], den: ['x + 1', 'x - 2'], expand: 'nd' }, ['f:0n', 'f:0d', 'c:0n0:0d0'], 'Simplify {{frac:x² + 6x + 5|x² − x − 2}} with the tool: factor first.', '{{frac:x + 5|x − 2}}, with x ≠ −1 and x ≠ 2.')), microTerms(), microOne(),
        choose('muldiv', 'muldiv', 'Divide: {{frac:x + 1|x − 3}} ÷ {{frac:x + 4|x + 1}}.', big(fr('x + 1', 'x − 3') + ' ÷ ' + fr('x + 4', 'x + 1')), [[fr('(x + 1)²', '(x − 3)(x + 4)'), null], [fr('x + 4', 'x − 3'), 'divide-no-reciprocal'], [fr('(x − 3)(x + 4)', '(x + 1)²'), 'divide-no-reciprocal']], 2),
        choose('muldiv', 'muldiv', 'Multiply and simplify: {{frac:x² − 9|x(x + 1)}} × {{frac:x²|x + 3}}.', big(fr('x² − 9', 'x(x + 1)') + ' × ' + fr('x²', 'x + 3')), [[fr('x(x − 3)', 'x + 1'), null], [fr('x − 3', 'x + 1'), 'calc-error'], [fr('x(x − 9)', 'x + 1'), 'cancel-terms']], 0),
        choose('muldiv', 'excluded', '{{frac:x + 2|x − 5}} ÷ {{frac:x + 1|x + 2}}. Which excluded value comes from the division itself?', big(fr('x + 2', 'x − 5') + ' ÷ ' + fr('x + 1', 'x + 2')), [['x ≠ −1', null], ['None: only x ≠ 5 and x ≠ −2', 'excluded-dropped'], ['x ≠ 1', 'calc-error']], 1),
        dial('muldiv', 'muldiv', '{{frac:x² − 4|x + 1}} ÷ {{frac:x − 2|x + 1}} simplifies to x + □. What number goes in the box?', big(fr('x² − 4', 'x + 1') + ' ÷ ' + fr('x − 2', 'x + 1')), 2, [4, '÷', 2], function (v) { return v === -2 ? 'calc-error' : v === 4 ? 'cancel-terms' : null; }),
        support(task('muldiv', 'muldiv', { fracs: [{ num: ['x + 2'], den: ['x - 5'] }, { num: ['x + 2'], den: ['x + 1'] }], op: '÷' }, ['flip', 'c:0n0:1d0'], 'Divide {{frac:x + 2|x − 5}} by {{frac:x + 2|x + 1}} with the tool: flip the second fraction, multiply, and divide out the shared factor.', '{{frac:x + 1|x − 5}}, with x ≠ 5, −1 and −2.')), microDivide(),
        choose('addsub', 'addsub', 'Add: {{frac:2|x}} + {{frac:5|x}}.', big(fr('2', 'x') + ' + ' + fr('5', 'x')), [[fr('7', 'x'), null], [fr('7', '2x'), 'add-across'], [fr('10', 'x'), 'calc-error']], 1),
        choose('addsub', 'addsub', 'Subtract: {{frac:3x|x + 1}} − {{frac:x − 2|x + 1}}.', big(fr('3x', 'x + 1') + ' − ' + fr('x − 2', 'x + 1')), [[fr('2x + 2', 'x + 1'), null], [fr('2x − 2', 'x + 1'), 'subtract-sign'], [fr('2x + 2', '0'), 'add-across']], 2),
        dial('addsub', 'addsub', '{{frac:x + 4|x − 1}} + {{frac:x − 6|x − 1}} simplifies to a whole number. What is it?', big(fr('x + 4', 'x − 1') + ' + ' + fr('x − 6', 'x − 1')), 2, [4, '-', 6, '+', 2, '+', 2], function (v) { return v === 1 ? 'add-across' : null; }),
        dial('addsub', 'addsub', '{{frac:5x|x + 2}} − {{frac:3x − 4|x + 2}} = {{frac:2x + □|x + 2}}. What number goes in the box?', big(fr('5x', 'x + 2') + ' − ' + fr('3x − 4', 'x + 2')), 4, [0, '+', 4], function (v) { return v === -4 ? 'subtract-sign' : null; }),
        support(choose('addsub', 'addsub', '{{frac:2|7}} + {{frac:3|7}} = {{frac:5|7}}. So what is {{frac:2|x}} + {{frac:3|x}}?', big(fr('2', '7') + ' + ' + fr('3', '7') + ' = ' + fr('5', '7'), 'Same-sized pieces: sevenths stay sevenths'), [[fr('5', 'x'), null], [fr('5', '2x'), 'add-across'], [fr('6', 'x'), 'calc-error']], 0)), microSame(),
        choose('lcd', 'lcd', 'What is the LCD of {{frac:1|x(x + 1)}} and {{frac:1|(x + 1)(x − 2)}}?', big(fr('1', 'x(x + 1)') + ' , ' + fr('1', '(x + 1)(x − 2)')), [['x(x + 1)(x − 2)', null], ['x(x + 1)²(x − 2)', 'lcd-product-only'], ['x + 1', 'calc-error']], 0),
        choose('lcd', 'lcd', 'Add: {{frac:1|x}} + {{frac:1|y}}.', big(fr('1', 'x') + ' + ' + fr('1', 'y')), [[fr('x + y', 'xy'), null], [fr('2', 'x + y'), 'add-across'], [fr('2', 'xy'), 'add-across']], 1),
        dial('lcd', 'lcd', '{{frac:2|x − 1}} + {{frac:3|x + 2}} = {{frac:5x + □|(x − 1)(x + 2)}}. What number goes in the box?', big(fr('2', 'x − 1') + ' + ' + fr('3', 'x + 2')), 1, [4, '-', 3], function (v) { return v === 5 ? 'add-across' : null; }),
        dial('lcd', 'lcd', '{{frac:4|x + 3}} − {{frac:1|x − 2}} = {{frac:3x − □|(x + 3)(x − 2)}}. What number goes in the box?', big(fr('4', 'x + 3') + ' − ' + fr('1', 'x − 2')), 11, [8, '+', 3], function (v) { return v === 5 ? 'subtract-sign' : null; }),
        support(task('lcd', 'lcd', { mode: 'lcd', fracs: [{ num: ['2'], den: ['x - 1'] }, { num: ['3'], den: ['x + 2'] }], op: '+' }, ['m0:x + 2', 'm1:x - 1'], 'Use the builder: give both fractions the denominator (x − 1)(x + 2).', '{{frac:5x + 1|(x − 1)(x + 2)}}.')), microLcd(),
        flexComplex(3, 4), flexComplex(2, 5), flexLcd(1),
        choose('twoways', 'complex', 'Simplify {{frac:1 + {{frac:1|x}}|1 − {{frac:1|x}}}}.', big(fr('1 + ' + fr('1', 'x', 'rx-sm'), '1 − ' + fr('1', 'x', 'rx-sm'))), [[fr('x + 1', 'x − 1'), null], [fr('x − 1', 'x + 1'), 'divide-no-reciprocal'], ['−1', 'cancel-terms']], 2, { dim: 'flexible' }),
        support(task('twoways', 'complex', { fracs: [{ num: ['x + 1'], den: ['x'] }, { num: ['x - 1'], den: ['x'] }], op: '÷' }, ['flip', 'c:0d0:1n0'], '{{frac:1 + {{frac:1|x}}|1 − {{frac:1|x}}}} is {{frac:x + 1|x}} divided by {{frac:x − 1|x}}. Flip, multiply and simplify.', '{{frac:x + 1|x − 1}}, with x ≠ 0 and x ≠ 1.', { dim: 'flexible' })), microTwo()
      ] },
      /* 7. transfer: expressions for situations */
      { key: 'transfer', ev: 'transfer', groups: ['cost', 'rate'], bank: [
        { group: 'cost', claim: 'apply', kind: 'choose', fig: card([['Bus to Diriyah', '600 SAR'], ['Students', 'x, then x + 5']]), say: T('A class shares a 600 SAR bus. Then 5 more students join. Each saves {{frac:600|x}} − {{frac:600|x + 5}} SAR. Which is this written as one fraction?'),
          choices: [fr('3000', 'x(x + 5)'), fr('600', '5'), fr('600', 'x(x + 5)')], ans: 0, detect: function (i) { return i === 1 ? ['add-across'] : i === 2 ? ['subtract-sign'] : []; } },
        { group: 'cost', claim: 'apply', kind: 'dial', ans: 10, data: { calc: [40, '-', 30] }, dial: SDIAL, fig: card([['Bus', '600 SAR'], ['Students', '15, then 20']]), say: T('With x = 15, how many SAR does each student save? Use {{frac:600|x}} − {{frac:600|x + 5}}.'), detect: function (v) { return v === 10 ? [] : v === 120 ? ['add-across'] : ['calc-error']; } },
        { group: 'cost', claim: 'apply', kind: 'choose', fig: card([['Cost per student', '{{frac:600|x}} SAR']]), say: T('Why must x ≠ 0 in {{frac:600|x}}?'), choices: ['0 students would make the denominator 0: there is no cost per student', 'Because 600 is not 0', 'It is allowed: {{frac:600|0}} = 0'], ans: 0, detect: function (i) { return i === 2 ? ['excluded-numerator'] : i === 1 ? ['excluded-numerator'] : []; } },
        { group: 'rate', claim: 'apply', kind: 'choose', fig: card([['Pump A', 'fills the tank in x hours'], ['Pump B', 'fills it in 2x hours']]), say: T('Per hour, pump A fills {{frac:1|x}} of the tank and pump B fills {{frac:1|2x}}. What part do they fill together in one hour?'),
          choices: [fr('3', '2x'), fr('2', '3x'), fr('1', '3x')], ans: 0, detect: function (i) { return i === 1 ? ['add-across'] : i === 2 ? ['add-across'] : []; } },
        { group: 'rate', claim: 'apply', kind: 'dial', ans: 5, data: { calc: [12, '÷', 4, '+', 2] }, dial: SDIAL, fig: card([['Run out', '12 km at x km/h'], ['Run back', '12 km at x + 2 km/h']]), say: T('Total time is {{frac:12|x}} + {{frac:12|x + 2}} hours. With x = 4, how many hours is that?'), detect: function (v) { return v === 5 ? [] : v === 2 ? ['add-across'] : ['calc-error']; } }
      ] }
    ]
  });
})();
