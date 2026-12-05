/* Module: Counting in jumps (pv-skip, Grade 2, 2.NBT.2). Comes after pv-bundle.
   Count within 1000 and skip-count by 5s, 10s and 100s, forward and back, from any number, seeing the pattern in the
   digits. Tools: base-ten blocks linked to a number line (10 tens make a new hundred), the open number line (G23Line:
   jumps of 100, 10 and 1, recorded as evidence), a hundred-chart window and still "jump strips".
   The detective separates: losing track of the hundreds when crossing a hundred (380, 390, 300), writing the next ten
   after 390 as 3100, thinking skip-counting by 10 only works from multiples of 10 (47, 57, 60), using the wrong jump
   size (counting on by ones or tens when the pattern goes up by 5 or 100) and going the wrong way when counting back.
   Contexts: rows of palm trees on a date farm near Riyadh and the Riyadh Metro; a bus in Cairo, a running track in
   Nairobi and a ruler in a classroom in Lisbon.
   Every answer is computed from the problem's own numbers and re-derived by g23/tools/validate.js. */
(function () {
  var S = G23.S;
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function words(n) {
    if (n >= 1000) { var th = Math.floor(n / 1000), rest = n % 1000; return words(th) + ' thousand' + (rest ? ' ' + words(rest) : ''); }
    var h = Math.floor(n / 100), r = n % 100, out = [];
    if (h) out.push(NUM[h] + ' hundred');
    if (r) out.push(r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : ''));
    return out.join(' ') || 'zero';
  }
  function sp(c) { return c.replace(/\+(\d)/g, 'plus $1').replace(/−(\d)/g, 'minus $1').replace(/\+/g, ' plus ').replace(/−/g, ' minus ').replace(/\d{1,3}(?:,\d{3})+|\d+/g, function (m) { return words(+m.replace(/,/g, '')); }).replace(/ {2,}/g, ' ').replace(/ ([.,?!])/g, '$1'); }
  function Q(c, s) { var t = s || sp(c); return t === c ? S(c) : S(c, t); }
  function dig(n) { return { h: Math.floor(n / 100), t: Math.floor(n / 10) % 10, o: n % 10 }; }
  function places(n) { return n >= 100 ? ['h', 't', 'o'] : ['t', 'o']; }
  function blocks(extra) { var o = { skin: 'blocks' }; for (var j in extra) o[j] = extra[j]; return o; }
  function rot(list, k) { k = k % list.length; return list.slice(k).concat(list.slice(0, k)); }
  function list(seq) { return seq.join(', '); }
  function jumpName(step) { return { 5: 'fives', 10: 'tens', 100: 'hundreds' }[Math.abs(step)]; }

  /* ---------- pictures ---------- */
  // a jump strip: numbers in boxes with a hop between each; '?' for the unknown; labels optional
  function strip(seq, step, showJump) {
    var box = 'display:inline-flex;align-items:center;justify-content:center;min-width:76px;height:62px;padding:0 8px;border:3px solid var(--nav);border-radius:14px;background:#fff;font-weight:900;font-size:30px;line-height:1';
    var out = '<div role="img" aria-label="Counting ' + (step < 0 ? 'back' : 'on') + '" style="display:flex;align-items:flex-end;justify-content:center;flex-wrap:wrap;gap:2px;padding:10px 4px;background:var(--paper);border:2px solid var(--line);border-radius:16px">';
    seq.forEach(function (v, i) {
      if (i) out += '<span style="display:inline-flex;flex-direction:column;align-items:center;margin:0 2px;color:' + (step < 0 ? '#B3261E' : '#1F7A45') + ';font-weight:900"><small style="font-size:17px;visibility:' + (showJump ? 'visible' : 'hidden') + '">' + (step < 0 ? '−' : '+') + Math.abs(step) + '</small><span style="font-size:24px;line-height:1">' + (step < 0 ? '↶' : '↷') + '</span></span>';
      out += v == null ? '<span style="' + box + ';border-style:dashed;color:var(--accent-d)">?</span>' : '<span style="' + box + '">' + v + '</span>';
    });
    return out + '</div>';
  }
  // a window of the hundred chart (10 columns), with some numbers marked and one '?'
  function chart(from, rows, marks, q) {
    var td = 'width:48px;height:42px;text-align:center;border:1px solid #D8D2C2;font-weight:800;font-size:19px;line-height:1';
    var out = '<table role="img" aria-label="Part of a hundred chart" style="border-collapse:collapse;margin:0 auto;background:#fff">';
    for (var r = 0; r < rows; r++) {
      out += '<tr>';
      for (var c = 0; c < 10; c++) { var v = from + r * 10 + c, on = marks.indexOf(v) >= 0, isQ = v === q; out += '<td style="' + td + ';background:' + (isQ ? '#FFE9B8' : on ? '#CFE8D8' : '#fff') + (isQ ? ';color:var(--accent-d)' : '') + '">' + (isQ ? '?' : v) + '</td>'; }
      out += '</tr>';
    }
    return out + '</table>';
  }
  // a number line from lo to hi with a tick every step, labelled only at the ends, and a box at one tick
  function line(lo, step, k, labelMid) {
    var hi = lo + 10 * step, out = '<div role="img" aria-label="A number line from ' + lo + ' to ' + hi + '" style="position:relative;height:110px;margin:0 30px">';
    out += '<div style="position:absolute;left:0;right:0;top:56px;height:4px;background:var(--nav);border-radius:2px"></div>';
    for (var i = 0; i <= 10; i++) {
      var x = i * 10, lab = i === 0 || i === 10 || (labelMid && i === 5) ? String(lo + i * step) : '';
      out += '<div style="position:absolute;left:' + x + '%;top:' + (i % 5 ? 46 : 40) + 'px;width:3px;height:' + (i % 5 ? 24 : 36) + 'px;margin-left:-1px;background:var(--nav)"></div>';
      if (lab) out += '<div style="position:absolute;left:' + x + '%;top:80px;transform:translateX(-50%);font-weight:900;font-size:20px;line-height:1">' + lab + '</div>';
      if (i === k) out += '<div style="position:absolute;left:' + x + '%;top:0;transform:translateX(-50%);min-width:54px;height:36px;border:3px dashed var(--accent-d);border-radius:10px;background:#FFF3D6;color:var(--accent-d);font-weight:900;font-size:24px;line-height:30px;text-align:center">?</div>';
    }
    return out + '</div>';
  }
  function big(t) { return '<p class="pv-words">' + t + '</p>'; }

  /* ---------- the misconception detective ---------- */
  function next(seq, step) { return seq[seq.length - 1] + step; }
  function resetOf(prev, step) { return Math.floor(prev / 100) * 100 + (((prev % 100) + step) % 100 + 100) % 100; }  // 390 + 10 -> 300; 500 − 10 -> 590
  function joinOf(prev, step) { return String(Math.floor(prev / 100)) + String((prev % 100) + step); }               // 390 + 10 -> "3100"
  function crosses(prev, step) { return Math.floor(prev / 100) !== Math.floor((prev + step) / 100); }
  function detectSeq(seq, step) {
    var prev = seq[seq.length - 1], ans = prev + step, dir = step > 0 ? 1 : -1;
    return function (v) {
      if (v === ans) return [];
      if (v === prev - step) return ['direction'];
      if (crosses(prev, step) && v === resetOf(prev, step)) return ['cross-reset'];
      if (crosses(prev, step) && String(v) === joinOf(prev, step)) return ['cross-join'];
      if (Math.abs(step) === 10 && prev % 10 !== 0 && (v === Math.ceil((prev + 1) / 10) * 10 || v === Math.floor((prev - 1) / 10) * 10) && Math.abs(v - prev) < 10) return ['round-only'];
      if (v === prev + dir || (Math.abs(step) !== 10 && v === prev + 10 * dir) || (Math.abs(step) !== 100 && v === prev + 100 * dir)) return ['jump-size'];
      if (v === prev || Math.abs(v - ans) === 1) return ['slip'];
      return ['count-error'];
    };
  }

  /* ---------- guided ---------- */
  function guidedLine(a, b, claim) {
    var jump = b >= 100 ? 100 : 10, n = b / jump;
    return { group: 'line', dim: 'flexible', claim: claim, screens: [
      { kind: 'solve', ev: 'guided', a: a, b: b, ans: a + b, data: { a: a, b: b }, tools: ['line', 'blocks'], switch: true,
        plainSay: Q('Start at ' + a + '. ~ Jump forward ' + n + ' ' + jumpName(jump) + '. ~ Where do you land?'),
        say: Q('Start at ' + a + '. ~ Jump forward ' + n + ' ' + jumpName(jump) + ' on the number line. ~ Then check with the blocks.'),
        done: Q('Yes! ~ ' + n + ' jumps of ' + jump + ' from ' + a + ' is ' + (a + b) + '.') }
    ] };
  }
  function guidedMistake(right, wrong, seq, step, bad, type) {
    var ans = next(seq, step), shown = seq.concat([bad]);
    var decide = {
      reset: ['What should ' + wrong + ' say after ' + seq[seq.length - 1] + '?', ['Make a new hundred: ' + ans, 'Go back to ' + bad, 'Start again'], Q('After 9 tens, ~ 10 tens make a new hundred.')],
      round: ['What stays the same when we count by tens?', ['The ones digit', 'The tens digit', 'Nothing stays the same'], Q('Look at 47 and 57. ~ Which digit did not change?')],
      join: ['How many digits does the number after ' + seq[seq.length - 1] + ' have?', ['3 digits', '4 digits'], Q('Is ' + bad + ' more than 1,000?')]
    }[type];
    return { group: 'mistake', dim: 'concept', claim: type === 'round' ? 'fromany' : 'cross', screens: [
      { kind: 'choose', ev: 'guided', fig: { html: strip(shown, step, false) },
        say: Q(wrong + ' counts by ' + jumpName(step) + ': ~ ' + list(shown) + '. ~ ' + right + ' says ' + ans + ' comes next. ~~ Who is right?'),
        choices: [right, wrong, 'Neither'], ans: 0, data: { n: ans, wrongN: bad },
        hint: Q('Add ' + step + ' to ' + seq[seq.length - 1] + ' on the number line in your head.'), right: Q('Yes! ~ ' + seq[seq.length - 1] + ' and ' + step + ' more is ' + ans + '.') },
      { kind: 'choose', ev: 'guided', fig: { html: strip(seq.concat([ans]), step, true) }, say: Q(decide[0]), choices: decide[1], ans: 0, hint: decide[2], right: Q('Yes! ~ Now ' + wrong + ' can count on: ~ ' + list(seq.concat([ans])) + '.') }
    ] };
  }
  function guidedFill(seq, gap, step) { // what is the jump? then the missing number
    var ans = seq[gap - 1] + step, shown = seq.slice(); shown.splice(gap, 0, null);
    var jumps = ['+5', '+10', '+100'];
    return { group: 'fill', dim: 'procedure', claim: step === 5 ? 'by5' : step === 100 ? 'by100' : 'fromany', screens: [
      { kind: 'choose', ev: 'guided', big: true, fig: { html: strip(shown, step, false) }, say: Q('What is the jump each time?'), choices: jumps, ans: jumps.indexOf('+' + step),
        hint: Q('How far is it from ' + seq[0] + ' to ' + seq[1] + '?'), right: Q('Yes! ~ Each jump is ' + step + '.') },
      { kind: 'dial', ev: 'guided', fig: { html: strip(shown, step, true) }, say: Q('What number is missing?'), ans: ans, data: { calc: [seq[gap - 1], '+', step] }, dial: { places: places(ans) },
        done: Q('Yes! ~ ' + list(seq.slice(0, gap).concat([ans], seq.slice(gap))) + '.') }
    ] };
  }

  /* ---------- on my own ---------- */
  function ownCross(seq, step, k, support) { // what comes next, across a hundred
    var prev = seq[seq.length - 1], ans = prev + step, ch = rot([String(ans), String(resetOf(prev, step)), joinOf(prev, step)], k), d = dig(prev);
    return { group: 'cross', dim: 'procedure', claim: 'cross', support: !!support, kind: 'choose', big: true, choices: ch, ans: ch.indexOf(String(ans)), data: { value: ans },
      fig: support ? { bt: blocks({ h: d.h, t: d.t, o: d.o, chart: true, readout: 'digits' }) } : { html: strip(seq.concat([null]), step, true) },
      say: support ? Q('Here is ' + prev + '. ~ Count on by ' + jumpName(step) + '. ~ What comes next?') : Q('Count by ' + jumpName(step) + ': ~ ' + list(seq) + '. ~ What comes next?'),
      detect: function (i) { return ch[i] === String(resetOf(prev, step)) ? ['cross-reset'] : ['cross-join']; } };
  }
  function ownSeq(group, claim, seq, step, support, helpFig) { // next number on dials
    var ans = next(seq, step);
    return { group: group, dim: 'procedure', claim: claim, support: !!support, kind: 'dial', ans: ans, data: { calc: [seq[seq.length - 1], step > 0 ? '+' : '-', Math.abs(step)] }, dial: { places: places(Math.max(ans, seq[0])) },
      detect: detectSeq(seq, step), fig: support && helpFig ? helpFig : { html: strip(seq.concat([null]), step, !!support) },
      say: support ? Q('Use the picture. ~ ' + (step < 0 ? 'Count back' : 'Count on') + ' by ' + jumpName(step) + ': ~ ' + list(seq) + '. ~ What comes next?') : Q((step < 0 ? 'Count back' : 'Count') + ' by ' + jumpName(step) + ': ~ ' + list(seq) + '. ~ What comes next?') };
  }

  /* ---------- more than one way (the Flexible dimension): a count by jumps is also an addition ---------- */
  // two screens, both scored: count on by jumps, then show the same count a second way as one addition
  function addChoices(prev, total, k) { var alts = total % 100 === 0 ? [total / 100, total / 10] : total % 10 === 0 ? [total / 10, total * 10] : [total * 10, total + 10]; return rot([prev + ' + ' + total].concat(alts.map(function (x) { return prev + ' + ' + x; })), k); }
  function flexAdd(seq, step, k) { // next in the count, then the matching addition
    var prev = seq[seq.length - 1], ans = prev + step, ch = addChoices(prev, step, k);
    return { group: 'twoways', dim: 'flexible', claim: 'twoways', screens: [
      { kind: 'dial', ans: ans, data: { calc: [prev, '+', step] }, dial: { places: places(ans) }, detect: detectSeq(seq, step), fig: { html: strip(seq.concat([null]), step, false) },
        say: Q('Count by ' + jumpName(step) + ': ~ ' + list(seq) + '. ~ What comes next?') },
      { kind: 'choose', big: true, fig: { html: strip(seq.concat([ans]), step, false) }, choices: ch, ans: ch.indexOf(prev + ' + ' + step),
        detect: function (i) { return i === ch.indexOf(prev + ' + ' + step) ? [] : ['jump-size']; },
        say: Q('Show the last jump a second way. ~ Which addition takes ' + prev + ' to ' + ans + '?'), right: Q('Yes! ~ ' + prev + ' + ' + step + ' = ' + ans + '. ~ Counting on by ' + jumpName(step) + ' adds ' + step + ' each time.') }
    ] };
  }
  function flexJumps(a, n, step, k) { // land after n jumps, then the same count as one addition
    var b = n * step, ans = a + b, ch = addChoices(a, b, k), seq = [a]; for (var i = 1; i <= n; i++) seq.push(i === n ? null : a + i * step);
    return { group: 'twoways', dim: 'flexible', claim: 'twoways', screens: [
      { kind: 'dial', ans: ans, data: { calc: [a, '+', b] }, dial: { places: places(ans) }, fig: { html: strip(seq, step, true) },
        detect: function (v) { if (v === ans) return []; if (v === a + n || v === a + n * (step === 100 ? 10 : 100)) return ['jump-size']; if (v === a - b) return ['direction']; if (crosses(a, b) && v === ans - 100) return ['cross-reset']; return Math.abs(v - ans) === 1 ? ['slip'] : ['count-error']; },
        say: Q('Start at ' + a + '. ~ Jump on ' + n + ' ' + jumpName(step) + '. ~ Where do you land?') },
      { kind: 'choose', big: true, fig: { html: strip(seq.slice(0, n).concat([ans]), step, true) }, choices: ch, ans: ch.indexOf(a + ' + ' + b),
        detect: function (i) { return i === ch.indexOf(a + ' + ' + b) ? [] : ['jump-size']; },
        say: Q('Show the same ' + n + ' jumps a second way. ~ Which one addition is it?'), right: Q('Yes! ~ ' + n + ' jumps of ' + step + ' is ' + b + '. ~ ' + a + ' + ' + b + ' = ' + ans + '.') }
    ] };
  }
  function flexSupport(seq, step) {
    var prev = seq[seq.length - 1], ans = prev + step;
    return { group: 'twoways', dim: 'flexible', claim: 'twoways', support: true, kind: 'dial', ans: ans, data: { calc: [prev, '+', step] }, dial: { places: places(ans) }, detect: detectSeq(seq, step),
      fig: { html: strip(seq.concat([null]), step, true) }, say: Q('Each jump is + ' + step + '. ~ What is ' + prev + ' + ' + step + '?') };
  }
  function microTwoWays() {
    return { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: { html: strip([134, 144, 154, 164], 10, true) }, say: Q('Counting by tens is adding 10 each time. ~ 134, 144, 154, 164. ~ 3 jumps of 10 is 30, ~ so 134 + 30 = 164 too.') },
      { kind: 'choose', big: true, fig: { html: strip([210, 220, 230, 240], 10, true) }, say: Q('3 jumps of 10 from 210. ~ Which addition is the same?'), choices: ['210 + 30', '210 + 3', '210 + 300'], ans: 0,
        detect: function (i) { return i === 0 ? [] : ['jump-size']; }, hint: Q('Each jump is 10. ~ What are 3 tens?'), right: Q('Yes! ~ 210 + 30 = 240.') }
    ] };
  }

  /* ---------- micro-lessons ---------- */
  function microCross() {
    return { group: 'cross', dim: 'concept', support: true, micro: true, microFor: ['cross-reset', 'cross-join'], screens: [
      { kind: 'talk', fig: { bt: blocks({ h: 3, t: 9, chart: true, readout: 'live' }) }, say: Q('Here is 390. ~ One more ten makes 10 tens. ~ 10 tens make a new hundred. ~ So after 390 comes 400, ~ not 300, ~ and not 3100.') },
      { kind: 'build', bt: blocks({ h: 3, t: 9, readout: 'digits', allow: { add: ['t'], remove: false, pack: ['t'], unpack: false } }), target: 400, say: Q('Add a ten to 390. ~ Then trade 10 tens for a hundred.'),
        diag: function (st) { return st.t >= 10 ? TRADE : ADDTEN; }, done: Q('390, ~ 400! ~ A new hundred.') }
    ] };
  }
  var TRADE = Q('Now you have 10 tens. ~ Trade them for a hundred.'), ADDTEN = Q('Tap plus on the tens.');
  function microRound() {
    return { group: 'fromany', dim: 'concept', support: true, micro: true, microFor: ['round-only', 'count-error'], screens: [
      { kind: 'talk', fig: { html: chart(21, 4, [23, 33, 43, 53], null) }, say: Q('We can count by tens from any number. ~ Start at 23 ~ and jump down the chart: ~ 33, 43, 53. ~ The ones digit stays 3.') },
      { kind: 'dial', fig: { html: chart(31, 4, [36, 46, 56], 66) }, say: Q('Count by tens: ~ 36, 46, 56. ~ What comes next?'), ans: 66, data: { calc: [56, '+', 10] }, dial: { places: ['t', 'o'] },
        done: Q('Yes! ~ The ones digit stayed 6.') }
    ] };
  }
  function microFives() {
    return { group: 'by5', dim: 'concept', support: true, micro: true, microFor: ['jump-size'], screens: [
      { kind: 'talk', fig: { html: strip([75, 80, 85, 90, 95, 100], 5, true) }, say: Q('Each jump is 5. ~ 75, 80, 85, 90, 95, 100. ~ The ones digit goes 5, 0, 5, 0. ~ After 95 comes 100.') },
      { kind: 'dial', fig: { html: strip([140, 145, 150, null], 5, true) }, say: Q('Count by fives: ~ 140, 145, 150. ~ What comes next?'), ans: 155, data: { calc: [150, '+', 5] }, done: Q('Yes! ~ 155.') }
    ] };
  }
  function microHundreds() {
    return { group: 'by100', dim: 'concept', support: true, micro: true, screens: [
      { kind: 'talk', fig: { bt: blocks({ h: 2, t: 4, o: 6, chart: true, readout: 'live' }) }, say: Q('Here is 246. ~ Counting by hundreds adds one flat each time. ~ 246, 346, 446. ~ Only the hundreds digit changes.') },
      { kind: 'build', bt: blocks({ h: 2, t: 4, o: 6, readout: 'digits', allow: { add: ['h'], remove: ['h'], pack: false, unpack: false } }), target: 446, say: Q('Count on 2 hundreds from 246.'), done: Q('446! ~ The tens and ones did not change.') }
    ] };
  }
  function microBack() {
    return { group: 'back', dim: 'concept', support: true, micro: true, microFor: ['direction'], screens: [
      { kind: 'talk', fig: { html: strip([340, 330, 320, 310, 300], -10, true) }, say: Q('Counting back makes the numbers smaller. ~ Each jump takes away 10: ~ 340, 330, 320, 310, 300.') },
      { kind: 'dial', fig: { html: strip([280, 270, 260, null], -10, true) }, say: Q('Count back by tens: ~ 280, 270, 260. ~ What comes next?'), ans: 250, data: { calc: [260, '-', 10] }, done: Q('Yes! ~ 250 is 10 less than 260.') }
    ] };
  }

  /* ---------- transfer ---------- */
  function transferLine(place, unit, lo, step, k, mid) {
    var ans = lo + k * step;
    return { group: 'line', claim: 'apply', kind: 'dial', ans: ans, data: { calc: [lo, '+', k * step] }, dial: { places: places(ans) }, fig: { html: line(lo, step, k, mid) },
      detect: function (v) { return v === lo + k ? ['jump-size'] : Math.abs(v - ans) === step ? ['slip'] : ['count-error']; },
      say: Q(place + ' has a mark every ' + step + ' ' + unit + '. ~ What number goes in the box?'), reveal: Q('It is ' + ans + '. ~ Each mark is ' + step + ' more.') };
  }
  function transferStory(say, start, step, times, fig) {
    var ans = start + step * times, seq = [start]; for (var i = 1; i < times; i++) seq.push(start + step * i);
    var det = detectSeq(seq, step);
    return { group: 'story', claim: 'apply', kind: 'dial', ans: ans, data: { calc: [start, '+', step * times] }, dial: { places: places(ans) }, fig: { html: fig },
      detect: function (v) { return v === start + step * (times - 1) ? ['count-error'] : det(v); }, say: Q(say), reveal: Q('It is ' + ans + '.') };
  }
  function shop(items) { return '<div class="pv-shop">' + items.map(function (x) { return '<div><span class="pv-ico">' + x[0] + '</span><b>' + x[1] + '</b>' + x[2] + '</div>'; }).join('') + '</div>'; }

  G23.module({
    id: 'pv-skip', title: 'Counting in jumps', grade: '2', strand: 'Place value', icon: '🦘', retainGroups: ['cross', 'fromany', 'back'],
    claims: {
      'cross': 'Counts on by tens across a hundred (380, 390, 400)',
      'fromany': 'Counts by tens from any number (47, 57, 67)',
      'by5': 'Counts by fives, including across a hundred',
      'by100': 'Counts by hundreds from any number',
      'back': 'Counts back by tens and fives, including across a hundred',
      'apply': 'Uses jumps to read number lines and solve stories',
      'twoways': 'Shows the same count two ways: as jumps on a strip and as one addition'
    },
    misconceptions: {
      'cross-reset': { label: 'Loses track of the hundreds when crossing a hundred (380, 390, 300)', foundational: true, warmup: 'pvs-cross' },
      'cross-join': { label: 'Writes the next ten after 390 as 3100', foundational: true, warmup: 'pvs-cross' },
      'round-only': { label: 'Thinks counting by tens only works from 10, 20, 30 … (47, 57, 60)', warmup: 'pvs-any' },
      'jump-size': { label: 'Loses the jump size (counts on by ones or tens when the pattern goes up by 5 or 100)', warmup: 'pvs-any' },
      'direction': { label: 'Counts on when the pattern counts back' },
      'count-error': { label: 'Counting errors, no clear pattern yet' }
    },
    probes: {
      'cross-reset': { confirm: [1], alt: { 2: 'cross-join' },
        screen: { kind: 'choose', say: Q('Quick question. ~ Count by tens: ~ 280, 290. ~ What comes next?'), choices: ['300', '200', '2100'], ans: 0 } },
      'cross-join': { confirm: [1], alt: { 2: 'cross-reset' },
        screen: { kind: 'choose', say: Q('Quick question. ~ Count by tens: ~ 480, 490. ~ What comes next?'), choices: ['500', '4100', '400'], ans: 0 } },
      'round-only': { confirm: [1],
        screen: { kind: 'choose', say: Q('Quick question. ~ Can we count by tens starting at 23?'), choices: ['Yes: 23, 33, 43', 'No: only from 20, 30, 40'], ans: 0 } },
      'jump-size': { confirm: [1, 2],
        screen: { kind: 'choose', say: Q('Quick question. ~ 45, 50, 55. ~ How big is each jump?'), choices: ['5', '1', '10'], ans: 0 } },
      'direction': { confirm: [0],
        screen: { kind: 'choose', say: Q('Quick question. ~ 430, 420, 410. ~ Are the numbers getting bigger or smaller?'), choices: ['Bigger', 'Smaller'], ans: 1 } }
    },
    warmups: {
      'pvs-cross': { title: 'What comes after 390?', skill: 'pv-skip',
        demo: { skin: 'blocks', h: 3, t: 8, readout: 'live', links: ['line'], allow: { add: ['t'], remove: ['t'], pack: ['t'], unpack: ['h'] } },
        launch: 'Count by tens together from 350. Stop at 390 and ask: "Daniel says 300 comes next. Omar says 3100. What do you say?"',
        steps: ['Show 380 with blocks. Add a ten (390), then another: 10 tens.', 'Trade the 10 tens for a hundred. Point to the chart: 4 hundreds, 0 tens.', 'Count on past 400 together, then count back across it: 410, 400, 390.'],
        talk: ['Why is 300 not right? Is it more or less than 390?', 'How many digits does the number after 390 have?'],
        listen: 'Listen for "10 tens make a new hundred". Students who say 300 lose the hundreds; students who say 3100 are joining 39 and 10.' },
      'pvs-any': { title: 'Counting by tens from 47', skill: 'pv-skip',
        demo: { skin: 'blocks', t: 4, o: 7, readout: 'live', links: ['line'], allow: { add: ['t'], remove: ['t'], pack: false, unpack: false } },
        launch: 'Write 47, 57, ___. Ask: "Reem wrote 60 next. Is she right?"',
        steps: ['Add one rod at a time and read the total: 57, 67, 77.', 'Circle the ones digit in each number: it stays 7.', 'Try counting by fives from 35 and by hundreds from 128. What changes each time?'],
        talk: ['Which digit changes when we count by tens? Which stays the same?', 'Can we count by tens from any number?'],
        listen: 'Listen for "the ones stay the same". Students who jump to 60 think tens counting must land on round numbers.' }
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
      dialHint: S('Not quite. ~ Look at the jump, ~ then count on one more jump.'),
      solveHint: S('Not quite. ~ Try the jumps on the number line.'),
      switchAsk: S('Yes! ~ Now show it a different way.'), switchAskTool: S('Yes! ~ Now show it with a tool.'), switchDifferent: S('That is the same kind of way. ~ Try a different tool.'),
      switchLand: S('Use the tool to reach the answer, ~ then check.'), switchDone: S('Two different ways, ~ and both give the same answer!'),
      howAsk: S('You did it without a tool! ~ How did you work it out?'), howThanks: S('Thank you for telling me how you did it.'),
      sameWay: S('You already found that way.'), anotherWay: S('Another way! ~ Keep going.'),
      noteTry: S('Try another word.'), notesDone: S('Your notes are complete! ~ You wrote them yourself.'),
      probeThanks: S('Thank you! ~ That helps me understand your thinking.'),
      finished: S('You did it! ~ Look at everything you can do.'),
      retainIntro: S('Welcome back! ~ Let\'s see what you remember. ~ Just a few questions.'),
      timeUp: S('Time is up for today! ~ Your work is saved. ~ Look at what you showed.')
    },
    howOptions: ['I counted on in jumps', 'I added in my head', 'I counted on by ones', 'I just knew it'],
    parts: [
      /* 1. challenge: palm trees in rows of 10 */
      { key: 'challenge', screens: [
        { kind: 'choose', predict: true, fig: { html: strip([170, 180, 190, null], 10, true) },
          say: Q('A date farm near Riyadh has rows of 10 palm trees. ~ Faisal counts by tens: ~ 170, 180, 190. ~~ What does he say next?'),
          choices: [{ t: '1100', say: Q('Good thinking! ~ Let\'s check how many digits it needs.') }, { t: '200', say: Q('Great thinking! ~ Let\'s see why.') }, { t: '191', say: Q('Good thinking! ~ But each row has 10 trees. ~ Let\'s see.') }] },
        { kind: 'talk', fig: { bt: blocks({ h: 1, t: 9, chart: true, readout: 'live' }) }, say: Q('Here are 190 trees: ~ 1 hundred and 9 tens. ~ One more row makes 10 tens, ~ and 10 tens make a new hundred. ~ So Faisal says 200!') }
      ] },

      /* 2. explore: add tens and watch the number line */
      { key: 'explore', screens: [
        { kind: 'explore', bt: blocks({ h: 1, t: 8, readout: 'live', links: ['line'], allow: { add: ['t', 'o'], remove: ['t', 'o'], pack: true, unpack: true } }),
          say: Q('Here are 180 trees. ~ Tap plus on the tens to add a row of 10. ~ What happens after 190?'), goal: function (st) { return st.h >= 2; },
          goalSay: Q('10 tens make a new hundred: ~ 200! ~ The point jumped past the 200 mark.') }
      ] },

      /* 3. predict, then jump; always, sometimes or never */
      { key: 'discover', screens: [
        { kind: 'choose', predict: true, fig: { html: strip([470, 480, 490, null], 10, true) }, say: Q('Count by tens: ~ 470, 480, 490. ~ What comes next?'), choices: ['400', '500', '4100'], after: Q('Let\'s jump on the number line and see.') },
        { kind: 'solve', ev: 'visual', claim: 'cross', a: 470, b: 30, ans: 500, data: { a: 470, b: 30 }, tools: ['line'], ask: false, detect: detectSeq([470], 30),
          say: Q('Start at 470. ~ Jump forward 3 tens. ~ Where do you land?'), done: Q('490 and one more ten is 500. ~ A new hundred!') },
        { kind: 'choose', ev: 'visual', claim: 'fromany', fig: { html: strip([47, 57, 67, 77], 10, true) }, say: Q('Always, sometimes, or never? ~ When you count by tens, ~ the ones digit stays the same.'),
          choices: ['Always', 'Sometimes', 'Never'], ans: 0, hint: Q('Look at the ones digit in each box.'), right: Q('Always! ~ A jump of 10 changes the tens, ~ never the ones.'), note: 'Counting by tens, the ones digit [stays the same|goes up by 1|changes every time].' }
      ] },

      /* 4. notes */
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'talk', ev: null, fig: { html: chart(271, 5, [280, 290, 300, 310], null) }, say: Q('On the hundred chart, ~ after 290 comes 300. ~ 10 tens make a new hundred, ~ so the hundreds digit goes up.'), note: 'After 390 comes [400|300|3100].' },
        { kind: 'choose', claim: 'by5', big: true, fig: { html: strip([85, 90, 95, null], 5, true) }, say: Q('Count by fives: ~ 85, 90, 95. ~ What comes next?'), choices: ['100', '96', '105'], ans: 0,
          hint: Q('Each jump is 5. ~ 95 and 5 more?'), right: Q('Yes! ~ 95 and 5 more is 100.'), note: 'Counting by fives, the ones digit goes [5, 0, 5, 0|1, 2, 3, 4|0, 0, 0, 0].' },
        { kind: 'choose', claim: 'by100', big: true, fig: { html: strip([136, 236, 336, null], 100, true) }, say: Q('Count by hundreds: ~ 136, 236, 336. ~ What comes next?'), choices: ['436', '346', '337'], ans: 0,
          hint: Q('Each jump is a hundred. ~ Which digit changes?'), right: Q('Yes! ~ Only the hundreds digit changed.'), note: 'Counting by hundreds, only the [hundreds|tens|ones] digit changes.' },
        { kind: 'choose', claim: 'back', big: true, fig: { html: strip([520, 510, 500, null], -10, true) }, say: Q('Count back by tens: ~ 520, 510, 500. ~ What comes next?'), choices: ['490', '400', '510'], ans: 0,
          hint: Q('10 less than 500. ~ Break a hundred into 10 tens.'), right: Q('Yes! ~ 10 less than 500 is 490.'), note: 'Counting back by tens from 500 gives [490|400|590].' },
        { kind: 'mynotes', ev: null, say: Q('Now write your notes. ~ Tap the missing word in each one.') }
      ] },

      /* 5. guided: jump on the open number line, find the mistake, find the rule */
      { key: 'guided', groups: ['line', 'mistake', 'fill'], bank: [
        guidedLine(265, 40, 'cross'), guidedLine(350, 300, 'by100'), guidedLine(392, 30, 'fromany'),
        guidedMistake('Amara', 'Daniel', [370, 380, 390], 10, 300, 'reset'), guidedMistake('Arjun', 'Reem', [47, 57], 10, 60, 'round'), guidedMistake('Lina', 'Omar', [570, 580, 590], 10, 5100, 'join'),
        guidedFill([640, 650, 670], 2, 10), guidedFill([205, 210, 220], 2, 5), guidedFill([380, 480, 680], 2, 100)
      ] },

      /* 6. on my own */
      { key: 'own', ev: 'independent', adaptive: true, groups: ['cross', 'fromany', 'by5', 'by100', 'back', 'twoways'], bank: [
        ownCross([370, 380, 390], 10, 0), ownCross([575, 585, 595], 10, 1), ownCross([685, 690, 695], 5, 2), ownCross([270, 280, 290], 10, 1, true), microCross(),
        ownSeq('fromany', 'fromany', [47, 57, 67], 10), ownSeq('fromany', 'cross', [176, 186, 196], 10), ownSeq('fromany', 'fromany', [432, 442, 452], 10), ownSeq('fromany', 'fromany', [24, 34, 44], 10, true, { html: chart(21, 4, [24, 34, 44], 54) }), microRound(),
        ownSeq('by5', 'by5', [35, 40, 45], 5), ownSeq('by5', 'by5', [185, 190, 195], 5), ownSeq('by5', 'by5', [420, 425, 430], 5), ownSeq('by5', 'by5', [60, 65, 70], 5, true), microFives(),
        ownSeq('by100', 'by100', [250, 350, 450], 100), ownSeq('by100', 'by100', [617, 717, 817], 100), ownSeq('by100', 'by100', [130, 230, 330], 100), ownSeq('by100', 'by100', [208, 308, 408], 100, true), microHundreds(),
        ownSeq('back', 'back', [430, 420, 410], -10), ownSeq('back', 'back', [520, 510, 500], -10), ownSeq('back', 'back', [310, 305, 300], -5), ownSeq('back', 'back', [330, 320, 310], -10, true), microBack(),
        flexAdd([247, 257, 267], 10, 0), flexAdd([385, 390, 395], 5, 1), flexJumps(126, 3, 10, 2), flexJumps(240, 4, 100, 1), flexSupport([352, 362, 372], 10), microTwoWays()
      ] },

      /* 7. transfer: reading a number line, and a story with jumps */
      { key: 'transfer', ev: 'transfer', groups: ['line', 'story'], bank: [
        transferLine('A running track in Nairobi', 'metres', 300, 10, 7, false),
        transferLine('A long ruler in a classroom in Lisbon', 'centimetres', 500, 5, 6, false),
        transferStory('A Riyadh Metro train has 194 people on it. ~ At each of the next 3 stations, ~ 10 more people get on. ~~ How many people are on the train now?', 194, 10, 3, shop([['🚇', 194, 'people on the train'], ['➕', 10, 'more at each of 3 stations']])),
        transferStory('A bus in Cairo has 75 people. ~ At each of the next 4 stops, ~ 5 more people get on. ~~ How many people are on the bus now?', 75, 5, 4, shop([['🚌', 75, 'people on the bus'], ['➕', 5, 'more at each of 4 stops']]))
      ] }
    ]
  });
})();
