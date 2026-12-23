/* The two videos of Lesson 6, chosen from script.js. How this works: ../lib/cut.js */
window.U4_CUT = {
  hide: { core: ['try2'] },
  core: [
    { ch: 'Two beams', lines: [
      ['open1', 'Two lighthouses shine across a dark sea. Each beam is a straight line.', '', .8],
      ['open2', 'A boat wants to sit in both lights. But on this map, the beams never cross.', '', .6],
      'open3',
      ['open4', 'Get a bigger map. There it is, 20 steps out.', '', 1.4]] },
    { ch: 'Two numbers', lines: [
      ['num1', 'Look at Blue. y = 0.5x + 1. The 1 is where it starts. That is the y-intercept.', 'Look at Blue. y equals 0.5 x, plus 1. The 1 is where it starts. That is the y intercept.', 1],
      ['num2', 'The 0.5 is how fast it climbs. That is the slope.', '', 1.2]] },
    { ch: 'Turn the beam', lines: [
      ['run1', 'Now switch on Green. The beams cross here.', '', .8],
      ['run2', 'Now turn Green towards Blue. Where will the crossing go?', '', 4.5, 'open'],
      ['run3', 'It runs away!', '', 1],
      ['run4', 'First it is 10 steps out.', '', .8],
      ['run5', 'Then 100. The more alike the slopes are, the further away it goes.', '', 1.6]] },
    { ch: 'The same slope', lines: [
      ['gone1', 'Now give Green exactly the same slope as Blue.', '', .8],
      'gone2',
      ['gone3', 'It\'s gone. The gap never changes, so the beams never meet. They are parallel. No solution.', '', 1.6]] },
    { ch: 'Slide the beam', lines: [
      ['sl1', 'Keep the slope. Slide Green down the coast. The gap is 3, then 2, then 1.', '', .6],
      'sl2',
      ['sl3', 'One beam lies on the other. Every point is on both. Infinitely many solutions.', '', 1.4],
      'rule1'] },
    { ch: 'Your turn', lines: [
      ['try1', 'Your turn. y = 4x + 1, and y = 4x − 3. Pause the video now, and look at the numbers.', 'Your turn. y equals 4 x, plus 1. And, y equals 4 x, minus 3. Pause the video now, and look at the numbers.', .5],
      ['try1b', 'How many solutions are there?', '', 8, 'open'],
      ['try3', 'The slopes are both 4. The intercepts are different. They are parallel, so there is no solution.', '', 2]] }
  ],
  more: [
    { ch: 'Why does the crossing run so far away?', lines: [['run6', 'When Green\'s slope is 0.496, the beams cross 1,000 steps out.', '', .8], 'run7', 'gap1', 'gap2', 'gap3', 'gap4', 'gap5'] },
    { ch: 'What if Green turns too far?', lines: [['gone4', 'Green and Blue are parallel. What if you keep turning, a little too far?', '', 3.6, 'open'], 'gone5', 'gone6'] },
    { ch: 'What if y is not alone?', lines: ['dis1', 'dis2', 'dis3', 'dis4', 'dis5', 'dis6', 'dis7'] }
  ]
};
if (typeof module !== 'undefined') module.exports = window.U4_CUT;
