/* Module: Equivalent and comparing fractions (g4-frac-equiv, Grade 4, 4.NF.1 and 4.NF.2), the Grade 4 flagship. Follows
   the Grade 4 section of curriculum/k10/MANIPULATIVES-RESEARCH.md and builds on the Grade 3 fraction modules (fr-equiv,
   fr-compare, fr-line).
   Representations, in this order: fraction strips and an area model (concrete), the number line (the core: a point with
   several names; greater means farther right), then symbols (a/b = (n × a)/(n × b), benchmarks 0, 1/2 and 1).
   New tool: "split each part into n" (g23/fsplit.js) re-cuts a strip, an area model and a number line together and
   writes the equation as it goes (2/3 = 2×4 / 3×4 = 8/12); started split, it joins pieces back (6/8 = 3/4). Also the
   C2 fraction number line (place a point on a line cut finer than the fraction's own parts), and still pictures:
   aligned number lines for comparing, unequal strips, different-sized wholes. Circles are avoided (research: they are
   hard to judge beyond halves, fourths and eighths).
   The detective separates the research's tags: bigger-denominator-bigger (1/8 > 1/5), numerators-only (3/8 > 2/3),
   additive-equivalence (2/3 = 4/5), one-part-scaled (2/3 = 4/3 or 2/12), gap-thinking (5/6 = 7/8), different-wholes,
   unequal-parts; plus count-ticks (from fr-equiv/fr-line) and reverse-rule (from fr-compare: 3/8 > 5/8) so Grade 3
   evidence reads the same way.
   Contexts: the walk to the AISR gate, kunafa trays, the Riyadh Metro, Diriyah, a date farm in Al-Ahsa; a kitchen in
   Mumbai, a relay in Nairobi and a bike ride in Amsterdam for transfer. Wording is our own.
   Every answer is computed from its numbers and re-derived by g23/tools/validate.js. */
(function () {
  var S = G23.S;
  var cyc = G23FracKit.cyc, lineFig = G23FracKit.lineFig, pt = G23FracKit.pt, shop = G23FracKit.shop, flexScr = G23FracKit.flexScr, FF = G23FracKit.FF;
  var NUM = G23FracKit.NUM, TENS = G23FracKit.TENS;
  function words(n) { if (n === 100) return 'one hundred'; var r = n % 100; return r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : ''); }
  var ORD = { 2: ['half', 'halves'], 3: ['third', 'thirds'], 4: ['fourth', 'fourths'], 5: ['fifth', 'fifths'], 6: ['sixth', 'sixths'], 7: ['seventh', 'sevenths'], 8: ['eighth', 'eighths'], 9: ['ninth', 'ninths'], 10: ['tenth', 'tenths'], 12: ['twelfth', 'twelfths'], 15: ['fifteenth', 'fifteenths'], 16: ['sixteenth', 'sixteenths'], 20: ['twentieth', 'twentieths'], 24: ['twenty-fourth', 'twenty-fourths'], 100: ['hundredth', 'hundredths'] };
  function fw(n, d) { if (d === 1) return words(n) + ' over one'; var o = ORD[d]; return o ? words(n) + ' ' + (n === 1 ? o[0] : o[1]) : words(n) + ' over ' + words(d); }
  function ords(d) { return ORD[d][1]; }
  function spoken(cap) {
    return cap.replace(/kunafa/g, 'koo-NAH-fa').replace(/Diriyah/g, 'dir-EE-ya').replace(/Al-Ahsa/g, 'al-AH-sa')
      .replace(/\?\/(\d+)/g, function (m, d) { return 'how many ' + ords(+d); })
      .replace(/(\d+)\/\?/g, function (m, n) { return words(+n) + ' over what number'; })
      .replace(/(\d+)\/(\d+)/g, function (m, n, d) { return fw(+n, +d); })
      .replace(/ × /g, ' times ').replace(/ = /g, ' equals ').replace(/ > /g, ' is greater than ').replace(/ < /g, ' is less than ')
      .replace(/\d+/g, function (n) { return words(+n); }).replace(/ {2,}/g, ' ').trim().replace(/(^|[.!?] ~* *)([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); });
  }
  function T(cap, sp) { var s = sp || spoken(cap); return s === cap ? S(cap) : S(cap, s); }
  function fr(n, d) { return '<span class="fr-frac"><b>' + n + '</b><i>' + d + '</i></span>'; }
  function fs(f) { return f[0] + '/' + f[1]; }
  function val(f) { return f[0] / f[1]; }
  function same(a, b) { return a[0] * b[1] === b[0] * a[1]; }
  function eqIndex(list, t) { var hit = []; list.forEach(function (f, i) { if (same(f, t)) hit.push(i); }); if (hit.length !== 1) throw new Error('g4-frac-equiv: ' + hit.length + ' choices equal ' + fs(t)); return hit[0]; }
  function scale(n, d, to) { var x = n * to / d; if (x % 1) throw new Error('g4-frac-equiv: ' + n + '/' + d + ' has no ' + to + ' name'); return x; }
  // still pictures (the components load before the module in the browser; the validator has no DOM, so guard)
  function FS(o) { return window.G23Fig && G23Fig.fsplit ? G23Fig.fsplit(o) : ''; }
  function eqFig(a, b) { return '<div class="g23-eq">' + a + ' = ' + b + '</div>'; }
  function cmpFig(a, b) { return '<div class="g23-eq">' + fr(a[0], a[1]) + ' <span style="display:inline-block;width:1.1em;border:3px dashed #9AA6B5;border-radius:12px;color:#9AA6B5">?</span> ' + fr(b[0], b[1]) + '</div>'; }
  function lines(list, o) { return { html: FS(Object.assign({ compare: list.map(function (f) { return { num: f[0], den: f[1], hide: !!(o && o.hide) }; }) }, o || {})) }; }
  function bars(items) { // fraction strips with different-sized wholes, each with a label under it
    return { html: '<div style="display:flex;flex-direction:column;gap:6px;align-items:flex-start;max-width:460px;margin:0 auto">' + items.map(function (x) {
      return '<div style="width:' + x.w + 'px">' + FF({ shape: 'strip', parts: x.d, shaded: x.n, width: x.w, unequal: x.unequal }) + '<div style="font-weight:900;font-size:17px;text-align:left">' + x.lab + '</div></div>'; }).join('') + '</div>' };
  }
  function strip2(st) { return st && typeof st.d === 'number' ? st : null; }
  var SYM = ['&gt;', '&lt;', '='];
  function symAns(a, b) { return same(a, b) ? 2 : val(a) > val(b) ? 0 : 1; }
  // what a wrong comparison suggests, read from the pair and the choice (0: a > b, 1: a < b, 2: equal)
  function tagFor(a, b, i) {
    if (i === 2) return a[1] - a[0] === b[1] - b[0] && a[1] - a[0] === 1 ? 'gap-thinking' : b[0] - a[0] === b[1] - a[1] ? 'additive-equivalence' : a[0] === b[0] ? 'numerators-only' : 'slip';
    var big = i === 0 ? a : b, small = i === 0 ? b : a;
    if (same(a, b)) return a[0] !== b[0] ? 'numerators-only' : 'slip';
    if (big[0] > small[0] && big[1] >= small[1]) return 'numerators-only';
    if (big[0] === small[0] && big[1] > small[1]) return 'bigger-denominator-bigger';
    if (big[1] === small[1] && big[0] < small[0]) return 'reverse-rule';
    if (big[1] > small[1]) return 'bigger-denominator-bigger';
    return 'slip';
  }

  /* ---------- on my own: split (make an equivalent fraction with the linked models) ---------- */
  function splitCfg(n, d, support) { return { num: n, den: d, models: support ? ['strip', 'area', 'line'] : ['strip', 'line'], readout: support ? 'live' : 'hidden' }; }
  function splitItem(n, d, to, support) {
    var k = scale(1, d, to);
    var it = { group: 'split', dim: 'procedure', claim: 'equiv-split', kind: 'tool', tool: 'fsplit', cfg: splitCfg(n, d, support),
      check: function (st) { var s = strip2(st); return !!s && s.d === to; }, example: { split: k },
      detect: function () { return ['slip']; },
      diag: function (st) { var s = strip2(st); return s && s.split === to ? T('Each part is split into ' + to + '. ~ Count all the pieces: ~ too many!') : T('We need ' + to + ' pieces in all. ~ How many pieces in each of the ' + d + ' parts?'); },
      say: T('Make ' + fs([n, d]) + ' into ' + ords(to) + '. ~ Split each part.') };
    if (support) { it.support = true; it.say = T(d + ' parts, ~ and we need ' + to + ' pieces. ~ Split each part into ' + k + '. ~ Watch the equation.'); }
    return it;
  }
  // which fraction names the shaded part now? (right; only the bottom scaled; added the same to both)
  function splitName(n, d, m, k) {
    var to = d * m, list = [[n * m, to], [n, to], [n + to - d, to]], c = cyc(list, k);
    return { group: 'split', dim: 'concept', claim: 'equiv-split', kind: 'choose', big: true, fig: { html: FS({ num: n, den: d, split: m, models: ['strip', 'area'], compact: true }) },
      choices: c.choices.map(function (f) { return fr(f[0], f[1]); }), ans: eqIndex(c.choices, [n, d]),
      say: T('This was ' + fs([n, d]) + '. ~ Each part is split into ' + m + '. ~~ What fraction is shaded now?'),
      detect: function (i) { return i === c.at(1) ? ['one-part-scaled'] : i === c.at(2) ? ['additive-equivalence'] : ['slip']; } };
  }
  function microSplit() {
    return { group: 'split', dim: 'concept', support: true, micro: true, microFor: ['additive-equivalence', 'one-part-scaled'], screens: [
      { kind: 'talk', fig: lines([[2, 3], [4, 5]]), say: T('Adding 2 to the top and the bottom ~ turns 2/3 into 4/5. ~ On the number lines ~ they are different points: ~ 4/5 is farther right.') },
      { kind: 'tool', tool: 'fsplit', cfg: splitCfg(2, 3, true), check: function (st) { var s = strip2(st); return !!s && s.split === 2; }, example: { split: 2 },
        diag: function () { return T('Press + once: ~ each third splits into 2.'); }, say: T('Split each third into 2. ~ Watch the top and the bottom.'),
        done: T('2 times as many parts, ~ and 2 times as many shaded. ~ 2/3 = 4/6, ~ the same point.') }
    ] };
  }

  /* ---------- missing numbers and simplifying ---------- */
  function missNum(n, d, to, support) {
    var x = scale(n, d, to);
    var it = { group: 'missing', dim: 'procedure', claim: 'equiv-missing', kind: 'dial', ans: x, data: { calc: [n, '×', to, '÷', d] }, dial: { places: ['t', 'o'] }, fig: { html: eqFig(fr(n, d), fr('?', to)) },
      say: T(fs([n, d]) + ' = ?/' + to),
      detect: function (v) { if (v === n + to - d) return ['additive-equivalence']; if (v === n) return ['one-part-scaled']; return ['slip']; } };
    if (!support) { it.peek = { html: FS({ num: n, den: d, split: to / d, models: ['strip'], compact: true }) }; it.peekLabel = 'Show me with a strip'; }
    if (support) { it.support = true; it.fig = { html: FS({ num: n, den: d, split: to / d, models: ['strip', 'line'], eq: 'hide', hideNew: true, compact: true }) }; it.say = T('Each part is split into ' + (to / d) + '. ~ Count the shaded pieces. ~ ' + fs([n, d]) + ' = ?/' + to); }
    return it;
  }
  function missDen(n, d, nn) {
    var x = scale(d, n, nn);
    return { group: 'missing', dim: 'procedure', claim: 'equiv-missing', kind: 'dial', ans: x, data: { calc: [d, '×', nn, '÷', n] }, dial: { places: ['t', 'o'] }, fig: { html: eqFig(fr(n, d), fr(nn, '?')) },
      say: T(fs([n, d]) + ' = ' + nn + '/?'), peek: { html: FS({ num: n, den: d, split: x / d, models: ['strip'], compact: true }) }, peekLabel: 'Show me with a strip',
      detect: function (v) { if (v === d + nn - n) return ['additive-equivalence']; if (v === d) return ['one-part-scaled']; return ['slip']; } };
  }
  // simplify by joining pieces: n/d = ?/to with to < d
  function simpNum(n, d, to) {
    var x = scale(n, d, to);
    return { group: 'missing', dim: 'procedure', claim: 'equiv-missing', kind: 'dial', ans: x, data: { calc: [n, '×', to, '÷', d] }, dial: { places: ['t', 'o'] }, fig: { html: eqFig(fr(n, d), fr('?', to)) },
      say: T('Join the pieces into bigger parts. ~ ' + fs([n, d]) + ' = ?/' + to), peek: { html: FS({ num: x, den: to, split: d / to, models: ['strip'], compact: true }) }, peekLabel: 'Show me with a strip',
      detect: function (v) { if (v === n - (d - to)) return ['additive-equivalence']; if (v === n) return ['one-part-scaled']; return ['slip']; } };
  }
  function microMissing() {
    return { group: 'missing', dim: 'procedure', support: true, micro: true, microFor: ['additive-equivalence', 'one-part-scaled'], screens: [
      { kind: 'talk', fig: { html: FS({ num: 3, den: 4, split: 3, models: ['strip', 'area'], eq: true, compact: true }) }, say: T('Splitting each fourth into 3 ~ makes 3 times as many pieces in all, ~ and 3 times as many shaded. ~ Multiply the top and the bottom by the same number.') },
      { kind: 'dial', fig: { html: FS({ num: 2, den: 5, split: 2, models: ['strip'], eq: 'hide', compact: true }) }, ans: 4, data: { calc: [2, '×', 2] }, dial: { places: ['t', 'o'] }, say: T('Each fifth is split into 2. ~ 2/5 = ?/10'), done: T('4/10. ~ 2 × 2 on top, ~ 5 × 2 on the bottom.') }
    ] };
  }

  /* ---------- the number line ---------- */
  function lineItem(n, d, parts, max, support) {
    var x = scale(n, d, parts);
    var it = { group: 'line', dim: 'procedure', claim: 'line', kind: 'tool', tool: 'fline', cfg: { max: max || 1, parts: parts, allow: { parts: false }, readout: 'hidden', strip: !!support, labels: support ? 'all' : 'wholes' },
      check: function (st) { return pt(st) === x && st.parts === parts; }, example: { point: { num: x, den: parts } },
      detect: function (st) { var k = pt(st); if (k === null) return ['slip']; if (k === x - 1 || k === x + 1) return ['count-ticks']; if (k === n && n !== x) return ['numerators-only']; return ['slip']; },
      diag: function (st) { return pt(st) === null ? T('Tap the line to place the point.') : T('Count the spaces from 0. ~ How many ' + ords(parts) + ' make ' + fs([n, d]) + '?'); },
      say: T('This line is cut into ' + ords(parts) + '. ~ Put the point at ' + fs([n, d]) + '.') };
    if (support) { it.support = true; it.say = T('The line is cut into ' + ords(parts) + '. ~ ' + fs([n, d]) + ' = ' + x + '/' + parts + '. ~ Move the point there.'); }
    return it;
  }
  function lineNames(n, d, m, k) { // which two fractions name this point?
    var to = d * m, list = [fs([n, d]) + ' and ' + fs([n * m, to]), fs([n, d]) + ' and ' + fs([n + to - d, to]), fs([n, to]) + ' and ' + fs([n * m, to])], c = cyc(list, k);
    return { group: 'line', dim: 'concept', claim: 'line', kind: 'choose', fig: lineFig({ parts: to, points: [{ num: n * m, den: to, label: 'P' }] }), choices: c.choices, ans: c.ans,
      say: T('The line is cut into ' + ords(to) + '. ~~ Which two fractions name point P?'), detect: function (i) { return i === c.at(1) ? ['additive-equivalence'] : ['one-part-scaled']; } };
  }
  function microTicks() {
    return { group: 'line', dim: 'procedure', support: true, micro: true, microFor: ['count-ticks', 'numerators-only'], screens: [
      { kind: 'talk', fig: lineFig({ parts: 8, point: { num: 6, den: 8 }, hops: true }), say: T('Count the spaces, ~ not the marks. ~ 6 hops of an eighth ~ is 6/8. ~ It is the same point as 3/4.') },
      { kind: 'tool', tool: 'fline', cfg: { max: 1, parts: 6, allow: { parts: false }, readout: 'live' }, check: function (st) { return pt(st) === 4; }, example: { point: { num: 4, den: 6 } },
        diag: function () { return T('Count the hops from 0. ~ 2 sixths fit in each third.'); }, say: T('Put the point at 2/3. ~ This line is cut into sixths.'), done: T('4 hops of a sixth. ~ 2/3 = 4/6.') }
    ] };
  }

  /* ---------- compare: same denominator, same numerator, unlike ---------- */
  function sym(group, claim, a, b, support, sayOver) {
    var it = { group: group, dim: 'procedure', claim: claim, kind: 'choose', big: true, choices: SYM.slice(), ans: symAns(a, b), data: { aVal: val(a), bVal: val(b) }, fig: { html: cmpFig(a, b) },
      say: sayOver || T('Compare ' + fs(a) + ' and ' + fs(b) + '. ~~ Choose the symbol.'), detect: function (i) { return [tagFor(a, b, i)]; } };
    if (!support) { it.peek = lines([a, b]); it.peekLabel = 'Show me on number lines'; }
    if (support) { it.support = true; it.fig = lines([a, b]); it.say = T('Both lines go from 0 to 1. ~ The point farther right is greater. ~ Compare ' + fs(a) + ' and ' + fs(b) + '.'); }
    return it;
  }
  function microSameNum() {
    return { group: 'compare', dim: 'concept', support: true, micro: true, microFor: ['bigger-denominator-bigger', 'reverse-rule'], screens: [
      { kind: 'talk', fig: lines([[1, 5], [1, 8]]), say: T('1/5 and 1/8. ~ Eighths are smaller pieces than fifths, ~ so 1/8 is closer to 0. ~ 1/8 < 1/5. ~ But with the same bottom number, ~ the pieces are the same size: ~ more pieces is more.') },
      { kind: 'choose', fig: lines([[3, 8], [5, 8]]), big: true, choices: SYM.slice(), ans: 1, data: { aVal: 3 / 8, bVal: 5 / 8 }, say: T('Compare 3/8 and 5/8.'), right: T('3/8 < 5/8. ~ Same-sized pieces, ~ and 3 is fewer than 5.'), hint: T('Which point is farther right?') }
    ] };
  }
  function microUnlike() {
    return { group: 'compare', dim: 'concept', support: true, micro: true, microFor: ['numerators-only', 'additive-equivalence'], screens: [
      { kind: 'talk', fig: lines([[3, 8], [2, 3]]), say: T('3/8 and 2/3. ~ 3 is more than 2, ~ but eighths are small pieces. ~ 3/8 is less than 1/2, ~ and 2/3 is more. ~ So 3/8 < 2/3.') },
      { kind: 'tool', tool: 'fsplit', cfg: { num: 3, den: 4, models: ['strip', 'line'], readout: 'live' }, check: function (st) { var s = strip2(st); return !!s && s.d === 8; }, example: { split: 2 },
        diag: function () { return T('We want eighths. ~ Split each fourth into 2.'); }, say: T('Compare 3/4 and 5/8. ~ First make 3/4 into eighths.'), done: T('3/4 = 6/8, ~ and 6/8 > 5/8. ~ So 3/4 > 5/8.') }
    ] };
  }

  /* ---------- benchmarks ---------- */
  function halfItem(f, k, support) {
    var list = ['Less than 1/2', 'More than 1/2', 'Equal to 1/2'], ans = same(f, [1, 2]) ? 2 : val(f) > 0.5 ? 1 : 0, c = cyc(list, (3 - ans + k) % 3);
    var it = { group: 'bench', dim: 'concept', claim: 'compare-bench', kind: 'choose', choices: c.choices, ans: c.choices.indexOf(list[ans]), fig: { html: eqFig(fr(f[0], f[1]), fr(1, 2) + ' ?') },
      say: T('Is ' + fs(f) + ' less than, ~ more than, ~ or equal to 1/2?'),
      detect: function (i) { var j = list.indexOf(c.choices[i]); return j === 1 ? ['numerators-only'] : j === 0 ? ['reverse-rule'] : ['numerators-only']; } };
    if (c.choices[it.ans] !== list[ans]) throw new Error('g4-frac-equiv: half key');
    if (!support) { it.peek = lines([f, [1, 2]]); it.peekLabel = 'Show me on number lines'; }
    if (support) { it.support = true; it.fig = { html: FS({ num: f[0], den: f[1], models: ['line'], labels: 'ends', hideNew: true }) + FS({ num: 1, den: 2, models: ['line'], labels: 'none', hideNew: true }) }; it.say = T('Half of ' + f[1] + ' is ' + (f[1] / 2) + '. ~ Is ' + fs(f) + ' less than, ~ more than, ~ or equal to 1/2?'); }
    return it;
  }
  function microHalf() {
    return { group: 'bench', dim: 'concept', support: true, micro: true, microFor: ['numerators-only', 'reverse-rule'], screens: [
      { kind: 'talk', fig: lines([[5, 12], [1, 2]]), say: T('1/2 of 12 pieces is 6 pieces. ~ 5/12 has only 5, ~ so 5/12 < 1/2, ~ even though 5 is a big number.') },
      { kind: 'choose', fig: lines([[4, 10], [1, 2]], { hide: true }), choices: ['Less than 1/2', 'More than 1/2', 'Equal to 1/2'], ans: 0, say: T('Half of 10 is 5. ~ Is 4/10 less than, ~ more than, ~ or equal to 1/2?'), hint: T('Is 4 less than 5?'), right: T('Less. ~ 4/10 < 5/10, ~ and 5/10 = 1/2.') }
    ] };
  }
  function microGap() {
    return { group: 'bench', dim: 'concept', support: true, micro: true, microFor: ['gap-thinking'], screens: [
      { kind: 'talk', fig: lines([[5, 6], [7, 8]]), say: T('5/6 and 7/8 are both one piece short of 1. ~ But the pieces are not the same size. ~ The missing 1/8 is smaller than the missing 1/6, ~ so 7/8 is closer to 1.') },
      { kind: 'choose', fig: lines([[2, 3], [3, 4]]), big: true, choices: SYM.slice(), ans: 1, data: { aVal: 2 / 3, bVal: 3 / 4 }, say: T('Both are one piece short of 1. ~ Compare 2/3 and 3/4.'), hint: T('Which missing piece is smaller: ~ 1/3 or 1/4?'), right: T('2/3 < 3/4. ~ 3/4 misses only 1/4.') }
    ] };
  }

  /* ---------- the same whole and equal parts ---------- */
  function wholesItem(k, support) {
    var c = cyc(['No: the bars are not the same size', 'Yes: 1/2 > 1/4, so Lina ate more'], k);
    var it = { group: 'whole', dim: 'concept', claim: 'same-whole', kind: 'choose', choices: c.choices, ans: c.ans, fig: bars([{ w: 150, d: 2, n: 1, lab: 'Lina' }, { w: 450, d: 4, n: 1, lab: 'Omar' }]),
      say: T('Lina ate 1/2 of a small date bar. ~ Omar ate 1/4 of a big one. ~~ Does 1/2 > 1/4 tell us Lina ate more?'), detect: function (i) { return i === c.at(1) ? ['different-wholes'] : ['slip']; } };
    if (support) { it.support = true; it.say = T('Look at the two wholes first. ~ Lina ate 1/2 of the small bar. ~ Omar ate 1/4 of the big bar. ~~ Does 1/2 > 1/4 tell us Lina ate more?'); }
    return it;
  }
  function unequalItem(n, k) {
    var c = cyc(['No: the parts are not equal', 'Yes: it has ' + n + ' parts'], k), sz = [1.6, 0.7, 1.2, 0.5, 1, 0.9].slice(0, n);
    return { group: 'whole', dim: 'concept', claim: 'same-whole', kind: 'choose', choices: c.choices, ans: c.ans, fig: bars([{ w: 440, d: n, n: 1, lab: '', unequal: sz }]),
      say: T('Faisal says the shaded part is 1/' + n + ' of the strip. ~~ Is he right?'), detect: function (i) { return i === c.at(1) ? ['unequal-parts'] : ['slip']; } };
  }
  function wholesSame(k) {
    var c = cyc(['1/3 of the big tray', '1/2 of the small tray', 'They are the same'], k);
    return { group: 'whole', dim: 'concept', claim: 'same-whole', kind: 'choose', choices: c.choices, ans: c.ans, fig: bars([{ w: 200, d: 2, n: 1, lab: 'small tray' }, { w: 450, d: 3, n: 1, lab: 'big tray' }]),
      say: T('Two kunafa trays, ~ one small, ~ one big. ~~ Which is more kunafa?'), detect: function (i) { return i === c.at(1) ? ['different-wholes'] : ['slip']; } };
  }
  function microWhole() {
    return { group: 'whole', dim: 'concept', support: true, micro: true, microFor: ['different-wholes', 'unequal-parts'], screens: [
      { kind: 'talk', fig: bars([{ w: 160, d: 2, n: 1, lab: '1/2 of a small bar' }, { w: 440, d: 4, n: 1, lab: '1/4 of a big bar' }]), say: T('1/2 > 1/4 is true ~ only for the same whole. ~ Here the big bar is much bigger, ~ so its 1/4 is more chocolate. ~ And fourths must be 4 equal parts.') },
      { kind: 'choose', fig: bars([{ w: 440, d: 4, n: 1, lab: '', unequal: [1.6, 0.7, 1.2, 0.5] }, { w: 440, d: 4, n: 1, lab: '' }]), choices: ['The top strip', 'The bottom strip'], ans: 1, say: T('Which strip shows 1/4 shaded?'), hint: T('Are all 4 parts the same size?'), right: T('The bottom one: ~ 4 equal parts.') }
    ] };
  }

  /* ---------- more than one way (the Flexible dimension) ---------- */
  // rename to a common denominator with the tool, then compare
  function flexRename(a, b) { // b's denominator is a multiple of a's
    var k = b[1] / a[1];
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      sym(null, null, a, b, false, T('Compare ' + fs(a) + ' and ' + fs(b) + '. ~ Use any way you like.')),
      { kind: 'tool', tool: 'fsplit', cfg: { num: a[0], den: a[1], models: ['strip', 'line'], readout: 'live' }, check: function (st) { var s = strip2(st); return !!s && s.d === b[1]; }, example: { split: k },
        detect: function () { return ['slip']; }, diag: function () { return T('Make ' + ords(b[1]) + ': ~ split each part into ' + k + '.'); },
        say: T('Now show it a second way. ~ Rename ' + fs(a) + ' in ' + ords(b[1]) + ', ~ then look at ' + fs(b) + '.'), done: T(fs(a) + ' = ' + fs([a[0] * k, b[1]]) + '. ~ Now both are ' + ords(b[1]) + '.') }
    ].map(function (s) { delete s.group; delete s.claim; delete s.dim; return s; }) };
  }
  // a benchmark, then a common denominator, for the same pair
  function flexBench(a, b) {
    var L = a[1] * b[1] / gcd(a[1], b[1]), c = cyc(['Rename both with ' + L + ' as the bottom number', 'Compare the top numbers only', 'Add to make the bottom numbers the same'], 1);
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      { kind: 'choose', big: true, choices: SYM.slice(), ans: symAns(a, b), data: { aVal: val(a), bVal: val(b) }, fig: { html: cmpFig(a, b) }, peek: lines([a, b]), peekLabel: 'Show me on number lines', say: T('Use 1/2 to help. ~ Compare ' + fs(a) + ' and ' + fs(b) + '.'), detect: function (i) { return [tagFor(a, b, i)]; } },
      { kind: 'choose', choices: c.choices, ans: c.ans, fig: { html: cmpFig(a, b) }, say: T('A second way: ~ how else could we compare ' + fs(a) + ' and ' + fs(b) + '?'), detect: function (i) { return i === c.at(1) ? ['numerators-only'] : ['additive-equivalence']; } }
    ] };
  }
  function gcd(x, y) { return y ? gcd(y, x % y) : x; }
  function flexLineMiss(n, d, to) {
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      flexScr(lineItem(n, d, to)),
      flexScr(missNum(n, d, to), T('Now write it a second way: ~ ' + fs([n, d]) + ' = ?/' + to))
    ] };
  }
  function flexSupport() {
    var it = sym('twoways', 'flexible', [2, 3], [5, 6], true); it.dim = 'flexible';
    it.say = T('Two ways to see it: ~ the lines, ~ or 2/3 = 4/6. ~ Compare 2/3 and 5/6.');
    return it;
  }
  function microTwoWays() {
    return { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: { html: '<div class="ad-ways"><div><b>Common denominator</b>3/4 = 9/12<br>2/3 = 8/12<br>9/12 &gt; 8/12</div><div><b>Benchmark</b>3/8 &lt; 1/2<br>4/7 &gt; 1/2<br>so 3/8 &lt; 4/7</div></div>' },
        say: T('Two ways to compare. ~ Rename both with the same bottom number, ~ or use 1/2 as a benchmark. ~ Pick the easier one for each pair.') },
      { kind: 'choose', choices: ['Use 1/2 as a benchmark', 'Rename both in twelfths'], ans: 0, fig: { html: cmpFig([2, 5], [5, 8]) }, say: T('Which way is quicker for 2/5 and 5/8?'), hint: T('Is each one more or less than 1/2?'), right: T('Yes! ~ 2/5 < 1/2 < 5/8. ~ No renaming needed.') }
    ] };
  }

  /* ---------- transfer ---------- */
  function scoop(n, d, u, say, fig) {
    var x = scale(n, d, u);
    return { group: 'recipe', claim: 'apply', kind: 'dial', peek: { html: FS({ num: n, den: d, split: u / d, models: ['strip'], compact: true }) }, peekLabel: 'Show me with a strip', ans: x, data: { calc: [n, '×', u, '÷', d] }, dial: { places: ['t', 'o'] }, fig: { html: fig }, say: T(say),
      detect: function (v) { if (v === n + u - d) return ['additive-equivalence']; if (v === n) return ['one-part-scaled']; return ['slip']; } };
  }
  function race(a, b, nameA, nameB, say, fig) {
    return { group: 'race', claim: 'apply', kind: 'choose', peek: lines([a, b]), peekLabel: 'Show me on number lines', choices: [nameA, nameB, 'The same distance'], ans: symAns(a, b), data: { aVal: val(a), bVal: val(b) }, fig: { html: fig }, say: T(say),
      detect: function (i) { return [tagFor(a, b, i)]; } };
  }

  G23.module({
    id: 'g4-frac-equiv', title: 'Equivalent and comparing fractions', grade: '4', strand: 'Fractions', icon: '🟰', retainGroups: ['split', 'missing', 'compare', 'bench'],
    autoFrac: true, // g23/engine.js draws plain fractions (3/4, 2 1/2) stacked in captions, feedback, choices, notes and figures
    claims: {
      'equiv-split': 'Makes equivalent fractions by splitting every part into n equal pieces, and explains why a/b = (n × a)/(n × b)',
      'equiv-missing': 'Finds a missing numerator or denominator (3/4 = ?/12) and simplifies by joining pieces (6/8 = 3/4)',
      'line': 'Places fractions on a number line and names one point with several equivalent fractions',
      'compare-same': 'Compares fractions with the same denominator or the same numerator by the number and size of the pieces',
      'compare-unlike': 'Compares fractions with different denominators by renaming them with a common denominator',
      'compare-bench': 'Compares fractions with the benchmarks 0, 1/2 and 1, and by the size of the missing piece',
      'same-whole': 'Knows a comparison only holds for the same whole cut into equal parts',
      'apply': 'Uses equivalent and compared fractions in new situations (measuring cups, distances)',
      'flexible': 'Compares or renames the same fractions in two ways: a common denominator, a benchmark, the number line'
    },
    misconceptions: {
      'additive-equivalence': { label: 'Adds the same number to the top and the bottom (2/3 = 4/5)', foundational: true, warmup: 'g4-add' },
      'one-part-scaled': { label: 'Multiplies only the top or only the bottom (2/3 = 4/3, or 2/3 = 2/6)', foundational: true, warmup: 'g4-split' },
      'numerators-only': { label: 'Compares only the top numbers (3/8 > 2/3 because 3 > 2)', foundational: true, warmup: 'g4-bench' },
      'bigger-denominator-bigger': { label: 'Thinks a bigger denominator means a bigger fraction (1/8 > 1/5)', foundational: true, warmup: 'g4-bench' },
      'reverse-rule': { label: 'Over-uses "bigger number, smaller piece" when the pieces are the same size (3/8 > 5/8)', warmup: 'g4-bench' },
      'gap-thinking': { label: 'Thinks fractions one piece short of 1 are equal (5/6 = 7/8)', warmup: 'g4-gap' },
      'different-wholes': { label: 'Compares fractions of different-sized wholes as if the wholes were the same' },
      'unequal-parts': { label: 'Accepts unequal parts as fourths (or thirds, fifths ...)' },
      'count-ticks': { label: 'Counts tick marks instead of spaces on the number line' }
    },
    probes: {
      'additive-equivalence': { confirm: [0], screen: { kind: 'choose', say: T('Quick question. ~ Sam says 1/2 = 2/3, ~ because he added 1 to the top and the bottom. ~~ Is he right?'), choices: ['Yes: adding the same to both keeps it equal', 'No: 2/3 is more than 1/2'], ans: 1 } },
      'one-part-scaled': { confirm: [1, 2], screen: { kind: 'choose', big: true, say: T('Quick question. ~ Split each fifth of 2/5 into 3 pieces. ~~ What is the new name?'), choices: [fr(6, 15), fr(6, 5), fr(2, 15)], ans: 0 } },
      'numerators-only': { confirm: [0], alt: { 2: 'additive-equivalence' }, screen: { kind: 'choose', say: T('Quick question. ~ Which is greater: ~ 3/8 or 2/3?'), choices: ['3/8, because 3 is more than 2', '2/3, because it is more than 1/2', 'They are equal'], ans: 1 } },
      'bigger-denominator-bigger': { confirm: [0], screen: { kind: 'choose', say: T('Quick question. ~ Which is greater: ~ 1/8 or 1/5?'), choices: ['1/8, because 8 is bigger', '1/5, because fifths are bigger pieces', 'They are equal'], ans: 1 } },
      'reverse-rule': { confirm: [0], screen: { kind: 'choose', say: T('Quick question. ~ 3/8 or 5/8 of the same tray: ~ which is more?'), choices: ['3/8: smaller numbers mean bigger pieces', '5/8: the pieces are the same size, and there are more'], ans: 1 } },
      'gap-thinking': { confirm: [0], screen: { kind: 'choose', say: T('Quick question. ~ 5/6 and 7/8 are both one piece short of 1. ~~ Are they equal?'), choices: ['Yes: both are one piece from 1', 'No: 1/8 is a smaller gap, so 7/8 is more'], ans: 1 } },
      'different-wholes': { confirm: [0], screen: { kind: 'choose', say: T('Quick question. ~ 1/2 of a small cake ~ and 1/2 of a big cake. ~~ Is that the same amount?'), choices: ['Yes: both are 1/2', 'No: the wholes are different sizes'], ans: 1 } },
      'unequal-parts': { confirm: [0], screen: { kind: 'choose', fig: bars([{ w: 420, d: 4, n: 0, lab: '', unequal: [1.6, 0.7, 1.2, 0.5] }]), say: T('Quick question. ~ Is this strip cut into fourths?'), choices: ['Yes: it has 4 parts', 'No: the parts are not equal'], ans: 1 } },
      'count-ticks': { confirm: [0], screen: { kind: 'choose', fig: lineFig({ parts: 5 }), say: T('Quick question. ~ How many equal spaces ~ are there from 0 to 1?'), choices: ['6', '5', '4'], ans: 1 } }
    },
    warmups: {
      'g4-add': { title: 'Sam adds 2 to the top and the bottom', skill: 'g4-frac-equiv',
        demo: { tool: 'fsplit', cfg: { num: 2, den: 3, models: ['strip', 'area', 'line'], readout: 'live' } },
        launch: 'Write 2/3 = 4/5 on the board. Say: "Sam added 2 to the top and 2 to the bottom. Is it still the same amount?" Thumbs up or down.',
        steps: ['Take votes before showing anything.', 'Draw two number lines, 0 to 1, one in thirds and one in fifths. Mark 2/3 and 4/5: different points.', 'Split each third into 2 with the tool: 4/6, same point as 2/3. Ask what happened to the top and the bottom.'],
        talk: ['Why does multiplying keep the amount but adding does not?', 'Name 2/3 with twelfths. How did you know?'],
        listen: 'Listen for "every part is split, so there are n times as many pieces and n times as many shaded". Students who add the same number treat the top and the bottom as separate counts.' },
      'g4-split': { title: 'Split every part', skill: 'g4-frac-equiv',
        demo: { tool: 'fsplit', cfg: { num: 3, den: 4, models: ['strip', 'area'], readout: 'live' } },
        launch: 'Show 3/4 on the area model. Ask: "Omar says 3/4 = 6/4 because he doubled. Lina says 3/4 = 3/8. Who is right?"',
        steps: ['Split each fourth into 2 with the crosswise line. Count: 8 pieces in all, 6 shaded.', 'Point out that both numbers doubled: 3 × 2 over 4 × 2.', 'Show 6/4 is more than a whole, and 3/8 is less than 1/2. Neither is 3/4.'],
        talk: ['When each part is split into 3, what happens to the number of shaded pieces? To the number of pieces in all?', 'Why does the shaded area stay the same?'],
        listen: 'Listen for both numbers changing together. Students who change only one number have not linked the bottom to the size of the pieces.' },
      'g4-bench': { title: 'Which is greater, and how do you know?', skill: 'g4-frac-equiv',
        demo: { tool: 'fline', cfg: { max: 1, parts: 8, allow: { parts: true }, denoms: [2, 3, 4, 5, 6, 8, 10, 12], readout: 'live' } },
        launch: 'Write 3/8 and 2/3. Ask: "Arjun says 3/8 is greater because 3 is more than 2. Do you agree?"',
        steps: ['Ask where each fraction is compared with 1/2. 3/8 is less than 4/8 = 1/2; 2/3 is more than 1/2.', 'Place both on number lines of the same length to check.', 'Repeat with 1/8 and 1/5: which pieces are bigger?'],
        talk: ['When is comparing the tops enough? (Same denominator.)', 'When is comparing the bottoms enough? (Same numerator.)'],
        listen: 'Listen for "it depends on the size of the pieces, not just how many". Students who say 3/8 is greater compare the tops only.' },
      'g4-gap': { title: 'One piece short of a whole', skill: 'g4-frac-equiv',
        demo: { tool: 'fline', cfg: { max: 1, parts: 6, allow: { parts: true }, denoms: [6, 8], readout: 'live' } },
        launch: 'Write 5/6 and 7/8. Say: "Both are one piece short of 1, so they are equal." True or false?',
        steps: ['Show 5/6 on a line in sixths and 7/8 on a line in eighths, lined up.', 'Look at the gaps to 1: 1/6 and 1/8. Which gap is smaller?', 'The smaller gap is closer to 1, so 7/8 > 5/6.'],
        talk: ['Which is closer to 1: 9/10 or 4/5? Why?', 'Can two fractions be the same distance from 1 and not be equal?'],
        listen: 'Listen for comparing the missing pieces, not just counting them.' }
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
      dialHint: T('Not quite. ~ Multiply the top and the bottom by the same number.'),
      solveHint: T('Not quite. ~ Picture the strips to help.'),
      'hint_additive-equivalence': T('Adding the same number changes the amount. ~ Split the parts: ~ multiply instead.'),
      'hint_one-part-scaled': T('Both numbers change together: ~ more pieces in all, ~ and more of them shaded.'),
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
      /* 1. challenge: the walk to the AISR gate, before any teaching */
      { key: 'challenge', screens: [
        { kind: 'choose', predict: true, fig: { html: shop('<span class="pv-ico">🚶🏽‍♀️</span>Reem<b>' + fr(2, 3) + '</b>of the way', '<span class="pv-ico">🚶🏻</span>Omar<b>' + fr(8, 12) + '</b>of the way') },
          say: T('Reem and Omar walk the same path to the AISR gate. ~ Reem has walked 2/3 of the way. ~ Omar has walked 8/12. ~~ Who has walked farther?'), choices: ['Reem', 'Omar', 'The same'], after: T('Let\'s put them on the path and see.') },
        { kind: 'talk', fig: lines([[2, 3], [8, 12]]), say: T('The same point! ~ 2/3 and 8/12 ~ are two names for the same place on the path.') }
      ] },

      /* 2. explore: the new tool, find other names for 2/3 */
      { key: 'explore', screens: [
        { kind: 'tool', tool: 'fsplit', cfg: { num: 2, den: 3, models: ['strip', 'area', 'line'], readout: 'live' }, example: { split: 4 },
          goal: function (st) { var s = strip2(st); return !!s && s.split >= 3; },
          say: T('Here is 2/3 three ways: ~ a strip, ~ a tray, ~ and a number line. ~ Split each part with + or the slider. ~ Watch every picture ~ and the equation.'), goalSay: T('More pieces, ~ new names, ~ but the shaded amount and the point never move!') }
      ] },

      /* 3. discover: test "add the same", then splitting; always, sometimes or never */
      { key: 'discover', screens: [
        { kind: 'choose', predict: true, fig: { html: eqFig(fr(2, 3), fr(4, 5) + ' ?') }, say: T('Sam says 2/3 = 4/5, ~ because he added 2 to the top ~ and 2 to the bottom. ~~ Do you agree?'), choices: ['Yes', 'No', 'Not sure'], after: T('Let\'s test it on number lines.') },
        { kind: 'choose', ev: 'visual', claim: 'equiv-split', fig: lines([[2, 3], [4, 5]]), say: T('Here are 2/3 and 4/5 on lines of the same length. ~~ Are they the same point?'), choices: ['No: 4/5 is farther right', 'Yes: the same point'], ans: 0,
          hint: T('Look at the two red dots.'), right: T('Right! ~ Adding 2 to both ~ made a bigger fraction.') },
        { kind: 'tool', ev: 'visual', claim: 'equiv-split', tool: 'fsplit', cfg: { num: 2, den: 3, models: ['strip', 'line'], readout: 'live' }, check: function (st) { var s = strip2(st); return !!s && s.d === 6; }, example: { split: 2 },
          diag: function () { return T('Split each third into 2.'); }, say: T('Now split each third into 2.'), done: T('2/3 = 4/6. ~ Both numbers were multiplied by 2, ~ and the point did not move.') },
        { kind: 'choose', ev: 'visual', claim: 'equiv-split', fig: { html: FS({ num: 2, den: 3, split: 4, models: ['strip', 'area'], eq: true, compact: true }) }, say: T('Always, sometimes or never? ~ Splitting each part into n ~ multiplies the top and the bottom by n.'),
          choices: ['Always', 'Sometimes', 'Never'], ans: 0, hint: T('Count the pieces in all ~ and the shaded pieces.'), right: T('Always! ~ n times as many pieces, ~ and n times as many shaded. ~ The amount stays the same.'),
          note: 'To make an equivalent fraction, [multiply|add|subtract] the top and the bottom by the same number.' }
      ] },

      /* 4. notes: words, splitting, comparing, benchmarks */
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'talk', ev: null, fig: { html: '<div class="pv-shop"><div><span class="pv-ico">🟰</span><b>equivalent</b><small>متكافئة · the same amount</small></div><div><b>' + fr(3, 4) + '</b><small>بسط · numerator</small><small>مقام · denominator</small></div><div><span class="pv-ico">📍</span><b>' + fr(1, 2) + '</b><small>مرجع · benchmark</small></div></div>' },
          say: T('Equivalent fractions name the same amount, ~ the same point on the number line. ~ A benchmark like 1/2 ~ helps us compare.'), note: 'Equivalent fractions are at the [same point|next point|end] of the number line.' },
        { kind: 'tool', claim: 'equiv-split', tool: 'fsplit', cfg: { num: 3, den: 4, models: ['strip', 'area', 'line'], readout: 'live' }, check: function (st) { var s = strip2(st); return !!s && s.d === 12; }, example: { split: 3 },
          diag: function () { return T('We need 12 pieces. ~ Split each fourth into 3.'); }, say: T('Make 3/4 into twelfths.'), done: T('3/4 = 9/12. ~ 3 × 3 over 4 × 3.'), note: 'Splitting each fourth into 3 means [× 3|+ 3|× 4] on the top and the bottom.' },
        { kind: 'choose', claim: 'compare-same', fig: lines([[1, 5], [1, 8]]), big: true, choices: SYM.slice(), ans: 0, data: { aVal: 1 / 5, bVal: 1 / 8 }, say: T('Compare 1/5 and 1/8.'),
          hint: T('Which pieces are bigger: ~ fifths or eighths?'), right: T('1/5 > 1/8. ~ Same top, ~ and fifths are bigger pieces.'), note: 'With the same top number, the fraction with the [smaller|bigger|same] bottom number is greater.' },
        { kind: 'choose', claim: 'compare-bench', fig: lines([[3, 8], [3, 5]]), big: true, choices: SYM.slice(), ans: 1, data: { aVal: 3 / 8, bVal: 3 / 5 }, say: T('3/8 is less than 1/2. ~ 3/5 is more than 1/2. ~ Compare 3/8 and 3/5.'),
          hint: T('Which one is past 1/2?'), right: T('3/8 < 3/5. ~ 1/2 sits between them.'), note: 'If one fraction is less than 1/2 and the other is more, the [second|first] one is greater.' },
        { kind: 'mynotes', ev: null, say: T('Now write your notes. ~ Tap the missing word in each one.') }
      ] },

      /* 5. guided: decide what to do, then do it; the line; find the mistake; compare */
      { key: 'guided', groups: ['split', 'line', 'mistake', 'compare'], bank: [
        { group: 'split', dim: 'procedure', claim: 'equiv-split', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: FS({ num: 2, den: 5, models: ['strip'], compact: true }) }, say: T('We want tenths equal to 2/5. ~~ What should we do to each fifth?'), choices: ['Split each fifth into 2 pieces', 'Add 5 to the top and the bottom', 'Shade 5 more parts'], ans: 0,
            hint: T('How many tenths fit in one fifth?'), right: T('Yes! ~ 2 tenths in each fifth.') },
          { kind: 'tool', ev: 'guided', tool: 'fsplit', cfg: { num: 2, den: 5, models: ['strip', 'line'], readout: 'live' }, check: function (st) { var s = strip2(st); return !!s && s.d === 10; }, example: { split: 2 }, diag: function () { return T('Press + to split each fifth into 2.'); }, say: T('Split each fifth into 2.') },
          { kind: 'dial', ev: 'guided', fig: { html: eqFig(fr(2, 5), fr('?', 10)) }, ans: 4, data: { calc: [2, '×', 2] }, dial: { places: ['t', 'o'] }, say: T('2/5 = ?/10'), done: T('2/5 = 4/10.') }
        ] },
        { group: 'split', dim: 'procedure', claim: 'equiv-missing', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: FS({ num: 3, den: 4, split: 2, models: ['strip', 'area'], compact: true }) }, say: T('This is 6/8. ~ Join every 2 pieces into one part. ~~ How many parts are there now?'), choices: ['4', '6', '2'], ans: 0,
            hint: T('8 pieces, ~ joined in twos.'), right: T('Yes! ~ 4 parts: ~ fourths.') },
          { kind: 'tool', ev: 'guided', tool: 'fsplit', cfg: { num: 3, den: 4, split: 2, splits: [1, 2], models: ['strip', 'area'], readout: 'live' }, check: function (st) { var s = strip2(st); return !!s && s.split === 1; }, example: { split: 1 }, diag: function () { return T('Press − to join the pieces.'); }, say: T('Join the pieces back into fourths.') },
          { kind: 'dial', ev: 'guided', fig: { html: eqFig(fr(6, 8), fr('?', 4)) }, ans: 3, data: { calc: [6, '÷', 2] }, dial: { places: ['t', 'o'] }, say: T('6/8 = ?/4'), done: T('6/8 = 3/4. ~ Divide the top and the bottom by 2.') }
        ] },
        { group: 'line', dim: 'procedure', claim: 'line', screens: [
          { kind: 'tool', ev: 'guided', tool: 'fline', cfg: { max: 1, parts: 4, point: { num: 3, den: 4 }, denoms: [4, 8, 12], allow: { point: false }, readout: 'live' },
            check: function (st) { return st.parts === 12 && pt(st) === 9; }, example: { parts: 12, point: { num: 9, den: 12 } }, diag: function () { return T('Keep pressing + ~ until there are twelfths.'); },
            say: T('The Riyadh Metro train has gone 3/4 of the way to the next station. ~ Cut the line into twelfths.') },
          { kind: 'choose', ev: 'guided', big: true, say: T('So 3/4 = ?'), choices: [fr(9, 12), fr(3, 12), fr(11, 12)], ans: eqIndex([[9, 12], [3, 12], [11, 12]], [3, 4]), hint: T('Count the twelfths from 0 to the point.'), right: T('Yes! ~ 3/4 = 9/12, ~ one point, ~ two names.') }
        ] },
        { group: 'line', dim: 'procedure', claim: 'line', screens: [
          { kind: 'tool', ev: 'guided', tool: 'fline', cfg: { max: 2, parts: 4, allow: { parts: false }, readout: 'hidden', labels: 'wholes' }, check: function (st) { return pt(st) === 5; }, example: { point: { num: 5, den: 4 } },
            diag: function (st) { return pt(st) === null ? T('Tap the line to place the point.') : T('Count fourths from 0. ~ 4 fourths make 1.'); }, say: T('This line goes from 0 to 2, ~ cut into fourths. ~ Put the point at 5/4.') },
          { kind: 'choose', ev: 'guided', say: T('Is 5/4 more or less than 1?'), choices: ['More than 1', 'Less than 1'], ans: 0, hint: T('4/4 = 1.'), right: T('More! ~ 5/4 is one fourth past 1.') }
        ] },
        { group: 'mistake', dim: 'concept', claim: 'compare-unlike', screens: [
          { kind: 'choose', ev: 'guided', fig: lines([[3, 8], [2, 3]]), say: T('Arjun says 3/8 > 2/3, ~ because 3 > 2. ~~ Is he right?'), choices: ['Yes', 'No: 2/3 is farther right'], ans: 1, hint: T('Look at the red dots.'), right: T('Right! ~ 3/8 < 2/3.') },
          { kind: 'choose', ev: 'guided', say: T('What could Arjun check instead?'), choices: ['3/8 < 1/2 and 2/3 > 1/2', 'Only the bottom numbers: 8 > 3', 'Add 1 to 2/3 to get 3/4'], ans: 0, hint: T('Use a benchmark.'), right: T('Yes! ~ 1/2 sits between them.') }
        ] },
        { group: 'mistake', dim: 'concept', claim: 'equiv-split', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: eqFig(fr(3, 4), fr(3, 8) + ' ?') }, say: T('Noura says 3/4 = 3/8, ~ because she split each fourth in 2. ~~ Is she right?'), choices: ['Yes', 'No'], ans: 1, hint: T('After the split, ~ how many pieces are shaded?'), right: T('Right! ~ The shaded pieces double too.') },
          { kind: 'choose', ev: 'guided', big: true, say: T('So 3/4 = ?'), choices: [fr(6, 8), fr(3, 8), fr(5, 6)], ans: eqIndex([[6, 8], [3, 8], [5, 6]], [3, 4]), hint: T('Multiply the top and the bottom by 2.'), right: T('Yes! ~ 3/4 = 6/8.') }
        ] },
        { group: 'compare', dim: 'procedure', claim: 'compare-unlike', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: cmpFig([2, 3], [3, 4]) }, say: T('To compare 2/3 and 3/4, ~ which bottom number works for both?'), choices: ['12', '7', '6'], ans: 0, hint: T('Thirds and fourths both split evenly into ...'), right: T('Yes! ~ Twelfths.') },
          { kind: 'dial', ev: 'guided', fig: { html: eqFig(fr(2, 3), fr('?', 12)) }, ans: 8, data: { calc: [2, '×', 4] }, dial: { places: ['t', 'o'] }, say: T('2/3 = ?/12'), done: T('8/12.') },
          { kind: 'choose', ev: 'guided', big: true, fig: { html: cmpFig([8, 12], [9, 12]) }, choices: SYM.slice(), ans: 1, data: { aVal: 8 / 12, bVal: 9 / 12 }, say: T('3/4 = 9/12. ~ Compare 8/12 and 9/12.'), hint: T('Same-sized pieces.'), right: T('8/12 < 9/12, ~ so 2/3 < 3/4.') }
        ] },
        { group: 'compare', dim: 'procedure', claim: 'compare-bench', screens: [
          { kind: 'choose', ev: 'guided', fig: lines([[5, 6], [7, 8]]), say: T('5/6 and 7/8 are both one piece short of 1. ~~ Which missing piece is smaller?'), choices: ['1/8', '1/6'], ans: 0, hint: T('Eighths are smaller than sixths.'), right: T('Yes! ~ 1/8.') },
          { kind: 'choose', ev: 'guided', big: true, fig: { html: cmpFig([5, 6], [7, 8]) }, choices: SYM.slice(), ans: 1, data: { aVal: 5 / 6, bVal: 7 / 8 }, say: T('So compare 5/6 and 7/8.'), hint: T('The smaller gap is closer to 1.'), right: T('5/6 < 7/8.') }
        ] }
      ] },

      /* 6. on my own: seven kinds; a miss brings a follow-up, a lesson and a fresh try */
      { key: 'own', ev: 'independent', adaptive: true, groups: ['split', 'missing', 'line', 'compare', 'bench', 'whole', 'twoways'], bank: [
        splitItem(2, 3, 12), splitItem(3, 5, 10), splitItem(1, 4, 12), splitName(3, 4, 3, 1), splitName(2, 5, 2, 2), splitItem(3, 4, 8, true), microSplit(),
        missNum(3, 4, 12), missNum(2, 5, 10), missDen(3, 8, 9), simpNum(6, 8, 4), simpNum(8, 12, 3), missNum(7, 10, 100), missNum(2, 3, 9, true), microMissing(),
        lineItem(3, 4, 8), lineItem(2, 3, 12), lineItem(5, 4, 4, 2), lineItem(1, 2, 10), lineNames(2, 5, 2, 1), lineNames(3, 4, 2, 2), lineItem(1, 3, 6, 1, true), microTicks(),
        sym('compare', 'compare-same', [3, 8], [5, 8]), sym('compare', 'compare-same', [2, 5], [2, 9]), sym('compare', 'compare-same', [1, 6], [1, 4]), sym('compare', 'compare-unlike', [3, 4], [5, 8]), sym('compare', 'compare-unlike', [2, 3], [3, 5]), sym('compare', 'compare-unlike', [4, 6], [2, 3]),
        sym('compare', 'compare-unlike', [5, 6], [2, 3], true), microSameNum(), microUnlike(),
        halfItem([5, 12], 0), halfItem([4, 6], 1), halfItem([5, 10], 2), sym('bench', 'compare-bench', [5, 12], [3, 5]), sym('bench', 'compare-bench', [7, 8], [9, 10]), sym('bench', 'compare-bench', [4, 5], [5, 6]),
        halfItem([3, 8], 1, true), microHalf(), microGap(),
        wholesItem(0), unequalItem(4, 1), wholesSame(2), unequalItem(3, 0), wholesItem(1, true), microWhole(),
        flexRename([3, 4], [7, 8]), flexRename([2, 5], [3, 10]), flexBench([3, 8], [4, 7]), flexLineMiss(2, 3, 6), flexSupport(), microTwoWays()
      ] },

      /* 7. transfer: new settings, new kinds of task (measuring cups; who went farther) */
      { key: 'transfer', ev: 'transfer', groups: ['recipe', 'race'], bank: [
        scoop(3, 4, 8, 'A recipe in Mumbai needs 3/4 cup of rice flour. ~ Priya only has a 1/8 cup scoop. ~~ How many scoops?', shop('<span class="pv-ico">🍚</span>need<b>' + fr(3, 4) + '</b>cup', '<span class="pv-ico">🥄</span>scoop<b>' + fr(1, 8) + '</b>cup')),
        scoop(2, 3, 12, 'A date farm in Al-Ahsa fills a crate 2/3 full. ~ Each scoop is 1/12 of the crate. ~~ How many scoops?', shop('<span class="pv-ico">📦</span>fill<b>' + fr(2, 3) + '</b>of the crate', '<span class="pv-ico">🫘</span>scoop<b>' + fr(1, 12) + '</b>of the crate')),
        race([5, 8], [2, 3], 'Amara', 'Daniel', 'A relay in Nairobi. ~ Amara ran 5/8 of the track. ~ Daniel ran 2/3 of the same track. ~~ Who ran farther?', shop('<span class="pv-ico">🏃🏾‍♀️</span>Amara<b>' + fr(5, 8) + '</b>', '<span class="pv-ico">🏃🏽</span>Daniel<b>' + fr(2, 3) + '</b>')),
        race([7, 10], [3, 5], 'Lotte', 'Sami', 'Lotte and Sami ride the same bike path in Amsterdam. ~ Lotte has ridden 7/10 of it, ~ Sami 3/5. ~~ Who has ridden farther?', shop('<span class="pv-ico">🚲</span>Lotte<b>' + fr(7, 10) + '</b>', '<span class="pv-ico">🚲</span>Sami<b>' + fr(3, 5) + '</b>'))
      ] }
    ]
  });
})();
