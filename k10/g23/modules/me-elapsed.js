/* Module: How long did it take? (me-elapsed, Grade 3, 3.MD.1). Builds on me-time (to the nearest five minutes).
   Tool: the C7 clock (g23/clock.js): read mode to the minute, set mode to find an end time, and elapsed mode, where the
   student jumps +1 hour, +10, +5 and +1 minutes from the start time along a time line and must land on the end time.
   The detective separates: subtracting times as if an hour had 100 minutes (11:15 − 9:40 = 1:75, or 2:35 when the
   borrowed hour is not taken away), jumping past the end time, counting the start minute as a jump (one minute off),
   not changing the hour when the minutes reach 60, reading the hour the short hand is nearest (2:47 read as 3:47),
   counting single-minute marks from the wrong number, and mixing up a.m. and p.m. across midday.
   Contexts (AISR school day): the class trip, the bus home, lunch, the midday prayer break as a timetable slot (never
   the maths object), sports day and Friday family time; a summer camp in London and a football match in Madrid.
   Every duration, end time and wrong answer is computed from the start and end times by the helpers below; minute
   answers carry a calc that g23/tools/validate.js re-derives. */
(function () {
  var S = G23.S;
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function words(n) { var h = Math.floor(n / 100), r = n % 100, out = []; if (h) out.push(NUM[h] + ' hundred'); if (r || !h) out.push(r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : '')); return out.join(' '); }
  function two(m) { return (m < 10 ? '0' : '') + m; }
  function sayTime(h, m) { h = +h; m = +m; return words(h) + ' ' + (m === 0 ? 'o\'clock' : m < 10 ? 'oh ' + words(m) : words(m)); }
  function sp(c) { return c.replace(/(\d{1,2}):(\d{2})/g, function (_, h, m) { return sayTime(h, m); }).replace(/−/g, ' minus ').replace(/\+/g, ' plus ').replace(/=/g, ' equals ').replace(/\d+/g, function (x) { return words(+x); }).replace(/ {2,}/g, ' ').replace(/ ([.,?!:])/g, '$1').trim(); }
  function Q(c, s) { var t = s || sp(c); return t === c ? S(c) : S(c, t); }
  function dot(t) { return /\.$/.test(t) ? t : t + '.'; }

  /* ---------- times as minutes after midnight ---------- */
  function at(h, m, ap) { return (h % 12 + (ap === 'pm' ? 12 : 0)) * 60 + m; }
  function parts(t) { t = ((t % 1440) + 1440) % 1440; var H = Math.floor(t / 60); return { h: H % 12 || 12, m: t % 60, ap: H < 12 ? 'am' : 'pm' }; }
  function TT(t, noAp) { var p = parts(t); return p.h + ':' + two(p.m) + (noAp ? '' : p.ap === 'am' ? ' a.m.' : ' p.m.'); }
  function cfgT(t) { var p = parts(t); return p.h + ':' + two(p.m) + ' ' + p.ap; }
  function hm(h, m) { var a = []; if (h) a.push(h + (h === 1 ? ' hour' : ' hours')); if (m || !h) a.push(m + (m === 1 ? ' minute' : ' minutes')); return a.join(' '); }
  function dur(n) { return hm(Math.floor(n / 60), n % 60); }
  // "time as ordinary numbers": 11:15 − 9:40 worked like 1115 − 940 = 175, read as 1 hour 75 minutes
  function base10(s, e) { var a = parts(s), b = parts(e), n = (b.h * 100 + b.m) - (a.h * 100 + a.m); return { h: Math.floor(n / 100), m: n % 100, n: n }; }
  // the borrowed hour turned into 60 minutes, but not taken off the hours: 11:15 − 9:40 = 2:35
  function noTake(s, e) { var a = parts(s), b = parts(e); return { h: b.h - a.h, m: b.m + 60 - a.m }; }
  // a jump plan a student might make: to the next o'clock, then whole hours, then minutes (largest jumps first)
  function plan(s, e, sizes) {
    var d = e - s, first = Math.min((60 - s % 60) % 60, d), out = [], big = sizes.slice().sort(function (a, b) { return b - a; });
    [first, d - first].forEach(function (n) { big.forEach(function (z) { while (n >= z) { out.push(z); n -= z; } }); if (n) throw new Error('me-elapsed: cannot jump ' + n + ' minutes'); });
    return out;
  }
  function sizesFor(step) { return step === 1 ? [60, 10, 5, 1] : [60, 10, 5]; }
  function rd(h, m, extra) { var c = { mode: 'read', h: h, m: m }; for (var k in extra || {}) c[k] = extra[k]; return { tool: 'clock', cfg: c }; }
  // a still pair of clocks, start and end (built when shown, so the module also loads without the clock component)
  function pair(s, e, cap) { var c = { mode: 'elapsed', ampm: true, start: cfgT(s), end: cfgT(e), caption: cap }; return { get html() { return window.G23Fig && G23Fig.clock ? G23Fig.clock(c) : ''; } }; }
  function shop(items) { return '<div class="pv-shop">' + items.map(function (x) { return '<div><span class="pv-ico">' + x[0] + '</span><b>' + x[1] + '</b>' + (x[2] || '') + '</div>'; }).join('') + '</div>'; }
  function bare(x) { delete x.group; return x; }
  function rotate(opts, rot) { var seen = {}; opts.forEach(function (x) { if (seen[x[0]]) throw new Error('me-elapsed: duplicate choice ' + x[0]); seen[x[0]] = 1; }); return opts.map(function (_, i) { return (i + rot) % opts.length; }); }

  /* ---------- tasks ---------- */
  // how long? choose: each wrong choice is a base-ten subtraction of the times
  function howItem(what, s, e, rot, o) {
    o = o || {}; var d = e - s, b = base10(s, e), n = noTake(s, e);
    if (parts(e).m >= parts(s).m) throw new Error('me-elapsed: ' + TT(s) + ' to ' + TT(e) + ' needs no borrowing');
    var opts = [[dur(d), []], [hm(b.h, b.m), ['base-ten-time']], [hm(n.h, n.m), ['base-ten-time']]], order = rotate(opts, rot);
    return Object.assign({ group: 'howlong', dim: 'concept', claim: 'sixty', kind: 'choose', fig: pair(s, e, o.cap), choices: order.map(function (i) { return opts[i][0]; }), ans: order.indexOf(0),
      detect: function (i) { return opts[order[i]] ? opts[order[i]][1] : []; }, say: Q(what + ' ~ ' + TT(s) + ' to ' + dot(TT(e)) + ' ~~ How long is that?'),
      hint: Q('Jump to the next o\'clock first.'), right: Q('Yes! ~ ' + dur(d) + '.') }, o.extra || {});
  }
  // jump from the start to the end on the time line
  function jumpItem(what, s, e, step, o) {
    o = o || {}; var d = e - s, sizes = sizesFor(step);
    var dPast = Q('You went past the end time. ~ Undo a jump.'), dShort = Q('Not there yet. ~ Keep jumping to ' + dot(TT(e)));
    return { group: o.group || 'jumps', dim: 'procedure', claim: 'jumps', kind: 'tool', tool: 'clock', support: o.support || undefined,
      cfg: { mode: 'elapsed', ampm: true, start: cfgT(s), end: cfgT(e), step: step, readout: o.readout || 'toggle', total: o.total || 'toggle' }, data: { start: TT(s), end: TT(e), minutes: d },
      say: o.say || Q(what + ' ~ ' + TT(s) + ' to ' + dot(TT(e)) + ' ~ Jump from the start to the end.'),
      check: function (st) { return !!st && st.landed === true; }, example: { jumps: plan(s, e, sizes) },
      detect: function (st) { return st && st.toEnd != null && st.toEnd < 0 ? ['past-end'] : ['slip']; },
      diag: function (st) { return st && st.toEnd < 0 ? dPast : dShort; },
      done: o.done || Q('You landed on ' + TT(e, true) + '. ~ That is ' + dot(dur(d))) };
  }
  // read the clock to the minute
  function readItem(h, m, ap, o) {
    o = o || {};
    var dH = Q('Look at the short hand. ~ Which number has it passed?'), dM = Q('Count by fives to the number before the long hand, ~ then count on the small marks.'), dA = Q('Is it morning or afternoon?');
    return { group: o.group || 'read1', dim: 'procedure', claim: 'read1', kind: 'tool', tool: 'clock', support: o.support || undefined,
      cfg: { mode: 'read', h: h, m: m, ampm: ap || false, step: 1, labels: o.labels || 'toggle' }, data: { time: h + ':' + two(m) },
      say: o.say || Q('Write the time.'), check: function (st) { return !!st && st.same === true; }, example: { h: h, m: m, ampm: ap || null },
      detect: function (st) {
        if (!st || st.h == null || st.m == null) return ['slip'];
        if (st.h === h && st.m === m) return ap && st.ampm && st.ampm !== ap ? ['ampm'] : ['slip'];
        if (st.h === h % 12 + 1 && Math.abs(st.m - m) <= 5) return ['hour-next'];
        if (st.h === h && Math.abs(st.m - m) >= 2 && Math.abs(st.m - m) <= 5) return ['minute-marks'];
        return ['slip'];
      },
      diag: function (st) { if (!st) return null; if (st.h !== h) return dH; if (st.m !== m) return dM; return dA; },
      done: o.done || Q('Yes! ~ It is ' + dot(h + ':' + two(m) + (ap ? (ap === 'am' ? ' a.m.' : ' p.m.') : ''))) };
  }
  // when does it end? set the clock from the start time
  function endItem(what, s, d, o) {
    o = o || {}; var e = s + d, a = parts(s), b = parts(e);
    var dH = Q('When the minutes reach 60, ~ the hour goes up by one.'), dM = Q('Move the long hand on ' + d + ' minutes from the start.'), dA = Q('Did it go past midday?');
    return { group: o.group || 'endtime', dim: 'procedure', claim: 'endtime', kind: 'tool', tool: 'clock', support: o.support || undefined,
      cfg: { mode: 'set', h: a.h, m: a.m, ampm: a.ap, step: 5, readout: o.readout || 'toggle', labels: o.labels || 'toggle' }, data: { start: TT(s), minutes: d, end: TT(e) },
      say: o.say || Q(what), check: function (st) { return !!st && st.h === b.h && st.m === b.m && st.ampm === b.ap; }, example: { h: b.h, m: b.m, ampm: b.ap },
      detect: function (st) {
        if (!st || st.minutes == null) return ['slip'];
        if (st.minutes === e - 60) return ['cross-hour'];
        if (st.h === b.h && st.m === b.m && st.ampm !== b.ap) return ['ampm'];
        return ['slip'];
      },
      diag: function (st) { if (!st) return null; if (st.m !== b.m) return dM; if (st.h !== b.h) return dH; return dA; },
      done: o.done || Q('Yes! ~ It ends at ' + dot(TT(e))) };
  }
  // how many minutes? a dial; the calc lets validate.js re-derive it from the clock numbers
  function minItem(what, s, e, o) {
    o = o || {}; var a = parts(s), b = parts(e), ans = e - s, b10 = base10(s, e).n;
    var calc = a.h === b.h ? [b.m, '-', a.m] : [60, '-', a.m, '+', b.m];
    if (ans >= 100 || (a.h !== b.h && b.h !== a.h % 12 + 1)) throw new Error('me-elapsed: minute item ' + TT(s) + ' to ' + TT(e) + ' must cross at most one hour');
    return { group: o.group || 'minutes', dim: 'procedure', claim: a.h === b.h ? 'jumps' : 'sixty', kind: 'dial', ans: ans, data: { calc: calc }, dial: { places: ['t', 'o'] }, fig: pair(s, e, o.cap), support: o.support || undefined,
      detect: function (v) { if (v === b10 && b10 !== ans) return ['base-ten-time']; if (Math.abs(v - ans) === 1) return ['count-start']; return ['slip']; },
      say: o.say || Q(what + ' ~ ' + TT(s, true) + ' to ' + TT(e, true) + '. ~ How many minutes?'), done: Q(dot(ans + ' minutes')) };
  }

  var TRIP = [at(9, 40, 'am'), at(11, 15, 'am')], LUNCH = [at(11, 40, 'am'), at(12, 15, 'pm')];

  /* ---------- more than one way (the Flexible dimension): the same elapsed time by jumps and by counting minutes ---------- */
  function flat(x) { delete x.group; delete x.dim; delete x.claim; delete x.support; return x; } // a screen inside a twoways item takes the item's group, dim and claim
  // two screens, both scored: jump along the time line, then count the same minutes on the dials
  function flexJumpMin(what, s, e) {
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      flat(jumpItem(what, s, e, 5)),
      flat(minItem(what, s, e, { say: Q('Now find it a second way. ~ ' + TT(s, true) + ' to ' + TT(e, true) + '. ~ How many minutes is that?') }))
    ] };
  }
  // choose how long from the two clocks, then show the same time with jumps on the time line
  function flexHowJump(what, s, e, rot) {
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      flat(howItem(what, s, e, rot)),
      flat(jumpItem(what, s, e, 5, { say: Q('Now show it a second way. ~ Jump from ' + TT(s, true) + ' to ' + dot(TT(e, true))) }))
    ] };
  }
  function flexSupport() {
    var it = minItem('Drawing time:', at(10, 40, 'am'), at(11, 15, 'am'), { support: true, say: Q('Drawing time: ~ 10:40 to 11:15. ~ Jump to 11:00 first: ~ 20 minutes. ~ Then 15 more. ~ How many minutes in all?') });
    it.group = 'twoways'; it.dim = 'flexible'; it.claim = 'flexible'; return it;
  }
  function microTwoWays() {
    return { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: { tool: 'clock', cfg: { mode: 'elapsed', ampm: true, start: '1:40 pm', end: '2:15 pm', still: true } }, say: Q('1:40 to 2:15, ~ two ways. ~ Jumps: ~ 20 minutes to 2:00, ~ then 15 minutes. ~ Counting: ~ 20 + 15 = 35 minutes. ~ Both give 35 minutes.') },
      flat(jumpItem('Now you:', at(9, 45, 'am'), at(10, 20, 'am'), 5, { total: 'show', say: Q('Now you. ~ 9:45 to 10:20. ~ Jump to 10:00 first.') }))
    ] };
  }

  G23.module({
    id: 'me-elapsed', title: 'How long did it take?', grade: '3', strand: 'Measurement', icon: '⏱️', retainGroups: ['howlong', 'jumps', 'read1'],
    claims: {
      read1: 'Reads and writes time to the nearest minute, using the hour the short hand has passed',
      jumps: 'Finds elapsed time with jumps on a time line: to the next o\'clock, then hours, then minutes',
      sixty: 'Knows an hour is 60 minutes, so times do not subtract like ordinary numbers',
      endtime: 'Finds when something ends from its start time and how long it lasts, across the hour',
      apply: 'Solves elapsed-time problems in schedules, including working back to a start time',
      'flexible': 'Finds the same elapsed time more than one way: with jumps on a time line and by counting the minutes'
    },
    misconceptions: {
      'base-ten-time': { label: 'Subtracts times as if an hour had 100 minutes (11:15 − 9:40 = 1:75 or 2:35)', foundational: true, warmup: 'el-sixty' },
      'past-end': { label: 'Jumps past the end time and does not come back', warmup: 'el-jumps' },
      'count-start': { label: 'Counts the start minute as a jump, so is one minute off' },
      'cross-hour': { label: 'Does not change the hour when the minutes pass 60 (11:50 + 35 minutes → 11:25)', warmup: 'el-sixty' },
      'hour-next': { label: 'Reads the hour the short hand is nearest, not the one it has passed (2:47 read as 3:47)', warmup: 'el-to-minute' },
      'minute-marks': { label: 'Counts the single-minute marks from the wrong number (2:47 read as 2:43 or 2:52)', warmup: 'el-to-minute' },
      ampm: { label: 'Mixes up a.m. and p.m. when the time passes midday' }
    },
    probes: {
      // 10:00 − 9:40 worked as 1000 − 940 gives 60: the 100-minute hour shows up even in a small gap
      'base-ten-time': { confirm: [1],
        screen: { kind: 'choose', fig: pair(at(9, 40, 'am'), at(10, 0, 'am')), say: Q('Quick question. ~ From 9:40 to 10:00, ~ how many minutes?'), choices: ['20 minutes', '60 minutes', '100 minutes'], ans: 0 } },
      'past-end': { confirm: [0],
        screen: { kind: 'choose', say: Q('Quick question. ~ Start 3:20, ~ end 4:05. ~ Is +1 hour a good first jump?'), choices: ['Yes: jump an hour first', 'No: it goes past 4:05'], ans: 1 } },
      'count-start': { confirm: [1],
        screen: { kind: 'choose', say: Q('Quick question. ~ From 2:47 to 2:50, ~ how many 1-minute jumps?'), choices: ['3 jumps', '4 jumps'], ans: 0 } },
      'cross-hour': { confirm: [0, 2],
        screen: { kind: 'choose', say: Q('Quick question. ~ It is 11:50. ~ What time is it 10 minutes later?'), choices: ['11:60', '12:00', '11:00'], ans: 1 } },
      'hour-next': { confirm: [1],
        screen: { kind: 'choose', fig: rd(2, 47), say: Q('Quick question. ~ What hour does the short hand show?'), choices: ['2: it has passed the 2', '3: it is nearer the 3'], ans: 0 } }
    },
    warmups: {
      'el-sixty': { title: 'Is an hour 100 minutes?', skill: 'me-elapsed',
        demo: { skin: 'blocks', t: 6, readout: 'live', tool: 'clock', cfg: { mode: 'elapsed', ampm: true, start: '9:40 am', end: '11:15 am', step: 5, readout: 'show', total: 'show' } },
        launch: 'Write 11:15 − 9:40 = 1:75. Say: "Reem worked out how long our class trip was. What do you think?"',
        steps: ['Ask: "Can a clock ever show 1:75?" Take ideas.', 'Jump on the time line together: +20 minutes to 10:00, +1 hour to 11:00, +15 minutes to 11:15.', 'Add the jumps: 1 hour 35 minutes. Compare with 1:75 and say why it went wrong (an hour is 60 minutes, not 100).'],
        talk: ['Why can\'t we subtract times like ordinary numbers?', 'What is 11:50 plus 10 minutes? Why is it not 11:60?'],
        listen: 'Listen for "an hour has 60 minutes". Students who say 1:75 or 2:35 are treating an hour as 100 minutes.' },
      'el-jumps': { title: 'Land on the end time', skill: 'me-elapsed',
        demo: { skin: 'blocks', t: 4, o: 5, readout: 'live', tool: 'clock', cfg: { mode: 'elapsed', ampm: true, start: '3:20 pm', end: '4:05 pm', step: 5, readout: 'toggle', total: 'show' } },
        launch: 'The bus home leaves at 3:20 and arrives at 4:05. Arjun starts with a jump of +1 hour. Is that a good idea?',
        steps: ['Make Arjun\'s jump and show it lands past 4:05. Undo it.', 'Jump to the next o\'clock first: +10, +10, +10, +10 to 4:00.', 'Finish with +5 to land exactly on 4:05. Add the jumps: 45 minutes.'],
        talk: ['How do you know when to stop jumping?', 'Why is the next o\'clock a good first stop?'],
        listen: 'Listen for students checking where they are against the end time. Students who keep the +1 hour have not checked.' },
      'el-to-minute': { title: '2:47 or 3:47?', skill: 'me-elapsed',
        demo: { skin: 'blocks', t: 4, o: 7, readout: 'live', tool: 'clock', cfg: { mode: 'set', h: 2, m: 47, step: 1, readout: 'toggle', labels: 'show' } },
        launch: 'Show 2:47. Say: "Faisal says 3:47. Lina says 2:47. Daniel says 2:43." Vote.',
        steps: ['Point to the short hand: it is near the 3 but has only passed the 2.', 'Count the long hand by fives to the 9: 45. Then count on the small marks: 46, 47.', 'Move the long hand on to 3:00 and show that only then does the hour change.'],
        talk: ['Where would the long hand be at 2:43?', 'Why is the short hand so close to the 3 at 2:47?'],
        listen: 'Listen for "passed the 2" and counting on from 45. Students who say 3:47 read the nearest number; 2:43 or 2:52 counts marks the wrong way.' }
    },
    fb: {
      right: [S('Yes! ~ That\'s it.'), S('You got it!'), S('Well done!')],
      tryAgain: S('Not quite. ~ Have another try.'), onePlace: S('Try one step at a time.'),
      reveal: S('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: S('Not this time. ~ Here is the answer. ~ Next, ~ let\'s look at it together.'),
      showMe: S('Here is one way. ~ Take a look.'),
      slip: S('That looks like a small slip. ~ Here is the answer. ~ Let\'s try another one.'),
      reversed: S('Check the digits.'), packOnes: S('Check the ones.'), packTens: S('Check the tens.'), checkH: S('Check the hundreds.'), checkT: S('Check the tens.'), checkO: S('Check the ones.'), zeroTens: S('The tens digit is zero.'), zeroOnes: S('The ones digit is zero.'),
      dialHint: S('Not quite. ~ Jump to the next o\'clock first, ~ then count on.'),
      solveHint: S('Not quite. ~ Jump on a time line.'),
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
      /* 1. challenge: how long is the class trip? */
      { key: 'challenge', screens: [
        { kind: 'choose', predict: true, fig: pair(TRIP[0], TRIP[1], 'Class trip'), say: Q('Our class trip leaves at 9:40 a.m. ~ and is back at 11:15 a.m. ~~ How long is the trip?'),
          choices: [hm(base10(TRIP[0], TRIP[1]).h, base10(TRIP[0], TRIP[1]).m), dur(TRIP[1] - TRIP[0]), hm(noTake(TRIP[0], TRIP[1]).h, noTake(TRIP[0], TRIP[1]).m)], after: Q('Let\'s jump on a time line and see.') },
        { kind: 'talk', fig: { tool: 'clock', cfg: { mode: 'elapsed', ampm: true, start: cfgT(TRIP[0]), end: cfgT(TRIP[1]), still: true } },
          say: Q('9:40 to 10:00 is 20 minutes. ~ Then 1 hour to 11:00. ~ Then 15 minutes. ~ The trip is ' + dot(dur(TRIP[1] - TRIP[0]))) }
      ] },

      /* 2. explore: jump along the time line to land on the end time */
      { key: 'explore', screens: [
        { kind: 'tool', tool: 'clock', cfg: { mode: 'elapsed', ampm: true, start: '2:30 pm', end: '3:15 pm', step: 5, readout: 'show', total: 'show' }, example: { jumps: plan(at(2, 30, 'pm'), at(3, 15, 'pm'), [60, 10, 5]) },
          say: Q('The bus home leaves at 2:30 p.m. ~ and gets there at 3:15 p.m. ~ Jump until you land on 3:15.'), goal: function (st) { return !!st && st.landed === true; },
          goalSay: Q('You landed on 3:15! ~ Add the jumps: ~ the ride is ' + dot(dur(45))) }
      ] },

      /* 3. predict, then see; always, sometimes or never; to the minute */
      { key: 'discover', screens: [
        { kind: 'choose', predict: true, fig: pair(LUNCH[0], LUNCH[1], 'Lunch'), say: Q('Lunch is 11:40 to 12:15. ~ Omar says 12:15 − 11:40 = 75 minutes. ~~ What do you think?'), choices: ['He is right', 'It is less than 75', 'It is more than 75'], after: Q('Let\'s jump and see.') },
        Object.assign(jumpItem('Lunch:', LUNCH[0], LUNCH[1], 5, { readout: 'show', total: 'show', done: Q('Only ' + dur(LUNCH[1] - LUNCH[0]) + ', ~ not 75. ~ An hour has 60 minutes, ~ not 100.') }), { ev: 'visual', group: null, claim: 'sixty' }),
        { kind: 'choose', ev: 'visual', claim: 'sixty', say: Q('Always, sometimes, or never? ~ 1 hour after a time, ~ the minutes are the same.'), choices: ['Always', 'Sometimes', 'Never'], ans: 0,
          hint: Q('Think of 3:20. ~ What is 1 hour later?'), right: Q('Always! ~ 3:20, then 4:20. ~ The long hand goes all the way round, ~ 60 minutes.'), note: 'One hour is [60|100|10] minutes.' },
        Object.assign(readItem(2, 47, false, { labels: 'show', say: Q('Now to the minute. ~ Count fives, ~ then the small marks. ~ Write the time.') }), { ev: 'visual', group: null, note: 'At 2:47 the short hand has passed the [2|3].' })
      ] },

      /* 4. notes: words, supported tasks, then the student completes the notes */
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'talk', ev: null, fig: { html: shop([['🚩', 'start', 'بداية'], ['🏁', 'end', 'نهاية'], ['⏱️', 'elapsed time', 'الزمن المنقضي']]) }, say: Q('Our words: ~ start, ~ end, ~ and elapsed time: ~ how long it took.') },
        Object.assign(jumpItem('The class trip:', TRIP[0], TRIP[1], 5, { group: null, total: 'show' }), { note: 'Jump to the next [o\'clock|ten|minute] first, then hours, then minutes.' }),
        Object.assign(endItem('Lunch starts at 11:50 a.m. ~ It lasts 35 minutes. ~ Set the clock to when it ends.', at(11, 50, 'am'), 35, { group: null, labels: 'show' }), { note: 'When the minutes reach 60, the [hour|minute] goes up by one.' }),
        { kind: 'mynotes', ev: null, say: S('Now write your notes. ~ Tap the missing word in each one.') }
      ] },

      /* 5. guided: plan the jumps, find the mistake, jump with hints */
      { key: 'guided', groups: ['plan', 'mistake', 'jumps'], bank: [
        { group: 'plan', dim: 'procedure', claim: 'jumps', kind: 'choose', ev: 'guided', fig: pair(TRIP[0], TRIP[1]), say: Q('Start 9:40, ~ end 11:15. ~ What is a good first jump?'),
          choices: ['+' + (60 - parts(TRIP[0]).m) + ' minutes, to 10:00', '+2 hours', '+75 minutes'], ans: 0, hint: Q('Get to the next o\'clock first.'), right: Q('Yes! ~ 10:00 is an easy place to stop.') },
        { group: 'plan', dim: 'procedure', claim: 'jumps', kind: 'choose', ev: 'guided', say: Q('You jumped to 11:00. ~ The end is 11:15. ~ What next?'),
          choices: ['+15 minutes', '+1 hour', 'Take 9 from 11'], ans: 0, hint: Q('How far is it from 11:00 to 11:15?'), right: Q('Yes! ~ Then add up the jumps.') },
        { group: 'plan', dim: 'flexible', claim: 'jumps', kind: 'choose', ev: 'guided', say: Q('9:40 to 11:15. ~ Daniel jumps 20 minutes, 1 hour, 15 minutes. ~ Sofia jumps 1 hour to 10:40, then 35 minutes. ~~ Who is right?'),
          choices: ['Both: ' + dur(TRIP[1] - TRIP[0]), 'Only Daniel', 'Only Sofia'], ans: 0, hint: Q('Add up each person\'s jumps.'), right: Q('Yes! ~ Different jumps, ~ same time: ~ ' + dot(dur(TRIP[1] - TRIP[0]))) },
        { group: 'mistake', dim: 'concept', claim: 'sixty', kind: 'choose', ev: 'guided', say: Q('Reem wrote 11:15 − 9:40 = 1:75. ~~ Is she right?'),
          choices: ['Yes: 1 hour 75 minutes', 'No: an hour is 60 minutes, so ' + dur(TRIP[1] - TRIP[0]), 'No: it is 2 hours 35 minutes'], ans: 1, hint: Q('Can a clock show 1:75?'), right: Q('Right! ~ Reem worked as if an hour had 100 minutes.') },
        { group: 'mistake', dim: 'concept', claim: 'jumps', kind: 'choose', ev: 'guided', say: Q('Arjun jumped +1 hour from 3:20. ~ The end was 4:05. ~~ What should he do?'),
          choices: ['Undo it, and jump to 4:00 first', 'Keep it: the answer is 1 hour', 'Add more jumps'], ans: 0, hint: Q('Where did he land? ~ Is that past 4:05?'), right: Q('Yes! ~ He landed on 4:20, ~ past the end.') },
        Object.assign(jumpItem('The bus home:', at(2, 35, 'pm'), at(3, 20, 'pm'), 5), { ev: 'guided' }),
        Object.assign(jumpItem('Football practice:', at(3, 50, 'pm'), at(5, 5, 'pm'), 5), { ev: 'guided' })
      ] },

      /* 6. on my own: how long, jumps, to the minute, end times, minutes across the hour */
      { key: 'own', ev: 'independent', adaptive: true, groups: ['howlong', 'jumps', 'read1', 'endtime', 'minutes', 'twoways'], bank: [
        howItem('The class trip:', at(9, 40, 'am'), at(11, 15, 'am'), 1),
        howItem('The bus ride:', at(6, 50, 'am'), at(7, 35, 'am'), 2),
        howItem('Sports day:', at(8, 45, 'am'), at(10, 20, 'am'), 1),
        howItem('The museum visit:', at(10, 50, 'am'), at(11, 25, 'am'), 2),
        howItem('Art club:', at(1, 45, 'pm'), at(2, 30, 'pm'), 0, { extra: { support: true, fig: { tool: 'clock', cfg: { mode: 'elapsed', ampm: true, start: cfgT(at(1, 45, 'pm')), end: cfgT(at(2, 30, 'pm')), still: true } }, say: Q('Art club: ~ 1:45 to 2:30. ~ Use the time line. ~ How long is that?') } }),
        { group: 'howlong', dim: 'concept', support: true, micro: true, microFor: ['base-ten-time'], screens: [
          { kind: 'talk', fig: { tool: 'clock', cfg: { mode: 'elapsed', ampm: true, start: cfgT(TRIP[0]), end: cfgT(TRIP[1]), still: true } }, say: Q('An hour has 60 minutes, ~ not 100. ~ So we jump instead of subtracting: ~ 20 minutes to 10:00, ~ 1 hour to 11:00, ~ then 15 minutes.') },
          bare(jumpItem('Now you:', at(10, 45, 'am'), at(12, 10, 'pm'), 5, { readout: 'show', total: 'show', say: Q('Now you. ~ 10:45 to 12:10. ~ Jump to 11:00 first.') }))
        ] },
        jumpItem('The class trip:', at(8, 50, 'am'), at(10, 25, 'am'), 5),
        jumpItem('Friday family time at the park:', at(4, 35, 'pm'), at(6, 10, 'pm'), 5),
        jumpItem('The bus home:', at(2, 47, 'pm'), at(3, 22, 'pm'), 1),
        jumpItem('Science club:', at(1, 15, 'pm'), at(2, 5, 'pm'), 5),
        jumpItem('Reading time:', at(11, 25, 'am'), at(12, 10, 'pm'), 5, { support: true, readout: 'show', total: 'show', say: Q('Reading time: ~ 11:25 to 12:10. ~ The time and total show. ~ Jump to the end.') }),
        { group: 'jumps', dim: 'procedure', support: true, micro: true, microFor: ['past-end'], screens: [
          { kind: 'talk', fig: { tool: 'clock', cfg: { mode: 'elapsed', ampm: true, start: '3:20 pm', end: '4:05 pm', still: true } }, say: Q('3:20 to 4:05. ~ A jump of 1 hour would land on 4:20, ~ past the end. ~ Jump to 4:00 first, ~ then 5 minutes.') },
          bare(jumpItem('Now you:', at(3, 20, 'pm'), at(4, 5, 'pm'), 5, { total: 'show', say: Q('Now you. ~ Land exactly on 4:05.') }))
        ] },
        readItem(2, 47, 'pm', { say: Q('The class lines up for the bus. ~ It is afternoon. ~ Write the time.') }),
        readItem(7, 38, 'am', { say: Q('The school bus comes. ~ It is morning. ~ Write the time.') }),
        readItem(10, 53, 'am', { say: Q('Break ends. ~ It is morning. ~ Write the time.') }),
        readItem(4, 42, 'pm', { say: Q('Friday family time starts. ~ It is afternoon. ~ Write the time.') }),
        readItem(9, 36, 'am', { support: true, labels: 'show', say: Q('The minute numbers are showing. ~ It is morning. ~ Write the time.') }),
        { group: 'read1', dim: 'procedure', support: true, micro: true, microFor: ['hour-next', 'minute-marks'], screens: [
          { kind: 'talk', fig: rd(2, 47, { labels: 'show' }), say: Q('The long hand is 2 marks past the 9: ~ 45, ~ 46, ~ 47. ~ The short hand has passed the 2, ~ but not the 3. ~ It is 2:47.') },
          bare(readItem(6, 38, false, { labels: 'show', say: Q('Now you. ~ Count on from 35. ~ Which hour has the short hand passed?') }))
        ] },
        endItem('Lunch starts at 11:50 a.m. ~ It lasts 35 minutes. ~ Set the clock to when it ends.', at(11, 50, 'am'), 35),
        endItem('The midday prayer break starts at 12:10 p.m. ~ Lessons start 20 minutes later. ~ Set the clock to then.', at(12, 10, 'pm'), 20),
        endItem('Friday: the family leaves for Grandma\'s at 4:40 p.m. ~ The drive is 45 minutes. ~ Set the clock to when they arrive.', at(4, 40, 'pm'), 45),
        endItem('The bus leaves school at 2:35 p.m. ~ The ride is 40 minutes. ~ Set the clock to when it arrives.', at(2, 35, 'pm'), 40),
        endItem('Swimming starts at 9:45 a.m. ~ It lasts 30 minutes. ~ Set the clock to when it ends. ~ The time shows as you move.', at(9, 45, 'am'), 30, { support: true, readout: 'show' }),
        { group: 'endtime', dim: 'procedure', support: true, micro: true, microFor: ['cross-hour', 'ampm'], screens: [
          { kind: 'talk', fig: rd(11, 50, { labels: 'show' }), say: Q('11:50 and 10 minutes more is 12:00, ~ not 11:60. ~ When the minutes reach 60, ~ the hour goes up by one.') },
          bare(endItem('Now you. ~ Start at 11:50. ~ Move on 25 minutes.', at(11, 50, 'am'), 25, { readout: 'show' }))
        ] },
        minItem('Recess:', at(10, 50, 'am'), at(11, 20, 'am')),
        minItem('The line for the bus:', at(2, 47, 'pm'), at(2, 53, 'pm')),
        minItem('A spelling test:', at(9, 35, 'am'), at(10, 15, 'am')),
        minItem('Handwashing before lunch:', at(11, 36, 'am'), at(11, 44, 'am')),
        minItem('Story time:', at(1, 40, 'pm'), at(2, 5, 'pm'), { support: true, say: Q('Story time: ~ 1:40 to 2:05. ~ First, 1:40 to 2:00 is 20 minutes. ~ How many minutes in all?') }),
        { group: 'minutes', dim: 'procedure', support: true, micro: true, microFor: ['count-start'], screens: [
          { kind: 'talk', fig: rd(2, 47, { labels: 'show' }), say: Q('Count the jumps, ~ not the start. ~ From 2:47 to 2:50: ~ 48, ~ 49, ~ 50. ~ That is 3 minutes.') },
          bare(minItem('Now you:', at(2, 47, 'pm'), at(2, 52, 'pm'), { say: Q('Now you. ~ 2:47 to 2:52. ~ Count the jumps. ~ How many minutes?') }))
        ] },
        flexJumpMin('The library visit:', at(10, 40, 'am'), at(11, 25, 'am')), flexJumpMin('Football practice:', at(1, 35, 'pm'), at(2, 20, 'pm')),
        flexHowJump('The school play:', at(9, 35, 'am'), at(11, 10, 'am'), 1), flexHowJump('A visit to the souq:', at(3, 45, 'pm'), at(5, 20, 'pm'), 2),
        flexSupport(), microTwoWays()
      ] },

      /* 7. transfer: a schedule to compare, and working back to a start time (never practised) */
      { key: 'transfer', ev: 'transfer', groups: ['schedule', 'back'], bank: (function () {
        // which lasts longest? subtracting the times as ordinary numbers picks a different row
        function schedule(say, rows) {
          var real = rows.map(function (r) { return r[2] - r[1]; }), num = rows.map(function (r) { return base10(r[1], r[2]).n; });
          var best = real.indexOf(Math.max.apply(null, real)), byNum = num.indexOf(Math.max.apply(null, num));
          if (best === byNum || real.filter(function (x) { return x === real[best]; }).length > 1) throw new Error('me-elapsed: schedule does not separate the base-ten error');
          var tbl = '<div class="pv-shop">' + rows.map(function (r) { return '<div><span class="pv-ico">' + r[3] + '</span><b>' + r[0] + '</b>' + TT(r[1], true) + ' to ' + TT(r[2], true) + '</div>'; }).join('') + '</div>';
          return { group: 'schedule', claim: 'apply', kind: 'choose', fig: { html: tbl }, choices: rows.map(function (r) { return r[0]; }), ans: best,
            detect: function (i) { return i === best ? [] : i === byNum ? ['base-ten-time'] : ['slip']; }, say: Q(say) };
        }
        // when did it start? each wrong choice keeps the borrowed hour, or subtracts like ordinary numbers
        function back(say, e, d, rot) {
          var s = e - d, p = parts(e), raw = (p.h * 100 + p.m) - (Math.floor(d / 60) * 100 + d % 60), ap = p.ap === 'am' ? ' a.m.' : ' p.m.';
          var opts = [[TT(s), []], [TT(s + 60), ['cross-hour']], [Math.floor(raw / 100) + ':' + two(raw % 100) + ap, ['base-ten-time']]], order = rotate(opts, rot);
          return { group: 'back', claim: 'apply', kind: 'choose', choices: order.map(function (i) { return opts[i][0]; }), ans: order.indexOf(0), detect: function (i) { return opts[order[i]] ? opts[order[i]][1] : []; }, say: Q(say) };
        }
        return [
          schedule('A summer camp in London. ~~ Which activity is longest?', [['Football', at(9, 55, 'am'), at(10, 45, 'am'), '⚽'], ['Art', at(10, 0, 'am'), at(10, 55, 'am'), '🎨'], ['Swimming', at(1, 15, 'pm'), at(2, 0, 'pm'), '🏊']]),
          schedule('Sports day at our school. ~~ Which event is longest?', [['Relay', at(8, 40, 'am'), at(9, 30, 'am'), '🏃'], ['Long jump', at(10, 0, 'am'), at(10, 55, 'am'), '🦘'], ['Football', at(11, 20, 'am'), at(12, 5, 'pm'), '⚽']]),
          back('A football match in Madrid ends at 9:10 p.m. ~ It lasted 1 hour 45 minutes. ~~ When did it start?', at(9, 10, 'pm'), 105, 1),
          back('Friday family dinner at Grandma\'s is at 7:30 p.m. ~ The drive takes 50 minutes. ~~ When must the family leave?', at(7, 30, 'pm'), 50, 2)
        ];
      })() }
    ]
  });
})();
