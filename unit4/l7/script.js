/* Unit 4 Lesson 7 video: the words. [id, caption, words to speak when they differ, seconds of quiet after,
   'up' or 'open' for a question, seconds of the quiet that are for thinking]. See l2/script.js.
   The numbers: y = x + 3 and 2x + y = 15 give (4, 7). y = x + 1 and x + 2y = 11 give (3, 4). Your turn: y = 2x + 1 and x + y = 16 give (5, 11). */
window.U4_SCRIPT = [
  { ch: 'Two unknowns', lines: [
    ['open1', 'This scale balances. On the left there are 2 gold blocks and a pink one. On the right, there is 15.', '', .5],
    ['open2', 'Say a gold block is x tall, and a pink block is y tall. Then 2x + y = 15.', 'Say a gold block is x tall, and a pink block is y tall. Then 2 x, plus y, equals 15.', .5],
    ['open2q', 'So how tall is a gold block?', '', 3, 'open'],
    ['open3', 'You can\'t tell. If x is shorter, y is taller. It balances every time.', '', 1.6],
    ['open4', 'There are two unknowns. How could you get rid of one, without changing anything?', '', 4, 'open']] },
  { ch: 'A clue', lines: [
    ['clue1', 'We need a second equation. y = x + 3.', 'We need a second equation. y equals x plus 3.', .4],
    ['clue2', 'It says that a pink block is exactly as tall as a gold block with 3 ones on top.', '', .8],
    ['clue3', 'So what could you lift out of the big scale, and what could you put in its place?', '', 4, 'open']] },
  { ch: 'The swap', lines: [
    ['swap1', 'Lift out the pink block. Now the left side is too light.', '', .6],
    ['swap2', 'Copy x + 3 from the clue. If you drop it in, will the scale balance again?', 'Copy, x plus 3, from the clue. If you drop it in, will the scale balance again?', 3.4, 'up'],
    ['swap3', 'Yes. y and x + 3 are the same height. So you swapped a thing for something worth exactly the same. Nothing changed.', 'Yes. y, and x plus 3, are the same height. So you swapped a thing for something worth exactly the same. Nothing changed.', .8],
    ['swap4', 'That is what an equals sign allows. If two things are equal, one can stand in the other\'s place. It is called substitution.', '', .9],
    ['near1', 'But what if you put in something that is only close? Say, x + 2.', 'But what if you put in something that is only close? Say, x plus 2.', 1.2],
    ['near2', 'Hold the scale level, and look. The left side is 1 too short. So it tips.', '', .8],
    ['near3', 'Close is not equal. Only something worth exactly the same can take its place.', '', 1]] },
  { ch: 'One letter left', lines: [
    ['one1', 'Now look at the tower again. Which letters are left?', '', 2.8, 'open'],
    ['one2', 'Only x. 3 gold blocks, and 3 ones. So 3x + 3 = 15. And you already know how to solve that.', 'Only x. 3 gold blocks, and 3 ones. So 3 x, plus 3, equals 15. And you already know how to solve that.', .5],
    ['one3', 'Take 3 from both sides. 3x = 12.', 'Take 3 from both sides. 3 x equals 12.', .5],
    ['one4', 'Three equal blocks make 12, so each one is 4. x = 4.', 'Three equal blocks make 12, so each one is 4. x equals 4.', .8],
    ['one5', 'Are we finished?', '', 2.8, 'up'],
    ['one6', 'Not yet. We know the gold block, but we still don\'t know the pink one.', '', .5],
    ['one7', 'So go back to the clue. y is x + 3. Put 4 in place of x. 4 plus 3 is 7, so y = 7.', 'So go back to the clue. y is x plus 3. Put 4 in place of x. 4 plus 3 is 7, so y equals 7.', .8],
    ['one8', 'The clue is still there, so check both equations. 7 is 4 + 3. And 2 times 4, plus 7, is 15. The solution is (4, 7).', 'The clue is still there, so check both equations. 7 is 4 plus 3. And 2 times 4, plus 7, is 15. The solution is 4, 7.', 1.3]] },
  { ch: 'Two pink blocks', lines: [
    ['two1', 'Here is a new pair. y = x + 1, and x + 2y = 11.', 'Here is a new pair. y equals x plus 1. And, x plus 2 y, equals 11.', .4],
    ['two2', 'This time there are 2 pink blocks. So what must you put in?', '', 4, 'open'],
    ['two3', 'x + 1, twice. Each pink block needs its own x + 1. So we write 2, then x + 1 in brackets.', 'x plus 1, twice. Each pink block needs its own x plus 1. So we write 2, then x plus 1 in brackets.', .8],
    ['two4', 'Gus forgets the brackets. He writes x + 2x + 1. What is missing from his tower?', 'Gus forgets the brackets. He writes x, plus 2 x, plus 1. What is missing from his tower?', 3.6, 'open'],
    ['two5', 'A one. He put in 2 gold blocks, but only 1 of the ones. So his scale tips. The brackets keep the whole swap together.', '', .9],
    ['two6', 'Do it properly, and there are 3 gold blocks and 2 ones. 3x + 2 = 11. So 3x is 9, and x = 3.', 'Do it properly, and there are 3 gold blocks and 2 ones. 3 x, plus 2, equals 11. So 3 x is 9, and x equals 3.', .5],
    ['two7', 'Go back for y. It is 3 + 1, which is 4. And 3, plus 2 times 4, is 11.', 'Go back for y. It is 3 plus 1, which is 4. And 3, plus 2 times 4, is 11.', 1.1]] },
  { ch: 'Better than a graph', lines: [
    ['gr1', 'Remember this graph from Lesson 5? The lines cross in between the grid lines. About (1.7, 2.7) was the best we could do.', 'Remember this graph from Lesson 5? The lines cross in between the grid lines. About 1.7, 2.7 was the best we could do.', .5],
    ['gr2', 'So how could you find the exact place?', '', 3.6, 'open'],
    ['gr3', 'On a graph, y is a height. Stand at one place on the x-axis, and look up. The two lines have different heights. The gap is 5.', 'On a graph, y is a height. Stand at one place on the x axis, and look up. The two lines have different heights. The gap is 5.', .4],
    ['gr3b', 'Walk along, and the gap gets smaller. At the crossing it is gone. The two heights are equal.', '', .7],
    ['gr4', 'So one can stand in the other\'s place. x + 1 = −2x + 6. One letter.', 'So one can stand in the other\'s place. x plus 1, equals, negative 2 x plus 6. One letter.', .6],
    ['gr5', 'Add 2x to both sides, and take 1 from both. 3x = 5. So x is 5 thirds, which is exactly 1 and two thirds.', 'Add 2 x to both sides, and take 1 from both. 3 x equals 5. So x is 5 thirds, which is exactly 1 and two thirds.', .6],
    ['gr6', 'And y is 1 more. 2 and two thirds. A graph shows you roughly where. Substitution tells you exactly.', '', 1.3]] },
  { ch: 'Your turn', lines: [
    ['try0', 'Your turn. y = 2x + 1, and x + y = 16. Pause the video now, and try it on paper.', 'Your turn. y equals 2 x, plus 1. And, x plus y equals 16. Pause the video now, and try it on paper.', .3],
    ['try1', 'What are x and y?', '', 10, 'open'],
    ['try2', 'Swap y for 2x + 1. Now there are 3 gold blocks and a one. 3x + 1 = 16. So 3x is 15, and x = 5.', 'Swap y for, 2 x plus 1. Now there are 3 gold blocks and a one. 3 x, plus 1, equals 16. So 3 x is 15, and x equals 5.', .6],
    ['try3', 'Go back for y. 2 times 5, plus 1, is 11. Then check the other equation. 5 + 11 is 16.', 'Go back for y. 2 times 5, plus 1, is 11. Then check the other equation. 5 plus 11 is 16.', 1.1],
    ['end1', 'So when two things are equal, one can stand in for the other. Swap, solve, go back, and check.', '', 1.2],
    ['end2', 'But what if no letter is alone yet? That is the next lesson.', 'But what if no letter is alone yet? That is the next lesson.', 2]] }
];
if (typeof module !== 'undefined') module.exports = window.U4_SCRIPT;
