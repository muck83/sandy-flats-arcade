/* Unit 4 Lesson 1 · One Equation Isn't Enough: a solution is a pair that makes an equation true; one equation in two
   variables has infinitely many solutions (a line); a second equation (a system) can pin down one pair.
   Follows print/u4-01.html. Clue slides test points on the plane one click at a time. Game: Spot the Liar. */
(function () {
  function m(s) { return '<span class="math">' + s + '</span>'; }
  function plane(x, y, o) { return Object.assign({ x: x, y: y, w: 560, h: 560 * (y[1] - y[0]) / (x[1] - x[0]) > 600 ? 600 : Math.round(560 * (y[1] - y[0]) / (x[1] - x[0])), step: 1, pad: 26 }, o); }
  var receipt = plane([0, 12], [0, 22], { h: 560, stepY: 2, ticks: { x: [2, 4, 6, 8, 10, 12], y: [4, 8, 12, 16, 20] }, xl: 'popcorn x', yl: 'juice y' });
  var A = { a: 6, b: 3, c: 60, say: '(money)' }, Bc = { a: 1, b: 1, c: 12, say: '(things)' };

  SFA_DECK({
    id: 'u4-01', unit: 4, n: 1, kick: 'Unit 4 · Lesson 1', title: 'One Equation Isn\'t Enough',
    ican: 'test if a pair (x, y) is a solution, and explain why one equation is not enough.',
    slides: [
      { t: 'title', art: ['priya', 'gus'], plan: ['Notes · 5 min', 'Test pairs on the plane', 'Investigation · The Lost Receipt', 'Practice', 'Game: Spot the Liar', 'Exit question'],
        say: 'Students need the Lesson 1 notes (print/u4-01.html) and a whiteboard. Homework: The Lost Receipt (hw.html?g=u4-01), where they drag a point and watch each pair get tested.' },

      { t: 'hook', head: 'The lost receipt', kick: 'Think first', q: 'Popcorn costs <b>6 SAR</b>. Juice costs <b>3 SAR</b>.<br>Priya took <b>60 SAR</b>, then lost the receipt.<br>How many of each did she sell?',
        a: 'Lots of answers work: 10 popcorn and 0 juice. 4 popcorn and 12 juice. 8 and 4. 0 and 20. <b>One clue is not enough</b> to know for sure.',
        say: 'Give 2 minutes. Collect answers on the board: there are many. Ask: "Who is right?" Everyone who checked their pair. That is today.' },

      { t: 'notes', head: 'Solutions in two variables', items: [
        'The equation ' + m('2x + 3y = 12') + ' has [[two]] variables, x and y.',
        'A [[solution]] is a pair (x, y) that makes the equation [[true]]. x comes [[first]].',
        'One equation in two variables has [[infinitely many]] solutions. On a graph they make a [[line]].',
        'A [[system]] is two or more equations that must be true at the [[same]] time.',
        'To find two unknowns, we usually need [[two]] equations (two clues).'] },

      { t: 'clue', head: 'Is the pair a solution?', q: 'Put x in, put y in, work it out. Is it exactly 12?', graph: plane([0, 7], [0, 5], { h: 400, ticks: { x: [1, 2, 3, 4, 5, 6, 7], y: [1, 2, 3, 4, 5] } }),
        clues: [{ a: 2, b: 3, c: 12 }],
        steps: [{ pt: [3, 2] }, { pt: [0, 4] }, { pt: [1, 4] }, { pt: [6, 0] }, { line: 0, say: 'The ✓ points line up. <b>Every</b> point on this line works.' }],
        end: 'One equation in two variables has <b>infinitely many</b> solutions. Together they make a line.',
        say: 'Before each click, ask the class to test the pair on whiteboards. (1, 4) gives 14: close is not enough.' },

      { t: 'quick', head: 'Your turn: test the pairs', cols: 3, items: [
        { l: 'a)', q: 'Find three pairs that make ' + m('x + y = 7') + ' true.', a: '(0, 7), (3, 4), (5, 2)… and many more, decimals too' },
        { l: 'b)', q: 'Is (4, 1) a solution of ' + m('3x − 2y = 10') + '?', a: '3(4) − 2(1) = 12 − 2 = 10 ✓ Yes' },
        { l: 'c)', q: 'Is (2, 5) a solution of ' + m('4x + y = 12') + '?', a: '4(2) + 5 = 13, not 12 ✗ No' }] },

      { t: 'clue', head: 'Priya\'s clue: the money', q: 'x popcorns at 6 SAR, y juices at 3 SAR, 60 SAR in all.', graph: receipt, clues: [A],
        steps: [{ pt: [2, 16] }, { pt: [4, 12] }, { pt: [5, 9] }, { pt: [8, 4] }, { pt: [10, 0] }, { line: 0, say: 'Every pair that costs 60 SAR is on this line. Which one did Priya sell? <b>We cannot tell.</b>' }],
        end: 'Each extra popcorn means 2 fewer juices: one popcorn costs the same as two juices.',
        say: 'Ask: "What do you notice about the ✓ points?" They go down 2 for every 1 across. (5, 9) costs 57: not a solution.' },

      { t: 'clue', head: 'A second clue: “I sold 12 things”', graph: receipt, clues: [A, Bc],
        steps: [{ line: 0, say: 'Line A: every pair that costs 60 SAR.' }, { pt: [4, 12], c: [0, 1] }, { pt: [8, 4], c: [0, 1] }, { line: 1, say: 'Line B: every pair with 12 things.' }, { meet: [8, 4], say: '(8, 4) is on <b>both</b> lines: it makes both clues true.' }],
        end: 'Two equations together are a <b>system</b>. Its solution is where the lines cross: 8 popcorns and 4 juices.',
        say: 'The point is the pair that passes both tests. One ✗ is enough to rule a pair out.' },

      { t: 'launch', minutes: 25, pages: '2 and 3', sit: 'Ms. Noor bought lunch for a class trip to the National Museum in Riyadh. Sandwiches cost 6 SAR. Juices cost 3 SAR. She paid 60 SAR, then lost the receipt.',
        tasks: ['Write the clue as an equation.', 'Find every pair (s, j) that costs exactly 60 SAR.', 'Plot every pair. What shape do they make?', 'Can you tell what she bought from one clue? Why not?', 'Part 2: the driver says there were 14 items. Use the second clue to find the one pair.'],
        check: ['Every pair in my table costs exactly 60 SAR.', 'My juices go down by the same amount each time.', 'My answer: sandwiches × juices = 48.'] },

      { t: 'discover', head: 'What did you discover?', items: [
        'One equation with two unknowns has [[infinitely many]] solutions. They form a [[line]].',
        'A second equation makes a [[second line]].',
        'The pair that makes [[both]] equations true is where the lines [[cross]].',
        'Two equations together are called a [[system]]. That pair is its [[solution]].'] },

      { t: 'practice', tag: 'Practice 1', head: 'Find the missing number', q: 'Find y so that ' + m('(4, y)') + ' is a solution of ' + m('2x + y = 6') + '.',
        steps: ['Put in x = 4: ' + m('2(4) + y = 6'), 'Work it out: ' + m('8 + y = 6'), 'Subtract 8 from both sides: <b>y = −2</b>', 'Check: 2(4) + (−2) = 8 − 2 = 6 ✓'] },
      { t: 'practice', tag: 'Practice 2', head: 'Test it in both', q: 'Is ' + m('(5, 3)') + ' a solution of the system ' + m('x − y = 2') + ' and ' + m('x + y = 8') + '? What about ' + m('(6, 2)') + '?',
        steps: ['(5, 3): 5 − 3 = 2 ✓ and 5 + 3 = 8 ✓', 'Both true: <b>(5, 3) is the solution</b>.', '(6, 2): 6 + 2 = 8 ✓ but 6 − 2 = 4 ✗', 'One ✗ is enough: <b>(6, 2) is not</b> a solution of the system.'] },

      { t: 'gintro', name: 'Spot the Liar', tag: 'Three tell the truth. One is lying.', rounds: 4, art: ['zero', 'priya', 'gus'],
        story: 'Doctor Undefined has scrambled the receipts. Four friends each make a claim. Test every claim: put the numbers in. Find the liar before the receipt blows away.',
        commit: 'Commit: hold up 1, 2, 3 or 4 fingers for the liar.', say: 'Before the reveal, click the suspect most students picked.' },
      { t: 'round', tpl: 'liar', label: 'Round 1', sec: 60, file: 'Case file: one equation', eq: m('x + 2y = 10'),
        opts: [{ who: 'gus', say: '(10, 0) is a solution.' }, { who: 'priya', say: '(4, 3) is a solution.' }, { who: 'zero', say: '(2, 5) is a solution.' }, { who: 'marcus', say: '(0, 5) is a solution.' }], ans: 2,
        why: '2 + 2(5) = 12, not 10. Zero forgot that y is doubled. The others: 10 + 0, 4 + 6 and 0 + 10 all make 10.' },
      { t: 'round', tpl: 'liar', label: 'Round 2', sec: 60, file: 'Case file: how many?', eq: m('3x + y = 9'),
        opts: [{ who: 'priya', say: 'It has exactly one solution.' }, { who: 'gus', say: '(3, 0) is a solution.' }, { who: 'marcus', say: '(1, 6) is a solution.' }, { who: 'one', say: 'Its solutions make a line.' }], ans: 0,
        why: 'One equation in two variables has infinitely many solutions: (3, 0), (1, 6), (2, 3), (0, 9)… They make a line.' },
      { t: 'round', tpl: 'liar', label: 'Round 3', sec: 75, file: 'Case file: a system', eq: m('x + y = 7') + ' and ' + m('x − y = 1'),
        opts: [{ who: 'zero', say: '(4, 3) solves the system.' }, { who: 'gus', say: '(5, 2) fits the first equation.' }, { who: 'marcus', say: '(6, 1) solves the system, because 6 + 1 = 7.' }, { who: 'priya', say: '(2, 1) fits the second equation.' }], ans: 2,
        why: '(6, 1) fits x + y = 7, but 6 − 1 = 5, not 1. A system needs <b>both</b>. (4, 3): 7 ✓ and 1 ✓.' },
      { t: 'round', tpl: 'liar', label: 'Round 4 · the last one', sec: 75, file: 'Case file: the snack stand', eq: m('6x + 3y = 60') + ' and ' + m('x + y = 12'),
        opts: [{ who: 'gus', say: '(8, 4) costs 60 SAR.' }, { who: 'priya', say: '(4, 12) costs 60 SAR.' }, { who: 'one', say: '(8, 4) has 12 things.' }, { who: 'marcus', say: '(4, 12) has 12 things.' }], ans: 3,
        why: '4 + 12 = 16 things, not 12. (4, 12) is on the money line but not the things line. Only (8, 4) is on both.' },
      { t: 'gend', name: 'Case closed!', big: 'A solution makes the equation <b>true</b>: put the numbers in and check. One equation in two variables has <b>infinitely many</b> solutions (a line). A <b>system</b> needs a pair that makes <b>every</b> equation true: where the lines cross.' },

      { t: 'exit', head: 'Exit question', qs: [
        ['Is (2, 3) a solution of ' + m('4x − y = 5') + '? Show it.', '4(2) − 3 = 8 − 3 = 5 ✓ Yes.'],
        ['Find two pairs that solve ' + m('x + 3y = 9') + '. How many pairs are there?', 'For example (0, 3) and (9, 0), or (3, 2). Infinitely many: they make a line.'],
        ['Why does ' + m('x + y = 10') + ' alone not tell you two secret numbers? What would help?', 'It has many solutions: (1, 9), (4, 6)… A second equation, like x − y = 2, picks one pair: (6, 4).']] }
    ]
  });
})();
