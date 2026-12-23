/* Unit 4 Lesson 6 video: the words. [id, caption, words to speak when they differ, seconds of quiet after,
   'up' or 'open' for a question, seconds of the quiet that are for thinking]. See l2/script.js. */
window.U4_SCRIPT = [
  { ch: 'The edge of the map', lines: [
    ['open0', 'Is there always a place that makes both equations true? We have asked that question before. Now let\'s answer it.', '', .7],
    ['open1', 'Two lighthouses shine across a dark sea. Each beam is a straight line, so each beam has an equation.', '', .7],
    ['open2', 'A boat wants to sit in both lights. But on this map, the beams never cross.', '', .5],
    ['open3', 'So is there no such place?', '', 4, 'up'],
    ['open4', 'Get a bigger map. There it is, 20 steps out. It was there all the time.', '', 1.2],
    ['open5', 'So if two lines don\'t cross on your page, that proves nothing.', '', .5],
    ['open6', 'How could you ever be sure?', '', 2.6, 'open']] },
  { ch: 'Two numbers', lines: [
    ['num1', 'Look at Blue. Its equation is y = 0.5x + 1. Last lesson, the 1 was the start. Here, it is where the lighthouse stands on the coast. Its maths name is the y-intercept.', 'Look at Blue. Its equation is, y equals, zero point 5 x, plus 1. Last lesson, the 1 was the start. Here, it is where the lighthouse stands on the coast. Its maths name is the y intercept.', .5],
    ['num2', 'And the 0.5 was the climb. For each step out, the beam goes up by 0.5. So it is where the beam points. Its maths name is the slope.', 'And the zero point 5 was the climb. For each step out, the beam goes up by zero point 5. So it is where the beam points. Its maths name is the slope.', .6],
    ['num3', 'Change the slope, and the beam turns. Change the intercept, and the whole beam slides along the coast.', '', 1]] },
  { ch: 'Turn the beam', lines: [
    ['run1', 'Now switch on Green. It stands at 5, and it points down. The beams cross 4 steps out. The boat is in both lights.', '', .6],
    ['run2', 'Let\'s turn Green, slowly, until it points the same way as Blue. What will the crossing point do?', '', 4.5, 'open'],
    ['run3', 'It runs away! Right off the edge of the map. So let\'s chase it.', '', .8],
    ['run4', 'When Green\'s slope is 0.1, they cross 10 steps out.', 'When Green\'s slope is zero point 1, they cross 10 steps out.', .8],
    ['run5', 'At 0.46, it\'s 100 steps.', 'At zero point 4 6, it\'s 100 steps.', 1.2],
    ['run6', 'At 0.496, it\'s 1,000. From up here, it looks like one line. Your eyes can\'t tell any more.', 'At zero point 4 9 6, it\'s one thousand. From up here, it looks like one line. Your eyes can\'t tell any more.', .8],
    ['run7', 'Why does it run so far?', '', 3.2, 'open']] },
  { ch: 'Look at the gap', lines: [
    ['gap1', 'Come back to the coast, and look at the gap between the beams. Green starts 4 above Blue.', '', .5],
    ['gap2', 'With each step, Blue goes up 0.5, but Green only goes up 0.1. So the gap closes by 0.4 a step. 4 divided by 0.4 is 10 steps.', 'With each step, Blue goes up zero point 5, but Green only goes up zero point 1. So the gap closes by zero point 4 a step. 4 divided by zero point 4, is 10 steps.', 1.2],
    ['gap3', 'Now make Green\'s slope 0.46. The gap closes by only 0.04 a step. So it takes 100 steps.', 'Now make Green\'s slope zero point 4 6. The gap closes by only zero point zero 4 a step. So it takes 100 steps.', .8],
    ['gap4', 'Could the gap close so slowly that it never gets to zero?', '', 4, 'up'],
    ['gap5', 'No. If it loses the same bit every step, it must run out, even if the bit is tiny. So if the slopes are different, the beams always cross. Somewhere.', '', 1.4]] },
  { ch: 'Exactly the same slope', lines: [
    ['gone1', 'Now turn Green the last tiny bit. Its slope is 0.5, exactly the same as Blue. Now they climb by the same amount.', 'Now turn Green the last tiny bit. Its slope is zero point 5, exactly the same as Blue. Now they climb by the same amount.', .5],
    ['gone2', 'So where is the crossing now?', '', 4, 'open'],
    ['gone3', 'It\'s gone. The gap is 4 at the start, 4 after a step, and 4 after a million steps. The beams are parallel. No place is in both lights, so there is no solution.', '', 1.2],
    ['gone4', 'What if you keep turning, a little too far?', '', 3.6, 'open'],
    ['gone5', 'It comes back, from the other side! The lamps shine both ways, and now the beams cross behind the coast.', '', 1],
    ['gone6', 'So Green can point in any direction it likes. Only one of them has no crossing: the same slope as Blue.', '', 1.2]] },
  { ch: 'Slide the beam', lines: [
    ['sl1', 'Keep the slopes the same. This time, move Green down the coast. The gap is 3, then 2, then 1.', '', .4],
    ['sl2', 'What happens when the gap is zero?', '', 3.6, 'open'],
    ['sl3', 'One beam lies exactly on the other. Every place in Blue\'s light is in Green\'s light too. So there are infinitely many solutions.', '', 1],
    ['sl4', 'So the same slope is not enough to know. You have to look at the intercepts as well.', '', 1]] },
  { ch: 'When y is not alone', lines: [
    ['rule1', 'And now you don\'t need the map. Different slopes: one solution. Same slope, but different intercepts: none. Both the same: infinitely many.', '', 1.4],
    ['dis1', 'Try this pair. 2x + y = 5. And 4x + 2y = 10. Are the slopes different?', 'Try this pair. 2 x plus y equals 5. And 4 x, plus 2 y, equals 10. Are the slopes different?', 4.5, 'up'],
    ['dis2', 'You can\'t tell yet. The 2 and the 4 are not slopes. You can only read the slope when y is alone.', '', .6],
    ['dis3', 'So get y alone. In the first one, take 2x from both sides. y = −2x + 5.', 'So get y alone. In the first one, take 2 x from both sides. y equals, negative 2 x, plus 5.', .9],
    ['dis4', 'In the second one, take 4x from both sides. Then halve everything. y = −2x + 5.', 'In the second one, take 4 x from both sides. Then halve everything. y equals, negative 2 x, plus 5.', .9],
    ['dis5', 'Same slope. Same intercept. It was one beam all along, in disguise. Infinitely many.', '', 1.1],
    ['dis6', 'What if the 10 was a 12?', '', 4.5, 'open'],
    ['dis7', 'Halve it, and you get 2x + y = 6. But the first one says that 2x + y is 5. It can\'t be both. So there is no solution.', 'Halve it, and you get, 2 x plus y equals 6. But the first one says that 2 x plus y is 5. It can\'t be both. So there is no solution.', 1.2]] },
  { ch: 'Your turn', lines: [
    ['try1', 'Your turn. y = 4x + 1, and 8x − 2y = 6. Pause the video now, and work it out.', 'Your turn. y equals 4 x plus 1. And, 8 x minus 2 y equals 6. Pause the video now, and work it out.', .5],
    ['try1b', 'How many solutions are there?', '', 9, 'open'],
    ['try2', 'Get y alone in the second one. Take 8x from both sides, then divide everything by −2. y = 4x − 3.', 'Get y alone in the second one. Take 8 x from both sides, then divide everything by negative 2. y equals 4 x, minus 3.', .9],
    ['try3', 'The slopes are both 4. The intercepts are 1 and −3. Parallel, so there is no solution.', 'The slopes are both 4. The intercepts are 1, and negative 3. Parallel. So there is no solution.', 1.1],
    ['end1', 'So a crossing point can hide a very long way out. It is only gone when the slopes are exactly the same. Don\'t trust the edge of your page. Trust the numbers.', '', 2]] }
];
if (typeof module !== 'undefined') module.exports = window.U4_SCRIPT;
