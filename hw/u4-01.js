/* Homework: Unit 4 Lesson 1, One Equation Isn't Enough. The clue tasks (k: 'clue', sfa-algebra.js) let students drag a
   point and watch the substitution happen live: the dots that work line up, and a second clue pins down one point. */
SFA_HW({
  id: 'g61', unit: 4, lesson: 1, topic: 'One equation isn\'t enough', title: 'The Lost Receipt', who: 'priya',
  intro: ['Priya runs the snack stand at the Sandy Flats arcade. Popcorn costs *6 SAR*. Juice costs *3 SAR*. Last night she took *60 SAR*, then the wind blew the receipt into the sea.',
    'How much popcorn and how much juice did she sell? One clue is not enough. Drag the point to test pairs, watch the line of possibilities appear, and use a second clue to crack it.'],
  goal: 'Test if a pair (x, y) is a solution, and see why we need two equations.', fit: true,
  bigIdea: 'One equation in two variables has many solutions (a line). A second equation can narrow it to one pair.',
  levels: [
    { name: 'Test a pair', learn: ['A *solution* of an equation like 2x + 3y = 12 is a pair *(x, y)* that makes it true.', 'Put the numbers in: *x first, y second*. Then work out both sides.'],
      tasks: [
        { k: 'choice', q: 'In the pair *(3, 5)*, what is x and what is y?', opts: ['x = 5 and y = 3', 'x = 3 and y = 5', 'x = 8 and y = 0'], ans: 1,
          no: ['The x value always comes first in a pair.', null, 'Do not add them. The pair has two separate numbers.'], why: 'An ordered pair is (x, y): x first, y second.' },
        { k: 'clue', mode: 'find', n: 3, q: 'Drag the yellow point. Find *3 pairs* that make *x + y = 7* true. Watch the working change as you move.', clues: [{ a: 1, b: 1, c: 7 }], x: [0, 8], y: [0, 8], start: [1, 1],
          after: 'Your three answers line up. Every point on this line adds to 7.', why: 'A pair is a solution when putting it in makes the equation true: 3 + 4 = 7 ✓.' },
        { k: 'clue', mode: 'find', n: 3, q: 'Now *2x + 3y = 12*. Test pairs by dragging. Find 3 that work. (Is (3, 2) one? Is (1, 4)?)', clues: [{ a: 2, b: 3, c: 12 }], x: [0, 7], y: [0, 5], start: [1, 4],
          after: '(0, 4), (3, 2) and (6, 0) all work, and they line up too. (1, 4) gives 2 + 12 = 14: not a solution.', hint: 'Multiply first: 2 times x, 3 times y. Then add.', why: 'Put x in, put y in, multiply, add. It must make exactly 12.' },
        { k: 'choice', q: 'Is *(1, 4)* a solution of *2x + 3y = 12*?', opts: ['Yes: it has a 4 in it', 'No: 2 + 12 = 14, not 12', 'Yes: every pair works'], ans: 1,
          no: ['Test it: 2(1) + 3(4) = 2 + 12. Is that 12?', null, 'Not every pair. Test it: 2(1) + 3(4) = 14.'], why: '2(1) + 3(4) = 14, and 14 ≠ 12. So (1, 4) is not a solution.' },
        { k: 'number', q: 'Look at *x + y = 7*. If *x = 2*, what must y be?', ans: 5, hint: '2 + ? = 7', why: '(2, 5) is a solution, because 2 + 5 = 7.' }
      ] },
    { name: 'So many pairs', learn: ['One equation with two letters has *many* solutions.', 'Priya\'s clue: *6x + 3y = 60* (x = popcorns, y = juices). Money left for juice = 60 − 6x.'],
      tasks: [
        { k: 'clue', mode: 'find', n: 4, q: 'Priya\'s clue: *6x + 3y = 60* (x popcorns, y juices). Drag the point to test pairs. Find *4 pairs* that cost exactly 60 SAR.', clues: [{ a: 6, b: 3, c: 60, say: '(the money)' }], x: [0, 12], y: [0, 22], ys: 2, start: [2, 6], xl: 'popcorn x', yl: 'juice y',
          names: function (x, y) { return x + ' popcorn, ' + y + ' juice'; },
          after: 'Every pair that costs 60 SAR sits on *one straight line*. Priya could have sold any of them, so one clue is not enough.', hint: '6 times the popcorn plus 3 times the juice must make 60.', why: 'For example (4, 12): 6(4) + 3(12) = 24 + 36 = 60 ✓.' },
        { k: 'fill', q: 'Fill in more pairs that cost exactly 60 SAR. Juices = (60 − 6x) ÷ 3.', head: ['Popcorn x', 'Juice y'], rows: [[0, { a: 20 }], [2, { a: 16 }], [6, { a: 8 }], [10, { a: 0 }]],
          hint: 'Work out 6 × x, take it from 60, then divide by 3.', why: 'Each extra popcorn means 2 fewer juices (6 SAR = two 3 SAR juices).' },
        { k: 'choice', q: 'How many pairs (x, y) make *x + y = 7* true?', opts: ['Only one', 'Exactly 7', 'Infinitely many'], ans: 2,
          no: ['Try (2, 5), (3, 4), (0, 7)... there are more.', 'Decimals work too: (2.5, 4.5). Keep going.', null], why: 'Any pair that adds to 7 works, decimals and negatives too: infinitely many.' }
      ] },
    { name: 'The line of answers', learn: ['Every solution is a point. All the solutions together make a *line*.', 'To graph, find two pairs that work, plot them, and join them.'],
      tasks: [
        { k: 'plane', q: 'Graph *x + y = 7*: tap two points on it. (Same as y = −x + 7.)', range: [-2, 8], m: -1, b: 7, op: '=', parts: ['line'], hint: 'Try (0, 7) and (7, 0). Both add to 7.' },
        { k: 'clue', mode: 'find', n: 4, q: 'Find 4 points on *2x + y = 6*. Negative numbers count too: try x = 4 and x = 5.', clues: [{ a: 2, b: 1, c: 6 }], x: [-2, 6], y: [-6, 10], ys: 2, start: [0, 0],
          after: 'The line keeps going both ways, through (4, −2) and (5, −4). There are infinitely many solutions.', hint: 'Pick an x, work out 2x, then y is whatever makes 6.', why: '(4, −2): 2(4) + (−2) = 8 − 2 = 6 ✓.' },
        { k: 'sort', q: 'Which pairs are solutions of *x + 2y = 8*?', bins: ['✓ Solution', '✗ Not a solution'],
          cards: [{ t: '(8, 0)', b: 0 }, { t: '(2, 3)', b: 0, why: '2 + 2(3) = 2 + 6 = 8 ✓' }, { t: '(4, 2)', b: 0 }, { t: '(0, 4)', b: 0 },
            { t: '(3, 3)', b: 1, why: '3 + 2(3) = 9, not 8.' }, { t: '(6, 2)', b: 1, why: '6 + 2(2) = 10, not 8.' }, { t: '(1, 4)', b: 1, why: '1 + 2(4) = 9. Remember y is doubled.' }],
          why: 'Put each pair in: x + 2 times y must make 8.' },
        { k: 'choice', q: 'The line shows every solution of *x + y = 7*. Is the point *(3, 1)* a solution?', fig: { range: [-1, 8], lines: [{ m: -1, b: 7, lab: 'x + y = 7' }], pts: [[3, 1, '(3, 1)']], x: 'x', y: 'y' },
          opts: ['Yes: it is near the line', 'No: it is not on the line', 'Yes: 3 and 1 are whole numbers'], ans: 1,
          no: ['Near is not enough. 3 + 1 = 4, not 7.', null, 'Test it: 3 + 1 = 4, not 7.'], why: '3 + 1 = 4 ≠ 7. Points off the line are not solutions.' }
      ] },
    { name: 'The second clue', learn: ['A *system* is two equations that must be true *at the same time*.', 'Test a pair in *both* equations. It must pass both.'],
      tasks: [
        { k: 'choice', q: 'Priya remembers: "I sold *12 things* in total." Which equation says that?', opts: ['6x + 3y = 12', 'x + y = 12', 'x = 12y'], ans: 1,
          no: ['6x + 3y is money. The new clue counts things.', null, 'That says popcorn is 12 times juice.'], why: 'Popcorns plus juices make 12: x + y = 12.' },
        { k: 'clue', mode: 'meet', q: 'Two clues now: *6x + 3y = 60* (the money) and *x + y = 12* (the number of things). Drag the point to find the *one* pair that makes both true.', clues: [{ a: 6, b: 3, c: 60, say: '(money)' }, { a: 1, b: 1, c: 12, say: '(things)' }], x: [0, 12], y: [0, 22], ys: 2, start: [2, 2], xl: 'popcorn x', yl: 'juice y', ans: [8, 4],
          names: function (x, y) { return x + ' popcorn, ' + y + ' juice'; },
          after: '(8, 4) is the only pair on both lines: 8 popcorns and 4 juices. That is the solution of the system.', hint: 'First find points where clue A is ✓. Then slide along them until clue B is ✓ too.', why: '6(8) + 3(4) = 60 ✓ and 8 + 4 = 12 ✓.' },
        { k: 'choice', q: 'Is *(6, 8)* a solution of the system *6x + 3y = 60* and *x + y = 12*?', opts: ['Yes: it passes clue 1', 'No: it fails x + y = 12', 'No: it fails both'], ans: 1,
          no: ['It passes clue 1 (36 + 24 = 60), but test clue 2 too.', null, 'Test clue 1: 6(6) + 3(8) = 36 + 24 = 60 ✓.'], why: '6 + 8 = 14, not 12. One ✗ is enough to say no.' },
        { k: 'clue', mode: 'meet', q: 'A new system: *x − y = 2* and *x + y = 8*. Find the pair that makes both true.', clues: [{ a: 1, b: -1, c: 2 }, { a: 1, b: 1, c: 8 }], x: [0, 9], y: [0, 9], start: [1, 7], ans: [5, 3],
          hint: 'Two numbers that add to 8 and are 2 apart.', why: '5 − 3 = 2 ✓ and 5 + 3 = 8 ✓.' },
        { k: 'choice', q: 'Why could Priya not find the answer from the first clue alone?', opts: ['It has many solutions', 'It has no solutions', 'The numbers were too big'], ans: 0,
          no: [null, 'It has lots: (0, 20), (4, 12), (8, 4)...', 'Size is not the problem. Count the pairs that work.'], why: 'One equation gives a whole line of answers. A second clue picks one.' }
      ] },
    { name: 'The closing time boss', boss: true, learn: ['Mixed questions. Put the numbers in, work out both sides, and test every equation.'],
      tasks: [
        { k: 'number', q: 'Find y so that *(4, y)* is a solution of *3x − 2y = 10*.', ans: 1, hint: '12 − 2y = 10. Subtract 12, then divide by −2.', why: '3(4) − 2(1) = 12 − 2 = 10 ✓' },
        { k: 'clue', mode: 'meet', q: 'Find the solution of the system *y = 2x + 1* and *x + y = 7*.', clues: [{ m: 2, b: 1, y: 1 }, { a: 1, b: 1, c: 7 }], x: [0, 8], y: [0, 12], ys: 2, start: [4, 1], ans: [2, 5],
          hint: 'For y = 2x + 1, pick x, then y must be 2x + 1. Which of those pairs also adds to 7?', why: '2(2) + 1 = 5 ✓ and 2 + 5 = 7 ✓.' },
        { k: 'sort', q: 'The system is *x − y = 2* and *x + y = 8*. Sort each pair.', bins: ['Fits both', 'Fits one only', 'Fits neither'],
          cards: [{ t: '(5, 3)', b: 0, why: '5 − 3 = 2 ✓ and 5 + 3 = 8 ✓' }, { t: '(4, 2)', b: 1, why: '4 − 2 = 2 ✓, but 4 + 2 = 6 ✗' }, { t: '(6, 2)', b: 1, why: '6 − 2 = 4 ✗, but 6 + 2 = 8 ✓' },
            { t: '(10, 8)', b: 1, why: '10 − 8 = 2 ✓, but 10 + 8 = 18 ✗' }, { t: '(1, 1)', b: 2, why: '1 − 1 = 0 ✗ and 1 + 1 = 2 ✗' }, { t: '(0, 0)', b: 2 }],
          why: 'Only (5, 3) passes both. It is the solution of the system.' },
        { k: 'choice', q: 'Zero says: "*(6, 2)* solves the system *x + y = 8* and *x − y = 2*, because 6 + 2 = 8." Is he right?', opts: ['Yes: 6 + 2 = 8', 'No: 6 − 2 = 4, not 2', 'No: 6 + 2 is not 8'], ans: 1,
          no: ['That is only one equation. Test the other one.', null, '6 + 2 = 8 is true. Test the other equation.'], why: 'It must pass both. 6 − 2 = 4 ✗, so it is not a solution of the system.' }
      ] }
  ]
});
