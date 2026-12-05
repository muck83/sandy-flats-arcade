/* Practice to 100, g4-frac-equiv: Mixed review (the module's own id keeps its records). The research's interleaving
   level: question types that look alike are mixed so the student must choose the method. 0-29: missing numbers and
   same-bottom comparisons; 30-59: also same-top comparisons, 1/2 as a benchmark and simplifying; 60-89: also unlike
   bottom numbers; 90-100: also ordering three and one-piece-short pairs. Built from the kit's shared builders, so the
   tags and tips match the single skills. Whiteboard: the matching kit example (split, or two ways to compare). */
(function () {
  var K = window.G23G4F, ri = K.ri, fs = K.fs;
  function proper(R, ds) { for (var g = 0; g < 50; g++) { var d = K.pickOne(ds, R), n = ri(1, d - 1, R); if (K.gcd(n, d) === 1) return [n, d]; } return [2, 3]; }
  function kindFor(score, R) {
    var r = R();
    if (score < 30) return r < 0.5 ? 'missing' : 'den';
    if (score < 60) return r < 0.25 ? 'missing' : r < 0.45 ? 'den' : r < 0.65 ? 'num' : r < 0.85 ? 'half' : 'simplify';
    if (score < 90) return r < 0.2 ? 'missing' : r < 0.35 ? 'num' : r < 0.5 ? 'half' : r < 0.65 ? 'simplify' : 'unlike';
    return r < 0.15 ? 'missing' : r < 0.3 ? 'half' : r < 0.5 ? 'unlike' : r < 0.65 ? 'gap' : r < 0.8 ? 'simplify' : 'order';
  }
  function one(kind, score, R) {
    var level = score < 30 ? 1 : score < 60 ? 2 : score < 90 ? 3 : 4, f, q;
    if (kind === 'missing') { f = proper(R, [2, 3, 4, 5, 6, 8]); var m = ri(2, 5, R), w = score >= 60 && R() < 0.4 ? 'd' : 'n'; q = K.missQ(f[0], f[1], m, w, { level: level, kind: 'mix-missing' }); q.mk = 'missing'; }
    else if (kind === 'simplify') { f = proper(R, [2, 3, 4, 5, 6]); var k = ri(2, 4, R); q = K.missQ(f[0], f[1], k, 'n', { level: level, kind: 'mix-simplify', key: fs([f[0] * k, f[1] * k]) + '=?/' + f[1] }); q.ans = f[0]; q.eq = [K.fr(f[0] * k, f[1] * k), '=', K.fr('?', f[1])]; q.say = K.say(fs([f[0] * k, f[1] * k]) + ' = how many ' + K.ords(f[1]) + '?');
      var N = f[0] * k, D = f[1] * k, n = f[0], d = f[1];
      q.detect = function (v) { return v === n ? null : v === N - (D - d) ? 'additive-equivalence' : v === N ? 'one-part-scaled' : v === k ? 'gave-multiplier' : 'slip'; };
      q.explain = { steps: [D + ' ÷ ' + d + ' = ' + k + ': join every ' + k + ' pieces.', N + ' ÷ ' + k + ' = ' + n + '.', 'So ' + fs([N, D]) + ' = ' + fs([n, d]) + '.'] }; q.mk = 'missing'; q.n = n; q.d = d; }
    else if (kind === 'order') { var l; for (var g = 0; g < 60; g++) { l = [proper(R, [3, 4, 5, 6, 8]), proper(R, [3, 4, 6, 8, 10]), proper(R, [2, 4, 5, 8, 12])]; if (!K.same(l[0], l[1]) && !K.same(l[1], l[2]) && !K.same(l[0], l[2]) && Math.abs(K.val(l[0]) - K.val(l[1])) > 0.04 && Math.abs(K.val(l[1]) - K.val(l[2])) > 0.04 && Math.abs(K.val(l[0]) - K.val(l[2])) > 0.04) break; } q = K.orderQ(l, 'up', { level: level, R: R, kind: 'mix-order' }); q.mk = 'order'; }
    else {
      var a, b;
      if (kind === 'den') { var dd = K.pickOne([4, 5, 6, 8, 10, 12], R); a = [ri(1, dd - 1, R), dd]; do { b = [ri(1, dd - 1, R), dd]; } while (b[0] === a[0]); }
      else if (kind === 'num') { var nn = ri(1, 4, R), ds = [3, 4, 5, 6, 8, 10, 12].filter(function (x) { return x > nn; }); a = [nn, K.pickOne(ds, R)]; do { b = [nn, K.pickOne(ds, R)]; } while (b[1] === a[1]); }
      else if (kind === 'half') { do { a = proper(R, [3, 5, 7, 8, 9, 12]); b = proper(R, [4, 5, 6, 10, 12]); } while ((K.val(a) - 0.5) * (K.val(b) - 0.5) >= 0 || a[1] === b[1]); }
      else if (kind === 'gap') { var d1 = K.pickOne([3, 4, 5, 6], R), d2 = K.pickOne([7, 8, 9, 10, 12], R); a = [d1 - 1, d1]; b = [d2 - 1, d2]; }
      else { var d0 = K.pickOne([2, 3, 4, 5, 6], R), D0 = d0 * ri(2, 3, R); if (D0 > 12) D0 = d0 * 2; a = [ri(1, d0 - 1, R), d0]; b = [ri(1, D0 - 1, R), D0]; }
      if (R() < 0.5) { var t = a; a = b; b = t; }
      q = K.cmpQ(a, b, { level: level, kind: 'mix-cmp-' + kind }); q.mk = 'cmp';
    }
    return q;
  }
  function make(score, R, recent) {
    for (var g = 0; g < 60; g++) { var q = one(kindFor(score, R), score, R); if (recent.indexOf(q.key) < 0) return q; }
    return one('missing', score, R);
  }
  function board(q, R) {
    if (q.mk === 'missing') { var f; for (var g = 0; g < 30; g++) { f = proper(R, [2, 3, 4, 5, 6]); if (fs(f) !== fs([q.n, q.d])) break; } return { title: 'Split every part', steps: K.splitBoard(f[0], f[1], ri(2, 3, R), score(q) < 60 ? 'full' : 'symbols') }; }
    var a, b; for (var h = 0; h < 30; h++) { a = proper(R, [3, 4, 5, 8]); b = proper(R, [3, 4, 6, 8, 12]); if (!K.same(a, b) && a[1] !== b[1] && K.lcm(a[1], b[1]) <= 24) break; }
    return { title: 'Two ways to compare', steps: K.cmpBoard(a, b) };
  }
  function score(q) { return q.level === 1 ? 0 : q.level === 2 ? 30 : 60; }
  function audit(q) {
    if (q.mk === 'cmp' && q.ans !== K.symAns(q.a, q.b)) return 'cmp key';
    if (q.mk === 'missing' && q.kind === 'mix-missing' && q.ans !== (q.which === 'n' ? q.n * q.m : q.d * q.m)) return 'missing key';
    if (q.mk === 'missing' && q.kind === 'mix-simplify' && q.ans !== q.n) return 'simplify key';
    return '';
  }
  G23Practice.register({ id: 'g4-frac-equiv', module: 'g4-frac-equiv', title: 'Mixed review', make: make, board: board, boardAudit: K.boardAudit, audit: audit });
})();
