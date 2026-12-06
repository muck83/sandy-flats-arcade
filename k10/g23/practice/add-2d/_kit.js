/* Shared kit for the add-2d Practice to 100 skills (g23/practice/add-2d/*.js): numbers, story contexts (Riyadh, AISR
   and schools around the world, in our own words), the misconception tags of the add-2d lesson (forgot-regroup,
   concat-ones, op-confusion, count-error, plus the practice slips slip and count-start) so practice and lesson evidence
   speak the same language, tips, worked steps and the whiteboard sketches (sticks and dots, number-line jumps, bar
   models). Exposed as window.G23Add2d. All sums stay within 99 so they fit a two-place dial; concat-ones (47 + 35 ->
   712) can only be typed on a three-place dial, which the "Make a new ten" skill uses. No IXL wording. */
(function () {
  function tens(n) { return Math.floor(n / 10); }
  function ones(n) { return n % 10; }
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function makesTen(a, b) { return ones(a) + ones(b) >= 10; }
  function pl(n, w) { return n + ' ' + (n === 1 ? w : w + 's'); }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function keyOf(p) { return p.key || p.a + '-' + p.b; }
  // pick a fresh item: gen(R) -> {a, b, key?}; tries until its key is not among the recent ones
  function fresh(gen, R, recent) { var p = null; for (var g = 0; g < 80; g++) { p = gen(R); if (p && recent.indexOf(keyOf(p)) < 0) return p; } return p || gen(R); }

  // a pair (a, b) of a kind; a + b stays from 2 to 99
  function pair(kind, R) {
    var a, b;
    for (var g = 0; g < 400; g++) {
      if (kind === 'tens') { a = ri(1, 8, R) * 10; b = ri(1, 9 - tens(a), R) * 10; }
      else if (kind === 'tensany') { a = ri(11, 89, R); if (!ones(a)) continue; b = ri(1, 9 - tens(a), R) * 10; }
      else if (kind === 'ones') { a = ri(11, 94, R); b = ri(2, 9, R); if (makesTen(a, b)) continue; }
      else if (kind === 'onescross') { a = ri(12, 89, R); b = ri(2, 9, R); if (!ones(a) || !makesTen(a, b)) continue; }
      else if (kind === 'small-noregroup') { a = ri(11, 48, R); b = ri(11, 40, R); if (makesTen(a, b) || !ones(a) || !ones(b) || a + b > 69) continue; }
      else if (kind === 'noregroup') { a = ri(11, 88, R); b = ri(11, 88, R); if (makesTen(a, b)) continue; }
      else if (kind === 'small-regroup') { a = ri(12, 39, R); b = ri(12, 39, R); if (!makesTen(a, b) || a + b > 70) continue; }
      else if (kind === 'regroup') { a = ri(12, 88, R); b = ri(12, 88, R); if (!makesTen(a, b)) continue; }
      else return null;
      if (b >= 1 && a + b <= 99) return { a: a, b: b };
    }
    return { a: 47, b: 35 };
  }

  /* ---------- story contexts (our own wording) ---------- */
  // join: put together / add to (a + b); more: the bigger amount is unknown (a, then b more); start: the start is
  // unknown (b went away, a are left); fewer: "a is b fewer than ?". start and fewer are phrased so the answer is a + b
  var STORIES = {
    join: [
      function (a, b) { return 'A Riyadh Metro train has ' + a + ' people on it. At the next station ' + b + ' more people get on. How many people are on the train now?'; },
      function (a, b) { return 'A date farm near Riyadh picked ' + a + ' boxes of dates on Sunday and ' + b + ' boxes on Monday. How many boxes is that altogether?'; },
      function (a, b) { return 'The AISR library got ' + a + ' new books about animals and ' + b + ' new books about space. How many new books is that in all?'; },
      function (a, b) { return 'On AISR Sports Day, ' + a + ' children ran in the morning race and ' + b + ' children ran in the afternoon race. How many children ran altogether?'; },
      function (a, b) { return 'A school in Nairobi planted ' + a + ' trees last year and ' + b + ' trees this year. How many trees have they planted in all?'; },
      function (a, b) { return 'A juice stall at the souq sold ' + a + ' cups of orange juice and ' + b + ' cups of mango juice. How many cups did it sell altogether?'; },
      function (a, b) { return 'Our pen pals in Tokyo sent us ' + a + ' postcards. Then they sent ' + b + ' more. How many postcards do we have now?'; },
      function (a, b) { return 'Reem has a green ribbon ' + a + ' cm long and a white ribbon ' + b + ' cm long for National Day. How long are they together?'; }
    ],
    more: [
      function (a, b) { return 'Omar has ' + a + ' marbles. Lina has ' + b + ' more marbles than Omar. How many marbles does Lina have?'; },
      function (a, b) { return 'The blue team scored ' + a + ' points. The red team scored ' + b + ' more points than the blue team. How many points did the red team score?'; },
      function (a, b) { return 'Sara’s bean plant is ' + a + ' cm tall. Yusuf’s plant is ' + b + ' cm taller. How tall is Yusuf’s plant?'; },
      function (a, b) { return 'Grade 2 at AISR collected ' + a + ' cans for the food drive. Grade 3 collected ' + b + ' more cans than Grade 2. How many cans did Grade 3 collect?'; },
      function (a, b) { return 'A school in Lima has ' + a + ' children in its choir. A school in Cairo has ' + b + ' more children in its choir. How many children sing in the Cairo choir?'; }
    ],
    start: [
      function (a, b) { return 'Faisal had some stickers. He gave ' + b + ' stickers to his friends. Now he has ' + a + ' stickers. How many stickers did he have at the start?'; },
      function (a, b) { return 'Some people were on the Riyadh Metro train. At the station ' + b + ' people got off. Now ' + a + ' people are on the train. How many people were on the train before the station?'; },
      function (a, b) { return 'A fruit stall at the souq sold ' + b + ' oranges this morning. It has ' + a + ' oranges left. How many oranges did it have before?'; },
      function (a, b) { return 'The AISR art room had some paint pots. The Grade 2 classes used up ' + b + ' of them. Now there are ' + a + ' pots. How many paint pots were there before?'; }
    ],
    fewer: [
      function (a, b) { return 'Lina has ' + b + ' fewer shells than Omar. Lina has ' + a + ' shells. How many shells does Omar have?'; },
      function (a, b) { return 'Ali’s block tower is ' + b + ' blocks shorter than Huda’s tower. Ali’s tower has ' + a + ' blocks. How many blocks are in Huda’s tower?'; },
      function (a, b) { return 'A school in Oslo has ' + b + ' fewer bikes than a school in Riyadh. The Oslo school has ' + a + ' bikes. How many bikes does the Riyadh school have?'; }
    ]
  };
  // a short summary of a story for the whiteboard heading
  var SUMMARY = { join: function (a, b) { return a + ', then ' + b + ' more'; }, more: function (a, b) { return a + ', and ' + b + ' more than that'; }, start: function (a, b) { return b + ' went away, ' + a + ' are left'; }, fewer: function (a, b) { return a + ' is ' + b + ' fewer than ?'; } };

  /* ---------- misconceptions (the add-2d lesson's tags) ---------- */
  function detect(a, b, v, mode) {
    var ans = a + b, o = ones(a) + ones(b), t = tens(a) + tens(b);
    if (v === ans) return null;
    if (o > 9 && v === ans - 10) return 'forgot-regroup';
    if (o > 9 && v === +(String(t) + String(o))) return 'concat-ones';
    if (v === Math.abs(a - b)) return 'op-confusion';
    if (mode === 'count' && v === ans - 1) return 'count-start';
    if (Math.abs(v - ans) === 1 || Math.abs(v - ans) === 10) return 'slip';
    return 'count-error';
  }
  function tip(tag, a, b) {
    var o = ones(a) + ones(b);
    return {
      'forgot-regroup': 'The ones make ' + o + '. That is a new ten and ' + pl(o - 10, 'one') + '. Remember to add the new ten to the tens.',
      'concat-ones': 'The ones place can only show one digit. ' + o + ' ones is 1 ten and ' + pl(o - 10, 'one') + ', so the new ten moves over to the tens.',
      'op-confusion': 'You took away. Adding puts the numbers together, so the answer is bigger than both numbers.',
      'count-start': 'When you count on, don’t count the number you start on. For ' + a + ' + ' + b + ', the first number you say is ' + (a + 1) + '.',
      'slip': 'So close! Check the tens and the ones again.',
      'count-error': 'Add the tens, then add the ones. If the ones make 10 or more, make a new ten.'
    }[tag] || '';
  }

  /* ---------- worked steps ---------- */
  // jump the tens, then the ones (matches the number-line tool)
  function jumpSteps(a, b) {
    var tb = tens(b) * 10, ob = ones(b), mid = a + tb, out = [];
    if (tb) out.push(a + ' + ' + tb + ' = ' + mid + '  (add ' + pl(tens(b), 'ten') + ')');
    if (ob) out.push(mid + ' + ' + ob + ' = ' + (a + b) + '  (add ' + pl(ob, 'one') + ')');
    out.push('So ' + a + ' + ' + b + ' = ' + (a + b) + '.');
    return out;
  }
  // tens with tens, ones with ones, then trade
  function splitSteps(a, b) {
    var T = (tens(a) + tens(b)) * 10, o = ones(a) + ones(b), out = ['Tens: ' + tens(a) * 10 + ' + ' + tens(b) * 10 + ' = ' + T + '.', 'Ones: ' + ones(a) + ' + ' + ones(b) + ' = ' + o + '.'];
    if (o > 9) out.push(o + ' ones is 1 ten and ' + pl(o - 10, 'one') + ': ' + T + ' + ' + o + ' = ' + (a + b) + '.');
    else out.push(T + ' + ' + o + ' = ' + (a + b) + '.');
    return out;
  }

  // a standard "a + b" question (answer, misconception reading, tip, worked steps)
  function addQ(a, b, o) {
    o = o || {};
    var q = { key: o.key || a + '-' + b, a: a, b: b, ans: a + b, kind: o.kind || 'add', base: makesTen(a, b) ? 'regroup' : 'noregroup', level: o.level || 1 };
    q.eq = o.eq !== undefined ? o.eq : [a, '+', b, '=', '?'];
    q.text = o.text || 'What is ' + a + ' + ' + b + '?';
    q.say = o.say || (o.text || 'What is ' + a + ' plus ' + b + '?');
    q.check = function (v) { return v === q.ans; };
    q.detect = function (v) { return detect(a, b, v, o.mode); };
    q.tip = function (tag) { return tip(tag, a, b); };
    q.explain = o.explain || { steps: jumpSteps(a, b), line: { start: a, to: a + b } };
    q.places = o.places || ['t', 'o'];
    q.tools = o.tools || ['line'];
    return q;
  }

  /* ---------- whiteboard: worked examples on similar numbers (never the student's own) ---------- */
  function T(x, y, txt, cls, anchor) { return { t: 'text', x: x, y: y, 'text-anchor': anchor || 'middle', cls: cls || 'big', txt: String(txt) }; }
  // a centred label kept inside the board (for labels under points near the ends of a line)
  function TC(x, y, txt, cls) { var w = String(txt).length * (CH[cls] || 15) / 2 + 6; return T(Math.max(w, Math.min(600 - w, x)), y, txt, cls); }

  // sticks (tens) and dots (ones): draw a, draw b, put the ones together, trade ten ones for a new ten, count
  function sketch(a, b) {
    var ta = tens(a), oa = ones(a), tb = tens(b), ob = ones(b), o = oa + ob, t = ta + tb, ans = a + b, steps = [], ink, i, k;
    var SX = function (i) { return 50 + i * 28 + (i >= ta ? 16 : 0); }, NX = 50 + t * 28 + 32;
    var G = function (k) { return { x: 390 + (k % 5) * 32, y: 84 + Math.floor(k / 5) * 30 }; };
    var stick = function (x) { return { t: 'line', x1: x, y1: 70, x2: x, y2: 166, cls: 'ten' }; };
    steps.push({ say: 'Let’s work out ' + a + ' + ' + b + ' with tens and ones.', ink: [T(300, 46, a + ' + ' + b)] });
    ink = [];
    for (i = 0; i < ta; i++) ink.push(stick(SX(i)));
    for (k = 0; k < oa; k++) ink.push({ t: 'circle', cx: G(k).x, cy: G(k).y, r: 10, cls: 'one' });
    if (ta) ink.push(T((SX(0) + SX(ta - 1)) / 2, 194, a, 'small'));
    steps.push({ say: 'Draw ' + a + ': ' + pl(ta, 'ten') + ' and ' + pl(oa, 'one') + '.', ink: ink });
    ink = [];
    for (i = ta; i < t; i++) ink.push(stick(SX(i)));
    for (k = oa; k < o; k++) ink.push({ t: 'circle', cx: G(k).x, cy: G(k).y, r: 10, cls: 'one new' });
    if (tb) ink.push(T((SX(ta) + SX(t - 1)) / 2, 194, b, 'small'));
    steps.push({ say: 'Now draw ' + b + ': ' + pl(tb, 'ten') + ' and ' + pl(ob, 'one') + '. The ones go with the ones.', ink: ink });
    if (o) steps.push({ say: 'Put the ones together: ' + oa + ' + ' + ob + ' = ' + o + '.' + (o > 9 ? ' That is 10 or more!' : ' That is less than 10, so there is no new ten.'), ink: [T(454, 222, oa + ' + ' + ob + ' = ' + o, 'lab')] });
    var tt = t, ro = o;
    if (o > 9) {
      steps.push({ say: 'Circle 10 ones. 10 ones make 1 ten, so trade them for a new ten stick.', ink: [{ t: 'rect', x: 372, y: 66, width: 164, height: 62, rx: 12, cls: 'ring' }, { t: 'path', d: 'M372 97 Q' + (372 + NX) / 2 + ' 66 ' + (NX + 12) + ' 100', cls: 'hop' }, stick(NX), T(NX, 216, 'new ten', 'small')] });
      tt = t + 1; ro = o - 10;
    }
    steps.push({ say: 'Count: ' + pl(tt, 'ten') + ' and ' + pl(ro, 'one') + '. So ' + a + ' + ' + b + ' = ' + ans + '.',
      ink: [T(170, 258, pl(tt, 'ten'), 'lab good'), T(454, 258, pl(ro, 'one') + (o > 9 ? ' left' : ''), 'lab good'), { t: 'rect', x: 140, y: 280, width: 320, height: 54, rx: 14, cls: 'ring' }, T(300, 322, a + ' + ' + b + ' = ' + ans, 'big good')] });
    return steps;
  }

  // a number line with groups of jumps: { title, intro, start, groups: [{ hops, say, label?, labs? }], finalSay, finalTxt, unit?, target?, note? }
  // layout: title y 46, note y 96, jump labels above the line, line y 200, tick numbers y 226, start y 254, land y 278, answer y 326
  function lineBoard(o) {
    var pts = [o.start], x = o.start, Y = 200, steps = [], ink, k;
    o.groups.forEach(function (g) { g.hops.forEach(function (d) { x += d; pts.push(x); }); });
    if (o.target != null) pts.push(o.target);
    var end = x, mn = Math.min.apply(null, pts), mx = Math.max.apply(null, pts), lo, hi, step;
    if (o.unit) { lo = mn - 1; hi = mx + 1; while (hi - lo < 8) { if (hi < 100) hi++; else lo--; } step = 1; }
    else { lo = Math.floor(mn / 10) * 10; hi = Math.ceil(mx / 10) * 10; if (hi === lo) hi += 10; while (hi - lo < 30) { if (hi < 100) hi += 10; else lo -= 10; } step = 10; }
    lo = Math.max(0, lo);
    var X = function (n) { return 50 + (n - lo) / (hi - lo) * 500; };
    steps.push({ say: o.intro, ink: [T(300, 46, o.title)].concat(o.note ? [T(300, 96, o.note, 'lab')] : []) });
    ink = [{ t: 'line', x1: 40, y1: Y, x2: 560, y2: Y, cls: 'axis' }];
    var d = '';  // all the ticks as one pen stroke, so the line is drawn quickly
    for (k = lo; k <= hi; k += step) { var big = k % 10 === 0; d += 'M' + X(k) + ' ' + (Y - (big ? 9 : 5)) + ' L' + X(k) + ' ' + (Y + (big ? 9 : 5)) + ' '; }
    ink.push({ t: 'path', d: d.trim(), cls: 'axis' });
    for (k = lo; k <= hi; k += step) if (k % 10 === 0) ink.push(T(X(k), Y + 26, k, 'tick'));
    ink.push({ t: 'circle', cx: X(o.start), cy: Y, r: 7, cls: 'dotmark' }, TC(X(o.start), 254, 'start ' + o.start, 'small'));
    if (o.target != null) ink.push({ t: 'circle', cx: X(o.target), cy: Y, r: 7, cls: 'dotmark' }, TC(X(o.target), 278, 'land on ' + o.target, 'small'));
    steps.push({ say: o.lineSay || 'Draw a number line. Start at ' + o.start + '.', ink: ink });
    var pos = o.start;
    o.groups.forEach(function (g) {
      ink = []; var x0 = X(pos), top = Y;
      g.hops.forEach(function (d, j) {
        var x1 = X(pos), x2 = X(pos + d), h = Math.max(14, Math.min(56, Math.abs(x2 - x1) * 0.45)), back = d < 0;
        ink.push({ t: 'path', d: 'M' + x1 + ' ' + Y + ' Q' + (x1 + x2) / 2 + ' ' + (Y - 2 * h) + ' ' + x2 + ' ' + Y, cls: back ? 'hop back' : 'hop' });
        if (!g.label) ink.push(T((x1 + x2) / 2, Y - h - 8, g.labs ? g.labs[j] : (back ? '−' : '+') + Math.abs(d), 'small' + (back ? ' red' : '')));
        top = Math.min(top, Y - h); pos += d;
      });
      if (g.label) ink.push(T((x0 + X(pos)) / 2, top - 8, g.label, 'small' + (/^−/.test(g.label) ? ' red' : '')));
      steps.push({ say: g.say, ink: ink });
    });
    ink = [{ t: 'circle', cx: X(end), cy: Y, r: 8, cls: 'dotmark good' }];
    if (o.target == null) ink.push(TC(X(end), 278, 'land ' + end, 'small'));
    ink.push({ t: 'rect', x: 140, y: 286, width: 320, height: 50, rx: 14, cls: 'ring' }, T(300, 326, o.finalTxt, 'big good'));
    steps.push({ say: o.finalSay, ink: ink });
    return steps;
  }
  function tensHops(n, sg) { var h = []; for (var i = 0; i < Math.floor(n / 10); i++) h.push(10 * (sg || 1)); return h; }
  // tens, then ones, on a number line
  function jumpSketch(a, b) {
    var tb = tens(b), ob = ones(b), groups = [];
    if (tb) groups.push({ hops: tensHops(b), say: b + ' has ' + pl(tb, 'ten') + '. Jump ' + pl(tb, 'ten') + ': ' + a + ' to ' + (a + 10 * tb) + '.' });
    if (ob) groups.push({ hops: [ob], say: 'Then jump ' + pl(ob, 'one') + ': ' + (a + 10 * tb) + ' + ' + ob + ' = ' + (a + b) + '.' });
    return lineBoard({ title: a + ' + ' + b, intro: 'Let’s work out ' + a + ' + ' + b + ' on a number line.', start: a, groups: groups, finalSay: 'We land on ' + (a + b) + '. So ' + a + ' + ' + b + ' = ' + (a + b) + '.', finalTxt: a + ' + ' + b + ' = ' + (a + b) });
  }
  // count on in ones (to the next ten first when the ones cross it)
  function countOnSketch(a, b) {
    var ans = a + b, toTen = 10 - ones(a), groups = [], labs = function (from, n) { var l = []; for (var i = 1; i <= n; i++) l.push(String(from + i)); return l; }, h = function (n) { var x = []; for (var i = 0; i < n; i++) x.push(1); return x; };
    if (ones(a) && b > toTen) {
      groups.push({ hops: h(toTen), labs: labs(a, toTen), say: 'Count on to the next ten: ' + labs(a, toTen).join(', ') + '. That is ' + pl(toTen, 'jump') + '.' });
      groups.push({ hops: h(b - toTen), labs: labs(a + toTen, b - toTen), say: 'We need ' + b + ' jumps, so ' + (b - toTen) + ' more: ' + labs(a + toTen, b - toTen).join(', ') + '.' });
    } else groups.push({ hops: h(b), labs: labs(a, b), say: 'Count on ' + b + ', starting with the next number: ' + labs(a, b).join(', ') + '.' });
    return lineBoard({ title: a + ' + ' + b, intro: 'Let’s count on to work out ' + a + ' + ' + b + '.', start: a, unit: true, lineSay: 'Start at ' + a + '. We don’t count ' + a + ' itself.', groups: groups, finalSay: 'We land on ' + ans + '. So ' + a + ' + ' + b + ' = ' + ans + '.', finalTxt: a + ' + ' + b + ' = ' + ans });
  }
  // make the next ten first: 38 + 7 = 38 + 2 + 5; 48 + 25 = 48 + 2 + 23
  function makeTenSketch(a, b) {
    var br = 10 - ones(a), rest = b - br, nt = a + br, ans = a + b, groups = [{ hops: [br], say: a + ' needs ' + br + ' more to make ' + nt + '. Take ' + br + ' from ' + b + ' and jump to ' + nt + '.' }];
    if (rest >= 10) groups.push({ hops: tensHops(rest), say: rest + ' is left. Jump ' + pl(tens(rest), 'ten') + ': ' + nt + ' to ' + (nt + 10 * tens(rest)) + '.' });
    if (ones(rest)) groups.push({ hops: [ones(rest)], say: (rest >= 10 ? 'Then ' : rest + ' is left. Jump ') + pl(ones(rest), 'one') + (rest >= 10 ? ' more.' : '.') });
    return lineBoard({ title: a + ' + ' + b, note: '= ' + a + ' + ' + br + ' + ' + rest, intro: 'Let’s add ' + a + ' + ' + b + ' by making a ten first. ' + b + ' is ' + br + ' and ' + rest + '.', start: a, groups: groups, finalSay: 'We land on ' + ans + '. ' + a + ' + ' + br + ' + ' + rest + ' = ' + nt + ' + ' + rest + ' = ' + ans + '.', finalTxt: a + ' + ' + b + ' = ' + ans });
  }
  // add 9, 19, 29, 39: add the next ten, then take 1 back
  function nearSketch(a, b) {
    var up = b + 1, ans = a + b;
    return lineBoard({ title: a + ' + ' + b, note: b + ' is ' + up + ' − 1', intro: 'Let’s add ' + a + ' + ' + b + '. ' + b + ' is one less than ' + up + ', and ' + up + ' is easy to add.', start: a,
      groups: [{ hops: tensHops(up), say: 'Add ' + up + ': ' + pl(up / 10, 'jump') + ' of 10, from ' + a + ' to ' + (a + up) + '.' }, { hops: [-1], say: 'We added 1 too many, so take 1 back: ' + (a + up) + ' − 1 = ' + ans + '.' }],
      finalSay: 'We land on ' + ans + '. So ' + a + ' + ' + b + ' = ' + ans + '.', finalTxt: a + ' + ' + b + ' = ' + ans });
  }
  // a missing addend by counting up: which 'b' (a + ? = c) or 'a' (? + b = c, turned around to b + ? = c); eqTxt is the shown equation
  function missingSketch(a, b, which, eqTxt) {
    var c = a + b, from = which === 'a' ? b : a, gap = c - from, groups = [], pos = from;
    if (gap >= 10) { groups.push({ hops: tensHops(gap), say: 'Jump by tens while we stay at or before ' + c + ': ' + from + ' to ' + (from + 10 * tens(gap)) + '.' }); pos = from + 10 * tens(gap); }
    if (ones(gap)) groups.push({ hops: [ones(gap)], say: 'Then ' + pl(ones(gap), 'one') + ' to land on ' + c + '.' });
    var parts = tensHops(gap).concat(ones(gap) ? [ones(gap)] : []);
    return lineBoard({ title: eqTxt, intro: 'Let’s find the missing number in ' + eqTxt.replace('?', 'what') + '.', start: from, target: c,
      lineSay: which === 'a' ? 'Adding works in any order, so think ' + b + ' + ? = ' + c + '. Start at ' + b + ' and count up to ' + c + '.' : 'Start at ' + a + ' and count up to ' + c + '.',
      groups: groups, finalSay: (parts.length > 1 ? 'The jumps make ' + parts.join(' + ') + ' = ' + gap : 'That is a jump of ' + gap) + '. So the missing number is ' + gap + '.', finalTxt: '? = ' + gap });
  }
  // a bar model for a story type: join (two parts, whole unknown), more (two bars, the longer unknown), start (whole unknown)
  function barSketch(type, a, b, story) {
    var ans = a + b, steps = [], L = 70, W = 440, wa = Math.round(W * Math.max(0.28, Math.min(0.72, a / ans))), wb = W - wa;
    steps.push({ say: story, ink: [T(300, 46, SUMMARY[type](a, b), 'lab')] });
    if (type === 'more' || type === 'fewer') {
      steps.push({ say: type === 'more' ? 'Draw a bar for the smaller amount, ' + a + '. The other bar is the same, and ' + b + ' longer.' : 'Draw a bar for ' + a + '. It is ' + b + ' fewer, so the other bar is ' + b + ' longer.', ink: [{ t: 'rect', x: L, y: 70, width: wa, height: 44, rx: 4, cls: '' }, T(L + wa / 2, 102, a, 'lab'), { t: 'rect', x: L, y: 128, width: wa, height: 44, rx: 4, cls: '' }, T(L + wa / 2, 160, a, 'lab'), { t: 'rect', x: L + wa, y: 128, width: wb, height: 44, rx: 4, cls: '' }, T(L + wa + wb / 2, 160, type === 'more' ? b + ' more' : b, 'lab')] });
      steps.push({ say: 'The longer bar is ' + a + ' and ' + b + ' together, so we add.', ink: [{ t: 'path', d: 'M' + L + ' 182 L' + L + ' 192 L' + (L + W) + ' 192 L' + (L + W) + ' 182', cls: 'hop' }, T(300, 218, '?', 'lab')] });
    } else {
      steps.push({ say: type === 'join' ? 'Draw a bar with two parts: ' + a + ' and ' + b + '.' : 'Draw a bar for the start. It has two parts: the ' + a + ' left and the ' + b + ' that went away.', ink: [{ t: 'rect', x: L, y: 116, width: wa, height: 60, rx: 4, cls: '' }, T(L + wa / 2, 156, a + (type === 'start' ? ' left' : ''), 'lab'), { t: 'rect', x: L + wa, y: 116, width: wb, height: 60, rx: 4, cls: '' }, T(L + wa + wb / 2, 156, b + (type === 'start' ? ' gone' : ''), 'lab')] });
      steps.push({ say: 'We want the whole bar, so we add the parts.', ink: [{ t: 'path', d: 'M' + L + ' 106 L' + L + ' 96 L' + (L + W) + ' 96 L' + (L + W) + ' 106', cls: 'hop' }, T(300, 88, '? in all', 'small')] });
    }
    steps.push({ say: a + ' + ' + b + ': ' + jumpSteps(a, b).slice(0, -1).join(', then ').replace(/\s+\(.*?\)/g, '') + '.', ink: [T(300, 252, a + ' + ' + b + ' = ?', 'lab')] });  // (clear of the "?" under the bars at 218)
    steps.push({ say: 'So the answer is ' + ans + '.', ink: [{ t: 'rect', x: 140, y: 278, width: 320, height: 52, rx: 14, cls: 'ring' }, T(300, 320, a + ' + ' + b + ' = ' + ans, 'big good')] });
    return steps;
  }

  // every shape inside the 600 x 340 board (text width estimated from its size)
  var CH = { big: 23, lab: 14, small: 11, tick: 10 };
  function boardAudit(B) {
    var bad = '';
    B.steps.forEach(function (s, i) {
      if (!s.say || !s.ink) bad = bad || 'step ' + i + ' empty';
      s.ink.forEach(function (sh) {
        var xs = [sh.x, sh.x1, sh.x2, sh.cx].filter(function (v) { return v != null; }), ys = [sh.y, sh.y1, sh.y2, sh.cy].filter(function (v) { return v != null; });
        if (sh.t === 'rect') { xs.push(sh.x + sh.width); ys.push(sh.y + sh.height); }
        if (sh.t === 'text') { var c = (sh.cls || '').split(' ').map(function (k) { return CH[k]; }).filter(Boolean)[0] || 15, w = String(sh.txt).length * c, an = sh['text-anchor']; xs.push(an === 'end' ? sh.x - w : an === 'start' ? sh.x + w : sh.x - w / 2, an === 'end' ? sh.x : an === 'start' ? sh.x : sh.x + w / 2); ys.push(sh.y - c * 1.4); }
        if (xs.some(function (v) { return isNaN(v) || v < 0 || v > 600; }) || ys.some(function (v) { return isNaN(v) || v < 0 || v > 340; })) bad = bad || 'shape off the board in step ' + (i + 1) + ': ' + JSON.stringify(sh);
      });
    });
    if (B.steps.length < 3 || B.steps.length > 7) bad = bad || 'steps: ' + B.steps.length;
    return bad;
  }

  window.G23Add2d = { tens: tens, ones: ones, ri: ri, pl: pl, makesTen: makesTen, shuffle: shuffle, fresh: fresh, pair: pair, STORIES: STORIES, SUMMARY: SUMMARY, detect: detect, tip: tip,
    jumpSteps: jumpSteps, splitSteps: splitSteps, addQ: addQ, T: T, sketch: sketch, lineBoard: lineBoard, tensHops: tensHops, jumpSketch: jumpSketch, countOnSketch: countOnSketch,
    makeTenSketch: makeTenSketch, nearSketch: nearSketch, missingSketch: missingSketch, barSketch: barSketch, boardAudit: boardAudit };
})();
