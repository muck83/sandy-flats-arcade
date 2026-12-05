/* Practice to 100, sub-2d: Missing numbers. 0-39: 58 − ? = 35 and ? − 23 = 35 with no ten to break; 40-79: the same
   two forms, breaking a ten (52 − ? = 25, ? − 27 = 25); 80-100 (gold): mixed forms, also ? = 52 − 27 and the related
   addition 25 + ? = 52. Tags: op-confusion (added when it should subtract, or the other way), copied-number (gave a number
   already in the sum), forgot-ten (adding back without the extra ten), the kit's subtraction slips, slip, count-error.
   Whiteboard: the kit's number-line sketch for the two main forms; ? = a − b uses the sticks-and-dots sketch and the
   addition form counts up on a number line. */
(function () {
  var K = window.G23Sub2d, ri = K.ri, tens = K.tens, ones = K.ones, needsBreak = K.needsBreak;
  function pick(gen, R, recent) { for (var g = 0; g < 80; g++) { var p = gen(R); if (p && recent.indexOf(p.key) < 0) return p; } return gen(R); }
  var EQ = {
    b: function (a, b, c) { return [a, '−', '?', '=', c]; }, a: function (a, b, c) { return ['?', '−', b, '=', c]; },
    res: function (a, b, c) { return ['?', '=', a, '−', b]; }, add: function (a, b, c) { return [c, '+', '?', '=', a]; }
  };
  function answer(form, a, b) { return form === 'a' ? a : form === 'res' ? a - b : b; }

  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 80 ? 2 : 3;
    var p = pick(function (R) {
      var r = R(), form = level < 3 ? (r < 0.5 ? 'b' : 'a') : r < 0.25 ? 'b' : r < 0.5 ? 'a' : r < 0.75 ? 'res' : 'add';
      var n = K.pair(level === 1 ? 'nobreak' : level === 2 || R() < 0.75 ? 'break' : 'nobreak', R);
      n.form = form; n.key = n.a + '-' + n.b + ':' + form; return n;
    }, R, recent);
    var a = p.a, b = p.b, c = a - b, form = p.form, ans = answer(form, a, b);
    var q = { key: p.key, a: a, b: b, c: c, form: form, kind: form === 'a' || form === 'b' ? 'missing' : 'missing-' + form, level: level, ans: ans, places: ['t', 'o'], tools: ['line'] };
    q.eq = EQ[form](a, b, c);
    q.text = 'What number is missing?';
    q.say = { b: a + ' minus what number equals ' + c + '?', a: 'What number minus ' + b + ' equals ' + c + '?', res: 'What number equals ' + a + ' minus ' + b + '?', add: c + ' plus what number equals ' + a + '?' }[form];
    // the subtraction that finds the answer (x − y), or for ? − b = c the addition c + b
    var shown = q.eq.filter(function (v) { return typeof v === 'number'; });
    q.check = function (v) { return v === ans; };
    q.detect = function (v) {
      if (v === ans) return null;
      if (form === 'a') {
        if (v === Math.abs(c - b)) return 'op-confusion';
        if (shown.indexOf(v) >= 0) return 'copied-number';
        if (v === ans - 10 && ones(c) + ones(b) >= 10) return 'forgot-ten';
        if (Math.abs(v - ans) === 1 || Math.abs(v - ans) === 10) return 'slip';
        return 'count-error';
      }
      var x = a, y = form === 'res' ? b : c;
      if (v === x + y) return 'op-confusion';
      if (shown.indexOf(v) >= 0) return 'copied-number';
      return K.detect(x, y, v);
    };
    q.tip = function (tag) {
      if (form === 'a') return {
        'op-confusion': 'The missing number is where we started. Undo the take-away: add ' + b + ' back on to ' + c + '.',
        'copied-number': 'That number is already there. The missing one is the start: ' + c + ' + ' + b + '.',
        'forgot-ten': 'The ones make ' + (ones(c) + ones(b)) + '. That is one more ten, so the answer has one more ten.',
        'slip': 'So close! Add again: ' + c + ' + ' + b + '.',
        'count-error': 'Start at ' + c + ' and add ' + b + ' back on: the tens, then the ones.'
      }[tag] || '';
      if (tag === 'op-confusion') return form === 'add' ? 'You added both numbers. Find how far it is from ' + c + ' up to ' + a + ': ' + a + ' − ' + c + '.' : form === 'b' ? 'You added. The missing number is how much was taken from ' + a + ' to leave ' + c + ': ' + a + ' − ' + c + '.' : 'You added. The = sign means both sides are worth the same, so work out ' + a + ' − ' + b + '.';
      if (tag === 'copied-number') return 'That number is already there. Find the one that is missing: ' + (form === 'res' ? a + ' − ' + b : a + ' − ' + c) + '.';
      return form === 'res' ? K.tip(tag, a, b) : K.tip(tag, a, c);
    };
    var tb = function (n) { return tens(n) + (tens(n) === 1 ? ' ten' : ' tens'); }, ob = function (n) { return ones(n) + (ones(n) === 1 ? ' one' : ' ones'); };
    if (form === 'b') q.explain = { steps: ['Start at ' + a + ' and jump back to ' + c + '.', 'That is ' + tb(b) + ' and ' + ob(b) + ': ' + b + '.', 'So ' + a + ' − ' + b + ' = ' + c + '.'], line: { start: a, to: c } };
    else if (form === 'a') q.explain = { steps: ['Undo the take-away: add ' + b + ' back on to ' + c + '.', c + ' + ' + tens(b) * 10 + ' = ' + (c + tens(b) * 10) + ', then + ' + ones(b) + ' = ' + a + '.', 'So ? = ' + a + ': ' + a + ' − ' + b + ' = ' + c + '.'], line: { start: c, to: a } };
    else if (form === 'res') q.explain = { steps: ['? = ' + a + ' − ' + b + ' means: what is ' + a + ' − ' + b + '?', a + ' − ' + tens(b) * 10 + ' = ' + (a - tens(b) * 10) + ', then − ' + ones(b) + ' = ' + c + '.', 'So ? = ' + c + '.'], line: { start: a, to: c } };
    else q.explain = { steps: ['Count up from ' + c + ' to ' + a + '.', c + ' + ' + tens(b) * 10 + ' = ' + (c + tens(b) * 10) + ', then + ' + ones(b) + ' = ' + a + '.', 'We added ' + b + ', so ? = ' + b + '.'], line: { start: c, to: a } };
    return q;
  }

  /* ---------- whiteboard ---------- */
  function T(x, y, t, cls) { return { t: 'text', x: x, y: y, 'text-anchor': 'middle', cls: cls || 'big', txt: t }; }
  // c + ? = a: count up from c to a on a number line, tens then ones
  function upSketch(a, b) {
    var c = a - b, lo = Math.max(0, Math.floor((c - 1) / 10) * 10), hi = Math.min(100, Math.ceil((a + 1) / 10) * 10), Y = 205, X = function (n) { return 50 + (n - lo) / (hi - lo) * 500; };
    var steps = [{ say: 'Let’s find the missing number in ' + c + ' plus what equals ' + a + '.', ink: [T(300, 54, c + ' + ? = ' + a)] }];
    var ink = [{ t: 'line', x1: 40, y1: Y, x2: 560, y2: Y, cls: 'axis' }];
    for (var k = lo; k <= hi; k += 10) { ink.push({ t: 'line', x1: X(k), y1: Y - 8, x2: X(k), y2: Y + 8, cls: 'axis' }, T(X(k), Y + 30, String(k), 'tick')); }
    ink.push({ t: 'circle', cx: X(c), cy: Y, r: 7, cls: 'dotmark' }, T(X(c), 264, 'start ' + c, 'small'));
    steps.push({ say: 'Draw a number line. Start at ' + c + ' and count up to ' + a + '.', ink: ink });
    var js = K.jumps(c, a, lo, hi), tj = js.filter(function (j) { return /10$/.test(j[1].txt); }), oj = js.filter(function (j) { return !/10$/.test(j[1].txt); });
    if (tj.length) steps.push({ say: 'Jump up by tens: ' + tj.length + (tj.length === 1 ? ' ten.' : ' tens.'), ink: [].concat.apply([], tj) });
    if (oj.length) steps.push({ say: 'Then ' + ones(b) + (ones(b) === 1 ? ' one' : ' ones') + ' to land on ' + a + '.', ink: [].concat.apply([], oj).concat([{ t: 'circle', cx: X(a), cy: Y, r: 7, cls: 'dotmark good' }]) });
    steps.push({ say: 'We jumped up ' + b + '. So the missing number is ' + b + ': ' + c + ' + ' + b + ' = ' + a + '.', ink: [T(300, 316, '? = ' + b, 'big good')] });
    return steps;
  }
  function board(q, R) {
    var base = needsBreak(q.a, q.b) ? 'break' : 'nobreak', p;
    for (var g = 0; g < 60; g++) { p = K.pair(base, R); if (p.a !== q.a || p.b !== q.b) break; }
    if (q.form === 'b' || q.form === 'a') return { title: 'Finding a missing number', steps: K.lineSketch(p.a, p.b, q.form) };
    if (q.form === 'add') return { title: 'Count up to find it', steps: upSketch(p.a, p.b) };
    var st = K.sketch(p.a, p.b), c = p.a - p.b;
    st[0] = { say: 'Let’s find the missing number in what equals ' + p.a + ' minus ' + p.b + '. It means: work out ' + p.a + ' − ' + p.b + '.', ink: [T(300, 54, '? = ' + p.a + ' − ' + p.b)] };
    st[st.length - 1].say += ' The missing number is ' + c + '.';
    return { title: 'What is the missing number?', steps: st };
  }
  function audit(q) {
    var a = q.a, b = q.b, c = a - b;
    if (c < 1 || b < 10 || a > 99) return 'numbers';
    if (q.ans !== answer(q.form, a, b)) return 'answer';
    // put the answer in place of ? and the equation must hold
    var e = q.eq.map(function (v) { return v === '?' ? q.ans : v; }), i = e.indexOf('='), side = function (s) { return s.length === 1 ? s[0] : s[1] === '+' ? s[0] + s[2] : s[0] - s[2]; };
    if (side(e.slice(0, i)) !== side(e.slice(i + 1))) return 'equation does not hold: ' + e.join(' ');
    if (q.level === 1 && needsBreak(a, b)) return 'level 1 breaks a ten';
    if (q.level === 2 && !needsBreak(a, b)) return 'level 2 should break a ten';
    if (q.level < 3 && q.form !== 'a' && q.form !== 'b') return 'gold form early';
    return '';
  }
  G23Practice.register({ id: 'sub2d-missing', make: make, board: board, audit: audit });
})();
