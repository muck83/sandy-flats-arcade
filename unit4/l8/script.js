/* Unit 4 Lesson 8 video: the words. [id, caption, words to speak when they differ, seconds of quiet after,
   'up' or 'open' for a question, seconds of the quiet that are for thinking]. See l2/script.js.
   The numbers: y = x + 2 and 2x + 3y = 21 give (3, 5). x − 2y = 1 and 2x + 3y = 23 give (7, 3). x + y = 7 and 3x − y = 9
   give (4, 3). The stone of Lesson 4: 4x + 3y = 24 and 2x + 14y = 63 give (2.94, 4.08). Your turn: x − y = 3 and 2x + 3y = 16 give (5, 2). */
window.U4_SCRIPT = [
  { ch: 'Why brackets?', lines: [
    ['open1', 'You know how to swap. Here, y is x + 2. And on the big scale there are 3 pink blocks.', 'You know how to swap. Here, y is x plus 2. And on the big scale, there are 3 pink blocks.', .5],
    ['open2', 'So Gus swaps them. He writes 2x + 3x + 2. But his side is 4 too short, so his scale tips.', 'So Gus swaps them. He writes 2 x, plus 3 x, plus 2. But his side is 4 too short, so his scale tips.', .4],
    ['open3', 'So why does it need brackets?', '', 4, 'open'],
    ['open3b', 'Call x + 2 a package. One package is worth one y.', 'Call x plus 2 a package. One package is worth one y.', .5],
    ['open4', '3y means 3 whole packages. x + 2, and x + 2, and x + 2. Gus put in only one of the 2s.', '3 y means 3 whole packages. x plus 2, and x plus 2, and x plus 2. Gus put in only one of the 2s.', .8],
    ['open5', 'So write 3, and put the package in brackets. The 3 multiplies everything inside. 3x + 6. Now it balances.', 'So write 3, and put the package in brackets. The 3 multiplies everything inside. 3 x, plus 6. Now it balances.', 1.1]] },
  { ch: 'Make a package', lines: [
    ['pk1', 'But what if nobody gives you a package? x − 2y = 1, and 2x + 3y = 23. No letter is alone.', 'But what if nobody gives you a package? x minus 2 y equals 1. And, 2 x plus 3 y equals 23. No letter is alone.', .5],
    ['pk2', 'Which letter is the easiest to get alone?', '', 4.5, 'open'],
    ['pk3', 'Look for a letter with 1 in front. This x. The others come in twos and threes, so you would have to cut them up.', '', .8],
    ['pk4', 'Look at x − 2y = 1. Take a whole gold block. Cut 2 pink pieces off the top, and only 1 is left.', 'Look at, x minus 2 y equals 1. Take a whole gold block. Cut 2 pink pieces off the top, and only 1 is left.', .7],
    ['pk5', 'So put them back. Add 2y to both sides, and x = 2y + 1. You made a package.', 'So put them back. Add 2 y to both sides, and x equals 2 y, plus 1. You made a package.', 1.1]] },
  { ch: 'Where does it go?', lines: [
    ['wh1', 'Which equation do you put it in?', '', 3.4, 'open'],
    ['wh2', 'Say you put it back in the first one. 2y + 1, take away 2y. That leaves 1 = 1.', 'Say you put it back in the first one. 2 y plus 1, take away 2 y. That leaves 1 equals 1.', .5],
    ['wh3', 'It is true, but it tells you nothing. You made the package from that equation, so of course it fits.', '', .8],
    ['wh4', 'So put it in the other one. 2x means 2 packages. 2, then 2y + 1 in brackets, plus 3y, equals 23.', 'So put it in the other one. 2 x means 2 packages. 2, then 2 y plus 1 in brackets, plus 3 y, equals 23.', .7],
    ['wh5', 'Open the brackets, and count. 7y + 2 = 23. So y = 3. Then go back, and x is 2 times 3, plus 1. That is 7.', 'Open the brackets, and count. 7 y, plus 2, equals 23. So y equals 3. Then go back, and x is 2 times 3, plus 1. That is 7.', .5],
    ['wh6', 'Check both equations. 7 − 6 is 1. And 14 + 9 is 23.', 'Check both equations. 7 minus 6 is 1. And 14 plus 9 is 23.', 1.1]] },
  { ch: 'A minus in front', lines: [
    ['mi1', 'Here is the one that catches people. x + y = 7, and 3x − y = 9.', 'Here is the one that catches people. x plus y equals 7. And, 3 x minus y equals 9.', .4],
    ['mi2', 'y has a 1 in front, so y = 7 − x. That is the package. So from 3x, we must take away the whole package.', 'y has a 1 in front, so y equals 7 minus x. That is the package. So from 3 x, we must take away the whole package.', .6],
    ['mi3', 'Then what happens to the x inside the package?', '', 4, 'open'],
    ['mi4', 'Take away 7. The clear part is what is left, and it is too short. You took too much. y is not 7. It is x less than 7.', '', .5],
    ['mi4b', 'So x goes back on. Now the clear part is level again.', '', .8],
    ['mi5', 'It is 3x − 7 + x. A minus in front changes every sign in the package.', 'It is 3 x, minus 7, plus x. A minus in front changes every sign in the package.', .7],
    ['mi6', 'Count the gold blocks. There are 4, with 7 taken off. 4x − 7 = 9.', 'Count the gold blocks. There are 4, with 7 taken off. 4 x, minus 7, equals 9.', .5],
    ['mi7', 'Add 7 to both sides. The 7 comes back on the left, and 9 becomes 16. 4x = 16, so x = 4.', 'Add 7 to both sides. The 7 comes back on the left, and 9 becomes 16. 4 x equals 16, so x equals 4.', .6],
    ['mi8', 'Go back, and y is 7 − 4. That is 3. Check both. 4 + 3 is 7. And 12 − 3 is 9.', 'Go back, and y is 7 minus 4. That is 3. Check both. 4 plus 3 is 7. And 12 minus 3 is 9.', 1.1]] },
  { ch: 'When the letters vanish', lines: [
    ['no1', 'Now watch this one. y = x + 2, and 2y = 2x + 10. Swap in 2 packages.', 'Now watch this one. y equals x plus 2. And, 2 y equals 2 x plus 10. Swap in 2 packages.', .6],
    ['no2', 'What is left if you take 2x from both sides?', 'What is left if you take 2 x from both sides?', 3.8, 'open'],
    ['no3', '4 = 10. The letters have gone, and what is left is false. The gap is 6.', '4 equals 10. The letters have gone, and what is left is false. The gap is 6.', .4],
    ['no3b', 'Put the x blocks back. Make x taller, or shorter. The gap is always 6. So the scale can never balance.', '', .8],
    ['no4', 'No pair works, so there is no solution. Now look at the graph. Halve the second equation, and it says y = x + 5.', 'No pair works, so there is no solution. Now look at the graph. Halve the second equation, and it says, y equals x plus 5.', .4],
    ['no4b', 'Same climb, different start. The lines are parallel, and they never meet.', '', .9],
    ['no5', 'But what if that 10 was a 4?', '', 3.6, 'open'],
    ['no6', 'Then you get 4 = 4. It is true for every x. It was one equation, written in two ways. So there are infinitely many solutions.', 'Then you get, 4 equals 4. It is true for every x. It was one equation, written in two ways. So there are infinitely many solutions.', 1.2]] },
  { ch: 'The stone from space', lines: [
    ['st1', 'Remember the stone from space, in Lesson 4? It looked like (3, 4), and it wasn\'t. So where was it, exactly?', 'Remember the stone from space, in Lesson 4? It looked like 3, 4, and it wasn\'t. So where was it, exactly?', 1.5, 'open'],
    ['st2', 'No letter has a 1 in front. But look at 2x + 14y = 63. Cut it all in half, and x is alone. x = 31.5 − 7y.', 'No letter has a 1 in front. But look at 2 x, plus 14 y, equals 63. Cut it all in half, and you can get x alone. x equals 31.5, minus 7 y.', .7],
    ['st3', 'Put 4 packages in the other equation. 126 − 28y + 3y = 24. Count the y\'s, and that is 126 − 25y = 24.', 'Put 4 packages in the other equation. 126, minus 28 y, plus 3 y, equals 24. Count the y\'s, and that is, 126 minus 25 y, equals 24.', .5],
    ['st3b', 'Add 25y to both sides. 126 = 24 + 25y. Take 24 from both. 102 = 25y. So y is 4.08.', 'Add 25 y to both sides. 126 equals 24, plus 25 y. Take 24 from both. 102 equals 25 y. So y is 4.08.', .6],
    ['st4', 'Go back, and x is 31.5 − 28.56. That is 2.94.', 'Go back, and x is 31.5, minus 28.56. That is 2.94.', 1],
    ['st5', 'It fits both equations. No zooming, and no guessing. You can find the exact place from your desk.', '', 1.3]] },
  { ch: 'Your turn', lines: [
    ['try0', 'Your turn. x − y = 3, and 2x + 3y = 16. Pause the video now, and try it on paper.', 'Your turn. x minus y equals 3. And, 2 x plus 3 y equals 16. Pause the video now, and try it on paper.', .3],
    ['try1', 'What are x and y?', '', 11, 'open'],
    ['try2', 'x has a 1 in front, so make the package. x = y + 3. Put in 2 of them. That is 5y + 6 = 16. So 5y is 10, and y = 2.', 'x has a 1 in front, so make the package. x equals y plus 3. Put in 2 of them. That is 5 y, plus 6, equals 16. So 5 y is 10, and y equals 2.', .6],
    ['try3', 'Go back, and x is 2 + 3. That is 5. Then check. 5 − 2 is 3. And 10 + 6 is 16.', 'Go back, and x is 2 plus 3. That is 5. Then check. 5 minus 2 is 3. And 10 plus 6 is 16.', 1.1],
    ['end1', 'So if no letter is alone, make your own package. Keep it in brackets, and put it in the other equation.', '', 1],
    ['end2', 'And if the letters vanish, read what is left. False means never. True means always.', '', 2]] }
];
if (typeof module !== 'undefined') module.exports = window.U4_SCRIPT;
