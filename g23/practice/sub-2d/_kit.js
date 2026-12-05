/* Shared kit for the sub-2d Practice to 100 skills (g23/practice/sub-2d/*.js): numbers, story contexts, the misconception
   tags of the sub-2d lesson (so practice slips and lesson evidence speak the same language), tips, worked steps and the
   whiteboard sketches (sticks and dots, number-line jumps). Exposed as window.G23Sub2d. Our own questions: no IXL wording. */
(function () {
  function tens(n) { return Math.floor(n / 10); }
  function ones(n) { return n % 10; }
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function needsBreak(a, b) { return ones(a) < ones(b); }

  // a pair (a, b) for a level; a - b stays from 1 to 99
  function pair(kind, R) {
    var a, b;
    for (var g = 0; g < 200; g++) {
      if (kind === 'tens') { a = ri(4, 9, R) * 10; b = ri(1, tens(a) - 1, R) * 10; }
      else if (kind === 'nobreak') { a = ri(35, 99, R); b = ri(1, tens(a) - 1, R) * 10 + ri(0, ones(a), R); if (b < 11) continue; }
      else if (kind === 'break') { a = ri(31, 98, R); if (ones(a) === 9) continue; b = ri(1, tens(a) - 1, R) * 10 + ri(ones(a) + 1, 9, R); }
      else if (kind === 'zero') { a = ri(4, 9, R) * 10; b = ri(1, tens(a) - 1, R) * 10 + ri(1, 9, R); }
      if (a - b >= 1 && b >= 10) return { a: a, b: b };
    }
    return { a: 52, b: 27 };
  }

  var STORIES = [
    function (a, b) { return 'The Riyadh Metro train had ' + a + ' people on it. At the next station ' + b + ' people got off. How many people are still on the train?'; },
    function (a, b) { return 'A date farm packed ' + a + ' boxes of dates. It sold ' + b + ' boxes at the souq. How many boxes are left?'; },
    function (a, b) { return 'Our class needs ' + a + ' stamps for a reward. We have ' + b + ' stamps. How many more stamps do we need?'; },
    function (a, b) { return 'On Sports Day ' + a + ' children ran the race. ' + b + ' of them were in Grade 2. How many runners were not in Grade 2?'; },
    function (a, b) { return 'A juice stall had ' + a + ' cups. It used ' + b + ' cups this morning. How many cups does it have now?'; },
    function (a, b) { return 'Lina read ' + a + ' pages of her book. Omar read ' + b + ' pages. How many more pages did Lina read?'; }
  ];

  // the misconception a wrong answer points to (same tags as the sub-2d lesson)
  function detect(a, b, v) {
    var ans = a - b, tb = tens(b) * 10, ob = ones(b);
    if (v === ans) return null;
    if (v === a + b) return 'op-confusion';
    if (needsBreak(a, b)) {
      var sfl = Math.abs(tens(a) - tens(b)) * 10 + Math.abs(ones(a) - ones(b));
      if (v === sfl) return ones(a) === 0 ? 'across-zero' : 'smaller-from-larger';
      if (v === (tens(a) - tens(b)) * 10 || v === ans + 10) return ones(a) === 0 ? 'across-zero' : 'no-break';
    }
    if (tb && ob && (v === a - tb + ob || v === a + tb - ob)) return 'wrong-way';
    if (v === ans + 1) return 'count-start';
    if (v === ans - 1 || Math.abs(v - ans) === 10) return 'slip';
    return 'count-error';
  }

  function tip(tag, a, b) {
    var oa = ones(a), ob = ones(b);
    return {
      'op-confusion': 'You added. “Take away”, “left” and “how many more” mean subtract here.',
      'smaller-from-larger': 'In the ones you took ' + oa + ' from ' + ob + '. But it is ' + oa + ' take away ' + ob + ', and ' + oa + ' is too small. Break a ten first: then you have ' + (oa + 10) + ' ones.',
      'across-zero': 'There are 0 ones, so there is nothing to take ' + ob + ' from. Break a ten: 10 ones, take away ' + ob + '.',
      'no-break': 'When you break a ten, the tens go down by one. Remember to take it off the tens.',
      'wrong-way': 'Both jumps go back when you subtract. Take away the tens, then take away the ones.',
      'count-start': 'When you count back, don’t count the number you start on. The first jump lands one before it.',
      'slip': 'So close! Check each jump again.',
      'count-error': 'Try the jumps on the number line: take away the tens, then the ones.'
    }[tag] || '';
  }


  /* ---------- whiteboard: a worked example on a similar question (never the student's own numbers) ---------- */
  function onePos(k) { return { x: 352 + (k % 5) * 30, y: 118 + Math.floor(k / 5) * 30 }; }
  function sketch(a, b) {
    var ta = tens(a), oa = ones(a), tb = tens(b), ob = ones(b), brk = oa < ob, steps = [], X = function (i) { return 72 + i * 30; };
    steps.push({ say: 'Let’s work out ' + a + ' − ' + b + ' together.', ink: [{ t: 'text', x: 300, y: 54, 'text-anchor': 'middle', cls: 'big', txt: a + ' − ' + b }] });
    var ink = [];
    for (var i = 0; i < ta; i++) ink.push({ t: 'line', x1: X(i), y1: 96, x2: X(i), y2: 214, cls: 'ten' });
    for (var k = 0; k < oa; k++) { var q = onePos(k); ink.push({ t: 'circle', cx: q.x, cy: q.y, r: 9, cls: 'one' }); }
    steps.push({ say: 'Draw ' + a + ': ' + ta + ' tens and ' + oa + (oa === 1 ? ' one.' : ' ones.'), ink: ink });
    var left = ta, ones2 = oa;
    if (brk) {
      ink = [{ t: 'line', x1: X(ta - 1) - 14, y1: 104, x2: X(ta - 1) + 14, y2: 206, cls: 'cross' }];
      for (k = oa; k < oa + 10; k++) { q = onePos(k); ink.push({ t: 'circle', cx: q.x, cy: q.y, r: 9, cls: 'one new' }); }
      steps.push({ say: (oa === 0 ? 'There are no ones, so we can’t take away ' + ob + '.' : 'We need to take away ' + ob + ' ones, but there are only ' + oa + '.') + ' Break a ten into 10 ones.', ink: ink });
      left = ta - 1; ones2 = oa + 10;
    }
    ink = [];
    for (k = ones2 - 1; k >= ones2 - ob; k--) { q = onePos(k); ink.push({ t: 'line', x1: q.x - 11, y1: q.y + 11, x2: q.x + 11, y2: q.y - 11, cls: 'cross' }); }
    if (ob) steps.push({ say: (brk ? 'Now there are ' + ones2 + ' ones. ' : '') + 'Take away ' + ob + (ob === 1 ? ' one.' : ' ones.'), ink: ink });
    ink = [];
    for (i = left - 1; i >= left - tb; i--) ink.push({ t: 'line', x1: X(i) - 14, y1: 104, x2: X(i) + 14, y2: 206, cls: 'cross' });
    steps.push({ say: 'Take away ' + tb + (tb === 1 ? ' ten.' : ' tens.'), ink: ink });
    var rt = left - tb, ro = ones2 - ob, ans = a - b;
    steps.push({ say: 'What is left? ' + rt + (rt === 1 ? ' ten' : ' tens') + ' and ' + ro + (ro === 1 ? ' one' : ' ones') + '. So ' + a + ' − ' + b + ' = ' + ans + '.',
      ink: [{ t: 'text', x: X(0) + (ta - 1) * 15, y: 246, 'text-anchor': 'middle', cls: 'lab good', txt: rt + (rt === 1 ? ' ten left' : ' tens left') },
        { t: 'text', x: 412, y: 246, 'text-anchor': 'middle', cls: 'lab good', txt: ro + (ro === 1 ? ' one left' : ' ones left') },
        { t: 'text', x: 300, y: 300, 'text-anchor': 'middle', cls: 'big good', txt: a + ' − ' + b + ' = ' + ans }, { t: 'rect', x: 170, y: 262, width: 260, height: 54, rx: 14, cls: 'ring' }] });
    return steps;
  }
  function jumps(from, to, lo, hi) {
    var X = function (n) { return 50 + (n - lo) / (hi - lo) * 500; }, Y = 205, dir = to < from ? -1 : 1, n = Math.abs(to - from), pos = from, out = [];
    for (var t = Math.floor(n / 10); t > 0; t--) { out.push({ a: pos, b: pos + dir * 10, lab: (dir < 0 ? '−' : '+') + 10 }); pos += dir * 10; }
    if (n % 10) out.push({ a: pos, b: to, lab: (dir < 0 ? '−' : '+') + (n % 10) });
    return out.map(function (j) { var x1 = X(j.a), x2 = X(j.b), h = Math.max(16, Math.abs(x2 - x1) * 0.45); return [{ t: 'path', d: 'M' + x1 + ' ' + Y + ' Q' + (x1 + x2) / 2 + ' ' + (Y - 2 * h) + ' ' + x2 + ' ' + Y, cls: dir < 0 ? 'hop back' : 'hop' }, { t: 'text', x: (x1 + x2) / 2, y: Y - h - 8, 'text-anchor': 'middle', cls: 'small' + (dir < 0 ? ' red' : ''), txt: j.lab }]; });
  }
  function lineSketch(a, b, missing) {
    var c = a - b, lo = Math.floor(c / 10) * 10 - 10, hi = Math.ceil(a / 10) * 10 + 10, X = function (n) { return 50 + (n - lo) / (hi - lo) * 500; }, steps = [], Y = 205;
    lo = Math.max(0, lo); hi = Math.min(100, hi);
    var eq = missing === 'b' ? a + ' − ? = ' + c : '? − ' + b + ' = ' + c;
    steps.push({ say: 'Let’s find the missing number in ' + eq.replace('?', 'what') + '.', ink: [{ t: 'text', x: 300, y: 54, 'text-anchor': 'middle', cls: 'big', txt: eq }] });
    var ink = [{ t: 'line', x1: 40, y1: Y, x2: 560, y2: Y, cls: 'axis' }];
    for (var k = lo; k <= hi; k += 10) { ink.push({ t: 'line', x1: X(k), y1: Y - 8, x2: X(k), y2: Y + 8, cls: 'axis' }); ink.push({ t: 'text', x: X(k), y: Y + 30, 'text-anchor': 'middle', cls: 'tick', txt: String(k) }); }
    var from = missing === 'b' ? a : c, to = missing === 'b' ? c : a;
    ink.push({ t: 'circle', cx: X(from), cy: Y, r: 7, cls: 'dotmark' }); ink.push({ t: 'text', x: X(from), y: Y + 56, 'text-anchor': 'middle', cls: 'lab', txt: 'start ' + from });
    steps.push({ say: missing === 'b' ? 'Draw a number line. Start at ' + a + '. We need to land on ' + c + '.' : 'Undo the take-away: start at ' + c + ' and add ' + b + ' back on.', ink: ink });
    var js = jumps(from, to, lo, hi), tensJ = js.filter(function (j) { return /10$/.test(j[1].txt); }), onesJ = js.filter(function (j) { return !/10$/.test(j[1].txt); });
    if (tensJ.length) steps.push({ say: (missing === 'b' ? 'Jump back' : 'Jump forward') + ' by tens: ' + tensJ.length + (tensJ.length === 1 ? ' ten.' : ' tens.'), ink: [].concat.apply([], tensJ) });
    if (onesJ.length) steps.push({ say: 'Then ' + onesJ[0][1].txt.slice(1) + ' ones to land on ' + to + '.', ink: [].concat.apply([], onesJ).concat([{ t: 'circle', cx: X(to), cy: Y, r: 7, cls: 'dotmark good' }]) });
    var ans = missing === 'b' ? b : a;
    steps.push({ say: missing === 'b' ? 'The jumps make ' + tensJ.length * 10 + ' and ' + (b % 10) + ': that is ' + b + '. So the missing number is ' + b + '.' : 'We landed on ' + a + '. So the missing number is ' + a + ': ' + a + ' − ' + b + ' = ' + c + '.',
      ink: [{ t: 'text', x: 300, y: 312, 'text-anchor': 'middle', cls: 'big good', txt: '? = ' + ans }] });
    return steps;
  }

  // a standard "a − b" question: answer, misconception reading, tip, worked steps and a whiteboard example on similar numbers
  function subQ(a, b, o) {
    o = o || {};
    var q = { key: o.key || a + '-' + b, a: a, b: b, ans: a - b, kind: o.kind || 'sub', base: o.base || (needsBreak(a, b) ? 'break' : 'nobreak'), level: o.level || 1 };
    q.eq = [a, '−', b, '=', '?'];
    q.text = o.text || 'What is ' + a + ' − ' + b + '?';
    q.say = o.say || (o.text || 'What is ' + a + ' minus ' + b + '?');
    q.check = function (v) { return v === q.ans; };
    q.detect = function (v) { return detect(a, b, v); };
    q.tip = function (tag) { return tip(tag, a, b); };
    var tb = tens(b) * 10, ob = ones(b), mid = a - tb;
    q.explain = o.explain || { steps: [a + ' − ' + tb + ' = ' + mid + '  (take away ' + tens(b) + (tens(b) === 1 ? ' ten' : ' tens') + ')'].concat(ob ? [mid + ' − ' + ob + ' = ' + q.ans + '  (take away ' + ob + (ob === 1 ? ' one' : ' ones') + ')'] : []).concat(['So ' + a + ' − ' + b + ' = ' + q.ans + '.']), line: { start: a, to: q.ans } };
    q.places = ['t', 'o']; q.tools = o.tools || ['blocks', 'line'];
    return q;
  }
  // pick a fresh pair: gen(R) -> {a, b}; tries until the key is not among the recent ones
  function fresh(gen, R, recent) { for (var g = 0; g < 80; g++) { var p = gen(R); if (p && recent.indexOf(p.a + '-' + p.b) < 0) return p; } return gen(R); }
  window.G23Sub2d = { tens: tens, ones: ones, ri: ri, needsBreak: needsBreak, pair: pair, STORIES: STORIES, detect: detect, tip: tip, onePos: onePos, sketch: sketch, jumps: jumps, lineSketch: lineSketch, subQ: subQ, fresh: fresh };
})();
