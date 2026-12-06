/* Module: Story problems with bar models (as-stories, Grade 2–3, 2.OA.1 with 3.NBT.2), built for AISR Grade 3 Unit 2
   ("mathematical stories with unknowns").
   One-step addition and subtraction stories within 1,000: add to and take from, put together and take apart, and compare,
   with the unknown in every position (the result, the change and the start). The bar model (C4, g23/bar.js) is the
   picture: students build it from number chips or move the "?" to the right slot (never free typing), then answer on the
   dials; matching a story to an equation is a choose task.
   The detective separates: choosing the operation from a key word ("left" means subtract, "more" means add), solving a
   start-unknown story by combining the given numbers in story order, treating a compare story as joining (adding the two
   amounts), and subtraction errors inside a story (smaller-from-larger and breaking across a zero, the tags of sub-1000).
   Contexts: a souq stall selling and restocking dates and ma'amoul, Boulevard visitors, Riyadh Metro passengers, the school
   library and school clubs; transfer in Tokyo, Paris, Nairobi and Istanbul.
   Every answer is computed from its own numbers ({ calc }) and g23/tools/validate.js re-derives it; every bar task's check
   is tested against its own example. Figures are made lazily so the module also loads in node. */
(function () {
  var S = G23.S;
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function words(n) {
    if (n >= 1000) { var th = Math.floor(n / 1000), rest = n % 1000; return NUM[th] + ' thousand' + (rest ? ' ' + words(rest) : ''); }
    var h = Math.floor(n / 100), r = n % 100, out = []; if (h) out.push(NUM[h] + ' hundred'); if (r) out.push(r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : '')); return out.join(' ') || 'zero';
  }
  // the spoken form: numbers in words, signs read aloud, a "?" in an equation read as "what number"
  function speak(s) {
    return s.replace(/(\d),(\d{3})/g, '$1$2').replace(/\?(?=\s*[×÷+−=])/g, 'what number').replace(/([×÷+−=]\s*)\?/g, '$1what number')
      .replace(/\bthe \?(?=\s|$)/g, 'the question mark').replace(/(^|\s)\?(?=\s|$)/g, '$1a question mark').replace(/"\?"/g, 'question mark')
      .replace(/×/g, 'times').replace(/÷/g, 'divided by').replace(/−/g, 'minus').replace(/\+/g, 'plus').replace(/=/g, 'equals')
      .replace(/\bkm\b/g, 'kilometres').replace(/\d+/g, function (n) { return words(+n); });
  }
  function T(cap, sp) { if (cap.indexOf('¦') >= 0) return cap; var s = speak(sp || cap); return s === cap ? S(cap) : S(cap, s); }

  /* ---------- figures (made when shown) ---------- */
  function lazy(make) { return { get html() { return typeof window.G23Fig !== 'undefined' ? make(window.G23Fig) : ''; } }; }
  function barFig(m, names) { return lazy(function (F) { return F.bar ? F.bar(exampleOf(m), names ? { names: names } : {}) : ''; }); }
  function chips(list) { return { html: '<div class="pv-shop">' + list.map(function (x) { return '<div><span class="pv-ico">' + x[0] + '</span><b>' + x[1] + '</b>' + (x[2] ? '<small>' + x[2] + '</small>' : '') + '</div>'; }).join('') + '</div>' }; }
  function eqFig(text, ar) { return { html: '<p class="pv-words">' + text + (ar ? '<br><small lang="ar" dir="rtl" style="font-size:18px;color:#6b7280">' + ar + '</small>' : '') + '</p>' }; }

  /* ---------- bar models as tokens: { type, parts: [n | '?'], top: whole or difference (n | '?') } ---------- */
  function PW(parts, whole) { return { type: 'part-whole', parts: parts, top: whole }; }
  function CMP(a, b, diff) { return { type: 'compare', parts: [a, b], top: diff }; }
  function exampleOf(m) {
    var ex = { type: m.type, parts: m.parts.map(function (t) { return { v: t === '?' ? null : t }; }) }, ui = m.parts.indexOf('?');
    ex.unknown = ui >= 0 ? ui : m.top === '?' ? (m.type === 'compare' ? 'difference' : 'whole') : null;
    if (m.top !== '?' && m.top != null) ex[m.type === 'compare' ? 'diff' : 'whole'] = m.top;
    return ex;
  }
  function tokens(st) {
    if (!st || !st.parts || !st.parts.map) return null;
    var ps = st.parts.map(function (p, i) { return st.unknown === i ? '?' : p.v == null ? '' : String(p.v); });
    var top = st.type === 'compare' ? (st.unknown === 'difference' ? '?' : st.diff == null ? '' : String(st.diff)) : (st.unknown === 'whole' ? '?' : st.whole == null ? '' : String(st.whole));
    return { type: st.type, parts: ps, top: top };
  }
  function matches(m) {
    return function (st) {
      var t = tokens(st); if (!t || t.type !== m.type || t.top !== String(m.top)) return false;
      var a = t.parts.slice(), b = m.parts.map(String); if (m.type !== 'compare') { a.sort(); b.sort(); }
      return a.length === b.length && a.every(function (x, i) { return x === b[i]; });
    };
  }
  var BL = {
    noQ: T('Put a ? on the number we do not know.', 'Put a question mark on the number we do not know.'),
    qWhole: T('We do not know the whole yet. ~ Put the ? on the whole.', 'We do not know the whole yet. ~ Put the question mark on the whole.'),
    qDiff: T('We do not know how many more. ~ Put the ? on the difference.', 'We do not know how many more. ~ Put the question mark on the difference.'),
    qPart: T('We already know the whole. ~ Which part is missing?'),
    qBar: T('We know the difference. ~ Which bar is missing?'),
    nums: T('Use the numbers from the story. ~ Which one is all of them together?')
  };
  function barDiag(m) {
    return function (st) {
      var t = tokens(st); if (!t) return null;
      var hasQ = t.top === '?' || t.parts.indexOf('?') >= 0, cmp = m.type === 'compare';
      if (!hasQ) return BL.noQ;
      if (m.top === '?' && t.top !== '?') return cmp ? BL.qDiff : BL.qWhole;
      if (m.top !== '?' && t.top === '?') return cmp ? BL.qBar : BL.qPart;
      return BL.nums;
    };
  }
  // a bar the student builds from number chips (labels and "?"), or (place) one where only the "?" can move
  function barTask(m, cap, opts) {
    opts = opts || {};
    var cfg = { type: m.type, numbers: opts.numbers, locked: ['parts', 'resize'] };
    if (opts.place) { var ex = exampleOf(m); cfg = { type: m.type, parts: m.parts.map(function (t) { return { v: t === '?' ? null : t }; }), locked: ['structure'] }; if (m.type === 'compare') cfg.diff = ex.diff; else cfg.whole = ex.whole; }
    if (opts.names) cfg.names = opts.names;
    if (opts.max) cfg.max = opts.max;
    return Object.assign({ kind: 'tool', tool: 'bar', cfg: cfg, say: T(cap), check: matches(m), example: exampleOf(m), diag: barDiag(m) }, opts.extra || {});
  }

  /* ---------- arithmetic, never typed by hand ---------- */
  function digits(n) { return [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10]; }
  function smallerFromLarger(a, b) { var x = digits(a), y = digits(b); return Math.abs(x[0] - y[0]) * 100 + Math.abs(x[1] - y[1]) * 10 + Math.abs(x[2] - y[2]); }
  function needsBreak(a, b) { return a % 10 < b % 10 || Math.floor(a / 10) % 10 < Math.floor(b / 10) % 10; }
  function hasZero(a) { return a >= 100 && (Math.floor(a / 10) % 10 === 0 || a % 10 === 0); }
  function places(n) { return n >= 100 ? ['h', 't', 'o'] : ['t', 'o']; }

  /* ---------- the detective: what a wrong answer might mean (a hypothesis that a follow-up question tests) ---------- */
  // a story whose answer is a − b; wrongOp names what adding the two numbers would show
  function detSub(a, b, wrongOp) {
    return function (v) {
      if (v === a + b) return [wrongOp || 'count-error'];
      if (needsBreak(a, b) && v === smallerFromLarger(a, b)) return [hasZero(a) ? 'across-zero' : 'smaller-from-larger'];
      var d = Math.abs(v - (a - b));
      if (hasZero(a) && needsBreak(a, b) && (d === 100 || d === 90 || d === 10)) return ['across-zero'];
      if (d === 1 || d === 10 || d === 100) return needsBreak(a, b) && d >= 10 ? ['smaller-from-larger'] : ['slip'];
      return ['count-error'];
    };
  }
  // a story whose answer is a + b; wrongOp names what subtracting would show
  function detAdd(a, b, wrongOp) {
    return function (v) {
      if (v === Math.abs(a - b)) return [wrongOp || 'count-error'];
      var d = Math.abs(v - (a + b)); if (d === 1 || d === 10 || d === 100) return ['slip'];
      return ['count-error'];
    };
  }
  function byChoice(map) { return function (i) { return map[i] ? [map[i]] : ['slip']; }; }

  /* ---------- item helpers ---------- */
  // a story answered on the dials: op '+' (a + b) or '-' (a − b)
  function story(group, claim, op, a, b, wrongOp, cap, fig, extra) {
    var ans = op === '+' ? a + b : a - b;
    return Object.assign({ group: group, claim: claim, dim: 'procedure', kind: 'dial', ans: ans, data: { calc: [a, op, b] }, dial: { places: places(Math.max(a, b, ans)) }, fig: fig || null, say: T(cap),
      detect: op === '+' ? detAdd(a, b, wrongOp) : detSub(a, b, wrongOp) }, extra || {});
  }
  function support(item, fig) { item.support = true; item.fig = fig; return item; }
  function pick(group, claim, cap, choices, ans, map, extra) { return Object.assign({ group: group, dim: 'concept', claim: claim, kind: 'choose', say: T(cap), choices: choices, ans: ans, detect: byChoice(map) }, extra || {}); }
  // guided dial feedback, chosen from what the wrong answer suggests
  var GD = {
    keyword: T('Picture the story, ~ not one word. ~ Which number is the whole?'),
    'start-unknown': T('We do not know the start. ~ The start is the whole: ~ put the parts together.'),
    'compare-add': T('Nobody joins in a compare story. ~ Find the difference between the bars.'),
    'smaller-from-larger': T('Check each place. ~ Is there enough to take away, ~ or do you need to break one?'),
    'across-zero': T('There are no tens to take from. ~ Break a hundred first.'),
    other: T('Not quite. ~ Look at the bar. ~ Is the ? the whole, or a part?', 'Not quite. ~ Look at the bar. ~ Is the question mark the whole, or a part?')
  };
  function guidedDiag(det) { return function (v) { var t = det(v)[0]; return GD[t] || GD.other; }; }
  function guidedStory(group, claim, op, a, b, wrongOp, cap, fig, done) { var it = story(group, claim, op, a, b, wrongOp, cap, fig, { ev: 'guided' }); it.diag = guidedDiag(it.detect); it.done = done; delete it.detect; return it; }

  /* ---------- more than one way (the Flexible dimension): solve the story, then show it as an equation or a bar ---------- */
  // two screens, both scored: answer the story on the dials, then show the same story a second way
  function bareIt(it) { var o = {}; for (var k in it) if (['group', 'dim', 'claim', 'support'].indexOf(k) < 0) o[k] = it[k]; return o; }
  function flexEq(op, a, b, wrongOp, cap, fig, choices, ans, map) {
    return { group: 'twoways', dim: 'flexible', claim: 'twoways', screens: [bareIt(story('x', 'x', op, a, b, wrongOp, cap, fig)),
      { kind: 'choose', fig: fig, say: T('Now show the same story a second way. ~ Which equation fits it?'), choices: choices, ans: ans, detect: function (i) { return i === ans ? [] : map[i] ? [map[i]] : ['slip']; },
        right: T('Yes! ~ ' + choices[ans] + ' tells the same story.', 'Yes! ~ That equation tells the same story.') }
    ] };
  }
  function flexBar(op, a, b, wrongOp, cap, fig, m, wrongTag, names) {
    var bar = barTask(m, 'Now show the same story a second way. ~ Tap where the ? goes on the bar.', { place: true, names: names });
    bar.say = T('Now show the same story a second way. ~ Tap where the ? goes on the bar.', 'Now show the same story a second way. ~ Tap where the question mark goes on the bar.');
    bar.detect = function (st) { var t = tokens(st); return !t || (t.top !== '?' && t.parts.indexOf('?') < 0) ? ['slip'] : [wrongTag]; };
    return { group: 'twoways', dim: 'flexible', claim: 'twoways', screens: [bareIt(story('x', 'x', op, a, b, wrongOp, cap, fig)), bar] };
  }
  function flexSupport() {
    var it = support(story('twoways', 'twoways', '-', 350, 175, 'keyword', 'Let\'s use the bar. ~ Mateo had 175 cards. ~ He got some more. ~ Now he has 350. ~ How many more did he get?'), barFig(PW([175, '?'], 350)));
    it.dim = 'flexible'; return it;
  }
  function microTwoWays() {
    return { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: barFig(PW([120, '?'], 300)), say: T('One story, two ways to show it. ~ The bar: ~ 300 is the whole, ~ 120 is one part. ~ The equation: ~ 120 + ? = 300. ~ Both find the same missing part: ~ 180.', 'One story, two ways to show it. ~ The bar: ~ three hundred is the whole, ~ one hundred twenty is one part. ~ The equation: ~ one hundred twenty plus what number equals three hundred. ~ Both find the same missing part: ~ one hundred eighty.') },
      { kind: 'choose', fig: barFig(PW([90, '?'], 250)), say: T('Which equation matches this bar?'), choices: ['90 + ? = 250', '90 + 250 = ?', '250 + ? = 90'], ans: 0,
        detect: function (i) { return i === 0 ? [] : i === 1 ? ['keyword'] : ['slip']; }, hint: T('Which number is the whole?'), right: T('Yes! ~ The parts make the whole.') }
    ] };
  }

  /* ---------- micro-lessons, one per misconception ---------- */
  function microKeyword() {
    return { group: 'change', dim: 'concept', support: true, micro: true, microFor: ['keyword'], screens: [
      { kind: 'talk', fig: barFig(PW([245, '?'], 412)), say: T('"More" does not always mean add. ~ Faisal had 245 stickers, ~ got some more, ~ and now has 412. ~ 412 is the whole. ~ We take away: ~ 412 − 245.') },
      { kind: 'dial', fig: barFig(PW([180, '?'], 300)), ans: 120, data: { calc: [300, '-', 180] }, dial: { places: ['h', 't', 'o'] },
        say: T('Lina had 180 beads. ~ She got some more. ~ Now she has 300. ~ How many more did she get?'), done: T('120 more beads. ~ 300 is the whole, ~ so we took away.') }
    ] };
  }
  function microStart() {
    return { group: 'start', dim: 'concept', support: true, micro: true, microFor: ['start-unknown'], screens: [
      { kind: 'talk', fig: barFig(PW([18, 47], '?')), say: T('Some children were in the art club. ~ 18 left. ~ 47 are still there. ~ The start is the whole: ~ the children who left and the children still there. ~ 47 + 18.') },
      barTask(PW([35, '?'], 83), 'Some children were in a club. ~ 35 more joined. ~ Now there are 83. ~ Tap where the ? goes.', { place: true, extra: { done: T('Yes! ~ The start is a part. ~ 83 − 35 = 48 children.') } })
    ] };
  }
  function microCompare() {
    return { group: 'compare', dim: 'concept', support: true, micro: true, microFor: ['compare-add'], screens: [
      { kind: 'talk', fig: barFig(CMP(312, 185, '?'), ['Lina', 'Omar']), say: T('A compare story has two bars. ~ Lina read 312 pages, ~ Omar read 185. ~ How many more did Lina read? ~ Nobody joins together: ~ we find the difference, ~ 312 − 185.') },
      { kind: 'dial', fig: barFig(CMP(250, 130, '?'), ['Reem', 'Yousef']), ans: 120, data: { calc: [250, '-', 130] }, dial: { places: ['h', 't', 'o'] },
        say: T('Reem has 250 riyals. ~ Yousef has 130. ~ How many more does Reem have?'), done: T('120 more. ~ The difference, ~ not the two together.') }
    ] };
  }
  function microBreak() {
    return { group: 'result', dim: 'concept', support: true, micro: true, microFor: ['smaller-from-larger', 'count-error'], screens: [
      { kind: 'talk', fig: { bt: { skin: 'blocks', h: 3, t: 5, o: 2, chart: true, readout: 'live' } }, say: T('The stall has 352 boxes. ~ 127 are sold. ~ Can we take 7 ones from 2 ones? ~ Not yet. ~ Break a ten first.') },
      { kind: 'dial', fig: { bt: { skin: 'blocks', h: 3, t: 4, o: 12, chart: true, readout: 'digits' } }, ans: 225, data: { calc: [352, '-', 127] }, dial: { places: ['h', 't', 'o'] },
        say: T('Now there are 12 ones. ~ What is 352 − 127?'), done: T('225 boxes. ~ Not 235: ~ we broke a ten, ~ so we never took 2 from 7.') }
    ] };
  }
  function microZero() {
    return { group: 'result', dim: 'concept', support: true, micro: true, microFor: ['across-zero'], screens: [
      { kind: 'talk', fig: { bt: { skin: 'blocks', h: 4, chart: true, readout: 'live' } }, say: T('The library has 400 books. ~ 162 are borrowed. ~ 400 has no tens and no ones. ~ Break a hundred into 10 tens, ~ then a ten into 10 ones.') },
      { kind: 'dial', fig: { bt: { skin: 'blocks', h: 3, t: 9, o: 10, chart: true, readout: 'digits' } }, ans: 238, data: { calc: [400, '-', 162] }, dial: { places: ['h', 't', 'o'] },
        say: T('Still 400. ~ Now take away 162. ~ How many books are left?'), done: T('238 books. ~ Break across the zero first.') }
    ] };
  }
  function microMatch() {
    return { group: 'match', dim: 'concept', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: barFig(PW([128, '?'], 300)), say: T('To match a story and an equation, ~ ask three things. ~ What is the whole? ~ What parts do we know? ~ Where is the ?', 'To match a story and an equation, ~ ask three things. ~ What is the whole? ~ What parts do we know? ~ Where is the question mark?') },
      { kind: 'choose', fig: eqFig('300 − ? = 128', 'الكل − جزء = جزء'), say: T('Which story fits 300 − ? = 128?'), choices: ['300 books; 128 more come', '128 books; 300 are borrowed', '300 books; some are borrowed; 128 are left'], ans: 2,
        hint: T('300 is the whole. ~ Some go away. ~ 128 stay.'), right: T('Yes! ~ 300 is the whole, ~ and the ? is the books borrowed.', 'Yes! ~ 300 is the whole, ~ and the question mark is the books borrowed.') }
    ] };
  }

  var REEM = ['Reem', 'Sofia'];
  G23.module({
    id: 'as-stories', title: 'Story problems with bar models', grade: '2', strand: 'Addition and subtraction', icon: '📊', retainGroups: ['change', 'start', 'compare'],
    claims: {
      'result': 'Solves add-to and take-from stories within 1,000 when the result is unknown',
      'change': 'Solves stories where the change is unknown ("had 245, got some, now 412")',
      'start': 'Solves stories where the start is unknown ("some, 18 left, 47 now")',
      'compare': 'Solves compare stories: how many more or fewer, and the smaller or larger amount',
      'model': 'Shows a story with a bar model and puts the ? on the unknown',
      'equation': 'Matches a story to an equation with a ? for the unknown',
      'apply': 'Uses bar models and equations to solve stories in new situations',
      'twoways': 'Solves a story and shows the same story a second way, as an equation or a bar model'
    },
    misconceptions: {
      'keyword': { label: 'Chooses the operation from a key word ("left" means subtract, "more" means add)', foundational: true, warmup: 'as-story-picture' },
      'start-unknown': { label: 'Solves start-unknown stories by combining the given numbers in story order (some, 18 left, 47 now → 47 − 18)', foundational: true, warmup: 'as-where-start' },
      'compare-add': { label: 'Treats a compare story as joining: adds the two amounts when asked how many more', warmup: 'as-compare-bars' },
      'smaller-from-larger': { label: 'Takes the smaller digit from the larger in each place inside a story (352 − 127 = 235)', foundational: true, warmup: 'sub-break' },
      'across-zero': { label: 'Has trouble breaking across a zero inside a story (400 − 162)', warmup: 'sub-zero' },
      'count-error': { label: 'Calculation errors, no clear pattern yet' }
    },
    probes: {
      'keyword': { confirm: [0], alt: { 2: 'start-unknown' },
        screen: { kind: 'choose', fig: chips([['📦', 150, 'boxes at first'], ['📦', 400, 'boxes now']]), say: T('Quick question. ~ A stall had 150 boxes of dates. ~ More came. ~ Now it has 400. ~ How do we find how many came?'), choices: ['"More" means add: 150 + 400', '400 − 150', 'Add the numbers, then take away 100'], ans: 1 } },
      'start-unknown': { confirm: [0], alt: { 2: 'keyword' },
        screen: { kind: 'choose', fig: barFig(PW([45, 60], '?')), say: T('Quick question. ~ Omar had some riyals. ~ He spent 45. ~ He has 60 left. ~ Which number is the start?'), choices: ['The 60 he has left', 'The whole: 60 + 45', '"Spent" means take away: 60 − 45'], ans: 1 } },
      'compare-add': { confirm: [0], alt: { 2: 'keyword' },
        screen: { kind: 'choose', fig: barFig(CMP(80, 50, '?'), ['Noura', 'Daniel']), say: T('Quick question. ~ Noura has 80 stickers. ~ Daniel has 50. ~ How many more does Noura have?'), choices: ['80 + 50: put them together', '80 − 50: the difference', '"More" means add, so 130 more'], ans: 1 } },
      'smaller-from-larger': { confirm: [0],
        screen: { kind: 'choose', say: T('Quick question. ~ In 352 − 127, ~ can we take 7 ones from 2 ones ~ without breaking a ten?'), choices: ['Yes: 7 take away 2 is 5', 'No: break a ten first'], ans: 1 } },
      'across-zero': { confirm: [0, 2],
        screen: { kind: 'choose', say: T('Quick question. ~ How many tens are there in 400?'), choices: ['0', '40', '4'], ans: 1 } }
    },
    warmups: {
      'as-story-picture': { title: 'Does "left" always mean take away?', skill: 'as-stories',
        demo: { skin: 'blocks', h: 2, t: 4, o: 5, readout: 'live' },
        launch: 'Read two stories: "Faisal had 245 stickers and gave 120 away. How many are left?" and "Faisal had some stickers and gave 120 away. 245 are left. How many did he have?" Ask: "Both say left. Do we subtract both times?"',
        steps: ['Vote, then draw a bar model for each story on the board.', 'Story 1: the whole is 245, so 245 − 120. Story 2: the whole is unknown, so 245 + 120.', 'Write both equations with a ? where the unknown is: 245 − 120 = ? and ? − 120 = 245.'],
        talk: ['What did you picture before you chose add or subtract?', 'Make up a story with "more" that needs subtracting.'],
        listen: 'Listen for students naming the whole and the parts. Students who say "left means minus" are choosing from key words.' },
      'as-where-start': { title: 'Where does the ? go?', skill: 'as-stories',
        demo: { skin: 'blocks', t: 4, o: 7, readout: 'live' },
        launch: 'Say: "Some children were in the art club. 18 left. Now 47 are there." Draw a bar with two parts. Ask: "Where does the ? go?"',
        steps: ['Label the parts 18 (left) and 47 (still there).', 'Put the ? on the whole: the children at the start.', 'Write ? − 18 = 47, so 47 + 18 = 65. Check: 65 take away 18 is 47.'],
        talk: ['Why is the start bigger than 47?', 'Why does 47 − 18 not make sense here?'],
        listen: 'Listen for "the start is the whole". Students who answer 29 combined the numbers in story order.' },
      'as-compare-bars': { title: 'How many more? Two bars.', skill: 'as-stories',
        demo: { skin: 'blocks', t: 8, readout: 'live' },
        launch: 'Say: "Noura has 80 stickers. Daniel has 50. How many more does Noura have?" Take answers: 30 or 130?',
        steps: ['Draw two bars, one above the other, lined up on the left.', 'Shade the extra piece on Noura\'s bar: that is the difference.', 'Write 80 − 50 = 30. Ask: does anyone get 130 stickers?'],
        talk: ['Where is "how many more" on the bars?', 'When would 80 + 50 be the right question?'],
        listen: 'Listen for "the difference" or "the extra". Students who say 130 joined the two amounts.' }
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
      dialHint: S('Not quite. ~ Look at the bar. ~ Is the question mark the whole, ~ or a part?'),
      solveHint: S('Not quite. ~ Picture the bar, ~ then try again.'),
      'hint_keyword': S('Picture the story, ~ not one word. ~ Which number is the whole?'),
      'hint_start-unknown': S('We do not know the start. ~ Is the start the whole, ~ or a part?'),
      'hint_compare-add': S('Nobody joins in a compare story. ~ Find the difference.'),
      'hint_smaller-from-larger': S('Look at each place. ~ Is there enough to take away, ~ or do you need to break one?'),
      'hint_across-zero': S('There are no tens to take from. ~ Break a hundred first.'),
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
        { kind: 'choose', predict: true, fig: chips([['📦', '?', 'boxes at first'], ['🛍️', 128, 'sold'], ['📦', 236, 'left']]),
          say: T('A souq stall had some boxes of ma\'amoul. ~ It sold 128. ~ Now 236 are left. ~~ How do we find how many it had?', 'A sook stall had some boxes of ma-MOOL. ~ It sold 128. ~ Now 236 are left. ~~ How do we find how many it had?'),
          choices: ['236 − 128', '236 + 128', 'We cannot tell'], after: T('Let\'s picture it with a bar.') }
      ] },
      { key: 'explore', screens: [
        { kind: 'tool', tool: 'bar', cfg: { type: 'part-whole', numbers: [180, 245], max: 500 }, claim: 'model',
          say: T('Riyadh Metro: ~ 245 people get on at one station, ~ 180 at the next. ~ Tap a part to give it a number. ~ Put ? on the whole.', 'Riyadh Metro: ~ 245 people get on at one station, ~ 180 at the next. ~ Tap a part to give it a number. ~ Put the question mark on the whole.'),
          goal: matches(PW([245, 180], '?')), example: exampleOf(PW([245, 180], '?')),
          goalSay: T('Two parts make the whole. ~ 245 + 180 = 425 people.') }
      ] },
      { key: 'discover', screens: [
        { kind: 'choose', predict: true, fig: barFig(PW([128, 236], null)), say: T('Back to the souq. ~ The bar shows 128 sold and 236 left. ~ Where does the ? go?', 'Back to the sook. ~ The bar shows 128 sold and 236 left. ~ Where does the question mark go?'),
          choices: ['On the whole', 'On the 128', 'On the 236'], after: T('Try it on the bar.') },
        barTask(PW([128, 236], '?'), 'Tap the part of the bar ~ that shows the boxes at the start.', { place: true, extra: { ev: 'visual', claim: 'model', done: T('The start is the whole! ~ 128 + 236 = 364 boxes.') } }),
        { kind: 'choose', ev: 'visual', claim: 'equation', fig: barFig(PW([128, 236], '?')), say: T('Which equation tells the souq story?', 'Which equation tells the sook story?'), choices: ['236 − 128 = ?', '? − 128 = 236', '236 + ? = 128'], ans: 1,
          hint: T('Which number did the stall not know?'), right: T('Yes! ~ Some boxes, take away 128, leaves 236. ~ We add to find the start.'), note: 'When we know both parts, we [add|subtract|guess] to find the whole.' },
        { kind: 'choose', ev: 'visual', claim: 'equation', say: T('Always, sometimes, or never? ~ The word "left" means subtract.'), choices: ['Always', 'Sometimes', 'Never'], ans: 1,
          hint: T('Think of the souq: ~ 236 were left, ~ and we added.', 'Think of the sook: ~ 236 were left, ~ and we added.'), right: T('Sometimes! ~ "245, gave 120 away, how many left?" is subtract. ~ The souq story was add. ~ Picture the story, not the word.', 'Sometimes! ~ "245, gave 120 away, how many left?" is subtract. ~ The sook story was add. ~ Picture the story, not the word.'),
          note: 'Key words can trick us. Picture the [story|last word|biggest number] first.' }
      ] },
      { key: 'notes', ev: 'visual', screens: [
        barTask(CMP(312, 185, '?'), 'Lina read 312 pages. ~ Omar read 185. ~ How many more did Lina read? ~ Label the bars, ~ then put ? on the difference.', { names: ['Lina', 'Omar'], numbers: [185, 312], extra: { claim: 'model', note: 'In a compare story, “how many more” is the [difference|whole|biggest number].', done: T('312 − 185 = 127 more pages.') } }),
        { kind: 'choose', claim: 'equation', fig: barFig(PW([245, '?'], 400)), say: T('Faisal had 245 stickers. ~ He got some more. ~ Now he has 400. ~ Which equation fits?'), choices: ['245 + 400 = ?', '400 + ? = 245', '245 + ? = 400'], ans: 2,
          hint: T('Which number is the whole?'), right: T('Yes! ~ 400 is the whole. ~ So 400 − 245 = 155 more.'), note: 'To find a missing part, take the part we know from [the whole|the other part|zero].' },
        { kind: 'choose', claim: 'equation', fig: eqFig('400 − 245 = 155', 'طرح'), say: T('How can we check that 400 − 245 = 155?'), choices: ['155 − 245', '155 + 245', '400 + 245'], ans: 1,
          hint: T('The two parts make the whole.'), right: T('Yes! ~ 155 + 245 = 400. ~ The parts make the whole.'), note: 'Check a subtraction by [adding|subtracting again|guessing].' },
        { kind: 'mynotes', ev: null, say: T('Now write your notes. ~ Tap the missing word in each one.') }
      ] },
      { key: 'guided', groups: ['bar', 'where', 'ways', 'mistake', 'decide'], bank: [
        { group: 'ways', dim: 'flexible', claim: 'equation', screens: [
          { kind: 'choose', ev: 'guided', fig: barFig(PW([35, 48], '?')), say: T('? − 35 = 48 tells the bird story. ~ Which other equation finds the start?', 'Question mark minus 35 = 48 tells the bird story. ~ Which other equation finds the start?'),
            choices: [{ t: '48 − 35 = ?', say: T('That takes the birds away twice. ~ The start is the whole.') }, { t: '48 + 35 = ?' }, { t: '35 − 48 = ?', say: T('We cannot take 48 from 35. ~ Put the parts together.') }], ans: 1, right: T('Yes! ~ Both equations find the same start.') },
          { kind: 'choose', ev: 'guided', fig: eqFig('48 + 35 → 50 + 35 − 2'), say: T('Mateo works out 48 + 35 ~ as 50 + 35, ~ then takes away 2. ~ Does that work?'),
            choices: [{ t: 'No: add the ones first', say: T('There is more than one way. ~ Try 50 + 35, then take away 2.') }, { t: 'No: 50 is not in the story', say: T('He used 50 to make it easy, ~ then fixed it.') }, { t: 'Yes: ' + (50 + 35) + ' − 2 = ' + (50 + 35 - 2) }], ans: 2, right: T('Yes! ~ 48 + 35 = 83, ~ another way.') }
        ] },
        { group: 'ways', dim: 'flexible', claim: 'change', screens: [
          { kind: 'choose', ev: 'guided', fig: barFig(PW([245, '?'], 400)), say: T('245 + ? = 400. ~ Which is another way to find the ?', '245 + what number = 400. ~ Which is another way to find the question mark?'),
            choices: [{ t: '400 + 245 = ?', say: T('That is more than the whole. ~ The ? is a part.', 'That is more than the whole. ~ The question mark is a part.') }, { t: '245 − 400 = ?', say: T('Start with the whole, 400.') }, { t: '400 − 245 = ?' }], ans: 2, right: T('Yes! ~ The whole take away the part we know.') },
          { kind: 'choose', ev: 'guided', fig: eqFig('245 → 250 → 300 → 400'), say: T('Sofia counts up from 245 ~ to 250, ~ to 300, ~ to 400. ~ How far did she count?'),
            choices: [{ t: '250 + 300 + 400', say: T('Add the jumps, ~ not the numbers she landed on.') }, { t: (250 - 245) + ' + ' + (300 - 250) + ' + ' + (400 - 300) + ' = ' + (400 - 245) }, { t: '400 − 300 = ' + (400 - 300), say: T('That is only the last jump.') }], ans: 1, right: T('Yes! ~ 155, ~ the same as 400 − 245.') }
        ] },
        { group: 'bar', dim: 'procedure', claim: 'model', screens: [
          barTask(PW([247, '?'], 503), 'The school library had 503 books. ~ 247 were borrowed. ~ Build the bar.', { numbers: [247, 503], extra: { ev: 'guided', done: T('503 is the whole. ~ The ? is the books still there.', '503 is the whole. ~ The question mark is the books still there.') } }),
          guidedStory('bar', 'result', '-', 503, 247, 'count-error', 'How many books are still in the library?', barFig(PW([247, '?'], 503)), T('256 books. ~ We broke across the zero.'))
        ] },
        { group: 'bar', dim: 'procedure', claim: 'model', screens: [
          barTask(PW([368, 455], '?'), 'The Boulevard had 368 visitors in the morning ~ and 455 in the evening. ~ Build the bar.', { numbers: [368, 455], extra: { ev: 'guided', done: T('Two parts, ~ and the ? on the whole.', 'Two parts, ~ and the question mark on the whole.') } }),
          guidedStory('bar', 'result', '+', 368, 455, 'count-error', 'How many visitors in all?', barFig(PW([368, 455], '?')), T('823 visitors. ~ 368 + 455 = 823.'))
        ] },
        { group: 'where', dim: 'concept', claim: 'start', screens: [
          barTask(PW(['?', 26], 64), 'Some children were in the chess club. ~ 26 more joined. ~ Now there are 64. ~ Tap where the ? goes.', { place: true, extra: { ev: 'guided', done: T('Yes! ~ We know the whole, 64. ~ The start is a part.') } }),
          guidedStory('where', 'start', '-', 64, 26, 'start-unknown', 'How many children were in the club at the start?', barFig(PW(['?', 26], 64)), T('38 children. ~ 38 + 26 = 64.'))
        ] },
        { group: 'where', dim: 'concept', claim: 'start', screens: [
          barTask(PW([175, 225], '?'), T('Reem had some riyals. ~ She spent 175 at the souq. ~ She has 225 left. ~ Tap where the ? goes.', 'Reem had some riyals. ~ She spent 175 at the sook. ~ She has 225 left. ~ Tap where the question mark goes.'), { place: true, extra: { ev: 'guided', done: T('Yes! ~ The start is the whole: ~ spent and left together.') } }),
          guidedStory('where', 'start', '+', 175, 225, 'start-unknown', 'How many riyals did Reem have at the start?', barFig(PW([175, 225], '?')), T('400 riyals. ~ 175 + 225 = 400.'))
        ] },
        pick('mistake', 'start', 'Omar had some dates. ~ He sold 145. ~ 230 are left. ~ Arjun says: ~ "230 − 145 = 85." ~~ What went wrong?', ['Nothing: it is 85', 'He should add: 230 + 145 = 375', 'He should take 145 from 85'], 1, {}, { ev: 'guided', data: { n: 375, wrongN: 85 }, fig: barFig(PW([145, 230], '?')),
          hint: T('Is the start the whole, or a part?'), right: T('Right! ~ The start is the whole. ~ 230 + 145 = 375 dates.') }),
        pick('mistake', 'compare', 'Lina has 420 stickers. ~ That is 160 more than Sofia. ~ Ji-woo says: ~ "More means add. ~ Sofia has 580." ~~ What went wrong?', ['Nothing: 580', 'Add again: 740', 'Sofia has fewer: 420 − 160 = 260'], 2, {}, { ev: 'guided', data: { n: 260, wrongN: 580 }, fig: barFig(CMP(420, '?', 160), ['Lina', 'Sofia']),
          hint: T('Who has more stickers, Lina or Sofia?'), right: T('Right! ~ Lina has more, ~ so Sofia has fewer: ~ 260.') }),
        pick('mistake', 'result', 'The library had 604 books. ~ 275 were borrowed. ~ Yousef says 471 are left. ~ Mateo says 329. ~~ Who is right?', ['Yousef', 'Mateo', 'Neither'], 1, {}, { ev: 'guided', data: { n: 604 - 275, wrongN: smallerFromLarger(604, 275) }, fig: eqFig('604 − 275'),
          hint: T('Check by adding: ~ which answer plus 275 makes 604?'), right: T('Mateo is right. ~ 329 + 275 = 604. ~ Yousef took the smaller digit from the larger.') }),
        { group: 'decide', dim: 'concept', claim: 'change', screens: [
          { kind: 'choose', ev: 'guided', fig: chips([['🚇', 312, 'on the train'], ['🚶', '?', 'got off'], ['🚇', 186, 'still on']]), say: T('A Metro train had 312 people. ~ Some got off. ~ 186 stayed on. ~ What do we need to find?'),
            choices: [{ t: 'All the people', say: T('We know all the people: 312. ~ What is missing?') }, { t: 'The people who got off' }, { t: 'The people still on', say: T('We know that: 186 stayed on.') }], ans: 1, right: T('Yes! ~ 312 is the whole. ~ We need a part.') },
          guidedStory('decide', 'change', '-', 312, 186, 'keyword', 'So how many people got off?', barFig(PW(['?', 186], 312)), T('126 people got off. ~ 126 + 186 = 312.'))
        ] },
        { group: 'decide', dim: 'concept', claim: 'compare', screens: [
          { kind: 'choose', ev: 'guided', fig: chips([['🧢', 275, 'Sofia\'s class'], ['🧢', 410, 'Mateo\'s class']]), say: T('Sofia\'s class collected 275 bottle caps. ~ Mateo\'s class collected 410. ~ How many fewer did Sofia\'s class collect? ~ What do we do?'),
            choices: [{ t: '410 + 275', say: T('Nobody joins together. ~ Compare the two bars.') }, { t: '275 − 410', say: T('Start from the bigger number.') }, { t: '410 − 275' }], ans: 2, right: T('Yes! ~ Find the difference.') },
          guidedStory('decide', 'compare', '-', 410, 275, 'compare-add', 'How many fewer bottle caps?', barFig(CMP(410, 275, '?'), ['Mateo', 'Sofia']), T('135 fewer. ~ 275 + 135 = 410.'))
        ] }
      ] },
      { key: 'own', ev: 'independent', adaptive: true, groups: ['result', 'change', 'start', 'compare', 'match', 'twoways'], bank: [
        story('result', 'result', '-', 642, 358, 'count-error', T('A souq stall had 642 boxes of dates. ~ It sold 358. ~~ How many boxes are left?', 'A sook stall had 642 boxes of dates. ~ It sold 358. ~~ How many boxes are left?'), chips([['📦', 642, 'boxes'], ['🛍️', 358, 'sold']])),
        story('result', 'result', '+', 476, 389, 'count-error', '476 people visited the Boulevard on Thursday ~ and 389 on Friday. ~~ How many in all?', chips([['🎡', 476, 'Thursday'], ['🎡', 389, 'Friday']])),
        story('result', 'result', '-', 700, 436, 'count-error', 'The school library has 700 books. ~ 436 are borrowed. ~~ How many are on the shelves?', chips([['📚', 700, 'books'], ['🎒', 436, 'borrowed']])),
        support(story('result', 'result', '-', 563, 238, 'count-error', 'Let\'s use the bar. ~ 563 dates, ~ 238 sold. ~ How many are left?'), barFig(PW([238, '?'], 563))),
        microBreak(), microZero(),
        story('change', 'change', '-', 412, 245, 'keyword', 'Faisal had 245 stickers. ~ He got some more. ~ Now he has 412. ~~ How many more did he get?', chips([['⭐', 245, 'at first'], ['⭐', '?', 'more'], ['⭐', 412, 'now']])),
        story('change', 'change', '-', 63, 28, 'keyword', 'A bus had 63 people. ~ Some got off. ~ 28 are left on the bus. ~~ How many got off?', chips([['🚌', 63, 'people'], ['🚶', '?', 'got off'], ['🚌', 28, 'left']])),
        story('change', 'change', '-', 300, 135, 'keyword', 'Reem\'s class planted 135 seeds. ~ Then they planted more. ~ Now there are 300. ~~ How many more did they plant?', chips([['🌱', 135, 'at first'], ['🌱', '?', 'more'], ['🌱', 300, 'now']])),
        support(story('change', 'change', '-', 250, 120, 'keyword', 'Let\'s use the bar. ~ Omar had 120 riyals. ~ He saved some more. ~ Now he has 250. ~ How many more?'), barFig(PW([120, '?'], 250))),
        microKeyword(),
        story('start', 'start', '+', 47, 18, 'start-unknown', 'Some children were in the art club. ~ 18 left the club. ~ Now there are 47. ~~ How many were there at the start?', chips([['🎨', '?', 'at the start'], ['🚶', 18, 'left'], ['🎨', 47, 'now']])),
        story('start', 'start', '-', 600, 250, 'start-unknown', T('A shop had some boxes of ma\'amoul. ~ It got 250 more. ~ Now it has 600. ~~ How many boxes did it have at first?', 'A shop had some boxes of ma-MOOL. ~ It got 250 more. ~ Now it has 600. ~~ How many boxes did it have at first?'), chips([['📦', '?', 'at first'], ['🚚', 250, 'more came'], ['📦', 600, 'now']])),
        Object.assign(barTask(PW([145, 255], '?'), 'Daniel had some riyals. ~ He spent 145. ~ He has 255 left. ~~ Tap where the ? goes.', { place: true }), { group: 'start', claim: 'model', dim: 'concept',
          detect: function (st) { var t = tokens(st); return !t || (t.top !== '?' && t.parts.indexOf('?') < 0) ? ['slip'] : ['start-unknown']; } }),
        support(story('start', 'start', '+', 160, 85, 'start-unknown', 'Let\'s use the bar. ~ Noura had some beads. ~ She gave away 85. ~ 160 are left. ~ How many did she have?'), barFig(PW([85, 160], '?'))),
        microStart(),
        story('compare', 'compare', '-', 382, 247, 'compare-add', 'The Boulevard had 382 visitors on Sunday ~ and 247 on Monday. ~~ How many more came on Sunday?', chips([['🎡', 382, 'Sunday'], ['🎡', 247, 'Monday']])),
        story('compare', 'compare', '-', 530, 140, 'keyword', 'A Metro train carried 530 people. ~ That is 140 more than a bus. ~~ How many people did the bus carry?', chips([['🚇', 530, 'train'], ['➕', 140, 'more than the bus']])),
        story('compare', 'compare', '+', 285, 90, 'keyword', 'Lina\'s family drove 285 km. ~ That is 90 km fewer than Omar\'s family. ~~ How far did Omar\'s family drive?', chips([['🚗', 285, 'km, Lina'], ['➖', 90, 'km fewer than Omar']])),
        support(story('compare', 'compare', '-', 170, 95, 'compare-add', 'Let\'s use the bars. ~ Reem has 170 stickers. ~ Sofia has 95. ~ How many more does Reem have?'), barFig(CMP(170, 95, '?'), REEM)),
        microCompare(),
        pick('match', 'equation', 'Which story fits 245 + ? = 400?', ['Faisal had 400 stickers and got 245 more', 'Faisal had 245 stickers, got some more, and now has 400', 'Faisal had 245 stickers and gave away 400'], 1, { 0: 'start-unknown', 2: 'keyword' }, { fig: eqFig('245 + ? = 400', 'جمع') }),
        pick('match', 'equation', 'Which story fits 300 − ? = 125?', ['300 people at a park; 125 more came', '125 people at a park; then 300 went home', '300 people at a park; some went home; 125 stayed'], 2, { 0: 'keyword' }, { fig: eqFig('300 − ? = 125', 'طرح') }),
        pick('match', 'equation', 'Some birds were in a tree. ~ 35 flew away. ~ 48 are left. ~~ Which equation fits?', ['48 − 35 = ?', '? − 35 = 48', '48 − ? = 35'], 1, { 0: 'start-unknown', 2: 'start-unknown' }, { fig: chips([['🐦', '?', 'at first'], ['🕊️', 35, 'flew away'], ['🐦', 48, 'left']]) }),
        Object.assign(pick('match', 'equation', 'Let\'s use the bar. ~ Which story fits this bar?', ['Yousef had 60 riyals and got 150 more', 'Yousef had 150 riyals and got 60 more', 'Yousef had 150 riyals and spent 60'], 2, {}, { fig: barFig(PW([60, '?'], 150)) }), { support: true }),
        microMatch(),
        flexEq('-', 410, 236, 'keyword', 'Omar had 236 marbles. ~ He got some more. ~ Now he has 410. ~~ How many more did he get?', chips([['🔵', 236, 'at first'], ['🔵', '?', 'more'], ['🔵', 410, 'now']]),
          ['236 + ? = 410', '236 + 410 = ?', '410 + ? = 236'], 0, { 1: 'keyword' }),
        flexBar('+', 280, 125, 'start-unknown', 'Some people were on a Metro train. ~ 125 got off. ~ 280 are still on the train. ~~ How many were on the train at first?', chips([['🚇', '?', 'at first'], ['🚶', 125, 'got off'], ['🚇', 280, 'still on']]),
          PW([125, 280], '?'), 'start-unknown'),
        flexBar('-', 520, 365, 'compare-add', 'The school library has 520 books. ~ The art room has 365 books. ~~ How many more books does the library have?', chips([['📚', 520, 'library'], ['🎨', 365, 'art room']]),
          CMP(520, 365, '?'), 'compare-add', ['Library', 'Art room']),
        flexEq('-', 704, 358, 'count-error', 'A souq stall had 704 dates. ~ It sold 358. ~~ How many dates are left?', chips([['🌴', 704, 'dates'], ['🛍️', 358, 'sold']]),
          ['704 + 358 = ?', '704 − 358 = ?', '358 − 704 = ?'], 1, { 0: 'keyword' }),
        flexSupport(), microTwoWays()
      ] },
      { key: 'transfer', ev: 'transfer', groups: ['barstory', 'table'], bank: (function () {
        function barstory(cap, m, names, choices, ans, map) { return { group: 'barstory', claim: 'apply', dim: 'concept', kind: 'choose', say: T(cap), fig: barFig(m, names), choices: choices, ans: ans, detect: byChoice(map) }; }
        // a little table: the right answer and the tempting ones are computed from its numbers
        function table(cap, rows, a, b, how, wrongRow, k) {
          var ans = how === 'more' ? rows[a][1] - rows[b][1] : rows[a][1] + rows[b][1];
          var choices = [String(ans), String(how === 'more' ? rows[a][1] + rows[b][1] : Math.abs(rows[a][1] - rows[b][1])), String(Math.abs(rows[wrongRow[0]][1] - rows[wrongRow[1]][1]))];
          // rotate so the right answer sits at index k; the detector follows the rotation
          var tags = [null, how === 'more' ? 'compare-add' : 'keyword', 'slip'], rc = [], map = {};
          for (var i = 0; i < 3; i++) { var from = (i - k + 3) % 3; rc.push(choices[from]); if (tags[from]) map[i] = tags[from]; }
          return { group: 'table', claim: 'apply', dim: 'concept', kind: 'choose', say: T(cap), fig: chips(rows), choices: rc, ans: k, data: { n: ans }, detect: byChoice(map) };
        }
        return [
          barstory('A train in Tokyo. ~~ Which story does this bar show?', PW([320, '?'], 500), null, ['500 got on, then 320 more got on: how many in all?', '320 were on, then 500 got off: how many are left?', '500 were on the train, then 320 got off: how many stayed on?'], 2, { 0: 'keyword', 1: 'start-unknown' }),
          barstory('A market in Nairobi. ~~ Which story do these bars show?', CMP(450, 280, '?'), ['Amara', 'Mateo'], ['Amara and Mateo sold 450 and 280 mangoes: how many in all?', 'Amara sold 450 mangoes, Mateo sold 280: how many more did Amara sell?', 'Amara sold 450 mangoes, then 280 more'], 1, { 0: 'compare-add', 2: 'keyword' }),
          table('A museum in Paris. ~~ How many more visitors came on Wednesday than on Tuesday?', [['🏛️', 485, 'Monday'], ['🏛️', 312, 'Tuesday'], ['🏛️', 560, 'Wednesday']], 2, 1, 'more', [2, 0], 1),
          table('A ferry in Istanbul. ~~ How many people crossed on Saturday and Sunday together?', [['⛴️', 438, 'Friday'], ['⛴️', 275, 'Saturday'], ['⛴️', 346, 'Sunday']], 1, 2, 'both', [0, 1], 2)
        ];
      })() }
    ]
  });
})();
