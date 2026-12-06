/* Practice to 100, g10-trig: Same angle, same ratio (the research's steps 4 and 5). 0-39: two triangles with the same
   angle and different sizes; how do their ratios compare? 40-69: a family of similar triangles: use the ratio from one
   to find a side of another; 70-89: complementary angles, sin θ = cos(90° − θ) (dial or choice); 90-100: all of these
   mixed with "is sin 2θ = 2 sin θ?" checked against the table. Tags: size-dependent, additive-scale, opp-adj-swap,
   ratio-inverted, sin-as-variable. Whiteboard: nested similar triangles sharing the angle, with the ratio written for
   each (or, for complements, one triangle seen from both acute angles). */
(function () {
  var K = window.G23Trig10, ri = K.ri, pick = K.pick, TX = K.TX, W = K.W, COL = K.COL, tv = K.tv;
  function sizeQ(R, recent, level) {
    for (var g = 0; g < 60; g++) {
      var d = ri(15, 75, R), h1 = ri(3, 9, R), m = pick([2, 3, 4, 5], R), h2 = h1 * m, fn = pick(['sin', 'cos', 'tan'], R), key = 'size' + d + h1 + m + fn;
      if (recent.indexOf(key) >= 0) continue;
      var opts = K.shuffle([{ t: 'The same', ok: true }, { t: m + ' times as big in the larger one', tag: 'size-dependent' }, { t: 'Smaller in the larger one', tag: 'size-dependent' }], R);
      var c1 = { angle: d, k: h1, text: { a: '', b: '', c: String(h1) }, angleText: d + '°', roles: false, H: 190, scale: Math.max(0.5, 1 / m) }, or = K.orient(R), c2 = { angle: d, k: h2, text: { a: '', b: '', c: String(h2) }, angleText: d + '°', roles: false, H: 190, rot: or.rot, flip: or.flip };
      var q = { key: key, kind: 'size', level: level, d: d, fn: fn, input: 'choice', tools: [], choices: opts.map(function (o) { return o.t; }), ans: opts.map(function (o) { return !!o.ok; }).indexOf(true) };
      q.text = 'Both triangles have a ' + d + '° angle. Their hypotenuses are ' + h1 + ' and ' + h2 + '. How does ' + fn + ' ' + d + '° compare in the two triangles?'; q.say = q.text.replace(/°/g, ' degrees');
      q.fig = { node: K.figPair(c1, c2) };
      q.check = function (i) { return i === q.ans; };
      q.detect = function (i) { return i === q.ans ? null : opts[i].tag; };
      q.tip = function () { return 'The larger triangle is an enlargement: every side is ' + m + ' times as long, so ' + fn + ' = side ÷ side stays ' + tv(fn, d).toFixed(4) + '. It depends only on the angle.'; };
      q.explain = { steps: ['Same angle, so the triangles are similar: every side is multiplied by ' + m + '.', 'A ratio of two sides: (' + m + ' × side) ÷ (' + m + ' × side) is the same as side ÷ side.', 'So ' + fn + ' ' + d + '° ≈ ' + tv(fn, d).toFixed(4) + ' in both.'] };
      return q;
    }
    return null;
  }
  function familyQ(R, recent, level) {
    for (var g = 0; g < 80; g++) {
      var t = pick(K.TRIPLES.slice(0, 4), R), c = Math.round(Math.sqrt(t[0] * t[0] + t[1] * t[1])), f = pick([2, 3, 1.5, 2.5, 4], R), want = pick(['opp', 'adj'], R), have = pick(['hyp', want === 'opp' ? 'adj' : 'opp'], R);
      var s = { opp: t[0], adj: t[1], hyp: c }, b = { opp: t[0] * f, adj: t[1] * f, hyp: c * f };
      if (b[want] !== Math.round(b[want]) || b[have] !== Math.round(b[have]) || b[want] > 99) continue;
      var key = 'fam' + t.join('-') + f + want + have;
      if (recent.indexOf(key) >= 0) continue;
      var ratio = s[want] + '/' + s[have], q = { key: key, kind: 'family', level: level, s: s, b: b, want: want, have: have, f: f, ans: b[want], places: K.places(b[want]), tools: [] };
      q.text = 'Triangle P: ' + K.ROLE[want] + ' ' + s[want] + ', ' + K.ROLE[have] + ' ' + s[have] + '. Triangle Q has the same angle θ and its ' + K.ROLE[have] + ' is ' + b[have] + '. Find its ' + K.ROLE[want] + '.';
      q.say = q.text;
      var lab1 = { a: '', b: '', c: '' }, lab2 = { a: '', b: '', c: '' }, nm = { opp: 'a', adj: 'b', hyp: 'c' }, or = K.orient(R);
      lab1[nm[want]] = String(s[want]); lab1[nm[have]] = String(s[have]); lab2[nm[have]] = String(b[have]); lab2[nm[want]] = '?';
      q.fig = { node: K.figPair({ legs: t, text: lab1, roles: false, angleText: 'θ', H: 190, scale: f > 1 ? Math.max(0.5, 1 / f) : 1 }, { legs: t, text: lab2, roles: false, angleText: 'θ', H: 190, rot: or.rot, flip: or.flip }, 'P (left) and Q (right): the same angle θ.') };
      q.check = function (v) { return v === q.ans; };
      q.detect = function (v) { if (v === q.ans) return null; if (v === s[want] + b[have] - s[have]) return 'additive-scale'; if (v === s[want]) return 'size-dependent'; if (Math.abs(v - q.ans) === 1) return 'slip'; return 'calc-error'; };
      q.tip = function (tag) { return tag === 'size-dependent' ? 'Q is bigger, so its sides are bigger. Its ratio is the same: ' + K.ROLE[want] + ' ÷ ' + K.ROLE[have] + ' = ' + ratio + '.' : tag === 'additive-scale' ? 'The ratio stays the same, so multiply: ' + b[have] + ' × ' + ratio + ' = ' + q.ans + '. Adding the difference changes the ratio.' : K.tip(tag); };
      q.explain = { steps: ['Same angle, same ratio: ' + K.ROLE[want] + ' ÷ ' + K.ROLE[have] + ' = ' + ratio + ' in both triangles.', 'In Q: ? ÷ ' + b[have] + ' = ' + ratio + ', so ? = ' + b[have] + ' × ' + s[want] + ' ÷ ' + s[have] + ' = ' + q.ans + '.'] };
      return q;
    }
    return null;
  }
  function compQ(R, recent, level) {
    for (var g = 0; g < 80; g++) {
      var d = ri(10, 80, R), fn = pick(['sin', 'cos'], R), other = fn === 'sin' ? 'cos' : 'sin', asChoice = R() < 0.4, t = pick(K.TRIPLES.slice(0, 5), R), key = 'comp' + (asChoice ? 'c' + t.join('-') : d + fn);
      if (d === 45 || recent.indexOf(key) >= 0) continue;
      var q = { key: key, level: level, d: d, fn: fn, tools: [] };
      if (!asChoice) {
        q.kind = 'complement'; q.ans = 90 - d; q.places = ['t', 'o'];
        q.text = fn + ' ' + d + '° = ' + other + ' of which angle?'; q.say = fn + ' ' + d + ' degrees equals ' + other + ' of which angle?';
        q.fig = { node: K.figText('<p class="rt-big">' + fn + ' ' + d + '° = ' + other + ' ?°</p>') };
        q.check = function (v) { return v === q.ans; };
        q.detect = function (v) { return v === q.ans ? null : v === d ? 'opp-adj-swap' : Math.abs(v - q.ans) === 1 ? 'slip' : 'calc-error'; };
        q.tip = function (tag) { return tag === 'opp-adj-swap' ? other + ' ' + d + '° is not ' + fn + ' ' + d + '° (look at the table). The side opposite one acute angle is adjacent to the other, and the two acute angles add to 90°.' : K.tip(tag); };
        q.explain = { steps: ['The two acute angles of a right triangle add to 90°.', 'The side opposite one is adjacent to the other, so ' + fn + ' ' + d + '° = ' + other + ' (90° − ' + d + '°).', '90 − ' + d + ' = ' + (90 - d) + '.'] };
      } else {
        var c = Math.round(Math.sqrt(t[0] * t[0] + t[1] * t[1])), val = t[0] + '/' + c, cand = K.shuffle([{ t: t[0] + '/' + c, ok: true }, { t: t[1] + '/' + c, tag: 'opp-adj-swap' }, { t: c + '/' + t[0], tag: 'ratio-inverted' }], R);
        q.kind = 'complement-choice'; q.input = 'choice'; q.val = val; q.choices = cand.map(function (x) { return x.t; }); q.ans = cand.map(function (x) { return !!x.ok; }).indexOf(true);
        q.text = 'In right triangle ABC, sin A = ' + val + '. What is cos B?'; q.say = 'In right triangle A B C, sine A equals ' + val.replace('/', ' over ') + '. What is cos B?';
        q.fig = { node: K.figHTML({ legs: t, letters: true, roles: false, angleText: '', text: { a: '', b: '', c: '' }, H: 200 }, null, null, 'C is the right angle.') };
        q.check = function (i) { return i === q.ans; };
        q.detect = function (i) { return i === q.ans ? null : cand[i].tag; };
        q.tip = function (tag) { return tag === 'ratio-inverted' ? 'cos has the hypotenuse underneath.' : 'The side opposite A is BC, and BC is adjacent to B. So cos B = BC/AB = sin A.'; };
        q.explain = { steps: ['sin A = BC/AB = ' + val + '.', 'At B, BC is the adjacent side, so cos B = BC/AB.', 'cos B = sin A = ' + val + '.'] };
      }
      return q;
    }
    return null;
  }
  function doubleQ(R, recent, level) {
    for (var g = 0; g < 60; g++) {
      var d = ri(22, 42, R), sum = R() < 0.5, e = sum ? ri(22, 50, R) : d, key = 'dbl' + d + (sum ? '+' + e : 'x2');
      if (recent.indexOf(key) >= 0 || (sum && e === d) || d + e > 85) continue;
      var big = d + e, claim = sum ? 'sin ' + d + '° + sin ' + e + '° = sin ' + big + '°' : 'sin ' + big + '° = 2 × sin ' + d + '°', lhs = sum ? tv('sin', d) + tv('sin', e) : tv('sin', big), rhs = sum ? tv('sin', big) : 2 * tv('sin', d);
      if (Math.abs(lhs - rhs) < 0.05) continue;
      var opts = K.shuffle([{ t: 'No: ' + (sum ? (lhs).toFixed(2) + ' is not ' + rhs.toFixed(2) : rhs.toFixed(2) + ' is not ' + lhs.toFixed(2)), ok: true }, { t: 'Yes: sin works like multiplying', tag: 'sin-as-variable' }], R);
      var q = { key: key, kind: 'sin-claim', level: level, claim: claim, lhs: lhs, rhs: rhs, input: 'choice', tools: [], choices: opts.map(function (o) { return o.t; }), ans: opts.map(function (o) { return !!o.ok; }).indexOf(true) };
      q.text = 'Lina says ' + claim + '. Use the table. Is she right?'; q.say = q.text.replace(/°/g, ' degrees').replace(/×/g, 'times');
      var rows = [d, e, big].filter(function (x, i, a) { return a.indexOf(x) === i; }).sort(function (a, b) { return a - b; });
      q.fig = { node: K.figText('<p class="rt-big">' + claim + ' ?</p>' + (window.G23Fig ? G23Fig.trigtable({ angles: rows, fns: ['sin'] }) : '')) };
      q.check = function (i) { return i === q.ans; };
      q.detect = function (i) { return i === q.ans ? null : opts[i].tag; };
      q.tip = function () { return 'sin x is not "sin times x". The table shows the two sides are different numbers.'; };
      q.explain = { steps: ['From the table: ' + (sum ? 'sin ' + d + '° + sin ' + e + '° ≈ ' + lhs.toFixed(4) + ' and sin ' + big + '° ≈ ' + rhs.toFixed(4) : 'sin ' + big + '° ≈ ' + lhs.toFixed(4) + ' and 2 × sin ' + d + '° ≈ ' + rhs.toFixed(4)) + '.', 'They are different, so the claim is false: sin of an angle is a ratio, not a number times the angle.'] };
      return q;
    }
    return null;
  }
  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4, r = R();
    if (level === 1) return sizeQ(R, recent, 1);
    if (level === 2) return r < 0.75 ? familyQ(R, recent, 2) : sizeQ(R, recent, 2);
    if (level === 3) return r < 0.8 ? compQ(R, recent, 3) : familyQ(R, recent, 3);
    return r < 0.35 ? doubleQ(R, recent, 4) : r < 0.65 ? compQ(R, recent, 4) : r < 0.85 ? familyQ(R, recent, 4) : sizeQ(R, recent, 4);
  }
  function board(q, R) {
    if (/complement/.test(q.kind)) {
      var d; do { d = ri(20, 70, R); } while (d === q.d || d === 45);
      var tri = K.wbTri({ d: d, rot: 0, flip: R() < 0.5 });
      return { title: 'sin θ = cos(90° − θ)', steps: [
        { say: 'A right triangle with acute angles ' + d + '° and ' + (90 - d) + '°. They add to 90°.', ink: tri.outline().concat(tri.arc(d + '°')) },
        { say: 'Standing at ' + d + '°, the vertical side is opposite.', ink: [tri.colour('opp'), tri.label('opp', 'opp of ' + d + '°', COL.opp), W(0, 'sin ' + d + '° = side ÷ hyp', COL.opp)] },
        { say: 'Standing at the other angle, ' + (90 - d) + '°, the same side touches the angle: it is adjacent.', ink: [W(1, 'cos ' + (90 - d) + '° = side ÷ hyp', COL.adj)] },
        { say: 'The same side over the same hypotenuse. So sin ' + d + '° equals cos ' + (90 - d) + '°.', ink: [W(2, 'sin ' + d + '° = cos ' + (90 - d) + '°', '#2E7D4F'), W(3, tv('sin', d).toFixed(4) + ' = ' + tv('cos', 90 - d).toFixed(4), '#5A6573')] }] };
    }
    var t = pick(K.TRIPLES.slice(0, 3), R), c = Math.round(Math.sqrt(t[0] * t[0] + t[1] * t[1]));
    // one triangle and two reductions of it about the angle θ, so all three share θ and its two rays
    var sc = K.wbScene(), t3 = K.wbTri({ legs: t, box: [24, 60, 300, 300], scene: sc }), t2 = K.wbTri({ legs: t, from: { tri: t3, k: 2 / 3 }, scene: sc }), t1 = K.wbTri({ legs: t, from: { tri: t3, k: 1 / 3 }, scene: sc });
    return { title: 'Same angle, same ratio', steps: [
      { say: 'Three right triangles with the same angle θ: each is an enlargement of the smallest. They are similar.', ink: t3.outline().concat(t2.outline(), t1.outline(), t3.arc('θ')) },
      { say: 'Smallest: opposite ' + t[0] + ', hypotenuse ' + c + '. The ratio is ' + t[0] + ' over ' + c + '.', ink: [W(0, t[0] + ' ÷ ' + c + ' = ' + (t[0] / c).toFixed(2))] },
      { say: 'Twice the size: ' + 2 * t[0] + ' over ' + 2 * c + '. The same.', ink: [W(1, 2 * t[0] + ' ÷ ' + 2 * c + ' = ' + (t[0] / c).toFixed(2))] },
      { say: 'Three times: ' + 3 * t[0] + ' over ' + 3 * c + '. Still the same. The ratio belongs to the angle, not the size. That is sin θ.', ink: [W(2, 3 * t[0] + ' ÷ ' + 3 * c + ' = ' + (t[0] / c).toFixed(2)), W(4, 'sin θ = ' + (t[0] / c).toFixed(2) + ' for every size', '#2E7D4F')] }] };
  }
  function audit(q) {
    if (q.kind === 'family' && q.b[q.have] * q.s[q.want] / q.s[q.have] !== q.ans) return 'family answer';
    if (q.kind === 'complement' && q.ans + q.d !== 90) return 'complement answer';
    if (q.kind === 'complement-choice' && q.choices[q.ans] !== q.val) return 'complement choice';
    if (q.kind === 'sin-claim' && Math.abs(q.lhs - q.rhs) < 0.05) return 'claim nearly true';
    if (q.kind === 'size' && q.choices[q.ans] !== 'The same') return 'size key';
    return '';
  }
  G23Practice.register({ id: 'trig-same', make: K.stack(make), board: K.stackBoard(board), audit: audit });
})();
