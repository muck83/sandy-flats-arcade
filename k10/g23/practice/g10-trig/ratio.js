/* Practice to 100, g10-trig: sin, cos and tan as ratios (the research's step 3). 0-39: the sides are coloured and
   named (opposite, adjacent, hypotenuse), pick the fraction for sin, cos or tan of θ; 40-69: lengths only, the triangle
   turned; 70-89: θ at the other acute angle, so the labels swap; 90-100: the reverse, "which ratio is 12/13?".
   Tags: opp-adj-swap, ratio-inverted, hyp-misidentified. Whiteboard: label from θ, then write all three ratios with the
   sides in colour, and say why sin and cos are less than 1. */
(function () {
  var K = window.G23Trig10, ri = K.ri, pick = K.pick, TX = K.TX, W = K.W, COL = K.COL;
  function parts(legs, ref) { var a = legs[0], b = legs[1], c = Math.round(Math.sqrt(a * a + b * b)); return { opp: ref === 'A' ? a : b, adj: ref === 'A' ? b : a, hyp: c }; }
  function frac(s, f) { var u = K.USES[f]; return s[u[0]] + '/' + s[u[1]]; }
  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4;
    for (var g = 0; g < 80; g++) {
      var t = pick(K.TRIPLES.slice(0, 7), R), m = level >= 2 ? pick([1, 2], R) : 1, legs = R() < 0.5 ? [t[0] * m, t[1] * m] : [t[1] * m, t[0] * m];
      var ref = level >= 3 ? 'B' : 'A', fn = pick(['sin', 'cos', 'tan'], R), or = level === 1 ? { rot: 0, flip: R() < 0.5 } : K.orient(R), s = parts(legs, ref);
      var rev = level === 4 && R() < 0.6, key = 'rat' + legs.join('-') + ref + fn + (rev ? 'r' : '') + or.rot;
      if (recent.indexOf(key) >= 0) continue;
      var cfg = { legs: legs, rot: or.rot, flip: or.flip, ref: ref, roles: level === 1, angleText: 'θ', text: { a: String(legs[0]), b: String(legs[1]), c: String(s.hyp) }, H: 220 };
      var q = { key: key, kind: rev ? 'which-name' : 'which-fraction', level: level, fn: fn, s: s, input: 'choice', tools: [], cfg: cfg }, opts;
      if (rev) {
        var target = frac(s, fn);
        q.text = 'Which ratio is ' + target + '?'; q.say = 'Which ratio is ' + target.replace('/', ' over ') + '?';
        opts = ['sin θ', 'cos θ', 'tan θ'].map(function (nm) { var f = nm.slice(0, 3), ok = f === fn; return { t: nm, ok: ok, tag: ok ? null : (f === 'tan') !== (fn === 'tan') ? 'hyp-misidentified' : 'opp-adj-swap' }; });
      } else {
        q.text = 'Which fraction is ' + fn + ' θ?'; q.say = 'Which fraction is ' + fn + ' theta?';
        var u = K.USES[fn], cand = [{ v: [s[u[0]], s[u[1]]], ok: true }];
        if (fn === 'sin') cand.push({ v: [s.adj, s.hyp], tag: 'opp-adj-swap' }, { v: [s.hyp, s.opp], tag: 'ratio-inverted' }, { v: [s.opp, s.adj], tag: 'hyp-misidentified' });
        if (fn === 'cos') cand.push({ v: [s.opp, s.hyp], tag: 'opp-adj-swap' }, { v: [s.hyp, s.adj], tag: 'ratio-inverted' }, { v: [s.adj, s.opp], tag: 'hyp-misidentified' });
        if (fn === 'tan') cand.push({ v: [s.adj, s.opp], tag: 'opp-adj-swap' }, { v: [s.opp, s.hyp], tag: 'hyp-misidentified' }, { v: [s.adj, s.hyp], tag: 'hyp-misidentified' });
        opts = K.shuffle(cand, R).map(function (c) { return { t: c.v[0] + '/' + c.v[1], ok: !!c.ok, tag: c.tag || null }; });
      }
      q.opts = opts; q.choices = opts.map(function (o) { return o.t; }); q.ans = opts.map(function (o) { return o.ok; }).indexOf(true);
      q.fig = { node: K.figHTML(cfg, null, null, level >= 3 ? 'θ is at angle B this time.' : '') };
      q.check = function (i) { return i === q.ans; };
      q.detect = function (i) { return i === q.ans ? null : opts[i].tag; };
      q.tip = function (tag) { return tag === 'ratio-inverted' ? 'Upside down: ' + fn + ' θ has the ' + K.ROLE[K.USES[fn][1]] + ' underneath.' + (fn !== 'tan' ? ' sin and cos are always less than 1.' : '') : K.tip(tag); };
      q.explain = { steps: ['From θ: opposite ' + s.opp + ', adjacent ' + s.adj + ', hypotenuse ' + s.hyp + '.', 'sin θ = ' + frac(s, 'sin') + ', cos θ = ' + frac(s, 'cos') + ', tan θ = ' + frac(s, 'tan') + '.', 'So ' + fn + ' θ = ' + frac(s, fn) + '.'] };
      return q;
    }
    return null;
  }
  function board(q, R) {
    var t; do { t = pick(K.TRIPLES.slice(0, 4), R); } while (q.s && (t[0] === q.s.opp || t[0] === q.s.adj) && R() < 0.8);
    var or = K.orient(R), tri = K.wbTri({ legs: t, rot: or.rot, flip: or.flip }), c = Math.round(Math.sqrt(t[0] * t[0] + t[1] * t[1]));
    return { title: 'Writing sin, cos and tan', steps: [
      { say: 'Mark θ. Then label the sides from θ.', ink: tri.outline().concat(tri.arc('θ')) },
      { say: 'The hypotenuse is ' + c + ', across from the right angle. The opposite side is ' + t[0] + ' and the adjacent side is ' + t[1] + '.', ink: ['opp', 'adj', 'hyp'].map(function (r) { return tri.colour(r); }).concat([tri.label('opp', String(t[0]), COL.opp), tri.label('adj', String(t[1]), COL.adj), tri.label('hyp', String(c), COL.hyp)]) },
      { say: 'Sine is opposite over hypotenuse: ' + t[0] + ' over ' + c + '.', ink: [W(0, 'sin θ = opp/hyp = ' + t[0] + '/' + c, COL.opp)] },
      { say: 'Cosine is adjacent over hypotenuse: ' + t[1] + ' over ' + c + '.', ink: [W(1, 'cos θ = adj/hyp = ' + t[1] + '/' + c, COL.adj)] },
      { say: 'Tangent is opposite over adjacent: ' + t[0] + ' over ' + t[1] + '.', ink: [W(2, 'tan θ = opp/adj = ' + t[0] + '/' + t[1], COL.ink)] },
      { say: 'The hypotenuse is the longest side, so sin and cos are always less than 1. A fraction like ' + c + '/' + t[0] + ' is upside down.', ink: [TX(450, 260, 'sin, cos < 1 ✓', 'small', '#2E7D4F'), TX(450, 300, c + '/' + t[0] + ' ✗ upside down', 'small', '#C0392B')] }] };
  }
  function audit(q) {
    var s = q.s, want = K.USES[q.fn];
    if (q.kind === 'which-fraction' && q.choices[q.ans] !== s[want[0]] + '/' + s[want[1]]) return 'fraction key wrong';
    if (q.kind === 'which-name') { if (q.choices[q.ans].slice(0, 3) !== q.fn) return 'name key wrong'; var tgt = q.text.match(/is (\d+\/\d+)/)[1]; ['sin', 'cos', 'tan'].forEach(function (f) { if (f !== q.fn && s[K.USES[f][0]] + '/' + s[K.USES[f][1]] === tgt) q.bad = 1; }); if (q.bad) return 'two names fit'; }
    return '';
  }
  G23Practice.register({ id: 'trig-ratio', make: K.stack(make), board: K.stackBoard(board), audit: audit });
})();
