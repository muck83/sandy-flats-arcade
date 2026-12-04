/* Module: Nearest ten, nearest hundred (pv-round, Grade 3, 3.NBT.1), built for AISR Grade 3 Unit 2, "vertical number
   lines and rounding". Tool: the C3 vertical number line (g23/vline.js). The bigger ten or hundred is at the top, the
   smaller at the bottom; the student finds the two benchmarks, marks halfway, places the number and decides which
   benchmark it rounds to ("Let it roll" shows the card rolling to the nearer end). Then rounding is used to estimate
   sums and differences, and an estimate is used to check an answer.
   The detective separates: deciding by the ones digit even for the nearest hundred (347 → 400, or 340), always rounding
   down / truncating (468 → 400), the halfway case (345 → 340), rounding to the wrong place (347 → 350 for the nearest
   hundred), estimating from the unrounded numbers, and not using an estimate to check.
   Contexts: sports day and Riyadh temperatures, the Riyadh Metro and a class trip in riyals; a London bus and a school
   in Nairobi. Every rounding is computed two ways by round() below (formula and distance), and estimates are
   re-derived by g23/tools/validate.js from their calc. */
(function () {
  var S = G23.S;
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function words(n) { var h = Math.floor(n / 100), r = n % 100, out = []; if (h) out.push(NUM[h] + ' hundred'); if (r) out.push(r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : '')); return out.join(' ') || 'zero'; }
  // the spoken form of a caption: numbers in words, signs read out
  function sp(c) { return c.replace(/°C/g, ' degrees').replace(/≈/g, ' is about ').replace(/→/g, ' rounds to ').replace(/−/g, ' minus ').replace(/\+/g, ' plus ').replace(/=\s*\?/g, ' equals what?').replace(/=/g, ' equals ').replace(/\d+/g, function (m) { return words(+m); }).replace(/ {2,}/g, ' ').replace(/ ([.,?!:])/g, '$1').trim(); }
  function Q(c, s) { var t = s || sp(c); return t === c ? S(c) : S(c, t); }
  function UN(u) { return u === 100 ? 'hundred' : 'ten'; }

  /* ---------- rounding, computed two ways (a mismatch stops the module loading, so validate.js fails) ---------- */
  function low(n, u) { return Math.floor(n / u) * u; }
  function round(n, u) {
    var a = Math.floor((n + u / 2) / u) * u, L = low(n, u), H = L + u, b = n - L < H - n ? L : H; // a tie goes up
    if (a !== b) throw new Error('pv-round: rounding ' + n + ' to the nearest ' + u + ' gives ' + a + ' and ' + b);
    return a;
  }
  function onesRule(n) { var L = low(n, 100); return n % 10 >= 5 ? L + 100 : L; } // "look at the ones digit"
  function calc(list) { return list.slice(1).reduce(function (acc, x, i, arr) { return i % 2 ? acc : (arr[i] === '+' ? acc + arr[i + 1] : acc - arr[i + 1]); }, list[0]); }
  function places(n) { return n >= 100 ? ['h', 't', 'o'] : ['t', 'o']; }

  /* ---------- the detective: what a wrong rounding might mean ---------- */
  function detectRound(n, u) {
    var A = round(n, u), L = low(n, u), H = L + u, M = L + u / 2;
    return function (v) {
      if (v == null || v === A) return [];
      if (v === L && A === H && n === M) return ['halfway'];
      if (u === 100 && v === onesRule(n)) return ['ones-digit'];
      if (u === 100 && v === low(n, 10) && v !== n) return ['ones-digit'];
      if ((u === 100 && v % 10 === 0 && v % 100 !== 0) || (u === 10 && v === round(n, 100) && v !== L && v !== H)) return ['wrong-place'];
      if (v === L && A === H) return ['truncates'];
      if (v % u !== 0) return ['not-benchmark'];
      return ['slip'];
    };
  }
  // the same, read from the vertical line's state
  function detectLine(n, u) {
    var d = detectRound(n, u);
    return function (st) { if (!st || st.roundedTo == null) return ['slip']; return d(st.roundedTo).length ? d(st.roundedTo) : ['slip']; };
  }

  /* ---------- pictures ---------- */
  function still(L, H, v, extra) { var c = { lo: L, hi: H, value: v, placed: v }; for (var k in extra || {}) c[k] = extra[k]; if (c.placed === null) delete c.placed; return { tool: 'vline', cfg: c }; }
  function words2(t) { return '<p class="pv-words">' + t + '</p>'; }
  function shop(items) { return '<div class="pv-shop">' + items.map(function (x) { return '<div><span class="pv-ico">' + x[0] + '</span><b>' + x[1] + '</b>' + x[2] + '</div>'; }).join('') + '</div>'; }

  /* ---------- the vertical line as a task ---------- */
  // round mode: mark halfway (unless shown), place the card, then choose the benchmark
  function lineRound(n, u, o) {
    o = o || {};
    var L = low(n, u), H = L + u, M = L + u / 2, A = round(n, u), tol = u === 10 ? 1 : 5;
    var cfg = { value: n, lo: L, hi: H, mode: 'round', readout: o.readout || 'toggle' };
    if (o.showHalf) cfg.showHalf = true;
    if (o.labels) cfg.labels = o.labels;
    var dHalf = Q('Halfway is the same distance from ' + L + ' and ' + H + '.'),
      dPlace = Q(n + ' is between ' + L + ' and ' + H + '. ~ Count the marks up from ' + L + '.'),
      dRound = n === M ? Q('It is exactly halfway. ~ Halfway rounds up.') : Q('Is ' + n + ' above or below the halfway flag at ' + M + '?');
    var ex = { placed: n, roundedTo: A }; if (!o.showHalf) ex.half = M;
    return { kind: 'tool', tool: 'vline', cfg: cfg, claim: o.claim || (n === M ? 'halfway' : u === 100 ? 'hundred' : 'ten'),
      say: o.say || Q('Round ' + n + ' to the nearest ' + UN(u) + '.'),
      check: function (st) { return st.half === M && st.placed != null && Math.abs(st.placed - n) <= tol && st.roundedTo === A; },
      example: ex, detect: detectLine(n, u),
      diag: function (st) { if (st.half !== M) return dHalf; if (st.placed == null || Math.abs(st.placed - n) > tol) return dPlace; if (st.roundedTo !== A) return dRound; return null; },
      done: o.done || Q(n + ' rounds to ' + A + '.') };
  }
  // benchmarks mode: choose the two tens or hundreds first, then halfway, place and round
  function lineBench(n, u, startLo, o) {
    o = o || {};
    var L = low(n, u), H = L + u, M = L + u / 2, A = round(n, u), tol = u === 10 ? 1 : 5;
    var dBench = Q(n + ' is between ' + L + ' and ' + H + '. ~ Move the ends with Bigger or Smaller.'),
      dHalf = Q('Halfway between ' + L + ' and ' + H + ' is the same distance from each.'),
      dPlace = Q('Count the marks up from ' + L + ' to find ' + n + '.'),
      dRound = Q('Is ' + n + ' above or below the halfway flag at ' + M + '?');
    return { kind: 'tool', tool: 'vline', cfg: { value: n, mode: 'benchmarks', unit: u, lo: startLo, readout: o.readout || 'toggle' }, claim: o.claim || (u === 100 ? 'hundred' : 'ten'),
      say: o.say || Q('Round ' + n + ' to the nearest ' + UN(u) + '. ~ First find the two ' + UN(u) + 's it is between.'),
      check: function (st) { return st.benchmarksSet && st.lo === L && st.half === M && st.placed != null && Math.abs(st.placed - n) <= tol && st.roundedTo === A; },
      example: { lo: L, hi: H, half: M, placed: n, roundedTo: A }, detect: detectLine(n, u),
      diag: function (st) { if (!st.benchmarksSet || st.lo !== L) return dBench; if (st.half !== M) return dHalf; if (st.placed == null || Math.abs(st.placed - n) > tol) return dPlace; if (st.roundedTo !== A) return dRound; return null; },
      done: o.done || Q(n + ' rounds to ' + A + '.') };
  }

  /* ---------- on my own ---------- */
  function ownTen(n, support) {
    var A = round(n, 10), L = low(n, 10);
    var it = { group: 'ten', dim: 'procedure', claim: n === L + 5 ? 'halfway' : 'ten', kind: 'dial', ans: A, data: { value: A }, dial: { places: places(A) }, detect: detectRound(n, 10),
      say: Q('Round ' + n + ' to the nearest ten.') };
    if (support) { it.support = true; it.fig = still(L, L + 10, n, { showHalf: true }); it.say = Q('Use the line. ~ Round ' + n + ' to the nearest ten.'); }
    return it;
  }
  function ownHundred(n, support) {
    var it = lineRound(n, 100, { showHalf: true, readout: support ? 'live' : 'toggle', say: support ? Q('Let\'s use the halfway flag. ~ Round ' + n + ' to the nearest hundred.') : null });
    it.group = 'hundred'; it.dim = 'procedure'; if (support) it.support = true;
    return it;
  }
  // which number rounds to the target? each wrong choice names the idea that would pick it
  function ownWhich(target, u, cands, support) {
    var right = cands.filter(function (c) { return round(c, u) === target; });
    if (right.length !== 1) throw new Error('pv-round: ' + cands + ' should hold exactly one number that rounds to ' + target);
    var tags = cands.map(function (c) {
      if (round(c, u) === target) return [];
      if (c === target + u / 2) return ['halfway'];
      if (u === 100 && onesRule(c) === target) return ['ones-digit'];
      if (low(c, u) === target) return ['truncates'];
      return ['slip'];
    });
    var it = { group: 'which', dim: 'concept', claim: 'which', kind: 'choose', choices: cands.map(String), ans: cands.indexOf(right[0]),
      detect: function (i) { return tags[i] || []; }, say: Q('Which number rounds to ' + target + ', ~ to the nearest ' + UN(u) + '?') };
    if (support) { it.support = true; it.fig = still(target - u, target, target - u / 2, { showHalf: true, placed: null }); it.say = Q('Look at the halfway flag. ~ Which number rounds to ' + target + '?'); }
    return it;
  }
  // estimate a sum or difference: round each number, then add or subtract
  function ownEstimate(a, op, b, u, support) {
    var ra = round(a, u), rb = round(b, u), list = [ra, op === '−' ? '-' : '+', rb], ans = calc(list), exact = calc([a, list[1], b]);
    var trunc = calc([low(a, u), list[1], low(b, u)]), tenR = u === 100 ? calc([round(a, 10), list[1], round(b, 10)]) : null;
    var it = { group: 'estimate', dim: 'procedure', claim: 'estimate', kind: 'dial', ans: ans, data: { calc: list }, dial: { places: places(Math.max(ans, exact)) },
      detect: function (v) { if (v === exact) return ['estimate-unrounded']; if (v === trunc) return ['truncates']; if (v === tenR) return ['wrong-place']; return Math.abs(v - exact) < u / 2 ? ['estimate-unrounded'] : ['slip']; },
      fig: { html: words2(a + ' ' + op + ' ' + b) },
      say: Q('Round each number to the nearest ' + UN(u) + '. ~ Then estimate ' + a + ' ' + op + ' ' + b + '.') };
    if (support) { it.support = true; it.fig = { html: words2(a + ' → ' + ra + ' &nbsp;·&nbsp; ' + b + ' → ' + rb) }; it.say = Q('Here are the rounded numbers. ~ What is ' + ra + ' ' + op + ' ' + rb + '?'); }
    return it;
  }
  // compatible (friendly) numbers: another way to estimate, near quarters of a hundred
  function ownCompat(a, b) {
    var fa = round(a, 25), fb = round(b, 25), list = [fa + ' + ' + fb, low(a, 100) + ' + ' + low(b, 100), a + ' + ' + b], tags = [[], ['truncates'], ['estimate-unrounded']];
    if (fa % 100 === 0 && fb % 100 === 0) throw new Error('pv-round: ' + a + ' and ' + b + ' need friendly numbers that are not whole hundreds');
    var order = [2, 0, 1];
    return { group: 'estimate', dim: 'flexible', claim: 'estimate', kind: 'choose', choices: order.map(function (i) { return list[i]; }), ans: order.indexOf(0),
      fig: { html: words2(a + ' + ' + b) }, detect: function (i) { return tags[order[i]]; },
      say: Q('Which friendly numbers make ' + a + ' + ' + b + ' easy to estimate?'), right: Q('Yes! ~ ' + fa + ' + ' + fb + ' = ' + (fa + fb) + '.') };
  }
  // use an estimate to judge a friend's answer
  function ownCheck(name, a, op, b, given, support) {
    var u = a < 100 ? 10 : 100, ra = round(a, u), rb = round(b, u), est = calc([ra, op === '−' ? '-' : '+', rb]), exact = calc([a, op === '−' ? '-' : '+', b]);
    var ok = Math.abs(given - est) < u / 2, okWrong = Math.abs(exact - est) >= u / 2;
    if (okWrong) throw new Error('pv-round: the estimate ' + est + ' is not close to ' + exact);
    var trunc = calc([low(a, u), op === '−' ? '-' : '+', low(b, u)]);
    var choices = [ok ? 'Yes: it is close to ' + est : 'Yes: it looks right', ok ? 'No: it should be about ' + (trunc === est ? est + u : trunc) : 'No: it should be about ' + est];
    var it = { group: 'check', dim: 'concept', claim: 'check', kind: 'choose', choices: choices, ans: ok ? 0 : 1, fig: { html: words2(a + ' ' + op + ' ' + b + ' = ' + given + ' ?') },
      detect: function (i) { return ok ? (trunc !== est ? ['truncates'] : ['estimate-off']) : ['estimate-off']; },
      say: Q(name + ' says ' + a + ' ' + op + ' ' + b + ' = ' + given + '. ~ Estimate: ~ is that reasonable?'),
      right: ok ? Q('Yes! ~ ' + ra + ' ' + op + ' ' + rb + ' = ' + est + ', ~ and ' + given + ' is close.') : Q('Right! ~ ' + ra + ' ' + op + ' ' + rb + ' = ' + est + '. ~ ' + given + ' is too far away.') };
    if (exact === given !== ok) throw new Error('pv-round: check item ' + a + op + b + ' is keyed wrongly');
    if (support) { it.support = true; it.fig = { html: words2(a + ' → ' + ra + ' &nbsp;·&nbsp; ' + b + ' → ' + rb) }; it.say = Q(name + ' says ' + a + ' ' + op + ' ' + b + ' = ' + given + '. ~ Use the rounded numbers. ~ Is it reasonable?'); }
    return it;
  }

  /* ---------- more than one way (the Flexible dimension): round in the head, then on the line; estimate by rounding, then with friendly numbers ---------- */
  // two screens, both scored, so one picked item gives two pieces of evidence
  function asScreen(it) { var o = {}; for (var k in it) if (['group', 'dim', 'claim', 'support'].indexOf(k) < 0) o[k] = it[k]; return o; }
  function flexLine(n, u) {
    var A = round(n, u);
    var line = asScreen(lineRound(n, u, { showHalf: true, say: Q('Now show it a second way. ~ Place ' + n + ' on the line, ~ then round it.'), done: Q('The line agrees: ~ ' + n + ' rounds to ' + A + '.') }));
    return { group: 'twoways', dim: 'flexible', claim: 'twoways', screens: [
      { kind: 'dial', ans: A, data: { value: A }, dial: { places: places(A) }, detect: detectRound(n, u), say: Q('Round ' + n + ' to the nearest ' + UN(u) + '.') },
      line
    ] };
  }
  function flexEstimate(a, b) {
    var est = asScreen(ownEstimate(a, '+', b, 100)), comp = asScreen(ownCompat(a, b));
    comp.say = Q('Now estimate a second way. ~ Which friendly numbers make ' + a + ' + ' + b + ' easy?');
    return { group: 'twoways', dim: 'flexible', claim: 'twoways', screens: [est, comp] };
  }
  function flexSupport(n) {
    var A = round(n, 100), L = low(n, 100);
    return { group: 'twoways', dim: 'flexible', claim: 'twoways', support: true, kind: 'dial', ans: A, data: { value: A }, dial: { places: places(A) }, detect: detectRound(n, 100),
      fig: still(L, L + 100, n, { showHalf: true }), say: Q('The line shows ' + n + ' and the halfway flag. ~ Round ' + n + ' to the nearest hundred.') };
  }
  function microTwoWays() {
    return { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: still(200, 300, 262, { showHalf: true }), say: Q('Two ways to round 262. ~ In your head: ~ 262 is more than halfway, 250, ~ so 300. ~ On the line: ~ 262 sits above the flag ~ and rolls up to 300.') },
      { kind: 'choose', fig: still(400, 500, 431, { showHalf: true }), say: Q('431 to the nearest hundred. ~ Use the line.'), choices: ['400', '500', '430'], ans: 0,
        detect: function (i) { return i === 0 ? [] : i === 1 ? ['ones-digit'] : ['wrong-place']; }, hint: Q('Is 431 above or below the flag at 450?'), right: Q('Yes! ~ Below the flag, ~ so 400.') }
    ] };
  }

  /* ---------- micro-lessons ---------- */
  function microTruncate() {
    return { group: 'ten', dim: 'concept', support: true, micro: true, microFor: ['truncates'], screens: [
      { kind: 'talk', fig: still(60, 70, 68, { showHalf: true }), say: Q('68 is near the top, ~ close to 70. ~ Rounding finds the nearer ten, ~ so 68 rounds up to 70.') },
      lineRound(47, 10, { readout: 'live', say: Q('Your turn. ~ Mark halfway, ~ place 47, ~ then round it.'), done: Q('47 is above halfway, ~ so it rounds up to 50. ~ Rounding can go up!') })
    ] };
  }
  function microHalf() {
    return { group: 'ten', dim: 'concept', support: true, micro: true, microFor: ['halfway'], screens: [
      { kind: 'talk', fig: still(120, 130, 125, { showHalf: true }), say: Q('125 is exactly halfway: ~ 5 from 120 ~ and 5 from 130. ~ The rule is: ~ halfway rounds up. ~ So 125 → 130.') },
      { kind: 'choose', say: Q('What is 235 to the nearest ten?'), choices: ['240', '230', '235'], ans: 0, hint: Q('235 is exactly halfway. ~ Halfway rounds up.'), right: Q('Yes! ~ Exactly halfway, ~ so it rounds up to 240.') }
    ] };
  }
  function microBench() {
    return { group: 'ten', dim: 'concept', support: true, micro: true, microFor: ['not-benchmark'], screens: [
      { kind: 'talk', fig: still(340, 350, 347), say: Q('Rounding gives a ten: ~ a number ending in 0. ~ 347 is between 340 and 350, ~ so it rounds to one of those.') },
      lineRound(432, 10, { readout: 'live', say: Q('432 is between 430 and 440. ~ Mark halfway, ~ place it, ~ then round.') })
    ] };
  }
  function microOnes() {
    return { group: 'hundred', dim: 'concept', support: true, micro: true, microFor: ['ones-digit'], screens: [
      { kind: 'talk', fig: still(300, 400, 347, { showHalf: true }), say: Q('For the nearest hundred, ~ the ones digit does not decide. ~ 347 is below the halfway flag at 350, ~ so it rounds to 300.') },
      lineRound(362, 100, { showHalf: true, readout: 'live', say: Q('Now 362. ~ Place it, ~ then compare with 350.'), done: Q('362 is above 350, ~ so it rounds to 400, ~ even though its ones digit is small.') })
    ] };
  }
  function microPlace() {
    return { group: 'hundred', dim: 'concept', support: true, micro: true, microFor: ['wrong-place'], screens: [
      { kind: 'talk', fig: { html: shop([['🔟', '350', 'nearest ten'], ['💯', '300', 'nearest hundred']]) }, say: Q('Nearest ten: ~ the answer ends in 0, like 350. ~ Nearest hundred: ~ it ends in 00, like 300.') },
      { kind: 'choose', say: Q('Round 347 to the nearest hundred.'), choices: ['350', '300', '400'], ans: 1, hint: Q('A hundred ends in 00. ~ Is 347 nearer 300 or 400?'), right: Q('Yes! ~ 347 is nearer 300.') }
    ] };
  }
  function microWhich() {
    return { group: 'which', dim: 'concept', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: still(300, 400, 350, { showHalf: true, placed: null }), say: Q('From 350 up to 400, ~ numbers round to 400. ~ Below 350, ~ they round to 300.') },
      { kind: 'choose', say: Q('Which number rounds to 300?'), choices: ['349', '350', '351'], ans: 0, hint: Q('350 is halfway, ~ and halfway rounds up.'), right: Q('Yes! ~ 349 is just below halfway.') }
    ] };
  }
  function microEstimate() {
    return { group: 'estimate', dim: 'concept', support: true, micro: true, microFor: ['estimate-unrounded'], screens: [
      { kind: 'talk', fig: { html: words2('312 → 300 &nbsp;·&nbsp; 489 → 500 &nbsp;·&nbsp; 300 + 500 = 800') }, say: Q('An estimate uses round numbers. ~ 312 is about 300. ~ 489 is about 500. ~ 300 + 500 = 800, ~ easy in your head.') },
      Object.assign(ownEstimate(207, '+', 396, 100), { support: true, group: 'estimate', say: Q('Now you. ~ Round each number, ~ then estimate 207 + 396.') })
    ] };
  }
  function microCheck() {
    return { group: 'check', dim: 'concept', support: true, micro: true, microFor: ['estimate-off'], screens: [
      { kind: 'talk', fig: { html: words2('298 + 405 = 903 ? &nbsp;·&nbsp; 300 + 400 = 700') }, say: Q('An estimate helps you check. ~ 298 + 405 is about 700. ~ 903 is far from 700, ~ so check again.') },
      { kind: 'choose', fig: { html: words2('412 + 189 = 401 ?') }, say: Q('Is 412 + 189 = 401 reasonable?'), choices: ['Yes', 'No: it should be about 600'], ans: 1, hint: Q('Round: ~ 400 + 200 = ?'), right: Q('Right! ~ 400 + 200 = 600, ~ so 401 is too small.') }
    ] };
  }

  /* ---------- guided: decide what to do, find the mistake ---------- */
  function guidedSteps(n) {
    var L = low(n, 100);
    return { group: 'steps', dim: 'procedure', claim: 'hundred', screens: [
      { kind: 'choose', ev: 'guided', say: Q('Round ' + n + ' to the nearest hundred. ~ What do you do first?'), choices: ['Find the two hundreds it is between', 'Look at the ones digit', 'Cross out the last two digits'], ans: 0,
        hint: Q('Rounding finds the nearer hundred. ~ Which two hundreds could it be?'), right: Q('Yes! ~ First find the two hundreds.') },
      Object.assign(lineBench(n, 100, L === 0 ? 100 : L - 100), { ev: 'guided' })
    ] };
  }
  function guidedMistake(n, rightName, wrongName, wrongVal, why, whySpoken) {
    var A = round(n, 100);
    return { group: 'mistake', dim: 'concept', claim: 'hundred', screens: [
      { kind: 'choose', ev: 'guided', fig: { html: words2(n + ' → nearest hundred') }, data: { n: A, wrongN: wrongVal },
        say: Q(wrongName + ' says ' + n + ' rounds to ' + wrongVal + ', ~ ' + why + '. ~ ' + rightName + ' says ' + A + '. ~~ Who is right?', sp(wrongName + ' says ' + n + ' rounds to ' + wrongVal + ', ~ ' + whySpoken + '. ~ ' + rightName + ' says ' + A + '. ~~ Who is right?')),
        choices: [wrongName, rightName, 'Neither'], ans: 1, hint: Q('Which hundred is ' + n + ' nearer?'), right: Q(rightName + ' is right. ~ Now prove it on the line.') },
      Object.assign(lineRound(n, 100, { showHalf: true, say: Q('Prove it. ~ Place ' + n + ', ~ then round.') }), { ev: 'guided' })
    ] };
  }
  function guidedEstimate(name, a, op, b) {
    var ra = round(a, 100), rb = round(b, 100), list = [ra, op === '−' ? '-' : '+', rb], ans = calc(list);
    return { group: 'estimate', dim: 'procedure', claim: 'estimate', screens: [
      { kind: 'choose', ev: 'guided', fig: { html: words2(a + ' ' + op + ' ' + b) }, say: Q(name + ' wants to estimate ' + a + ' ' + op + ' ' + b + '. ~ What should ' + (name === 'Yousef' || name === 'Daniel' ? 'he' : 'she') + ' do first?'),
        choices: ['Round each number to the nearest hundred', 'Work it out exactly', 'Use only the first digits: ' + Math.floor(a / 100) + ' ' + op + ' ' + Math.floor(b / 100)], ans: 0,
        hint: Q('An estimate uses round numbers.'), right: Q('Yes! ~ ' + a + ' → ' + ra + ', ~ and ' + b + ' → ' + rb + '.') },
      { kind: 'dial', ev: 'guided', fig: { html: words2(a + ' → ' + ra + ' &nbsp;·&nbsp; ' + b + ' → ' + rb) }, ans: ans, data: { calc: list }, dial: { places: places(ans) },
        say: Q('Now estimate: ~ ' + ra + ' ' + op + ' ' + rb + ' = ?'), done: Q('About ' + ans + '. ~ The exact answer is ' + calc([a, list[1], b]) + ', ~ close to ' + ans + '.') }
    ] };
  }

  // two friends estimate the same sum in two ways (rounding, friendly numbers)
  function guidedTwoWays(a, b) {
    var ra = round(a, 100), rb = round(b, 100), fa = round(a, 25), fb = round(b, 25), list = [fa, '+', fb], ans = calc(list);
    return { group: 'estimate', dim: 'flexible', claim: 'estimate', screens: [
      { kind: 'choose', ev: 'guided', fig: { html: shop([['🧒', ra + ' + ' + rb, 'Mateo rounds'], ['👧', fa + ' + ' + fb, 'Amara uses friendly numbers']]) },
        say: Q('Mateo and Amara estimate ' + a + ' + ' + b + ' in two ways. ~~ Are both good estimates?'), choices: ['Yes: both are close', 'Only Mateo\'s', 'Only Amara\'s'], ans: 0,
        hint: Q('Work out ' + a + ' + ' + b + '. ~ Is each estimate close?'), right: Q('Yes! ~ There is more than one good way to estimate.') },
      { kind: 'dial', ev: 'guided', fig: { html: words2(fa + ' + ' + fb) }, ans: ans, data: { calc: list }, dial: { places: places(ans) }, say: Q('What is Amara\'s estimate?'), done: Q('About ' + ans + '. ~ The exact answer is ' + (a + b) + '.') }
    ] };
  }

  /* ---------- transfer: new settings, new kinds of task ---------- */
  function transferRange(target, u, most, say) {
    var list = most ? [target, '+', u / 2, '-', 1] : [target, '-', u / 2], ans = calc(list);
    if (round(ans, u) !== target || round(most ? ans + 1 : ans - 1, u) === target) throw new Error('pv-round: range item for ' + target + ' is wrong');
    return { group: 'range', claim: 'apply', kind: 'dial', ans: ans, data: { calc: list }, dial: { places: places(ans) }, say: Q(say),
      fig: { html: words2((most ? 'greatest' : 'smallest') + ' number → ' + target) },
      detect: function (v) { if (most ? v === target + u / 2 : v === ans + 1) return ['halfway']; if (most ? v === target + u - 1 : v === target) return ['truncates']; return ['slip']; },
      done: Q('Yes! ~ ' + ans + ' rounds to ' + target + ', ~ but ' + (most ? ans + 1 : ans - 1) + ' does not.'),
      reveal: Q('It is ' + ans + '. ~ ' + ans + ' rounds to ' + target + ', ~ but ' + (most ? ans + 1 : ans - 1) + ' does not.') };
  }
  // mode 'spend': enough when the total fits the money; mode 'reach': enough when the total reaches what is needed
  function transferPlan(say, items, target, mode, fig) {
    var ests = items.map(function (x) { return round(x, 100); }), est = ests.reduce(function (s, x) { return s + x; }, 0), exact = items.reduce(function (s, x) { return s + x; }, 0);
    function ok(t) { return mode === 'spend' ? t <= target : t >= target; }
    var enough = ok(est); if (ok(exact) !== enough) throw new Error('pv-round: the estimate and the exact total disagree for ' + target);
    var cmp = mode === 'spend' ? (enough ? ' fits in ' : ' is more than ') : (enough ? ' reaches ' : ' is less than ');
    return { group: 'plan', claim: 'apply', kind: 'choose', fig: { html: fig }, say: Q(say),
      choices: enough ? ['Yes: about ' + est + cmp + target, 'No: it is not enough'] : ['Yes: it is enough', 'No: about ' + est + cmp + target], ans: enough ? 0 : 1,
      detect: function () { return ['estimate-off']; },
      right: Q('Right! ~ ' + ests.join(' + ') + ' = ' + est + ', ~ and ' + est + cmp + target + '.') };
  }

  G23.module({
    id: 'pv-round', title: 'Nearest ten, nearest hundred', grade: '3', strand: 'Place value', icon: '🎯', retainGroups: ['ten', 'hundred', 'estimate'],
    claims: {
      'ten': 'Rounds to the nearest ten by finding the two tens a number is between',
      'hundred': 'Rounds to the nearest hundred by comparing with the halfway number (347 → 300)',
      'halfway': 'Rounds a number that is exactly halfway up (345 → 350)',
      'which': 'Finds numbers that round to a given ten or hundred',
      'estimate': 'Estimates sums and differences by rounding first',
      'check': 'Uses an estimate to check whether an answer is reasonable',
      'apply': 'Uses rounding to decide in new situations',
      'twoways': 'Rounds and estimates two ways: in the head and on the line, by rounding and with friendly numbers'
    },
    misconceptions: {
      'ones-digit': { label: 'Decides by the ones digit even for the nearest hundred (347 → 400, or 340)', foundational: true, warmup: 'round-digit' },
      'truncates': { label: 'Always rounds down, dropping digits (468 → 400)', foundational: true, warmup: 'round-roll' },
      'halfway': { label: 'Rounds an exactly-halfway number down (345 → 340)', warmup: 'round-half' },
      'wrong-place': { label: 'Rounds to the wrong place (347 → 350 for the nearest hundred)', warmup: 'round-digit' },
      'not-benchmark': { label: 'Answer is not a ten or hundred next to the number: unsure what rounding gives', foundational: true, warmup: 'round-roll' },
      'estimate-unrounded': { label: 'Estimates from the exact numbers instead of rounding first', warmup: 'sub-estimate' },
      'estimate-off': { label: 'Does not use an estimate to check whether an answer is reasonable', warmup: 'sub-estimate' }
    },
    probes: {
      'truncates': { confirm: [0],
        screen: { kind: 'choose', say: Q('Quick question. ~ Does rounding always make a number smaller?'), choices: ['Yes: it always goes back', 'No: it can go up or down'], ans: 1 } },
      'halfway': { confirm: [0], alt: { 2: 'not-benchmark' },
        screen: { kind: 'choose', fig: still(40, 50, 45, { showHalf: true }), say: Q('Quick question. ~ 45 is exactly halfway. ~ What is 45 to the nearest ten?'), choices: ['40', '50', 'It stays 45'], ans: 1 } },
      // choosing the hundreds digit means only the hundreds are looked at: dropping the rest is truncating
      'ones-digit': { confirm: [0], alt: { 2: 'truncates' },
        screen: { kind: 'choose', say: Q('Quick question. ~ To round 362 to the nearest hundred, ~ which digit tells you which way to go?'), choices: ['The 2 (ones)', 'The 6 (tens)', 'The 3 (hundreds)'], ans: 1 } },
      'wrong-place': { confirm: [0, 2],
        screen: { kind: 'choose', say: Q('Quick question. ~ Which of these is a whole hundred?'), choices: ['350', '400', '340'], ans: 1 } },
      'estimate-unrounded': { confirm: [0],
        screen: { kind: 'choose', say: Q('Quick question. ~ To estimate 312 + 489, ~ what do you add?'), choices: ['312 + 489', '300 + 500', '3 + 4'], ans: 1 } },
      'estimate-off': { confirm: [0],
        screen: { kind: 'choose', say: Q('Quick question. ~ Arjun works out 298 + 405 and gets 903. ~ His estimate is 700. ~ What should he do?'), choices: ['Keep 903', 'Check again: 903 is far from 700'], ans: 1 } }
    },
    warmups: {
      'round-roll': { title: 'Does rounding always go down?', skill: 'pv-round',
        demo: { skin: 'blocks', h: 4, t: 6, o: 8, readout: 'live', tool: 'vline', cfg: { value: 468, lo: 400, hi: 500, mode: 'round', showHalf: true, readout: 'live' } },
        launch: 'Write 468. Say: "Faisal rounded it to the nearest hundred and got 400. Reem got 500. Who is right?" Thumbs for Faisal or Reem.',
        steps: ['Take votes before showing anything.', 'Show the vertical line from 400 to 500 with the halfway flag at 450. Place 468 together.', 'Ask: "Is 468 above or below the flag?" Choose 500 and let the card roll up.'],
        talk: ['Why is rounding not the same as crossing out digits?', 'Find a number between 400 and 500 that does round to 400.'],
        listen: 'Listen for "nearer". Students who say 400 are dropping the tens and ones, not finding the nearer hundred.' },
      'round-half': { title: 'Exactly halfway: up or down?', skill: 'pv-round',
        demo: { skin: 'blocks', h: 3, t: 4, o: 5, readout: 'live', tool: 'vline', cfg: { value: 345, lo: 340, hi: 350, mode: 'round', showHalf: true, placed: 345, readout: 'live' } },
        launch: 'Show 345 on the line between 340 and 350. Ask: "Which ten is it nearer?"',
        steps: ['Count the jumps: 5 down to 340, 5 up to 350. It is a tie.', 'Tell the class the rule mathematicians agreed: exactly halfway rounds up.', 'Try 650 to the nearest hundred and 85 to the nearest ten together.'],
        talk: ['Why do we need a rule for halfway?', 'Is 344 halfway? Which way does it go?'],
        listen: 'Listen for "it is a tie, so it rounds up". Students who say 340 may think rounding always goes down.' },
      'round-digit': { title: 'Which digit decides?', skill: 'pv-round',
        demo: { skin: 'blocks', h: 3, t: 4, o: 7, readout: 'live', tool: 'vline', cfg: { value: 347, mode: 'benchmarks', unit: 100, lo: 300, readout: 'live' } },
        launch: 'Write 347. Say: "Omar says that to the nearest hundred it is 400, because 7 is big. Lina says 300." Vote.',
        steps: ['Find the two hundreds: 300 and 400. Mark halfway: 350.', 'Place 347. It is below 350, so it rounds to 300.', 'Ask: "Which digit told us?" (the tens: 4 tens is less than 5 tens).'],
        talk: ['Why does the 7 not decide for the nearest hundred?', 'What is 347 to the nearest ten? Why is that different?'],
        listen: 'Listen for students comparing with the halfway number. Students who say 400 or 350 look at the wrong digit or the wrong place.' }
    },
    fb: {
      right: [S('Yes! ~ That\'s it.'), S('You got it!'), S('Well done!')],
      tryAgain: S('Not quite. ~ Have another try.'),
      onePlace: S('Try one step at a time.'),
      reveal: S('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: S('Not this time. ~ Here is the answer. ~ Next, ~ let\'s look at it together.'),
      showMe: S('Here is one way. ~ Take a look.'),
      slip: S('That looks like a small slip. ~ Here is the answer. ~ Let\'s try another one.'),
      reversed: S('Check the digits.'), packOnes: S('Check the ones.'), packTens: S('Check the tens.'), checkH: S('Check the hundreds.'), checkT: S('Check the tens.'), checkO: S('Check the ones.'), zeroTens: S('The tens digit is zero.'), zeroOnes: S('The ones digit is zero.'),
      dialHint: S('Not quite. ~ Find the two tens or hundreds it is between, ~ then the nearer one.'),
      solveHint: S('Not quite. ~ Round each number first.'),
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
      /* 1. challenge: a real "about how many?" before any teaching */
      { key: 'challenge', screens: [
        { kind: 'choose', predict: true, fig: { html: shop([['🏃', '487', 'people at sports day']]) },
          say: Q('487 people came to our sports day. ~ The newsletter wants a round number. ~~ About how many came?'),
          choices: ['about 400', 'about 490', 'about 500'], after: Q('Let\'s find out what "nearest" means.') },
        { kind: 'talk', fig: still(400, 500, 487), say: Q('487 is between 400 and 500. ~ It is much nearer 500. ~ So about 500 people came.') }
      ] },

      /* 2. explore: a Riyadh temperature on the line; it rolls to the nearer ten */
      { key: 'explore', screens: [
        { kind: 'tool', tool: 'vline', cfg: { value: 46, lo: 40, hi: 50, mode: 'round', showHalf: true, readout: 'live' }, example: { placed: 46, roundedTo: 50 },
          say: Q('Today Riyadh is 46 °C. ~ Drag 46 onto the line. ~ Then pick a ten, ~ and watch it roll.'), goal: function (st) { return st.roundedTo != null; },
          goalSay: Q('The card rolls to the nearer ten. ~ 46 °C is about 50 °C.') }
      ] },

      /* 3. predict, then see; always, sometimes or never */
      { key: 'discover', screens: [
        { kind: 'choose', predict: true, fig: still(340, 350, 347), say: Q('Will 347 roll up to 350, ~ or down to 340?'), choices: ['Up to 350', 'Down to 340', 'It stays'], after: Q('Let\'s mark halfway and see.') },
        Object.assign(lineRound(347, 10, { readout: 'live', say: Q('Mark halfway, ~ put 347 on the line, ~ then choose.'), done: Q('347 is above halfway, ~ so it rounds up to 350.') }), { ev: 'visual' }),
        { kind: 'choose', predict: true, fig: still(340, 350, 345, { showHalf: true }), say: Q('345 is exactly halfway. ~~ Which way should it go?'), choices: ['Up to 350', 'Down to 340', 'It cannot decide'], after: Q('Mathematicians agreed on a rule.') },
        { kind: 'talk', fig: still(340, 350, 345, { showHalf: true }), say: Q('The rule: ~ exactly halfway rounds up. ~ So 345 → 350.') },
        { kind: 'choose', ev: 'visual', claim: 'ten', say: Q('Always, sometimes, or never? ~ Rounding makes a number smaller.'), choices: ['Always', 'Sometimes', 'Never'], ans: 1,
          hint: Q('Think about 347. ~ Where did it roll?'), right: Q('Sometimes! ~ 342 goes down to 340, ~ but 347 goes up to 350.'), note: 'Rounding can go [up or down|only down|only up].' }
      ] },

      /* 4. notes: supported tasks on the line, then the student completes the notes */
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'talk', ev: null, fig: { html: shop([['🎯', 'round', 'تقريب'], ['🤔', 'estimate', 'تقدير'], ['🚩', 'halfway', 'منتصف']]) }, say: Q('Three words for today: ~ round, ~ estimate, ~ and halfway.') },
        Object.assign(lineRound(62, 10, { say: Q('Round 62 to the nearest ten. ~ Use all three steps.') }), { note: 'Rounding goes to the [nearer|bigger|smaller] ten or hundred.' }),
        Object.assign(lineBench(347, 100, 200), { note: 'Halfway between 300 and 400 is [350|340|305].' }),
        { kind: 'choose', claim: 'halfway', fig: still(600, 700, 650, { showHalf: true }), say: Q('What is 650 to the nearest hundred?'), choices: ['700', '600', '650'], ans: 0,
          hint: Q('650 is exactly halfway.'), right: Q('Yes! ~ Halfway rounds up.'), note: 'Exactly halfway rounds [up|down].' },
        { kind: 'choose', claim: 'estimate', fig: { html: words2('298 + 413') }, say: Q('Which is the best way to estimate 298 + 413?'), choices: ['300 + 400', '298 + 413', '200 + 400'], ans: 0,
          hint: Q('Round each number to the nearest hundred.'), right: Q('Yes! ~ 300 + 400 = 700.'), note: 'To estimate, [round first|work it out exactly], then add or subtract.' },
        { kind: 'mynotes', ev: null, say: S('Now write your notes. ~ Tap the missing word in each one.') }
      ] },

      /* 5. guided: decide what to do first, find the mistake, estimate step by step */
      { key: 'guided', groups: ['steps', 'mistake', 'estimate'], bank: [
        guidedSteps(682), guidedSteps(415),
        guidedMistake(347, 'Lina', 'Omar', onesRule(347), 'because 7 is big', 'because seven is big'),
        guidedMistake(468, 'Reem', 'Faisal', low(468, 100), 'because you drop the 6 and the 8', 'because you drop the six and the eight'),
        guidedEstimate('Yousef', 289, '+', 422), guidedEstimate('Noura', 731, '−', 268), guidedTwoWays(248, 276)
      ] },

      /* 6. on my own: round, find numbers that round, estimate, check */
      { key: 'own', ev: 'independent', adaptive: true, groups: ['ten', 'hundred', 'which', 'estimate', 'check', 'twoways'], bank: [
        ownTen(347), ownTen(586), ownTen(128), ownTen(765), ownTen(432), ownTen(63, true), microTruncate(), microHalf(), microBench(),
        ownHundred(347), ownHundred(468), ownHundred(652), ownHundred(850), ownHundred(236, true), microOnes(), microPlace(),
        ownWhich(400, 100, [337, 449, 462]), ownWhich(70, 10, [75, 66, 79]), ownWhich(600, 100, [650, 553, 681]), ownWhich(50, 10, [43, 47, 41], true), microWhich(),
        ownEstimate(312, '+', 489, 100), ownEstimate(678, '−', 231, 100), ownEstimate(46, '+', 38, 10), ownEstimate(256, '+', 418, 100, true), ownCompat(248, 253), ownCompat(126, 374), microEstimate(),
        ownCheck('Omar', 389, '+', 214, 503), ownCheck('Reem', 721, '−', 386, 335), ownCheck('Lina', 58, '+', 31, 69), ownCheck('Daniel', 403, '+', 288, 691, true), microCheck(),
        flexLine(347, 100), flexLine(685, 10), flexEstimate(276, 451), flexEstimate(523, 248), flexSupport(372), microTwoWays()
      ] },

      /* 7. transfer: new settings and new kinds of task (greatest or smallest number; a budget decision) */
      { key: 'transfer', ev: 'transfer', groups: ['range', 'plan'], bank: [
        transferRange(50, 10, true, 'A London bus has about 50 people, ~ to the nearest ten. ~~ What is the greatest number it could be?'),
        transferRange(300, 100, false, 'A Riyadh Metro train has about 300 people, ~ to the nearest hundred. ~~ What is the smallest number it could be?'),
        transferPlan('Sofia\'s class has 900 riyals for a trip. ~ The bus is 285 riyals ~ and lunch is 472. ~~ Estimate: ~ is there enough?', [285, 472], 900, 'spend', shop([['🚌', '285', 'riyals'], ['🥙', '472', 'riyals'], ['💰', '900', 'to spend']])),
        transferPlan('A school in Nairobi needs 600 chairs. ~ It has 312 ~ and orders 196 more. ~~ Estimate: ~ is that enough?', [312, 196], 600, 'reach', shop([['🪑', '312', 'chairs'], ['📦', '196', 'ordered'], ['🎯', '600', 'needed']]))
      ] }
    ]
  });
})();
