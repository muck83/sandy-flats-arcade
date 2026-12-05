/* Module: Shortcuts that always work (md-properties, Grade 3, 3.OA.5), built for AISR Grade 3 Unit 3, "Relating
   Multiplication to Division". The commutative property (turn an array: 4 × 6 = 6 × 4), the distributive property with
   an array cut line (7 × 8 = 7 × 5 + 7 × 3), and multiplying by 1 and 0. Tool: the C1 array builder (g23/arrays.js),
   with turning and a cut line. The detective separates: not trusting a turned fact, a broken-apart fact where only one
   part is multiplied (6 × 7 → 6 × 5 + 2), adding the factors, a skip-count slip, and 3 × 0 = 3.
   Contexts: courtyard tiles, majlis cushions and boxes of dates in Riyadh; a garden in Nairobi, windows in Seoul and a
   stadium in Madrid. Every product is re-derived by g23/tools/validate.js from repeated addition. */
(function () {
  var S = G23.S;
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function words(n) { var h = Math.floor(n / 100), r = n % 100, out = []; if (h) out.push(NUM[h] + ' hundred'); if (r) out.push(r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : '')); return out.join(' ') || 'zero'; }
  // the spoken form of a caption: numbers in words, signs read out
  function sp(c) { return c.replace(/=\s*\?/g, ' equals what?').replace(/×/g, ' times ').replace(/−/g, ' minus ').replace(/\+/g, ' plus ').replace(/=/g, ' equals ').replace(/\d+/g, function (m) { return words(+m); }).replace(/ {2,}/g, ' ').replace(/ ([.,?!])/g, '$1').replace(/(^|[.!?] +(?:~+ +)?)([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); }); }
  function Q(c, s) { var t = s || sp(c); return t === c ? S(c) : S(c, t); }
  function X(a, b) { return a + ' × ' + b; }
  function rep(a, b) { var l = [b]; for (var i = 1; i < a; i++) l.push('+', b); return l; } // a groups of b, for the validator
  function rot(list, k) { k = k % list.length; return list.slice(k).concat(list.slice(0, k)); }
  // still pictures from g23/arrays.js (empty where the component is not loaded, e.g. the validator)
  function AF(r, c, o) { return window.G23Fig && G23Fig.array ? G23Fig.array(r, c, o) : ''; }
  function GF(g, n, o) { return window.G23Fig && G23Fig.groups ? G23Fig.groups(g, n, o) : ''; }
  function pair(a, b) { return '<div style="display:flex;gap:22px;justify-content:center;align-items:center;flex-wrap:wrap">' + a + b + '</div>'; }
  function eq(t) { return '<p class="pv-words">' + t + '</p>'; }
  // array checks work on the builder's state; the validator passes only { total }, so fall back to the total there
  function arrIs(R, C, cut) {
    return function (st) {
      if (st.rows === undefined) return st.total === R * C;
      return st.rows === R && st.cols === C && (cut == null || st.cut === cut || st.cut === C - cut);
    };
  }
  function ex(R, C, cut) { var e = { rows: R, cols: C, total: R * C }; if (cut != null) e.cut = cut; return e; }

  function detectMul(a, b, p) {
    return function (v) {
      var ab = a * b;
      if (p && (v === a * p + (b - p) || v === a * (b - p) + p || v === a * p || v === a * (b - p))) return ['break-apart'];
      if (v === a + b) return ['adds'];
      if (Math.abs(v - ab) === a || Math.abs(v - ab) === b) return ['skip-count'];
      if (Math.abs(v - ab) === 1) return ['slip'];
      return ['count-error'];
    };
  }
  var cutDiag = { none: Q('Tap the scissors to cut the array first.'), move: Q('Move the cut. ~ Count the columns in each part.') };
  function cutDiagFn(st) { return st.cut == null ? cutDiag.none : cutDiag.move; }
  var turnDiag = Q('Use the plus and minus buttons. ~ Rows go across, ~ columns go down.');

  // own: turn a known fact
  function turnQ(a, b, k, extra) {
    var ab = a * b, base = [String(ab), 'Count again to find out', String(a + b)], ch = rot(base, k);
    return Object.assign({ group: 'turn', dim: 'concept', claim: 'commute', kind: 'choose', say: Q('You know ' + X(a, b) + ' = ' + ab + '. ~ What is ' + X(b, a) + '?'), choices: ch, ans: ch.indexOf(String(ab)),
      detect: function (i) { return ch[i] === base[1] ? ['no-commute'] : ch[i] === base[2] ? ['adds'] : []; } }, extra || {});
  }
  function turnTool(a, b, say, extra) {
    return Object.assign({ group: 'turn', dim: 'concept', claim: 'commute', kind: 'tool', tool: 'array', cfg: { rows: a, cols: b, readout: 'live' }, check: arrIs(b, a), example: ex(b, a), diag: function () { return turnDiag; },
      say: say, done: Q(X(b, a) + ' is ' + a * b + ' too. ~ Turning keeps the total.'), detect: function () { return ['no-commute']; } }, extra || {});
  }
  // own: place the cut line
  function cutQ(a, b, p, support) {
    return { group: 'cut', dim: 'flexible', claim: 'split', kind: 'tool', tool: 'array', support: !!support, cfg: { rows: a, cols: b, cut: true, readout: support ? 'live' : 'toggle', allow: { rows: false, cols: false } },
      check: arrIs(a, b, p), example: ex(a, b, p), diag: cutDiagFn, detect: function () { return ['count-error']; },
      say: support ? Q('Let\'s cut it together. ~ Tap the scissors, ~ then move the cut until one part is ' + X(a, p) + '.') : Q('Cut ' + X(a, b) + ' into ' + X(a, p) + ' and ' + X(a, b - p) + '.'),
      done: Q(X(a, b) + ' = ' + X(a, p) + ' + ' + X(a, b - p) + '.') };
  }
  // own: use the split to find the product
  function splitQ(a, b, p, support) {
    var it = { group: 'split', dim: 'procedure', claim: 'split', kind: 'dial', ans: a * b, data: { calc: rep(a, b) }, dial: { places: ['h', 't', 'o'] }, detect: detectMul(a, b, p),
      fig: { html: eq(X(a, b) + ' = ' + X(a, p) + ' + ' + X(a, b - p)) }, say: Q('What is ' + X(a, b) + '? ~ Use the two parts.') };
    if (support) { it.support = true; it.fig = { html: AF(a, b, { cut: p }) }; it.say = Q('Let\'s use the cut. ~ ' + X(a, p) + ' is ' + a * p + '. ~ ' + X(a, b - p) + ' is ' + a * (b - p) + '. ~ What is ' + X(a, b) + '?'); }
    return it;
  }
  // own: times 0 and times 1
  function zeroQ(a, b, k) {
    var n = a || b, base = ['0', String(n), String(n * 10)], ch = rot(base, k);
    return { group: 'zero', dim: 'concept', claim: 'zero-one', kind: 'choose', say: Q('What is ' + X(a, b) + '?'), choices: ch, ans: ch.indexOf('0'),
      detect: function (i) { return ch[i] === base[1] ? ['zero-one'] : ['count-error']; } };
  }
  function oneQ(a, b, k) {
    var n = a === 1 ? b : a, base = [String(n), String(n + 1), '1'], ch = rot(base, k);
    return { group: 'zero', dim: 'concept', claim: 'zero-one', kind: 'choose', say: Q('What is ' + X(a, b) + '?'), choices: ch, ans: ch.indexOf(String(n)),
      detect: function (i) { return ch[i] === base[1] ? ['adds'] : ['zero-one']; } };  // n + 1 is adding the 1; "1" is the times-1 rule muddled
  }
  function missing(a, b, p, say, spoken, fig) {
    return { group: 'missing', claim: 'apply', kind: 'dial', ans: a * (b - p), data: { calc: rep(a, b - p) }, dial: { places: ['h', 't', 'o'] }, fig: { html: fig }, say: Q(say, spoken),
      detect: function (v) { if (v === a * p || v === b - p) return ['break-apart']; if (v === a + (b - p)) return ['adds']; if (Math.abs(v - a * (b - p)) === a) return ['skip-count']; return ['count-error']; } };
  }
  function compare(aR, aC, bR, bC, name, say, spoken, fig) {
    var A = aR * aC, B = bR * bC, ch = [name + ' A', name + ' B', 'The same'], ans = A === B ? 2 : A > B ? 0 : 1;
    return { group: 'compare', claim: 'apply', kind: 'choose', say: Q(say, spoken), choices: ch, ans: ans, data: { aVal: A, bVal: B }, fig: { html: fig },
      detect: function () { return A === B ? ['no-commute'] : ['count-error']; } };
  }
  function shop(items) { return '<div class="pv-shop">' + items.map(function (x) { return '<div><span class="pv-ico">' + x[0] + '</span><b>' + x[1] + '</b>' + x[2] + '</div>'; }).join('') + '</div>'; }

  /* ---------- more than one way (the Flexible dimension): one product found by two shortcuts ---------- */
  var FX = { group: 'twoways', dim: 'flexible', claim: 'flexible' };
  function flexDouble(a, b, p, k) { // a cut, then recognise a double as a second way (a is even)
    var h = a / 2, base = [X(h, b) + ' + ' + X(h, b), X(a, p) + ' + ' + (b - p), a + ' + ' + b], ch = rot(base, k);
    return Object.assign({}, FX, { screens: [
      { kind: 'dial', fig: { html: AF(a, b, { cut: p }) }, ans: a * b, data: { calc: rep(a, b) }, dial: { places: ['h', 't', 'o'] }, detect: detectMul(a, b, p),
        say: Q('What is ' + X(a, b) + '? ~ Use the cut: ~ ' + X(a, p) + ' + ' + X(a, b - p) + '.') },
      { kind: 'choose', fig: { html: eq(X(a, b) + ' = ' + a * b) }, say: Q('Which is a second way to find ' + X(a, b) + '?'), choices: ch, ans: ch.indexOf(base[0]),
        detect: function (i) { return ch[i] === base[1] ? ['break-apart'] : ch[i] === base[2] ? ['adds'] : []; } }
    ] });
  }
  function flexTurn(a, b, p) { // a cut, then show the same product as the turned array
    return Object.assign({}, FX, { screens: [
      { kind: 'dial', fig: { html: AF(a, b, { cut: p }) }, ans: a * b, data: { calc: rep(a, b) }, dial: { places: ['h', 't', 'o'] }, detect: detectMul(a, b, p),
        say: Q('What is ' + X(a, b) + '? ~ Use the two parts.') },
      turnTool(a, b, Q('Show ' + X(a, b) + ' a second way. ~ Turn the array into ' + b + ' rows of ' + a + '.'), FX)
    ] });
  }
  function flexCuts(a, b, p1, p2, k) { // two different cuts of the same array
    var b1 = [X(a, p1) + ' + ' + X(a, b - p1), X(a, p1) + ' + ' + (b - p1), a + ' + ' + b], c1 = rot(b1, k);
    var b2 = [X(a, p2) + ' + ' + X(a, b - p2), X(a, p2) + ' + ' + (b - p2), X(a, p1) + ' + ' + X(a, p2)], c2 = rot(b2, k + 1);
    return Object.assign({}, FX, { screens: [
      { kind: 'choose', fig: { html: AF(a, b, { cut: p1 }) }, say: Q('Which shows this cut of ' + X(a, b) + '?'), choices: c1, ans: c1.indexOf(b1[0]),
        detect: function (i) { return c1[i] === b1[1] ? ['break-apart'] : c1[i] === b1[2] ? ['adds'] : []; } },
      { kind: 'choose', fig: { html: AF(a, b, { cut: p2 }) }, say: Q('Here is a second way to cut the same ' + X(a, b) + '. ~ Which shows it?'), choices: c2, ans: c2.indexOf(b2[0]),
        detect: function (i) { return c2[i] === b2[1] ? ['break-apart'] : ['count-error']; } }
    ] });
  }

  G23.module({
    id: 'md-properties', title: 'Shortcuts that always work', grade: '3', strand: 'Multiplication and division', icon: '🔀', retainGroups: ['turn', 'split', 'zero'],
    claims: {
      'commute': 'Knows a turned fact without counting again (3 × 7 = 7 × 3)',
      'split': 'Cuts an array into two easier parts and adds them (7 × 8 = 7 × 5 + 7 × 3)',
      'zero-one': 'Multiplies by 0 and 1 and says why (5 groups of 0 is 0)',
      'apply': 'Uses the shortcuts in new situations',
      'flexible': 'Finds the same product more than one way (a cut, a double or a turned array) and sees that the answers match'
    },
    misconceptions: {
      'no-commute': { label: 'Does not trust that 7 × 3 = 3 × 7, and counts the turned fact again', foundational: true, warmup: 'mdp-turn' },
      'break-apart': { label: 'Splits one factor but multiplies only one part (6 × 7 → 6 × 5 + 2)', foundational: true, warmup: 'mdp-cut' },
      'adds': { label: 'Adds the numbers instead of multiplying (3 × 5 = 8)', foundational: true, warmup: 'mdp-groups' },
      'zero-one': { label: 'Thinks 3 × 0 = 3 or 3 × 1 = 4', warmup: 'mdp-zero' },
      'skip-count': { label: 'Skip-count slip: one group too many or too few' },
      'count-error': { label: 'Calculation errors, no clear pattern yet' }
    },
    probes: {
      'no-commute': { confirm: [1], alt: { 2: 'adds' },
        screen: { kind: 'choose', say: Q('Quick question. ~ 4 × 6 is 24. ~ What is 6 × 4?'), choices: ['24', 'Count again to find out', '10'], ans: 0 } },
      // "2" multiplies only the 5 columns; "5 × 2" splits both factors: both are the break-apart error
      'break-apart': { confirm: [1, 2],
        screen: { kind: 'choose', fig: { html: AF(6, 7, { cut: 5 }) }, say: Q('Quick question. ~ This 6 × 7 array is cut after 5 columns. ~ What is the small part?'), choices: ['6 × 2', '2', '5 × 2'], ans: 0 } },
      'adds': { confirm: [1],
        screen: { kind: 'choose', say: Q('Quick question. ~ What does 3 × 5 mean?'), choices: ['3 groups of 5', '3 and 5 put together', '5 take away 3'], ans: 0 } },
      'zero-one': { confirm: [1, 2],
        screen: { kind: 'choose', fig: { html: GF(5, 0, { plates: true }) }, say: Q('Quick question. ~ 5 plates, ~ with 0 dates on each. ~ How many dates?'), choices: ['0', '5', '1'], ans: 0 } }
    },
    warmups: {
      'mdp-turn': { title: 'Does turning change the total?', skill: 'md-properties',
        demo: { skin: 'blocks', t: 2, o: 4, readout: 'live' },
        launch: 'Draw 4 rows of 6 tiles. Ask: "If I turn the courtyard to 6 rows of 4, are there more tiles, fewer or the same?" Thumbs up, down or sideways.',
        steps: ['Take votes before turning anything.', 'Turn the drawing (or rotate the paper). Count by fours together: 24. Show the 24 in the blocks.', 'Write 4 × 6 = 6 × 4 = 24. Ask for another pair a student knows.'],
        talk: ['Why do we not need to count again after turning?', 'If you know 3 × 9, what other fact do you know for free?'],
        listen: 'Listen for "it is the same tiles, just turned". Students who count again do not yet trust that a turned array keeps its total.' },
      'mdp-cut': { title: 'Where did the second part go?', skill: 'md-properties',
        demo: { skin: 'blocks', t: 4, o: 2, readout: 'live' },
        launch: 'Draw a 6 × 7 array and cut it after 5 columns. Write: Omar says 6 × 5 + 2 = 32. Lina says 6 × 5 + 6 × 2 = 42.',
        steps: ['Pairs decide who is right and point to the small part.', 'Count the small part together: 6 rows of 2, not 2.', 'Show 42 in the blocks: 30 and 12.'],
        talk: ['How many rows does each part have?', 'Cut 7 × 8 a different way. Does it still make 56?'],
        listen: 'Listen for "both parts keep all the rows". Students who say 32 multiplied only the first part.' },
      'mdp-groups': { title: '3 × 5: groups, not a sum', skill: 'md-properties',
        demo: { skin: 'blocks', t: 1, o: 5, readout: 'live' },
        launch: 'Show 3 rows of 5 counters. Ask: "Is this 3 + 5 or 3 × 5?"',
        steps: ['Count the counters by fives: 5, 10, 15.', 'Show 3 + 5 as just 8 counters beside it. Compare.', 'Write 3 × 5 = 15: 3 groups of 5.'],
        talk: ['What does the 3 tell us? What does the 5 tell us?', 'Tell a story for 4 × 6 about majlis cushions.'],
        listen: 'Listen for "groups of". Students who say 8 are reading × as +.' },
      'mdp-zero': { title: 'Empty plates', skill: 'md-properties',
        demo: { skin: 'blocks', readout: 'live' },
        launch: 'Draw 5 empty plates. Ask: "5 plates with 0 dates on each. How many dates?"',
        steps: ['Vote: 0, 5 or 1?', 'Point to each plate: nothing, nothing, nothing. 5 × 0 = 0.', 'Put 1 date on each plate: 5 × 1 = 5.'],
        talk: ['Why is 5 × 0 not 5?', 'What is 100 × 0? What is 100 × 1?'],
        listen: 'Listen for "groups of nothing". Students who say 5 are treating × 0 like + 0.' }
    },
    fb: {
      right: [S('Yes! ~ That\'s it.'), S('You got it!'), S('Well done!')],
      tryAgain: S('Not quite. ~ Have another try.'), onePlace: S('Try one step at a time.'),
      reveal: S('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: S('Not this time. ~ Here is the answer. ~ Next, ~ let\'s look at it together.'),
      showMe: S('Here is one way. ~ Take a look.'),
      slip: S('That looks like a small slip. ~ Here is the answer. ~ Let\'s try another one.'),
      reversed: S('Check the digits.'), packOnes: S('Check the ones.'), packTens: S('Check the tens.'), checkH: S('Check the hundreds.'), checkT: S('Check the tens.'), checkO: S('Check the ones.'), zeroTens: S('The tens digit is zero.'), zeroOnes: S('The ones digit is zero.'),
      dialHint: S('Not quite. ~ Work out each part, ~ then add the parts.'),
      solveHint: S('Not quite. ~ Think of the array: ~ rows times columns.'),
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
        { kind: 'choose', predict: true, fig: { html: shop([['🟫', '4 rows', 'of 6 tiles'], ['🟫', '6 rows', 'of 4 tiles']]) },
          say: Q('Two courtyards in Riyadh. ~ One has 4 rows of 6 tiles. ~ The other has 6 rows of 4. ~~ Which has more tiles?'), choices: ['4 rows of 6', '6 rows of 4', 'The same'], after: Q('Let\'s build one and see.') }
      ] },
      { key: 'explore', screens: [
        { kind: 'tool', tool: 'array', cfg: { rows: 4, cols: 6, maxRows: 8, maxCols: 8, readout: 'live' }, goal: arrIs(6, 4), example: ex(6, 4),
          say: Q('Here are 4 rows of 6 tiles. ~ Change it to 6 rows of 4. ~ Watch the total.'),
          goalSay: Q('6 rows of 4 is 24, ~ the same as 4 rows of 6. ~ Turning keeps the total.') }
      ] },
      { key: 'discover', screens: [
        { kind: 'talk', fig: { html: '<div class="pv-shop"><div><b>row</b><span lang="ar" dir="rtl">صف</span>goes across ➡</div><div><b>column</b><span lang="ar" dir="rtl">عمود</span>goes down ⬇</div><div><b>×</b><span lang="ar" dir="rtl">ضرب</span>times</div></div>' + AF(4, 6, { cell: 22 }) },
          say: Q('A row goes across. ~ A column goes down. ~ 4 rows of 6 is 4 × 6. ~ We say 4 times 6.') },
        { kind: 'choose', predict: true, fig: { html: AF(7, 8) }, say: Q('This courtyard is 7 × 8, ~ a hard fact. ~ If we cut it into two parts, ~ will the total change?'),
          choices: ['It gets bigger', 'It stays the same', 'It gets smaller'], after: Q('Cut it and see.') },
        { kind: 'tool', tool: 'array', cfg: { rows: 7, cols: 8, cut: true, readout: 'live', allow: { rows: false, cols: false } }, goal: arrIs(7, 8, 5), example: ex(7, 8, 5),
          say: Q('Tap the scissors. ~ Move the cut so one part is 7 × 5.'),
          goalSay: Q('7 × 5 is 35, ~ and 7 × 3 is 21. ~ 35 + 21 = 56, ~ the same as 7 × 8.') },
        { kind: 'choose', ev: 'visual', claim: 'commute', fig: { html: pair(AF(3, 8, { cell: 18 }), AF(8, 3, { cell: 18 })) }, say: Q('Always, sometimes, or never? ~ Turning an array changes the total.'),
          choices: ['Always', 'Sometimes', 'Never'], ans: 2, hint: Q('Is it the same counters, just turned?'), right: Q('Never! ~ 3 × 8 and 8 × 3 are both 24.'),
          note: 'Turning an array [keeps|changes] the total, so 3 × 8 = 8 × 3.' }
      ] },
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'tool', tool: 'array', claim: 'split', cfg: { rows: 6, cols: 7, cut: true, readout: 'live', allow: { rows: false, cols: false } }, check: arrIs(6, 7, 5), example: ex(6, 7, 5), diag: cutDiagFn,
          say: Q('6 × 7 is hard. ~ Cut off a 6 × 5 part.'), done: Q('6 × 7 = 6 × 5 + 6 × 2. ~ 30 + 12 = 42.'),
          note: 'To use a hard fact, cut the array into two easy parts and [add|take away|multiply] them.' },
        { kind: 'choose', claim: 'split', fig: { html: AF(6, 7, { cut: 5 }) }, say: Q('After the cut, ~ how many rows does each part have?'), choices: ['6 rows', '5 rows', '2 rows'], ans: 0,
          hint: Q('Count the rows going down each part.'), right: Q('Yes! ~ Both parts keep all 6 rows: ~ 6 × 5 and 6 × 2.'), note: 'When we cut an array, both parts keep all the [rows|columns].' },
        { kind: 'choose', claim: 'zero-one', fig: { html: GF(5, 0, { plates: true }) }, say: Q('5 plates, ~ with 0 dates on each. ~ How many dates?'), choices: ['0', '5', '50'], ans: 0,
          hint: Q('Look at each plate. ~ What is on it?'), right: Q('0! ~ 5 × 0 = 0. ~ 5 groups of nothing is nothing.'), note: 'Any number times 0 is [0|the same number|1].' },
        { kind: 'choose', claim: 'zero-one', fig: { html: GF(6, 1, { plates: true }) }, say: Q('6 plates, ~ with 1 date on each. ~ How many dates?'), choices: ['6', '7', '1'], ans: 0,
          hint: Q('Count the dates.'), right: Q('6! ~ 6 × 1 = 6.'), note: 'Any number times 1 is [the same number|0|one more].' },
        { kind: 'mynotes', ev: null, say: S('Now write your notes. ~ Tap the missing word in each one.') }
      ] },
      { key: 'guided', groups: ['turn', 'cut', 'mistake', 'twoways'], bank: [
        turnTool(2, 9, Q('Reem knows 2 × 9 = 18. ~ Turn the array into 9 rows of 2.'), { ev: 'guided' }),
        (function () { var ch = ['3 × 8 = 24', '3 × 8 = 11', '3 × 8 = 38']; return { group: 'turn', dim: 'concept', claim: 'commute', kind: 'choose', ev: 'guided', say: Q('Faisal knows 8 × 3 = 24. ~ What else does he know?'), choices: ch, ans: ch.indexOf(X(3, 8) + ' = ' + 3 * 8),
          hint: Q('Turn the array in your head.'), right: Q('Yes! ~ 3 × 8 = 8 × 3 = 24.') }; })(),
        { group: 'cut', dim: 'procedure', claim: 'split', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: AF(8, 7) }, say: Q('To find 8 × 7, ~ which cut helps?'), choices: ['8 × 5 + 8 × 2', '8 × 5 + 2', '8 + 7'], ans: 0,
            hint: Q('Both parts need all 8 rows.'), right: Q('Yes! ~ 8 fives and 8 twos.') },
          { kind: 'dial', ev: 'guided', fig: { html: AF(8, 7, { cut: 5 }) }, ans: 56, data: { calc: rep(8, 7) }, dial: { places: ['h', 't', 'o'] }, detect: detectMul(8, 7, 5),
            say: Q('8 × 5 is 40, ~ and 8 × 2 is 16. ~ What is 8 × 7?'), done: Q('56! ~ 40 + 16 = 56.') }
        ] },
        { group: 'cut', dim: 'procedure', claim: 'split', screens: [
          { kind: 'tool', tool: 'array', ev: 'guided', cfg: { rows: 9, cols: 6, cut: true, readout: 'live', allow: { rows: false, cols: false } }, check: arrIs(9, 6, 5), example: ex(9, 6, 5), diag: cutDiagFn,
            say: Q('9 × 6: ~ cut off a 9 × 5 part.'), done: Q('9 × 6 = 9 × 5 + 9 × 1.') },
          { kind: 'dial', ev: 'guided', fig: { html: AF(9, 6, { cut: 5 }) }, ans: 54, data: { calc: rep(9, 6) }, dial: { places: ['h', 't', 'o'] }, detect: detectMul(9, 6, 5),
            say: Q('9 × 5 is 45, ~ and 9 × 1 is 9. ~ What is 9 × 6?'), done: Q('54! ~ 45 + 9 = 54.') }
        ] },
        { group: 'mistake', dim: 'concept', claim: 'split', kind: 'choose', ev: 'guided', fig: { html: eq('6 × 7 = ?') }, data: { n: 6 * 7, wrongN: 6 * 5 + 2 },
          say: Q('Omar says 6 × 7 = 6 × 5 + 2 = 32. ~ Lina says 6 × 7 = 6 × 5 + 6 × 2 = 42. ~~ Who is right?'), choices: ['Omar', 'Lina', 'Neither'], ans: 1,
          hint: Q('How many rows does the small part have?'), right: Q('Lina is right. ~ The small part is 6 × 2, ~ not just 2.') },
        { group: 'mistake', dim: 'concept', claim: 'zero-one', kind: 'choose', ev: 'guided', fig: { html: eq('9 × 0 = ?') }, data: { n: 0, wrongN: 9 },
          say: Q('Ji-woo says 9 × 0 = 9. ~ Arjun says 9 × 0 = 0. ~~ Who is right?'), choices: ['Ji-woo', 'Arjun', 'Neither'], ans: 1,
          hint: Q('9 groups of 0. ~ How many is that?'), right: Q('Arjun is right. ~ 9 groups of nothing is nothing.') },
        { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: pair(AF(6, 8, { cut: 5, cell: 20 }), eq('3 × 8 + 3 × 8')) }, say: Q('Noura finds 6 × 8 as 6 × 5 + 6 × 3. ~ Daniel doubles 3 × 8. ~~ Who is right?'), choices: ['Both of them', 'Only Noura', 'Only Daniel'], ans: 0,
            hint: Q('Work out both ways. ~ Do they match?'), right: Q('Both! ~ 30 + 18 = 48, ~ and 24 + 24 = 48.') },
          { kind: 'dial', ev: 'guided', fig: { html: eq('6 × 8 = 6 × 5 + 6 × 3 = 3 × 8 + 3 × 8') }, ans: 48, data: { calc: rep(6, 8) }, dial: { places: ['h', 't', 'o'] }, detect: detectMul(6, 8, 5),
            say: Q('Use either way. ~ What is 6 × 8?'), done: Q('48, ~ both ways!') }
        ] },
        { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
          { kind: 'dial', ev: 'guided', fig: { html: AF(4, 7, { cut: 5 }) }, ans: 28, data: { calc: rep(4, 7) }, dial: { places: ['h', 't', 'o'] }, detect: detectMul(4, 7, 5),
            say: Q('Yousef cuts 4 × 7 into 4 × 5 and 4 × 2. ~ What is 4 × 7?'), done: Q('28! ~ 20 + 8 = 28.') },
          turnTool(4, 7, Q('Now show 4 × 7 a second way. ~ Turn the array into 7 rows of 4.'), { ev: 'guided', group: 'twoways', dim: 'flexible', claim: 'flexible' })
        ] }
      ] },
      { key: 'own', ev: 'independent', adaptive: true, groups: ['turn', 'cut', 'split', 'zero', 'twoways'], bank: [
        turnQ(3, 7, 0), turnQ(4, 9, 1), turnQ(6, 8, 2), turnQ(5, 9, 1),
        turnTool(3, 7, Q('Let\'s turn it together. ~ Make 7 rows of 3. ~ Does the total change?'), { support: true }),
        { group: 'turn', dim: 'concept', support: true, micro: true, microFor: ['no-commute'], screens: [
          { kind: 'talk', fig: { html: pair(AF(2, 5, { cell: 26 }), AF(5, 2, { cell: 26 })) }, say: Q('2 rows of 5 ~ and 5 rows of 2. ~ It is the same 10 counters, ~ just turned. ~ So 2 × 5 = 5 × 2.') },
          turnTool(4, 7, Q('Turn this 4 × 7 array into 7 × 4.')),
          { kind: 'choose', fig: { html: eq('4 × 7 = 28') }, say: Q('4 × 7 is 28. ~ What is 7 × 4?'), choices: ['28', '11', 'Count again to find out'], ans: 0, right: Q('28! ~ No need to count again.') }
        ] },
        cutQ(6, 7, 5), cutQ(7, 8, 5), cutQ(4, 9, 5), cutQ(8, 6, 5), cutQ(3, 7, 5, true),
        { group: 'cut', dim: 'procedure', support: true, micro: true, microFor: [], screens: [
          { kind: 'talk', fig: { html: AF(4, 7, { cut: 5 }) }, say: Q('The cut goes down between two columns. ~ Count the columns on the left: ~ 5. ~ So the left part is 4 × 5.') },
          { kind: 'tool', tool: 'array', cfg: { rows: 4, cols: 7, cut: true, readout: 'live', allow: { rows: false, cols: false } }, check: arrIs(4, 7, 5), example: ex(4, 7, 5), diag: cutDiagFn,
            say: Q('Now you cut it. ~ Make a 4 × 5 part.'), done: Q('4 × 7 = 4 × 5 + 4 × 2.') }
        ] },
        splitQ(6, 7, 5), splitQ(7, 8, 5), splitQ(8, 7, 5), splitQ(4, 9, 5), splitQ(7, 6, 5, true),
        { group: 'split', dim: 'concept', support: true, micro: true, microFor: ['break-apart', 'skip-count'], screens: [
          { kind: 'talk', fig: { html: AF(6, 7, { cut: 5 }) }, say: Q('6 × 7 is cut into two parts. ~ The big part is 6 × 5, ~ 30. ~ The small part still has 6 rows: ~ 6 × 2, ~ 12. ~ Not just 2!') },
          { kind: 'dial', fig: { html: AF(6, 7, { cut: 5 }) }, ans: 42, data: { calc: rep(6, 7) }, dial: { places: ['h', 't', 'o'] }, say: Q('Add both parts. ~ What is 6 × 7?'), done: Q('42! ~ 30 + 12 = 42.') }
        ] },
        { group: 'split', dim: 'concept', support: true, micro: true, microFor: ['adds'], screens: [
          { kind: 'talk', fig: { html: AF(3, 5) }, say: Q('3 × 5 means 3 rows of 5. ~ It is not 3 and 5 put together. ~ Count by fives: ~ 5, 10, 15.') },
          { kind: 'dial', fig: { html: AF(4, 5) }, ans: 20, data: { calc: rep(4, 5) }, dial: { places: ['h', 't', 'o'] }, say: Q('4 rows of 5. ~ What is 4 × 5?'), done: Q('20! ~ 5, 10, 15, 20.') }
        ] },
        zeroQ(8, 0, 0), oneQ(1, 9, 1), zeroQ(0, 7, 2), oneQ(6, 1, 2),
        { group: 'zero', dim: 'concept', claim: 'zero-one', support: true, kind: 'choose', fig: { html: GF(4, 0, { plates: true }) }, say: Q('Let\'s look at the plates. ~ 4 plates, ~ 0 dates on each. ~ What is 4 × 0?'), choices: ['4', '0', '40'], ans: 1, detect: function (i) { return i === 0 ? ['zero-one'] : ['count-error']; } },
        { group: 'zero', dim: 'concept', support: true, micro: true, microFor: ['zero-one'], screens: [
          { kind: 'talk', fig: { html: GF(4, 0, { plates: true }) }, say: Q('4 × 0 means 4 groups of 0. ~ Every plate is empty, ~ so there are 0 dates. ~ 4 × 1 means 4 groups of 1: ~ 4 dates.') },
          { kind: 'choose', say: Q('What is 7 × 0?'), choices: ['7', '0', '70'], ans: 1, right: Q('0! ~ 7 groups of nothing is nothing.') }
        ] },
        flexDouble(6, 7, 5, 0), flexTurn(3, 8, 5), flexCuts(7, 6, 5, 3, 1), flexDouble(8, 6, 5, 2),
        Object.assign({}, FX, { support: true, kind: 'dial', fig: { html: pair(AF(4, 6, { cell: 20 }), AF(4, 6, { cell: 20 })) }, ans: 48, data: { calc: rep(8, 6) }, dial: { places: ['h', 't', 'o'] }, detect: detectMul(8, 6, 5),
          say: Q('Let\'s try a double. ~ 8 × 6 is two lots of 4 × 6. ~ 4 × 6 is 24. ~ What is 8 × 6?') }),
        { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
          { kind: 'talk', fig: { html: pair(AF(6, 7, { cut: 5, cell: 22 }), eq('3 × 7 + 3 × 7')) }, say: Q('Two ways to find 6 × 7. ~ Cut it: ~ 6 × 5 + 6 × 2 = 30 + 12. ~ Or double 3 × 7: ~ 21 + 21. ~ Both make 42.') },
          { kind: 'choose', fig: { html: eq('8 × 7 = ?') }, say: Q('Which is a second way to find 8 × 7?'), choices: ['4 × 7 + 4 × 7', '8 × 5 + 2', '8 + 7'], ans: 0, hint: Q('8 rows is two lots of 4 rows.'), right: Q('Yes! ~ Double 4 × 7: ~ 28 + 28 = 56.') }
        ] }
      ] },
      { key: 'transfer', ev: 'transfer', groups: ['missing', 'compare'], bank: [
        missing(6, 8, 5, 'A garden in Nairobi has 6 rows of 8 plants. ~ Mateo plants 6 rows of 5. ~~ How many plants are in the rest?', null, shop([['🌱', '6 × 8', 'plants'], ['🧑‍🌾', '6 × 5', 'planted']])),
        missing(4, 9, 5, 'A window in Seoul has 4 rows of 9 panes. ~ Sofia cleans 4 rows of 5. ~~ How many panes are left to clean?', null, shop([['🪟', '4 × 9', 'panes'], ['🧽', '4 × 5', 'clean']])),
        compare(6, 9, 9, 6, 'Box', 'Box A holds 6 rows of 9 dates. ~ Box B holds 9 rows of 6. ~~ Which box holds more?', null, shop([['📦', 'A', '6 rows of 9'], ['📦', 'B', '9 rows of 6']])),
        compare(7, 8, 8, 8, 'Block', 'At a stadium in Madrid, ~ Block A has 7 rows of 8 seats. ~ Block B has 8 rows of 8. ~~ Which block has more seats?', null, shop([['🏟️', 'A', '7 rows of 8'], ['🏟️', 'B', '8 rows of 8']]))
      ] }
    ]
  });
})();
