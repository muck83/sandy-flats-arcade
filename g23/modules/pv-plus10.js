/* Module: Ten more, a hundred less (pv-plus10, Grade 2, 2.NBT.8). Comes after pv-skip.
   Mentally add or subtract 10 or 100 to a number from 100 to 900 by changing one digit, explain why only that digit
   changes, and see what happens when a place is full (395 + 10) or empty (402 − 10). Input-output machines with +10
   and +100. Tools: base-ten blocks linked to expanded form (each rod a pack of 10 bottles, each flat a pallet of 100),
   the open number line (G23Line) and a "neighbours" picture (10 and 100 more and less around a number).
   The detective separates: changing the wrong digit (237 + 10 → 238 or 337), getting stuck when the tens digit is 9
   or 0 (395 + 10 → 305; 402 − 10 → 492), and adding when the question says less (or the other way round).
   Contexts: a water-bottle shop in Riyadh, a delivery truck in Jeddah and the school library; a train in Tokyo and
   a farm in Kenya.
   Every answer is computed from the problem's own numbers and re-derived by g23/tools/validate.js. */
(function () {
  var S = G23.S;
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function words(n) { if (n >= 1000) return words(Math.floor(n / 1000)) + ' thousand' + (n % 1000 ? ' ' + words(n % 1000) : ''); var h = Math.floor(n / 100), r = n % 100, out = []; if (h) out.push(NUM[h] + ' hundred'); if (r) out.push(r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : '')); return out.join(' ') || 'zero'; }
  function sp(c) { return c.replace(/=\s*\?/g, ' equals what?').replace(/\+/g, ' plus ').replace(/−/g, ' minus ').replace(/=/g, ' equals ').replace(/\d{1,3}(?:,\d{3})+|\d+/g, function (m) { return words(+m.replace(/,/g, '')); }).replace(/ {2,}/g, ' ').replace(/ ([.,?!])/g, '$1'); }
  function Q(c, s) { var t = s || sp(c); return t === c ? S(c) : S(c, t); }
  function dig(n) { return { h: Math.floor(n / 100), t: Math.floor(n / 10) % 10, o: n % 10 }; }
  function blocks(extra) { var o = { skin: 'blocks' }; for (var j in extra) o[j] = extra[j]; return o; }
  function bt(n, extra) { var d = dig(n), o = blocks({ h: d.h, t: d.t, o: d.o }); for (var j in extra) o[j] = extra[j]; return o; }
  function calc(n, d) { return [n, d > 0 ? '+' : '-', Math.abs(d)]; }
  function phrase(d) { return Math.abs(d) + (d > 0 ? ' more' : ' less'); }
  function big(t) { return '<p class="pv-words">' + t + '</p>'; }
  function rot(list, k) { k = k % list.length; return list.slice(k).concat(list.slice(0, k)); }

  /* ---------- pictures ---------- */
  function ask(n, d) { return big('<span style="font-size:52px">' + n + '</span> &nbsp;<span style="color:' + (d > 0 ? '#1F7A45' : '#B3261E') + '">' + (d > 0 ? '+' : '−') + Math.abs(d) + '</span>'); }
  // the neighbours of a number: 100 less above, 10 less and 10 more beside, 100 more below (as on a hundred chart)
  function around(n, showAll) {
    var c = 'display:flex;align-items:center;justify-content:center;height:58px;border-radius:12px;font-weight:900;font-size:28px', q = function (v) { return showAll ? v : '?'; };
    return '<div role="img" aria-label="Ten and a hundred more and less than ' + n + '" style="display:grid;grid-template-columns:repeat(3,110px);grid-template-rows:repeat(3,58px);gap:8px;justify-content:center">' +
      '<div></div><div style="' + c + ';background:#FBE3E1;border:2px solid #B3261E">' + q(n - 100) + '</div><div></div>' +
      '<div style="' + c + ';background:#FBE3E1;border:2px solid #B3261E">' + q(n - 10) + '</div><div style="' + c + ';background:#fff;border:3px solid var(--nav)">' + n + '</div><div style="' + c + ';background:#DDF0E4;border:2px solid #1F7A45">' + q(n + 10) + '</div>' +
      '<div></div><div style="' + c + ';background:#DDF0E4;border:2px solid #1F7A45">' + q(n + 100) + '</div><div></div></div>' +
      '<div style="display:flex;justify-content:center;gap:18px;margin-top:6px;font-weight:800;color:var(--muted);font-size:16px"><span>↑ 100 less</span><span>← 10 less · 10 more →</span><span>↓ 100 more</span></div>';
  }
  function machine(d, rows, showRule) { // rows: [in, out|null]
    var td = 'padding:6px 22px;font-size:30px;font-weight:900;text-align:center;border-top:2px solid var(--line)';
    return '<div style="display:flex;align-items:center;justify-content:center;gap:16px"><div style="background:var(--nav);color:#fff;border-radius:14px;padding:10px 16px;font-weight:900;font-size:22px;text-align:center">⚙️<br>' + (showRule ? (d > 0 ? '+' : '−') + Math.abs(d) : '?') + '</div>' +
      '<table style="border-collapse:collapse;background:#fff;border:2px solid var(--line)"><tr><th style="' + td + ';font-size:20px;background:var(--paper)">In</th><th style="' + td + ';font-size:20px;background:var(--paper)">Out</th></tr>' +
      rows.map(function (r) { return '<tr><td style="' + td + '">' + r[0] + '</td><td style="' + td + (r[1] == null ? ';color:var(--accent-d)' : '') + '">' + (r[1] == null ? '?' : r[1]) + '</td></tr>'; }).join('') + '</table></div>';
  }
  function shop(items) { return '<div class="pv-shop">' + items.map(function (x) { return '<div><span class="pv-ico">' + x[0] + '</span><b>' + x[1] + '</b>' + x[2] + '</div>'; }).join('') + '</div>'; }

  /* ---------- the misconception detective ---------- */
  function detectPlus(n, d) {
    var ans = n + d, t = dig(n).t;
    return function (v) {
      if (v === ans) return [];
      if (v === n - d) return ['more-less'];
      if (Math.abs(d) === 10 && ((d > 0 && t === 9 && (v === n - 90 || v === n)) || (d < 0 && t === 0 && (v === n + 90 || v === n)))) return ['nine-stuck'];
      if (Math.abs(d) === 10 && [n + 1, n - 1, n + 100, n - 100].indexOf(v) >= 0) return ['wrong-digit'];
      if (Math.abs(d) === 100 && [n + 1, n - 1, n + 10, n - 10].indexOf(v) >= 0) return ['wrong-digit'];
      if ((Math.abs(d) === 10 && Math.abs(v - ans) === 100) || (Math.abs(d) === 100 && Math.abs(v - ans) === 10)) return ['wrong-digit'];
      if (Math.abs(v - ans) === 1) return ['slip'];
      return ['count-error'];
    };
  }

  /* ---------- guided ---------- */
  var RULES = [10, 100, -10];
  function ruleName(d) { return d > 0 ? 'Adds ' + d : 'Takes away ' + Math.abs(d); }
  function guidedMachine(d, ins) {
    var rows = ins.slice(0, 2).map(function (x) { return [x, x + d]; }), last = ins[2], ch = RULES.map(ruleName);
    return { group: 'machine', dim: 'procedure', claim: 'machine', screens: [
      { kind: 'choose', ev: 'guided', fig: { html: machine(d, rows, false) }, say: Q('Numbers go in. ~ Numbers come out. ~ What does this machine do?'), choices: ch, ans: ch.indexOf(ruleName(d)),
        hint: Q('Compare ' + rows[0][0] + ' and ' + rows[0][1] + '. ~ Which digit changed?'), right: Q('Yes! ~ It ' + (d > 0 ? 'adds ' + d : 'takes away ' + Math.abs(d)) + '.') },
      { kind: 'dial', ev: 'guided', fig: { html: machine(d, rows.concat([[last, null]]), true) }, say: Q('What comes out for ' + last + '?'), ans: last + d, data: { calc: calc(last, d) },
        done: Q('Yes! ~ ' + last + ' ' + (d > 0 ? '+' : '−') + ' ' + Math.abs(d) + ' = ' + (last + d) + '.') }
    ] };
  }
  function guidedMistake(right, wrong, n, d, bad, type) {
    var ans = n + d, place = Math.abs(d) === 100 ? 'hundreds' : 'tens';
    var decide = type === 'nine'
      ? ['Why is it ' + ans + '?', ['10 tens make a new hundred', 'The hundreds never change', 'Only the ones change'], Q('What happens when there are 10 tens?')]
      : ['Which digit should change?', place === 'tens' ? ['The tens', 'The ones', 'The hundreds'] : ['The hundreds', 'The tens', 'The ones'], Q('10 is 1 ten. ~ 100 is 1 hundred.')];
    return { group: 'mistake', dim: 'concept', claim: type === 'nine' ? 'full' : place === 'tens' ? 'ten' : 'hundred', screens: [
      { kind: 'choose', ev: 'guided', fig: { html: ask(n, d) }, say: Q(wrong + ' says ' + phrase(d) + ' than ' + n + ' is ' + bad + '. ~ ' + right + ' says ' + ans + '. ~~ Who is right?'),
        choices: [right, wrong, 'Neither'], ans: 0, data: { n: ans, wrongN: bad }, hint: Q('Think of the blocks. ~ ' + (Math.abs(d) === 100 ? 'One flat' : 'One rod') + ' ' + (d > 0 ? 'more' : 'less') + '.'), right: Q('Yes! ~ ' + phrase(d) + ' than ' + n + ' is ' + ans + '.') },
      { kind: 'choose', ev: 'guided', fig: { bt: bt(ans, { chart: true, readout: 'digits' }) }, say: Q(decide[0]), choices: decide[1], ans: 0, hint: decide[2], right: Q('Yes! ~ Now ' + wrong + ' can fix it.') }
    ] };
  }
  function guidedNine(n) {
    var ans = n + 10;
    return { group: 'nine', dim: 'flexible', claim: 'full', screens: [
      { kind: 'build', ev: 'guided', bt: bt(n, { readout: 'digits', allow: { add: ['t'], remove: false, pack: ['t'], unpack: false } }), target: ans, say: Q('Here is ' + n + '. ~ Add 10. ~ Every place must show 9 or less.'),
        diag: function (st) { return st.t >= 10 ? TRADE : ADDTEN; }, done: Q('10 tens made a new hundred.') },
      { kind: 'solve', ev: 'guided', dim: 'flexible', claim: 'full', a: n, b: 10, ans: ans, data: { a: n, b: 10 }, tools: ['blocks', 'line'], switch: true, detect: detectPlus(n, 10),
        plainSay: Q('So what is ' + n + ' + 10?'), say: Q('So what is ' + n + ' + 10? ~ Then show it a second, different way.') }
    ] };
  }
  var TRADE = Q('Now you have 10 tens. ~ Trade them for a hundred.'), ADDTEN = Q('Tap plus on the tens to add 10.');

  /* ---------- on my own ---------- */
  function ownPlus(group, claim, n, d, support) {
    var ans = n + d;
    return { group: group, dim: 'procedure', claim: claim, support: !!support, kind: 'dial', ans: ans, data: { calc: calc(n, d) }, detect: detectPlus(n, d),
      fig: support ? { bt: bt(n, { chart: true, readout: 'digits' }) } : { html: ask(n, d) },
      say: support ? Q('Here is ' + n + '. ~ Picture ' + (Math.abs(d) === 100 ? 'one flat' : 'one rod') + ' ' + (d > 0 ? 'more' : 'less') + '. ~ What is ' + phrase(d) + ' than ' + n + '?') : Q('What is ' + phrase(d) + ' than ' + n + '?') };
  }
  function ownTable(d, ins, support) {
    var rows = ins.slice(0, 2).map(function (x) { return [x, x + d]; }).concat([[ins[2], null]]), last = ins[2], det = detectPlus(last, d);
    return { group: 'table', dim: 'procedure', claim: 'machine', support: !!support, kind: 'dial', ans: last + d, data: { calc: calc(last, d) },
      fig: { html: machine(d, rows, !!support) }, say: support ? Q('This machine ' + (d > 0 ? 'adds ' + d : 'takes away ' + Math.abs(d)) + '. ~ What comes out for ' + last + '?') : Q('Find the rule. ~ What comes out for ' + last + '?'),
      detect: function (v) { var r = det(v); if (r[0] === 'count-error' && RULES.some(function (x) { return x !== d && v === last + x; })) return ['wrong-digit']; return r; } };
  }

  /* ---------- more than one way (the Flexible dimension): work it out in your head, then show it with blocks ---------- */
  // two screens, both scored: find 10 or 100 more or less from the digits, then make the same change with the blocks
  function allowFor(d) {
    if (d === 10) return { add: ['t'], remove: false, pack: ['t'], unpack: false };
    if (d === -10) return { add: false, remove: ['t'], pack: false, unpack: ['h'] };
    if (d === 100) return { add: ['h'], remove: false, pack: false, unpack: false };
    return { add: false, remove: ['h'], pack: false, unpack: false };
  }
  function flexBlocks(n, d) {
    var ans = n + d, det = detectPlus(n, d), piece = Math.abs(d) === 100 ? 'flat' : 'rod';
    return { group: 'twoways', dim: 'flexible', claim: 'twoways', screens: [
      { kind: 'dial', ans: ans, data: { calc: calc(n, d) }, detect: det, fig: { html: ask(n, d) }, say: Q('What is ' + phrase(d) + ' than ' + n + '?') },
      { kind: 'build', bt: bt(n, { readout: 'hidden', allow: allowFor(d) }), target: ans,
        detect: function (a) { return a && a.total != null ? det(a.total) : ['slip']; },
        say: Q('Now show it a second way. ~ Here is ' + n + ' in blocks. ~ ' + (d > 0 ? 'Add' : 'Take away') + ' one ' + piece + (Math.abs(d) === 10 && (d > 0 ? dig(n).t === 9 : dig(n).t === 0) ? ', ~ and trade if you need to.' : '.')),
        done: Q('Yes! ~ ' + n + ' ' + (d > 0 ? '+' : '−') + ' ' + Math.abs(d) + ' = ' + ans + ', ~ in your head and with blocks.') }
    ] };
  }
  function flexSupport(n, d) {
    return { group: 'twoways', dim: 'flexible', claim: 'twoways', support: true, kind: 'build', bt: bt(n, { readout: 'digits', allow: allowFor(d) }), target: n + d,
      detect: function (a) { return a && a.total != null ? detectPlus(n, d)(a.total) : ['slip']; },
      say: Q('Here is ' + n + '. ~ The chart shows the digits. ~ ' + (d > 0 ? 'Add' : 'Take away') + ' one ' + (Math.abs(d) === 100 ? 'flat' : 'rod') + ' ~ to show ' + phrase(d) + '.') };
  }
  function microTwoWays() {
    return { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: { bt: bt(463, { chart: true, readout: 'live' }) }, say: Q('Two ways to find 10 more than 463. ~ In your head: ~ the tens digit goes up by 1, ~ so 473. ~ With blocks: ~ add one rod. ~ Both show 473.') },
      { kind: 'build', bt: bt(463, { readout: 'digits', allow: allowFor(10) }), target: 473, say: Q('Show 10 more than 463 with the blocks.'), done: Q('Yes! ~ One more rod: ~ 473.') }
    ] };
  }

  /* ---------- micro-lessons ---------- */
  function microTen() {
    return { group: 'more10', dim: 'concept', support: true, micro: true, microFor: ['wrong-digit', 'count-error'], screens: [
      { kind: 'talk', fig: { bt: bt(237, { chart: true, readout: 'live' }) }, say: Q('Here is 237. ~ 10 more is one more rod. ~ Only the tens digit changes: ~ 237, ~ 247.') },
      { kind: 'build', bt: bt(237, { readout: 'digits', allow: { add: ['t', 'o'], remove: ['t', 'o'], pack: false, unpack: false } }), target: 247, say: Q('Show 10 more than 237.'),
        done: Q('Yes! ~ The tens went from 3 to 4. ~ The ones stayed 7.') }
    ] };
  }
  function microLess() {
    return { group: 'less10', dim: 'concept', support: true, micro: true, microFor: ['more-less'], screens: [
      { kind: 'talk', fig: { html: around(582, true) }, say: Q('Less means fewer, ~ so the number gets smaller. ~ 10 less than 582 is 572. ~ 10 more is 592.') },
      { kind: 'choose', big: true, fig: { html: ask(465, -10) }, say: Q('What is 10 less than 465?'), choices: ['455', '475', '464'], ans: 0, data: { value: 455 },
        hint: Q('Less is smaller. ~ Take away one ten.'), right: Q('Yes! ~ 455 is 10 less than 465.') }
    ] };
  }
  function microNine() {
    return { group: 'nine', dim: 'concept', support: true, micro: true, microFor: ['nine-stuck'], screens: [
      { kind: 'talk', fig: { bt: bt(395, { chart: true, readout: 'live' }) }, say: Q('Here is 395. ~ 10 more makes 10 tens. ~ Trade them for a hundred: ~ 4 hundreds, ~ 0 tens, ~ 5 ones. ~ 405.') },
      { kind: 'build', bt: bt(395, { readout: 'digits', allow: { add: ['t'], remove: false, pack: ['t'], unpack: false } }), target: 405, say: Q('Add 10 to 395, ~ then trade.'),
        diag: function (st) { return st.t >= 10 ? TRADE : ADDTEN; }, done: Q('395 + 10 = 405.') }
    ] };
  }
  function microHundred() {
    return { group: 'hundred', dim: 'concept', support: true, micro: true, screens: [
      { kind: 'talk', fig: { bt: bt(284, { chart: true, readout: 'live' }) }, say: Q('Here is 284. ~ 100 more is one more flat. ~ Only the hundreds digit changes: ~ 384.') },
      { kind: 'build', bt: bt(615, { readout: 'digits', allow: { add: ['h'], remove: ['h'], pack: false, unpack: false } }), target: 515, say: Q('Show 100 less than 615.'), done: Q('Yes! ~ 515. ~ Only the hundreds changed.') }
    ] };
  }
  function microTable() {
    return { group: 'table', dim: 'concept', support: true, micro: true, screens: [
      { kind: 'talk', fig: { html: machine(100, [[124, 224], [350, 450]], true) }, say: Q('This machine adds 100. ~ 124 goes in, ~ 224 comes out. ~ Only the hundreds digit changes.') },
      { kind: 'dial', fig: { html: machine(100, [[124, 224], [350, 450], [607, null]], true) }, say: Q('What comes out for 607?'), ans: 707, data: { calc: [607, '+', 100] }, done: Q('Yes! ~ 707.') }
    ] };
  }

  /* ---------- transfer ---------- */
  function transferTwo(say, list, fig) {
    var first = list[1] === '+' ? list[0] + list[2] : list[0] - list[2], ans = list[3] === '+' ? first + list[4] : first - list[4];
    var flip = list[3] === '+' ? first - list[4] : first + list[4];
    return { group: 'twostep', claim: 'apply', kind: 'dial', ans: ans, data: { calc: list }, fig: { html: fig }, say: Q(say),
      detect: function (v) { return v === first ? ['count-error'] : v === flip ? ['more-less'] : Math.abs(v - ans) === 100 || Math.abs(v - ans) === 90 ? ['nine-stuck'] : Math.abs(v - ans) === 1 ? ['slip'] : ['count-error']; }, reveal: Q('It is ' + ans + '.') };
  }
  function transferBack(say, total, d, fig) {
    var ans = total - d, det = detectPlus(total, -d);
    return { group: 'reverse', claim: 'apply', kind: 'dial', ans: ans, data: { calc: [total, '-', d] }, fig: { html: fig }, say: Q(say), detect: det, reveal: Q('It is ' + ans + '. ~ ' + ans + ' and ' + d + ' more is ' + total + '.') };
  }

  G23.module({
    id: 'pv-plus10', title: 'Ten more, a hundred less', grade: '2', strand: 'Place value', icon: '🔟', retainGroups: ['more10', 'nine', 'hundred'],
    claims: {
      'ten': 'Finds 10 more or 10 less by changing the tens digit',
      'hundred': 'Finds 100 more or 100 less by changing the hundreds digit',
      'full': 'Adds or takes away 10 when the tens digit is 9 or 0 (395 + 10, 402 − 10)',
      'machine': 'Finds and uses +10, −10 and +100 rules in input-output tables',
      'apply': 'Uses 10 and 100 more or less in new situations',
      'twoways': 'Finds 10 or 100 more or less two ways: from the digits in the head and with blocks'
    },
    misconceptions: {
      'wrong-digit': { label: 'Changes the wrong digit when adding or taking away 10 or 100 (237 + 10 → 238)', foundational: true, warmup: 'pvp-digit' },
      'nine-stuck': { label: 'Gets stuck when the tens digit is 9 or 0 (395 + 10 → 305, 402 − 10 → 492)', foundational: true, warmup: 'pvp-nine' },
      'more-less': { label: 'Adds when the question says less (or takes away for more)' },
      'count-error': { label: 'Counting errors, no clear pattern yet' }
    },
    probes: {
      'wrong-digit': { confirm: [1, 2],
        screen: { kind: 'choose', say: Q('Quick question. ~ When you add 10, ~ which digit changes?'), choices: ['The tens', 'The ones', 'The hundreds'], ans: 0 } },
      'nine-stuck': { confirm: [1, 2],
        screen: { kind: 'choose', say: Q('Quick question. ~ What do 10 tens make?'), choices: ['1 hundred', '1 ten', '10 ones'], ans: 0 } },
      'more-less': { confirm: [0],
        screen: { kind: 'choose', say: Q('Quick question. ~ Is 10 less than 300 bigger or smaller than 300?'), choices: ['Bigger', 'Smaller'], ans: 1 } }
    },
    warmups: {
      'pvp-digit': { title: 'Which digit changes?', skill: 'pv-plus10',
        demo: { skin: 'blocks', h: 2, t: 3, o: 7, readout: 'live', links: ['expanded'], allow: { add: ['h', 't'], remove: ['h', 't'], pack: false, unpack: false } },
        launch: 'Write 237. Ask: "What is 10 more? 100 more?" Collect answers on the board without judging.',
        steps: ['Add one rod: 247. Circle the digit that changed.', 'Add one flat: 347. Circle again.', 'Take away a rod and a flat. Ask which digit each action changes.'],
        talk: ['Why does 10 more change the tens, not the ones?', 'What would change if we added 1? 100?'],
        listen: 'Listen for "10 is one ten, so the tens go up by one". Students who say 238 are adding to the ones.' },
      'pvp-nine': { title: 'What is 395 + 10?', skill: 'pv-plus10',
        demo: { skin: 'blocks', h: 3, t: 9, o: 5, readout: 'digits', allow: { add: ['t'], remove: ['t'], pack: ['t'], unpack: ['h'] } },
        launch: 'Write 395 + 10. Say: "Faisal wrote 3105. Reem wrote 305. What do you think?"',
        steps: ['Add a rod to 395: the tens column now has 10.', 'Trade 10 tens for a hundred: 4 hundreds, 0 tens, 5 ones = 405.', 'Go back: 405 − 10. Break a hundred into 10 tens and take one away: 395.'],
        talk: ['Why did two digits change this time?', 'What is 10 less than 402? How do you know?'],
        listen: 'Listen for "10 tens make a new hundred". Students who say 305 lose the hundred; students who say 3105 write 10 in the tens place.' }
    },
    fb: {
      right: [S('Yes! ~ That\'s it.'), S('You got it!'), S('Well done!')],
      tryAgain: S('Not quite. ~ Have another try.'),
      onePlace: S('Try one place at a time.'),
      reveal: S('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: S('Not this time. ~ Here is the answer. ~ Next, ~ let\'s try one together with more help.'),
      showMe: S('Here is one way. ~ Take a look.'),
      slip: S('That looks like a small slip. ~ Here is the answer. ~ Let\'s try another one.'),
      reversed: S('Check which digit goes in each place.'), packOnes: S('You have 10 or more ones.'), packTens: S('You have 10 or more tens. ~ Trade 10 tens for a hundred.'),
      checkH: S('Check your hundreds.'), checkT: S('Check your tens.'), checkO: S('Check your ones.'), zeroTens: S('The tens digit is zero.'), zeroOnes: S('The ones digit is zero.'),
      dialHint: S('Not quite. ~ Which digit should change?'),
      solveHint: S('Not quite. ~ A tool can help: ~ try the blocks or the number line.'),
      switchAsk: S('Yes! ~ Now show it a different way.'), switchAskTool: S('Yes! ~ Now show it with the blocks or the number line.'), switchDifferent: S('That is the same kind of way. ~ Try a different tool.'),
      switchLand: S('Use the tool to reach the answer, ~ then check.'), switchDone: S('Two different ways, ~ and both give the same answer!'),
      howAsk: S('You did it without a tool! ~ How did you work it out?'), howThanks: S('Thank you for telling me how you did it.'),
      sameWay: S('You already found that way.'), anotherWay: S('Another way! ~ Keep going.'),
      noteTry: S('Try another word.'), notesDone: S('Your notes are complete! ~ You wrote them yourself.'),
      probeThanks: S('Thank you! ~ That helps me understand your thinking.'),
      finished: S('You did it! ~ Look at everything you can do.'),
      retainIntro: S('Welcome back! ~ Let\'s see what you remember. ~ Just a few questions.'),
      timeUp: S('Time is up for today! ~ Your work is saved. ~ Look at what you showed.')
    },
    howOptions: ['I changed one digit', 'I counted on in tens', 'I pictured the blocks', 'I just knew it'],
    parts: [
      /* 1. challenge: a water-bottle shop in Riyadh */
      { key: 'challenge', screens: [
        { kind: 'choose', predict: true, fig: { html: shop([['💧', 395, 'bottles in the shop'], ['📦', '+10', 'one more pack']]) },
          say: Q('A water shop in Riyadh has 395 bottles. ~ A delivery brings one more pack of 10. ~~ How many bottles are there now?'),
          choices: [{ t: '3105', say: Q('Good thinking! ~ Let\'s count the digits.') }, { t: '405', say: Q('Great thinking! ~ Let\'s see why.') }, { t: '396', say: Q('Good thinking! ~ But a pack has 10 bottles. ~ Let\'s see.') }] },
        { kind: 'talk', fig: { bt: bt(405, { chart: true, readout: 'live' }) }, say: Q('395 and 10 more is 405. ~ The 9 tens and 1 more ten made 10 tens, ~ and 10 tens make a new hundred.') }
      ] },

      /* 2. explore: packs of 10, pallets of 100 */
      { key: 'explore', screens: [
        { kind: 'explore', bt: bt(372, { readout: 'live', links: ['expanded'], allow: { add: ['t', 'o'], remove: ['t', 'o'], pack: true, unpack: true } }),
          say: Q('Each rod is a pack of 10 bottles. ~ Each flat is a pallet of 100. ~ Here are 372 bottles. ~ Add packs of 10. ~ What happens after 9 packs?'),
          goal: function (st) { return st.h >= 4; }, goalSay: Q('10 packs of 10 make a pallet of 100! ~ The hundreds digit went up.') }
      ] },

      /* 3. predict, then see; always, sometimes or never */
      { key: 'discover', screens: [
        { kind: 'choose', predict: true, fig: { html: ask(264, 10) }, say: Q('We add 10 to 264. ~ Which digit will change?'), choices: ['The ones', 'The tens', 'The hundreds'], after: Q('Let\'s add a ten and see.') },
        { kind: 'build', bt: bt(264, { readout: 'digits', links: ['expanded'], allow: { add: ['t'], remove: false, pack: false, unpack: false } }), target: 274, say: Q('Add 10 to 264. ~ Watch the digits.'),
          done: Q('Only the tens digit changed: ~ 264, ~ 274.'), note: 'Adding 10 changes the [tens|ones|hundreds] digit.' },
        { kind: 'solve', ev: 'visual', claim: 'full', a: 395, b: 10, ans: 405, data: { a: 395, b: 10 }, tools: ['blocks', 'line'], ask: false, detect: detectPlus(395, 10),
          say: Q('Now try 395 + 10. ~ Use the blocks or the number line.'), done: Q('405! ~ The tens were full, ~ so 10 more made a new hundred.') },
        { kind: 'choose', ev: 'visual', claim: 'full', fig: { html: big('264 + 10 = 274<br>395 + 10 = 405') }, say: Q('Always, sometimes, or never? ~ Adding 10 changes only the tens digit.'),
          choices: ['Always', 'Sometimes', 'Never'], ans: 1, hint: Q('Look at 395 + 10. ~ How many digits changed?'), right: Q('Sometimes! ~ When the tens digit is 9, ~ the hundreds change too.'), note: 'Adding 10 changes only the tens digit [sometimes|always|never].' }
      ] },

      /* 4. notes */
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'talk', ev: null, fig: { html: around(345, true) }, say: Q('Around 345: ~ 10 more is 355, ~ 10 less is 335, ~ 100 more is 445, ~ and 100 less is 245.'), note: '100 more than 345 is [445|355|346].' },
        { kind: 'choose', claim: 'full', big: true, fig: { html: ask(402, -10) }, say: Q('What is 10 less than 402?'), choices: ['392', '302', '412'], ans: 0, data: { value: 392 },
          hint: Q('There are no tens. ~ Break a hundred into 10 tens first.'), right: Q('Yes! ~ 4 hundreds became 3 hundreds and 9 tens.'), note: '10 less than 402 is [392|302|492].' },
        { kind: 'choose', claim: 'hundred', big: true, fig: { html: ask(615, -100) }, say: Q('What is 100 less than 615?'), choices: ['515', '605', '715'], ans: 0, data: { value: 515 },
          hint: Q('100 is one flat. ~ Which digit changes?'), right: Q('Yes! ~ Only the hundreds digit changed.'), note: '100 less changes the [hundreds|tens|ones] digit.' },
        { kind: 'mynotes', ev: null, say: Q('Now write your notes. ~ Tap the missing word in each one.') }
      ] },

      /* 5. guided: machines, find the mistake, full tens */
      { key: 'guided', groups: ['machine', 'mistake', 'nine'], bank: [
        guidedMachine(100, [120, 345, 508]), guidedMachine(10, [263, 481, 795]), guidedMachine(-10, [540, 316, 702]),
        guidedMistake('Ji-woo', 'Faisal', 586, 10, 587, 'digit'), guidedMistake('Noura', 'Yousef', 450, -100, 440, 'digit'), guidedMistake('Lina', 'Mateo', 497, 10, 407, 'nine'),
        guidedNine(395), guidedNine(291), guidedNine(694)
      ] },

      /* 6. on my own */
      { key: 'own', ev: 'independent', adaptive: true, groups: ['more10', 'less10', 'hundred', 'nine', 'table', 'twoways'], bank: [
        ownPlus('more10', 'ten', 237, 10), ownPlus('more10', 'ten', 652, 10), ownPlus('more10', 'ten', 418, 10), ownPlus('more10', 'ten', 341, 10, true), microTen(),
        ownPlus('less10', 'ten', 582, -10), ownPlus('less10', 'ten', 467, -10), ownPlus('less10', 'ten', 815, -10), ownPlus('less10', 'ten', 238, -10, true), microLess(),
        ownPlus('hundred', 'hundred', 615, -100), ownPlus('hundred', 'hundred', 284, 100), ownPlus('hundred', 'hundred', 409, -100), ownPlus('hundred', 'hundred', 356, 100, true), microHundred(),
        ownPlus('nine', 'full', 395, 10), ownPlus('nine', 'full', 601, -10), ownPlus('nine', 'full', 796, 10), ownPlus('nine', 'full', 293, 10, true), microNine(),
        ownTable(10, [235, 470, 592]), ownTable(100, [128, 345, 861]), ownTable(-10, [450, 307, 812]), ownTable(100, [210, 433, 675], true), microTable(),
        flexBlocks(346, 10), flexBlocks(528, -100), flexBlocks(295, 10), flexBlocks(703, -10), flexSupport(254, 100), microTwoWays()
      ] },

      /* 7. transfer: two moves in a row, and working backwards */
      { key: 'transfer', ev: 'transfer', groups: ['twostep', 'reverse'], bank: [
        transferTwo('A delivery truck in Jeddah has 560 bottles of water. ~ It drops off 100 at a school, ~ then picks up 10 more. ~~ How many bottles are on the truck now?', [560, '-', 100, '+', 10], shop([['🚚', 560, 'bottles'], ['➖', 100, 'dropped off'], ['➕', 10, 'picked up']])),
        transferTwo('A train in Tokyo has 385 people on it. ~ At one station, 100 get off, ~ then 10 get on. ~~ How many people are on the train now?', [385, '-', 100, '+', 10], shop([['🚆', 385, 'people'], ['➖', 100, 'get off'], ['➕', 10, 'get on']])),
        transferBack('Our school library in Riyadh got 10 new picture books. ~ Now it has 600 picture books. ~~ How many did it have before?', 600, 10, shop([['📚', '?', 'before'], ['➕', 10, 'new books'], ['🟰', 600, 'now']])),
        transferBack('A farm in Kenya planted 100 more trees. ~ Now it has 345 trees. ~~ How many trees did it have before?', 345, 100, shop([['🌳', '?', 'before'], ['➕', 100, 'planted'], ['🟰', 345, 'now']]))
      ] }
    ]
  });
})();
