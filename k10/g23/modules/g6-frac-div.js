/* Module: Dividing fractions by fractions (g6-frac-div, Grade 6, 6.NS.1). Follows the Grade 6 dividing fractions section
   of curriculum/k10/MANIPULATIVES-RESEARCH.md and builds on g5-frac-div (fractions as division, unit fraction ÷ whole
   number and whole number ÷ unit fraction) and g5-frac-mult. It starts where a unit fraction no longer does the work.
   Representations, in this order: bars measured with a piece the size of the divisor, in a common unit, with number
   line hops underneath ("how many 1/4 in 3/4?", "how many 2/3 in 2?"); answers that are not whole (3/4 ÷ 1/2 = 1 1/2:
   one whole group of 1/2 and half of another, the rest of the group outlined); the partitive bar ("2/3 cup fills 1/2 a
   jar: how much fills the jar?", split into the parts it fills, then fill the rest); the common-denominator record
   (a/d ÷ c/d = a ÷ c); multiplying by the reciprocal, justified from the partitive bar (÷ 3/4 is ÷ 3, then × 4); the
   multiplication check (quotient × divisor = dividend); word problems where the operation must be chosen.
   Tool: g23/fshare.js, extended with two new modes (measure and per) for this module.
   Display rule: the operation keeps its ÷ sign and every fraction is stacked (autoFrac without div); spoken text says
   "three quarters divided by one half".
   The detective uses the research's tags: divide-across (6/8 ÷ 2/8 = 3/8, keeping the denominator), flip-wrong (the
   reciprocal of the answer: the wrong fraction flipped, or the division the wrong way round), div-makes-smaller,
   rem-wrong-whole (3/4 ÷ 1/2 = 1 1/4) and div-as-mult (3/4 ÷ 1/2 = 3/8).
   Contexts: an AISR bake sale, ribbon for a Riyadh market stall, juice jugs for sports day, laps of a running track,
   rice in jars; a bakery in Nairobi, a café in Lisbon and a garden in Seoul for transfer. Wording is our own.
   Every answer is computed from its numbers and re-derived by g23/tools/validate.js. */
(function () {
  var S = G23.S;
  var cyc = G23FracKit.cyc, flexScr = G23FracKit.flexScr, NUM = G23FracKit.NUM, TENS = G23FracKit.TENS;
  function words(n) { var r = n % 100; return r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : ''); }
  var ORD = ['', 'whole', 'half', 'third', 'quarter', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth', 'thirteenth', 'fourteenth', 'fifteenth', 'sixteenth', 'seventeenth', 'eighteenth', 'nineteenth', 'twentieth'];
  function ord1(d) { if (ORD[d]) return ORD[d]; if (d % 10 === 0) return words(d).replace(/y$/, 'ieth'); return TENS[Math.floor(d / 10)] + '-' + (d % 10 === 1 ? 'first' : d % 10 === 2 ? 'second' : ORD[d % 10]); }
  function ords(d) { return d === 2 ? 'halves' : ord1(d) + 's'; }
  function fw(n, d) { if (d === 1) return words(n); return words(n) + ' ' + (n === 1 ? ord1(d) : ords(d)); }
  // the spoken form of a caption: fractions, symbols and numbers in words
  function spoken(cap) {
    return cap.replace(/AISR/g, 'A I S R')
      .replace(/(\d+) \?\/(\d+)/g, function (m, w, d) { return words(+w) + ' and how many ' + ords(+d); })
      .replace(/\? (\d+)\/(\d+)/g, function (m, n, d) { return 'what number and ' + fw(+n, +d); })
      .replace(/(\d+) (\d+)\/(\d+)/g, function (m, w, n, d) { return words(+w) + ' and ' + fw(+n, +d); })
      .replace(/\?\/\?/g, 'what fraction')
      .replace(/\?\/(\d+)/g, function (m, d) { return 'how many ' + ords(+d); })
      .replace(/(\d+)\/\?/g, function (m, n) { return words(+n) + ' over what number'; })
      .replace(/(\d+)\/(\d+)/g, function (m, n, d) { return fw(+n, +d); })
      .replace(/ km\b/g, ' kilometres').replace(/ m\b/g, ' metres').replace(/ L\b/g, ' litres')
      .replace(/ ÷ /g, ' divided by ').replace(/ × /g, ' times ').replace(/ \+ /g, ' plus ').replace(/ − /g, ' minus ').replace(/ = \?/g, ' equals what').replace(/ = /g, ' equals ')
      .replace(/\d+/g, function (n) { return words(+n); }).replace(/ {2,}/g, ' ').trim().replace(/(^|[.!?] ~* *)([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); });
  }
  // a fraction right before a question mark ("fit in 3/4?") becomes a token, so autoFrac does not read "?" as part of it
  function fixQ(t) { return t.replace(/(^|[^\d\/{|])(?:(\d+) )?(\d+)\/(\d+)\?/g, function (m, pre, w, n, d) { return pre + '{{frac:' + (w ? w + '|' : '') + n + '|' + d + '}}?'; }); }
  function T(cap, sp) { var s = sp || spoken(cap), c = fixQ(cap); return s === c ? S(c) : S(c, s); }

  /* ---------- numbers: a fraction is [n, d] ---------- */
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function lcm(a, b) { return a / gcd(a, b) * b; }
  function rd(v) { var g = gcd(v[0], v[1]); return [v[0] / g, v[1] / g]; }
  function val(v) { return v[0] / v[1]; }
  function raw(v) { return v[1] === 1 ? String(v[0]) : v[0] > v[1] ? Math.floor(v[0] / v[1]) + ' ' + (v[0] % v[1]) + '/' + v[1] : v[0] + '/' + v[1]; } // as given
  function str(v) { return raw(rd(v)); } // lowest terms, mixed when more than 1
  function quo(a, b) { return rd([a[0] * b[1], a[1] * b[0]]); }
  function mul(a, b) { return rd([a[0] * b[0], a[1] * b[1]]); }
  function inv(v) { return [v[1], v[0]]; }
  function cap(a, b) { return raw(a) + ' ÷ ' + raw(b); }
  function info(a, b) { // the measuring picture in numbers
    var u = lcm(a[1], b[1]), P = a[0] * u / a[1], G = b[0] * u / b[1], q = quo(a, b), full = Math.floor(P / G), part = P - full * G;
    return { u: u, P: P, G: G, q: q, full: full, part: part, pf: rd([part, G]), wrongWhole: rd([full * u + part, u]), keep: rd([P, G * u]) };
  }
  function eqFig(t) { return { html: '<div class="g23-eq">' + t + '</div>' }; }
  function only(list, target) { var hit = []; list.forEach(function (v, i) { if (Math.abs(val(v) - target) < 1e-9) hit.push(i); }); if (hit.length !== 1) throw new Error('g6-frac-div: ' + hit.length + ' choices equal ' + target); return hit[0]; }
  function distinct(list) { var seen = {}; list.forEach(function (v) { var k = val(v).toFixed(9); if (seen[k]) throw new Error('g6-frac-div: duplicate choice ' + str(v)); seen[k] = 1; }); }
  function need(ok, why) { if (!ok) throw new Error('g6-frac-div: ' + why); }
  // a choice item from values: list[0] is right; tags[i] names the misconception of list[i]
  function vchoice(list, k, tags, suffix) {
    distinct(list); var c = cyc(list, k), ans = only(c.choices, val(list[0])); need(ans === c.ans, 'key');
    return { choices: c.choices.map(function (v) { return str(v) + (suffix || ''); }), ans: ans, detect: function (i) { for (var j = 1; j < list.length; j++) if (i === c.at(j)) return [tags[j] || 'slip']; return []; } };
  }

  /* ---------- pictures from the tool (still) ---------- */
  function measFig(a, b, eq, more) { return { tool: 'fshare', cfg: Object.assign({ mode: 'measure', a: a, b: b, eq: eq || false, check: eq === true }, more || {}) }; }
  function perFig(a, b, eq, item, word, more) { return { tool: 'fshare', cfg: Object.assign({ mode: 'per', a: a, b: b, eq: eq || false, check: eq === true, item: item || 'jar', unitWord: word || 'cups' }, more || {}) }; }
  function pk(it, fig, label) { if (!it.support) { it.peek = fig; it.peekLabel = label || 'Show me a picture'; } return it; }
  function measCfg(a, b, live, more) { return Object.assign({ mode: 'measure', a: a, b: b, readout: live ? 'live' : 'hidden' }, more || {}); }
  function perCfg(a, b, live, item, word) { return { mode: 'per', a: a, b: b, readout: live ? 'live' : 'hidden', item: item || 'jar', unitWord: word || 'cups' }; }
  function measEx(a, b) { var I = info(a, b); return { unit: I.u, groups: I.full + (I.part ? 1 : 0) }; }
  function done(st) { return !!st && !!st.done; }

  /* ---------- measurement: how many fit? (whole-number answers) ---------- */
  function measNum(a, b, support) { // a ÷ b = ? (a whole number)
    var I = info(a, b); need(I.q[1] === 1 && I.q[0] < 100, 'measNum needs a whole answer');
    var it = { group: 'measure', dim: 'procedure', claim: 'measure', kind: 'dial', ans: I.q[0], data: { calc: [a[0] * b[1], '÷', a[1] * b[0]] }, dial: { places: ['t', 'o'] },
      fig: eqFig(cap(a, b) + ' = ?'), say: T(cap(a, b) + ' = ?'),
      detect: function (v) { return v === 0 ? ['div-makes-smaller'] : ['slip']; } };
    if (support) { it.support = true; it.fig = measFig(a, b, 'hide', { groups: 0 }); it.say = T('How many groups of ' + raw(b) + ' fit in ' + raw(a) + '? ~ Count the groups. ~ ' + cap(a, b) + ' = ?'); }
    return pk(it, measFig(a, b, 'plain'), 'Show me the bars');
  }
  function measChoice(a, b, k) { // right, numerators divided with the denominator kept, multiplied
    var I = info(a, b), v = vchoice([I.q, I.keep, mul(a, b)], k, [null, 'divide-across', 'div-as-mult']);
    return pk({ group: 'measure', dim: 'procedure', claim: 'measure', kind: 'choose', big: true, choices: v.choices, ans: v.ans, fig: eqFig(cap(a, b) + ' = ?'), say: T(cap(a, b) + ' = ?'), detect: v.detect }, measFig(a, b, 'plain'), 'Show me the bars');
  }
  function measCompare(a, b) { // more or less than the dividend? (b < 1)
    need(val(b) < 1, 'compare needs b < 1');
    return pk({ group: 'measure', dim: 'concept', claim: 'measure', kind: 'choose', choices: ['More than ' + raw(a), 'Less than ' + raw(a), 'Equal to ' + raw(a)], ans: 0, fig: eqFig(cap(a, b) + ' ○ ' + raw(a)),
      say: T('Don\'t work it out. ~ Is ' + cap(a, b) + ' more than, ~ less than ~ or equal to ' + raw(a) + '?'), detect: function (i) { return i === 1 ? ['div-makes-smaller'] : ['slip']; } }, measFig(a, b, 'plain'), 'Show me the bars');
  }
  function measTool(a, b, support, group, claim) {
    var I = info(a, b);
    var it = { group: group || 'measure', dim: 'concept', claim: claim || 'measure', kind: 'tool', tool: 'fshare', cfg: measCfg(a, b, !!support), check: done, example: measEx(a, b),
      diag: function (st) { return st && !st.fits ? T('Find pieces that measure both ' + raw(a) + ' and ' + raw(b) + ' exactly: ~ try ' + ords(I.u) + '.') : T('Lay groups of ' + raw(b) + ' until ' + raw(a) + ' is covered.'); },
      say: T('How many groups of ' + raw(b) + ' fit in ' + raw(a) + '? ~ Choose the pieces, ~ then lay the groups.') };
    if (support) { it.support = true; it.say = T('Press + on the pieces until both ' + raw(a) + ' and ' + raw(b) + ' are cut exactly. ~ Then lay groups ~ and watch the division.'); }
    return it;
  }

  /* ---------- one group and part of another ---------- */
  function pgChoice(a, b, k) { // right, leftover read in wholes, reciprocal
    var I = info(a, b); need(I.part > 0 && I.full > 0, 'pg needs a mixed answer');
    var v = vchoice([I.q, I.wrongWhole, inv(I.q)], k, [null, 'rem-wrong-whole', 'flip-wrong']);
    return pk({ group: 'partgroup', dim: 'procedure', claim: 'part-group', kind: 'choose', big: true, choices: v.choices, ans: v.ans, fig: eqFig(cap(a, b) + ' = ?'), say: T(cap(a, b) + ' = ?'), detect: v.detect }, measFig(a, b, 'plain'), 'Show me the bars');
  }
  function pgWhole(a, b) { // a ÷ b = ? r/s
    var I = info(a, b); need(I.part > 0 && I.full > 0, 'pgWhole');
    return pk({ group: 'partgroup', dim: 'procedure', claim: 'part-group', kind: 'dial', ans: I.full, data: { calc: [I.P - I.part, '÷', I.G] }, dial: { places: ['t', 'o'] },
      fig: eqFig(cap(a, b) + ' = ? ' + raw(I.pf)), say: T(cap(a, b) + ' = ? ' + raw(I.pf)), detect: function () { return ['slip']; } }, measFig(a, b, 'plain'), 'Show me the bars');
  }
  function pgPart(a, b, k) { // what fraction of a group is left over?
    var I = info(a, b); need(I.part > 0, 'pgPart');
    var left = rd([I.part, I.u]), v = vchoice([I.pf, left, rd([I.part, I.P])], k, [null, 'rem-wrong-whole', 'slip'], ' of a group');
    return pk({ group: 'partgroup', dim: 'concept', claim: 'part-group', kind: 'choose', choices: v.choices, ans: v.ans, fig: measFig(a, b, 'hide'),
      say: T(cap(a, b) + '. ~ ' + (I.full ? I.full + (I.full === 1 ? ' whole group fits' : ' whole groups fit') : 'Not even one whole group fits') + ', ~ with ' + raw(left) + ' left. ~ What fraction of a group is that?'), detect: v.detect }, measFig(a, b, 'plain'), 'Show me the bars');
  }

  /* ---------- how much for one? (the partitive meaning) ---------- */
  var PER = {
    jar: function (a, b) { return raw(a) + ' cup of rice fills ' + raw(b) + ' of a jar. ~~ How much rice fills the whole jar?'; },
    jug: function (a, b) { return raw(a) + ' L of juice fills ' + raw(b) + ' of a jug. ~~ How much juice fills the whole jug?'; },
    tin: function (a, b) { return raw(a) + ' kg of paint covers ' + raw(b) + ' of a wall. ~~ How much paint covers the whole wall?'; }
  };
  var PERW = { jar: ['jar', 'cups', ' cups'], jug: ['jug', 'litres', ' L'], tin: ['wall', 'kg', ' kg'] };
  function perChoice(a, b, ctx, k) { // right, multiplied, the wrong way round
    var q = quo(a, b), v = vchoice([q, mul(a, b), quo(b, a)], k, [null, 'div-as-mult', 'flip-wrong'], PERW[ctx][2]);
    return pk({ group: 'perone', dim: 'procedure', claim: 'per-one', kind: 'choose', big: true, choices: v.choices, ans: v.ans, fig: eqFig(raw(a) + PERW[ctx][2] + ' → ' + raw(b) + ' of a ' + PERW[ctx][0]), say: T(PER[ctx](a, b)), detect: v.detect },
      perFig(a, b, 'hide', PERW[ctx][0], PERW[ctx][1]), 'Show me the bar');
  }
  function perDial(a, b, ctx) { // a ÷ b = ?/td
    var q = quo(a, b), w = quo(b, a);
    return pk({ group: 'perone', dim: 'procedure', claim: 'per-one', kind: 'dial', ans: q[0], data: { calc: [q[0] * a[1] * b[0], '÷', a[1] * b[0]] }, dial: { places: ['t', 'o'] },
      fig: eqFig(cap(a, b) + ' = ?/' + q[1]), say: T(PER[ctx](a, b).replace(/~~.*$/, '~~ ') + cap(a, b) + ' = ?/' + q[1]),
      detect: function (v) { return v === w[0] && w[1] === q[1] ? ['flip-wrong'] : ['slip']; } }, perFig(a, b, 'hide', PERW[ctx][0], PERW[ctx][1]), 'Show me the bar');
  }
  function perOne(a, b, k) { // one part of the jar holds?
    var one = rd([a[0], a[1] * b[0]]), v = vchoice([one, mul(a, b), rd([a[0] * b[0], a[1]])], k, [null, 'div-as-mult', 'slip'], ' cup');
    return pk({ group: 'perone', dim: 'concept', claim: 'per-one', kind: 'choose', choices: v.choices, ans: v.ans, fig: eqFig(raw(a) + ' cup → ' + b[0] + '/' + b[1] + ' of a jar'),
      say: T(raw(a) + ' cup fills ' + b[0] + ' of the ' + b[1] + ' parts of a jar. ~~ How much is in one part?'), detect: v.detect }, perFig(a, b, 'hide', 'jar', 'cups', { fill: b[0] }), 'Show me the parts');
  }
  function perTool(a, b, support, ctx, group, claim) {
    ctx = ctx || 'jar';
    var it = { group: group || 'perone', dim: 'concept', claim: claim || 'per-one', kind: 'tool', tool: 'fshare', cfg: perCfg(a, b, !!support, PERW[ctx][0], PERW[ctx][1]), check: done, example: { split: b[0], fill: b[1] },
      diag: function (st) { return st && !st.splitOk ? T('The amount fills ' + b[0] + ' parts. ~ Split it into ' + b[0] + '.') : T('Fill every part of the ' + PERW[ctx][0] + '.'); },
      say: T(PER[ctx](a, b).replace(/~~.*$/, '~~ ') + 'Split the amount into the parts it fills, ~ then fill the ' + PERW[ctx][0] + '.') };
    if (support) { it.support = true; it.say = T((b[0] > 1 ? 'Split the ' + raw(a) + ' into ' + b[0] + ' parts. ~ ' : '') + 'Then fill all ' + b[1] + ' parts. ~ Each part holds the same.'); }
    return it;
  }

  /* ---------- the common-denominator method ---------- */
  function comRename(a, b, k) {
    var I = info(a, b), u = I.u; need(a[1] !== b[1], 'rename needs unlike denominators');
    var list = [I.P + '/' + u + ' ÷ ' + I.G + '/' + u, a[0] + '/' + u + ' ÷ ' + b[0] + '/' + u, I.P + '/' + u + ' ÷ ' + b[0] + '/' + u];
    need(list[1] !== list[0] && list[2] !== list[0] && list[1] !== list[2], 'rename choices');
    var c = cyc(list, k);
    return pk({ group: 'common', dim: 'procedure', claim: 'common', kind: 'choose', big: true, choices: c.choices, ans: c.ans, fig: eqFig(cap(a, b)),
      say: T('Write ' + cap(a, b) + ' with a common denominator, ~ ' + ords(u) + '.'), detect: function (i) { return i === c.ans ? [] : ['slip']; } }, measFig(a, b, 'plain'), 'Show me the bars');
  }
  function comNum(a, b) { // a/u ÷ b/u = P ÷ ?
    var I = info(a, b);
    return pk({ group: 'common', dim: 'procedure', claim: 'common', kind: 'dial', ans: I.G, data: { calc: [b[0] * I.u, '÷', b[1]] }, dial: { places: ['t', 'o'] },
      fig: eqFig(cap(a, b) + ' = ' + I.P + '/' + I.u + ' ÷ ' + I.G + '/' + I.u + ' = ' + I.P + ' ÷ ?'), say: T(cap(a, b) + ' = ' + I.P + '/' + I.u + ' ÷ ' + I.G + '/' + I.u + ' = ' + I.P + ' ÷ ?'),
      detect: function (v) { return v === I.u ? ['divide-across'] : ['slip']; } }, measFig(a, b, 'plain'), 'Show me the bars');
  }
  function comChoice(a, b, k) { // right, denominator kept, reciprocal
    var I = info(a, b), v = vchoice([I.q, I.keep, inv(I.q)], k, [null, 'divide-across', 'flip-wrong']);
    return pk({ group: 'common', dim: 'procedure', claim: 'common', kind: 'choose', big: true, choices: v.choices, ans: v.ans,
      fig: eqFig(cap(a, b) + ' = ' + I.P + '/' + I.u + ' ÷ ' + I.G + '/' + I.u + ' = ?'), say: T(cap(a, b) + ' = ' + I.P + '/' + I.u + ' ÷ ' + I.G + '/' + I.u + ' = ?'), detect: v.detect }, measFig(a, b, 'plain'), 'Show me the bars');
  }

  /* ---------- multiplying by the reciprocal, from the models ---------- */
  function recipWhich(a, b, k) {
    var list = [raw(a) + ' × ' + b[1] + '/' + b[0], raw(a) + ' × ' + b[0] + '/' + b[1], a[1] + '/' + a[0] + ' × ' + b[0] + '/' + b[1]], c = cyc(list, k);
    return pk({ group: 'recip', dim: 'concept', claim: 'reciprocal', kind: 'choose', big: true, choices: c.choices, ans: c.ans, fig: eqFig(cap(a, b) + ' = ?'),
      say: T('Which multiplication gives the same answer as ' + cap(a, b) + '?'), detect: function (i) { return i === c.at(1) ? ['div-as-mult'] : i === c.at(2) ? ['flip-wrong'] : []; } }, perFig(a, b, 'plain'), 'Show me the bar');
  }
  function recipNum(a, b) { // a ÷ c/d = a × ?/c
    need(b[1] !== b[0], 'recipNum');
    return pk({ group: 'recip', dim: 'procedure', claim: 'reciprocal', kind: 'dial', ans: b[1], data: { calc: [b[1], '×', 1] }, dial: { places: ['t', 'o'] },
      fig: eqFig(cap(a, b) + ' = ' + raw(a) + ' × ?/' + b[0]), say: T(cap(a, b) + ' = ' + raw(a) + ' × ?/' + b[0]),
      detect: function (v) { return v === b[0] ? ['div-as-mult'] : ['slip']; } }, perFig(a, b, 'plain'), 'Show me the bar');
  }
  function recipResult(a, b, k) { // right, multiplied, reciprocal
    var q = quo(a, b), v = vchoice([q, mul(a, b), inv(q)], k, [null, 'div-as-mult', 'flip-wrong']);
    return pk({ group: 'recip', dim: 'procedure', claim: 'reciprocal', kind: 'choose', big: true, choices: v.choices, ans: v.ans, fig: eqFig(cap(a, b) + ' = ?'), say: T(cap(a, b) + ' = ?'), detect: v.detect }, measFig(a, b, 'plain'), 'Show me the bars');
  }
  function recipCheck(a, b, k) { // which multiplication checks it?
    var q = quo(a, b), list = [str(q) + ' × ' + raw(b) + ' = ' + raw(a), raw(a) + ' × ' + raw(b) + ' = ' + str(mul(a, b)), str(q) + ' × ' + raw(a) + ' = ' + str(mul(q, a))];
    need(list[1] !== list[0] && list[2] !== list[0] && list[1] !== list[2], 'check choices');
    var c = cyc(list, k);
    return pk({ group: 'recip', dim: 'concept', claim: 'check', kind: 'choose', choices: c.choices, ans: c.ans, fig: eqFig(cap(a, b) + ' = ' + str(q)),
      say: T('Which multiplication checks ~ ' + cap(a, b) + ' = ' + str(q) + '?'), detect: function (i) { return i === c.at(1) ? ['div-as-mult'] : i === c.at(2) ? ['slip'] : []; } }, measFig(a, b, true), 'Show me the bars');
  }
  function recipWhy(b, k) {
    var c = cyc(['Split into ' + b[0] + ' (÷ ' + b[0] + '), then make ' + b[1] + ' (× ' + b[1] + ')', 'Because you always flip the second number', 'Because ' + b[0] + '/' + b[1] + ' and ' + b[1] + '/' + b[0] + ' are equal'], k);
    return pk({ group: 'recip', dim: 'concept', claim: 'reciprocal', kind: 'choose', choices: c.choices, ans: c.ans, fig: eqFig('÷ ' + b[0] + '/' + b[1] + ' = × ' + b[1] + '/' + b[0]),
      say: T('Why is dividing by ' + b[0] + '/' + b[1] + ' the same as multiplying by ' + b[1] + '/' + b[0] + '?'), detect: function (i) { return i === c.ans ? [] : ['slip']; } }, perFig([2, 3], b, 'hide'), 'Show me the bar');
  }

  /* ---------- micro-lessons ---------- */
  function microMeasure() {
    return { group: 'measure', dim: 'concept', support: true, micro: true, microFor: ['div-makes-smaller', 'div-as-mult'], screens: [
      { kind: 'talk', fig: measFig([2, 1], [2, 3], true), say: T('2 ÷ 2/3 asks: ~ how many pieces of 2/3 fit in 2? ~ Cut the 2 wholes into thirds: ~ 6 thirds. ~ Every 2 thirds is one group, ~ so 3 groups. ~ The answer is bigger than 2, ~ because each group is less than 1. ~ Dividing by 2/3 is not taking 2/3 of something.') },
      measTool([3, 4], [1, 8], true)
    ] };
  }
  function microPart() {
    return { group: 'partgroup', dim: 'concept', support: true, micro: true, microFor: ['rem-wrong-whole'], screens: [
      { kind: 'talk', fig: measFig([3, 4], [1, 2], true), say: T('3/4 ÷ 1/2. ~ One group of 1/2 fits, ~ and 1/4 is left. ~ That 1/4 is a quarter of the whole bar, ~ but it is half of a group. ~ We are counting groups, ~ so 3/4 ÷ 1/2 = 1 1/2, ~ not 1 1/4.') },
      measTool([5, 6], [1, 3], true, 'partgroup', 'part-group')
    ] };
  }
  function microPer() {
    return { group: 'perone', dim: 'concept', support: true, micro: true, microFor: ['flip-wrong', 'div-as-mult'], screens: [
      { kind: 'talk', fig: perFig([2, 3], [3, 4], true, 'jar', 'cups', { labels: true }), say: T('2/3 cup fills 3/4 of a jar. ~ The 2/3 cup is in 3 parts, ~ so one part holds 2/3 ÷ 3 = 2/9. ~ The jar has 4 parts: ~ 4 × 2/9 = 8/9 cup. ~ The amount is divided by the fraction of the jar it fills: ~ 2/3 ÷ 3/4 = 8/9.') },
      perTool([3, 4], [3, 5], true, 'jug')
    ] };
  }
  function microCommon() {
    return { group: 'common', dim: 'concept', support: true, micro: true, microFor: ['divide-across'], screens: [
      { kind: 'talk', fig: measFig([6, 8], [2, 8], true), say: T('6/8 ÷ 2/8 asks: ~ how many pieces of 2/8 fit in 6/8? ~ 6 eighths ÷ 2 eighths ~ is 6 ÷ 2 = 3 groups. ~ The answer counts groups, ~ so it is 3, ~ not 3/8. ~ Eighths ÷ eighths: ~ the eighths cancel out, ~ like 6 cm ÷ 2 cm = 3.') },
      measTool([2, 3], [1, 6], true, 'common', 'common')
    ] };
  }
  function microRecip() {
    return { group: 'recip', dim: 'concept', support: true, micro: true, microFor: ['flip-wrong', 'div-as-mult'], screens: [
      { kind: 'talk', fig: perFig([3, 4], [3, 5], true, 'jug', 'litres', { labels: true }), say: T('3/4 L fills 3/5 of a jug. ~ Split it into 3: ~ ÷ 3. ~ Then fill 5 parts: ~ × 5. ~ ÷ 3 then × 5 is × 5/3. ~ So ÷ 3/5 is × 5/3: ~ flip the divisor, ~ the second number. ~ 3/4 × 5/3 = 5/4 L.') },
      perTool([2, 3], [2, 3], true, 'jar', 'recip', 'reciprocal')
    ] };
  }
  function microTwoWays() {
    return { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: measFig([3, 4], [3, 8], true), say: T('3/4 ÷ 3/8 two ways. ~ Common denominator: ~ 6/8 ÷ 3/8 = 6 ÷ 3 = 2. ~ Reciprocal: ~ 3/4 × 8/3 = 24/12 = 2. ~ Both give 2, ~ and the check works: ~ 2 × 3/8 = 6/8 = 3/4.') },
      measTool([2, 1], [2, 5], true, 'twoways', 'flexible')
    ] };
  }

  /* ---------- more than one way (the Flexible dimension) ---------- */
  function flexToolSym(a, b) { // measure, then the symbols
    var I = info(a, b), sym = I.q[1] === 1 ? measNum(a, b) : pgChoice(a, b, 1);
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [flexScr(measTool(a, b)), flexScr(sym, T('Now with symbols: ~ ' + cap(a, b) + ' = ?'))] };
  }
  function flexComRecip(a, b) { // common denominator, then the reciprocal
    var q = quo(a, b);
    var two = { kind: 'choose', big: true, choices: [], ans: 0, fig: eqFig(raw(a) + ' × ' + b[1] + '/' + b[0] + ' = ?') };
    var v = vchoice([q, mul(a, b), inv(q)], 2, [null, 'div-as-mult', 'flip-wrong']); two.choices = v.choices; two.ans = v.ans; two.detect = v.detect;
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [flexScr(comChoice(a, b, 0)), flexScr(two, T('Now multiply by the reciprocal: ~ ' + raw(a) + ' × ' + b[1] + '/' + b[0] + ' = ?'))] };
  }
  function flexDivCheck(a, b) { // the division, then the multiplication check
    var q = quo(a, b);
    var two = { kind: 'choose', big: true, fig: eqFig(str(q) + ' × ' + raw(b) + ' = ?') };
    var v = vchoice([rd(a), mul(q, mul(b, b)), q], 1, [null, 'slip', 'slip']); two.choices = v.choices; two.ans = v.ans; two.detect = v.detect;
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [flexScr(recipResult(a, b, 0)), flexScr(two, T('Check it: ~ ' + str(q) + ' × ' + raw(b) + ' = ?'))] };
  }
  function flexPerRecip(a, b) { // the partitive bar, then × d/c
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [flexScr(perTool(a, b, false, 'jug')), flexScr(recipNum(a, b), T('The bar did ÷ ' + b[0] + ', then × ' + b[1] + '. ~ ' + cap(a, b) + ' = ' + raw(a) + ' × ?/' + b[0]))] };
  }
  function flexSupport() {
    var it = measTool([3, 4], [3, 8], true); it.group = 'twoways'; it.dim = 'flexible'; it.claim = 'flexible';
    it.say = T('3/4 ÷ 3/8: ~ cut into eighths, ~ lay groups of 3/8 ~ and count. ~ Then check: ~ groups × 3/8 = 3/4.');
    return it;
  }

  /* ---------- transfer: word problems ---------- */
  function story(say, fig, ans, calc, detect, peek, claim) {
    return { group: 'story', claim: claim || 'apply', kind: 'dial', ans: ans, data: { calc: calc }, dial: { places: ['t', 'o'] }, fig: { html: fig }, say: T(say), detect: detect, peek: peek, peekLabel: 'Show me a picture' };
  }
  function reason(say, fig, choices, ans, tags, claim) {
    return { group: 'reason', claim: claim || 'apply', kind: 'choose', choices: choices, ans: ans, fig: { html: fig }, say: T(say), detect: function (i) { return tags[i] ? [tags[i]] : []; } };
  }
  function shop(a, b) { return '<div class="pv-shop"><div>' + a + '</div><div>' + b + '</div></div>'; }
  function ico(e, label, v) { return '<span class="pv-ico">' + e + '</span>' + label + '<b>' + v + '</b>'; }
  // choices for an operation question, keyed by computed values
  function opChoice(list, k, tags, suffix) { return vchoice(list, k, tags, suffix); }
  var tr1 = opChoice([quo([3, 4], [1, 2]), mul([3, 4], [1, 2]), info([3, 4], [1, 2]).wrongWhole], 0, [null, 'div-as-mult', 'rem-wrong-whole'], ' bows');
  var tr2 = opChoice([mul([1, 2], [3, 4]), quo([3, 4], [1, 2]), quo([1, 2], [3, 4])], 1, [null, 'div-as-mult', 'flip-wrong'], ' cup');
  var tr3 = opChoice([quo([3, 5], [3, 4]), mul([3, 5], [3, 4]), quo([3, 4], [3, 5])], 2, [null, 'div-as-mult', 'flip-wrong'], ' kg');

  G23.module({
    id: 'g6-frac-div', title: 'Dividing fractions by fractions', grade: '6', strand: 'The number system', icon: '➗', retainGroups: ['measure', 'partgroup', 'perone', 'common', 'recip'],
    autoFrac: true, // g23/engine.js draws plain fractions (3/4, 1 1/2) stacked; ÷ keeps its sign (no div option)
    claims: {
      'measure': 'Reads a fraction division as "how many groups of the divisor fit in the dividend?" and finds it with bars and a number line in a common unit (3/4 ÷ 1/8 = 6; 2 ÷ 2/3 = 3)',
      'part-group': 'Reads a quotient that is not whole as whole groups and a fraction of a group, measuring the leftover in groups, not wholes (3/4 ÷ 1/2 = 1 1/2)',
      'per-one': 'Solves "how much for one?" divisions with the partitive bar: the amount for part of a container, then the whole (2/3 cup fills 1/2 a jar: 4/3 cups a jar)',
      'common': 'Divides with a common denominator, a/d ÷ c/d = a ÷ c (5/6 ÷ 1/4 = 10/12 ÷ 3/12 = 10 ÷ 3)',
      'reciprocal': 'Divides by multiplying by the reciprocal of the divisor and explains why from the models (÷ 3/4 is ÷ 3, then × 4, so × 4/3)',
      'check': 'Checks a division with multiplication: quotient × divisor = dividend',
      'apply': 'Solves word problems that divide fractions by fractions and chooses between dividing and multiplying (6.NS.1)',
      'flexible': 'Finds the same quotient more than one way: bars and symbols, common denominator and reciprocal, a division and its check'
    },
    misconceptions: {
      'divide-across': { label: 'Divides numerators and denominators wrongly, keeping the common denominator (6/8 ÷ 2/8 = 3/8)', warmup: 'fd-measure' },
      'flip-wrong': { label: 'Flips the wrong fraction, or divides the wrong way round, and gets the reciprocal of the answer (2/3 ÷ 1/4 = 3/8)', foundational: true, warmup: 'fd-perone' },
      'div-makes-smaller': { label: 'Thinks dividing always makes a number smaller (2 ÷ 2/3 must be less than 2)', foundational: true, warmup: 'fd-measure' },
      'rem-wrong-whole': { label: 'Measures the leftover against the whole instead of the divisor (3/4 ÷ 1/2 = 1 1/4)', warmup: 'fd-leftover' },
      'div-as-mult': { label: 'Confuses dividing by a fraction with multiplying by it (3/4 ÷ 1/2 = 3/8, "half of")', foundational: true, warmup: 'fd-measure' }
    },
    probes: {
      'divide-across': { confirm: [0],
        screen: { kind: 'choose', say: T('Quick question. ~ How many pieces of 2/8 fit in 6/8?'), choices: ['3/8', '3'], ans: 1 } },
      'flip-wrong': { confirm: [0],
        screen: { kind: 'choose', say: T('Quick question. ~ How many quarters fit in one half?'), choices: ['1/2', '2'], ans: 1 } },
      'div-makes-smaller': { confirm: [0],
        screen: { kind: 'choose', say: T('Quick question. ~ How many 1/3 m pieces can be cut from 2 m of ribbon?'), choices: ['Fewer than 2', '6'], ans: 1 } },
      'rem-wrong-whole': { confirm: [0], alt: { 2: 'div-as-mult' },
        screen: { kind: 'choose', big: true, say: T('Quick question. ~ Each bottle holds 1/2 L. ~ You have 3/4 L. ~ How many bottles can you fill?'), choices: ['1 1/4', '1 1/2', '3/8'], ans: 1 } },
      'div-as-mult': { confirm: [0],
        screen: { kind: 'choose', say: T('Quick question. ~ What does 3 ÷ 1/2 ask?'), choices: ['What is half of 3?', 'How many halves are in 3?'], ans: 1 } }
    },
    howOptions: ['I measured with the bars', 'I used a common denominator', 'I multiplied by the reciprocal', 'I just knew it'],
    warmups: {
      'fd-measure': { title: 'How many fit?', skill: 'g6-frac-div',
        demo: { tool: 'fshare', cfg: { mode: 'measure', a: 2, b: [2, 3], readout: 'live' } },
        launch: 'Write 2 ÷ 2/3. Ask: "Is the answer more or less than 2? Thumbs up for more." Then ask what the division is asking.',
        steps: ['Read it as a question: how many pieces of 2/3 fit in 2?', 'Cut the 2 wholes into thirds (6 thirds) and lay groups of 2 thirds: 3 groups.', 'Write 2 ÷ 2/3 = 6/3 ÷ 2/3 = 6 ÷ 2 = 3, and check: 3 × 2/3 = 2.'],
        talk: ['Why is the answer bigger than 2?', 'Is 2 ÷ 2/3 the same as 2/3 of 2? What is 2/3 of 2?'],
        listen: 'Listen for "how many fit". Students who say 4/3 have taken 2/3 of 2: multiplying, not dividing.' },
      'fd-leftover': { title: '1 1/4 or 1 1/2?', skill: 'g6-frac-div',
        demo: { tool: 'fshare', cfg: { mode: 'measure', a: [3, 4], b: [1, 2], readout: 'live' } },
        launch: 'Say: "Ribbon bows take 1/2 m each. I have 3/4 m. How many bows?" Take answers: 1 1/4 and 1 1/2 both usually appear.',
        steps: ['Cut into quarters and lay one bow of 1/2 m: 1/4 m is left.', 'Ask: what fraction of a bow is 1/4 m? Show the dashed outline of the next bow: half of it is filled.', 'Write 3/4 ÷ 1/2 = 1 1/2, and check: 1 1/2 × 1/2 = 3/4.'],
        talk: ['1/4 of what? 1/2 of what?', 'Which whole are we counting: metres or bows?'],
        listen: 'Listen for "half a bow". Students who say 1 1/4 are measuring the leftover in metres, not in bows.' },
      'fd-perone': { title: 'How much fills the jar?', skill: 'g6-frac-div',
        demo: { tool: 'fshare', cfg: { mode: 'per', a: [2, 3], b: [3, 4], readout: 'live', item: 'jar', unitWord: 'cups' } },
        launch: 'Say: "2/3 of a cup of rice fills 3/4 of a jar. How much fills the whole jar?" Ask for an estimate first: more or less than 2/3 cup?',
        steps: ['The 2/3 cup is in 3 of the jar\'s 4 parts. Split it into 3: each part holds 2/9 cup.', 'Fill the 4th part: 4 × 2/9 = 8/9 cup.', 'Write 2/3 ÷ 3/4 = 2/3 ÷ 3 × 4 = 2/3 × 4/3 = 8/9. Dividing by 3/4 is multiplying by 4/3.'],
        talk: ['Why do we split into 3 and not 4?', 'What would 3/4 ÷ 2/3 mean? Is it the same question?'],
        listen: 'Listen for "one part, then the whole jar". Students who flip 2/3 instead of 3/4 get 9/8: more than a cup for less than a jar.' }
    },
    fb: {
      right: [S('Yes. ~ That\'s it.'), S('Correct.'), S('Well reasoned.')],
      tryAgain: S('Not quite. ~ Have another look.'),
      onePlace: S('Check one number at a time.'),
      reveal: S('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: S('Not this time. ~ Here is the answer. ~ Next, ~ let\'s look at it together.'),
      showMe: S('Here is one way. ~ Take a look.'),
      slip: S('That looks like a small slip. ~ Here is the answer. ~ Let\'s try another one.'),
      reversed: S('Check which digit goes in each place.'), packOnes: S('Check the ones.'), packTens: S('Check the tens.'),
      checkH: S('Check the hundreds.'), checkT: S('Check the tens.'), checkO: S('Check the ones.'), zeroTens: S('The tens digit is zero.'), zeroOnes: S('The ones digit is zero.'),
      dialHint: S('Not quite. ~ How many groups fit? ~ Picture the bars.'),
      solveHint: S('Not quite. ~ Picture the bars.'),
      'hint_divide-across': S('The answer counts groups. ~ Eighths divided by eighths ~ leaves a number of groups, ~ not eighths.'),
      'hint_flip-wrong': S('Flip the divisor, ~ the second fraction, ~ not the first.'),
      'hint_div-makes-smaller': S('How many fit? ~ Groups smaller than 1, ~ so more of them.'),
      'hint_rem-wrong-whole': S('Measure the leftover in groups, ~ not in wholes.'),
      'hint_div-as-mult': S('Dividing by a fraction asks how many fit. ~ It is not taking a part.'),
      switchAsk: S('Yes. ~ Now show it a different way.'),
      switchAskTool: S('Yes. ~ Now show it with the bars.'),
      switchDifferent: S('That is the same kind of way. ~ Try a different one.'),
      switchLand: S('Use the tool to reach the answer, ~ then check.'),
      switchDone: S('Two different ways, ~ the same answer.'),
      howAsk: S('You did it without the bars. ~ How did you work it out?'),
      howThanks: S('Thanks for explaining your method.'),
      sameWay: S('You already found that way.'), anotherWay: S('Another way. ~ Keep going.'),
      noteTry: S('Try another word.'), notesDone: S('Your notes are complete.'),
      probeThanks: S('Thanks. ~ That helps me understand your thinking.'),
      finished: S('Done. ~ Here is what you showed.'),
      timeUp: S('Time is up for today. ~ Your work is saved. ~ Here is what you showed.'),
      retainIntro: S('Welcome back. ~ Let\'s see what you remember. ~ Just a few questions.')
    },
    parts: [
      /* 1. challenge: 1 1/4 bows or 1 1/2? */
      { key: 'challenge', screens: [
        { kind: 'choose', predict: true, fig: { html: shop(ico('🎀', 'ribbon', '3/4 m'), ico('✂️', 'one bow', '1/2 m')) },
          say: T('Lina sells bows at a market stall in Riyadh. ~ She has 3/4 m of ribbon, ~ and each bow takes 1/2 m. ~ Ji-ho says she can make 1 1/4 bows. ~ Sami says 1 1/2 bows. ~~ Who is right?'),
          choices: ['Ji-ho: 1 1/4 bows', 'Sami: 1 1/2 bows', 'Not sure'], after: T('Let\'s measure it.') },
        { kind: 'talk', fig: measFig([3, 4], [1, 2], true),
          say: T('Lay bows of 1/2 m along the 3/4 m. ~ One whole bow fits. ~ The 1/4 m left is half of a bow. ~ So 3/4 ÷ 1/2 = 1 1/2 bows. ~ The leftover is counted in bows, ~ not in metres: ~ Sami is right.') }
      ] },

      /* 2. explore: how many glasses of 2/3 L in a 2 L jug? */
      { key: 'explore', screens: [
        { kind: 'tool', tool: 'fshare', cfg: measCfg([2, 1], [2, 3], true), example: measEx([2, 1], [2, 3]), goal: done,
          say: T('For AISR sports day, ~ a jug holds 2 L of juice ~ and each glass takes 2/3 L. ~ Cut the litres into pieces that measure 2/3 exactly, ~ then lay glasses along the jug.'),
          goalSay: T('3 glasses. ~ 2 ÷ 2/3 = 6/3 ÷ 2/3 = 6 ÷ 2 = 3. ~ More than 2: ~ each glass is less than a litre.') }
      ] },

      /* 3. discover: how many fit; part of a group; how much for one; does dividing make smaller? */
      { key: 'discover', screens: [
        { kind: 'choose', ev: 'visual', claim: 'measure', big: true, fig: measFig([3, 4], [1, 8], 'hide', { groups: 0 }), say: T('How many pieces of 1/8 fit in 3/4? ~~ 3/4 ÷ 1/8 = ?'),
          choices: ['6', '3/32', '3/8'], ans: only([[6, 1], [3, 32], [3, 8]], 6), hint: T('3/4 is 6 eighths.'), right: T('Yes. ~ 3/4 = 6/8, ~ and 6 eighths hold 6 pieces of 1/8.'),
          note: '3/4 ÷ 1/8 asks how many [eighths|quarters|wholes] fit in 3/4.' },
        { kind: 'choose', ev: 'visual', claim: 'part-group', fig: measFig([3, 4], [1, 2], 'hide'), say: T('3/4 ÷ 1/2. ~ One whole group of 1/2 fits, ~ and 1/4 is left. ~~ What fraction of a group is the 1/4 left?'),
          choices: ['1/2 of a group', '1/4 of a group', '1/3 of a group'], ans: 0, hint: T('Look at the dashed outline: ~ how much of that group is filled?'), right: T('Yes. ~ 1/4 is half of a 1/2 group, ~ so 3/4 ÷ 1/2 = 1 1/2.'),
          note: 'The leftover is a fraction of the [divisor|whole|dividend].' },
        { kind: 'choose', ev: 'visual', claim: 'per-one', big: true, fig: perFig([2, 3], [1, 2], 'hide'), say: T('2/3 cup of rice fills 1/2 of a jar. ~~ How much rice fills the whole jar?'),
          choices: ['4/3 cups', '1/3 cup', '3/4 cup'], ans: only([[4, 3], [1, 3], [3, 4]], 4 / 3), hint: T('Half a jar holds 2/3 cup. ~ The jar is 2 halves.'), right: T('Yes. ~ 2 × 2/3 = 4/3 cups. ~ That is 2/3 ÷ 1/2.'),
          note: 'If 1/2 a jar holds 2/3 cup, the whole jar holds [2 × 2/3|2/3 ÷ 2|1/2 × 2/3] cups.' },
        { kind: 'choose', ev: 'visual', claim: 'measure', fig: measFig([2, 1], [2, 3], false), say: T('Always, sometimes or never? ~ Dividing gives an answer smaller than the number you started with. ~ Think of 2 ÷ 2/3.'),
          choices: ['Always', 'Sometimes', 'Never'], ans: 1, hint: T('How many groups of 2/3 fit in 2?'), right: T('Sometimes. ~ 2 ÷ 2/3 = 3, ~ which is bigger than 2. ~ Dividing by a number less than 1 ~ gives a bigger answer.'),
          note: 'Dividing by a fraction less than 1 gives an answer [bigger|smaller|the same] than the number you started with.' }
      ] },

      /* 4. notes: words, measuring with a common unit, the partitive bar, the reciprocal, the check */
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'talk', ev: null, fig: { html: '<div class="pv-shop"><div><b>dividend</b><small>المقسوم · 3/4</small></div><div><b>divisor</b><small>المقسوم عليه · 1/2</small></div><div><b>quotient</b><small>ناتج القسمة · 1 1/2</small></div><div><b>reciprocal</b><small>المقلوب · 1/2 → 2/1</small></div></div>' },
          say: T('In 3/4 ÷ 1/2 = 1 1/2, ~ 3/4 is the dividend, ~ 1/2 is the divisor ~ and 1 1/2 is the quotient. ~ Flip a fraction to get its reciprocal: ~ the reciprocal of 1/2 is 2/1, ~ which is 2.'),
          note: 'In 3/4 ÷ 1/2, the divisor is [1/2|3/4|1 1/2].' },
        { kind: 'tool', claim: 'common', tool: 'fshare', cfg: measCfg([5, 6], [1, 3], true), check: done, example: measEx([5, 6], [1, 3]),
          diag: function (st) { return st && !st.fits ? T('Sixths measure both 5/6 and 1/3.') : T('Lay groups of 1/3 until 5/6 is covered.'); }, say: T('A recipe uses 5/6 cup of flour. ~ A scoop holds 1/3 cup. ~ How many scoops?'),
          done: T('5/6 ÷ 1/3 = 5/6 ÷ 2/6 = 5 ÷ 2 = 2 1/2 scoops.'),
          note: '5/6 ÷ 1/3 = 5/6 ÷ 2/6 = [5 ÷ 2|5 ÷ 6|2 ÷ 5].' },
        { kind: 'tool', claim: 'per-one', tool: 'fshare', cfg: perCfg([3, 4], [3, 5], true, 'jug', 'litres'), check: done, example: { split: 3, fill: 5 },
          diag: function (st) { return st && !st.splitOk ? T('The 3/4 L fills 3 parts: ~ split it into 3.') : T('Fill all 5 parts.'); }, say: T('3/4 L of juice fills 3/5 of a jug. ~ Split the 3/4 L into the 3 parts it fills, ~ then fill the jug.'),
          done: T('One part holds 1/4 L, ~ so the jug holds 5/4 L, ~ which is 1 1/4 L. ~ 3/4 ÷ 3/5 = 5/4.'),
          note: 'To divide by 3/5: split into 3, then fill [5|3|8] parts.' },
        { kind: 'talk', fig: eqFig('3/4 ÷ 3/5 = 3/4 ÷ 3 × 5 = 3/4 × 5/3 = 5/4'),
          say: T('The jug showed it: ~ dividing by 3/5 ~ was dividing by 3, ~ then multiplying by 5. ~ That is multiplying by 5/3, ~ the reciprocal of 3/5. ~ So flip the divisor and multiply: ~ 3/4 × 5/3 = 15/12 = 5/4.'),
          note: 'Dividing by a fraction is the same as multiplying by its [reciprocal|double|half].' },
        { kind: 'choose', claim: 'check', fig: eqFig('3/4 ÷ 1/2 = 1 1/2'), say: T('Which multiplication checks 3/4 ÷ 1/2 = 1 1/2?'),
          choices: ['1 1/2 × 1/2 = 3/4', '3/4 × 1/2 = 3/8', '1 1/2 × 3/4 = 1 1/8'], ans: 0, hint: T('Groups × the size of a group ~ = the amount you started with.'), right: T('Yes. ~ 1 1/2 groups of 1/2 make 3/4.'),
          note: 'Check a division: quotient × [divisor|dividend|quotient] = dividend.' },
        { kind: 'mynotes', ev: null, say: T('Now complete your notes. ~ Tap the missing word in each one.') }
      ] },

      /* 5. guided: model, method, a mistake to explain */
      { key: 'guided', groups: ['model', 'method', 'mistake'], bank: [
        { group: 'model', dim: 'procedure', claim: 'measure', screens: [
          { kind: 'tool', ev: 'guided', tool: 'fshare', cfg: measCfg([3, 4], [3, 8], true), check: done, example: measEx([3, 4], [3, 8]),
            diag: function (st) { return st && !st.fits ? T('Eighths measure both.') : T('Lay groups of 3/8.'); }, say: T('A café in Lisbon has 3/4 L of milk. ~ Each drink needs 3/8 L. ~ Measure the drinks.') },
          { kind: 'dial', ev: 'guided', fig: measFig([3, 4], [3, 8], 'hide'), ans: 2, data: { calc: [6, '÷', 3] }, dial: { places: ['t', 'o'] }, say: T('3/4 ÷ 3/8 = ?'), done: T('2 drinks. ~ Check: 2 × 3/8 = 6/8 = 3/4.') }
        ] },
        { group: 'model', dim: 'procedure', claim: 'per-one', screens: [
          { kind: 'tool', ev: 'guided', tool: 'fshare', cfg: perCfg([1, 2], [2, 3], true, 'jar', 'cups'), check: done, example: { split: 2, fill: 3 },
            diag: function (st) { return st && !st.splitOk ? T('Split the 1/2 cup into 2.') : T('Fill all 3 parts.'); }, say: T('Kwame pours 1/2 cup of lentils ~ and fills 2/3 of a jar. ~ Split, then fill the jar.') },
          { kind: 'choose', ev: 'guided', big: true, fig: perFig([1, 2], [2, 3], 'hide'), say: T('So 1/2 ÷ 2/3 = ?'), choices: ['3/4 cup', '1/3 cup', '4/3 cups'], ans: only([[3, 4], [1, 3], [4, 3]], 0.75),
            hint: T('Each part holds 1/4 cup.'), right: T('3 × 1/4 = 3/4 cup.') }
        ] },
        { group: 'method', dim: 'procedure', claim: 'common', screens: [
          { kind: 'choose', ev: 'guided', big: true, fig: eqFig('5/6 ÷ 1/4'), say: T('5/6 ÷ 1/4. ~ Rename both in twelfths.'), choices: ['10/12 ÷ 3/12', '5/12 ÷ 1/12', '10/12 ÷ 1/12'], ans: 0,
            hint: T('5/6 = ?/12 ~ and 1/4 = ?/12.'), right: T('Yes. ~ 10 twelfths ÷ 3 twelfths.') },
          { kind: 'dial', ev: 'guided', fig: eqFig('10/12 ÷ 3/12 = 10 ÷ 3 = ? 1/3'), ans: 3, data: { calc: [9, '÷', 3] }, dial: { places: ['t', 'o'] }, say: T('10 ÷ 3 = ? 1/3'), done: T('3 1/3. ~ 5/6 ÷ 1/4 = 3 1/3.') }
        ] },
        { group: 'method', dim: 'procedure', claim: 'reciprocal', screens: [
          { kind: 'dial', ev: 'guided', fig: eqFig('2/3 ÷ 4/5 = 2/3 × ?/4'), ans: 5, data: { calc: [5, '×', 1] }, dial: { places: ['t', 'o'] }, say: T('Dividing by 4/5 is ÷ 4, then × 5. ~ 2/3 ÷ 4/5 = 2/3 × ?/4'), done: T('× 5/4, ~ the reciprocal of 4/5.') },
          { kind: 'choose', ev: 'guided', big: true, fig: eqFig('2/3 × 5/4 = ?'), say: T('2/3 × 5/4 = ?'), choices: ['5/6', '8/15', '6/5'], ans: only([[5, 6], [8, 15], [6, 5]], 5 / 6),
            hint: T('Multiply the numerators, ~ multiply the denominators, ~ then simplify.'), right: T('10/12 = 5/6. ~ Check: 5/6 × 4/5 = 20/30 = 2/3.') }
        ] },
        { group: 'mistake', dim: 'concept', claim: 'part-group', screens: [
          { kind: 'choose', ev: 'guided', fig: measFig([3, 4], [1, 2], false), say: T('Mateo says 3/4 ÷ 1/2 = 1 1/4, ~ because 1/4 is left over. ~~ Is that right?'), choices: ['Yes', 'No: the 1/4 left is half a group'], ans: 1,
            hint: T('Is the leftover measured in wholes or in groups?'), right: T('Right. ~ 1/4 is half of a 1/2 group.') },
          { kind: 'choose', ev: 'guided', big: true, fig: measFig([3, 4], [1, 2], 'hide'), say: T('So 3/4 ÷ 1/2 = ?'), choices: ['1 1/2', '1 1/4', '3/8'], ans: only([[3, 2], [5, 4], [3, 8]], 1.5),
            hint: T('One group, and half of another.'), right: T('1 1/2. ~ Check: 1 1/2 × 1/2 = 3/4.') }
        ] },
        { group: 'mistake', dim: 'concept', claim: 'reciprocal', screens: [
          { kind: 'choose', ev: 'guided', fig: eqFig('2/3 ÷ 1/4 = 3/2 × 1/4 = 3/8'), say: T('Aisha works out 2/3 ÷ 1/4 ~ as 3/2 × 1/4 = 3/8. ~~ What went wrong?'), choices: ['She flipped the wrong fraction', 'Nothing: 3/8 is right', 'She should have added'], ans: 0,
            hint: T('Which fraction is the divisor?'), right: T('Right. ~ Flip the divisor, ~ 1/4, ~ not 2/3.') },
          { kind: 'choose', ev: 'guided', big: true, fig: measFig([2, 3], [1, 4], 'hide'), say: T('How many quarters fit in 2/3? ~ 2/3 ÷ 1/4 = ?'), choices: ['2 2/3', '3/8', '1/6'], ans: only([[8, 3], [3, 8], [1, 6]], 8 / 3),
            hint: T('2/3 × 4/1.'), right: T('8/3 = 2 2/3. ~ More than 2 quarters fit in 2/3, ~ so 3/8 could never be right.') }
        ] }
      ] },

      /* 6. on my own: six kinds; a miss brings a follow-up, a lesson and a fresh try */
      { key: 'own', ev: 'independent', adaptive: true, groups: ['measure', 'partgroup', 'perone', 'common', 'recip', 'twoways'], bank: [
        measNum([3, 4], [1, 8]), measChoice([6, 8], [2, 8], 1), measNum([2, 1], [2, 5]), measCompare([3, 2], [3, 4]), measTool([3, 2], [3, 8]), measChoice([9, 10], [3, 10], 2), measNum([4, 5], [2, 5], true), microMeasure(),
        pgChoice([3, 4], [1, 2], 0), pgChoice([5, 6], [1, 3], 1), pgWhole([7, 8], [1, 4]), pgPart([2, 3], [1, 4], 2), pgChoice([5, 4], [1, 2], 2), measTool([5, 4], [1, 2], true, 'partgroup', 'part-group'), microPart(),
        perChoice([2, 3], [1, 2], 'jar', 0), perDial([2, 3], [3, 4], 'jar'), perChoice([3, 4], [3, 5], 'jug', 1), perDial([1, 2], [2, 3], 'jug'), perOne([3, 4], [3, 5], 2), perChoice([3, 5], [3, 4], 'tin', 2), perTool([3, 5], [3, 4], true, 'jug'), microPer(),
        comRename([2, 3], [1, 4], 0), comNum([3, 4], [2, 3]), comChoice([4, 5], [3, 10], 1), comChoice([3, 4], [1, 6], 2), comNum([5, 6], [1, 4]), comRename([5, 6], [3, 8], 1), measTool([2, 3], [2, 9], true, 'common', 'common'), microCommon(),
        recipWhich([2, 3], [3, 4], 0), recipNum([5, 6], [2, 3]), recipResult([2, 3], [1, 4], 1), recipCheck([3, 4], [1, 2], 2), recipWhy([3, 4], 1), recipResult([3, 5], [9, 10], 2), recipNum([7, 8], [3, 4]), perTool([2, 3], [2, 5], true, 'jar', 'recip', 'reciprocal'), microRecip(),
        flexToolSym([3, 4], [1, 6]), flexComRecip([5, 6], [5, 12]), flexDivCheck([3, 4], [3, 8]), flexPerRecip([3, 5], [3, 4]),
        flexSupport(), microTwoWays()
      ] },

      /* 7. transfer: word problems in new settings, and choosing the operation */
      { key: 'transfer', ev: 'transfer', groups: ['story', 'reason'], bank: [
        story('The running track at AISR is 2/5 km round. ~ Omar runs 2 km. ~ How many laps is that?',
          shop(ico('🏃', 'run', '2 km'), ico('🏟️', 'one lap', '2/5 km')), 5, [10, '÷', 2], function (v) { return v < 2 ? ['div-makes-smaller'] : ['slip']; }, measFig([2, 1], [2, 5], 'plain'), 'measure'),
        story('A baker in Nairobi has 3/4 kg of sugar. ~ Each cake needs 1/8 kg. ~ How many cakes can be made?',
          shop(ico('🍚', 'sugar', '3/4 kg'), ico('🎂', 'each cake', '1/8 kg')), 6, [24, '÷', 4], function (v) { return v === 0 ? ['div-makes-smaller'] : ['slip']; }, measFig([3, 4], [1, 8], 'plain'), 'measure'),
        story('Mei is planting in a garden in Seoul. ~ 3/4 of a bag of soil fills 3/8 of a planter box. ~ How many bags fill the whole box? ~~ ? bags',
          shop(ico('🪴', 'soil', '3/4 bag'), ico('📦', 'fills', '3/8 of a box')), 2, [3 * 8, '÷', 4 * 3], function (v) { return v === 0 ? ['flip-wrong'] : ['slip']; }, null, 'per-one'),
        reason('Lina has 3/4 m of ribbon. ~ Each bow takes 1/2 m. ~~ How many bows can she make?', shop(ico('🎀', 'ribbon', '3/4 m'), ico('✂️', 'one bow', '1/2 m')), tr1.choices, tr1.ans,
          (function () { var t = {}; [0, 1, 2].forEach(function (i) { var d = tr1.detect(i); if (d.length) t[i] = d[0]; }); return t; })(), 'part-group'),
        reason('A recipe needs 3/4 cup of milk. ~ Tomás makes half of the recipe. ~~ How much milk does Tomás need?', shop(ico('🥛', 'recipe', '3/4 cup'), ico('½', 'make', 'half')), tr2.choices, tr2.ans,
          (function () { var t = {}; [0, 1, 2].forEach(function (i) { var d = tr2.detect(i); if (d.length) t[i] = d[0]; }); return t; })(), 'apply'),
        reason('3/5 kg of paint covers 3/4 of a wall. ~~ How much paint covers the whole wall?', shop(ico('🎨', 'paint', '3/5 kg'), ico('🧱', 'covers', '3/4 of a wall')), tr3.choices, tr3.ans,
          (function () { var t = {}; [0, 1, 2].forEach(function (i) { var d = tr3.detect(i); if (d.length) t[i] = d[0]; }); return t; })(), 'per-one')
      ] }
    ]
  });
})();
