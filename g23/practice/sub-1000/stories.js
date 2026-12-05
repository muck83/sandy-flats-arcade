/* Practice to 100, sub-1000: Story problems, one step. 0-39: take-away stories with no breaking (Apple Tree Farm picked
   586 apples and sold 243); 40-79: take-away and compare stories (how many more? how much further?), mostly with breaking,
   sometimes across zeros; 80-100 (gold): also change-unknown (had 612, sold some, 345 left: how many sold? 612 − 345)
   and start-unknown (had some, sold 267, 345 left: how many at first? 345 + 267). Contexts from the AISR unit and around
   Riyadh: Apple Tree Farm, the desert rally, the camel market, Riyadh Season, the school library. Names from many
   backgrounds; no he or she. The equation is hidden (kind 'story-...'): choosing the operation is the work.
   Tags (the lesson's): op-confusion (added when it should subtract, or subtracted when it should add back), count-error
   (copied a number from the story, or no clear pattern), and the kit's subtraction slips.
   Whiteboard: a bar model (the whole split into the known part and the unknown part, or two bars to compare), then the
   calculation. */
(function () {
  var K = window.G23Sub1000, Tx = K.Tx;
  var STORY = {
    take: [
      function (n, m, a, b) { return 'Apple Tree Farm picked ' + a + ' apples on Monday. It sold ' + b + ' of them at the market. How many apples are left?'; },
      function (n, m, a, b) { return 'The camel market had ' + a + ' camels in the morning. ' + b + ' camels were sold. How many camels are still at the market?'; },
      function (n, m, a, b) { return 'A Riyadh Season show has ' + a + ' seats. ' + b + ' seats are taken. How many seats are empty?'; },
      function (n, m, a, b) { return 'The school library had ' + a + ' books on the shelves. Students borrowed ' + b + '. How many books are still on the shelves?'; },
      function (n, m, a, b) { return n + ' had ' + a + ' stickers and gave ' + b + ' to friends. How many stickers are left?'; },
      function (n, m, a, b) { return 'The desert rally camp had ' + a + ' bottles of water. The drivers drank ' + b + '. How many bottles are left?'; }
    ],
    compare: [
      function (n, m, a, b) { return 'Apple Tree Farm has ' + a + ' apple trees and ' + b + ' pear trees. How many more apple trees are there?'; },
      function (n, m, a, b) { return 'In the desert rally, ' + n + '’s team drove ' + a + ' km and ' + m + '’s team drove ' + b + ' km. How much further did ' + n + '’s team drive?'; },
      function (n, m, a, b) { return 'On Friday ' + a + ' people came to a Riyadh Season show. On Thursday ' + b + ' people came. How many more people came on Friday?'; },
      function (n, m, a, b) { return n + ' read ' + a + ' pages this month. ' + m + ' read ' + b + ' pages. How many fewer pages did ' + m + ' read?'; },
      function (n, m, a, b) { return 'The camel market sold ' + a + ' bags of feed and ' + b + ' water buckets. How many more bags of feed did it sell?'; }
    ],
    change: [
      function (n, m, a, b, c) { return 'Apple Tree Farm had ' + a + ' apples. It sold some. Now it has ' + c + ' apples. How many apples did it sell?'; },
      function (n, m, a, b, c) { return 'The school library had ' + a + ' books on the shelves. Some were borrowed. Now ' + c + ' books are on the shelves. How many books were borrowed?'; },
      function (n, m, a, b, c) { return 'The camel market had ' + a + ' camels. Some were sold. ' + c + ' camels are left. How many camels were sold?'; },
      function (n, m, a, b, c) { return n + ' had ' + a + ' stickers and gave some away. Now ' + n + ' has ' + c + '. How many stickers were given away?'; }
    ],
    start: [
      function (n, m, a, b, c) { return 'Apple Tree Farm had some apples. It sold ' + b + '. Now it has ' + c + ' apples left. How many apples were there at first?'; },
      function (n, m, a, b, c) { return 'Some cars started the desert rally. ' + b + ' cars stopped on the way. ' + c + ' cars reached the finish. How many cars started?'; },
      function (n, m, a, b, c) { return 'The school library had some books. Students borrowed ' + b + '. ' + c + ' books are still on the shelves. How many books were there at first?'; },
      function (n, m, a, b, c) { return 'A Riyadh Season show had some tickets. It sold ' + b + '. ' + c + ' tickets are left. How many tickets were there at first?'; }
    ]
  };
  function answer(type, a, b) { return type === 'start' ? a : type === 'change' ? b : a - b; }
  function pairFor(level, R) {
    var kind = level === 1 ? 'nobreak' : R() < 0.2 ? 'nobreak' : K.pickOne(['breakten', 'breakhundred', 'both', 'zero'], R), p;
    for (var g = 0; g < 40; g++) { p = K.pair(kind, R, 2); if (p.b >= 100 && p.a - p.b >= 100 && p.a !== 2 * p.b) return p; }
    return { a: 612, b: 267 };
  }
  function make(score, R, recent) {
    var level = K.level(score);
    var p = K.fresh(function (R) {
      var r = R(), type = level === 1 ? 'take' : level === 2 ? (r < 0.5 ? 'take' : 'compare') : r < 0.3 ? 'start' : r < 0.6 ? 'change' : r < 0.8 ? 'take' : 'compare';
      var n = pairFor(level, R); n.type = type; n.key = n.a + '-' + n.b + ':' + type; return n;
    }, R, recent);
    var a = p.a, b = p.b, c = a - b, type = p.type, ans = answer(type, a, b), i = Math.floor(R() * K.NAMES.length), j = (i + 1 + Math.floor(R() * (K.NAMES.length - 1))) % K.NAMES.length;
    var story = K.pickOne(STORY[type], R)(K.NAMES[i], K.NAMES[j], a, b, c);
    var shown = type === 'start' ? [b, c] : type === 'change' ? [a, c] : [a, b], x = a, y = type === 'change' ? c : b;
    var q = { key: p.key, whole: a, gone: b, left: c, type: type, kind: 'story-' + type, level: level, ans: ans, places: ['h', 't', 'o'], text: story, say: story, tools: ['line'] };
    q.a = type === 'start' ? c : a; q.b = b;
    q.check = function (v) { return v === ans; };
    q.detect = function (v) {
      if (v === ans) return null;
      if (type === 'start') {
        if (v === Math.abs(c - b)) return 'op-confusion';
        if (shown.indexOf(v) >= 0) return 'count-error';
        var d = Math.abs(v - ans);
        return d === 1 || d === 10 || d === 100 ? 'slip' : 'count-error';
      }
      if (v === x + y) return 'op-confusion';
      if (shown.indexOf(v) >= 0) return 'count-error';
      return K.detect(x, y, v);
    };
    q.tip = function (tag) {
      if (tag === 'op-confusion') return type === 'start' ? b + ' went away from the start, so there were more at first. Put the parts back together: ' + c + ' + ' + b + '.'
        : type === 'change' ? 'You added. Some went away, so the answer is less than ' + a + '. Work out ' + a + ' − ' + c + '.'
        : type === 'compare' ? 'You added. “How many more” means find the difference: ' + a + ' − ' + b + '.' : 'You added. Some went away, so there are fewer left. Take away: ' + a + ' − ' + b + '.';
      if (tag === 'count-error') return type === 'start' ? 'Put the two parts back together: ' + c + ' + ' + b + '.' : 'Use both numbers in the story to work it out: ' + x + ' − ' + y + '.';
      if (tag === 'slip' && type === 'start') return 'So close! Add again: ' + c + ' + ' + b + '.';
      return K.tip(tag, x, y);
    };
    if (type === 'start') q.explain = { steps: [b + ' went away and ' + c + ' are left.', 'At first there were both parts: ' + c + ' + ' + b + ' = ' + a + '.', 'So there were ' + a + ' at first.'], line: { start: c, to: a, hops: K.hopsOf(b, 1) } };
    else q.explain = { steps: [{ take: 'Some went away: ' + a + ' − ' + b + '.', compare: 'Find the difference: ' + a + ' − ' + b + '.', change: a + ' take away how many leaves ' + c + '? Work out ' + a + ' − ' + c + '.' }[type]].concat(K.colSteps(x, y).slice(0, -1),
      [type === 'change' ? 'So ' + b + ' went. Check: ' + a + ' − ' + b + ' = ' + c + '.' : type === 'compare' ? 'The difference is ' + c + '.' : 'So ' + c + ' are left.']), line: { start: x, to: x - y, hops: K.hopsOf(y) } };
    return q;
  }

  /* ---------- whiteboard: a bar model, then the calculation ---------- */
  var X0 = 60, W = 480;
  function split(part, whole) { return Math.max(X0 + 110, Math.min(X0 + W - 110, X0 + W * part / whole)); }
  function partsBoard(type, a, b) {
    var c = a - b, steps = [], top = 126, bot = 182, ly = 164;
    var summary = { take: 'Had ' + a + '. ' + b + ' went away. How many are left?', change: 'Had ' + a + '. Some went. ' + c + ' are left. How many went?', start: 'Had some. ' + b + ' went. ' + c + ' are left. How many at first?' }[type];
    steps.push({ say: 'Here is a story. ' + summary, ink: [Tx(300, 44, summary, 'small')] });
    var sx = split(b, a), whole = type === 'start' ? '?' : String(a);
    steps.push({ say: type === 'start' ? 'Draw a bar for how many there were at first. We don’t know that yet.' : 'Draw a bar for the ' + a + ' at the start. That is the whole.', ink: [K.rect(X0, top, W, bot - top), K.brace(X0, X0 + W, 108, true), Tx(300, 94, whole, type === 'start' ? 'small red' : 'lab')] });
    var goneL = type === 'change' ? '?' : String(b), leftL = type === 'take' ? '?' : String(c);
    steps.push({ say: { take: b + ' went away. The part that is left is what we want.', change: c + ' are left. The part that went is what we want.', start: b + ' went away and ' + c + ' are left. Those two parts make the whole.' }[type],
      ink: [{ t: 'line', x1: sx, y1: top, x2: sx, y2: bot }, Tx((X0 + sx) / 2, ly, goneL, goneL === '?' ? 'small red' : 'lab'), Tx((sx + X0 + W) / 2, ly, leftL, leftL === '?' ? 'small red' : 'lab'), Tx((X0 + sx) / 2, 212, 'went', 'small'), Tx((sx + X0 + W) / 2, 212, 'left', 'small')] });
    var calc = type === 'start' ? c + ' + ' + b + ' = ' + a : type === 'change' ? a + ' − ' + c + ' = ' + b : a + ' − ' + b + ' = ' + c;
    steps.push({ say: type === 'start' ? 'Put the parts together to find the whole: ' + c + ' plus ' + b + ' is ' + a + '.' : 'To find a part, take the other part away from the whole: ' + calc.replace('−', 'minus').replace('=', 'is') + '.', ink: [Tx(300, 272, calc, 'big')] });
    var fin = type === 'start' ? 'There were ' + a + ' at first.' : type === 'change' ? b + ' went away.' : c + ' are left.';
    steps.push({ say: 'The answer is ' + answer(type, a, b) + '. ' + fin, ink: [Tx(300, 326, fin, 'lab good'), K.rect(130, 232, 340, 56, 'ring')] });
    return steps;
  }
  function compareBoard(a, b, R) {
    var c = a - b, steps = [], xb = split(b, a), i = Math.floor(R() * K.NAMES.length), n = K.NAMES[i], m = K.NAMES[(i + 3) % K.NAMES.length];
    var summary = n + ' has ' + a + '. ' + m + ' has ' + b + '. How many more?';
    steps.push({ say: 'Here is a story. ' + summary, ink: [Tx(300, 44, summary, 'small')] });
    steps.push({ say: 'Draw a long bar for ' + n + '’s ' + a + '.', ink: [K.rect(X0, 76, W, 44), Tx(300, 108, n + ' ' + a, 'lab')] });
    steps.push({ say: 'Draw a shorter bar for ' + m + '’s ' + b + ', lined up at the left.', ink: [K.rect(X0, 136, xb - X0, 44), Tx((X0 + xb) / 2, 168, m + ' ' + b, 'lab')] });
    steps.push({ say: 'The gap at the end is how many more ' + n + ' has. That is what we want.', ink: [{ t: 'line', x1: xb, y1: 128, x2: xb, y2: 188, cls: 'axis' }, K.brace(xb, X0 + W, 196, false), Tx((xb + X0 + W) / 2, 228, '?', 'small red')] });
    steps.push({ say: 'Find the gap: take away. ' + a + ' minus ' + b + ' is ' + c + '. So ' + n + ' has ' + c + ' more.', ink: [Tx(300, 284, a + ' − ' + b + ' = ' + c, 'big good'), Tx(300, 328, n + ' has ' + c + ' more.', 'lab good')] });
    return steps;
  }
  function board(q, R) {
    var p; for (var g = 0; g < 60; g++) { p = pairFor(q.level, R); if (p.a !== q.whole || p.b !== q.gone) break; }
    var title = { take: 'a take-away story', compare: 'how many more?', change: 'how many went?', start: 'how many at first?' }[q.type];
    return { title: 'Bar model: ' + title, steps: q.type === 'compare' ? compareBoard(p.a, p.b, R) : partsBoard(q.type, p.a, p.b) };
  }
  function audit(q) {
    var a = q.whole, b = q.gone, c = q.left;
    if (a - b !== c || c < 1 || b < 100 || a > 999) return 'numbers';
    if (q.ans !== answer(q.type, a, b)) return 'answer';
    var expect = q.type === 'start' ? [b, c] : q.type === 'change' ? [a, c] : [a, b];
    var inText = (q.text.match(/\d+/g) || []).map(Number);
    if (inText.length !== 2 || inText.indexOf(expect[0]) < 0 || inText.indexOf(expect[1]) < 0) return 'story numbers ' + inText.join(',');
    if (inText.indexOf(q.ans) >= 0) return 'answer in the story';
    if (/\b(he|she|his|her|him)\b/i.test(q.text)) return 'he/she in the story';
    if (q.level === 1 && (q.type !== 'take' || K.needsBreak(a, b))) return 'level 1 should be take away, no break';
    if (q.level === 2 && q.type !== 'take' && q.type !== 'compare') return 'level 2 type';
    return '';
  }
  G23Practice.register({ id: 's1k-stories', make: make, board: board, boardAudit: K.boardAudit, audit: audit, lineMax: 1000, jumps: [100, 10, 1] });
})();
