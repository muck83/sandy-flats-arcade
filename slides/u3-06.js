/* Unit 3 Lesson 6 · Linear or Not? Follows print/u3-06.html. Game: Zombie Checkpoint. */
(function () {
  function m(s) { return '<span class="math">' + s + '</span>'; }
  function xy(xs, ys, lx, ly) { return '<table class="xy"><tr><td>' + (lx || 'x') + '</td>' + xs.map(function (v) { return '<td>' + v + '</td>'; }).join('') + '</tr><tr><td>' + (ly || 'y') + '</td>' + ys.map(function (v) { return '<td>' + v + '</td>'; }).join('') + '</tr></table>'; }
  var C = '#0e6b70', A = '#a64b08';
  var beds = { x: [0, 5], y: [0, 26], w: 420, h: 400, stepX: 1, stepY: 2, ticks: { x: [1, 2, 3, 4, 5], y: [4, 8, 12, 16, 20, 24] }, xl: 'side s (m)', yl: 'P or A' };
  // small graphs on the passports
  var pg = { x: [0, 5], y: [0, 10], stepX: 1, stepY: 2 };
  function pgr(items) { return { g: Object.assign({}, pg, { items: items }) }; }

  SFA_DECK({
    id: 'u3-06', unit: 3, n: 6, kick: 'Unit 3 · Lesson 6', title: 'Linear or Not?',
    ican: 'test a table, graph or equation to decide if a function is linear.',
    slides: [
      { t: 'title', art: ['priya', 'gus', 'one'], say: 'Students need the Lesson 6 notes (print/u3-06.html), a whiteboard, and scissors for the card sort on page 3.' },

      { t: 'hook', head: 'Two ways to grow', q: 'A square planting bed has side <b>1 m, 2 m, 3 m, 4 m</b>.<br>The fence goes around the edge. The soil covers the inside.<br><br>Do the fence and the soil grow in the <b>same way</b>?',
        a: 'Fence (perimeter): 4, 8, 12, 16. It goes up <b>+4 every time</b>.<br>Soil (area): 1, 4, 9, 16. It goes up +3, +5, +7: <b>not the same</b>.<br>Only the fence grows at a steady rate.',
        graph: Object.assign({}, beds, { w: 360, h: 340, items: [{ fn: function (s) { return 4 * s; }, from: 0, to: 5, color: C, label: 'P = 4s', at: [3.2, 14] }, { fn: function (s) { return s * s; }, from: 0, to: 5, color: A, label: 'A = s²', at: [4.1, 21] }] }),
        say: 'Let them argue first. Then reveal. Push for the word “steady”: that is today’s idea.' },

      { t: 'notes', head: 'Linear or not?', items: [
        'A linear function has a [[constant]] rate of change.',
        'In a table: equal x steps give [[equal]] y steps. The y changes are called [[first differences]].',
        'Its graph is a [[straight line]]. Its equation can be written ' + m('y = mx + b') + '.',
        'A non-linear function has changes that are [[not the same]]. Its graph is [[curved]].',
        'Example: ' + m('A = s²') + ' gives 1, 4, 9, 16. The changes are [[3, 5, 7]], so it is [[non-linear]].'],
        box: ['Always check first', 'Are the <b>x</b> steps equal? If not, divide: change in y ÷ change in x.'] },

      { t: 'example', head: 'Is this table linear?', prob: xy([0, 1, 2, 3], [3, 5, 7, 9]),
        rows: [['Check the x steps are equal', 'x goes up by 1 each time.'], ['Find each change in y', '5 − 3 = 2,  7 − 5 = 2,  9 − 7 = 2'], ['Compare the changes', 'All equal, so it is linear. Rate m = 2.'], ['Find the start (x = 0)', 'y = 3, so b = 3. Equation: ' + m('y = 2x + 3')]],
        graph: { x: [0, 4], y: [0, 12], w: 330, h: 380, stepX: 1, stepY: 1, ticks: { x: [1, 2, 3, 4], y: [3, 6, 9, 12] }, items: [{ fn: function (x) { return 2 * x + 3; }, from: 0, to: 4, color: C, dash: true }, { pts: [[0, 3], [1, 5], [2, 7], [3, 9]], color: C }] } },

      { t: 'quick', head: 'Your turn: find the changes, decide, write the equation.', items: [
        { l: 'a)', q: xy([0, 1, 2, 3], [10, 7, 4, 1]), a: 'Changes −3, −3, −3. Linear. ' + m('y = −3x + 10') },
        { l: 'b)', q: xy([1, 2, 3, 4], [2, 4, 8, 16]), a: 'Changes +2, +4, +8. Not linear: y doubles each step.' },
        { l: 'c)', q: xy([0, 2, 4, 6], [1, 4, 7, 10]), a: 'Changes +3 for each +2 in x. Linear. m = 3 ÷ 2 = 1.5. ' + m('y = 1.5x + 1') }] },

      { t: 'practice', tag: 'Practice 1 · an equation', head: 'Test it with a table', q: 'Is ' + m('y = x² + 1') + ' linear?',
        steps: ['Make a table: x = 0, 1, 2, 3 gives y = 1, 2, 5, 10.', 'Changes: +1, +3, +5. Not equal.', 'Not linear. The ' + m('x²') + ' makes it curve.'] },
      { t: 'practice', tag: 'Practice 2 · x jumps by 2', head: 'Watch the x steps', q: xy([0, 2, 4, 6], [10, 8, 6, 4]) + 'Linear? If yes, write the equation.',
        steps: ['x goes up by 2 each time. y goes down by 2 each time.', 'Equal changes: linear. m = −2 ÷ 2 = −1.', 'At x = 0, y = 10. ' + m('y = −x + 10')] },
      { t: 'practice', tag: 'Practice 3 · stories', head: 'Linear or not?', q: '<b>a)</b> A taxi charges 5 SAR, plus 2 SAR for each km.<br><b>b)</b> Bacteria in a dish double every hour.',
        steps: ['a) Each km adds the same 2 SAR: 5, 7, 9, 11…', 'Linear: ' + m('y = 2x + 5'), 'b) 1, 2, 4, 8, 16: the changes grow. Not linear.'] },
      { t: 'practice', tag: 'Practice 4 · the trap', head: 'Card 12 from the sort', q: xy([0, 1, 3, 4], [2, 4, 8, 10]) + 'Linear or not?',
        steps: ['The x steps are 1, 2, 1. Not equal, so look per 1 step in x.', '0→1: +2.  1→3: +4 for 2 steps, so +2 per step.  3→4: +2.', 'Always +2 per step: linear. ' + m('y = 2x + 2')] },

      { t: 'launch', head: 'Square planting beds', minutes: 25, sit: 'The school is building square planting beds. Each bed has side s meters. The fence goes around the edge: ' + m('P = 4s') + '. The soil covers the inside: ' + m('A = s²') + '.',
        tasks: ['Fill in the table for s = 1 to 5. Find the changes in P and in A.', 'Plot both on one grid: a ruler for P, a smooth curve for A.', 'News spreads at school: it doubles every hour. Linear or not?', 'Card sort: test each card. Write L or N, then sort.'],
        check: ['You have exactly 6 cards in each group.', 'Each group has a table, a graph, an equation and a story.', 'Step 1: the changes in A add up to 24.', 'Step 3: your last number is 32.'], say: 'Card 12 is the trap: the x steps are not equal. Go further: make a table that looks linear for 3 values, then is not.' },

      { t: 'discover', head: 'What did you discover?', items: [
        'A function is linear when equal steps in x always give [[equal]] steps in y.',
        'So its rate of change is [[constant]] and its graph is a [[straight line]].',
        'In ' + m('A = s²') + ', the changes go up by [[2]] each time, so the graph [[curves]].',
        'An equation with [[x²]] in it, or a story that [[doubles]], is not linear.'] },

      { t: 'gintro', name: 'Zombie Checkpoint', tag: 'Linear gets through. Non-linear does not.', rounds: 6, art: ['gus', 'one'],
        story: 'You guard the gate of Sandy Flats. Every traveller shows a passport: a table, a graph, an equation or a story. Humans are linear. Zombies are not: their changes are never steady. Stop the zombie… but stop a human and they will be very, very offended.',
        say: 'One minute per round. Crew point for the right traveller. In the Defend step, ask: “What changes did you find?”' },

      { t: 'round', tpl: 'zombie', label: 'Round 1 · tables', ans: 2, opts: [xy([0, 1, 2, 3], [5, 8, 11, 14]), xy([0, 1, 2, 3], [20, 18, 16, 14]), xy([1, 2, 3, 4], [1, 4, 9, 16]), xy([0, 1, 2, 3], [0, 4, 8, 12])],
        why: 'Traveller 3: changes <b>+3, +5, +7</b>. Not equal, so not linear. The others change by +3, −2 and +4 every time.' },
      { t: 'round', tpl: 'zombie', label: 'Round 2 · graphs', ans: 0, opts: [
        pgr([{ fn: function (x) { return 0.4 * x * x; }, from: 0, to: 5, color: C }]), pgr([{ fn: function (x) { return x + 2; }, from: 0, to: 5, color: C }]),
        pgr([{ fn: function (x) { return 9 - 1.5 * x; }, from: 0, to: 5, color: C }]), pgr([{ fn: function () { return 6; }, from: 0, to: 5, color: C }])],
        why: 'Traveller 1 <b>curves</b>. A straight line, even a flat one, is linear: its rate of change is constant (flat means 0).', defend: 'Is the flat line a zombie? Why not?' },
      { t: 'round', tpl: 'zombie', label: 'Round 3 · equations', ans: 3, opts: [m('y = 3x + 2'), m('y = −x + 7'), m('y = 0.5x − 4'), m('y = x² + 2')],
        why: m('y = x² + 2') + ' has an <b>x²</b>. Try x = 0, 1, 2, 3: 2, 3, 6, 11. Changes +1, +3, +5: not linear.' },
      { t: 'round', tpl: 'zombie', label: 'Round 4 · stories', ans: 1, opts: ['A phone bill: 50 SAR plus 10 SAR per GB.', 'Bacteria in a dish double every hour.', 'Omar walks 5 km every hour.', 'A tank loses 4 liters every minute.'],
        why: 'Doubling: 1, 2, 4, 8, 16. The changes keep growing, so it is not linear. The others add or take away the <b>same amount</b> each time.' },
      { t: 'round', tpl: 'zombie', label: 'Round 5 · sneaky tables', ans: 2, opts: [xy([0, 2, 4, 6], [1, 4, 7, 10]), xy([0, 1, 3, 4], [2, 4, 8, 10]), xy([0, 1, 2, 3], [0, 1, 3, 6]), xy([0, 1, 2, 3], [10, 7, 4, 1])],
        why: 'Traveller 3: changes +1, +2, +3. Not linear. Travellers 1 and 2 have uneven-looking steps, but per 1 step in x they always change by 1.5 and 2.', defend: 'Travellers 1 and 2 look suspicious. Why are they human?' },
      { t: 'round', tpl: 'zombie', label: 'Round 6 · the horde', flip: true, ans: 3, q: 'Uh oh. <b>Three</b> are zombies. Only one traveller is human (linear). Who do you let in?', opts: [m('y = x²'), xy([0, 1, 2, 3], [1, 2, 4, 8]),
        pgr([{ fn: function (x) { return 9 - 0.35 * x * x; }, from: 0, to: 5, color: C }]), m('y = 6 − 2x')],
        why: m('y = 6 − 2x') + ' is linear: it goes down 2 for every 1 step in x. (It is the same as ' + m('y = −2x + 6') + '.) The square, the doubling table and the curve are all zombies.' },
      { t: 'gend', name: 'Gate secured!', big: 'Linear means <b>equal steps in x give equal steps in y</b>. A constant rate of change, a straight line, ' + m('y = mx + b') + '. Changes that grow, an ' + m('x²') + ', or doubling: not linear.' },

      { t: 'exit', head: 'Exit question', qs: [
        ['Is this table linear? If yes, write the equation.<br>' + xy([0, 1, 2, 3], [2, 6, 10, 14]), 'Changes +4, +4, +4. Linear: y = 4x + 2.'],
        ['Is ' + m('y = 2x²') + ' linear? Show a table to prove it.', 'x = 0, 1, 2, 3 gives 0, 2, 8, 18. Changes +2, +6, +10: not linear.'],
        ['Make a table that looks linear for the first 3 values, but is not linear.', 'For example x: 0, 1, 2, 3, 4 and y: 1, 3, 5, 8, 12 (+2, +2, then +3, +4).']] }
    ]
  });
})();
