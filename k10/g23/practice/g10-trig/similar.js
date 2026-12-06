/* Practice to 100, g10-trig: Similar right triangles (the research's step 1, review). 0-39: a whole-number scale
   factor finds a missing side; 40-69: a scale factor such as 1.5 or 2.5 (where adding the difference gives a wrong
   answer); 70-89: are these two right triangles similar? (every side times the same number, or not); 90-100: a missing
   side of a Pythagorean-triple family, matched through the hypotenuse. Tags: additive-scale. Whiteboard: the two
   triangles, the matching sides, the scale factor, multiply, and a check that the side ratio is the same in both. */
(function () {
  var K = window.G23Trig10, ri = K.ri, pick = K.pick, TX = K.TX, W = K.W, COL = K.COL;
  var NAME = { a: 'short leg', b: 'long leg', c: 'hypotenuse' };
  function lens(t, m) { var c = Math.round(Math.sqrt(t[0] * t[0] + t[1] * t[1])); return { a: t[0] * m, b: t[1] * m, c: c * m }; }
  // a missing-side problem: small sides (s), factor f; known side kSide given in both, ask side aSide of the big one
  function gen(level, R) {
    for (var g = 0; g < 300; g++) {
      var t = pick(level >= 4 ? K.TRIPLES.slice(0, 5) : K.TRIPLES.slice(0, 3), R), m = level === 1 ? 1 : pick([1, 2], R), f = level === 1 ? pick([2, 3, 4, 5], R) : pick([1.5, 2.5, 3.5, 0.5], R);
      var s = lens(t, m), sides = ['a', 'b', 'c'], kSide = level >= 4 ? 'c' : pick(['a', 'b'], R), aSide = pick(sides.filter(function (x) { return x !== kSide && (level >= 4 || x !== 'c'); }), R);
      var big = { a: s.a * f, b: s.b * f, c: s.c * f };
      if ([big.a, big.b, big.c].some(function (v) { return v !== Math.round(v); }) || big[aSide] > 99 || big[aSide] < 2) continue;
      var add = s[aSide] + big[kSide] - s[kSide];
      if (add === big[aSide] || add < 0) continue;
      return { t: t, s: s, big: big, f: f, kSide: kSide, aSide: aSide, ans: big[aSide], key: 'sim' + s.a + '-' + s.b + '-' + f + kSide + aSide };
    }
    return null;
  }
  function cfgs(p, big, R) {
    var or = K.orient(R), sm = { a: '', b: '', c: '' }, bg = { a: '', b: '', c: '' };
    sm[p.kSide] = String(p.s[p.kSide]); sm[p.aSide] = String(p.s[p.aSide]); bg[p.kSide] = String(p.big[p.kSide]); bg[p.aSide] = big ? '?' : String(p.big[p.aSide]);
    // the smaller triangle is drawn smaller (at least half size, so its labels stay readable)
    var small = { legs: p.t, text: sm, roles: false, angleText: '', H: 200, scale: p.f > 1 ? Math.max(0.5, 1 / p.f) : 1 }, large = { legs: p.t, text: bg, roles: false, angleText: '', H: 200, rot: or.rot, flip: or.flip, scale: p.f > 1 ? 1 : Math.max(0.5, p.f) };
    return [small, large];
  }
  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4;
    if (level === 3) return simChoice(R, recent);
    var p = K.fresh(function (r) { return gen(level, r); }, R, recent), c = cfgs(p, true, R);
    var q = { key: p.key, kind: 'similar', level: level, p: p, ans: p.ans, places: K.places(p.ans), tools: [] };
    q.text = 'The two right triangles are similar. The ' + NAME[p.kSide] + ' ' + p.s[p.kSide] + ' matches ' + p.big[p.kSide] + '. What is the missing side?';
    q.say = q.text;
    q.fig = { node: K.figPair(c[0], c[1], 'Similar triangles: the same angles, every side multiplied by the same number.') };
    q.check = function (v) { return v === q.ans; };
    q.detect = function (v) { if (v === q.ans) return null; if (v === p.s[p.aSide] + p.big[p.kSide] - p.s[p.kSide]) return 'additive-scale'; if (Math.abs(v - q.ans) === 1) return 'slip'; return 'calc-error'; };
    q.tip = function (tag) { return tag === 'additive-scale' ? 'You added ' + (p.big[p.kSide] - p.s[p.kSide]) + ' to the side. Similar triangles grow by multiplying: ' + p.big[p.kSide] + ' ÷ ' + p.s[p.kSide] + ' = ' + p.f + ', so multiply by ' + p.f + '.' : K.tip(tag); };
    q.explain = { steps: ['Scale factor: ' + p.big[p.kSide] + ' ÷ ' + p.s[p.kSide] + ' = ' + p.f + '.', 'Multiply the matching side: ' + p.s[p.aSide] + ' × ' + p.f + ' = ' + p.ans + '.', 'Check: ' + p.s[p.aSide] + ' ÷ ' + p.s[p.kSide] + ' = ' + p.ans + ' ÷ ' + p.big[p.kSide] + '.'] };
    return q;
  }
  // are they similar? (legs multiplied by the same number, or the same amount added to both legs)
  function simChoice(R, recent) {
    var p = K.fresh(function (r) { var x = gen(2, r); if (x) x.key = 'sc' + x.key + (r() < 0.5 ? 'y' : 'n'); return x; }, R, recent), yes = /y$/.test(p.key), n = p.big.a - p.s.a;
    var other = yes ? { a: p.big.a, b: p.big.b } : { a: p.s.a + n, b: p.s.b + n };
    var c1 = { legs: p.t, text: { a: String(p.s.a), b: String(p.s.b), c: '' }, roles: false, angleText: '', H: 200 };
    var or = K.orient(R), c2 = { legs: [other.a, other.b], text: { a: String(other.a), b: String(other.b), c: '' }, roles: false, angleText: '', H: 200, rot: or.rot, flip: or.flip };
    var opts = [{ t: 'Yes: both legs are multiplied by ' + p.f, ok: yes, tag: yes ? null : 'additive-scale' }, { t: 'No: the legs do not grow by the same factor', ok: !yes, tag: 'calc-error' }, { t: 'Yes: both legs grow by the same amount', ok: false, tag: 'additive-scale' }];
    var q = { key: p.key, kind: 'similar-choice', level: 3, p: p, yes: yes, other: other, input: 'choice', tools: [], choices: opts.map(function (o) { return o.t; }), ans: yes ? 0 : 1 };
    q.text = 'Are these two right triangles similar?'; q.say = q.text;
    q.fig = { node: K.figPair(c1, c2, 'Legs ' + p.s.a + ' and ' + p.s.b + '; legs ' + other.a + ' and ' + other.b + '.') };
    q.check = function (i) { return i === q.ans; };
    q.detect = function (i) { return i === q.ans ? null : opts[i].tag || 'calc-error'; };
    q.tip = function (tag) { return tag === 'additive-scale' ? 'Adding the same amount to both legs changes the shape. Similar means both legs are multiplied by the same number: check ' + other.a + ' ÷ ' + p.s.a + ' and ' + other.b + ' ÷ ' + p.s.b + '.' : 'Divide each big leg by the matching small leg. If the answers match, the triangles are similar.'; };
    q.explain = { steps: [other.a + ' ÷ ' + p.s.a + ' = ' + +(other.a / p.s.a).toFixed(2) + ' and ' + other.b + ' ÷ ' + p.s.b + ' = ' + +(other.b / p.s.b).toFixed(2) + '.', yes ? 'The same, so the triangles are similar (scale factor ' + p.f + ').' : 'Different, so the triangles are not similar: their angles differ.'] };
    return q;
  }
  function board(q, R) {
    var p; do { p = gen(q.level === 1 ? 1 : 2, R); } while (p.key === q.p.key);
    var sc = K.wbScene(), t1 = K.wbTri({ legs: p.t, box: [24, 130, 134, 250], scene: sc }), t2 = K.wbTri({ legs: p.t, box: [170, 60, 330, 300], scene: sc });
    var l1 = {}, l2 = {}, rk = { a: 'opp', b: 'adj', c: 'hyp' };
    return { title: 'Similar triangles: multiply by the scale factor', steps: [
      { say: 'These right triangles are similar: the same angles, one an enlargement of the other.', ink: t1.outline().concat(t2.outline()) },
      { say: 'Match the sides. The ' + NAME[p.kSide] + ' is ' + p.s[p.kSide] + ' in the small one and ' + p.big[p.kSide] + ' in the big one.', ink: [t1.label(rk[p.kSide], String(p.s[p.kSide]), COL[rk[p.kSide]]), t2.label(rk[p.kSide], String(p.big[p.kSide]), COL[rk[p.kSide]]), t1.label(rk[p.aSide], String(p.s[p.aSide]), COL[rk[p.aSide]]), t2.label(rk[p.aSide], '?', COL.ang)] },
      { say: 'The scale factor is ' + p.big[p.kSide] + ' divided by ' + p.s[p.kSide] + ', which is ' + p.f + '. We multiply; we do not add.', ink: [W(0, 'scale factor'), W(1, p.big[p.kSide] + ' ÷ ' + p.s[p.kSide] + ' = ' + p.f)] },
      { say: 'Multiply the matching side: ' + p.s[p.aSide] + ' times ' + p.f + ' is ' + p.big[p.aSide] + '.', ink: [W(2, '? = ' + p.s[p.aSide] + ' × ' + p.f), W(3, '= ' + p.big[p.aSide], '#2E7D4F')] },
      { say: 'Check: inside each triangle the ratio is the same. ' + p.s[p.aSide] + ' over ' + p.s[p.kSide] + ' equals ' + p.big[p.aSide] + ' over ' + p.big[p.kSide] + '. That is why trig ratios work.', ink: [W(4, p.s[p.aSide] + '/' + p.s[p.kSide] + ' = ' + p.big[p.aSide] + '/' + p.big[p.kSide] + ' ✓', '#2E7D4F'), TX(450, 300, 'Adding ' + (p.big[p.kSide] - p.s[p.kSide]) + ' would give ' + (p.s[p.aSide] + p.big[p.kSide] - p.s[p.kSide]) + ' ✗', 'small', '#C0392B')] }] };
  }
  function audit(q) {
    var p = q.p;
    if (q.kind === 'similar') { if (p.s[p.aSide] * p.big[p.kSide] / p.s[p.kSide] !== q.ans) return 'answer not the scale-factor side'; if (q.detect(p.s[p.aSide] + p.big[p.kSide] - p.s[p.kSide]) !== 'additive-scale') return 'additive not tagged'; }
    else { var sim = Math.abs(q.other.a / p.s.a - q.other.b / p.s.b) < 1e-9; if (sim !== q.yes || (q.ans === 0) !== sim) return 'similar key wrong'; }
    return '';
  }
  G23Practice.register({ id: 'trig-similar', make: K.stack(make), board: K.stackBoard(board), audit: audit });
})();
