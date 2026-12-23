/* The two videos of Lesson 12, chosen from script.js. How this works: ../lib/cut.js */
window.U4_CUT = {
  core: [
    { ch: 'Behind the cloth', lines: [
      'open1',
      ['open2', 'You can count 10 heads, and 28 legs.', '', .8],
      'open3'] },
    { ch: 'On two legs', lines: [
      ['two1', 'Here is a trick. Everybody, stand on two legs!', '', 1.4],
      ['two3', '10 animals, with 2 legs each. So 20 legs are on the ground.', '', 1],
      ['two4', 'But there are 28. So 8 legs are in the air. Whose are they?', '', 4, 'open'],
      ['two5', 'The camels\'. Each camel lifts 2.', '', 1],
      ['two7', 'So there are 4 camels, and 6 ostriches.', '', 1.8]] },
    { ch: 'Two equations', lines: [
      ['gate1', 'Now write it down. c is the number of camels. b is the number of birds.', '', .8],
      ['gate5', 'Count the heads. The camels and the birds together make 10. c + b = 10.', 'Count the heads. The camels and the birds together make 10. c plus b equals 10.', 1],
      ['gate6', 'Now count the legs. What is that equation?', '', 5, 'open'],
      ['gate7', 'Each camel has 4 legs. So c camels have 4c.', 'Each camel has 4 legs. So c camels have 4 c.', .6],
      ['gate7b', 'Each bird has 2 legs. So that is 2b. Together, 4c + 2b = 28.', 'Each bird has 2 legs. So that is 2 b. Together, 4 c plus 2 b equals 28.', 1.2],
      ['gate8', 'Two questions about one herd. So there are two equations.', '', 1.6]] },
    { ch: 'Your turn', lines: [
      ['try1', 'Your turn. A jar has 12 coins, worth 19 SAR. Some are 1 SAR coins, and some are 2 SAR coins.', 'Your turn. A jar has 12 coins, worth 19 riyals. Some are 1 riyal coins, and some are 2 riyal coins.', .3],
      'try2',
      ['try3', 'Count the coins: x + y = 12. Count the riyals: x + 2y = 19.', 'Count the coins. x plus y equals 12. Count the riyals. x plus 2 y equals 19.', 1.2],
      ['try4', 'Take away, and y = 7. So x = 5. Five 1 SAR coins, and seven 2 SAR coins.', 'Take away, and y equals 7. So x equals 5. Five 1 riyal coins, and seven 2 riyal coins.', 1.4],
      ['end1', 'So ask: what is each equation counting?', '', 2.4, 'open']] }
  ],
  more: [
    { ch: 'Does the algebra tell the same story?', lines: [['same1', 'Double the first equation. 2c + 2b = 20. What does it count?', 'Double the first equation. 2 c plus 2 b equals 20. What does it count?', 4, 'open'], 'same2', 'same3', 'same4', 'same5', 'same6'] },
    { ch: 'Can you have three and a half camels?', lines: ['half1', 'half2', 'half3'] },
    { ch: 'What animals has Gus made?', lines: ['odd1', 'odd2', 'odd3', 'odd4', 'odd5', 'odd6'] },
    { ch: 'How do you write "twice as many"?', lines: [['twi1', 'This one catches almost everybody. There are twice as many camels as ostriches.', '', .4], 'twi2', 'twi3', 'twi4', 'twi5'] },
    { ch: 'What if there are no legs?', lines: ['play1', 'play2', 'play2b', 'play3', 'play4', 'play5', 'play6', 'play7'] }
  ]
};
if (typeof module !== 'undefined') module.exports = window.U4_CUT;
