/* Practice to 100, g10-trig: Mixed review: solve the triangle (the research's step 10, and its L5 "interleaved with
   Pythagoras and similarity"). Every question is a dial answer and the kinds are interleaved, so choosing the method
   is part of each one. 0-29: a side with x on top, or a scale factor; 30-59: also x underneath and angles; 60-89: also
   Pythagoras and the other acute angle; 90-100: mostly contexts (elevation, depression, ladders, ramps) mixed with the
   rest. Tags: all of the lesson's. Whiteboard: the matching worked example for the kind of question (side, angle,
   Pythagoras or scale factor). */
(function () {
  var K = window.G23Trig10, ri = K.ri, pick = K.pick, TX = K.TX, W = K.W, COL = K.COL, ROLE = K.ROLE;
  function kindFor(score, R) {
    var r = R();
    if (score < 30) return r < 0.7 ? 'top' : 'similar';
    if (score < 60) return r < 0.35 ? 'top' : r < 0.65 ? 'bottom' : r < 0.9 ? 'angle' : 'similar';
    if (score < 90) return r < 0.22 ? 'top' : r < 0.44 ? 'bottom' : r < 0.66 ? 'angle' : r < 0.86 ? 'pyth' : 'other';
    return r < 0.45 ? 'story' : r < 0.6 ? 'bottom' : r < 0.75 ? 'angle' : r < 0.9 ? 'pyth' : 'top';
  }
  function sideQ(how, R, recent, level, story) {
    var p = K.fresh(function (r) { var x = K.sideGen(how, r, story ? { fn: 'tan', dmin: 25, dmax: 70, kmin: 10, kmax: 60, max: 150 } : {}); if (x && story) x.key += 'st'; return x; }, R, recent);
    var sd = K.sidesOf(p), or = story ? { rot: 0, flip: R() < 0.5 } : K.orient(R), lab = {}; lab[p.have] = p.known + (story ? ' m' : ''); lab[p.want] = story ? 'h' : 'x';
    var q = { key: p.key, kind: story ? 'story' : how === 'mul' ? 'top' : 'bottom', level: level, p: p, ans: p.ans, places: K.places(p.ans), tools: [] };
    if (story) {
      // tan with the known side adjacent: elevation (height wanted) or depression (distance wanted)
      if (p.how === 'mul') q.text = 'You stand ' + p.known + ' m from the foot of a tower. The angle of elevation to the top is ' + p.d + '°. How tall is the tower, to the nearest metre?';
      else { q.text = 'From the top of a ' + p.known + ' m cliff, the angle of depression to a boat is ' + p.d + '°. How far is the boat from the foot of the cliff, to the nearest metre? (The angle at the boat is also ' + p.d + '°.)'; lab = {}; lab[p.have] = p.known + ' m'; lab[p.want] = 'd'; }
    } else q.text = 'Find x to the nearest whole number.';
    q.say = q.text.replace(/°/g, ' degrees');
    q.fig = { node: K.figHTML(K.triCfg(sd, p.d, lab, or, { H: 210 }), K.rowsAround(p.d, R), [p.fn], 'A calculator is fine for the arithmetic.') };
    q.check = function (v) { return v === q.ans; };
    q.detect = K.detectSide(p);
    q.tip = function (tag) { return tag === 'solve-algebra-flip' ? (how === 'mul' ? 'x is on top: multiply.' : 'x is underneath: multiply both sides by x, then divide.') : K.tip(tag); };
    var raw = how === 'mul' ? p.known * p.tval : p.known / p.tval;
    q.explain = { steps: [p.known + ' is the ' + ROLE[p.have] + ' and the unknown is the ' + ROLE[p.want] + ': use ' + p.fn + '.', (how === 'mul' ? 'x = ' + p.known + ' × ' : 'x = ' + p.known + ' ÷ ') + p.fn + ' ' + p.d + '° = ' + (how === 'mul' ? p.known + ' × ' : p.known + ' ÷ ') + p.tval.toFixed(4) + ' ≈ ' + raw.toFixed(2) + '.', 'To the nearest whole number: ' + p.ans + '.'] };
    return q;
  }
  function angleQ(R, recent, level, other) {
    var p = K.fresh(function (r) { var x = K.angleGen(r); if (x && other) x.key += 'o'; return x; }, R, recent);
    var sd = K.angleSides(p), lab = {}; lab[p.topRole] = String(p.top); lab[p.botRole] = String(p.bot);
    var cfg = K.triCfg(sd, p.exact, lab, K.orient(R), { angleText: other ? '' : 'θ', H: 210 });
    if (other) cfg.otherText = 'φ';
    var ans = other ? 90 - p.ans : p.ans, q = { key: p.key, kind: other ? 'other' : 'angle', level: level, p: p, ans: ans, places: ['t', 'o'], tools: [] };
    q.text = other ? 'Find the angle φ to the nearest degree.' : 'Find θ to the nearest degree.'; q.say = q.text.replace('φ', 'phi').replace('θ', 'theta');
    q.fig = { node: K.figHTML(cfg, p.rows, [p.fn], other ? 'Hint: find the other acute angle first, or name the sides from φ.' : 'Find the closest value in the table.') };
    q.check = function (v) { return v === q.ans; };
    q.detect = other ? function (v) { return v === q.ans ? null : v === p.ans ? 'opp-adj-swap' : v <= 1 ? 'inverse-misuse' : Math.abs(v - q.ans) === 1 ? 'slip' : 'calc-error'; } : K.detectAngle(p);
    q.tip = function (tag) { return tag === 'opp-adj-swap' ? (other ? 'That is the angle at the other corner. φ = 90° − ' + p.ans + '°.' : 'You found the other acute angle: name the sides from θ.') : K.tip(tag); };
    q.explain = { steps: [p.fn + ' of the marked-side angle = ' + p.top + ' ÷ ' + p.bot + ' ≈ ' + p.ratio.toFixed(4) + ', which gives ' + p.ans + '° from the table.'].concat(other ? ['φ is the other acute angle: 90° − ' + p.ans + '° = ' + ans + '°.'] : ['So θ ≈ ' + p.ans + '°.']) };
    return q;
  }
  function pythQ(R, recent, level) {
    for (var g = 0; g < 60; g++) {
      var t = pick(K.TRIPLES.slice(0, 6), R), m = pick([1, 2], R), a = t[0] * m, b = t[1] * m, c = Math.round(Math.sqrt(a * a + b * b)) * m / m, wantH = R() < 0.5;
      c = Math.round(Math.sqrt(a * a + b * b));
      if (c > 99) continue;
      var key = 'py' + a + '-' + b + wantH; if (recent.indexOf(key) >= 0) continue;
      var ans = wantH ? c : b, or = K.orient(R), q = { key: key, kind: 'pyth', level: level, a: a, b: b, c: c, wantH: wantH, ans: ans, places: K.places(ans), tools: [] };
      q.text = 'Find x.'; q.say = 'Find x.';
      q.fig = { node: K.figHTML({ legs: [a, b], text: wantH ? { a: String(a), b: String(b), c: 'x' } : { a: String(a), b: 'x', c: String(c) }, roles: false, angleText: '', rot: or.rot, flip: or.flip, H: 210 }, null, null, 'No angle is given.') };
      q.check = function (v) { return v === q.ans; };
      q.detect = function (v) { if (v === q.ans) return null; if (!wantH && v === Math.round(Math.sqrt(c * c + a * a))) return 'hyp-misidentified'; if (v === (wantH ? a + b : c - a)) return 'calc-error'; if (Math.abs(v - q.ans) === 1) return 'slip'; return 'calc-error'; };
      q.tip = function (tag) { return tag === 'hyp-misidentified' ? 'x is a leg, not the hypotenuse: subtract the squares. x² = ' + c + '² − ' + a + '².' : 'No angle, two sides: Pythagoras, a² + b² = c², with c the hypotenuse.'; };
      q.explain = { steps: wantH ? ['x is the hypotenuse: x² = ' + a + '² + ' + b + '² = ' + (a * a + b * b) + '.', 'x = √' + (a * a + b * b) + ' = ' + c + '.'] : ['x is a leg: x² = ' + c + '² − ' + a + '² = ' + (c * c - a * a) + '.', 'x = √' + (c * c - a * a) + ' = ' + b + '.'] };
      return q;
    }
    return null;
  }
  function simQ(R, recent, level) {
    for (var g = 0; g < 60; g++) {
      var t = pick(K.TRIPLES.slice(0, 4), R), m = pick([1, 2], R), f = pick([2, 3, 4, 1.5, 2.5], R), s1 = t[1] * m, s2 = s1 * f, b1 = t[0] * m, b2 = b1 * f;
      if (s2 !== Math.round(s2) || b2 !== Math.round(b2)) continue;
      if (b2 > 99) continue;
      var key = 'sm' + t.join('-') + m + f; if (recent.indexOf(key) >= 0) continue;
      var or = K.orient(R), q = { key: key, kind: 'similar', level: level, s1: s1, s2: s2, b1: b1, ans: b2, places: K.places(b2), tools: [] };
      q.text = 'The triangles are similar. ' + s1 + ' matches ' + s2 + '. Find the missing side.'; q.say = q.text;
      q.fig = { node: K.figPair({ legs: t, text: { a: String(b1), b: String(s1), c: '' }, roles: false, angleText: '', H: 190, scale: Math.max(0.5, 1 / f) }, { legs: t, text: { a: '?', b: String(s2), c: '' }, roles: false, angleText: '', H: 190, rot: or.rot, flip: or.flip }) };
      q.check = function (v) { return v === q.ans; };
      q.detect = function (v) { return v === q.ans ? null : v === b1 + s2 - s1 ? 'additive-scale' : Math.abs(v - q.ans) === 1 ? 'slip' : 'calc-error'; };
      q.tip = function (tag) { return tag === 'additive-scale' ? 'Multiply by the scale factor ' + s2 + ' ÷ ' + s1 + ' = ' + f + '; do not add.' : K.tip(tag); };
      q.explain = { steps: ['Scale factor ' + s2 + ' ÷ ' + s1 + ' = ' + f + '.', b1 + ' × ' + f + ' = ' + b2 + '.'] };
      return q;
    }
    return null;
  }
  function make(score, R, recent) {
    var level = score < 30 ? 1 : score < 60 ? 2 : score < 90 ? 3 : 4, k = kindFor(score, R);
    if (k === 'top') return sideQ('mul', R, recent, level);
    if (k === 'bottom') return sideQ('div', R, recent, level);
    if (k === 'story') return sideQ(R() < 0.5 ? 'mul' : 'div', R, recent, level, true);
    if (k === 'angle') return angleQ(R, recent, level);
    if (k === 'other') return angleQ(R, recent, level, true);
    if (k === 'pyth') return pythQ(R, recent, level);
    return simQ(R, recent, level);
  }
  function board(q, R) {
    if (q.kind === 'angle' || q.kind === 'other') { var p = K.angleGen(R); return { title: 'Finding an angle', steps: K.angleBoard(p, K.orient(R)) }; }
    if (q.kind === 'pyth') {
      var t = pick(K.TRIPLES.slice(0, 4), R), c = Math.round(Math.sqrt(t[0] * t[0] + t[1] * t[1])), tri = K.wbTri({ legs: t });
      return { title: 'No angle: Pythagoras', steps: [
        { say: 'No angle is given, and we know two sides. So we use Pythagoras, not trig.', ink: tri.outline().concat([tri.label('opp', String(t[0])), tri.label('adj', String(t[1])), tri.label('hyp', 'x', COL.hyp)]) },
        { say: 'The hypotenuse is across from the right angle. Its square is the sum of the other two squares.', ink: [W(0, 'x² = ' + t[0] + '² + ' + t[1] + '²')] },
        { say: t[0] * t[0] + ' plus ' + t[1] * t[1] + ' is ' + c * c + '.', ink: [W(1, 'x² = ' + c * c)] },
        { say: 'The square root of ' + c * c + ' is ' + c + '. The hypotenuse is the longest side: ' + c + ' is longer than ' + Math.max(t[0], t[1]) + '.', ink: [W(2, 'x = ' + c, '#2E7D4F'), TX(450, 300, '✓ longest side', 'small', '#2E7D4F')] }] };
    }
    if (q.kind === 'similar') {
      var tt = pick(K.TRIPLES.slice(0, 3), R), f = 2, sc = K.wbScene(), t1 = K.wbTri({ legs: tt, box: [24, 150, 124, 260], scene: sc }), t2 = K.wbTri({ legs: tt, box: [170, 70, 330, 300], scene: sc });
      return { title: 'Similar triangles', steps: [
        { say: 'Two similar right triangles.', ink: t1.outline().concat(t2.outline(), [t1.label('adj', String(tt[1])), t2.label('adj', String(tt[1] * f)), t1.label('opp', String(tt[0])), t2.label('opp', '?', '#B03A2E')]) },
        { say: 'The scale factor is ' + tt[1] * f + ' divided by ' + tt[1] + ', which is ' + f + '.', ink: [W(0, tt[1] * f + ' ÷ ' + tt[1] + ' = ' + f)] },
        { say: 'Multiply: ' + tt[0] + ' times ' + f + ' is ' + tt[0] * f + '. Adding the difference would give the wrong shape.', ink: [W(1, '? = ' + tt[0] + ' × ' + f + ' = ' + tt[0] * f, '#2E7D4F')] }] };
    }
    var how = q.kind === 'bottom' || q.p && q.p.how === 'div' ? 'div' : 'mul', ps; do { ps = K.sideGen(how, R); } while (q.p && ps.key === q.p.key);
    return { title: 'Finding a side', steps: K.sideBoard(ps, K.orient(R), q.level) };
  }
  function audit(q) {
    if (q.p && q.kind !== 'angle' && q.kind !== 'other') { var p = q.p, e = p.how === 'mul' ? p.known * Math[p.fn](p.d * K.D) : p.known / Math[p.fn](p.d * K.D); if (Math.round(e) !== q.ans) return 'side ' + q.ans + ' vs ' + e; }
    if (q.kind === 'angle' && Math.round(K.INV[q.p.fn](q.p.ratio) / K.D) !== q.ans) return 'angle';
    if (q.kind === 'other' && 90 - Math.round(K.INV[q.p.fn](q.p.ratio) / K.D) !== q.ans) return 'other angle';
    if (q.kind === 'pyth' && (q.wantH ? q.a * q.a + q.b * q.b !== q.ans * q.ans : q.c * q.c - q.a * q.a !== q.ans * q.ans)) return 'pythagoras';
    if (q.kind === 'similar' && q.b1 * q.s2 / q.s1 !== q.ans) return 'similar';
    return '';
  }
  G23Practice.register({ id: 'g10-trig', make: K.stack(make), board: K.stackBoard(board), audit: audit });
})();
