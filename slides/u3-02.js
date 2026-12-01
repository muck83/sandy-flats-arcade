/* Unit 3 Lesson 2 · Function Machines. Follows print/u3-02.html. Game: Cut the Wire. */
(function () {
  function m(s) { return '<span class="math">' + s + '</span>'; }
  // a small x / y table
  function tb(xs, ys, bad) { return '<table><tr><td>x</td>' + xs.map(function (v, i) { return '<td' + (bad && bad.indexOf(i) >= 0 ? ' class="bad"' : '') + '>' + v + '</td>'; }).join('') + '</tr><tr><td>y</td>' + ys.map(function (v) { return '<td>' + v + '</td>'; }).join('') + '</tr></table>'; }
  // a mapping diagram: inputs on the left, outputs on the right, arrows [[i, j], …]
  function mp(ins, outs, arrows, o) {
    o = o || {}; var w = o.w || 300, h = o.h || 40 + 44 * Math.max(ins.length, outs.length), ink = o.ink || '#1b1f23', col = o.col || '#0e6b70', fs = o.fs || 26;
    function y(i, n) { return h / 2 + (i - (n - 1) / 2) * 44; }
    var s = '<svg width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '"><defs><marker id="ah' + w + h + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="' + col + '"/></marker></defs>';
    s += '<ellipse cx="' + w * 0.18 + '" cy="' + h / 2 + '" rx="' + w * 0.13 + '" ry="' + (h / 2 - 4) + '" fill="none" stroke="' + ink + '" stroke-width="3"/><ellipse cx="' + w * 0.82 + '" cy="' + h / 2 + '" rx="' + w * 0.13 + '" ry="' + (h / 2 - 4) + '" fill="none" stroke="' + ink + '" stroke-width="3"/>';
    ins.forEach(function (v, i) { s += '<text x="' + w * 0.18 + '" y="' + (y(i, ins.length) + fs / 3) + '" text-anchor="middle" font-size="' + fs + '" font-weight="700" fill="' + ink + '">' + v + '</text>'; });
    outs.forEach(function (v, i) { s += '<text x="' + w * 0.82 + '" y="' + (y(i, outs.length) + fs / 3) + '" text-anchor="middle" font-size="' + fs + '" font-weight="700" fill="' + ink + '">' + v + '</text>'; });
    arrows.forEach(function (a) { s += '<line x1="' + (w * 0.18 + 22) + '" y1="' + y(a[0], ins.length) + '" x2="' + (w * 0.82 - 24) + '" y2="' + y(a[1], outs.length) + '" stroke="' + col + '" stroke-width="3.5" marker-end="url(#ah' + w + h + ')"/>'; });
    return s + '</svg>';
  }
  var machine = '<div style="display:flex;align-items:center;gap:14px;font:800 30px var(--head)"><span>in</span><span style="font-size:40px">→</span><div style="background:#0e6b70;color:#fff;border-radius:16px;padding:22px 20px;text-align:center;line-height:1.2">× 2<br>then + 1</div><span style="font-size:40px">→</span><span>out</span></div>';
  var bigTable = '<table class="moves" style="width:auto;font-size:34px"><tr><th>x</th><th>y</th></tr><tr><td>1</td><td>3</td></tr><tr><td>2</td><td>5</td></tr><tr><td>3</td><td>7</td></tr></table>';

  SFA_DECK({
    id: 'u3-02', unit: 3, n: 2, kick: 'Unit 3 · Lesson 2', title: 'Function Machines',
    ican: 'decide if a rule is a function: each input gives exactly one output.',
    slides: [
      { t: 'title', art: ['one', 'marcus', 'priya'], say: 'Students need the Lesson 2 notes (print/u3-02.html), a mini whiteboard, and scissors for the card sort.' },

      { t: 'hook', head: 'The snack machine', q: 'You press <b>B1</b> and get chips. The next day you press <b>B1</b> again… and get laban.<br><br>What is wrong with this machine?',
        a: 'One button should always give the same snack. If one button can give two different things, you can’t predict what you get. That is the idea of a <b>function</b>: one input, exactly one output.', say: 'Take a few answers. Push for "you can’t predict it".' },

      { t: 'notes', head: 'What is a function?', items: [
        'A [[function]] is a rule that gives each [[input]] exactly [[one]] [[output]].',
        'Different inputs can give the [[same]] output. That is still a function.',
        'If one input gives [[two]] different outputs, it is [[not]] a function.',
        'We can show a function as a machine, a [[table]], a mapping [[diagram]], or a set of ordered [[pairs]].'] },

      { t: 'picture', kick: 'One function, four ways', head: 'Rule: times 2, then add 1', panels: [
        { html: machine, cap: '<b>Machine</b>' }, { html: bigTable, cap: '<b>Table</b>' },
        { html: mp([1, 2, 3], [3, 5, 7], [[0, 0], [1, 1], [2, 2]], { w: 300 }), cap: '<b>Mapping diagram</b>' },
        { html: '<div style="font:800 40px var(--head);line-height:1.5">(1, 3)<br>(2, 5)<br>(3, 7)</div>', cap: '<b>Ordered pairs</b>(input, output)' }] },

      { t: 'example', head: 'Is this set of pairs a function?', prob: m('(1, 4), (2, 6), (3, 8), (1, 9)'),
        rows: [['1. List the inputs (first numbers)', '1, 2, 3, 1'], ['2. Look for a repeated input', 'Input 1 appears twice.'], ['3. Check its outputs', '1 goes to 4 and to 9: two outputs.'], ['4. Decide and give the reason', 'Not a function: input 1 has two outputs.']],
        graph: null, hint: 'A repeated <b>input</b> is the only thing to hunt for. A repeated <b>output</b> is fine.' },

      { t: 'quick', head: 'Your turn: function or not? Say why.', items: [
        { l: 'a)', q: m('(2, 5), (3, 5), (4, 5)'), a: 'Yes: one output for each input.' },
        { l: 'b)', q: '<table class="moves" style="font-size:28px"><tr><td>x</td><td>1</td><td>2</td><td>2</td><td>3</td></tr><tr><td>y</td><td>0</td><td>4</td><td>5</td><td>6</td></tr></table>', a: 'No: 2 gives 4 and 5.' },
        { l: 'c)', q: mp([1, 2, 3], [5, 7], [[0, 0], [1, 0], [2, 1]], { w: 280 }), a: 'Yes: 1 arrow per input.' }] },

      { t: 'practice', tag: 'Practice 1', head: 'Function or not?', q: m('(4, 1), (5, 2), (6, 1), (7, 2)'),
        steps: ['Inputs: 4, 5, 6, 7', 'No input repeats.', 'Outputs 1 and 2 repeat. That is fine.', 'Yes, a function: each input has exactly one output.'] },
      { t: 'practice', tag: 'Practice 2', head: 'Function or not?', q: '<table class="moves" style="width:auto;font-size:38px"><tr><td>x</td><td>3</td><td>5</td><td>3</td><td>8</td></tr><tr><td>y</td><td>9</td><td>10</td><td>11</td><td>12</td></tr></table>',
        steps: ['Input 3 appears twice.', '3 → 9 and 3 → 11', 'Not a function: input 3 has two outputs.'] },
      { t: 'practice', tag: 'Practice 3', head: 'Turn it around', q: '<b>a)</b> Input: a word. Output: the number of letters in it.<br><b>b)</b> Turn it around. Input: a number. Output: a word with that many letters.',
        steps: ['a) Every word has one letter count: “cat” → 3. Yes, a function.', 'Two words can share a count (“cat” → 3, “dog” → 3). That is still fine.', 'b) 3 → “cat” and 3 → “dog”: one input, two outputs.', 'a) is a function. b) is not.'] },
      { t: 'practice', tag: 'Practice 4', head: 'Break the machine', q: 'Fill in the blank so the set is <b>not</b> a function:<br>' + m('(2, 7), (4, 9), ( __ , 1)'),
        steps: ['To break it, an input must repeat with a new output.', 'Use an input that is already there: 2 or 4.', m('(2, 1)') + ' or ' + m('(4, 1)') + ': that input now has two outputs.'] },

      { t: 'launch', head: 'The cafeteria snack machine', minutes: 25, sit: 'In the cafeteria snack machine, a button is the input and the snack is the output.',
        tasks: ['Button → snack: draw the arrows.', 'The machine breaks: B2 gives two snacks.', 'Turn it around: price → snack.', 'School IDs: ID → name, then name → ID.', 'Card sort: cut out the 10 cards.', 'Record your sort.'],
        check: ['Both piles have the same number of cards.', 'G and H are in different piles.', 'Each “Not” card has an input you can name.'], say: 'Hint: look for one input paired with two different outputs. Two inputs sharing an output is fine.' },

      { t: 'discover', head: 'What did you discover?', items: [
        'A rule is a function when every [[input]] has exactly [[one]] output.',
        'Many inputs can share the [[same]] output.',
        'To show it is not a function, find [[one]] input with [[two]] outputs.',
        'Turning a function around (output → input) can make it [[not a function]].'] },

      { t: 'gintro', name: 'Cut the Wire', tag: 'Four wires. One is safe.', rounds: 7, art: ['one', 'zero'],
        story: 'Someone has hidden a confetti bomb inside the cafeteria snack machine. Each wire is labelled with a rule. Solve the question, and tell One, our bomb tech, which wire to cut. Cut the wrong one and… well. Nobody likes laban in their hair.',
        say: 'The bomb shows a 60-second countdown. It never goes off on its own. Before the reveal, press the number the class chose to cut that wire.' },
      { t: 'round', tpl: 'wire', label: 'Wire 1', q: 'Cut the wire that is <b>not</b> a function.', opts: [m('(1, 2), (2, 4), (3, 6)'), m('(5, 1), (6, 1), (7, 1)'), m('(2, 3), (2, 8), (4, 1)'), m('(0, 0), (1, 1), (2, 4)')], ans: 2,
        why: 'Input <b>2</b> goes to 3 and to 8: one input, two outputs. (Yellow is fine: three inputs can share the output 1.)' },
      { t: 'round', tpl: 'wire', label: 'Wire 2', q: 'This time, cut the wire that <b>is</b> a function.', opts: [tb([1, 1, 2], [4, 5, 6]), tb([3, 4, 3], [0, 1, 2]), tb([5, 6, 7], [8, 8, 8]), tb([9, 9, 9], [1, 2, 3])], ans: 2,
        why: 'Inputs 5, 6 and 7 each have one output. They all share 8, and that is fine. Every other wire repeats an input.' },
      { t: 'round', tpl: 'wire', label: 'Wire 3', q: 'Cut the wire that is <b>not</b> a function.', opts: ['a student → their birthday', 'a number → that number doubled', 'a car → its plate number', 'a birthday → the students born on that day'], ans: 3,
        why: 'Two students can share a birthday, so one birthday can give <b>two</b> students. One input, two outputs.' },
      { t: 'round', tpl: 'wire', label: 'Wire 4', q: 'Cut the wire that is <b>not</b> a function.', opts: [mp([1, 2, 3], [4, 5, 6], [[0, 0], [1, 1], [2, 2]], { w: 220, h: 112, fs: 22 }), mp([1, 2, 3], [4], [[0, 0], [1, 0], [2, 0]], { w: 220, h: 112, fs: 22 }), mp([1, 2], [4, 5, 6], [[0, 0], [0, 1], [1, 2]], { w: 220, h: 112, fs: 22 }), mp([1, 2, 3], [4, 5, 6], [[0, 1], [1, 2], [2, 0]], { w: 220, h: 112, fs: 22 })], ans: 2,
        why: 'Count the arrows leaving each input. On the yellow wire, input 1 has <b>two</b> arrows. Every other input has exactly one.' },
      { t: 'round', tpl: 'wire', label: 'Wire 5', q: 'The machine rule is <b>× 3, then − 2</b>. Cut the wire that shows this machine.', opts: [m('(1, 1), (2, 4), (3, 7)'), m('(1, 5), (2, 8), (3, 11)'), m('(1, 1), (2, 3), (3, 5)'), m('(1, 3), (2, 6), (3, 9)')], ans: 0,
        why: '1 × 3 − 2 = <b>1</b>, 2 × 3 − 2 = <b>4</b>, 3 × 3 − 2 = <b>7</b>. Blue is × 3 + 2, yellow is × 2 − 1, green forgot the − 2.' },
      { t: 'round', tpl: 'wire', label: 'Wire 6', q: 'Which input breaks this machine?<br>' + m('(4, 7), (5, 9), (6, 7), (4, 2), (8, 1)'), opts: [m('4'), m('5'), m('6'), m('7')], ans: 0,
        why: 'Input <b>4</b> gives 7 and 2. Input 6 also gives 7, but sharing an output is fine. And 7 is an output, not an input.' },
      { t: 'round', tpl: 'wire', label: 'Wire 7 · last wire', q: 'Price → snack: 2 SAR → water, 3 SAR → juice, 3 SAR → laban, 4 SAR → chips. Which wire tells the truth?', opts: ['It is a function.', 'It is not a function, because 3 SAR gives two snacks.', 'It is not a function, because 2 SAR only gives one snack.', 'It is a function, because every snack has a price.'], ans: 1,
        why: 'The input is the price. <b>3 SAR</b> is paired with juice and laban, so one input has two outputs. (Snack → price <b>is</b> a function.)' },
      { t: 'gend', name: 'Bomb defused!', big: 'A function gives every input <b>exactly one</b> output. To prove something is <b>not</b> a function, name one input with two outputs. Shared outputs are fine.' },

      { t: 'exit', head: 'Exit question', qs: [
        ['Is ' + m('(1, 5), (2, 5), (3, 5)') + ' a function? Why?', 'Yes. Each input has one output. Sharing the output 5 is fine.'],
        ['x: 0, 1, 1, 2 · y: 3, 4, 5, 6. Is it a function? Which input breaks it?', 'No. Input 1 gives 4 and 5.'],
        ['Write a rule that is a function, but is <b>not</b> a function when you turn it around.', 'student → birthday (yes); birthday → students (no). Or car → plate; colour → cars.']] }
    ]
  });
})();
