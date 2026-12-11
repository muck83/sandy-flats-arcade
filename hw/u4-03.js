/* Homework: Unit 4 Lesson 3, Brackets and Fractions. The balance tasks (k: 'balance', sfa-algebra.js): brackets are
   bags of tiles that burst open, fractions and decimals clear when every term on both sides is multiplied. */
SFA_HW({
  id: 'g63', unit: 4, lesson: 3, topic: 'Brackets and fractions', title: 'Camp Cost Splitter', who: 'marcus',
  intro: ['The friends are planning a desert camping weekend, and Marcus is in charge of the money. Every cost is split, shared or bracketed.',
    'His notebook is full of equations with brackets, fractions and decimals. Put each one on the balance and solve it one move at a time, so nobody pays too much.'],
  goal: 'Solve equations with brackets, fractions and decimals, one move at a time, and check the answer.', fit: true,
  bigIdea: 'Open brackets by multiplying every term inside, clear fractions by multiplying every term, then solve and check.',
  levels: [
    { name: 'Open the brackets', learn: ['*3(x + 2)* means 3 bags, each holding x + 2. Open them and you have 3x + 6: multiply *every* term inside.', '*Like terms* have the same letter part: 3x and 2x can be added, and +1 with −1 makes zero.'],
      tasks: [
        { k: 'choice', q: 'What is *3(x − 4)* without brackets?', opts: ['3x − 4', '3x − 12', '3x + 12', 'x − 12'], ans: 1,
          no: ['The 3 multiplies the 4 too.', null, '3 times −4 is −12, not +12.', 'The 3 multiplies the x too.'], why: '3 × x = 3x and 3 × (−4) = −12.' },
        { k: 'choice', q: 'What is *−2(x − 5)* without brackets?', opts: ['−2x − 10', '−2x + 5', '−2x + 10'], ans: 2,
          no: ['−2 times −5 is positive.', 'Multiply the 5 by −2 too.', null], why: '−2 × x = −2x and −2 × (−5) = +10.' },
        { k: 'balance', q: 'Solve *2(x + 5) − x = 13*. Open the bags first.', eq: '2(x + 5) - x = 13', ans: 3, hint: 'Open the brackets, then collect like terms on the left.', why: 'Check: 2(3 + 5) − 3 = 16 − 3 = 13 ✓' },
        { k: 'balance', q: 'Marcus rents 4 sleeping bags. Each costs x SAR plus 1 SAR for cleaning. Total: *4(x + 1) = 20*. Find x.', eq: '4(x + 1) = 20', ans: 4, hint: 'Open the brackets: 4x + 4. Then take 4 off both sides.', why: 'Each bag costs 4 SAR. Check: 4(4 + 1) = 20 ✓' }
      ] },
    { name: 'Distribute and collect', learn: ['Order: *open brackets*, then *collect like terms*, then undo + or −, then undo × or ÷.', 'Watch the sign in front of the bracket: −2(x − 5) = −2x + 10.'],
      tasks: [
        { k: 'balance', q: 'Solve *4(x − 3) + 2x = 24*.', eq: '4(x - 3) + 2x = 24', ans: 6, hint: 'Open, then collect: 4x + 2x = 6x.', why: 'Check: 4(6 − 3) + 12 = 12 + 12 = 24 ✓' },
        { k: 'balance', q: 'Solve *5(x + 2) = 3x + 20*.', eq: '5(x + 2) = 3x + 20', ans: 5, hint: 'Open the brackets, then subtract 3x from both sides.', why: 'Check: 5(7) = 35 and 15 + 20 = 35 ✓' },
        { k: 'balance', q: 'Solve *−2(x − 5) = 16*. Careful with the negative.', eq: '-2(x - 5) = 16', ans: -3, hint: 'Open: −2 times −5 is +10. At the end, divide by −2.', why: 'Check: −2(−3 − 5) = −2(−8) = 16 ✓' }
      ] },
    { name: 'Fraction busters', learn: ['To clear a fraction, multiply *every term on both sides* by its denominator.', 'Or open the bracket first: ½(6x + 8) = 3x + 4.'],
      tasks: [
        { k: 'balance', q: 'Solve *½(6x + 8) = x − 2*.', eq: '1/2(6x + 8) = x - 2', ans: -3, hint: 'Half of the bag: open it to get 3x + 4. Or multiply both sides by 2.', why: 'Check: ½(−18 + 8) = −5 and −3 − 2 = −5 ✓' },
        { k: 'balance', q: 'Three friends split the tent and 30 SAR of firewood. Each pays 25 SAR: *⅓(x + 30) = 25*. Find the tent price x.', eq: '1/3(x + 30) = 25', ans: 45, hint: 'Multiply both sides by 3: 3 thirds make a whole bag.', why: 'The tent is 45 SAR. Check: ⅓(75) = 25 ✓' },
        { k: 'balance', q: 'Solve *x/4 + 5 = 8* by clearing the fraction.', eq: 'x/4 + 5 = 8', ans: 12, hint: 'Multiply both sides by 4. Every term gets multiplied: x/4, 5 and 8.', why: 'Check: 12/4 + 5 = 3 + 5 = 8 ✓' },
        { k: 'number', q: 'Solve *⅔(x − 3) = 8*. x = ?', ans: 15, hint: 'Multiply both sides by 3: 2(x − 3) = 24. Then divide by 2.', why: 'x − 3 = 12, so x = 15. Check: ⅔(12) = 8 ✓' }
      ] },
    { name: 'Decimals and detectives', learn: ['To clear decimals like 0.3, multiply *every term on both sides* by 10.', 'Always *check*: put your answer back into the first equation.'],
      tasks: [
        { k: 'balance', q: 'Firewood costs 0.3 SAR per stick plus a 1.5 SAR bag. Marcus paid 4.2 SAR: *0.3x + 1.5 = 4.2*. How many sticks?', eq: '0.3x + 1.5 = 4.2', ans: 9, dec: true, hint: 'Multiply both sides by 10 to clear the decimals.', why: '9 sticks. Check: 0.3(9) + 1.5 = 2.7 + 1.5 = 4.2 ✓' },
        { k: 'choice', q: 'Zero solved *2(x + 6) = 20* like this: 2x + 6 = 20, then 2x = 14, then x = 7. Where is the mistake?', opts: ['Line 2: 20 − 6 is not 14', 'Line 1: 2 × 6 is 12, not 6', 'Line 3: 14 ÷ 2 is not 7'], ans: 1,
          no: ['20 − 6 = 14 is right. Look earlier.', null, '14 ÷ 2 = 7 is right. Look earlier.'], why: 'The 2 multiplies both terms: 2x + 12 = 20.' },
        { k: 'number', q: 'Fix Zero\'s work. Solve *2(x + 6) = 20*. x = ?', ans: 4, hint: '2x + 12 = 20. Subtract 12, then divide by 2.', why: '2x = 8, so x = 4. Check: 2(10) = 20 ✓' },
        { k: 'choice', q: 'Check: is *x = 5* a solution of *3(x − 1) = 2x + 2*?', opts: ['Yes: both sides are 12', 'No: 3(5) − 1 = 14', 'No: the sides are 12 and 10'], ans: 0,
          no: [null, 'Do the bracket first: 5 − 1 = 4, then 3 × 4.', '2(5) + 2 = 12, not 10.'], why: '3(4) = 12 and 10 + 2 = 12 ✓' }
      ] },
    { name: 'The campfire boss', boss: true, learn: ['Brackets, fractions and decimals all at once. Plan your first move, then go step by step.'],
      tasks: [
        { k: 'balance', q: 'Solve *0.5(4x − 6) + x = 12*.', eq: '0.5(4x - 6) + x = 12', ans: 5, dec: true, why: 'Check: 0.5(14) + 5 = 7 + 5 = 12 ✓' },
        { k: 'balance', q: 'Solve *(x + 5)/3 = x − 1*.', eq: '(x + 5)/3 = x - 1', ans: 4, hint: 'Multiply both sides by 3. The 3 multiplies all of x − 1.', why: 'Check: (4 + 5)/3 = 3 and 4 − 1 = 3 ✓' },
        { k: 'number', q: 'Solve *3(2x − 1) − 4x = 9*. x = ?', ans: 6, hint: 'Distribute: 6x − 3 − 4x = 9. Collect: 2x − 3 = 9.', why: '2x = 12, so x = 6. Check: 3(11) − 24 = 9 ✓' },
        { k: 'choice', q: 'Best first move to clear the fractions in *x/2 + x/3 = 5*?', opts: ['Multiply every term by 5', 'Multiply every term by 6', 'Multiply only x/2 by 2'], ans: 1,
          no: ['5 does not clear halves or thirds.', null, 'Every term must be multiplied, and the thirds stay.'], why: '6 is a multiple of 2 and 3: 3x + 2x = 30, so x = 6.' },
        { k: 'balance', q: 'Now do it: solve *x/2 + x/3 = 5*.', eq: 'x/2 + x/3 = 5', ans: 6, hint: 'Multiply both sides by 6, then collect like terms.', why: '3x + 2x = 30, so 5x = 30 and x = 6. Check: 3 + 2 = 5 ✓' }
      ] }
  ]
});
