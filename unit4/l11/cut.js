/* The two videos of Lesson 11, chosen from script.js. How this works: ../lib/cut.js */
window.U4_CUT = {
  core: [
    { ch: 'Three roads', lines: [
      ['open1', 'Here are two equations. The answer is at the top of this hill, in the mist.', '', .6],
      ['open2', 'Lina draws a graph. Gus uses substitution. Priya uses elimination.', '', .6],
      'open3'] },
    { ch: 'The same summit', lines: [
      ['up1', 'Gus swaps y for x + 1. That gives 3x + 1 = 10. So x = 3, and y = 4.', 'Gus swaps y for x plus 1. That gives, 3 x plus 1 equals 10. So x equals 3, and y equals 4.', 1],
      ['up2', 'Priya takes one equation away from the other, and y cancels. x = 3, and y = 4.', 'Priya takes one equation away from the other, and y cancels. x equals 3, and y equals 4.', 1],
      ['up3', 'Lina draws both lines. They cross at (3, 4). Three roads, one answer.', 'Lina draws both lines. They cross at 3, 4. Three roads, one answer.', 1.6]] },
    { ch: 'Look before you start', lines: [
      ['look1', 'So which road should you take? What should you look for?', '', 4.4, 'open'],
      ['look2', 'Is a letter alone? Use substitution.', '', 1.4],
      ['look3', 'Does a letter have matching numbers, or opposite ones? Use elimination.', '', 1.4],
      ['look4', 'Do both equations say y =, with small numbers? A graph is easy.', 'Do both equations say, y equals, with small numbers? A graph is easy.', 1.6]] },
    { ch: 'Try one', lines: [
      ['big1', 'This one has horrible numbers. Which road would you take?', '', 5, 'open'],
      ['big2', '+58y and −58y are opposite. So add. 100x = 400, and x is 4.', 'Plus 58 y, and minus 58 y, are opposite. So add. 100 x equals 400, and x is 4.', 1.6]] },
    { ch: 'Your turn', lines: [
      ['try1', 'Your turn. x = 2y − 1, and 3x + 2y = 21.', 'Your turn. x equals 2 y minus 1. And, 3 x plus 2 y equals 21.', .3],
      'try2',
      ['try3', 'x is alone, so use substitution. Pause the video now. What is the answer?', '', 9, 'open'],
      ['try4', 'Swap x for 2y − 1. That gives 8y − 3 = 21. So y = 3, and x = 5.', 'Swap x for 2 y minus 1. That gives, 8 y minus 3 equals 21. So y equals 3, and x equals 5.', 1.2],
      ['end1', 'So look first. Choose a road. Then check your answer in both equations.', '', 1.8]] }
  ],
  more: [
    { ch: 'Why do all the roads meet?', lines: [['up4', 'Three roads, one summit. Why do they all end in the same place?', '', 4.2, 'open'], 'up5', 'up6', 'up7', 'up8'] },
    { ch: 'What if two people disagree?', lines: ['slip1', 'slip2', 'slip3', 'slip4', 'slip5'] },
    { ch: 'Does it matter which road you use?', lines: [['mat1', 'If they all give the same answer, does it matter which one you use?', '', 3.4, 'up'], 'mat2', 'mat2b', 'mat3', 'mat4', 'mat5', 'mat6', 'mat7'] },
    { ch: 'Is there always one best road?', lines: [['tie1', 'Which road is best here? Gus could swap, because y is alone. Or Priya could line up the letters, and cancel.', '', .8], 'tie2'] },
    { ch: 'Can you change roads half-way?', lines: ['tank1', 'tank1b', 'tank2', 'tank3', 'tank4', 'tank5', 'tank5b', 'tank6', 'tank7'] }
  ]
};
if (typeof module !== 'undefined') module.exports = window.U4_CUT;
