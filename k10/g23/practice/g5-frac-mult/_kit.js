/* Shared kit for the g5-frac-mult Practice to 100 skills (g23/practice/g5-frac-mult/*.js): fractions, the lesson's
   misconception tags (mult-makes-bigger, whole-times-both, whole-times-denominator, cross-multiply,
   common-denominator-first, of-as-add, plus slip) with tips, one question maker per skill (the mixed review draws on all
   of them), pictures from the lesson's tool (G23Fig.fmult, built in the browser only) and whiteboard sketches: the
   groups laid end to end on a number line, the bar cut into equal parts, the square folded one way and then the other,
   the two scaling bars, and an incorrect example to critique. Visual and symbols are drawn together; the "how many
   parts?" steps fade into questions as the score grows.
   Levels follow MANIPULATIVES-RESEARCH.md (Grade 5 multiplying fractions): L1 model shown and linked (0-39), L2 model
   after a miss only (40-79), L3 symbols, a reason or a context (80-100); the mixed review interleaves with Grade 5
   addition. Fractions in equations and choices use the stacked markup (q.eq, q.choicesHtml); q.text and q.choices stay
   plain for the voice and screen readers. Exposed as window.G23G5FM. Our own questions: no IXL or textbook wording. */
// stacked fractions: g23/practice.js draws 3/4 and 2 1/2 stacked in every question of this module (choices stay plain text)
if (window.G23Practice) { G23Practice.autoFracMods = G23Practice.autoFracMods || {}; G23Practice.autoFracMods['g5-frac-mult'] = true; }
(function () {
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function lcm(a, b) { return a / gcd(a, b) * b; }
  function fresh(gen, R, recent) { for (var g = 0; g < 120; g++) { var p = gen(R); if (p && recent.indexOf(p.key) < 0) return p; } for (var h = 0; h < 50; h++) { var q = gen(R); if (q) return q; } return null; }
  function proper(d, R) { for (var g = 0; g < 40; g++) { var n = ri(1, d - 1, R); if (gcd(n, d) === 1) return n; } return 1; }
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function words(n) { if (n >= 100) return String(n); var r = n % 100; return r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : ''); }
  var ORD = ['', 'whole', 'half', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'];
  function ord1(d) { if (ORD[d]) return ORD[d]; if (d < 20) return words(d) + 'th'; if (d % 10 === 0) return words(d).replace(/y$/, 'ieth'); return TENS[Math.floor(d / 10)] + '-' + (d % 10 === 1 ? 'first' : d % 10 === 2 ? 'second' : ORD[d % 10]); }
  function ords(d) { return d === 2 ? 'halves' : ord1(d) + 's'; }
  function fw(n, d) { return d === 1 ? words(n) : words(n) + ' ' + (n === 1 ? ord1(d) : ords(d)); }
  // what the browser voice reads: fractions and symbols in words
  function spk(t) {
    return String(t).replace(/(\d+) \?\/(\d+)/g, function (m, w, d) { return words(+w) + ' and how many ' + ords(+d); })
      .replace(/\? (\d+)\/(\d+)/g, function (m, n, d) { return 'what number and ' + fw(+n, +d); })
      .replace(/(\d+) (\d+)\/(\d+)/g, function (m, w, n, d) { return words(+w) + ' and ' + fw(+n, +d); })
      .replace(/\?\/(\d+)/g, function (m, d) { return 'how many ' + ords(+d); })
      .replace(/(\d+)\/\?/g, function (m, n) { return words(+n) + ' over what number'; })
      .replace(/(\d+)\/(\d+)/g, function (m, n, d) { return fw(+n, +d); })
      .replace(/ × /g, ' times ').replace(/ \+ /g, ' plus ').replace(/ = \?/g, ' equals what').replace(/ = /g, ' equals ')
      .replace(/ km\b/g, ' kilometres').replace(/ kg\b/g, ' kilograms').replace(/ m\b/g, ' metres').replace(/ L\b/g, ' litres')
      .replace(/(^|[.!?] )([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); });
  }
  function fr(n, d) { return '<span class="fr-frac"><b>' + n + '</b><i>' + d + '</i></span>'; }
  // a value as text and as stacked html: [n, d] (d 1 is a whole number) or { w, n, d } (a mixed number)
  function txt(v) { if (v.w != null) return v.w + ' ' + v.n + '/' + v.d; return v[1] === 1 ? String(v[0]) : v[0] + '/' + v[1]; }
  function htm(v) { if (v.w != null) return '<span class="fm-mix"><span class="fm-w">' + v.w + '</span>' + fr(v.n, v.d) + '</span>'; return v[1] === 1 ? '<span class="fm-w">' + v[0] + '</span>' : fr(v[0], v[1]); }
  function num(v) { return v.w != null ? v.w + v.n / v.d : v[0] / v[1]; }
  function mixedTxt(n, d) { return n % d === 0 ? String(n / d) : n > d ? Math.floor(n / d) + ' ' + (n % d) + '/' + d : n + '/' + d; }
  // a picture from the lesson's tool (built in the browser only; the checker never calls node())
  function fig(o) { return { node: function () { var d = document.createElement('div'); d.className = 'g5fm-fig'; d.style.cssText = 'width:100%;max-width:520px;margin:0 auto'; d.innerHTML = window.G23Fig && G23Fig.fmult ? G23Fig.fmult(o) : ''; return d; } }; }
  function areaF(a, b, c, d, eq, more) { var o = { a: a, b: b, c: c, d: d, eq: eq || false, size: 150 }; for (var k in more || {}) o[k] = more[k]; return fig(o); }
  function grpF(n, a, b, eq) { return fig({ mode: 'bar', view: 'groups', n: n, a: a, b: b, eq: eq || false }); }
  function ofF(a, b, N, eq, shaded) { return fig({ mode: 'bar', view: 'of', n: N, a: a, b: b, eq: eq || false, shaded: shaded }); }
  function scaleF(a, b, N, eq) { return fig({ mode: 'scale', n: N, a: a, b: b, eq: eq || false }); }

  /* ---------- misconceptions: tips ---------- */
  function tip(tag, q) {
    var p = q.p || {};
    return {
      'mult-makes-bigger': 'Multiplying does not always make bigger. Times a fraction less than 1 takes only part, so the product is less.',
      'whole-times-both': 'The pieces stay the same size: ' + (p.n || 3) + ' groups of ' + (p.a || 2) + '/' + (p.b || 5) + ' is ' + ((p.n || 3) * (p.a || 2)) + '/' + (p.b || 5) + '. Multiplying the bottom too only renames one group.',
      'whole-times-denominator': 'More groups means more pieces, not smaller pieces. Multiply the top (how many pieces); the bottom (their size) stays.',
      'cross-multiply': 'Do not cross over. Multiply top × top and bottom × bottom' + (p.d ? ': the folded square has ' + p.b + ' × ' + p.d + ' parts, ' + p.a + ' × ' + p.c + ' in the overlap.' : '.'),
      'common-denominator-first': 'A common denominator is for adding. To multiply, just multiply the tops and multiply the bottoms.',
      'of-as-add': '"Of" means times, not plus. ' + (p.a || 2) + '/' + (p.b || 3) + ' of something is less than the whole thing when the fraction is less than 1.',
      'slip': q.slipTip || 'Close! Picture the groups, the bar or the folded square, then check each step.'
    }[tag] || '';
  }

  /* ---------- question builders ---------- */
  // a dial question. o: { p, ans, text, eq, wrongs (value -> tag), more (fn(v) -> tag or null), slipTip, steps, efig, fig, kind, level, key }
  function dialQ(o) {
    var q = { p: o.p, ans: o.ans, kind: o.kind, level: o.level, key: o.key, places: ['t', 'o'], tools: [], text: o.text, say: spk(o.say || o.text), eq: o.eq || null, D: o.D, ask: o.ask, slipTip: o.slipTip };
    var wr = o.wrongs || {}; delete wr[q.ans];
    q.check = function (v) { return v === q.ans; };
    q.detect = function (v) { if (v === q.ans) return null; return wr[v] || (o.more && o.more(v)) || 'slip'; };
    q.tip = function (tag) { return tip(tag, q); };
    q.explain = { steps: o.steps };
    if (o.efig) q.explain.fig = o.efig;
    if (o.fig) q.fig = o.fig;
    return q;
  }
  // choices: opts [{ v (value) or t (text), h (html), ok, tag }]
  function choiceQ(q, opts, R, keep) {
    if (!keep) opts = shuffle(opts, R);
    q.input = 'choice'; q.tools = q.tools || [];
    q.choices = opts.map(function (o) { return o.t != null ? o.t : txt(o.v); });
    if (opts.some(function (o) { return o.v || o.h; })) q.choicesHtml = opts.map(function (o) { return o.h || (o.v ? htm(o.v) : o.t); });
    q.vals = opts.map(function (o) { return o.v ? num(o.v) : null; });
    q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true);
    q.check = function (i) { return i === q.ans; };
    q.detect = function (i) { return opts[i] && !opts[i].ok ? opts[i].tag || 'slip' : null; };
    q.tip = function (tag) { return tip(tag, q); };
    return q;
  }
  function X(a, b) { return a + ' × ' + b; }

  /* ---------- pairs ---------- */
  function frac(R, dens) { var d = pick(dens, R); return { a: proper(d, R), b: d }; }

  /* ---------- skill makers ---------- */
  var M = {};
  // 1. a whole number times a fraction (groups)
  M.groups = function (score, R, recent) {
    var level = score < 40 ? 1 : score < 80 ? 2 : 3;
    var p = fresh(function (R) {
      var f = frac(R, level === 1 ? [3, 4, 5, 6, 8] : level === 2 ? [2, 3, 4, 5, 6, 8, 10] : [3, 4, 5, 6, 7, 8, 9, 10, 12]), n = level === 3 ? ri(4, 9, R) : ri(2, level === 1 ? 5 : 8, R);
      var form = level === 1 ? 'num' : level === 2 ? pick(['num', 'num', 'whole', 'choice'], R) : pick(['mixw', 'choice', 'num'], R);
      if (form === 'whole') { var k = f.b / gcd(f.a, f.b); n = k * ri(1, Math.max(1, Math.floor(9 / k)), R); if (n < 2 || n > 12) return null; }
      if (form === 'mixw' && (n * f.a <= f.b || (n * f.a) % f.b === 0)) return null;
      if (n * f.a > 99) return null;
      return { n: n, a: f.a, b: f.b, form: form, key: 'g' + n + 'x' + f.a + '/' + f.b + form };
    }, R, recent);
    return groupsQ(p.n, p.a, p.b, p.form, level, p.key, R);
  };
  function groupsQ(n, a, b, form, level, key, R) {
    var N = n * a, P = { type: 'groups', n: n, a: a, b: b }, cap = X(n, a + '/' + b);
    var steps = [cap + ' means ' + n + ' groups of ' + a + '/' + b + '.', 'The pieces stay ' + ords(b) + ': ' + n + ' × ' + a + ' = ' + N + ', so ' + N + '/' + b + (N >= b ? ' = ' + mixedTxt(N, b) : '') + '.'];
    var efig = grpF(n, a, b, true), wr = {};
    if (form === 'choice') {
      var q = { p: P, kind: 'groups-choice', level: level, key: key, text: 'What is ' + cap + '?', eq: [n, '×', fr(a, b), '=', '?'] }; q.say = spk(q.text);
      choiceQ(q, [{ v: [N, b], ok: true }, { v: [N, n * b], tag: 'whole-times-both' }, { v: [a, n * b], tag: 'whole-times-denominator' }], R);
      q.explain = { steps: steps, fig: efig }; return q;
    }
    if (form === 'whole') return dialQ({ p: P, ans: N / b, ask: 'whole', kind: 'groups-whole', level: level, key: key, text: 'Find the product: ' + cap + ' = ? (a whole number)', eq: [n, '×', fr(a, b), '=', '?'], wrongs: (wr[N] = 'slip', wr), slipTip: N + '/' + b + ' is ' + N + ' ÷ ' + b + ' = ' + N / b + ' wholes.', steps: steps, efig: efig });
    if (form === 'mixw') return dialQ({ p: P, ans: Math.floor(N / b), ask: 'mixw', D: b, kind: 'groups-mixed', level: level, key: key, text: cap + ' = ' + N + '/' + b + ' = ? ' + (N % b) + '/' + b, eq: [n, '×', fr(a, b), '=', fr(N, b), '=', '<span class="fm-mix"><span class="fm-w">?</span>' + fr(N % b, b) + '</span>'], slipTip: 'How many groups of ' + b + ' are in ' + N + '? ' + b + ' × ' + Math.floor(N / b) + ' = ' + b * Math.floor(N / b) + '.', steps: steps, efig: efig });
    wr[a] = 'whole-times-denominator'; wr[n + a] = 'slip';
    return dialQ({ p: P, ans: N, ask: 'num', D: b, kind: 'groups-num', level: level, key: key, text: 'Find the missing number: ' + cap + ' = ?/' + b, eq: [n, '×', fr(a, b), '=', fr('?', b)], wrongs: wr, steps: steps, efig: efig, fig: level === 1 ? grpF(n, a, b, false) : null });
  }
  // 2. a fraction of a whole number (bar model)
  M.of = function (score, R, recent) {
    var level = score < 40 ? 1 : score < 80 ? 2 : 3;
    var p = fresh(function (R) {
      var b = pick(level === 1 ? [2, 3, 4, 5, 6] : [3, 4, 5, 6, 8, 10], R), a = proper(b, R);
      if (level === 3 && R() < 0.65) { var N3 = ri(2, 9, R); if (N3 % b === 0 || a * N3 > 99) return null; return { a: a, b: b, N: N3, form: R() < 0.55 ? 'num' : 'choice', key: 'o' + a + '/' + b + 'of' + N3 }; }
      var k = ri(2, level === 1 ? 6 : 10, R), N = b * k; if (N > 99 || a * k > 99) return null;
      return { a: a, b: b, N: N, form: 'whole', key: 'o' + a + '/' + b + 'of' + N };
    }, R, recent);
    return ofQ(p.a, p.b, p.N, p.form, level, p.key, R);
  };
  function ofQ(a, b, N, form, level, key, R) {
    var P = { type: 'of', a: a, b: b, n: N }, cap = a + '/' + b + ' of ' + N, efig = ofF(a, b, N, true);
    if (form === 'whole') {
      var each = N / b, wr = {}; wr[each] = 'slip';
      return dialQ({ p: P, ans: a * each, ask: 'whole', kind: 'of-whole', level: level, key: key, text: 'Find ' + cap + '.', eq: [fr(a, b), 'of', N, '=', '?'], wrongs: wr,
        more: function (v) { return v > N ? 'mult-makes-bigger' : null; }, slipTip: 'One part is ' + N + ' ÷ ' + b + ' = ' + each + '. Take ' + a + ' parts: ' + a + ' × ' + each + '.',
        steps: ['Cut ' + N + ' into ' + b + ' equal parts: each part is ' + N + ' ÷ ' + b + ' = ' + each + '.', 'Take ' + a + ' parts: ' + a + ' × ' + each + ' = ' + a * each + '.', a + '/' + b + ' is less than 1, so the answer is less than ' + N + '.'], efig: efig, fig: level === 1 ? ofF(a, b, N, false, 0) : null });
    }
    var steps = ['Cut ' + N + ' into ' + b + ' equal parts: each part is ' + N + '/' + b + '.', 'Take ' + a + ' parts: ' + a + ' × ' + N + '/' + b + ' = ' + a * N + '/' + b + (a * N > b ? ' = ' + mixedTxt(a * N, b) : '') + '.', 'It is the same as ' + N + ' × ' + a + '/' + b + '.'];
    if (form === 'choice') {
      var q = { p: P, kind: 'of-choice', level: level, key: key, text: 'What is ' + cap + '?', eq: [fr(a, b), 'of', N, '=', '?'] }; q.say = spk(q.text);
      choiceQ(q, [{ v: [a * N, b], ok: true }, { v: [a * N, b * N], tag: 'whole-times-both' }, { v: { w: N, n: a, d: b }, tag: 'of-as-add' }], R);
      q.explain = { steps: steps, fig: efig }; return q;
    }
    var w2 = {}; w2[a] = 'whole-times-denominator'; w2[N + a] = 'of-as-add';
    return dialQ({ p: P, ans: a * N, ask: 'num', D: b, kind: 'of-num', level: level, key: key, text: 'Find the missing number: ' + cap + ' = ?/' + b, eq: [fr(a, b), 'of', N, '=', fr('?', b)], wrongs: w2, steps: steps, efig: efig });
  }
  // 3. read the area model
  M.area = function (score, R, recent) {
    var level = score < 40 ? 1 : score < 80 ? 2 : 3;
    var p = fresh(function (R) {
      var f = frac(R, [2, 3, 4, 5, 6]), g = frac(R, [2, 3, 4, 5, 6]);
      if (level === 2 && R() < 0.6 && lcm(f.b, g.b) === f.b * g.b && f.b !== g.b) { g = frac(R, [f.b * 1 === 2 ? 4 : f.b, 4, 6]); }
      return { a: f.a, b: f.b, c: g.a, d: g.b, key: 'ar' + f.a + '/' + f.b + 'x' + g.a + '/' + g.b + ':' + level };
    }, R, recent);
    return areaQ(p.a, p.b, p.c, p.d, level === 1 ? 'num' : level === 2 ? 'den' : 'choice', level, p.key, R);
  };
  function areaQ(a, b, c, d, form, level, key, R) {
    var P = { type: 'ff', a: a, b: b, c: c, d: d }, cap = X(a + '/' + b, c + '/' + d), pic = areaF(a, b, c, d, false), efig = areaF(a, b, c, d, false, { numbers: true, size: 120 });
    var steps = [b + ' columns × ' + d + ' rows = ' + b * d + ' small parts.', 'The overlap is ' + a + ' × ' + c + ' = ' + a * c + (a * c === 1 ? ' part.' : ' parts.'), cap + ' = ' + a * c + '/' + b * d + '.'];
    if (form === 'choice') {
      var q = { p: P, kind: 'area-choice', level: level, key: key, text: 'Which multiplication does the folded square show?', fig: pic };
      q.say = spk(q.text);
      choiceQ(q, [{ t: cap + ' = ' + a * c + '/' + b * d, h: fr(a, b) + ' × ' + fr(c, d) + ' = ' + fr(a * c, b * d), ok: true }, { t: cap + ' = ' + a * d + '/' + b * c, h: fr(a, b) + ' × ' + fr(c, d) + ' = ' + fr(a * d, b * c), tag: 'cross-multiply' },
        { t: a + '/' + b + ' + ' + c + '/' + d + ' = ' + (a + c) + '/' + (b + d), h: fr(a, b) + ' + ' + fr(c, d) + ' = ' + fr(a + c, b + d), tag: 'of-as-add' }], R);
      q.explain = { steps: steps, fig: efig }; return q;
    }
    if (form === 'den') {
      var wr = {}; wr[b * c] = 'cross-multiply'; if (lcm(b, d) !== b * d) wr[lcm(b, d)] = 'common-denominator-first'; wr[b + d] = 'slip';
      return dialQ({ p: P, ans: b * d, ask: 'den', kind: 'area-den', level: level, key: key, text: 'How many small parts make the whole square? ' + cap + ' = ' + a * c + '/?', eq: [fr(a, b), '×', fr(c, d), '=', fr(a * c, '?')], wrongs: wr,
        slipTip: 'Every one of the ' + b + ' columns is cut into ' + d + ' rows: ' + b + ' × ' + d + '.', steps: steps, efig: efig, fig: pic });
    }
    var w2 = {}; w2[a * d] = 'cross-multiply'; w2[a + c] = 'slip';
    return dialQ({ p: P, ans: a * c, ask: 'num', D: b * d, kind: 'area-num', level: level, key: key, text: 'How many small parts are shaded twice? ' + cap + ' = ?/' + b * d, eq: [fr(a, b), '×', fr(c, d), '=', fr('?', b * d)], wrongs: w2,
      slipTip: 'Count the green parts: ' + a + ' columns and ' + c + ' rows overlap.', steps: steps, efig: efig, fig: pic });
  }
  // 4. fraction × fraction with symbols
  function cdNum(a, b, c, d) { var L = lcm(b, d); return (a * L / b) * (c * L / d); }
  M.fracfrac = function (score, R, recent) {
    var level = score < 40 ? 1 : score < 80 ? 2 : 3;
    var p = fresh(function (R) {
      var f = frac(R, level === 1 ? [2, 3, 4, 5] : [2, 3, 4, 5, 6, 7, 8]), g = frac(R, level === 1 ? [2, 3, 4, 5] : [2, 3, 4, 5, 6, 8, 9, 10]);
      if (f.b * g.b > 99) return null;
      var form = level === 1 ? 'num' : level === 2 ? pick(['num', 'den'], R) : pick(['choice', 'choice', 'den'], R);
      if (form === 'choice' && (f.b === g.b || (f.a * g.b === cdNum(f.a, f.b, g.a, g.b) && f.b * g.a === lcm(f.b, g.b)))) return null;
      return { a: f.a, b: f.b, c: g.a, d: g.b, form: form, key: 'ff' + f.a + '/' + f.b + 'x' + g.a + '/' + g.b + form };
    }, R, recent);
    return ffQ(p.a, p.b, p.c, p.d, p.form, level, p.key, R);
  };
  function ffQ(a, b, c, d, form, level, key, R) {
    var P = { type: 'ff', a: a, b: b, c: c, d: d }, cap = X(a + '/' + b, c + '/' + d), L = lcm(b, d), efig = areaF(a, b, c, d, false, { size: 120 });
    var steps = ['Multiply the tops: ' + a + ' × ' + c + ' = ' + a * c + '.', 'Multiply the bottoms: ' + b + ' × ' + d + ' = ' + b * d + '.', cap + ' = ' + a * c + '/' + b * d + '. No common denominator is needed.'];
    if (form === 'choice') {
      var q = { p: P, kind: 'ff-choice', level: level, key: key, text: 'What is ' + cap + '?', eq: [fr(a, b), '×', fr(c, d), '=', '?'] }; q.say = spk(q.text);
      choiceQ(q, [{ v: [a * c, b * d], ok: true }, { v: [a * d, b * c], tag: 'cross-multiply' }, { v: [cdNum(a, b, c, d), L], tag: 'common-denominator-first' }], R);
      q.explain = { steps: steps, fig: efig }; return q;
    }
    if (form === 'den') {
      var wr = {}; wr[b * c] = 'cross-multiply'; if (L !== b * d) wr[L] = 'common-denominator-first'; wr[b + d] = 'slip';
      return dialQ({ p: P, ans: b * d, ask: 'den', kind: 'ff-den', level: level, key: key, text: 'Find the missing number: ' + cap + ' = ' + a * c + '/?', eq: [fr(a, b), '×', fr(c, d), '=', fr(a * c, '?')], wrongs: wr, steps: steps, efig: efig });
    }
    var w2 = {}; w2[a * d] = 'cross-multiply'; w2[cdNum(a, b, c, d)] = 'common-denominator-first'; w2[a + c] = 'slip';
    return dialQ({ p: P, ans: a * c, ask: 'num', D: b * d, kind: 'ff-num', level: level, key: key, text: 'Find the missing number: ' + cap + ' = ?/' + b * d, eq: [fr(a, b), '×', fr(c, d), '=', fr('?', b * d)], wrongs: w2, steps: steps, efig: efig, fig: level === 1 ? areaF(a, b, c, d, false) : null });
  }
  // 5. scaling: less, equal or more, without computing
  var CMP = ['Less than', 'Equal to', 'More than'];
  M.scale = function (score, R, recent) {
    var level = score < 40 ? 1 : score < 80 ? 2 : 3;
    var p = fresh(function (R) {
      var b = pick([2, 3, 4, 5, 6, 8], R), r = R(), a = level === 1 ? (r < 0.6 ? ri(1, b - 1, R) : ri(b + 1, 2 * b - 1, R)) : r < 0.45 ? ri(1, b - 1, R) : r < 0.6 ? b : ri(b + 1, 2 * b + 1, R);
      var N = b * ri(2, 6, R), form = level === 3 ? pick(['pair', 'frac', 'one'], R) : 'one';
      return { a: a, b: b, N: N, form: form, key: 's' + a + '/' + b + 'x' + N + form };
    }, R, recent);
    var a = p.a, b = p.b, N = p.N, q;
    if (p.form === 'pair') { // which product is greater?
      var lo = ri(1, b - 1, R), hi = ri(b + 1, 2 * b, R);
      q = { p: { type: 'scale-pair', a: lo, b: b, c: hi, n: N }, kind: 'scale-pair', level: level, key: p.key, text: 'Without working them out: which product is greater, ' + lo + '/' + b + ' × ' + N + ' or ' + hi + '/' + b + ' × ' + N + '?' }; q.say = spk(q.text);
      choiceQ(q, [{ t: hi + '/' + b + ' × ' + N, h: fr(hi, b) + ' × ' + N, ok: true }, { t: lo + '/' + b + ' × ' + N, h: fr(lo, b) + ' × ' + N, tag: 'mult-makes-bigger' }, { t: 'They are equal', tag: 'slip' }], R, true);
      q.slipTip = 'Compare each factor with 1: ' + lo + '/' + b + ' is less than 1, ' + hi + '/' + b + ' is more.';
      q.explain = { steps: [lo + '/' + b + ' is less than 1, so ' + lo + '/' + b + ' × ' + N + ' is less than ' + N + '.', hi + '/' + b + ' is more than 1, so ' + hi + '/' + b + ' × ' + N + ' is more than ' + N + '.'], fig: scaleF(hi, b, N, false) };
      return q;
    }
    if (p.form === 'frac' && a !== b) { // a fraction × a fraction against one factor
      var c = proper(pick([3, 4, 5, 6], R), R), d0 = 0; d0 = pick([3, 4, 5, 6].filter(function (x) { return x > c; }), R);
      var less = a < b;
      q = { p: { type: 'scale-frac', a: a, b: b, c: c, d: d0 }, kind: 'scale-frac', level: level, key: p.key, text: 'Without multiplying: is ' + a + '/' + b + ' × ' + c + '/' + d0 + ' less than or more than ' + c + '/' + d0 + '?', eq: [fr(a, b), '×', fr(c, d0), '○', fr(c, d0)] }; q.say = spk(q.text);
      choiceQ(q, [{ t: 'Less than ' + c + '/' + d0, ok: less, tag: less ? null : 'slip' }, { t: 'More than ' + c + '/' + d0, ok: !less, tag: less ? 'mult-makes-bigger' : null }], R, true);
      q.slipTip = a + '/' + b + ' is more than 1, so the product is more than ' + c + '/' + d0 + '.';
      q.explain = { steps: [a + '/' + b + ' is ' + (less ? 'less' : 'more') + ' than 1.', 'So ' + a + '/' + b + ' × ' + c + '/' + d0 + ' is ' + (less ? 'less' : 'more') + ' than ' + c + '/' + d0 + '.'] };
      return q;
    }
    var ans = a < b ? 0 : a === b ? 1 : 2;
    q = { p: { type: 'scale', a: a, b: b, n: N }, kind: 'scale-one', level: level, key: p.key, text: 'Do not work it out. Is ' + a + '/' + b + ' × ' + N + ' less than, equal to or more than ' + N + '?', eq: [fr(a, b), '×', N, '○', N] }; q.say = spk(q.text);
    choiceQ(q, CMP.map(function (t, i) { return { t: t + ' ' + N, ok: i === ans, tag: i === ans ? null : a < b && i === 2 ? 'mult-makes-bigger' : 'slip' }; }), R, true);
    q.slipTip = 'Compare ' + a + '/' + b + ' with 1: ' + (a < b ? 'less than 1 gives less.' : a === b ? 'it is 1, so the product is the same.' : 'more than 1 gives more.');
    q.explain = { steps: ['Compare the factor with 1: ' + a + '/' + b + ' is ' + (a < b ? 'less than' : a === b ? 'equal to' : 'more than') + ' 1.', 'So ' + a + '/' + b + ' × ' + N + ' is ' + CMP[ans].toLowerCase() + ' ' + N + ' (it is ' + mixedTxt(a * N, b) + ').'], fig: scaleF(a, b, N, false) };
    if (level === 1) q.fig = scaleF(a, b, N, false);
    return q;
  };
  // 6. find the mistake
  var MIST = ['both', 'den', 'cross', 'common', 'bigger', 'ofadd'];
  var NAMES = ['Sam', 'Lina', 'Omar', 'Noura', 'Faisal', 'Aiko', 'Mateo', 'Priya', 'Yusuf', 'Hana', 'Daniel', 'Reem'];
  M.mistake = function (score, R, recent) {
    var level = score < 40 ? 1 : score < 80 ? 2 : 3;
    var p = fresh(function (R) {
      var type = pick(MIST, R), f = frac(R, [3, 4, 5, 6]), g = frac(R, [3, 4, 5, 7]), n = ri(2, 5, R), N = f.b * ri(2, 5, R);
      if ((type === 'cross' || type === 'common') && f.b === g.b) return null;
      var right = level === 1 && R() < 0.25;
      return { type: type, a: f.a, b: f.b, c: g.a, d: g.b, n: n, N: N, right: right, who: pick(NAMES, R), key: 'm' + type + f.a + '/' + f.b + g.a + '/' + g.b + n + N + (right ? 'r' : '') + level };
    }, R, recent);
    return mistakeQ(p, level, R);
  };
  function mistakeInfo(p) { // the claim, the truth and what went wrong, per kind of mistake
    var a = p.a, b = p.b, c = p.c, d = p.d, n = p.n, N = p.N, L = lcm(b, d);
    var i = {
      both: { tag: 'whole-times-both', expr: n + ' × ' + a + '/' + b, wrong: [n * a, n * b], right: [n * a, b], P: { type: 'groups', n: n, a: a, b: b }, why: 'The pieces stay ' + ords(b) + '; only the number of pieces changes', fig: grpF(n, a, b, false) },
      den: { tag: 'whole-times-denominator', expr: n + ' × ' + a + '/' + b, wrong: [a, n * b], right: [n * a, b], P: { type: 'groups', n: n, a: a, b: b }, why: 'More groups means more pieces, not smaller ones', fig: grpF(n, a, b, false) },
      cross: { tag: 'cross-multiply', expr: a + '/' + b + ' × ' + c + '/' + d, wrong: [a * d, b * c], right: [a * c, b * d], P: { type: 'ff', a: a, b: b, c: c, d: d }, why: 'Multiply top × top and bottom × bottom, do not cross', fig: areaF(a, b, c, d, false, { size: 120 }) },
      common: { tag: 'common-denominator-first', expr: a + '/' + b + ' × ' + c + '/' + d, wrong: [cdNum(a, b, c, d), L], right: [a * c, b * d], P: { type: 'ff', a: a, b: b, c: c, d: d }, why: 'A common denominator is for adding, not multiplying', fig: areaF(a, b, c, d, false, { size: 120 }) },
      bigger: { tag: 'mult-makes-bigger', expr: a + '/' + b + ' × ' + N, wrong: null, right: [a * N, b], P: { type: 'scale', a: a, b: b, n: N }, why: a + '/' + b + ' is less than 1, so the product is less than ' + N, fig: scaleF(a, b, N, false) },
      ofadd: { tag: 'of-as-add', expr: a + '/' + b + ' of ' + N, wrong: { w: N, n: a, d: b }, right: [a * N / b, 1], P: { type: 'of', a: a, b: b, n: N }, why: '"Of" means times: cut ' + N + ' into ' + b + ' parts and take ' + a, fig: ofF(a, b, N, false) }
    }[p.type];
    return i;
  }
  function mistakeQ(p, level, R) {
    var I = mistakeInfo(p), who = p.who, q = { p: I.P, kind: 'mistake-' + p.type, level: level, key: p.key, tools: [] };
    var claim = p.type === 'bigger' ? who + ' says ' + I.expr + ' is more than ' + p.N + ', because multiplying makes bigger.' : who + ' says ' + I.expr + ' = ' + txt(p.right ? I.right : I.wrong) + '.';
    var steps = [I.why + '.', I.expr + ' = ' + (I.right[1] === 1 ? I.right[0] : I.right[0] + '/' + I.right[1] + (I.right[0] >= I.right[1] ? ' = ' + mixedTxt(I.right[0], I.right[1]) : '')) + '.'];
    if (level === 1) {
      q.text = claim + ' Is that right?'; q.say = spk(q.text);
      var no = { both: ['multiply the bottom too', 'whole-times-both'], den: ['multiply the bottom too', 'whole-times-both'], cross: ['find a common denominator first', 'common-denominator-first'], common: ['find a common denominator first', 'common-denominator-first'], ofadd: ['it should be more than ' + p.N, 'mult-makes-bigger'] }[p.type];
      if (p.right && p.type !== 'bigger') choiceQ(q, [{ t: 'Yes, that is right', ok: true }, { t: 'No: ' + no[0], tag: no[1] }], R, true);
      else choiceQ(q, [{ t: 'No: ' + I.why.charAt(0).toLowerCase() + I.why.slice(1), ok: true }, { t: 'Yes, that is right', tag: I.tag }], R, true);
    } else if (level === 2 && p.type !== 'bigger') {
      q.text = claim + ' What is the right answer?'; q.say = spk(q.text);
      var others = { both: [a2(I.right), [I.wrong[0], I.wrong[1]], [p.a, p.n * p.b]], den: [a2(I.right), I.wrong, [p.n * p.a, p.n * p.b]], cross: [a2(I.right), I.wrong, [cdNum(p.a, p.b, p.c, p.d), lcm(p.b, p.d)]], common: [a2(I.right), I.wrong, [p.a * p.d, p.b * p.c]], ofadd: [a2(I.right), I.wrong, [p.a * p.N, p.b * p.N]] }[p.type];
      var tags = { both: ['whole-times-both', 'whole-times-denominator'], den: ['whole-times-denominator', 'whole-times-both'], cross: ['cross-multiply', 'common-denominator-first'], common: ['common-denominator-first', 'cross-multiply'], ofadd: ['of-as-add', 'whole-times-both'] }[p.type];
      choiceQ(q, [{ v: others[0], ok: true }, { v: others[1], tag: tags[0] }, { v: others[2], tag: tags[1] }], R);
    } else {
      q.text = claim + ' What went wrong?'; q.say = spk(q.text);
      var alt = { 'whole-times-both': 'Multiply the bottom by ' + p.n + ' too', 'common-denominator-first': 'Find a common denominator first', 'of-as-add': 'Add the numbers instead', 'mult-makes-bigger': 'Nothing: multiplying makes bigger', 'cross-multiply': 'Cross-multiply instead', 'whole-times-denominator': 'Multiply only the bottom' };
      var pool = ['whole-times-both', 'common-denominator-first', 'of-as-add', 'mult-makes-bigger', 'cross-multiply'].filter(function (t) { return t !== I.tag; });
      pool = shuffle(pool, R).slice(0, 2);
      choiceQ(q, [{ t: I.why, ok: true }].concat(pool.map(function (t) { return { t: alt[t], tag: t }; })), R);
    }
    q.explain = { steps: steps, fig: I.fig };
    return q;
  }
  function a2(v) { return [v[0], v[1]]; }
  // 7. word problems
  var GRP = [
    function (n, a, b) { return 'One batch of laban needs ' + a + '/' + b + ' L of milk. How much milk do ' + n + ' batches need?'; },
    function (n, a, b) { return 'Each lap of the AISR track is ' + a + '/' + b + ' km. Reem runs ' + n + ' laps. How far does she run?'; },
    function (n, a, b) { return 'A Riyadh Metro trip takes ' + a + '/' + b + ' of an hour. Yusuf makes ' + n + ' trips. How many hours is that?'; },
    function (n, a, b) { return 'Each box holds ' + a + '/' + b + ' kg of dates from Al-Qassim. How many kilograms are in ' + n + ' boxes?'; }
  ];
  var OF = [
    function (a, b, N) { return 'A class has ' + N + ' students. ' + a + '/' + b + ' of them walk to school. How many walk?'; },
    function (a, b, N) { return 'A farm in Ghana has ' + N + ' cocoa trees. ' + a + '/' + b + ' of them are new. How many are new?'; },
    function (a, b, N) { return 'A bakery in Lima made ' + N + ' rolls. It sold ' + a + '/' + b + ' of them by noon. How many did it sell?'; },
    function (a, b, N) { return 'Hana has ' + N + ' riyals. She spends ' + a + '/' + b + ' of them on a book. How much does the book cost?'; }
  ];
  var FF = [
    function (a, b, c, d) { return 'The AISR garden bed is ' + a + '/' + b + ' herbs. ' + c + '/' + d + ' of the herbs are mint. What fraction of the bed is mint?'; },
    function (a, b, c, d) { return 'A pan of kunafa is ' + a + '/' + b + ' full. Omar eats ' + c + '/' + d + ' of what is there. What fraction of a whole pan does he eat?'; },
    function (a, b, c, d) { return 'Mei walks ' + a + '/' + b + ' km to the park and runs ' + c + '/' + d + ' of that way. How many kilometres does she run?'; }
  ];
  M.stories = function (score, R, recent) {
    var level = score < 40 ? 1 : score < 80 ? 2 : 3;
    var p = fresh(function (R) {
      var kind = level === 1 ? pick(['grp', 'of'], R) : level === 2 ? pick(['grp', 'of', 'ff', 'ff'], R) : pick(['ff', 'of', 'grp', 'reason'], R), f = frac(R, [2, 3, 4, 5, 6, 8]), g = frac(R, [2, 3, 4, 5]);
      var n = ri(2, 6, R), N = f.b * ri(2, 6, R), t = Math.floor(R() * 4);
      if (kind === 'grp' && n * f.a > 99) return null;
      if (kind === 'ff' && f.b * g.b > 99) return null;
      return { kind: kind, a: f.a, b: f.b, c: g.a, d: g.b, n: n, N: N, t: t, key: 'st' + kind + f.a + '/' + f.b + g.a + '/' + g.b + n + N + t };
    }, R, recent);
    var a = p.a, b = p.b, q;
    if (p.kind === 'reason') {
      var big = R() < 0.5, fa = big ? b + proper(b, R) : a;
      q = { p: { type: 'scale', a: fa, b: b, n: p.N }, kind: 'story-reason', level: level, key: p.key, tools: [] };
      q.text = 'A photo is ' + p.N + ' cm wide. It is printed at ' + fa + '/' + b + ' of its width. Is the print wider or narrower than ' + p.N + ' cm?'; q.say = spk(q.text);
      choiceQ(q, [{ t: 'Narrower', ok: !big, tag: big ? 'slip' : null }, { t: 'Wider', ok: big, tag: big ? null : 'mult-makes-bigger' }], R, true);
      q.slipTip = fa + '/' + b + ' is more than 1, so the print is wider.';
      q.explain = { steps: [fa + '/' + b + ' is ' + (big ? 'more' : 'less') + ' than 1.', 'So the print is ' + (big ? 'wider' : 'narrower') + ': ' + mixedTxt(fa * p.N, b) + ' cm.'], fig: scaleF(fa, b, p.N, false) };
      return q;
    }
    if (p.kind === 'grp') { q = groupsQ(p.n, a, b, 'num', level, p.key, R); q.text = GRP[p.t % GRP.length](p.n, a, b) + ' Answer: ?/' + b; }
    else if (p.kind === 'of') { q = ofQ(a, b, p.N, 'whole', level, p.key, R); q.text = OF[p.t % OF.length](a, b, p.N); }
    else { q = ffQ(a, b, p.c, p.d, 'num', level, p.key, R); q.text = FF[p.t % FF.length](a, b, p.c, p.d) + ' Answer: ?/' + b * p.d; q.fig = null;
      var dt = q.detect; q.detect = function (v) { if (v !== q.ans && v === a + p.c) return 'of-as-add'; return dt(v); }; }
    q.say = spk(q.text); q.kind = 'story-' + p.kind; q.fig = null; q.eq = null;
    return q;
  };

  /* ---------- re-deriving answers (each skill's audit) ---------- */
  function truth(p) { return p.type === 'groups' ? p.n * p.a / p.b : p.type === 'of' ? p.a * p.n / p.b : p.type === 'ff' ? p.a * p.c / (p.b * p.d) : p.type === 'scale' ? p.a * p.n / p.b : null; }
  function audit(q) {
    var p = q.p || {}, v = truth(p);
    if (q.input === 'choice') {
      if (!(q.ans >= 0)) return 'no right choice';
      if (q.choicesHtml && q.choicesHtml.length !== q.choices.length) return 'html choices';
      if (/^(groups|of|ff|area)-choice$/.test(q.kind) && v != null && !/area-choice/.test(q.kind)) {
        if (Math.abs(q.vals[q.ans] - v) > 1e-9) return 'choice key ' + q.choices[q.ans] + ' is not ' + v;
        for (var i = 0; i < q.vals.length; i++) if (i !== q.ans && Math.abs(q.vals[i] - v) < 1e-9) return 'two right values';
      }
      if (q.kind === 'area-choice' && q.choices[q.ans] !== p.a + '/' + p.b + ' × ' + p.c + '/' + p.d + ' = ' + p.a * p.c + '/' + p.b * p.d) return 'area key';
      if (q.kind === 'scale-one') { var want = p.a < p.b ? 0 : p.a === p.b ? 1 : 2; if (q.ans !== want) return 'scale key'; }
      if (q.kind === 'scale-pair' && q.choices[q.ans] !== p.c + '/' + p.b + ' × ' + p.n) return 'pair key';
      if (q.kind === 'scale-frac' && (q.ans === 0) !== (p.a < p.b)) return 'frac scale key';
      if (q.kind === 'story-reason' && (q.choices[q.ans] === 'Wider') !== (p.a > p.b)) return 'reason key';
      if (/^mistake-/.test(q.kind) && q.vals && q.vals[q.ans] != null && Math.abs(q.vals[q.ans] - v) > 1e-9) return 'mistake value key';
      return '';
    }
    if (v == null) return 'no truth';
    if (q.ask === 'whole') return Math.abs(q.ans - v) < 1e-9 ? '' : 'whole ' + q.ans + ' should be ' + v;
    if (q.ask === 'mixw') return q.ans === Math.floor(v + 1e-9) ? '' : 'mixed whole';
    if (q.ask === 'num') return Math.abs(q.ans / q.D - v) < 1e-9 ? '' : 'numerator ' + q.ans + ' over ' + q.D + ' is not ' + v;
    if (q.ask === 'den') return Math.abs(p.a * p.c / q.ans - v) < 1e-9 && q.ans === p.b * p.d ? '' : 'denominator';
    return 'unknown ask';
  }

  /* ---------- whiteboard ---------- */
  function Tx(x, y, t, cls, anchor) { return { t: 'text', x: x, y: y, 'text-anchor': anchor || 'middle', cls: cls || '', txt: String(t) }; }
  function R_(x, y, w, h, cls) { return { t: 'rect', x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, width: Math.round(w * 10) / 10, height: Math.round(h * 10) / 10, cls: cls }; }
  function Ln(x1, y1, x2, y2, cls) { return { t: 'line', x1: Math.round(x1 * 10) / 10, y1: Math.round(y1 * 10) / 10, x2: Math.round(x2 * 10) / 10, y2: Math.round(y2 * 10) / 10, cls: cls || '' }; }
  // the square folded one way, then the other. fade: 0 none, 1 ask the number of parts, 2 also ask the overlap
  function boardArea(a, b, c, d, fade) {
    var x0 = 50, y0 = 40, S = 230, cw = S / b, rh = S / d, ex = 430, steps = [], i, cap = a + '/' + b + ' × ' + c + '/' + d;
    steps.push({ say: spk('Let’s work out ' + cap + '. Start with a square: one whole.'), ink: [R_(x0, y0, S, S, 'fm-wbp'), Tx(ex, 60, cap, '')] });
    var s2 = [R_(x0, y0, a * cw, S, 'fm-wba')]; for (i = 1; i < b; i++) s2.push(Ln(x0 + i * cw, y0, x0 + i * cw, y0 + S));
    s2.push(Tx(x0 + a * cw / 2, y0 + S + 34, a + '/' + b, 'small'));
    steps.push({ say: spk('Fold it up and down into ' + b + ' equal parts and shade ' + a + ': that is ' + a + '/' + b + '.'), ink: s2 });
    var s3 = [R_(x0 + a * cw, y0, S - a * cw, c * rh, 'fm-wbb'), R_(x0, y0, a * cw, c * rh, 'fm-wbo')]; for (i = 1; i < d; i++) s3.push(Ln(x0, y0 + i * rh, x0 + S, y0 + i * rh));
    for (i = 1; i < b; i++) s3.push(Ln(x0 + i * cw, y0, x0 + i * cw, y0 + c * rh));
    s3.push(Tx(x0 + S + 30, y0 + c * rh / 2 + 8, c + '/' + d, 'small'));
    steps.push({ say: spk('Now fold it across into ' + d + ' parts and shade ' + c + ' of them. The green part is ' + c + '/' + d + ' of ' + a + '/' + b + '.'), ink: s3 });
    if (fade >= 1) steps.push({ say: spk('Your turn: how many small parts are in the whole square? Think, then press Next.'), ink: [] });
    steps.push({ say: spk('Every column is cut into ' + d + ': ' + b + ' × ' + d + ' = ' + b * d + ' small parts. That is why the bottoms multiply.'), ink: [Tx(ex, 130, b + ' × ' + d + ' = ' + b * d + ' parts', 'small')] });
    if (fade >= 2) steps.push({ say: spk('Your turn: how many parts are green? Think, then press Next.'), ink: [] });
    steps.push({ say: spk('The green overlap is ' + a + ' × ' + c + ' = ' + a * c + ' parts. That is why the tops multiply.'), ink: [Tx(ex, 180, a + ' × ' + c + ' = ' + a * c + ' green', 'small')] });
    steps.push({ say: spk('So ' + cap + ' = ' + a * c + '/' + b * d + '.'), ink: [Tx(ex, 250, '= ' + a * c + '/' + b * d, 'big good')] });
    return steps;
  }
  // groups of a/b laid end to end on a number line
  function boardGroups(n, a, b, fade, wrong) {
    var Mx = Math.max(1, Math.ceil(n * a / b - 1e-9)), X0 = 50, L = 500, x = function (v) { return X0 + v / Mx * L; }, yP = 96, h = 44, yL = 176, steps = [], i, N = n * a, cap = n + ' × ' + a + '/' + b;
    // rows below the line (answer 244, the check by adding 288, a critique 326) are spaced for stacked fractions
    steps.push({ say: spk(cap + ' means ' + n + ' groups of ' + a + '/' + b + '.'), ink: [Tx(300, 60, cap, 'big')] });
    var ink = [Ln(x(0), yL, x(Mx), yL, 'axis')];
    for (i = 0; i <= Mx * b; i++) { var whole = i % b === 0; if (whole || L / (Mx * b) >= 8) ink.push(Ln(x(i / b), yL - (whole ? 10 : 5), x(i / b), yL + (whole ? 10 : 5), 'axis')); if (whole) ink.push(Tx(x(i / b), yL + 34, i / b, 'tick')); }
    for (i = 0; i < n; i++) { var p1 = x(i * a / b), p2 = x((i + 1) * a / b); ink.push(R_(p1, yP, p2 - p1, h, 'fm-wba')); if (p2 - p1 >= 44) ink.push(Tx((p1 + p2) / 2, yP + h - 12, a + '/' + b, 'small')); }
    steps.push({ say: spk('Lay ' + n + ' pieces of ' + a + '/' + b + ' end to end on a number line in ' + ords(b) + '.'), ink: ink });
    if (fade >= 1) steps.push({ say: spk('Your turn: how many ' + ords(b) + ' are there in all? Think, then press Next.'), ink: [] });
    steps.push({ say: spk('Count the ' + ords(b) + ': ' + n + ' × ' + a + ' = ' + N + '. They are still ' + ords(b) + ', so ' + cap + ' = ' + N + '/' + b + '.'), ink: [Tx(300, 244, cap + ' = ' + N + '/' + b + (N >= b ? ' = ' + mixedTxt(N, b) : ''), 'good')] });
    var adds = []; for (i = 0; i < Math.min(n, 4); i++) adds.push(a + '/' + b);
    steps.push({ say: spk('Check by adding: ' + adds.join(' + ') + (n > 4 ? ' and so on' : '') + ' makes ' + N + '/' + b + '. Times a whole number is repeated addition.'), ink: [Tx(300, 288, adds.join(' + ') + (n > 4 ? ' + …' : ''), 'small')] });
    if (wrong) steps.push({ say: spk('Sam wrote ' + N + '/' + n * b + '. But ' + N + '/' + n * b + ' is the same as ' + a + '/' + b + ': just one group, not ' + n + '.'), ink: [Tx(300, 326, '✗ ' + N + '/' + n * b + ' = ' + a + '/' + b, 'small red')] });
    return steps;
  }
  // a bar of N cut into b equal parts
  function boardOf(a, b, N, fade) {
    var X0 = 50, L = 500, yB = 110, h = 50, pw = L / b, each = N % b === 0 ? String(N / b) : N + '/' + b, steps = [], i, ans = mixedTxt(a * N, b), cap = a + '/' + b + ' of ' + N;
    steps.push({ say: spk('Let’s find ' + cap + '. Draw a bar for ' + N + '.'), ink: [Tx(300, 50, cap, 'big'), R_(X0, yB, L, h, 'fm-wbp'), Tx(300, yB - 12, N, 'small')] });
    if (fade >= 1) steps.push({ say: spk('Your turn: if ' + N + ' is cut into ' + b + ' equal parts, how much is one part? Think, then press Next.'), ink: [] });
    var ink = []; for (i = 1; i < b; i++) ink.push(Ln(X0 + i * pw, yB, X0 + i * pw, yB + h));
    if (pw >= 40) for (i = 0; i < b; i++) ink.push(Tx(X0 + (i + 0.5) * pw, yB + h + 30, each, 'tick'));
    steps.push({ say: spk('Cut it into ' + b + ' equal parts. Each part is ' + N + ' ÷ ' + b + ' = ' + each + '.'), ink: ink });
    var sh = []; for (i = 0; i < a; i++) sh.push(R_(X0 + i * pw, yB, pw, h, 'fm-wbb'));
    steps.push({ say: spk('Shade ' + a + ' of the parts.'), ink: sh });
    steps.push({ say: spk(a + ' parts of ' + each + ': ' + a + ' × ' + each + ' = ' + ans + '. So ' + cap + ' = ' + ans + '.'), ink: [Tx(300, 260, cap + ' = ' + ans, 'big good')] });
    steps.push({ say: spk(a + '/' + b + ' is less than 1, so the answer is less than ' + N + '. Of means times: it is ' + a + '/' + b + ' × ' + N + '.'), ink: [Tx(300, 318, a + '/' + b + ' × ' + N + ' < ' + N, 'small')] });
    return steps;
  }
  // scaling: the whole number and the product on one scale
  function boardScale(a, b, N) {
    var Mx = Math.max(N, a * N / b) * 1.1, X0 = 50, L = 500, x = function (v) { return X0 + v / Mx * L; }, steps = [], cmp = a < b ? 'less' : a > b ? 'more' : 'the same';
    steps.push({ say: spk('Is ' + a + '/' + b + ' × ' + N + ' less than, equal to or more than ' + N + '? Compare the factor with 1.'), ink: [Tx(300, 50, a + '/' + b + ' × ' + N + '  ○  ' + N, 'big')] });
    steps.push({ say: spk(a + '/' + b + ' is ' + (a < b ? 'less than 1' : a > b ? 'more than 1' : 'equal to 1') + '.'), ink: [Tx(300, 100, a + '/' + b + (a < b ? ' < 1' : a > b ? ' > 1' : ' = 1'), '')] });
    steps.push({ say: spk('Draw ' + N + '.'), ink: [R_(x(0), 140, x(N) - x(0), 40, 'fm-wba'), Tx(x(N) + 8, 170, N, 'small', 'start')] });
    steps.push({ say: spk(a + '/' + b + ' of ' + N + ' is ' + mixedTxt(a * N, b) + ': ' + cmp + (cmp === 'the same' ? '' : ' than ' + N) + '.'), ink: [R_(x(0), 210, Math.max(2, x(a * N / b) - x(0)), 40, 'fm-wbb'), Tx(Math.min(560, x(a * N / b) + 8), 240, mixedTxt(a * N, b), 'small', a * N / b > N * 0.95 && x(a * N / b) > 520 ? 'end' : 'start'), Ln(x(N), 130, x(N), 262, 'cross')] });
    steps.push({ say: spk('Times a fraction less than 1 gives less; times more than 1 gives more.'), ink: [Tx(300, 310, a + '/' + b + ' × ' + N + (a < b ? ' < ' : a > b ? ' > ' : ' = ') + N, 'good')] });
    return steps;
  }
  // an incorrect example to critique, then the model
  function boardMistake(p) {
    var I = mistakeInfo(p), first = p.type === 'bigger' ? p.who + ' says ' + I.expr + ' > ' + p.N : p.who + ' says ' + I.expr + ' = ' + txt(I.wrong);
    var model = p.type === 'bigger' ? boardScale(p.a, p.b, p.N) : p.type === 'ofadd' ? boardOf(p.a, p.b, p.N, 0) : p.type === 'both' || p.type === 'den' ? boardGroups(p.n, p.a, p.b, 0) : boardArea(p.a, p.b, p.c, p.d, 0);
    model[0] = { say: model[0].say, ink: model[0].ink.filter(function (s) { return s.t !== 'text' || s.y > 70; }) };
    var out = [{ say: spk(first + '. Let’s check with a picture.'), ink: [Tx(300, 28, '✗ ' + first.replace(/^\w+ says /, ''), 'small red')] }].concat(model);
    out.push({ say: spk(I.why + '.'), ink: [] });
    return out;
  }
  function boardAudit(B) {
    if (B.steps.length < 4) return 'too few steps';
    var bad = '';
    B.steps.forEach(function (s) { s.ink.forEach(function (sh) { var xs = [sh.x, sh.x1, sh.x2, sh.cx].filter(function (v) { return v != null; }), ys = [sh.y, sh.y1, sh.y2, sh.cy].filter(function (v) { return v != null; }); if (sh.width != null) xs.push(sh.x + sh.width); if (sh.height != null) ys.push(sh.y + sh.height); if (xs.some(function (v) { return v < -1 || v > 601 || isNaN(v); }) || ys.some(function (v) { return v < -1 || v > 341 || isNaN(v); })) bad = 'shape off the board'; }); });
    return bad;
  }
  // a whiteboard for a question: the same kind, other numbers
  function boardFor(q, R) {
    var p = q.p || {}, lv = q.level || 1, fade = lv - 1, g;
    if (/^mistake-/.test(q.kind)) { var m; for (g = 0; g < 40; g++) { m = { type: q.kind.slice(8), b: pick([4, 5, 6], R), d: pick([3, 5], R), n: ri(2, 4, R), N: 0, who: 'Sam' }; m.a = proper(m.b, R); m.c = proper(m.d, R); m.N = m.b * ri(2, 4, R); if (m.a !== p.a || m.b !== p.b) break; } return { title: 'Find the mistake', steps: boardMistake(m) }; }
    if (p.type === 'groups') { var n, f; for (g = 0; g < 40; g++) { n = ri(2, 4, R); f = frac(R, [3, 4, 5, 6]); if (!(n === p.n && f.a === p.a && f.b === p.b)) break; } return { title: 'Groups of a fraction', steps: boardGroups(n, f.a, f.b, fade, lv >= 2) }; }
    if (p.type === 'of') { var b, a, N; for (g = 0; g < 40; g++) { b = pick([3, 4, 5, 6], R); a = proper(b, R); N = b * ri(2, 4, R); if (!(a === p.a && b === p.b && N === p.n)) break; } return { title: 'A fraction of a number', steps: boardOf(a, b, N, fade) }; }
    if (p.type === 'scale' || p.type === 'scale-pair' || p.type === 'scale-frac') { var bb, aa, NN; for (g = 0; g < 40; g++) { bb = pick([3, 4, 5], R); aa = R() < 0.5 ? ri(1, bb - 1, R) : ri(bb + 1, 2 * bb - 1, R); NN = bb * ri(2, 4, R); if (!(aa === p.a && bb === p.b)) break; } return { title: 'Bigger or smaller?', steps: boardScale(aa, bb, NN) }; }
    var f1, f2; for (g = 0; g < 40; g++) { f1 = frac(R, [2, 3, 4, 5]); f2 = frac(R, [2, 3, 4]); if (!(f1.a === p.a && f1.b === p.b && f2.a === p.c && f2.b === p.d)) break; }
    return { title: 'Fold one way, then the other', steps: boardArea(f1.a, f1.b, f2.a, f2.b, Math.min(2, fade)) };
  }

  window.G23G5FM = { ri: ri, pick: pick, gcd: gcd, lcm: lcm, fr: fr, spk: spk, ords: ords, mixedTxt: mixedTxt, fig: fig, areaF: areaF, grpF: grpF, ofF: ofF, scaleF: scaleF, tip: tip, dialQ: dialQ, choiceQ: choiceQ,
    M: M, groupsQ: groupsQ, ofQ: ofQ, areaQ: areaQ, ffQ: ffQ, audit: audit, boardArea: boardArea, boardGroups: boardGroups, boardOf: boardOf, boardScale: boardScale, boardMistake: boardMistake, boardAudit: boardAudit, boardFor: boardFor };
})();
