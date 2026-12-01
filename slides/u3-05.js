/* Unit 3 Lesson 5 · Domain and Range. Follows print/u3-05.html. Game: Temple of Doom. */
(function () {
  function m(s) { return '<span class="math">' + s + '</span>'; }
  var C = '#0e6b70';
  function dots(n, k, o) { var p = []; for (var i = 0; i <= n; i++) p.push([i, k * i]); return Object.assign({ pts: p, color: C }, o || {}); }
  var bowl = { x: [0, 5], y: [0, 70], w: 420, h: 360, step: 1, grid: true, ticks: { x: [1, 2, 3, 4], y: [15, 30, 45, 60] }, xl: 'games g', yl: 'cost C (SAR)' };
  // tiny graphs on the temple doors (pens: 3 SAR each, up to 4 pens)
  var pen = { x: [-2, 7], y: [-6, 21], w: 200, h: 170, step: 3, pad: 4 };
  function penG(items) { return Object.assign({}, pen, { items: items }); }

  SFA_DECK({
    id: 'u3-05', unit: 3, n: 5, kick: 'Unit 3 · Lesson 5', title: 'Domain and Range',
    ican: 'choose a sensible domain and range, and tell discrete from continuous.',
    slides: [
      { t: 'title', art: ['marcus', 'priya', 'one'], say: 'Students need the Lesson 5 notes (print/u3-05.html) and a whiteboard. The game needs the four corners of the room labelled 1–4 (or use fingers).' },

      { t: 'hook', head: 'Does it make sense?', q: 'Bowling costs <b>15 SAR</b> a game. You have <b>60 SAR</b>.<br><br>Could you bowl <b>2.5</b> games? <b>−1</b> games? <b>5</b> games?',
        a: 'No to all three. You bowl whole games, at least 0, and 60 SAR only pays for 4. The rule ' + m('C(g) = 15g') + ' works for any number, but <b>real life</b> limits the inputs.' },

      { t: 'notes', head: 'Domain, range, discrete, continuous', items: [
        'The [[domain]] is the set of all allowed inputs (x-values).',
        'The [[range]] is the set of all outputs (y-values) you can get.',
        'A [[discrete]] function uses separate, countable inputs. Its graph is [[dots]].',
        'A [[continuous]] function allows every value in between. Its graph is a connected [[line]].',
        'The real situation limits the domain. You can’t buy [[−2]] tickets or rent 3.5 [[buses]].'] },

      { t: 'example', head: 'Bowling: 15 SAR a game, 60 SAR to spend', prob: 'Cost: ' + m('C(g) = 15g'), c1: 'Question I ask', c2: 'What it gives me',
        rows: [['What inputs make sense?', 'Whole games, 0 to 4 (4 × 15 = 60).<br>Domain: {0, 1, 2, 3, 4}'], ['What outputs come out?', 'Put each input in: 0, 15, 30, 45, 60.<br>Range: {0, 15, 30, 45, 60}'], ['Can the input be 2.5?', 'No half games. So it is discrete: draw dots, not a line.']],
        graph: Object.assign({}, bowl, { items: [dots(4, 15)] }), hint: 'Ask: “Can the input be 2.5?” Yes → continuous (line). No → discrete (dots).' },

      { t: 'quick', head: 'Your turn', cols: 3, items: [
        { l: 'a) Juice: 8 SAR a cup, at most 5 cups. J(c) = 8c', q: 'Domain? Range? Discrete or continuous?', a: 'D: {0, 1, 2, 3, 4, 5}<br>R: {0, 8, 16, 24, 32, 40}<br>discrete' },
        { l: 'b) A 2-litre bottle fills at 0.5 L per minute. V(t) = 0.5t', q: 'Domain? Range? Discrete or continuous?', a: 'D: 0 ≤ t ≤ 4 minutes<br>R: 0 ≤ V ≤ 2 litres<br>continuous' },
        { l: 'c) D or C for the input?', q: 'students on a bus → cost<br>time spent running → distance<br>kilograms of rice → price<br>number of goals → points', a: 'D · C · C · D' }] },

      { t: 'practice', tag: 'Practice 1', head: 'Riyadh Metro', q: 'A ticket costs <b>4 SAR</b>. Your card has <b>20 SAR</b>. ' + m('C(n) = 4n') + '.<br>Domain? Range? Discrete or continuous?',
        steps: ['Whole tickets only, from 0 up to 20 ÷ 4 = 5.', 'Domain: {0, 1, 2, 3, 4, 5}', 'Range: {0, 4, 8, 12, 16, 20}', 'Discrete: you count tickets, so draw dots.'],
        graph: { x: [0, 6], y: [0, 24], w: 400, h: 340, ticks: { x: [1, 2, 3, 4, 5], y: [4, 8, 12, 16, 20] }, step: 1, items: [dots(5, 4)] }, graphLate: true },
      { t: 'practice', tag: 'Practice 2', head: 'The desert camp tank', q: 'The tank holds <b>300 L</b>. A hose adds <b>50 L per minute</b>. ' + m('V(t) = 50t') + '.<br>Domain? Range? Discrete or continuous?',
        steps: ['The tank is full after 300 ÷ 50 = 6 minutes.', 'Domain: 0 ≤ t ≤ 6 minutes', 'Range: 0 ≤ V ≤ 300 litres', 'Continuous: time can be 2.5 minutes. A line with two endpoints.'],
        graph: { x: [0, 7], y: [0, 350], w: 400, h: 340, step: 1, grid: false, ticks: { x: [1, 2, 3, 4, 5, 6], y: [100, 200, 300] }, items: [{ seg: [[0, 0], [6, 300]], ends: ['closed', 'closed'], color: C }] }, graphLate: true },
      { t: 'practice', tag: 'Practice 3', head: 'Phone battery', q: 'Your phone starts at <b>100%</b> and loses <b>10%</b> each hour of video. ' + m('B(h) = 100 − 10h') + '.<br>Find the domain and range.',
        steps: ['The battery is empty when 100 − 10h = 0, so h = 10.', 'Domain: 0 ≤ h ≤ 10 hours', 'Range: 0 ≤ B ≤ 100 %', 'Continuous: 4.5 hours makes sense. (11 hours does not: −10%!)'] },
      { t: 'practice', tag: 'Practice 4', head: 'Work backwards', q: 'Invent a situation with domain ' + m('{0, 1, 2, 3}') + ' and range ' + m('{5, 10, 15, 20}') + '. Write the rule.',
        steps: ['The outputs go up by 5 each time, starting at 5 when the input is 0.', 'Rule: ' + m('P(n) = 5n + 5'), 'Fun park: 5 SAR entry + 5 SAR a ride, up to 3 rides.'] },

      { t: 'launch', head: 'Real life has limits', minutes: 25, sit: 'A rule like ' + m('C(n) = 4n') + ' works for any number. Real life does not! Test 5 situations and decide which inputs and outputs really make sense.',
        tasks: ['Metro tickets, the camp tank, the phone battery: fill the table, find the domain and range, sketch.', 'Buses for a school trip and a Riyadh summer day: same steps.', 'Sort your five situations, then sum up.'],
        check: ['A: your 6 range values add up to 60.', 'B: your largest output is the size of the tank.', 'D: your 4 range values add up to 6,000.', 'Each table had exactly one impossible input.', 'B, C, E: each line has two endpoints (no arrows).'], say: 'Hint: one input in each table is impossible in real life. Cross it out and write X under it.' },

      { t: 'discover', head: 'What did you discover?', items: [
        'Discrete (dots): letters [[A, D]]. The inputs are things you [[count]].',
        'Continuous (line): letters [[B, C, E]]. The inputs are things you [[measure]].',
        'The domain is the inputs that make [[sense]] in the situation. It is limited by things like money, the size of the tank, or the [[time]] of day.'] },

      { t: 'gintro', name: 'Temple of Doom', tag: 'Four doors. One leads to the treasure.', rounds: 7, art: ['one', 'marcus'],
        story: 'Deep under the desert, the lost temple of Sandy Flats. Every chamber has four stone doors with an answer carved on each. One door leads to the treasure. Behind the others… boulders, snakes, and worse. Choose wisely.',
        commit: 'Commit: walk to corner 1, 2, 3 or 4 (or hold up fingers).',
        say: 'Label the four corners 1–4. Students move on “NOW!”. Before the reveal, press the door number most students chose to open it.' },
      { t: 'round', tpl: 'temple', label: 'Chamber 1', seed: 0, q: 'Cinema tickets cost <b>30 SAR</b>. You have <b>120 SAR</b>. ' + m('C(n) = 30n') + '. What is the domain?', opts: ['{0, 1, 2, 3, 4}', '0 ≤ n ≤ 4', '{30, 60, 90, 120}', '{1, 2, 3, 4, 5}'], ans: 0,
        why: 'Whole tickets, from 0 up to 4 (4 × 30 = 120). Door 2 allows half tickets. Door 3 is the <b>range</b>, not the domain.' },
      { t: 'round', tpl: 'temple', label: 'Chamber 2', seed: 1, q: 'Each bus costs 600 SAR, and the trip needs 1 to 4 buses. ' + m('R(b) = 600b') + '. Which input is <b>impossible</b>?', opts: [m('b = 1'), m('b = 2'), m('b = 3.5'), m('b = 4')], ans: 2,
        why: 'You can’t rent half a bus. Buses are counted, so the function is <b>discrete</b>: domain {1, 2, 3, 4}.' },
      { t: 'round', tpl: 'temple', label: 'Chamber 3', seed: 2, q: 'A pool holds <b>400 L</b> and fills at <b>20 L per minute</b>. ' + m('V(t) = 20t') + '. What is the range?', opts: ['{0, 20, 40, …, 400}', '0 ≤ V ≤ 400', '0 ≤ t ≤ 20', '0 ≤ V ≤ 20'], ans: 1,
        why: 'The water can be any amount from empty to full, so the range is <b>0 ≤ V ≤ 400</b> litres. Door 3 is the <b>domain</b> (20 minutes to fill).' },
      { t: 'round', tpl: 'temple', label: 'Chamber 4', seed: 3, q: 'Which function is <b>continuous</b>?', opts: ['number of goals → points', 'students on a trip → cost', 'time spent running → distance', 'tickets bought → cost'], ans: 2,
        why: 'Time is <b>measured</b>: 2.5 minutes makes sense. Goals, students and tickets are <b>counted</b>, so they are discrete.' },
      { t: 'round', tpl: 'temple', label: 'Chamber 5', seed: 4, q: 'Pens cost <b>3 SAR</b> each. You buy <b>up to 4</b> pens. Which graph is right?', opts: [
        { g: penG([{ seg: [[0, 0], [4, 12]], ends: ['closed', 'closed'], color: '#3d2c18' }]), t: '' },
        { g: penG([{ pts: [[0, 0], [1, 3], [2, 6], [3, 9], [4, 12]], color: '#3d2c18', r: 7 }]), t: '' },
        { g: penG([{ pts: [[0, 0], [1, 3], [2, 6], [3, 9], [4, 12], [5, 15], [6, 18]], color: '#3d2c18', r: 7 }]), t: '' },
        { g: penG([{ fn: function (x) { return 3 * x; }, from: -2, to: 6, color: '#3d2c18' }]), t: '' }], ans: 1,
        why: 'Dots, because you count pens. They stop at 4 pens (12 SAR). Door 1 allows 2.5 pens, door 3 goes past 4, and door 4 allows −1 pens.' },
      { t: 'round', tpl: 'temple', label: 'Chamber 6', seed: 5, q: 'A phone starts at <b>100%</b> and loses <b>20%</b> an hour. ' + m('B(h) = 100 − 20h') + '. What is the domain?', opts: ['0 ≤ h ≤ 100', '{0, 1, 2, 3, 4, 5}', '0 ≤ h ≤ 20', '0 ≤ h ≤ 5'], ans: 3,
        why: 'It is empty when 100 − 20h = 0, so h = 5. Time is measured, so it is <b>continuous</b>: 0 ≤ h ≤ 5. Door 1 is the <b>range</b>.' },
      { t: 'round', tpl: 'temple', label: 'Chamber 7 · the treasure room', seed: 0, q: 'Bowling: ' + m('C(g) = 15g') + ' with domain ' + m('{0, 1, 2, 3}') + '. What is the range?', opts: ['{0, 15, 30, 45}', '{0, 1, 2, 3}', '{15, 30, 45, 60}', '0 ≤ C ≤ 45'], ans: 0,
        why: 'Put each input in: 15(0), 15(1), 15(2), 15(3) → <b>{0, 15, 30, 45}</b>. Door 2 is the domain again. Door 4 allows costs like 22.5 SAR.' },
      { t: 'gend', name: 'Treasure found!', big: 'The <b>domain</b> is the inputs that make sense, and the <b>range</b> is the outputs you get from them. Count it → <b>discrete</b> (dots). Measure it → <b>continuous</b> (a line).' },

      { t: 'exit', head: 'Exit question', qs: [
        ['Juice costs 6 SAR a cup. You buy up to 3 cups. Find the domain and range.', 'Domain {0, 1, 2, 3}. Range {0, 6, 12, 18}.'],
        ['A candle is 20 cm tall and burns 2 cm an hour. ' + m('L(h) = 20 − 2h') + '. Domain, range, and discrete or continuous?', '0 ≤ h ≤ 10 hours, 0 ≤ L ≤ 20 cm, continuous.'],
        ['Why does the bowling graph have dots, but the tank graph has a line?', 'You count games (no half games), so dots. You measure time (2.5 minutes works), so the points join into a line.']] }
    ]
  });
})();
