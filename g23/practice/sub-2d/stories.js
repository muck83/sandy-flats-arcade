/* Practice to 100, sub-2d: Story problems. 0-39: take-away stories with no ten to break (had 58, 23 got off, how many
   left?); 40-79: take-away and compare stories (how many more?), mostly breaking a ten; 80-100 (gold): also
   change-unknown (had 52, some went, 25 left: how many went? 52 − 25) and start-unknown (had some, 27 went, 25 left: how
   many at first? that is 25 + 27). Contexts: Riyadh Metro, date farm, souq, AISR Sports Day, class library, juice stall,
   camels. Tags: op-confusion (added when it should subtract), subtracted-start (subtracted when it should add back),
   copied-number, forgot-ten, the kit's subtraction slips, slip, count-error. Whiteboard: a bar model (the whole split
   into the known part and the unknown part), then the calculation. */
(function () {
  var K = window.G23Sub2d, ri = K.ri, tens = K.tens, ones = K.ones, needsBreak = K.needsBreak;
  function pick(gen, R, recent) { for (var g = 0; g < 80; g++) { var p = gen(R); if (p && recent.indexOf(p.key) < 0) return p; } return gen(R); }
  var NAMES = ['Lina', 'Omar', 'Sara', 'Yusuf', 'Maya', 'Arjun', 'Noor', 'Leo', 'Aisha', 'Kenji', 'Zara', 'Mateo', 'Fatima', 'Ivan', 'Priya', 'Sami', 'Hana', 'Diego', 'Amira', 'Ben', 'Chloe', 'Tariq'];
  // a = the whole, b = the part that went (or the smaller amount), c = what is left (or the difference)
  var STORY = {
    take: [
      function (n, m, a, b) { return 'The Riyadh Metro train had ' + a + ' people on it. ' + b + ' people got off. How many people are still on the train?'; },
      function (n, m, a, b) { return 'A date farm picked ' + a + ' baskets of dates. It sold ' + b + ' baskets at the souq. How many baskets are left?'; },
      function (n, m, a, b) { return n + ' had ' + a + ' stickers and gave ' + b + ' to friends. How many stickers are left?'; },
      function (n, m, a, b) { return 'The class library had ' + a + ' books on the shelf. Children borrowed ' + b + '. How many books are still on the shelf?'; },
      function (n, m, a, b) { return 'A juice stall made ' + a + ' cups of juice. It sold ' + b + ' cups. How many cups are left?'; },
      function (n, m, a, b) { return 'There were ' + a + ' camels at the water. ' + b + ' camels walked away. How many camels are still there?'; },
      function (n, m, a, b) { return 'On AISR Sports Day there were ' + a + ' water bottles. The runners drank ' + b + '. How many bottles are left?'; },
      function (n, m, a, b) { return 'A stall at the souq had ' + a + ' lanterns. It sold ' + b + '. How many lanterns are left?'; }
    ],
    compare: [
      function (n, m, a, b) { return n + ' has ' + a + ' stickers. ' + m + ' has ' + b + ' stickers. How many more stickers does ' + n + ' have?'; },
      function (n, m, a, b) { return 'On Sports Day the red team scored ' + a + ' points. The blue team scored ' + b + '. How many more points did the red team score?'; },
      function (n, m, a, b) { return n + ' read ' + a + ' pages. ' + m + ' read ' + b + ' pages. How many more pages did ' + n + ' read?'; },
      function (n, m, a, b) { return 'One date farm has ' + a + ' palm trees. Another has ' + b + '. How many more trees does the first farm have?'; },
      function (n, m, a, b) { return 'The juice stall sold ' + a + ' orange juices and ' + b + ' mango juices. How many more orange juices did it sell?'; },
      function (n, m, a, b) { return 'One metro train has ' + a + ' people. The next train has ' + b + '. How many fewer people are on the next train?'; }
    ],
    change: [
      function (n, m, a, b, c) { return n + ' had ' + a + ' marbles and gave some away. Now ' + n + ' has ' + c + '. How many marbles were given away?'; },
      function (n, m, a, b, c) { return 'The metro train had ' + a + ' people. Some got off. Now ' + c + ' people are on the train. How many got off?'; },
      function (n, m, a, b, c) { return 'The class library had ' + a + ' books. Some were borrowed. Now there are ' + c + '. How many books were borrowed?'; },
      function (n, m, a, b, c) { return 'A juice stall had ' + a + ' cups. It sold some. ' + c + ' cups are left. How many cups did it sell?'; },
      function (n, m, a, b, c) { return 'There were ' + a + ' camels at the water. Some walked away. ' + c + ' camels are still there. How many walked away?'; }
    ],
    start: [
      function (n, m, a, b, c) { return n + ' had some stickers and gave away ' + b + '. Now ' + n + ' has ' + c + '. How many stickers were there at first?'; },
      function (n, m, a, b, c) { return 'Some camels were at the water. ' + b + ' walked away. ' + c + ' camels are still there. How many camels were there at first?'; },
      function (n, m, a, b, c) { return 'A date farm had some boxes of dates. It sold ' + b + ' boxes at the souq. ' + c + ' boxes are left. How many boxes were there at first?'; },
      function (n, m, a, b, c) { return 'The metro train had some people on it. ' + b + ' got off. Now ' + c + ' people are on it. How many were on it at first?'; },
      function (n, m, a, b, c) { return 'The class library had some books. Children borrowed ' + b + '. ' + c + ' books are still there. How many books were there at first?'; }
    ]
  };
  function answer(type, a, b) { return type === 'start' ? a : type === 'change' ? b : a - b; }

  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 80 ? 2 : 3;
    var p = pick(function (R) {
      var r = R(), type = level === 1 ? 'take' : level === 2 ? (r < 0.5 ? 'take' : 'compare') : r < 0.35 ? 'start' : r < 0.7 ? 'change' : r < 0.85 ? 'take' : 'compare';
      var n = K.pair(level === 1 ? 'nobreak' : R() < 0.75 ? 'break' : 'nobreak', R); n.type = type; n.key = n.a + '-' + n.b + ':' + type; return n;
    }, R, recent);
    var a = p.a, b = p.b, c = a - b, type = p.type, ans = answer(type, a, b), i = Math.floor(R() * NAMES.length), j = (i + 1 + Math.floor(R() * (NAMES.length - 1))) % NAMES.length;
    var list = STORY[type], story = list[Math.floor(R() * list.length)](NAMES[i], NAMES[j], a, b, c);
    var shown = type === 'start' ? [b, c] : type === 'change' ? [a, c] : [a, b];
    // x − y is the subtraction that answers take, compare and change stories
    var x = a, y = type === 'change' ? c : b;
    var q = { key: p.key, whole: a, gone: b, left: c, type: type, kind: 'story-' + type, level: level, ans: ans, places: ['t', 'o'], text: story, say: story };
    q.a = type === 'start' ? c : a; q.b = b; q.tools = type === 'start' ? ['line'] : ['blocks', 'line'];
    q.check = function (v) { return v === ans; };
    q.detect = function (v) {
      if (v === ans) return null;
      if (type === 'start') {
        if (v === Math.abs(c - b)) return 'subtracted-start';
        if (shown.indexOf(v) >= 0) return 'copied-number';
        if (v === ans - 10 && ones(b) + ones(c) >= 10) return 'forgot-ten';
        if (Math.abs(v - ans) === 1 || Math.abs(v - ans) === 10) return 'slip';
        return 'count-error';
      }
      if (v === x + y) return 'op-confusion';
      if (shown.indexOf(v) >= 0) return 'copied-number';
      return K.detect(x, y, v);
    };
    q.tip = function (tag) {
      if (tag === 'op-confusion') return type === 'change' ? 'You added. Some went away, so the answer is less than ' + a + '. Work out ' + a + ' − ' + c + '.' : type === 'compare' ? 'You added. “How many more” means find the difference: ' + a + ' − ' + b + '.' : 'You added. Some went away, so there are fewer left. Take away: ' + a + ' − ' + b + '.';
      return {
        'subtracted-start': b + ' went away from the start, so there were more at first. Put them back together: ' + c + ' + ' + b + '.',
        'copied-number': 'That number is in the story already. Use the numbers to work out the answer.',
        'forgot-ten': 'The ones make ' + (ones(b) + ones(c)) + '. That is one more ten, so add it to the tens.',
        'slip': type === 'start' ? 'So close! Add again: ' + c + ' + ' + b + '.' : K.tip('slip', x, y),
        'count-error': type === 'start' ? 'Put the two parts back together: ' + c + ' + ' + b + '.' : K.tip('count-error', x, y)
      }[tag] || K.tip(tag, x, y);
    };
    var tb = tens(y) * 10, ob = ones(y), mid = x - tb;
    if (type === 'start') q.explain = { steps: [b + ' went away and ' + c + ' are left.', 'At first there were both parts: ' + c + ' + ' + b + '.', c + ' + ' + tb + ' = ' + (c + tb) + (ob ? ', then + ' + ob + ' = ' + a : '') + '.', 'So there were ' + a + ' at first.'], line: { start: c, to: a } };
    else q.explain = { steps: [{ take: 'Some went away: ' + a + ' − ' + b + '.', compare: 'Find the difference: ' + a + ' − ' + b + '.', change: a + ' take away how many leaves ' + c + '? Work out ' + a + ' − ' + c + '.' }[type],
      x + ' − ' + tb + ' = ' + mid + (ob ? ', then − ' + ob + ' = ' + (x - y) : '') + '.',
      type === 'change' ? 'So ' + b + ' went. Check: ' + a + ' − ' + b + ' = ' + c + '.' : type === 'compare' ? 'The difference is ' + c + '.' : 'So ' + c + ' are left.'], line: { start: x, to: x - y } };
    return q;
  }

  /* ---------- whiteboard: a bar model, then the calculation ---------- */
  function T(x, y, t, cls) { return { t: 'text', x: x, y: y, 'text-anchor': 'middle', cls: cls || 'big', txt: t }; }
  function brace(x1, x2, y, up) { var d = up ? -10 : 10; return { t: 'path', d: 'M' + x1 + ' ' + (y - d) + ' V' + y + ' H' + x2 + ' V' + (y - d), cls: 'axis' }; }
  var X0 = 60, W = 480;
  function split(part, whole) { return Math.max(X0 + 90, Math.min(X0 + W - 90, X0 + W * part / whole)); }
  function partsBoard(type, a, b) {
    var c = a - b, steps = [], top = 126, bot = 182, ly = 164;
    var summary = { take: 'Had ' + a + '. ' + b + ' went away. How many are left?', change: 'Had ' + a + '. Some went. ' + c + ' are left. How many went?', start: 'Had some. ' + b + ' went away. ' + c + ' are left. How many at first?' }[type];
    steps.push({ say: 'Here is a story. ' + summary, ink: [T(300, 44, summary, 'small')] });
    // the bar: first part is what went (b), second what is left (c)
    var sx = split(b, a), whole = type === 'start' ? '?' : String(a);
    steps.push({ say: type === 'start' ? 'Draw a bar for how many there were at first. We don’t know that yet.' : 'Draw a bar for the ' + a + ' at the start. That is the whole.', ink: [{ t: 'rect', x: X0, y: top, width: W, height: bot - top, rx: 6 }, brace(X0, X0 + W, 108, true), T(300, 94, whole, type === 'start' ? 'lab red' : 'lab')] });
    var goneL = type === 'change' ? '?' : String(b), leftL = type === 'take' ? '?' : String(c);
    steps.push({ say: { take: b + ' went away. The part that is left is what we want.', change: c + ' are left. The part that went is what we want.', start: b + ' went away and ' + c + ' are left. Those two parts make the whole.' }[type],
      ink: [{ t: 'line', x1: sx, y1: top, x2: sx, y2: bot }, T((X0 + sx) / 2, ly, goneL, goneL === '?' ? 'lab red' : 'lab'), T((sx + X0 + W) / 2, ly, leftL, leftL === '?' ? 'lab red' : 'lab'), T((X0 + sx) / 2, 212, 'went', 'small'), T((sx + X0 + W) / 2, 212, 'left', 'small')] });
    var calc = type === 'start' ? c + ' + ' + b + ' = ' + a : type === 'change' ? a + ' − ' + c + ' = ' + b : a + ' − ' + b + ' = ' + c;
    steps.push({ say: type === 'start' ? 'Put the parts together to find the whole: ' + c + ' plus ' + b + ' is ' + a + '.' : 'To find a part, take the other part away from the whole: ' + calc.replace('−', 'minus').replace('=', 'is') + '.', ink: [T(300, 272, calc, 'big')] });
    var fin = type === 'start' ? 'There were ' + a + ' at first.' : type === 'change' ? b + ' went away.' : c + ' are left.';
    steps.push({ say: 'So the missing number is ' + answer(type, a, b) + '. ' + fin, ink: [T(300, 322, fin, 'lab good'), { t: 'rect', x: 150, y: 232, width: 300, height: 54, rx: 14, cls: 'ring' }] });
    return steps;
  }
  function compareBoard(a, b, R) {
    var c = a - b, steps = [], xb = split(b, a), i = Math.floor(R() * NAMES.length), n = NAMES[i], m = NAMES[(i + 3) % NAMES.length];
    var summary = n + ' has ' + a + '. ' + m + ' has ' + b + '. How many more does ' + n + ' have?';
    steps.push({ say: 'Here is a story. ' + summary, ink: [T(300, 44, summary, 'small')] });
    steps.push({ say: 'Draw a long bar for ' + n + '’s ' + a + '.', ink: [{ t: 'rect', x: X0, y: 76, width: W, height: 44, rx: 6 }, T(300, 108, n + ' ' + a, 'lab')] });
    steps.push({ say: 'Draw a shorter bar for ' + m + '’s ' + b + ', lined up at the left.', ink: [{ t: 'rect', x: X0, y: 136, width: xb - X0, height: 44, rx: 6 }, T((X0 + xb) / 2, 168, m + ' ' + b, 'lab')] });
    steps.push({ say: 'The gap at the end is how many more ' + n + ' has. That is what we want.', ink: [{ t: 'line', x1: xb, y1: 128, x2: xb, y2: 188, cls: 'axis' }, brace(xb, X0 + W, 196, false), T((xb + X0 + W) / 2, 226, '?', 'lab red')] });
    steps.push({ say: 'Find the gap: take away. ' + a + ' minus ' + b + ' is ' + c + '. So ' + n + ' has ' + c + ' more.', ink: [T(300, 284, a + ' − ' + b + ' = ' + c, 'big good'), T(300, 326, n + ' has ' + c + ' more.', 'lab good')] });
    return steps;
  }
  function board(q, R) {
    var base = needsBreak(q.whole, q.gone) ? 'break' : 'nobreak', p;
    for (var g = 0; g < 60; g++) { p = K.pair(base, R); if (p.a !== q.whole || p.b !== q.gone) break; }
    var title = { take: 'Take-away story', compare: 'How many more?', change: 'How many went?', start: 'How many at first?' }[q.type];
    return { title: title + ': draw a bar', steps: q.type === 'compare' ? compareBoard(p.a, p.b, R) : partsBoard(q.type, p.a, p.b) };
  }
  function audit(q) {
    var a = q.whole, b = q.gone, c = q.left;
    if (a - b !== c || c < 1 || b < 10 || a > 99) return 'numbers';
    if (q.ans !== answer(q.type, a, b)) return 'answer';
    var expect = q.type === 'start' ? [b, c] : q.type === 'change' ? [a, c] : [a, b];
    var inText = (q.text.match(/\d+/g) || []).map(Number);
    if (inText.length !== 2 || inText.indexOf(expect[0]) < 0 || inText.indexOf(expect[1]) < 0) return 'story numbers ' + inText.join(',');
    if (inText.indexOf(q.ans) >= 0 && expect.indexOf(q.ans) < 0) return 'answer in the story';
    if (q.level === 1 && (q.type !== 'take' || needsBreak(a, b))) return 'level 1 should be take away, no break';
    if (q.level === 2 && q.type !== 'take' && q.type !== 'compare') return 'level 2 type';
    if (q.type === 'start' && q.tools.indexOf('blocks') >= 0) return 'blocks would show the answer';
    return '';
  }
  G23Practice.register({ id: 'sub2d-stories', make: make, board: board, audit: audit });
})();
