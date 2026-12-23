/* The two videos of Lesson 13, chosen from script.js. How this works: ../lib/cut.js */
window.U4_CUT = {
  core: [
    { ch: 'Four dots', lines: [
      ['open1', 'Two drones fly over Riyadh, in straight lines. Each one leaves two dots on the radar.', '', .6],
      ['open2', 'Blue was at (3, 1), and then at (6, 3). Green was at (2, 2), and then at (4, 3).', 'Blue was at 3, 1. And then at 6, 3. Green was at 2, 2. And then at 4, 3.', .6],
      'open3'] },
    { ch: 'How steep?', lines: [
      ['step1', 'Go from Blue\'s first dot to the second. 3 across, and 2 up.', '', 1],
      ['step2', 'Slope is up over across. So the slope is two thirds.', '', 1.6]] },
    { ch: 'Where does it start?', lines: [
      ['st1', 'Where is Blue when x is 0?', '', 4, 'open'],
      ['st2', 'Take the same step back. 3 back, and 2 down.', '', .8],
      ['st3', 'It lands on (0, −1). So Blue is y = 2/3 x − 1.', 'It lands on 0, negative 1. So Blue is, y equals two thirds x, minus 1.', 1.2],
      ['st4', 'Now Green. 2 across, and 1 up. So its slope is one half.', '', 1],
      ['st5', 'One step back, and it lands on (0, 1). So Green is y = 1/2 x + 1.', 'One step back, and it lands on 0, 1. So Green is, y equals one half x, plus 1.', 1.4]] },
    { ch: 'Do they cross?', lines: [
      ['off1', 'Two thirds, and one half. Will the paths cross?', '', 4, 'up'],
      ['off2', 'Yes. The slopes are different, so they must cross somewhere.', '', 1],
      ['off4', 'At the crossing, both paths have the same y. So put them equal.', '', 1],
      ['off5', 'Multiply everything by 6. 4x − 6 = 3x + 6.', 'Multiply everything by 6. 4 x minus 6, equals 3 x plus 6.', 1],
      ['off6', 'So x = 12.', 'So x equals 12.', 1],
      ['off7', 'Put 12 into both. Blue gives 7. Green gives 7. They cross at (12, 7).', 'Put 12 into both. Blue gives 7. Green gives 7. They cross at 12, 7.', 1.8]] },
    { ch: 'Your turn', lines: [
      ['try1', 'Your turn. Blue: (−2, −3) and (1, 3). Green: (1, 6) and (5, 2). Pause the video now.', 'Your turn. Blue is at negative 2, negative 3. And 1, 3. Green is at 1, 6. And 5, 2. Pause the video now.', .4],
      'try1b',
      ['try2', 'Blue\'s slope is 2. Green\'s slope is −1. They are different, so the paths cross.', 'Blue\'s slope is 2. Green\'s slope is negative 1. They are different, so the paths cross.', 1],
      ['try3', 'Blue is y = 2x + 1. Green is y = −x + 7. Put them equal. x = 2, and y = 5.', 'Blue is, y equals 2 x plus 1. Green is, y equals negative x, plus 7. Put them equal. x equals 2, and y equals 5.', 2]] }
  ],
  more: [
    { ch: 'Why do you need two dots?', lines: ['one1', 'one2', 'one3', 'one4', 'one5'] },
    { ch: 'What if you write the slope upside down?', lines: [['step3', 'Blue goes 3 across, and 2 up. What goes wrong if you write 3 over 2?', '', 3.6, 'open'], 'step4'] },
    { ch: 'Can you find the crossing without algebra?', lines: [['off2', 'Look at the gap between the paths. At the start, it\'s 2. After 3 km, it\'s 1.5. After 6 km, it\'s 1.', 'Look at the gap between the paths. At the start, it\'s 2. After 3 kilometres, it\'s 1.5. After 6 kilometres, it\'s 1.', .5], 'gap1', 'gap2', 'gap3'] },
    { ch: 'Will the drones crash?', lines: [['w1', 'The paths cross. So will the drones crash?', '', 3.8, 'up'], 'w2', 'w3'] },
    { ch: 'How do you do it without a graph?', lines: [['np1', 'Blue pings at (−1, 5), and then at (3, −3). What is the slope?', 'Blue pings at negative 1, 5. And then at 3, negative 3. What is the slope?', 5.5, 'open'], 'np2', 'np3', 'np4', 'np5', 'np5b', 'np6', 'np7'] }
  ]
};
if (typeof module !== 'undefined') module.exports = window.U4_CUT;
