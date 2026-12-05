/* Practice to 100, g5-frac-add: Subtract mixed numbers with regrouping (step 8). 0-39: the regrouping step alone, with the
   picture (3 1/4 = 2 ?/4: a whole is 4 fourths, not 10); 40-69: the whole subtraction, same denominator (3 1/4 − 1 3/4 =
   1 ?/4); 70-89: unlike denominators; 90-100: choose the answer (swapping the fractions is mixed-flip; regrouping as 10
   parts is borrow-ten). Whiteboard: rename, cut a whole, take away, check. */
(function () {
  var K = window.G23G5FA;
  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4;
    var p = K.fresh(function (R) { var x = K.mixedPair('regroup', R, { same: level <= 2 }); if (level === 3 && x.a.d === x.b.d) return null; if (K.inU(x.a, x.D) - K.inU(x.b, x.D) < x.D) return null; x.key += level; return x; }, R, recent)
      || { a: K.M(3, 1, 4), b: K.M(1, 3, 4), D: 4, key: 'x' };
    var a = p.a, b = p.b, D = p.D, fa = a.n * D / a.d, fb = b.n * D / b.d;
    if (level === 4) {
      var N = K.inU(a, D) - K.inU(b, D), r = K.mixedOf(N, D), q = { key: p.key, a: a, b: b, op: '-', D: D, kind: 'mixsub-choice', level: 4 };
      q.text = 'What is ' + K.str(a) + ' − ' + K.str(b) + '?'; q.say = K.spk(q.text); q.eq = [K.mx(a), '−', K.mx(b), '=', '?'];
      var opts = [{ t: K.str(r), ok: true }, { t: K.str(K.M(a.w - b.w, fb - fa, D)), tag: 'mixed-flip' }, { t: K.str(K.M(a.w - 1 - b.w, fa + 10 - fb, D)), tag: 'borrow-ten' }];
      opts = opts.filter(function (o, i) { return i === 0 || o.t !== opts[0].t; });
      K.choiceQ(q, opts, R);
      q.explain = { steps: ['Rename in ' + K.ords(D) + ' if needed: ' + K.str(a) + ' = ' + a.w + ' ' + fa + '/' + D + ', ' + K.str(b) + ' = ' + b.w + ' ' + fb + '/' + D + '.', 'Not enough ' + K.ords(D) + ': cut 1 whole into ' + D + '/' + D + '. ' + a.w + ' ' + fa + '/' + D + ' = ' + (a.w - 1) + ' ' + (fa + D) + '/' + D + '.', 'Take away: ' + (a.w - 1 - b.w) + ' wholes and ' + (fa + D - fb) + '/' + D + ' = ' + K.str(r) + '.'] };
      return q;
    }
    return K.dialQ({ a: a, b: b, op: '-', ask: level === 1 ? 'regroup' : 'mixnum', D: D, kind: 'mixsub-' + (level === 1 ? 'regroup' : 'full'), level: level, key: p.key,
      fig: level === 1 ? K.figU({ a: a, b: b, op: '-', unit: D, regrouped: 1, eq: false }) : null,
      text: level === 1 ? 'To work out ' + K.str(a) + ' − ' + K.str(b) + ', first cut a whole: ' + K.str(a) + ' = ' + (a.w - 1) + ' ?/' + D : null });
  }
  function board(q, R) {
    var p; do { p = K.mixedPair('regroup', R, { same: q.level <= 2 }); } while (p.key === K.str(q.a) + '-' + K.str(q.b) || p.a.w > 4);
    return { title: 'Cutting a whole to take away', steps: K.sketch(p.a, p.b, '-', { fade: q.level >= 3 ? 1 : 0 }) };
  }
  function audit(q) {
    var D = q.D; if (q.a.n * D / q.a.d >= q.b.n * D / q.b.d) return 'no regrouping needed';
    if (q.input === 'choice') { var t = q.choices[q.ans], m = t.match(/^(\d+)(?: (\d+)\/(\d+))?$/); return m && Math.abs(+m[1] + (m[2] ? m[2] / m[3] : 0) - (K.val(q.a) - K.val(q.b))) < 1e-9 ? '' : 'choice key'; }
    return K.auditQ(q);
  }
  G23Practice.register({ id: 'g5fa-mixsub', make: K.withFig(make), board: board, audit: audit, boardAudit: K.boardAudit });
})();
