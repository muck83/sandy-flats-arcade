/* Practice to 100, g4-frac-equiv: Join pieces to simplify (the research's step 5: 6/8 = 3/4 by grouping parts).
   0-39: the split strip is drawn (heavy lines show the bigger parts): 6/8 = ?/4; 40-69: symbols only, a missing top
   number; 70-89: a missing bottom number (8/12 = 2/?); 90-100 (gold): which is the simplest form? (an equal but not
   simplest choice, a subtract-the-same choice, a divide-only-one-number choice). Tags: additive-equivalence (took the
   same away from both), one-part-scaled, gave-multiplier, not-simplest. Whiteboard: the pieces joined in groups,
   ÷m on the top and the bottom. */
(function () {
  var K = window.G23G4F, ri = K.ri, fs = K.fs, T = K.T, F = K.F;
  function base(R) { for (var g = 0; g < 60; g++) { var d = K.pickOne([2, 3, 4, 5, 6], R), n = ri(1, d - 1, R); if (K.gcd(n, d) === 1) return [n, d]; } return [3, 4]; }
  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4;
    var p = K.pick(function (R) { var f = base(R), m = ri(2, level === 1 ? 4 : 5, R); if (f[1] * m > 24) m = 2; var o = { f: f, m: m }; o.key = fs(f) + '/' + m + ':' + level; return o; }, R, recent);
    var n = p.f[0], d = p.f[1], m = p.m, N = n * m, D = d * m, q;
    if (level < 4) {
      var which = level === 3 ? 'd' : 'n';
      q = { key: p.key, kind: 'simplify-' + which, level: level, n: n, d: d, m: m, N: N, D: D, which: which, tools: [] };
      q.ans = which === 'n' ? n : d;
      q.eq = which === 'n' ? [K.fr(N, D), '=', K.fr('?', d)] : [K.fr(N, D), '=', K.fr(n, '?')];
      q.text = level === 1 ? 'Join every ' + m + ' pieces into one part. ' + fs([N, D]) + ' = how many ' + K.ords(d) + '?' : 'What number is missing?';
      q.say = K.say(level === 1 ? q.text : which === 'n' ? fs([N, D]) + ' = how many ' + K.ords(d) + '?' : fs([N, D]) + ' = ' + n + ' over what number?');
      if (level === 1) q.fig = K.html(K.FS({ num: n, den: d, split: m, models: ['strip', 'area'], compact: true }));
      q.places = ['t', 'o'];
      q.check = function (v) { return v === q.ans; };
      q.detect = function (v) {
        if (v === q.ans) return null;
        if (which === 'n') { if (v === N - (D - d)) return 'additive-equivalence'; if (v === N) return 'one-part-scaled'; if (v === m) return 'gave-multiplier'; }
        else { if (v === D - (N - n)) return 'additive-equivalence'; if (v === D) return 'one-part-scaled'; if (v === m) return 'gave-multiplier'; }
        return 'slip';
      };
      q.tip = function (tag) { return tag === 'additive-equivalence' ? 'Taking the same number away from the top and the bottom changes the amount. Divide both by the same number instead.' : tag === 'one-part-scaled' ? 'Joining every ' + m + ' pieces makes ' + m + ' times fewer pieces in all and ' + m + ' times fewer shaded. Divide both numbers by ' + m + '.' : K.tip(tag, { m: m }); };
      q.explain = { steps: [(which === 'n' ? D + ' ÷ ' + d + ' = ' + m : N + ' ÷ ' + n + ' = ' + m) + ': join every ' + m + ' pieces into one part.', 'Divide the ' + (which === 'n' ? 'top' : 'bottom') + ' by ' + m + ' too: ' + (which === 'n' ? N + ' ÷ ' + m + ' = ' + n : D + ' ÷ ' + m + ' = ' + d) + '.', 'So ' + fs([N, D]) + ' = ' + fs([n, d]) + '.'] };
      if (level === 2) K.reveal(q, K.FS({ num: n, den: d, split: m, models: ['strip'], compact: true }));
    } else {
      q = { key: p.key, kind: 'simplify-simplest', level: 4, n: n, d: d, m: m, N: N, D: D, input: 'choice', tools: [] };
      q.text = 'Which is ' + fs([N, D]) + ' in simplest form?'; q.say = K.say(q.text); q.eq = [K.fr(N, D), '=', '?'];
      var opts = [{ f: [n, d], ok: true }, { f: [N - (D - d), d], tag: 'additive-equivalence' }, { f: [n, D], tag: 'one-part-scaled' }];
      if (m === 4) opts.push({ f: [n * 2, d * 2], tag: 'not-simplest' });
      opts = opts.filter(function (o, i) { return o.f[0] > 0 && (i === 0 || !(K.same(o.f, [n, d]) && o.tag !== 'not-simplest')); });
      opts = opts.filter(function (o, i) { return opts.findIndex(function (x) { return fs(x.f) === fs(o.f); }) === i; });
      opts = K.shuffle(opts.slice(0, 4), R);
      q.choices = opts.map(function (o) { return fs(o.f); }); q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true);
      q.check = function (i) { return i === q.ans; };
      q.detect = function (i) { return i === q.ans ? null : opts[i].tag; };
      q.tip = function (tag) { return tag === 'additive-equivalence' ? 'Taking the same number away from the top and the bottom changes the amount. Divide both by the same number instead.' : K.tip(tag, { m: m }); };
      q.explain = { steps: ['Find the biggest number that divides ' + N + ' and ' + D + ': ' + m + '.', N + ' ÷ ' + m + ' = ' + n + ' and ' + D + ' ÷ ' + m + ' = ' + d + '.', fs([n, d]) + ' cannot be joined any further, so it is the simplest form.'] };
    }
    return q;
  }
  function board(q, R) {
    var f, m;
    for (var g = 0; g < 40; g++) { f = base(R); m = ri(2, 3, R); if (f[1] * m <= 18 && !(f[0] === q.n && f[1] === q.d)) break; }
    var n = f[0], d = f[1], N = n * m, D = d * m, X = 70, W = 460, steps = [];
    steps.push({ say: 'Here is ' + fs([N, D]) + ': ' + N + ' of ' + D + ' pieces shaded.', ink: K.strip(X, 50, W, 50, D, N).concat(F(560, 54, N, D, 'small')) });
    steps.push({ say: 'Join every ' + m + ' pieces into one bigger part. Now there are ' + D + ' ÷ ' + m + ' = ' + d + ' parts.', ink: K.strip(X, 140, W, 50, d, n) });
    steps.push({ say: 'The shaded pieces join too: ' + N + ' ÷ ' + m + ' = ' + n + '.', ink: K.flat([F(170, 240, N, D, ''), [T(225, 262, '='), T(285, 232, N + '÷' + m, 'small red'), { t: 'line', x1: 250, y1: 247, x2: 320, y2: 247, cls: 'axis' }, T(285, 275, D + '÷' + m, 'small red'), T(350, 262, '=')], F(410, 240, n, d, 'good')]) });
    steps.push({ say: 'The shaded part is the same. ' + fs([N, D]) + ' = ' + fs([n, d]) + (q.level === 4 ? ', and ' + fs([n, d]) + ' cannot be joined any further: simplest form.' : '.'), ink: [K.ring(130, 212, 330, 84)] });
    return { title: 'Join the pieces', steps: steps };
  }
  function audit(q) {
    if (!K.same([q.n, q.d], [q.N, q.D]) || K.gcd(q.n, q.d) !== 1) return 'numbers';
    if (q.level < 4 && q.ans !== (q.which === 'n' ? q.n : q.d)) return 'answer';
    if (q.level === 4 && q.choices[q.ans] !== fs([q.n, q.d])) return 'key';
    if (q.level === 4) for (var i = 0; i < q.choices.length; i++) { var s = q.choices[i].split('/').map(Number); if (i !== q.ans && K.same(s, [q.n, q.d]) && q.detect(i) !== 'not-simplest') return 'equal choice not tagged'; }
    return '';
  }
  G23Practice.register({ id: 'g4f-simplify', make: make, board: board, boardAudit: K.boardAudit, audit: audit });
})();
