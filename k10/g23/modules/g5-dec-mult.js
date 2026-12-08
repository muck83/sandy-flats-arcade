/* Module: Multiplying and dividing decimals (g5-dec-mult, Grade 5, 5.NBT.2 powers of ten and 5.NBT.7 multiply and
   divide decimals to hundredths). Follows the section "Grade 5: Multiplying and dividing decimals (5.NBT.2, 5.NBT.7)" of
   curriculum/k10/MANIPULATIVES-RESEARCH.md and builds on g5-decimals (each place is ten times the place to its right),
   g5-dec-add (the place-value mat and trades), g4-mult and g4-divide (area models, sharing).
   Key ideas: × 10 and ÷ 10 move every digit one place (the point stays after the ones; no "add a zero"); a whole number
   times a decimal is equal groups; a decimal times a decimal is a part of a part on the hundredths grid (tenths × tenths
   = hundredths, so 0.3 × 0.4 = 0.12); estimate first to place the point; a decimal ÷ a whole number is fair sharing with
   trades; dividing by a decimal is measuring (how many 0.2s in 1.6), and scaling both numbers by 10 keeps the answer;
   multiplication and division check each other.
   Representations, in the research's order, all new modes of the decimal grid (g23/decgrid.js): 'shift' (the
   place-value chart with sliding digits), 'times' (groups on the mat), 'area' (the hundredths grid as an area model),
   'share' (sharing on the mat) and 'measure' (groups of a decimal on the grid); then symbols with an estimate.
   The detective uses the research's tags: bigger-smaller, add-zero, shift-way, point-align (0.3 × 0.4 = 1.2),
   count-places (0.4 × 0.5 = 0.02), place-error, scale-one (1.6 ÷ 0.2 as 1.6 ÷ 2) and no-estimate.
   Contexts: riyals and halalas, metres of fabric, litres of juice, laps at AISR, dates in Riyadh; Nairobi, Lima, Seoul
   and Manchester for transfer. Wording is our own.
   Every answer is computed from its numbers (integer arithmetic on the digits) and re-derived by g23/tools/validate.js
   through data.calc; dials answer in the answer's own places (0.12 is 12 on Ones . Tenths Hundredths). */
(function () {
  var S = G23.S;
  var shop = G23FracKit.shop, flexScr = G23FracKit.flexScr, cyc = G23FracKit.cyc;
  var ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function w99(n) { return n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : ''); }
  function w9999(n) { var th = Math.floor(n / 1000), h = Math.floor(n / 100) % 10, r = n % 100; if (!n) return 'zero'; return (th ? w99(th) + ' thousand' + (h || r ? ' ' : '') : '') + (h ? ONES[h] + ' hundred' + (r ? ' ' : '') : '') + (r ? w99(r) : ''); }

  /* ---------- numbers: { s: '2.5', N: 25 (the digits as an integer), dp: 1 } ---------- */
  function P(s) { s = String(s); var p = s.split('.'); return { s: s, N: +(p[0] + (p[1] || '')), dp: p[1] ? p[1].length : 0, v: +s }; }
  function str(N, dp) { var s = String(N); if (!N) return '0'; if (dp <= 0) return s + new Array(-dp + 1).join('0'); while (s.length <= dp) s = '0' + s; var w = s.slice(0, s.length - dp), f = s.slice(s.length - dp).replace(/0+$/, ''); return f ? w + '.' + f : w; }
  function pow(e) { return Math.pow(10, e); }
  function mul(x, y) { return str(x.N * y.N, x.dp + y.dp); }
  function div(x, y) { var num = x.N * pow(y.dp), den = y.N * pow(x.dp); for (var d = 0; d <= 3; d++) if ((num * pow(d)) % den === 0) return str(num * pow(d) / den, d); throw new Error('g5-dec-mult: ' + x.s + ' ÷ ' + y.s + ' does not end by thousandths'); }
  function res(x, op, y) { return op === '×' ? mul(x, y) : div(x, y); }
  var LAB = { th: 'Thousands', h: 'Hundreds', t: 'Tens', o: 'Ones', d1: 'Tenths', d2: 'Hundredths', d3: 'Thousandths' };
  // the dials for an answer: at least Tens and Ones, and at least Tenths and Hundredths (so the dials never show where the
  // point goes); ans = the answer in its finest place (1.2 is 120 on T O . t h)
  function dialFor(r) { var p = P(r), ip = Math.max(2, String(Math.floor(p.v)).length), dp = Math.max(2, p.dp); return { ans: p.N * pow(dp - p.dp), dp: dp, dial: { places: ['th', 'h', 't', 'o'].slice(4 - ip).concat(['d1', 'd2', 'd3'].slice(0, dp)), labels: LAB } }; }
  // integer steps that give the dial answer, for the validator: x op y, scaled to the answer's places
  function calcOf(x, op, y, d) {
    if (op === '×') { var e = x.dp + y.dp - d; return e > 0 ? [x.N, '×', y.N, '÷', pow(e)] : [x.N, '×', y.N * pow(-e)]; }
    var e2 = y.dp - x.dp + d; return e2 >= 0 ? [x.N * pow(e2), '÷', y.N] : [x.N, '÷', y.N * pow(-e2)];
  }
  function isPow(y) { return /^(10|100|1000|0\.1|0\.01)$/.test(y.s); }
  // the wrong answers each misconception gives (as decimal strings): [{ r, tag }]
  function wrongs(x, op, y) {
    var r = res(x, op, y), out = [], seen = {}; seen[r] = 1;
    function add(v, tag) { if (v == null || seen[v]) return; seen[v] = 1; out.push({ r: v, tag: tag }); }
    var R = P(r);
    if (isPow(y)) {
      var n = Math.round(Math.log(y.v) / Math.LN10), k = op === '×' ? n : -n;
      if (k > 0 && x.dp > 0) add(x.s + new Array(k + 1).join('0'), 'add-zero');
      [-k, k + (k > 0 ? 1 : -1), k - (k > 0 ? 1 : -1)].forEach(function (j) { if (j) add(str(x.N, x.dp - j), 'shift-way'); });
      return out;
    }
    if (op === '×') {
      if (x.dp && y.dp) { add(str(x.N * y.N, Math.max(x.dp, y.dp)), 'point-align'); if ((x.N * y.N) % 10 === 0) add(str(x.N * y.N / 10, x.dp + y.dp), 'count-places'); }
      add(str(R.N, R.dp - 1), 'place-error'); add(str(R.N, R.dp + 1), 'place-error');
      return out;
    }
    if (y.dp) { add(div(x, P(String(y.N))), 'scale-one'); add(str(R.N, R.dp + x.dp + y.dp), 'count-places'); add(str(R.N, R.dp - 1), 'place-error'); return out; }
    add(str(R.N, R.dp - 1), 'place-error'); add(str(R.N, R.dp + 1), 'place-error');
    return out;
  }
  function sym(op) { return op; }
  // the spoken form: decimals in words, symbols and units in words
  function spoken(cap) {
    return cap.replace(/(\d+)\.(\d+)/g, function (x, w, f) { return w9999(+w) + ' point ' + f.split('').map(function (c) { return ONES[+c]; }).join(' '); })
      .replace(/ L\b/g, ' litres').replace(/ kg\b/g, ' kilograms').replace(/ km\b/g, ' kilometres').replace(/ m²/g, ' square metres').replace(/ m\b/g, ' metres').replace(/ SAR\b/g, ' riyals')
      .replace(/ × /g, ' times ').replace(/ ÷ /g, ' divided by ').replace(/ − /g, ' minus ').replace(/ \+ /g, ' plus ').replace(/ = \?/g, ' equals what').replace(/ = /g, ' equals ').replace(/ → /g, ' becomes ').replace(/≈/g, 'about')
      .replace(/AISR/g, 'A I S R').replace(/\d+/g, function (n) { return +n < 10000 ? w9999(+n) : n; }).replace(/ {2,}/g, ' ').trim();
  }
  function T(cap, sp) { var s = sp || spoken(cap); return s === cap ? S(cap) : S(cap, s); }

  /* ---------- pictures ---------- */
  function dg(cfg) { return { tool: 'decgrid', cfg: cfg }; }
  function shiftFig(v, op, by, show) { return dg({ mode: 'shift', value: v, op: op, by: +by, show: show || 'start' }); }
  function timesFig(n, a, show) { return dg({ mode: 'times', n: n, a: a, show: show || 'start' }); }
  function areaFig(a, b, show) { return dg({ mode: 'area', a: a, b: b, show: show || 'done' }); }
  function shareFig(a, n, show) { return dg({ mode: 'share', a: a, n: n, show: show || 'start' }); }
  function measFig(a, b, show) { return dg({ mode: 'measure', a: a, b: b, show: show || 'start' }); }
  function eqFig(html) { return { html: '<div class="g23-eq">' + html + '</div>' }; }
  function qh(x, op, y) { return x.s + ' ' + op + ' ' + y.s + ' = <span class="g23-qm">?</span>'; }
  // the model that fits a calculation, or null
  function modelOf(x, op, y, show) {
    if (isPow(y)) return shiftFig(x.s, op, y.s, show === 'done' ? 'done' : 'start');
    if (op === '×') {
      if (x.dp === 0 && x.v >= 2 && x.v <= 4 && y.v < 2.5) return timesFig(x.v, y.s, show === 'done' ? 'done' : 'start');
      if (x.dp <= 1 && y.dp <= 1 && x.v > 0 && y.v > 0 && x.v <= 2.9 && y.v <= 1 && (x.dp || y.dp)) return x.dp === 1 && y.dp === 1 ? areaFig(x.s, y.s, 'done') : null;
      return null;
    }
    if (y.dp === 0 && y.v >= 2 && y.v <= 4 && x.v < 10) return shareFig(x.s, y.v, show === 'done' ? 'done' : 'start');
    if (y.dp > 0 && x.v <= 3 && x.dp <= 2) return measFig(x.s, y.s, show === 'done' ? 'done' : 'start');
    return null;
  }
  var PEEK = { shift: 'Show me the chart', times: 'Show me the groups', area: 'Show me the grid', share: 'Show me the sharing', measure: 'Show me the groups' };

  /* ---------- items ---------- */
  function rot(list, k) { var c = cyc(list, k); return { choices: c.choices.map(function (o) { return o.t; }), ans: c.ans, detect: function (i) { var o = c.choices[i]; return !o || i === c.ans ? [] : [o.tag || 'slip']; } }; }
  function claimOf(x, op, y) { return isPow(y) ? 'ten' : op === '×' ? (x.dp === 0 || y.dp === 0 ? 'times' : 'area') : y.dp === 0 ? 'share' : 'measure'; }
  // x op y on the dials
  function opDial(xs, op, ys, o) {
    o = o || {}; var x = P(xs), y = P(ys), r = res(x, op, y), D = dialFor(r), W = {}, cl = claimOf(x, op, y);
    wrongs(x, op, y).forEach(function (w) { var wp = P(w.r); if (wp.dp <= D.dp) { var v = Math.round(wp.v * pow(D.dp)); if (String(v).length <= D.dial.places.length && W[v] == null && v !== D.ans) W[v] = w.tag; } });
    var it = { group: o.group || cl, dim: 'procedure', claim: o.claim || cl, kind: 'dial', ans: D.ans, data: { calc: calcOf(x, op, y, D.dp) }, dial: D.dial,
      fig: eqFig(qh(x, op, y)), say: T(o.say || (x.s + ' ' + op + ' ' + y.s + ' = ?')), detect: function (v) { return W[v] ? [W[v]] : ['slip']; } };
    var m = modelOf(x, op, y, 'start'); if (m) { it.peek = m; it.peekLabel = PEEK[m.cfg.mode]; }
    if (o.fig) it.fig = o.fig;
    if (o.support) { it.support = true; if (m) { it.fig = m; } delete it.peek; if (o.supportSay) it.say = T(o.supportSay); }
    return it;
  }
  // x op y as a choice: the answer and two misconception answers
  function opChoice(xs, op, ys, k, o) {
    o = o || {}; var x = P(xs), y = P(ys), r = res(x, op, y), cl = claimOf(x, op, y), list = [{ t: r }];
    wrongs(x, op, y).forEach(function (w) { if (list.length < 3) list.push({ t: w.r, tag: w.tag }); });
    var R = rot(list, k), it = { group: o.group || cl, dim: 'concept', claim: o.claim || cl, kind: 'choose', big: true, choices: R.choices, ans: R.ans, detect: R.detect, fig: eqFig(qh(x, op, y)), say: T(o.say || (x.s + ' ' + op + ' ' + y.s + ' = ?')) };
    var m = modelOf(x, op, y, 'start'); if (m) { it.peek = m; it.peekLabel = PEEK[m.cfg.mode]; }
    return it;
  }
  function shiftTool(v, op, by, o) {
    o = o || {}; var st0 = { value: v, op: op, by: +by }, want = res(P(v), op, P(String(by)));
    return { group: o.group || 'ten', dim: 'procedure', claim: 'ten', kind: 'tool', tool: 'decgrid', cfg: { mode: 'shift', value: v, op: op, by: +by, readout: o.live ? 'live' : 'hidden' },
      check: function (st) { return !!st && st.done && st.now === want; }, example: { done: true }, detect: function () { return ['slip']; },
      diag: function () { return T('Each press moves every digit one place. ~ How many places, ~ and which way?'); },
      say: T(o.say || ('Use the chart: ~ ' + v + ' ' + op + ' ' + by + '.')), done: T(v + ' ' + op + ' ' + by + ' = ' + want + '.'), support: o.support || undefined };
  }
  function timesTool(n, a, o) {
    o = o || {}; var want = P(mul(P(String(n)), P(a)));
    return { group: o.group || 'times', dim: 'procedure', claim: 'times', kind: 'tool', tool: 'decgrid', cfg: { mode: 'times', n: n, a: a, readout: o.live ? 'live' : 'hidden' },
      check: function (st) { return !!st && st.done && Math.abs(st.result - want.v) < 1e-9; }, example: { done: true }, detect: function () { return ['slip']; },
      diag: function (st) { return T(st && !st.combined ? 'Put the groups together first.' : 'Trade 10 of a place for 1 of the next.'); },
      say: T(o.say || ('Show ' + n + ' × ' + a + ' with groups. ~ Put them together, ~ then trade.')), done: T(n + ' × ' + a + ' = ' + want.s + '.'), support: o.support || undefined };
  }
  function areaTool(a, b, o) {
    o = o || {}; var want = mul(P(a), P(b));
    return { group: o.group || 'area', dim: 'procedure', claim: 'area', kind: 'tool', tool: 'decgrid', cfg: { mode: 'area', a: a, b: b, readout: o.live ? 'live' : 'hidden' },
      check: function (st) { return !!st && st.done; }, example: { done: true }, detect: function () { return ['slip']; },
      diag: function (st) { return T(st && st.across !== Math.round(+a * 10) ? 'Across should be ' + a + '.' : 'Down should be ' + b + '.'); },
      say: T(o.say || ('Shade ' + a + ' across ~ and ' + b + ' down. ~ The overlap is ' + a + ' × ' + b + '.')), done: T(a + ' × ' + b + ' = ' + want + '. ~ Tenths times tenths make hundredths.'), support: o.support || undefined };
  }
  function shareTool(a, n, o) {
    o = o || {}; var want = div(P(a), P(String(n)));
    return { group: o.group || 'share', dim: 'procedure', claim: 'share', kind: 'tool', tool: 'decgrid', cfg: { mode: 'share', a: a, n: n, readout: o.live ? 'live' : 'hidden' },
      check: function (st) { return !!st && st.done && Math.abs(st.result - +want) < 1e-9; }, example: { done: true }, detect: function () { return ['slip']; },
      diag: function () { return T('Share the wholes first. ~ Trade what is left over, ~ then share the tenths.'); },
      say: T(o.say || ('Share ' + a + ' equally into ' + n + ' groups.')), done: T(a + ' ÷ ' + n + ' = ' + want + '.'), support: o.support || undefined };
  }
  function measTool(a, b, o) {
    o = o || {}; var want = +div(P(a), P(b));
    return { group: o.group || 'measure', dim: 'procedure', claim: 'measure', kind: 'tool', tool: 'decgrid', cfg: { mode: 'measure', a: a, b: b, readout: o.live ? 'live' : 'hidden' },
      check: function (st) { return !!st && st.done && st.groups === want; }, example: { done: true }, detect: function () { return ['slip']; },
      diag: function () { return T('Keep ringing groups ~ until less than ' + b + ' is left.'); },
      say: T(o.say || ('How many ' + b + 's are in ' + a + '? ~ Ring groups of ' + b + '.')), done: T('There are ' + want + ' groups of ' + b + ' in ' + a + '. ~ ' + a + ' ÷ ' + b + ' = ' + want + '.'), support: o.support || undefined };
  }
  // where does the point go? the digits of a product or quotient, and an estimate
  function pointChoice(xs, op, ys, k) {
    var x = P(xs), y = P(ys), r = P(res(x, op, y)), digs = String(r.N), est = Math.round(x.v) * (op === '×' ? Math.round(y.v) : 1) / (op === '÷' ? Math.round(y.v) : 1);
    var list = [{ t: r.s }, { t: str(r.N, r.dp - 1), tag: op === '×' && x.dp && y.dp ? 'point-align' : 'place-error' }, { t: str(r.N, r.dp + 1), tag: 'place-error' }];
    var R = rot(list, k);
    return { group: 'area', dim: 'concept', claim: 'estimate', kind: 'choose', big: true, choices: R.choices, ans: R.ans, detect: R.detect, fig: eqFig(x.s + ' ' + op + ' ' + y.s + ' = <span class="g23-qm">' + digs + '</span>'),
      say: T('The digits of ' + x.s + ' ' + op + ' ' + y.s + ' are ' + digs.split('').join(' ') + '. ~ Estimate: ~ about ' + Math.round(x.v) + ' ' + op + ' ' + Math.round(y.v) + '. ~ Where does the point go?'), hint: T('About ' + est + '.'), peek: modelOf(x, op, y, 'start') || undefined, peekLabel: 'Show me a picture' };
  }
  // more or less than the number you started with?
  function sizeChoice(xs, op, ys, k) {
    var x = P(xs), y = P(ys), r = P(res(x, op, y)), more = r.v > x.v, R = rot([{ t: more ? 'More than ' + x.s : 'Less than ' + x.s }, { t: more ? 'Less than ' + x.s : 'More than ' + x.s, tag: 'bigger-smaller' }], k);
    return { group: 'measure', dim: 'concept', claim: 'size', kind: 'choose', choices: R.choices, ans: R.ans, detect: R.detect, fig: eqFig(qh(x, op, y)),
      say: T('Without working it out: ~ is ' + x.s + ' ' + op + ' ' + y.s + ' more or less than ' + x.s + '?'), peek: modelOf(x, op, y, 'start') || undefined, peekLabel: 'Show me a picture' };
  }

  /* ---------- micro-lessons ---------- */
  function microTen() {
    return { group: 'ten', dim: 'concept', support: true, micro: true, microFor: ['add-zero', 'shift-way'], screens: [
      { kind: 'talk', fig: shiftFig('3.4', '×', 10, 'done'), say: T('3.4 × 10. ~ Each place is worth ten times the place to its right, ~ so every digit moves one place left: ~ 3 ones become 3 tens, ~ 4 tenths become 4 ones. ~ 34. ~ Writing a zero on the end gives 3.40, ~ which is still 3.4.') },
      shiftTool('0.25', '×', 100, { support: true, live: true, say: 'Move the digits of 0.25 to multiply by 100.' })
    ] };
  }
  function microTimes() {
    return { group: 'times', dim: 'concept', support: true, micro: true, microFor: ['place-error'], screens: [
      { kind: 'talk', fig: timesFig(3, '0.4', 'together'), say: T('3 × 0.4 is 3 groups of 4 tenths. ~ That is 12 tenths. ~ 10 tenths make 1 whole, ~ so 12 tenths is 1.2, ~ not 0.12 ~ and not 12.') },
      timesTool(4, '0.3', { support: true, live: true, say: 'Show 4 × 0.3. ~ Put the groups together, ~ then trade.' })
    ] };
  }
  function microArea() {
    return { group: 'area', dim: 'concept', support: true, micro: true, microFor: ['point-align', 'count-places'], screens: [
      { kind: 'talk', fig: areaFig('0.3', '0.4', 'done'), say: T('0.3 × 0.4. ~ 3 tenths across, ~ 4 tenths down. ~ The overlap is 12 small squares, ~ and each small square is one hundredth. ~ So 0.3 × 0.4 = 0.12. ~ 1.2 would be bigger than both numbers, ~ but a part of a part is smaller.') },
      areaTool('0.2', '0.6', { support: true, live: true, say: 'Shade 0.2 across and 0.6 down. ~ Count the hundredths in the overlap.' })
    ] };
  }
  function microShare() {
    return { group: 'share', dim: 'concept', support: true, micro: true, microFor: ['place-error'], screens: [
      { kind: 'talk', fig: shareFig('4.8', 4, 'done'), say: T('4.8 ÷ 4. ~ Share the 4 wholes: ~ 1 each. ~ Share the 8 tenths: ~ 2 each. ~ So each group gets 1.2. ~ Estimate: ~ 4 ÷ 4 is about 1, ~ so 12 is far too big.') },
      shareTool('5.4', 3, { support: true, live: true, say: 'Share 5.4 into 3 groups. ~ Trade the leftover wholes for tenths.' })
    ] };
  }
  function microMeasure() {
    return { group: 'measure', dim: 'concept', support: true, micro: true, microFor: ['scale-one', 'bigger-smaller', 'count-places'], screens: [
      { kind: 'talk', fig: measFig('1.6', '0.2', 'done'), say: T('1.6 ÷ 0.2 asks: ~ how many 0.2s are in 1.6? ~ The grid shows 8 groups. ~ In tenths, ~ it is 16 tenths ÷ 2 tenths, ~ which is 16 ÷ 2 = 8. ~ Scale both numbers, ~ not just one. ~ And dividing by a number less than 1 gives more.') },
      measTool('1.2', '0.3', { support: true, live: true, say: 'How many 0.3s are in 1.2? ~ Ring the groups.' })
    ] };
  }
  function microTwoWays() {
    return { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: eqFig('4.8 ÷ 4 = 1.2 &nbsp; ⟷ &nbsp; 1.2 × 4 = 4.8'), say: T('Multiplying and dividing undo each other. ~ 4.8 ÷ 4 = 1.2, ~ so 1.2 × 4 should give 4.8. ~ If it does, ~ the division was right.') },
      opDial('4', '×', '1.2', { group: 'twoways', claim: 'flexible', support: true, say: 'Check: ~ 1.2 × 4 = ?' })
    ] };
  }

  /* ---------- more than one way ---------- */
  function flexShare(a, n) { var r = div(P(a), P(String(n))); return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [flexScr(shareTool(a, n)), flexScr(opDial(String(n), '×', r), T('Check by multiplying: ~ ' + r + ' × ' + n + ' = ?'))] }; }
  function flexArea(a, b) { return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [flexScr(areaTool(a, b)), flexScr(opDial(a, '×', b, { fig: eqFig(qh(P(a), '×', P(b))) }), T('Now in symbols: ~ ' + a + ' × ' + b + ' = ?'))] }; }
  function flexMeasure(a, b) {
    var x = P(a), y = P(b), A = str(x.N, x.dp - y.dp), B = String(y.N);
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [flexScr(measTool(a, b)), flexScr(opDial(A, '÷', B, { fig: eqFig(a + ' ÷ ' + b + ' = ' + A + ' ÷ ' + B + ' = <span class="g23-qm">?</span>') }), T('Multiply both by 10: ~ ' + A + ' ÷ ' + B + ' = ?'))] };
  }
  function flexEst(a, b) { return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [flexScr(pointChoice(a, '×', b, 1)), flexScr(opDial(a, '×', b), T('Now say the whole answer: ~ ' + a + ' × ' + b + ' = ?'))] }; }
  function flexSupport() { var it = shiftTool('4.5', '÷', 10, { support: true, live: true, say: 'Divide 4.5 by 10 on the chart. ~ Then think: ~ is that the same as 4.5 × 0.1?' }); it.group = 'twoways'; it.dim = 'flexible'; it.claim = 'flexible'; return it; }

  /* ---------- transfer ---------- */
  function story(say, fig, item, claim, group) { item.group = group || 'story'; item.claim = claim || 'apply'; delete item.dim; item.fig = typeof fig === 'string' ? { html: fig } : fig; item.say = T(say); return item; }
  function ico(e, name, val) { return '<span class="pv-ico">' + e + '</span>' + name + '<b>' + val + '</b>'; }

  G23.module({
    id: 'g5-dec-mult', title: 'Multiplying and dividing decimals', grade: '5', strand: 'Number and operations in base ten', icon: '✖️', retainGroups: ['ten', 'area', 'share'],
    claims: {
      'ten': 'Multiplies and divides by 10, 100, 1000, 0.1 and 0.01 by moving every digit, explained by place value (5.NBT.2)',
      'times': 'Multiplies a whole number by a decimal as equal groups, with trades (5.NBT.7)',
      'area': 'Multiplies tenths by tenths on the hundredths grid: tenths × tenths = hundredths (5.NBT.7)',
      'estimate': 'Estimates to place the point in a product or quotient',
      'share': 'Divides a decimal by a whole number by sharing, trading leftovers for the next place (5.NBT.7)',
      'measure': 'Divides by a decimal as "how many groups", and by scaling both numbers by 10 (5.NBT.7)',
      'size': 'Knows that multiplying by less than 1 gives less, and dividing by less than 1 gives more',
      'apply': 'Multiplies and divides decimals in money and measures (riyals and halalas, metres, litres)',
      'flexible': 'Works a decimal product or quotient more than one way: model and symbols, estimate and exact, or checked by the inverse'
    },
    misconceptions: {
      'bigger-smaller': { label: 'Thinks multiplying always makes bigger and dividing always makes smaller (0.5 × 8 > 8)', foundational: true, warmup: 'g5dm-measure' },
      'add-zero': { label: 'Multiplies by 10 by writing a zero on the end (3.4 × 10 = 3.40)', foundational: true, warmup: 'g5dm-ten' },
      'shift-way': { label: 'Moves the digits the wrong way or the wrong number of places (3.4 × 100 = 34)', warmup: 'g5dm-ten' },
      'point-align': { label: 'Lines up the points as in adding, so tenths × tenths gives tenths (0.3 × 0.4 = 1.2)', foundational: true, warmup: 'g5dm-area' },
      'count-places': { label: 'Counts decimal places without understanding (0.4 × 0.5 = 0.02; 1.6 ÷ 0.2 = 0.08)', warmup: 'g5dm-area' },
      'place-error': { label: 'Puts the point in the wrong place, ten times too big or small (3 × 0.4 = 0.12)', warmup: 'g5dm-area' },
      'scale-one': { label: 'Scales only one number when dividing by a decimal (1.6 ÷ 0.2 as 1.6 ÷ 2 = 0.8)', warmup: 'g5dm-measure' },
      'no-estimate': { label: 'Does not estimate, so accepts an answer far from the right size' }
    },
    probes: {
      'bigger-smaller': { confirm: [1], screen: { kind: 'choose', say: T('Quick question. ~ Is 0.5 × 8 more or less than 8?'), choices: ['Less than 8', 'More than 8: multiplying makes bigger'], ans: 0 } },
      'add-zero': { confirm: [1], screen: { kind: 'choose', big: true, say: T('Quick question. ~ 2.6 × 10 = ?'), choices: ['26', '2.60'], ans: 0 } },
      'shift-way': { confirm: [0, 2], screen: { kind: 'choose', big: true, say: T('Quick question. ~ 5.7 ÷ 10 = ?'), choices: ['57', '0.57', '570'], ans: 1 } },
      'point-align': { confirm: [0], screen: { kind: 'choose', big: true, say: T('Quick question. ~ 0.2 × 0.3 = ?'), choices: ['0.6', '0.06'], ans: 1 } },
      'count-places': { confirm: [1], screen: { kind: 'choose', big: true, say: T('Quick question. ~ 0.4 × 0.5 = ?'), choices: ['0.2', '0.02'], ans: 0 } },
      'place-error': { confirm: [1, 2], screen: { kind: 'choose', big: true, say: T('Quick question. ~ 4 × 0.6 is about 4 × 0.5 = 2. ~ Which answer fits?'), choices: ['2.4', '24', '0.24'], ans: 0 } },
      'scale-one': { confirm: [1], screen: { kind: 'choose', big: true, say: T('Quick question. ~ 2.4 ÷ 0.4 is the same as which?'), choices: ['24 ÷ 4', '2.4 ÷ 4'], ans: 0 } },
      'no-estimate': { confirm: [1], screen: { kind: 'choose', say: T('Quick question. ~ About how much is 3.9 × 2.1?'), choices: ['About 8', 'About 80'], ans: 0 } }
    },
    warmups: {
      'g5dm-ten': { title: 'Is 3.4 × 10 equal to 3.40?', skill: 'g5dm-ten',
        demo: { tool: 'decgrid', cfg: { mode: 'shift', value: '3.4', op: '×', by: 10 } },
        launch: 'Write 3.4 × 10 = 3.40. Say: "Sam added a zero, like with 34 × 10. Is that right?"',
        steps: ['Take votes. Ask: is 3.40 ten times as much as 3.4? (It is the same number.)', 'On the chart, press × 10: the 3 ones become 3 tens, the 4 tenths become 4 ones. 34.', 'Now 3.4 × 100 and 3.4 ÷ 10. Where do zeros appear, and why?'],
        talk: ['Does the point move, or do the digits?', 'Why does "add a zero" work for 34 × 10 but not for 3.4 × 10?'],
        listen: 'Listen for "every digit moves one place". "Add a zero" and "move the point" are rules without the reason.' },
      'g5dm-area': { title: 'Is 0.3 × 0.4 equal to 1.2?', skill: 'g5dm-area',
        demo: { tool: 'decgrid', cfg: { mode: 'area', a: '0.3', b: '0.4' } },
        launch: 'Write 0.3 × 0.4 on the board. Collect answers on mini whiteboards; 1.2 and 0.12 both appear.',
        steps: ['Ask: 0.3 and 0.4 are both less than 1. Can their product be more than 1?', 'On the grid, shade 3 tenths across and 4 tenths down. Count the overlap: 12 small squares.', 'Each small square is a hundredth: 0.12. Link it to 3/10 × 4/10 = 12/100.'],
        talk: ['Why does tenths times tenths make hundredths?', 'What is 0.3 of 0.4, in words?'],
        listen: 'Listen for "a part of a part". 1.2 comes from lining up the points as in adding.' },
      'g5dm-measure': { title: 'How many 0.2s are in 1.6?', skill: 'g5dm-howmany',
        demo: { tool: 'decgrid', cfg: { mode: 'measure', a: '1.6', b: '0.2' } },
        launch: 'Ask: is 1.6 ÷ 0.2 more or less than 1.6? Take a vote before anyone calculates.',
        steps: ['Read it as "how many 0.2s are in 1.6?" and ring groups on the grid: 8.', 'Write both numbers in tenths: 16 tenths ÷ 2 tenths = 16 ÷ 2 = 8.', 'Ask what 1.6 ÷ 2 gives (0.8), and why it is a different question.'],
        talk: ['Why can dividing give a bigger number?', 'Why must both numbers be multiplied by 10?'],
        listen: 'Listen for "how many groups". "Dividing makes smaller" and scaling one number are the two errors to catch.' }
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
      dialHint: T('Not quite. ~ Estimate first, ~ then place the point.'),
      solveHint: T('Not quite. ~ Picture the model.'),
      'hint_add-zero': T('Move every digit, ~ do not just write a zero.'),
      'hint_point-align': T('Tenths times tenths make hundredths.'),
      'hint_scale-one': T('Multiply both numbers by 10.'),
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
      /* 1. challenge: 0.3 × 0.4 */
      { key: 'challenge', screens: [
        { kind: 'choose', predict: true, fig: { html: shop(ico('🧵', 'fabric', '1 m by 1 m'), ico('✂️', 'piece', '0.3 m by 0.4 m')) },
          say: T('Rania has a square of fabric, ~ 1 m by 1 m. ~ Rania cuts a piece 0.3 m by 0.4 m. ~ Zaid says the piece is 1.2 of the square. ~ Malak says 0.12. ~~ Who do you think is right?'), choices: ['Zaid: 1.2', 'Malak: 0.12', 'Not sure'], after: T('Let\'s draw the square as a grid and see.') },
        { kind: 'talk', fig: areaFig('0.3', '0.4', 'done'),
          say: T('The whole square is 100 small squares. ~ 3 tenths across and 4 tenths down overlap in 12 small squares: ~ 12 hundredths. ~ Malak is right: ~ 0.12. ~ A piece cut from the square cannot be more than the whole square.') }
      ] },

      /* 2. explore: the chart and the grid */
      { key: 'explore', screens: [
        { kind: 'tool', tool: 'decgrid', cfg: { mode: 'shift', value: '3.45', op: '×', by: 100, readout: 'live' }, example: { done: true }, goal: function (st) { return !!st && st.done; },
          say: T('Multiply 3.45 by 100. ~ Each press of × 10 moves every digit one place left. ~ Watch the point.'), goalSay: T('345! ~ Two presses for 100. ~ The digits moved; ~ the point stayed after the ones.') },
        { kind: 'tool', tool: 'decgrid', cfg: { mode: 'area', a: '0.6', b: '0.7', readout: 'live' }, example: { done: true }, goal: function (st) { return !!st && st.done; },
          say: T('Now the grid. ~ Shade 0.6 across ~ and 0.7 down. ~ What does the overlap show?'), goalSay: T('42 small squares: ~ 0.6 × 0.7 = 0.42.') }
      ] },

      /* 3. discover */
      { key: 'discover', screens: [
        { kind: 'choose', ev: 'visual', claim: 'ten', big: true, fig: shiftFig('2.5', '×', 10, 'done'), say: T('Every digit of 2.5 moved one place left. ~~ What is 2.5 × 10?'),
          choices: ['25', '2.50', '250'], ans: 0, hint: T('Read the bottom row.'), right: T('25. ~ 2 ones became 2 tens, ~ and 5 tenths became 5 ones.'),
          note: 'To multiply by 10, every digit moves [one place left|one place right|a zero on].' },
        { kind: 'choose', ev: 'visual', claim: 'times', big: true, fig: timesFig(3, '0.4', 'together'), say: T('3 groups of 0.4 are together: ~ 12 tenths. ~~ What is 3 × 0.4?'),
          choices: ['1.2', '0.12', '12'], ans: 0, hint: T('10 tenths make a whole.'), right: T('1.2. ~ 12 tenths is 1 whole and 2 tenths.'),
          note: '3 × 0.4 is 3 groups of [4 tenths|4 ones|4 hundredths].' },
        { kind: 'choose', ev: 'visual', claim: 'area', big: true, fig: areaFig('0.2', '0.4', 'done'), say: T('0.2 across and 0.4 down. ~ The overlap is 8 small squares. ~~ What is 0.2 × 0.4?'),
          choices: ['0.08', '0.8', '8'], ans: 0, hint: T('Each small square is one hundredth.'), right: T('0.08. ~ 8 hundredths.'),
          note: 'Tenths times tenths make [hundredths|tenths|ones].' },
        { kind: 'choose', ev: 'visual', claim: 'estimate', big: true, fig: eqFig('2.4 × 3.1 = <span class="g23-qm">744</span>'), say: T('The digits of 2.4 × 3.1 are 7 4 4. ~ Estimate: ~ about 2 × 3 = 6. ~ Which is right?'),
          choices: ['7.44', '74.4', '0.744'], ans: 0, hint: T('Which is close to 6?'), right: T('7.44. ~ It is close to 6.'),
          note: 'To place the point, I [estimate first|line up the points|add a zero].' }
      ] },

      /* 4. notes */
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'talk', ev: null, fig: { html: '<div class="pv-shop"><div><b>× 0.1</b><small>same as ÷ 10</small></div><div><b>× 0.01</b><small>same as ÷ 100</small></div><div><b>× 10</b><small>عشرة · digits left</small></div></div>' },
          say: T('Taking a tenth of something is the same as dividing it by 10. ~ So × 0.1 moves the digits one place right, ~ just like ÷ 10.'), note: 'Multiplying by 0.1 is the same as dividing by [10|100|1].' },
        { kind: 'tool', claim: 'share', tool: 'decgrid', cfg: { mode: 'share', a: '7.2', n: 3, readout: 'live' }, check: function (st) { return !!st && st.done && st.resultM === 2400; }, example: { done: true },
          diag: function () { return T('Share the wholes, ~ trade the one left over, ~ then share the tenths.'); }, say: T('Share 7.2 into 3 equal groups.'), done: T('7.2 ÷ 3 = 2.4.'),
          note: 'A leftover whole is traded for [10 tenths|10 wholes|1 tenth].' },
        { kind: 'tool', claim: 'measure', tool: 'decgrid', cfg: { mode: 'measure', a: '1.6', b: '0.2', readout: 'live' }, check: function (st) { return !!st && st.done && st.groups === 8; }, example: { done: true },
          diag: function () { return T('Keep ringing groups of 0.2.'); }, say: T('How many 0.2s are in 1.6? ~ Ring groups of 0.2.'), done: T('8 groups. ~ 1.6 ÷ 0.2 = 8, ~ the same as 16 ÷ 2.'),
          note: 'For 1.6 ÷ 0.2, I can multiply [both numbers|only 0.2|only 1.6] by 10.' },
        { kind: 'dial', claim: 'times', fig: eqFig('4 × 0.35 = <span class="g23-qm">?</span>'), ans: 140, data: { calc: [4, '×', 35] }, dial: { places: ['t', 'o', 'd1', 'd2'], labels: LAB }, say: T('4 × 0.35 = ?'), done: T('1.40, ~ which is 1.4. ~ 4 groups of 35 hundredths is 140 hundredths.'),
          note: '4 × 0.35 is 140 [hundredths|tenths|ones].' },
        { kind: 'mynotes', ev: null, say: T('Now write your notes. ~ Tap the missing word in each one.') }
      ] },

      /* 5. guided */
      { key: 'guided', groups: ['ten', 'times', 'divide', 'mistake'], bank: [
        { group: 'ten', dim: 'procedure', claim: 'ten', screens: [
          { kind: 'choose', ev: 'guided', fig: eqFig('0.6 ÷ 100'), say: T('0.6 ÷ 100. ~ Which way do the digits move, ~ and how far?'), choices: ['2 places right', '2 places left', '1 place right'], ans: 0, hint: T('Dividing makes each digit worth less.'), right: T('Yes! ~ Two places right.') },
          Object.assign(opDial('0.6', '÷', '100'), { ev: 'guided', fig: shiftFig('0.6', '÷', 100, 'start'), say: T('So 0.6 ÷ 100 = ? ~ Zeros hold the empty places.'), done: T('0.006. ~ 6 thousandths.') })
        ] },
        { group: 'times', dim: 'procedure', claim: 'area', screens: [
          { kind: 'choose', ev: 'guided', fig: eqFig('1.2 × 0.3'), say: T('1.2 × 0.3. ~ Estimate first: ~ about 1 × 0.3. ~ About how big is the answer?'), choices: ['About 0.3', 'About 3', 'About 30'], ans: 0, hint: T('1 × 0.3 = 0.3.'), right: T('Yes! ~ About 0.3.') },
          Object.assign(opDial('1.2', '×', '0.3'), { ev: 'guided', fig: areaFig('1.2', '0.3', 'done'), say: T('Count the overlap: ~ 1.2 × 0.3 = ?'), done: T('0.36. ~ 12 tenths × 3 tenths = 36 hundredths.') })
        ] },
        { group: 'divide', dim: 'procedure', claim: 'share', screens: [
          { kind: 'choose', ev: 'guided', fig: dg({ mode: 'share', a: '5.25', n: 3, acts: ['deal-o'] }), say: T('5.25 ÷ 3. ~ Each group gets 1 whole, ~ and 2 wholes are left over. ~ What next?'), choices: ['Trade the 2 wholes for 20 tenths', 'Throw them away', 'Give them to one group'], ans: 0, hint: T('Shares must be equal.'), right: T('Yes! ~ Now there are 22 tenths to share.') },
          Object.assign(opDial('5.25', '÷', '3'), { ev: 'guided', fig: shareFig('5.25', 3, 'done'), say: T('So 5.25 ÷ 3 = ?'), done: T('1.75. ~ Check: ~ 1.75 × 3 = 5.25.') })
        ] },
        { group: 'mistake', dim: 'concept', claim: 'area', screens: [
          { kind: 'choose', ev: 'guided', fig: areaFig('0.5', '0.4', 'done'), say: T('Tariq says 0.5 × 0.4 = 0.02, ~ because 5 × 4 is 20, ~ drop the zero, ~ two places. ~~ Is that right?'), choices: ['Yes', 'No: 20 hundredths is 0.2'], ans: 1, hint: T('Count the overlap.'), right: T('Right! ~ 20 hundredths is 0.20, ~ which is 0.2.') }
        ] },
        { group: 'mistake', dim: 'concept', claim: 'measure', screens: [
          { kind: 'choose', ev: 'guided', fig: measFig('2.4', '0.4', 'done'), say: T('Mei says 2.4 ÷ 0.4 = 0.6, ~ because 2.4 ÷ 4 = 0.6. ~~ Is that right?'), choices: ['Yes', 'No: 24 ÷ 4 = 6'], ans: 1, hint: T('How many 0.4s are in 2.4?'), right: T('Right! ~ Multiply both numbers by 10.') }
        ] }
      ] },

      /* 6. on my own */
      { key: 'own', ev: 'independent', adaptive: true, groups: ['ten', 'times', 'area', 'share', 'measure', 'twoways'], bank: [
        opDial('3.45', '×', '100'), opChoice('0.7', '×', '10', 1), opDial('56', '÷', '100'), opDial('4.2', '×', '0.1'), shiftTool('0.6', '÷', 100), opChoice('8.3', '÷', '10', 2),
        opDial('2.5', '×', '10', { support: true, supportSay: 'Press × 10 in your head: ~ every digit moves one place left. ~ 2.5 × 10 = ?' }), microTen(),
        opDial('3', '×', '0.4'), opDial('4', '×', '0.35'), opChoice('5', '×', '0.3', 1), opDial('6', '×', '1.25'), timesTool(3, '0.6'),
        opDial('2', '×', '0.8', { support: true, supportSay: '2 groups of 0.8. ~ Put them together and trade. ~ 2 × 0.8 = ?' }), microTimes(),
        opDial('0.3', '×', '0.4'), opChoice('0.6', '×', '0.7', 2), opDial('1.2', '×', '0.3'), areaTool('0.5', '0.8'), pointChoice('2.4', '×', '3.1', 2), pointChoice('4.2', '×', '1.9', 1),
        opDial('0.2', '×', '0.4', { support: true, supportSay: 'Count the overlap: ~ each small square is a hundredth. ~ 0.2 × 0.4 = ?' }), microArea(),
        opDial('4.8', '÷', '4'), opDial('7.2', '÷', '3'), opChoice('9.6', '÷', '3', 1), shareTool('6.4', 4), opDial('5.25', '÷', '5'),
        opDial('3.6', '÷', '3', { support: true, supportSay: 'Share the wholes, ~ then the tenths. ~ 3.6 ÷ 3 = ?' }), microShare(),
        opChoice('1.6', '÷', '0.2', 0), opDial('3', '÷', '0.5'), opDial('2.4', '÷', '0.4'), sizeChoice('4', '÷', '0.5', 1), sizeChoice('12', '×', '0.75', 0), measTool('2.5', '0.5'),
        opDial('1.2', '÷', '0.3', { support: true, supportSay: 'How many 0.3s are in 1.2? ~ Count the groups.' }), microMeasure(),
        flexShare('4.8', 4), flexArea('0.3', '0.4'), flexMeasure('1.6', '0.2'), flexEst('2.4', '3.1'),
        flexSupport(), microTwoWays()
      ] },

      /* 7. transfer */
      { key: 'transfer', ev: 'transfer', groups: ['story', 'check'], bank: [
        story('A juice box costs 1.25 SAR. ~ Amara buys 4 for the AISR picnic. ~ How much do they cost?', shop(ico('🧃', 'one juice', '1.25 SAR'), ico('🧺', 'boxes', '4')), opDial('4', '×', '1.25'), 'apply'),
        story('Each lap of the AISR track is 0.4 km. ~ Noor runs 3 laps. ~ How far is that?', shop(ico('🏃', 'one lap', '0.4 km'), ico('🔁', 'laps', '3')), opDial('3', '×', '0.4'), 'apply'),
        story('In Lima, ~ Sofía pours 2.4 L of juice ~ equally into 3 jugs. ~ How much is in each jug?', shop(ico('🧃', 'juice', '2.4 L'), ico('🫙', 'jugs', '3')), opDial('2.4', '÷', '3'), 'apply'),
        story('In Seoul, ~ Ji-woo cuts 1.5 m of ribbon ~ into pieces 0.25 m long. ~ How many pieces?', shop(ico('🎀', 'ribbon', '1.5 m'), ico('✂️', 'each piece', '0.25 m')), opDial('1.5', '÷', '0.25'), 'apply'),
        story('A box of 10 dates in Riyadh ~ costs 0.75 SAR for each date. ~ What do 10 dates cost?', shop(ico('🌴', 'one date', '0.75 SAR'), ico('📦', 'dates', '10')), opDial('0.75', '×', '10'), 'apply'),
        story('In Manchester, ~ fabric costs 8 SAR for each metre. ~ Kwame buys 0.5 m. ~ Arjun says it costs 16 SAR, ~ and Leila says 4 SAR. ~~ Who is right?', shop(ico('🧵', 'one metre', '8 SAR'), ico('📏', 'bought', '0.5 m')),
          { kind: 'choose', choices: ['Leila: 4 SAR', 'Arjun: 16 SAR'], ans: 0, detect: function (i) { return i === 1 ? ['bigger-smaller'] : []; } }, 'size', 'check'),
        story('In Nairobi, ~ a school garden bed is 0.6 m by 0.3 m. ~ Wanjiru says its area is 1.8 m². ~~ Is that reasonable?', areaFig('0.6', '0.3', 'done'),
          { kind: 'choose', choices: ['No: it is less than 1 m², so 0.18 m²', 'Yes: 6 × 3 = 18'], ans: 0, detect: function (i) { return i === 1 ? ['point-align'] : []; } }, 'estimate', 'check')
      ] }
    ]
  });
})();
