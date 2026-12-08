/* Unit 3 Lesson 7 · Build a Linear Model. Follows print/u3-07.html. Game: Roller Coaster Engineer. */
(function () {
  function m(s) { return '<span class="math">' + s + '</span>'; }
  function xy(xs, ys, lx, ly) { return '<table class="xy"><tr><td>' + (lx || 'x') + '</td>' + xs.map(function (v) { return '<td>' + v + '</td>'; }).join('') + '</tr><tr><td>' + (ly || 'y') + '</td>' + ys.map(function (v) { return '<td>' + v + '</td>'; }).join('') + '</tr></table>'; }
  var C = '#0e6b70', A = '#a64b08';
  function o(t, mm, b) { return { t: t, m: mm, b: b }; }

  SFA_DECK({
    id: 'u3-07', unit: 3, n: 7, kick: 'Unit 3 · Lesson 7', title: 'Build a Linear Model',
    ican: 'find the rate of change and initial value, then write y = mx + b.',
    slides: [
      { t: 'title', art: ['marcus', 'gus', 'zero'], say: 'Students need the Lesson 7 notes (print/u3-07.html) and a whiteboard.' },

      { t: 'hook', head: 'What does it cost to join?', q: 'A gym: after <b>2 months</b> Omar has paid <b>350 SAR</b>.<br>After <b>5 months</b> he has paid <b>650 SAR</b>.<br><br>How much does the gym cost each month? How much did it cost just to join?',
        a: '3 more months cost 300 SAR more, so <b>100 SAR a month</b>. Go back 2 months from 350: 350 − 200 = <b>150 SAR to join</b>.', say: 'Many will guess 175 a month (350 ÷ 2). Ask: “Then what would 5 months cost?” That shows there is a joining fee.' },

      { t: 'notes', head: 'The two numbers in every model', items: [
        'Rate of change: ' + m('m = change in y ÷ change in x') + '. Words like “[[each]]” or “[[per]]” tell you the rate.',
        'Initial value: b is the output when the input is [[0]]. On a graph, it is the [[y-intercept]].',
        'Words like “[[fee]]”, “start” or “starting” tell you the initial value.',
        'Always give [[units]]. The rate is “SAR [[per month]]”; the start is just “SAR”.'],
        box: ['The model', m('y = mx + b') + ': m is the rate of change, b is the initial value (the start).'] },

      { t: 'example', head: 'Build a model from two points', prob: 'Gym: 2 months → 350 SAR. 5 months → 650 SAR.',
        rows: [['Find the change in y and in x', '650 − 350 = 300 SAR,  5 − 2 = 3 months'], ['Divide to get the rate m', '300 ÷ 3 = 100 SAR per month'], ['Work back to x = 0 to get b', '350 − 2 × 100 = 150 SAR'], ['Write the model, say what it means', m('C = 100m + 150') + ': 100 SAR each month, 150 SAR to join.']],
        graph: { x: [0, 6], y: [0, 800], w: 360, h: 380, stepX: 1, stepY: 100, ticks: { x: [1, 2, 3, 4, 5, 6], y: [200, 400, 600, 800] }, xl: 'months', yl: 'paid (SAR)', items: [{ fn: function (x) { return 100 * x + 150; }, from: 0, to: 6, color: C, dash: true }, { pts: [[2, 350], [5, 650]], color: C }, { pts: [[0, 150]], color: A }] } },

      { t: 'quick', head: 'Your turn: find m and b, then write the model.', items: [
        { l: 'a) Words', q: 'A taxi starts at 10 SAR and adds 3 SAR per km.', a: 'm = 3 SAR per km, b = 10 SAR.<br>' + m('y = 3x + 10') },
        { l: 'b) Table', q: xy([0, 2, 4, 6], [20, 26, 32, 38]), a: 'm = 6 ÷ 2 = 3, b = 20.<br>' + m('y = 3x + 20') },
        { l: 'c) Graph', q: '', graph: { x: [0, 5], y: [0, 12], w: 250, h: 240, stepX: 1, stepY: 1, ticks: { x: [1, 2, 3, 4, 5], y: [2, 4, 6, 8, 10, 12] }, items: [{ fn: function (x) { return 2 * x + 2; }, from: 0, to: 5, color: C }] }, a: 'm = 8 ÷ 4 = 2, b = 2.<br>' + m('y = 2x + 2') }] },

      { t: 'practice', tag: 'Practice 1 · words', head: 'Find the rate and the start', q: 'A delivery costs <b>15 SAR</b> plus <b>4 SAR per kg</b>. Write the model.',
        steps: ['“per kg” → the rate: m = 4 SAR per kg.', '“15 SAR” to start → b = 15 SAR.', m('C = 4k + 15')] },
      { t: 'practice', tag: 'Practice 2 · a table', head: 'x jumps by 3', q: xy([0, 3, 6, 9], [12, 18, 24, 30]) + 'Write the model.',
        steps: ['Change in y: +6 each time. Change in x: +3 each time.', 'm = 6 ÷ 3 = 2. At x = 0, y = 12, so b = 12.', m('y = 2x + 12')] },
      { t: 'practice', tag: 'Practice 3 · two points', head: 'Lina’s phone bill', q: '3 GB of data → <b>95 SAR</b>. 7 GB → <b>135 SAR</b>.<br>Build the model. What is the bill for 10 GB?',
        steps: ['Rate: (135 − 95) ÷ (7 − 3) = 40 ÷ 4 = 10 SAR per GB.', 'Start: 95 − 3 × 10 = 65 SAR. Model: ' + m('D = 10g + 65'), '10 GB: 10(10) + 65 = 165 SAR'],
        graph: { x: [0, 10], y: [0, 180], w: 380, h: 360, stepX: 1, stepY: 20, ticks: { x: [2, 4, 6, 8, 10], y: [40, 80, 120, 160] }, xl: 'GB', yl: 'bill (SAR)', items: [{ fn: function (x) { return 10 * x + 65; }, from: 0, to: 10, color: C }, { pts: [[3, 95], [7, 135]], color: A }] }, graphLate: true },
      { t: 'practice', tag: 'Practice 4 · use the model', head: 'Al-Noor Water', q: m('C = 25k + 100') + ' (k = thousands of liters).<br><b>a)</b> 16,000 L costs? <b>b)</b> Sara has 300 SAR. How much water?',
        steps: ['a) Input known: C = 25(16) + 100 = 400 + 100 = 500 SAR.', 'b) Output known: 25k + 100 = 300 → 25k = 200 → k = 8.', '500 SAR, and 8,000 liters'] },

      { t: 'launch', head: 'The water truck', minutes: 25, sit: 'Many villas in Riyadh have a water tank that a truck refills. Al-Noor Water charges a delivery fee plus a price for each 1,000 liters. <b>4,000 L → 200 SAR. 10,000 L → 350 SAR.</b>',
        tasks: ['Plot both bills. Draw a line and extend it to the cost axis.', 'Find the rate of change.', 'Check the start with a table: work backwards.', 'Write the model. Test it with both bills.', 'Use your model to predict.', 'What do the numbers mean?', 'Build a phone plan model on your own.'],
        check: ['Water model: m + b = 125.', 'Phone model: m + b = 75.', 'Your 16,000 L cost is a multiple of 100.', 'Your 10 GB bill is between 160 and 170 SAR.'], say: 'Go further: a neighbour paid 290 SAR for 7,000 L. The model says 275 SAR. What might explain it?' },

      { t: 'discover', head: 'What did you discover?', items: [
        'The rate of change is the number that goes with the word “[[per]]”. I find it by dividing the change in [[y]] by the change in [[x]].',
        'The initial value is the output when the input is [[0]]. On the graph, it is where the line crosses the [[y-axis]].',
        'In ' + m('y = mx + b') + ', m is the [[rate of change]] and b is the [[initial value]].'] },

      { t: 'gintro', name: 'Roller Coaster Engineer', tag: 'Every station. One track.', rounds: 6, art: ['marcus', 'zero'],
        story: 'Sandy Flats is building a roller coaster. The gold dots are the stations: the track MUST pass through every one. Four engineers sent in track plans. Choose the right equation… or the riders take an unplanned trip.',
        say: 'One minute per round. Crew point for the right plan. Before the reveal, click the plans the class chose to send the cart along them.' },

      { t: 'round', tpl: 'coaster', label: 'Round 1 · words', q: 'A fun park: <b>10 SAR</b> to get in, then <b>3 SAR per ride</b>. Which track fits?', pts: [[0, 10], [2, 16], [4, 22]], ans: 1,
        g: { x: [0, 6], y: [0, 36], stepX: 1, stepY: 4, ticks: { x: [2, 4, 6], y: [8, 16, 24, 32] }, xl: 'rides', yl: 'cost (SAR)' },
        opts: [o('y = 10x + 3', 10, 3), o('y = 3x + 10', 3, 10), o('y = 3x', 3, 0), o('y = 2x + 10', 2, 10)],
        why: '“per ride” is the rate: m = 3. “to get in” is the start: b = 10. ' + m('y = 3x + 10') + ' goes through all three stations.' },
      { t: 'round', tpl: 'coaster', label: 'Round 2 · a table', q: 'The stations: ' + xy([0, 2, 4], [5, 13, 21]), pts: [[0, 5], [2, 13], [4, 21]], ans: 3,
        g: { x: [0, 6], y: [0, 36], stepX: 1, stepY: 4, ticks: { x: [2, 4, 6], y: [8, 16, 24, 32] } },
        opts: [o('y = 8x + 5', 8, 5), o('y = 4x + 13', 4, 13), o('y = 5x + 4', 5, 4), o('y = 4x + 5', 4, 5)],
        why: 'y goes up 8 when x goes up 2, so m = 8 ÷ 2 = <b>4</b>, not 8. At x = 0, y = 5. ' + m('y = 4x + 5'), defend: 'Why is it not 8x + 5?' },
      { t: 'round', tpl: 'coaster', label: 'Round 3 · two points', q: 'After <b>1 week</b> Sara has saved <b>40 SAR</b>. After <b>4 weeks</b>, <b>70 SAR</b>.', pts: [[1, 40], [4, 70]], ans: 0,
        g: { x: [0, 6], y: [0, 100], stepX: 1, stepY: 10, ticks: { x: [1, 2, 3, 4, 5, 6], y: [20, 40, 60, 80, 100] }, xl: 'weeks', yl: 'saved (SAR)' },
        opts: [o('y = 10x + 30', 10, 30), o('y = 40x', 40, 0), o('y = 30x + 10', 30, 10), o('y = 10x + 40', 10, 40)],
        why: '30 SAR more in 3 weeks: m = 30 ÷ 3 = 10 per week. Go back 1 week from 40: b = 30. ' + m('y = 10x + 30') },
      { t: 'round', tpl: 'coaster', label: 'Round 4 · going down', q: 'A tank holds <b>60 L</b> and drains <b>5 L each minute</b>.', pts: [[0, 60], [4, 40], [8, 20]], ans: 2,
        g: { x: [0, 12], y: [0, 70], stepX: 1, stepY: 10, ticks: { x: [2, 4, 6, 8, 10, 12], y: [20, 40, 60] }, xl: 'minutes', yl: 'liters' },
        opts: [o('y = 5x + 60', 5, 60), o('y = −60x + 5', -60, 5), o('y = −5x + 60', -5, 60), o('y = −5x + 40', -5, 40)],
        why: 'Draining means the rate is <b>negative</b>: m = −5. It starts full: b = 60. ' + m('y = −5x + 60') },
      { t: 'round', tpl: 'coaster', label: 'Round 5 · x jumps by 3', q: 'The stations: ' + xy([0, 3, 6], [2, 8, 14]), pts: [[0, 2], [3, 8], [6, 14]], ans: 1,
        g: { x: [0, 8], y: [0, 20], stepX: 1, stepY: 2, ticks: { x: [2, 4, 6, 8], y: [4, 8, 12, 16, 20] } },
        opts: [o('y = 6x + 2', 6, 2), o('y = 2x + 2', 2, 2), o('y = 2x + 8', 2, 8), o('y = 3x + 2', 3, 2)],
        why: 'y goes up 6 when x goes up 3: m = 6 ÷ 3 = 2. At x = 0, y = 2. ' + m('y = 2x + 2') },
      { t: 'round', tpl: 'coaster', label: 'Round 6 · the big one', sec: 90, q: 'Lina’s phone plan: <b>3 GB → 95 SAR</b>, <b>7 GB → 135 SAR</b>.', pts: [[3, 95], [7, 135]], ans: 3,
        g: { x: [0, 10], y: [0, 200], stepX: 1, stepY: 20, ticks: { x: [2, 4, 6, 8, 10], y: [40, 80, 120, 160, 200] }, xl: 'GB', yl: 'bill (SAR)' },
        opts: [o('D = 20g + 35', 20, 35), o('D = 10g + 95', 10, 95), o('D = 65g + 10', 65, 10), o('D = 10g + 65', 10, 65)],
        why: '40 SAR more for 4 GB more: m = 10 per GB. Back 3 GB from 95: b = 65. ' + m('D = 10g + 65') + '. Plan 1 hits the first station only: one point is never enough.', defend: 'Plan 1 goes through (3, 95). Why is that not enough?' },
      { t: 'gend', name: 'Coaster open!', big: 'The rate <b>m</b> is the “per” number: change in y ÷ change in x. The start <b>b</b> is the output at x = 0, where the line crosses the y-axis. Together: ' + m('y = mx + b') + '.' },

      { t: 'exit', head: 'Exit question', qs: [
        ['A pool charges 20 SAR to join and 8 SAR per visit. Write the model.', 'm = 8, b = 20. C = 8v + 20'],
        ['Build the model from the table.<br>' + xy([0, 2, 4, 6], [7, 13, 19, 25]), 'm = 6 ÷ 2 = 3, b = 7. y = 3x + 7'],
        ['A neighbour paid 290 SAR for 7,000 L. Does that fit ' + m('C = 25k + 100') + '? What might explain it?', '25(7) + 100 = 275 SAR, so no. Maybe a rush fee, a price rise, or a different company.']] }
    ]
  });
})();
