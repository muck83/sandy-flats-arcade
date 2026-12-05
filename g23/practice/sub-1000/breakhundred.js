/* Practice to 100, sub-1000: Break a hundred (527 − 184): the ones are fine, but the tens on top are fewer than the tens
   below, so one hundred is broken into 10 tens. Zeros on top are left to "Subtract across zeros".
   0-39: one hundred taken away (527 − 184); 40-79: more hundreds (836 − 352); 80-100 (gold): also answers under 100
   (527 − 482 = 45) and "How much is 184 less than 527?".
   Tags (the kit's, as in the sub-1000 lesson): op-confusion, smaller-from-larger (tens done the wrong way, or the broken
   hundred kept), slip, count-error. Whiteboard: base-ten blocks, breaking a hundred into 10 tens. */
(function () {
  var K = window.G23Sub1000, H = K.H;
  function make(score, R, recent) {
    var level = K.level(score);
    var p = K.fresh(function (R) { var n = K.pair('breakhundred', R, level); n.form = level === 3 && R() < 0.3 ? 'less' : 'plain'; n.key = n.a + '-' + n.b + (n.form === 'less' ? ':less' : ''); return n; }, R, recent);
    var q = K.subQ(p.a, p.b, { key: p.key, kind: 'breakhundred-' + p.form, level: level, steps: 'columns' });
    q.form = p.form;
    if (p.form === 'less') { q.text = 'How much is ' + p.b + ' less than ' + p.a + '?'; q.say = q.text; q.eq = null; }
    return q;
  }
  function board(q, R) {
    var p; for (var g = 0; g < 60; g++) { p = K.pair('breakhundred', R, Math.min(q.level, 2)); if (p.a !== q.a || p.b !== q.b) break; }
    return { title: 'Breaking a hundred', steps: K.blocksSketch(p.a, p.b) };
  }
  function audit(q) {
    var a = q.a, b = q.b;
    if (b < 100 || a > 999 || K.kindOf(a, b) !== 'breakhundred') return 'not a break-a-hundred pair: ' + a + ' − ' + b;
    if (q.level === 1 && H(b) !== 1) return 'level 1 takes away one hundred';
    if (q.level < 3 && H(a) - H(b) < 2) return 'answers under 100 only in gold';
    if (q.ans !== a - b) return 'answer';
    return '';
  }
  G23Practice.register({ id: 's1k-breakhundred', make: make, board: board, boardAudit: K.boardAudit, audit: audit, lineMax: 1000, jumps: [100, 10, 1] });
})();
