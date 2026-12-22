/* Unit 4 Lesson 15 video: the words. [id, caption, words to speak when they differ, seconds of quiet after,
   'up' or 'open' for a question, seconds of the quiet that are for thinking]. See l2/script.js.
   Join: 80 SAR, then 10 a visit. Pay: 20 SAR a visit. They break even at 8 visits, 160 SAR.
   VIP: 140 SAR, then 10 a visit. Your turn: 40 SAR and 2 a gigabyte, or 10 a gigabyte: they meet at 5, 50 SAR. */
window.U4_SCRIPT = [
  { ch: 'Which deal is better?', lines: [
    ['open1', 'A new skate park opens in Riyadh, and it has two offers.', '', .3],
    ['open2', 'You can join for 80 SAR, and then every visit costs 10. Or you don\'t join, and every visit costs 20.', 'You can join for 80 riyals, and then every visit costs 10. Or you don\'t join, and every visit costs 20.', .3],
    ['open2b', 'So go once. Joining has cost you 90. Paying has cost you 20.', '', .5],
    ['open3', 'Which deal is better?', '', 4.5, 'open'],
    ['open4', 'Some people say join, because 10 is less than 20. Some say pay each time, because 80 is a lot to lose.', '', .5],
    ['open5', 'And they can both be right. It depends. But what does it depend on?', '', 2.8, 'open']] },
  { ch: 'Watch the money', lines: [
    ['pile1', 'Let\'s stack up the money. Before the first visit, joining has already cost 80. Paying each time has cost nothing.', '', .5],
    ['pile2', 'Now go once. And again. And again. Joining climbs by 10. Paying climbs by 20.', '', .9],
    ['pile3', 'The gap was 80. After 3 visits, it is only 50. Why is it getting smaller?', '', 3.6, 'open'],
    ['pile4', 'Each visit costs 10 more if you don\'t join. So every visit closes the gap by 10.', '', .4],
    ['pile5', 'So when will the gap be gone?', '', 4, 'open'],
    ['pile6', '80 divided by 10. After 8 visits, both of them have cost 160. This is called the break-even point.', '', .9],
    ['pile7', 'After that, the green ramp is higher.', '', .2],
    ['pile7q', 'Is that the better deal?', '', 3, 'up'],
    ['pile8', 'No. Higher means you have paid more. The better deal is the lower ramp.', '', .9]] },
  { ch: 'Two equations', lines: [
    ['alg1', 'Let x be the number of visits, and y the total cost. What is the equation for joining?', '', 4.2, 'open'],
    ['alg2', 'It starts at 80, and climbs 10 for every visit. y = 10x + 80.', 'It starts at 80, and climbs 10 for every visit. y equals 10 x, plus 80.', .4],
    ['alg3', 'Paying starts at zero, and climbs 20. y = 20x.', 'Paying starts at zero, and climbs 20. y equals 20 x.', .5],
    ['alg4', 'Gus mixes up the start and the climb. He writes y = 80x + 10. What would he pay for 3 visits?', 'Gus mixes up the start and the climb. He writes, y equals 80 x, plus 10. What would he pay for 3 visits?', 4.6, 'open'],
    ['alg5', '250 SAR, and it should be 110! He pays the 80 again at every visit. You only join once, so the 80 has no x.', '250 riyals. And it should be 110! He pays the 80 again, at every visit. You only join once. So the 80 has no x.', .9],
    ['alg6', 'Now, at the crossing, the two costs are equal. 20x = 10x + 80. Take 10x from both sides, and 10x = 80.', 'Now, at the crossing, the two costs are equal. 20 x equals 10 x, plus 80. Take 10 x from both sides, and 10 x equals 80.', .5],
    ['alg7', 'You have seen that line already. The gap closes by 10 each visit, and it starts at 80. So x = 8.', 'You have seen that line already. The gap closes by 10 each visit, and it starts at 80. So x equals 8.', 1]] },
  { ch: 'The answer changes here', lines: [
    ['dec1', 'So Lina asks you, which offer should I choose? And you say, (8, 160).', 'So Lina asks you, which offer should I choose? And you say, 8, 160.', .3],
    ['dec2', 'Does that help her?', '', 2.8, 'up'],
    ['dec3', 'Not at all. The crossing is not the answer. It is the place where the answer changes.', '', .6],
    ['dec4', 'So test a number on each side. At 3 visits, paying is cheaper. 60, not 110. At 12 visits, joining is cheaper. 200, not 240.', '', .6],
    ['dec5', 'Now you can answer. If you go fewer than 8 times, pay each time. If you go more than 8 times, join. At exactly 8, it makes no difference.', '', 1.4]] },
  { ch: 'Same graph, different advice', lines: [
    ['who1', 'Lina will go 3 times this term. Marcus will go 12 times. What do you tell each of them?', '', 4, 'open'],
    ['who2', 'Lina, pay each time. You save 50 SAR. Marcus, join. You save 40.', 'Lina, pay each time. You save 50 riyals. Marcus, join. You save 40.', .7],
    ['who3', 'The same two equations. But two people, so two answers.', '', .6],
    ['who4', 'And the gap tells you what a bad choice costs. Close to the crossing, it costs almost nothing. Far away, it costs a lot.', '', 1]] },
  { ch: 'Seven and a half visits', lines: [
    ['half1', 'Now the park drops the joining fee to 75. The blue ramp slides down, and the crossing moves. x = 7.5.', 'Now the park drops the joining fee to 75. The blue ramp slides down, and the crossing moves. x equals 7 point 5.', .3],
    ['half2', 'What do seven and a half visits mean?', '', 4, 'open'],
    ['half3', 'Nobody goes half a time. It means the advice changes between 7 and 8. For 7 visits, pay. For 8 visits, join.', '', 1]] },
  { ch: 'The deal for nobody', lines: [
    ['vip1', 'The fee goes back to 80. And there is a new offer: a VIP card. 140 SAR to join, and 10 a visit.', 'The fee goes back to 80. And there is a new offer. A V I P card. 140 riyals to join, and 10 a visit.', .3],
    ['vip2', 'Who should buy it?', '', 4, 'open'],
    ['vip3', 'Nobody. VIP and Join climb by the same 10, so those two never cross. Whatever VIP saves you, Join saves you 60 more.', 'Nobody. V I P and Join climb by the same 10, so those two never cross. Whatever V I P saves you, Join saves you 60 more.', .8],
    ['lim1', 'Unless you get something that a graph can\'t show, like no queue, or a free helmet. So what else has this graph left out?', '', 4, 'open'],
    ['lim2', 'You. Marcus planned 12 visits, but he got bored after 4. So he lost 40 SAR. x is only your best guess, so be honest about it. Then choose.', 'You. Marcus planned 12 visits, but he got bored after 4. So he lost 40 riyals. x is only your best guess, so be honest about it. Then choose.', 1]] },
  { ch: 'Your turn', lines: [
    ['try1', 'Your turn. Two phone plans. One is 40 SAR a month, plus 2 for each gigabyte. The other has no fee, and each gigabyte costs 10. Pause the video now, and work it out on paper.', 'Your turn. Two phone plans. One is 40 riyals a month, plus 2 for each gigabyte. The other has no fee, and each gigabyte costs 10. Pause the video now, and work it out on paper.', .2],
    ['try2', 'What is your advice?', '', 10, 'open'],
    ['try3', '10x = 2x + 40, so 8x = 40, and x = 5. Under 5 gigabytes, take the plan with no fee. Over 5, pay the fee. At exactly 5, they cost the same.', '10 x equals 2 x, plus 40. So 8 x equals 40, and x equals 5. Under 5 gigabytes, take the plan with no fee. Over 5, pay the fee. At exactly 5, they cost the same.', 1.3]] },
  { ch: 'The whole unit', lines: [
    ['uni1', 'That is the end of the unit. It began with one clue, and a whole line of answers.', '', .4],
    ['uni1b', 'Then came a second clue. And after that, you always looked for the place where both of them are true.', '', .4],
    ['uni2', 'The day when two savers have the same. The point where both gauges are right. The place on both trails, and the place in both lights.', '', .3],
    ['uni3', 'The herd that fits both counts. The place on both flight paths. And high ground, where a whole region is dry in both floods.', '', .4],
    ['uni4', 'And you have many ways to find it. Make copies. Swap. Use a package. Cancel. Order it twice. Then choose the shortest road.', '', .6],
    ['uni5', 'It was one question, all along. A system asks where two things are both true.', '', .7],
    ['end1', 'And now you can use it to decide.', '', 2.6]] }
];
if (typeof module !== 'undefined') module.exports = window.U4_SCRIPT;
