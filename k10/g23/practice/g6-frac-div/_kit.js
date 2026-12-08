/* Shared kit for the g6-frac-div Practice to 100 skills (g23/practice/g6-frac-div/*.js): dividing fractions by fractions
   (6.NS.1). Fractions are [n, d]; the lesson's misconception tags (divide-across, flip-wrong, div-makes-smaller,
   rem-wrong-whole, div-as-mult, plus slip) with tips; one question maker per skill (the mixed review draws on all of
   them); pictures from the lesson's tool (G23Fig.fshare in its measure and per modes, built in the browser only); and
   whiteboard sketches: the divisor laid along the dividend in a common unit with number line hops and the part of a
   group outlined, the partitive bar (split the amount into the parts it fills, then fill the container), the
   reciprocal read from that bar, and an incorrect example to critique. Visual and symbols are drawn together; the
   "how many groups?" step fades into a question as the score grows.
   Display rule: ÷ keeps its sign and every fraction is stacked (autoFrac below, without div). Spoken text says "three
   quarters divided by one half".
   Levels follow MANIPULATIVES-RESEARCH.md (Grade 6 dividing fractions): L1 model shown and linked (0-39), L2 model after a
   miss only (40-79), L3 symbols, a reason or a context (80-100); the mixed review interleaves with Grade 5 unit-fraction
   division and fraction multiplication. Exposed as window.G23G6FD. Our own questions: no IXL or textbook wording. */
// stacked fractions: g23/practice.js draws 3/4 and 1 1/2 stacked in every question of this module
if (window.G23Practice) { G23Practice.autoFracMods = G23Practice.autoFracMods || {}; G23Practice.autoFracMods['g6-frac-div'] = true; }
(function () {
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function lcm(a, b) { return a / gcd(a, b) * b; }
  function fresh(gen, R, recent) { for (var g = 0; g < 600; g++) { var p = gen(R); if (p && recent.indexOf(p.key) < 0) return p; } for (var h = 0; h < 300; h++) { var q = gen(R); if (q) return q; } return null; }
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function words(n) { if (n >= 100) return String(n); var r = n % 100; return r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : ''); }
  var ORD = ['', 'whole', 'half', 'third', 'quarter', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'];
  function ord1(d) { if (ORD[d]) return ORD[d]; if (d < 20) return words(d) + 'th'; if (d % 10 === 0) return words(d).replace(/y$/, 'ieth'); return TENS[Math.floor(d / 10)] + '-' + (d % 10 === 1 ? 'first' : d % 10 === 2 ? 'second' : ORD[d % 10]); }
  function ords(d) { return d === 2 ? 'halves' : ord1(d) + 's'; }
  function fw(n, d) { return d === 1 ? words(n) : words(n) + ' ' + (n === 1 ? ord1(d) : ords(d)); }
  // what the browser voice reads: fractions and symbols in words
  function spk(t) {
    return String(t).replace(/AISR/g, 'A I S R')
      .replace(/(\d+) \?\/(\d+)/g, function (m, w, d) { return words(+w) + ' and how many ' + ords(+d); })
      .replace(/\? (\d+)\/(\d+)/g, function (m, n, d) { return 'what number and ' + fw(+n, +d); })
      .replace(/(\d+) (\d+)\/(\d+)/g, function (m, w, n, d) { return words(+w) + ' and ' + fw(+n, +d); })
      .replace(/\?\/(\d+)/g, function (m, d) { return 'how many ' + ords(+d); })
      .replace(/(\d+)\/\?/g, function (m, n) { return words(+n) + ' over what number'; })
      .replace(/(\d+)\/(\d+)/g, function (m, n, d) { return fw(+n, +d); })
      .replace(/ ÷ \?/g, ' divided by what number').replace(/ ÷ /g, ' divided by ').replace(/ × /g, ' times ').replace(/ \+ /g, ' plus ').replace(/ = \?/g, ' equals what').replace(/ = /g, ' equals ')
      .replace(/ km\b/g, ' kilometres').replace(/ kg\b/g, ' kilograms').replace(/ m\b/g, ' metres').replace(/ L\b/g, ' litres')
      .replace(/(^|[.!?] )([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); });
  }

  /* ---------- fractions as [n, d] ---------- */
  function rd(v) { var g = gcd(v[0], v[1]); return [v[0] / g, v[1] / g]; }
  function val(v) { return v[0] / v[1]; }
  function raw(v) { return v[1] === 1 ? String(v[0]) : v[0] > v[1] ? Math.floor(v[0] / v[1]) + ' ' + (v[0] % v[1]) + '/' + v[1] : v[0] + '/' + v[1]; }
  function str(v) { return raw(rd(v)); }
  function quo(a, b) { return rd([a[0] * b[1], a[1] * b[0]]); }
  function mul(a, b) { return rd([a[0] * b[0], a[1] * b[1]]); }
  function inv(v) { return [v[1], v[0]]; }
  function cap(a, b) { return raw(a) + ' ÷ ' + raw(b); }
  function info(a, b) {
    var u = lcm(a[1], b[1]), P = a[0] * u / a[1], G = b[0] * u / b[1], q = quo(a, b), full = Math.floor(P / G), part = P - full * G;
    return { u: u, P: P, G: G, q: q, full: full, part: part, pf: rd([part, G]), left: rd([part, u]), wrongWhole: rd([full * u + part, u]), keep: rd([P, G * u]), need: full + (part ? 1 : 0) };
  }
  // a picture from the lesson's tool (built in the browser only; the checker never calls node())
  function fig(o, w) { return { node: function () { var d = document.createElement('div'); d.className = 'g6fd-fig'; d.style.cssText = 'width:100%;max-width:' + (w || 440) + 'px;margin:0 auto'; d.innerHTML = window.G23Fig && G23Fig.fshare ? G23Fig.fshare(Object.assign({ width: w || 440 }, o)) : ''; return d; } }; }
  function measF(a, b, eq, more) { return fig(Object.assign({ mode: 'measure', a: a, b: b, eq: eq || false, check: eq === true }, more || {})); }
  // after a miss: the bars only (the worked steps carry the symbols), small enough for a phone
  function measX(a, b) { return fig({ mode: 'measure', a: a, b: b, eq: false, line: false, labels: true }, 380); }
  function perX(a, b, item, word) { return fig({ mode: 'per', a: a, b: b, eq: false, labels: true, item: item || 'jar', unitWord: word || 'cups' }, 380); }
  function perF(a, b, eq, item, word, more) { return fig(Object.assign({ mode: 'per', a: a, b: b, eq: eq || false, check: eq === true, item: item || 'jar', unitWord: word || 'cups' }, more || {})); }

  /* ---------- misconceptions: tips ---------- */
  function tip(tag, q) {
    var p = q.p || {}, a = p.a, b = p.b;
    return {
      'divide-across': a ? 'The answer counts groups of ' + raw(b) + '. Pieces divided by pieces of the same size leave a number of groups: keep no denominator from the pieces.' : 'The answer counts groups: pieces divided by pieces of the same size give a whole number of groups, not a fraction of those pieces.',
      'flip-wrong': a ? 'Flip the divisor (the second fraction, ' + raw(b) + '), not the first, and check the order of the division: quotient × ' + raw(b) + ' must give ' + raw(a) + '.' : 'Flip the divisor, the second fraction, and keep the order of the division. The multiplication check catches a wrong flip.',
      'div-makes-smaller': a && val(b) < 1 ? raw(b) + ' is less than 1, so more than ' + raw(a) + ' groups of it fit in ' + raw(a) + ': dividing by a number less than 1 gives a bigger answer.' : 'Dividing does not always make smaller: dividing by a number less than 1 gives a bigger answer.',
      'rem-wrong-whole': 'Measure the leftover in groups, not in wholes: compare it with ' + (b ? raw(b) : 'the divisor') + ', the size of one group.',
      'div-as-mult': 'Dividing by a fraction asks how many fit (or how much for one whole). Multiplying by it takes a part. They are different.',
      'slip': q.slipTip || 'Close! Picture the groups laid along the amount, then check each step.'
    }[tag] || '';
  }

  /* ---------- question builders ---------- */
  function dialQ(o) {
    var q = { p: o.p, ans: o.ans, kind: o.kind, level: o.level, key: o.key, places: ['t', 'o'], tools: [], text: o.text, say: spk(o.say || o.text), eq: o.eq || null, D: o.D, U: o.U, ask: o.ask, slipTip: o.slipTip };
    var wr = o.wrongs || {}; delete wr[q.ans];
    q.check = function (v) { return v === q.ans; };
    q.detect = function (v) { if (v === q.ans) return null; return wr[v] || (o.more && o.more(v)) || 'slip'; };
    q.tip = function (tag) { return tip(tag, q); };
    q.explain = { steps: o.steps };
    if (o.efig) q.explain.fig = o.efig;
    if (o.fig) q.fig = o.fig;
    return q;
  }
  // opts [{ v (value [n, d]) or t (text), ok, tag, s (suffix after a value) }]; values are compared, so no two choices are equal
  function choiceQ(q, opts, R, keep) {
    var seen = {}; opts = opts.filter(function (o) { var k = o.v ? 'v' + val(o.v).toFixed(9) : 't' + o.t; if (seen[k]) return false; seen[k] = 1; return true; });
    if (!keep) opts = shuffle(opts, R);
    q.input = 'choice'; q.tools = q.tools || [];
    q.choices = opts.map(function (o) { return o.t != null ? o.t : str(o.v) + (o.s || ''); });
    q.vals = opts.map(function (o) { return o.v ? val(o.v) : null; });
    q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true);
    q.check = function (i) { return i === q.ans; };
    q.detect = function (i) { return opts[i] && !opts[i].ok ? opts[i].tag || 'slip' : null; };
    q.tip = function (tag) { return tip(tag, q); };
    return q;
  }
  function lv(score) { return score < 40 ? 1 : score < 80 ? 2 : 3; }
  function steps(a, b, more) {
    var I = info(a, b), out = [];
    if (I.u > 1 && !(a[1] === I.u && b[1] === I.u)) out.push('In ' + ords(I.u) + ': ' + cap(a, b) + ' = ' + I.P + '/' + I.u + ' ÷ ' + I.G + '/' + I.u + '.');
    out.push(I.P + ' ÷ ' + I.G + (I.part ? ': ' + (I.full ? I.full + ' whole ' + (I.full === 1 ? 'group' : 'groups') + ' and ' : '') + raw(I.pf) + ' of a group.' : ' = ' + I.full + ' groups.'));
    out.push(cap(a, b) + ' = ' + str(I.q) + '. Check: ' + str(I.q) + ' × ' + raw(b) + ' = ' + raw(rd(a)) + '.');
    return (more || []).concat(out);
  }
  // a fraction right before a question mark ("fit in 3/4?") is written as a token, so "?" is not read as part of the denominator
  function fixQ(t) { return String(t).replace(/(^|[^\d\/{|])(?:(\d+) )?(\d+)\/(\d+)\?/g, function (m, pre, w, n, d) { return pre + '{{frac:' + (w ? w + '|' : '') + n + '|' + d + '}}?'; }); }
  function wrap(make) { return function (score, R, recent) { var q = make(score, R, recent); if (q) q.text = fixQ(q.text); return q; }; }

  /* ---------- number pools ---------- */
  // same denominator, a whole number of groups
  function genSame(R, level) { var d = pick(level === 1 ? [4, 5, 6, 8] : [5, 6, 8, 9, 10, 12], R), g = ri(1, Math.min(3, d - 1), R), k = ri(2, Math.max(2, Math.floor((d - 1) / g)), R); if (g * k >= d || k < 2) return null; return { a: [g * k, d], b: [g, d] }; }
  // a whole number divided by a fraction, a whole number of groups
  function genWhole(R, level) { var d = pick([2, 3, 4, 5, 6], R), n = ri(1, d - 1, R), k = ri(1, level === 1 ? 3 : 4, R); if (gcd(n, d) !== 1 || (k * d) % n) return null; var q = k * d / n; if (q < 2 || q > 20) return null; return { a: [k, 1], b: [n, d] }; }
  // unlike denominators, a whole number of groups
  function genUnlike(R) { var D = [2, 3, 4, 5, 6, 8, 9, 10, 12], da = pick(D, R), db = pick(D, R), u = lcm(da, db); if (da === db || u > 24) return null;
    var bn = ri(1, db - 1, R); if (gcd(bn, db) !== 1) return null; var G = bn * u / db, k = ri(2, 8, R), P = G * k; if (P >= 2 * u || P === u || (P * da) % u) return null; var an = P * da / u; if (gcd(an, da) !== 1) return null; return { a: [an, da], b: [bn, db] }; }
  // any proper fractions with a mixed (or less than 1) quotient
  function genMixed(R, level, allowLess) { var da = pick([2, 3, 4, 5, 6, 8, 10, 12], R), db = pick([2, 3, 4, 6, 8, 12], R), an = ri(1, da - 1, R), bn = ri(1, db - 1, R);
    if (gcd(an, da) !== 1 || gcd(bn, db) !== 1 || lcm(da, db) > (level === 1 ? 12 : 24)) return null; var I = info([an, da], [bn, db]); if (!I.part || (!allowLess && !I.full) || I.full > 6 || I.q[1] > 12 || I.q[0] > 60) return null; return { a: [an, da], b: [bn, db] }; }

  /* ---------- skill makers ---------- */
  var M = {};
  // 1. how many fit? whole-number answers, same denominator or a whole number divided by a fraction
  M.fit = function (score, R, recent) {
    var level = lv(score);
    var p = fresh(function (R) {
      var g = level === 3 && R() < 0.5 ? genWhole(R, level) : R() < (level === 1 ? 0.7 : 0.5) ? genSame(R, level) : genWhole(R, level); if (!g) return null;
      var form = level === 1 ? 'num' : level === 2 ? pick(['num', 'num', 'choice'], R) : pick(['choice', 'more', 'num'], R);
      if (form === 'more' && val(g.b) >= 1) form = 'num';
      return { a: g.a, b: g.b, form: form, key: 'f' + raw(g.a) + ':' + raw(g.b) + form };
    }, R, recent);
    return fitQ(p.a, p.b, p.form, level, p.key, R);
  };
  function fitQ(a, b, form, level, key, R) {
    var I = info(a, b), P = { a: a, b: b, want: 'q' }, c = cap(a, b), st = steps(a, b), efig = measX(a, b);
    if (form === 'choice') {
      var q = { p: P, kind: 'fit-choice', level: level, key: key, text: 'What is ' + c + '?', eq: [raw(a), '÷', raw(b), '=', '?'] }; q.say = spk(q.text);
      choiceQ(q, [{ v: I.q, ok: true }, { v: I.keep, tag: 'divide-across' }, { v: mul(a, b), tag: 'div-as-mult' }], R);
      q.explain = { steps: st, fig: efig }; return q;
    }
    if (form === 'more') {
      var q2 = { p: P, kind: 'fit-more', level: level, key: key, text: 'Without working it out: is ' + c + ' more than, less than or equal to ' + raw(a) + '?', eq: [raw(a), '÷', raw(b), '○', raw(a)] }; q2.say = spk(q2.text);
      choiceQ(q2, [{ t: 'More than ' + raw(a), ok: true }, { t: 'Less than ' + raw(a), tag: 'div-makes-smaller' }, { t: 'Equal to ' + raw(a), tag: 'slip' }], R, true);
      q2.slipTip = raw(b) + ' is less than 1, so each group is smaller than a whole and more groups fit.';
      q2.explain = { steps: [raw(b) + ' is less than 1, so more than ' + raw(a) + ' groups of it fit in ' + raw(a) + '.'].concat(st.slice(-1)), fig: efig }; return q2;
    }
    var w = {}; w[0] = 'div-makes-smaller'; if (I.keep[1] !== 1 && I.keep[0] < 100) w[I.keep[0]] = 'divide-across';
    return dialQ({ p: P, ans: I.q[0], ask: 'whole', kind: 'fit-num', level: level, key: key, text: (level === 1 ? 'How many groups of ' + raw(b) + ' fit in ' + raw(a) + '? ' : '') + 'Find ' + c + '.', eq: [raw(a), '÷', raw(b), '=', '?'], wrongs: w,
      slipTip: 'Write both in ' + ords(I.u) + ': ' + I.P + ' pieces, and ' + I.G + ' in each group.', steps: st, efig: efig, fig: level === 1 ? measF(a, b, false, { groups: 0 }) : null });
  }
  // 2. different denominators: rename in a common unit, then count
  M.unlike = function (score, R, recent) {
    var level = lv(score);
    var p = fresh(function (R) {
      var g = genUnlike(R); if (!g) return null;
      var form = level === 1 ? pick(['count', 'num'], R) : level === 2 ? pick(['unit', 'count', 'num'], R) : pick(['unit', 'num', 'choice'], R);
      return { a: g.a, b: g.b, form: form, key: 'u' + raw(g.a) + ':' + raw(g.b) + form };
    }, R, recent);
    return unlikeQ(p.a, p.b, p.form, level, p.key, R);
  };
  function unlikeQ(a, b, form, level, key, R) {
    var I = info(a, b), P = { a: a, b: b, want: 'q' }, c = cap(a, b), st = steps(a, b), efig = measX(a, b), q;
    if (form === 'unit') {
      q = { p: P, kind: 'unlike-unit', level: level, key: key, text: 'Which pieces measure both ' + raw(a) + ' and ' + raw(b) + ' exactly?', eq: [raw(a), '÷', raw(b)] }; q.say = spk(q.text);
      var opts = [{ t: ords(I.u), ok: true }], used = {}; used[I.u] = 1;
      [Math.min(a[1], b[1]), a[1] + b[1], I.u * 2 + 1].forEach(function (d) { if (!used[d] && d > 1 && I.u % d !== 0 && d !== I.u) { used[d] = 1; opts.push({ t: ords(d), tag: 'slip' }); } });
      if (opts.length < 2) opts.push({ t: ords(I.u + 1), tag: 'slip' });
      choiceQ(q, opts.slice(0, 3), R); q.U = I.u;
      q.slipTip = 'The pieces must fit a whole number of times into both ' + ords(a[1]) + ' and ' + ords(b[1]) + ': try ' + ords(I.u) + '.';
      q.explain = { steps: st, fig: efig }; return q;
    }
    if (form === 'count') {
      var wc = {}; wc[b[0]] = 'slip';
      return dialQ({ p: P, ans: I.G, ask: 'G', U: I.u, kind: 'unlike-count', level: level, key: key, text: 'Write both in ' + ords(I.u) + ': ' + c + ' = ' + I.P + '/' + I.u + ' ÷ ?/' + I.u, eq: [raw(a), '÷', raw(b), '=', I.P + '/' + I.u, '÷', '?/' + I.u], wrongs: wc,
        slipTip: raw(b) + ' = ? ' + ords(I.u) + ': multiply the top and bottom by ' + (I.u / b[1]) + '.', steps: st, efig: efig, fig: level === 1 ? measF(a, b, false, { groups: 0 }) : null });
    }
    if (form === 'choice') {
      q = { p: P, kind: 'unlike-choice', level: level, key: key, text: 'What is ' + c + '?', eq: [raw(a), '÷', raw(b), '=', '?'] }; q.say = spk(q.text);
      choiceQ(q, [{ v: I.q, ok: true }, { v: I.keep, tag: 'divide-across' }, { v: inv(I.q), tag: 'flip-wrong' }, { v: mul(a, b), tag: 'div-as-mult' }].slice(0, 3), R);
      q.explain = { steps: st, fig: efig }; return q;
    }
    var w = {}; w[0] = 'div-makes-smaller'; w[I.u] = 'divide-across';
    return dialQ({ p: P, ans: I.q[0], ask: 'whole', kind: 'unlike-num', level: level, key: key, text: (level === 1 ? 'Cut into ' + ords(I.u) + ' and count the groups. ' : '') + 'Find ' + c + '.', eq: [raw(a), '÷', raw(b), '=', '?'], wrongs: w,
      slipTip: I.P + ' ' + ords(I.u) + ' ÷ ' + I.G + ' ' + ords(I.u) + ' = ' + I.P + ' ÷ ' + I.G + '.', steps: st, efig: efig, fig: level === 1 ? measF(a, b, false, { groups: 0 }) : null });
  }
  // 3. one group and part of another
  M.part = function (score, R, recent) {
    var level = lv(score);
    var p = fresh(function (R) {
      var g = genMixed(R, level, level === 3); if (!g) return null;
      var I = info(g.a, g.b), form = level === 1 ? pick(['whole', 'choice'], R) : level === 2 ? pick(['choice', 'partof', 'whole'], R) : pick(['choice', 'partof', 'num'], R);
      if (form === 'whole' && !I.full) form = 'choice';
      if (form === 'num' && I.q[1] > 12) form = 'choice';
      return { a: g.a, b: g.b, form: form, key: 'p' + raw(g.a) + ':' + raw(g.b) + form };
    }, R, recent);
    return partQ(p.a, p.b, p.form, level, p.key, R);
  };
  function partQ(a, b, form, level, key, R) {
    var I = info(a, b), P = { a: a, b: b, want: 'q' }, c = cap(a, b), st = steps(a, b), efig = measX(a, b), q;
    if (form === 'choice') {
      q = { p: P, kind: 'part-choice', level: level, key: key, text: 'What is ' + c + '?', eq: [raw(a), '÷', raw(b), '=', '?'] }; q.say = spk(q.text);
      choiceQ(q, [{ v: I.q, ok: true }, { v: I.wrongWhole, tag: 'rem-wrong-whole' }, { v: inv(I.q), tag: 'flip-wrong' }, { v: mul(a, b), tag: 'div-as-mult' }].slice(0, 3), R);
      q.explain = { steps: st, fig: efig }; if (level === 1) q.fig = measF(a, b, false, { groups: 0 }); return q;
    }
    if (form === 'partof') {
      q = { p: { a: a, b: b, want: 'pf' }, kind: 'part-partof', level: level, key: key, text: c + ': ' + (I.full ? I.full + (I.full === 1 ? ' whole group fits' : ' whole groups fit') : 'not even one whole group fits') + ' and ' + raw(I.left) + ' is left. What fraction of a group is the ' + raw(I.left) + ' left?' }; q.say = spk(q.text);
      choiceQ(q, [{ v: I.pf, ok: true, s: ' of a group' }, { v: I.left, tag: 'rem-wrong-whole', s: ' of a group' }, { v: rd([I.part, I.P]), tag: 'slip', s: ' of a group' }], R);
      q.slipTip = 'One group is ' + I.G + ' pieces of 1/' + I.u + '; ' + I.part + ' of them are left.';
      q.explain = { steps: st, fig: efig }; if (level < 3) q.fig = measF(a, b, false, { groups: 0 }); return q;
    }
    if (form === 'num') { // a ÷ b = ?/qd
      var w = {}; w[I.wrongWhole[0]] = I.wrongWhole[1] === I.q[1] ? 'rem-wrong-whole' : 'slip'; if (inv(I.q)[1] === I.q[1]) w[I.q[1]] = 'flip-wrong';
      return dialQ({ p: P, ans: I.q[0], ask: 'num', D: I.q[1], kind: 'part-num', level: level, key: key, text: 'Find the missing number: ' + c + ' = ?/' + I.q[1], eq: [raw(a), '÷', raw(b), '=', '?/' + I.q[1]], wrongs: w,
        slipTip: 'Count the groups as ' + ords(I.q[1]) + ' of a group.', steps: st, efig: efig });
    }
    var w2 = {}; w2[I.full + 1] = 'slip';
    return dialQ({ p: P, ans: I.full, ask: 'mixw', kind: 'part-whole', level: level, key: key, text: 'How many whole groups fit? Find the missing number: ' + c + ' = ? ' + raw(I.pf), eq: [raw(a), '÷', raw(b), '=', '? ' + raw(I.pf)], wrongs: w2,
      slipTip: I.full + ' groups of ' + I.G + ' pieces use ' + I.full * I.G + ' of the ' + I.P + ' pieces.', steps: st, efig: efig, fig: level === 1 ? measF(a, b, false, { groups: 0 }) : null });
  }
  // 4. how much for one? (the partitive meaning)
  var PERC = [
    { item: 'jar', word: 'cups', s: ' cups', s1: ' cup', t: function (a, b) { return raw(a) + ' cup of rice fills ' + raw(b) + ' of a jar. How much rice fills the whole jar?'; } },
    { item: 'jug', word: 'litres', s: ' L', s1: ' L', t: function (a, b) { return raw(a) + ' L of juice fills ' + raw(b) + ' of a jug. How much juice fills the whole jug?'; } },
    { item: 'tank', word: 'hours', s: ' hours', s1: ' hour', t: function (a, b) { return 'A tap fills ' + raw(b) + ' of a tank in ' + raw(a) + ' hour. How long does it take to fill the whole tank?'; } },
    { item: 'wall', word: 'kg', s: ' kg', s1: ' kg', t: function (a, b) { return raw(a) + ' kg of paint covers ' + raw(b) + ' of a wall. How much paint covers the whole wall?'; } }
  ];
  function genPer(R, level) { var d = pick(level === 1 ? [2, 3, 4] : [2, 3, 4, 5, 6], R), c = ri(1, d - 1, R), ad = pick([2, 3, 4, 5, 6, 8], R), an = ri(1, ad - 1, R); if (gcd(c, d) !== 1 || gcd(an, ad) !== 1) return null; if (level === 1 && c > 1 && an % c) return null; var q = quo([an, ad], [c, d]); if (q[1] > 12 || q[0] > 40 || Math.abs(val(q) - val([an, ad])) < 1e-9) return null; return { a: [an, ad], b: [c, d] }; }
  M.perone = function (score, R, recent) {
    var level = lv(score);
    var p = fresh(function (R) {
      var g = genPer(R, level); if (!g) return null;
      var form = level === 1 ? pick(['num', 'choice'], R) : level === 2 ? pick(['choice', 'one', 'num'], R) : pick(['choice', 'one', 'num'], R);
      if (form === 'one' && g.b[0] === 1) form = 'choice';
      return { a: g.a, b: g.b, form: form, ctx: ri(0, PERC.length - 1, R), key: 'o' + raw(g.a) + ':' + raw(g.b) + form };
    }, R, recent);
    return perQ(p.a, p.b, p.form, level, p.key, R, p.ctx);
  };
  function perSteps(a, b, C) {
    var one = rd([a[0], a[1] * b[0]]), q = quo(a, b);
    return [raw(a) + C.s1 + ' fills ' + b[0] + ' of the ' + b[1] + ' parts' + (b[0] > 1 ? ', so one part takes ' + raw(a) + ' ÷ ' + b[0] + ' = ' + str(one) + '.' : ': one part takes ' + raw(a) + '.'),
      'The whole ' + C.item + ' is ' + b[1] + ' parts: ' + b[1] + ' × ' + str(one) + ' = ' + str(q) + '.', cap(a, b) + ' = ' + raw(a) + ' × ' + b[1] + '/' + b[0] + ' = ' + str(q) + '.'];
  }
  function perQ(a, b, form, level, key, R, ci) {
    var C = PERC[(ci || 0) % PERC.length], q0 = quo(a, b), P = { a: a, b: b, want: 'q' }, st = perSteps(a, b, C), efig = perX(a, b, C.item, C.word), q;
    if (form === 'one') {
      var one = rd([a[0], a[1] * b[0]]);
      q = { p: { a: a, b: b, want: 'one' }, kind: 'per-one', level: level, key: key, text: raw(a) + C.s1 + ' fills ' + b[0] + ' of the ' + b[1] + ' equal parts of a ' + C.item + '. How much is that for one part?' }; q.say = spk(q.text);
      choiceQ(q, [{ v: one, ok: true, s: C.s1 }, { v: mul(a, [b[0], 1]), tag: 'div-as-mult', s: C.s }, { v: mul(a, b), tag: 'div-as-mult', s: C.s1 }], R);
      q.explain = { steps: st.slice(0, 1), fig: efig }; if (level === 2) q.fig = perF(a, b, false, C.item, C.word, { fill: b[0] }); return q;
    }
    if (form === 'choice') {
      q = { p: P, kind: 'per-choice', level: level, key: key, text: C.t(a, b) }; q.say = spk(q.text);
      choiceQ(q, [{ v: q0, ok: true, s: C.s }, { v: mul(a, b), tag: 'div-as-mult', s: C.s }, { v: quo(b, a), tag: 'flip-wrong', s: C.s }], R);
      q.explain = { steps: st, fig: efig }; if (level === 1) q.fig = perF(a, b, false, C.item, C.word); return q;
    }
    var w = {}, fl = quo(b, a); if (fl[1] === q0[1]) w[fl[0]] = 'flip-wrong'; var m = mul(a, b); if (m[1] === q0[1]) w[m[0]] = 'div-as-mult';
    return dialQ({ p: P, ans: q0[0], ask: 'num', D: q0[1], kind: 'per-num', level: level, key: key, text: C.t(a, b) + ' Find the missing number: ' + cap(a, b) + ' = ?/' + q0[1], eq: [raw(a), '÷', raw(b), '=', '?/' + q0[1]], wrongs: w,
      slipTip: 'Find one part first (÷ ' + b[0] + '), then all ' + b[1] + ' parts (× ' + b[1] + ').', steps: st, efig: efig, fig: level === 1 ? perF(a, b, false, C.item, C.word) : null });
  }
  // 5. the common-denominator method, symbols only
  M.common = function (score, R, recent) {
    var level = lv(score);
    var p = fresh(function (R) {
      var g = R() < 0.4 ? genUnlike(R) : genMixed(R, level === 1 ? 1 : 2, level === 3); if (!g || g.a[1] === g.b[1] && level > 1 && R() < 0.7) return null;
      var form = level === 1 ? pick(['count', 'rename'], R) : level === 2 ? pick(['count', 'choice', 'rename'], R) : pick(['choice', 'count', 'choice'], R);
      if (form === 'rename' && g.a[1] === g.b[1]) form = 'count';
      return { a: g.a, b: g.b, form: form, key: 'c' + raw(g.a) + ':' + raw(g.b) + form };
    }, R, recent);
    return commonQ(p.a, p.b, p.form, level, p.key, R);
  };
  function commonQ(a, b, form, level, key, R) {
    var I = info(a, b), P = { a: a, b: b, want: 'q' }, c = cap(a, b), st = steps(a, b), efig = measX(a, b), q, ren = I.P + '/' + I.u + ' ÷ ' + I.G + '/' + I.u;
    if (form === 'rename') {
      q = { p: P, kind: 'common-rename', level: level, key: key, text: 'Write ' + c + ' with the common denominator ' + I.u + '.', eq: [raw(a), '÷', raw(b)] }; q.say = spk(q.text);
      choiceQ(q, [{ t: ren, ok: true }, { t: a[0] + '/' + I.u + ' ÷ ' + b[0] + '/' + I.u, tag: 'slip' }, { t: I.P + '/' + I.u + ' ÷ ' + b[0] + '/' + I.u, tag: 'slip' }], R); q.U = I.u; q.ren = ren;
      q.slipTip = 'Multiply the top and the bottom of each fraction by the same number to reach ' + ords(I.u) + '.';
      q.explain = { steps: st }; return q;
    }
    if (form === 'choice') {
      q = { p: P, kind: 'common-choice', level: level, key: key, text: c + ' = ' + ren + ' = ?', eq: [raw(a), '÷', raw(b), '=', ren, '=', '?'] }; q.say = spk(q.text);
      choiceQ(q, [{ v: I.q, ok: true }, { v: I.keep, tag: 'divide-across' }, { v: inv(I.q), tag: 'flip-wrong' }], R);
      q.explain = { steps: st, fig: efig }; return q;
    }
    var w = {}; w[I.u] = 'divide-across'; w[b[0]] = 'slip';
    return dialQ({ p: P, ans: I.G, ask: 'G', U: I.u, kind: 'common-count', level: level, key: key, text: 'Find the missing number: ' + c + ' = ' + I.P + '/' + I.u + ' ÷ ?/' + I.u + ' = ' + I.P + ' ÷ ?', eq: [raw(a), '÷', raw(b), '=', I.P + ' ÷ ?'], wrongs: w,
      slipTip: raw(b) + ' = ' + I.G + '/' + I.u + '. The count is ' + I.P + ' ÷ ' + I.G + '.', steps: st, efig: level === 1 ? efig : null });
  }
  // 6. multiply by the reciprocal, from the models
  M.recip = function (score, R, recent) {
    var level = lv(score);
    var p = fresh(function (R) {
      var g = R() < 0.5 ? genPer(R, 2) : genMixed(R, 2, true); if (!g || g.b[0] === g.b[1]) return null;
      var form = level === 1 ? pick(['num', 'which'], R) : level === 2 ? pick(['which', 'num', 'result'], R) : pick(['result', 'why', 'which', 'result'], R);
      if (form === 'num' && g.b[1] > 99) form = 'which';
      return { a: g.a, b: g.b, form: form, key: 'r' + raw(g.a) + ':' + raw(g.b) + form };
    }, R, recent);
    return recipQ(p.a, p.b, p.form, level, p.key, R);
  };
  function recipQ(a, b, form, level, key, R) {
    var q0 = quo(a, b), P = { a: a, b: b, want: 'q' }, c = cap(a, b), C = PERC[0];
    var st = [b[0] > 1 ? 'Dividing by ' + raw(b) + ' finds one part (÷ ' + b[0] + ') and then ' + b[1] + ' parts (× ' + b[1] + ').' : 'Dividing by ' + raw(b) + ' asks how much fills ' + b[1] + ' parts (× ' + b[1] + ').',
      '÷ ' + b[0] + ' then × ' + b[1] + ' is × ' + b[1] + '/' + b[0] + ', the reciprocal of ' + raw(b) + '.', c + ' = ' + raw(a) + ' × ' + b[1] + '/' + b[0] + ' = ' + str(q0) + '. Check: ' + str(q0) + ' × ' + raw(b) + ' = ' + raw(a) + '.'];
    var efig = val(b) < 1 ? perX(a, b, C.item, C.word) : null, q;
    if (form === 'which') {
      q = { p: P, kind: 'recip-which', level: level, key: key, text: 'Which multiplication gives the same answer as ' + c + '?', eq: [raw(a), '÷', raw(b)] }; q.say = spk(q.text);
      choiceQ(q, [{ t: raw(a) + ' × ' + b[1] + '/' + b[0], ok: true }, { t: raw(a) + ' × ' + raw(b), tag: 'div-as-mult' }, { t: a[1] + '/' + a[0] + ' × ' + raw(b), tag: 'flip-wrong' }], R);
      q.explain = { steps: st }; if (efig) q.explain.fig = efig; if (level === 1 && efig) q.fig = perF(a, b, false, C.item, C.word); return q;
    }
    if (form === 'why') {
      q = { p: P, kind: 'recip-why', level: level, key: key, text: 'Why is dividing by ' + raw(b) + ' the same as multiplying by ' + b[1] + '/' + b[0] + '?' }; q.say = spk(q.text);
      choiceQ(q, [{ t: 'Split into ' + b[0] + ' (÷ ' + b[0] + '), then make ' + b[1] + ' parts (× ' + b[1] + ')', ok: true }, { t: 'Because you always flip the first fraction', tag: 'flip-wrong' }, { t: 'Because ' + raw(b) + ' and ' + b[1] + '/' + b[0] + ' are equal', tag: 'slip' }], R);
      q.slipTip = raw(b) + ' and ' + b[1] + '/' + b[0] + ' are not equal: one is less than 1 and the other more.'; q.explain = { steps: st }; if (efig) q.explain.fig = efig; return q;
    }
    if (form === 'result') {
      q = { p: P, kind: 'recip-result', level: level, key: key, text: 'What is ' + c + '?', eq: [raw(a), '÷', raw(b), '=', '?'] }; q.say = spk(q.text);
      choiceQ(q, [{ v: q0, ok: true }, { v: mul(a, b), tag: 'div-as-mult' }, { v: inv(q0), tag: 'flip-wrong' }], R);
      q.explain = { steps: st }; if (efig) q.explain.fig = efig; return q;
    }
    var w = {}; w[b[0]] = 'div-as-mult'; w[a[0]] = w[a[0]] || 'flip-wrong';
    return dialQ({ p: P, ans: b[1], ask: 'recip', kind: 'recip-num', level: level, key: key, text: 'Find the missing number: ' + c + ' = ' + raw(a) + ' × ?/' + b[0], eq: [raw(a), '÷', raw(b), '=', raw(a), '×', '?/' + b[0]], wrongs: w,
      slipTip: 'The reciprocal of ' + raw(b) + ' is ' + b[1] + '/' + b[0] + '.', steps: st, efig: efig, fig: level === 1 && efig ? perF(a, b, false, C.item, C.word) : null });
  }
  // 7. the multiplication check and estimating
  M.check = function (score, R, recent) {
    var level = lv(score);
    var p = fresh(function (R) {
      var g = R() < 0.3 ? genSame(R, 2) : genMixed(R, 2, true); if (!g) return null;
      var form = level === 1 ? pick(['which', 'value'], R) : level === 2 ? pick(['which', 'value', 'size'], R) : pick(['size', 'which', 'value', 'size'], R);
      return { a: g.a, b: g.b, form: form, big: level === 3 && R() < 0.4, key: 'k' + raw(g.a) + ':' + raw(g.b) + form };
    }, R, recent);
    var a = p.a, b = p.b;
    if (p.form === 'size' && p.big) b = [b[1] + b[0], b[1]]; // a divisor more than 1
    return checkQ(a, b, p.form, level, p.key, R);
  };
  function checkQ(a, b, form, level, key, R) {
    var q0 = quo(a, b), P = { a: a, b: b, want: 'q' }, c = cap(a, b), st = [c + ' = ' + str(q0) + '.', 'Check with multiplication: quotient × divisor = dividend, ' + str(q0) + ' × ' + raw(b) + ' = ' + raw(rd(a)) + '.'], q;
    if (form === 'which') {
      q = { p: P, kind: 'check-which', level: level, key: key, text: 'Which multiplication checks ' + c + ' = ' + str(q0) + '?', eq: [raw(a), '÷', raw(b), '=', str(q0)] }; q.say = spk(q.text);
      choiceQ(q, [{ t: str(q0) + ' × ' + raw(b) + ' = ' + raw(a), ok: true }, { t: raw(a) + ' × ' + raw(b) + ' = ' + str(mul(a, b)), tag: 'div-as-mult' }, { t: str(q0) + ' × ' + raw(a) + ' = ' + str(mul(q0, a)), tag: 'slip' }], R);
      q.slipTip = 'Groups × the size of one group = the amount: quotient × divisor.'; q.explain = { steps: st, fig: measX(a, b) }; return q;
    }
    if (form === 'size') {
      var less = val(b) > 1;
      q = { p: P, kind: 'check-size', level: level, key: key, text: 'Without working it out: is ' + c + ' more or less than ' + raw(a) + '?', eq: [raw(a), '÷', raw(b), '○', raw(a)], less: less }; q.say = spk(q.text);
      choiceQ(q, less ? [{ t: 'Less than ' + raw(a), ok: true }, { t: 'More than ' + raw(a), tag: 'slip' }] : [{ t: 'More than ' + raw(a), ok: true }, { t: 'Less than ' + raw(a), tag: 'div-makes-smaller' }], R, true);
      q.slipTip = raw(b) + ' is more than 1, so fewer than ' + raw(a) + ' groups of it fit.';
      q.explain = { steps: [raw(b) + (less ? ' is more than 1, so the quotient is less than ' : ' is less than 1, so the quotient is more than ') + raw(a) + '.', st[0]] }; return q;
    }
    // value: q × b = ?/d, the dividend in lowest terms
    var A = rd(a), w = {}; if (mul(q0, inv(b))[1] === A[1]) w[mul(q0, inv(b))[0]] = 'flip-wrong';
    return dialQ({ p: { a: a, b: b, want: 'a' }, ans: A[0], ask: 'checkn', D: A[1], kind: 'check-value', level: level, key: key, text: c + ' = ' + str(q0) + '. Check it: ' + str(q0) + ' × ' + raw(b) + ' = ?/' + A[1], eq: [str(q0), '×', raw(b), '=', '?/' + A[1]], wrongs: w,
      slipTip: 'Multiply the numerators and the denominators, then simplify.', steps: st, efig: level === 1 ? measX(a, b) : null });
  }
  // 8. find the mistake
  var MIST = ['keep', 'flip', 'whole', 'mult', 'smaller'];
  var NAMES = ['Noor', 'Mateo', 'Aiko', 'Kwame', 'Priya', 'Yusuf', 'Hana', 'Tomás', 'Reem', 'Arjun', 'Zara', 'Ji-ho', 'Lucía', 'Omar', 'Mei', 'Sami'];
  M.mistake = function (score, R, recent) {
    var level = lv(score);
    var p = fresh(function (R) {
      var type = pick(MIST, R), g = type === 'keep' ? genSame(R, 2) : type === 'whole' ? genMixed(R, 2, false) : type === 'smaller' ? genWhole(R, 2) : genMixed(R, 2, true);
      if (!g) return null;
      var I = info(g.a, g.b); if (type === 'whole' && rd(I.wrongWhole)[0] === I.q[0] && rd(I.wrongWhole)[1] === I.q[1]) return null;
      return { type: type, a: g.a, b: g.b, who: pick(NAMES, R), key: 'm' + type + raw(g.a) + raw(g.b) + level };
    }, R, recent);
    return mistakeQ(p, level, R);
  };
  function mistakeInfo(p) {
    var a = p.a, b = p.b, I = info(a, b), c = cap(a, b);
    return {
      keep: { tag: 'divide-across', wrong: I.keep, why: 'The answer counts groups of ' + raw(b) + ': ' + I.P + ' ÷ ' + I.G + ' = ' + str(I.q) + ', not ' + ords(I.u), claim: c + ' = ' + str(I.keep) },
      flip: { tag: 'flip-wrong', wrong: inv(I.q), why: 'Flip the divisor ' + raw(b) + ', not ' + raw(a) + ': ' + raw(a) + ' × ' + b[1] + '/' + b[0] + ' = ' + str(I.q), claim: c + ' = ' + a[1] + '/' + a[0] + ' × ' + raw(b) + ' = ' + str(inv(I.q)) },
      whole: { tag: 'rem-wrong-whole', wrong: I.wrongWhole, why: 'The ' + raw(I.left) + ' left is ' + raw(I.pf) + ' of a group of ' + raw(b) + ', so ' + str(I.q), claim: c + ' = ' + str(I.wrongWhole) },
      mult: { tag: 'div-as-mult', wrong: mul(a, b), why: raw(a) + ' × ' + raw(b) + ' takes a part; dividing asks how many fit: ' + str(I.q), claim: c + ' = ' + str(mul(a, b)) },
      smaller: { tag: 'div-makes-smaller', wrong: mul(a, b), why: raw(b) + ' is less than 1, so more than ' + raw(a) + ' groups fit: ' + str(I.q), claim: c + ' = ' + str(mul(a, b)) + ', because dividing makes smaller' }
    }[p.type];
  }
  function mistakeQ(p, level, R) {
    var X = mistakeInfo(p), I = info(p.a, p.b), q = { p: { a: p.a, b: p.b, want: 'q' }, kind: 'mistake-' + p.type, level: level, key: p.key, tools: [] }, who = p.who;
    var claim = who + ' says ' + X.claim + '.';
    if (level === 1) {
      q.text = claim + ' Is that right?'; q.say = spk(q.text);
      choiceQ(q, [{ t: 'No: ' + X.why.charAt(0).toLowerCase() + X.why.slice(1), ok: true }, { t: 'Yes, that is right', tag: X.tag }], R, true);
    } else if (level === 2) {
      q.text = claim + ' What is the right answer?'; q.say = spk(q.text);
      var opts = [], seen = {};
      [{ v: I.q, ok: true }, { v: X.wrong, tag: X.tag }, { v: inv(I.q), tag: 'flip-wrong' }, { v: mul(p.a, p.b), tag: 'div-as-mult' }, { v: I.keep, tag: 'divide-across' }].forEach(function (o) { var k = val(o.v).toFixed(9); if (!seen[k]) { seen[k] = 1; opts.push(o); } });
      choiceQ(q, opts.slice(0, 3), R);
    } else {
      q.text = claim + ' What went wrong?'; q.say = spk(q.text);
      var alt = { 'divide-across': 'The common denominator should be kept', 'flip-wrong': 'The first fraction should be flipped', 'rem-wrong-whole': 'The leftover should be counted in wholes', 'div-as-mult': 'Dividing by a fraction is taking that fraction of it', 'div-makes-smaller': 'Dividing always makes smaller' };
      var pool = shuffle(Object.keys(alt).filter(function (t) { return t !== X.tag; }), R).slice(0, 2);
      choiceQ(q, [{ t: X.why, ok: true }].concat(pool.map(function (t) { return { t: alt[t], tag: t }; })), R);
    }
    q.explain = { steps: [X.why + '.', 'Check: ' + str(I.q) + ' × ' + raw(p.b) + ' = ' + raw(rd(p.a)) + '.'], fig: measX(p.a, p.b) };
    return q;
  }
  // 9. word problems: divide or multiply?
  var MEAS = [
    function (a, b, who) { return 'The running track at AISR is ' + raw(b) + ' km round. ' + who + ' runs ' + raw(a) + ' km. How many laps is that?'; },
    function (a, b, who) { return who + ' has ' + raw(a) + ' m of ribbon for a market stall in Riyadh. Each bow takes ' + raw(b) + ' m. How many bows can be made?'; },
    function (a, b, who) { return 'A jug holds ' + raw(a) + ' L of juice for sports day. Each glass takes ' + raw(b) + ' L. How many glasses can ' + who + ' fill?'; },
    function (a, b, who) { return 'A recipe needs ' + raw(b) + ' cup of flour for each batch. ' + who + ' has ' + raw(a) + ' cup. How many batches can be made?'; }
  ];
  var TIMES = [
    function (a, b, who) { return 'A recipe needs ' + raw(a) + ' cup of milk. ' + who + ' makes ' + raw(b) + ' of the recipe. How much milk is needed?'; },
    function (a, b, who) { return who + ' has ' + raw(a) + ' m of ribbon and uses ' + raw(b) + ' of it. How many metres is that?'; }
  ];
  M.stories = function (score, R, recent) {
    var level = lv(score);
    var p = fresh(function (R) {
      var kind = level === 1 ? pick(['meas', 'meas', 'per'], R) : level === 2 ? pick(['meas', 'mixed', 'per', 'op'], R) : pick(['mixed', 'per', 'op', 'op', 'meas'], R), g;
      if (kind === 'meas') g = R() < 0.5 ? genWhole(R, 2) : genUnlike(R) || genSame(R, 2);
      else if (kind === 'mixed') g = genMixed(R, 2, false);
      else if (kind === 'per') g = genPer(R, level);
      else g = genMixed(R, 2, true);
      if (!g) return null;
      return { kind: kind, a: g.a, b: g.b, t: ri(0, 7, R), who: pick(NAMES, R), key: 's' + kind + raw(g.a) + ':' + raw(g.b) };
    }, R, recent);
    var q, a = p.a, b = p.b, I = info(a, b);
    if (p.kind === 'meas') { q = fitQ(a, b, 'num', level, p.key, R); q.text = MEAS[p.t % MEAS.length](a, b, p.who); }
    else if (p.kind === 'mixed') { q = partQ(a, b, 'choice', 2, p.key, R); q.text = MEAS[p.t % MEAS.length](a, b, p.who); }
    else if (p.kind === 'per') { q = perQ(a, b, 'choice', 2, p.key, R, p.t); }
    else { // choose the operation: the same numbers, multiplying or dividing
      var times = p.t % 2 === 0, B = val(b) < 1 ? b : [b[1] - 1 || 1, b[1]];
      if (times) { q = { p: { a: a, b: B, want: 'prod' }, kind: 'story-times', level: level, key: p.key, tools: [], text: TIMES[p.t % TIMES.length](a, B, p.who) };
        choiceQ(q, [{ v: mul(a, B), ok: true }, { v: quo(a, B), tag: 'div-as-mult' }, { v: quo(B, a), tag: 'flip-wrong' }], R);
        q.explain = { steps: [raw(B) + ' of ' + raw(a) + ' is a part of it: multiply.', raw(a) + ' × ' + raw(B) + ' = ' + str(mul(a, B)) + '.'] }; }
      else { q = { p: { a: a, b: B, want: 'q' }, kind: 'story-div', level: level, key: p.key, tools: [], text: MEAS[p.t % MEAS.length](a, B, p.who) };
        choiceQ(q, [{ v: quo(a, B), ok: true }, { v: mul(a, B), tag: 'div-as-mult' }, { v: info(a, B).part ? info(a, B).wrongWhole : inv(quo(a, B)), tag: info(a, B).part ? 'rem-wrong-whole' : 'flip-wrong' }], R);
        q.explain = { steps: ['How many groups of ' + raw(B) + ' fit in ' + raw(a) + '? Divide.'].concat(steps(a, B).slice(-2)), fig: measX(a, B) }; }
      q.slipTip = 'Ask: is this a part of an amount (multiply) or how many fit (divide)?';
    }
    q.say = spk(q.text); q.kind = /^story-/.test(q.kind) ? q.kind : 'story-' + q.kind; q.fig = null; q.eq = null;
    return q;
  };

  /* ---------- re-deriving answers (each skill's audit) ---------- */
  function truth(p) { var a = p.a, b = p.b; if (!a || !b) return null; return p.want === 'one' ? val(a) / b[0] : p.want === 'prod' ? val(a) * val(b) : p.want === 'a' ? val(a) : p.want === 'pf' ? val(info(a, b).pf) : val(a) / val(b); }
  function audit(q) {
    var p = q.p || {}, v = truth(p), k = q.kind.replace(/^(mix|story)-/, '');
    if (v == null) return 'no truth';
    if (q.input === 'choice') {
      if (!(q.ans >= 0)) return 'no right choice';
      var vk = q.vals && q.vals[q.ans] != null;
      if (vk) { if (Math.abs(q.vals[q.ans] - v) > 1e-9) return 'choice key ' + q.choices[q.ans] + ' is not ' + v; for (var i = 0; i < q.vals.length; i++) if (i !== q.ans && q.vals[i] != null && Math.abs(q.vals[i] - v) < 1e-9) return 'two right values'; }
      var ch = q.choices[q.ans], I = info(p.a, p.b);
      if (k === 'fit-more' && !/^More/.test(ch)) return 'more key';
      if (k === 'check-size' && (val(p.a) / val(p.b) < val(p.a)) !== /^Less/.test(ch)) return 'size key';
      if (k === 'check-which' && ch !== str(quo(p.a, p.b)) + ' × ' + raw(p.b) + ' = ' + raw(p.a)) return 'check key';
      if (k === 'check-which' && Math.abs(val(quo(p.a, p.b)) * val(p.b) - val(p.a)) > 1e-9) return 'check math';
      if (k === 'recip-which' && ch !== raw(p.a) + ' × ' + p.b[1] + '/' + p.b[0]) return 'recip key';
      if (k === 'recip-why' && !/^Split into/.test(ch)) return 'why key';
      if (k === 'unlike-unit' && (ch !== ords(I.u) || q.U !== I.u)) return 'unit key';
      if (k === 'common-rename' && ch !== I.P + '/' + I.u + ' ÷ ' + I.G + '/' + I.u) return 'rename key';
      if (/^mistake-/.test(k) && !vk && !/^(No|The|Flip|\d)/.test(ch) && q.level !== 3) return 'mistake key';
      if (!vk && !/^(fit-more|check-size|check-which|recip-which|recip-why|unlike-unit|common-rename|mistake-)/.test(k)) return 'unchecked text choice ' + k;
      return '';
    }
    var ok = {
      whole: function () { return Math.abs(q.ans - v) < 1e-9; }, num: function () { return Math.abs(q.ans / q.D - v) < 1e-9; }, mixw: function () { return q.ans === Math.floor(v + 1e-9) && v - q.ans < 1; },
      G: function () { var u = q.U; return u % p.a[1] === 0 && u % p.b[1] === 0 && q.ans === p.b[0] * u / p.b[1] && Math.abs((p.a[0] * u / p.a[1]) / q.ans - v) < 1e-9; },
      recip: function () { return q.ans === p.b[1] && Math.abs(val(p.a) * p.b[1] / p.b[0] - v) < 1e-9; },
      checkn: function () { return Math.abs(q.ans / q.D - v) < 1e-9 && Math.abs(val(quo(p.a, p.b)) * val(p.b) - v) < 1e-9; }
    }[q.ask];
    if (!ok) return 'unknown ask ' + q.ask;
    return ok() ? '' : q.ask + ' answer ' + q.ans + ' is wrong for ' + JSON.stringify(p);
  }

  /* ---------- whiteboard (600 x 340) ---------- */
  function Tx(x, y, t, cls, anchor) { return { t: 'text', x: Math.round(x), y: Math.round(y), 'text-anchor': anchor || 'middle', cls: cls || '', txt: String(t) }; }
  function R_(x, y, w, h, cls) { return { t: 'rect', x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, width: Math.round(w * 10) / 10, height: Math.round(h * 10) / 10, cls: cls }; }
  function Ln(x1, y1, x2, y2, cls) { return { t: 'line', x1: Math.round(x1 * 10) / 10, y1: Math.round(y1 * 10) / 10, x2: Math.round(x2 * 10) / 10, y2: Math.round(y2 * 10) / 10, cls: cls || '' }; }
  function Arc(x1, x2, y, h, cls) { return { t: 'path', d: 'M' + Math.round(x1) + ' ' + y + ' Q' + Math.round((x1 + x2) / 2) + ' ' + Math.round(y - 2 * h) + ' ' + Math.round(x2) + ' ' + y, cls: cls || 'hop' }; }
  // measuring: the divisor piece, the dividend bar in a common unit, groups laid one by one, hops on a number line
  function boardMeasure(a, b, fade, head) {
    var I = info(a, b), A = val(a), B = val(b), W = Math.max(1, Math.ceil(Math.max(A, I.need * B) - 1e-9)), X0 = 40, L = 520, sc = L / W, steps = [], i, j, c = cap(a, b);
    function X(v) { return X0 + v * sc; }
    var yP = 66, hP = 26, yB = 108, hB = 48, yL = 222, s0 = [];
    if (!head) s0.push(Tx(X0 - 20, 44, c, '', 'start'));
    s0.push(R_(X(0), yP, B * sc, hP, 'fs-wb1')); if (X(B) + 190 < 590) s0.push(Tx(X(B) + 14, yP + 22, raw(b) + ' = 1 group', 'small', 'start'));
    s0.push(R_(X0, yB, L, hB, 'fs-wbp')); s0.push(R_(X(0), yB, A * sc, hB, 'fs-wb0'));
    for (j = 1; j < W; j++) s0.push(Ln(X(j), yB, X(j), yB + hB));
    s0.push(Ln(X0, yL, X0 + L, yL, 'axis')); for (j = 0; j <= W; j++) { s0.push(Ln(X(j), yL - 10, X(j), yL + 10, 'axis')); if (Math.abs(X(j) - X(A)) > (a[0] > a[1] ? 44 : 30) || Math.abs(A - Math.round(A)) < 1e-9) s0.push(Tx(X(j), yL + 34, j, 'tick')); }
    if (Math.abs(A - Math.round(A)) > 1e-9) s0.push(Tx(X(A), yL + 38, raw(a), 'small'));
    steps.push({ say: spk((head ? 'Here is the picture. ' : 'Let’s work out ' + c + '. ') + 'It asks: how many groups of ' + raw(b) + ' fit in ' + raw(a) + '? The blue bar is ' + raw(a) + '; the yellow piece is one group.'), ink: s0 });
    var cuts = []; if (I.u * W <= 60) for (j = 1; j < I.u * W; j++) if (j % I.u) { cuts.push(Ln(X(j / I.u), yB, X(j / I.u), yB + hB, 'fs-wbd')); }
    for (j = 1; j < I.G; j++) cuts.push(Ln(X(j / I.u), yP, X(j / I.u), yP + hP));
    var ren = I.u > 1 && !(a[1] === I.u && b[1] === I.u);
    if (ren) cuts.push(Tx(580, 44, '= ' + I.P + '/' + I.u + ' ÷ ' + I.G + '/' + I.u, 'small', 'end'));
    steps.push({ say: spk('Cut the wholes into ' + ords(I.u) + ': they measure both. ' + raw(a) + ' is ' + I.P + ' pieces and one group is ' + I.G + (I.G === 1 ? ' piece.' : ' pieces.')), ink: cuts });
    var g1 = [], g2 = [];
    for (i = 0; i < I.need; i++) {
      var e = Math.min((i + 1) * B, A), x1 = X(i * B), x2 = X(e), part = (i + 1) * B > A + 1e-9, ink = i === 0 ? g1 : g2;
      ink.push(R_(x1 + 2, yB + 6, x2 - x1 - 4, hB - 12, i % 2 ? 'fs-wb3' : 'fs-wb1'));
      if (part) ink.push(R_(x2 + 2, yB + 6, X((i + 1) * B) - x2 - 4, hB - 12, 'fs-wbd'));
      else if (x2 - x1 >= 26) ink.push(Tx((x1 + x2) / 2, yB + hB / 2 + 8, i + 1, 'tick'));
      ink.push(Arc(x1, x2, yL - 4, Math.min(20, (x2 - x1) * 0.4 + 3), 'hop'));
    }
    steps.push({ say: spk('Lay the first group of ' + raw(b) + ' along the bar, and hop the same length on the number line.'), ink: g1 });
    if (g2.length) steps.push({ say: spk(I.part ? 'Keep laying groups. The last one only partly fits: its outline shows the rest of that group.' : 'Keep laying groups until the bar is covered.'), ink: g2 });
    if (fade >= 1) steps.push({ say: spk('Your turn: how many groups, and what part of a group? Think, then press Next.'), ink: [] });
    var res = [Tx(X0 - 20, 296, I.P + ' ÷ ' + I.G + ' = ' + str(I.q), 'small', 'start')];
    steps.push({ say: spk(I.part ? I.full + ' whole ' + (I.full === 1 ? 'group' : 'groups') + ', and ' + I.part + ' of the ' + I.G + ' pieces of another: ' + raw(I.pf) + ' of a group. So ' + I.P + ' ÷ ' + I.G + ' = ' + str(I.q) + '.' : I.full + ' groups fit exactly: ' + I.P + ' ÷ ' + I.G + ' = ' + I.full + '.'), ink: res });
    steps.push({ say: spk(c + ' = ' + str(I.q) + '. Check: ' + str(I.q) + ' × ' + raw(b) + ' = ' + raw(rd(a)) + '.'), ink: [Tx(580, 296, c + ' = ' + str(I.q), 'small good', 'end'), Tx(580, 330, 'Check: ' + str(I.q) + ' × ' + raw(b) + ' = ' + raw(rd(a)), 'small', 'end')] });
    return steps;
  }
  // how much for one: the container cut into d parts, the amount in c of them, split, then fill the rest
  function boardPer(a, b, fade, recip, head) {
    var c0 = b[0], d = b[1], X0 = 40, L = 520, pw = L / d, yB = 116, hB = 56, steps = [], j, one = rd([a[0], a[1] * c0]), q0 = quo(a, b), C = cap(a, b);
    var s0 = []; if (!head) s0.push(Tx(X0 - 20, 44, C, '', 'start'));
    s0.push(R_(X0, yB, L, hB, 'fs-wbp')); s0.push(R_(X0, yB, c0 * pw, hB, 'fs-wb0'));
    for (j = 1; j < d; j++) s0.push(Ln(X0 + j * pw, yB + 6, X0 + j * pw, yB + hB - 6, 'fs-wbd'));
    s0.push(Ln(X0, yB - 10, X0 + c0 * pw, yB - 10)); s0.push(Tx(X0 + c0 * pw / 2, yB - 20, raw(a) + ' cup', 'small'));
    s0.push(Tx(X0 + L / 2, yB + hB + 34, '1 jar', 'tick'));
    steps.push({ say: spk((head ? 'Here is the picture. ' : 'Let’s work out ' + C + '. ') + raw(a) + ' cup fills ' + raw(b) + ' of a jar. How much fills the whole jar? The jar has ' + d + ' parts, and the ' + raw(a) + ' cup fills ' + c0 + ' of them.'), ink: s0 });
    var s1 = []; for (j = 1; j < c0; j++) s1.push(Ln(X0 + j * pw, yB, X0 + j * pw, yB + hB));
    if (pw >= 60) for (j = 0; j < c0; j++) s1.push(Tx(X0 + (j + 0.5) * pw, yB + hB / 2 + 8, str(one), 'small'));
    s1.push(Tx(X0 - 20, 258, 'one part: ' + raw(a) + ' ÷ ' + c0 + ' = ' + str(one), 'small', 'start'));
    steps.push({ say: spk(c0 > 1 ? 'Split the ' + raw(a) + ' cup into its ' + c0 + ' parts: ' + raw(a) + ' ÷ ' + c0 + ' = ' + str(one) + ' in each.' : 'One part holds ' + raw(a) + ' cup.'), ink: s1 });
    if (fade >= 1) steps.push({ say: spk('Your turn: how much fills all ' + d + ' parts? Think, then press Next.'), ink: [] });
    var s2 = [R_(X0 + c0 * pw, yB, (d - c0) * pw, hB, 'fs-wb2')]; for (j = c0; j < d; j++) { s2.push(Ln(X0 + j * pw, yB, X0 + j * pw, yB + hB)); if (pw >= 60) s2.push(Tx(X0 + (j + 0.5) * pw, yB + hB / 2 + 8, str(one), 'small')); }
    s2.push(Tx(X0 - 20, 292, 'whole jar: ' + d + ' × ' + str(one) + ' = ' + str(q0), 'small', 'start'));
    steps.push({ say: spk('Fill the other parts. The whole jar is ' + d + ' parts: ' + d + ' × ' + str(one) + ' = ' + str(q0) + '.'), ink: s2 });
    steps.push({ say: spk((recip ? 'We divided by ' + c0 + ' and multiplied by ' + d + ': that is multiplying by ' + d + '/' + c0 + ', the reciprocal of ' + raw(b) + '. ' : '') + C + ' = ' + str(q0) + '.'), ink: [Tx(580, 326, C + ' = ' + raw(a) + ' × ' + d + '/' + c0 + ' = ' + str(q0), 'small good', 'end')] });
    return steps;
  }
  // an incorrect example to critique, then the model
  function boardMistake(p) {
    var X = mistakeInfo(p), first = 'Sam says ' + X.claim.replace(/, because.*$/, '');
    var model = boardMeasure(p.a, p.b, 0, true);
    var head = { say: spk(first + '. Let’s check with a picture.'), ink: [Tx(20, 40, '✗ ' + X.claim.replace(/, because.*$/, ''), 'small red', 'start')] };
    return [head].concat(model).concat([{ say: spk(X.why + '.'), ink: [] }]);
  }
  function boardAudit(B) {
    if (B.steps.length < 4) return 'too few steps';
    var bad = '';
    B.steps.forEach(function (s) { s.ink.forEach(function (sh) { var xs = [sh.x, sh.x1, sh.x2, sh.cx].filter(function (v) { return v != null; }), ys = [sh.y, sh.y1, sh.y2, sh.cy].filter(function (v) { return v != null; }); if (sh.width != null) xs.push(sh.x + sh.width); if (sh.height != null) ys.push(sh.y + sh.height); if (xs.some(function (v) { return v < -1 || v > 601 || isNaN(v); }) || ys.some(function (v) { return v < -1 || v > 341 || isNaN(v); })) bad = 'shape off the board'; }); });
    return bad;
  }
  // a whiteboard for a question: the same kind, other numbers
  function boardFor(q, R) {
    var p = q.p || {}, lvl = q.level || 1, fade = Math.min(1, lvl - 1), k = (q.kind || '').replace(/^(mix|story)-/, ''), g, n;
    function other(gen) { for (n = 0; n < 60; n++) { g = gen(); if (g && !(raw(g.a) === raw(p.a || [0, 1]) && raw(g.b) === raw(p.b || [0, 1]))) return g; } return g || { a: [3, 4], b: [1, 2] }; }
    function small(G) { return G && info(G.a, G.b).u * Math.max(1, Math.ceil(Math.max(val(G.a), info(G.a, G.b).need * val(G.b)) - 1e-9)) <= 24; }
    if (/^mistake-/.test(k)) {
      var type = k.slice(8), gg = other(function () { var x = type === 'keep' ? genSame(R, 1) : type === 'whole' ? genMixed(R, 1, false) : type === 'smaller' ? genWhole(R, 1) : genMixed(R, 1, true); if (!small(x)) return null; if (x && type === 'whole') { var I = info(x.a, x.b); if (val(I.wrongWhole) === val(I.q)) return null; } return x; });
      return { title: 'Find the mistake', steps: boardMistake({ type: type, a: gg.a, b: gg.b }) };
    }
    if (/^per-/.test(k)) { g = other(function () { var x = genPer(R, 1); return x && x.b[1] <= 6 ? x : null; }); return { title: 'How much fills the jar?', steps: boardPer(g.a, g.b, fade, false) }; }
    if (/^recip-/.test(k)) { g = other(function () { var x = genPer(R, 2); return x && x.b[0] > 1 && x.b[1] <= 6 ? x : null; }); return { title: 'Why multiply by the reciprocal?', steps: boardPer(g.a, g.b, fade, true) }; }
    if (/^story-times/.test(k)) { g = other(function () { var x = genMixed(R, 1, false); return small(x) ? x : null; }); return { title: 'Divide or multiply?', steps: [{ say: spk('A part of an amount means multiply. How many fit means divide. Here is a division to compare.'), ink: [Tx(20, 40, 'how many fit? → ÷', 'small', 'start')] }].concat(boardMeasure(g.a, g.b, fade, true)) }; }
    if (/^part-|^check-/.test(k)) { g = other(function () { var x = genMixed(R, 1, false); return small(x) ? x : null; }); return { title: k.indexOf('check') === 0 ? 'Divide, then check' : 'One group and part of another', steps: boardMeasure(g.a, g.b, fade) }; }
    if (/^unlike-|^common-/.test(k)) { g = other(function () { var x = R() < 0.5 ? genUnlike(R) : genMixed(R, 1, false); return small(x) && x.a[1] !== x.b[1] ? x : null; }); return { title: 'A common unit', steps: boardMeasure(g.a, g.b, fade) }; }
    g = other(function () { var x = R() < 0.5 ? genSame(R, 1) : genWhole(R, 1); return small(x) ? x : null; });
    return { title: 'How many fit?', steps: boardMeasure(g.a, g.b, fade) };
  }

  window.G23G6FD = { fixQ: fixQ, wrap: wrap, ri: ri, pick: pick, gcd: gcd, rd: rd, val: val, raw: raw, str: str, quo: quo, mul: mul, inv: inv, cap: cap, info: info, spk: spk, ords: ords, fig: fig, measF: measF, perF: perF, tip: tip, dialQ: dialQ, choiceQ: choiceQ,
    M: M, fitQ: fitQ, unlikeQ: unlikeQ, partQ: partQ, perQ: perQ, commonQ: commonQ, recipQ: recipQ, checkQ: checkQ, genSame: genSame, genWhole: genWhole, genUnlike: genUnlike, genMixed: genMixed, genPer: genPer,
    audit: audit, boardMeasure: boardMeasure, boardPer: boardPer, boardMistake: boardMistake, boardAudit: boardAudit, boardFor: boardFor };
})();
