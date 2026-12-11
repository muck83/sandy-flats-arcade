/* Unit 4 Lesson 3 · Brackets and Fractions: open brackets by multiplying every term inside (bags of tiles), collect like
   terms, clear fractions and decimals by multiplying every term on both sides, then solve and check.
   Follows print/u4-03.html. Balance slides show each move on the tiles. Game: Crack the Vault. */
(function () {
  function m(s) { return '<span class="math">' + s + '</span>'; }

  SFA_DECK({
    id: 'u4-03', unit: 4, n: 3, kick: 'Unit 4 · Lesson 3', title: 'Brackets and Fractions',
    ican: 'solve equations with brackets, fractions and decimals, one move at a time, and check my answer.',
    slides: [
      { t: 'title', art: ['marcus', 'priya'], plan: ['Notes · 5 min', 'Open the bags', 'Clear the fractions', 'Investigation · Two Ways to Solve', 'Game: Crack the Vault', 'Exit question'],
        say: 'Students need the Lesson 3 notes (print/u4-03.html) and a whiteboard. Homework: Camp Cost Splitter (hw.html?g=u4-03), on the balance.' },

      { t: 'hook', head: 'Is Zero right?', kick: 'Think first', q: 'Zero writes: ' + m('3(x − 4) = 3x − 4') + '<br>Draw <b>3 bags</b>, each holding x − 4.<br>What is really inside the 3 bags?',
        a: '3 bags hold <b>3 x’s</b> and <b>3 lots of −4</b>: ' + m('3x − 12') + '. The 3 multiplies <b>every</b> term inside, not just the x.',
        say: 'Let students sketch the bags. The picture makes the mistake obvious: each bag has its own −4.' },

      { t: 'notes', head: 'Brackets, fractions, decimals', items: [
        'Distributive property: ' + m('a(b + c)') + ' = [[ab]] + [[ac]]. Multiply every term inside.',
        'Like terms have the same [[letter]] part. 3x and 2x are like terms.',
        'To clear fractions, multiply every term on both sides by the common [[denominator]].',
        'To clear decimals like 0.4, multiply every term on both sides by [[10]].',
        'Always [[check]] your answer by putting it into the [[first]] equation.'] },

      { t: 'balance', head: 'Open the bags, then collect', q: '3 bags of (x − 4), plus 2x. The red tiles are −1.', eq: '3(x - 4) + 2x = 18',
        moves: [['open', null, 'Open the bags: 3(x − 4) is 3x − 12'], ['collect', null, 'Collect like terms: 3x + 2x'], ['add', '12', 'Add 12 to both sides: −12 + 12 is zero'], ['div', '5', 'Divide both sides by 5']],
        end: '<b>x = 6.</b> Check: 3(2) + 2(6) = 18 ✓',
        say: 'On the add 12 step, the new +1 tiles meet the −1 tiles and pop in zero pairs.' },

      { t: 'balance', head: 'A fraction: way A, open first', q: 'Half of a bag holding 6x + 8.', eq: '1/2(6x + 8) = x - 2',
        moves: [['open', null, 'Open: half of 6x is 3x, half of 8 is 4'], ['sub', 'x', 'Take x off both sides'], ['sub', '4', 'Take 4 off both sides'], ['div', '2', 'Divide both sides by 2']],
        end: '<b>x = −3.</b> Check: ½(−18 + 8) = −5 and −3 − 2 = −5 ✓' },
      { t: 'balance', head: 'A fraction: way B, clear it first', eq: '1/2(6x + 8) = x - 2',
        moves: [['mul', '2', 'Multiply every term on both sides by 2'], ['sub', '2x', 'Take 2x off both sides'], ['sub', '8', 'Take 8 off both sides'], ['div', '4', 'Divide both sides by 4']],
        end: 'The same answer, <b>x = −3</b>. Whole numbers straight away.',
        say: 'Ask: which way had easier numbers? Both are correct. Students choose.' },
      { t: 'balance', head: 'Decimals: multiply by 10', eq: '0.4x + 1.2 = 2.8', dec: true,
        moves: [['mul', '10', 'Multiply every term by 10'], ['sub', '12', 'Take 12 off both sides'], ['div', '4', 'Divide both sides by 4']],
        end: '<b>x = 4.</b> Check: 0.4(4) + 1.2 = 1.6 + 1.2 = 2.8 ✓',
        say: 'Common mistake: multiplying only 0.4x by 10. The balance only stays level if every term on both sides is multiplied.' },

      { t: 'quick', head: 'Your turn', cols: 3, items: [
        { l: 'a)', q: 'Solve ' + m('2(x + 5) − x = 13') + '.', a: '2x + 10 − x = 13, x + 10 = 13, x = 3' },
        { l: 'b)', q: 'Solve ' + m('x/4 + 5 = 8') + '.', a: '× 4: x + 20 = 32, so x = 12' },
        { l: 'c)', q: 'Solve ' + m('0.3x + 1.5 = 4.2') + '.', a: '× 10: 3x + 15 = 42, 3x = 27, x = 9' }] },

      { t: 'launch', minutes: 25, pages: '2 and 3', sit: 'Four friends rent a desert camp. The tent costs x SAR and firewood costs 40 SAR. They split the total equally, and each pays 35 SAR: ¼(x + 40) = 35.',
        tasks: ['Solve it two ways: distribute first, then clear the fraction first.', 'Do the same for Omar’s Metro card: ⅔(x − 6) = 10.', 'Compare: which way had easier numbers?', 'Pick your own first move for x/2 + x/3 = 10 and 0.5(x + 6) = 0.2x + 6.', 'Spot the mistake in Hamad’s work.'],
        check: ['My tent and Metro answers add to 121.', 'My two Step 4 answers add to 22.', 'The correct answer to Hamad’s problem is a whole number.'] },

      { t: 'discover', head: 'What did you discover?', items: [
        'Distributing first and clearing fractions first give the [[same]] answer.',
        'Clearing fractions first is often easier, because then all the numbers are [[whole numbers]].',
        'When I distribute, I must multiply [[every]] term inside the brackets.'] },

      { t: 'practice', tag: 'Practice 1', head: 'Spot the mistake', q: 'Hamad solved ' + m('4(x − 3) − 2x = 10') + ':<br>Line 1: 4x − 3 − 2x = 10 · Line 2: 2x − 3 = 10 · Line 3: 2x = 13 · Line 4: x = 6.5',
        steps: ['Line 1 is wrong: the 4 must multiply the 3 too. ' + m('4x − 12 − 2x = 10'), 'Collect: ' + m('2x − 12 = 10'), 'Add 12: ' + m('2x = 22') + ', so <b>x = 11</b>', 'Check: 4(8) − 22 = 32 − 22 = 10 ✓'] },
      { t: 'practice', tag: 'Practice 2', head: 'Two fractions at once', q: 'Solve ' + m('x/2 + x/3 = 10') + '. Which number clears both fractions?',
        steps: ['6 can be divided by 2 and by 3. Multiply every term by 6.', m('3x + 2x = 60'), 'Collect: ' + m('5x = 60') + ', so <b>x = 12</b>', 'Check: 6 + 4 = 10 ✓'] },

      { t: 'gintro', name: 'Crack the Vault', tag: 'Three answers open the door.', rounds: 3, art: ['marcus', 'gus'],
        story: 'Doctor Undefined has locked the camp money in three vaults. Each vault has three dials. Solve each equation: the answers, in order, are the combination.',
        commit: 'Commit: boards up with all three numbers.', say: 'Give 2 minutes per vault. Crews earn a point for each correct dial.' },
      { t: 'round', tpl: 'vault', label: 'Vault 1 · brackets', sec: 120, prize: ['🏕️', 'A luxury tent!'], qs: [
        { q: m('2(x + 3) = 14'), w: '2x + 6 = 14, 2x = 8', a: 4 },
        { q: m('5(x − 1) = 3x + 7'), w: '5x − 5 = 3x + 7, 2x = 12', a: 6 },
        { q: m('−3(x − 2) = 12'), w: '−3x + 6 = 12, −3x = 6', a: -2 }] },
      { t: 'round', tpl: 'vault', label: 'Vault 2 · fractions', sec: 120, prize: ['🥔', 'A single potato.', 'sad'], qs: [
        { q: m('½(4x + 6) = 11'), w: '2x + 3 = 11, 2x = 8', a: 4 },
        { q: m('x/3 + 2 = 7'), w: '× 3: x + 6 = 21', a: 15 },
        { q: m('(x + 4)/2 = x − 1'), w: '× 2: x + 4 = 2x − 2, 6 = x', a: 6 }] },
      { t: 'round', tpl: 'vault', label: 'Vault 3 · decimals', sec: 120, prize: ['💎', 'Diamonds!'], qs: [
        { q: m('0.2x + 1 = 3'), w: '× 10: 2x + 10 = 30, 2x = 20', a: 10 },
        { q: m('0.5(x + 4) = 6'), w: '0.5x + 2 = 6, 0.5x = 4', a: 8 },
        { q: m('1.5x − 2 = x + 1'), w: '× 10: 15x − 20 = 10x + 10, 5x = 30', a: 6 }] },
      { t: 'gend', name: 'Vaults cracked!', big: 'Open brackets by multiplying <b>every</b> term inside. Clear fractions and decimals by multiplying <b>every term on both sides</b>. Then solve step by step, and <b>check</b> in the first equation.' },

      { t: 'exit', head: 'Exit question', qs: [
        ['Solve ' + m('3(x + 2) = 21') + '.', '3x + 6 = 21, 3x = 15, x = 5. Check: 3(7) = 21 ✓'],
        ['Solve ' + m('⅓(x − 6) = x − 10') + '.', '× 3: x − 6 = 3x − 30, 24 = 2x, x = 12. Check: 2 = 2 ✓'],
        ['Mona solved ' + m('0.5x + 2 = 4') + ' by writing 5x + 2 = 40. Find and fix her mistake.', 'She did not multiply the 2 by 10. 5x + 20 = 40, so 5x = 20 and x = 4.']] }
    ]
  });
})();
