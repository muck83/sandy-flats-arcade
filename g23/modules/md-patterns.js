/* Module: Patterns in tables (md-patterns, Grade 3, 3.OA.9), built for AISR Grade 3 Unit 3 ("Relating multiplication
   to division").
   Representations: the multiplication and addition tables (drawn here as tile grids), arrays of counters (C1,
   g23/arrays.js) for odd and even, input-output tables, a hundred chart and growing tile designs.
   The aim is not only to spot a pattern but to explain it with a property: an even number of rows pairs up, turning an
   array swaps rows and columns (3 × 8 = 8 × 3), each step along a row adds one more group, 4 × n is double 2 × n.
   The detective separates: overgeneralising from a few cases (odd × odd is even, every number in the 3s row is odd),
   describing a pattern without a reason, losing the step along a row, mixing up the addition and times tables, and fact
   errors. Contexts: courtyard tiles and majlis cushions in Riyadh; transfer in Toronto, Seoul, Marrakesh and Kyoto.
   Every answer is computed from its own numbers and g23/tools/validate.js re-derives it (products as repeated addition). */
(function () {
  var S = G23.S;
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function words(n) { var h = Math.floor(n / 100), r = n % 100, out = []; if (h) out.push(NUM[h] + ' hundred'); if (r) out.push(r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : '')); return out.join(' ') || 'zero'; }
  function speak(s) {
    return s.replace(/\?(?=\s*[×÷+−=])/g, 'what number').replace(/([×÷+−=]\s*)\?/g, '$1what number')
      .replace(/(^|\s)\?(?=\s|$)/g, '$1question mark')
      .replace(/(\d+)s\b/g, function (m, n) { return n === '6' ? 'sixes' : words(+n) + 's'; }).replace(/×/g, 'times').replace(/÷/g, 'divided by').replace(/−/g, 'minus').replace(/\+/g, 'plus').replace(/=/g, 'equals')
      .replace(/\d+/g, function (n) { return words(+n); });
  }
  function T(cap, sp) { if (cap.indexOf('¦') >= 0) return cap; var s = sp || speak(cap); return s === cap ? S(cap) : S(cap, s); }

  /* ---------- figures ---------- */
  function lazy(make) { return { get html() { return typeof window.G23Fig !== 'undefined' ? make(window.G23Fig) : ''; } }; }
  function arrayFig(r, c) { return lazy(function (F) { return F.array ? F.array(r, c) : ''; }); }
  function range(a, b) { var o = []; for (var i = a; i <= b; i++) o.push(i); return o; }
  // a piece of the addition or times table as tiles; o: { rows, cols, cells: ['r,c'], q: 'r,c', only: true (values only where highlighted), ar }
  function grid(op, rowsL, colsL, o) {
    o = o || {}; var hr = o.rows || [], hc = o.cols || [], hx = o.cells || [], sz = o.size || (colsL.length > 7 ? 25 : 34);
    function val(r, c) { return op === '×' ? r * c : r + c; }
    var td = 'width:' + sz + 'px;height:' + sz + 'px;text-align:center;border:1px solid #d9d2c3;padding:0;';
    var out = '<table role="img" aria-label="Part of the ' + (op === '×' ? 'multiplication' : 'addition') + ' table" style="border-collapse:collapse;margin:0 auto;font-weight:800;font-size:' + Math.round(sz * 0.5) + 'px;background:#fff">';
    out += '<tr><th style="' + td + 'background:#254761;color:#fff">' + op + '</th>' + colsL.map(function (c) { return '<th style="' + td + 'background:#EDE6D6;color:#254761">' + c + '</th>'; }).join('') + '</tr>';
    rowsL.forEach(function (r) {
      out += '<tr><th style="' + td + 'background:#EDE6D6;color:#254761">' + r + '</th>';
      colsL.forEach(function (c) {
        var key = r + ',' + c, isQ = o.q === key, hi = hr.indexOf(r) >= 0 || hc.indexOf(c) >= 0 || hx.indexOf(key) >= 0;
        var bg = isQ ? '#FFF4D6' : hx.indexOf(key) >= 0 ? '#F7E7C4' : hi ? '#DCEAF6' : '#fff';
        var t = isQ ? '<span style="color:#8A5A10">?</span>' : (!o.only || hi) ? String(val(r, c)) : '';
        out += '<td style="' + td + 'background:' + bg + '">' + t + '</td>';
      });
      out += '</tr>';
    });
    out += '</table>';
    if (o.ar) out += '<div lang="ar" dir="rtl" style="text-align:center;color:#6b7280;font-size:16px;margin-top:4px">' + o.ar + '</div>';
    return { html: out };
  }
  function seq(list, ar) { return { html: '<p class="pv-words">' + list.join(', ') + (ar ? '<br><small lang="ar" dir="rtl" style="font-size:16px;color:#6b7280">' + ar + '</small>' : '') + '</p>' }; }
  function inout(pairs, q) {
    var td = 'border:2px solid #d9d2c3;padding:6px 14px;text-align:center;font-weight:900;font-size:24px;';
    return { html: '<table style="border-collapse:collapse;margin:0 auto;background:#fff"><tr><th style="' + td + 'background:#EDE6D6">In</th>' + pairs.map(function (p) { return '<td style="' + td + '">' + p[0] + '</td>'; }).join('') + '<td style="' + td + '">' + q + '</td></tr>' +
      '<tr><th style="' + td + 'background:#EDE6D6">Out</th>' + pairs.map(function (p) { return '<td style="' + td + '">' + p[1] + '</td>'; }).join('') + '<td style="' + td + 'background:#FFF4D6;color:#8A5A10">?</td></tr></table>' };
  }
  function hundred(marks) {
    var td = 'width:22px;height:22px;border:1px solid #d9d2c3;text-align:center;font-size:11px;font-weight:800;padding:0;', out = '<table role="img" aria-label="A hundred chart" style="border-collapse:collapse;margin:0 auto;background:#fff">';
    for (var r = 0; r < 10; r++) { out += '<tr>'; for (var c = 1; c <= 10; c++) { var n = r * 10 + c; out += '<td style="' + td + (marks.indexOf(n) >= 0 ? 'background:#F7E7C4' : '') + '">' + n + '</td>'; } out += '</tr>'; }
    return { html: out + '</table>' };
  }
  function tiles(per, steps, add) { // a growing tile design: step k has per × k (+ add) tiles
    var out = '<div style="display:flex;gap:18px;justify-content:center;align-items:flex-end;flex-wrap:wrap">';
    steps.forEach(function (k) {
      var n = per * k + (add || 0), cols = per;
      out += '<div style="text-align:center"><div style="display:grid;grid-template-columns:repeat(' + cols + ',16px);gap:2px;justify-content:center">';
      for (var i = 0; i < n; i++) out += '<i style="display:block;width:16px;height:16px;border-radius:3px;background:' + (i % 2 ? '#4F7FAE' : '#D5A24D') + '"></i>';
      out += '</div><small style="display:block;margin-top:4px;font-weight:800;color:#254761">Step ' + k + '</small></div>';
    });
    return { html: out + '</div>' };
  }
  function bare(sc) { delete sc.group; delete sc.claim; delete sc.detect; return sc; } // a screen inside a lesson takes its item's group

  /* ---------- arithmetic, never typed by hand ---------- */
  function rep(s, g) { var out = [s]; for (var i = 1; i < g; i++) out.push('+', s); return out; }
  function near(v, a) { var d = Math.abs(v - a); return d === 1 || d === 10; }
  function byChoice(map) { return function (i) { return map[i] ? [map[i]] : ['slip']; }; }

  /* ---------- the detective ---------- */
  // a gap in row r of the times table at column c
  function detRow(r, c) {
    var ans = r * c, prev = r * (c - 1);
    return function (v) {
      if (v === r + c) return ['table-mixup'];
      if (near(v, ans)) return ['slip'];
      if (v > prev && v < ans + r && v !== ans) return ['row-step'];
      return ['fact-error'];
    };
  }

  /* ---------- item helpers ---------- */
  function rowGap(group, r, cs, gapAt, extra) { // the r row shown at columns cs with a gap at column gapAt
    var shown = cs.map(function (c) { return c === gapAt ? '?' : r * c; });
    return Object.assign({ group: group, dim: 'procedure', claim: 'rows', kind: 'dial', ans: r * gapAt, data: { calc: rep(r, gapAt) }, dial: { places: ['t', 'o'] }, fig: seq(shown),
      say: T('This is the ' + r + 's row of the times table. ~ What number is missing?'), detect: detRow(r, gapAt) }, extra || {});
  }
  function cellQ(group, op, r, c, rowsL, colsL, cap, extra) {
    var ans = op === '×' ? r * c : r + c, data = op === '×' ? { calc: rep(c, r) } : { calc: [r, '+', c] };
    return Object.assign({ group: group, dim: 'procedure', claim: 'tables', kind: 'dial', ans: ans, data: data, dial: { places: ['t', 'o'] }, fig: grid(op, rowsL, colsL, { q: r + ',' + c, ar: op === '×' ? 'جدول الضرب' : 'جدول الجمع' }), say: T(cap),
      detect: function (v) { if (v === (op === '×' ? r + c : r * c)) return ['table-mixup']; if (near(v, ans)) return ['slip']; if (Math.abs(v - ans) === r || Math.abs(v - ans) === c || Math.abs(v - ans) === 1) return ['row-step']; return ['fact-error']; } }, extra || {});
  }
  function parity(group, a, op, b, cap, extra) { // is a op b odd or even? the key comes from the numbers
    var v = op === '×' ? a * b : a + b;
    return Object.assign({ group: group, dim: 'concept', claim: 'parity', kind: 'choose', say: T(cap), choices: ['Odd', 'Even'], ans: v % 2 ? 0 : 1, detect: function () { return ['overgeneralise']; } }, extra || {});
  }
  function asn(group, claim, cap, ans, map, extra) { // always, sometimes or never
    return Object.assign({ group: group, dim: 'concept', claim: claim, kind: 'choose', say: T(cap), choices: ['Always', 'Sometimes', 'Never'], ans: ans, detect: byChoice(map) }, extra || {});
  }
  function why(group, cap, choices, ans, map, extra) { return Object.assign({ group: group, dim: 'concept', claim: 'justify', kind: 'choose', say: T(cap), choices: choices, ans: ans, detect: byChoice(map) }, extra || {}); }
  function rule(group, k, pairsIn, qIn, extra) { // input-output: out = k × in
    var pairs = pairsIn.map(function (x) { return [x, k * x]; }), last = pairs[pairs.length - 1], step = pairs[1][1] - pairs[0][1];
    return Object.assign({ group: group, dim: 'procedure', claim: 'rules', kind: 'dial', ans: k * qIn, data: { calc: rep(k, qIn) }, dial: { places: ['t', 'o'] }, fig: inout(pairs, qIn),
      say: T('Find the rule. ~ What comes out when ' + qIn + ' goes in?'),
      detect: function (v) { if (v === last[1] + step) return ['row-step']; if (v === qIn + k) return ['table-mixup']; if (near(v, k * qIn)) return ['slip']; return ['fact-error']; } }, extra || {});
  }
  function squares(n, extra) { // 1, 4, 9 … : the next square number
    var list = range(1, n - 1).map(function (x) { return x * x; }), prev = list[list.length - 1], lastStep = prev - (n - 2) * (n - 2);
    return Object.assign({ group: 'rules', dim: 'procedure', claim: 'rules', kind: 'dial', ans: n * n, data: { calc: rep(n, n) }, dial: { places: ['t', 'o'] }, fig: seq(list.concat(['?'])),
      say: T('These are 1 × 1, 2 × 2, 3 × 3 and so on, ~ down the middle of the times table. ~ What comes next?'),
      detect: function (v) { if (v === prev + lastStep) return ['row-step']; if (v === n + n) return ['table-mixup']; if (near(v, n * n)) return ['slip']; return ['fact-error']; } }, extra || {});
  }

  /* ---------- micro-lessons ---------- */
  function microRow() {
    return { group: 'rows', dim: 'concept', support: true, micro: true, microFor: ['row-step'], screens: [
      { kind: 'talk', fig: grid('×', [4], range(1, 8), { rows: [4], size: 34 }), say: T('The 4s row: ~ 4, 8, 12, 16. ~ Each step is one more group of 4, ~ so it adds 4 every time.') },
      bare(rowGap('rows', 4, [5, 6, 7, 8], 7, { say: T('Now the 4s row from 20. ~ Add 4 each time. ~ What is missing?'), done: T('28! ~ 24 + 4 = 28.') }))
    ] };
  }
  function microOdd() {
    return { group: 'oddeven', dim: 'concept', support: true, micro: true, microFor: ['overgeneralise'], screens: [
      { kind: 'talk', fig: arrayFig(3, 5), say: T('3 rows of 5. ~ Pair up each row: ~ one counter is left in every row. ~ The 3 leftovers make one pair, ~ and 1 is still left. ~ Odd × odd is always odd, ~ and now we know why.') },
      bare(parity('oddeven', 5, '×', 7, 'Is 5 × 7 odd or even? ~ Think of the leftovers.', { fig: arrayFig(5, 7), right: T('Odd! ~ 5 leftovers: ~ two pairs and 1 left.') }))
    ] };
  }
  function microWhy() {
    return { group: 'explain', dim: 'concept', support: true, micro: true, microFor: ['no-justify'], screens: [
      { kind: 'talk', fig: grid('×', [2, 4], range(1, 6), { rows: [2, 4], size: 34 }), say: T('Saying what we see is a start. ~ Explaining why is the goal. ~ The 4s row is double the 2s row, ~ and a double is always even.') },
      bare(why('explain', 'Why is 4 × 9 even?', ['It is double 2 × 9, and doubles are even', 'Because 36 looks even', 'Because 4 × 1 and 4 × 2 are even'], 0, {}, { right: T('Yes! ~ 4 × 9 is 18 + 18. ~ Doubles are always even.') }))
    ] };
  }
  function microTables() {
    return { group: 'tables', dim: 'concept', support: true, micro: true, microFor: ['table-mixup'], screens: [
      { kind: 'talk', fig: { html: '<div style="display:flex;gap:16px;justify-content:center;flex-wrap:wrap">' + grid('+', [3, 4], [3, 4, 5], { cells: ['3,4'], size: 34 }).html + grid('×', [3, 4], [3, 4, 5], { cells: ['3,4'], size: 34 }).html + '</div>' },
        say: T('Look at the corner sign. ~ In the addition table, ~ row 3, column 4 is 3 + 4 = 7. ~ In the times table it is 3 × 4 = 12.') },
      bare(cellQ('tables', '×', 4, 6, [3, 4, 5], [5, 6, 7], 'This is the times table. ~ Check the corner sign. ~ What number goes in the ? square?', { done: T('24. ~ 4 × 6, not 4 + 6.') }))
    ] };
  }
  function microRules() {
    return { group: 'rules', dim: 'concept', support: true, micro: true, microFor: ['fact-error'], screens: [
      { kind: 'talk', fig: inout([[2, 6], [3, 9], [4, 12]], 5), say: T('To find a rule, ~ ask: what times the In number gives the Out? ~ 2 gives 6, ~ 3 gives 9: ~ the rule is times 3.') },
      bare(rule('rules', 3, [2, 3, 4], 5, { say: T('The rule is times 3. ~ What comes out for 5?'), done: T('15. ~ 5 × 3 = 15.') }))
    ] };
  }

  /* ---------- more than one way (the Flexible dimension): one table fact found two ways ---------- */
  var FX = { group: 'twoways', dim: 'flexible', claim: 'two-ways' };
  function rot(list, k) { k = k % list.length; return list.slice(k).concat(list.slice(0, k)); }
  // base[0] is the right second way; map names what each wrong way suggests
  function secondWay(cap, base, map, k, fig) {
    var ch = rot(base, k);
    return Object.assign({}, FX, { kind: 'choose', fig: fig || null, say: T(cap), choices: ch, ans: ch.indexOf(base[0]), detect: function (i) { return [map[base.indexOf(ch[i])] || 'slip']; } });
  }
  function flexDouble(r, c, k) { // r is even: read r × c from the table, then double the half row as a second way
    var h = r / 2, f = grid('×', [h, r - 1, r], [c], { rows: [h, r - 1], q: r + ',' + c, size: 34 });
    return Object.assign({}, FX, { screens: [
      cellQ('twoways', '×', r, c, [h, r - 1, r], [c], 'What number goes in the ? square?', Object.assign({ fig: f }, FX)),
      secondWay('Which is a second way to find ' + r + ' × ' + c + ' from the table?', ['Double ' + h + ' × ' + c + ': ' + h * c + ' + ' + h * c, (r - 1) * c + ' + 1', r + ' + ' + c], { 1: 'row-step', 2: 'table-mixup' }, k, f)
    ] });
  }
  function flexTurn(r, c, k) { // a times-table square, then where the same product sits again (the turned array)
    return Object.assign({}, FX, { screens: [
      cellQ('twoways', '×', r, c, [r - 1, r, r + 1], [c - 1, c, c + 1], 'This is the times table. ~ What number goes in the ? square?', FX),
      secondWay(r + ' × ' + c + ' = ' + r * c + '. ~ Where else in the times table is ' + r * c + '?', ['Row ' + c + ', column ' + r, 'Row ' + r + ', column ' + (c + 1), 'Row ' + (r + c) + ', column 1'], { 1: 'row-step', 2: 'table-mixup' }, k)
    ] });
  }
  function flexRule(k4, pairsIn, qIn, kk) { // a times-4 rule, then the same rule said a second way
    return Object.assign({}, FX, { screens: [
      rule('twoways', k4, pairsIn, qIn, Object.assign({ say: T('Find the rule. ~ What comes out for ' + qIn + '?') }, FX)),
      secondWay('The rule is times 4. ~ Which is a second way to do the same rule?', ['Double, then double again', 'Add 4', 'Times 2'], { 1: 'row-step', 2: 'fact-error' }, kk)
    ] });
  }

  G23.module({
    id: 'md-patterns', title: 'Patterns in tables', grade: '3', strand: 'Multiplication and division', icon: '🔢', retainGroups: ['rows', 'oddeven', 'explain'],
    claims: {
      'rows': 'Finds the step along a times-table row (the 6s row goes up by 6) and uses it to fill gaps',
      'parity': 'Predicts whether sums and products are odd or even, and explains why with pairs',
      'justify': 'Explains a pattern with a property (doubling, turning an array, adding one more group)',
      'counter': 'Tests a claim with more cases and looks for a counterexample',
      'tables': 'Reads and compares the addition table and the times table',
      'rules': 'Finds input-output rules and square-number patterns',
      'apply': 'Finds and explains patterns in a new setting (hundred chart, growing tiles)',
      'two-ways': 'Finds a table fact more than one way (doubling a row, one more group, turning) and sees the answers agree'
    },
    misconceptions: {
      'overgeneralise': { label: 'Assumes a pattern seen in a few cases is always true (e.g. "odd × odd is even")', foundational: true, warmup: 'md-prove-it' },
      'no-justify': { label: 'Describes a pattern but does not explain why it happens', warmup: 'md-why-pattern' },
      'row-step': { label: 'Loses the step along a times-table row (counts on by 1 or by the wrong number)', warmup: 'md-row-step' },
      'table-mixup': { label: 'Mixes up the addition table and the times table (gives 3 + 4 for 3 × 4)', warmup: 'mdpat-groups-of' },
      'fact-error': { label: 'Multiplication fact errors, no clear pattern yet' }
    },
    probes: {
      'overgeneralise': { confirm: [0],
        screen: { kind: 'choose', fig: seq(['2 + 4 = 6', '4 + 6 = 10', '6 + 8 = 14']), say: T('Quick question. ~ Reem checked three sums. ~ Does that prove that even + even is always even?'), choices: ['Yes: 3 examples prove it', 'No: we need a reason that always works'], ans: 1 } },
      'no-justify': { confirm: [0, 2],
        screen: { kind: 'choose', fig: arrayFig(6, 7), say: T('Quick question. ~ Why is 6 × 7 the same as 7 × 6?'), choices: ['They just are', 'Turn the array: 6 rows of 7 become 7 rows of 6', 'Both answers end in 2'], ans: 1 } },
      'row-step': { confirm: [0, 2],
        screen: { kind: 'choose', fig: grid('×', [4], range(1, 6), { rows: [4], size: 34 }), say: T('Quick question. ~ Along the 4s row, ~ how much is added each time?'), choices: ['1', '4', '2'], ans: 1 } },
      'table-mixup': { confirm: [0],
        screen: { kind: 'choose', say: T('Quick question. ~ In the times table, ~ what is in row 3, column 4?'), choices: ['7', '12', '34'], ans: 1 } },
      'fact-error': { confirm: [0], alt: { 2: 'table-mixup' },
        screen: { kind: 'choose', say: T('Quick question. ~ What is 7 × 8?'), choices: ['54', '56', '15'], ans: 1 } }
    },
    howOptions: ['I counted on by the row number', 'I used a fact I know', 'I doubled', 'I just knew it'],
    warmups: {
      'md-prove-it': { title: 'Three examples: is that proof?', skill: 'md-patterns',
        demo: { skin: 'blocks', o: 15, readout: 'live' },
        launch: 'Write 1 × 2 = 2, 3 × 2 = 6, 5 × 2 = 10. Say: "Omar says odd × odd is even, because these are all even." Agree or disagree?',
        steps: ['Let pairs check: are the numbers really odd × odd? (No: 2 is even.)', 'Build 3 × 5 with cubes in 3 rows of 5. Pair up each row: one is left in every row; the 3 leftovers make one pair and 1 more is left. 15 is odd.', 'Ask for a reason that works for every odd × odd, not just one more example.'],
        talk: ['Why can three examples not prove that something is always true?', 'Find a claim that is true for three cases but false for the fourth.'],
        listen: 'Listen for "I need a reason" or a counterexample. Students who say "it worked three times" are overgeneralising.' },
      'md-why-pattern': { title: 'What you see, and why', skill: 'md-patterns',
        demo: { skin: 'blocks', o: 8, readout: 'live' },
        launch: 'Show the 4s row: 4, 8, 12, 16, 20. Ask: "What do you notice?" then "Why does that always happen?"',
        steps: ['Collect noticings (they are all even, they go up by 4).', 'Ask "why" for one of them. Show 4 × 3 as 2 × 3 and 2 × 3 again: a double.', 'Write the reason in a sentence frame: "It happens because ..."'],
        talk: ['What is the difference between saying what happens and saying why?', 'Why is every number in the 10s row a multiple of 5?'],
        listen: 'Listen for properties (doubles, turning an array, adding a group), not just a description.' },
      'md-row-step': { title: 'How far is each step?', skill: 'md-patterns',
        demo: { skin: 'blocks', t: 2, o: 4, readout: 'live' },
        launch: 'Write the 6s row with a gap: 6, 12, 18, __, 30. Ask: "Arjun says 19. Is he right?"',
        steps: ['Add 6 cubes for each step on the board: 6, 12, 18.', 'Ask what one more step adds (one more group of 6): 24.', 'Check from the other side: 30 − 6 = 24.'],
        talk: ['Why does the 6s row go up by 6 and not by 1?', 'How much does the 9s row go up by?'],
        listen: 'Listen for "one more group of 6". Students who say 19 count on by 1.' },
      'mdpat-groups-of': { title: '3 × 4: three and four, or three fours?', skill: 'md-patterns',
        demo: { skin: 'blocks', o: 12, readout: 'live' },
        launch: 'Show a corner of the addition table and the times table side by side. Point to row 3, column 4 in each. Ask: "Are these the same number?"',
        steps: ['Read the corner sign of each table aloud.', 'Build 3 + 4 (7 cubes) and 3 × 4 (3 groups of 4: 12 cubes).', 'Find another cell where the two tables differ, and one where they agree (2 + 2 and 2 × 2).'],
        talk: ['How do you know which table you are reading?', 'Why do 2 + 2 and 2 × 2 give the same number?'],
        listen: 'Listen for students checking the sign before reading a cell.' }
    },
    fb: {
      right: [S('Yes! ~ That\'s it.'), S('You got it!'), S('Well done!')],
      tryAgain: S('Not quite. ~ Have another try.'),
      onePlace: S('Try one step at a time.'),
      reveal: S('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: S('Not this time. ~ Here is the answer. ~ Next, ~ let\'s look at it together.'),
      showMe: S('Here is one way. ~ Take a look.'),
      slip: S('That looks like a small slip. ~ Here is the answer. ~ Let\'s try another one.'),
      reversed: S('Check the digits.'), packOnes: S('Check the ones.'), packTens: S('Check the tens.'),
      checkH: S('Check the hundreds.'), checkT: S('Check the tens.'), checkO: S('Check the ones.'), zeroTens: S('The tens digit is zero.'), zeroOnes: S('The ones digit is zero.'),
      dialHint: S('Not quite. ~ How much does each step add?'),
      solveHint: S('Not quite. ~ Look for the pattern, ~ then try again.'),
      'hint_overgeneralise': S('A few examples are not enough. ~ Look for a reason, ~ or a case where it fails.'),
      'hint_no-justify': S('That says what happens. ~ Now say why.'),
      'hint_row-step': S('Each step along a row adds one more group.'),
      'hint_table-mixup': S('Check the corner sign: ~ plus or times?'),
      switchAsk: S('Yes! ~ Now show it a different way.'), switchAskTool: S('Yes! ~ Now show it with a picture.'), switchDifferent: S('Try a different way.'), switchLand: S('Use the picture to reach the answer, ~ then check.'), switchDone: S('Two different ways!'),
      howAsk: S('You did it in your head! ~ How did you work it out?'),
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
        { kind: 'choose', predict: true, fig: grid('×', [3, 4], range(1, 8), { rows: [3, 4], size: 34 }),
          say: T('These courtyard tiles show two rows of the times table. ~ Faisal says every number in the 4s row is even. ~ Lina says every number in the 3s row is odd. ~~ Who is right?'),
          choices: ['Faisal', 'Lina', 'Both of them'], after: T('Let\'s look for patterns, ~ and find out why.') }
      ] },
      { key: 'explore', screens: [
        { kind: 'tool', tool: 'array', cfg: { rows: 2, cols: 2, maxRows: 6, maxCols: 8 }, claim: 'parity',
          say: T('Build arrays of counters. ~ Can you make one with an odd number of counters?'),
          goal: function (st) { return st.rows >= 2 && st.cols >= 2 && st.total % 2 === 1; }, example: { rows: 3, cols: 5 },
          goalSay: T('An odd total! ~ Look: ~ the rows and the columns are both odd. ~ With an even number of rows, ~ the counters always pair up.') }
      ] },
      { key: 'discover', screens: [
        { kind: 'choose', predict: true, fig: { html: '<p class="pv-words">3 × 5<br><small lang="ar" dir="rtl" style="font-size:16px;color:#6b7280">فردي · زوجي</small></p>' }, say: T('Predict. ~ Is 3 × 5 odd or even?'), choices: ['Odd', 'Even'], after: T('Let\'s pair up the counters and see.') },
        { kind: 'talk', fig: arrayFig(3, 5), say: T('3 rows of 5. ~ Pair the counters in each row: ~ 1 is left in every row. ~ The 3 leftovers make one more pair, ~ and 1 is still left. ~ So 15 is odd.') },
        Object.assign(bare(parity('discover', 4, '×', 7, '4 × 7: odd or even? ~ Think of 4 rows: ~ they pair up, row with row.', { ev: 'visual', fig: arrayFig(4, 7), hint: T('Can the 4 rows pair up?'), right: T('Even! ~ 4 rows pair up into 2 pairs of rows, ~ with nothing left over.'), note: 'An even number times any number is [even|odd|ten].' })), { claim: 'parity' }),
        Object.assign(bare(asn('discover', 'counter', 'Always, sometimes, or never? ~ Odd × odd is even.', 2, {}, { ev: 'visual', hint: T('Try 3 × 5 again. ~ Was it even?'), right: T('Never! ~ Each odd row leaves 1 over, ~ and an odd number of leftovers always leaves 1.'), note: 'Odd × odd is [always odd|always even|sometimes even].' })), { claim: 'counter' })
      ] },
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'choose', claim: 'rows', fig: grid('×', [6], range(1, 7), { rows: [6], size: 34 }), say: T('Look at the 6s row. ~ How much does each step add?'), choices: ['6', '1', '12'], ans: 0,
          hint: T('How far is it from 6 to 12?'), right: T('6! ~ Each step is one more group of 6.'), note: 'Each step along a times-table row adds [the row number|1|10].' },
        { kind: 'choose', claim: 'justify', fig: arrayFig(3, 8), say: T('3 rows of 8. ~ Turn it on its side: ~ 8 rows of 3. ~ Is 3 × 8 the same as 8 × 3?'), choices: ['Yes: it is the same array, turned', 'No: 8 × 3 is bigger'], ans: 0,
          hint: T('Did any counters move away when we turned it?'), right: T('Yes! ~ The same counters, turned. ~ That is why the times table is the same across and down.'), note: '3 × 8 = 8 × 3 because an array can be [turned|added|cut in half].' },
        { kind: 'choose', claim: 'counter', fig: seq(['1 × 5 = 5', '3 × 5 = 15', '5 × 5 = 25']), say: T('Yousef says: ~ "Every number in the 5s row ends in 5. ~ Look!" ~ What about 2 × 5?'), choices: ['2 × 5 = 10 ends in 0, so he is wrong', 'Three examples prove he is right'], ans: 0,
          hint: T('Work out 2 × 5.'), right: T('Yes! ~ One counterexample is enough to show a claim is not always true.'), note: 'A pattern is sure only when we can explain [why|it quickly|three examples].' },
        { kind: 'mynotes', ev: null, say: T('Now write your notes. ~ Tap the missing word in each one.') }
      ] },
      { key: 'guided', groups: ['table', 'ways', 'mistake', 'explain'], bank: [
        { group: 'ways', dim: 'flexible', claim: 'justify', screens: [
          { kind: 'choose', ev: 'guided', fig: grid('×', [3, 5, 6], [8], { rows: [3, 5], q: '6,8', size: 34 }), say: T('Lina knows 3 × 8 = 24. ~ How can she use it to find 6 × 8?'),
            choices: [{ t: 'Double it: 24 + 24' }, { t: 'Add 3: 24 + 3', say: T('6 × 8 is 3 more eights, ~ not 3 more ones.') }, { t: 'Add 6: 24 + 6', say: T('6 groups is 3 groups and 3 more groups of 8.') }], ans: 0, right: T('Yes! ~ 6 is double 3, ~ so 6 × 8 is double 24: ~ 48.') },
          { kind: 'choose', ev: 'guided', fig: grid('×', [3, 5, 6], [8], { rows: [3, 5], q: '6,8', size: 34 }), say: T('Omar knows 5 × 8 = 40. ~ How can he find 6 × 8?'),
            choices: [{ t: 'Add one more 8: 40 + 8' }, { t: 'Add 1: 40 + 1', say: T('One more row adds a whole 8.') }, { t: 'Double it: 40 + 40', say: T('Doubling 5 eights makes 10 eights.') }], ans: 0, right: T('Yes! ~ Two different ways, ~ and both give 48.') }
        ] },
        { group: 'ways', dim: 'flexible', claim: 'justify', screens: [
          { kind: 'choose', ev: 'guided', fig: grid('×', [9, 10], [7], { rows: [10], q: '9,7', size: 34 }), say: T('Reem knows 10 × 7 = 70. ~ How can she find 9 × 7?'),
            choices: [{ t: 'Take away one 7: 70 − 7' }, { t: 'Take away 1: 70 − 1', say: T('One row fewer takes away a whole 7.') }, { t: 'Take away 9: 70 − 9', say: T('9 × 7 is one 7 fewer than 10 × 7.') }], ans: 0, right: T('Yes! ~ 70 − 7 = 63.') },
          { kind: 'choose', ev: 'guided', fig: grid('×', [3, 9], [7], { rows: [3], q: '9,7', size: 34 }), say: T('Arjun knows 3 × 7 = 21. ~ How can he find 9 × 7?'),
            choices: [{ t: 'Three lots of 21: 21 + 21 + 21' }, { t: 'Add 6: 21 + 6', say: T('9 groups is 3 lots of 3 groups.') }, { t: 'Double it: 21 + 21', say: T('Doubling makes 6 × 7. ~ 9 is three 3s.') }], ans: 0, right: T('Yes! ~ 21 + 21 + 21 = 63, ~ the same as Reem.') }
        ] },
        rowGap('table', 8, [2, 3, 4, 5], 4, { ev: 'guided', diag: (function () { var o = T('Each step adds 8. ~ What is 24 + 8?'); return function () { return o; }; })(), done: T('32! ~ 24 + 8.') }),
        cellQ('table', '+', 7, 8, [6, 7, 8], [7, 8, 9], 'This is the addition table. ~ Moving one square right adds 1. ~ What number goes in the ? square?', { ev: 'guided', diag: (function () { var m = T('This is the plus table. ~ 7 + 8.'); return function () { return m; }; })(), done: T('15. ~ One more than 7 + 7.') }),
        Object.assign(why('mistake', 'Omar says: ~ "Odd × odd is even, ~ because 3 × 2 = 6." ~~ What went wrong?', ['2 is not odd. 3 × 3 = 9 is odd.', 'Nothing: Omar is right', 'He should use 3 × 4'], 0, {}), { ev: 'guided', claim: 'counter', fig: arrayFig(3, 3),
          hint: T('Is 2 an odd number?'), right: T('Right! ~ Omar used an even number. ~ 3 × 3 = 9, ~ and odd × odd is always odd.') }),
        Object.assign(why('mistake', 'Amara says: ~ "Every number in the 3s row is odd: ~ 3, 9, 15." ~~ Is she right?', ['No: 6 is in the 3s row and it is even', 'Yes: she checked 3 numbers', 'Yes: 3 is odd'], 0, {}), { ev: 'guided', claim: 'counter', fig: seq(['3', '6', '9', '12', '15']),
          hint: T('Look at every number in the row, ~ not just some.'), right: T('Right! ~ She skipped 6 and 12. ~ The 3s row goes odd, even, odd, even.') }),
        { group: 'explain', dim: 'concept', claim: 'justify', screens: [
          { kind: 'choose', ev: 'guided', fig: seq(['5 × 4 = 20', '5 × 6 = 30', '5 × 8 = 40']), say: T('Ji-woo spots a pattern. ~ What is it?'),
            choices: [{ t: '5 × an even number ends in 0' }, { t: 'They all end in 5', say: T('Look at the last digit of 20, 30 and 40.') }, { t: 'They go up by 5', say: T('20 to 30 is 10. ~ Look at the last digits.') }], ans: 0, right: T('Yes! ~ Now, why?') },
          { kind: 'choose', ev: 'guided', fig: seq(['5 + 5 = 10']), say: T('Why does 5 × an even number end in 0?'),
            choices: [{ t: 'Pairs of 5s make tens' }, { t: 'Because 0 is even', say: T('That is true, but it is not a reason. ~ What do two 5s make?') }, { t: 'It worked 3 times', say: T('Three examples are not a reason. ~ What do two 5s make?') }], ans: 0, right: T('Yes! ~ An even number of 5s pairs up into tens.') }
        ] },
        { group: 'explain', dim: 'concept', claim: 'justify', screens: [
          { kind: 'choose', ev: 'guided', fig: grid('×', [3, 6], range(1, 6), { rows: [3, 6], size: 34 }), say: T('Compare the 3s row and the 6s row. ~ What do you see?'),
            choices: [{ t: 'The 6s row is double the 3s row' }, { t: 'The 6s row is 3 more', say: T('Compare 3 and 6, ~ then 9 and 18.') }, { t: 'They are the same', say: T('Look again: 3 and 6, ~ 9 and 18.') }], ans: 0, right: T('Yes! ~ Now, why?') },
          { kind: 'choose', ev: 'guided', fig: seq(['6 = 3 + 3']), say: T('Why is the 6s row double the 3s row?'),
            choices: [{ t: '6 groups is 3 groups and 3 more groups' }, { t: '6 is a bigger number', say: T('Bigger is true, but why exactly double? ~ Think 6 = 3 + 3.') }, { t: 'I saw it in the table', say: T('That says what you saw. ~ Why does it happen? ~ Think 6 = 3 + 3.') }], ans: 0, right: T('Yes! ~ 6 × 4 = 3 × 4 + 3 × 4.') }
        ] }
      ] },
      { key: 'own', ev: 'independent', adaptive: true, groups: ['rows', 'oddeven', 'explain', 'tables', 'rules', 'twoways'], bank: [
        rowGap('rows', 6, [2, 3, 4, 5], 4), rowGap('rows', 7, [3, 4, 5, 6], 5), rowGap('rows', 9, [4, 5, 6, 7], 6), rowGap('rows', 8, [5, 6, 7, 8], 7),
        rowGap('rows', 3, [4, 5, 6, 7], 6, { support: true, fig: grid('×', [3], range(1, 7), { rows: [3], q: '3,6', size: 34 }), say: T('Let\'s use the table. ~ The 3s row adds 3 each time. ~ What number is missing?') }),
        microRow(),
        parity('oddeven', 7, '×', 9, 'Without working it out: ~ is 7 × 9 odd or even?'),
        parity('oddeven', 8, '×', 5, 'Without working it out: ~ is 8 × 5 odd or even?'),
        parity('oddeven', 9, '+', 7, 'Without working it out: ~ is 9 + 7 odd or even?'),
        asn('oddeven', 'counter', 'Always, sometimes, or never? ~ A number in the 3s row is odd.', 1, { 0: 'overgeneralise', 2: 'overgeneralise' }),
        parity('oddeven', 3, '×', 5, 'Let\'s pair them up. ~ 3 rows of 5. ~ Is 3 × 5 odd or even?', { support: true, fig: arrayFig(3, 5) }),
        microOdd(),
        why('explain', 'Why is every number in the 4s row even?', ['4 × a number is a double of 2 × it', 'Because 4 is a big number', 'Because 4, 8 and 12 are even'], 0, { 1: 'no-justify', 2: 'overgeneralise' }),
        why('explain', 'Why is 3 × 8 the same as 8 × 3?', ['Turn 3 rows of 8 into 8 rows of 3', 'Both have a 3 and an 8', 'It worked for 2 × 5 too'], 0, { 1: 'no-justify', 2: 'overgeneralise' }),
        why('explain', 'Why does the 10s row always end in 0?', ['Each step adds a whole ten', 'Because 10, 20 and 30 do', 'Because 0 is a nice number'], 0, { 1: 'overgeneralise', 2: 'no-justify' }),
        why('explain', 'Why is 6 × 7 double 3 × 7?', ['6 groups is 3 groups and 3 more groups', 'Because 6 is bigger than 3', 'I just know it'], 0, { 1: 'no-justify', 2: 'no-justify' }, { support: true, fig: grid('×', [3, 6], [7], { rows: [3, 6], size: 34 }), say: T('Let\'s look at the table. ~ 3 × 7 = 21 and 6 × 7 = 42. ~ Why is 6 × 7 double 3 × 7?') }),
        microWhy(),
        cellQ('tables', '×', 3, 7, [2, 3, 4], [6, 7, 8], 'This is the times table. ~ What number goes in the ? square?'),
        cellQ('tables', '+', 8, 6, [7, 8, 9], [5, 6, 7], 'This is the addition table. ~ What number goes in the ? square?'),
        cellQ('tables', '×', 6, 8, [5, 6, 7], [7, 8, 9], 'This is the times table. ~ What number goes in the ? square?'),
        Object.assign(why('tables', 'Which is true in the addition table?', ['Row 3, column 9 is the same as row 9, column 3', 'Every number is even', 'Each row goes up by 2'], 0, { 1: 'overgeneralise', 2: 'row-step' }), { claim: 'tables', dim: 'concept' }),
        cellQ('tables', '×', 2, 5, [1, 2, 3], [4, 5, 6], 'Let\'s check the corner sign: ~ it is times. ~ Row 2, column 5 is 2 × 5. ~ What number goes in the ? square?', { support: true }),
        microTables(),
        rule('rules', 4, [2, 3, 4], 6), rule('rules', 3, [5, 6, 7], 9), squares(5), rule('rules', 6, [1, 2, 3], 5),
        rule('rules', 2, [3, 4, 5], 8, { support: true, say: T('Let\'s find the rule. ~ 3 gives 6, ~ 4 gives 8: ~ the rule is times 2. ~ What comes out for 8?') }),
        microRules(),
        flexDouble(6, 8, 0), flexTurn(4, 7, 1), flexRule(4, [2, 3, 5], 7, 2), flexDouble(8, 6, 1),
        cellQ('twoways', '×', 6, 7, [3, 5, 6], [7], 'Two ways meet. ~ Double the 3s: ~ 21 + 21. ~ Or the 5s and one more 7: ~ 35 + 7. ~ What number goes in the ? square?', Object.assign({ support: true, fig: grid('×', [3, 5, 6], [7], { rows: [3, 5], q: '6,7', size: 34 }) }, FX)),
        { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
          { kind: 'talk', fig: grid('×', [3, 5, 6], [8], { rows: [3, 5, 6], size: 34 }), say: T('Two ways to find 6 × 8 in the table. ~ Double the 3s: ~ 24 + 24. ~ Or the 5s and one more 8: ~ 40 + 8. ~ Both make 48.') },
          { kind: 'choose', fig: grid('×', [9, 10], [7], { rows: [10], q: '9,7', size: 34 }), say: T('10 × 7 = 70. ~ Which is a way to find 9 × 7?'), choices: ['70 − 7', '70 − 1'], ans: 0, hint: T('One row fewer takes away a whole 7.'), right: T('Yes! ~ 70 − 7 = 63. ~ The 3s three times gives 63 too.') }
        ] }
      ] },
      { key: 'transfer', ev: 'transfer', groups: ['hundred', 'growing'], bank: (function () {
        function grow(cap, per, steps, ask) {
          var shown = steps.map(function (k) { return per * k; }), next = per * (steps[steps.length - 1] + 1);
          return { group: 'growing', claim: 'apply', dim: 'procedure', kind: 'dial', ans: per * ask, data: { calc: rep(per, ask) }, dial: { places: ['t', 'o'] }, fig: tiles(per, steps), say: T(cap),
            detect: function (v) { if (v === next || v === shown[shown.length - 1] + 1) return ['row-step']; if (v === per + ask) return ['table-mixup']; if (near(v, per * ask)) return ['slip']; return ['fact-error']; } };
        }
        function chart(cap, step, count, choices, ans, map) { var marks = range(1, count).map(function (k) { return k * step; }); return { group: 'hundred', claim: 'apply', dim: 'concept', kind: 'choose', say: T(cap), fig: hundred(marks), choices: choices, ans: ans, detect: byChoice(map) }; }
        return [
          chart('In Toronto, Mateo colours the 9s on a hundred chart. ~~ What happens to the digits each time?', 9, 6, ['Tens go up 1, ones go down 1', 'Both digits go up 1', 'The ones digit stays 9'], 0, { 1: 'row-step', 2: 'overgeneralise' }),
          chart('In Seoul, Ji-woo colours the 11s on a hundred chart. ~~ Why do both digits go up by 1?', 11, 5, ['Adding 11 adds 1 ten and 1 one', 'Because 11 has two ones', 'Because 11, 22 and 33 do'], 0, { 1: 'no-justify', 2: 'overgeneralise' }),
          grow('A tile design in Marrakesh grows like this. ~~ How many tiles will step 10 have?', 4, [1, 2, 3], 10),
          grow('A garden path in Kyoto grows like this. ~~ How many stones will step 8 have?', 3, [1, 2, 3], 8)
        ];
      })() }
    ]
  });
})();
