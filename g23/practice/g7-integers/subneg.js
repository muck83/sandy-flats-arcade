/* Practice to 100, g7-integers: Subtract a negative. 0-39: 3 − (−2) with the counters shown (a's counters and the zero
   pairs needed, so the student takes away red); 40-69: symbols, small numbers; 70-89: sizes to 40; 90-100 (gold): three
   terms (5 − (−3) − 9, −4 − (−8) + (−6)). Tags: ignore-double-sign (5 − (−3) = 2), slip, count-error. Whiteboard: add
   zero pairs, take away red, then the arrows: "subtracting −2 gave the same as adding 2"; at level 2 it is sometimes
   Sam's 5 − (−3) = 2. */
(function () {
  var K = window.G23Int, ri = K.ri, nz = K.nz, f = K.f, p = K.p;
  function three(R) {
    var a = nz(-15, 15, R), b = -ri(2, 15, R), c = nz(-15, 15, R), ans = a - b + c, E = f(a) + ' − ' + p(b) + (c > 0 ? ' − ' + c : ' + ' + p(c));
    if (c > 0) ans = a - b - c;
    var q = { key: E, a: a, b: b, c: c, op: '-', ans: ans, kind: 'sub3', level: 4, signed: true, places: ['t', 'o'], tools: [] };
    q.eq = E.split(' ').concat(['=', '?']); q.text = 'What is ' + E + '?'; q.say = K.say(q.text);
    var wrong = a + b + (c > 0 ? -c : c);
    q.check = function (v) { q.answered = true; return v === ans; };
    q.detect = function (v) { return v === ans ? null : v === wrong ? 'ignore-double-sign' : Math.abs(v - ans) === 1 ? 'slip' : 'count-error'; };
    var r = f(a) + ' + ' + (-b) + (c > 0 ? ' + ' + p(-c) : ' + ' + p(c));
    q.tip = function (tag) { return { 'ignore-double-sign': 'Taking away ' + p(b) + ' adds ' + (-b) + '. Rewrite it: ' + r + ' = ' + f(ans) + '.', 'slip': 'So close. Rewrite as additions: ' + r + ' = ' + f(ans) + '.', 'count-error': 'Change each subtraction into adding the opposite: ' + r + '. Then add left to right.' }[tag] || ''; };
    q.explain = { steps: ['Rewrite each subtraction as adding the opposite: ' + r + '.', 'Add left to right: ' + f(a) + ' + ' + (-b) + ' = ' + f(a - b) + ', then ' + f(a - b) + ' + ' + p(c > 0 ? -c : c) + ' = ' + f(ans) + '.', 'So ' + E + ' = ' + f(ans) + '.'] };
    q.fig = K.modelFig(q, null, { mat: false, line: K.lineFor([a, a - b, ans]), arrows: [a, -b, c > 0 ? -c : c], eq: r + ' = ' + f(ans) });
    return Math.abs(ans) <= 99 ? q : null;
  }
  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4;
    return K.pick(function (R) {
      if (level === 4) return three(R);
      var hi = level === 1 ? 7 : level === 2 ? 12 : 40, a = nz(-hi, hi, R), b = -ri(level === 3 ? 5 : 1, hi, R);
      if (level === 1 && (Math.abs(a) + Math.abs(b) > 14)) return null;
      return K.calcQ(a, '-', b, { level: level, model: level === 1, kind: 'sub-neg' });
    }, R, recent);
  }
  function board(q, R) {
    if (q.level === 2 && R() < 0.4) return { title: 'Find the mistake', steps: K.boardMistake('subneg') };
    var x = K.boardPair(q, function (R) { return { a: K.nz(-4, 5, R), b: -ri(1, 5, R) }; }, R);
    return { title: 'Taking away a negative', steps: K.boardCalc(x.a, '-', x.b, K.modeFor(q.level)) };
  }
  function audit(q) {
    if (q.kind === 'sub3') return q.b < 0 ? '' : 'second term should be negative';
    if (q.ans !== q.a - q.b || q.b >= 0) return 'answer';
    return '';
  }
  G23Practice.register({ id: 'g7int-subneg', make: make, board: board, boardAudit: K.boardAudit, audit: audit });
})();
