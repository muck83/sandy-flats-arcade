/* Unit 3 Lesson 5.5 · Domain and range from a graph: interval notation, open and closed dots, infinity.
   The sweep tasks (hw-sweep.js): drag a line across the graph; the axis fills in where it touches, and each end shows
   what kind it is. Game id g78. */
(function () {
  var I = Infinity;
  function seg(a, b, e0, e1) { return { p: [a, b], ends: [e0, e1] }; }
  function curve(fn, from, to, e0, e1) { return { fn: fn, from: from, to: to, ends: [e0, e1] }; }
  var par = function (x) { return (x - 1) * (x - 1) - 3; };       // vertex (1, −3), opens up
  var cap = function (x) { return -(x - 2) * (x - 2) + 4; };      // vertex (2, 4), opens down
  var sq = function (x) { return x * x - 4; };

  SFA_HW({
    id: 'g78', unit: 3, lesson: '5.5', topic: 'Domain and range from a graph', title: 'The Sweeper', who: 'priya', fit: true,
    intro: ['Priya has built a scanner for the Sandy Flats lab. It sweeps a beam across any graph. Where the beam touches the graph, the axis lights up.',
      'Sweep left and right to find the *domain*, and up and down to find the *range*. Watch the ends closely: a closed dot, an open dot and an arrow each mean something different.'],
    goal: 'find the domain and range of a graph, and write them in interval notation with the right brackets',
    bigIdea: 'Closed dot: included, use [ ]. Open dot: not included, use ( ). An arrow goes on forever to ∞, and ∞ always gets ( ).',
    levels: [
      { name: 'Sweep the domain', learn: ['The *domain* is every x-value the graph uses. Read it left to right.', 'Closed dot ● = included → square bracket [ or ].', 'Open dot ○ = not included → round bracket ( or ).', 'Write the smaller number first: [−3, 2).'],
        tasks: [
          { k: 'sweep', mode: 'x', q: 'Drag the line left and right across the graph. Find both ends, then write the domain.', g: { range: [-6, 6] }, pieces: [seg([-3, 1], [2, 4], 'closed', 'closed')], ans: { a: -3, ac: true, b: 2, bc: true, at: [[-3, 1], [2, 4]] }, why: 'Both dots are closed, so both ends are included: *[−3, 2]*.' },
          { k: 'sweep', mode: 'x', q: 'Sweep across the graph. One end is different. Write the domain.', g: { range: [-6, 6] }, pieces: [seg([-4, -2], [3, 2], 'closed', 'open')], ans: { a: -4, ac: true, b: 3, bc: false, at: [[-4, -2], [3, 2]] }, why: 'Closed at x = −4, open at x = 3: *[−4, 3)*.' },
          { k: 'sweep', mode: 'x', q: 'This line goes down. The domain still reads left to right. Write it.', g: { range: [-6, 6] }, pieces: [seg([-2, 5], [4, -1], 'open', 'closed')], ans: { a: -2, ac: false, b: 4, bc: true, at: [[-2, 5], [4, -1]] }, why: 'Left end open at x = −2, right end closed at x = 4: *(−2, 4]*. Going down does not change left to right.' },
          { k: 'sweep', mode: 'x', q: 'Curves work the same way. Sweep it and write the domain.', g: { range: [-6, 6] }, pieces: [curve(sq, -2, 3, 'open', 'closed')], ans: { a: -2, ac: false, b: 3, bc: true, at: [[-2, 0], [3, 5]] }, why: 'Open at x = −2, closed at x = 3: *(−2, 3]*.' },
          { k: 'choice', q: 'A graph starts with a *closed* dot at x = −1 and ends with an *open* dot at x = 5. What is its domain?', opts: ['[−1, 5)', '(−1, 5]', '[−1, 5]', '(−1, 5)'], ans: 0, no: [null, 'You swapped them. The closed dot is at −1, so the square bracket goes there.', 'The dot at 5 is open: 5 is not included.', 'The dot at −1 is closed: −1 is included.'], why: 'Closed at −1 → [ ; open at 5 → ). *[−1, 5)*.' }
        ] },
      { name: 'Sweep the range', learn: ['The *range* is every y-value the graph uses. Read it bottom to top.', 'The lowest point of a curve can be the bottom of the range, even with no dot there.', 'Smaller number first, even when the graph goes down.'],
        tasks: [
          { k: 'sweep', mode: 'y', q: 'Now drag the line up and down. Find the bottom and the top, then write the range.', g: { range: [-6, 6] }, pieces: [seg([-3, 1], [2, 4], 'closed', 'closed')], ans: { a: 1, ac: true, b: 4, bc: true, at: [[-3, 1], [2, 4]] }, why: 'From y = 1 up to y = 4, both closed: *[1, 4]*.' },
          { k: 'sweep', mode: 'y', q: 'Sweep up and down. Write the range.', g: { range: [-6, 6] }, pieces: [seg([-4, -2], [3, 2], 'closed', 'open')], ans: { a: -2, ac: true, b: 2, bc: false, at: [[-4, -2], [3, 2]] }, why: 'Bottom y = −2 (closed), top y = 2 (open): *[−2, 2)*.' },
          { k: 'sweep', mode: 'y', q: 'This line goes down from left to right. Careful: the range still starts with the smaller number.', g: { range: [-6, 6] }, pieces: [seg([-2, 5], [4, -1], 'open', 'closed')], ans: { a: -1, ac: true, b: 5, bc: false, at: [[4, -1], [-2, 5]] }, why: 'Bottom y = −1 (closed dot), top y = 5 (open dot): *[−1, 5)*. Not (5, −1]: smaller first.' },
          { k: 'sweep', mode: 'y', q: 'Find the lowest point of this curve. Then write the range.', g: { range: [-6, 6] }, pieces: [curve(par, -1, 3, 'closed', 'closed')], ans: { a: -3, ac: true, b: 1, bc: true, at: [[1, -3], [-1, 1]] }, why: 'The lowest point (1, −3) is on the curve, so −3 is included. The top is y = 1 (closed dots): *[−3, 1]*.' },
          { k: 'choice', q: 'A curve\'s lowest point is (2, −3). It rises to an *open* dot at (5, 4). What is its range?', opts: ['[−3, 4)', '(−3, 4)', '[2, 5)', '[−3, 4]'], ans: 0, no: [null, 'The lowest point is on the curve, so −3 is included: [ .', 'That uses the x-values. The range uses y-values.', 'The dot at the top is open, so 4 is not included.'], why: 'Bottom −3 (included), top 4 (open dot): *[−3, 4)*.' }
        ] },
      { name: 'To infinity', learn: ['An *arrow* means the graph keeps going forever.', 'Going right or up forever: *∞*. Going left or down forever: *−∞*.', 'You can never reach ∞, so it can never be included: ∞ and −∞ *always* get a round bracket.'],
        tasks: [
          { k: 'sweep', mode: 'x', q: 'This graph has an arrow. Sweep all the way to the edge and see what happens. Write the domain.', g: { range: [-6, 6] }, pieces: [seg([-1, -2], [6, 5], 'closed', 'arrow')], ans: { a: -1, ac: true, b: I, bc: false, at: [[-1, -2], null] }, why: 'Closed at x = −1, and the arrow keeps going right forever: *[−1, ∞)*.' },
          { k: 'sweep', mode: 'x', q: 'Which way does this one go on forever? Write the domain.', g: { range: [-6, 6] }, pieces: [seg([-6, 4], [4, -1], 'arrow', 'open')], ans: { a: -I, ac: false, b: 4, bc: false, at: [null, [4, -1]] }, why: 'The arrow goes left forever (−∞), and the open dot at x = 4 is not included: *(−∞, 4)*.' },
          { k: 'sweep', mode: 'y', q: 'Sweep up and down. Where does it go on forever? Write the range.', g: { range: [-6, 6] }, pieces: [seg([-2.5, -6], [2, 3], 'arrow', 'open')], ans: { a: -I, ac: false, b: 3, bc: false, at: [null, [2, 3]] }, why: 'Down forever (−∞) up to an open dot at y = 3: *(−∞, 3)*.' },
          { k: 'sweep', mode: 'y', q: 'A parabola with arrows. Find the lowest point, then write the range.', g: { range: [-6, 6] }, pieces: [curve(par, -2, 4, 'arrow', 'arrow')], ans: { a: -3, ac: true, b: I, bc: false, at: [[1, -3], null] }, why: 'The vertex (1, −3) is the lowest point and it is on the graph. Both arrows go up forever: *[−3, ∞)*.' },
          { k: 'sweep', mode: 'x', q: 'Arrows at both ends. Sweep both ways. Write the domain.', g: { range: [-6, 6] }, pieces: [seg([-6, -2], [6, 4], 'arrow', 'arrow')], ans: { a: -I, ac: false, b: I, bc: false, at: [null, null] }, why: 'It goes on forever both ways, so every x works: *(−∞, ∞)*. That means all real numbers.' },
          { k: 'choice', q: 'Why does ∞ always get a round bracket?', opts: ['You can never reach infinity, so it can\'t be included.', 'Infinity is just a very big number, like 1000.', 'Square brackets are only for negative numbers.', 'Because the graph always has an open dot there.'], ans: 0, no: [null, 'Infinity is not a number at all. It means "keeps going, no end".', 'Square brackets can go with any number that is included, like [−3 or 5].', 'There is no dot at infinity: the graph has an arrow.'], why: '∞ means "never ends". There is no last value to include, so it always gets ( or ).' }
        ] },
      { name: 'Inequalities and intervals', learn: ['≤ or ≥ means included → [ ] and a closed dot.', '< or > means not included → ( ) and an open dot.', 'x > 3 has no top, so it goes to ∞: (3, ∞).', '−2 ≤ x < 5 → [−2, 5).'],
        tasks: [
          { k: 'interval', q: 'Write *−2 ≤ x < 5* in interval notation.', ans: { a: -2, ac: true, b: 5, bc: false }, why: '≤ at −2 → [ ; < at 5 → ). *[−2, 5)*.' },
          { k: 'interval', q: 'Write *x > 3* in interval notation.', ans: { a: 3, ac: false, b: I, bc: false }, why: '> means 3 is not included, and there is no top: *(3, ∞)*.' },
          { k: 'interval', q: 'Write the set on the number line in interval notation.', nl: { a: -I, ac: false, b: 1, bc: true, range: [-6, 6] }, ans: { a: -I, ac: false, b: 1, bc: true }, why: 'The arrow goes left forever, to a closed dot at 1: *(−∞, 1]*. That is x ≤ 1.' },
          { k: 'interval', q: 'Write the set on the number line in interval notation.', nl: { a: -3, ac: false, b: 2, bc: false, range: [-6, 6] }, ans: { a: -3, ac: false, b: 2, bc: false }, why: 'Open dots at both ends: *(−3, 2)*. That is −3 < x < 2.' },
          { k: 'choice', q: 'Which inequality means the same as *(−4, 1]*?', opts: ['−4 < x ≤ 1', '−4 ≤ x < 1', '−4 ≤ x ≤ 1', 'x < 1'], ans: 0, no: [null, 'The signs are swapped. ( at −4 means not included: <.', '( at −4 means −4 is not included, so it is <, not ≤.', 'That has no bottom. (−4, 1] starts at −4.'], why: '( at −4 → −4 < x ; ] at 1 → x ≤ 1. Together: *−4 < x ≤ 1*.' },
          { k: 'choice', q: 'Which interval means *x ≤ 0*?', opts: ['(−∞, 0]', '(−∞, 0)', '[0, ∞)', '[−∞, 0]'], ans: 0, no: [null, '≤ means 0 is included, so it needs ].', 'That is x ≥ 0: the numbers bigger than 0.', '−∞ can never be included: it needs (.'], why: 'Everything up to 0, with 0 included: *(−∞, 0]*.' }
        ] },
      { name: 'Boss: the full scan', boss: true, learn: ['Domain: sweep left to right. Range: sweep bottom to top.', 'An open dot and a closed dot at the same height: the closed one wins, the value is included.', 'Arrows → ∞ or −∞, always with ( ).'],
        tasks: [
          { k: 'sweep', mode: 'x', q: 'Sweep left and right. Write the domain.', g: { range: [-6, 6] }, pieces: [curve(cap, -1, 5, 'open', 'closed')], ans: { a: -1, ac: false, b: 5, bc: true, at: [[-1, -5], [5, -5]] }, why: 'Open at x = −1, closed at x = 5: *(−1, 5]*.' },
          { k: 'sweep', mode: 'y', q: 'The same curve. Now sweep up and down. Look closely at the bottom: there are two dots at the same height.', g: { range: [-6, 6] }, pieces: [curve(cap, -1, 5, 'open', 'closed')], ans: { a: -5, ac: true, b: 4, bc: true, at: [[5, -5], [2, 4]] }, why: 'The top is the vertex (2, 4), on the curve. At y = −5 one dot is open but the other is closed, so −5 is included: *[−5, 4]*.' },
          { k: 'sweep', mode: 'y', q: 'Sweep up and down. Write the range.', g: { range: [-6, 6] }, pieces: [seg([-2, 4], [3, -6], 'closed', 'arrow')], ans: { a: -I, ac: false, b: 4, bc: true, at: [null, [-2, 4]] }, why: 'Down forever (−∞) up to a closed dot at y = 4: *(−∞, 4]*.' },
          { k: 'interval', q: 'Write the set on the number line in interval notation.', nl: { a: 2, ac: true, b: I, bc: false, range: [-6, 6] }, ans: { a: 2, ac: true, b: I, bc: false }, why: 'Closed dot at 2, arrow to the right: *[2, ∞)*. That is x ≥ 2.' },
          { k: 'choice', q: 'A student wrote the domain as *[−2, ∞]*. What is the mistake?', opts: ['∞ needs a round bracket: [−2, ∞)', '−2 needs a round bracket: (−2, ∞]', 'The numbers are in the wrong order.', 'Nothing is wrong.'], ans: 0, no: [null, 'The bracket at −2 depends on the dot. The real problem is the other end.', '−2 is smaller than ∞, so the order is fine.', 'Look at the bracket next to ∞.'], why: 'You can never reach ∞, so it is never included: *[−2, ∞)*.' }
        ] }
    ]
  });
})();
