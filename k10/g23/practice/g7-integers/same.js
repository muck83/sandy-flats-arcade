/* Practice to 100, g7-integers: Add with the same sign. 0-39: −3 + (−4) with the counters shown (all red, nothing
   cancels); 40-69: symbols, sizes to 12 (a few with two positives); 70-89: sizes to 40; 90-100 (gold): three negatives
   (−6 + (−5) + (−9)). Tags: two-negs-positive (−3 + (−4) = 7), slip, count-error. Whiteboard: counters and the number
   line, then the line only, then symbols only; at level 2 it is sometimes Jo's mistake ("two negatives make a positive")
   to find. */
(function () {
  var K = window.G23Int, ri = K.ri, f = K.f, p = K.p;
  function three(level, R) {
    var a = -ri(3, 25, R), b = -ri(3, 25, R), c = -ri(3, 25, R), ans = a + b + c;
    if (ans < -99) return null;
    var q = { key: a + '+' + b + '+' + c, a: a, b: b, c: c, op: '+', ans: ans, kind: 'add3', level: level, signed: true, places: ['t', 'o'], tools: [] };
    q.eq = [f(a), '+', p(b), '+', p(c), '=', '?']; q.text = 'What is ' + f(a) + ' + ' + p(b) + ' + ' + p(c) + '?'; q.say = K.say(q.text);
    q.check = function (v) { q.answered = true; return v === ans; };
    q.detect = function (v) { return v === ans ? null : v === -ans ? 'two-negs-positive' : Math.abs(v - ans) === 1 ? 'slip' : 'count-error'; };
    q.tip = function (tag) { return { 'two-negs-positive': 'All three are negative: every one puts in more red counters. Nothing cancels, so the total is negative: ' + f(ans) + '.', 'slip': 'So close. Add the sizes again: ' + (-a) + ' + ' + (-b) + ' + ' + (-c) + ' = ' + (-ans) + '.', 'count-error': 'Add the sizes, ' + (-a) + ' + ' + (-b) + ' + ' + (-c) + ' = ' + (-ans) + ', and keep the negative sign.' }[tag] || ''; };
    q.explain = { steps: ['All three are negative, so nothing cancels.', 'Add the sizes: ' + (-a) + ' + ' + (-b) + ' + ' + (-c) + ' = ' + (-ans) + '.', 'So the total is ' + f(ans) + '.'] };
    q.fig = K.modelFig(q, null, { mat: false, line: K.lineFor([a, a + b, ans]), arrows: [a, b, c], eq: q.text.slice(8, -1) + ' = ' + f(ans) });
    return q;
  }
  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4;
    return K.pick(function (R) {
      if (level === 4) return three(level, R);
      var hi = level === 1 ? 9 : level === 2 ? 12 : 40, lo = level === 3 ? 10 : 1, a = -ri(lo, hi, R), b = -ri(level === 3 ? 3 : 1, hi, R);
      if (level === 2 && R() < 0.12) { a = -a; b = -b; }
      if (level === 1 && -a - b > 15) return null;
      return K.calcQ(a, '+', b, { level: level, model: level === 1, kind: a < 0 ? 'add-neg' : 'add-pos' });
    }, R, recent);
  }
  function board(q, R) {
    if (q.level === 2 && R() < 0.4) return { title: 'Find the mistake', steps: K.boardMistake('same') };
    var x = K.boardPair(q, function (R) { return { a: -ri(1, 6, R), b: -ri(1, 6, R) }; }, R);
    return { title: 'Adding negatives', steps: K.boardCalc(x.a, '+', x.b, K.modeFor(q.level)) };
  }
  function audit(q) {
    if (q.kind === 'add3') return q.ans === q.a + q.b + q.c && q.a < 0 && q.b < 0 && q.c < 0 ? '' : 'three terms';
    if (q.ans !== q.a + q.b) return 'answer';
    if (K.sg(q.a) !== K.sg(q.b)) return 'signs differ';
    if (q.level === 1 && Math.abs(q.ans) > 15) return 'level 1 too big for counters';
    return '';
  }
  G23Practice.register({ id: 'g7int-same', make: make, board: board, boardAudit: K.boardAudit, audit: audit });
})();
