/* Module: Make ten, doubles and fact partners (as-facts20, Grade 2, 2.OA.2).
   Facts within 20 by strategy, not by counting one at a time: make a ten (8 + 5 = 10 + 3), doubles and near doubles,
   think-addition for subtraction, adding three numbers, and fact families with missing addends.
   Tools: base-ten blocks in the dates skin (pack 10 dates into a box is "make a ten"), blocks for solve tasks, an open
   number line to 20, and still ten-frame and dot-row pictures. The detective separates: counting on from the first
   number including it (8 + 5 → 12), counting one by one and losing count (no make-ten or doubles), using a double
   without adjusting, turning a subtraction round (14 − 6 → 6 − 4 in the ones = 12), losing one of three numbers, and
   not seeing that 7 + 6 = 13 and 13 − 6 = 7 are the same fact.
   Contexts: dates on two plates, children on the school bus at two stops (Riyadh); a tram in Melbourne and a market in
   Nairobi for transfer. Every answer is computed from the problem's own numbers and re-derived by g23/tools/validate.js. */
(function () {
  var S = G23.S;
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function words(n) { var h = Math.floor(n / 100), r = n % 100, out = []; if (h) out.push(NUM[h] + ' hundred'); if (r) out.push(r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : '')); return out.join(' ') || 'zero'; }
  // the spoken form of a caption: numbers in words, signs read aloud, a lone ? read as "what number"
  function spoken(cap) {
    return cap.replace(/(^|\s)\?(?=\s*$)/, '$1what number?').replace(/(^|\s)\?(?=[\s.,]|$)/g, '$1what number')
      .replace(/→/g, ', ').replace(/=/g, ' equals ').replace(/\+/g, ' plus ').replace(/−/g, ' minus ')
      .replace(/\d+/g, function (n) { return words(+n); }).replace(/ {2,}/g, ' ').replace(/ ([.,?!])/g, '$1').trim();
  }
  function T(cap, sp) { var s = sp || spoken(cap); return s === cap ? S(cap) : S(cap, s); }
  var DIAL = { places: ['t', 'o'] };

  /* ---------- still pictures (no answers printed) ---------- */
  function dot(c) { return '<span style="width:34px;height:34px;border:1px solid var(--line);border-radius:7px;display:grid;place-items:center;background:#fff"><span style="width:24px;height:24px;border-radius:50%;background:' + c + '"></span></span>'; }
  var A = '#8A5A10', B = '#6C9BC6', NONE = 'transparent';
  // two ten-frames: a brown counters fill the first frame, then b blue ones (the make-ten picture)
  function frames(a, b) {
    function frame(start) { var s = '<div style="display:grid;grid-template-columns:repeat(5,34px);gap:4px;padding:6px;border:3px solid var(--nav);border-radius:12px;background:var(--paper)">'; for (var k = 0; k < 10; k++) { var n = start + k; s += dot(n < a ? A : n < a + b ? B : NONE); } return s + '</div>'; }
    return '<div role="img" aria-label="Two ten-frames with brown and blue counters" style="display:flex;gap:14px;justify-content:center;flex-wrap:wrap">' + frame(0) + frame(10) + '</div>';
  }
  // two rows of dots, lined up on the left, so a double and the extra one are easy to see
  function rows(a, b) {
    function row(n, c) { var s = '<div style="display:flex;gap:4px">'; for (var k = 0; k < n; k++) s += dot(c); return s + '</div>'; }
    return '<div role="img" aria-label="Two rows of counters" style="display:grid;gap:6px;justify-content:center;background:var(--paper);border:2px solid var(--line);border-radius:16px;padding:12px">' + row(a, A) + row(b, B) + '</div>';
  }
  function plates(a, b) {
    function plate(n) { var s = '<div style="width:170px;height:170px;border-radius:50%;background:#fff;border:6px solid var(--line);display:flex;flex-wrap:wrap;align-content:center;justify-content:center;gap:6px;padding:26px">'; for (var k = 0; k < n; k++) s += '<span style="width:20px;height:30px;border-radius:50%;background:' + A + '"></span>'; return s + '</div>'; }
    return '<div role="img" aria-label="Dates on two plates" style="display:flex;gap:22px;justify-content:center;flex-wrap:wrap">' + plate(a) + plate(b) + '</div>';
  }
  function words2(t) { return '<p class="pv-words">' + t + '</p>'; }
  function shop(list) { return '<div class="pv-shop">' + list.map(function (x) { return '<div><span class="pv-ico">' + x[0] + '</span><b>' + x[1] + '</b>' + (x[2] ? '<small>' + x[2] + '</small>' : '') + '</div>'; }).join('') + '</div>'; }
  function table(ins, outs) { return '<table role="img" aria-label="An in and out table" style="margin:0 auto;border-collapse:collapse;font-size:28px;font-weight:900;background:var(--paper)">' + [['In'].concat(ins), ['Out'].concat(outs)].map(function (r) { return '<tr>' + r.map(function (c, i) { return '<td style="border:2px solid var(--line);padding:8px 18px;text-align:center;' + (i === 0 ? 'color:var(--nav);font-size:20px' : '') + '">' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>'; }
  function family(a, b) { var s = a + b; return '<div role="img" aria-label="A fact family" style="display:grid;grid-template-columns:repeat(2,auto);gap:8px 26px;justify-content:center;font-size:26px;font-weight:900;background:var(--paper);border:2px solid var(--line);border-radius:16px;padding:14px 22px"><span>' + a + ' + ' + b + ' = ' + s + '</span><span>' + s + ' − ' + b + ' = ' + a + '</span><span>' + b + ' + ' + a + ' = ' + s + '</span><span>' + s + ' − ' + a + ' = ' + b + '</span></div>'; }
  function hops(from, n) { var s = '<div role="img" aria-label="Counting on, one jump at a time" style="display:flex;gap:6px;justify-content:center;align-items:flex-end;font-size:24px;font-weight:900">'; s += '<span style="padding:8px 12px;border:3px solid var(--nav);border-radius:10px;background:var(--paper)">' + from + '</span>'; for (var k = 1; k <= n; k++) s += '<span style="display:grid;text-align:center"><small style="color:var(--accent-d);font-size:15px">jump ' + k + '</small><span style="padding:8px 10px;border:2px solid var(--line);border-radius:10px;background:#fff">' + (from + k) + '</span></span>'; return s + '</div>'; }

  /* ---------- the misconception detective ---------- */
  function sumOfTwo(list, v) { for (var i = 0; i < list.length; i++) for (var j = i + 1; j < list.length; j++) if (list[i] + list[j] === v) return true; return false; }
  function detectAdd(a, b, nearDouble) {
    var s = a + b;
    return function (v) {
      if (nearDouble && (v === 2 * Math.min(a, b) || v === 2 * Math.max(a, b))) return ['near-double'];
      if (v === s - 1) return ['count-start'];           // said the first number as the first jump
      if (v === s + 1) return ['slip'];
      if (Math.abs(v - s) <= 3) return ['no-strategy'];  // counting one by one and losing count
      return ['count-error'];
    };
  }
  function detectSub(a, b) {
    var d = a - b;
    return function (v) {
      if (a % 10 < b && v === 10 + (b - a % 10)) return ['sub-order']; // 14 − 6: took 4 from 6 in the ones
      if (v === d + 1) return ['count-start'];                         // counted back from the start number itself
      if (v === a + b) return ['fact-family'];
      if (v === d - 1) return ['slip'];
      if (Math.abs(v - d) <= 3) return ['no-strategy'];
      return ['count-error'];
    };
  }
  function detectThree(list) {
    var s = list.reduce(function (x, y) { return x + y; }, 0);
    return function (v) {
      if (sumOfTwo(list, v)) return ['lose-addend'];
      if (v === s - 1) return ['count-start'];
      if (v === s + 1) return ['slip'];
      return ['count-error'];
    };
  }
  function detectMissing(known, total) {
    var ans = total - known;
    return function (v) { if (v === total + known) return ['fact-family']; if (v === ans + 1) return ['count-start']; if (v === ans - 1) return ['slip']; return ['count-error']; };
  }

  /* ---------- independent items ---------- */
  var CLAIM = { maketen: 'maketen', doubles: 'doubles', subtract: 'subtract' };
  function solve(a, b, group, extra) {
    var it = { group: group, dim: 'procedure', claim: CLAIM[group], kind: 'solve', a: a, b: b, ans: a + b, data: { a: a, b: b }, max: 20,
      say: T('What is ' + a + ' + ' + b + '?'), detect: detectAdd(a, b, group === 'doubles') };
    for (var k in extra || {}) it[k] = extra[k];
    return it;
  }
  function solveSub(a, b, extra) {
    var it = { group: 'subtract', dim: 'procedure', claim: 'subtract', kind: 'solve', op: '-', a: a, b: b, ans: a - b, data: { a: a, b: b }, max: 20,
      say: T('What is ' + a + ' − ' + b + '?'), detect: detectSub(a, b) };
    for (var k in extra || {}) it[k] = extra[k];
    return it;
  }
  function calcOf(list) { var c = [list[0]]; for (var i = 1; i < list.length; i++) c.push('+', list[i]); return c; }
  function three(list, extra) {
    var s = list.reduce(function (x, y) { return x + y; }, 0);
    return Object.assign({ group: 'three', dim: 'flexible', claim: 'three', kind: 'dial', ans: s, data: { calc: calcOf(list) }, dial: DIAL, say: T('What is ' + list.join(' + ') + '?'), detect: detectThree(list) }, extra || {});
  }
  function missing(known, total, extra) {
    return Object.assign({ group: 'family', dim: 'procedure', claim: 'family', kind: 'dial', ans: total - known, data: { calc: [total, '-', known] }, dial: DIAL, fig: { html: words2(known + ' + ? = ' + total) }, say: T(known + ' + ? = ' + total + '. ~ What is the missing number?'), detect: detectMissing(known, total) }, extra || {});
  }
  function famChoose(a, b, k, extra) { // which fact is in the same family? three choices in a fixed cycle
    var s = a + b, opts = [s + ' − ' + b + ' = ' + a, s + ' + ' + b + ' = ' + (s + b), b + ' − ' + a + ' = ' + Math.abs(b - a)], ch = [], i;
    for (i = 0; i < 3; i++) ch.push(opts[(i - k + 3) % 3]);
    return Object.assign({ group: 'family', dim: 'concept', claim: 'family', kind: 'choose', fig: { html: words2(a + ' + ' + b + ' = ' + s) }, say: T('Which fact is in the same family as ' + a + ' + ' + b + ' = ' + s + '?'), choices: ch, ans: k % 3, detect: function () { return ['fact-family']; } }, extra || {});
  }
  function support(it, fig, say) { it.support = true; if (fig) it.fig = { html: fig }; it.say = T(say); return it; }

  /* ---------- more than one way (the Flexible dimension): make a ten and doubles give the same fact ---------- */
  // two screens, both scored: find the sum one way, then recognise a second strategy for the same fact
  function rot3(l, k) { k = k % 3; return l.slice(k).concat(l.slice(0, k)); }
  function flexTen(a, b, k) { // make a ten, then check with a near double
    var s = a + b, m = Math.min(a, b), right = m + ' + ' + m + ' + 1', ch = rot3([right, (m + 1) + ' + ' + (m + 1) + ' + 1', m + ' + ' + m], k);
    return { group: 'twoways', dim: 'flexible', claim: 'twoways', screens: [
      { kind: 'dial', fig: { html: frames(a, b) }, ans: s, data: { calc: [a, '+', b] }, dial: DIAL, detect: detectAdd(a, b), say: T('Make a ten. ~ What is ' + a + ' + ' + b + '?') },
      { kind: 'choose', fig: { html: rows(m, m + 1) }, choices: ch, ans: ch.indexOf(right), detect: function (i) { return ch[i] === right ? [] : ['near-double']; },
        say: T('Check it a second way, ~ with a double. ~ Which is the same as ' + a + ' + ' + b + '?'), right: T('Yes! ~ ' + m + ' + ' + m + ' = ' + 2 * m + ', ~ and 1 more is ' + s + '.') }
    ] };
  }
  function flexDouble(a, b, k) { // a near double, then check by making a ten
    var s = a + b, big = Math.max(a, b), small = Math.min(a, b), right = '10 + ' + (s - 10), ch = rot3([right, '10 + ' + small, '10 + ' + big], k);
    return { group: 'twoways', dim: 'flexible', claim: 'twoways', screens: [
      { kind: 'dial', fig: { html: rows(small, big) }, ans: s, data: { calc: [a, '+', b] }, dial: DIAL, detect: detectAdd(a, b, true), say: T('Use a double. ~ What is ' + a + ' + ' + b + '?') },
      { kind: 'choose', fig: { html: frames(big, small) }, choices: ch, ans: ch.indexOf(right), detect: function (i) { return ch[i] === right ? [] : ['no-strategy']; },
        say: T('Check it a second way, ~ by making a ten. ~ Which is the same as ' + a + ' + ' + b + '?'), right: T('Yes! ~ ' + big + ' + ' + (10 - big) + ' makes 10, ~ and ' + (s - 10) + ' more is ' + s + '.') }
    ] };
  }
  function flexFamily(t, b, k) { // subtract, then show it a second way with the addition fact
    var d = t - b, right = b + ' + ' + d + ' = ' + t, ch = rot3([right, t + ' + ' + b + ' = ' + (t + b), d + ' − ' + b + ' = ' + Math.abs(d - b)], k);
    return { group: 'twoways', dim: 'flexible', claim: 'twoways', screens: [
      { kind: 'dial', fig: { html: words2(t + ' − ' + b) }, ans: d, data: { calc: [t, '-', b] }, dial: DIAL, detect: detectSub(t, b), say: T('What is ' + t + ' − ' + b + '?') },
      { kind: 'choose', fig: { html: words2(t + ' − ' + b + ' = ' + d) }, choices: ch, ans: ch.indexOf(right), detect: function (i) { return ch[i] === right ? [] : ['fact-family']; },
        say: T('Show it a second way. ~ Which addition fact proves it?'), right: T('Yes! ~ ' + right + '. ~ Think addition to subtract.') }
    ] };
  }
  function flexSupport(a, b) {
    return { group: 'twoways', dim: 'flexible', claim: 'twoways', support: true, kind: 'dial', fig: { html: frames(a, b) }, ans: a + b, data: { calc: [a, '+', b] }, dial: DIAL, detect: detectAdd(a, b),
      say: T('The first frame is full: ~ that is 10. ~ Count the rest. ~ What is ' + a + ' + ' + b + '?') };
  }
  function microTwoWays() {
    return { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: { html: frames(7, 8) }, say: T('Two ways to find 7 + 8. ~ Make a ten: ~ 7 + 3 = 10, ~ and 5 more is 15. ~ A double: ~ 7 + 7 = 14, ~ and 1 more is 15. ~ The same answer!') },
      { kind: 'choose', fig: { html: rows(6, 7) }, say: T('Which is the same as 6 + 7?'), choices: ['6 + 6 + 1', '7 + 7 + 1', '6 + 6'], ans: 0,
        detect: function (i) { return i === 0 ? [] : ['near-double']; }, hint: T('Find the double in the dots.'), right: T('Yes! ~ 6 + 6 = 12, ~ and 1 more is 13.') }
    ] };
  }

  /* ---------- micro-lessons, one for each thing the detective can find ---------- */
  function microTen() {
    return { group: 'maketen', dim: 'concept', support: true, micro: true, microFor: ['no-strategy', 'count-error'], screens: [
      { kind: 'talk', fig: { html: frames(8, 5) }, say: T('8 + 5. ~ 8 needs 2 more to make 10. ~ Take 2 from the 5. ~ Now it is 10 and 3 more.') },
      { kind: 'build', bt: { skin: 'dates', o: 13, readout: 'digits', allow: { add: false, remove: false, pack: ['o'], unpack: false } }, target: 13, say: T('Here are the 13 dates. ~ Pack 10 into a box.'), done: T('1 box of 10 and 3 more. ~ No counting one by one!') },
      { kind: 'dial', fig: { html: frames(8, 5) }, ans: 13, data: { calc: [8, '+', 5] }, dial: DIAL, say: T('So what is 8 + 5?'), done: T('13! ~ 8 + 2 is 10, ~ and 3 more is 13.') }
    ] };
  }
  function microStart() {
    return { group: 'maketen', dim: 'concept', support: true, micro: true, microFor: ['count-start'], screens: [
      { kind: 'talk', fig: { html: hops(8, 5) }, say: T('To count on from 8, ~ do not say 8 again. ~ Say 9 first. ~ 9, 10, 11, 12, 13. ~ That is 5 jumps.') },
      { kind: 'choose', fig: { html: words2('7 + 4') }, say: T('Count on to find 7 + 4. ~ Which number do you say first?'), choices: ['8', '7', '4'], ans: 0, hint: T('The 7 is where we start. ~ The first jump lands on the next number.'), right: T('Yes! ~ 8, 9, 10, 11. ~ 4 jumps.') },
      { kind: 'dial', fig: { html: hops(7, 4) }, ans: 11, data: { calc: [7, '+', 4] }, dial: DIAL, say: T('So what is 7 + 4?') }
    ] };
  }
  function microDouble() {
    return { group: 'doubles', dim: 'concept', support: true, micro: true, microFor: ['near-double'], screens: [
      { kind: 'talk', fig: { html: rows(6, 7) }, say: T('6 + 7 is a double and 1 more. ~ 6 + 6 = 12. ~ The 7 has 1 extra, ~ so 6 + 7 = 13.') },
      { kind: 'dial', fig: { html: rows(7, 8) }, ans: 15, data: { calc: [7, '+', 8] }, dial: DIAL, say: T('Now 7 + 8. ~ Think: 7 + 7 = 14. ~ What is 7 + 8?'), done: T('15! ~ The double, and 1 more.') }
    ] };
  }
  function microSubOrder() {
    return { group: 'subtract', dim: 'concept', support: true, micro: true, microFor: ['sub-order'], screens: [
      { kind: 'talk', fig: { bt: { skin: 'blocks', t: 1, o: 4, chart: true, readout: 'live' } }, say: T('14 − 6. ~ There are only 4 ones. ~ 6 − 4 is a different question! ~ We need the ten.') },
      { kind: 'build', bt: { skin: 'blocks', t: 1, o: 4, readout: 'live', allow: { add: false, remove: false, pack: false, unpack: ['t'] } }, check: function (st) { return st.t === 0 && st.o === 14; }, example: { h: 0, t: 0, o: 14 }, data: { n: 14 },
        say: T('Break the ten into 10 ones.'), diag: function () { return BREAK_TEN; }, done: T('Now there are 14 ones. ~ Still 14.') },
      { kind: 'dial', fig: { bt: { skin: 'blocks', o: 14 } }, ans: 8, data: { calc: [14, '-', 6] }, dial: DIAL, say: T('Now take away 6. ~ What is 14 − 6?'), done: T('8! ~ Not 12. ~ We took 6 away from 14.') }
    ] };
  }
  var BREAK_TEN = S('Tap break a ten.');
  function microAddend() {
    return { group: 'three', dim: 'concept', support: true, micro: true, microFor: ['lose-addend'], screens: [
      { kind: 'talk', fig: { html: words2('4 + 7 + 6 → (4 + 6) + 7') }, say: T('4 + 7 + 6. ~ Find a ten: ~ 4 + 6 = 10. ~ Then add the 7: ~ 17. ~ Check you used every number.') },
      { kind: 'dial', fig: { html: words2('5 + 8 + 5') }, ans: 18, data: { calc: [5, '+', 8, '+', 5] }, dial: DIAL, say: T('Your turn. ~ Find the ten first. ~ What is 5 + 8 + 5?'), done: T('18! ~ 5 + 5 = 10, ~ and 8 more.') }
    ] };
  }
  function microFamily() {
    return { group: 'family', dim: 'concept', support: true, micro: true, microFor: ['fact-family'], screens: [
      { kind: 'talk', fig: { html: family(6, 7) }, say: T('6, 7 and 13 are a fact family. ~ 6 + 7 = 13, ~ so 13 − 7 = 6. ~ One fact gives you four.') },
      { kind: 'dial', fig: { html: words2('9 + ? = 15') }, ans: 6, data: { calc: [15, '-', 9] }, dial: DIAL, say: T('9 + ? = 15. ~ Think: 15 − 9. ~ What is the missing number?'), done: T('6! ~ 9 + 6 = 15, ~ and 15 − 9 = 6.') }
    ] };
  }

  /* ---------- guided ---------- */
  function guidedTen(a, b) {
    var need = 10 - a, opts = [String(need), String(b), String(b - need)];
    return { group: 'maketen', dim: 'procedure', claim: 'maketen', screens: [
      { kind: 'choose', ev: 'guided', fig: { html: frames(a, 0) }, say: T(a + ' + ' + b + '. ~ How many more does ' + a + ' need to make 10?'), choices: opts, ans: 0, hint: T('Count the empty spaces in the first frame.'), right: T('Yes! ~ Take ' + need + ' from the ' + b + '.') },
      { kind: 'solve', ev: 'guided', a: a, b: b, ans: a + b, data: { a: a, b: b }, tools: ['blocks'], ask: false, detect: detectAdd(a, b), say: T('Use the blocks. ~ Trade 10 ones for a ten. ~ What is ' + a + ' + ' + b + '?') }
    ] };
  }
  function guidedThink(a, b) {
    var d = a - b;
    return { group: 'think', dim: 'procedure', claim: 'subtract', screens: [
      { kind: 'choose', ev: 'guided', fig: { html: words2(a + ' − ' + b) }, say: T('To find ' + a + ' − ' + b + ', ~ which addition can help?'), choices: [b + ' + ? = ' + a, a + ' + ' + b + ' = ?', b + ' − ' + a + ' = ?'], ans: 0, hint: T('Subtraction asks: what goes with ' + b + ' to make ' + a + '?'), right: T('Yes! ~ Think addition.') },
      { kind: 'dial', ev: 'guided', fig: { html: words2(b + ' + ? = ' + a) }, ans: d, data: { calc: [a, '-', b] }, dial: DIAL, say: T(b + ' + ? = ' + a + '. ~ So what is ' + a + ' − ' + b + '?'), done: T(b + ' + ' + d + ' = ' + a + ', ~ so ' + a + ' − ' + b + ' = ' + d + '.') }
    ] };
  }

  G23.module({
    id: 'as-facts20', title: 'Make ten, doubles and fact partners', grade: '2', strand: 'Addition and subtraction', icon: '🔟', retainGroups: ['maketen', 'subtract', 'three'],
    claims: {
      'maketen': 'Makes a ten to add (8 + 5 = 10 + 3)',
      'doubles': 'Uses doubles and near doubles (6 + 7 = 6 + 6 + 1)',
      'subtract': 'Subtracts within 20 by thinking addition or using the ten',
      'three': 'Adds three numbers, looking for a ten first',
      'family': 'Knows related facts (7 + 6 = 13, so 13 − 6 = 7) and finds missing addends',
      'apply': 'Uses facts within 20 in new situations',
      'twoways': 'Finds the same fact two ways: making a ten and using a double, subtracting and thinking addition'
    },
    misconceptions: {
      'count-start': { label: 'Counts on from the first number including it (8 + 5: "8, 9, 10, 11, 12")', foundational: true, warmup: 'f20-counton' },
      'no-strategy': { label: 'Counts one at a time and loses count; does not use make-ten or doubles', foundational: true, warmup: 'f20-maketen' },
      'near-double': { label: 'Uses a double but does not adjust (6 + 7 = 12)', warmup: 'f20-doubles' },
      'sub-order': { label: 'Thinks subtraction can be turned round (8 − 5 = 5 − 8; 14 − 6 = 12)', foundational: true, warmup: 'f20-order' },
      'fact-family': { label: 'Does not see that 7 + 6 = 13 and 13 − 6 = 7 are the same fact', warmup: 'f20-family' },
      'lose-addend': { label: 'Adds three numbers but loses one of them', warmup: 'f20-three' },
      'count-error': { label: 'Fact errors with no clear pattern yet' }
    },
    probes: {
      'count-start': { confirm: [0],
        screen: { kind: 'choose', fig: { html: words2('8 + 3') }, say: T('Quick question. ~ Count on to find 8 + 3. ~ Which number do you say first?'), choices: ['8', '9', '3'], ans: 1 } },
      // not knowing 8's partner to ten means there is no make-ten route; knowing it points to a slip instead
      'no-strategy': { confirm: [1, 2],
        screen: { kind: 'choose', fig: { html: frames(8, 0) }, say: T('Quick question. ~ How many more does 8 need to make 10?'), choices: ['2', '5', '3'], ans: 0 } },
      'near-double': { confirm: [0, 2],
        screen: { kind: 'choose', say: T('Quick question. ~ 6 + 6 = 12. ~ So what is 6 + 7?'), choices: ['12', '13', '14'], ans: 1 } },
      'sub-order': { confirm: [0],
        screen: { kind: 'choose', fig: { bt: { skin: 'blocks', t: 1, o: 4 } }, say: T('Quick question. ~ 14 − 6. ~ Can we take 6 ones from these 4 ones?'), choices: ['Yes: 6 take away 4 is 2', 'No: use the ten'], ans: 1 } },
      'fact-family': { confirm: [1, 2],
        screen: { kind: 'choose', say: T('Quick question. ~ 7 + 6 = 13. ~ What is 13 − 6?'), choices: ['7', '19', '6'], ans: 0 } },
      // no clear pattern yet: is make-ten there to recover a fact? A wrong pick here points to facts not yet secure
      'count-error': { confirm: [1, 2],
        screen: { kind: 'choose', fig: { html: frames(8, 5) }, say: T('Quick question. ~ Which is the same as 8 + 5?'), choices: ['10 + 3', '10 + 5', '8 + 8'], ans: 0 } },
      'lose-addend': { confirm: [1, 2],
        screen: { kind: 'choose', fig: { html: words2('4 + 6 + 5') }, say: T('Quick question. ~ Omar did 4 + 6 = 10. ~ What is left to add?'), choices: ['5', 'Nothing', '6'], ans: 0 } }
    },
    howOptions: ['I made a ten', 'I used a double', 'I thought of an addition fact', 'I counted on', 'I just knew it'],
    warmups: {
      'f20-counton': { title: 'Counting on: where is the first jump?', skill: 'as-facts20',
        demo: { skin: 'dates', o: 8, readout: 'live', allow: { add: ['o'], remove: ['o'], pack: ['o'], unpack: false } },
        launch: 'Write 8 + 5. Say: "Faisal counted 8, 9, 10, 11, 12 and got 12. What do you think?"',
        steps: ['Put 8 dates on the board. Add one at a time, and count only the new ones aloud: 9 (one), 10 (two) … 13 (five).', 'Draw the jumps on a number line from 8: the first jump lands on 9.', 'Compare: Faisal said 8 as a jump, so he made only 4 jumps.'],
        talk: ['Why do we not say 8 when we count on from 8?', 'How many jumps does 8 + 5 need?'],
        listen: 'Listen for "start on 8, the first jump lands on 9". Students who answer one less are counting the start number.' },
      'f20-maketen': { title: 'Fill the ten first', skill: 'as-facts20',
        demo: { skin: 'dates', o: 13, readout: 'digits', allow: { add: false, remove: false, pack: ['o'], unpack: true } },
        launch: 'Show two ten-frames: 9 counters and 6 counters. Ask: "How can we find the total without counting every one?"',
        steps: ['Move 1 counter to fill the first frame: 10 and 5.', 'Pack 10 dates into a box on the board: 1 box and 5 dates, 15.', 'Try 8 + 7 together: 8 needs 2, so 10 and 5.'],
        talk: ['Which number is easier to add to: 9 or 10? Why?', 'What does 7 need to make 10?'],
        listen: 'Listen for partners of ten (8 and 2, 7 and 3). Students who count every counter need ten-partner practice.' },
      'f20-doubles': { title: 'Doubles and one more', skill: 'as-facts20',
        demo: { skin: 'blocks', t: 1, o: 3, readout: 'live' },
        launch: 'Show two rows of dots: 6 and 7. Ask: "Which double can help?"',
        steps: ['Cover the extra dot: 6 + 6 = 12.', 'Uncover it: one more, 13.', 'Ask Yousef\'s question: "Is 7 + 8 the same as 7 + 7 and 1 more, or 8 + 8 and 1 more?"'],
        talk: ['Which double helps with 8 + 9?', 'Could you use 7 + 7 or 6 + 6 for 6 + 7?'],
        listen: 'Listen for "the double, then one more". Students who answer 12 for 6 + 7 used the double and stopped.' },
      'f20-order': { title: 'Can we turn subtraction round?', skill: 'as-facts20',
        demo: { skin: 'blocks', t: 1, o: 4, readout: 'live', allow: { add: false, remove: true, pack: false, unpack: true } },
        launch: 'Write 14 − 6 = 12. Say: "Arjun took 4 from 6 in the ones. Is that right?"',
        steps: ['Show 1 ten and 4 ones. Ask: can we take 6 ones from 4 ones?', 'Break the ten: 14 ones. Take away 6: 8.', 'Write 8 − 5 and 5 − 8. Act out: 8 dates, give away 5. Then 5 dates, give away 8?'],
        talk: ['Why is 6 − 4 a different question from 4 − 6?', 'Does 5 + 8 equal 8 + 5? Does 8 − 5 equal 5 − 8?'],
        listen: 'Listen for "in subtraction, the order matters". Students who say 12 are taking the smaller digit from the larger.' },
      'f20-family': { title: 'One fact, four facts', skill: 'as-facts20',
        demo: { skin: 'blocks', t: 1, o: 3, readout: 'live' },
        launch: 'Write 7, 6 and 13 in a triangle. Ask: "How many facts can you write with these three numbers?"',
        steps: ['Collect the two additions and the two subtractions.', 'Cover 13 − 6 and ask: which addition tells us the answer?', 'Try 9 + ? = 15: think 15 − 9.'],
        talk: ['If you know 8 + 5 = 13, what else do you know?', 'Why does 13 − 6 = 7 when 7 + 6 = 13?'],
        listen: 'Listen for students using the addition fact to answer the subtraction.' },
      'f20-three': { title: 'Three numbers: find the ten', skill: 'as-facts20',
        demo: { skin: 'dates', o: 17, readout: 'digits', allow: { add: false, remove: false, pack: ['o'], unpack: true } },
        launch: 'Write 4 + 7 + 6. Ask: "Which two numbers make a ten?"',
        steps: ['Circle 4 and 6: 10. Add the 7: 17.', 'Tick each number as it is used.', 'Show Omar\'s answer, 10, and ask what he forgot.'],
        talk: ['Does it matter which two numbers you add first?', 'How can ticking help you not lose a number?'],
        listen: 'Listen for students looking for a ten and checking every number is used.' }
    },
    fb: {
      right: [S('Yes! ~ That\'s it.'), S('You got it!'), S('Well done!')],
      tryAgain: S('Not quite. ~ Have another try.'),
      onePlace: S('Try one place at a time.'),
      reveal: S('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: S('Not this time. ~ Here is the answer. ~ Next, ~ let\'s look at it together.'),
      showMe: S('Here is one way. ~ Take a look.'),
      slip: S('That looks like a small slip. ~ Here is the answer. ~ Let\'s try another one.'),
      reversed: S('Check which digit is tens and which is ones.'), packOnes: S('You have 10 or more ones. ~ Pack 10 into a ten.'), packTens: S('You have 10 or more tens.'),
      checkH: S('Check the hundreds.'), checkT: S('Check your tens.'), checkO: S('Check your ones.'), zeroTens: S('The tens digit is zero.'), zeroOnes: S('The ones digit is zero.'),
      dialHint: S('Not quite. ~ Can you make a ten, ~ or use a double?'),
      solveHint: S('Not quite. ~ Try making a ten. ~ The blocks can help.'),
      'hint_count-start': S('When you count on, ~ the first jump lands on the next number.'),
      'hint_no-strategy': S('Can you make a ten first?'),
      'hint_near-double': S('Which double is close? ~ Then add or take one.'),
      'hint_sub-order': S('There are not enough ones. ~ Use the ten.'),
      'hint_fact-family': S('Think of the addition fact that goes with it.'),
      'hint_lose-addend': S('Check that you used every number.'),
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
        { kind: 'choose', predict: true, fig: { html: plates(8, 5) },
          say: T('Noura has 8 dates on one plate ~ and 5 dates on another. ~~ What is the quickest way to find how many?'),
          choices: ['Count every date', 'Make a ten first', 'Guess'], after: T('Let\'s find a quick way.') }
      ] },
      { key: 'explore', screens: [
        { kind: 'explore', bt: { skin: 'dates', o: 8, readout: 'digits', allow: { add: ['o'], remove: ['o'], pack: ['o'], unpack: false } },
          say: T('Here are Noura\'s 8 dates. ~ Add the other 5. ~ Can you pack a box of 10?'),
          goal: function (st) { return st.t === 1 && st.total === 13; }, goalSay: T('1 box of 10 ~ and 3 more dates. ~ 8 + 5 = 13.') }
      ] },
      { key: 'discover', screens: [
        { kind: 'choose', ev: 'visual', claim: 'maketen', fig: { html: frames(9, 6) }, say: T('9 + 6. ~ Fill the first ten-frame. ~ Which is the same as 9 + 6?'),
          choices: ['10 + 5', '10 + 6', '9 + 9'], ans: 0, hint: T('Move 1 blue counter to fill the ten. ~ How many are left?'), right: T('Yes! ~ 9 + 6 is the same as 10 + 5. ~ That is 15.'), note: 'Make a ten: 9 + 6 is the same as [10 + 5|10 + 6|9 + 9].' },
        { kind: 'choose', ev: 'visual', claim: 'doubles', fig: { html: rows(7, 8) }, say: T('7 + 7 = 14. ~ What is 7 + 8?'),
          choices: ['15', '14', '16'], ans: 0, hint: T('The bottom row has 1 more than the top row.'), right: T('Yes! ~ A double ~ and 1 more.'), note: '7 + 8 is a near double: [7 + 7 + 1|7 + 7 − 1|8 + 8 + 1].' },
        { kind: 'choose', ev: 'visual', claim: 'subtract', fig: { html: plates(8, 0) }, say: T('Always, sometimes, or never? ~ 8 − 5 and 5 − 8 are the same.'),
          choices: ['Always', 'Sometimes', 'Never'], ans: 2, hint: T('Start with 8 dates and give 5 away. ~ Now start with 5. ~ Can you give 8 away?'), right: T('Never! ~ In subtraction, ~ the order matters.'), note: 'In subtraction, the order [matters|does not matter].' }
      ] },
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'build', claim: 'maketen', bt: { skin: 'dates', o: 15, readout: 'digits', allow: { add: false, remove: false, pack: ['o'], unpack: false } }, target: 15,
          say: T('Here are 9 + 6 dates. ~ Pack 10 of them into a box.'), done: T('1 box and 5 dates. ~ 15.'), note: 'A box of 10 and 5 more is [15|105|10].' },
        { kind: 'choose', claim: 'family', fig: { html: words2('7 + 6 = 13') }, say: T('7 + 6 = 13. ~ Which fact is in the same family?'),
          choices: ['13 − 6 = 7', '13 + 6 = 19', '6 − 1 = 5'], ans: 0, hint: T('A fact family uses the same three numbers.'), right: T('Yes! ~ 7, 6 and 13. ~ One fact helps with the other.'), note: 'If 7 + 6 = 13, then 13 − 6 = [7|19|13].' },
        { kind: 'choose', claim: 'doubles', fig: { html: rows(6, 9) }, say: T('Is 6 + 9 the same as 9 + 6?'),
          choices: ['Yes, the same', 'No, 6 + 9 is more', 'No, 9 + 6 is more'], ans: 0, hint: T('Turn the picture round. ~ Are there more dots?'), right: T('Yes! ~ In addition, ~ the order does not change the total.'), note: 'In addition, the order [does not change|changes] the total.' },
        { kind: 'mynotes', ev: null, say: T('Now write your notes. ~ Tap the missing word in each one.') }
      ] },
      { key: 'guided', groups: ['maketen', 'think', 'mistake'], bank: [
        guidedTen(8, 6), guidedTen(9, 5),
        guidedThink(15, 8), guidedThink(13, 7),
        { group: 'mistake', dim: 'concept', claim: 'maketen', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: hops(8, 5) }, say: T('Faisal counted on for 8 + 5: ~ 8, 9, 10, 11, 12. ~ He says 12. ~ Lina says 13. ~~ Who is right?'), choices: ['Faisal', 'Lina', 'Neither'], ans: 1, data: { n: 13, wrongN: 12 }, hint: T('Count the jumps. ~ 8 + 5 needs 5 jumps.'), right: T('Lina is right. ~ Faisal said 8 as a jump, ~ so he made only 4 jumps.') },
          { kind: 'choose', ev: 'guided', say: T('What should Faisal say first?'), choices: ['9', '8', '5'], ans: 0, hint: T('He starts on 8. ~ Where does the first jump land?'), right: T('Yes! ~ 9, 10, 11, 12, 13.') }
        ] },
        { group: 'mistake', dim: 'concept', claim: 'subtract', screens: [
          { kind: 'choose', ev: 'guided', fig: { bt: { skin: 'blocks', t: 1, o: 4 } }, say: T('Arjun says 14 − 6 = 12. ~ Reem says 14 − 6 = 8. ~~ Who is right?'), choices: ['Arjun', 'Reem', 'Neither'], ans: 1, data: { n: 8, wrongN: 12 }, hint: T('Check: ~ does the answer + 6 make 14?'), right: T('Reem is right. ~ 8 + 6 = 14.') },
          { kind: 'choose', ev: 'guided', say: T('What did Arjun do wrong?'), choices: ['He took 4 from 6 in the ones', 'He added', 'Nothing'], ans: 0, hint: T('Look at the ones: 4 and 6.'), right: T('Yes! ~ He turned it round. ~ He should break the ten.') }
        ] }
      ] },
      { key: 'own', ev: 'independent', adaptive: true, groups: ['maketen', 'doubles', 'subtract', 'three', 'family', 'twoways'], bank: [
        solve(8, 5, 'maketen'), solve(9, 6, 'maketen'), solve(7, 5, 'maketen'), solve(8, 6, 'maketen'),
        support(solve(9, 4, 'maketen'), frames(9, 4), 'Let\'s use the ten-frames. ~ What is 9 + 4?'), microTen(), microStart(),
        solve(6, 7, 'doubles'), solve(8, 9, 'doubles'), solve(7, 8, 'doubles'),
        support(solve(5, 6, 'doubles'), rows(5, 6), 'Let\'s use the dots. ~ 5 + 5 = 10. ~ What is 5 + 6?'), microDouble(),
        solveSub(13, 6), solveSub(15, 7), solveSub(14, 9), solveSub(12, 8),
        support(solveSub(12, 5), family(7, 5), 'Let\'s use the fact family. ~ What is 12 − 5?'), microSubOrder(),
        three([4, 7, 6]), three([8, 5, 2]), three([3, 9, 7]),
        support(three([6, 5, 4]), frames(6, 4), 'The 6 and the 4 fill a ten. ~ What is 6 + 5 + 4?'), microAddend(),
        missing(8, 14), missing(7, 16), famChoose(9, 4, 1), famChoose(8, 5, 2),
        support(missing(6, 13), family(6, 7), 'Let\'s use the fact family. ~ 6 + ? = 13. ~ What is the missing number?'), microFamily(),
        flexTen(8, 7, 0), flexDouble(9, 8, 1), flexTen(6, 7, 2), flexFamily(15, 8, 1), flexSupport(9, 5), microTwoWays()
      ] },
      { key: 'transfer', ev: 'transfer', groups: ['table', 'unknown'], bank: [
        { group: 'table', claim: 'apply', kind: 'dial', ans: 17, data: { calc: [8, '+', 13, '-', 4] }, dial: DIAL, fig: { html: table([4, 6, 8], [13, 15, '?']) },
          say: T('At the school fair, ~ Reem\'s number machine adds the same number every time. ~~ What comes out for 8?'), detect: function (v) { return v === 16 || v === 18 ? ['slip'] : v === 12 ? ['fact-family'] : ['count-error']; } },
        { group: 'table', claim: 'apply', kind: 'dial', ans: 6, data: { calc: [12, '-', 15, '+', 9] }, dial: DIAL, fig: { html: table([15, 13, 12], [9, 7, '?']) },
          say: T('At a market in Nairobi, ~ every price goes down by the same amount. ~~ What is the new price for 12?'), detect: function (v) { return v === 18 ? ['fact-family'] : v === 7 ? ['count-start'] : v === 5 ? ['slip'] : ['count-error']; } },
        { group: 'unknown', claim: 'apply', kind: 'dial', ans: 8, data: { calc: [15, '-', 7] }, dial: DIAL, fig: { html: shop([['🚌', '?', 'at first'], ['➕', '7', 'get on'], ['🧒', '15', 'now']]) },
          say: T('Some children were on the school bus. ~ At the next stop, 7 more got on. ~ Now there are 15. ~~ How many were on the bus at first?'), detect: function (v) { return v === 22 ? ['fact-family'] : v === 9 ? ['count-start'] : v === 7 ? ['slip'] : ['count-error']; } },
        { group: 'unknown', claim: 'apply', kind: 'dial', ans: 15, data: { calc: [9, '+', 6] }, dial: DIAL, fig: { html: shop([['🚋', '?', 'at first'], ['➖', '6', 'get off'], ['🧑', '9', 'left']]) },
          say: T('Some people were on a tram in Melbourne. ~ 6 got off. ~ Now 9 are left. ~~ How many were on the tram at first?'), detect: function (v) { return v === 3 ? ['fact-family'] : v === 14 ? ['count-start'] : v === 16 ? ['slip'] : ['count-error']; } }
      ] }
    ]
  });
})();
