/* Practice to 100, g5-frac-add: Mixed review (id 'g5-frac-add'). Interleaves the skills as the score grows (research:
   L5 interleaved with Grade 4 equivalence and comparison): 0-29 same and multiple denominators; 30-59 any unlike pair,
   adding and taking away; 60-89 mixed numbers, regrouping and a smaller common denominator; 90-100 also Grade 4
   equivalence (3/4 = ?/12) and which fraction is greater. Whiteboard: an example of the same kind. */
(function () {
  var K = window.G23G5FA, P = K.P;
  function kindFor(score, R) {
    var r = R();
    if (score < 30) return r < 0.4 ? 'like' : 'multiple';
    if (score < 60) return r < 0.35 ? 'coprime' : r < 0.65 ? 'sub' : r < 0.85 ? 'multiple' : 'lcd';
    if (score < 90) return r < 0.25 ? 'mixadd' : r < 0.5 ? 'mixsub' : r < 0.7 ? 'lcd' : r < 0.85 ? 'sub' : 'coprime';
    return r < 0.15 ? 'equiv' : r < 0.25 ? 'compare' : r < 0.45 ? 'mixsub' : r < 0.6 ? 'mixadd' : r < 0.8 ? 'lcd' : 'sub';
  }
  function make(score, R, recent) {
    var level = score < 30 ? 1 : score < 60 ? 2 : score < 90 ? 3 : 4;
    for (var g = 0; g < 60; g++) {
      var kind = kindFor(score, R), q = null;
      if (kind === 'equiv') {
        var d = K.pick([2, 3, 4, 5, 6], R), n = K.proper(d, R), m = K.pick([2, 3, 4], R);
        q = K.dialQ({ a: P(n, d), b: P(0, 1), op: '+', ask: 'num', D: d * m, kind: 'mixed-equiv', level: level, key: n + '/' + d + '=?/' + d * m });
        q.eq = [K.fr(n, d), '=', K.fr('?', d * m)]; q.text = 'Grade 4 review: ' + n + '/' + d + ' = ?/' + d * m; q.say = K.spk(q.text);
        q.slipTip = 'Each ' + K.ords(d).replace(/s$/, '') + ' splits into ' + m + ' ' + K.ords(d * m) + ', so multiply the top by ' + m + ' too.';
        q.explain = { steps: [d + ' × ' + m + ' = ' + d * m + ', so each part splits into ' + m + '.', n + ' × ' + m + ' = ' + n * m + ': ' + n + '/' + d + ' = ' + n * m + '/' + d * m + '.'] };
      } else if (kind === 'compare') {
        var x = K.pair('coprime', R), a = x.a, b = x.b; if (Math.abs(K.val(a) - K.val(b)) < 1e-9) continue;
        q = { key: 'cmp' + x.key, a: a, b: b, op: '+', D: a.d * b.d, kind: 'mixed-compare', level: level };
        q.text = 'Grade 4 review: which is greater, ' + K.str(a) + ' or ' + K.str(b) + '?'; q.say = K.spk(q.text);
        var bigA = K.val(a) > K.val(b);
        K.choiceQ(q, [{ t: K.str(a), ok: bigA, tag: bigA ? null : 'slip' }, { t: K.str(b), ok: !bigA, tag: bigA ? 'slip' : null }], R, true);
        q.slipTip = 'Rename both in ' + K.ords(a.d * b.d) + ': ' + K.inU(a, a.d * b.d) + '/' + a.d * b.d + ' and ' + K.inU(b, a.d * b.d) + '/' + a.d * b.d + '.';
        q.explain = { steps: [q.slipTip, 'So ' + K.str(bigA ? a : b) + ' is greater.'] };
      } else {
        q = SK[kind](score, R, recent);
      }
      if (!q || recent.indexOf(q.key) >= 0) continue;
      q.kind = /^mixed-/.test(q.kind || '') ? q.kind : 'mixed-' + (q.kind || kind); q.level = level; q.src = kind; return q;
    }
    return SK.like(10, R, []);
  }
  // the generators of the other skills, with this skill's score mapped onto theirs
  var SK = {
    like: function (s, R, rec) { return K.dialQ(likeP(R)); },
    multiple: function (s, R) { var p = K.pair('multiple', R, { under1: s < 30 }); return K.dialQ({ a: p.a, b: p.b, op: '+', ask: 'num', D: K.lcm(p.a.d, p.b.d), key: p.key, fig: s < 30 ? K.figU({ a: p.a, b: p.b, op: '+', unit: K.lcm(p.a.d, p.b.d), eq: 'plain' }) : null }); },
    coprime: function (s, R) { var p = K.pair('coprime', R); return K.dialQ({ a: p.a, b: p.b, op: '+', ask: s >= 60 && R() < 0.4 ? 'den' : 'num', D: p.a.d * p.b.d, key: p.key + 'c' }); },
    sub: function (s, R) { var p = K.pair(K.pick(['multiple', 'coprime', 'lcd'], R), R, { op: '-' }); return K.dialQ({ a: p.a, b: p.b, op: '-', ask: 'num', D: K.lcm(p.a.d, p.b.d), key: p.key }); },
    lcd: function (s, R) { var p = K.pair('lcd', R); return K.dialQ({ a: p.a, b: p.b, op: '+', ask: s >= 90 ? 'den' : 'num', D: K.lcm(p.a.d, p.b.d), key: p.key + 'l' }); },
    mixadd: function (s, R) { var p = K.mixedPair(R() < 0.5 ? 'carry' : 'add', R); return K.dialQ({ a: p.a, b: p.b, op: '+', ask: 'mixnum', D: p.D, key: p.key }); },
    mixsub: function (s, R) { var p = K.mixedPair('regroup', R); if (K.inU(p.a, p.D) - K.inU(p.b, p.D) < p.D) return null; return K.dialQ({ a: p.a, b: p.b, op: '-', ask: R() < 0.3 ? 'regroup' : 'mixnum', D: p.D, key: p.key }); }
  };
  function likeP(R) { var d = K.pick([4, 5, 6, 8, 10], R), n1 = K.ri(1, d - 1, R), n2 = K.ri(1, d - 1, R); return { a: P(n1, d), b: P(n2, d), op: '+', ask: n1 + n2 > d ? 'mixnum' : 'num', D: d, key: n1 + '+' + n2 + '/' + d }; }
  function board(q, R) {
    if (q.src === 'mixsub') { var m; do { m = K.mixedPair('regroup', R); } while (m.a.w > 4); return { title: 'Cutting a whole to take away', steps: K.sketch(m.a, m.b, '-', {}) }; }
    if (q.src === 'mixadd') { var c = K.mixedPair('add', R); return { title: 'Adding mixed numbers', steps: K.sketch(K.M(Math.min(c.a.w, 2), c.a.n, c.a.d), K.M(1, c.b.n, c.b.d), '+', {}) }; }
    var op = q.op === '-' && q.src !== 'equiv' ? '-' : '+', p;
    do { p = K.pair(q.src === 'lcd' ? 'lcd' : 'coprime', R, { op: op, under1: op === '+' }); } while (p.key === K.str(q.a) + op + K.str(q.b));
    return { title: op === '-' ? 'Taking away with a common unit' : 'Adding with a common unit', steps: K.sketch(p.a, p.b, op, { fade: q.level >= 3 ? 1 : 0, wrong: op === '+' && q.level <= 2 }) };
  }
  function audit(q) {
    if (q.kind === 'mixed-compare') return q.choices[q.ans] === K.str(K.val(q.a) > K.val(q.b) ? q.a : q.b) ? '' : 'compare key';
    if (q.kind === 'mixed-equiv') return q.ans * q.a.d === q.a.n * q.D ? '' : 'equivalence';
    return K.auditQ(q);
  }
  G23Practice.register({ id: 'g5-frac-add', make: K.withFig(make), board: board, audit: audit, boardAudit: K.boardAudit });
})();
