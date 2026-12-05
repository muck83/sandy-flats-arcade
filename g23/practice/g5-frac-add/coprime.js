/* Practice to 100, g5-frac-add: Thirds and fourths (step 4: denominators with no common factor, 1/3 + 1/4). 0-39: with the
   ruler picture; 40-79: no picture, and choose the sum (the add-across and add-numerators-multiply-denominators answers
   are among the choices); 80-100: bigger denominators (sevenths, ninths) and a missing denominator. Whiteboard: the
   six-step example with an incorrect example (add-across) to critique, fading at 40 and 80. */
(function () {
  var K = window.G23G5FA;
  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 80 ? 2 : 3;
    var p = K.fresh(function (R) { var x = K.pair('coprime', R, { big: level === 3, under1: level === 1 }); x.form = level === 2 && R() < 0.4 ? 'choice' : level === 3 && R() < 0.35 ? 'den' : 'num'; x.key += x.form; return x; }, R, recent);
    var a = p.a, b = p.b, D = a.d * b.d;
    if (p.form === 'choice') {
      var N = K.inU(a, D) + K.inU(b, D), q = { key: p.key, a: a, b: b, op: '+', D: D, kind: 'coprime-choice', level: level };
      q.text = 'What is ' + K.str(a) + ' + ' + K.str(b) + '?'; q.say = K.spk(q.text); q.eq = [K.mx(a), '+', K.mx(b), '=', '?'];
      var opts = [{ t: N + '/' + D, ok: true }, { t: (a.n + b.n) + '/' + (a.d + b.d), tag: 'add-across' }, { t: (a.n + b.n) + '/' + D, tag: 'add-num-multiply-den' }];
      K.choiceQ(q, opts, R);
      q.explain = { steps: ['Rename in ' + K.ords(D) + ': ' + K.str(a) + ' = ' + K.inU(a, D) + '/' + D + ' and ' + K.str(b) + ' = ' + K.inU(b, D) + '/' + D + '.', 'Add the ' + K.ords(D) + ': ' + N + '/' + D + '.'] };
      return q;
    }
    return K.dialQ({ a: a, b: b, op: '+', ask: p.form, D: D, kind: 'coprime-' + p.form, level: level, key: p.key, fig: level === 1 ? K.figU({ a: a, b: b, op: '+', unit: D, eq: 'plain' }) : null });
  }
  function board(q, R) {
    var p; do { p = K.pair('coprime', R, { under1: true }); } while (p.key === K.str(q.a) + '+' + K.str(q.b));
    return { title: 'A unit that fits both', steps: K.sketch(p.a, p.b, '+', { fade: q.level - 1, wrong: q.level >= 2 }) };
  }
  function audit(q) { if (K.gcd(q.a.d, q.b.d) !== 1) return 'not coprime'; if (q.input === 'choice') { var c = q.choices[q.ans].split('/'); return Math.abs(+c[0] / +c[1] - K.val(q.a) - K.val(q.b)) < 1e-9 ? '' : 'choice key'; } return K.auditQ(q); }
  G23Practice.register({ id: 'g5fa-coprime', make: K.withFig(make), board: board, audit: audit, boardAudit: K.boardAudit });
})();
