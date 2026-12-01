/* Unit 3 Lesson 1 · Transformation Mystery. Follows print/u3-01.html. Game: Spot the Liar. */
(function () {
  function m(s) { return '<span class="math">' + s + '</span>'; }
  var P = { fn: function (x) { return x; }, dash: true, color: '#8a939b', w: 4 };            // the parent line y = x
  var PD = { fn: function (x) { return x; }, dash: true, color: '#8a93c0', w: 3 };           // the same, on dark slides
  function ln(a, b, c) { return { fn: function (x) { return a * x + b; }, color: c, w: 6 }; }
  var g = { x: [-5, 5], y: [-5, 5], w: 420, ticks: [-4, -2, 2, 4] };
  function gr(items, o) { return Object.assign({}, g, o || {}, { items: items }); }

  SFA_DECK({
    id: 'u3-01', unit: 3, n: 1, kick: 'Unit 3 · Lesson 1', title: 'Transformation Mystery',
    ican: 'describe how a line changes when its equation changes.',
    slides: [
      { t: 'title', art: ['zero', 'gus', 'priya'], say: 'Students need the Lesson 1 notes page (print/u3-01.html) and a mini whiteboard.' },

      { t: 'hook', head: 'Two lines. What changed?', q: 'The dashed line is ' + m('y = x') + '. The solid line is ' + m('y = x + 2') + '.<br><br>What is the <b>same</b>? What is <b>different</b>?',
        a: 'Same steepness: both go up 1 for each 1 across. The new line is <b>2 higher</b>: it crosses the y-axis at 2, not 0.',
        graph: gr([P, ln(1, 2, '#0e6b70')], { w: 440 }), say: '30 seconds on whiteboards. Take two or three ideas before revealing.' },

      { t: 'notes', head: 'Transformations of a line', items: [
        'The simplest line is ' + m('y = x') + '. It is the [[parent]] function. Its slope is [[1]] and its y-intercept is [[0]].',
        'A [[transformation]] is a change that moves or reshapes a graph.',
        'A [[shift]] slides the line up or down. The steepness stays the same.',
        'A [[stretch]] makes the line steeper. A [[compression]] makes it flatter.',
        'A [[reflection]] flips the line over, like a mirror.'],
        say: 'Each click fills in one sentence. Students copy each blank onto page 1 of their notes.' },

      { t: 'picture', head: 'Dashed = parent line, solid = new line', panels: [
        { graph: gr([P, ln(1, 2, '#0e6b70')], { w: 380 }), cap: '<b>Shift</b>slide up or down<br>' + m('y = x + 2') },
        { graph: gr([P, ln(2, 0, '#a64b08'), ln(0.5, 0, '#2b5b8f')], { w: 380 }), cap: '<b>Stretch / compress</b>steeper / flatter<br>' + m('y = 2x') + ' · ' + m('y = ½x') },
        { graph: gr([P, ln(-1, 0, '#b42318')], { w: 380 }), cap: '<b>Reflection</b>flip like a mirror<br>' + m('y = −x') }],
        note: '<b>Look at the number and where it is:</b> + or − a number → shift. x times a number → steeper or flatter. A minus sign before x → flipped.' },

      { t: 'example', head: 'How is <span class="math">y = x + 2</span> different from <span class="math">y = x</span>?', prob: '',
        rows: [['1. Make a table for both (x = 0, 1, 2)', m('y = x') + ': 0, 1, 2<br>' + m('y = x + 2') + ': 2, 3, 4'], ['2. Compare the outputs', 'Every output is 2 more.'],
          ['3. Compare the y-intercepts', '0 becomes 2: the line starts 2 higher.'], ['4. Compare the steepness', 'Both go up 1 for each 1 right: same slope.'], ['5. Name the change', 'A shift up 2.']],
        graph: gr([P, ln(1, 2, '#0e6b70')], { w: 380 }), say: 'Ask for each move before clicking: "What would you do first?"' },

      { t: 'quick', head: 'Your turn: compare each line with <span class="math">y = x</span>', items: [
        { l: 'a)', q: m('y = x + 5') + '<br>The line …', a: 'moves up 5, same slope.' },
        { l: 'b)', q: m('y = x − 1') + '<br>The line …', a: 'moves down 1, same slope.' },
        { l: 'c)', q: m('y = 2x') + '<br>The line …', a: 'is steeper, through (0, 0).' }],
        say: 'Students finish a, b and c on page 1. Reveal one at a time and have them tick or fix.' },

      { t: 'practice', tag: 'Practice 1', head: 'Shift or stretch?', q: 'Compare ' + m('y = x − 4') + ' with ' + m('y = x') + '.',
        steps: ['Table at x = 0, 1, 2: ' + m('y = x') + ' gives 0, 1, 2 · ' + m('y = x − 4') + ' gives −4, −3, −2', 'Every output is 4 less.', 'It crosses the y-axis at −4. Same slope, 1.', 'A shift down 4.'],
        graph: gr([P, ln(1, -4, '#0e6b70')]), graphLate: true },
      { t: 'practice', tag: 'Practice 2', head: 'Shift or stretch?', q: 'Describe ' + m('y = 3x') + ' compared with ' + m('y = x') + '.',
        steps: ['At x = 1: ' + m('y = 3') + ' instead of 1. At x = 2: 6 instead of 2.', 'At x = 0: still 0. It still goes through (0, 0).', 'Steeper: a stretch (× 3). No shift.'],
        graph: gr([P, ln(3, 0, '#a64b08')]), graphLate: true },
      { t: 'practice', tag: 'Practice 3', head: 'Two changes at once', q: 'Describe every change in ' + m('y = −x + 2') + '.',
        steps: ['Minus sign before x: <b>flipped</b>. It falls from left to right.', '+ 2: it crosses the y-axis at 2, so it is <b>shifted up 2</b>.', 'No number times x (just −1): <b>same steepness</b>.', 'Flipped and shifted up 2. Points: (0, 2), (1, 1), (2, 0)'],
        graph: gr([P, ln(-1, 2, '#b42318')]), graphLate: true },
      { t: 'practice', tag: 'Practice 4', head: 'Work backwards', q: 'Start with ' + m('y = x') + '. Make it <b>half as steep</b>, then <b>shift it down 1</b>. Write the new equation.',
        steps: ['Half as steep: multiply x by ½ → ' + m('y = ½x'), 'Down 1: subtract 1 → ' + m('y = ½x − 1'), m('y = ½x − 1') + '<em>check: (0, −1) and (2, 0)</em>'],
        graph: gr([P, ln(0.5, -1, '#2b5b8f')]), graphLate: true },

      { t: 'launch', head: 'Six lines lost their labels', minutes: 25, sit: 'The graphing app on the school laptops crashed. Six lines lost their labels. Put each equation back on its graph.',
        tasks: ['Make a table for each equation (x = −2 to 2).', 'Match each graph A–F to its equation.', 'Compare each line with the parent line ' + m('y = x') + '.', 'Sort the graph letters into groups.', 'Predict without a table, then sketch ' + m('y = x − 2') + '.'],
        check: ['4 lines pass through (0, 0); 1 falls left to right.', 'A and D cross the y-axis 7 units apart.'], say: 'Hint if stuck: start with the x = 0 column. Where does each line cross the y-axis? Then check one more point.' },

      { t: 'discover', head: 'What did you discover?', items: [
        'Adding a number moves the line [[up]]; subtracting moves it [[down]], same steepness.',
        'Multiplying x by more than 1 makes it [[steeper]]; by 0 to 1 makes it [[flatter]].',
        'A minus sign before x [[flips]] the line.'] },

      { t: 'gintro', name: 'Spot the Liar', tag: 'Three tell the truth. One is lying.', rounds: 7, art: ['zero', 'one', 'gus', 'priya', 'marcus'],
        story: 'Somebody has been spreading false facts about lines around Sandy Flats. Each case has four suspects. Each one makes a claim about the line. Exactly <b>one</b> claim is false. Find the liar, and prove it with a point or a table.',
        say: 'Put the class in crews and press S for the scoreboard. A crew point for the right suspect, a bonus point for a good proof.' },
      { t: 'round', tpl: 'liar', label: 'Case 1', file: 'Case 1', eq: m('y = x + 3'), ask: 'Compare it with y = x.', opts: [
        { who: 'zero', say: 'It moved up 3.' }, { who: 'gus', say: 'It is just as steep as y = x.' }, { who: 'priya', say: 'It crosses the y-axis at 3.' }, { who: 'marcus', say: 'It goes through (0, 0).' }], ans: 3,
        why: 'Put x = 0: y = 0 + 3 = <b>3</b>. The line goes through <b>(0, 3)</b>, not (0, 0). Marcus is the liar.', whyG: gr([PD, ln(1, 3, '#ffc94a')]) },
      { t: 'round', tpl: 'liar', label: 'Case 2', file: 'Case 2', eq: m('y = 4x'), opts: [
        { who: 'one', say: 'It is steeper than y = x.' }, { who: 'gus', say: 'It still goes through (0, 0).' }, { who: 'priya', say: 'It moved up 4.' }, { who: 'marcus', say: 'When x = 1, y = 4.' }], ans: 2,
        why: 'The 4 <b>multiplies</b> x, so it makes the line steeper. Nothing is added, so there is no shift: at x = 0, y = 0. Priya is the liar.', whyG: gr([PD, ln(4, 0, '#ffc94a')]) },
      { t: 'round', tpl: 'liar', label: 'Case 3', file: 'Case 3', eq: m('y = x − 6'), y: [-8, 4], opts: [
        { who: 'zero', say: 'It moved down 6.' }, { who: 'one', say: 'Its slope is still 1.' }, { who: 'gus', say: 'It crosses the y-axis at 6.' }, { who: 'priya', say: '(1, −5) is on the line.' }], ans: 2,
        why: 'At x = 0: y = 0 − 6 = <b>−6</b>. It crosses at −6, below the origin. Gus is the liar. (Check Priya: 1 − 6 = −5 ✓)', whyG: gr([PD, ln(1, -6, '#ffc94a')], { y: [-8, 2] }) },
      { t: 'round', tpl: 'liar', label: 'Case 4', file: 'Case 4', eq: m('y = −x'), opts: [
        { who: 'marcus', say: 'It is flipped, like a mirror.' }, { who: 'priya', say: 'It falls from left to right.' }, { who: 'one', say: 'It goes through (0, 0).' }, { who: 'zero', say: 'It is steeper than y = x.' }], ans: 3,
        why: 'y = −x goes down 1 for each 1 across: the <b>same steepness</b>, just flipped. Zero is the liar.', whyG: gr([PD, ln(-1, 0, '#ffc94a')]) },
      { t: 'round', tpl: 'liar', label: 'Case 5', file: 'Case 5', eq: m('y = ⅓x'), opts: [
        { who: 'gus', say: 'It is flatter than y = x.' }, { who: 'zero', say: '(3, 1) is on the line.' }, { who: 'one', say: 'It is steeper, because 3 is a big number.' }, { who: 'marcus', say: 'It goes through (0, 0).' }], ans: 2,
        why: 'Multiplying by a number <b>between 0 and 1</b> makes the line flatter: at x = 3, y is only 1. One is the liar.', whyG: gr([PD, ln(1 / 3, 0, '#ffc94a')]) },
      { t: 'round', tpl: 'liar', label: 'Case 6', file: 'Case 6', eq: m('y = −2x + 1'), opts: [
        { who: 'priya', say: 'It is flipped.' }, { who: 'gus', say: 'It is steeper than y = x.' }, { who: 'zero', say: 'It moved up 1.' }, { who: 'one', say: '(1, 3) is on the line.' }], ans: 3,
        why: 'Put x = 1: y = −2(1) + 1 = <b>−1</b>. The point is (1, −1), not (1, 3). One is the liar.', whyG: gr([PD, ln(-2, 1, '#ffc94a')]) },
      { t: 'round', tpl: 'liar', label: 'Case 7 · final case', file: 'Final case', eq: m('y = x + 2') + ' and ' + m('y = x − 5'), ask: 'Two lines this time.', opts: [
        { who: 'marcus', say: 'They are parallel.' }, { who: 'priya', say: 'They cross the y-axis 7 units apart.' }, { who: 'zero', say: 'Both have slope 1.' }, { who: 'gus', say: 'They cross each other at (0, 0).' }], ans: 3,
        why: 'Same slope means <b>parallel</b>: they never cross. One goes through (0, 2), the other through (0, −5), 7 apart. Gus is the liar.', whyG: gr([PD, ln(1, 2, '#ffc94a'), ln(1, -5, '#5cc8ff')], { y: [-7, 4] }) },
      { t: 'gend', name: 'Case closed!', say: 'Add up the crew points (press S).', big: 'The number tells you <b>what</b> changes, and where it sits tells you <b>how</b>: + or − a number shifts the line, x times a number makes it steeper or flatter, and a minus sign before x flips it.' },

      { t: 'exit', head: 'Exit question', qs: [
        ['Compare ' + m('y = x + 6') + ' with ' + m('y = x') + '.', 'Shift up 6, same steepness.'],
        ['Describe every change in ' + m('y = 4x − 2') + '.', 'Steeper (× 4) and shifted down 2. It crosses the y-axis at (0, −2).'],
        ['Sam says ' + m('y = x + 3') + ' and ' + m('y = 3x') + ' are the same change, because both have a 3. Is Sam right?', 'No. + 3 shifts the line up 3 (same slope). × 3 makes it steeper through (0, 0). At x = 1 they give 4 and 3.']],
        say: 'Students answer on paper, on their own. Choose one level or let them pick. Click to show answers afterwards.' }
    ]
  });
})();
