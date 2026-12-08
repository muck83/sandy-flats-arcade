/* Shared kit for the g5-decimals Practice to 100 skills (g23/practice/g5-decimals/*.js): decimals to thousandths
   ({ s: '0.45', m: 450 (thousandths), dp: 2 }), random decimals for each step of the research's practice sequence, the
   misconception tags of the g5-decimals lesson (longer-larger, shorter-larger, decimal-as-whole, place-shift,
   trailing-zero, oneths, round-truncate, round-place, plus slip) with tips, question builders and the whiteboards.
   Answers that are decimals are choices (a dial would show 0.45 as "45" in the runner's "The answer is ..." line);
   answers that are counts (how many hundredths, a whole number) use the dial.
   Whiteboards draw the lesson's decimal grid (columns = tenths, cells = hundredths) and its zooming number line with
   the symbols beside them, and include an incorrect example to critique where the research supports it (Durkin &
   Rittle-Johnson, 2012). Pictures in questions come from the lesson's tool (G23Fig.decgrid).
   The generators of every skill live here too (G23G5D.SK.<name>: make, board, audit), after the shared helpers, so the
   mixed review can use them: the runner loads only the kit and one skill file. Each skill file registers its own.
   Exposed as window.G23G5D. Our own questions: no IXL or textbook wording. */
(function () {
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(a, R) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function w99(n) { return n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : ''); }
  function w999(n) { var h = Math.floor(n / 100), r = n % 100; if (!n) return 'zero'; return (h ? ONES[h] + ' hundred' + (r ? ' ' : '') : '') + (r ? w99(r) : ''); }

  /* ---------- numbers ---------- */
  function N(s) { var p = String(s).split('.'), f = p[1] || ''; return { s: String(s), m: +p[0] * 1000 + +((f + '000').slice(0, 3)), dp: f.length }; }
  function dpOf(m) { return m % 10 ? 3 : m % 100 ? 2 : m % 1000 ? 1 : 0; }
  function fmt(m, dp) { if (dp == null) dp = dpOf(m); var w = Math.floor(m / 1000), f = m % 1000; return dp ? w + '.' + ('00' + f).slice(-3).slice(0, dp) : String(w); }
  function D(m, dp) { return N(fmt(m, dp)); }
  function words(m, dp) {
    if (dp == null) dp = dpOf(m); var w = Math.floor(m / 1000), f = m % 1000;
    if (!dp) return w999(w);
    var num = Math.round(f / Math.pow(10, 3 - dp)), fw = w999(num) + ' ' + ['', 'tenth', 'hundredth', 'thousandth'][dp] + (num === 1 ? '' : 's');
    return w ? w999(w) + ' and ' + fw : fw;
  }
  function dig(m) { return { o: Math.floor(m / 1000), t: Math.floor(m / 100) % 10, h: Math.floor(m / 10) % 10, k: m % 10 }; }
  var PL = ['tenths', 'hundredths', 'thousandths'], UNIT = { one: 1000, tenth: 100, hundredth: 10 }, DPT = { one: 0, tenth: 1, hundredth: 2 }, TOW = { one: 'whole number', tenth: 'tenth', hundredth: 'hundredth' };
  function roundM(m, to) { var u = UNIT[to], lo = Math.floor(m / u) * u; return m - lo >= u / 2 ? lo + u : lo; }
  // a random decimal with exactly dp places (the last digit is not 0), wholes from 0 to maxOnes
  function rnd(R, dp, o) {
    o = o || {}; var w = ri(o.minOnes || 0, o.maxOnes || 0, R), f = 0;
    for (var g = 0; g < 40; g++) { f = ri(1, Math.pow(10, dp) - 1, R); if (f % 10 && (!o.zero || /0/.test(('00' + f).slice(-dp))) && (!o.noZero || !/0/.test(('00' + f).slice(-dp)))) break; }
    return D(w * 1000 + f * Math.pow(10, 3 - dp), dp);
  }
  // the same decimal with a place-holding zero dropped (2.07 -> 2.7), or null
  function dropZero(x) { var p = x.s.split('.'); if (!p[1] || !/0[1-9]/.test(p[1])) return null; return N(p[0] + '.' + p[1].replace(/0(?=[1-9])/, '')); }
  // what the browser voice reads: decimals in words, symbols in words
  function spk(t) {
    return String(t).replace(/(\d+)\.(\d+)/g, function (x, w, f) { return f.length > 3 ? x : /^0+$/.test(f) ? w999(+w) + ' point ' + f.replace(/0/g, 'zero ').trim() : words(N(w + '.' + f).m, f.length); })
      .replace(/ > /g, ' is greater than ').replace(/ < /g, ' is less than ').replace(/ = /g, ' equals ').replace(/ \+ /g, ' plus ').replace(/ × /g, ' times ')
      .replace(/ s\b/g, ' seconds').replace(/ mm\b/g, ' millimetres').replace(/ kg\b/g, ' kilograms').replace(/ km\b/g, ' kilometres').replace(/ m\b/g, ' metres').replace(/ L\b/g, ' litres').replace(/ SAR\b/g, ' riyals').replace(/AISR/g, 'A I S R');
  }
  // a picture from the lesson's tool (built in the browser only; the checker never calls node())
  function fig(cfg) { return { node: function () { var d = document.createElement('div'); d.className = 'g5d-fig'; d.style.cssText = 'width:100%;max-width:520px;margin:0 auto'; d.innerHTML = window.G23Fig && G23Fig.decgrid ? G23Fig.decgrid(cfg) : ''; fitPage(d); return d; } }; }
  // no scrolling on a phone: once the picture is on the page, if the page is taller than the window (a long miss
  // message above it), the picture's drawings shrink by the overflow (to no less than 60% of their height)
  function fitPage(d) {
    if (!window.requestAnimationFrame) return;
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      if (!d.isConnected) return; var over = document.documentElement.scrollHeight - innerHeight; if (over <= 0) return;
      var svgs = Array.prototype.slice.call(d.querySelectorAll('svg')), tot = svgs.reduce(function (s, v) { return s + v.getBoundingClientRect().height; }, 0); if (!tot) return;
      svgs.forEach(function (v) { var h = v.getBoundingClientRect().height; v.style.maxHeight = Math.max(h * 0.6, h - (over + 2) * h / tot).toFixed(1) + 'px'; });
    }); });
  }
  function gridFig(x, more) { return fig(Object.assign({ value: x.m / 1000, dps: [x.dp] }, more || {})); }
  function pairFig(a, b, more) { return fig(Object.assign({ values: [a.m / 1000, b.m / 1000], dps: [a.dp, b.dp] }, more || {})); }
  function roundFig(x, to, more) { return fig(Object.assign({ mode: 'round', value: x.m / 1000, to: to }, more || {})); }
  function fresh(gen, R, recent) { for (var g = 0; g < 80; g++) { var p = gen(R); if (p && recent.indexOf(p.key) < 0) return p; } for (var h = 0; h < 20; h++) { var q = gen(R); if (q) return q; } return null; }

  /* ---------- comparing: what each wrong rule would say ---------- */
  function cmpRule(a, b) {
    var t = a.m === b.m ? 2 : a.m > b.m ? 0 : 1, fa = a.s.split('.')[1] || '', fb = b.s.split('.')[1] || '', wa = Math.floor(a.m / 1000), wb = Math.floor(b.m / 1000);
    var wr = wa !== wb ? t : +fa === +fb ? 2 : +fa > +fb ? 0 : 1, sr = wa !== wb || fa.length === fb.length ? null : fa.length < fb.length ? 0 : 1;
    return { t: t, wr: wr, sr: sr };
  }
  function cmpTag(a, b, i) { var r = cmpRule(a, b); if (i === r.t) return null; if (r.t === 2) return 'trailing-zero'; if (i === 2 && r.wr === 2) return 'place-shift'; if (i === r.wr) return 'longer-larger'; if (i === r.sr) return 'shorter-larger'; return 'slip'; }

  /* ---------- misconceptions: tips ---------- */
  function tip(tag, q) {
    return {
      'longer-larger': 'More digits does not mean bigger. Compare the tenths first' + (q.a && q.b ? ': write both in the same unit, ' + sameUnit(q.a, q.b) + '.' : '.'),
      'shorter-larger': 'Fewer digits does not mean bigger either. Write both in the same unit' + (q.a && q.b ? ': ' + sameUnit(q.a, q.b) + '.' : ', then compare.'),
      'decimal-as-whole': 'The digits after the point are not a separate whole number. 10 hundredths make 1 tenth, and 10 tenths make 1 whole.',
      'place-shift': 'Check the place of each digit. A zero can hold a place: six hundredths is 0.06, not 0.6.',
      'trailing-zero': 'A zero after the last digit does not change the value: 0.5 = 0.50 = 0.500.',
      'oneths': 'There is no "oneths" place. The first place after the point is tenths: 0.1 is one tenth.',
      'round-truncate': 'Rounding is not cutting off. Find the halfway mark: if the number is past it, it is nearer the bigger benchmark.',
      'round-place': 'Round to the place you are asked for, and decide by the digit just to its right, in one step.',
      'slip': q.slipTip || 'Close! Say the place of each digit, then check again.'
    }[tag] || '';
  }
  function sameUnit(a, b) { var dp = Math.max(a.dp, b.dp, 1); return fmt(a.m, dp) + ' and ' + fmt(b.m, dp); }

  /* ---------- question builders ---------- */
  // choices are plain text; opts: [{ t, ok, tag }] (duplicates dropped, keeping the first)
  function choiceQ(q, opts, R, keepOrder) {
    var seen = {}; opts = opts.filter(function (o) { if (seen[o.t]) return false; seen[o.t] = 1; return true; });
    if (!keepOrder) shuffle(opts, R);
    q.input = 'choice'; q.tools = q.tools || []; q.choices = opts.map(function (o) { return o.t; }); q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true);
    q.check = function (i) { return i === q.ans; };
    q.detect = function (i) { return opts[i] && !opts[i].ok ? opts[i].tag || 'slip' : null; };
    q.tip = function (tag) { return tip(tag, q); };
    return q;
  }
  // a dial question for a count: { ans, places, alts: { value: tag } }
  function dialQ(q, ans, alts, places) {
    q.input = 'dial'; q.tools = q.tools || []; q.ans = ans; q.places = places || (ans >= 100 ? ['h', 't', 'o'] : ['t', 'o']);
    var map = Object.assign({}, alts || {}); delete map[ans];
    q.check = function (v) { return v === q.ans; };
    q.detect = function (v) { return v === q.ans ? null : map[v] || 'slip'; };
    q.tip = function (tag) { return tip(tag, q); };
    return q;
  }
  // decimal answer choices: the right one, the given distractors, then neighbours (slips) up to n
  function decOpts(right, wrongs, n, R, dp) {
    var opts = [{ t: right.s, ok: true }], seen = {}; seen[right.m] = 1;
    wrongs.forEach(function (w) { if (!w || seen[w.x.m] != null && w.x.s === right.s) return; if (opts.some(function (o) { return o.t === w.x.s; })) return; if (w.x.m === right.m && w.tag !== 'trailing-zero') return; opts.push({ t: w.x.s, tag: w.tag }); });
    var step = Math.pow(10, 3 - (dp || right.dp || 1));
    for (var g = 1; opts.length < n && g < 6; g++) { [right.m + g * step, right.m - g * step].forEach(function (m) { if (opts.length < n && m >= 0 && !opts.some(function (o) { return N(o.t).m === m; })) opts.push({ t: fmt(m, dp || right.dp), tag: 'slip' }); }); }
    return opts;
  }

  /* ---------- whiteboard ---------- */
  function T(x, y, txt, cls, anchor) { return { t: 'text', x: x, y: y, 'text-anchor': anchor || 'middle', cls: cls || '', txt: txt }; }
  // a grid of one whole at (x, y), cell c: the outline and the cell lines
  function gridInk(x, y, c) {
    var ink = [];
    for (var i = 1; i < 10; i++) { ink.push({ t: 'line', x1: x + i * c, y1: y, x2: x + i * c, y2: y + 10 * c, cls: 'dg-gr' }); ink.push({ t: 'line', x1: x, y1: y + i * c, x2: x + 10 * c, y2: y + i * c, cls: 'dg-gr' }); }
    ink.push({ t: 'rect', x: x, y: y, width: 10 * c, height: 10 * c, cls: 'dg-edge' });
    return ink;
  }
  // shading: the full columns (tenths) and the extra cells (hundredths) of the fraction part
  function shadeInk(m, x, y, c, what) {
    var f = m % 1000, n = Math.floor(f / 10), cols = Math.floor(n / 10), extra = n % 10, ink = [];
    if (what !== 'h') for (var i = 0; i < cols; i++) ink.push({ t: 'rect', x: x + i * c, y: y, width: c, height: 10 * c, cls: 'dg-t' });
    if (what !== 't' && extra) ink.push({ t: 'rect', x: x + cols * c, y: y, width: c, height: extra * c, cls: 'dg-h' });
    if (what !== 't' && f % 10 && n < 100) ink.push({ t: 'rect', x: x + (n % 100 >= 0 ? Math.floor(n / 10) : 0) * c, y: y + extra * c, width: c, height: c * (f % 10) / 10, cls: 'dg-k' });
    return ink;
  }
  // a number line from lo to hi (thousandths), ticks every tick, points [{ m, txt, cls, below }]
  function lineInk(lo, hi, tick, pts, x, y, w, o) {
    o = o || {}; var X = function (m) { return x + (m - lo) / (hi - lo) * w; }, n = Math.round((hi - lo) / tick), ink = [{ t: 'line', x1: x - 8, y1: y, x2: x + w + 8, y2: y, cls: 'axis' }];
    for (var i = 0; i <= n; i++) { var m = lo + i * tick, end = i === 0 || i === n; ink.push({ t: 'line', x1: X(m), y1: y - (end ? 12 : 7), x2: X(m), y2: y + (end ? 12 : 7), cls: 'axis' }); if ((end && o.ends !== false) || (o.all && n <= 10 && (n * (dpOf(tick) + 2) * 11 < w || i % 2 === 0))) ink.push(T(X(m), y + 34, m % 1000 === 0 ? String(m / 1000) : fmt(m, Math.max(dpOf(tick), o.dp || 0)), 'tick')); }
    if (o.half) { var hx = X((lo + hi) / 2); ink.push({ t: 'line', x1: hx, y1: y - 24, x2: hx, y2: y + 14, cls: 'dg-half' }); ink.push(T(hx, y + 34, 'halfway ' + fmt((lo + hi) / 2), 'dg-xs')); }
    (pts || []).forEach(function (p) { ink.push({ t: 'circle', cx: X(p.m), cy: y, r: 8, cls: p.cls || 'dg-pt' }); if (p.txt) ink.push(halo(T(X(p.m) + (p.anchor === 'end' ? -4 : p.anchor === 'start' ? 4 : 0), p.below ? y + 62 : y - 20, p.txt, 'small' + (p.red ? ' red' : ''), p.anchor))); });
    return ink;
  }
  // a point's label gets a board-coloured halo: the dashed zoom lines may pass behind it
  function halo(t) { t.style = (t.style ? t.style + ';' : '') + 'paint-order:stroke;stroke:#FDFDFB;stroke-width:7px;stroke-linejoin:round'; return t; }
  function X01(lo, hi, x, w) { return function (m) { return x + (m - lo) / (hi - lo) * w; }; }
  // the steps for reading a decimal off the grid (0.45: 4 columns, 5 cells), then its place on the line
  function readSteps(x, o) {
    o = o || {}; var c = 22, gx = 40, gy = 50, d = dig(x.m), steps = [], n = Math.floor((x.m % 1000) / 10);
    steps.push({ say: spk('One big square is one whole. A column is a tenth and a cell is a hundredth.'), ink: [T(300, 32, o.title || 'Read the grid', 'lab')].concat(gridInk(gx, gy, c)) });
    steps.push({ say: spk(d.t + ' full ' + (d.t === 1 ? 'column' : 'columns') + ': ' + d.t + ' ' + (d.t === 1 ? 'tenth' : 'tenths') + '.'), ink: shadeInk(x.m, gx, gy, c, 't').concat([T(290, 100, d.t + ' tenths', 'dg-s dg-t', 'start')]) });
    if (o.fade) steps.push({ say: spk('Your turn: count the extra cells. How many hundredths? Then press Next.'), ink: [] });
    steps.push({ say: spk(d.h + ' more ' + (d.h === 1 ? 'cell' : 'cells') + ': ' + d.h + ' hundredths' + (d.k ? ', and ' + d.k + ' thousandths in the zoom.' : '.')), ink: shadeInk(x.m, gx, gy, c, 'h').concat([T(290, 136, d.h + ' hundredths', 'dg-s dg-h', 'start')]).concat(d.k ? [T(290, 172, d.k + ' thousandths', 'dg-s dg-k', 'start')] : []) });
    steps.push({ say: spk('So the grid shows ' + x.s + ': ' + words(x.m, x.dp) + '.'), ink: [T(470, 230, x.s, 'big good')] });
    var lo = Math.floor(x.m / 100) * 100;
    steps.push({ say: spk('On the line, ' + x.s + ' is between ' + (lo % 1000 ? fmt(lo, 1) : String(lo / 1000)) + ' and ' + ((lo + 100) % 1000 ? fmt(lo + 100, 1) : String((lo + 100) / 1000)) + '.'), ink: lineInk(lo, lo + 100, 10, [{ m: x.m, txt: x.s }], 300, 296, 260) });
    return steps;
  }
  // comparing two decimals: two grids, the same unit, the line; o.wrong: a critique of the wrong rule
  function compareSteps(a, b, o) {
    o = o || {}; var c = 15, steps = [], dp = Math.max(a.dp, b.dp, 1), sign = a.m > b.m ? '>' : a.m < b.m ? '<' : '=';
    steps.push({ say: spk('Compare ' + a.s + ' and ' + b.s + '. Shade both on grids the same size.'), ink: [T(110, 36, a.s, 'lab'), T(330, 36, b.s, 'lab')].concat(gridInk(35, 50, c), gridInk(255, 50, c), shadeInk(a.m, 35, 50, c), shadeInk(b.m, 255, 50, c)) });
    if (o.fade) steps.push({ say: spk('Your turn: write both in ' + PL[dp - 1] + '. Then press Next.'), ink: [] });
    steps.push({ say: spk('Write both in the same unit: ' + fmt(a.m, dp) + ' and ' + fmt(b.m, dp) + ', that is ' + Math.round(a.m / Math.pow(10, 3 - dp)) + ' and ' + Math.round(b.m / Math.pow(10, 3 - dp)) + ' ' + PL[dp - 1] + '.'), ink: [T(510, 110, fmt(a.m, dp), 'dg-s'), T(510, 150, fmt(b.m, dp), 'dg-s')] });
    steps.push({ say: spk('So ' + a.s + ' ' + sign + ' ' + b.s + '.'), ink: [T(220, 250, a.s + '  ' + sign + '  ' + b.s, 'big good')] });
    if (o.wrong) {
      var r = cmpRule(a, b), wrongSign = ['>', '<', '='][r.wr !== r.t ? r.wr : r.sr != null && r.sr !== r.t ? r.sr : r.t];
      if (wrongSign !== sign) steps.push({ say: spk('Sam wrote ' + a.s + ' ' + wrongSign + ' ' + b.s + (r.wr !== r.t ? ' because ' + (+(a.s.split('.')[1] || 0)) + ' and ' + (+(b.s.split('.')[1] || 0)) + ' compare that way as whole numbers.' : ' because fewer digits looked bigger.') + ' The grids show he is wrong.'), ink: [T(220, 304, '✗ ' + a.s + ' ' + wrongSign + ' ' + b.s, 'small red')] });
    }
    return steps;
  }
  // rounding: zoom to the two benchmarks, halfway, the point, the nearer end; o.wrong: the truncation critique
  function roundSteps(x, to, o) {
    o = o || {}; var u = UNIT[to], lo = Math.floor(x.m / u) * u, hi = lo + u, want = roundM(x.m, to), dpt = DPT[to], steps = [], U = u * 10, cLo = Math.floor(x.m / U) * U;
    steps.push({ say: spk('Round ' + x.s + ' to the nearest ' + TOW[to] + '. First find the piece of the line it lives in.'), ink: [T(300, 32, x.s + ' to the nearest ' + TOW[to], 'lab')].concat(lineInk(cLo, cLo + U, u, null, 50, 92, 500, { all: true })).concat([{ t: 'rect', x: X01(cLo, cLo + U, 50, 500)(lo), y: 82, width: 50, height: 20, cls: 'dg-hl' }]) });
    steps.push({ say: spk('Zoom in: ' + x.s + ' is between ' + fmt(lo, dpt) + ' and ' + fmt(hi, dpt) + '.'), ink: [{ t: 'line', x1: X01(cLo, cLo + U, 50, 500)(lo), y1: 134, x2: 70, y2: 192, cls: 'dg-zoom' }, { t: 'line', x1: X01(cLo, cLo + U, 50, 500)(hi), y1: 134, x2: 530, y2: 192, cls: 'dg-zoom' }].concat(lineInk(lo, hi, u / 10, null, 70, 214, 460, { ends: false })).concat([T(70, 262, fmt(lo, dpt), 'dg-s'), T(530, 262, fmt(hi, dpt), 'dg-s')]) });
    if (o.fade) steps.push({ say: spk('Your turn: where is halfway? Is ' + x.s + ' before it or after it? Then press Next.'), ink: [] });
    var X = X01(lo, hi, 70, 460), hm = (lo + hi) / 2;
    steps.push({ say: spk('Halfway is ' + fmt(hm) + '. ' + x.s + ' is ' + (x.m >= hm ? (x.m === hm ? 'exactly halfway, and halfway rounds up' : 'past halfway') : 'before halfway') + '.'), ink: [{ t: 'line', x1: X(hm), y1: 190, x2: X(hm), y2: 228, cls: 'dg-half' }, T(X(hm), 300, 'halfway ' + fmt(hm), 'dg-xs'), { t: 'circle', cx: X(x.m), cy: 214, r: 8, cls: 'dg-pt' }, halo(T(X(x.m), 182, x.s, 'small red'))] });
    steps.push({ say: spk('So ' + x.s + ' is nearer ' + fmt(want, dpt) + '. It rounds to ' + fmt(want, dpt) + '.'), ink: [{ t: 'circle', cx: want === lo ? 70 : 530, cy: 214, r: 22, cls: 'ring' }, T(want === lo ? 150 : 450, 330, '→ ' + fmt(want, dpt), 'big good')] });
    if (o.wrong && want !== lo) steps.push({ say: spk('Sam cut off the digits and wrote ' + fmt(lo, dpt) + '. But the point is nearer ' + fmt(hi, dpt) + ', so that is not rounding.'), ink: [T(150, 330, '✗ ' + fmt(lo, dpt), 'lab red')] });
    return steps;
  }
  function boardAudit(B) { return B.steps.length >= 3 ? '' : 'too few steps'; }

  window.G23G5D = { ri: ri, pick: pick, shuffle: shuffle, N: N, D: D, fmt: fmt, dpOf: dpOf, words: words, dig: dig, PL: PL, UNIT: UNIT, DPT: DPT, TOW: TOW, roundM: roundM, rnd: rnd, dropZero: dropZero, spk: spk,
    fig: fig, gridFig: gridFig, pairFig: pairFig, roundFig: roundFig, fresh: fresh, cmpRule: cmpRule, cmpTag: cmpTag, tip: tip, choiceQ: choiceQ, dialQ: dialQ, decOpts: decOpts,
    T: T, halo: halo, gridInk: gridInk, shadeInk: shadeInk, lineInk: lineInk, readSteps: readSteps, compareSteps: compareSteps, roundSteps: roundSteps, boardAudit: boardAudit, SK: {} };
})();

/* ---------- skill: g5d-read (read.js; levels and tags in that file's header) ---------- */
(function () {
  var K = window.G23G5D;
  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 80 ? 2 : 3;
    var p = K.fresh(function (R) {
      var x = level === 1 ? K.rnd(R, R() < 0.3 ? 1 : 2, {}) : level === 2 ? K.rnd(R, 2, { zero: R() < 0.6 }) : R() < 0.6 ? K.rnd(R, 3, {}) : K.rnd(R, 2, { minOnes: 1, maxOnes: 2 });
      return { x: x, key: 'read' + x.s + ':' + level };
    }, R, recent);
    var x = p.x, q = { key: p.key, x: x, kind: 'read', level: level, tools: [] };
    q.text = 'What decimal does the grid show?' + (x.dp === 3 ? ' The zoom shows one hundredth cut into 10 strips.' : x.m >= 1000 ? ' The small full squares are wholes.' : '');
    q.say = K.spk(q.text);
    var dz = K.dropZero(x), wr = [];
    if (dz) wr.push({ x: dz, tag: 'place-shift' });
    if (x.dp < 3) wr.push({ x: K.D(Math.floor(x.m / 1000) * 1000 + Math.round((x.m % 1000) / 10), x.dp + 1), tag: 'place-shift' });
    if (x.m < 1000) wr.push({ x: K.N(String(+x.s.split('.')[1])), tag: 'decimal-as-whole' });
    K.choiceQ(q, K.decOpts(x, wr, 4, R), R);
    q.fig = K.gridFig(x, { label: false, line: level === 1 });
    var d = K.dig(x.m);
    q.explain = { steps: [(d.o ? d.o + ' whole' + (d.o > 1 ? 's' : '') + ', then ' : '') + d.t + ' full columns: ' + d.t + ' tenths.', d.h + ' more cells: ' + d.h + ' hundredths.' + (d.k ? ' ' + d.k + ' strips in the zoom: ' + d.k + ' thousandths.' : ''), 'So the grid shows ' + x.s + '.'], fig: K.gridFig(x) };
    q.slipTip = 'Count the full columns first (tenths), then the extra cells (hundredths).';
    return q;
  }
  function board(q, R) {
    var y; do { y = K.rnd(R, 2, { noZero: true }); } while (y.s === q.x.s);
    return { title: 'Reading the grid', steps: K.readSteps(y, { fade: q.level >= 2 }) };
  }
  function audit(q) { return q.choices[q.ans] === q.x.s ? '' : 'key'; }
  K.SK.read = { make: make, board: board, audit: audit };
})();

/* ---------- skill: g5d-forms (forms.js; levels and tags in that file's header) ---------- */
(function () {
  var K = window.G23G5D;
  function expandedOf(x) { var d = K.dig(x.m), p = []; if (d.o) p.push(String(d.o)); if (d.t) p.push('0.' + d.t); if (d.h && x.dp >= 2) p.push('0.0' + d.h); if (d.k && x.dp >= 3) p.push('0.00' + d.k); return p.join(' + '); }
  function distract(x) {
    var wr = [], dz = K.dropZero(x);
    if (dz) wr.push({ x: dz, tag: 'place-shift' });
    if (x.dp < 3) wr.push({ x: K.D(Math.floor(x.m / 1000) * 1000 + Math.round((x.m % 1000) / 10), x.dp + 1), tag: 'place-shift' });
    if (x.dp === 2 && !dz) { var f = x.s.split('.')[1]; wr.push({ x: K.N(x.s.split('.')[0] + '.' + f[0] + '0' + f.slice(1)), tag: 'place-shift' }); }
    wr.push({ x: K.N(String(+x.s.replace('.', ''))), tag: 'decimal-as-whole' });
    return wr;
  }
  function make(score, R, recent) {
    var level = score < 35 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4;
    var p = K.fresh(function (R) {
      var x = level === 4 ? K.rnd(R, 1, { maxOnes: 1 }) : K.rnd(R, level === 1 ? K.pick([1, 2, 2, 3], R) : K.pick([2, 3, 3], R), { zero: R() < 0.5, maxOnes: R() < 0.4 ? 9 : 0 });
      if (level === 3) { var f = x.s.split('.')[1]; if (new Set(f.split('')).size !== f.length || /0/.test(f)) return null; p0 = K.ri(0, f.length - 1, R); return { x: x, at: p0, key: 'f3' + x.s + p0 }; }
      return { x: x, key: 'f' + level + x.s };
    }, R, recent), p0;
    var x = p.x, q = { key: p.key, x: x, level: level, tools: [] };
    if (level === 1) {
      q.kind = 'forms-words'; q.text = 'Which number is ' + K.words(x.m, x.dp) + '?'; q.say = q.text;
      K.choiceQ(q, K.decOpts(x, distract(x), 4, R), R);
    } else if (level === 2) {
      q.kind = 'forms-expanded'; q.text = 'Write ' + expandedOf(x) + ' as one number.'; q.say = K.spk(q.text);
      K.choiceQ(q, K.decOpts(x, distract(x), 4, R), R);
    } else if (level === 3) {
      var f = x.s.split('.')[1], dg = f[p.at], at = p.at, other = at === 0 ? 1 : at - 1;
      q.kind = 'forms-place'; q.digit = dg; q.at = at; q.text = 'In ' + x.s + ', what is the ' + dg + ' worth?'; q.say = K.spk(q.text);
      K.choiceQ(q, [{ t: dg + ' ' + K.PL[at], ok: true }, { t: dg + ' ' + K.PL[other], tag: 'place-shift' }, { t: dg + ' ' + (at === 0 ? 'oneths' : at === 1 ? 'tens' : 'ones'), tag: at === 0 ? 'oneths' : 'place-shift' }], R);
    } else {
      var t = K.dig(x.m).t, w = Math.floor(x.m / 1000);
      q.kind = 'forms-equal'; q.text = 'Which number is NOT equal to ' + x.s + '?'; q.say = K.spk(q.text);
      K.choiceQ(q, [{ t: w + '.0' + t, ok: true }, { t: x.s + '0', tag: 'trailing-zero' }, { t: x.s + '00', tag: 'trailing-zero' }], R);
    }
    var d = K.dig(x.m);
    q.explain = { steps: [d.o + ' ones, ' + d.t + ' tenths' + (x.dp >= 2 ? ', ' + d.h + ' hundredths' : '') + (x.dp >= 3 ? ', ' + d.k + ' thousandths' : '') + ': ' + x.s + ' = ' + (expandedOf(x) || '0') + '.', 'In words: ' + K.words(x.m, x.dp) + '.'] };
    if (level === 4) q.explain.steps = [x.s + ' = ' + x.s + '0 = ' + x.s + '00: zeros after the last digit do not change the value.', Math.floor(x.m / 1000) + '.0' + K.dig(x.m).t + ' has the ' + K.dig(x.m).t + ' in the hundredths: it is much smaller.'];
    q.slipTip = 'Put each digit in a place-value chart.';
    return q;
  }
  function board(q, R) {
    var y; do { y = K.rnd(R, 3, { zero: true, maxOnes: 5, minOnes: 1 }); } while (y.s === q.x.s);
    var d = K.dig(y.m), cols = [['Ones', d.o, 'dg-o'], ['Tenths', d.t, 'dg-t'], ['Hundredths', d.h, 'dg-h'], ['Thousandths', d.k, 'dg-k']], ink = [], digits = [];
    cols.forEach(function (c, i) { var x = 75 + i * 150; ink.push({ t: 'rect', x: x - 70, y: 60, width: 140, height: 90, cls: 'axis' }); ink.push(K.T(x, 88, c[0], 'dg-xs')); digits.push(K.T(x, 138, String(c[1]), 'big ' + c[2])); });
    var steps = [{ say: K.spk('A place-value chart. The ones are the centre: after them come tenths, hundredths and thousandths. There is no oneths place.'), ink: [K.T(300, 36, 'Write ' + K.words(y.m, 3), 'small')].concat(ink) }];
    if (q.level >= 2) steps.push({ say: K.spk('Your turn: which digit goes in each place? Think, then press Next.'), ink: [] });
    steps.push({ say: K.spk('Put each digit in its place, with a 0 where a place is empty.'), ink: digits.concat([{ t: 'circle', cx: 147, cy: 130, r: 6, cls: 'dotmark' }]) });
    steps.push({ say: K.spk('Standard form: ' + y.s + '.'), ink: [K.T(150, 220, y.s, 'big good')] });
    steps.push({ say: K.spk('Expanded form: ' + expandedOf(y) + '. The zero holds its place but adds nothing.'), ink: [K.T(300, 290, y.s + ' = ' + expandedOf(y), 'lab')] });
    return { title: 'Three ways to write a decimal', steps: steps };
  }
  function audit(q) {
    var c = q.choices[q.ans];
    if (q.kind === 'forms-words' || q.kind === 'forms-expanded') return c === q.x.s ? '' : 'key';
    if (q.kind === 'forms-place') return c === q.digit + ' ' + K.PL[q.at] ? '' : 'place key';
    if (q.kind === 'forms-equal') return K.N(c).m !== q.x.m && q.choices.filter(function (t) { return K.N(t).m !== q.x.m; }).length === 1 ? '' : 'equal key';
    return 'kind';
  }
  K.SK.forms = { make: make, board: board, audit: audit };
})();

/* ---------- skill: g5d-tentimes (tentimes.js; levels and tags in that file's header) ---------- */
(function () {
  var K = window.G23G5D;
  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4;
    var p = K.fresh(function (R) {
      var form = K.ri(0, 1, R), x;
      if (level === 1) x = form ? K.rnd(R, 2, { noZero: true }) : K.rnd(R, 1);
      else if (level === 2) { var dd = K.ri(1, 9, R), ee = K.ri(1, 9, R); x = form ? K.N(K.pick(['0.0' + dd, '0.' + dd], R)) : K.N(K.pick(['0.' + dd, '0.' + dd + ee, dd + '.' + ee], R)); }
      else if (level === 3) { var dp = K.pick([1, 2, 2, 3], R), w = K.ri(0, R() < 0.3 ? 2 : 0, R), f = ''; for (var i = 0; i < dp - 1; i++) f += K.pick(R() < 0.5 ? ['0', '9'] : ['1', '2', '3', '4', '5', '6', '7', '8', '9'], R); x = K.N(w + '.' + f + '9'); }
      else x = form ? K.N('0.0' + K.ri(1, 9, R)) : K.N('0.' + K.ri(1, 9, R));
      return { x: x, form: form, key: 't' + level + form + x.s };
    }, R, recent);
    var x = p.x, q = { key: p.key, x: x, level: level, tools: [] }, d = K.dig(x.m);
    if (level === 1) {
      var n = x.m / 10; q.kind = 'ten-hundredths'; q.text = x.s + ' is how many hundredths?'; q.say = K.spk(q.text);
      var alts = {}; alts[d.t] = 'place-shift'; if (x.dp === 2) alts[d.t + d.h] = 'decimal-as-whole';
      K.dialQ(q, n, alts); q.fig = K.gridFig(x, { line: false });
      q.explain = { steps: ['Each tenth is a column of 10 hundredths.', d.t + ' tenths = ' + d.t * 10 + ' hundredths' + (d.h ? ', plus ' + d.h + ' more makes ' + n : '') + '.'], fig: K.gridFig(x) };
    } else if (level === 2) {
      var up = p.form === 1, big = up ? K.D(x.m * 10) : K.D(x.m / 10), wrongWay = up ? K.D(x.m / 10) : K.D(x.m * 10);
      q.kind = up ? 'ten-times' : 'ten-tenth'; q.target = big;
      q.text = up ? 'Which number is 10 times ' + x.s + '?' : 'Which number is one tenth of ' + x.s + '?'; q.say = K.spk(q.text);
      var third = up || x.dp > 1 ? { t: x.s + '0', tag: 'decimal-as-whole' } : { t: K.D(x.m / 100, x.dp + 2).s, tag: 'place-shift' };
      K.choiceQ(q, [{ t: big.s, ok: true }, { t: wrongWay.s, tag: 'place-shift' }, third], R);
      q.explain = { steps: [up ? 'Ten times as much moves each digit one place to the left: tenths become ones, hundredths become tenths.' : 'One tenth as much moves each digit one place to the right.', (up ? '10 × ' + x.s : x.s + ' ÷ 10') + ' = ' + big.s + '.'], fig: K.pairFig(x, big, { line: false }) };
    } else if (level === 3) {
      var step = K.D(Math.pow(10, 3 - x.dp), x.dp), sum = K.D(x.m + step.m), fs = x.s.split('.')[1], naive = K.N(x.s.split('.')[0] + '.' + fs.slice(0, -1) + (+fs.slice(-1) + 1));
      q.kind = 'ten-next'; q.target = sum; q.text = x.s + ' + ' + step.s + ' = ?'; q.say = K.spk(q.text);
      var opts = [{ t: sum.s, ok: true }]; if (naive.m !== sum.m) opts.push({ t: naive.s, tag: 'decimal-as-whole' });
      K.choiceQ(q, K.decOpts(sum, opts.slice(1).map(function (o) { return { x: K.N(o.t), tag: o.tag }; }), 3, R, Math.max(1, sum.dp)), R);
      q.explain = { steps: ['10 of one place make 1 of the next place.', fs.slice(-1) === '9' ? '9 ' + K.PL[x.dp - 1] + ' + 1 more = 10 ' + K.PL[x.dp - 1] + ', which regroups.' : '', x.s + ' + ' + step.s + ' = ' + sum.s + '.'].filter(Boolean), fig: K.gridFig(sum, { line: false }) };
    } else {
      var k = x.m; q.kind = 'ten-thousandths'; q.text = x.s + ' is how many thousandths?'; q.say = K.spk(q.text);
      var a4 = {}; a4[k / 10] = 'place-shift'; a4[k / 100 || 1000] = 'place-shift';
      K.dialQ(q, k, a4, k >= 100 ? ['h', 't', 'o'] : ['t', 'o']);
      q.explain = { steps: ['1 hundredth = 10 thousandths, and 1 tenth = 100 thousandths.', x.s + ' = ' + k + ' thousandths.'] };
    }
    q.slipTip = 'Each place is worth ten of the place to its right.';
    return q;
  }
  function board(q, R) {
    var t = K.ri(1, 7, R), m0 = t * 100 + 90, c = 22, gx = 40, gy = 56, ink = K.gridInk(gx, gy, c), steps = [];
    var s0 = K.fmt(m0), s1 = K.fmt(m0 + 10);
    steps.push({ say: K.spk('Start with ' + s0 + ': ' + t + ' full columns and 9 cells.'), ink: [K.T(300, 34, s0 + ' + 0.01 = ?', 'lab')].concat(ink, K.shadeInk(m0, gx, gy, c)) });
    if (q.level >= 3) steps.push({ say: K.spk('Your turn: what happens when you add one more cell? Then press Next.'), ink: [] });
    steps.push({ say: K.spk('Add one more hundredth. The column is full: 10 hundredths make 1 tenth.'), ink: [{ t: 'rect', x: gx + t * c, y: gy + 9 * c, width: c, height: c, cls: 'dg-h' }, { t: 'rect', x: gx + t * c - 2, y: gy - 2, width: c + 4, height: 10 * c + 4, cls: 'ring' }] });
    steps.push({ say: K.spk('So ' + s0 + ' + 0.01 = ' + s1 + '. Not 0.' + t + '10: the digits after the point are not a whole number.'), ink: [K.T(450, 120, '= ' + s1, 'big good'), K.T(450, 180, '✗ 0.' + t + '10', 'lab red')] });
    steps.push({ say: K.spk('Every place is worth ten times the place to its right: ones, tenths, hundredths, thousandths.'), ink: [K.T(450, 250, '×10 ←', 'lab'), K.T(450, 300, '→ ÷10', 'lab')] });
    return { title: 'Ten make one of the next place', steps: steps };
  }
  function audit(q) {
    if (q.input === 'dial') { if (q.kind === 'ten-hundredths') return q.ans === q.x.m / 10 ? '' : 'hundredths'; return q.ans === q.x.m ? '' : 'thousandths'; }
    if (q.kind === 'ten-times') return K.N(q.choices[q.ans]).m === q.x.m * 10 ? '' : 'times key';
    if (q.kind === 'ten-tenth') return K.N(q.choices[q.ans]).m * 10 === q.x.m ? '' : 'tenth key';
    if (q.kind === 'ten-next') return K.N(q.choices[q.ans]).m === q.target.m ? '' : 'next key';
    return 'kind';
  }
  K.SK.tentimes = { make: make, board: board, audit: audit };
})();

/* ---------- skill: g5d-line (line.js; levels and tags in that file's header) ---------- */
(function () {
  var K = window.G23G5D;
  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 80 ? 2 : 3;
    var p = K.fresh(function (R) {
      var read = level >= 2 && (level === 2 || R() < 0.5), x = K.rnd(R, level === 3 ? 3 : 2, { noZero: level === 1, maxOnes: R() < 0.3 ? 3 : 0 });
      return { x: x, read: read, key: 'l' + level + (read ? 'r' : 'b') + x.s };
    }, R, recent);
    var x = p.x, q = { key: p.key, x: x, level: level, tools: [] }, u = x.dp === 3 ? 10 : 100, lo = Math.floor(x.m / u) * u, dpu = x.dp - 1, place = x.dp === 3 ? 'hundredths' : 'tenths';
    if (!p.read) {
      q.kind = 'line-between'; q.lo = lo; q.text = x.s + ' is between which two ' + place + '?'; q.say = K.spk(q.text);
      var f = x.s.split('.')[1], w = x.s.split('.')[0], opts = [{ t: K.fmt(lo, dpu) + ' and ' + K.fmt(lo + u, dpu), ok: true }];
      if (x.dp === 2 && w === '0') opts.push({ t: f[0] + ' and ' + (+f[0] + 1), tag: 'decimal-as-whole' });
      if (x.dp === 2) opts.push({ t: K.fmt(Math.floor(x.m / 1000) * 1000 + +f[0] * 10, 2) + ' and ' + K.fmt(Math.floor(x.m / 1000) * 1000 + +f[0] * 10 + 10, 2), tag: 'place-shift' });
      if (lo + 2 * u <= Math.floor(x.m / 1000) * 1000 + 1000) opts.push({ t: K.fmt(lo + u, dpu) + ' and ' + K.fmt(lo + 2 * u, dpu), tag: 'slip' }); else opts.push({ t: K.fmt(lo - u, dpu) + ' and ' + K.fmt(lo, dpu), tag: 'slip' });
      K.choiceQ(q, opts, R);
      if (level === 1) q.fig = K.gridFig(x, { line: false, label: false });
    } else {
      q.kind = 'line-read'; q.text = 'What number is at the point?'; q.say = q.text;
      var k = (x.m - lo) / (u / 10), wr = [{ x: K.D(x.m + u / 10), tag: 'slip' }];
      if (x.dp === 2) wr.push({ x: K.D(Math.floor(x.m / 1000) * 1000 + k * 100 > Math.floor(x.m / 1000) * 1000 + 900 ? lo + k : Math.floor(x.m / 1000) * 1000 + k * 100), tag: 'place-shift' });
      if (x.dp === 3) wr.push({ x: K.D(lo + k * 10 >= lo + 100 ? lo + k : lo + k * 10, 2), tag: 'place-shift' });
      K.choiceQ(q, K.decOpts(x, wr.filter(function (o) { return o.x.m !== x.m; }), 4, R, x.dp), R);
      q.fig = K.roundFig(x, x.dp === 3 ? 'hundredth' : 'tenth', { showHalf: false, pointLabel: '?' });
    }
    q.explain = { steps: ['The line from ' + K.fmt(lo, dpu) + ' to ' + K.fmt(lo + u, dpu) + ' is cut into 10 ' + (x.dp === 3 ? 'thousandths' : 'hundredths') + '.', x.s + ' is ' + Math.round((x.m - lo) / (u / 10)) + ' ' + (x.dp === 3 ? 'thousandths' : 'hundredths') + ' past ' + K.fmt(lo, dpu) + '.'], fig: K.roundFig(x, x.dp === 3 ? 'hundredth' : 'tenth', { showHalf: false }) };
    q.slipTip = 'Look at the ' + place + ' digit of ' + x.s + ': that tells you which piece of the line it is in.';
    return q;
  }
  function board(q, R) {
    var y; do { y = K.rnd(R, 2, { noZero: true }); } while (y.s === q.x.s);
    var lo = Math.floor(y.m / 100) * 100, X = function (m) { return 50 + m / 1000 * 500; }, steps = [];
    steps.push({ say: K.spk('Where is ' + y.s + '? Start with the line from 0 to 1, cut into tenths.'), ink: [K.T(300, 32, 'Where is ' + y.s + '?', 'lab')].concat(K.lineInk(0, 1000, 100, null, 50, 92, 500, { all: true })) });
    if (q.level >= 2) steps.push({ say: K.spk('Your turn: which two tenths is it between? Then press Next.'), ink: [] });
    steps.push({ say: K.spk('The tenths digit is ' + K.dig(y.m).t + ', so ' + y.s + ' is between ' + K.fmt(lo, 1) + ' and ' + K.fmt(lo + 100, 1) + '.'), ink: [{ t: 'rect', x: X(lo), y: 82, width: 50, height: 20, cls: 'dg-hl' }] });
    steps.push({ say: K.spk('Zoom in. That piece is cut into 10 hundredths.'), ink: [{ t: 'line', x1: X(lo), y1: 134, x2: 70, y2: 198, cls: 'dg-zoom' }, { t: 'line', x1: X(lo + 100), y1: 134, x2: 530, y2: 198, cls: 'dg-zoom' }].concat(K.lineInk(lo, lo + 100, 10, null, 70, 220, 460, { all: true })) });
    steps.push({ say: K.spk(y.s + ' is ' + K.dig(y.m).h + ' hundredths past ' + K.fmt(lo, 1) + '.'), ink: [{ t: 'circle', cx: 70 + (y.m - lo) / 100 * 460, cy: 220, r: 9, cls: 'dg-pt' }, K.halo(K.T(70 + (y.m - lo) / 100 * 460, 192, y.s, 'small red'))] });  // (the dashed zoom lines may pass behind it)
    return { title: 'Zoom in on the line', steps: steps };
  }
  function audit(q) {
    var c = q.choices[q.ans], u = q.x.dp === 3 ? 10 : 100, lo = Math.floor(q.x.m / u) * u;
    if (q.kind === 'line-between') { var pr = c.split(' and ').map(function (s) { return K.N(s).m; }); return pr[0] < q.x.m && q.x.m < pr[1] && pr[1] - pr[0] === u ? '' : 'between key'; }
    return K.N(c).m === q.x.m ? '' : 'read key';
  }
  K.SK.line = { make: make, board: board, audit: audit };
})();

/* ---------- skill: g5d-compare (compare.js; levels and tags in that file's header) ---------- */
(function () {
  var K = window.G23G5D;
  var TYPES = { 1: ['longer', 'shorter', 'random'], 2: ['longer', 'shorter', 'place', 'longer', 'random'], 3: ['longer3', 'shorter3', 'zero', 'random3', 'longer'], 4: ['longer3', 'shorter3', 'zero', 'random3', 'place'] };
  function pairOf(type, R) {
    var w = R() < 0.3 ? K.ri(1, 9, R) : 0, t = K.ri(2, 9, R), a, b;
    if (type === 'longer') { a = K.N(w + '.' + t); b = K.N(w + '.' + (t - 1) + K.ri(1, 9, R)); }                       // 0.5 vs 0.45
    else if (type === 'shorter') { a = K.N(w + '.' + t); b = K.N(w + '.' + t + K.ri(1, 9, R)); }                       // 0.3 vs 0.35
    else if (type === 'place') { a = K.N(w + '.' + t); b = K.N(w + '.0' + t); }                                        // 0.6 vs 0.06
    else if (type === 'zero') { a = K.rnd(R, K.ri(1, 2, R), { maxOnes: 2 }); b = K.N(a.s + (R() < 0.5 ? '0' : a.dp === 1 ? '00' : '0')); }
    else if (type === 'longer3') { var h = K.ri(1, 9, R); a = K.N(w + '.' + t + h); b = K.N(w + '.' + t + (h - 1 < 0 ? 0 : h - 1) + K.ri(1, 9, R)); if (b.m >= a.m) return null; }  // 1.21 vs 1.209
    else if (type === 'shorter3') { a = K.N(w + '.' + t + K.ri(1, 9, R)); b = K.N(a.s + K.ri(1, 9, R)); }
    else { var dp = type === 'random3' ? 3 : 2; a = K.rnd(R, K.ri(1, dp, R), { maxOnes: w }); b = K.rnd(R, K.ri(1, dp, R), { maxOnes: w }); if (Math.floor(a.m / 1000) !== Math.floor(b.m / 1000) || a.m === b.m) return null; }
    return R() < 0.5 ? [a, b] : [b, a];
  }
  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4;
    var p = K.fresh(function (R) { var pr = pairOf(K.pick(TYPES[level], R), R); return pr ? { a: pr[0], b: pr[1], key: 'c' + pr[0].s + '|' + pr[1].s } : null; }, R, recent);
    var a = p.a, b = p.b, q = { key: p.key, a: a, b: b, kind: 'compare', level: level, tools: [] };
    q.text = 'Compare: ' + a.s + ' ? ' + b.s + '. Choose >, < or =.'; q.say = K.spk('Compare ' + a.s + ' and ' + b.s + '.');
    K.choiceQ(q, ['>', '<', '='].map(function (s, i) { var tg = K.cmpTag(a, b, i); return { t: s, ok: tg === null, tag: tg }; }), R, true);
    if (level === 1) q.fig = K.pairFig(a, b, { line: false });
    var dp = Math.max(a.dp, b.dp, 1), sign = a.m > b.m ? '>' : a.m < b.m ? '<' : '=';
    q.explain = { steps: ['Write both in the same unit: ' + K.fmt(a.m, dp) + ' and ' + K.fmt(b.m, dp) + '.', 'Compare place by place from the left: ' + a.s + ' ' + sign + ' ' + b.s + '.'], fig: K.pairFig(a, b) };
    q.slipTip = 'Compare the ones, then the tenths, then the hundredths.';
    return q;
  }
  function board(q, R) {
    var pr; do { pr = pairOf(q.level >= 3 ? 'shorter' : 'longer', R); } while (!pr || pr[0].s === q.a.s);
    return { title: 'Compare in the same unit', steps: K.compareSteps(pr[0], pr[1], { fade: q.level >= 2, wrong: true }) };
  }
  function audit(q) { var want = q.a.m === q.b.m ? 2 : q.a.m > q.b.m ? 0 : 1; return q.ans === want ? '' : 'sign'; }
  K.SK.compare = { make: make, board: board, audit: audit };
})();

/* ---------- skill: g5d-order (order.js; levels and tags in that file's header) ---------- */
(function () {
  var K = window.G23G5D;
  function frac(x) { return +(x.s.split('.')[1] || 0); }
  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 80 ? 2 : 3, desc = level === 3 && R() < 0.5;
    var p = K.fresh(function (R) {
      var w = level === 3 ? K.ri(0, 4, R) : 0, t = K.ri(2, 8, R), dps = level === 1 ? K.shuffle([1, 2, 2], R) : K.shuffle([1, 2, 3], R), xs = [];
      dps.forEach(function (dp) { var f = String(t + K.ri(-1, 1, R)); while (f.length < dp) f += K.ri(1, 9, R); xs.push(K.N(w + '.' + f)); });
      var ms = xs.map(function (x) { return x.m; }); if (new Set(ms).size < 3) return null;
      var right = xs.slice().sort(function (a, b) { return a.m - b.m; }), longer = xs.slice().sort(function (a, b) { return frac(a) - frac(b); }), shorter = xs.slice().sort(function (a, b) { return b.dp - a.dp || a.m - b.m; });
      var key = function (l) { return l.map(function (x) { return x.s; }).join(','); };
      if (key(longer) === key(right) || key(shorter) === key(right) || key(longer) === key(shorter)) return null;
      return { xs: xs, right: right, longer: longer, shorter: shorter, key: 'o' + level + key(xs) + desc };
    }, R, recent);
    var sep = desc ? ' > ' : ' < ', show = function (l) { return (desc ? l.slice().reverse() : l).map(function (x) { return x.s; }).join(sep); };
    var q = { key: p.key, xs: p.xs, desc: desc, kind: 'order', level: level, tools: [] };
    q.text = 'Put ' + p.xs.map(function (x) { return x.s; }).join(', ') + ' in order from ' + (desc ? 'greatest to least.' : 'least to greatest.'); q.say = K.spk(q.text);
    K.choiceQ(q, [{ t: show(p.right), ok: true }, { t: show(p.longer), tag: 'longer-larger' }, { t: show(p.shorter), tag: 'shorter-larger' }], R);
    q.explain = { steps: ['Write all three in thousandths: ' + p.xs.map(function (x) { return K.fmt(x.m, 3); }).join(', ') + '.', 'Now compare them: ' + show(p.right) + '.'] };
    q.slipTip = 'Write them all with the same number of places, then compare.';
    return q;
  }
  function board(q, R) {
    var t = K.ri(3, 7, R), xs = [K.N('0.' + t), K.N('0.' + (t - 1) + K.ri(5, 9, R)), K.N('0.' + t + '0' + K.ri(1, 9, R))], sorted = xs.slice().sort(function (a, b) { return a.m - b.m; });
    var steps = [{ say: K.spk('Order ' + xs.map(function (x) { return x.s; }).join(', ') + '. Write each one in thousandths.'), ink: [K.T(300, 36, xs.map(function (x) { return x.s; }).join('   '), 'lab')].concat(xs.map(function (x, i) { return K.T(100 + i * 200, 100, '= ' + K.fmt(x.m, 3), 'dg-s'); })) }];
    if (q.level >= 2) steps.push({ say: K.spk('Your turn: which is least? Then press Next.'), ink: [] });
    steps.push({ say: K.spk('Now they are easy to compare: ' + sorted.map(function (x) { return x.m; }).join(', ') + ' thousandths.'), ink: [K.T(300, 160, sorted.map(function (x) { return x.s; }).join('  <  '), 'big good')] });
    var lo = (t - 1) * 100, pts = sorted.map(function (x, i) { return { m: x.m, txt: x.s, below: i === 1, anchor: i === 0 ? 'end' : i === 2 ? 'start' : null }; });  // the two labels above lean apart: the points can be close
    steps.push({ say: K.spk('On the line they sit in the same order, left to right.'), ink: K.lineInk(lo, lo + 200, 20, pts, 60, 262, 480, { all: false }) });
    return { title: 'Order in the same unit', steps: steps };
  }
  function audit(q) {
    var l = q.choices[q.ans].split(q.desc ? ' > ' : ' < ').map(function (s) { return K.N(s).m; });
    for (var i = 1; i < l.length; i++) if (q.desc ? l[i] >= l[i - 1] : l[i] <= l[i - 1]) return 'order key';
    return l.length === 3 ? '' : 'count';
  }
  K.SK.order = { make: make, board: board, audit: audit };
})();

/* ---------- skill: g5d-round (round.js; levels and tags in that file's header) ---------- */
(function () {
  var K = window.G23G5D;
  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4;
    var p = K.fresh(function (R) {
      var to, x;
      if (level === 1) { to = 'tenth'; x = K.rnd(R, 2, { maxOnes: 9 }); }
      else if (level === 2) { to = R() < 0.6 ? 'tenth' : 'one'; x = K.rnd(R, to === 'one' ? K.ri(1, 2, R) : 2, { maxOnes: 19 }); }
      else if (level === 3) { to = R() < 0.5 ? 'hundredth' : 'tenth'; x = K.rnd(R, 3, { maxOnes: 9 }); if (to === 'tenth' && R() < 0.6) { var w = K.ri(0, 9, R), t = K.ri(0, 8, R); x = K.N(w + '.' + t + '4' + K.ri(5, 9, R)); } }
      else { to = 'tenth'; var w4 = K.ri(0, 8, R); x = R() < 0.6 ? K.N(w4 + '.9' + K.ri(5, 9, R)) : K.N(w4 + '.' + K.ri(0, 8, R) + '5'); }
      if (x.m % K.UNIT[to] === 0) return null;
      return { x: x, to: to, key: 'r' + level + to + x.s };
    }, R, recent);
    var x = p.x, to = p.to, u = K.UNIT[to], lo = Math.floor(x.m / u) * u, want = K.roundM(x.m, to), dpt = K.DPT[to], q = { key: p.key, x: x, to: to, want: want, kind: 'round', level: level, tools: [] };
    q.text = 'Round ' + x.s + ' to the nearest ' + K.TOW[to] + '.'; q.say = K.spk(q.text);
    var wr = [];
    if (lo !== want) wr.push({ x: K.D(lo, dpt), tag: 'round-truncate' });
    ['one', 'tenth', 'hundredth'].forEach(function (o) { if (o !== to && K.UNIT[o] > K.UNIT[to] / 1000 && x.m % K.UNIT[o]) { var r = K.roundM(x.m, o); if (r !== want) wr.push({ x: K.D(r, K.DPT[o]), tag: 'round-place' }); } });
    if (to === 'tenth' && x.dp === 3) { var ch = K.roundM(K.roundM(x.m, 'hundredth'), 'tenth'); if (ch !== want) wr.unshift({ x: K.D(ch, 1), tag: 'round-place' }); }
    if (to === 'tenth' && K.dig(x.m).t === 9 && want > lo) wr.unshift({ x: K.N(Math.floor(x.m / 1000) + '.10'), tag: 'decimal-as-whole' });
    if (to === 'one' && level === 2) {
      var alts = {}; alts[lo / 1000] = 'round-truncate'; K.dialQ(q, want / 1000, alts, want >= 10000 ? ['t', 'o'] : ['t', 'o']);
    } else {
      var right = K.D(want, dpt), opts = [{ t: right.s, ok: true }];
      wr.forEach(function (w) { if (!opts.some(function (o) { return o.t === w.x.s || K.N(o.t).m === w.x.m && w.tag !== 'decimal-as-whole'; })) opts.push({ t: w.x.s, tag: w.tag }); });
      var other = want === lo ? lo + u : lo; if (opts.length < 3 && !opts.some(function (o) { return K.N(o.t).m === other; })) opts.push({ t: K.fmt(other, dpt), tag: other === lo ? 'round-truncate' : 'slip' });
      K.choiceQ(q, opts.slice(0, 4), R);
    }
    if (level === 1) q.fig = K.roundFig(x, to);
    var hm = lo + u / 2;
    q.explain = { steps: [x.s + ' is between ' + K.fmt(lo, dpt) + ' and ' + K.fmt(lo + u, dpt) + '; halfway is ' + K.fmt(hm) + '.', x.s + (x.m >= hm ? (x.m === hm ? ' is exactly halfway, so it rounds up' : ' is past halfway') : ' is before halfway') + ': it rounds to ' + K.fmt(want, dpt) + '.'], fig: K.roundFig(x, to, { dist: true }) };
    q.slipTip = 'Zoom the line to the two benchmarks and find halfway.';
    return q;
  }
  function board(q, R) {
    var x, to = q.to === 'one' ? 'tenth' : q.to;
    do { x = to === 'hundredth' ? K.rnd(R, 3, {}) : K.N(K.ri(1, 8, R) + '.' + K.ri(0, 8, R) + K.ri(6, 9, R)); } while (x.s === q.x.s);
    return { title: 'Round by position', steps: K.roundSteps(x, to, { fade: q.level >= 2, wrong: true }) };
  }
  function audit(q) {
    if (q.input === 'dial') return q.ans * 1000 === q.want && q.want === K.roundM(q.x.m, q.to) ? '' : 'dial key';
    var c = K.N(q.choices[q.ans]); return c.m === K.roundM(q.x.m, q.to) && c.dp === K.DPT[q.to] ? '' : 'round key ' + q.choices[q.ans];
  }
  K.SK.round = { make: make, board: board, audit: audit };
})();
