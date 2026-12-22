/* Unit 4 Lesson 14 video: the words. [id, caption, words to speak when they differ, seconds of quiet after,
   'up' or 'open' for a question, seconds of the quiet that are for thinking]. See l2/script.js.
   Lesson 1's stall: popcorn (x) is 6 SAR, juice (y) is 3. Now Priya is the shopper: at most 60 SAR, at least 12 things. */
window.U4_SCRIPT = [
  { ch: 'At most 60', lines: [
    ['open1', 'In Lesson 1, Priya\'s order cost exactly 60 SAR. The orders that fit were all on one line.', 'In Lesson 1, Priya\'s order cost exactly 60 riyals. The orders that fit were all on one line.', .5],
    ['open2', 'Today she is shopping for a party. Popcorn is still 6 SAR, and juice is still 3. But now she can spend at most 60.', 'Today she is shopping for a party. Popcorn is still 6 riyals, and juice is still 3. But now she can spend, at most, 60.', .4],
    ['open3', 'So what happens to the line?', '', 4, 'open']] },
  { ch: 'Not only the edge', lines: [
    ['reg1', 'Let\'s try some orders. 4 popcorn and 12 juice costs exactly 60. That is on the line, and it is allowed.', '', .5],
    ['reg2', '2 popcorn and 6 juice costs 30.', '', .2],
    ['reg3', 'Can she buy that?', '', 2.4, 'up'],
    ['reg4', 'Yes. She even gets change.', '', .5],
    ['reg5', 'So which places on this map are allowed now?', '', 4.2, 'open'],
    ['reg5b', '9 popcorn and 9 juice costs 81. That is too much. So send in a flood, and let it take every order that costs too much.', '', .6],
    ['reg6', 'What stays dry is allowed, and so is the line. The answer is not just a line any more. It is a whole region, and the line is only its edge.', '', 1],
    ['reg7', 'We write it like this. The sign means "less than or equal to". In other words: at most.', 'We write it like this. The sign means, less than, or equal to. In other words, at most.', .9]] },
  { ch: 'Which side?', lines: [
    ['side1', 'Now look straight down. On a flat graph, no flood comes to help you.', '', .7],
    ['side2', 'So how can you tell which side is allowed?', '', 4, 'open'],
    ['side3', 'Test one easy point: (0, 0). No popcorn and no juice costs 0. That is at most 60, so this point is allowed.', 'Test one easy point. Zero, zero. No popcorn, and no juice, costs zero. That is at most 60, so this point is allowed.', .5],
    ['side4', 'But that is only one point. Why should the whole side agree with it?', '', 4.4, 'open'],
    ['side5', 'Go for a walk from there, and watch the price. It goes up and down, but to get over 60, it has to pass 60 first.', '', .5],
    ['side6', 'And the only places that cost exactly 60 are on the line. So if you never cross the line, you can never be over.', '', .7],
    ['side7', 'That is why one point can speak for its whole side. On a flat graph, we mark that side with stripes.', '', 1.3]] },
  { ch: 'The sign is not a direction', lines: [
    ['trap1', 'Gus has a shortcut. He says, "less than, so shade under the line". Try it on x − y ≤ 2.', 'Gus has a shortcut. He says, less than, so shade under the line. Try it on this one. x, minus y, is at most 2.', .3],
    ['trap1b', 'So this is his side. Take a point there, (6, 1). 6 − 1 is 5. Is that at most 2?', 'So this is his side. Take a point there: 6, 1. 6 minus 1 is 5. Is that at most 2?', 2.4, 'up'],
    ['trap1c', 'No. So Gus shaded the wrong side.', '', .4],
    ['trap2', 'Now test (0, 0). Which side should he shade?', 'Now test zero, zero. Which side should he shade?', 3.6, 'open'],
    ['trap3', '0 − 0 is 0, and that is at most 2. So shade the side with (0, 0). And here, that side is above the line.', 'Zero, take away zero, is zero. And that is at most 2. So shade the side with zero, zero. And here, that side is above the line.', .7],
    ['trap4', 'You can see it if you get y alone. Take away x. Then change every sign, and the inequality turns round.', '', .4],
    ['trap5', 'Why does it turn round?', '', 3.4, 'open'],
    ['trap6', '1 is less than 3. But −1 is more than −3. Changing the signs is like a mirror at 0, so the order swaps.', '1 is less than 3. But negative 1 is more than negative 3. Changing the signs is like a mirror at zero. So the order swaps.', 1.1]] },
  { ch: 'Does the edge count?', lines: [
    ['edge1', 'Back to the party. Stand on the edge, at (8, 4). That costs exactly 60.', 'Back to the party. Stand on the edge, at 8, 4. That costs exactly 60.', .3],
    ['edge2', 'Is that at most 60?', '', 2.4, 'up'],
    ['edge3', 'Yes. So the edge counts, and we draw it solid.', '', .6],
    ['edge4', 'Now change the rule. She must spend less than 60. Does (8, 4) still count?', 'Now change the rule. She must spend less than 60. Does 8, 4 still count?', 3, 'up'],
    ['edge5', 'No. 60 is not less than 60. You can get as close as you like, but you can\'t stand on the line. So we draw it dashed.', '', 1.1]] },
  { ch: 'Two rules at once', lines: [
    ['two1', 'Now a second rule. 12 friends are coming, so she needs at least 12 things. Which side is that?', '', 3.8, 'open'],
    ['two2', 'Test (0, 0) again. 0 is not at least 12. So this time, it is the other side.', 'Test zero, zero, again. Zero is not at least 12. So this time, it is the other side.', .8],
    ['two3', 'Now send in two floods. Blue takes every order that costs too much, as before. Green takes every order with too few things.', '', .3],
    ['two4', 'What will stay dry?', '', 3.4, 'open'],
    ['two5', 'This. High ground. Everywhere on it, both rules are true.', '', 1.2],
    ['two6', 'Is it only the corner?', '', 2.8, 'up'],
    ['two7', 'No. 2 popcorn and 14 juice costs 54, and that is 16 things.', '', .4],
    ['two7b', 'In fact, every dot here works. 9 orders with no popcorn. 8 orders with 1. Then 7, and so on. That makes 45 different orders.', '', .8],
    ['two8', 'What about 3 and a half popcorn? The rules allow it, but the shop doesn\'t. It is the same with negative numbers. So check that your answer makes sense.', '', .8]] },
  { ch: 'The corner, exactly', lines: [
    ['cor1', 'The corner is the most popcorn she can get. It looks like (8, 4). But maybe it is (7.9, 4.2). A graph only shows about where it is.', 'The corner is the most popcorn she can get. It looks like 8, 4. But maybe it is 7 point 9, 4 point 2. A graph only shows, about where it is.', .4],
    ['cor2', 'The corner is on both lines. So how can you find it exactly?', '', 3.8, 'open'],
    ['cor3', 'Use the two equations. 3 times the second one is 3x + 3y = 36. Take that away, and 3x = 24.', 'Use the two equations. 3 times the second one, is 3 x, plus 3 y, equals 36. Take that away, and 3 x equals 24.', .5],
    ['cor4', 'So x = 8. And 8 + y = 12, so y = 4. It is exactly (8, 4). Now you know.', 'So x equals 8. And 8 plus y equals 12, so y equals 4. It is exactly 8, 4. Now you know.', 1.1]] },
  { ch: 'Less and less money', lines: [
    ['none1', 'What if she has less money? 54. 48. 42. The blue flood rises, and the high ground gets smaller.', '', .5],
    ['none2', 'At 36, only one order is left: 12 juices. What happens at 30?', '', 3.4, 'open'],
    ['none3', 'Nothing stays dry. No order fits both rules. So this system has no solution.', '', 1.2]] },
  { ch: 'Your turn', lines: [
    ['try1', 'Your turn. y ≤ x + 3, and y > −2x + 6. Pause the video now, and work it out on paper.', 'Your turn. y is at most x plus 3. And y is greater than, negative 2 x, plus 6. Pause the video now, and work it out on paper.', .3],
    ['try2', 'Which region fits both? Where is its corner? And is the corner a solution?', '', 11, 'open'],
    ['try3', 'On both lines, x + 3 = −2x + 6. So x = 1, and y = 4.', 'On both lines, x plus 3, equals negative 2 x, plus 6. So x equals 1, and y equals 4.', .5],
    ['try4', 'Test (1, 4). 4 is at most 4. But 4 is not greater than 4. That edge is dashed, so the corner is not a solution.', 'Test 1, 4. 4 is at most 4. But 4 is not greater than 4. That edge is dashed. So the corner is not a solution.', .8],
    ['try5', 'Now the sides. Test (0, 0). 0 is at most 3. That is true, so keep the side with (0, 0).', 'Now the sides. Test zero, zero. Zero is at most 3. That is true, so keep the side with zero, zero.', .5],
    ['try6', '0 is greater than 6. That is false, so keep the other side.', 'Zero is greater than 6. That is false, so keep the other side.', 1.4],
    ['end1', 'So draw each edge. Test one point. And keep the ground that stays dry for every rule.', '', 2.6]] }
];
if (typeof module !== 'undefined') module.exports = window.U4_SCRIPT;
