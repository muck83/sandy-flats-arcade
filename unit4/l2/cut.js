/* The two videos of Lesson 2, chosen from script.js. How this works: ../lib/cut.js */
window.U4_CUT = {
  hide: { core: ['all1b'] },
  core: [
    { ch: 'Two savers', lines: [
      ['jar1', 'Yousef has 5 coins, and he saves 3 more every day. Lina already has 13, but she saves only 1 a day.', '', .6],
      'jar2', 'jar3'] },
    { ch: 'Watch the gap', lines: [
      ['gap1', 'On day zero, it is 5 against 13. Lina is 8 ahead.', '', .8],
      'gap2', 'gap3',
      ['gap4', 'It gets smaller by 2 every day. He climbs 3, and she climbs 1.', '', .8],
      ['gap5', '8, 6, 4, 2. And on day 4, nothing. They are equal.', '', 1],
      ['gap6', 'So there is one solution: x = 4.', 'So there is one solution. x equals 4.', 1.4]] },
    { ch: 'They never meet', lines: [
      ['non1', 'Now change one thing. Lina saves 3 a day as well.', '', .8],
      'non2',
      ['non3', 'Never. She starts 8 ahead, and they climb at the same speed.', '', 1],
      ['non4', 'Now solve it. Take 3x away from both sides. The x disappears.', 'Now solve it. Take 3 x away from both sides. The x disappears.', .8],
      ['non5', 'What is left is 5 = 13. That is false. So there is no solution.', 'What is left is, 5 equals 13. That is false. So there is no solution.', 1.6]] },
    { ch: 'They are always equal', lines: [
      ['all1', 'One more. Yousef has 2x + 6. Lina has 2(x + 3).', 'One more. Yousef has 2 x plus 6. Lina has 2 times, x plus 3.', 1],
      ['all3', 'Open the bracket. Hers is 2x + 6. The same as his!', 'Open the bracket. Hers is 2 x plus 6. The same as his!', 1.2],
      ['all3c', 'Day zero: 6 and 6. Day one: 8 and 8. Day two: 10 and 10. They are equal every day.', '', 1],
      ['all5', 'Take 2x from both sides, and 6 = 6. That is always true. So there are infinitely many solutions.', 'Take 2 x from both sides, and 6 equals 6. That is always true. So there are infinitely many solutions.', 1.6]] },
    { ch: 'Your turn', lines: [
      ['see1', 'So look at the ending. x equals a number: one solution. Something false: none. Something true: infinitely many.', '', 1.4],
      'try1',
      ['try2', 'Both sides climb by 4, but they start in different places. So they never meet. No solution.', '', 1.6]] }
  ],
  more: [
    { ch: 'What does solving do to the picture?', lines: ['do1', 'do2', 'do3', 'do4', 'do5', 'do6', 'do6b', 'do6c', 'do7'] },
    { ch: 'Why is 2(x + 3) the same as 2x + 6?', lines: ['all1', 'all1b', 'all2', 'all3', 'all3b', 'all3c', 'all4'] },
    { ch: 'Could you tell before you solve?', lines: ['see2', 'see3', 'see3b', 'see3c', 'see3d', 'see4'] }
  ]
};
if (typeof module !== 'undefined') module.exports = window.U4_CUT;
