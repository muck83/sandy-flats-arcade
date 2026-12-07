/* Practice to 100, g7-integers: Mixed review (id 'g7-integers'). Levels follow the score: adding and subtracting small
   integers with the counters shown (0-29), the four kinds interleaved in symbols (30-59), larger numbers, three-term
   expressions and contexts (temperature, depth, money; the equation is hidden in stories) (60-89), then in the gold zone
   rational numbers: decimals and fractions with signs (choice answers), mixed with the rest. Tags are the lesson's.
   Whiteboard: the matching worked example (counters and line, line only, or symbols only by level). */
(function () {
  var K = window.G23Int, ri = K.ri, nz = K.nz, f = K.f, p = K.p;
  var STORY = [
    function (a, b) { return b < 0 ? 'At 6 pm it was ' + f(a) + ' °C. By midnight it had fallen ' + (-b) + ' degrees. What was the temperature at midnight?' : 'At dawn it was ' + f(a) + ' °C. By noon it had risen ' + b + ' degrees. What was the temperature at noon?'; },
    function (a, b) { return a < 0 ? 'A school lunch account is at ' + f(a) + ' riyals (it owes ' + (-a) + '). ' + (b > 0 ? b + ' riyals are paid in.' : 'Lunch costs ' + (-b) + ' riyals more.') + ' What is the balance now?' : null; },
    function (a, b) { return a < 0 ? 'A submarine is at ' + f(a) + ' m. It ' + (b > 0 ? 'rises ' + b : 'dives ' + (-b)) + ' m. Where is it now?' : null; }
  ];
  function q4(a, op, b, level, R) { return K.calcQ(a, op, b, { level: level, model: level === 1, kind: op === '+' ? (K.sg(a) * K.sg(b) < 0 ? 'add-diff' : 'add-same') : b < 0 ? 'sub-neg' : 'sub-pos' }); }
  function rational(R) {
    var dec = R() < 0.55, a, b, op = R() < 0.5 ? '+' : '-', fmt, A, B, ans;
    if (dec) { a = nz(-60, 60, R) / 10; b = nz(-60, 60, R) / 10; fmt = function (x) { var s = (Math.round(Math.abs(x) * 10) / 10).toString(); return (x < 0 ? '−' : '') + s; }; }
    else { var d = [5, 7, 9][Math.floor(R() * 3)]; a = nz(-d + 1, d - 1, R) / d; b = nz(-d + 1, d - 1, R) / d; fmt = function (x) { var n = Math.round(x * d); if (n === 0) return '0'; return (n < 0 ? '−' : '') + Math.abs(n) + '/' + d; }; }
    ans = op === '+' ? a + b : a - b; if (Math.abs(ans) < 1e-9) return null;
    if (!dec && Math.abs(Math.round(ans * 9) % 9) === 0 && Math.abs(ans) >= 1) { /* whole results are fine */ }
    var P = function (x) { return x < 0 ? '(' + fmt(x) + ')' : fmt(x); }, E = fmt(a) + ' ' + (op === '+' ? '+' : '−') + ' ' + P(b);
    var c = op === '+' ? b : -b, opts = [{ t: fmt(ans), ok: true }, { t: fmt(-ans), tag: K.sg(a) * K.sg(c) < 0 ? 'wrong-sign-of-larger' : 'two-negs-positive' }];
    var alt = op === '+' ? a - b : a + b; if (fmt(alt) !== fmt(ans) && fmt(alt) !== fmt(-ans)) opts.push({ t: fmt(alt), tag: op === '-' && b < 0 ? 'ignore-double-sign' : op === '-' ? 'neg-minus-pos' : 'sign-of-first' });
    var alt2 = -alt; if ([fmt(ans), fmt(-ans), fmt(alt)].indexOf(fmt(alt2)) < 0) opts.push({ t: fmt(alt2), tag: 'count-error' });
    opts = K.shuffle(opts, R);
    var q = { key: 'r' + E, kind: dec ? 'decimal' : 'fraction', level: 4, input: 'choice', tools: [], text: 'What is ' + E + '?', exact: fmt(ans) };
    q.say = K.say(q.text).replace(/\//g, ' over ');
    q.choices = opts.map(function (o) { return o.t; }); q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true);
    q.check = function (i) { q.answered = true; return i === q.ans; }; q.detect = function (i) { return i === q.ans ? null : opts[i].tag; };
    q.tip = function (tag) { return { 'wrong-sign-of-larger': 'Check the sign: which number is further from zero?', 'two-negs-positive': 'Adding negatives makes it more negative, for decimals and fractions too.', 'ignore-double-sign': 'Subtracting a negative is adding its opposite.', 'neg-minus-pos': 'Subtracting a positive is adding a negative.', 'sign-of-first': 'Different signs cancel: subtract the sizes, then take the sign of the one further from zero.', 'count-error': 'The same rules work as for integers: rewrite subtraction as adding the opposite, then use the signs.' }[tag] || ''; };
    q.explain = { steps: (op === '-' ? ['Subtracting is adding the opposite: ' + E + ' = ' + fmt(a) + ' + ' + P(c) + '.'] : []).concat([K.sg(a) * K.sg(c) >= 0 ? 'Same signs: add the sizes and keep the sign.' : 'Different signs: subtract the sizes; the sign is that of the number further from zero.', 'So ' + E + ' = ' + fmt(ans) + '.']) };
    q.fig = K.modelFig(q, null, null); q.fig = null;
    return q;
  }
  function story(R) {
    var a = nz(-20, 15, R), b = nz(-15, 25, R), s = STORY[Math.floor(R() * STORY.length)](a, b); if (!s) return null;
    var q = K.calcQ(a, '+', b, { level: 3, kind: 'story', text: s, key: 's' + a + ',' + b });
    q.tip = (function (t) { return function (tag) { return t(tag) || ''; }; })(q.tip);
    return q;
  }
  function three(R) {
    var a = nz(-20, 20, R), b = nz(-20, 20, R), c = nz(-20, 20, R), o1 = R() < 0.5 ? '+' : '-', o2 = R() < 0.5 ? '+' : '-';
    var m = o1 === '+' ? a + b : a - b, ans = o2 === '+' ? m + c : m - c, E = f(a) + ' ' + K.sym(o1) + ' ' + p(b) + ' ' + K.sym(o2) + ' ' + p(c);
    if (Math.abs(ans) > 99) return null;
    var q = { key: 't' + E, kind: 'three', level: 3, a: a, b: b, c: c, ans: ans, signed: true, places: ['t', 'o'], tools: [] };
    q.eq = [f(a), K.sym(o1), p(b), K.sym(o2), p(c), '=', '?']; q.text = 'What is ' + E + '?'; q.say = K.say(q.text);
    var r = f(a) + ' + ' + p(o1 === '+' ? b : -b) + ' + ' + p(o2 === '+' ? c : -c);
    q.check = function (v) { q.answered = true; return v === ans; };
    q.detect = function (v) { if (v === ans) return null; if (v === -ans) return 'wrong-sign-of-larger'; var w = a + b + c; if (v === w && (o1 === '-' && b < 0 || o2 === '-' && c < 0)) return 'ignore-double-sign'; return Math.abs(v - ans) === 1 ? 'slip' : 'count-error'; };
    q.tip = function (tag) { return { 'wrong-sign-of-larger': 'Check the sign at the end: ' + r + ' = ' + f(ans) + '.', 'ignore-double-sign': 'Taking away a negative adds. Rewrite: ' + r + '.', 'slip': 'So close. Rewrite as additions and check: ' + r + ' = ' + f(ans) + '.', 'count-error': 'Rewrite every subtraction as adding the opposite: ' + r + '. Then work left to right.' }[tag] || ''; };
    q.explain = { steps: ['Rewrite as additions: ' + r + '.', 'Left to right: ' + f(a) + ' + ' + p(o1 === '+' ? b : -b) + ' = ' + f(m) + ', then ' + f(m) + ' + ' + p(o2 === '+' ? c : -c) + ' = ' + f(ans) + '.'] };
    q.fig = K.modelFig(q, null, { mat: false, line: K.lineFor([a, m, ans]), arrows: [a, o1 === '+' ? b : -b, o2 === '+' ? c : -c], eq: r + ' = ' + f(ans) });
    return q;
  }
  function make(score, R, recent) {
    var level = score < 30 ? 1 : score < 60 ? 2 : score < 90 ? 3 : 4;
    return K.pick(function (R) {
      var r = R(), op = R() < 0.5 ? '+' : '-';
      // autoFrac: g23/practice.js draws the fractions (2/5 + (−3/5)) stacked; q.choices stay plain text
      if (level === 4 && r < 0.45) { var rq = rational(R); if (rq) rq.autoFrac = true; return rq; }
      if (level >= 3 && r < (level === 4 ? 0.65 : 0.3)) return three(R);
      if (level >= 3 && r < (level === 4 ? 0.8 : 0.55)) return story(R);
      var hi = level === 1 ? 7 : level === 2 ? 12 : 40, a = nz(-hi, hi, R), b = nz(-hi, hi, R);
      if (level === 1 && (op === '+' ? Math.abs(a) + Math.abs(b) > 14 : Math.abs(a) + Math.abs(b) > 12)) return null;
      return q4(a, op, b, Math.min(level, 3), R);
    }, R, recent);
  }
  function board(q, R) {
    var x = K.boardPair(q, function (R) { return { a: K.nz(-5, 5, R), b: K.nz(-5, 5, R) }; }, R), op = q.op || (R() < 0.5 ? '+' : '-');
    var lvl = q.level || 3;
    return { title: op === '+' ? 'Adding integers' : 'Subtracting integers', steps: K.boardCalc(x.a, op, x.b, K.modeFor(lvl)) };
  }
  function audit(q) {
    if (q.kind === 'decimal' || q.kind === 'fraction') return q.choices[q.ans] === q.exact ? '' : 'rational answer';
    if (q.kind === 'three') return Math.abs(q.ans) <= 99 ? '' : 'too big';
    if (q.op && q.ans !== K.val(q.a, q.op, q.b)) return 'answer';
    return '';
  }
  G23Practice.register({ id: 'g7-integers', module: 'g7-integers', title: 'Mixed review', make: make, board: board, boardAudit: K.boardAudit, audit: audit });
})();
