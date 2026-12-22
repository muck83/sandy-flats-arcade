/* Unit 4 Lesson 8 video: the words. [id, caption, words to speak when they differ, seconds of quiet after,
   'up' or 'open' for a question, seconds of the quiet that are for thinking]. See l2/script.js.
   The numbers: y = x + 2 and 2x + 3y = 21 give (3, 5). x − 2y = 1 and 2x + 3y = 23 give (7, 3). x + y = 7 and 3x − y = 9
   give (4, 3). The stone of Lesson 4: 4x + 3y = 24 and 2x + 14y = 63 give (2.94, 4.08). */
window.U4_SCRIPT = [
  { ch: 'Why brackets?', lines: [
    ['open1', 'You know how to swap. Here, y is x + 2. And on the big scale there are 3 pink blocks.', 'You know how to swap. Here, y is x plus 2. And on the big scale, there are 3 pink blocks.', .5],
    ['open2', 'So Gus swaps them. He writes 2x + 3x + 2. But his scale tips.', 'So Gus swaps them. He writes 2 x, plus 3 x, plus 2. But his scale tips.', .4],
    ['open3', 'So why does it need brackets?', '', 4, 'open'],
    ['open4', '3y means 3 whole packages. x + 2, and x + 2, and x + 2. Gus put in only one of the 2s.', '3 y means 3 whole packages. x plus 2, and x plus 2, and x plus 2. Gus put in only one of the 2s.', .8],
    ['open5', 'So write 3, and put the package in brackets. The 3 multiplies everything inside. 3x + 6. Now it balances.', 'So write 3, and put the package in brackets. The 3 multiplies everything inside. 3 x, plus 6. Now it balances.', 1.1]] },
  { ch: 'Make a package', lines: [
    ['pk1', 'But what if nobody gives you a package? x − 2y = 1, and 2x + 3y = 23. No letter is alone.', 'But what if nobody gives you a package? x minus 2 y equals 1. And, 2 x plus 3 y equals 23. No letter is alone.', .5],
    ['pk2', 'Which letter is the cheapest to get alone?', '', 4.5, 'open'],
    ['pk3', 'Look for a letter with 1 in front. This x. The others come in twos and threes, so you would have to cut them up.', '', .8],
    ['pk4', 'x − 2y = 1. It says that if you cut 2 pink blocks off the gold one, only 1 is left.', 'x minus 2 y equals 1. It says that if you cut 2 pink blocks off the gold one, only 1 is left.', .7],
    ['pk5', 'So put them back. Add 2y to both sides, and x = 2y + 1. You made a package.', 'So put them back. Add 2 y to both sides, and x equals 2 y, plus 1. You made a package.', 1.1]] },
  { ch: 'Where does it go?', lines: [
    ['wh1', 'Which equation do you put it in?', '', 3.4, 'open'],
    ['wh2', 'Say you put it back in the first one. 2y + 1, take away 2y. That leaves 1 = 1.', 'Say you put it back in the first one. 2 y plus 1, take away 2 y. That leaves 1 equals 1.', .5],
    ['wh3', 'It is true, but it tells you nothing. You made the package from that equation, so of course it fits.', '', .8],
    ['wh4', 'So put it in the other one. 2x means 2 packages. 2, then 2y + 1 in brackets, plus 3y, equals 23.', 'So put it in the other one. 2 x means 2 packages. 2, then 2 y plus 1 in brackets, plus 3 y, equals 23.', .7],
    ['wh5', 'Open the brackets, and count. 7y + 2 = 23. So y = 3. Then go back, and x is 2 times 3, plus 1. That is 7.', 'Open the brackets, and count. 7 y, plus 2, equals 23. So y equals 3. Then go back, and x is 2 times 3, plus 1. That is 7.', 1.1]] },
  { ch: 'A minus in front', lines: [
    ['mi1', 'Here is the one that catches people. x + y = 7, and 3x − y = 9.', 'Here is the one that catches people. x plus y equals 7. And, 3 x minus y equals 9.', .4],
    ['mi2', 'y is cheap. y = 7 − x. So from 3x, we must take away the whole package.', 'y is cheap. y equals 7 minus x. So from 3 x, we must take away the whole package.', .6],
    ['mi3', 'Then what happens to the x inside the package?', '', 4, 'open'],
    ['mi4', 'Take away 7. But that is too much. y is not 7. It is x less than 7. So you must put x back.', '', .9],
    ['mi5', 'It is 3x − 7 + x. A minus in front changes every sign in the package.', 'It is 3 x, minus 7, plus x. A minus in front changes every sign in the package.', .7],
    ['mi6', 'So 4x − 7 = 9. Add 7 to both, and 4x is 16. x = 4, and y = 3.', 'So 4 x, minus 7, equals 9. Add 7 to both, and 4 x is 16. x equals 4, and y equals 3.', 1.1]] },
  { ch: 'When the letters vanish', lines: [
    ['no1', 'Now watch this one. y = x + 2, and 2y = 2x + 10. Swap in 2 packages.', 'Now watch this one. y equals x plus 2. And, 2 y equals 2 x plus 10. Swap in 2 packages.', .6],
    ['no2', 'What is left if you take 2x from both sides?', 'What is left if you take 2 x from both sides?', 3.8, 'open'],
    ['no3', '4 = 10. The letters have gone, and what is left is false. Make x taller or shorter, and the gap is still 6.', '4 equals 10. The letters have gone, and what is left is false. Make x taller, or shorter, and the gap is still 6.', 1],
    ['no4', 'So no pair works. No solution. On a graph, the lines are parallel, and they never meet.', '', .9],
    ['no5', 'But what if that 10 was a 4?', '', 3.6, 'open'],
    ['no6', 'Then you get 4 = 4. It is true for every x. It was one equation, written in two ways. So there are infinitely many solutions.', 'Then you get, 4 equals 4. It is true for every x. It was one equation, written in two ways. So there are infinitely many solutions.', 1.2]] },
  { ch: 'The stone from space', lines: [
    ['st1', 'Remember the stone from space, in Lesson 4? It looked like (3, 4), and it wasn\'t. So where was it, exactly?', 'Remember the stone from space, in Lesson 4? It looked like 3, 4, and it wasn\'t. So where was it, exactly?', 1.5, 'open'],
    ['st2', 'No letter has a 1 in front. But look at 2x + 14y = 63. Cut it all in half, and x is alone. x = 31.5 − 7y.', 'No letter has a 1 in front. But look at 2 x, plus 14 y, equals 63. Cut it all in half, and you can get x alone. x equals 31.5, minus 7 y.', .7],
    ['st3', 'Put 4 packages in the other equation. 126 − 28y + 3y = 24. So 25y is 102, and y is 4.08.', 'Put 4 packages in the other equation. 126, minus 28 y, plus 3 y, equals 24. So 25 y is 102. And y is 4.08.', .7],
    ['st4', 'Go back, and x is 2.94. No zooming, and no guessing. You can find the exact place from your desk.', '', 1.3]] },
  { ch: 'Your turn', lines: [
    ['try0', 'Your turn. x − y = 1, and 2x + 3y = 12.', 'Your turn. x minus y equals 1. And, 2 x plus 3 y equals 12.', .3],
    ['try1', 'What are x and y?', '', 11, 'open'],
    ['try2', 'x is cheap, so make the package. x = y + 1. Put in 2 of them. That is 5y + 2 = 12, so y = 2.', 'x is cheap, so make the package. x equals y plus 1. Put in 2 of them. That is 5 y, plus 2, equals 12. So y equals 2.', .6],
    ['try3', 'Go back, and x is 3. Then check. 3 − 2 is 1. And 6 + 6 is 12.', 'Go back, and x is 3. Then check. 3 minus 2 is 1. And 6 plus 6 is 12.', 1.1],
    ['end1', 'So if no letter is alone, make your own package. Keep it in brackets, and put it in the other equation.', '', 1],
    ['end2', 'And if the letters vanish, read what is left. False means never. True means always.', '', 2]] }
];
if (typeof module !== 'undefined') module.exports = window.U4_SCRIPT;
