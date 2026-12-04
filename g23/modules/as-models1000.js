/* Module: Regrouping within 1000 with models (as-models1000, Grade 2, 2.NBT.7, 2.NBT.9; AISR Grade 3 Unit 2 review).
   Add and subtract within 1,000 with base-ten models: compose a ten from 10 ones and a hundred from 10 tens (two trades in
   one sum), decompose a ten or a hundred to take away, break across zeros (500 − 236), add tens or hundreds in the right
   place (325 + 40), and explain each trade. add-2d covers two-digit addition and sub-1000 the Grade 3 subtraction
   strategies; this module is the Grade 2 model step between them, so its numbers, contexts and tasks are new.
   Tools: base-ten blocks that trade and break (solve tasks, builds, explore), an open number line with jumps of 100, 10
   and 1, and digit dials. The detective separates: regrouping in the wrong place (10 ones become a hundred), forgetting to
   regroup, adding hundreds to tens (325 + 40 = 725), taking the smaller digit from the larger, and not breaking across a
   zero. Contexts: visitors to the Boulevard over two evenings, bottles collected for recycling (Riyadh); train seats in
   Tokyo and trains in London for transfer. Every answer is computed and re-derived by g23/tools/validate.js. */
(function () {
  var S = G23.S;
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function words(n) { var h = Math.floor(n / 100), r = n % 100, out = []; if (h) out.push(NUM[h] + ' hundred'); if (r) out.push(r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : '')); return out.join(' ') || 'zero'; }
  function spoken(cap) {
    return cap.replace(/(^|\s)\?(?=\s*$)/, '$1what number?').replace(/(^|\s)\?(?=[\s.,]|$)/g, '$1what number')
      .replace(/=/g, ' equals ').replace(/\+/g, ' plus ').replace(/−/g, ' minus ')
      .replace(/\d+/g, function (n) { return words(+n); }).replace(/ {2,}/g, ' ').replace(/ ([.,?!])/g, '$1').trim();
  }
  function T(cap, sp) { var s = sp || spoken(cap); return s === cap ? S(cap) : S(cap, s); }
  function D(n) { return [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10]; }
  function blocks(h, t, o, extra) { return Object.assign({ skin: 'blocks', h: h, t: t, o: o }, extra || {}); }
  function put(a, b) { var x = D(a), y = D(b); return blocks(x[0] + y[0], x[1] + y[1], x[2] + y[2]); } // both numbers' blocks together
  function canon(n) { var d = D(n); return blocks(d[0], d[1], d[2]); }
  function places(n) { return n >= 100 ? ['h', 't', 'o'] : ['t', 'o']; }
  function words2(t) { return '<p class="pv-words">' + t + '</p>'; }
  function shop(list) { return '<div class="pv-shop">' + list.map(function (x) { return '<div><span class="pv-ico">' + x[0] + '</span><b>' + x[1] + '</b>' + (x[2] ? '<small>' + x[2] + '</small>' : '') + '</div>'; }).join('') + '</div>'; }
  var TRADES = { add: false, remove: false, pack: true, unpack: true };

  /* ---------- the misconception detective ---------- */
  function smallerFromLarger(a, b) { var x = D(a), y = D(b); return Math.abs(x[0] - y[0]) * 100 + Math.abs(x[1] - y[1]) * 10 + Math.abs(x[2] - y[2]); }
  function needsBreak(a, b) { return a % 10 < b % 10 || Math.floor(a / 10) % 10 < Math.floor(b / 10) % 10; }
  function hasZero(a) { return Math.floor(a / 10) % 10 === 0 || a % 10 === 0; }
  function detectAdd(a, b) {
    var x = D(a), y = D(b), H = x[0] + y[0], Tn = x[1] + y[1], O = x[2] + y[2], s = a + b;
    var noTrade = H * 100 + (Tn % 10) * 10 + O % 10, wrongPlace = O > 9 && Tn < 9 ? (H + 1) * 100 + Tn * 10 + O % 10 : -1;
    return function (v) {
      if (v === wrongPlace) return ['wrong-place'];                       // the new ten went to the hundreds
      if ((O > 9 || Tn > 9) && v === noTrade) return ['forgot-regroup'];
      if (b < 100 && v === a + b * 10) return ['mix-places'];             // 325 + 40 read as 325 + 400
      if ([1, 10, 100].indexOf(Math.abs(v - s)) >= 0) return ['slip'];
      return ['count-error'];
    };
  }
  function detectSub(a, b) {
    return function (v) {
      if (b < 100 && v === a - b * 10) return ['mix-places'];
      if (needsBreak(a, b) && v === smallerFromLarger(a, b)) return [hasZero(a) ? 'across-zero' : 'smaller-from-larger'];
      if (hasZero(a) && needsBreak(a, b)) { var d = Math.abs(v - (a - b)); if (d === 100 || d === 90 || d === 10) return ['across-zero']; }
      if ([1, 10, 100].indexOf(Math.abs(v - (a - b))) >= 0) return ['slip'];
      return ['count-error'];
    };
  }

  /* ---------- independent items ---------- */
  function solve(a, b, group, extra) {
    return Object.assign({ group: group, dim: 'procedure', claim: 'add-trade', kind: 'solve', a: a, b: b, ans: a + b, data: { a: a, b: b }, say: T('What is ' + a + ' + ' + b + '?'), detect: detectAdd(a, b) }, extra || {});
  }
  function solveSub(a, b, group, extra) {
    return Object.assign({ group: group, dim: 'procedure', claim: group === 'zero' ? 'zero' : 'sub-break', kind: 'solve', op: '-', a: a, b: b, ans: a - b, data: { a: a, b: b }, say: T('What is ' + a + ' − ' + b + '?'), detect: detectSub(a, b) }, extra || {});
  }
  function support(it, say) { it.support = true; it.say = T(say); return it; }
  function placeQ(a, op, b, extra) { // add or take away tens or hundreds: dial, with blocks to peek at
    var ans = op === '+' ? a + b : a - b;
    return Object.assign({ group: 'place', dim: 'procedure', claim: 'place', kind: 'dial', ans: ans, data: { calc: [a, op === '+' ? '+' : '-', b] }, dial: { places: places(ans) }, fig: { html: words2(a + ' ' + (op === '+' ? '+' : '−') + ' ' + b) },
      peek: { bt: canon(ans) }, peekLabel: 'Show me the answer with blocks', say: T('What is ' + a + ' ' + (op === '+' ? '+' : '−') + ' ' + b + '?'), detect: op === '+' ? detectAdd(a, b) : detectSub(a, b) }, extra || {});
  }
  function explainQ(say, fig, choices, ans, tags, extra) { // tags[i] names what a wrong choice i suggests
    return Object.assign({ group: 'explain', dim: 'concept', claim: 'explain', kind: 'choose', fig: { bt: Object.assign({ chart: true, readout: 'digits' }, fig) }, say: T(say), choices: choices, ans: ans,
      detect: function (i) { return [tags[i] || 'count-error']; } }, extra || {});
  }

  /* ---------- more than one way (the Flexible dimension): work it out with the numbers, then show it with blocks ---------- */
  // two screens, both scored: find the answer from the digits, then make the same sum or difference with the blocks
  function flexAdd(a, b) {
    var s = a + b;
    return { group: 'twoways', dim: 'flexible', claim: 'twoways', screens: [
      { kind: 'dial', ans: s, data: { calc: [a, '+', b] }, dial: { places: places(s) }, fig: { html: words2(a + ' + ' + b) }, detect: detectAdd(a, b), say: T('What is ' + a + ' + ' + b + '?') },
      { kind: 'build', bt: Object.assign(put(a, b), { readout: 'hidden', allow: TRADES }), target: s, diag: tradeDiag,
        detect: function (st) { return st && (st.o > 9 || st.t > 9) ? ['forgot-regroup'] : ['count-error']; },
        say: T('Now show it a second way. ~ Here are ' + a + ' and ' + b + ' as blocks. ~ Make the trades.'), done: T('The blocks agree: ~ ' + s + '.') }
    ] };
  }
  function flexSub(a, b) {
    var d = a - b, x = D(b), det = detectSub(a, b);
    return { group: 'twoways', dim: 'flexible', claim: 'twoways', screens: [
      { kind: 'dial', ans: d, data: { calc: [a, '-', b] }, dial: { places: places(d) }, fig: { html: words2(a + ' − ' + b) }, detect: det, say: T('What is ' + a + ' − ' + b + '?') },
      { kind: 'build', bt: Object.assign(canon(a), { readout: 'hidden', allow: { add: false, remove: true, pack: false, unpack: true } }), target: d,
        detect: function (st) { return st && st.total != null ? det(st.total) : ['count-error']; },
        say: T('Now show it a second way. ~ Here is ' + a + '. ~ Break blocks if you need to, ~ then take away ' + x[0] + ' hundreds, ' + x[1] + ' tens and ' + x[2] + ' ones.'), done: T('The blocks agree: ~ ' + d + '.') }
    ] };
  }
  function flexSupport(a, b) {
    return { group: 'twoways', dim: 'flexible', claim: 'twoways', support: true, kind: 'build', bt: Object.assign(put(a, b), { readout: 'digits', allow: TRADES }), target: a + b, diag: tradeDiag,
      detect: function (st) { return st && (st.o > 9 || st.t > 9) ? ['forgot-regroup'] : ['count-error']; },
      say: T('Here are ' + a + ' and ' + b + ' together. ~ Trade 10 ones for a ten, ~ and 10 tens for a hundred.') };
  }
  function microTwoWays() {
    return { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: { bt: blocks(3, 9, 12, { chart: true, readout: 'digits' }) }, say: T('Two ways to find 247 + 155. ~ With the numbers: ~ 12 ones, ~ 10 tens, ~ so 402. ~ With blocks: ~ make the same trades. ~ Both show 402.') },
      { kind: 'build', bt: blocks(3, 9, 12, { readout: 'digits', allow: TRADES }), target: 402, say: T('Make the trades.'), diag: tradeDiag, done: T('402! ~ The same as with the numbers.') }
    ] };
  }

  /* ---------- micro-lessons ---------- */
  var STILL_ONES = S('There are still 10 or more ones. ~ Trade 10 ones for a ten.'), STILL_TENS = S('There are still 10 or more tens. ~ Trade 10 tens for a hundred.');
  var TAKE_MORE = S('Keep going. ~ Take away 2 hundreds, 6 tens and 8 ones.');
  var BREAK_T = S('Tap break a ten.'), BREAK_H = S('Start by breaking a hundred.'), THEN_T = S('Now break one ten into ones.');
  function tradeDiag(st) { return st.o > 9 ? STILL_ONES : st.t > 9 ? STILL_TENS : null; }
  function microWrongPlace() {
    return { group: 'add', dim: 'concept', support: true, micro: true, microFor: ['wrong-place'], screens: [
      { kind: 'talk', fig: { bt: blocks(3, 7, 12, { chart: true, readout: 'digits' }) }, say: T('245 + 137 makes 12 ones. ~ 10 ones make 1 ten, ~ not 1 hundred. ~ The new ten joins the tens.') },
      { kind: 'build', bt: blocks(3, 7, 12, { readout: 'digits', allow: TRADES }), target: 382, say: T('Trade 10 ones for a ten. ~ Watch where it goes.'), diag: tradeDiag, done: T('Now there are 8 tens. ~ The hundreds did not change.') },
      { kind: 'dial', fig: { bt: canon(382) }, ans: 382, data: { calc: [245, '+', 137] }, dial: { places: ['h', 't', 'o'] }, say: T('So what is 245 + 137?') }
    ] };
  }
  function microForgot() {
    return { group: 'add', dim: 'concept', support: true, micro: true, microFor: ['forgot-regroup', 'count-error'], screens: [
      { kind: 'talk', fig: { bt: blocks(3, 11, 15, { chart: true, readout: 'digits' }) }, say: T('258 + 167 makes 15 ones and 11 tens. ~ A place can show only 9. ~ We need two trades.') },
      { kind: 'build', bt: blocks(3, 11, 15, { readout: 'digits', allow: TRADES }), target: 425, say: T('Trade the ones, ~ then trade the tens.'), diag: tradeDiag, done: T('4 hundreds, 2 tens and 5 ones.') },
      { kind: 'dial', fig: { bt: canon(425) }, ans: 425, data: { calc: [258, '+', 167] }, dial: { places: ['h', 't', 'o'] }, say: T('So what is 258 + 167?'), done: T('425! ~ Both new blocks joined the next place.') }
    ] };
  }
  function microBreak() {
    return { group: 'sub', dim: 'concept', support: true, micro: true, microFor: ['smaller-from-larger'], screens: [
      { kind: 'talk', fig: { bt: blocks(4, 6, 3, { chart: true, readout: 'live' }) }, say: T('463 − 128. ~ There are 3 ones. ~ We need to take 8. ~ 8 − 3 is a different question! ~ Break a ten.') },
      { kind: 'build', bt: blocks(4, 6, 3, { readout: 'live', allow: { add: false, remove: false, pack: false, unpack: ['t'] } }), check: function (st) { return st.t === 5 && st.o === 13; }, example: { h: 4, t: 5, o: 13 }, data: { n: 463 },
        say: T('Break one ten into 10 ones.'), diag: function () { return BREAK_T; }, done: T('13 ones. ~ Still 463.') },
      { kind: 'dial', fig: { bt: blocks(4, 5, 13, { chart: true, readout: 'digits' }) }, ans: 335, data: { calc: [463, '-', 128] }, dial: { places: ['h', 't', 'o'] }, say: T('Now take away 1 hundred, 2 tens and 8 ones. ~ What is 463 − 128?'), done: T('335! ~ Not 345.') }
    ] };
  }
  function microZero() {
    return { group: 'zero', dim: 'concept', support: true, micro: true, microFor: ['across-zero'], screens: [
      { kind: 'talk', fig: { bt: blocks(5, 0, 0, { chart: true, readout: 'live' }) }, say: T('500 has no tens and no ones. ~ Break a hundred into 10 tens. ~ Then break a ten into 10 ones.') },
      { kind: 'build', bt: blocks(5, 0, 0, { readout: 'live', allow: { add: false, remove: false, pack: false, unpack: true } }), check: function (st) { return st.h === 4 && st.t === 9 && st.o === 10; }, example: { h: 4, t: 9, o: 10 }, data: { n: 500 },
        say: T('Make 4 hundreds, 9 tens and 10 ones.'), diag: function (st) { return st.h === 5 ? BREAK_H : THEN_T; }, done: T('Still 500, ~ and now every place has some.') },
      { kind: 'dial', fig: { bt: blocks(4, 9, 10, { chart: true, readout: 'digits' }) }, ans: 264, data: { calc: [500, '-', 236] }, dial: { places: ['h', 't', 'o'] }, say: T('Take away 2 hundreds, 3 tens and 6 ones. ~ What is 500 − 236?') }
    ] };
  }
  function microPlaces() {
    return { group: 'place', dim: 'concept', support: true, micro: true, microFor: ['mix-places'], screens: [
      { kind: 'talk', fig: { bt: blocks(3, 2, 5, { chart: true, readout: 'live' }) }, say: T('325 + 40. ~ 40 is 4 tens. ~ Add them to the tens, ~ not to the hundreds.') },
      { kind: 'build', bt: blocks(3, 2, 5, { readout: 'live', allow: { add: ['t'], remove: ['t'], pack: false, unpack: false } }), target: 365, say: T('Add 4 tens to 325.'), done: T('365! ~ Not 725. ~ The hundreds stayed the same.') }
    ] };
  }
  function microExplain() {
    return { group: 'explain', dim: 'concept', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: { bt: blocks(2, 14, 3, { chart: true, readout: 'live' }) }, say: T('10 ones make 1 ten. ~ 10 tens make 1 hundred. ~ A trade changes the blocks, ~ never the total.') },
      { kind: 'build', bt: blocks(2, 14, 3, { readout: 'live', allow: TRADES }), target: 343, say: T('Make the trade. ~ Watch the total.'), diag: tradeDiag, done: T('Still 343.') }
    ] };
  }

  G23.module({
    id: 'as-models1000', title: 'Regrouping within 1000 with models', grade: '2', strand: 'Addition and subtraction', icon: '🧱', retainGroups: ['add', 'sub', 'zero'],
    claims: {
      'add-trade': 'Adds three-digit numbers, trading 10 ones for a ten and 10 tens for a hundred',
      'sub-break': 'Subtracts three-digit numbers, breaking a ten or a hundred when a place does not have enough',
      'zero': 'Subtracts across zeros with the blocks (500 − 236)',
      'place': 'Adds and takes away tens and hundreds in the right place (325 + 40)',
      'explain': 'Explains a trade with the blocks',
      'apply': 'Adds and subtracts within 1,000 in new situations',
      'twoways': 'Adds and subtracts within 1,000 two ways: with the digits and with the blocks, and the answers match'
    },
    misconceptions: {
      'wrong-place': { label: 'Regroups in the wrong place (10 ones become a hundred)', foundational: true, warmup: 'm1k-place' },
      'forgot-regroup': { label: 'Forgets to regroup when a place makes 10 or more', foundational: true, warmup: 'add-regroup' },
      'mix-places': { label: 'Adds hundreds to tens (325 + 40 = 725)', foundational: true, warmup: 'm1k-mix' },
      'smaller-from-larger': { label: 'Takes the smaller digit from the larger in each place (463 − 128 = 345)', foundational: true, warmup: 'sub-break' },
      'across-zero': { label: 'Cannot subtract across zeros (500 − 236)', foundational: true, warmup: 'sub-zero' },
      'count-error': { label: 'Errors with no clear pattern yet' }
    },
    probes: {
      'wrong-place': { confirm: [1, 2],
        screen: { kind: 'choose', fig: { bt: blocks(0, 4, 13) }, say: T('Quick question. ~ We trade 10 ones. ~ What do they become?'), choices: ['1 ten', '1 hundred', '10 tens'], ans: 0 } },
      'forgot-regroup': { confirm: [0],
        screen: { kind: 'choose', fig: { bt: blocks(3, 7, 13, { chart: true, readout: 'digits' }) }, say: T('Quick question. ~ Can the ones place show 13?'), choices: ['Yes', 'No: trade 10 ones for a ten'], ans: 1 } },
      // no clear pattern yet: does the student know what a trade is? a wrong pick points to regrouping, not a slip
      'count-error': { confirm: [1, 2], alt: { 2: 'forgot-regroup' },
        screen: { kind: 'choose', fig: { bt: blocks(3, 7, 13, { chart: true, readout: 'digits' }) }, say: T('Quick question. ~ There are 13 ones. ~ What should we do?'), choices: ['Trade 10 ones for a ten', 'Trade 10 ones for a hundred', 'Nothing'], ans: 0 } },
      'mix-places': { confirm: [1, 2],
        screen: { kind: 'choose', fig: { html: words2('325 + 40') }, say: T('Quick question. ~ In 325 + 40, ~ the 4 means 4…'), choices: ['tens', 'hundreds', 'ones'], ans: 0 } },
      'smaller-from-larger': { confirm: [0],
        screen: { kind: 'choose', fig: { bt: blocks(4, 6, 3) }, say: T('Quick question. ~ 463 − 128. ~ Can we take 8 ones from 3 ones without breaking a ten?'), choices: ['Yes: 8 take away 3 is 5', 'No: break a ten first'], ans: 1 } },
      'across-zero': { confirm: [1, 2],
        screen: { kind: 'choose', fig: { bt: blocks(5, 0, 0) }, say: T('Quick question. ~ 500 has no tens. ~ How can we get some tens?'), choices: ['Break a hundred into 10 tens', 'We can\'t, so write 0', 'Take them from the ones'], ans: 0 } }
    },
    howOptions: ['I traded in my head', 'I went place by place', 'I counted on or back', 'I just knew it'],
    warmups: {
      'm1k-place': { title: 'Where does the new ten go?', skill: 'as-models1000',
        demo: { skin: 'blocks', h: 3, t: 7, o: 12, readout: 'digits', allow: { add: false, remove: false, pack: true, unpack: true } },
        launch: 'Write 245 + 137. Say: "Omar traded 10 ones and got 472. Lina got 382. Who is right?"',
        steps: ['Show 3 hundreds, 7 tens and 12 ones.', 'Trade 10 ones: the new block is a ten, so it joins the tens. 8 tens.', 'Read 382. Ask what Omar did with the new ten.'],
        talk: ['What do 10 ones become? What do 10 tens become?', 'Why can a ten not go in the hundreds?'],
        listen: 'Listen for "10 ones make a ten, so it goes with the tens". Students who say 472 moved the ten too far.' },
      'm1k-mix': { title: '325 + 40: which place?', skill: 'as-models1000',
        demo: { skin: 'blocks', h: 3, t: 2, o: 5, readout: 'live', allow: { add: ['t', 'h'], remove: ['t', 'h'], pack: true, unpack: true } },
        launch: 'Write 325 + 40 = 725. Ask: "Reem wrote this. What do you think she did?"',
        steps: ['Show 325. Ask: is 40 four hundreds or four tens?', 'Add 4 rods: 365.', 'Compare with 325 + 400 = 725. When would 725 be right?'],
        talk: ['How can you tell which place a digit belongs to?', 'What is 618 + 30? What is 618 + 300?'],
        listen: 'Listen for students naming the place of each digit before adding.' }
    },
    fb: {
      right: [S('Yes! ~ That\'s it.'), S('You got it!'), S('Well done!')],
      tryAgain: S('Not quite. ~ Have another try.'),
      onePlace: S('Try one place at a time.'),
      reveal: S('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: S('Not this time. ~ Here is the answer. ~ Next, ~ let\'s look at it together.'),
      showMe: S('Here is one way. ~ Take a look.'),
      slip: S('That looks like a small slip. ~ Here is the answer. ~ Let\'s try another one.'),
      reversed: S('Check which digit goes in each place.'), packOnes: S('You have 10 or more ones. ~ Trade 10 ones for a ten.'), packTens: S('You have 10 or more tens. ~ Trade 10 tens for a hundred.'),
      checkH: S('Check your hundreds.'), checkT: S('Check your tens.'), checkO: S('Check your ones.'), zeroTens: S('The tens digit is zero.'), zeroOnes: S('The ones digit is zero.'),
      dialHint: S('Not quite. ~ Work through the hundreds, ~ the tens, ~ then the ones.'),
      solveHint: S('Not quite. ~ Try the blocks.'),
      'hint_wrong-place': S('10 ones make a ten. ~ Which place does it join?'),
      'hint_forgot-regroup': S('Does a place have 10 or more? ~ Make a trade.'),
      'hint_mix-places': S('Check which place each digit belongs to.'),
      'hint_smaller-from-larger': S('Is there enough in each place to take away?'),
      'hint_across-zero': S('There are no tens. ~ Break a hundred first.'),
      switchAsk: S('Yes! ~ Now show it a different way. ~ Pick a tool you did not use.'),
      switchAskTool: S('Yes! ~ You did it in your head. ~ Now show it with the blocks or the number line.'),
      switchDifferent: S('That is the same kind of way. ~ Try a different tool.'),
      switchLand: S('Use the tool to reach the answer, ~ then check.'),
      switchDone: S('Two different ways, ~ and both give the same answer!'),
      howAsk: S('You did it without a tool! ~ How did you work it out?'),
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
        { kind: 'choose', predict: true, fig: { html: shop([['🌃', '278', 'Thursday evening'], ['🌃', '145', 'Friday evening']]) },
          say: T('278 people visited the Boulevard on Thursday evening. ~ 145 came on Friday evening. ~~ About how many visitors is that?'),
          choices: ['about 300', 'about 400', 'about 500'], after: T('Let\'s find out exactly with blocks.') }
      ] },
      { key: 'explore', screens: [
        { kind: 'explore', bt: Object.assign(put(278, 145), { readout: 'digits', allow: TRADES }),
          say: T('Here are both evenings together: ~ 3 hundreds, 11 tens and 13 ones. ~ Can every place show 9 or less?'),
          goal: function (st) { return st.o < 10 && st.t < 10; }, goalSay: T('Two trades! ~ 10 ones made a ten, ~ and 10 tens made a hundred. ~ 423 visitors.') }
      ] },
      { key: 'discover', screens: [
        { kind: 'choose', ev: 'visual', claim: 'add-trade', fig: { bt: blocks(3, 12, 3, { chart: true, readout: 'digits' }) }, say: T('After trading the ones, ~ there are 12 tens. ~ What can we do?'),
          choices: ['Trade 10 tens for a hundred', 'Write 12 in the tens', 'Trade 10 tens for a one'], ans: 0, hint: T('A place can show only 9.'), right: T('Yes! ~ 10 tens make a hundred.'), note: 'Ten tens make [a hundred|a ten|a thousand].' },
        { kind: 'build', ev: 'visual', claim: 'sub-break', bt: blocks(5, 2, 4, { readout: 'live', allow: { add: false, remove: true, pack: false, unpack: true } }), target: 524 - 268,
          say: T('The recycling club collected 524 bottles. ~ 268 went to the factory. ~ Take them away.'), diag: function (st) { return st.total > 524 - 268 ? TAKE_MORE : null; }, done: T('You broke a ten and a hundred. ~ 256 bottles are left.') },
        { kind: 'choose', ev: 'visual', claim: 'explain', fig: { bt: put(123, 456) }, say: T('Always, sometimes, or never? ~ Adding two 3-digit numbers needs a trade.'),
          choices: ['Always', 'Sometimes', 'Never'], ans: 1, hint: T('Try 123 + 456. ~ Is any place 10 or more?'), right: T('Sometimes! ~ Only when a place makes 10 or more.'), note: 'We trade only when a place has [10 or more|less than 10|a zero].' }
      ] },
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'build', claim: 'add-trade', bt: Object.assign(put(167, 258), { readout: 'digits', allow: TRADES }), target: 167 + 258,
          say: T('This is 167 + 258. ~ Make every place show 9 or less.'), diag: tradeDiag, done: T('167 + 258 = 425.'), note: 'A new ten joins the [tens|hundreds|ones].' },
        { kind: 'build', claim: 'zero', bt: blocks(5, 0, 0, { readout: 'live', allow: { add: false, remove: false, pack: false, unpack: true } }), check: function (st) { return st.total === 500 && st.t >= 3 && st.o >= 6; }, example: { h: 4, t: 9, o: 10 }, data: { n: 500 },
          say: T('500 bottles. ~ We want to take away 236. ~ Get enough tens and ones first.'), diag: function (st) { return st.t === 0 ? BREAK_H : THEN_T; }, done: T('You broke a hundred, ~ then a ten. ~ Still 500.'), note: 'To subtract from 500, break a hundred, then [a ten|a one|nothing].' },
        { kind: 'mynotes', ev: null, say: T('Now write your notes. ~ Tap the missing word in each one.') }
      ] },
      { key: 'guided', groups: ['add', 'sub', 'mistake'], bank: [
        { group: 'add', dim: 'procedure', claim: 'add-trade', screens: [solve(367, 258, 'add', { ev: 'guided', tools: ['blocks'], ask: false, say: T('Use the blocks. ~ Make both trades. ~ What is 367 + 258?') })] },
        { group: 'add', dim: 'flexible', claim: 'add-trade', screens: [solve(486, 235, 'add', { ev: 'guided', dim: 'flexible', switch: true, ask: false, plainSay: T('What is 486 + 235?'), say: T('Solve 486 + 235 with the blocks or the number line. ~ Then show it a second way.') })] },
        { group: 'sub', dim: 'procedure', claim: 'sub-break', screens: [solveSub(642, 375, 'sub', { ev: 'guided', tools: ['blocks'], ask: false, say: T('Use the blocks. ~ Break what you need. ~ What is 642 − 375?') })] },
        { group: 'sub', dim: 'procedure', claim: 'zero', screens: [solveSub(605, 287, 'zero', { ev: 'guided', tools: ['blocks'], ask: false, say: T('Use the blocks. ~ There are no tens. ~ What is 605 − 287?') })] },
        { group: 'mistake', dim: 'concept', claim: 'explain', screens: [
          { kind: 'choose', ev: 'guided', fig: { bt: blocks(3, 7, 12, { chart: true, readout: 'digits' }) }, say: T('Omar says 245 + 137 = 472. ~ Lina says 382. ~~ Who is right?'), choices: ['Omar', 'Lina', 'Neither'], ans: 1, data: { n: 245 + 137, wrongN: 472 }, hint: T('10 ones make a new ten. ~ Which place gets it?'), right: T('Lina is right.') },
          { kind: 'choose', ev: 'guided', say: T('Where should Omar put the new ten?'), choices: ['With the tens', 'With the hundreds', 'With the ones'], ans: 0, hint: T('What do 10 ones make?'), right: T('Yes! ~ 10 ones make a ten, ~ so it joins the tens.') }
        ] },
        { group: 'mistake', dim: 'concept', claim: 'zero', screens: [
          { kind: 'choose', ev: 'guided', fig: { bt: blocks(3, 0, 0, { chart: true, readout: 'live' }) }, say: T('Yousef says 300 − 125 = 225. ~ Reem says 175. ~~ Who is right?'), choices: ['Yousef', 'Reem', 'Neither'], ans: 1, data: { n: 300 - 125, wrongN: smallerFromLarger(300, 125) }, hint: T('Check: ~ does the answer + 125 make 300?'), right: T('Reem is right. ~ 175 + 125 = 300.') },
          { kind: 'choose', ev: 'guided', say: T('What should Yousef do first?'), choices: ['Break a hundred into 10 tens', 'Take 0 from 5', 'Add 125'], ans: 0, hint: T('There are no tens or ones in 300.'), right: T('Yes! ~ Break a hundred, ~ then a ten.') }
        ] }
      ] },
      { key: 'own', ev: 'independent', adaptive: true, groups: ['add', 'sub', 'zero', 'place', 'explain', 'twoways'], bank: [
        solve(258, 167, 'add'), solve(346, 227, 'add'), solve(475, 138, 'add'), solve(529, 284, 'add'),
        support(solve(263, 158, 'add'), 'Let\'s use a tool together. ~ What is 263 + 158? ~ Try the blocks.'), microWrongPlace(), microForgot(),
        solveSub(463, 128, 'sub'), solveSub(642, 375, 'sub'), solveSub(734, 281, 'sub'), solveSub(851, 326, 'sub'),
        support(solveSub(542, 317, 'sub'), 'Let\'s use a tool together. ~ What is 542 − 317? ~ Try the blocks.'), microBreak(),
        solveSub(500, 236, 'zero'), solveSub(702, 348, 'zero'), solveSub(800, 457, 'zero'), solveSub(405, 178, 'zero'),
        support(solveSub(300, 145, 'zero'), 'Let\'s use a tool together. ~ What is 300 − 145? ~ Break a hundred first.'), microZero(),
        placeQ(325, '+', 40), placeQ(452, '+', 300), placeQ(680, '-', 20), placeQ(247, '+', 60),
        placeQ(518, '+', 30, { support: true, peek: null, fig: { bt: blocks(5, 1, 8, { chart: true, readout: 'live' }) }, say: T('Here is 518. ~ Add 3 tens. ~ What is 518 + 30?') }), microPlaces(),
        explainQ('There are 11 tens. ~ What should we do?', blocks(3, 11, 5), ['Trade 10 tens for a hundred', 'Trade 10 tens for a one', 'Write 11 in the tens'], 0, { 1: 'wrong-place', 2: 'forgot-regroup' }),
        explainQ('We trade 10 ones. ~ Where does the new block go?', blocks(2, 4, 13), ['In the hundreds', 'In the tens', 'In the ones'], 1, { 0: 'wrong-place', 2: 'forgot-regroup' }),
        explainQ('To take 8 ones from 3 ones, ~ what do we break?', blocks(4, 6, 3), ['A hundred', 'Nothing: 8 − 3 = 5', 'A ten'], 2, { 0: 'wrong-place', 1: 'smaller-from-larger' }),
        explainQ('Which is the same as 4 hundreds?', blocks(4, 0, 0), ['3 hundreds and 10 tens', '3 hundreds and 10 ones', '40 ones'], 0, { 1: 'wrong-place', 2: 'across-zero' }),
        explainQ('Let\'s look at the blocks. ~ There are 14 ones. ~ What should we do?', blocks(1, 6, 14), ['Trade 10 ones for a ten', 'Trade 10 ones for a hundred', 'Take some away'], 0, { 1: 'wrong-place', 2: 'forgot-regroup' }, { support: true }), microExplain(),
        flexAdd(346, 227), flexAdd(475, 138), flexSub(642, 375), flexSub(503, 268), flexSupport(268, 147), microTwoWays()
      ] },
      { key: 'transfer', ev: 'transfer', groups: ['missing', 'compare'], bank: [
        solveSub(700, 438, 'missing', { claim: 'apply', fig: { html: shop([['♻️', '700', 'bottles to collect'], ['🧴', '438', 'collected so far']]) }, say: T('The recycling club wants to collect 700 bottles. ~ They have 438. ~~ How many more do they need?') }),
        solveSub(600, 384, 'missing', { claim: 'apply', fig: { html: shop([['🚄', '600', 'seats'], ['🧑', '384', 'seats taken']]) }, say: T('A fast train in Tokyo has 600 seats. ~ 384 are taken. ~~ How many seats are empty?') }),
        { group: 'compare', claim: 'apply', kind: 'choose', fig: { html: shop([['🅰️', '248 + 175', 'Team A'], ['🅱️', '409', 'Team B']]) }, say: T('Team A collected 248 + 175 bottles. ~ Team B collected 409. ~~ Which team collected more?'),
          choices: ['Team A', 'Team B', 'The same'], ans: 248 + 175 > 409 ? 0 : 248 + 175 < 409 ? 1 : 2, data: { aVal: 248 + 175, bVal: 409 }, detect: function (i) { return i === 1 ? ['forgot-regroup'] : ['count-error']; } },
        { group: 'compare', claim: 'apply', kind: 'choose', fig: { html: shop([['🚆', '356 − 128', 'Train 1'], ['🚆', '230', 'Train 2']]) }, say: T('In London, ~ Train 1 had 356 people and 128 got off. ~ Train 2 has 230 people. ~~ Which train has more people now?'),
          choices: ['Train 1', 'Train 2', 'The same'], ans: 356 - 128 > 230 ? 0 : 356 - 128 < 230 ? 1 : 2, data: { aVal: 356 - 128, bVal: 230 }, detect: function (i) { return i === 0 ? ['smaller-from-larger'] : ['count-error']; } }
      ] }
    ]
  });
})();
