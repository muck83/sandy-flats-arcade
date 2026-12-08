/* Practice to 100, sub-1000: Take away hundreds and tens (no breaking). 0-39: take away hundreds (740 − 300);
   40-79: take away hundreds and tens (586 − 240); 80-100 (gold): also "240 less than 586" and a missing number of
   hundreds and tens (586 − ? = 346). Only the hundreds and tens digits change; the ones stay.
   Tags (the kit's, as in the sub-1000 lesson): op-confusion, slip, count-error (a place mixed up).
   Whiteboard: the kit's base-ten blocks (squares, sticks, dots) on another pair of the same kind. */
(function () {
  var K = window.G23Sub1000, H = K.H, T = K.T, O = K.O;
  function tipFor(tag, a, b) {
    if (tag === 'count-error') return b + ' is ' + K.hun(H(b)) + (T(b) ? ' and ' + K.ten(T(b)) : '') + '. Take away ' + (T(b) ? 'the hundreds, then the tens' : 'the hundreds') + '. The ones stay ' + O(a) + '.';
    if (tag === 'slip') return 'So close! Count the ' + (T(b) ? 'hundreds and tens' : 'hundreds') + ' again: ' + K.hun(H(a)) + ' take away ' + K.hun(H(b)) + (T(b) ? ', and ' + K.ten(T(a)) + ' take away ' + K.ten(T(b)) : '') + '.';
    return K.tip(tag, a, b);
  }
  function make(score, R, recent) {
    var level = K.level(score);
    var p = K.fresh(function (R) {
      var kind = level === 1 ? 'hundreds' : level === 2 ? 'hundredstens' : (R() < 0.3 ? 'hundreds' : 'hundredstens');
      var form = level === 3 ? K.pickOne(['plain', 'less', 'missing'], R) : 'plain', n = K.pair(kind, R, level);
      n.form = form; n.key = n.a + '-' + n.b + (form === 'plain' ? '' : ':' + form); return n;
    }, R, recent);
    var a = p.a, b = p.b, c = a - b, form = p.form;
    var q = K.subQ(a, b, { key: p.key, kind: 'hundreds-' + form, level: level, steps: 'jumps' });
    q.form = form;
    q.tip = function (tag) { return tipFor(tag, a, b); };
    q.explain.steps = q.explain.steps.slice(0, -1).concat(['The ones stay ' + O(a) + '. So ' + a + ' − ' + b + ' = ' + c + '.']);
    if (form === 'less') { q.text = 'What is ' + b + ' less than ' + a + '?'; q.say = q.text; q.eq = null; }
    if (form === 'missing') {
      q.ans = b; q.eq = [a, '−', '?', '=', c]; q.text = 'What number is missing?'; q.say = a + ' minus what number equals ' + c + '?';
      q.check = function (v) { return v === b; };
      q.detect = function (v) { if (v === b) return null; if (v === a + c) return 'op-confusion'; var d = Math.abs(v - b); return d === 1 || d === 10 || d === 100 ? 'slip' : 'count-error'; };
      q.tip = function (tag) {
        return { 'op-confusion': 'The missing number is how much was taken away, so it is less than ' + a + '.', 'slip': 'So close! Count the jumps back from ' + a + ' to ' + c + ' again.',
          'count-error': 'Jump back from ' + a + ' to ' + c + '. How many hundreds? How many tens? Together they make the missing number.' }[tag] || '';
      };
      q.explain = { steps: ['Start at ' + a + ' and jump back to ' + c + '.', 'That is ' + K.hun(H(b)) + ' and ' + K.ten(T(b)) + ': ' + b + '.', 'So ' + a + ' − ' + b + ' = ' + c + '.'], line: { start: a, to: c, hops: K.hopsOf(b) } };
    }
    return q;
  }
  function board(q, R) {
    var kind = q.b % 100 ? 'hundredstens' : 'hundreds', p;
    for (var g = 0; g < 60; g++) { p = K.pair(kind, R, q.level); if ((p.a !== q.a || p.b !== q.b) && T(p.a) && O(p.a)) break; }
    return { title: kind === 'hundreds' ? 'Taking away hundreds' : 'Taking away hundreds and tens', steps: K.blocksSketch(p.a, p.b) };
  }
  function audit(q) {
    var a = q.a, b = q.b;
    if (b % 10 || b < 100 || a > 999 || K.needsBreak(a, b) || a - b < 1) return 'not hundreds and tens without breaking: ' + a + ' − ' + b;
    if (q.level === 1 && b % 100) return 'level 1 takes away hundreds only';
    if (q.level === 2 && !(b % 100)) return 'level 2 takes away hundreds and tens';
    if (q.level < 3 && q.form !== 'plain') return 'word forms only in gold';
    if (q.ans !== (q.form === 'missing' ? b : a - b)) return 'answer';
    return '';
  }
  G23Practice.register({ id: 's1k-hundreds', make: make, board: board, boardAudit: K.boardAudit, audit: audit, lineMax: 1000, jumps: [100, 10, 1] });
})();
