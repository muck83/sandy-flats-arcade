/* Module: Line plots from measuring (da-lineplots, Grade 2-3, 2.MD.9, 3.MD.4).
   Measure lengths and show them on a line plot: whole centimetres and metres first (Grade 2), then halves and quarters of
   an inch (Grade 3, after fr-line). Read a line plot: how many at a length, how many longer or shorter, the difference
   between the longest and shortest. Tools: the graph builder's line plot (C9, g23/graphs.js) with data cards, still line
   plots, the ruler with half- and quarter-inch marks (C6, g23/ruler.js), and number lines drawn here where the spacing
   itself is the question.
   The detective separates: one X per different value instead of one per object, an X on the wrong half or quarter mark,
   a number line spaced by the data instead of in equal steps, and reading the length as the number of objects.
   Contexts: leaves from the school garden, date-palm fronds near Riyadh, pencils, dates; transfer in Seoul, London and
   Nairobi. Every answer is computed from the item's own numbers. */
(function () {
  var S = G23.S;
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function words(n) {
    var h = Math.floor(n / 100), r = n % 100, out = []; if (h) out.push(NUM[h] + ' hundred');
    if (r) out.push(r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : '')); return out.join(' ') || 'zero';
  }
  var FW = { '½': 'a half', '¼': 'a quarter', '¾': 'three quarters' }, UW = { cm: ['centimeter', 'centimeters'], m: ['meter', 'meters'], 'in': ['inch', 'inches'] };
  function numWords(w, f) { return (w ? words(+w) + (f ? ' and ' : '') : '') + (f ? FW[f] : ''); }
  // the spoken form: numbers and fractions in words, units read in full (American spelling in speech)
  function speak(s) {
    return s.replace(/(\d*)([½¼¾]?) (cm|m|in)\b/g, function (x, w, f, u) { if (!w && !f) return x; return numWords(w, f) + ' ' + UW[u][w === '1' && !f ? 0 : 1]; })
      .replace(/(\d*)([½¼¾])/g, function (x, w, f) { return numWords(w, f); })
      .replace(/−/g, 'minus').replace(/\+/g, 'plus').replace(/=/g, 'equals')
      .replace(/\d+/g, function (n) { return words(+n); });
  }
  function T(cap, sp) { var s = speak(sp || cap); return s === cap ? S(cap) : S(cap, s); }
  function sayOf(x) { return x.indexOf('¦') >= 0 ? x : T(x); }  // a caption, or a line already made with T
  function mix(base, extra) { extra = extra || {}; Object.keys(extra).forEach(function (k) { if (extra[k] === undefined) delete base[k]; else base[k] = extra[k]; }); return base; }
  function byChoice(map) { return function (i) { return map[i] ? [map[i]] : ['slip']; }; }
  function r6(x) { return Math.round(x * 1e6) / 1e6; }
  var FR = { 0.25: '¼', 0.5: '½', 0.75: '¾' };
  function fr(v) { v = r6(v); var w = Math.floor(v + 1e-9), f = r6(v - w); return (w || !f ? String(w) : '') + (f ? FR[f] : ''); }
  function count(data, v) { return data.filter(function (x) { return r6(x) === r6(v); }).length; }
  function chips(list) { return { html: '<div class="pv-shop">' + list.map(function (x) { return '<div><span class="pv-ico">' + x[0] + '</span><b>' + x[1] + '</b>' + (x[2] ? '<small>' + x[2] + '</small>' : '') + '</div>'; }).join('') + '</div>' }; }
  function cards(data, unit) { return { html: '<div class="lp-cards" style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center;max-width:460px;margin:0 auto">' + data.map(function (x) { return '<span style="min-width:52px;padding:6px 10px;border:2px solid #C9B98F;background:#FBF3E1;border-radius:10px;font-weight:900;font-size:19px;text-align:center">' + fr(x) + ' ' + unit + '</span>'; }).join('') + '</div>' }; }
  var UNITW = { cm: 'centimetres', m: 'metres', 'in': 'inches' };

  /* ---------- line plots ---------- */
  function lpCfg(title, data, lo, hi, marks, unit, extra) { return Object.assign({ type: 'line', title: title, data: data, lo: lo, hi: hi, marks: marks, unit: UNITW[unit] }, extra || {}); }
  function still(title, data, lo, hi, marks, unit) { return { tool: 'graph', cfg: { type: 'line', title: title, given: data, lo: lo, hi: hi, marks: marks, unit: UNITW[unit] } }; }
  // a still number line drawn here, with an equal space between neighbouring labels whatever the numbers are, so a line
  // spaced by the data can be shown. ticks: [{ lab, k: 'w' | 'h' | 'q' }]; xs: Xs over each tick
  function plotSVG(title, ticks, xs, unit) {
    var n = ticks.length, W = 420, pad = 28, gap = (W - 2 * pad) / Math.max(1, n - 1), mx = Math.max(3, Math.max.apply(null, xs.concat([0]))), xh = 22, base = 10 + mx * xh, H = base + 30 + (unit ? 18 : 0);
    var out = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;max-width:460px;display:block;margin:0 auto" aria-hidden="true">';
    out += '<line x1="' + (pad - 12) + '" y1="' + base + '" x2="' + (W - pad + 12) + '" y2="' + base + '" stroke="#4A5563" stroke-width="3"/>';
    ticks.forEach(function (t, i) {
      var x = pad + i * gap, h = t.k === 'w' ? 8 : t.k === 'h' ? 6 : 4;
      out += '<line x1="' + x + '" y1="' + (base - h) + '" x2="' + x + '" y2="' + (base + h) + '" stroke="#4A5563" stroke-width="' + (t.k === 'w' ? 3 : 2) + '"/>';
      if (t.lab) out += '<text x="' + x + '" y="' + (base + 26) + '" text-anchor="middle" font-size="17" font-weight="800" fill="#1F2A37">' + t.lab + '</text>';
      for (var j = 0; j < (xs[i] || 0); j++) { var y = base - 14 - j * xh; out += '<path d="M' + (x - 7) + ' ' + (y - 7) + 'L' + (x + 7) + ' ' + (y + 7) + 'M' + (x + 7) + ' ' + (y - 7) + 'L' + (x - 7) + ' ' + (y + 7) + '" stroke="#254761" stroke-width="3.2" stroke-linecap="round"/>'; }
    });
    if (unit) out += '<text x="' + W / 2 + '" y="' + (H - 2) + '" text-anchor="middle" font-size="14" font-weight="800" fill="#56606E">' + UNITW[unit] + '</text>';
    return '<div style="background:#fff;border:2px solid #E2DED3;border-radius:14px;padding:6px 8px;width:100%;max-width:480px;margin:0 auto;box-sizing:border-box">' + (title ? '<div style="font-weight:900;font-size:17px;color:#254761;margin:0 0 2px">' + title + '</div>' : '') + out + '</svg></div>';
  }
  // ticks from lo to hi in steps of marks; labels on whole numbers only
  function ticksOf(lo, hi, marks) { var t = []; for (var v = lo; v <= hi + 1e-9; v = r6(v + marks)) { var f = r6(v - Math.floor(v + 1e-9)); t.push({ v: v, lab: f ? '' : String(v), k: f === 0 ? 'w' : f === 0.5 ? 'h' : 'q' }); } return t; }
  // a line labelled with exactly these numbers, equally spaced (correct only when they go up in equal steps)
  function labelLine(title, labels, data, unit) { return plotSVG(title, labels.map(function (l) { return { lab: String(l), k: 'w' }; }), labels.map(function (l) { return count(data, l); }), unit); }
  function range(lo, hi) { var o = []; for (var v = lo; v <= hi; v++) o.push(v); return o; }

  /* ---------- the detective ---------- */
  function detLine(marks) {
    return function (st) {
      if (!st || !st.values || !st.data) return ['slip'];
      var cs = Object.keys(st.data).filter(function (c) { return st.data[c] > 0; }), want = cs.reduce(function (s, c) { return s + st.data[c]; }, 0);
      if (cs.some(function (c) { return st.data[c] > 1; }) && st.total === cs.length && cs.every(function (c) { return st.values[c] === 1; })) return ['one-x-per-value'];
      if (marks < 1 && st.total === want) return ['wrong-mark'];
      return ['slip'];
    };
  }
  function diagLine(marks) {
    var d = detLine(marks);
    return function (st) {
      var t = d(st)[0];
      if (t === 'one-x-per-value') return T('Each card needs its own X. ~ Two cards the same, two Xs.');
      if (t === 'wrong-mark') return T('Check the marks. ~ Count the steps from the whole number before.');
      if (st && st.data && st.total < Object.keys(st.data).reduce(function (s, c) { return s + st.data[c]; }, 0)) return T('Some cards are not on the line yet.');
      return T('Check each X against the cards.');
    };
  }

  /* ---------- item helpers (answers computed from the item's numbers) ---------- */
  function makeLine(group, title, data, lo, hi, marks, unit, cap, extra) {
    return mix({ group: group, dim: 'procedure', claim: marks < 1 ? 'marks' : 'make', kind: 'tool', tool: 'graph', cfg: lpCfg(title, data, lo, hi, marks, unit), data: { value: data.length },
      check: function (st) { return !!st && st.matches === true; }, example: { xs: data.slice() }, detect: detLine(marks), diag: diagLine(marks), say: sayOf(cap) }, extra);
  }
  // how many at one length (choose): the count, the length itself, and the count at the next mark
  function lpRead(title, data, lo, hi, marks, unit, at, rot, cap, extra) {
    var ans = count(data, at), nbv = count(data, r6(at + marks)) !== ans ? r6(at + marks) : r6(at - marks), nb = count(data, nbv);
    var vals = [String(ans), fr(at), String(nb)], tags = [null, 'value-vs-count', 'wrong-mark'];
    if (vals[0] === vals[1] || vals[0] === vals[2] || vals[1] === vals[2]) throw new Error('lpRead choices collide: ' + title);
    var ch = [], map = {}, a = 0;
    for (var i = 0; i < 3; i++) { var f = (i + rot) % 3; ch.push(vals[f]); if (tags[f]) map[i] = tags[f]; else a = i; }
    return mix({ group: 'read', dim: 'procedure', claim: 'read', kind: 'choose', fig: still(title, data, lo, hi, marks, unit), say: sayOf(cap), choices: ch, ans: a,
      data: { n: ans, wrongN: nb }, detect: byChoice(map) }, extra);
  }
  // read a ruler to the nearest half or quarter inch (choose): the length and the marks either side
  function measure(name, kind, len, marks, rot, cap, extra) {
    var vals = [fr(len), fr(len - marks), fr(len + marks)], tags = [null, 'wrong-mark', 'wrong-mark'], ch = [], map = {}, a = 0;
    for (var i = 0; i < 3; i++) { var f = (i + rot) % 3; ch.push(vals[f] + ' in'); if (tags[f]) map[i] = tags[f]; else a = i; }
    return mix({ group: 'measure', dim: 'procedure', claim: 'measure', kind: 'choose', fig: { tool: 'ruler', cfg: { unit: 'in', marks: marks, max: Math.ceil(len) + 1, objects: [{ name: name, kind: kind, len: len }], objectStart: 0, dragRuler: false, readout: 'hidden', ask: 'none' } },
      say: sayOf(cap), choices: ch, ans: a, detect: byChoice(map) }, extra);
  }
  // which line plot is drawn correctly? A and B, one with every number in equal steps, one with only the data's numbers
  function spaceAB(title, data, lo, hi, rightFirst, cap, extra) {
    var full = range(lo, hi), only = full.filter(function (v) { return count(data, v); });
    var A = rightFirst ? full : only, B = rightFirst ? only : full;
    return mix({ group: 'spacing', dim: 'concept', claim: 'spacing', kind: 'choose', fig: { html: '<div style="display:grid;gap:6px">' + labelLine('A', A, data, 'cm') + labelLine('B', B, data, 'cm') + '</div>' },
      say: sayOf(cap), choices: ['A', 'B'], ans: rightFirst ? 0 : 1, detect: byChoice(rightFirst ? { 1: 'unequal-spacing' } : { 0: 'unequal-spacing' }) }, extra);
  }
  function pick(group, claim, cap, choices, ans, map, extra) { return mix({ group: group, dim: 'concept', claim: claim, kind: 'choose', say: sayOf(cap), choices: choices, ans: ans, detect: byChoice(map) }, extra); }
  // a question from a still line plot answered on the dials (transfer)
  function dialQ(group, fig, ans, data, cap, det) { return { group: group, claim: 'apply', dim: 'concept', kind: 'dial', fig: fig, ans: ans, data: data, dial: { places: ['t', 'o'] }, say: sayOf(cap), detect: det }; }

  /* ---------- data ---------- */
  var LEAVES = [8, 6, 9, 7, 8, 11, 7, 8], LEAF_T = 'Leaves from the school garden', FROND_T = 'Date-palm fronds', PENCIL_T = 'Our pencils', QLEAF_T = 'Leaf lengths';
  var FRONDS = [3, 3.5, 4, 4, 4.5, 4.5, 5];
  var BEANS = [3, 4, 4, 5, 5, 6, 6, 6, 7], WORMS = [2, 2.5, 2.5, 3, 3, 3.5, 4], SHELLS = [4, 5, 5, 6, 8, 9], DATES = [3, 3, 4, 4, 4, 5, 6];

  /* ---------- more than one way (the Flexible dimension): the same data as a line plot and as a table ---------- */
  var FLAT = { group: undefined, dim: undefined, claim: undefined };  // a screen inside a twoways item takes the item's group, dim and claim
  // a small table: one column for each length, how many objects have it
  function table(vals, counts, unit) {
    return '<table style="border-collapse:collapse;margin:0 auto;font-size:16px;background:#fff"><tr><th style="padding:3px 7px;text-align:left">' + unit + '</th>' + vals.map(function (v) { return '<td style="padding:3px 7px;border:1px solid #C9B98F;font-weight:800">' + fr(v) + '</td>'; }).join('') +
      '</tr><tr><th style="padding:3px 7px;text-align:left">How many</th>' + counts.map(function (c) { return '<td style="padding:3px 7px;border:1px solid #C9B98F">' + c + '</td>'; }).join('') + '</tr></table>';
  }
  // which table shows the data: the right counts, one for each length (one X per value), and one count moved to the next length
  function tableQ(data, unit, rot, cap) {
    var vals = []; data.forEach(function (x) { if (vals.indexOf(x) < 0) vals.push(x); }); vals.sort(function (a, b) { return a - b; });
    var right = vals.map(function (v) { return count(data, v); }), ones = vals.map(function () { return 1; }), moved = right.slice();
    var i = right.indexOf(Math.max.apply(null, right)), j = i === 0 ? 1 : i - 1; moved[i] -= 1; moved[j] += 1;
    var opts = [[table(vals, right, unit), null], [table(vals, ones, unit), 'one-x-per-value'], [table(vals, moved, unit), 'slip']];
    if (opts[0][0] === opts[1][0] || opts[0][0] === opts[2][0] || opts[1][0] === opts[2][0]) throw new Error('da-lineplots: table choices collide');
    var ch = [], map = {}, a = 0;
    for (var k = 0; k < 3; k++) { var f = (k + rot) % 3; ch.push(opts[f][0]); if (opts[f][1]) map[k] = opts[f][1]; else a = k; }
    return { kind: 'choose', say: sayOf(cap), choices: ch, ans: a, detect: byChoice(map) };
  }
  // two screens, both scored: make the line plot, then pick the table that shows the same data
  function flexPlotTable(title, data, lo, hi, unit, rot) {
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      makeLine(undefined, title, data, lo, hi, 1, unit, 'Make a line plot of the cards.', FLAT),
      tableQ(data, UNITW[unit], rot, 'Now show the same data a second way. ~ Which table matches your line plot?')
    ] };
  }
  // read a still line plot, then pick the table that shows it
  function flexReadTable(title, data, lo, hi, unit, at, rot) {
    var t = tableQ(data, UNITW[unit], (rot + 1) % 3, 'Now show the same data a second way. ~ Which table matches the line plot?'); t.fig = still(title, data, lo, hi, 1, unit);
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      lpRead(title, data, lo, hi, 1, unit, at, rot, 'How many are ' + at + ' ' + unit + ' long?', FLAT), t
    ] };
  }
  function flexSupport() {
    return lpRead(LEAF_T, [6, 7, 7, 8], 5, 9, 1, 'cm', 7, 1, 'The table says 2 leaves are 7 cm. ~ The line plot shows the same data. ~ Count the Xs above 7.', { group: 'twoways', dim: 'flexible', claim: 'flexible', support: true });
  }
  function microTwoWays() {
    return { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: { html: plotSVG(LEAF_T, ticksOf(5, 8, 1), [1, 2, 1, 0], 'cm') + table([5, 6, 7], [1, 2, 1], 'centimetres') }, say: T('The same leaves, ~ two ways. ~ The line plot has 2 Xs above 6. ~ The table says 6 cm: ~ 2. ~ One X for each leaf, ~ one count for each length.') },
      lpRead(LEAF_T, [5, 6, 6, 6, 8], 4, 9, 1, 'cm', 6, 0, 'The table says 3 leaves are 6 cm. ~ How many Xs are above 6?', { group: undefined, dim: undefined, right: T('3 Xs: ~ the same as the table.') })
    ] };
  }

  G23.module({
    id: 'da-lineplots', title: 'Line plots from measuring', grade: '3', strand: 'Data', icon: '📐', retainGroups: ['read', 'make', 'fraction'],
    claims: {
      'make': 'Makes a line plot with one X for each object measured',
      'marks': 'Places measurements in halves and quarters on the right mark of a line plot',
      'read': 'Reads a line plot: the number of Xs shows how many objects have that length',
      'spacing': 'Knows a line plot is a number line in equal steps, including lengths with no data',
      'measure': 'Measures to the nearest half or quarter inch',
      'apply': 'Answers new questions from a line plot: how many longer or shorter, longest minus shortest',
      'flexible': 'Shows the same measurements more than one way: as a line plot and as a table'
    },
    misconceptions: {
      'one-x-per-value': { label: 'Plots one X for each different length instead of one for each object', foundational: true, warmup: 'lp-each' },
      'wrong-mark': { label: 'Puts a half or quarter on the wrong mark (or misreads a half or quarter inch)', warmup: 'lp-marks' },
      'unequal-spacing': { label: 'Spaces the number line by the data, not in equal steps', foundational: true, warmup: 'lp-space' },
      'value-vs-count': { label: 'Reads the length on the line as the number of objects', warmup: 'lp-read' },
      'count-error': { label: 'Counting or calculation errors, no clear pattern yet' }
    },
    probes: {
      'one-x-per-value': { confirm: [0],
        screen: { kind: 'choose', fig: cards([5, 5, 5, 6], 'cm'), say: T('Quick question. ~ Three leaves are 5 cm long. ~ How many Xs go above 5?'), choices: ['1 X', '3 Xs', '5 Xs'], ans: 1 } },
      'wrong-mark': { confirm: [0, 2],
        screen: { kind: 'choose', fig: { html: plotSVG('', ticksOf(2, 3, 0.25), [0, 0, 1, 0, 0], 'in') }, say: T('Quick question. ~ The X is on the middle mark ~ between 2 and 3. ~ What length is it?'), choices: ['2¼', '2½', '2¾'], ans: 1 } },
      'unequal-spacing': { confirm: [0],
        screen: { kind: 'choose', fig: { html: labelLine('Mateo\'s line plot', [2, 3, 6, 7], [2, 3, 3, 6, 7], 'cm') }, say: T('Quick question. ~ Mateo\'s line goes 2, 3, 6, 7, ~ with the same space between. ~ Is that right?'), choices: ['Yes: it shows every length', 'No: 4 and 5 need spaces too'], ans: 1 } },
      // "3 cm" and "7 leaves" both read the length on the line as a number of leaves
      'value-vs-count': { confirm: [1, 2],
        screen: { kind: 'choose', fig: still(LEAF_T, [6, 7, 7, 7, 8], 5, 9, 1, 'cm'), say: T('Quick question. ~ There are 3 Xs above 7. ~ What does that mean?'), choices: ['3 leaves are 7 cm long', 'A leaf is 3 cm long', '7 leaves are 3 cm long'], ans: 0 } }
    },
    warmups: {
      'lp-each': { title: 'One X for each leaf', skill: 'da-lineplots',
        demo: { tool: 'graph', cfg: { type: 'line', title: 'Leaves from the school garden', data: [6, 7, 7, 7, 8, 9], lo: 5, hi: 10, marks: 1, unit: 'centimetres' } },
        launch: 'Hand out six leaf cards: 6, 7, 7, 7, 8, 9 cm. Ask: "Omar put one X over 7. Is that enough?"',
        steps: ['Each student with a card comes up and draws their own X.', 'Count the Xs over 7 together: 3 leaves.', 'Count all the Xs: 6, the same as the number of leaves.'],
        talk: ['Why must the number of Xs match the number of things we measured?', 'What does a tall stack of Xs tell us?'],
        listen: 'Listen for "one X for each leaf". Students who draw one X per number are plotting values, not objects.' },
      'lp-marks': { title: 'Halves and quarters on the line', skill: 'da-lineplots',
        demo: { tool: 'graph', cfg: { type: 'line', title: 'Leaf lengths', data: [2, 2.25, 2.5, 2.5, 2.75, 3], lo: 2, hi: 3, marks: 0.25, unit: 'inches' } },
        launch: 'Draw a line from 2 to 3 inches with three marks between. Ask: "Where does 2½ go?" Yousef says the first mark.',
        steps: ['Count the equal steps from 2 to 3: four quarters.', 'Two quarters make a half: 2½ is the middle mark.', 'Place 2¼ and 2¾, then check against a ruler.'],
        talk: ['How many quarters are in a half?', 'How is this line like the fraction number lines from fr-line?'],
        listen: 'Listen for "count the quarters from the whole number". Students who put 2½ on the first mark count marks as halves.' },
      'lp-space': { title: 'Equal steps on the line', skill: 'da-lineplots',
        demo: { tool: 'graph', cfg: { type: 'line', title: 'Our pencils', given: [12, 13, 13, 16, 17], lo: 11, hi: 18, marks: 1, unit: 'centimetres', allow: false } },
        launch: 'Draw a line labelled 12, 13, 16, 17 with equal spaces. Ask: "Arjun\'s line shows every pencil. What is wrong?"',
        steps: ['Show the pencil plot from 11 to 18: 14 and 15 have no Xs but still have places.', 'Compare the gap between 13 and 16 on both lines.', 'Ask: what would a 15 cm pencil do to Arjun\'s line?'],
        talk: ['Why do lengths with no pencils still get a place?', 'How is a line plot like a ruler?'],
        listen: 'Listen for "it is a number line" or "the same jump every time". Students who accept Arjun\'s line space by the data.' },
      'lp-read': { title: 'Lengths and counts', skill: 'da-lineplots',
        demo: { tool: 'graph', cfg: { type: 'line', title: 'Leaves from the school garden', given: [6, 7, 7, 7, 8, 8], lo: 5, hi: 9, marks: 1, unit: 'centimetres', allow: false } },
        launch: 'Point to the 3 Xs over 7. Ask: "What does this stack tell us?" Collect answers, including "7".',
        steps: ['Say it as a sentence: "3 leaves are 7 cm long."', 'Point to the number under the line: that is how long.', 'Point to the Xs: that is how many.'],
        talk: ['Which part of the plot tells "how long" and which tells "how many"?', 'Make up a question whose answer is a number of Xs.'],
        listen: 'Listen for students saying both parts: "how many leaves" and "how long". Answers of "7" read the length as the count.' }
    },
    howOptions: ['I counted the Xs', 'I counted on', 'I took away', 'I just knew it'],
    fb: {
      right: [S('Yes! ~ That\'s it.'), S('You got it!'), S('Well done!')],
      tryAgain: S('Not quite. ~ Have another try.'), onePlace: S('Try one step at a time.'),
      reveal: S('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: S('Not this time. ~ Here is the answer. ~ Next, ~ let\'s look at it together.'),
      showMe: S('Here is one way. ~ Take a look.'),
      slip: S('That looks like a small slip. ~ Here is the answer. ~ Let\'s try another one.'),
      reversed: S('Check the digits.'), packOnes: S('Check the ones.'), packTens: S('Check the tens.'), checkH: S('Check the hundreds.'), checkT: S('Check the tens.'), checkO: S('Check the ones.'), zeroTens: S('The tens digit is zero.'), zeroOnes: S('The ones digit is zero.'),
      dialHint: S('Not quite. ~ Count the Xs again.'),
      solveHint: S('Not quite. ~ Look at the line plot again.'),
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
        { kind: 'choose', predict: true, fig: cards(LEAVES, 'cm'), say: T('Our class measured 8 leaves ~ from the school garden. ~~ Which length is most common?'),
          choices: ['7 cm', '8 cm', '9 cm'], after: T('A line plot makes it easy to see.') },
        { kind: 'talk', fig: still(LEAF_T, LEAVES, 5, 12, 1, 'cm'), say: T('Each X is one leaf. ~ The tallest stack is over 8. ~ 8 cm is the most common length.') }
      ] },
      { key: 'explore', screens: [
        { kind: 'tool', tool: 'graph', cfg: lpCfg(PENCIL_T, [12, 13, 13, 14, 15, 15, 15, 16], 11, 17, 1, 'cm'),
          say: T('Here are our pencil lengths. ~ Drag each card ~ to its place on the line.'), goal: function (st) { return !!st && st.matches === true; }, example: { xs: [12, 13, 13, 14, 15, 15, 15, 16] },
          goalSay: T('Every pencil has an X! ~ 15 cm has the most.') }
      ] },
      { key: 'discover', screens: [
        { kind: 'choose', predict: true, fig: cards([6, 7, 7, 7, 9], 'cm'), say: T('Three leaves are 7 cm long. ~~ How many Xs go above 7?'), choices: ['1', '3', '7'], after: T('Let\'s put the cards on and see.') },
        makeLine(undefined, LEAF_T, [6, 7, 7, 7, 9], 5, 10, 1, 'cm', 'Put each card on the line.', { group: undefined, dim: undefined, detect: undefined, ev: 'visual', done: T('3 Xs above 7: ~ one for each leaf.'), note: 'Put one X for each [thing we measured|different length|number on the line].' }),
        { kind: 'choose', ev: 'visual', claim: 'marks', fig: { html: plotSVG(FROND_T, ticksOf(3, 5, 0.5), [0, 0, 0, 0, 0], 'm') }, say: T('Lina\'s frond is 3½ m long. ~~ Where does its X go?'),
          choices: ['On 3', 'Halfway between 3 and 4', 'On 4'], ans: 1, hint: T('3½ is more than 3, ~ but less than 4.'), right: T('Yes! ~ 3½ is halfway between 3 and 4.'), note: 'A length of 3½ goes [halfway between 3 and 4|on 3|on 4].' },
        { kind: 'choose', ev: 'visual', claim: 'spacing', fig: still(LEAF_T, LEAVES, 5, 12, 1, 'cm'), say: T('Always, sometimes or never? ~ Every number on a line plot ~ has an X above it.'), choices: ['Always', 'Sometimes', 'Never'], ans: 1,
          hint: T('Look at 10.'), right: T('Sometimes! ~ No leaf is 10 cm, ~ but 10 still gets its place.'), note: 'A length with no data still gets [its own space|no space|an X].' }
      ] },
      { key: 'notes', ev: 'visual', screens: [
        makeLine(undefined, FROND_T, FRONDS, 3, 5, 0.5, 'm', 'These fronds are from a farm near Riyadh. ~ Put each card on the line.', { group: undefined, dim: undefined, detect: undefined, done: T('The halves go on the middle marks.'), note: 'Halves go [halfway between the whole numbers|on the whole numbers|at the end].' }),
        measure('leaf', 'leaf', 2.75, 0.25, 0, 'Each inch has 4 quarters. ~ How long is the leaf?', { group: undefined, dim: undefined, detect: undefined, right: T('2¾ inches. ~ 2 inches and 3 quarters.'), hint: T('Find 2, ~ then count the quarter marks.'), note: 'An inch can be cut into 4 equal [quarters|halves|thirds].' }),
        lpRead(LEAF_T, LEAVES, 5, 12, 1, 'cm', 7, 1, 'How many leaves are 7 cm long?', { group: undefined, dim: undefined, detect: undefined, hint: T('Count the Xs above 7.'), right: T('2 leaves. ~ The Xs tell how many.'), note: 'The number of Xs tells [how many|how long|how wide].' }),
        { kind: 'talk', fig: { html: '<div class="pv-shop"><div><span class="pv-ico">✖️</span><b>line plot</b><small lang="ar" dir="rtl">التمثيل بالنقاط</small></div><div><span class="pv-ico">½</span><b>half</b><small lang="ar" dir="rtl">نصف</small></div><div><span class="pv-ico">¼</span><b>quarter</b><small lang="ar" dir="rtl">ربع</small></div></div>' },
          say: T('A line plot is a number line ~ with an X for every thing we measured.') },
        { kind: 'mynotes', ev: null, say: T('Now write your notes. ~ Tap the missing word in each one.') }
      ] },
      { key: 'guided', groups: ['make', 'measure', 'mistake', 'decide'], bank: [
        makeLine('make', QLEAF_T, [1.75, 2, 2, 2.25, 2.5, 2.5, 3], 1, 3, 0.25, 'in', 'These leaves were measured ~ to the nearest quarter inch. ~ Make the line plot.', { ev: 'guided', detect: undefined }),
        makeLine('make', PENCIL_T, [4, 4.5, 4.5, 5, 6, 6.5], 4, 7, 0.5, 'in', 'Make the line plot ~ of these pencils in inches.', { ev: 'guided', detect: undefined }),
        measure('pencil', 'pencil', 4.5, 0.5, 1, 'How long is the pencil ~ to the nearest half inch?', { ev: 'guided', detect: undefined, hint: T('Find 4, ~ then look at the half mark.'), right: T('4½ inches.') }),
        measure('leaf', 'leaf', 3.25, 0.25, 2, 'How long is the leaf ~ to the nearest quarter inch?', { ev: 'guided', detect: undefined, hint: T('Find 3, ~ then count the quarter marks.'), right: T('3¼ inches.') }),
        pick('mistake', 'make', 'Omar\'s leaves: 6, 7, 7, 7, 8 cm. ~ He drew this. ~~ What went wrong?', ['Nothing', 'He needs 3 Xs above 7', 'He needs an X above every number'], 1, {},
          { ev: 'guided', fig: { html: labelLine('Omar\'s line plot', [5, 6, 7, 8, 9], [6, 7, 8], 'cm') }, detect: undefined, hint: T('How many leaves are 7 cm?'), right: T('Right! ~ 3 leaves are 7 cm, ~ so 3 Xs.') }),
        pick('mistake', 'marks', 'Yousef put 2½ on the first mark after 2. ~~ Is he right?', ['Yes', 'No: 2½ is the middle mark'], 1, {},
          { ev: 'guided', fig: { html: plotSVG('Yousef\'s line plot', ticksOf(2, 3, 0.25), [0, 1, 0, 0, 0], 'in') }, detect: undefined, hint: T('How many quarters make a half?'), right: T('Right! ~ The first mark is 2¼. ~ 2½ is 2 quarters along.') }),
        { group: 'decide', dim: 'concept', claim: 'marks', screens: [
          { kind: 'choose', ev: 'guided', fig: cards([2, 2.5, 3.5, 4, 4], 'in'), say: T('Reem measured these leaves. ~ Which marks does her line need?'),
            choices: [{ t: 'Whole inches only', say: T('Where would 2½ go?') }, { t: 'Halves' }, { t: 'Tens', say: T('The leaves are short. ~ Look at the cards again.') }], ans: 1, right: T('Yes! ~ Some lengths are halves.') },
          makeLine('decide', QLEAF_T, [2, 2.5, 3.5, 4, 4], 2, 4, 0.5, 'in', 'Now make Reem\'s line plot.', { ev: 'guided', detect: undefined, done: T('Halves on the middle marks.') })
        ] }
      ] },
      { key: 'own', ev: 'independent', adaptive: true, groups: ['read', 'make', 'fraction', 'spacing', 'measure', 'twoways'], bank: [
        lpRead(LEAF_T, LEAVES, 5, 12, 1, 'cm', 8, 0, 'How many leaves are 8 cm long?'),
        lpRead(FROND_T, [3, 3.5, 4, 4, 4.5, 4.5, 4.5, 5, 5], 3, 6, 0.5, 'm', 4.5, 1, 'How many fronds are 4½ m long?'),
        lpRead(PENCIL_T, [4, 4.5, 5, 5, 5.5, 6, 6, 6, 6], 3, 7, 0.5, 'in', 6, 2, 'How many pencils are 6 inches long?'),
        lpRead(QLEAF_T, [1.75, 2, 2, 2.25, 2.5, 2.5, 2.5, 2.75, 3], 1, 3, 0.25, 'in', 2.5, 1, 'How many leaves are 2½ inches long?'),
        lpRead(LEAF_T, [5, 5, 6, 7, 7, 7], 4, 8, 1, 'cm', 7, 2, 'Let\'s count together. ~ Find 7 on the line. ~ Count the Xs above it.', { support: true }),
        { group: 'read', dim: 'concept', support: true, micro: true, microFor: ['value-vs-count'], screens: [
          { kind: 'talk', fig: still(LEAF_T, [6, 7, 7, 7, 8], 5, 9, 1, 'cm'), say: T('The numbers on the line ~ tell how long. ~ The Xs tell how many. ~ 3 Xs above 7: ~ 3 leaves are 7 cm long.') },
          lpRead(LEAF_T, [6, 6, 6, 6, 8, 9], 5, 10, 1, 'cm', 6, 0, 'Now you. ~ How many leaves are 6 cm long?', { group: undefined, dim: undefined, detect: undefined, right: T('4 leaves. ~ 4 Xs above 6.') })
        ] },
        makeLine('make', LEAF_T, LEAVES, 5, 12, 1, 'cm', 'Make a line plot of the leaves.'),
        makeLine('make', PENCIL_T, [12, 13, 13, 14, 15, 15, 15, 16], 11, 17, 1, 'cm', 'Make a line plot of our pencils.'),
        makeLine('make', FROND_T, [3, 4, 4, 5, 5, 5, 6], 2, 7, 1, 'm', 'Make a line plot of the frond lengths.'),
        makeLine('make', LEAF_T, [5, 5, 6, 7], 4, 8, 1, 'cm', 'Let\'s do it together. ~ Tap a card, ~ then tap its place on the line.', { support: true }),
        { group: 'make', dim: 'concept', support: true, micro: true, microFor: ['one-x-per-value'], screens: [
          { kind: 'talk', fig: still(LEAF_T, [6, 7, 7, 7, 8], 5, 9, 1, 'cm'), say: T('Each X is one leaf. ~ Three leaves are 7 cm, ~ so 3 Xs go above 7. ~ 5 leaves, ~ 5 Xs in all.') },
          makeLine(undefined, LEAF_T, [6, 6, 8, 8, 8], 5, 9, 1, 'cm', 'Now you. ~ One X for each card.', { group: undefined, dim: undefined, detect: undefined, done: T('5 cards, ~ 5 Xs.') })
        ] },
        makeLine('fraction', FROND_T, FRONDS, 3, 5, 0.5, 'm', 'Make a line plot of the fronds.'),
        makeLine('fraction', QLEAF_T, [1.75, 2, 2, 2.25, 2.5, 2.5, 3], 1, 3, 0.25, 'in', 'Make a line plot of the leaves ~ in quarter inches.'),
        makeLine('fraction', PENCIL_T, [4, 4.5, 4.5, 5, 6, 6.5], 4, 7, 0.5, 'in', 'Make a line plot of the pencils ~ in half inches.'),
        makeLine('fraction', QLEAF_T, [1, 1.5, 1.5, 2], 1, 3, 0.5, 'in', 'Let\'s do it together. ~ 1½ is halfway between 1 and 2. ~ Put each card on the line.', { support: true }),
        { group: 'fraction', dim: 'concept', support: true, micro: true, microFor: ['wrong-mark'], screens: [
          { kind: 'talk', fig: { html: plotSVG('', ticksOf(2, 3, 0.25), [0, 1, 1, 1, 0], 'in') }, say: T('From 2 to 3 ~ there are 4 equal steps. ~ Each step is a quarter: ~ 2¼, ~ 2½, ~ 2¾, ~ then 3. ~ 2½ is the middle mark.') },
          makeLine(undefined, QLEAF_T, [2.25, 2.5, 2.5, 2.75], 2, 3, 0.25, 'in', 'Now you. ~ Count the quarters from 2.', { group: undefined, dim: undefined, detect: undefined, done: T('2¼, 2½, 2½, 2¾.') })
        ] },
        spaceAB(PENCIL_T, [2, 3, 3, 6, 7], 2, 7, true, 'Which line plot is drawn correctly?'),
        spaceAB(LEAF_T, [10, 11, 11, 14], 10, 14, false, 'Which line plot is drawn correctly?'),
        pick('spacing', 'spacing', 'Arjun\'s line goes 4, 5, 6, 8, 9. ~~ What is wrong?', ['Nothing', '7 is missing, so the steps are not equal', 'It needs more Xs'], 1, { 0: 'unequal-spacing' },
          { fig: { html: labelLine('Arjun\'s line plot', [4, 5, 6, 8, 9], [4, 5, 5, 8, 9], 'cm') } }),
        pick('spacing', 'spacing', 'Sofia\'s line goes 1, 2, 3, 5. ~~ Is it right?', ['Yes', 'No: 4 needs a place too'], 1, { 0: 'unequal-spacing' },
          { fig: { html: labelLine('Sofia\'s line plot', [1, 2, 3, 5], [1, 2, 2, 5], 'cm') } }),
        pick('spacing', 'spacing', 'Let\'s check the numbers. ~ Do they go up by 1 each time? ~ 4, 5, then 7. ~~ Is this line right?', ['Yes', 'No: 6 is missing'], 1, { 0: 'unequal-spacing' },
          { support: true, fig: { html: labelLine('Daniel\'s line plot', [4, 5, 7], [4, 5, 7], 'cm') } }),
        { group: 'spacing', dim: 'concept', support: true, micro: true, microFor: ['unequal-spacing'], screens: [
          { kind: 'talk', fig: { html: labelLine('Like a ruler', [2, 3, 4, 5, 6, 7], [2, 3, 3, 6, 7], 'cm') }, say: T('A line plot is a number line, ~ like a ruler. ~ Every number gets an equal space, ~ even 4 and 5, ~ with no X above them.') },
          pick(undefined, 'spacing', 'Now you. ~ Omar\'s line goes 10, 11, 13. ~ What does it need?', ['Nothing', 'A place for 12'], 1, {}, { group: undefined, dim: undefined, detect: undefined, fig: { html: labelLine('Omar\'s line plot', [10, 11, 13], [10, 11, 13], 'cm') }, right: T('Yes! ~ 12 needs its own space.') })
        ] },
        measure('leaf', 'leaf', 2.75, 0.25, 1, 'How long is the leaf ~ to the nearest quarter inch?'),
        measure('pencil', 'pencil', 4.5, 0.5, 2, 'How long is the pencil ~ to the nearest half inch?'),
        measure('leaf', 'leaf', 3.25, 0.25, 0, 'How long is the leaf ~ to the nearest quarter inch?'),
        measure('crayon', 'crayon', 2.5, 0.5, 1, 'How long is the crayon ~ to the nearest half inch?'),
        measure('ribbon', 'ribbon', 1.5, 0.5, 2, 'Let\'s measure together. ~ Find 1, ~ then the half mark after it. ~ How long is the ribbon?', { support: true }),
        { group: 'measure', dim: 'concept', support: true, micro: true, microFor: [], screens: [
          { kind: 'talk', fig: { tool: 'ruler', cfg: { unit: 'in', marks: 0.25, max: 4, objects: [{ name: 'leaf', kind: 'leaf', len: 2.25 }], objectStart: 0, dragRuler: false, readout: 'hidden', ask: 'none' } },
            say: T('Each inch is cut into 4 quarters. ~ Find the last whole inch: ~ 2. ~ Then count the quarter marks: ~ 1. ~ The leaf is 2¼ inches.') },
          measure('leaf', 'leaf', 1.75, 0.25, 2, 'Now you. ~ How long is this leaf?', { group: undefined, dim: undefined, detect: undefined, right: T('1¾ inches: ~ 1 and 3 quarters.') })
        ] },
        flexPlotTable(LEAF_T, [6, 7, 7, 8, 8, 8, 9], 5, 10, 'cm', 0), flexPlotTable(PENCIL_T, [12, 13, 13, 14, 15, 15], 11, 16, 'cm', 2),
        flexReadTable(FROND_T, [3, 4, 4, 4, 5, 6], 2, 7, 'm', 4, 1), flexReadTable(LEAF_T, [5, 5, 6, 7, 7, 7, 8], 4, 9, 'cm', 7, 2),
        flexSupport(), microTwoWays()
      ] },
      { key: 'transfer', ev: 'transfer', groups: ['longer', 'range'], bank: [
        dialQ('longer', still('Bean plants in Seoul', BEANS, 2, 8, 1, 'cm'), BEANS.filter(function (x) { return x > 5; }).length, { calc: [count(BEANS, 6), '+', count(BEANS, 7)] },
          'A class in Seoul grew bean plants. ~~ How many plants are taller than 5 cm?',
          function (v) { if (v === 2) return ['one-x-per-value']; if (v === 6) return ['slip']; return ['count-error']; }),
        dialQ('longer', still('Worms in a London garden', WORMS, 1, 5, 0.5, 'cm'), WORMS.filter(function (x) { return x < 3; }).length, { calc: [count(WORMS, 2), '+', count(WORMS, 2.5)] },
          'Children in London measured worms. ~~ How many worms are shorter than 3 cm?',
          function (v) { if (v === 2) return ['one-x-per-value']; if (v === 5) return ['slip']; return ['count-error']; }),
        dialQ('range', still('Shells on a beach near Mombasa', SHELLS, 3, 10, 1, 'cm'), Math.max.apply(null, SHELLS) - Math.min.apply(null, SHELLS), { calc: [Math.max.apply(null, SHELLS), '-', Math.min.apply(null, SHELLS)] },
          'Children in Kenya measured shells. ~~ How much longer is the longest shell ~ than the shortest?',
          function (v) { return Math.abs(v - 5) === 1 ? ['slip'] : ['count-error']; }),
        dialQ('range', still('Dates from a Riyadh farm', DATES, 2, 7, 1, 'cm'), Math.max.apply(null, DATES) - Math.min.apply(null, DATES), { calc: [Math.max.apply(null, DATES), '-', Math.min.apply(null, DATES)] },
          'A farm near Riyadh measured dates. ~~ How much longer is the longest date ~ than the shortest?',
          function (v) { return Math.abs(v - 3) === 1 ? ['slip'] : ['count-error']; })
      ] }
    ]
  });
})();
