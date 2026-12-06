/* Module: Multiplying fractions (g5-frac-mult, Grade 5, 5.NF.4, 5.NF.5 and 5.NF.6). Follows the Grade 5 multiplying
   fractions section of curriculum/k10/MANIPULATIVES-RESEARCH.md and builds on g5-frac-add (fractions as units), the
   Grade 4 idea that 3 × 1/4 = 3/4 (4.NF.4) and the area model for whole numbers (md-area-model, g4-mult).
   Representations, in this order: equal groups of a fraction on a number line (3 × 2/5 as repeated addition), the bar
   model for a fraction of a whole number (2/3 of 12, 2/5 of 3), the area model made by folding a unit square one way and
   then the other (2/3 × 3/4: 3 × 4 = 12 small parts, 2 × 3 = 6 in the overlap), the scaling picture (the product against
   the whole number, the factor against 1), then symbols. All of them are the new tool g23/fmult.js, which writes the
   equation with every fold, shade or group.
   The detective separates the research's tags: mult-makes-bigger (3/4 × 12 > 12, 2/3 of 12 = 18), whole-times-both
   (3 × 2/5 = 6/15), whole-times-denominator (3 × 2/5 = 2/15), cross-multiply (2/3 × 4/5 = 10/12),
   common-denominator-first (2/3 × 3/4 = 8/12 × 9/12 = 72/12) and of-as-add (2/3 of 6 = 6 2/3).
   Contexts: dates from Al-Qassim, a mint bed in the AISR garden, laban for a recipe, the Riyadh Metro, a run in
   Wadi Hanifa; a cocoa farm in Ghana, a bakery in Lima and a photo printed in Oslo for transfer. Wording is our own.
   Every answer is computed from its numbers and re-derived by g23/tools/validate.js. */
(function () {
  var S = G23.S;
  var cyc = G23FracKit.cyc, shop = G23FracKit.shop, flexScr = G23FracKit.flexScr, NUM = G23FracKit.NUM, TENS = G23FracKit.TENS;
  function words(n) { var r = n % 100; return r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : ''); }
  var ORD = ['', 'whole', 'half', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth', 'thirteenth', 'fourteenth', 'fifteenth', 'sixteenth', 'seventeenth', 'eighteenth', 'nineteenth', 'twentieth', 'twenty-first', 'twenty-second', 'twenty-third', 'twenty-fourth'];
  function ord1(d) { if (ORD[d]) return ORD[d]; if (d < 20) return words(d) + 'th'; if (d % 10 === 0) return words(d).replace(/y$/, 'ieth'); return TENS[Math.floor(d / 10)] + '-' + (d % 10 === 1 ? 'first' : d % 10 === 2 ? 'second' : ORD[d % 10]); }
  function ords(d) { return d === 2 ? 'halves' : ord1(d) + 's'; }
  function fw(n, d) { if (d === 1) return words(n) + ' over one'; return words(n) + ' ' + (n === 1 ? ord1(d) : ords(d)); }
  // the spoken form of a caption: fractions, symbols and numbers in words; names respelled
  function spoken(cap) {
    return cap.replace(/Wadi Hanifa/g, 'WAH-dee ha-NEE-fa').replace(/Al-Qassim/g, 'al-ka-SEEM').replace(/laban/g, 'LAH-ban')
      .replace(/(\d+) \?\/(\d+)/g, function (m, w, d) { return words(+w) + ' and how many ' + ords(+d); })
      .replace(/(\d+) (\d+)\/(\d+)/g, function (m, w, n, d) { return words(+w) + ' and ' + fw(+n, +d); })
      .replace(/\?\/\?/g, 'what fraction')
      .replace(/\?\/(\d+)/g, function (m, d) { return 'how many ' + ords(+d); })
      .replace(/(\d+)\/\?/g, function (m, n) { return words(+n) + ' over what number'; })
      .replace(/(\d+)\/(\d+)/g, function (m, n, d) { return fw(+n, +d); })
      .replace(/ km\b/g, ' kilometres').replace(/ kg\b/g, ' kilograms').replace(/ m\b/g, ' metres').replace(/ L\b/g, ' litres')
      .replace(/ × /g, ' times ').replace(/ \+ /g, ' plus ').replace(/ − /g, ' minus ').replace(/ = \?/g, ' equals what').replace(/ = /g, ' equals ')
      .replace(/\d+/g, function (n) { return words(+n); }).replace(/ {2,}/g, ' ').trim().replace(/(^|[.!?] ~* *)([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); });
  }
  function T(cap, sp) { var s = sp || spoken(cap); return s === cap ? S(cap) : S(cap, s); }

  /* ---------- numbers: a fraction or mixed number is { w, n, d } ---------- */
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function lcm(a, b) { return a / gcd(a, b) * b; }
  function P(n, d) { return { w: 0, n: n, d: d }; }
  function M(w, n, d) { return { w: w, n: n, d: d }; }
  function val(p) { return p.w + p.n / p.d; }
  function str(p) { return p.w && p.n ? p.w + ' ' + p.n + '/' + p.d : p.w ? String(p.w) : p.n + '/' + p.d; }
  function fr(n, d) { return '<span class="fr-frac"><b>' + n + '</b><i>' + d + '</i></span>'; }
  function mx(p) { return p.w && p.n ? '<span class="fm-mix"><span class="fm-w">' + p.w + '</span>' + fr(p.n, p.d) + '</span>' : p.w ? '<span class="fm-w">' + p.w + '</span>' : fr(p.n, p.d); }
  function eqFig(html) { return { html: '<div class="g23-eq">' + html + '</div>' }; }
  var X = ' × ';
  // the right choice is found by value: exactly one listed answer must equal the target
  function only(list, target) { var hit = []; list.forEach(function (p, i) { if (Math.abs(val(p) - target) < 1e-9) hit.push(i); }); if (hit.length !== 1) throw new Error('g5-frac-mult: ' + hit.length + ' choices equal ' + target); return hit[0]; }
  function distinct(list) { var seen = {}; list.forEach(function (p) { var k = str(p); if (seen[k]) throw new Error('g5-frac-mult: duplicate choice ' + k); seen[k] = 1; }); }
  function need(ok, why) { if (!ok) throw new Error('g5-frac-mult: ' + why); }

  /* ---------- pictures from the tool (still) ---------- */
  function areaFig(a, b, c, d, eq, more) { return { tool: 'fmult', cfg: Object.assign({ a: a, b: b, c: c, d: d, eq: eq || false }, more || {}) }; }
  function grpFig(n, a, b, eq, more) { return { tool: 'fmult', cfg: Object.assign({ mode: 'bar', view: 'groups', n: n, a: a, b: b, eq: eq || false }, more || {}) }; }
  function ofFig(a, b, N, eq, more) { return { tool: 'fmult', cfg: Object.assign({ mode: 'bar', view: 'of', n: N, a: a, b: b, eq: eq || false }, more || {}) }; }
  function scaleFig(a, b, N, eq) { return { tool: 'fmult', cfg: { mode: 'scale', n: N, a: a, b: b, eq: eq || false } }; }
  // help on request (engine sc.peek)
  function pk(it, fig, label) { if (!it.support) { it.peek = fig; it.peekLabel = label || 'Show me a picture'; } return it; }
  // tool configurations
  function areaCfg(a, b, c, d, live, more) { return Object.assign({ a: a, b: b, c: c, d: d, readout: live ? 'live' : 'hidden' }, more || {}); }
  function grpCfg(n, a, b, live) { return { mode: 'bar', view: 'groups', n: n, a: a, b: b, readout: live ? 'live' : 'hidden', allow: { parts: false } }; }
  function ofCfg(a, b, N, live) { return { mode: 'bar', view: 'of', n: N, a: a, b: b, readout: live ? 'live' : 'hidden', allow: { copies: false } }; }
  function areaEx(a, b, c, d) { return { cols: b, shadeC: a, rows: d, shadeR: c }; }

  /* ---------- a whole number times a fraction: equal groups ---------- */
  function grpNum(n, a, b, support) { // n × a/b = ?/b
    need(n * a < 100, 'too big');
    var it = { group: 'groups', dim: 'procedure', claim: 'groups', kind: 'dial', ans: n * a, data: { calc: [n, '×', a] }, dial: { places: ['t', 'o'] },
      fig: eqFig(n + X + fr(a, b) + ' = ' + fr('?', b)), say: T(n + ' × ' + a + '/' + b + ' = ?/' + b),
      detect: function (v) { if (v === a && n > 1) return ['whole-times-denominator']; if (v === n + a) return ['of-as-add']; return ['slip']; } };
    if (support) { it.support = true; it.fig = grpFig(n, a, b, 'hide'); it.say = T(n + ' groups of ' + a + '/' + b + '. ~ Count the ' + ords(b) + '. ~ ' + n + ' × ' + a + '/' + b + ' = ?/' + b); }
    return pk(it, grpFig(n, a, b, false), 'Show me the groups');
  }
  function grpChoice(n, a, b, k) { // n × a/b = ? (right, times both, times the denominator)
    var list = [P(n * a, b), P(n * a, n * b), P(a, n * b)]; distinct(list);
    var c = cyc(list, k), ans = only(c.choices, n * a / b); need(ans === c.ans, 'groups key');
    return pk({ group: 'groups', dim: 'procedure', claim: 'groups', kind: 'choose', big: true, choices: c.choices.map(mx), ans: ans, fig: eqFig(n + X + fr(a, b) + ' = ?'),
      say: T(n + ' × ' + a + '/' + b + ' = ?'), detect: function (i) { return i === c.at(1) ? ['whole-times-both'] : i === c.at(2) ? ['whole-times-denominator'] : []; } }, grpFig(n, a, b, false), 'Show me the groups');
  }
  function grpWhole(n, a, b) { // a product that is a whole number: 4 × 3/4 = ?
    need((n * a) % b === 0, 'not whole');
    return pk({ group: 'groups', dim: 'procedure', claim: 'groups', kind: 'dial', ans: n * a / b, data: { calc: [n, '×', a, '÷', b] }, dial: { places: ['t', 'o'] },
      fig: eqFig(n + X + fr(a, b) + ' = ?'), say: T(n + ' × ' + a + '/' + b + ' = ? ~ The answer is a whole number.'),
      detect: function (v) { if (v === n * a) return ['slip']; return ['slip']; } }, grpFig(n, a, b, false), 'Show me the groups');
  }
  function grpTool(n, a, b, support) {
    var it = { group: 'groups', dim: 'concept', claim: 'groups', kind: 'tool', tool: 'fmult', cfg: grpCfg(n, a, b, !!support), check: function (st) { return !!st && st.copies === n; }, example: { copies: n },
      diag: function (st) { return st && st.copies > n ? T('Too many groups. ~ Take one away.') : T('Add one more group of ' + a + '/' + b + '.'); },
      say: T('Show ' + n + ' × ' + a + '/' + b + ' ~ as groups of ' + a + '/' + b + '.') };
    if (support) { it.support = true; it.say = T('Press groups + ~ until there are ' + n + ' groups of ' + a + '/' + b + '. ~ Watch the equation.'); }
    return it;
  }

  /* ---------- a fraction of a whole number: the bar model ---------- */
  function ofWhole(a, b, N, support) { // a/b of N = ? (N shares evenly)
    need(N % b === 0, 'uneven');
    var ans = a * N / b;
    var it = { group: 'of', dim: 'procedure', claim: 'of-whole', kind: 'dial', ans: ans, data: { calc: [N, '÷', b, '×', a] }, dial: { places: ['t', 'o'] },
      fig: eqFig(fr(a, b) + ' of ' + N + ' = ?'), say: T(a + '/' + b + ' of ' + N + ' = ?'),
      detect: function (v) { if (v === N / b && a > 1) return ['slip']; if (a < b && v > N) return ['mult-makes-bigger']; return ['slip']; } };
    if (support) { it.support = true; it.fig = ofFig(a, b, N, 'hide'); it.say = T('The bar of ' + N + ' is cut into ' + b + ' equal parts. ~ ' + a + '/' + b + ' of ' + N + ' = ?'); }
    return pk(it, ofFig(a, b, N, false), 'Show me a bar model');
  }
  function ofTool(a, b, N, support) {
    var it = { group: 'of', dim: 'concept', claim: 'of-whole', kind: 'tool', tool: 'fmult', cfg: ofCfg(a, b, N, !!support), check: function (st) { return !!st && st.ofDone; }, example: { parts: b, shaded: a },
      diag: function (st) { return st && st.parts !== b ? T('Cut the bar into ' + b + ' equal parts.') : T('Now shade ' + a + ' of the parts.'); },
      say: T('Show ' + a + '/' + b + ' of ' + N + ' on the bar.') };
    if (support) { it.support = true; it.say = T('Cut the bar of ' + N + ' into ' + b + ' equal parts, ~ then shade ' + a + ' of them.'); }
    return it;
  }
  function ofFrac(a, b, N, k) { // a/b of N when N does not share evenly: right, times both, of read as plus
    need(N % b !== 0, 'shares evenly');
    var list = [P(a * N, b), P(a * N, b * N), M(N, a, b)]; distinct(list);
    var c = cyc(list, k), ans = only(c.choices, a * N / b); need(ans === c.ans, 'of key');
    return pk({ group: 'of', dim: 'procedure', claim: 'of-whole', kind: 'choose', big: true, choices: c.choices.map(mx), ans: ans, fig: eqFig(fr(a, b) + ' of ' + N + ' = ?'),
      say: T(a + '/' + b + ' of ' + N + ' = ?'), detect: function (i) { return i === c.at(1) ? ['whole-times-both'] : i === c.at(2) ? ['of-as-add'] : []; } }, ofFig(a, b, N, false), 'Show me a bar model');
  }
  function ofNum(a, b, N) { // a/b of N = ?/b
    return pk({ group: 'of', dim: 'procedure', claim: 'of-whole', kind: 'dial', ans: a * N, data: { calc: [a, '×', N] }, dial: { places: ['t', 'o'] },
      fig: eqFig(fr(a, b) + ' of ' + N + ' = ' + fr('?', b)), say: T(a + '/' + b + ' of ' + N + ' = ?/' + b),
      detect: function (v) { if (v === a) return ['whole-times-denominator']; return ['slip']; } }, ofFig(a, b, N, false), 'Show me a bar model');
  }

  /* ---------- a fraction times a fraction: the area model ---------- */
  function areaTool(a, b, c, d, support) {
    var it = { group: 'area', dim: 'concept', claim: 'area', kind: 'tool', tool: 'fmult', cfg: areaCfg(a, b, c, d, !!support), check: function (st) { return !!st && st.done; }, example: areaEx(a, b, c, d),
      diag: function (st) { return st && !st.first ? T('Fold up and down into ' + b + ' parts ~ and shade ' + a + '.') : T('Now fold across into ' + d + ' parts ~ and shade ' + c + '.'); },
      say: T('Fold and shade the square ~ to show ' + a + '/' + b + ' × ' + c + '/' + d + '.') };
    if (support) { it.support = true; it.say = T('First ' + b + ' parts up and down, ~ shade ' + a + '. ~ Then ' + d + ' parts across, ~ shade ' + c + '.'); }
    return it;
  }
  function areaParts(a, b, c, d) { // how many small parts in all? ac/?
    var wrong = {}; wrong[b * c] = 'cross-multiply'; if (lcm(b, d) !== b * d) wrong[lcm(b, d)] = 'common-denominator-first'; delete wrong[b * d];
    return { group: 'area', dim: 'concept', claim: 'area', kind: 'dial', ans: b * d, data: { calc: [b, '×', d] }, dial: { places: ['t', 'o'] },
      fig: areaFig(a, b, c, d, false), say: T('The square is folded ' + b + ' ways and ' + d + ' ways. ~ How many small parts are there? ~ ' + a + '/' + b + ' × ' + c + '/' + d + ' = ' + (a * c) + '/?'),
      detect: function (v) { return wrong[v] ? [wrong[v]] : ['slip']; } };
  }
  function areaOverlap(a, b, c, d) { // how many parts are shaded twice? ?/bd
    return { group: 'area', dim: 'concept', claim: 'area', kind: 'dial', ans: a * c, data: { calc: [a, '×', c] }, dial: { places: ['t', 'o'] },
      fig: areaFig(a, b, c, d, false), say: T('How many small parts are shaded twice, ~ out of ' + (b * d) + '? ~ ' + a + '/' + b + ' × ' + c + '/' + d + ' = ?/' + (b * d)),
      detect: function (v) { if (v === a * d && a * d !== a * c) return ['cross-multiply']; return ['slip']; } };
  }

  /* ---------- a fraction times a fraction: symbols ---------- */
  function cdNum(a, b, c, d) { var L = lcm(b, d); return (a * L / b) * (c * L / d); } // 8/12 × 9/12 -> 72 (over 12)
  function symNum(a, b, c, d, support) {
    var wrong = {}; wrong[a * d] = 'cross-multiply'; wrong[cdNum(a, b, c, d)] = 'common-denominator-first'; wrong[a + c] = 'slip'; delete wrong[a * c];
    var it = { group: 'symbols', dim: 'procedure', claim: 'frac-frac', kind: 'dial', ans: a * c, data: { calc: [a, '×', c] }, dial: { places: ['t', 'o'] },
      fig: eqFig(fr(a, b) + X + fr(c, d) + ' = ' + fr('?', b * d)), say: T(a + '/' + b + ' × ' + c + '/' + d + ' = ?/' + (b * d)),
      detect: function (v) { return wrong[v] ? [wrong[v]] : ['slip']; } };
    if (support) { it.support = true; it.fig = areaFig(a, b, c, d, 'hide'); it.say = T('Count the green parts. ~ ' + a + '/' + b + ' × ' + c + '/' + d + ' = ?/' + (b * d)); }
    return pk(it, areaFig(a, b, c, d, false), 'Show me the folded square');
  }
  function symDen(a, b, c, d) {
    var wrong = {}; wrong[b * c] = 'cross-multiply'; if (lcm(b, d) !== b * d) wrong[lcm(b, d)] = 'common-denominator-first'; delete wrong[b * d];
    return pk({ group: 'symbols', dim: 'procedure', claim: 'frac-frac', kind: 'dial', ans: b * d, data: { calc: [b, '×', d] }, dial: { places: ['t', 'o'] },
      fig: eqFig(fr(a, b) + X + fr(c, d) + ' = ' + fr(a * c, '?')), say: T(a + '/' + b + ' × ' + c + '/' + d + ' = ' + (a * c) + '/?'),
      detect: function (v) { return wrong[v] ? [wrong[v]] : ['slip']; } }, areaFig(a, b, c, d, false), 'Show me the folded square');
  }
  function symChoice(a, b, c, d, k) { // right, crossed, renamed to a common denominator first
    var L = lcm(b, d), list = [P(a * c, b * d), P(a * d, b * c), P(cdNum(a, b, c, d), L)]; distinct(list);
    var cc = cyc(list, k), ans = only(cc.choices, a * c / (b * d)); need(ans === cc.ans, 'symbols key');
    return pk({ group: 'symbols', dim: 'procedure', claim: 'frac-frac', kind: 'choose', big: true, choices: cc.choices.map(mx), ans: ans, fig: eqFig(fr(a, b) + X + fr(c, d) + ' = ?'),
      say: T(a + '/' + b + ' × ' + c + '/' + d + ' = ?'), detect: function (i) { return i === cc.at(1) ? ['cross-multiply'] : i === cc.at(2) ? ['common-denominator-first'] : []; } }, areaFig(a, b, c, d, false), 'Show me the folded square');
  }

  /* ---------- scaling (5.NF.5): compare without computing ---------- */
  function scaleChoice(a, b, N) {
    var ans = a < b ? 0 : a === b ? 1 : 2;
    return pk({ group: 'scale', dim: 'concept', claim: 'scaling', kind: 'choose', choices: ['Less than ' + N, 'Equal to ' + N, 'More than ' + N], ans: ans, fig: eqFig(fr(a, b) + X + N + ' ○ ' + N),
      say: T('Do not work it out. ~ Is ' + a + '/' + b + ' × ' + N + ' less than, ~ equal to, ~ or more than ' + N + '?'),
      detect: function (i) { if (a < b && i === 2) return ['mult-makes-bigger']; return ['slip']; } }, scaleFig(a, b, N, false), 'Show me the two bars');
  }
  function scaleWhich(N, k) { // which product is more than N?
    var list = [fr(5, 4) + X + N, fr(2, 3) + X + N, fr(3, 3) + X + N], c = cyc(list, k);
    return pk({ group: 'scale', dim: 'concept', claim: 'scaling', kind: 'choose', big: true, choices: c.choices, ans: c.ans, say: T('Without working them out: ~ which product is more than ' + N + '?'),
      detect: function (i) { return i === c.at(1) ? ['mult-makes-bigger'] : i === c.at(2) ? ['slip'] : []; } }, scaleFig(5, 4, N, false), 'Show me 5/4 × ' + N);
  }
  function scaleFrac(a, b, c, d) { // is a/b × c/d more or less than a/b?
    need(c !== d, 'factor 1');
    var ans = c < d ? 0 : 1;
    return pk({ group: 'scale', dim: 'concept', claim: 'scaling', kind: 'choose', choices: ['Less than ' + a + '/' + b, 'More than ' + a + '/' + b], ans: ans, fig: eqFig(fr(a, b) + X + fr(c, d) + ' ○ ' + fr(a, b)),
      say: T('Without multiplying: ~ is ' + a + '/' + b + ' × ' + c + '/' + d + ' less than or more than ' + a + '/' + b + '?'),
      detect: function (i) { if (c < d && i === 1) return ['mult-makes-bigger']; return ['slip']; } }, areaFig(a, b, c, d, false), 'Show me the folded square');
  }
  function scaleTool(N, b, want, support) { // move the factor so the product is less than (want −1) or more than (want 1) N
    var it = { group: 'scale', dim: 'concept', claim: 'scaling', kind: 'tool', tool: 'fmult', cfg: { mode: 'scale', n: N, b: b, readout: support ? 'live' : 'hidden' },
      check: function (st) { return !!st && st.cmp === want; }, example: { a: want < 0 ? b - 1 : b + 1 },
      detect: function (st) { return st && st.cmp !== want && want < 0 && st.cmp > 0 ? ['mult-makes-bigger'] : ['slip']; },
      diag: function () { return T(want < 0 ? 'The factor must be less than 1: ~ the top smaller than ' + b + '.' : 'The factor must be more than 1: ~ the top bigger than ' + b + '.'); },
      say: T('Change the factor ~ so that the product is ' + (want < 0 ? 'less' : 'more') + ' than ' + N + '.') };
    if (support) it.support = true;
    return it;
  }

  /* ---------- micro-lessons ---------- */
  function microGroups() {
    return { group: 'groups', dim: 'concept', support: true, micro: true, microFor: ['whole-times-both', 'whole-times-denominator'], screens: [
      { kind: 'talk', fig: grpFig(3, 2, 5, true), say: T('3 × 2/5 is 3 groups of 2/5. ~ The pieces are still fifths: ~ 6 fifths, ~ 6/5. ~ 6/15 is the same as 2/5, ~ just one group, ~ and 2/15 is even less.') },
      grpNum(4, 2, 3, true)
    ] };
  }
  function microOf() {
    return { group: 'of', dim: 'concept', support: true, micro: true, microFor: ['of-as-add'], screens: [
      { kind: 'talk', fig: ofFig(2, 3, 6, true), say: T('2/3 of 6: ~ cut 6 into 3 equal parts, ~ 2 in each part. ~ Take 2 parts: ~ 4. ~ Of means times, ~ not plus: ~ 2/3 of 6 is 4, ~ not 6 2/3.') },
      ofTool(3, 4, 8, true)
    ] };
  }
  function microArea() {
    return { group: 'area', dim: 'concept', support: true, micro: true, microFor: ['cross-multiply', 'common-denominator-first'], screens: [
      { kind: 'talk', fig: areaFig(2, 3, 3, 4, true), say: T('Each fold cuts every part. ~ 3 columns and 4 rows make 3 × 4 = 12 small parts. ~ The overlap is 2 × 3 = 6 of them. ~ Tops times tops, ~ bottoms times bottoms. ~ Nothing crosses.') },
      areaTool(1, 2, 2, 3, true)
    ] };
  }
  function microSymbols() {
    return { group: 'symbols', dim: 'concept', support: true, micro: true, microFor: ['common-denominator-first', 'cross-multiply'], screens: [
      { kind: 'talk', fig: areaFig(1, 2, 3, 4, true), say: T('Adding needs a common denominator. ~ Multiplying does not! ~ 1/2 × 3/4: ~ 1 × 3 = 3 ~ and 2 × 4 = 8. ~ 3/8.') },
      symNum(2, 3, 1, 4, true)
    ] };
  }
  function microBigger() {
    return { group: 'scale', dim: 'concept', support: true, micro: true, microFor: ['mult-makes-bigger'], screens: [
      { kind: 'talk', fig: scaleFig(3, 4, 12, true), say: T('Times a whole number gives more. ~ But 3/4 × 12 takes only 3/4 of 12: ~ 9, ~ less than 12. ~ A factor less than 1 makes the product smaller.') },
      scaleTool(8, 4, 1, true)
    ] };
  }
  function microTwoWays() {
    return { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: grpFig(3, 2, 5, true), say: T('3 groups of 2/5 make 6/5. ~ 2/5 of 3 wholes ~ is also 6/5. ~ Two ways, ~ the same amount.') },
      ofTool(2, 5, 3, true)
    ] };
  }

  /* ---------- more than one way (the Flexible dimension) ---------- */
  function flexGroupsOf(n, a, b) { // n × a/b as groups, then a/b of n
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      flexScr(grpNum(n, a, b)),
      flexScr(ofNum(a, b, n), T('Now think of it as ' + a + '/' + b + ' of ' + n + '. ~ ' + a + '/' + b + ' of ' + n + ' = ?/' + b))
    ] };
  }
  function flexAreaSym(a, b, c, d) { // fold, then symbols
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      flexScr(areaTool(a, b, c, d)),
      flexScr(symNum(a, b, c, d), T('Now with symbols: ~ ' + a + '/' + b + ' × ' + c + '/' + d + ' = ?/' + (b * d)))
    ] };
  }
  function flexScaleCompute(a, b, N) { // predict, then work it out
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      flexScr(scaleChoice(a, b, N)),
      flexScr(ofWhole(a, b, N), T('Now work it out ~ and check your prediction: ~ ' + a + '/' + b + ' of ' + N + ' = ?'))
    ] };
  }
  function flexSupport() {
    var it = ofTool(2, 5, 3, true); it.group = 'twoways'; it.dim = 'flexible'; it.claim = 'flexible';
    it.say = T('3 × 2/5 is also 2/5 of 3. ~ Cut the bar of 3 into 5 equal parts ~ and shade 2.');
    return it;
  }

  /* ---------- transfer: word problems (5.NF.6) ---------- */
  function story(say, fig, ans, calc, detect, peek, claim) {
    return { group: 'story', claim: claim || 'apply', kind: 'dial', ans: ans, data: { calc: calc }, dial: { places: ['t', 'o'] }, fig: { html: fig }, say: T(say), detect: detect, peek: peek, peekLabel: 'Show me a picture' };
  }
  function bigger(N) { return function (v) { return v > N ? ['mult-makes-bigger'] : ['slip']; }; }
  function reason(say, fig, choices, ans, tags) {
    return { group: 'reason', claim: 'scaling', kind: 'choose', choices: choices, ans: ans, fig: { html: fig }, say: T(say), detect: function (i) { return tags[i] ? [tags[i]] : []; } };
  }

  G23.module({
    id: 'g5-frac-mult', title: 'Multiplying fractions', grade: '5', strand: 'Fractions', icon: '✖️', retainGroups: ['groups', 'of', 'area', 'symbols', 'scale'],
    autoFrac: true, // g23/engine.js draws plain fractions (3/4, 2 1/2) stacked in captions, feedback, choices, notes and figures
    claims: {
      'groups': 'Multiplies a whole number by a fraction as equal groups (3 × 2/5 = 2/5 + 2/5 + 2/5 = 6/5)',
      'of-whole': 'Finds a fraction of a whole number with a bar model (2/3 of 12 = 8; 2/5 of 3 = 6/5)',
      'area': 'Shows a fraction times a fraction with an area model and explains the parts: b × d small parts, a × c in the overlap',
      'frac-frac': 'Multiplies two fractions with symbols: a/b × c/d = ac/bd',
      'scaling': 'Says whether a product is less than, equal to or more than a factor without working it out, by comparing the other factor with 1 (5.NF.5)',
      'apply': 'Solves word problems that multiply fractions and whole numbers (5.NF.6)',
      'flexible': 'Shows the same product more than one way: groups and "of", the folded square and symbols, or a prediction and an exact answer'
    },
    misconceptions: {
      'mult-makes-bigger': { label: 'Thinks multiplying always makes a number bigger (3/4 × 12 is more than 12)', foundational: true, warmup: 'g5-bigger' },
      'whole-times-both': { label: 'Multiplies the whole number by the numerator and the denominator (3 × 2/5 = 6/15)', foundational: true, warmup: 'g5-groups' },
      'whole-times-denominator': { label: 'Multiplies only the denominator by the whole number (3 × 2/5 = 2/15)', warmup: 'g5-groups' },
      'cross-multiply': { label: 'Cross-multiplies (2/3 × 4/5 = 10/12)', warmup: 'g5-fold' },
      'common-denominator-first': { label: 'Finds a common denominator first and keeps it, as in adding (2/3 × 3/4 = 8/12 × 9/12 = 72/12)', warmup: 'g5-fold' },
      'of-as-add': { label: 'Reads "of" as plus (2/3 of 6 = 6 2/3)' }
    },
    probes: {
      'mult-makes-bigger': { confirm: [0],
        screen: { kind: 'choose', say: T('Quick question. ~ Is half of 10 more than 10?'), choices: ['Yes: multiplying makes bigger', 'No: half of 10 is 5'], ans: 1 } },
      'whole-times-both': { confirm: [0], alt: { 2: 'whole-times-denominator' },
        screen: { kind: 'choose', big: true, say: T('Quick question. ~ 2 × 1/3 = ?'), choices: [fr(2, 6), fr(2, 3), fr(1, 6)], ans: 1 } },
      'whole-times-denominator': { confirm: [0],
        screen: { kind: 'choose', say: T('Quick question. ~ Is 2 groups of 1/4 smaller than 1/4?'), choices: ['Yes: 1/8', 'No: 2/4'], ans: 1 } },
      'cross-multiply': { confirm: [0],
        screen: { kind: 'choose', say: T('Quick question. ~ To work out 1/2 × 1/3, ~ do we multiply 1 × 3 for the top?'), choices: ['Yes: cross over', 'No: top times top, 1 × 1'], ans: 1 } },
      'common-denominator-first': { confirm: [0],
        screen: { kind: 'choose', say: T('Quick question. ~ Do we need a common denominator ~ to multiply 1/2 × 1/3?'), choices: ['Yes, like adding', 'No: 1/2 × 1/3 = 1/6'], ans: 1 } },
      'of-as-add': { confirm: [0],
        screen: { kind: 'choose', big: true, say: T('Quick question. ~ Half of 8 is?'), choices: ['8 1/2', '4', '16'], ans: 1 } }
    },
    warmups: {
      'g5-bigger': { title: 'Does multiplying make bigger?', skill: 'g5-frac-mult',
        demo: { tool: 'fmult', cfg: { mode: 'scale', n: 12, b: 4, readout: 'live' } },
        launch: 'Write 3/4 × 12 on the board. Ask: "Is the answer more or less than 12?" Thumbs up for more, down for less, sideways for the same.',
        steps: ['Take votes before working anything out.', 'Read it as "3/4 of 12": show the scale tool at 3/4. The product bar is shorter than 12.', 'Step the factor up past 4/4: at 1 the bars match, above 1 the product is longer.'],
        talk: ['When does multiplying make a number smaller?', 'Is 7/8 × 50 more or less than 50? How do you know without multiplying?'],
        listen: 'Listen for students who compare the factor with 1. "Multiplying always makes bigger" is a whole-number habit.' },
      'g5-groups': { title: 'Is 3 × 2/5 = 6/15?', skill: 'g5-frac-mult',
        demo: { tool: 'fmult', cfg: { mode: 'bar', view: 'groups', n: 3, a: 2, b: 5, readout: 'live', allow: { view: true } } },
        launch: 'Write 3 × 2/5 = 6/15. Say: "Rami multiplied the top and the bottom by 3. Do you agree?"',
        steps: ['Add groups of 2/5 one at a time: the pieces are still fifths.', 'Count: 6 fifths, 6/5. Show 6/15 next to 2/5: the same amount, so it is only one group.', 'Switch to "2/5 of 3": the same 6/5.'],
        talk: ['What changes when you add another group: the size of the pieces, or how many there are?', 'Why is 6/15 the same as 2/5?'],
        listen: 'Listen for "the unit stays fifths". Students who write 6/15 are using the equivalent-fraction rule where it does not belong.' },
      'g5-fold': { title: 'Fold one way, then the other', skill: 'g5-frac-mult',
        demo: { tool: 'fmult', cfg: { a: 2, b: 3, c: 3, d: 4, readout: 'live' } },
        launch: 'Write 2/3 × 3/4 = 8/9 and 2/3 × 3/4 = 6/12. Ask: "Which is right? Use a folded paper square to decide."',
        steps: ['Fold into thirds up and down, shade 2.', 'Fold into fourths across, shade 3: every third is cut into 4, so 12 small parts.', 'Count the overlap: 6 of 12. 2 × 3 on top, 3 × 4 below.'],
        talk: ['Why do the denominators multiply?', 'Is 6/12 more or less than 2/3? Why does that make sense?'],
        listen: 'Listen for "each fold cuts every part". Crossing over and common denominators come from other procedures.' }
    },
    fb: {
      right: [T('Yes! ~ That\'s it.'), T('Correct.'), T('Well done.')],
      tryAgain: T('Not quite. ~ Have another try.'),
      onePlace: T('Try one step at a time.'),
      reveal: T('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: T('Not this time. ~ Here is the answer. ~ Next, ~ let\'s look at it together.'),
      showMe: T('Here is one way. ~ Take a look.'),
      slip: T('That looks like a small slip. ~ Here is the answer. ~ Let\'s try another one.'),
      reversed: T('Check the numbers.'), packOnes: T('Check the ones.'), packTens: T('Check the tens.'),
      checkH: T('Check the hundreds.'), checkT: T('Check the tens.'), checkO: T('Check the ones.'), zeroTens: T('The tens digit is zero.'), zeroOnes: T('The ones digit is zero.'),
      dialHint: T('Not quite. ~ Picture the groups, ~ the bar ~ or the folded square.'),
      solveHint: T('Not quite. ~ Picture the folded square.'),
      'hint_whole-times-both': T('The pieces stay the same size. ~ Only the number of pieces changes.'),
      'hint_cross-multiply': T('Top times top, ~ bottom times bottom.'),
      switchAsk: T('Yes! ~ Now show it a different way.'), switchAskTool: T('Yes! ~ Now show it with a tool.'), switchDifferent: T('Try a different way.'), switchLand: T('Use the tool to reach the answer, ~ then check.'), switchDone: T('Two different ways!'),
      howAsk: T('You did it without a tool! ~ How did you work it out?'), howThanks: T('Thank you for telling me how you did it.'),
      sameWay: T('You already found that way.'), anotherWay: T('Another way! ~ Keep going.'),
      noteTry: T('Try another word.'), notesDone: T('Your notes are complete. ~ You wrote them yourself.'),
      probeThanks: T('Thank you. ~ That helps me understand your thinking.'),
      finished: T('Done! ~ Look at everything you showed.'),
      timeUp: T('Time is up for today. ~ Your work is saved. ~ Look at what you showed.'),
      retainIntro: T('Welcome back! ~ Let\'s see what you remember. ~ Just a few questions.')
    },
    parts: [
      /* 1. challenge: does multiplying always make bigger? */
      { key: 'challenge', screens: [
        { kind: 'choose', predict: true, fig: { html: shop('<span class="pv-ico">🌴</span>a box of dates<b>12</b>', '<span class="pv-ico">🍽️</span>the family eats<b>' + fr(3, 4) + ' of them</b>') },
          say: T('A box from Al-Qassim holds 12 dates. ~ The family eats 3/4 of them: ~ 3/4 × 12. ~ Hamad says multiplying always makes a number bigger, ~ so it is more than 12. ~~ What do you think?'), choices: ['More than 12', 'Less than 12', 'Not sure'], after: T('Let\'s look at it on a bar.') },
        { kind: 'talk', fig: ofFig(3, 4, 12, true),
          say: T('3/4 of 12: ~ cut the 12 dates into 4 equal parts of 3, ~ and take 3 parts. ~ That is 9 dates, ~ less than 12. ~ Multiplying by a fraction less than 1 ~ gives less.') }
      ] },

      /* 2. explore: fold a square one way, then the other */
      { key: 'explore', screens: [
        { kind: 'tool', tool: 'fmult', cfg: areaCfg(2, 3, 3, 4, true), example: areaEx(2, 3, 3, 4), goal: function (st) { return !!st && st.done; },
          say: T('Fold the square up and down into 3 parts ~ and shade 2: ~ that is 2/3. ~ Then fold it across into 4 parts ~ and shade 3.'), goalSay: T('The green part is 3/4 of 2/3: ~ 6 of 12 small parts.') }
      ] },

      /* 3. discover: why the denominators multiply; groups; always, sometimes or never */
      { key: 'discover', screens: [
        { kind: 'choose', ev: 'visual', claim: 'area', big: true, fig: areaFig(2, 3, 3, 4, 'hide'), say: T('Why are there 12 small parts?'),
          choices: ['3 columns × 4 rows', 'A common denominator', '3 + 4 + 5'], ans: 0, hint: T('Count the columns, ~ then the rows.'), right: T('Yes! ~ Each fold across cuts every column. ~ 3 × 4 = 12.'),
          note: 'The small parts are the product of the [denominators|numerators|wholes].' },
        { kind: 'choose', ev: 'visual', claim: 'area', big: true, fig: areaFig(2, 3, 3, 4, 'hide'), say: T('So what is 2/3 × 3/4?'),
          choices: [fr(6, 12), fr(8, 9), fr(5, 7)], ans: only([P(6, 12), P(8, 9), P(5, 7)], 0.5), hint: T('Count the green parts, ~ out of 12.'), right: T('6/12! ~ 2 × 3 on top, ~ 3 × 4 below.'),
          note: 'The overlap shows the [product|sum|difference] of the two fractions.' },
        { kind: 'choose', ev: 'visual', claim: 'groups', big: true, fig: grpFig(3, 2, 5, 'hide'), say: T('3 groups of 2/5. ~~ What is 3 × 2/5?'),
          choices: [fr(6, 5), fr(6, 15), fr(2, 15)], ans: only([P(6, 5), P(6, 15), P(2, 15)], 1.2), hint: T('Count the fifths.'), right: T('6/5! ~ The pieces stay fifths. ~ That is 1 1/5.'),
          note: 'In 3 × 2/5 the pieces stay [fifths|fifteenths|wholes].' },
        { kind: 'choose', ev: 'visual', claim: 'scaling', fig: scaleFig(3, 4, 12, false), say: T('Always, sometimes or never? ~ Multiplying makes a number bigger.'),
          choices: ['Always', 'Sometimes', 'Never'], ans: 1, hint: T('Look at the two bars.'), right: T('Sometimes! ~ Times more than 1 gives more. ~ Times less than 1 gives less.'),
          note: 'Times a fraction less than 1 gives [less|more|the same].' }
      ] },

      /* 4. notes: words, groups, of, folding, scaling */
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'talk', ev: null, fig: { html: '<div class="pv-shop"><div><span class="pv-ico">✖️</span><b>product</b><small>ناتج الضرب · the answer to a multiplication</small></div><div><span class="pv-ico">🍰</span><b>of</b><small>من · means times</small></div><div><span class="pv-ico">🔍</span><b>scaling</b><small>تكبير وتصغير · making bigger or smaller</small></div></div>' },
          say: T('The product is the answer to a multiplication. ~ 2/3 of 12 means 2/3 × 12.'), note: 'In maths, "of" means [times|plus|minus].' },
        { kind: 'tool', claim: 'groups', tool: 'fmult', cfg: grpCfg(4, 3, 4, true), check: function (st) { return !!st && st.copies === 4; }, example: { copies: 4 },
          diag: function () { return T('Make 4 groups.'); }, say: T('Show 4 × 3/4 as groups.'), done: T('12 fourths: ~ 4 × 3/4 = 12/4 = 3.'),
          note: '4 × 3/4 is 4 groups of [3/4|4|12/16].' },
        { kind: 'tool', claim: 'of-whole', tool: 'fmult', cfg: ofCfg(2, 3, 12, true), check: function (st) { return !!st && st.ofDone; }, example: { parts: 3, shaded: 2 },
          diag: function (st) { return st && st.parts !== 3 ? T('Cut the bar into 3 equal parts.') : T('Shade 2 of the parts.'); }, say: T('Show 2/3 of 12 on the bar.'), done: T('Each part is 4. ~ 2 parts: ~ 8.'),
          note: 'To find 2/3 of 12, cut 12 into [3|2|12] equal parts and take 2.' },
        { kind: 'tool', claim: 'area', tool: 'fmult', cfg: areaCfg(1, 2, 3, 5, true), check: function (st) { return !!st && st.done; }, example: areaEx(1, 2, 3, 5),
          diag: function (st) { return st && !st.first ? T('2 parts up and down, ~ shade 1.') : T('5 parts across, ~ shade 3.'); }, say: T('Fold and shade to show 1/2 × 3/5.'), done: T('3 of 10 parts: ~ 1/2 × 3/5 = 3/10.'),
          note: 'Multiply the tops, and multiply the [bottoms|tops again|sum].' },
        { kind: 'tool', claim: 'scaling', tool: 'fmult', cfg: { mode: 'scale', n: 10, b: 5, readout: 'live' }, check: function (st) { return !!st && st.cmp > 0; }, example: { a: 7 },
          diag: function () { return T('Make the top bigger than 5.'); }, say: T('The factor is 5/5, ~ which is 1. ~ Make the product more than 10.'), done: T('A factor more than 1 ~ gives more than 10.'),
          note: 'Times a fraction more than 1 gives [more|less|the same].' },
        { kind: 'mynotes', ev: null, say: T('Now write your notes. ~ Tap the missing word in each one.') }
      ] },

      /* 5. guided: decide what to do, then do it; a mistake to explain */
      { key: 'guided', groups: ['groups', 'of', 'area', 'mistake'], bank: [
        { group: 'groups', dim: 'procedure', claim: 'groups', screens: [
          { kind: 'choose', ev: 'guided', fig: eqFig('5' + X + fr(2, 3)), say: T('5 × 2/3. ~~ What does it mean?'), choices: ['5 groups of 2/3', '5 and 2/3', '5 thirds'], ans: 0,
            hint: T('Times a whole number means groups.'), right: T('Yes! ~ 5 groups of 2/3.') },
          { kind: 'dial', ev: 'guided', fig: grpFig(5, 2, 3, 'hide'), ans: 10, data: { calc: [5, '×', 2] }, dial: { places: ['t', 'o'] }, say: T('Count the thirds. ~ 5 × 2/3 = ?/3'), done: T('10 thirds: ~ 10/3 = 3 1/3.') }
        ] },
        { group: 'of', dim: 'procedure', claim: 'of-whole', screens: [
          { kind: 'tool', ev: 'guided', tool: 'fmult', cfg: ofCfg(3, 5, 20, true), check: function (st) { return !!st && st.parts === 5; }, example: { parts: 5 },
            diag: function () { return T('Cut the bar into 5 equal parts.'); }, say: T('3/5 of 20. ~ First cut the bar of 20 into 5 equal parts.') },
          { kind: 'dial', ev: 'guided', fig: ofFig(3, 5, 20, 'hide'), ans: 12, data: { calc: [20, '÷', 5, '×', 3] }, dial: { places: ['t', 'o'] }, say: T('Each part is 4. ~ 3/5 of 20 = ?'), done: T('3 parts of 4: ~ 12.') }
        ] },
        { group: 'of', dim: 'procedure', claim: 'of-whole', screens: [
          { kind: 'dial', ev: 'guided', fig: ofFig(2, 5, 3, 'hide'), ans: 3, data: { calc: [3, '×', 1] }, dial: { places: ['t', 'o'] }, say: T('The bar of 3 is cut into 5 equal parts. ~ Each part is ?/5'), done: T('Each part is 3/5.') },
          { kind: 'choose', ev: 'guided', big: true, fig: ofFig(2, 5, 3, 'hide'), say: T('So 2/5 of 3 = ?'), choices: [fr(6, 5), fr(6, 15), mx(M(3, 2, 5))], ans: only([P(6, 5), P(6, 15), M(3, 2, 5)], 1.2),
            hint: T('2 parts of 3/5.'), right: T('Yes! ~ 6/5, ~ the same as 3 × 2/5.') }
        ] },
        { group: 'area', dim: 'procedure', claim: 'area', screens: [
          { kind: 'tool', ev: 'guided', tool: 'fmult', cfg: areaCfg(3, 4, 2, 3, true), check: function (st) { return !!st && st.done; }, example: areaEx(3, 4, 2, 3),
            diag: function (st) { return st && !st.first ? T('4 parts up and down, ~ shade 3.') : T('3 parts across, ~ shade 2.'); }, say: T('Show 3/4 × 2/3 on the square.') },
          { kind: 'dial', ev: 'guided', fig: areaFig(3, 4, 2, 3, 'plain'), ans: 6, data: { calc: [3, '×', 2] }, dial: { places: ['t', 'o'] }, say: T('3/4 × 2/3 = ?/12'), done: T('6/12, ~ which is 1/2.') }
        ] },
        { group: 'area', dim: 'procedure', claim: 'frac-frac', screens: [
          { kind: 'choose', ev: 'guided', fig: eqFig(fr(2, 5) + X + fr(1, 3)), say: T('2/5 × 1/3. ~~ What do we do?'), choices: ['2 × 1 on top, 5 × 3 below', 'Find a common denominator first', '2 × 3 on top, 5 × 1 below'], ans: 0,
            hint: T('Think of the folded square.'), right: T('Yes! ~ Tops times tops, ~ bottoms times bottoms.') },
          { kind: 'dial', ev: 'guided', fig: eqFig(fr(2, 5) + X + fr(1, 3) + ' = ' + fr(2, '?')), ans: 15, data: { calc: [5, '×', 3] }, dial: { places: ['t', 'o'] }, say: T('2/5 × 1/3 = 2/?'), done: T('2/15.') }
        ] },
        { group: 'mistake', dim: 'concept', claim: 'groups', screens: [
          { kind: 'choose', ev: 'guided', fig: grpFig(3, 1, 4, 'plain'), say: T('Lina says 3 × 1/4 = 3/12. ~~ Is she right?'), choices: ['Yes', 'No: 3/12 is the same as 1/4'], ans: 1,
            hint: T('Is 3/12 more than 1/4?'), right: T('Right! ~ 3/12 is just one group of 1/4.') },
          { kind: 'choose', ev: 'guided', big: true, fig: grpFig(3, 1, 4, 'hide'), say: T('What is 3 × 1/4?'), choices: [fr(3, 4), fr(3, 12), fr(1, 12)], ans: only([P(3, 4), P(3, 12), P(1, 12)], 0.75),
            hint: T('Count the fourths.'), right: T('3/4.') }
        ] },
        { group: 'mistake', dim: 'concept', claim: 'scaling', screens: [
          { kind: 'choose', ev: 'guided', fig: scaleFig(5, 6, 30, 'plain'), say: T('Omar says 5/6 × 30 is more than 30, ~ because multiplying makes bigger. ~~ Is he right?'), choices: ['Yes', 'No: 5/6 is less than 1'], ans: 1,
            hint: T('Compare 5/6 with 1.'), right: T('Right! ~ 5/6 of 30 is less than 30.') },
          { kind: 'dial', ev: 'guided', fig: ofFig(5, 6, 30, 'hide', { sizes: true }), ans: 25, data: { calc: [30, '÷', 6, '×', 5] }, dial: { places: ['t', 'o'] }, say: T('5/6 × 30 = ?'), done: T('25: ~ less than 30.') }
        ] }
      ] },

      /* 6. on my own: six kinds; a miss brings a follow-up, a lesson and a fresh try */
      { key: 'own', ev: 'independent', adaptive: true, groups: ['groups', 'of', 'area', 'symbols', 'scale', 'twoways'], bank: [
        grpNum(3, 2, 5), grpChoice(4, 2, 7, 1), grpWhole(6, 2, 3), grpChoice(5, 3, 8, 2), grpNum(4, 3, 10), grpNum(3, 3, 4, true), microGroups(),
        ofWhole(2, 3, 12), ofFrac(2, 5, 3, 1), ofWhole(3, 4, 20), ofFrac(3, 4, 5, 2), ofWhole(5, 8, 24), ofTool(3, 5, 10, true), microOf(),
        areaTool(2, 3, 1, 4), areaParts(3, 4, 2, 3), areaOverlap(2, 5, 3, 4), areaTool(3, 5, 1, 2), areaParts(1, 4, 5, 6), areaTool(1, 3, 3, 4, true), microArea(),
        symNum(3, 4, 2, 5), symDen(2, 3, 5, 7), symChoice(2, 3, 4, 5, 1), symChoice(3, 4, 5, 6, 2), symNum(5, 6, 1, 3), symNum(1, 2, 3, 5, true), microSymbols(),
        scaleChoice(3, 4, 20), scaleChoice(7, 5, 15), scaleWhich(18, 1), scaleFrac(2, 3, 4, 5), scaleChoice(6, 6, 9), scaleTool(12, 3, -1, true), microBigger(),
        flexGroupsOf(4, 2, 5), flexAreaSym(2, 3, 3, 5), flexScaleCompute(3, 4, 16), flexGroupsOf(3, 3, 8),
        flexSupport(), microTwoWays()
      ] },

      /* 7. transfer: word problems in new settings, and reasoning about size */
      { key: 'transfer', ev: 'transfer', groups: ['story', 'reason'], bank: [
        story('A recipe in Riyadh uses 3/4 cup of laban for one batch. ~ Sara makes 3 batches. ~ How many cups of laban is that? ~~ ?/4',
          shop('<span class="pv-ico">🥛</span>one batch<b>' + fr(3, 4) + ' cup</b>', '<span class="pv-ico">🍲</span>batches<b>3</b>'), 9, [3, '×', 3], function (v) { return v === 3 ? ['whole-times-denominator'] : ['slip']; }, grpFig(3, 3, 4, false)),
        story('The AISR garden bed is 2/3 planted with herbs. ~ Mint takes 3/4 of the herbs. ~ What fraction of the bed is mint? ~~ ?/12',
          shop('<span class="pv-ico">🌿</span>herbs<b>' + fr(2, 3) + ' of the bed</b>', '<span class="pv-ico">🌱</span>mint<b>' + fr(3, 4) + ' of the herbs</b>'), 6, [2, '×', 3], function (v) { return v === 8 ? ['cross-multiply'] : v === 17 ? ['of-as-add'] : ['slip']; }, areaFig(2, 3, 3, 4, false)),
        story('A cocoa farm in Ghana has 40 trees. ~ 3/8 of them are new. ~ How many trees are new?',
          shop('<span class="pv-ico">🌳</span>trees<b>40</b>', '<span class="pv-ico">🌱</span>new<b>' + fr(3, 8) + '</b>'), 15, [40, '÷', 8, '×', 3], bigger(40), ofFig(3, 8, 40, false)),
        story('A Riyadh Metro trip takes 5/6 of an hour. ~ Yusuf rides 4 trips in a week. ~ How many hours is that? ~~ ?/6',
          shop('<span class="pv-ico">🚇</span>one trip<b>' + fr(5, 6) + ' h</b>', '<span class="pv-ico">📅</span>trips<b>4</b>'), 20, [4, '×', 5], function (v) { return v === 5 ? ['whole-times-denominator'] : ['slip']; }, grpFig(4, 5, 6, false)),
        story('A bakery in Lima uses 1/2 of a bag of flour. ~ 2/5 of that flour goes into bread rolls. ~ What fraction of the bag is in the rolls? ~~ 2/?',
          shop('<span class="pv-ico">🥖</span>used<b>' + fr(1, 2) + ' bag</b>', '<span class="pv-ico">🥯</span>rolls<b>' + fr(2, 5) + ' of that</b>'), 10, [2, '×', 5], function (v) { return v === 7 ? ['of-as-add'] : v === 5 ? ['cross-multiply'] : ['slip']; }, areaFig(1, 2, 2, 5, false)),
        reason('A photo in Oslo is 12 cm wide. ~ It is printed at 5/4 of its size. ~~ Is the print wider or narrower than 12 cm?', shop('<span class="pv-ico">🖼️</span>photo<b>12 cm</b>', '<span class="pv-ico">🖨️</span>printed at<b>' + fr(5, 4) + '</b>'),
          ['Wider: 5/4 is more than 1', 'Narrower: it is a fraction', 'The same'], 0, { 1: 'slip', 2: 'slip' }),
        reason('Amal runs 6 km in Wadi Hanifa. ~ Her brother runs 2/3 of her distance. ~~ Does he run more or less than 6 km?', shop('<span class="pv-ico">🏃‍♀️</span>Amal<b>6 km</b>', '<span class="pv-ico">🏃</span>her brother<b>' + fr(2, 3) + ' of that</b>'),
          ['More: multiplying makes bigger', 'Less: 2/3 is less than 1', 'The same'], 1, { 0: 'mult-makes-bigger', 2: 'slip' })
      ] }
    ]
  });
})();
