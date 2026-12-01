/* Unit 3 Lesson 3 · Graphs That Are Functions. Follows print/u3-03.html. Game: Museum Heist. */
(function () {
  function m(s) { return '<span class="math">' + s + '</span>'; }
  var g = { x: [-5, 5], y: [-5, 5], w: 420, ticks: [-4, -2, 2, 4] };
  function gr(items, o) { return Object.assign({}, g, o || {}, { items: items }); }
  var C = '#0e6b70';
  // shapes used in the practice and the heist (data coordinates)
  var S = {
    line: { fn: function (x) { return 0.5 * x + 1; } },
    para: { fn: function (x) { return x * x / 2 - 3; }, from: -3.6, to: 3.6 },
    abs: { fn: function (x) { return Math.abs(x) - 2; } },
    cubic: { fn: function (x) { return x * x * x / 10 - x; }, from: -4.6, to: 4.6 },
    flat: { fn: function () { return 3; } },
    sidePara: { path: function (t) { return [t * t / 2 - 3, t]; }, t: [-3.6, 3.6] },
    sideLeft: { path: function (t) { return [3 - t * t / 2, t]; }, t: [-3.6, 3.6] },
    circle: { path: function (t) { return [3 * Math.cos(t), 3 * Math.sin(t)]; }, t: [0, 2 * Math.PI] },
    oval: { path: function (t) { return [4 * Math.cos(t), 2 * Math.sin(t)]; }, t: [0, 2 * Math.PI] },
    smallCircle: { path: function (t) { return [1 + 2 * Math.cos(t), 1 + 2 * Math.sin(t)]; }, t: [0, 2 * Math.PI] },
    sideV: { path: function (t) { return [Math.abs(t) - 2, t]; }, t: [-4.5, 4.5] },
    sideS: { path: function (t) { return [t * t * t / 8 - t, t]; }, t: [-4.4, 4.4] },
    vert: { seg: [[2, -3.5], [2, 3.5]] },
    vertL: { seg: [[-1, -3.5], [-1, 3.5]] }
  };
  function one(k, col) { return [Object.assign({}, S[k], col ? { color: col } : {})]; }
  var stackA = [{ pts: [[-3, 1], [-1, 2], [1, 3], [1, -1], [3, 0]] }];
  var stackB = [{ pts: [[-4, -2], [-2, 3], [0, 1], [2, 4], [2, -3], [4, 0]] }];
  var dotsOK = [{ pts: [[-4, -2], [-2, 0], [0, 1], [2, 1], [4, 3]] }];
  var stepOK = [{ seg: [[-4, -1], [0, -1]], ends: ['closed', 'open'] }, { seg: [[0, 2], [4, 2]], ends: ['closed', 'closed'] }];
  var stepBad = [{ seg: [[-4, -1], [0, -1]], ends: ['closed', 'closed'] }, { seg: [[0, 2], [4, 2]], ends: ['closed', 'closed'] }];
  var cross = [{ fn: function (x) { return x; }, from: -4, to: 4 }, { fn: function (x) { return -x; }, from: -4, to: 4, color: '#ff5d8f' }];
  function H(items, fail, name) { return { g: { items: items }, fail: fail, name: name }; }

  SFA_DECK({
    id: 'u3-03', unit: 3, n: 3, kick: 'Unit 3 · Lesson 3', title: 'Graphs That Are Functions',
    ican: 'use the vertical line test to explain if a graph is a function.',
    slides: [
      { t: 'title', art: ['priya', 'gus', 'marcus'], say: 'Students need the Lesson 3 notes (print/u3-03.html), a pencil to hold upright, and a whiteboard.' },

      { t: 'hook', head: 'Which one is the odd one out?', q: 'Both graphs are the same shape. One is turned on its side.<br><br>Last lesson: one input, exactly one output. Which graph breaks that rule? Where?',
        a: 'The sideways one. At x = −1 it has <b>two</b> points: (−1, 2) and (−1, −2). One input, two outputs.',
        graph: gr([Object.assign({}, S.para, { color: C }), Object.assign({}, S.sidePara, { color: '#a64b08' })], { w: 440 }), say: 'Let students argue. Point out that a point (x, y) is (input, output).' },

      { t: 'notes', head: 'The vertical line test', items: [
        'The graph of a function is all the points ( [[input]] , [[output]] ). The x-value is the [[input]] and the y-value is the [[output]].',
        'To test a graph, imagine a [[vertical]] line sliding across it from left to right.',
        'If the line ever touches the graph at [[two]] or more points, one input has more than one [[output]]. The graph is [[not]] a function.',
        'If every vertical line touches the graph at most [[once]], it is a function.'],
        box: ['Why it works', 'Two points stacked on the same vertical line have the same x (input) but different y (outputs). That breaks the rule “one input, one output”.'] },

      { t: 'example', head: 'Is this graph a function?', prob: 'Points: ' + m('(1, 2), (2, 3), (2, 5), (4, 1), (5, 4)'),
        rows: [['1. Slide a vertical line across', 'At x = 2 it hits two points.'], ['2. Read those points', '(2, 3) and (2, 5)'], ['3. Say it as input and outputs', 'Input 2 gives outputs 3 and 5.'], ['4. Decide and give the reason', 'Not a function: one input, two outputs.']],
        graphAt: 0, graph: gr([{ pts: [[1, 2], [2, 3], [2, 5], [4, 1], [5, 4]], color: C }, { seg: [[2, -0.5], [2, 6]], dash: true, color: '#b42318', w: 4 }], { x: [-1, 6], y: [-1, 6], w: 380, ticks: [1, 2, 3, 4, 5] }) },

      { t: 'quick', head: 'Your turn: function or not? Write why.', items: [
        { l: 'a)', q: '', graph: gr(one('abs', C), { w: 280, ticks: null }), a: 'Yes: each vertical line hits once.' },
        { l: 'b)', q: '', graph: gr([{ seg: [[1, -4.5], [1, 4.5]], color: C }], { w: 280, ticks: null }), a: 'No: input 1 has every output.' },
        { l: 'c)', q: '', graph: gr([{ path: function (t) { return [t * t / 4, t]; }, t: [-4.4, 4.4], color: C }], { w: 280, ticks: null }), a: 'No: input 1 has two outputs (2 and −2).' }] },

      { t: 'practice', tag: 'Practice 1', head: 'Slide the line', q: 'Is this graph a function?',
        steps: ['Slide a vertical line from left to right.', 'At x = 3 it hits two points: (3, 4) and (3, −1).', 'Not a function: input 3 has outputs 4 and −1.'],
        graph: gr([{ pts: [[-4, 2], [-1, 3], [1, 0], [3, 4], [3, -1]], color: C }]) },
      { t: 'practice', tag: 'Practice 2', head: 'Slide the line', q: 'Is this graph a function?',
        steps: ['Slide a vertical line across.', 'At x = 0 the line hits the top and the bottom of the circle: (0, 3) and (0, −3).', 'Not a function: input 0 has two outputs.'],
        graph: gr(one('circle', C)) },
      { t: 'practice', tag: 'Practice 3', head: 'Open and closed dots', q: 'Is this graph a function? (Open dot = not included.)',
        steps: ['Every x from −4 to 4 has one point… except, check x = 0.', 'At x = 0: the open dot (0, −1) is <b>not</b> on the graph. Only (0, 2) is.', 'Yes, a function: every vertical line hits at most once.'],
        graph: gr(stepOK.map(function (s) { return Object.assign({ color: C }, s); })) },
      { t: 'practice', tag: 'Practice 4', head: 'Faisal kicks a ball', q: 'A ball is kicked straight up and lands after 4 s. At 1 s and at 3 s it is 15 m high.<br><b>a)</b> Is height a function of time?<br><b>b)</b> Is time a function of height?',
        steps: ['a) At any one moment the ball has one height. Yes.', 'b) Input 15 m gives two times: 1 s and 3 s.', 'a) Yes. b) No: one height, two times.'],
        graph: gr([{ fn: function (t) { return 20 - 5 * (t - 2) * (t - 2); }, from: 0, to: 4, color: C }, { pts: [[1, 15], [3, 15]], color: '#a64b08' }], { x: [0, 4.5], y: [0, 22], w: 420, h: 380, step: 1, ticks: { x: [1, 2, 3, 4], y: [5, 10, 15, 20] }, xl: 'time (s)', yl: 'height (m)' }) },

      { t: 'launch', head: 'Eight graphs from a data app', minutes: 25, sit: 'A data app drew eight graphs. Your team checks which ones are functions.',
        tasks: ['Slide a pencil (held vertical) across each graph. Circle Yes or No.', 'Prove it with numbers: an input and its two outputs.', 'Graphs G and C: why is one a function and the other not?', 'The ball: is height a function of time?', 'Swap: is time a function of height?', 'Function or not? Give a reason.'],
        check: ['Step 1: exactly 4 graphs are Yes.', 'Step 5: the two times for 15 m add to 4.', 'Step 6: two answers are Yes.'], say: 'Graph D has open and closed dots: open = not included.' },

      { t: 'discover', head: 'What did you discover?', items: [
        'A graph is a function if every [[vertical]] line hits it at most [[once]].',
        'Two points on the same vertical line mean one [[input]] has two [[outputs]].',
        'The ball’s height is a function of [[time]], but time is not a function of [[height]].'] },

      { t: 'gintro', name: 'Museum Heist', tag: 'One case is safe. Three set off the alarm.', rounds: 6, art: ['marcus', 'priya'],
        story: 'The Sandy Flats Museum has four display cases, and each one is guarded by a <b>vertical laser</b> that sweeps from left to right. If the laser ever touches the graph in two places at once, the alarm goes off. Only one case holds a function. Pick it, and our agent walks out with the diamond.',
        say: 'Defend step: ask students to name an x-value where the other cases fail. Before the reveal, press the number the class picked to scan just that case.' },
      { t: 'round', tpl: 'heist', label: 'Heist 1', opts: [H(one('circle'), 0), H(one('sidePara'), -1), H(one('line'), null), H(one('vert'), 2)], ans: 2,
        why: 'The line has one point above every x. The circle fails at x = 0, the sideways curve at x = −1, and the vertical line at x = 2.' },
      { t: 'round', tpl: 'heist', label: 'Heist 2', opts: [H(one('para'), null), H(stackA, 1), H(one('oval'), 0), H(one('sideV'), 0)], ans: 0,
        why: 'The U-shape (a parabola) has one height at each x. The dots fail at x = 1: (1, 3) and (1, −1).' },
      { t: 'round', tpl: 'heist', label: 'Heist 3', opts: [H(one('sideS'), 0), H(stepBad, 0), H(stackB, 2), H(one('abs'), null)], ans: 3,
        why: 'The V-shape passes. Case 2 fails at x = 0: both dots are <b>closed</b>, so 0 gives −1 and 2.' },
      { t: 'round', tpl: 'heist', label: 'Heist 4', opts: [H(one('vertL'), -1), H(one('flat'), null), H(one('smallCircle'), 1), H(one('sideLeft'), 1)], ans: 1,
        why: 'A flat line is a function: every input gives the output 3. A <b>vertical</b> line is not: one input, every output.' },
      { t: 'round', tpl: 'heist', label: 'Heist 5', opts: [H(stackA, 1), H(cross, 2), H(dotsOK, null), H(one('sideLeft'), 1)], ans: 2,
        why: 'Five dots, no two stacked on the same vertical line. The X-shape fails at x = 2: (2, 2) and (2, −2).' },
      { t: 'round', tpl: 'heist', label: 'Heist 6 · the big one', opts: [H(stepOK, null), H(stepBad, 0), H(one('sideS'), 0), H(one('circle'), 0)], ans: 0,
        why: 'Look at the dots at x = 0. In case 1 one dot is <b>open</b> (not included), so x = 0 has only one output. In case 2 both are closed.' },
      { t: 'gend', name: 'Diamond secured!', big: 'Slide a vertical line across the graph. If it ever hits <b>two</b> points, that input has two outputs and the graph is <b>not</b> a function. Hits once or not at all, everywhere? It is a function.' },

      { t: 'exit', head: 'Exit question', qs: [
        ['Is this graph a function? Why?', 'No. At x = 0 the vertical line hits (0, 3) and (0, −3).', gr(one('circle', C), { w: 220, ticks: null })],
        ['Points (2, 1), (3, 1), (4, 5), (2, 6). Function? Which x fails?', 'No. At x = 2: (2, 1) and (2, 6).'],
        ['Why is a horizontal line a function, but a vertical line is not?', 'Horizontal: each x has one y. Vertical: one x has every y, so a vertical line test hits it everywhere.']] }
    ]
  });
})();
