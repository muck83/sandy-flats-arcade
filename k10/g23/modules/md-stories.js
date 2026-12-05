/* Module: Multiplication and division stories (md-stories, Grade 3, 3.OA.3 with 3.OA.8 two-step problems), built for
   AISR Grade 3 Unit 3 ("Relating multiplication to division").
   Representations: the bar model (C4, g23/bar.js) and equal groups and arrays (C1, g23/arrays.js), faded to words and an
   equation with "?" for the unknown. The unknown appears in every position: the total (4 × 6 = ?), the size of each group
   (4 × ? = 24, sharing) and the number of groups (? × 4 = 24, how many groups), with equal groups, arrays and measures
   (litres, kilograms, metres, riyals).
   The detective separates: choosing the operation from a key word or the numbers in order, putting the unknown in the
   wrong place (multiplying the total when it should be divided), reading 5 × 3 as 5 + 3, stopping after the first step
   of a two-step problem, and fact errors.
   Contexts: a family kashta (desert camping), Riyadh Metro and museum tickets, a date farm, courtyard tiles and majlis
   cushions; transfer in London, Istanbul, Melbourne and Nairobi.
   Every answer is computed from its own numbers and g23/tools/validate.js re-derives it: products as repeated addition
   ({ calc }), quotients as { total, per }. Figures are made lazily (the html getter) so the module also loads in node. */
(function () {
  var S = G23.S;
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function words(n) { var h = Math.floor(n / 100), r = n % 100, out = []; if (h) out.push(NUM[h] + ' hundred'); if (r) out.push(r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : '')); return out.join(' ') || 'zero'; }
  // the spoken form: numbers in words, signs read aloud, a "?" in an equation read as "what number"
  function speak(s) {
    return s.replace(/\?(?=\s*[×÷+−=])/g, 'what number').replace(/([×÷+−=]\s*)\?/g, '$1what number')
      .replace(/(^|\s)\?(?=\s|$)/g, '$1question mark')
      .replace(/×/g, 'times').replace(/÷/g, 'divided by').replace(/−/g, 'minus').replace(/\+/g, 'plus').replace(/=/g, 'equals')
      .replace(/\d+/g, function (n) { return words(+n); });
  }
  function T(cap, sp) { if (cap.indexOf('¦') >= 0) return cap; var s = sp || speak(cap); return s === cap ? S(cap) : S(cap, s); } // an S() line passes through

  /* ---------- figures (made when shown, so nothing here needs the browser at load time) ---------- */
  function lazy(make) { return { get html() { return typeof window.G23Fig !== 'undefined' ? make(window.G23Fig) : ''; } }; }
  function barFig(model) { return lazy(function (F) { return F.bar ? F.bar(model) : ''; }); }
  function groupsFig(g, s, opts) { return lazy(function (F) { return F.groups ? F.groups(g, s, opts) : ''; }); }
  function arrayFig(r, c, opts) { return lazy(function (F) { return F.array ? F.array(r, c, opts) : ''; }); }
  function chips(list) { return { html: '<div class="pv-shop">' + list.map(function (x) { return '<div><span class="pv-ico">' + x[0] + '</span><b>' + x[1] + '</b>' + (x[2] ? '<small>' + x[2] + '</small>' : '') + '</div>'; }).join('') + '</div>' }; }
  function eqFig(text, ar) { return { html: '<p class="pv-words">' + text + (ar ? '<br><small lang="ar" dir="rtl" style="font-size:18px;color:#6b7280">' + ar + '</small>' : '') + '</p>' }; }
  function equalBar(n, v, unknown, whole) { var parts = []; for (var i = 0; i < n; i++) parts.push(i === 0 ? { v: unknown === 'part' ? '?' : v } : {}); return { type: 'equal', parts: parts, whole: unknown === 'whole' ? '?' : whole }; }

  /* ---------- arithmetic, never typed by hand ---------- */
  function rep(s, g) { var out = [s]; for (var i = 1; i < g; i++) out.push('+', s); return out; } // g × s as s + s + … (validate re-adds it)
  function calc(list) { return list.slice(1).reduce(function (acc, x, i, arr) { return i % 2 ? acc : (arr[i] === '+' ? acc + arr[i + 1] : acc - arr[i + 1]); }, list[0]); }
  function near(v, a) { var d = Math.abs(v - a); return d === 1 || d === 10; }

  /* ---------- the detective: what a wrong answer might mean (a hypothesis that a follow-up question tests) ---------- */
  function detMult(g, s) {
    return function (v) {
      if (v === g + s) return ['times-as-plus'];
      if (v === Math.abs(g - s) || (Math.max(g, s) % Math.min(g, s) === 0 && v === Math.max(g, s) / Math.min(g, s))) return ['keyword'];
      if (near(v, g * s)) return ['slip'];
      return ['fact-error'];
    };
  }
  function detDiv(total, k) {
    return function (v) {
      if (v === total * k) return ['unknown-place'];
      if (v === total + k || v === total - k) return ['keyword'];
      if (near(v, total / k)) return ['slip'];
      return ['fact-error'];
    };
  }
  function byChoice(map) { return function (i) { return map[i] ? [map[i]] : ['slip']; }; }

  /* ---------- item helpers ---------- */
  var claimOf = { groups: 'mult-groups', arrays: 'arrays', share: 'share', howmany: 'howmany', twostep: 'twostep' };
  // g groups of s: the total is unknown
  function mult(group, g, s, cap, fig, extra) {
    return Object.assign({ group: group, dim: 'procedure', claim: claimOf[group], kind: 'dial', ans: g * s, data: { calc: rep(s, g) }, dial: { places: ['t', 'o'] }, fig: fig || null, say: T(cap), detect: detMult(g, s) }, extra || {});
  }
  // a total split into k: the size of each group (sharing) or the number of groups (how many groups) is unknown
  function divide(group, total, k, cap, fig, extra) {
    // a hundreds column when multiplying the numbers would pass 99, so the unknown-place answer (total × k) can be entered and seen
    return Object.assign({ group: group, dim: 'procedure', claim: claimOf[group], kind: 'dial', ans: total / k, data: { total: total, per: k }, dial: { places: total * k > 99 ? ['h', 't', 'o'] : ['t', 'o'] }, fig: fig || null, say: T(cap), detect: detDiv(total, k) }, extra || {});
  }
  function support(item, fig) { item.support = true; item.fig = fig; return item; }
  // a two-step story: first = [g, s] for g × s, then op and c (the second step); after: 'then' (product then ±c), 'from' (c − product), 'plus' (c + product), 'share' (product ÷ c)
  function twoStep(g, s, how, c, cap, fig, extra) {
    var p = g * s, ans, data;
    if (how === 'then-minus') { ans = p - c; data = { calc: rep(s, g).concat(['-', c]) }; }
    else if (how === 'from') { ans = c - p; data = { calc: [c, '-'].concat(rep(s, g).map(function (x) { return x === '+' ? '-' : x; })) }; }
    else if (how === 'plus') { ans = c + p; data = { calc: [c, '+'].concat(rep(s, g)) }; }
    else { ans = p / c; data = { total: calc(rep(s, g)), per: c }; }
    var allAdd = g + s + c;
    return Object.assign({ group: 'twostep', dim: 'procedure', claim: 'twostep', kind: 'dial', ans: ans, data: data, dial: { places: ['t', 'o'] }, fig: fig || null, say: T(cap),
      detect: function (v) {
        if (v === p) return ['one-step-only'];
        if (how === 'from' && v === c - s) return ['one-step-only'];
        if (v === allAdd) return ['keyword'];
        var plusFirst = g + s, alt = how === 'then-minus' ? plusFirst - c : how === 'from' ? c - plusFirst : how === 'plus' ? c + plusFirst : plusFirst / c;
        if (v === alt) return ['times-as-plus'];
        if (near(v, ans)) return ['slip'];
        return ['fact-error'];
      } }, extra || {});
  }
  function pick(group, claim, cap, choices, ans, map, extra) { return Object.assign({ group: group, dim: 'concept', claim: claim, kind: 'choose', say: T(cap), choices: choices, ans: ans, detect: byChoice(map) }, extra || {}); }
  function eqs(b, total) { return ['? × ' + b + ' = ' + total, total + ' × ' + b + ' = ?', total + ' + ' + b + ' = ?']; } // choice 0 is the right equation shape for "how many groups"

  /* ---------- micro-lessons, one per misconception ---------- */
  function microPlus() {
    return { group: 'groups', dim: 'concept', support: true, micro: true, microFor: ['times-as-plus'], screens: [
      { kind: 'talk', fig: groupsFig(4, 6), say: T('4 bags with 6 dates in each. ~ 4 × 6 means 4 groups of 6: ~ 6 + 6 + 6 + 6 = 24. ~ Not 4 + 6.') },
      { kind: 'dial', fig: groupsFig(3, 5), ans: 15, data: { calc: rep(5, 3) }, dial: { places: ['t', 'o'] }, say: T('3 groups of 5. ~ What is 3 × 5?'), done: T('15! ~ 5 + 5 + 5. ~ Three groups, not 3 + 5.', 'Fifteen! ~ Five plus five plus five. ~ Three groups, not three plus five.') }
    ] };
  }
  function microFacts() {
    return { group: 'arrays', dim: 'concept', support: true, micro: true, microFor: ['fact-error'], screens: [
      { kind: 'talk', fig: arrayFig(6, 7), say: T('6 rows of 7 palm trees. ~ Count by 7s, one row at a time: ~ 7, 14, 21, 28, 35, 42.') },
      { kind: 'dial', fig: arrayFig(4, 8), ans: 32, data: { calc: rep(8, 4) }, dial: { places: ['t', 'o'] }, say: T('4 rows of 8. ~ Count by 8s. ~ How many?'), done: T('32! ~ 8, 16, 24, 32.') }
    ] };
  }
  function microKeyword() {
    return { group: 'share', dim: 'concept', support: true, micro: true, microFor: ['keyword'], screens: [
      { kind: 'talk', fig: barFig(equalBar(4, null, 'part', 28)), say: T('"Each" does not always mean times. ~ 28 dates shared by 4 friends: ~ we know the total. ~ 4 × ? = 28, ~ so each friend gets 7.') },
      { kind: 'dial', fig: barFig(equalBar(3, null, 'part', 24)), ans: 8, data: { total: 24, per: 3 }, dial: { places: ['t', 'o'] }, say: T('24 riyals shared by 3 children. ~ 3 × ? = 24. ~ How many riyals each?'), done: T('8 riyals each. ~ We pictured the story, not one word.') }
    ] };
  }
  function microUnknown() {
    return { group: 'howmany', dim: 'concept', support: true, micro: true, microFor: ['unknown-place'], screens: [
      { kind: 'talk', fig: groupsFig(6, 4), say: T('24 dates, 4 in each bag. ~ We know the total and the size of a bag. ~ The ? is the number of bags: ~ ? × 4 = 24. ~ 6 bags.') },
      { kind: 'dial', fig: eqFig('? × 5 = 30', 'قسمة'), ans: 6, data: { total: 30, per: 5 }, dial: { places: ['t', 'o'] }, say: T('30 litres of water in 5 litre jugs. ~ ? × 5 = 30. ~ How many jugs?'), done: T('6 jugs. ~ 6 × 5 = 30, so 30 ÷ 5 = 6.') }
    ] };
  }
  function microTwo() {
    return { group: 'twostep', dim: 'concept', support: true, micro: true, microFor: ['one-step-only'], screens: [
      { kind: 'talk', fig: eqFig('3 × 6 = 18 → 18 − 4 = 14'), say: T('Some stories have two steps. ~ Step 1: 3 packs of 6 juice boxes is 18. ~ Step 2: she drinks 4, ~ so 18 − 4 = 14. ~ Always ask: am I finished?') },
      (function () { var sc = twoStep(4, 5, 'then-minus', 6, '4 boxes of 5 pens. ~ 6 pens are given away. ~ Do both steps. ~ How many pens are left?', eqFig('4 × 5 = ? → ? − 6 = ?', 'ضرب')); delete sc.group; delete sc.claim; delete sc.detect; sc.done = T('14 pens. ~ 20 first, ~ then 20 − 6.'); return sc; })()
    ] };
  }

  /* ---------- more than one way (the Flexible dimension): one story, two equations from the same fact family ---------- */
  var FX = { group: 'twoways', dim: 'flexible', claim: 'two-ways' };
  function rot(list, k) { k = k % list.length; return list.slice(k).concat(list.slice(0, k)); }
  // base[0] is the right pair; map names what each wrong pair suggests
  function pairPick(base, map, k, fig) {
    var ch = rot(base, k);
    return Object.assign({}, FX, { kind: 'choose', fig: fig || null, say: T('Now show the same story a second way. ~~ Which two equations both fit it?'), choices: ch, ans: ch.indexOf(base[0]),
      detect: function (i) { return [map[base.indexOf(ch[i])] || 'slip']; } });
  }
  function flexMult(g, s, cap, fig, k) {
    return Object.assign({}, FX, { screens: [
      mult('twoways', g, s, cap, fig, FX),
      pairPick([g + ' × ' + s + ' = ? and ' + s + ' × ' + g + ' = ?', g + ' + ' + s + ' = ? and ' + s + ' + ' + g + ' = ?', g + ' × ' + s + ' = ? and ' + g + ' ÷ ' + s + ' = ?'], { 1: 'times-as-plus', 2: 'keyword' }, k, fig)
    ] });
  }
  function flexShare(total, n, cap, fig, k) {
    return Object.assign({}, FX, { screens: [
      divide('twoways', total, n, cap, fig, FX),
      pairPick([n + ' × ? = ' + total + ' and ' + total + ' ÷ ' + n + ' = ?', total + ' × ' + n + ' = ? and ' + total + ' ÷ ' + n + ' = ?', total + ' + ' + n + ' = ? and ' + total + ' − ' + n + ' = ?'], { 1: 'unknown-place', 2: 'keyword' }, k, fig)
    ] });
  }
  function flexBar(g, s, cap, k) { // build the bar, then pick the two equations that fit the same story
    var ex = { type: 'equal', parts: [], unknown: 'whole' }; for (var i = 0; i < g; i++) ex.parts.push({ v: s });
    var hint = { n: T('Make ' + g + ' equal parts.'), v: T('Write ' + s + ' in a part.'), q: T('Put ? on the total.', 'Put the question mark on the total.') };
    return Object.assign({}, FX, { screens: [
      { kind: 'tool', tool: 'bar', cfg: { type: 'equal', max: Math.max(30, g * s) }, check: function (st) { return st.n === g && st.parts[0].v === s && st.unknown === 'whole'; }, example: ex,
        diag: function (st) { return st.n !== g ? hint.n : st.parts[0].v !== s ? hint.v : hint.q; },
        detect: function (st) { if (!st || !st.parts) return ['slip']; if (st.n === s && st.parts[0] && st.parts[0].v === g) return ['slip']; if (st.n === g && st.parts[0] && st.parts[0].v === s) return ['unknown-place']; return ['keyword']; },
        say: T(cap + ' ~ Show it with a bar: ~ ' + g + ' equal parts of ' + s + ', ~ and ? on the total.') },
      pairPick([g + ' × ' + s + ' = ? and ' + s + ' × ' + g + ' = ?', g + ' + ' + s + ' = ? and ' + s + ' + ' + g + ' = ?', g + ' × ' + s + ' = ? and ' + g + ' ÷ ' + s + ' = ?'], { 1: 'times-as-plus', 2: 'keyword' }, k, barFig(equalBar(g, s, 'whole')))
    ] });
  }

  G23.module({
    id: 'md-stories', title: 'Multiplication and division stories', grade: '3', strand: 'Multiplication and division', icon: '🎟️', retainGroups: ['groups', 'share', 'howmany'],
    claims: {
      'mult-groups': 'Solves equal-group stories by multiplying, including measures (litres, metres, riyals)',
      'arrays': 'Solves array stories (rows and columns), finding the total or a missing side',
      'share': 'Solves sharing stories where the size of each group is unknown (4 × ? = 28)',
      'howmany': 'Solves stories where the number of groups is unknown (? × 5 = 40)',
      'equation': 'Writes an equation with a symbol (?) for the unknown number',
      'model': 'Shows a story with a bar model or equal groups',
      'twostep': 'Solves two-step stories with the four operations',
      'apply': 'Uses multiplication and division to decide things in new situations',
      'two-ways': 'Matches one story to more than one equation from the same fact family (4 × ? = 28 and 28 ÷ 4 = ?)'
    },
    misconceptions: {
      'keyword': { label: 'Chooses the operation from a key word ("each", "in all") or uses the numbers in order', foundational: true, warmup: 'md-story-picture' },
      'unknown-place': { label: 'Puts the unknown in the wrong place: multiplies the total when the groups or group size is unknown', foundational: true, warmup: 'md-where-unknown' },
      'times-as-plus': { label: 'Reads 5 × 3 as 5 + 3 (adds the numbers instead of making equal groups)', foundational: true, warmup: 'mds-groups-of' },
      'one-step-only': { label: 'Solves only the first step of a two-step story', warmup: 'md-two-step' },
      'fact-error': { label: 'Multiplication fact errors, no clear pattern yet' }
    },
    probes: {
      'keyword': { confirm: [0], alt: { 2: 'unknown-place' },
        screen: { kind: 'choose', fig: chips([['💵', 20, 'riyals in all'], ['🎟️', 5, 'riyals each']]), say: T('Quick question. ~ Sofia has 20 riyals in all. ~ Tickets cost 5 riyals each. ~ How many tickets can she buy? ~ Which fits?'), choices: ['20 + 5 = ?', '? × 5 = 20', '20 × 5 = ?'], ans: 1 } },
      'unknown-place': { confirm: [1], alt: { 2: 'keyword' },
        screen: { kind: 'choose', fig: chips([['🌴', 24, 'dates'], ['🛍️', 4, 'in each bag']]), say: T('Quick question. ~ 24 dates, ~ 4 in each bag. ~ What is the ? in this story?'), choices: ['The number of bags', 'The total number of dates', '"Each" means times, so 24 × 4'], ans: 0 } },
      'times-as-plus': { confirm: [0],
        screen: { kind: 'choose', fig: groupsFig(5, 3), say: T('Quick question. ~ Which matches 5 × 3?'), choices: ['5 + 3', '3 + 3 + 3 + 3 + 3', '5 − 3'], ans: 1 } },
      'one-step-only': { confirm: [0],
        screen: { kind: 'choose', fig: chips([['🧃', '3 × 4', 'juice boxes'], ['😋', 2, 'drunk']]), say: T('Quick question. ~ Lina buys 3 packs of 4 juice boxes. ~ She drinks 2. ~ Omar says 12 are left. ~ Is he finished?'), choices: ['Yes: 12 is the answer', 'No: 12 is only the first step'], ans: 1 } },
      'fact-error': { confirm: [0], alt: { 2: 'times-as-plus' },
        screen: { kind: 'choose', say: T('Quick question. ~ What is 6 × 4?'), choices: ['20', '24', '10'], ans: 1 } }
    },
    howOptions: ['I counted by groups', 'I used a fact I know', 'I drew the groups in my head', 'I just knew it'],
    warmups: {
      'md-story-picture': { title: 'Does "each" always mean times?', skill: 'md-stories',
        demo: { skin: 'blocks', o: 12, readout: 'live' },
        launch: 'Read two stories: "Each bag holds 4 dates. 3 bags. How many dates?" and "12 dates, 4 in each bag. How many bags?" Ask: "Both say each. Are they both times?"',
        steps: ['Vote, then act out both stories with 12 cubes on the board.', 'Story 1: make 3 groups of 4 (3 × 4 = 12). Story 2: start with 12 and pull out 4s (12 ÷ 4 = 3).', 'Write both equations with a ? where the unknown is: 3 × 4 = ? and ? × 4 = 12.'],
        talk: ['What did you picture before you chose times or divide?', 'Make up a story with "each" that needs dividing.'],
        listen: 'Listen for students describing the groups ("we know the total") rather than naming a word. Students who say "each means times" are choosing from key words.' },
      'md-where-unknown': { title: 'Where does the ? go?', skill: 'md-stories',
        demo: { skin: 'blocks', o: 20, readout: 'live' },
        launch: 'Say: "Omar has 20 riyals. Tickets cost 5 riyals each. How many tickets?" Write three equations: 20 × 5 = ?, ? × 5 = 20, 5 × 20 = ?. Which one fits?',
        steps: ['Ask what we know: the total (20) and the size of each group (5).', 'Group the 20 cubes in 5s. Count the groups: 4.', 'Write ? × 5 = 20, so 20 ÷ 5 = 4. Check: 20 × 5 = 100 tickets would be far too many.'],
        talk: ['How can you tell whether the total is known?', 'Why is 100 tickets not sensible?'],
        listen: 'Listen for "we already know the total, so we divide". Students who multiply 20 × 5 put the unknown on the total.' },
      'mds-groups-of': { title: '5 × 3: five and three, or five threes?', skill: 'md-stories',
        demo: { skin: 'blocks', o: 15, readout: 'live' },
        launch: 'Write 5 × 3. Ask: "Arjun says it is 8. Reem says 15. Who is right?"',
        steps: ['Vote, then build 5 groups of 3 cubes on the board.', 'Count by 3s together: 3, 6, 9, 12, 15.', 'Write 3 + 3 + 3 + 3 + 3 = 15 next to 5 × 3 = 15, and 5 + 3 = 8 beside it to compare.'],
        talk: ['What does the × sign ask us to make?', 'When would 5 + 3 be right?'],
        listen: 'Listen for "5 groups of 3". Students who say 8 read the times sign as plus.' },
      'md-two-step': { title: 'Am I finished?', skill: 'md-stories',
        demo: { skin: 'blocks', o: 18, readout: 'live' },
        launch: 'Tell the story: "Lina buys 3 packs of 6 juice boxes. She drinks 4. How many are left?" Ask: "What do we find first? What next?"',
        steps: ['Draw a bar model: 3 equal parts of 6, then take 4 away.', 'Solve the first step (18). Ask: does 18 answer the question?', 'Do the second step (14) and check that it makes sense.'],
        talk: ['How do you know a story has two steps?', 'Make up a two-step story about our school trip.'],
        listen: 'Listen for students rereading the question after the first step.' }
    },
    fb: {
      right: [S('Yes! ~ That\'s it.'), S('You got it!'), S('Well done!')],
      tryAgain: S('Not quite. ~ Have another try.'),
      onePlace: S('Try one step at a time.'),
      reveal: S('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: S('Not this time. ~ Here is the answer. ~ Next, ~ let\'s look at it together.'),
      showMe: S('Here is one way. ~ Take a look.'),
      slip: S('That looks like a small slip. ~ Here is the answer. ~ Let\'s try another one.'),
      reversed: S('Check the digits.'), packOnes: S('Check the ones.'), packTens: S('Check the tens.'),
      checkH: S('Check the hundreds.'), checkT: S('Check the tens.'), checkO: S('Check the ones.'), zeroTens: S('The tens digit is zero.'), zeroOnes: S('The ones digit is zero.'),
      dialHint: S('Not quite. ~ Picture the groups. ~ Do we know the total, ~ or do we need to find it?'),
      solveHint: S('Not quite. ~ Picture the groups, ~ then try again.'),
      'hint_keyword': S('Picture the story, ~ not one word. ~ Do we know the total?'),
      'hint_unknown-place': S('We already know the total. ~ What is missing: ~ the groups, ~ or the size of each group?'),
      'hint_times-as-plus': S('Times means equal groups. ~ Add the group again and again.'),
      'hint_one-step-only': S('Is that the end of the story? ~ There is one more step.'),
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
        { kind: 'choose', predict: true, fig: chips([['🌴', 24, 'dates'], ['🛍️', 4, 'in each bag']]),
          say: T('Reem is packing dates for a kashta, ~ a desert camping trip. ~ 24 dates, ~ 4 in each bag. ~~ Which finds how many bags?', 'Reem is packing dates for a KASH-ta, ~ a desert camping trip. ~ twenty-four dates, ~ four in each bag. ~~ Which finds how many bags?'),
          choices: ['24 × 4', '24 ÷ 4', '24 + 4'], after: T('Let\'s find out with a picture.') }
      ] },
      { key: 'explore', screens: [
        { kind: 'tool', tool: 'bar', cfg: { type: 'equal', max: 30 }, claim: 'model',
          say: T('Metro tickets cost 4 riyals each. ~ Faisal\'s family buys 6. ~ Make 6 equal parts. ~ Write 4 in a part. ~ Put ? on the total.'),
          goal: function (st) { return st.n === 6 && st.parts[0].v === 4 && st.unknown === 'whole'; }, example: { type: 'equal', parts: [{ v: 4 }, { v: 4 }, { v: 4 }, { v: 4 }, { v: 4 }, { v: 4 }], unknown: 'whole' },
          goalSay: T('6 equal parts of 4. ~ 6 × 4 = 24 riyals for the tickets.') }
      ] },
      { key: 'discover', screens: [
        { kind: 'choose', predict: true, fig: chips([['🌴', 24, 'dates'], ['🛍️', 4, 'in each bag']]), say: T('Back to Reem. ~ How many bags of 4 can she fill with 24 dates?'), choices: ['4 bags', '6 bags', '20 bags'], after: T('Make the bags and see.') },
        { kind: 'tool', tool: 'groups', cfg: { mode: 'group', total: 24, size: 4 }, claim: 'howmany',
          say: T('Make bags of 4 dates ~ until no dates are left.'), goal: function (st) { return st.groups === 6 && st.leftover === 0; }, example: { groups: 6 },
          goalSay: T('6 bags! ~ 6 × 4 = 24, ~ so 24 ÷ 4 = 6. ~ We knew the total, ~ so we divided.') },
        { kind: 'choose', ev: 'visual', claim: 'equation', fig: barFig(equalBar(6, 4, null, 24)), say: T('6 bags of 4 is 24. ~ Which equation tells Reem\'s story?'), choices: ['? × 4 = 24', '24 × 4 = ?', '24 + 4 = ?'], ans: 0,
          hint: T('Which number did Reem not know?'), right: T('Yes! ~ The ? is the number of bags.'), note: 'The ? stands for the number we [do not know|know best|add on].' },
        { kind: 'choose', ev: 'visual', claim: 'equation', say: T('Always, sometimes, or never? ~ The word "each" means multiply.'), choices: ['Always', 'Sometimes', 'Never'], ans: 1,
          hint: T('Think of Reem: ~ 4 in each bag, ~ and we divided.'), right: T('Sometimes! ~ "6 tickets, 4 riyals each" is times. ~ "24 dates, 4 in each bag" is divide. ~ Picture the story, not the word.'),
          note: 'Key words can trick us. Picture the [story|biggest number|last word] first.' }
      ] },
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'tool', tool: 'bar', cfg: { type: 'equal', max: 20 }, claim: 'model', note: 'Number of groups × size of each group = [the total|the difference|one group].',
          say: T('3 water jugs hold 5 litres each. ~ Build the bar: ~ 3 parts of 5, ~ and ? on the total.'), goal: function (st) { return st.n === 3 && st.parts[0].v === 5 && st.unknown === 'whole'; },
          example: { type: 'equal', parts: [{ v: 5 }, { v: 5 }, { v: 5 }], unknown: 'whole' }, goalSay: T('3 × 5 = 15 litres. ~ Groups times size gives the total.') },
        { kind: 'choose', claim: 'equation', fig: groupsFig(3, 6, { plates: true }), say: T('Omar puts 18 crayons in 3 boxes, ~ the same in each. ~ Which equation fits?'), choices: ['3 × ? = 18', '3 × 18 = ?', '18 + 3 = ?'], ans: 0,
          hint: T('Do we know the total?'), right: T('Yes! ~ We know the total, 18. ~ 3 × ? = 18, ~ so 18 ÷ 3 = 6 in each box.'), note: 'When we know the total, we find the missing number by [dividing|adding|multiplying the total].' },
        { kind: 'choose', claim: 'twostep', fig: chips([['📦', 3, 'packs'], ['💧', 6, 'in a pack'], ['🤝', 4, 'given away']]), say: T('Lina buys 3 packs of 6 bottles of water. ~ She gives 4 to friends. ~ What do we find first?'), choices: ['3 × 6: the bottles she bought', '6 − 4', '3 + 6 + 4'], ans: 0,
          hint: T('How many bottles did she have before she gave any away?'), right: T('Yes! ~ 18 bottles first. ~ Then 18 − 4 = 14.'), note: 'In a two-step story, use the first answer in the [second step|title|first step again].' },
        { kind: 'mynotes', ev: null, say: T('Now write your notes. ~ Tap the missing word in each one.') }
      ] },
      { key: 'guided', groups: ['build', 'unknown', 'ways', 'mistake', 'twostep'], bank: [
        { group: 'ways', dim: 'flexible', claim: 'equation', screens: [
          { kind: 'choose', ev: 'guided', fig: groupsFig(6, 4), say: T('6 bags of 4 make 24: ~ ? × 4 = 24. ~ Which is another way to write it?'),
            choices: [{ t: '24 ÷ 4 = ?' }, { t: '24 × 4 = ?', say: T('That makes far more than 24. ~ We already know the total.') }, { t: '4 + ? = 24', say: T('That is one bag and some more. ~ Think of all the bags.') }], ans: 0, right: T('Yes! ~ ? × 4 = 24 and 24 ÷ 4 = ? ask the same question.') },
          { kind: 'choose', ev: 'guided', fig: eqFig('42 ÷ 6 = 7', 'قسمة'), say: T('Yousef worked out 42 ÷ 6 = 7 ~ by using a times fact. ~ Which fact did he use?'),
            choices: [{ t: '6 × 7 = 42' }, { t: '42 − 6 = 36', say: T('That takes away just one 6. ~ Which times fact makes 42?') }, { t: '6 + 7 = 13', say: T('Adding does not make 42. ~ How many 6s make 42?') }], ans: 0, right: T('Yes! ~ 6 × 7 = 42, ~ so 42 ÷ 6 = 7.') }
        ] },
        { group: 'ways', dim: 'flexible', claim: 'equation', screens: [
          { kind: 'choose', ev: 'guided', fig: arrayFig(3, 9), say: T('3 rows of 9 tiles make 27: ~ 3 × 9 = 27. ~ Which division goes with it?'),
            choices: [{ t: '27 ÷ 3 = 9' }, { t: '27 × 3 = 81', say: T('That makes far more tiles. ~ Start with the total, 27, and split it.') }, { t: '27 − 9 = 18', say: T('That takes away one row. ~ Split all 27 into 3 rows.') }], ans: 0, right: T('Yes! ~ 27 tiles in 3 rows is 9 in each row.') },
          { kind: 'choose', ev: 'guided', fig: eqFig('? × 8 = 40'), say: T('Ji-woo has to solve ? × 8 = 40. ~ Which way works?'),
            choices: [{ t: 'Count by 8s to 40' }, { t: 'Work out 40 × 8', say: T('That would be 320. ~ The total is only 40.') }, { t: 'Work out 40 + 8', say: T('Adding makes more than 40. ~ How many 8s make 40?') }], ans: 0, right: T('Yes! ~ 8, 16, 24, 32, 40: ~ five 8s. ~ So 40 ÷ 8 = 5.') }
        ] },
        { group: 'build', dim: 'procedure', claim: 'model', screens: [
          { kind: 'tool', ev: 'guided', tool: 'bar', cfg: { type: 'equal', max: 25 }, say: T('5 tents at the kashta. ~ 4 people sleep in each tent. ~ Build the bar.', 'Five tents at the KASH-ta. ~ Four people sleep in each tent. ~ Build the bar.'),
            goal: function (st) { return st.n === 5 && st.parts[0].v === 4 && st.unknown === 'whole'; }, example: { type: 'equal', parts: [{ v: 4 }, { v: 4 }, { v: 4 }, { v: 4 }, { v: 4 }], unknown: 'whole' }, goalSay: T('5 parts of 4, ~ and ? on the total.') },
          mult('build', 5, 4, 'How many people sleep in the tents?', barFig(equalBar(5, 4, 'whole')), { ev: 'guided', diag: (function () { var p = T('That adds 5 and 4. ~ We need 5 groups of 4.'), o = T('Count by 4s: ~ one 4 for each tent.'); return function (v) { return v === 9 ? p : o; }; })(), done: T('20 people. ~ 5 × 4 = 20.') })
        ] },
        { group: 'build', dim: 'procedure', claim: 'model', screens: [
          { kind: 'tool', ev: 'guided', tool: 'bar', cfg: { type: 'equal', max: 30 }, say: T('Each jug holds 3 litres. ~ The family takes 7 jugs. ~ Build the bar.'),
            goal: function (st) { return st.n === 7 && st.parts[0].v === 3 && st.unknown === 'whole'; }, example: { type: 'equal', parts: [{ v: 3 }, { v: 3 }, { v: 3 }, { v: 3 }, { v: 3 }, { v: 3 }, { v: 3 }], unknown: 'whole' }, goalSay: T('7 parts of 3, ~ and ? on the total.') },
          mult('build', 7, 3, 'How many litres of water?', barFig(equalBar(7, 3, 'whole')), { ev: 'guided', diag: (function () { var p = T('That adds 7 and 3. ~ We need 7 groups of 3.'), o = T('Count by 3s: ~ one 3 for each jug.'); return function (v) { return v === 10 ? p : o; }; })(), done: T('21 litres. ~ 7 × 3 = 21.') })
        ] },
        { group: 'unknown', dim: 'concept', claim: 'equation', screens: [
          { kind: 'choose', ev: 'guided', fig: chips([['💵', 35, 'riyals'], ['🎟️', 5, 'riyals each']]), say: T('Sofia has 35 riyals. ~ Museum tickets cost 5 riyals each. ~ How many tickets? ~ Which equation fits?'),
            choices: [{ t: '? × 5 = 35' }, { t: '35 × 5 = ?', say: T('That would be 175 tickets! ~ We already know the total: 35 riyals.') }, { t: '35 − 5 = ?', say: T('That is only one ticket taken away. ~ Picture groups of 5 riyals.') }], ans: 0, right: T('Yes! ~ The ? is the number of tickets.') },
          divide('unknown', 35, 5, 'How many tickets can Sofia buy?', eqFig('? × 5 = 35'), { ev: 'guided', diag: (function () { var m = T('We know the total. ~ How many 5s make 35?'); return function () { return m; }; })(), done: T('7 tickets. ~ 7 × 5 = 35.') })
        ] },
        { group: 'unknown', dim: 'concept', claim: 'equation', screens: [
          { kind: 'choose', ev: 'guided', fig: arrayFig(4, 8), say: T('32 students stand in 4 equal rows. ~ How many in each row? ~ Which equation fits?'),
            choices: [{ t: '4 × ? = 32' }, { t: '4 × 32 = ?', say: T('That is far more than 32 students! ~ We already know the total.') }, { t: '32 + 4 = ?', say: T('Adding makes more students. ~ Picture 4 equal rows.') }], ans: 0, right: T('Yes! ~ The ? is the number in each row.') },
          divide('unknown', 32, 4, 'How many students in each row?', eqFig('4 × ? = 32'), { ev: 'guided', diag: (function () { var m = T('4 rows of what make 32?'); return function () { return m; }; })(), done: T('8 in each row. ~ 4 × 8 = 32.') })
        ] },
        pick('mistake', 'mult-groups', T('Arjun says: ~ "4 plates of 6 kubba. ~ 6 + 4 = 10 kubba." ~~ What went wrong?', 'Arjun says: ~ "four plates of six KOOB-ba. ~ six plus four is ten KOOB-ba." ~~ What went wrong?'), ['He added: it is 4 × 6 = 24', 'Nothing: it is 10', 'He should divide: 6 ÷ 4'], 0, {}, { ev: 'guided', data: { n: 24, wrongN: 10 }, fig: groupsFig(4, 6, { plates: true }),
          hint: T('Look at the plates. ~ How many groups of 6?'), right: T('Right! ~ 4 plates of 6 is 6 + 6 + 6 + 6, ~ which is 24.') }),
        pick('mistake', 'howmany', 'Noura says: ~ "30 kilograms of rice ~ in 5 kilogram bags. ~ 30 × 5 = 150 bags." ~~ What went wrong?', ['She multiplied: it is 30 ÷ 5 = 6 bags', 'Nothing: 150 bags', 'She should add: 35 bags'], 0, {}, { ev: 'guided', data: { n: 6, wrongN: 150 }, fig: chips([['🍚', 30, 'kg of rice'], ['🛍️', 5, 'kg in each bag']]),
          hint: T('Is 150 bags sensible for 30 kilograms?'), right: T('Right! ~ We know the total, 30. ~ ? × 5 = 30, ~ so 6 bags.') }),
        { group: 'twostep', dim: 'procedure', claim: 'twostep', screens: [
          { kind: 'choose', ev: 'guided', fig: chips([['📦', 4, 'packs'], ['✏️', 6, 'in a pack'], ['🎁', 5, 'given away']]), say: T('Daniel buys 4 packs of 6 pencils. ~ He gives away 5. ~ What do we find first?'),
            choices: [{ t: '4 × 6: the pencils he bought' }, { t: '6 − 5', say: T('That uses only one pack. ~ How many pencils did he buy?') }, { t: '4 + 6 + 5', say: T('Adding every number does not fit the story. ~ Start with the packs.') }], ans: 0, right: T('Yes! ~ 24 pencils first.') },
          twoStep(4, 6, 'then-minus', 5, 'Now the second step. ~ How many pencils are left?', eqFig('4 × 6 = 24 → 24 − 5 = ?'), { ev: 'guided', diag: (function () { var o = T('24 is only the first step. ~ He gave 5 away.'), x = T('Start from 24 pencils, ~ then take away 5.'); return function (v) { return v === 24 ? o : x; }; })(), done: T('19 pencils left.') })
        ] },
        { group: 'twostep', dim: 'procedure', claim: 'twostep', screens: [
          { kind: 'choose', ev: 'guided', fig: chips([['🛍️', 3, 'bags'], ['🍊', 8, 'in a bag'], ['🧒', 6, 'friends']]), say: T('Amara has 3 bags of 8 oranges. ~ She shares them equally with 6 friends. ~ What do we find first?'),
            choices: [{ t: '3 × 8: all the oranges' }, { t: '8 ÷ 6', say: T('That shares only one bag. ~ How many oranges are there in all?') }, { t: '3 + 8 + 6', say: T('Adding every number does not fit the story. ~ Start with the bags.') }], ans: 0, right: T('Yes! ~ 24 oranges first.') },
          twoStep(3, 8, 'share', 6, 'Now share them. ~ How many oranges does each friend get?', eqFig('3 × 8 = 24 → 24 ÷ 6 = ?'), { ev: 'guided', diag: (function () { var o = T('24 is all the oranges. ~ Now share them among 6.'), x = T('6 × ? = 24.'); return function (v) { return v === 24 ? o : x; }; })(), done: T('4 oranges each.') })
        ] }
      ] },
      { key: 'own', ev: 'independent', adaptive: true, groups: ['groups', 'arrays', 'share', 'howmany', 'twostep', 'twoways'], bank: [
        mult('groups', 6, 4, 'Faisal\'s family buys 6 Metro tickets. ~ Each costs 4 riyals. ~~ How many riyals in all?', chips([['🎟️', 6, 'tickets'], ['💵', 4, 'riyals each']])),
        mult('groups', 7, 3, T('There are 7 tents at the kashta. ~ 3 people sleep in each. ~~ How many people?', 'There are seven tents at the KASH-ta. ~ Three people sleep in each. ~~ How many people?'), chips([['⛺', 7, 'tents'], ['🧍', 3, 'in each']])),
        mult('groups', 9, 2, 'Each bottle holds 2 litres of water. ~ The family packs 9 bottles. ~~ How many litres?', chips([['🧴', 9, 'bottles'], ['💧', 2, 'litres each']])),
        support(mult('groups', 5, 6, 'Let\'s picture it. ~ 5 bags with 6 dates in each. ~ Count by 6s. ~ How many dates?'), groupsFig(5, 6)),
        microPlus(),
        mult('arrays', 6, 7, 'A date farm has 6 rows of palm trees. ~ Each row has 7 trees. ~~ How many trees?', chips([['🌴', 6, 'rows'], ['🌴', 7, 'in a row']])),
        mult('arrays', 4, 9, T('Majlis cushions are set out in 4 rows of 9. ~~ How many cushions?', 'MAJ-lis cushions are set out in four rows of nine. ~~ How many cushions?'), chips([['🛋️', 4, 'rows'], ['🛋️', 9, 'in a row']])),
        divide('arrays', 48, 6, 'The courtyard has 48 tiles ~ in 6 equal rows. ~~ How many tiles in each row?', chips([['🟫', 48, 'tiles'], ['↔️', 6, 'rows']])),
        support(mult('arrays', 3, 6, 'Let\'s picture it. ~ An egg tray has 3 rows of 6. ~ How many eggs?'), arrayFig(3, 6)),
        microFacts(),
        divide('share', 28, 4, 'Noura shares 28 dates equally ~ among 4 friends. ~~ How many dates does each friend get?', chips([['🌴', 28, 'dates'], ['🧒', 4, 'friends']])),
        divide('share', 30, 5, 'A 30 metre rope is cut into 5 equal pieces ~ for the tents. ~~ How long is each piece, in metres?', chips([['🪢', 30, 'metres'], ['✂️', 5, 'equal pieces']])),
        divide('share', 45, 5, '45 riyals is shared equally ~ by 5 children. ~~ How many riyals does each child get?', chips([['💵', 45, 'riyals'], ['🧒', 5, 'children']])),
        support(divide('share', 18, 3, 'Let\'s picture it. ~ 18 crayons go into 3 boxes, ~ the same in each. ~ How many in each box?'), groupsFig(3, 6, { plates: true })),
        microKeyword(),
        divide('howmany', 40, 5, 'Tickets cost 5 riyals each. ~ Omar has 40 riyals. ~~ How many tickets can he buy?', chips([['💵', 40, 'riyals'], ['🎟️', 5, 'riyals each']])),
        divide('howmany', 36, 4, 'The family has 36 litres of water ~ in 4 litre jugs. ~~ How many jugs?', chips([['💧', 36, 'litres'], ['🫙', 4, 'litres each']])),
        divide('howmany', 56, 8, 'A minibus holds 8 children. ~ 56 children go to the museum. ~~ How many minibuses?', chips([['🧒', 56, 'children'], ['🚐', 8, 'in each']])),
        pick('howmany', 'equation', '9 kilograms of rice ~ in bags of 3 kilograms. ~~ Which equation finds the number of bags?', eqs(3, 9), 0, { 1: 'unknown-place', 2: 'keyword' }, { dim: 'procedure' }),
        support(divide('howmany', 20, 4, 'Let\'s picture it. ~ 20 dates, ~ 4 in each bag. ~ Count the bags. ~ How many bags?'), groupsFig(5, 4)),
        microUnknown(),
        twoStep(3, 6, 'then-minus', 4, 'Lina buys 3 packs of 6 juice boxes. ~ She drinks 4. ~~ How many are left?', chips([['📦', 3, 'packs'], ['🧃', 6, 'in a pack'], ['😋', 4, 'drunk']])),
        twoStep(4, 7, 'from', 50, 'Daniel has 50 riyals. ~ He buys 4 tickets at 7 riyals each. ~~ How many riyals are left?', chips([['💵', 50, 'riyals'], ['🎟️', 4, 'tickets'], ['💵', 7, 'riyals each']])),
        twoStep(2, 12, 'share', 6, 'The class has 2 boxes of 12 markers. ~ They share them equally among 6 tables. ~~ How many markers for each table?', chips([['📦', 2, 'boxes'], ['🖍️', 12, 'in a box'], ['🪑', 6, 'tables']])),
        twoStep(3, 5, 'plus', 15, 'Sofia has 15 stickers. ~ She gets 3 packs of 5 more. ~~ How many stickers now?', chips([['⭐', 15, 'stickers'], ['📦', 3, 'packs'], ['⭐', 5, 'in a pack']])),
        support(twoStep(4, 5, 'then-minus', 3, 'Two steps. ~ Yousef has 4 bags of 5 apples. ~ He eats 3. ~ First, how many apples? ~ Then take away 3. ~ How many are left?'), groupsFig(4, 5)),
        microTwo(),
        flexShare(28, 4, 'Noura shares 28 dates equally ~ among 4 friends. ~~ How many dates does each friend get?', chips([['🌴', 28, 'dates'], ['🧒', 4, 'friends']]), 0),
        flexMult(6, 4, 'Faisal\'s family buys 6 Metro tickets. ~ Each costs 4 riyals. ~~ How many riyals in all?', chips([['🎟️', 6, 'tickets'], ['💵', 4, 'riyals each']]), 1),
        flexBar(5, 3, 'Each jug holds 3 litres. ~ The family takes 5 jugs.', 2),
        flexShare(36, 9, 'A 36 metre rope is cut into 9 equal pieces. ~~ How long is each piece, in metres?', chips([['🪢', 36, 'metres'], ['✂️', 9, 'equal pieces']]), 2),
        support(divide('twoways', 24, 3, 'Let\'s picture it. ~ 24 riyals shared by 3 children. ~ 3 × ? = 24 ~ and 24 ÷ 3 = ? ~ tell the same story. ~ How many riyals each?', null, FX), barFig(equalBar(3, null, 'part', 24))),
        { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
          { kind: 'talk', fig: barFig(equalBar(4, 7, null, 28)), say: T('One story, ~ two equations. ~ 28 dates shared by 4 friends. ~ As a multiplication: ~ 4 × ? = 28. ~ As a division: ~ 28 ÷ 4 = ?. ~ Both find 7.') },
          { kind: 'choose', fig: chips([['🌴', 30, 'dates'], ['🛍️', 5, 'in each bag']]), say: T('30 dates, ~ 5 in each bag. ~ ? × 5 = 30 fits. ~ Which other equation fits too?'), choices: ['30 ÷ 5 = ?', '30 × 5 = ?', '30 + 5 = ?'], ans: 0,
            hint: T('We know the total, 30.'), right: T('Yes! ~ ? × 5 = 30 and 30 ÷ 5 = ? ~ tell the same story.') }
        ] }
      ] },
      { key: 'transfer', ev: 'transfer', groups: ['enough', 'story'], bank: (function () {
        function enough(cap, rows, per, need, icon) {
          var seats = rows * per, ok = seats >= need, diff = Math.abs(seats - need);
          var right = ok ? 'Yes: ' + seats + ' seats, ' + diff + ' spare' : 'No: ' + seats + ' seats, ' + diff + ' too few';
          var plus = (rows + per < need ? 'No' : 'Yes') + ': only ' + (rows + per) + ' seats';
          var bigNum = ok ? 'No: ' + need + ' is more than ' + per : 'Yes: there are ' + need + ' seats';
          return { group: 'enough', claim: 'apply', dim: 'concept', kind: 'choose', say: T(cap), fig: chips([[icon, rows, 'rows'], ['💺', per, 'seats in a row'], ['🧒', need, 'people']]), choices: [plus, right, bigNum], ans: 1, data: { n: seats }, detect: byChoice({ 0: 'times-as-plus', 2: ok ? 'keyword' : 'slip' }) };
        }
        function story(cap, choices, ans, map) { return { group: 'story', claim: 'equation', dim: 'concept', kind: 'choose', say: T(cap), choices: choices, ans: ans, detect: byChoice(map) }; }
        return [
          enough('A theatre in London has 7 rows of 8 seats. ~ 60 children come to a show. ~~ Is there a seat for everyone?', 7, 8, 60, '🎭'),
          enough('A ferry in Istanbul has 9 rows of 5 seats. ~ 40 people are waiting. ~~ Can everyone sit down?', 9, 5, 40, '⛴️'),
          story('A tram in Melbourne. ~~ Which story fits 6 × ? = 42?', ['42 people share 6 tram cars equally', '6 tram cars with 42 people in each', '42 people ride, then 6 get off'], 0, { 1: 'unknown-place', 2: 'keyword' }),
          story('A market in Nairobi. ~~ Which story fits 35 ÷ 7 = ?', ['35 kg of beans in 7 kg sacks: how many sacks?', '7 sacks with 35 kg of beans in each', '35 kg of beans and 7 kg more'], 0, { 1: 'unknown-place', 2: 'keyword' })
        ];
      })() }
    ]
  });
})();
