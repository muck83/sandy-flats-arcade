/* Practice to 100, sub-1000: Break a ten (563 − 128): the ones on top are fewer than the ones below, so one ten is broken
   into 10 ones; the tens and hundreds need no breaking. Zeros on top are left to "Subtract across zeros".
   0-39: one hundred taken away (563 − 128); 40-79: more hundreds (742 − 315); 80-100 (gold): also answers under 100
   (563 − 528 = 35) and "How much is 128 less than 563?".
   Tags (the kit's, as in the sub-1000 lesson): op-confusion, smaller-from-larger (568 − ... the ones done the wrong way,
   or the broken ten kept), slip, count-error. Whiteboard: base-ten blocks, breaking a ten into 10 ones. */
(function () {
  var K = window.G23Sub1000, H = K.H;
  function make(score, R, recent) {
    var level = K.level(score);
    var p = K.fresh(function (R) { var n = K.pair('breakten', R, level); n.form = level === 3 && R() < 0.3 ? 'less' : 'plain'; n.key = n.a + '-' + n.b + (n.form === 'less' ? ':less' : ''); return n; }, R, recent);
    var q = K.subQ(p.a, p.b, { key: p.key, kind: 'breakten-' + p.form, level: level, steps: 'columns' });
    q.form = p.form;
    if (p.form === 'less') { q.text = 'How much is ' + p.b + ' less than ' + p.a + '?'; q.say = q.text; q.eq = null; }
    return q;
  }
  function board(q, R) {
    var p; for (var g = 0; g < 60; g++) { p = K.pair('breakten', R, Math.min(q.level, 2)); if (p.a !== q.a || p.b !== q.b) break; }
    return { title: 'Breaking a ten', steps: K.blocksSketch(p.a, p.b) };
  }
  function audit(q) {
    var a = q.a, b = q.b;
    if (b < 100 || a > 999 || K.kindOf(a, b) !== 'breakten') return 'not a break-a-ten pair: ' + a + ' − ' + b;
    if (q.level === 1 && H(b) !== 1) return 'level 1 takes away one hundred';
    if (q.level < 3 && H(b) >= H(a)) return 'answers under 100 only in gold';
    if (q.ans !== a - b) return 'answer';
    return '';
  }
  G23Practice.register({ id: 's1k-breakten', make: make, board: board, boardAudit: K.boardAudit, audit: audit, lineMax: 1000, jumps: [100, 10, 1] });
})();
