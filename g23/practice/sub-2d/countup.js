/* Practice to 100, sub-2d: Count up to subtract. When the two numbers are close (61 − 58, 83 − 77, 50 − 46), start at the
   smaller number and count up to the larger one: 58 → 60 is 2, 60 → 61 is 1, so 61 − 58 = 3. Answers are 1 to 15.
   0-39: within a ten (57 − 52), or up to the next tens number (50 − 46); 40-79: across a ten (61 − 58, 83 − 77), some
   within a ten; 80-100: also "How far is it from 58 to 61?" and comparison stories, and gaps up to 15 that pass a ten
   and then jump a whole ten (61 − 47).
   Misconception tags: count-both (counted both end numbers, answer + 1), one-part (only counted to the ten, or only from
   it), smaller-from-larger (took the ones digits the wrong way round), op-confusion, ten-slip (± 10), slip, count-error.
   Whiteboard: a number line from the smaller number up to the larger, with a jump to the next ten, then the rest. */
(function () {
  var K = window.G23Sub2d, ri = K.ri, tens = K.tens, ones = K.ones;

  // kind: 'within' (same ten, or up to the next tens number), 'across' (one ten passed, gap up to 9), 'wide' (gap 10-15)
  function gen(kind, R) {
    for (var g = 0; g < 300; g++) {
      var b = ri(11, 95, R), a;
      if (kind === 'within') a = ones(b) === 0 ? 0 : R() < 0.3 ? tens(b) * 10 + 10 : tens(b) * 10 + ri(ones(b) + 1, 9, R);
      else if (kind === 'across') a = b + ri(2, 9, R);
      else a = b + ri(10, 15, R);
      if (!a || a > 99 || a - b < 2) continue;
      var crossed = tens(a) > tens(b) && ones(a) > 0;
      if (kind === 'within' && crossed) continue;
      if (kind === 'across' && (!crossed || ones(b) === 0)) continue;
      if (kind === 'wide' && (ones(b) === 0 || ones(a) === 0)) continue;
      return { a: a, b: b };
    }
    return kind === 'within' ? { a: 50, b: 46 } : kind === 'across' ? { a: 61, b: 58 } : { a: 61, b: 47 };
  }
  function freshPair(kind, R, recent) {
    for (var g = 0; g < 80; g++) { var p = gen(kind, R), k = p.a + '-' + p.b; if (!recent.some(function (r) { return String(r).split('|')[0] === k; })) return p; }
    return gen(kind, R);
  }
  // the parts of the count up: to the next ten, whole tens, then the rest
  function parts(b, a) {
    var out = [], pos = b, nt = tens(b) * 10 + 10;
    if (ones(b) && nt <= a) { out.push({ from: pos, to: nt }); pos = nt; }
    while (pos + 10 <= a) { out.push({ from: pos, to: pos + 10 }); pos += 10; }
    if (pos < a) out.push({ from: pos, to: a });
    return out;
  }

  function detect(a, b, v) {
    var ans = a - b, nt = tens(b) * 10 + 10, crossed = tens(a) > tens(b) && ones(a) > 0 && ones(b) > 0;
    if (v === ans) return null;
    if (v === a + b) return 'op-confusion';
    if (crossed && (v === nt - b || v === a - tens(a) * 10)) return 'one-part';
    if (v === ans + 1) return 'count-both';
    if (crossed && (v === Math.abs(ones(a) - ones(b)) || v === (tens(a) - tens(b)) * 10 + Math.abs(ones(a) - ones(b)))) return 'smaller-from-larger';
    if (Math.abs(v - ans) === 10) return 'ten-slip';
    if (v === ans - 1) return 'slip';
    return 'count-error';
  }
  function tip(tag, a, b) {
    var nt = tens(b) * 10 + 10, T = tens(a) * 10;
    return {
      'op-confusion': 'The numbers are close, so the answer is small. Count up from ' + b + ' to ' + a + '.',
      'one-part': 'Count both parts: ' + b + ' up to ' + nt + ' is ' + (nt - b) + ', and ' + T + ' up to ' + a + ' is ' + (a - T) + '. Add them together.',
      'count-both': 'Count the jumps, not the numbers. Don’t count ' + b + ': your first jump lands on ' + (b + 1) + '.',
      'smaller-from-larger': 'Taking the digits apart doesn’t work here. Count up from ' + b + ' to ' + nt + ', then on to ' + a + '.',
      'ten-slip': 'The numbers are close together. Count the small jumps from ' + b + ' to ' + a + '.',
      'slip': 'So close! Count the jumps from ' + b + ' to ' + a + ' again.',
      'count-error': 'Start at ' + b + '. Count up to the next ten, then on to ' + a + '. Add the jumps.'
    }[tag] || '';
  }

  var COMPARE = [
    function (a, b) { return 'Reem has ' + a + ' beads. Dana has ' + b + ' beads. How many more beads does Reem have?'; },
    function (a, b) { return 'The red team scored ' + a + ' points and the blue team scored ' + b + '. How many more points did the red team score?'; },
    function (a, b) { return 'A falcon flew ' + a + ' metres. A pigeon flew ' + b + ' metres. How much further did the falcon fly?'; },
    function (a, b) { return 'Grade 3 picked ' + a + ' dates and Grade 2 picked ' + b + '. How many fewer dates did Grade 2 pick?'; }
  ];

  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 80 ? 2 : 3, r = R();
    var kind = level === 1 ? 'within' : level === 2 ? (r < 0.75 ? 'across' : 'within') : (r < 0.55 ? 'across' : r < 0.8 ? 'wide' : 'within');
    var form = level === 3 ? ['plain', 'far', 'compare'][Math.floor(R() * 3)] : 'plain';
    var p = freshPair(kind, R, recent), a = p.a, b = p.b, ans = a - b;
    var q = K.subQ(a, b, { kind: 'countup-' + form, level: level, tools: ['line'] });
    q.key = a + '-' + b + (form === 'plain' ? '' : '|' + form);
    q.span = kind;
    q.detect = function (v) { return detect(a, b, v); };
    q.tip = function (tag) { return tip(tag, a, b); };
    var ps = parts(b, a);
    q.explain = { steps: ['Start at ' + b + ' and count up to ' + a + '.'].concat(ps.length > 1
      ? ps.map(function (s) { return s.from + ' → ' + s.to + ' is ' + (s.to - s.from) + '.'; }).concat([ps.map(function (s) { return s.to - s.from; }).join(' + ') + ' = ' + ans + ', so ' + a + ' − ' + b + ' = ' + ans + '.'])
      : ['That is ' + ans + (ans === 1 ? ' jump' : ' jumps') + ', so ' + a + ' − ' + b + ' = ' + ans + '.']), line: { start: b, to: a } };
    if (form === 'far') { q.text = 'How far is it from ' + b + ' to ' + a + '?'; q.say = q.text; q.eq = null; }
    if (form === 'compare') { q.text = COMPARE[Math.floor(R() * COMPARE.length)](a, b); q.say = q.text; }
    q.places = ['t', 'o'];
    q.lineStart = q.b; // count up from the smaller number
    return q;
  }

  /* whiteboard: number line from the ten below b to the ten above a */
  var Y = 192;
  function board(q, R) {
    var p; for (var g = 0; g < 60; g++) { p = gen(q.span || 'across', R); if ((p.a !== q.a || p.b !== q.b) && p.a - p.b >= 3) break; }
    var a = p.a, b = p.b, ans = a - b, lo = tens(b) * 10, hi = Math.max(Math.ceil(a / 10) * 10, lo + 10);
    var X = function (n) { return 50 + (n - lo) / (hi - lo) * 500; }, ps = parts(b, a), steps = [];
    function mark(n, good) {
      var out = [{ t: 'circle', cx: X(n), cy: Y, r: 7, cls: 'dotmark' + (good ? ' good' : '') }];
      if (n % 10) out.push({ t: 'text', x: X(n), y: Y + 34, 'text-anchor': 'middle', cls: 'tick', txt: String(n) });
      return out;
    }
    function jump(s) {
      var x1 = X(s.from), x2 = X(s.to), d = s.to - s.from, ink = [], h;
      if (d < 10) {
        for (var n = s.from; n < s.to; n++) { var u1 = X(n), u2 = X(n + 1); ink.push({ t: 'path', d: 'M' + u1 + ' ' + Y + ' Q' + (u1 + u2) / 2 + ' ' + (Y - 34) + ' ' + u2 + ' ' + Y, cls: 'hop' }); }
        h = 17;
      } else { h = Math.min(70, (x2 - x1) * 0.4); ink.push({ t: 'path', d: 'M' + x1 + ' ' + Y + ' Q' + (x1 + x2) / 2 + ' ' + (Y - 2 * h) + ' ' + x2 + ' ' + Y, cls: 'hop' }); }
      ink.push({ t: 'text', x: (x1 + x2) / 2, y: Y - h - 12, 'text-anchor': 'middle', cls: 'small', txt: '+' + d });
      return ink;
    }
    steps.push({ say: 'Let’s work out ' + a + ' − ' + b + '. The numbers are close, so let’s count up from ' + b + ' to ' + a + '.', ink: [{ t: 'text', x: 300, y: 54, 'text-anchor': 'middle', cls: 'big', txt: a + ' − ' + b }] });
    var ink = [{ t: 'line', x1: 36, y1: Y, x2: 564, y2: Y, cls: 'axis' }];
    for (var n = lo; n <= hi; n++) { var big = n % 10 === 0; ink.push({ t: 'line', x1: X(n), y1: Y - (big ? 10 : 5), x2: X(n), y2: Y + (big ? 10 : 5), cls: 'axis' }); if (big) ink.push({ t: 'text', x: X(n), y: Y + 34, 'text-anchor': 'middle', cls: 'tick', txt: String(n) }); }
    steps.push({ say: 'Draw a number line. Start at the smaller number, ' + b + '.', ink: ink.concat(mark(b)) });
    var notes = [];
    ps.forEach(function (s, i) {
      var d = s.to - s.from, last = i === ps.length - 1;
      var say = ps.length === 1 ? 'Count up one at a time from ' + b + ' to ' + a + ': that is ' + d + (d === 1 ? ' jump.' : ' jumps.')
        : (i === 0 && ones(b) ? 'First jump up to the next ten: ' + s.from + ' to ' + s.to + ' is ' + d + '.' : d === 10 ? 'A whole ten: ' + s.from + ' to ' + s.to + ' is 10.' : 'Then ' + s.from + ' to ' + s.to + ' is ' + d + '.');
      notes.push(s.from + ' → ' + s.to + ' is ' + d);
      steps.push({ say: say, ink: jump(s).concat(mark(s.to, last)) });
    });
    var sum = ps.map(function (s) { return s.to - s.from; }).join(' + ');
    var fin = ps.length > 1 ? a + ' − ' + b + ' = ' + sum + ' = ' + ans : a + ' − ' + b + ' = ' + ans;
    steps.push({ say: (ps.length > 1 ? sum + ' = ' + ans + '. ' : '') + 'So ' + a + ' − ' + b + ' = ' + ans + '.',
      ink: (ps.length > 1 ? [{ t: 'text', x: 300, y: 256, 'text-anchor': 'middle', cls: 'small', txt: notes.join(',  ') }] : [])
        .concat([{ t: 'text', x: 300, y: 312, 'text-anchor': 'middle', cls: (ps.length > 2 ? 'lab' : 'big') + ' good', txt: fin }]) });
    return { title: 'Counting up to subtract', steps: steps };
  }
  function audit(q) {
    var a = q.a, b = q.b, ans = a - b;
    if (!(b >= 10 && a <= 99 && ans >= 1 && ans <= 15)) return 'numbers out of range: ' + a + ' − ' + b;
    var crossed = tens(a) > tens(b) && ones(a) > 0;
    if (q.level === 1 && crossed) return 'level 1 should stay within a ten: ' + a + ' − ' + b;
    if (q.level < 3 && (ans > 9 || q.kind !== 'countup-plain')) return 'gaps over 9 and word forms only in the gold zone';
    if (q.ans !== ans) return 'answer';
    return '';
  }
  G23Practice.register({ id: 'sub2d-countup', make: make, board: board, audit: audit });
})();
