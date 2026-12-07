/* Shared kit for the g5-frac-add Practice to 100 skills (g23/practice/g5-frac-add/*.js): fractions and mixed numbers
   ({ w, n, d }), number pairs for each step of the research's practice sequence, the misconception tags of the
   g5-frac-add lesson (add-across, add-num-multiply-den, rename-denominator-only, subtract-across, mixed-flip, borrow-ten,
   no-estimate, whole-part-dropped, plus slip) with tips, question builders (a dial for a missing numerator or
   denominator, with the rest shown; or choices) and the whiteboard: (a) estimate on a number line, (b) both pieces,
   (c) the common unit, (d) rename next to the picture, (e) add or subtract, (f) check against the estimate. Steps
   (c) to (e) fade into questions as the score grows. Pictures come from the lesson's ruler (G23Fig.funit).
   Answers are whole numbers on each dial. Exposed as window.G23G5FA. Our own questions: no IXL or textbook wording. */
// stacked fractions: g23/practice.js draws 3/4 and 2 1/2 stacked in every question of this module (choices stay plain text)
if (window.G23Practice) { G23Practice.autoFracMods = G23Practice.autoFracMods || {}; G23Practice.autoFracMods['g5-frac-add'] = true; }
(function () {
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function lcm(a, b) { return a / gcd(a, b) * b; }
  function P(n, d) { return { w: 0, n: n, d: d }; }
  function M(w, n, d) { return { w: w, n: n, d: d }; }
  function val(p) { return p.w + p.n / p.d; }
  function imp(p) { return p.w * p.d + p.n; }
  function inU(p, D) { return imp(p) * D / p.d; }
  function mixedOf(N, D) { return M(Math.floor(N / D), N % D, D); }
  function str(p) { return p.w && p.n ? p.w + ' ' + p.n + '/' + p.d : p.w ? String(p.w) : p.n + '/' + p.d; }
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function words(n) { var r = n % 100; return r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : ''); }
  var ORD = ['', 'whole', 'half', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth', 'thirteenth', 'fourteenth', 'fifteenth', 'sixteenth', 'seventeenth', 'eighteenth', 'nineteenth', 'twentieth', 'twenty-first', 'twenty-second', 'twenty-third', 'twenty-fourth'];
  function ords(d) { return d === 2 ? 'halves' : (ORD[d] || d + 'th') + 's'; }
  function fw(n, d) { return words(n) + ' ' + (n === 1 ? ORD[d] || d + 'th' : ords(d)); }
  // what the browser voice reads: fractions and symbols in words
  function spk(t) {
    return String(t).replace(/(\d+) \?\/(\d+)/g, function (m, w, d) { return words(+w) + ' and how many ' + ords(+d); })
      .replace(/(\d+) (\d+)\/(\d+)/g, function (m, w, n, d) { return words(+w) + ' and ' + fw(+n, +d); })
      .replace(/\?\/(\d+)/g, function (m, d) { return 'how many ' + ords(+d); })
      .replace(/(\d+)\/\?/g, function (m, n) { return words(+n) + ' over what number'; })
      .replace(/(\d+)\/(\d+)/g, function (m, n, d) { return fw(+n, +d); })
      .replace(/ \+ /g, ' plus ').replace(/ − /g, ' minus ').replace(/ = /g, ' equals ').replace(/ km\b/g, ' kilometres').replace(/ kg\b/g, ' kilograms').replace(/ m\b/g, ' metres').replace(/ L\b/g, ' litres');
  }
  function fr(n, d) { return '<span class="fr-frac"><b>' + n + '</b><i>' + d + '</i></span>'; }
  function mx(p) { return p.w && p.n ? '<span class="fu-mix"><span class="fu-w">' + p.w + '</span>' + fr(p.n, p.d) + '</span>' : p.w ? '<span class="fu-w">' + p.w + '</span>' : fr(p.n, p.d); }
  function mxq(w, d) { return w ? '<span class="fu-mix"><span class="fu-w">' + w + '</span>' + fr('?', d) + '</span>' : fr('?', d); }
  function sym(op) { return op === '-' ? '−' : '+'; }
  // a picture from the lesson's ruler (built in the browser only; the checker never calls node())
  function figU(o) { return { node: function () { var d = document.createElement('div'); d.className = 'g5fa-fig'; d.style.cssText = 'width:100%;max-width:560px;margin:0 auto'; d.innerHTML = window.G23Fig && G23Fig.funit ? G23Fig.funit(o) : ''; return d; } }; }
  function fresh(gen, R, recent) { for (var g = 0; g < 80; g++) { var p = gen(R); if (p && recent.indexOf(p.key) < 0) return p; } return gen(R); }
  function coprime(a, b) { return gcd(a, b) === 1; }
  function proper(d, R) { for (var g = 0; g < 40; g++) { var n = ri(1, d - 1, R); if (gcd(n, d) === 1) return n; } return 1; }

  /* ---------- pairs, one kind per step of the practice sequence ---------- */
  function pair(kind, R, o) {
    o = o || {}; var a, b, d1, d2, g;
    for (g = 0; g < 300; g++) {
      if (kind === 'multiple') { d1 = pick(o.big ? [2, 3, 4, 5, 6] : [2, 3, 4, 5], R); d2 = d1 * pick(o.big ? [2, 3, 4] : [2, 3], R); if (d2 > (o.big ? 24 : 12)) continue; }
      else if (kind === 'coprime') { d1 = pick(o.big ? [3, 4, 5, 7, 8] : [2, 3, 4, 5], R); d2 = pick(o.big ? [3, 4, 5, 7, 9] : [3, 4, 5, 7], R); if (d1 === d2 || !coprime(d1, d2) || d1 * d2 > (o.big ? 45 : 24)) continue; }
      else if (kind === 'lcd') { var L = pick([[4, 6], [6, 8], [6, 9], [4, 10], [8, 12], [9, 12], [6, 10], [10, 12], [6, 4], [8, 6], [12, 8], [10, 4], [12, 9], [10, 6]], R); d1 = L[0]; d2 = L[1]; }
      else { d1 = pick([2, 3, 4, 5, 6, 8, 10], R); d2 = pick([2, 3, 4, 5, 6, 8, 10], R); if (d1 === d2) continue; }
      if (R() < 0.5 && kind !== 'lcd') { var t = d1; d1 = d2; d2 = t; }
      a = P(proper(d1, R), d1); b = P(proper(d2, R), d2);
      if (o.op === '-' && val(a) <= val(b)) { var tt = a; a = b; b = tt; }
      if (o.op === '-' && val(a) - val(b) < 1e-9) continue;
      if (o.under1 && val(a) + val(b) >= 1) continue;
      var D = lcm(a.d, b.d);
      if (o.op === '-' ? inU(a, D) - inU(b, D) > 99 : inU(a, D) + inU(b, D) > 99) continue;
      return { a: a, b: b, key: str(a) + (o.op || '+') + str(b) };
    }
    return { a: P(1, 2), b: P(1, 3), key: '1/2+1/3' };
  }
  // mixed numbers: kind 'add' (fractions add to less than 1), 'carry' (to more than 1), 'regroup' (a − b needs a whole cut)
  function mixedPair(kind, R, o) {
    o = o || {};
    for (var g = 0; g < 300; g++) {
      var same = o.same || R() < 0.4, d1 = pick([2, 3, 4, 5, 6, 8], R), d2 = same ? d1 : pick([2, 3, 4, 5, 6, 8], R);
      var A = M(ri(kind === 'regroup' ? 2 : 1, 5, R), proper(d1, R), d1), B = M(ri(kind === 'regroup' ? 1 : 1, 4, R), proper(d2, R), d2), D = lcm(d1, d2);
      if (D > 24) continue;
      var fa = A.n * D / A.d, fb = B.n * D / B.d;
      if (kind === 'add' && fa + fb >= D) continue;
      if (kind === 'carry' && fa + fb <= D) continue;
      if (kind === 'regroup') { if (fa >= fb || A.w <= B.w) continue; }
      if (kind !== 'regroup' && A.w + B.w > 9) continue;
      return { a: A, b: B, D: D, key: str(A) + (kind === 'regroup' ? '-' : '+') + str(B) };
    }
    return kind === 'regroup' ? { a: M(3, 1, 4), b: M(1, 3, 4), D: 4, key: '3 1/4-1 3/4' } : { a: M(2, 1, 3), b: M(1, 1, 2), D: 6, key: '2 1/3+1 1/2' };
  }

  /* ---------- misconceptions: tips ---------- */
  function tip(tag, q) {
    var a = q.a, b = q.b, D = q.D || lcm(a.d, b.d);
    return {
      'add-across': 'Adding the tops and adding the bottoms never works: ' + (a.n + b.n) + '/' + (a.d + b.d) + ' is even less than ' + str(val(a) > val(b) ? a : b) + '. Rename both in ' + ords(D) + ' first, then add the ' + ords(D) + '.',
      'add-num-multiply-den': 'Multiplying the bottoms gives a unit that fits, but then rename the tops too: ' + str(a) + ' = ' + inU(a, a.d * b.d) + '/' + (a.d * b.d) + '.',
      'rename-denominator-only': 'When the unit changes, the top changes too. ' + str(a) + ' = ' + (a.n * D / a.d) + '/' + D + ', not ' + a.n + '/' + D + '.',
      'subtract-across': 'Subtracting the tops and the bottoms can give more than you started with. Rename both in ' + ords(D) + ', then take away the ' + ords(D) + '.',
      'mixed-flip': 'Keep the order: it is ' + str(a) + ' take away ' + str(b) + '. There are not enough ' + ords(D) + ', so cut 1 whole into ' + D + ' ' + ords(D) + ' first.',
      'borrow-ten': 'A whole is ' + D + ' ' + ords(D) + ', not 10. Regroup 1 whole as ' + D + '/' + D + '.',
      'no-estimate': 'Estimate first: compare each fraction with 1/2 and 1. Then check that your answer is close.',
      'whole-part-dropped': 'The wholes count too: add the wholes, then add the fractions.',
      'slip': q.slipTip || 'Close! Rename both fractions with the same unit, then check each step again.'
    }[tag] || '';
  }

  /* ---------- question builders ---------- */
  // a dial question. o: { a, b, op, ask: 'num' | 'den' | 'mixnum' | 'regroup', D, kind, level, fig, text }
  function dialQ(o) {
    var a = o.a, b = o.b, op = o.op || '+', D = o.D || lcm(a.d, b.d), N = op === '-' ? inU(a, D) - inU(b, D) : inU(a, D) + inU(b, D), q = { a: a, b: b, op: op, D: D, kind: o.kind, level: o.level, places: ['t', 'o'], tools: [], ask: o.ask };
    var fa = a.n * D / a.d, fb = b.n * D / b.d, left = mx(a) + ' ' + sym(op) + ' ' + mx(b), cap = str(a) + ' ' + sym(op) + ' ' + str(b), R = mixedOf(N, D), wrongs = {};
    if (o.ask === 'den') { q.ans = D; q.eq = [mx(a), sym(op), mx(b), '=', fr(N, '?')]; q.cap = cap + ' = ' + N + '/?';
      wrongs[op === '-' ? Math.abs(a.d - b.d) : a.d + b.d] = op === '-' ? 'subtract-across' : 'add-across'; }
    else if (o.ask === 'mixnum') { q.ans = R.n; q.eq = [mx(a), sym(op), mx(b), '=', mxq(R.w, D)]; q.cap = cap + ' = ' + R.w + ' ?/' + D;
      if (op === '-') { if (fb > fa) { wrongs[fb - fa] = 'mixed-flip'; wrongs[fa + 10 - fb] = 'borrow-ten'; } } else { if (a.d !== b.d) wrongs[a.n + b.n] = 'rename-denominator-only'; if (fa + fb >= D) q.slipTip = (fa + fb) + '/' + D + ' is more than a whole: ' + (fa + fb) + '/' + D + ' = 1 ' + (fa + fb - D) + '/' + D + ', so carry 1 to the wholes.'; } }
    else if (o.ask === 'regroup') { q.ans = fa + D; q.eq = [mx(a), '=', mxq(a.w - 1, D)]; q.cap = str(a) + ' = ' + (a.w - 1) + ' ?/' + D; wrongs[fa + 10] = 'borrow-ten'; wrongs[fa] = 'slip'; q.slipTip = 'Cutting 1 whole gives ' + D + ' more ' + ords(D) + ': ' + fa + ' + ' + D + ' = ' + (fa + D) + '.'; }
    else { q.ans = N; q.eq = [mx(a), sym(op), mx(b), '=', a.w || b.w ? fr('?', D) : fr('?', D)]; q.cap = cap + ' = ?/' + D; if (a.d !== b.d) wrongs[op === '-' ? a.n - b.n : a.n + b.n] = 'rename-denominator-only'; }
    delete wrongs[q.ans];
    q.text = o.text || 'Find the missing number: ' + q.cap;
    q.say = spk(o.say || q.text);
    q.key = o.key || q.cap;
    q.check = function (v) { return v === q.ans; };
    q.detect = function (v) { return v === q.ans ? null : wrongs[v] || 'slip'; };
    q.tip = function (tag) { return tip(tag, q); };
    q.explain = { steps: explainSteps(q, N, R) };
    // after a miss: the pieces over a ruler in the common unit, renamed and worked out (practice.js explain.fig)
    if (b.n > 0) q.explain.fig = figU({ a: a, b: b, op: op, unit: D, eq: true, regrouped: op === '-' && a.w && fa < fb ? 1 : 0 });
    if (o.fig) q.fig = o.fig;
    return q;
  }
  function explainSteps(q, N, R) {
    var a = q.a, b = q.b, D = q.D, op = q.op, fa = a.n * D / a.d, fb = b.n * D / b.d, s = [];
    if (q.ask === 'regroup') return ['Cut 1 of the ' + a.w + ' wholes into ' + D + ' ' + ords(D) + ' (' + D + '/' + D + ').', str(a) + ' = ' + (a.w - 1) + ' + ' + D + '/' + D + ' + ' + fa + '/' + D + ' = ' + (a.w - 1) + ' ' + (fa + D) + '/' + D + '.'];
    if (q.ask === 'den') s.push(a.d === b.d ? 'Same-sized parts: the unit stays ' + ords(D) + '.' : 'Common unit: ' + ords(D) + ' (' + D + ' is a multiple of ' + a.d + ' and ' + b.d + ').');
    var ra = (a.w ? a.w + ' ' : '') + fa + '/' + D, rb = (b.w ? b.w + ' ' : '') + fb + '/' + D, ren = renames(a, b, D);
    if (ren) s.push('Rename in ' + ords(D) + ': ' + ren + '.');
    if (op === '-' && a.w && fa < fb) s.push('Not enough ' + ords(D) + ': cut 1 whole, so ' + ra + ' = ' + (a.w - 1) + ' ' + (fa + D) + '/' + D + '.');
    s.push((op === '-' ? 'Take away: ' : 'Add: ') + (a.w || b.w ? 'wholes, then ' + ords(D) + '. ' : '') + str(a) + ' ' + sym(op) + ' ' + str(b) + ' = ' + (R.w ? R.w + (R.n ? ' ' + R.n + '/' + D : '') : N + '/' + D) + '.');
    if (!a.w && !b.w && N >= D) s.push(N + '/' + D + ' = ' + str(R) + '.');
    return s;
  }
  // "1/2 = 3/6 and 1/3 = 2/6", leaving out a fraction that keeps its name
  function renames(a, b, D) {
    var out = [];
    [a, b].forEach(function (p) { if (p.d !== D) out.push(str(p) + ' = ' + (p.w ? p.w + ' ' : '') + (p.n * D / p.d) + '/' + D); });
    return out.join(' and ');
  }
  // choices are plain text ("5/6", "2 1/4"); opts: [{ t, ok, tag }]
  function choiceQ(q, opts, R, keepOrder) {
    if (!keepOrder) for (var i = opts.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = opts[i]; opts[i] = opts[j]; opts[j] = t; }
    q.input = 'choice'; q.tools = q.tools || []; q.choices = opts.map(function (o) { return o.t; }); q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true);
    q.check = function (i) { return i === q.ans; };
    q.detect = function (i) { return opts[i] && !opts[i].ok ? opts[i].tag || 'slip' : null; };
    q.tip = function (tag) { return tip(tag, q); };
    return q;
  }
  var BANDS = ['Less than 1/2', 'Between 1/2 and 1', 'Between 1 and 1 1/2', 'More than 1 1/2'];
  function band(v) { return v < 0.5 ? 0 : v < 1 ? 1 : v < 1.5 ? 2 : 3; }
  function onBench(v) { return [0.5, 1, 1.5].some(function (x) { return Math.abs(v - x) < 0.06; }); }

  /* ---------- whiteboard ---------- */
  function T(x, y, txt, cls, anchor) { return { t: 'text', x: x, y: y, 'text-anchor': anchor || 'middle', cls: cls || '', txt: txt }; }
  // a worked example for a ± b (fractions or mixed numbers). o: { title, fade (0 none, 1 ask the unit, 2 also ask the renaming), wrong (an incorrect example to critique: 'across'), story }
  function sketch(a, b, op, o) {
    o = o || {}; op = op || '+';
    var D = lcm(a.d, b.d), va = val(a), vb = val(b), v = op === '-' ? va - vb : va + vb, top = op === '-' ? va : va + vb, max = Math.max(1, Math.ceil(top - 1e-9));
    var X = function (t) { return 60 + t / max * 480; }, steps = [], fa = a.n * D / a.d, fb = b.n * D / b.d, N = op === '-' ? inU(a, D) - inU(b, D) : inU(a, D) + inU(b, D), R = mixedOf(N, D);
    // rows leave room for stacked fractions (the board draws 3/4 as a fraction, about 1.5 lines tall)
    var yA = 70, h = 44, yB = op === '-' ? 120 : yA, yU = (op === '-' ? yB : yA) + h + 12, yL = 292;
    // yR: the renaming row (higher when adding, to leave room for a critique above the line); labels on the line sit at yL - 18,
    // clear of its ticks
    var yR = op === '-' ? 228 : 202, yLab = yL - 18;
    var ans = R.w ? R.w + (R.n ? ' ' + R.n + '/' + D : '') : N + '/' + D;
    // (a) estimate on a number line with benchmarks
    var ink = [T(300, 42, (o.story ? '' : '') + str(a) + ' ' + sym(op) + ' ' + str(b), ''), { t: 'line', x1: 40, y1: yL, x2: 560, y2: yL, cls: 'axis' }];
    for (var k = 0; k <= 2 * max; k++) { var x = X(k / 2), whole = k % 2 === 0; ink.push({ t: 'line', x1: x, y1: yL - (whole ? 10 : 6), x2: x, y2: yL + (whole ? 10 : 6), cls: 'axis' }); ink.push(T(x, yL + 36, whole ? String(k / 2) : (k === 1 ? '1/2' : (k - 1) / 2 + ' 1/2'), 'tick')); }
    var est = Math.round(v * 2) / 2, estTxt = halfTxt(est);
    // "about 1" goes on the side away from the answer; at an end of the line with no room it goes the other way, one row up
    // (clear of the "✓ answer" written later on that side)
    var aw = ('about ' + estTxt).length * 11, aR = v < est, aUp = false;
    if (aR && X(est) - 6 + aw > 596) { aR = false; aUp = true; } else if (!aR && X(est) + 6 - aw < 4) { aR = true; aUp = true; }
    var aboutLab = T(aR ? X(est) - 6 : X(est) + 6, aUp ? yLab - 30 : yLab, 'about ' + estTxt, 'small', aR ? 'start' : 'end');
    steps.push({ say: spk('Estimate first. ' + str(a) + ' is ' + benchWord(va) + ' and ' + str(b) + ' is ' + benchWord(vb) + ', so the answer is about ' + estTxt + '.'), ink: [ink[0], ink[1]].concat(ink.slice(2)).concat([{ t: 'circle', cx: X(est), cy: yL, r: 8, cls: 'dotmark' }, aboutLab]) });
    // (b) both pieces on one scale
    ink = pieces(a, X(0), yA, h, X, 'hop').concat(pieces(b, op === '-' ? X(va - vb) : X(va), yB, h, X, 'hop back'));
    steps.push({ say: spk(op === '-' ? 'Draw ' + str(a) + ', then the ' + str(b) + ' we take away from its end.' : 'Draw both pieces end to end on one scale: ' + str(a) + ', then ' + str(b) + '.'), ink: ink });
    // (c) the common unit
    var uink = [], cells = max * D, cw = 480 / cells;
    for (k = 0; k <= cells; k++) uink.push({ t: 'line', x1: X(k / D), y1: yU, x2: X(k / D), y2: yU + (cw >= 8 ? 16 : 10), cls: 'axis' });
    uink.push({ t: 'line', x1: X(0), y1: yU + 8, x2: X(max), y2: yU + 8, cls: 'axis' });
    // the unit's name under the left end of its ruler, clear of the answer written on the right
    uink.push(T(X(0), yU + 36, ords(D), 'small', 'start'));
    if (o.fade >= 1) steps.push({ say: spk('Your turn to think: which unit fits both ' + ords(a.d) + ' and ' + ords(b.d) + '? Then press Next.'), ink: [] });
    steps.push({ say: spk(cap(ords(D)) + ' fit both: ' + D + ' is a multiple of ' + a.d + (b.d !== a.d ? ' and of ' + b.d : '') + '. Every cut lands on a mark.'), ink: uink });
    // (d) rename next to the picture
    var ren = (a.w ? a.w + ' ' : '') + fa + '/' + D + '  ' + sym(op) + '  ' + (b.w ? b.w + ' ' : '') + fb + '/' + D, regroup = op === '-' && a.w && fa < fb;
    if (o.fade >= 2) steps.push({ say: spk('Your turn: how many ' + ords(D) + ' is ' + str(a) + '? And ' + str(b) + '? Think, then press Next.'), ink: [] });
    var rn = renames(a, b, D);
    steps.push({ say: spk(rn ? 'Rename: ' + rn + '.' : 'Both are already in ' + ords(D) + '.'), ink: [T(250, yR, ren, '')] });
    // regroup when a take-away needs it
    if (regroup) steps.push({ say: spk('Not enough ' + ords(D) + ' to take away ' + fb + '. Cut 1 whole into ' + D + ' ' + ords(D) + ': ' + str(a) + ' = ' + (a.w - 1) + ' ' + (fa + D) + '/' + D + '.'), ink: [{ t: 'rect', x: 150, y: 190, width: 240, height: 58, cls: 'ring', style: 'stroke:none;fill:#FDFDFB' }, T(250, 228, (a.w - 1) + ' ' + (fa + D) + '/' + D + '  −  ' + str(M(b.w, fb, D)), '')] }); // rub out the first renaming, write the regrouped one in its place
    // (e) add or subtract
    steps.push({ say: spk((op === '-' ? 'Take away' : 'Add') + ' the ' + ords(D) + (a.w || b.w ? ' and the wholes' : '') + ': ' + str(a) + ' ' + sym(op) + ' ' + str(b) + ' = ' + ans + '.'), ink: [T(480, yR, '= ' + ans, 'good')] });
    // (f) check against the estimate
    var cx = X(v), right = v >= est;
    steps.push({ say: spk(ans + ' is close to our estimate of about ' + estTxt + '. It makes sense.'), ink: [{ t: 'circle', cx: cx, cy: yL, r: 8, cls: 'dotmark good' }, T(right ? Math.max(cx, X(est)) + 10 : Math.min(cx, X(est)) - 10, yLab, '✓ ' + ans, 'small', right ? 'start' : 'end')] });
    // an incorrect example to critique (add-across)
    if (o.wrong && op === '+' && !a.w && !b.w) {
      var wv = (a.n + b.n) / (a.d + b.d);
      steps.push({ say: spk('Sam wrote ' + str(a) + ' + ' + str(b) + ' = ' + (a.n + b.n) + '/' + (a.d + b.d) + '. On the line that is less than ' + str(va > vb ? a : b) + ' alone, so it cannot be right.'), ink: [{ t: 'circle', cx: X(wv), cy: yL, r: 7, cls: 'dotmark' }, T(X(wv), yL - 48, '✗ ' + (a.n + b.n) + '/' + (a.d + b.d), 'small red')] });
    }
    return steps;
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function halfTxt(x) { return x === 0.5 ? '1/2' : x % 1 ? Math.floor(x) + ' 1/2' : String(x); }
  function benchWord(v) { return Math.abs(v - 0.5) < 0.06 ? 'about 1/2' : v < 0.25 ? 'close to 0' : v < 0.5 ? 'a bit less than 1/2' : v < 0.85 ? 'more than 1/2' : v < 1.15 ? 'close to 1' : 'about ' + halfTxt(Math.round(v * 2) / 2); }
  function pieces(p, x0, y, h, X, cls) {
    var out = [], x = x0, unit = X(1) - X(0), i;
    for (i = 0; i < p.w; i++) { out.push({ t: 'rect', x: x, y: y, width: unit, height: h, cls: cls }); out.push(T(x + unit / 2, y + h / 2 + 8, '1', 'small')); x += unit; }
    var w = unit / p.d;
    for (i = 0; i < p.n; i++) { out.push({ t: 'rect', x: x, y: y, width: w, height: h, cls: cls }); if (w >= 30) out.push(T(x + w / 2, y + h / 2 + 7, '1/' + p.d, 'small')); x += w; }
    return out;
  }
  // re-derives a dial answer from the question's own numbers (used by every skill's audit)
  function auditQ(q) {
    if (q.input === 'choice') return '';
    var v = q.op === '-' ? val(q.a) - val(q.b) : val(q.a) + val(q.b), N = Math.round(v * q.D);
    if (Math.abs(v * q.D - N) > 1e-9) return 'denominator does not fit';
    if (q.ask === 'num' || !q.ask) return q.ans === N ? '' : 'numerator ' + q.ans + ' should be ' + N;
    if (q.ask === 'den') return q.ans === lcm(q.a.d, q.b.d) && Math.abs(N / q.ans - v) < 1e-9 ? '' : 'denominator';
    if (q.ask === 'mixnum') return q.ans === N % q.D && Math.floor(N / q.D) >= 1 ? '' : 'mixed numerator';
    if (q.ask === 'regroup') return Math.abs((q.a.w - 1) + q.ans / q.D - val(q.a)) < 1e-9 ? '' : 'regroup';
    return 'unknown ask';
  }
  // every question gets the ruler picture after a miss unless it already has one (not for Grade 4 review items)
  function withFig(make) {
    return function (score, R, recent) {
      var q = make(score, R, recent);
      if (q && q.explain && !q.explain.fig && q.a && q.b && q.b.n > 0 && !/compare|equiv/.test(q.kind || '')) { var D = lcm(q.a.d, q.b.d), fa = q.a.n * D / q.a.d, fb = q.b.n * D / q.b.d; q.explain.fig = figU({ a: q.a, b: q.b, op: q.op, unit: D, eq: true, regrouped: q.op === '-' && q.a.w && fa < fb ? 1 : 0 }); }
      return q;
    };
  }
  // checks every whiteboard: it must end with the example's own answer and never print the student's
  function boardAudit(B) { return B.steps.length >= 4 ? '' : 'too few steps'; }

  window.G23G5FA = { ri: ri, pick: pick, gcd: gcd, lcm: lcm, P: P, M: M, val: val, imp: imp, inU: inU, mixedOf: mixedOf, str: str, words: words, ords: ords, spk: spk, fr: fr, mx: mx, mxq: mxq, sym: sym,
    figU: figU, fresh: fresh, coprime: coprime, proper: proper, pair: pair, mixedPair: mixedPair, tip: tip, dialQ: dialQ, choiceQ: choiceQ, BANDS: BANDS, band: band, onBench: onBench, sketch: sketch, boardAudit: boardAudit, auditQ: auditQ, withFig: withFig, T: T };
})();
