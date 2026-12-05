/* Module: Multiplying by tens (md-tens, Grade 3, 3.NBT.3), built for AISR Grade 3 Unit 3, "Relating Multiplication
   to Division". One-digit numbers times multiples of 10, explained with tens: 3 × 40 is 3 groups of 4 tens, which is
   12 tens, which is 120. Tools: base-ten blocks and boxes of dates (G23BT: build with tens, pack 10 tens into a hundred)
   and the C1 array builder (each counter a box of 10). The detective separates: writing the digits side by side
   (3 × 40 = 34 or 340), dropping the ten (4 × 60 = 24), a "just add a zero" rule that fails when the fact ends in 0
   (5 × 60 = 3,000), adding the factors, and a skip-count slip of one group of tens.
   Contexts: boxes of 10 dates for families in Riyadh and seats on a Riyadh train; buses in Seoul and beads in Nairobi.
   Every product is re-derived by g23/tools/validate.js from repeated addition. */
(function () {
  var S = G23.S;
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function words(n) { var h = Math.floor(n / 100), r = n % 100, out = []; if (h) out.push(NUM[h] + ' hundred'); if (r) out.push(r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : '')); return out.join(' ') || 'zero'; }
  function sp(c) { return c.replace(/=\s*\?/g, ' equals what?').replace(/×/g, ' times ').replace(/−/g, ' minus ').replace(/\+/g, ' plus ').replace(/=/g, ' equals ').replace(/\d+/g, function (m) { return words(+m); }).replace(/ {2,}/g, ' ').replace(/ ([.,?!])/g, '$1').replace(/(^|[.!?] +(?:~+ +)?)([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); }); }
  function Q(c, s) { var t = s || sp(c); return t === c ? S(c) : S(c, t); }
  function X(a, b) { return a + ' × ' + b; }
  function rep(a, b) { var l = [b]; for (var i = 1; i < a; i++) l.push('+', b); return l; } // a groups of b, for the validator
  function rot(list, k) { k = k % list.length; return list.slice(k).concat(list.slice(0, k)); }
  function eq(t) { return '<p class="pv-words">' + t + '</p>'; }
  function shop(items) { return '<div class="pv-shop">' + items.map(function (x) { return '<div><span class="pv-ico">' + x[0] + '</span><b>' + x[1] + '</b>' + x[2] + '</div>'; }).join('') + '</div>'; }
  // still picture: g groups, each with k ten-rods
  function tensFig(g, k) {
    var rod = '<i class="bt-ten">' + new Array(11).join('<b></b>') + '</i>', out = '<div role="img" aria-label="' + g + ' groups of ' + k + ' tens" style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center">';
    for (var i = 0; i < g; i++) out += '<div style="--c:6px;display:flex;gap:4px;padding:8px;border:3px solid #D9A441;border-radius:14px;background:#FFF8E7">' + new Array(k + 1).join(rod) + '</div>';
    return out + '</div>';
  }
  var DIAL = { places: ['h', 't', 'o'] };
  function arrIs(R, C) { return function (st) { if (st.rows === undefined) return st.total === R * C; return st.rows === R && st.cols === C; }; }
  function ex(R, C) { return { rows: R, cols: C, total: R * C }; }
  var arrDiag = Q('Use the plus and minus buttons. ~ Rows go across, ~ columns go down.');
  var buildDiag = { more: Q('Not enough yet. ~ Add more tens.'), less: Q('Too many. ~ Take some tens away.') };

  function detectTens(a, b) {
    var k = b / 10, ab = a * b;
    return function (v) {
      if (v === a + b) return ['adds'];
      if (v === a * k) return ['drop-ten'];
      if (v === +(String(a) + String(b)) || v === +(String(a) + String(k)) || v === +(String(k) + String(a))) return ['tens-place'];
      if (v === ab * 10 || (ab % 100 === 0 && v === ab / 10)) return ['zero-rule'];
      if (Math.abs(v - ab) === b) return ['skip-count'];
      return ['count-error'];
    };
  }
  function tensQ(group, a, b, extra) {
    return Object.assign({ group: group, dim: 'procedure', claim: group === 'small' ? 'times-tens' : 'hundreds', kind: 'dial', ans: a * b, data: { calc: rep(a, b) }, dial: DIAL, detect: detectTens(a, b),
      say: Q('What is ' + X(a, b) + '?') }, extra || {});
  }
  function meaningQ(a, b, k) {
    var t = b / 10, base = [X(a, t) + ' tens', a + ' + ' + b, a * t + ' ones'], ch = rot(base, k);
    return { group: 'meaning', dim: 'concept', claim: 'tens-groups', kind: 'choose', say: Q('Which is the same as ' + X(a, b) + '?'), choices: ch, ans: ch.indexOf(base[0]),
      detect: function (i) { return ch[i] === base[1] ? ['adds'] : ['drop-ten']; } };
  }
  function countQ(a, b, k) {
    var t = b / 10, base = [a * t + ' tens', (a + t) + ' tens', a * b + ' tens'], ch = rot(base, k);
    return { group: 'meaning', dim: 'concept', claim: 'tens-groups', kind: 'choose', say: Q(X(a, b) + ' is ' + a + ' groups of ' + t + ' tens. ~ How many tens is that?'), choices: ch, ans: ch.indexOf(base[0]),
      detect: function (i) { return ch[i] === base[1] ? ['adds'] : ['zero-rule']; } };
  }
  function missQ(a, b, extra) {
    var total = a * b;
    return Object.assign({ group: 'missing', dim: 'procedure', claim: 'missing', kind: 'dial', ans: b, data: { total: total, per: a }, dial: DIAL,
      fig: { html: eq(a + ' × ? = ' + total) }, say: Q(a + ' times what is ' + total + '?'),
      detect: function (v) { if (v === b / 10) return ['drop-ten']; if (v === b * 10) return ['zero-rule']; if (v === total - a) return ['adds']; if (Math.abs(v - b) === 10) return ['skip-count']; return ['count-error']; } }, extra || {});
  }
  function story(a, b, say, fig) { return { group: 'story', claim: 'apply', kind: 'dial', ans: a * b, data: { calc: rep(a, b) }, dial: DIAL, detect: detectTens(a, b), fig: { html: fig }, say: Q(say) }; }
  function compare(a1, b1, a2, b2, n1, n2, say, fig) {
    var A = a1 * b1, B = a2 * b2, ch = [n1, n2, 'The same'], ans = A === B ? 2 : A > B ? 0 : 1;
    return { group: 'compare', claim: 'apply', kind: 'choose', say: Q(say), choices: ch, ans: ans, data: { aVal: A, bVal: B }, fig: { html: fig }, detect: function () { return ['count-error']; } };
  }

  /* ---------- more than one way (the Flexible dimension): one times-tens product shown two ways ---------- */
  var FX = { group: 'twoways', dim: 'flexible', claim: 'two-ways' };
  function repText(n, k) { var a = []; for (var i = 0; i < k; i++) a.push(n); return a.join(' + '); }
  function flexAdd(a, b, k) { // build it with tens, then pick the repeated addition that is the same product
    var t = b / 10, base = [repText(b, a), a + ' + ' + b, a * t + ' ones'], ch = rot(base, k), L = { more: buildDiag.more, less: buildDiag.less };
    return Object.assign({}, FX, { screens: [
      { kind: 'build', bt: { skin: 'blocks', readout: 'hidden', allow: { add: ['t'], remove: ['t'], pack: true, unpack: false } }, check: function (st) { return st.total === a * b; }, example: { h: 0, t: a * t, o: 0 }, data: { n: a * b },
        diag: function (st) { return st.total < a * b ? L.more : L.less; }, detect: function (v) { return v && v.total != null ? detectTens(a, b)(v.total) : ['slip']; },
        say: Q('Show ' + X(a, b) + ' with tens: ~ ' + a + ' groups of ' + t + ' tens.') },
      { kind: 'choose', fig: { html: eq(X(a, b) + ' = ' + a * b) }, say: Q('Which is a second way to show ' + X(a, b) + '?'), choices: ch, ans: ch.indexOf(base[0]),
        detect: function (i) { return ch[i] === base[1] ? ['adds'] : ['drop-ten']; } }
    ] });
  }
  function flexTurn(a, b, k) { // work it out, then pick the turned multiplication that is the same product
    var t = b / 10, base = [X(b, a), X(a, t), a + ' + ' + b], ch = rot(base, k);
    return Object.assign({}, FX, { screens: [
      tensQ('twoways', a, b, FX),
      { kind: 'choose', fig: { html: eq(X(a, b) + ' = ' + a * b) }, say: Q('Which multiplication shows the same product a second way?'), choices: ch, ans: ch.indexOf(base[0]),
        detect: function (i) { return ch[i] === base[1] ? ['drop-ten'] : ['adds']; } }
    ] });
  }
  function flexArray(a, b) { // work it out, then show it as an array of boxes of 10
    var t = b / 10;
    return Object.assign({}, FX, { screens: [
      tensQ('twoways', a, b, FX),
      { kind: 'tool', tool: 'array', cfg: { rows: 1, cols: 1, maxRows: 8, maxCols: 8, readout: 'hidden' }, check: function (st) { if (st.rows === undefined) return st.total === a * t; return (st.rows === a && st.cols === t) || (st.rows === t && st.cols === a); }, example: ex(a, t),
        diag: function () { return arrDiag; }, detect: function (st) { if (!st || st.rows == null) return ['slip']; if (st.total === a * b || st.cols === b || st.rows === b) return ['tens-place']; if (st.total === a + t) return ['adds']; return ['count-error']; },
        say: Q('Show ' + X(a, b) + ' a second way. ~ Each counter is a box of 10. ~ Make ' + a + ' rows of ' + t + ' boxes.') }
    ] });
  }

  G23.module({
    id: 'md-tens', title: 'Multiplying by tens', grade: '3', strand: 'Multiplication and division', icon: '🔟', retainGroups: ['big', 'meaning', 'missing'],
    claims: {
      'tens-groups': 'Explains 3 × 40 as 3 groups of 4 tens, which is 12 tens',
      'times-tens': 'Multiplies a one-digit number by a multiple of 10 (2 × 30 = 60)',
      'hundreds': 'Trades 10 tens for a hundred when the tens make 10 or more (3 × 40 = 12 tens = 120)',
      'missing': 'Finds a missing factor with multiples of 10 (4 × ? = 240)',
      'apply': 'Uses multiplying by tens in new situations',
      'two-ways': 'Shows a times-tens product more than one way (as tens, as repeated addition, as an array of tens) and sees they match'
    },
    misconceptions: {
      'tens-place': { label: 'Writes the digits side by side (3 × 40 = 34 or 340)', foundational: true, warmup: 'mdt-tens' },
      'drop-ten': { label: 'Drops the ten and writes only the fact (4 × 60 = 24)', foundational: true, warmup: 'mdt-drop' },
      'zero-rule': { label: '"Just adds a zero" without knowing why, so fails when the fact ends in 0 (5 × 60 = 3,000)', warmup: 'mdt-zeros' },
      'adds': { label: 'Adds the numbers instead of multiplying (3 × 40 = 43)' },
      'skip-count': { label: 'Skip-count slip: one group of tens too many or too few' },
      'count-error': { label: 'Calculation errors, no clear pattern yet' }
    },
    probes: {
      // "7 tens" is adding 3 and 4, a different explanation from writing the digits side by side
      'tens-place': { confirm: [2], alt: { 1: 'adds' },
        screen: { kind: 'choose', fig: { html: tensFig(3, 4) }, say: Q('Quick question. ~ 3 × 40 is 3 groups of 4 tens. ~ How many tens is that?'), choices: ['12 tens', '7 tens', '34 tens'], ans: 0 } },
      'drop-ten': { confirm: [1, 2],
        screen: { kind: 'choose', say: Q('Quick question. ~ Which is more: ~ 4 × 6 or 4 × 60?'), choices: ['4 × 60', 'They are the same', '4 × 6'], ans: 0 } },
      'zero-rule': { confirm: [1, 2],
        screen: { kind: 'choose', say: Q('Quick question. ~ 5 × 60 is 30 tens. ~ How much is 30 tens?'), choices: ['300', '30', '3,000'], ans: 0 } },
      'adds': { confirm: [1],
        screen: { kind: 'choose', say: Q('Quick question. ~ What does 3 × 40 mean?'), choices: ['3 groups of 40', '3 and 40 put together'], ans: 0 } }
    },
    warmups: {
      'mdt-tens': { title: 'Is 3 × 40 equal to 340?', skill: 'md-tens',
        demo: { skin: 'blocks', t: 12, readout: 'live', allow: { add: false, remove: false, pack: true, unpack: true } },
        launch: 'Write 3 × 40 = 340 on the board. Ask: "Omar wrote this. Is he right?" Thumbs up or down.',
        steps: ['Draw 3 rings with 4 ten-rods in each. Count the rods: 12 tens.', 'Trade 10 tens for a hundred in the demo: 1 hundred and 2 tens, 120.', 'Compare with 340: that would be 34 tens. Where did Omar get 34?'],
        talk: ['Why is 3 × 40 not 34 or 340?', 'What is 3 × 4? How does it help with 3 × 40?'],
        listen: 'Listen for "12 tens". Students who say 340 wrote the digits side by side.' },
      'mdt-drop': { title: '4 × 6 or 4 × 60?', skill: 'md-tens',
        demo: { skin: 'dates', t: 6, readout: 'live' },
        launch: 'Show 6 boxes of 10 dates. Ask: "Is this 6 or 60?" Then: "4 families each get this. Is that 24 or 240?"',
        steps: ['Agree that each box is 10 dates, so 6 boxes are 60.', 'Count 4 groups of 6 boxes: 24 boxes, which is 24 tens.', 'Write 4 × 6 = 24 and 4 × 60 = 240 side by side.'],
        talk: ['Lina wrote 4 × 60 = 24. What did she forget?', 'Which answer should be bigger, 4 × 6 or 4 × 60? Why?'],
        listen: 'Listen for "each one is a ten". Students who say 24 are multiplying the digits and dropping the tens.' },
      'mdt-zeros': { title: 'How many zeros in 5 × 60?', skill: 'md-tens',
        demo: { skin: 'blocks', h: 3, readout: 'live', allow: { add: false, remove: false, pack: true, unpack: true } },
        launch: 'Ask: "5 × 60. Faisal says just add a zero to 5 × 6. Is it 300 or 3,000?"',
        steps: ['5 × 6 tens is 30 tens.', 'Break the 3 hundreds in the demo into tens: 30 tens, the same as 300.', 'Show why 300 has two zeros: one came from 5 × 6 = 30, one from the tens.'],
        talk: ['Why does 5 × 60 have two zeros but 3 × 60 = 180 has only one?', 'Make up a fact like this with two zeros.'],
        listen: 'Listen for "30 tens is 300". Students who count zeros without thinking about tens get 3,000 or 30.' }
    },
    fb: {
      right: [S('Yes! ~ That\'s it.'), S('You got it!'), S('Well done!')],
      tryAgain: S('Not quite. ~ Have another try.'), onePlace: S('Try one place at a time.'),
      reveal: S('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: S('Not this time. ~ Here is the answer. ~ Next, ~ let\'s look at it together.'),
      showMe: S('Here is one way. ~ Take a look.'),
      slip: S('That looks like a small slip. ~ Here is the answer. ~ Let\'s try another one.'),
      reversed: S('Check which digit goes in each place.'), packOnes: S('You have 10 or more ones.'), packTens: S('You have 10 or more tens. ~ Trade 10 tens for a hundred.'),
      checkH: S('Check your hundreds.'), checkT: S('Check your tens.'), checkO: S('Check your ones.'), zeroTens: S('The tens digit is zero.'), zeroOnes: S('The ones digit is zero.'),
      dialHint: S('Not quite. ~ How many tens is it? ~ Then write that many tens as a number.'),
      solveHint: S('Not quite. ~ Think in tens.'),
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
        { kind: 'choose', predict: true, fig: { html: shop([['👨‍👩‍👧', '6', 'families'], ['📦', '3 boxes', 'of 10 dates each']]) },
          say: Q('At a date shop in Riyadh, ~ 6 families each buy 3 boxes. ~ Every box has 10 dates. ~~ About how many dates is that?'), choices: ['about 20', 'about 200', 'about 2,000'],
          after: Q('Let\'s find out with tens.') }
      ] },
      { key: 'explore', screens: [
        { kind: 'tool', tool: 'array', cfg: { rows: 1, cols: 1, maxRows: 8, maxCols: 8, readout: 'live' }, goal: arrIs(6, 3), example: ex(6, 3),
          say: Q('Each counter is a box of 10 dates. ~ Make 6 rows of 3 boxes, ~ one row for each family.'), goalSay: Q('6 × 3 = 18 boxes. ~ Each box is a ten, ~ so that is 18 tens.') }
      ] },
      { key: 'discover', screens: [
        { kind: 'talk', fig: { html: '<div class="pv-shop"><div><b>tens</b><span lang="ar" dir="rtl">عشرات</span>10, 20, 30 …</div><div><b>hundreds</b><span lang="ar" dir="rtl">مئات</span>10 tens</div></div>' + tensFig(3, 4) },
          say: Q('Each rod is a ten. ~ Here are 3 groups of 4 tens. ~ That is 3 × 40.') },
        { kind: 'choose', predict: true, fig: { bt: { skin: 'dates', t: 18, readout: 'hidden' } }, say: Q('The families have 18 boxes of 10. ~ How many dates is 18 tens?'), choices: ['18', '180', '1,800'], after: Q('Pack them into crates and see.') },
        { kind: 'build', claim: 'hundreds', bt: { skin: 'dates', t: 18, readout: 'live', allow: { add: false, remove: false, pack: true, unpack: false } }, target: 6 * 30,
          say: Q('Pack 10 boxes into a crate of 100.'), done: Q('1 crate and 8 boxes: ~ 180 dates. ~ So 6 × 30 = 180.') },
        { kind: 'choose', ev: 'visual', claim: 'tens-groups', fig: { html: eq('3 × 60 = 180 &nbsp;·&nbsp; 5 × 60 = 300') }, say: Q('Always, sometimes, or never? ~ A number times 60 has just one zero.'),
          choices: ['Always', 'Sometimes', 'Never'], ans: 1, hint: Q('Look at 5 × 60.'), right: Q('Sometimes! ~ 3 × 60 is 180. ~ But 5 × 60 is 30 tens, ~ 300, ~ with two zeros.'),
          note: 'Think in tens: 5 × 60 is 5 × 6 [tens|ones|hundreds], which is 30 tens.' }
      ] },
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'build', claim: 'tens-groups', bt: { skin: 'blocks', readout: 'live', allow: { add: ['t'], remove: ['t'], pack: true, unpack: false } }, check: function (st) { return st.total === 4 * 30; }, example: { h: 0, t: 12, o: 0 }, data: { n: 4 * 30 },
          diag: function (st) { return st.total < 120 ? buildDiag.more : buildDiag.less; },
          say: Q('Show 4 × 30 with tens: ~ 4 groups of 3 tens.'), done: Q('12 tens is 120.'), note: '4 × 30 is 4 groups of 3 [tens|ones|hundreds], which is 12 tens.' },
        { kind: 'choose', claim: 'hundreds', fig: { bt: { skin: 'blocks', t: 12, readout: 'hidden' } }, say: Q('12 tens. ~ How many hundreds can we make?'), choices: ['1 hundred, and 2 tens left', '12 hundreds', '2 hundreds'], ans: 0,
          hint: Q('How many tens make a hundred?'), right: Q('Yes! ~ 10 tens make a hundred. ~ 12 tens is 120.'), note: '10 tens make [1 hundred|10 ones|1 ten].' },
        { kind: 'mynotes', ev: null, say: S('Now write your notes. ~ Tap the missing word in each one.') }
      ] },
      { key: 'guided', groups: ['build', 'steps', 'mistake', 'twoways'], bank: [
        { group: 'build', dim: 'procedure', claim: 'times-tens', kind: 'build', ev: 'guided', bt: { skin: 'blocks', readout: 'live', allow: { add: ['t'], remove: ['t'], pack: true, unpack: false } }, check: function (st) { return st.total === 5 * 30; }, example: { h: 0, t: 15, o: 0 }, data: { n: 5 * 30 },
          diag: function (st) { return st.total < 150 ? buildDiag.more : buildDiag.less; }, say: Q('Use tens to show 5 × 30.'), done: Q('15 tens is 150.') },
        { group: 'build', dim: 'procedure', claim: 'hundreds', kind: 'build', ev: 'guided', bt: { skin: 'blocks', t: 16, readout: 'digits', allow: { add: false, remove: false, pack: true, unpack: false } }, target: 8 * 20,
          say: Q('8 × 20 is 16 tens. ~ Trade 10 tens for a hundred.'), done: Q('1 hundred and 6 tens: ~ 160.') },
        { group: 'steps', dim: 'procedure', claim: 'hundreds', screens: [
          { kind: 'choose', ev: 'guided', say: Q('To find 7 × 40, ~ what do we think first?'), choices: ['7 × 4 tens = 28 tens', '7 + 40', '7 × 4 = 28, and stop'], ans: 0, hint: Q('40 is 4 tens.'), right: Q('Yes! ~ 7 groups of 4 tens is 28 tens.') },
          tensQ('big', 7, 40, { ev: 'guided', say: Q('28 tens. ~ What is 7 × 40?'), done: Q('280! ~ 28 tens is 280.') })
        ] },
        { group: 'steps', dim: 'procedure', claim: 'hundreds', screens: [
          { kind: 'choose', ev: 'guided', say: Q('6 × 50 is 6 groups of 5 tens. ~ How many tens?'), choices: ['30 tens', '11 tens', '65 tens'], ans: 0, hint: Q('What is 6 × 5?'), right: Q('Yes! ~ 30 tens.') },
          tensQ('big', 6, 50, { ev: 'guided', say: Q('30 tens. ~ What is 6 × 50?'), done: Q('300! ~ 30 tens is 300.') })
        ] },
        { group: 'mistake', dim: 'concept', claim: 'tens-groups', kind: 'choose', ev: 'guided', fig: { html: eq('3 × 40 = ?') }, data: { n: 3 * 40, wrongN: 340 },
          say: Q('Omar says 3 × 40 = 340. ~ Reem says 3 × 40 = 120. ~~ Who is right?'), choices: ['Omar', 'Reem', 'Neither'], ans: 1,
          hint: Q('3 groups of 4 tens. ~ How many tens?'), right: Q('Reem is right. ~ 3 groups of 4 tens is 12 tens: ~ 120.') },
        { group: 'mistake', dim: 'concept', claim: 'times-tens', kind: 'choose', ev: 'guided', fig: { html: eq('4 × 60 = ?') }, data: { n: 4 * 60, wrongN: 4 * 6 },
          say: Q('Lina says 4 × 60 = 24. ~ Faisal says 4 × 60 = 240. ~~ Who is right?'), choices: ['Lina', 'Faisal', 'Neither'], ans: 1,
          hint: Q('Is 4 × 60 more than 4 × 6?'), right: Q('Faisal is right. ~ 4 × 6 tens is 24 tens: ~ 240.') },
        { group: 'twoways', dim: 'flexible', claim: 'two-ways', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: eq('12 tens &nbsp;·&nbsp; 30 + 30 + 30 + 30') }, say: Q('Amara works out 4 × 30 as 12 tens. ~ Mateo adds 30 + 30 + 30 + 30. ~~ Who is right?'), choices: ['Both of them', 'Only Amara', 'Only Mateo'], ans: 0,
            hint: Q('Work out both ways. ~ Do they match?'), right: Q('Both! ~ 12 tens is 120, ~ and 30 + 30 + 30 + 30 is 120.') },
          tensQ('twoways', 4, 30, { ev: 'guided', dim: 'flexible', claim: 'two-ways', say: Q('Use either way. ~ What is 4 × 30?'), done: Q('120, ~ both ways!') })
        ] },
        { group: 'twoways', dim: 'flexible', claim: 'two-ways', screens: [
          { kind: 'build', ev: 'guided', bt: { skin: 'blocks', readout: 'live', allow: { add: ['t'], remove: ['t'], pack: true, unpack: false } }, check: function (st) { return st.total === 2 * 60; }, example: { h: 0, t: 12, o: 0 }, data: { n: 2 * 60 },
            diag: function (st) { return st.total < 120 ? buildDiag.more : buildDiag.less; }, say: Q('Yousef shows 2 × 60 with tens: ~ 2 groups of 6 tens. ~ Build it.'), done: Q('12 tens is 120.') },
          { kind: 'choose', ev: 'guided', fig: { html: eq('2 × 60 = 120') }, say: Q('Which is a second way to show 2 × 60?'), choices: ['2 + 60', '60 + 60', '2 × 6'], ans: 1,
            hint: Q('2 groups of 60.'), right: Q('Yes! ~ 60 + 60 is 120 too. ~ The same product.') }
        ] }
      ] },
      { key: 'own', ev: 'independent', adaptive: true, groups: ['small', 'big', 'meaning', 'missing', 'twoways'], bank: [
        tensQ('small', 2, 30), tensQ('small', 3, 20), tensQ('small', 4, 20), tensQ('small', 2, 40),
        tensQ('small', 3, 30, { support: true, fig: { html: tensFig(3, 3) }, say: Q('Let\'s count the tens. ~ 3 groups of 3 tens. ~ What is 3 × 30?') }),
        { group: 'small', dim: 'concept', support: true, micro: true, microFor: ['drop-ten'], screens: [
          { kind: 'talk', fig: { html: tensFig(2, 3) }, say: Q('2 × 30 is 2 groups of 3 tens. ~ That is 6 tens, ~ 60. ~ Not 6: ~ each rod is a ten.') },
          { kind: 'build', bt: { skin: 'blocks', readout: 'live', allow: { add: ['t'], remove: ['t'], pack: false, unpack: false } }, target: 2 * 40, say: Q('Show 2 × 40: ~ 4 tens, ~ then 4 more tens.'), done: Q('8 tens is 80.') },
          tensQ('small', 4, 20, { done: Q('80! ~ 8 tens.') })
        ] },
        tensQ('big', 3, 40), tensQ('big', 6, 50), tensQ('big', 5, 60), tensQ('big', 4, 70), tensQ('big', 7, 80),
        tensQ('big', 4, 50, { support: true, fig: { html: tensFig(4, 5) }, say: Q('Let\'s count the tens. ~ 4 groups of 5 tens is 20 tens. ~ What is 4 × 50?') }),
        { group: 'big', dim: 'concept', support: true, micro: true, microFor: ['tens-place', 'zero-rule', 'skip-count'], screens: [
          { kind: 'talk', fig: { html: tensFig(3, 4) }, say: Q('3 × 40 is 3 groups of 4 tens: ~ 12 tens. ~ 10 tens make a hundred, ~ so 12 tens is 120. ~ Not 34, ~ and not 340.') },
          { kind: 'build', bt: { skin: 'blocks', t: 12, readout: 'digits', allow: { add: false, remove: false, pack: true, unpack: false } }, target: 3 * 40, say: Q('Trade 10 tens for a hundred.'), done: Q('1 hundred and 2 tens: ~ 120.') },
          tensQ('big', 5, 40, { say: Q('5 × 4 tens is 20 tens. ~ What is 5 × 40?'), done: Q('200! ~ 20 tens is 2 hundreds.') })
        ] },
        meaningQ(4, 60, 0), countQ(6, 50, 1), meaningQ(7, 30, 2), countQ(3, 80, 2),
        { group: 'meaning', dim: 'concept', claim: 'tens-groups', support: true, kind: 'choose', fig: { html: tensFig(2, 5) }, say: Q('Let\'s look at the rods. ~ 2 groups of 5 tens. ~ Which is the same as 2 × 50?'),
          choices: ['2 × 5 tens', '2 + 50', '10 ones'], ans: 0, detect: function (i) { return i === 1 ? ['adds'] : ['drop-ten']; } },
        { group: 'meaning', dim: 'concept', support: true, micro: true, microFor: ['adds'], screens: [
          { kind: 'talk', fig: { html: tensFig(3, 2) }, say: Q('3 × 20 means 3 groups of 20. ~ It is not 3 and 20 put together. ~ 3 groups of 2 tens is 6 tens, ~ 60.') },
          { kind: 'tool', tool: 'array', cfg: { rows: 1, cols: 1, maxRows: 6, maxCols: 6, readout: 'live' }, check: arrIs(3, 4), example: ex(3, 4), diag: function () { return arrDiag; },
            say: Q('Each counter is a box of 10. ~ Make 3 rows of 4 boxes.'), done: Q('12 boxes of 10 is 120. ~ 3 × 40 = 120.') },
          { kind: 'choose', say: Q('What does 5 × 30 mean?'), choices: ['5 groups of 30', '5 and 30 put together'], ans: 0, right: Q('Yes! ~ 5 groups of 3 tens: ~ 150.') }
        ] },
        missQ(4, 60), missQ(6, 30), missQ(5, 80), missQ(7, 40),
        missQ(3, 50, { support: true, fig: { html: tensFig(3, 5) }, say: Q('Let\'s use the rods. ~ 3 groups of how many tens make 150?') }),
        { group: 'missing', dim: 'concept', support: true, micro: true, microFor: [], screens: [
          { kind: 'talk', fig: { html: eq('4 × ? = 240 &nbsp;·&nbsp; 240 = 24 tens') }, say: Q('4 × ? = 240. ~ 240 is 24 tens. ~ 4 groups of 6 tens is 24 tens, ~ so the missing number is 60.') },
          missQ(5, 30, { say: Q('150 is 15 tens. ~ 5 times what is 150?'), done: Q('30! ~ 5 groups of 3 tens is 15 tens.') })
        ] },
        flexAdd(3, 40, 0), flexTurn(5, 70, 1), flexArray(4, 30), flexAdd(2, 80, 2),
        tensQ('twoways', 3, 50, Object.assign({}, FX, { support: true, fig: { html: tensFig(3, 5) + eq('50 + 50 + 50') }, say: Q('Two ways. ~ 3 groups of 5 tens is 15 tens. ~ Or add 50 + 50 + 50. ~ What is 3 × 50?') })),
        { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
          { kind: 'talk', fig: { html: tensFig(3, 4) + eq('40 + 40 + 40 = 120') }, say: Q('Two ways to see 3 × 40. ~ 3 groups of 4 tens is 12 tens: ~ 120. ~ Or add: ~ 40 + 40 + 40 = 120. ~ The same product!') },
          { kind: 'choose', fig: { html: eq('2 × 70 = 140') }, say: Q('Which is a second way to show 2 × 70?'), choices: ['70 + 70', '2 + 70'], ans: 0, hint: Q('2 groups of 70.'), right: Q('Yes! ~ 70 + 70 = 140.') }
        ] }
      ] },
      { key: 'transfer', ev: 'transfer', groups: ['story', 'compare'], bank: [
        story(4, 60, 'A train in Riyadh has 4 cars. ~ Each car has 60 seats. ~~ How many seats are on the train?', shop([['🚆', '4', 'cars'], ['💺', '60', 'seats in each']])),
        story(5, 40, 'In Seoul, ~ 5 buses take students on a trip. ~ Each bus carries 40 students. ~~ How many students is that?', shop([['🚌', '5', 'buses'], ['🧒', '40', 'on each bus']])),
        compare(4, 60, 8, 30, '4 bags of 60', '8 bags of 30', 'A shop in Nairobi sells beads. ~ Which gives more beads: ~ 4 bags of 60, ~ or 8 bags of 30?', shop([['🛍️', '4 bags', 'of 60 beads'], ['🛍️', '8 bags', 'of 30 beads']])),
        compare(3, 90, 5, 50, '3 crates of 90', '5 crates of 50', 'A farm in Spain packs oranges. ~ Which is more oranges: ~ 3 crates of 90, ~ or 5 crates of 50?', shop([['🍊', '3 crates', 'of 90'], ['🍊', '5 crates', 'of 50']]))
      ] }
    ]
  });
})();
