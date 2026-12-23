/* The two videos of Lesson 8, chosen from script.js. How this works: ../lib/cut.js */
window.U4_CUT = {
  core: [
    { ch: 'Why brackets?', lines: [
      ['open1', 'You know how to swap. Here, y is x + 2. But there are 3 pink blocks.', 'You know how to swap. Here, y is x plus 2. But there are 3 pink blocks.', .8],
      ['open3b', 'Call x + 2 a package. One package is worth one y.', 'Call x plus 2 a package. One package is worth one y.', .8],
      ['open4', 'So 3y means 3 whole packages.', 'So 3 y means 3 whole packages.', 1],
      ['open5', 'Put the package in brackets. 3(x + 2) is 3x + 6.', 'Put the package in brackets. 3 times, x plus 2, is 3 x plus 6.', 1.6]] },
    { ch: 'Make a package', lines: [
      ['pk1', 'But what if no letter is alone? Look at x − 2y = 1.', 'But what if no letter is alone? Look at, x minus 2 y equals 1.', .8],
      'pk2',
      ['pk3', 'This x. It has a 1 in front, so there is nothing to divide.', '', 1],
      ['pk5', 'Add 2y to both sides, and x = 2y + 1. You made a package.', 'Add 2 y to both sides, and x equals 2 y plus 1. You made a package.', 1.6]] },
    { ch: 'Swap and solve', lines: [
      ['wh4', 'Put it in the other equation. 2x means 2 packages.', 'Put it in the other equation. 2 x means 2 packages.', 1],
      ['wh5', 'Open the brackets, and count. 7y + 2 = 23. So y = 3. Go back, and x = 7.', 'Open the brackets, and count. 7 y plus 2 equals 23. So y equals 3. Go back, and x equals 7.', 1.2],
      ['wh6', 'Check both. 7 − 6 is 1. And 14 + 9 is 23.', 'Check both. 7 minus 6 is 1. And 14 plus 9 is 23.', 1.4]] },
    { ch: 'Your turn', lines: [
      'try0', 'try1',
      ['try2', 'Make the package: x = y + 3. Put in 2 of them. Then 5y + 6 = 16. So y = 2.', 'Make the package. x equals y plus 3. Put in 2 of them. Then 5 y plus 6 equals 16. So y equals 2.', 1],
      ['try3', 'Go back, and x = 5. Check both. 5 − 2 is 3. And 10 + 6 is 16.', 'Go back, and x equals 5. Check both. 5 minus 2 is 3. And 10 plus 6 is 16.', 1.2],
      ['end1', 'So if no letter is alone, make a package. Keep it in brackets. Then swap.', '', 1.8]] }
  ],
  more: [
    { ch: 'What goes wrong without brackets?', lines: [['open2', 'y is x + 2. Gus swaps 3 of them, and he writes 2x + 3x + 2. But his side is too short.', 'y is x plus 2. Gus swaps 3 of them, and he writes 2 x plus 3 x, plus 2. But his side is too short.', .8], 'open3', 'open4', 'open5'] },
    { ch: 'Which equation do you put it in?', lines: [['wh1', 'You made x = 2y + 1 from the first equation. So which one do you put it in?', 'You made x equals 2 y plus 1, from the first equation. So which one do you put it in?', 3.4, 'open'], 'wh2', 'wh3'] },
    { ch: 'What if there is a minus in front?', lines: ['mi1', 'mi2', 'mi3', 'mi4', 'mi4b', 'mi5', 'mi6', 'mi7', 'mi8'] },
    { ch: 'What if the letters vanish?', lines: ['no1', 'no2', 'no3', 'no3b', 'no4', 'no4b', 'no5', 'no6'] },
    { ch: 'Where was the stone from space?', lines: ['st1', 'st2', 'st3', 'st3b', 'st4', 'st5'] }
  ]
};
if (typeof module !== 'undefined') module.exports = window.U4_CUT;
