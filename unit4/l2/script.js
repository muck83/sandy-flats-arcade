/* Unit 4 Lesson 2 video: the words. [id, caption, words to speak when they differ, seconds of quiet after,
   'up' or 'open' for a question, seconds of the quiet that are for thinking]. See l1/script.js. */
window.U4_SCRIPT = [
  { ch: 'Where did x go?', lines: [
    ['open1', 'You are solving an equation. You do everything right. And then, x disappears.', '', .6],
    ['open2', 'All that is left is 5 = 13. Did you make a mistake?', 'All that is left, is 5 equals 13. Did you make a mistake?', 2.6, 'up'],
    ['open3', 'No. The equation is telling you something. To understand it, we need to see an equation move.', '', .6],
    ['open4', 'Last time, each line was a whole equation. This time, each line is just one side of an equation.', '', .8]] },
  { ch: 'Two savers', lines: [
    ['jar1', 'Yousef has 5 coins, and he saves 3 more every day. Lina already has 13, but she only saves 1 a day.', '', .5],
    ['jar2', 'Call the number of days x. After x days, Yousef has 3x + 5 coins, and Lina has x + 13.', 'Call the number of days x. After x days, Yousef has 3 x plus 5 coins. And Lina has x, plus 13.', .7],
    ['jar3', 'On which day will they have the same amount?', '', 4.5, 'open']] },
  { ch: 'Watch the gap', lines: [
    ['gap1', 'Let\'s watch. On day zero, it\'s 5 against 13. Lina is 8 ahead.', '', .6],
    ['gap2', 'Day one: 8 and 14. Day two: 11 and 15.', '', .5],
    ['gap3', 'What is happening to the gap?', '', 3, 'open'],
    ['gap4', 'It closes by 2 every day. He climbs 3, she climbs 1, so he gains 2.', '', .5],
    ['gap5', '8, 6, 4, 2. And on day four, nothing. 17 and 17. They are equal.', '', .9],
    ['gap6', 'After that, Yousef pulls away, and they never meet again. So there is one solution: x = 4.', 'After that, Yousef pulls away, and they never meet again. So there is one solution. x equals 4.', 1]] },
  { ch: 'What solving really does', lines: [
    ['do1', 'You don\'t usually draw this. You solve it, by doing the same thing to both sides. So let\'s see what that does to the picture.', '', .5],
    ['do2', 'Both of them save at least 1 coin a day. After x days, that is x coins each. Take those away from both.', '', 2.6],
    ['do3', 'His climb drops from 3 to 2. Hers drops from 1 to nothing, so she goes flat.', '', .7],
    ['do4', 'But did the meeting day move?', '', 2.6, 'up'],
    ['do5', 'No. It is lower, but it is still day four. If two things are equal, and you take the same from both, they are still equal.', '', .6],
    ['do6', 'Now look at day four on its own. 13 coins each. Take 5 from both. 8 each. Still equal.', '', .8],
    ['do6b', 'Split each tower into two equal piles, and keep just one. Half of 8 is 4, on both sides. Still equal.', '', 1],
    ['do6c', 'So the lines drop again, and they still meet on day four.', '', .8],
    ['do7', 'That is what solving is. You keep making the picture simpler, without ever moving the answer. Until it just tells you: x = 4.', 'That is what solving is. You keep making the picture simpler, without ever moving the answer. Until it just tells you. x equals 4.', 1.1]] },
  { ch: 'When x disappears', lines: [
    ['non1', 'Now change one thing. Lina saves 3 a day as well. So it\'s 3x + 5, and 3x + 13.', 'Now change one thing. Lina saves 3 a day as well. So it\'s 3 x plus 5. And 3 x, plus 13.', .5],
    ['non2', 'When will they be equal now?', '', 4, 'open'],
    ['non3', 'Never. She starts 8 ahead, and they climb at the same speed. The gap can\'t close.', '', .8],
    ['non4', 'So watch what happens when you solve it. Take 3x away from both. All the climbing goes. And only the starting coins are left.', 'So watch what happens when you solve it. Take 3 x away from both. All the climbing goes. And only the starting coins are left.', .6],
    ['non5', '5 = 13. It isn\'t a mistake. It is the gap that never closes. It is false on every day, so there is no solution.', '5 equals 13. It isn\'t a mistake. It is the gap that never closes. It is false on every day. So there is no solution.', 1.2]] },
  { ch: 'Always equal', lines: [
    ['all1', 'One more. Yousef has 2x + 6. Lina has two jars, and in each jar there are x + 3. So she has 2(x + 3).', 'One more. Yousef has 2 x plus 6. Lina has two jars, and in each jar there are, x plus 3. So she has 2 times, x plus 3.', .4],
    ['all1b', 'This is day four, so each x is 4 coins.', '', .5],
    ['all2', 'How will their pictures compare?', '', 3.5, 'open'],
    ['all3', 'Open the bracket: tip out the jars, and sort the coins. Two lots of x, and two lots of 3. That is 2x + 6. The same as his.', 'Open the bracket. Tip out the jars, and sort the coins. Two lots of x, and two lots of 3. That is 2 x plus 6. The same as his.', .7],
    ['all3b', 'But that was only day four. What about the other days?', '', 2.6, 'open'],
    ['all3c', 'Day zero: 6 and 6. Day one: 8 and 8. Day two: 10 and 10. They grow together, so they are equal every day.', '', .8],
    ['all4', 'They were never two different amounts. It was one amount, written in two ways.', '', .6],
    ['all5', 'Take 2x from both, and you get 6 = 6. True on every day. So every number works: infinitely many solutions.', 'Take 2 x from both, and you get 6 equals 6. True on every day. So every number works. Infinitely many solutions.', 1.2]] },
  { ch: 'See it before you solve it', lines: [
    ['see1', 'So the ending tells you the story. x equals a number: they meet once. Something false: they never meet. Something true: they are always together.', '', .8],
    ['see2', 'But could you tell before you solve?', '', 2.6, 'up'],
    ['see3', 'Look at how fast each side climbs. If the climbs are different, they must meet, exactly once.', '', .6],
    ['see3b', 'But what if Yousef starts ahead, and climbs faster too? Will they ever meet?', '', 3, 'up'],
    ['see3c', 'From day zero, the gap only grows. But run the days backwards. The lines cross at x = −4, just before the story began.', 'From day zero, the gap only grows. But run the days backwards. The lines cross at x equals negative 4, just before the story began.', .8],
    ['see3d', 'So different climbs always give one solution. It just may not be a day in the story.', '', .8],
    ['see4', 'If the climbs are the same, look at the start. Different starts, never. Same start, always.', '', 1]] },
  { ch: 'Your turn', lines: [
    ['try1', 'Your turn. Pause the video now. 4x + 1 = 4x − 3. One solution, none, or infinitely many?', 'Your turn. Pause the video now. 4 x plus 1, equals, 4 x minus 3. One solution, none, or infinitely many?', 7, 'open'],
    ['try2', 'Both sides climb by 4. But one starts at 1, and the other starts at −3. So the gap never closes. No solution.', 'Both sides climb by 4. But one starts at 1, and the other starts at negative 3. So the gap never closes. No solution.', 1],
    ['end1', 'So when x disappears, don\'t panic. It means both sides were climbing together. And what is left tells you if they started together too.', '', .8],
    ['end2', 'And the two shorelines from last time can do the same. They can cross once, never cross, or lie on top of each other.', '', 1.6]] }
];
if (typeof module !== 'undefined') module.exports = window.U4_SCRIPT;
