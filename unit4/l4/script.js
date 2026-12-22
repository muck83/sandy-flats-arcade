/* Unit 4 Lesson 4 video: the words. [id, caption, words to speak when they differ, seconds of quiet after,
   'up' or 'open' for a question, seconds of the quiet that are for thinking]. See l1/script.js.
   The numbers: 4x + 3y = 24 and 2x + 14y = 63 cross at (2.94, 4.08). (3, 4) gives 24 and 62: 100 metres away.
   The example with y = ...: y = 2x + 1 and x + y = 7 at (3, 4). Lesson 5 starts from it and finds the crossing. Your turn: y = x + 2 and 2x + y = 11 at (3, 5). */
window.U4_SCRIPT = [
  { ch: 'A stone from space', lines: [
    ['open1', 'Last night, a stone from space fell in the desert outside Riyadh. Two cameras saw it fall.', '', .6],
    ['open2', 'A camera can\'t tell how far away it is. It only knows the direction. So Yousef\'s camera gives one line. The stone is somewhere on it.', '', .5],
    ['open3', 'Lina\'s camera gives a different line. The stone must be somewhere on that one too.', '', .7],
    ['open4', 'So where is the stone?', '', 4, 'open'],
    ['open5', 'It looks like (3, 4). 3 kilometres across, and 4 up. They drive out there, and they dig. And there is nothing.', 'It looks like, 3, 4. 3 kilometres across, and 4 up. They drive out there, and they dig. And there is nothing.', .8]] },
  { ch: 'Fly in', lines: [
    ['fly1', 'So let\'s fly in, and look again. Twice as close. It still looks like (3, 4).', 'So let\'s fly in, and look again. Twice as close. It still looks like, 3, 4.', .7],
    ['fly2', 'Now ten times closer. What do you notice?', '', 3.5, 'open'],
    ['fly3', 'The lines don\'t cross at (3, 4). They miss it. At fifty times closer, you can see the real crossing. It is 100 metres away.', 'The lines don\'t cross at 3, 4. They miss it. At fifty times closer, you can see the real crossing. It is 100 metres away.', 1],
    ['fly4', 'From the sky, 100 metres was too small to see. Our dot covered it up.', '', .7],
    ['fly5', 'So could we just keep zooming, until we are sure?', '', 3, 'up'],
    ['fly6', 'No. There could always be a smaller gap. At fifty times closer, these two look exactly the same.', '', .9],
    ['fly7', 'A picture can suggest the answer. It can\'t prove it.', '', 1]] },
  { ch: 'A line is a test', lines: [
    ['g1', 'We need something better than our eyes. And we already have it. Each line has an equation.', '', .7],
    ['g2', 'The blue line is every place where 4x + 3y is exactly 24.', 'The blue line is every place where 4 x, plus 3 y, is exactly 24.', .6],
    ['g3', 'So let\'s build a gauge. Stand at any place on the map. It is a point, a pair of numbers, x and y. Put them in. If the gauge fills to exactly 24, you are on the blue line.', '', .7],
    ['g4', 'Try (3, 4). 4 times 3 is 12. 3 times 4 is 12 more. That makes 24.', 'Try 3, 4. 4 times 3 is 12. 3 times 4 is 12 more. That makes 24.', .6],
    ['g5', 'Exactly right! So why was there no stone?', '', 4, 'open']] },
  { ch: 'One gauge is not enough', lines: [
    ['h1', 'Because that was only one test. It tells us that (3, 4) is on the blue line. But the stone is on the green line as well.', 'Because that was only one test. It tells us that 3, 4 is on the blue line. But the stone is on the green line as well.', .6],
    ['h2', 'So build a green gauge. It must read 63. 2 times 3 is 6. 14 times 4 is 56. That makes 62.', '', .7],
    ['h3a', '62 is so close to 63.', '', .4],
    ['h3', 'Is that good enough?', '', 3.5, 'up'],
    ['h4', 'Let\'s see. Say that 1 too low is fine, and so is 1 too high. Then lots of places pass, and each line becomes a wide band.', '', .8],
    ['h5', 'All of this patch would pass both tests. It is as big as about 11 football pitches. Good luck digging that up.', '', .8],
    ['h6', 'So close is not good enough. Only exactly right gives a line. And only exactly right gives one point.', '', 1]] },
  { ch: 'Walk along the line', lines: [
    ['w1', 'Now let\'s find the exact place. Walk along the blue line, and watch both gauges.', '', 2.4],
    ['w2', 'What is the blue gauge doing?', '', 3, 'open'],
    ['w3', 'Nothing. It stays at exactly 24. There is less x and more y, but the total never changes. That is what being on the blue line means.', '', .6],
    ['w4', 'But the green gauge keeps rising. And at one place, it reads exactly 63.', '', .8],
    ['w5', 'There. (2.94, 4.08). Blue is right. Green is right. That is the stone.', 'There. 2.94, 4.08. Blue is right. Green is right. That is the stone.', 1.2]] },
  { ch: 'Four kinds of place', lines: [
    ['p1', 'So now we can read the whole map. Every place is one of four kinds.', '', .5],
    ['p2', 'Here, both gauges are wrong. You are on neither line.', '', .7],
    ['p3', 'Here, blue is right and green is wrong. You are on the blue line only.', '', .7],
    ['p4', 'What if only the green gauge is right? Where are you?', '', 3.5, 'open'],
    ['p5', 'On the green line, but not on the blue one.', '', .7],
    ['p6', 'And if both are right, you are on both lines at once. You are where they cross.', '', 1]] },
  { ch: 'What a solution is', lines: [
    ['s1', 'Two equations that must be true together are called a system. A point that makes both of them true is a solution of the system.', '', .8],
    ['s2', 'To check a point, put it into both equations.', '', .4],
    ['s2b', 'Both true: it is a solution.', '', .7],
    ['s2c', 'One false: it is not.', '', 1.4]] },
  { ch: 'When it says y = …', lines: [
    ['ex1', 'Some equations tell you what y must be. This one says that y must be 2 times x, plus 1.', '', .6],
    ['ex2', 'Try (3, 4). Here x is 3. So y must be 2 times 3, plus 1. That is 7.', 'Try 3, 4. Here x is 3. So y must be 2 times 3, plus 1. That is 7.', .7],
    ['ex3', 'But y is only 4. So this one is false.', '', .8],
    ['ex4', 'Its partner is x + y = 7. 3 + 4 is 7, so that one is true.', 'Its partner is, x plus y equals 7. 3 plus 4 is 7, so that one is true.', .7],
    ['ex5', 'One is false, so (3, 4) is not the solution. It is on the green line only. So where is the solution? Keep that question. Next lesson, you will find it.', 'One is false, so 3, 4 is not the solution. It is on the green line only. So where is the solution? Keep that question. Next lesson, you will find it.', 1]] },
  { ch: 'Your turn', lines: [
    ['try1', 'Your turn, with a new system. y = x + 2, and 2x + y = 11. Pause the video now, and test (3, 5) in both.', 'Your turn, with a new system. y equals x plus 2. And 2 x plus y equals 11. Pause the video now, and test 3, 5 in both.', .5],
    ['try1b', 'Is (3, 5) a solution?', 'Is 3, 5 a solution?', 8, 'up'],
    ['try2', 'x is 3, so y must be 3 plus 2. That is 5. And y is 5, so blue is true.', '', .7],
    ['try3', '2 times 3 is 6, and 5 more makes 11. Green is true as well. Both are true, so (3, 5) is a solution.', '2 times 3 is 6, and 5 more makes 11. Green is true as well. Both are true, so 3, 5 is a solution.', 1.2],
    ['end1', 'So when someone says "it looks like (3, 4)", don\'t argue about the picture. Put it in both equations.', 'So when someone says, it looks like 3, 4, don\'t argue about the picture. Put it in both equations.', 1],
    ['end2', 'And here is one to think about. Is there always a place where both are right?', '', 5, 'up']] }
];
if (typeof module !== 'undefined') module.exports = window.U4_SCRIPT;
