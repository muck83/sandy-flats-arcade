/* Skill: Missing angles with inverse trig (g-trig-angles). Geometry extension (past the MAP map).
   Built for the Sandy Flats skill engine (warmup-engine.js) with the shared helper skills/x-plot.js: fill-in notes
   with a right-triangle manipulative (change the opposite and adjacent sides; the angle θ = tan⁻¹(opp ÷ adj), the
   hypotenuse, sin θ and cos θ and the other acute angle update live), guided practice in decide / do steps, then
   On your own. Colours as in g-trig: opposite orange, adjacent blue, hypotenuse purple.
   No calculator needed: each problem prints a short trig table, and the student finds the angle whose value is closest
   to their ratio (that is what sin⁻¹, cos⁻¹ and tan⁻¹ do).
   level 1: choose the ratio from two given sides, then the angle. level 2: a ladder (or ramp) and both acute angles.
   level 3 (stretch): find the third side with Pythagoras, then the angle from the two given sides.
   Every answer is computed, then checked a second, independent way (Math.atan2 on the sides, and the table lookup of
   the ratio rounded to 3 decimal places lands on the same whole degree). */
(function () {
  'use strict';
  var ID = 'g-trig-angles', SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; }, XP = window.SFA_XPLOT;
  if (!XP) return;
  var N = XP.N, fr = XP.fr, others = XP.others, mc = XP.mc, close = XP.close;
  var v = function (s) { return '<i class="mv">' + s + '</i>'; }, TH = v('θ'), SQ = '<sup>2</sup>', RAD = Math.PI / 180, DEG = 180 / Math.PI;
  function eq(h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; }
  var O = function (s) { return '<b class="ta-o">' + s + '</b>'; }, A = function (s) { return '<b class="ta-a">' + s + '</b>'; }, H = function (s) { return '<b class="ta-h">' + s + '</b>'; };
  var FN = { sin: Math.sin, cos: Math.cos, tan: Math.tan }, INV = { sin: 'sin⁻¹', cos: 'cos⁻¹', tan: 'tan⁻¹' };
  var RATIO = { sin: function () { return fr(O('opp'), H('hyp')); }, cos: function () { return fr(A('adj'), H('hyp')); }, tan: function () { return fr(O('opp'), A('adj')); } };
  var CSS = '.ta-o{color:#B5400B}.ta-a{color:#1D4ED8}.ta-h{color:#6D28D9}' +
    '.ta-svg{width:100%;max-width:380px;height:auto;display:block;background:#FBF8EE;border-radius:10px}' +
    '.ta-t{font:700 15px system-ui,sans-serif;paint-order:stroke;stroke:#FBF8EE;stroke-width:4px;text-anchor:middle;dominant-baseline:central}' +
    '.ta-wrap{overflow-x:auto;max-width:100%}.ta-wrap .xp-tab{font-size:13px;margin:6px 0}.ta-wrap .xp-tab td,.ta-wrap .xp-tab th{padding:3px 5px;white-space:nowrap}';
  function css() { if (typeof document === 'undefined' || document.getElementById('sk-ta')) return; var s = document.createElement('style'); s.id = 'sk-ta'; s.textContent = CSS; document.head.appendChild(s); }
  if (typeof document !== 'undefined') { if (document.head) css(); else document.addEventListener('DOMContentLoaded', css); }
  function d4(x) { return x.toFixed(4); }
  // what "Show me" prints for a ratio answer: the 3-place decimal when the exact one runs on
  function sh(r) { return Math.abs(Math.round(r * 1000) - r * 1000) < 1e-9 ? undefined : '≈ ' + r.toFixed(3); }

  /* a right triangle: θ at the bottom left, the right angle at the bottom right. lab: { o, a, h } text (or '') */
  function tri(o, a, lab, aria) {
    var W = 380, Hh = 240, pad = 44, pl = 40, pr = 86, s = Math.min((W - pl - pr) / a, (Hh - 2 * pad) / o), x0 = pl + (W - pl - pr - a * s) / 2, y0 = Hh - (Hh - o * s) / 2;
    var P1 = [x0, y0], P2 = [x0 + a * s, y0], P3 = [x0 + a * s, y0 - o * s], q = 14, th = Math.atan2(o, a), r = th < 25 * RAD ? Math.min(a * s * 0.45, 110) : 34;   // a thin angle gets a wider arc, so θ fits inside
    var f = function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); };
    var g = ['<svg class="ta-svg" viewBox="0 0 ' + W + ' ' + Hh + '" role="img" aria-label="' + (aria || 'A right triangle') + '">',
      '<polygon points="' + f(P1) + ' ' + f(P2) + ' ' + f(P3) + '" fill="rgba(109,40,217,.06)"/>',
      '<line x1="' + f(P1).replace(',', '" y1="') + '" x2="' + f(P2).replace(',', '" y2="') + '" stroke="#1D4ED8" stroke-width="4" stroke-linecap="round"/>',
      '<line x1="' + f(P2).replace(',', '" y1="') + '" x2="' + f(P3).replace(',', '" y2="') + '" stroke="#B5400B" stroke-width="4" stroke-linecap="round"/>',
      '<line x1="' + f(P1).replace(',', '" y1="') + '" x2="' + f(P3).replace(',', '" y2="') + '" stroke="#6D28D9" stroke-width="4" stroke-linecap="round"/>',
      '<path d="M' + (P2[0] - q) + ',' + P2[1] + ' v' + (-q) + ' h' + q + '" fill="none" stroke="#1B1A22" stroke-width="1.8"/>',
      '<path d="M' + (P1[0] + r) + ',' + P1[1] + ' A' + r + ',' + r + ' 0 0 0 ' + (P1[0] + r * Math.cos(th)).toFixed(1) + ',' + (P1[1] - r * Math.sin(th)).toFixed(1) + '" fill="none" stroke="#1B1A22" stroke-width="1.8"/>',
      '<text class="ta-t" x="' + (th < 15 * RAD ? P1[0] - 14 : P1[0] + (r + 14) * Math.cos(th / 2)).toFixed(1) + '" y="' + (th < 15 * RAD ? P1[1] - 6 : P1[1] - (r + 14) * Math.sin(th / 2)).toFixed(1) + '" style="font-style:italic;font-family:serif;font-size:18px">θ</text>'];
    if (lab.a) g.push('<text class="ta-t" fill="#1D4ED8" x="' + ((P1[0] + P2[0]) / 2).toFixed(1) + '" y="' + (y0 + 18) + '">' + lab.a + '</text>');
    if (lab.o) g.push('<text class="ta-t" fill="#B5400B" x="' + (P2[0] + 10) + '" y="' + ((P2[1] + P3[1]) / 2).toFixed(1) + '" style="text-anchor:start">' + lab.o + '</text>');
    if (lab.h) { var mx = (P1[0] + P3[0]) / 2, my = (P1[1] + P3[1]) / 2, len = Math.hypot(a * s, o * s); g.push('<text class="ta-t" fill="#6D28D9" x="' + (mx - 18 * o * s / len).toFixed(1) + '" y="' + (my - 18 * a * s / len).toFixed(1) + '">' + lab.h + '</text>'); }
    g.push('</svg>');
    return g.join('');
  }
  // the trig table: 7 whole-degree angles from `start`
  function table(start) {
    var row = function (name, fn) { var r = [name]; for (var d = start; d < start + 7; d++) r.push(d4(fn(d * RAD))); return r; };
    var head = ['θ']; for (var d = start; d < start + 7; d++) head.push(d + '°');
    return '<div class="ta-wrap">' + XP.table([head, row('sin θ', Math.sin), row('cos θ', Math.cos), row('tan θ', Math.tan)]) + '</div>';
  }
  // the whole degree a table lookup gives for a ratio: the angle whose (4-place) value is closest
  function lookup(fn, ratio) { var best = 1, bd = 1e9; for (var d = 1; d <= 89; d++) { var t = Math.abs(+d4(FN[fn](d * RAD)) - ratio); if (t < bd) { bd = t; best = d; } } return best; }
  // a problem's angle is good if it rounds cleanly and a 3-decimal ratio looks up to the same degree
  function good(fn, ratio, lo, hi) {
    var th = fn === 'tan' ? Math.atan(ratio) * DEG : fn === 'sin' ? Math.asin(ratio) * DEG : Math.acos(ratio) * DEG, d = Math.round(th);
    return d >= lo && d <= hi && Math.abs(th - d) < 0.45 && lookup(fn, Math.round(ratio * 1000) / 1000) === d && lookup(fn, ratio) === d ? d : 0;
  }
  function win(R, d) { var st = d - R.i(1, 5); return Math.max(1, Math.min(83, st)); }
  function pickFn(R, fn) {
    var wrong = { sin: ['cos', 'tan'], cos: ['sin', 'tan'], tan: ['sin', 'cos'] }[fn], need = { sin: 'opposite and hypotenuse', cos: 'adjacent and hypotenuse', tan: 'opposite and adjacent' };
    return mc(R, [[INV[fn].slice(0, 3) + ' ' + TH + ' = ' + RATIO[fn](), null]].concat(wrong.map(function (w) { return [w + ' ' + TH + ' = ' + RATIO[w](), w + ' uses the ' + need[w] + '. You know the ' + need[fn] + '.']; })),
      { kind: 'decide', key: 'ta-ratio', q: 'Which ratio uses the two sides you know?', hint: 'SOH CAH TOA: name the sides from ' + TH + ' first.', why: 'You know the ' + need[fn] + ', so use ' + fn + '.' });
  }

  /* ---------------- the manipulative ----------------
     cfg: { o, a } — the opposite and adjacent sides. still: hidden. */
  function draw(st) {
    var o = st.o, a = st.a, h = Math.hypot(o, a), th = Math.atan2(o, a) * DEG;
    return { svg: tri(o, a, { o: 'opp ' + o, a: 'adj ' + a, h: 'hyp ' + (+h.toFixed(2)) }, 'A right triangle with opposite ' + o + ' and adjacent ' + a + '.'),
      read: 'tan ' + TH + ' = ' + fr(O(o), A(a)) + ' = ' + (o / a).toFixed(3) + ', so ' + TH + ' = tan⁻¹(' + (o / a).toFixed(3) + ') ≈ <b>' + th.toFixed(1) + '°</b>.<br>' +
        'sin ' + TH + ' = ' + (o / h).toFixed(3) + ', cos ' + TH + ' = ' + (a / h).toFixed(3) + '. The other acute angle is ' + (90 - th).toFixed(1) + '°.' };
  }
  function manip(cfg) {
    cfg = cfg || {}; css();
    var st = { o: cfg.o == null ? 3 : cfg.o, a: cfg.a == null ? 4 : cfg.a };
    return XP.live(cfg, st, [{ key: 'o', label: 'opposite', lo: 1, hi: 10 }, { key: 'a', label: 'adjacent', lo: 1, hi: 10 }], draw);
  }

  /* ---------------- the problems ---------------- */
  function gen(level, R) {
    var fn, o, a, h, ratio, d, k;
    if (level === 1) {
      fn = R.pick(['sin', 'cos', 'tan']);
      do {
        if (fn === 'tan') { o = R.i(2, 12); a = R.i(2, 12); ratio = o / a; }
        else { h = R.i(5, 15); k = R.i(2, h - 1); ratio = k / h; if (fn === 'sin') o = k; else a = k; }
        d = good(fn, ratio, 10, 78);
      } while (!d);
      var lab = fn === 'tan' ? { o: N(o), a: N(a) } : fn === 'sin' ? { o: N(o), h: N(h) } : { a: N(a), h: N(h) };
      var top = fn === 'cos' ? a : o, bot = fn === 'tan' ? a : h, form = pickFn(R, fn), st = win(R, d);
      var shown = fn === 'tan' ? 'opposite ' + o + ' and adjacent ' + a : fn === 'sin' ? 'opposite ' + o + ' and hypotenuse ' + h : 'adjacent ' + a + ' and hypotenuse ' + h;
      return {
        q: 'A right triangle has ' + shown + '. Find ' + TH + ' to the nearest degree, using the table.',
        fig: { html: tri(fn === 'tan' ? o : fn === 'sin' ? o : Math.sqrt(h * h - a * a), fn === 'tan' ? a : fn === 'sin' ? Math.sqrt(h * h - o * o) : a, lab, 'A right triangle with ' + shown + ', and the angle θ marked.') + table(st) },
        steps: [
          form,
          { kind: 'do', type: 'num', show: sh(ratio), lab: fn + ' ' + TH + ' =', q: fn + ' ' + TH + ' = ' + fr(top, bot) + ' = ? (as a decimal, to 3 places)', ans: [ratio], hint: 'Divide ' + top + ' ÷ ' + bot + '.', why: eq(fn + ' ' + TH + ' = ' + fr(top, bot) + ' ≈ ' + ratio.toFixed(3)),
            trap: { v: others(ratio, [bot / top]), say: 'Flipped: ' + RATIO[fn]() + ' puts ' + top + ' on top.' } },
          { kind: 'do', type: 'num', final: 1, lab: TH + ' ≈', unit: '°', q: TH + ' = ' + INV[fn] + '(' + ratio.toFixed(3) + '). Find the closest ' + fn + ' value in the table.', ownq: TH + ' to the nearest degree', ans: [d], hint: 'Look along the ' + fn + ' ' + TH + ' row for the number closest to ' + ratio.toFixed(3) + '.', why: eq(fn + ' ' + d + '° = ' + d4(FN[fn](d * RAD)) + ', the closest to ' + ratio.toFixed(3) + ', so ' + TH + ' ≈ ' + d + '°'),
            trap: { v: others(d, [90 - d, lookup(fn === 'sin' ? 'cos' : 'sin', ratio), fn === 'tan' ? lookup('tan', bot / top) : null]), say: 'Use the ' + fn + ' row, and look for ' + ratio.toFixed(3) + '.' } }
        ],
        verify: function () { var th = Math.round(Math.atan2(fn === 'cos' ? Math.sqrt(h * h - a * a) : o, fn === 'tan' ? a : fn === 'sin' ? Math.sqrt(h * h - o * o) : a) * DEG); return th === d && lookup(fn, ratio) === d && form.choices[form.ans].indexOf(fn) === 0; }
      };
    }
    if (level === 2) {
      var ctx = R.pick(['ladder', 'ramp']);
      if (ctx === 'ladder') {   // the ladder (hyp) and the foot's distance from the wall (adj): cos
        fn = 'cos'; do { h = R.i(4, 12); a = R.i(1, h - 1); ratio = a / h; d = good('cos', ratio, 45, 80); } while (!d);
        o = Math.sqrt(h * h - a * a);
      } else {                  // the ramp's length (hyp) and its rise (opp): sin
        fn = 'sin'; do { h = R.i(6, 20); o = R.i(1, 4); ratio = o / h; d = good('sin', ratio, 4, 30); } while (!d);
        a = Math.sqrt(h * h - o * o);
      }
      var form2 = pickFn(R, fn), st2 = win(R, d), other = 90 - d;
      var q2 = ctx === 'ladder' ? 'A ' + h + ' m ladder leans against a wall. Its foot is ' + a + ' m from the wall. Find the angle ' + TH + ' between the ladder and the ground, and the angle between the ladder and the wall.'
        : 'A ramp is ' + h + ' m long and rises ' + o + ' m. Find the angle ' + TH + ' between the ramp and the ground, and the angle at the top, between the ramp and the vertical.';
      return {
        q: q2,
        fig: { html: tri(o, a, ctx === 'ladder' ? { a: a + ' m', h: h + ' m (ladder)' } : { o: o + ' m', h: h + ' m (ramp)' }, ctx === 'ladder' ? 'A ladder leaning on a wall, making angle θ with the ground.' : 'A ramp rising at angle θ.') + table(st2) },
        steps: [
          form2,
          { kind: 'do', type: 'num', show: sh(ratio), lab: fn + ' ' + TH + ' =', q: fn + ' ' + TH + ' = ' + fr(fn === 'cos' ? a : o, h) + ' = ? (to 3 decimal places)', ans: [ratio], hint: 'Divide ' + (fn === 'cos' ? a : o) + ' ÷ ' + h + '.', why: eq(fn + ' ' + TH + ' = ' + fr(fn === 'cos' ? a : o, h) + ' ≈ ' + ratio.toFixed(3)),
            trap: { v: others(ratio, [1 / ratio]), say: 'The hypotenuse (' + h + ') goes on the bottom.' } },
          { kind: 'do', type: 'num', final: 1, lab: TH + ' ≈', unit: '°', q: TH + ' = ' + INV[fn] + '(' + ratio.toFixed(3) + ') ≈ ?', ownq: 'The angle ' + TH + ' with the ground, to the nearest degree', ans: [d], hint: 'Find the ' + fn + ' value closest to ' + ratio.toFixed(3) + ' in the table.', why: eq(fn + ' ' + d + '° = ' + d4(FN[fn](d * RAD)) + ', so ' + TH + ' ≈ ' + d + '°'),
            trap: { v: others(d, [other, lookup(fn === 'sin' ? 'cos' : 'sin', ratio)]), say: 'Use the ' + fn + ' row and find ' + ratio.toFixed(3) + '.' } },
          { kind: 'do', type: 'num', final: 1, lab: 'Other angle ≈', unit: '°', q: 'The triangle\'s angles add to 180°, and one is 90°. The other acute angle is…', ownq: ctx === 'ladder' ? 'The angle between the ladder and the wall' : 'The angle at the top of the ramp', ans: [other], hint: '90° − ' + d + '°.', why: eq('180° − 90° − ' + d + '° = ' + other + '°'),
            trap: { v: others(other, [180 - d, 90 + d]), say: 'The two acute angles of a right triangle add to 90°: 90 − ' + d + '.' } }
        ],
        verify: function () { return Math.round(Math.atan2(o, a) * DEG) === d && d + other === 90 && form2.choices[form2.ans].indexOf(fn) === 0; }
      };
    }
    // level 3: Pythagoras for the third side, then the angle from the two given sides
    var TR = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [7, 24, 25], [24, 7, 25], [20, 21, 29], [21, 20, 29]], t, m;
    do { t = R.pick(TR); m = R.pick([1, 2, 3]); if (t[2] > 17) m = 1; o = t[0] * m; a = t[1] * m; h = t[2] * m; d = good('cos', a / h, 10, 80); } while (!d);
    var kite = o > a || R.f() < 0.5;   // a zip line only when it is gentler than 45°
    var q3 = kite ? 'A kite\'s string is ' + h + ' m long and pulled straight. The kite is ' + a + ' m away horizontally. How high is the kite above the hand, and what angle ' + TH + ' does the string make with the ground?'
      : 'A zip line is ' + h + ' m long. Its ends are ' + a + ' m apart horizontally. How much does it drop, and at what angle ' + TH + ' to the horizontal?';
    var which = mc(R, [['cos ' + TH + ' = ' + fr(A(a), H(h)) + ': both were given', null], ['tan ' + TH + ' = ' + fr(O(o), A(a)), 'That works too, but it uses the side you worked out. Using the two given sides is safest: a slip in step 1 can\'t spoil it.'], ['sin ' + TH + ' = ' + fr(A(a), H(h)), 'sin is opposite over hypotenuse. ' + a + ' is the adjacent side.']],
      { kind: 'decide', key: 'ta-which', q: 'Now all three sides are known. Which ratio uses only the two lengths you were given?', hint: 'Given: the hypotenuse ' + h + ' and the adjacent side ' + a + '.', why: 'Adjacent and hypotenuse: cos.' });
    return {
      q: q3,
      fig: { html: tri(o, a, { a: a + ' m', h: h + ' m', o: '?' }, 'A right triangle with hypotenuse ' + h + ' and base ' + a + '; the height is unknown.') + table(win(R, d)) },
      steps: [
        { kind: 'do', type: 'num', final: 1, lab: kite ? 'Height =' : 'Drop =', unit: 'm', q: 'Use Pythagoras: ' + v('h') + SQ + ' + ' + a + SQ + ' = ' + h + SQ + '.', ownq: kite ? 'The kite\'s height above the hand' : 'How far the zip line drops', ans: [o], hint: h + SQ + ' − ' + a + SQ + ' = ' + (h * h - a * a) + '. Take the square root.', why: eq(v('h') + SQ + ' = ' + (h * h) + ' − ' + (a * a) + ' = ' + (h * h - a * a)) + eq(v('h') + ' = √' + (h * h - a * a) + ' = ' + o + ' m'),
          trap: { v: others(o, [h - a, h * h - a * a, Math.sqrt(h * h + a * a)]), say: 'The hypotenuse is the longest side: subtract, ' + h + SQ + ' − ' + a + SQ + ', then take the square root.' } },
        which,
        { kind: 'do', type: 'num', show: sh(a / h), lab: 'cos ' + TH + ' =', q: 'cos ' + TH + ' = ' + fr(a, h) + ' = ? (to 3 decimal places)', ans: [a / h], hint: a + ' ÷ ' + h + '.', why: eq('cos ' + TH + ' = ' + fr(a, h) + ' ≈ ' + (a / h).toFixed(3)),
          trap: { v: others(a / h, [h / a, o / h]), say: 'Adjacent over hypotenuse: ' + a + ' ÷ ' + h + '.' } },
        { kind: 'do', type: 'num', final: 1, lab: TH + ' ≈', unit: '°', q: TH + ' = cos⁻¹(' + (a / h).toFixed(3) + ') ≈ ?', ownq: 'The angle ' + TH + ' to the nearest degree', ans: [d], hint: 'Find the cos value closest to ' + (a / h).toFixed(3) + ' in the table.', why: eq('cos ' + d + '° = ' + d4(Math.cos(d * RAD)) + ', so ' + TH + ' ≈ ' + d + '°. Check: tan ' + d + '° ≈ ' + Math.tan(d * RAD).toFixed(2) + ' and ' + fr(o, a) + ' ≈ ' + (o / a).toFixed(2) + ' ✓'),
          trap: { v: others(d, [90 - d, lookup('sin', a / h)]), say: 'Use the cos row: cos ' + TH + ' = ' + (a / h).toFixed(3) + '.' } }
      ],
      verify: function () { return o * o + a * a === h * h && Math.round(Math.atan2(o, a) * DEG) === d && Math.abs(Math.cos(d * RAD) - a / h) < 0.01 && which.choices[which.ans].indexOf('cos') === 0; }
    };
  }

  SK[ID] = {
    id: ID, area: 'G', name: 'Missing angles with inverse trig', full: 'Missing angles with inverse trig (sin⁻¹, cos⁻¹, tan⁻¹)',
    manip: manip, gen: function (level, R) { var p = gen(level, R); p.steps.forEach(function (s) { if (s.why) s.why = '<div>' + s.why + '</div>'; }); return p; },
    hook: {
      q: 'tan 45° = 1. A right triangle has opposite 6 and adjacent 6. What is the angle θ?',
      choices: ['45°: tan θ = 6 ÷ 6 = 1', '6°', '90°'], ans: 0,
      after: 'Working backwards from a ratio to the angle is <b>inverse</b> trig: θ = tan⁻¹(1) = 45°.'
    },
    notes: [
      { text: 'Set the triangle to opposite 3, adjacent 3.',
        manip: { o: 3, a: 4 }, blank: { type: 'manip', check: function (s) { return s.o === 3 && s.a === 3; }, ans: 'opposite 3, adjacent 3', fill: function (m) { m.set({ o: 3, a: 3 }); }, no: 'Set opposite to 3 and adjacent to 3.' },
        keep: 'tan ' + TH + ' = 3 ÷ 3 = 1, and ' + TH + ' = 45°. Equal legs make a 45° angle.' },
      { text: 'Now opposite 4, adjacent 4: still tan ' + TH + ' = 1. The angle is…',
        blank: { type: 'type', text: 'θ = {{0}}°', ans: [45], no: 'Same ratio, same angle.' },
        keep: 'Same ratio → same angle, whatever the size. So a ratio tells you the angle.' },
      { text: 'Going from a ratio back to an angle has its own name.',
        blank: { type: 'choose', choices: ['Inverse trig: θ = tan⁻¹(ratio)', 'Squaring', 'Pythagoras'], ans: 0, no: 'It undoes tan.' },
        keep: '<div class="eqbox">tan ' + TH + ' = ' + v('r') + ' ⇔ ' + TH + ' = tan⁻¹(' + v('r') + ')</div> Likewise sin⁻¹ and cos⁻¹. On a calculator: the 2nd or SHIFT key.' },
      { text: 'Without a calculator, use a table. tan 36° = 0.7265, tan 37° = 0.7536, tan 38° = 0.7813. For opposite 3, adjacent 4, tan ' + TH + ' = 0.75. ' + TH + ' ≈ …',
        blank: { type: 'type', text: 'θ ≈ {{0}}°', ans: [37], no: '0.75 is closest to 0.7536.' },
        keep: 'Table method: work out the ratio, then find the closest value in the right row. 3-4-5: ' + TH + ' ≈ {{0}}°.' },
      { text: 'Hypotenuse 10 and adjacent 6. Which do you use?',
        blank: { type: 'choose', choices: ['cos⁻¹(6 ÷ 10)', 'sin⁻¹(6 ÷ 10)', 'tan⁻¹(6 ÷ 10)'], ans: 0, no: 'CAH: cos = adjacent ÷ hypotenuse.' },
        keep: 'Choose from the sides you know: SOH, CAH, TOA. Adjacent and hypotenuse → cos⁻¹.' },
      { text: 'One acute angle is 37°. The other acute angle is…',
        blank: { type: 'type', text: '90 − 37 = {{0}}°', ans: [53], no: 'The two acute angles of a right triangle add to 90°.' },
        keep: 'Trap check: the other acute angle is 90° − ' + TH + '. Don\'t give it by mistake: name the sides from ' + TH + '.' }
    ],
    example: {
      q: 'A right triangle has opposite 5 and hypotenuse 13. Use sin 22° = 0.3746 and sin 23° = 0.3907 to find ' + TH + ' to the nearest degree.',
      steps: [
        { type: 'mc', q: 'Which ratio?', choices: ['sin ' + TH + ' = 5 ÷ 13', 'cos ' + TH + ' = 5 ÷ 13', 'tan ' + TH + ' = 5 ÷ 13'], ans: 0 },
        { type: 'num', q: TH + ' to the nearest degree?', ans: [23] }
      ],
      whys: ['Opposite and hypotenuse: SOH, so sin.', eq('5 ÷ 13 ≈ 0.385, closest to sin 23° = 0.3907, so ' + TH + ' ≈ 23°')]
    },
    summaryTitle: 'Missing angles with inverse trig'
  };
})();
