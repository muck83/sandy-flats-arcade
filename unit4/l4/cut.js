/* The two videos of Lesson 4, chosen from script.js. How this works: ../lib/cut.js */
window.U4_CUT = {
  core: [
    { ch: 'A stone from space', lines: [
      ['open1', 'A stone from space fell in the desert. Two cameras saw it fall.', '', .6],
      ['open2', 'Yousef\'s camera gives one line. The stone is somewhere on it.', '', .6],
      ['open3', 'Lina\'s camera gives another line. The stone is on that one too.', '', .8],
      'open4',
      ['open5', 'It looks like (3, 4). But they dig there, and there is nothing.', 'It looks like 3, 4. But they dig there, and there is nothing.', 1]] },
    { ch: 'Zoom in', lines: [
      ['fly2', 'So zoom in. What do you notice?', '', 4, 'open'],
      ['fly3', 'The lines don\'t cross at (3, 4). They just miss it.', 'The lines don\'t cross at 3, 4. They just miss it.', 1.4],
      ['fly7', 'So a picture can\'t prove the answer. We need a test.', '', 1.2]] },
    { ch: 'A line is a test', lines: [
      ['g2', 'On the blue line, 4x + 3y is exactly 24.', 'On the blue line, 4 x plus 3 y is exactly 24.', .8],
      ['g4', 'Test (3, 4). 4 times 3 is 12. 3 times 4 is 12 more. That makes 24. Blue is true.', 'Test 3, 4. 4 times 3 is 12. 3 times 4 is 12 more. That makes 24. Blue is true.', 1.2],
      ['h2', 'Now test it on green. It must make 63. 6 plus 56 is 62.', '', 1],
      ['h3', 'Is that good enough?', '', 4, 'up'],
      ['h6', 'No. It must be exactly right, in both equations.', '', 1.2]] },
    { ch: 'Find the stone', lines: [
      ['w1', 'So walk along the blue line, and watch both gauges.', '', 2.4],
      ['w4', 'Blue stays at 24. Green rises, until it makes exactly 63.', '', 1],
      ['w5', 'There. Both are right. That is the stone.', '', 1.6]] },
    { ch: 'What a solution is', lines: [
      ['s1', 'Two equations together are called a system. A solution makes both of them true.', '', 1],
      ['s2', 'So to check a point, put it into both.', '', 1.6]] },
    { ch: 'Your turn', lines: [
      'try1', 'try1b',
      ['try2', '3 plus 2 is 5, so blue is true.', '', 1],
      ['try3', '2 times 3, plus 5, is 11. Green is true as well. So yes, it is a solution.', '', 1.4],
      ['end1', 'So don\'t trust the picture. Put the point into both equations.', '', 1.6]] }
  ],
  more: [
    { ch: 'Could you just keep zooming in?', lines: ['fly5', 'fly6', 'fly7'] },
    { ch: 'Is close good enough?', lines: ['h3a', 'h3', 'h4', 'h5', 'h6'] },
    { ch: 'What stays the same along a line?', lines: ['w1', 'w2', 'w3'] },
    { ch: 'What can the two gauges tell you?', lines: ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'] },
    { ch: 'How do you test y = 2x + 1?', lines: ['ex1', 'ex2', 'ex3', 'ex4', ['ex5', 'One is false, so (3, 4) is not the solution. It is on the green line only.', 'One is false, so 3, 4 is not the solution. It is on the green line only.', 1.2]] }
  ]
};
if (typeof module !== 'undefined') module.exports = window.U4_CUT;
