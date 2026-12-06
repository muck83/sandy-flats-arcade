/* Practice to 100, g10-trig: Find an angle with an inverse (the research's step 8). 0-39: the ratio is named and
   written (sin θ = 7 ÷ 10), sides coloured, find θ to the nearest degree from five table rows; 40-69: also "which
   finds θ?" (sin⁻¹(0.7), not sin(0.7)), interleaved with finding θ from coloured sides; 70-89: lengths only, the
   triangle turned, choose the ratio yourself; 90-100: contexts (a ramp, a ladder, a kite). The table rows put the answer
   at a different place each time. Tags: inverse-misuse, opp-adj-swap, calc-error. Whiteboard (_kit.js angleBoard):
   mark θ, name the two known sides, choose the ratio, use the inverse, read the table, check with the other angle. */
(function () {
  var K = window.G23Trig10, ri = K.ri, pick = K.pick;
  var SCENES = {
    tan: ['An AISR ramp rises {top} m over {bot} m along the ground. What angle does it make with the ground, to the nearest degree?', 'A tent rope is fixed {bot} m from a pole and reaches {top} m up it. What angle does the rope make with the ground, to the nearest degree?'],
    sin: ['A kite on a {bot} m string flies {top} m above the ground. What angle does the string make with the ground, to the nearest degree?'],
    cos: ['A {bot} m ladder stands with its foot {top} m from a wall. What angle does it make with the ground, to the nearest degree?']
  };
  function invChoice(R, recent, level) {
    for (var g = 0; g < 60; g++) {
      var fn = pick(['sin', 'cos', 'tan'], R), v = fn === 'tan' ? (ri(2, 40, R) / 10) : ri(10, 95, R) / 100, val = String(+v.toFixed(2)), key = 'inv' + fn + val;
      if (recent.indexOf(key) >= 0) continue;
      var opts = K.shuffle([{ t: 'θ = ' + fn + '⁻¹(' + val + ')', ok: true }, { t: 'θ = ' + fn + '(' + val + ')', tag: 'inverse-misuse' }, { t: 'θ = 1 ÷ ' + fn + '(' + val + ')', tag: 'inverse-misuse' }, { t: 'θ = ' + val + ' × 90', tag: 'calc-error' }], R);
      var q = { key: key, kind: 'which-inverse', level: level, fn: fn, val: val, input: 'choice', tools: [], choices: opts.map(function (o) { return o.t; }), ans: opts.map(function (o) { return !!o.ok; }).indexOf(true) };
      q.text = fn + ' θ = ' + val + '. Which finds the angle θ?'; q.say = fn + ' theta equals ' + val + '. Which finds the angle theta?';
      q.fig = { node: K.figText('<p class="rt-big">' + fn + ' θ = ' + val + '</p>') };
      q.check = function (i) { return i === q.ans; };
      q.detect = function (i) { return i === q.ans ? null : opts[i].tag; };
      q.tip = function (tag) { return tag === 'inverse-misuse' ? fn + ' turns an angle into a ratio. To go back from the ratio to the angle, use the inverse ' + fn + '⁻¹ (not 1 ÷ ' + fn + ').' : 'Angles and ratios are not in proportion: use the inverse ' + fn + '⁻¹.'; };
      q.explain = { steps: [fn + ' θ = ' + val + ' says: the ratio for θ is ' + val + '.', 'To find θ, undo ' + fn + ' with its inverse: θ = ' + fn + '⁻¹(' + val + ').', 'In a table: find ' + val + ' in the ' + fn + ' column and read the angle.'] };
      return q;
    }
    return null;
  }
  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4;
    if (level === 2 && R() < 0.4 || level === 4 && R() < 0.2) return invChoice(R, recent, level);
    var ctx = level === 4 && R() < 0.7;
    var p = K.fresh(function (r) { var x = K.angleGen(r, ctx ? { fn: pick(['sin', 'cos', 'tan'], r) } : {}); return x; }, R, recent);
    var sd = K.angleSides(p), or = level <= 2 ? { rot: pick([0, 180], R), flip: R() < 0.5 } : ctx ? { rot: 0, flip: R() < 0.5 } : K.orient(R), lab = {}, unit = ctx ? ' m' : '';
    lab[p.topRole] = p.top + unit; lab[p.botRole] = p.bot + unit;
    var cfg = K.triCfg(sd, p.exact, lab, or, { roles: level <= 2, angleText: 'θ' });
    var q = { key: p.key, kind: ctx ? 'angle-story' : 'angle', level: level, p: p, ans: p.ans, places: ['t', 'o'], tools: [] };
    if (ctx) q.text = (p.fn === 'tan' ? SCENES.tan[p.ratio < 0.25 ? 0 : 1] : pick(SCENES[p.fn], R)).replace('{top}', p.top).replace('{bot}', p.bot);
    else if (level === 1) q.text = p.fn + ' θ = ' + p.top + ' ÷ ' + p.bot + '. Find θ to the nearest degree.';
    else q.text = 'Find θ to the nearest degree.';
    q.say = q.text.replace(/θ/g, 'theta').replace(/÷/g, 'divided by');
    q.fig = { node: K.figHTML(cfg, p.rows, [p.fn], 'Find the closest value in the table. A calculator is fine for the division.') };
    q.check = function (v) { return v === q.ans; };
    q.detect = K.detectAngle(p);
    q.tip = function (tag) { return tag === 'opp-adj-swap' ? 'You found the other acute angle. Name the sides from θ: ' + p.top + ' is the ' + K.ROLE[p.topRole] + ' and ' + p.bot + ' is the ' + K.ROLE[p.botRole] + ', so use ' + p.fn + '.' : K.tip(tag); };
    q.explain = { steps: [p.top + ' is the ' + K.ROLE[p.topRole] + ' and ' + p.bot + ' is the ' + K.ROLE[p.botRole] + ', so ' + p.fn + ' θ = ' + p.top + ' ÷ ' + p.bot + ' ≈ ' + p.ratio.toFixed(4) + '.', 'θ = ' + p.fn + '⁻¹(' + p.ratio.toFixed(4) + '): the closest table value is ' + K.tv(p.fn, p.ans).toFixed(4) + ' at ' + p.ans + '°.', 'So θ ≈ ' + p.ans + '°.'] };
    return q;
  }
  function board(q, R) {
    var p; do { p = K.angleGen(R); } while (q.p && p.key === q.p.key);
    return { title: 'Finding an angle: use the inverse', steps: K.angleBoard(p, q.level <= 2 ? { rot: 0, flip: R() < 0.5 } : K.orient(R)) };
  }
  function audit(q) {
    if (q.kind === 'which-inverse') return q.choices[q.ans].indexOf('⁻¹') < 0 ? 'inverse key' : '';
    var p = q.p, e = K.INV[p.fn](p.top / p.bot) / K.D;
    if (Math.round(e) !== q.ans || Math.abs(e - q.ans) > 0.4) return 'angle ' + q.ans + ' vs ' + e;
    var best = p.rows.reduce(function (b, x) { return Math.abs(K.tv(p.fn, x) - p.ratio) < Math.abs(K.tv(p.fn, b) - p.ratio) ? x : b; }, p.rows[0]);
    if (best !== q.ans) return 'table nearest is ' + best;
    return '';
  }
  G23Practice.register({ id: 'trig-angle', make: K.stack(make), board: K.stackBoard(board), audit: audit });
})();
