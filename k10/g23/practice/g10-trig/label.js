/* Practice to 100, g10-trig: Opposite, adjacent, hypotenuse (the research's step 2). 0-39: the angle θ at A, the
   triangle the usual way up, lengths shown; 40-69: turned and flipped, θ at A or at B; 70-89: no lengths, often with
   the long leg drawn along the bottom (where students take it for the hypotenuse), and "side AC is ___ to angle B";
   90-100: all of these mixed. Tags: opp-adj-swap, hyp-misidentified. Whiteboard: mark the angle, find the hypotenuse
   across from the right angle, then opposite (across from θ) and adjacent (touching θ); on alternate boards a wrong
   labelling from the other angle to critique. */
(function () {
  var K = window.G23Trig10, ri = K.ri, pick = K.pick, TX = K.TX, W = K.W, COL = K.COL;
  function sideFor(role, ref) { return role === 'hyp' ? 'AB' : (role === 'opp') === (ref === 'A') ? 'BC' : 'AC'; }
  function roleOf(side, ref) { return side === 'AB' ? 'hyp' : (side === 'BC') === (ref === 'A') ? 'opp' : 'adj'; }
  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4;
    for (var g = 0; g < 60; g++) {
      var lv = level === 4 ? ri(2, 3, R) : level, t = pick(K.TRIPLES.slice(0, 6), R), ref = lv === 1 ? 'A' : pick(['A', 'B'], R), role = pick(['opp', 'adj', 'hyp'], R);
      var or = lv === 1 ? { rot: 0, flip: R() < 0.5 } : lv === 3 && R() < 0.6 ? { rot: 0, flip: R() < 0.5, longBottom: true } : K.orient(R);
      // long leg along the bottom: the leg AC (adjacent to A) is the long one and is drawn horizontally
      var legs = or.longBottom ? [Math.min(t[0], t[1]), Math.max(t[0], t[1])] : R() < 0.5 ? t : [t[1], t[0]];
      var rev = lv === 3 && R() < 0.4, side = sideFor(role, ref);
      var key = 'lab' + legs.join('-') + or.rot + (or.flip ? 'f' : '') + ref + role + (rev ? 'r' : '');
      if (recent.indexOf(key) >= 0) continue;
      var c = Math.round(Math.sqrt(legs[0] * legs[0] + legs[1] * legs[1])), show = lv < 3;
      var cfg = { legs: legs, rot: or.rot, flip: or.flip, ref: ref, letters: true, roles: false, angleText: 'θ', text: show ? { a: String(legs[0]), b: String(legs[1]), c: String(c) } : { a: '', b: '', c: '' }, H: 220 };
      var q = { key: key, kind: rev ? 'name-role' : 'pick-side', level: level, ref: ref, role: role, side: side, legs: legs, input: 'choice', tools: [] };
      var opts;
      if (rev) {
        var sd = pick(['BC', 'AC', 'AB'], R); q.side = sd; q.role = roleOf(sd, ref); cfg.angleText = ''; cfg.ref = ref; cfg.otherText = '';
        q.text = 'Side ' + sd + ' is which side, standing at angle ' + ref + '?'; q.say = 'Side ' + sd.split('').join(' ') + ' is which side, standing at angle ' + ref + '?';
        opts = ['opp', 'adj', 'hyp'].map(function (r) { return { t: K.ROLE[r], ok: r === q.role, tag: r === q.role ? null : (r === 'hyp' || q.role === 'hyp') ? 'hyp-misidentified' : 'opp-adj-swap' }; });
      } else {
        q.text = 'Standing at θ, which side is the ' + K.ROLE[role] + '?'; q.say = 'Standing at theta, which side is the ' + K.ROLE[role] + '?';
        opts = K.shuffle(['BC', 'AC', 'AB'], R).map(function (s) { var r = roleOf(s, ref); return { t: s, ok: s === side, tag: s === side ? null : (r === 'hyp' || role === 'hyp') ? 'hyp-misidentified' : 'opp-adj-swap' }; });
      }
      q.cfg = cfg; q.opts = opts;
      q.choices = opts.map(function (o) { return o.t; }); q.ans = opts.map(function (o) { return o.ok; }).indexOf(true);
      q.fig = { node: K.figHTML(cfg, null, null, rev ? 'The marked angle is ' + ref + '.' : '') };
      q.check = function (i) { return i === q.ans; };
      q.detect = function (i) { return i === q.ans ? null : opts[i].tag; };
      q.tip = function (tag) { return tag === 'hyp-misidentified' ? 'The hypotenuse is AB, across from the right angle at C, however the triangle is turned.' : 'Standing at ' + (rev ? 'angle ' + ref : 'θ') + ': the opposite side does not touch it; the adjacent side touches it and is not AB.'; };
      var opp = sideFor('opp', ref), adj = sideFor('adj', ref);
      q.explain = { steps: ['The right angle is at C, so the hypotenuse is AB.', 'Standing at ' + ref + ', the side across from it is ' + opp + ': the opposite side.', 'The other side touching ' + ref + ' is ' + adj + ': the adjacent side.'] };
      return q;
    }
    return null;
  }
  function board(q, R) {
    var t = pick(K.TRIPLES.slice(0, 5), R), or = K.orient(R), ref = q.ref === 'A' ? 'B' : 'A', tri = K.wbTri({ legs: ref === 'A' ? t : [t[1], t[0]], rot: or.rot, flip: or.flip });
    // stand at ref: draw it so the angle we stand at is the board's A-corner
    var steps = [], wrong = q.level >= 2 && R() < 0.5;
    steps.push({ say: 'Here is a right triangle. We stand at the marked angle θ.', ink: tri.outline().concat(tri.arc('θ')) });
    steps.push({ say: 'First the hypotenuse: it is across from the right angle. It never changes.', ink: [tri.colour('hyp'), tri.label('hyp', 'hypotenuse', COL.hyp)] });
    steps.push({ say: 'Opposite means across from θ: the side that does not touch it.', ink: [tri.colour('opp'), tri.label('opp', 'opposite', COL.opp)] });
    steps.push({ say: 'Adjacent means next to θ: it touches θ and is not the hypotenuse.', ink: [tri.colour('adj'), tri.label('adj', 'adjacent', COL.adj), W(0, 'stand at θ'), W(1, 'opposite: across', COL.opp), W(2, 'adjacent: touching', COL.adj), W(3, 'hypotenuse: across', COL.hyp), W(4, 'from the right angle', COL.hyp)] });
    if (wrong) steps.push({ say: 'A common mistake: labelling from the other acute angle. Then opposite and adjacent swap. Always label from the angle you are using.', ink: [TX(450, 300, '✗ labels from the wrong angle', 'small', '#C0392B')] });
    else steps.push({ say: 'If we stood at the other acute angle, opposite and adjacent would swap, but the hypotenuse would stay the same.', ink: [TX(450, 300, 'other angle: swap opp and adj', 'small', '#2E7D4F')] });
    return { title: 'Opposite, adjacent and hypotenuse', steps: steps };
  }
  function audit(q) {
    if (q.ans < 0) return 'no right choice';
    var right = q.choices[q.ans];
    if (q.kind === 'pick-side' && roleOf(right, q.ref) !== q.role) return 'right side has role ' + roleOf(right, q.ref);
    if (q.kind === 'name-role' && right !== K.ROLE[roleOf(q.side, q.ref)]) return 'role name wrong';
    return '';
  }
  G23Practice.register({ id: 'trig-label', make: K.stack(make), board: K.stackBoard(board), audit: audit });
})();
