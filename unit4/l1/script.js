/* Unit 4 Lesson 1 video: the words. One line = one clip in voice/ (made by unit4/tools/voice.py).
   [id, caption on screen, words to speak when they differ, seconds of quiet after the line].
   video.js hangs the animation on these ids, so a line can be re-worded without re-timing the picture.
   Each chapter answers the question the one before it leaves open. */
window.U4_SCRIPT = [
  { ch: 'Why is it a line?', lines: [
    ['open1', 'You may have been told that 6x + 3y = 60 is a line. But look at it. There is nothing line-shaped about it.', 'You may have been told that 6 x plus 3 y equals 60, is a line. But look at it. There is nothing line-shaped about it.', .5],
    ['open2', 'So where does the line come from? To find out, we need a lost receipt.', '', .5],
    ['hook1', 'Priya sells popcorn for 6 riyals, and juice for 3. Last night she took exactly 60. Then the wind took her receipt.', '', .5],
    ['hook2', 'What did she sell? Make a guess, and hold on to it.', '', 1.1]] },
  { ch: 'One guess at a time', lines: [
    ['g1', 'Let\'s try one. 6 popcorn and 6 juice. That\'s 36, plus 18. 54 riyals. Too low.', '', .5],
    ['g2', 'What about 9 and 5? 54, plus 15. 69 riyals. Too high.', '', .5],
    ['g3', 'We could do this all night. But we would only ever see one guess at a time. What if we could see all of them at once?', '', .8]] },
  { ch: 'Every guess gets a place', lines: [
    ['map1', 'To do that, give every guess its own place on a map.', '', .4],
    ['map2', 'One step right means one more popcorn. One step away from us means one more juice.', '', .6],
    ['map3', 'So 4 popcorn and 2 juice lives right here, at (4, 2).', 'So 4 popcorn and 2 juice, lives right here, at 4, 2.', .8],
    ['map4', 'And every other guess has a place too. Yours is on here somewhere.', '', .9]] },
  { ch: 'Cost is a height', lines: [
    ['up1', 'Now, what did we do with each guess? We worked out one number: what it costs. So let\'s show that number the simplest way we can. As a height.', '', .5],
    ['up2', 'Here is (4, 2). Four popcorn makes 24. Two juice makes 6 more. So this tower is 30 tall.', 'Here is 4, 2. Four popcorn makes 24. Two juice makes 6 more. So this tower is 30 tall.', .8],
    ['up4', 'Step right, one more popcorn: 6 taller.', 'Step right. One more popcorn. 6 taller.', .5],
    ['up5', 'Step away, one more juice: only 3 taller.', 'Step away. One more juice. Only 3 taller.', .7],
    ['up6', 'Do that everywhere, and you get a hill. Nobody chose this shape. The prices did.', '', 1.1]] },
  { ch: 'Find every 60 at once', lines: [
    ['sea1', 'And now our question has changed. Which orders cost exactly 60, has become: which places are exactly 60 high?', '', .6],
    ['sea2', 'And there is something that finds every place at the same height, all by itself. Water.', '', 2.6],
    ['sea3', 'Everything under the water costs less than 60. Everything still dry costs more.', '', .5],
    ['cut1', 'But where exactly do they meet? Take one slice through the hill. The slope climbs. The water stays flat, at 60. So they cross at one point.', '', .9],
    ['cut2', 'Now slide the slice back. More juice lifts the whole slope, so it reaches the water sooner.', '', .8],
    ['cut3', 'Keep sliding. Every slice leaves one more point. And together, they draw the shoreline.', '', 1.2],
    ['sea5', 'Everywhere along it, the cost is exactly 60. Every right answer is standing on this edge.', '', .6],
    ['sea6', 'And look. It\'s a line.', '', 1.2]] },
  { ch: 'Why is it straight?', lines: [
    ['why1', 'But why a straight line? Why doesn\'t it curve? Let\'s walk along the edge, and find out.', '', .5],
    ['why2', 'Sell one more popcorn, and you climb 6.', '', .5],
    ['why3', 'To get back down to the water, you have to lose 6. That\'s two juices. Down 3, down 3.', '', .6],
    ['why4', 'So: one right, two down. And the next step? One right, two down.', 'So. One right, two down. And the next step? One right, two down.', .5],
    ['why5', 'The prices never change, so the swap never changes, so the direction never changes. And that is exactly what straight means.', '', 1],
    ['bend1', 'Watch what happens if we break that. Say popcorn gets cheaper, the more you buy.', '', .4],
    ['bend2', 'The hill bends, and the shoreline bends with it. Fixed prices are what keep it straight.', '', 1.3]] },
  { ch: 'So that\'s the line', lines: [
    ['eq1', 'Put the prices back. Now rise up, and look straight down.', '', 1.6],
    ['eq2', 'There it is. The graph you have seen a hundred times. And now the equation reads differently.', '', .6],
    ['eq3', '6x plus 3y is the height of the hill. Equals 60 is the level of the water.', '6 x plus 3 y, is the height of the hill. Equals 60, is the level of the water.', 1.0],
    ['eq4', 'And the line is everywhere they meet. (4, 12) is on it. So is (8, 4). So is (10, 0). Each one makes the equation true, so each one is called a solution.', 'And the line is everywhere they meet. 4, 12 is on it. So is 8, 4. So is 10, 0. Each one makes the equation true. So each one is called a solution.', .7],
    ['eq5', 'Which means we have a problem. Priya\'s order could be any of these. One equation isn\'t enough.', '', 1.1]] },
  { ch: 'A second clue', lines: [
    ['two1', 'Then she remembers something else. "I sold 12 things in total."', '', .5],
    ['two2', 'This clue doesn\'t care about money. It only counts. So on the same map, it builds a different hill.', '', .6],
    ['two3', 'One more popcorn, up 1. One more juice, up 1. Flood it to 12, and we get a different shoreline.', '', 2],
    ['two5', 'Now put both shorelines on one map.', '', .8],
    ['two6', 'Anywhere on blue, the money is right. Anywhere on green, the count is right.', '', .5],
    ['two7', 'To get both right, you have to stand on both lines at once. And there is only one place you can do that.', '', 1],
    ['two8', '(8, 4). Eight popcorn, four juice. 60 riyals, and 12 things. That\'s the receipt.', '8, 4. Eight popcorn, four juice. 60 riyals, and 12 things. That\'s the receipt.', 1.2]] },
  { ch: 'Your turn', lines: [
    ['sys1', 'Two equations that must both be true at once are called a system. And its solution is where the shorelines cross.', '', .9],
    ['try1', 'Your turn. Could the order have been (5, 10)? Pause, and decide.', 'Your turn. Could the order have been 5, 10? Pause, and decide.', .6],
    ['try2', 'The money is right: 30 plus 30 is 60. But that\'s 15 things, not 12. It\'s on the blue line, and not on the green one. So, no.', 'The money is right. 30 plus 30 is 60. But that\'s 15 things, not 12. It\'s on the blue line, and not on the green one. So, no.', 1],
    ['end1', 'So the next time you see an equation like this, don\'t just see letters. See a hill, a water level, and the line where they meet.', '', 1],
    ['end2', 'And here is one to think about. Do two shorelines always have to cross?', '', 2.6]] }
];
if (typeof module !== 'undefined') module.exports = window.U4_SCRIPT;
