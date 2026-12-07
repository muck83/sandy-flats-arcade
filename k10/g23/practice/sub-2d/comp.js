/* Practice to 100, sub-2d: Take away 9, 19 or 29. The number taken away ends in 9: take away the next ten up, then give
   1 back (64 − 29 = 64 − 30 + 1). 0-39: take away 9 (53 − 9); 40-79: take away 19 or 29; 80-100 (gold): take away 39 or
   49, and "Which is the same as 64 − 29?" (64 − 30 + 1, 64 − 30 − 1, 64 + 30 − 1, 64 − 20 + 1). Tags: op-confusion,
   gave-back-wrong (took 1 more away instead of giving it back: answer − 2), forgot-give-back (answer − 1), tens-slip
   (one ten too few or too many), count-error. Whiteboard: a number line, jump back the next ten up, then forward 1. */
(function () {
  var K = window.G23Sub2d, ri = K.ri, tens = K.tens, ones = K.ones;
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pick(gen, R, recent) { for (var g = 0; g < 80; g++) { var p = gen(R); if (p && recent.indexOf(p.key) < 0) return p; } return gen(R); }
  var BS = { 1: [9], 2: [19, 29], 3: [39, 49] };
  // a − b with b ending in 9; a does not end in 9 (so the trick is worth it) and at least 2 is left
  function nums(bs, R) {
    for (var g = 0; g < 100; g++) { var b = bs[Math.floor(R() * bs.length)], a = ri(Math.max(20, b + 2), 99, R); if (ones(a) !== 9 && a - b >= 2) return { a: a, b: b }; }
    return { a: 64, b: bs[0] };
  }
  function detect(a, b, v) {
    var ans = a - b;
    if (v === ans) return null;
    if (v === a + b) return 'op-confusion';
    if (v === ans - 2) return 'gave-back-wrong';
    if (v === ans - 1) return 'forgot-give-back';
    if (v === ans + 10 || v === ans - 10) return 'tens-slip';
    return 'count-error';
  }
  function tip(tag, a, b) {
    var n = b + 1;
    return {
      'op-confusion': 'You added. Take away means the number gets smaller.',
      'gave-back-wrong': 'Taking away ' + n + ' takes 1 too many. So give 1 back: add 1, don’t take 1 more away.',
      'forgot-give-back': 'So close! Taking away ' + n + ' takes 1 too many. Add 1 back on at the end.',
      'tens-slip': n + ' is ' + tens(n) + (tens(n) === 1 ? ' ten' : ' tens') + '. Jump back ' + tens(n) + (tens(n) === 1 ? ' ten' : ' tens') + ', then forward 1.',
      'count-error': b + ' is 1 less than ' + n + '. Take away ' + n + ', then add 1 back.'
    }[tag] || '';
  }
  function hopsFor(b) { var h = []; for (var i = 0; i < (b + 1) / 10; i++) h.push(-10); h.push(1); return h; }

  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 80 ? 2 : 3;
    var p = pick(function (R) {
      var form = level === 3 && R() < 0.34 ? 'same' : 'calc', n = nums(form === 'same' ? [19, 29, 39, 49] : BS[level], R);
      n.form = form; n.key = n.a + '-' + n.b + (form === 'same' ? ':same' : ''); return n;
    }, R, recent);
    var a = p.a, b = p.b, n = b + 1, ans = a - b, q = { key: p.key, a: a, b: b, kind: 'comp-' + p.form, level: level, form: p.form };
    q.explain = { steps: [b + ' is 1 less than ' + n + '.', a + ' − ' + n + ' = ' + (ans - 1) + '  (that takes 1 too many)', (ans - 1) + ' + 1 = ' + ans + '  (give 1 back)', 'So ' + a + ' − ' + b + ' = ' + ans + '.'], line: { start: a, to: ans, hops: hopsFor(b) } };
    if (p.form === 'calc') {
      q.ans = ans; q.eq = [a, '−', b, '=', '?']; q.text = 'What is ' + a + ' − ' + b + '?'; q.say = 'What is ' + a + ' minus ' + b + '?';
      q.places = ['t', 'o']; q.tools = ['blocks', 'line'];
      q.check = function (v) { return v === ans; };
      q.detect = function (v) { return detect(a, b, v); };
      q.tip = function (tag) { return tip(tag, a, b); };
      return q;
    }
    q.input = 'choice'; q.tools = [];
    q.text = 'Which is the same as ' + a + ' − ' + b + '?'; q.say = 'Which is the same as ' + a + ' minus ' + b + '?';
    var opts = shuffle([{ t: a + ' − ' + n + ' + 1', ok: true }, { t: a + ' − ' + n + ' − 1', tag: 'gave-back-wrong' }, { t: a + ' + ' + n + ' − 1', tag: 'op-confusion' }, { t: a + ' − ' + (n - 10) + ' + 1', tag: 'tens-slip' }], R);
    q.choices = opts.map(function (x) { return x.t; }); q.ans = opts.map(function (x) { return !!x.ok; }).indexOf(true);
    q.check = function (i) { return i === q.ans; };
    q.detect = function (i) { return opts[i] && !opts[i].ok ? opts[i].tag : null; };
    q.tip = function (tag) {
      return {
        'gave-back-wrong': 'Taking away ' + n + ' takes 1 too many, so we give 1 back: + 1, not − 1.',
        'op-confusion': 'It is take away, so the ' + n + ' must be taken away, not added.',
        'tens-slip': b + ' is close to ' + n + ', not ' + (n - 10) + '. Take away ' + n + ', then add 1.'
      }[tag] || '';
    };
    return q;
  }

  /* ---------- whiteboard: back to the next ten up, then forward 1 ---------- */
  function T(x, y, txt, cls, anchor) { return { t: 'text', x: x, y: y, 'text-anchor': anchor || 'middle', cls: cls || 'big', txt: txt }; }
  function arc(x1, x2, Y, cls) { var h = Math.min(60, Math.max(14, Math.abs(x2 - x1) * 0.45)); return { s: { t: 'path', d: 'M' + x1 + ' ' + Y + ' Q' + (x1 + x2) / 2 + ' ' + (Y - 2 * h) + ' ' + x2 + ' ' + Y, cls: cls }, h: h }; }
  function compBoard(a, b, form) {
    var n = b + 1, ans = a - b, mid = a - n, lo = Math.max(0, Math.floor((mid - 1) / 10) * 10), hi = Math.min(100, Math.ceil((a + 1) / 10) * 10), Y = 205;
    var X = function (v) { return 50 + (v - lo) / (hi - lo) * 500; }, steps = [];
    steps.push({ say: form === 'same' ? 'What is the same as ' + a + ' − ' + b + '? Let’s work it out a quick way.' : 'Let’s work out ' + a + ' − ' + b + ' a quick way.', ink: [T(300, 54, a + ' − ' + b)] });
    steps.push({ say: b + ' is 1 less than ' + n + '. Taking away ' + n + ' is easier.', ink: [T(300, 100, b + ' is 1 less than ' + n, 'lab')] });
    var ink = [{ t: 'line', x1: 40, y1: Y, x2: 560, y2: Y, cls: 'axis' }];
    for (var k = lo; k <= hi; k += 10) { ink.push({ t: 'line', x1: X(k), y1: Y - 8, x2: X(k), y2: Y + 8, cls: 'axis' }); ink.push(T(X(k), Y + 30, String(k), 'tick')); }
    var A = arc(X(a), X(mid), Y, 'hop back');
    ink.push({ t: 'circle', cx: X(a), cy: Y, r: 7, cls: 'dotmark' }, T(X(a), 268, 'start ' + a, 'small'), A.s, T((X(a) + X(mid)) / 2, Y - A.h - 8, '−' + n, 'small red'), { t: 'circle', cx: X(mid), cy: Y, r: 6, cls: 'dotmark' });
    steps.push({ say: 'Start at ' + a + ' and jump back ' + n + '. We land on ' + mid + '.', ink: ink });
    var B = arc(X(mid), X(ans), Y, 'hop');
    steps.push({ say: 'We took away 1 too many, so jump forward 1. We land on ' + ans + '.', ink: [B.s, (function (t) { t.style = 'paint-order:stroke;stroke:#FDFDFB;stroke-width:6px;stroke-linejoin:round'; return t; })(T(X(ans) + 10, Y - 34, '+1', 'small', 'start')) /* halo: the long jump back passes behind it */, { t: 'circle', cx: X(ans), cy: Y, r: 8, cls: 'dotmark good' }, T(X(ans), 268, 'land ' + ans, 'small')] });
    steps.push({ say: form === 'same' ? 'So ' + a + ' − ' + b + ' is the same as ' + a + ' − ' + n + ' + 1. Both make ' + ans + '.' : 'So ' + a + ' − ' + b + ' = ' + ans + '.',
      ink: [T(300, 318, form === 'same' ? a + ' − ' + n + ' + 1 = ' + ans : a + ' − ' + b + ' = ' + ans, 'big good')] });
    return steps;
  }
  function board(q, R) {
    var bs = q.form === 'same' ? [19, 29, 39] : BS[q.level], n;
    do { n = nums(bs, R); } while (n.a === q.a && n.b === q.b);
    return { title: 'Take away ' + (n.b + 1) + ', give 1 back', steps: compBoard(n.a, n.b, q.form) };
  }
  function boardAudit(B) {
    var bad = '';
    B.steps.forEach(function (s) { s.ink.forEach(function (sh) { var xs = [sh.x, sh.x1, sh.x2, sh.cx].filter(function (v) { return v != null; }), ys = [sh.y, sh.y1, sh.y2, sh.cy].filter(function (v) { return v != null; }); if (xs.some(function (v) { return v < 0 || v > 600; }) || ys.some(function (v) { return v < 0 || v > 340; })) bad = 'shape off the board'; }); });
    return bad;
  }
  function audit(q) {
    var a = q.a, b = q.b;
    if (b % 10 !== 9 || a - b < 2 || a > 99 || ones(a) === 9) return 'numbers ' + a + ' − ' + b;
    if (q.form === 'calc') {
      if (q.ans !== a - b) return 'answer';
      if (BS[q.level].indexOf(b) < 0) return 'level ' + q.level + ' takes away ' + b;
    } else {
      if (q.level !== 3) return 'choice before gold';
      if (q.choices[q.ans] !== a + ' − ' + (b + 1) + ' + 1') return 'right choice';
      for (var i = 0; i < q.choices.length; i++) { var m = q.choices[i].match(/^(\d+) ([−+]) (\d+) ([−+]) (\d+)$/), v = +m[1] + (m[2] === '+' ? 1 : -1) * m[3] + (m[4] === '+' ? 1 : -1) * m[5]; if ((v === a - b) !== (i === q.ans)) return 'choice ' + q.choices[i] + ' worth ' + v; }
    }
    var h = q.explain.line.hops, land = q.explain.line.start + h.reduce(function (s, d) { return s + d; }, 0);
    if (land !== a - b || q.explain.line.to !== land) return 'explain line';
    return '';
  }
  G23Practice.register({ id: 'sub2d-comp', make: make, board: board, boardAudit: boardAudit, audit: audit });
})();
