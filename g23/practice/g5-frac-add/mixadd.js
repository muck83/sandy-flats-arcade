/* Practice to 100, g5-frac-add: Add mixed numbers (step 7). 0-39: the same denominator, fractions adding to less than 1,
   with the picture (wholes as bars); 40-69: unlike denominators; 70-100: the fractions add to more than 1, so 1 whole is
   carried (1 2/3 + 1 1/2 = 3 ?/6), and choose the sum (dropping the wholes is whole-part-dropped). The whole number of
   the answer is shown; the dial asks for the numerator. Whiteboard: wholes and fractions on one scale. */
(function () {
  var K = window.G23G5FA;
  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 70 ? 2 : 3;
    var p = K.fresh(function (R) { var x = K.mixedPair(level === 3 && R() < 0.6 ? 'carry' : 'add', R, { same: level === 1 }); if (level >= 2 && x.a.d === x.b.d && R() < 0.8) return null; x.form = level === 3 && R() < 0.3 && x.a.n * x.D / x.a.d + x.b.n * x.D / x.b.d < x.D ? 'choice' : 'mixnum'; x.key += x.form; return x; }, R, recent)
      || { a: K.M(2, 1, 3), b: K.M(1, 1, 2), D: 6, form: 'mixnum', key: 'x' };
    var a = p.a, b = p.b, D = p.D;
    if (p.form === 'choice') {
      var fa = a.n * D / a.d, fb = b.n * D / b.d, q = { key: p.key, a: a, b: b, op: '+', D: D, kind: 'mixadd-choice', level: level };
      q.text = 'What is ' + K.str(a) + ' + ' + K.str(b) + '?'; q.say = K.spk(q.text); q.eq = [K.mx(a), '+', K.mx(b), '=', '?'];
      var opts = [{ t: (a.w + b.w) + ' ' + (fa + fb) + '/' + D, ok: true }, { t: (fa + fb) + '/' + D, tag: 'whole-part-dropped' }];
      var acr = (a.w + b.w) + ' ' + (a.n + b.n) + '/' + (a.d + b.d); if (acr !== opts[0].t) opts.push({ t: acr, tag: 'add-across' });
      K.choiceQ(q, opts, R);
      q.explain = { steps: ['Add the wholes: ' + a.w + ' + ' + b.w + ' = ' + (a.w + b.w) + '.', 'Add the fractions in ' + K.ords(D) + ': ' + fa + '/' + D + ' + ' + fb + '/' + D + ' = ' + (fa + fb) + '/' + D + '.', 'So ' + K.str(a) + ' + ' + K.str(b) + ' = ' + opts.filter(function (o) { return o.ok; })[0].t + '.'] };
      return q;
    }
    return K.dialQ({ a: a, b: b, op: '+', ask: 'mixnum', D: D, kind: 'mixadd-' + (K.inU(a, D) % D + K.inU(b, D) % D >= D ? 'carry' : 'plain'), level: level, key: p.key, fig: level === 1 ? K.figU({ a: a, b: b, op: '+', unit: D, eq: 'plain' }) : null });
  }
  function board(q, R) {
    var p; do { p = K.mixedPair(q.level === 3 ? 'carry' : 'add', R); } while (p.key === K.str(q.a) + '+' + K.str(q.b));
    var s = p.a.w + p.b.w <= 4 ? p : { a: K.M(1, p.a.n, p.a.d), b: K.M(1, p.b.n, p.b.d) };
    return { title: 'Adding mixed numbers', steps: K.sketch(s.a, s.b, '+', { fade: q.level - 1 }) };
  }
  function audit(q) { if (!q.a.w || !q.b.w) return 'not mixed numbers'; if (q.input === 'choice') { var c = q.choices[q.ans].match(/(\d+) (\d+)\/(\d+)/); return Math.abs(+c[1] + c[2] / c[3] - K.val(q.a) - K.val(q.b)) < 1e-9 ? '' : 'choice key'; } return K.auditQ(q); }
  G23Practice.register({ id: 'g5fa-mixadd', make: K.withFig(make), board: board, audit: audit, boardAudit: K.boardAudit });
})();
