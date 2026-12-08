/* Unit 3 Lesson 9 · Tell the Story of a Graph. Follows print/u3-09.html. Game: The Terrible Magician. */
(function () {
  function m(s) { return '<span class="math">' + s + '</span>'; }
  var C = '#0e6b70', A = '#a64b08';
  // a qualitative graph: no numbers, just the shape. pts are [x, y] in a 10 × 10 box
  function qg(pts, o) { return Object.assign({ x: [0, 10], y: [0, 10], grid: false, ticks: null, xl: 'time', yl: (o && o.yl) || '?', items: [{ seg: pts, color: (o && o.color) || C, w: 6 }] }, o || {}); }
  function qf(fn, o) { return Object.assign({ x: [0, 10], y: [0, 10], grid: false, ticks: null, xl: 'time', yl: (o && o.yl) || '?', items: [{ fn: fn, from: 0.05, to: 10, color: C, w: 6 }] }, o || {}); }
  function card(pts) { return { g: qg(pts) }; }
  var omar = [[0, 0], [3, 3], [5, 3], [7, 9]];

  SFA_DECK({
    id: 'u3-09', unit: 3, n: 9, kick: 'Unit 3 · Lesson 9', title: 'Tell the Story of a Graph',
    ican: 'describe each piece of a graph: up, down or flat, fast or slow.',
    slides: [
      { t: 'title', art: ['zero', 'priya', 'marcus'], say: 'Students need the Lesson 9 notes (print/u3-09.html), a whiteboard and a pencil for sketching.' },

      { t: 'hook', head: 'What is happening?', q: 'This graph shows Omar’s <b>distance from home</b> on his way to school.<br>No numbers. Just the shape.<br><br>Tell the story.',
        a: 'Piece 1: he walks away at a steady speed. Piece 2: flat, he <b>waits</b>. Piece 3: steeper, he moves away <b>faster</b>: the bus came.',
        graph: Object.assign(qg(omar, { yl: 'distance from home' }), { w: 420, h: 360 }), say: 'Let a few students tell the story. Ask: “What does the flat part mean?” Many will say “walking slowly”.' },

      { t: 'notes', head: 'Reading the shape', items: [
        'A graph that shows the shape of a situation, with no numbers, is a [[qualitative]] graph.',
        'Read [[left to right]]. Going up: the value is [[increasing]]. Going down: it is [[decreasing]].',
        'A flat (horizontal) piece means the value is [[constant]]. It does not change.',
        '[[Steeper]] means the value changes faster. Flatter means it changes more [[slowly]].',
        'A straight piece changes at a [[steady]] rate. A curved piece [[speeds up]] or slows down.'] },

      { t: 'example', head: 'Omar goes to school', prob: 'Ask for every piece: <b>Up, down or flat? Steep or gentle? Straight or curved?</b>', c1: 'The graph', c2: 'What it means',
        rows: [['1 · up, straight', 'He walks away at a steady speed.'], ['2 · flat', 'Distance stays the same: he waits.'], ['3 · up, steeper', 'He moves away faster: the bus.']],
        graph: Object.assign(qg(omar, { yl: 'distance' }), { w: 380, h: 320, items: [{ seg: omar, color: C, w: 6 }, { pts: [[1.5, 1.5]], r: 0.01, label: '1', color: A, dx: -26, dy: -6 }, { pts: [[4, 3]], r: 0.01, label: '2', color: A, dx: -6, dy: -14 }, { pts: [[6, 6]], r: 0.01, label: '3', color: A, dx: -30, dy: -2 }] }), graphAt: 0 },

      { t: 'quick', head: 'Your turn', items: [
        { l: 'a) Kareem’s phone battery', q: 'A sentence for each piece.', graph: Object.assign(qg([[0, 9], [3, 4], [5, 4], [6.5, 9.5], [10, 9.5]], { yl: 'battery' }), { w: 280, h: 200 }), a: '1. Falls steadily: in use. 2. Flat: off. 3. Rises fast: charging. 4. Flat: full.' },
        { l: 'b) Huda’s savings', q: 'Which piece shows the fastest saving?', graph: Object.assign(qg([[0, 1], [3, 2.5], [6, 8], [10, 9]], { yl: 'savings' }), { w: 280, h: 200 }), a: 'The middle piece: it is the steepest, so the most money each week.' },
        { l: 'c) True or false?', q: '“On a distance graph, flat means walking slowly.”', a: 'False. Flat means the distance does not change: the person has <b>stopped</b>.' }] },

      { t: 'practice', tag: 'Practice 1 · story to shape', head: 'Lina’s walk', q: 'Lina walks from home at a steady pace. She stops at a shop. Then she is late, so she runs the rest of the way.<br>Describe the shape of her distance graph.',
        steps: ['Piece 1: up, straight (steady walk).', 'Piece 2: flat (stopped at the shop).', 'Piece 3: up and <b>steeper</b> than piece 1 (running).'],
        graph: Object.assign(qg([[0, 0], [4, 3], [6, 3], [8, 9]], { yl: 'distance from home' }), { w: 380, h: 300 }), graphLate: true },
      { t: 'practice', tag: 'Practice 2 · a curve', head: 'Hot tea', q: 'Write a sentence for this graph of a cup of tea.',
        steps: ['It goes down: the temperature is decreasing.', 'It is steep at first, then flatter.', 'The tea cools <b>fast at first, then more and more slowly</b>.'],
        graph: Object.assign(qf(function (x) { return 1.5 + 8 * Math.exp(-x / 2.5); }, { yl: 'temperature' }), { w: 380, h: 300 }) },
      { t: 'practice', tag: 'Practice 3 · look-alikes', head: 'Graphs A and D look alike', q: 'Camel: walks slowly from camp, rests, walks back at the same slow speed.<br>Bath: fills steadily, Yusuf sits, the water drains quickly.<br>Which is which?',
        steps: ['Both go up, flat, then down.', 'In A the down piece is <b>as steep as</b> the up piece. In D it is <b>much steeper</b>.', 'A is the camel (same speed back). D is the bath (drains quickly).'] },
      { t: 'practice', tag: 'Practice 4 · sketch it', head: 'Riyadh Metro', q: 'The train speeds up as it leaves the station. It travels at a steady top speed. Then it slows down and stops.<br>Sketch <b>speed</b> against time.',
        steps: ['Speeding up: the speed goes up from 0.', 'Steady top speed: flat.', 'Slowing down: the speed goes down to 0. It starts and ends at the same height.'],
        graph: Object.assign(qg([[0, 0], [2.5, 7], [7, 7], [9.5, 0]], { yl: 'speed' }), { w: 380, h: 300 }), graphLate: true },

      { t: 'launch', head: 'Saturday stories', minutes: 25, sit: 'Four stories, four graphs, no numbers. The vertical label is missing. Use the shape.',
        tasks: ['Match each story to a graph. Name the vertical axis. Give the clue.', 'Graphs A and D look alike. How can you tell them apart?', 'Sketch a graph for the Metro and the water bottle.', 'Write a story for graph G: First… Then… Next… After that… Finally…'],
        check: ['One piece per sentence of each story.', 'Graph E starts and ends at the same height.', 'Your G story covers all 5 pieces.'], say: 'Story 4 (hot tea) has no flat or straight piece. Go further: can a distance graph ever go straight up?' },

      { t: 'discover', head: 'What did you discover?', items: [
        'Going up: the value is [[increasing]]. Going down: it is [[decreasing]]. Flat: [[not changing]].',
        'Steep: the change is [[fast]]. Curved: the change [[speeds up]] or slows down.',
        'I read a graph from [[left to right]], one [[piece]] at a time.'] },

      { t: 'gintro', name: 'The Terrible Magician', tag: '“Is THIS your graph?”', rounds: 6, art: ['zero'],
        story: 'The Great Zero is the worst magician in Sandy Flats. Zero tells a story. Your job: find the card with the right graph. Only the right card makes the rabbit appear. Any other card… well, something comes out of the hat. It is never a rabbit.',
        say: 'One minute per round. Crew point for the right card. In the Defend step, make them name each piece: “up, flat, steeper…”.' },

      { t: 'round', tpl: 'magic', label: 'Trick 1 · Lina’s walk', q: '“Lina walks steadily to the shop, stops to buy water, then <b>runs</b> to school.” Distance from home:', ans: 2, opts: [
        card([[0, 0], [4, 3], [6, 3], [10, 5]]), card([[0, 0], [4, 4], [6, 4], [10, 0]]), card([[0, 0], [4, 3], [6, 3], [8, 9]]), card([[0, 0], [2, 7], [10, 9]])],
        why: 'Up, <b>flat</b> (the shop), then up and <b>steeper</b> (running). Card 1 gets flatter at the end: that is walking slower, not running.' },
      { t: 'round', tpl: 'magic', label: 'Trick 2 · bath time', q: '“The tub fills steadily. Yusuf sits in the bath. Then he pulls the plug and it drains <b>quickly</b>.” Water level:', ans: 0, opts: [
        card([[0, 0], [4, 7], [7, 7], [8, 0]]), card([[0, 0], [3, 7], [6, 7], [9, 0]]), card([[0, 0], [5, 8], [7, 0]]), card([[0, 7], [3, 7], [6, 0], [10, 0]])],
        why: 'Up, flat, then a <b>steep</b> drop. Card 2 drops at the same speed it filled: that is the camel story, not the bath.', defend: 'Cards 1 and 2 look alike. What is the clue?' },
      { t: 'round', tpl: 'magic', label: 'Trick 3 · hot tea', q: '“A cup of tea is poured. It cools <b>fast at first</b>, then more and more slowly.” Temperature:', ans: 3, opts: [
        card([[0, 9], [10, 1]]), { g: qf(function (x) { return 9 - 0.08 * x * x; }) }, card([[0, 9], [3, 9], [10, 2]]), { g: qf(function (x) { return 1.5 + 8 * Math.exp(-x / 2.5); }) }],
        why: 'A <b>curve</b> that is steep at first, then flattens out. A straight line would cool at the same speed the whole time.' },
      { t: 'round', tpl: 'magic', label: 'Trick 4 · backwards', q: 'Zero shows a graph. Which story is it?', ans: 1, qg: qg([[0, 0], [2, 7], [5, 7], [10, 0]], { yl: 'distance from home' }), opts: [
        { t: 'Walks slowly to the shop, waits, runs home.' }, { t: 'Runs to the shop, waits, walks home slowly.' }, { t: 'Runs to the shop and straight back home.' }, { t: 'Waits at home, then runs to the shop.' }],
        why: 'Steep up (runs there), flat (waits), gentle down to 0 (walks home slowly). Down means getting closer to home.' },
      { t: 'round', tpl: 'magic', label: 'Trick 5 · the battery', q: '“Kareem uses his phone. He turns it off. He charges it fast. It stays full.” Battery:', ans: 1, opts: [
        card([[0, 9], [3, 4], [5, 4], [10, 9.5]]), card([[0, 9], [3, 4], [5, 4], [6.5, 9.5], [10, 9.5]]), card([[0, 9], [3, 4], [5, 0], [6.5, 9.5], [10, 9.5]]), card([[0, 4], [3, 9], [5, 9], [6.5, 4], [10, 4]])],
        why: 'Down (in use), flat (off), <b>steep</b> up (fast charging), flat (full). Four sentences, four pieces.' },
      { t: 'round', tpl: 'magic', label: 'Trick 6 · the impossible card', q: 'Zero swears these are all distance–time graphs. Which one is <b>impossible</b>?', ans: 3, opts: [
        card([[0, 0], [4, 6], [10, 6]]), card([[0, 8], [5, 3], [10, 3]]), card([[0, 2], [10, 2]]), card([[0, 1], [4, 1], [4, 8], [10, 8]])],
        why: 'A <b>vertical</b> piece means the distance changes with no time passing: you would be in two places at once. A flat line is fine: you are just standing still.', defend: 'Card 3 never moves. Is that impossible?' },
      { t: 'gend', name: 'The Great Zero bows!', big: 'Read left to right, one piece at a time. <b>Up</b>: increasing. <b>Down</b>: decreasing. <b>Flat</b>: not changing. <b>Steeper</b>: faster. <b>Curved</b>: speeding up or slowing down.' },

      { t: 'exit', head: 'Exit question', qs: [
        ['On a distance graph, what does a flat piece mean?', 'The distance does not change: the person has stopped.'],
        ['Write a story for this graph of distance from home.', 'For example: walks away steadily, stops, then walks back home faster.', Object.assign(qg([[0, 0], [4, 5], [6, 5], [8, 0]], { yl: 'distance' }), { w: 300, h: 190 })],
        ['Can a distance graph ever go straight up (vertical)? Explain.', 'No. Vertical means the distance changes with no time passing: being in two places at once.']] }
    ]
  });
})();
