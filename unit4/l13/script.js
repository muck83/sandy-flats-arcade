/* Unit 4 Lesson 13 video: the words. [id, caption, words to speak when they differ, seconds of quiet after,
   'up' or 'open' for a question, seconds of the quiet that are for thinking]. See l2/script.js. */
window.U4_SCRIPT = [
  { ch: 'Four dots', lines: [
    ['open1', 'This is a radar screen in Riyadh. Two delivery drones fly over the city. Each one leaves two pings on the screen, and nothing else.', '', .6],
    ['open2', 'Blue was at (3, 1), and then at (6, 3). Green was at (2, 2), and then at (4, 3). Both fly in straight lines.', 'Blue was at 3, 1, and then at 6, 3. Green was at 2, 2, and then at 4, 3. Both fly in straight lines.', .5],
    ['open3', 'Will their paths cross?', '', 4, 'up'],
    ['open4', 'It looks like they won\'t. But all you have is four dots. Can four dots really tell you?', '', 1.8, 'up']] },
  { ch: 'One dot, two dots', lines: [
    ['one1', 'Start with one dot. Which way was the drone going?', '', 3, 'open'],
    ['one2', 'You can\'t tell. It could be any of these paths.', '', .9],
    ['one3', 'Now add the second dot. How many straight paths go through both?', '', 3.6, 'open'],
    ['one4', 'Just one. Turn it, even a little, and it misses a dot. So two pings give you the whole path, both ways, as far as you like.', '', 1],
    ['one5', 'What if the drone can curve? Then it could go almost anywhere, and two dots don\'t help. This only works because the path is straight.', '', 1.1]] },
  { ch: 'The step', lines: [
    ['step1', 'So how steep is Blue\'s path? Go from the first ping to the second. 3 across, and 2 up. That is the step.', '', .7],
    ['step2', 'The slope is how far it goes up for each 1 across. So share the 2 up between the 3 across. Now each step is 1 across, and two thirds up.', '', 1.2],
    ['step3', 'What goes wrong if you write it upside down, 3 over 2?', '', 3.6, 'open'],
    ['step4', 'Then you go 2 across and 3 up, and you land here, on (5, 4). The path is too steep. At the second ping, it is 2.5 too high. So up goes on top.', 'Then you go 2 across, and 3 up, and you land here, on 5, 4. The path is too steep. At the second ping, it is 2 point 5 too high. So up goes on top.', 1.2]] },
  { ch: 'Back to the start', lines: [
    ['st1', 'Now, there is no ping where x is 0. So where does Blue\'s path cross that line?', '', 3.2, 'open'],
    ['st2', 'Slide the same step back along the path. 3 back, and 2 down. The path is straight, so the step always fits.', '', .6],
    ['st3', 'It lands on (0, −1). So b is −1, and Blue\'s path is y = 2/3 x − 1.', 'It lands on 0, negative 1. So b is negative 1. And Blue\'s path is, y equals, two thirds x, minus 1.', 1],
    ['st4', 'Now Green. From (2, 2) to (4, 3) is 2 across, and 1 up. So its slope is one half.', 'Now Green. From 2, 2, to 4, 3, is 2 across, and 1 up. So its slope is one half.', .6],
    ['st5', 'One step back, and it lands on (0, 1). So Green\'s path is y = 1/2 x + 1.', 'One step back, and it lands on 0, 1. So Green\'s path is, y equals, one half x, plus 1.', 1]] },
  { ch: 'Off the screen', lines: [
    ['off1', 'Two thirds, and one half. The paths look almost parallel. Are they?', '', 3.2, 'up'],
    ['off2', 'No. The slopes are different, so the paths must cross somewhere. Look at the gap between them. At the start, it\'s 2. After 3 km, it\'s 1.5. After 6 km, it\'s 1.', 'No. The slopes are different, so the paths must cross, somewhere. Look at the gap between them. At the start, it\'s 2. After 3 kilometres, it\'s 1 point 5. After 6 kilometres, it\'s 1.', .5],
    ['gap1', 'So it closes by a half every 3 km. And there is 1 left to close.', 'So it closes by a half, every 3 kilometres. And there is 1 left to close.', .3],
    ['gap2', 'How much further is the crossing?', '', 5, 'open'],
    ['gap3', '6 more km. Make the screen bigger. At 9 the gap is a half, and at 12 it is 0. The paths cross where x is 12.', '6 more kilometres. Make the screen bigger. At 9, the gap is a half. And at 12, it is 0. The paths cross where x is 12.', 1.2],
    ['off4', 'Algebra finds the same place, without counting. Where the gap is 0, both paths have the same y. So put the two sides equal.', '', .8],
    ['off5', 'Multiply everything by 6, and the fractions go. 4x − 6 = 3x + 6.', 'Multiply everything by 6, and the fractions go. 4 x, minus 6, equals, 3 x, plus 6.', .8],
    ['off6', 'Take 3x from both sides, and add 6. x = 12, just like the gap said.', 'Take 3 x from both sides, and add 6. x equals 12, just like the gap said.', .8],
    ['off7', 'Now put 12 into both paths. Blue gives 7. Green gives 7. So they cross at (12, 7).', 'Now put 12 into both paths. Blue gives 7. Green gives 7. So they cross at 12, 7.', .8],
    ['off8', 'Your eyes said no. The numbers said yes.', '', 1.3]] },
  { ch: 'Wait a minute', lines: [
    ['w1', 'Wait a minute. The paths cross. So will the drones crash?', '', 3.8, 'up'],
    ['w2', 'Start the clock, and leave a number on the path every minute. Blue is at the crossing at minute 3, but Green is not there yet. Green gets there at minute 5, and Blue is long gone.', '', .8],
    ['w3', 'So nobody crashes. A path tells you where a drone goes. It doesn\'t tell you when.', '', 1.4]] },
  { ch: 'Numbers first', lines: [
    ['np1', 'This time, numbers first. Blue pings at (−1, 5), and then at (3, −3). What is the slope?', 'This time, numbers first. Blue pings at negative 1, 5. And then at, 3, negative 3. What is the slope?', 5.5, 'open'],
    ['np2', 'Take the first ping from the second. For y, −3 − 5 is −8. For x, 3 − (−1) is 4. So the slope is −8 over 4. That\'s −2, and the path goes down.', 'Take the first ping from the second. For y, negative 3, minus 5, is negative 8. For x, 3, minus negative 1, is 4. So the slope is negative 8 over 4. That\'s negative 2, and the path goes down.', 1],
    ['np3', 'If you mix the order, 5 − (−3) is 8, and you get +2. That path goes up. So use the same order, top and bottom.', 'If you mix the order, 5, minus negative 3, is 8. And you get positive 2. That path goes up! So use the same order, top and bottom.', 1],
    ['np4', 'To find b, put one ping into y = −2x + b. When x is −1, y is 5. So 5 = 2 + b, and b is 3.', 'To find b, put one ping into, y equals, negative 2 x, plus b. When x is negative 1, y is 5. So 5 equals 2 plus b, and b is 3.', 1],
    ['np5', 'Green pings at (1, 1), and then at (4, −5). That\'s 6 down for 3 across. Its slope is −2 as well.', 'Green pings at 1, 1. And then at 4, negative 5. That\'s 6 down, for 3 across. Its slope is negative 2 as well.', .5],
    ['np5b', 'So do the paths cross?', '', 4.2, 'up'],
    ['np6', 'The slopes are the same. So the paths are parallel, or they are one path. Test one of Green\'s pings. Put x = 1 into Blue\'s equation, and y is 1. It fits! So it\'s one path.', 'The slopes are the same. So the paths are parallel, or they are one path. Test one of Green\'s pings. Put x equals 1 into Blue\'s equation, and y is 1. It fits! So it\'s one path.', 1],
    ['np7', 'Now move Green\'s pings to (1, 4) and (4, −2). The slope is still −2. But (1, 4) doesn\'t fit Blue\'s equation. So the paths are parallel, and they never cross.', 'Now move Green\'s pings, to 1, 4, and 4, negative 2. The slope is still negative 2. But 1, 4 doesn\'t fit Blue\'s equation. So the paths are parallel, and they never cross.', 1.2]] },
  { ch: 'Your turn', lines: [
    ['try1', 'Your turn. Blue pings at (−2, −3), and (1, 3). Green pings at (1, 6), and (5, 2). Pause the video now, and work it out on paper.', 'Your turn. Blue pings at negative 2, negative 3. And 1, 3. Green pings at 1, 6. And 5, 2. Pause the video now, and work it out on paper.', .4],
    ['try1b', 'Do the paths cross, and where?', '', 11, 'open'],
    ['try2', 'Blue goes 6 up for 3 across, so its slope is 2. Green goes 4 down for 4 across, so its slope is −1. Different slopes, so they cross.', 'Blue goes 6 up for 3 across, so its slope is 2. Green goes 4 down for 4 across, so its slope is negative 1. Different slopes, so they cross.', .8],
    ['try3', 'Blue is y = 2x + 1. Green is y = −x + 7. Put them equal, and 3x = 6. So x is 2, and y is 5.', 'Blue is, y equals 2 x, plus 1. Green is, y equals negative x, plus 7. Put them equal, and 3 x equals 6. So x is 2, and y is 5.', 1.2],
    ['end1', 'So two dots are enough, when the path is straight. They tell you how steep it is, where it starts, and exactly where it meets another path. Even when that place is off your screen.', '', 2.2]] }
];
if (typeof module !== 'undefined') module.exports = window.U4_SCRIPT;
