/* Practice to 100, sub-1000: Take away 99 or 199. The number taken away is just under a hundreds number: take away the
   next hundred, then give back what was taken too many (634 − 199 = 634 − 200 + 1; 634 − 198 = 634 − 200 + 2).
   0-39: take away 99; 40-79: take away 199, 299 or 98; 80-100 (gold): take away 399, 499, 198 or 298, and "Which is the
   same as 634 − 199?" (634 − 200 + 1, 634 − 200 − 1, 634 + 200 − 1, 634 − 100 + 1).
   Tags (the lesson's): op-confusion, slip (forgot to give back, gave back the wrong way, or one hundred out),
   count-error. Whiteboard: an open number line, jump back the next hundred, then forward what was taken too many. */
(function () {
  var K = window.G23Sub1000, ri = K.ri;
  var BS = { 1: [99], 2: [199, 299, 98], 3: [399, 499, 198, 298] };
  function up(b) { return Math.ceil(b / 100) * 100; }
  function nums(bs, R) {
    for (var g = 0; g < 100; g++) { var b = bs[Math.floor(R() * bs.length)], a = ri(Math.max(120, b + 12), 999, R); if (a % 100 !== b % 100 && a - b >= 2) return { a: a, b: b }; }
    return { a: 634, b: bs[0] };
  }
  function make(score, R, recent) {
    var level = K.level(score);
    var p = K.fresh(function (R) {
      var form = level === 3 && R() < 0.34 ? 'same' : 'calc', n = nums(form === 'same' ? [199, 299, 399, 198] : BS[level], R);
      n.form = form; n.key = n.a + '-' + n.b + (form === 'same' ? ':same' : ''); return n;
    }, R, recent);
    var a = p.a, b = p.b, n = up(b), g = n - b, ans = a - b, q = { key: p.key, a: a, b: b, kind: 'comp-' + p.form, level: level, form: p.form };
    var hops = []; for (var i = 0; i < n / 100; i++) hops.push(-100); for (i = 0; i < g; i++) hops.push(1);
    q.explain = { steps: [b + ' is ' + g + ' less than ' + n + '.', a + ' − ' + n + ' = ' + (a - n) + '  (that takes ' + g + ' too many)', (a - n) + ' + ' + g + ' = ' + ans + '  (give ' + g + ' back)', 'So ' + a + ' − ' + b + ' = ' + ans + '.'], line: { start: a, to: ans, hops: hops } };
    if (p.form === 'calc') {
      q.ans = ans; q.eq = [a, '−', b, '=', '?']; q.text = 'What is ' + a + ' − ' + b + '?'; q.say = 'What is ' + a + ' minus ' + b + '?';
      q.places = ['h', 't', 'o']; q.tools = ['line'];
      q.check = function (v) { return v === ans; };
      q.detect = function (v) {
        if (v === ans) return null;
        if (v === a + b) return 'op-confusion';
        var d = Math.abs(v - ans);
        if (v === ans - g || v === ans - 2 * g || d === 1 || d === 10 || d === 100) return 'slip';
        return 'count-error';
      };
      q.tip = function (tag) {
        return {
          'op-confusion': 'You added. Take away means the number gets smaller.',
          'slip': 'So close! Taking away ' + n + ' takes ' + g + ' too many, so give ' + g + ' back: add ' + g + ' at the end.',
          'count-error': b + ' is ' + g + ' less than ' + n + '. Take away ' + n + ', then add ' + g + ' back.'
        }[tag] || '';
      };
      return q;
    }
    q.input = 'choice'; q.tools = [];
    q.text = 'Which is the same as ' + a + ' − ' + b + '?'; q.say = 'Which is the same as ' + a + ' minus ' + b + '?';
    var opts = K.shuffle([{ t: a + ' − ' + n + ' + ' + g, ok: true }, { t: a + ' − ' + n + ' − ' + g, tag: 'slip' }, { t: a + ' + ' + n + ' − ' + g, tag: 'op-confusion' }, { t: a + ' − ' + (n - 100) + ' + ' + g, tag: 'count-error' }], R);
    q.choices = opts.map(function (x) { return x.t; }); q.ans = opts.map(function (x) { return !!x.ok; }).indexOf(true);
    q.check = function (i) { return i === q.ans; };
    q.detect = function (i) { return opts[i] && !opts[i].ok ? opts[i].tag : null; };
    q.tip = function (tag) {
      return {
        'slip': 'Taking away ' + n + ' takes ' + g + ' too many, so we give ' + g + ' back: + ' + g + ', not − ' + g + '.',
        'op-confusion': 'It is take away, so the ' + n + ' must be taken away, not added.',
        'count-error': b + ' is close to ' + n + ', not ' + (n - 100) + '. Take away ' + n + ', then add ' + g + '.'
      }[tag] || '';
    };
    return q;
  }
  function board(q, R) {
    var bs = q.form === 'same' ? [199, 299, 398] : BS[q.level], p;
    do { p = nums(bs, R); } while (p.a === q.a && p.b === q.b);
    var a = p.a, b = p.b, n = up(b), g = n - b, ans = a - b, same = q.form === 'same';
    return { title: 'Take away ' + n + ', give ' + g + ' back', steps: K.lineSketch(a, [-n, g], {
      eq: a + ' − ' + b, intro: (same ? 'What is the same as ' + a + ' − ' + b + '? ' : 'Let’s work out ' + a + ' − ' + b + ' a quick way. ') + b + ' is ' + g + ' less than ' + n + ', and taking away ' + n + ' is easier.',
      jumpSay: function (i, from, to) { return i === 0 ? 'Start at ' + a + ' and jump back ' + n + '. We land on ' + to + '.' : 'We took away ' + g + ' too many, so jump forward ' + g + '. We land on ' + to + '.'; },
      final: same ? a + ' − ' + n + ' + ' + g + ' = ' + ans : a + ' − ' + b + ' = ' + ans, ringX: 90, ringW: 420,
      endSay: same ? 'So ' + a + ' − ' + b + ' is the same as ' + a + ' − ' + n + ' + ' + g + '. Both make ' + ans + '.' : 'So ' + a + ' − ' + b + ' = ' + ans + '.'
    }) };
  }
  function audit(q) {
    var a = q.a, b = q.b, n = up(b), g = n - b;
    if (g !== 1 && g !== 2 || a > 999 || a - b < 2 || a < 100 || a % 100 === b % 100) return 'numbers ' + a + ' − ' + b;
    if (q.form === 'calc') {
      if (q.ans !== a - b) return 'answer';
      if (BS[q.level].indexOf(b) < 0) return 'level ' + q.level + ' takes away ' + b;
    } else {
      if (q.level !== 3) return 'choice before gold';
      if (q.choices[q.ans] !== a + ' − ' + n + ' + ' + g) return 'right choice';
      for (var i = 0; i < q.choices.length; i++) { var m = q.choices[i].match(/^(\d+) ([−+]) (\d+) ([−+]) (\d+)$/), v = +m[1] + (m[2] === '+' ? 1 : -1) * m[3] + (m[4] === '+' ? 1 : -1) * m[5]; if ((v === a - b) !== (i === q.ans)) return 'choice ' + q.choices[i] + ' worth ' + v; }
    }
    var h = q.explain.line.hops, land = q.explain.line.start + h.reduce(function (s, d) { return s + d; }, 0);
    if (land !== a - b || q.explain.line.to !== land) return 'explain line';
    return '';
  }
  G23Practice.register({ id: 's1k-comp', make: make, board: board, boardAudit: K.boardAudit, audit: audit, lineMax: 1000, jumps: [100, 10, 1] });
})();
