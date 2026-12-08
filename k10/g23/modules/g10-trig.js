/* Module: Right-triangle trigonometry (g10-trig, Grade 10 Geometry, G.SRT.6-8). The Grade 10 flagship.
   Follows curriculum/k10/MANIPULATIVES-RESEARCH.md (Grade 10): trigonometry is built from similarity, not from a
   mnemonic. Order of representations: two similar right triangles and a scale factor (review, and the additive
   "add the difference" error); the right-triangle component (g23/rtri.js) with a dilation slider, where the triangle
   grows from the angle's vertex and the live ratio lines stay the same (G.SRT.6); an angle slider with a Record button,
   so students build their own small sine table; tapping an angle re-assigns opposite and adjacent while the hypotenuse
   stays put; triangles drawn in many orientations, so "opposite" is not always the vertical side; then the names sin,
   cos and tan, sin θ = cos(90° − θ) (G.SRT.7), finding sides (unknown on top, then underneath) and angles (inverses),
   and angle of elevation and depression problems (G.SRT.8). The unit circle is left for Algebra 2.
   No calculator is needed to look up a value: a small four-figure trig table is drawn beside every question that needs
   one, and the question says "a calculator is fine for the arithmetic" where a multiplication or division is needed.
   Lengths and angles are rounded to the nearest whole number for the dials. Every rounded answer is worked twice, once
   from the table's four-figure value and once from Math.sin, and the module refuses to load if the two disagree; the
   validator re-checks the key (data.value is the exact value rounded, ans comes from the table).
   Misconception tags are the research's eight (opp-adj-swap, hyp-misidentified, ratio-inverted, size-dependent,
   inverse-misuse, solve-algebra-flip, calculator-mode, sin-as-variable) plus additive-scale (adds the difference between
   similar triangles instead of multiplying by the scale factor: the similarity review step) and calc-error (no clear
   pattern yet). "Which ratio?" and "which method?" are interleaved in the method group and the transfer part.
   Contexts: a ramp at AISR, a tower in Riyadh, the Edge of the World cliffs near Riyadh, a drone over the school field,
   a kite on the Jeddah Corniche, a ladder in Dubai, a lighthouse in Alexandria. */
(function () {
  var S = G23.S, D = Math.PI / 180;
  function sp(cap) {
    return cap.replace(/sin⁻¹/g, 'inverse sine of ').replace(/cos⁻¹/g, 'inverse cosine of ').replace(/tan⁻¹/g, 'inverse tangent of ')
      .replace(/θ/g, 'theta').replace(/°/g, ' degrees').replace(/−/g, ' minus ').replace(/×/g, ' times ').replace(/÷/g, ' divided by ')
      .replace(/=/g, ' equals ').replace(/≈/g, ' is about ').replace(/(\d+)\/(\d+)/g, '$1 over $2').replace(/ {2,}/g, ' ').replace(/ ([.,?!:])/g, '$1').trim();
  }
  function T(cap) { var s = sp(cap); return s === cap ? S(cap) : S(cap, s); }
  function cyc(list, k) { var n = list.length, out = []; for (var i = 0; i < n; i++) out.push(list[(i - k + n * 3) % n]); return { choices: out, ans: k % n, orig: function (j) { return (j - k + n * 3) % n; } }; }
  function tv(fn, d) { return +Math[fn](d * D).toFixed(4); }
  function places(n) { return n >= 100 ? ['h', 't', 'o'] : ['t', 'o']; }

  /* ---------- pictures: built when shown (the pages load g23/rtri.js; the validator does not need them) ---------- */
  function lazy(fn) { return { get html() { return window.G23Fig && G23Fig.rtri ? fn() : ''; } }; }
  function tri(cfg, cap) { return lazy(function () { return '<div class="rt-fig">' + G23Fig.rtri(cfg) + (cap ? '<p class="rt-cap">' + cap + '</p>' : '') + '</div>'; }); }
  function triTab(cfg, angles, fns, cap) { return lazy(function () { return '<div class="rt-fig">' + G23Fig.rtri(cfg) + G23Fig.trigtable({ angles: angles, fns: fns }) + (cap ? '<p class="rt-cap">' + cap + '</p>' : '') + '</div>'; }); }
  function two(c1, c2, cap) { return lazy(function () { return '<div class="rt-fig">' + G23Fig.rtri(c1) + G23Fig.rtri(c2) + (cap ? '<p class="rt-cap">' + cap + '</p>' : '') + '</div>'; }); }
  function tab(angles, fns, cap) { return lazy(function () { return '<div class="rt-fig">' + G23Fig.trigtable({ angles: angles, fns: fns }) + (cap ? '<p class="rt-cap">' + cap + '</p>' : '') + '</div>'; }); }
  function big(t) { return { html: '<p class="rt-big">' + t + '</p>' }; }
  function ways(a, b) { return { html: '<div class="rt-ways"><div><b>' + a[0] + '</b>' + a[1] + '</div><div><b>' + b[0] + '</b>' + b[1] + '</div></div>' }; }
  // a window of table rows around an angle, with the angle at a varying place (so the table does not point at it)
  function around(d, at) { var lo = d - at, out = []; for (var i = 0; i < 5; i++) out.push(lo + i); return out; }

  /* ---------- the arithmetic, worked twice (table value and exact value) ---------- */
  function sideVal(known, fn, d, how) {
    var t = how === 'mul' ? known * tv(fn, d) : known / tv(fn, d), e = how === 'mul' ? known * Math[fn](d * D) : known / Math[fn](d * D);
    if (Math.round(t) !== Math.round(e) || Math.abs(e - Math.round(e)) > 0.45) throw new Error('g10-trig: ' + known + ' ' + how + ' ' + fn + ' ' + d + ' rounds badly');
    return { ans: Math.round(t), value: Math.round(e) };
  }
  function angVal(fn, ratio, rows) {
    var inv = { sin: Math.asin, cos: Math.acos, tan: Math.atan }[fn], e = inv(ratio) / D, best = rows[0];
    rows.forEach(function (r) { if (Math.abs(tv(fn, r) - ratio) < Math.abs(tv(fn, best) - ratio)) best = r; });
    if (best !== Math.round(e) || Math.abs(e - Math.round(e)) > 0.45) throw new Error('g10-trig: angle for ' + fn + ' ' + ratio + ' rounds badly');
    return { ans: best, value: Math.round(e) };
  }

  /* ---------- detectors ---------- */
  var OTHER = { sin: 'cos', cos: 'sin' };
  function detSide(known, fn, d, how) {
    var right = sideVal(known, fn, d, how).ans, R = Math.round;
    function val(f, h, deg) { var x = f === 'cot' ? 1 / Math.tan(deg * D) : Math[f](deg * D); return R(h === 'mul' ? known * x : known / x); }
    return function (v) {
      if (v === right) return [];
      if (v === val(OTHER[fn] || 'cot', how, d)) return ['opp-adj-swap'];
      if (v === val(fn, how === 'mul' ? 'div' : 'mul', d)) return ['solve-algebra-flip'];
      if (fn !== 'tan' && (v === val('tan', how, d) || v === val('tan', how === 'mul' ? 'div' : 'mul', d))) return ['hyp-misidentified'];
      if (fn === 'tan' && (v === val('sin', how, d) || v === val('cos', how, d))) return ['hyp-misidentified'];
      if (v === R(how === 'mul' ? known * Math[fn](d) : known / Math[fn](d))) return ['calculator-mode'];
      if (Math.abs(v - right) === 1) return ['slip'];
      return ['calc-error'];
    };
  }
  function detAng(ans) { return function (v) { if (v === ans) return []; if (v === 90 - ans) return ['opp-adj-swap']; if (v <= 1) return ['inverse-misuse']; if (Math.abs(v - ans) === 1) return ['slip']; return ['calc-error']; }; }
  var HINT = {
    'opp-adj-swap': 'Stand at the marked angle. Which side is across from it, and which side touches it?',
    'hyp-misidentified': 'The hypotenuse is across from the right angle, whichever way the triangle is turned.',
    'ratio-inverted': 'sin and cos put the hypotenuse underneath, so they are always less than 1.',
    'solve-algebra-flip': 'Is the unknown on top or underneath? If it is underneath, multiply both sides by it, then divide.',
    'calculator-mode': 'Use degrees. The table is in degrees.',
    'inverse-misuse': 'To find an angle from a ratio, use the inverse: sin⁻¹, cos⁻¹ or tan⁻¹.',
    'additive-scale': 'Similar triangles grow by multiplying, not by adding the same amount.',
    'size-dependent': 'The ratio depends on the angle, not on how big the triangle is.',
    'sin-as-variable': 'sin 40° is one number from the table, not sin times 40.',
    'calc-error': 'Check the table value and the arithmetic again.',
    slip: 'So close. Check the rounding.'
  };
  function diagFrom(det) { return function (v) { var t = (det(v) || [])[0]; return t && HINT[t] ? T(HINT[t]) : null; }; }

  /* ---------- items ---------- */
  var ROLE = { opp: 'opposite', adj: 'adjacent', hyp: 'hypotenuse' };
  // which side has this role, standing at ref
  function sideFor(role, ref) { return role === 'hyp' ? 'AB' : (role === 'opp') === (ref === 'A') ? 'BC' : 'AC'; }
  function roleOf(side, ref) { return side === 'AB' ? 'hyp' : (side === 'BC') === (ref === 'A') ? 'opp' : 'adj'; }
  function labelQ(legs, rot, flip, ref, role, k, extra) {
    var right = sideFor(role, ref), ch = cyc([right].concat(['BC', 'AC', 'AB'].filter(function (x) { return x !== right; })), k);
    var it = { group: 'labels', dim: 'concept', claim: 'labels', kind: 'choose', fig: tri({ legs: legs, rot: rot, flip: flip, ref: ref, letters: true, roles: false }),
      say: T('Stand at θ. ~ Which side is the ' + ROLE[role] + '?'), choices: ch.choices, ans: ch.ans,
      detect: function (i) { var r = roleOf(ch.choices[i], ref); return r === role ? [] : (r === 'hyp' || role === 'hyp') ? ['hyp-misidentified'] : ['opp-adj-swap']; } };
    for (var x in extra || {}) it[x] = extra[x];
    return it;
  }
  // tap the side (the component's pick mode)
  function pickQ(legs, rot, flip, ref, role, extra) {
    var it = { group: 'labels', dim: 'concept', claim: 'labels', kind: 'tool', tool: 'rtri', cfg: { legs: legs, rot: rot, flip: flip, ref: ref, pick: true, roles: false, letters: true },
      example: { pick: { opp: ref === 'A' ? 'a' : 'b', adj: ref === 'A' ? 'b' : 'a', hyp: 'c' }[role] }, check: function (st) { return st.picked === role; },
      detect: function (st) { return st.picked === role ? [] : !st.picked ? ['calc-error'] : (st.picked === 'hyp' || role === 'hyp') ? ['hyp-misidentified'] : ['opp-adj-swap']; },
      diag: function (st) { return !st.picked ? T('Tap a side first.') : T(HINT[(st.picked === 'hyp' || role === 'hyp') ? 'hyp-misidentified' : 'opp-adj-swap']); },
      say: T('Stand at θ. ~ Tap the ' + ROLE[role] + '.') };
    for (var x in extra || {}) it[x] = extra[x];
    return it;
  }
  // which fraction is sin, cos or tan of θ?
  function ratioQ(legs, rot, flip, ref, fn, k) {
    var a = legs[0], b = legs[1], c = Math.round(Math.sqrt(a * a + b * b)), opp = ref === 'A' ? a : b, adj = ref === 'A' ? b : a;
    var map = { sin: [opp, c], cos: [adj, c], tan: [opp, adj] }, r = map[fn];
    var wrong = fn === 'sin' ? [[adj, c, 'opp-adj-swap'], [c, opp, 'ratio-inverted'], [opp, adj, 'hyp-misidentified']]
      : fn === 'cos' ? [[opp, c, 'opp-adj-swap'], [c, adj, 'ratio-inverted'], [adj, opp, 'opp-adj-swap']]
        : [[adj, opp, 'opp-adj-swap'], [adj, c, 'hyp-misidentified'], [opp, c, 'hyp-misidentified']];
    var list = [[r[0], r[1], null]].concat(wrong), ch = cyc(list.map(function (x) { return x[0] + '/' + x[1]; }), k);
    return { group: 'ratios', dim: 'concept', claim: 'ratios', kind: 'choose', fig: tri({ legs: legs, rot: rot, flip: flip, ref: ref, roles: false }),
      say: T('Which fraction is ' + fn + ' θ?'), choices: ch.choices, ans: ch.ans, detect: function (i) { var t = list[ch.orig(i)][2]; return t ? [t] : []; } };
  }
  // similar triangles: the scale factor finds a missing side
  function simQ(s1, s2, b1, extra) {
    var b2 = s2 * b1 / s1, it = { group: 'similar', dim: 'procedure', claim: 'similar', kind: 'dial', ans: b2, data: { calc: [s2, '×', b1, '÷', s1] }, dial: { places: places(b2) },
      fig: two({ legs: [b1, s1], text: { a: String(b1), b: String(s1), c: '' }, roles: false, angleText: '', scale: Math.max(0.5, s1 / s2) }, { legs: [b1, s1], k: s2 / s1, rot: 90, flip: true, text: { a: '?', b: String(s2), c: '' }, roles: false, angleText: '' }, 'The two triangles are similar.'),
      say: T('The triangles are similar. ~ ' + s1 + ' matches ' + s2 + '. ~ What is the missing side?'),
      detect: function (v) { return v === b2 ? [] : v === b1 + s2 - s1 ? ['additive-scale'] : Math.abs(v - b2) === 1 ? ['slip'] : ['calc-error']; } };
    it.diag = diagFrom(it.detect);
    for (var x in extra || {}) it[x] = extra[x];
    return it;
  }
  function sameQ(d, h1, h2, k) {
    var ch = cyc(['The same', 'Bigger in the larger triangle', 'Smaller in the larger triangle'], k);
    return { group: 'ratios', dim: 'concept', claim: 'constant', kind: 'choose', fig: two({ angle: d, k: h1, angleText: d + '°', text: { a: '', b: '', c: String(h1) }, roles: false }, { angle: d, k: h2, rot: 180, flip: true, angleText: d + '°', text: { a: '', b: '', c: String(h2) }, roles: false }),
      say: T('Both triangles have a ' + d + '° angle. ~ The hypotenuses are ' + h1 + ' and ' + h2 + '. ~ How does opp ÷ hyp compare?'), choices: ch.choices, ans: ch.ans,
      detect: function (i) { return ch.orig(i) === 0 ? [] : ['size-dependent']; } };
  }
  function compQ(d, fn, extra) {
    var other = OTHER[fn], it = { group: 'ratios', dim: 'concept', claim: 'complement', kind: 'dial', ans: 90 - d, data: { calc: [90, '-', d] }, dial: { places: ['t', 'o'] },
      fig: big(fn + ' ' + d + '° = ' + other + ' ?°'), say: T(fn + ' ' + d + '° = ' + other + ' of which angle?'),
      detect: function (v) { return v === 90 - d ? [] : v === d ? ['opp-adj-swap'] : Math.abs(v - (90 - d)) === 1 ? ['slip'] : ['calc-error']; } };
    it.diag = function (v) { return v === d ? T('cos ' + d + '° is not sin ' + d + '°. The other acute angle is 90° − ' + d + '°.') : null; };
    for (var x in extra || {}) it[x] = extra[x];
    return it;
  }
  function doubleQ(k) {
    var ch = cyc(['No: sin 60° ≈ 0.87, not 1.00', 'Yes: double the angle, double the sin'], k);
    return { group: 'ratios', dim: 'concept', claim: 'constant', kind: 'choose', fig: tab([30, 60], ['sin']), say: T('Omar says sin 60° = 2 × sin 30°, ~ because 60 = 2 × 30. ~ Use the table. ~ Is he right?'), choices: ch.choices, ans: ch.ans,
      detect: function (i) { return ch.orig(i) === 0 ? [] : ['sin-as-variable']; } };
  }
  // find a side; who: which side is known/wanted, for the picture
  function sideQ(known, fn, d, how, o) {
    o = o || {};
    var v = sideVal(known, fn, d, how), det = detSide(known, fn, d, how), rows = around(d, o.at != null ? o.at : 2);
    var it = { group: o.group || 'side', dim: 'procedure', claim: o.claim || 'side', kind: 'dial', ans: v.ans, data: { value: v.value }, dial: { places: places(v.ans) },
      fig: triTab(o.cfg, rows, [fn], o.cap || 'A calculator is fine for the arithmetic.'), say: T(o.say), detect: det };
    it.diag = diagFrom(det);
    ['support', 'ev'].forEach(function (x) { if (o[x] != null) it[x] = o[x]; });
    return it;
  }
  function angQ(fn, top, bot, o) {
    o = o || {};
    var r = top / bot, guess = Math.round({ sin: Math.asin, cos: Math.acos, tan: Math.atan }[fn](r) / D), rows = around(guess, o.at != null ? o.at : 1), v = angVal(fn, r, rows), det = detAng(v.ans);
    var it = { group: o.group || 'angle', dim: 'procedure', claim: o.claim || 'angle', kind: 'dial', ans: v.ans, data: { value: v.value }, dial: { places: ['t', 'o'] },
      fig: triTab(o.cfg, rows, [fn], o.cap || (fn + ' θ = ' + top + ' ÷ ' + bot + ' ≈ ' + r.toFixed(4) + '. Find the closest value in the table.')), say: T(o.say), detect: det };
    it.diag = diagFrom(det);
    ['support', 'ev'].forEach(function (x) { if (o[x] != null) it[x] = o[x]; });
    return it;
  }
  function invQ(fn, val, k) {
    var ch = cyc(['θ = ' + fn + '⁻¹(' + val + ')', 'θ = ' + fn + '(' + val + ')', 'θ = 1 ÷ ' + fn + '(' + val + ')'], k);
    return { group: 'angle', dim: 'concept', claim: 'angle', kind: 'choose', fig: big(fn + ' θ = ' + val), say: T(fn + ' θ = ' + val + '. ~ Which finds the angle θ?'), choices: ch.choices, ans: ch.ans,
      detect: function (i) { return ch.orig(i) === 0 ? [] : ['inverse-misuse']; } };
  }
  function modeQ(k) {
    var ch = cyc(['It is set to radians, not degrees', 'sin 30° really is negative', 'He should have used sin⁻¹'], k);
    return { group: 'angle', dim: 'concept', claim: 'angle', kind: 'choose', fig: big('sin 30 = −0.988 ?'), say: T('Sami types sin 30 into a calculator. ~ It shows −0.988. ~ What went wrong?'), choices: ch.choices, ans: ch.ans,
      detect: function (i) { var j = ch.orig(i); return j === 0 ? [] : j === 1 ? ['calculator-mode'] : ['inverse-misuse']; } };
  }

  /* ---------- which ratio? which method? (the flexible dimension) ---------- */
  // which tool links what is known with what is wanted?
  function whichQ(known, want, ansIdx, cfg, say, k) {
    var list = ['sin', 'cos', 'tan', 'Pythagoras'], right = list[ansIdx], ch = cyc([right].concat(list.filter(function (x) { return x !== right; })), k);
    return { kind: 'choose', fig: tri(cfg), say: T(say), choices: ch.choices, ans: ch.ans,
      detect: function (i) { var c = ch.choices[i]; if (c === right) return []; if (c === 'Pythagoras' || right === 'Pythagoras') return ['hyp-misidentified']; if ((c === 'tan') !== (right === 'tan')) return ['hyp-misidentified']; return ['opp-adj-swap']; } };
  }
  function flexWhich(cfg, ansIdx, say1, side) {
    var s1 = whichQ(null, null, ansIdx, cfg, say1, 1 + (side.d % 3));
    var v = sideVal(side.known, side.fn, side.d, side.how), det = detSide(side.known, side.fn, side.d, side.how);
    return { group: 'method', dim: 'flexible', claim: 'flexible', screens: [s1,
      { kind: 'dial', fig: triTab(cfg, around(side.d, side.d % 5), [side.fn], 'A calculator is fine for the arithmetic.'), ans: v.ans, data: { value: v.value }, dial: { places: places(v.ans) }, detect: det, diag: diagFrom(det), say: T(side.say) }] };
  }
  // the same side two ways: a trig ratio, then Pythagoras
  function flexTwo(c, d) {
    var a = c * Math.sin(d * D), b1 = sideVal(c, 'cos', d, 'mul'), ar = Math.round(a * 10) / 10, b2 = Math.sqrt(c * c - ar * ar);
    if (Math.round(b2) !== b1.ans) throw new Error('g10-trig: flexTwo ' + c + ' ' + d);
    var cfg = { angle: d, k: c, rot: 180, text: { a: '', b: 'b', c: String(c) }, angleText: d + '°', roles: false };
    return { group: 'method', dim: 'flexible', claim: 'flexible', screens: [
      { kind: 'dial', fig: triTab(cfg, around(d, 2), ['cos'], 'A calculator is fine for the arithmetic.'), ans: b1.ans, data: { value: b1.value }, dial: { places: places(b1.ans) }, detect: detSide(c, 'cos', d, 'mul'), diag: diagFrom(detSide(c, 'cos', d, 'mul')),
        say: T('Find side b with a trig ratio. ~ Round to the nearest whole number.') },
      { kind: 'dial', fig: tri(Object.assign({}, cfg, { text: { a: String(ar), b: 'b', c: String(c) } }), 'The other leg is ' + ar + '. b² = ' + c + '² − ' + ar + '²'), ans: Math.round(b2), data: { value: b1.value }, dial: { places: places(b1.ans) },
        detect: function (v) { return v === Math.round(b2) ? [] : v === Math.round(Math.sqrt(c * c + ar * ar)) ? ['hyp-misidentified'] : Math.abs(v - Math.round(b2)) === 1 ? ['slip'] : ['calc-error']; },
        say: T('Now a second way. ~ The other leg is ' + ar + '. ~ Use Pythagoras to find b.') }] };
  }
  function flexAngles(a, b) {
    var c = Math.round(Math.sqrt(a * a + b * b)), rows = around(Math.round(Math.atan(a / b) / D), 2), v = angVal('tan', a / b, rows);
    var cfg = { legs: [a, b], rot: 90, angleText: 'θ', otherText: 'φ', roles: false };
    return { group: 'method', dim: 'flexible', claim: 'flexible', screens: [
      { kind: 'dial', fig: triTab(cfg, rows, ['tan'], 'tan θ = ' + a + ' ÷ ' + b), ans: v.ans, data: { value: v.value }, dial: { places: ['t', 'o'] }, detect: detAng(v.ans), diag: diagFrom(detAng(v.ans)), say: T('Find θ to the nearest degree.') },
      { kind: 'dial', fig: tri(cfg, 'The angles of a triangle add to 180°.'), ans: 90 - v.ans, data: { calc: [90, '-', v.ans] }, dial: { places: ['t', 'o'] },
        detect: function (x) { return x === 90 - v.ans ? [] : x === v.ans ? ['opp-adj-swap'] : ['calc-error']; }, say: T('Now φ, the other acute angle. ~ No table needed. ~ What is φ?') }] };
  }

  /* ---------- micro-lessons, one for each misconception ---------- */
  function microScale() {
    return { group: 'similar', dim: 'concept', support: true, micro: true, microFor: ['additive-scale'], screens: [
      { kind: 'talk', fig: two({ legs: [3, 4], text: { a: '3', b: '4', c: '5' }, roles: false, angleText: '', scale: 0.5 }, { legs: [3, 4], k: 2, rot: 90, flip: true, text: { a: '6', b: '8', c: '10' }, roles: false, angleText: '' }), say: T('Similar triangles grow by multiplying. ~ 4 becomes 8: ~ times 2. ~ So 3 becomes 6, ~ not 3 + 4.') },
      simQ(4, 10, 6, { group: 'similar', say: T('4 matches 10: ~ times 2.5. ~ What does 6 become?') })
    ] };
  }
  function microSize() {
    return { group: 'ratios', dim: 'concept', support: true, micro: true, microFor: ['size-dependent'], screens: [
      { kind: 'tool', tool: 'rtri', cfg: { legs: [3, 4], size: { min: 1, max: 4, step: 1 }, ratios: ['oh', 'ah', 'oa'] }, example: { sizes: [2, 3, 4] }, goal: function (st) { return st.sizes.length >= 3; },
        goalSay: T('Every size gives 0.60, 0.80 and 0.75. ~ The angle did not change, ~ so the ratios did not change.'), say: T('Drag the size slider to three sizes. ~ Watch the ratios.') },
      sameQ(50, 6, 15, 2)
    ] };
  }
  function microLabels() {
    return { group: 'labels', dim: 'concept', support: true, micro: true, microFor: ['opp-adj-swap', 'hyp-misidentified'], screens: [
      { kind: 'tool', tool: 'rtri', cfg: { legs: [5, 12], tap: true, rot: 150, letters: true }, example: { ref: 'B' }, goal: function (st) { return st.ref === 'B'; },
        goalSay: T('Opposite and adjacent swapped. ~ The hypotenuse stayed: ~ it is always across from the right angle.'), say: T('Opposite means across from the angle you stand at. ~ Tap angle B to stand there.') },
      pickQ([8, 15], 250, false, 'A', 'hyp', { group: 'labels', say: T('Turned around, ~ the hypotenuse is still across from the right angle. ~ Tap it.') })
    ] };
  }
  function microInvert() {
    return { group: 'ratios', dim: 'concept', support: true, micro: true, microFor: ['ratio-inverted', 'sin-as-variable', 'opp-adj-swap', 'hyp-misidentified'], screens: [
      { kind: 'talk', fig: tri({ legs: [5, 12], rot: 30, roles: true }), say: T('sin θ = opposite ÷ hypotenuse. ~ cos θ = adjacent ÷ hypotenuse. ~ tan θ = opposite ÷ adjacent. ~ The hypotenuse is the longest side, ~ so sin and cos are less than 1.') },
      ratioQ([5, 12], 30, false, 'A', 'cos', 1)
    ] };
  }
  function microFlip() {
    return { group: 'side', dim: 'concept', support: true, micro: true, microFor: ['solve-algebra-flip'], screens: [
      { kind: 'talk', fig: { html: '<div class="rt-ways"><div><b>x on top</b>sin 40° = x ÷ 12<br>x = 12 × sin 40°</div><div><b>x underneath</b>sin 40° = 9 ÷ x<br>x × sin 40° = 9<br>x = 9 ÷ sin 40°</div></div>' },
        say: T('Write the ratio first. ~ If x is on top, multiply. ~ If x is underneath, multiply both sides by x, ~ then divide.') },
      sideQ(9, 'sin', 40, 'div', { support: true, cfg: { angle: 40, k: 14, text: { a: '9', b: '', c: 'x' }, angleText: '40°', roles: true }, say: 'sin 40° = 9 ÷ x. ~ So x = 9 ÷ sin 40°. ~ Find x to the nearest whole number.' })
    ] };
  }
  function microChoose() {
    return { group: 'side', dim: 'concept', support: true, micro: true, microFor: ['opp-adj-swap', 'hyp-misidentified'], screens: [
      { kind: 'talk', fig: tri({ angle: 35, k: 20, rot: 270, text: { a: '', b: 'x', c: '20' }, angleText: '35°', roles: true }), say: T('Mark the angle. ~ Name the two sides you know or want: ~ here adjacent and hypotenuse. ~ The ratio with both is cos.') },
      sideQ(20, 'cos', 35, 'mul', { support: true, cfg: { angle: 35, k: 20, rot: 270, text: { a: '', b: 'x', c: '20' }, angleText: '35°', roles: true }, say: 'cos 35° = x ÷ 20. ~ Find x to the nearest whole number.' })
    ] };
  }
  function microMode() {
    return { group: 'side', dim: 'concept', support: true, micro: true, microFor: ['calculator-mode'], screens: [
      { kind: 'talk', fig: tab([30, 45, 60], ['sin']), say: T('Our angles are in degrees. ~ sin 30° is exactly 0.5. ~ If a calculator gives anything else, ~ switch it to degrees, ~ or use the table.') },
      modeQ(1)
    ] };
  }
  function microInverse() {
    return { group: 'angle', dim: 'concept', support: true, micro: true, microFor: ['inverse-misuse', 'opp-adj-swap'], screens: [
      { kind: 'talk', fig: tab([42, 43, 44, 45, 46], ['sin']), say: T('sin turns an angle into a ratio. ~ sin⁻¹ turns a ratio back into an angle. ~ In the table: find the ratio in the sin column, ~ then read the angle.') },
      angQ('sin', 7, 10, { support: true, at: 2, cfg: { angle: 44, k: 10, text: { a: '7', b: '', c: '10' }, roles: true }, say: 'sin θ = 7 ÷ 10 = 0.7. ~ Which angle has sin closest to 0.7?' })
    ] };
  }
  function microMethod() {
    return { group: 'method', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: { html: '<div class="rt-ways"><div><b>Two sides known, third side wanted</b>Pythagoras</div><div><b>An angle and a side</b>Mark the angle, name the sides, choose sin, cos or tan</div></div>' },
        say: T('Which method? ~ Two sides and no angle: ~ Pythagoras. ~ An angle is known or wanted: ~ a trig ratio.') },
      { kind: 'choose', fig: tri({ legs: [9, 12], rot: 200, text: { a: '9', b: '12', c: '?' }, angleText: '', roles: false }), say: T('Two legs are 9 and 12. ~ Which finds the hypotenuse most simply?'), choices: ['Pythagoras', 'tan', 'sin⁻¹'], ans: 0,
        detect: function (i) { return i === 0 ? [] : ['hyp-misidentified']; } }
    ] };
  }

  /* ---------- transfer: elevation and depression ---------- */
  function ctx(group, known, fn, d, how, cfg, say) { var it = sideQ(known, fn, d, how, { group: group, claim: 'apply', cfg: cfg, say: say, at: d % 5 }); return it; }

  G23.module({
    id: 'g10-trig', title: 'Right-triangle trigonometry', grade: '10', strand: 'Geometry', icon: '📐', retainGroups: ['labels', 'side', 'angle'],
    autoFrac: { div: true }, // g23/engine.js stacks the fractions (5/13) and the ratios written a ÷ b (sin 40° = x ÷ 12) in what students read
    claims: {
      'similar': 'Uses a scale factor between similar triangles to find a missing side',
      'labels': 'Names the opposite, adjacent and hypotenuse from a given angle, in any orientation',
      'ratios': 'Writes sin, cos and tan of an angle as ratios of side lengths',
      'constant': 'Explains that a trig ratio depends on the angle, not on the size of the triangle (similarity)',
      'complement': 'Uses sin θ = cos(90° − θ)',
      'side': 'Finds a missing side with a trig ratio, with the unknown on top or underneath',
      'angle': 'Finds a missing angle with an inverse trig ratio',
      'flexible': 'Chooses a method (which ratio, or trig or Pythagoras) and solves a triangle two ways',
      'apply': 'Solves right triangles in context: angles of elevation and depression'
    },
    misconceptions: {
      'additive-scale': { label: 'Adds the difference between similar triangles instead of multiplying by the scale factor (4 → 10, so 6 → 12)', foundational: true, warmup: 'g10-size' },
      'size-dependent': { label: 'Thinks a bigger triangle has a bigger sin 30°', foundational: true, warmup: 'g10-size' },
      'opp-adj-swap': { label: 'Labels opposite and adjacent from the wrong angle (uses cos when sin is needed)', warmup: 'g10-labels' },
      'hyp-misidentified': { label: 'Takes a long leg (often the horizontal one) as the hypotenuse, or picks tan when the hypotenuse is involved', warmup: 'g10-labels' },
      'ratio-inverted': { label: 'Writes a ratio upside down (sin θ = hyp/opp, a value above 1)', warmup: 'g10-labels' },
      'solve-algebra-flip': { label: 'Multiplies when the unknown is underneath (x = 9 × sin 40° instead of 9 ÷ sin 40°)', warmup: 'g10-flip' },
      'inverse-misuse': { label: 'Uses sin(0.7) instead of sin⁻¹(0.7) to find an angle' },
      'calculator-mode': { label: 'Works in radians instead of degrees' },
      'sin-as-variable': { label: 'Treats sin x as sin times x (sin 60° = 2 × sin 30°)' },
      'calc-error': { label: 'Errors with no clear pattern yet' }
    },
    probes: {
      'additive-scale': { confirm: [1],
        screen: { kind: 'choose', say: T('Quick question. ~ A triangle with sides 2 and 3 is enlarged. ~ The 2 becomes 6. ~ What does the 3 become?'), choices: ['9', '7', '6'], ans: 0 } },
      'size-dependent': { confirm: [1, 2],
        screen: { kind: 'choose', say: T('Quick question. ~ A triangle is enlarged to twice the size. ~ What happens to sin of its 30° angle?'), choices: ['It stays 0.5', 'It doubles to 1', 'It halves'], ans: 0 } },
      'opp-adj-swap': { confirm: [1], alt: { 2: 'hyp-misidentified' },
        screen: { kind: 'choose', fig: tri({ legs: [3, 4], rot: 90, ref: 'B', letters: true, roles: false }), say: T('Quick question. ~ Standing at θ, ~ which side is opposite?'), choices: ['AC', 'BC', 'AB'], ans: 0 } },
      'hyp-misidentified': { confirm: [1, 2],
        screen: { kind: 'choose', say: T('Quick question. ~ Where is the hypotenuse?'), choices: ['Across from the right angle', 'Along the bottom', 'Next to the marked angle'], ans: 0 } },
      'ratio-inverted': { confirm: [1],
        screen: { kind: 'choose', say: T('Quick question. ~ Can sin θ be bigger than 1 in a right triangle?'), choices: ['No: the hypotenuse is longest', 'Yes, for big angles'], ans: 0 } },
      'solve-algebra-flip': { confirm: [1], alt: { 2: 'inverse-misuse' },
        screen: { kind: 'choose', say: T('Quick question. ~ cos 50° = 8 ÷ x. ~ What is x?'), choices: ['x = 8 ÷ cos 50°', 'x = 8 × cos 50°', 'x = cos⁻¹(8)'], ans: 0 } },
      'inverse-misuse': { confirm: [1, 2],
        screen: { kind: 'choose', say: T('Quick question. ~ tan θ = 1.5. ~ How do you find θ?'), choices: ['θ = tan⁻¹(1.5)', 'θ = tan(1.5)', 'θ = 1.5 × 45'], ans: 0 } },
      'calculator-mode': { confirm: [1],
        screen: { kind: 'choose', say: T('Quick question. ~ Your calculator says cos 60 = −0.95. ~ What do you do?'), choices: ['Switch it to degrees', 'Write −0.95', 'Use sin instead'], ans: 0 } },
      'sin-as-variable': { confirm: [1],
        screen: { kind: 'choose', say: T('Quick question. ~ Is sin 40° the same as sin × 40?'), choices: ['No: sin 40° is one number, about 0.64', 'Yes'], ans: 0 } }
    },
    howOptions: ['I used the table', 'I used a calculator', 'I used Pythagoras', 'I just knew it'],
    warmups: {
      'g10-size': { title: 'Does a bigger ramp mean a steeper ramp?', skill: 'g10-trig', demo: { tool: 'rtri', cfg: { legs: [3, 4], size: { min: 1, max: 5, step: 1 }, ratios: ['oh', 'ah', 'oa'], letters: true } },
        launch: 'Ask: "Two ramps rise at the same angle. One is 3 times as long. Is it 3 times as steep?" Take a vote.',
        steps: ['Show the 3-4-5 triangle and drag the size slider. The dashed outlines are earlier sizes: same angle, similar triangles.', 'Read the ratio lines aloud at each size: 0.60, 0.80, 0.75 every time.', 'Ask what would change the ratios. (Only the angle.) This is why sin, cos and tan belong to the angle.'],
        talk: ['Why do similar triangles have equal side ratios?', 'If 4 grows to 10, what does 6 grow to, and why not 12?'],
        listen: 'Listen for "multiply by the scale factor" and "the ratio depends on the angle". Students who add the difference, or who think a bigger triangle has a bigger sin, are reasoning additively.' },
      'g10-labels': { title: 'Where are you standing?', skill: 'g10-trig', demo: { tool: 'rtri', cfg: { legs: [5, 12], tap: true, rot: 140, letters: true } },
        launch: 'Show the triangle turned on its side. Ask: "Which side is opposite θ?" Then tap the other angle and ask again.',
        steps: ['Stand at A: name opposite, adjacent and hypotenuse.', 'Tap B: opposite and adjacent swap. Ask what did not change. (The hypotenuse.)', 'Turn the triangle so the long leg is along the bottom. Ask where the hypotenuse is now.'],
        talk: ['Why does the hypotenuse never change?', 'If sin A = 5/13, what is cos B? Why?'],
        listen: 'Listen for "across from the angle" and "across from the right angle". Students who call the bottom side the hypotenuse are reading the picture, not the angle.' },
      'g10-flip': { title: 'On top or underneath?', skill: 'g10-trig', demo: { tool: 'rtri', cfg: { angle: 40, k: 14, turn: { min: 20, max: 70, step: 5 }, ratios: ['sin', 'cos', 'tan'] } },
        launch: 'Write sin 40° = 9 ÷ x. Say: "Lina wrote x = 9 × sin 40° = 5.8. Reem wrote x = 9 ÷ sin 40° = 14. Who is right?"',
        steps: ['Check with the hypotenuse: it must be the longest side, longer than 9. Only 14 works.', 'Multiply both sides by x, then divide by sin 40°. Write each line.', 'Contrast sin 40° = x ÷ 12, where x is on top: multiply.'],
        talk: ['How can you tell before calculating that 5.8 is wrong?', 'When do you multiply and when do you divide?'],
        listen: 'Listen for "x is underneath, so divide". Students who always multiply are copying a pattern, not solving the equation.' }
    },
    fb: {
      right: [S('Yes. That is it.'), S('Correct.'), S('Well done.')],
      tryAgain: S('Not quite. ~ Have another try.'),
      onePlace: S('Check one step at a time.'),
      reveal: S('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: S('Not this time. ~ Here is the answer. ~ Next, ~ let\'s look at it together.'),
      showMe: S('Here is one way. ~ Take a look.'),
      slip: S('That looks like a rounding slip. ~ Here is the answer. ~ Let\'s try another one.'),
      reversed: S('Check which digit goes in each place.'), packOnes: S('Check your ones.'), packTens: S('Check your tens.'),
      checkH: S('Check your hundreds.'), checkT: S('Check your tens.'), checkO: S('Check your ones.'), zeroTens: S('The tens digit is zero.'), zeroOnes: S('The ones digit is zero.'),
      dialHint: T('Not quite. ~ Mark the angle, ~ name the sides, ~ then check the table value.'),
      solveHint: S('Not quite. ~ Try again.'),
      switchAsk: S('Yes. ~ Now show it another way.'), switchAskTool: S('Yes. ~ Now show it another way.'), switchDifferent: S('Try a different method.'), switchLand: S('Finish the method, then check.'), switchDone: S('Two methods, the same answer.'),
      howAsk: S('How did you work it out?'), howThanks: S('Thank you.'),
      sameWay: S('You already found that one.'), anotherWay: S('Another one. ~ Keep going.'),
      noteTry: S('Try another word.'), notesDone: S('Your notes are complete.'),
      probeThanks: S('Thank you. ~ That helps me understand your thinking.'),
      finished: S('You finished. ~ Here is what you showed.'),
      timeUp: S('Time is up for today. ~ Your work is saved.'),
      retainIntro: S('Welcome back. ~ A few questions to see what you remember.')
    },
    parts: [
      /* 1. challenge: before any teaching */
      { key: 'challenge', screens: [
        { kind: 'choose', predict: true, fig: two({ angle: 12, k: 4, text: { a: '?', b: '', c: '4 m' }, angleText: '12°', roles: false }, { angle: 12, k: 8, text: { a: '?', b: '', c: '8 m' }, angleText: '12°', roles: false }),
          say: T('Two ramps at AISR rise at the same angle, 12°. ~ One is 4 m long, ~ the other 8 m. ~~ How does the rise of the long ramp compare?'),
          choices: ['Twice as high', 'The same height', 'Four times as high'], after: T('Let\'s find out with a triangle you can resize.') }
      ] },
      /* 2. explore: the dilation slider */
      { key: 'explore', screens: [
        { kind: 'tool', tool: 'rtri', cfg: { legs: [3, 4], size: { min: 1, max: 4, step: 1 }, ratios: ['oh', 'ah', 'oa'], letters: true }, example: { sizes: [2, 3, 4] }, goal: function (st) { return st.sizes.length >= 3; },
          goalSay: T('Each size is an enlargement of the first: similar triangles. ~ The sides grow, ~ but every ratio stays the same.'), say: T('This triangle has a fixed angle at A. ~ Drag the size slider to at least three sizes. ~ Watch the ratio lines.') }
      ] },
      /* 3. discover: ratios belong to the angle; build a sine table; stand at the other angle */
      { key: 'discover', screens: [
        { kind: 'choose', ev: 'visual', claim: 'constant', fig: two({ legs: [3, 4], text: { a: '3', b: '4', c: '5' }, roles: true, scale: 0.5 }, { legs: [3, 4], k: 5, rot: 90, flip: true, text: { a: '15', b: '20', c: '?' }, roles: true }), say: T('The big triangle is 5 times the small one. ~ opp ÷ hyp is 3 ÷ 5 = 0.6 in the small one. ~ What is it in the big one?'),
          choices: ['0.6', '3', '15 ÷ 5 = 3'], ans: 0, hint: T('The hypotenuse grew too: 25.'), right: T('0.6. ~ 15 ÷ 25 = 3 ÷ 5. ~ Similar triangles have equal ratios.'), note: 'For a fixed angle, opp ÷ hyp [stays the same|grows|shrinks] when the triangle is enlarged.' },
        { kind: 'tool', ev: 'visual', claim: 'constant', tool: 'rtri', cfg: { angle: 30, k: 10, turn: { min: 10, max: 80, step: 10 }, ratios: ['oh'], record: true }, example: { recorded: [[20], [40], [60]] }, goal: function (st) { return st.recorded.length >= 3 && uniqN(st.recorded.map(function (r) { return r.angle; })) >= 3; },
          goalSay: T('You built a small sine table. ~ A bigger angle gives a bigger opp ÷ hyp. ~ This ratio has a name: ~ the sine of the angle.'), say: T('Now change the angle. ~ Record opp ÷ hyp for three different angles.') },
        { kind: 'tool', ev: 'visual', claim: 'labels', tool: 'rtri', cfg: { legs: [5, 12], tap: true, rot: 200, letters: true }, example: { ref: 'B' }, goal: function (st) { return st.ref === 'B'; },
          goalSay: T('Opposite and adjacent swapped places. ~ The hypotenuse stayed. ~ So sin B = cos A.'), say: T('Opposite and adjacent depend on where you stand. ~ Tap angle B to stand there.') },
        { kind: 'choose', ev: 'visual', claim: 'complement', fig: tri({ legs: [5, 12], rot: 200, letters: true }), say: T('sin A = 5/13. ~ Standing at B, ~ which ratio is also 5/13?'), choices: ['cos B', 'sin B', 'tan B'], ans: 0,
          hint: T('At B, the side 5 touches the angle.'), right: T('cos B. ~ A and B add to 90°, ~ so sin A = cos(90° − A).'), note: 'sin θ = cos(90° − θ), because the opposite side for one acute angle is [adjacent|opposite|the hypotenuse] for the other.' }
      ] },
      /* 4. interactive notes */
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'choose', claim: 'ratios', fig: tri({ angle: 37, k: 10, rot: 90, angleText: 'θ', roles: true }), say: T('sin θ is which ratio?'), choices: ['opposite ÷ hypotenuse', 'adjacent ÷ hypotenuse', 'hypotenuse ÷ opposite'], ans: 0,
          hint: T('sine goes with opposite.'), right: T('sin θ = opp ÷ hyp, ~ cos θ = adj ÷ hyp, ~ tan θ = opp ÷ adj.'), note: 'sin θ = opposite ÷ [hypotenuse|adjacent|θ], cos θ = adjacent ÷ hypotenuse, tan θ = opposite ÷ adjacent.' },
        { kind: 'choose', claim: 'side', fig: { html: '<p class="rt-big">sin 40° = 9 ÷ x</p>' }, say: T('x is underneath. ~ What is x?'), choices: ['9 ÷ sin 40°', '9 × sin 40°', 'sin 40° ÷ 9'], ans: 0,
          hint: T('Multiply both sides by x, then divide by sin 40°.'), right: T('x = 9 ÷ sin 40°. ~ Unknown underneath: divide.'), note: 'When the unknown side is underneath, multiply both sides by it and then [divide|add|subtract].' },
        { kind: 'choose', claim: 'angle', fig: tab([43, 44, 45], ['sin']), say: T('sin θ = 0.7. ~ How do you find θ?'), choices: ['θ = sin⁻¹(0.7)', 'θ = sin(0.7)', 'θ = 0.7 × 90'], ans: 0,
          hint: T('Turn the ratio back into an angle.'), right: T('sin⁻¹: about 44°.'), note: 'To find an angle from a ratio, use the [inverse|square|reciprocal]: sin⁻¹, cos⁻¹ or tan⁻¹.' },
        { kind: 'mynotes', ev: null, say: T('Now write your notes. ~ Tap the missing word in each one.') }
      ] },
      /* 5. guided reasoning */
      { key: 'guided', groups: ['model', 'mistake', 'method'], bank: [
        { group: 'model', dim: 'procedure', claim: 'side', screens: [sideQ(12, 'sin', 40, 'mul', { ev: 'guided', cfg: { angle: 40, k: 12, text: { a: 'x', b: '', c: '12' }, angleText: '40°', roles: true }, say: 'Stand at 40°. ~ x is opposite, ~ 12 is the hypotenuse: ~ sin 40° = x ÷ 12. ~ Find x to the nearest whole number.' })] },
        { group: 'model', dim: 'procedure', claim: 'side', screens: [sideQ(15, 'tan', 52, 'mul', { ev: 'guided', cfg: { angle: 52, k: 24, rot: 90, text: { a: 'x', b: '15', c: '' }, angleText: '52°', roles: true }, say: 'x is opposite, ~ 15 is adjacent: ~ tan 52° = x ÷ 15. ~ Find x to the nearest whole number.' })] },
        { group: 'mistake', dim: 'concept', claim: 'labels', screens: [
          { kind: 'choose', ev: 'guided', fig: tri({ angle: 30, k: 16, rot: 180, text: { a: '', b: 'x', c: '16' }, angleText: '30°', roles: false }), say: T('Faisal writes sin 30° = x ÷ 16. ~ Noura writes cos 30° = x ÷ 16. ~~ Who is right?'), choices: ['Noura', 'Faisal', 'Both'], ans: 0,
            hint: T('Stand at 30°. Does side x touch the angle?'), right: T('Noura. ~ x touches the 30° angle: ~ it is adjacent.') },
          { kind: 'choose', ev: 'guided', say: T('What did Faisal do?'), choices: ['Called the adjacent side opposite', 'Divided instead of multiplying', 'Used radians'], ans: 0, hint: T('Look at which side he called opposite.'), right: T('Yes. ~ He labelled from the wrong angle.') }
        ] },
        { group: 'mistake', dim: 'concept', claim: 'side', screens: [
          { kind: 'choose', ev: 'guided', fig: ways(['Lina', 'cos 50° = 8 ÷ x<br>x = 8 × cos 50°<br>x ≈ 5'], ['Reem', 'cos 50° = 8 ÷ x<br>x = 8 ÷ cos 50°<br>x ≈ 12']), say: T('x is the hypotenuse. ~ Lina gets 5. ~ Reem gets 12. ~~ Who is right?'), choices: ['Reem', 'Lina', 'Neither'], ans: 0,
            hint: T('The hypotenuse must be longer than 8.'), right: T('Reem. ~ A hypotenuse of 5 would be shorter than the leg of 8.') },
          { kind: 'choose', ev: 'guided', say: T('Where did Lina go wrong?'), choices: ['x was underneath, so she should divide', 'She used the wrong ratio', 'She rounded too early'], ans: 0, hint: T('Look at her second line.'), right: T('Yes. ~ Multiply both sides by x first: ~ x × cos 50° = 8.') }
        ] },
        { group: 'method', dim: 'flexible', claim: 'flexible', screens: [
          { kind: 'choose', ev: 'guided', fig: ways(['Ji-woo', 'sin θ = 8 ÷ 17<br>θ = sin⁻¹(0.4706) ≈ 28°'], ['Arjun', 'tan θ = 8 ÷ 15<br>θ = tan⁻¹(0.5333) ≈ 28°']), say: T('A triangle has sides 8, 15 and 17. ~ Ji-woo uses sin, ~ Arjun uses tan. ~~ Who is right?'), choices: ['Both', 'Only Ji-woo', 'Only Arjun'], ans: 0,
            hint: T('Do both use sides that touch or face θ correctly?'), right: T('Both. ~ Any pair of sides with the right ratio gives the same angle.') }
        ] },
        { group: 'method', dim: 'flexible', claim: 'flexible', screens: [
          { kind: 'choose', ev: 'guided', fig: tri({ legs: [7, 24], rot: 270, text: { a: '7', b: '24', c: '?' }, angleText: '', roles: false }), say: T('You know both legs, 7 and 24. ~ Which method finds the hypotenuse with no table?'), choices: ['Pythagoras', 'sin', 'cos⁻¹'], ans: 0,
            hint: T('No angle is given.'), right: T('Pythagoras: ~ 7² + 24² = 625, ~ so the hypotenuse is 25.') }
        ] }
      ] },
      /* 6. on my own: six kinds; a miss brings a follow-up, a lesson and a fresh try */
      { key: 'own', ev: 'independent', adaptive: true, groups: ['similar', 'labels', 'ratios', 'side', 'angle', 'method'], bank: [
        simQ(4, 10, 6), simQ(6, 15, 8), simQ(5, 20, 7), simQ(8, 12, 10), simQ(3, 12, 5, { support: true, say: T('3 matches 12: ~ times 4. ~ So 5 becomes 5 × 4. ~ What is the missing side?') }), microScale(),
        labelQ([5, 12], 0, false, 'A', 'opp', 1), labelQ([8, 15], 180, true, 'B', 'adj', 2), labelQ([20, 21], 90, false, 'A', 'hyp', 0), pickQ([7, 24], 300, true, 'B', 'opp'), pickQ([9, 40], 30, false, 'A', 'hyp'),
        pickQ([3, 4], 120, false, 'B', 'opp', { support: true, cfg: { legs: [3, 4], rot: 120, ref: 'B', pick: true, roles: true, letters: true }, say: T('The colours show the roles. ~ Tap the opposite side.') }), microLabels(),
        ratioQ([5, 12], 200, false, 'A', 'sin', 1), ratioQ([8, 15], 90, true, 'B', 'cos', 2), ratioQ([7, 24], 0, false, 'A', 'tan', 3), sameQ(30, 5, 20, 1), compQ(28, 'sin'), doubleQ(1),
        compQ(35, 'cos', { support: true, fig: tri({ legs: [7, 10], letters: true, angleText: '35°', otherText: '?', roles: false }), say: T('The two acute angles add to 90°. ~ cos 35° = sin of which angle?') }), microSize(), microInvert(),
        sideQ(20, 'cos', 35, 'mul', { cfg: { angle: 35, k: 20, rot: 90, text: { a: '', b: 'x', c: '20' }, angleText: '35°', roles: false }, say: 'Find x to the nearest whole number.' }),
        sideQ(9, 'sin', 35, 'div', { at: 1, cfg: { angle: 35, k: 16, rot: 180, flip: true, text: { a: '9', b: '', c: 'x' }, angleText: '35°', roles: false }, say: 'Find x to the nearest whole number.' }),
        sideQ(14, 'cos', 48, 'div', { at: 3, cfg: { angle: 48, k: 21, rot: 270, text: { a: '', b: '14', c: 'x' }, angleText: '48°', roles: false }, say: 'Find x to the nearest whole number.' }),
        sideQ(10, 'tan', 28, 'div', { at: 0, cfg: { angle: 28, k: 21, rot: 30, text: { a: '10', b: 'x', c: '' }, angleText: '28°', roles: false }, say: 'Find x to the nearest whole number.' }),
        sideQ(30, 'sin', 24, 'mul', { at: 4, cfg: { angle: 24, k: 30, flip: true, text: { a: 'x', b: '', c: '30' }, angleText: '24°', roles: false }, say: 'Find x to the nearest whole number.' }),
        sideQ(25, 'tan', 40, 'mul', { support: true, cfg: { angle: 40, k: 32, text: { a: 'x', b: '25', c: '' }, angleText: '40°', roles: true }, say: 'x is opposite and 25 is adjacent, ~ so tan 40° = x ÷ 25. ~ Find x to the nearest whole number.' }), microFlip(), microChoose(), microMode(),
        angQ('sin', 7, 10, { at: 2, cfg: { angle: 44, k: 10, rot: 90, text: { a: '7', b: '', c: '10' }, roles: false }, say: 'Find θ to the nearest degree.' }),
        angQ('cos', 5, 8, { at: 3, cfg: { angle: 51, k: 8, rot: 180, text: { a: '', b: '5', c: '8' }, roles: false }, say: 'Find θ to the nearest degree.' }),
        angQ('tan', 9, 4, { at: 0, cfg: { legs: [9, 4], rot: 270, flip: true, text: { a: '9', b: '4', c: '' }, roles: false }, say: 'Find θ to the nearest degree.' }),
        invQ('cos', 0.35, 2), modeQ(2),
        angQ('tan', 5, 9, { support: true, at: 1, cfg: { legs: [5, 9], text: { a: '5', b: '9', c: '' }, roles: true }, say: 'tan θ = opp ÷ adj = 5 ÷ 9. ~ Find the closest tan in the table.' }), microInverse(),
        flexWhich({ angle: 38, k: 18, rot: 90, text: { a: 'x', b: '', c: '18' }, angleText: '38°', roles: false }, 0, 'Which ratio links 18 and x?', { known: 18, fn: 'sin', d: 38, how: 'mul', say: 'Now find x to the nearest whole number.' }),
        flexWhich({ angle: 55, k: 20, rot: 180, flip: true, text: { a: '', b: '11', c: 'x' }, angleText: '55°', roles: false }, 1, 'Which ratio links 11 and x?', { known: 11, fn: 'cos', d: 55, how: 'div', say: 'Now find x to the nearest whole number.' }),
        flexTwo(20, 30), flexTwo(13, 50), flexAngles(8, 15),
        { group: 'method', dim: 'flexible', claim: 'flexible', support: true, kind: 'choose', fig: tri({ legs: [6, 8], rot: 90, text: { a: '6', b: '8', c: '?' }, angleText: '', roles: true }), say: T('Two legs are known and no angle is given. ~ Which method finds the hypotenuse?'), choices: ['Pythagoras', 'tan', 'sin⁻¹'], ans: 0,
          detect: function (i) { return i === 0 ? [] : ['hyp-misidentified']; } }, microMethod()
      ] },
      /* 7. transfer: angles of elevation and depression */
      { key: 'transfer', ev: 'transfer', groups: ['elevation', 'depression'], bank: [
        ctx('elevation', 40, 'tan', 58, 'mul', { angle: 58, k: 75, text: { a: 'h', b: '40 m', c: '' }, angleText: '58°', roles: false }, 'You stand 40 m from the foot of a tower in Riyadh. ~ The angle of elevation to the top is 58°. ~ How tall is the tower, to the nearest metre?'),
        ctx('elevation', 60, 'sin', 35, 'mul', { angle: 35, k: 60, flip: true, text: { a: 'h', b: '', c: '60 m' }, angleText: '35°', roles: false }, 'A kite on the Jeddah Corniche flies on a 60 m string. ~ The string makes 35° with the ground. ~ How high is the kite, to the nearest metre?'),
        angQ('tan', 1, 12, { group: 'elevation', claim: 'apply', at: 2, cfg: { legs: [1, 12], text: { a: '1 m', b: '12 m', c: '' }, roles: false, H: 160 }, say: 'An AISR ramp rises 1 m over 12 m along the ground. ~ What angle does it make with the ground, to the nearest degree?' }),
        ctx('depression', 45, 'tan', 22, 'div', { angle: 22, k: 120, text: { a: '45 m', b: 'd', c: '' }, angleText: '22°', roles: false, H: 170 }, 'From a 45 m cliff at the Edge of the World near Riyadh, ~ the angle of depression to a car is 22°. ~ It equals the angle of elevation from the car. ~ How far is the car from the foot of the cliff, to the nearest metre?'),
        ctx('depression', 80, 'tan', 50, 'div', { angle: 50, k: 104, flip: true, text: { a: '80 m', b: 'd', c: '' }, angleText: '50°', roles: false }, 'A drone hovers 80 m above the AISR field. ~ The angle of depression to the goal is 50°. ~ How far is the goal along the ground, to the nearest metre?'),
        ctx('depression', 30, 'sin', 25, 'div', { angle: 25, k: 71, text: { a: '30 m', b: '', c: 'L' }, angleText: '25°', roles: false, H: 170 }, 'From the top of a 30 m lighthouse in Alexandria, ~ the angle of depression to a boat is 25°. ~ How long is the straight line from the top to the boat, to the nearest metre?')
      ] }
    ]
  });
  function uniqN(l) { var o = []; l.forEach(function (x) { if (o.indexOf(x) < 0) o.push(x); }); return o.length; }
})();
