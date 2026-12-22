/* Unit 4 Lesson 5 video: the words. [id, caption, words to speak when they differ, seconds of quiet after,
   'up' or 'open' for a question, seconds of the quiet that are for thinking]. See l2/script.js. */
window.U4_SCRIPT = [
  { ch: 'Where do you walk?', lines: [
    ['open1', 'Here is an equation. y = 2x + 1.', 'Here is an equation. y equals 2 x, plus 1.', .5],
    ['open2', 'How can that tell you where to walk?', '', 2.6, 'open'],
    ['open3', 'This is a floor made of dark glass. Every place on it has two numbers: how far across, and how far up.', '', .5],
    ['open4', 'This place is 3 across and 4 up. We write (3, 4). So every pair of numbers is a place to stand.', 'This place is 3 across, and 4 up. We write 3, 4. So every pair of numbers is a place to stand.', .8]] },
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
    ['tr4', 'And between the steps? Half a step across is 1 up. Still true. Take smaller and smaller steps, and there are no gaps.', '', .7],
    ['tr5', 'So the trail is not just a drawing. It is every pair that makes the equation true. All of its answers, in one line of light.', '', 1.3]] },
  { ch: 'Mixed up', lines: [
    ['mix1', 'What if you swap the two numbers? You start at 2, and climb 1.', '', .8],
    ['mix2', 'Look at x = 3. The red trail says 5. But the equation says 7.', 'Look at x equals 3. The red trail says 5. But the equation says 7.', .6],
    ['mix3', 'It is a different trail, so it shows the wrong answers. Start with the number alone. Climb with the number next to x.', '', 1]] },
  { ch: 'No directions yet', lines: [
    ['sum1', 'Here is a new equation: x + y = 7. It doesn\'t give directions. It only says that the two numbers add up to 7.', 'Here is a new equation. x plus y equals 7. It doesn\'t give directions. It only says that the two numbers add up to 7.', .5],
    ['sum2', 'Green is at the start, where x is 0. How far up is Green?', '', 3.4, 'open'],
    ['sum3', '7 up. Because 0 plus 7 is 7.', '', .6],
    ['sum4', 'Now Green takes 1 step right. What must happen to y?', '', 3.6, 'open'],
    ['sum5', 'It must go down by 1. x gets 1 more, so y gets 1 less. The total is always 7.', '', 1.6],
    ['sum6', 'Algebra says the same thing. Take x from both sides, and you get y = −x + 7. Start at 7, and climb negative 1. That means 1 down.', 'Algebra says the same thing. Take x from both sides, and you get, y equals negative x, plus 7. Start at 7, and climb negative 1. That means 1 down.', .8],
    ['sum7', 'Or use the two edges. When x is 0, y is 7. When y is 0, x is 7. Join those two places, and you have the whole trail.', '', 1.2]] },
  { ch: 'Two trails', lines: [
    ['two1', 'Now put both walkers on one floor. Blue starts at 1, and goes up 2. Green starts at 7, and goes down 1.', '', .5],
    ['two2', 'Where will their trails cross?', '', 5.5, 'open'],
    ['two3', 'One step. Blue is 3 up, and Green is 6 up. Two steps, and they are in the same place: (2, 5).', 'One step. Blue is 3 up, and Green is 6 up. Two steps, and they are in the same place. 2, 5.', 1.2],
    ['two4', 'Let them walk on, and look from above. It is a graph. Blue\'s trail is every answer to the first equation. Green\'s trail is every answer to the second.', '', .6],
    ['two5', 'So why is this one place special?', '', 3.4, 'open'],
    ['two6', 'It is the only place on both trails. So it is the only pair that makes both equations true. That is the solution.', '', 1.4]] },
  { ch: 'Prove it', lines: [
    ['chk1', 'But a line you draw by hand can be a little bit wrong. So don\'t just trust the picture. Check it.', '', .5],
    ['chk2', 'Put in x = 2 and y = 5. 2 times 2, plus 1, is 5. And 2 plus 5 is 7. Both are true.', 'Put in, x equals 2, and y equals 5. 2 times 2, plus 1, is 5. And 2 plus 5 is 7. Both are true.', 1.1],
    ['chk3', 'Say you read it as (3, 4). 3 plus 4 is 7. So is one tick enough?', 'Say you read it as 3, 4. 3 plus 4 is 7. So, is one tick enough?', 3.4, 'up'],
    ['chk4', 'No. That place is on Green\'s trail, but it is not on Blue\'s. 2 times 3, plus 1, is 7, not 4. You need both ticks.', '', 1.2]] },
  { ch: 'Awkward walkers', lines: [
    ['frac1', 'Some directions are awkward. y = ½x + 1. Start at 1, and climb a half for each step right.', 'Some directions are awkward. y equals one half x, plus 1. Start at 1, and climb a half for each step right.', .6],
    ['frac2', 'But a half lands between the grid lines, and that is hard to draw. What could you do instead?', '', 4.2, 'open'],
    ['frac3', 'Take 2 steps at once. 2 across, 1 up. It is the same trail, but now you always land on a corner.', '', 1.4],
    ['flat1', 'And this one is y = 3. There is no x. So how will Green walk?', 'And this one is, y equals 3. There is no x. So how will Green walk?', 3.6, 'open'],
    ['flat2', 'Straight across. Start at 3, and never climb. x can be anything, but y is always 3.', '', .8],
    ['flat3', 'They cross at (4, 3). Half of 4 is 2, plus 1 is 3. And y is 3. Two ticks.', 'They cross at 4, 3. Half of 4 is 2, plus 1 is 3. And y is 3. Two ticks.', 1.2]] },
  { ch: 'Your turn', lines: [
    ['try1', 'Your turn. y = 3x + 1, and x + y = 5. Walk them both. Where do they cross?', 'Your turn. y equals 3 x, plus 1. And, x plus y equals 5. Walk them both. Where do they cross?', 9, 'open'],
    ['try2', 'Blue starts at 1, and goes up 3. Green starts at 5, and goes down 1. After one step, they are both at (1, 4).', 'Blue starts at 1, and goes up 3. Green starts at 5, and goes down 1. After one step, they are both at 1, 4.', .8],
    ['try3', 'Now check. 3 times 1, plus 1, is 4. And 1 plus 4 is 5. Two ticks.', '', 1.2],
    ['end1', 'So an equation can tell you where to walk. Its trail is all of its answers. And where two trails cross is the answer they share.', '', 1.8]] }
];
if (typeof module !== 'undefined') module.exports = window.U4_SCRIPT;
