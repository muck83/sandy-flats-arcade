/* Module: Comparing fractions (fr-compare, Grade 3, 3.NF.3d), built for AISR Grade 3 Unit 4, "Fractions on a Number
   Line" (21 March to 22 April 2027), after fr-equiv.
   Tools: C2 fraction strips (a fixed strip above one the student shades or re-cuts, a fraction wall), the fraction
   number line (put the point on the greater fraction), and still strips, circles and lines. Fractions are compared only
   when they have the same numerator or the same denominator, by reasoning about the size and number of the parts, and
   recorded with >, < and =. The detective separates: "a bigger denominator means a bigger fraction" (1/6 > 1/3),
   comparing only the numerators (2/3 = 2/5) or only the denominators (3/8 = 5/8), over-using "bigger number, smaller
   piece" (3/8 > 5/8), comparing fractions of different-sized wholes, and thinking 4/4 is not 1.
   Contexts: a class pizza and date cakes in Riyadh, the walk to the Boulevard, a desert camping trip (kashta);
   ribbons in Tokyo, a mural in Mexico City and a walk to school in Nairobi for transfer.
   Every answer is computed from its numbers and re-derived by g23/tools/validate.js. */
(function () {
  var S = G23.S;
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  var ORD = { 2: ['half', 'halves'], 3: ['third', 'thirds'], 4: ['fourth', 'fourths'], 5: ['fifth', 'fifths'], 6: ['sixth', 'sixths'], 8: ['eighth', 'eighths'], 9: ['ninth', 'ninths'], 10: ['tenth', 'tenths'], 12: ['twelfth', 'twelfths'] };
  function words(n) { var r = n % 100; return r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : ''); }
  function fw(n, d) { if (d === 1) return words(n) + ' over one'; var o = ORD[d]; return words(n) + ' ' + (n === 1 ? o[0] : o[1]); }
  function ords(d) { return ORD[d][1]; }
  function spoken(cap) {
    return cap.replace(/kashta/g, 'KASH-ta')
      .replace(/(\d+)\/(\d+)/g, function (m, n, d) { return fw(+n, +d); })
      .replace(/ = /g, ' equals ').replace(/ > /g, ' is greater than ').replace(/ < /g, ' is less than ').replace(/ \? /g, ' ~ and ~ ')
      .replace(/metre/g, 'meter').replace(/colour/g, 'color').replace(/\d+/g, function (n) { return words(+n); }).replace(/ {2,}/g, ' ').trim().replace(/(^|[.!?] ~* *)([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); });
  }
  function T(cap, sp) { var s = sp || spoken(cap); return s === cap ? S(cap) : S(cap, s); }
  function fr(n, d) { return d === 1 ? '<span class="fr-frac"><b>' + n + '</b></span>' : '<span class="fr-frac"><b>' + n + '</b><i>' + d + '</i></span>'; }
  function fs(f) { return f[1] === 1 ? String(f[0]) : f[0] + '/' + f[1]; }
  function val(f) { return f[0] / f[1]; }
  var SYM = ['&gt;', '&lt;', '='];
  function symAns(a, b) { return val(a) === val(b) ? 2 : val(a) > val(b) ? 0 : 1; }
  function cyc(list, k) { var n = list.length, out = []; for (var i = 0; i < n; i++) out.push(list[(i - k + n * 3) % n]); return { choices: out, ans: k % n, at: function (j) { return (k + j) % n; } }; }
  function FF(o) { return window.G23Fig && G23Fig.fraction ? G23Fig.fraction(o) : ''; }
  function side(list) {
    return '<div style="display:flex;gap:16px;justify-content:center;align-items:flex-end;flex-wrap:wrap">' + list.map(function (x) {
      return '<div style="text-align:center;width:' + (x.w || 190) + 'px">' + FF(Object.assign({ width: x.w || 190 }, x.f)) + (x.lab ? '<div style="font-weight:900;font-size:18px;margin-top:4px">' + x.lab + '</div>' : '') + '</div>';
    }).join('') + '</div>';
  }
  function cmpFig(a, b) { return '<div class="g23-eq">' + fr(a[0], a[1]) + ' <span style="display:inline-block;width:1.1em;border:3px dashed #9AA6B5;border-radius:12px;color:#9AA6B5">?</span> ' + fr(b[0], b[1]) + '</div>'; }
  function stack(rows, guide) { return { tool: 'fraction', cfg: { stack: rows, guide: !!guide, partLabels: true } }; }
  function lineFig(o) { return { tool: 'fline', cfg: Object.assign({ max: 1 }, o) }; }
  function strip2(st) { return st && st.strips && st.strips[1] ? st.strips[1] : null; }
  function pt(st) { return st && st.point && typeof st.point.num === 'number' ? st.point.num : null; }
  function shop(a, b) { return '<div class="pv-shop"><div>' + a + '</div><div>' + b + '</div></div>'; }
  // what a wrong comparison suggests: same top → bigger-bottom thinking or tops only; same bottom → reversed rule or bottoms only
  function tagFor(a, b, pickedA, pickedB, pickedEq) {
    var sameTop = a[0] === b[0], aBig = val(a) > val(b);
    if (pickedEq) return sameTop ? 'top-only' : 'bottom-only';
    var pickedSmaller = (pickedA && !aBig) || (pickedB && aBig);
    if (!pickedSmaller) return 'slip';
    return sameTop ? 'bigger-denominator' : 'reverse-rule';
  }
  function check(a, b) { if (a[0] !== b[0] && a[1] !== b[1]) throw new Error('fr-compare: ' + fs(a) + ' and ' + fs(b) + ' share no number'); }

  /* ---------- on my own ---------- */
  // a comparison with >, < or = (the choices are always in this order, so the validator re-derives the key from data)
  function sym(group, claim, a, b, support) {
    if (group !== 'wholes') check(a, b);
    var it = { group: group, dim: 'procedure', claim: claim, kind: 'choose', big: true, choices: SYM.slice(), ans: symAns(a, b), data: { aVal: val(a), bVal: val(b) }, fig: { html: cmpFig(a, b) },
      say: T('Compare ' + fs(a) + ' ? ' + fs(b) + '. ~~ Choose the symbol.'),
      detect: function (i) { if (group === 'wholes') return ['whole-not-one']; return [tagFor(a, b, i === 0, i === 1, i === 2)]; } };
    if (support) {
      it.support = true; it.fig = stack([{ parts: a[1], shaded: a[0] }, { parts: b[1], shaded: b[0] }], false);
      it.say = T('The strips show ' + fs(a) + ' and ' + fs(b) + '. ~ Which shading is longer? ~ Choose the symbol.');
    }
    return it;
  }
  // strips: make a fraction that is less (or greater) than the fixed one, keeping the top (or bottom) number
  function sameTopTool(n, d, want, support) { // want: 'less' or 'more'
    var less = want === 'less';
    var it = { group: 'strips', dim: 'flexible', claim: 'model', kind: 'tool', tool: 'fraction', cfg: { stack: [{ parts: d, shaded: n, lock: true }, { parts: d, change: true }], denoms: [2, 3, 4, 6, 8], partLabels: true, readout: support ? 'live' : 'hidden' },
      check: function (st) { var b = strip2(st); return !!b && b.count === n && b.fromLeft && (less ? b.parts > d : b.parts < d); },
      example: { strips: [{}, { parts: less ? 8 : (n === 1 ? 2 : n), shaded: n }] },
      detect: function (st) { var b = strip2(st); if (!b) return ['slip']; if (b.count === n && (less ? b.parts < d : b.parts > d)) return ['bigger-denominator']; if (b.count === n && b.parts === d) return ['top-only']; return ['slip']; },
      diag: function (st) { var b = strip2(st); if (!b || b.count !== n) return T('Keep the top number: ~ shade ' + n + ' ' + (n === 1 ? 'part' : 'parts') + ' from the left.'); return less ? T('Do you need bigger parts or smaller parts? ~ Cut again.') : T('Do you need bigger parts or smaller parts? ~ Cut again.'); },
      say: T('Keep the top number, ' + n + '. ~ Cut and shade the bottom strip ~ to make a fraction ' + (less ? 'less' : 'greater') + ' than ' + fs([n, d]) + '.') };
    if (it.check({ strips: [{}, Object.assign({ fromLeft: true, count: n }, it.example.strips[1])] }) !== true) throw new Error('fr-compare: example');
    if (support) { it.support = true; it.say = T('Shade ' + n + ' ' + (n === 1 ? 'part' : 'parts') + ' of the bottom strip. ~ Cut it into ' + (less ? 'more, smaller' : 'fewer, bigger') + ' parts ~ to make a fraction ' + (less ? 'less' : 'greater') + ' than ' + fs([n, d]) + '.'); }
    return it;
  }
  function sameBottomTool(n, d, want) {
    var more = want === 'more';
    return { group: 'strips', dim: 'flexible', claim: 'model', kind: 'tool', tool: 'fraction', cfg: { stack: [{ parts: d, shaded: n, lock: true }, { parts: d }], partLabels: true, readout: 'hidden' },
      check: function (st) { var b = strip2(st); return !!b && b.count > 0 && (more ? b.count > n : b.count < n); }, example: { strips: [{}, { shaded: more ? n + 1 : n - 1 }] },
      detect: function (st) { var b = strip2(st); if (!b || !b.count) return ['slip']; if (b.count === n) return ['bottom-only']; return ['reverse-rule']; },
      diag: function () { return T('Count the ' + ords(d) + ' you shaded. ~ Is it ' + (more ? 'more' : 'less') + ' than ' + n + '?'); },
      say: T('Both strips are cut into ' + ords(d) + '. ~ Shade a fraction ' + (more ? 'greater' : 'less') + ' than ' + fs([n, d]) + '.') };
  }
  // line: put the point on the greater of two fractions
  function greaterPoint(a, b, parts, support) {
    check(a, b);
    var big = val(a) > val(b) ? a : b, small = big === a ? b : a, x = big[0] * parts / big[1], y = small[0] * parts / small[1];
    if (x % 1 || y % 1) throw new Error('fr-compare: not on the line');
    var it = { group: 'line', dim: 'procedure', claim: 'model', kind: 'tool', tool: 'fline', cfg: { max: 1, parts: parts, allow: { parts: false }, readout: 'hidden', labels: support ? 'all' : 'wholes', strip: !!support },
      check: function (st) { return pt(st) === x; }, example: { point: { num: x, den: parts } },
      detect: function (st) { var k = pt(st); if (k === null) return ['slip']; if (k === y) return [a[0] === b[0] ? 'bigger-denominator' : 'reverse-rule']; return ['slip']; },
      diag: function (st) { return pt(st) === null ? T('Tap the line to place the point.') : T('The greater fraction is farther from 0. ~ Count the spaces.'); },
      say: T('Which is greater: ~ ' + fs(a) + ' or ' + fs(b) + '? ~ Put the point on it.') };
    if (support) { it.support = true; it.say = T('The greater fraction is farther from 0. ~ Which is greater: ~ ' + fs(a) + ' or ' + fs(b) + '? ~ Put the point on it.'); }
    return it;
  }
  // wholes: same-whole check
  function wholesItem(name1, name2, f, thing, k, support) { // name1 has the small whole, name2 the big one
    var c = cyc([name2, 'They ate the same', name1], k);
    var it = { group: 'wholes', dim: 'concept', claim: 'same-whole', kind: 'choose', choices: c.choices, ans: c.ans,
      fig: { html: side([{ w: 120, f: { shape: 'circle', parts: f[1], shaded: f[0] }, lab: name1 }, { w: 240, f: { shape: 'circle', parts: f[1], shaded: f[0] }, lab: name2 }]) },
      say: T(name1 + ' ate ' + fs(f) + ' of a small ' + thing + '. ~ ' + name2 + ' ate ' + fs(f) + ' of a big ' + thing + '. ~~ Who ate more?'),
      detect: function (i) { return i === c.at(1) ? ['different-wholes'] : ['slip']; } };
    if (support) { it.support = true; it.say = T('Look at the size of each ' + thing + '. ~ Both ate ' + fs(f) + '. ~~ Who ate more?'); }
    return it;
  }
  function wholesRule(k) {
    var c = cyc(['No: the cakes are not the same size', 'Yes: 1/3 > 1/4, so Reem ate more'], k);
    return { group: 'wholes', dim: 'concept', claim: 'same-whole', kind: 'choose', choices: c.choices, ans: c.ans,
      say: T('Faisal ate 1/4 of a big cake. ~ Reem ate 1/3 of a small cake. ~~ Can we be sure Reem ate more?'),
      detect: function (i) { return i === c.at(1) ? ['different-wholes'] : ['slip']; } };
  }

  /* ---------- micro-lessons ---------- */
  function microTop() {
    return { group: 'samenum', dim: 'procedure', support: true, micro: true, microFor: ['bigger-denominator', 'top-only'], screens: [
      { kind: 'talk', fig: { tool: 'fraction', cfg: { stack: [2, 3, 6], partLabels: true } }, say: T('The same strip cut into 2, ~ 3 ~ and 6 parts. ~ More parts means smaller parts. ~ So 1/6 < 1/3.') },
      { kind: 'tool', tool: 'fraction', cfg: { stack: [{ parts: 3, shaded: 2, lock: true }, { parts: 6 }], partLabels: true, readout: 'live' }, check: function (st) { var b = strip2(st); return !!b && b.count === 2; }, example: { strips: [{}, { shaded: 2 }] },
        diag: function () { return T('Shade 2 sixths.'); }, say: T('The top strip shows 2/3. ~ Shade 2/6 on the bottom strip.'), done: T('2 small sixths are less than 2 big thirds. ~ 2/6 < 2/3.') }
    ] };
  }
  function microBottom() {
    return { group: 'samedenom', dim: 'procedure', support: true, micro: true, microFor: ['reverse-rule', 'bottom-only'], screens: [
      { kind: 'talk', fig: stack([{ parts: 8, shaded: 3 }, { parts: 8, shaded: 5 }], false), say: T('Both are eighths: ~ the pieces are the same size. ~ 5 pieces are more than 3 pieces. ~ So 5/8 > 3/8.') },
      { kind: 'tool', tool: 'fraction', cfg: { stack: [{ parts: 6, shaded: 2, lock: true }, { parts: 6 }], partLabels: true, readout: 'live' }, check: function (st) { var b = strip2(st); return !!b && b.count === 4; }, example: { strips: [{}, { shaded: 4 }] },
        diag: function () { return T('Shade 4 sixths.'); }, say: T('Shade 4/6 on the bottom strip. ~ Is it more than 2/6?'), done: T('4 sixths is more than 2 sixths. ~ 4/6 > 2/6.') }
    ] };
  }
  function microStrips() {
    return { group: 'strips', dim: 'procedure', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: stack([{ parts: 4, shaded: 1 }, { parts: 2, shaded: 1 }, { parts: 8, shaded: 1 }], false), say: T('1/4, ~ 1/2 ~ and 1/8 all have a top number of 1. ~ Halves are the biggest parts, ~ eighths the smallest.') },
      { kind: 'tool', tool: 'fraction', cfg: { stack: [{ parts: 4, shaded: 1, lock: true }, { parts: 4, change: true }], denoms: [2, 4, 8], partLabels: true, readout: 'live' },
        check: function (st) { var b = strip2(st); return !!b && b.parts === 2 && b.count === 1; }, example: { strips: [{}, { parts: 2, shaded: 1 }] },
        diag: function () { return T('Press − for bigger parts, ~ then shade 1.'); }, say: T('Make 1/2 on the bottom strip. ~ Is it more than 1/4?'), done: T('1/2 > 1/4. ~ Fewer parts, ~ bigger parts.') }
    ] };
  }
  function microLine() {
    return { group: 'line', dim: 'procedure', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: lineFig({ parts: 6, points: [{ num: 2, den: 6, label: 'A' }, { num: 5, den: 6, label: 'B' }] }), say: T('The greater fraction is farther from 0. ~ B is 5/6, ~ A is 2/6. ~ So 5/6 > 2/6.') },
      { kind: 'tool', tool: 'fline', cfg: { max: 1, parts: 4, allow: { parts: false }, readout: 'live' }, check: function (st) { return pt(st) === 3; }, example: { point: { num: 3, den: 4 } },
        diag: function () { return T('3/4 is 3 spaces from 0.'); }, say: T('Put the point at 3/4. ~ Is it farther from 0 than 1/4?'), done: T('3/4 is farther from 0, ~ so 3/4 > 1/4.') }
    ] };
  }
  function microWholes() {
    return { group: 'wholes', dim: 'concept', support: true, micro: true, microFor: ['different-wholes', 'whole-not-one'], screens: [
      { kind: 'talk', fig: { html: side([{ w: 120, f: { shape: 'circle', parts: 2, shaded: 1 }, lab: 'small' }, { w: 240, f: { shape: 'circle', parts: 2, shaded: 1 }, lab: 'big' }]) }, say: T('Half of a small pizza is less ~ than half of a big pizza. ~ To compare fractions, ~ the wholes must be the same size.') },
      { kind: 'choose', fig: { tool: 'fraction', cfg: { stack: [{ parts: 1, shaded: 1 }, { parts: 4, shaded: 4 }], partLabels: true } }, say: T('Same whole, ~ every part shaded. ~ Compare 4/4 ? 1.'), big: true, choices: SYM.slice(), ans: symAns([4, 4], [1, 1]), data: { aVal: 1, bVal: 1 },
        hint: T('Compare the two strips.'), right: T('Yes! ~ 4/4 = 1: ~ all the parts make the whole.') }
    ] };
  }

  /* ---------- transfer ---------- */
  function order(list, say, fig, k) { // choices: least to greatest, the reverse, and a muddle; the key is computed by sorting
    var up = list.slice().sort(function (p, q) { return val(p) - val(q); }), down = up.slice().reverse(), mud = [up[1], up[0], up[2]];
    var c = cyc([up, down, mud], k), txt = function (o) { return o.map(fs).join(',  '); };
    var ans = -1; c.choices.forEach(function (o, i) { if (o.every(function (f, j) { return j === 0 || val(o[j - 1]) < val(f); })) ans = i; });
    var sameTop = list.every(function (f) { return f[0] === list[0][0]; });
    return { group: 'order', claim: 'apply', kind: 'choose', choices: c.choices.map(txt), ans: ans, fig: { html: fig }, say: T(say),
      detect: function (i) { return i === c.at(1) ? [sameTop ? 'bigger-denominator' : 'reverse-rule'] : ['slip']; } };
  }
  function story(a, b, nameA, nameB, say, fig) {
    check(a, b);
    return { group: 'story', claim: 'apply', kind: 'choose', choices: [nameA, nameB, 'The same'], ans: symAns(a, b), data: { aVal: val(a), bVal: val(b) }, fig: { html: fig }, say: T(say),
      detect: function (i) { return [tagFor(a, b, i === 0, i === 1, i === 2)]; } };
  }

  /* ---------- more than one way (the Flexible dimension): compare by the numbers, then check on the number line ---------- */
  // a task from the helpers above used as a screen inside a twoways item (it takes the item's group, dim and claim)
  function flexScr(it, say) { delete it.group; delete it.dim; delete it.claim; delete it.support; if (say) it.say = say; return it; }
  // two screens, both scored: the symbol first (same top or same bottom), then the same comparison on the line
  function flexSymLine(a, b, parts) {
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      flexScr(sym('twoways', 'flexible', a, b)),
      flexScr(greaterPoint(a, b, parts), T('Now compare a second way. ~ Which is greater: ~ ' + fs(a) + ' or ' + fs(b) + '? ~ Put the point on it.'))
    ] };
  }
  // the line first, then the same comparison with a symbol
  function flexLineSym(a, b, parts) {
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      flexScr(greaterPoint(a, b, parts)),
      flexScr(sym('twoways', 'flexible', a, b), T('Now show it a second way. ~ Compare ' + fs(a) + ' ? ' + fs(b) + '. ~~ Choose the symbol.'))
    ] };
  }
  function flexSupport() {
    var it = sym('twoways', 'flexible', [2, 6], [5, 6], true); it.dim = 'flexible'; return it;
  }
  function microTwoWays() {
    return { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: lineFig({ parts: 8, points: [{ num: 3, den: 8, label: 'A' }, { num: 5, den: 8, label: 'B' }] }), say: T('Two ways to compare 3/8 and 5/8. ~ The numbers: ~ same size parts, ~ 5 is more than 3. ~ The line: ~ 5/8 is farther from 0. ~ Both say 5/8 > 3/8.') },
      { kind: 'tool', tool: 'fline', cfg: { max: 1, parts: 4, allow: { parts: false }, readout: 'live' }, check: function (st) { return pt(st) === 2; }, example: { point: { num: 2, den: 4 } },
        detect: function (st) { return pt(st) === 1 ? ['bigger-denominator'] : ['slip']; },
        diag: function () { return T('1/2 is halfway from 0 to 1.'); }, say: T('1/2 or 1/4: ~ which is greater? ~ Put the point on 1/2 ~ and look.'), done: T('1/2 is farther from 0, ~ so 1/2 > 1/4.') }
    ] };
  }

  G23.module({
    id: 'fr-compare', title: 'Comparing fractions', grade: '3', strand: 'Fractions', icon: '🍕', retainGroups: ['samenum', 'samedenom', 'wholes'],
    claims: {
      'same-denom': 'Compares fractions with the same denominator: more parts of the same size is more (5/8 > 3/8)',
      'same-num': 'Compares fractions with the same numerator: more parts in the whole means smaller parts (2/3 > 2/6)',
      'model': 'Shows a comparison with fraction strips or a number line',
      'symbols': 'Records comparisons with >, < and =',
      'same-whole': 'Checks that both fractions are of the same whole before comparing, and knows 4/4 = 1',
      'justify': 'Explains why a comparison is right or wrong by the size and number of the parts',
      'apply': 'Orders fractions and compares them in new situations',
      'flexible': 'Compares fractions more than one way: by the numbers (same top or same bottom) and on the number line'
    },
    misconceptions: {
      'bigger-denominator': { label: 'Thinks a bigger denominator means a bigger fraction (1/6 > 1/3)', foundational: true, warmup: 'fr-bigger-bottom' },
      'top-only': { label: 'Compares only the numerators (says 2/3 = 2/5 because the tops match)', warmup: 'fr-bigger-bottom' },
      'bottom-only': { label: 'Compares only the denominators (says 3/8 = 5/8 because the bottoms match)', warmup: 'fr-same-pieces' },
      'reverse-rule': { label: 'Over-uses "bigger number, smaller piece": says 3/8 > 5/8', warmup: 'fr-same-pieces' },
      'different-wholes': { label: 'Compares fractions of different-sized wholes (half of a small pizza = half of a big one)', foundational: true, warmup: 'fr-same-whole' },
      'whole-not-one': { label: 'Thinks 4/4 is not equal to 1', warmup: 'fr-whole-one' }
    },
    probes: {
      'bigger-denominator': { confirm: [0],
        screen: { kind: 'choose', say: T('Quick question. ~ One pizza is cut into 8 equal slices. ~ The same size pizza is cut into 4. ~~ Which slices are bigger?'), choices: ['The 8 slices: 8 is more', 'The 4 slices', 'They are the same size'], ans: 1 } },
      'top-only': { confirm: [0], alt: { 2: 'bigger-denominator' },
        screen: { kind: 'choose', say: T('Quick question. ~ Is 2/3 of a strip the same amount as 2/5 of the same strip?'), choices: ['Yes: both are 2 parts', 'No: thirds are bigger, so 2/3 is more', 'No: 2/5 is more'], ans: 1 } },
      'bottom-only': { confirm: [0], alt: { 2: 'reverse-rule' },
        screen: { kind: 'choose', say: T('Quick question. ~ Is 3/8 of a pizza the same amount as 5/8 of the same pizza?'), choices: ['Yes: both are eighths', 'No: 5/8 is more', 'No: 3/8 is more'], ans: 1 } },
      'reverse-rule': { confirm: [0], alt: { 2: 'bottom-only' },
        screen: { kind: 'choose', say: T('Quick question. ~ 3 slices or 5 slices, ~ all the same size. ~~ Which is more pizza?'), choices: ['3 slices', '5 slices', 'The same'], ans: 1 } },
      'different-wholes': { confirm: [0],
        screen: { kind: 'choose', say: T('Quick question. ~ Omar ate 1/2 of a small pizza. ~ Lina ate 1/2 of a big pizza. ~~ Did they eat the same amount?'), choices: ['Yes: 1/2 is always the same', 'No: the pizzas are different sizes'], ans: 1 } },
      'whole-not-one': { confirm: [0, 2],
        screen: { kind: 'choose', say: T('Quick question. ~ A cake is cut into 6 equal pieces. ~ The family eats all 6. ~~ How much cake is that?'), choices: ['More than 1 cake', 'Exactly 1 whole cake', 'Less than 1 cake'], ans: 1 } }
    },
    warmups: {
      'fr-bigger-bottom': { title: 'Which is bigger: 1/6 or 1/3?', skill: 'fr-compare',
        demo: { tool: 'fraction', cfg: { stack: [3, 6], partLabels: true, readout: 'live' } },
        launch: 'Write 1/6 and 1/3. Say: "Yousef says 1/6 is bigger, because 6 is bigger than 3." Thumbs up if you agree, down if not.',
        steps: ['Take votes before shading.', 'Shade one part of each strip. Ask which shaded part is longer: the third.', 'Now shade 2 parts of each: 2/3 and 2/6. Same top number, so the bigger parts win.'],
        talk: ['Why does cutting into more parts make each part smaller?', 'Is 2/3 the same amount as 2/5? How do you know?'],
        listen: 'Listen for "more parts means smaller parts". "1/6 because 6 is bigger" or "2/3 = 2/5 because both are 2" means the student is reading the numbers as whole numbers.' },
      'fr-same-pieces': { title: 'Same-size pieces: count them', skill: 'fr-compare',
        demo: { tool: 'fraction', cfg: { stack: [8, 8], partLabels: true, readout: 'live' } },
        launch: 'Write 3/8 and 5/8. Say: "Ji-woo says 3/8 is bigger, because smaller numbers mean bigger pieces." Who agrees?',
        steps: ['Shade 3/8 on the top strip and 5/8 on the bottom.', 'Point out the pieces are all eighths: the same size.', 'Write 5/8 > 3/8. Repeat with 2/6 and 4/6.'],
        talk: ['When does a bigger number mean smaller pieces? When does it mean more pieces?', 'Which is greater, 7/8 or 4/8? Explain without a picture.'],
        listen: 'Listen for students checking first whether the tops or the bottoms match. Students who say 3/8 > 5/8 are using the "bigger bottom, smaller piece" idea on the top number.' },
      'fr-same-whole': { title: 'Is half always the same?', skill: 'fr-compare',
        demo: { tool: 'fraction', cfg: { shape: 'circle', parts: 2, shaded: 1, readout: 'live' } },
        launch: 'Draw a small pizza and a big pizza, each cut in half. Ask: "Omar ate half of the small one. Lina ate half of the big one. Did they eat the same?"',
        steps: ['Let pairs argue for 30 seconds.', 'Show that both are 1/2, but the halves are different sizes.', 'Agree a class rule: we only compare fractions of the same whole.'],
        talk: ['When could 1/4 be more than 1/2?', 'Why do we draw strips the same length when we compare?'],
        listen: 'Listen for "it depends on the size of the whole". Students who say "1/2 is always the same" are ignoring the whole.' },
      'fr-whole-one': { title: 'How many fourths make 1?', skill: 'fr-equiv',
        demo: { tool: 'fraction', cfg: { stack: [{ parts: 1, shaded: 1, lock: true }, { parts: 4 }], partLabels: true, readout: 'live' } },
        launch: 'Show a whole strip and a strip in fourths. Ask: "Sofia says 4/4 is more than 1, because 4 is bigger than 1. Is she right?"',
        steps: ['Shade the fourths one at a time, counting 1/4, 2/4, 3/4, 4/4.', 'Compare with the whole strip: 4/4 = 1.', 'Draw 3 uncut flatbreads and write 3 = 3/1. Ask how 3/1 and 3/3 are different.'],
        talk: ['What does the bottom number tell us? What does the top number tell us?', 'Name 1 whole with eighths. Name 2 wholes with halves.'],
        listen: 'Listen for "all the parts make the whole". Students who say 3/3 = 3 are reading the top number as the number of wholes.' }
    },
    fb: {
      right: [T('Yes! ~ That\'s it.'), T('You got it!'), T('Well done!')],
      tryAgain: T('Not quite. ~ Have another try.'),
      onePlace: T('Try one step at a time.'),
      reveal: T('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: T('Not this time. ~ Here is the answer. ~ Next, ~ let\'s look at it together.'),
      showMe: T('Here is one way. ~ Take a look.'),
      slip: T('That looks like a small slip. ~ Here is the answer. ~ Let\'s try another one.'),
      reversed: T('Check which fraction comes first.'), packOnes: T('Check the ones.'), packTens: T('Check the tens.'),
      checkH: T('Check the hundreds.'), checkT: T('Check the tens.'), checkO: T('Check the ones.'), zeroTens: T('The tens digit is zero.'), zeroOnes: T('The ones digit is zero.'),
      dialHint: T('Not quite. ~ Think about the size of the parts.'),
      solveHint: T('Not quite. ~ Picture the strips to help.'),
      'hint_bigger-denominator': T('More parts in the whole means smaller parts.'),
      'hint_reverse-rule': T('The parts are the same size. ~ Which has more of them?'),
      switchAsk: T('Yes! ~ Now show it a different way.'), switchAskTool: T('Yes! ~ Now show it with a tool.'), switchDifferent: T('Try a different way.'), switchLand: T('Use the tool to reach the answer, ~ then check.'), switchDone: T('Two different ways!'),
      howAsk: T('You did it without a tool! ~ How did you work it out?'), howThanks: T('Thank you for telling me how you did it.'),
      sameWay: T('You already found that way.'), anotherWay: T('Another way! ~ Keep going.'),
      noteTry: T('Try another word.'), notesDone: T('Your notes are complete! ~ You wrote them yourself.'),
      probeThanks: T('Thank you! ~ That helps me understand your thinking.'),
      finished: T('You did it! ~ Look at everything you can do.'),
      timeUp: T('Time is up for today! ~ Your work is saved. ~ Look at what you showed.'),
      retainIntro: T('Welcome back! ~ Let\'s see what you remember. ~ Just a few questions.')
    },
    parts: [
      /* 1. challenge: who ate more of the class pizza? */
      { key: 'challenge', screens: [
        { kind: 'choose', predict: true, fig: { html: shop('<span class="pv-ico">🍕</span>Faisal<b>' + fr(1, 3) + '</b>', '<span class="pv-ico">🍕</span>Reem<b>' + fr(1, 4) + '</b>') },
          say: T('Pizza party in class! ~ Faisal eats 1/3 of a pizza. ~ Reem eats 1/4 of the same size pizza. ~~ Who eats more?'), choices: ['Faisal', 'Reem', 'The same'], after: T('Let\'s cut the pizzas and see.') },
        { kind: 'talk', fig: { html: side([{ w: 200, f: { shape: 'circle', parts: 3, shaded: 1 }, lab: 'Faisal ' + fr(1, 3) }, { w: 200, f: { shape: 'circle', parts: 4, shaded: 1 }, lab: 'Reem ' + fr(1, 4) }]) },
          say: T('Faisal eats more. ~ Thirds are bigger slices than fourths, ~ even though 3 is less than 4.') }
      ] },

      /* 2. explore: shade one third and one fourth */
      { key: 'explore', screens: [
        { kind: 'tool', tool: 'fraction', cfg: { stack: [{ parts: 3 }, { parts: 4 }], partLabels: true, readout: 'live' }, example: { strips: [{ shaded: 1 }, { shaded: 1 }] },
          goal: function (st) { return !!(st && st.strips) && st.strips[0].count === 1 && st.strips[1].count === 1; },
          say: T('Tap to shade 1 part of each strip. ~ Which part is bigger?'), goalSay: T('1/3 is longer than 1/4. ~ Fewer parts, ~ bigger parts.') }
      ] },

      /* 3. discover: predict, a fraction wall, always/sometimes/never */
      { key: 'discover', screens: [
        { kind: 'choose', predict: true, fig: { html: cmpFig([1, 8], [1, 4]) }, say: T('1/8 or 1/4 of the same strip. ~~ Which is bigger?'), choices: [fr(1, 8), fr(1, 4), 'The same'], after: T('Let\'s build a fraction wall.') },
        { kind: 'tool', tool: 'fraction', cfg: { stack: [2, 3, 4, 6, 8], partLabels: true, readout: 'live' }, example: { strips: [{ shaded: 1 }, { shaded: 1 }, { shaded: 1 }, { shaded: 1 }, { shaded: 1 }] },
          goal: function (st) { return !!(st && st.strips) && st.strips.every(function (r) { return r.count === 1; }); },
          say: T('Shade 1 part on every strip.'), goalSay: T('More parts, ~ smaller parts. ~ 1/8 is the smallest. ~ 1/2 is the biggest.') },
        { kind: 'choose', ev: 'visual', claim: 'same-num', fig: { tool: 'fraction', cfg: { stack: [{ parts: 2, shaded: 1 }, { parts: 4, shaded: 1 }, { parts: 8, shaded: 1 }], partLabels: true } },
          say: T('Always, sometimes or never? ~ When the same whole is cut into more equal parts, ~ each part is smaller.'), choices: ['Always', 'Sometimes', 'Never'], ans: 0,
          hint: T('Look at the wall.'), right: T('Always! ~ More equal parts of the same whole ~ means smaller parts.'), note: 'Cut the same whole into more equal parts, and each part gets [smaller|bigger|the same].' }
      ] },

      /* 4. notes: symbols, same bottom, same top, the same whole */
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'talk', ev: null, fig: { html: '<div class="pv-shop"><div><b>&gt;</b><small>أكبر من · greater than</small></div><div><b>&lt;</b><small>أصغر من · less than</small></div><div><b>=</b><small>يساوي · equal to</small></div></div>' },
          say: T('We compare with symbols. ~ This one means greater than. ~ This one means less than. ~ The open side faces the greater number.'), note: 'The open side of &gt; and &lt; faces the [greater|smaller|first] number.' },
        { kind: 'tool', tool: 'fraction', claim: 'same-denom', cfg: { stack: [{ parts: 8, shaded: 3, lock: true }, { parts: 8 }], partLabels: true, readout: 'live' }, check: function (st) { var b = strip2(st); return !!b && b.count === 5 && b.fromLeft; }, example: { strips: [{}, { shaded: 5 }] },
          diag: function () { return T('Shade 5 eighths, ~ from the left.'); }, say: T('The top strip shows 3/8. ~ Shade 5/8 on the bottom strip.'), done: T('The same size pieces, ~ and more of them. ~ 5/8 > 3/8.'),
          note: 'Same denominator: more parts shaded means [more|less|the same].' },
        { kind: 'tool', tool: 'fraction', claim: 'same-num', cfg: { stack: [{ parts: 3, shaded: 2, lock: true }, { parts: 6 }], partLabels: true, readout: 'live' }, check: function (st) { var b = strip2(st); return !!b && b.count === 2 && b.fromLeft; }, example: { strips: [{}, { shaded: 2 }] },
          diag: function () { return T('Shade 2 sixths, ~ from the left.'); }, say: T('The top strip shows 2/3. ~ Shade 2/6 on the bottom strip.'), done: T('The same number of pieces, ~ but sixths are smaller. ~ 2/6 < 2/3.'),
          note: 'Same numerator: more parts in the whole means [smaller|bigger|the same] parts.' },
        { kind: 'choose', claim: 'symbols', big: true, fig: { html: cmpFig([3, 4], [3, 8]) }, say: T('Compare 3/4 ? 3/8. ~~ Choose the symbol.'), choices: SYM.slice(), ans: symAns([3, 4], [3, 8]), data: { aVal: 3 / 4, bVal: 3 / 8 },
          hint: T('Fourths are bigger than eighths.'), right: T('Yes! ~ 3/4 > 3/8.'), note: '3/4 &gt; 3/8 says 3/4 is [greater than|less than|equal to] 3/8.' },
        { kind: 'choose', claim: 'same-whole', fig: { html: side([{ w: 120, f: { shape: 'circle', parts: 2, shaded: 1 }, lab: 'Omar' }, { w: 240, f: { shape: 'circle', parts: 2, shaded: 1 }, lab: 'Lina' }]) },
          say: T('Omar ate 1/2 of a small pizza. ~ Lina ate 1/2 of a big pizza. ~~ Did they eat the same?'), choices: ['Yes: both ate 1/2', 'No: Lina\'s pizza is bigger'], ans: 1,
          hint: T('Look at the size of each pizza.'), right: T('Right! ~ Halves of different wholes ~ are different amounts.'), note: 'We compare fractions of the [same whole|same colour|biggest pizza].' },
        { kind: 'mynotes', ev: null, say: T('Now write your notes. ~ Tap the missing word in each one.') }
      ] },

      /* 5. guided: decide what to compare, then do it; find the mistake; the same whole */
      { key: 'guided', groups: ['samedenom', 'samenum', 'mistake', 'wholes'], bank: [
        { group: 'samedenom', dim: 'procedure', claim: 'same-denom', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: cmpFig([3, 6], [5, 6]) }, say: T('3/6 and 5/6. ~~ What is the same?'), choices: ['The size of the parts', 'The number of parts shaded'], ans: 0,
            hint: T('Look at the bottom numbers.'), right: T('Yes! ~ Both are sixths, ~ so we count the parts.') },
          { kind: 'tool', ev: 'guided', tool: 'fraction', cfg: { stack: [{ parts: 6, shaded: 3, lock: true }, { parts: 6 }], partLabels: true, readout: 'live' }, check: function (st) { var b = strip2(st); return !!b && b.count === 5; }, example: { strips: [{}, { shaded: 5 }] },
            diag: function () { return T('Shade 5 sixths.'); }, say: T('Shade 5/6 on the bottom strip.') },
          { kind: 'choose', ev: 'guided', big: true, fig: { html: cmpFig([3, 6], [5, 6]) }, say: T('Compare 3/6 ? 5/6.'), choices: SYM.slice(), ans: symAns([3, 6], [5, 6]), data: { aVal: 3 / 6, bVal: 5 / 6 },
            hint: T('Which has more sixths?'), right: T('Yes! ~ 3/6 < 5/6.') }
        ] },
        { group: 'samedenom', dim: 'procedure', claim: 'same-denom', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: cmpFig([7, 8], [4, 8]) }, say: T('7/8 and 4/8. ~~ What should we compare?'), choices: ['The top numbers: 7 and 4', 'The bottom numbers: 8 and 8'], ans: 0,
            hint: T('The pieces are the same size.'), right: T('Yes! ~ Same-size pieces, ~ so count them.') },
          { kind: 'choose', ev: 'guided', big: true, fig: { html: cmpFig([7, 8], [4, 8]) }, say: T('Compare 7/8 ? 4/8.'), choices: SYM.slice(), ans: symAns([7, 8], [4, 8]), data: { aVal: 7 / 8, bVal: 4 / 8 },
            hint: T('7 eighths or 4 eighths?'), right: T('Yes! ~ 7/8 > 4/8.') }
        ] },
        { group: 'samenum', dim: 'procedure', claim: 'same-num', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: cmpFig([2, 4], [2, 8]) }, say: T('2/4 and 2/8. ~~ Which parts are bigger?'), choices: ['Fourths', 'Eighths', 'The same'], ans: 0,
            hint: T('Which whole is cut into fewer parts?'), right: T('Yes! ~ Fourths are bigger than eighths.') },
          { kind: 'tool', ev: 'guided', tool: 'fraction', cfg: { stack: [{ parts: 4, shaded: 2, lock: true }, { parts: 8 }], partLabels: true, readout: 'live' }, check: function (st) { var b = strip2(st); return !!b && b.count === 2 && b.fromLeft; }, example: { strips: [{}, { shaded: 2 }] },
            diag: function () { return T('Shade 2 eighths, ~ from the left.'); }, say: T('Shade 2/8 on the bottom strip.') },
          { kind: 'choose', ev: 'guided', big: true, fig: { html: cmpFig([2, 4], [2, 8]) }, say: T('Compare 2/4 ? 2/8.'), choices: SYM.slice(), ans: symAns([2, 4], [2, 8]), data: { aVal: 2 / 4, bVal: 2 / 8 },
            hint: T('2 big parts or 2 small parts?'), right: T('Yes! ~ 2/4 > 2/8.') }
        ] },
        { group: 'samenum', dim: 'procedure', claim: 'same-num', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: cmpFig([1, 3], [1, 5]) }, say: T('1/3 and 1/5. ~~ What should we think about?'), choices: ['The size of the parts', 'Which bottom number is bigger'], ans: 0,
            hint: T('The top numbers match.'), right: T('Yes! ~ Same top number, ~ so compare the size of the parts.') },
          { kind: 'choose', ev: 'guided', big: true, fig: { html: cmpFig([1, 3], [1, 5]) }, say: T('Compare 1/3 ? 1/5.'), choices: SYM.slice(), ans: symAns([1, 3], [1, 5]), data: { aVal: 1 / 3, bVal: 1 / 5 },
            hint: T('Thirds or fifths: which is bigger?'), right: T('Yes! ~ 1/3 > 1/5.') }
        ] },
        { group: 'mistake', dim: 'concept', claim: 'justify', screens: [
          { kind: 'choose', ev: 'guided', fig: stack([{ parts: 6, shaded: 1 }, { parts: 3, shaded: 1 }], false), say: T('Yousef says 1/6 > 1/3, ~ because 6 is bigger than 3. ~~ Is he right?'), choices: ['Yes', 'No: 1/6 is shorter'], ans: 1,
            hint: T('Compare the shaded parts.'), right: T('Right! ~ 1/6 < 1/3.') },
          { kind: 'choose', ev: 'guided', say: T('Why is 1/6 less?'), choices: ['More parts means smaller parts', '6 is bigger than 3', 'Sixths are longer'], ans: 0,
            hint: T('What happens when the whole is cut into more parts?'), right: T('Yes! ~ 6 parts of the same whole are smaller than 3.') }
        ] },
        { group: 'mistake', dim: 'concept', claim: 'justify', screens: [
          { kind: 'choose', ev: 'guided', fig: stack([{ parts: 8, shaded: 3 }, { parts: 8, shaded: 5 }], false), say: T('Ji-woo says 3/8 = 5/8, ~ because both are eighths. ~~ Is she right?'), choices: ['Yes', 'No: 5/8 has more eighths'], ans: 1,
            hint: T('Count the shaded eighths.'), right: T('Right! ~ Same-size pieces, ~ but 5 is more than 3.') },
          { kind: 'choose', ev: 'guided', big: true, fig: { html: cmpFig([3, 8], [5, 8]) }, say: T('So compare 3/8 ? 5/8.'), choices: SYM.slice(), ans: symAns([3, 8], [5, 8]), data: { aVal: 3 / 8, bVal: 5 / 8 },
            hint: T('Which has fewer eighths?'), right: T('Yes! ~ 3/8 < 5/8.') }
        ] },
        { group: 'wholes', dim: 'concept', claim: 'same-whole', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: side([{ w: 120, f: { shape: 'rect', parts: 4, shaded: 1 }, lab: 'small tray' }, { w: 240, f: { shape: 'rect', parts: 4, shaded: 1 }, lab: 'big tray' }]) },
            say: T('Daniel says 1/4 of the small kabsa tray ~ is the same as 1/4 of the big tray. ~~ Is he right?', 'Daniel says one fourth of the small KAB-sa tray ~ is the same as one fourth of the big tray. ~~ Is he right?'), choices: ['Yes: both are 1/4', 'No: the trays are different sizes'], ans: 1,
            hint: T('Look at the size of each tray.'), right: T('Right! ~ 1/4 of the big tray is more.') },
          { kind: 'choose', ev: 'guided', say: T('To compare fractions fairly, ~ what do we need?'), choices: ['The same whole', 'The same colour', 'Bigger numbers'], ans: 0,
            hint: T('Think about the trays.'), right: T('Yes! ~ Fractions of the same whole.') }
        ] },
        { group: 'wholes', dim: 'concept', claim: 'same-whole', screens: [
          { kind: 'choose', ev: 'guided', fig: { tool: 'fraction', cfg: { stack: [{ parts: 1, shaded: 1 }, { parts: 6, shaded: 6 }], partLabels: true } }, say: T('Arjun says 6/6 < 1, ~ because 6/6 is only pieces. ~~ Is he right?'), choices: ['Yes', 'No: 6/6 is the whole strip'], ans: 1,
            hint: T('Compare the two strips.'), right: T('Right! ~ All 6 sixths make the whole.') },
          { kind: 'choose', ev: 'guided', big: true, fig: { html: cmpFig([6, 6], [1, 1]) }, say: T('So compare 6/6 ? 1.'), choices: SYM.slice(), ans: symAns([6, 6], [1, 1]), data: { aVal: 1, bVal: 1 },
            hint: T('The whole strip is 1.'), right: T('Yes! ~ 6/6 = 1.') }
        ] }
      ] },

      /* 6. on my own: five kinds; a miss brings a follow-up, a lesson and a fresh try */
      { key: 'own', ev: 'independent', adaptive: true, groups: ['samenum', 'samedenom', 'strips', 'line', 'wholes', 'twoways'], bank: [
        sym('samenum', 'same-num', [1, 3], [1, 6]), sym('samenum', 'same-num', [2, 8], [2, 4]), sym('samenum', 'same-num', [3, 4], [3, 6]), sym('samenum', 'same-num', [1, 8], [1, 2]), sym('samenum', 'same-num', [1, 4], [1, 2], true), microTop(),
        sym('samedenom', 'same-denom', [3, 8], [5, 8]), sym('samedenom', 'same-denom', [5, 6], [2, 6]), sym('samedenom', 'same-denom', [2, 4], [3, 4]), sym('samedenom', 'same-denom', [7, 8], [4, 8]), sym('samedenom', 'same-denom', [2, 6], [4, 6], true), microBottom(),
        sameTopTool(2, 4, 'less'), sameBottomTool(3, 8, 'more'), sameTopTool(1, 4, 'more'), sameBottomTool(4, 6, 'less'), sameTopTool(2, 3, 'less', true), microStrips(),
        greaterPoint([2, 6], [5, 6], 6), greaterPoint([3, 8], [3, 4], 8), greaterPoint([1, 2], [1, 4], 4), greaterPoint([7, 8], [4, 8], 8), greaterPoint([1, 3], [2, 3], 3, true), microLine(),
        wholesItem('Omar', 'Lina', [1, 2], 'pizza', 0), wholesRule(1), sym('wholes', 'same-whole', [4, 4], [1, 1]), wholesItem('Sofia', 'Mateo', [1, 3], 'cake', 2), wholesItem('Noura', 'Yousef', [1, 4], 'flatbread', 1, true), microWholes(),
        flexSymLine([3, 8], [5, 8], 8), flexSymLine([2, 3], [2, 6], 6), flexLineSym([5, 6], [3, 6], 6), flexLineSym([1, 4], [1, 2], 4),
        flexSupport(), microTwoWays()
      ] },

      /* 7. transfer: new settings, new kinds of task (put three in order; a distance story) */
      { key: 'transfer', ev: 'transfer', groups: ['order', 'story'], bank: [
        order([[1, 2], [1, 8], [1, 4]], 'Ribbons in a Tokyo craft shop: ~ 1/2, ~ 1/8 ~ and 1/4 metre long. ~~ Which order goes from shortest to longest?', '<div class="pv-words">🎀 ' + fr(1, 2) + ' &nbsp; ' + fr(1, 8) + ' &nbsp; ' + fr(1, 4) + ' metre</div>', 1),
        order([[5, 8], [2, 8], [7, 8]], 'Mateo\'s class in Mexico City paints 5/8, ~ 2/8 ~ and 7/8 ~ of three same-size walls. ~~ Which order goes from least to greatest?', '<div class="pv-words">🎨 ' + fr(5, 8) + ' &nbsp; ' + fr(2, 8) + ' &nbsp; ' + fr(7, 8) + '</div>', 2),
        story([2, 3], [2, 5], 'Amara', 'Daniel', 'In Nairobi, ~ Amara walks 2/3 of a kilometre to school. ~ Daniel walks 2/5 of a kilometre. ~~ Who walks farther?', shop('<span class="pv-ico">🚶🏾‍♀️</span>Amara<b>' + fr(2, 3) + '</b>km', '<span class="pv-ico">🚶🏽</span>Daniel<b>' + fr(2, 5) + '</b>km')),
        story([1, 4], [3, 4], 'Omar', 'Reem', 'On a desert camping trip, ~ Omar drinks 1/4 of his water bottle. ~ Reem drinks 3/4 of the same size bottle. ~~ Who drinks more?', shop('<span class="pv-ico">💧</span>Omar<b>' + fr(1, 4) + '</b>', '<span class="pv-ico">💧</span>Reem<b>' + fr(3, 4) + '</b>'))
      ] }
    ]
  });
})();
