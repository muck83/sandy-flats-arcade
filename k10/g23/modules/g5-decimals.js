/* Module: Decimals: place value, comparing and rounding (g5-decimals, Grade 5, 5.NBT.1, 5.NBT.3 and 5.NBT.4). Follows the
   section "Grade 5: Decimal place value" of curriculum/k10/MANIPULATIVES-RESEARCH.md and builds on g4-frac-equiv (tenths
   and hundredths as fractions) and pv-compare (comparing whole numbers place by place).
   Key idea: a decimal is one number, not two whole numbers either side of a dot. The digits after the point count tenths,
   hundredths and thousandths of one whole, and every place is worth ten times the place to its right.
   Representations, in this order: the decimal grid (new tool g23/decgrid.js: one whole is a 10 × 10 square, a column is a
   tenth, a cell a hundredth, and a zoom opens one hundredth cut into ten strips for thousandths; the grid fills in reading
   order and writes the decimal, its place names and its expanded form live), the number line under it that zooms to the
   interval of the finest place, then symbols (standard, word and expanded form; >, =, <; rounding). Rounding is always
   done by position on a zoomed line with the halfway mark (the tool's 'round' mode), never as a digit rule. Base-ten
   blocks re-scaled (the flat as 1) are left to the teacher: the grid is the drawn flat, and switching units on screen
   was judged more confusing than helpful (the research names that breaking point).
   The detective separates the research's tags: longer-larger (0.45 > 0.5), shorter-larger (0.3 > 0.35),
   decimal-as-whole (0.09 + 0.01 = 0.010; 2.96 → 2.10), place-shift (six hundredths written 0.6), trailing-zero
   (0.50 > 0.5), oneths (the first place after the point called "oneths"), round-truncate (4.67 → 4.6) and round-place
   (rounding to the wrong place, or in a chain).
   Contexts: bottles of laban and water, Sports Day long jumps and race times at AISR, rain in Riyadh, prices in riyals;
   a train in Tokyo, a marathon in Nairobi, parcels in Dubai and weather in London for transfer. Wording is our own.
   Every answer is computed from its numbers and re-derived by g23/tools/validate.js. */
(function () {
  var S = G23.S;
  var shop = G23FracKit.shop, flexScr = G23FracKit.flexScr, cyc = G23FracKit.cyc;
  var ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function w99(n) { return n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : ''); }
  function w999(n) { var h = Math.floor(n / 100), r = n % 100; if (!n) return 'zero'; return (h ? ONES[h] + ' hundred' + (r ? ' ' : '') : '') + (r ? w99(r) : ''); }

  /* ---------- numbers: a decimal is { s: '0.45', m: 450 (thousandths), dp: 2 } ---------- */
  function N(s) { var p = String(s).split('.'), f = p[1] || ''; if (f.length > 3) throw new Error('g5-decimals: more than 3 places in ' + s); return { s: String(s), m: +p[0] * 1000 + +((f + '000').slice(0, 3)), dp: f.length }; }
  function fmt(m, dp) { var w = Math.floor(m / 1000), f = m % 1000; if (dp == null) dp = f % 10 ? 3 : f % 100 ? 2 : f ? 1 : 0; return dp ? w + '.' + ('00' + f).slice(-3).slice(0, dp) : String(w); }
  function words(m, dp) {
    var w = Math.floor(m / 1000), f = m % 1000; if (dp == null) dp = f % 10 ? 3 : f % 100 ? 2 : f ? 1 : 0;
    if (!dp) return w999(w);
    var num = Math.round(f / Math.pow(10, 3 - dp)), fw = w999(num) + ' ' + ['', 'tenth', 'hundredth', 'thousandth'][dp] + (num === 1 ? '' : 's');
    return w ? w999(w) + ' and ' + fw : fw;
  }
  function dig(m) { return { o: Math.floor(m / 1000), t: Math.floor(m / 100) % 10, h: Math.floor(m / 10) % 10, k: m % 10 }; }
  // the number on the dials: 0.45 with 2 places is 45 (the dials read Ones, Tenths, Hundredths)
  function sc(m, dp) { var q = Math.pow(10, 3 - dp); if (m % q) throw new Error('g5-decimals: ' + m + ' needs more than ' + dp + ' places'); return m / q; }
  function calcOf(m, dp) { var d = dig(m), list = [d.o], ds = [d.t, d.h, d.k]; for (var i = 0; i < dp; i++) list.push('×', 10, '+', ds[i]); return list; }
  var LAB = { t: 'Tens', o: 'Ones', d1: 'Tenths', d2: 'Hundredths', d3: 'Thousandths' };
  function dialOf(dp, m) { var p = ['o', 'd1', 'd2', 'd3'].slice(0, dp + 1); if (m >= 10000) p.unshift('t'); return { places: p, labels: LAB }; }
  var UNIT = { one: 1000, tenth: 100, hundredth: 10 }, DPT = { one: 0, tenth: 1, hundredth: 2 }, TOW = { one: 'whole number', tenth: 'tenth', hundredth: 'hundredth' };
  function rq(x, to) { return eqFig(x.s + ' → ? <span style="font-size:.5em;font-weight:800">nearest ' + TOW[to] + '</span>'); }
  function roundM(m, to) { var u = UNIT[to], lo = Math.floor(m / u) * u; if (lo === m) throw new Error('g5-decimals: ' + m + ' is already a ' + to); return m - lo >= u / 2 ? lo + u : lo; }
  // the spoken form: decimals in words ("0.45" -> "forty-five hundredths"), symbols and units in words
  function spoken(cap) {
    return cap.replace(/(\d+)\.(\d+)/g, function (x, w, f) { return /^0+$/.test(f) ? w999(+w) + ' point ' + f.replace(/0/g, 'zero ').trim() : words(N(w + '.' + f).m, f.length); })
      .replace(/ s\b/g, ' seconds').replace(/ mm\b/g, ' millimetres').replace(/ kg\b/g, ' kilograms').replace(/ km\b/g, ' kilometres').replace(/ m\b/g, ' metres').replace(/ L\b/g, ' litres').replace(/ SAR\b/g, ' riyals')
      .replace(/ > /g, ' is greater than ').replace(/ < /g, ' is less than ').replace(/ = /g, ' equals ').replace(/ \+ /g, ' plus ').replace(/ × /g, ' times ').replace(/ → /g, ' becomes ')
      .replace(/AISR/g, 'A I S R').replace(/laban/g, 'LAH-ban').replace(/\d+/g, function (n) { return +n < 1000 ? w999(+n) : n; }).replace(/ {2,}/g, ' ').trim();
  }
  function T(cap, sp) { var s = sp || spoken(cap); return s === cap ? S(cap) : S(cap, s); }

  /* ---------- pictures ---------- */
  function gfig(x, more) { return { tool: 'decgrid', cfg: Object.assign({ value: x.m / 1000, dps: [x.dp] }, more || {}) }; }
  function g2(a, b, more) { return { tool: 'decgrid', cfg: Object.assign({ values: [a.m / 1000, b.m / 1000], dps: [a.dp, b.dp] }, more || {}) }; }
  function rfig(x, to, more) { return { tool: 'decgrid', cfg: Object.assign({ mode: 'round', value: x.m / 1000, to: to }, more || {}) }; }
  function eqFig(html) { return { html: '<div class="g23-eq">' + html + '</div>' }; }
  function chart(x) { // a place-value chart with the ones in the middle
    var d = dig(x.m), cells = [['Tens', Math.floor(d.o / 10) || ''], ['Ones', d.o % 10], ['Tenths', x.dp >= 1 ? d.t : ''], ['Hundredths', x.dp >= 2 ? d.h : ''], ['Thousandths', x.dp >= 3 ? d.k : '']];
    return { html: '<div class="pv-shop" style="font-size:16px">' + cells.map(function (c, i) { return '<div' + (i === 1 ? ' style="border-color:#254761"' : '') + '><b>' + c[1] + (i === 1 ? '.' : '') + '</b><small>' + c[0] + '</small></div>'; }).join('') + '</div>' };
  }
  // a choice list from [{ t, tag }] (the first is right), rotated by k
  function rot(list, k) { var c = cyc(list, k); return { choices: c.choices.map(function (o) { return o.t; }), ans: c.ans, detect: function (i) { var o = c.choices[i]; return !o || i === c.ans ? [] : [o.tag || 'slip']; } }; }
  // the same decimal with a place-holding zero dropped (2.07 -> 2.7, 0.045 -> 0.45), or null
  function dropZero(x) { var p = x.s.split('.'); if (!p[1] || !/0[1-9]/.test(p[1])) return null; var f = p[1].replace(/0(?=[1-9])/, ''); return N(p[0] + '.' + f); }

  /* ---------- read and build ---------- */
  function readDial(s, support) {
    var x = N(s), dz = dropZero(x), alt = dz && dz.dp <= x.dp ? sc(dz.m, x.dp) : null;
    var it = { group: 'read', dim: 'procedure', claim: 'read-grid', kind: 'dial', ans: sc(x.m, x.dp), data: { calc: calcOf(x.m, x.dp) }, dial: dialOf(x.dp, x.m),
      fig: gfig(x, { label: false, line: false }), say: T('What decimal does the grid show? ~ A column is a tenth, ~ a cell is a hundredth.'),
      detect: function (v) { return v === alt ? ['place-shift'] : ['slip']; }, peek: gfig(x, { label: false }), peekLabel: 'Show me on a number line' };
    if (support) { it.support = true; it.fig = gfig(x, { label: false }); it.say = T('Count the full columns: ~ tenths. ~ Then the extra cells: ~ hundredths. ~ What decimal is it?'); delete it.peek; }
    return it;
  }
  function buildItem(s, opts) {
    opts = opts || {}; var x = N(s), dz = dropZero(x);
    var it = { group: 'read', dim: 'procedure', claim: 'read-grid', kind: 'tool', tool: 'decgrid', cfg: { places: x.dp === 3 ? 3 : 2, ones: x.m >= 1000 ? Math.floor(x.m / 1000) + 1 : 0, readout: opts.support ? 'live' : 'hidden' },
      check: function (st) { return !!st && st.milli === x.m; }, example: { milli: x.m },
      detect: function (st) { return st && dz && st.milli === dz.m ? ['place-shift'] : ['slip']; },
      diag: function (st) { return st && dz && st.milli === dz.m ? T('Look at the place of each digit. ~ ' + x.s + ' has a zero holding a place.') : T('Tenths are columns, ~ hundredths are cells' + (x.dp === 3 ? ', ~ thousandths are strips in the zoom.' : '.')); },
      say: T('Build ' + x.s + ' on the grid.' + (x.dp === 3 ? ' ~ Zoom into a hundredth for the thousandths.' : '')) };
    if (opts.support) { it.support = true; it.say = T('Build ' + x.s + '. ~ Watch the number change as you go.'); }
    return it;
  }
  function microPlace() {
    return { group: 'read', dim: 'concept', support: true, micro: true, microFor: ['place-shift'], screens: [
      { kind: 'talk', fig: g2(N('0.6'), N('0.06'), { names: ['six tenths', 'six hundredths'] }), say: T('Six tenths is 6 whole columns: ~ 0.6. ~ Six hundredths is only 6 cells: ~ 0.06. ~ The zero holds the tenths place, ~ so the 6 lands in the hundredths.') },
      buildItem('0.06', { support: true })
    ] };
  }

  /* ---------- standard, word and expanded form ---------- */
  function formChoice(s, wrong, k, support) {
    var x = N(s), r = rot([{ t: x.s }].concat(wrong.map(function (w) { return { t: w[0], tag: w[1] }; })), k);
    var it = { group: 'forms', dim: 'procedure', claim: 'forms', kind: 'choose', big: true, choices: r.choices, ans: r.ans, detect: r.detect,
      fig: eqFig('<span style="font-size:22px">' + words(x.m, x.dp) + '</span>'), say: T('Which number is ' + words(x.m, x.dp) + '?', 'Which number is ' + words(x.m, x.dp) + '?'),
      peek: chart(x), peekLabel: 'Show me a place-value chart' };
    if (support) { it.support = true; it.fig = chart(x); delete it.peek; it.say = T('The chart shows ' + words(x.m, x.dp) + '. ~ Which number is it?', 'The chart shows ' + words(x.m, x.dp) + '. Which number is it?'); }
    return it;
  }
  function expandDial(s) {
    var x = N(s), d = dig(x.m), parts = [], dz = dropZero(x), alt = dz ? sc(dz.m, x.dp) : null;
    if (d.o) parts.push(String(d.o)); if (d.t) parts.push('0.' + d.t); if (d.h && x.dp >= 2) parts.push('0.0' + d.h); if (d.k && x.dp >= 3) parts.push('0.00' + d.k);
    return { group: 'forms', dim: 'procedure', claim: 'forms', kind: 'dial', ans: sc(x.m, x.dp), data: { calc: calcOf(x.m, x.dp) }, dial: dialOf(x.dp, x.m),
      fig: eqFig(parts.join(' + ') + ' = ?'), say: T('Write it as one number: ~ ' + parts.join(' + ') + ' = ?'),
      detect: function (v) { return v === alt ? ['place-shift'] : ['slip']; }, peek: chart(x), peekLabel: 'Show me a place-value chart' };
  }
  var PL = ['tenths', 'hundredths', 'thousandths'];
  function placeChoice(s, at, k) { // what is the digit at place `at` (0 tenths, 1 hundredths, 2 thousandths) worth?
    var x = N(s), dg = +x.s.split('.')[1][at], other = at === 0 ? 1 : at - 1;
    var r = rot([{ t: dg + ' ' + PL[at] }, { t: dg + ' ' + PL[other], tag: 'place-shift' }, { t: dg + ' ' + (at === 0 ? 'oneths' : at === 1 ? 'tens' : 'ones'), tag: at === 0 ? 'oneths' : 'place-shift' }], k);
    return { group: 'forms', dim: 'concept', claim: 'forms', kind: 'choose', choices: r.choices, ans: r.ans, detect: r.detect, fig: eqFig('<span style="font-size:30px">' + x.s + '</span>'),
      say: T('In ' + x.s + ', ~ what is the ' + dg + ' worth?'), peek: chart(x), peekLabel: 'Show me a place-value chart' };
  }
  function microOneths() {
    return { group: 'forms', dim: 'concept', support: true, micro: true, microFor: ['oneths'], screens: [
      { kind: 'talk', fig: chart(N('23.45')), say: T('The ones place is the middle. ~ Tens on one side, ~ tenths on the other. ~ Hundreds and hundredths. ~ There is no oneths place: ~ the point just marks where the ones end.') },
      { kind: 'choose', fig: chart(N('0.7')), say: T('What is the 7 in 0.7 worth?'), choices: ['7 tenths', '7 oneths', '7 tens'], ans: 0, hint: T('The first place after the point is tenths.'), right: T('Yes: ~ 7 tenths, ~ 7/10.') }
    ] };
  }

  /* ---------- ten times: each place is worth ten times the place to its right ---------- */
  function hundDial(s) { // how many hundredths in 0.4?
    var x = N(s), n = x.m / 10;
    return { group: 'tentimes', dim: 'concept', claim: 'ten-times', kind: 'dial', ans: n, data: { calc: [dig(x.m).t, '×', 10, '+', dig(x.m).h] }, dial: { places: ['t', 'o'] },
      fig: eqFig(x.s + ' = ? hundredths'), say: T(x.s + ' is how many hundredths?'),
      detect: function (v) { return v === dig(x.m).t && n !== v ? ['place-shift'] : ['slip']; }, peek: gfig(x, { line: false }), peekLabel: 'Show me the grid' };
  }
  function tenTimesChoice(s, k) { // which number is 10 times 0.03?
    var x = N(s), big = fmt(x.m * 10), r = rot([{ t: big }, { t: fmt(x.m / 10, Math.min(3, x.dp + 1)), tag: 'place-shift' }, { t: x.s + '0', tag: 'decimal-as-whole' }], k);
    if (x.m % 10 && x.dp === 3) throw new Error('g5-decimals: no tenth of ' + s);
    return { group: 'tentimes', dim: 'concept', claim: 'ten-times', kind: 'choose', big: true, choices: r.choices, ans: r.ans, detect: r.detect, fig: eqFig('10 × ' + x.s + ' = ?'),
      say: T('Which number is 10 times ' + x.s + '?'), peek: g2(x, N(big), { line: false }), peekLabel: 'Show me the grids' };
  }
  function nextChoice(s, step, naive, slip, k) { // 0.09 + 0.01 = ? (naive: the digits after the point counted as a whole number)
    var x = N(s), st = N(step), sum = x.m + st.m, r = rot([{ t: fmt(sum) }, { t: naive, tag: 'decimal-as-whole' }, { t: slip, tag: 'slip' }], k);
    if (N(naive).m === sum || N(slip).m === sum) throw new Error('g5-decimals: a wrong choice equals ' + fmt(sum));
    return { group: 'tentimes', dim: 'concept', claim: 'ten-times', kind: 'choose', big: true, choices: r.choices, ans: r.ans, detect: r.detect, fig: eqFig(x.s + ' + ' + st.s + ' = ?'),
      say: T(x.s + ' + ' + st.s + ' = ?'), peek: gfig(x, { line: false }), peekLabel: 'Show me the grid' };
  }
  function regroupTool(s, support) { // add one hundredth to 0.x9 on the grid
    var x = N(s), want = x.m + 10;
    var it = { group: 'tentimes', dim: 'procedure', claim: 'ten-times', kind: 'tool', tool: 'decgrid', cfg: { places: 2, value: x.m / 1000, ones: 1, lockPlaces: ['one'], readout: support ? 'live' : 'hidden' },
      check: function (st) { return !!st && st.milli === want; }, example: { milli: want },
      diag: function () { return T('Add exactly one hundredth: ~ one more cell.'); },
      say: T('The grid shows ' + x.s + '. ~ Add one more hundredth.'), done: T('10 hundredths make 1 tenth: ~ ' + x.s + ' + 0.01 = ' + fmt(want) + '.') };
    if (support) { it.support = true; it.say = T('Press + on Hundredths once. ~ Watch the column fill and become a tenth.'); }
    return it;
  }
  function microRegroup() {
    return { group: 'tentimes', dim: 'concept', support: true, micro: true, microFor: ['decimal-as-whole'], screens: [
      { kind: 'talk', fig: gfig(N('0.10'), {}), say: T('9 hundredths and 1 more make 10 hundredths: ~ a full column. ~ That is 1 tenth, ~ 0.1. ~ Not 0.010: ~ the digits after the point are not a separate whole number.') },
      regroupTool('0.19', true)
    ] };
  }

  /* ---------- comparing ---------- */
  var CMP = ['&gt;', '&lt;', '='];
  function cmpRule(a, b) { // the answers the whole-number rule and the shorter-is-larger rule would give
    var t = a.m === b.m ? 2 : a.m > b.m ? 0 : 1, fa = a.s.split('.')[1] || '', fb = b.s.split('.')[1] || '', wa = Math.floor(a.m / 1000), wb = Math.floor(b.m / 1000);
    var wr = wa !== wb ? t : +fa === +fb ? 2 : +fa > +fb ? 0 : 1, sr = wa !== wb || fa.length === fb.length ? null : fa.length < fb.length ? 0 : 1;
    return { t: t, wr: wr, sr: sr };
  }
  function cmpDetect(a, b) {
    var r = cmpRule(a, b);
    return function (i) { if (i === r.t) return []; if (r.t === 2) return ['trailing-zero']; if (i === 2 && r.wr === 2) return ['place-shift']; if (i === r.wr) return ['longer-larger']; if (i === r.sr) return ['shorter-larger']; return ['slip']; };
  }
  function cmpItem(sa, sb, support, group) {
    var a = N(sa), b = N(sb), r = cmpRule(a, b);
    var it = { group: group || 'compare', dim: 'procedure', claim: r.t === 2 ? 'equivalent' : 'compare', kind: 'choose', big: true, choices: CMP.slice(), ans: r.t, data: { aVal: a.m, bVal: b.m },
      fig: eqFig(a.s + ' <span class="g23-qm">?</span> ' + b.s), say: T('Compare: ~ ' + a.s + ' ~ and ~ ' + b.s + '. ~ Choose the sign.'),
      detect: cmpDetect(a, b), peek: g2(a, b), peekLabel: 'Show me the grids' };
    if (support) { it.support = true; it.fig = g2(a, b); delete it.peek; it.say = T('Look at the grids and the line. ~ Compare ' + a.s + ' and ' + b.s + '.'); }
    return it;
  }
  function biggestChoice(list, k) { // which is greatest?
    var xs = list.map(N), best = xs.reduce(function (p, q) { return q.m > p.m ? q : p; }), longest = xs.reduce(function (p, q) { return q.dp > p.dp ? q : p; }), shortest = xs.reduce(function (p, q) { return q.dp < p.dp ? q : p; });
    var opts = [{ t: best.s }]; xs.forEach(function (x) { if (x !== best) opts.push({ t: x.s, tag: x === longest ? 'longer-larger' : x === shortest ? 'shorter-larger' : 'slip' }); });
    var r = rot(opts, k);
    return { group: 'compare', dim: 'procedure', claim: 'compare', kind: 'choose', big: true, choices: r.choices, ans: r.ans, detect: r.detect, fig: eqFig(list.join(' &nbsp; ')),
      say: T('Which is the greatest: ~ ' + list.join(', ~ ') + '?'), peek: { tool: 'decgrid', cfg: { values: [xs[0].m / 1000, xs[1].m / 1000], dps: [xs[0].dp, xs[1].dp], caption: 'and ' + xs[2].s + ' ...' } }, peekLabel: 'Show me two of them' };
  }
  function microLonger() {
    return { group: 'compare', dim: 'concept', support: true, micro: true, microFor: ['longer-larger'], screens: [
      { kind: 'talk', fig: g2(N('0.45'), N('0.5')), say: T('45 is more than 5, ~ but 0.45 is less than 0.5. ~ 0.5 is 5 full columns. ~ 0.45 is only 4 columns and a bit. ~ Compare the tenths first.') },
      { kind: 'choose', big: true, fig: g2(N('0.8'), N('0.75')), say: T('Compare 0.8 and 0.75.'), choices: CMP.slice(), ans: 0, data: { aVal: 800, bVal: 750 }, hint: T('Count the full columns: ~ the tenths.'), right: T('Yes: ~ 8 tenths is more than 7 tenths and a bit.') }
    ] };
  }
  function microShorter() {
    return { group: 'compare', dim: 'concept', support: true, micro: true, microFor: ['shorter-larger'], screens: [
      { kind: 'talk', fig: g2(N('0.3'), N('0.35')), say: T('Tenths are bigger than hundredths, ~ but 0.35 has 3 tenths too, ~ and 5 hundredths more. ~ Write both in hundredths: ~ 30 and 35.') },
      { kind: 'choose', big: true, fig: g2(N('0.6'), N('0.62')), say: T('Compare 0.6 and 0.62.'), choices: CMP.slice(), ans: 1, data: { aVal: 600, bVal: 620 }, hint: T('0.6 is 60 hundredths.'), right: T('Yes: ~ 60 hundredths is less than 62 hundredths.') }
    ] };
  }
  function microZero() {
    return { group: 'compare', dim: 'concept', support: true, micro: true, microFor: ['trailing-zero'], screens: [
      { kind: 'talk', fig: g2(N('0.5'), N('0.50')), say: T('0.5 is 5 columns. ~ 0.50 is 50 cells: ~ the same 5 columns. ~ A zero after the last digit changes the name, ~ not the amount.') },
      { kind: 'choose', big: true, fig: g2(N('0.7'), N('0.700')), say: T('Compare 0.7 and 0.700.'), choices: CMP.slice(), ans: 2, data: { aVal: 700, bVal: 700 }, hint: T('Look at the shading.'), right: T('Equal: ~ 7 tenths, ~ 70 hundredths, ~ 700 thousandths.') }
    ] };
  }

  /* ---------- rounding by position on the line ---------- */
  function roundTool(s, to, opts) {
    opts = opts || {}; var x = N(s), want = roundM(x.m, to), lo = Math.floor(x.m / UNIT[to]) * UNIT[to];
    var it = { group: 'round', dim: 'procedure', claim: 'round', kind: 'tool', tool: 'decgrid', cfg: { mode: 'round', value: x.m / 1000, to: to, zoom: opts.zoom !== false, readout: opts.support ? 'live' : 'hidden' },
      check: function (st) { return !!st && st.roundedM === want; }, example: { roundedTo: want / 1000 },
      detect: function (st) { return st && st.roundedM === lo && lo !== want ? ['round-truncate'] : ['slip']; },
      diag: function (st) { return st && st.stage === 'zoom' ? T('Zoom in first: ~ choose the piece of the line where ' + x.s + ' lives.') : T('Look at the halfway mark. ~ Which side is ' + x.s + ' on?'); },
      say: T('Round ' + x.s + ' to the nearest ' + TOW[to] + '. ~ Use the number line.') };
    if (opts.support) { it.support = true; it.say = T('The line goes from one ' + TOW[to] + ' to the next. ~ Is ' + x.s + ' before or after halfway? ~ Round to the nearer end.'); }
    return it;
  }
  function roundDial(s, to) {
    var x = N(s), want = roundM(x.m, to), dp = DPT[to], lo = Math.floor(x.m / UNIT[to]) * UNIT[to], others = {};
    others[lo] = 'round-truncate';
    ['one', 'tenth', 'hundredth'].forEach(function (o) { if (o === to || UNIT[o] <= 1) return; try { var r = roundM(x.m, o); if (r % Math.pow(10, 3 - dp) === 0 && r !== want && !others[r]) others[r] = 'round-place'; } catch (e) { } });
    if (to === 'tenth' && x.dp === 3) { var chain = roundM(roundM(x.m, 'hundredth'), 'tenth'); if (chain !== want && !others[chain]) others[chain] = 'round-place'; }
    delete others[want];
    var ans = sc(want, dp), map = {}; Object.keys(others).forEach(function (m) { map[sc(+m, dp)] = others[m]; });
    return { group: 'round', dim: 'procedure', claim: 'round', kind: 'dial', ans: ans, data: { calc: [sc(lo, dp), '+', want > lo ? 1 : 0] }, dial: dialOf(dp, want),
      fig: rq(x, to), say: T('Round ' + x.s + ' to the nearest ' + TOW[to] + '.'),
      detect: function (v) { return map[v] ? [map[v]] : ['slip']; }, peek: rfig(x, to), peekLabel: 'Show me the number line' };
  }
  function roundChoice(s, to, wrong, k) {
    var x = N(s), want = roundM(x.m, to), r = rot([{ t: fmt(want, DPT[to]) }].concat(wrong.map(function (w) { return { t: w[0], tag: w[1] }; })), k);
    return { group: 'round', dim: 'procedure', claim: 'round', kind: 'choose', big: true, choices: r.choices, ans: r.ans, detect: r.detect, fig: rq(x, to),
      say: T('Round ' + x.s + ' to the nearest ' + TOW[to] + '.'), peek: rfig(x, to), peekLabel: 'Show me the number line' };
  }
  function microRound() {
    return { group: 'round', dim: 'concept', support: true, micro: true, microFor: ['round-truncate', 'round-place'], screens: [
      { kind: 'talk', fig: rfig(N('4.67'), 'tenth', { dist: true }), say: T('Rounding is about position. ~ To the nearest tenth, ~ 4.67 sits between 4.6 and 4.7. ~ It is past halfway, ~ so it is nearer 4.7. ~ Cutting off the 7 gives 4.6, ~ the further one.') },
      roundTool('2.43', 'tenth', { support: true, zoom: true })
    ] };
  }

  /* ---------- more than one way (the Flexible dimension) ---------- */
  function flexNames(s) { // build it, then name it in a smaller unit
    var x = N(s), b = buildItem(s), h = hundDial(s);
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [flexScr(b), flexScr(h, T('Now name it another way: ~ ' + x.s + ' is how many hundredths?'))] };
  }
  function flexCompare(sa, sb) { // compare with the grids, then on the line by renaming
    var a = N(sa), b = N(sb), c = cmpItem(sa, sb), d = hundDial(a.dp <= 2 ? sa : sb);
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [flexScr(c), flexScr(d, T('Check it another way: ~ write ' + (a.dp <= 2 ? a.s : b.s) + ' in hundredths.'))] };
  }
  function flexRound(s) { // the same number to two places
    var x = N(s);
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [flexScr(roundDial(s, 'tenth')), flexScr(roundDial(s, 'hundredth'), T('Now round ' + x.s + ' to the nearest hundredth.'))] };
  }
  function flexSupport() { var it = buildItem('0.36', { support: true }); it.group = 'twoways'; it.dim = 'flexible'; it.claim = 'flexible'; it.say = T('0.36 is 3 tenths and 6 hundredths, ~ or 36 hundredths. ~ Build it.'); return it; }
  function microTwoWays() {
    return { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: gfig(N('0.36'), {}), say: T('3 columns and 6 cells. ~ Read it as 3 tenths 6 hundredths, ~ or as 36 hundredths. ~ Two names, ~ one amount.') },
      { kind: 'dial', fig: gfig(N('0.36'), { line: false }), ans: 36, data: { calc: [3, '×', 10, '+', 6] }, dial: { places: ['t', 'o'] }, say: T('0.36 is how many hundredths?'), done: T('36 hundredths: ~ 30 in the columns, ~ 6 more cells.') }
    ] };
  }

  /* ---------- transfer: contexts ---------- */
  function story(say, fig, item, claim) { item.group = 'story'; item.claim = claim || 'apply'; delete item.dim; item.fig = { html: fig }; item.say = T(say); return item; }
  function whoChoice(names, vals, want, say, fig) { // who jumped further / ran faster
    var xs = vals.map(N), bigger = xs[0].m > xs[1].m ? 0 : 1, ans = want === 'max' ? bigger : 1 - bigger, r = cmpRule(xs[0], xs[1]), wrongTag = r.wr !== r.t && r.wr !== 2 ? 'longer-larger' : r.sr != null && r.sr !== r.t ? 'shorter-larger' : 'slip';
    return { group: 'story', claim: 'apply', kind: 'choose', choices: names.slice(), ans: ans, data: {}, fig: { html: fig }, say: T(say),
      detect: function (i) { return i === ans ? [] : [wrongTag]; }, peek: g2(xs[0], xs[1], { names: names }), peekLabel: 'Show me the grids' };
  }

  G23.module({
    id: 'g5-decimals', title: 'Decimals: place value, comparing and rounding', grade: '5', strand: 'Number and operations in base ten', icon: '🔢', retainGroups: ['read', 'compare', 'round'],
    autoFrac: true, // g23/engine.js draws plain fractions (7/10) stacked in captions, feedback, choices, notes and figures
    claims: {
      'read-grid': 'Reads and builds decimals to thousandths on the decimal grid, naming tenths, hundredths and thousandths',
      'forms': 'Reads and writes decimals in standard, word and expanded form, with zeros that hold a place (5.NBT.3a)',
      'ten-times': 'Explains that each place is worth ten times the place to its right: 10 hundredths make 1 tenth (5.NBT.1)',
      'compare': 'Compares decimals to thousandths by place value, using >, = and < (5.NBT.3b)',
      'equivalent': 'Knows that zeros after the last digit do not change the value: 0.5 = 0.50 = 0.500',
      'round': 'Rounds decimals to the nearest whole, tenth or hundredth by their position on a number line (5.NBT.4)',
      'apply': 'Uses decimal place value to compare and round measurements, times and prices',
      'flexible': 'Shows the same decimal more than one way: on the grid and in symbols, in tenths and in hundredths, or rounded to two places'
    },
    misconceptions: {
      'longer-larger': { label: 'Thinks more digits after the point means a bigger number (0.45 > 0.5 because 45 > 5)', foundational: true, warmup: 'g5d-longer' },
      'shorter-larger': { label: 'Thinks fewer digits after the point means a bigger number (0.3 > 0.35)', warmup: 'g5d-longer' },
      'decimal-as-whole': { label: 'Treats the digits after the point as a separate whole number (0.09 + 0.01 = 0.010; 2.96 → 2.10)', foundational: true, warmup: 'g5d-ten' },
      'place-shift': { label: 'Puts a digit in the wrong place, often dropping a zero that holds a place (six hundredths written 0.6)', foundational: true, warmup: 'g5d-ten' },
      'trailing-zero': { label: 'Thinks zeros after the last digit change the value (0.50 > 0.5)', warmup: 'g5d-longer' },
      'oneths': { label: 'Sees the point as the centre, so the first place after it is "oneths"' },
      'round-truncate': { label: 'Cuts digits off instead of rounding (4.67 to the nearest tenth → 4.6)', warmup: 'g5d-round' },
      'round-place': { label: 'Rounds to the wrong place, or rounds in a chain (3.448 → 3.45 → 3.5)', warmup: 'g5d-round' }
    },
    probes: {
      'longer-larger': { confirm: [0], screen: { kind: 'choose', big: true, say: T('Quick question. ~ Which is greater?'), choices: ['0.123', '0.9'], ans: 1 } },
      'shorter-larger': { confirm: [0], screen: { kind: 'choose', say: T('Quick question. ~ Which is greater: ~ 0.4 or 0.45?'), choices: ['0.4: tenths are bigger than hundredths', '0.45: it is 4 tenths and 5 hundredths'], ans: 1 } },
      'decimal-as-whole': { confirm: [0], screen: { kind: 'choose', big: true, say: T('Quick question. ~ Count in tenths: ~ 0.7, ~ 0.8, ~ 0.9, ~ then what?'), choices: ['0.10', '1.0'], ans: 1 } },
      'place-shift': { confirm: [0, 2], screen: { kind: 'choose', big: true, say: T('Quick question. ~ How do you write six hundredths?'), choices: ['0.6', '0.06', '0.006'], ans: 1 } },
      'trailing-zero': { confirm: [1], screen: { kind: 'choose', say: T('Quick question. ~ Are 0.7 and 0.70 the same amount?'), choices: ['Yes: 7 tenths is 70 hundredths', 'No: 0.70 is more'], ans: 0 } },
      'oneths': { confirm: [0], screen: { kind: 'choose', say: T('Quick question. ~ What is the first place after the decimal point called?'), choices: ['Oneths', 'Tenths', 'Tens'], ans: 1 } },
      'round-truncate': { confirm: [0], screen: { kind: 'choose', say: T('Quick question. ~ 4.67 to the nearest tenth: ~ is it 4.6 or 4.7?'), choices: ['4.6: just drop the 7', '4.7: 4.67 is nearer to 4.7'], ans: 1 } },
      'round-place': { confirm: [1, 2], screen: { kind: 'choose', say: T('Quick question. ~ To round 3.48 to the nearest tenth, ~ which digit tells you which way?'), choices: ['The 8, in the hundredths', 'The 3, in the ones', 'The 4, in the tenths'], ans: 0 } }
    },
    warmups: {
      'g5d-longer': { title: 'Is 0.45 more than 0.5?', skill: 'g5-decimals',
        demo: { tool: 'decgrid', cfg: { places: 2, value: 0.45, readout: 'live' } },
        launch: 'Write 0.45 and 0.5 on the board. Say: "Lina says 0.45 is bigger because 45 is bigger than 5." Thumbs up or down.',
        steps: ['Take votes before showing anything.', 'Build 0.45 on the grid: 4 columns and 5 cells. Then build 0.5: 5 full columns.', 'Write both in hundredths: 45 and 50. Then show 0.5 = 0.50: the same 5 columns.'],
        talk: ['Why does 0.45 have more digits but less shading?', 'Is 0.3 or 0.35 bigger? How do you know without a rule?'],
        listen: 'Listen for "compare the tenths first" and "the same unit". Students who say 0.3 is bigger "because tenths are bigger" have swapped one rule for another (shorter is larger).' },
      'g5d-ten': { title: 'What comes after 0.09?', skill: 'g5-decimals',
        demo: { tool: 'decgrid', cfg: { places: 2, value: 0.09, readout: 'live' } },
        launch: 'Ask: "Count in hundredths: 0.07, 0.08, 0.09, ... what comes next?" Collect answers; 0.010 and 0.10 usually both appear.',
        steps: ['Show 0.09 on the grid: 9 cells of the first column.', 'Add one hundredth: the column is full. 10 hundredths make 1 tenth, so 0.10, which is 0.1.', 'Write 0.010 on the board and ask what it would look like on the grid (1 hundredth).'],
        talk: ['How many hundredths are in one tenth? How many tenths in one whole?', 'Why is "six hundredths" 0.06 and not 0.6?'],
        listen: 'Listen for "ten of one place make one of the next". Answers like 0.010 show the digits after the point treated as a whole number.' },
      'g5d-round': { title: 'Round 4.67 to the nearest tenth', skill: 'g5-decimals',
        demo: { tool: 'decgrid', cfg: { mode: 'round', value: 4.67, to: 'tenth', zoom: true, readout: 'live' } },
        launch: 'Write 4.67. Ask: "To the nearest tenth, is it 4.6 or 4.7?" Hands up for each.',
        steps: ['Show the line from 4 to 5 in tenths; ask which piece 4.67 lives in, then zoom in.', 'Mark halfway, 4.65. Put 4.67 on the line: just past halfway.', 'So it is nearer 4.7. Ask why "cut off the 7" gives the further benchmark.'],
        talk: ['What is halfway between 4.6 and 4.7?', 'Round 4.649 to the nearest tenth. Why is rounding to 4.65 first a trap?'],
        listen: 'Listen for "nearer to". Students who answer 4.6 are cutting digits off; students who answer 5 are rounding to the wrong place.' }
    },
    fb: {
      right: [T('Yes! ~ That\'s it.'), T('Correct.'), T('Well done.')],
      tryAgain: T('Not quite. ~ Have another try.'),
      onePlace: T('Try one place at a time.'),
      reveal: T('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: T('Not this time. ~ Here is the answer. ~ Next, ~ let\'s look at it together.'),
      showMe: T('Here is one way. ~ Take a look.'),
      slip: T('That looks like a small slip. ~ Here is the answer. ~ Let\'s try another one.'),
      reversed: T('Check the digits.'), packOnes: T('Check the ones.'), packTens: T('Check the tens.'),
      checkH: T('Check the hundredths.'), checkT: T('Check the tenths.'), checkO: T('Check the ones.'), zeroTens: T('The tenths digit is zero.'), zeroOnes: T('The ones digit is zero.'),
      dialHint: T('Not quite. ~ Say the place of each digit: ~ ones, ~ tenths, ~ hundredths.'),
      solveHint: T('Not quite. ~ Picture the grid.'),
      'hint_place-shift': T('Check the zeros: ~ they hold places.'),
      'hint_longer-larger': T('Compare the tenths first, ~ not the number of digits.'),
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
      /* 1. challenge: 0.45 L against 0.5 L */
      { key: 'challenge', screens: [
        { kind: 'choose', predict: true, fig: { html: shop('<span class="pv-ico">🥛</span>Noura\'s laban<b>0.45 L</b>', '<span class="pv-ico">💧</span>Faisal\'s water<b>0.5 L</b>') },
          say: T('Noura\'s bottle of laban holds 0.45 L. ~ Faisal\'s bottle of water holds 0.5 L. ~ Noura says hers holds more, ~ because 45 is more than 5. ~~ What do you think?'), choices: ['Noura\'s holds more', 'Faisal\'s holds more', 'Not sure'], after: T('Let\'s put both on the same grid and see.') },
        { kind: 'talk', fig: g2(N('0.45'), N('0.5'), { names: ['Noura', 'Faisal'] }),
          say: T('One big square is 1 litre. ~ 0.5 is 5 whole columns. ~ 0.45 is 4 columns and 5 cells. ~ Faisal\'s bottle holds more! ~ More digits does not mean more.') }
      ] },

      /* 2. explore: build on the grid */
      { key: 'explore', screens: [
        { kind: 'tool', tool: 'decgrid', cfg: { places: 2, readout: 'live' }, example: { milli: 450 }, goal: function (st) { return !!st && st.milli === 450; },
          say: T('Tap the tabs or the cells, ~ or use + and −. ~ Build 0.45: ~ 4 tenths and 5 hundredths.'), goalSay: T('0.45! ~ 4 full columns ~ and 5 cells. ~ Look where it sits on the line: ~ between 0.4 and 0.5.') },
        { kind: 'tool', tool: 'decgrid', cfg: { places: 2, value: 0.45, readout: 'live' }, example: { milli: 500 }, goal: function (st) { return !!st && st.milli === 500; },
          say: T('Now change it to 0.5. ~ How many columns is that?'), goalSay: T('5 full columns. ~ 0.5 is the same as 50 hundredths, ~ and 50 is more than 45.') }
      ] },

      /* 3. discover: compare, ten for one, trailing zeros */
      { key: 'discover', screens: [
        { kind: 'choose', ev: 'visual', claim: 'compare', big: true, fig: g2(N('0.3'), N('0.35'), { label: false, names: ['A', 'B'] }), say: T('Grid A is 0.3, ~ grid B is 0.35. ~~ Which is greater?'),
          choices: ['0.35', '0.3', 'They are equal'], ans: 0, hint: T('Both have 3 full columns. ~ Which has more cells?'), right: T('0.35. ~ 3 tenths is 30 hundredths, ~ and 35 is more than 30.'),
          note: 'More digits after the point [does not always mean|always means|never means] a bigger number.' },
        { kind: 'tool', tool: 'decgrid', claim: 'ten-times', cfg: { places: 2, value: 0.09, readout: 'live' }, check: function (st) { return !!st && st.milli === 100; }, example: { milli: 100 },
          diag: function () { return T('Add exactly one hundredth.'); }, say: T('The grid shows 0.09. ~ Add one more hundredth. ~ What happens?'), done: T('A full column! ~ 10 hundredths make 1 tenth: ~ 0.09 + 0.01 = 0.10, ~ which is 0.1.'),
          note: '10 hundredths make [1 tenth|1 hundred|10 tenths].' },
        { kind: 'choose', ev: 'visual', claim: 'equivalent', fig: g2(N('0.5'), N('0.50')), say: T('Always, sometimes or never? ~ Writing a zero after the last digit ~ changes the value.'),
          choices: ['Always', 'Sometimes', 'Never'], ans: 2, hint: T('Look at the two grids.'), right: T('Never! ~ 0.5 and 0.50 are the same 5 columns.'),
          note: 'A zero after the last digit [does not change|doubles|shrinks] the value.' }
      ] },

      /* 4. notes: words, thousandths, forms, rounding, comparing */
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'talk', ev: null, fig: { html: '<div class="pv-shop"><div><b>0.1</b><small>عُشر · a tenth</small></div><div><b>0.01</b><small>جزء من مئة · a hundredth</small></div><div><b>0.001</b><small>جزء من ألف · a thousandth</small></div></div>' },
          say: T('A tenth, ~ a hundredth, ~ a thousandth. ~ Each one is ten times the next.'), note: 'Each place is worth [ten times|the same as|half of] the place to its right.' },
        { kind: 'tool', claim: 'read-grid', tool: 'decgrid', cfg: { places: 3, readout: 'live' }, check: function (st) { return !!st && st.milli === 452; }, example: { milli: 452 },
          diag: function () { return T('4 columns, ~ 5 cells, ~ then zoom in for 2 strips.'); }, say: T('Build 0.452. ~ Zoom into a hundredth for the thousandths.'), done: T('0.452: ~ 4 tenths, ~ 5 hundredths, ~ 2 thousandths.'),
          note: 'One hundredth is [10 thousandths|100 thousandths|1 tenth].' },
        { kind: 'choose', claim: 'forms', big: true, fig: chart(N('3.405')), say: T('Which number is three and four hundred five thousandths?', 'Which number is three and four hundred five thousandths?'),
          choices: ['3.405', '3.45', '3.0405'], ans: 0, hint: T('The chart shows a zero in the hundredths.'), right: T('3.405. ~ The zero holds the hundredths place.'),
          note: 'In 3.405 the 0 [holds the hundredths place|can be left out|is worth a tenth].' },
        { kind: 'tool', claim: 'round', tool: 'decgrid', cfg: { mode: 'round', value: 3.47, to: 'tenth', zoom: true, readout: 'live' }, check: function (st) { return !!st && st.roundedM === 3500; }, example: { roundedTo: 3.5 },
          diag: function (st) { return st && st.stage === 'zoom' ? T('Choose the piece between 3.4 and 3.5, ~ then zoom in.') : T('Is 3.47 before or after halfway?'); }, say: T('Round 3.47 to the nearest tenth. ~ First zoom in to the right piece of the line.'), done: T('3.47 is past halfway, ~ 3.45, ~ so it rounds to 3.5.'),
          note: 'To round, find the benchmark the number is [nearer to|further from|bigger than].' },
        { kind: 'choose', claim: 'compare', big: true, fig: eqFig('0.6 <span class="g23-qm">?</span> 0.58'), say: T('Compare 0.6 and 0.58. ~ Start with the biggest place.'), choices: CMP.slice(), ans: 0, data: { aVal: 600, bVal: 580 },
          hint: T('6 tenths against 5 tenths.'), right: T('0.6 > 0.58: ~ 60 hundredths is more than 58.'), note: 'To compare decimals, start with the [biggest place|last digit|longest number].' },
        { kind: 'mynotes', ev: null, say: T('Now write your notes. ~ Tap the missing word in each one.') }
      ] },

      /* 5. guided: decide, then do; mistakes to explain */
      { key: 'guided', groups: ['read', 'compare', 'round', 'mistake'], bank: [
        { group: 'read', dim: 'procedure', claim: 'forms', screens: [
          { kind: 'choose', ev: 'guided', fig: chart(N('2.07')), say: T('In 2.07, ~ which place is the 7 in?'), choices: ['Hundredths', 'Tenths', 'Thousandths'], ans: 0, hint: T('The zero is in the tenths.'), right: T('Yes! ~ 7 hundredths.') },
          { kind: 'tool', ev: 'guided', tool: 'decgrid', cfg: { places: 2, ones: 3, readout: 'live' }, check: function (st) { return !!st && st.milli === 2070; }, example: { milli: 2070 }, diag: function () { return T('2 wholes, ~ no columns, ~ 7 cells.'); }, say: T('Build 2.07.') }
        ] },
        { group: 'read', dim: 'procedure', claim: 'ten-times', screens: [
          { kind: 'choose', ev: 'guided', fig: gfig(N('0.4'), { line: false }), say: T('0.4 is 4 columns. ~ How many cells is that?'), choices: ['40', '4', '400'], ans: 0, hint: T('Each column has 10 cells.'), right: T('40 cells: ~ 0.4 = 0.40.') },
          { kind: 'dial', ev: 'guided', fig: eqFig('0.4 + 0.03 = ?'), ans: 43, data: { calc: [4, '×', 10, '+', 3] }, dial: dialOf(2, 430), say: T('0.4 + 0.03 = ?'), done: T('0.43: ~ 4 tenths and 3 hundredths.') }
        ] },
        { group: 'compare', dim: 'procedure', claim: 'compare', screens: [
          { kind: 'choose', ev: 'guided', fig: eqFig('0.7 <span class="g23-qm">?</span> 0.69'), say: T('Compare 0.7 and 0.69. ~ Write 0.7 in hundredths first. ~~ 0.7 = ?'), choices: ['70 hundredths', '7 hundredths', '700 hundredths'], ans: 0, hint: T('7 columns of 10 cells.'), right: T('Yes! ~ 0.7 = 0.70.') },
          { kind: 'choose', ev: 'guided', big: true, fig: g2(N('0.70'), N('0.69')), say: T('So which sign? ~ 0.7 and 0.69.'), choices: CMP.slice(), ans: 0, data: { aVal: 700, bVal: 690 }, hint: T('70 hundredths and 69 hundredths.'), right: T('0.7 > 0.69.') }
        ] },
        { group: 'compare', dim: 'procedure', claim: 'equivalent', screens: [
          { kind: 'choose', ev: 'guided', big: true, fig: g2(N('1.2'), N('1.200')), say: T('Compare 1.2 and 1.200.'), choices: CMP.slice(), ans: 2, data: { aVal: 1200, bVal: 1200 }, hint: T('The shading is the same.'), right: T('Equal: ~ 2 tenths is 200 thousandths.') }
        ] },
        { group: 'round', dim: 'procedure', claim: 'round', screens: [
          { kind: 'tool', ev: 'guided', tool: 'decgrid', cfg: { mode: 'round', value: 2.96, to: 'tenth', zoom: false, readout: 'live' }, check: function (st) { return !!st && st.roundedM === 3000; }, example: { roundedTo: 3 },
            diag: function () { return T('2.96 is past halfway.'); }, say: T('Round 2.96 to the nearest tenth.') },
          { kind: 'choose', ev: 'guided', big: true, fig: rfig(N('2.96'), 'tenth', { roundedTo: 3 }), say: T('How do we write 3 to the nearest tenth?'), choices: ['3.0', '2.10', '3.10'], ans: 0, hint: T('After 2.9 comes 3.0, ~ not 2.10.'), right: T('3.0: ~ 10 tenths make a whole.') }
        ] },
        { group: 'mistake', dim: 'concept', claim: 'compare', screens: [
          { kind: 'choose', ev: 'guided', fig: g2(N('0.123'), N('0.4')), say: T('Omar says 0.123 > 0.4 ~ because 123 > 4. ~~ Is he right?'), choices: ['Yes', 'No: 0.4 is 4 tenths, 0.123 is only 1 tenth and a bit'], ans: 1, hint: T('Count the full columns.'), right: T('Right! ~ Compare the tenths first.') }
        ] },
        { group: 'mistake', dim: 'concept', claim: 'round', screens: [
          { kind: 'choose', ev: 'guided', fig: rfig(N('4.67'), 'tenth'), say: T('Sara rounds 4.67 to the nearest tenth ~ and writes 4.6. ~~ Is she right?'), choices: ['Yes', 'No: 4.67 is past halfway, so 4.7'], ans: 1, hint: T('Where is the halfway mark?'), right: T('Right! ~ Cutting off digits is not rounding.') }
        ] }
      ] },

      /* 6. on my own: six kinds; a miss brings a follow-up, a lesson and a fresh try */
      { key: 'own', ev: 'independent', adaptive: true, groups: ['read', 'forms', 'tentimes', 'compare', 'round', 'twoways'], bank: [
        readDial('0.37'), buildItem('0.08'), readDial('0.06'), buildItem('0.305'), readDial('0.9'), readDial('0.24', true), microPlace(),
        formChoice('2.07', [['2.7', 'place-shift'], ['2.007', 'place-shift']], 0), expandDial('3.405'), placeChoice('6.382', 1, 2), formChoice('0.045', [['0.45', 'place-shift'], ['45', 'decimal-as-whole']], 1), placeChoice('4.7', 0, 1), formChoice('1.6', [['1.06', 'place-shift'], ['16', 'decimal-as-whole']], 2, true), microOneths(),
        hundDial('0.4'), tenTimesChoice('0.03', 1), nextChoice('0.09', '0.01', '0.010', '0.19', 2), hundDial('0.73'), tenTimesChoice('0.2', 0), regroupTool('0.39', true), microRegroup(),
        cmpItem('0.45', '0.5'), cmpItem('0.3', '0.35'), cmpItem('0.7', '0.70'), cmpItem('1.209', '1.21'), biggestChoice(['0.8', '0.75', '0.125'], 1), cmpItem('0.6', '0.06'), cmpItem('0.4', '0.38', true), microLonger(), microShorter(), microZero(),
        roundTool('3.62', 'tenth'), roundDial('4.67', 'tenth'), roundDial('2.348', 'hundredth'), roundChoice('2.96', 'tenth', [['2.10', 'decimal-as-whole'], ['2.9', 'round-truncate']], 1), roundDial('7.5', 'one'), roundDial('3.449', 'tenth'), roundTool('5.28', 'tenth', { support: true, zoom: false }), microRound(),
        flexNames('0.56'), flexCompare('0.3', '0.28'), flexRound('6.478'), flexNames('0.09'),
        flexSupport(), microTwoWays()
      ] },

      /* 7. transfer: measurements, times and prices in new settings */
      { key: 'transfer', ev: 'transfer', groups: ['story', 'check'], bank: [
        whoChoice(['Kenji', 'Yuna'], ['12.4', '12.38'], 'min', 'At a school race in Tokyo, ~ Kenji runs 100 m in 12.4 s ~ and Yuna in 12.38 s. ~ Who is faster?', shop('<span class="pv-ico">🏃</span>Kenji<b>12.4 s</b>', '<span class="pv-ico">🏃‍♀️</span>Yuna<b>12.38 s</b>')),
        whoChoice(['Amina', 'Grace'], ['3.405', '3.45'], 'max', 'In Nairobi, ~ Amina\'s long jump is 3.405 m ~ and Grace\'s is 3.45 m. ~ Who jumps further?', shop('<span class="pv-ico">🤸</span>Amina<b>3.405 m</b>', '<span class="pv-ico">🤸‍♀️</span>Grace<b>3.45 m</b>')),
        story('Riyadh gets 2.65 mm of rain on Monday. ~ The weather report rounds it to the nearest tenth. ~ What does it say?', shop('<span class="pv-ico">🌧️</span>Riyadh, Monday<b>2.65 mm</b>', '<span class="pv-ico">📻</span>report<b>? mm</b>'), roundDial('2.65', 'tenth')),
        story('A parcel posted in Dubai weighs 1.508 kg. ~ Round it to the nearest hundredth of a kilogram.', shop('<span class="pv-ico">📦</span>parcel<b>1.508 kg</b>', '<span class="pv-ico">⚖️</span>rounded<b>? kg</b>'), roundDial('1.508', 'hundredth')),
        story('A notebook at the AISR shop costs 3.75 SAR. ~ About how many riyals is that, ~ to the nearest riyal?', shop('<span class="pv-ico">📓</span>notebook<b>3.75 SAR</b>', '<span class="pv-ico">🪙</span>about<b>? SAR</b>'), roundDial('3.75', 'one')),
        story('In London one day, ~ the rain gauge shows 0.6 mm and the next day 0.60 mm. ~ Mei says the second day was wetter. ~~ Is she right?', shop('<span class="pv-ico">☔</span>day 1<b>0.6 mm</b>', '<span class="pv-ico">☔</span>day 2<b>0.60 mm</b>'),
          { kind: 'choose', choices: ['No: 0.6 = 0.60', 'Yes: 60 is more than 6'], ans: 0, detect: function (i) { return i === 1 ? ['trailing-zero'] : []; }, peek: g2(N('0.6'), N('0.60')), peekLabel: 'Show me the grids' }, 'apply'),
        Object.assign(story('Omar writes the time for the 50 m swim as 31.5 s. ~ His coach writes 31.50 s. ~ Who is right?', shop('<span class="pv-ico">🏊</span>Omar<b>31.5 s</b>', '<span class="pv-ico">⏱️</span>coach<b>31.50 s</b>'),
          { kind: 'choose', choices: ['Both: they are equal', 'Only the coach', 'Only Omar'], ans: 0, detect: function (i) { return i ? ['trailing-zero'] : []; }, peek: g2(N('0.5'), N('0.50'), { caption: 'the .5 and the .50' }), peekLabel: 'Show me the grids' }, 'equivalent'), { group: 'check' }),
        Object.assign(story('A shop in Riyadh labels a melon 2.46 kg. ~ Lina says that is about 2.4 kg to the nearest tenth. ~~ Is she right?', shop('<span class="pv-ico">🍈</span>melon<b>2.46 kg</b>', '<span class="pv-ico">🗒️</span>Lina<b>2.4 kg</b>'),
          { kind: 'choose', choices: ['No: 2.46 is past halfway, so 2.5', 'Yes: drop the 6'], ans: 0, detect: function (i) { return i ? ['round-truncate'] : []; }, peek: rfig(N('2.46'), 'tenth'), peekLabel: 'Show me the number line' }, 'round'), { group: 'check' })
      ] }
    ]
  });
})();
