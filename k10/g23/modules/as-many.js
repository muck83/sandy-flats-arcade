/* Module: Adding a list of numbers (as-many, Grade 2, 2.NBT.6; also G3 adding three or four numbers).
   Add three or four two-digit numbers, choosing an order that makes friendly tens (23 + 7, 18 + 12), and keep every
   new ten when the ones from several numbers are put together.
   Tools: base-ten blocks with every number's tens and ones put together, so the trades are visible (20 ones become
   2 tens), blocks to peek at, and digit dials. The detective separates: losing a regrouped ten when the ones of several
   numbers make 10 or more, losing one of the numbers, and believing the numbers must be added in the order given.
   Contexts: books read by four classes in reading week at AISR (Riyadh); a garden in Kenya, a flower bed in Seoul and a
   bakery in Lisbon for transfer. Every answer is computed from the list and re-derived by g23/tools/validate.js. */
(function () {
  var S = G23.S;
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function words(n) { var h = Math.floor(n / 100), r = n % 100, out = []; if (h) out.push(NUM[h] + ' hundred'); if (r) out.push(r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : '')); return out.join(' ') || 'zero'; }
  function spoken(cap) {
    return cap.replace(/(^|\s)\?(?=\s*$)/, '$1what number?').replace(/(^|\s)\?(?=[\s.,]|$)/g, '$1what number')
      .replace(/(\d) m\b/g, '$1 meters').replace(/=/g, ' equals ').replace(/\+/g, ' plus ').replace(/−/g, ' minus ')
      .replace(/\d+/g, function (n) { return words(+n); }).replace(/ {2,}/g, ' ').replace(/ ([.,?!])/g, '$1').trim();
  }
  function T(cap, sp) { var s = sp || spoken(cap); return s === cap ? S(cap) : S(cap, s); }
  function sum(l) { return l.reduce(function (a, b) { return a + b; }, 0); }
  function tensOf(l) { return l.reduce(function (a, b) { return a + Math.floor(b / 10); }, 0); }
  function onesOf(l) { return l.reduce(function (a, b) { return a + b % 10; }, 0); }
  function plus(l) { return l.join(' + '); }
  function calcOf(l) { var c = [l[0]]; for (var i = 1; i < l.length; i++) c.push('+', l[i]); return c; }
  function places(n) { return n >= 100 ? ['h', 't', 'o'] : ['t', 'o']; }
  // every number's tens and ones put together, before any trade
  function together(l) { return { skin: 'blocks', t: tensOf(l), o: onesOf(l) }; }
  function words2(t) { return '<p class="pv-words">' + t + '</p>'; }
  function shop(list) { return '<div class="pv-shop">' + list.map(function (x) { return '<div><span class="pv-ico">' + x[0] + '</span><b>' + x[1] + '</b>' + (x[2] ? '<small>' + x[2] + '</small>' : '') + '</div>'; }).join('') + '</div>'; }
  function shape(sides, unit) { // a field or bed with its side lengths (no total printed)
    var pos = sides.length === 4 ? ['top:-4px;left:50%;transform:translate(-50%,-100%)', 'right:-8px;top:50%;transform:translate(100%,-50%)', 'bottom:-4px;left:50%;transform:translate(-50%,100%)', 'left:-8px;top:50%;transform:translate(-100%,-50%)']
      : ['top:-4px;left:50%;transform:translate(-50%,-100%)', 'right:-8px;top:60%;transform:translate(100%,-50%)', 'left:-8px;top:60%;transform:translate(-100%,-50%)'];
    var body = sides.length === 4 ? 'width:210px;height:120px;background:#D9EBCF;border:4px solid var(--green);border-radius:6px' : 'width:220px;height:140px;background:#F6DCE4;clip-path:polygon(50% 0,100% 100%,0 100%)';
    return '<div role="img" aria-label="A shape with its side lengths" style="display:flex;justify-content:center;padding:44px 90px"><div style="position:relative;' + (sides.length === 4 ? '' : 'width:220px;height:140px') + '"><div style="' + body + '"></div>' +
      sides.map(function (s, i) { return '<b style="position:absolute;' + pos[i] + ';font-size:22px;white-space:nowrap;background:var(--paper);border:2px solid var(--line);border-radius:10px;padding:2px 8px">' + s + ' ' + unit + '</b>'; }).join('') + '</div></div>';
  }

  /* ---------- the misconception detective ---------- */
  function detectList(l) {
    var s = sum(l), lost = tensOf(l) * 10 + onesOf(l) % 10;
    return function (v) {
      for (var i = 0; i < l.length; i++) if (v === s - l[i]) return ['lose-addend'];
      if (onesOf(l) >= 10 && (v === lost || v === s - 10 || v === s - 20)) return ['lose-ten'];
      if (Math.abs(v - s) === 1 || (onesOf(l) < 10 && Math.abs(v - s) === 10)) return ['slip'];
      return ['count-error'];
    };
  }
  function add(group, l, say, extra) {
    var s = sum(l);
    return Object.assign({ group: group, dim: 'procedure', claim: onesOf(l) >= 10 ? 'regroup' : 'add', kind: 'dial', ans: s, data: { calc: calcOf(l) }, dial: { places: places(s) }, fig: { html: words2(plus(l)) },
      peek: { bt: together(l) }, peekLabel: 'Show me with blocks', say: T(say || ('What is ' + plus(l) + '?')), detect: detectList(l) }, extra || {});
  }
  function supportList(group, l, say) { var it = add(group, l); it.support = true; delete it.peek; it.fig = { bt: Object.assign(together(l), { chart: true, readout: 'digits' }) }; it.say = T(say); return it; }
  // which two numbers make a friendly ten? (the pair whose ones add to 10)
  function friendly(l, k, extra) {
    var pairs = [[0, 1], [0, 2], [1, 2]], right = -1, ch = [], i;
    pairs.forEach(function (p, j) { if ((l[p[0]] + l[p[1]]) % 10 === 0) right = j; });
    var opts = pairs.map(function (p) { return l[p[0]] + ' and ' + l[p[1]]; });
    for (i = 0; i < 3; i++) ch.push(opts[(i - k + 3 + right) % 3]);
    return Object.assign({ group: 'friendly', dim: 'flexible', claim: 'friendly', kind: 'choose', fig: { html: words2(plus(l)) }, say: T(plus(l) + '. ~ Which two numbers would you add first?'), choices: ch, ans: k % 3,
      detect: function (i) { return ch[i] === opts[0] ? ['order-only'] : ['count-error']; } }, extra || {});
  }
  function sameQ(a, b, extra) { // does a different order give the same total?
    return Object.assign({ group: 'friendly', dim: 'concept', claim: 'order', kind: 'choose', fig: { html: words2(plus(a) + ' &nbsp; ? &nbsp; ' + plus(b)) }, say: T('Does ' + plus(a) + ' give the same total as ' + plus(b) + '?'),
      choices: ['Yes, the same total', 'No, a different total'], ans: sum(a) === sum(b) ? 0 : 1, detect: function () { return ['order-only']; } }, extra || {});
  }
  function buildQ(l, extra) {
    var s = sum(l);
    return Object.assign({ group: 'build', dim: 'procedure', claim: 'regroup', kind: 'build', bt: Object.assign(together(l), { readout: 'toggle', allow: { add: false, remove: false, pack: true, unpack: true } }), target: s,
      say: T('Here are ' + plus(l) + ' as blocks. ~ Make the trades, ~ so every place shows 9 or less.'), detect: function (st) { return st && (st.o > 9 || st.t > 9) ? ['lose-ten'] : ['count-error']; } }, extra || {});
  }

  /* ---------- more than one way (the Flexible dimension): add the list, then show it with blocks or a friendly order ---------- */
  // two screens, both scored: find the total one way, then show or recognise it a second way
  function bare(it) { var o = {}; for (var k in it) if (['group', 'dim', 'claim', 'support', 'peek', 'peekLabel'].indexOf(k) < 0) o[k] = it[k]; return o; }
  function flexBlocks(l) { // add in your head, then make the trades with the blocks
    var b = bare(buildQ(l)); b.bt = Object.assign(together(l), { readout: 'hidden', allow: { add: false, remove: false, pack: true, unpack: true } });
    b.say = T('Now show it a second way. ~ Here are ' + plus(l) + ' as blocks. ~ Make the trades.'); b.done = T('The blocks agree: ~ ' + sum(l) + '.');
    return { group: 'twoways', dim: 'flexible', claim: 'twoways', screens: [bare(add('x', l)), b] };
  }
  function flexFriendly(l, k) { // add in order, then find the friendly ten that makes it easier
    var f = bare(friendly(l, k)); f.say = T('Now think of a second way. ~ Which two numbers make a friendly ten to add first?');
    return { group: 'twoways', dim: 'flexible', claim: 'twoways', screens: [bare(add('x', l)), f] };
  }
  function flexSupport(l) { var it = supportList('twoways', l, 'The blocks show every ten and one. ~ What is ' + plus(l) + '?'); it.dim = 'flexible'; it.claim = 'twoways'; return it; }
  function microTwoWays() {
    return { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: { html: '<div class="ad-ways" style="grid-template-columns:repeat(2,1fr)"><div><b>In order</b>16 + 25 = 41<br>41 + 4 = 45</div><div><b>Friendly ten first</b>16 + 4 = 20<br>20 + 25 = 45</div></div>' },
        say: T('Two ways to add 16 + 25 + 4. ~ In order, ~ or the friendly ten first. ~ Both make 45.') },
      { kind: 'choose', fig: { html: words2('33 + 18 + 7') }, say: T('Which two make a friendly ten?'), choices: ['33 and 7', '33 and 18', '18 and 7'], ans: 0,
        detect: function (i) { return i === 0 ? [] : i === 1 ? ['order-only'] : ['count-error']; }, hint: T('Which ones add to 10?'), right: T('Yes! ~ 33 + 7 = 40.') }
    ] };
  }

  /* ---------- micro-lessons ---------- */
  function microTen() {
    var l = [24, 36, 15], s = sum(l);
    return { group: 'three', dim: 'concept', support: true, micro: true, microFor: ['lose-ten'], screens: [
      { kind: 'talk', fig: { bt: Object.assign(together(l), { chart: true, readout: 'digits' }) }, say: T('24 + 36 + 15 is 6 tens and 15 ones. ~ 15 ones hide 1 more ten. ~ Do not lose it!') },
      { kind: 'build', bt: Object.assign(together(l), { readout: 'digits', allow: { add: false, remove: false, pack: true, unpack: true } }), target: s, say: T('Trade 10 ones for a ten.'), diag: function (st) { return st.o > 9 ? STILL_ONES : null; }, done: T('Now there are 7 tens and 5 ones.') },
      { kind: 'dial', fig: { bt: { skin: 'blocks', t: Math.floor(s / 10), o: s % 10 } }, ans: s, data: { calc: calcOf(l) }, dial: { places: places(s) }, say: T('So what is 24 + 36 + 15?'), done: T('75! ~ The new ten joined the other tens.') }
    ] };
  }
  var STILL_ONES = S('There are still 10 or more ones. ~ Trade them for a ten.'), STILL_TENS = S('There are 10 or more tens. ~ Trade them for a hundred.');
  function microAddend() {
    var l = [18, 22, 31];
    return { group: 'four', dim: 'concept', support: true, micro: true, microFor: ['lose-addend', 'count-error'], screens: [
      { kind: 'talk', fig: { html: words2('✓18 + ✓22 + ✓31') }, say: T('18 + 22 = 40. ~ But we are not finished: ~ there is still 31. ~ Tick each number as you add it.') },
      { kind: 'dial', fig: { html: words2(plus(l)) }, ans: sum(l), data: { calc: calcOf(l) }, dial: DIAL2, say: T('So what is 18 + 22 + 31?'), done: T('71! ~ 40 and 31 more.') }
    ] };
  }
  var DIAL2 = { places: ['t', 'o'] };
  function microOrder() {
    return { group: 'friendly', dim: 'flexible', support: true, micro: true, microFor: ['order-only'], screens: [
      { kind: 'talk', fig: { html: '<div class="ad-ways" style="grid-template-columns:repeat(2,1fr)"><div><b>In order</b>25 + 17 = 42<br>42 + 5 = 47</div><div><b>Friendly ten first</b>25 + 5 = 30<br>30 + 17 = 47</div></div>' },
        say: T('We can add in any order. ~ 25 + 5 makes a friendly 30. ~ Then 30 + 17 = 47. ~ Same total, ~ easier sums.') },
      { kind: 'choose', fig: { html: words2('16 + 29 + 4') }, say: T('Which two would you add first?'), choices: ['16 and 4', '16 and 29', '29 and 4'], ans: 0, hint: T('Which ones make 10?'), right: T('Yes! ~ 16 + 4 = 20, ~ then 20 + 29 = 49.') }
    ] };
  }
  function microBuild() {
    var l = [27, 35, 18], s = sum(l);
    return { group: 'build', dim: 'concept', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: { bt: Object.assign(together(l), { chart: true, readout: 'digits' }) }, say: T('27 + 35 + 18. ~ The ones make 20. ~ That is 2 new tens.') },
      { kind: 'build', bt: Object.assign(together(l), { readout: 'digits', allow: { add: false, remove: false, pack: true, unpack: true } }), target: s, say: T('Make two trades. ~ What is the total?'), diag: function (st) { return st.o > 9 ? STILL_ONES : null; }, done: T('80! ~ 6 tens and 2 new tens.') }
    ] };
  }

  G23.module({
    id: 'as-many', title: 'Adding a list of numbers', grade: '2', strand: 'Addition', icon: '📚', retainGroups: ['three', 'friendly', 'four'],
    claims: {
      'add': 'Adds three or four two-digit numbers',
      'regroup': 'Keeps every new ten when the ones from several numbers make 10 or more',
      'friendly': 'Chooses an order that makes friendly tens (23 + 7, 18 + 12)',
      'order': 'Knows that changing the order of the numbers keeps the total',
      'apply': 'Adds lists of numbers in new situations',
      'twoways': 'Adds the same list two ways: in the head and with blocks, in order and with a friendly ten first'
    },
    misconceptions: {
      'lose-ten': { label: 'Loses a regrouped ten when the ones of several numbers make 10 or more', foundational: true, warmup: 'many-ten' },
      'lose-addend': { label: 'Leaves out one of the numbers in the list', warmup: 'many-tick' },
      'order-only': { label: 'Thinks the numbers must be added in the order given', warmup: 'many-order' },
      'count-error': { label: 'Errors with no clear pattern yet' }
    },
    probes: {
      // knowing that 6 + 5 + 7 is 18 ones, yet losing a ten in the answer, shows the trade is what is missing
      'lose-ten': { rightConfirms: true, confirm: [0, 1], alt: { 2: 'lose-addend' },
        screen: { kind: 'choose', fig: { html: words2('6 + 5 + 7') }, say: T('Quick question. ~ The ones are 6 + 5 + 7. ~ How many ones is that?'), choices: ['18', '8', '11'], ans: 0 } },
      'lose-addend': { confirm: [1, 2],
        screen: { kind: 'choose', fig: { html: words2('24 + 36 + 15') }, say: T('Quick question. ~ Omar did 24 + 36 = 60. ~ What does he still need to add?'), choices: ['15', 'Nothing', '36'], ans: 0 } },
      'order-only': { confirm: [1],
        screen: { kind: 'choose', fig: { html: words2('25 + 17 + 5 &nbsp; ? &nbsp; 25 + 5 + 17') }, say: T('Quick question. ~ Is 25 + 17 + 5 the same as 25 + 5 + 17?'), choices: ['Yes, the same total', 'No, the order changes it'], ans: 0 } }
    },
    warmups: {
      'many-ten': { title: 'Where did the ten go?', skill: 'as-many',
        demo: { skin: 'blocks', t: 6, o: 15, readout: 'digits', allow: { add: false, remove: false, pack: true, unpack: true } },
        launch: 'Write 34 + 25 + 16. Say: "Arjun got 65. Sofia got 75. Who is right?"',
        steps: ['Show the tens and ones together: 6 tens and 15 ones.', 'Trade 10 ones for a ten: 7 tens and 5 ones, 75.', 'Ask what Arjun did with the 15 ones.'],
        talk: ['Why do the ones from three numbers often make a new ten?', 'What would happen if the ones made 23?'],
        listen: 'Listen for "the ones made a ten, so add it to the tens". Students who say 65 wrote only the 5.' },
      'many-tick': { title: 'Did we add every number?', skill: 'as-many',
        demo: { skin: 'blocks', t: 7, o: 1, readout: 'live' },
        launch: 'Write 18 + 22 + 31 = 40. Ask: "Daniel stopped here. What happened?"',
        steps: ['Tick 18 and 22 as they are added: 40.', 'Point to 31: not ticked yet. Add it: 71.', 'Try a list of four numbers with ticks.'],
        talk: ['How can ticking help with long lists?', 'How could you check your total another way?'],
        listen: 'Listen for students checking that every number was used.' },
      'many-order': { title: 'Any order you like', skill: 'as-many',
        demo: { skin: 'blocks', t: 4, o: 7, readout: 'live' },
        launch: 'Write 25 + 17 + 5. Ask half the class to add in order and half to add 25 + 5 first.',
        steps: ['Compare answers: both 47.', 'Ask which way was easier and why (25 + 5 makes 30).', 'Find the friendly pair in 23 + 18 + 7 + 12.'],
        talk: ['Why does the order not change the total?', 'Which pairs make a ten?'],
        listen: 'Listen for students looking for ones that make 10.' }
    },
    fb: {
      right: [S('Yes! ~ That\'s it.'), S('You got it!'), S('Well done!')],
      tryAgain: S('Not quite. ~ Have another try.'),
      onePlace: S('Try one place at a time.'),
      reveal: S('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: S('Not this time. ~ Here is the answer. ~ Next, ~ let\'s look at it together.'),
      showMe: S('Here is one way. ~ Take a look.'),
      slip: S('That looks like a small slip. ~ Here is the answer. ~ Let\'s try another one.'),
      reversed: S('Check which digit is tens and which is ones.'), packOnes: S('You have 10 or more ones. ~ Trade 10 ones for a ten.'), packTens: S('You have 10 or more tens. ~ Trade 10 tens for a hundred.'),
      checkH: S('Check the hundreds.'), checkT: S('Check your tens.'), checkO: S('Check your ones.'), zeroTens: S('The tens digit is zero.'), zeroOnes: S('The ones digit is zero.'),
      dialHint: S('Not quite. ~ Add the tens, ~ then the ones. ~ Did the ones make a new ten?'),
      solveHint: S('Not quite. ~ Look for friendly tens.'),
      switchAsk: S('Yes! ~ Now show it a different way.'), switchAskTool: S('Yes! ~ Now show it with a tool.'), switchDifferent: S('Try a different tool.'), switchLand: S('Use the tool to reach the answer, ~ then check.'), switchDone: S('Two different ways!'),
      howAsk: S('You did it without a tool! ~ How did you work it out?'), howThanks: S('Thank you for telling me how you did it.'),
      sameWay: S('You already found that way.'), anotherWay: S('Another way! ~ Keep going.'),
      noteTry: S('Try another word.'), notesDone: S('Your notes are complete! ~ You wrote them yourself.'),
      probeThanks: S('Thank you! ~ That helps me understand your thinking.'),
      finished: S('You did it! ~ Look at everything you can do.'),
      timeUp: S('Time is up for today! ~ Your work is saved. ~ Look at what you showed.'),
      retainIntro: S('Welcome back! ~ Let\'s see what you remember. ~ Just a few questions.')
    },
    parts: [
      { key: 'challenge', screens: [
        { kind: 'choose', predict: true, fig: { html: shop([['📕', '23', 'Class 2A'], ['📗', '18', 'Class 2B'], ['📘', '7', 'Class 2C'], ['📙', '12', 'Class 2D']]) },
          say: T('In reading week, ~ four classes read 23, 18, 7 and 12 books. ~~ What is the easiest way to add them?'),
          choices: ['In order, left to right', 'Find friendly tens first', 'Count every book'], after: T('Let\'s find out.') }
      ] },
      { key: 'explore', screens: [
        { kind: 'explore', bt: Object.assign(together([23, 18, 7, 12]), { readout: 'digits', allow: { add: false, remove: false, pack: true, unpack: true } }),
          say: T('Here are all the books as blocks: ~ 4 tens and 20 ones. ~ Can every place show 9 or less?'),
          goal: function (st) { return st.o < 10 && st.t < 10; }, goalSay: T('20 ones made 2 new tens! ~ 6 tens. ~ The classes read 60 books.') }
      ] },
      { key: 'discover', screens: [
        { kind: 'choose', ev: 'visual', claim: 'friendly', fig: { html: words2('23 + 18 + 7 + 12') }, say: T('Which numbers make friendly tens?'),
          choices: ['23 and 7', '18 and 12', 'Both pairs'], ans: 2, hint: T('Look at the ones. ~ 3 and 7. ~ 8 and 2.'), right: T('Yes! ~ 23 + 7 = 30, ~ and 18 + 12 = 30.'), note: 'Look for numbers whose ones make [10|5|100] and add them first.' },
        { kind: 'talk', fig: { html: '<div class="ad-ways" style="grid-template-columns:repeat(2,1fr)"><div><b>In order</b>23 + 18 = 41<br>41 + 7 = 48<br>48 + 12 = 60</div><div><b>Friendly tens</b>23 + 7 = 30<br>18 + 12 = 30<br>30 + 30 = 60</div></div>' },
          say: T('Lina added in order. ~ Mateo found friendly tens first. ~ Both got 60. ~ Which sums were easier?') },
        { kind: 'choose', ev: 'visual', claim: 'order', fig: { bt: Object.assign(together([23, 18, 7, 12]), { chart: true, readout: 'live' }) }, say: T('Always, sometimes, or never? ~ Adding in a different order changes the total.'),
          choices: ['Always', 'Sometimes', 'Never'], ans: 2, hint: T('The blocks are the same, ~ whatever order we put them in.'), right: T('Never! ~ The books are the same, ~ so the total is the same.'), note: 'Adding in a different order [keeps|changes] the total.' }
      ] },
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'build', claim: 'regroup', bt: Object.assign(together([26, 15, 14]), { readout: 'digits', allow: { add: false, remove: false, pack: true, unpack: true } }), target: sum([26, 15, 14]),
          say: T('This is 26 + 15 + 14. ~ Make every place show 9 or less.'), diag: function (st) { return st.o > 9 ? STILL_ONES : null; }, done: T('26 + 15 + 14 = 55.'), note: 'Add all the ones, then trade [10 ones|1 one|100 ones] for each new ten.' },
        { kind: 'choose', claim: 'add', fig: { html: words2('✓18 + ✓22 + 31') }, say: T('How can you be sure you added every number?'),
          choices: ['Tick each number as I add it', 'Add only the big numbers', 'Add the first two'], ans: 0, hint: T('Which way checks every number?'), right: T('Yes! ~ Ticks show what is still to add.'), note: 'Tick each number so you add [every|the first|the biggest] number.' },
        { kind: 'mynotes', ev: null, say: T('Now write your notes. ~ Tap the missing word in each one.') }
      ] },
      { key: 'guided', groups: ['friendly', 'blocks', 'mistake'], bank: [
        { group: 'friendly', dim: 'flexible', claim: 'friendly', screens: [
          Object.assign(friendly([17, 25, 3], 0), { ev: 'guided', detect: null, hint: T('Which ones make 10?'), right: T('Yes! ~ 17 + 3 = 20.') }),
          { kind: 'dial', ev: 'guided', fig: { html: words2('20 + 25') }, ans: sum([17, 25, 3]), data: { calc: [17, '+', 25, '+', 3] }, dial: DIAL2, say: T('20 + 25. ~ So what is 17 + 25 + 3?') }
        ] },
        { group: 'friendly', dim: 'flexible', claim: 'friendly', screens: [
          Object.assign(friendly([34, 19, 6], 1), { ev: 'guided', detect: null, hint: T('Which ones make 10?'), right: T('Yes! ~ 34 + 6 = 40.') }),
          { kind: 'dial', ev: 'guided', fig: { html: words2('40 + 19') }, ans: sum([34, 19, 6]), data: { calc: [34, '+', 19, '+', 6] }, dial: DIAL2, say: T('40 + 19. ~ So what is 34 + 19 + 6?') }
        ] },
        { group: 'blocks', dim: 'procedure', claim: 'regroup', screens: [
          { kind: 'build', ev: 'guided', bt: Object.assign(together([38, 27, 16]), { readout: 'digits', allow: { add: false, remove: false, pack: true, unpack: true } }), target: sum([38, 27, 16]),
            say: T('Here are 38 + 27 + 16 as blocks. ~ Make the trades.'), diag: function (st) { return st.o > 9 ? STILL_ONES : null; } },
          { kind: 'dial', ev: 'guided', fig: { bt: { skin: 'blocks', t: 8, o: 1 } }, ans: sum([38, 27, 16]), data: { calc: [38, '+', 27, '+', 16] }, dial: DIAL2, say: T('What is 38 + 27 + 16?') }
        ] },
        { group: 'blocks', dim: 'procedure', claim: 'regroup', screens: [
          { kind: 'build', ev: 'guided', bt: Object.assign(together([19, 24, 13, 28]), { readout: 'digits', allow: { add: false, remove: false, pack: true, unpack: true } }), target: sum([19, 24, 13, 28]),
            say: T('Here are 19 + 24 + 13 + 28 as blocks. ~ Make the trades.'), diag: function (st) { return st.o > 9 ? STILL_ONES : st.t > 9 ? STILL_TENS : null; } },
          { kind: 'dial', ev: 'guided', fig: { bt: { skin: 'blocks', t: 8, o: 4 } }, ans: sum([19, 24, 13, 28]), data: { calc: [19, '+', 24, '+', 13, '+', 28] }, dial: DIAL2, say: T('What is 19 + 24 + 13 + 28?') }
        ] },
        { group: 'mistake', dim: 'concept', claim: 'regroup', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: words2('34 + 25 + 16') }, say: T('Arjun says 34 + 25 + 16 = 65. ~ Sofia says it is 75. ~~ Who is right?'), choices: ['Arjun', 'Sofia', 'Neither'], ans: 1, data: { n: sum([34, 25, 16]), wrongN: tensOf([34, 25, 16]) * 10 + onesOf([34, 25, 16]) % 10 }, hint: T('The ones are 4 + 5 + 6. ~ How many is that?'), right: T('Sofia is right. ~ 15 ones make a new ten.') },
          { kind: 'choose', ev: 'guided', say: T('What did Arjun forget?'), choices: ['The new ten from the ones', 'The number 16', 'Nothing'], ans: 0, hint: T('He wrote 5 ones. ~ Where did the other 10 ones go?'), right: T('Yes! ~ He lost the new ten.') }
        ] },
        { group: 'mistake', dim: 'concept', claim: 'add', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: words2('18 + 22 + 31') }, say: T('Daniel says 18 + 22 + 31 = 40. ~ Ji-woo says it is 71. ~~ Who is right?'), choices: ['Daniel', 'Ji-woo', 'Neither'], ans: 1, data: { n: sum([18, 22, 31]), wrongN: 18 + 22 }, hint: T('Did Daniel use every number?'), right: T('Ji-woo is right.') },
          { kind: 'choose', ev: 'guided', say: T('What did Daniel forget?'), choices: ['The number 31', 'A new ten', 'Nothing'], ans: 0, hint: T('18 + 22 = 40. ~ What is left?'), right: T('Yes! ~ He stopped before adding 31.') }
        ] }
      ] },
      { key: 'own', ev: 'independent', adaptive: true, groups: ['three', 'friendly', 'four', 'build', 'twoways'], bank: [
        add('three', [24, 36, 15]), add('three', [17, 25, 33]), add('three', [46, 28, 14]), add('three', [38, 21, 12]),
        supportList('three', [26, 15, 32], 'Let\'s use the blocks. ~ What is 26 + 15 + 32?'), microTen(),
        friendly([27, 15, 3], 0), friendly([12, 46, 8], 1), friendly([35, 21, 5], 2), sameQ([34, 16, 25], [25, 34, 16]),
        Object.assign(friendly([29, 14, 11], 0), { support: true, say: T('Let\'s look at the ones: ~ 9, 4 and 1. ~ Which two would you add first?') }), microOrder(),
        add('four', [12, 25, 18, 35]), add('four', [23, 14, 7, 26]), add('four', [31, 19, 22, 18]),
        supportList('four', [15, 22, 5, 18], 'Let\'s use the blocks. ~ What is 15 + 22 + 5 + 18?'), microAddend(),
        buildQ([27, 46, 19]), buildQ([35, 18, 24, 16]), buildQ([45, 38, 27]),
        Object.assign(buildQ([16, 23, 14]), { support: true, bt: Object.assign(together([16, 23, 14]), { readout: 'digits', allow: { add: false, remove: false, pack: true, unpack: true } }), say: T('Let\'s trade together. ~ Here are 16 + 23 + 14. ~ Trade 10 ones for a ten.') }), microBuild(),
        flexBlocks([28, 34, 16]), flexBlocks([45, 17, 23]), flexFriendly([36, 18, 4], 1), flexFriendly([19, 25, 11], 2), flexSupport([27, 14, 32]), microTwoWays()
      ] },
      { key: 'transfer', ev: 'transfer', groups: ['around', 'missing'], bank: [
        add('around', [23, 17, 23, 17], 'A school garden in Kenya has four sides. ~~ How far is it all the way around?', { claim: 'apply', fig: { html: shape([23, 17, 23, 17], 'm') }, peek: null }),
        add('around', [28, 35, 22], 'A flower bed in a park in Seoul has three sides. ~~ How far is it all the way around?', { claim: 'apply', fig: { html: shape([28, 35, 22], 'm') }, peek: null }),
        { group: 'missing', claim: 'apply', kind: 'dial', ans: 100 - sum([24, 31, 19]), data: { calc: [100, '-', 24, '-', 31, '-', 19] }, dial: DIAL2, fig: { html: shop([['📚', '100', 'books in all'], ['📕', '24 + 31 + 19', 'three classes'], ['📙', '?', 'fourth class']]) },
          say: T('Four classes read 100 books in all. ~ Three classes read 24, 31 and 19. ~~ How many did the fourth class read?'),
          detect: function (v) { var l = [24, 31, 19]; return v === 100 - (tensOf(l) * 10 + onesOf(l) % 10) ? ['lose-ten'] : v === sum(l) ? ['count-error'] : [24, 31, 19].some(function (x) { return v === 100 - sum(l) + x; }) ? ['lose-addend'] : ['count-error']; } },
        { group: 'missing', claim: 'apply', kind: 'dial', ans: 90 - sum([25, 18, 22]), data: { calc: [90, '-', 25, '-', 18, '-', 22] }, dial: DIAL2, fig: { html: shop([['🥖', '90', 'rolls in all'], ['🧺', '25 + 18 + 22', 'three batches'], ['❓', '?', 'last batch']]) },
          say: T('A bakery in Lisbon baked 90 rolls in four batches. ~ The first three batches were 25, 18 and 22. ~~ How many rolls were in the last batch?'),
          detect: function (v) { var l = [25, 18, 22]; return v === 90 - (tensOf(l) * 10 + onesOf(l) % 10) ? ['lose-ten'] : [25, 18, 22].some(function (x) { return v === 90 - sum(l) + x; }) ? ['lose-addend'] : ['count-error']; } }
      ] }
    ]
  });
})();
