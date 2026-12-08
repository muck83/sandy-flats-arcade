/* Practice to 100, g4-frac-equiv: Same top or same bottom (the research's step 6: compare with the same denominator or
   the same numerator). 0-39: the same denominator, with the two strips drawn; 40-69: the same numerator, with the
   strips; 70-89: symbols only, either kind; 90-100 (gold): justify (choose the reason) or a word context.
   Tags: reverse-rule (3/8 > 5/8), bigger-denominator-bigger (1/8 > 1/5), numerators-only (calls 3/5 and 3/8 equal).
   Whiteboard: two strips on the same whole, the pieces compared, then the rule in words. */
(function () {
  var K = window.G23G4F, ri = K.ri, fs = K.fs, T = K.T, F = K.F;
  function pair(kind, R) {
    if (kind === 'den') { var d = K.pickOne([4, 5, 6, 8, 10, 12], R), a = ri(1, d - 1, R), b = ri(1, d - 1, R); while (b === a) b = ri(1, d - 1, R); return [[a, d], [b, d]]; }
    var n = ri(1, 5, R), ds = [2, 3, 4, 5, 6, 8, 10, 12].filter(function (x) { return x > n; }), d1 = K.pickOne(ds, R), d2 = K.pickOne(ds, R);
    while (d2 === d1) d2 = K.pickOne(ds, R);
    return [[n, d1], [n, d2]];
  }
  var CTX = [
    function (a, b) { return 'Lina drank ' + fs(a) + ' of a bottle of water. Omar drank ' + fs(b) + ' of the same kind of bottle. Who drank more?'; },
    function (a, b) { return 'Reem walked ' + fs(a) + ' km to the souq. Yousef walked ' + fs(b) + ' km. Who walked farther?'; },
    function (a, b) { return 'In Diriyah, one group has toured ' + fs(a) + ' of the old town and another group ' + fs(b) + '. Which group has toured more?'; }
  ];
  var WHO = [['Lina', 'Omar'], ['Reem', 'Yousef'], ['The first group', 'The second group']];
  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4;
    var p = K.pick(function (R) {
      var kind = level === 1 ? 'den' : level === 2 ? 'num' : R() < 0.5 ? 'den' : 'num', pr = pair(kind, R), form = level < 4 ? 'sym' : R() < 0.5 ? 'why' : 'story';
      return { pr: pr, kind: kind, form: form, c: ri(0, CTX.length - 1, R), key: fs(pr[0]) + '?' + fs(pr[1]) + form };
    }, R, recent);
    var a = p.pr[0], b = p.pr[1], q;
    if (p.form === 'sym') q = K.cmpQ(a, b, { key: p.key, kind: 'cmp-' + p.kind, level: level, model: level < 3 ? 'strips' : null });
    else {
      var big = K.val(a) > K.val(b) ? a : b, small = big === a ? b : a, opts;
      q = { key: p.key, kind: 'cmp-' + p.form, level: 4, a: a, b: b, input: 'choice', tools: [] };
      if (p.form === 'why') {
        q.text = 'Which reason shows that ' + fs(big) + ' > ' + fs(small) + '?';
        opts = p.kind === 'den' ? [{ t: 'The pieces are the same size, and ' + big[0] + ' pieces are more than ' + small[0], ok: true }, { t: 'Smaller numbers mean bigger pieces', tag: 'reverse-rule' }, { t: 'They have the same bottom number, so they are equal', tag: 'numerators-only' }]
          : [{ t: K.ords(big[1]) + ' are bigger pieces than ' + K.ords(small[1]) + ', and both have ' + big[0], ok: true }, { t: small[1] + ' is more than ' + big[1], tag: 'bigger-denominator-bigger' }, { t: 'Both have ' + big[0] + ' on top, so they are equal', tag: 'numerators-only' }];
        opts[0].t = opts[0].t.charAt(0).toUpperCase() + opts[0].t.slice(1);
      } else {
        q.text = CTX[p.c](a, b); var w = WHO[p.c];
        opts = [{ t: w[0], ok: K.val(a) > K.val(b), tag: K.tagFor(a, b, 0) }, { t: w[1], ok: K.val(b) > K.val(a), tag: K.tagFor(a, b, 1) }, { t: 'The same', tag: K.tagFor(a, b, 2) }];
      }
      q.say = K.say(q.text);
      if (p.form === 'why') opts = K.shuffle(opts, R);
      q.choices = opts.map(function (o) { return o.t; }); q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true);
      q.check = function (i) { return i === q.ans; };
      q.detect = function (i) { return i === q.ans ? null : opts[i].tag === 'slip' ? (p.kind === 'den' ? 'reverse-rule' : 'bigger-denominator-bigger') : opts[i].tag; };
      q.tip = function (tag) { return K.tip(tag, { a: a, b: b }); };
      q.explain = { steps: K.cmpWhy(a, b).steps };
    }
    q.pkind = p.kind;
    return q;
  }
  function board(q, R) {
    var pr; for (var g = 0; g < 30; g++) { pr = pair(q.pkind, R); if (fs(pr[0]) !== fs(q.a)) break; }
    var a = pr[0], b = pr[1], X = 70, W = 400, r = K.rel(a, b), den = q.pkind === 'den', steps = [];
    steps.push({ say: 'Compare ' + fs(a) + ' and ' + fs(b) + '. Draw both on the same whole.', ink: K.strip(X, 50, W, 46, a[1], a[0]).concat(K.strip(X, 120, W, 46, b[1], b[0]), F(520, 52, a[0], a[1], 'small'), F(520, 122, b[0], b[1], 'small')) });
    steps.push({ say: den ? 'Both are ' + K.ords(a[1]) + ', so every piece is the same size.' : 'Both have ' + a[0] + ' shaded. But ' + K.ords(Math.min(a[1], b[1])) + ' are bigger pieces than ' + K.ords(Math.max(a[1], b[1])) + '.', ink: [T(270, 214, den ? 'same-sized pieces' : 'same number of pieces, different sizes', 'small')] });
    steps.push({ say: den ? a[0] + ' pieces against ' + b[0] + ' pieces: the one with more pieces is greater.' : 'The shading that reaches farther is greater: fewer, bigger pieces.', ink: [{ t: 'line', x1: X + W * K.val(a), y1: 40, x2: X + W * K.val(a), y2: 176, cls: 'hop back', style: 'stroke-dasharray:6 4' }, { t: 'line', x1: X + W * K.val(b), y1: 40, x2: X + W * K.val(b), y2: 176, cls: 'hop', style: 'stroke-dasharray:6 4' }] });
    steps.push({ say: 'So ' + fs(a) + ' ' + r + ' ' + fs(b) + '. ' + (den ? 'Same bottom: compare the tops.' : 'Same top: the smaller bottom number is greater.'), ink: [T(300, 284, fs(a) + ' ' + r + ' ' + fs(b), 'big good'), K.ring(190, 228, 220, 80)] });  // (tall enough for stacked fractions)
    return { title: den ? 'Same bottom number' : 'Same top number', steps: steps };
  }
  function audit(q) {
    if (q.pkind === 'den' ? q.a[1] !== q.b[1] : q.a[0] !== q.b[0]) return 'not a same-' + q.pkind + ' pair';
    if (K.same(q.a, q.b)) return 'equal pair';
    if (q.input === 'choice' && q.choices.length === 3 && q.kind.indexOf('cmp-den') === 0 || q.kind.indexOf('cmp-num') === 0) { if (q.ans !== K.symAns(q.a, q.b)) return 'key'; }
    if (q.level < 3 && !q.fig) return 'model missing';
    return '';
  }
  G23Practice.register({ id: 'g4f-same', make: make, board: board, boardAudit: K.boardAudit, audit: audit });
})();
