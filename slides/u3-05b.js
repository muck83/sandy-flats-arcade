/* Unit 3 Lesson 5.5 · Domain and Range from a Graph: open and closed dots, brackets, infinity, inequalities and
   interval notation. Follows print/u3-05b.html. Sweep slides animate the line across the graph. Game: Cut the Wire. */
(function () {
  var I = Infinity, BL = '#1D4ED8', PU = '#6D28D9';
  function m(s) { return '<span class="math">' + s + '</span>'; }
  function fv(v) { return v === -I ? '−∞' : v === I ? '∞' : String(v).replace('-', '−'); }
  function sample(f, a, b) { var p = []; for (var i = 0; i <= 80; i++) { var x = a + (b - a) * i / 80; p.push([x, f(x)]); } return p; }
  // a big graph for the sweep slides, a small one for Your turn, a dark one for the game
  function big(items) { return { x: [-6, 6], y: [-6, 6], w: 560, h: 560, step: 1, ticks: { x: [-6, -4, -2, 2, 4, 6], y: [-6, -4, -2, 2, 4, 6] }, items: items }; }
  function small(items) { return { x: [-6, 6], y: [-6, 6], w: 300, h: 300, step: 1, ticks: { x: [-4, -2, 2, 4], y: [-4, -2, 2, 4] }, items: items }; }
  function seg(a, b, e0, e1) { return { seg: [a, b], ends: [e0, e1], color: BL }; }
  var par = function (x) { return (x - 1) * (x - 1) - 3; }, cap = function (x) { return -(x - 2) * (x - 2) + 4; }, hill = function (x) { return 4 - x * x; };
  // a number line with an interval on it (for the inequality table)
  function nl(a, ac, b, bc) {
    var W = 330, H = 54, p = 18, X = function (x) { return p + (x + 6) / 12 * (W - 2 * p); }, y = 22, s = '<svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="number line" style="vertical-align:middle;margin-left:14px">';
    s += '<line x1="4" x2="' + (W - 4) + '" y1="' + y + '" y2="' + y + '" stroke="#1b1f23" stroke-width="2"/>';
    for (var t = -6; t <= 6; t++) s += '<line x1="' + X(t) + '" x2="' + X(t) + '" y1="' + (y - 5) + '" y2="' + (y + 5) + '" stroke="#1b1f23" stroke-width="1.5"/>' + (t % 2 === 0 ? '<text x="' + X(t) + '" y="' + (y + 24) + '" text-anchor="middle" font-size="15" fill="#56606a" font-family="IBM Plex Mono,monospace">' + fv(t) + '</text>' : '');
    var xa = isFinite(a) ? X(a) : 6, xb = isFinite(b) ? X(b) : W - 6;
    s += '<line x1="' + xa + '" x2="' + xb + '" y1="' + y + '" y2="' + y + '" stroke="' + PU + '" stroke-width="8"/>';
    s += isFinite(a) ? '<circle cx="' + xa + '" cy="' + y + '" r="8" fill="' + (ac ? PU : '#fff') + '" stroke="' + PU + '" stroke-width="3.5"/>' : '<path d="M2,' + y + ' l14,-9 l0,18Z" fill="' + PU + '"/>';
    s += isFinite(b) ? '<circle cx="' + xb + '" cy="' + y + '" r="8" fill="' + (bc ? PU : '#fff') + '" stroke="' + PU + '" stroke-width="3.5"/>' : '<path d="M' + (W - 2) + ',' + y + ' l-14,-9 l0,18Z" fill="' + PU + '"/>';
    return s + '</svg>';
  }
  // the three kinds of end, as cards
  function card(kind) {
    var s = '<svg width="250" height="90" viewBox="0 0 250 90" role="img" aria-label="' + kind + '"><line x1="40" y1="45" x2="' + (kind === 'arrow' ? 222 : 210) + '" y2="45" stroke="' + BL + '" stroke-width="6" stroke-linecap="round"/>';
    if (kind === 'closed') s += '<circle cx="40" cy="45" r="13" fill="' + BL + '" stroke="' + BL + '" stroke-width="5"/>';
    if (kind === 'open') s += '<circle cx="40" cy="45" r="13" fill="#fff" stroke="' + BL + '" stroke-width="5"/>';
    if (kind === 'arrow') s += '<circle cx="40" cy="45" r="13" fill="' + BL + '"/><path d="M240,45 l-26,-14 l0,28Z" fill="' + BL + '"/>';
    s += '</svg>';
    var t = { closed: ['[ ]', 'Closed dot ●', 'The point is on the graph: <b>included</b>.', 'like ≤ or ≥'], open: ['( )', 'Open dot ○', 'A hole: the point is <b>not included</b>.', 'like < or >'], arrow: ['∞ )', 'Arrow ➜', 'It <b>never ends</b>: ∞ or −∞.', 'always a round bracket'] }[kind];
    return '<div class="bcard">' + s + '<div class="sym" style="color:' + (kind === 'closed' ? '#0F766E' : kind === 'open' ? '#B3261E' : PU) + '">' + t[0] + '</div><b>' + t[1] + '</b><div>' + t[2] + '</div><div style="color:#56606a">' + t[3] + '</div></div>';
  }
  var hook = [seg([-3, 1], [2, 4], 'closed', 'open')];

  SFA_DECK({
    id: 'u3-05b', unit: 3, n: '5.5', kick: 'Unit 3 · Lesson 5.5', title: 'Domain and Range from a Graph',
    ican: 'find the domain and range of a graph and write them in interval notation, with the right brackets.',
    slides: [
      { t: 'title', art: ['priya', 'zero'], plan: ['Notes · 8 min', 'See it: sweep the graph', 'Inequalities ↔ intervals', 'Practice', 'Game: Cut the Wire', 'Exit question'],
        say: 'Students need the Lesson 5.5 notes (print/u3-05b.html) and a whiteboard. Homework: the sweep game (hw.html?g=u3-05b).' },

      { t: 'hook', head: 'Which x-values does this graph use?', q: 'Is <b>x = −3</b> one of them?<br>Is <b>x = 2</b>?<br>What about <b>x = 1.99</b>?', graph: big(hook),
        a: 'Every x from −3 up to 2. <b>−3 is in</b> (closed dot ●). <b>2 is not</b> (open dot ○), but 1.9, 1.99 and 1.999 are. Today we write this as ' + m('[−3, 2)') + '.' },

      { t: 'notes', head: 'Domain, range and brackets', items: [
        'The [[domain]] is every x-value the graph uses. Read it from [[left]] to [[right]].',
        'The [[range]] is every y-value the graph uses. Read it from [[bottom]] to [[top]].',
        'A closed dot ● means the end is [[included]]. Use a [[square]] bracket [ or ].',
        'An open dot ○ means the end is [[not included]]. Use a [[round]] bracket ( or ).',
        'An arrow means the graph [[keeps going]] forever. Write ∞ or −∞, always with a [[round]] bracket.'] },

      { t: 'picture', head: 'Three kinds of end', kick: 'Picture it', panels: [{ html: card('closed'), cap: 'square bracket' }, { html: card('open'), cap: 'round bracket' }, { html: card('arrow'), cap: 'infinity' }],
        note: 'Write the <b>smaller</b> number first, then a comma, then the bigger one: ' + m('[−3, 2)') + ' means “from −3 (included) up to 2 (not included)”.' },

      { t: 'text', head: 'What is ∞?', kick: 'Infinity in one minute', html: '<div style="display:grid;grid-template-columns:auto 1fr;gap:56px;align-items:center">' +
        '<div style="font:700 260px/1 var(--mono);color:' + PU + '">∞</div><ul style="margin:0;padding-left:34px;display:flex;flex-direction:column;gap:18px">' +
        '<li><b>∞ (infinity) is not a number.</b> It means “keeps going, with no end”.</li>' +
        '<li>Count 1, 2, 3, … for ever: you never get there.</li>' +
        '<li>So ∞ can <b>never be included</b>. It always gets a round bracket: ' + m('x ≥ 2') + ' is ' + m('[2, ∞)') + '.</li>' +
        '<li><b>−∞</b> is the same idea going the other way: left on the x-axis, down on the y-axis.</li>' +
        '<li>' + m('(−∞, ∞)') + ' means every number: <b>all real numbers</b>.</li></ul></div>',
        say: 'A common mistake is [2, ∞]. Ask: “Can you stand on infinity?” No, so no square bracket.' },

      { t: 'sweep', head: 'Sweep for the domain', mode: 'x', graph: big(hook), q: 'Slide a vertical line from left to right. Where it touches the graph, the x-axis fills in.',
        stops: [{ v: -3, kind: 'closed', side: 0, at: [-3, 1], title: '● x = −3: closed dot', say: 'The line touches the dot. −3 is in the domain: use [' },
          { v: 2, kind: 'open', side: 1, at: [2, 4], title: '○ x = 2: open dot', say: 'The point falls out of the hole. 2 is not in the domain (1.999 is): use )' }],
        ans: '[−3, 2)', ineq: m('−3 ≤ x < 2'), say: 'Each click slides the line to the next end. Ask before each click: “Included or not? Which bracket?”' },
      { t: 'sweep', head: 'Sweep for the range', mode: 'y', graph: big(hook), q: 'Same graph. Now slide a horizontal line from the bottom up. The y-axis fills in.',
        stops: [{ v: 1, kind: 'closed', side: 0, at: [-3, 1], title: '● y = 1: closed dot', say: 'The lowest point is a closed dot: 1 is in the range: [' },
          { v: 4, kind: 'open', side: 1, at: [2, 4], title: '○ y = 4: open dot', say: 'The highest point is an open dot: 4 is not in the range: )' }],
        ans: '[1, 4)', ineq: m('1 ≤ y < 4') },
      { t: 'sweep', head: 'An arrow goes on forever', mode: 'x', graph: big([seg([-1, -2], [6, 5], 'closed', 'arrow')]), q: 'This graph has an arrow. Sweep left to right.',
        stops: [{ v: -1, kind: 'closed', side: 0, at: [-1, -2], title: '● x = −1: closed dot', say: 'Included: use [' },
          { kind: 'inf', side: 1, title: '➜ The arrow: it never ends', say: 'It keeps going right for ever, past the edge: ∞, always with )' }],
        ans: '[−1, ∞)', ineq: m('x ≥ −1') },
      { t: 'sweep', head: 'The lowest point of a curve', mode: 'y', graph: big([{ fn: par, from: -2, to: 4, ends: ['arrow', 'arrow'], color: BL }]), q: 'A parabola with arrows. Sweep from the bottom up.',
        stops: [{ v: -3, kind: 'closed', side: 0, at: [1, -3], title: '✓ y = −3: the vertex', say: 'The lowest point is on the curve (no dot needed): −3 is included: [' },
          { kind: 'inf', side: 1, title: '➜ Both arrows go up for ever', say: 'There is no top: ∞, with )' }],
        ans: '[−3, ∞)', ineq: m('y ≥ −3'), say: 'Then ask: what is the domain? The arrows go left and right for ever: (−∞, ∞).' },

      { t: 'example', head: 'Three ways to say the same set', prob: 'An <b>inequality</b>, <b>interval notation</b> and a <b>number line</b> all describe the same numbers.', c1: 'Inequality', c2: 'Interval notation and number line',
        rows: [[m('−2 ≤ x < 3'), '<b>[−2, 3)</b>' + nl(-2, true, 3, false)], [m('x > 1'), '<b>(1, ∞)</b>' + nl(1, false, I, false)], [m('x ≤ 4'), '<b>(−∞, 4]</b>' + nl(-I, false, 4, true)], [m('−5 < x ≤ 0'), '<b>(−5, 0]</b>' + nl(-5, false, 0, true)]],
        hint: '≤ or ≥ → [ ] and ● · &lt; or &gt; → ( ) and ○ · ∞ → always ( ).' },

      { t: 'quick', head: 'Your turn: domain and range', cols: 3, items: [
        { l: 'a)', q: 'Domain? Range?', graph: small([seg([-4, 3], [2, -1], 'open', 'closed')]), a: 'D: (−4, 2]<br>R: [−1, 3)' },
        { l: 'b)', q: 'Domain? Range?', graph: small([seg([0, 2], [-6, -4], 'open', 'arrow')]), a: 'D: (−∞, 0)<br>R: (−∞, 2)' },
        { l: 'c)', q: 'Domain? Range?', graph: small([{ fn: hill, from: -3.16, to: 3.16, ends: ['arrow', 'arrow'], color: BL }]), a: 'D: (−∞, ∞)<br>R: (−∞, 4]' }] },

      { t: 'practice', tag: 'Practice 1', head: 'Inequality → interval', q: 'Write in interval notation.<br>a) ' + m('x ≥ −2') + '&nbsp;&nbsp; b) ' + m('−1 < x ≤ 6') + '&nbsp;&nbsp; c) ' + m('x < 0'),
        steps: ['a) ≥ means −2 is included, and there is no top: <b>[−2, ∞)</b>', 'b) < at −1 (not included), ≤ at 6 (included): <b>(−1, 6]</b>', 'c) Everything below 0, and 0 is not included: <b>(−∞, 0)</b>'] },
      { t: 'practice', tag: 'Practice 2', head: 'Interval → inequality', q: 'Write each one as an inequality.<br>a) ' + m('(−3, 5]') + '&nbsp;&nbsp; b) ' + m('[0, ∞)') + '&nbsp;&nbsp; c) ' + m('(−∞, 2)'),
        steps: ['a) ( at −3 → −3 < x ; ] at 5 → x ≤ 5: <b>−3 < x ≤ 5</b>', 'b) [ at 0, no top: <b>x ≥ 0</b>', 'c) No bottom, ) at 2: <b>x < 2</b>'] },
      { t: 'practice', tag: 'Practice 3', head: 'Two dots at the same height', q: 'Find the domain and range.<br>Careful: two dots at y = −5.',
        graph: big([{ fn: cap, from: -1, to: 5, ends: ['open', 'closed'], color: BL }]),
        steps: ['Domain: open at x = −1, closed at x = 5: <b>(−1, 5]</b>', 'Top: the vertex (2, 4) is on the curve, so 4 is in.', 'Bottom: (−1, −5) is open, but (5, −5) is closed, so −5 is in.', 'Range: <b>[−5, 4]</b>'] },

      { t: 'gintro', name: 'Cut the Wire', tag: 'One wire stops the bomb. The other three…', rounds: 5, art: ['zero', 'priya'],
        story: 'Doctor Undefined has left a bomb in the Sandy Flats lab. Each wire has an answer on it. Cut the right wire to stop the clock. Cut a wrong one and… well, let\'s not.',
        commit: 'Commit: hold up 1, 2, 3 or 4 fingers for the wire to cut.', say: 'Before the reveal, click the wire most students chose to cut it.' },
      { t: 'round', tpl: 'wire', label: 'Wire 1', sec: 45, q: 'Write ' + m('x ≥ 3') + ' in interval notation.', opts: ['(3, ∞)', '[3, ∞)', '[3, ∞]', '(−∞, 3]'], ans: 1,
        why: '≥ means 3 is included: [ . No top, so ∞, and ∞ always gets ). Wire 3 tried to include ∞: impossible.' },
      { t: 'round', tpl: 'wire', label: 'Wire 2', sec: 60, q: 'What is the <b>domain</b> of this graph?', g: { items: [Object.assign(seg([-2, -1], [4, 3], 'open', 'closed'), { color: '#5cc8ff' })] }, sweep: { mode: 'x', stops: [{ v: -2, kind: 'open', side: 0, at: [-2, -1] }, { v: 4, kind: 'closed', side: 1, at: [4, 3] }] }, opts: ['(−1, 3]', '[−2, 4)', '(−2, 4]', '[−2, 4]'], ans: 2,
        why: 'Left to right: open at x = −2, closed at x = 4. Wire 1 is the <b>range</b>.' },
      { t: 'round', tpl: 'wire', label: 'Wire 3', sec: 60, q: 'What is the <b>range</b> of this graph?', g: { items: [Object.assign(seg([-3, 4], [3, -2], 'closed', 'open'), { color: '#5cc8ff' })] }, sweep: { mode: 'y', stops: [{ v: -2, kind: 'open', side: 0, at: [3, -2] }, { v: 4, kind: 'closed', side: 1, at: [-3, 4] }] }, opts: ['[4, −2)', '[−3, 3)', '[−2, 4]', '(−2, 4]'], ans: 3,
        why: 'Bottom to top: −2 (open dot) up to 4 (closed dot). Smaller number first, so not wire 1. Wire 2 is the domain.' },
      { t: 'round', tpl: 'wire', label: 'Wire 4', sec: 45, q: 'Which inequality means ' + m('(−∞, 5)') + '?', opts: ['x ≤ 5', 'x < 5', 'x > 5', '−∞ ≤ x < 5'], ans: 1,
        why: 'Everything below 5, and ) means 5 is not included: x < 5. Wire 4 includes −∞: impossible.' },
      { t: 'round', tpl: 'wire', label: 'Wire 5 · the last one', sec: 60, q: 'What is the <b>range</b> of this graph?', g: { items: [{ fn: function (x) { return (x + 1) * (x + 1) - 2; }, from: -3.8, to: 1.8, ends: ['arrow', 'arrow'], color: '#5cc8ff' }] }, sweep: { mode: 'y', stops: [{ v: -2, kind: 'closed', side: 0, at: [-1, -2] }, { kind: 'inf', side: 1 }] }, opts: ['(−2, ∞)', '[−1, ∞)', '(−∞, ∞)', '[−2, ∞)'], ans: 3,
        why: 'The vertex (−1, −2) is the lowest point, and it is on the curve: [−2. The arrows go up for ever: ∞). Wire 2 used the x-value of the vertex.' },
      { t: 'gend', name: 'Bomb defused!', big: 'Closed dot ● → included → <b>[ ]</b>. Open dot ○ → not included → <b>( )</b>. Arrow → for ever → <b>∞</b>, and ∞ always gets <b>( )</b>. Domain: left to right. Range: bottom to top.' },

      { t: 'exit', head: 'Exit question', qs: [
        ['Write ' + m('−1 < x ≤ 4') + ' in interval notation.', '(−1, 4]'],
        ['Find the domain and range of this graph.', 'Domain (−2, ∞). Range (−1, ∞).', { x: [-6, 6], y: [-6, 6], w: 260, h: 260, step: 1, ticks: { x: [-4, -2, 2, 4], y: [-4, -2, 2, 4] }, items: [seg([-2, -1], [5, 6], 'open', 'arrow')] }],
        ['A student wrote ' + m('[2, ∞]') + '. What is wrong? Fix it.', '∞ is not a number you can reach, so it can never be included. It should be [2, ∞).']] }
    ]
  });
})();
