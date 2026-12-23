/* Unit 4 Lesson 12 video: the words. [id, caption, words to speak when they differ, seconds of quiet after,
   'up' or 'open' for a question, seconds of the quiet that are for thinking]. See l2/script.js.
   10 heads and 28 legs: 4 camels, 6 ostriches. 10 tickets for 160 SAR at 25 and 10: 4 adults, 6 students.
   Twice as many camels, and 9 heads: 6 camels, 3 ostriches. 5 hours and 390 km at 110 and 30: 3 hours and 2 hours.
   Your turn, used nowhere else: 12 coins worth 19 SAR, 5 of 1 SAR and 7 of 2 SAR. */
window.U4_SCRIPT = [
  { ch: 'Behind the cloth', lines: [
    ['open1', 'There is a herd behind this cloth. Some are camels, and some are ostriches.', '', .5],
    ['open2', 'You can count 10 heads above it, and 28 legs below it.', '', .5],
    ['open3', 'So how many camels are there?', '', 5, 'open']] },
  { ch: 'On two legs', lines: [
    ['two1', 'You could guess and check. But let\'s give the herd an order. Everybody, stand on two legs!', '', 1.2],
    ['two2', 'How many legs are on the ground now?', '', 3.4, 'open'],
    ['two3', 'There are 10 animals, with 2 legs each. So 20 are on the ground.', '', .5],
    ['two4', 'But we counted 28. So 8 legs are up in the air. Whose are they?', '', 3.4, 'open'],
    ['two5', 'Not the ostriches. They need both legs to stand. Only a camel has 2 legs to lift.', '', .5],
    ['two6', 'So how many camels is that?', '', 3.2, 'open'],
    ['two7', '4 camels. And the other 6 are ostriches.', '', 1.4],
    ['two8', 'You did that without any algebra. So let\'s see what it looks like written down.', '', .5]] },
  { ch: 'Two counters', lines: [
    ['gate1', 'First, name what you don\'t know. c is the number of camels. b is the number of birds. An o for ostriches would look like a zero.', '', .6],
    ['gate2', 'Now send the herd through a gate. One counter counts heads. The other counts legs.', '', .4],
    ['gate3', 'Here comes a camel. That\'s 1 more head. What will the green counter do?', '', 2.8, 'open'],
    ['gate4', 'It goes up by 4. And an ostrich adds 1 head, but only 2 legs.', '', .9],
    ['gate5', 'Now let them all through. The camels and the ostriches together make 10 heads. c + b = 10.', 'Now let them all through. The camels, and the ostriches, together make 10 heads. c, plus b, equals 10.', .5],
    ['gate5b', 'Here is the whole herd again. Every leg that the green counter saw is here.', '', .3],
    ['gate6', 'So what is the green equation?', '', 4.6, 'open'],
    ['gate7', 'Each camel has 4 legs. So c camels have 4 times c legs. We write 4c.', 'Each camel has 4 legs. So c camels have, 4 times c, legs. We write 4 c.', .3],
    ['gate7b', 'Each ostrich has 2. So all the ostriches have 2b. Together, 4c + 2b = 28.', 'Each ostrich has 2. So all the ostriches have 2 b. Together, 4 c, plus 2 b, equals 28.', .9],
    ['gate8', 'One herd. Two different questions. So there are two equations. That is a system, and you just wrote it.', '', 1.1]] },
  { ch: 'The same story', lines: [
    ['same1', 'Now double the first equation. 2c + 2b = 20. What does it count?', 'Now double the first equation. 2 c, plus 2 b, equals 20. What does it count?', 4, 'open'],
    ['same2', 'Two legs for every animal. It\'s the 20 legs on the ground.', '', .6],
    ['same3', 'Take it away from the real count. 2c = 8. Those are the 8 legs in the air.', 'Take it away from the real count. 2 c equals 8. Those are the 8 legs in the air.', .5],
    ['same4', 'So c = 4, and b = 6. That\'s elimination, and it tells the same story as the herd.', 'So c equals 4, and b equals 6. That\'s elimination, and it tells the same story as the herd.', .5],
    ['same5', 'But don\'t stop at c = 4. Say what it means. There are 4 camels and 6 ostriches.', 'But don\'t stop at c equals 4. Say what it means. There are 4 camels, and 6 ostriches.', .4],
    ['same6', 'And check both counts. 4 + 6 is 10 heads. 16 + 12 is 28 legs. It fits.', 'And check both counts. 4 plus 6 is 10 heads. 16 plus 12 is 28 legs. It fits.', 1.1]] },
  { ch: 'Three and a half camels', lines: [
    ['half1', 'Gus counts another herd. 10 heads, and 27 legs. Can he be right?', '', 5, 'up'],
    ['half2', '20 on the ground leaves 7 in the air. That is three and a half camels!', '', .7],
    ['half3', 'The algebra will give you 3.5, and it won\'t complain. You have to ask if it makes sense. Gus counted wrong.', 'The algebra will give you 3 point 5, and it won\'t complain. You have to ask if it makes sense. Gus counted wrong.', 1.1]] },
  { ch: 'Strange animals', lines: [
    ['odd1', 'Gus goes back to our herd. For the legs, he writes 2c + 4b = 28.', 'Gus goes back to our herd. For the legs, he writes, 2 c, plus 4 b, equals 28.', .3],
    ['odd2', 'What do his animals look like?', '', 4, 'open'],
    ['odd3', 'His camels have 2 legs, and his ostriches have 4! He swapped the numbers in front.', '', 1],
    ['odd4', 'He tries again. 4c + b = 28. What is wrong this time?', 'He tries again. 4 c, plus b, equals 28. What is wrong this time?', 4.4, 'open'],
    ['odd5', '4c is a number of legs. But b is a number of birds. So each ostrich gets only 1 leg.', '4 c is a number of legs. But b is a number of birds. So each ostrich gets only 1 leg.', .7],
    ['odd6', 'You can\'t add legs to ostriches. In one equation, every part must count the same thing.', '', 1.1]] },
  { ch: 'Twice as many', lines: [
    ['twi1', 'This next one catches almost everybody. There are twice as many camels as ostriches.', '', .4],
    ['twi2', 'Is that 2c = b, or is it c = 2b?', 'Is that, 2 c equals b? Or is it, c equals 2 b?', 5, 'open'],
    ['twi3', '2c = b looks right, if you read it as 2 camels, 1 ostrich. But c is not a camel. It\'s a number.', '2 c equals b, looks right, if you read it as 2 camels, 1 ostrich. But c is not a camel. It\'s a number.', .6],
    ['twi4', 'So test it with numbers. If there are 3 ostriches, there are 6 camels. And 6 is 2 times 3. So c = 2b.', 'So test it with numbers. If there are 3 ostriches, there are 6 camels. And 6 is 2 times 3. So, c equals 2 b.', .7],
    ['twi5', 'And if the herd has 9 heads, you have your second equation. c + b = 9. Swap c for 2b, and 3b = 9. So b = 3, and c = 6.', 'And if the herd has 9 heads, you have your second equation. c, plus b, equals 9. Swap c for 2 b, and 3 b equals 9. So b equals 3, and c equals 6.', 1.1]] },
  { ch: 'No legs at all', lines: [
    ['play1', 'Now a new story. Lina sells 10 tickets for the school play, and takes 160 SAR. An adult pays 25, and a student pays 10.', 'Now a new story. Lina sells 10 tickets for the school play, and takes 160 riyals. An adult pays 25, and a student pays 10.', .3],
    ['play2', 'What will the two counters count?', '', 4, 'open'],
    ['play2b', 'One counts tickets. The other counts riyals. a is the number of adults, and s is the number of students.', '', .3],
    ['play3', 'So a + s = 10, and 25a + 10s = 160.', 'So, a, plus s, equals 10. And 25 a, plus 10 s, equals 160.', .8],
    ['play4', 'And the trick still works. Suppose everybody paid 10. That makes 100, but Lina has 60 more.', '', .4],
    ['play5', 'Each adult paid 15 extra. So there were 4 adults, and 6 students.', '', 1],
    ['play6', 'It works for a road trip too. One car, 5 hours, 390 km. Every hour on the highway is 110 km. Every hour on the sand is only 30.', 'It works for a road trip too. One car, 5 hours, 390 kilometres. Every hour on the highway is 110 kilometres. Every hour on the sand is only 30.', .4],
    ['play7', 'h is the number of highway hours, and t is the number of hours on the track. h + t = 5. 110h + 30t = 390.', 'h is the number of highway hours, and t is the number of hours on the track. h, plus t, equals 5. 110 h, plus 30 t, equals 390.', 1.1]] },
  { ch: 'Your turn', lines: [
    ['try1', 'Your turn. A jar has 12 coins, worth 19 SAR. Some are 1 SAR coins, and some are 2 SAR coins.', 'Your turn. A jar has 12 coins, worth 19 riyals. Some are 1 riyal coins, and some are 2 riyal coins.', .3],
    ['try2', 'Pause the video now. What are the two equations? And how many of each coin?', '', 9, 'open'],
    ['try3', 'One counts coins. x + y = 12. The other counts riyals. x + 2y = 19.', 'One counts coins. x, plus y, equals 12. The other counts riyals. x, plus 2 y, equals 19.', .6],
    ['try4', 'Take away, and y = 7. So x = 5. There are five 1 SAR coins, and seven 2 SAR coins.', 'Take away, and y equals 7. So x equals 5. There are five 1 riyal coins, and seven 2 riyal coins.', 1.2],
    ['end1', 'So when a story has two unknowns, ask it two questions. What is each equation counting? Answer that, and the equations write themselves.', '', 2.4]] }
];
if (typeof module !== 'undefined') module.exports = window.U4_SCRIPT;
