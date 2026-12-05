/* Unit 3 Lesson 10 · Shift It Up or Down. Follows print/u3-10.html. Game: Monster Mutation. */
(function () {
  function m(s) { return '<span class="math">' + s + '</span>'; }
  function tb3(xs, a, b, la, lb) { return '<table class="xy"><tr><td>x</td>' + xs.map(function (v) { return '<td>' + v + '</td>'; }).join('') + '</tr><tr><td>' + la + '</td>' + a.map(function (v) { return '<td>' + v + '</td>'; }).join('') + '</tr><tr><td>' + lb + '</td>' + b.map(function (v) { return '<td>' + v + '</td>'; }).join('') + '</tr></table>'; }
  var C = '#0e6b70', A = '#a64b08';
  var plane = { x: [-5, 5], y: [-7, 7], step: 1, ticks: { x: [-4, -2, 2, 4], y: [-6, -4, -2, 2, 4, 6] } };
  function two(f, g, o) { return Object.assign({}, plane, { w: 380, items: [{ fn: f, color: C, dash: true, label: 'f' }, { fn: g, color: A, label: 'g' }] }, o || {}); }
  // option graphs in the lab: f dashed, the candidate solid
  function cand(f, g) { return { g: { items: [{ fn: f, color: '#3bff8a', dash: true, w: 3 }, { fn: g, color: '#ff5d8f', w: 5 }] } }; }
  var juice = { x: [0, 6], y: [0, 30], stepX: 1, stepY: 2, ticks: { x: [1, 2, 3, 4, 5, 6], y: [6, 12, 18, 24, 30] } };

  SFA_DECK({
    id: 'u3-10', unit: 3, n: 10, kick: 'Unit 3 · Lesson 10', title: 'Shift It Up or Down',
    ican: 'shift a graph up or down and write g(x) = f(x) + k.',
    slides: [
      { t: 'title', art: ['one', 'zero', 'gus'], say: 'Students need the Lesson 10 notes (print/u3-10.html), a whiteboard and two coloured pencils.' },

      { t: 'hook', head: 'Same juice, different price', q: 'A juice shop sells orange juice for <b>3 SAR a cup</b>.<br>A delivery app sells the same juice, same price… but adds a <b>5 SAR fee</b> to every order.<br><br>How do the two costs compare?',
        a: 'The app always costs exactly <b>5 SAR more</b>, whatever you order. Shop: 3, 6, 9, 12. App: 8, 11, 14, 17. The app’s graph is the shop’s graph <b>lifted up 5</b>.',
        graph: Object.assign({}, juice, { w: 340, h: 380, xl: 'cups', yl: 'cost (SAR)', items: [{ fn: function (x) { return 3 * x; }, color: C, label: 'shop', at: [4.4, 11] }, { fn: function (x) { return 3 * x + 5; }, color: A, label: 'app', at: [3.4, 18] }] }), say: 'Ask for a table first. Then: “Will the two lines ever cross?”' },

      { t: 'notes', head: 'Vertical translations', items: [
        m('g(x) = f(x) + k') + ' adds k to every [[output]]. This is a [[vertical translation]] (shift).',
        'If k > 0, the graph moves [[up]] k units. If k < 0, it moves [[down]].',
        'The slope stays the [[same]], so the two lines are [[parallel]].',
        'The y-intercept moves by k: it changes from b to [[b + k]].'],
        box: ['Translation = a slide', 'Vertical means straight up or down. <b>Every</b> point moves the same distance.'] },

      { t: 'example', head: m('f(x) = 2x + 1') + ' and ' + m('g(x) = f(x) − 4'), prob: 'Write g(x) and describe the shift.',
        rows: [['Replace f(x) with its rule', m('g(x) = (2x + 1) − 4')], ['Combine the numbers', m('g(x) = 2x − 3')], ['Compare slope and intercept', 'slope 2 and 2 (same); intercept 1 → −3'], ['Describe the shift', 'k = −4: the graph moves <b>down 4</b>']],
        graph: two(function (x) { return 2 * x + 1; }, function (x) { return 2 * x - 3; }) },

      { t: 'quick', head: 'Your turn: write g(x) and describe the shift.', items: [
        { l: 'a)', q: m('f(x) = 3x − 2') + '<br>' + m('g(x) = f(x) + 6'), a: m('g(x) = 3x + 4') + '<br>Intercept −2 → 4. Up 6.' },
        { l: 'b)', q: m('f(x) = −x + 5') + '<br>' + m('g(x) = f(x) − 7'), a: m('g(x) = −x − 2') + '<br>Intercept 5 → −2. Down 7.' },
        { l: 'c) Find k', q: tb3([0, 1, 2, 3], [4, 7, 10, 13], [1, 4, 7, 10], 'f(x)', 'g(x)'), a: 'Every g is 3 less. ' + m('g(x) = f(x) − 3') + ': down 3.' }] },

      { t: 'practice', tag: 'Practice 1 · up', head: 'Write it, then picture it', q: m('f(x) = x + 2') + '. ' + m('g(x) = f(x) + 3') + '.<br>Write g(x). Describe the shift.',
        steps: ['Brackets first: ' + m('g(x) = (x + 2) + 3'), m('g(x) = x + 5'), 'Slope 1 and 1. Intercept 2 → 5. <b>Up 3</b>.'], graph: two(function (x) { return x + 2; }, function (x) { return x + 5; }), graphLate: true },
      { t: 'practice', tag: 'Practice 2 · down', head: 'A negative slope', q: m('f(x) = −2x + 4') + '. ' + m('g(x) = f(x) − 6') + '.<br>Write g(x). Describe the shift.',
        steps: [m('g(x) = (−2x + 4) − 6'), m('g(x) = −2x − 2'), 'Slope −2 and −2. Intercept 4 → −2. <b>Down 6</b>.'], graph: two(function (x) { return -2 * x + 4; }, function (x) { return -2 * x - 2; }), graphLate: true },
      { t: 'practice', tag: 'Practice 3 · the juice app', head: 'Shop vs app', q: 'Shop: ' + m('f(x) = 3x') + '. The app adds 5 SAR to every order.<br>Write g(x) two ways. Will the lines cross?',
        steps: ['Using f: ' + m('g(x) = f(x) + 5'), 'As mx + b: ' + m('g(x) = 3x + 5'), 'Same slope (3): the lines are parallel, 5 SAR apart. They <b>never cross</b>.'] },
      { t: 'practice', tag: 'Practice 4 · shift or not?', head: 'Changes to the app', q: '<b>a)</b> The fee rises by 3 SAR.<br><b>b)</b> A 2 SAR coupon off every order.<br><b>c)</b> Juice now costs 4 SAR a cup.',
        steps: ['a) ' + m('f(x) + 8') + ': shift up 3 from the app.', 'b) ' + m('f(x) + 3') + ': shift down 2 from the app.', 'c) ' + m('4x + 5') + ': <b>not a shift</b>. The change happens per cup, so the slope changes.'] },

      { t: 'launch', head: 'Fresh juice, delivered', minutes: 25, sit: 'A juice shop sells fresh orange juice for 3 SAR a cup: ' + m('f(x) = 3x') + '. A delivery app sells the same juice but adds a 5 SAR service fee to every order. The app cost is g(x).',
        tasks: ['Complete the table for 0 to 6 cups, including g(x) − f(x).', 'Graph f and g. Label each line.', 'What do you notice? Write g(x) using f(x), then as mx + b.', 'Compare the slopes and y-intercepts.', 'Match each change to the app to a transformation.'],
        check: ['Your Step 1 bottom row is one repeated number.', 'Your two lines never cross.', 'In Step 5, exactly one change is not a shift.'], say: 'Hint for Step 5: does the change happen once per order (a shift) or once per cup (the slope changes)?' },

      { t: 'discover', head: 'What did you discover?', items: [
        'Adding k changes every [[output]] by k. The graph slides up if k [[> 0]], down if k [[< 0]].',
        'The slope does [[not change]], so the lines are [[parallel]].',
        'The y-intercept changes from b to [[b + k]].'] },

      { t: 'gintro', name: 'Monster Mutation', tag: 'Same monster. Moved up or down.', rounds: 6, art: ['one', 'zero'],
        story: 'Doctor Undefined has a lab under Sandy Flats, and the monster f is in the tank. Each round, the doctor adds k. A proper mutation slides the whole monster straight up or down. Pick the right mutant… or the experiment goes very, very wrong.',
        say: 'One minute per round. Crew point for the right mutant. The reveal slides f by k so everyone sees the translation.' },

      { t: 'round', tpl: 'mutate', label: 'Mutation 1', q: m('g(x) = f(x) + 3') + '. Which one is the mutant g?', f: function (x) { return x; }, ft: 'f(x) = x', k: 3, g: plane, ans: 2,
        opts: [cand(function (x) { return x; }, function (x) { return x - 3; }), cand(function (x) { return x; }, function (x) { return 3 * x; }), cand(function (x) { return x; }, function (x) { return x + 3; }), cand(function (x) { return x; }, function (x) { return -x + 3; })],
        why: '+3 adds 3 to every output, so the whole line moves <b>up 3</b>. Same slope, parallel, the intercept goes from 0 to 3.' },
      { t: 'round', tpl: 'mutate', label: 'Mutation 2', q: m('f(x) = 2x − 1') + ' and ' + m('g(x) = f(x) − 4') + '. What is the rule for g?', f: function (x) { return 2 * x - 1; }, ft: 'f(x) = 2x − 1', k: -4, g: plane, ans: 1,
        opts: [{ t: m('g(x) = 2x + 3') }, { t: m('g(x) = 2x − 5') }, { t: m('g(x) = 2x − 4') }, { t: m('g(x) = 8x − 4') }],
        why: m('g(x) = (2x − 1) − 4 = 2x − 5') + '. The slope stays 2; the intercept moves from −1 down 4 to −5.', defend: 'Why is it not 2x − 4?' },
      { t: 'round', tpl: 'mutate', label: 'Mutation 3 · read the table', q: 'Find k: ' + tb3([0, 1, 2, 3], [1, 3, 5, 7], [6, 8, 10, 12], 'f(x)', 'g(x)'), f: function (x) { return 2 * x + 1; }, ft: 'f(x) = 2x + 1', k: 5, g: { x: [-5, 5], y: [-6, 10], step: 1, ticks: { x: [-4, -2, 2, 4], y: [-4, 2, 4, 6, 8] } }, ans: 0,
        opts: [{ t: m('g(x) = f(x) + 5') }, { t: m('g(x) = f(x) − 5') }, { t: m('g(x) = f(x) + 2') }, { t: m('g(x) = 5f(x)') }],
        why: 'Every output of g is <b>5 more</b> than f: 6 − 1, 8 − 3, 10 − 5. So k = +5: up 5.' },
      { t: 'round', tpl: 'mutate', label: 'Mutation 4 · find k', q: m('f(x) = −x + 2') + '. The mutant crosses the y-axis at <b>−3</b>. What is k?', f: function (x) { return -x + 2; }, ft: 'f(x) = −x + 2', k: -5, g: plane, ans: 3,
        opts: [{ t: 'k = −3' }, { t: 'k = 5' }, { t: 'k = 1' }, { t: 'k = −5' }],
        why: 'The intercept moves from b to b + k: 2 + k = −3, so <b>k = −5</b>. The monster moved down 5.' },
      { t: 'round', tpl: 'mutate', label: 'Mutation 5 · the coupon', q: 'The app: ' + m('f(x) = 3x + 5') + '. A 2 SAR coupon comes off every order. What happens to the graph?', f: function (x) { return 3 * x + 5; }, ft: 'f(x) = 3x + 5', fl: 'app', fat: [4.5, 18.5], k: -2, g: Object.assign({}, juice, { xl: 'cups' }), ans: 1,
        opts: [{ t: 'Shift up 2' }, { t: 'Shift down 2' }, { t: 'Not a shift: the slope changes' }, { t: 'It gets steeper' }],
        why: '2 SAR off <b>once per order</b> takes 2 from every output: ' + m('f(x) − 2 = 3x + 3') + '. Same slope, down 2.' },
      { t: 'round', tpl: 'mutate', label: 'Mutation 6 · the trick', q: 'The app now charges <b>4 SAR a cup</b> (the fee is still 5 SAR). What happens to the graph?', f: function (x) { return 3 * x + 5; }, ft: 'f(x) = 3x + 5', fl: 'app', fat: [4.5, 18.5], k: null, gf: function (x) { return 4 * x + 5; }, g: Object.assign({}, juice, { xl: 'cups' }), ans: 2,
        opts: [{ t: 'Shift up 1' }, { t: 'Shift up 4' }, { t: 'Not a shift: the slope changes' }, { t: 'Shift down 1' }],
        why: 'The change happens <b>per cup</b>, so the slope changes from 3 to 4: ' + m('4x + 5') + '. The line gets steeper. It is not a vertical translation.', defend: 'Why is this one not a shift?' },
      { t: 'gend', name: 'Lab closed!', big: m('g(x) = f(x) + k') + ' adds k to every output. The graph slides <b>up</b> if k > 0 and <b>down</b> if k < 0. Same slope, parallel lines; the intercept goes from b to b + k.' },

      { t: 'exit', head: 'Exit question', qs: [
        [m('f(x) = 4x − 1') + '. Write ' + m('g(x) = f(x) + 3') + ' as mx + b. Up or down?', 'g(x) = 4x + 2. Up 3.'],
        ['Find k: ' + tb3([0, 1, 2], [5, 7, 9], [1, 3, 5], 'f(x)', 'g(x)'), 'Every g is 4 less: k = −4. Down 4.'],
        ['App 2: ' + m('h(x) = f(x) + k') + ' with ' + m('f(x) = 3x') + '. 4 cups cost 20 SAR. Find k. Which app is cheaper?', '12 + k = 20, so k = 8. The 5 SAR app is cheaper.']] }
    ]
  });
})();
