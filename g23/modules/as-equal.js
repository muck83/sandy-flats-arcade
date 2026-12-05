/* Module: The equal sign means balance (as-equal, Grade 3, 2.OA.1 with 1.OA.7), built for AISR Grade 3 Unit 2
   ("mathematical stories with unknowns").
   The = sign as "is the same amount as": true or false equations with the operation on either side, balancing
   equations with sums on both sides (8 + 5 = □ + 6), =, < and > between sums and differences, unknowns in any position
   within 1,000 (□ + 245 = 600), and stories with an unknown where the student chooses + or − by picturing the story.
   Tool: the equation balance (C5, g23/eqbalance.js). Supported work tips the beam and shows the totals; independent work
   keeps the beam level and the totals behind a button (each look is logged as a peek), so evidence is symbols-only.
   The detective separates: reading = as "the answer comes next" (8 + 5 = □ + 6 → 13, or 19 by adding everything),
   thinking the operation must be on the left (13 = 8 + 5 marked false), combining the two given numbers when the start is
   unknown (□ + 245 = 600 → 845), choosing the operation from a key word ("more" means add), and regrouping slips inside
   the calculation (smaller-from-larger, the tag of sub-1000).
   Contexts: a date market balance scale, the Boulevard, the Riyadh Metro, the school library; transfer in Nairobi, Mexico
   City, Paris and Tokyo. Every answer is solved from the equation's own numbers, and g23/tools/validate.js rebuilds each
   balance state from its example with G23Tools.eqbalance.state, so a hand-typed key cannot slip through. */
(function () {
  var S = G23.S;
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function words(n) {
    if (n >= 1000) { var th = Math.floor(n / 1000), rest = n % 1000; return NUM[th] + ' thousand' + (rest ? ' ' + words(rest) : ''); }
    var h = Math.floor(n / 100), r = n % 100, out = []; if (h) out.push(NUM[h] + ' hundred'); if (r) out.push(r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : '')); return out.join(' ') || 'zero';
  }
  // the spoken form: numbers in words, signs read aloud, the box read as "a box", a lone ? between terms as "what sign"
  function speak(s) {
    return s.replace(/□/g, 'a box').replace(/ \? /g, ' what sign ').replace(/ = /g, ' is the same as ').replace(/ < /g, ' is less than ').replace(/ > /g, ' is greater than ')
      .replace(/ \+ /g, ' plus ').replace(/ − /g, ' minus ').replace(/\bkg\b/g, 'kilograms').replace(/\d+/g, function (n) { return words(+n); })
      .replace(/(^|[.!?]\s+(?:~+\s+)?)([a-z])/g, function (m, p, c) { return p + c.toUpperCase(); });
  }
  function T(cap, sp) { var s = speak(sp || cap); return s === cap ? S(cap) : S(cap, s); }

  /* ---------- equations as data: a side is [n, op, n, ...]; null is the box ---------- */
  function val(side, x) { var t = 0; for (var i = 0; i < side.length; i += 2) { var v = side[i] === null ? x : side[i]; t = !i ? v : side[i - 1] === '+' ? t + v : t - v; } return t; }
  function solve(L, R) { var f = function (x) { return val(L, x) - val(R, x); }, a = f(0), k = f(1) - a; return -a / k; }
  function fmt(side, hideOp) { return side.map(function (x, i) { return i % 2 ? (hideOp ? '?' : x === '-' ? '−' : '+') : x === null ? '□' : String(x); }).join(' '); }
  function eq(L, R, mid) { return fmt(L) + ' ' + (mid || '=') + ' ' + fmt(R); }
  function givens(L, R) { return L.concat(R).filter(function (x, i, a) { return typeof x === 'number'; }); }
  function rel(L, R) { var a = val(L, 0), b = val(R, 0); return a === b ? '=' : a < b ? '<' : '>'; }

  /* ---------- arithmetic checks for the detective ---------- */
  function digits(n) { return [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10]; }
  function smallerFromLarger(a, b) { var x = digits(a), y = digits(b); return Math.abs(x[0] - y[0]) * 100 + Math.abs(x[1] - y[1]) * 10 + Math.abs(x[2] - y[2]); }
  function needsBreak(a, b) { return a % 10 < b % 10 || Math.floor(a / 10) % 10 < Math.floor(b / 10) % 10; }
  // what a wrong number in the box might mean, for an equation whose box is found from its two given numbers
  function calcTags(L, R, v) {
    var g = givens(L, R), ans = solve(L, R), big = Math.max(g[0], g[1]), small = Math.min(g[0], g[1]);
    var sub = big - small === ans, brk = sub && needsBreak(big, small);
    if (brk && v === smallerFromLarger(big, small)) return ['smaller-from-larger'];
    var d = Math.abs(v - ans);
    if (d === 1 || d === 10 || d === 100) return brk && d >= 10 ? ['smaller-from-larger'] : ['slip'];
    return ['count-error'];
  }
  function boxOf(st) { return st && st.answers && st.answers.length ? st.answers[0] : st && typeof st.answer === 'number' ? st.answer : null; }

  /* ---------- pictures: a still balance (level, empty boxes, no totals unless shown on purpose) ---------- */
  function still(L, R, opts) { return { tool: 'eqbalance', cfg: Object.assign({ left: typeof L === 'string' ? L : fmt(L), right: typeof R === 'string' ? R : fmt(R) }, opts || {}) }; }
  function chips(list) { return { html: '<div class="pv-shop">' + list.map(function (x) { return '<div><span class="pv-ico">' + x[0] + '</span><b>' + x[1] + '</b>' + (x[2] ? '<small>' + x[2] + '</small>' : '') + '</div>'; }).join('') + '</div>' }; }

  /* ---------- item helpers (answers are always solved, never typed) ---------- */
  var LV = { indep: { tilt: false, readout: 'toggle' }, help: { readout: 'toggle' }, show: { readout: 'live' } };
  var BAL = {
    next: S('Is the box the answer to the left side? ~ Make both sides the same amount.'),
    beam: S('Watch the beam. ~ Make both sides the same amount.'),
    whole: S('Which number is the whole? ~ The box is a part.'),
    sign: S('Choose + or −, ~ then fill the box.', 'Choose plus or minus, ~ then fill the box.'),
    rel: S('Work out each side first. ~ Which side is more?'),
    story: S('It balances, ~ but does that sign tell the story?')
  };
  // cards: the answer, "the answer comes next" (the left total), "add everything", and two near misses
  function cardsFor(L, R) { var a = solve(L, R), lv = val(L, 0), all = givens(L, R).reduce(function (s, x) { return s + x; }, 0); return [a, lv, all, a + 1, a > 2 ? a - 2 : a + 2].filter(function (x, i, l) { return x >= 0 && l.indexOf(x) === i; }).sort(function (x, y) { return x - y; }); }
  // a balance task with cards: the left side's total, or everything added, in the box is "the answer comes next"
  function balance(group, L, R, cap, lv, extra) {
    var ans = solve(L, R), next = val(L, 0), all = givens(L, R).reduce(function (s, x) { return s + x; }, 0);
    return Object.assign({ group: group, dim: 'concept', claim: 'same', kind: 'tool', tool: 'eqbalance', cfg: Object.assign({ left: fmt(L), right: fmt(R), cards: cardsFor(L, R) }, lv), data: { ans: ans },
      say: T(cap || eq(L, R) + ' ~ What goes in the box?'), check: function (st) { return st.balanced; }, example: { answers: [ans] },
      diag: function (st) { var v = boxOf(st); return v === next || v === all ? BAL.next : BAL.beam; },
      detect: function (st) { var v = boxOf(st); if (v == null) return ['slip']; return v === next || v === all ? ['answer-next'] : calcTags(L, R, v); } }, extra || {});
  }
  // an unknown within 1,000 on the digit pad; with the start unknown, combining the two given numbers with the sign shown
  function unknown(group, L, R, cap, lv, extra) {
    var ans = solve(L, R), start = L[0] === null && R.length === 1, combine = start ? (L[1] === '+' ? L[2] + R[0] : R[0] - L[2]) : null;
    return Object.assign({ group: group, dim: 'procedure', claim: 'unknown', kind: 'tool', tool: 'eqbalance', cfg: Object.assign({ left: fmt(L), right: fmt(R) }, lv), data: { ans: ans },
      say: T(cap || eq(L, R) + ' ~ What number goes in the box?'), check: function (st) { return st.balanced; }, example: { answers: [ans] },
      diag: function (st) { var v = boxOf(st); return start && v === combine ? BAL.whole : BAL.beam; },
      detect: function (st) { var v = boxOf(st); if (v == null) return ['slip']; if (start && v === combine) return ['start-unknown']; return calcTags(L, R, v); } }, extra || {});
  }
  // a story: the student chooses + or − and fills the box (L and R hold the true equation; the sign is hidden).
  // fig is kept for a future engine that draws a picture beside a tool; the tool kind shows only the balance today
  // kw: the number a key-word reader would make ("more" means add, "left" means take away)
  function story(group, L, R, kwOp, cap, fig, lv, extra) {
    var ans = solve(L, R), g = givens(L, R), kw = kwOp === '+' ? g[0] + g[1] : Math.abs(g[0] - g[1]), op = L[1];
    return Object.assign({ group: group, dim: 'concept', claim: 'story', kind: 'tool', tool: 'eqbalance', cfg: Object.assign({ left: fmt(L, true), right: fmt(R) }, lv), data: { ans: ans, op: op },
      // the sign must fit the story too: "sold 175, 248 left" also balances as 73 + 175 = 248, which is not this story
      say: T(cap), check: function (st) { return st.balanced && st.ops[0] === op; }, example: { ops: [op], answers: [ans] },
      diag: function (st) { return st && st.ops && st.ops[0] == null ? BAL.sign : st && st.balanced ? BAL.story : boxOf(st) === kw ? BAL.whole : BAL.beam; },
      detect: function (st) { var v = boxOf(st); if (v == null) return ['slip']; if (v === kw) return ['keyword']; return calcTags(L, R, v); } }, extra || {});
  }
  // which sign makes it true: =, < or >; trap names the sign a misconception would choose
  function sign(group, L, R, trap, cap, lv, extra) {
    var r = rel(L, R);
    return Object.assign({ group: group, dim: 'concept', claim: 'compare', kind: 'tool', tool: 'eqbalance', cfg: Object.assign({ left: fmt(L), right: fmt(R), sign: true }, lv), data: { rel: r, lv: val(L, 0), rv: val(R, 0) },
      say: cap ? T(cap) : T(eq(L, R, '?') + ' ~ Choose =, < or >.', eq(L, R, '?') + ' ~ Choose equals, less than, or greater than.'), check: function (st) { return st.signTrue; }, example: { sign: r },
      diag: function () { return BAL.rel; },
      detect: function (st) { if (!st || !st.sign) return ['slip']; return trap && trap[0].indexOf(st.sign) >= 0 ? [trap[1]] : ['slip']; } }, extra || {});
  }
  // true or false, with a still balance (level: the picture never decides it)
  function tf(group, L, R, extra) {
    var t = val(L, 0) === val(R, 0), ans = t ? 0 : 1;
    // a true equation marked false: the sum is on the right, or both sides have an operation (no single "answer")
    // a false one marked true: the number just after = is the left side's total, so = was read as "the answer comes next"
    var tag = t ? 'op-left' : R[0] === val(L, 0) ? 'answer-next' : 'slip';
    return Object.assign({ group: group, dim: 'concept', claim: 'truefalse', kind: 'choose', fig: still(L, R), say: T(eq(L, R) + ' ~ True or false?'), choices: ['True', 'False'], ans: ans, data: { lv: val(L, 0), rv: val(R, 0) },
      detect: function (i) { return i === ans ? [] : [tag]; } }, extra || {});
  }
  function byChoice(map) { return function (i) { return map[i] ? [map[i]] : ['slip']; }; }

  /* ---------- micro-lessons, one per misconception ---------- */
  function microOpLeft() {
    var L = [20], R = [12, '+', 8];
    return { group: 'truefalse', dim: 'concept', support: true, micro: true, microFor: ['op-left'], screens: [
      { kind: 'talk', fig: still([13], [8, '+', 5], { tilt: true, readout: 'live' }), say: T('13 on one side. ~ 8 + 5 on the other. ~ Both are 13, ~ so it balances: ~ 13 = 8 + 5.') },
      { kind: 'choose', fig: still(L, R, { tilt: true, readout: 'live' }), say: T(eq(L, R) + ' ~ True or false?'), choices: ['True', 'False'], ans: val(L, 0) === val(R, 0) ? 0 : 1,
        hint: T('Look at the beam. ~ Is it level?'), right: T('True! ~ The sum can go on either side of =.', 'True! ~ The sum can go on either side of the equals sign.') }
    ] };
  }
  function microNext() {
    var L = [8, '+', 5], R = [null, '+', 6], wrong = [val(L, 0), '+', 6];
    return { group: 'balance', dim: 'concept', support: true, micro: true, microFor: ['answer-next'], screens: [
      { kind: 'talk', fig: still(L, wrong, { tilt: true, readout: 'live' }), say: T('Put ' + val(L, 0) + ' in the box, ~ and the right side is ' + val(wrong, 0) + '. ~ It tips! ~ = means "the same as", ~ not "the answer comes next".', 'Put ' + val(L, 0) + ' in the box, ~ and the right side is ' + val(wrong, 0) + '. ~ It tips! ~ Equals means "the same as", ~ not "the answer comes next".') },
      balance('balance', L, R, 'Now find the number that makes it balance.', LV.show, { done: T(solve(L, R) + '! ~ 8 + 5 is 13, ~ and ' + solve(L, R) + ' + 6 is 13 too.') })
    ] };
  }
  function microStart() {
    var L = [null, '+', 120], R = [300];
    return { group: 'unknown', dim: 'concept', support: true, micro: true, microFor: ['start-unknown', 'count-error'], screens: [
      { kind: 'talk', fig: still([null, '+', 245], [600]), say: T('□ + 245 = 600. ~ 600 is the whole. ~ The box and 245 are its parts. ~ So the box is less than 600.') },
      unknown('unknown', L, R, eq(L, R) + ' ~ The whole is 300. ~ Find the box.', LV.show, { done: T(solve(L, R) + ' + 120 = 300. ~ The box was a part, ~ so we took away.') })
    ] };
  }
  function microBreak() {
    return { group: 'unknown', dim: 'concept', support: true, micro: true, microFor: ['smaller-from-larger'], screens: [
      { kind: 'talk', fig: { bt: { skin: 'blocks', h: 3, t: 5, o: 2, chart: true, readout: 'live' } }, say: T('352 − 127. ~ Can we take 7 ones from 2 ones? ~ Not yet. ~ Break a ten first.') },
      { kind: 'dial', fig: { bt: { skin: 'blocks', h: 3, t: 4, o: 12, chart: true, readout: 'digits' } }, ans: 352 - 127, data: { calc: [352, '-', 127] }, dial: { places: ['h', 't', 'o'] },
        say: T('Now there are 12 ones. ~ What is 352 − 127?'), done: T((352 - 127) + '. ~ Not ' + smallerFromLarger(352, 127) + ': ~ we broke a ten, ~ so we never took 2 from 7.') }
    ] };
  }
  function microKeyword() {
    var L = [180, '+', null], R = [300];
    return { group: 'story', dim: 'concept', support: true, micro: true, microFor: ['keyword'], screens: [
      { kind: 'talk', fig: still([245, '+', null], [412]), say: T('"More" does not always mean add. ~ Faisal had 245, ~ got some more, ~ and now has 412. ~ 412 is the whole: ~ 245 + □ = 412.') },
      story('story', L, R, '+', 'Lina had 180 beads. ~ She got some more. ~ Now she has 300. ~ Choose the sign, ~ then fill the box.', null, LV.show, { done: T('180 + ' + solve(L, R) + ' = 300. ~ Picture the story, ~ not one word.') })
    ] };
  }
  function microSign() {
    var L = [9, '+', 3], R = [7, '+', 6], r = rel(L, R);
    return { group: 'sign', dim: 'concept', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: still([8, '+', 4], [5, '+', 6], { tilt: true, readout: 'live' }), say: T('The beam tips down on the side with more. ~ 12 is more than 11, ~ so 8 + 4 > 5 + 6.') },
      { kind: 'choose', fig: { html: '<p class="pv-words">' + eq(L, R, '?') + '<br><small>&lt; less than · <span lang="ar" dir="rtl">أصغر من</span> &nbsp; &gt; greater than · <span lang="ar" dir="rtl">أكبر من</span></small></p>' },
        say: T('Work out each side. ~ Which sign goes in the middle?'), choices: ['<', '=', '>'], ans: ['<', '=', '>'].indexOf(r),
        hint: T(fmt(L) + ' is ' + val(L, 0) + '. ~ ' + fmt(R) + ' is ' + val(R, 0) + '.'), right: T('Yes! ~ ' + val(L, 0) + ' is less than ' + val(R, 0) + '.') }
    ] };
  }

  /* ---------- more than one way (the Flexible dimension): solve the equation, then show it on the balance ---------- */
  // two screens, both scored: find the box from the symbols, then make the same equation balance
  function boxCalc(L, R) { // the box worked out from the numbers, as a calc the validator re-derives
    var c = L.slice(); R.forEach(function (x, i) { if (i === 0 || x === null) return; if (i % 2 === 1) c.push(R[i + 1] === null ? x : x === '+' ? '-' : '+'); else c.push(x); });
    return c.filter(function (x) { return x !== null; });
  }
  function boxDial(L, R) {
    var ans = solve(L, R), next = val(L, 0), all = givens(L, R).reduce(function (a, b) { return a + b; }, 0), start = L[0] === null;
    var c = start ? [R[0], L[1] === '+' ? '-' : '+', L[2]] : boxCalc(L, R), combine = start ? (L[1] === '+' ? L[2] + R[0] : R[0] - L[2]) : null;
    return { kind: 'dial', ans: ans, data: { calc: c }, dial: { places: ans >= 100 ? ['h', 't', 'o'] : ['t', 'o'] }, fig: { html: '<p class="pv-words">' + eq(L, R) + '</p>' }, say: T(eq(L, R) + ' ~ What number goes in the box?'),
      detect: function (v) { if (v === ans) return []; if (start && v === combine) return ['start-unknown']; if (!start && (v === next || v === all)) return ['answer-next']; return calcTags(L, R, v); } };
  }
  function bareIt(it) { var o = {}; for (var k in it) if (['group', 'dim', 'claim', 'support'].indexOf(k) < 0) o[k] = it[k]; return o; }
  function flexBalance(L, R) {
    var b = bareIt(balance('x', L, R, 'Now show it a second way. ~ Make the balance level: ~ ' + eq(L, R), LV.indep));
    return { group: 'twoways', dim: 'flexible', claim: 'twoways', screens: [boxDial(L, R), b] };
  }
  function flexUnknown(L, R) {
    var u = bareIt(unknown('x', L, R, 'Now show it a second way. ~ Fill the box on the balance: ~ ' + eq(L, R), LV.indep));
    return { group: 'twoways', dim: 'flexible', claim: 'twoways', screens: [boxDial(L, R), u] };
  }
  function flexSupport(L, R) {
    var it = balance('twoways', L, R, 'Let\'s use the balance. ~ ' + eq(L, R) + ' ~ Watch the beam.', LV.help, { support: true }); it.dim = 'flexible'; it.claim = 'twoways'; return it;
  }
  function microTwoWays() {
    return { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: still([6, '+', 7], [10, '+', 3], { tilt: true, readout: 'live' }), say: T('Two ways to check 6 + 7 = 10 + 3. ~ With numbers: ~ both sides are 13. ~ On the balance: ~ the beam stays level.') },
      { kind: 'choose', fig: { html: '<p class="pv-words">5 + 9 = □ + 4</p>' }, say: T('5 + 9 = □ + 4 ~ Which number makes both sides 14?'), choices: ['10', '14', '18'], ans: 0,
        detect: function (i) { return i === 0 ? [] : ['answer-next']; }, hint: T('5 + 9 is 14. ~ What and 4 make 14?'), right: T('Yes! ~ 10 + 4 = 14. ~ The beam would be level.') }
    ] };
  }

  G23.module({
    id: 'as-equal', title: 'The equal sign means balance', grade: '3', strand: 'Addition and subtraction', icon: '⚖️', retainGroups: ['truefalse', 'balance', 'unknown'],
    claims: {
      'same': 'Reads = as "is the same amount as" and balances equations with sums on both sides (8 + 5 = □ + 6)',
      'truefalse': 'Decides whether an equation is true or false, with the operation on either side',
      'unknown': 'Finds an unknown in any position within 1,000 (□ + 245 = 600)',
      'story': 'Writes a story as an equation with an unknown, choosing + or − by picturing the story',
      'compare': 'Compares sums and differences with =, < and >',
      'apply': 'Uses balance thinking in new situations',
      'twoways': 'Shows the same equation two ways: solving it with numbers and making the balance level'
    },
    misconceptions: {
      'answer-next': { label: 'Reads = as "the answer comes next" (8 + 5 = □ + 6 answered 13, or 19 by adding everything)', foundational: true, warmup: 'eq-same' },
      'op-left': { label: 'Thinks an equation must have the operation on the left (marks 13 = 8 + 5 false)', foundational: true, warmup: 'eq-either-side' },
      'start-unknown': { label: 'With the start unknown, combines the two given numbers (□ + 245 = 600 answered 845)', warmup: 'eq-start' },
      'keyword': { label: 'Chooses + or − from a key word ("more" means add) instead of picturing the story', warmup: 'eq-picture' },
      'smaller-from-larger': { label: 'Takes the smaller digit from the larger in each place while finding the unknown (600 − 245 = 445)', warmup: 'sub-break' },
      'count-error': { label: 'Calculation errors, no clear pattern yet' }
    },
    probes: {
      'answer-next': { confirm: [0], alt: { 2: 'op-left' },
        screen: { kind: 'choose', say: T('Quick question. ~ Is 8 + 5 = 13 + 6 true?', 'Quick question. ~ Is 8 + 5 the same as 13 + 6?'), choices: ['True: 8 + 5 is 13', 'False: 13 + 6 is 19, not 13', 'False: the answer must be one number'], ans: 1 } },
      'op-left': { confirm: [0],
        screen: { kind: 'choose', say: T('Quick question. ~ Reem writes 12 = 7 + 5. ~ Is that allowed?'), choices: ['No: the answer has to come last', 'Yes: both sides are 12', 'No: 7 + 5 is 13'], ans: 1 } },
      'start-unknown': { confirm: [0], alt: { 2: 'keyword' },
        screen: { kind: 'choose', fig: still([null, '+', 245], [600]), say: T('Quick question. ~ □ + 245 = 600. ~ Is the box more or less than 600?'), choices: ['More than 600', 'Less than 600', '"Plus" means add: 245 + 600'], ans: 1 } },
      'keyword': { confirm: [0], alt: { 2: 'start-unknown' },
        screen: { kind: 'choose', fig: chips([['⭐', 150, 'at first'], ['⭐', 400, 'now']]), say: T('Quick question. ~ Omar had 150 stickers. ~ He got more. ~ Now he has 400. ~ How do we find how many he got?'), choices: ['"More" means add: 150 + 400', '400 − 150', 'Add them, then take away 100'], ans: 1 } },
      'smaller-from-larger': { confirm: [0],
        screen: { kind: 'choose', say: T('Quick question. ~ In 352 − 127, ~ can we take 7 ones from 2 ones ~ without breaking a ten?'), choices: ['Yes: 7 take away 2 is 5', 'No: break a ten first'], ans: 1 } }
    },
    warmups: {
      'eq-same': { title: 'Does the answer come next?', skill: 'as-equal',
        demo: { skin: 'blocks', t: 1, o: 3, readout: 'live', tool: 'eqbalance', cfg: { left: '8 + 5', right: '□ + 6', cards: [5, 6, 7, 13, 19] } },
        launch: 'Write 8 + 5 = □ + 6. Ask: "What goes in the box?" Collect answers without judging: 13, 7, 19.',
        steps: ['Put 13 in the box on the balance. Watch it tip: the right side is 19.', 'Try 19, then 7. Only 7 makes the beam level.', 'Read it together as "8 plus 5 is the same as 7 plus 6".'],
        talk: ['What does = tell us about the two sides?', 'Write your own equation with a sum on both sides.'],
        listen: 'Listen for "the same amount as". Students who say 13 or 19 are reading = as "the answer comes next".' },
      'eq-either-side': { title: 'Can the answer come first?', skill: 'as-equal',
        demo: { skin: 'blocks', t: 1, o: 3, readout: 'live', tool: 'eqbalance', cfg: { left: '13', right: '8 + 5', readout: 'live' } },
        launch: 'Write 13 = 8 + 5. Thumbs up for true, down for false.',
        steps: ['Show it on the balance: 13 on one pan, 8 + 5 on the other. It is level.', 'Swap the pans. Still level. Write 8 + 5 = 13 beside it.', 'Try 9 + 6 = 6 + 9 and 15 = 15. Are they true?'],
        talk: ['Why can the sum go on either side?', 'Is 7 = 7 an equation?'],
        listen: 'Listen for "both sides are the same amount". Students who say "backwards" think = means "now write the answer".' },
      'eq-start': { title: 'Where is the whole?', skill: 'as-equal',
        demo: { skin: 'blocks', h: 6, readout: 'live', tool: 'eqbalance', cfg: { left: '□ + 245', right: '600', readout: 'toggle' } },
        launch: 'Write □ + 245 = 600. Ask: "Is the box more or less than 600?"',
        steps: ['Take a vote, then name the parts: the box and 245 make 600.', 'So the box is less than 600: 600 − 245 = 355.', 'Check on the balance: 355 + 245 is 600. Then try 845 and watch it tip.'],
        talk: ['Why can the box not be 845?', 'Make up a date-market story for □ + 245 = 600.'],
        listen: 'Listen for "600 is the whole". Students who say 845 are adding the numbers they can see.' },
      'eq-picture': { title: 'Does "more" always mean add?', skill: 'as-equal',
        demo: { skin: 'blocks', h: 4, t: 1, o: 2, readout: 'live', tool: 'eqbalance', cfg: { left: '245 ? □', right: '412', readout: 'toggle' } },
        launch: 'Say: "Faisal had 245 stickers. He got some more. Now he has 412." Ask: "Do we add or take away to find how many he got?"',
        steps: ['Write the story as 245 + □ = 412: the box is the stickers he got.', '412 is the whole, so we take away: 412 − 245 = 167.', 'Check on the balance. Then show 657 in the box and watch it tip.'],
        talk: ['What did you picture before you chose + or −?', 'Make up a story with "more" that needs taking away.'],
        listen: 'Listen for students naming the whole. Students who say "more means add" are choosing from key words.' }
    },
    fb: {
      right: [S('Yes! ~ That\'s it.'), S('You got it!'), S('Well done!')],
      tryAgain: S('Not quite. ~ Have another try.'),
      onePlace: S('Try one place at a time.'),
      reveal: S('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: S('Not this time. ~ Here is the answer. ~ Next, ~ let\'s look at it together.'),
      showMe: S('Here is one way. ~ Take a look.'),
      slip: S('That looks like a small slip. ~ Here is the answer. ~ Let\'s try another one.'),
      reversed: S('Check which digit goes in each place.'), packOnes: S('Check the ones.'), packTens: S('Check the tens.'),
      checkH: S('Check the hundreds.'), checkT: S('Check the tens.'), checkO: S('Check the ones.'), zeroTens: S('The tens digit is zero.'), zeroOnes: S('The ones digit is zero.'),
      dialHint: S('Not quite. ~ Work through the hundreds, ~ the tens, ~ then the ones.'),
      solveHint: S('Not quite. ~ Make both sides the same amount.'),
      'hint_answer-next': S('The equals sign means the same as. ~ Are both sides the same amount?'),
      'hint_op-left': S('The sum can go on either side. ~ Are both sides the same amount?'),
      'hint_start-unknown': S('Which number is the whole? ~ The box is a part.'),
      'hint_keyword': S('Picture the story, ~ not one word. ~ Which number is the whole?'),
      'hint_smaller-from-larger': S('Look at each place. ~ Is there enough to take away, ~ or do you need to break one?'),
      switchAsk: S('Yes! ~ Now show it a different way.'), switchAskTool: S('Yes! ~ Now show it on the balance.'), switchDifferent: S('Try a different way.'), switchLand: S('Use the balance to reach the answer, ~ then check.'), switchDone: S('Two different ways!'),
      howAsk: S('You did it without the balance! ~ How did you work it out?'),
      howThanks: S('Thank you for telling me how you did it.'),
      sameWay: S('You already found that way.'), anotherWay: S('Another way! ~ Keep going.'),
      noteTry: S('Try another word.'), notesDone: S('Your notes are complete! ~ You wrote them yourself.'),
      probeThanks: S('Thank you! ~ That helps me understand your thinking.'),
      finished: S('You did it! ~ Look at everything you can do.'),
      timeUp: S('Time is up for today! ~ Your work is saved. ~ Look at what you showed.'),
      retainIntro: S('Welcome back! ~ Let\'s see what you remember. ~ Just a few questions.')
    },
    parts: [
      { key: 'challenge', screens: (function () {
        var L = [8, '+', 5], R = [null, '+', 6], a = solve(L, R), lv = val(L, 0);
        return [{ kind: 'choose', predict: true, fig: still(L, R),
          say: T('At a date market in Riyadh, ~ bags of 8 kg and 5 kg ~ balance a 6 kg bag and a mystery bag. ~~ How heavy is the mystery bag?', 'At a date market in Riyadh, ~ bags of 8 kg and 5 kg ~ balance a 6-kilogram bag and a mystery bag. ~~ How heavy is the mystery bag?'),
          choices: [lv + ' kg', a + ' kg', (lv + 6) + ' kg'], after: T('Let\'s find out on the balance.') }];
      })() },
      { key: 'explore', screens: [
        { kind: 'tool', tool: 'eqbalance', claim: 'same', cfg: { left: [15], right: [9], add: 3, cards: [1, 2, 3, 4, 5, 6] },
          say: T('15 kg of dates on the left. ~ 9 kg on the right. ~ Put cards on the pans ~ to make them balance.'),
          goal: function (st) { return st.balanced && st.placed.left.length + st.placed.right.length > 0; }, example: { left: '15', right: '9 + 6' },
          goalSay: T('Balanced! ~ Both sides are the same amount.') }
      ] },
      { key: 'discover', screens: (function () {
        var L = [8, '+', 5], R = [null, '+', 6], lv = val(L, 0);
        return [
          { kind: 'choose', predict: true, fig: still(L, R), say: T('Omar says ' + lv + ' goes in the box. ~ What will the balance do?'), choices: ['Stay level', 'Tip to the right', 'Tip to the left'], after: T('Try ' + lv + ', ~ and see.') },
          balance('balance', L, R, 'Try ' + lv + ' in the box. ~ Then find the number that balances.', LV.show, { ev: 'visual', done: T(solve(L, R) + ' balances! ~ ' + lv + ' made the right side ' + (lv + 6) + '.') }),
          { kind: 'choose', ev: 'visual', claim: 'same', fig: { html: '<p class="pv-words">8 + 5 = 13 &nbsp;·&nbsp; 8 + 5 = 7 + 6<br><small>= is the same as · <span lang="ar" dir="rtl">يساوي</span></small></p>' },
            say: T('Always, sometimes, or never? ~ The number right after = is the answer to the left side.', 'Always, sometimes, or never? ~ The number right after the equals sign is the answer to the left side.'),
            choices: ['Always', 'Sometimes', 'Never'], ans: 1, hint: T('Look at 8 + 5 = 7 + 6. ~ Is 7 the answer to 8 + 5?'),
            right: T('Sometimes! ~ In 8 + 5 = 7 + 6, ~ 7 is not the answer. ~ Both sides are 13.'), note: 'The = sign means [is the same as|the answer comes next|add them all].' },
          tf(null, [13], [8, '+', 5], { ev: 'visual', group: null, fig: still([13], [8, '+', 5], { tilt: true, readout: 'live' }), hint: T('Look at the beam. ~ Is it level?'),
            right: T('True! ~ Both sides are 13.'), note: 'The sum can go on [either side|only the left|only the right] of =.' })
        ];
      })() },
      { key: 'notes', ev: 'visual', screens: [
        unknown(null, [null, '+', 245], [600], '□ + 245 = 600. ~ 600 is the whole. ~ Find the box.', LV.help, { group: null, dim: null, done: T(solve([null, '+', 245], [600]) + ' + 245 = 600. ~ The box was less than 600.'),
          note: 'In □ + 245 = 600, the box is [less than|more than|the same as] 600.' }),
        sign(null, [8, '+', 4], [5, '+', 6], null, '8 + 4 ? 5 + 6 ~ Choose the sign.', LV.help, { group: null, dim: null, done: T('8 + 4 > 5 + 6. ~ 12 is greater than 11.'),
          note: 'The open side of &lt; or &gt; faces the [bigger|smaller|first] amount.' }),
        { kind: 'choose', claim: 'story', fig: chips([['🌴', '?', 'at first'], ['🛍️', 175, 'sold'], ['🌴', 248, 'left']]), say: T('Noura had some dates. ~ She sold 175. ~ 248 are left. ~ Which equation fits?'),
          choices: ['248 − 175 = □', '□ − 175 = 248', '175 − □ = 248'], ans: 1, hint: T('Which number did Noura not know?'),
          right: T('Yes! ~ The start is the whole: ~ 248 + 175 = ' + (248 + 175) + '.'), note: 'Key words like "left" can trick us. Picture the [story|last word|biggest number] first.' },
        { kind: 'mynotes', ev: null, say: T('Now write your notes. ~ Tap the missing word in each one.') }
      ] },
      { key: 'guided', groups: ['model', 'mistake', 'decide'], bank: [
        { group: 'model', dim: 'concept', claim: 'same', screens: [balance('model', [40, '+', 30], [50, '+', null], 'Use the balance. ~ 40 + 30 = 50 + □', LV.show, { ev: 'guided', done: T('40 + 30 is 70, ~ and 50 + ' + solve([40, '+', 30], [50, '+', null]) + ' is 70.') })] },
        { group: 'model', dim: 'concept', claim: 'same', screens: [balance('model', [16, '-', 7], [null, '-', 3], 'Use the balance. ~ 16 − 7 = □ − 3', LV.show, { ev: 'guided', done: T('16 − 7 is 9, ~ and ' + solve([16, '-', 7], [null, '-', 3]) + ' − 3 is 9.') })] },
        { group: 'mistake', dim: 'concept', claim: 'same', screens: [{ kind: 'choose', ev: 'guided', fig: still([8, '+', 5], [null, '+', 6]),
          say: T('8 + 5 = □ + 6. ~ Omar says the box is ' + val([8, '+', 5], 0) + '. ~ Reem says ' + solve([8, '+', 5], [null, '+', 6]) + '. ~~ Who is right?'), choices: ['Omar', 'Reem', 'Neither'], ans: 1,
          data: { n: solve([8, '+', 5], [null, '+', 6]), wrongN: val([8, '+', 5], 0) }, hint: T('Try Omar\'s number: ~ what is 13 + 6?'), right: T('Reem is right. ~ Omar wrote the answer to 8 + 5. ~ The two sides must be the same.') }] },
        { group: 'mistake', dim: 'concept', claim: 'unknown', screens: [{ kind: 'choose', ev: 'guided', fig: still([null, '+', 245], [600]),
          say: T('□ + 245 = 600. ~ Arjun says the box is ' + (245 + 600) + '. ~ Sofia says ' + solve([null, '+', 245], [600]) + '. ~~ Who is right?'), choices: ['Arjun', 'Sofia', 'Neither'], ans: 1,
          data: { n: solve([null, '+', 245], [600]), wrongN: 245 + 600 }, hint: T('Is the box more or less than 600?'), right: T('Sofia is right. ~ 600 is the whole, ~ so the box is 600 − 245.') }] },
        { group: 'decide', dim: 'concept', claim: 'story', screens: [
          { kind: 'choose', ev: 'guided', fig: chips([['💵', '?', 'at first'], ['🎡', 135, 'spent'], ['💵', 265, 'left']]), say: T('Yousef had some riyals. ~ He spent 135 at the Boulevard. ~ He has 265 left. ~ Is the start a part, or the whole?'),
            choices: [{ t: 'A part', say: T('Spent and left together ~ make the start.') }, { t: 'The whole' }], ans: 1, right: T('Yes! ~ The start is the whole.') },
          story('decide', [null, '-', 135], [265], '-', 'So □ − 135 = 265. ~ Choose the sign, ~ then fill the box.', null, LV.show, { ev: 'guided', done: T(solve([null, '-', 135], [265]) + ' riyals. ~ 135 + 265 = ' + solve([null, '-', 135], [265]) + '.') })
        ] },
        { group: 'decide', dim: 'concept', claim: 'story', screens: [
          { kind: 'choose', ev: 'guided', fig: chips([['🚇', 312, 'on the train'], ['🚶', '?', 'got off'], ['🚇', 186, 'still on']]), say: T('A Metro train had 312 people. ~ Some got off. ~ 186 stayed on. ~ What is the box?'),
            choices: [{ t: 'All the people', say: T('We know all the people: 312.') }, { t: 'The people who got off' }, { t: 'The people still on', say: T('We know that: 186 stayed on.') }], ans: 1, right: T('Yes! ~ 312 is the whole. ~ The box is a part.') },
          story('decide', [312, '-', null], [186], '+', 'So 312 − □ = 186. ~ Choose the sign, ~ then fill the box.', null, LV.show, { ev: 'guided', done: T(solve([312, '-', null], [186]) + ' got off. ~ ' + solve([312, '-', null], [186]) + ' + 186 = 312.') })
        ] }
      ] },
      { key: 'own', ev: 'independent', adaptive: true, groups: ['truefalse', 'balance', 'unknown', 'story', 'sign', 'twoways'], bank: [
        tf('truefalse', [13], [8, '+', 5]),
        tf('truefalse', [8, '+', 5], [13, '+', 2]),
        tf('truefalse', [9, '+', 6], [6, '+', 9]),
        tf('truefalse', [7, '+', 4], [11, '-', 1]),
        tf('truefalse', [150], [100, '+', 50], { support: true, fig: still([150], [100, '+', 50], { tilt: true, readout: 'live' }), say: T('Let\'s use the balance. ~ 150 = 100 + 50 ~ True or false?') }),
        microOpLeft(),
        balance('balance', [8, '+', 5], [null, '+', 6], null, LV.indep),
        balance('balance', [9, '+', 7], [null, '+', 10], null, LV.indep),
        balance('balance', [40, '+', 30], [null, '+', 50], null, LV.indep),
        balance('balance', [15, '-', 6], [null, '-', 2], null, LV.indep),
        balance('balance', [7, '+', 6], [null, '+', 4], 'Let\'s use the balance. ~ 7 + 6 = □ + 4 ~ Watch the beam.', LV.help, { support: true }),
        microNext(),
        unknown('unknown', [null, '+', 245], [600], null, LV.indep),
        unknown('unknown', [700, '-', null], [452], null, LV.indep),
        unknown('unknown', [null, '-', 136], [289], null, LV.indep),
        unknown('unknown', [800], [365, '+', null], null, LV.indep),
        unknown('unknown', [null, '+', 175], [400], 'Let\'s use the balance. ~ □ + 175 = 400 ~ Watch the beam.', LV.help, { support: true }),
        microStart(), microBreak(),
        story('story', [245, '+', null], [412], '+', 'Faisal had 245 stickers. ~ He got some more. ~ Now he has 412. ~~ Choose the sign and fill the box.', chips([['⭐', 245, 'at first'], ['⭐', '?', 'more'], ['⭐', 412, 'now']]), LV.indep),
        story('story', [null, '-', 175], [248], '-', 'Noura had some dates. ~ She sold 175. ~ 248 are left. ~~ Choose the sign and fill the box.', chips([['🌴', '?', 'at first'], ['🛍️', 175, 'sold'], ['🌴', 248, 'left']]), LV.indep),
        story('story', [null, '+', 140], [530], '+', 'A Metro train carried 530 people. ~ That is 140 more than a bus. ~~ How many were on the bus?', chips([['🚇', 530, 'train'], ['➕', 140, 'more than the bus']]), LV.indep),
        story('story', [120, '+', null], [250], '+', 'Let\'s use the balance. ~ Reem had 120 riyals. ~ She saved some more. ~ Now she has 250.', null, LV.help, { support: true }),
        microKeyword(),
        sign('sign', [8, '+', 4], [12, '+', 3], ['=', 'answer-next'], null, LV.indep),
        sign('sign', [20], [13, '+', 7], ['<>', 'op-left'], null, LV.indep),
        sign('sign', [452, '-', 127], [smallerFromLarger(452, 127)], ['=', 'smaller-from-larger'], null, LV.indep),
        sign('sign', [9, '+', 5], [6, '+', 7], null, 'Let\'s use the balance. ~ 9 + 5 ? 6 + 7 ~ Watch the beam, ~ then choose the sign.', LV.help, { support: true }),
        microSign(),
        flexBalance([9, '+', 6], [null, '+', 8]), flexBalance([50, '+', 30], [null, '+', 60]), flexBalance([14, '-', 5], [null, '-', 3]), flexUnknown([null, '+', 238], [500]),
        flexSupport([8, '+', 7], [null, '+', 5]), microTwoWays()
      ] },
      { key: 'transfer', ev: 'transfer', groups: ['make', 'relate'], bank: (function () {
        // open: any cards that make the pans balance count (more than one right answer)
        function make(cap, L, cards, ex) {
          return { group: 'make', claim: 'apply', dim: 'flexible', kind: 'tool', tool: 'eqbalance', cfg: { left: fmt(L), right: [], add: 3, ops: ['+'], cards: cards, tilt: false, readout: 'toggle' }, data: { total: val(L, 0) }, say: T(cap),
            check: function (st) { return st.balanced && st.placed.right.length >= 2; }, example: { right: ex.join(' + ') },
            detect: function (st) { return st && st.placed && st.placed.right.length ? ['count-error'] : ['slip']; } };
        }
        return [
          make('A fruit stall in Nairobi. ~ 30 kg + 25 kg are on the left pan. ~ Put two cards on the right pan ~ to make it balance.', [30, '+', 25], [5, 10, 15, 20, 25, 30, 35, 40, 45, 50], [20, 35]),
          make('A market in Mexico City. ~ 120 kg + 80 kg are on the left. ~ Put two cards on the right ~ to make it balance.', [120, '+', 80], [50, 60, 70, 90, 100, 110, 130, 150], [90, 110]),
          { group: 'relate', claim: 'apply', dim: 'concept', kind: 'choose', fig: { html: '<p class="pv-words">27 + 48 = 28 + 47</p>' }, say: T('In Tokyo, ~ Ji-woo knows 27 + 48 = 28 + 47 ~ without adding. ~~ How can she know?'),
            choices: ['28 is 1 more than 27, and 47 is 1 less than 48', 'Both sides have two numbers', 'The answer comes after the ='], ans: 0, data: { lv: 27 + 48, rv: 28 + 47 }, detect: byChoice({ 2: 'answer-next' }) },
          { group: 'relate', claim: 'apply', dim: 'concept', kind: 'choose', fig: { html: '<p class="pv-words">48 + 36 = 50 + 34</p>' }, say: T('A baker in Paris writes 48 + 36 = 50 + 34. ~ It is true. ~ She adds 10 to the left side. ~~ What keeps it true?'),
            choices: ['Add 10 to the right side', 'Take 10 from the right side', 'Nothing: it stays true'], ans: 0, data: { lv: 48 + 36, rv: 50 + 34 }, detect: byChoice({}) }
        ];
      })() }
    ]
  });
})();
