/* The two videos of Lesson 1, chosen from script.js. How this works: ../lib/cut.js */
window.U4_CUT = {
  hide: { core: ['eq3', 'eq4d'], more: ['eq3'] },
  core: [
    { ch: 'One clue', lines: [
      ['hook1', 'Priya sells popcorn for 6 riyals, and juice for 3. Last night she took exactly 60. But the receipt is smudged.', '', .6],
      'hook1b',
      ['hook2', 'What did she sell?', '', 4, 'open'],
      ['g1', 'Try a guess. 6 popcorn and 6 juice. 36, plus 18. That is 54. Too low.', '', .8],
      ['g2', 'What about 9 and 5?', '', 3, 'up'],
      ['g2b', '54, plus 15. That is 69. Too high.', '', .8],
      ['g3', 'One guess at a time is slow. Let\'s see them all at once.', '', .8]] },
    { ch: 'Every guess gets a place', lines: [
      ['map1', 'Give every guess its own place on a map.', '', .4],
      ['map2', 'One step right is one more popcorn. One step away is one more juice.', '', .8],
      ['map3', 'So 4 popcorn and 2 juice is here, at (4, 2).', 'So 4 popcorn and 2 juice is here, at 4, 2.', 1]] },
    { ch: 'Cost is a height', lines: [
      ['up1', 'Now show what each order costs, as a height.', '', 1],
      ['up2', 'Four popcorn makes 24. Two juice makes 6. So this tower is 30 tall.', '', 1],
      ['up6', 'Do that for every place on the map.', '', 2],
      ['up7', 'Fill in the gaps, and you get a hill.', '', 1.2]] },
    { ch: 'Find every 60', lines: [
      'sea1b',
      ['sea2', 'Let\'s use water. It finds every place at the same height.', '', .7],
      'sea2b',
      ['sea5', 'Everywhere along this edge, the cost is exactly 60.', '', .8],
      ['sea6', 'And look. It is a line.', '', 1.6]] },
    { ch: 'So that\'s the line', lines: [
      ['eq1', 'Now look straight down. This is the graph of 6x + 3y = 60.', 'Now look straight down. This is the graph of, 6 x plus 3 y equals 60.', 1.8],
      ['eq4', 'Every point on the line is a right answer. (4, 12) works. So does (8, 4). So does (10, 0).', 'Every point on the line is a right answer. 4, 12 works. So does 8, 4. So does 10, 0.', 1],
      ['eq5', 'So one equation has many answers. We need another clue.', '', 1.4]] },
    { ch: 'A second clue', lines: [
      ['two1', 'Priya remembers something. "I sold 12 things in total." So x + y = 12.', 'Priya remembers something. I sold 12 things in total. So x plus y equals 12.', 1],
      ['two5', 'That makes a second line, on the same map.', '', 1.4],
      ['two6', 'On blue, the money is right. On green, the count is right.', '', .8],
      ['two7b', 'Can you see where both are right?', '', 4.5, 'up'],
      ['two8', 'Only at (8, 4). 8 popcorn and 4 juice.', 'Only at 8, 4. 8 popcorn, and 4 juice.', 1.8]] },
    { ch: 'Your turn', lines: [
      ['sys1', 'Two equations together are called a system. The solution makes both of them true.', '', 1.2],
      'try1', 'try1b',
      ['try2', 'The count is right: 12 things. But the money is 18 plus 27. That is 45, not 60. So, no.', '', 1.6]] }
  ],
  more: [
    { ch: 'Where exactly does the hill meet the water?', lines: ['cut0', 'cut1', 'cut2', 'cut3', 'sea5', 'sea6'] },
    { ch: 'Why is the edge straight?', lines: ['why0', 'why1', 'why2', 'why2b', 'why3', 'why4', 'why4b', 'why4c', 'why5'] },
    { ch: 'What if popcorn gets cheaper, the more you buy?', lines: ['bend1', 'bend1b', 'bend2', 'bend3', 'bend4'] },
    { ch: 'What is between the whole numbers?', lines: ['eq4', 'eq4b', 'eq4c', 'eq4d'] }
  ]
};
if (typeof module !== 'undefined') module.exports = window.U4_CUT;
