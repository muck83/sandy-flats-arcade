/* Unit 4 Lesson 11 video: the words. [id, caption, words to speak when they differ, seconds of quiet after,
   'up' or 'open' for a question, seconds of the quiet that are for thinking]. See l2/script.js.
   The numbers: y = x + 1 and 2x + y = 10 give (3, 4). 3x + 2y = 17 and 5x − 2y = 7 give (3, 4) too.
   97x + 58y = 446 and 3x − 58y = −46 give (4, 1). 2x + y = 10 and x + 3y = 15 give (3, 4). The tanks, y = −x + 9 and
   y = 2x + 1, give x = 8/3, which is 2 hours 40 minutes. x = 2y − 1 and 3x + 2y = 21 give (5, 3). */
window.U4_SCRIPT = [
  { ch: 'Three roads', lines: [
    ['open1', 'Here are two equations, and three friends who want to solve them. The answer is at the top of this hill, in the mist.', '', .5],
    ['open2', 'Lina draws a graph. Gus uses substitution. Priya uses elimination. Three different roads.', '', .5],
    ['open3', 'Will they all get the same answer?', '', 3.2, 'up']] },
  { ch: 'The same summit', lines: [
    ['up1', 'Gus goes first. y is alone, so he puts x + 1 in its place. Only x is left, so x = 3. Go back, and y is 4.', 'Gus goes first. y is alone, so he puts, x plus 1, in its place. Only x is left, so x equals 3. Go back, and y is 4.', .6],
    ['up2', 'Priya lines up the letters. She takes one equation away from the other, and y cancels. 3x = 9. So x = 3, and y = 4.', 'Priya lines up the letters. She takes one equation away from the other, and y cancels. 3 x equals 9. So x equals 3, and y equals 4.', .6],
    ['up3', 'Lina draws both lines. Now look at the hill from above. The lines cross right under the summit, at (3, 4).', 'Lina draws both lines. Now look at the hill from above. The lines cross right under the summit, at 3, 4.', 1.1],
    ['up4', 'Three roads, one summit. But why? What keeps them all going to the same place?', '', 4.2, 'open'],
    ['up5', 'Stop at any lamp, and test (3, 4). In Priya\'s line, 3 times 3 is 9. True. In Gus\'s line, 6 + 4 is 10. True.', 'Stop at any lamp, and test 3, 4. In Priya\'s line, 3 times 3 is 9. True. In Gus\'s line, 6 plus 4 is 10. True.', .5],
    ['up6', 'Every fair move keeps that pair true. So the answer can\'t change on the way up.', '', 1.1]] },
  { ch: 'When two roads disagree', lines: [
    ['slip1', 'Marcus takes Priya\'s road, but he slips. 2x take away −x, he says, is x. So he gets x = 9.', 'Marcus takes Priya\'s road, but he slips. 2 x, take away negative x, he says, is x. So he gets, x equals 9.', .4],
    ['slip2', 'He ends up at (9, 10). Gus is standing at (3, 4). What does that tell them?', 'He ends up at 9, 10. Gus is standing at 3, 4. What does that tell them?', 4.2, 'open'],
    ['slip3', 'Somebody slipped. Two fair roads can\'t end in different places. So a second road is a very strong check.', '', 1.1]] },
  { ch: 'Does it matter?', lines: [
    ['mat1', 'So if they all give the same answer, does it matter which one you use?', '', 3.4, 'up'],
    ['mat2', 'Let\'s count the steps. Here is a new pair of equations. Priya looks first. +2y, and −2y. They are opposites.', 'Let\'s count the steps. Here is a new pair of equations. Priya looks first. Plus 2 y, and minus 2 y. They are opposites.', .4],
    ['mat3', 'So she adds. 8x = 24. x = 3. Go back, and y = 4. Three steps.', 'So she adds. 8 x equals 24. x equals 3. Go back, and y equals 4. Three steps.', .8],
    ['mat4', 'Gus doesn\'t look. He always uses substitution, and he always starts with x. So he has to get x alone.', '', .5],
    ['mat5', 'Take 2y from both sides. Divide by 3. And now there are fractions, everywhere.', 'Take 2 y from both sides. Divide by 3. And now there are fractions, everywhere.', .5],
    ['mat6', 'Swap. Open the brackets. Make the bottoms the same. Count. Multiply by 3. Solve. And go back.', '', .8],
    ['mat7', 'Nine steps, and the same summit. His road isn\'t wrong. It is just long. Even if he starts with y, it takes 6.', '', 1.2]] },
  { ch: 'Look before you start', lines: [
    ['look1', 'So before you start, what should you look for?', '', 4.4, 'open'],
    ['look2', 'The shape of the equations. If a letter is alone, or has a 1 in front, the substitution road is open.', '', .6],
    ['look3', 'If a letter has matching numbers, or opposite ones, the elimination road is open.', '', .6],
    ['look4', 'And if both equations say y =, with small whole numbers, the graph is easy to draw.', 'And if both equations say, y equals, with small whole numbers, the graph is easy to draw.', 1],
    ['big1', 'Now this one has horrible numbers. Which road would you take?', '', 4.6, 'open'],
    ['big2', '+58y, and −58y. Opposites. Add, and 100x = 400. x is 4. Big numbers, short road.', 'Plus 58 y, and minus 58 y. Opposites. Add, and 100 x equals 400. x is 4. Big numbers, short road.', .8],
    ['tie1', 'And here? This y has a 1 in front, so you could swap. Or you could order the first one 3 times, and cancel.', '', .5],
    ['tie2', 'It is 4 steps either way. There isn\'t always one best road. If you can say why you chose it, it is a good choice.', '', 1.1]] },
  { ch: 'Change roads', lines: [
    ['tank1', 'Two water tanks at a desert camp. Tank A starts with 9 hundred litres, and loses 1 every hour. Tank B starts with 1, and gains 2.', '', .4],
    ['tank2', 'When do they hold the same amount? Lina draws it in 3 steps. They cross between the grid lines, at about 2.7 hours.', '', .5],
    ['tank3', 'Is that good enough?', '', 3.6, 'up'],
    ['tank4', 'It depends. If you only need to know roughly when to swap the hoses, yes. But a graph can\'t give you the exact minute.', '', .8],
    ['tank5', 'So she changes roads, halfway up. Both sides are worth y, so −x + 9 = 2x + 1.', 'So she changes roads, halfway up. Both sides are worth y. So, negative x plus 9, equals, 2 x plus 1.', .5],
    ['tank6', '3x = 8, so x is exactly 2 and two thirds. That is 2 hours and 40 minutes. You can always change roads.', '3 x equals 8. So x is exactly 2 and two thirds. That is 2 hours and 40 minutes. You can always change roads.', 1.2]] },
  { ch: 'Your turn', lines: [
    ['try1', 'Your turn. x = 2y − 1, and 3x + 2y = 21. Don\'t solve it yet. Just look.', 'Your turn. x equals 2 y, minus 1. And, 3 x, plus 2 y, equals 21. Don\'t solve it yet. Just look.', .3],
    ['try2', 'Which road would you take, and why?', '', 5, 'open'],
    ['try3', 'x is alone, so substitution is open. What is at the summit?', '', 10, 'open'],
    ['try4', '3 lots of 2y − 1, plus 2y, is 21. That is 8y − 3 = 21, so y = 3. Go back, and x = 5.', '3 lots of, 2 y minus 1, plus 2 y, is 21. That is, 8 y, minus 3, equals 21. So y equals 3. Go back, and x equals 5.', .8],
    ['try5', 'Now check it on Priya\'s road. Line up, add, and 4x = 20. x is 5 again. You are at the summit.', 'Now check it on Priya\'s road. Line up, add, and 4 x equals 20. x is 5 again. You are at the summit.', 1.1],
    ['end1', 'So look first. Choose a road you can explain. And if you want to be sure, come up a second one.', '', 1.2],
    ['end2', 'But where do the two equations come from? That is the next lesson.', '', 2.2]] }
];
if (typeof module !== 'undefined') module.exports = window.U4_SCRIPT;
