/* Module: Fast and accurate: the column method (as-algorithm, Grade 3, 3.NBT.2, 3.OA.8; AISR Grade 3 Unit 2,
   "Estimating and solving using different strategies").
   The standard algorithm for adding and subtracting within 1,000, with every written step matched to a block action:
   the little 1 above the tens IS the ten traded from 10 ones, and crossing out a digit IS breaking a ten or a hundred.
   Answers are checked against an estimate (round to the nearest hundred). Extension: four-digit numbers in transfer.
   Tools: a column figure (place headings, carries, crossings, missing-digit boxes), base-ten blocks that trade and break
   for the matching step, and digit dials. The detective separates: writing the regrouped 1 but never adding it (or
   breaking a ten without taking it from the tens), writing it above the wrong place, lining up digits from the left,
   taking the smaller digit from the larger, not breaking across a zero, and accepting an answer far from the estimate.
   Contexts: Riyadh Metro passengers and a family road trip to Jeddah in kilometres; a flight in Europe and a bakery in
   Mexico City for transfer. Every answer is computed and re-derived by g23/tools/validate.js. */
(function () {
  var S = G23.S;
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function words(n) { var th = Math.floor(n / 1000), h = Math.floor(n / 100) % 10, r = n % 100, out = []; if (th) out.push(NUM[th] + ' thousand'); if (h) out.push(NUM[h] + ' hundred'); if (r) out.push(r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : '')); return out.join(' ') || 'zero'; }
  function spoken(cap) {
    return cap.replace(/(\d),(\d{3})/g, '$1$2').replace(/(^|\s)\?(?=\s*$)/, '$1what number?').replace(/(^|\s)\?(?=[\s.,]|$)/g, '$1what number')
      .replace(/(\d) km\b/g, '$1 kilometers').replace(/=/g, ' equals ').replace(/\+/g, ' plus ').replace(/−/g, ' minus ')
      .replace(/\d+/g, function (n) { return words(+n); }).replace(/ {2,}/g, ' ').replace(/ ([.,?!])/g, '$1').trim();
  }
  function T(cap, sp) { var s = sp || spoken(cap); return s === cap ? S(cap) : S(cap, s); }
  function D(n) { return [Math.floor(n / 100) % 10, Math.floor(n / 10) % 10, n % 10]; }
  function blocks(h, t, o, extra) { return Object.assign({ skin: 'blocks', h: h, t: t, o: o }, extra || {}); }
  function put(a, b) { var x = D(a), y = D(b); return blocks(x[0] + y[0], x[1] + y[1], x[2] + y[2]); }
  function canon(n) { var d = D(n); return blocks(d[0], d[1], d[2]); }
  function places(n) { return n >= 100 ? ['h', 't', 'o'] : ['t', 'o']; }
  function fmt(n) { return n >= 1000 ? String(n).replace(/(\d)(\d{3})$/, '$1,$2') : String(n); }
  var TRADES = { add: false, remove: false, pack: true, unpack: true };
  var DIAL4 = { places: ['th', 'h', 't', 'o'], labels: { th: 'Thousands' } };

  /* ---------- the column figure ----------
     o: { ans: answer digits to show (string; use '▢' for a missing digit), carry: { t: '1', h: '1' } (small marks above),
          cross: ['t'] (top digits crossed out), boxA / boxB: place shown as a box in that number, hi: place to highlight,
          left: true (the bottom number written from the left: the lining-up mistake), small: true (for answer choices) } */
  function col(a, b, op, o) {
    o = o || {};
    var n = Math.max(String(a).length, String(b).length, o.ans ? String(o.ans).length : 0), P = ['th', 'h', 't', 'o'].slice(4 - n), cell = o.small ? 26 : 50, fs = o.small ? 22 : 40;
    function digs(x, left) { var s = String(x), out = {}; P.forEach(function (p, i) { var k = left ? i : i - (n - s.length); out[p] = k >= 0 && k < s.length ? s[k] : ''; }); return out; }
    var A = digs(a), B = digs(b, o.left), R = o.ans ? digs(o.ans) : {}, NAMES = { th: 'Th', h: 'H', t: 'T', o: 'O' };
    function c(txt, p, extra) { return '<span style="text-align:center;' + (o.hi === p ? 'background:#FCEFD3;' : '') + (extra || '') + '">' + txt + '</span>'; }
    var head = c('', null) + P.map(function (p) { return c(NAMES[p], p, 'font-size:' + Math.round(fs * 0.4) + 'px;color:var(--muted)'); }).join('');
    var carry = c('', null) + P.map(function (p) { return c((o.carry && o.carry[p]) || '&nbsp;', p, 'font-size:' + Math.round(fs * 0.55) + 'px;color:var(--red)'); }).join('');
    var top = c('', null) + P.map(function (p) { var d = A[p]; if (o.boxA === p) d = '▢'; return c(d, p, o.cross && o.cross.indexOf(p) >= 0 ? 'text-decoration:line-through;text-decoration-color:var(--red);color:var(--muted)' : ''); }).join('');
    var bot = c(op === '-' ? '−' : '+', null) + P.map(function (p) { return c(o.boxB === p ? '▢' : B[p], p); }).join('');
    var line = '<span style="grid-column:1/-1;border-top:4px solid var(--ink);height:0"></span>';
    var res = c('', null) + P.map(function (p) { return c(R[p] || '&nbsp;', p, 'color:var(--green)'); }).join('');
    return '<div role="img" aria-label="A sum written in columns" style="display:flex;justify-content:center"><div style="display:inline-grid;grid-template-columns:' + Math.round(cell * 0.7) + 'px repeat(' + n + ',' + cell + 'px);font-size:' + fs + 'px;font-weight:900;line-height:1.15;' + (o.small ? '' : 'background:var(--paper);border:2px solid var(--line);border-radius:16px;padding:8px 18px 10px') + '">' + (o.small ? '' : head) + carry + top + bot + line + res + '</div></div>';
  }
  function words2(t) { return '<p class="pv-words">' + t + '</p>'; }
  function shop(list) { return '<div class="pv-shop">' + list.map(function (x) { return '<div><span class="pv-ico">' + x[0] + '</span><b>' + x[1] + '</b>' + (x[2] ? '<small>' + x[2] + '</small>' : '') + '</div>'; }).join('') + '</div>'; }
  function round100(n) { return Math.round(n / 100) * 100; }

  /* ---------- the misconception detective ---------- */
  function addParts(a, b) { var x = D(a), y = D(b); return { H: x[0] + y[0] + Math.floor(a / 1000) * 10 + Math.floor(b / 1000) * 10, Tn: x[1] + y[1], O: x[2] + y[2] }; }
  function detectAdd(a, b) {
    var p = addParts(a, b), s = a + b, carries = p.O > 9 || p.Tn + (p.O > 9 ? 1 : 0) > 9;
    var noCarry = (p.H % 10) * 100 + (p.Tn % 10) * 10 + p.O % 10 + (s >= 1000 ? Math.floor(s / 1000) * 1000 : 0);
    var wrongPlace = p.O > 9 ? (p.H + 1 + (p.Tn > 9 ? 1 : 0)) * 100 + (p.Tn % 10) * 10 + p.O % 10 : -1;
    var short = Math.min(a, b), long = Math.max(a, b), lens = String(short).length < String(long).length;
    return function (v) {
      if (carries && v === noCarry && v !== s) return ['carry-not-added'];
      if (v === wrongPlace && v !== s) return ['carry-wrong-place'];
      if (lens && (v === long + short * 10 || v === long + short * 100)) return ['left-align'];
      if ([1, 10, 100].indexOf(Math.abs(v - s)) >= 0) return ['slip'];
      if (Math.abs(v - s) > 150) return ['no-estimate'];
      return ['count-error'];
    };
  }
  function smallerFromLarger(a, b) { var x = D(a), y = D(b); return Math.abs(x[0] - y[0]) * 100 + Math.abs(x[1] - y[1]) * 10 + Math.abs(x[2] - y[2]); }
  function detectSub(a, b) {
    var d = a - b, x = D(a), y = D(b), bo = x[2] < y[2], bt = x[1] - (bo ? 1 : 0) < y[1], zero = x[1] === 0 && bo;
    var noReduce = (bo ? 10 : 0) + (bt ? 100 : 0);
    return function (v) {
      if ((bo || bt) && v === smallerFromLarger(a, b)) return [zero ? 'across-zero' : 'smaller-from-larger'];
      if (zero) { var e = Math.abs(v - d); if (e === 90 || e === 100) return ['across-zero']; }
      if (noReduce && v === d + noReduce) return ['carry-not-added'];   // broke a ten but did not take it from the tens
      if ([1, 10, 100].indexOf(Math.abs(v - d)) >= 0) return ['slip'];
      if (Math.abs(v - d) > 150) return ['no-estimate'];
      return ['count-error'];
    };
  }

  /* ---------- independent items ---------- */
  function addQ(a, b, extra) {
    return Object.assign({ group: 'add', dim: 'procedure', claim: 'add', kind: 'dial', ans: a + b, data: { calc: [a, '+', b] }, dial: { places: places(a + b) }, fig: { html: col(a, b, '+') },
      peek: { bt: put(a, b) }, peekLabel: 'Show me with blocks', say: T('Use the column method. ~ What is ' + a + ' + ' + b + '?'), detect: detectAdd(a, b) }, extra || {});
  }
  function breaks(a, b) { // the crossing-out marks the column method makes for a − b
    var x = D(a), y = D(b), c = {}, cross = [], t = x[1], h = x[0];
    if (x[2] < y[2]) { if (t === 0) { h--; t = 9; c.h = String(h); cross.push('h'); } else t--; c.t = String(t); c.o = String(x[2] + 10); cross.push('t', 'o'); }
    if (t < y[1]) { h--; c.h = String(h); c.t = String(t + 10); if (cross.indexOf('h') < 0) cross.push('h'); if (cross.indexOf('t') < 0) cross.push('t'); }
    return { carry: c, cross: cross };
  }
  function subQ(a, b, extra) {
    return Object.assign({ group: 'sub', dim: 'procedure', claim: Math.floor(a / 10) % 10 === 0 ? 'zero' : 'sub', kind: 'dial', ans: a - b, data: { calc: [a, '-', b] }, dial: { places: places(a - b) }, fig: { html: col(a, b, '-') },
      peek: { html: col(a, b, '-', breaks(a, b)) }, peekLabel: 'Show me the breaks', say: T('Use the column method. ~ What is ' + a + ' − ' + b + '?'), detect: detectSub(a, b) }, extra || {});
  }
  function alignQ(a, b, extra) {
    return Object.assign({ group: 'align', dim: 'procedure', claim: 'align', kind: 'dial', ans: a + b, data: { calc: [a, '+', b] }, dial: { places: places(a + b) }, fig: { html: words2(a + ' + ' + b) },
      say: T('Write ' + a + ' + ' + b + ' in columns in your head. ~ What is the total?'), detect: detectAdd(a, b) }, extra || {});
  }
  function alignChoose(a, b, k) {
    var opts = [col(a, b, '+', { small: true }), col(a, b, '+', { small: true, left: true })], ch = k % 2 ? [opts[1], opts[0]] : opts;
    return { group: 'align', dim: 'concept', claim: 'align', kind: 'choose', say: T('Which one lines up ' + a + ' + ' + b + ' the right way?'), choices: ch, ans: k % 2 ? 1 : 0, detect: function () { return ['left-align']; } };
  }
  function estQ(a, op, b, given, extra) { // is a worked answer reasonable? compare with the estimate (nearest hundred)
    var est = op === '+' ? round100(a) + round100(b) : round100(a) - round100(b), ok = Math.abs(given - est) <= 100;
    return Object.assign({ group: 'estimate', dim: 'concept', claim: 'estimate', kind: 'choose', fig: { html: words2(a + ' ' + (op === '+' ? '+' : '−') + ' ' + b + ' = ' + given) },
      say: T('Daniel worked out ' + a + ' ' + (op === '+' ? '+' : '−') + ' ' + b + ' = ' + given + '. ~ Estimate. ~ Is his answer sensible?'),
      choices: ['Yes, it is close to the estimate', 'No, it is far from the estimate'], ans: ok ? 0 : 1, data: { est: est, given: given }, detect: function () { return ['no-estimate']; } }, extra || {});
  }
  function bestEst(a, op, b, k) {
    var est = op === '+' ? round100(a) + round100(b) : round100(a) - round100(b), opts = ['about ' + fmt(est), 'about ' + fmt(est + 100), 'about ' + fmt(est - 100 > 0 ? est - 100 : est + 200)], ch = [], i;
    for (i = 0; i < 3; i++) ch.push(opts[(i - k + 3) % 3]);
    return { group: 'estimate', dim: 'concept', claim: 'estimate', kind: 'choose', fig: { html: words2(a + ' ' + (op === '+' ? '+' : '−') + ' ' + b) }, say: T('Round to the nearest hundred. ~ Which is the best estimate for ' + a + ' ' + (op === '+' ? '+' : '−') + ' ' + b + '?'), choices: ch, ans: k % 3, detect: function () { return ['no-estimate']; } };
  }
  // a missing digit in a worked sum; the digit is computed from the sum with calc (e.g. (725 − 268 − 407) ÷ 10 = 5)
  function missQ(a, b, where, extra) {
    var s = a + b, d, calc, o = { ans: String(s) };
    if (where === 'aT') { d = Math.floor(a / 10) % 10; calc = [s, '-', b, '-', a - d * 10, '÷', 10]; o.boxA = 't'; }
    else if (where === 'bO') { d = b % 10; calc = [s, '-', a, '-', b - d]; o.boxB = 'o'; }
    else { d = Math.floor(s / 100) % 10; calc = [a, '+', b, '-', s - d * 100, '÷', 100]; o.ans = '▢' + String(s).slice(1); }
    return Object.assign({ group: 'missing', dim: 'concept', claim: 'missing', kind: 'dial', ans: d, data: { calc: calc }, dial: { places: ['o'], labels: { o: 'Digit' } }, fig: { html: col(a, b, '+', o) },
      say: T('One digit is missing. ~ What is the missing digit?'), detect: function (v) { return v === d + 1 || v === d - 1 ? ['carry-not-added'] : ['count-error']; } }, extra || {});
  }

  /* ---------- more than one way (the Flexible dimension): the column method, then the blocks or an estimate ---------- */
  // two screens, both scored: work it out in columns, then show or check the same answer a second way
  function bare(it) { var o = {}; for (var k in it) if (['group', 'dim', 'claim', 'support', 'peek', 'peekLabel'].indexOf(k) < 0) o[k] = it[k]; return o; }
  function flexAdd(a, b) {
    var s = a + b;
    return { group: 'twoways', dim: 'flexible', claim: 'twoways', screens: [bare(addQ(a, b)),
      { kind: 'build', bt: Object.assign(put(a, b), { readout: 'hidden', allow: TRADES }), target: s, diag: tradeDiag,
        detect: function (st) { return st && (st.o > 9 || st.t > 9) ? ['carry-not-added'] : ['count-error']; },
        say: T('Now show it a second way. ~ Here are ' + a + ' and ' + b + ' as blocks. ~ Make the trades.'), done: T('The blocks agree: ~ ' + s + '. ~ Each little 1 is a trade.') }
    ] };
  }
  function flexSub(a, b) {
    var d = a - b, y = D(b), det = detectSub(a, b);
    return { group: 'twoways', dim: 'flexible', claim: 'twoways', screens: [bare(subQ(a, b)),
      { kind: 'build', bt: Object.assign(canon(a), { readout: 'hidden', allow: { add: false, remove: true, pack: false, unpack: true } }), target: d,
        detect: function (st) { return st && st.total != null ? det(st.total) : ['count-error']; },
        say: T('Now show it a second way. ~ Here is ' + a + '. ~ Break blocks if you need to, ~ then take away ' + y[0] + ' hundreds, ' + y[1] + ' tens and ' + y[2] + ' ones.'), done: T('The blocks agree: ~ ' + d + '. ~ Each crossing out is a break.') }
    ] };
  }
  function flexEst(a, b, k) {
    var e = bare(bestEst(a, '+', b, k)); e.say = T('Now check it a second way. ~ Round to the nearest hundred. ~ Which estimate is close to your answer?');
    return { group: 'twoways', dim: 'flexible', claim: 'twoways', screens: [bare(addQ(a, b)), e] };
  }
  function flexSupport(a, b) {
    return { group: 'twoways', dim: 'flexible', claim: 'twoways', support: true, kind: 'build', bt: Object.assign(put(a, b), { readout: 'digits', allow: TRADES }), target: a + b, diag: tradeDiag,
      detect: function (st) { return st && (st.o > 9 || st.t > 9) ? ['carry-not-added'] : ['count-error']; },
      say: T('Here are ' + a + ' and ' + b + ' as blocks. ~ Trade 10 ones for a ten, ~ and 10 tens for a hundred.') };
  }
  function microTwoWays() {
    return { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: { html: col(268, 157, '+', { carry: { t: '1', h: '1' }, ans: '425' }) }, say: T('Two ways to find 268 + 157. ~ In columns, ~ each little 1 is a trade. ~ With blocks, ~ make the same trades. ~ Both give 425.') },
      { kind: 'build', bt: Object.assign(put(268, 157), { readout: 'digits', allow: TRADES }), target: 425, say: T('Make the trades with the blocks.'), diag: tradeDiag, done: T('425! ~ The same as the columns.') }
    ] };
  }

  /* ---------- micro-lessons: each written step is a block action ---------- */
  var STILL_ONES = S('There are still 10 or more ones. ~ Trade 10 ones for a ten.'), STILL_TENS = S('There are still 10 or more tens. ~ Trade 10 tens for a hundred.');
  var BREAK_T = S('Tap break a ten.'), BREAK_H = S('Break a hundred first.'), THEN_T = S('Now break a ten into ones.');
  function tradeDiag(st) { return st.o > 9 ? STILL_ONES : st.t > 9 ? STILL_TENS : null; }
  function microCarry() {
    var a = 376, b = 149, s = a + b;
    return { group: 'add', dim: 'concept', support: true, micro: true, microFor: ['carry-not-added', 'count-error'], screens: [
      { kind: 'talk', fig: { bt: Object.assign(put(a, b), { chart: true, readout: 'digits' }) }, say: T('376 + 149 makes 15 ones and 11 tens. ~ The little 1s in the column are new blocks. ~ We must add them.') },
      { kind: 'build', bt: Object.assign(put(a, b), { readout: 'digits', allow: TRADES }), target: s, say: T('Trade the ones, ~ then the tens.'), diag: tradeDiag, done: T('Each trade is a little 1 in the column.') },
      { kind: 'dial', fig: { html: col(a, b, '+', { carry: { t: '1', h: '1' } }) }, ans: s, data: { calc: [a, '+', b] }, dial: { places: ['h', 't', 'o'] }, say: T('Add the little 1s too. ~ What is 376 + 149?'), done: T('525! ~ Every little 1 was added.') }
    ] };
  }
  function microPlace() {
    var a = 245, b = 137;
    return { group: 'add', dim: 'concept', support: true, micro: true, microFor: ['carry-wrong-place'], screens: [
      { kind: 'talk', fig: { bt: Object.assign(put(a, b), { chart: true, readout: 'digits' }) }, say: T('245 + 137: ~ 12 ones. ~ 10 ones make 1 ten. ~ A ten goes with the tens, ~ so the little 1 goes above the tens.') },
      { kind: 'choose', fig: { html: col(a, b, '+', { hi: 'o', ans: '2' }) }, say: T('Where does the little 1 go?'), choices: ['Above the tens', 'Above the hundreds', 'Next to the 2'], ans: 0, hint: T('What did the 10 ones become?'), right: T('Yes! ~ It is a ten.') },
      { kind: 'dial', fig: { html: col(a, b, '+', { carry: { t: '1' }, ans: '2' }) }, ans: a + b, data: { calc: [a, '+', b] }, dial: { places: ['h', 't', 'o'] }, say: T('Finish it. ~ What is 245 + 137?') }
    ] };
  }
  function microSFL() {
    var a = 812, b = 357;
    return { group: 'sub', dim: 'concept', support: true, micro: true, microFor: ['smaller-from-larger'], screens: [
      { kind: 'talk', fig: { html: col(a, b, '-', { hi: 'o' }) }, say: T('812 − 357. ~ The ones: 2 − 7. ~ 7 − 2 is a different question! ~ We need to break a ten.') },
      { kind: 'build', bt: blocks(8, 1, 2, { readout: 'live', allow: { add: false, remove: false, pack: false, unpack: ['t'] } }), check: function (st) { return st.t === 0 && st.o === 12; }, example: { h: 8, t: 0, o: 12 }, data: { n: 812 },
        say: T('Break the ten into 10 ones.'), diag: function () { return BREAK_T; }, done: T('In the column: ~ cross out 1, write 0. ~ The 2 ones become 12.') },
      { kind: 'dial', fig: { html: col(a, b, '-', breaks(a, b)) }, ans: a - b, data: { calc: [a, '-', b] }, dial: { places: ['h', 't', 'o'] }, say: T('Now finish. ~ What is 812 − 357?'), done: T('455! ~ Not 545.') }
    ] };
  }
  function microZero() {
    var a = 506, b = 229;
    return { group: 'sub', dim: 'concept', support: true, micro: true, microFor: ['across-zero'], screens: [
      { kind: 'talk', fig: { bt: blocks(5, 0, 6, { chart: true, readout: 'live' }) }, say: T('506 − 229. ~ There are no tens to break. ~ Break a hundred into 10 tens, ~ then a ten into 10 ones.') },
      { kind: 'build', bt: blocks(5, 0, 6, { readout: 'live', allow: { add: false, remove: false, pack: false, unpack: true } }), check: function (st) { return st.h === 4 && st.t === 9 && st.o === 16; }, example: { h: 4, t: 9, o: 16 }, data: { n: 506 },
        say: T('Make 4 hundreds, 9 tens and 16 ones.'), diag: function (st) { return st.h === 5 ? BREAK_H : THEN_T; }, done: T('In the column: ~ 5 becomes 4, ~ 0 becomes 9, ~ 6 becomes 16.') },
      { kind: 'dial', fig: { html: col(a, b, '-', breaks(a, b)) }, ans: a - b, data: { calc: [a, '-', b] }, dial: { places: ['h', 't', 'o'] }, say: T('What is 506 − 229?') }
    ] };
  }
  function microAlign() {
    return { group: 'align', dim: 'concept', support: true, micro: true, microFor: ['left-align'], screens: [
      { kind: 'talk', fig: { html: col(345, 52, '+') }, say: T('345 + 52. ~ 52 is 5 tens and 2 ones. ~ Line up the ones under the ones, ~ and the tens under the tens.') },
      { kind: 'dial', fig: { html: col(345, 52, '+') }, ans: 397, data: { calc: [345, '+', 52] }, dial: { places: ['h', 't', 'o'] }, say: T('What is 345 + 52?'), done: T('397! ~ Not 865.') }
    ] };
  }
  function microEstimate() {
    return { group: 'estimate', dim: 'concept', support: true, micro: true, microFor: ['no-estimate'], screens: [
      { kind: 'talk', fig: { html: words2('389 → 400 &nbsp; 246 → 200 &nbsp; about 600') }, say: T('Before you add, ~ round: ~ 389 is about 400, ~ 246 is about 200. ~ So the answer is about 600. ~ 815 is far away: ~ check again!') },
      { kind: 'choose', fig: { html: words2('512 + 279') }, say: T('Which is the best estimate for 512 + 279?'), choices: ['about 800', 'about 700', 'about 1,000'], ans: 0, hint: T('512 is about 500. ~ 279 is about 300.'), right: T('Yes! ~ 500 + 300 = 800.') }
    ] };
  }
  function microMissing() {
    return { group: 'missing', dim: 'concept', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: { html: col(457, 268, '+', { boxA: 't', carry: { t: '1', h: '1' }, ans: '725' }) }, say: T('Work one column at a time. ~ Ones: 7 + 8 = 15, ~ so a little 1 goes above the tens. ~ Tens: ~ the missing digit + 6 + 1 makes 12. ~ So it is 5.') },
      missQ(386, 257, 'bO', { detect: undefined, say: T('Ones first. ~ 6 + the missing digit ends in 3. ~ What is the missing digit?') })
    ] };
  }

  /* ---------- guided: write a step, then do it with the blocks ---------- */
  function guidedAdd(a, b) {
    var p = addParts(a, b), s = a + b, oc = p.O > 9, t2 = p.Tn + (oc ? 1 : 0);
    return { group: 'add-steps', dim: 'procedure', claim: 'add', screens: [
      { kind: 'choose', ev: 'guided', fig: { html: col(a, b, '+', { hi: 'o' }) }, say: T('Start with the ones: ~ ' + (a % 10) + ' + ' + (b % 10) + ' = ' + p.O + '. ~ What do we write?'),
        choices: [(p.O % 10) + ' in the ones, and a little 1 above the tens', p.O + ' in the ones', (p.O % 10) + ' in the ones, and a little 1 above the hundreds'], ans: 0, hint: T('A place can show only one digit. ~ What do 10 ones make?'), right: T('Yes! ~ The little 1 is a new ten.') },
      { kind: 'build', ev: 'guided', bt: Object.assign(put(a, b), { readout: 'digits', allow: TRADES }), check: function (st) { return st.o < 10 && st.total === s; }, example: (function () { var e = put(a, b); return { h: e.h, t: e.t + 1, o: e.o - 10 }; })(), data: { n: s },
        say: T('Now do it with the blocks: ~ trade 10 ones for a ten.'), diag: tradeDiag, done: T('That trade is the little 1.') },
      { kind: 'choose', ev: 'guided', fig: { html: col(a, b, '+', { hi: 't', carry: { t: '1' }, ans: String(p.O % 10) }) }, say: T('Now the tens: ~ 1 + ' + D(a)[1] + ' + ' + D(b)[1] + ' = ' + t2 + ' tens. ~ What do we write?'),
        choices: [(t2 % 10) + ' in the tens, and a little 1 above the hundreds', t2 + ' in the tens', (t2 - 1) % 10 + ' in the tens, and forget the 1'], ans: 0, hint: T('10 tens make a hundred.'), right: T('Yes! ~ The new hundred goes above the hundreds.') },
      { kind: 'build', ev: 'guided', bt: Object.assign((function () { var e = put(a, b); return blocks(e.h, e.t + 1, e.o - 10); })(), { readout: 'digits', allow: TRADES }), target: s,
        say: T('Trade 10 tens for a hundred.'), diag: tradeDiag, done: T(a + ' + ' + b + ' = ' + s + '. ~ The blocks and the column agree.') }
    ] };
  }
  function guidedSub(a, b) {
    var x = D(a), y = D(b), d = a - b;
    return { group: 'sub-steps', dim: 'procedure', claim: 'sub', screens: [
      { kind: 'choose', ev: 'guided', fig: { html: col(a, b, '-', { hi: 'o' }) }, say: T('The ones: ~ ' + x[2] + ' − ' + y[2] + '. ~ There are not enough ones. ~ What do we do?'),
        choices: ['Break a ten: cross out ' + x[1] + ', write ' + (x[1] - 1) + ', and make ' + (x[2] + 10) + ' ones', 'Write ' + (y[2] - x[2]) + ', because ' + y[2] + ' − ' + x[2] + ' = ' + (y[2] - x[2]), 'Write 0'], ans: 0, hint: T('We cannot take ' + y[2] + ' from ' + x[2] + '. ~ We break a ten.'), right: T('Yes! ~ Crossing out is breaking a ten.') },
      { kind: 'build', ev: 'guided', bt: blocks(x[0], x[1], x[2], { readout: 'live', allow: { add: false, remove: false, pack: false, unpack: ['t'] } }), check: function (st) { return st.o >= 10 && st.total === a; }, example: { h: x[0], t: x[1] - 1, o: x[2] + 10 }, data: { n: a },
        say: T('Now break a ten with the blocks.'), diag: function () { return BREAK_T; }, done: T('Now there are ' + (x[2] + 10) + ' ones.') },
      { kind: 'choose', ev: 'guided', fig: { html: col(a, b, '-', { hi: 't', carry: { t: String(x[1] - 1), o: String(x[2] + 10) }, cross: ['t', 'o'], ans: String(x[2] + 10 - y[2]) }) }, say: T('The tens: ~ ' + (x[1] - 1) + ' − ' + y[1] + '. ~ Not enough tens. ~ What do we do?'),
        choices: ['Break a hundred: ' + x[0] + ' becomes ' + (x[0] - 1) + ', and ' + (x[1] - 1) + ' tens become ' + (x[1] + 9), 'Write ' + (y[1] - x[1] + 1), 'Write 0'], ans: 0, hint: T('Break a hundred into 10 tens.'), right: T('Yes! ~ Now break a hundred.') },
      { kind: 'build', ev: 'guided', bt: blocks(x[0], x[1] - 1, x[2] + 10, { readout: 'live', allow: { add: false, remove: false, pack: false, unpack: ['h'] } }), check: function (st) { return st.t >= 10 && st.total === a; }, example: { h: x[0] - 1, t: x[1] + 9, o: x[2] + 10 }, data: { n: a },
        say: T('Break a hundred with the blocks.'), diag: function () { return BREAK_H; }, done: T('Now take away in each place. ~ ' + a + ' − ' + b + ' = ' + d + '.') }
    ] };
  }

  G23.module({
    id: 'as-algorithm', title: 'Fast and accurate: the column method', grade: '3', strand: 'Addition and subtraction', icon: '🧾', retainGroups: ['add', 'sub', 'estimate'],
    claims: {
      'add': 'Adds within 1,000 with the column method, adding every regrouped 1',
      'sub': 'Subtracts within 1,000 with the column method, breaking a ten or a hundred when needed',
      'zero': 'Subtracts across a zero with the column method (506 − 229)',
      'align': 'Lines up the digits by place (ones under ones)',
      'estimate': 'Estimates to check that an answer is sensible',
      'missing': 'Finds a missing digit by working column by column',
      'apply': 'Uses the column method in new situations, including larger numbers and two steps',
      'twoways': 'Shows the same sum or difference two ways: in columns and with blocks, or checked by an estimate'
    },
    misconceptions: {
      'carry-not-added': { label: 'Writes the regrouped 1 but never adds it (or breaks a ten but does not take it from the tens)', foundational: true, warmup: 'alg-carry' },
      'carry-wrong-place': { label: 'Writes the regrouped 1 above the wrong place', foundational: true, warmup: 'alg-carry' },
      'left-align': { label: 'Lines up digits from the left (345 + 52 = 865)', foundational: true, warmup: 'alg-align' },
      'smaller-from-larger': { label: 'Takes the smaller digit from the larger in the column (812 − 357 = 545)', foundational: true, warmup: 'sub-break' },
      'across-zero': { label: 'Cannot break across a zero in the column (506 − 229)', foundational: true, warmup: 'sub-zero' },
      'no-estimate': { label: 'Accepts an answer far from the estimate', warmup: 'sub-estimate' },
      'count-error': { label: 'Errors with no clear pattern yet' }
    },
    probes: {
      'carry-not-added': { confirm: [1, 2],
        screen: { kind: 'choose', fig: { html: col(457, 268, '+', { carry: { t: '1' }, ans: '5' }) }, say: T('Quick question. ~ The little 1 above the tens is a new ten. ~ What do we do with it?'), choices: ['Add it to the tens', 'Nothing: it is just a note', 'Add it to the ones'], ans: 0 } },
      'carry-wrong-place': { confirm: [1, 2],
        screen: { kind: 'choose', fig: { html: col(457, 268, '+', { hi: 'o' }) }, say: T('Quick question. ~ 7 + 8 = 15 ones. ~ Where does the little 1 go?'), choices: ['Above the tens', 'Above the hundreds', 'In the ones, next to the 5'], ans: 0 } },
      'left-align': { confirm: [1, 2],
        screen: { kind: 'choose', fig: { html: words2('345 + 52') }, say: T('Quick question. ~ In 345 + 52, ~ the 2 goes under the…'), choices: ['5', '4', '3'], ans: 0 } },
      'smaller-from-larger': { confirm: [0],
        screen: { kind: 'choose', fig: { html: col(812, 357, '-', { hi: 'o' }) }, say: T('Quick question. ~ In the ones, ~ 2 − 7. ~ What do we do?'), choices: ['Write 5, because 7 − 2 = 5', 'Break a ten'], ans: 1 } },
      'across-zero': { confirm: [1, 2],
        screen: { kind: 'choose', fig: { html: col(506, 229, '-', { hi: 't' }) }, say: T('Quick question. ~ There are no tens in 506. ~ How do we get more ones?'), choices: ['Break a hundred, then a ten', 'Write 0 in the tens', 'Take from the 6 ones'], ans: 0 } },
      'no-estimate': { confirm: [0],
        screen: { kind: 'choose', fig: { html: words2('389 + 246 = 815') }, say: T('Quick question. ~ 389 + 246 is about 400 + 200. ~ Is 815 a sensible answer?'), choices: ['Yes', 'No: it should be about 600'], ans: 1 } },
      // no clear pattern yet: does the student know what the little 1 stands for? a wrong pick points to the carry
      'count-error': { confirm: [1, 2], alt: { 1: 'carry-not-added' },
        screen: { kind: 'choose', fig: { html: col(457, 268, '+', { carry: { t: '1' }, ans: '5' }) }, say: T('Quick question. ~ What does the little 1 above the tens stand for?'), choices: ['A ten, traded from 10 ones', 'One more one', 'A mistake'], ans: 0 } }
    },
    warmups: {
      'alg-carry': { title: 'The little 1 is a real ten', skill: 'as-algorithm',
        demo: { skin: 'blocks', h: 6, t: 11, o: 15, readout: 'digits', allow: { add: false, remove: false, pack: true, unpack: true } },
        launch: 'Write 457 + 268 = 615 with little 1s above the tens and hundreds. Say: "Faisal wrote the little 1s. Why is his answer wrong?"',
        steps: ['Show 6 hundreds, 11 tens and 15 ones. Trade 10 ones: point to the little 1 above the tens.', 'Trade 10 tens: point to the little 1 above the hundreds.', 'Read 725. Compare with 615: both little 1s were forgotten.'],
        talk: ['What does the little 1 above the tens stand for?', 'Why does it go above the tens and not the hundreds?'],
        listen: 'Listen for "the 1 is a ten we traded". Students who say "it is just to remember" may not add it.' },
      'alg-align': { title: 'Ones under ones', skill: 'as-algorithm',
        demo: { skin: 'blocks', h: 3, t: 4, o: 5, readout: 'live', allow: { add: ['t', 'o'], remove: true, pack: true, unpack: true } },
        launch: 'Write 345 + 52 lined up on the left. Ask: "Arjun got 865. Does that make sense?"',
        steps: ['Estimate: 345 + 52 is about 400.', 'Show 345 in blocks and add 5 tens and 2 ones: 397.', 'Rewrite the sum with ones under ones.'],
        talk: ['Why must the ones go under the ones?', 'How does the estimate help catch the mistake?'],
        listen: 'Listen for "line up by place, starting from the ones".' }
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
      dialHint: S('Not quite. ~ Work one column at a time, ~ starting with the ones.'),
      solveHint: S('Not quite. ~ Work one column at a time.'),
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
        { kind: 'choose', predict: true, fig: { html: shop([['🚇', '457', 'got on at one station'], ['🚇', '268', 'got on at the next']]) },
          say: T('On the Riyadh Metro, ~ 457 people got on at one station ~ and 268 at the next. ~~ About how many is that?'),
          choices: ['about 500', 'about 700', 'about 900'], after: T('Let\'s find out exactly, ~ and fast.') }
      ] },
      { key: 'explore', screens: [
        { kind: 'explore', bt: Object.assign(put(457, 268), { readout: 'digits', allow: TRADES }),
          say: T('Here are both stations as blocks: ~ 6 hundreds, 11 tens and 15 ones. ~ Make every place show 9 or less.'),
          goal: function (st) { return st.o < 10 && st.t < 10; }, goalSay: T('Two trades! ~ 725 people. ~ Now let\'s write those trades in columns.') }
      ] },
      { key: 'discover', screens: [
        { kind: 'choose', ev: 'visual', claim: 'add', fig: { html: col(457, 268, '+', { hi: 'o', ans: '5' }) }, say: T('7 + 8 = 15 ones. ~ We wrote 5. ~ Where should the new ten go?'),
          choices: ['Above the tens', 'Above the hundreds', 'In the ones'], ans: 0, hint: T('What do 10 ones make?'), right: T('Yes! ~ A little 1 above the tens. ~ It is the ten we traded.'), note: 'The little 1 above the tens is [a new ten|one more one|a hundred].' },
        { kind: 'talk', fig: { html: '<div class="ad-ways" style="grid-template-columns:repeat(2,1fr)"><div><b>Blocks</b>15 ones → trade → 1 ten, 5 ones<br>12 tens → trade → 1 hundred, 2 tens<br>7 hundreds</div><div><b>Column</b>write 5, little 1 above the tens<br>write 2, little 1 above the hundreds<br>write 7: 725</div></div>' },
          say: T('Each step in the column is a trade with the blocks. ~ The column is a fast way to write the trades.') },
        { kind: 'choose', ev: 'visual', claim: 'add', fig: { html: col(368, 254, '+', { carry: { t: '1', h: '1' } }) }, say: T('Always, sometimes, or never? ~ A little 1 above the tens means we traded 10 ones.'),
          choices: ['Always', 'Sometimes', 'Never'], ans: 0, hint: T('Where does a new ten come from?'), right: T('Always! ~ The little 1 is a real ten.'), note: 'When a place adds to 10 or more, write the new one [above the next place|in the same place|nowhere].' },
        { kind: 'choose', ev: 'visual', claim: 'sub', fig: { html: col(634, 258, '-', { hi: 'o' }) }, say: T('634 − 258. ~ In the ones, ~ 4 − 8. ~ What does the column method do?'),
          choices: ['Break a ten: 3 becomes 2, and 4 becomes 14', 'Write 4, because 8 − 4 = 4', 'Write 0'], ans: 0, hint: T('Can we take 8 from 4? ~ What do we do with the blocks?'), right: T('Yes! ~ Crossing out is breaking a ten.'), note: 'If the top digit is too small, [break one from the next place|take the top from the bottom|write 0].' }
      ] },
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'choose', claim: 'estimate', fig: { html: words2('457 + 268') }, say: T('Estimate first. ~ Round to the nearest hundred. ~ 457 + 268 is about…'),
          choices: ['500 + 300 = 800', '400 + 200 = 600', '1,000 + 1,000'], ans: 0, hint: T('457 is closer to 500. ~ 268 is closer to 300.'), right: T('Yes! ~ About 800, ~ and 725 is close. ~ It makes sense.'), note: 'Check that the answer is [close to the estimate|far from the estimate|the same as the estimate].' },
        { kind: 'choose', claim: 'align', say: T('Which one lines up 345 + 52 the right way?'), choices: [col(345, 52, '+', { small: true }), col(345, 52, '+', { small: true, left: true })], ans: 0,
          hint: T('52 has no hundreds. ~ Where do its ones go?'), right: T('Yes! ~ Ones under ones, ~ tens under tens.'), note: 'Line up the [ones|first digits|biggest digits] under each other.' },
        { kind: 'mynotes', ev: null, say: T('Now write your notes. ~ Tap the missing word in each one.') }
      ] },
      { key: 'guided', groups: ['add-steps', 'sub-steps', 'mistake'], bank: [
        guidedAdd(386, 247), guidedAdd(578, 165),
        guidedSub(634, 258), guidedSub(523, 147),
        { group: 'mistake', dim: 'concept', claim: 'add', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: col(457, 268, '+', { carry: { t: '1', h: '1' }, ans: '615' }) }, say: T('Faisal wrote the little 1s ~ and got 615. ~ Sofia got 725. ~~ Who is right?'), choices: ['Faisal', 'Sofia', 'Neither'], ans: 1, data: { n: 457 + 268, wrongN: 615 }, hint: T('Estimate: ~ about 500 + 300.'), right: T('Sofia is right.') },
          { kind: 'choose', ev: 'guided', say: T('What did Faisal forget?'), choices: ['To add the little 1s', 'To line up the ones', 'Nothing'], ans: 0, hint: T('Look at the tens: ~ 5 + 6 is 11, ~ and the little 1 makes…?'), right: T('Yes! ~ He wrote them, ~ but never added them.') }
        ] },
        { group: 'mistake', dim: 'concept', claim: 'sub', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: col(812, 357, '-', { ans: String(smallerFromLarger(812, 357)) }) }, say: T('Mateo says 812 − 357 = 545. ~ Amara says 455. ~~ Who is right?'), choices: ['Mateo', 'Amara', 'Neither'], ans: 1, data: { n: 812 - 357, wrongN: smallerFromLarger(812, 357) }, hint: T('Check: ~ does the answer + 357 make 812?'), right: T('Amara is right. ~ 455 + 357 = 812.') },
          { kind: 'choose', ev: 'guided', say: T('What did Mateo do in the ones?'), choices: ['He took 2 from 7 instead of breaking a ten', 'He added', 'Nothing'], ans: 0, hint: T('Look at the ones: 2 − 7.'), right: T('Yes! ~ He turned it round. ~ He needed to break a ten.') }
        ] }
      ] },
      { key: 'own', ev: 'independent', adaptive: true, groups: ['add', 'sub', 'align', 'estimate', 'missing', 'twoways'], bank: [
        addQ(365, 278), addQ(548, 186), addQ(279, 436), addQ(604, 257),
        addQ(356, 237, { support: true, peek: null, fig: { bt: Object.assign(put(356, 237), { chart: true, readout: 'digits' }) }, say: T('Use the blocks to help. ~ What is 356 + 237?') }), microCarry(), microPlace(),
        subQ(812, 357), subQ(563, 278), subQ(741, 368), subQ(506, 229),
        subQ(452, 137, { support: true, peek: null, fig: { html: col(452, 137, '-', breaks(452, 137)) }, say: T('The break is done for you. ~ What is 452 − 137?') }), microSFL(), microZero(),
        alignQ(345, 52), alignQ(628, 7), alignQ(512, 86), alignChoose(463, 25, 1),
        alignQ(234, 41, { support: true, fig: { html: col(234, 41, '+') }, say: T('Here it is in columns. ~ What is 234 + 41?') }), microAlign(),
        estQ(389, '+', 246, 815), estQ(512, '+', 279, 791), estQ(831, '-', 465, smallerFromLarger(831, 465)), bestEst(487, '+', 315, 1),
        Object.assign(estQ(704, '-', 298, 406), { support: true, fig: { html: words2('704 → 700 &nbsp; 298 → 300') }, say: T('704 is about 700. ~ 298 is about 300. ~ Is 406 a sensible answer for 704 − 298?') }), microEstimate(),
        missQ(457, 268, 'aT'), missQ(386, 257, 'bO'), missQ(365, 278, 'aH'),
        missQ(274, 158, 'aT', { support: true, fig: { html: col(274, 158, '+', { boxA: 't', carry: { t: '1', h: '1' }, ans: '432' }) }, say: T('The little 1s are shown. ~ What is the missing digit?') }), microMissing(),
        flexAdd(457, 268), flexAdd(379, 145), flexSub(724, 356), flexEst(386, 427, 2), flexSupport(248, 175), microTwoWays()
      ] },
      { key: 'transfer', ev: 'transfer', groups: ['bigger', 'twostep'], bank: [
        { group: 'bigger', claim: 'apply', kind: 'dial', ans: 949 + 949, data: { calc: [949, '+', 949] }, dial: DIAL4, fig: { html: col(949, 949, '+') }, detect: detectAdd(949, 949),
          say: T('A family drives from Riyadh to Jeddah: ~ 949 km. ~ Then they drive back. ~~ How far do they drive in all?') },
        { group: 'bigger', claim: 'apply', kind: 'dial', ans: 1434 + 1286, data: { calc: [1434, '+', 1286] }, dial: DIAL4, fig: { html: col(1434, 1286, '+') }, detect: detectAdd(1434, 1286),
          say: T('A plane flies 1,434 km from London to Rome, ~ then 1,286 km more to Athens. ~~ How far does it fly?') },
        { group: 'twostep', claim: 'apply', kind: 'dial', ans: 245 - 128 + 176, data: { calc: [245, '-', 128, '+', 176] }, dial: { places: ['h', 't', 'o'] }, fig: { html: shop([['🚇', '245', 'on the train'], ['➖', '128', 'get off'], ['➕', '176', 'get on']]) },
          say: T('A Riyadh Metro train has 245 people. ~ At the next station, 128 get off ~ and 176 get on. ~~ How many are on the train now?'),
          detect: function (v) { return v === smallerFromLarger(245, 128) + 176 ? ['smaller-from-larger'] : [1, 10, 100].indexOf(Math.abs(v - (245 - 128 + 176))) >= 0 ? ['slip'] : Math.abs(v - (245 - 128 + 176)) > 150 ? ['no-estimate'] : ['count-error']; } },
        { group: 'twostep', claim: 'apply', kind: 'dial', ans: 600 - 285 - 167, data: { calc: [600, '-', 285, '-', 167] }, dial: { places: ['h', 't', 'o'] }, fig: { html: shop([['🥐', '600', 'baked'], ['🌅', '285', 'sold in the morning'], ['🌇', '167', 'sold later']]) },
          say: T('A bakery in Mexico City baked 600 rolls. ~ It sold 285 in the morning ~ and 167 in the afternoon. ~~ How many rolls are left?'),
          detect: function (v) { return v === smallerFromLarger(600, 285) - 167 ? ['across-zero'] : [1, 10, 100].indexOf(Math.abs(v - (600 - 285 - 167))) >= 0 ? ['slip'] : Math.abs(v - (600 - 285 - 167)) > 150 ? ['no-estimate'] : ['count-error']; } }
      ] }
    ]
  });
})();
