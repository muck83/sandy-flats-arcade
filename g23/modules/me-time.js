/* Module: Telling time (me-time, Grade 2, 2.MD.7; to the minute and elapsed time follow in me-elapsed, 3.MD.1).
   Tool: the C7 clock (g23/clock.js) in set mode (drag the long hand; the short hand follows) and read mode (write the
   time with ▲ ▼ and a.m./p.m.). Students tell and write time to the nearest five minutes, count the long hand in fives,
   and choose a.m. or p.m. from what is happening in the school day.
   The detective separates: swapping the hands (the long hand read as the hour), reading the hour the short hand is
   nearest instead of the one it has passed (2:45 read as 3:45), reading the long hand's number as the minutes (the 9
   read as 9 minutes), and mixing up a.m. and p.m.
   Contexts (AISR school day): the school bus, lunch, the midday prayer break as a timetable slot (never the maths
   object), a class trip and Friday family time; a train in London and a piano lesson in Seoul for transfer.
   Every time, wrong reading and answer is computed from the clock numbers by the helpers below. */
(function () {
  var S = G23.S;
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function words(n) { var h = Math.floor(n / 100), r = n % 100, out = []; if (h) out.push(NUM[h] + ' hundred'); if (r || !h) out.push(r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : '')); return out.join(' '); }
  function two(m) { return (m < 10 ? '0' : '') + m; }
  // a written time: 4:45, or 4:45 p.m.
  function T(h, m, ap) { return h + ':' + two(m) + (ap ? (ap === 'am' ? ' a.m.' : ' p.m.') : ''); }
  function dot(t) { return /\.$/.test(t) ? t : t + '.'; } // ends a sentence with a time, without a.m.. twice
  function sayTime(h, m) { h = +h; m = +m; return words(h) + ' ' + (m === 0 ? 'o\'clock' : m < 10 ? 'oh ' + words(m) : words(m)); }
  // the spoken form of a caption: times and numbers in words
  function sp(c) { return c.replace(/(\d{1,2}):(\d{2})/g, function (_, h, m) { return sayTime(h, m); }).replace(/−/g, ' minus ').replace(/\+/g, ' plus ').replace(/\d+/g, function (x) { return words(+x); }).replace(/ {2,}/g, ' ').replace(/ ([.,?!:])/g, '$1').trim(); }
  function Q(c, s) { var t = s || sp(c); return t === c ? S(c) : S(c, t); }

  /* ---------- clock arithmetic ---------- */
  function nextH(h) { return h % 12 + 1; }
  // what a student who swaps the hands would read: the long hand's number as the hour, the short hand's as minutes
  function swapOf(h, m) { return { h: m === 0 ? 12 : m / 5, m: (h % 12) * 5 }; }
  function fives(m) { return m / 5; } // the number the long hand points at
  function guard(h, m) {
    if (m % 5 || h < 1 || h > 12) throw new Error('me-time: ' + h + ':' + m + ' is not on a five-minute mark');
    var sw = swapOf(h, m); if (sw.h === h && sw.m === m) throw new Error('me-time: swapping the hands of ' + h + ':' + m + ' gives the same time');
  }
  function fig(h, m, extra) { var c = { mode: 'read', h: h, m: m }; for (var k in extra || {}) c[k] = extra[k]; return { tool: 'clock', cfg: c }; }
  function bare(x) { delete x.group; return x; } // a screen inside a bank item takes the item's group
  function shop(items) { return '<div class="pv-shop">' + items.map(function (x) { return '<div><span class="pv-ico">' + x[0] + '</span><b>' + x[1] + '</b>' + (x[2] || '') + '</div>'; }).join('') + '</div>'; }

  /* ---------- the detective: what a wrong time might mean ---------- */
  function detectTime(h, m, ap) {
    var sw = swapOf(h, m);
    return function (st) {
      if (!st || st.h == null || st.m == null) return ['slip'];
      if (st.h === h && st.m === m) return ap && st.ampm && st.ampm !== ap ? ['ampm'] : ['slip'];
      if (st.h === sw.h && st.m === sw.m) return ['hands-swap'];
      if (st.h === nextH(h) && st.m === m) return ['hour-next'];
      if (st.h === h && (st.m === fives(m) || (m > 0 && m <= 11 && st.m === m * 5))) return ['minute-number'];
      if (st.m === (h % 12) * 5) return ['hands-swap']; // the long hand put on the hour number
      return ['slip'];
    };
  }

  /* ---------- tasks ---------- */
  // read mode: the clock shows h:m; the student writes it
  function readItem(h, m, ap, o) {
    o = o || {}; guard(h, m);
    var dH = Q('Look at the short hand. ~ Which number has it just passed?'), dM = Q('Count by fives to the long hand.'), dA = Q('Is it morning or afternoon?');
    return { group: o.group || 'read', dim: 'procedure', claim: 'read5', kind: 'tool', tool: 'clock',
      cfg: { mode: 'read', h: h, m: m, ampm: ap || false, step: 5, labels: o.labels || 'toggle' }, data: { time: T(h, m, ap) },
      say: o.say || Q('Write the time.'), check: function (st) { return !!st && st.same === true; }, example: { h: h, m: m, ampm: ap || null },
      detect: detectTime(h, m, ap), diag: function (st) { if (!st) return null; if (st.h !== h) return dH; if (st.m !== m) return dM; return dA; },
      done: o.done || Q('Yes! ~ It is ' + dot(T(h, m, ap))), support: o.support || undefined };
  }
  // set mode: the clock starts at sh o'clock; the student moves the long hand (and a.m./p.m.) to h:m
  function setItem(h, m, ap, sh, o) {
    o = o || {}; guard(h, m); sh = sh || 12;
    var dH = Q('Check the short hand. ~ It should be past the ' + h + '.'), dM = Q('The long hand shows the minutes. ~ Count by fives.'), dA = Q(ap === 'pm' ? 'Is it a.m. or p.m.? ~ It is after midday.' : 'Is it a.m. or p.m.? ~ It is in the morning.');
    return { group: o.group || 'set', dim: 'procedure', claim: 'set5', kind: 'tool', tool: 'clock',
      cfg: { mode: 'set', h: sh, m: 0, ampm: ap ? (o.startAp || 'am') : false, step: 5, readout: o.readout || 'toggle', labels: o.labels || 'toggle' }, data: { time: T(h, m, ap) },
      say: o.say || Q('Set the clock to ' + dot(T(h, m, ap))),
      check: function (st) { return !!st && st.h === h && st.m === m && (!ap || st.ampm === ap); }, example: { h: h, m: m, ampm: ap || null },
      detect: detectTime(h, m, ap), diag: function (st) { if (!st) return null; if (st.m !== m) return dM; if (st.h !== h) return dH; return dA; },
      done: o.done || Q('Yes! ~ That is ' + dot(T(h, m, ap))), support: o.support || undefined };
  }
  // which time does the clock show? each wrong choice is a reading the detective can name
  function whichItem(h, m, rot, o) {
    o = o || {}; guard(h, m);
    var sw = swapOf(h, m), opts = [[T(h, m), []], [T(nextH(h), m), ['hour-next']], [T(sw.h, sw.m), ['hands-swap']]];
    if (fives(m) >= 2) opts.push([T(h, fives(m)), ['minute-number']]);
    var seen = {}; opts.forEach(function (x) { if (seen[x[0]]) throw new Error('me-time: duplicate choice ' + x[0]); seen[x[0]] = 1; });
    var order = opts.map(function (_, i) { return (i + rot) % opts.length; });
    return { group: 'which', dim: 'concept', claim: 'hands', kind: 'choose', fig: fig(h, m, o.labels ? { labels: 'show' } : null),
      choices: order.map(function (i) { return opts[i][0]; }), ans: order.indexOf(0), detect: function (i) { return opts[order[i]] ? opts[order[i]][1] : []; },
      say: o.say || Q('What time does the clock show?'), hint: Q('The short hand tells the hour it has passed.'), right: Q('Yes! ~ ' + T(h, m) + '.') };
  }
  // the long hand points at a number: how many minutes?
  function fivesItem(n, h, o) {
    o = o || {}; var ans = n * 5; guard(h, ans);
    return { support: o.support || undefined, group: 'fives', dim: 'concept', claim: 'five', kind: 'dial', ans: ans, data: { calc: [n, '×', 5] }, dial: { places: ['t', 'o'] }, fig: fig(h, ans, o.labels ? { labels: 'show' } : null),
      detect: function (v) { if (v === n) return ['minute-number']; return ['slip']; },
      say: o.say || Q('The long hand points at the ' + n + '. ~ How many minutes after the hour?'), done: Q(n + ' fives make ' + ans + '. ~ ' + ans + ' minutes.') };
  }
  // a.m. or p.m. from what is happening
  function ampmItem(what, h, m, ap, o) {
    o = o || {}; var ch = ['a.m.', 'p.m.'];
    return Object.assign({ group: 'ampm', dim: 'concept', claim: 'ampm', kind: 'choose', choices: ch, ans: ap === 'am' ? 0 : 1, detect: function (i) { return i === (ap === 'am' ? 0 : 1) ? [] : ['ampm']; },
      say: Q(what + ' at ' + T(h, m) + '. ~ a.m. or p.m.?'), hint: Q('a.m. is from midnight to midday. ~ p.m. is after midday.'), right: Q('Yes! ~ ' + dot(T(h, m, ap))) }, o);
  }

  /* ---------- more than one way (the Flexible dimension): the same time on the analogue clock, the digital clock and in words ---------- */
  function flat(x) { delete x.group; delete x.dim; delete x.claim; delete x.support; return x; } // a screen inside a twoways item takes the item's group, dim and claim
  var WORD = { 15: 'quarter past', 30: 'half past', 45: 'quarter to' };
  function inWords(h, m) { return WORD[m] + ' ' + (m === 45 ? nextH(h) : h); }
  // two screens, both scored: read the analogue clock as a digital time, then say the same time in words
  function flexWords(h, m, rot) {
    guard(h, m);
    var right = inWords(h, m), wrongH = m === 45 ? WORD[m] + ' ' + h : WORD[m] + ' ' + nextH(h);
    var opts = [[right, []], [wrongH, m === 45 ? ['slip'] : ['hour-next']], [T(h, fives(m)), ['minute-number']]], order = opts.map(function (_, i) { return (i + rot) % opts.length; });
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      flat(readItem(h, m, false, { say: Q('Write the time on the digital clock.') })),
      { kind: 'choose', fig: fig(h, m), choices: order.map(function (i) { return opts[i][0]; }), ans: order.indexOf(0), detect: function (i) { return opts[order[i]][1].length ? opts[order[i]][1] : ['slip']; },
        say: Q('Now say ' + T(h, m) + ' a second way. ~ Which words tell the same time?'), hint: Q('Where is the long hand?'), right: Q('Yes! ~ ' + T(h, m) + ' is ' + right + '.') }
    ] };
  }
  // set the analogue clock to a digital time, then pick the digital clock that shows the same time
  function flexSet(h, m, rot) {
    guard(h, m);
    var sw = swapOf(h, m), opts = [[T(h, m), []], [T(nextH(h), m), ['hour-next']], [T(sw.h, sw.m), ['hands-swap']]], order = opts.map(function (_, i) { return (i + rot) % opts.length; });
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      flat(setItem(h, m, false, h, { say: Q('The digital clock says ' + T(h, m) + '. ~ Show it on this clock.') })),
      { kind: 'choose', fig: fig(h, m), big: true, choices: order.map(function (i) { return opts[i][0]; }), ans: order.indexOf(0), detect: function (i) { return opts[order[i]][1].length ? opts[order[i]][1] : ['slip']; },
        say: Q('Here is a clock with hands. ~ Which digital time shows the same time?'), hint: Q('The short hand tells the hour it has passed.'), right: Q('Yes! ~ ' + T(h, m) + ', ~ two ways.') }
    ] };
  }
  function flexSupport() {
    var opts = ['half past 6', 'half past 7', '6:06'];
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', support: true, kind: 'choose', fig: fig(6, 30, { labels: 'show' }), choices: opts, ans: 0,
      detect: function (i) { return i === 1 ? ['hour-next'] : i === 2 ? ['minute-number'] : ['slip']; },
      say: Q('The clock shows 6:30. ~ The long hand is halfway round. ~ Which words say the same time?'), hint: Q('The short hand has passed the 6.'), right: Q('Yes! ~ 6:30 is half past 6.') };
  }
  function microTwoWays() {
    return { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: fig(3, 15, { labels: 'show' }), say: Q('One time, three ways. ~ The clock with hands. ~ The digital clock: ~ 3:15. ~ And words: ~ quarter past 3.') },
      flat(setItem(4, 45, false, 4, { readout: 'show', labels: 'show', say: Q('Quarter to 5 is 4:45. ~ Set the clock to 4:45.') }))
    ] };
  }

  G23.module({
    id: 'me-time', title: 'Telling time', grade: '2', strand: 'Measurement', icon: '🕐', retainGroups: ['which', 'read', 'set'],
    claims: {
      hands: 'Knows the short hand shows the hour it has passed and the long hand shows the minutes',
      five: 'Counts the long hand in fives (pointing at the 9 means 45 minutes)',
      read5: 'Reads a clock to the nearest five minutes and writes the time',
      set5: 'Shows a written time on a clock, with the short hand in the right place',
      ampm: 'Chooses a.m. or p.m. from what is happening in the day',
      apply: 'Uses time words (half past, quarter past) and puts times in order',
      'flexible': 'Shows the same time more than one way: on a clock with hands, as a digital time, and in words'
    },
    misconceptions: {
      'hands-swap': { label: 'Swaps the hour and minute hands', foundational: true, warmup: 'clk-long-short' },
      'hour-next': { label: 'Reads the hour the short hand is nearest, not the one it has passed (2:45 read as 3:45)', warmup: 'clk-hour-passed' },
      'minute-number': { label: 'Reads the long hand\'s number as the minutes (the 9 read as 9 minutes)', foundational: true, warmup: 'clk-fives' },
      ampm: { label: 'Mixes up a.m. and p.m.', warmup: 'clk-ampm' }
    },
    probes: {
      // a short hand between 2 and 3: does the student pick the passed hour, the nearer hour, or read the long hand?
      'hour-next': { confirm: [1], alt: { 2: 'hands-swap' },
        screen: { kind: 'choose', fig: fig(2, 50), say: Q('Quick question. ~ What hour does the short hand show?'), choices: ['2: it has passed the 2', '3: it is nearer the 3', '10: the long hand is on the 10'], ans: 0 } },
      'hands-swap': { confirm: [1],
        screen: { kind: 'choose', fig: fig(4, 15), say: Q('Quick question. ~ Which hand tells the minutes?'), choices: ['The long hand', 'The short hand'], ans: 0 } },
      'minute-number': { confirm: [0],
        screen: { kind: 'choose', fig: fig(6, 20), say: Q('Quick question. ~ The long hand is on the 4. ~ How many minutes past 6?'), choices: ['4 minutes', '20 minutes', '40 minutes'], ans: 1 } },
      ampm: { confirm: [1],
        screen: { kind: 'choose', say: Q('Quick question. ~ School starts at 7:30 in the morning. ~ Is that a.m. or p.m.?'), choices: ['a.m.', 'p.m.'], ans: 0 } }
    },
    warmups: {
      'clk-long-short': { title: 'Which hand is which?', skill: 'me-time',
        demo: { skin: 'blocks', o: 5, readout: 'live', tool: 'clock', cfg: { mode: 'set', h: 4, m: 15, step: 5, readout: 'show', labels: 'show' } },
        launch: 'Show 4:15 on the clock. Say: "Omar read this as 3:20. Noura read it as 4:15. Who is right?" Thumbs for Omar or Noura.',
        steps: ['Take votes before explaining.', 'Point to the short hand: it has just passed the 4, so the hour is 4. Point to the long hand on the 3 and count by fives: 15.', 'Show how Omar read the long hand as the hour. Drag the long hand round once and watch the short hand creep to 5.'],
        talk: ['Why does the short hand move so slowly?', 'Long hand, long word: minutes. Can you make up another way to remember?'],
        listen: 'Listen for "the short hand is the hour". Students who say 3:20 are reading the long hand as the hour.' },
      'clk-hour-passed': { title: '2:45 or 3:45?', skill: 'me-time',
        demo: { skin: 'blocks', o: 5, readout: 'live', tool: 'clock', cfg: { mode: 'set', h: 2, m: 45, step: 5, readout: 'toggle', labels: 'show' } },
        launch: 'Show 2:45. Say: "Faisal says it is 3:45 because the short hand is nearly at 3. Lina says 2:45." Vote.',
        steps: ['Start the clock at 2:00 and move the long hand on in fives. Stop at 2:30, 2:45 and 2:55: the short hand has not reached the 3.', 'Move to 3:00 together. Only now does the hour change.', 'Read 2:45 again: the short hand has passed the 2.'],
        talk: ['When does the hour change to 3?', 'Is the short hand nearer the 2 or the 3 at 2:45? Which hour is it?'],
        listen: 'Listen for "it has passed the 2 but not reached the 3". Students who say 3:45 read the nearest number.' },
      'clk-fives': { title: 'The 9 means 45', skill: 'me-time',
        demo: { skin: 'blocks', t: 4, o: 5, readout: 'live', tool: 'clock', cfg: { mode: 'set', h: 5, m: 0, step: 5, readout: 'show', labels: 'toggle' } },
        launch: 'Point the long hand at the 9. Ask: "How many minutes after the hour? 9 or 45?"',
        steps: ['Move the long hand from the 12 to the 1: 5 minutes. On to the 2: 10 minutes.', 'Count by fives together as it moves to the 9: 5, 10 … 45. Show the minute numbers to check.', 'Try the 4 and the 11 the same way.'],
        talk: ['Why do we count by fives for the long hand?', 'How many minutes is it all the way round?'],
        listen: 'Listen for counting in fives. Students who say 9 minutes read the number, not the minutes.' },
      'clk-ampm': { title: 'Morning or afternoon?', skill: 'me-time',
        demo: { skin: 'blocks', o: 7, readout: 'live', tool: 'clock', cfg: { mode: 'set', h: 7, m: 0, ampm: 'am', step: 5, readout: 'show' } },
        launch: 'Say: "The bus comes at 6:45, and the bus home leaves at 2:45. Are they both a.m.?"',
        steps: ['Draw a day line from midnight to midnight with midday in the middle.', 'Place the morning bus, lunch, the midday break and the bus home on it.', 'Label the morning half a.m. and the afternoon half p.m.'],
        talk: ['Is midday a.m. or p.m.? What happens just after it?', 'Name something you do at 8:00 a.m. and something at 8:00 p.m.'],
        listen: 'Listen for "a.m. is before midday". Students who choose by the number are not thinking about the day.' }
    },
    fb: {
      right: [S('Yes! ~ That\'s it.'), S('You got it!'), S('Well done!')],
      tryAgain: S('Not quite. ~ Have another try.'), onePlace: S('Try one step at a time.'),
      reveal: S('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: S('Not this time. ~ Here is the answer. ~ Next, ~ let\'s look at it together.'),
      showMe: S('Here is one way. ~ Take a look.'),
      slip: S('That looks like a small slip. ~ Here is the answer. ~ Let\'s try another one.'),
      reversed: S('Check the digits.'), packOnes: S('Check the ones.'), packTens: S('Check the tens.'), checkH: S('Check the hundreds.'), checkT: S('Check the tens.'), checkO: S('Check the ones.'), zeroTens: S('The tens digit is zero.'), zeroOnes: S('The ones digit is zero.'),
      dialHint: S('Not quite. ~ Count by fives to the long hand.'),
      solveHint: S('Not quite. ~ Count by fives.'),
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
      /* 1. challenge: a real clock before any teaching */
      { key: 'challenge', screens: [
        { kind: 'choose', predict: true, fig: fig(6, 45), say: Q('Noura\'s bus comes at 6:45 in the morning. ~ Her clock looks like this. ~~ What time is it?'),
          choices: ['7:45', '6:45', '9:30'], after: Q('Let\'s find out how to read it.') },
        { kind: 'talk', fig: fig(6, 45, { labels: 'show' }), say: Q('The long hand is on the 9: ~ 45 minutes. ~ The short hand has passed the 6. ~ It is 6:45: ~ bus time!') }
      ] },

      /* 2. explore: the long hand goes round once; watch the short hand */
      { key: 'explore', screens: [
        { kind: 'tool', tool: 'clock', cfg: { mode: 'set', h: 7, m: 0, step: 5, readout: 'show', labels: 'show', hours: false }, example: { h: 8, m: 0 },
          say: Q('Drag the red long hand all the way round, ~ to 8:00. ~ Watch the short hand.'), goal: function (st) { return !!st && st.h === 8 && st.m === 0; },
          goalSay: Q('The long hand went round once: ~ 60 minutes. ~ The short hand moved from 7 to 8: ~ one hour.') }
      ] },

      /* 3. predict, then see; always, sometimes or never */
      { key: 'discover', screens: [
        { kind: 'choose', predict: true, fig: fig(3, 0), say: Q('At 3:30, ~ where will the short hand be?'), choices: ['Right on the 3', 'Halfway from 3 to 4', 'On the 4'], after: Q('Let\'s set the clock and see.') },
        Object.assign(setItem(3, 30, false, 3, { readout: 'show', labels: 'show', say: Q('Set the clock to 3:30. ~ Watch the short hand.'), done: Q('At 3:30 the short hand is halfway from 3 to 4. ~ It has passed the 3.') }), { ev: 'visual', group: null, claim: 'hands' }),
        { kind: 'choose', ev: 'visual', claim: 'hands', say: Q('Always, sometimes, or never? ~ The short hand points right at a number.'), choices: ['Always', 'Sometimes', 'Never'], ans: 1,
          hint: Q('Think about 3:30.'), right: Q('Sometimes! ~ Only at o\'clock. ~ Most of the time it is between two numbers.'), note: 'The hour is the number the short hand has [just passed|is nearest to|points at last].' },
        { kind: 'choose', ev: 'visual', claim: 'five', fig: fig(5, 20, { labels: 'show' }), say: Q('The long hand is on the 4. ~ How many minutes past 5?'), choices: ['4', '20', '40'], ans: 1,
          hint: Q('Count by fives: ~ 5, 10, 15 …'), right: Q('Yes! ~ 4 fives make 20. ~ It is 5:20.'), note: 'Each number is [5|1|10] minutes for the long hand.' }
      ] },

      /* 4. notes: words, then supported clock tasks, then the student completes the notes */
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'talk', ev: null, fig: { html: shop([['🕐', 'hour', 'ساعة'], ['⏱️', 'minute', 'دقيقة'], ['🌅', 'a.m.', 'صباحًا'], ['🌇', 'p.m.', 'مساءً']]) }, say: Q('Our words: ~ hour, ~ minute, ~ a.m. ~ and p.m.') },
        Object.assign(readItem(10, 25, 'am', { group: null, labels: 'show', say: Q('Break starts here. ~ It is morning. ~ Write the time.') }), { note: 'The [short|long] hand shows the hour.' }),
        Object.assign(setItem(2, 45, 'pm', 2, { group: null, labels: 'show', say: Q('The bus home leaves at 2:45 p.m. ~ Set the clock.') }), { note: 'p.m. means [after midday|before midday].' }),
        { kind: 'mynotes', ev: null, say: S('Now write your notes. ~ Tap the missing word in each one.') }
      ] },

      /* 5. guided: decide what to do, find the mistake, read with hints */
      { key: 'guided', groups: ['steps', 'mistake', 'read'], bank: [
        { group: 'steps', dim: 'procedure', claim: 'hands', kind: 'choose', ev: 'guided', fig: fig(8, 40), say: Q('To read this clock, ~ what do you look at first?'),
          choices: ['The short hand: which hour has it passed?', 'The biggest number', 'The long hand: that is the hour'], ans: 0, hint: Q('Which hand tells the hour?'), right: Q('Yes! ~ It has passed the 8. ~ Then count fives to the long hand: ~ 40. ~ 8:40.') },
        { group: 'steps', dim: 'procedure', claim: 'five', kind: 'choose', ev: 'guided', fig: fig(11, 35), say: Q('The short hand has passed the 11. ~ The long hand is on the 7. ~ What next?'),
          choices: ['Count by fives to the 7: 35', 'Say 7 minutes', 'Say 7 o\'clock'], ans: 0, hint: Q('The long hand counts in fives.'), right: Q('Yes! ~ 11:35.') },
        { group: 'steps', dim: 'flexible', claim: 'read5', kind: 'choose', ev: 'guided', fig: fig(4, 30), say: Q('This clock shows 4:30. ~ What is another way to say it?'),
          choices: ['half past 4', 'half past 5', '4 and a half minutes'], ans: 0, hint: Q('The long hand has gone half way round.'), right: Q('Yes! ~ 4:30 and half past 4 are the same time.') },
        { group: 'mistake', dim: 'concept', claim: 'hands', kind: 'choose', ev: 'guided', fig: fig(3, 45), say: Q('Faisal read this clock as 4:45. ~~ Is he right?'),
          choices: ['Yes, it is 4:45', 'No: it has passed the 3, so 3:45', 'No: it is 9:20'], ans: 1, hint: Q('Has the short hand reached the 4 yet?'), right: Q('Right! ~ The short hand is nearly at 4, ~ but it has only passed the 3. ~ 3:45.') },
        { group: 'mistake', dim: 'concept', claim: 'hands', kind: 'choose', ev: 'guided', fig: fig(10, 15), say: Q('Lina read this clock as 3:50. ~~ Is she right?'),
          choices: ['Yes, it is 3:50', 'No: she swapped the hands, it is 10:15', 'No: it is 3:10'], ans: 1, hint: Q('Which hand is the short hand?'), right: Q('Right! ~ The short hand is just past 10. ~ The long hand on the 3 is 15 minutes. ~ 10:15.') },
        Object.assign(readItem(12, 20, 'pm', { say: Q('Lunch starts here. ~ It is after midday. ~ Write the time.') }), { ev: 'guided' }),
        Object.assign(readItem(1, 55, 'pm', { say: Q('The class trip bus is back. ~ It is afternoon. ~ Write the time.') }), { ev: 'guided' })
      ] },

      /* 6. on my own: which time, read, set, count fives, a.m. or p.m. */
      { key: 'own', ev: 'independent', adaptive: true, groups: ['which', 'read', 'set', 'fives', 'ampm', 'twoways'], bank: [
        whichItem(2, 45, 1), whichItem(9, 50, 2), whichItem(7, 40, 3), whichItem(5, 55, 1),
        Object.assign(whichItem(4, 35, 0, { labels: true, say: Q('The short hand has passed the 4. ~ What time is it?') }), { support: true }),
        { group: 'which', dim: 'concept', support: true, micro: true, microFor: ['hour-next'], screens: [
          { kind: 'talk', fig: fig(2, 45, { labels: 'show' }), say: Q('The short hand is near the 3, ~ but it has not reached it. ~ It has passed the 2, ~ so the hour is 2. ~ It is 2:45.') },
          bare(readItem(8, 50, false, { labels: 'show', say: Q('Now you try. ~ Which hour has the short hand passed?') }))
        ] },
        readItem(4, 50, 'pm', { say: Q('The family leaves for Friday family time. ~ It is afternoon. ~ Write the time.') }),
        readItem(7, 25, 'am', { say: Q('The school bus comes. ~ It is morning. ~ Write the time.') }),
        readItem(11, 40, 'am', { say: Q('The class trip starts. ~ It is morning. ~ Write the time.') }),
        readItem(1, 10, 'pm', { say: Q('Lessons start again after lunch. ~ Write the time.') }),
        readItem(9, 35, 'am', { labels: 'show', support: true, say: Q('The minute numbers are showing. ~ It is morning. ~ Write the time.') }),
        { group: 'read', dim: 'concept', support: true, micro: true, microFor: ['hands-swap'], screens: [
          { kind: 'talk', fig: fig(4, 15, { labels: 'show' }), say: Q('The short hand is the hour hand. ~ The long hand is the minute hand. ~ Long hand, ~ long word: ~ minutes. ~ This is 4:15.') },
          bare(setItem(10, 20, false, 10, { readout: 'show', labels: 'show', say: Q('Drag the long hand to show 20 minutes. ~ Watch the short hand.') }))
        ] },
        setItem(3, 25, 'pm', 3, { say: Q('Art club ends at 3:25 p.m. ~ Set the clock.') }),
        setItem(12, 10, 'pm', 12, { say: Q('The midday prayer break starts at 12:10 p.m. ~ Set the clock.') }),
        setItem(6, 50, 'am', 6, { say: Q('Omar\'s bus comes at 6:50 a.m. ~ Set the clock.') }),
        setItem(8, 5, 'pm', 8, { startAp: 'pm', say: Q('Friday family dinner is at 8:05 p.m. ~ Set the clock.') }),
        setItem(9, 15, 'am', 9, { readout: 'show', labels: 'show', support: true, say: Q('Set the clock to 9:15 a.m. ~ The time shows as you move.') }),
        { group: 'set', dim: 'procedure', support: true, micro: true, microFor: [], screens: [
          { kind: 'talk', fig: fig(5, 30, { labels: 'show' }), say: Q('To set 5:30, ~ move the long hand to 30 minutes, ~ on the 6. ~ The short hand moves too, ~ halfway past the 5.') },
          bare(setItem(5, 30, false, 5, { readout: 'show', labels: 'show', say: Q('Now you set 5:30.') }))
        ] },
        fivesItem(9, 4), fivesItem(4, 10), fivesItem(10, 7), fivesItem(7, 2),
        fivesItem(5, 3, { labels: true, support: true, say: Q('The long hand is on the 5. ~ Count by fives. ~ How many minutes?') }),
        { group: 'fives', dim: 'concept', support: true, micro: true, microFor: ['minute-number'], screens: [
          { kind: 'talk', fig: fig(4, 45, { labels: 'show' }), say: Q('For the long hand, ~ each number is 5 minutes. ~ Count by fives: ~ 5, 10, 15, 20 … ~ The 9 means 45 minutes, ~ not 9.') },
          bare(fivesItem(8, 6, { labels: true, say: Q('Now you try. ~ The long hand is on the 8. ~ Count by fives.') }))
        ] },
        ampmItem('The school bus picks you up', 6, 45, 'am'),
        ampmItem('Friday family dinner', 7, 30, 'pm'),
        ampmItem('The bus home leaves', 2, 40, 'pm'),
        ampmItem('Lunch starts', 11, 45, 'am'),
        ampmItem('The first lesson starts', 7, 50, 'am', { support: true, fig: { html: shop([['🌅', 'a.m.', 'midnight to midday'], ['🌇', 'p.m.', 'midday to midnight']]) } }),
        { group: 'ampm', dim: 'concept', support: true, micro: true, microFor: ['ampm'], screens: [
          { kind: 'talk', fig: { html: shop([['🌅', 'a.m.', 'bus, first lesson'], ['☀️', '12:00', 'midday'], ['🌇', 'p.m.', 'bus home, dinner']]) }, say: Q('a.m. is from midnight to midday: ~ the morning. ~ p.m. is from midday to midnight: ~ afternoon and evening.') },
          bare(ampmItem('The bus home', 2, 35, 'pm'))
        ] },
        flexWords(4, 15, 0), flexWords(2, 45, 1), flexSet(7, 25, 2), flexSet(10, 20, 1),
        flexSupport(), microTwoWays()
      ] },

      /* 7. transfer: new kinds of task in new places (time words; putting times in order) */
      { key: 'transfer', ev: 'transfer', groups: ['words', 'order'], bank: (function () {
        // a time said in words: each wrong choice is a reading the detective can name
        function wordsItem(say, h, m, ap, rot) {
          var opts = [[T(h, m, ap), []], [T(nextH(h), m, ap), ['hour-next']], [T(h, m, ap === 'am' ? 'pm' : 'am'), ['ampm']], [T(h, fives(m), ap), ['minute-number']]];
          var order = opts.map(function (_, i) { return (i + rot) % opts.length; });
          return { group: 'words', claim: 'apply', kind: 'choose', choices: order.map(function (i) { return opts[i][0]; }), ans: order.indexOf(0), detect: function (i) { return opts[order[i]] ? opts[order[i]][1] : []; }, say: Q(say) };
        }
        // which comes first or last in the day? choosing by the number alone ignores a.m. and p.m.
        function orderItem(say, list, latest) {
          var mins = list.map(function (x) { return (x[1] % 12 + (x[3] === 'pm' ? 12 : 0)) * 60 + x[2]; }), best = mins.indexOf(latest ? Math.max.apply(null, mins) : Math.min.apply(null, mins));
          var byNum = list.map(function (x) { return x[1] * 60 + x[2]; }), numPick = byNum.indexOf(latest ? Math.max.apply(null, byNum) : Math.min.apply(null, byNum));
          if (numPick === best) throw new Error('me-time: order item does not test a.m. and p.m.');
          return { group: 'order', claim: 'apply', kind: 'choose', choices: list.map(function (x) { return x[0] + ' ' + T(x[1], x[2], x[3]); }), ans: best,
            detect: function (i) { return i === best ? [] : i === numPick ? ['ampm'] : ['slip']; }, say: Q(say) };
        }
        return [
          wordsItem('In London, ~ Daniel\'s train leaves at half past 5 in the afternoon. ~~ Which time is that?', 5, 30, 'pm', 2),
          wordsItem('In Seoul, ~ Ji-woo\'s piano lesson starts at quarter to 10 in the morning. ~~ Which time is that?', 9, 45, 'am', 1),
          orderItem('Which comes first in the school day?', [['Bus home', 1, 50, 'pm'], ['Lunch', 11, 45, 'am'], ['Prayer break', 12, 10, 'pm']], false),
          orderItem('A class trip in Nairobi. ~~ Which comes last in the day?', [['Museum', 10, 15, 'am'], ['Picnic', 12, 30, 'pm'], ['Bus back', 2, 5, 'pm']], true)
        ];
      })() }
    ]
  });
})();
