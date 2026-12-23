/* The two videos of Lesson 9, chosen from script.js. How this works: ../lib/cut.js */
window.U4_CUT = {
  core: [
    { ch: 'One juice', lines: [
      'open1', 'open2', 'open3'] },
    { ch: 'What is different?', lines: [
      ['dif1', 'Both trays have a juice and 2 doughnuts.', '', .8],
      ['dif3', 'Priya has 2 more juices, and she paid 10 more. So 2 juices cost 10.', '', 1],
      ['dif4', 'One juice is 5 SAR.', 'One juice is 5 riyals.', 1.2]] },
    { ch: 'Write it down', lines: [
      ['alg1', 'Call a juice x, and a doughnut y. Priya\'s order is 3x + 2y = 23.', 'The price of a juice is x. The price of a doughnut is y. Priya\'s order is, 3 x plus 2 y equals 23.', .6],
      'alg2',
      ['alg3', 'Take his away from hers. 2x is left. The doughnuts cancel. And 10 SAR is left.', 'Take his away from hers. 2 x is left. The doughnuts cancel. And 10 riyals is left.', 1],
      ['alg4', 'One letter has gone. This is called elimination.', '', 1.2]] },
    { ch: 'Go back', lines: [
      ['back3', 'Now go back to Yousef. His juice is 5. That leaves 8 for 2 doughnuts. So y = 4.', 'Now go back to Yousef. His juice is 5. That leaves 8 for 2 doughnuts. So y equals 4.', 1.2]] },
    { ch: 'Add', lines: [
      ['add1', 'Now Lina buys 2 juices and 2 doughnuts, for 18.', '', .6],
      ['add2', 'Marcus buys 4 juices, and gives back 2 doughnuts. So we write 4x − 2y = 12.', 'Marcus buys 4 juices, and gives back 2 doughnuts. So we write, 4 x minus 2 y equals 12.', .6],
      ['add3', 'How could you make the doughnuts cancel?', '', 4.6, 'open'],
      ['add4', 'Put the orders together. Lina\'s 2 doughnuts fill his 2 gaps.', '', 1],
      ['add6', '6x = 30, so x = 5.', '6 x equals 30, so x equals 5.', 1.4]] },
    { ch: 'Your turn', lines: [
      ['how1', 'So if a letter is the same in both, take away. If it is opposite, add.', '', 1.4],
      ['try1', 'Your turn. 3x + 2y = 22, and x − 2y = 2.', 'Your turn. 3 x plus 2 y equals 22. And, x minus 2 y equals 2.', .3],
      'pause', 'try2',
      ['try3', '+2y and −2y are opposite, so add. 4x = 24, so x = 6.', 'Plus 2 y, and minus 2 y, are opposite, so add. 4 x equals 24, so x equals 6.', .8],
      ['try4', 'Go back. 18 + 2y = 22. So y = 2.', 'Go back. 18 plus 2 y equals 22. So y equals 2.', 2]] }
  ],
  more: [
    { ch: 'Are you allowed to take away a whole equation?', lines: ['alg5', 'fair1', 'fair2', 'fair3', 'fair4'] },
    { ch: 'What did Gus forget?', lines: ['half1', 'half2', 'half3'] },
    { ch: 'How do you check?', lines: [['back4', 'x is 5, and y is 4. Check both. 5 plus 8 is 13. And 15 plus 8 is 23. The solution is (5, 4).', 'x is 5, and y is 4. Check both. 5 plus 8 is 13. And 15 plus 8 is 23. The solution is 5, 4.', 1.2]] },
    { ch: 'What if you take away a minus?', lines: ['min1', 'more1', 'min2', 'min3', 'min4'] }
  ]
};
if (typeof module !== 'undefined') module.exports = window.U4_CUT;
