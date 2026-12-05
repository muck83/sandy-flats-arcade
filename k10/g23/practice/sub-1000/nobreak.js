/* Practice to 100, sub-1000: Subtract three-digit numbers, no breaking (586 − 243): every digit on top is at least the
   one below. 0-39: a small number of hundreds taken away (586 − 213, up to 3 hundreds); 40-79: any pair with no breaking;
   80-100 (gold): also answers under 100 or with zeros (586 − 546 = 40) and "Take 243 away from 586" wording.
   Tags (the kit's, as in the sub-1000 lesson): op-confusion, slip, count-error.
   Whiteboard: the kit's base-ten blocks on another pair of the same level. */
(function () {
  var K = window.G23Sub1000, H = K.H;
  function make(score, R, recent) {
    var level = K.level(score);
    var p = K.fresh(function (R) { var n = K.pair('nobreak', R, level); n.form = level === 3 && R() < 0.3 ? 'take' : 'plain'; n.key = n.a + '-' + n.b + (n.form === 'take' ? ':take' : ''); return n; }, R, recent);
    var q = K.subQ(p.a, p.b, { key: p.key, kind: 'nobreak-' + p.form, level: level, steps: 'jumps' });
    q.form = p.form;
    if (p.form === 'take') { q.text = 'Take ' + p.b + ' away from ' + p.a + '. What is left?'; q.say = q.text; }
    return q;
  }
  function board(q, R) {
    var p; for (var g = 0; g < 60; g++) { p = K.pair('nobreak', R, Math.min(q.level, 2)); if (p.a !== q.a || p.b !== q.b) break; }
    return { title: 'Taking away hundreds, tens and ones', steps: K.blocksSketch(p.a, p.b) };
  }
  function audit(q) {
    var a = q.a, b = q.b;
    if (b < 100 || a > 999 || K.kindOf(a, b) !== 'nobreak' || a - b < 1) return 'not three-digit without breaking: ' + a + ' − ' + b;
    if (q.level === 1 && (H(b) > 3 || H(b) >= H(a))) return 'level 1 takes away at most 3 hundreds';
    if (q.level === 2 && H(b) >= H(a)) return 'answers under 100 only in gold';
    if (q.ans !== a - b) return 'answer';
    return '';
  }
  G23Practice.register({ id: 's1k-nobreak', make: make, board: board, boardAudit: K.boardAudit, audit: audit, lineMax: 1000, jumps: [100, 10, 1] });
})();
