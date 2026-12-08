/* Shared kit for the g5-frac-div Practice to 100 skills (g23/practice/g5-frac-div/*.js): fractions, the lesson's
   misconception tags (div-reversed, smaller-larger-impossible, rem-denominator, rem-context, div-makes-smaller,
   direction-mix, plus slip) with tips, one question maker per skill (the mixed review draws on all of them), pictures
   from the lesson's tool (G23Fig.fshare, built in the browser only) and whiteboard sketches: wholes cut and dealt to
   people, whole ones first and the rest shared, the quotient on a number line, a unit fraction shared with the cut
   carried across the whole, whole bars counted in unit fractions, and an incorrect example to critique. Visual and
   symbols are drawn together; the "how many pieces?" steps fade into questions as the score grows.
   Display rule (the reason this module exists): the operation keeps its ÷ sign and the result is a stacked fraction
   beside it, 7 ÷ 3 = 7/3 (autoFrac below stacks every plain fraction; ÷ is never turned into a fraction bar). Spoken
   text says "7 divided by 3 equals seven thirds".
   Levels follow MANIPULATIVES-RESEARCH.md (Grade 5 fractions as division): L1 model shown and linked (0-39), L2 model
   after a miss only (40-79), L3 symbols, a reason or a context (80-100); the mixed review interleaves with Grade 5
   multiplication of fractions. Exposed as window.G23G5FD. Our own questions: no IXL or textbook wording. */
// stacked fractions: g23/practice.js draws 3/4 and 2 1/3 stacked in every question of this module (choices stay plain text)
if (window.G23Practice) { G23Practice.autoFracMods = G23Practice.autoFracMods || {}; G23Practice.autoFracMods['g5-frac-div'] = true; }
(function () {
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function fresh(gen, R, recent) { for (var g = 0; g < 120; g++) { var p = gen(R); if (p && recent.indexOf(p.key) < 0) return p; } for (var h = 0; h < 200; h++) { var q = gen(R); if (q) return q; } return null; }
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function words(n) { if (n >= 100) return String(n); var r = n % 100; return r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : ''); }
  var ORD = ['', 'whole', 'half', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'];
  function ord1(d) { if (ORD[d]) return ORD[d]; if (d < 20) return words(d) + 'th'; if (d % 10 === 0) return words(d).replace(/y$/, 'ieth'); return TENS[Math.floor(d / 10)] + '-' + (d % 10 === 1 ? 'first' : d % 10 === 2 ? 'second' : ORD[d % 10]); }
  function ords(d) { return d === 2 ? 'halves' : ord1(d) + 's'; }
  function fw(n, d) { return d === 1 ? words(n) : words(n) + ' ' + (n === 1 ? ord1(d) : ords(d)); }
  // what the browser voice reads: fractions and symbols in words ("7 divided by 3 equals seven thirds")
  function spk(t) {
    return String(t).replace(/(\d+) R (\d+)/g, function (m, q, r) { return words(+q) + ' remainder ' + words(+r); })
      .replace(/(\d+) \?\/(\d+)/g, function (m, w, d) { return words(+w) + ' and how many ' + ords(+d); })
      .replace(/\? (\d+)\/(\d+)/g, function (m, n, d) { return 'what number and ' + fw(+n, +d); })
      .replace(/(\d+) (\d+)\/(\d+)/g, function (m, w, n, d) { return words(+w) + ' and ' + fw(+n, +d); })
      .replace(/\?\/(\d+)/g, function (m, d) { return 'how many ' + ords(+d); })
      .replace(/(\d+)\/\?/g, function (m, n) { return words(+n) + ' over what number'; })
      .replace(/(\d+)\/(\d+)/g, function (m, n, d) { return fw(+n, +d); })
      .replace(/ ÷ \?/g, ' divided by what number').replace(/ ÷ /g, ' divided by ').replace(/ × /g, ' times ').replace(/ \+ /g, ' plus ').replace(/ = \?/g, ' equals what').replace(/ = /g, ' equals ')
      .replace(/ kg\b/g, ' kilograms').replace(/ m\b/g, ' metres').replace(/ L\b/g, ' litres')
      .replace(/(^|[.!?] )([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); });
  }
  function fr(n, d) { return '<span class="fr-frac"><b>' + n + '</b><i>' + d + '</i></span>'; }
  function mixH(w, n, d) { return '<span class="fs-mix"><span class="fs-w">' + w + '</span>' + fr(n, d) + '</span>'; }
  // a value as text and as stacked html: [n, d] (d 1 is a whole number) or { w, n, d } (a mixed number)
  function txt(v) { if (v.w != null) return v.w + ' ' + v.n + '/' + v.d; return v[1] === 1 ? String(v[0]) : v[0] + '/' + v[1]; }
  function htm(v) { if (v.w != null) return mixH(v.w, v.n, v.d); return v[1] === 1 ? '<span class="fs-w">' + v[0] + '</span>' : fr(v[0], v[1]); }
  function num(v) { return v.w != null ? v.w + v.n / v.d : v[0] / v[1]; }
  function mixedTxt(n, d) { return n % d === 0 ? String(n / d) : n > d ? Math.floor(n / d) + ' ' + (n % d) + '/' + d : n + '/' + d; }
  // a picture from the lesson's tool (built in the browser only; the checker never calls node())
  function fig(o) { return { node: function () { var d = document.createElement('div'); d.className = 'g5fd-fig'; d.style.cssText = 'width:100%;max-width:460px;margin:0 auto'; d.innerHTML = window.G23Fig && G23Fig.fshare ? G23Fig.fshare(Object.assign({ width: 460, maxH: 150 }, o)) : ''; return d; } }; }
  function shareF(a, b, eq, more) { return fig(Object.assign({ a: a, b: b, eq: eq || false, item: 'flatbreads' }, more || {})); }
  function firstF(a, b, eq, more) { return fig(Object.assign({ a: a, b: b, eq: eq || false, item: 'flatbreads', wholesFirst: true }, more || {})); }
  function unitF(n, k, eq, more) { return fig(Object.assign({ mode: 'unit', n: n, k: k, eq: eq || false, check: true }, more || {})); }
  function howF(k, n, eq, more) { return fig(Object.assign({ mode: 'howmany', k: k, n: n, eq: eq || false, check: true, numbers: false }, more || {})); }

  /* ---------- misconceptions: tips ---------- */
  function tip(tag, q) {
    var p = q.p || {};
    return {
      'div-reversed': 'The number being shared goes on top; the number of shares goes underneath.',
      'smaller-larger-impossible': 'A smaller number can be divided by a larger one: cut each whole into equal pieces and deal them. Each share is less than 1.',
      'rem-denominator': 'The pieces left over are shared by ' + (p.b || 'the divisor') + ', so the remainder goes over ' + (p.b || 'the divisor') + ', not over the quotient.',
      'rem-context': 'Ask whether the things can be cut. Flatbreads can, so share the remainder as a fraction. People, cars and closed bottles cannot, so keep a whole number.',
      'div-makes-smaller': p.n ? 'Dividing does not always make smaller. ' + p.k + ' ÷ 1/' + p.n + ' asks how many ' + ords(p.n) + ' fit in ' + p.k + ': small pieces, so many of them.' : 'Dividing does not always make smaller: dividing by a fraction less than 1 gives more.',
      'direction-mix': p.n ? 'Read the division: 1/' + p.n + ' ÷ ' + p.k + ' shares a small piece (the answer is smaller), but ' + p.k + ' ÷ 1/' + p.n + ' counts pieces (the answer is bigger).' : 'Read the division carefully: sharing a fraction gives a smaller piece; dividing a whole number by a fraction counts pieces. Don’t swap or multiply instead.',
      'slip': q.slipTip || 'Close! Picture the sharing or the pieces, then check each step.'
    }[tag] || '';
  }

  /* ---------- question builders ---------- */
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
  function lv(score) { return score < 40 ? 1 : score < 80 ? 2 : 3; }
  var DV = ' ÷ ';

  /* ---------- skill makers ---------- */
  var M = {};
  // 1. fair shares: a ÷ b with a < b
  M.share = function (score, R, recent) {
    var level = lv(score);
    var p = fresh(function (R) {
      var b = ri(2, level === 1 ? 6 : 9, R), a = ri(1, b - 1, R), form = level === 1 ? 'num' : level === 2 ? pick(['num', 'num', 'den'], R) : pick(['choice', 'choice', 'den', 'num'], R);
      return { a: a, b: b, form: form, key: 'sh' + a + '/' + b + form };
    }, R, recent);
    return shareQ(p.a, p.b, p.form, level, p.key, R);
  };
  function shareQ(a, b, form, level, key, R) {
    var P = { type: 'share', a: a, b: b }, cap = a + DV + b;
    var steps = ['Cut each whole into ' + b + ' pieces and deal them: each person gets ' + a + (a === 1 ? ' piece' : ' pieces') + ' of 1/' + b + '.', cap + ' = ' + a + '/' + b + '.'];
    var efig = shareF(a, b, true, { plates: false });
    if (form === 'choice') {
      var q = { p: P, kind: 'share-choice', level: level, key: key, text: 'What is ' + cap + '?', eq: [a, '÷', b, '=', '?'] }; q.say = spk(q.text);
      choiceQ(q, [{ v: [a, b], ok: true }, { v: [b, a], tag: 'div-reversed' }, { t: 'It can’t be done', tag: 'smaller-larger-impossible' }], R);
      q.explain = { steps: steps, fig: efig }; return q;
    }
    if (form === 'den') {
      var w1 = {}; w1[a] = 'div-reversed'; w1[0] = 'smaller-larger-impossible';
      return dialQ({ p: P, ans: b, ask: 'den', kind: 'share-den', level: level, key: key, text: 'Find the missing number: ' + cap + ' = ' + a + '/?', eq: [a, '÷', b, '=', fr(a, '?')], wrongs: w1,
        slipTip: 'Each whole is cut into ' + b + ' pieces, one for each person: so the pieces are ' + ords(b) + '.', steps: steps, efig: efig });
    }
    var wr = {}; wr[b] = 'div-reversed'; wr[0] = 'smaller-larger-impossible';
    return dialQ({ p: P, ans: a, ask: 'num', D: b, kind: 'share-num', level: level, key: key, text: (level === 1 ? a + ' flatbreads are shared fairly by ' + b + ' people. ' : '') + 'Find the missing number: ' + cap + ' = ?/' + b, eq: [a, '÷', b, '=', fr('?', b)], wrongs: wr,
      slipTip: 'Count one person’s pieces: one from each of the ' + a + ' wholes.', steps: steps, efig: efig, fig: level === 1 ? shareF(a, b, false) : null });
  }
  // 2. a fraction is a division, both ways
  M.write = function (score, R, recent) {
    var level = lv(score);
    var p = fresh(function (R) {
      var d = ri(2, 10, R), n = level === 3 && R() < 0.5 ? ri(d + 1, 3 * d, R) : ri(1, d - 1, R);
      if (n === d || n > 30) return null;
      var form = level === 1 ? pick(['which', 'topnum'], R) : level === 2 ? pick(['which', 'topnum', 'botnum', 'asfrac'], R) : pick(['which', 'botnum', 'asfrac', 'possible'], R);
      if (form === 'possible' && n > d) form = 'asfrac';
      return { n: n, d: d, form: form, key: 'w' + n + '/' + d + form };
    }, R, recent);
    var n = p.n, d = p.d, P = { type: 'share', a: n, b: d }, q, steps = [n + '/' + d + ' means ' + n + ' divided by ' + d + ': ' + n + ' things shared by ' + d + '.', 'So ' + n + '/' + d + ' = ' + n + ' ÷ ' + d + '. The top number is the one being shared.'];
    if (p.form === 'which') {
      q = { p: P, kind: 'write-which', level: p.level, key: p.key, text: 'Which division gives ' + n + '/' + d + '?', eq: [fr(n, d), '=', '?'] }; q.say = spk(q.text); q.level = level;
      choiceQ(q, [{ t: n + DV + d, ok: true }, { t: d + DV + n, tag: 'div-reversed' }, { t: n + ' × ' + d, tag: 'slip' }], R);
      q.slipTip = 'A fraction bar means "divided by", not "times".'; q.explain = { steps: steps, fig: n < d ? shareF(n, d, true, { plates: false }) : firstF(n, d, true, { plates: false }) }; return q;
    }
    if (p.form === 'asfrac') {
      q = { p: P, kind: 'write-frac', level: level, key: p.key, text: 'Write ' + n + DV + d + ' as a fraction.', eq: [n, '÷', d, '=', '?'] }; q.say = spk(q.text);
      choiceQ(q, [{ v: [n, d], ok: true }, { v: [d, n], tag: 'div-reversed' }, { v: [1, n * d > 99 ? d : n * d], tag: 'slip' }].filter(function (o, i, all) { return i < 2 || num(o.v) !== n / d && num(o.v) !== d / n; }), R);
      q.slipTip = n + ' things shared by ' + d + ': ' + n + '/' + d + '.'; q.explain = { steps: steps }; return q;
    }
    if (p.form === 'possible') {
      q = { p: P, kind: 'write-possible', level: level, key: p.key, text: 'Hana says ' + n + DV + d + ' can’t be done, because ' + n + ' is smaller than ' + d + '. Is that right?' }; q.say = spk(q.text);
      choiceQ(q, [{ t: 'No: ' + n + DV + d + ' = ' + n + '/' + d, ok: true }, { t: 'Yes: the first number must be bigger', tag: 'smaller-larger-impossible' }, { t: 'No: ' + n + DV + d + ' = ' + d + '/' + n, tag: 'div-reversed' }], R, true);
      q.explain = { steps: ['Cut each of the ' + n + ' wholes into ' + d + ' pieces and deal them.', 'Each share is ' + n + '/' + d + ', less than 1. So ' + n + DV + d + ' = ' + n + '/' + d + '.'], fig: shareF(n, d, true, { plates: false }) }; return q;
    }
    if (p.form === 'topnum') {
      var w = {}; w[d] = 'div-reversed';
      return dialQ({ p: P, ans: n, ask: 'divnum', kind: 'write-top', level: level, key: p.key, text: 'Find the missing number: ' + n + '/' + d + ' = ? ÷ ' + d, eq: [fr(n, d), '=', '?', '÷', d], wrongs: w, steps: steps });
    }
    var w2 = {}; w2[n] = 'div-reversed';
    return dialQ({ p: P, ans: d, ask: 'divden', kind: 'write-bottom', level: level, key: p.key, text: 'Find the missing number: ' + n + '/' + d + ' = ' + n + ' ÷ ?', eq: [fr(n, d), '=', n, '÷', '?'], wrongs: w2, steps: steps });
  };
  // 3. bigger than 1: a mixed number, and between which two whole numbers
  M.mixed = function (score, R, recent) {
    var level = lv(score);
    var p = fresh(function (R) {
      var b = ri(2, level === 1 ? 5 : 9, R), q = ri(1, level === 1 ? 3 : level === 2 ? 6 : 9, R), r = ri(1, b - 1, R), a = b * q + r;
      if (a > 99) return null;
      var form = level === 1 ? pick(['whole', 'remnum'], R) : level === 2 ? pick(['whole', 'remnum', 'between', 'choice'], R) : pick(['between', 'choice', 'choice', 'whole'], R);
      return { a: a, b: b, form: form, key: 'mx' + a + '/' + b + form };
    }, R, recent);
    return mixedQ(p.a, p.b, p.form, level, p.key, R);
  };
  function mixedQ(a, b, form, level, key, R) {
    var q0 = Math.floor(a / b), r = a % b, P = { type: 'mixed', a: a, b: b }, cap = a + DV + b;
    var steps = ['Give out whole ones first: ' + b + ' × ' + q0 + ' = ' + b * q0 + ', so ' + q0 + ' each and ' + r + ' left.', 'Cut the ' + r + ' left into ' + b + ' pieces each and deal them: ' + r + '/' + b + ' more each.', cap + ' = ' + q0 + ' ' + r + '/' + b + ' = ' + a + '/' + b + ', between ' + q0 + ' and ' + (q0 + 1) + '.'];
    var efig = firstF(a, b, true, { plates: false });
    if (form === 'choice') {
      var qq = { p: P, kind: 'mixed-choice', level: level, key: key, text: 'What is ' + cap + '?', eq: [a, '÷', b, '=', '?'] }; qq.say = spk(qq.text);
      var alt = q0 !== b && r < q0 ? { w: q0, n: r, d: q0 } : { w: q0, n: r, d: a };
      choiceQ(qq, [{ v: { w: q0, n: r, d: b }, ok: true }, { v: alt, tag: 'rem-denominator' }, { v: [b, a], tag: 'div-reversed' }], R);
      qq.explain = { steps: steps, fig: efig }; return qq;
    }
    if (form === 'between') {
      var wb = {}; wb[q0 + 1] = 'slip';
      return dialQ({ p: P, ans: q0, ask: 'between', kind: 'mixed-between', level: level, key: key, text: cap + ' = ' + a + '/' + b + '. It is between ? and ' + (q0 + 1) + '. Find the missing whole number.', eq: [a, '÷', b, '=', fr(a, b)], wrongs: wb,
        slipTip: b + ' × ' + q0 + ' = ' + b * q0 + ' and ' + b + ' × ' + (q0 + 1) + ' = ' + b * (q0 + 1) + ': ' + a + ' is between them.', steps: steps, efig: efig });
    }
    if (form === 'remnum') {
      var wn = {}; wn[q0] = 'rem-denominator';
      return dialQ({ p: P, ans: r, ask: 'remnum', kind: 'mixed-rem', level: level, key: key, text: 'Find the missing number: ' + cap + ' = ' + q0 + ' ?/' + b, eq: [a, '÷', b, '=', mixH(q0, '?', b)], wrongs: wn,
        slipTip: b + ' × ' + q0 + ' = ' + b * q0 + ', so ' + (a - b * q0) + ' are left to share.', steps: steps, efig: efig, fig: level === 1 ? firstF(a, b, false) : null });
    }
    var ww = {}; ww[r] = 'rem-denominator'; ww[q0 + 1] = 'slip';
    return dialQ({ p: P, ans: q0, ask: 'whole', kind: 'mixed-whole', level: level, key: key, text: 'Find the missing number: ' + cap + ' = ' + a + '/' + b + ' = ? ' + r + '/' + b, eq: [a, '÷', b, '=', fr(a, b), '=', mixH('?', r, b)], wrongs: ww,
      slipTip: 'How many whole ones can each of ' + b + ' get from ' + a + '? ' + b + ' × ' + q0 + ' = ' + b * q0 + '.', steps: steps, efig: efig, fig: level === 1 ? firstF(a, b, false, { note: false }) : null });
  }
  // 4. remainders: a fraction of the divisor, or a leftover
  var CUT = [
    function (a, b) { return a + ' flatbreads are shared fairly by ' + b + ' friends at the AISR picnic. The flatbreads can be cut. How much does each friend get?'; },
    function (a, b) { return a + ' kg of dates are shared equally by ' + b + ' families. How many kilograms does each family get?'; },
    function (a, b) { return a + ' m of ribbon is cut into ' + b + ' equal pieces. How long is each piece?'; }
  ];
  var NOCUT = [
    function (a, b) { return a + ' bottles of juice are shared by ' + b + ' friends. The bottles stay closed. How many bottles does each friend get?'; },
    function (a, b) { return a + ' football cards are shared equally by ' + b + ' cousins. Cards can’t be cut. How many cards does each cousin get?'; }
  ];
  var UP = [
    function (a, b) { return a + ' students from AISR go on a trip by van. Each van takes ' + b + ' students. How many vans are needed?'; },
    function (a, b) { return a + ' guests sit at tables of ' + b + ' at a wedding in Jeddah. How many tables are needed?'; }
  ];
  M.remainder = function (score, R, recent) {
    var level = lv(score);
    var p = fresh(function (R) {
      var b = ri(2, level === 1 ? 5 : 8, R), q = ri(level === 3 ? 2 : 1, level === 1 ? 4 : 9, R), r = ri(1, b - 1, R), a = b * q + r;
      var form = level === 1 ? 'remnum' : level === 2 ? pick(['remnum', 'convert', 'cut', 'nocut'], R) : pick(['convert', 'cut', 'nocut', 'up'], R);
      if (form === 'convert' && (q === b || q === r || q === 1)) return null;
      return { a: a, b: b, form: form, t: ri(0, 5, R), key: 'r' + a + '/' + b + form };
    }, R, recent);
    var a = p.a, b = p.b, q0 = Math.floor(a / b), r = a % b, P = { type: 'mixed', a: a, b: b }, q;
    var g4 = a + ' ÷ ' + b + ' = ' + q0 + ' R ' + r + ' (as in Grade 4: ' + b + ' × ' + q0 + ' + ' + r + ' = ' + a + ').';
    var share = 'Share the ' + r + ' left among ' + b + ': ' + r + '/' + b + ' each. So ' + a + ' ÷ ' + b + ' = ' + q0 + ' ' + r + '/' + b + '.';
    if (p.form === 'remnum') {
      var wn = {}; wn[q0] = 'rem-denominator'; wn[b] = 'slip';
      return dialQ({ p: P, ans: r, ask: 'remnum', kind: 'rem-num', level: level, key: p.key, text: a + ' ÷ ' + b + ' = ' + q0 + ' R ' + r + '. The ' + r + ' left is shared too. Find the missing number: ' + a + ' ÷ ' + b + ' = ' + q0 + ' ?/' + b,
        eq: [a, '÷', b, '=', mixH(q0, '?', b)], wrongs: wn, slipTip: 'The remainder ' + r + ' is shared by ' + b + ': it becomes ' + r + '/' + b + '.', steps: [g4, share], efig: firstF(a, b, true, { plates: false }), fig: level === 1 ? firstF(a, b, false) : null });
    }
    if (p.form === 'convert') {
      q = { p: P, kind: 'rem-convert', level: level, key: p.key, text: a + ' ÷ ' + b + ' = ' + q0 + ' R ' + r + '. Write it as a mixed number.', eq: [a, '÷', b, '=', q0 + ' R ' + r, '=', '?'] }; q.say = spk(q.text);
      choiceQ(q, [{ v: { w: q0, n: r, d: b }, ok: true }, { v: { w: q0, n: r, d: q0 }, tag: 'rem-denominator' }, { t: q0 + '.' + r, tag: 'rem-denominator' }], R);
      q.explain = { steps: [g4, share], fig: firstF(a, b, true, { plates: false }) }; return q;
    }
    var right, opts, text;
    if (p.form === 'cut') { text = CUT[p.t % CUT.length](a, b); opts = [{ t: q0 + ' ' + r + '/' + b + ' each', ok: true }, { t: q0 + ' each, ' + r + ' left over', tag: 'rem-context' }, { t: (q0 + 1) + ' each', tag: 'slip' }]; }
    else if (p.form === 'nocut') { text = NOCUT[p.t % NOCUT.length](a, b); opts = [{ t: q0 + ' each, ' + r + ' left over', ok: true }, { t: q0 + ' ' + r + '/' + b + ' each', tag: 'rem-context' }, { t: (q0 + 1) + ' each', tag: 'slip' }]; }
    else { text = UP[p.t % UP.length](a, b); opts = [{ t: String(q0 + 1), ok: true }, { t: q0 + ' ' + r + '/' + b, tag: 'rem-context' }, { t: String(q0), tag: 'rem-context' }]; }
    q = { p: Object.assign({ ctx: p.form }, P), kind: 'rem-' + p.form, level: level, key: p.key, text: text }; q.say = spk(text);
    choiceQ(q, opts, R);
    q.slipTip = 'Each gets ' + q0 + ' whole ones; ' + (q0 + 1) + ' each would need ' + b * (q0 + 1) + '.';
    var last = p.form === 'cut' ? 'These can be cut, so share the ' + r + ' left: ' + q0 + ' ' + r + '/' + b + ' each.' : p.form === 'nocut' ? 'These can’t be cut, so ' + q0 + ' each and ' + r + ' left over.' : 'The ' + r + ' left still need a place, so ' + (q0 + 1) + ' are needed.';
    q.explain = { steps: [g4, last], fig: p.form === 'cut' ? firstF(a, b, true, { plates: false }) : null }; if (!q.explain.fig) delete q.explain.fig;
    return q;
  };
  // 5. a unit fraction shared by a whole number (5.NF.7a)
  M.unitdiv = function (score, R, recent) {
    var level = lv(score);
    var p = fresh(function (R) {
      var n = ri(2, level === 1 ? 6 : 8, R), k = ri(2, level === 1 ? 5 : 6, R);
      if (n * k > 48) return null;
      var form = level === 1 ? 'den' : level === 2 ? pick(['den', 'choice'], R) : pick(['choice', 'check', 'size', 'den'], R);
      return { n: n, k: k, form: form, key: 'u' + n + 'x' + k + form };
    }, R, recent);
    return unitQ(p.n, p.k, p.form, level, p.key, R);
  };
  function unitQ(n, k, form, level, key, R) {
    var P = { type: 'unit', n: n, k: k }, cap = '1/' + n + ' ÷ ' + k, N = n * k;
    var steps = [cap + ' shares 1/' + n + ' among ' + k + ': cut the 1/' + n + ' into ' + k + ' equal pieces.', 'Every ' + ord1(n) + ' cut the same way makes ' + n + ' × ' + k + ' = ' + N + ' pieces in the whole.', cap + ' = 1/' + N + '. Check: 1/' + N + ' × ' + k + ' = 1/' + n + '.'];
    var efig = unitF(n, k, true);
    if (form === 'choice') {
      var q = { p: P, kind: 'unit-choice', level: level, key: key, text: 'What is ' + cap + '?', eq: [fr(1, n), '÷', k, '=', '?'] }; q.say = spk(q.text);
      choiceQ(q, [{ v: [1, N], ok: true }, { v: [N, 1], tag: 'direction-mix' }, { v: [k, n], tag: 'direction-mix' }].filter(function (o, i) { return i < 2 || k !== n; }), R);
      q.explain = { steps: steps, fig: efig }; return q;
    }
    if (form === 'check') {
      var q2 = { p: P, kind: 'unit-check', level: level, key: key, text: 'Which multiplication checks ' + cap + ' = 1/' + N + '?', eq: [fr(1, n), '÷', k, '=', fr(1, N)] }; q2.say = spk(q2.text);
      choiceQ(q2, [{ t: '1/' + N + ' × ' + k + ' = 1/' + n, ok: true }, { t: '1/' + n + ' × ' + k + ' = ' + k + '/' + n, tag: 'direction-mix' }, { t: N + ' × 1/' + n + ' = ' + k, tag: 'direction-mix' }], R);
      q2.explain = { steps: steps, fig: efig }; return q2;
    }
    if (form === 'size') {
      var q3 = { p: P, kind: 'unit-size', level: level, key: key, text: 'Without working it out: is ' + cap + ' more or less than 1/' + n + '?', eq: [fr(1, n), '÷', k, '○', fr(1, n)] }; q3.say = spk(q3.text);
      choiceQ(q3, [{ t: 'Less than 1/' + n, ok: true }, { t: 'More than 1/' + n, tag: 'direction-mix' }], R, true);
      q3.explain = { steps: ['Sharing 1/' + n + ' among ' + k + ' people gives each a smaller piece.', steps[2]], fig: efig }; return q3;
    }
    var w = {}; w[n] = 'direction-mix'; w[k] = 'direction-mix'; w[n + k] = 'slip';
    return dialQ({ p: P, ans: N, ask: 'unitden', kind: 'unit-den', level: level, key: key, text: (level === 1 ? '1/' + n + ' of a ribbon is shared by ' + k + ' people. ' : '') + 'Find the missing number: ' + cap + ' = 1/?', eq: [fr(1, n), '÷', k, '=', fr(1, '?')], wrongs: w,
      slipTip: 'Each ' + ord1(n) + ' is cut into ' + k + ': ' + n + ' × ' + k + ' pieces in the whole.', steps: steps, efig: efig, fig: level === 1 ? unitF(n, k, false) : null });
  }
  // 6. how many unit fractions in a whole number (5.NF.7b)
  M.howmany = function (score, R, recent) {
    var level = lv(score);
    var p = fresh(function (R) {
      var k = ri(2, level === 1 ? 6 : 9, R), n = ri(2, level === 1 ? 5 : 8, R);
      if (k * n > 72) return null;
      var form = level === 1 ? 'num' : level === 2 ? pick(['num', 'choice'], R) : pick(['choice', 'more', 'check', 'num'], R);
      return { k: k, n: n, form: form, key: 'h' + k + 'x' + n + form };
    }, R, recent);
    return howQ(p.k, p.n, p.form, level, p.key, R);
  };
  function howQ(k, n, form, level, key, R) {
    var P = { type: 'how', k: k, n: n }, cap = k + ' ÷ 1/' + n, N = k * n;
    var steps = ['How many ' + ords(n) + ' are in ' + k + '? Each whole holds ' + n + ', so ' + k + ' × ' + n + ' = ' + N + '.', cap + ' = ' + N + '. Check: ' + N + ' × 1/' + n + ' = ' + k + '.'];
    var efig = howF(k, n, true, { numbers: true });
    if (form === 'choice') {
      var q = { p: P, kind: 'how-choice', level: level, key: key, text: 'What is ' + cap + '?', eq: [k, '÷', fr(1, n), '=', '?'] }; q.say = spk(q.text);
      choiceQ(q, [{ v: [N, 1], ok: true }, { v: [k, n], tag: 'div-makes-smaller' }, { v: [1, N], tag: 'direction-mix' }], R);
      q.explain = { steps: steps, fig: efig }; return q;
    }
    if (form === 'more') {
      var q2 = { p: P, kind: 'how-more', level: level, key: key, text: 'Without working it out: is ' + cap + ' more than, less than or equal to ' + k + '?', eq: [k, '÷', fr(1, n), '○', k] }; q2.say = spk(q2.text);
      choiceQ(q2, [{ t: 'More than ' + k, ok: true }, { t: 'Less than ' + k, tag: 'div-makes-smaller' }, { t: 'Equal to ' + k, tag: 'slip' }], R, true);
      q2.slipTip = 'Each whole holds more than one piece of 1/' + n + ', so there are more pieces than wholes.';
      q2.explain = { steps: ['1/' + n + ' is less than 1, so more than ' + k + ' pieces fit in ' + k + '.', steps[1]], fig: efig }; return q2;
    }
    if (form === 'check') {
      var wc = {}; wc[k] = 'div-makes-smaller'; wc[n] = 'slip';
      return dialQ({ p: P, ans: N, ask: 'how', kind: 'how-check', level: level, key: key, text: 'Check ' + cap + ' with multiplication. Find the missing number: ? × 1/' + n + ' = ' + k, eq: ['?', '×', fr(1, n), '=', k], wrongs: wc,
        more: function (v) { return v < k ? 'div-makes-smaller' : null; }, slipTip: 'How many ' + ords(n) + ' make ' + k + ' wholes? ' + n + ' in each whole.', steps: steps, efig: efig });
    }
    var w = {}; w[k] = 'div-makes-smaller'; w[n] = 'div-makes-smaller'; w[k + n] = 'slip';
    return dialQ({ p: P, ans: N, ask: 'how', kind: 'how-num', level: level, key: key, text: (level === 1 ? 'How many pieces of 1/' + n + ' m can be cut from ' + k + ' m of ribbon? ' : '') + 'Find the missing number: ' + cap + ' = ?', eq: [k, '÷', fr(1, n), '=', '?'], wrongs: w,
      more: function (v) { return v < k ? 'div-makes-smaller' : null; }, slipTip: n + ' pieces in each whole, ' + k + ' wholes: ' + k + ' × ' + n + '.', steps: steps, efig: efig, fig: level === 1 ? howF(k, n, false) : null });
  }
  // 7. find the mistake
  var MIST = ['reversed', 'impossible', 'remden', 'context', 'smaller', 'direction'];
  var NAMES = ['Noor', 'Faris', 'Aiko', 'Mateo', 'Priya', 'Yusuf', 'Hana', 'Daniel', 'Reem', 'Kwame', 'Lucía', 'Omar'];
  M.mistake = function (score, R, recent) {
    var level = lv(score);
    var p = fresh(function (R) {
      var type = pick(MIST, R), b = ri(3, 7, R), a = ri(1, b - 1, R), q = ri(2, 5, R), r = ri(1, b - 1, R), n = ri(2, 6, R), k = ri(2, 6, R);
      if (type === 'remden' && (q === b || r >= q)) return null;
      if ((type === 'smaller' || type === 'direction') && n === k) return null;
      return { type: type, a: a, b: b, A: b * q + r, q: q, r: r, n: n, k: k, who: pick(NAMES, R), key: 'm' + type + a + b + q + r + n + k + level };
    }, R, recent);
    return mistakeQ(p, level, R);
  };
  function mistakeInfo(p) {
    var a = p.a, b = p.b, A = p.A, q = p.q, r = p.r, n = p.n, k = p.k;
    return {
      reversed: { tag: 'div-reversed', expr: a + ' ÷ ' + b, wrong: [b, a], right: [a, b], P: { type: 'share', a: a, b: b }, why: 'The number shared goes on top: ' + b + '/' + a + ' would be more than 1 each', fig: shareF(a, b, true, { plates: false }), alt: [[b, a], [1, b]] },
      impossible: { tag: 'smaller-larger-impossible', expr: a + ' ÷ ' + b, wrong: null, right: [a, b], P: { type: 'share', a: a, b: b }, why: 'It can be done: cut each whole into ' + b + ' and deal, ' + a + '/' + b + ' each', fig: shareF(a, b, true, { plates: false }), alt: [[b, a], [1, b]] },
      remden: { tag: 'rem-denominator', expr: A + ' ÷ ' + b, wrong: { w: q, n: r, d: q }, right: { w: q, n: r, d: b }, P: { type: 'mixed', a: A, b: b }, why: 'The ' + r + ' left is shared by ' + b + ', so it goes over ' + b, fig: firstF(A, b, true, { plates: false }), alt: [{ w: q, n: r, d: q }, [b, A]] },
      context: { tag: 'rem-context', expr: A + ' students in vans of ' + b, wrong: { w: q, n: r, d: b }, right: [q + 1, 1], P: { type: 'mixed', a: A, b: b, ctx: 'up' }, why: 'Vans can’t be cut: the ' + r + ' left need one more van', fig: null, alt: [{ w: q, n: r, d: b }, [q, 1]] },
      smaller: { tag: 'div-makes-smaller', expr: k + ' ÷ 1/' + n, wrong: [k, n], right: [k * n, 1], P: { type: 'how', k: k, n: n }, why: 'There are ' + n + ' ' + ords(n) + ' in each whole, so ' + k * n + ' in ' + k, fig: howF(k, n, true), alt: [[k, n], [1, k * n]] },
      direction: { tag: 'direction-mix', expr: '1/' + n + ' ÷ ' + k, wrong: [n * k, 1], right: [1, n * k], P: { type: 'unit', n: n, k: k }, why: 'Sharing 1/' + n + ' among ' + k + ' gives a smaller piece: 1/' + n * k, fig: unitF(n, k, true), alt: [[n * k, 1], [k, n]] }
    }[p.type];
  }
  function mistakeQ(p, level, R) {
    var I = mistakeInfo(p), who = p.who, q = { p: I.P, kind: 'mistake-' + p.type, level: level, key: p.key, tools: [] };
    var claim = p.type === 'impossible' ? who + ' says ' + I.expr + ' can’t be done, because ' + p.a + ' is smaller than ' + p.b + '.' : p.type === 'context' ? p.A + ' students go on a trip in vans of ' + p.b + '. ' + who + ' says ' + txt(I.wrong) + ' vans are needed.' : who + ' says ' + I.expr + ' = ' + txt(I.wrong) + '.';
    var rv = I.right, rtxt = rv.w != null ? txt(rv) : rv[1] === 1 ? String(rv[0]) : rv[0] + '/' + rv[1];
    var steps = [I.why + '.', (p.type === 'context' ? 'So ' + rtxt + ' vans.' : I.expr + ' = ' + rtxt + '.')];
    if (level === 1) {
      q.text = claim + ' Is that right?'; q.say = spk(q.text);
      choiceQ(q, [{ t: 'No: ' + I.why.charAt(0).toLowerCase() + I.why.slice(1), ok: true }, { t: 'Yes, that is right', tag: I.tag }], R, true);
    } else if (level === 2) {
      q.text = claim + ' What is the right answer?'; q.say = spk(q.text);
      var tags = { reversed: ['div-reversed', 'slip'], impossible: ['div-reversed', 'slip'], remden: ['rem-denominator', 'div-reversed'], context: ['rem-context', 'rem-context'], smaller: ['div-makes-smaller', 'direction-mix'], direction: ['direction-mix', 'direction-mix'] }[p.type];
      var opts = [{ v: rv, ok: true }, { v: I.alt[0], tag: tags[0] }, { v: I.alt[1], tag: tags[1] }];
      var seen = {}; opts = opts.filter(function (o) { var key = num(o.v).toFixed(6); if (seen[key]) return false; seen[key] = 1; return true; });
      choiceQ(q, opts, R);
      if (p.type === 'context') q.slipTip = 'Count whole vans: ' + p.q + ' vans take ' + p.b * p.q + ' students.';
    } else {
      q.text = claim + ' What went wrong?'; q.say = spk(q.text);
      var alt = { 'div-reversed': 'The bigger number should go on top', 'smaller-larger-impossible': 'A smaller number can’t be divided by a bigger one', 'rem-denominator': 'The remainder should go over the quotient', 'rem-context': 'The answer should keep the fraction', 'div-makes-smaller': 'Dividing always makes smaller', 'direction-mix': 'It should be ' + p.n + ' × ' + p.k };
      var pool = shuffle(Object.keys(alt).filter(function (t) { return t !== I.tag; }), R).slice(0, 2);
      choiceQ(q, [{ t: I.why, ok: true }].concat(pool.map(function (t) { return { t: alt[t], tag: t }; })), R);
    }
    q.explain = { steps: steps }; if (I.fig) q.explain.fig = I.fig;
    return q;
  }
  // 8. word problems
  var SHARE = [
    function (a, b) { return 'For sports day, ' + a + ' L of juice is poured equally into ' + b + ' jugs. How many litres are in each jug? Answer: ?/' + b + ' L'; },
    function (a, b) { return a + ' flatbreads are shared equally by ' + b + ' friends at the AISR picnic. How much does each friend get? Answer: ?/' + b; },
    function (a, b) { return a + ' kg of dates from Al-Qassim are packed equally into ' + b + ' boxes. How many kilograms are in each box? Answer: ?/' + b + ' kg'; },
    function (a, b) { return 'A pizza shop in Naples shares ' + a + ' pizzas equally among ' + b + ' tables. How much pizza does each table get? Answer: ?/' + b; }
  ];
  var UNIT = [
    function (n, k) { return '1/' + n + ' of a pan of kunafa is shared equally by ' + k + ' friends. What fraction of the whole pan does each friend get? Answer: 1/?'; },
    function (n, k) { return 'A piece of ribbon 1/' + n + ' m long is cut into ' + k + ' equal badges. How long is each badge? Answer: 1/? m'; },
    function (n, k) { return '1/' + n + ' L of laban is poured equally into ' + k + ' cups. How much is in each cup? Answer: 1/? L'; }
  ];
  var HOW = [
    function (k, n) { return 'A pot holds ' + k + ' kg of kabsa. Each plate gets 1/' + n + ' kg. How many plates can be served?'; },
    function (k, n) { return 'Mateo in Lima has ' + k + ' m of rope. Each craft needs 1/' + n + ' m. How many pieces can be cut?'; },
    function (k, n) { return 'A jug holds ' + k + ' L of water. Each cup takes 1/' + n + ' L. How many cups can be filled?'; }
  ];
  M.stories = function (score, R, recent) {
    var level = lv(score);
    var p = fresh(function (R) {
      var kind = level === 1 ? pick(['share', 'how'], R) : level === 2 ? pick(['share', 'how', 'unit', 'rice'], R) : pick(['unit', 'how', 'rice', 'ctx', 'share'], R);
      var b = ri(2, 9, R), a = ri(1, 12, R), n = ri(2, 6, R), k = ri(2, 8, R), t = Math.floor(R() * 4);
      if (kind === 'share' && (a % b === 0 || a > 2 * b + 3)) return null;
      if (kind === 'unit' && n * k > 48) return null;
      if (kind === 'rice') { b = ri(4, 9, R); a = b * ri(3, 9, R) + ri(1, b - 1, R); if (a > 99) return null; }
      return { kind: kind, a: a, b: b, n: n, k: k, t: t, key: 'st' + kind + a + '/' + b + n + k + t };
    }, R, recent);
    var q;
    if (p.kind === 'share') { q = shareQ(p.a, p.b, 'num', level, p.key, R); q.text = SHARE[p.t % SHARE.length](p.a, p.b); }
    else if (p.kind === 'unit') { q = unitQ(p.n, p.k, 'den', level, p.key, R); q.text = UNIT[p.t % UNIT.length](p.n, p.k); }
    else if (p.kind === 'how') { q = howQ(p.k, p.n, 'num', level, p.key, R); q.text = HOW[p.t % HOW.length](p.k, p.n); }
    else if (p.kind === 'rice') { q = mixedQ(p.a, p.b, 'between', level, p.key, R); q.text = p.a + ' kg of rice is shared equally by ' + p.b + ' families in Riyadh. Each family gets ' + p.a + '/' + p.b + ' kg. That is between ? kg and ' + (Math.floor(p.a / p.b) + 1) + ' kg.'; }
    else {
      var B = ri(3, 8, R), Q = ri(2, 7, R), r = ri(1, B - 1, R), A = B * Q + r;
      q = { p: { type: 'mixed', a: A, b: B, ctx: 'up' }, kind: 'story-ctx', level: level, key: p.key, tools: [], text: UP[p.t % UP.length](A, B) };
      choiceQ(q, [{ t: String(Q + 1), ok: true }, { t: Q + ' ' + r + '/' + B, tag: 'rem-context' }, { t: String(Q), tag: 'rem-context' }], R);
      q.explain = { steps: [A + ' ÷ ' + B + ' = ' + Q + ' R ' + r + '.', 'The ' + r + ' left still need a place, so ' + (Q + 1) + ' are needed.'] };
    }
    q.say = spk(q.text); q.kind = 'story-' + p.kind; q.fig = null; q.eq = null;
    return q;
  };

  /* ---------- re-deriving answers (each skill's audit) ---------- */
  function truth(p) { return p.type === 'share' || p.type === 'mixed' ? p.a / p.b : p.type === 'unit' ? 1 / (p.n * p.k) : p.type === 'how' ? p.k * p.n : null; }
  function audit(q) {
    var p = q.p || {}, v = truth(p), k = q.kind.replace(/^(mix|story)-/, '');
    if (q.input === 'choice') {
      if (!(q.ans >= 0)) return 'no right choice';
      if (q.choicesHtml && q.choicesHtml.length !== q.choices.length) return 'html choices';
      var byVal = /^(share-choice|write-frac|mixed-choice|rem-convert|unit-choice|how-choice)$/.test(k) || /^mistake-/.test(k) && q.vals && q.vals[q.ans] != null;
      if (byVal && p.ctx !== 'up') {
        if (q.vals[q.ans] == null || Math.abs(q.vals[q.ans] - v) > 1e-9) return 'choice key ' + q.choices[q.ans] + ' is not ' + v;
        for (var i = 0; i < q.vals.length; i++) if (i !== q.ans && q.vals[i] != null && Math.abs(q.vals[i] - v) < 1e-9) return 'two right values';
      }
      var Q0 = Math.floor(p.a / p.b), r = p.a % p.b;
      if (p.ctx === 'up' && q.choices[q.ans] !== String(Q0 + 1) && !/^mistake-/.test(k)) return 'round-up key';
      if (p.ctx === 'up' && /^mistake-/.test(k) && q.vals && q.vals[q.ans] != null && q.vals[q.ans] !== Q0 + 1) return 'mistake round-up key';
      if (k === 'rem-cut' && q.choices[q.ans] !== Q0 + ' ' + r + '/' + p.b + ' each') return 'cut key';
      if (k === 'rem-nocut' && q.choices[q.ans] !== Q0 + ' each, ' + r + ' left over') return 'nocut key';
      if (k === 'write-which' && q.choices[q.ans] !== p.a + ' ÷ ' + p.b) return 'which key';
      if (k === 'unit-check' && q.choices[q.ans] !== '1/' + p.n * p.k + ' × ' + p.k + ' = 1/' + p.n) return 'check key';
      if (k === 'unit-size' && !/^Less/.test(q.choices[q.ans])) return 'size key';
      if (k === 'how-more' && !/^More/.test(q.choices[q.ans])) return 'more key';
      return '';
    }
    if (v == null) return 'no truth';
    var ok = {
      num: function () { return Math.abs(q.ans / q.D - v) < 1e-9; }, den: function () { return q.ans === p.b && Math.abs(p.a / q.ans - v) < 1e-9; },
      divnum: function () { return q.ans === p.a; }, divden: function () { return q.ans === p.b; },
      whole: function () { return q.ans === Math.floor(v + 1e-9); }, between: function () { return q.ans === Math.floor(v + 1e-9) && q.ans < v && v < q.ans + 1; },
      remnum: function () { return q.ans === p.a - p.b * Math.floor(p.a / p.b); }, unitden: function () { return Math.abs(1 / q.ans - v) < 1e-12; },
      how: function () { return q.ans === v && Math.abs(q.ans * (1 / p.n) - p.k) < 1e-9; }
    }[q.ask];
    if (!ok) return 'unknown ask ' + q.ask;
    return ok() ? '' : q.ask + ' answer ' + q.ans + ' is wrong for ' + JSON.stringify(p);
  }

  /* ---------- whiteboard ---------- */
  function Tx(x, y, t, cls, anchor) { return { t: 'text', x: Math.round(x), y: Math.round(y), 'text-anchor': anchor || 'middle', cls: cls || '', txt: String(t) }; }
  function R_(x, y, w, h, cls) { return { t: 'rect', x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, width: Math.round(w * 10) / 10, height: Math.round(h * 10) / 10, cls: cls }; }
  function Ln(x1, y1, x2, y2, cls) { return { t: 'line', x1: Math.round(x1 * 10) / 10, y1: Math.round(y1 * 10) / 10, x2: Math.round(x2 * 10) / 10, y2: Math.round(y2 * 10) / 10, cls: cls || '' }; }
  // a wholes (bars) cut into b and dealt to b people (b ≤ 6, a ≤ 5). wrong: Noor's b/a to critique
  function boardShare(a, b, fade, wrong) {
    var X0 = 30, L = 330, top = 80, gap = 10, h = Math.min(44, Math.floor((236 - (a - 1) * gap) / a)), pw = L / b, ex = 480, steps = [], i, j, cap = a + ' ÷ ' + b;
    var bars = []; for (i = 0; i < a; i++) bars.push(R_(X0, top + i * (h + gap), L, h, 'fs-wbw'));
    steps.push({ say: spk('Let’s work out ' + cap + ': ' + a + (a === 1 ? ' flatbread' : ' flatbreads') + ' shared fairly by ' + b + ' people.'), ink: [Tx(X0 + L / 2, 44, cap, 'big')].concat(bars) });
    var cuts = []; for (i = 0; i < a; i++) for (j = 1; j < b; j++) cuts.push(Ln(X0 + j * pw, top + i * (h + gap), X0 + j * pw, top + i * (h + gap) + h));
    steps.push({ say: spk('Cut each flatbread into ' + b + ' equal pieces, one for each person.'), ink: cuts });
    function deal(row) { var ink = []; for (j = 0; j < b; j++) { ink.push(R_(X0 + j * pw, top + row * (h + gap), pw, h, 'fs-wb' + j)); ink.push(Tx(X0 + (j + 0.5) * pw, top + row * (h + gap) + h / 2 + 8, j + 1, 'tick')); } return ink; }
    var d1 = deal(0); d1.push(Tx(ex, 110, '1/' + b + ' each so far', 'small'));
    steps.push({ say: spk('Deal one round: each person gets one piece, 1/' + b + '.'), ink: d1 });
    if (a > 1) { var d2 = []; for (i = 1; i < a; i++) d2 = d2.concat(deal(i)); steps.push({ say: spk('Deal the rest. Every person gets one piece from each flatbread.'), ink: d2 }); }
    if (fade >= 1) steps.push({ say: spk('Your turn: how many pieces does each person get? Think, then press Next.'), ink: [] });
    steps.push({ say: spk('Each person gets ' + a + (a === 1 ? ' piece' : ' pieces') + ' of 1/' + b + ': ' + a + '/' + b + '.'), ink: [Tx(ex, 170, a + ' × 1/' + b + ' = ' + a + '/' + b, 'small')] });
    steps.push({ say: spk('So ' + cap + ' = ' + a + '/' + b + '. The number shared goes on top.'), ink: [Tx(ex, 250, cap + ' = ' + a + '/' + b, 'good')] });
    if (wrong) steps.push({ say: spk('Noor wrote ' + b + '/' + a + '. But ' + b + '/' + a + ' is more than one flatbread each, and there are fewer flatbreads than people.'), ink: [Tx(ex, 312, '✗ ' + cap + ' = ' + b + '/' + a, 'small red')] });
    return steps;
  }
  // whole ones first, the rest shared, then the quotient on a number line (b ≤ 6, r ≤ 4)
  function boardMixed(a, b, fade, ctx) {
    var q0 = Math.floor(a / b), r = a % b, X0 = 30, L = 300, top = 92, gap = 8, h = Math.min(40, Math.floor((150 - (r - 1) * gap) / r)), pw = L / b, ex = 470, steps = [], i, j, cap = a + ' ÷ ' + b;
    steps.push({ say: spk('Let’s work out ' + cap + '. In Grade 4 we wrote ' + cap + ' = ' + q0 + ' R ' + r + ': ' + q0 + ' each and ' + r + ' left.'), ink: [Tx(170, 44, cap + ' = ' + q0 + ' R ' + r, '')] });
    var bars = []; for (i = 0; i < r; i++) bars.push(R_(X0, top + i * (h + gap), L, h, 'fs-wbw'));
    steps.push({ say: spk('Give out whole ones first: ' + b + ' × ' + q0 + ' = ' + b * q0 + ', so ' + q0 + ' each. Here are the ' + r + ' left.'), ink: [Tx(ex, 70, q0 + ' whole each', 'small')].concat(bars) });
    if (ctx === 'nocut') { steps.push({ say: spk('If these things can’t be cut, stop here: ' + q0 + ' each, ' + r + ' left over.'), ink: [Tx(ex, 140, q0 + ' each, ' + r + ' left', 'good')] }); steps.push({ say: spk('Check: ' + b + ' × ' + q0 + ' + ' + r + ' = ' + a + '. If the things could be cut, each would get ' + q0 + ' ' + r + '/' + b + '.'), ink: [Tx(ex, 210, b + ' × ' + q0 + ' + ' + r + ' = ' + a, 'small')] }); return steps; }
    var ink = []; for (i = 0; i < r; i++) { var y = top + i * (h + gap); for (j = 1; j < b; j++) ink.push(Ln(X0 + j * pw, y, X0 + j * pw, y + h)); for (j = 0; j < b; j++) { ink.push(R_(X0 + j * pw, y, pw, h, 'fs-wb' + j)); if (h >= 30) ink.push(Tx(X0 + (j + 0.5) * pw, y + h / 2 + 8, j + 1, 'tick')); } }
    steps.push({ say: spk('These can be cut: cut each one left into ' + b + ' and deal the pieces.'), ink: ink });
    if (fade >= 1) steps.push({ say: spk('Your turn: how much more does each person get? Think, then press Next.'), ink: [] });
    steps.push({ say: spk('Each gets ' + r + '/' + b + ' more. The ' + r + ' left is shared by ' + b + ', so it goes over ' + b + '.'), ink: [Tx(ex, 124, '+ ' + r + '/' + b + ' each', 'small')] });
    steps.push({ say: spk('So ' + cap + ' = ' + q0 + ' ' + r + '/' + b + ' = ' + a + '/' + b + '.'), ink: [Tx(ex, 196, cap + ' = ' + a + '/' + b, 'good'), Tx(ex, 236, '= ' + q0 + ' ' + r + '/' + b, 'good')] });
    var NX0 = 60, NL = 480, x = function (v) { return NX0 + (v - q0 + 0.5) / 2 * NL; }, y0 = 290;
    steps.push({ say: spk('On a number line, ' + a + '/' + b + ' is between ' + q0 + ' and ' + (q0 + 1) + '.'), ink: [Ln(NX0, y0, NX0 + NL, y0, 'axis'), Ln(x(q0), y0 - 10, x(q0), y0 + 10, 'axis'), Ln(x(q0 + 1), y0 - 10, x(q0 + 1), y0 + 10, 'axis'), Tx(x(q0), y0 + 34, q0, 'tick'), Tx(x(q0 + 1), y0 + 34, q0 + 1, 'tick'), { t: 'circle', cx: Math.round(x(a / b)), cy: y0, r: 8, cls: 'dotmark good' }] });
    if (ctx === 'cut') steps.push({ say: spk('If the things could not be cut, the answer would be ' + q0 + ' each with ' + r + ' left over.'), ink: [] });
    return steps;
  }
  // a unit fraction shared by k: the bar, the cut, the cut carried across, the check
  function boardUnit(n, k, fade) {
    var X0 = 50, L = 500, y = 104, h = 56, pw = L / n, sp = pw / k, steps = [], i, j, cap = '1/' + n + ' ÷ ' + k;
    steps.push({ say: spk('Let’s work out ' + cap + ': share 1/' + n + ' of a ribbon among ' + k + ' people. Start with one whole.'), ink: [Tx(300, 44, cap, 'big'), R_(X0, y, L, h, 'fs-wbp')] });
    var s2 = [R_(X0, y, pw, h, 'fs-wb0')]; for (i = 1; i < n; i++) s2.push(Ln(X0 + i * pw, y, X0 + i * pw, y + h)); s2.push(Tx(X0 + pw / 2, y - 22, '1/' + n, 'small'));
    steps.push({ say: spk('Cut it into ' + n + ' equal parts and shade one: that is 1/' + n + '.'), ink: s2 });
    var s3 = [R_(X0, y, sp, h, 'fs-wbs')]; for (j = 1; j < k; j++) s3.push(Ln(X0 + j * sp, y, X0 + j * sp, y + h));
    steps.push({ say: spk('Share it among ' + k + ': cut the 1/' + n + ' into ' + k + ' equal pieces. The green piece is one share.'), ink: s3 });
    var s4 = []; for (i = 1; i < n; i++) for (j = 1; j < k; j++) s4.push(Ln(X0 + i * pw + j * sp, y + 6, X0 + i * pw + j * sp, y + h - 6, 'fs-wbd'));
    steps.push({ say: spk('What part of the whole is the green piece? Cut every part the same way.'), ink: s4 });
    if (fade >= 1) steps.push({ say: spk('Your turn: how many pieces are in the whole? Think, then press Next.'), ink: [] });
    steps.push({ say: spk(n + ' parts, each cut into ' + k + ': ' + n + ' × ' + k + ' = ' + n * k + ' pieces. One piece is 1/' + n * k + '.'), ink: [Tx(300, 214, n + ' × ' + k + ' = ' + n * k + ' pieces', 'small')] });
    steps.push({ say: spk('So ' + cap + ' = 1/' + n * k + '. Sharing makes each piece smaller.'), ink: [Tx(300, 266, cap + ' = 1/' + n * k, 'big good')] });
    steps.push({ say: spk('Check with multiplication: 1/' + n * k + ' × ' + k + ' = 1/' + n + '.'), ink: [Tx(300, 318, 'Check: 1/' + n * k + ' × ' + k + ' = 1/' + n, 'small')] });
    return steps;
  }
  // k wholes counted in pieces of 1/n (k ≤ 4)
  function boardHow(k, n, fade) {
    var X0 = 30, L = 330, top = 80, gap = 10, h = Math.min(44, Math.floor((200 - (k - 1) * gap) / k)), pw = L / n, ex = 480, steps = [], i, j, c = 0, cap = k + ' ÷ 1/' + n;
    var bars = []; for (i = 0; i < k; i++) bars.push(R_(X0, top + i * (h + gap), L, h, 'fs-wbp'));
    steps.push({ say: spk('Let’s work out ' + cap + '. It asks: how many ' + ords(n) + ' are in ' + k + '? Draw ' + k + ' wholes.'), ink: [Tx(X0 + L / 2, 44, cap, 'big')].concat(bars) });
    var cuts = []; for (i = 0; i < k; i++) for (j = 1; j < n; j++) cuts.push(Ln(X0 + j * pw, top + i * (h + gap), X0 + j * pw, top + i * (h + gap) + h));
    steps.push({ say: spk('Cut every whole into ' + ords(n) + '.'), ink: cuts });
    if (fade >= 1) steps.push({ say: spk('Your turn: how many pieces are there? Think, then press Next.'), ink: [] });
    var cnt = []; if (pw >= 34) for (i = 0; i < k; i++) for (j = 0; j < n; j++) { c++; cnt.push(Tx(X0 + (j + 0.5) * pw, top + i * (h + gap) + h / 2 + 8, c, 'tick')); }
    steps.push({ say: spk('Count them: ' + n + ' in each whole, ' + k + ' wholes, ' + k + ' × ' + n + ' = ' + k * n + '.'), ink: cnt.concat([Tx(ex, 120, k + ' × ' + n + ' = ' + k * n, 'small')]) });
    steps.push({ say: spk('So ' + cap + ' = ' + k * n + '. That is more than ' + k + ': dividing by a fraction less than 1 gives more.'), ink: [Tx(ex, 200, cap + ' = ' + k * n, 'good')] });
    steps.push({ say: spk('Check with multiplication: ' + k * n + ' × 1/' + n + ' = ' + k + '.'), ink: [Tx(ex, 270, k * n + ' × 1/' + n + ' = ' + k, 'small')] });
    return steps;
  }
  // an incorrect example to critique, then the model
  function boardMistake(p) {
    var I = mistakeInfo(p), first = p.type === 'impossible' ? p.who + ' says ' + I.expr + ' can’t be done' : p.type === 'context' ? p.who + ' says ' + txt(I.wrong) + ' vans' : p.who + ' says ' + I.expr + ' = ' + txt(I.wrong);
    var model = p.type === 'reversed' || p.type === 'impossible' ? boardShare(p.a, p.b, 0) : p.type === 'remden' ? boardMixed(p.A, p.b, 0) : p.type === 'context' ? boardMixed(p.A, p.b, 0, 'nocut') : p.type === 'smaller' ? boardHow(p.k, p.n, 0) : boardUnit(p.n, p.k, 0);
    model[0] = { say: model[0].say, ink: model[0].ink.filter(function (s) { return s.t !== 'text' || s.y > 70; }) };
    var head = { say: spk(first + '. Let’s check with a picture.'), ink: [Tx(300, 30, '✗ ' + first.replace(/^\S+ says /, ''), 'small red')] };
    var out = [head].concat(model);
    if (p.type === 'context') out.push({ say: spk('The ' + p.r + ' students left still need a van: ' + (p.q + 1) + ' vans, not ' + txt(I.wrong) + '.'), ink: [Tx(470, 280, (p.q + 1) + ' vans', 'good')] });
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
    var p = q.p || {}, lvl = q.level || 1, fade = lvl - 1, g, k = (q.kind || '').replace(/^(mix|story)-/, '');
    if (/^mistake-/.test(k)) { var m; for (g = 0; g < 60; g++) { var bb = ri(3, 5, R), qq = ri(2, 4, R), rr = ri(1, bb - 1, R); m = { type: k.slice(8), b: bb, a: ri(2, bb - 1, R), q: qq, r: rr, A: bb * qq + rr, n: ri(2, 5, R), k: ri(2, 4, R), who: 'Sam' }; if ((m.type !== 'remden' || (m.q !== m.b && m.r < m.q)) && m.n !== m.k && !(m.a === p.a && m.b === p.b)) break; } return { title: 'Find the mistake', steps: boardMistake(m) }; }
    if (p.type === 'unit') { var n, kk; for (g = 0; g < 40; g++) { n = ri(2, 5, R); kk = ri(2, 4, R); if (!(n === p.n && kk === p.k)) break; } return { title: 'Share a unit fraction', steps: boardUnit(n, kk, Math.min(1, fade)) }; }
    if (p.type === 'how') { var K, N; for (g = 0; g < 40; g++) { K = ri(2, 4, R); N = ri(2, 5, R); if (!(K === p.k && N === p.n)) break; } return { title: 'How many pieces fit?', steps: boardHow(K, N, Math.min(1, fade)) }; }
    if (p.type === 'mixed') { var A, B; for (g = 0; g < 40; g++) { B = ri(2, 5, R); A = B * ri(1, 4, R) + ri(1, Math.min(4, B - 1), R); if (!(A === p.a && B === p.b)) break; } return { title: p.ctx ? 'Fraction or leftover?' : 'Whole ones first', steps: boardMixed(A, B, Math.min(1, fade), p.ctx === 'nocut' ? 'nocut' : p.ctx ? 'cut' : null) }; }
    var a, b; for (g = 0; g < 40; g++) { b = ri(3, 6, R); a = ri(2, Math.min(5, b - 1), R); if (!(a === p.a && b === p.b)) break; }
    return { title: 'Share it fairly', steps: boardShare(a, b, Math.min(1, fade), lvl >= 2) };
  }

  window.G23G5FD = { ri: ri, pick: pick, gcd: gcd, fr: fr, spk: spk, ords: ords, mixedTxt: mixedTxt, fig: fig, shareF: shareF, firstF: firstF, unitF: unitF, howF: howF, tip: tip, dialQ: dialQ, choiceQ: choiceQ,
    M: M, shareQ: shareQ, mixedQ: mixedQ, unitQ: unitQ, howQ: howQ, audit: audit, boardShare: boardShare, boardMixed: boardMixed, boardUnit: boardUnit, boardHow: boardHow, boardMistake: boardMistake, boardAudit: boardAudit, boardFor: boardFor };
})();
