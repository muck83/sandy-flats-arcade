/* Practice to 100, sub-1000: Break a ten and a hundred (523 − 178): the ones need a ten broken, and then the tens need a
   hundred broken. Zeros on top are left to "Subtract across zeros".
   0-39: one hundred taken away (523 − 178); 40-79: more hundreds (734 − 286); 80-100 (gold): also answers under 100
   (523 − 478 = 45) and "Take 178 away from 523" wording.
   Tags (the kit's, as in the sub-1000 lesson): op-confusion, smaller-from-larger, slip, count-error.
   Whiteboard: the place-value chart with written regrouping (crossed-out digits, new values above), as at the board. */
(function () {
  var K = window.G23Sub1000, H = K.H;
  function make(score, R, recent) {
    var level = K.level(score);
    var p = K.fresh(function (R) { var n = K.pair('both', R, level); n.form = level === 3 && R() < 0.3 ? 'take' : 'plain'; n.key = n.a + '-' + n.b + (n.form === 'take' ? ':take' : ''); return n; }, R, recent);
    var q = K.subQ(p.a, p.b, { key: p.key, kind: 'both-' + p.form, level: level, steps: 'columns' });
    q.form = p.form;
    if (p.form === 'take') { q.text = 'Take ' + p.b + ' away from ' + p.a + '. What is left?'; q.say = q.text; }
    return q;
  }
  function board(q, R) {
    var p; for (var g = 0; g < 60; g++) { p = K.pair('both', R, Math.min(q.level, 2)); if (p.a !== q.a || p.b !== q.b) break; }
    return { title: 'Breaking a ten and a hundred', steps: K.chartSketch(p.a, p.b) };
  }
  function audit(q) {
    var a = q.a, b = q.b;
    if (b < 100 || a > 999 || K.kindOf(a, b) !== 'both') return 'not a break-both pair: ' + a + ' − ' + b;
    if (q.level === 1 && H(b) !== 1) return 'level 1 takes away one hundred';
    if (q.level < 3 && H(a) - H(b) < 2) return 'answers under 100 only in gold';
    if (q.ans !== a - b) return 'answer';
    return '';
  }
  G23Practice.register({ id: 's1k-both', make: make, board: board, boardAudit: K.boardAudit, audit: audit, lineMax: 1000, jumps: [100, 10, 1] });
})();
