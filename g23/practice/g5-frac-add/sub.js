/* Practice to 100, g5-frac-add: Subtract unlike denominators (step 5). 0-39: with the ruler picture (take-away: the
   second piece sits under the end of the first); 40-79: no picture, and choose the difference (subtract-across, 3/4 −
   1/3 = 2/1, is among the choices); 80-100: any pair, and a missing denominator. Whiteboard: a take-away example. */
(function () {
  var K = window.G23G5FA;
  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 80 ? 2 : 3;
    var p = K.fresh(function (R) {
      var x = K.pair(level === 1 ? K.pick(['multiple', 'coprime'], R) : K.pick(['multiple', 'coprime', 'lcd'], R), R, { op: '-' });
      x.form = level === 2 && R() < 0.4 && x.a.d > x.b.d && x.a.n > x.b.n ? 'choice' : level === 3 && R() < 0.35 ? 'den' : 'num'; x.key += x.form; return x;
    }, R, recent);
    var a = p.a, b = p.b, D = K.lcm(a.d, b.d), N = K.inU(a, D) - K.inU(b, D);
    if (p.form === 'choice') {
      var q = { key: p.key, a: a, b: b, op: '-', D: D, kind: 'sub-choice', level: level };
      q.text = 'What is ' + K.str(a) + ' − ' + K.str(b) + '?'; q.say = K.spk(q.text); q.eq = [K.mx(a), '−', K.mx(b), '=', '?'];
      var opts = [{ t: N + '/' + D, ok: true }, { t: (a.n - b.n) + '/' + (a.d - b.d), tag: 'subtract-across' }];
      if (a.n - b.n !== N) opts.push({ t: (a.n - b.n) + '/' + D, tag: 'rename-denominator-only' });
      opts = opts.filter(function (o, i) { var c = o.t.split('/'); return i === 0 || Math.abs(+c[0] / +c[1] - N / D) > 1e-9; });
      K.choiceQ(q, opts, R);
      q.explain = { steps: ['Rename in ' + K.ords(D) + ': ' + K.str(a) + ' = ' + K.inU(a, D) + '/' + D + ' and ' + K.str(b) + ' = ' + K.inU(b, D) + '/' + D + '.', 'Take away the ' + K.ords(D) + ': ' + N + '/' + D + '.', 'Check: the answer is less than ' + K.str(a) + '.'] };
      return q;
    }
    return K.dialQ({ a: a, b: b, op: '-', ask: p.form, D: D, kind: 'sub-' + p.form, level: level, key: p.key, fig: level === 1 ? K.figU({ a: a, b: b, op: '-', unit: D, eq: 'plain' }) : null });
  }
  function board(q, R) {
    var p; do { p = K.pair('coprime', R, { op: '-' }); } while (p.key === K.str(q.a) + '-' + K.str(q.b));
    return { title: 'Taking away with a common unit', steps: K.sketch(p.a, p.b, '-', { fade: q.level - 1 }) };
  }
  function audit(q) { if (q.op !== '-' || K.val(q.a) <= K.val(q.b)) return 'not a take-away'; if (q.input === 'choice') { var c = q.choices[q.ans].split('/'); return Math.abs(+c[0] / +c[1] - (K.val(q.a) - K.val(q.b))) < 1e-9 ? '' : 'choice key'; } return K.auditQ(q); }
  G23Practice.register({ id: 'g5fa-sub', make: K.withFig(make), board: board, audit: audit, boardAudit: K.boardAudit });
})();
