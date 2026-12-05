/* Practice to 100, g7-integers: Add with different signs. 0-39: −7 + 3 with the counters shown (zero pairs ringed);
   40-69: symbols, sizes to 12; 70-89: sizes to 45; 90-100 (gold): three terms with mixed signs (−7 + 12 + (−9)).
   Tags: sign-of-first (−7 + 3 = −10: added the sizes), wrong-sign-of-larger (−2 + 9 = −7), slip, count-error.
   Whiteboard: zero pairs cancel on the mat and the arrows go back and forth, fading to the line and to symbols; at
   level 2 it is sometimes Ravi's mistake (−7 + 3 = −10) to find. */
(function () {
  var K = window.G23Int, ri = K.ri, nz = K.nz, f = K.f, p = K.p;
  function three(level, R) {
    var a = nz(-20, 20, R), b = nz(-20, 20, R), c = nz(-20, 20, R);
    if (K.sg(a) === K.sg(b) && K.sg(b) === K.sg(c)) return null;
    var ans = a + b + c, E = f(a) + ' + ' + p(b) + ' + ' + p(c);
    if (!ans) return null;
    var q = { key: a + '+' + b + '+' + c, a: a, b: b, c: c, op: '+', ans: ans, kind: 'add3', level: level, signed: true, places: ['t', 'o'], tools: [] };
    q.eq = [f(a), '+', p(b), '+', p(c), '=', '?']; q.text = 'What is ' + E + '?'; q.say = K.say(q.text);
    q.check = function (v) { q.answered = true; return v === ans; };
    q.detect = function (v) { return v === ans ? null : v === -ans ? 'wrong-sign-of-larger' : v === Math.abs(a) + Math.abs(b) + Math.abs(c) || v === -(Math.abs(a) + Math.abs(b) + Math.abs(c)) ? 'sign-of-first' : Math.abs(v - ans) === 1 ? 'slip' : 'count-error'; };
    var P = [a, b, c].filter(function (x) { return x > 0; }).reduce(function (s, x) { return s + x; }, 0), N = ans - P;
    q.tip = function (tag) { return { 'wrong-sign-of-larger': 'Check the sign. Yellow ' + P + ', red ' + (-N) + ': there are more ' + (ans > 0 ? 'yellow' : 'red') + ', so the answer is ' + f(ans) + '.', 'sign-of-first': 'Different signs cancel. Put the positives together (' + P + ') and the negatives together (' + f(N) + '), then cancel the zero pairs.', 'slip': 'So close. Check: ' + P + ' + ' + p(N) + ' = ' + f(ans) + '.', 'count-error': 'Group them: positives make ' + P + ', negatives make ' + f(N) + '. Then ' + P + ' + ' + p(N) + ' = ' + f(ans) + '.' }[tag] || ''; };
    q.explain = { steps: ['Put the positives together: ' + P + '. Put the negatives together: ' + f(N) + '.', P + ' + ' + p(N) + ': ' + Math.min(P, -N) + ' zero pairs cancel.', 'So ' + E + ' = ' + f(ans) + '.'] };
    q.fig = K.modelFig(q, null, { mat: false, line: K.lineFor([a, a + b, ans]), arrows: [a, b, c], eq: E + ' = ' + f(ans) });
    return q;
  }
  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4;
    return K.pick(function (R) {
      if (level === 4) return three(level, R);
      var hi = level === 1 ? 9 : level === 2 ? 12 : 45, lo = level === 3 ? 8 : 1, a = ri(lo, hi, R), b = ri(1, hi, R);
      if (R() < 0.5) a = -a; else b = -b;
      if (R() < 0.5) { var t = a; a = b; b = t; }
      if (a + b === 0 && R() < 0.8) return null;
      return K.calcQ(a, '+', b, { level: level, model: level === 1, kind: 'add-diff' });
    }, R, recent);
  }
  function board(q, R) {
    if (q.level === 2 && R() < 0.4) return { title: 'Find the mistake', steps: K.boardMistake('diff') };
    var x = K.boardPair(q, function (R) { var a = ri(1, 6, R), b = ri(1, 6, R); if (a === b) b = a % 6 + 1; return R() < 0.5 ? { a: -a, b: b } : { a: a, b: -b }; }, R);
    return { title: 'Zero pairs cancel', steps: K.boardCalc(x.a, '+', x.b, K.modeFor(q.level)) };
  }
  function audit(q) {
    if (q.kind === 'add3') return q.ans === q.a + q.b + q.c ? '' : 'three terms';
    if (q.ans !== q.a + q.b) return 'answer';
    if (K.sg(q.a) * K.sg(q.b) >= 0) return 'signs should differ';
    return '';
  }
  G23Practice.register({ id: 'g7int-diff', make: make, board: board, boardAudit: K.boardAudit, audit: audit });
})();
