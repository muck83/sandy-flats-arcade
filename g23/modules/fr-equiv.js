/* Module: Same amount, different names (fr-equiv, Grade 3, 3.NF.3a–c), built for AISR Grade 3 Unit 4, "Fractions on a
   Number Line" (21 March to 22 April 2027), after fr-line.
   Tools: C2 fraction strips (a fixed reference strip above a strip the student re-cuts and shades, with a dashed guide
   where the reference shading ends), the fraction number line (re-cut the spaces: the point keeps its place and gets a
   new name), and still strips, circles and lines. Whole numbers are written as fractions (3 = 3/1 = 6/2, 1 = 4/4).
   The detective separates: adding the same number to the top and the bottom (2/3 → 3/4), counting shaded parts but
   not their size (2/3 = 2/6), "bigger numbers mean more" (2/4 > 1/2), thinking 4/4 is not 1, mixing up 3/3 and 3/1,
   and counting tick marks instead of spaces on the line.
   Contexts: two Riyadh families sharing same-sized date cakes, flatbread, kabsa trays, the walk to the Boulevard;
   a kitchen in Mexico City, a rice cooker in Seoul and a relay race in Nairobi for transfer.
   Every answer is computed from its numbers and re-derived by g23/tools/validate.js. */
(function () {
  var S = G23.S;
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  var ORD = { 2: ['half', 'halves'], 3: ['third', 'thirds'], 4: ['fourth', 'fourths'], 5: ['fifth', 'fifths'], 6: ['sixth', 'sixths'], 8: ['eighth', 'eighths'], 9: ['ninth', 'ninths'], 10: ['tenth', 'tenths'], 12: ['twelfth', 'twelfths'] };
  function words(n) { var r = n % 100; return r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : ''); }
  function fw(n, d) { if (d === 1) return words(n) + ' over one'; var o = ORD[d]; return words(n) + ' ' + (n === 1 ? o[0] : o[1]); }
  function ords(d) { return ORD[d][1]; }
  // the spoken form of a caption: fractions, symbols and numbers in words (American spelling), names respelled
  function spoken(cap) {
    return cap.replace(/kabsa/g, 'KAB-sa')
      .replace(/\?\/(\d+)/g, function (m, d) { return 'how many ' + ords(+d); })
      .replace(/(\d+)\/\?/g, function (m, n) { return words(+n) + ' over what number'; })
      .replace(/(\d+)\/(\d+)/g, function (m, n, d) { return fw(+n, +d); })
      .replace(/ = /g, ' equals ').replace(/ > /g, ' is greater than ').replace(/ < /g, ' is less than ')
      .replace(/\d+/g, function (n) { return words(+n); }).replace(/ {2,}/g, ' ').trim().replace(/(^|[.!?] ~* *)([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); });
  }
  function T(cap, sp) { var s = sp || spoken(cap); return s === cap ? S(cap) : S(cap, s); }
  function fr(n, d) { return '<span class="fr-frac"><b>' + n + '</b><i>' + d + '</i></span>'; }
  function fs(n, d) { return n + '/' + d; }
  function same(a, b) { return a[0] * b[1] === b[0] * a[1]; }
  // the right choice is computed: exactly one listed fraction must equal the target
  function eqIndex(list, t) { var hit = []; list.forEach(function (f, i) { if (same(f, t)) hit.push(i); }); if (hit.length !== 1) throw new Error('fr-equiv: ' + hit.length + ' choices equal ' + t.join('/')); return hit[0]; }
  function cyc(list, k) { var n = list.length, out = []; for (var i = 0; i < n; i++) out.push(list[(i - k + n * 3) % n]); return { choices: out, ans: k % n, at: function (j) { return (k + j) % n; } }; }
  function mult(d) { var o = []; for (var m = d; m <= 12; m += d) o.push(m); return o; }
  function scale(n, d, to) { var x = n * to / d; if (x % 1) throw new Error('fr-equiv: ' + n + '/' + d + ' has no ' + ords(to) + ' name'); return x; }
  // still pictures (fractions.js loads before the module in the browser; the validator has no DOM, so guard)
  function FF(o) { return window.G23Fig && G23Fig.fraction ? G23Fig.fraction(o) : ''; }
  function side(list) { // shapes side by side, each with a short label under it
    return '<div style="display:flex;gap:16px;justify-content:center;align-items:flex-end;flex-wrap:wrap">' + list.map(function (x) {
      return '<div style="text-align:center;width:' + (x.w || 190) + 'px">' + FF(Object.assign({ width: x.w || 190 }, x.f)) + (x.lab ? '<div style="font-weight:900;font-size:18px;margin-top:4px">' + x.lab + '</div>' : '') + '</div>';
    }).join('') + '</div>';
  }
  function eqFig(a, b) { return '<div class="g23-eq">' + a + ' = ' + b + '</div>'; }
  function stack(rows, guide) { return { tool: 'fraction', cfg: { stack: rows, guide: guide !== false, partLabels: true } }; }
  function lineFig(o) { return { tool: 'fline', cfg: Object.assign({ max: 1 }, o) }; }
  function strip2(st) { return st && st.strips && st.strips[1] ? st.strips[1] : null; }
  function pt(st) { return st && st.point && typeof st.point.num === 'number' ? st.point.num : null; }

  /* ---------- on my own ---------- */
  // name: which fraction equals n/d? (right, add-the-same, same top only)
  function nameItem(n, d, m, k, support) {
    var to = d * m, list = [[n * m, to], [n + to - d, to], [n, to]], c = cyc(list, k);
    var it = { group: 'name', dim: 'concept', claim: 'equiv-explain', kind: 'choose', big: true, choices: c.choices.map(function (f) { return fr(f[0], f[1]); }), ans: eqIndex(c.choices, [n, d]),
      say: T('Which fraction is equal to ' + fs(n, d) + '?'),
      detect: function (i) { return i === c.at(1) ? ['add-same'] : i === c.at(2) ? ['part-size'] : ['slip']; } };
    if (c.ans !== it.ans) throw new Error('fr-equiv: name key');
    if (support) { it.support = true; it.fig = stack([{ parts: d, shaded: n }, { parts: to, shaded: 0 }]); it.say = T('Use the strips. ~ The bottom strip is cut in ' + ords(to) + '. ~ Which fraction is equal to ' + fs(n, d) + '?'); }
    return it;
  }
  function biggerItem(n, d, m, thing, k) { // same amount, bigger numbers
    var list = ['They are the same', fs(n * m, d * m) + ' is more', fs(n, d) + ' is more'], c = cyc(list, k);
    if (!same([n, d], [n * m, d * m])) throw new Error('fr-equiv: not equal');
    return { group: 'name', dim: 'concept', claim: 'equiv-explain', kind: 'choose', choices: c.choices, ans: c.ans,
      say: T('Reem ate ' + fs(n, d) + ' of a ' + thing + '. ~ Yousef ate ' + fs(n * m, d * m) + ' of the same ' + thing + '. ~~ Who ate more?'),
      detect: function (i) { return i === c.at(1) ? ['bigger-numbers'] : ['slip']; } };
  }
  // strip: re-cut the bottom strip and shade the same length as the fixed top strip
  function stripCfg(n, d, live) { return { stack: [{ parts: d, shaded: n, lock: true }, { parts: d, change: true }], denoms: mult(d), partLabels: true, readout: live ? 'live' : 'hidden' }; }
  function stripDetect(n, d, to) {
    return function (st) { var b = strip2(st); if (!b) return ['slip']; if (b.parts === to && b.count === n + to - d) return ['add-same']; if (b.parts === to && b.count === n && n !== scale(n, d, to)) return ['part-size']; return ['slip']; };
  }
  function stripDiag(to) {
    return function (st) { var b = strip2(st); if (!b || b.parts !== to) return T('First cut the bottom strip into ' + ords(to) + '.'); if (!b.fromLeft) return T('Shade from the left, ~ up to the red line.'); return T('Look at the red line. ~ Does your shading stop there?'); };
  }
  function stripItem(n, d, to, support) {
    var x = scale(n, d, to);
    var it = { group: 'strip', dim: 'procedure', claim: 'equiv-model', kind: 'tool', tool: 'fraction', cfg: stripCfg(n, d, support),
      check: function (st) { var b = strip2(st); return !!b && b.parts === to && b.count === x && b.fromLeft; }, example: { strips: [{}, { parts: to, shaded: x }] },
      detect: stripDetect(n, d, to), diag: stripDiag(to),
      say: T('The top strip shows ' + fs(n, d) + '. ~ Make the same amount ~ with ' + ords(to) + '.') };
    if (support) { it.support = true; it.say = T('Press + to cut the bottom strip into ' + ords(to) + '. ~ Then shade up to the red line.'); }
    return it;
  }
  function stripOpen(n, d) { // more than one right answer: any other name for n/d
    return { group: 'strip', dim: 'flexible', claim: 'equiv-model', kind: 'tool', tool: 'fraction', cfg: stripCfg(n, d, false),
      check: function (st) { var b = strip2(st); return !!b && b.parts !== d && b.count * d === n * b.parts && b.fromLeft; }, example: { strips: [{}, { parts: d * 2, shaded: n * 2 }] },
      detect: function (st) { var b = strip2(st); if (!b) return ['slip']; if (b.parts !== d && b.count === n) return ['part-size']; if (b.parts !== d && b.count === n + b.parts - d) return ['add-same']; return ['slip']; },
      diag: function (st) { var b = strip2(st); if (!b || b.parts === d) return T('Cut the bottom strip a new way first.'); return T('Shade from the left, ~ up to the red line.'); },
      say: T('Find another name for ' + fs(n, d) + '. ~ Cut the bottom strip, ~ then shade the same length.') };
  }
  // line: the line is cut into new spaces; put the point at n/d
  function lineItem(n, d, to, support) {
    var x = scale(n, d, to);
    var it = { group: 'line', dim: 'procedure', claim: 'equiv-line', kind: 'tool', tool: 'fline', cfg: { max: 1, parts: to, allow: { parts: false }, readout: 'hidden', strip: !!support, labels: support ? 'all' : 'wholes' },
      check: function (st) { var k = pt(st); return k !== null && st.parts === to && k === x; }, example: { point: { num: x, den: to } },
      detect: function (st) { var k = pt(st); if (k === null) return ['slip']; if (k === n + to - d) return ['add-same']; if (k === n) return ['part-size']; if (k === x - 1) return ['count-ticks']; return ['slip']; },
      diag: function (st) { return pt(st) === null ? T('Tap the line to place the point.') : T('Count the spaces from 0. ~ How many ' + ords(to) + ' make ' + fs(n, d) + '?'); },
      say: T('This line is cut into ' + ords(to) + '. ~ Put the point at ' + fs(n, d) + '.') };
    if (support) { it.support = true; it.say = T('The line is cut into ' + ords(to) + '. ~ Move the point until the strip shows ' + fs(n, d) + '.'); }
    return it;
  }
  // missing: a missing numerator or denominator
  function missNum(n, d, to, support) {
    var x = scale(n, d, to);
    var it = { group: 'missing', dim: 'procedure', claim: 'equiv-missing', kind: 'dial', ans: x, data: { calc: [n, '×', to, '÷', d] }, dial: { places: ['t', 'o'] }, fig: { html: eqFig(fr(n, d), fr('?', to)) },
      say: T(fs(n, d) + ' = ?/' + to),
      detect: function (v) { if (v === n + to - d) return ['add-same']; if (v === n) return ['part-size']; return ['slip']; } };
    if (support) { it.support = true; it.fig = stack([{ parts: d, shaded: n }, { parts: to, shaded: 0 }]); it.say = T('Use the strips. ~ ' + fs(n, d) + ' = ?/' + to); }
    return it;
  }
  function missDen(n, d, nn) {
    var x = scale(d, n, nn);
    return { group: 'missing', dim: 'procedure', claim: 'equiv-missing', kind: 'dial', ans: x, data: { calc: [d, '×', nn, '÷', n] }, dial: { places: ['t', 'o'] }, fig: { html: eqFig(fr(n, d), fr(nn, '?')) },
      say: T(fs(n, d) + ' = ' + nn + '/?'),
      detect: function (v) { if (v === d + nn - n) return ['add-same']; if (v === d) return ['part-size']; return ['slip']; } };
  }
  // whole: whole numbers as fractions
  function oneItem(d, k) {
    var c = cyc([[d, d], [d, 1], [1, d]], k);
    return { group: 'whole', dim: 'concept', claim: 'wholes', kind: 'choose', big: true, choices: c.choices.map(function (f) { return fr(f[0], f[1]); }), ans: eqIndex(c.choices, [1, 1]),
      say: T('Which fraction is equal to 1 whole?'), detect: function (i) { return i === c.at(1) ? ['n-over-n'] : ['whole-not-one']; } };
  }
  function wholeItem(w, k, support) {
    var c = cyc([[w, 1], [w, w], [1, w]], k);
    var it = { group: 'whole', dim: 'concept', claim: 'wholes', kind: 'choose', big: true, choices: c.choices.map(function (f) { return fr(f[0], f[1]); }), ans: eqIndex(c.choices, [w, 1]),
      say: T('Which fraction is equal to ' + w + '?'), detect: function (i) { return i === c.at(1) ? ['n-over-n'] : ['slip']; } };
    if (support) {
      var f = []; for (var i = 0; i < w; i++) f.push({ w: w > 4 ? 110 : 150, f: { shape: 'circle', parts: 1, shaded: 1 } });
      it.support = true; it.fig = { html: side(f) }; it.say = T(w + ' flatbreads. ~ Each one is 1 whole part. ~ Which fraction is equal to ' + w + '?');
    }
    return it;
  }
  function allItem(d, k) {
    var c = cyc(['Yes: ' + fs(d, d) + ' = 1', 'No: ' + fs(d, d) + ' is more than 1', 'No: ' + fs(d, d) + ' is less than 1'], k);
    return { group: 'whole', dim: 'concept', claim: 'wholes', kind: 'choose', choices: c.choices, ans: c.ans,
      say: T('Is ' + fs(d, d) + ' equal to 1?'), detect: function (i) { return i === c.ans ? [] : ['whole-not-one']; } };
  }

  /* ---------- micro-lessons ---------- */
  function microAdd() {
    return { group: 'name', dim: 'concept', support: true, micro: true, microFor: ['add-same'], screens: [
      { kind: 'talk', fig: stack([{ parts: 3, shaded: 2 }, { parts: 4, shaded: 3 }]), say: T('Adding 1 to the top and the bottom ~ turns 2/3 into 3/4. ~ But 3/4 goes past the red line: ~ a different amount!') },
      { kind: 'tool', tool: 'fraction', cfg: stripCfg(2, 3, true), check: function (st) { var b = strip2(st); return !!b && b.parts === 6 && b.count === 4 && b.fromLeft; }, example: { strips: [{}, { parts: 6, shaded: 4 }] }, diag: stripDiag(6),
        say: T('Cut each third in 2. ~ Then shade up to the line.'), done: T('4/6! ~ Each third became 2 sixths, ~ so 2 thirds became 4 sixths.') }
    ] };
  }
  function microSize() {
    return { group: 'strip', dim: 'procedure', support: true, micro: true, microFor: ['part-size'], screens: [
      { kind: 'talk', fig: stack([{ parts: 3, shaded: 2 }, { parts: 6, shaded: 2 }]), say: T('2/3 and 2/6 both have 2 parts shaded. ~ But sixths are smaller parts. ~ 2/6 stops far before the line.') },
      { kind: 'tool', tool: 'fraction', cfg: { stack: [{ parts: 3, shaded: 2, lock: true }, { parts: 6 }], partLabels: true, readout: 'live' }, check: function (st) { var b = strip2(st); return !!b && b.count === 4 && b.fromLeft; }, example: { strips: [{}, { shaded: 4 }] },
        diag: function () { return T('Keep shading sixths ~ up to the red line.'); }, say: T('Shade sixths ~ until you reach the red line.'), done: T('It takes 4 small sixths ~ to match 2 big thirds. ~ 2/3 = 4/6.') }
    ] };
  }
  function microTicks() {
    return { group: 'line', dim: 'procedure', support: true, micro: true, microFor: ['count-ticks'], screens: [
      { kind: 'talk', fig: lineFig({ parts: 6, point: { num: 3, den: 6 }, hops: true }), say: T('Count the spaces, ~ not the marks. ~ 3 hops from 0 ~ is 3/6. ~ It is the middle of the line, ~ just like 1/2.') },
      { kind: 'tool', tool: 'fline', cfg: { max: 1, parts: 4, allow: { parts: false }, readout: 'live' }, check: function (st) { return pt(st) === 2; }, example: { point: { num: 2, den: 4 } },
        diag: function () { return T('Count the hops from 0.'); }, say: T('Put the point at 1/2. ~ This line is cut into fourths.'), done: T('2 hops of a fourth. ~ 2/4 = 1/2.') }
    ] };
  }
  function microBig() {
    return { group: 'missing', dim: 'procedure', support: true, micro: true, microFor: ['bigger-numbers'], screens: [
      { kind: 'talk', fig: stack([{ parts: 2, shaded: 1 }, { parts: 4, shaded: 2 }, { parts: 8, shaded: 4 }]), say: T('1/2, ~ 2/4 ~ and 4/8 ~ all reach the red line. ~ Bigger numbers here mean smaller parts, ~ not more cake.') },
      { kind: 'dial', fig: stack([{ parts: 2, shaded: 1 }, { parts: 8, shaded: 0 }]), ans: 4, data: { calc: [1, '×', 8, '÷', 2] }, dial: { places: ['t', 'o'] }, say: T('Use the strips. ~ 1/2 = ?/8'), done: T('4 eighths. ~ 1/2 = 4/8.') }
    ] };
  }
  function microWhole() {
    return { group: 'whole', dim: 'concept', support: true, micro: true, microFor: ['whole-not-one', 'n-over-n'], screens: [
      { kind: 'talk', fig: { tool: 'fraction', cfg: { stack: [{ parts: 1, shaded: 1 }, { parts: 4, shaded: 4 }], guide: false, partLabels: true } }, say: T('4/4 means all 4 of the 4 parts: ~ the whole strip. ~ So 4/4 = 1. ~ But 4/1 means 4 wholes.') },
      { kind: 'tool', tool: 'fraction', cfg: { shape: 'strip', parts: 6, allow: { parts: false }, partLabels: true, readout: 'live' }, check: function (st) { return st.count === 6; }, example: { shaded: 6 },
        diag: function () { return T('Shade every part.'); }, say: T('Shade 6/6 of the strip.'), done: T('6/6 is the whole strip. ~ 6/6 = 1.') }
    ] };
  }

  /* ---------- transfer ---------- */
  function scoop(n, d, u, say, fig) {
    var x = scale(n, d, u);
    return { group: 'scoop', claim: 'apply', kind: 'dial', ans: x, data: { calc: [n, '×', u, '÷', d] }, dial: { places: ['t', 'o'] }, fig: { html: fig }, say: T(say),
      detect: function (v) { if (v === n + u - d) return ['add-same']; if (v === n) return ['part-size']; return ['slip']; } };
  }
  function race(a, b, nameA, nameB, say, fig) {
    return { group: 'race', claim: 'apply', kind: 'choose', choices: [nameA, nameB, 'The same distance'], ans: same(a, b) ? 2 : a[0] / a[1] > b[0] / b[1] ? 0 : 1, data: { aVal: a[0] / a[1], bVal: b[0] / b[1] }, fig: { html: fig }, say: T(say),
      detect: function (i) { var big = a[0] > b[0] ? 0 : 1; return i === big ? ['bigger-numbers'] : ['slip']; } };
  }
  function shop(a, b) { return '<div class="pv-shop"><div>' + a + '</div><div>' + b + '</div></div>'; }

  var WHOLE1 = { stack: [{ parts: 1, shaded: 1 }, { parts: 4, shaded: 4 }], guide: false, partLabels: true };

  /* ---------- more than one way (the Flexible dimension): the same amount on a strip, on a line and in symbols ---------- */
  // a task from the helpers above used as a screen inside a twoways item (it takes the item's group, dim and claim)
  function flexScr(it, say) { delete it.group; delete it.dim; delete it.claim; delete it.support; if (say) it.say = say; return it; }
  // two screens, both scored: n/d made with smaller parts on the strip, then put on a line cut the same way
  function flexStripLine(n, d, to) {
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      flexScr(stripItem(n, d, to)),
      flexScr(lineItem(n, d, to), T('Now show the same amount a second way. ~ This line is cut into ' + ords(to) + '. ~ Put the point at ' + fs(n, d) + '.'))
    ] };
  }
  // a point on the line, then the same amount written as an equivalent fraction
  function flexLineMissing(n, d, to) {
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      flexScr(lineItem(n, d, to)),
      flexScr(missNum(n, d, to), T('Now write it a second way: ~ ' + fs(n, d) + ' = ?/' + to))
    ] };
  }
  function flexSupport() {
    var it = lineItem(1, 2, 4, true); it.group = 'twoways'; it.dim = 'flexible'; it.claim = 'flexible';
    it.say = T('The line is cut into fourths. ~ 1/2 is halfway. ~ Move the point until the strip shows 1/2.');
    return it;
  }
  function microTwoWays() {
    return { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: stack([{ parts: 2, shaded: 1 }, { parts: 4, shaded: 2 }]), say: T('1/2 and 2/4 reach the same red line. ~ On a number line ~ they sit at the same point, ~ halfway from 0 to 1. ~ Two names, ~ one amount.') },
      { kind: 'tool', tool: 'fline', cfg: { max: 1, parts: 6, allow: { parts: false }, readout: 'live' }, check: function (st) { return pt(st) === 3; }, example: { point: { num: 3, den: 6 } },
        detect: function (st) { var k = pt(st); return k === 1 ? ['part-size'] : k === 2 ? ['count-ticks'] : ['slip']; },
        diag: function () { return T('Count the spaces from 0. ~ How many sixths make 1/2?'); }, say: T('This line is cut into sixths. ~ Put the point at 1/2.'), done: T('3/6 is at the same point as 1/2.') }
    ] };
  }

  G23.module({
    id: 'fr-equiv', title: 'Same amount, different names', grade: '3', strand: 'Fractions', icon: '🍰', retainGroups: ['strip', 'line', 'whole'],
    claims: {
      'equiv-model': 'Makes equivalent fractions with fraction strips (2/3 = 4/6) by cutting every part into equal smaller parts',
      'equiv-line': 'Places equivalent fractions at the same point on a number line',
      'equiv-missing': 'Finds the missing number in an equivalent fraction (2/3 = ?/6)',
      'equiv-explain': 'Explains whether two fractions are equivalent by the size of the parts, not by the numbers alone',
      'wholes': 'Writes whole numbers as fractions and knows 4/4 = 1 and 3/1 = 3',
      'apply': 'Uses equivalent fractions in new situations (measuring scoops, distances in a race)',
      'flexible': 'Shows the same amount more than one way: with strips, at a point on the number line, and as an equivalent fraction'
    },
    misconceptions: {
      'add-same': { label: 'Adds the same number to the top and the bottom to make an equivalent fraction (2/3 → 3/4)', foundational: true, warmup: 'fr-add-same' },
      'part-size': { label: 'Counts shaded parts but ignores their size (thinks 2/3 = 2/6)', foundational: true, warmup: 'fr-same-length' },
      'bigger-numbers': { label: 'Thinks 2/4 is more than 1/2 because the numbers are bigger', warmup: 'fr-same-length' },
      'whole-not-one': { label: 'Thinks 4/4 is not equal to 1', warmup: 'fr-whole-one' },
      'n-over-n': { label: 'Mixes up 3/3 (one whole) and 3/1 (three wholes)', warmup: 'fr-whole-one' },
      'count-ticks': { label: 'Counts tick marks instead of spaces on the number line' }
    },
    probes: {
      'add-same': { confirm: [0],
        screen: { kind: 'choose', say: T('Quick question. ~ Lina says 1/2 = 2/3, ~ because she added 1 to the top and the bottom. ~~ Is she right?'), choices: ['Yes: adding 1 to both keeps it the same', 'No: 2/3 is more than 1/2', 'You cannot tell'], ans: 1 } },
      'part-size': { confirm: [0],
        screen: { kind: 'choose', say: T('Quick question. ~ Faisal shaded 2 sixths of a strip. ~ Reem shaded 2 thirds of the same strip. ~~ Did they shade the same amount?'), choices: ['Yes: both shaded 2 parts', 'No: thirds are bigger parts'], ans: 1 } },
      'bigger-numbers': { confirm: [0],
        screen: { kind: 'choose', say: T('Quick question. ~ 1/2 of a date cake ~ or 2/4 of the same cake. ~~ Which is more?'), choices: ['2/4: the numbers are bigger', '1/2: halves are bigger pieces', 'They are the same amount'], ans: 2 } },
      'whole-not-one': { confirm: [0, 2],
        screen: { kind: 'choose', say: T('Quick question. ~ A pizza is cut into 4 equal slices. ~ You eat all 4. ~~ How much pizza is that?'), choices: ['More than 1 pizza', 'Exactly 1 whole pizza', 'Less than 1 pizza'], ans: 1 } },
      'n-over-n': { confirm: [0], alt: { 2: 'whole-not-one' },
        screen: { kind: 'choose', say: T('Quick question. ~ 3 flatbreads, ~ none of them cut. ~~ Which fraction shows them?'), choices: ['3/3', '3/1', '1/3'], ans: 1 } },
      'count-ticks': { confirm: [0],
        screen: { kind: 'choose', fig: lineFig({ parts: 4 }), say: T('Quick question. ~ How many equal spaces ~ are there from 0 to 1?'), choices: ['5', '4', '3'], ans: 1 } }
    },
    warmups: {
      'fr-add-same': { title: 'Does adding 1 keep it equal?', skill: 'fr-equiv',
        demo: { tool: 'fraction', cfg: { stack: [{ parts: 3, shaded: 2, lock: true }, { parts: 4 }], partLabels: true, readout: 'live' } },
        launch: 'Write 2/3 = 3/4 on the board. Say: "Lina added 1 to the top and 1 to the bottom. Is it still the same amount?" Thumbs up or down.',
        steps: ['Take votes before showing anything.', 'Shade 3/4 on the bottom strip. Point to the red line: 3/4 goes past it, so it is more.', 'Re-cut the bottom strip into sixths and shade to the line: 4/6. Every third became 2 sixths.'],
        talk: ['Why did adding 1 change the amount?', 'What happens to the top and the bottom when every part is cut in 2?'],
        listen: 'Listen for "the parts got smaller, so we need more of them". Students who add 1 to both are treating the top and bottom as separate whole numbers.' },
      'fr-same-length': { title: 'Same length, different names', skill: 'fr-equiv',
        demo: { tool: 'fraction', cfg: { stack: [{ parts: 2, shaded: 1, lock: true }, { parts: 2, change: true }], denoms: [2, 4, 6, 8], partLabels: true, readout: 'live' } },
        launch: 'Two families in Riyadh have the same-sized date cake. Noura\'s family eats 1/2. Faisal\'s family eats 2/4. Ask: "Who ate more?"',
        steps: ['Let pairs decide and give a reason.', 'Re-cut the bottom strip into fourths and shade to the line: 2/4. Then sixths (3/6) and eighths (4/8).', 'Write the list 1/2 = 2/4 = 3/6 = 4/8 and ask what stays the same.'],
        talk: ['Why can 4/8 have bigger numbers but the same amount as 1/2?', 'Is 2/6 the same as 2/3? Show it with the strips.'],
        listen: 'Listen for students talking about the size of the parts. "2/4 is more because 4 is bigger" or "2/6 = 2/3 because both are 2" means they are reading the numbers, not the parts.' },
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
      reversed: T('Check the top and the bottom numbers.'), packOnes: T('Check the ones.'), packTens: T('Check the tens.'),
      checkH: T('Check the hundreds.'), checkT: T('Check the tens.'), checkO: T('Check the ones.'), zeroTens: T('The tens digit is zero.'), zeroOnes: T('The ones digit is zero.'),
      dialHint: T('Not quite. ~ Think about the size of the parts.'),
      solveHint: T('Not quite. ~ Picture the strips to help.'),
      'hint_add-same': T('Adding the same number changes the amount. ~ Think about cutting each part.'),
      'hint_part-size': T('The parts are a different size. ~ How many small parts make the same length?'),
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
      /* 1. challenge: two families, the same-sized date cake */
      { key: 'challenge', screens: [
        { kind: 'choose', predict: true, fig: { html: shop('<span class="pv-ico">🎂</span>Noura\'s family<b>' + fr(1, 2) + '</b>', '<span class="pv-ico">🎂</span>Faisal\'s family<b>' + fr(2, 4) + '</b>') },
          say: T('Two Riyadh families have the same-sized date cake. ~ Noura\'s family eats 1/2. ~ Faisal\'s family eats 2/4. ~~ Who eats more?'), choices: ['Noura\'s family', 'Faisal\'s family', 'The same'], after: T('Let\'s cut the cakes and see.') },
        { kind: 'talk', fig: { html: side([{ w: 200, f: { shape: 'circle', parts: 2, shaded: 1 }, lab: fr(1, 2) }, { w: 200, f: { shape: 'circle', parts: 4, shaded: 2 }, lab: fr(2, 4) }]) },
          say: T('The same amount! ~ 1/2 and 2/4 are two names ~ for the same amount of cake.') }
      ] },

      /* 2. explore: find other names for 1/2 with the strips */
      { key: 'explore', screens: [
        { kind: 'tool', tool: 'fraction', cfg: { stack: [{ parts: 2, shaded: 1, lock: true }, { parts: 2, change: true }], denoms: [2, 3, 4, 6, 8], partLabels: true, readout: 'live' },
          example: { strips: [{}, { parts: 4, shaded: 2 }] }, goal: function (st) { var b = strip2(st); return !!b && b.parts !== 2 && b.count * 2 === b.parts && b.fromLeft; },
          say: T('The top strip shows 1/2. ~ Cut the bottom strip with + and −. ~ Shade it to the red line.'), goalSay: T('Same length, ~ new name! ~ 1/2 has many names.') }
      ] },

      /* 3. discover: test "add 1 to both", then cut every part in 2; always, sometimes or never */
      { key: 'discover', screens: [
        { kind: 'choose', predict: true, fig: { html: eqFig(fr(2, 3), fr(3, 4) + ' ?') }, say: T('Lina says 2/3 = 3/4, ~ because she added 1 to the top ~ and 1 to the bottom. ~~ Do you agree?'), choices: ['Yes', 'No', 'Not sure'], after: T('Let\'s test it with strips.') },
        { kind: 'tool', tool: 'fraction', cfg: { stack: [{ parts: 3, shaded: 2, lock: true }, { parts: 4 }], partLabels: true, readout: 'live' },
          check: function (st) { var b = strip2(st); return !!b && b.count === 3 && b.fromLeft; }, example: { strips: [{}, { shaded: 3 }] }, diag: function () { return T('Shade 3 fourths, ~ from the left.'); },
          say: T('The top strip shows 2/3. ~ Shade 3/4 on the bottom strip.'), done: T('3/4 goes past the red line. ~ 2/3 and 3/4 are not equal!') },
        { kind: 'tool', tool: 'fraction', cfg: stripCfg(2, 3, true), check: function (st) { var b = strip2(st); return !!b && b.parts === 6 && b.count === 4 && b.fromLeft; }, example: { strips: [{}, { parts: 6, shaded: 4 }] }, diag: stripDiag(6),
          say: T('Now cut each third in 2. ~ Shade up to the red line.'), done: T('4/6 stops right at the line. ~ 2/3 = 4/6.') },
        { kind: 'choose', ev: 'visual', claim: 'equiv-explain', fig: stack([{ parts: 3, shaded: 2 }, { parts: 6, shaded: 4 }]), say: T('Always, sometimes or never? ~ Cutting every part in 2 ~ keeps the shaded amount the same.'),
          choices: ['Always', 'Sometimes', 'Never'], ans: 0, hint: T('Look at the strips. ~ Did the shaded length change?'), right: T('Always! ~ The parts get smaller, ~ but there are more of them, ~ so the amount stays the same.'),
          note: 'Cutting every part in 2 keeps the amount [the same|bigger|smaller].' }
      ] },

      /* 4. notes: words, strips, the line, wholes */
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'talk', ev: null, fig: { html: '<div class="pv-shop"><div><span class="pv-ico">🟰</span><b>equivalent</b><small>متكافئة · the same amount</small></div><div><b>' + fr(2, 3) + '</b><small>بسط · numerator</small><small>مقام · denominator</small></div><div><span class="pv-ico">1️⃣</span><b>' + fr(4, 4) + ' = 1</b><small>واحد صحيح · one whole</small></div></div>' },
          say: T('Fractions that name the same amount ~ are called equivalent fractions.'), note: 'Equivalent fractions name the [same amount|same numbers|biggest amount].' },
        { kind: 'tool', tool: 'fraction', claim: 'equiv-model', cfg: stripCfg(1, 2, true), check: function (st) { var b = strip2(st); return !!b && b.parts === 4 && b.count === 2 && b.fromLeft; }, example: { strips: [{}, { parts: 4, shaded: 2 }] }, diag: stripDiag(4),
          say: T('Make 1/2 with fourths.'), done: T('1/2 = 2/4. ~ The same length.'), note: 'On strips, equivalent fractions have the same [length|number of parts|top number].' },
        { kind: 'tool', tool: 'fline', claim: 'equiv-line', cfg: { max: 1, parts: 2, point: { num: 1, den: 2 }, denoms: [2, 4, 6, 8], allow: { point: false }, readout: 'live' },
          check: function (st) { return st.parts === 4 && pt(st) === 2; }, example: { parts: 4, point: { num: 2, den: 4 } }, diag: function () { return T('Press + to cut the line into fourths.'); },
          say: T('The point is at 1/2. ~ Cut the line into fourths. ~ What is the point called now?'), done: T('The point did not move. ~ Its new name is 2/4.'), note: 'On a number line, equivalent fractions are at the [same point|next mark|end of the line].' },
        { kind: 'tool', tool: 'fraction', claim: 'wholes', cfg: { shape: 'strip', parts: 4, allow: { parts: false }, partLabels: true, readout: 'live' }, check: function (st) { return st.count === 4; }, example: { shaded: 4 },
          diag: function () { return T('Shade every part.'); }, say: T('Shade all 4 fourths.'), done: T('4/4 is the whole strip. ~ 4/4 = 1.'), note: '4 fourths make the whole, so 4/4 = [1|4|0].' },
        { kind: 'choose', claim: 'wholes', big: true, fig: { html: side([{ w: 160, f: { shape: 'circle', parts: 1, shaded: 1 } }, { w: 160, f: { shape: 'circle', parts: 1, shaded: 1 } }, { w: 160, f: { shape: 'circle', parts: 1, shaded: 1 } }]) },
          say: T('3 flatbreads, ~ none of them cut. ~ Each one is 1 whole part. ~~ Which fraction shows 3?'), choices: [fr(3, 1), fr(3, 3), fr(1, 3)], ans: eqIndex([[3, 1], [3, 3], [1, 3]], [3, 1]),
          hint: T('3 wholes, ~ each in 1 part.'), right: T('Yes! ~ 3 parts, ~ and each part is a whole: ~ 3/1 = 3.'), note: '3 wholes, each in 1 part, is [3/1|3/3|1/3].' },
        { kind: 'mynotes', ev: null, say: T('Now write your notes. ~ Tap the missing word in each one.') }
      ] },

      /* 5. guided: decide what to do, then do it; the line; find the mistake; wholes */
      { key: 'guided', groups: ['strips', 'line', 'mistake', 'whole'], bank: [
        { group: 'strips', dim: 'procedure', claim: 'equiv-model', screens: [
          { kind: 'choose', ev: 'guided', fig: stack([{ parts: 3, shaded: 1 }, { parts: 3, shaded: 0 }]), say: T('We want sixths equal to 1/3. ~~ What should we do to each third?'), choices: ['Cut each third into 2 equal parts', 'Add 3 more parts to the strip', 'Shade 3 more parts'], ans: 0,
            hint: T('Sixths are smaller than thirds.'), right: T('Yes! ~ 2 sixths fit in each third.') },
          { kind: 'tool', ev: 'guided', tool: 'fraction', cfg: stripCfg(1, 3, true), check: function (st) { var b = strip2(st); return !!b && b.parts === 6 && b.count === 2 && b.fromLeft; }, example: { strips: [{}, { parts: 6, shaded: 2 }] }, diag: stripDiag(6),
            say: T('Cut the bottom strip into sixths. ~ Shade up to the line.') },
          { kind: 'dial', ev: 'guided', fig: { html: eqFig(fr(1, 3), fr('?', 6)) }, ans: 2, data: { calc: [1, '×', 6, '÷', 3] }, dial: { places: ['t', 'o'] }, say: T('1/3 = ?/6'), done: T('1/3 = 2/6.') }
        ] },
        { group: 'strips', dim: 'procedure', claim: 'equiv-model', screens: [
          { kind: 'choose', ev: 'guided', fig: stack([{ parts: 4, shaded: 3 }, { parts: 4, shaded: 0 }]), say: T('We want eighths equal to 3/4. ~~ What should we do?'), choices: ['Add 4 to the top and the bottom', 'Cut each fourth into 2 equal parts', 'Shade 4 more parts'], ans: 1,
            hint: T('How many eighths fit in one fourth?'), right: T('Yes! ~ Each fourth becomes 2 eighths.') },
          { kind: 'tool', ev: 'guided', tool: 'fraction', cfg: stripCfg(3, 4, true), check: function (st) { var b = strip2(st); return !!b && b.parts === 8 && b.count === 6 && b.fromLeft; }, example: { strips: [{}, { parts: 8, shaded: 6 }] }, diag: stripDiag(8),
            say: T('Cut the bottom strip into eighths. ~ Shade up to the line.') },
          { kind: 'dial', ev: 'guided', fig: { html: eqFig(fr(3, 4), fr('?', 8)) }, ans: 6, data: { calc: [3, '×', 8, '÷', 4] }, dial: { places: ['t', 'o'] }, say: T('3/4 = ?/8'), done: T('3/4 = 6/8.') }
        ] },
        { group: 'line', dim: 'procedure', claim: 'equiv-line', screens: [
          { kind: 'tool', ev: 'guided', tool: 'fline', cfg: { max: 1, parts: 3, point: { num: 2, den: 3 }, denoms: [3, 6, 9, 12], allow: { point: false }, readout: 'live' },
            check: function (st) { return st.parts === 6 && pt(st) === 4; }, example: { parts: 6, point: { num: 4, den: 6 } }, diag: function () { return T('Press + to cut every space in 2.'); },
            say: T('Lina walks to the Boulevard. ~ She is 2/3 of the way. ~ Cut every space in 2.') },
          { kind: 'choose', ev: 'guided', fig: lineFig({ parts: 6, point: { num: 4, den: 6 } }), say: T('Which two fractions name this point?'), choices: ['2/3 and 3/6', '2/3 and 4/6', '2/6 and 4/6'], ans: 1,
            hint: T('Count the sixths from 0.'), right: T('Yes! ~ 2/3 and 4/6 are at the same point.') }
        ] },
        { group: 'line', dim: 'procedure', claim: 'equiv-line', screens: [
          { kind: 'tool', ev: 'guided', tool: 'fline', cfg: { max: 1, parts: 2, point: { num: 1, den: 2 }, denoms: [2, 4, 6, 8], allow: { point: false }, readout: 'live' },
            check: function (st) { return st.parts === 8 && pt(st) === 4; }, example: { parts: 8, point: { num: 4, den: 8 } }, diag: function () { return T('Keep pressing + ~ until there are eighths.'); },
            say: T('Omar has run 1/2 of the school track. ~ Cut the line into eighths.') },
          { kind: 'choose', ev: 'guided', big: true, say: T('So 1/2 = ?'), choices: [fr(1, 8), fr(4, 8), fr(2, 8)], ans: eqIndex([[1, 8], [4, 8], [2, 8]], [1, 2]),
            hint: T('Count the eighths from 0 to the point.'), right: T('Yes! ~ 1/2 = 4/8.') }
        ] },
        { group: 'mistake', dim: 'concept', claim: 'equiv-explain', screens: [
          { kind: 'choose', ev: 'guided', fig: stack([{ parts: 3, shaded: 2 }, { parts: 4, shaded: 3 }]), say: T('Omar says 2/3 = 3/4. ~ He added 1 to the top and the bottom. ~~ Is he right?'), choices: ['Yes', 'No: 3/4 is longer'], ans: 1,
            hint: T('Look at the red line.'), right: T('Right! ~ 3/4 goes past the line.') },
          { kind: 'choose', ev: 'guided', say: T('What could Omar do instead?'), choices: ['Cut each third in 2: 2/3 = 4/6', 'Add 2 to the top and the bottom', 'Keep the top: 2/3 = 2/6'], ans: 0,
            hint: T('Cut the parts, ~ do not add.'), right: T('Yes! ~ Cutting each part in 2 gives 4/6.') }
        ] },
        { group: 'mistake', dim: 'concept', claim: 'wholes', screens: [
          { kind: 'choose', ev: 'guided', fig: { tool: 'fraction', cfg: WHOLE1 }, say: T('Sofia says 4/4 is more than 1, ~ because 4 is bigger than 1. ~~ Is she right?'), choices: ['Yes', 'No: 4/4 is the whole strip'], ans: 1,
            hint: T('Compare the two strips.'), right: T('Right! ~ 4/4 = 1.') },
          { kind: 'choose', ev: 'guided', big: true, say: T('Which is also equal to 1?'), choices: [fr(8, 8), fr(1, 8), fr(8, 1)], ans: eqIndex([[8, 8], [1, 8], [8, 1]], [1, 1]),
            hint: T('All of the parts.'), right: T('Yes! ~ 8/8 = 1.') }
        ] },
        { group: 'whole', dim: 'concept', claim: 'wholes', screens: [
          { kind: 'dial', ev: 'guided', fig: { html: side([{ w: 175, f: { shape: 'circle', parts: 2, shaded: 2 } }, { w: 175, f: { shape: 'circle', parts: 2, shaded: 2 } }, { w: 175, f: { shape: 'circle', parts: 2, shaded: 2 } }]) }, ans: 6, data: { calc: [3, '×', 2] }, dial: { places: ['t', 'o'] },
            say: T('3 flatbreads, ~ each cut in half. ~ How many halves?'), done: T('6 halves.') },
          { kind: 'choose', ev: 'guided', big: true, say: T('So 3 = ?'), choices: [fr(3, 2), fr(6, 2), fr(6, 3)], ans: eqIndex([[3, 2], [6, 2], [6, 3]], [3, 1]),
            hint: T('6 halves.'), right: T('Yes! ~ 3 = 6/2.') }
        ] },
        { group: 'whole', dim: 'concept', claim: 'wholes', screens: [
          { kind: 'dial', ev: 'guided', fig: { html: side([{ w: 260, f: { shape: 'rect', parts: 4, shaded: 4 } }, { w: 260, f: { shape: 'rect', parts: 4, shaded: 4 } }]) }, ans: 8, data: { calc: [2, '×', 4] }, dial: { places: ['t', 'o'] },
            say: T('2 kabsa trays, ~ each cut in fourths. ~ How many fourths?'), done: T('8 fourths.') },
          { kind: 'choose', ev: 'guided', big: true, say: T('So 2 = ?'), choices: [fr(2, 4), fr(4, 8), fr(8, 4)], ans: eqIndex([[2, 4], [4, 8], [8, 4]], [2, 1]),
            hint: T('8 fourths.'), right: T('Yes! ~ 2 = 8/4.') }
        ] }
      ] },

      /* 6. on my own: five kinds; a miss brings a follow-up, a lesson and a fresh try */
      { key: 'own', ev: 'independent', adaptive: true, groups: ['name', 'strip', 'line', 'missing', 'whole', 'twoways'], bank: [
        nameItem(2, 3, 2, 0), nameItem(1, 2, 2, 2), nameItem(3, 4, 2, 1), biggerItem(1, 2, 2, 'date cake', 2), nameItem(1, 3, 2, 1, true), microAdd(),
        stripItem(2, 3, 6), stripItem(3, 4, 8), stripItem(1, 2, 6), stripOpen(3, 4), stripItem(1, 2, 4, true), microSize(),
        lineItem(1, 2, 6), lineItem(2, 3, 6), lineItem(3, 4, 8), lineItem(1, 2, 8), lineItem(1, 2, 4, true), microTicks(),
        missNum(2, 3, 6), missNum(3, 4, 8), missDen(1, 2, 3), missNum(1, 3, 9), missNum(1, 2, 4, true), microBig(),
        oneItem(6, 0), wholeItem(4, 2), allItem(3, 1), wholeItem(5, 1), wholeItem(3, 0, true), microWhole(),
        flexStripLine(1, 2, 4), flexStripLine(2, 3, 6), flexLineMissing(3, 4, 8), flexLineMissing(1, 3, 6),
        flexSupport(), microTwoWays()
      ] },

      /* 7. transfer: new settings, new kinds of task (measuring scoops; who ran farther) */
      { key: 'transfer', ev: 'transfer', groups: ['scoop', 'race'], bank: [
        scoop(1, 2, 4, 'A recipe in Mexico City needs 1/2 cup of milk. ~ Mateo only has a 1/4 cup scoop. ~~ How many scoops?', shop('<span class="pv-ico">🥛</span>need<b>' + fr(1, 2) + '</b>cup', '<span class="pv-ico">🥄</span>scoop<b>' + fr(1, 4) + '</b>cup')),
        scoop(2, 3, 6, 'Ji-woo is cooking rice in Seoul. ~ She needs 2/3 cup. ~ Her scoop holds 1/6 cup. ~~ How many scoops?', shop('<span class="pv-ico">🍚</span>need<b>' + fr(2, 3) + '</b>cup', '<span class="pv-ico">🥄</span>scoop<b>' + fr(1, 6) + '</b>cup')),
        race([3, 4], [6, 8], 'Amara', 'Daniel', 'A relay race in Nairobi. ~ Amara ran 3/4 of the track. ~ Daniel ran 6/8 of the same track. ~~ Who ran farther?', shop('<span class="pv-ico">🏃🏾‍♀️</span>Amara<b>' + fr(3, 4) + '</b>', '<span class="pv-ico">🏃🏽</span>Daniel<b>' + fr(6, 8) + '</b>')),
        race([2, 3], [4, 6], 'Arjun', 'Noura', 'Arjun and Noura ride the same Riyadh Metro line. ~ Arjun has gone 2/3 of the way, ~ Noura 4/6. ~~ Who has gone farther?', shop('<span class="pv-ico">🚇</span>Arjun<b>' + fr(2, 3) + '</b>', '<span class="pv-ico">🚇</span>Noura<b>' + fr(4, 6) + '</b>'))
      ] }
    ]
  });
})();
