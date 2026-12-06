/* Module: Two-step problems and is it reasonable? (md-twostep, Grade 3, 3.OA.8), built for AISR Grade 3 Unit 2
   ("mathematical stories with unknowns").
   Two-step stories with all four operations (sums and differences within 1,000, products and quotients within 100), an
   equation with a letter or □ for the unknown, and an estimate (rounding to the nearest hundred) to judge whether an answer
   is reasonable. The bar model (C4, g23/bar.js) pictures step 1 and step 2; answers go on the dials; equations and
   estimates are choose tasks.
   The detective separates: stopping after the first step, choosing the operation from a key word (or adding every number),
   using every number in the story whether it is needed or not, subtraction regrouping errors inside a step
   (smaller-from-larger and across-zero, the tags of sub-1000), and an estimate that does not check the answer.
   Contexts: a class picnic at Wadi Hanifa, a kashta, the Riyadh Metro, the school library and International Day; transfer
   in Seoul, Lisbon, Nairobi and Cairo.
   Every answer is computed from its own numbers ({ calc }, left to right) and g23/tools/validate.js re-derives it; estimate
   and enough choices are computed from the numbers too. Figures are made lazily so the module also loads in node. */
(function () {
  var S = G23.S;
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function words(n) {
    if (n >= 1000) { var th = Math.floor(n / 1000), rest = n % 1000; return NUM[th] + ' thousand' + (rest ? ' ' + words(rest) : ''); }
    var h = Math.floor(n / 100), r = n % 100, out = []; if (h) out.push(NUM[h] + ' hundred'); if (r) out.push(r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : '')); return out.join(' ') || 'zero';
  }
  // the spoken form: numbers in words, signs read aloud, "?" and □ in an equation read as "what number" and "box"
  function speak(s) {
    return s.replace(/(\d),(\d{3})/g, '$1$2').replace(/□/g, 'box').replace(/[()]/g, '')
      .replace(/\?(?=\s*[×÷+−=])/g, 'what number').replace(/([×÷+−=]\s*)\?/g, '$1what number').replace(/\bthe \?(?=\s|$)/g, 'the question mark').replace(/(^|\s)\?(?=\s|$)/g, '$1a question mark')
      .replace(/×/g, 'times').replace(/÷/g, 'divided by').replace(/−/g, 'minus').replace(/\+/g, 'plus').replace(/=/g, 'equals').replace(/→/g, ', then')
      .replace(/\d+/g, function (n) { return words(+n); });
  }
  function T(cap, sp) { if (cap.indexOf('¦') >= 0) return cap; var s = speak(sp || cap); return s === cap ? S(cap) : S(cap, s); }
  var WADI = 'WAH-dee ha-NEE-fa';

  /* ---------- figures (made when shown) ---------- */
  function lazy(make) { return { get html() { return typeof window.G23Fig !== 'undefined' ? make(window.G23Fig) : ''; } }; }
  function barFig(m) { return lazy(function (F) { return F.bar ? F.bar(exampleOf(m)) : ''; }); }
  function chips(list) { return { html: '<div class="pv-shop">' + list.map(function (x) { return '<div><span class="pv-ico">' + x[0] + '</span><b>' + x[1] + '</b>' + (x[2] ? '<small>' + x[2] + '</small>' : '') + '</div>'; }).join('') + '</div>' }; }
  function eqFig(text, ar) { return { html: '<p class="pv-words">' + text + (ar ? '<br><small lang="ar" dir="rtl" style="font-size:18px;color:#6b7280">' + ar + '</small>' : '') + '</p>' }; }

  /* ---------- bar models as tokens: { type, parts: [n | '?'], top: the whole (n | '?') } ---------- */
  function PW(parts, whole) { return { type: 'part-whole', parts: parts, top: whole }; }
  function EQ(n, v) { var p = []; for (var i = 0; i < n; i++) p.push(v); return { type: 'equal', parts: p, top: '?' }; }
  function exampleOf(m) {
    var ex = { type: m.type, parts: m.parts.map(function (t) { return { v: t === '?' ? null : t }; }) }, ui = m.parts.indexOf('?');
    ex.unknown = ui >= 0 ? ui : m.top === '?' ? 'whole' : null;
    if (m.top !== '?' && m.top != null) ex.whole = m.top;
    return ex;
  }
  function tokens(st) {
    if (!st || !st.parts || !st.parts.map) return null;
    return { type: st.type, parts: st.parts.map(function (p, i) { return st.unknown === i ? '?' : p.v == null ? '' : String(p.v); }), top: st.unknown === 'whole' ? '?' : st.whole == null ? '' : String(st.whole) };
  }
  function matches(m) {
    return function (st) {
      var t = tokens(st); if (!t || t.type !== m.type || t.top !== String(m.top)) return false;
      if (m.type === 'equal') return t.parts.length === m.parts.length && t.parts[0] === String(m.parts[0]);
      var a = t.parts.slice().sort(), b = m.parts.map(String).sort();
      return a.length === b.length && a.every(function (x, i) { return x === b[i]; });
    };
  }
  var BL = {
    noQ: T('Put a ? on the number we do not know.', 'Put a question mark on the number we do not know.'),
    qWhole: T('We do not know the total yet. ~ Put the ? on the whole.', 'We do not know the total yet. ~ Put the question mark on the whole.'),
    qPart: T('We already know the whole. ~ Which part is missing?'),
    count: T('Count the groups in the story. ~ One part for each group.'),
    nums: T('Use the numbers from the story.')
  };
  function barDiag(m) {
    return function (st) {
      var t = tokens(st); if (!t) return null;
      if (t.top !== '?' && t.parts.indexOf('?') < 0) return BL.noQ;
      if (m.top === '?' && t.top !== '?') return BL.qWhole;
      if (m.top !== '?' && t.top === '?') return BL.qPart;
      if (t.parts.length !== m.parts.length) return BL.count;
      return BL.nums;
    };
  }
  function barTask(m, cap, opts) {
    opts = opts || {};
    var cfg = { type: m.type, numbers: opts.numbers, locked: opts.locked || ['parts', 'resize'] };
    if (opts.max) cfg.max = opts.max;
    return Object.assign({ kind: 'tool', tool: 'bar', cfg: cfg, say: T(cap), check: matches(m), example: exampleOf(m), diag: barDiag(m) }, opts.extra || {});
  }

  /* ---------- arithmetic, never typed by hand ---------- */
  function ap(x, op, y) { return op === '+' ? x + y : op === '-' ? x - y : op === '×' ? x * y : x / y; }
  function inv(op) { return { '+': '-', '-': '+', '×': '÷', '÷': '×' }[op]; }
  function digits(n) { return [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10]; }
  function smallerFromLarger(a, b) { var x = digits(a), y = digits(b); return Math.abs(x[0] - y[0]) * 100 + Math.abs(x[1] - y[1]) * 10 + Math.abs(x[2] - y[2]); }
  function needsBreak(a, b) { return a % 10 < b % 10 || Math.floor(a / 10) % 10 < Math.floor(b / 10) % 10; }
  function hasZero(a) { return a >= 100 && (Math.floor(a / 10) % 10 === 0 || a % 10 === 0); }
  function r100(n) { return Math.round(n / 100) * 100; }
  function places(n) { return n >= 100 ? ['h', 't', 'o'] : ['t', 'o']; }
  function fmt(n) { return n >= 1000 ? Math.floor(n / 1000) + ',' + String(n % 1000).padStart(3, '0') : String(n); }

  /* ---------- the detective ---------- */
  // a two-step story: step 1 is a op b; step 2 is (first) op2 c, or c op2 (first) when from is true; x is a number the story does not need
  function steps(a, op, b, op2, c, from) { var first = ap(a, op, b); return { first: first, ans: from ? ap(c, op2, first) : ap(first, op2, c) }; }
  function detTwo(a, op, b, op2, c, from, x) {
    var s = steps(a, op, b, op2, c, from), first = s.first, ans = s.ans;
    return function (v) {
      if (v === first) return ['one-step-only'];
      if (x != null && [ans + x, ans - x, first + x, first - x, x - c, x + c, c - x].indexOf(v) >= 0) return ['all-numbers'];
      if (v === a + b + c || v === (from ? ap(c, inv(op2), first) : ap(first, inv(op2), c))) return ['keyword'];
      // a subtraction inside a step done smaller-from-larger (or without breaking across a zero)
      var tests = [];
      if (op === '-' && needsBreak(a, b)) { var wf = smallerFromLarger(a, b); tests.push([a, from ? ap(c, op2, wf) : ap(wf, op2, c)]); }
      if (op2 === '-' && !from && needsBreak(first, c)) tests.push([first, smallerFromLarger(first, c)]);
      if (op2 === '-' && from && needsBreak(c, first)) tests.push([c, smallerFromLarger(c, first)]);
      for (var i = 0; i < tests.length; i++) if (v === tests[i][1]) return [hasZero(tests[i][0]) ? 'across-zero' : 'smaller-from-larger'];
      var d = Math.abs(v - ans); if (d === 1 || d === 10 || d === 100) return ['slip'];
      return ['count-error'];
    };
  }
  function byChoice(map) { return function (i) { return map[i] ? [map[i]] : ['slip']; }; }

  /* ---------- item helpers ---------- */
  // calc lists that validate.js re-adds left to right; c − (a × b) is written as repeated subtraction
  function calcOf(a, op, b, op2, c, from) {
    if (!from) return [a, op, b, op2, c];
    if (op2 === '-' && op === '+') return [c, '-', a, '-', b];
    if (op2 === '-' && op === '×') { var l = [c]; for (var i = 0; i < a; i++) l.push('-', b); return l; }
    if (op2 === '+') return [a, op, b, '+', c];
    throw new Error('calcOf: unsupported story shape');
  }
  function two(group, claim, a, op, b, op2, c, from, cap, fig, extra) {
    var s = steps(a, op, b, op2, c, from), x = extra && extra.unneeded;
    var it = Object.assign({ group: group, claim: claim, dim: 'procedure', kind: 'dial', ans: s.ans, data: { calc: calcOf(a, op, b, op2, c, from) }, dial: { places: places(Math.max(s.ans, s.first, a, c)) },
      fig: fig || null, say: T(cap), detect: detTwo(a, op, b, op2, c, from, x) }, extra || {});
    delete it.unneeded; return it;
  }
  function support(item, fig) { item.support = true; item.fig = fig; return item; }
  function pick(group, claim, cap, choices, ans, map, extra) { return Object.assign({ group: group, dim: 'concept', claim: claim, kind: 'choose', say: T(cap), choices: choices, ans: ans, detect: byChoice(map) }, extra || {}); }
  // put the right choice at index k (and move the detector map with it)
  function at(k, choices, map) { var n = choices.length, out = [], m = {}; for (var i = 0; i < n; i++) { var from = (i - k + n) % n; out.push(choices[from]); if (map[from]) m[i] = map[from]; } return { choices: out, map: m, ans: k }; }
  // estimates: round each number to the nearest hundred, then do the same steps
  function est(a, op, b, op2, c) { return ap(ap(r100(a), op, r100(b)), op2, r100(c)); }
  function estWords(a, op, b, op2, c) { var sg = { '+': ' + ', '-': ' − ' }; return r100(a) + sg[op] + r100(b) + sg[op2] + r100(c) + ' = ' + fmt(est(a, op, b, op2, c)); }
  // is a claimed answer reasonable? the choices come from the numbers
  function reasonable(group, a, op, b, op2, c, claimed, who, k) {
    var exact = steps(a, op, b, op2, c).ans, e = est(a, op, b, op2, c), ok = Math.abs(claimed - e) <= 100, sg = { '+': ' + ', '-': ' − ' };
    var right = (ok ? 'Yes: about ' : 'No: about ') + estWords(a, op, b, op2, c);
    var allAdd = r100(a) + r100(b) + r100(c), ch = ok ? [right, 'No: it should be about ' + fmt(allAdd), 'No: it must be exactly ' + fmt(e)] : [right, 'Yes: it is a big number', 'Yes: it has three digits'];
    var o = at(k, ch, { 1: 'estimate-off', 2: 'estimate-off' });
    var cap = who + ' worked out ' + a + sg[op] + b + sg[op2] + c + ' = ' + claimed + '. ~ Is that reasonable?';
    return { group: group, dim: 'concept', claim: 'estimate', kind: 'choose', say: T(cap), choices: o.choices, ans: o.ans, data: { n: exact }, detect: byChoice(o.map) };
  }
  function estPick(group, a, op, b, op2, c, k, extra) {
    var sg = { '+': ' + ', '-': ' − ' }, e = est(a, op, b, op2, c), allAdd = r100(a) + r100(b) + r100(c), last = ap(r100(b), op2, r100(c));
    var o = at(k, ['about ' + fmt(e), 'about ' + fmt(allAdd), 'about ' + fmt(Math.abs(last))], { 1: 'estimate-off', 2: 'one-step-only' });
    return Object.assign({ group: group, dim: 'concept', claim: 'estimate', kind: 'choose', say: T('Which is the best estimate for ' + a + sg[op] + b + sg[op2] + c + '?'), choices: o.choices, ans: o.ans, detect: byChoice(o.map) }, extra || {});
  }
  var GD = {
    'one-step-only': T('Is that the end of the story? ~ There is one more step.'),
    keyword: T('Picture the story, ~ not one word. ~ What happens next?'),
    'all-numbers': T('Do we need every number? ~ Cross out the one the question does not use.'),
    'smaller-from-larger': T('Check each place. ~ Do you need to break a ten or a hundred?'),
    'across-zero': T('There are no tens to take from. ~ Break a hundred first.'),
    other: T('Not quite. ~ Do step 1, ~ then use that answer in step 2.')
  };
  function guided(it, done) { var det = it.detect; it.ev = 'guided'; it.diag = function (v) { return GD[det(v)[0]] || GD.other; }; it.done = done; delete it.detect; return it; }

  /* ---------- more than one way (the Flexible dimension): solve the story, then show it as an equation or check it with an estimate ---------- */
  // two screens, both scored: answer the story on the dials, then show or check the same story a second way
  function bareIt(it) { var o = {}; for (var k in it) if (['group', 'dim', 'claim', 'support'].indexOf(k) < 0) o[k] = it[k]; return o; }
  function flexEq(a, op, b, op2, c, cap, fig, eqs, k) {
    var o = at(k, eqs, { 1: 'keyword', 2: 'one-step-only' });
    return { group: 'twoways', dim: 'flexible', claim: 'twoways', screens: [bareIt(two('x', 'x', a, op, b, op2, c, false, cap, fig)),
      { kind: 'choose', fig: fig, say: T('Now show the same story a second way. ~ Which equation fits it?'), choices: o.choices, ans: o.ans, detect: byChoice(o.map), right: T('Yes! ~ The equation tells both steps.') }
    ] };
  }
  function flexEst(a, op, b, op2, c, cap, fig, k) {
    var e = bareIt(estPick('x', a, op, b, op2, c, k)); e.say = T('Now check it a second way. ~ Round each number to the nearest hundred. ~ Which estimate is close to your answer?');
    return { group: 'twoways', dim: 'flexible', claim: 'twoways', screens: [bareIt(two('x', 'x', a, op, b, op2, c, false, cap, fig)), e] };
  }
  function flexSupport() {
    var it = support(two('twoways', 'twoways', 120, '+', 140, '-', 90, false, 'Let\'s use the bar. ~ 120 + 140 − 90 = n. ~ 120 red beads and 140 blue. ~ 90 are used. ~ How many are left?'), barFig(PW([120, 140], '?')));
    it.dim = 'flexible'; return it;
  }
  function microTwoWays() {
    return { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: barFig(PW([3, 4], '?')), say: T('One story, two ways to show it. ~ 3 children have 4 stickers each, ~ then get 5 more. ~ As steps: ~ 3 × 4 = 12, ~ 12 + 5 = 17. ~ As one equation: ~ 3 × 4 + 5 = s.') },
      { kind: 'choose', fig: eqFig('4 bags of 5 oranges · 3 are eaten'), say: T('4 bags of 5 oranges. ~ 3 are eaten. ~ Which equation fits?'), choices: ['4 × 5 − 3 = r', '4 + 5 − 3 = r', '4 × 5 = r'], ans: 0,
        detect: byChoice({ 1: 'keyword', 2: 'one-step-only' }), hint: T('First find all the oranges, ~ then take away.'), right: T('Yes! ~ 20 − 3 = 17.') }
    ] };
  }

  /* ---------- micro-lessons ---------- */
  function microTwo() {
    return { group: 'addsub', dim: 'concept', support: true, micro: true, microFor: ['one-step-only'], screens: [
      { kind: 'talk', fig: eqFig('245 + 128 = 373 → 373 − 186 = ?'), say: T('Some stories have two steps. ~ Step 1: 245 + 128 sandwiches is 373. ~ Step 2: 186 are eaten. ~ Always ask: ~ am I finished?') },
      Object.assign(two('addsub', 'addsub', 150, '+', 120, '-', 90, false, 'The library gets 150 books, ~ then 120 more. ~ 90 are borrowed. ~ Do both steps. ~ How many are left?', eqFig('150 + 120 = ? → ? − 90 = ?', 'خطوتان')), { group: undefined, claim: undefined, detect: undefined, done: T('180 books. ~ 270 first, ~ then 270 − 90.') })
    ] };
  }
  function microBreak() {
    return { group: 'addsub', dim: 'concept', support: true, micro: true, microFor: ['smaller-from-larger', 'across-zero', 'count-error'], screens: [
      { kind: 'talk', fig: { bt: { skin: 'blocks', h: 3, t: 7, o: 3, chart: true, readout: 'live' } }, say: T('Step 2 is 373 − 186. ~ Can we take 6 ones from 3 ones? ~ Not yet. ~ Break a ten. ~ Then check the tens.') },
      { kind: 'dial', fig: { bt: { skin: 'blocks', h: 2, t: 16, o: 13, chart: true, readout: 'digits' } }, ans: 187, data: { calc: [373, '-', 186] }, dial: { places: ['h', 't', 'o'] },
        say: T('Now there are 16 tens and 13 ones. ~ What is 373 − 186?'), done: T('187. ~ We broke a ten and a hundred, ~ so every place had enough.') }
    ] };
  }
  function microMixed() {
    return { group: 'mixed', dim: 'concept', support: true, micro: true, microFor: ['keyword'], screens: [
      { kind: 'talk', fig: barFig(EQ(4, 6)), say: T('Picture the story, ~ not one word. ~ 4 packs of 6 juice boxes: ~ 4 equal parts, ~ 4 × 6 = 24. ~ Then 5 are drunk: ~ 24 − 5 = 19.') },
      Object.assign(two('mixed', 'mixed', 3, '×', 7, '+', 4, false, '3 bags of 7 oranges, ~ and 4 more oranges. ~ How many oranges?', barFig(EQ(3, 7))), { group: undefined, claim: undefined, detect: undefined, done: T('25 oranges. ~ 3 groups of 7 is 21, ~ then 4 more.') })
    ] };
  }
  function microLetter() {
    return { group: 'letter', dim: 'concept', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: eqFig('45 + 38 + n = 100', 'المجهول n'), say: T('A letter or a □ stands for the number we do not know. ~ Ji-woo has 100 riyals. ~ She spends 45 and 38. ~ n is what is left: ~ 45 + 38 + n = 100.') },
      { kind: 'choose', fig: barFig(PW([45, 38, '?'], 100)), say: T('What does n stand for?'), choices: ['The riyals she spends', 'The riyals left', 'All 100 riyals'], ans: 1,
        hint: T('Look at the bar. ~ Where is the ?', 'Look at the bar. ~ Where is the question mark?'), right: T('Yes! ~ n is the riyals left: ~ 17.') }
    ] };
  }
  function microEstimate() {
    return { group: 'estimate', dim: 'concept', support: true, micro: true, microFor: ['estimate-off'], screens: [
      { kind: 'talk', fig: eqFig('412 → 400 · 289 → 300 · 198 → 200', 'تقدير'), say: T('To check, ~ round each number to the nearest hundred. ~ 412 + 289 − 198 ~ is about 400 + 300 − 200, ~ which is 500. ~ An answer near 500 makes sense.') },
      { kind: 'choose', fig: eqFig('615 − 287 + 104 = 228?'), say: T('615 − 287 + 104 is about 600 − 300 + 100. ~ Does 228 make sense?'), choices: ['Yes: it is a number', 'No: it should be about 400'], ans: 1,
        hint: T('Work out 600 − 300 + 100.'), right: T('Yes! ~ About 400, ~ so 228 needs checking. ~ The exact answer is 432.') }
    ] };
  }
  function microExtra() {
    return { group: 'extra', dim: 'concept', support: true, micro: true, microFor: ['all-numbers'], screens: [
      { kind: 'talk', fig: chips([['👧', 26, 'students: not needed'], ['🛍️', '4 × 9', 'oranges'], ['😋', 21, 'eaten']]), say: T('Some stories have a number we do not need. ~ 26 students bring 4 bags of 9 oranges. ~ They eat 21. ~ How many oranges are left? ~ The 26 does not help.') },
      Object.assign(two('extra', 'extra', 3, '×', 8, '-', 9, false, 'A picnic starts at 4 o\'clock. ~ 3 plates of 8 cakes. ~ 9 are eaten. ~ How many cakes are left?', chips([['🕓', 4, 'o\'clock'], ['🍰', '3 × 8', 'cakes'], ['😋', 9, 'eaten']]), { unneeded: 4 }), { group: undefined, claim: undefined, detect: undefined, done: T('15 cakes. ~ The 4 o\'clock did not matter.') })
    ] };
  }

  G23.module({
    id: 'md-twostep', title: 'Two-step problems and is it reasonable?', grade: '3', strand: 'Multiplication and division', icon: '🧺', retainGroups: ['addsub', 'mixed', 'estimate'],
    claims: {
      'addsub': 'Solves two-step addition and subtraction stories within 1,000',
      'mixed': 'Solves two-step stories that mix multiplication or division with addition or subtraction',
      'letter': 'Writes and reads equations with a letter or □ for the unknown',
      'estimate': 'Rounds to estimate and decides whether an answer is reasonable',
      'extra': 'Picks out the numbers a story needs and ignores the rest',
      'model': 'Shows the two steps of a story with a bar model',
      'apply': 'Uses two-step thinking to decide things in new situations',
      'twoways': 'Solves a two-step story and shows it a second way: as one equation with a letter, or checked by an estimate'
    },
    misconceptions: {
      'one-step-only': { label: 'Solves only the first step of a two-step story', foundational: true, warmup: 'two-step' },
      'keyword': { label: 'Chooses an operation from a key word ("more" means add) or adds every number', foundational: true, warmup: 'mdt-picture-steps' },
      'all-numbers': { label: 'Uses every number in the story, whether it is needed or not', warmup: 'mdt-what-needed' },
      'smaller-from-larger': { label: 'Takes the smaller digit from the larger in a subtraction step (373 − 186 = 213)', warmup: 'sub-break' },
      'across-zero': { label: 'Has trouble breaking across a zero in a subtraction step (600 − 275)', warmup: 'sub-zero' },
      'estimate-off': { label: 'Does not use an estimate to check: accepts an answer far from the estimate', warmup: 'sub-estimate' },
      'count-error': { label: 'Calculation or fact errors, no clear pattern yet' }
    },
    probes: {
      'one-step-only': { confirm: [1],
        screen: { kind: 'choose', fig: chips([['🧃', '3 × 8', 'juice boxes'], ['😋', 5, 'drunk']]), say: T('Quick question. ~ Lina buys 3 packs of 8 juice boxes. ~ She drinks 5. ~ Omar says 24 are left. ~ Is he finished?'), choices: ['No: 24 is only the first step', 'Yes: 24 is the answer'], ans: 0 } },
      'keyword': { confirm: [0], alt: { 2: 'all-numbers' },
        screen: { kind: 'choose', fig: chips([['⭐', 45, 'Reem'], ['➕', 18, 'more than Yousef']]), say: T('Quick question. ~ Reem has 45 stickers. ~ That is 18 more than Yousef. ~ How many does Yousef have?'), choices: ['"More" means add: 45 + 18', '45 − 18', 'Add every number I can see'], ans: 1 } },
      'all-numbers': { confirm: [1], alt: { 2: 'keyword' },
        screen: { kind: 'choose', fig: chips([['🪑', 4, 'tables'], ['🪑', 6, 'chairs at each'], ['🎂', 8, 'years old']]), say: T('Quick question. ~ The picnic has 4 tables ~ with 6 chairs at each. ~ The children are 8 years old. ~ Which numbers tell us how many chairs?'), choices: ['4 and 6', '4, 6 and 8', 'Add them all: 18'], ans: 0 } },
      'smaller-from-larger': { confirm: [0],
        screen: { kind: 'choose', say: T('Quick question. ~ In 373 − 186, ~ can we take 6 ones from 3 ones ~ without breaking a ten?'), choices: ['Yes: 6 take away 3 is 3', 'No: break a ten first'], ans: 1 } },
      'across-zero': { confirm: [0, 2],
        screen: { kind: 'choose', say: T('Quick question. ~ How many tens are there in 600?'), choices: ['0', '60', '6'], ans: 1 } },
      'estimate-off': (function () {
        var a = 298, b = 405, e = r100(a) + r100(b), claimed = a + b - 200;
        return { confirm: [0], screen: { kind: 'choose', fig: eqFig(a + ' + ' + b + ' ≈ ' + e), say: T('Quick question. ~ ' + a + ' + ' + b + ' is about ' + e + '. ~ Sofia\'s answer is ' + claimed + '. ~ Does it make sense?'), choices: ['Yes: it is close enough', 'No: it should be about ' + e], ans: 1 } };
      })()
    },
    howOptions: ['I did one step, then the next', 'I drew a bar in my head', 'I rounded first', 'I just knew it'],
    warmups: {
      'mdt-picture-steps': { title: 'Does "more" always mean add?', skill: 'md-twostep',
        demo: { skin: 'blocks', t: 4, o: 5, readout: 'live' },
        launch: 'Say: "Reem has 45 stickers. That is 18 more than Yousef. How many does Yousef have?" Take answers: 63 or 27?',
        steps: ['Draw two bars: Reem\'s is longer by 18.', 'Ask who has more. Yousef has fewer, so 45 − 18 = 27.', 'Write a second story where "more" does mean add, and compare the bars.'],
        talk: ['What did you picture before you chose add or subtract?', 'Make up a story with "more" that needs subtracting.'],
        listen: 'Listen for students describing who has more. Students who say "more means plus" are choosing from key words.' },
      'mdt-what-needed': { title: 'Which numbers do we need?', skill: 'md-twostep',
        demo: { skin: 'blocks', t: 3, o: 6, readout: 'live' },
        launch: 'Read: "26 students bring 4 bags of 9 oranges. They eat 21 oranges. How many oranges are left?" Ask: "Which number does not help?"',
        steps: ['Underline the question first: oranges left.', 'Circle the numbers about oranges: 4, 9 and 21. Cross out 26.', 'Solve in two steps: 4 × 9 = 36, then 36 − 21 = 15.'],
        talk: ['How did you decide which number to cross out?', 'Add a number to a story that nobody needs. Can your partner spot it?'],
        listen: 'Listen for students checking each number against the question. Students who use 26 are using every number they see.' }
    },
    fb: {
      right: [S('Yes! ~ That\'s it.'), S('You got it!'), S('Well done!')],
      tryAgain: S('Not quite. ~ Have another try.'),
      onePlace: S('Try one step at a time.'),
      reveal: S('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: S('Not this time. ~ Here is the answer. ~ Next, ~ let\'s look at it together.'),
      showMe: S('Here is one way. ~ Take a look.'),
      slip: S('That looks like a small slip. ~ Here is the answer. ~ Let\'s try another one.'),
      reversed: S('Check which digit goes in each place.'), packOnes: S('Check the ones.'), packTens: S('Check the tens.'),
      checkH: S('Check the hundreds.'), checkT: S('Check the tens.'), checkO: S('Check the ones.'), zeroTens: S('The tens digit is zero.'), zeroOnes: S('The ones digit is zero.'),
      dialHint: S('Not quite. ~ Do step 1, ~ then use that answer in step 2.'),
      solveHint: S('Not quite. ~ Picture the two steps, ~ then try again.'),
      'hint_one-step-only': S('Is that the end of the story? ~ There is one more step.'),
      'hint_keyword': S('Picture the story, ~ not one word.'),
      'hint_all-numbers': S('Do we need every number? ~ Check each one against the question.'),
      'hint_smaller-from-larger': S('Look at each place. ~ Do you need to break a ten or a hundred?'),
      'hint_across-zero': S('There are no tens to take from. ~ Break a hundred first.'),
      'hint_estimate-off': S('Round each number to the nearest hundred, ~ then compare.'),
      switchAsk: S('Yes! ~ Now show it a different way.'), switchAskTool: S('Yes! ~ Now show it with a picture.'), switchDifferent: S('Try a different way.'), switchLand: S('Use the picture to reach the answer, ~ then check.'), switchDone: S('Two different ways!'),
      howAsk: S('You did it without a picture! ~ How did you work it out?'),
      howThanks: S('Thank you for telling me how you did it.'),
      sameWay: S('You already found that way.'), anotherWay: S('Another way! ~ Keep going.'),
      noteTry: S('Try another word.'), notesDone: S('Your notes are complete! ~ You wrote them yourself.'),
      probeThanks: S('Thank you! ~ That helps me understand your thinking.'),
      finished: S('You did it! ~ Look at everything you can do.'),
      timeUp: S('Time is up for today! ~ Your work is saved. ~ Look at what you showed.'),
      retainIntro: S('Welcome back! ~ Let\'s see what you remember. ~ Just a few questions.')
    },
    parts: [
      { key: 'challenge', screens: [
        { kind: 'choose', predict: true, fig: chips([['🍕', '4 × 8', 'slices'], ['🧒', 26, 'children, one slice each']]),
          say: T('Our class picnic at Wadi Hanifa! ~ 4 pizzas, ~ 8 slices each. ~ 26 children eat one slice each. ~~ Will there be slices left over?', 'Our class picnic at ' + WADI + '! ~ 4 pizzas, ~ 8 slices each. ~ 26 children eat one slice each. ~~ Will there be slices left over?'),
          choices: ['Yes, a few', 'No, not enough', 'Exactly enough'], after: T('Let\'s work it out in two steps.') }
      ] },
      { key: 'explore', screens: [
        { kind: 'tool', tool: 'bar', cfg: { type: 'part-whole', numbers: [38, 45, 100], max: 100 }, claim: 'model',
          say: T('Ji-woo has 100 riyals for the picnic. ~ Juice costs 45. ~ Fruit costs 38. ~ Make a bar: ~ 100 on the whole, ~ 3 parts, ~ and ? for what is left.', 'Ji-woo has 100 riyals for the picnic. ~ Juice costs 45. ~ Fruit costs 38. ~ Make a bar: ~ 100 on the whole, ~ three parts, ~ and a question mark for what is left.'),
          goal: matches(PW([45, 38, '?'], 100)), example: exampleOf(PW([45, 38, '?'], 100)), goalSay: T('100 − 45 − 38 = 17 riyals left. ~ Two steps!') }
      ] },
      { key: 'discover', screens: [
        { kind: 'choose', predict: true, fig: chips([['🍕', '4 × 8', 'slices'], ['🧒', 26, 'eaten']]), say: T('Back to the pizza. ~ Omar says: ~ "4 × 8 = 32. ~ The answer is 32." ~~ Is he right?'), choices: ['Yes', 'No: there is another step', 'No: it should be 4 + 8'], after: T('Let\'s picture both steps.') },
        barTask(EQ(4, 8), T('Step 1. ~ Make 4 equal parts ~ of 8 slices. ~ Put ? on the whole.', 'Step one. ~ Make four equal parts ~ of eight slices. ~ Put the question mark on the whole.'), { numbers: [4, 8], locked: ['resize'], max: 40, extra: { ev: 'visual', claim: 'model', done: T('32 slices. ~ That is only step 1.') } }),
        { kind: 'choose', ev: 'visual', claim: 'letter', fig: eqFig('4 × 8 = 32 → 32 − 26 = s'), say: T('Step 2: 26 slices are eaten. ~ s is the slices left. ~ Which equation finds s?'), choices: ['32 + 26 = s', '32 − 26 = s', '4 + 8 − 26 = s'], ans: 1,
          hint: T('Start with the 32 slices.'), right: T('Yes! ~ 32 − 26 = 6 slices left over.'), note: 'In a two-step story, use the first answer in the [second step|title|first step again].' },
        { kind: 'choose', ev: 'visual', claim: 'extra', say: T('Always, sometimes, or never? ~ A story with three numbers needs all three numbers.'), choices: ['Always', 'Sometimes', 'Never'], ans: 1,
          hint: T('Think of a story about 4 tables, ~ 6 chairs, ~ and children who are 8.'), right: T('Sometimes! ~ Some numbers do not help with the question. ~ Check each number.'),
          note: 'A story can have a number we do not [need|see|say].' }
      ] },
      { key: 'notes', ev: 'visual', screens: [
        barTask(PW([125, 148], '?'), 'Picnic cups: ~ 125 of juice ~ and 148 of water. ~ Build the bar for all the cups. ~ That is step 1.', { numbers: [125, 148], extra: { claim: 'model', note: 'A bar model shows what we know and [the unknown|the answer key|nothing else].', done: T('273 cups. ~ Then step 2 can take away the cups drunk.') } }),
        { kind: 'choose', claim: 'letter', fig: chips([['🍎', 28, 'apples'], ['😋', 9, 'eaten'], ['🛒', 6, 'more bought']]), say: T('28 apples. ~ 9 are eaten. ~ 6 more are bought. ~ n is the apples now. ~ Which equation fits?'), choices: ['28 + 9 + 6 = n', '28 − 9 = n', '28 − 9 + 6 = n'], ans: 2,
          hint: T('Two things happen: ~ some are eaten, ~ then some are bought.'), right: T('Yes! ~ 28 − 9 + 6 = 25 apples.'), note: 'A letter or a □ stands for [the unknown number|the biggest number|zero].' },
        { kind: 'choose', claim: 'estimate', fig: eqFig('412 + 289 − 198', 'تقدير'), say: T('Round to the nearest hundred. ~ Which estimate fits 412 + 289 − 198?'), choices: (function () { return ['400 + 300 + 200 = ' + fmt(400 + 300 + 200), estWords(412, '+', 289, '-', 198), '412 + 289 = ' + (412 + 289)]; })(), ans: 1,
          hint: T('412 is about 400. ~ Round the others too.'), right: T('Yes! ~ About 500. ~ An answer near 500 is reasonable.'), note: 'Round to estimate, then check the answer is [close|exactly the same|bigger].' },
        { kind: 'mynotes', ev: null, say: T('Now write your notes. ~ Tap the missing word in each one.') }
      ] },
      { key: 'guided', groups: ['bar', 'plan', 'ways', 'mistake', 'check'], bank: [
        { group: 'ways', dim: 'flexible', claim: 'addsub', screens: [
          { kind: 'choose', ev: 'guided', fig: chips([['💵', 200, 'riyals'], ['⚽', 65, 'ball'], ['🪁', 48, 'kite']]), say: T('Arjun has 200 riyals. ~ He spends 65 and 48. ~ Reem adds 65 + 48 first. ~ Does her way work?'),
            choices: [{ t: 'No: go in story order', say: T('Spending 65 and 48 is the same as spending 113.') }, { t: 'Yes: 200 − ' + (65 + 48) + ' = ' + (200 - 65 - 48) }, { t: 'No: adding makes more', say: T('She adds what Arjun spends, ~ then takes it all away.') }], ans: 1, right: T('Yes! ~ Two ways, ~ the same answer: ~ 87 riyals.') },
          { kind: 'choose', ev: 'guided', fig: eqFig('200 − 65 − 48 = r'), say: T('Which equation shows Reem\'s way?'),
            choices: [{ t: '200 + 65 − 48 = r', say: T('Arjun spends both amounts.') }, { t: '(200 − 65) + 48 = r', say: T('The kite is spent too.') }, { t: '200 − (65 + 48) = r' }], ans: 2, right: T('Yes! ~ The brackets show what to do first.') }
        ] },
        { group: 'ways', dim: 'flexible', claim: 'mixed', screens: [
          { kind: 'choose', ev: 'guided', fig: barFig(EQ(6, 6)), say: T('4 packs of 6 juice boxes, ~ then 2 more packs of 6. ~ Lina does 4 × 6 + 2 × 6. ~ What is another way?'),
            choices: [{ t: '6 packs of 6: 6 × 6' }, { t: '4 + 2 + 6', say: T('That adds packs and boxes. ~ How many packs are there in all?') }, { t: '4 × 6 × 2', say: T('That doubles all 4 packs. ~ Only 2 more packs came.') }], ans: 0, right: T('Yes! ~ 4 packs and 2 packs make 6 packs.') },
          { kind: 'choose', ev: 'guided', fig: eqFig('4 × 6 + 2 × 6 = 6 × 6'), say: T('Both ways give the same total. ~ How many juice boxes?'),
            choices: [{ t: String(4 + 2 + 6), say: T('Count by 6s: ~ one 6 for each pack.') }, { t: String(4 * 6 * 2), say: T('That is 8 packs. ~ There are 6.') }, { t: String(4 * 6 + 2 * 6) }], ans: 2, right: T('Yes! ~ 24 + 12 = 36, ~ and 6 × 6 = 36.') }
        ] },
        { group: 'bar', dim: 'procedure', claim: 'model', screens: [
          barTask(PW([125, 148], '?'), 'Picnic cups: ~ 125 of juice ~ and 148 of water. ~ Build the bar for all the cups.', { numbers: [125, 148], extra: { ev: 'guided', done: T('273 cups in all. ~ That is step 1.') } }),
          guided(two('bar', 'addsub', 125, '+', 148, '-', 96, false, 'Step 2. ~ The children drink 96 cups. ~ How many cups are left?', barFig(PW([125, 148], '?'))), T('177 cups. ~ 273 − 96 = 177.'))
        ] },
        { group: 'bar', dim: 'procedure', claim: 'model', screens: [
          barTask(EQ(3, 8), T('3 packs of 8 juice boxes. ~ Build the bar: ~ 3 equal parts, ~ ? on the whole.', 'Three packs of eight juice boxes. ~ Build the bar: ~ three equal parts, ~ a question mark on the whole.'), { numbers: [3, 8], locked: ['resize'], max: 30, extra: { ev: 'guided', done: T('24 juice boxes. ~ That is step 1.') } }),
          guided(two('bar', 'mixed', 3, '×', 8, '-', 5, false, 'Step 2. ~ The class drinks 5. ~ How many juice boxes are left?', barFig(EQ(3, 8))), T('19 juice boxes. ~ 24 − 5 = 19.'))
        ] },
        { group: 'plan', dim: 'concept', claim: 'mixed', screens: [
          { kind: 'choose', ev: 'guided', fig: chips([['📦', 3, 'boxes'], ['🌴', 12, 'dates in a box'], ['😋', 20, 'eaten']]), say: T('Ji-woo brings 3 boxes of 12 dates. ~ Her friends eat 20. ~ What do we find first?'),
            choices: [{ t: '12 − 20', say: T('That uses only one box. ~ How many dates are there in all?') }, { t: '3 × 12: all the dates' }, { t: '3 + 12 + 20', say: T('Adding every number does not fit the story. ~ Start with the boxes.') }], ans: 1, right: T('Yes! ~ 36 dates first.') },
          guided(two('plan', 'mixed', 3, '×', 12, '-', 20, false, 'Now step 2. ~ How many dates are left?', eqFig('3 × 12 = 36 → 36 − 20 = d')), T('16 dates left.'))
        ] },
        { group: 'plan', dim: 'concept', claim: 'addsub', screens: [
          { kind: 'choose', ev: 'guided', fig: chips([['💵', 200, 'riyals'], ['⚽', 65, 'ball'], ['🪁', 48, 'kite']]), say: T('Arjun has 200 riyals. ~ He buys a ball for 65 ~ and a kite for 48. ~ Which plan works?'),
            choices: [{ t: '200 + 65 + 48', say: T('He spends money. ~ Will he have more than 200?') }, { t: '65 − 48, then add 200', say: T('That finds how much more the ball costs. ~ What does Arjun spend?') }, { t: '200 − 65, then take away 48' }], ans: 2, right: T('Yes! ~ Take away the ball, ~ then the kite.') },
          guided(two('plan', 'addsub', 65, '+', 48, '-', 200, true, 'How many riyals does Arjun have left?', eqFig('200 − 65 − 48 = r')), T('87 riyals. ~ 200 − 65 = 135, ~ then 135 − 48 = 87.'))
        ] },
        pick('mistake', 'addsub', 'There are 5 rows of 8 chairs. ~ 12 children sit down. ~ Daniel says 40 chairs are empty. ~~ What went wrong?', ['Nothing: 40', 'He stopped after step 1: 40 − 12 = 28', 'He should add: 52'], 1, {}, { ev: 'guided', data: { n: 5 * 8 - 12, wrongN: 5 * 8 }, fig: chips([['🪑', '5 × 8', 'chairs'], ['🧒', 12, 'sitting']]),
          hint: T('40 is all the chairs. ~ Are any taken?'), right: T('Right! ~ 40 chairs, ~ then 12 are taken: ~ 28 are empty.') }),
        pick('mistake', 'extra', '9 children come to the picnic. ~ There are 6 boxes of 5 cakes. ~ Sofia says: ~ "6 × 5 + 9 = 39 cakes." ~~ What went wrong?', ['Nothing: 39 cakes', 'She should take away 9: 21', 'She used a number she did not need: 30 cakes'], 2, {}, { ev: 'guided', data: { n: 6 * 5, wrongN: 6 * 5 + 9 }, fig: chips([['🧒', 9, 'children'], ['🧁', '6 × 5', 'cakes']]),
          hint: T('The question asks about cakes. ~ Do the 9 children change the cakes?'), right: T('Right! ~ The 9 children do not change the cakes: ~ 30 cakes.') }),
        { group: 'check', dim: 'concept', claim: 'estimate', screens: [
          Object.assign(reasonable('check', 389, '+', 214, '-', 196, 807, 'Faisal', 1), { ev: 'guided', hint: T('Round each number to the nearest hundred.'), right: T('Yes! ~ About 400, ~ so 807 is far off.') }),
          guided(two('check', 'addsub', 389, '+', 214, '-', 196, false, 'Work it out. ~ What is 389 + 214 − 196?', eqFig('389 + 214 − 196 = n')), T('407. ~ Close to 400, ~ so it is reasonable.'))
        ] },
        { group: 'check', dim: 'concept', claim: 'estimate', screens: [
          Object.assign(estPick('check', 298, '+', 405, '-', 196, 0), { ev: 'guided', hint: T('298 is about 300. ~ Round the others too.'), right: T('Yes! ~ 300 + 400 − 200 is about 500.') }),
          guided(two('check', 'addsub', 298, '+', 405, '-', 196, false, 'Now work it out. ~ What is 298 + 405 − 196?', eqFig('298 + 405 − 196 = □')), T('507. ~ Close to 500. ~ Reasonable!'))
        ] }
      ] },
      { key: 'own', ev: 'independent', adaptive: true, groups: ['addsub', 'mixed', 'letter', 'estimate', 'extra', 'twoways'], bank: [
        two('addsub', 'addsub', 245, '+', 128, '-', 186, false, 'For the picnic, ~ the class makes 245 sandwiches. ~ Parents bring 128 more. ~ 186 are eaten. ~~ How many are left?', chips([['🥪', 245, 'made'], ['🥪', 128, 'more'], ['😋', 186, 'eaten']])),
        two('addsub', 'addsub', 312, '-', 145, '+', 88, false, 'A Metro train has 312 people. ~ 145 get off at a station. ~ 88 get on. ~~ How many are on the train now?', chips([['🚇', 312, 'people'], ['🚶', 145, 'get off'], ['🧍', 88, 'get on']])),
        two('addsub', 'addsub', 600, '-', 275, '-', 148, false, 'The school library has 600 books. ~ 275 are borrowed on Sunday ~ and 148 on Monday. ~~ How many are left?', chips([['📚', 600, 'books'], ['🎒', 275, 'Sunday'], ['🎒', 148, 'Monday']])),
        support(two('addsub', 'addsub', 150, '+', 230, '-', 120, false, 'Let\'s use the bar. ~ 150 red balloons ~ and 230 blue. ~ 120 pop. ~ How many are left?'), barFig(PW([150, 230], '?'))),
        microTwo(), microBreak(),
        two('mixed', 'mixed', 4, '×', 6, '-', 5, false, 'The class buys 4 packs of 6 juice boxes. ~ They drink 5. ~~ How many are left?', chips([['📦', 4, 'packs'], ['🧃', 6, 'in a pack'], ['😋', 5, 'drunk']])),
        two('mixed', 'mixed', 3, '×', 8, '-', 50, true, 'Noura has 50 riyals. ~ She buys 3 sandwiches ~ at 8 riyals each. ~~ How many riyals are left?', chips([['💵', 50, 'riyals'], ['🥪', 3, 'sandwiches'], ['💵', 8, 'riyals each']])),
        two('mixed', 'mixed', 4, '×', 9, '÷', 6, false, '4 bags of 9 dates ~ are shared equally by 6 tables. ~~ How many dates for each table?', chips([['🛍️', 4, 'bags'], ['🌴', 9, 'in a bag'], ['🪑', 6, 'tables']])),
        two('mixed', 'mixed', 5, '×', 8, '+', 15, false, 'For International Day, ~ 5 rows of 8 chairs are set out. ~ 15 more chairs are added. ~~ How many chairs now?', chips([['🪑', 5, 'rows'], ['🪑', 8, 'in a row'], ['➕', 15, 'more']])),
        support(two('mixed', 'mixed', 3, '×', 6, '-', 4, false, 'Let\'s use the bar. ~ 3 bags of 6 oranges. ~ 4 are eaten. ~ How many are left?'), barFig(EQ(3, 6))),
        microMixed(),
        (function () { var o = at(1, ['4 × 6 − 5 = j', '4 + 6 − 5 = j', '4 × 6 = j'], { 1: 'keyword', 2: 'one-step-only' }); return pick('letter', 'letter', '4 packs of 6 juice boxes. ~ 5 are drunk. ~ j is the boxes left. ~~ Which equation fits?', o.choices, o.ans, o.map, { fig: chips([['📦', 4, 'packs'], ['🧃', 6, 'in a pack'], ['😋', 5, 'drunk']]) }); })(),
        (function () { var o = at(2, ['Omar has 30 riyals and buys 3 juices at 8 riyals each. How much is left?', 'Omar has 30 riyals, then gets 3 more and 8 more. How many now?', 'Omar buys 3 juices at 8 riyals each. How much does he spend?'], { 1: 'keyword', 2: 'one-step-only' }); return pick('letter', 'letter', 'Which question does 30 − (3 × 8) = □ answer?', o.choices, o.ans, o.map, { fig: eqFig('30 − (3 × 8) = □') }); })(),
        two('letter', 'letter', 24, '+', 18, '-', 30, false, 'Faisal has 24 red cups and 18 blue cups. ~ He uses n cups. ~ 30 are left. ~ 24 + 18 − n = 30. ~~ What is n?', eqFig('24 + 18 − n = 30')),
        support(two('letter', 'letter', 45, '+', 38, '-', 100, true, 'Let\'s use the bar. ~ 45 + 38 + n = 100. ~ What is n?'), barFig(PW([45, 38, '?'], 100))),
        microLetter(),
        reasonable('estimate', 412, '+', 289, '-', 198, 503, 'Mateo', 0),
        reasonable('estimate', 615, '-', 287, '+', 104, 228, 'Amara', 2),
        estPick('estimate', 389, '+', 412, '-', 196, 1),
        support(estPick('estimate', 498, '+', 307, '-', 203, 2), eqFig('498 → 500 · 307 → 300 · 203 → 200')),
        microEstimate(),
        two('extra', 'extra', 4, '×', 9, '-', 21, false, 'Yousef\'s class has 26 students. ~ They bring 4 bags of 9 oranges. ~ They eat 21. ~~ How many oranges are left?', chips([['👧', 26, 'students'], ['🛍️', '4 × 9', 'oranges'], ['😋', 21, 'eaten']]), { unneeded: 26 }),
        two('extra', 'extra', 4, '×', 15, '-', 100, true, 'Park tickets cost 15 riyals. ~ A family of 4 goes at 5 o\'clock. ~ They pay with 100 riyals. ~~ How many riyals is the change?', chips([['🎟️', 15, 'riyals each'], ['👪', 4, 'people'], ['🕔', 5, 'o\'clock'], ['💵', 100, 'paid']]), { unneeded: 5 }),
        two('extra', 'extra', 18, '+', 14, '-', 45, true, 'The school bus has 45 seats. ~ 18 children get on at the first stop ~ and 14 at the next. ~ The ride takes 25 minutes. ~~ How many seats are empty?', chips([['💺', 45, 'seats'], ['🧒', 18, 'first stop'], ['🧒', 14, 'next stop'], ['⏱️', 25, 'minutes']]), { unneeded: 25 }),
        support(two('extra', 'extra', 2, '×', 7, '+', 6, false, 'Let\'s cross out what we do not need. ~ 2 boxes of 7 pencils ~ and 6 loose pencils. ~ Reem is 9. ~ How many pencils?', null, { unneeded: 9 }), chips([['📦', '2 × 7', 'pencils'], ['✏️', 6, 'loose'], ['🎂', '9 ✗', 'not needed']])),
        microExtra(),
        flexEq(236, '+', 147, '-', 95, 'At a kashta, ~ the families bring 236 dates ~ and buy 147 more. ~ They eat 95. ~~ How many dates are left?', chips([['🌴', 236, 'brought'], ['🌴', 147, 'bought'], ['😋', 95, 'eaten']]),
          ['236 + 147 − 95 = d', '236 + 147 + 95 = d', '236 + 147 = d'], 0),
        flexEq(6, '×', 7, '+', 12, 'The library has 6 shelves of 7 comics. ~ 12 more comics arrive. ~~ How many comics now?', chips([['📚', 6, 'shelves'], ['📖', 7, 'on a shelf'], ['➕', 12, 'more']]),
          ['6 × 7 + 12 = c', '6 + 7 + 12 = c', '6 × 7 = c'], 1),
        flexEq(500, '-', 168, '-', 145, 'A Metro train has 500 seats. ~ 168 people sit down at the first stop ~ and 145 at the next. ~~ How many seats are still empty?', chips([['🚇', 500, 'seats'], ['🧍', 168, 'first stop'], ['🧍', 145, 'next stop']]),
          ['500 − 168 − 145 = e', '500 + 168 + 145 = e', '500 − 168 = e'], 2),
        flexEst(318, '+', 297, '-', 204, T('At Wadi Hanifa, ~ 318 people walk in the morning ~ and 297 in the afternoon. ~ 204 of them ride bikes. ~~ How many walk without a bike?', 'At ' + WADI + ', ~ 318 people walk in the morning ~ and 297 in the afternoon. ~ 204 of them ride bikes. ~~ How many walk without a bike?'), chips([['🚶', 318, 'morning'], ['🚶', 297, 'afternoon'], ['🚲', 204, 'ride bikes']]), 1),
        flexSupport(), microTwoWays()
      ] },
      { key: 'transfer', ev: 'transfer', groups: ['question', 'enough'], bank: (function () {
        function question(cap, eq, choices, k, map) { var o = at(k, choices, map); return { group: 'question', claim: 'apply', dim: 'concept', kind: 'choose', say: T(cap), fig: eqFig(eq), choices: o.choices, ans: o.ans, detect: byChoice(o.map) }; }
        // is there enough? groups × per against need, every choice computed from the numbers
        function enough(cap, groups, per, need, icon, unit, k, labels) {
          var have = groups * per, ok = have >= need, diff = Math.abs(have - need);
          var right = ok ? 'Yes: ' + have + ' ' + unit + ', ' + diff + ' spare' : 'No: ' + have + ' ' + unit + ', ' + diff + ' short';
          var plus = (groups + per >= need ? 'Yes' : 'No') + ': only ' + (groups + per) + ' ' + unit;
          var round = ok ? 'No: ' + need + ' is more than ' + per : 'Yes: ' + have + ' is about ' + need;
          var o = at(k, [right, plus, round], { 1: 'keyword', 2: ok ? 'slip' : 'estimate-off' });
          return { group: 'enough', claim: 'apply', dim: 'concept', kind: 'choose', say: T(cap), fig: chips([[icon, groups, labels[0]], [icon, per, labels[1]], ['🎯', need, 'needed']]), choices: o.choices, ans: o.ans, data: { n: have }, detect: byChoice(o.map) };
        }
        return [
          question('A school trip in Seoul. ~~ Which question does (6 × 4) + 12 = t answer?', '(6 × 4) + 12 = t', ['6 vans with 4 children in each, and 12 teachers: how many people?', '6 vans, 4 children and 12 teachers: how many vans?', '6 vans with 4 children in each: how many children?'], 0, { 1: 'keyword', 2: 'one-step-only' }),
          question('A bakery in Lisbon. ~~ Which question does 50 − (4 × 9) = m answer?', '50 − (4 × 9) = m', ['Mateo has 50 euros and buys 4 cakes at 9 euros each. How much is left?', 'Mateo has 50 euros, 4 cakes and 9 rolls. How many things?', 'Mateo buys 4 cakes at 9 euros each. What does he spend?'], 1, { 1: 'keyword', 2: 'one-step-only' }),
          enough('A school in Nairobi needs 150 bottles of water ~ for sports day. ~ It has 6 crates of 24. ~~ Is that enough?', 6, 24, 150, '💧', 'bottles', 2, ['crates', 'bottles in a crate']),
          enough('A family in Cairo has 100 pounds. ~ A museum ticket costs 18 pounds. ~ 5 people go. ~~ Is there enough money?', 5, 18, 100, '🎟️', 'pounds', 0, ['people', 'pounds a ticket'])
        ];
      })() }
    ]
  });
})();
