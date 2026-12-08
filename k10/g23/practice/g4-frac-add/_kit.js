/* Shared kit for the g4-frac-add Practice to 100 skills (g23/practice/g4-frac-add/*.js): fractions with the same
   denominator and mixed numbers ({ w, n, d }); the lesson's misconception tags with tips (add-denominators,
   mixed-separate, no-regroup, borrow-ten, improper-wrong, mixed-convert, plus slip), so practice slips and lesson
   evidence speak the same language; one question maker per skill (the mixed review draws on all of them); pictures from
   the lesson's tool (G23Fig.funit: pieces on one scale, and the decompose strip of unit pieces), guarded so the checker
   runs without a DOM; and whiteboard sketches that draw the unit pieces above the symbols and say the unit ("3 eighths
   + 2 eighths = 5 eighths"), with stacked fractions on the board.
   Levels follow MANIPULATIVES-RESEARCH.md ("Grade 4: Adding fractions with like denominators"): L1 picture shown and
   linked, L2 picture on request (a 👀 button inside the question picture), L3 symbols only, L4 a reason, a mistake or a
   harder form; the mixed review is the interleaving level. Every dial question carries target and solve(v), so audit()
   re-derives its answer from the fraction values, not from the key. Exposed as window.G23G4FA. Our own questions. */
(function () {
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function fresh(gen, R, recent) { for (var g = 0; g < 120; g++) { var p = gen(R); if (p && recent.indexOf(p.key) < 0) return p; } for (var h = 0; h < 40; h++) { var p2 = gen(R); if (p2) return p2; } return null; }
  function lvl(score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; }
  function P(n, d) { return { w: 0, n: n, d: d }; }
  function M(w, n, d) { return { w: w, n: n, d: d }; }
  function val(p) { return p.w + p.n / p.d; }
  function imp(p) { return p.w * p.d + p.n; }
  function str(p) { return p.w && p.n ? p.w + ' ' + p.n + '/' + p.d : p.w ? String(p.w) : p.n + '/' + p.d; }
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function words(n) { var r = n % 100; return r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : ''); }
  var ORD = ['', 'whole', 'half', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth', 'thirteenth', 'fourteenth', 'fifteenth', 'sixteenth', 'seventeenth', 'eighteenth', 'nineteenth', 'twentieth', 'twenty-first', 'twenty-second', 'twenty-third', 'twenty-fourth'];
  function ords(d) { return d === 2 ? 'halves' : ORD[d] + 's'; }
  function unitName(n, d) { return n === 1 ? ORD[d] : ords(d); }
  function fw(n, d) { return words(n) + ' ' + unitName(n, d); }
  // what the browser voice reads: fractions and symbols in words
  function spk(t) {
    return String(t).replace(/(\d+) \?\/(\d+)/g, function (m, w, d) { return words(+w) + ' and how many ' + ords(+d); })
      .replace(/\? (\d+)\/(\d+)/g, function (m, n, d) { return 'how many wholes and ' + fw(+n, +d); })
      .replace(/(\d+) (\d+)\/(\d+)/g, function (m, w, n, d) { return words(+w) + ' and ' + fw(+n, +d); })
      .replace(/\?\/(\d+)/g, function (m, d) { return 'how many ' + ords(+d); })
      .replace(/(\d+)\/\?/g, function (m, n) { return words(+n) + ' over what number'; })
      .replace(/(\d+)\/(\d+)/g, function (m, n, d) { return fw(+n, +d); })
      .replace(/\? × /g, 'how many times ').replace(/ × /g, ' times ').replace(/ \+ /g, ' plus ').replace(/ − /g, ' minus ').replace(/ = /g, ' equals ')
      .replace(/ km\b/g, ' kilometres').replace(/ kg\b/g, ' kilograms').replace(/ m\b/g, ' metres').replace(/ L\b/g, ' litres');
  }
  // the teacher's rule: never a slash on screen. q.text, steps, tips and choice text are plain text in the runner
  // (textContent), so there fractions are written in words; q.eq, choicesHtml and pictures show them stacked.
  function tx(t) {
    return String(t).replace(/(\d+) \?\/(\d+)/g, function (m, w, d) { return w + ' and ? ' + ords(+d); })
      .replace(/\? (\d+)\/(\d+)/g, function (m, n, d) { return '? and ' + n + ' ' + unitName(+n, +d); })
      .replace(/(\d+) (\d+)\/(\d+)/g, function (m, w, n, d) { return w + ' and ' + n + ' ' + unitName(+n, +d); })
      .replace(/\?\/(\d+)/g, function (m, d) { return '? ' + ords(+d); })
      .replace(/(\d+)\/\?/g, function (m, n) { return n + ' over ?'; })
      .replace(/(\d+)\/(\d+) (km|kg|m|L)\b/g, function (m, n, d, u) { return n + ' ' + unitName(+n, +d) + ' of a ' + { km: 'kilometre', kg: 'kilogram', m: 'metre', L: 'litre' }[u]; })
      .replace(/(\d+)\/(\d+)/g, function (m, n, d) { return n + ' ' + unitName(+n, +d); });
  }
  // the same source with stacked fractions: {{frac}} tokens, which g23/practice.js and whiteboard.js draw as a numerator
  // over a bar over a denominator (2 3/4 is a mixed token). Used for the question, steps and tips; q.choices keep tx()
  // words (they are the spoken and accessible text) and show stacked through choicesHtml.
  function tq(t) {
    return String(t).replace(/(\d+|\?) (\d+|\?)\/(\d+)/g, function (m, w, n, d) { return '{{frac:' + w + '|' + n + '|' + d + '}}'; })
      .replace(/(\d+|\?)\/(\d+|\?)/g, function (m, n, d) { return '{{frac:' + n + '|' + d + '}}'; });
  }
  function fr(n, d) { return '<span class="fr-frac"><b>' + n + '</b><i>' + d + '</i></span>'; }
  function mx(p) { return p.w && p.n ? '<span class="fu-mix"><span class="fu-w">' + p.w + '</span>' + fr(p.n, p.d) + '</span>' : p.w ? '<span class="fu-w">' + p.w + '</span>' : fr(p.n, p.d); }
  function mxq(w, d) { return '<span class="fu-mix"><span class="fu-w">' + w + '</span>' + fr('?', d) + '</span>'; }
  function qmx(n, d) { return '<span class="fu-mix"><span class="fu-w">?</span>' + fr(n, d) + '</span>'; }

  /* ---------- pictures (built in the browser only; the checker never calls node()) ---------- */
  function html(fn) { return { node: function () { var d = document.createElement('div'); d.className = 'g4fa-fig'; d.style.cssText = 'width:100%;max-width:560px;margin:0 auto;text-align:center'; d.innerHTML = window.G23Fig && G23Fig.funit ? fn() : ''; [].forEach.call(d.querySelectorAll('svg'), function (sv) { sv.style.maxHeight = '150px'; }); return d; } }; } // capped so a miss screen still fits a phone
  function figU(o) { return html(function () { return G23Fig.funit(o); }); } // pieces on one scale: { a, b, op, unit, eq, regrouped }
  function figD(a, groups, eq) { return html(function () { return G23Fig.funit({ mode: 'decompose', a: a, groups: groups, eq: eq || false }); }); }
  // L2: the picture waits behind a button (help on request)
  function reveal(q, fig, label) {
    var inner = fig;
    q.fig = { node: function () { var box = document.createElement('div'), b = document.createElement('button'); box.style.cssText = 'width:100%;text-align:center'; b.type = 'button'; b.className = 'g23-toolbtn'; b.textContent = '👀 ' + (label || 'Show me the pieces'); b.onclick = function () { b.remove(); box.appendChild(inner.node()); }; box.appendChild(b); return box; } };
    return q;
  }
  function allOnes(N) { var g = []; for (var i = 0; i < N; i++) g.push(1); return g; }
  function wholesOf(N, d) { var g = []; for (var i = 0; i < Math.floor(N / d); i++) g.push(d); if (N % d) g.push(N % d); return g; }

  /* ---------- misconceptions: tips ---------- */
  function tip(tag, q) {
    var d = (q && q.d) || 8, u = ords(d);
    return {
      'add-denominators': 'The bottom number names the pieces, and the pieces do not change size. Count the ' + u + ': the denominator stays ' + d + '.',
      'mixed-separate': 'Add the wholes, then add the ' + u + '. The pieces are still ' + u + ', so the bottom number stays ' + d + '.',
      'no-regroup': 'Keep the order: you take away the second number. When there are not enough ' + u + ', cut 1 whole into ' + d + ' ' + u + ' first.',
      'borrow-ten': 'A whole is ' + d + ' ' + u + ', not 10. Regroup 1 whole as ' + d + '/' + d + '.',
      'improper-wrong': 'A fraction can be more than 1. ' + (d + 1) + '/' + d + ' is ' + (d + 1) + ' ' + u + ': 1 whole and 1 more ' + ORD[d] + '.',
      'mixed-convert': 'Each whole is ' + d + ' ' + u + '. Count them all: the wholes times ' + d + ', plus the ' + u + ' left over.',
      'slip': (q && q.slipTip) || 'Close! Say the unit out loud and count the ' + u + ' again.'
    }[tag] || '';
  }

  /* ---------- question builders ---------- */
  // a dial question. o: { key, kind, level, d, text, say, eq, ans, wrongs: { value: tag }, target, solve(v), proper (the
  // blank is a fraction part, so it must be less than d), steps, fig, explainFig, slipTip }
  function dialQ(o) {
    var q = { key: o.key, kind: o.kind, level: o.level, d: o.d, text: o.text, say: spk(o.say || o.text), eq: o.eq, ans: o.ans, places: ['t', 'o'], tools: [],
      target: o.target, solve: o.solve, proper: !!o.proper, slipTip: o.slipTip };
    var wrongs = Object.assign({}, o.wrongs || {}); delete wrongs[o.ans];
    q.check = function (v) { return v === q.ans; };
    q.detect = function (v) { return v === q.ans ? null : wrongs[v] || 'slip'; };
    q.tip = function (tag) { return tip(tag, q); };
    q.explain = { steps: o.steps };
    if (o.explainFig) q.explain.fig = o.explainFig;
    if (o.fig) q.fig = o.fig;
    return q;
  }
  // choices: [{ t (plain, also read aloud), h (stacked html), v (value, for the audit), ok, tag }]
  function choiceQ(q, opts, R, keep) {
    var sh = keep ? opts.slice() : shuffle(opts, R);
    q.input = 'choice'; q.tools = []; q.choices = sh.map(function (o) { return o.t; }); q.ans = sh.map(function (o) { return !!o.ok; }).indexOf(true);
    if (sh.some(function (o) { return o.h; })) q.choicesHtml = sh.map(function (o) { return o.h || o.t; });
    q.values = sh.map(function (o) { return o.v; });
    q.noFig = true; // the stacked choices fill the miss screen; the steps carry the explanation
    q.check = function (i) { return i === q.ans; };
    q.detect = function (i) { return sh[i] && !sh[i].ok ? sh[i].tag || 'slip' : null; };
    q.tip = function (tag) { return tip(tag, q); };
    return q;
  }
  // a fraction choice: plain text, stacked html, and its value
  function fc(p, ok, tag) { return { t: str(p), h: mx(p), v: val(p), ok: !!ok, tag: tag }; }
  function sumC(list, ok, tag) { // a sum of fractions as one choice
    return { t: list.map(str).join(' + '), h: list.map(mx).join(' + '), v: list.reduce(function (s, p) { return s + val(p); }, 0), ok: !!ok, tag: tag };
  }
  // re-derives a dial answer from the question's own values; for value choices, exactly one choice equals the target
  function auditQ(q) {
    if (q.input === 'choice') {
      if (q.choicesHtml && q.choicesHtml.length !== q.choices.length) return 'choicesHtml does not match the choices';
      if (!q.values || q.values.some(function (v) { return v == null; })) return q.auditChoice ? q.auditChoice() : 'choice has no values';
      var hits = q.values.map(function (v, i) { return Math.abs(v - q.target) < 1e-9 ? i : -1; }).filter(function (i) { return i >= 0; });
      return hits.length === 1 && hits[0] === q.ans ? '' : 'choice key: ' + hits.length + ' choices equal the target';
    }
    if (typeof q.solve !== 'function' || q.target == null) return 'no target to check against';
    if (Math.abs(q.solve(q.ans) - q.target) > 1e-9) return 'answer ' + q.ans + ' does not make the equation true';
    if (q.proper && !(q.ans >= 0 && q.ans < q.d)) return 'fraction part ' + q.ans + ' is not less than ' + q.d;
    return '';
  }
  // plain-text places in words (see tx)
  function finish(q) {
    if (q.done) return q; q.done = true;
    q.text = tq(q.text);
    if (q.explain && q.explain.steps) q.explain.steps = q.explain.steps.map(tq);
    if (q.noFig && q.explain) delete q.explain.fig;
    if (q.choices && !q.choicesHtml && q.choices.some(function (c) { return /\d\/\d|\?\/\d/.test(String(c)); })) q.choicesHtml = q.choices.map(tq);
    if (q.choices) q.choices = q.choices.map(tx);
    if (q.slipTip) q.slipTip = tq(q.slipTip);
    var t0 = q.tip; q.tip = function (tag) { return tq(t0(tag)); };
    return q;
  }
  // every question gets the pieces picture after a miss when it has a pair to draw
  function withFig(make) {
    return function (score, R, recent) {
      var q = make(score, R, recent);
      if (q) finish(q);
      if (q && q.explain && !q.explain.fig && !q.noFig && q.pa && q.pb) q.explain.fig = figU({ a: q.pa, b: q.pb, op: q.op || '+', unit: q.d, eq: true, regrouped: q.op === '-' && q.pa.w && q.pa.n < q.pb.n ? 1 : 0 });
      return q;
    };
  }

  /* ---------- the makers, one per skill ---------- */
  var DEN = [3, 4, 5, 6, 8, 10, 12], M2 = {};

  // 1. a fraction as a sum of unit fractions and of other fractions, in more than one way
  M2.decompose = function (score, R, recent) {
    var level = lvl(score);
    var p = fresh(function (R) {
      var d = pick(level === 3 ? [4, 6, 8, 10, 12] : DEN, R), N = ri(level >= 4 ? 4 : 3, d - 1, R), a = ri(1, N - 1, R), c = level >= 4 ? ri(1, N - a - 1, R) : 0;
      if (N < 3 || (level >= 4 && N - a - c < 1) || (level >= 4 && c < 1)) return null;
      return { d: d, N: N, a: a, c: c, key: 'dec' + level + ':' + N + '/' + d + ':' + a + ':' + c };
    }, R, recent) || { d: 8, N: 5, a: 2, c: 1, key: 'dec' };
    var d = p.d, N = p.N, a = p.a, c = p.c, q;
    if (level === 3) {
      q = { key: p.key, kind: 'dec-choice', level: 3, d: d, target: N / d };
      q.text = 'Which sum is equal to ' + N + '/' + d + '?'; q.say = spk(q.text); q.eq = [fr(N, d), '=', '?'];
      var b = N - a, half = d / 2, wrongSlip = a + 1 + b === N ? [P(a + 2, d), P(b, d)] : [P(a + 1, d), P(b, d)];
      choiceQ(q, [sumC([P(a, d), P(b, d)], true), sumC([P(a, half), P(b, half)], false, 'add-denominators'), sumC(wrongSlip, false, 'slip')], R);
      q.slipTip = 'Count the ' + ords(d) + ' in the sum: it must make ' + N + ' ' + ords(d) + '.';
      q.explain = { steps: ['Count the ' + ords(d) + ' in each sum: you need ' + N + '.', a + ' + ' + b + ' = ' + N + ', so ' + a + '/' + d + ' + ' + b + '/' + d + ' works. ' + a + '/' + half + ' + ' + b + '/' + half + ' would be ' + N + ' ' + ords(half) + ': twice as much.'], fig: figD(P(N, d), [a, b], true) };
      return q;
    }
    if (level === 4) { // N/d = a/d + ?/d + c/d
      var m = N - a - c;
      return dialQ({ key: p.key, kind: 'dec-three', level: 4, d: d, ans: m, target: N / d, solve: function (v) { return (a + v + c) / d; },
        text: 'Find the missing number: ' + N + '/' + d + ' = ' + a + '/' + d + ' + ?/' + d + ' + ' + c + '/' + d, eq: [fr(N, d), '=', fr(a, d), '+', fr('?', d), '+', fr(c, d)],
        wrongs: (function () { var w = {}; w[N - a] = 'slip'; w[N + a + c] = 'slip'; return w; })(), slipTip: 'The three parts together make ' + N + ' ' + ords(d) + '. ' + N + ' − ' + a + ' − ' + c + ' = ' + m + '.',
        steps: ['The three parts must make ' + N + ' ' + ords(d) + '.', a + ' + ? + ' + c + ' = ' + N + ', so ? = ' + m + '.', N + '/' + d + ' = ' + a + '/' + d + ' + ' + m + '/' + d + ' + ' + c + '/' + d + '.'], explainFig: figD(P(N, d), [a, m, c], true) });
    }
    var b2 = N - a, q2 = dialQ({ key: p.key, kind: 'dec-two', level: level, d: d, ans: b2, target: N / d, solve: function (v) { return (a + v) / d; },
      text: 'Find the missing number: ' + N + '/' + d + ' = ' + a + '/' + d + ' + ?/' + d, eq: [fr(N, d), '=', fr(a, d), '+', fr('?', d)],
      wrongs: (function () { var w = {}; w[N + a] = 'slip'; return w; })(), slipTip: N + ' ' + ords(d) + ' take away the ' + a + ' you have: ' + N + ' − ' + a + ' = ' + b2 + '.',
      steps: [N + '/' + d + ' is ' + N + ' pieces of 1/' + d + '.', a + ' of them are in the first part, so ' + (N - a) + ' are in the second.', N + '/' + d + ' = ' + a + '/' + d + ' + ' + b2 + '/' + d + '.'], explainFig: figD(P(N, d), [a, b2], true) });
    if (level === 1) q2.fig = figD(P(N, d), [a, b2], 'hide');
    if (level === 2) reveal(q2, figD(P(N, d), [a, b2], 'hide'), 'Show me the strip');
    return q2;
  };

  // 2. add the same denominator, totals up to 1
  M2.add = function (score, R, recent) {
    var level = lvl(score);
    var p = fresh(function (R) { var d = pick(DEN, R), a = ri(1, d - 1, R), b = ri(1, d - a, R); if (a + b > d) return null; var form = level === 3 ? pick(['den', 'addend'], R) : level === 4 ? pick(['choice', 'words'], R) : 'num'; return { d: d, a: a, b: b, form: form, key: 'add' + form + ':' + a + '+' + b + '/' + d }; }, R, recent) || { d: 8, a: 3, b: 2, form: 'num', key: 'add' };
    var d = p.d, a = p.a, b = p.b, s = a + b, q, steps = ['Count the ' + ords(d) + ': ' + a + ' + ' + b + ' = ' + s + '.', 'The pieces are still ' + ords(d) + ', so the answer is ' + s + '/' + d + '.'];
    if (p.form === 'choice') {
      q = { key: p.key, kind: 'add-choice', level: 4, d: d, target: s / d, pa: P(a, d), pb: P(b, d), op: '+' };
      q.text = a + '/' + d + ' + ' + b + '/' + d + ' = ?'; q.say = spk(q.text); q.eq = [fr(a, d), '+', fr(b, d), '=', '?'];
      choiceQ(q, [fc(P(s, d), true), fc(P(s, 2 * d), false, 'add-denominators'), fc(P(s === d ? s - 1 : s + 1, d), false, 'slip')], R);
      q.explain = { steps: steps };
      return q;
    }
    if (p.form === 'den') {
      return dialQ({ key: p.key, kind: 'add-den', level: 3, d: d, ans: d, target: s / d, solve: function (v) { return s / v; },
        text: 'Find the missing number: ' + a + '/' + d + ' + ' + b + '/' + d + ' = ' + s + '/?', eq: [fr(a, d), '+', fr(b, d), '=', fr(s, '?')], wrongs: (function () { var w = {}; w[2 * d] = 'add-denominators'; return w; })(),
        steps: ['Adding ' + ords(d) + ' gives ' + ords(d) + '.', steps[1]] });
    }
    if (p.form === 'addend') {
      return dialQ({ key: p.key, kind: 'add-missing', level: 3, d: d, ans: b, target: s / d, solve: function (v) { return (a + v) / d; },
        text: 'Find the missing number: ' + a + '/' + d + ' + ?/' + d + ' = ' + s + '/' + d, eq: [fr(a, d), '+', fr('?', d), '=', fr(s, d)], wrongs: (function () { var w = {}; w[s + a] = 'slip'; return w; })(),
        slipTip: 'How many ' + ords(d) + ' do you add to ' + a + ' to make ' + s + '? Count on from ' + a + '.',
        steps: ['Count on from ' + a + ' ' + unitName(a, d) + ' to ' + s + ' ' + unitName(s, d) + ': ' + b + ' more.', a + '/' + d + ' + ' + b + '/' + d + ' = ' + s + '/' + d + '.'] });
    }
    var q2 = dialQ({ key: p.key, kind: 'add-num', level: level, d: d, ans: s, target: s / d, solve: function (v) { return v / d; },
      text: p.form === 'words' ? a + ' ' + unitName(a, d) + ' + ' + b + ' ' + unitName(b, d) + ' = how many ' + ords(d) + '?' : 'Find the missing number: ' + a + '/' + d + ' + ' + b + '/' + d + ' = ?/' + d,
      eq: [fr(a, d), '+', fr(b, d), '=', fr('?', d)], steps: steps });
    q2.pa = P(a, d); q2.pb = P(b, d); q2.op = '+';
    if (p.form === 'words') { q2.kind = 'add-words'; q2.eq = null; q2.say = spk(q2.text); }
    if (level === 1) q2.fig = figU({ a: P(a, d), b: P(b, d), op: '+', unit: d, eq: false });
    if (level === 2) reveal(q2, figU({ a: P(a, d), b: P(b, d), op: '+', unit: d, eq: false }));
    return q2;
  };

  // 3. subtract the same denominator
  M2.sub = function (score, R, recent) {
    var level = lvl(score);
    var p = fresh(function (R) { var d = pick(DEN, R), a = ri(2, d, R), b = ri(1, a - 1, R); var form = level === 3 ? pick(['den', 'missing'], R) : level === 4 ? 'distance' : 'num'; return { d: d, a: a, b: b, form: form, key: 'sub' + form + ':' + a + '-' + b + '/' + d }; }, R, recent) || { d: 8, a: 7, b: 3, form: 'num', key: 'sub' };
    var d = p.d, a = p.a, b = p.b, r = a - b, steps = [a + ' ' + unitName(a, d) + ' take away ' + b + ' ' + unitName(b, d) + ' leaves ' + r + ' ' + unitName(r, d) + '.', 'The pieces are still ' + ords(d) + ': only how many changes.'], q;
    if (p.form === 'den') return dialQ({ key: p.key, kind: 'sub-den', level: 3, d: d, ans: d, target: r / d, solve: function (v) { return r / v; },
      text: 'Find the missing number: ' + a + '/' + d + ' − ' + b + '/' + d + ' = ' + r + '/?', eq: [fr(a, d), '−', fr(b, d), '=', fr(r, '?')], wrongs: { 0: 'add-denominators' }, steps: ['Taking away ' + ords(d) + ' leaves ' + ords(d) + '.', steps[1]] });
    if (p.form === 'missing') return dialQ({ key: p.key, kind: 'sub-missing', level: 3, d: d, ans: b, target: r / d, solve: function (v) { return (a - v) / d; },
      text: 'Find the missing number: ' + a + '/' + d + ' − ?/' + d + ' = ' + r + '/' + d, eq: [fr(a, d), '−', fr('?', d), '=', fr(r, d)], wrongs: (function () { var w = {}; w[a + r] = 'slip'; return w; })(),
      slipTip: 'From ' + a + ' ' + ords(d) + ' down to ' + r + ': how many did you take away?', steps: ['From ' + a + ' ' + ords(d) + ' to ' + r + ' ' + ords(d) + ' is ' + b + ' ' + unitName(b, d) + '.', steps[1]] });
    q = dialQ({ key: p.key, kind: p.form === 'distance' ? 'sub-distance' : 'sub-num', level: level, d: d, ans: r, target: r / d, solve: function (v) { return v / d; },
      text: p.form === 'distance' ? 'On a number line, how far is it from ' + b + '/' + d + ' to ' + a + '/' + d + '? Answer: ?/' + d : 'Find the missing number: ' + a + '/' + d + ' − ' + b + '/' + d + ' = ?/' + d,
      eq: p.form === 'distance' ? null : [fr(a, d), '−', fr(b, d), '=', fr('?', d)], wrongs: (function () { var w = {}; w[a + b] = 'slip'; return w; })(),
      slipTip: p.form === 'distance' ? 'The distance is the difference: ' + a + ' − ' + b + ' = ' + r + ' ' + ords(d) + '.' : 'Take away: ' + a + ' − ' + b + ', not add.', steps: steps });
    q.pa = P(a, d); q.pb = P(b, d); q.op = '-';
    if (level === 1) q.fig = figU({ a: P(a, d), b: P(b, d), op: '-', unit: d, eq: false });
    if (level === 2) reveal(q, figU({ a: P(a, d), b: P(b, d), op: '-', unit: d, eq: false }));
    return q;
  };

  // 4. a fraction as a multiple of a unit fraction (4.NF.4a)
  M2.multiple = function (score, R, recent) {
    var level = lvl(score);
    var p = fresh(function (R) {
      var d = pick([2, 3, 4, 5, 6, 8, 10], R), N = level >= 3 ? ri(d + 1, Math.min(2 * d - 1, d + 9), R) : ri(2, Math.min(d + 3, 12), R);
      if (level === 1 && N > 12) return null; var form = level === 3 ? pick(['times', 'choice'], R) : level === 4 ? 'mixed' : level === 2 ? pick(['times', 'count'], R) : 'times';
      if (form === 'mixed' && N % d === 0) return null;
      return { d: d, N: N, form: form, key: 'mul' + form + ':' + N + '/' + d };
    }, R, recent) || { d: 4, N: 5, form: 'times', key: 'mul' };
    var d = p.d, N = p.N, q;
    var steps = [N + '/' + d + ' is ' + N + ' pieces of 1/' + d + '.', N + '/' + d + ' = ' + N + ' × 1/' + d + '.'];
    if (p.form === 'choice') {
      q = { key: p.key, kind: 'mul-choice', level: 3, d: d };
      q.text = 'Which is the same as ' + N + '/' + d + '?'; q.say = spk(q.text); q.eq = [fr(N, d), '=', '?'];
      choiceQ(q, [{ t: N + ' × 1/' + d, h: N + ' × ' + fr(1, d), ok: true }, { t: d + ' × 1/' + N, h: d + ' × ' + fr(1, N), tag: 'slip' }, { t: 'It is not a real fraction: ' + N + ' is more than ' + d, tag: 'improper-wrong' }], R);
      q.values = null; q.auditChoice = function () { return q.choices[q.ans] === tx(N + ' × 1/' + d) && N > d ? '' : 'multiple key'; };
      q.slipTip = N + '/' + d + ' is ' + N + ' pieces of 1/' + d + ', not ' + d + ' pieces of 1/' + N + '.';
      q.explain = { steps: steps.concat([N + ' is more than ' + d + ', so it is more than 1 whole, and that is fine.']), fig: figD(P(N, d), allOnes(N), true) };
      return q;
    }
    if (p.form === 'mixed') { // N × 1/d = W ?/d
      var W = Math.floor(N / d), r = N % d;
      return dialQ({ key: p.key, kind: 'mul-mixed', level: 4, d: d, ans: r, proper: true, target: N / d, solve: function (v) { return W + v / d; },
        text: 'Find the missing number: ' + N + ' × 1/' + d + ' = ' + W + ' ?/' + d, eq: [N, '×', fr(1, d), '=', mxq(W, d)], wrongs: (function () { var w = {}; w[N] = 'mixed-convert'; return w; })(),
        steps: [N + ' × 1/' + d + ' = ' + N + '/' + d + '.', W * d + ' ' + ords(d) + ' make ' + W + (W === 1 ? ' whole' : ' wholes') + ', and ' + r + ' ' + unitName(r, d) + ' ' + (r === 1 ? 'is' : 'are') + ' left.', N + '/' + d + ' = ' + W + ' ' + r + '/' + d + '.'],
        explainFig: figD(P(N, d), wholesOf(N, d), true) });
    }
    if (p.form === 'count' || (level >= 3 && p.form === 'times' && N > d && score % 2)) { // N/d = ? × 1/d
      q = dialQ({ key: p.key, kind: 'mul-count', level: level, d: d, ans: N, target: N / d, solve: function (v) { return v / d; },
        text: 'Find the missing number: ' + N + '/' + d + ' = ? × 1/' + d, eq: [fr(N, d), '=', '? ×', fr(1, d)], wrongs: (function () { var w = {}; if (N > d) w[N - d] = 'improper-wrong'; return w; })(),
        steps: steps, explainFig: figD(P(N, d), allOnes(N), true) });
    } else {
      q = dialQ({ key: p.key, kind: 'mul-times', level: level, d: d, ans: N, target: N / d, solve: function (v) { return v / d; },
        text: 'Find the missing number: ' + N + ' × 1/' + d + ' = ?/' + d, eq: [N, '×', fr(1, d), '=', fr('?', d)], wrongs: (function () { var w = {}; w[N * d] = 'slip'; if (N > d) w[N - d] = 'improper-wrong'; return w; })(),
        slipTip: N + ' pieces of 1/' + d + ' make ' + N + ' ' + ords(d) + '. Multiply the top only.', steps: [N + ' × 1/' + d + ' means ' + N + ' pieces of 1/' + d + '.', 'That is ' + N + ' ' + ords(d) + ': the top is ' + N + ' and the bottom stays ' + d + '.'], explainFig: figD(P(N, d), allOnes(N), true) });
    }
    if (level === 1) q.fig = figD(P(N, d), allOnes(N), false);
    if (level === 2) reveal(q, figD(P(N, d), allOnes(N), false), 'Show me the unit pieces');
    return q;
  };

  // 5. mixed numbers to improper fractions and back
  M2.convert = function (score, R, recent) {
    var level = lvl(score);
    var p = fresh(function (R) {
      var d = pick([2, 3, 4, 5, 6, 8, 10], R), W = ri(1, level === 1 ? 2 : 4, R), n = ri(1, d - 1, R), N = W * d + n;
      if (N > 49) return null; var form = level === 3 ? pick(['tomix', 'whole', 'toimp'], R) : level === 4 ? pick(['choice', 'tomix'], R) : level === 2 ? pick(['toimp', 'tomix'], R) : 'toimp';
      if (form === 'choice' && (W * n === W + n || W + n === N)) return null;
      return { d: d, W: W, n: n, N: N, form: form, key: 'cv' + form + ':' + W + ' ' + n + '/' + d };
    }, R, recent) || { d: 4, W: 2, n: 3, N: 11, form: 'toimp', key: 'cv' };
    var d = p.d, W = p.W, n = p.n, N = p.N, q, A = M(W, n, d), groups = wholesOf(N, d);
    var there = [W + (W === 1 ? ' whole is ' : ' wholes are ') + W + ' × ' + d + ' = ' + W * d + ' ' + ords(d) + '.', W * d + ' + ' + n + ' = ' + N + ', so ' + str(A) + ' = ' + N + '/' + d + '.'];
    var back = ['Take out ' + d + ' ' + ords(d) + ' for each whole: ' + N + ' = ' + W + ' × ' + d + ' + ' + n + '.', N + '/' + d + ' = ' + str(A) + '.'];
    if (p.form === 'choice') {
      q = { key: p.key, kind: 'cv-choice', level: 4, d: d, target: val(A) };
      q.text = 'Which is the same as ' + str(A) + '?'; q.say = spk(q.text); q.eq = [mx(A), '=', '?'];
      choiceQ(q, [fc(P(N, d), true), fc(P(W + n, d), false, 'mixed-convert'), fc(P(W * n, d), false, 'mixed-convert')], R);
      q.explain = { steps: there, fig: figD(P(N, d), groups, true) };
      return q;
    }
    if (p.form === 'whole') return dialQ({ key: p.key, kind: 'cv-whole', level: 3, d: d, ans: W, target: N / d, solve: function (v) { return v + n / d; },
      text: 'Find the missing number: ' + N + '/' + d + ' = ? ' + n + '/' + d, eq: [fr(N, d), '=', qmx(n, d)], wrongs: (function () { var w = {}; w[N - n] = 'mixed-convert'; return w; })(), steps: back, explainFig: figD(P(N, d), groups, true) });
    if (p.form === 'tomix') {
      q = dialQ({ key: p.key, kind: 'cv-tomix', level: level, d: d, ans: n, proper: true, target: N / d, solve: function (v) { return W + v / d; },
        text: 'Find the missing number: ' + N + '/' + d + ' = ' + W + ' ?/' + d, eq: [fr(N, d), '=', mxq(W, d)], wrongs: (function () { var w = {}; w[N] = 'mixed-convert'; if (W > 1) w[N - d] = 'mixed-convert'; return w; })(), steps: back, explainFig: figD(P(N, d), groups, true) });
      if (level === 2) reveal(q, figD(P(N, d), groups, false), 'Show me the strip');
      return q;
    }
    q = dialQ({ key: p.key, kind: 'cv-toimp', level: level, d: d, ans: N, target: val(A), solve: function (v) { return v / d; },
      text: 'Find the missing number: ' + str(A) + ' = ?/' + d, eq: [mx(A), '=', fr('?', d)], wrongs: (function () { var w = {}; w[W + n] = 'mixed-convert'; w[W * n] = 'mixed-convert'; return w; })(), steps: there, explainFig: figD(P(N, d), groups, true) });
    if (level === 1) q.fig = figD(P(N, d), groups, false);
    if (level === 2) reveal(q, figD(P(N, d), groups, false), 'Show me the strip');
    return q;
  };

  // 6. totals more than 1
  M2.over1 = function (score, R, recent) {
    var level = lvl(score);
    var p = fresh(function (R) {
      var d = pick(DEN, R), a = ri(1, d - 1, R), b = ri(1, d - 1, R), c = level === 4 ? ri(1, d - 1, R) : 0, s = a + b + c;
      if (s <= d || s % d === 0 || (level < 4 && s >= 2 * d)) return null;
      var form = level === 1 ? 'imp' : level === 2 ? 'mix' : level === 3 ? pick(['ok', 'mix'], R) : 'three';
      return { d: d, a: a, b: b, c: c, s: s, form: form, key: 'o1' + form + ':' + a + '+' + b + '+' + c + '/' + d };
    }, R, recent) || { d: 6, a: 5, b: 4, c: 0, s: 9, form: 'imp', key: 'o1' };
    var d = p.d, a = p.a, b = p.b, c = p.c, s = p.s, W = Math.floor(s / d), r = s % d, q;
    var steps = [a + ' ' + unitName(a, d) + ' + ' + b + ' ' + unitName(b, d) + (c ? ' + ' + c + ' ' + unitName(c, d) : '') + ' = ' + s + ' ' + ords(d) + '.', d + ' ' + ords(d) + ' make 1 whole, so ' + s + '/' + d + ' = ' + W + ' ' + r + '/' + d + '.'];
    if (p.form === 'ok') {
      var name = pick(['Lina', 'Omar', 'Reem', 'Kofi', 'Mei', 'Tariq'], R);
      q = { key: p.key, kind: 'o1-improper', level: 3, d: d, pa: P(a, d), pb: P(b, d), op: '+' };
      q.text = name + ' says ' + a + '/' + d + ' + ' + b + '/' + d + ' = ' + s + '/' + d + '. Is that right?'; q.say = spk(q.text); q.eq = [fr(a, d), '+', fr(b, d), '=', fr(s, d)];
      choiceQ(q, [{ t: 'Yes: ' + s + '/' + d + ' is the same as ' + W + ' ' + r + '/' + d, h: 'Yes: ' + fr(s, d) + ' is the same as ' + mx(M(W, r, d)), ok: true }, { t: 'No: the top cannot be bigger than the bottom', tag: 'improper-wrong' }, { t: 'No: it is ' + s + '/' + (2 * d), h: 'No: it is ' + fr(s, 2 * d), tag: 'add-denominators' }], R, true);
      q.values = null; q.auditChoice = function () { return q.ans === 0 && s > d ? '' : 'improper key'; };
      q.explain = { steps: steps };
      return q;
    }
    if (p.form === 'imp') {
      q = dialQ({ key: p.key, kind: 'o1-imp', level: 1, d: d, ans: s, target: s / d, solve: function (v) { return v / d; },
        text: 'Find the missing number: ' + a + '/' + d + ' + ' + b + '/' + d + ' = ?/' + d, eq: [fr(a, d), '+', fr(b, d), '=', fr('?', d)], wrongs: (function () { var w = {}; w[r] = 'improper-wrong'; return w; })(),
        steps: [steps[0], 'That is more than 1 whole, and ' + s + '/' + d + ' is a fine answer.'] });
      q.pa = P(a, d); q.pb = P(b, d); q.fig = figU({ a: P(a, d), b: P(b, d), op: '+', unit: d, eq: false });
      return q;
    }
    var three = p.form === 'three';
    q = dialQ({ key: p.key, kind: three ? 'o1-three' : 'o1-mix', level: level, d: d, ans: r, proper: true, target: s / d, solve: function (v) { return W + v / d; },
      text: 'Find the missing number: ' + a + '/' + d + ' + ' + b + '/' + d + (three ? ' + ' + c + '/' + d : '') + ' = ' + W + ' ?/' + d,
      eq: [fr(a, d), '+', fr(b, d)].concat(three ? ['+', fr(c, d)] : []).concat(['=', mxq(W, d)]), wrongs: (function () { var w = {}; w[s] = 'mixed-convert'; return w; })(), steps: steps });
    if (!three) { q.pa = P(a, d); q.pb = P(b, d); q.op = '+'; }
    else q.explain.fig = figD(P(s, d), wholesOf(s, d), true);
    if (level === 2) reveal(q, figU({ a: P(a, d), b: P(b, d), op: '+', unit: d, eq: false }));
    return q;
  };

  // 7. add mixed numbers
  M2.mixadd = function (score, R, recent) {
    var level = lvl(score);
    var p = fresh(function (R) {
      var d = pick([2, 3, 4, 5, 6, 8, 10], R), A = M(ri(1, 4, R), ri(1, d - 1, R), d), B = M(ri(1, 3, R), ri(1, d - 1, R), d), s = A.n + B.n;
      if (s === d) return null; if (level === 1 && s > d) return null; if (A.w + B.w > 7) return null;
      var form = level === 3 ? 'choice' : level === 4 ? pick(['whole', 'part'], R) : 'part';
      if (form === 'choice' && s >= d) return null; if (form === 'whole' && s < d) return null;
      return { A: A, B: B, d: d, form: form, key: 'ma' + form + ':' + str(A) + '+' + str(B) };
    }, R, recent) || { A: M(2, 1, 4), B: M(1, 2, 4), d: 4, form: 'part', key: 'ma' };
    var A = p.A, B = p.B, d = p.d, s = A.n + B.n, carry = s > d, W = A.w + B.w + (carry ? 1 : 0), r = s % d, q;
    var steps = ['Add the wholes: ' + A.w + ' + ' + B.w + ' = ' + (A.w + B.w) + '.', 'Add the ' + ords(d) + ': ' + A.n + '/' + d + ' + ' + B.n + '/' + d + ' = ' + s + '/' + d + '.'].concat(carry ? [s + '/' + d + ' = 1 ' + r + '/' + d + ', so carry 1 whole: ' + W + ' ' + r + '/' + d + '.'] : [str(A) + ' + ' + str(B) + ' = ' + W + ' ' + r + '/' + d + '.']);
    if (p.form === 'choice') {
      q = { key: p.key, kind: 'ma-choice', level: 3, d: d, target: val(A) + val(B), pa: A, pb: B, op: '+' };
      q.text = str(A) + ' + ' + str(B) + ' = ?'; q.say = spk(q.text); q.eq = [mx(A), '+', mx(B), '=', '?'];
      choiceQ(q, [fc(M(W, r, d), true), fc(M(A.w + B.w, s, 2 * d), false, 'mixed-separate'), fc(P(s, d), false, 'slip')], R);
      q.slipTip = 'The wholes count too: add ' + A.w + ' + ' + B.w + ' as well.'; q.explain = { steps: steps };
      return q;
    }
    if (p.form === 'whole') { q = dialQ({ key: p.key, kind: 'ma-whole', level: 4, d: d, ans: W, target: val(A) + val(B), solve: function (v) { return v + r / d; },
      text: 'Find the missing number: ' + str(A) + ' + ' + str(B) + ' = ? ' + r + '/' + d, eq: [mx(A), '+', mx(B), '=', qmx(r, d)], wrongs: (function () { var w = {}; w[W - 1] = 'mixed-convert'; return w; })(), steps: steps }); }
    else { q = dialQ({ key: p.key, kind: 'ma-part', level: level, d: d, ans: r, proper: true, target: val(A) + val(B), solve: function (v) { return W + v / d; },
      text: 'Find the missing number: ' + str(A) + ' + ' + str(B) + ' = ' + W + ' ?/' + d, eq: [mx(A), '+', mx(B), '=', mxq(W, d)], wrongs: (function () { var w = {}; if (carry) w[s] = 'mixed-convert'; return w; })(), steps: steps }); }
    q.pa = A; q.pb = B; q.op = '+';
    if (level === 1) q.fig = figU({ a: A, b: B, op: '+', unit: d, eq: false });
    if (level === 2) reveal(q, figU({ a: A, b: B, op: '+', unit: d, eq: false }));
    return q;
  };

  // 8. subtract mixed numbers, regrouping a whole
  M2.mixsub = function (score, R, recent) {
    var level = lvl(score);
    var p = fresh(function (R) {
      var d = pick([3, 4, 5, 6, 8, 10], R), A = M(ri(2, 5, R), ri(1, d - 2, R), d), B = M(ri(1, A.w - 1, R), 0, d);
      B.n = ri(A.n + 1, d - 1, R); var N = imp(A) - imp(B);
      if (N < 1 || N % d === 0 || A.n + 10 - B.n === (N % d)) return null; if (level === 4 && N < d) return null;
      var form = level === 1 ? 'regroup' : level === 3 ? 'choice' : level === 4 ? pick(['whole', 'part'], R) : 'part';
      if (form === 'choice' && (A.w - B.w === Math.floor(N / d) && B.n - A.n === N % d)) return null;
      return { A: A, B: B, d: d, form: form, key: 'ms' + form + ':' + str(A) + '-' + str(B) };
    }, R, recent) || { A: M(3, 1, 4), B: M(1, 3, 4), d: 4, form: 'part', key: 'ms' };
    var A = p.A, B = p.B, d = p.d, N = imp(A) - imp(B), W = Math.floor(N / d), r = N % d, q;
    var steps = ['Not enough ' + ords(d) + ': cut 1 whole. ' + str(A) + ' = ' + (A.w - 1) + ' ' + (A.n + d) + '/' + d + '.',
      'Take away: ' + (A.w - 1) + ' ' + (A.n + d) + '/' + d + ' − ' + str(B) + ' = ' + str(M(W, r, d)) + '.'];
    if (p.form === 'regroup') {
      q = dialQ({ key: p.key, kind: 'ms-regroup', level: 1, d: d, ans: A.n + d, target: val(A), solve: function (v) { return A.w - 1 + v / d; },
        text: 'To work out ' + str(A) + ' − ' + str(B) + ', first cut a whole: ' + str(A) + ' = ' + (A.w - 1) + ' ?/' + d, eq: [mx(A), '=', mxq(A.w - 1, d)],
        wrongs: (function () { var w = {}; w[A.n + 10] = 'borrow-ten'; w[A.n] = 'slip'; return w; })(), slipTip: 'Cutting 1 whole gives ' + d + ' more ' + ords(d) + ': ' + A.n + ' + ' + d + ' = ' + (A.n + d) + '.',
        steps: [steps[0]] });
      q.fig = figU({ a: A, b: B, op: '-', unit: d, regrouped: 1, eq: false }); q.pa = A; q.pb = B; q.op = '-';
      return q;
    }
    if (p.form === 'choice') {
      q = { key: p.key, kind: 'ms-choice', level: 3, d: d, target: val(A) - val(B), pa: A, pb: B, op: '-' };
      q.text = str(A) + ' − ' + str(B) + ' = ?'; q.say = spk(q.text); q.eq = [mx(A), '−', mx(B), '=', '?'];
      var opts = [fc(M(W, r, d), true), fc(M(A.w - B.w, B.n - A.n, d), false, 'no-regroup'), fc(M(A.w - 1 - B.w, A.n + 10 - B.n, d), false, 'borrow-ten')];
      choiceQ(q, opts, R); q.explain = { steps: steps }; q.noFig = true; // no picture after a miss: the stacked choices already fill a phone screen
      return q;
    }
    if (p.form === 'whole') q = dialQ({ key: p.key, kind: 'ms-whole', level: 4, d: d, ans: W, target: val(A) - val(B), solve: function (v) { return v + r / d; },
      text: 'Find the missing number: ' + str(A) + ' − ' + str(B) + ' = ? ' + r + '/' + d, eq: [mx(A), '−', mx(B), '=', qmx(r, d)], wrongs: (function () { var w = {}; w[A.w - B.w] = 'no-regroup'; return w; })(), steps: steps });
    else q = dialQ({ key: p.key, kind: 'ms-part', level: level, d: d, ans: r, proper: true, target: val(A) - val(B), solve: function (v) { return W + v / d; },
      text: 'Find the missing number: ' + str(A) + ' − ' + str(B) + ' = ' + W + ' ?/' + d, eq: [mx(A), '−', mx(B), '=', mxq(W, d)], wrongs: (function () { var w = {}; w[B.n - A.n] = 'no-regroup'; w[A.n + 10 - B.n] = 'borrow-ten'; return w; })(), steps: steps });
    q.pa = A; q.pb = B; q.op = '-';
    if (level === 2) reveal(q, figU({ a: A, b: B, op: '-', unit: d, regrouped: 1, eq: false }), 'Show me a whole cut into parts');
    return q;
  };

  // 9. stories: join, separate and compare
  var NAMES = ['Lina', 'Omar', 'Noura', 'Faisal', 'Aiko', 'Mateo', 'Priya', 'Yusuf', 'Hana', 'Daniel', 'Reem', 'Kofi', 'Sofia', 'Tariq', 'Mei', 'Ben'];
  var JOIN = [
    function (n, a, b) { return n + ' walks ' + a + ' km to the AISR gate, then ' + b + ' km to the park. How far does ' + n + ' walk altogether?'; },
    function (n, a, b) { return 'A jug has ' + a + ' L of laban. ' + n + ' pours in ' + b + ' L more. How much laban is in the jug now?'; },
    function (n, a, b) { return n + ' painted ' + a + ' of a wall on Saturday and ' + b + ' of it on Sunday. How much of the wall is painted?'; },
    function (n, a, b) { return 'A date stall in Riyadh sold ' + a + ' kg of Sukkari dates in the morning and ' + b + ' kg after lunch. How many kilograms did it sell?'; },
    function (n, a, b) { return n + ' read for ' + a + ' of an hour before school and ' + b + ' of an hour after school. How long did ' + n + ' read?'; }
  ];
  var TAKE = [
    function (n, a, b) { return n + ' had ' + a + ' m of ribbon for Sports Day and used ' + b + ' m. How much ribbon is left?'; },
    function (n, a, b) { return 'A tray held ' + a + ' kg of kunafa. The class ate ' + b + ' kg. How much is left?'; },
    function (n, a, b) { return 'The walk to the souq is ' + a + ' km. ' + n + ' has walked ' + b + ' km. How much farther is it?'; },
    function (n, a, b) { return 'A Riyadh Metro ride is ' + a + ' of an hour. ' + n + ' has ridden for ' + b + ' of an hour. How much longer is the ride?'; }
  ];
  var COMPARE = [
    function (n, a, b, m) { return n + ' ran ' + a + ' km. ' + m + ' ran ' + b + ' km. How much farther did ' + n + ' run?'; },
    function (n, a, b, m) { return 'A red ribbon is ' + a + ' m long and a blue ribbon is ' + b + ' m long. How much longer is the red ribbon?'; }
  ];
  M2.stories = function (score, R, recent) {
    var level = score < 40 ? 1 : score < 80 ? 2 : 3;
    var p = fresh(function (R) {
      var kind = level === 1 ? pick(['join', 'take'], R) : level === 2 ? pick(['join', 'take', 'compare'], R) : pick(['join', 'take', 'compare', 'reason'], R), d = pick([3, 4, 5, 6, 8, 10, 12], R), A, B;
      if (level === 1 || kind === 'reason') { A = P(ri(1, d - 1, R), d); B = P(ri(1, d - 1, R), d); if (kind === 'join' || kind === 'reason') { if (A.n + B.n > d) return null; } else if (A.n <= B.n) return null; }
      else { A = M(ri(kind === 'join' ? 1 : 2, 4, R), ri(1, d - 1, R), d); B = M(ri(1, kind === 'join' ? 3 : A.w - 1, R), ri(1, d - 1, R), d); if (kind !== 'join' && imp(A) <= imp(B)) return null; }
      var N = kind === 'join' || kind === 'reason' ? imp(A) + imp(B) : imp(A) - imp(B); if (N <= 0 || (N >= d && N % d === 0)) return null;
      if (kind === 'reason' && A.n === B.n) return null;
      return { kind: kind, A: A, B: B, d: d, N: N, t: Math.floor(R() * 5), n: Math.floor(R() * NAMES.length), key: 'st' + kind + ':' + str(A) + '|' + str(B) };
    }, R, recent) || { kind: 'join', A: P(3, 8), B: P(2, 8), d: 8, N: 5, t: 0, n: 0, key: 'st' };
    var A = p.A, B = p.B, d = p.d, N = p.N, name = NAMES[p.n], other = NAMES[(p.n + 5) % NAMES.length], add = p.kind === 'join' || p.kind === 'reason';
    var list = add ? JOIN : p.kind === 'take' ? TAKE : COMPARE, story = list[p.t % list.length](name, str(A), str(B), other), q;
    if (p.kind === 'reason') {
      var big = A.n >= B.n ? A : B, s = A.n + B.n;
      q = { key: p.key, kind: 'story-reason', level: level, d: d };
      q.text = story + ' ' + other + ' says ' + s + '/' + (2 * d) + '. Is that reasonable?'; q.say = spk(q.text);
      choiceQ(q, [{ t: 'No: ' + s + '/' + (2 * d) + ' is less than ' + str(big), h: 'No: ' + fr(s, 2 * d) + ' is less than ' + mx(big), ok: true }, { t: 'Yes: add the tops and add the bottoms', tag: 'add-denominators' }], R, true);
      q.values = null; q.auditChoice = function () { return q.ans === 0 && s / (2 * d) < val(big) ? '' : 'reason key'; };
      q.explain = { steps: ['The total must be more than each part, and ' + s + '/' + (2 * d) + ' is less than ' + str(big) + '.', 'Count the ' + ords(d) + ': ' + str(A) + ' + ' + str(B) + ' = ' + s + '/' + d + '.'], fig: figU({ a: A, b: B, op: '+', unit: d, eq: true }) };
      return q;
    }
    var W = Math.floor(N / d), r = N % d, mixed = W >= 1 && r > 0;
    q = dialQ({ key: p.key, kind: 'story-' + p.kind, level: level, d: d, ans: mixed ? r : N, proper: mixed, target: N / d, solve: mixed ? function (v) { return W + v / d; } : function (v) { return v / d; },
      text: story + ' Answer: ' + (mixed ? W + ' ?/' + d : '?/' + d), eq: null,
      wrongs: (function () { var w = {}; if (mixed) w[N] = 'mixed-convert'; if (!add && A.n < B.n) w[B.n - A.n] = 'no-regroup'; return w; })(),
      slipTip: (add ? 'Put together means add.' : p.kind === 'compare' ? 'How much more means find the difference.' : 'What is left means take away.') + ' Count the ' + ords(d) + '.',
      steps: [(add ? 'Put together: add.' : p.kind === 'compare' ? 'How much more: take away.' : 'What is left: take away.') + (!add && A.n < B.n ? ' Cut a whole first: ' + str(A) + ' = ' + (A.w - 1) + ' ' + (A.n + d) + '/' + d + '.' : ''), 'The answer is ' + str(mixed ? M(W, r, d) : P(N, d)) + '.'] });
    q.pa = A; q.pb = B; q.op = add ? '+' : '-';
    return q;
  };

  /* ---------- whiteboard ---------- */
  // a small stacked fraction on the board: numerator, a short line, denominator (yTop is the top of the numerator)
  // tight: the parts closer to the bar (for a fraction written inside a piece under 42 tall)
  function SF(x, yTop, n, d, cls, tight) {
    var w = Math.max(String(n).length, String(d).length) * 11 + 8, c = cls || 'tick', g = tight ? [15, 19, 34] : [16, 21, 38];
    return [T(x, yTop + g[0], n, c), { t: 'line', x1: Math.round(x - w / 2), y1: yTop + g[1], x2: Math.round(x + w / 2), y2: yTop + g[1], cls: /red/.test(c) ? 'cross' : 'axis' }, T(x, yTop + g[2], d, c)];
  }
  function T(x, y, txt, cls, anchor) { return { t: 'text', x: Math.round(x), y: Math.round(y), 'text-anchor': anchor || 'middle', cls: cls || '', txt: String(txt) }; }
  // a row of stacked fractions and symbols, centred at xc; items: a string (symbol or whole number) or { n, d } or { w, n, d }
  function row(xc, y, items, cls) {
    var widths = items.map(function (it) { if (typeof it === 'string') return Math.max(30, it.length * 18 + 12); var fw2 = Math.max(String(it.n).length, String(it.d).length) * 17 + 16; return fw2 + (it.w ? 24 : 0); });
    var total = widths.reduce(function (s, w) { return s + w; }, 0), x = xc - total / 2, out = [];
    items.forEach(function (it, i) {
      var w = widths[i], cx = x + w / 2;
      if (typeof it === 'string') out.push(T(cx, y + 24, it, 'lab' + (cls ? ' ' + cls : '')));
      else {
        var fx = it.w ? cx + 12 : cx, half = (w - (it.w ? 24 : 0)) / 2 - 4;
        if (it.w) out.push(T(x + 12, y + 26, it.w, 'lab' + (cls ? ' ' + cls : '')));
        out.push(T(fx, y + 4, it.n, 'lab' + (cls ? ' ' + cls : '')));
        out.push({ t: 'line', x1: Math.round(fx - half), y1: y + 13, x2: Math.round(fx + half), y2: y + 13 });
        out.push(T(fx, y + 42, it.d, 'lab' + (cls ? ' ' + cls : '')));
      }
      x += w;
    });
    return out;
  }
  function F(n, d) { return { n: n, d: d }; }
  function MX(p) { return p.w && p.n ? { w: p.w, n: p.n, d: p.d } : p.w ? String(p.w) : { n: p.n, d: p.d }; }
  // pieces from piece index k0 (in 1/d units) on a scale of max wholes; whole: draw whole bars instead of pieces
  function geo(max, d) { var X = function (k) { return 60 + k / (d * max) * 480; }; return { X: X, unit: 480 / (d * max) }; }
  function piecesInk(G, k0, n, d, y, h, cls) {
    var out = [];
    for (var i = 0; i < n; i++) { var x1 = G.X(k0 + i), w = G.unit; out.push({ t: 'rect', x: Math.round(x1), y: y, width: Math.round(w), height: h, cls: cls }); if (w >= 40) out.push.apply(out, SF(x1 + w / 2, h < 42 ? y + Math.round((h - 36) / 2) : y - 1, 1, d, null, h < 42)); }
    return out;
  }
  function wholesInk(G, k0, W, d, y, h, cls, bare) {
    var out = [];
    for (var i = 0; i < W; i++) { var x1 = G.X(k0 + i * d), w = G.unit * d; out.push({ t: 'rect', x: Math.round(x1), y: y, width: Math.round(w), height: h, cls: cls }); if (!bare) out.push(T(x1 + w / 2, y + h - 9, '1', 'small')); }
    return out;
  }
  function scaleInk(G, max, d, y) {
    var out = [{ t: 'line', x1: 60, y1: y, x2: 540, y2: y, cls: 'axis' }];
    for (var k = 0; k <= max * d; k++) { var whole = k % d === 0; out.push({ t: 'line', x1: Math.round(G.X(k)), y1: y - (whole ? 10 : 5), x2: Math.round(G.X(k)), y2: y + (whole ? 10 : 5), cls: 'axis' }); if (whole) out.push(T(G.X(k), y + 32, k / d, 'tick')); }
    return out;
  }
  // label: a string, or [n, d] for a stacked fraction
  function bracket(G, k0, k1, y, label, cls) {
    var x1 = G.X(k0) + 3, x2 = G.X(k1) - 3, out = [{ t: 'path', d: 'M' + Math.round(x1) + ' ' + (y - 8) + ' V' + y + ' H' + Math.round(x2) + ' V' + (y - 8), cls: cls || 'hop' }];
    if (Array.isArray(label)) return out.concat(SF((x1 + x2) / 2, y + 2, label[0], label[1], 'small' + (cls === 'hop back' ? ' red' : '')));
    return out.concat(label ? [T((x1 + x2) / 2, y + 26, label, 'small' + (cls === 'hop back' ? ' red' : ''))] : []);
  }

  // decompose: one strip, grouped two ways
  function boardDecompose(N, d, g1, g2) {
    // a small title fraction and a higher strip, so the two sums fit one under the other below it
    var G = geo(1, d), y = 50, h = 40, steps = [], k = 0, lab1 = [];
    function sumTxt(g) { return g.map(function (n) { return n + '/' + d; }).join(' + '); }
    steps.push({ say: spk(N + '/' + d + ' is ' + N + ' pieces of 1/' + d + '. Each piece is a unit fraction.'), ink: SF(300, 2, N, d).concat(piecesInk(G, 0, N, d, y, h, 'hop')).concat(scaleInk(G, 1, d, y + h + 14)) });
    g1.forEach(function (n, i) { lab1 = lab1.concat(bracket(G, k, k + n, y + h + 62, [n, d], i % 2 ? 'hop back' : 'hop')); k += n; });
    steps.push({ say: spk('Cut it one way: ' + N + '/' + d + ' = ' + sumTxt(g1) + '. Nothing was added or taken away.'), ink: lab1.concat(row(300, 216, [F(N, d), '='].concat(join(g1.map(function (n) { return F(n, d); }), '+')))) });
    steps.push({ say: spk('Another way: ' + N + '/' + d + ' = ' + sumTxt(g2) + '.'), ink: row(300, 280, [F(N, d), '='].concat(join(g2.map(function (n) { return F(n, d); }), '+'))) });
    steps.push({ say: spk('Same amount, different sums. Every way adds up to ' + N + ' ' + ords(d) + '.'), ink: [T(575, 270, '✓', 'big good', 'end')] });
    return steps;
  }
  function join(list, s) { var out = []; list.forEach(function (x, i) { if (i) out.push(s); out.push(x); }); return out; }
  // a + b or a − b with the same denominator (fractions or mixed numbers), pieces on one scale above the symbols
  function boardSum(A, B, op, o) {
    o = o || {};
    var d = A.d, NA = imp(A), NB = imp(B), N = op === '-' ? NA - NB : NA + NB, max = Math.max(1, Math.ceil((op === '-' ? NA : N) / d - 1e-9)), G = geo(max, d), y = 78, h = 38, steps = [], W = Math.floor(N / d), r = N % d;
    var mixedA = A.w > 0 || B.w > 0, regroup = op === '-' && A.w > 0 && A.n < B.n;
    var title = row(300, 24, [MX(A), op === '-' ? '−' : '+', MX(B)]);
    function pieceRow(p, k0, cls, cut) { return (mixedA ? wholesInk(G, k0, p.w - (cut || 0), d, y, h, cls, regroup).concat(cut ? piecesInk(G, k0 + (p.w - cut) * d, cut * d, d, y, h, cls) : []) : []).concat(piecesInk(G, k0 + p.w * d, p.n, d, y, h, cls)); }
    // draw A (and B end to end for +)
    var ink = title.concat(pieceRow(A, 0, 'hop')).concat(scaleInk(G, max, d, y + h + 14));
    steps.push({ say: spk(op === '-' ? 'Draw ' + str(A) + ': ' + (mixedA ? 'whole bars, then ' : '') + (A.n ? A.n + ' ' + unitName(A.n, d) : '') + '.' : 'Draw ' + str(A) + ', then ' + str(B) + ' end to end on one scale.'), ink: op === '-' ? ink : ink.concat(pieceRow(B, NA, 'hop back')) });
    if (op === '-') {
      if (regroup) steps.push({ say: spk('There are not enough ' + ords(d) + ' to take away ' + B.n + '. Cut 1 whole into ' + d + ' ' + ords(d) + ': ' + str(A) + ' = ' + (A.w - 1) + ' ' + (A.n + d) + '/' + d + '.'), ink: piecesInk(G, (A.w - 1) * d, d, d, y, h, 'hop').concat(row(300, 182, [MX(A), '=', { w: A.w - 1 || '', n: A.n + d, d: d }])) });
      var cross = []; for (var k = N; k < NA; k++) { var x1 = G.X(k), x2 = G.X(k + 1); cross.push({ t: 'line', x1: Math.round(x1 + 4), y1: y + 4, x2: Math.round(x2 - 4), y2: y + h - 4, cls: 'cross' }); }
      steps.push({ say: spk('Take away ' + str(B) + ' from the end: cross out ' + NB + ' ' + unitName(NB, d) + '.'), ink: cross });
    }
    // say the unit
    if (!mixedA) {
      var sayU = op === '-' ? A.n + ' ' + unitName(A.n, d) + ' take away ' + B.n + ' ' + unitName(B.n, d) + ' is ' + N + ' ' + unitName(N, d) + '.' : A.n + ' ' + unitName(A.n, d) + ' + ' + B.n + ' ' + unitName(B.n, d) + ' = ' + N + ' ' + unitName(N, d) + '.';
      if (o.fade) steps.push({ say: spk('Your turn: count the ' + ords(d) + '. How many are ' + (op === '-' ? 'left' : 'there') + '? Then press Next.'), ink: [] });
      steps.push({ say: spk('Say the unit: ' + sayU + ' The pieces are still ' + ords(d) + ', so the bottom number stays ' + d + '.'), ink: row(300, 230, [F(A.n, d), op === '-' ? '−' : '+', F(B.n, d), '=', F(N, d)]) });
      if (N > d && N % d) steps.push({ say: spk(d + ' ' + ords(d) + ' make 1 whole, so ' + N + '/' + d + ' = ' + W + ' ' + r + '/' + d + '.'), ink: bracket(G, 0, d, y + h + 60, '1 whole', 'hop').concat(row(470, 230, ['=', { w: W, n: r, d: d }], 'good')) });
      steps.push({ say: spk(op === '-' ? 'Check: ' + N + '/' + d + ' is less than the ' + A.n + '/' + d + ' we started with. It makes sense.' : 'Check: ' + N + '/' + d + ' is more than each part. It makes sense.'), ink: [T(575, N > d && N % d ? 300 : 270, '✓', 'big good', 'end')] });
    } else {
      var lines = [];
      if (op === '+') {
        var s = A.n + B.n;
        lines.push({ say: spk('Add the wholes: ' + A.w + ' + ' + B.w + ' = ' + (A.w + B.w) + '. Add the ' + ords(d) + ': ' + A.n + ' + ' + B.n + ' = ' + s + ' ' + unitName(s, d) + '.'), ink: row(300, 230, [String(A.w + B.w), '+', F(s, d)]) });
        if (s >= d) lines.push({ say: spk(s + '/' + d + ' is more than a whole: ' + s + '/' + d + ' = 1 ' + (s - d) + '/' + d + '. Carry 1 to the wholes.'), ink: row(300, 296, ['=', MX(M(W, r, d))], 'good') });  // a full fraction's height below the line above
        else lines.push({ say: spk(str(A) + ' + ' + str(B) + ' = ' + str(M(W, r, d)) + '.'), ink: row(470, 230, ['=', MX(M(W, r, d))], 'good') });
      } else {
        lines.push({ say: spk('What is left: ' + str(A) + ' − ' + str(B) + ' = ' + str(M(W, r, d)) + '.'), ink: row(300, 256, [MX(A), '−', MX(B), '=', MX(M(W, r, d))]) });
      }
      steps = steps.concat(lines);
    }
    if (o.wrong && op === '+' && !mixedA) {
      steps.push({ say: spk('Sam wrote ' + A.n + '/' + d + ' + ' + B.n + '/' + d + ' = ' + N + '/' + (2 * d) + '. That is less than ' + str(A.n >= B.n ? A : B) + ' alone, so it cannot be right: ' + ords(d) + ' do not turn into ' + ords(2 * d) + '.'), ink: [T(170, 318, '✗ Sam:', 'small red')].concat(SF(230, 290, N, 2 * d, 'small red')).concat([T(262, 318, 'is too small', 'small red', 'start')]) });
    }
    return steps;
  }
  // a mixed number and its improper fraction: whole bars cut into pieces, counted
  function boardConvert(W, n, d, back) {
    var N = W * d + n, max = W + 1, G = geo(max, d), y = 80, h = 38, steps = [], A = M(W, n, d);
    var ink = row(300, 24, back ? [F(N, d), '=', '?'] : [MX(A), '=', F('?', d)]);
    steps.push({ say: spk(back ? N + '/' + d + ' is ' + N + ' ' + ords(d) + '. How many wholes is that?' : str(A) + ' is ' + W + (W === 1 ? ' whole' : ' wholes') + ' and ' + n + ' ' + unitName(n, d) + '.'), ink: ink.concat(back ? piecesInk(G, 0, N, d, y, h, 'hop') : wholesInk(G, 0, W, d, y, h, 'hop', true).concat(piecesInk(G, W * d, n, d, y, h, 'hop back'))).concat(scaleInk(G, max, d, y + h + 14)) });
    var br = []; for (var i = 0; i < W; i++) br = br.concat(bracket(G, i * d, (i + 1) * d, y + h + 64, [d, d], 'hop'));
    if (!back) steps.push({ say: spk('Cut each whole into ' + d + ' ' + ords(d) + '. Each whole is ' + d + '/' + d + '.'), ink: piecesInk(G, 0, W * d, d, y, h, 'hop').concat(br) });
    else steps.push({ say: spk('Make groups of ' + d + ' ' + ords(d) + '. Each group is 1 whole.'), ink: br });
    steps.push({ say: spk(back ? W + ' groups of ' + d + ' make ' + W * d + ', and ' + n + ' ' + unitName(n, d) + ' ' + (n === 1 ? 'is' : 'are') + ' left: ' + N + '/' + d + ' = ' + str(A) + '.' : W + ' × ' + d + ' = ' + W * d + ' ' + ords(d) + ', and ' + n + ' more make ' + N + ': ' + str(A) + ' = ' + N + '/' + d + '.'), ink: row(300, 250, back ? [F(N, d), '=', MX(A)] : [MX(A), '=', F(N, d)], 'good').concat([T(300, 330, W + ' × ' + d + ' + ' + n + ' = ' + N, 'small')]) });
    steps.push({ say: spk('Check: ' + str(A) + ' is not ' + (W + n) + '/' + d + '. That would be only ' + (W + n) + ' ' + ords(d) + '.'), ink: [] });
    return steps;
  }
  // N × 1/d: unit pieces counted, with 1 whole marked
  function boardMultiple(N, d) {
    var max = Math.max(1, Math.ceil(N / d)), G = geo(max, d), y = 94, h = 38, steps = [];  // room for the counts above the pieces, under the title
    steps.push({ say: spk(N + ' × 1/' + d + ' means ' + N + ' pieces of 1/' + d + '.'), ink: row(300, 22, [String(N), '×', F(1, d)]).concat(piecesInk(G, 0, N, d, y, h, 'hop')).concat(scaleInk(G, max, d, y + h + 14)) });
    var nums = []; for (var k = 0; k < N; k++) nums.push(T(G.X(k) + G.unit / 2, y - 8, k + 1, 'tick'));
    steps.push({ say: spk('Count them: ' + N + ' ' + ords(d) + '.'), ink: nums });
    steps.push({ say: spk(N + ' × 1/' + d + ' = ' + N + '/' + d + '.'), ink: row(300, 230, [String(N), '×', F(1, d), '=', F(N, d)], 'good') });
    if (N > d) steps.push({ say: spk(N + '/' + d + ' is more than 1 whole, and that is fine: ' + d + ' ' + ords(d) + ' make 1 whole.'), ink: bracket(G, 0, d, y + h + 60, '1 whole', 'hop') });
    return steps;
  }
  // one whiteboard per skill, on its own numbers (the mixed review uses the matching skill's)
  var B = {
    decompose: function (q, R) { var d, N; do { d = pick([5, 6, 8], R); N = ri(3, d - 1, R); } while (d === q.d); var a = ri(1, N - 1, R); return { title: 'One fraction, two sums', steps: boardDecompose(N, d, [a, N - a], N > 3 ? [1, N - 2, 1] : [1, 1, 1]) }; },
    add: function (q, R) { var d, a, b; do { d = pick([4, 5, 6, 8], R); a = ri(1, d - 2, R); b = ri(1, d - 1 - a, R); } while (d === q.d); return { title: 'Counting in unit fractions', steps: boardSum(P(a, d), P(b, d), '+', { fade: q.level >= 3, wrong: q.level >= 2 }) }; },
    sub: function (q, R) { var d, a, b; do { d = pick([5, 6, 8, 10], R); a = ri(3, d - 1, R); b = ri(1, a - 1, R); } while (d === q.d); return { title: 'Taking away unit fractions', steps: boardSum(P(a, d), P(b, d), '-', { fade: q.level >= 3 }) }; },
    multiple: function (q, R) { var d; do { d = pick([3, 4, 5, 6], R); } while (d === q.d); return { title: 'How many unit fractions?', steps: boardMultiple(ri(d + 1, d + 3, R), d) }; },
    convert: function (q, R) { var d; do { d = pick([3, 4, 5], R); } while (d === q.d); var back = /tomix|whole/.test(q.kind || ''); return { title: back ? 'Pieces into wholes' : 'Wholes into pieces', steps: boardConvert(ri(1, 2, R), ri(1, d - 1, R), d, back) }; },
    over1: function (q, R) { var d, a, b; do { d = pick([4, 5, 6], R); a = ri(2, d - 1, R); b = ri(d - a + 1, d - 1, R); } while (d === q.d || a + b === d || a + b >= 2 * d); return { title: 'More than 1 whole', steps: boardSum(P(a, d), P(b, d), '+', { fade: q.level >= 3 }) }; },
    mixadd: function (q, R) { var d, a, b; do { d = pick([3, 4, 5, 6], R); a = ri(1, d - 1, R); b = ri(1, d - 1, R); } while (d === q.d || a + b === d); return { title: 'Wholes, then parts', steps: boardSum(M(1, a, d), M(1, b, d), '+', {}) }; },
    mixsub: function (q, R) { var d, a, b; do { d = pick([3, 4, 5, 6], R); a = ri(1, d - 2, R); b = ri(a + 1, d - 1, R); } while (d === q.d); return { title: 'Cutting a whole to take away', steps: boardSum(M(2, a, d), M(1, b, d), '-', {}) }; },
    stories: function (q, R) { var d, a, b; do { d = pick([5, 6, 8], R); a = ri(1, d - 2, R); b = ri(1, d - 1 - a, R); } while (d === q.d);
      var steps = boardSum(P(a, d), P(b, d), '+', { fade: q.level >= 2 }); steps[0].say = spk('Omar walks ' + a + '/' + d + ' of a kilometre, then ' + b + '/' + d + ' more. How far altogether? Put together means add. ') + steps[0].say; return { title: 'A story with fractions', steps: steps }; }
  };
  function boardAudit(Bd) { return Bd.steps.length >= 3 ? '' : 'too few steps'; }

  window.G23G4FA = { ri: ri, pick: pick, shuffle: shuffle, fresh: fresh, lvl: lvl, P: P, M: M, val: val, imp: imp, str: str, ords: ords, spk: spk, fr: fr, mx: mx, mxq: mxq,
    figU: figU, figD: figD, reveal: reveal, tip: tip, dialQ: dialQ, choiceQ: choiceQ, auditQ: auditQ, withFig: withFig, M2: M2,
    boardDecompose: boardDecompose, boardSum: boardSum, boardConvert: boardConvert, boardMultiple: boardMultiple, boardAudit: boardAudit, B: B };
})();
