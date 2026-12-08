/* Practice to 100, g4-frac-equiv: Missing numerator or denominator (the research's step 4: 3/4 = ?/12).
   0-39: a missing top number with the strip drawn, already split (count the shaded pieces); 40-69: symbols only,
   including tenths to hundredths (3/10 = ?/100); 70-89: a missing bottom number (2/5 = 6/?); 90-100 (gold): word
   contexts (scoops in a recipe, laps of a race, seats on a Riyadh Metro car). Tags: additive-equivalence,
   one-part-scaled, gave-multiplier, slip. Whiteboard: the split strip above the equation, ×m on the top and the
   bottom; faded to symbols first from 40. */
(function () {
  var K = window.G23G4F, ri = K.ri, fs = K.fs;
  function base(R) { for (var g = 0; g < 60; g++) { var d = K.pickOne([2, 3, 4, 5, 6, 8, 10], R), n = ri(1, d - 1, R); if (K.gcd(n, d) === 1) return [n, d]; } return [3, 4]; }
  var CTX = [
    function (n, d, D) { return { text: 'A recipe needs ' + n + '/' + d + ' cup of milk. The only scoop holds 1/' + D + ' cup. How many scoops are needed?', which: 'n' }; },
    function (n, d, D) { return { text: 'Noura has run ' + n + '/' + d + ' of the track. The track is marked in ' + D + ' equal sections. How many sections has she run?', which: 'n' }; },
    function (n, d, D) { return { text: 'A Riyadh Metro car has ' + D + ' equal rows of seats. ' + n + '/' + d + ' of the rows are full. How many rows are full?', which: 'n' }; },
    function (n, d, D) { return { text: 'A date farm in Al-Ahsa splits a field into ' + D + ' equal plots. Palms cover ' + n + '/' + d + ' of the field. How many plots have palms?', which: 'n' }; }
  ];
  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4;
    var p = K.pick(function (R) {
      var f = base(R), m = ri(2, level === 1 ? 4 : 6, R);
      if (level === 2 && R() < 0.25) { f = [ri(1, 9, R), 10]; if (K.gcd(f[0], 10) !== 1) f = [K.pickOne([1, 3, 7, 9], R), 10]; m = 10; }
      if ((level === 1 && f[1] * m > 24) || (level === 4 && (f[1] * m > 16 || m > 4))) m = 2;
      if (f[1] * m > 60 && m !== 10) m = 2;
      var o = { f: f, m: m, c: ri(0, CTX.length - 1, R) }; o.key = fs(f) + 'x' + m + (level === 3 ? 'd' : 'n') + (level === 4 ? o.c : ''); return o;
    }, R, recent);
    var n = p.f[0], d = p.f[1], m = p.m, D = d * m;
    var which = level === 3 ? 'd' : 'n', o = { level: level, key: p.key };
    if (level === 4) { var c = CTX[p.c](n, d, D); o.text = c.text; o.kind = 'missing-word'; }
    var q = K.missQ(n, d, m, which, o);
    if (level === 4) q.eq = null;
    if (level === 2 && D <= 24) K.reveal(q, K.FS({ num: n, den: d, split: m, models: ['strip'], compact: true }));
    if (level === 1) { q.fig = K.html(K.FS({ num: n, den: d, split: m, models: ['strip', 'line'], eq: 'hide', hideNew: true, compact: true })); q.text = 'Each part is split into ' + m + '. ' + fs([n, d]) + ' = how many ' + K.ords(D) + '?'; q.say = K.say(q.text); }
    return q;
  }
  function board(q, R) {
    var f, m;
    for (var g = 0; g < 40; g++) { f = base(R); m = ri(2, 4, R); if (f[1] * m <= 24 && !(f[0] === q.n && f[1] === q.d)) break; }
    var steps = K.splitBoard(f[0], f[1], m, q.level === 1 ? 'full' : 'symbols');
    if (q.which === 'd') steps[0].say = 'A missing bottom number works the same way: find what the top was multiplied by, then do the same to the bottom. Here is an example with ' + fs(f) + '.';
    return { title: q.which === 'd' ? 'Missing bottom number' : 'Missing top number', steps: steps };
  }
  function audit(q) {
    var N = q.n * q.m, D = q.d * q.m;
    if (q.ans !== (q.which === 'n' ? N : D)) return 'answer';
    if (!K.same([q.n, q.d], [N, D])) return 'not equivalent';
    if (q.level === 1 && D > 24) return 'level 1 too fine to draw';
    if (q.level === 3 && q.which !== 'd') return 'level 3 should miss the bottom';
    return '';
  }
  G23Practice.register({ id: 'g4f-missing', make: make, board: board, boardAudit: K.boardAudit, audit: audit });
})();
