/* Module: Times tables through strategies (md-facts, Grade 3, 3.OA.7), built for AISR Grade 3 Unit 3, "Relating
   Multiplication to Division". Facts to 10 × 10, extending to 12, recovered from known facts: doubles (4 × is double
   2 ×, 8 × is double 4 ×), fives plus a group, nines as ten groups take away one, breaking apart (6 × 12 = 6 × 10 +
   6 × 2), and division facts through the matching multiplication. Tools: the C1 array builder with a cut line and the
   equal-groups tool (g23/arrays.js). The detective separates: adding the factors (6 × 8 = 14), a skip-count slip
   (one group too many or too few), a nines pattern error (9 × 7 = 64 or 73), and a break-apart where only one part is
   multiplied (6 × 12 → 6 × 10 + 2).
   Contexts: juice packs at a class party and buggy wheels at a desert camp near Riyadh; a bakery in Paris, stickers,
   and students lining up in Tokyo. Every product is re-derived by g23/tools/validate.js from repeated addition. */
(function () {
  var S = G23.S;
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function words(n) { var h = Math.floor(n / 100), r = n % 100, out = []; if (h) out.push(NUM[h] + ' hundred'); if (r) out.push(r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : '')); return out.join(' ') || 'zero'; }
  function sp(c) { return c.replace(/=\s*\?/g, ' equals what?').replace(/×/g, ' times ').replace(/÷/g, ' divided by ').replace(/−/g, ' minus ').replace(/\+/g, ' plus ').replace(/=/g, ' equals ').replace(/\d+/g, function (m) { return words(+m); }).replace(/ {2,}/g, ' ').replace(/ ([.,?!])/g, '$1').replace(/(^|[.!?] +(?:~+ +)?)([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); }); }
  function Q(c, s) { var t = s || sp(c); return t === c ? S(c) : S(c, t); }
  function X(a, b) { return a + ' × ' + b; }
  function rep(a, b) { var l = [b]; for (var i = 1; i < a; i++) l.push('+', b); return l; } // a groups of b, for the validator
  function AF(r, c, o) { return window.G23Fig && G23Fig.array ? G23Fig.array(r, c, o) : ''; }
  function eq(t) { return '<p class="pv-words">' + t + '</p>'; }
  function shop(items) { return '<div class="pv-shop">' + items.map(function (x) { return '<div><span class="pv-ico">' + x[0] + '</span><b>' + x[1] + '</b>' + x[2] + '</div>'; }).join('') + '</div>'; }
  var DIAL = { places: ['h', 't', 'o'] };
  // tool checks read the component state; the validator passes only { total }, so fall back to the total there
  function arrIs(R, C, cut) {
    return function (st) {
      if (st.rows === undefined) return st.total === R * C;
      return st.rows === R && st.cols === C && (cut == null || st.cut === cut || st.cut === C - cut);
    };
  }
  function ex(R, C, cut) { var e = { rows: R, cols: C, total: R * C }; if (cut != null) e.cut = cut; return e; }
  function shared(total, plates) { return function (st) { if (st.plates === undefined) return st.total === total; return st.leftover === 0 && st.equal && st.plates.length === plates; }; }
  function shareEx(total, plates) { var p = []; for (var i = 0; i < plates; i++) p.push(total / plates); return { plates: p, total: total }; }
  var cutDiag = { none: Q('Tap the scissors to cut the array first.'), move: Q('Move the cut. ~ Count the columns in each part.') };
  var rowsDiag = Q('Use the plus button for rows. ~ Make 4 rows of 7.');
  function cutDiagFn(st) { return st.cut == null ? cutDiag.none : cutDiag.move; }
  var shareDiag = { left: Q('Some are still in the pile. ~ Keep dealing.'), uneq: Q('The tables are not equal yet.') };
  function shareDiagFn(st) { return st.leftover ? shareDiag.left : shareDiag.uneq; }

  function rev(n) { return +String(n).split('').reverse().join(''); }
  function detectFact(a, b, p) {
    return function (v) {
      var ab = a * b, n = a === 9 ? b : a, d = Math.abs(v - ab);
      if (v === a + b) return ['adds'];
      if (p && (v === a * p + (b - p) || v === a * (b - p) + p || v === a * p)) return ['break-apart'];
      if ((a === 9 || b === 9) && ((ab > 9 && v === rev(ab) && v !== ab) || v === 10 * n - 1 || d === 10)) return ['nines-pattern'];
      if (d === a || d === b) return ['skip-count'];
      if (d === 1) return ['slip'];
      return ['count-error'];
    };
  }
  function factQ(group, a, b, say, p, extra) {
    return Object.assign({ group: group, dim: group === 'break' ? 'flexible' : 'procedure', claim: group, kind: 'dial', ans: a * b, data: { calc: rep(a, b) }, dial: DIAL, detect: detectFact(a, b, p), say: Q(say + ' ~ What is ' + X(a, b) + '?') }, extra || {});
  }
  function supportQ(group, a, b, say, fig, p) { return factQ(group, a, b, say, p, { support: true, fig: { html: fig } }); }
  function divQ(total, per, extra) {
    var q = total / per;
    return Object.assign({ group: 'divide', dim: 'procedure', claim: 'divide', kind: 'dial', ans: q, data: { total: total, per: per }, dial: DIAL,
      say: Q('What is ' + total + ' ÷ ' + per + '? ~ Think: ~ ' + per + ' times what is ' + total + '?'),
      detect: function (v) { if (Math.abs(v - q) === 1) return ['skip-count']; if (v === total - per || v === total + per) return ['adds']; return ['count-error']; } }, extra || {});
  }
  function story(a, b, say, fig) { return { group: 'story', claim: 'apply', kind: 'dial', ans: a * b, data: { calc: rep(a, b) }, dial: DIAL, detect: detectFact(a, b), fig: { html: fig }, say: Q(say) }; }
  function missing(total, per, say, fig) {
    var q = total / per;
    return { group: 'missing', claim: 'apply', kind: 'dial', ans: q, data: { total: total, per: per }, dial: DIAL, fig: { html: fig }, say: Q(say),
      detect: function (v) { if (Math.abs(v - q) === 1) return ['skip-count']; if (v === total - per || v === total + per) return ['adds']; return ['count-error']; } };
  }

  /* ---------- more than one way (the Flexible dimension): one fact found by two different strategies ---------- */
  var FX = { group: 'twoways', dim: 'flexible', claim: 'two-strategies' };
  function rot(list, k) { k = k % list.length; return list.slice(k).concat(list.slice(0, k)); }
  // base[0] is the right second strategy; base[1] is the factors added; base[2] is a broken-apart fact with one part not multiplied
  function flexTwo(a, b, how, base, k) {
    var ch = rot(base, k);
    return Object.assign({}, FX, { screens: [
      factQ('twoways', a, b, how, null, FX),
      Object.assign({}, FX, { kind: 'choose', fig: { html: eq(X(a, b) + ' = ' + a * b) }, say: Q('Which is a second way to find ' + X(a, b) + '?'), choices: ch, ans: ch.indexOf(base[0]),
        detect: function (i) { return ch[i] === base[1] ? ['adds'] : ch[i] === base[2] ? (/^10 ×/.test(base[2]) ? ['nines-pattern'] : ['break-apart']) : []; } })
    ] });
  }

  G23.module({
    id: 'md-facts', title: 'Times tables through strategies', grade: '3', strand: 'Multiplication and division', icon: '✖️', retainGroups: ['fives', 'nines', 'break'],
    claims: {
      'doubles': 'Uses doubles for the 4s and 8s (4 × 7 is double 2 × 7)',
      'fives': 'Uses a fives fact and adds or takes a group (6 × 8 = 5 × 8 + 8)',
      'nines': 'Uses ten groups take away one for the 9s (9 × 7 = 70 − 7)',
      'break': 'Breaks apart facts to 12 into known facts (6 × 12 = 6 × 10 + 6 × 2)',
      'divide': 'Uses a multiplication fact to divide (56 ÷ 8 = 7 because 8 × 7 = 56)',
      'apply': 'Uses facts in new situations',
      'two-strategies': 'Finds the same fact with two different strategies (doubles, fives, tens or breaking apart) and sees they agree'
    },
    misconceptions: {
      'adds': { label: 'Adds the numbers instead of multiplying (6 × 8 = 14)', foundational: true, warmup: 'mdf-groups' },
      'skip-count': { label: 'Skip-count slip: one group too many or too few (7 × 6 = 48)', warmup: 'mdf-skip' },
      'nines-pattern': { label: 'Nines pattern errors (9 × 7 = 64 or 73)', warmup: 'mdf-nines' },
      'break-apart': { label: 'Splits one factor but multiplies only one part (6 × 12 → 6 × 10 + 2)', foundational: true, warmup: 'mdf-break' },
      'count-error': { label: 'Fact errors with no clear pattern yet (no strategy to recover a forgotten fact)' }
    },
    probes: {
      'adds': { confirm: [1],
        screen: { kind: 'choose', say: Q('Quick question. ~ What does 6 × 8 mean?'), choices: ['6 groups of 8', '6 and 8 put together', '8 take away 6'], ans: 0 } },
      'skip-count': { confirm: [1, 2],
        screen: { kind: 'choose', say: Q('Quick question. ~ Count by sixes: ~ 6, 12, 18, 24. ~ What comes next?', 'Quick question. ~ Count by sixes: ~ six, twelve, eighteen, twenty-four. ~ What comes next?'), choices: ['30', '28', '36'], ans: 0 } },
      'nines-pattern': { confirm: [1, 2],
        screen: { kind: 'choose', say: Q('Quick question. ~ 9 × 6 is 10 × 6 take away what?'), choices: ['6', '1', '9'], ans: 0 } },
      // "2" multiplies only the 10 columns; "10 × 2" splits both factors: both are the break-apart error
      'break-apart': { confirm: [1, 2],
        screen: { kind: 'choose', fig: { html: AF(4, 12, { cut: 10 }) }, say: Q('Quick question. ~ 4 × 12 is cut into 4 × 10 and what?'), choices: ['4 × 2', '2', '10 × 2'], ans: 0 } }
    },
    warmups: {
      'mdf-groups': { title: '6 × 8 or 6 + 8?', skill: 'md-facts',
        demo: { skin: 'blocks', t: 4, o: 8, readout: 'live' },
        launch: 'Write 6 × 8 = 14 on the board. Ask: "Daniel wrote this. What do you think he did?"',
        steps: ['Draw 6 packs of 8 juice boxes (or 6 rows of 8 dots).', 'Count by eights together, or use 5 × 8 = 40 and one more 8: 48.', 'Show 48 in the blocks. Write 6 + 8 = 14 beside it and compare.'],
        talk: ['What does the 6 tell us? What does the 8 tell us?', 'When would 6 + 8 be the right question?'],
        listen: 'Listen for "6 groups of 8". Students who say 14 are reading × as +.' },
      'mdf-skip': { title: 'Skip counting without slipping', skill: 'md-facts',
        demo: { skin: 'blocks', t: 4, o: 2, readout: 'live' },
        launch: 'Ask: "What is 7 × 6?" Take answers. Expect some 36 and 48 as well as 42.',
        steps: ['Count by sixes on fingers together, slowly: 6, 12, 18, 24, 30, 36, 42.', 'Now use a landmark: 5 × 6 = 30, then 2 more sixes: 36, 42.', 'Show 42 in the blocks.'],
        talk: ['Which way is less likely to slip: counting all seven sixes, or starting at 5 × 6?', 'What landmark would you use for 8 × 6?'],
        listen: 'Listen for students using 5 × or 10 × as a landmark instead of counting every group.' },
      'mdf-nines': { title: 'Nines: ten groups take away one', skill: 'md-facts',
        demo: { skin: 'blocks', t: 7, readout: 'live' },
        launch: 'Show 7 tens: 7 × 10 = 70. Ask: "How can this help with 9 × 7?"',
        steps: ['Explain: 9 × 7 is one group of 7 fewer than 10 × 7.', 'Break a ten and take 7 away: 63.', 'Check with the pattern: 6 + 3 = 9, and the tens digit is one less than 7.'],
        talk: ['Yousef says 9 × 7 = 64. What did he take away?', 'Use the same idea for 9 × 8.'],
        listen: 'Listen for "take away one group of 7", not "take away 1".' },
      'mdf-break': { title: '12 × 6: ten groups and two groups', skill: 'md-facts',
        demo: { skin: 'blocks', t: 7, o: 2, readout: 'live' },
        launch: 'Draw a 6 × 12 array cut after 10 columns. Ask: "What are the two parts?"',
        steps: ['Name the parts: 6 × 10 = 60 and 6 × 2 = 12.', 'Add: 60 + 12 = 72. Show 72 in the blocks.', 'Show the mistake 60 + 2 = 62 and ask what was forgotten.'],
        talk: ['How many rows does the small part have?', 'How would you break apart 7 × 11?'],
        listen: 'Listen for "the small part is 6 × 2". Students who say 62 multiplied only the first part.' }
    },
    fb: {
      right: [S('Yes! ~ That\'s it.'), S('You got it!'), S('Well done!')],
      tryAgain: S('Not quite. ~ Have another try.'), onePlace: S('Try one step at a time.'),
      reveal: S('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: S('Not this time. ~ Here is the answer. ~ Next, ~ let\'s look at it together.'),
      showMe: S('Here is one way. ~ Take a look.'),
      slip: S('That looks like a small slip. ~ Here is the answer. ~ Let\'s try another one.'),
      reversed: S('Check the digits.'), packOnes: S('Check the ones.'), packTens: S('Check the tens.'), checkH: S('Check the hundreds.'), checkT: S('Check the tens.'), checkO: S('Check the ones.'), zeroTens: S('The tens digit is zero.'), zeroOnes: S('The ones digit is zero.'),
      dialHint: S('Not quite. ~ Start from a fact you know, ~ then add or take away a group.'),
      solveHint: S('Not quite. ~ Start from a fact you know.'),
      'hint_adds': S('Times means groups of. ~ It is not adding the two numbers.'),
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
        { kind: 'choose', predict: true, fig: { html: shop([['🧃', '7 packs', 'of juice'], ['📦', '6', 'boxes in each pack']]) },
          say: Q('For the class party, ~ we have 7 packs of juice. ~ Each pack has 6 boxes. ~~ What is the fastest way to find how many?'), choices: ['Count every box', 'Use a fact I know', 'Guess'],
          after: Q('Let\'s find some fast ways.') }
      ] },
      { key: 'explore', screens: [
        { kind: 'tool', tool: 'array', cfg: { rows: 2, cols: 6, maxRows: 10, maxCols: 10, readout: 'live' }, goal: arrIs(4, 6), example: ex(4, 6),
          say: Q('Here are 2 packs of 6 as an array. ~ Double it: ~ make 4 rows of 6.'), goalSay: Q('4 × 6 is double 2 × 6. ~ 12 and 12 make 24.') }
      ] },
      { key: 'discover', screens: [
        { kind: 'talk', fig: { html: '<div class="pv-shop"><div><b>double</b><span lang="ar" dir="rtl">ضِعف</span>two times as many</div><div><b>times table</b><span lang="ar" dir="rtl">جدول الضرب</span>facts to 10 × 10</div></div>' },
          say: Q('A strategy helps you find a fact you forget. ~ Doubling is one. ~ 4 is double 2, ~ and 8 is double 4.') },
        { kind: 'choose', predict: true, fig: { html: AF(7, 10) }, say: Q('Arjun wants 9 × 7. ~ He knows 7 × 10 = 70. ~~ Can that help him?'), choices: ['Yes', 'No', 'Not sure'], after: Q('Let\'s see.') },
        { kind: 'tool', tool: 'array', cfg: { rows: 7, cols: 10, cut: true, readout: 'live', allow: { rows: false, cols: false } }, goal: arrIs(7, 10, 9), example: ex(7, 10, 9),
          say: Q('This is 7 × 10, ~ 70. ~ Cut off one column.'), goalSay: Q('7 × 9 is 70 take away 7: ~ 63. ~ So 9 × 7 is 63.') },
        { kind: 'choose', ev: 'visual', claim: 'nines', fig: { html: AF(6, 10, { cut: 9 }) }, say: Q('Always, sometimes, or never? ~ 9 times a number is 10 times it, ~ take away one group.'),
          choices: ['Always', 'Sometimes', 'Never'], ans: 0, hint: Q('Look at the array. ~ 10 columns, ~ take away 1 column.'), right: Q('Always! ~ 9 × 6 is 60 take away 6: ~ 54.'),
          note: 'For a 9s fact, start with the 10s fact and take away [one group|one|nine].' }
      ] },
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'tool', tool: 'array', claim: 'fives', cfg: { rows: 8, cols: 6, cut: true, readout: 'live', allow: { rows: false, cols: false } }, check: arrIs(8, 6, 5), example: ex(8, 6, 5), diag: cutDiagFn,
          say: Q('8 × 6 is hard. ~ Cut off the 8 × 5 part.'), done: Q('8 × 5 is 40, ~ and one more group of 8 makes 48.'),
          note: 'After a fives fact, add [one more group|one more|a ten].' },
        { kind: 'choose', claim: 'doubles', fig: { html: eq('2 × 9 = 18') }, say: Q('2 × 9 is 18. ~ What is 4 × 9?'), choices: ['36', '20', '27'], ans: 0,
          hint: Q('4 is double 2. ~ Double 18.'), right: Q('Yes! ~ Double 18 is 36.'), note: '4 × is double 2 ×, and 8 × is double [4 ×|5 ×|2 ×].' },
        { kind: 'tool', tool: 'groups', claim: 'divide', cfg: { mode: 'share', total: 24, plates: 4, readout: 'live' }, check: shared(24, 4), example: shareEx(24, 4), diag: shareDiagFn,
          say: Q('Share 24 juice boxes ~ onto 4 plates.'), done: Q('6 on each plate. ~ 24 ÷ 4 = 6, ~ because 4 × 6 = 24.'),
          note: 'To divide, think of the [times fact|plus fact|biggest number].' },
        { kind: 'mynotes', ev: null, say: S('Now write your notes. ~ Tap the missing word in each one.') }
      ] },
      { key: 'guided', groups: ['strategy', 'nines', 'mistake', 'twoways'], bank: [
        { group: 'strategy', dim: 'flexible', claim: 'fives', screens: [
          { kind: 'choose', ev: 'guided', say: Q('To find 6 × 8, ~ which fact helps?'), choices: ['5 × 8, then one more 8', '6 + 8', '6 × 10, then add 8'], ans: 0, hint: Q('Which one is a fact you know, ~ plus one group?'), right: Q('Yes! ~ 5 eights, then one more eight.') },
          factQ('fives', 6, 8, '5 × 8 is 40.', null, { ev: 'guided', done: Q('48! ~ 40 + 8 = 48.') })
        ] },
        { group: 'strategy', dim: 'flexible', claim: 'doubles', screens: [
          { kind: 'choose', ev: 'guided', say: Q('To find 8 × 7, ~ which fact helps?'), choices: ['Double 4 × 7', '8 + 7', 'Double 8'], ans: 0, hint: Q('8 is double 4.'), right: Q('Yes! ~ 8 sevens is double 4 sevens.') },
          factQ('doubles', 8, 7, '4 × 7 is 28.', null, { ev: 'guided', done: Q('56! ~ Double 28 is 56.') })
        ] },
        { group: 'nines', dim: 'procedure', claim: 'nines', screens: [
          { kind: 'choose', ev: 'guided', say: Q('9 × 6: ~ start with 10 × 6 = 60. ~ Take away what?'), choices: ['6', '1', '9'], ans: 0, hint: Q('9 sixes is one six fewer than 10 sixes.'), right: Q('Yes! ~ Take away one group of 6.') },
          factQ('nines', 9, 6, '60 take away 6.', null, { ev: 'guided', done: Q('54! ~ 5 and 4 make 9, ~ a nines pattern.') })
        ] },
        { group: 'nines', dim: 'procedure', claim: 'nines', screens: [
          { kind: 'tool', tool: 'array', ev: 'guided', cfg: { rows: 8, cols: 10, cut: true, readout: 'live', allow: { rows: false, cols: false } }, check: arrIs(8, 10, 9), example: ex(8, 10, 9), diag: cutDiagFn,
            say: Q('8 × 10 is 80. ~ Cut off one column of 8.'), done: Q('8 × 9 is what is left.') },
          factQ('nines', 8, 9, '80 take away 8.', null, { ev: 'guided', fig: { html: AF(8, 10, { cut: 9 }) }, done: Q('72! ~ 80 − 8 = 72.') })
        ] },
        { group: 'mistake', dim: 'concept', claim: 'nines', kind: 'choose', ev: 'guided', fig: { html: eq('9 × 7 = ?') }, data: { n: 9 * 7, wrongN: 64 },
          say: Q('Yousef says 9 × 7 = 64. ~ Amara says 9 × 7 = 63. ~~ Who is right?', 'Yousef says nine times seven equals sixty-four. ~ Amara says nine times seven equals sixty-three. ~~ Who is right?'), choices: ['Yousef', 'Amara', 'Neither'], ans: 1,
          hint: Q('Start with 10 × 7 = 70. ~ Take away 7.'), right: Q('Amara is right. ~ 70 − 7 = 63.') },
        { group: 'mistake', dim: 'concept', claim: 'fives', kind: 'choose', ev: 'guided', fig: { html: eq('6 × 8 = ?') }, data: { n: 6 * 8, wrongN: 6 + 8 },
          say: Q('Daniel says 6 × 8 = 14. ~ Noura says 6 × 8 = 48. ~~ Who is right?'), choices: ['Daniel', 'Noura', 'Neither'], ans: 1,
          hint: Q('6 × 8 means 6 groups of 8.'), right: Q('Noura is right. ~ Daniel added 6 and 8.') },
        { group: 'twoways', dim: 'flexible', claim: 'two-strategies', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: eq('4 × 6 + 4 × 6 &nbsp;·&nbsp; 5 × 6 + 3 × 6') }, say: Q('Omar finds 8 × 6 by doubling 4 × 6. ~ Reem finds 5 × 6 + 3 × 6. ~~ Who is right?'), choices: ['Both of them', 'Only Omar', 'Only Reem'], ans: 0,
            hint: Q('Work out both ways. ~ Do they match?'), right: Q('Both! ~ 24 + 24 = 48, ~ and 30 + 18 = 48.') },
          factQ('twoways', 8, 6, 'Pick either way.', null, { ev: 'guided', dim: 'flexible', claim: 'two-strategies', done: Q('48, ~ both ways!') })
        ] },
        { group: 'twoways', dim: 'flexible', claim: 'two-strategies', screens: [
          { kind: 'tool', tool: 'array', ev: 'guided', cfg: { rows: 6, cols: 7, cut: true, readout: 'live', allow: { rows: false, cols: false } }, check: arrIs(6, 7, 5), example: ex(6, 7, 5), diag: cutDiagFn,
            say: Q('Lina uses fives for 6 × 7. ~ Cut off the 6 × 5 part.'), done: Q('30 + 12 = 42.') },
          { kind: 'choose', ev: 'guided', fig: { html: eq('6 × 7 = 42') }, say: Q('Which is a second way to find 6 × 7?'), choices: ['6 + 7', 'Double 3 × 7', '6 × 5 + 2'], ans: 1,
            hint: Q('6 is double 3.'), right: Q('Yes! ~ 3 × 7 is 21, ~ and double 21 is 42. ~ The same answer.') }
        ] }
      ] },
      { key: 'own', ev: 'independent', adaptive: true, groups: ['doubles', 'fives', 'nines', 'break', 'divide', 'twoways'], bank: [
        factQ('doubles', 4, 7, 'Use doubles.'), factQ('doubles', 8, 6, 'Use doubles.'), factQ('doubles', 8, 8, 'Use doubles.'), factQ('doubles', 8, 7, 'Use doubles.'),
        supportQ('doubles', 4, 8, 'Let\'s double. ~ 2 × 8 is 16. ~ 4 × 8 is double that.', eq('2 × 8 = 16')),
        { group: 'doubles', dim: 'concept', support: true, micro: true, microFor: ['adds'], screens: [
          { kind: 'talk', fig: { html: AF(3, 6) }, say: Q('3 × 6 means 3 rows of 6. ~ It is not 3 + 6. ~ Count by sixes: ~ 6, 12, 18.') },
          { kind: 'tool', tool: 'array', cfg: { rows: 2, cols: 7, maxRows: 8, maxCols: 8, readout: 'live' }, check: arrIs(4, 7), example: ex(4, 7), diag: function () { return rowsDiag; },
            say: Q('Here is 2 × 7. ~ Double the rows: ~ make 4 × 7.'), done: Q('4 × 7 is double 2 × 7: ~ 14 and 14 make 28.') },
          factQ('doubles', 4, 6, 'Double 2 × 6.', null, { done: Q('24! ~ 12 and 12 make 24.') })
        ] },
        factQ('fives', 6, 7, 'Use fives.'), factQ('fives', 6, 8, 'Use fives.'), factQ('fives', 7, 6, 'Use fives.'), factQ('fives', 6, 6, 'Use fives.'),
        supportQ('fives', 8, 6, 'Let\'s use the cut. ~ 8 × 5 is 40. ~ Add one more 8.', AF(8, 6, { cut: 5 }), 5),
        { group: 'fives', dim: 'concept', support: true, micro: true, microFor: ['skip-count'], screens: [
          { kind: 'talk', fig: { html: AF(7, 6, { cut: 5 }) }, say: Q('Counting by sixes is easy to slip. ~ Start at a fact you know: ~ 7 × 5 is 35. ~ Then add one more group of 7.') },
          { kind: 'tool', tool: 'array', cfg: { rows: 7, cols: 6, cut: true, readout: 'live', allow: { rows: false, cols: false } }, check: arrIs(7, 6, 5), example: ex(7, 6, 5), diag: cutDiagFn,
            say: Q('Cut off the 7 × 5 part.'), done: Q('35 + 7 = 42.') },
          factQ('fives', 6, 8, 'Start at 5 × 8 = 40.', null, { done: Q('48! ~ 40 and one more 8.') })
        ] },
        factQ('nines', 9, 7, 'Use tens.'), factQ('nines', 9, 6, 'Use tens.'), factQ('nines', 9, 8, 'Use tens.'), factQ('nines', 4, 9, 'Use tens.'),
        supportQ('nines', 9, 5, 'Let\'s use tens. ~ 10 × 5 is 50. ~ Take away one 5.', AF(5, 10, { cut: 9 })),
        { group: 'nines', dim: 'concept', support: true, micro: true, microFor: ['nines-pattern'], screens: [
          { kind: 'talk', fig: { html: AF(6, 10, { cut: 9 }) }, say: Q('9 × 6 is 10 × 6, ~ take away one group of 6. ~ 60 − 6 = 54. ~ Check: ~ 5 and 4 make 9.') },
          { kind: 'tool', tool: 'array', cfg: { rows: 7, cols: 10, cut: true, readout: 'live', allow: { rows: false, cols: false } }, check: arrIs(7, 10, 9), example: ex(7, 10, 9), diag: cutDiagFn,
            say: Q('This is 7 × 10. ~ Cut off one column of 7.'), done: Q('70 − 7 = 63.') },
          factQ('nines', 9, 7, '70 take away 7.', null, { done: Q('63! ~ 6 and 3 make 9.') })
        ] },
        factQ('break', 6, 12, 'Break it apart.', 10), factQ('break', 7, 11, 'Break it apart.', 10), factQ('break', 3, 12, 'Break it apart.', 10), factQ('break', 8, 12, 'Break it apart.', 10),
        supportQ('break', 5, 12, 'Let\'s use the cut. ~ 5 × 10 is 50. ~ 5 × 2 is 10.', AF(5, 12, { cut: 10 }), 10),
        { group: 'break', dim: 'concept', support: true, micro: true, microFor: ['break-apart'], screens: [
          { kind: 'talk', fig: { html: AF(4, 12, { cut: 10 }) }, say: Q('4 × 12 = 4 × 10 + 4 × 2. ~ Both parts keep all 4 rows. ~ 40 + 8 = 48, ~ not 40 + 2.') },
          { kind: 'tool', tool: 'array', cfg: { rows: 6, cols: 12, maxCols: 12, cut: true, readout: 'live', allow: { rows: false, cols: false } }, check: arrIs(6, 12, 10), example: ex(6, 12, 10), diag: cutDiagFn,
            say: Q('Cut 6 × 12 into 6 × 10 and 6 × 2.'), done: Q('60 + 12 = 72.') },
          factQ('break', 7, 12, '7 × 10 and 7 × 2.', 10, { done: Q('84! ~ 70 + 14 = 84.') })
        ] },
        divQ(56, 8), divQ(42, 6), divQ(63, 9), divQ(48, 12),
        { group: 'divide', dim: 'procedure', claim: 'divide', support: true, kind: 'tool', tool: 'groups', cfg: { mode: 'share', total: 30, plates: 5, readout: 'live' }, check: shared(30, 5), example: shareEx(30, 5), diag: shareDiagFn,
          say: Q('Let\'s share. ~ Deal 30 counters onto 5 plates. ~ How many on each?'), done: Q('6 on each plate. ~ 30 ÷ 5 = 6, ~ because 5 × 6 = 30.') },
        { group: 'divide', dim: 'concept', support: true, micro: true, microFor: [], screens: [
          { kind: 'talk', fig: { html: eq('6 × 7 = 42 &nbsp;→&nbsp; 42 ÷ 6 = 7') }, say: Q('Division undoes multiplication. ~ 6 × 7 = 42, ~ so 42 ÷ 6 = 7.') },
          { kind: 'tool', tool: 'groups', cfg: { mode: 'share', total: 18, plates: 3, readout: 'live' }, check: shared(18, 3), example: shareEx(18, 3), diag: shareDiagFn,
            say: Q('Share 18 onto 3 plates.'), done: Q('6 each. ~ 18 ÷ 3 = 6, ~ because 3 × 6 = 18.') },
          divQ(35, 5, { done: Q('7! ~ 5 × 7 = 35.') })
        ] },
        flexTwo(8, 6, 'Use doubles.', ['5 × 6 + 3 × 6', '8 + 6', '5 × 6 + 3'], 0),
        flexTwo(6, 7, 'Use fives.', ['Double 3 × 7', '6 + 7', '6 × 5 + 2'], 1),
        flexTwo(9, 8, 'Use tens.', ['5 × 8 + 4 × 8', '9 + 8', '10 × 8 − 1'], 2),
        flexTwo(4, 12, 'Break it apart.', ['Double 2 × 12', '4 + 12', '4 × 10 + 2'], 1),
        factQ('twoways', 8, 6, 'Two ways meet. ~ Double 4 × 6: ~ 24 + 24. ~ Or 5 × 6 + 3 × 6: ~ 30 + 18.', null, { dim: 'flexible', claim: 'two-strategies', support: true, fig: { html: eq('4 × 6 + 4 × 6 &nbsp;·&nbsp; 5 × 6 + 3 × 6') } }),
        { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
          { kind: 'talk', fig: { html: AF(8, 7, { cut: 5 }) + eq('4 × 7 + 4 × 7') }, say: Q('Two ways to find 8 × 7. ~ Use fives: ~ 8 × 5 + 8 × 2 = 40 + 16. ~ Or double 4 × 7: ~ 28 + 28. ~ Both make 56.') },
          { kind: 'choose', fig: { html: eq('6 × 9 = 54') }, say: Q('Which is a second way to find 6 × 9?'), choices: ['Double 3 × 9', '6 + 9'], ans: 0, hint: Q('6 is double 3.'), right: Q('Yes! ~ 27 + 27 = 54. ~ The same answer.') }
        ] }
      ] },
      { key: 'transfer', ev: 'transfer', groups: ['story', 'missing'], bank: [
        story(8, 4, 'At a desert camp near Riyadh, ~ 8 buggies each have 4 wheels. ~~ How many wheels altogether?', shop([['🏜️', '8', 'buggies'], ['🛞', '4', 'wheels each']])),
        story(9, 6, 'A bakery in Paris packs croissants in boxes of 6. ~ It sells 9 boxes. ~~ How many croissants is that?', shop([['🥐', '9', 'boxes'], ['📦', '6', 'in each box']])),
        missing(48, 8, 'Ji-woo has 48 stickers. ~ She puts 8 on each page. ~~ How many pages does she fill?', shop([['⭐', '48', 'stickers'], ['📄', '8', 'on each page']])),
        missing(63, 9, 'At a school in Tokyo, ~ 63 students line up in rows of 9. ~~ How many rows are there?', shop([['🧒', '63', 'students'], ['➡️', '9', 'in each row']]))
      ] }
    ]
  });
})();
