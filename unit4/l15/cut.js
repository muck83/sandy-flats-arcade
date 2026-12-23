/* The two videos of Lesson 15, chosen from script.js. How this works: ../lib/cut.js */
window.U4_CUT = {
  core: [
    { ch: 'Which deal is better?', lines: [
      'open1',
      ['open2', 'You can join for 80 SAR, and then every visit costs 10. Or you don\'t join, and every visit costs 20.', 'You can join for 80 riyals, and then every visit costs 10. Or you don\'t join, and every visit costs 20.', .8],
      'open3'] },
    { ch: 'Watch the money', lines: [
      ['pile1', 'Before the first visit, joining has cost 80. Paying has cost nothing.', '', .8],
      ['pile2', 'Now go once. And again. And again. Joining climbs by 10. Paying climbs by 20.', '', 1.2],
      ['pile4', 'So every visit closes the gap by 10.', '', 1],
      'pile5',
      ['pile6', '80 divided by 10. After 8 visits, they cost the same. This is the break-even point.', '', 1.6]] },
    { ch: 'Two equations', lines: [
      ['alg2', 'Joining starts at 80, and climbs 10 each visit. y = 10x + 80.', 'Joining starts at 80, and climbs 10 each visit. y equals 10 x, plus 80.', .8],
      ['alg3', 'Paying starts at zero, and climbs 20. y = 20x.', 'Paying starts at zero, and climbs 20. y equals 20 x.', 1],
      ['alg6', 'When they are equal, 20x = 10x + 80. So 10x = 80, and x = 8.', 'When they are equal, 20 x equals 10 x plus 80. So 10 x equals 80, and x equals 8.', 1.6]] },
    { ch: 'Make the decision', lines: [
      ['dec1', 'Lina asks, which one should I choose? And you say, (8, 160).', 'Lina asks, which one should I choose? And you say, 8, 160.', .3],
      'dec2',
      ['dec3', 'Not yet. The crossing is only where the answer changes.', '', 1],
      ['dec4', 'So test each side. At 3 visits, paying is cheaper. At 12 visits, joining is cheaper.', '', 1],
      ['dec5', 'Now you can answer. Fewer than 8 visits: pay. More than 8: join. At exactly 8, they cost the same.', '', 2]] },
    { ch: 'Your turn', lines: [
      ['try1', 'Your turn. One phone plan is 40 SAR a month, plus 2 for each gigabyte. The other is 10 for each gigabyte. Pause the video now.', 'Your turn. One phone plan is 40 riyals a month, plus 2 for each gigabyte. The other is 10 for each gigabyte. Pause the video now.', .3],
      'try2',
      ['try3', '10x = 2x + 40. So x = 5. Under 5 gigabytes, take the plan with no fee. Over 5, pay the fee.', '10 x equals 2 x plus 40. So x equals 5. Under 5 gigabytes, take the plan with no fee. Over 5, pay the fee.', 1.6],
      ['uni5', 'That is the whole unit. A system asks: where are two things both true?', '', 1.2, 'open'],
      'end1'] }
  ],
  more: [
    { ch: 'Is the higher ramp better?', lines: [['pile7', 'After 8 visits, the green ramp is higher.', '', .2], 'pile7q', 'pile8'] },
    { ch: 'What did Gus mix up?', lines: ['alg4', 'alg5'] },
    { ch: 'Same graph, different advice?', lines: ['who1', 'who2', 'who3', 'who4'] },
    { ch: 'What do seven and a half visits mean?', lines: ['half1', 'half2', 'half3'] },
    { ch: 'Who should buy a VIP card?', lines: ['vip1', 'vip2', 'vip3'] },
    { ch: 'What does the graph leave out?', lines: ['lim1', 'lim2'] },
    { ch: 'What was the whole unit about?', lines: ['uni1', 'uni1b', 'uni2', 'uni3', 'uni4', 'uni5'] }
  ]
};
if (typeof module !== 'undefined') module.exports = window.U4_CUT;
