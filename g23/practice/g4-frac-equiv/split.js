/* Practice to 100, g4-frac-equiv: Split to make an equal fraction (the research's step 3: generate an equivalent
   fraction by splitting, model given). 0-39: the split is drawn (strip and tray, each part split into m): what is
   shaded now?; 40-69: only the fraction is drawn and the split is told; 70-89: symbols only (which fraction equals
   2/3?); 90-100 (gold): justify and critique: is Sam right that 2/3 = 4/5? why does splitting keep the amount?
   Tags: one-part-scaled, additive-equivalence. Whiteboard: the strip above the symbols, "each part splits into m"
   shown as ×m on the top and the bottom; faded by level (we split it, we choose the split, symbols first), and the
   gold level critiques Sam's added-2 example on two number lines. */
(function () {
  var K = window.G23G4F, ri = K.ri, fs = K.fs;
  function base(R, maxD) { for (var g = 0; g < 60; g++) { var d = K.pickOne([2, 3, 4, 5, 6], R), n = ri(1, d - 1, R); if (K.gcd(n, d) === 1 && d <= (maxD || 6)) return [n, d]; } return [2, 3]; }
  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4;
    var p = K.pick(function (R) {
      var f = base(R), m = ri(2, level >= 3 ? 5 : 4, R); if (f[1] * m > 24) m = 2;
      var o = { f: f, m: m, form: level < 4 ? 'name' : R() < 0.5 ? 'sam' : 'why', k: ri(1, 3, R) };
      o.key = fs(f) + 'x' + m + o.form + (o.form === 'sam' ? o.k : ''); return o;
    }, R, recent);
    var n = p.f[0], d = p.f[1], m = p.m, N = n * m, D = d * m, q = { key: p.key, kind: 'split-' + p.form, level: level, n: n, d: d, m: m, form: p.form, input: 'choice', tools: [] }, opts;
    if (p.form === 'name') {
      opts = [{ f: [N, D], ok: true }, { f: [n, D], tag: 'one-part-scaled' }, { f: [n + D - d, D], tag: 'additive-equivalence' }, { f: [N, d], tag: 'one-part-scaled' }];
      opts = opts.filter(function (o, i) { return i === 0 || !K.same(o.f, [n, d]); });
      opts = opts.filter(function (o, i) { return opts.findIndex(function (x) { return fs(x.f) === fs(o.f); }) === i; }).map(function (o) { return { t: fs(o.f), ok: o.ok, tag: o.tag }; });
      if (level === 1) { q.text = 'This was ' + fs([n, d]) + '. Each part is split into ' + m + '. What fraction is shaded now?'; q.fig = K.html(K.FS({ num: n, den: d, split: m, models: ['strip', 'area'], compact: true })); }
      else if (level === 2) { q.text = 'Split each part of ' + fs([n, d]) + ' into ' + m + ' equal pieces. Which fraction is equal to ' + fs([n, d]) + '?'; q.fig = K.html(K.FS({ num: n, den: d, models: ['strip'], compact: true })); }
      else { q.text = 'Multiply the top and the bottom of ' + fs([n, d]) + ' by ' + m + '. Which fraction do you get?'; q.eq = [K.fr(n, d), '=', '?']; }
    } else if (p.form === 'sam') {
      var A = [n + p.k, d + p.k];
      q.text = 'Sam says ' + fs([n, d]) + ' = ' + fs(A) + ', because he added ' + p.k + ' to the top and the bottom. Is he right?';
      opts = [{ t: 'No: ' + fs([n, d]) + ' = ' + fs([N, D]) + ', not ' + fs(A), ok: true }, { t: 'Yes: he added the same to both', tag: 'additive-equivalence' }];
      q.fig = K.lines([[n, d], A]); q.A = A;
    } else {
      q.text = 'Why is ' + fs([n, d]) + ' = ' + fs([N, D]) + '?'; q.fig = K.html(K.FS({ num: n, den: d, split: m, models: ['strip'], eq: true, compact: true }));
      opts = [{ t: 'Each part split into ' + m + ': ' + m + ' times the pieces, ' + m + ' times the shaded', ok: true }, { t: 'You add ' + (D - d) + ' to the top and the bottom', tag: 'additive-equivalence' }, { t: 'Only the bottom changes when the parts are split', tag: 'one-part-scaled' }];
    }
    q.say = K.say(q.text);
    opts = K.shuffle(opts, R);
    q.choices = opts.map(function (o) { return o.t; }); q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true);
    q.check = function (i) { return i === q.ans; };
    q.detect = function (i) { return i === q.ans ? null : opts[i].tag; };
    q.tip = function (tag) { return K.tip(tag, { m: m }); };
    if (p.form === 'sam') q.explain = { steps: [fs([n, d]) + ' and ' + fs(q.A) + ' are different points on the lines.', 'Multiplying keeps it equal: ' + fs([n, d]) + ' = ' + fs([N, D]) + '.'] };
    else if (p.form === 'why') q.explain = { steps: [d + ' × ' + m + ' = ' + D + ' pieces in all, ' + n + ' × ' + m + ' = ' + N + ' shaded.', 'The shaded amount is the same, so ' + fs([n, d]) + ' = ' + fs([N, D]) + '.'] };
    else q.explain = { steps: ['Splitting each part into ' + m + ' makes ' + d + ' × ' + m + ' = ' + D + ' pieces in all.', 'The shaded part becomes ' + n + ' × ' + m + ' = ' + N + ' pieces.', 'So ' + fs([n, d]) + ' = ' + fs([N, D]) + ': the same amount, a new name.'] };
    return q;
  }
  function board(q, R) {
    var f, m;
    for (var g = 0; g < 40; g++) { f = base(R, 6); m = ri(2, 4, R); if (f[1] * m <= 24 && !(f[0] === q.n && f[1] === q.d && m === q.m)) break; }
    if (q.level === 4 && q.form === 'sam') return { title: 'Find the mistake', steps: K.addMistakeBoard(f[0], f[1], ri(1, 2, R)) };
    var fade = q.level === 1 ? 'full' : q.level === 2 ? 'choose' : 'symbols';
    return { title: 'Split every part', steps: K.splitBoard(f[0], f[1], m, fade) };
  }
  function audit(q) {
    var r = q.choices[q.ans];
    if (q.form === 'name') { if (r !== fs([q.n * q.m, q.d * q.m])) return 'key ' + r; for (var i = 0; i < q.choices.length; i++) if (i !== q.ans) { var s = q.choices[i].split('/'); if (K.same([+s[0], +s[1]], [q.n, q.d])) return 'a second equal choice'; } }
    if (q.form === 'sam' && (K.same(q.A, [q.n, q.d]) || !/^No/.test(r))) return 'sam';
    if (q.level < 4 && q.form !== 'name') return 'justify before gold';
    if (q.level === 1 && !q.fig) return 'level 1 needs the model';
    if (q.level === 3 && q.fig) return 'level 3 is symbols only';
    return '';
  }
  G23Practice.register({ id: 'g4f-split', make: make, board: board, boardAudit: K.boardAudit, audit: audit });
})();
