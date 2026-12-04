/* Module: Subtracting two-digit numbers (sub-2d, Grade 2, 2.NBT.5 and 2.NBT.9, subtraction half). With add-2d it
   completes the map's as-within100 entry. Sister of add-2d (same solve-first workspace: blocks that can be broken and an
   open number line with jumps of 10 and 1, backwards or forwards); sub-1000 is its Grade 3 extension, and the tags
   smaller-from-larger, across-zero, op-confusion and count-error are shared with it so evidence carries across.
   Numbers stay within 100. The detective tests wrong answers: smaller-from-larger in each place (52 − 27 = 35), not
   breaking a ten (52 − 27 = 30, or 35 from a ten broken but never taken off), a zero in the ones (70 − 26), counting back
   from the start number (43 − 5 = 39), jumping the wrong way on the line (52 − 20 + 7), adding instead, and not checking
   with addition. "More than one way" has its own group (twoways): take away, then count up, compensate or pick the jumps.
   Contexts: the Riyadh Metro, AISR Sports Day, class reward stamps, a souq stall; Nairobi, Lima and a London bus.
   Every answer is computed from its numbers and re-derived by g23/tools/validate.js. */
(function () {
  var S = G23.S;
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function words(n) { var h = Math.floor(n / 100), r = n % 100, out = []; if (h) out.push(NUM[h] + ' hundred'); if (r) out.push(r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : '')); return out.join(' ') || 'zero'; }
  // the spoken form of a caption: numbers in words, signs read aloud
  function spoken(cap) {
    return cap.replace(/=/g, ' equals ').replace(/\+/g, ' plus ').replace(/−/g, ' minus ').replace(/→/g, ' then ')
      .replace(/\d+/g, function (n) { return words(+n); }).replace(/ {2,}/g, ' ').replace(/ ([.,?!:])/g, '$1').trim();
  }
  function T(cap, sp) { var s = sp || spoken(cap); return s === cap ? S(cap) : S(cap, s); }
  // rotate choices so the right one (list[0]) is not always first; orig(i) maps a shown index back to the list
  function cyc(list, k) { var n = list.length, out = []; for (var i = 0; i < n; i++) out.push(list[(i - k + n * 3) % n]); return { choices: out, ans: k % n, orig: function (j) { return (j - k + n * 3) % n; } }; }
  function tens(n) { return Math.floor(n / 10); }
  function ones(n) { return n % 10; }
  function needsBreak(a, b) { return ones(a) < ones(b); }
  function zeroOnes(a) { return ones(a) === 0; }
  // the "smaller from larger" answer: in each place, take the smaller digit from the larger
  function smallerFromLarger(a, b) { return Math.abs(tens(a) - tens(b)) * 10 + Math.abs(ones(a) - ones(b)); }

  /* ---------- detectors ---------- */
  function detectSub(a, b) {
    var ans = a - b, tb = tens(b) * 10, ob = ones(b);
    return function (v) {
      if (v === a + b) return ['op-confusion'];
      if (needsBreak(a, b)) {
        if (v === smallerFromLarger(a, b)) return [zeroOnes(a) ? 'across-zero' : 'smaller-from-larger'];
        // wrote 0 in the ones ("can't"), or broke a ten for the ones but never took it off the tens
        if (v === (tens(a) - tens(b)) * 10 || v === ans + 10) return [zeroOnes(a) ? 'across-zero' : 'no-break'];
      }
      if (tb && ob && (v === a - tb + ob || v === a + tb - ob)) return ['wrong-way'];
      if (v === ans + 1) return ['count-start'];
      if (v === ans - 1 || Math.abs(v - ans) === 10) return ['slip'];
      return ['count-error'];
    };
  }
  // a number-line landing: start, then the hops shown (all backwards)
  function detectLand(a, hops) {
    var sum = hops.reduce(function (s, d) { return s + d; }, 0), ans = a + sum, big = hops.filter(function (d) { return Math.abs(d) >= 10; }).reduce(function (s, d) { return s + d; }, 0), small = sum - big;
    return function (v) {
      if (v === a - sum) return ['wrong-way'];
      if (big && small && (v === a + big - small || v === a - big + small)) return ['wrong-way'];
      if (v === ans + 1) return ['count-start'];
      if (v === ans - 1 || Math.abs(v - ans) === 10) return ['slip'];
      return ['count-error'];
    };
  }
  function claimFor(a, b) { return zeroOnes(a) && needsBreak(a, b) ? 'zero' : needsBreak(a, b) ? 'break' : 'nobreak'; }

  /* ---------- pictures ---------- */
  // a still open number line: points at the start and after each hop, an arc and a label for each hop
  // o.end: '?' hides the landing; o.mid: label the stops between; o.ends: label the last point too
  function lineSVG(start, hops, o) {
    o = o || {};
    var pts = [start]; hops.forEach(function (d) { pts.push(pts[pts.length - 1] + d); });
    var lo = Math.min.apply(null, pts), hi = Math.max.apply(null, pts), W = 520, pad = 44, base = 78, H = 116;
    function X(v) { return hi === lo ? W / 2 : pad + (v - lo) / (hi - lo) * (W - 2 * pad); }
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;max-width:520px;display:block;margin:0 auto" role="img" aria-label="' + (o.alt || 'An open number line with jumps') + '">';
    s += '<line x1="12" y1="' + base + '" x2="' + (W - 12) + '" y2="' + base + '" stroke="#4A5563" stroke-width="3"/>';
    hops.forEach(function (d, i) {
      var x1 = X(pts[i]), x2 = X(pts[i + 1]), mx = (x1 + x2) / 2, w = Math.abs(x2 - x1), h = Math.max(16, Math.min(46, w * 0.45)), col = d < 0 ? '#B03A2E' : '#2E6DA4';
      s += '<path d="M' + x1 + ' ' + (base - 4) + ' Q' + mx + ' ' + (base - 4 - h * 2) + ' ' + x2 + ' ' + (base - 4) + '" fill="none" stroke="' + col + '" stroke-width="2.6"/>';
      if (w >= 22 || hops.length <= 3) s += '<text x="' + mx + '" y="' + (base - 8 - h) + '" text-anchor="middle" font-size="15" font-weight="800" fill="' + col + '">' + (d < 0 ? '−' : '+') + Math.abs(d) + '</text>';
    });
    if (hops.length > 3) s += '<text x="' + W / 2 + '" y="16" text-anchor="middle" font-size="15" font-weight="800" fill="#B03A2E">' + hops.length + ' jumps of ' + (hops[0] < 0 ? '−' : '+') + Math.abs(hops[0]) + '</text>';
    pts.forEach(function (v, i) {
      var x = X(v), last = i === pts.length - 1, lab = i === 0 ? String(v) : last ? (o.end === '?' ? '?' : o.ends ? String(v) : '') : o.mid ? String(v) : '';
      s += '<line x1="' + x + '" y1="' + (base - 8) + '" x2="' + x + '" y2="' + (base + 8) + '" stroke="#4A5563" stroke-width="' + (i === 0 || last ? 3 : 2) + '"/>';
      if (lab) s += '<text x="' + x + '" y="' + (base + 28) + '" text-anchor="middle" font-size="18" font-weight="900" fill="' + (lab === '?' ? '#B03A2E' : '#1F2A37') + '">' + lab + '</text>';
    });
    return '<div style="background:#fff;border:2px solid #E2DED3;border-radius:14px;padding:4px 8px;width:100%;max-width:540px;margin:0 auto;box-sizing:border-box">' + s + '</svg></div>';
  }
  function words2(t) { return '<p class="pv-words">' + t + '</p>'; }
  function shop(cells) { return '<div class="pv-shop">' + cells.map(function (c) { return '<div><span class="pv-ico">' + c[0] + '</span><b>' + c[1] + '</b>' + c[2] + '</div>'; }).join('') + '</div>'; }
  // counting up from b to a: to the next ten, then tens, then the rest
  function upHops(a, b) { var u = (10 - ones(b)) % 10, mid = b + u, t = Math.floor((a - mid) / 10) * 10, r = a - mid - t; return [u, t, r].filter(function (x) { return x > 0; }); }
  function addCalc(l) { var c = [l[0]]; for (var i = 1; i < l.length; i++) c.push('+', l[i]); return c; }

  /* ---------- on my own items ---------- */
  function solve(a, b, group, extra) {
    var it = { group: group, dim: 'procedure', claim: claimFor(a, b), kind: 'solve', op: '-', a: a, b: b, ans: a - b, data: { a: a, b: b }, say: T('What is ' + a + ' − ' + b + '?'), detect: detectSub(a, b) };
    for (var k in extra || {}) it[k] = extra[k];
    return it;
  }
  function support(a, b, group) { var it = solve(a, b, group); it.support = true; it.say = T('Let\'s use a tool together. ~ What is ' + a + ' − ' + b + '? ~ Try the blocks or the number line.'); return it; }
  // the number line: where do these backward jumps land?
  function lineLand(a, hops, say, sup) {
    var calc = [a]; hops.forEach(function (d) { calc.push('-', -d); });
    var ans = a + hops.reduce(function (s, d) { return s + d; }, 0);
    var it = { group: 'line', dim: 'procedure', claim: 'line', kind: 'dial', ans: ans, data: { calc: calc }, dial: { places: ['t', 'o'] }, fig: { html: lineSVG(a, hops, { end: '?', mid: !!sup, alt: 'Jumps back from ' + a }) }, say: T(say), detect: detectLand(a, hops) };
    if (sup) it.support = true;
    return it;
  }
  // which jumps show a − b? (right; added both; tens back but ones forward)
  function lineWhich(a, b, k) {
    var tb = tens(b) * 10, ob = ones(b), ch = cyc([a + ' → ' + (a - tb) + ' → ' + (a - b), a + ' → ' + (a + tb) + ' → ' + (a + b), a + ' → ' + (a - tb) + ' → ' + (a - tb + ob)], k);
    return { group: 'line', dim: 'procedure', claim: 'line', kind: 'choose', say: T('Which jumps show ' + a + ' − ' + b + '?'), choices: ch.choices, ans: ch.ans, data: { n: a - b, wrongN: a - tb + ob },
      detect: function (i) { var j = ch.orig(i); return j === 1 ? ['op-confusion'] : j === 2 ? ['wrong-way'] : ['slip']; } };
  }
  // checking with addition, and why a strategy works
  function checkWhich(a, b, k, sup) {
    var d = a - b, ch = cyc([d + ' + ' + b + ' = ' + a, a + ' + ' + b + ' = ' + (a + b), d + ' − ' + b + ' = ' + (d - b)], k);
    var it = { group: 'check', dim: 'concept', claim: 'check', kind: 'choose', say: T('Which addition checks ' + a + ' − ' + b + ' = ' + d + '?'), choices: ch.choices, ans: ch.ans, detect: function () { return ['no-check']; } };
    if (sup) { it.support = true; it.fig = { html: words2(d + ' + ' + b + ' = ?') }; it.say = T('Add the answer and the number taken away. ~ Which addition checks ' + a + ' − ' + b + ' = ' + d + '?'); }
    return it;
  }
  function checkFriend(name, a, b, wrong, k) {
    var ch = cyc(['No: ' + wrong + ' + ' + b + ' is ' + (wrong + b), 'Yes: it looks right'], k);
    return { group: 'check', dim: 'concept', claim: 'check', kind: 'choose', fig: { html: words2(a + ' − ' + b + ' = ' + wrong + ' ?') }, say: T(name + ' says ' + a + ' − ' + b + ' = ' + wrong + '. ~ Check with addition. ~ Is ' + name + ' right?'),
      choices: ch.choices, ans: ch.ans, data: { n: a - b, wrongN: wrong }, detect: function () { return ['no-check']; } };
  }
  function checkWhy(name, a, b, k) {
    var d = a - b, ch = cyc(['Because ' + b + ' + ' + d + ' = ' + a, 'Because ' + a + ' + ' + b + ' = ' + (a + b), 'It does not work'], k);
    return { group: 'check', dim: 'concept', claim: 'explain', kind: 'choose', fig: { html: lineSVG(b, upHops(a, b), { ends: true, alt: 'Counting up from ' + b + ' to ' + a }) },
      say: T(name + ' counts up from ' + b + ' to ' + a + '. ~ That is ' + d + '. ~ Why is ' + a + ' − ' + b + ' also ' + d + '?'), choices: ch.choices, ans: ch.ans,
      detect: function (i) { return ch.orig(i) === 1 ? ['op-confusion'] : ['no-check']; } };
  }

  /* ---------- more than one way (the Flexible dimension): two scored screens, the same subtraction two ways ---------- */
  function flatSolve(a, b, say) { return { kind: 'solve', op: '-', a: a, b: b, ans: a - b, data: { a: a, b: b }, detect: detectSub(a, b), say: T(say || ('What is ' + a + ' − ' + b + '?')) }; }
  function flexUp(a, b) {
    var h = upHops(a, b);
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      flatSolve(a, b),
      { kind: 'dial', fig: { html: lineSVG(b, h, { ends: true, alt: 'Counting up from ' + b + ' to ' + a }) }, ans: a - b, data: { calc: addCalc(h) }, dial: { places: ['t', 'o'] },
        detect: function (v) { return v === a + b ? ['op-confusion'] : v === a - b + 1 ? ['count-start'] : ['slip']; }, say: T('Now a second way. ~ Count up from ' + b + ' to ' + a + '. ~ How far is it?') }
    ] };
  }
  function flexComp(name, a, b, k) {
    var up = 10 - ones(b), r = b + up, ch = cyc([a + ' − ' + r + ' = ' + (a - r) + ', then + ' + up, a + ' − ' + r + ' = ' + (a - r) + ', then − ' + up, a + ' + ' + r + ' = ' + (a + r) + ', then − ' + up], k);
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      flatSolve(a, b),
      { kind: 'choose', fig: { html: words2(a + ' − ' + b) }, say: T('A second way. ~ ' + name + ' takes away ' + r + ', ~ then gives ' + up + ' back. ~ Which shows that?'), choices: ch.choices, ans: ch.ans,
        detect: function (i) { var j = ch.orig(i); return j === 1 ? ['wrong-way'] : ['op-confusion']; } }
    ] };
  }
  function flexLine(a, b, k) {
    var w = lineWhich(a, b, k);
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      flatSolve(a, b, 'Work out ' + a + ' − ' + b + ' your way.'),
      { kind: 'choose', say: T('Now on the number line. ~ Which jumps show ' + a + ' − ' + b + '?'), choices: w.choices, ans: w.ans, data: w.data, detect: w.detect }
    ] };
  }
  function flexSupport(a, b) {
    var h = upHops(a, b);
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', support: true, kind: 'dial', fig: { html: lineSVG(b, h, { ends: true, mid: true, alt: 'Counting up from ' + b + ' to ' + a }) }, ans: a - b, data: { calc: addCalc(h) }, dial: { places: ['t', 'o'] },
      detect: function (v) { return v === a + b ? ['op-confusion'] : ['slip']; }, say: T('Count up to find ' + a + ' − ' + b + '. ~ Add the jumps: ~ ' + h.join(', ') + '. ~ How far?') };
  }

  /* ---------- micro-lessons, one for each misconception ---------- */
  function microBreak() {
    return { group: 'break', dim: 'concept', support: true, micro: true, microFor: ['smaller-from-larger'], screens: [
      { kind: 'talk', fig: { bt: { skin: 'blocks', t: 5, o: 3, chart: true, readout: 'live' } }, say: T('Here is 53. ~ Take away 27. ~ 7 ones from 3 ones? ~ Not enough. ~ Break a ten.') },
      { kind: 'build', bt: { skin: 'blocks', t: 5, o: 3, readout: 'live', allow: { add: false, remove: false, pack: false, unpack: ['t'] } }, check: function (st) { return st.t === 4 && st.o === 13; }, example: { h: 0, t: 4, o: 13 }, data: { n: 53 },
        say: T('Break one ten into 10 ones.'), diag: function () { return T('Tap break a ten.'); }, done: T('13 ones now, ~ and still 53.') },
      { kind: 'dial', fig: { bt: { skin: 'blocks', t: 4, o: 13, chart: true, readout: 'digits' } }, ans: 26, data: { calc: [53, '-', 27] }, dial: { places: ['t', 'o'] }, say: T('Take away 2 tens and 7 ones. ~ What is 53 − 27?'),
        done: T('26! ~ Not 34. ~ We never take 3 from 7.') }
    ] };
  }
  function microNoBreak() {
    return { group: 'break', dim: 'concept', support: true, micro: true, microFor: ['no-break'], screens: [
      { kind: 'talk', fig: { bt: { skin: 'blocks', t: 4, o: 3, chart: true, readout: 'live' } }, say: T('43 − 18. ~ 3 ones is not enough. ~ Do not write 0. ~ Break a ten: ~ one ten fewer, ~ 10 ones more.') },
      { kind: 'build', bt: { skin: 'blocks', t: 4, o: 3, readout: 'live', allow: { add: false, remove: false, pack: false, unpack: ['t'] } }, check: function (st) { return st.t === 3 && st.o === 13; }, example: { h: 0, t: 3, o: 13 }, data: { n: 43 },
        say: T('Break a ten. ~ Watch the tens go down.'), diag: function () { return T('Tap break a ten.'); }, done: T('3 tens and 13 ones. ~ Still 43.') },
      { kind: 'dial', fig: { bt: { skin: 'blocks', t: 3, o: 13, chart: true, readout: 'digits' } }, ans: 25, data: { calc: [43, '-', 18] }, dial: { places: ['t', 'o'] }, say: T('Take away 1 ten and 8 ones. ~ What is 43 − 18?'),
        done: T('25! ~ Only 3 tens are left to take from.') }
    ] };
  }
  function microZero() {
    return { group: 'break', dim: 'concept', support: true, micro: true, microFor: ['across-zero'], screens: [
      { kind: 'talk', fig: { bt: { skin: 'blocks', t: 7, chart: true, readout: 'live' } }, say: T('70 has no ones. ~ To take away 26, ~ break a ten first.') },
      { kind: 'build', bt: { skin: 'blocks', t: 7, readout: 'live', allow: { add: false, remove: false, pack: false, unpack: ['t'] } }, check: function (st) { return st.t === 6 && st.o === 10; }, example: { h: 0, t: 6, o: 10 }, data: { n: 70 },
        say: T('Break one ten into ones.'), diag: function () { return T('Tap break a ten.'); }, done: T('6 tens and 10 ones. ~ Still 70.') },
      { kind: 'dial', fig: { bt: { skin: 'blocks', t: 6, o: 10, chart: true, readout: 'digits' } }, ans: 44, data: { calc: [70, '-', 26] }, dial: { places: ['t', 'o'] }, say: T('Take away 2 tens and 6 ones. ~ What is 70 − 26?'),
        done: T('44! ~ Not 56. ~ 0 take away 6 needs a broken ten.') }
    ] };
  }
  function microCountStart() {
    return { group: 'line', dim: 'concept', support: true, micro: true, microFor: ['count-start'], screens: [
      { kind: 'talk', fig: { html: lineSVG(43, [-1, -1, -1], { mid: true, ends: true, alt: 'Three jumps back from 43' }) }, say: T('Count back 3 from 43. ~ The start is not a jump. ~ Jump: ~ 42, 41, 40. ~ We land on 40.') },
      { kind: 'dial', fig: { html: lineSVG(31, [-1, -1, -1, -1], { end: '?', alt: 'Four jumps back from 31' }) }, ans: 27, data: { calc: [31, '-', 4] }, dial: { places: ['t', 'o'] }, say: T('Count back 4 from 31. ~ Count the jumps, not the start.'),
        done: T('27! ~ 30, 29, 28, 27: ~ four jumps.') }
    ] };
  }
  function microWrongWay() {
    return { group: 'line', dim: 'concept', support: true, micro: true, microFor: ['wrong-way'], screens: [
      { kind: 'talk', fig: { html: lineSVG(64, [-20, -3], { mid: true, ends: true, alt: 'Jumps back from 64 to 41' }) }, say: T('Taking away jumps back, ~ to smaller numbers. ~ The tens jump back, ~ and the ones jump back too.') },
      { kind: 'solve', op: '-', a: 64, b: 23, ans: 41, data: { a: 64, b: 23 }, tools: ['line'], ask: false, detect: detectSub(64, 23), say: T('Start at 64. ~ Jump back 2 tens, ~ then back 3 ones.') }
    ] };
  }
  function microOp() {
    return { group: 'nobreak', dim: 'concept', support: true, micro: true, microFor: ['op-confusion', 'count-error'], screens: [
      { kind: 'talk', fig: { bt: { skin: 'blocks', t: 5, o: 8, chart: true, readout: 'live' } }, say: T('Taking away makes the number smaller. ~ Here is 58.') },
      { kind: 'build', bt: { skin: 'blocks', t: 5, o: 8, readout: 'digits', allow: { add: false, remove: true, pack: false, unpack: true } }, target: 24, data: { calc: [58, '-', 34] }, say: T('Take away 34: ~ 3 tens and 4 ones.'),
        done: T('58 − 34 = 24. ~ Smaller than 58, ~ as it should be.') }
    ] };
  }
  function microCheck() {
    return { group: 'check', dim: 'concept', support: true, micro: true, microFor: ['no-check'], screens: [
      { kind: 'talk', fig: { html: words2('52 − 27 = 25 &nbsp;⟷&nbsp; 25 + 27 = 52') }, say: T('Adding undoes taking away. ~ If 52 − 27 = 25, ~ then 25 + 27 = 52.') },
      { kind: 'dial', fig: { html: words2('61 − 24 = 37 ?') }, ans: 61, data: { calc: [37, '+', 24] }, dial: { places: ['t', 'o'] }, say: T('Check 61 − 24 = 37. ~ What is 37 + 24?'), done: T('61! ~ We are back at the start, ~ so 37 is right.') }
    ] };
  }
  function microTwoWays() {
    return { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: { html: '<div class="ad-ways"><div><b>Count back</b>52 − 20 = 32<br>32 − 7 = 25</div><div><b>Count up</b>27 → 30 → 50 → 52<br>3 + 20 + 2 = 25</div><div><b>Take 30, give 3 back</b>52 − 30 = 22<br>22 + 3 = 25</div></div>' },
        say: T('Three ways to work out 52 − 27. ~ Count back. ~ Count up from 27. ~ Or take 30, then give 3 back. ~ All give 25.') },
      { kind: 'dial', fig: { html: lineSVG(27, [3, 20, 2], { ends: true, alt: 'Counting up from 27 to 52' }) }, ans: 25, data: { calc: [3, '+', 20, '+', 2] }, dial: { places: ['t', 'o'] }, say: T('Count up from 27 to 52. ~ How far?'), done: T('25! ~ The same as counting back.') }
    ] };
  }
  function story(group, a, b, say, fig) { return { group: group, claim: 'apply', kind: 'solve', op: '-', a: a, b: b, ans: a - b, data: { a: a, b: b }, detect: detectSub(a, b), fig: { html: fig }, say: T(say) }; }
  function missing(a, b, say, fig) { return { group: 'missing', claim: 'apply', kind: 'dial', ans: a - b, data: { calc: [a, '-', b] }, dial: { places: ['t', 'o'] }, detect: detectSub(a, b), fig: { html: fig }, say: T(say) }; }

  G23.module({
    id: 'sub-2d', title: 'Subtracting two-digit numbers', grade: '2', strand: 'Subtraction', icon: '➖', retainGroups: ['break', 'line', 'twoways'],
    claims: {
      'nobreak': 'Subtracts two-digit numbers when there are enough ones (79 − 43)',
      'break': 'Breaks a ten when there are not enough ones (53 − 27)',
      'zero': 'Subtracts from a number with no ones (70 − 26)',
      'line': 'Jumps back on an open number line in tens and ones and lands on the right number',
      'check': 'Checks a subtraction with addition',
      'explain': 'Explains why a strategy works (breaking a ten, counting up)',
      'flexible': 'Solves the same subtraction two ways (take away, count up, take too much and give back)',
      'apply': 'Uses subtraction in new kinds of problem (how many more, how many are missing)'
    },
    misconceptions: {
      'smaller-from-larger': { label: 'Takes the smaller digit from the larger in each place (52 − 27 = 35)', foundational: true, warmup: 'sub-break' },
      'no-break': { label: 'Does not break a ten: writes 0 for the ones, or keeps the ten it broke (43 − 18 = 30 or 35)', foundational: true, warmup: 's2d-break' },
      'across-zero': { label: 'Has trouble taking away from a number with 0 ones (70 − 26 = 56)', foundational: true, warmup: 's2d-zero' },
      'count-start': { label: 'Counts the start number when counting back (43 − 5 = 39)', warmup: 's2d-count' },
      'wrong-way': { label: 'Jumps the wrong way on the number line (52 − 27 → 52 − 20 + 7)', warmup: 's2d-line' },
      'op-confusion': { label: 'Adds instead of subtracting', warmup: 'op' },
      'no-check': { label: 'Does not check a subtraction with addition', warmup: 's2d-check' },
      'count-error': { label: 'Counting errors, no clear pattern yet' }
    },
    probes: {
      'smaller-from-larger': { confirm: [0], alt: { 1: 'no-break' },
        screen: { kind: 'choose', say: T('Quick question. ~ In 53 − 27, ~ how do we take away the ones?'), choices: ['7 take away 3 is 4', 'Not enough, so write 0', 'Break a ten first'], ans: 2 } },
      'no-break': { confirm: [1, 2],
        screen: { kind: 'choose', fig: { bt: { skin: 'blocks', t: 4, o: 3, chart: true, readout: 'digits' } }, say: T('Quick question. ~ Break one ten of 43. ~ What do you have now?'), choices: ['3 tens and 13 ones', '4 tens and 13 ones', '3 tens and 3 ones'], ans: 0 } },
      'across-zero': { confirm: [1], alt: { 2: 'no-break' },
        screen: { kind: 'choose', say: T('Quick question. ~ 70 has 0 ones. ~ How do we take away 6 ones?'), choices: ['Break a ten into 10 ones', '6 take away 0 is 6', 'We cannot, so write 0'], ans: 0 } },
      'count-start': { confirm: [0],
        screen: { kind: 'choose', say: T('Quick question. ~ Count back 3 from 20. ~ Which numbers do you say?'), choices: ['20, 19, 18', '19, 18, 17'], ans: 1 } },
      'wrong-way': { confirm: [2], alt: { 1: 'op-confusion' },
        screen: { kind: 'choose', say: T('Quick question. ~ To take away on a number line, ~ which way do we jump?'), choices: ['Back for tens and ones', 'Forward for tens and ones', 'Back for tens, forward for ones'], ans: 0 } },
      'op-confusion': { confirm: [0],
        screen: { kind: 'choose', say: T('Quick question. ~ When we subtract, ~ does the number get bigger or smaller?'), choices: ['Bigger', 'Smaller'], ans: 1 } },
      'no-check': { confirm: [1, 2],
        screen: { kind: 'choose', say: T('Quick question. ~ How can you check 40 − 15 = 25?'), choices: ['25 + 15 = 40', '40 + 15 = 55', 'You cannot check it'], ans: 0 } }
    },
    howOptions: ['I counted back', 'I counted up', 'I took away too much and gave some back', 'I went tens, then ones', 'I just knew it'],
    warmups: {
      's2d-break': { title: 'Where did the broken ten go?', skill: 'sub-2d',
        demo: { skin: 'blocks', t: 4, o: 3, readout: 'live', allow: { add: false, remove: true, pack: false, unpack: true } },
        launch: 'Write 43 − 18. Say: "Omar wrote 30. Sofia wrote 35. Lina wrote 25. Who is right?"',
        steps: ['Vote, then ask how Omar got 30 (no ones to take from, so he wrote 0).', 'Show 43. Break a ten: point out the tens go from 4 to 3 and the ones from 3 to 13.', 'Take away 1 ten and 8 ones: 25. Sofia broke the ten but forgot to take it off the tens.'],
        talk: ['When you break a ten, what happens to the tens? To the ones?', 'Check with addition: 25 + 18 = ?'],
        listen: 'Listen for "one ten fewer, ten ones more". Students who say 30 stop at the ones; students who say 35 keep the ten they broke.' },
      's2d-zero': { title: '70 has no ones. Now what?', skill: 'sub-2d',
        demo: { skin: 'blocks', t: 7, readout: 'live', allow: { add: false, remove: true, pack: false, unpack: true } },
        launch: 'Write 70 − 26. Say: "Faisal says 56, because 6 take away 0 is 6. Is he right?"',
        steps: ['Show 7 rods. Ask where the ones are (there are none).', 'Break a rod: 6 tens and 10 ones. Still 70.', 'Take away 2 tens and 6 ones together: 44. Check: 44 + 26 = 70.'],
        talk: ['Why can we not take 0 from 6 instead?', 'What is 80 − 1? How did you know?'],
        listen: 'Listen for "break a ten to get ones". Students who say 56 swapped the digits in the ones.' },
      's2d-count': { title: 'Is the start a jump?', skill: 'sub-2d',
        demo: { skin: 'blocks', t: 4, o: 3, readout: 'live' },
        launch: 'Draw a number line from 35 to 45. Ask: "Count back 5 from 43. Where do you land?" Take answers: 38 or 39?',
        steps: ['Let a student hop a finger and count aloud. Watch whether "43" is said as a jump.', 'Draw each hop as an arc and count the arcs, not the numbers: 42, 41, 40, 39, 38.', 'Try 31 − 4 together, counting arcs.'],
        talk: ['Why is 43 not one of the jumps?', 'How could you check 43 − 5 = 38 with addition?'],
        listen: 'Listen for "count the jumps, not the start". Students who say 39 count the number they start on.' },
      's2d-line': { title: 'Which way do we jump?', skill: 'sub-2d',
        demo: { skin: 'blocks', t: 5, o: 2, readout: 'live', allow: { add: false, remove: true, pack: false, unpack: true } },
        launch: 'Draw an open number line. Write 52 − 27. Say: "Reem jumped back 20 to 32, then forward 7 to 39. Is she right?"',
        steps: ['Act it out: taking away means stepping back, for the tens and for the ones.', 'Redraw: 52, back 20 to 32, back 7 to 25.', 'Show 27 + 25 = 52 to check.'],
        talk: ['Why do both jumps go the same way?', 'When might we jump forward on purpose? (Counting up from 27.)'],
        listen: 'Listen for "both jumps go back to take away". Students who say 39 change direction for the ones.' },
      's2d-check': { title: 'Prove it with adding', skill: 'sub-2d',
        demo: { skin: 'blocks', t: 3, o: 7, readout: 'live' },
        launch: 'Write 61 − 24 = 43 on the board. Ask: "Is this right? How could we know without doing it again?"',
        steps: ['Show 43 + 24 on blocks or a line: 67, not 61. So 43 is wrong.', 'Find the right answer together: 37. Check: 37 + 24 = 61.', 'Write the pair: 61 − 24 = 37 and 37 + 24 = 61.'],
        talk: ['Why does adding the answer and the number taken away give the start?', 'Which addition checks 50 − 18 = 32?'],
        listen: 'Listen for "add it back and you get the start". Students who add the two given numbers are not yet using the inverse.' }
    },
    fb: {
      right: [S('Yes! ~ That\'s it.'), S('You got it!'), S('Well done!')],
      tryAgain: S('Not quite. ~ Have another try.'),
      onePlace: S('Try one place at a time.'),
      reveal: S('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: S('Not this time. ~ Here is the answer. ~ Next, ~ let\'s look at it together.'),
      showMe: S('Here is one way. ~ Take a look.'),
      slip: S('That looks like a small slip. ~ Here is the answer. ~ Let\'s try another one.'),
      reversed: S('Check which digit goes in each place.'), packOnes: S('You have 10 or more ones.'), packTens: S('You have 10 or more tens.'),
      checkH: S('Check your hundreds.'), checkT: S('Check your tens.'), checkO: S('Check your ones.'), zeroTens: S('The tens digit is zero.'), zeroOnes: S('The ones digit is zero.'),
      dialHint: S('Not quite. ~ Work through the tens, ~ then the ones.'),
      solveHint: S('Not quite. ~ A tool can help: ~ try the blocks or the number line.'),
      'hint_smaller-from-larger': S('Look at the ones. ~ Is there enough to take away, ~ or do you need to break a ten?'),
      'hint_no-break': S('Break a ten for more ones. ~ Then there is one ten fewer.'),
      'hint_across-zero': S('There are no ones to take from. ~ Break a ten first.'),
      'hint_count-start': S('Count the jumps, ~ not the number you start on.'),
      'hint_wrong-way': S('To take away, ~ every jump goes back.'),
      'hint_op-confusion': S('We are taking away. ~ The answer should be smaller than the first number.'),
      'hint_no-check': S('Add your answer and the number taken away. ~ Do you get back to the start?'),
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
      /* 1. challenge: a Riyadh Metro train, before any teaching */
      { key: 'challenge', screens: [
        { kind: 'choose', predict: true, fig: { html: shop([['🚇', 52, 'on the train'], ['🚶', 27, 'get off']]) },
          say: T('A Riyadh Metro train has 52 people. ~ At Olaya, 27 get off. ~~ About how many are still on?'),
          choices: ['fewer than 20', 'between 20 and 30', 'more than 70'], after: T('Let\'s find out exactly.') }
      ] },
      /* 2. explore: take 27 away from 52 with blocks that can be broken */
      { key: 'explore', screens: [
        { kind: 'explore', bt: { skin: 'blocks', t: 5, o: 2, readout: 'live', allow: { add: false, remove: true, pack: false, unpack: true } },
          say: T('Here are the 52 people as blocks. ~ Take away 27: ~ 2 tens and 7 ones. ~ What if there are not enough ones?'),
          goal: function (st) { return st.total === 25; }, goalSay: T('You broke a ten for more ones! ~ 52 − 27 = 25. ~ 25 people are still on.') }
      ] },
      /* 3. predict and discover */
      { key: 'discover', screens: [
        { kind: 'solve', ev: 'visual', op: '-', a: 52, b: 27, ans: 25, data: { a: 52, b: 27 }, tools: ['line'], ask: false, claim: 'break', detect: detectSub(52, 27),
          say: T('Now the number line. ~ Start at 52. ~ Jump back 27: ~ tens, then ones.') },
        { kind: 'talk', fig: { html: '<div class="ad-ways"><div><b>Count back</b>52 − 20 = 32<br>32 − 7 = 25</div><div><b>Count up</b>27 → 30 → 50 → 52<br>3 + 20 + 2 = 25</div><div><b>Take 30, give 3 back</b>52 − 30 = 22<br>22 + 3 = 25</div></div>' },
          say: T('Three children worked out 52 − 27. ~ One counted back. ~ One counted up from 27. ~ One took 30, then gave 3 back. ~ All got 25.') },
        { kind: 'choose', ev: 'visual', claim: 'check', fig: { html: words2('52 − 27 = 25') }, say: T('How can Lina check that 52 − 27 = 25?'),
          choices: ['25 + 27', '52 + 27', '25 − 27'], ans: 0, hint: T('Which one gets back to 52?'), right: T('Yes! ~ 25 + 27 = 52, ~ back to the start.'), note: 'To check a subtraction, [add|subtract|double] the answer and the number taken away.' },
        { kind: 'choose', ev: 'visual', claim: 'explain', fig: { html: lineSVG(27, [3, 20, 2], { ends: true, alt: 'Counting up from 27 to 52' }) }, say: T('Always, sometimes, or never? ~ Counting up from 27 to 52 gives the same answer as 52 − 27.'),
          choices: ['Always', 'Sometimes', 'Never'], ans: 0, hint: T('Add the jumps. ~ Is it 25?'), right: T('Always! ~ The gap from 27 to 52 is 25, ~ whichever way you go.'), note: 'Counting up from the smaller number gives [the same answer|a bigger answer|a smaller answer].' }
      ] },
      /* 4. interactive notes */
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'build', claim: 'break', bt: { skin: 'blocks', t: 4, o: 5, readout: 'live', allow: { add: false, remove: true, pack: false, unpack: true } }, target: 27, data: { calc: [45, '-', 18] },
          say: T('This is 45. ~ Take away 18: ~ 1 ten and 8 ones.'), diag: function (st) { return st.o < 8 && st.total > 27 ? T('Not enough ones? ~ Break a ten.') : null; },
          done: T('45 − 18 = 27.'), note: 'When there are not enough ones, [break a ten|take the small digit from the big one|write 0].' },
        { kind: 'choose', claim: 'line', fig: { html: lineSVG(45, [-10, -8], { mid: true, ends: true, alt: 'Jumps back from 45 to 27' }) }, say: T('On a number line, ~ which way do we jump to take away?'),
          choices: ['Back, to smaller numbers', 'Forward, to bigger numbers'], ans: 0, hint: T('Is 27 smaller or bigger than 45?'), right: T('Yes! ~ Every jump goes back.'), note: 'To take away on a number line, every jump goes [back|forward|up].' },
        { kind: 'mynotes', ev: null, say: T('Now write your notes. ~ Tap the missing word in each one.') }
      ] },
      /* 5. guided reasoning */
      { key: 'guided', groups: ['model', 'line', 'mistake', 'twoways'], bank: [
        { group: 'model', dim: 'procedure', claim: 'break', screens: [{ kind: 'solve', ev: 'guided', op: '-', a: 63, b: 28, ans: 35, data: { a: 63, b: 28 }, tools: ['blocks'], ask: false, detect: detectSub(63, 28), say: T('Use the blocks. ~ What is 63 − 28?') }] },
        { group: 'model', dim: 'procedure', claim: 'break', screens: [{ kind: 'solve', ev: 'guided', op: '-', a: 81, b: 46, ans: 35, data: { a: 81, b: 46 }, tools: ['blocks'], ask: false, detect: detectSub(81, 46), say: T('Use the blocks. ~ What is 81 − 46?') }] },
        { group: 'line', dim: 'procedure', claim: 'line', screens: [{ kind: 'solve', ev: 'guided', op: '-', a: 75, b: 38, ans: 37, data: { a: 75, b: 38 }, tools: ['line'], ask: false, detect: detectSub(75, 38), say: T('Use the number line. ~ Jump back tens, then ones. ~ What is 75 − 38?') }] },
        { group: 'line', dim: 'procedure', claim: 'line', screens: [{ kind: 'solve', ev: 'guided', op: '-', a: 92, b: 57, ans: 35, data: { a: 92, b: 57 }, tools: ['line'], ask: false, detect: detectSub(92, 57), say: T('Use the number line. ~ Jump back tens, then ones. ~ What is 92 − 57?') }] },
        { group: 'mistake', dim: 'concept', claim: 'break', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: words2('52 − 27') }, say: T('Omar says 52 − 27 = 35. ~ Lina says 25. ~~ Who is right?'), choices: ['Omar', 'Lina', 'Neither'], ans: 1, data: { n: 25, wrongN: 35 },
            hint: T('Check with addition. ~ Which one plus 27 makes 52?'), right: T('Lina is right. ~ 25 + 27 = 52.') },
          { kind: 'choose', ev: 'guided', fig: { html: words2('52 − 27') }, say: T('What should Omar do with the ones?'), choices: ['Break a ten first', 'Take 2 from 7', 'Write 0'], ans: 0,
            hint: T('2 ones is not enough to take 7.'), right: T('Yes! ~ Break a ten: ~ 4 tens and 12 ones. ~ Then take away.') }
        ] },
        { group: 'mistake', dim: 'concept', claim: 'line', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: lineSVG(31, [-1, -1, -1, -1], { end: '?', alt: 'Four jumps back from 31' }) }, say: T('Yousef counts back 4 from 31: ~ 31, 30, 29, 28. ~ Reem says 27. ~~ Who is right?'), choices: ['Yousef', 'Reem', 'Neither'], ans: 1, data: { n: 27, wrongN: 28 },
            hint: T('Count the jumps on the line.'), right: T('Reem is right. ~ There are 4 jumps: ~ 30, 29, 28, 27.') },
          { kind: 'choose', ev: 'guided', say: T('What did Yousef do?'), choices: ['He counted 31 as a jump', 'He jumped forward', 'He added 4'], ans: 0,
            hint: T('What was the first number he said?'), right: T('Yes! ~ The start is not a jump.') }
        ] },
        { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
          { kind: 'solve', ev: 'guided', op: '-', a: 62, b: 29, ans: 33, data: { a: 62, b: 29 }, switch: true, plainSay: T('What is 62 − 29?'), detect: detectSub(62, 29), say: T('Solve 62 − 29. ~ Then show it a second, different way.') }
        ] },
        { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: '<div class="ad-ways"><div><b>Ji-woo</b>71 − 30 = 41<br>41 − 4 = 37</div><div><b>Arjun</b>34 → 40 → 70 → 71<br>6 + 30 + 1 = 37</div></div>' },
            say: T('Ji-woo counts back. ~ Arjun counts up from 34. ~ Both work out 71 − 34. ~~ Who is right?'), choices: ['Both of them', 'Only Ji-woo', 'Only Arjun'], ans: 0,
            hint: T('Did they both get the same number?'), right: T('Both! ~ Back from 71, ~ or up from 34, ~ the gap is 37.') }
        ] }
      ] },
      /* 6. on my own: five kinds; a miss brings a follow-up, a lesson and a fresh try */
      { key: 'own', ev: 'independent', adaptive: true, groups: ['nobreak', 'break', 'line', 'check', 'twoways'], bank: [
        solve(68, 24, 'nobreak'), solve(79, 43, 'nobreak'), solve(57, 34, 'nobreak'), solve(96, 61, 'nobreak'), support(86, 52, 'nobreak'), microOp(),
        solve(53, 27, 'break'), solve(61, 24, 'break'), solve(72, 38, 'break'), solve(84, 47, 'break'), solve(70, 26, 'break'), solve(90, 43, 'break'), support(63, 29, 'break'), microBreak(), microNoBreak(), microZero(),
        lineLand(74, [-20, -6], 'Start at 74. ~ Jump back 20, ~ then back 6. ~ Where do you land?'), lineLand(43, [-1, -1, -1, -1, -1], 'Count back 5 from 43. ~ Where do you land?'), lineLand(91, [-30, -4], 'Start at 91. ~ Jump back 30, ~ then back 4. ~ Where do you land?'), lineWhich(65, 28, 1), lineWhich(83, 46, 2),
        lineLand(58, [-20, -3], 'Jump back 20 to 38, ~ then back 3. ~ Where do you land?', true), microCountStart(), microWrongWay(),
        checkWhich(61, 24, 0), checkWhich(50, 18, 1), checkFriend('Faisal', 54, 28, 34, 0), checkFriend('Amara', 80, 37, 57, 1), checkWhy('Arjun', 63, 28, 2),
        checkWhich(45, 18, 2, true), microCheck(),
        flexUp(52, 26), flexUp(73, 36), flexComp('Daniel', 62, 29, 1), flexComp('Sofia', 81, 48, 2), flexLine(64, 37, 0), flexSupport(71, 46), microTwoWays()
      ] },
      /* 7. transfer: new kinds of task in new settings (compare: how many more; missing part: how many are still needed) */
      { key: 'transfer', ev: 'transfer', groups: ['compare', 'missing'], bank: [
        story('compare', 63, 47, 'Sports Day at school. ~ The Falcons scored 63 points. ~ The Oryx scored 47. ~~ How many more did the Falcons score?', shop([['🦅', 63, 'Falcons'], ['🦌', 47, 'Oryx']])),
        story('compare', 81, 46, 'A school in Nairobi planted 81 trees. ~ A school in Lima planted 46. ~~ How many more did Nairobi plant?', shop([['🌳', 81, 'Nairobi'], ['🌳', 46, 'Lima']])),
        missing(70, 38, 'Noura has 38 stamps. ~ The class reward needs 70. ~~ How many more stamps does she need?', shop([['⭐', 38, 'stamps now'], ['🎁', 70, 'for the reward']])),
        missing(72, 46, 'A London bus has 72 seats. ~ 46 people sit down. ~~ How many seats are still empty?', shop([['🚌', 72, 'seats'], ['🧍', 46, 'people sitting']]))
      ] }
    ]
  });
})();
