/* The two videos of Lesson 10, chosen from script.js. How this works: ../lib/cut.js */
window.U4_CUT = {
  core: [
    { ch: 'Nothing matches', lines: [
      ['no1', 'A new day, with new prices. Priya buys 2 juices and a doughnut, for 11 SAR.', 'A new day, with new prices. Priya buys 2 juices and a doughnut, for 11 riyals.', .6],
      'let', 'no2',
      ['no4', 'If you take away now, there are still two letters. You are stuck.', '', 1],
      'no5'] },
    { ch: 'Order it again', lines: [
      ['tw1', 'Look at the doughnuts. Priya has 1, and Yousef has 2. So let Priya order the same tray again.', '', 1],
      'tw2',
      ['tw3', '22. Two trays, so two lots of 11.', '', 1.2],
      ['tw4', 'Now the doughnuts match. Take Yousef\'s order away. One juice is left, and 4 SAR. x = 4.', 'Now the doughnuts match. Take Yousef\'s order away. One juice is left, and 4 riyals. x equals 4.', 1.2],
      ['tw5', 'Go back. 8 + y = 11, so y = 3. Check the other one. 12 plus 6 is 18.', 'Go back. 8 plus y equals 11, so y equals 3. Check the other one. 12 plus 6 is 18.', 1.6]] },
    { ch: 'Gus tries it', lines: [
      'wh1', 'wh2',
      ['wh3', 'He ordered 2 trays, but he paid for 1. Copy everything: the food and the price.', '', 1.4]] },
    { ch: 'Your turn', lines: [
      ['try1', 'Your turn, with new prices. x + 3y = 10, and 2x + 5y = 18.', 'Your turn, with new prices. x plus 3 y equals 10. And, 2 x plus 5 y equals 18.', .3],
      'pause', 'try2',
      ['try3', 'Copy the first one twice. 2x + 6y = 20. Take the second one away, and y = 2.', 'Copy the first one twice. 2 x plus 6 y equals 20. Take the second one away, and y equals 2.', 1],
      ['try4', 'Go back, and x = 4. Check both. 4 plus 6 is 10. And 8 plus 10 is 18.', 'Go back, and x equals 4. Check both. 4 plus 6 is 10. And 8 plus 10 is 18.', 1.2],
      ['end1', 'So if nothing matches, copy a whole order until something does.', '', 1.8]] }
  ],
  more: [
    { ch: 'Is the answer still right after you copy?', lines: ['ln1', 'ln2', 'ln3', 'ln4', 'ln5', 'ln6', 'ln7', 'ln8'] },
    { ch: 'What if you must copy both?', lines: [['bo1', 'Now try 3x + 2y = 18, and 2x + 3y = 17. The prices are the same as before.', 'Now try, 3 x plus 2 y equals 18. And, 2 x plus 3 y equals 17. The prices are the same as before.', .5], 'bo2', 'bo3', 'bo4', 'bo5'] },
    { ch: 'Which letter is easier to cancel?', lines: [['ez0', 'One order is 3x + 2y = 18. Yousef buys 2 juices, and gives one doughnut back. 2x − y = 5.', 'One order is, 3 x plus 2 y equals 18. Yousef buys 2 juices, and gives one doughnut back. 2 x minus y equals 5.', .4], 'ez1', 'ez2', 'ez3'] },
    { ch: 'What if everything cancels?', lines: ['al1', 'al2', 'al3', 'al5', 'al4', 'al6'] }
  ]
};
if (typeof module !== 'undefined') module.exports = window.U4_CUT;
