/* Shared kit for the g5-convert Practice to 100 skills (g23/practice/g5-convert/*.js). The runner loads only this kit and
   one skill file, so every generator lives here and the skill files register them; the mixed review interleaves them.
   Practice sequence and levels follow "Grade 5: Converting measurements (4.MD.1-2, 5.MD.1)" in
   curriculum/k10/MANIPULATIVES-RESEARCH.md:
     L1 (score 0-39): the double number line or table drawn and labelled;
     L2 (40-69): a sparser picture (only one unit labelled; the student extends it);
     L3 (70-89): numbers only;
     L4 (90-100): a context, a reason or a harder decimal.
   Metric first (km, m, cm, mm; kg, g; L, mL), then time (h, min, s; days, weeks). No customary units.
   Misconception tags are the lesson's (wrong-way, wrong-factor, decimal-time, mixed-place, no-convert, annex-zeros) plus
   slip. Pictures come from g23/dnl.js (G23Fig.dnl, G23Fig.dnlTable); after a miss the explanation shows the completed
   picture (explain.fig). Whiteboards draw the double number line and the symbols together on different numbers, fade at
   level 3 and up, and several open with an incorrect example to critique ("Rami says 1 h 30 min = 1.3 h").
   Decimal answers are entered on Ones, Tenths and Hundredths dials (4.5 is 45) and shown back with q.show.
   Exposed as window.G23Conv. Our own questions: no IXL or textbook wording. */
(function () {
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function level(score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; }
  function fresh(gen, R, recent) { for (var g = 0; g < 80; g++) { var p = gen(R); if (p && recent.indexOf(p.k) < 0) return p; } for (var h = 0; h < 80; h++) { var p2 = gen(R); if (p2) return p2; } return null; }
  function r6(x) { return Math.round(x * 1e6) / 1e6; }
  function fmt(x) { return String(r6(x)); }
  function cap(t) { return t.charAt(0).toUpperCase() + t.slice(1); }

  /* ---------- units ---------- */
  var UW = { km: ['kilometre', 'kilometres'], m: ['metre', 'metres'], cm: ['centimetre', 'centimetres'], mm: ['millimetre', 'millimetres'], kg: ['kilogram', 'kilograms'], g: ['gram', 'grams'], L: ['litre', 'litres'], mL: ['millilitre', 'millilitres'], h: ['hour', 'hours'], min: ['minute', 'minutes'], s: ['second', 'seconds'], days: ['day', 'days'], weeks: ['week', 'weeks'] };
  var P = {
    'km-m': { big: 'km', small: 'm', f: 1000, names: ['kilometres (km)', 'metres (m)'] },
    'm-cm': { big: 'm', small: 'cm', f: 100, names: ['metres (m)', 'centimetres (cm)'] },
    'cm-mm': { big: 'cm', small: 'mm', f: 10, names: ['centimetres (cm)', 'millimetres (mm)'] },
    'kg-g': { big: 'kg', small: 'g', f: 1000, names: ['kilograms (kg)', 'grams (g)'] },
    'L-mL': { big: 'L', small: 'mL', f: 1000, names: ['litres (L)', 'millilitres (mL)'] },
    'h-min': { big: 'h', small: 'min', f: 60, names: ['hours (h)', 'minutes (min)'], time: true },
    'min-s': { big: 'min', small: 's', f: 60, names: ['minutes (min)', 'seconds (s)'], time: true },
    'days-h': { big: 'days', small: 'h', f: 24, names: ['days', 'hours (h)'], time: true },
    'weeks-days': { big: 'weeks', small: 'days', f: 7, names: ['weeks', 'days'], time: true }
  };
  var METRIC = ['km-m', 'm-cm', 'cm-mm', 'kg-g', 'L-mL'], TIME = ['h-min', 'min-s', 'days-h', 'weeks-days'];
  // a measure as text: 3 kg, 1 day, 2 weeks
  function M(n, u) { return fmt(n) + ' ' + ((u === 'days' || u === 'weeks') && +n === 1 ? u.slice(0, -1) : u); }
  // contexts by pair: [the words before the number, lowest, highest] in the big unit
  var CTX = {
    'km-m': [['The AISR fun run is', 2, 6], ['The walk from home to school is', 1, 4], ['A bike ride along Wadi Hanifa is', 5, 12], ['A hike in the hills near Nairobi is', 3, 9]],
    'm-cm': [['A ribbon for the class banner is', 2, 9], ['The classroom whiteboard is', 2, 5], ['A climbing rope in the gym is', 4, 8], ['A sports-day long jump is', 2, 4]],
    'cm-mm': [['A pencil is', 12, 18], ['A beetle in the garden is', 2, 5], ['A date stone is', 2, 3], ['A rubber is', 4, 7]],
    'kg-g': [['A bag of rice for kabsa weighs', 2, 5], ['A watermelon weighs', 3, 8], ['A box of dates weighs', 1, 3], ['A cat in Lima weighs', 3, 6]],
    'L-mL': [['A water cooler holds', 5, 12], ['A jug of laban holds', 1, 3], ['A fish tank holds', 8, 20], ['A pot of soup in Seoul holds', 2, 6]],
    'h-min': [['The drive to the desert camp takes', 2, 5], ['A cricket match in Lahore lasts', 3, 7], ['The flight from Riyadh to Cairo takes', 2, 3]],
    'min-s': [['Boiling an egg takes', 4, 9], ['A song on the radio lasts', 2, 4], ['Brushing your teeth properly takes', 2, 3]],
    'days-h': [['A school trip to AlUla lasts', 2, 4], ['A camping weekend lasts', 2, 3]],
    'weeks-days': [['The winter break lasts', 2, 4], ['A summer course in London lasts', 3, 6]]
  };

  /* ---------- speech ---------- */
  function sp(t) {
    return String(t).replace(/(\d+(?:\.\d+)?) (km|cm|mm|kg|mL|min|m|g|L|h|s)\b/g, function (x, n, u) { return n + ' ' + UW[u][n === '1' ? 0 : 1]; })
      .replace(/×/g, ' times ').replace(/÷/g, ' divided by ').replace(/ = \?/g, ' equals what').replace(/=/g, ' equals ').replace(/\?/g, ' what').replace(/AISR/g, 'A I S R').replace(/ {2,}/g, ' ').trim();
  }

  /* ---------- numbers ---------- */
  function dpOf(x) { var s = String(r6(x)), i = s.indexOf('.'); return i < 0 ? 0 : s.length - i - 1; }
  function enc(x, dp) { return Math.round(+x * Math.pow(10, dp)); }
  function show(v, dp) { if (!dp) return String(v); var p = Math.pow(10, dp), w = Math.floor(v / p), f = String(v % p); while (f.length < dp) f = '0' + f; return w + '.' + f; }
  var LAB = { tth: 'Ten thousands', th: 'Thousands', h: 'Hundreds', t: 'Tens', o: 'Ones', d1: 'Tenths', d2: 'Hundredths' };
  // dials for an answer with dp places: one spare whole place, so the number of dials does not give the answer away
  function places(ans, dp) { var whole = Math.floor(ans / Math.pow(10, dp)), n = Math.min(5 - dp, Math.max(1, String(whole).length + 1)); return ['tth', 'th', 'h', 't', 'o'].slice(5 - n).concat(['d1', 'd2'].slice(0, dp)); }
  // the arithmetic of a question, left to right: [a, '×', b, '+', c, ...]
  function evalCalc(c) { var v = c[0]; for (var i = 1; i < c.length; i += 2) { var b = c[i + 1]; v = c[i] === '×' ? v * b : c[i] === '÷' ? v / b : c[i] === '+' ? v + b : c[i] === '−' ? v - b : NaN; } return r6(v); }

  /* ---------- pictures ---------- */
  var F = function (name, o) { var G = (typeof window !== 'undefined' && window.G23Fig) || {}; return G[name] ? G[name](o) : ''; };
  function box(html) { var d = document.createElement('div'); d.className = 'pr-ratiofig'; d.innerHTML = html; return d; }
  function figs(q, ask, done) { if (ask) q.fig = { node: function () { return box(ask); } }; if (done) q.explain.fig = { node: function () { return box(done); } }; }
  // a double number line for a pair: pairs [[top, bottom, topLabel?, bottomLabel?]]
  function dnl(key, pairs, o) { o = o || {}; var mx = Math.max.apply(null, pairs.map(function (p) { return p[0]; })); return F('dnl', { pairs: pairs, names: P[key].names, scale: o.scale || mx * 1.1, sel: o.sel, fit: true }); }
  function wholeTicks(key, n, ask) { var f = P[key].f, out = []; for (var i = 0; i <= n; i++) out.push(i === n && ask ? [i, i * f, ask === 'top' ? '?' : null, ask === 'bot' ? '?' : null] : [i, i * f]); return out; }

  /* ---------- tips ---------- */
  function tipFor(tag, q) {
    var d = q.data || {};
    return {
      'wrong-way': 'Smaller unit, more of them: multiply. Bigger unit, fewer of them: divide. Check that the number moved the right way.',
      'wrong-factor': 'Check the factor for these units: 1 km = 1000 m, 1 m = 100 cm, 1 cm = 10 mm, 1 kg = 1000 g, 1 L = 1000 mL, 1 h = 60 min, 1 day = 24 h, 1 week = 7 days.',
      'decimal-time': 'An hour is 60 minutes, not 100. Half an hour is 30 minutes, so 1 h 30 min = 1.5 h.',
      'mixed-place': 'Change the whole units first, then add the rest: 3 m 5 cm = 300 cm + 5 cm = 305 cm = 3.05 m.',
      'no-convert': 'The units are different. Change them to the same unit before you compare, add or answer.',
      'annex-zeros': 'Zeros on the end do not multiply a decimal. 2.5 kg is 2 kg and half a kilogram: 2000 g + 500 g = 2500 g.',
      'slip': d.slipTip || 'Check each step again: the factor, multiply or divide, then the place of each digit.'
    }[tag] || '';
  }
  // a number question: wrong maps answers to tags (first match wins), anything else is a slip
  function numQ(o) {
    var dp = o.dp || 0, q = { key: o.key, kind: o.kind, level: o.level, ans: o.ans, text: o.text, say: o.say || sp(o.text), data: o.data || {}, places: places(o.ans, dp), dialLabels: LAB, tools: [] };
    q.data.dp = dp; q.data.calc = o.calc;
    if (o.eq) q.eq = o.eq;
    if (dp || o.unit) q.show = function (v) { return show(v, dp) + (o.unit ? ' ' + o.unit : ''); };
    q.check = function (v) { return v === q.ans; };
    q.detect = function (v) { if (v === q.ans) return null; for (var i = 0; i < (o.wrong || []).length; i++) if (o.wrong[i][0] === v) return o.wrong[i][1]; return 'slip'; };
    q.tip = function (tag) { return tipFor(tag, q); };
    q.explain = { steps: o.steps };
    figs(q, o.fig, o.figDone);
    return q;
  }
  // a choice question: opts [{ t, ok, tag }]
  function choiceQ(o, R) {
    var opts = o.keep ? o.opts : shuffle(o.opts, R);
    var q = { key: o.key, kind: o.kind, level: o.level, input: 'choice', text: o.text, say: o.say || sp(o.text), data: o.data || {}, tools: [] };
    q.choices = opts.map(function (x) { return x.t; }); q.ans = opts.map(function (x) { return !!x.ok; }).indexOf(true);
    q.data.right = opts[q.ans].t;
    q.check = function (i) { return i === q.ans; };
    q.detect = function (i) { return opts[i] && !opts[i].ok ? opts[i].tag || 'slip' : null; };
    q.tip = function (tag) { return tipFor(tag, q); };
    q.explain = { steps: o.steps };
    figs(q, o.fig, o.figDone);
    return q;
  }
  function addW(list, v, tag, ans) { if (v != null && v >= 0 && Math.round(v) === v && v !== ans && !list.some(function (w) { return w[0] === v; })) list.push([v, tag]); }

  /* ---------- whiteboard ink (600 x 340 board) ---------- */
  function T(x, y, txt, cls, style) { var s = { t: 'text', x: x, y: y, 'text-anchor': 'middle', cls: cls || 'lab', txt: String(txt) }; if (style) s.style = style; return s; }
  var RED = 'fill:#C0392B', GREEN = 'fill:#2E7D4F';
  function A(x, y, txt) { return { t: 'text', x: x, y: y, 'text-anchor': 'middle', cls: 'lab good', style: 'paint-order:stroke;stroke:#FDFDFB;stroke-width:14px;stroke-linejoin:round', txt: String(txt) }; }
  function TL(x, y, txt, cls, style) { var s = { t: 'text', x: x, y: y, 'text-anchor': 'start', cls: cls || 'lab', txt: String(txt) }; if (style) s.style = style; return s; }
  function L(x1, y1, x2, y2, cls) { return { t: 'line', x1: x1, y1: y1, x2: x2, y2: y2, cls: cls || 'axis' }; }
  function rect(x, y, w, h, cls, style) { var s = { t: 'rect', x: x, y: y, width: w, height: h, rx: 4, cls: cls || '' }; if (style) s.style = style; return s; }
  // a double number line frame: two lines with their names at the left end, outside the tick labels
  function frame(yT, yB, nT, nB) { return [L(40, yT, 575, yT), L(40, yB, 575, yB), TL(24, yT - 44, nT, 'small'), TL(24, yB + 62, nB, 'small', RED)]; }
  function tick(x, yT, yB, tl, bl, cls) { var ink = [L(x, yT - 10, x, yT + 10), L(x, yB - 10, x, yB + 10)]; if (tl !== '') ink.push(T(x, yT - 17, tl, cls || 'tick', tl === '?' ? RED : null)); if (bl !== '') ink.push(T(x, yB + 32, bl, cls || 'tick', bl === '?' ? RED : null)); return ink; }
  function hop(x1, x2, y, txt, up) { var h = 24 * (up ? -1 : 1); return [{ t: 'path', d: 'M' + x1 + ' ' + y + ' Q' + (x1 + x2) / 2 + ' ' + (y + 2 * h) + ' ' + x2 + ' ' + y, cls: 'hop back' }, T((x1 + x2) / 2, y + 2 * h + (up ? -8 : 22), txt, 'small', RED)]; }
  // a red ✗ after a wrong claim (a strike-through line would make the claim hard to read)
  function cross(x1, y1, x2) { return T(x2 + 24, y1 + 11, '✗', 'lab', RED); }
  var YT = 110, YB = 200;
  function xOf(v, max) { return 70 + v / max * 470; }
  // the standard line: big unit on top, small below, 0 and 1 unit labelled
  function lineStart(key, max) { var p = P[key]; return frame(YT, YB, p.names[0], p.names[1]).concat(tick(xOf(0, max), YT, YB, 0, 0), tick(xOf(1, max), YT, YB, 1, p.f)); }

  /* ================= generators ================= */
  function pairFor(lv, R, timeToo) { return lv <= 2 ? pick(['m-cm', 'km-m', 'kg-g', 'L-mL', 'cm-mm'], R) : pick(timeToo ? METRIC.concat(['h-min', 'min-s']) : METRIC, R); }

  // 1. bigger unit, fewer of them (choices)
  function genSize(score, R, recent) {
    var lv = level(score), p = fresh(function (R) {
      var key = pick(METRIC.concat(lv >= 3 ? ['h-min'] : []), R), pr = P[key], f = pr.f;
      if (lv === 1) { var n = ri(2, 9, R), dir = pick(['down', 'up'], R); return { lv: 1, key: key, n: n, dir: dir, k: 'size1-' + key + n + dir }; }
      // a whole or half number of big units against a number of small units close to it
      var a = lv === 2 ? ri(1, 5, R) : ri(2, 8, R) / 2, av = a * f, bv = Math.round(av * (pick([0.6, 0.75, 0.8, 1.2, 1.25, 1.5], R)) / (f >= 100 ? 10 : 1)) * (f >= 100 ? 10 : 1);
      if (bv === av || bv <= 0) return null;
      if (lv === 4) { var cv = Math.round(av * pick([0.5, 0.9, 1.1, 1.8], R) / (f >= 100 ? 10 : 1)) * (f >= 100 ? 10 : 1); if (cv === av || cv === bv || cv <= 0) return null; return { lv: 4, key: key, a: a, bv: bv, cv: cv, k: 'size4-' + key + a + '-' + bv + '-' + cv }; }
      return { lv: lv, key: key, a: a, bv: bv, k: 'size' + lv + '-' + key + a + '-' + bv };
    }, R, recent), pr = P[p.key], f = pr.f, steps, opts, text, fig, figDone;
    if (p.lv === 1) {
      var from = p.dir === 'down' ? pr.big : pr.small, to = p.dir === 'down' ? pr.small : pr.big, val = p.dir === 'down' ? p.n : p.n * f, newv = p.dir === 'down' ? p.n * f : p.n;
      text = 'The same amount, ' + M(val, from) + ', is written in ' + UW[to][1] + '. Will the number be bigger or smaller than ' + val + '?';
      opts = [{ t: p.dir === 'down' ? 'Bigger' : 'Smaller', ok: true }, { t: p.dir === 'down' ? 'Smaller' : 'Bigger', tag: 'wrong-way' }, { t: 'The same', tag: 'no-convert' }];
      steps = [cap(p.dir === 'down' ? UW[to][1] + ' are a smaller unit, so you need more of them.' : UW[to][1] + ' are a bigger unit, so you need fewer of them.'), M(val, from) + ' = ' + M(newv, to) + '.'];
      fig = dnl(p.key, [[0, 0], [1, f]], { scale: 2.2 }); figDone = dnl(p.key, [[0, 0], [1, f], [p.n, p.n * f]], { scale: p.n * 1.1, sel: p.n });
      return choiceQ({ key: p.k, kind: 'size-way', level: 1, text: text, opts: opts, steps: steps, fig: fig, figDone: figDone, data: { key: p.key, dir: p.dir } }, R);
    }
    var A = M(p.a, pr.big), B = M(p.bv, pr.small), av = p.a * f;
    if (p.lv <= 3) {
      text = pick(['Which is more:', 'Which is the bigger amount:'], R) + ' ' + A + ' or ' + B + '?';
      var Abig = av > p.bv;
      opts = [{ t: A, ok: Abig, tag: 'no-convert' }, { t: B, ok: !Abig, tag: 'no-convert' }];
      steps = ['Change to the same unit: ' + A + ' = ' + M(av, pr.small) + '.', M(av, pr.small) + (Abig ? ' is more than ' : ' is less than ') + B + ', so ' + (Abig ? A : B) + ' is more.'];
      fig = p.lv === 2 ? dnl(p.key, [[0, 0], [1, f]], { scale: Math.max(p.a, p.bv / f) * 1.1 }) : '';
      figDone = dnl(p.key, [[0, 0], [p.a, av], [r6(p.bv / f), p.bv]].sort(function (x, y) { return x[0] - y[0]; }).filter(function (x, i, arr) { return !i || x[0] !== arr[i - 1][0]; }), { scale: Math.max(p.a, p.bv / f) * 1.12 });
      return choiceQ({ key: p.k, kind: 'size-compare', level: p.lv, text: text, opts: opts, keep: true, steps: steps, fig: fig, figDone: figDone, data: { key: p.key, a: p.a, bv: p.bv } }, R);
    }
    var C = M(p.cv, pr.small), list = [[A, av], [B, p.bv], [C, p.cv]], best = list.slice().sort(function (x, y) { return y[1] - x[1]; })[0];
    text = 'Which is the most: ' + A + ', ' + B + ' or ' + C + '?';
    opts = list.map(function (x) { return { t: x[0], ok: x === best, tag: 'no-convert' }; });
    steps = ['Write all three in ' + UW[pr.small][1] + ': ' + M(av, pr.small) + ', ' + B + ' and ' + C + '.', 'The most is ' + best[0] + '.'];
    return choiceQ({ key: p.k, kind: 'size-order', level: 4, text: text, opts: opts, keep: true, steps: steps, data: { key: p.key, a: p.a, bv: p.bv, cv: p.cv } }, R);
  }
  function boardSize(q, R) {
    var m = q.data && q.data.key === 'm-cm' ? 4 : 3, steps = [], x0 = 40, W = 520, u = W / m;
    var top = [TL(x0, 40, 'metre sticks', 'small')], bot = [TL(x0, 168, '10 cm rods', 'small', RED)];
    for (var i = 0; i < m; i++) { top.push(rect(x0 + i * u, 54, u - 4, 40)); top.push(T(x0 + i * u + u / 2 - 2, 82, '1 m', 'tick')); }
    for (var j = 0; j < m * 10; j++) bot.push(rect(x0 + j * u / 10, 180, u / 10 - 2, 40, '', 'stroke:#C0392B;stroke-width:2'));
    steps.push({ say: 'One ribbon, ' + m + ' metres long. Measure it with metre sticks: ' + m + ' sticks.', ink: top });
    steps.push({ say: 'Measure the same ribbon with 10 cm rods. A rod is much smaller, so it takes many more: ' + m * 10 + ' rods.', ink: bot });
    steps.push({ say: 'The amount did not change; only the unit did. Smaller unit, bigger number: ' + m + ' m = ' + m * 100 + ' cm.', ink: [T(300, 268, m + ' m = ' + m * 100 + ' cm', 'lab good')] });
    steps.push({ say: 'So before comparing 1.2 km with 900 m, change one so the units match: 1.2 km = 1200 m, which is more than 900 m.', ink: [T(300, 318, '1.2 km = 1200 m > 900 m', 'small')] });
    return { title: 'Bigger unit, fewer of them', steps: steps };
  }

  // 2. unit facts and conversion tables
  function genFacts(score, R, recent) {
    var lv = level(score), p = fresh(function (R) {
      var key = pick(lv === 1 ? METRIC.concat(TIME) : lv === 4 ? ['m-mm', 'km-cm', 'h-s', 'weeks-h'] : METRIC.concat(['h-min', 'days-h', 'weeks-days']), R);
      if (lv === 1) { var md = pick(['one', 'pick'], R); return { key: key, md: md, k: 'fact1-' + md + key }; }
      if (lv === 4) { var n4 = key === 'km-cm' ? 1 : ri(1, { 'm-mm': 9, 'h-s': 2, 'weeks-h': 5 }[key], R); return { key: key, n: n4, k: 'fact4-' + key + n4 }; }
      var n = ri(lv === 2 ? 3 : 4, lv === 2 ? 6 : 12, R), rev = lv === 3 && R() < 0.5;
      if (P[key].f * n > 9999) return null;
      return { key: key, n: n, rev: rev, k: 'fact' + lv + '-' + key + n + rev };
    }, R, recent), text, ans, wrong = [], steps, fig = '', figDone = '', calc;
    if (lv === 1) {
      var pr = P[p.key]; ans = pr.f; calc = [1, '×', pr.f]; text = '1 ' + (pr.big === 'days' ? 'day' : pr.big === 'weeks' ? 'week' : pr.big) + ' = ? ' + pr.small;
      if (p.md === 'pick') {
        var fs = [pr.f].concat([10, 100, 1000, 60, 24, 7].filter(function (g) { return g !== pr.f; }).slice(0, 3)), one = text.split(' = ')[0];
        return choiceQ({ key: p.k, kind: 'facts-pick', level: 1, text: 'Which is the same as ' + one + '?', opts: fs.map(function (g, i) { return { t: M(g, pr.small), ok: !i, tag: 'wrong-factor' }; }), steps: [pr.time ? 'Time is not base ten: 1 h = 60 min, 1 min = 60 s, 1 day = 24 h, 1 week = 7 days.' : 'Kilo means 1000, centi a hundredth, milli a thousandth.', one + ' = ' + M(pr.f, pr.small) + '.'], data: { key: p.key } }, R);
      }
      [10, 100, 1000, 60].forEach(function (g) { addW(wrong, g, 'wrong-factor', ans); });
      steps = [pr.time ? 'Time is not base ten: 1 h = 60 min, 1 min = 60 s, 1 day = 24 h, 1 week = 7 days.' : 'Kilo means 1000, centi a hundredth, milli a thousandth.', text.replace('?', ans) + '.'];
      return numQ({ key: p.k, kind: 'facts-one', level: 1, ans: ans, wrong: wrong, text: text, eq: [text.split(' = ')[0], '=', '?', pr.small], steps: steps, calc: calc, data: { key: p.key } });
    }
    if (lv === 4) {
      var two = { 'm-mm': ['m', 'mm', 1000, '1 m = 100 cm and 1 cm = 10 mm', 100, 10], 'km-cm': ['km', 'cm', 100000, '1 km = 1000 m and 1 m = 100 cm', 1000, 100], 'h-s': ['h', 's', 3600, '1 h = 60 min and 1 min = 60 s', 60, 60], 'weeks-h': ['week', 'h', 168, '1 week = 7 days and 1 day = 24 h', 7, 24] }[p.key];
      if (two[2] > 9999) { // too big for the dials: a choice instead
        return choiceQ({ key: p.k, kind: 'facts-two', level: 4, text: 'How many centimetres are in 1 km?', opts: [{ t: '100 000 cm', ok: true }, { t: '1000 cm', tag: 'wrong-factor' }, { t: '1100 cm', tag: 'wrong-factor' }, { t: '10 000 cm', tag: 'wrong-factor' }], steps: [two[3] + '.', '1 km = 1000 × 100 cm = 100 000 cm.'], data: { key: p.key, f: two[2] } }, R);
      }
      var n = p.n, bigU = n === 1 ? two[0] : two[0] === 'week' ? 'weeks' : two[0];
      ans = n * two[2]; calc = [n, '×', two[4], '×', two[5]]; text = 'Two steps: ' + n + ' ' + bigU + ' = ? ' + two[1];
      addW(wrong, n * (two[4] + two[5]), 'wrong-factor', ans); addW(wrong, n * two[4], 'wrong-factor', ans); addW(wrong, n * two[5], 'wrong-factor', ans); addW(wrong, n * two[4] * 100, 'wrong-factor', ans);
      steps = [two[3] + '.', 'So 1 ' + two[0] + ' = ' + two[4] + ' × ' + two[5] + ' = ' + two[2] + ' ' + two[1] + (n > 1 ? ', and ' + n + ' × ' + two[2] + ' = ' + ans + ' ' + two[1] : '') + '.'];
      return numQ({ key: p.k, kind: 'facts-two', level: 4, ans: ans, wrong: wrong, text: text, steps: steps, calc: calc, data: { key: p.key, f: two[2], n: n } });
    }
    var pr2 = P[p.key], f = pr2.f, n = p.n, rows = [[1, f], [2, 2 * f], [lv === 2 ? 3 : 5, (lv === 2 ? 3 : 5) * f], [n, p.rev ? n * f : '?']];
    if (lv === 2 && n === 3) rows = [[1, f], [2, 2 * f], [3, '?']];
    if (p.rev) rows[rows.length - 1] = ['?', n * f];
    rows = rows.filter(function (r, i, a) { return !i || r[0] !== a[i - 1][0]; });
    ans = p.rev ? n : n * f; calc = p.rev ? [n * f, '÷', f] : [n, '×', f];
    text = p.rev ? 'Complete the table: ? ' + pr2.big + ' = ' + M(n * f, pr2.small) + '.' : 'Complete the table: ' + M(n, pr2.big) + ' = ? ' + pr2.small + '.';
    if (p.rev) { addW(wrong, n * f * f, 'wrong-way', ans); [10, 100, 1000].forEach(function (g) { if (g !== f && (n * f) % g === 0) addW(wrong, n * f / g, 'wrong-factor', ans); }); addW(wrong, n * f, 'no-convert', ans); }
    else { [10, 100, 1000].forEach(function (g) { if (g !== f) addW(wrong, n * g, 'wrong-factor', ans); }); addW(wrong, n + f, 'slip', ans); addW(wrong, n, 'no-convert', ans); }
    fig = F('dnlTable', { names: [pr2.names[0], pr2.names[1]], rows: rows });
    figDone = F('dnlTable', { names: [pr2.names[0], pr2.names[1]], rows: rows.map(function (r) { return [r[0] === '?' ? n : r[0], r[1] === '?' ? n * f : r[1]]; }), hi: rows.length - 1 });
    steps = ['Each row is the first row times a number: 1 ' + pr2.big.replace(/s$/, '') + ' = ' + f + ' ' + pr2.small + '.', p.rev ? n * f + ' ÷ ' + f + ' = ' + n + ' ' + pr2.big + '.' : n + ' × ' + f + ' = ' + n * f + ' ' + pr2.small + '.'];
    return numQ({ key: p.k, kind: 'facts-table', level: lv, ans: ans, wrong: wrong, text: text, steps: steps, calc: calc, fig: fig, figDone: figDone, data: { key: p.key, n: n, rev: p.rev } });
  }
  function boardFacts(q, R) {
    var key = pick(['m-cm', 'kg-g', 'h-min', 'L-mL'].filter(function (k) { return !q.data || k !== q.data.key; }), R), pr = P[key], f = pr.f, x = 180, y = 40;
    var ink = [rect(x, y, 240, 34 + 4 * 40), L(x + 120, y, x + 120, y + 194), L(x, y + 34, x + 240, y + 34), T(x + 60, y + 25, pr.big, 'small'), T(x + 180, y + 25, pr.small, 'small', RED)];
    for (var i = 1; i < 4; i++) ink.push(L(x, y + 34 + i * 40, x + 240, y + 34 + i * 40));
    var row = function (i, a, b, cls) { return [T(x + 60, y + 63 + i * 40, a, cls || 'lab'), T(x + 180, y + 63 + i * 40, b, cls || 'lab')]; };
    var steps = [{ say: 'A conversion table: ' + UW[pr.big] [1] + ' on the left, ' + UW[pr.small][1] + ' on the right. Start with the fact: 1 ' + pr.big.replace(/s$/, '') + ' = ' + f + ' ' + pr.small + '.', ink: ink.concat(row(0, 1, f)) },
      { say: 'Each new row adds one more ' + UW[pr.big][0] + ', so ' + f + ' more ' + UW[pr.small][1] + ': ' + 2 * f + ', then ' + 3 * f + '.', ink: row(1, 2, 2 * f).concat(row(2, 3, 3 * f)) },
      { say: 'Jump to 6: it is 6 times the first row. 6 × ' + f + ' = ' + 6 * f + '.', ink: row(3, 6, 6 * f, 'lab good').concat([T(510, 200, '× 6', 'small', RED)]) },
      { say: 'Read the table backwards to go the other way: ' + 6 * f + ' ÷ ' + f + ' = 6.', ink: [T(300, 290, 6 * f + ' ' + pr.small + ' ÷ ' + f + ' = 6 ' + pr.big, 'small')] }];
    if (q.level >= 3) steps.splice(1, 1);
    return { title: 'Conversion tables', steps: steps };
  }

  // 3. larger unit to smaller (multiply) and 4. smaller to larger (divide)
  function genWhole(dir) {
    return function (score, R, recent) {
      var lv = level(score), p = fresh(function (R) {
        var key = lv === 4 ? pick(METRIC.concat(TIME), R) : pairFor(lv, R), pr = P[key], c = lv === 4 ? pick(CTX[key], R) : null;
        var n = c ? ri(c[1], c[2], R) : ri(2, lv === 3 ? 15 : 9, R);
        if (n * pr.f > 9999 || n === 1) return null;
        return { key: key, n: n, c: c, k: dir + lv + '-' + key + n };
      }, R, recent), pr = P[p.key], f = pr.f, n = p.n, ans, text, wrong = [], steps, calc, fig = '', figDone = '';
      if (dir === 'down') {
        ans = n * f; calc = [n, '×', f];
        text = p.c ? p.c[0] + ' ' + M(n, pr.big) + '. How many ' + UW[pr.small][1] + ' is that?' : M(n, pr.big) + ' = ? ' + pr.small;
        [10, 100, 1000].forEach(function (g) { if (g !== f) addW(wrong, n * g, 'wrong-factor', ans); }); if (pr.time) addW(wrong, n * 100, 'wrong-factor', ans);
        addW(wrong, n, 'no-convert', ans);
        steps = ['1 ' + (pr.big === 'days' ? 'day' : pr.big === 'weeks' ? 'week' : pr.big) + ' = ' + f + ' ' + pr.small + '. Smaller unit, more of them: multiply.', n + ' × ' + f + ' = ' + ans + ' ' + pr.small + '.'];
        if (lv <= 2) { fig = dnl(p.key, lv === 1 ? wholeTicks(p.key, n, 'bot') : [[0, 0], [1, f], [n, n * f, null, '?']]); figDone = dnl(p.key, wholeTicks(p.key, n), { sel: n }); }
      } else {
        ans = n; calc = [n * f, '÷', f];
        text = p.c ? p.c[0] + ' ' + M(n * f, pr.small) + '. How many ' + UW[pr.big][1] + ' is that?' : M(n * f, pr.small) + ' = ? ' + pr.big;
        addW(wrong, n * f, 'no-convert', ans); addW(wrong, n * f * f, 'wrong-way', ans);
        [10, 100, 1000].forEach(function (g) { if (g !== f && (n * f) % g === 0) addW(wrong, n * f / g, 'wrong-factor', ans); });
        steps = ['Every ' + f + ' ' + pr.small + ' make 1 ' + (pr.big === 'days' ? 'day' : pr.big === 'weeks' ? 'week' : pr.big) + '. Bigger unit, fewer of them: divide.', n * f + ' ÷ ' + f + ' = ' + n + ' ' + pr.big + '.'];
        if (lv <= 2) { fig = dnl(p.key, lv === 1 ? wholeTicks(p.key, n, 'top') : [[0, 0], [1, f], [n, n * f, '?']]); figDone = dnl(p.key, wholeTicks(p.key, n), { sel: n }); }
      }
      var eq = dir === 'down' ? [M(n, pr.big), '=', '?', pr.small] : [M(n * f, pr.small), '=', '?', pr.big];
      return numQ({ key: p.k, kind: (dir === 'down' ? 'down' : 'up') + (p.c ? '-story' : ''), level: lv, ans: ans, wrong: wrong, text: text, eq: p.c ? null : eq, unit: dir === 'down' ? pr.small : pr.big, steps: steps, calc: calc, fig: fig, figDone: figDone, data: { key: p.key, n: n, dir: dir, v: dir === 'down' ? n : n * f } });
    };
  }
  function boardWhole(dir) {
    return function (q, R) {
      var key, n; do { key = pick(['m-cm', 'km-m', 'kg-g', 'L-mL', 'h-min'], R); n = ri(3, 5, R); } while (q.data && q.data.key === key && q.data.n === n);
      var pr = P[key], f = pr.f, max = n + 0.4, ticks = [], one = pr.big.replace(/s$/, '');
      for (var i = 2; i < n; i++) ticks = ticks.concat(tick(xOf(i, max), YT, YB, i, i * f));
      var steps = [];
      if (dir === 'down') {
        steps.push({ say: 'How many ' + UW[pr.small][1] + ' are in ' + n + ' ' + UW[pr.big][1] + '? Draw ' + UW[pr.big][1] + ' on top and ' + UW[pr.small][1] + ' below. 1 ' + one + ' is ' + f + ' ' + pr.small + '.', ink: lineStart(key, max) });
        if (q.level < 3) steps.push({ say: 'Each whole ' + UW[pr.big][0] + ' adds another ' + f + ' ' + pr.small + '.', ink: ticks });
        steps.push({ say: n + ' ' + UW[pr.big][1] + ' is ' + n + ' lots of ' + f + ': ' + n + ' × ' + f + ' = ' + n * f + '.', ink: tick(xOf(n, max), YT, YB, n, '?').concat([A(xOf(n, max), YB + 32, n * f), T(300, 300, n + ' ' + pr.big + ' = ' + n + ' × ' + f + ' = ' + n * f + ' ' + pr.small, 'lab good')]) });
        steps.push({ say: 'Check: ' + UW[pr.small][1] + ' are smaller, so the number should be bigger. ' + n * f + ' is bigger than ' + n + '.', ink: [T(300, 50, 'smaller unit → bigger number', 'small')] });
      } else {
        steps.push({ say: 'How many ' + UW[pr.big][1] + ' are in ' + n * f + ' ' + UW[pr.small][1] + '? Draw the line: 1 ' + one + ' is ' + f + ' ' + pr.small + '.', ink: lineStart(key, max) });
        if (q.level < 3) steps.push({ say: 'Count whole ' + UW[pr.big][1] + ' along the bottom line until you reach ' + n * f + '.', ink: ticks });
        steps.push({ say: n * f + ' is ' + n + ' lots of ' + f + ', so ' + n * f + ' ÷ ' + f + ' = ' + n + '.', ink: tick(xOf(n, max), YT, YB, '?', n * f).concat([A(xOf(n, max), YT - 17, n), T(300, 300, n * f + ' ' + pr.small + ' = ' + n * f + ' ÷ ' + f + ' = ' + n + ' ' + pr.big, 'lab good')]) });
        steps.push({ say: 'Check: ' + UW[pr.big][1] + ' are bigger, so there are fewer of them. Multiplying would give ' + n * f * f + ', far too many.', ink: [T(300, 50, 'bigger unit → smaller number', 'small')] });
      }
      return { title: dir === 'down' ? 'Bigger unit to smaller: multiply' : 'Smaller unit to bigger: divide', steps: steps };
    };
  }

  // 5. decimals both ways
  function genDec(score, R, recent) {
    var lv = level(score), p = fresh(function (R) {
      var key = pick(lv === 4 ? ['m-cm', 'L-mL', 'kg-g', 'km-m'] : ['m-cm', 'km-m', 'kg-g', 'L-mL', 'cm-mm'], R), pr = P[key], f = pr.f;
      if (lv === 1) { var a = ri(1, 7, R) + 0.5; return { key: key, dir: 'down', v: a, k: 'dec1-' + key + a }; }
      if (lv === 2) { var s = (ri(1, 9, R) * 10 + pick([5, 2, 4, 6, 8], R)) / 10; if (key === 'cm-mm') return null; return { key: key, dir: 'up', v: r6(s * f), k: 'dec2-' + key + s }; }
      if (lv === 3) {
        var d = key === 'cm-mm' ? 1 : 2, x = r6(ri(1, 8, R) + ri(1, 99, R) / 100); if (d === 1) x = r6(ri(1, 20, R) + ri(1, 9, R) / 10);
        if (enc(x * f, 0) !== r6(x * f) || x * f > 9999) return null;
        var dir3 = pick(['down', 'up'], R); return { key: key, dir: dir3, v: dir3 === 'down' ? x : r6(x * f), k: 'dec3-' + key + x + dir3 };
      }
      // L4: a small amount in the bigger unit: 5 cm = 0.05 m, 750 mL = 0.75 L, 300 g = 0.3 kg
      var small = key === 'm-cm' ? ri(1, 9, R) * pick([1, 10], R) : key === 'km-m' ? ri(1, 9, R) * 100 : ri(1, 9, R) * pick([10, 100], R);
      if (small >= f || small / f * 100 !== Math.round(small / f * 100)) return null;
      return { key: key, dir: 'up', v: small, small: true, k: 'dec4-' + key + small };
    }, R, recent), pr = P[p.key], f = pr.f, ans, dp, text, wrong = [], steps, calc, fig = '', figDone = '', unit;
    if (p.dir === 'down') {
      var x = p.v, xd = dpOf(x), N = enc(x, xd); dp = 0; ans = r6(x * f); unit = pr.small; calc = [N, '×', f, '÷', Math.pow(10, xd)];
      [10, 100, 1000].forEach(function (g) { if (g !== f) addW(wrong, r6(x * g), 'wrong-factor', ans); });
      addW(wrong, N * f, 'annex-zeros', ans); addW(wrong, N, 'no-convert', ans);
      text = M(x, pr.big) + ' = ? ' + pr.small;
      steps = [M(Math.floor(x), pr.big) + ' = ' + Math.floor(x) * f + ' ' + pr.small + ', and ' + M(r6(x - Math.floor(x)), pr.big) + ' = ' + r6((x - Math.floor(x)) * f) + ' ' + pr.small + '.', x + ' × ' + f + ' = ' + ans + ' ' + pr.small + ' (each digit moves ' + (f === 1000 ? 'three' : f === 100 ? 'two' : 'one') + ' place' + (f === 10 ? '' : 's') + ' to the left).'];
      if (lv === 1) { fig = dnl(p.key, [[0, 0], [0.5, f / 2], [1, f], [Math.floor(x), Math.floor(x) * f], [x, ans, null, '?']].filter(function (r, i, a) { return !i || r[0] !== a[i - 1][0]; })); figDone = dnl(p.key, [[0, 0], [1, f], [Math.floor(x), Math.floor(x) * f], [x, ans]].filter(function (r, i, a) { return !i || r[0] !== a[i - 1][0]; }), { sel: x }); }
    } else {
      var v = p.v, q0 = r6(v / f); dp = dpOf(q0); ans = enc(q0, dp); unit = pr.big; calc = [v, '×', Math.pow(10, dp), '÷', f];
      addW(wrong, v * Math.pow(10, dp), 'no-convert', ans); addW(wrong, v * f * Math.pow(10, dp), 'wrong-way', ans);
      [10, 100, 1000].forEach(function (g) { if (g !== f) addW(wrong, enc(v / g, dp), 'wrong-factor', ans); });
      text = M(v, pr.small) + ' = ? ' + pr.big;
      steps = ['Every ' + f + ' ' + pr.small + ' make 1 ' + pr.big + ', so divide by ' + f + '.', v + ' ÷ ' + f + ' = ' + q0 + ' ' + pr.big + (q0 < 1 ? ': less than one whole ' + UW[pr.big][0] + '.' : '.')];
      if (lv === 2) { var w = Math.floor(q0); fig = dnl(p.key, [[0, 0], [1, f], [w, w * f], [q0, v, '?']].filter(function (r, i, a) { return !i || r[0] !== a[i - 1][0]; }), { scale: (w + 1) * 1.05 }); figDone = dnl(p.key, [[0, 0], [1, f], [w, w * f], [q0, v]].filter(function (r, i, a) { return !i || r[0] !== a[i - 1][0]; }), { scale: (w + 1) * 1.05, sel: q0 }); }
      if (p.small) {
        // L4: a choice of three decimals (the factor of 10 and 100 slips and the wrong way)
        var right = show(ans, dp) + ' ' + pr.big, alts = [];
        [[v / (f / 10), 'wrong-factor'], [v / (f * 10), 'wrong-factor'], [v * f, 'wrong-way']].forEach(function (a) { var t = fmt(a[0]) + ' ' + pr.big; if (t !== right && !alts.some(function (z) { return z.t === t; })) alts.push({ t: t, tag: a[1] }); });
        return choiceQ({ key: p.k, kind: 'dec-small', level: 4, text: M(v, pr.small) + ' = ? ' + pr.big, opts: [{ t: right, ok: true }].concat(alts.slice(0, 3)), steps: steps, figDone: F('dnlTable', { names: pr.names, rows: [[1, f], [q0, v]], hi: 1 }), data: { key: p.key, v: v, dir: 'up', q: q0 } }, R);
      }
    }
    var eqs = text.split(' = ');
    return numQ({ key: p.k, kind: 'dec-' + p.dir, level: lv, ans: ans, dp: dp, unit: unit, wrong: wrong, text: text, eq: [eqs[0], '=', '?', unit], steps: steps, calc: calc, fig: fig, figDone: figDone, data: { key: p.key, v: p.v, dir: p.dir } });
  }
  function boardDec(q, R) {
    var key = pick(['kg-g', 'L-mL', 'm-cm'].filter(function (k) { return !q.data || k !== q.data.key; }), R), pr = P[key], f = pr.f, a = pick([2, 3], R), x = a + 0.5, max = a + 1.2, steps = [];
    var zero = { say: 'First, a mistake to spot. Lena writes ' + x + ' ' + pr.big + ' = ' + (a * 10 + 5) * f + ' ' + pr.small + ', writing zeros on the end. That is ' + (a * 10 + 5) + ' ' + UW[pr.big][1] + ', ten times too much.', ink: [T(300, 50, 'Lena: ' + x + ' ' + pr.big + ' = ' + (a * 10 + 5) * f + ' ' + pr.small, 'lab'), cross(150, 40, 450, 40)] };
    if (q.level <= 2) steps.push(zero);
    steps.push({ say: 'Draw ' + UW[pr.big][1] + ' over ' + UW[pr.small][1] + '. 1 ' + pr.big + ' = ' + f + ' ' + pr.small + ', so ' + a + ' ' + pr.big + ' = ' + a * f + ' ' + pr.small + '.', ink: [{ t: 'rect', x: 0, y: 70, width: 600, height: 270, cls: 'ring', style: 'stroke:none;fill:#FDFDFB' }].concat(lineStart(key, max), tick(xOf(a, max), YT, YB, a, a * f)) });
    steps.push({ say: 'Split the next ' + UW[pr.big][0] + ' in half: half of ' + f + ' is ' + f / 2 + '. So ' + x + ' ' + pr.big + ' is ' + a * f + ' + ' + f / 2 + ' = ' + x * f + ' ' + pr.small + '.', ink: tick(xOf(x, max), YT, YB, x, '?', 'small').concat([A(xOf(x, max), YB + 32, x * f)]) });
    steps.push({ say: 'With symbols: ' + x + ' × ' + f + ' = ' + x * f + '. The digits move ' + (f === 1000 ? 'three' : 'two') + ' places to the left; the point does not just collect zeros.', ink: [T(300, 300, x + ' × ' + f + ' = ' + x * f + ' ' + pr.small, 'lab good')] });
    steps.push({ say: 'Going back divides: ' + x * f + ' ÷ ' + f + ' = ' + x + ' ' + pr.big + '.', ink: [T(300, 336, x * f + ' ÷ ' + f + ' = ' + x, 'small')] });
    if (q.level >= 3) steps.splice(steps.length - 1, 1);
    return { title: 'Converting with decimals', steps: steps };
  }

  // 6. mixed units
  function genMixed(score, R, recent) {
    var lv = level(score), p = fresh(function (R) {
      var key = lv === 3 ? 'm-cm' : pick(lv === 4 ? ['m-cm', 'kg-g', 'L-mL', 'km-m'] : ['m-cm', 'kg-g', 'L-mL', 'km-m', 'cm-mm'], R), pr = P[key], f = pr.f, a = ri(1, 9, R), b;
      b = lv === 3 ? pick([ri(1, 9, R), ri(11, 99, R)], R) : f === 10 ? ri(1, 9, R) : f === 100 ? ri(1, 99, R) : pick([ri(1, 9, R) * 100, ri(1, 99, R) * 10, ri(1, 9, R) * 10 + ri(1, 9, R) * 100], R);
      if (b <= 0 || b >= f || b % 10 === 0 && lv === 3) return null;
      if (lv === 4) { var kind = pick(['back', 'add'], R); if (kind === 'add') { var c = f === 10 ? ri(1, 9, R) : f === 100 ? ri(10, 90, R) : ri(1, 9, R) * 100; return { key: key, a: a, b: b, c: c, mode: 'add', k: 'mix4a-' + key + a + b + c }; } return { key: key, a: a, b: b, mode: 'back', k: 'mix4b-' + key + a + b }; }
      return { key: key, a: a, b: b, mode: lv === 3 ? 'dec' : 'down', k: 'mix' + lv + '-' + key + a + '-' + b };
    }, R, recent), pr = P[p.key], f = pr.f, a = p.a, b = p.b, ans, text, wrong = [], steps, calc, fig = '', figDone = '', dp = 0, unit = pr.small;
    var mixed = a + ' ' + pr.big + ' ' + b + ' ' + pr.small;
    if (p.mode === 'down') {
      ans = a * f + b; calc = [a, '×', f, '+', b]; text = mixed + ' = ? ' + pr.small;
      addW(wrong, a + b, 'no-convert', ans); addW(wrong, +(String(a) + String(b)), 'mixed-place', ans); [10, 100, 1000].forEach(function (g) { if (g !== f) addW(wrong, a * g + b, 'wrong-factor', ans); }); addW(wrong, a * f, 'slip', ans);
      steps = [a + ' ' + pr.big + ' = ' + a * f + ' ' + pr.small + '.', a * f + ' + ' + b + ' = ' + ans + ' ' + pr.small + '.'];
      if (lv === 1) { fig = dnl(p.key, [[0, 0], [1, f], [a, a * f], [r6(a + b / f), ans, null, '?']].filter(function (r, i, x) { return !i || r[0] !== x[i - 1][0]; }), { scale: (a + 1) * 1.05 }); figDone = dnl(p.key, [[0, 0], [1, f], [a, a * f], [r6(a + b / f), ans]].filter(function (r, i, x) { return !i || r[0] !== x[i - 1][0]; }), { scale: (a + 1) * 1.05, sel: r6(a + b / f) }); }
    } else if (p.mode === 'dec') {
      ans = a * 100 + b; dp = 2; unit = 'm'; calc = [a, '×', 100, '+', b]; text = mixed + ' = ? m';
      addW(wrong, a * 10 + b, 'mixed-place', ans); if (b < 10) addW(wrong, a * 100 + b * 10, 'mixed-place', ans); addW(wrong, (a + b) * 100, 'no-convert', ans);
      steps = [mixed + ' = ' + (a * 100 + b) + ' cm.', (a * 100 + b) + ' ÷ 100 = ' + show(ans, 2) + ' m' + (b < 10 ? ': ' + b + ' cm is ' + b + ' hundredths, so a zero holds the tenths.' : '.')];
    } else if (p.mode === 'add') {
      var tot = a * f + b + p.c; ans = tot; calc = [a, '×', f, '+', b, '+', p.c];
      text = 'Add ' + mixed + ' and ' + M(p.c, pr.small) + '. How many ' + UW[pr.small][1] + ' in all?';
      addW(wrong, a + b + p.c, 'no-convert', ans); [10, 100, 1000].forEach(function (g) { if (g !== f) addW(wrong, a * g + b + p.c, 'wrong-factor', ans); });
      steps = ['Change to ' + UW[pr.small][1] + ' first: ' + mixed + ' = ' + (a * f + b) + ' ' + pr.small + '.', (a * f + b) + ' + ' + p.c + ' = ' + tot + ' ' + pr.small + '.'];
      if (tot > 99999) return null;
    } else {
      var all = a * f + b, right = mixed, alts = [], mx = function (x, y) { return y ? x + ' ' + pr.big + ' ' + y + ' ' + pr.small : x + ' ' + pr.big; };
      [[a, b * 10, 'mixed-place'], [Math.floor(all / (f / 10)), all % (f / 10), 'wrong-factor'], [Math.floor(all / (f * 10)), all % (f * 10), 'wrong-factor']].forEach(function (z) { var t = mx(z[0], z[1]); if (z[0] > 0 && t !== right && !alts.some(function (y) { return y.t === t; })) alts.push({ t: t, tag: z[2] }); });
      if (alts.length < 2) return null;
      return choiceQ({ key: p.k, kind: 'mixed-back', level: 4, text: 'Write ' + M(all, pr.small) + ' in ' + UW[pr.big][1] + ' and ' + UW[pr.small][1] + '.', opts: [{ t: right, ok: true }].concat(alts.slice(0, 3)),
        steps: ['Take out whole ' + UW[pr.big][1] + ': each is ' + f + ' ' + pr.small + '.', all + ' = ' + a * f + ' + ' + b + ', so ' + right + '.'], data: { key: p.key, a: a, b: b, all: all } }, R);
    }
    var eqs = text.split(' = ');
    return numQ({ key: p.k, kind: 'mixed-' + p.mode, level: lv, ans: ans, dp: dp, unit: unit, wrong: wrong, text: text, eq: p.mode === 'add' ? null : [eqs[0], '=', '?', unit], steps: steps, calc: calc, fig: fig, figDone: figDone, data: { key: p.key, a: a, b: b, c: p.c, mode: p.mode } });
  }
  function boardMixed(q, R) {
    var key = pick(['m-cm', 'kg-g', 'L-mL'].filter(function (k) { return !q.data || k !== q.data.key; }), R), pr = P[key], f = pr.f, a = pick([2, 3], R), b = f === 100 ? pick([6, 7, 8], R) : pick([40, 60, 80], R), max = a + 1.3, xb = xOf(a + 0.55, max);
    var steps = [];
    if (q.level <= 2) steps.push({ say: 'A mistake to spot: Joel writes ' + a + ' ' + pr.big + ' ' + b + ' ' + pr.small + ' as ' + a + b + ' ' + pr.small + ', putting the numbers side by side.', ink: [T(300, 50, 'Joel: ' + a + ' ' + pr.big + ' ' + b + ' ' + pr.small + ' = ' + a + b + ' ' + pr.small, 'lab'), cross(140, 40, 460, 40)] });
    steps.push({ say: 'Mixed units are a sum. First the whole ' + UW[pr.big][1] + ': ' + a + ' × ' + f + ' = ' + a * f + ' ' + pr.small + '.', ink: [{ t: 'rect', x: 0, y: 70, width: 600, height: 270, cls: 'ring', style: 'stroke:none;fill:#FDFDFB' }].concat(lineStart(key, max), tick(xOf(a, max), YT, YB, a, a * f), hop(xOf(0, max), xOf(a, max), YB, '+ ' + a * f, true)) });
    steps.push({ say: 'Then the rest: ' + b + ' ' + pr.small + ' more. ' + a * f + ' + ' + b + ' = ' + (a * f + b) + ' ' + pr.small + '.', ink: tick(xb, YT, YB, '', '?').concat(hop(xOf(a, max), xb, YB, '+ ' + b, true), [A(xb, YB + 32, a * f + b)]) });
    steps.push({ say: (f === 100 ? 'As a decimal: ' + b + ' cm is ' + b + ' hundredths of a metre, so ' + a + ' m ' + b + ' cm = ' + a + '.0' + b + ' m, with a zero in the tenths.' : 'As a decimal: ' + b + ' ' + pr.small + ' is ' + b + ' thousandths, so it is ' + (a * f + b) / f + ' ' + pr.big + '.'), ink: [T(300, 300, a + ' ' + pr.big + ' ' + b + ' ' + pr.small + ' = ' + (a * f + b) + ' ' + pr.small + ' = ' + (f === 100 ? a + '.0' + b : (a * f + b) / f) + ' ' + pr.big, 'small')] });
    return { title: 'Mixed units', steps: steps };
  }

  // 7. time
  function genTime(score, R, recent) {
    var lv = level(score), p = fresh(function (R) {
      if (lv === 1) { var key = pick(TIME, R), n = ri(2, key === 'weeks-days' ? 9 : key === 'days-h' ? 5 : 9, R); return { mode: 'down', key: key, n: n, k: 't1-' + key + n }; }
      if (lv === 2) { var k2 = pick(['h-min', 'min-s', 'weeks-days', 'days-h'], R), f2 = P[k2].f, a = ri(1, 5, R), b = ri(1, f2 - 1, R); if (f2 === 60) b = ri(1, 11, R) * 5; return { mode: 'mix', key: k2, a: a, b: b, k: 't2-' + k2 + a + '-' + b }; }
      if (lv === 3) { var hh = ri(1, 6, R), mm = pick([15, 30, 45], R), md = pick(['dech', 'back'], R); return { mode: md, key: 'h-min', a: hh, b: mm, k: 't3-' + md + hh + '-' + mm }; }
      var m4 = ri(1, 24, R) * 15; if (m4 % 60 === 0) return null; return { mode: 'toh', key: 'h-min', v: m4, k: 't4-' + m4 };
    }, R, recent), pr = P[p.key], f = pr.f, ans, text, wrong = [], steps, calc, fig = '', figDone = '', dp = 0, unit = pr.small;
    if (p.mode === 'down') {
      ans = p.n * f; calc = [p.n, '×', f]; text = M(p.n, pr.big) + ' = ? ' + pr.small;
      addW(wrong, p.n * 100, 'wrong-factor', ans); addW(wrong, p.n * 10, 'wrong-factor', ans); addW(wrong, p.n, 'no-convert', ans);
      steps = ['1 ' + pr.big.replace(/s$/, '') + ' = ' + f + ' ' + pr.small + '. Time is not base ten.', p.n + ' × ' + f + ' = ' + ans + ' ' + pr.small + '.'];
      fig = dnl(p.key, wholeTicks(p.key, p.n, 'bot')); figDone = dnl(p.key, wholeTicks(p.key, p.n), { sel: p.n });
    } else if (p.mode === 'mix') {
      ans = p.a * f + p.b; calc = [p.a, '×', f, '+', p.b]; text = M(p.a, pr.big) + ' ' + M(p.b, pr.small) + ' = ? ' + pr.small;
      addW(wrong, p.a * 100 + p.b, 'decimal-time', ans); addW(wrong, p.a + p.b, 'no-convert', ans); addW(wrong, +(String(p.a) + String(p.b)), 'mixed-place', ans);
      steps = [M(p.a, pr.big) + ' = ' + p.a + ' × ' + f + ' = ' + p.a * f + ' ' + pr.small + '.', p.a * f + ' + ' + p.b + ' = ' + ans + ' ' + pr.small + '.'];
      fig = dnl(p.key, [[0, 0], [1, f], [p.a, p.a * f]].filter(function (r, i, x) { return !i || r[0] !== x[i - 1][0]; }), { scale: (p.a + 1) * 1.05 });
    } else if (p.mode === 'dech') {
      // 2 h 15 min as a decimal of an hour (hundredths)
      ans = p.a * 100 + p.b / 60 * 100; dp = 2; unit = 'h'; calc = [p.a * 60 + p.b, '×', 100, '÷', 60];
      text = p.a + ' h ' + p.b + ' min = ? h'; addW(wrong, p.a * 100 + p.b, 'decimal-time', ans); addW(wrong, p.a * 100 + p.b * 10, 'decimal-time', ans);
      steps = [p.b + ' min is ' + (p.b === 15 ? 'a quarter' : p.b === 30 ? 'a half' : 'three quarters') + ' of an hour: ' + p.b + ' ÷ 60 = ' + show(p.b / 60 * 100, 2) + '.', p.a + ' h ' + p.b + ' min = ' + show(ans, 2) + ' h, not ' + p.a + '.' + p.b + ' h.'];
      fig = dnl('h-min', [[0, 0], [0.25, 15], [0.5, 30], [0.75, 45], [1, 60]], { scale: 1.1 });
    } else if (p.mode === 'back') {
      var tot = p.a * 60 + p.b, right = p.a + ' h ' + p.b + ' min', alts = [];
      [[Math.floor(tot / 100) + ' h ' + tot % 100 + ' min', 'decimal-time'], [p.a + ' h ' + Math.round(p.b / 60 * 100) + ' min', 'decimal-time'], [Math.floor(tot / 60) + 1 + ' h ' + (tot % 60) + ' min', 'slip']].forEach(function (z) { if (z[0] !== right && !alts.some(function (y) { return y.t === z[0]; })) alts.push({ t: z[0], tag: z[1] }); });
      return choiceQ({ key: p.k, kind: 'time-back', level: 3, text: 'Write ' + tot + ' min in hours and minutes.', opts: [{ t: right, ok: true }].concat(alts.slice(0, 3)),
        steps: ['Take out whole hours: each is 60 min. ' + tot + ' = ' + p.a + ' × 60 + ' + p.b + '.', 'So ' + tot + ' min = ' + right + '.'], figDone: dnl('h-min', wholeTicks('h-min', p.a).concat([[r6(tot / 60), tot]]), { sel: r6(tot / 60) }), data: { key: 'h-min', tot: tot } }, R);
    } else {
      var hv = r6(p.v / 60); dp = dpOf(hv); ans = enc(hv, dp); unit = 'h'; calc = [p.v, '×', Math.pow(10, dp), '÷', 60];
      text = M(p.v, 'min') + ' = ? h'; var hh2 = Math.floor(p.v / 60), mm2 = p.v % 60;
      addW(wrong, dp === 1 ? hh2 * 10 + mm2 / 10 : hh2 * 100 + mm2, 'decimal-time', ans); addW(wrong, enc(p.v / 100, dp), 'decimal-time', ans);
      steps = [(hh2 ? p.v + ' min = ' + hh2 + ' h ' + mm2 + ' min. ' : '') + mm2 + ' min is ' + mm2 + ' ÷ 60 = ' + fmt(mm2 / 60) + ' of an hour.', 'So ' + p.v + ' min = ' + show(ans, dp) + ' h, not ' + (hh2 ? hh2 + '.' + mm2 : '0.' + mm2) + ' h.'];
      figDone = dnl('h-min', wholeTicks('h-min', Math.max(1, Math.floor(hv))).concat([[hv, p.v]]).sort(function (x, y) { return x[0] - y[0]; }), { sel: hv });
    }
    var eqs = text.split(' = ');
    return numQ({ key: p.k, kind: 'time-' + p.mode, level: lv, ans: ans, dp: dp, unit: unit, wrong: wrong, text: text, eq: [eqs[0], '=', '?', unit], steps: steps, calc: calc, fig: fig, figDone: figDone, data: { key: p.key, mode: p.mode, a: p.a, b: p.b, n: p.n, v: p.v } });
  }
  function boardTime(q, R) {
    var h = pick([2, 3], R), max = h + 0.4, steps = [];
    if (q.level <= 3) steps.push({ say: 'A mistake to spot: Rami says 1 h 30 min = 1.3 h. An hour is not 100 minutes, so that cannot be right. Let us draw it.', ink: [T(300, 50, 'Rami: 1 h 30 min = 1.3 h', 'lab'), cross(160, 40, 440, 40)] });
    steps.push({ say: 'Hours on top, minutes below. 1 h = 60 min, 2 h = 120 min.', ink: [{ t: 'rect', x: 0, y: 70, width: 600, height: 270, cls: 'ring', style: 'stroke:none;fill:#FDFDFB' }].concat(lineStart('h-min', max), tick(xOf(2, max), YT, YB, 2, 120), h === 3 ? tick(xOf(3, max), YT, YB, 3, 180) : []) });
    steps.push({ say: 'Split each hour in half. Half of 60 is 30, so the middle tick is 0.5 h and 30 min, and 1.5 h is 90 min.', ink: tick(xOf(0.5, max), YT, YB, 0.5, 30, 'small').concat(tick(xOf(1.5, max), YT, YB, 1.5, '?', 'small'), [A(xOf(1.5, max), YB + 32, 90)]) });
    steps.push({ say: 'So 1 h 30 min = 1.5 h = 90 min. And 2 h 15 min = 120 + 15 = 135 min: multiply the hours by 60, then add the minutes.', ink: [T(300, 300, '1 h 30 min = 1.5 h = 90 min', 'lab good')] });
    return { title: 'Time is not base ten', steps: steps };
  }

  // 8. multi-step stories: convert first, then compute
  var NAMES = ['Fatima', 'Kofi', 'Mei', 'Ravi', 'Sofia', 'Yusuf', 'Hana', 'Diego', 'Priya', 'Omar', 'Amara', 'Kenji', 'Leila', 'Tomás', 'Zainab', 'Chen', 'Noor', 'Aisha'];
  function genStories(score, R, recent) {
    var lv = level(score), p = fresh(function (R) {
      var nm = pick(NAMES, R), t = pick(lv === 1 ? ['bottles', 'ribbon', 'tank'] : lv === 2 ? ['recipe', 'relay', 'bottles', 'tank'] : lv === 3 ? ['recipe', 'relay', 'laps', 'tank'] : ['journey', 'laps', 'recipe', 'tank'], R);
      if (t === 'bottles') { var L0 = ri(2, 9, R), b = pick([250, 500], R); return { t: t, nm: nm, L: L0, b: b, k: 'st-b' + L0 + b }; }
      if (t === 'ribbon') { var m = ri(2, 6, R), c = pick([20, 25, 50], R); return { t: t, nm: nm, m: m, c: c, k: 'st-r' + m + c }; }
      if (t === 'tank') { var T0 = ri(3, 9, R), u = ri(2, 9, R) * 100 + (lv >= 3 ? 50 : 0); return { t: t, nm: nm, T: T0, u: u, k: 'st-t' + T0 + u }; }
      if (t === 'recipe') { var g = pick([250, 400, 500, 750], R), pots = ri(2, 6, R); if (lv === 2 && g * pots % 1000) return null; if (lv >= 3 && g * pots % 1000 === 0) return null; return { t: t, nm: nm, g: g, pots: pots, k: 'st-k' + g + pots }; }
      if (t === 'relay') { var run = pick([100, 200, 400, 800], R), rn = ri(2, 6, R); if (lv === 2 && run * rn % 1000) return null; if (lv === 3 && run * rn % 1000 === 0) return null; return { t: t, nm: nm, run: run, rn: rn, k: 'st-y' + run + rn }; }
      if (t === 'laps') { var km = ri(2, 9, R) + (lv === 4 ? 0.5 : 0), lap = pick([250, 500], R); return { t: t, nm: nm, km: km, lap: lap, k: 'st-l' + km + lap }; }
      var h1 = ri(1, 3, R), m1 = pick([15, 20, 30, 40, 45], R), m2 = pick([25, 35, 50], R); return { t: 'journey', nm: nm, h1: h1, m1: m1, m2: m2, k: 'st-j' + h1 + m1 + m2 };
    }, R, recent), ans, dp = 0, text, wrong = [], steps, calc, unit;
    if (p.t === 'bottles') { ans = p.L * 1000 / p.b; if (ans !== Math.round(ans)) ans = Math.floor(ans); calc = [p.L, '×', 1000, '÷', p.b]; unit = 'bottles'; text = 'A water cooler at AISR holds ' + p.L + ' L. Each bottle holds ' + p.b + ' mL. How many bottles can ' + p.nm + ' fill?'; addW(wrong, p.L * 100 / p.b, 'wrong-factor', ans); addW(wrong, p.L * 10 / p.b * 100, 'wrong-factor', ans); steps = ['Convert first: ' + p.L + ' L = ' + p.L * 1000 + ' mL.', p.L * 1000 + ' ÷ ' + p.b + ' = ' + ans + ' bottles.']; }
    else if (p.t === 'ribbon') { ans = p.m * 100 / p.c; calc = [p.m, '×', 100, '÷', p.c]; unit = 'pieces'; text = p.nm + ' has ' + p.m + ' m of ribbon for sports-day medals and cuts it into pieces of ' + p.c + ' cm. How many pieces?'; addW(wrong, p.m * 10 / p.c, 'wrong-factor', ans); addW(wrong, p.m * 1000 / p.c, 'wrong-factor', ans); steps = ['Convert first: ' + p.m + ' m = ' + p.m * 100 + ' cm.', p.m * 100 + ' ÷ ' + p.c + ' = ' + ans + ' pieces.']; }
    else if (p.t === 'tank') { ans = p.T * 1000 - p.u; calc = [p.T, '×', 1000, '−', p.u]; unit = 'mL'; text = 'A water tank in Nairobi holds ' + p.T + ' L. ' + p.nm + ' uses ' + p.u + ' mL to water the plants. How many millilitres are left?'; addW(wrong, p.T * 100 - p.u, 'wrong-factor', ans); if (p.u < p.T * 10) addW(wrong, Math.abs(p.T - p.u), 'no-convert', ans); steps = ['Convert first: ' + p.T + ' L = ' + p.T * 1000 + ' mL.', p.T * 1000 + ' − ' + p.u + ' = ' + ans + ' mL.']; }
    else if (p.t === 'recipe') { var tot = p.g * p.pots; dp = tot % 1000 ? (tot % 100 ? 2 : 1) : 0; ans = enc(tot / 1000, dp); calc = [p.g, '×', p.pots, '×', Math.pow(10, dp), '÷', 1000]; unit = 'kg'; text = 'A kabsa recipe uses ' + p.g + ' g of rice for one pot. ' + p.nm + ' cooks ' + p.pots + ' pots. How many kilograms of rice is that?'; addW(wrong, tot * Math.pow(10, dp), 'no-convert', ans); addW(wrong, enc(tot / 100, dp), 'wrong-factor', ans); steps = [p.g + ' × ' + p.pots + ' = ' + tot + ' g.', 'Then convert: ' + tot + ' ÷ 1000 = ' + show(ans, dp) + ' kg.']; }
    else if (p.t === 'relay') { var all = p.run * p.rn; dp = all % 1000 ? (all % 100 ? 2 : 1) : 0; ans = enc(all / 1000, dp); calc = [p.run, '×', p.rn, '×', Math.pow(10, dp), '÷', 1000]; unit = 'km'; text = 'In the AISR sports-day relay, ' + p.rn + ' runners each run ' + p.run + ' m. How many kilometres do they run in all?'; addW(wrong, all * Math.pow(10, dp), 'no-convert', ans); addW(wrong, enc(all / 100, dp), 'wrong-factor', ans); steps = [p.run + ' × ' + p.rn + ' = ' + all + ' m.', 'Then convert: ' + all + ' ÷ 1000 = ' + show(ans, dp) + ' km.']; }
    else if (p.t === 'laps') { ans = p.km * 1000 / p.lap; calc = [enc(p.km, 1), '×', 100, '÷', p.lap]; unit = 'laps'; text = 'In Tokyo, ' + p.nm + ' runs ' + p.km + ' km around a park. One lap is ' + p.lap + ' m. How many laps is that?'; addW(wrong, p.km * 100 / p.lap, 'wrong-factor', ans); steps = ['Convert first: ' + p.km + ' km = ' + p.km * 1000 + ' m.', p.km * 1000 + ' ÷ ' + p.lap + ' = ' + ans + ' laps.']; }
    else { var t1 = p.h1 * 60 + p.m1; ans = t1 + p.m2; calc = [p.h1, '×', 60, '+', p.m1, '+', p.m2]; unit = 'min'; text = p.nm + ' drives from Riyadh to the desert camp in ' + p.h1 + ' h ' + p.m1 + ' min, then walks ' + p.m2 + ' min to the dunes. How many minutes is the whole trip?'; addW(wrong, p.h1 * 100 + p.m1 + p.m2, 'decimal-time', ans); addW(wrong, p.h1 + p.m1 + p.m2, 'no-convert', ans); steps = [p.h1 + ' h ' + p.m1 + ' min = ' + p.h1 + ' × 60 + ' + p.m1 + ' = ' + t1 + ' min.', t1 + ' + ' + p.m2 + ' = ' + ans + ' min.']; }
    if (Math.round(ans) !== ans) return null;
    return numQ({ key: p.k, kind: 'story-' + p.t, level: lv, ans: ans, dp: dp, unit: unit, wrong: wrong, text: text, steps: steps, calc: calc, data: { t: p.t, p: p } });
  }
  function boardStories(q, R) {
    var L0 = pick([3, 4, 6], R), b = pick([250, 500].filter(function (x) { return !(q.data && q.data.p && q.data.p.b === x && q.data.p.L === L0); }), R), n = L0 * 1000 / b, max = L0 + 0.4;
    var steps = [{ say: 'Kemal has a ' + L0 + ' L jug of laban and pours cups of ' + b + ' mL. How many cups? The units are different, so convert first.', ink: [T(300, 50, L0 + ' L jug, cups of ' + b + ' mL', 'lab')] },
      { say: 'On the line, ' + L0 + ' L is ' + L0 * 1000 + ' mL.', ink: lineStart('L-mL', max).concat(tick(xOf(L0, max), YT, YB, L0, '?'), [A(xOf(L0, max), YB + 32, L0 * 1000)]) },
      { say: 'Now both are in millilitres: ' + L0 * 1000 + ' ÷ ' + b + ' = ' + n + ' cups.', ink: [T(300, 300, L0 * 1000 + ' mL ÷ ' + b + ' mL = ' + n + ' cups', 'lab good')] },
      { say: 'Not ' + L0 + ' ÷ ' + b + ': that mixes litres with millilitres. Same unit first, then work it out.', ink: [T(300, 336, L0 + ' ÷ ' + b + ' ✗', 'small', RED)] }];
    if (q.level >= 3) steps.pop();
    return { title: 'Convert first, then work it out', steps: steps };
  }

  // 9. find the mistake
  var MISTAKES = [
    function (R) { var key = pick(['m-cm', 'kg-g', 'L-mL'], R), pr = P[key], n = ri(2, 9, R); return { tag: 'wrong-way', lv: 1, claim: M(n, pr.big) + ' = ' + M(r6(n / pr.f), pr.small), fix: M(n * pr.f, pr.small), why: UW[pr.small][1] + ' are a smaller unit, so there are more of them: multiply by ' + pr.f, key: key }; },
    function (R) { var key = pick(['kg-g', 'L-mL'], R), pr = P[key], a = ri(2, 6, R), b = ri(1, 9, R) * 100; return { tag: 'no-convert', lv: 1, claim: a + ' ' + pr.big + ' + ' + b + ' ' + pr.small + ' = ' + (a + b) + ' ' + pr.small, fix: (a * 1000 + b) + ' ' + pr.small, why: 'change ' + a + ' ' + pr.big + ' to ' + a * 1000 + ' ' + pr.small + ' first', key: key }; },
    function (R) { var key = pick(['kg-g', 'km-m', 'L-mL'], R), pr = P[key], n = ri(2, 9, R); return { tag: 'wrong-factor', lv: 2, claim: M(n, pr.big) + ' = ' + M(n * 100, pr.small), fix: M(n * 1000, pr.small), why: '1 ' + pr.big + ' = 1000 ' + pr.small, key: key }; },
    function (R) { var n = ri(2, 6, R); return { tag: 'wrong-factor', lv: 2, claim: n + ' h = ' + n * 100 + ' min', fix: n * 60 + ' min', why: '1 h = 60 min', key: 'h-min' }; },
    function (R) { var key = pick(['kg-g', 'L-mL'], R), pr = P[key], a = ri(1, 6, R); return { tag: 'annex-zeros', lv: 3, claim: a + '.5 ' + pr.big + ' = ' + (a * 10 + 5) * 1000 + ' ' + pr.small, fix: (a * 1000 + 500) + ' ' + pr.small, why: a + '.5 × 1000 moves the digits three places', key: key }; },
    function (R) { var a = ri(2, 8, R), b = ri(1, 9, R); return { tag: 'mixed-place', lv: 3, claim: a + ' m ' + b + ' cm = ' + a + '.' + b + ' m', fix: a + '.0' + b + ' m', why: b + ' cm is ' + b + ' hundredths of a metre', key: 'm-cm' }; },
    function (R) { var a = ri(1, 4, R); return { tag: 'decimal-time', lv: 4, claim: a + ' h 30 min = ' + a + '.3 h', fix: a + '.5 h', why: '30 min is half an hour', key: 'h-min' }; },
    function (R) { var a = ri(1, 3, R); return { tag: 'decimal-time', lv: 4, claim: a + '.5 h = ' + a + ' h 50 min', fix: a + ' h 30 min', why: 'half of 60 min is 30 min', key: 'h-min' }; }
  ];
  function genMistake(score, R, recent) {
    var lv = level(score), p = fresh(function (R) {
      var pool = MISTAKES.filter(function (m, i) { return lv === 4 || [[0, 1], [0, 1, 2, 3], [2, 3, 4, 5], []][lv - 1].indexOf(i) >= 0; }), mk = pick(pool, R)(R);
      if (!mk) return null; mk.who = pick(NAMES, R); mk.k = 'mk-' + mk.claim; return mk;
    }, R, recent);
    var text = p.who + ' writes ' + p.claim + '. Is that right?';
    var opts = [{ t: 'No: it should be ' + p.fix, ok: true }, { t: 'Yes, that is right', tag: p.tag }, { t: 'No: it should be ' + p.claim.split(' = ')[1].replace(/^[\d.]+/, function (x) { return String(r6(+x * 10)); }), tag: 'slip' }];
    if (opts[2].t === opts[0].t) opts.pop();
    var steps = ['The mistake: ' + p.why + '.', 'So it should be ' + p.fix + '.'];
    return choiceQ({ key: p.k, kind: 'mistake-' + p.tag, level: lv, text: text, opts: opts, steps: steps, data: { tag: p.tag, claim: p.claim, fix: p.fix, key: p.key } }, R);
  }
  function boardMistake(q, R) {
    var tag = q.data && q.data.tag;
    if (tag === 'decimal-time' || tag === 'wrong-factor' && q.data.key === 'h-min') return boardTime({ level: 1, data: {} }, R);
    if (tag === 'mixed-place') return boardMixed({ level: 1, data: { key: 'm-cm' } }, R);
    if (tag === 'annex-zeros') return boardDec({ level: 1, data: {} }, R);
    if (tag === 'no-convert') return boardStories({ level: 1, data: {} }, R);
    var key = pick(['kg-g', 'm-cm', 'L-mL'], R), pr = P[key], f = pr.f, n = pick([3, 4], R), max = n + 0.4;
    return { title: 'Find the mistake', steps: [
      { say: 'Sami writes ' + n * f + ' ' + pr.small + ' = ' + n * f * f + ' ' + pr.big + '. Is the answer the right size?', ink: [T(300, 50, 'Sami: ' + n * f + ' ' + pr.small + ' = ' + n * f * f + ' ' + pr.big, 'lab')] },
      { say: UW[pr.big][1] + ' are the bigger unit, so there should be fewer of them, not more. Sami multiplied instead of dividing.', ink: [cross(150, 40, 450, 40), T(300, 296, 'bigger unit → fewer of them', 'small')] },
      { say: 'On the line, ' + n * f + ' ' + pr.small + ' sits under ' + n + ' ' + pr.big + '.', ink: lineStart(key, max).concat(tick(xOf(n, max), YT, YB, '?', n * f), [A(xOf(n, max), YT - 17, n)]) },
      { say: 'So ' + n * f + ' ÷ ' + f + ' = ' + n + ' ' + pr.big + '.', ink: [T(300, 332, n * f + ' ' + pr.small + ' ÷ ' + f + ' = ' + n + ' ' + pr.big, 'lab good')] }] };
  }

  /* ---------- registry: generator, whiteboard and audit for each skill ---------- */
  var GEN = { size: genSize, facts: genFacts, down: genWhole('down'), up: genWhole('up'), dec: genDec, mixed: genMixed, time: genTime, stories: genStories, mistake: genMistake };
  var BOARD = { size: boardSize, facts: boardFacts, down: boardWhole('down'), up: boardWhole('up'), dec: boardDec, mixed: boardMixed, time: boardTime, stories: boardStories, mistake: boardMistake };
  function skillOf(q) { var k = q.kind || ''; return /^size/.test(k) ? 'size' : /^facts/.test(k) ? 'facts' : /^down/.test(k) ? 'down' : /^up/.test(k) ? 'up' : /^dec/.test(k) ? 'dec' : /^mixed/.test(k) ? 'mixed' : /^time/.test(k) ? 'time' : /^story/.test(k) ? 'stories' : 'mistake'; }
  // a generator may return null when its random numbers do not fit; try again
  Object.keys(GEN).forEach(function (k) { var g = GEN[k]; GEN[k] = function (score, R, recent) { for (var i = 0; i < 40; i++) { var q = g(score, R, recent); if (q) return q; } throw new Error('g5-convert: no question for ' + k); }; });
  // re-derive every answer from the question's own numbers, independently of how it was built
  function audit(q) {
    var d = q.data || {}, s = skillOf(q);
    if (q.input === 'choice') {
      if (!(q.ans >= 0)) return 'no right choice';
      var right = q.choices[q.ans];
      if (q.kind === 'size-way') return right === (d.dir === 'down' ? 'Bigger' : 'Smaller') ? '' : 'bigger/smaller keyed wrong';
      if (q.kind === 'size-compare') { var f = P[d.key].f; return right.indexOf(d.a * f > d.bv ? P[d.key].big : P[d.key].small) > 0 ? '' : 'compare keyed wrong'; }
      if (q.kind === 'size-order') { var f2 = P[d.key].f, mx = Math.max(d.a * f2, d.bv, d.cv); return right === (mx === d.a * f2 ? M(d.a, P[d.key].big) : M(mx, P[d.key].small)) ? '' : 'order keyed wrong'; }
      if (q.kind === 'facts-pick') return right === M(P[d.key].f, P[d.key].small) ? '' : 'fact keyed wrong';
      if (q.kind === 'facts-two') return right === '100 000 cm' ? '' : 'km to cm keyed wrong';
      if (q.kind === 'dec-small') return Math.abs(parseFloat(right) - d.v / P[d.key].f) < 1e-9 && / (km|m|kg|L)$/.test(right) ? '' : 'small decimal keyed wrong';
      if (q.kind === 'mixed-back') { var mm = right.match(/^(\d+) \S+ (\d+) \S+$/); return mm && +mm[1] * P[d.key].f + +mm[2] === d.all && +mm[2] < P[d.key].f ? '' : 'mixed units keyed wrong'; }
      if (q.kind === 'time-back') { var tm = right.match(/^(\d+) h (\d+) min$/); return tm && +tm[1] * 60 + +tm[2] === d.tot && +tm[2] < 60 ? '' : 'hours and minutes keyed wrong'; }
      if (s === 'mistake') return right === 'No: it should be ' + d.fix && q.choices.indexOf('Yes, that is right') >= 0 ? '' : 'mistake keyed wrong';
      return '';
    }
    if (!Number.isInteger(q.ans)) return 'not a whole-number dial answer';
    if (!d.calc || Math.abs(evalCalc(d.calc) - q.ans) > 1e-9) return 'answer ' + q.ans + ' but its working gives ' + (d.calc ? evalCalc(d.calc) : '?');
    var sc = Math.pow(10, d.dp || 0), pr = P[d.key];
    // the conversion again, from the unit facts alone
    if (pr && (s === 'down' || s === 'up' || s === 'dec')) { var want = d.dir === 'down' ? d.v * pr.f : d.v / pr.f; if (Math.abs(q.ans / sc - want) > 1e-9) return 'conversion ' + d.v + ' gives ' + want + ', keyed ' + q.ans / sc; }
    if (pr && s === 'mixed' && d.mode !== 'add') { var w2 = d.mode === 'dec' ? (d.a * 100 + d.b) / 100 : d.a * pr.f + d.b; if (Math.abs(q.ans / sc - w2) > 1e-9) return 'mixed units keyed wrong'; }
    if (q.level === 3 && q.fig && (s === 'down' || s === 'up')) return 'level 3 should be numbers only';
    return '';
  }
  function boardAudit(B) { return B.steps.length >= 3 ? '' : 'too few steps'; }
  function skill(id, name) {
    G23Practice.register({ id: id, make: function (score, R, recent) { return GEN[name](score, R, recent); }, board: function (q, R) { return BOARD[name](q, R); }, audit: audit, boardAudit: boardAudit });
  }
  window.G23Conv = { GEN: GEN, BOARD: BOARD, skill: skill, skillOf: skillOf, audit: audit, boardAudit: boardAudit, level: level, ri: ri, pick: pick };
})();
