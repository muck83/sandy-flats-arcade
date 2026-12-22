/* Unit 4 Lesson 10 video: the words. [id, caption, words to speak when they differ, seconds of quiet after,
   'up' or 'open' for a question, seconds of the quiet that are for thinking]. See l2/script.js.
   It follows Lesson 9: the same shop, but today a juice is 4 and a doughnut is 3. In the last pair a doughnut is 2. */
window.U4_SCRIPT = [
  { ch: 'Nothing matches', lines: [
    ['no1', 'It is a new day at the snack shop, and the prices have changed. Priya buys 2 juices and a doughnut, for 11 SAR.', 'It is a new day at the snack shop, and the prices have changed. Priya buys 2 juices and a doughnut, for 11 riyals.', .4],
    ['no2', 'Yousef buys 3 juices and 2 doughnuts, for 18.', '', .5],
    ['no3', 'Last time, you took one order away from the other. So take hers away from his.', '', .9],
    ['no4', 'A juice and a doughnut are left, for 7 SAR. That is fair, and it is true. But there are still two letters. You are stuck.', 'A juice and a doughnut are left, for 7 riyals. That is fair, and it is true. But there are still two letters. You are stuck.', .8],
    ['no5', 'What could you do to make something match?', '', 5, 'open']] },
  { ch: 'Order it twice', lines: [
    ['tw1', 'Look at the doughnuts. Priya has 1, and Yousef has 2. So let Priya order the same tray again.', '', .7],
    ['tw2', '4 juices and 2 doughnuts. What does she pay now?', '', 3.2, 'open'],
    ['tw3', '22. Two trays, so two lots of 11. It is copies, like in Lesson 3. If the tray and the coins are equal, 2 copies of both are equal too.', 'Twenty two. Two trays, so two lots of 11. It is copies, like in Lesson 3. If the tray and the coins are equal, 2 copies of both are equal too.', .6],
    ['tw4', 'Now the doughnuts match. Take Yousef\'s order away. One juice is left, and 4 SAR. x = 4.', 'Now the doughnuts match. Take Yousef\'s order away. One juice is left, and 4 riyals. x equals 4.', .9],
    ['tw5', 'Go back to one of the first orders. 8 + y = 11, so y = 3. And check the other one. 12 plus 6 is 18.', 'Go back to one of the first orders. 8 plus y equals 11, so y equals 3. And check the other one. 12 plus 6 is 18.', 1.2]] },
  { ch: 'Copy the whole order', lines: [
    ['wh1', 'Gus makes 2 copies too. But he writes 4x + 2y = 11.', 'Gus makes 2 copies too. But he writes, 4 x, plus 2 y, equals 11.', .3],
    ['wh2', 'What is wrong?', '', 3.6, 'open'],
    ['wh3', 'He ordered 2 trays, but he paid for 1. If he carries on, a juice costs negative 7 SAR!', 'He ordered 2 trays, but he paid for 1. If he carries on, a juice costs negative 7 riyals!', 1],
    ['wh4', 'And Lina copies only the doughnut. That is not her order twice. So copy everything on the tray, and the price.', '', 1.1]] },
  { ch: 'The same crossing', lines: [
    ['ln1', 'But wait. We changed Priya\'s equation. So how do we know that the answer is still right?', '', 3.6, 'open'],
    ['ln2', 'Here is her order as a line. Every point on it is a pair of prices that makes 11. (5, 1) works. So does (4, 3).', 'Here is her order as a line. Every point on it is a pair of prices that makes 11. 5, 1 works. So does 4, 3.', .5],
    ['ln3', 'Now which prices make two trays cost 22?', '', 3.2, 'open'],
    ['ln4', 'Exactly the same ones. If one tray is 11, then two trays are 22. So a copy is the same line.', '', .8],
    ['ln5', 'And Yousef\'s line still crosses it at (4, 3). Nothing has moved.', 'And Yousef\'s line still crosses it at 4, 3. Nothing has moved.', .6],
    ['ln6', 'When you take one from the other, you get x = 4. That is a new line, but it goes through the same point. That is why elimination works.', 'When you take one from the other, you get, x equals 4. That is a new line, but it goes through the same point. That is why elimination works.', 1.3]] },
  { ch: 'Copy both', lines: [
    ['bo1', 'Now try 3x + 2y = 18, and 2x + 3y = 17.', 'Now try, 3 x, plus 2 y, equals 18. And 2 x, plus 3 y, equals 17.', .4],
    ['bo2', 'How many copies of each one do you need, to make the doughnuts match?', '', 5, 'open'],
    ['bo3', '3 copies of the first, and 2 copies of the second. Now they both have 6. It is the first number in both times tables.', '', .7],
    ['bo4', 'The prices are 54 and 34. Take away, and 5x = 20. So x = 4.', 'The prices are 54 and 34. Take away, and 5 x equals 20. So x equals 4.', 1.1]] },
  { ch: 'The easy letter', lines: [
    ['ez1', 'You can choose which letter to cancel. 3x + 2y = 18, and 2x − y = 5. Which one is easier?', 'You can choose which letter to cancel. 3 x, plus 2 y, equals 18. And 2 x, minus y, equals 5. Which one is easier?', 4.6, 'open'],
    ['ez2', 'To match the juices, you need copies of both orders. To match the doughnuts, you need 2 copies of just one.', '', .6],
    ['ez3', 'So copy the second order. 4x − 2y = 10. Now 2 doughnuts fill 2 gaps, so add. 7x = 28, so x = 4.', 'So copy the second order. 4 x, minus 2 y, equals 10. Now 2 doughnuts fill 2 gaps, so add. 7 x equals 28. So x equals 4.', 1.1]] },
  { ch: 'When everything cancels', lines: [
    ['al1', 'One more. Lina pays 10 SAR for a juice and 2 doughnuts. Marcus pays 22 for 2 juices and 4 doughnuts.', 'One more. Lina pays 10 riyals for a juice and 2 doughnuts. Marcus pays 22 for 2 juices and 4 doughnuts.', .4],
    ['al2', 'Make 2 copies of Lina\'s order, and take them away. What will be left?', '', 4.4, 'open'],
    ['al3', 'Nothing on the tray, and 2 SAR. 0 = 2. That is impossible. The same things can\'t cost 20 and 22. So there is no solution.', 'Nothing on the tray, and 2 riyals. Zero equals 2. That is impossible. The same things can\'t cost 20 and 22. So there is no solution.', .9],
    ['al4', 'But what if Marcus pays 20? Then you get 0 = 0. It is true, but it tells you nothing new. It is Lina\'s order twice, so there are infinitely many solutions.', 'But what if Marcus pays 20. Then you get, zero equals zero. It is true, but it tells you nothing new. It is Lina\'s order twice, so there are infinitely many solutions.', 1.3]] },
  { ch: 'Your turn', lines: [
    ['try1', 'Your turn. x + 3y = 10, and 2x + 5y = 18.', 'Your turn. x, plus 3 y, equals 10. And 2 x, plus 5 y, equals 18.', .3],
    ['try2', 'What will you copy, and what are x and y?', '', 11, 'open'],
    ['try3', 'Make 2 copies of the first. 2x + 6y = 20. Take the second one away, and y = 2.', 'Make 2 copies of the first. 2 x, plus 6 y, equals 20. Take the second one away, and y equals 2.', .5],
    ['try4', 'Go back. x + 6 = 10, so x = 4. And check the second one. 8 plus 10 is 18.', 'Go back. x plus 6 equals 10, so x equals 4. And check the second one. 8 plus 10 is 18.', 1.1],
    ['end1', 'So if nothing matches, make copies until something does. The whole order, every time. Things and coins.', '', 1.2],
    ['end2', 'Now you have three ways to solve two equations. Which one should you use? That is next.', '', 2.4]] }
];
if (typeof module !== 'undefined') module.exports = window.U4_SCRIPT;
