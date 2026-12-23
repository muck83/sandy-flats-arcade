/* The two videos of Lesson 14, chosen from script.js. How this works: ../lib/cut.js */
window.U4_CUT = {
  core: [
    { ch: 'At most 60', lines: [
      ['open2', 'Priya is shopping for a party. Popcorn is 6 SAR, and juice is 3. She can spend at most 60.', 'Priya is shopping for a party. Popcorn is 6 riyals, and juice is 3. She can spend at most 60.', .8],
      ['reg1', 'Exactly 60 is on this line, and it is allowed.', '', .8],
      ['reg2', '2 popcorn and 6 juice costs 30.', '', .2],
      'reg3',
      ['reg4', 'Yes. That is less than 60.', '', .8],
      ['reg5', 'So which places are allowed now?', '', 4.2, 'open'],
      ['reg5b', 'Send in a flood. It takes every order that costs too much.', '', 1.2],
      ['reg6', 'What stays dry is allowed. So the answer is a whole region.', '', 1.4],
      ['reg7', 'We write it like this. The sign means "at most".', '', 1.4]] },
    { ch: 'Which side?', lines: [
      ['side1', 'On a flat graph, there is no flood.', '', .6],
      'side2',
      ['side3', 'Test one easy point: (0, 0). It costs 0. That is at most 60, so it is allowed.', 'Test one easy point. 0, 0. It costs 0. That is at most 60, so it is allowed.', 1],
      ['side7', 'So shade that whole side.', '', 1.4]] },
    { ch: 'Does the edge count?', lines: [
      ['edge3', 'At most 60 includes 60. So the edge counts, and we draw it solid.', '', 1.4],
      ['edge5', 'Less than 60 does not include 60. So then we would draw it dashed.', '', 1.6]] },
    { ch: 'Two rules', lines: [
      ['two1', 'Now a second rule. She needs at least 12 things. Which side is that?', '', 4.4, 'open'],
      ['two2', 'Test (0, 0). 0 is not at least 12. So it is the other side.', 'Test 0, 0. 0 is not at least 12. So it is the other side.', 1.2],
      ['two3', 'Send in two floods, one for each rule.', '', 1],
      'two4',
      ['two5', 'This. Everywhere on it, both rules are true.', '', 2]] },
    { ch: 'Your turn', lines: [
      ['try1', 'Your turn. y ≤ x + 3, and y > −2x + 6. Pause the video now.', 'Your turn. y is less than or equal to x plus 3. And, y is greater than negative 2 x, plus 6. Pause the video now.', .3],
      ['try2', 'Which region fits both? Test (0, 0) in each one.', 'Which region fits both? Test 0, 0 in each one.', 10, 'open'],
      ['try5', '0 is at most 3. True. So keep the side with (0, 0).', '0 is at most 3. True. So keep the side with 0, 0.', 1],
      ['try6', '0 is greater than 6. False. So keep the other side.', '', 1.8],
      ['end1', 'So draw each edge, test one point, and keep the part that fits every rule.', '', 2]] }
  ],
  more: [
    { ch: 'Why can one point speak for a whole side?', lines: [['side4', 'We tested only one point. Why should the whole side agree with it?', '', 4.4, 'open'], 'side5', 'side6', 'side7'] },
    { ch: 'Does "less than" always mean "shade under"?', lines: ['trap1', 'trap1b', 'trap1c', 'trap2', 'trap3', 'trap4', 'trap5', 'trap6'] },
    { ch: 'How many orders fit both rules?', lines: [['two6', 'Is the answer only the corner?', '', 2.8, 'up'], 'two7', 'two7b', 'two8'] },
    { ch: 'Where exactly is the corner?', lines: ['cor1', 'cor2', 'cor3', 'cor4'] },
    { ch: 'What if she has less money?', lines: [['none1', 'She has less money now. 54. 48. 42. The blue flood rises, and the dry part gets smaller.', '', .5], 'none2', 'none3'] },
    { ch: 'Is the corner always an answer?', lines: [['try1', 'Here are y ≤ x + 3, and y > −2x + 6. Is their corner an answer?', 'Here are, y is less than or equal to x plus 3. And, y is greater than negative 2 x, plus 6. Is their corner an answer?', 3.6, 'up'], 'try3', 'try4'] }
  ]
};
if (typeof module !== 'undefined') module.exports = window.U4_CUT;
