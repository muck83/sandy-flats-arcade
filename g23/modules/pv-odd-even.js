/* Module: Partners and leftovers: odd and even (pv-odd-even, Grade 2, 2.OA.3; also G3 odd and even patterns).
   A number is even when everything can be put in pairs with none left over, and an even number is a double (14 = 7 + 7).
   Tools: the C1 equal-groups tool, used as "make a pair" (groups of 2, the leftover stays visible), still pictures of
   things in two rows or scattered, and base-ten blocks for two-digit numbers (every ten is 5 pairs, so only the ones
   digit decides). The detective separates: judging by the tens digit (36 is odd "because 3 is odd"), thinking big or
   round numbers are even, mis-pairing a picture (not checking for the one with no partner), and accepting two
   different numbers as a double (14 = 6 + 8).
   Contexts: pairing up for a class trip, shoes at the classroom door (Riyadh); a theatre in Cairo and a street in
   Toronto for transfer. Every answer is computed from its number and re-derived by g23/tools/validate.js. */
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
  var DIAL = { places: ['t', 'o'] }, OE = ['Odd', 'Even'];
  function isOdd(n) { return n % 2 === 1; }
  function oe(n) { return isOdd(n) ? 0 : 1; } // index of the right answer in OE

  /* ---------- still pictures (no numbers printed) ---------- */
  function thing(icon) { return '<span style="font-size:30px;line-height:1;width:40px;height:40px;display:grid;place-items:center">' + icon + '</span>'; }
  // things in two rows, top row first: a pair is a column, so an odd number leaves one without a partner
  function pairs(n, icon) {
    var cols = Math.ceil(n / 2), top = '', bot = '', k;
    for (k = 0; k < cols; k++) top += thing(icon);
    for (k = 0; k < Math.floor(n / 2); k++) bot += thing(icon);
    return '<div role="img" aria-label="Things in two rows" style="display:grid;gap:6px;justify-content:center;background:var(--paper);border:2px solid var(--line);border-radius:16px;padding:12px 16px"><div style="display:flex;gap:6px">' + top + '</div><div style="display:flex;gap:6px">' + bot + '</div></div>';
  }
  // things scattered (seeded, so the same picture every time)
  function scatter(n, icon, seed) {
    var cells = [], i, a = seed >>> 0, out = '';
    function r() { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
    for (i = 0; i < 28; i++) cells.push(i);
    for (i = cells.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = cells[i]; cells[i] = cells[j]; cells[j] = t; }
    cells.slice(0, n).forEach(function (c) { var x = (c % 7) * 14 + 2 + r() * 6, y = Math.floor(c / 7) * 24 + 3 + r() * 8; out += '<span style="position:absolute;left:' + x.toFixed(1) + '%;top:' + y.toFixed(1) + '%;font-size:30px;transform:rotate(' + Math.round(r() * 50 - 25) + 'deg)">' + icon + '</span>'; });
    return '<div role="img" aria-label="Things in a pile" style="position:relative;width:360px;max-width:100%;height:220px;margin:0 auto;background:var(--paper);border:2px solid var(--line);border-radius:16px">' + out + '</div>';
  }
  function words2(t) { return '<p class="pv-words">' + t + '</p>'; }
  function hundred(upto) { // 1 to upto, even numbers shaded
    var s = '<div role="img" aria-label="Numbers with the even ones shaded" style="display:grid;grid-template-columns:repeat(10,38px);gap:4px;justify-content:center;font-weight:900;font-size:18px">';
    for (var k = 1; k <= upto; k++) s += '<span style="height:38px;display:grid;place-items:center;border-radius:8px;border:2px solid var(--line);background:' + (k % 2 ? '#fff' : '#DCE9F5') + '">' + k + '</span>';
    return s + '</div>';
  }
  function bt(n) { return { bt: { skin: 'blocks', t: Math.floor(n / 10), o: n % 10 } }; }

  /* ---------- the misconception detective ---------- */
  function detectParity(n, pic) {
    var tensOdd = isOdd(Math.floor(n / 10) % 10);
    return function (i) {
      if (i === oe(n)) return [];
      if (pic) return ['pair-count'];                                   // a picture: the pairing or the leftover was missed
      if (n >= 10 && tensOdd !== isOdd(n)) return ['tens-digit'];        // the answer matches the tens digit, not the ones
      if (isOdd(n) && (n >= 10 || n % 5 === 0)) return ['big-round'];   // an odd number called even because it is big or round
      return ['count-error'];
    };
  }
  function parityQ(group, n, say, fig, pic, extra) {
    return Object.assign({ group: group, dim: 'procedure', claim: pic ? 'pairs' : 'digit', kind: 'choose', choices: OE, ans: oe(n), fig: fig ? (fig.bt ? fig : { html: fig }) : null, say: T(say), detect: detectParity(n, pic) }, extra || {});
  }
  function doubleDial(n, extra) {
    return Object.assign({ group: 'double', dim: 'concept', claim: 'double', kind: 'dial', ans: n / 2, data: { calc: [n, '÷', 2] }, dial: DIAL, fig: { html: words2(n + ' = ? + ?') }, say: T(n + ' is a double. ~ It is the same number twice. ~ What is the number?'),
      detect: function (v) { return v === n ? ['not-equal'] : Math.abs(v - n / 2) === 1 ? ['not-equal'] : ['count-error']; } }, extra || {});
  }
  function doubleChoose(n, k) { // which shows n as a double? the right one, an unequal pair and a sum with ten, in a fixed cycle
    var h = n / 2, opts = [h + ' + ' + h, (h - 1) + ' + ' + (h + 1), '10 + ' + (n - 10)], ch = [], i;
    for (i = 0; i < 3; i++) ch.push(opts[(i - k + 3) % 3]);
    return { group: 'double', dim: 'concept', claim: 'double', kind: 'choose', say: T('Which shows ' + n + ' as a double?'), choices: ch, ans: k % 3, detect: function () { return ['not-equal']; } };
  }
  function nextIn(list, extra) { // count in twos: what comes next?
    var step = list[1] - list[0], ans = list[list.length - 1] + step;
    return Object.assign({ group: 'pattern', dim: 'procedure', claim: 'pattern', kind: 'dial', ans: ans, data: { calc: [list[list.length - 1], '+', step] }, dial: DIAL, fig: { html: words2(list.join(', ') + ', ?') }, say: T((isOdd(list[0]) ? 'Odd' : 'Even') + ' numbers: ~ ' + list.join(', ') + '. ~ What comes next?'),
      detect: function (v) { return v === ans - 1 ? ['big-round'] : Math.abs(v - ans) === 10 ? ['slip'] : ['count-error']; } }, extra || {});
  }

  /* ---------- the pairing tool ---------- */
  function pairTool(n, say, done, extra) {
    return Object.assign({ kind: 'tool', tool: 'groups', claim: 'pairs', cfg: { mode: 'group', total: n, size: 2, readout: 'hidden' }, check: function (st) { return st.size === 2 && st.leftover < 2; }, example: { groups: Math.floor(n / 2) },
      diag: function (st) { return st.leftover >= 2 ? MORE_PAIRS : null; }, say: T(say), done: T(done) }, extra || {});
  }
  var MORE_PAIRS = S('There are still 2 or more in the pile. ~ Make another pair.');

  /* ---------- more than one way (the Flexible dimension): pairs, the ones digit and doubles all tell the same story ---------- */
  // two screens, both scored: decide odd or even one way, then show the same number a second way
  var FX = { group: 'twoways', dim: 'flexible', claim: 'twoways' };
  function flexRows(n, icon, seed) { // a pile -> odd or even, then the same pile as two equal rows (a double)
    return Object.assign({ screens: [
      { kind: 'choose', choices: OE, ans: oe(n), fig: { html: scatter(n, icon, seed) }, detect: detectParity(n, true), say: T('Is this pile odd or even?') },
      { kind: 'dial', ans: n / 2, data: { calc: [n, '÷', 2] }, dial: DIAL, fig: { html: scatter(n, icon, seed) }, say: T('Show it a second way. ~ The same ' + n + ' stand in two equal rows. ~ How many in each row?'),
        detect: function (v) { return v === n / 2 ? [] : v === n ? ['not-equal'] : Math.abs(v - n / 2) === 1 ? ['not-equal'] : ['count-error']; }, done: T(n + ' = ' + n / 2 + ' + ' + n / 2 + '. ~ A double, ~ so it is even.') }
    ] }, FX);
  }
  function flexOdd(n, k) { // the ones digit -> odd, then the same number as a double and one more
    var h = (n - 1) / 2, right = h + ' + ' + h + ' + 1', ch = rot3([right, (h + 1) + ' + ' + (h + 1), h + ' + ' + h], k);
    return Object.assign({ screens: [
      { kind: 'choose', choices: OE, ans: oe(n), fig: bt(n), detect: detectParity(n), say: T('Is ' + n + ' odd or even?') },
      { kind: 'choose', choices: ch, ans: ch.indexOf(right), fig: { html: pairs(n, '🧒') }, detect: function (i) { return ch[i] === right ? [] : ['pair-count']; },
        say: T('Show ' + n + ' a second way. ~ Which is ' + n + ' as a double and one left over?'), right: T('Yes! ~ ' + right + ' = ' + n + '. ~ One has no partner.') }
    ] }, FX);
  }
  function flexEven(n, k) { // the ones digit -> even, then the same number as a double
    var h = n / 2, right = h + ' + ' + h, ch = rot3([right, (h - 1) + ' + ' + (h + 1), '10 + ' + (n - 10)], k);
    return Object.assign({ screens: [
      { kind: 'choose', choices: OE, ans: oe(n), fig: { html: words2(String(n)) }, detect: detectParity(n), say: T('Is ' + n + ' odd or even?') },
      { kind: 'choose', choices: ch, ans: ch.indexOf(right), fig: { html: words2(n + ' = ? + ?') }, detect: function (i) { return ch[i] === right ? [] : ['not-equal']; },
        say: T('Show ' + n + ' a second way. ~ Which shows ' + n + ' as a double?'), right: T('Yes! ~ ' + right + '. ~ The same number twice.') }
    ] }, FX);
  }
  function flexCheck(n) { // the ones digit -> odd or even, then check it by making pairs
    return Object.assign({ screens: [
      { kind: 'choose', choices: OE, ans: oe(n), fig: bt(n), detect: detectParity(n), say: T('Is ' + n + ' odd or even?') },
      pairTool(n, 'Check it a second way. ~ Make pairs of the ' + n + ' shoes.', isOdd(n) ? 'One left over: ~ ' + n + ' is odd.' : 'None left over: ~ ' + n + ' is even.',
        { detect: function () { return ['pair-count']; } })
    ] }, FX);
  }
  function rot3(list, k) { k = k % 3; return list.slice(k).concat(list.slice(0, k)); }
  function microTwoWays() {
    return { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: { html: pairs(12, '🧒') }, say: T('Two ways to see that 12 is even. ~ Pairs: ~ every child has a partner. ~ A double: ~ 6 + 6 = 12.') },
      { kind: 'choose', fig: { html: pairs(10, '🧒') }, say: T('Which shows these 10 as a double?'), choices: ['5 + 5', '4 + 6', '10 + 0'], ans: 0,
        detect: function (i) { return i === 0 ? [] : ['not-equal']; }, hint: T('Count each row.'), right: T('Yes! ~ 5 + 5 = 10.') }
    ] };
  }

  /* ---------- micro-lessons ---------- */
  function microTens() {
    return { group: 'number', dim: 'concept', support: true, micro: true, microFor: ['tens-digit'], screens: [
      { kind: 'talk', fig: { bt: { skin: 'blocks', t: 3, o: 6, chart: true, readout: 'live' } }, say: T('36 is 3 tens and 6 ones. ~ Every ten is 5 pairs, ~ so the tens never leave one over. ~ Only the ones decide.') },
      { kind: 'choose', fig: bt(52), say: T('Is 52 odd or even? ~ Look at the ones.'), choices: OE, ans: oe(52), hint: T('2 ones make 1 pair.'), right: T('Even! ~ The 5 tens do not matter. ~ 2 ones make a pair.') },
      { kind: 'choose', fig: bt(47), say: T('Is 47 odd or even?'), choices: OE, ans: oe(47), hint: T('Look at the ones: 7. ~ Can 7 make pairs with none left?'), right: T('Odd! ~ 7 ones leave 1 without a partner.') }
    ] };
  }
  function microBig() {
    return { group: 'number', dim: 'concept', support: true, micro: true, microFor: ['big-round'], screens: [
      { kind: 'talk', fig: { html: pairs(17, '🧒') }, say: T('17 is a big number, ~ but look: ~ one child has no partner. ~ Big numbers can be odd or even.') },
      { kind: 'choose', fig: { html: pairs(15, '🧒') }, say: T('15 sounds like a round number. ~ Is 15 odd or even?'), choices: OE, ans: oe(15), hint: T('Does every child have a partner?'), right: T('Odd! ~ One is left over. ~ Size does not decide.') }
    ] };
  }
  function microPair() {
    return { group: 'picture', dim: 'concept', support: true, micro: true, microFor: ['pair-count'], screens: [
      pairTool(11, 'Let\'s pair them one pair at a time. ~ Make pairs of shoes.', 'Look at the pile. ~ One shoe has no partner.'),
      { kind: 'choose', fig: { html: pairs(11, '👟') }, say: T('So is 11 odd or even?'), choices: OE, ans: oe(11), hint: T('Is there one left over?'), right: T('Odd! ~ One left over means odd.') }
    ] };
  }
  function microDouble() {
    return { group: 'double', dim: 'concept', support: true, micro: true, microFor: ['not-equal'], screens: [
      { kind: 'talk', fig: { html: pairs(14, '🧒') }, say: T('14 in two equal rows: ~ 7 and 7. ~ A double uses the same number twice. ~ 6 + 8 is 14, ~ but it is not a double.') },
      { kind: 'dial', fig: { html: pairs(12, '🧒') }, ans: 6, data: { calc: [12, '÷', 2] }, dial: DIAL, say: T('12 in two equal rows. ~ How many in each row?'), done: T('6! ~ 12 = 6 + 6.') }
    ] };
  }
  function microPattern() {
    return { group: 'pattern', dim: 'concept', support: true, micro: true, microFor: ['count-error'], screens: [
      { kind: 'talk', fig: { html: hundred(20) }, say: T('Even numbers go up in twos: ~ 2, 4, 6, 8, 10. ~ They end in 0, 2, 4, 6 or 8. ~ The odd numbers are in between.') },
      { kind: 'dial', fig: { html: hundred(20) }, ans: 18, data: { calc: [16, '+', 2] }, dial: DIAL, say: T('What even number comes after 16?') }
    ] };
  }

  G23.module({
    id: 'pv-odd-even', title: 'Partners and leftovers: odd and even', grade: '2', strand: 'Place value', icon: '👟', retainGroups: ['picture', 'number', 'double'],
    claims: {
      'pairs': 'Decides odd or even by making pairs and looking for one left over',
      'digit': 'Uses the ones digit to tell whether a two-digit number is odd or even',
      'double': 'Writes an even number as a double (14 = 7 + 7)',
      'pattern': 'Continues odd and even number patterns',
      'apply': 'Uses odd and even in new situations',
      'twoways': 'Shows odd or even two ways: by pairs, by the ones digit and as a double (and one more)'
    },
    misconceptions: {
      'tens-digit': { label: 'Judges a two-digit number by its tens digit (36 is odd "because 3 is odd")', foundational: true, warmup: 'oe-ones' },
      'big-round': { label: 'Thinks a number is even because it is big or round (15, 25)', warmup: 'oe-big' },
      'pair-count': { label: 'Mis-pairs a picture: does not check for the one with no partner', foundational: true, warmup: 'oe-pairs' },
      'not-equal': { label: 'Accepts two different numbers as a double (14 = 6 + 8)', warmup: 'oe-double' },
      'count-error': { label: 'Errors with no clear pattern yet' }
    },
    probes: {
      'tens-digit': { confirm: [0],
        screen: { kind: 'choose', fig: { html: words2('47') }, say: T('Quick question. ~ Which digit tells you if 47 is odd or even?'), choices: ['The 4', 'The 7'], ans: 1 } },
      'big-round': { confirm: [0],
        screen: { kind: 'choose', fig: { html: pairs(15, '🧒') }, say: T('Quick question. ~ Here are 15 children in pairs. ~ Is 15 odd or even?'), choices: ['Even: 15 is a big number', 'Odd: one has no partner'], ans: 1 } },
      'pair-count': { confirm: [1, 2],
        screen: { kind: 'choose', fig: { html: pairs(9, '👟') }, say: T('Quick question. ~ How many shoes have no partner?'), choices: ['1', '0', '2'], ans: 0 } },
      'not-equal': { confirm: [0],
        screen: { kind: 'choose', fig: { html: words2('6 + 8 = 14') }, say: T('Quick question. ~ Is 6 + 8 a double?'), choices: ['Yes', 'No: the numbers are not the same'], ans: 1 } }
    },
    warmups: {
      'oe-ones': { title: 'Which digit decides?', skill: 'pv-odd-even',
        demo: { skin: 'blocks', t: 3, o: 6, readout: 'live' },
        launch: 'Write 36. Say: "Omar says 36 is odd because 3 is odd. What do you think?"',
        steps: ['Show 3 tens and 6 ones. Take one ten and pair its cubes: 5 pairs, none left.', 'Every ten pairs up, so the tens never leave one over.', 'Pair the 6 ones: 3 pairs. 36 is even. Repeat with 47.'],
        talk: ['Why do the tens never decide odd or even?', 'Which digit would you look at for 83?'],
        listen: 'Listen for "every ten is 5 pairs" and "look at the ones". Students who name the tens digit need the blocks again.' },
      'oe-big': { title: 'Big does not mean even', skill: 'pv-odd-even',
        demo: { skin: 'blocks', t: 1, o: 5, readout: 'live' },
        launch: 'Ask: "Is 15 odd or even?" Take votes. Then: "Is 100 odd or even? Is 99?"',
        steps: ['Line up 15 students in pairs. One has no partner.', 'Show 15 with blocks and pair the 5 ones: one left over.', 'Sort 3, 15, 20, 25, 48 into odd and even on the board.'],
        talk: ['Can a big number be odd? Give an example.', 'Is every number ending in 5 odd or even? Why?'],
        listen: 'Listen for students using pairs or the ones digit instead of size.' },
      'oe-pairs': { title: 'Every shoe needs a partner', skill: 'pv-odd-even',
        demo: { skin: 'blocks', o: 11, readout: 'live' },
        launch: 'Put 11 shoes (or counters) in a pile at the door. Ask: "Odd or even? How can we be sure?"',
        steps: ['Make pairs one at a time, moving each pair away.', 'Point to the pile: one shoe left over, so 11 is odd.', 'Try 14: no shoe left over, so 14 is even.'],
        talk: ['What does "left over" tell us?', 'How could two rows help you see pairs quickly?'],
        listen: 'Listen for "one left over means odd". Students who guess need to pair every time.' },
      'oe-double': { title: 'Is it a double?', skill: 'pv-odd-even',
        demo: { skin: 'blocks', t: 1, o: 4, readout: 'live' },
        launch: 'Write 14 = 6 + 8 and 14 = 7 + 7. Ask: "Which one is a double?"',
        steps: ['Put 14 counters in two equal rows: 7 and 7.', 'Move one counter: 6 and 8 still make 14, but the rows are not equal.', 'Ask: can 9 be split into two equal rows?'],
        talk: ['What makes a double a double?', 'Why can only even numbers be doubles?'],
        listen: 'Listen for "the same number twice".' }
    },
    fb: {
      right: [S('Yes! ~ That\'s it.'), S('You got it!'), S('Well done!')],
      tryAgain: S('Not quite. ~ Have another try.'),
      onePlace: S('Try one place at a time.'),
      reveal: S('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: S('Not this time. ~ Here is the answer. ~ Next, ~ let\'s look at it together.'),
      showMe: S('Here is one way. ~ Take a look.'),
      slip: S('That looks like a small slip. ~ Here is the answer. ~ Let\'s try another one.'),
      reversed: S('Check which digit is tens and which is ones.'), packOnes: S('You have 10 or more ones.'), packTens: S('You have 10 or more tens.'),
      checkH: S('Check the hundreds.'), checkT: S('Check your tens.'), checkO: S('Check your ones.'), zeroTens: S('The tens digit is zero.'), zeroOnes: S('The ones digit is zero.'),
      dialHint: S('Not quite. ~ Think about pairs.'),
      solveHint: S('Not quite. ~ Think about pairs.'),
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
        { kind: 'choose', predict: true, fig: { html: scatter(17, '🧒', 3) },
          say: T('Class 2B is going on a trip. ~ 17 children need a partner for the bus. ~~ Will everyone have a partner?'),
          choices: ['Yes', 'No, one will be left', 'I am not sure'], after: T('Let\'s find out with partners.') }
      ] },
      { key: 'explore', screens: [
        { kind: 'tool', tool: 'groups', claim: 'pairs', cfg: { mode: 'group', total: 11, size: 2, readout: 'hidden' }, example: { groups: 5 },
          say: T('Here are 11 children. ~ Make partners. ~ Is anyone left over?'), goal: function (st) { return st.leftover < 2; }, goalSay: T('5 pairs ~ and 1 child left over. ~ 11 is odd.') }
      ] },
      { key: 'discover', screens: [
        pairTool(14, 'There are 14 shoes at the classroom door. ~ Make pairs.', '7 pairs, ~ none left over. ~ 14 is even.', { ev: 'visual' }),
        { kind: 'choose', ev: 'visual', claim: 'digit', fig: { html: hundred(20) }, say: T('The even numbers are blue. ~ What digits do they end in?'),
          choices: ['0, 2, 4, 6, 8', '1, 3, 5, 7, 9', 'Any digit'], ans: 0, hint: T('Look at the last digit of each blue number.'), right: T('Yes! ~ Even numbers end in 0, 2, 4, 6 or 8.'), note: 'Even numbers end in [0, 2, 4, 6 or 8|1, 3, 5, 7 or 9|any digit].' },
        { kind: 'choose', ev: 'visual', claim: 'pairs', fig: { html: pairs(17, '🧒') }, say: T('Always, sometimes, or never? ~ A big number is even.'),
          choices: ['Always', 'Sometimes', 'Never'], ans: 1, hint: T('Is 17 big? ~ Does everyone have a partner?'), right: T('Sometimes! ~ 18 is even, ~ but 17 is odd. ~ Size does not decide.'), note: 'A big number [can be odd or even|is always even|is always odd].' },
        { kind: 'choose', ev: 'visual', claim: 'digit', fig: bt(34), say: T('Which digit tells us if 34 is odd or even?'),
          choices: ['The ones digit, 4', 'The tens digit, 3'], ans: 0, hint: T('Every ten makes 5 pairs. ~ Which part can leave one over?'), right: T('Yes! ~ The tens always pair up. ~ Only the ones decide.'), note: 'To tell odd or even, look at the [ones|tens|first] digit.' }
      ] },
      { key: 'notes', ev: 'visual', screens: [
        pairTool(13, 'Here are 13 shoes. ~ Make pairs.', '6 pairs ~ and 1 left over.', { note: 'An odd number has [one left over|none left over|two left over] when we make pairs.' }),
        { kind: 'choose', claim: 'double', fig: { html: pairs(12, '👟') }, say: T('12 shoes in two equal rows. ~ 12 = 6 + ?'),
          choices: ['6', '5', '7'], ans: 0, hint: T('Count the top row, then the bottom row.'), right: T('Yes! ~ 12 = 6 + 6. ~ An even number is a double.'), note: 'An even number is a double: 12 = [6 + 6|5 + 7|10 + 2].' },
        { kind: 'mynotes', ev: null, say: T('Now write your notes. ~ Tap the missing word in each one.') }
      ] },
      { key: 'guided', groups: ['pairs', 'digit', 'mistake'], bank: [
        { group: 'pairs', dim: 'procedure', claim: 'pairs', screens: [
          pairTool(15, 'Make pairs of these 15 children.', 'Look at the pile.', { ev: 'guided' }),
          { kind: 'choose', ev: 'guided', fig: { html: pairs(15, '🧒') }, say: T('So is 15 odd or even?'), choices: OE, ans: oe(15), hint: T('Is anyone left over?'), right: T('Odd! ~ One child has no partner.') }
        ] },
        { group: 'pairs', dim: 'procedure', claim: 'pairs', screens: [
          pairTool(18, 'Make pairs of these 18 shoes.', 'Look at the pile.', { ev: 'guided' }),
          { kind: 'choose', ev: 'guided', fig: { html: pairs(18, '👟') }, say: T('So is 18 odd or even?'), choices: OE, ans: oe(18), hint: T('Is any shoe left over?'), right: T('Even! ~ Every shoe has a partner.') }
        ] },
        { group: 'digit', dim: 'procedure', claim: 'digit', screens: [
          { kind: 'choose', ev: 'guided', fig: bt(52), say: T('Is 52 odd or even?'), choices: OE, ans: oe(52), hint: T('The tens always pair up. ~ Look at the 2 ones.'), right: T('Even! ~ 2 ones make a pair.') }
        ] },
        { group: 'digit', dim: 'procedure', claim: 'digit', screens: [
          { kind: 'choose', ev: 'guided', fig: bt(63), say: T('Is 63 odd or even?'), choices: OE, ans: oe(63), hint: T('The tens always pair up. ~ Look at the 3 ones.'), right: T('Odd! ~ 3 ones leave 1 over.') }
        ] },
        { group: 'mistake', dim: 'concept', claim: 'digit', screens: [
          { kind: 'choose', ev: 'guided', fig: bt(36), say: T('Omar says 36 is odd, ~ because 3 is odd. ~ Noura says 36 is even. ~~ Who is right?'), choices: ['Omar', 'Noura', 'Neither'], ans: 1, hint: T('Every ten makes pairs. ~ What about the 6 ones?'), right: T('Noura is right. ~ 36 is even.') },
          { kind: 'choose', ev: 'guided', say: T('Which digit should Omar look at?'), choices: ['The ones digit', 'The tens digit', 'Both digits'], ans: 0, hint: T('Which part can leave one over?'), right: T('Yes! ~ The ones digit decides.') }
        ] },
        { group: 'mistake', dim: 'concept', claim: 'pairs', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: pairs(25, '👟') }, say: T('Yousef says 25 is even, ~ because it is a round number. ~ Amara says 25 is odd. ~~ Who is right?'), choices: ['Yousef', 'Amara', 'Neither'], ans: 1, hint: T('Look at the picture. ~ Is one shoe left over?'), right: T('Amara is right. ~ One shoe has no partner.') },
          { kind: 'choose', ev: 'guided', say: T('How could Yousef check?'), choices: ['Make pairs and look for one left over', 'See if the number is big', 'Count the tens'], ans: 0, hint: T('What did we do with the shoes?'), right: T('Yes! ~ Pairs never lie.') }
        ] }
      ] },
      { key: 'own', ev: 'independent', adaptive: true, groups: ['picture', 'number', 'double', 'pattern', 'twoways'], bank: [
        parityQ('picture', 13, 'Is this group of shoes odd or even?', scatter(13, '👟', 11), true),
        parityQ('picture', 16, 'Is this group of children odd or even?', scatter(16, '🧒', 5), true),
        parityQ('picture', 11, 'Is this group of pencils odd or even?', scatter(11, '✏️', 8), true),
        parityQ('picture', 14, 'Is this group of balls odd or even?', scatter(14, '⚽', 21), true),
        Object.assign(pairTool(15, 'Let\'s use pairs to help. ~ Make pairs of the 15 shoes.', 'Look at the pile: ~ one left over, ~ so 15 is odd.'), { group: 'picture', dim: 'procedure', support: true }),
        microPair(),
        parityQ('number', 23, 'Is 23 odd or even?'), parityQ('number', 36, 'Is 36 odd or even?'), parityQ('number', 47, 'Is 47 odd or even?'),
        parityQ('number', 58, 'Is 58 odd or even?'), parityQ('number', 35, 'Is 35 odd or even?'),
        parityQ('number', 41, 'Let\'s look at the blocks. ~ Is 41 odd or even?', bt(41), false, { support: true }),
        microTens(), microBig(),
        doubleDial(16), doubleDial(18), doubleChoose(14, 1), doubleChoose(16, 2),
        doubleDial(10, { support: true, fig: { html: pairs(10, '🧒') }, say: T('Let\'s use two equal rows. ~ 10 is a double. ~ What is the number?') }),
        microDouble(),
        nextIn([14, 16, 18]), nextIn([21, 23, 25]), nextIn([42, 44, 46]),
        nextIn([6, 8, 10], { support: true, fig: { html: hundred(20) }, say: T('Use the blue numbers. ~ Even numbers: ~ 6, 8, 10. ~ What comes next?') }),
        microPattern(),
        flexRows(14, '🧒', 9), flexOdd(27, 1), flexEven(34, 2), flexCheck(13),
        Object.assign(parityQ('twoways', 12, 'Look at the two rows. ~ Every child needs a partner. ~ Is 12 odd or even?', pairs(12, '🧒'), true), { dim: 'flexible', claim: 'twoways', support: true }),
        microTwoWays()
      ] },
      { key: 'transfer', ev: 'transfer', groups: ['side', 'sum'], bank: [
        { group: 'side', claim: 'apply', kind: 'choose', fig: { html: words2('Left: 1, 3, 5 … &nbsp; Right: 2, 4, 6 …') }, say: T('In a theatre in Cairo, ~ odd seat numbers are on the left ~ and even ones on the right. ~~ Which side is seat 37 on?'),
          choices: ['Left', 'Right'], ans: isOdd(37) ? 0 : 1, detect: detectParity(37) },
        { group: 'side', claim: 'apply', kind: 'choose', fig: { html: words2('🏠 51, 53, 55 &nbsp; 🏠 52, 54, 56') }, say: T('On a street in Toronto, ~ odd and even house numbers are on different sides. ~~ House 70 is on the same side as…'),
          choices: ['51, 53, 55', '52, 54, 56'], ans: isOdd(70) ? 0 : 1, detect: detectParity(70) },
        { group: 'sum', claim: 'apply', kind: 'choose', fig: { html: words2('7 + 9') }, say: T('Faisal has 7 dates. ~ Lina has 9 dates. ~ They put them together on one plate. ~~ Can every date have a partner?'),
          choices: ['Yes, none left over', 'No, one is left over'], ans: isOdd(7 + 9) ? 1 : 0, detect: function (i) { return i === (isOdd(7 + 9) ? 1 : 0) ? [] : ['pair-count']; } },
        { group: 'sum', claim: 'apply', kind: 'choose', fig: { html: words2('6 + 5') }, say: T('Mateo has 6 marbles. ~ Sofia has 5 marbles. ~ They put them together. ~~ Can every marble have a partner?'),
          choices: ['Yes, none left over', 'No, one is left over'], ans: isOdd(6 + 5) ? 1 : 0, detect: function (i) { return i === (isOdd(6 + 5) ? 1 : 0) ? [] : ['pair-count']; } }
      ] }
    ]
  });
})();
