/* Practice to 100, g5-frac-mult: Mixed review (id 'g5-frac-mult', the interleaving level). Draws from every skill's
   maker, weighted to the harder kinds as the score grows; from 60 it also mixes in Grade 5 addition next to the same
   numbers multiplied (1/2 + 1/3 = ?/6 beside 1/2 × 1/3 = ?/6), so students must choose the operation. Whiteboard: the
   matching skill's board (the area model for an addition contrast question). */
(function () {
  var K = window.G23G5FM;
  var EARLY = ['groups', 'of', 'area', 'fracfrac'], LATE = ['groups', 'of', 'fracfrac', 'scale', 'mistake', 'stories', 'area', 'contrast', 'contrast'];
  function contrast(score, R) { // add or multiply the same pair
    var b = K.pick([2, 3, 4], R), d = K.pick([3, 5], R); if (b === d) d = 5;
    var a = 1, c = K.ri(1, d - 1, R), add = R() < 0.5, D = b * d, P = { type: 'ff', a: a, b: b, c: c, d: d };
    if (!add) { var q = K.ffQ(a, b, c, d, 'num', 3, '', R); q.kind = 'mix-contrast-x'; q.text = 'Careful, this one multiplies: ' + a + '/' + b + ' × ' + c + '/' + d + ' = ?/' + D; q.say = K.spk(q.text); return q; }
    var N = a * d + c * b, wr = {}; wr[a * c] = 'slip';
    var r = K.dialQ({ p: { type: 'add', a: a, b: b, c: c, d: d }, ans: N, ask: 'add', D: D, kind: 'mix-contrast-plus', level: 3, text: 'Careful, this one adds: ' + a + '/' + b + ' + ' + c + '/' + d + ' = ?/' + D, eq: [K.fr(a, b), '+', K.fr(c, d), '=', K.fr('?', D)], wrongs: wr,
      slipTip: 'This is adding, not multiplying: rename both in ' + K.ords(D) + ' (' + a * d + '/' + D + ' and ' + c * b + '/' + D + '), then add the tops.',
      steps: ['Adding needs the same unit: ' + a + '/' + b + ' = ' + a * d + '/' + D + ' and ' + c + '/' + d + ' = ' + c * b + '/' + D + '.', 'Add the ' + K.ords(D) + ': ' + a * d + ' + ' + c * b + ' = ' + N + '. So ' + N + '/' + D + '.', 'Multiplying would give ' + a * c + '/' + D + ', which is less than both fractions.'] });
    return r;
  }
  function make(score, R, recent) {
    var list = score < 40 ? EARLY : score < 60 ? LATE.slice(0, 7) : LATE;
    for (var g = 0; g < 60; g++) {
      var kind = list[Math.floor(R() * list.length)], q = kind === 'contrast' ? contrast(score, R) : K.M[kind](Math.min(99, score + (R() < 0.3 ? 20 : 0)), R, recent);
      q.key = kind + ':' + (q.key || q.text);
      if (recent.indexOf(q.key) < 0) { if (!/^mix-/.test(q.kind)) q.kind = 'mix-' + q.kind; return q; }
    }
    return K.M.groups(score, R, recent);
  }
  function audit(q) {
    if (q.kind === 'mix-contrast-plus') return Math.abs(q.ans / q.D - (q.p.a / q.p.b + q.p.c / q.p.d)) < 1e-9 ? '' : 'addition';
    var k = q.kind; q.kind = k.replace(/^mix-/, ''); var m = K.audit(q); q.kind = k; return m;
  }
  function board(q, R) { var k = q.kind; var qq = {}; for (var x in q) qq[x] = q[x]; qq.kind = k.replace(/^mix-/, ''); return K.boardFor(qq, R); }
  G23Practice.register({ id: 'g5-frac-mult', make: make, board: board, boardAudit: K.boardAudit, audit: audit });
})();
