/* Unit 4 Lesson 11 video: the words. [id, caption, words to speak when they differ, seconds of quiet after,
   'up' or 'open' for a question, seconds of the quiet that are for thinking]. See l2/script.js.
   The numbers: y = x + 1 and 2x + y = 10 give (3, 4). 3x + 2y = 17 and 5x − 2y = 7 give (3, 4) too.
   97x + 58y = 446 and 3x − 58y = −46 give (4, 1). y = 3x − 4 and 2x + y = 16 give (4, 8). The tanks, y = −x + 9 and
   y = 2x + 1, give x = 8/3, which is 2 hours 40 minutes. Your turn: x = 2y − 1 and 3x + 2y = 21 give (5, 3).
   One step is one new line of working, on every road (see systems.js). */
window.U4_SCRIPT = [
  { ch: 'Three roads', lines: [
    ['open1', 'Here are two equations, and three friends who want to solve them. The answer is at the top of this hill, in the mist.', '', .5],
    ['open2', 'Lina draws a graph. Gus uses substitution. Priya uses elimination. Three different roads.', '', .5],
    ['open3', 'Will they all get the same answer?', '', 3.2, 'up']] },
  { ch: 'The same summit', lines: [
    ['up0', 'Gus goes first. Every line that he writes lights a lamp on his road.', '', .3],
    ['up1', 'y is alone, so he puts x + 1 in its place. He tidies up: 3x + 1 = 10. So x = 3. Go back, and y is 4.', 'y is alone, so he puts, x plus 1, in its place. He tidies up. 3 x, plus 1, equals 10. So x equals 3. Go back, and y is 4.', .6],
    ['up2', 'Priya lines up the letters. She takes one equation away from the other, and y cancels. 3x = 9. So x = 3, and y = 4.', 'Priya lines up the letters. She takes one equation away from the other, and y cancels. 3 x equals 9. So x equals 3, and y equals 4.', .6],
    ['up3', 'Lina draws both lines. From above, the hill is her graph. The lines cross right under the summit, at (3, 4).', 'Lina draws both lines. From above, the hill is her graph. The lines cross right under the summit, at 3, 4.', 1.1],
    ['up4', 'Three roads, one summit. But why? What keeps them all going to the same place?', '', 4.2, 'open'],
    ['up5', 'Every lamp is a line of working. So Priya goes back to one, and tests (3, 4) in it. 3 times 3 is 9. It is true.', 'Every lamp is a line of working. So Priya goes back to one, and tests 3, 4 in it. 3 times 3 is 9. It is true.', .3],
    ['up6', 'Gus goes back to one of his. 6 + 4 is 10. That is true as well.', 'Gus goes back to one of his. 6 plus 4 is 10. That is true as well.', .4],
    ['up7', 'Now look from above again. Priya\'s lamp, 3x = 9, is a line too. It goes through the same point. So does her last one, y = 4.', 'Now look from above again. Priya\'s lamp, 3 x equals 9, is a line too. It goes through the same point. So does her last one, y equals 4.', .5],
    ['up8', 'Take one true line from another, and what is left is true as well. So a fair move can\'t lose (3, 4). That is why every road ends there.', 'Take one true line from another, and what is left is true as well. So a fair move can\'t lose 3, 4. That is why every road ends there.', 1.3]] },
  { ch: 'When two roads disagree', lines: [
    ['slip1', 'Marcus takes Priya\'s road. He gets x = 9.', 'Marcus takes Priya\'s road. He gets, x equals 9.', .4],
    ['slip2', 'He ends up at (9, 10). Gus is at (3, 4). What does that tell them?', 'He ends up at 9, 10. Gus is at 3, 4. What does that tell them?', 4.4, 'open'],
    ['slip3', 'Somebody slipped. Two fair roads can\'t end in different places. So they test both pairs, in both equations.', '', .4],
    ['slip4', 'Marcus\'s pair fits the first one. But 18 + 10 is not 10. Gus\'s pair fits both.', 'Marcus\'s pair fits the first one. But 18 plus 10, is not 10. Gus\'s pair fits both.', .5],
    ['slip5', 'Here is the slip. 2x take away −x is 3x, not x. A second road tells you that something is wrong. The two equations tell you who is right.', 'Here is the slip. 2 x, take away negative x, is 3 x. Not x. A second road tells you that something is wrong. The two equations tell you who is right.', 1.1]] },
  { ch: 'Does it matter?', lines: [
    ['mat1', 'So if they all give the same answer, does it matter which one you use?', '', 3.4, 'up'],
    ['mat2', 'Let\'s count the steps. Each new line that you write is one step.', '', .4],
    ['mat2b', 'Here is a new pair. Priya looks first. +2y, and −2y. They are opposites.', 'Here is a new pair. Priya looks first. Plus 2 y, and minus 2 y. They are opposites.', .4],
    ['mat3', 'So she adds. 8x = 24. x = 3. Go back, and y = 4. Three steps.', 'So she adds. 8 x equals 24. x equals 3. Go back, and y equals 4. Three steps.', .8],
    ['mat4', 'Gus doesn\'t look. He always uses substitution, and he always starts with x. So he has to get x alone.', '', .5],
    ['mat5', 'Take 2y from both sides. Divide by 3. And now there are fractions.', 'Take 2 y from both sides. Divide by 3. And now there are fractions.', .4],
    ['mat6', 'Don\'t follow every line. Just count them. Swap. Times 3, to clear the fractions. Tidy up. Solve. And go back.', '', .8],
    ['mat7', 'Seven steps, and the same summit. His road isn\'t wrong. It is just long. Even if he starts with y, it takes 6.', '', 1.2]] },
  { ch: 'Look before you start', lines: [
    ['look1', 'So before you start, what should you look for?', '', 4.4, 'open'],
    ['look2', 'The shape of the equations. If a letter is alone, or has a 1 in front, the substitution road is open.', '', .6],
    ['look3', 'If a letter has matching numbers, or opposite ones, the elimination road is open.', '', .6],
    ['look4', 'And if both equations say y =, with small whole numbers, the graph is easy to draw.', 'And if both equations say, y equals, with small whole numbers, the graph is easy to draw.', 1],
    ['big1', 'Now this one has horrible numbers. Which road would you take?', '', 4.6, 'open'],
    ['big2', '+58y, and −58y. Opposites. Add, and 100x = 400. x is 4. Big numbers, short road.', 'Plus 58 y, and minus 58 y. Opposites. Add, and 100 x equals 400. x is 4. Big numbers, short road.', .8],
    ['tie1', 'And here? y is alone, so Gus could swap. Or Priya could line up the letters. Then the ys match, and cancel.', 'And here? y is alone, so Gus could swap. Or Priya could line up the letters. Then the y\'s match, and cancel.', .5],
    ['tie2', 'Count the lines. 4 on his road. 4 on hers. There isn\'t always one best road. If you can say why you chose it, it is a good choice.', '', 1.1]] },
  { ch: 'Change roads', lines: [
    ['tank1', 'Two water tanks at a desert camp. Tank A has 900 litres, and loses 100 every hour. Tank B has 100 litres, and gains 200.', '', .4],
    ['tank1b', 'x is the number of hours. y is the water, counted in hundreds of litres. When are they equal?', '', 1.6, 'open'],
    ['tank2', 'Lina draws both lines. They cross between the grid lines, at about 2.7 hours.', 'Lina draws both lines. They cross between the grid lines, at about 2 point 7 hours.', .5],
    ['tank3', 'Is that good enough?', '', 3.6, 'up'],
    ['tank4', 'It depends. If you only need to know roughly when to swap the hoses, yes. But a graph can\'t give you the exact minute.', '', .8],
    ['tank5', 'Her graph brings her close to the top, but it is still in the mist. So she changes roads.', '', .3],
    ['tank5b', 'Both sides are worth y. So −x + 9 = 2x + 1. Tidy up: 3x = 8.', 'Both sides are worth y. So, negative x plus 9, equals, 2 x plus 1. Tidy up. 3 x equals 8.', .5],
    ['tank6', 'So x is exactly 2 and two thirds. Two thirds of an hour is 40 minutes. They are equal after 2 hours and 40 minutes.', '', .6],
    ['tank7', 'She didn\'t start again. You can always change roads.', '', 1.1]] },
  { ch: 'Your turn', lines: [
    ['try1', 'Your turn. x = 2y − 1, and 3x + 2y = 21. Don\'t solve it yet. Just look.', 'Your turn. x equals 2 y, minus 1. And, 3 x, plus 2 y, equals 21. Don\'t solve it yet. Just look.', .3],
    ['try2', 'Which road would you take, and why?', '', 5, 'open'],
    ['try3', 'x is alone, so substitution is open. Pause the video now, and solve it. What is at the summit?', '', 8, 'open'],
    ['try4', '3 lots of 2y − 1, plus 2y, is 21. Tidy up: 8y − 3 = 21. So y = 3. Go back, and x = 5.', '3 lots of, 2 y minus 1, plus 2 y, is 21. Tidy up. 8 y, minus 3, equals 21. So y equals 3. Go back, and x equals 5.', .7],
    ['try5', 'Now check (5, 3) in both equations. 2 times 3, take away 1, is 5. And 15 + 6 is 21. Both are true.', 'Now check 5, 3, in both equations. 2 times 3, take away 1, is 5. And 15 plus 6 is 21. Both are true.', 1.1],
    ['end1', 'So look first. Choose a road that you can explain. Climb it. Then check your pair in both equations.', '', 1.2],
    ['end2', 'But where do the two equations come from? That is the next lesson.', '', 2.2]] }
];
if (typeof module !== 'undefined') module.exports = window.U4_SCRIPT;
