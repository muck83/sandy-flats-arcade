/* Practice to 100, sub-2d: Number line jumps. A locked number line shows a start and jumps back (tens, then ones); the
   landing value is hidden. 0-39: tens jumps only, where do they land? (64, back 3 tens); 40-79: tens and ones jumps;
   80-100 (gold): a third land-on questions, a third "Which subtraction do these jumps show?" (64 − 23, 64 + 23, ...)
   and a third "Which jumps would you make for 52 − 27?" (back 2 tens, then back 7 ones, ...). Tags: wrong-way (added or
   jumped forward), count-jumps (one jump too many or too few), tens-as-ones (big jumps read as ones), gave-start.
   Whiteboard: the jumps drawn on a number line, on different numbers. */
(function () {
  var K = window.G23Sub2d, ri = K.ri, tens = K.tens, ones = K.ones;
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pick(gen, R, recent) { for (var g = 0; g < 80; g++) { var p = gen(R); if (p && recent.indexOf(p.key) < 0) return p; } return gen(R); }
  function tn(t) { return t + (t === 1 ? ' ten' : ' tens'); }
  function on(o) { return o + (o === 1 ? ' one' : ' ones'); }
  function hopsOf(t, o) { var h = [], i; for (i = 0; i < t; i++) h.push(-10); for (i = 0; i < o; i++) h.push(-1); return h; }
  function jumpsText(dir, t, o) { return dir + ' ' + tn(t) + (o ? ', then ' + dir + ' ' + on(o) : ''); }

  // numbers for a level: start a, t jumps of 10 and o jumps of 1 back (o = 0 at level 1); lands on 1 or more
  function nums(level, R) {
    for (var g = 0; g < 100; g++) {
      var a = level === 1 ? ri(3, 9, R) * 10 + ri(0, 9, R) : ri(31, 99, R), t = ri(1, Math.min(5, tens(a) - 1), R), o = level === 1 ? 0 : ri(1, 9, R);
      if (a - 10 * t - o >= 1) return { a: a, t: t, o: o };
    }
    return level === 1 ? { a: 64, t: 3, o: 0 } : { a: 64, t: 2, o: 3 };
  }

  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 80 ? 2 : 3;
    var p = pick(function (R) {
      var n = nums(level === 1 ? 1 : 2, R), form = level < 3 ? 'land' : ['land', 'which-sub', 'which-jumps'][Math.floor(R() * 3)];
      n.form = form; n.key = n.a + '-' + (10 * n.t + n.o) + (form === 'land' ? '' : ':' + form); return n;
    }, R, recent);
    var a = p.a, t = p.t, o = p.o, b = 10 * t + o, ans = a - b, form = p.form;
    var q = { key: p.key, a: a, b: b, t: t, o: o, kind: 'line-' + form, level: level, tools: [], form: form };
    var opts = null;
    if (form !== 'which-jumps') q.fig = { line: { start: a, hops: hopsOf(t, o), hideEnd: true } };
    if (form === 'land') {
      q.ans = ans; q.places = ['t', 'o'];
      q.text = 'Start at ' + a + ' and follow the jumps. Where do you land?'; q.say = q.text;
      q.check = function (v) { return v === ans; };
      q.detect = function (v) {
        if (v === ans) return null;
        if (v === a + b) return 'wrong-way';
        if (v === a) return 'gave-start';
        if (v === ans + 10 || v === ans - 10 || (o && (v === ans + 1 || v === ans - 1))) return 'count-jumps';
        if (v === a - t - o || (o && v === a - 10 * o - t)) return 'tens-as-ones';
        return 'count-error';
      };
    } else {
      q.input = 'choice';
      if (form === 'which-sub') {
        q.text = 'Which subtraction do these jumps show?'; q.say = q.text;
        var swap = 10 * o + t, other = swap !== b && swap < a ? { t: a + ' − ' + swap, tag: 'tens-as-ones' } : { t: a + ' − ' + (b + 10 < a ? b + 10 : b - 10), tag: 'count-jumps' };
        opts = [{ t: a + ' − ' + b, ok: true }, { t: a + ' + ' + b, tag: 'wrong-way' }, other];
      } else {
        q.text = 'Which jumps would you make for ' + a + ' − ' + b + '?'; q.say = 'Which jumps would you make for ' + a + ' minus ' + b + '?';
        q.eq = [a, '−', b];
        var alt = o !== t ? { t: jumpsText('back', o, t), tag: 'tens-as-ones' } : { t: jumpsText('back', t + 1, o), tag: 'count-jumps' };
        opts = [{ t: jumpsText('back', t, o), ok: true }, { t: jumpsText('forward', t, o), tag: 'wrong-way' }, alt];
      }
      opts = shuffle(opts, R);
      q.choices = opts.map(function (x) { return x.t; }); q.ans = opts.map(function (x) { return !!x.ok; }).indexOf(true);
      q.check = function (i) { return i === q.ans; };
      q.detect = function (i) { return opts[i] && !opts[i].ok ? opts[i].tag : null; };
    }
    q.tip = function (tag) {
      if (form === 'which-jumps') return {
        'wrong-way': 'Taking away means jumping back. Forward jumps would add.',
        'tens-as-ones': 'In ' + b + ', the ' + t + ' means ' + tn(t) + ' and the ' + o + ' means ' + on(o) + '. Jump back the tens first.',
        'count-jumps': b + ' has ' + tn(t) + ', so make ' + t + (t === 1 ? ' jump' : ' jumps') + ' of 10.'
      }[tag] || '';
      return {
        'wrong-way': 'The jumps go back, to the left. Going back makes the number smaller, so it is take away.',
        'gave-start': 'That is where the jumps start. Follow them back to see where they land.',
        'count-jumps': 'Count the jumps again: ' + t + (t === 1 ? ' big jump' : ' big jumps') + ' of 10' + (o ? ' and ' + o + (o === 1 ? ' small jump' : ' small jumps') + ' of 1.' : '.'),
        'tens-as-ones': 'Each big jump is 10, not 1. ' + t + (t === 1 ? ' big jump' : ' big jumps') + ' back take away ' + 10 * t + '.',
        'count-error': 'Start at ' + a + '. Jump back 10 for each big jump, then 1 for each small jump.'
      }[tag] || '';
    };
    var mid = a - 10 * t;
    if (form === 'which-jumps') q.explain = { steps: [b + ' is ' + tn(t) + (o ? ' and ' + on(o) : '') + '.', 'Jump back the tens: ' + a + ' − ' + 10 * t + ' = ' + mid + '.'].concat(o ? ['Then back the ones: ' + mid + ' − ' + o + ' = ' + ans + '.'] : []), line: { start: a, to: ans } };
    else if (form === 'which-sub') q.explain = { steps: ['The jumps start at ' + a + ' and go back.', t + ' jumps of 10 and ' + o + ' jumps of 1 make ' + b + '.', 'So the jumps show ' + a + ' − ' + b + ', landing on ' + ans + '.'], line: { start: a, to: ans } };
    else q.explain = { steps: ['Start at ' + a + '.', t + (t === 1 ? ' jump' : ' jumps') + ' back of 10: ' + a + ' − ' + 10 * t + ' = ' + mid + '.'].concat(o ? [o + (o === 1 ? ' jump' : ' jumps') + ' back of 1: ' + mid + ' − ' + o + ' = ' + ans + '.'] : []).concat(['You land on ' + ans + '.']), line: { start: a, to: ans } };
    return q;
  }

  /* ---------- whiteboard: the jumps on a number line ---------- */
  function T(x, y, txt, cls, anchor) { return { t: 'text', x: x, y: y, 'text-anchor': anchor || 'middle', cls: cls || 'big', txt: txt }; }
  function arc(x1, x2, Y, cls) { var h = Math.min(60, Math.max(14, Math.abs(x2 - x1) * 0.45)); return { s: { t: 'path', d: 'M' + x1 + ' ' + Y + ' Q' + (x1 + x2) / 2 + ' ' + (Y - 2 * h) + ' ' + x2 + ' ' + Y, cls: cls }, h: h }; }
  function lineBoard(a, t, o, form) {
    var b = 10 * t + o, ans = a - b, lo = Math.max(0, Math.floor((ans - 1) / 10) * 10), hi = Math.min(100, Math.ceil((a + 1) / 10) * 10), Y = 205;
    var X = function (n) { return 50 + (n - lo) / (hi - lo) * 500; }, steps = [], ink, k, pos = a;
    ink = [form === 'which-jumps' ? T(300, 54, a + ' − ' + b) : T(300, 40, 'Start at ' + a + '. Follow the jumps.', 'lab'), { t: 'line', x1: 40, y1: Y, x2: 560, y2: Y, cls: 'axis' }];
    for (k = lo; k <= hi; k += 10) { ink.push({ t: 'line', x1: X(k), y1: Y - 8, x2: X(k), y2: Y + 8, cls: 'axis' }); ink.push(T(X(k), Y + 30, String(k), 'tick')); }
    ink.push({ t: 'circle', cx: X(a), cy: Y, r: 7, cls: 'dotmark' }, T(X(a), 262, 'start ' + a, 'small'));
    steps.push({ say: form === 'which-jumps' ? 'Let’s plan the jumps for ' + a + ' − ' + b + '. We start at ' + a + '.' : 'Let’s read some jumps. They start at ' + a + '.', ink: ink });
    ink = [];
    for (k = 0; k < t; k++) { var A = arc(X(pos), X(pos - 10), Y, 'hop back'); ink.push(A.s, T((X(pos) + X(pos - 10)) / 2, Y - A.h - 8, '−10', 'small red')); pos -= 10; }
    steps.push({ say: form === 'which-jumps' ? b + ' has ' + tn(t) + ', so jump back ' + tn(t) + '.' : 'Big jumps back: ' + t + (t === 1 ? ' jump' : ' jumps') + ' of 10. That takes away ' + 10 * t + '.', ink: ink });
    if (o) {
      ink = []; var x0 = X(pos);
      for (k = 0; k < o; k++) { ink.push(arc(X(pos), X(pos - 1), Y, 'hop back').s); pos -= 1; }
      ink.push(T((x0 + X(pos)) / 2, Y - 40, '−' + o, 'small red'));
      steps.push({ say: form === 'which-jumps' ? 'It has ' + on(o) + ', so then jump back ' + on(o) + '.' : 'Small jumps back: ' + o + (o === 1 ? ' jump' : ' jumps') + ' of 1.', ink: ink });
    }
    var say = form === 'which-sub' ? 'Altogether we jumped back ' + b + ' from ' + a + '. So the jumps show ' + a + ' − ' + b + ', and land on ' + ans + '.'
      : form === 'which-jumps' ? 'Back ' + tn(t) + (o ? ', then back ' + on(o) : '') + '. We land on ' + ans + ': ' + a + ' − ' + b + ' = ' + ans + '.'
      : 'We land on ' + ans + '. So ' + a + ' − ' + b + ' = ' + ans + '.';
    steps.push({ say: say, ink: [{ t: 'circle', cx: X(ans), cy: Y, r: 8, cls: 'dotmark good' }, T(X(ans), 300, 'land ' + ans, 'small'), T(300, form === 'which-jumps' ? 112 : 104, a + ' − ' + b + ' = ' + ans, 'big good')] });
    return steps;
  }
  function board(q, R) {
    var n; do { n = nums(q.level === 1 ? 1 : 2, R); } while (n.a === q.a && 10 * n.t + n.o === q.b);
    var title = q.form === 'which-jumps' ? 'Planning the jumps' : q.form === 'which-sub' ? 'Reading the jumps' : 'Where do the jumps land?';
    return { title: title, steps: lineBoard(n.a, n.t, n.o, q.form) };
  }
  function boardAudit(B) {
    var bad = '';
    B.steps.forEach(function (s) { s.ink.forEach(function (sh) { var xs = [sh.x, sh.x1, sh.x2, sh.cx].filter(function (v) { return v != null; }), ys = [sh.y, sh.y1, sh.y2, sh.cy].filter(function (v) { return v != null; }); if (xs.some(function (v) { return v < 0 || v > 600; }) || ys.some(function (v) { return v < 0 || v > 340; })) bad = 'shape off the board'; }); });
    return bad;
  }

  function audit(q) {
    var a = q.a, b = q.b, ans = a - b;
    if (b !== 10 * q.t + q.o || ans < 1 || a > 99) return 'numbers';
    if (q.level === 1 && q.o) return 'level 1 should be tens only';
    if (q.level >= 2 && !q.o) return 'level 2+ should have ones jumps';
    if (q.level < 3 && q.form !== 'land') return 'choice before gold';
    if (q.fig) { var h = q.fig.line.hops, land = q.fig.line.start + h.reduce(function (s, d) { return s + d; }, 0); if (land !== ans || !q.fig.line.hideEnd || h.some(function (d) { return d > 0; })) return 'figure'; }
    if (q.form === 'land' && q.ans !== ans) return 'answer';
    if (q.form === 'which-sub' && q.choices[q.ans] !== a + ' − ' + b) return 'right subtraction';
    if (q.form === 'which-jumps' && q.choices[q.ans] !== jumpsText('back', q.t, q.o)) return 'right jumps';
    if (q.form === 'which-jumps' && q.fig) return 'which-jumps should have no picture';
    return '';
  }
  G23Practice.register({ id: 'sub2d-line', make: make, board: board, boardAudit: boardAudit, audit: audit });
})();
