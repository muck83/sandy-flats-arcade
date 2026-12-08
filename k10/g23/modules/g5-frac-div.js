/* Module: Fractions as division (g5-frac-div, Grade 5, 5.NF.3 and 5.NF.7). Follows the Grade 5 fractions as division
   section of curriculum/k10/MANIPULATIVES-RESEARCH.md and builds on equal sharing (md-share), division with remainders
   (g4-divide) and multiplying fractions (g5-frac-mult).
   Representations, in this order: equal sharing of wholes (3 flatbreads shared by 4 people: cut each into 4 and deal the
   pieces, 3 ÷ 4 = 3/4), whole ones first and then the rest (7 ÷ 3 = 2 1/3 = 7/3), the quotient between two whole
   numbers, the remainder shared as a fraction, a unit fraction shared by a whole number on a bar with the cut carried
   across (1/3 ÷ 4 = 1/12), whole bars measured in unit fractions (4 ÷ 1/3 = 12), then symbols with the multiplication
   check. All of them are the new tool g23/fshare.js, which writes the division with every cut and deal.
   Display rule: the operation keeps its ÷ sign and the result is stacked beside it (7 ÷ 3 = 7/3, drawn stacked by
   autoFrac); spoken text is in words ("7 divided by 3 equals seven thirds").
   The detective separates the research's tags: div-reversed (3 ÷ 4 = 4/3), smaller-larger-impossible (3 ÷ 4 cannot be
   done), rem-denominator (7 ÷ 3 = 2 1/2), rem-context (2 1/4 vans), div-makes-smaller (4 ÷ 1/3 = 4/3) and
   direction-mix (1/3 ÷ 4 = 12, or 4 ÷ 1/3 = 1/12).
   Contexts: flatbreads at an AISR class picnic, dates from Al-Qassim, kabsa, juice for sports day, ribbon for badges,
   rice shared in Riyadh; a bakery in Nairobi, rope in Lima and a pizza in Naples for transfer. Wording is our own.
   Every answer is computed from its numbers and re-derived by g23/tools/validate.js. */
(function () {
  var S = G23.S;
  var cyc = G23FracKit.cyc, shop = G23FracKit.shop, flexScr = G23FracKit.flexScr, NUM = G23FracKit.NUM, TENS = G23FracKit.TENS;
  function words(n) { var r = n % 100; return r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : ''); }
  var ORD = ['', 'whole', 'half', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth', 'thirteenth', 'fourteenth', 'fifteenth', 'sixteenth', 'seventeenth', 'eighteenth', 'nineteenth', 'twentieth'];
  function ord1(d) { if (ORD[d]) return ORD[d]; if (d % 10 === 0) return words(d).replace(/y$/, 'ieth'); return TENS[Math.floor(d / 10)] + '-' + (d % 10 === 1 ? 'first' : d % 10 === 2 ? 'second' : ORD[d % 10]); }
  function ords(d) { return d === 2 ? 'halves' : ord1(d) + 's'; }
  function fw(n, d) { if (d === 1) return words(n) + ' over one'; return words(n) + ' ' + (n === 1 ? ord1(d) : ords(d)); }
  // the spoken form of a caption: fractions, symbols and numbers in words; names respelled
  function spoken(cap) {
    return cap.replace(/Al-Qassim/g, 'al-ka-SEEM').replace(/kabsa/g, 'KUB-sa').replace(/Diriyah/g, 'dir-EE-ya')
      .replace(/(\d+) R (\d+)/g, function (m, q, r) { return words(+q) + ' remainder ' + words(+r); })
      .replace(/(\d+) \?\/(\d+)/g, function (m, w, d) { return words(+w) + ' and how many ' + ords(+d); })
      .replace(/\? (\d+)\/(\d+)/g, function (m, n, d) { return 'what number and ' + fw(+n, +d); })
      .replace(/(\d+) (\d+)\/(\d+)/g, function (m, w, n, d) { return words(+w) + ' and ' + fw(+n, +d); })
      .replace(/\?\/\?/g, 'what fraction')
      .replace(/\?\/(\d+)/g, function (m, d) { return 'how many ' + ords(+d); })
      .replace(/1\/\?/g, 'one over what number')
      .replace(/(\d+)\/\?/g, function (m, n) { return words(+n) + ' over what number'; })
      .replace(/(\d+)\/(\d+)/g, function (m, n, d) { return fw(+n, +d); })
      .replace(/ kg\b/g, ' kilograms').replace(/ m\b/g, ' metres').replace(/ L\b/g, ' litres')
      .replace(/ ÷ /g, ' divided by ').replace(/ × /g, ' times ').replace(/ \+ /g, ' plus ').replace(/ − /g, ' minus ').replace(/ = \?/g, ' equals what').replace(/ = /g, ' equals ')
      .replace(/\d+/g, function (n) { return words(+n); }).replace(/ {2,}/g, ' ').trim().replace(/(^|[.!?] ~* *)([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); });
  }
  function T(cap, sp) { var s = sp || spoken(cap); return s === cap ? S(cap) : S(cap, s); }

  /* ---------- numbers: a fraction or mixed number is { w, n, d } ---------- */
  function P(n, d) { return { w: 0, n: n, d: d }; }
  function M(w, n, d) { return { w: w, n: n, d: d }; }
  function Wh(w) { return { w: w, n: 0, d: 1 }; }
  function val(p) { return p.w + p.n / p.d; }
  function str(p) { return p.w && p.n ? p.w + ' ' + p.n + '/' + p.d : !p.n ? String(p.w) : p.n + '/' + p.d; }
  function fr(n, d) { return '<span class="fr-frac"><b>' + n + '</b><i>' + d + '</i></span>'; }
  function mx(p) { return p.w && p.n ? '<span class="fs-mix"><span class="fs-w">' + p.w + '</span>' + fr(p.n, p.d) + '</span>' : !p.n ? '<span class="fs-w">' + p.w + '</span>' : fr(p.n, p.d); }
  function eqFig(html) { return { html: '<div class="g23-eq">' + html + '</div>' }; }
  var DV = ' ÷ ', X = ' × ';
  function only(list, target) { var hit = []; list.forEach(function (p, i) { if (Math.abs(val(p) - target) < 1e-9) hit.push(i); }); if (hit.length !== 1) throw new Error('g5-frac-div: ' + hit.length + ' choices equal ' + target); return hit[0]; }
  function distinct(list) { var seen = {}; list.forEach(function (p) { var k = str(p); if (seen[k]) throw new Error('g5-frac-div: duplicate choice ' + k); seen[k] = 1; }); }
  function need(ok, why) { if (!ok) throw new Error('g5-frac-div: ' + why); }

  /* ---------- pictures from the tool (still) ---------- */
  function shareFig(a, b, eq, more) { return { tool: 'fshare', cfg: Object.assign({ a: a, b: b, eq: eq || false, item: 'flatbreads' }, more || {}) }; }
  function firstFig(a, b, eq, more) { return shareFig(a, b, eq, Object.assign({ wholesFirst: true }, more || {})); }
  function unitFig(n, k, eq, more) { return { tool: 'fshare', cfg: Object.assign({ mode: 'unit', n: n, k: k, eq: eq || false, check: true }, more || {}) }; }
  function howFig(k, n, eq, more) { return { tool: 'fshare', cfg: Object.assign({ mode: 'howmany', k: k, n: n, eq: eq || false, check: true }, more || {}) }; }
  function pk(it, fig, label) { if (!it.support) { it.peek = fig; it.peekLabel = label || 'Show me a picture'; } return it; }
  // tool configurations
  function shareCfg(a, b, live, more) { return Object.assign({ a: a, b: b, item: 'flatbreads', readout: live ? 'live' : 'hidden' }, more || {}); }
  function unitCfg(n, k, live) { return { mode: 'unit', n: n, k: k, readout: live ? 'live' : 'hidden' }; }
  function howCfg(k, n, live) { return { mode: 'howmany', k: k, n: n, readout: live ? 'live' : 'hidden' }; }

  /* ---------- 5.NF.3: equal sharing, a ÷ b = a/b ---------- */
  function shareNum(a, b, support) { // a ÷ b = ?/b
    var it = { group: 'share', dim: 'procedure', claim: 'share', kind: 'dial', ans: a, data: { calc: [a, '×', 1] }, dial: { places: ['t', 'o'] },
      fig: eqFig(a + DV + b + ' = ' + fr('?', b)), say: T(a + ' ÷ ' + b + ' = ?/' + b),
      detect: function (v) { if (v === b && a !== b) return ['div-reversed']; if (v === 0) return ['smaller-larger-impossible']; return ['slip']; } };
    if (support) { it.support = true; it.fig = shareFig(a, b, 'hide'); it.say = T(a + ' flatbreads, ~ ' + b + ' people. ~ Each person gets one piece from every flatbread. ~ ' + a + ' ÷ ' + b + ' = ?/' + b); }
    return pk(it, shareFig(a, b, 'plain'), 'Show me the sharing');
  }
  function shareChoice(a, b, k) { // a ÷ b = ? (right, reversed, impossible)
    need(a < b, 'share choice needs a < b');
    var c = cyc([fr(a, b), fr(b, a), 'It can’t be done'], k);
    return pk({ group: 'share', dim: 'procedure', claim: 'share', kind: 'choose', big: true, choices: c.choices, ans: c.ans, fig: eqFig(a + DV + b + ' = ?'),
      say: T(a + ' ÷ ' + b + ' = ?'), detect: function (i) { return i === c.at(1) ? ['div-reversed'] : i === c.at(2) ? ['smaller-larger-impossible'] : []; } }, shareFig(a, b, 'plain'), 'Show me the sharing');
  }
  function whichDiv(n, d, k) { // which division is n/d?
    need(n !== d, 'equal');
    var c = cyc([n + DV + d, d + DV + n, n + X + d], k);
    return pk({ group: 'share', dim: 'concept', claim: 'share', kind: 'choose', choices: c.choices, ans: c.ans, fig: eqFig(fr(n, d) + ' = ?'),
      say: T('Which division gives ' + n + '/' + d + '?'), detect: function (i) { return i === c.at(1) ? ['div-reversed'] : ['slip']; } }, shareFig(n, d, 'plain'), 'Show me the sharing');
  }
  function shareTool(a, b, support) {
    var it = { group: 'share', dim: 'concept', claim: 'share', kind: 'tool', tool: 'fshare', cfg: shareCfg(a, b, !!support), check: function (st) { return !!st && !!st.done; }, example: { cuts: b, rounds: a },
      detect: function (st) { return ['slip']; },
      diag: function (st) { return st && st.cuts === 1 ? T('Cut each flatbread into ' + b + ' equal pieces.') : st && st.left ? T('Some pieces are left. ~ Keep dealing, ~ or cut into ' + b + ' pieces.') : T('Cut, then deal every piece.'); },
      say: T('Share ' + a + ' flatbreads fairly ~ among ' + b + ' people.') };
    if (support) { it.support = true; it.say = T('Cut each flatbread into ' + b + ' pieces, ~ then deal until nothing is left. ~ Watch the division.'); }
    return it;
  }

  /* ---------- bigger than 1: mixed numbers and between two whole numbers ---------- */
  function mixWhole(a, b) { // a ÷ b = a/b = ? r/b
    var q = Math.floor(a / b), r = a % b; need(r && q, 'mixed');
    return pk({ group: 'between', dim: 'procedure', claim: 'mixed', kind: 'dial', ans: q, data: { calc: [a - r, '÷', b] }, dial: { places: ['t', 'o'] },
      fig: eqFig(a + DV + b + ' = ' + fr(a, b) + ' = <span class="fs-mix"><span class="fs-w">?</span>' + fr(r, b) + '</span>'), say: T(a + ' ÷ ' + b + ' = ' + a + '/' + b + ' = ? ' + r + '/' + b),
      detect: function (v) { if (v === r) return ['rem-denominator']; return ['slip']; } }, firstFig(a, b, 'hide'), 'Show me whole ones first');
  }
  function mixChoice(a, b, k) { // right, remainder over the quotient, reversed
    var q = Math.floor(a / b), r = a % b; need(r && q, 'mix choice');
    var list = [M(q, r, b), M(q, r, q === 1 ? a : q), P(b, a)]; distinct(list);
    var c = cyc(list, k), ans = only(c.choices, a / b); need(ans === c.ans, 'mix key');
    return pk({ group: 'between', dim: 'procedure', claim: 'mixed', kind: 'choose', big: true, choices: c.choices.map(mx), ans: ans, fig: eqFig(a + DV + b + ' = ?'),
      say: T(a + ' ÷ ' + b + ' = ?'), detect: function (i) { return i === c.at(1) ? ['rem-denominator'] : i === c.at(2) ? ['div-reversed'] : []; } }, firstFig(a, b, 'plain'), 'Show me whole ones first');
  }
  function between(a, b) { // a/b lies between ? and q + 1
    var q = Math.floor(a / b); need(a % b, 'between');
    return { group: 'between', dim: 'concept', claim: 'mixed', kind: 'dial', ans: q, data: { calc: [a - a % b, '÷', b] }, dial: { places: ['t', 'o'] },
      fig: eqFig(a + DV + b + ' = ' + fr(a, b)), say: T(a + ' ÷ ' + b + ' = ' + a + '/' + b + '. ~ It is between ? and ' + (q + 1) + '.'),
      detect: function (v) { if (v === q + 1) return ['slip']; if (v === 0) return ['div-reversed']; return ['slip']; },
      peek: { html: '<div class="g23-eq">' + b + X + q + ' = ' + b * q + ' &nbsp; · &nbsp; ' + b + X + (q + 1) + ' = ' + b * (q + 1) + '</div>' }, peekLabel: 'Show me a hint' };
  }
  function mixTool(a, b, support, group) {
    var q = Math.floor(a / b), r = a % b;
    var it = { group: group || 'between', dim: 'concept', claim: group === 'remainder' ? 'remainder' : 'mixed', kind: 'tool', tool: 'fshare', cfg: shareCfg(a, b, !!support, { allow: { whole: true } }), check: function (st) { return !!st && !!st.done; }, example: { whole: q, cuts: b, rounds: r },
      diag: function (st) { return st && st.whole < q && st.cuts === 1 ? T('Give everyone a whole one first: ~ whole each +.') : st && st.cuts === 1 ? T('Cut what is left into ' + b + ' pieces.') : T('Deal the pieces until nothing is left.'); },
      say: T('Share ' + a + ' flatbreads among ' + b + ' people. ~ Give out whole ones first.') };
    if (support) { it.support = true; it.say = T('Whole ones first: ~ ' + q + ' each. ~ Then cut the ' + r + ' left into ' + b + ' pieces ~ and deal them.'); }
    return it;
  }

  /* ---------- the remainder: a fraction or a leftover ---------- */
  function remNum(a, b) { // a ÷ b = q R r = q ?/b
    var q = Math.floor(a / b), r = a % b; need(r && q, 'rem');
    return pk({ group: 'remainder', dim: 'procedure', claim: 'remainder', kind: 'dial', ans: r, data: { calc: [a, '−', b * q] }, dial: { places: ['t', 'o'] },
      fig: eqFig(a + DV + b + ' = ' + q + ' R ' + r + ' = <span class="fs-mix"><span class="fs-w">' + q + '</span>' + fr('?', b) + '</span>'), say: T(a + ' ÷ ' + b + ' = ' + q + ' R ' + r + '. ~ Share the ' + r + ' left too: ~ ' + a + ' ÷ ' + b + ' = ' + q + ' ?/' + b),
      detect: function (v) { if (v === q) return ['rem-denominator']; return ['slip']; } }, firstFig(a, b, 'plain'), 'Show me the sharing');
  }
  function remDen(a, b, k) { // q R r as q r/b, not q r/q or q.r
    var q = Math.floor(a / b), r = a % b; need(r && q && q !== b && q > r, 'rem den');
    var list = [M(q, r, b), M(q, r, q), M(q, r, 10)]; distinct(list);
    var c = cyc(list, k), ans = only(c.choices, a / b); need(ans === c.ans, 'rem key');
    var ch = c.choices.map(function (p) { return p.d === 10 ? q + '.' + r : mx(p); });
    return pk({ group: 'remainder', dim: 'procedure', claim: 'remainder', kind: 'choose', big: true, choices: ch, ans: ans, fig: eqFig(a + DV + b + ' = ' + q + ' R ' + r + ' = ?'),
      say: T(a + ' ÷ ' + b + ' = ' + q + ' R ' + r + '. ~ Write it as a mixed number.'), detect: function (i) { return i !== ans ? ['rem-denominator'] : []; } }, firstFig(a, b, 'plain'), 'Show me the sharing');
  }
  function remContext(a, b, cut, k) { // flatbreads can be cut; bottles of juice are not
    var q = Math.floor(a / b), r = a % b; need(r && q, 'context');
    var list = [q + ' ' + r + '/' + b + ' each', q + ' each, ' + r + ' left over', (q + 1) + ' each'], c = cyc(list, k), right = cut ? c.at(0) : c.at(1);
    var say = cut ? a + ' flatbreads are shared fairly by ' + b + ' friends. ~ Flatbreads can be cut. ~~ How much does each friend get?' : a + ' bottles of juice are shared by ' + b + ' friends. ~ The bottles stay closed. ~~ How many does each friend get?';
    return { group: 'remainder', dim: 'concept', claim: 'remainder', kind: 'choose', choices: c.choices, ans: right, fig: eqFig(a + DV + b + ' = ' + q + ' R ' + r), say: T(say),
      detect: function (i) { return i === right ? [] : i === c.at(2) ? ['slip'] : ['rem-context']; } };
  }

  /* ---------- 5.NF.7a: a unit fraction shared by a whole number ---------- */
  function unitDen(n, k, support) { // 1/n ÷ k = 1/?
    var it = { group: 'unitdiv', dim: 'procedure', claim: 'unit-by-whole', kind: 'dial', ans: n * k, data: { calc: [n, '×', k] }, dial: { places: ['t', 'o'] },
      fig: eqFig(fr(1, n) + DV + k + ' = ' + fr(1, '?')), say: T('1/' + n + ' ÷ ' + k + ' = 1/?'),
      detect: function (v) { if (v === n + k) return ['slip']; if (v === n || v === k) return ['direction-mix']; return ['slip']; } };
    if (support) { it.support = true; it.fig = unitFig(n, k, 'hide'); it.say = T('The 1/' + n + ' is cut into ' + k + ' pieces. ~ Every ' + ord1(n) + ' is cut the same way. ~ 1/' + n + ' ÷ ' + k + ' = 1/?'); }
    return pk(it, unitFig(n, k, 'plain'), 'Show me the bar');
  }
  function unitChoice(n, k, j) { // right, the two directions mixed up
    var list = [P(1, n * k), Wh(n * k), P(k, n)]; distinct(list);
    var c = cyc(list, j), ans = only(c.choices, 1 / (n * k)); need(ans === c.ans, 'unit key');
    return pk({ group: 'unitdiv', dim: 'procedure', claim: 'unit-by-whole', kind: 'choose', big: true, choices: c.choices.map(mx), ans: ans, fig: eqFig(fr(1, n) + DV + k + ' = ?'),
      say: T('1/' + n + ' ÷ ' + k + ' = ?'), detect: function (i) { return i !== ans ? ['direction-mix'] : []; } }, unitFig(n, k, 'plain'), 'Show me the bar');
  }
  function unitCheck(n, k, j) { // which multiplication checks it?
    var c = cyc(['1/' + n * k + ' × ' + k + ' = 1/' + n, '1/' + n + ' × ' + k + ' = ' + k + '/' + n, n * k + ' × ' + k + ' = 1/' + n], j);
    return pk({ group: 'unitdiv', dim: 'concept', claim: 'unit-by-whole', kind: 'choose', choices: c.choices, ans: c.ans, fig: eqFig(fr(1, n) + DV + k + ' = ' + fr(1, n * k)),
      say: T('Which multiplication checks ~ 1/' + n + ' ÷ ' + k + ' = 1/' + n * k + '?'), detect: function (i) { return i === c.at(1) ? ['direction-mix'] : ['slip']; } }, unitFig(n, k, true), 'Show me the bar');
  }
  function unitTool(n, k, support) {
    var it = { group: 'unitdiv', dim: 'concept', claim: 'unit-by-whole', kind: 'tool', tool: 'fshare', cfg: unitCfg(n, k, !!support), check: function (st) { return !!st && !!st.done; }, example: { split: k },
      diag: function (st) { return st && st.split > k ? T('Too many pieces. ~ One piece for each of ' + k + ' people.') : T('Cut the 1/' + n + ' into ' + k + ' pieces.'); },
      say: T('Share 1/' + n + ' of the ribbon ~ among ' + k + ' people.') };
    if (support) { it.support = true; it.say = T('Press pieces + ~ until the shaded 1/' + n + ' has ' + k + ' pieces. ~ Watch the dashed lines.'); }
    return it;
  }

  /* ---------- 5.NF.7b: how many unit fractions in a whole number ---------- */
  function howNum(k, n, support) { // k ÷ 1/n = ?
    var it = { group: 'howmany', dim: 'procedure', claim: 'whole-by-unit', kind: 'dial', ans: k * n, data: { calc: [k, '×', n] }, dial: { places: ['t', 'o'] },
      fig: eqFig(k + DV + fr(1, n) + ' = ?'), say: T(k + ' ÷ 1/' + n + ' = ?'),
      detect: function (v) { if (v <= k) return ['div-makes-smaller']; if (v === k + n) return ['slip']; return ['slip']; } };
    if (support) { it.support = true; it.fig = howFig(k, n, 'hide'); it.say = T('How many ' + ords(n) + ' are in ' + k + '? ~ Count the pieces. ~ ' + k + ' ÷ 1/' + n + ' = ?'); }
    return pk(it, howFig(k, n, 'plain', { numbers: false }), 'Show me the wholes');
  }
  function howChoice(k, n, j) { // right, smaller, the direction mixed up
    var list = [Wh(k * n), P(k, n), P(1, k * n)]; distinct(list);
    var c = cyc(list, j), ans = only(c.choices, k * n); need(ans === c.ans, 'how key');
    return pk({ group: 'howmany', dim: 'procedure', claim: 'whole-by-unit', kind: 'choose', big: true, choices: c.choices.map(mx), ans: ans, fig: eqFig(k + DV + fr(1, n) + ' = ?'),
      say: T(k + ' ÷ 1/' + n + ' = ?'), detect: function (i) { return i === c.at(1) ? ['div-makes-smaller'] : i === c.at(2) ? ['direction-mix'] : []; } }, howFig(k, n, 'plain', { numbers: false }), 'Show me the wholes');
  }
  function howCompare(k, n) {
    return pk({ group: 'howmany', dim: 'concept', claim: 'whole-by-unit', kind: 'choose', choices: ['More than ' + k, 'Less than ' + k, 'Equal to ' + k], ans: 0, fig: eqFig(k + DV + fr(1, n) + ' ○ ' + k),
      say: T('Do not work it out. ~ Is ' + k + ' ÷ 1/' + n + ' more than, ~ less than ~ or equal to ' + k + '?'), detect: function (i) { return i === 1 ? ['div-makes-smaller'] : ['slip']; } }, howFig(k, n, 'plain', { numbers: false }), 'Show me the wholes');
  }
  function howTool(k, n, support) {
    var it = { group: 'howmany', dim: 'concept', claim: 'whole-by-unit', kind: 'tool', tool: 'fshare', cfg: howCfg(k, n, !!support), check: function (st) { return !!st && !!st.done; }, example: { cuts: n },
      diag: function (st) { return T('Cut every whole into ' + ords(n) + ': ~ ' + n + ' pieces in each.'); },
      say: T('How many pieces of 1/' + n + ' m ~ can be cut from ' + k + ' m of ribbon? ~ Cut the metres.') };
    if (support) { it.support = true; it.say = T('Press + until every metre ~ is cut into ' + ords(n) + '. ~ Then count.'); }
    return it;
  }

  /* ---------- micro-lessons ---------- */
  function microShare() {
    return { group: 'share', dim: 'concept', support: true, micro: true, microFor: ['div-reversed', 'smaller-larger-impossible'], screens: [
      { kind: 'talk', fig: shareFig(3, 4, true), say: T('3 flatbreads, ~ 4 people. ~ It can be done! ~ Cut each flatbread into 4 ~ and deal. ~ Each gets 3 pieces of 1/4: ~ 3/4. ~ The number shared goes on top: ~ 3 ÷ 4 = 3/4.') },
      shareTool(2, 5, true)
    ] };
  }
  function microBetween() {
    return { group: 'between', dim: 'concept', support: true, micro: true, microFor: ['rem-denominator'], screens: [
      { kind: 'talk', fig: firstFig(7, 3, true), say: T('7 ÷ 3: ~ 2 whole flatbreads each, ~ 1 left. ~ Cut it into 3: ~ 1/3 more each. ~ 7 ÷ 3 = 2 1/3, ~ which is 7/3. ~ The 1 left is shared by 3, ~ so it is over 3.') },
      mixTool(5, 2, true)
    ] };
  }
  function microRem() {
    return { group: 'remainder', dim: 'concept', support: true, micro: true, microFor: ['rem-context', 'rem-denominator'], screens: [
      { kind: 'talk', fig: firstFig(5, 4, true), say: T('5 ÷ 4 = 1 R 1. ~ A flatbread can be cut: ~ share the 1 left into 4. ~ 1 1/4 each. ~ A van or a closed bottle cannot be cut: ~ then 1 is left over.') },
      mixTool(7, 3, true, 'remainder')
    ] };
  }
  function microUnit() {
    return { group: 'unitdiv', dim: 'concept', support: true, micro: true, microFor: ['direction-mix'], screens: [
      { kind: 'talk', fig: unitFig(3, 4, true), say: T('1/3 ÷ 4 is sharing: ~ one third shared by 4. ~ Cut the third into 4. ~ Every third is cut the same way, ~ so the whole has 12 pieces. ~ Each share is 1/12, ~ smaller than 1/3. ~ Check: 1/12 × 4 = 1/3.') },
      unitTool(2, 3, true)
    ] };
  }
  function microHow() {
    return { group: 'howmany', dim: 'concept', support: true, micro: true, microFor: ['div-makes-smaller', 'direction-mix'], screens: [
      { kind: 'talk', fig: howFig(4, 3, true), say: T('4 ÷ 1/3 asks: ~ how many thirds are in 4? ~ Each whole has 3 thirds, ~ so 4 wholes have 12. ~ Dividing by a fraction less than 1 ~ gives more, not less. ~ Check: 12 × 1/3 = 4.') },
      howTool(3, 2, true)
    ] };
  }
  function microTwoWays() {
    return { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: shareFig(2, 3, true), say: T('2 ÷ 3 = 2/3. ~ 2/3 is also 2 × 1/3: ~ two pieces of one third. ~ Sharing and counting pieces ~ give the same amount.') },
      shareTool(3, 5, true)
    ] };
  }

  /* ---------- more than one way (the Flexible dimension) ---------- */
  function flexShareCount(a, b) { // a ÷ b, then a × 1/b
    var two = { kind: 'dial', ans: a, data: { calc: [a, '×', 1] }, dial: { places: ['t', 'o'] }, fig: eqFig(a + X + fr(1, b) + ' = ' + fr('?', b)), detect: function () { return ['slip']; } };
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      flexScr(shareNum(a, b)),
      flexScr(two, T('Now count pieces: ~ ' + a + ' × 1/' + b + ' = ?/' + b))
    ] };
  }
  function flexToolSym(a, b) {
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      flexScr(shareTool(a, b)),
      flexScr(shareNum(a, b), T('Now with symbols: ~ ' + a + ' ÷ ' + b + ' = ?/' + b))
    ] };
  }
  function flexHowCheck(k, n) { // k ÷ 1/n, then the multiplication check
    var two = { kind: 'dial', ans: k * n, data: { calc: [k, '×', n] }, dial: { places: ['t', 'o'] }, fig: eqFig('? ' + X + fr(1, n) + ' = ' + k), detect: function (v) { return v < k ? ['div-makes-smaller'] : ['slip']; } };
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      flexScr(howTool(k, n)),
      flexScr(two, T('Check with multiplication: ~ how many ' + ords(n) + ' make ' + k + '? ~ ? × 1/' + n + ' = ' + k))
    ] };
  }
  function flexUnitSym(n, k) {
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      flexScr(unitTool(n, k)),
      flexScr(unitDen(n, k), T('Now with symbols: ~ 1/' + n + ' ÷ ' + k + ' = 1/?'))
    ] };
  }
  function flexSupport() {
    var it = shareTool(4, 5, true); it.group = 'twoways'; it.dim = 'flexible'; it.claim = 'flexible';
    it.say = T('4 ÷ 5 is also 4 × 1/5. ~ Cut each flatbread into 5, ~ deal, ~ and count each share.');
    return it;
  }

  /* ---------- transfer: word problems ---------- */
  function story(say, fig, ans, calc, detect, peek, claim) {
    return { group: 'story', claim: claim || 'apply', kind: 'dial', ans: ans, data: { calc: calc }, dial: { places: ['t', 'o'] }, fig: { html: fig }, say: T(say), detect: detect, peek: peek, peekLabel: 'Show me a picture' };
  }
  function reason(say, fig, choices, ans, tags, claim) {
    return { group: 'reason', claim: claim || 'apply', kind: 'choose', choices: choices, ans: ans, fig: { html: fig }, say: T(say), detect: function (i) { return tags[i] ? [tags[i]] : []; } };
  }

  G23.module({
    id: 'g5-frac-div', title: 'Fractions as division', grade: '5', strand: 'Fractions', icon: '➗', retainGroups: ['share', 'between', 'remainder', 'unitdiv', 'howmany'],
    autoFrac: true, // g23/engine.js draws plain fractions (3/4, 2 1/3) stacked; a ÷ b keeps its ÷ sign (no div option)
    claims: {
      'share': 'Shows equal sharing as division and writes the share as a fraction: a ÷ b = a/b (3 flatbreads for 4 people: 3 ÷ 4 = 3/4 each)',
      'mixed': 'Writes a quotient a ÷ b greater than 1 as a fraction and a mixed number, and says which two whole numbers it lies between (7 ÷ 3 = 7/3 = 2 1/3; 50 ÷ 9 is between 5 and 6)',
      'remainder': 'Writes a remainder as a fraction of the divisor (13 ÷ 4 = 3 R 1 = 3 1/4) and decides from the context whether a fraction or a leftover makes sense',
      'unit-by-whole': 'Divides a unit fraction by a whole number with a picture and checks by multiplying (1/3 ÷ 4 = 1/12, 1/12 × 4 = 1/3) (5.NF.7a)',
      'whole-by-unit': 'Divides a whole number by a unit fraction as "how many pieces?" and checks by multiplying (4 ÷ 1/3 = 12, 12 × 1/3 = 4) (5.NF.7b)',
      'apply': 'Solves word problems that divide whole numbers to give fractions, or divide with unit fractions (5.NF.3, 5.NF.7c)',
      'flexible': 'Shows the same quotient more than one way: sharing and counting pieces, the picture and the symbols, or a division and its multiplication check'
    },
    misconceptions: {
      'div-reversed': { label: 'Writes a ÷ b as b/a, with the bigger number or the divisor on top (3 ÷ 4 = 4/3)', foundational: true, warmup: 'g5-share' },
      'smaller-larger-impossible': { label: 'Thinks a smaller number cannot be divided by a larger one (3 ÷ 4 "can’t be done")', foundational: true, warmup: 'g5-share' },
      'rem-denominator': { label: 'Puts the remainder over the wrong number (7 ÷ 3 = 2 1/2 or 2.1)', warmup: 'g5-mixed' },
      'rem-context': { label: 'Keeps a fraction where things cannot be cut, or drops it where they can (2 1/4 vans)', warmup: 'g5-mixed' },
      'div-makes-smaller': { label: 'Thinks dividing always makes a number smaller (4 ÷ 1/3 = 4/3)', foundational: true, warmup: 'g5-unitdiv' },
      'direction-mix': { label: 'Mixes up 1/3 ÷ 4 (share a third) and 4 ÷ 1/3 (how many thirds), or multiplies instead (1/3 ÷ 4 = 12)', warmup: 'g5-unitdiv' }
    },
    probes: {
      'div-reversed': { confirm: [0],
        screen: { kind: 'choose', say: T('Quick question. ~ 1 flatbread is shared by 2 people. ~ How much does each get?'), choices: ['2/1: two flatbreads', '1/2: half a flatbread'], ans: 1 } },
      'smaller-larger-impossible': { confirm: [0],
        screen: { kind: 'choose', say: T('Quick question. ~ Can 2 friends share 1 flatbread fairly?'), choices: ['No: 1 is smaller than 2', 'Yes: half each'], ans: 1 } },
      'rem-denominator': { confirm: [0], alt: { 2: 'div-reversed' },
        screen: { kind: 'choose', big: true, say: T('Quick question. ~ 5 flatbreads, ~ 2 people. ~ How much each?'), choices: ['2 1/5', '2 1/2', '2/5'], ans: 1 } },
      'rem-context': { confirm: [0],
        screen: { kind: 'choose', say: T('Quick question. ~ 9 students go by car, ~ 4 in each car. ~ How many cars?'), choices: ['2 1/4 cars', '3 cars'], ans: 1 } },
      'div-makes-smaller': { confirm: [0],
        screen: { kind: 'choose', say: T('Quick question. ~ How many halves are in 3?'), choices: ['Less than 3', '6'], ans: 1 } },
      'direction-mix': { confirm: [0],
        screen: { kind: 'choose', say: T('Quick question. ~ Half a flatbread is shared by 2 people. ~ Does each get more or less than 1/2?'), choices: ['More: 2 halves', 'Less: 1/4 each'], ans: 1 } }
    },
    warmups: {
      'g5-share': { title: 'Can 3 be shared by 4?', skill: 'g5-frac-div',
        demo: { tool: 'fshare', cfg: { a: 3, b: 4, item: 'flatbreads', readout: 'live' } },
        launch: 'Draw 3 flatbreads and 4 people. Ask: "Can these be shared fairly? How much does each person get?" Write 3 ÷ 4 on the board.',
        steps: ['Collect ideas before cutting: some students will say it cannot be done.', 'Cut each flatbread into 4 and deal: each person gets one piece from each flatbread, 3 pieces of 1/4.', 'Write 3 ÷ 4 = 3/4 with the ÷ form and the stacked fraction side by side. Ask which number is on top, and why.'],
        talk: ['Why is the share less than one flatbread?', 'Is 4 ÷ 3 the same as 3 ÷ 4? Which is bigger?'],
        listen: 'Listen for "the number shared goes on top". Students who write 4/3 are putting the bigger number first, a whole-number habit.' },
      'g5-mixed': { title: '7 flatbreads, 3 friends', skill: 'g5-frac-div',
        demo: { tool: 'fshare', cfg: { a: 7, b: 3, item: 'flatbreads', readout: 'live', allow: { whole: true } } },
        launch: 'Write 7 ÷ 3 = 2 R 1. Ask: "If the flatbreads can be cut, what happens to the 1 left over?"',
        steps: ['Give out whole flatbreads first: 2 each, 1 left.', 'Cut the last one into 3: 1/3 more each. 7 ÷ 3 = 2 1/3 = 7/3.', 'Change the story to 7 juice bottles that stay closed: now "2 each, 1 left" is the answer.'],
        talk: ['Why is the remainder over 3 and not over 2?', 'Between which two whole numbers is 50 ÷ 9?'],
        listen: 'Listen for "the 1 left is shared by 3 people". 2 1/2 puts the remainder over the quotient.' },
      'g5-unitdiv': { title: 'Share a third, or count thirds?', skill: 'g5-frac-div',
        demo: { tool: 'fshare', cfg: { mode: 'unit', n: 3, k: 4, readout: 'live' } },
        launch: 'Write 1/3 ÷ 4 and 4 ÷ 1/3. Ask: "Which answer is bigger? Thumbs up for the first, down for the second."',
        steps: ['1/3 ÷ 4: share a third of a ribbon among 4. Cut it into 4 and carry the cut across: 12 pieces, 1/12 each.', '4 ÷ 1/3: how many thirds in 4 metres? Cut every metre into thirds and count: 12.', 'Check both with multiplication: 1/12 × 4 = 1/3 and 12 × 1/3 = 4.'],
        talk: ['Does dividing always make a number smaller?', 'How can the same numbers give 1/12 and 12?'],
        listen: 'Listen for "sharing" versus "how many fit". Students who answer 4/3 for 4 ÷ 1/3 believe division must make smaller.' }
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
      dialHint: T('Not quite. ~ Picture the sharing, ~ or the pieces.'),
      solveHint: T('Not quite. ~ Picture the sharing.'),
      'hint_div-reversed': T('The number being shared goes on top.'),
      'hint_div-makes-smaller': T('How many pieces fit? ~ Small pieces, ~ so many of them.'),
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
      /* 1. challenge: can 3 be shared by 4? */
      { key: 'challenge', screens: [
        { kind: 'choose', predict: true, fig: { html: shop('<span class="pv-ico">🫓</span>flatbreads<b>3</b>', '<span class="pv-ico">🧒</span>friends<b>4</b>') },
          say: T('At the AISR class picnic, ~ 4 friends share 3 flatbreads fairly: ~ 3 ÷ 4. ~ Faris says it can’t be done, ~ because 3 is smaller than 4. ~~ What do you think?'), choices: ['It can’t be done', 'Each gets part of a flatbread', 'Not sure'], after: T('Let\'s cut and share.') },
        { kind: 'talk', fig: shareFig(3, 4, true),
          say: T('Cut each flatbread into 4 equal pieces ~ and deal them out. ~ Each friend gets one piece from every flatbread: ~ 3 pieces of 1/4. ~ So 3 ÷ 4 = 3/4.') }
      ] },

      /* 2. explore: share and deal */
      { key: 'explore', screens: [
        { kind: 'tool', tool: 'fshare', cfg: shareCfg(2, 3, true), example: { cuts: 3, rounds: 2 }, goal: function (st) { return !!st && !!st.done; },
          say: T('Share 2 flatbreads fairly among 3 friends. ~ Cut them into pieces, ~ then deal.'), goalSay: T('Fair shares! ~ 2 ÷ 3 = 2/3 of a flatbread each.') }
      ] },

      /* 3. discover: which number goes on top; mixed numbers; does dividing make smaller? */
      { key: 'discover', screens: [
        { kind: 'choose', ev: 'visual', claim: 'share', big: true, fig: shareFig(3, 5, 'hide'), say: T('3 flatbreads, ~ 5 friends. ~ Each friend gets one piece from every flatbread. ~~ 3 ÷ 5 = ?'),
          choices: [fr(3, 5), fr(5, 3), fr(1, 5)], ans: only([P(3, 5), P(5, 3), P(1, 5)], 0.6), hint: T('How many pieces does each friend get, ~ and how big is each piece?'), right: T('Yes! ~ 3 pieces of 1/5: ~ 3/5.'),
          note: 'In a ÷ b = a/b, the number shared goes on [top|the bottom|neither side].' },
        { kind: 'choose', ev: 'visual', claim: 'share', fig: eqFig(fr(2, 5) + ' = ?'), say: T('Which division gives 2/5?'),
          choices: ['2 ÷ 5', '5 ÷ 2', '2 × 5'], ans: 0, hint: T('2 things shared by 5.'), right: T('Yes! ~ 2/5 means 2 divided by 5.'),
          note: 'The fraction 2/5 also means 2 [divided by|times|plus] 5.' },
        { kind: 'choose', ev: 'visual', claim: 'mixed', big: true, fig: firstFig(7, 3, 'hide'), say: T('7 flatbreads, ~ 3 friends. ~ 2 whole ones each, ~ and the last one cut into 3. ~~ 7 ÷ 3 = ?'),
          choices: [mx(M(2, 1, 3)), mx(M(2, 1, 2)), mx(M(3, 1, 7))], ans: only([M(2, 1, 3), M(2, 1, 2), M(3, 1, 7)], 7 / 3), hint: T('The 1 left is shared by 3.'), right: T('2 1/3! ~ That is 7/3, ~ between 2 and 3.'),
          note: 'The remainder is shared, so it goes over the [divisor|quotient|dividend].' },
        { kind: 'choose', ev: 'visual', claim: 'whole-by-unit', fig: howFig(3, 2, false, { numbers: false }), say: T('Always, sometimes or never? ~ Dividing makes a number smaller. ~ Think of 3 ÷ 1/2: ~ how many halves are in 3?'),
          choices: ['Always', 'Sometimes', 'Never'], ans: 1, hint: T('Count the halves.'), right: T('Sometimes! ~ 3 ÷ 1/2 = 6: ~ dividing by a fraction less than 1 ~ gives more.'),
          note: 'Dividing by a fraction less than 1 gives [more|less|the same].' }
      ] },

      /* 4. notes: words, sharing, whole ones first, sharing a unit fraction, counting unit fractions */
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'talk', ev: null, fig: { html: '<div class="pv-shop"><div><span class="pv-ico">🫓</span><b>dividend</b><small>المقسوم · what is shared</small></div><div><span class="pv-ico">🧒</span><b>divisor</b><small>المقسوم عليه · how many shares</small></div><div><span class="pv-ico">🍽️</span><b>quotient</b><small>ناتج القسمة · one share</small></div></div>' },
          say: T('In 3 ÷ 4, ~ 3 is the dividend, ~ 4 is the divisor ~ and 3/4 is the quotient.'), note: 'In 3 ÷ 4 = 3/4, the quotient is [3/4|3|4].' },
        { kind: 'tool', claim: 'share', tool: 'fshare', cfg: shareCfg(3, 8, true), check: function (st) { return !!st && !!st.done; }, example: { cuts: 8, rounds: 3 },
          diag: function () { return T('Cut each flatbread into 8, ~ then deal.'); }, say: T('Share 3 flatbreads among 8 people.'), done: T('3 ÷ 8 = 3/8 each.'),
          note: 'Sharing 3 among 8 gives [3/8|8/3|nothing] each.' },
        { kind: 'tool', claim: 'mixed', tool: 'fshare', cfg: shareCfg(5, 2, true, { allow: { whole: true } }), check: function (st) { return !!st && !!st.done; }, example: { whole: 2, cuts: 2, rounds: 1 },
          diag: function () { return T('Whole ones first, ~ then cut the one left into 2.'); }, say: T('Share 5 flatbreads between 2 people. ~ Whole ones first.'), done: T('5 ÷ 2 = 2 1/2 = 5/2.'),
          note: '5 ÷ 2 is between 2 and [3|5|1].' },
        { kind: 'tool', claim: 'unit-by-whole', tool: 'fshare', cfg: unitCfg(2, 3, true), check: function (st) { return !!st && !!st.done; }, example: { split: 3 },
          diag: function () { return T('Cut the half into 3 pieces.'); }, say: T('Share 1/2 of a ribbon among 3 people.'), done: T('1/2 ÷ 3 = 1/6. ~ Check: 1/6 × 3 = 1/2.'),
          note: 'Sharing 1/2 among 3 gives [1/6|6|3/2] each.' },
        { kind: 'tool', claim: 'whole-by-unit', tool: 'fshare', cfg: howCfg(3, 4, true), check: function (st) { return !!st && !!st.done; }, example: { cuts: 4 },
          diag: function () { return T('Cut every metre into fourths.'); }, say: T('How many 1/4 m pieces are in 3 m? ~ Cut the metres.'), done: T('3 ÷ 1/4 = 12. ~ Check: 12 × 1/4 = 3.'),
          note: 'Check 3 ÷ 1/4 = 12 with 12 × [1/4|4|3] = 3.' },
        { kind: 'mynotes', ev: null, say: T('Now write your notes. ~ Tap the missing word in each one.') }
      ] },

      /* 5. guided: decide what to do, then do it; a mistake to explain */
      { key: 'guided', groups: ['share', 'between', 'unitdiv', 'mistake'], bank: [
        { group: 'share', dim: 'procedure', claim: 'share', screens: [
          { kind: 'choose', ev: 'guided', fig: eqFig('4' + DV + '7'), say: T('4 ÷ 7. ~~ What does it mean?'), choices: ['4 things shared by 7', '7 things shared by 4', 'It can’t be done'], ans: 0,
            hint: T('The first number is what is shared.'), right: T('Yes! ~ 4 shared by 7.') },
          { kind: 'dial', ev: 'guided', fig: shareFig(4, 7, 'hide'), ans: 4, data: { calc: [4, '×', 1] }, dial: { places: ['t', 'o'] }, say: T('Count one person\'s pieces. ~ 4 ÷ 7 = ?/7'), done: T('4 pieces of 1/7: ~ 4/7.') }
        ] },
        { group: 'between', dim: 'procedure', claim: 'mixed', screens: [
          { kind: 'dial', ev: 'guided', fig: eqFig('50' + DV + '9'), ans: 5, data: { calc: [45, '÷', 9] }, dial: { places: ['t', 'o'] }, say: T('50 kg of rice is shared by 9 families in Riyadh. ~ 9 × 5 = 45 ~ and 9 × 6 = 54. ~ Each family gets more than ? kg.'), done: T('More than 5 kg, ~ less than 6 kg.') },
          { kind: 'choose', ev: 'guided', big: true, fig: eqFig('50' + DV + '9 = ?'), say: T('So 50 ÷ 9 = ?'), choices: [fr(50, 9), fr(9, 50), mx(M(5, 5, 50))], ans: only([P(50, 9), P(9, 50), M(5, 5, 50)], 50 / 9),
            hint: T('50 shared by 9.'), right: T('50/9 kg, ~ which is 5 5/9 kg.') }
        ] },
        { group: 'between', dim: 'procedure', claim: 'remainder', screens: [
          { kind: 'dial', ev: 'guided', fig: firstFig(11, 4, 'plain', { cuts: 1 }), ans: 3, data: { calc: [11, '−', 8] }, dial: { places: ['t', 'o'] }, say: T('11 ÷ 4 = 2 R ?'), done: T('2 each, ~ 3 left.') },
          { kind: 'choose', ev: 'guided', big: true, fig: firstFig(11, 4, 'hide'), say: T('The 3 left are cut and shared too. ~ 11 ÷ 4 = ?'), choices: [mx(M(2, 3, 4)), mx(M(2, 3, 2)), mx(M(2, 3, 11))], ans: only([M(2, 3, 4), M(2, 3, 2), M(2, 3, 11)], 11 / 4),
            hint: T('3 shared by 4 people.'), right: T('2 3/4, ~ which is 11/4.') }
        ] },
        { group: 'unitdiv', dim: 'procedure', claim: 'unit-by-whole', screens: [
          { kind: 'tool', ev: 'guided', tool: 'fshare', cfg: unitCfg(4, 2, true), check: function (st) { return !!st && !!st.done; }, example: { split: 2 },
            diag: function () { return T('Cut the 1/4 into 2 pieces.'); }, say: T('1/4 of a pan of kunafa is shared by 2 friends. ~ Cut the 1/4.') },
          { kind: 'dial', ev: 'guided', fig: unitFig(4, 2, 'hide'), ans: 8, data: { calc: [4, '×', 2] }, dial: { places: ['t', 'o'] }, say: T('Every fourth is cut the same way. ~ 1/4 ÷ 2 = 1/?'), done: T('1/8. ~ Check: 1/8 × 2 = 1/4.') }
        ] },
        { group: 'unitdiv', dim: 'procedure', claim: 'whole-by-unit', screens: [
          { kind: 'choose', ev: 'guided', fig: eqFig('2' + DV + fr(1, 5)), say: T('2 ÷ 1/5. ~~ What does it ask?'), choices: ['How many fifths are in 2?', 'What is 2 shared by 5?', 'What is 1/5 shared by 2?'], ans: 0,
            hint: T('Dividing by a fraction: ~ how many fit?'), right: T('Yes! ~ How many fifths in 2.') },
          { kind: 'dial', ev: 'guided', fig: howFig(2, 5, 'hide', { numbers: false }), ans: 10, data: { calc: [2, '×', 5] }, dial: { places: ['t', 'o'] }, say: T('2 ÷ 1/5 = ?'), done: T('10. ~ Check: 10 × 1/5 = 2.') }
        ] },
        { group: 'mistake', dim: 'concept', claim: 'share', screens: [
          { kind: 'choose', ev: 'guided', fig: shareFig(2, 3, 'plain'), say: T('Noor says 2 ÷ 3 = 3/2, ~ because the bigger number goes on top. ~~ Is that right?'), choices: ['Yes', 'No: each gets less than 1 flatbread'], ans: 1,
            hint: T('Is 3/2 more or less than 1?'), right: T('Right! ~ 3/2 is more than 1 flatbread each, ~ but there are fewer flatbreads than people.') },
          { kind: 'choose', ev: 'guided', big: true, fig: shareFig(2, 3, 'hide'), say: T('What is 2 ÷ 3?'), choices: [fr(2, 3), fr(3, 2), fr(1, 3)], ans: only([P(2, 3), P(3, 2), P(1, 3)], 2 / 3),
            hint: T('2 pieces of 1/3.'), right: T('2/3.') }
        ] },
        { group: 'mistake', dim: 'concept', claim: 'whole-by-unit', screens: [
          { kind: 'choose', ev: 'guided', fig: howFig(4, 2, false, { numbers: false }), say: T('Rafael says 4 ÷ 1/2 = 2, ~ because dividing makes smaller. ~~ Is that right?'), choices: ['Yes', 'No: there are 8 halves in 4'], ans: 1,
            hint: T('Count the halves.'), right: T('Right! ~ 4 ÷ 1/2 = 8.') },
          { kind: 'dial', ev: 'guided', fig: eqFig('8' + X + fr(1, 2) + ' = ?'), ans: 4, data: { calc: [8, '÷', 2] }, dial: { places: ['t', 'o'] }, say: T('Check: ~ 8 × 1/2 = ?'), done: T('4. ~ So 4 ÷ 1/2 = 8 is right.') }
        ] }
      ] },

      /* 6. on my own: six kinds; a miss brings a follow-up, a lesson and a fresh try */
      { key: 'own', ev: 'independent', adaptive: true, groups: ['share', 'between', 'remainder', 'unitdiv', 'howmany', 'twoways'], bank: [
        shareNum(3, 4), shareChoice(2, 5, 1), whichDiv(5, 8, 2), shareNum(5, 6), shareChoice(3, 7, 2), shareTool(3, 5), shareNum(2, 3, true), microShare(),
        mixWhole(7, 3), mixChoice(9, 4, 1), between(50, 9), mixWhole(11, 4), mixChoice(17, 5, 2), between(23, 4), mixTool(7, 2, true), microBetween(),
        remNum(13, 4), remDen(14, 3, 1), remContext(17, 5, true, 1), remContext(22, 4, false, 2), remNum(19, 6), remDen(17, 3, 2), mixTool(5, 3, true, 'remainder'), microRem(),
        unitDen(3, 4), unitChoice(2, 5, 1), unitCheck(4, 3, 2), unitTool(5, 2), unitDen(6, 2), unitChoice(3, 3, 2), unitDen(2, 4, true), microUnit(),
        howNum(4, 3), howChoice(3, 5, 1), howCompare(6, 4), howTool(2, 6), howNum(5, 2), howChoice(2, 8, 2), howNum(3, 4, true), microHow(),
        flexShareCount(3, 8), flexToolSym(2, 5), flexHowCheck(3, 3), flexUnitSym(4, 3),
        flexSupport(), microTwoWays()
      ] },

      /* 7. transfer: word problems in new settings */
      { key: 'transfer', ev: 'transfer', groups: ['story', 'reason'], bank: [
        story('For AISR sports day, ~ 3 L of juice is poured equally into 4 jugs. ~ How much juice is in each jug? ~~ ?/4 L',
          shop('<span class="pv-ico">🧃</span>juice<b>3 L</b>', '<span class="pv-ico">🫗</span>jugs<b>4</b>'), 3, [3, '×', 1], function (v) { return v === 4 ? ['div-reversed'] : v === 0 ? ['smaller-larger-impossible'] : ['slip']; }, shareFig(3, 4, 'plain'), 'share'),
        story('50 kg of rice is shared equally by 9 families in Riyadh. ~ Each family gets 50/9 kg. ~ That is between ? kg and 6 kg.',
          shop('<span class="pv-ico">🍚</span>rice<b>50 kg</b>', '<span class="pv-ico">🏠</span>families<b>9</b>'), 5, [45, '÷', 9], function () { return ['slip']; }, null, 'mixed'),
        story('A 1/2 m piece of ribbon is cut into 3 equal pieces for badges. ~ How long is each piece? ~~ 1/? m',
          shop('<span class="pv-ico">🎀</span>ribbon<b>' + fr(1, 2) + ' m</b>', '<span class="pv-ico">🏅</span>badges<b>3</b>'), 6, [2, '×', 3], function (v) { return v === 2 || v === 3 ? ['direction-mix'] : ['slip']; }, unitFig(2, 3, 'plain'), 'unit-by-whole'),
        story('A pot holds 3 kg of kabsa. ~ Each plate gets 1/4 kg. ~ How many plates can be served?',
          shop('<span class="pv-ico">🍲</span>kabsa<b>3 kg</b>', '<span class="pv-ico">🍽️</span>each plate<b>' + fr(1, 4) + ' kg</b>'), 12, [3, '×', 4], function (v) { return v <= 3 ? ['div-makes-smaller'] : ['slip']; }, howFig(3, 4, 'plain', { numbers: false }), 'whole-by-unit'),
        story('Mateo in Lima has 5 m of rope. ~ Each piece for a craft is 1/2 m. ~ How many pieces can Mateo cut?',
          shop('<span class="pv-ico">🪢</span>rope<b>5 m</b>', '<span class="pv-ico">✂️</span>each piece<b>' + fr(1, 2) + ' m</b>'), 10, [5, '×', 2], function (v) { return v <= 5 ? ['div-makes-smaller'] : ['slip']; }, howFig(5, 2, 'plain', { numbers: false }), 'whole-by-unit'),
        reason('22 students from AISR go to the museum by car. ~ Each car takes 4 students. ~~ How many cars are needed?', shop('<span class="pv-ico">🧑‍🎓</span>students<b>22</b>', '<span class="pv-ico">🚗</span>in each car<b>4</b>'),
          ['5 2/4 cars', '6 cars', '5 cars'], 1, { 0: 'rem-context', 2: 'rem-context' }, 'remainder'),
        reason('A baker in Nairobi shares 5 flatbreads equally among 8 children. ~~ How much does each child get?', shop('<span class="pv-ico">🫓</span>flatbreads<b>5</b>', '<span class="pv-ico">🧒</span>children<b>8</b>'),
          ['5/8 of a flatbread', '8/5 of a flatbread', 'Nothing: 5 can’t be shared by 8'], 0, { 1: 'div-reversed', 2: 'smaller-larger-impossible' }, 'share')
      ] }
    ]
  });
})();
