/* Unit 4 Lesson 5 video: the words. [id, caption, words to speak when they differ, seconds of quiet after,
   'up' or 'open' for a question, seconds of the quiet that are for thinking]. See l2/script.js. */
window.U4_SCRIPT = [
  { ch: 'Where do you walk?', lines: [
    ['open1', 'Last time, we stood at (3, 4). That is 3 across, and 4 up. We tested it in two equations. One was true, and one was false.', 'Last time, we stood at 3, 4. That is 3 across, and 4 up. We tested it in two equations. One was true, and one was false.', .6],
    ['open2', 'So where are both of them true? There are too many places to test them all.', '', .7],
    ['open3', 'But the equation can take you there. Look at the first one. y = 2x + 1.', 'But the equation can take you there. Look at the first one. y equals 2 x, plus 1.', .5],
    ['open4', 'How can that tell you where to walk?', '', 2.6, 'open']] },
  { ch: 'Start, then climb', lines: [
    ['walk1', 'This is Blue. The equation gives Blue two orders. Where to start, and how far to climb for each step right.', '', .5],
    ['walk2', 'Which number tells Blue where to start?', '', 4, 'open'],
    ['walk3', 'At the start, Blue has taken no steps. So x is 0. 2 times 0, plus 1, is 1. The start is the number on its own.', '', .7],
    ['walk4', 'Now take one step right. That is one more x, so y goes up by 2. 1 across, 2 up.', 'Now take one step right. That is one more x, so y goes up by 2. 1 across. 2 up.', 1],
    ['walk5', '1 across, 2 up. And again. And behind it, Blue leaves a trail of light.', '1 across, 2 up. And again. And behind it, Blue leaves a trail of light.', 1.2]] },
  { ch: 'What is the trail?', lines: [
    ['tr1', 'So what is this trail? Take any place on it, like (3, 7). Put it in the equation. 2 times 3, plus 1, is 7. It\'s true.', 'So what is this trail? Take any place on it, like 3, 7. Put it in the equation. 2 times 3, plus 1, is 7. It\'s true.', .8],
    ['tr2', 'Now step off the trail, to (3, 4). Is it still true?', 'Now step off the trail, to 3, 4. Is it still true?', 3.2, 'up'],
    ['tr3', 'No. When x is 3, the equation wants y to be 7. Here, y is only 4.', '', .9],
    ['tr4', 'So let\'s turn the trail off, and test every dot on this floor. If the pair is false, the dot goes dark. If it is true, it stays lit.', '', .5],
    ['tr4b', 'When x is 0, y must be 1. When x is 1, y must be 3. Then 5. Then 7. After that, y is too big for this floor.', '', 1.6],
    ['tr5', '81 dots, and only 4 of them are true. But what about the places between the dots?', '', 2.4, 'open'],
    ['tr5b', 'Test the half steps. More true pairs. Now the quarters. Keep going, smaller and smaller.', '', 1.6],
    ['tr5c', 'The true pairs join up. And there is Blue\'s trail again!', '', 1],
    ['tr5d', 'So the trail is every pair that makes the equation true. All of its answers, in one line of light.', '', 1.2],
    ['tr6', 'The floor has edges. The trail does not. x can be less than 0 as well, so the light goes on for ever, both ways.', '', 1.3]] },
  { ch: 'Mixed up', lines: [
    ['mix1', 'What if you swap the two numbers? You start at 2, and climb 1.', '', .8],
    ['mix2', 'Look at x = 3. The orange trail says 5. But the equation says 7.', 'Look at x equals 3. The orange trail says 5. But the equation says 7.', .6],
    ['mix3', 'It is a different trail, so it shows the wrong answers. Start with the number alone. Climb with the number next to x.', '', .7],
    ['mix4', 'Maths has names for these. The start is called the y-intercept. The climb is called the slope.', 'Maths has names for these. The start is called the y intercept. The climb is called the slope.', 1]] },
  { ch: 'No directions yet', lines: [
    ['sum1', 'Here is a new equation: x + y = 7. It doesn\'t give directions. It only says that the two numbers add up to 7.', 'Here is a new equation. x plus y equals 7. It doesn\'t give directions. It only says that the two numbers add up to 7.', .5],
    ['sum2', 'Green is at the start, where x is 0. How far up is Green?', '', 3.4, 'open'],
    ['sum3', '7 up. Because 0 plus 7 is 7.', '', .6],
    ['sum4', 'Now Green takes 1 step right. What must happen to y?', '', 3, 'open'],
    ['sum5', 'It must go down by 1. x gets 1 more, so y gets 1 less. The total is always 7.', '', 1.6],
    ['sum6', 'Algebra says the same thing. Here, x is 3. Take x away from both sides. What is left is y, and it is 7 − x.', 'Algebra says the same thing. Here, x is 3. Take x away from both sides. What is left is y, and it is 7 minus x.', .7],
    ['sum6b', 'Now write the x part first. y = −x + 7. Start at 7, and climb negative 1. That means 1 down.', 'Now write the x part first. y equals negative x, plus 7. Start at 7, and climb negative 1. That means 1 down.', .8],
    ['sum7', 'Or use the two edges. When x is 0, y is 7. When y is 0, x is 7. Join those two places, and you have the whole trail.', '', 1.2]] },
  { ch: 'Two trails', lines: [
    ['two1', 'Now put both walkers on one floor. Blue starts at 1, and goes up 2. Green starts at 7, and goes down 1.', '', .5],
    ['two2', 'Where will their trails cross?', '', 5.5, 'open'],
    ['two3', 'One step. Blue is 3 up, and Green is 6 up. Two steps, and they are in the same place: (2, 5).', 'One step. Blue is 3 up, and Green is 6 up. Two steps, and they are in the same place. 2, 5.', 1.2],
    ['two4', 'Let them walk on, and look from above. It is a graph. Each trail is every answer to its own equation.', '', .6],
    ['two5', 'So why is this one place special?', '', 3.4, 'open'],
    ['two6', 'It is the only place on both trails. So it is the only pair that makes both equations true. That is the solution.', '', 1.4]] },
  { ch: 'Prove it', lines: [
    ['chk1', 'But a line you draw by hand can be a little crooked. On this sketch, they seem to meet at (2, 4).', 'But a line you draw by hand can be a little crooked. On this sketch, they seem to meet at 2, 4.', .5],
    ['chk1b', 'So check it. 2 times 2, plus 1, is 5. Not 4. The sketch is wrong.', '', .8],
    ['chk2', 'Now check (2, 5). 2 times 2, plus 1, is 5. And 2 plus 5 is 7. Both are true.', 'Now check 2, 5. 2 times 2, plus 1, is 5. And 2 plus 5 is 7. Both are true.', 1.1],
    ['chk3', 'And (3, 4), from last time? 3 plus 4 is 7. So is one tick enough?', 'And 3, 4, from last time? 3 plus 4 is 7. So, is one tick enough?', 3.4, 'up'],
    ['chk4', 'No. That place is on Green\'s trail, but it is not on Blue\'s. 2 times 3, plus 1, is 7, not 4. You need both ticks.', '', 1.2]] },
  { ch: 'Awkward walkers', lines: [
    ['frac1', 'Some directions are awkward. y = ½x + 1. Start at 1, and climb a half for each step right.', 'Some directions are awkward. y equals one half x, plus 1. Start at 1, and climb a half for each step right.', .6],
    ['frac2', 'But a half lands between the grid lines, and that is hard to draw. What could you do instead?', '', 3.6, 'open'],
    ['frac3', 'Take 2 steps at once. 2 across, 1 up. It is the same trail, but now you always land on a corner.', '', 1.4],
    ['flat1', 'And this one is y = 3. There is no x. So how will Green walk?', 'And this one is, y equals 3. There is no x. So how will Green walk?', 3.6, 'open'],
    ['flat2', 'Straight across. Start at 3, and never climb. x can be anything, but y is always 3.', '', .8],
    ['flat3', 'They cross at (4, 3). Half of 4 is 2, plus 1 is 3. And y is 3. Two ticks.', 'They cross at 4, 3. Half of 4 is 2, plus 1 is 3. And y is 3. Two ticks.', 1.2]] },
  { ch: 'Your turn', lines: [
    ['try1', 'Your turn. Pause the video now. y = 3x + 1, and x + y = 5. Walk them both. Where do they cross?', 'Your turn. Pause the video now. y equals 3 x, plus 1. And, x plus y equals 5. Walk them both. Where do they cross?', 9, 'open'],
    ['try2', 'Blue starts at 1, and goes up 3. Green starts at 5, and goes down 1. After one step, they are both at (1, 4).', 'Blue starts at 1, and goes up 3. Green starts at 5, and goes down 1. After one step, they are both at 1, 4.', .8],
    ['try3', 'Now check. 3 times 1, plus 1, is 4. And 1 plus 4 is 5. Two ticks.', '', 1.2],
    ['end1', 'So an equation can tell you where to walk. Its trail is all of its answers. And where two trails cross is the answer they share.', '', 1],
    ['end2', 'But what if both walkers climb by the same amount? Would they ever meet?', '', 5, 'up']] }
];
if (typeof module !== 'undefined') module.exports = window.U4_SCRIPT;
