/* Unit 4 Lesson 3 video: the words. [id, caption, words to speak when they differ, seconds of quiet after,
   'up' or 'open' for a question, seconds of the quiet that are for thinking]. */
window.U4_SCRIPT = [
  { ch: 'The vanishing trick', lines: [
    ['open1', 'Here is an equation full of fractions. x over 3, plus x over 4, equals 7.', '', .4],
    ['open2', 'Someone says, multiply by 12. And the fractions vanish.', '', .7],
    ['open3', 'But why are you allowed to do that?', '', 2.6, 'open'],
    ['open4', 'It is not a trick. It is copies. And you already make copies, every time you open a bracket.', '', .7]] },
  { ch: 'Three copies', lines: [
    ['row1', 'Picture a wall of bricks. This row is one x, and 2 more. We don\'t know how long x is yet.', '', .5],
    ['row2', 'Now 3(x + 2). That means 3 copies of the row.', 'Now 3 times, x plus 2. That means 3 copies of the row.', .6],
    ['row3', 'So how many x bricks, and how many ones, are in the wall?', '', 4, 'open'],
    ['row4', 'Look along the rows: 3 lots of x + 2. Now look down the columns: 3 x bricks, and 6 ones.', 'Look along the rows. 3 lots of, x plus 2. Now look down the columns. 3 x bricks, and 6 ones.', .6],
    ['row5', 'Nothing moved. 3(x + 2) and 3x + 6 are the same wall. That is all it means to open a bracket.', 'Nothing moved. 3 times, x plus 2, and 3 x plus 6, are the same wall. That is all it means to open a bracket.', .8]] },
  { ch: 'A wall with holes', lines: [
    ['hole1', 'Lots of people write 3x + 2. What would that wall look like?', 'Lots of people write 3 x plus 2. What would that wall look like?', 3.5, 'open'],
    ['hole2', 'It has holes. The x was copied 3 times, but the 2 was only there once. In a real copy, every piece is copied.', '', 1]] },
  { ch: 'Two equal walls', lines: [
    ['eq1', 'An equation is two equal walls. Here, 3(x + 2) = 21. 3 equal rows on top, 3 equal rows below. That is 7 in each row, 21 altogether.', 'An equation is two equal walls. Here, 3 times, x plus 2, equals 21. 3 equal rows on top, 3 equal rows below. That is 7 in each row, 21 altogether.', .6],
    ['eq2', 'Take 6 ones from both. They are still equal: 3x = 15.', 'Take 6 ones from both. They are still equal. 3 x equals 15.', .5],
    ['eq3', 'And each row matches 5. So x = 5.', 'And each row matches 5. So x equals 5.', 1]] },
  { ch: 'Mending a fraction', lines: [
    ['fr1', 'Now a harder one. This brick is only a third of x. A third of x, plus 2, is as long as 5.', '', .5],
    ['fr2', 'How could you get a whole x?', '', 3.5, 'open'],
    ['fr3', 'Make 3 copies. But if you only copy one side, the walls don\'t match. So copy both. Every piece, 3 times.', '', .6],
    ['fr4', 'Two equal walls, copied the same number of times, are still equal. That is why you are allowed.', '', .7],
    ['fr5', 'Now watch the thirds. One, two, three. They join up, into one whole x.', '', .9],
    ['fr6', 'The fraction didn\'t vanish. It was mended. And 2 became 6, and 5 became 15.', '', .6],
    ['fr7', 'x + 6 = 15. Take 6 from both, and x = 9.', 'x plus 6 equals 15. Take 6 from both, and x equals 9.', 1]] },
  { ch: 'What if you forget the 2?', lines: [
    ['fg1', 'Say you forget the 2. Are the walls still equal?', '', 2.8, 'up'],
    ['fg2', 'No. The top wall is 4 too short. You would get x = 13, and that is not true.', 'No. The top wall is 4 too short. You would get x equals 13, and that is not true.', 1]] },
  { ch: 'How many copies?', lines: [
    ['two1', 'This one has two kinds of piece. Half of x, plus a third of x, equals 5.', '', .4],
    ['two2', '3 copies mend the thirds. Do they mend the halves?', '', 2.6, 'up'],
    ['two3', 'No. Three halves make one and a half. There is still a broken piece.', '', .6],
    ['two4', 'So how many copies would mend both?', '', 4, 'open'],
    ['two5', '6. 6 halves make 3 whole x\'s. 6 thirds make 2 more. And 6 fives make 30.', 'Six. 6 halves make 3 whole x\'s. 6 thirds make 2 more. And 6 fives make 30.', .5],
    ['two6', '5x = 30. Five equal rows, so x = 6. That is the job of the common denominator. It is the number of copies that mends every piece.', '5 x equals 30. Five equal rows, so x equals 6. That is the job of the common denominator. It is the number of copies that mends every piece.', 1]] },
  { ch: 'Tenths, and taking away', lines: [
    ['de1', 'Decimals are pieces too. 0.3x is 3 tenths of x. So how many copies will mend them?', 'Decimals are pieces too. 0.3 x is 3 tenths of x. So how many copies will mend them?', 3, 'open'],
    ['de2', '10. The tenths join up into 3x. 1.5 becomes 15, and 3 becomes 30.', 'Ten. The tenths join up, into 3 x. 1.5 becomes 15. And 3 becomes 30.', .8],
    ['mi1', 'You can take copies away as well. This is 10, and we want to take away 2 copies of x − 1. Say x is as long as 4 ones.', 'You can take copies away as well. This is 10, and we want to take away 2 copies of, x minus 1. Say x is as long as 4 ones.', .5],
    ['mi2', 'It is easier to take away a whole x. So do that, twice.', '', .5],
    ['mi2b', 'Was that too much, or too little?', '', 3, 'open'],
    ['mi2c', 'Too much. We only wanted x − 1, so we took 1 too many each time. Put 1 back, twice.', 'Too much. We only wanted x minus 1, so we took 1 too many each time. Put 1 back, twice.', .6],
    ['mi3', 'That is why it is 10 − 2x + 2, and not take away 2.', 'That is why it is 10, minus 2 x, plus 2. And not take away 2.', .7],
    ['mi4', 'Test it, with x = 4. Two copies of 3 is 6, and 10 − 6 is 4. 10 − 8 + 2 is 4 as well. But 10 − 8 − 2 is 0. That one is wrong.', 'Test it, with x equals 4. Two copies of 3 is 6, and 10 minus 6 is 4. 10 minus 8, plus 2, is 4 as well. But 10 minus 8, minus 2, is zero. That one is wrong.', 1]] },
  { ch: 'Back to the trick', lines: [
    ['bk1', 'Back to the start. x over 3, plus x over 4, equals 7. Why was it 12 copies?', '', 4, 'open'],
    ['try2', '12 copies mend both. The thirds make 4 whole x\'s, and the quarters make 3. 12 sevens are 84.', 'Twelve copies mend both. The thirds make 4 whole x\'s, and the quarters make 3. 12 sevens are 84.', .5],
    ['try3', '7x = 84. So each row is 12, and x = 12.', '7 x equals 84. So each row is 12, and x equals 12.', 1.2]] },
  { ch: 'Your turn', lines: [
    ['yt1', 'Your turn. Pause the video now. x over 2, plus x over 5, equals 7. How many copies will mend it? And what is x?', '', 7, 'open'],
    ['yt2', '10 copies mend both. The halves make 5 whole x\'s, and the fifths make 2. 10 sevens are 70.', 'Ten copies mend both. The halves make 5 whole x\'s, and the fifths make 2. 10 sevens are 70.', .5],
    ['yt3', '7x = 70, so x = 10. Check it. Half of 10 is 5. A fifth of 10 is 2. And 5 + 2 is 7.', '7 x equals 70, so x equals 10. Check it. Half of 10 is 5. A fifth of 10 is 2. And 5 plus 2 is 7.', .9],
    ['end1', 'So you never make a fraction vanish. You copy everything, on both sides, until every piece is whole.', '', 1.5]] }
];
if (typeof module !== 'undefined') module.exports = window.U4_SCRIPT;
