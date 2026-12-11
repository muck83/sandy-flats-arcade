/* Unit 4 Lesson 2 · One, None or Infinitely Many: solve by doing the same move to both sides of a balance; x = a number
   is one solution, a true statement (6 = 6) is infinitely many, a false one (1 = −3) is none. Follows print/u4-02.html.
   Balance slides do each move to the tiles on both pans; tilt slides try values of x and the scale tips unless the two
   sides are equal. Game: Zombie Checkpoint. */
(function () {
  function m(s) { return '<span class="math">' + s + '</span>'; }
  function eqc(s) { return '<div style="font:800 34px var(--head);padding:30px 10px;text-align:center">' + s + '</div>'; }

  SFA_DECK({
    id: 'u4-02', unit: 4, n: 2, kick: 'Unit 4 · Lesson 2', title: 'One, None or Infinitely Many',
    ican: 'solve an equation and tell if it has one solution, no solution or infinitely many.',
    slides: [
      { t: 'title', art: ['zero', 'one'], plan: ['Notes · 5 min', 'See it on the balance', 'Investigation · The Number Trick', 'Practice', 'Game: Zombie Checkpoint', 'Exit question'],
        say: 'Students need the Lesson 2 notes (print/u4-02.html) and a whiteboard. Homework: The Mind-Reading Machine (hw.html?g=u4-02): students solve on a balance of algebra tiles.' },

      { t: 'hook', head: 'Yousef can read your mind', kick: 'Think first', q: 'Think of a number. <b>Double it.</b> <b>Add 6.</b><br>Now <b>take away two times</b> your first number.<br>Yousef says: “You got 6!” How does he know?',
        a: 'It works for <b>every</b> number. With x for the number: ' + m('2x + 6 − 2x = 6') + '. The 2x and −2x cancel, so it is always 6 = 6.',
        say: 'Let everyone try it with their own number first. Then ask: is there a number where it fails?' },

      { t: 'notes', head: 'Three ways it can end', items: [
        'To solve, do the same [[move]] to both sides, so the equation stays [[balanced]].',
        'If you end with x = a number, there is [[one]] solution.',
        'If the x’s disappear and you get a true statement, like 6 = 6, there are [[infinitely many]] solutions. [[Every]] number works.',
        'If the x’s disappear and you get a false statement, like 1 = −3, there is [[no]] solution. No number works.'] },

      { t: 'balance', head: 'Keep it balanced', q: 'Each move happens to <b>both</b> pans. Watch the tiles.', eq: '3x + 5 = x + 13',
        moves: [['sub', 'x', 'Take one x off both sides'], ['sub', '5', 'Take 5 ones off both sides'], ['div', '2', 'Split both sides into 2 equal groups']],
        end: '<b>x = 4.</b> One x balances 4 ones. <b>One solution.</b> Check: 3(4) + 5 = 17 and 4 + 13 = 17 ✓',
        say: 'Before each click, ask: "What move? Why both sides?" On the ÷ 2 step, each pan splits into 2 rows and we keep one row.' },
      { t: 'tilt', head: 'Only one number balances it', q: 'Every x tile is the same number. Try some values.', eq: '3x + 5 = x + 13', xs: [2, 6, 4],
        end: 'Only <b>x = 4</b> makes both sides equal. Every other value tips the scale. <b>One solution.</b>',
        say: 'Ask students to predict which way the scale tips before each click.' },

      { t: 'balance', head: 'When the x tiles vanish (1)', q: 'The bags are brackets: 2 bags, each holding x + 3.', eq: '2x + 6 = 2(x + 3)',
        moves: [['open', null, 'Open the bags: 2(x + 3) is 2x + 6'], ['sub', '2x', 'Take 2x off both sides']],
        end: 'No x is left, and <b>6 = 6 is true</b>. It is true whatever x was: <b>infinitely many</b> solutions.' },
      { t: 'tilt', head: 'It always balances', eq: '2x + 6 = 2(x + 3)', xs: [0, 3, -2, 7],
        end: 'Every value balances, because both sides are the <b>same expression</b>. Every number works.' },

      { t: 'balance', head: 'When the x tiles vanish (2)', eq: '4x + 1 = 4x - 3',
        moves: [['sub', '4x', 'Take 4x off both sides']],
        end: 'No x is left, and <b>1 = −3 is false</b>. It is false whatever x was: <b>no solution</b>.' },
      { t: 'tilt', head: 'It never balances', eq: '4x + 1 = 4x - 3', xs: [0, 5, -3],
        end: 'The left side is <b>always 4 heavier</b>. No value of x can ever balance it.' },

      { t: 'example', head: 'Read what is left', prob: 'Simplify until you see one of these.', c1: 'What is left', c2: 'What it means',
        rows: [[m('x = 4'), '<b>One solution.</b> Only 4 works.'], [m('6 = 6') + ' (true)', '<b>Infinitely many.</b> Every number works.'], [m('1 = −3') + ' (false)', '<b>No solution.</b> No number works.'], [m('x = 0'), 'Careful: still <b>one solution</b>. Zero is a number.']],
        hint: 'Same number of x’s on both sides? Then it is “none” or “infinitely many”. Look at the numbers.' },

      { t: 'quick', head: 'Your turn: one, none or infinitely many?', cols: 3, items: [
        { l: 'a)', q: 'Solve ' + m('5x − 2 = 3x + 8') + '.', a: '2x − 2 = 8, 2x = 10, x = 5: one' },
        { l: 'b)', q: m('3(x + 2) = 3x + 6'), a: '3x + 6 = 3x + 6, so 6 = 6: infinitely many' },
        { l: 'c)', q: m('7x + 4 = 7x + 9'), a: 'Subtract 7x: 4 = 9, false: none' }] },

      { t: 'launch', minutes: 25, pages: '2 and 3', sit: 'At lunch, Yousef does his number trick. Then Lina asks: “Is a number plus 3 ever equal to the same number plus 5?”',
        tasks: ['Try the trick with three numbers.', 'Write the trick with algebra and simplify it.', 'Simplify the nine cards A to I until you see x = a number, a true statement or a false one.', 'Sort the cards: one, infinitely many, none.', 'Build your own equations of each kind.'],
        check: ['Each column of my sort has exactly three cards.', 'My one-solution answers are whole numbers.', 'My “none” equations have the same x part on both sides.'] },

      { t: 'discover', head: 'What did you discover?', items: [
        'x = a number means [[one]] solution.',
        'A true statement like 5 = 5 means [[infinitely many]] solutions.',
        'A false statement like 2 = 7 means [[no]] solution.',
        'I can predict “none” or “infinitely many” when both sides have the [[same]] number of x’s.'] },

      { t: 'practice', tag: 'Practice 1', head: 'Open the brackets first', q: 'Solve ' + m('2(3x − 1) = 6x + 5') + '.',
        steps: ['Open the brackets: ' + m('6x − 2 = 6x + 5'), 'Subtract 6x from both sides: ' + m('−2 = 5'), '−2 = 5 is false: <b>no solution</b>.'] },
      { t: 'practice', tag: 'Practice 2', head: 'Collect, then decide', q: 'Solve ' + m('4(x − 2) + 8 = 4x') + '.',
        steps: ['Open the brackets: ' + m('4x − 8 + 8 = 4x'), 'Collect like terms: ' + m('4x = 4x'), 'Subtract 4x: ' + m('0 = 0') + ', true.', '<b>Infinitely many</b> solutions. Not “x = 0”: there is no x left.'] },

      { t: 'gintro', name: 'Zombie Checkpoint', tag: 'Stop the zombie at the gate.', rounds: 4, art: ['zero', 'one'],
        story: 'Zombies are trying to get into the Sandy Flats arcade. Every traveller carries an equation in their passport. Simplify each one. The zombie is the one that does not belong.',
        commit: 'Commit: hold up 1, 2, 3 or 4 fingers for the traveller to stop.', say: 'Before the reveal, click the traveller most students chose.' },
      { t: 'round', tpl: 'zombie', label: 'Gate 1', sec: 75, q: 'Three passports have <b>one solution</b>. The zombie has <b>no solution</b>. Who do you stop?',
        opts: [eqc('2x + 7 = 15'), eqc('5x − 1 = 5x + 4'), eqc('4x + 3 = 2x + 11'), eqc('7 − x = x + 1')], ans: 1,
        why: 'Subtract 5x: −1 = 4, false. No number works. The others: x = 4, x = 4 and x = 3.' },
      { t: 'round', tpl: 'zombie', label: 'Gate 2', sec: 75, q: 'Three passports have <b>infinitely many</b> solutions. Stop the zombie.',
        opts: [eqc('3(x + 4) = 3x + 12'), eqc('6x + 2 − x = 5x + 2'), eqc('8x − 3x + 9 = 5x − 9'), eqc('4(x − 2) + 8 = 4x')], ans: 2,
        why: 'Collect: 5x + 9 = 5x − 9, so 9 = −9: false, no solution. The other three simplify to the same expression on both sides.' },
      { t: 'round', tpl: 'zombie', label: 'Gate 3', sec: 75, flip: true, q: 'Careful: three are zombies with <b>no</b> x left. Let in the only human: the one with <b>exactly one solution</b>.',
        opts: [eqc('2(x + 5) = 2x + 10'), eqc('7x = 3x'), eqc('x + 3 = x + 5'), eqc('9x − 4 = 9x − 4')], ans: 1,
        why: '7x = 3x gives 4x = 0, so x = 0. Zero is a number: one solution. The others end as 10 = 10, 3 = 5 and −4 = −4.' },
      { t: 'round', tpl: 'zombie', label: 'Gate 4 · the last one', sec: 90, q: 'Priya solved each one and wrote what is left. Who wrote the <b>wrong conclusion</b>?',
        opts: [{ t: '0 = 0, so infinitely many' }, { t: '3 = 8, so no solution' }, { t: '0 = 0, so x = 0' }, { t: 'x = −2, so one solution' }], ans: 2,
        why: '0 = 0 is a true statement with no x left: infinitely many solutions, not x = 0.' },
      { t: 'gend', name: 'Gate secured!', big: 'Do the same move to both sides. End with <b>x = a number</b>: one solution. The x’s vanish and it is <b>true</b>: infinitely many. The x’s vanish and it is <b>false</b>: no solution.' },

      { t: 'exit', head: 'Exit question', qs: [
        ['Solve ' + m('4x + 9 = x + 21') + '.', '3x + 9 = 21, 3x = 12, x = 4. One solution.'],
        ['How many solutions has ' + m('5(x + 1) = 5x + 3') + '? Show why.', '5x + 5 = 5x + 3, so 5 = 3: false. No solution.'],
        ['Write an equation with brackets that has infinitely many solutions. Explain.', 'For example 2(x + 4) = 2x + 8: both sides are the same expression, so every number works.']] }
    ]
  });
})();
