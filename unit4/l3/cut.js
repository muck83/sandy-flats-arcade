/* The two videos of Lesson 3, chosen from script.js. How this works: ../lib/cut.js */
window.U4_CUT = {
  core: [
    { ch: 'Three copies', lines: [
      ['row1', 'Picture a row of bricks. One is x long. Then there are 2 more.', '', .8],
      ['row2', '3(x + 2) means 3 copies of the row.', '3 times, x plus 2, means 3 copies of the row.', .8],
      ['row3', 'How many x bricks are there now? And how many ones?', '', 4, 'open'],
      ['row4', 'Look down the columns. 3 x bricks, and 6 ones. That is 3x + 6.', 'Look down the columns. 3 x bricks, and 6 ones. That is 3 x plus 6.', 1],
      ['row5', 'So opening a bracket means: copy everything inside.', '', 1.4]] },
    { ch: 'Mending a fraction', lines: [
      ['fr1', 'Now this brick is only a third of x. A third of x, plus 2, is as long as 5.', '', .8],
      'fr2',
      ['fr3', 'Make 3 copies. Copy both sides, so that they still match.', '', 1],
      ['fr5', 'Now watch the thirds. One, two, three. They join up into one whole x.', '', 1.4],
      ['fr6', 'The fraction is mended. And 2 became 6, and 5 became 15.', '', 1],
      ['fr7', 'x + 6 = 15. Take 6 from both, and x = 9.', 'x plus 6 equals 15. Take 6 from both, and x equals 9.', 1.4]] },
    { ch: 'Halves and thirds', lines: [
      ['two1', 'This one has two kinds of piece. Half of x, plus a third of x, equals 5.', '', .8],
      ['two4', 'How many copies would mend both?', '', 4.5, 'open'],
      ['two5', '6. The halves make 3 whole x\'s. The thirds make 2 more. And 6 fives make 30.', '6. The halves make 3 whole ex\'s. The thirds make 2 more. And 6 fives make 30.', 1],
      ['two6', '5x = 30, so x = 6.', '5 x equals 30, so x equals 6.', 1.6]] },
    { ch: 'Your turn', lines: [
      'yt1',
      ['yt2', '10 copies mend both. The halves make 5 whole x\'s, and the fifths make 2. And 10 sevens are 70.', '10 copies mend both. The halves make 5 whole ex\'s, and the fifths make 2. And 10 sevens are 70.', .8],
      ['yt3', '7x = 70, so x = 10. Check it: 5 + 2 is 7.', '7 x equals 70, so x equals 10. Check it. 5 plus 2 is 7.', 1.2],
      ['end1', 'So copy everything, on both sides, until every piece is whole.', '', 1.6]] }
  ],
  more: [
    { ch: 'Is 3(x + 2) the same as 3x + 2?', lines: ['hole1', 'hole2'] },
    { ch: 'How do you solve 3(x + 2) = 21?', lines: ['eq1', 'eq2', 'eq3'] },
    { ch: 'What if you forget to copy the 2?', lines: [
      ['fg1', 'A third of x, plus 2, equals 5. Say you make 3 copies, but you forget the 2. Are the walls still equal?', '', 3.2, 'up'], 'fg2'] },
    { ch: 'How do you mend a decimal?', lines: ['de1', 'de2'] },
    { ch: 'How do you take copies away?', lines: ['mi1', 'mi2', 'mi2b', 'mi2c', 'mi3', 'mi4'] },
    { ch: 'Why 12 copies?', lines: [
      ['bk1', 'x over 3, plus x over 4, equals 7. But why 12 copies?', '', 4, 'open'], 'try2', 'try3'] }
  ]
};
if (typeof module !== 'undefined') module.exports = window.U4_CUT;
