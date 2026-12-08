/* Practice to 100, g10-trig: Which ratio? Which method? (the research's step 9; interleaved, because choosing is the
   skill). 0-39: an angle and a side are marked, x is another side: sin, cos or tan? 40-69: also two sides and no angle
   (Pythagoras) and two sides with the angle wanted (sin⁻¹, cos⁻¹, tan⁻¹), all mixed; 70-89: the same choices in words,
   angles of elevation and depression; 90-100: everything mixed. Nothing is calculated: the question is which tool.
   Tags: opp-adj-swap, hyp-misidentified, inverse-misuse. Whiteboard: the decision in two questions (is an angle known
   or wanted? which two sides?), then a worked choice on a new triangle. */
(function () {
  var K = window.G23Trig10, ri = K.ri, pick = K.pick, TX = K.TX, W = K.W, COL = K.COL, ROLE = K.ROLE;
  function fnFor(a, b) { var s = [a, b].sort().join(); return s === 'hyp,opp' ? 'sin' : s === 'adj,hyp' ? 'cos' : 'tan'; }
  function tagFor(pickd, right) {
    if (pickd === right) return null;
    var p = pickd.replace('⁻¹', ''), r = right.replace('⁻¹', '');
    if (right === 'Pythagoras') return 'hyp-misidentified';
    if (pickd === 'Pythagoras') return /⁻¹/.test(right) ? 'inverse-misuse' : 'hyp-misidentified';
    if (/⁻¹/.test(right) !== /⁻¹/.test(pickd)) return 'inverse-misuse';
    return (p === 'tan') !== (r === 'tan') ? 'hyp-misidentified' : 'opp-adj-swap';
  }
  var CTX = [
    { s: 'From a point {k} m from the foot of a tower in Riyadh, the angle of elevation to the top is {d}°.', known: 'adj', opts: { opp: 'the height of the tower', hyp: 'the line of sight to the top' } },
    { s: 'From the top of a {k} m cliff at the Edge of the World, the angle of depression to a car is {d}°.', known: 'opp', opts: { adj: 'how far the car is from the foot of the cliff', hyp: 'the straight-line distance to the car' } },
    { s: 'A drone flies on a {k} m line from the launch point, at an angle of elevation of {d}°.', known: 'hyp', opts: { opp: 'its height', adj: 'the distance along the ground' } },
    { s: 'A ship sees the top of the Alexandria lighthouse, {k} m high, at an angle of elevation of {d}°.', known: 'opp', opts: { adj: 'the ship\'s distance from the lighthouse', hyp: 'the line of sight to the top' } }
  ];
  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4;
    for (var g = 0; g < 80; g++) {
      var mode = level === 1 ? 'ratio' : level === 3 ? (R() < 0.7 ? 'context' : pick(['ratio', 'pyth', 'angle'], R)) : pick(level === 4 ? ['ratio', 'pyth', 'angle', 'context', 'context'] : ['ratio', 'pyth', 'angle', 'ratio'], R);
      var d = ri(18, 72, R), or = K.orient(R), sd = { opp: Math.sin(d * K.D) * 10, adj: Math.cos(d * K.D) * 10, hyp: 10 }, lab = {}, q = { level: level, input: 'choice', tools: [] }, right, list, key;
      if (mode === 'ratio') {
        var have = pick(['opp', 'adj', 'hyp'], R), want = pick(['opp', 'adj', 'hyp'].filter(function (x) { return x !== have; }), R), kv = ri(5, 40, R);
        lab[have] = String(kv); lab[want] = 'x'; right = fnFor(have, want); list = ['sin', 'cos', 'tan'];
        if (level >= 2) list.push('Pythagoras');
        q.text = 'Which ratio links ' + kv + ' and x?'; key = 'r' + d + have + want + kv;
        q.fig = { node: K.figHTML(K.triCfg(sd, d, lab, or), null, null, '') };
        q.why = 'Stand at ' + d + '°: ' + kv + ' is the ' + ROLE[have] + ' and x is the ' + ROLE[want] + '. The ratio with those two sides is ' + right + '.';
      } else if (mode === 'pyth') {
        var t = pick(K.TRIPLES.slice(0, 6), R), c = Math.round(Math.sqrt(t[0] * t[0] + t[1] * t[1])), wantH = R() < 0.5;
        var txt = wantH ? { a: String(t[0]), b: String(t[1]), c: 'x' } : { a: String(t[0]), b: 'x', c: String(c) };
        right = 'Pythagoras'; list = ['sin', 'cos', 'tan', 'Pythagoras']; key = 'p' + t.join('-') + wantH + or.rot;
        q.text = 'Two sides are known and no angle is given. Which finds x?';
        q.fig = { node: K.figHTML({ legs: t, text: txt, roles: false, angleText: '', rot: or.rot, flip: or.flip, H: 220 }, null, null, '') };
        q.why = 'No angle is known or wanted, and two sides are known: Pythagoras finds the third side (a² + b² = c²).';
      } else if (mode === 'angle') {
        var h1 = pick(['opp', 'adj', 'hyp'], R), h2 = pick(['opp', 'adj', 'hyp'].filter(function (x) { return x !== h1; }), R), k1 = ri(3, 30, R), k2 = ri(3, 30, R);
        var f = fnFor(h1, h2); lab[h1] = String(k1); lab[h2] = String(k2);
        if (f !== 'tan' && (h1 === 'hyp' ? k1 <= k2 : k2 <= k1)) continue;
        right = f + '⁻¹'; list = ['sin⁻¹', 'cos⁻¹', 'tan⁻¹', 'Pythagoras']; key = 'a' + h1 + h2 + k1 + '-' + k2;
        q.text = 'Which finds the angle θ?';
        q.fig = { node: K.figHTML(K.triCfg(sd, d, lab, or, { angleText: 'θ' }), null, null, '') };
        q.why = 'The angle is wanted, so use an inverse. From θ the known sides are the ' + ROLE[h1] + ' and the ' + ROLE[h2] + ': that is ' + f + ', so θ = ' + f + '⁻¹(…).';
      } else {
        var cx = pick(CTX, R), wantC = pick(Object.keys(cx.opts), R), kc = ri(20, 90, R);
        right = fnFor(cx.known, wantC); list = ['sin', 'cos', 'tan', 'Pythagoras']; key = 'c' + CTX.indexOf(cx) + wantC + d + kc;
        q.text = cx.s.replace('{k}', kc).replace('{d}', d) + ' Which ratio finds ' + cx.opts[wantC] + '?';
        var lc = {}; lc[cx.known] = kc + ' m'; lc[wantC] = '?';
        q.fig = { node: K.figHTML(K.triCfg(sd, d, lc, { rot: 0, flip: R() < 0.5 }), null, null, CTX.indexOf(cx) === 1 ? 'The angle of depression from the top equals the angle of elevation from the car.' : '') };
        q.why = 'Draw the triangle with the ' + d + '° angle at the ground. The ' + kc + ' m is the ' + ROLE[cx.known] + ' and the unknown is the ' + ROLE[wantC] + ': use ' + right + '.';
      }
      if (recent.indexOf(key) >= 0) continue;
      var opts = K.shuffle(list, R);
      q.key = key; q.kind = mode; q.right = right; q.choices = opts; q.ans = opts.indexOf(right);
      q.say = q.text.replace(/°/g, ' degrees').replace(/θ/g, 'theta');
      q.check = function (i) { return i === q.ans; };
      q.detect = function (i) { return tagFor(q.choices[i], right); };
      q.tip = function (tag) { return tag === 'inverse-misuse' ? 'An angle is wanted: only an inverse (sin⁻¹, cos⁻¹ or tan⁻¹) turns a ratio into an angle.' : tag === 'hyp-misidentified' && right === 'Pythagoras' ? 'No angle is given or wanted, so a trig ratio cannot help. Two sides known: Pythagoras.' : K.tip(tag); };
      q.explain = { steps: [q.why, 'Ask two questions: is an angle known or wanted? Which two sides are involved?'] };
      return q;
    }
    return null;
  }
  function board(q, R) {
    var d = ri(25, 65, R), have = pick(['hyp', 'adj'], R), want = 'opp', f = fnFor(have, want), tri = K.wbTri({ d: d, rot: pick([0, 180], R), flip: R() < 0.5 });
    return { title: 'Which method?', steps: [
      { say: 'Before calculating, ask: is an angle known or wanted?', ink: [TX(450, 60, 'angle known or wanted?', 'small'), TX(450, 110, 'no → Pythagoras', 'small', '#5A6573'), TX(450, 150, 'yes → trig', 'small', '#2E7D4F')] },
      { say: 'Here an angle of ' + d + '° is known, so we use trig. Mark the angle.', ink: tri.outline().concat(tri.arc(d + '°')) },
      { say: 'Name the two sides involved: we know the ' + ROLE[have] + ' and want the ' + ROLE[want] + '.', ink: [tri.colour(have), tri.colour(want), tri.label(have, ROLE[have] + ' 12', COL[have]), tri.label(want, ROLE[want] + ' x', COL[want])] },
      { say: 'Which ratio uses the ' + ROLE[want] + ' and the ' + ROLE[have] + '? ' + f + '.', ink: [W(4, f + ' ' + d + '° = x ÷ 12', '#2E7D4F')] },
      { say: 'If the angle were wanted instead, we would use the inverse, ' + f + ' inverse.', ink: [TX(450, 300, 'angle wanted → ' + f + '⁻¹', 'small', '#1D4E80')] }] };
  }
  function audit(q) {
    if (q.choices[q.ans] !== q.right) return 'key';
    if (new Set(q.choices).size !== q.choices.length) return 'dup';
    return '';
  }
  G23Practice.register({ id: 'trig-method', make: K.stack(make), board: K.stackBoard(board), audit: audit });
})();
