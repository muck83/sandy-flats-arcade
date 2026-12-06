/* Module: Adding fractions and mixed numbers (g4-frac-add, Grade 4, 4.NF.3 and 4.NF.4a). The same denominator only.
   Follows "Grade 4: Adding fractions with like denominators (4.NF.3-4a)" in curriculum/k10/MANIPULATIVES-RESEARCH.md,
   and builds on Grade 3 unit fractions (fr-unit) and Grade 4 equivalence (g4-frac-equiv); it leads to g5-frac-add.
   Key idea: the unit fraction is the counting unit. 3 eighths + 2 eighths = 5 eighths, so the denominator names the
   unit and stays the same; only the number of units changes.
   Representations, in this order: a strip of unit pieces that the student cuts and joins (g23/funit.js in its
   decompose mode, added for this module: the amount never changes, only its name: 3/8 = 1/8 + 2/8 = 1/8 + 1/8 + 1/8;
   grouping 11 fourths into wholes gives 2 3/4; every piece on its own gives 5/4 = 5 × 1/4), pieces of a sum on one
   scale (funit's ruler mode with the ruler fixed in the shared unit, and its "cut a whole" regrouping), the number line
   (hops of 1/d, totals past 1, what is left), then symbols.
   The detective separates the research's tags: add-denominators (1/4 + 2/4 = 3/8), mixed-separate (2 1/4 + 1 2/4 =
   3 3/8), no-regroup (3 1/4 − 1 3/4 = 2 2/4), borrow-ten (3 1/4 → 2 11/4), improper-wrong (9/6 "cannot be right") and
   mixed-convert (2 3/4 = 5/4).
   Contexts: a kunafa tray, a walk to the AISR gate, ribbon for Sports Day, laban in a jug, dates by the kilogram,
   a Riyadh Metro ride; a bakery in Istanbul, a fun run in Sydney and a market in Nairobi for transfer. Wording is
   our own. Every answer is computed from its numbers and re-derived by g23/tools/validate.js. */
(function () {
  var S = G23.S;
  var pt = G23FracKit.pt, shop = G23FracKit.shop, flexScr = G23FracKit.flexScr, cyc = G23FracKit.cyc;
  var NUM = G23FracKit.NUM, TENS = G23FracKit.TENS;
  function words(n) { var r = n % 100; return r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : ''); }
  var ORD = ['', 'whole', 'half', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth', 'thirteenth', 'fourteenth', 'fifteenth', 'sixteenth', 'seventeenth', 'eighteenth', 'nineteenth', 'twentieth', 'twenty-first', 'twenty-second', 'twenty-third', 'twenty-fourth'];
  function ords(d) { return d === 2 ? 'halves' : ORD[d] + 's'; }
  function fw(n, d) { if (d === 1) return words(n) + ' over one'; return words(n) + ' ' + (n === 1 ? ORD[d] : ords(d)); }
  // the spoken form of a caption: mixed numbers, fractions, symbols and numbers in words; names respelled
  function spoken(cap) {
    return cap.replace(/kunafa/g, 'koo-NAH-fa').replace(/laban/g, 'LAH-ban').replace(/Al-Qassim/g, 'al-ka-SEEM')
      .replace(/(\d+) \?\/(\d+)/g, function (m, w, d) { return words(+w) + ' and how many ' + ords(+d); })
      .replace(/(\d+) (\d+)\/(\d+)/g, function (m, w, n, d) { return words(+w) + ' and ' + fw(+n, +d); })
      .replace(/\?\/(\d+)/g, function (m, d) { return 'how many ' + ords(+d); })
      .replace(/(\d+)\/\?/g, function (m, n) { return words(+n) + ' over what number'; })
      .replace(/(\d+)\/(\d+)/g, function (m, n, d) { return fw(+n, +d); })
      .replace(/\? × /g, 'how many times ').replace(/ km\b/g, ' kilometres').replace(/ kg\b/g, ' kilograms').replace(/ m\b/g, ' metres').replace(/ L\b/g, ' litres')
      .replace(/ \+ /g, ' plus ').replace(/ − /g, ' minus ').replace(/ × /g, ' times ').replace(/ = /g, ' equals ')
      .replace(/\d+/g, function (n) { return words(+n); }).replace(/ {2,}/g, ' ').trim().replace(/(^|[.!?] ~* *)([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); });
  }
  // the teacher's rule: a fraction is never shown with a slash. Captions, hints, notes and warm-up text are plain text
  // (the engine writes them with textContent), so there fractions are written in words ("3 eighths", "2 and 3 fourths");
  // pictures, equations and choices show them stacked (.fr-frac). Captions are written with slashes here for clarity and
  // turned into words by textify(); the spoken form is made from the same source.
  function un(n, d) { return +n === 1 ? ORD[d] : ords(+d); }
  function textify(t) {
    return String(t).replace(/(\d+) \?\/(\d+)/g, function (m, w, d) { return w + ' and ? ' + ords(+d); })
      .replace(/\? (\d+)\/(\d+)/g, function (m, n, d) { return '? and ' + n + ' ' + un(n, +d); })
      .replace(/(\d+) (\d+)\/(\d+)/g, function (m, w, n, d) { return w + ' and ' + n + ' ' + un(n, +d); })
      .replace(/\?\/(\d+)/g, function (m, d) { return '? ' + ords(+d); })
      .replace(/(\d+)\/\?/g, function (m, n) { return n + ' over ?'; })
      .replace(/(\d+)\/(\d+) (km|kg|m|L)\b/g, function (m, n, d, u) { return n + ' ' + un(n, +d) + ' of a ' + { km: 'kilometre', kg: 'kilogram', m: 'metre', L: 'litre' }[u]; })
      .replace(/(\d+)\/(\d+)/g, function (m, n, d) { return n + ' ' + un(n, +d); });
  }
  // captions, hints and notes now show fractions stacked: {{frac}} tokens that g23/engine.js draws as a numerator over a
  // bar over a denominator (2 3/4 is a mixed token). textify() above (words) stays for the teacher's text: claims,
  // misconception labels and warm-ups (the warm-up page does not draw tokens).
  function textTok(t) {
    return String(t).replace(/(\d+|\?) (\d+|\?)\/(\d+)/g, function (m, w, n, d) { return '{{frac:' + w + '|' + n + '|' + d + '}}'; })
      .replace(/(\d+|\?)\/(\d+|\?)/g, function (m, n, d) { return '{{frac:' + n + '|' + d + '}}'; });
  }
  // a note: tokens outside its [blank|options], words inside (a token's | would split the options)
  function noteTok(t) { return String(t).split(/(\[[^\]]*\])/).map(function (p, i) { return i % 2 ? textify(p) : textTok(p); }).join(''); }
  // plain text with slash fractions -> stacked markup (for choices, which the engine writes as HTML)
  function stackify(t) {
    if (typeof t !== 'string') return t;
    return t.replace(/(\d+) (\d+)\/(\d+)/g, function (m, w, n, d) { return mx(M(+w, +n, +d)); }).replace(/(\d+)\/(\d+)/g, function (m, n, d) { return fr(n, d); });
  }
  function T(cap, sp) { var s = sp || spoken(cap), c = textTok(cap); return s === c ? S(c) : S(c, s); }

  /* ---------- numbers: a fraction or mixed number is { w, n, d } ---------- */
  function P(n, d) { return { w: 0, n: n, d: d }; }
  function M(w, n, d) { return { w: w, n: n, d: d }; }
  function val(p) { return p.w + p.n / p.d; }
  function str(p) { return p.w && p.n ? p.w + ' ' + p.n + '/' + p.d : p.w ? String(p.w) : p.n + '/' + p.d; } // caption form
  function fr(n, d) { return '<span class="fr-frac"><b>' + n + '</b><i>' + d + '</i></span>'; }
  function mx(p) { return p.w && p.n ? '<span class="fu-mix"><span class="fu-w">' + p.w + '</span>' + fr(p.n, p.d) + '</span>' : p.w ? '<span class="fu-w">' + p.w + '</span>' : fr(p.n, p.d); }
  function mxq(w, d) { return '<span class="fu-mix"><span class="fu-w">' + w + '</span>' + fr('?', d) + '</span>'; }
  function eqFig(html) { return { html: '<div class="g23-eq">' + html + '</div>' }; }
  function sym(op) { return op === '-' ? ' − ' : ' + '; }
  function same(a, b) { if (a.d !== b.d) throw new Error('g4-frac-add: the denominators must match'); return a.d; }
  // two pieces on one scale above a ruler fixed in their shared unit (funit's ruler mode); eq false | 'plain' | 'hide' | true
  function uf(a, b, op, eq, more) { return { tool: 'funit', cfg: Object.assign({ a: a, b: b, op: op, unit: same(a, b), eq: eq || false }, more || {}) }; }
  // pieces only, no ruler, with the 0, 1, 2 marks
  function ufBare(a, b, op, eq) { same(a, b); return { tool: 'funit', cfg: { a: a, b: b, op: op, eq: eq || false } }; }
  // the decompose strip as a still picture: groups are piece counts, left to right
  function df(a, groups, eq) { return { tool: 'funit', cfg: { mode: 'decompose', a: a, groups: groups, eq: eq || false } }; }
  function cutsOf(groups) { var c = [], s = 0; groups.slice(0, -1).forEach(function (k) { s += k; c.push(s); }); return c; }
  function wholesOf(N, d) { var g = []; for (var i = 0; i < Math.floor(N / d); i++) g.push(d); if (N % d) g.push(N % d); return g; }
  function allOnes(N) { var g = []; for (var i = 0; i < N; i++) g.push(1); return g; }
  function key(groups) { return groups.slice().sort(function (x, y) { return x - y; }).join('+'); }
  // help on request (engine sc.peek)
  function pk(it, peek, label) { if (!it.support) { it.peek = peek; it.peekLabel = label || 'Show me the pieces'; } return it; }
  // the right choice is found by value: exactly one listed answer must equal the target
  function only(list, target) { var hit = []; list.forEach(function (p, i) { if (Math.abs(val(p) - target) < 1e-9) hit.push(i); }); if (hit.length !== 1) throw new Error('g4-frac-add: ' + hit.length + ' choices equal ' + target); return hit[0]; }
  function distinct(list) { var seen = {}; list.forEach(function (p) { var k = str(p); if (seen[k]) throw new Error('g4-frac-add: duplicate choice ' + k); seen[k] = 1; }); }
  function d2() { return { places: ['t', 'o'] }; }

  /* ---------- decompose: a fraction as a sum of unit fractions ---------- */
  // the strip tool. task: 'split' (any 2 or more parts), 'units' (every piece on its own), 'ways' (two different
  // groupings), 'wholes' (group an improper fraction into wholes), 'match' (a given grouping, in any order)
  function decCfg(N, d, live, start) { return { mode: 'decompose', a: [N, d], readout: live ? 'live' : 'hidden', cuts: start || [] }; }
  function decTool(N, d, task, opts) {
    opts = opts || {}; var g = opts.groups, it, cfg = decCfg(N, d, opts.support || opts.live, opts.start);
    var checks = {
      split: [function (st) { return !!st && st.parts >= 2; }, { cuts: [1] }],
      units: [function (st) { return !!st && st.allUnits; }, { cuts: cutsOf(allOnes(N)) }],
      ways: [function (st) { return !!st && st.ways >= 2; }, { cuts: [1], seen: [cutsOf(allOnes(N))] }],
      wholes: [function (st) { return !!st && !!st.mixed && st.mixed.w === Math.floor(N / d) && st.mixed.n === N % d; }, { cuts: cutsOf(wholesOf(N, d)) }],
      match: [function (st) { return !!st && key(st.groups) === key(g || [1]); }, { cuts: cutsOf(g || [1]) }]
    }[task];
    if (task === 'ways' && N < 3) throw new Error('g4-frac-add: two ways need 3 or more pieces');
    if (task === 'wholes' && (N <= d || N % d === 0)) throw new Error('g4-frac-add: wholes needs an improper fraction that is not a whole number');
    var say = {
      split: 'Tap between two pieces to cut ' + N + '/' + d + ' into parts.',
      units: 'Cut ' + N + '/' + d + ' into unit fractions: ~ every piece on its own.',
      ways: 'Split ' + N + '/' + d + ' one way, ~ then change it to a different way.',
      wholes: 'Group the ' + ords(d) + ' into wholes. ~ ' + d + ' ' + ords(d) + ' make 1 whole. ~ How many wholes are in ' + N + '/' + d + '?',
      match: 'Cut the strip to show ' + N + '/' + d + ' = ' + (g || []).map(function (k) { return k + '/' + d; }).join(' + ') + '.'
    }[task];
    it = { group: 'decompose', dim: 'concept', claim: task === 'units' ? 'multiple' : task === 'wholes' ? 'convert' : 'decompose', kind: 'tool', tool: 'funit', cfg: cfg,
      check: checks[0], example: checks[1],
      diag: function (st) { if (task === 'ways' && st && st.ways === 1) return T('That is one way. ~ Now cut or join to make a different one.'); if (task === 'wholes') return T('Make groups of ' + d + ' pieces. ~ Tap between pieces to cut.'); if (task === 'units') return T('Cut between every two pieces, ~ or press Every piece.'); return T('Tap the line between two pieces.'); },
      say: T(opts.say || say) };
    if (opts.support) { it.support = true; }
    return it;
  }
  function decSumDial(N, d, first, support) { // N/d = first/d + ?/d
    if (first >= N) throw new Error('g4-frac-add: nothing left');
    var it = { group: 'decompose', dim: 'concept', claim: 'decompose', kind: 'dial', ans: N - first, data: { calc: [N, '-', first] }, dial: d2(),
      fig: eqFig(fr(N, d) + ' = ' + fr(first, d) + ' + ' + fr('?', d)), say: T(N + '/' + d + ' = ' + first + '/' + d + ' + ?/' + d),
      detect: function () { return ['slip']; } };
    if (support) { it.support = true; it.fig = df(P(N, d), [first, N - first], 'hide'); it.say = T('Count the pieces in the second part. ~ ' + N + '/' + d + ' = ' + first + '/' + d + ' + ?/' + d); }
    return pk(it, df(P(N, d), [first, N - first]), 'Show me the strip');
  }
  function decChoose(N, d, x, k) { // which sum makes N/d? (right; the same tops over the halved unit: add-denominators; too much)
    var y = N - x; if (y < 1 || d % 2) throw new Error('g4-frac-add: decChoose needs an even denominator');
    var list = [x + '/' + d + ' + ' + y + '/' + d, x + '/' + (d / 2) + ' + ' + y + '/' + (d / 2), N + '/' + d + ' + ' + N + '/' + d];
    var html = [fr(x, d) + ' + ' + fr(y, d), fr(x, d / 2) + ' + ' + fr(y, d / 2), fr(N, d) + ' + ' + fr(N, d)], c = cyc([0, 1, 2], k);
    return pk({ group: 'decompose', dim: 'concept', claim: 'decompose', kind: 'choose', big: true, choices: c.choices.map(function (i) { return html[i]; }), ans: c.ans,
      fig: eqFig(fr(N, d) + ' = ?'), say: T('Which sum is equal to ' + N + '/' + d + '?'),
      detect: function (i) { return i === c.at(1) ? ['add-denominators'] : i === c.at(2) ? ['slip'] : []; } }, df(P(N, d), [x, y]), 'Show me the strip');
  }

  /* ---------- add and subtract with the same denominator ---------- */
  function addDial(a, b, d, support) { // a/d + b/d = ?/d (the total may pass 1: an improper answer is fine)
    var A = P(a, d), B = P(b, d);
    var it = { group: 'add', dim: 'procedure', claim: 'add-like', kind: 'dial', ans: a + b, data: { calc: [a, '+', b] }, dial: d2(),
      fig: eqFig(fr(a, d) + ' + ' + fr(b, d) + ' = ' + fr('?', d)), say: T(a + '/' + d + ' + ' + b + '/' + d + ' = ?/' + d),
      detect: function (v) { return v === a + b - d && a + b > d ? ['improper-wrong'] : ['slip']; } };
    if (support) { it.support = true; it.fig = uf(A, B, '+', 'hide'); it.say = T('Count the ' + ords(d) + '. ~ ' + a + ' ' + ords(d) + ' and ' + b + ' more. ~ ' + a + '/' + d + ' + ' + b + '/' + d + ' = ?/' + d); }
    return pk(it, uf(A, B, '+'), 'Show me the pieces');
  }
  function addDen(a, b, d) { // a/d + b/d = (a + b)/? : adding the denominators gives 2d
    return pk({ group: 'add', dim: 'concept', claim: 'unit', kind: 'dial', ans: d, data: { calc: [d, '+', 0] }, dial: d2(),
      fig: eqFig(fr(a, d) + ' + ' + fr(b, d) + ' = ' + fr(a + b, '?')), say: T(a + '/' + d + ' + ' + b + '/' + d + ' = ' + (a + b) + '/?'),
      detect: function (v) { return v === 2 * d ? ['add-denominators'] : ['slip']; } }, uf(P(a, d), P(b, d), '+'), 'Show me the pieces');
  }
  function sumChoice(a, b, d, k) {
    var list = [P(a + b, d), P(a + b, 2 * d), P(a * b === a + b ? a + b + 1 : a * b, d)]; distinct(list);
    var c = cyc(list, k), ans = only(c.choices, (a + b) / d); if (ans !== c.ans) throw new Error('g4-frac-add: sum key');
    return pk({ group: 'add', dim: 'procedure', claim: 'add-like', kind: 'choose', big: true, choices: c.choices.map(mx), ans: ans,
      fig: eqFig(fr(a, d) + ' + ' + fr(b, d) + ' = ?'), say: T(a + '/' + d + ' + ' + b + '/' + d + ' = ?'),
      detect: function (i) { return i === c.at(1) ? ['add-denominators'] : i === c.at(2) ? ['slip'] : []; } }, uf(P(a, d), P(b, d), '+'), 'Show me the pieces');
  }
  function lineAdd(a, b, d, support) { // hop a/d, then b/d more, on a number line in d-ths
    var max = a + b > d ? 2 : 1;
    var it = { group: 'add', dim: 'procedure', claim: 'add-like', kind: 'tool', tool: 'fline', fig: eqFig(fr(a, d) + ' + ' + fr(b, d)),
      cfg: { max: max, parts: d, allow: { parts: false }, labels: 'ends', readout: support ? 'live' : 'hidden' },
      check: function (st) { return pt(st) === a + b && st.parts === d; }, example: { point: { num: a + b, den: d } },
      detect: function () { return ['slip']; },
      diag: function (st) { return pt(st) === null ? T('Tap a mark on the line.') : T('Start at 0. ~ Hop ' + a + ' ' + ords(d) + ', ~ then ' + b + ' more.'); },
      say: T('Put the point at ' + a + '/' + d + ' + ' + b + '/' + d + ' on the line.') };
    if (support) { it.support = true; it.say = T('Each space is 1/' + d + '. ~ Count ' + a + ' spaces, ~ then ' + b + ' more. ~ Put the point there.'); }
    return it;
  }
  function addMix(a, b, d, support) { // a/d + b/d = 1 ?/d (the total passes 1)
    if (a + b <= d || a + b >= 2 * d) throw new Error('g4-frac-add: addMix needs a total between 1 and 2');
    var it = { group: 'add', dim: 'procedure', claim: 'add-like', kind: 'dial', ans: a + b - d, data: { calc: [a, '+', b, '-', d] }, dial: d2(),
      fig: eqFig(fr(a, d) + ' + ' + fr(b, d) + ' = ' + mxq(1, d)), say: T(a + '/' + d + ' + ' + b + '/' + d + ' = 1 ?/' + d),
      detect: function (v) { return v === a + b ? ['mixed-convert'] : ['slip']; } };
    if (support) { it.support = true; it.fig = uf(P(a, d), P(b, d), '+', 'hide'); }
    return pk(it, uf(P(a, d), P(b, d), '+'), 'Show me the pieces');
  }
  function improperOK(a, b, d, name, k) { // a friend's improper answer: right, or "the top cannot be bigger"?
    if (a + b <= d) throw new Error('g4-frac-add: not improper');
    var r = M(1, a + b - d, d), c = cyc(['Yes: ' + (a + b) + '/' + d + ' is the same as ' + str(r), 'No: the top cannot be bigger than the bottom', 'No: it is ' + (a + b) + '/' + (2 * d)], k);
    return pk({ group: 'add', dim: 'concept', claim: 'add-like', kind: 'choose', choices: c.choices, ans: c.ans, fig: eqFig(fr(a, d) + ' + ' + fr(b, d) + ' = ' + fr(a + b, d)),
      say: T(name + ' says ' + a + '/' + d + ' + ' + b + '/' + d + ' = ' + (a + b) + '/' + d + '. ~~ Is that right?'),
      detect: function (i) { return i === c.at(1) ? ['improper-wrong'] : i === c.at(2) ? ['add-denominators'] : []; } }, uf(P(a, d), P(b, d), '+'), 'Show me the pieces');
  }
  function subDial(a, b, d, support) {
    if (b >= a) throw new Error('g4-frac-add: negative');
    var it = { group: 'sub', dim: 'procedure', claim: 'sub-like', kind: 'dial', ans: a - b, data: { calc: [a, '-', b] }, dial: d2(),
      fig: eqFig(fr(a, d) + ' − ' + fr(b, d) + ' = ' + fr('?', d)), say: T(a + '/' + d + ' − ' + b + '/' + d + ' = ?/' + d),
      detect: function () { return ['slip']; } };
    if (support) { it.support = true; it.fig = uf(P(a, d), P(b, d), '-', 'hide'); it.say = T('Take ' + b + ' ' + ords(d) + ' away from ' + a + ' ' + ords(d) + '. ~ ' + a + '/' + d + ' − ' + b + '/' + d + ' = ?/' + d); }
    return pk(it, uf(P(a, d), P(b, d), '-'), 'Show me the pieces');
  }
  function subDen(a, b, d) { // a/d − b/d = (a − b)/? : subtracting the denominators gives 0
    return pk({ group: 'sub', dim: 'concept', claim: 'unit', kind: 'dial', ans: d, data: { calc: [d, '-', 0] }, dial: d2(),
      fig: eqFig(fr(a, d) + ' − ' + fr(b, d) + ' = ' + fr(a - b, '?')), say: T(a + '/' + d + ' − ' + b + '/' + d + ' = ' + (a - b) + '/?'),
      detect: function (v) { return v === 0 ? ['add-denominators'] : ['slip']; } }, uf(P(a, d), P(b, d), '-'), 'Show me the pieces');
  }
  function lineSub(a, b, d) { // start at a/d, hop back b/d
    return { group: 'sub', dim: 'procedure', claim: 'sub-like', kind: 'tool', tool: 'fline', fig: eqFig(fr(a, d) + ' − ' + fr(b, d)),
      cfg: { max: a > d ? 2 : 1, parts: d, allow: { parts: false }, labels: 'ends', readout: 'hidden', point: { num: a, den: d } },
      check: function (st) { return pt(st) === a - b && st.parts === d; }, example: { point: { num: a - b, den: d } },
      detect: function () { return ['slip']; },
      diag: function () { return T('Start at ' + a + '/' + d + '. ~ Hop back ' + b + ' ' + ords(d) + '.'); },
      say: T('The point is at ' + a + '/' + d + '. ~ Move it to ' + a + '/' + d + ' − ' + b + '/' + d + '.') };
  }
  function subChoice(a, b, d, k) {
    var list = [P(a - b, d), P(a + b, d), P(a - b, 2 * d)]; distinct(list);
    var c = cyc(list, k), ans = only(c.choices, (a - b) / d); if (ans !== c.ans) throw new Error('g4-frac-add: sub key');
    return pk({ group: 'sub', dim: 'procedure', claim: 'sub-like', kind: 'choose', big: true, choices: c.choices.map(mx), ans: ans,
      fig: eqFig(fr(a, d) + ' − ' + fr(b, d) + ' = ?'), say: T(a + '/' + d + ' − ' + b + '/' + d + ' = ?'),
      detect: function (i) { return i === c.at(1) ? ['slip'] : i === c.at(2) ? ['add-denominators'] : []; } }, uf(P(a, d), P(b, d), '-'), 'Show me the pieces');
  }

  /* ---------- a fraction as a multiple of a unit fraction (4.NF.4a) ---------- */
  function multDial(N, d, support) { // N/d = ? × 1/d
    var it = { group: 'multiple', dim: 'concept', claim: 'multiple', kind: 'dial', ans: N, data: { calc: [N, '×', 1] }, dial: d2(),
      fig: eqFig(fr(N, d) + ' = ? × ' + fr(1, d)), say: T(N + '/' + d + ' = ? × 1/' + d),
      detect: function (v) { return v === d ? ['slip'] : v === N - d && N > d ? ['improper-wrong'] : ['slip']; } };
    if (support) { it.support = true; it.fig = df(P(N, d), allOnes(N), false); it.say = T('Count the unit pieces. ~ ' + N + '/' + d + ' = ? × 1/' + d); }
    return pk(it, df(P(N, d), allOnes(N)), 'Show me the unit pieces');
  }
  function timesDial(N, d) { // N × 1/d = ?/d
    return pk({ group: 'multiple', dim: 'concept', claim: 'multiple', kind: 'dial', ans: N, data: { calc: [N, '×', 1] }, dial: d2(),
      fig: eqFig(N + ' × ' + fr(1, d) + ' = ' + fr('?', d)), say: T(N + ' × 1/' + d + ' = ?/' + d),
      detect: function () { return ['slip']; } }, df(P(N, d), allOnes(N)), 'Show me the unit pieces');
  }
  function multChoose(N, d, k) { // which is the same as N/d? (N × 1/d; d × 1/N; "not a real fraction")
    if (N <= d) throw new Error('g4-frac-add: multChoose wants an improper fraction');
    var html = [N + ' × ' + fr(1, d), d + ' × ' + fr(1, N), 'It is not a real fraction: ' + N + ' is more than ' + d], c = cyc([0, 1, 2], k);
    return pk({ group: 'multiple', dim: 'concept', claim: 'multiple', kind: 'choose', choices: c.choices.map(function (i) { return html[i]; }), ans: c.ans,
      fig: eqFig(fr(N, d) + ' = ?'), say: T('Which is the same as ' + N + '/' + d + '?'),
      detect: function (i) { return i === c.at(1) ? ['slip'] : i === c.at(2) ? ['improper-wrong'] : []; } }, df(P(N, d), allOnes(N)), 'Show me the unit pieces');
  }

  /* ---------- mixed numbers and improper fractions ---------- */
  function toImp(W, n, d, support) { // W n/d = ?/d
    var it = { group: 'convert', dim: 'procedure', claim: 'convert', kind: 'dial', ans: W * d + n, data: { calc: [W, '×', d, '+', n] }, dial: d2(),
      fig: eqFig(mx(M(W, n, d)) + ' = ' + fr('?', d)), say: T(W + ' ' + n + '/' + d + ' = ?/' + d),
      detect: function (v) { return v === W + n || v === W * n ? ['mixed-convert'] : ['slip']; } };
    if (support) { it.support = true; it.fig = df(P(W * d + n, d), wholesOf(W * d + n, d), false); it.say = T('Each whole is ' + d + ' ' + ords(d) + '. ~ Count all the pieces. ~ ' + W + ' ' + n + '/' + d + ' = ?/' + d); }
    return pk(it, df(P(W * d + n, d), wholesOf(W * d + n, d)), 'Show me the strip');
  }
  function toMix(N, d) { // N/d = W ?/d
    var W = Math.floor(N / d), r = N % d; if (W < 1 || !r) throw new Error('g4-frac-add: toMix');
    return pk({ group: 'convert', dim: 'procedure', claim: 'convert', kind: 'dial', ans: r, data: { calc: [N, '-', W * d] }, dial: d2(),
      fig: eqFig(fr(N, d) + ' = ' + mxq(W, d)), say: T(N + '/' + d + ' = ' + W + ' ?/' + d),
      detect: function (v) { return v === N || (W > 1 && v === N - d) ? ['mixed-convert'] : ['slip']; } }, df(P(N, d), wholesOf(N, d)), 'Show me the strip');
  }
  function convChoose(W, n, d, k) { // which improper fraction is W n/d? (right; W + n: mixed-convert; W × n: mixed-convert)
    var list = [P(W * d + n, d), P(W + n, d), P(W * n === W + n ? W * n + d : W * n, d)]; distinct(list);
    var c = cyc(list, k), ans = only(c.choices, W + n / d); if (ans !== c.ans) throw new Error('g4-frac-add: convert key');
    return pk({ group: 'convert', dim: 'procedure', claim: 'convert', kind: 'choose', big: true, choices: c.choices.map(mx), ans: ans,
      fig: eqFig(mx(M(W, n, d)) + ' = ?'), say: T('Which is the same as ' + W + ' ' + n + '/' + d + '?'),
      detect: function (i) { return i === c.at(1) || i === c.at(2) ? ['mixed-convert'] : []; } }, df(P(W * d + n, d), wholesOf(W * d + n, d)), 'Show me the strip');
  }

  /* ---------- adding and subtracting mixed numbers ---------- */
  function mixAddChoice(A, B, k) { // fractions under 1: right; the denominators added too (mixed-separate); the wholes dropped
    var d = same(A, B); if (A.n + B.n >= d) throw new Error('g4-frac-add: carries');
    var list = [M(A.w + B.w, A.n + B.n, d), M(A.w + B.w, A.n + B.n, 2 * d), P(A.n + B.n, d)]; distinct(list);
    var c = cyc(list, k), ans = only(c.choices, val(A) + val(B)); if (ans !== c.ans) throw new Error('g4-frac-add: mixed key');
    return pk({ group: 'mixed', dim: 'procedure', claim: 'mixed', kind: 'choose', big: true, choices: c.choices.map(mx), ans: ans, fig: eqFig(mx(A) + ' + ' + mx(B) + ' = ?'),
      say: T(str(A) + ' + ' + str(B) + ' = ?'), detect: function (i) { return i === c.at(1) ? ['mixed-separate'] : i === c.at(2) ? ['slip'] : []; } }, uf(A, B, '+'), 'Show me the pieces');
  }
  function mixAddMiss(A, B, support) { // W ?/d with or without a carry
    var d = same(A, B), N = A.n + B.n, W = A.w + B.w + (N >= d ? 1 : 0), ans = N % d;
    if (!ans) throw new Error('g4-frac-add: a whole-number sum');
    var it = { group: 'mixed', dim: 'procedure', claim: 'mixed', kind: 'dial', ans: ans, data: { calc: N >= d ? [A.n, '+', B.n, '-', d] : [A.n, '+', B.n] }, dial: d2(),
      fig: eqFig(mx(A) + ' + ' + mx(B) + ' = ' + mxq(W, d)), say: T(str(A) + ' + ' + str(B) + ' = ' + W + ' ?/' + d),
      detect: function (v) { return v === N && N >= d ? ['mixed-convert'] : ['slip']; } };
    if (support) { it.support = true; it.fig = uf(A, B, '+', 'hide'); it.say = T('Add the wholes, ~ then the ' + ords(d) + '. ~ ' + str(A) + ' + ' + str(B) + ' = ' + W + ' ?/' + d); }
    return pk(it, uf(A, B, '+'), 'Show me the pieces');
  }
  function regroupDial(A, B, support) { // first A = (w − 1) ?/d
    var d = same(A, B); if (A.n >= B.n) throw new Error('g4-frac-add: no regroup');
    var it = { group: 'mixed', dim: 'procedure', claim: 'regroup', kind: 'dial', ans: A.n + d, data: { calc: [A.n, '+', d] }, dial: d2(),
      fig: eqFig(mx(A) + ' = ' + mxq(A.w - 1, d)), say: T('To work out ' + str(A) + ' − ' + str(B) + ', ~ first regroup: ~ ' + str(A) + ' = ' + (A.w - 1) + ' ?/' + d),
      detect: function (v) { if (v === A.n + 10) return ['borrow-ten']; if (v === B.n - A.n) return ['no-regroup']; return ['slip']; } };
    if (support) { it.support = true; it.fig = uf(A, B, '-', false, { regrouped: 1 }); it.say = T('One whole is cut into ' + ords(d) + '. ~ ' + str(A) + ' = ' + (A.w - 1) + ' ?/' + d); }
    return pk(it, uf(A, B, '-', false, { regrouped: 1 }), 'Show me a whole cut into parts');
  }
  function mixSubDial(A, B) { // A − B with regrouping: the whole is shown, the numerator is asked
    var d = same(A, B), N = (A.w * d + A.n) - (B.w * d + B.n), W = Math.floor(N / d), r = N % d;
    if (A.n >= B.n || !r) throw new Error('g4-frac-add: mixSubDial');
    return pk({ group: 'mixed', dim: 'procedure', claim: 'regroup', kind: 'dial', ans: r, data: { calc: [A.n, '+', d, '-', B.n] }, dial: d2(),
      fig: eqFig(mx(A) + ' − ' + mx(B) + ' = ' + mxq(W, d)), say: T(str(A) + ' − ' + str(B) + ' = ' + W + ' ?/' + d),
      detect: function (v) { if (v === B.n - A.n) return ['no-regroup']; if (v === A.n + 10 - B.n) return ['borrow-ten']; return ['slip']; } }, uf(A, B, '-', false, { regrouped: 1 }), 'Show me the pieces');
  }
  function mixSubChoice(A, B, k) {
    var d = same(A, B), N = (A.w * d + A.n) - (B.w * d + B.n);
    var list = [M(Math.floor(N / d), N % d, d), M(A.w - B.w, B.n - A.n, d), M(A.w - 1 - B.w, A.n + 10 - B.n, d)]; distinct(list);
    var c = cyc(list, k), ans = only(c.choices, val(A) - val(B)); if (ans !== c.ans) throw new Error('g4-frac-add: sub key');
    return pk({ group: 'mixed', dim: 'procedure', claim: 'regroup', kind: 'choose', big: true, choices: c.choices.map(mx), ans: ans, fig: eqFig(mx(A) + ' − ' + mx(B) + ' = ?'),
      say: T(str(A) + ' − ' + str(B) + ' = ?'), detect: function (i) { return i === c.at(1) ? ['no-regroup'] : i === c.at(2) ? ['borrow-ten'] : []; } }, uf(A, B, '-', false, { regrouped: 1 }), 'Show me the pieces');
  }
  function regroupTool(A, B, support) {
    var d = same(A, B);
    var it = { group: 'mixed', dim: 'procedure', claim: 'regroup', kind: 'tool', tool: 'funit', cfg: { a: A, b: B, op: '-', unit: d, units: [d], allow: { regroup: true, unit: false }, readout: support ? 'live' : 'hidden' },
      check: function (st) { return !!st && st.ready && st.regrouped >= 1; }, example: { unit: d, regrouped: 1 },
      diag: function () { return T('Tap a whole bar to cut it into ' + ords(d) + '.'); },
      say: T('There are not enough ' + ords(d) + ' to take away ' + str(B) + '. ~ Cut a whole into ' + ords(d) + '.') };
    if (support) { it.support = true; it.say = T('Tap a whole bar, ~ or press Cut a whole. ~ Then you can take away ' + str(B) + '.'); }
    return it;
  }

  /* ---------- micro-lessons ---------- */
  function microUnits() {
    return { group: 'add', dim: 'concept', support: true, micro: true, microFor: ['add-denominators'], screens: [
      { kind: 'talk', fig: uf(P(1, 4), P(2, 4), '+', true), say: T('Fourths are the unit, ~ like apples. ~ 1 fourth and 2 fourths ~ is 3 fourths. ~ The pieces stay fourths: ~ 1/4 + 2/4 = 3/4, ~ not 3/8.') },
      lineAdd(3, 2, 8, true)
    ] };
  }
  function microSub() {
    return { group: 'sub', dim: 'concept', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: uf(P(5, 6), P(2, 6), '-', true), say: T('Taking away sixths leaves sixths. ~ 5 sixths take away 2 sixths ~ is 3 sixths. ~ The bottom number names the pieces. ~ It does not change.') },
      { kind: 'dial', fig: uf(P(7, 8), P(3, 8), '-', 'hide'), ans: 4, data: { calc: [7, '-', 3] }, dial: d2(), say: T('7/8 − 3/8 = ?/8'), done: T('4 eighths are left. ~ 7/8 − 3/8 = 4/8.') }
    ] };
  }
  function microDecompose() {
    return { group: 'decompose', dim: 'concept', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: df(P(3, 8), [1, 2], true), say: T('Cutting the strip does not change how much there is. ~ 3/8 is 1/8 + 2/8, ~ and it is also 1/8 + 1/8 + 1/8. ~ Same amount, ~ different sums.') },
      decTool(4, 6, 'ways', { live: true, say: 'Split 4/6 one way, ~ then a different way.' })
    ] };
  }
  function microImproper() {
    return { group: 'multiple', dim: 'concept', support: true, micro: true, microFor: ['improper-wrong'], screens: [
      { kind: 'talk', fig: df(P(5, 4), [4, 1], true), say: T('5/4 is 5 fourths. ~ 4 of them make 1 whole, ~ and 1 more is left. ~ So 5/4 is more than 1, ~ and that is fine: ~ 5/4 = 1 1/4.') },
      decTool(5, 4, 'units', { live: true, say: 'Cut 5/4 into unit fractions. ~ How many fourths?' })
    ] };
  }
  function microConvert() {
    return { group: 'convert', dim: 'concept', support: true, micro: true, microFor: ['mixed-convert'], screens: [
      { kind: 'talk', fig: df(P(11, 4), [4, 4, 3], true), say: T('2 3/4 is 2 wholes and 3 fourths. ~ Each whole is 4 fourths. ~ 4 + 4 + 3 = 11 fourths. ~ So 2 3/4 = 11/4, ~ not 5/4.') },
      decTool(7, 3, 'wholes', { live: true })
    ] };
  }
  function microRegroup() {
    return { group: 'mixed', dim: 'concept', support: true, micro: true, microFor: ['no-regroup', 'borrow-ten'], screens: [
      { kind: 'talk', fig: uf(M(3, 1, 4), M(1, 3, 4), '-', false, { regrouped: 1 }), say: T('You cannot take 3/4 from 1/4. ~ Do not swap them! ~ Cut 1 whole into fourths instead. ~ A whole is 4 fourths, ~ not 10: ~ 3 1/4 = 2 5/4.') },
      regroupTool(M(2, 1, 3), M(1, 2, 3), true)
    ] };
  }
  function microMixed() {
    return { group: 'mixed', dim: 'concept', support: true, micro: true, microFor: ['mixed-separate'], screens: [
      { kind: 'talk', fig: uf(M(2, 1, 4), M(1, 2, 4), '+', true), say: T('Add the wholes: ~ 2 + 1 = 3. ~ Then add the fourths: ~ 1 fourth and 2 fourths is 3 fourths. ~ The pieces are still fourths, ~ so the answer is 3 3/4, ~ not 3 3/8.') },
      { kind: 'dial', fig: uf(M(1, 2, 6), M(2, 3, 6), '+', 'hide'), ans: 5, data: { calc: [2, '+', 3] }, dial: d2(), say: T('1 2/6 + 2 3/6 = 3 ?/6'), done: T('3 5/6.') }
    ] };
  }
  function microTwoWays() {
    return { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: df(P(7, 4), [4, 3], true), say: T('7/4 can be 7 × 1/4, ~ or 4/4 + 3/4, ~ which is 1 3/4. ~ Different names, ~ the same amount.') },
      decTool(7, 4, 'wholes', { live: true, say: 'Group 7/4 into a whole and the fourths left over.' })
    ] };
  }

  /* ---------- more than one way (the Flexible dimension) ---------- */
  function flexDecomp(N, d, first, second) { // two different sums for the same fraction
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      flexScr(decSumDial(N, d, first)),
      flexScr(decSumDial(N, d, second), T('Now a different way: ~ ' + N + '/' + d + ' = ' + second + '/' + d + ' + ?/' + d))
    ] };
  }
  function flexLineDial(a, b, d) { // the number line, then symbols
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      flexScr(lineAdd(a, b, d)),
      flexScr(addMix(a, b, d), T('Now write it as a mixed number: ~ ' + a + '/' + d + ' + ' + b + '/' + d + ' = 1 ?/' + d))
    ] };
  }
  function flexConvert(W, n, d) { // there and back: a mixed number to an improper fraction, then back again
    var N = W * d + n;
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      flexScr(toImp(W, n, d)),
      flexScr(decTool(N, d, 'wholes'), T('Now go back. ~ Group the ' + N + ' ' + ords(d) + ' into wholes.'))
    ] };
  }
  function flexSupport() {
    var it = decTool(5, 8, 'ways', { support: true }); it.group = 'twoways'; it.dim = 'flexible'; it.claim = 'flexible';
    it.say = T('Cut 5/8 into two parts. ~ Then move the cut to make two different parts.');
    return it;
  }

  /* ---------- transfer: stories (4.NF.3d) and is it reasonable? ---------- */
  function story(a, b, op, say, fig) { // the answer as ?/d, or as W ?/d when it passes a whole
    var d = same(a, b), N = op === '-' ? (a.w * d + a.n) - (b.w * d + b.n) : (a.w * d + a.n) + (b.w * d + b.n), W = Math.floor(N / d), r = N % d, mixed = W >= 1 && r > 0;
    if (N <= 0 || (W >= 1 && !r)) throw new Error('g4-frac-add: story answer');
    var ans = mixed ? r : N;
    return { group: 'story', claim: 'apply', kind: 'dial', ans: ans, data: { calc: mixed ? [N, '-', W * d] : [N, '+', 0] }, dial: d2(), fig: { html: fig }, say: T(say + ' ~~ ' + (mixed ? W + ' ?/' + d : '?/' + d)),
      detect: function (v) { if (mixed && v === N) return ['mixed-convert']; if (op === '-' && a.n < b.n && v === b.n - a.n) return ['no-regroup']; return ['slip']; }, peek: uf(a, b, op), peekLabel: 'Show me the pieces' };
  }
  function reason(a, b, d, name, k, say, fig) { // a friend added the denominators: is that reasonable?
    var big = a >= b ? a : b, c = cyc(['No: ' + (a + b) + '/' + (2 * d) + ' is less than ' + big + '/' + d, 'Yes: add the tops and add the bottoms'], k);
    return { group: 'reason', claim: 'apply', kind: 'choose', choices: c.choices, ans: c.ans, fig: { html: fig }, say: T(say + ' ~ ' + name + ' says that is ' + (a + b) + '/' + (2 * d) + '. ~~ Is that reasonable?'),
      detect: function (i) { return i === c.ans ? [] : ['add-denominators']; }, peek: uf(P(a, d), P(b, d), '+'), peekLabel: 'Show me the pieces' };
  }

  // notes are plain text (words); choices are HTML (stacked); warm-up text is plain text (words)
  function tidy(def) {
    function scr(sc) { if (!sc) return; if (sc.note) sc.note = noteTok(sc.note); if (sc.choices) sc.choices = sc.choices.map(stackify); }
    def.parts.forEach(function (part) { (part.screens || []).forEach(scr); (part.bank || []).forEach(function (b) { (b.screens || [b]).forEach(scr); }); });
    Object.keys(def.probes).forEach(function (k) { scr(def.probes[k].screen); });
    Object.keys(def.claims).forEach(function (k) { def.claims[k] = textify(def.claims[k]); });
    Object.keys(def.misconceptions).forEach(function (k) { def.misconceptions[k].label = textify(def.misconceptions[k].label); });
    Object.keys(def.warmups).forEach(function (k) { var w = def.warmups[k]; ['title', 'launch', 'listen'].forEach(function (f) { w[f] = textify(w[f]); }); ['steps', 'talk'].forEach(function (f) { w[f] = w[f].map(textify); }); });
    return def;
  }
  G23.module(tidy({
    id: 'g4-frac-add', title: 'Adding fractions and mixed numbers', grade: '4', strand: 'Fractions', icon: '➕', retainGroups: ['add', 'sub', 'convert', 'mixed'],
    claims: {
      'unit': 'Counts in unit fractions: 3 eighths + 2 eighths = 5 eighths, so the denominator stays the same',
      'decompose': 'Writes a fraction as a sum of unit fractions, and as sums in more than one way (3/8 = 1/8 + 2/8 = 1/8 + 1/8 + 1/8)',
      'add-like': 'Adds fractions with the same denominator, including totals more than 1',
      'sub-like': 'Subtracts fractions with the same denominator',
      'multiple': 'Sees a fraction as a multiple of a unit fraction (5/4 = 5 × 1/4)',
      'convert': 'Writes a mixed number as an improper fraction and an improper fraction as a mixed number',
      'mixed': 'Adds mixed numbers with the same denominator, adding the wholes and the parts',
      'regroup': 'Subtracts mixed numbers, regrouping 1 whole as d/d when there are not enough parts',
      'apply': 'Solves word problems that join, separate or compare fractions with the same denominator (4.NF.3d)',
      'flexible': 'Shows the same amount more than one way: different sums, the number line and symbols, a mixed number and an improper fraction'
    },
    misconceptions: {
      'add-denominators': { label: 'Adds (or subtracts) the denominators too (1/4 + 2/4 = 3/8)', foundational: true, warmup: 'g4fa-den' },
      'mixed-separate': { label: 'Adds the wholes, numerators and denominators of mixed numbers separately (2 1/4 + 1 2/4 = 3 3/8)', warmup: 'g4fa-den' },
      'no-regroup': { label: 'Takes the smaller fraction from the larger instead of regrouping (3 1/4 − 1 3/4 = 2 2/4)', foundational: true, warmup: 'g4fa-regroup' },
      'borrow-ten': { label: 'Regroups a whole as 10 parts, as with tens (3 1/4 → 2 11/4)', warmup: 'g4fa-regroup' },
      'improper-wrong': { label: 'Thinks an improper fraction is wrong or impossible (9/6 "cannot be right")', warmup: 'g4fa-improper' },
      'mixed-convert': { label: 'Converts a mixed number wrongly (2 3/4 = 5/4), or does not carry a whole (7/6 left as 1 7/6)', warmup: 'g4fa-improper' }
    },
    probes: {
      'add-denominators': { confirm: [0],
        screen: { kind: 'choose', say: T('Quick question. ~ Is 1/2 + 1/2 equal to 2/4?'), choices: ['Yes: add the tops and add the bottoms', 'No: two halves make 1 whole'], ans: 1 } },
      'mixed-separate': { confirm: [0],
        screen: { kind: 'choose', big: true, say: T('Quick question. ~ 1 1/3 + 1 1/3 = ?'), choices: [mx(M(2, 2, 6)), mx(M(2, 2, 3)), mx(M(1, 2, 3))], ans: 1 } },
      'no-regroup': { confirm: [0],
        screen: { kind: 'choose', say: T('Quick question. ~ To work out 2 1/4 − 3/4, ~ can you do 3/4 − 1/4 instead?'), choices: ['Yes: take the smaller from the bigger', 'No: cut a whole into fourths first'], ans: 1 } },
      'borrow-ten': { confirm: [0],
        screen: { kind: 'choose', big: true, say: T('Quick question. ~ 1 whole is how many fourths?'), choices: [fr(10, 4), fr(4, 4), fr(1, 4)], ans: 1 } },
      'improper-wrong': { confirm: [0],
        screen: { kind: 'choose', fig: df(P(5, 4), [4, 1], false), say: T('Quick question. ~ Can a fraction be 5/4?'), choices: ['No: 5 is more than 4', 'Yes: 5 fourths is 1 whole and 1 fourth'], ans: 1 } },
      'mixed-convert': { confirm: [0, 2],
        screen: { kind: 'choose', big: true, say: T('Quick question. ~ 1 2/3 = ?'), choices: [fr(3, 3), fr(5, 3), fr(2, 3)], ans: 1 } }
    },
    warmups: {
      'g4fa-den': { title: 'Is 1/4 + 2/4 = 3/8?', skill: 'g4-frac-add',
        demo: { tool: 'funit', cfg: { mode: 'decompose', a: [3, 4], readout: 'live' } },
        launch: 'Write 1/4 + 2/4 = 3/8 on the board. Say: "Hamad added the tops and the bottoms. Do you agree?" Thumbs up or down.',
        steps: ['Take votes before showing anything.', 'Say it in words: 1 fourth + 2 fourths. How many fourths?', 'Show the strip of 3 fourths and cut it: 3/4 = 1/4 + 2/4. Compare 3/8 with 2/4 on a number line: 3/8 is less than half.'],
        talk: ['Why does the bottom number stay the same?', 'What would 3 eighths + 2 eighths be? Why?'],
        listen: 'Listen for "the bottom number names the pieces" and for the unit said out loud. Students who add the denominators are treating a fraction as two separate whole numbers.' },
      'g4fa-regroup': { title: 'Not enough fourths', skill: 'g4-frac-add',
        demo: { tool: 'funit', cfg: { a: { w: 3, n: 1, d: 4 }, b: { w: 1, n: 3, d: 4 }, op: '-', unit: 4, units: [4], allow: { regroup: true, unit: false }, readout: 'live' } },
        launch: 'Write 3 1/4 − 1 3/4 = 2 2/4. Ask: "Sofia took 1/4 from 3/4 because 3/4 is bigger. What do you think?"',
        steps: ['Show 3 wholes and 1 fourth; take away 1 3/4 from the right-hand end.', 'There is only 1 fourth: tap a whole to cut it into 4 fourths: 3 1/4 = 2 5/4.', 'Take away: 2 5/4 − 1 3/4 = 1 2/4. Compare with Sofia\'s 2 2/4.'],
        talk: ['How many fourths are in 1 whole? Why not 10?', 'How is this like breaking a ten, and how is it different?'],
        listen: 'Listen for "a whole is d parts". Answers like 2 11/4 show the tens habit from whole-number subtraction.' },
      'g4fa-improper': { title: 'Can a fraction be more than 1?', skill: 'g4-frac-add',
        demo: { tool: 'funit', cfg: { mode: 'decompose', a: [11, 4], readout: 'live' } },
        launch: 'Write 11/4 and 2 3/4. Ask: "Rami says 11/4 is not a real fraction. Lina says it is the same as 2 3/4. Who is right?"',
        steps: ['Show the strip of 11 fourths: it goes past 2 on the scale.', 'Cut it into groups of 4: 11/4 = 4/4 + 4/4 + 3/4 = 2 3/4.', 'Write 2 3/4 = 5/4 and ask: how many fourths are really there?'],
        talk: ['Which is easier to add, 2 3/4 or 11/4? When?', 'How many fourths are in 3 wholes?'],
        listen: 'Listen for "each whole is 4 fourths" and for students who accept 11/4 as a number. 5/4 for 2 3/4 shows the whole and the numerator added as plain numbers.' }
    },
    fb: {
      right: [T('Yes! ~ That\'s it.'), T('You got it!'), T('Well done!')],
      tryAgain: T('Not quite. ~ Have another try.'),
      onePlace: T('Try one step at a time.'),
      reveal: T('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: T('Not this time. ~ Here is the answer. ~ Next, ~ let\'s look at it together.'),
      showMe: T('Here is one way. ~ Take a look.'),
      slip: T('That looks like a small slip. ~ Here is the answer. ~ Let\'s try another one.'),
      reversed: T('Check the numbers.'), packOnes: T('Check the ones.'), packTens: T('Check the tens.'),
      checkH: T('Check the hundreds.'), checkT: T('Check the tens.'), checkO: T('Check the ones.'), zeroTens: T('The tens digit is zero.'), zeroOnes: T('The ones digit is zero.'),
      dialHint: T('Not quite. ~ Say the unit: ~ how many of them?'),
      solveHint: T('Not quite. ~ Picture the unit pieces.'),
      'hint_add-denominators': T('The bottom number names the pieces. ~ It stays the same.'),
      'hint_mixed-convert': T('Each whole is a full set of pieces. ~ Count them all.'),
      switchAsk: T('Yes! ~ Now show it a different way.'), switchAskTool: T('Yes! ~ Now show it with a tool.'), switchDifferent: T('Try a different way.'), switchLand: T('Use the tool to reach the answer, ~ then check.'), switchDone: T('Two different ways!'),
      howAsk: T('You did it without a tool! ~ How did you work it out?'), howThanks: T('Thank you for telling me how you did it.'),
      sameWay: T('You already found that way.'), anotherWay: T('Another way! ~ Keep going.'),
      noteTry: T('Try another word.'), notesDone: T('Your notes are complete! ~ You wrote them yourself.'),
      probeThanks: T('Thank you! ~ That helps me understand your thinking.'),
      finished: T('You did it! ~ Look at everything you can do.'),
      timeUp: T('Time is up for today! ~ Your work is saved. ~ Look at what you showed.'),
      retainIntro: T('Welcome back! ~ Let\'s see what you remember. ~ Just a few questions.')
    },
    parts: [
      /* 1. challenge: a quarter of a kunafa tray and two more quarters is not 3/8 of it */
      { key: 'challenge', screens: [
        { kind: 'choose', predict: true, fig: { html: shop('<span class="pv-ico">🍰</span>Reem ate<b>' + fr(1, 4) + ' of the tray</b>', '<span class="pv-ico">🍰</span>her brother ate<b>' + fr(2, 4) + ' of the tray</b>') },
          say: T('Reem ate 1/4 of a kunafa tray. ~ Her brother ate 2/4 of it. ~ He says that together they ate 3/8 of the tray. ~~ What do you think?'), choices: ['3/8 sounds right', 'It must be more than 2/4', 'Not sure'], after: T('Let\'s put the pieces on one tray and see.') },
        { kind: 'talk', fig: uf(P(1, 4), P(2, 4), '+', 'plain'),
          say: T('Fourths are the pieces. ~ 1 fourth and 2 fourths is 3 fourths: ~ 3/4 of the tray. ~ 3/8 is even less than the 2/4 her brother ate. ~ The pieces do not change size, ~ so the bottom number stays the same.') }
      ] },

      /* 2. explore: cut and join a strip of unit pieces */
      { key: 'explore', screens: [
        { kind: 'tool', tool: 'funit', cfg: decCfg(3, 8, true), example: { cuts: [1], seen: [[1, 2]] }, goal: function (st) { return !!st && st.ways >= 2; },
          say: T('Here is 3/8 as 3 pieces of 1/8. ~ Tap between two pieces to cut the strip. ~ Tap again to join. ~ Find two different ways to split 3/8.'),
          goalSay: T('Two ways! ~ 3/8 = 1/8 + 2/8, ~ and 3/8 = 1/8 + 1/8 + 1/8. ~ The amount never changed: ~ only how we split it.') }
      ] },

      /* 3. discover: count the units; a fraction as many unit fractions; always, sometimes or never */
      { key: 'discover', screens: [
        { kind: 'choose', ev: 'visual', claim: 'unit', big: true, fig: uf(P(3, 8), P(2, 8), '+', 'plain'), say: T('3 eighths + 2 eighths. ~~ How much is that?'),
          choices: [fr(5, 8), fr(5, 16), fr(6, 8)], ans: only([P(5, 8), P(5, 16), P(6, 8)], 5 / 8), hint: T('Count the eighths.'), right: T('5 eighths. ~ Just like 3 apples + 2 apples = 5 apples, ~ the unit stays eighths.'),
          note: 'When we add fractions with the same denominator, the [denominator|numerator|answer] stays the same.' },
        { kind: 'tool', ev: 'visual', claim: 'multiple', tool: 'funit', cfg: decCfg(5, 4, true), check: function (st) { return !!st && st.allUnits; }, example: { cuts: [1, 2, 3, 4] },
          diag: function () { return T('Cut between every two pieces, ~ or press Every piece.'); }, say: T('Here is 5/4. ~ Cut it into unit fractions.'), done: T('5 pieces of 1/4: ~ 5/4 = 5 × 1/4. ~ It is more than 1 whole, ~ and that is fine.') },
        { kind: 'choose', ev: 'visual', claim: 'unit', fig: uf(P(5, 6), P(4, 6), '+', 'plain'), say: T('Always, sometimes or never? ~ A fraction can be more than 1, ~ like 9/6.'),
          choices: ['Always', 'Sometimes', 'Never'], ans: 1, hint: T('Look: ~ 5 sixths and 4 sixths go past 1.'), right: T('Sometimes! ~ 9/6 is 1 whole and 3/6. ~ It is called an improper fraction, ~ and it is a real number.'),
          note: 'A fraction like 9/6 is [more than 1|impossible|less than 1].' }
      ] },

      /* 4. notes: words, wholes from pieces, regrouping, mixed numbers */
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'talk', ev: null, fig: { html: '<div class="pv-shop"><div><span class="pv-ico">🧩</span><b>unit fraction ' + fr(1, 8) + '</b><small>كسر الوحدة · one piece</small></div><div><b>' + fr(11, 4) + '</b><small>كسر غير حقيقي · improper fraction</small></div><div><b>' + mx(M(2, 3, 4)) + '</b><small>عدد كسري · mixed number</small></div></div>' },
          say: T('1/8 is a unit fraction: ~ one piece. ~ 11/4 is an improper fraction: ~ the top is bigger. ~ 2 3/4 is a mixed number: ~ 2 wholes and 3/4.'), note: 'A [unit fraction|mixed number|whole] has 1 on top.' },
        { kind: 'tool', claim: 'convert', tool: 'funit', cfg: decCfg(11, 4, true), check: function (st) { return !!st && !!st.mixed && st.mixed.w === 2 && st.mixed.n === 3; }, example: { cuts: [4, 8] },
          diag: function () { return T('Make groups of 4 fourths.'); }, say: T('Group 11/4 into wholes. ~ 4 fourths make 1 whole.'), done: T('11/4 = 4/4 + 4/4 + 3/4 = 2 3/4.'),
          note: 'Every [4 fourths|10 fourths|1 fourth] make 1 whole.' },
        { kind: 'tool', claim: 'regroup', tool: 'funit', cfg: { a: M(2, 1, 4), b: P(3, 4), op: '-', unit: 4, units: [4], allow: { regroup: true, unit: false }, readout: 'live' },
          check: function (st) { return !!st && st.regrouped >= 1; }, example: { unit: 4, regrouped: 1 }, diag: function () { return T('Tap a whole bar.'); },
          say: T('2 1/4 − 3/4. ~ There is only 1 fourth. ~ Tap a whole to cut it into fourths.'), done: T('2 1/4 = 1 5/4. ~ Now take away: ~ 1 5/4 − 3/4 = 1 2/4.'),
          note: 'When there are not enough parts, cut [1 whole|the denominator|the answer] into parts.' },
        { kind: 'choose', claim: 'mixed', big: true, fig: uf(M(2, 1, 4), M(1, 2, 4), '+', 'hide'), say: T('2 1/4 + 1 2/4. ~~ What is the sum?'),
          choices: [mx(M(3, 3, 4)), mx(M(3, 3, 8)), mx(P(3, 4))], ans: only([M(3, 3, 4), M(3, 3, 8), P(3, 4)], 3.75), hint: T('Add the wholes, ~ then the fourths.'), right: T('3 3/4: ~ 3 wholes and 3 fourths.'),
          note: 'With mixed numbers, add the wholes, then the [parts|denominators|tops and bottoms].' },
        { kind: 'mynotes', ev: null, say: T('Now write your notes. ~ Tap the missing word in each one.') }
      ] },

      /* 5. guided: decide, then do */
      { key: 'guided', groups: ['decompose', 'add', 'convert', 'mixed'], bank: [
        { group: 'decompose', dim: 'concept', claim: 'decompose', screens: [
          { kind: 'tool', ev: 'guided', tool: 'funit', cfg: decCfg(5, 6, true), check: function (st) { return !!st && key(st.groups) === '2+3'; }, example: { cuts: [2] },
            diag: function () { return T('Make one part of 2 pieces ~ and one part of 3.'); }, say: T('Cut 5/6 into 2/6 and 3/6.') },
          { kind: 'dial', ev: 'guided', fig: eqFig(fr(5, 6) + ' = ' + fr(1, 6) + ' + ' + fr('?', 6)), ans: 4, data: { calc: [5, '-', 1] }, dial: d2(), say: T('Another way: ~ 5/6 = 1/6 + ?/6'), done: T('5/6 = 1/6 + 4/6. ~ Same amount, ~ a different sum.') }
        ] },
        { group: 'add', dim: 'procedure', claim: 'add-like', screens: [
          { kind: 'choose', ev: 'guided', fig: eqFig(fr(3, 10) + ' + ' + fr(4, 10)), say: T('3/10 + 4/10. ~~ What do we add?'), choices: ['The tenths: 3 + 4', 'The tops and the bottoms', 'The bottoms only'], ans: 0,
            hint: T('Say it in words: ~ 3 tenths + 4 tenths.'), right: T('Yes! ~ Count the tenths.') },
          { kind: 'dial', ev: 'guided', fig: uf(P(3, 10), P(4, 10), '+', 'hide'), ans: 7, data: { calc: [3, '+', 4] }, dial: d2(), say: T('3/10 + 4/10 = ?/10'), done: T('7 tenths. ~ 3/10 + 4/10 = 7/10.') }
        ] },
        { group: 'add', dim: 'concept', claim: 'unit', screens: [
          { kind: 'choose', ev: 'guided', fig: uf(P(1, 4), P(2, 4), '+', 'plain'), say: T('Hamad says 1/4 + 2/4 = 3/8. ~~ Is that reasonable?'), choices: ['Yes', 'No: 3/8 is less than 2/4'], ans: 1,
            hint: T('Is 3/8 more or less than half?'), right: T('Right! ~ The sum must be more than 2/4.') },
          { kind: 'choose', ev: 'guided', big: true, fig: uf(P(5, 8), P(6, 8), '+', 'hide'), say: T('5/8 + 6/8 = 11/8. ~~ How else can we write it?'), choices: [mx(M(1, 3, 8)), mx(M(1, 11, 8)), mx(P(11, 16))], ans: only([M(1, 3, 8), M(1, 11, 8), P(11, 16)], 11 / 8),
            hint: T('8 eighths make 1 whole.'), right: T('Yes! ~ 11/8 = 1 3/8. ~ Both names are right.') }
        ] },
        { group: 'convert', dim: 'procedure', claim: 'convert', screens: [
          { kind: 'choose', ev: 'guided', fig: df(P(14, 5), [5, 5, 4], false), say: T('2 4/5. ~ How many fifths are in 2 wholes?'), choices: ['10', '2', '7'], ans: 0, hint: T('Each whole is 5 fifths.'), right: T('10 fifths.') },
          { kind: 'dial', ev: 'guided', fig: eqFig(mx(M(2, 4, 5)) + ' = ' + fr('?', 5)), ans: 14, data: { calc: [2, '×', 5, '+', 4] }, dial: d2(), say: T('So 2 4/5 = ?/5'), done: T('10 + 4 = 14. ~ 2 4/5 = 14/5.') }
        ] },
        { group: 'convert', dim: 'procedure', claim: 'convert', screens: [
          decTool(10, 3, 'wholes', { live: true }),
          { kind: 'dial', ev: 'guided', fig: eqFig(fr(10, 3) + ' = ' + mxq(3, 3)), ans: 1, data: { calc: [10, '-', 9] }, dial: d2(), say: T('10/3 = 3 ?/3'), done: T('3 wholes and 1 third: ~ 3 1/3.') }
        ] },
        { group: 'mixed', dim: 'procedure', claim: 'mixed', screens: [
          { kind: 'dial', ev: 'guided', fig: uf(M(1, 3, 4), M(1, 2, 4), '+', 'hide'), ans: 5, data: { calc: [3, '+', 2] }, dial: d2(), say: T('1 3/4 + 1 2/4. ~ The fourths: ~ 3/4 + 2/4 = ?/4'), done: T('5/4: ~ more than a whole!') },
          { kind: 'choose', ev: 'guided', big: true, say: T('So 1 3/4 + 1 2/4 = 2 5/4. ~~ How else can we write it?'), choices: [mx(M(3, 1, 4)), mx(M(2, 1, 4)), mx(M(3, 5, 4))], ans: only([M(3, 1, 4), M(2, 1, 4), M(3, 5, 4)], 3.25),
            hint: T('5/4 is 1 whole and 1/4.'), right: T('Yes! ~ 2 5/4 = 3 1/4.') }
        ] },
        { group: 'mixed', dim: 'procedure', claim: 'regroup', screens: [
          { kind: 'choose', ev: 'guided', fig: uf(M(3, 1, 4), M(1, 3, 4), '-', 'plain'), say: T('Sofia says 3 1/4 − 1 3/4 = 2 2/4. ~ She took 1/4 from 3/4. ~~ Is she right?'), choices: ['Yes', 'No: she swapped the fractions'], ans: 1,
            hint: T('Which fraction is being taken away?'), right: T('Right! ~ We take 3/4 away, ~ and there is only 1/4.') },
          regroupTool(M(3, 1, 4), M(1, 3, 4), true),
          { kind: 'dial', ev: 'guided', fig: eqFig(mx(M(2, 5, 4)) + ' − ' + mx(M(1, 3, 4)) + ' = ' + mxq(1, 4)), ans: 2, data: { calc: [5, '-', 3] }, dial: d2(), say: T('3 1/4 = 2 5/4. ~ So 2 5/4 − 1 3/4 = 1 ?/4'), done: T('1 2/4. ~ Sofia was wrong by a whole.') }
        ] }
      ] },

      /* 6. on my own: seven kinds; a miss brings a follow-up, a lesson and a fresh try */
      { key: 'own', ev: 'independent', adaptive: true, groups: ['decompose', 'add', 'sub', 'multiple', 'convert', 'mixed', 'twoways'], bank: [
        decSumDial(5, 8, 2), decChoose(5, 8, 2, 1), decTool(4, 5, 'ways'), decTool(7, 10, 'match', { groups: [3, 4] }), decSumDial(7, 12, 3), decSumDial(4, 6, 1, true), microDecompose(),
        addDial(3, 4, 8), addDen(2, 3, 6), sumChoice(2, 5, 10, 2), lineAdd(2, 3, 6), addMix(4, 5, 6), improperOK(3, 4, 5, 'Faisal', 0), addDial(2, 3, 5, true), microUnits(),
        subDial(7, 3, 8), subDen(5, 2, 6), lineSub(9, 4, 10), subChoice(11, 4, 12, 1), subDial(6, 4, 5, true), microSub(),
        multDial(5, 4), timesDial(7, 10), multChoose(7, 3, 2), decTool(5, 3, 'units'), multDial(6, 5, true), microImproper(),
        toImp(2, 3, 4), toMix(11, 4), convChoose(3, 1, 5, 1), toImp(1, 5, 8), decTool(9, 4, 'wholes'), toMix(13, 6), toImp(2, 1, 3, true), microConvert(),
        mixAddChoice(M(2, 1, 4), M(1, 2, 4), 2), mixAddMiss(M(1, 2, 5), M(3, 1, 5)), mixAddMiss(M(2, 5, 6), M(1, 3, 6)), regroupDial(M(3, 1, 4), M(1, 3, 4)), mixSubDial(M(4, 1, 3), M(1, 2, 3)), mixSubChoice(M(5, 2, 6), M(2, 5, 6), 1), mixSubDial(M(3, 3, 8), M(1, 5, 8)), mixAddMiss(M(1, 1, 4), M(2, 2, 4), true), microRegroup(), microMixed(),
        flexDecomp(5, 8, 1, 3), flexLineDial(3, 4, 6), flexConvert(1, 3, 4), flexDecomp(6, 10, 2, 5),
        flexSupport(), microTwoWays()
      ] },

      /* 7. transfer: stories in new settings, and is the answer reasonable? */
      { key: 'transfer', ev: 'transfer', groups: ['story', 'reason'], bank: [
        story(P(3, 8), P(4, 8), '+', 'A bakery in Istanbul cuts a tray of baklava into eighths. ~ Emre sells 3/8 of the tray in the morning ~ and 4/8 in the afternoon. ~ How much of the tray did he sell?', shop('<span class="pv-ico">🌅</span>morning<b>' + fr(3, 8) + '</b>', '<span class="pv-ico">🌇</span>afternoon<b>' + fr(4, 8) + '</b>')),
        story(M(3, 1, 6), M(1, 5, 6), '-', 'A fun run in Sydney is 3 1/6 km long. ~ Mia has run 1 5/6 km. ~ How far does she still have to run?', shop('<span class="pv-ico">🏃</span>the run<b>' + mx(M(3, 1, 6)) + ' km</b>', '<span class="pv-ico">✅</span>run so far<b>' + mx(M(1, 5, 6)) + ' km</b>')),
        story(M(1, 2, 3), M(1, 2, 3), '+', 'At a market in Nairobi, ~ Amani buys 1 2/3 kg of mangoes ~ and 1 2/3 kg of oranges. ~ How many kilograms of fruit is that?', shop('<span class="pv-ico">🥭</span>mangoes<b>' + mx(M(1, 2, 3)) + ' kg</b>', '<span class="pv-ico">🍊</span>oranges<b>' + mx(M(1, 2, 3)) + ' kg</b>')),
        story(P(9, 10), P(6, 10), '-', 'A Riyadh Metro ride takes 9/10 of an hour. ~ Yusuf has ridden for 6/10 of an hour. ~ How much longer is the ride?', shop('<span class="pv-ico">🚇</span>ride<b>' + fr(9, 10) + ' hour</b>', '<span class="pv-ico">⏱️</span>ridden<b>' + fr(6, 10) + ' hour</b>')),
        reason(2, 3, 6, 'Omar', 0, 'Omar walks 2/6 km to the AISR gate ~ and 3/6 km on to the park.', shop('<span class="pv-ico">🏫</span>to the gate<b>' + fr(2, 6) + ' km</b>', '<span class="pv-ico">🌳</span>to the park<b>' + fr(3, 6) + ' km</b>')),
        reason(3, 4, 8, 'Lina', 1, 'For Sports Day, ~ Lina uses 3/8 m of ribbon ~ and then 4/8 m more.', shop('<span class="pv-ico">🎀</span>first<b>' + fr(3, 8) + ' m</b>', '<span class="pv-ico">🎀</span>then<b>' + fr(4, 8) + ' m</b>'))
      ] }
    ]
  }));
})();
