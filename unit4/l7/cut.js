/* The two videos of Lesson 7, chosen from script.js. How this works: ../lib/cut.js */
window.U4_CUT = {
  hide: { core: ['one6'] },
  core: [
    { ch: 'Two unknowns', lines: [
      ['open1', 'This scale balances. On one side, 2 gold blocks and a pink one. On the other side, 15.', '', .6],
      ['open2', 'Call a gold block x, and a pink block y. Then 2x + y = 15.', 'Call a gold block x, and a pink block y. Then 2 x plus y equals 15.', .8],
      ['open3', 'But how tall is a gold block? You can\'t tell. There are two unknowns.', '', 1.6]] },
    { ch: 'A clue', lines: [
      ['clue1', 'Here is a second equation. y = x + 3.', 'Here is a second equation. y equals x plus 3.', .6],
      ['clue2', 'So a pink block is exactly as tall as a gold block and 3 ones.', '', 1],
      'clue3'] },
    { ch: 'The swap', lines: [
      ['swap1', 'Lift out the pink block.', '', .8],
      ['swap2', 'Put in x + 3. Will the scale balance again?', 'Put in x plus 3. Will the scale balance again?', 4, 'up'],
      ['swap3', 'Yes. They are the same height, so nothing changed.', '', 1],
      ['swap4', 'If two things are equal, you can swap one for the other. This is called substitution.', '', 1.4]] },
    { ch: 'One letter left', lines: [
      ['one2', 'Now there is only x. 3 gold blocks, and 3 ones. So 3x + 3 = 15.', 'Now there is only x. 3 gold blocks, and 3 ones. So 3 x plus 3 equals 15.', 1],
      'one3',
      ['one4', 'So each gold block is 4. x = 4.', 'So each gold block is 4. x equals 4.', 1],
      'one5',
      ['one7', 'Not yet. Go back to the clue. y is 4 plus 3, so y = 7.', 'Not yet. Go back to the clue. y is 4 plus 3, so y equals 7.', 1],
      ['one8', 'Check both. 7 is 4 + 3. And 8 + 7 is 15. The solution is (4, 7).', 'Check both. 7 is 4 plus 3. And 8 plus 7 is 15. The solution is 4, 7.', 1.6]] },
    { ch: 'Your turn', lines: [
      'try0', 'try1',
      ['try2', 'Swap y for 2x + 1. Then 3x + 1 = 16. So x = 5.', 'Swap y for 2 x plus 1. Then 3 x plus 1 equals 16. So x equals 5.', 1],
      ['try3', 'Go back. 2 times 5, plus 1, is 11. And check: 5 + 11 is 16.', 'Go back. 2 times 5, plus 1, is 11. And check. 5 plus 11 is 16.', 1.2],
      ['end1', 'So swap, solve, go back, and check.', '', 1.6]] }
  ],
  more: [
    { ch: 'What if you swap in something that is only close?', lines: [['near1', 'y is x + 3. But what if you put in x + 2?', 'y is x plus 3. But what if you put in x plus 2?', 1.6, 'open'], 'near2', 'near3'] },
    { ch: 'What if there are 2 pink blocks?', lines: ['two1', 'two2', 'two3', 'two4', 'two5', 'two6', 'two7'] },
    { ch: 'Why is this better than a graph?', lines: ['gr1', 'gr2', 'gr3', 'gr3b', 'gr4', 'gr5', 'gr6'] }
  ]
};
if (typeof module !== 'undefined') module.exports = window.U4_CUT;
