/* Homework: Unit 4 Lesson 2, One, None or Infinitely Many. The balance tasks (k: 'balance', sfa-algebra.js) put the
   equation on a scale of algebra tiles: students choose each move, do it to both sides, and watch the tiles. */
SFA_HW({
  id: 'g62', unit: 4, lesson: 2, topic: 'One, none or infinitely many', title: 'The Mind-Reading Machine', who: 'zero',
  intro: ['Zero built a mind-reading machine for the arcade. You feed it an equation, and it shows the secret number x.',
    'But some equations make it flash *EVERY NUMBER!* and some make it jam with *NO NUMBER!* Put each one on the balance, solve it move by move, and tell the machine which kind it is.'],
  goal: 'Solve linear equations and tell if they have one solution, no solution or infinitely many.', fit: true,
  bigIdea: 'Simplify until you see x = a number (one solution), a true statement like 6 = 6 (infinitely many) or a false one like 1 = −3 (none).',
  levels: [
    { name: 'Warm up the machine', learn: ['The equation is a *balance*: both sides weigh the same. Do the *same move to both sides* and it stays level.', 'Pick a move, type the amount, then press *Do it to both sides*. Try tapping one tile on its own: the scale tips.'],
      tasks: [
        { k: 'balance', q: 'Solve *2x + 7 = 15* on the balance. Get x on its own.', eq: '2x + 7 = 15', ans: 4, hint: 'Take away the 7 ones from both sides first. Then split what is left into 2 equal groups.', why: 'Each x tile balances 4 ones. Check: 2(4) + 7 = 15 ✓' },
        { k: 'balance', q: 'Solve *3x + 5 = x + 13*. There are x tiles on both sides.', eq: '3x + 5 = x + 13', ans: 4, hint: 'Take one x tile off both sides first (subtract x).', why: 'Check: 3(4) + 5 = 17 and 4 + 13 = 17 ✓' },
        { k: 'choice', q: 'What is a good first move for *5x − 2 = 3x + 8*?', opts: ['Add 2 to the left only', 'Subtract 3x from both sides', 'Subtract 5x from the left only'], ans: 1,
          no: ['Both sides, always. And + 2 to the left side only breaks the balance.', null, 'Do the same to both sides.'], why: 'It gives 2x − 2 = 8. Then add 2 and divide by 2.' },
        { k: 'balance', q: 'Now solve *5x − 2 = 3x + 8* on the balance. The red tiles are negative.', eq: '5x - 2 = 3x + 8', ans: 5, hint: 'Subtract 3x from both sides. Then add 2 to both sides: a +1 and a −1 make zero.', why: 'Check: 5(5) − 2 = 23 and 3(5) + 8 = 23 ✓' }
      ] },
    { name: 'When x vanishes', learn: ['If the x tiles all vanish and what is left is *true* (6 = 6): *infinitely many* solutions. Every number works.', 'If the x tiles vanish and what is left is *false* (1 = −3): *no solution*.'],
      tasks: [
        { k: 'balance', mode: 'test', goal: 'decide', q: 'Lina asks: is a number plus 3 ever equal to the same number plus 5? Slide x to test *x + 3 = x + 5*. Try at least 4 values.', eq: 'x + 3 = x + 5', ans: 'none', range: [-5, 10], from: 2, why: 'The right side is always 2 heavier. Subtract x: 3 = 5, false. No number works.' },
        { k: 'balance', q: 'Solve *2x + 6 = 2(x + 3)*. The bags are brackets: 2 bags, each holding x + 3.', eq: '2x + 6 = 2(x + 3)', ans: 'inf', classify: true, hint: 'Open the brackets first. Then take 2x off both sides.', why: 'Both sides are the same expression, 2x + 6. Every number works.' },
        { k: 'balance', q: 'Solve *4x + 1 = 4x − 3*.', eq: '4x + 1 = 4x - 3', ans: 'none', classify: true, hint: 'Subtract 4x from both sides and see what is left.', why: 'The same 4x cannot give 1 and −3. No number works.' },
        { k: 'balance', mode: 'test', goal: 'decide', q: 'Yousef\'s trick: think of x, double it, add 6, take away 2x. Slide x to test *2x + 6 − 2x = 6*. Try at least 4 values.', eq: '2x + 6 - 2x = 6', ans: 'inf', range: [-5, 10], from: 3, why: '2x − 2x = 0, so it is 6 = 6: true for every x. It always balances.' }
      ] },
    { name: 'Sort the jam', learn: ['*Open brackets first*, then collect the x terms on one side.', 'See what is left: x = a number, true or false.'],
      tasks: [
        { k: 'sort', q: 'Simplify each equation in your head. Then sort it.', bins: ['One solution', 'No solution', 'Infinitely many'],
          cards: [{ t: '3x + 4 = x + 10', b: 0, why: '2x = 6, so x = 3.' }, { t: '6 − x = x + 2', b: 0, why: '4 = 2x, so x = 2.' }, { t: '5(x − 1) = 5x − 5', b: 2, why: '5x − 5 = 5x − 5: the same both sides.' },
            { t: '3x + 2x + 1 = 5x + 1', b: 2, why: '5x + 1 = 5x + 1: the same both sides.' }, { t: '2x + 9 = 2x − 1', b: 1, why: 'Subtract 2x: 9 = −1, false.' },
            { t: '4(x + 2) = 4x + 6', b: 1, why: '4x + 8 = 4x + 6, so 8 = 6: false.' }, { t: '7x = 3x', b: 0, why: '4x = 0, so x = 0. Zero is still one solution!' }],
          why: 'x = a number: one. True statement: infinitely many. False statement: none.' },
        { k: 'balance', q: 'Solve *3(x + 4) = 3x + 10*.', eq: '3(x + 4) = 3x + 10', ans: 'none', classify: true, hint: 'Open the brackets: 3 bags of x + 4 is 3x + 12.', why: '3x + 12 = 3x + 10. Subtract 3x: 12 = 10, false. The machine jams.' },
        { k: 'balance', q: 'Solve *7x = 3x*. Careful: what is left when x = 0?', eq: '7x = 3x', ans: 0, classify: true, hint: 'Subtract 3x from both sides, then divide.', why: '4x = 0, so x = 0. Zero is still one solution: x = a number.' },
        { k: 'choice', q: 'Priya solves *6x + 2 = 6x + 2* and gets *0 = 0*. She writes "x = 0". What should she write?', opts: ['x = 0 is the only answer', 'Infinitely many solutions', 'No solution'], ans: 1,
          no: ['0 = 0 has no x in it. Try x = 5 in the start: 32 = 32. It works too.', null, '0 = 0 is true, not false.'], why: '0 = 0 is a true statement, so every number works.' }
      ] },
    { name: 'Build your own', learn: ['For *no solution*: same x part on both sides, different numbers (2x + 1 = 2x + 4).', 'For *infinitely many*: make both sides exactly the same.'],
      tasks: [
        { k: 'choice', q: 'Which equation has *no solution*?', opts: ['4x + 5 = 4x + 5', '4x + 5 = 2x + 5', '4x + 5 = 4x + 1'], ans: 2,
          no: ['Both sides are the same: infinitely many.', '2x = 0 gives x = 0: one solution.', null], why: 'Subtract 4x: 5 = 1, false. No solution.' },
        { k: 'number', q: 'What number in the box makes *2(x + 3) = 2x + □* true for every x?', ans: 6, hint: 'Distribute the left side first.', why: '2(x + 3) = 2x + 6. With 6 in the box, both sides match.' },
        { k: 'balance', mode: 'test', goal: 'find', q: 'Slide x until the scale balances: *3x + 2 = x + 10*. Every x tile shows the same number.', eq: '3x + 2 = x + 10', ans: 4, range: [-2, 8], from: 0, why: 'Only x = 4 balances it: 14 = 14. Every other value tips the scale. One solution.' },
        { k: 'balance', q: 'Solve *7 − x = x + 1*. The red x tile is −x: add x to both sides to cancel it.', eq: '7 - x = x + 1', ans: 3, classify: true, hint: 'Add x to both sides. A −x and an x make zero.', why: 'Check: 7 − 3 = 4 and 3 + 1 = 4 ✓. One solution.' }
      ] },
    { name: 'The jammed machine boss', boss: true, learn: ['Mixed equations. Open brackets, collect x terms, then decide: one, none or infinitely many.'],
      tasks: [
        { k: 'balance', q: 'Solve *2(3x − 1) = 4x + 6*.', eq: '2(3x - 1) = 4x + 6', ans: 4, classify: true, why: 'Check: 2(12 − 1) = 22 and 16 + 6 = 22 ✓' },
        { k: 'balance', q: 'The machine jams on *5x − 4 = 5(x − 1)*. Solve it and find out why.', eq: '5x - 4 = 5(x - 1)', ans: 'none', classify: true, why: '5x − 4 = 5x − 5. Subtract 5x: −4 = −5, false.' },
        { k: 'number', q: 'Solve *9 − 2x = x + 3*. x = ?', ans: 2, hint: 'Add 2x to both sides: 9 = 3x + 3.', why: '6 = 3x, so x = 2. Check: 5 = 5 ✓' },
        { k: 'balance', q: 'How many solutions has *6x + 2 − x = 5x + 2*?', eq: '6x + 2 - x = 5x + 2', ans: 'inf', classify: true, hint: 'Collect the left side first: 6x − x = 5x.', why: 'The left side is 5x + 2, the same as the right. Every number works.' }
      ] }
  ]
});
