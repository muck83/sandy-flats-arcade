/* Practice to 100, add-2d: Count on ones. A two-digit number plus a one-digit number.
   0-39: no new ten (42 + 5); 40-79: mostly crossing a ten (47 + 6), some without; 80-100 (gold): also "6 more than
   47" and the small number first (6 + 47: start from the bigger number and count on).
   Tags: count-start (counted the start number, ans - 1), forgot-regroup (crossed the ten but kept the tens digit,
   ans - 10), op-confusion (took away), slip (one too many, or a ten out), count-error. concat-ones cannot be typed
   on the two-place dial here, so it never occurs.
   Whiteboard: a number line with one small hop per one, labelled with the numbers we say, to the ten first. */
(function () {
  var K = window.G23Add2d, tens = K.tens, ones = K.ones, pl = K.pl;
  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 80 ? 2 : 3;
    var p = K.fresh(function (R) {
      var cross = level === 1 ? false : R() < (level === 2 ? 0.75 : 0.6), g = K.pair(cross ? 'onescross' : 'ones', R), form = level === 3 ? ['plain', 'more', 'swap'][Math.floor(R() * 3)] : 'plain';
      g.form = form; g.key = g.a + '-' + g.b + (form === 'swap' ? ':s' : ''); return g;
    }, R, recent);
    var a = p.a, b = p.b, ans = a + b, form = p.form, cross = K.makesTen(a, b), T = (tens(a) + 1) * 10;
    var q = K.addQ(a, b, { key: p.key, kind: 'ones-' + form, level: level, mode: 'count' });
    q.cross = cross;
    q.explain = cross
      ? { steps: ['Start at ' + a + '. Count on to the next ten: ' + a + ' + ' + (T - a) + ' = ' + T + '.', b + ' is ' + (T - a) + ' and ' + (b - (T - a)) + ', so ' + (b - (T - a)) + ' more: ' + T + ' + ' + (b - (T - a)) + ' = ' + ans + '.', 'So ' + a + ' + ' + b + ' = ' + ans + '.'], line: { start: a, to: ans } }
      : { steps: ['Start at ' + a + ' and count on ' + b + ': ' + (function () { var l = []; for (var i = 1; i <= b; i++) l.push(a + i); return l.join(', '); })() + '.', 'So ' + a + ' + ' + b + ' = ' + ans + '.'], line: { start: a, to: ans } };
    if (form === 'more') { q.text = 'What is ' + b + ' more than ' + a + '?'; q.say = q.text; q.eq = null; }
    if (form === 'swap') {
      q.eq = [b, '+', a, '=', '?']; q.text = 'What is ' + b + ' + ' + a + '?'; q.say = 'What is ' + b + ' plus ' + a + '?';
      q.explain.steps.unshift(b + ' + ' + a + ' is the same as ' + a + ' + ' + b + '. Start from the bigger number.');
    }
    return q;
  }
  function board(q, R) {
    var p; do { p = K.pair(q.cross ? 'onescross' : 'ones', R); } while (p.a === q.a && p.b === q.b);
    return { title: q.cross ? 'Counting on past a ten' : 'Counting on', steps: K.countOnSketch(p.a, p.b) };
  }
  function audit(q) {
    var a = q.a, b = q.b;
    if (b < 2 || b > 9 || a < 11 || a + b > 99) return 'numbers';
    if (q.ans !== a + b) return 'answer';
    if (q.level === 1 && K.makesTen(a, b)) return 'level 1 should not cross a ten';
    if (q.level < 3 && q.kind !== 'ones-plain') return 'form before gold';
    if (q.detect(a + b - 1) !== 'count-start') return 'count-start not read';
    return '';
  }
  G23Practice.register({ id: 'add2d-ones', make: make, board: board, boardAudit: K.boardAudit, audit: audit });
})();
