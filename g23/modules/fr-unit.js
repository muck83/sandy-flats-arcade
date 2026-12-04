/* Module: Unit fractions build fractions (fr-unit, Grade 3, 3.NF.1), built for AISR Grade 3 Unit 4, "Fractions on a
   Number Line" (21 March to 22 April 2027), after fr-shares.
   Tool: C2 fraction builder (g23/fractions.js): cut a circle, rectangle or strip into b equal parts and shade a of them;
   stacked strips to compare unit fractions and to show more than one whole.
   1/b is one part when a whole is cut into b equal parts; a/b is a parts of size 1/b (3/4 = 1/4 + 1/4 + 1/4). The
   bottom number counts all the equal parts of the whole, the top number counts the parts we are talking about.
   The detective separates: naming by shaded and unshaded parts (1/3 for 1 of 4), thinking 1/8 > 1/4 because 8 > 4,
   counting parts without checking they are equal, and reading a fraction as two separate whole numbers.
   Contexts: a date cake cut into equal slices, roti, a kabsa tray and ma'amoul in Riyadh; children who walk to school in
   Seoul, fruit in Mexico City and sandwiches in London for transfer. Answers are computed by the helpers below. */
(function () {
  var S = G23.S;
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  var ORD = { 1: ['whole', 'wholes'], 2: ['half', 'halves'], 3: ['third', 'thirds'], 4: ['fourth', 'fourths'], 5: ['fifth', 'fifths'], 6: ['sixth', 'sixths'], 7: ['seventh', 'sevenths'], 8: ['eighth', 'eighths'] };
  var DEN = [2, 3, 4, 6, 8];
  function words(n) { var r = n % 100; return r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : ''); }
  function fw(n, d) { return d === 1 ? words(n) + ' over one' : words(n) + ' ' + ORD[d][n === 1 ? 0 : 1]; }
  function spoken(cap) {
    return cap.replace(/(\d+)\/(\d+)/g, function (m, n, d) { return fw(+n, +d); }).replace(/ma'amoul/g, 'ma-MOOL').replace(/kabsa/g, 'KAB-sa')
      .replace(/=/g, ' equals ').replace(/\+/g, ' plus ').replace(/\d+/g, function (n) { return words(+n); }).replace(/ {2,}/g, ' ').replace(/ ([.,?!])/g, '$1').trim().replace(/^[a-z]/, function (c) { return c.toUpperCase(); });
  }
  function T(cap, sp) { var s = sp || spoken(cap); return s === cap ? S(cap) : S(cap, s); }
  function F(n, d) { return '<span class="fr-frac"><b>' + n + '</b><i>' + d + '</i></span>'; }
  function cyc(list, k) { var n = list.length, out = []; for (var i = 0; i < n; i++) out.push(list[(i - k + n * 3) % n]); return { choices: out, ans: k % n, at: function (j) { return (k + j) % n; } }; }
  function fx(cfg) { return { tool: 'fraction', cfg: cfg }; }
  function first(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }
  function guard(st) { return !st || st.parts == null; }
  function big(html) { return { html: '<p class="pv-words" style="font-size:40px">' + html + '</p>' }; }
  function plus(a, d) { var s = []; for (var i = 0; i < a; i++) s.push('1/' + d); return s.join(' + '); }

  /* ---------- on my own ---------- */
  // read: what fraction is shaded? (the bottom counts all the equal parts)
  function readItem(shape, b, a, thing, k, support, cut) {
    if (a >= b) throw new Error('read item needs a < b');
    var c = cyc([F(a, b), F(a, b - a), F(b, a)], k);
    var it = { group: 'read', dim: 'concept', claim: 'read', kind: 'choose', big: true, fig: fx({ shape: shape, parts: b, shaded: a, cut: cut }), choices: c.choices, ans: c.ans,
      say: T('The ' + thing + ' is cut into equal parts. ~~ What fraction is shaded?'),
      right: T('Yes! ~ ' + a + ' of ' + b + ' equal parts: ~ ' + a + '/' + b + '.'),
      detect: function (i) { return i === c.at(1) ? ['shaded-unshaded'] : i === c.at(2) ? ['two-numbers'] : []; } };
    if (support) { it.support = true; it.fig = fx({ shape: shape, parts: b, shaded: a, cut: cut, partLabels: true }); it.say = T('Count all the equal parts: ~ that is the bottom number. ~ Count the shaded parts: ~ that is the top. ~~ What fraction is shaded?'); }
    return it;
  }
  function microRead() {
    return { group: 'read', dim: 'concept', support: true, micro: true, microFor: ['shaded-unshaded'], screens: [
      { kind: 'talk', fig: fx({ shape: 'circle', parts: 4, shaded: 1 }), say: T('The bottom number counts all the equal parts: ~ 4. ~ The top counts the shaded parts: ~ 1. ~ So this is 1/4, ~ not 1/3.') },
      { kind: 'tool', tool: 'fraction', cfg: { shape: 'rect', parts: 6, allow: { parts: false }, readout: 'live' }, check: function (st) { return st.parts === 6 && st.count === 2; }, example: { parts: 6, shaded: [0, 1] },
        say: T('6 equal parts in the whole tray. ~ Shade 2/6.'), diag: function (st) { return st.count > 2 ? T('Too many. ~ Shade just 2 parts.') : T('Shade 2 parts.'); }, done: T('2 of 6 equal parts: ~ 2/6.') }
    ] };
  }
  function microTwo() {
    return { group: 'read', dim: 'concept', support: true, micro: true, microFor: ['two-numbers'], screens: [
      { kind: 'talk', fig: fx({ shape: 'strip', parts: 4, shaded: 3, partLabels: true }), say: T('3/4 is one number, ~ not a 3 and a 4. ~ It means 3 parts, ~ and each part is 1/4 of the whole.') },
      { kind: 'choose', fig: fx({ shape: 'strip', parts: 3, shaded: 2 }), say: T('What does 2/3 mean?'), choices: ['2 parts, each 1/3 of the whole', 'A 2 and a 3', '5 parts'], ans: 0,
        hint: T('Look at the strip.'), right: T('Yes! ~ 2 parts of size 1/3.') }
    ] };
  }

  // unit: make 1/b (cut into b equal parts, shade one)
  function unitItem(shape, b, thing, support) {
    var L = { parts: T('Count the parts. ~ The bottom number says ' + b + '.'), shade: T('The top number is 1. ~ Shade just one part.') };
    var it = { group: 'unit', dim: 'procedure', claim: 'unit', kind: 'tool', tool: 'fraction', cfg: { shape: shape, parts: 1, denoms: DEN, readout: support ? 'live' : 'hidden' },
      check: function (st) { return st.equal && st.parts === b && st.count === 1; }, example: { parts: b, shaded: [0] },
      detect: function (st) { if (guard(st)) return ['slip']; if (st.parts === b && st.count === b - 1) return ['shaded-unshaded']; return ['slip']; },
      diag: function (st) { return st.parts !== b ? L.parts : L.shade; },
      say: T('Cut the ' + thing + ' into ' + ORD[b][1] + '. ~ Shade 1/' + b + '.') };
    if (support) { it.support = true; it.say = T('Tap + until there are ' + b + ' equal parts. ~ Then shade one part: ~ 1/' + b + '.'); }
    return it;
  }
  function unitPick(b, thing, k) {
    var c = cyc([F(1, b), F(1, b - 1), F(b, 1)], k);
    return { group: 'unit', dim: 'concept', claim: 'unit', kind: 'choose', big: true, choices: c.choices, ans: c.ans,
      say: T('A ' + thing + ' is cut into ' + b + ' equal slices. ~~ What fraction of the ' + thing + ' is one slice?'),
      detect: function (i) { return i === c.at(1) ? ['shaded-unshaded'] : i === c.at(2) ? ['two-numbers'] : []; } };
  }
  function microUnit() {
    return { group: 'unit', dim: 'procedure', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: fx({ shape: 'circle', parts: 6, shaded: 1 }), say: T('1/6 means: ~ cut the whole into 6 equal parts, ~ and take 1 part.') },
      { kind: 'tool', tool: 'fraction', cfg: { shape: 'strip', parts: 1, denoms: DEN, readout: 'live' }, check: function (st) { return st.equal && st.parts === 3 && st.count === 1; }, example: { parts: 3, shaded: [0] },
        say: T('Cut the date cake into 3 equal parts. ~ Shade 1/3.'), diag: function (st) { return st.parts !== 3 ? T('You need 3 equal parts.') : T('Shade just one part.'); }, done: T('1 of 3 equal parts: ~ 1/3.') }
    ] };
  }

  // build: make a/b as a copies of 1/b
  function buildItem(shape, a, b, thing, support) {
    var L = { parts: T('Count the parts. ~ The bottom number says ' + b + '.'), shade: T('The top number says ' + a + '. ~ Shade ' + a + ' parts.') };
    var it = { group: 'build', dim: 'procedure', claim: 'build', kind: 'tool', tool: 'fraction', cfg: { shape: shape, parts: 1, denoms: DEN, readout: support ? 'live' : 'hidden' },
      check: function (st) { return st.equal && st.parts === b && st.count === a; }, example: { parts: b, shaded: first(a) },
      detect: function (st) { if (guard(st)) return ['slip']; if (st.parts === b && st.count === b - a) return ['shaded-unshaded']; if (st.parts === a + b && st.count === a) return ['shaded-unshaded']; if (st.parts === a && st.count === b) return ['two-numbers']; return ['slip']; },
      diag: function (st) { return st.parts !== b ? L.parts : L.shade; },
      say: T('Cut the ' + thing + ' into ' + ORD[b][1] + '. ~ Shade ' + a + '/' + b + '.') };
    if (support) { it.support = true; it.say = T('Make ' + b + ' equal parts. ~ Each part is 1/' + b + '. ~ Shade ' + a + ' of them: ~ ' + a + '/' + b + '.'); }
    return it;
  }
  function buildPick(a, b, k) {
    var c = cyc([plus(a, b), a + ' + ' + b, plus(b, a)], k);
    return { group: 'build', dim: 'concept', claim: 'build', kind: 'choose', choices: c.choices, ans: c.ans,
      say: T('Which is the same as ' + a + '/' + b + '?'),
      detect: function (i) { return i === c.at(1) ? ['two-numbers'] : i === c.at(2) ? ['two-numbers'] : []; } };
  }
  // more than one way: build 3/4, then write it as unit fractions added
  function buildFlex(a, b, thing) {
    var c = cyc([plus(a, b), a + ' + ' + b, plus(a, a + 1)], 1);
    return { group: 'build', dim: 'flexible', claim: 'build', screens: [
      { kind: 'tool', tool: 'fraction', cfg: { shape: 'strip', parts: 1, denoms: DEN, readout: 'hidden' }, check: function (st) { return st.equal && st.parts === b && st.count === a; }, example: { parts: b, shaded: first(a) },
        detect: function (st) { if (guard(st)) return ['slip']; return st.parts === b && st.count === b - a ? ['shaded-unshaded'] : ['slip']; },
        diag: function (st) { return st.parts !== b ? T('You need ' + b + ' equal parts.') : T('Shade ' + a + ' parts.'); },
        say: T('Show ' + a + '/' + b + ' of the ' + thing + '.') },
      { kind: 'choose', say: T('Now write ' + a + '/' + b + ' a second way.'), choices: c.choices, ans: c.ans,
        detect: function (i) { return i === c.at(1) ? ['two-numbers'] : ['shaded-unshaded']; } }
    ] };
  }
  function microBuild() {
    return { group: 'build', dim: 'procedure', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: fx({ shape: 'strip', parts: 4, shaded: 3, partLabels: true }), say: T('3/4 is 3 parts of size 1/4. ~ 1/4 + 1/4 + 1/4 = 3/4.') },
      { kind: 'tool', tool: 'fraction', cfg: { shape: 'strip', parts: 6, allow: { parts: false }, readout: 'live', partLabels: true }, check: function (st) { return st.parts === 6 && st.count === 5; }, example: { parts: 6, shaded: first(5) },
        say: T('Shade 5 parts of size 1/6.'), diag: function (st) { return st.count > 5 ? T('Too many. ~ Shade 5 parts.') : T('Keep shading. ~ You need 5 parts.'); }, done: T('5 sixths: ~ 5/6.') }
    ] };
  }

  // size: which unit fraction is bigger? (a bigger bottom number means smaller parts)
  function sizeItem(a, b, thing, k, support) {
    var lo = Math.min(a, b), hi = Math.max(a, b);
    var c = cyc([F(1, lo), F(1, hi), 'The same'], k);
    var it = { group: 'size', dim: 'concept', claim: 'size', kind: 'choose', big: true, choices: c.choices, ans: c.ans,
      say: T('Which is bigger: ~ 1/' + a + ' or 1/' + b + ' ~ of the same ' + thing + '?'),
      detect: function (i) { return i === c.at(1) ? ['bigger-denom'] : ['slip']; } };
    if (support) { it.support = true; it.fig = fx({ stack: [{ parts: lo, shaded: 1 }, { parts: hi, shaded: 1 }] }); it.say = T('Look at the strips: ~ the same ' + thing + '. ~~ Which is bigger: ~ 1/' + a + ' or 1/' + b + '?'); }
    return it;
  }
  function smallest(list, k) {
    var s = list.slice().sort(function (x, y) { return y - x; }), c = cyc([F(1, s[0]), F(1, s[s.length - 1]), F(1, s[1])], k);
    return { group: 'size', dim: 'concept', claim: 'size', kind: 'choose', big: true, choices: c.choices, ans: c.ans,
      say: T('The same date cake. ~~ Which slice is the smallest?'),
      detect: function (i) { return i === c.at(1) ? ['bigger-denom'] : ['slip']; } };
  }
  function microSize() {
    return { group: 'size', dim: 'concept', support: true, micro: true, microFor: ['bigger-denom'], screens: [
      { kind: 'talk', fig: fx({ stack: [{ parts: 2, shaded: 1 }, { parts: 4, shaded: 1 }, { parts: 8, shaded: 1 }], partLabels: true }),
        say: T('The same cake, ~ cut into more equal parts. ~ The more parts, ~ the smaller each part. ~ 1/8 is smaller than 1/4.') },
      { kind: 'choose', fig: fx({ stack: [{ parts: 3, shaded: 1 }, { parts: 6, shaded: 1 }] }), say: T('Which is bigger?'), choices: [F(1, 3), F(1, 6)], ans: 0, big: true,
        hint: T('Look at the shaded parts.'), right: T('Yes! ~ 1/3 is bigger than 1/6.') }
    ] };
  }

  // equal: check the parts are equal before naming a fraction
  function equalItem(shape, n, sizes, thing, who, k, support) {
    var c = cyc(['No: the parts are not equal', 'Yes: 1 of ' + n + ' parts is shaded'], k);
    var it = { group: 'equal', dim: 'concept', claim: 'equal', kind: 'choose', fig: fx({ shape: shape, parts: n, unequal: sizes, shaded: [0] }), choices: c.choices, ans: c.ans,
      say: T(who + ' says 1/' + n + ' of the ' + thing + ' is shaded. ~~ Is that right?'),
      detect: function (i) { return i === c.ans ? [] : ['unequal-count']; } };
    if (support) { it.support = true; it.say = T('First check: ~ are all the parts the same size? ~~ Is 1/' + n + ' of the ' + thing + ' shaded?'); }
    return it;
  }
  function equalFix(n, thing) {
    return { group: 'equal', dim: 'procedure', claim: 'equal', kind: 'tool', tool: 'fraction', cfg: { shape: 'rect', parts: n, unequal: true, shaded: [0], allow: { shade: false } },
      check: function (st) { return st.equal && st.parts === n; }, example: { parts: n, equal: true },
      detect: function (st) { if (guard(st)) return ['slip']; return st.equal ? ['slip'] : ['unequal-count']; },
      diag: function () { return T('These parts are not equal yet.'); },
      say: T('Can we call one part of this ' + thing + ' 1/' + n + '? ~ Fix it so we can.') };
  }
  function microEqual() {
    return { group: 'equal', dim: 'concept', support: true, micro: true, microFor: ['unequal-count'], screens: [
      { kind: 'talk', fig: fx({ shape: 'rect', parts: 4, unequal: true, shaded: [0] }), say: T('4 parts, ~ but not 4 equal parts. ~ So one part is not 1/4. ~ Fractions need equal parts.') },
      { kind: 'tool', tool: 'fraction', cfg: { shape: 'rect', parts: 4, unequal: true, shaded: [0], allow: { shade: false } }, check: function (st) { return st.equal && st.parts === 4; }, example: { parts: 4, equal: true },
        say: T('Make the 4 parts equal.'), diag: function () { return T('Tap the button to make the parts equal.'); }, done: T('Now one part is 1/4.') }
    ] };
  }

  /* ---------- transfer ---------- */
  function groupItem(part, total, who, thing, say, icons, k) {
    var c = cyc([F(part, total), F(part, total - part), F(total, part)], k);
    return { group: 'set', claim: 'apply', kind: 'choose', big: true, choices: c.choices, ans: c.ans, fig: { html: '<div class="pv-words" style="font-size:38px;letter-spacing:4px">' + icons + '</div>' }, say: T(say),
      detect: function (i) { return i === c.at(1) ? ['shaded-unshaded'] : i === c.at(2) ? ['two-numbers'] : ['slip']; } };
  }
  function overOne(a, b, say) {
    var full = Math.floor(a / b), rest = a - full * b, ex = [];
    for (var i = 0; i < 2; i++) ex.push({ shaded: i < full ? first(b) : i === full ? first(rest) : [] });
    return { group: 'over', claim: 'apply', kind: 'tool', tool: 'fraction', cfg: { stack: [{ parts: b }, { parts: b }], readout: 'hidden' },
      check: function (st) { return !!st.strips && st.strips[0].count + st.strips[1].count === a; }, example: { strips: ex },
      detect: function () { return ['slip']; },
      say: T(say) };
  }
  function cakesItem(cakes, b, say) {
    var calc = [b]; for (var i = 1; i < cakes; i++) calc.push('+', b);
    return { group: 'over', claim: 'apply', kind: 'dial', ans: cakes * b, data: { calc: calc }, dial: { places: ['t', 'o'] }, fig: fx({ stack: [{ parts: b }, { parts: b }] }), say: T(say),
      detect: function () { return ['slip']; } };
  }

  /* ---------- more than one way (the Flexible dimension): a fraction as a model and as unit fractions ---------- */
  // two screens, both scored, so one picked item gives two flexible records
  function flexBuildScr(shape, a, b, say) {
    return { kind: 'tool', tool: 'fraction', cfg: { shape: shape, parts: 1, denoms: DEN, readout: 'hidden' }, check: function (st) { return st.equal && st.parts === b && st.count === a; }, example: { parts: b, shaded: first(a) },
      detect: function (st) { if (guard(st)) return ['slip']; if (st.parts === b && st.count === b - a) return ['shaded-unshaded']; if (st.parts === a && st.count === b) return ['two-numbers']; return ['slip']; },
      diag: function (st) { return st.parts !== b ? T('You need ' + b + ' equal parts.') : T('Shade ' + a + ' parts.'); }, say: T(say) };
  }
  // build a/b, then write it as unit fractions added
  function flexPlus(shape, a, b, thing, k) {
    var c = cyc([plus(a, b), a + ' + ' + b, plus(b, a)], k);
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      flexBuildScr(shape, a, b, 'Show ' + a + '/' + b + ' of the ' + thing + '.'),
      { kind: 'choose', fig: fx({ shape: shape, parts: b, shaded: a, partLabels: true }), say: T('Now write ' + a + '/' + b + ' a second way.'), choices: c.choices, ans: c.ans,
        detect: function (i) { return i === c.ans ? ['slip'] : ['two-numbers']; } }
    ] };
  }
  // read the fraction a picture shows, then build the same fraction on a strip
  function flexRead(shape, b, a, thing, k, cut) {
    var c = cyc([F(a, b), F(a, b - a), F(b, a)], k);
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      { kind: 'choose', big: true, fig: fx({ shape: shape, parts: b, shaded: a, cut: cut }), choices: c.choices, ans: c.ans, say: T('The ' + thing + ' is cut into equal parts. ~~ What fraction is shaded?'),
        detect: function (i) { return i === c.at(1) ? ['shaded-unshaded'] : i === c.at(2) ? ['two-numbers'] : ['slip']; } },
      flexBuildScr('strip', a, b, 'Show the same fraction a second way: ~ on this date cake strip.')
    ] };
  }
  function flexSupport() {
    var c = cyc([plus(2, 4), '2 + 4', plus(4, 2)], 2);
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', support: true, kind: 'choose', fig: fx({ shape: 'strip', parts: 4, shaded: 2, partLabels: true }), choices: c.choices, ans: c.ans,
      say: T('Each shaded part is 1/4. ~ 2 parts are shaded. ~~ Which is the same as 2/4?'), detect: function (i) { return i === c.ans ? ['slip'] : ['two-numbers']; } };
  }
  function microTwoWays() {
    return { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: fx({ shape: 'strip', parts: 3, shaded: 2, partLabels: true }), say: T('One fraction, two ways to show it. ~ As a picture: ~ 2 of 3 equal parts. ~ As unit fractions: ~ 1/3 + 1/3 = 2/3.') },
      { kind: 'tool', tool: 'fraction', cfg: { shape: 'circle', parts: 4, allow: { parts: false }, readout: 'live', partLabels: true }, check: function (st) { return st.parts === 4 && st.count === 3; }, example: { parts: 4, shaded: first(3) },
        detect: function (st) { if (guard(st)) return ['slip']; return st.count === 1 ? ['shaded-unshaded'] : ['slip']; },
        say: T('1/4 + 1/4 + 1/4. ~ Show it on the roti.'), diag: function () { return T('Shade 3 parts of size 1/4.'); }, done: T('3 fourths: ~ 3/4.') }
    ] };
  }

  G23.module({
    id: 'fr-unit', title: 'Unit fractions build fractions', grade: '3', strand: 'Fractions', icon: '🍰', retainGroups: ['read', 'unit', 'build'],
    claims: {
      'unit': 'Knows 1/b is one part when a whole is cut into b equal parts',
      'build': 'Builds a/b as a parts of size 1/b (3/4 = 1/4 + 1/4 + 1/4)',
      'read': 'Names the fraction a model shows: the bottom number counts all the equal parts, the top counts the shaded parts',
      'size': 'Knows a bigger bottom number means smaller parts of the same whole (1/8 < 1/4)',
      'equal': 'Checks that the parts are equal before naming a fraction',
      'apply': 'Uses fractions in new situations (part of a group; more than one whole)',
      'flexible': 'Shows the same fraction more than one way: as a picture, on a strip, and as unit fractions added'
    },
    misconceptions: {
      'shaded-unshaded': { label: 'Names the fraction by shaded and unshaded parts (1/3 for 1 of 4)', foundational: true, warmup: 'fru-name' },
      'bigger-denom': { label: 'Thinks 1/8 is bigger than 1/4 because 8 is bigger than 4', foundational: true, warmup: 'fru-bigger-piece' },
      'unequal-count': { label: 'Counts parts without checking they are equal', warmup: 'fru-equal-first' },
      'two-numbers': { label: 'Reads a fraction as two separate whole numbers (3/4 as "3 and 4")', warmup: 'fru-name' }
    },
    probes: {
      'shaded-unshaded': { confirm: [0], alt: { 2: 'two-numbers' },
        screen: { kind: 'choose', fig: fx({ shape: 'strip', parts: 5, shaded: 2 }), say: T('Quick question. ~ What does the bottom number of a fraction count?'), choices: ['The parts that are not shaded', 'All the equal parts in the whole', 'Nothing: it is just a number'], ans: 1 } },
      'bigger-denom': { confirm: [0],
        screen: { kind: 'choose', say: T('Quick question. ~ Noura\'s date cake is cut into 8 equal slices. ~ Faisal\'s same cake is cut into 4. ~~ Whose slices are bigger?'), choices: ['Noura\'s: 8 is more than 4', 'Faisal\'s', 'They are the same'], ans: 1 } },
      'unequal-count': { confirm: [0],
        screen: { kind: 'choose', fig: fx({ shape: 'rect', parts: 3, unequal: [1.7, 0.8, 0.5], shaded: [0] }), say: T('Quick question. ~ Is 1/3 of this tray shaded?'), choices: ['Yes: 1 of 3 parts is shaded', 'No: the parts are not equal'], ans: 1 } },
      'two-numbers': { confirm: [0, 2],
        screen: { kind: 'choose', fig: big(F(3, 4)), say: T('Quick question. ~ What does 3/4 mean?'), choices: ['A 3 and a 4', '3 parts of size 1/4', '7 pieces'], ans: 1 } }
    },
    warmups: {
      'fru-name': { title: 'What do the two numbers count?', skill: 'fr-unit',
        demo: { readout: 'live', tool: 'fraction', cfg: { shape: 'circle', parts: 4, shaded: 1, readout: 'toggle' } },
        launch: 'Show a roti in 4 equal parts with 1 shaded. Ask: "Arjun says 1/3, Sofia says 1/4. Who is right?"',
        steps: ['Let pairs decide and give one reason.', 'Point and count: all the equal parts (4) go on the bottom; the shaded parts (1) go on top.', 'Shade a second part. Ask what changed: only the top number (2/4).'],
        talk: ['Why does the bottom number stay 4 when we shade more?', 'What would 1/3 look like? Cut it and compare.'],
        listen: 'Listen for "out of all the equal parts". Students who say 1/3 compare shaded with unshaded parts; students who say "a 1 and a 4" read two whole numbers.' },
      'fru-bigger-piece': { title: 'Is 1/8 bigger than 1/4?', skill: 'fr-unit',
        demo: { readout: 'live', tool: 'fraction', cfg: { stack: [{ parts: 4, shaded: 1 }, { parts: 8, shaded: 1 }], partLabels: true } },
        launch: 'Write 1/4 and 1/8. Ask: "Which piece of the same date cake would you rather have?" Take a vote.',
        steps: ['Show the two strips, one under the other.', 'Compare the shaded parts: 1/4 is twice as long as 1/8.', 'Agree: the bigger the bottom number, the smaller each part (of the same whole).'],
        talk: ['Why does 8 make a smaller piece than 4?', 'Put 1/2, 1/3 and 1/6 in order from biggest to smallest.'],
        listen: 'Listen for "more parts, smaller parts". Students who pick 1/8 compare the bottom numbers as whole numbers.' },
      'fru-equal-first': { title: 'Check the parts first', skill: 'fr-unit',
        demo: { readout: 'live', tool: 'fraction', cfg: { shape: 'rect', parts: 4, unequal: true, shaded: [0] } },
        launch: 'Show a tray in 4 unequal parts, the biggest shaded. Ask: "Yousef says 1/4 is shaded. Do you agree?"',
        steps: ['Ask: "Are all the parts the same size?"', 'Tap "Make the parts equal" and compare the new shaded part with the old one.', 'Agree a habit: check the parts are equal before naming a fraction.'],
        talk: ['Why do fractions need equal parts?', 'Draw 3 parts that are not thirds.'],
        listen: 'Listen for "the parts are not equal". Students who agree with Yousef count parts without checking their size.' }
    },
    fb: {
      right: [T('Yes! ~ That\'s it.'), T('You got it!'), T('Well done!')],
      tryAgain: T('Not quite. ~ Have another try.'),
      onePlace: T('Try one step at a time.'),
      reveal: T('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: T('Not this time. ~ Here is the answer. ~ Next, ~ let\'s look at it together.'),
      showMe: T('Here is one way. ~ Take a look.'),
      slip: T('That looks like a small slip. ~ Here is the answer. ~ Let\'s try another one.'),
      reversed: T('Check the order.'), packOnes: T('Check the ones.'), packTens: T('Check the tens.'),
      checkH: T('Check the hundreds.'), checkT: T('Check the tens.'), checkO: T('Check the ones.'), zeroTens: T('The tens digit is zero.'), zeroOnes: T('The ones digit is zero.'),
      dialHint: T('Not quite. ~ Count the equal parts again.'),
      solveHint: T('Not quite. ~ Try again.'),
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
      /* 1. challenge: Reem ate one slice of four */
      { key: 'challenge', screens: [
        { kind: 'choose', predict: true, fig: fx({ shape: 'circle', parts: 4, shaded: 1 }),
          say: T('Reem\'s mum cut a date cake into 4 equal slices. ~ Reem ate the shaded slice. ~ Faisal says she ate 1/3: ~ 1 eaten, 3 left. ~~ Is he right?'), choices: ['Yes', 'No', 'I am not sure'], after: T('Let\'s count the slices.') },
        { kind: 'talk', fig: fx({ shape: 'circle', parts: 4, shaded: 1, partLabels: true }),
          say: T('The whole cake has 4 equal slices. ~ Each slice is 1/4 of the cake. ~ Reem ate 1/4, ~ not 1/3.') }
      ] },

      /* 2. explore: make fractions of a date cake */
      { key: 'explore', screens: [
        { kind: 'tool', tool: 'fraction', cfg: { shape: 'strip', parts: 1, denoms: DEN, readout: 'live' }, example: { parts: 4, shaded: [0, 1, 2] },
          say: T('Cut the date cake, ~ and shade some slices. ~ Can you make 3/4?'), goal: function (st) { return st.equal && st.parts === 4 && st.count === 3; },
          goalSay: T('3/4! ~ 3 slices, ~ and each slice is 1/4.') }
      ] },

      /* 3. predict and see: 1/4 or 1/8; always, sometimes or never */
      { key: 'discover', screens: [
        { kind: 'choose', predict: true, fig: fx({ shape: 'strip', parts: 4, shaded: 1 }), say: T('This is 1/4 of the cake. ~ Will 1/8 of the same cake be bigger or smaller?'),
          choices: ['Bigger: 8 is more than 4', 'Smaller', 'The same'], after: T('Let\'s cut it and see.') },
        { kind: 'tool', tool: 'fraction', cfg: { stack: [{ parts: 4, shaded: 1, lock: true }, { parts: 1, change: true }], denoms: DEN, readout: 'live' }, example: { strips: [{}, { parts: 8, shaded: [0] }], row: 1 },
          say: T('Cut the bottom cake into 8 equal slices. ~ Shade 1/8.'), goal: function (st) { return !!st.strips && st.strips[1].parts === 8 && st.strips[1].count === 1; },
          goalSay: T('1/8 is smaller than 1/4. ~ More slices ~ means smaller slices.') },
        { kind: 'choose', ev: 'visual', claim: 'size', fig: fx({ stack: [{ parts: 2, shaded: 1 }, { parts: 3, shaded: 1 }, { parts: 6, shaded: 1 }] }),
          say: T('Always, sometimes, or never? ~ For the same whole, ~ a bigger bottom number makes a smaller part.'), choices: ['Always', 'Sometimes', 'Never'], ans: 0,
          hint: T('Look at 1/2, 1/3 and 1/6.'), right: T('Always! ~ More equal parts of the same whole ~ means smaller parts.'),
          note: 'For the same whole, 1/8 is [smaller|bigger|the same] than 1/4.' }
      ] },

      /* 4. notes: what the two numbers mean; a/b is a copies of 1/b */
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'talk', ev: null, fig: { html: '<div class="pv-shop"><div><b>3</b>top: parts we count<small>البسط · numerator</small></div><div><b>4</b>bottom: equal parts in the whole<small>المقام · denominator</small></div></div>' },
          say: T('A fraction has two parts. ~ The bottom number counts all the equal parts of the whole. ~ The top number counts the parts we are talking about.'), note: 'The bottom number counts [all the equal parts|the shaded parts|the white parts].' },
        { kind: 'tool', tool: 'fraction', claim: 'unit', cfg: { shape: 'circle', parts: 1, denoms: DEN, readout: 'live' }, check: function (st) { return st.equal && st.parts === 6 && st.count === 1; }, example: { parts: 6, shaded: [0] },
          say: T('Cut the roti into sixths. ~ Shade 1/6.'), diag: function (st) { return st.parts !== 6 ? T('You need 6 equal parts.') : T('Shade just one part.'); },
          done: T('1/6: ~ 1 of 6 equal parts.'), note: 'A fraction with 1 on top, like 1/6, is a [unit fraction|whole number|big fraction].' },
        { kind: 'tool', tool: 'fraction', claim: 'build', cfg: { shape: 'circle', parts: 6, allow: { parts: false }, readout: 'live' }, check: function (st) { return st.parts === 6 && st.count === 4; }, example: { parts: 6, shaded: first(4) },
          say: T('Now shade 4/6: ~ 4 parts of size 1/6.'), diag: function (st) { return st.count > 4 ? T('Too many. ~ Shade 4 parts.') : T('Keep shading. ~ You need 4 parts.'); },
          done: T('1/6 + 1/6 + 1/6 + 1/6 = 4/6.'), note: '4/6 is 4 parts of size [1/6|1/4|6].' },
        { kind: 'mynotes', ev: null, say: T('Now write your notes. ~ Tap the missing word in each one.') }
      ] },

      /* 5. guided: name it, build it, find the mistake */
      { key: 'guided', groups: ['name', 'build', 'mistake'], bank: [
        { group: 'name', dim: 'concept', claim: 'read', screens: [
          { kind: 'choose', ev: 'guided', fig: fx({ shape: 'rect', parts: 8, cut: 'grid', shaded: 3 }), say: T('How many equal parts are in the whole tray?'), choices: ['8', '5', '3'], ans: 0,
            hint: T('Count every part, ~ shaded and white.'), right: T('Yes! ~ 8 equal parts. ~ So the bottom number is 8.') },
          { kind: 'choose', ev: 'guided', fig: fx({ shape: 'rect', parts: 8, cut: 'grid', shaded: 3 }), say: T('What fraction of the tray is shaded?'), choices: [F(3, 8), F(3, 5), F(8, 3)], ans: 0, big: true,
            hint: T('Top: the shaded parts. ~ Bottom: all the parts.'), right: T('Yes! ~ 3/8.') }
        ] },
        { group: 'name', dim: 'concept', claim: 'read', screens: [
          { kind: 'choose', ev: 'guided', fig: fx({ shape: 'circle', parts: 6, shaded: 5 }), say: T('How many equal parts are in the whole roti?'), choices: ['5', '6', '1'], ans: 1,
            hint: T('Count every part, ~ shaded and white.'), right: T('Yes! ~ 6 equal parts.') },
          { kind: 'choose', ev: 'guided', fig: fx({ shape: 'circle', parts: 6, shaded: 5 }), say: T('What fraction of the roti is shaded?'), choices: [F(5, 1), F(5, 6), F(6, 5)], ans: 1, big: true,
            hint: T('Top: the shaded parts. ~ Bottom: all the parts.'), right: T('Yes! ~ 5/6.') }
        ] },
        { group: 'build', dim: 'procedure', claim: 'build', screens: [
          { kind: 'choose', ev: 'guided', fig: big(F(2, 3)), say: T('To show 2/3 of a kabsa tray, ~ how many equal parts do we cut?'), choices: ['2', '3', '5'], ans: 1,
            hint: T('The bottom number tells us.'), right: T('Yes! ~ 3 equal parts: ~ thirds.') },
          { kind: 'tool', ev: 'guided', tool: 'fraction', cfg: { shape: 'rect', parts: 1, denoms: DEN, readout: 'live' }, check: function (st) { return st.equal && st.parts === 3 && st.count === 2; }, example: { parts: 3, shaded: [0, 1] },
            say: T('Cut the tray into thirds. ~ Shade 2/3.'), diag: function (st) { return st.parts !== 3 ? T('You need 3 equal parts.') : T('Shade 2 parts.'); } },
          { kind: 'choose', ev: 'guided', say: T('Which is the same as 2/3?'), choices: ['1/3 + 1/3', '2 + 3', '1/2 + 1/2'], ans: 0,
            hint: T('Each part is 1/3.'), right: T('Yes! ~ 2 parts of size 1/3.') }
        ] },
        { group: 'build', dim: 'procedure', claim: 'build', screens: [
          { kind: 'choose', ev: 'guided', fig: big(F(5, 8)), say: T('To show 5/8 of a date cake, ~ how many equal slices do we cut?'), choices: ['5', '8', '13'], ans: 1,
            hint: T('The bottom number tells us.'), right: T('Yes! ~ 8 equal slices: ~ eighths.') },
          { kind: 'tool', ev: 'guided', tool: 'fraction', cfg: { shape: 'strip', parts: 1, denoms: DEN, readout: 'live' }, check: function (st) { return st.equal && st.parts === 8 && st.count === 5; }, example: { parts: 8, shaded: first(5) },
            say: T('Cut the cake into eighths. ~ Shade 5/8.'), diag: function (st) { return st.parts !== 8 ? T('You need 8 equal slices.') : T('Shade 5 slices.'); } }
        ] },
        { group: 'mistake', dim: 'concept', claim: 'read', screens: [
          { kind: 'choose', ev: 'guided', fig: fx({ shape: 'circle', parts: 4, shaded: 1 }), say: T('Omar says 1/3 of the roti is shaded. ~ Lina says 1/4. ~~ Who is right?'), choices: ['Omar', 'Lina', 'Both'], ans: 1, data: { n: 4, wrongN: 3 },
            hint: T('How many equal parts in the whole roti?'), right: T('Lina is right. ~ 1 of 4 equal parts is 1/4.') },
          { kind: 'choose', ev: 'guided', say: T('What did Omar count for the bottom number?'), choices: ['Only the white parts', 'All the parts', 'The shaded part'], ans: 0,
            hint: T('Omar said 3.'), right: T('Yes. ~ The bottom number counts all the equal parts.') }
        ] },
        { group: 'mistake', dim: 'concept', claim: 'equal', screens: [
          { kind: 'choose', ev: 'guided', fig: fx({ shape: 'strip', parts: 3, unequal: [1, 1, 2], shaded: [2] }), say: T('Amara says 1/3 of the cake is shaded, ~ because 1 of 3 parts is shaded. ~~ Is she right?'), choices: ['Yes', 'No: the parts are not equal'], ans: 1,
            hint: T('Are the 3 parts the same size?'), right: T('Right! ~ The shaded part is bigger than the others.') },
          { kind: 'choose', ev: 'guided', say: T('What should Amara check first?'), choices: ['That the parts are equal', 'That the cake is big', 'How many parts are white'], ans: 0,
            hint: T('Fractions need equal parts.'), right: T('Yes! ~ First check the parts are equal.') }
        ] }
      ] },

      /* 6. on my own: five kinds; a miss brings a follow-up, a lesson and a fresh try */
      { key: 'own', ev: 'independent', adaptive: true, groups: ['read', 'unit', 'build', 'size', 'equal', 'twoways'], bank: [
        readItem('circle', 4, 1, 'roti', 0), readItem('rect', 6, 2, 'date cake', 1, false, 'grid'), readItem('strip', 8, 3, 'ma\'amoul tray', 2), readItem('circle', 3, 2, 'kabsa tray', 1),
        readItem('rect', 4, 1, 'tray', 2, true), microRead(), microTwo(),
        unitItem('circle', 4, 'roti'), unitItem('rect', 3, 'kabsa tray'), unitItem('strip', 8, 'date cake'), unitPick(6, 'date cake', 1),
        unitItem('circle', 6, 'roti', true), microUnit(),
        buildItem('circle', 3, 4, 'roti'), buildItem('rect', 5, 6, 'kabsa tray'), buildItem('strip', 3, 8, 'date cake'), buildPick(3, 4, 2), buildFlex(2, 6, 'date cake'),
        buildItem('rect', 2, 3, 'tray', true), microBuild(),
        sizeItem(8, 4, 'date cake', 0), sizeItem(3, 6, 'roti', 1), sizeItem(2, 3, 'kabsa tray', 2), smallest([2, 4, 8], 1),
        sizeItem(4, 2, 'cake', 1, true), microSize(),
        equalItem('rect', 4, true, 'tray', 'Yousef', 0), equalItem('circle', 3, [1.5, 0.9, 0.6], 'roti', 'Daniel', 1), equalItem('strip', 4, [1.4, 0.8, 0.8, 1], 'date cake', 'Sofia', 0), equalFix(3, 'tray'),
        equalItem('rect', 2, [1.7, 1], 'tray', 'Mateo', 1, true), microEqual(),
        flexPlus('circle', 3, 4, 'roti', 0), flexPlus('rect', 2, 3, 'kabsa tray', 2), flexRead('rect', 6, 5, 'tray', 1, 'grid'), flexRead('circle', 8, 3, 'big roti', 2),
        flexSupport(), microTwoWays()
      ] },

      /* 7. transfer: new settings, new kinds of task (part of a group; more than one whole) */
      { key: 'transfer', ev: 'transfer', groups: ['set', 'over'], bank: [
        groupItem(2, 6, 'class', 'children', '6 children in a class in Seoul. ~ 2 of them walk to school. ~~ What fraction of the children walk?', '🚶🚶🚌🚌🚌🚌', 0),
        groupItem(3, 5, 'bowl', 'fruit', 'A fruit bowl in Mexico City has 5 fruits. ~ 3 are mangoes. ~~ What fraction are mangoes?', '🥭🥭🥭🍎🍎', 2),
        overOne(5, 4, 'In London, ~ Ji-woo\'s dad cuts 2 sandwiches into fourths. ~ The family eats 5/4. ~ Shade 5/4.'),
        cakesItem(2, 3, 'A baker in Cairo cuts each cake into thirds. ~~ How many thirds are in 2 whole cakes?')
      ] }
    ]
  });
})();
