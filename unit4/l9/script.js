/* Unit 4 Lesson 9 video: the words. [id, caption, words to speak when they differ, seconds of quiet after,
   'up' or 'open' for a question, seconds of the quiet that are for thinking]. See l2/script.js.
   A juice is 5 and a doughnut is 4. In the last pair, at a different shop, a juice is 6 and a doughnut is 2.
   A chapter's name shows under the video all the time, so it never answers a question. */
window.U4_SCRIPT = [
  { ch: 'One juice', lines: [
    ['open1', 'Priya buys 3 juices and 2 doughnuts. She pays 23 SAR.', 'Priya buys 3 juices and 2 doughnuts. She pays 23 riyals.', .5],
    ['open2', 'Yousef buys 1 juice and 2 doughnuts. He pays 13.', '', .6],
    ['open3', 'There is no price list. So what does one juice cost?', '', 6, 'open']] },
  { ch: 'What is different?', lines: [
    ['dif1', 'Look at what is the same. Both trays have a juice and 2 doughnuts.', '', .7],
    ['dif2', 'So that part can\'t be the reason that Priya paid more. What is?', '', 3.4, 'open'],
    ['dif3', 'She has 2 more juices, and nothing else. And she paid 10 more. So 2 juices cost 10.', '', .7],
    ['dif4', 'One juice is 5 SAR. And you never needed the price of a doughnut.', 'One juice is 5 riyals. And you never needed the price of a doughnut.', 1.2]] },
  { ch: 'Write it down', lines: [
    ['alg1', 'Let\'s write that down. Call the price of a juice x, and the price of a doughnut y. Priya\'s order is 3x + 2y = 23.', 'Let\'s write that down. Call the price of a juice x, and the price of a doughnut y. Priya\'s order is, 3 x, plus 2 y, equals 23.', .4],
    ['alg2', 'Yousef\'s is x + 2y = 13.', 'Yousef\'s is, x, plus 2 y, equals 13.', .5],
    ['alg3', 'Take his away from hers. 3x take away x is 2x. 2y take away 2y is nothing. 23 take away 13 is 10.', 'Take his away from hers. 3 x take away x, is 2 x. 2 y take away 2 y, is nothing. 23 take away 13, is 10.', .6],
    ['alg4', 'The y has gone. This is called elimination.', '', .6],
    ['alg5', 'But wait. We took a whole equation away from another one. Are you allowed to do that?', '', 3.6, 'up']] },
  { ch: 'Are you allowed?', lines: [
    ['fair1', 'Look at Yousef\'s order. The things on his tray are worth 13 SAR. So are his coins. That is what the equals sign says.', 'Look at Yousef\'s order. The things on his tray are worth 13 riyals. So are his coins. That is what the equals sign says.', .5],
    ['fair2', 'So lift his order out of Priya\'s. 13 SAR of food comes off her tray. And 13 SAR in coins comes off her pile.', 'So lift his order out of Priya\'s. 13 riyals of food comes off her tray. And 13 riyals in coins comes off her pile.', 1],
    ['fair3', 'Look at them side by side. Both sides lose exactly the same amount. So what is left is still equal. 2x = 10.', 'Look at them side by side. Both sides lose exactly the same amount. So what is left is still equal. 2 x equals 10.', .8],
    ['fair4', 'And the y didn\'t disappear by magic. It was the same on both trays, so it cancelled.', '', 1]] },
  { ch: 'Gus tries it', lines: [
    ['half1', 'Gus tries it. He takes the same things off the tray, and he writes 2x = 23.', 'Gus tries it. He takes the same things off the tray, and he writes, 2 x equals 23.', .3],
    ['half2', 'What did he forget?', '', 3.6, 'open'],
    ['half3', 'The coins. He took away 13 SAR of food, but no money. 2 juices cost 10, not 23. So take away the whole order.', 'The coins. He took away 13 riyals of food, but no money. 2 juices cost 10, not 23. So take away the whole order.', 1.1]] },
  { ch: 'Finished?', lines: [
    ['back1', 'So x = 5. Are we finished?', 'So x equals 5. Are we finished?', 2.6, 'up'],
    ['back2', 'No. We still don\'t know y. So go back to one of the orders. Yousef\'s is smaller.', '', .4],
    ['back3', 'His juice is 5. That leaves 8 for the 2 doughnuts. So y = 4.', 'His juice is 5. That leaves 8 for the 2 doughnuts. So y equals 4.', .8],
    ['back4', 'Now check both. 5 plus 8 is 13. And 15 plus 8 is 23. The solution is (5, 4).', 'Now check both. 5 plus 8 is 13. And 15 plus 8 is 23. The solution is 5, 4.', 1.2]] },
  { ch: 'Something given back', lines: [
    ['add1', 'Now a strange one. Lina buys 2 juices and 2 doughnuts. 2x + 2y = 18.', 'Now a strange one. Lina buys 2 juices and 2 doughnuts. 2 x, plus 2 y, equals 18.', .4],
    ['add2', 'Marcus buys 4 juices, and he gives back 2 doughnuts from another day. So 2 doughnuts come off his bill. 4x − 2y = 12.', 'Marcus buys 4 juices, and he gives back 2 doughnuts from another day. So 2 doughnuts come off his bill. 4 x, minus 2 y, equals 12.', .4],
    ['add3', 'One tray has 2 doughnuts. The other has 2 gaps. How could you make them cancel?', '', 4.6, 'open'],
    ['add4', 'Put both orders on one tray. Lina\'s 2 doughnuts fill Marcus\'s 2 gaps. So they make zero.', '', .7],
    ['add5', 'That is adding two equations. And it is fair, because every tray brings its own coins. 18 and 12 make 30.', '', .5],
    ['add6', '6x = 30, so x = 5. It is the same shop, so it is the same price.', '6 x equals 30. So x equals 5. It is the same shop, so it is the same price.', 1]] },
  { ch: 'Take away a minus', lines: [
    ['min1', 'Be careful with this pair. 2x + 3y = 22, and 2x − y = 6. Both have 2x, so take away.', 'Be careful with this pair. 2 x, plus 3 y, equals 22. And 2 x, minus y, equals 6. Both have 2 x, so take away.', .4],
    ['more1', 'Taking away can also ask: how much more? Priya is at 3 doughnuts. Marcus has given 1 back, so he is at −1.', 'Taking away can also ask, how much more? Priya is at 3 doughnuts. Marcus has given 1 back, so he is at negative 1.', .3],
    ['min2', 'So how far apart are they?', '', 4.4, 'open'],
    ['min3', 'Count up from Marcus. 1 fills the gap, and takes him to 0. Then 2, 3, 4. They are 4 doughnuts apart, not 2.', 'Count up from Marcus. 1 fills the gap, and takes him to zero. Then 2, 3, 4. They are 4 doughnuts apart, not 2.', .8],
    ['min4', 'So when you take away a minus, you add. 3y − (−y) = 4y. And 22 take away 6 is 16. So y = 4.', 'So when you take away a minus, you add. 3 y, take away negative y, is 4 y. And 22 take away 6, is 16. So y equals 4.', 1.1]] },
  { ch: 'Your turn', lines: [
    ['how1', 'So look first. If a letter is the same in both, take away. If it is opposite, add.', '', 1.1],
    ['try1', 'Your turn, at a different shop, with new prices. 3x + 2y = 22, and x − 2y = 2.', 'Your turn, at a different shop, with new prices. 3 x, plus 2 y, equals 22. And x, minus 2 y, equals 2.', .3],
    ['pause', 'Pause the video now, and work it out.', '', .4],
    ['try2', 'Add, or take away? And what are x and y?', '', 11, 'open'],
    ['try3', '+2y and −2y are opposite, so add. 4x = 24, so x = 6.', 'Plus 2 y, and minus 2 y, are opposite. So add. 4 x equals 24, so x equals 6.', .5],
    ['try4', 'Go back for y. 18 + 2y = 22. So 2y = 4, and y = 2.', 'Go back for y. 18, plus 2 y, equals 22. So 2 y equals 4, and y equals 2.', .5],
    ['try5', 'Check both. 18 plus 4 is 22. And 6 take away 4 is 2.', '', 1.1],
    ['end1', 'So a letter cancels when you take the same from the same, or put opposites together. On both sides, every time.', '', 1],
    ['end2', 'But what if nothing matches? That is the next lesson.', '', 2.4]] }
];
if (typeof module !== 'undefined') module.exports = window.U4_SCRIPT;
