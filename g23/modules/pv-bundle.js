/* Flagship module 1: Bundles of ten, bundles of a hundred (pv-bundle, Grade 2, 2.NBT.1).
   Representation: base-ten builder linked to a place-value chart. Concreteness fading: dates on a farm near Riyadh
   (a date, a box of 10, a crate of 100) -> base-ten blocks -> digits only. Transfer: ma'amoul and water bottles.
   Every answer is computed from the problem's own data by the helpers below (never typed by hand), and
   g23/tools/validate.js re-derives each one independently. Every narrated line goes through S() so
   g23/tools/narrate.py can voice it; '~' is a short pause, '~~' a longer one.
   Revised after the December 2026 module audit: answer key fix, thinking tasks (same number different ways, find the
   mistake, no-hundreds builds, always/sometimes/never), bigger banks with support problems for remediation,
   notes the student completes, and a different kind of task for transfer. */
(function () {
  var S = G23.S;
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function words(n) { // American English, for clear narration: 305 -> "three hundred five"
    var h = Math.floor(n / 100), r = n % 100, out = [];
    if (h) out.push(NUM[h] + ' hundred');
    if (r) out.push(r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : ''));
    return out.join(' ') || 'zero';
  }
  function val(h, t, o) { return h * 100 + t * 10 + o; }
  function blocks(extra) { var o = { skin: 'blocks' }; for (var j in extra) o[j] = extra[j]; return o; }

  /* ---------- the misconception detective: what a wrong answer might mean (a hypothesis, tested by a follow-up) ---------- */
  function near(a, b) { var d = Math.abs(a - b); return d === 1 || d === 10 || d === 100; }
  // a digit-value answer uses the right digits in the wrong places (472 -> 274, 427), or counts every block as one (4 + 7 + 2 = 13);
  // any other wrong number is not evidence of one misconception, so it is left untagged (the group's lesson, then a fresh question)
  function digitMix(h, t, o, v) {
    var n = val(h, t, o), ds = [h, t, o], perm = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
    if (v === h + t + o) return true;
    return t < 10 && perm.some(function (p) { var x = ds[p[0]] * 100 + ds[p[1]] * 10 + ds[p[2]]; return x === v && x !== n; });
  }
  function detectUnusual(h, t, o) { // e.g. 2 hundreds, 14 tens, 3 ones
    var ans = val(h, t, o);
    return function (v) { if (v === h * 100 + (t % 10) * 10 + o) return ['regroup-tens']; if (near(v, ans)) return ['slip']; return digitMix(h, t, o, v) ? ['digit-value'] : []; };
  }
  function detectBuild(n) {
    var d = { h: Math.floor(n / 100), t: Math.floor(n / 10) % 10, o: n % 10 };
    return function (st) {
      if (!st) return [];
      if (st.o > 9 || st.t > 9) return ['regroup-tens'];
      if (d.t === 0 && st.h === 0 && st.t === d.h && st.o === d.o) return ['zero-place'];
      if (st.h === d.o && st.o === d.h) return ['digit-value'];
      if (near(st.total, n)) return ['slip'];
      return digitMix(d.h, d.t, d.o, st.total) ? ['digit-value'] : [];
    };
  }
  function detectRead(h, t, o) {
    var ans = val(h, t, o);
    return function (v) { if ((t === 0 && v === h * 10 + o) || (o === 0 && v === h * 10 + t)) return ['zero-place']; if (near(v, ans)) return ['slip']; return digitMix(h, t, o, v) ? ['digit-value'] : []; };
  }

  /* ---------- guided: decide what to do ---------- */
  function guidedTrade(h, t, o) {
    var n = val(h, t, o), packOnes = o > 9, what = packOnes ? 'ones' : 'tens', c = packOnes ? o : t;
    return { group: 'trade', dim: 'concept', claim: packOnes ? 'ones-ten' : 'tens-hundred', screens: [
      { kind: 'choose', ev: 'guided', fig: { bt: blocks({ h: h, t: t, o: o, chart: true, readout: 'digits' }) },
        say: S('Look at the ' + what + '. ~ There are ' + c + '. ~ What can you do?', 'Look at the ' + what + '. ~ There are ' + words(c) + ' ' + what + '. ~~ What can you do?'),
        choices: [packOnes ? 'Trade 10 ones for a ten' : 'Trade 10 tens for a hundred', 'Write ' + c + ' in one place', 'Take some away'],
        ans: 0, hint: S('Each place can only show 9. ~ What happens when you have 10?'), right: S('Yes! ~ Ten of one place make one of the next place.') },
      { kind: 'build', ev: 'guided', say: S('Make the trade. ~ Every place must show 9 or less.'), bt: blocks({ h: h, t: t, o: o, readout: 'digits', allow: { add: false, remove: false, pack: true, unpack: true } }), target: n,
        diag: function (st) { return st.o > 9 ? S('There are still 10 or more ones. ~ Trade 10 ones for a ten.') : st.t > 9 ? S('There are still 10 or more tens. ~ Trade 10 tens for a hundred.') : null; } },
      { kind: 'dial', ev: 'guided', say: S('What number did you make?', 'What number did you make? ~ Turn the dials, ~ or tap a number.'), fig: { bt: blocks({ h: Math.floor(n / 100), t: Math.floor(n / 10) % 10, o: n % 10 }) },
        ans: n, data: { h: h, t: t, o: o }, done: S(n + '! ~ The trade did not change the number.', words(n) + '! ~ The trade did not change the number.') }
    ] };
  }
  // Activity 1: the same number, three different ways
  function guidedWays(n) {
    return { group: 'ways', dim: 'flexible', claim: 'decompose', screens: [
      { kind: 'ways', ev: 'guided', total: n, n: 3, bt: blocks({ readout: 'live' }),
        say: S('Show ' + n + ' in three different ways. ~ You can trade, ~ break, ~ add or take away. ~ Save each way.', 'Show ' + words(n) + ' in three different ways. ~ You can trade, ~ break, ~ add or take away. ~ Save each way when the total is ' + words(n) + '.'),
        wrongTotal: S('Look at the total. ~ It needs to be ' + n + '.', 'Look at the total. ~ It needs to be ' + words(n) + '.'),
        oneMore: S('That is one way! ~ Now find a different way. ~ Try breaking a hundred or a ten.'),
        done: S('Three ways, ~ and every one is ' + n + '! ~ The same number can be made in many ways.', 'Three ways, ~ and every one is ' + words(n) + '! ~ The same number can be made in many ways.') }
    ] };
  }
  // Activity 2: find the mistake, then prove it with blocks
  function guidedMistake(right, wrong, t, o) {
    var n = val(0, t, o), wrongN = (Math.floor(t / 10) + t % 10) * 10 + o; // the wrong friend adds the digits of the tens (12 tens -> 3 tens)
    return { group: 'mistake', dim: 'concept', claim: 'regroup', screens: [
      { kind: 'choose', ev: 'guided', fig: { html: '<p class="pv-words">' + t + ' tens &nbsp; ' + o + ' ones</p>' },
        say: S(right + ' says ' + t + ' tens and ' + o + ' ones make ' + n + '. ~ ' + wrong + ' says they make ' + wrongN + '. ~~ Who is right?', right + ' says ' + words(t) + ' tens and ' + words(o) + ' ones make ' + words(n) + '. ~ ' + wrong + ' says they make ' + words(wrongN) + '. ~~ Who is right?'),
        choices: [right, wrong, 'Neither'], ans: 0, data: { n: n, wrongN: wrongN },
        hint: S('Ten tens make one hundred. ~ How many hundreds hide inside the tens?'), right: S('Yes! ~ Now prove it with the blocks.') },
      { kind: 'build', ev: 'guided', bt: blocks({ t: t, o: o, readout: 'digits', allow: { add: false, remove: false, pack: true, unpack: true } }), target: n,
        say: S('Prove it. ~ Trade so that every place shows 9 or less.'), done: S(t + ' tens is 1 hundred and ' + (t - 10) + ' tens. ~ So it really is ' + n + '.', words(t) + ' tens is one hundred and ' + words(t - 10) + ' tens. ~ So it really is ' + words(n) + '.') }
    ] };
  }

  /* ---------- on my own: one of each kind, plus a support problem and a fresh try after a miss ---------- */
  function ownBuild(n, support) {
    return support
      ? { group: 'build', dim: 'procedure', claim: 'read', support: true, kind: 'build', bt: blocks({ readout: 'digits' }), target: n, say: S('Let\'s use the numbers to help. ~ Build ' + n + '.', 'Let\'s use the numbers to help. ~ Build ' + words(n) + '.') }
      : { group: 'build', dim: 'procedure', claim: /0/.test(String(n)) ? 'zero' : 'read', kind: 'build', bt: blocks({ readout: 'toggle' }), target: n, say: S('Build ' + n + '.', 'Build ' + words(n) + '.'), detect: detectBuild(n) };
  }
  function ownRead(h, t, o, support) {
    return { group: 'read', dim: 'procedure', claim: t === 0 || o === 0 ? 'zero' : 'read', detect: detectRead(h, t, o), support: !!support, kind: 'dial', fig: { bt: blocks({ h: h, t: t, o: o, chart: !!support, readout: 'digits' }) }, ans: val(h, t, o), data: { h: h, t: t, o: o },
      say: support ? S('Let\'s count each place. ~ The chart helps. ~ What number do the blocks show?') : S('What number do the blocks show?') };
  }
  function ownUnusual(h, t, o, support) {
    var hw = h === 1 ? 'hundred' : 'hundreds', ow = o === 1 ? 'one' : 'ones', line = h + ' ' + hw + ' &nbsp; ' + t + ' tens &nbsp; ' + o + ' ' + ow;
    var it = { group: 'unusual', dim: 'concept', claim: 'regroup', detect: detectUnusual(h, t, o), support: !!support, kind: 'dial', ans: val(h, t, o), data: { h: h, t: t, o: o }, fig: { html: '<p class="pv-words">' + line + '</p>' },
      say: S(h + ' ' + hw + ', ' + t + ' tens and ' + o + ' ' + ow + '. ~ What number is it?', words(h) + ' ' + hw + ', ~ ' + words(t) + ' tens, ~ and ' + words(o) + ' ' + ow + '. ~~ What number is it?') };
    if (support) { it.fig = { bt: blocks({ h: h, t: t, o: o, chart: true, readout: 'digits' }) }; it.say = S('Here are the blocks. ~ Trade 10 tens in your head for a hundred. ~ What number is it?'); }
    else it.peek = { bt: blocks({ h: h, t: t, o: o, chart: true, readout: 'digits' }) };
    return it;
  }
  // Activity 3: build a number without any hundreds (many right answers)
  function ownOpen(n, support) {
    return { group: 'open', dim: 'flexible', claim: 'decompose', detect: function (st) { return st && st.h > 0 ? ['decompose'] : st && Math.abs(st.total - n) <= 10 ? ['slip'] : []; }, support: !!support, kind: 'build', bt: blocks({ readout: support ? 'live' : 'toggle', allow: { add: ['t', 'o'], remove: true, pack: ['o'], unpack: true } }),
      check: function (st) { return st.total === n && st.h === 0; }, example: { h: 0, t: Math.floor(n / 10), o: n % 10 }, data: { n: n },
      diag: function (st) { return st.h > 0 ? S('No hundreds this time. ~ Can you break the hundred into tens?') : S('Look at the total. ~ Use only tens and ones.'); },
      say: support ? S('Let\'s try one with the total showing. ~ Make ' + n + ' with no hundreds.', 'Let\'s try one with the total showing. ~ Make ' + words(n) + ' with no hundreds.') : S('Make ' + n + ' using no hundreds at all. ~ Only tens and ones.', 'Make ' + words(n) + ' using no hundreds at all. ~ Only tens and ones.') };
  }
  function ownReason(a, b, aVal, bVal, support) {
    var ans = aVal === bVal ? 2 : aVal > bVal ? 0 : 1;
    var it = { group: 'reason', dim: 'concept', claim: 'conserve', detect: function (i) { return aVal === bVal ? ['conservation'] : ['digit-value']; }, support: !!support, kind: 'choose', choices: [a, b, 'They are the same'], ans: ans, data: { aVal: aVal, bVal: bVal },
      say: S('Which is more: ~ ' + a + ', or ' + b + '?'),
      right: ans === 2 ? S('Yes! ~ ' + a + ' and ' + b + ' are both ' + aVal + '.') : S('Yes! ~ ' + (ans === 0 ? a : b) + ' is ' + Math.max(aVal, bVal) + ', ~ and ' + (ans === 0 ? b : a) + ' is only ' + Math.min(aVal, bVal) + '.') };
    if (support) it.fig = { html: '<p class="pv-words">' + a + ' = ' + aVal + ' &nbsp;·&nbsp; ' + b + ' = ?</p>' };
    return it;
  }

  /* ---------- micro-lessons: launched by a miss in adaptive or learn mode, aimed at the misconception behind it ---------- */
  function microBuild(n) { // digits and places: which digit goes where
    var d = { h: Math.floor(n / 100), t: Math.floor(n / 10) % 10, o: n % 10 }, opts = [String(d.t), String(d.h), String(d.o)].filter(function (v, i, a) { return a.indexOf(v) === i; });
    if (opts.length < 3) opts.push(String((d.h + 3) % 10));
    return { group: 'build', dim: 'procedure', support: true, micro: true, microFor: ['digit-value'], screens: [
      { kind: 'choose', say: S('Let\'s build ' + n + ' together. ~ How many hundreds does it need?', 'Let\'s build ' + words(n) + ' together. ~ How many hundreds does it need?'), choices: opts, ans: opts.indexOf(String(d.h)), data: d,
        hint: S('The first digit, on the left, tells the hundreds.'), right: S('Yes! ~ The first digit tells the hundreds.') },
      { kind: 'build', bt: blocks({ readout: 'digits' }), target: n, say: S('Now build ' + n + '. ~ One place at a time.', 'Now build ' + words(n) + '. ~ One place at a time.') }
    ] };
  }
  function microRead(h, t, o) { // count each kind of block
    var n = val(h, t, o);
    return { group: 'read', dim: 'procedure', support: true, micro: true, screens: [
      { kind: 'choose', fig: { bt: blocks({ h: h, t: t, o: o }) }, say: S('Count the flats first. ~ How many hundreds?'), choices: [String(h), String(t), String(h + 1)].filter(function (v, i, a) { return a.indexOf(v) === i; }), ans: 0, data: { h: h },
        hint: S('A flat is the big square. ~ Count only the flats.'), right: S('Yes! ~ Now the rods and the cubes.') },
      { kind: 'dial', fig: { bt: blocks({ h: h, t: t, o: o, chart: true, readout: 'digits' }) }, ans: n, data: { h: h, t: t, o: o }, say: S('The chart counts each place. ~ What number is it?') }
    ] };
  }
  function microZero(n) { // zero holds a place
    return { group: 'read', dim: 'procedure', support: true, micro: true, microFor: ['zero-place'], screens: [
      { kind: 'talk', fig: { bt: blocks({ h: Math.floor(n / 100), o: n % 10, chart: true, readout: 'live' }) }, say: S('Here is ' + n + '. ~ There are no rods, ~ so the tens place shows a zero. ~ The zero keeps the hundreds in the right place.', 'Here is ' + words(n) + '. ~ There are no rods, ~ so the tens place shows a zero. ~ The zero keeps the hundreds in the right place.') },
      { kind: 'build', bt: blocks({ readout: 'digits' }), target: n + 100, say: S('Now build ' + (n + 100) + '. ~ How many tens does it have?', 'Now build ' + words(n + 100) + '. ~ How many tens does it have?') }
    ] };
  }
  function microRegroup(h, t, o) { // ten tens make a hundred
    var it = guidedTrade(h, t, o); it.group = 'unusual'; it.support = true; it.micro = true; it.microFor = ['regroup-tens'];
    it.screens = [{ kind: 'talk', say: S('When there are more than 9 tens, ~ 10 of them make a hundred. ~ Let\'s see it with blocks.') }].concat(it.screens);
    return it;
  }
  function microBreak(h, t, o) { // a hundred can be broken into tens
    var n = val(h, t, o);
    return { group: 'open', dim: 'concept', support: true, micro: true, microFor: ['decompose'], screens: [
      { kind: 'build', bt: blocks({ h: h, t: t, o: o, readout: 'live', allow: { add: false, remove: false, pack: false, unpack: ['h'] } }), check: function (st) { return st.h === 0 && st.total === n; }, example: { h: 0, t: t + 10 * h, o: o }, data: { n: n },
        say: S('Break the hundred into tens. ~ Watch the total.'), diag: function () { return S('Tap break a hundred.'); }, done: S('No hundreds now, ~ and the total did not change!') }
    ] };
  }
  function microSame() { // 1 ten and 10 ones are the same amount
    return { group: 'reason', dim: 'concept', support: true, micro: true, microFor: ['conservation'], screens: [
      { kind: 'build', bt: blocks({ t: 1, readout: 'live', allow: { add: false, remove: false, pack: false, unpack: ['t'] } }), check: function (st) { return st.t === 0 && st.o === 10; }, example: { h: 0, t: 0, o: 10 }, data: { n: 10 },
        say: S('Here is 1 ten. ~ Break it into ones. ~ Is it more, less, or the same?'), diag: function () { return S('Tap break a ten.'); }, done: S('The same! ~ 1 ten and 10 ones are both 10.') }
    ] };
  }

  /* ---------- transfer: new settings, and a different kind of task ---------- */
  function transferCompose(item, big, mid, one, h, t, o, place) {
    var n = val(h, t, o);
    return { group: 'compose', claim: 'regroup', detect: detectUnusual(h, t, o), kind: 'dial', ans: n, data: { h: h, t: t, o: o },
      fig: { html: '<div class="pv-shop"><div><span class="pv-ico">' + big[0] + '</span><b>' + h + '</b> ' + big[1] + '<small>100 ' + item + ' each</small></div><div><span class="pv-ico">' + mid[0] + '</span><b>' + t + '</b> ' + mid[1] + '<small>10 ' + item + ' each</small></div><div><span class="pv-ico">' + one + '</span><b>' + o + '</b> ' + item + '</div></div>' },
      say: S(place + ' has ' + h + ' ' + big[1] + ' of 100 ' + item + ', ~ ' + t + ' ' + mid[1] + ' of 10, ~ and ' + o + ' more ' + item + '. ~~ How many ' + item + ' is that?'),
      done: S('Yes! ~ ' + t + ' ' + mid[1] + ' is 1 hundred and ' + (t - 10) + ' tens. ~ So it is ' + n + ' ' + item + '.', 'Yes! ~ ' + words(t) + ' ' + mid[1] + ' is one hundred and ' + words(t - 10) + ' tens. ~ So it is ' + words(n) + ' ' + item + '.'),
      reveal: S('It is ' + n + '. ~ ' + t + ' ' + mid[1] + ' is 1 hundred and ' + (t - 10) + ' tens, ~ so there are ' + (h + 1) + ' hundreds in all.', 'It is ' + words(n) + '. ~ ' + words(t) + ' ' + mid[1] + ' is one hundred and ' + words(t - 10) + ' tens, ~ so there are ' + words(h + 1) + ' hundreds in all.') };
  }
  function transferDecompose(total, item, pack, place) {
    var full = Math.floor(total / 10), left = total % 10;
    return { group: 'decompose', claim: 'decompose', detect: function (v) { return v === Math.floor(total / 10) % 10 ? ['decompose'] : Math.abs(v - full) === 1 ? ['slip'] : []; }, kind: 'dial', ans: full, data: { total: total, per: 10 }, dial: { places: ['t', 'o'] },
      fig: { html: '<p class="pv-words">' + total + ' ' + item + ' &nbsp;→&nbsp; ' + pack + ' of 10</p>' },
      say: S(place + ' has ' + total + ' ' + item + '. ~ They go in ' + pack + ' of 10, ~ with no big boxes. ~~ How many full ' + pack + ' can they make?', place + ' has ' + words(total) + ' ' + item + '. ~ They go in ' + pack + ' of ten, ~ with no big boxes. ~~ How many full ' + pack + ' can they make?'),
      done: S('Yes! ~ ' + total + ' is ' + full + ' tens and ' + left + ' ones. ~ So ' + full + ' full ' + pack + ', ~ and ' + left + ' left over.', 'Yes! ~ ' + words(total) + ' is ' + words(full) + ' tens and ' + words(left) + ' ones. ~ So ' + words(full) + ' full ' + pack + ', ~ and ' + words(left) + ' left over.'),
      reveal: S('It is ' + full + '. ~ ' + total + ' is ' + full + ' tens and ' + left + ' ones.', 'It is ' + words(full) + '. ~ ' + words(total) + ' is ' + words(full) + ' tens and ' + words(left) + ' ones.') };
  }

  G23.module({
    id: 'pv-bundle', title: 'Bundles of ten, bundles of a hundred', grade: '2', strand: 'Place value', icon: '📦', retainGroups: ['read', 'unusual', 'open'],
    claims: {
      'ones-ten': 'Groups ten ones into a ten', 'tens-hundred': 'Groups ten tens into a hundred', 'read': 'Reads and builds three-digit numbers',
      'zero': 'Uses zero as a placeholder', 'regroup': 'Works out numbers written in unusual ways, like 14 tens', 'decompose': 'Breaks a hundred into tens to build a number another way',
      'conserve': 'Explains that trading never changes the amount'
    },
    misconceptions: {
      'regroup-tens': { label: 'Does not regroup ten tens into a hundred', foundational: true, warmup: 'regroup' },
      'digit-value': { label: 'Confuses a digit with its place value', foundational: true, warmup: 'digit-value' },
      'zero-place': { label: 'Misunderstands zero as a placeholder', warmup: 'zero' },
      'conservation': { label: 'Thinks trading changes the amount', foundational: true, warmup: 'conservation' },
      'decompose': { label: 'Does not see a hundred as ten tens', warmup: 'decompose' }
    },
    // follow-up questions that test competing explanations before any lesson is chosen
    probes: {
      // knowing 12 tens = 120 but still answering 243 shows the parts are known and the regrouping is what is missing
      'regroup-tens': { rightConfirms: true, confirm: [1], alt: { 0: 'digit-value', 2: 'digit-value' },
        screen: { kind: 'choose', say: S('Quick question. ~ How much are 12 tens worth?'), choices: ['12', '120', '1,200'], ans: 1 } },
      'zero-place': { confirm: [1], alt: { 2: 'digit-value' },
        screen: { kind: 'choose', say: S('Quick question. ~ In 305, how many tens are there?', 'Quick question. ~ In three hundred five, how many tens are there?'), choices: ['0', '3', '5'], ans: 0 } },
      'digit-value': { confirm: [0, 2],
        screen: { kind: 'choose', say: S('Quick question. ~ In 472, what is the 7 worth?', 'Quick question. ~ In four hundred seventy-two, what is the seven worth?'), choices: ['7', '70', '700'], ans: 1 } },
      'conservation': { confirm: [0, 1],
        screen: { kind: 'choose', say: S('Quick question. ~ Lina breaks 1 ten into 10 ones. ~ Does she have more, fewer, or the same?'), choices: ['More', 'Fewer', 'The same'], ans: 2 } },
      'decompose': { confirm: [1, 2], alt: {},
        screen: { kind: 'choose', say: S('Quick question. ~ How many tens make 1 hundred?'), choices: ['10', '100', '1'], ans: 0 } }
    },
    fb: {
      right: [S('Yes! ~ That\'s it.'), S('You got it!'), S('Well done!')],
      tryAgain: S('Not quite. ~ Have another try.'),
      onePlace: S('Say the number out loud. ~ Then build one place at a time.'),
      reveal: S('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: S('Not this time. ~ Here is the answer. ~ Next, ~ let\'s try one together with more help.'),
      showMe: S('Here is one way to build it. ~ Take a look.'),
      reversed: S('Your digits are in the wrong places. ~ Hundreds come first, on the left.'),
      packOnes: S('You have 10 or more ones. ~ Trade 10 ones for a ten.'),
      packTens: S('You have 10 or more tens. ~ Trade 10 tens for a hundred.'),
      checkH: S('Check your hundreds. ~ The first digit tells how many hundreds.'),
      checkT: S('Check your tens. ~ The middle digit tells how many tens.'),
      checkO: S('Check your ones. ~ The last digit tells how many ones.'),
      zeroTens: S('The middle digit is zero. ~ That means no tens at all.'),
      zeroOnes: S('The last digit is zero. ~ That means no ones at all.'),
      dialHint: S('Not quite. ~ Count the hundreds first, ~ then the tens, ~ then the ones.'),
      sameWay: S('You already found that way. ~ Try a different one.'),
      anotherWay: S('Another way! ~ Keep going.'),
      noteTry: S('Try another word.'),
      notesDone: S('Your notes are complete! ~ You wrote them yourself.'),
      finished: S('You did it! ~ Look at everything you can do.'),
      retainIntro: S('Welcome back! ~ Let\'s see what you remember. ~ Just a few questions.'),
      probeThanks: S('Thank you! ~ That helps me understand your thinking.'),
      slip: S('That looks like a small slip. ~ Here is the answer. ~ Let\'s try another one.'),
      timeUp: S('Time is up for today! ~ Your work is saved. ~ Look at what you showed.')
    },
    parts: [
      /* 1. challenge: a real problem before any teaching */
      { key: 'challenge', screens: [
        { kind: 'talk', fig: { scatter: 124 }, say: S('This is a date farm near Riyadh. ~ The workers picked a big pile of dates.') },
        { kind: 'choose', predict: true, fig: { scatter: 124 }, say: S('How many dates do you think are in the pile? ~~ Tap your best guess.'),
          choices: [{ t: 'about 12', say: S('Good guess! ~ It\'s more than that. ~ There are 124 dates.') }, { t: 'about 120', say: S('Great thinking! ~ There are 124 dates.') }, { t: 'about 1,200', say: S('Good guess! ~ It\'s fewer than that. ~ There are 124 dates.') }] },
        { kind: 'talk', fig: { bt: { skin: 'dates', h: 1, t: 2, o: 4, chart: true, readout: 'live' } }, say: S('Counting one by one takes a long time. ~ Date farmers have a trick: ~ they pack dates in tens. ~ Look how easy it is to count now!') }
      ] },

      /* 2. explore: play with the dates; the student decides when a box can be packed */
      { key: 'explore', screens: [
        { kind: 'explore', bt: { skin: 'dates', readout: 'live', decide: true, allow: { add: ['o'], remove: ['o'], pack: true, unpack: true } },
          say: S('Tap the plus to add dates. ~ Then pack a box. ~ How many dates does a box need?'), goal: function (st) { return st.t >= 1; },
          goalSay: S('A box holds exactly 10 dates! ~ Tap next.') },
        { kind: 'explore', bt: { skin: 'dates', t: 8, o: 9, readout: 'live', allow: { add: ['o'], remove: ['o'], pack: true, unpack: true } },
          say: S('Keep packing. ~ What happens when you have 10 boxes?'), goal: function (st) { return st.h >= 1; },
          goalSay: S('Wow! ~ 10 boxes fill a crate. ~ A crate holds 100 dates!') }
      ] },

      /* 3. predict, then discover; then reason about what never changes */
      { key: 'discover', screens: [
        { kind: 'choose', predict: true, fig: { bt: { skin: 'dates', t: 10 } }, say: S('Here are 10 boxes. ~ Each box has 10 dates. ~~ How many dates are there in all?'),
          choices: ['10', '20', '100'], after: S('Let\'s find out.') },
        { kind: 'build', bt: { skin: 'dates', t: 10, readout: 'live', allow: { add: false, remove: false, pack: true, unpack: false } }, say: S('Pack the 10 boxes into a crate. ~ Then tap check.'),
          check: function (st) { return st.h === 1 && st.t === 0; }, example: { h: 1, t: 0, o: 0 }, diag: function () { return S('Tap the yellow button to pack the boxes.'); },
          done: S('10 boxes of 10 make 100. ~ 10 tens make 1 hundred!'), note: '<b>10 tens</b> make 1 [hundred|ten|thousand]' },
        { kind: 'choose', predict: true, fig: { bt: { skin: 'dates', h: 1, t: 2, o: 5, chart: true, readout: 'live' } },
          say: S('Here is 1 crate, 2 boxes and 5 dates. ~ If we open the crate, ~ will there be more dates, fewer dates, or the same?'),
          choices: ['More', 'Fewer', 'The same'], after: S('Let\'s open it and see.') },
        { kind: 'build', bt: { skin: 'dates', h: 1, t: 2, o: 5, readout: 'live', allow: { add: false, remove: false, pack: false, unpack: ['h'] } }, say: S('Open the crate. ~ Watch the total. ~ Then tap check.'),
          check: function (st) { return st.h === 0 && st.t === 12; }, example: { h: 0, t: 12, o: 5 }, diag: function () { return S('Tap open a crate.'); },
          done: S('The same! ~ Still 125 dates.') },
        // Activity 4: always, sometimes or never?
        { kind: 'choose', ev: 'visual', claim: 'conserve', fig: { bt: { skin: 'dates', t: 1, o: 10, chart: true, readout: 'live' } },
          say: S('Always, sometimes, or never? ~ Trading 10 dates for a box changes how many dates there are.'),
          choices: ['Always', 'Sometimes', 'Never'], ans: 2, hint: S('Think about the crate you just opened. ~ Did the total change?'),
          right: S('Never! ~ You saw it yourself: ~ packing and opening never change the total.'), note: 'Packing and opening [never|always|sometimes] change how many there are.' }
      ] },

      /* 4. notes: from dates to blocks to digits; the student completes the notes */
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'talk', ev: null, fig: { html: '<div class="pv-legend"><figure><i class="bt-one"></i><figcaption>1 one</figcaption></figure><figure><i class="bt-ten">' + new Array(11).join('<b></b>') + '</i><figcaption>1 ten</figcaption></figure><figure><i class="bt-hun"></i><figcaption>1 hundred</figcaption></figure></div>' },
          say: S('Mathematicians use blocks instead of dates. ~ A small cube is one. ~ A rod is ten, ~ like a box of 10 dates. ~ A flat is one hundred, ~ like a crate.'), note: 'A rod is 1 [ten|one|hundred], like a box of 10 dates.' },
        { kind: 'choose', predict: true, ev: null, fig: { bt: blocks({ h: 1, t: 3, o: 4, links: ['expanded', 'line'], chart: true, readout: 'live' }) },
          say: S('Here is 134 three ways: ~ blocks, ~ 100 plus 30 plus 4, ~ and a point on a number line. ~~ If we add one more ten, ~ where will the point move?', 'Here is one hundred thirty-four three ways: ~ blocks, ~ one hundred plus thirty plus four, ~ and a point on a number line. ~~ If we add one more ten, ~ where will the point move?'),
          choices: ['A little to the right', 'A long way to the right', 'To the left'], after: S('Let\'s try it.') },
        { kind: 'explore', ev: null, bt: blocks({ h: 1, t: 3, o: 4, links: ['expanded', 'line'], readout: 'live' }), say: S('Add one ten. ~ Watch the number line and the expanded form.'),
          goal: function (st) { return st.total === 144; }, goalSay: S('It moved a little to the right: ~ 10 more. ~ Every view changed together. ~ You can drag the point too, ~ and the blocks follow.') },
        { kind: 'build', bt: blocks({ readout: 'live', allow: { add: ['o'], remove: ['o'], pack: true, unpack: true } }), say: S('Show that 10 ones make 1 ten. ~ Add 10 ones, ~ then trade them for a ten.'),
          claim: 'ones-ten', check: function (st) { return st.t === 1 && st.o === 0 && st.h === 0; }, example: { h: 0, t: 1, o: 0 }, diag: function (st) { return st.o < 10 && st.t === 0 ? S('Add ones until you have 10.') : st.o >= 10 ? S('Now trade the 10 ones for a ten.') : S('You need exactly 1 ten and no ones.'); },
          done: S('10 ones make 1 ten.'), note: '<b>10 ones</b> make 1 [ten|hundred|one]' },
        { kind: 'build', bt: blocks({ t: 9, o: 10, readout: 'live', allow: { add: false, remove: false, pack: true, unpack: true } }), say: S('Now make 1 hundred. ~ You will need to trade twice.'),
          claim: 'tens-hundred', check: function (st) { return st.h === 1 && st.t === 0 && st.o === 0; }, example: { h: 1, t: 0, o: 0 }, diag: function (st) { return st.o >= 10 ? S('Start with the ones. ~ Trade 10 ones for a ten.') : S('Now you have 10 tens. ~ Trade them for a hundred.'); },
          done: S('You traded twice and made 1 hundred!') },
        { kind: 'choose', fig: { bt: blocks({ h: 2, t: 4, o: 3, chart: true, readout: 'live' }) }, say: S('This is 243. ~ Which digit tells how many tens?', 'This is two hundred forty-three. ~ Which digit tells how many tens?'),
          choices: ['2', '4', '3'], ans: 1, big: true, hint: S('The tens are in the middle.'), right: S('Yes! ~ The 4 means 4 tens, ~ which is 40.'), note: 'In 243, the 4 means 4 [tens|ones|hundreds]. The place tells the value.' },
        { kind: 'build', claim: 'zero', bt: blocks({ readout: 'digits' }), target: 305, say: S('Build 305. ~ Look carefully at the middle digit.', 'Build three hundred five. ~ Look carefully at the middle digit.'),
          done: S('Yes! ~ The zero holds the tens place. ~ There are no tens.'), note: 'A [zero|one|ten] holds a place: 305 has no tens.' },
        { kind: 'choose', fig: { bt: blocks({ h: 3, o: 5 }) }, say: S('Omar built this. ~ He says it shows 35. ~~ Is he right?', 'Omar built this. ~ He says it shows thirty-five. ~~ Is he right?'),
          choices: ['Yes, it is 35', 'No, it is 305', 'No, it is 350'], ans: 1, data: { h: 3, t: 0, o: 5 }, hint: S('Count the flats. ~ Each flat is one hundred.'), right: S('Right! ~ 3 hundreds, no tens, 5 ones. ~ That is 305.', 'Right! ~ Three hundreds, ~ no tens, ~ five ones. ~ That is three hundred five.') },
        { kind: 'mynotes', ev: null, say: S('Now write your notes. ~ Tap the missing word in each one.') }
      ] },

      /* 5. guided: decide what to do (trade, find the mistake, many ways) */
      { key: 'guided', groups: ['trade', 'mistake', 'ways'], bank: [
        guidedTrade(1, 13, 4), guidedTrade(2, 11, 7), guidedTrade(3, 4, 16),
        guidedMistake('Omar', 'Sara', 12, 4), guidedMistake('Ji-woo', 'Faisal', 15, 2), guidedMistake('Lina', 'Mateo', 11, 6),
        guidedWays(134), guidedWays(152), guidedWays(126)
      ] },

      /* 6. on my own: the picture fades, no hints; a miss brings back the picture for a similar problem, then a fresh try */
      { key: 'own', ev: 'independent', adaptive: true, groups: ['build', 'read', 'unusual', 'open', 'reason'], bank: [
        ownBuild(462), ownBuild(709), ownBuild(851), ownBuild(346, true), microBuild(253),
        ownRead(3, 0, 8), ownRead(5, 2, 0), ownRead(2, 6, 1), ownRead(4, 1, 7, true), microRead(1, 4, 6), microZero(407),
        ownUnusual(2, 14, 3), ownUnusual(3, 11, 5), ownUnusual(1, 12, 6), ownUnusual(2, 13, 4, true), microRegroup(1, 12, 3),
        ownOpen(172), ownOpen(145), ownOpen(160), ownOpen(118, true), microBreak(1, 3, 7),
        ownReason('4 tens', '40 ones', 40, 40), ownReason('1 hundred', '10 tens', 100, 100), ownReason('3 hundreds', '25 tens', 300, 250), ownReason('2 tens', '20 ones', 20, 20, true), microSame()
      ] },

      /* 7. transfer: a new setting AND a different kind of task (pack a total into tens) */
      { key: 'transfer', ev: 'transfer', groups: ['compose', 'decompose'], bank: [
        transferCompose('cookies', ['🎁', 'big boxes'], ['🛍️', 'bags'], '🍪', 2, 15, 6, 'A bakery packing ma\'amoul'),
        transferCompose('pencils', ['📦', 'boxes'], ['✏️', 'packs'], '✏️', 3, 12, 9, 'A school shop in Seoul'),
        transferDecompose(164, 'water bottles', 'packs', 'A shop in Riyadh'),
        transferDecompose(235, 'stickers', 'sheets', 'A class in Nairobi')
      ] }
    ]
  });
})();
