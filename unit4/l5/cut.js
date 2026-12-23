/* The two videos of Lesson 5, chosen from script.js. How this works: ../lib/cut.js */
window.U4_CUT = {
  core: [
    { ch: 'Where do you walk?', lines: [
      ['open3', 'This equation is a set of directions. y = 2x + 1.', 'This equation is a set of directions. y equals 2 x, plus 1.', .5],
      ['open4', 'How can it tell you where to walk?', '', 3, 'open']] },
    { ch: 'Start, then climb', lines: [
      ['walk1', 'This is Blue. Blue needs to know two things: where to start, and how far to climb.', '', .6],
      'walk2',
      ['walk3', 'At the start, x is 0. 2 times 0, plus 1, is 1. So the start is the number on its own.', '', 1],
      ['walk4', 'Now take 1 step right. x goes up by 1, so y goes up by 2. 1 across, 2 up.', 'Now take 1 step right. x goes up by 1, so y goes up by 2. 1 across. 2 up.', 1.4],
      ['walk5', 'And again. 1 across, 2 up. Blue leaves a trail of light.', '', 2]] },
    { ch: 'What is the trail?', lines: [
      ['tr1', 'Pick a place on the trail, like (3, 7). Put it in the equation. It is true.', 'Pick a place on the trail, like 3, 7. Put it in the equation. It is true.', 1.2],
      ['tr2', 'Now step off the trail, to (3, 4). Is it still true?', 'Now step off the trail, to 3, 4. Is it still true?', 4, 'up'],
      ['tr3', 'No. When x is 3, y must be 7.', '', 1.4],
      ['tr5d', 'So the trail is every pair that makes the equation true.', '', 1.6]] },
    { ch: 'Two trails', lines: [
      ['two1', 'Now add a second walker. Green starts at 7, and goes down 1 each step. That is x + y = 7.', 'Now add a second walker. Green starts at 7, and goes down 1 each step. That is, x plus y equals 7.', .6],
      'two2',
      ['two3', 'One step. Two steps. Now they are in the same place: (2, 5).', 'One step. Two steps. Now they are in the same place. 2, 5.', 1.4],
      ['two5', 'Why is this one place special?', '', 4, 'open'],
      ['two6', 'It is on both trails. So it makes both equations true. That is the solution.', '', 1.6]] },
    { ch: 'Check it', lines: [
      ['chk2', 'Always check. 2 times 2, plus 1, is 5. And 2 plus 5 is 7. Both are true.', '', 1.6]] },
    { ch: 'Your turn', lines: [
      'try1',
      ['try2', 'Blue starts at 1, and goes up 3. Green starts at 5, and goes down 1. They meet at (1, 4).', 'Blue starts at 1, and goes up 3. Green starts at 5, and goes down 1. They meet at 1, 4.', 1],
      'try3',
      ['end1', 'A line is every answer to one equation. Where two lines cross is the answer they share.', '', 2]] }
  ],
  more: [
    { ch: 'Is every point on the line an answer?', lines: ['tr4', 'tr4b', 'tr5', 'tr5b', 'tr5c', 'tr5d', 'tr6'] },
    { ch: 'What if you mix up the two numbers?', lines: ['mix1', 'mix2', 'mix3', 'mix4'] },
    { ch: 'Where do the directions hide in x + y = 7?', lines: ['sum1', 'sum2', 'sum3', 'sum4', 'sum5', 'sum6', 'sum6b', 'sum7'] },
    { ch: 'Is one tick enough?', lines: ['chk1', 'chk1b', 'chk2', ['chk3', 'What about (3, 4)? 3 plus 4 is 7. So is one tick enough?', 'What about 3, 4? 3 plus 4 is 7. So, is one tick enough?', 3.4, 'up'], 'chk4'] },
    { ch: 'What if the climb is a half, or nothing?', lines: ['frac1', 'frac2', 'frac3', 'flat1', 'flat2', 'flat3'] }
  ]
};
if (typeof module !== 'undefined') module.exports = window.U4_CUT;
