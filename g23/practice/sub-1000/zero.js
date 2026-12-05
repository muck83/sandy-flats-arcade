/* Practice to 100, sub-1000: Subtract across zeros. 0-39: a hundreds number take away a three-digit number (400 − 162);
   40-79: also a zero in the tens (503 − 127); 80-100 (gold): also a zero in the ones (560 − 128) and small numbers taken
   from a hundreds number (600 − 4, 700 − 26).
   Tags (the kit's, as in the sub-1000 lesson): across-zero (smaller from larger, or a break across the zero lost: answers
   off by 10, 90 or 100), op-confusion, slip, count-error.
   Whiteboard: the place-value chart with written regrouping: break a hundred into 10 tens, then a ten into 10 ones. */
(function () {
  var K = window.G23Sub1000, T = K.T, O = K.O;
  function make(score, R, recent) {
    var level = K.level(score);
    var p = K.fresh(function (R) { return K.pair('zero', R, level); }, R, recent);
    return K.subQ(p.a, p.b, { kind: 'zero', level: level, steps: 'columns' });
  }
  function board(q, R) {
    var p; for (var g = 0; g < 60; g++) { p = K.pair('zero', R, Math.min(q.level, 2)); if (p.a !== q.a || p.b !== q.b) break; }
    return { title: 'Subtracting across zeros', steps: K.chartSketch(p.a, p.b) };
  }
  function audit(q) {
    var a = q.a, b = q.b;
    if (a > 999 || a < 100 || b < 1 || a - b < 1 || K.kindOf(a, b) !== 'zero') return 'not an across-zero pair: ' + a + ' − ' + b;
    if (q.level === 1 && (a % 100 || b < 100)) return 'level 1 is a hundreds number take away a three-digit number';
    if (q.level === 2 && (b < 100 || T(a) !== 0)) return 'level 2 has a zero in the tens';
    if (q.level < 3 && O(a) === 0 && T(a) > 0) return 'zero in the ones only in gold';
    if (q.ans !== a - b) return 'answer';
    if (q.detect(K.sfl(a, b)) !== 'across-zero' && K.sfl(a, b) !== a - b) return 'smaller-from-larger not read as across-zero';
    return '';
  }
  G23Practice.register({ id: 's1k-zero', make: make, board: board, boardAudit: K.boardAudit, audit: audit, lineMax: 1000, jumps: [100, 10, 1] });
})();
