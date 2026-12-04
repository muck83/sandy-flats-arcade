/* Module: Fractions live on the number line (fr-line, Grade 3, 3.NF.2 and 3.NF.3c), built for AISR Grade 3 Unit 4,
   "Fractions on a Number Line" (21 March to 22 April 2027), after fr-unit and before fr-equiv.
   Tool: C2 fraction number line (g23/fractions.js): cut 0 to 1 (or 0 to 2) into equal spaces and place a point on a tick;
   still lines with lettered points, and a fraction strip laid above the line.
   1/b is one space when 0 to 1 is cut into b equal spaces; a/b is a jumps of 1/b from 0. Whole numbers are fractions
   too (1 = 4/4, 2 = 6/3), and fractions go on past 1.
   The detective separates: counting tick marks instead of spaces, starting the count at 1 instead of 0 (counting the
   0 tick), thinking 1 whole cannot be written as a fraction, and thinking fractions only go between 0 and 1.
   Contexts: a date-palm path to the park, a walk to the Boulevard and a race on the school field in Riyadh; a race in
   Nairobi, a bike path in Amsterdam and a frog in Brazil for transfer. Answers are computed by the helpers below. */
(function () {
  var S = G23.S;
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  var ORD = { 1: ['whole', 'wholes'], 2: ['half', 'halves'], 3: ['third', 'thirds'], 4: ['fourth', 'fourths'], 5: ['fifth', 'fifths'], 6: ['sixth', 'sixths'], 7: ['seventh', 'sevenths'], 8: ['eighth', 'eighths'], 9: ['ninth', 'ninths'] };
  var DEN = [2, 3, 4, 6, 8];
  function words(n) { var r = n % 100; return r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : ''); }
  function fw(n, d) { return d === 1 ? words(n) + ' over one' : words(n) + ' ' + ORD[d][n === 1 ? 0 : 1]; }
  function spoken(cap) {
    return cap.replace(/(\d+)\/(\d+)/g, function (m, n, d) { return fw(+n, +d); }).replace(/ma'amoul/g, 'ma-MOOL').replace(/\bkm\b/g, 'kilometres')
      .replace(/=/g, ' equals ').replace(/\+/g, ' plus ').replace(/\d+/g, function (n) { return words(+n); }).replace(/ {2,}/g, ' ').replace(/ ([.,?!])/g, '$1').trim().replace(/^[a-z]/, function (c) { return c.toUpperCase(); });
  }
  function T(cap, sp) { var s = sp || spoken(cap); return s === cap ? S(cap) : S(cap, s); }
  function F(n, d) { return '<span class="fr-frac"><b>' + n + '</b><i>' + d + '</i></span>'; }
  function cyc(list, k) { var n = list.length, out = []; for (var i = 0; i < n; i++) out.push(list[(i - k + n * 3) % n]); return { choices: out, ans: k % n, at: function (j) { return (k + j) % n; } }; }
  function line(cfg) { return { tool: 'fline', cfg: cfg }; }
  function ptA(num, den) { return [{ num: num, den: den, label: 'A' }]; }
  function guard(st) { return !st || st.parts == null; }
  function at(st) { return st && st.point ? st.point.num : null; }

  /* ---------- on my own ---------- */
  // read: what fraction is at point A? (count spaces from 0)
  function readItem(b, a, k, support) {
    if (a >= b) throw new Error('read item needs a < b');
    var c = cyc([F(a, b), F(a, b + 1), F(a + 1, b)], k);
    var it = { group: 'read', dim: 'concept', claim: 'read', kind: 'choose', big: true, fig: line({ max: 1, parts: b, points: ptA(a, b) }), choices: c.choices, ans: c.ans,
      say: T('The line from 0 to 1 is cut into equal spaces. ~~ What fraction is at point A?'),
      right: T('Yes! ~ ' + b + ' equal spaces, ~ and A is ' + a + (a === 1 ? ' jump' : ' jumps') + ' from 0: ~ ' + a + '/' + b + '.'),
      detect: function (i) { return i === c.at(1) ? ['ticks-not-spaces'] : i === c.at(2) ? ['start-at-one'] : []; } };
    if (support) { it.support = true; it.fig = line({ max: 1, parts: b, strip: true, point: { num: a, den: b } }); it.say = T('Count the spaces from 0 to 1: ~ that is the bottom number. ~ Count the jumps from 0 to the point: ~ that is the top. ~~ What fraction is it?'); }
    return it;
  }
  function microTicks() {
    return { group: 'read', dim: 'concept', support: true, micro: true, microFor: ['ticks-not-spaces'], screens: [
      { kind: 'talk', fig: line({ max: 1, parts: 4, labels: 'fractions' }), say: T('This line has 5 tick marks, ~ but only 4 spaces. ~ Fractions count the spaces: ~ fourths.') },
      { kind: 'tool', tool: 'fline', cfg: { max: 1, parts: 1, denoms: DEN, readout: 'live', allow: { point: false } }, check: function (st) { return st.parts === 3; }, example: { parts: 3 },
        say: T('Cut 0 to 1 into 3 equal spaces.'), diag: function () { return T('Count the spaces, ~ not the marks.'); }, done: T('3 spaces ~ and 4 marks. ~ The spaces are thirds.') }
    ] };
  }

  // place: the line is cut; put a/b on it
  function placeItem(b, a, say, support) {
    var L = { none: T('Tap the line to place a point.'), off: T('Count the jumps from 0, ~ one jump for each space.') };
    var it = { group: 'place', dim: 'procedure', claim: 'locate', kind: 'tool', tool: 'fline', cfg: { max: 1, parts: b, point: null, allow: { parts: false }, readout: support ? 'live' : 'hidden', hops: true },
      check: function (st) { return st.parts === b && at(st) === a; }, example: { parts: b, point: { num: a, den: b } },
      detect: function (st) { if (guard(st) || at(st) == null) return ['slip']; if (at(st) === a - 1) return ['start-at-one']; return ['slip']; },
      diag: function (st) { return at(st) == null ? L.none : L.off; },
      say: T(say) };
    if (support) { it.support = true; it.say = T('Start at 0. ~ Jump one space at a time, ~ ' + a + ' jumps. ~ Place ' + a + '/' + b + '.'); }
    return it;
  }
  function microZero() {
    return { group: 'place', dim: 'procedure', support: true, micro: true, microFor: ['start-at-one'], screens: [
      { kind: 'talk', fig: line({ max: 1, parts: 4, strip: true, hops: true, point: { num: 3, den: 4 } }),
        say: T('Start at 0. ~ 0 is not a jump. ~ Count each jump over a space: ~ 1, 2, 3. ~ That is 3/4.') },
      { kind: 'tool', tool: 'fline', cfg: { max: 1, parts: 3, point: null, allow: { parts: false }, readout: 'live' }, check: function (st) { return at(st) === 2; }, example: { parts: 3, point: { num: 2, den: 3 } },
        say: T('Start at 0. ~ Make 2 jumps. ~ Place 2/3.'), diag: function () { return T('Start at 0, ~ then count 2 jumps.'); }, done: T('2 jumps of 1/3: ~ 2/3.') }
    ] };
  }

  // cut: cut 0 to 1 into b equal spaces, then place a/b
  function cutItem(b, a, say, support) {
    var L = { parts: T('Count the spaces. ~ You need ' + b + '.'), none: T('Now tap the line to place a point.'), off: T('Count the jumps from 0.') };
    var it = { group: 'cut', dim: 'procedure', claim: 'partition', kind: 'tool', tool: 'fline', cfg: { max: 1, parts: 1, denoms: DEN, readout: support ? 'live' : 'hidden' },
      check: function (st) { return st.parts === b && at(st) === a; }, example: { parts: b, point: { num: a, den: b } },
      detect: function (st) { if (guard(st)) return ['slip']; if (st.parts === b - 1) return ['ticks-not-spaces']; if (st.parts === b && at(st) === a - 1) return ['start-at-one']; return ['slip']; },
      diag: function (st) { return st.parts !== b ? L.parts : at(st) == null ? L.none : L.off; },
      say: T(say) };
    if (support) { it.support = true; it.say = T('Tap + until there are ' + b + ' equal spaces. ~ Then place the point ' + a + ' jumps from 0.'); }
    return it;
  }
  function microCut() {
    return { group: 'cut', dim: 'procedure', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: line({ max: 1, parts: 6, labels: 'fractions' }), say: T('To show sixths, ~ cut 0 to 1 into 6 equal spaces. ~ Each space is 1/6.') },
      { kind: 'tool', tool: 'fline', cfg: { max: 1, parts: 1, denoms: DEN, readout: 'live' }, check: function (st) { return st.parts === 4 && at(st) === 1; }, example: { parts: 4, point: { num: 1, den: 4 } },
        say: T('Cut 0 to 1 into fourths. ~ Place 1/4.'), diag: function (st) { return st.parts !== 4 ? T('You need 4 equal spaces.') : T('1/4 is one jump from 0.'); }, done: T('One jump of 1/4.') }
    ] };
  }

  // whole: whole numbers are fractions too
  function wholeAt(b, k, support) {
    var c = cyc([F(b, b), F(1, b), 'None: 1 is not a fraction'], k);
    var it = { group: 'whole', dim: 'concept', claim: 'whole', kind: 'choose', fig: line({ max: 1, parts: b, points: ptA(b, b) }), choices: c.choices, ans: c.ans,
      say: T('Point A is at 1. ~~ Which fraction also names point A?'),
      detect: function (i) { return i === c.at(2) ? ['whole-not-fraction'] : i === c.at(1) ? ['slip'] : []; } };
    if (support) { it.support = true; it.fig = line({ max: 1, parts: b, strip: true, point: { num: b, den: b } }); it.say = T('Count the jumps from 0 to 1. ~ Each jump is 1/' + b + '. ~~ Which fraction names 1?'); }
    return it;
  }
  function wholeTwo(b, k) {
    var c = cyc([F(2 * b, b), F(b, b), '2 cannot be a fraction'], k);
    return { group: 'whole', dim: 'concept', claim: 'whole', kind: 'choose', fig: line({ max: 2, parts: b, points: ptA(2 * b, b) }), choices: c.choices, ans: c.ans,
      say: T('Point A is at 2. ~~ Which fraction names point A?'),
      detect: function (i) { return i === c.at(2) ? ['whole-not-fraction'] : i === c.at(1) ? ['only-below-one'] : []; } };
  }
  function wholeEq(b, k) {
    var c = cyc([F(b, b), F(1, b), 'None: 1 is a whole number'], k);
    return { group: 'whole', dim: 'concept', claim: 'whole', kind: 'choose', choices: c.choices, ans: c.ans,
      say: T('Which fraction is the same as 1?'),
      detect: function (i) { return i === c.at(2) ? ['whole-not-fraction'] : i === c.at(1) ? ['slip'] : []; } };
  }
  // more than one way: 1 as 2/2, then as 4/4
  function wholeFlex() {
    function scr(b, say) {
      return { kind: 'tool', tool: 'fline', cfg: { max: 1, parts: 1, denoms: DEN, readout: 'hidden' }, check: function (st) { return st.parts === b && at(st) === b; }, example: { parts: b, point: { num: b, den: b } },
        detect: function (st) { if (guard(st)) return ['slip']; if (st.parts === b - 1) return ['ticks-not-spaces']; if (st.parts === b && at(st) === b - 1) return ['start-at-one']; return ['slip']; },
        diag: function (st) { return st.parts !== b ? T('Count the spaces.') : T('Count the jumps from 0.'); }, say: T(say) };
    }
    return { group: 'whole', dim: 'flexible', claim: 'whole', screens: [
      scr(2, 'Cut the line into halves. ~ Place 2/2.'),
      scr(4, 'Now name the same point a second way: ~ cut the line into fourths ~ and place 4/4.')
    ] };
  }
  function microWhole() {
    return { group: 'whole', dim: 'concept', support: true, micro: true, microFor: ['whole-not-fraction'], screens: [
      { kind: 'talk', fig: line({ max: 1, parts: 4, labels: 'fractions', strip: true, point: { num: 4, den: 4 } }),
        say: T('Count the jumps from 0 to 1: ~ 4 jumps of 1/4. ~ So 1 = 4/4. ~ A whole number can be written as a fraction.') },
      { kind: 'tool', tool: 'fline', cfg: { max: 1, parts: 3, point: null, allow: { parts: false }, readout: 'live' }, check: function (st) { return at(st) === 3; }, example: { parts: 3, point: { num: 3, den: 3 } },
        say: T('Place 3/3.'), diag: function () { return T('Make 3 jumps from 0.'); }, done: T('3/3 is at 1. ~ 3/3 = 1.') }
    ] };
  }

  // beyond: fractions go on past 1
  function beyondRead(b, a, k, support) {
    var c = cyc([F(a, b), F(a - b, b), 'A is not a fraction'], k);
    var it = { group: 'beyond', dim: 'concept', claim: 'beyond', kind: 'choose', big: true, fig: line({ max: 2, parts: b, points: ptA(a, b) }), choices: c.choices, ans: c.ans,
      say: T('The line goes from 0 to 2. ~~ What fraction is at point A?'),
      detect: function (i) { return i === c.ans ? [] : ['only-below-one']; } };
    if (support) { it.support = true; it.fig = line({ max: 2, parts: b, strip: true, point: { num: a, den: b } }); it.say = T('Keep counting jumps past 1. ~ Each jump is 1/' + b + '. ~~ What fraction is at the point?'); }
    return it;
  }
  function beyondPlace(b, a, say) {
    return { group: 'beyond', dim: 'procedure', claim: 'beyond', kind: 'tool', tool: 'fline', cfg: { max: 2, parts: b, point: null, allow: { parts: false }, readout: 'hidden' },
      check: function (st) { return st.parts === b && at(st) === a; }, example: { parts: b, point: { num: a, den: b } },
      detect: function (st) { if (guard(st) || at(st) == null) return ['slip']; if (at(st) === a - b) return ['only-below-one']; if (at(st) === a - 1) return ['start-at-one']; return ['slip']; },
      diag: function (st) { return at(st) == null ? T('Tap the line to place a point.') : T('Keep counting jumps past 1.'); },
      say: T(say) };
  }
  function microBeyond() {
    return { group: 'beyond', dim: 'concept', support: true, micro: true, microFor: ['only-below-one'], screens: [
      { kind: 'talk', fig: line({ max: 2, parts: 4, strip: true, point: { num: 5, den: 4 } }),
        say: T('The line does not stop at 1. ~ Keep jumping: ~ 4 jumps of 1/4 reach 1, ~ and 1 more jump is 5/4.') },
      { kind: 'tool', tool: 'fline', cfg: { max: 2, parts: 2, point: null, allow: { parts: false }, readout: 'live' }, check: function (st) { return at(st) === 3; }, example: { parts: 2, point: { num: 3, den: 2 } },
        say: T('Place 3/2.'), diag: function () { return T('Make 3 jumps of 1/2 from 0.'); }, done: T('3 jumps of 1/2: ~ 3/2, ~ past 1.') }
    ] };
  }

  /* ---------- transfer ---------- */
  function raceItem(n, d, say, sp) {
    return { group: 'race', claim: 'apply', kind: 'tool', tool: 'fline', cfg: { max: 2, parts: 1, denoms: DEN, readout: 'hidden' },
      check: function (st) { return !!st && !!st.point && st.point.num * d === n * st.point.den; }, example: { parts: d, point: { num: n, den: d } },
      detect: function (st) { if (guard(st)) return ['slip']; if (st.parts === d - 1) return ['ticks-not-spaces']; if (st.point && st.point.num * d === (n - d) * st.point.den) return ['only-below-one']; return ['slip']; },
      say: T(say, sp) };
  }
  function hopsItem(den, wholes, say) {
    var calc = [den]; for (var i = 1; i < wholes; i++) calc.push('+', den);
    var n = den * wholes;
    return { group: 'hops', claim: 'apply', kind: 'dial', ans: n, data: { calc: calc }, dial: { places: ['t', 'o'] }, fig: line({ max: wholes, parts: den }), say: T(say),
      detect: function (v) { if (v === n + 1) return ['ticks-not-spaces']; if (wholes === 2 && v === den) return ['only-below-one']; return ['slip']; } };
  }

  /* ---------- more than one way (the Flexible dimension): a fraction as a strip and as a point on the line ---------- */
  // two screens, both scored, so one picked item gives two flexible records
  function flexStripScr(b, a, parts, say) {
    var cfg = parts ? { shape: 'strip', parts: b, allow: { parts: false }, readout: 'hidden' } : { shape: 'strip', parts: 1, denoms: DEN, readout: 'hidden' };
    return { kind: 'tool', tool: 'fraction', cfg: cfg, check: function (st) { return st.equal && st.parts === b && st.count === a; }, example: { parts: b, shaded: (function () { var s = []; for (var i = 0; i < a; i++) s.push(i); return s; })() },
      detect: function (st) { if (guard(st)) return ['slip']; if (st.parts === b + 1) return ['ticks-not-spaces']; if (st.parts === b && st.count === a + 1) return ['start-at-one']; return ['slip']; },
      diag: function (st) { return st.parts !== b ? T('You need ' + b + ' equal parts.') : T('Shade ' + a + ' parts.'); }, say: T(say) };
  }
  // a strip first, then the same fraction as a point on the line
  function flexStripLine(b, a, thing) {
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      flexStripScr(b, a, false, 'Show ' + a + '/' + b + ' of the ' + thing + ' strip.'),
      { kind: 'tool', tool: 'fline', cfg: { max: 1, parts: 1, denoms: DEN, readout: 'hidden' }, check: function (st) { return st.parts === b && at(st) === a; }, example: { parts: b, point: { num: a, den: b } },
        detect: function (st) { if (guard(st)) return ['slip']; if (st.parts === b - 1) return ['ticks-not-spaces']; if (st.parts === b && at(st) === a - 1) return ['start-at-one']; return ['slip']; },
        diag: function (st) { return st.parts !== b ? T('Count the spaces. ~ You need ' + b + '.') : at(st) == null ? T('Now tap the line to place a point.') : T('Count the jumps from 0.'); },
        say: T('Now show the same ' + a + '/' + b + ' a second way: ~ cut the line ~ and place the point.') }
    ] };
  }
  // a point on the line first, then the same fraction shaded on a strip
  function flexLineStrip(b, a, k) {
    var c = cyc([F(a, b), F(a, b + 1), F(a + 1, b)], k);
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      { kind: 'choose', big: true, fig: line({ max: 1, parts: b, points: ptA(a, b) }), choices: c.choices, ans: c.ans, say: T('What fraction is at point A?'),
        detect: function (i) { return i === c.at(1) ? ['ticks-not-spaces'] : i === c.at(2) ? ['start-at-one'] : ['slip']; } },
      flexStripScr(b, a, true, 'Show the same fraction a second way: ~ shade it on the strip.')
    ] };
  }
  function flexSupport() {
    var c = cyc([F(3, 4), F(3, 5), F(4, 4)], 1);
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', support: true, kind: 'choose', big: true, fig: line({ max: 1, parts: 4, strip: true, point: { num: 3, den: 4 } }), choices: c.choices, ans: c.ans,
      say: T('The strip and the line show the same fraction. ~ Count the shaded parts, ~ or the jumps from 0. ~~ What fraction is it?'),
      detect: function (i) { return i === c.at(1) ? ['ticks-not-spaces'] : i === c.at(2) ? ['start-at-one'] : ['slip']; } };
  }
  function microTwoWays() {
    return { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: line({ max: 1, parts: 4, strip: true, hops: true, point: { num: 3, den: 4 } }),
        say: T('One fraction, two ways. ~ On the strip: ~ 3 of 4 equal parts are shaded. ~ On the line: ~ 3 jumps of 1/4 from 0. ~ Both show 3/4.') },
      { kind: 'tool', tool: 'fline', cfg: { max: 1, parts: 3, point: null, allow: { parts: false }, readout: 'live' }, check: function (st) { return at(st) === 2; }, example: { parts: 3, point: { num: 2, den: 3 } },
        detect: function (st) { return at(st) === 1 ? ['start-at-one'] : ['slip']; },
        say: T('A strip shows 2/3. ~ Place 2/3 on the line.'), diag: function () { return T('Start at 0, ~ then make 2 jumps.'); }, done: T('2 jumps of 1/3: ~ the same 2/3.') }
    ] };
  }

  G23.module({
    id: 'fr-line', title: 'Fractions live on the number line', grade: '3', strand: 'Fractions', icon: '📏', retainGroups: ['read', 'place', 'cut'],
    claims: {
      'partition': 'Cuts 0 to 1 on a number line into b equal spaces',
      'locate': 'Places a/b on the number line as a jumps of 1/b from 0',
      'read': 'Names the fraction at a point by counting spaces from 0',
      'whole': 'Writes whole numbers as fractions (1 = 4/4, 2 = 6/3) and finds them on the line',
      'beyond': 'Places and names fractions between 1 and 2',
      'apply': 'Uses the number line in new situations (distances on a track; equal hops)',
      'flexible': 'Shows the same fraction more than one way: as a shaded strip and as a point on the number line'
    },
    misconceptions: {
      'ticks-not-spaces': { label: 'Counts tick marks instead of spaces (calls 4 spaces fifths)', foundational: true, warmup: 'frl-spaces' },
      'start-at-one': { label: 'Starts counting at 1 instead of 0 (counts the 0 tick as the first jump)', foundational: true, warmup: 'frl-zero' },
      'whole-not-fraction': { label: 'Thinks 1 whole cannot be written as a fraction', warmup: 'frl-whole' },
      'only-below-one': { label: 'Thinks fractions only go between 0 and 1', warmup: 'frl-whole' }
    },
    probes: {
      'ticks-not-spaces': { confirm: [0],
        screen: { kind: 'choose', fig: line({ max: 1, parts: 4 }), say: T('Quick question. ~ To name the parts of this line, ~ what do we count?'), choices: ['The tick marks: 5, so fifths', 'The spaces: 4, so fourths'], ans: 1 } },
      'start-at-one': { confirm: [0], alt: { 2: 'ticks-not-spaces' },
        screen: { kind: 'choose', fig: line({ max: 1, parts: 4, points: ptA(1, 4) }), say: T('Quick question. ~ How many jumps from 0 to A?'), choices: ['2: I count the marks 1, 2', '1 jump', '5: all the marks'], ans: 1 } },
      'whole-not-fraction': { confirm: [0],
        screen: { kind: 'choose', say: T('Quick question. ~ Can 1 whole be written as a fraction?'), choices: ['No: 1 is a whole number', 'Yes: like 4/4'], ans: 1 } },
      'only-below-one': { confirm: [0], alt: { 2: 'whole-not-fraction' },
        screen: { kind: 'choose', fig: line({ max: 2, parts: 2 }), say: T('Quick question. ~ Is there a fraction between 1 and 2?'), choices: ['No: fractions are less than 1', 'Yes: like 3/2', 'No: after 1 there are only whole numbers'], ans: 1 } }
    },
    warmups: {
      'frl-spaces': { title: 'Count the spaces, not the marks', skill: 'fr-line',
        demo: { readout: 'toggle', tool: 'fline', cfg: { max: 1, parts: 4, point: { num: 3, den: 4 }, readout: 'toggle' } },
        launch: 'Show 0 to 1 cut into 4 spaces with a point at 3/4. Say: "Omar says the point is at 3/5, because there are 5 marks. Is he right?"',
        steps: ['Count the tick marks together (5), then the spaces (4).', 'Shade the strip above the line: 4 equal parts, so fourths.', 'Hop from 0 to the point: 3 hops of 1/4 is 3/4.'],
        talk: ['Why is there always one more mark than spaces?', 'How many marks will a line cut into sixths have?'],
        listen: 'Listen for "the spaces are the equal parts". Students who say fifths are counting marks.' },
      'frl-zero': { title: 'Where does the first jump start?', skill: 'fr-line',
        demo: { readout: 'live', tool: 'fline', cfg: { max: 1, parts: 3, point: null, allow: { parts: false }, readout: 'live' } },
        launch: 'Show 0 to 1 in thirds. Ask a student to place 2/3 while the class counts aloud.',
        steps: ['Watch for a student who says "1" at the 0 mark. Pause and ask: "Have we jumped yet?"', 'Hop from 0: "one jump, two jumps". Place the point.', 'Compare with a ruler: we measure from 0, not from 1.'],
        talk: ['Why is 0 not the first jump?', 'Where is 0/3 on the line?'],
        listen: 'Listen for "count the jumps, not the marks". Students who land one space short are counting the 0 mark as 1.' },
      'frl-whole': { title: 'Can 1 be a fraction?', skill: 'fr-line',
        demo: { readout: 'live', tool: 'fline', cfg: { max: 2, parts: 4, point: { num: 4, den: 4 }, strip: true, labels: 'all', readout: 'live' } },
        launch: 'Point to 1 on a line cut into fourths. Ask: "What fraction is this? Can it be one?"',
        steps: ['Count the hops from 0 to 1 together: 4 fourths, so 4/4 = 1.', 'Keep hopping past 1: 5/4, 6/4 ... 8/4 = 2.', 'Re-cut into halves: 1 is now 2/2, and 2 is 4/2.'],
        talk: ['How many ways can you name 1?', 'Is 5/4 more or less than 1? How do you know?'],
        listen: 'Listen for "1 is the same as 4 fourths". Students who say "1 is not a fraction" or "fractions stop at 1" need this.' }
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
      dialHint: T('Not quite. ~ Count the jumps from 0 again.'),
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
      /* 1. challenge: how far along the date-palm path? */
      { key: 'challenge', screens: [
        { kind: 'choose', predict: true, fig: line({ max: 1, parts: 4, points: ptA(3, 4) }),
          say: T('Yousef walks along a path of date palms ~ from his house, at 0, ~ to the park, at 1. ~ He is at A. ~~ What fraction of the way is that?'), choices: [F(3, 4), F(3, 5), F(4, 5)], big: true, after: T('Let\'s count the jumps.') },
        { kind: 'talk', fig: line({ max: 1, parts: 4, strip: true, hops: true, point: { num: 3, den: 4 } }),
          say: T('Count the spaces, ~ not the marks: ~ 4 equal spaces, ~ so each is 1/4. ~ Yousef made 3 jumps. ~ He is 3/4 of the way.') }
      ] },

      /* 2. explore: cut the walk to the Boulevard and place a point */
      { key: 'explore', screens: [
        { kind: 'tool', tool: 'fline', cfg: { max: 1, parts: 1, denoms: DEN, readout: 'live' }, example: { parts: 4, point: { num: 1, den: 4 } },
          say: T('This is the walk to the Boulevard. ~ Cut it into 4 equal spaces. ~ Then tap the line to place a point.'), goal: function (st) { return st.parts === 4 && !!st.point && st.point.num > 0; },
          goalSay: T('4 equal spaces: ~ fourths. ~ Your point is a number of jumps from 0.') }
      ] },

      /* 3. predict and see: marks and spaces; always, sometimes or never */
      { key: 'discover', screens: [
        { kind: 'choose', predict: true, fig: line({ max: 1, parts: 1 }), say: T('We will cut 0 to 1 into 3 equal spaces. ~~ How many tick marks will there be?'),
          choices: ['3', '4', '2'], after: T('Let\'s cut it and see.') },
        { kind: 'tool', tool: 'fline', cfg: { max: 1, parts: 1, denoms: DEN, readout: 'live', allow: { point: false } }, example: { parts: 3 },
          say: T('Cut 0 to 1 into 3 equal spaces. ~ Count the marks.'), goal: function (st) { return st.parts === 3; },
          goalSay: T('3 spaces, ~ but 4 marks! ~ The spaces are thirds.') },
        { kind: 'choose', ev: 'visual', claim: 'partition', fig: line({ max: 1, parts: 6 }),
          say: T('Always, sometimes, or never? ~ From 0 to 1, ~ there is one more tick mark than spaces.'), choices: ['Always', 'Sometimes', 'Never'], ans: 0,
          hint: T('Count the marks and the spaces here.'), right: T('Always! ~ 6 spaces, ~ 7 marks. ~ So we count spaces, ~ not marks.'),
          note: 'To name fractions on a number line, count the [spaces|tick marks|numbers].' }
      ] },

      /* 4. notes: jumps from 0; whole numbers as fractions */
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'talk', ev: null, fig: { html: '<div class="pv-shop"><div><b>0 → 1</b>number line<small>خط الأعداد</small></div><div><b>| — |</b>equal spaces<small>مسافات متساوية</small></div><div><b>' + F(1, 4) + '</b>one jump<small>كسر · fraction</small></div></div>' },
          say: T('Cut 0 to 1 into equal spaces. ~ Each space is a unit fraction. ~ 4 spaces make fourths.'), note: 'Each equal space from 0 to 1 is a [unit fraction|whole number|tick mark].' },
        { kind: 'tool', tool: 'fline', claim: 'locate', cfg: { max: 1, parts: 4, point: null, allow: { parts: false }, readout: 'live' }, check: function (st) { return at(st) === 3; }, example: { parts: 4, point: { num: 3, den: 4 } },
          say: T('Start at 0. ~ Place 3/4.'), diag: function () { return T('Start at 0, ~ then count 3 jumps.'); },
          done: T('3 jumps of 1/4 from 0: ~ 3/4.'), note: 'Start counting jumps at [0|1|the last mark].' },
        { kind: 'tool', tool: 'fline', claim: 'whole', cfg: { max: 1, parts: 4, point: null, allow: { parts: false }, readout: 'live' }, check: function (st) { return at(st) === 4; }, example: { parts: 4, point: { num: 4, den: 4 } },
          say: T('Now place 4/4.'), diag: function () { return T('Make 4 jumps from 0.'); },
          done: T('4/4 is at 1. ~ 4/4 = 1.'), note: '4/4 is the same point as [1|0|4].' },
        { kind: 'mynotes', ev: null, say: T('Now write your notes. ~ Tap the missing word in each one.') }
      ] },

      /* 5. guided: cut and place; whole numbers; find the mistake */
      { key: 'guided', groups: ['cut', 'whole', 'mistake'], bank: [
        { group: 'cut', dim: 'procedure', claim: 'partition', screens: [
          { kind: 'choose', ev: 'guided', say: T('A race on the school field is cut into fourths. ~~ How many equal spaces do we need from 0 to 1?'), choices: ['4', '5', '3'], ans: 0,
            hint: T('Fourths means 4 equal parts.'), right: T('Yes! ~ 4 spaces. ~ That makes 5 marks.') },
          { kind: 'tool', ev: 'guided', tool: 'fline', cfg: { max: 1, parts: 1, denoms: DEN, readout: 'live' }, check: function (st) { return st.parts === 4 && at(st) === 3; }, example: { parts: 4, point: { num: 3, den: 4 } },
            say: T('Cut the track into fourths. ~ Lina stops at 3/4. ~ Place her point.'), diag: function (st) { return st.parts !== 4 ? T('You need 4 equal spaces.') : T('Count 3 jumps from 0.'); } }
        ] },
        { group: 'cut', dim: 'procedure', claim: 'partition', screens: [
          { kind: 'choose', ev: 'guided', say: T('To show sixths, ~ how many equal spaces from 0 to 1?'), choices: ['7', '6', '5'], ans: 1,
            hint: T('Sixths means 6 equal parts.'), right: T('Yes! ~ 6 spaces.') },
          { kind: 'tool', ev: 'guided', tool: 'fline', cfg: { max: 1, parts: 1, denoms: DEN, readout: 'live' }, check: function (st) { return st.parts === 6 && at(st) === 5; }, example: { parts: 6, point: { num: 5, den: 6 } },
            say: T('Cut 0 to 1 into sixths. ~ Place 5/6.'), diag: function (st) { return st.parts !== 6 ? T('You need 6 equal spaces.') : T('Count 5 jumps from 0.'); } }
        ] },
        { group: 'whole', dim: 'concept', claim: 'whole', screens: [
          { kind: 'tool', ev: 'guided', tool: 'fline', cfg: { max: 1, parts: 3, point: null, allow: { parts: false }, readout: 'live' }, check: function (st) { return at(st) === 3; }, example: { parts: 3, point: { num: 3, den: 3 } },
            say: T('Jump 1/3 at a time ~ all the way to 1.'), diag: function () { return T('Keep jumping until you reach 1.'); } },
          { kind: 'choose', ev: 'guided', say: T('How many thirds make 1?'), choices: [F(3, 3), F(1, 3), F(2, 3)], ans: 0, big: true,
            hint: T('Count your jumps.'), right: T('Yes! ~ 3/3 = 1.') }
        ] },
        { group: 'whole', dim: 'concept', claim: 'whole', screens: [
          { kind: 'tool', ev: 'guided', tool: 'fline', cfg: { max: 2, parts: 2, point: null, allow: { parts: false }, readout: 'live' }, check: function (st) { return at(st) === 4; }, example: { parts: 2, point: { num: 4, den: 2 } },
            say: T('Jump 1/2 at a time ~ all the way to 2.'), diag: function () { return T('Keep jumping until you reach 2.'); } },
          { kind: 'choose', ev: 'guided', say: T('How many halves make 2?'), choices: [F(2, 2), F(4, 2), F(2, 4)], ans: 1, big: true,
            hint: T('Count your jumps.'), right: T('Yes! ~ 4/2 = 2.') }
        ] },
        { group: 'mistake', dim: 'concept', claim: 'read', screens: [
          { kind: 'choose', ev: 'guided', fig: line({ max: 1, parts: 4, points: ptA(3, 4) }), say: T('Omar says point A is at 3/5. ~~ Is he right?'), choices: ['No: 4 spaces, so it is 3/4', 'Yes: there are 5 marks'], ans: 0, data: { n: 4, wrongN: 5 },
            hint: T('Count the spaces.'), right: T('Right! ~ 4 equal spaces: ~ fourths.') },
          { kind: 'choose', ev: 'guided', say: T('What did Omar count?'), choices: ['The tick marks', 'The spaces', 'The jumps'], ans: 0,
            hint: T('Omar said 5.'), right: T('Yes. ~ He counted marks. ~ We count spaces.') }
        ] },
        { group: 'mistake', dim: 'concept', claim: 'locate', screens: [
          { kind: 'choose', ev: 'guided', fig: line({ max: 1, parts: 4, points: ptA(1, 4) }), say: T('Reem wanted to place 2/4. ~ She counted the marks: ~ 1, 2. ~ She put her point at A. ~~ What went wrong?'), choices: ['She counted 0 as 1', 'She cut too many spaces', 'Nothing'], ans: 0,
            hint: T('Where does the first jump start?'), right: T('Yes! ~ 0 is the start, ~ not a jump.') },
          { kind: 'tool', ev: 'guided', tool: 'fline', cfg: { max: 1, parts: 4, point: null, allow: { parts: false }, readout: 'live' }, check: function (st) { return at(st) === 2; }, example: { parts: 4, point: { num: 2, den: 4 } },
            say: T('Help Reem. ~ Place 2/4.'), diag: function () { return T('Start at 0, ~ then make 2 jumps.'); } }
        ] }
      ] },

      /* 6. on my own: five kinds; a miss brings a follow-up, a lesson and a fresh try */
      { key: 'own', ev: 'independent', adaptive: true, groups: ['read', 'place', 'cut', 'whole', 'beyond', 'twoways'], bank: [
        readItem(4, 3, 0), readItem(3, 2, 1), readItem(6, 5, 2), readItem(8, 3, 1),
        readItem(4, 1, 2, true), microTicks(),
        placeItem(4, 3, 'The path to the park is cut into fourths. ~ Place 3/4.'), placeItem(3, 2, 'Place 2/3.'), placeItem(8, 5, 'A row of date palms is cut into eighths. ~ Place 5/8.'), placeItem(6, 4, 'Place 4/6.'),
        placeItem(4, 2, 'Place 2/4.', true), microZero(),
        cutItem(3, 2, 'Cut the line into thirds. ~ Place 2/3.'), cutItem(4, 3, 'Cut the walk to the Boulevard into fourths. ~ Place 3/4.'), cutItem(6, 5, 'Cut the line into sixths. ~ Place 5/6.'), cutItem(8, 3, 'Cut the line into eighths. ~ Place 3/8.'),
        cutItem(4, 1, 'Cut the line into fourths. ~ Place 1/4.', true), microCut(),
        wholeAt(4, 0), wholeTwo(3, 1), wholeEq(6, 2), wholeFlex(),
        wholeAt(3, 1, true), microWhole(),
        beyondRead(4, 5, 0), beyondRead(3, 4, 1), beyondPlace(2, 3, 'The line goes to 2. ~ Place 3/2.'), beyondPlace(4, 7, 'The line goes to 2. ~ Place 7/4.'),
        beyondRead(4, 6, 2, true), microBeyond(),
        flexStripLine(4, 3, 'date cake'), flexStripLine(3, 2, 'ribbon'), flexLineStrip(6, 5, 1), flexLineStrip(8, 3, 2),
        flexSupport(), microTwoWays()
      ] },

      /* 7. transfer: new settings, new kinds of task (choose your own cut on a 2 km track; count equal hops to a whole) */
      { key: 'transfer', ev: 'transfer', groups: ['race', 'hops'], bank: [
        raceItem(3, 2, 'A race in Nairobi is 2 km long. ~ The water stop is at 3/2 km. ~ Cut the track ~ and place the water stop.', 'A race in Nairobi is two kilometres long. ~ The water stop is at three halves of a kilometre. ~ Cut the track ~ and place the water stop.'),
        raceItem(5, 3, 'A bike path in Amsterdam is 2 km long. ~ The rest stop is at 5/3 km. ~ Cut the path ~ and place the rest stop.', 'A bike path in Amsterdam is two kilometres long. ~ The rest stop is at five thirds of a kilometre. ~ Cut the path ~ and place the rest stop.'),
        hopsItem(4, 2, 'A frog in Brazil hops 1/4 metre each time. ~~ How many hops to reach 2 metres?'),
        hopsItem(3, 1, 'A snail in a Riyadh garden crawls 1/3 metre a minute. ~~ How many minutes to crawl 1 metre?')
      ] }
    ]
  });
})();
