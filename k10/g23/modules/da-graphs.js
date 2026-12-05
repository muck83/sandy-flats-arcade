/* Module: Picture and bar graphs (da-graphs, Grade 2-3, 2.MD.10, 3.MD.3).
   Make picture graphs and bar graphs from tallies and tables, read them (including scaled graphs where one picture or one
   grid line stands for 2, 4, 5 or 10, half pictures, and bars that stop halfway between lines), and answer "how many more",
   "how many fewer" and "how many in all". Tool: the graph builder (C9, g23/graphs.js), plus still graphs to read.
   The detective separates: counting pictures (or grid squares) as 1 each and ignoring the key, counting half a picture as a
   whole one, reading a bar that stops between lines as the line below or above, adding when the question asks how many
   more, and answering "how many more" with one of the totals.
   Contexts: how we come to school, favourite fruit at the canteen, home languages, Riyadh noon temperatures; transfer in
   Nairobi and Seoul. Every answer is computed from the item's own numbers. */
(function () {
  var S = G23.S;
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function words(n) {
    var h = Math.floor(n / 100), r = n % 100, out = []; if (h) out.push(NUM[h] + ' hundred');
    if (r) out.push(r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : '')); return out.join(' ') || 'zero';
  }
  // the spoken form: numbers in words, signs and degrees read aloud
  function speak(s) {
    return s.replace(/\s*°C/g, ' degrees Celsius').replace(/−/g, 'minus').replace(/\+/g, 'plus').replace(/=/g, 'equals').replace(/×/g, 'times')
      .replace(/½/g, ' and a half').replace(/\d+/g, function (n) { return words(+n); });
  }
  function T(cap, sp) { var s = speak(sp || cap); return s === cap ? S(cap) : S(cap, s); }
  function sayOf(x) { return x.indexOf('¦') >= 0 ? x : T(x); }  // a caption, or a line already made with T
  function mix(base, extra) { extra = extra || {}; Object.keys(extra).forEach(function (k) { if (extra[k] === undefined) delete base[k]; else base[k] = extra[k]; }); return base; }
  function byChoice(map) { return function (i) { return map[i] ? [map[i]] : ['slip']; }; }
  function calc(list) { return list.slice(1).reduce(function (acc, x, i, arr) { return i % 2 ? acc : arr[i] === '+' ? acc + arr[i + 1] : arr[i] === '×' ? acc * arr[i + 1] : acc - arr[i + 1]; }, list[0]); }
  function keys(o) { return Object.keys(o); }
  function lazy(make) { return { get html() { return typeof window.G23Fig !== 'undefined' && window.G23Fig.graph ? make(window.G23Fig) : ''; } }; }

  /* ---------- graphs (configs for the graph builder) ---------- */
  var KID = 'smile';
  function pg(title, given, key, extra) { return Object.assign({ type: 'picture', title: title, categories: keys(given), given: given, key: key, icon: KID }, extra || {}); }
  function bg(title, given, scale, extra) { return Object.assign({ type: 'bar', title: title, categories: keys(given), given: given, scale: scale }, extra || {}); }
  function still(cfg) { return { tool: 'graph', cfg: cfg }; }
  var SCHOOL = 'How we come to school', FRUIT = 'Favourite fruit at the canteen', LANG = 'Home languages in Grade 3', HOT = 'Noon temperature in Riyadh (°C)';

  /* ---------- the detective ---------- */
  // picture graph built from a tally: one picture per vote ignores the key; a half picture rounded up or down is the half
  function detMakePic(data, key) {
    return function (st) {
      if (!st || !st.values || !st.pics) return ['slip'];
      var cs = keys(data).filter(function (c) { return data[c]; });
      if (key !== 1 && cs.every(function (c) { return st.pics[c] === Math.min(data[c], st.max); })) return ['ignore-key'];
      var off = cs.filter(function (c) { return st.values[c] !== data[c]; });
      if (off.length && off.every(function (c) { return data[c] % key && Math.abs(st.values[c] - data[c]) === key / 2; })) return ['half-pic'];
      return ['slip'];
    };
  }
  // bar graph built from a table: a bar left on the line below or above instead of halfway; or bars as tall as the number of squares
  function detMakeBar(data, scale) {
    return function (st) {
      if (!st || !st.values) return ['slip'];
      var off = keys(data).filter(function (c) { return st.values[c] !== data[c]; });
      if (!off.length) return ['slip'];
      if (off.every(function (c) { return Math.abs(st.values[c] - data[c]) === scale / 2; })) return ['between-lines'];
      if (scale > 1 && off.every(function (c) { return Math.abs(st.values[c] * scale - data[c]) < scale; })) return ['ignore-key'];
      return ['slip'];
    };
  }
  function diagPic(data, key) {
    var d = detMakePic(data, key);
    return function (st) {
      var t = d(st)[0];
      if (t === 'ignore-key') return T('That is one picture for each vote. ~ Each picture stands for ' + key + '.');
      if (t === 'half-pic') return T('Check the odd numbers. ~ Half a picture stands for ' + key / 2 + '.');
      return T('Check each row against the tally.');
    };
  }
  function diagBar(data, scale) {
    var d = detMakeBar(data, scale);
    return function (st) {
      var t = d(st)[0];
      if (t === 'between-lines') return T('Some bars need to stop halfway between two lines.');
      if (t === 'ignore-key') return T('The lines count by ' + scale + '. ~ Read the numbers on the side.');
      return T('Check each bar against the table.');
    };
  }

  /* ---------- item helpers (answers computed from the item's numbers) ---------- */
  // read one row of a picture graph (choose): the right number, the number of pictures, and the half picture counted as whole
  function picRead(title, given, key, ask, rot, cap, extra) {
    var pics = given[ask] / key, ans = given[ask], ig = Math.ceil(pics), hw = Math.ceil(pics) * key;
    if (pics % 1 === 0 || pics < 1.5) throw new Error('picRead needs a half picture: ' + title);
    var vals = [ans, ig, hw], tags = [null, 'ignore-key', 'half-pic'], ch = [], map = {}, at = 0;
    for (var i = 0; i < 3; i++) { var f = (i + rot) % 3; ch.push(String(vals[f])); if (tags[f]) map[i] = tags[f]; else at = i; }
    return mix({ group: 'picture', dim: 'procedure', claim: 'read-picture', kind: 'choose', fig: still(pg(title, given, key)), say: sayOf(cap), choices: ch, ans: at,
      data: { n: ans, wrongN: ig }, detect: byChoice(map) }, extra);
  }
  // read one row of a picture graph on the dials
  function picDial(title, given, key, ask, cap, extra) {
    var pics = given[ask] / key, ans = calc([pics, '×', key]);
    return mix({ group: 'picture', dim: 'procedure', claim: 'read-picture', kind: 'dial', fig: still(pg(title, given, key)), ans: ans, data: { calc: [pics, '×', key] }, dial: { places: ['t', 'o'] }, say: sayOf(cap),
      detect: function (v) { if (v === Math.ceil(pics) || v === Math.floor(pics)) return ['ignore-key']; if (v === Math.ceil(pics) * key || v === Math.floor(pics) * key) return pics % 1 ? ['half-pic'] : ['slip']; return ['slip']; } }, extra);
  }
  // read one bar (dial)
  function barRead(title, given, scale, ask, cap, extra) {
    var v0 = given[ask], below = Math.floor(v0 / scale) * scale, above = below + scale;
    return mix({ group: 'bar', dim: 'procedure', claim: 'read-bar', kind: 'dial', fig: still(bg(title, given, scale)), ans: v0, data: { value: v0 }, dial: { places: ['t', 'o'] }, say: sayOf(cap),
      detect: function (v) {
        if (v0 % scale && (v === below || v === above)) return ['between-lines'];
        if (scale > 1 && (v === Math.floor(v0 / scale) || v === Math.ceil(v0 / scale))) return ['ignore-key'];
        if (v0 % scale === 0 && (v === v0 - scale || v === v0 + scale)) return ['between-lines'];
        return ['slip'];
      } }, extra);
  }
  // how many more / fewer (dial) from a still graph; a and b are the two categories
  function compare(cfg, a, b, cap, extra) {
    var A = cfg.given[a], B = cfg.given[b], ans = Math.abs(A - B), key = cfg.key || cfg.scale || 1;
    var picDiff = Math.abs(Math.ceil(A / key) - Math.ceil(B / key));  // pictures or grid squares counted as 1 each
    return mix({ group: 'compare', dim: 'concept', claim: 'compare', kind: 'dial', fig: still(cfg), ans: ans, data: { calc: [Math.max(A, B), '-', Math.min(A, B)] }, dial: { places: ['t', 'o'] }, say: sayOf(cap),
      detect: function (v) {
        if (v === A + B) return ['add-for-more'];
        if (v === A || v === B) return ['one-total'];
        if (key > 1 && v === picDiff) return ['ignore-key'];
        if (Math.abs(v - ans) === 1 || Math.abs(v - ans) === key) return ['slip'];
        return ['count-error'];
      } }, extra);
  }
  function makePic(title, data, key, cap, extra) {
    return mix({ group: 'make', dim: 'procedure', claim: 'make', kind: 'tool', tool: 'graph', cfg: { type: 'picture', title: title, categories: keys(data), data: data, key: key, icon: KID, table: 'tally', readout: 'toggle' },
      check: function (st) { return !!st && st.matches === true; }, example: { values: data }, detect: detMakePic(data, key), diag: diagPic(data, key), say: sayOf(cap) }, extra);
  }
  function makeBar(title, data, scale, cap, extra) {
    return mix({ group: 'make', dim: 'procedure', claim: 'make', kind: 'tool', tool: 'graph', cfg: { type: 'bar', title: title, categories: keys(data), data: data, scale: scale, table: 'number', readout: 'toggle' },
      check: function (st) { return !!st && st.matches === true; }, example: { values: data }, detect: detMakeBar(data, scale), diag: diagBar(data, scale), say: sayOf(cap) }, extra);
  }
  function pick(group, claim, cap, choices, ans, map, extra) { return mix({ group: group, dim: 'concept', claim: claim, kind: 'choose', say: sayOf(cap), choices: choices, ans: ans, detect: byChoice(map) }, extra); }

  /* ---------- data ---------- */
  var G_CHALLENGE_A = pg('Class A', { Bus: 6, Car: 4 }, 1), G_CHALLENGE_B = pg('Class B', { Bus: 6, Car: 4 }, 2);
  var G_KEY2 = pg(SCHOOL, { Bus: 8, Car: 5, Walk: 6, Metro: 3 }, 2);

  /* ---------- more than one way (the Flexible dimension): the same data as a picture graph and as a bar graph ---------- */
  var FLAT = { group: undefined, dim: undefined, claim: undefined };  // a screen inside a twoways item takes the item's group, dim and claim
  // two screens, both scored: read the picture graph, then show the same data as a bar graph
  function flexPicBar(title, data, key, scale, ask, cap) {
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      picDial(title, data, key, ask, cap, FLAT),
      makeBar(title, data, scale, 'Now show the same data a second way: ~ make a bar graph. ~ The lines count by ' + scale + '.', FLAT)
    ] };
  }
  // read the bar graph, then show the same data as a picture graph
  function flexBarPic(title, data, scale, key, ask, cap) {
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      barRead(title, data, scale, ask, cap, FLAT),
      makePic(title, data, key, 'Now show the same data a second way: ~ make a picture graph. ~ Each picture is ' + key + '.', FLAT)
    ] };
  }
  function flexSupport() {
    return picDial(SCHOOL, { Bus: 8, Car: 5 }, 2, 'Car', 'The bar graph says 5 children come by car. ~ The picture graph shows the same data. ~ Each picture is 2. ~ How many come by car?', { group: 'twoways', dim: 'flexible', claim: 'flexible', support: true });
  }
  function microTwoWays() {
    return { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: still(bg(FRUIT, { Dates: 6, Apples: 3 }, 2, { readout: 'live' })), say: T('The same votes, ~ two ways. ~ In a picture graph with a key of 2, ~ 6 dates is 3 pictures. ~ In a bar graph counting by 2, ~ the dates bar stops at the 6 line.') },
      barRead(FRUIT, { Dates: 6, Apples: 3 }, 2, 'Apples', 'Apples has 1 picture and a half. ~ How many is that on the bar graph?', { group: undefined, dim: undefined, done: T('3: ~ halfway between 2 and 4.') })
    ] };
  }

  G23.module({
    id: 'da-graphs', title: 'Picture and bar graphs', grade: '3', strand: 'Data', icon: '📊', retainGroups: ['picture', 'bar', 'compare'],
    claims: {
      'make': 'Makes a picture graph or bar graph from a tally chart or table, with a key or scale',
      'read-picture': 'Reads a picture graph using the key, including half pictures',
      'read-bar': 'Reads a bar graph whose scale counts by 2, 5 or 10, including bars that stop halfway between lines',
      'compare': 'Answers "how many more" and "how many fewer" by finding the difference',
      'scale': 'Chooses a key or scale that fits the data',
      'apply': 'Uses graphs in new settings: totals across a scaled graph, and choosing a key',
      'flexible': 'Shows the same data more than one way: as a picture graph and as a bar graph'
    },
    misconceptions: {
      'ignore-key': { label: 'Counts pictures or grid squares as 1 each, ignoring the key or scale', foundational: true, warmup: 'gr-key' },
      'half-pic': { label: 'Counts half a picture as a whole picture', warmup: 'gr-half' },
      'between-lines': { label: 'Reads a bar that stops between grid lines as the line below or above', warmup: 'gr-scale' },
      'add-for-more': { label: 'Adds the two amounts when asked how many more or fewer', foundational: true, warmup: 'gr-more' },
      'one-total': { label: 'Answers "how many more" with one of the totals', warmup: 'gr-more' },
      'count-error': { label: 'Counting or calculation errors, no clear pattern yet' }
    },
    probes: {
      'ignore-key': { confirm: [0],
        screen: { kind: 'choose', fig: still(pg(SCHOOL, { Bus: 8, Car: 6 }, 2)), say: T('Quick question. ~ Look at the key. ~ What does one picture stand for?'), choices: ['1 child', '2 children', '8 children'], ans: 1 } },
      // "2 children" counts the half as a whole picture; "half a child" reads the picture without the key
      'half-pic': { confirm: [1], alt: { 2: 'ignore-key' },
        screen: { kind: 'choose', fig: still(pg(SCHOOL, { Bus: 7, Car: 4 }, 2)), say: T('Quick question. ~ Each picture is 2 children. ~ How many does half a picture stand for?'), choices: ['1 child', '2 children', 'Half a child'], ans: 0 } },
      'between-lines': { confirm: [0, 2],
        screen: { kind: 'choose', fig: still(bg(FRUIT, { Dates: 7, Apples: 4 }, 2)), say: T('Quick question. ~ The dates bar stops halfway between 6 and 8. ~ What number is that?'), choices: ['6', '7', '8'], ans: 1 } },
      'add-for-more': { confirm: [0], alt: { 2: 'one-total' },
        screen: { kind: 'choose', fig: still(bg(FRUIT, { Dates: 9, Apples: 5 }, 1)), say: T('Quick question. ~ How many more chose dates than apples? ~ What should we do?'), choices: ['9 + 5', '9 − 5', 'Just read 9'], ans: 1 } },
      'one-total': { confirm: [0], alt: { 2: 'add-for-more' },
        screen: { kind: 'choose', fig: still(bg(FRUIT, { Dates: 9, Apples: 5 }, 1)), say: T('Quick question. ~ 9 chose dates. ~ 5 chose apples. ~ How many more chose dates?'), choices: ['9', '4', '14'], ans: 1 } }
    },
    warmups: {
      'gr-key': { title: 'What does one picture stand for?', skill: 'da-graphs',
        demo: { tool: 'graph', cfg: { type: 'picture', title: 'How we come to school', categories: ['Bus', 'Car', 'Walk'], given: { Bus: 8, Car: 6, Walk: 4 }, key: 2, icon: 'smile', readout: 'toggle' } },
        launch: 'Show the picture graph with the key covered. Ask: "How many children come by bus?" Most will say 4. Then uncover the key: each picture = 2.',
        steps: ['Count the bus row together by twos: 2, 4, 6, 8.', 'Change the key to 5 (keyChoice) and ask how the numbers change while the pictures stay.', 'Ask: why would anyone use a key bigger than 1?'],
        talk: ['Why do we read the key before anything else?', 'What would 4 pictures mean if each picture stood for 10?'],
        listen: 'Listen for "count by the key". Students who say 4 are counting pictures.' },
      'gr-half': { title: 'Half a picture', skill: 'da-graphs',
        demo: { tool: 'graph', cfg: { type: 'picture', title: 'Favourite fruit', categories: ['Dates', 'Apples'], given: { Dates: 7, Apples: 4 }, key: 2, icon: 'smile', readout: 'toggle' } },
        launch: 'Show Dates with 3½ pictures, key 2. Ask: "Faisal says 8. Lina says 7. Who is right?"',
        steps: ['Count the whole pictures by twos: 2, 4, 6.', 'Ask what half of 2 is. Add 1: 7.', 'Try a key of 10: what is half a picture now?'],
        talk: ['How can you show 7 votes when each picture is 2?', 'When can we not use a half picture?'],
        listen: 'Listen for "half of the key". Students who say 8 count the half as a whole picture.' },
      'gr-scale': { title: 'Between the lines', skill: 'da-graphs',
        demo: { tool: 'graph', cfg: { type: 'bar', title: 'Noon temperature in Riyadh (°C)', categories: ['Sun', 'Mon', 'Tue'], given: { Sun: 35, Mon: 40, Tue: 45 }, scale: 10, readout: 'toggle' } },
        launch: 'Show the Sunday bar, halfway between 30 and 40. Ask: "What was the temperature?" Collect 30, 35, 40.',
        steps: ['Put a ruler across from the top of the bar to the scale.', 'Ask: what number is halfway between 30 and 40?', 'Show the numbers to check: 35 °C.'],
        talk: ['How do you read a bar that stops between two lines?', 'Why do the lines count by 10 and not by 1?'],
        listen: 'Listen for "halfway between". Students who say 30 or 40 read the nearest line.' },
      'gr-more': { title: 'How many more?', skill: 'da-graphs',
        demo: { tool: 'graph', cfg: { type: 'bar', title: 'Favourite fruit at the canteen', categories: ['Dates', 'Apples'], given: { Dates: 12, Apples: 4 }, scale: 2, readout: 'live' } },
        launch: 'Show Dates 12 and Apples 4. Ask: "How many more chose dates?" Reem says 16. Omar says 12.',
        steps: ['Draw a line across from the top of the apples bar.', 'Count the part of the dates bar above the line: 8.', 'Write 12 − 4 = 8 and ask when 12 + 4 would be the question.'],
        talk: ['Where is "how many more" on the graph?', 'How is "how many fewer" the same question?'],
        listen: 'Listen for "the difference" or "the part that sticks up". 16 is adding; 12 is reading one total.' }
    },
    howOptions: ['I counted on', 'I counted back', 'I counted by the key', 'I just knew it'],
    fb: {
      right: [S('Yes! ~ That\'s it.'), S('You got it!'), S('Well done!')],
      tryAgain: S('Not quite. ~ Have another try.'), onePlace: S('Try one step at a time.'),
      reveal: S('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: S('Not this time. ~ Here is the answer. ~ Next, ~ let\'s look at it together.'),
      showMe: S('Here is one way. ~ Take a look.'),
      slip: S('That looks like a small slip. ~ Here is the answer. ~ Let\'s try another one.'),
      reversed: S('Check the digits.'), packOnes: S('Check the ones.'), packTens: S('Check the tens.'), checkH: S('Check the hundreds.'), checkT: S('Check the tens.'), checkO: S('Check the ones.'), zeroTens: S('The tens digit is zero.'), zeroOnes: S('The ones digit is zero.'),
      dialHint: S('Not quite. ~ Check the key or the scale, ~ then count again.'),
      solveHint: S('Not quite. ~ Look at the graph again.'),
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
        { kind: 'choose', predict: true, fig: lazy(function (F) { return F.graph(G_CHALLENGE_A) + F.graph(Object.assign({}, G_CHALLENGE_B)); }),
          say: T('Two classes made graphs ~ of how they come to school. ~~ Which class has more bus riders?'),
          choices: ['Class A', 'Class B', 'The same'], after: T('Let\'s look at the keys.') },
        { kind: 'talk', fig: lazy(function (F) { return F.graph(Object.assign({}, G_CHALLENGE_A, { readout: 'live' })) + F.graph(Object.assign({}, G_CHALLENGE_B, { readout: 'live' })); }),
          say: T('In Class B, ~ each picture stands for 2 children. ~ 3 pictures make 6. ~ The same as Class A! ~ Always read the key.') }
      ] },
      { key: 'explore', screens: [
        { kind: 'tool', tool: 'graph', cfg: { type: 'picture', title: FRUIT, categories: ['Dates', 'Apples', 'Bananas', 'Oranges'], data: { Dates: 5, Apples: 3, Bananas: 4, Oranges: 2 }, key: 1, icon: KID, table: 'tally', readout: 'live' },
          say: T('Our class voted for a fruit. ~ Tap or drag ~ to make the graph match the tally.'), goal: function (st) { return !!st && st.matches === true; }, example: { values: { Dates: 5, Apples: 3, Bananas: 4, Oranges: 2 } },
          goalSay: T('Your graph matches the tally! ~ Each picture is one child.') }
      ] },
      { key: 'discover', screens: [
        { kind: 'choose', predict: true, fig: still(G_KEY2), say: T('Here, ~ each picture stands for 2 children. ~ The bus row has 4 pictures. ~~ How many children come by bus?'),
          choices: ['4', '6', '8'], after: T('Let\'s count by twos.') },
        { kind: 'talk', fig: still(Object.assign({}, G_KEY2, { readout: 'live' })), say: T('Count by twos: ~ 2, 4, 6, 8. ~ 8 children! ~ Half a picture is half of 2: ~ 1 child.') },
        makePic(SCHOOL, { Bus: 8, Car: 5, Walk: 6, Metro: 3 }, 2, T('Now you make it. ~ Each picture is 2. ~ Use the ½ button for an odd number.', 'Now you make it. ~ Each picture is 2. ~ Use the half button for an odd number.'),
          { group: undefined, dim: undefined, detect: undefined, ev: 'visual', cfg: { type: 'picture', title: SCHOOL, categories: ['Bus', 'Car', 'Walk', 'Metro'], data: { Bus: 8, Car: 5, Walk: 6, Metro: 3 }, key: 2, icon: KID, table: 'tally', readout: 'live' },
            done: T('5 is 2 pictures and a half. ~ 3 is 1 picture and a half.', '5 is 2 pictures and a half. ~ 3 is 1 picture and a half.') }),
        { kind: 'choose', ev: 'visual', claim: 'read-picture', say: T('Always, sometimes or never? ~ One picture stands for 1.'), choices: ['Always', 'Sometimes', 'Never'], ans: 1,
          hint: T('Think of the bus graph.'), right: T('Sometimes! ~ The key tells you.'), note: 'One picture stands for [what the key says|always 1|one thing].' }
      ] },
      { key: 'notes', ev: 'visual', screens: [
        makeBar(FRUIT, { Dates: 9, Apples: 6, Bananas: 3, Oranges: 8 }, 2, 'The lines count by 2. ~ Make the bars match the table.',
          { group: undefined, dim: undefined, detect: undefined, cfg: { type: 'bar', title: FRUIT, categories: ['Dates', 'Apples', 'Bananas', 'Oranges'], data: { Dates: 9, Apples: 6, Bananas: 3, Oranges: 8 }, scale: 2, table: 'number', readout: 'live' },
            done: T('9 is halfway between 8 and 10.'), note: 'A bar for 9 stops [halfway between 8 and 10|on the 8 line|on the 10 line].' }),
        barRead(HOT, { Sun: 35, Mon: 40, Tue: 45, Wed: 30 }, 10, 'Sun', 'The lines count by 10. ~ How hot was it on Sunday?',
          { group: undefined, dim: undefined, detect: undefined, done: T('35 °C. ~ Halfway between 30 and 40.'), note: 'First read the [key or scale|colours|last bar].' }),
        compare(bg(FRUIT, { Dates: 12, Apples: 7, Bananas: 4 }, 2), 'Dates', 'Bananas', 'How many more chose dates ~ than bananas?',
          { group: undefined, dim: undefined, detect: undefined, done: T('12 − 4 = 8. ~ 8 more.'), note: 'How many more is the [difference|total|biggest number].' }),
        { kind: 'talk', fig: { html: '<div class="pv-shop"><div><span class="pv-ico">🙂</span><b>picture graph</b><small lang="ar" dir="rtl">التمثيل بالصور</small></div><div><span class="pv-ico">📊</span><b>bar graph</b><small lang="ar" dir="rtl">التمثيل بالأعمدة</small></div><div><span class="pv-ico">🔑</span><b>key</b><small lang="ar" dir="rtl">المفتاح</small></div></div>' },
          say: T('A key tells what one picture stands for. ~ A scale tells what the lines count by.') },
        { kind: 'mynotes', ev: null, say: T('Now write your notes. ~ Tap the missing word in each one.') }
      ] },
      { key: 'guided', groups: ['make', 'read', 'mistake', 'decide'], bank: [
        makePic(LANG, { Arabic: 40, English: 25, Urdu: 15 }, 10, 'Each picture is 10 children. ~ Make the graph.', { group: 'make', ev: 'guided', detect: undefined }),
        makeBar(HOT, { Sun: 35, Mon: 40, Tue: 45, Wed: 30 }, 10, 'Make the temperature graph. ~ The lines count by 10.', { group: 'make', ev: 'guided', detect: undefined }),
        picDial(FRUIT, { Dates: 9, Apples: 6, Bananas: 4 }, 2, 'Dates', 'Each picture is 2. ~ How many chose dates?', { group: 'read', ev: 'guided', detect: undefined, done: T('4 pictures and a half: ~ 8 and 1 more. ~ 9.') }),
        barRead(FRUIT, { Dates: 11, Apples: 8, Bananas: 5 }, 2, 'Bananas', 'The lines count by 2. ~ How many chose bananas?', { group: 'read', ev: 'guided', detect: undefined, done: T('5: ~ halfway between 4 and 6.') }),
        pick('mistake', 'read-picture', 'Faisal says 4 children walk. ~~ Is he right?', ['Yes, 4', 'No: each picture is 2, so 8', 'No: it is 2'], 1, {},
          { ev: 'guided', fig: still(pg(SCHOOL, { Bus: 6, Walk: 8, Car: 4 }, 2)), data: { n: 8, wrongN: 4 }, detect: undefined, hint: T('Look at the key.'), right: T('Right! ~ Faisal counted pictures. ~ 4 twos make 8.') }),
        pick('mistake', 'compare', 'Reem says 13 more chose dates than apples. ~~ Is she right?', ['Yes, 13', 'No: she added. 9 − 4 = 5', 'No: it is 9'], 1, {},
          { ev: 'guided', fig: still(bg(FRUIT, { Dates: 9, Apples: 4 }, 1)), data: { n: 5, wrongN: 13 }, detect: undefined, hint: T('How many more is a difference.'), right: T('Right! ~ 13 is both together. ~ 9 − 4 = 5 more.') }),
        { group: 'decide', dim: 'concept', claim: 'compare', screens: [
          { kind: 'choose', ev: 'guided', fig: still(bg(FRUIT, { Dates: 10, Apples: 6, Oranges: 3 }, 1)), say: T('How many fewer chose oranges ~ than dates? ~ What should we do?'),
            choices: [{ t: 'Add 10 and 3', say: T('That is both together. ~ Fewer asks for a difference.') }, { t: 'Find the difference' }, { t: 'Read 3', say: T('3 is how many chose oranges. ~ How many fewer than dates?') }], ans: 1, right: T('Yes! ~ Fewer is a difference too.') },
          compare(bg(FRUIT, { Dates: 10, Apples: 6, Oranges: 3 }, 1), 'Dates', 'Oranges', 'Now find it. ~ How many fewer chose oranges?', { group: 'decide', ev: 'guided', detect: undefined, done: T('10 − 3 = 7 fewer.') })
        ] },
        { group: 'decide', dim: 'concept', claim: 'scale', screens: [
          { kind: 'choose', ev: 'guided', say: T('Three classes read 35, 20 and 40 books. ~ Which scale fits best?'),
            choices: [{ t: 'Count by 1', say: T('That needs 40 lines! ~ Too many to read.') }, { t: 'Count by 5' }, { t: 'Count by 100', say: T('Then every bar is tiny. ~ Try a smaller count.') }], ans: 1, right: T('Yes! ~ 5s reach 40 in 8 lines.') },
          { kind: 'tool', tool: 'graph', ev: 'guided', claim: 'scale', cfg: { type: 'bar', title: 'Books read this term', categories: ['Class A', 'Class B', 'Class C'], data: { 'Class A': 35, 'Class B': 20, 'Class C': 40 }, scaleChoice: [1, 2, 5, 10], scale: 1, max: 40, table: 'number' },
            check: function (st) { return !!st && st.matches === true && st.scale >= 5; }, example: { scale: 5, values: { 'Class A': 35, 'Class B': 20, 'Class C': 40 } },
            diag: function (st) { return st && st.scale < 5 ? T('Choose a bigger count-by first.') : T('Check each bar against the table.'); },
            say: T('Choose the count-by, ~ then make the bars.'), done: T('Count by 5, ~ and every bar fits.') }
        ] }
      ] },
      { key: 'own', ev: 'independent', adaptive: true, groups: ['picture', 'bar', 'compare', 'make', 'twoways'], bank: [
        picRead(SCHOOL, { Bus: 12, Car: 7, Walk: 4, Metro: 5 }, 2, 'Car', 0, 'How many children come by car?'),
        picRead(FRUIT, { Dates: 9, Apples: 6, Bananas: 3, Oranges: 8 }, 2, 'Dates', 1, 'How many children chose dates?'),
        picRead(LANG, { Arabic: 45, English: 30, Urdu: 15, Korean: 10 }, 10, 'Arabic', 2, 'How many children speak Arabic at home?'),
        picRead('Juice boxes sold today', { Mango: 14, Orange: 8, Guava: 10 }, 4, 'Mango', 1, 'How many mango juice boxes were sold?', { fig: still(pg('Juice boxes sold today', { Mango: 14, Orange: 8, Guava: 10 }, 4, { icon: 'star' })) }),
        picRead(SCHOOL, { Bus: 6, Car: 4, Walk: 5 }, 2, 'Walk', 2, 'Let\'s count together. ~ Each picture is 2. ~ Half a picture is 1. ~ How many walk?', { support: true }),
        { group: 'picture', dim: 'concept', support: true, micro: true, microFor: ['ignore-key'], screens: [
          { kind: 'talk', fig: still(pg(SCHOOL, { Bus: 6, Car: 4 }, 2, { readout: 'live' })), say: T('Read the key first. ~ Each picture is 2 children. ~ So count by twos: ~ 2, 4, 6. ~ 6 children come by bus.') },
          picDial(SCHOOL, { Bus: 6, Car: 10 }, 2, 'Car', 'Now you. ~ Count by twos. ~ How many come by car?', { group: undefined, dim: undefined, detect: undefined, done: T('10. ~ 5 twos.') })
        ] },
        { group: 'picture', dim: 'concept', support: true, micro: true, microFor: ['half-pic'], screens: [
          { kind: 'talk', fig: still(pg(FRUIT, { Dates: 7, Apples: 4 }, 2, { readout: 'live' })), say: T('Each picture is 2. ~ Half a picture is half of 2: ~ just 1. ~ 3 pictures and a half: ~ 6 and 1 more is 7.') },
          picDial(LANG, { Arabic: 35, English: 20 }, 10, 'Arabic', 'Each picture is 10. ~ Half a picture is 5. ~ How many speak Arabic?', { group: undefined, dim: undefined, detect: undefined, done: T('30 and 5 more: ~ 35.') })
        ] },
        barRead(HOT, { Sun: 35, Mon: 40, Tue: 45, Wed: 30 }, 10, 'Tue', 'How hot was it on Tuesday?'),
        barRead(FRUIT, { Dates: 11, Apples: 8, Bananas: 5, Oranges: 6 }, 2, 'Dates', 'How many children chose dates?'),
        barRead('Books borrowed this week', { Sun: 25, Mon: 15, Tue: 30, Wed: 20 }, 5, 'Mon', 'How many books were borrowed on Monday?'),
        barRead('Visitors to the library', { Sun: 25, Mon: 40, Tue: 15, Wed: 30 }, 10, 'Sun', 'How many visitors came on Sunday?'),
        barRead(FRUIT, { Dates: 7, Apples: 4, Bananas: 6 }, 2, 'Dates', 'The lines count by 2. ~ The dates bar stops halfway between 6 and 8. ~ What number is halfway?', { support: true }),
        { group: 'bar', dim: 'concept', support: true, micro: true, microFor: ['between-lines'], screens: [
          { kind: 'talk', fig: still(bg(HOT, { Sun: 35, Mon: 40 }, 10, { readout: 'live' })), say: T('The Sunday bar stops ~ halfway between 30 and 40. ~ Halfway between 30 and 40 is 35. ~ It was 35 °C.') },
          barRead(FRUIT, { Dates: 9, Apples: 4 }, 2, 'Dates', 'Now you. ~ The lines count by 2. ~ How many chose dates?', { group: undefined, dim: undefined, detect: undefined, done: T('9: ~ halfway between 8 and 10.') })
        ] },
        compare(bg(FRUIT, { Dates: 12, Apples: 7, Bananas: 4, Oranges: 9 }, 2), 'Dates', 'Bananas', 'How many more chose dates ~ than bananas?'),
        compare(pg(SCHOOL, { Bus: 12, Car: 6, Walk: 5, Metro: 8 }, 2), 'Bus', 'Walk', 'How many fewer children walk ~ than come by bus?'),
        compare(bg(HOT, { Sun: 30, Mon: 35, Tue: 45, Wed: 40 }, 5), 'Tue', 'Sun', 'How much hotter was Tuesday ~ than Sunday?'),
        compare(pg(LANG, { Arabic: 40, English: 25, Urdu: 15 }, 10), 'Arabic', 'English', 'How many more speak Arabic ~ than English?'),
        compare(bg(SCHOOL, { Bus: 9, Car: 5 }, 1), 'Bus', 'Car', 'Let\'s compare. ~ Look across from the top of the car bar. ~ How many more come by bus?', { support: true }),
        { group: 'compare', dim: 'concept', support: true, micro: true, microFor: ['add-for-more', 'one-total'], screens: [
          { kind: 'talk', fig: still(bg(FRUIT, { Dates: 12, Bananas: 4 }, 2, { readout: 'live' })), say: T('How many more ~ is the part of the dates bar ~ above the bananas bar. ~ 12 − 4 = 8. ~ Not 12 + 4, ~ and not just 12.') },
          compare(bg(FRUIT, { Dates: 10, Apples: 6 }, 2), 'Dates', 'Apples', 'Now you. ~ How many more chose dates ~ than apples?', { group: undefined, dim: undefined, detect: undefined, done: T('10 − 6 = 4 more.') })
        ] },
        makePic(SCHOOL, { Bus: 8, Car: 5, Walk: 6, Metro: 3 }, 2, 'Make the picture graph. ~ Each picture is 2.'),
        makeBar(FRUIT, { Dates: 9, Apples: 6, Bananas: 3, Oranges: 7 }, 2, 'Make the bar graph. ~ The lines count by 2.'),
        makeBar(HOT, { Sun: 35, Mon: 40, Tue: 45, Wed: 30 }, 10, 'Make the temperature graph.'),
        makePic(LANG, { Arabic: 40, English: 25, Urdu: 15 }, 10, 'Make the graph. ~ Each picture is 10.'),
        makePic(SCHOOL, { Bus: 4, Car: 6, Walk: 2 }, 2, 'Let\'s do it together. ~ Each picture is 2. ~ For 4 children, ~ 2 pictures.', { support: true, cfg: { type: 'picture', title: SCHOOL, categories: ['Bus', 'Car', 'Walk'], data: { Bus: 4, Car: 6, Walk: 2 }, key: 2, icon: KID, table: 'number', readout: 'live' } }),
        { group: 'make', dim: 'concept', support: true, micro: true, microFor: [], screens: [
          { kind: 'talk', fig: still(pg(FRUIT, { Dates: 6, Apples: 3 }, 2, { readout: 'live' })), say: T('To make a graph, ~ go one row at a time. ~ 6 votes, ~ each picture is 2: ~ 3 pictures. ~ 3 votes: ~ 1 picture and a half.') },
          makePic(FRUIT, { Dates: 4, Apples: 7 }, 2, 'Now you. ~ Each picture is 2.', { group: undefined, dim: undefined, detect: undefined, done: T('2 pictures, ~ and 3 and a half.') })
        ] },
        flexPicBar(FRUIT, { Dates: 8, Apples: 5, Bananas: 4, Oranges: 7 }, 2, 2, 'Apples', 'How many children chose apples?'),
        flexPicBar(SCHOOL, { Bus: 10, Car: 6, Walk: 3 }, 2, 2, 'Bus', 'How many children come by bus?'),
        flexBarPic('Books borrowed this week', { Sun: 20, Mon: 35, Tue: 25 }, 5, 10, 'Mon', 'How many books were borrowed on Monday?'),
        flexBarPic(LANG, { Arabic: 30, English: 25, Urdu: 10 }, 5, 10, 'English', 'How many children speak English at home?'),
        flexSupport(), microTwoWays()
      ] },
      { key: 'transfer', ev: 'transfer', groups: ['total', 'fit'], bank: [
        (function () { var g = pg('Books read at a school in Nairobi', { 'Grade 2': 25, 'Grade 3': 40, 'Grade 4': 15 }, 10, { icon: 'book' });
          return { group: 'total', claim: 'apply', dim: 'concept', kind: 'dial', fig: still(g), ans: calc([25, '+', 40, '+', 15]), data: { calc: [25, '+', 40, '+', 15] }, dial: { places: ['t', 'o'] },
            say: T('A school in Nairobi made this graph. ~ Each book stands for 10. ~~ How many books did the 3 grades read in all?'),
            detect: function (v) { if (v === 8 || v === 9) return ['ignore-key']; if (v === 40) return ['one-total']; if (v === 90 || v === 70) return ['half-pic']; return ['count-error']; } }; })(),
        (function () { var g = bg('Rainy days in Seoul', { Jun: 7, Jul: 15, Aug: 12 }, 2);
          return { group: 'total', claim: 'apply', dim: 'concept', kind: 'dial', fig: still(g), ans: calc([7, '+', 15, '+', 12]), data: { calc: [7, '+', 15, '+', 12] }, dial: { places: ['t', 'o'] },
            say: T('This graph shows rainy days in Seoul. ~~ How many rainy days were there ~ in the 3 months altogether?'),
            detect: function (v) { if (v === 6 + 14 + 12 || v === 8 + 16 + 12) return ['between-lines']; if (v === 17) return ['ignore-key']; if (v === 15) return ['one-total']; return ['count-error']; } }; })(),
        pick('fit', 'scale', 'Ji-woo asked 40 children in Seoul ~ about their pets: ~ 18 cats, 12 fish, 10 birds. ~~ Which key fits best for a picture graph?', ['Each picture = 2', 'Each picture = 5', 'Each picture = 10'], 0, {},
          { fig: { html: '<div class="pv-shop"><div><span class="pv-ico">🐈</span><b>18</b><small>cats</small></div><div><span class="pv-ico">🐟</span><b>12</b><small>fish</small></div><div><span class="pv-ico">🐦</span><b>10</b><small>birds</small></div></div>' } }),
        pick('fit', 'scale', 'A class in Riyadh counted cars at the gate: ~ 120, 90 and 150. ~~ Which scale fits best for a bar graph?', ['Count by 1', 'Count by 10', 'Count by 100'], 1, {},
          { fig: { html: '<div class="pv-shop"><div><span class="pv-ico">🚗</span><b>120</b><small>Sunday</small></div><div><span class="pv-ico">🚗</span><b>90</b><small>Monday</small></div><div><span class="pv-ico">🚗</span><b>150</b><small>Tuesday</small></div></div>' } })
      ] }
    ]
  });
})();
