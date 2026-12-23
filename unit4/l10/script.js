/* Unit 4 Lesson 10 video: the words. [id, caption, words to speak when they differ, seconds of quiet after,
   'up' or 'open' for a question, seconds of the quiet that are for thinking]. See l2/script.js.
   It follows Lesson 9: the same shop, but today a juice is 4 and a doughnut is 3. In the last pair, at a different shop, a doughnut is 2.
   A chapter's name shows under the video all the time, so it never answers a question. */
window.U4_SCRIPT = [
  { ch: 'Nothing matches', lines: [
    ['no1', 'It is a new day at the snack shop, and the prices have changed. Priya buys 2 juices and a doughnut, for 11 SAR.', 'It is a new day at the snack shop, and the prices have changed. Priya buys 2 juices and a doughnut, for 11 riyals.', .4],
    ['let', 'Again, x is the price of one juice, and y is the price of one doughnut.', '', .5],
    ['no2', 'Yousef buys 3 juices and 2 doughnuts, for 18.', '', .5],
    ['no3', 'Last time, you took one order away from the other. So take hers away from his.', '', .9],
    ['no4', 'A juice and a doughnut are left, for 7 SAR. That is fair, and it is true. But there are still two letters. You are stuck.', 'A juice and a doughnut are left, for 7 riyals. That is fair, and it is true. But there are still two letters. You are stuck.', .8],
    ['no5', 'What could you do to make something match?', '', 5, 'open']] },
  { ch: 'An idea', lines: [
    ['tw1', 'Look at the doughnuts. Priya has 1, and Yousef has 2. So let Priya order the same tray again.', '', .7],
    ['tw2', '4 juices and 2 doughnuts. What does she pay for both trays?', '', 3.2, 'open'],
    ['tw3', '22. Two trays, so two lots of 11. It is copies, like in Lesson 3. If the tray and the coins are equal, 2 copies of both are equal too.', 'Twenty two. Two trays, so two lots of 11. It is copies, like in Lesson 3. If the tray and the coins are equal, 2 copies of both are equal too.', .6],
    ['tw4', 'Now the doughnuts match. Take Yousef\'s order away. One juice is left, and 4 SAR. x = 4.', 'Now the doughnuts match. Take Yousef\'s order away. One juice is left, and 4 riyals. x equals 4.', .9],
    ['tw5', 'Go back to one of the first orders. 8 + y = 11, so y = 3. And check the other one. 12 plus 6 is 18.', 'Go back to one of the first orders. 8 plus y equals 11, so y equals 3. And check the other one. 12 plus 6 is 18.', 1.2]] },
  { ch: 'Gus tries it', lines: [
    ['wh1', 'Gus makes 2 copies too. But he writes 4x + 2y = 11.', 'Gus makes 2 copies too. But he writes, 4 x, plus 2 y, equals 11.', .3],
    ['wh2', 'What is wrong?', '', 3.6, 'open'],
    ['wh3', 'He ordered 2 trays, but he paid for 1. If he carries on, a juice costs negative 7 SAR!', 'He ordered 2 trays, but he paid for 1. If he carries on, a juice costs negative 7 riyals!', 1],
    ['wh4', 'And Lina copies only the doughnut. That is not her order twice. So copy everything on the tray, and the price.', '', 1.1]] },
  { ch: 'Is it still right?', lines: [
    ['ln1', 'But wait. We changed Priya\'s equation. So how do we know that the answer is still right?', '', 3.6, 'open'],
    ['ln2', 'Here is her order as a line. Every point on it is a pair of prices that makes 11. (5, 1) works. So does (4, 3).', 'Here is her order as a line. Every point on it is a pair of prices that makes 11. 5, 1 works. So does 4, 3.', .5],
    ['ln3', 'Now which prices make two trays cost 22?', '', 3.2, 'open'],
    ['ln4', 'Exactly the same ones. If one tray is 11, then two trays are 22. So a copy is the same line.', '', .8],
    ['ln5', 'And Yousef\'s line still crosses it at (4, 3). Come closer. Nothing has moved.', 'And Yousef\'s line still crosses it at 4, 3. Come closer. Nothing has moved.', .6],
    ['ln6', 'Put those prices in. Two of Priya\'s trays cost 16 and 6. That is 22. Yousef\'s cost 12 and 6. That is 18.', '', .4],
    ['ln7', 'Both are true at this point. So the difference is true here too. 22 take away 18 is 4. And the difference is one juice.', '', .5],
    ['ln8', 'So x = 4 has to go through the same point. That is why elimination works.', 'So, x equals 4, has to go through the same point. That is why elimination works.', 1.4]] },
  { ch: 'A harder pair', lines: [
    ['bo1', 'Now try 3x + 2y = 18, and 2x + 3y = 17. It is the same shop, so you already know what you should get.', 'Now try, 3 x, plus 2 y, equals 18. And 2 x, plus 3 y, equals 17. It is the same shop, so you already know what you should get.', .4],
    ['bo2', 'How many copies of each one do you need, to make the doughnuts match?', '', 5, 'open'],
    ['bo3', '3 copies of the first, and 2 copies of the second. Now they both have 6. It is the first number in both times tables.', '', .7],
    ['bo4', 'The prices are 54 and 34. Take away 4 juices, 6 doughnuts, and 34 SAR. 5x = 20, so x = 4.', 'The prices are 54 and 34. Take away 4 juices, 6 doughnuts, and 34 riyals. 5 x equals 20, so x equals 4.', 1.5],
    ['bo5', 'Go back. 12 + 2y = 18, so y = 3. The same prices as before.', 'Go back. 12, plus 2 y, equals 18, so y equals 3. The same prices as before.', 1.1]] },
  { ch: 'The easy letter', lines: [
    ['ez0', 'Now Yousef buys 2 juices, and he gives one doughnut back. So it comes off his bill. 2x − y = 5.', 'Now Yousef buys 2 juices, and he gives one doughnut back. So it comes off his bill. 2 x, minus y, equals 5.', .4],
    ['ez1', 'You can choose which letter to cancel. Which one is easier?', '', 4.6, 'open'],
    ['ez2', 'To match the juices, you need copies of both orders. To match the doughnuts, you need 2 copies of just one.', '', .6],
    ['ez3', 'So copy the second order. 4x − 2y = 10. Now 2 doughnuts fill 2 gaps, so add. 7x = 28, so x = 4 again.', 'So copy the second order. 4 x, minus 2 y, equals 10. Now 2 doughnuts fill 2 gaps, so add. 7 x equals 28. So x equals 4 again.', 1.1]] },
  { ch: 'One more pair', lines: [
    ['al1', 'One more. Lina pays 10 SAR for a juice and 2 doughnuts. Marcus pays 22 for 2 juices and 4 doughnuts.', 'One more. Lina pays 10 riyals for a juice and 2 doughnuts. Marcus pays 22 for 2 juices and 4 doughnuts.', .4],
    ['al2', 'Make 2 copies of Lina\'s order, and take them away. What will be left?', '', 4.4, 'open'],
    ['al3', 'Nothing on the tray, and 2 SAR. 0 = 2. That is impossible. The same things can\'t cost 20 and 22.', 'Nothing on the tray, and 2 riyals. Zero equals 2. That is impossible. The same things can\'t cost 20 and 22.', .5],
    ['al5', 'Remember Lesson 6. The two lines are parallel. They never meet, so there is no solution.', '', 1.6],
    ['al4', 'But what if Marcus pays 20? Then you get 0 = 0. It is true, but it tells you nothing new. It is Lina\'s order twice.', 'But what if Marcus pays 20. Then you get, zero equals zero. It is true, but it tells you nothing new. It is Lina\'s order twice.', .5],
    ['al6', 'So his line slides onto hers. It is the same line, and there are infinitely many solutions.', '', 1.7]] },
  { ch: 'Your turn', lines: [
    ['try1', 'Your turn, at a different shop, with new prices. x + 3y = 10, and 2x + 5y = 18.', 'Your turn, at a different shop, with new prices. x, plus 3 y, equals 10. And 2 x, plus 5 y, equals 18.', .3],
    ['pause', 'Pause the video now, and work it out.', '', .4],
    ['try2', 'What will you copy, and what are x and y?', '', 11, 'open'],
    ['try3', 'Make 2 copies of the first. 2x + 6y = 20. Take the second one away, and y = 2.', 'Make 2 copies of the first. 2 x, plus 6 y, equals 20. Take the second one away, and y equals 2.', .5],
    ['try4', 'Go back. x + 6 = 10, so x = 4. Check both. 4 plus 6 is 10. And 8 plus 10 is 18.', 'Go back. x plus 6 equals 10, so x equals 4. Check both. 4 plus 6 is 10. And 8 plus 10 is 18.', 1.1],
    ['end1', 'So if nothing matches, make copies until something does. The whole order, every time. Things and coins.', '', 1.2],
    ['end2', 'Now you have three ways to solve two equations. Which one should you use? That is next.', '', 2.4]] }
];
if (typeof module !== 'undefined') module.exports = window.U4_SCRIPT;
