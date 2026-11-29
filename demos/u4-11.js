/* Demo: Unit 4 Lesson 11, Choose Your Method. The key learning: graphing, substitution and elimination give the same
   solution; look first and choose: a letter alone → substitution, opposite or equal coefficients → elimination, an
   estimate or a picture → graphing (exact answers need algebra). Context: Lina graphs, Faisal substitutes, Maya
   eliminates; two desert-camp water tanks for the graphing estimate. */
SFA_DEMO({
  id: 'u4-11', unit: 4, lesson: 11, title: 'Choose Your Method',
  big: 'All three methods give the same answer. Look first, then pick the one with the fewest steps.',
  scenes: [
    { say: ['Today: choose your method. We know three ways to solve a system. Which one is fastest?',
        'Three students each have a favourite. Lina always graphs. Faisal always substitutes. Maya always eliminates.'],
      show: [{ t: 'h', text: 'Choose Your Method', sub: 'Look first, then choose' }, { t: 'p', text: '*Lina* graphs. *Faisal* substitutes. *Maya* eliminates. Who wins?' }] },
    { say: ['First, the good news. All three methods give the same answer. So choose the one with the fewest steps.',
        'Graphing is best when you want to see the lines, or an estimate is enough.',
        ['Substitution is best when a letter is already alone, like y = 3x − 1.', 'Substitution is best when a letter is already alone, like y equals 3 x minus 1.'],
        'Elimination is best when both equations are lined up, with opposite or equal coefficients.'],
      show: [{ t: 'big', text: 'Every method gives the *same* answer.' },
        { t: 'cols', items: [{ h: 'Graphing', p: 'to *see* it, or an estimate is enough' }, { h: 'Substitution', p: 'a letter is alone: *y = …*' }, { h: 'Elimination', p: 'ax + by = c, *opposite* or *equal* coefficients' }] }] },
    { say: [['Look at *y = x + 2* and *3x + y = 14*. What do you notice? y is already alone. So Faisal wins: substitution.', 'Look at y equals x plus 2, and 3 x plus y equals 14. What do you notice? y is already alone. So Faisal wins: substitution.'],
        'Here is the system.',
        ['Replace y with x + 2, in brackets.', 'Replace y with x plus 2, in brackets.'],
        ['Collect like terms: 4x + 2 = 14. Subtract 2 and divide by 4: x = 3.', 'Collect like terms: 4 x plus 2 equals 14. Subtract 2 and divide by 4: x equals 3.'],
        ['Put 3 into y = x + 2: y = 5.', 'Put 3 into y equals x plus 2: y equals 5.'],
        ['Check: 9 + 5 = 14. The answer is (3, 5). Elimination works too, but first you would need to rearrange: one extra step.', 'Check: 9 plus 5 equals 14. The answer is 3 comma 5. Elimination works too, but first you would need to rearrange: one extra step.']],
      show: [{ t: 'p', text: 'I notice: *y is alone*. I choose: *substitution*.' },
        { t: 'moves', start: 'y = x + 2 and 3x + y = 14', rows: [
          ['Replace y with x + 2', '3x + (x + 2) = 14'],
          ['Collect, subtract 2, divide by 4', '4x = 12, so x = 3'],
          ['Put 3 in y = x + 2', 'y = 5'],
          ['Check in 3x + y = 14', '9 + 5 = 14 ✓ → (3, 5)']] }] },
    { say: [['Now *4x + y = 14* and *2x − y = 4*. What do you notice? Plus y and minus y are opposites. Maya wins: elimination.', 'Now 4 x plus y equals 14, and 2 x minus y equals 4. What do you notice? Plus y and minus y are opposites. Maya wins: elimination.'],
        'Here is the system.',
        ['Add the equations. The y terms cancel: 6x = 18.', 'Add the equations. The y terms cancel: 6 x equals 18.'],
        ['Divide by 6: x = 3.', 'Divide by 6: x equals 3.'],
        ['Put 3 into 4x + y = 14: y = 2. The answer is (3, 2). Check: 6 − 2 = 4.', 'Put 3 into 4 x plus y equals 14: 12 plus y equals 14, so y equals 2. The answer is 3 comma 2. Check: 6 minus 2 equals 4.']],
      show: [{ t: 'p', text: 'I notice: *+y and −y*. I choose: *elimination*.' },
        { t: 'moves', start: '4x + y = 14 and 2x − y = 4', rows: [
          ['Add the equations', '6x = 18'],
          ['Divide both sides by 6', 'x = 3'],
          ['Put 3 in 4x + y = 14', 'y = 2 → (3, 2) ✓']] }] },
    { say: ['When is a graph enough? At a desert camp, Tank A has 900 litres and loses 100 litres each hour.',
        'Tank B has 100 litres and gains 200 litres each hour. The leader swaps the hoses when the tanks are equal. She only needs the time to the nearest half hour.',
        ['The lines cross a little after 2 and a half hours, at about 630 litres. That is good enough for the leader. Lina wins.', 'The lines cross a little after 2 and a half hours, at about 630 litres. That is good enough for the leader. Lina wins.']],
      show: [{ t: 'graph', range: [0, 12], x: 'hours', y: '100 L', items: [{ line: [-1, 9], lab: 'Tank A', labAt: 6 }, { line: [2, 1], lab: 'Tank B', labAt: 4.2 }, { pt: [8 / 3, 19 / 3, 'about (2.7, 6.3)'] }],
        side: 'Tank A = 9 − t\nTank B = 1 + 2t\n(in hundreds of litres)\nCrossing: *about 2.5 to 3 hours*.' }] },
    { say: ['But the crossing is between grid lines. The graph only gives an estimate. For an exact answer, use algebra.',
        ['Both are equal to something, so set them equal: 9 − t = 1 + 2t.', 'Both are equal to something, so set them equal: 9 minus t equals 1 plus 2 t.'],
        ['Add t and subtract 1: 8 = 3t.', 'Add t and subtract 1: 8 equals 3 t.'],
        ['Divide by 3: t = 8/3, which is 2⅔ hours. That is 2 hours 40 minutes.', 'Divide by 3: t equals 8 thirds, which is 2 and two thirds hours. That is 2 hours 40 minutes.']],
      show: [{ t: 'p', text: 'Graph: *estimate*. Algebra: *exact*.' },
        { t: 'eq', lines: [['9 − t = 1 + 2t', 'set them equal'], ['8 = 3t', 'add t, subtract 1'], ['t = 8/3 = 2⅔ h', '2 h 40 min']] }] },
    { say: [['Your turn. Pause and try it. For each system, choose a method and say why. Then solve.', 'Your turn. Pause and try it. For each system, choose a method and say why. Then solve.']], pause: true,
      show: [{ t: 'check', q: 'A. *y = 2x − 1* and *x + y = 8*\nB. *3x + 2y = 12* and *x − 2y = 4*',
        a: 'A. Substitution: y is alone. x + (2x − 1) = 8 → 3x = 9 → x = 3, y = 5. Answer (3, 5). Check: 3 + 5 = 8 ✓.\nB. Elimination: +2y and −2y are opposites, so add. 4x = 16 → x = 4. Then 4 − 2y = 4 → y = 0. Answer (4, 0). Check: 12 + 0 = 12 ✓.' }] },
    { say: ['Remember: every method gives the same answer. Look first. A letter alone: substitution. Opposites or the same: elimination. Just an estimate: graphing.'],
      show: [{ t: 'big', text: 'Look first. Alone → *substitution*. Opposite or equal → *elimination*. Estimate → *graphing*.' }] }
  ]
});
