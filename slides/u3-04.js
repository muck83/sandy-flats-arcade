/* Unit 3 Lesson 4 · Function Notation. Follows print/u3-04.html. Game: Crack the Vault. */
(function () {
  function m(s) { return '<span class="math">' + s + '</span>'; }
  var C = '#0e6b70';
  var fare = { x: [0, 9], y: [0, 24], w: 460, h: 380, step: 1, ticks: { x: [2, 4, 6, 8], y: [6, 12, 18, 24] }, xl: 'distance d (km)', yl: 'fare F(d) (SAR)' };

  SFA_DECK({
    id: 'u3-04', unit: 3, n: 4, kick: 'Unit 3 · Lesson 4', title: 'Function Notation',
    ican: 'read f(x), evaluate it, and solve f(x) = a number.',
    slides: [
      { t: 'title', art: ['gus', 'one', 'zero'], say: 'Students need the Lesson 4 notes (print/u3-04.html) and a whiteboard.' },

      { t: 'hook', head: 'What does it mean?', q: 'A Riyadh taxi charges ' + m('T(d) = 2d + 5') + '.<br>T is the fare in SAR. d is the distance in km.<br><br>What do you think ' + m('T(4)') + ' means? Can you work it out?',
        a: m('T(4)') + ' is the fare for a <b>4 km</b> ride: 2(4) + 5 = <b>13 SAR</b>. The 4 goes in for d.', say: 'Don’t teach the notation yet. See what they guess. Many will read T(4) as T × 4: that is today’s big misconception.' },

      { t: 'notes', head: 'Reading f(x)', items: [
        m('f(x)') + ' is read “f [[of]] x”. It means the [[output]] of the function when the input is x.',
        'To [[evaluate]] ' + m('f(3)') + ', put 3 in for x and work out the output.',
        'To [[solve]] ' + m('f(x) = 10') + ', you already know the [[output]]. You look for the [[input]].',
        m('f(3) = 11') + ' means: input [[3]], output [[11]]. As a point on the graph: ( [[3]] , [[11]] ).'],
        box: ['Watch out', m('f(x)') + ' does <b>not</b> mean f times x. The brackets hold the input.'] },

      { t: 'example', head: 'Evaluate <span class="math">T(4)</span>: the input is known', prob: 'A Riyadh taxi charges ' + m('T(d) = 2d + 5') + '. T = fare in SAR, d = distance in km.',
        rows: [['Put 4 in for d', m('T(4) = 2(4) + 5')], ['Multiply first', m('= 8 + 5')], ['Add', m('= 13')], ['Say it in the story', '4 km costs 13 SAR. Point (4, 13).']] },
      { t: 'example', head: 'Solve <span class="math">T(d) = 19</span>: the output is known', prob: 'A Riyadh taxi charges ' + m('T(d) = 2d + 5') + '.',
        rows: [['Set the rule equal to 19', m('2d + 5 = 19')], ['Subtract 5 from both sides', m('2d = 14')], ['Divide both sides by 2', m('d = 7')], ['Say it in the story', '19 SAR buys 7 km. Point (7, 19).']],
        hint: 'Look at where the number is. Inside the brackets, like ' + m('T(4)') + '? It is the <b>input</b>: evaluate. After the = sign, like ' + m('T(d) = 19') + '? It is the <b>output</b>: solve.' },

      { t: 'quick', head: 'Your turn. Show your moves.', items: [
        { l: 'a) Evaluate T(10).', q: m('T(d) = 2d + 5'), a: 'T(10) = 2(10) + 5 = 20 + 5 = 25 SAR' },
        { l: 'b) Solve T(d) = 15.', q: m('T(d) = 2d + 5'), a: '2d + 5 = 15 → 2d = 10 → d = 5. A ride of 5 km.' },
        { l: 'c) Find f(2), then write it as a point.', q: m('f(x) = 3x − 1'), a: 'f(2) = 3(2) − 1 = 6 − 1 = 5. Point (2, 5).' }] },

      { t: 'practice', tag: 'Practice 1 · evaluate', head: 'Input known', q: m('f(x) = 5x − 4') + '. Find ' + m('f(3)') + '.',
        steps: ['Put 3 in for x: ' + m('f(3) = 5(3) − 4'), m('= 15 − 4'), m('f(3) = 11') + '<em>point (3, 11)</em>'] },
      { t: 'practice', tag: 'Practice 2 · solve', head: 'Output known', q: m('f(x) = 5x − 4') + '. Solve ' + m('f(x) = 21') + '.',
        steps: ['Set the rule equal to 21: ' + m('5x − 4 = 21'), 'Add 4 to both sides: ' + m('5x = 25'), 'Divide by 5: ' + m('x = 5') + '<em>point (5, 21)</em>'] },
      { t: 'practice', tag: 'Practice 3 · which one?', head: 'Evaluate or solve?', q: 'The ride app charges ' + m('F(d) = 2d + 6') + '.<br>How far can you ride for <b>30 SAR</b>?',
        steps: ['30 SAR is the fare: the <b>output</b> is known. So we solve.', m('2d + 6 = 30') + ' → ' + m('2d = 24'), m('d = 12') + ': you can ride 12 km.'], graph: Object.assign({}, fare, { x: [0, 13], y: [0, 32], ticks: { x: [4, 8, 12], y: [10, 20, 30] }, items: [{ fn: function (d) { return 2 * d + 6; }, from: 0, to: 13, color: C }, { pts: [[12, 30]], color: '#a64b08' }] }), graphLate: true },
      { t: 'practice', tag: 'Practice 4 · points', head: 'Every statement is a point', q: '<b>a)</b> Write ' + m('g(2) = 9') + ' as a point.<br><b>b)</b> The point ' + m('(−1, 4)') + ' is on the graph of g. Write it using g.',
        steps: ['a) Input 2, output 9 → ' + m('(2, 9)'), 'b) Input −1, output 4 → ' + m('g(−1) = 4'), m('(2, 9)') + ' and ' + m('g(−1) = 4')] },

      { t: 'launch', head: 'The ride app', minutes: 25, sit: 'Your family uses a ride app in Riyadh. The fare is ' + m('F(d) = 2d + 6') + ': a 6 SAR start fee plus 2 SAR for each km.',
        tasks: ['Fill in the table for d = 0 to 8.', 'Plot the points. Join them.', 'Two kinds of questions: is the input or the output known?', 'Every statement is a point.', 'The desert camp water tank, W(t).', 'Read the graph: evaluate or solve?'],
        check: ['Your two Step 6 answers add to 506.', 'Step 3: F(5) and the d for F(d) = 20 add to 23.', 'Every Step 5 point lies on the line.'], say: 'Hint for solve: find the fare in the F(d) column, or go across from that fare on the graph, then down to the distance.' },

      { t: 'discover', head: 'What did you discover?', items: [
        'To evaluate ' + m('f(5)') + ', I know the [[input]] and find the [[output]].',
        'To solve ' + m('f(x) = 5') + ', I know the [[output]] and find the [[input]].',
        'The statement ' + m('f(a) = b') + ' is the point ( [[a]] , [[b]] ) on the graph.'] },

      { t: 'gintro', name: 'Crack the Vault', tag: 'Three answers. One combination.', rounds: 5, art: ['gus', 'zero'], commit: 'Commit: write the three-number combination on your whiteboard.',
        story: 'Doctor Undefined has locked five vaults under Sandy Flats. Each one has three dials. Solve the three questions: the answers, in order, are the combination. Some vaults hold treasure. Some… do not.',
        say: 'Two minutes per vault. Crew point for the full combination. In the Defend step, ask: “Which dials were evaluate and which were solve?”' },
      { t: 'round', tpl: 'vault', label: 'Vault 1', sec: 120, prize: ['🥇', 'Gold bars!'], qs: [
        { q: m('f(x) = 3x + 2') + '. Find ' + m('f(4)') + '.', w: 'Evaluate: 3(4) + 2 = 12 + 2 = 14', a: '14' },
        { q: 'Same f. Solve ' + m('f(x) = 20') + '.', w: 'Solve: 3x + 2 = 20 → 3x = 18 → x = 6', a: '6' },
        { q: 'Same f. Find ' + m('f(0)') + '.', w: 'Evaluate: 3(0) + 2 = 2', a: '2' }] },
      { t: 'round', tpl: 'vault', label: 'Vault 2', sec: 120, prize: ['🥔', 'A single potato.', 'sad'], qs: [
        { q: 'Taxi: ' + m('T(d) = 2d + 5') + '. Find ' + m('T(10)') + '.', w: 'Evaluate: 2(10) + 5 = 25', a: '25' },
        { q: 'Solve ' + m('T(d) = 13') + '.', w: 'Solve: 2d + 5 = 13 → 2d = 8 → d = 4', a: '4' },
        { q: 'Find ' + m('T(1)') + '.', w: 'Evaluate: 2(1) + 5 = 7', a: '7' }] },
      { t: 'round', tpl: 'vault', label: 'Vault 3', sec: 120, prize: ['💎', 'Diamonds!'], qs: [
        { q: m('g(x) = 10 − x') + '. Find ' + m('g(3)') + '.', w: 'Evaluate: 10 − 3 = 7', a: '7' },
        { q: 'Solve ' + m('g(x) = −2') + '.', w: 'Solve: 10 − x = −2 → x = 12', a: '12' },
        { q: 'Find ' + m('g(−5)') + '.', w: 'Evaluate: 10 − (−5) = 15', a: '15' }] },
      { t: 'round', tpl: 'vault', label: 'Vault 4', sec: 120, prize: ['🐐', 'A goat. It ate the gold.', 'sad'], qs: [
        { q: 'Water tank: ' + m('W(t) = 600 − 50t') + '. Find ' + m('W(4)') + '.', w: 'Evaluate: 600 − 50(4) = 600 − 200 = 400', a: '400' },
        { q: 'Solve ' + m('W(t) = 100') + '.', w: 'Solve: 600 − 50t = 100 → 50t = 500 → t = 10', a: '10' },
        { q: 'Find ' + m('W(12)') + '.', w: 'Evaluate: 600 − 50(12) = 600 − 600 = 0', a: '0' }] },
      { t: 'round', tpl: 'vault', label: 'Vault 5 · the last vault', sec: 150, prize: ['🧢', 'Gus’s lost hat! He has been looking everywhere.'], qs: [
        { q: m('h(x) = 4x − 3') + '. Find ' + m('h(5)') + '.', w: 'Evaluate: 4(5) − 3 = 17', a: '17' },
        { q: 'Solve ' + m('h(x) = 9') + '.', w: 'Solve: 4x − 3 = 9 → 4x = 12 → x = 3', a: '3' },
        { q: 'The point ' + m('(2, y)') + ' is on the graph of h. What is y?', w: 'y = h(2) = 4(2) − 3 = 5', a: '5' }] },
      { t: 'gend', name: 'All vaults open!', big: 'Number <b>inside</b> the brackets, like ' + m('f(4)') + ': you know the input, so <b>evaluate</b>. Number <b>after the = sign</b>, like ' + m('f(x) = 20') + ': you know the output, so <b>solve</b>. And ' + m('f(a) = b') + ' is the point (a, b).' },

      { t: 'exit', head: 'Exit question', qs: [
        [m('f(x) = 2x + 1') + '. Find ' + m('f(5)') + '.', 'f(5) = 2(5) + 1 = 11'],
        [m('f(x) = 2x + 1') + '. Solve ' + m('f(x) = 15') + '. Write the answer as a point.', '2x + 1 = 15 → 2x = 14 → x = 7. Point (7, 15).'],
        ['For ' + m('F(d) = 2d + 6') + ', is ' + m('F(2 + 3)') + ' the same as ' + m('F(2) + F(3)') + '? Explain in the story.', 'No: F(5) = 16 but F(2) + F(3) = 10 + 12 = 22. Two rides pay the 6 SAR start fee twice.']] }
    ]
  });
})();
