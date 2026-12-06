/* Unit 3 Lesson 8 · Compare Two Functions. Follows print/u3-08.html. Game: Ridiculous Race. */
(function () {
  function m(s) { return '<span class="math">' + s + '</span>'; }
  function xy(xs, ys, lx, ly) { return '<table class="xy"><tr><td>' + (lx || 'x') + '</td>' + xs.map(function (v) { return '<td>' + v + '</td>'; }).join('') + '</tr><tr><td>' + (ly || 'y') + '</td>' + ys.map(function (v) { return '<td>' + v + '</td>'; }).join('') + '</tr></table>'; }
  var C = '#0e6b70', A = '#a64b08';
  // the fun run racers, used in three rounds
  var khalid = { name: 'Khalid', icon: '🏃', f: function (t) { return 4 * t + 60; }, show: 'A <b>60 m</b> head start. Runs <b>4 m each second</b>.' };
  var maya = { name: 'Maya', icon: '🏃‍♀️', f: function (t) { return 6 * t; }, show: xy([0, 5, 10], [0, 30, 60], 't (s)', 'd (m)') };
  var runRange = { range: [0, 240], marks: [0, 60, 120, 180, 240], tl: 't', tu: 's' };

  SFA_DECK({
    id: 'u3-08', unit: 3, n: 8, kick: 'Unit 3 · Lesson 8', title: 'Compare Two Functions',
    ican: 'compare two functions given in different forms.',
    slides: [
      { t: 'title', art: ['priya', 'marcus', 'gus'], say: 'Students need the Lesson 8 notes (print/u3-08.html), a whiteboard and two coloured pencils.' },

      { t: 'hook', head: 'Who would you bet on?', q: 'A 200 m race.<br><b>Khalid</b> gets a 60 m head start and runs 4 m each second.<br><b>Maya</b> starts at 0 and runs 6 m each second.<br><br>Who wins?',
        a: 'Khalid starts ahead, but Maya is faster. She catches him at <b>30 s</b> (180 m), so <b>Maya wins</b> a 200 m race. In a shorter race, Khalid would win.', say: 'Take a vote first. Keep the vote on the board: the game will check it later.' },

      { t: 'notes', head: 'Comparing two functions', items: [
        'To compare two linear functions, compare their [[initial value]] (the start) and their [[rate of change]] (the “per”).',
        'The bigger initial value starts [[ahead]].',
        'The bigger rate grows [[faster]]. On a graph, its line is [[steeper]].',
        'If one starts behind but grows faster, it will [[catch up]]. The outputs are equal where the graphs [[cross]].'] },

      { t: 'example', head: 'An equation vs a table', prob: 'Sara saves: ' + m('S = 30w + 40') + ' (SAR after w weeks).&nbsp;&nbsp; Omar: ' + xy([0, 1, 2, 3], [100, 120, 140, 160], 'w', 'SAR'),
        rows: [['Find each start (w = 0)', 'Sara: 40 SAR. Omar: 100 SAR. Omar starts ahead.'], ['Find each rate', 'Sara: 30 per week. Omar: +20 each week. Sara grows faster.'], ['Extend a table until they match', 'w = 4: 160 vs 180 · w = 5: 190 vs 200 · w = 6: 220 vs 220'], ['Say what it means', 'Sara catches Omar in week 6. After that, Sara has more.']] },

      { t: 'quick', cols: 2, head: 'Your turn', items: [
        { l: 'a) Fahd (graph) vs Lina: “I have 25 SAR and add 2 SAR a day.”', q: '', graph: { x: [0, 8], y: [0, 50], w: 300, h: 220, stepX: 1, stepY: 5, ticks: { x: [2, 4, 6, 8], y: [10, 20, 30, 40, 50] }, items: [{ fn: function (x) { return 5 * x + 10; }, from: 0, to: 8, color: C }] }, a: 'Fahd: start 10, rate 5. Lina starts ahead. Fahd grows faster. Equal on day 5 (35 SAR).' },
        { l: 'b) Two water tanks are draining.', q: 'Tank A: ' + m('W = 60 − 4t') + '<br>Tank B: ' + xy([0, 1, 2, 3], [50, 47, 44, 41], 't', 'W'), a: 'Tank A starts with more (60 L). Tank A drains faster: −4 vs −3 L per min.' }] },

      { t: 'practice', tag: 'Practice 1 · read both', head: 'Two data plans', q: 'Plan X: ' + m('C = 5g + 40') + '. Plan Y: the graph.<br>Which is cheaper to start? Which cost grows faster?',
        steps: ['Plan Y: 10 SAR at 0 GB. 0 → 5 GB, the cost goes up 50, so 10 SAR per GB.', 'Plan X: start 40 SAR, rate 5 SAR per GB.', 'Y is cheaper to start. Y grows faster.'],
        graph: { x: [0, 10], y: [0, 120], w: 380, h: 340, stepX: 1, stepY: 10, ticks: { x: [2, 4, 6, 8, 10], y: [20, 40, 60, 80, 100, 120] }, xl: 'GB', yl: 'cost (SAR)', items: [{ fn: function (g) { return 10 * g + 10; }, from: 0, to: 10, color: A, label: 'Y' }] } },
      { t: 'practice', tag: 'Practice 2 · where they meet', head: 'When do the plans cost the same?', q: 'Make a table for <b>g = 0, 2, 4, 6, 8</b> with a row for each plan.<br>Where do they match?',
        steps: ['Plan X: 40, 50, 60, 70, 80', 'Plan Y: 10, 30, 50, 70, 90', 'They match at <b>6 GB</b> (70 SAR): where the lines cross.'],
        graph: { x: [0, 10], y: [0, 120], w: 380, h: 340, stepX: 1, stepY: 10, ticks: { x: [2, 4, 6, 8, 10], y: [20, 40, 60, 80, 100, 120] }, items: [{ fn: function (g) { return 10 * g + 10; }, from: 0, to: 10, color: A, label: 'Y' }, { fn: function (g) { return 5 * g + 40; }, from: 0, to: 10, color: C, label: 'X' }, { pts: [[6, 70]], color: '#1b1f23' }] }, graphLate: true },
      { t: 'practice', tag: 'Practice 3 · a shorter race', head: 'Would Khalid win 150 m?', q: 'Khalid: ' + m('d = 4t + 60') + '. Maya: ' + m('d = 6t') + '.<br>The race is <b>150 m</b>.',
        steps: ['Khalid: 4t + 60 = 150 → 4t = 90 → t = 22.5 s', 'Maya: 6t = 150 → t = 25 s', 'Khalid gets there first. <b>Yes</b>, Khalid wins 150 m.'] },
      { t: 'practice', tag: 'Practice 4 · go further', head: 'Plan Z', q: 'Plan Z: no start fee, <b>12 SAR per GB</b>.<br>For which amounts is Plan Z the cheapest of all three?',
        steps: ['Z vs Y: 12g = 10g + 10 → g = 5. Below 5 GB, Z is cheaper.', 'Z vs X: 12g = 5g + 40 → g ≈ 5.7. Below that, Z is cheaper than X too.', 'Plan Z is cheapest for <b>less than 5 GB</b>.'] },

      { t: 'launch', head: 'School fun run', minutes: 25, sit: 'Khalid gets a 60 m head start and runs 4 m each second. Maya’s distances: 0 m at 0 s, 30 m at 5 s, 60 m at 10 s.',
        tasks: ['Find each runner’s start and rate. Write each rule.', 'Complete the race table to 40 s.', 'Graph both runners. Who is ahead, who is faster, when do they meet?', 'New problem: two phone data plans.', 'Fill the table. Draw Plan X on the same grid.', 'Give advice to Noura (3 GB) and Faisal (9 GB).'],
        check: ['The catch-up time in the race is a multiple of 10 seconds.', 'Your Plan X row ends at 90.', 'Your two plan rows match in exactly one column.'], say: 'Hint for Maya: her table jumps 5 seconds at a time. How far does she run in 1 second?' },

      { t: 'discover', head: 'What did you discover?', items: [
        'The [[initial value]] tells me who starts ahead. The [[rate of change]] tells me who grows faster.',
        'If one function starts lower but has a bigger [[rate]], it will [[catch up]].',
        'On a graph, that happens where the lines [[cross]].'] },

      { t: 'gintro', name: 'Ridiculous Race', tag: 'Place your bets. Then watch.', rounds: 6, art: ['gus', 'priya'],
        story: 'Welcome to the Sandy Flats race track, where anything is a race: runners, piggy banks, phone bills, even water tanks. Study both racers, bet on the answer, then the race runs exactly as the math says.',
        say: 'One minute per round. Crew point for the right bet. Click a wrong bet to see it lose. The reveal runs the race using the real functions.' },

      { t: 'round', tpl: 'race', label: 'Race 1 · the fun run', q: 'Who is ahead after <b>10 seconds</b>?', racers: [khalid, maya], T: 10, range: runRange.range, marks: runRange.marks, tl: 't', tu: 's', ans: 0,
        opts: ['Khalid', 'Maya', 'They are tied', 'Nobody has started'],
        why: 'At 10 s: Khalid 4(10) + 60 = <b>100 m</b>, Maya 6(10) = <b>60 m</b>. Khalid is still ahead: his head start has not run out yet.' },
      { t: 'round', tpl: 'race', label: 'Race 2 · the catch-up', q: 'When does Maya <b>catch</b> Khalid?', racers: [khalid, maya], T: 36, meet: 30, range: runRange.range, marks: runRange.marks, tl: 't', tu: 's', ans: 2,
        opts: ['At 10 s', 'At 20 s', 'At 30 s', 'Never'],
        why: 'Maya gains 2 m every second (6 − 4). The head start is 60 m, so 60 ÷ 2 = <b>30 s</b>. Both are at 180 m.', defend: 'How do you know without a table?' },
      { t: 'round', tpl: 'race', label: 'Race 3 · the 200 m final', q: 'The race is <b>200 m</b>. Who wins?', racers: [khalid, maya], T: 34, finish: 200, range: runRange.range, marks: runRange.marks, tl: 't', tu: 's', ans: 1,
        opts: ['Khalid', 'Maya', 'A tie', 'Neither finishes'],
        why: 'Maya reaches 200 m at about 33.3 s. Khalid needs 35 s. She passed him at 180 m, so <b>Maya wins</b>.' },
      { t: 'round', tpl: 'race', label: 'Race 4 · the piggy banks', q: 'Who catches up, and in which week?', T: 8, meet: 6, range: [0, 300], marks: [0, 100, 200, 300], tl: 'week', ans: 3,
        racers: [{ name: 'Sara', icon: '🐷', f: function (w) { return 30 * w + 40; }, show: m('S = 30w + 40') }, { name: 'Omar', icon: '💰', f: function (w) { return 20 * w + 100; }, show: xy([0, 1, 2, 3], [100, 120, 140, 160], 'w', 'SAR') }],
        opts: ['Omar, in week 3', 'Sara, in week 4', 'Nobody ever catches up', 'Sara, in week 6'],
        why: 'Omar starts 60 SAR ahead. Sara saves 10 SAR more each week. 60 ÷ 10 = <b>6 weeks</b>: both have 220 SAR.' },
      { t: 'round', tpl: 'race', label: 'Race 5 · the bill race', q: 'Noura uses <b>3 GB</b>. Which plan is cheaper? <small style="color:#9aa2d6">(In a bill race, further means it costs more!)</small>', T: 3, range: [0, 120], marks: [0, 40, 80, 120], tl: 'GB', ans: 1,
        racers: [{ name: 'Plan X', icon: '📱', f: function (g) { return 5 * g + 40; }, show: m('C = 5g + 40') }, { name: 'Plan Y', icon: '📞', f: function (g) { return 10 * g + 10; }, show: '10 SAR to start, then <b>10 SAR per GB</b>.' }],
        opts: ['Plan X', 'Plan Y', 'They cost the same', 'You can’t tell'],
        why: 'At 3 GB: X costs 5(3) + 40 = 55 SAR, Y costs 10(3) + 10 = <b>40 SAR</b>. Plan Y is cheaper for anyone under 6 GB.' },
      { t: 'round', tpl: 'race', label: 'Race 6 · the draining tanks', q: 'Both tanks drain. Which one is <b>empty first</b>?', T: 17, range: [0, 60], marks: [0, 20, 40, 60], finish: 0, tl: 't', tu: 'min', ans: 0,
        racers: [{ name: 'Tank A', icon: '🛢️', f: function (t) { return Math.max(0, 60 - 4 * t); }, show: m('W = 60 − 4t') }, { name: 'Tank B', icon: '🪣', f: function (t) { return Math.max(0, 50 - 3 * t); }, show: xy([0, 1, 2, 3], [50, 47, 44, 41], 't', 'W') }],
        opts: ['Tank A', 'Tank B', 'At the same time', 'Neither ever empties'],
        why: 'Tank A: 60 ÷ 4 = <b>15 min</b>. Tank B: 50 ÷ 3 ≈ 16.7 min. A starts with more, but drains faster, so it empties first.', defend: 'Tank A has more water. How can it be empty first?' },
      { t: 'gend', name: 'Race day over!', big: 'The <b>start</b> (initial value) tells you who is ahead at the beginning. The <b>rate</b> tells you who is faster. A faster racer that starts behind catches up where the graphs cross.' },

      { t: 'exit', head: 'Exit question', qs: [
        ['Ali: ' + m('y = 3x + 20') + '. Hana starts at 5 and adds 6 each day. Who starts ahead? Who grows faster?', 'Ali starts ahead (20 vs 5). Hana grows faster (6 vs 3).'],
        ['When do Ali and Hana have the same amount?', '3x + 20 = 6x + 5 → 15 = 3x → x = 5 days (35 each).'],
        ['Plan Z: no fee, 12 SAR per GB. When is Plan Z the cheapest of X, Y and Z?', 'For less than 5 GB. At 5 GB, Z and Y tie at 60 SAR.']] }
    ]
  });
})();
