/* Module: Adding and subtracting decimals (g5-dec-add, Grade 5, 5.NBT.7: add and subtract to hundredths). Follows the
   section "Grade 5: Adding and subtracting decimals (5.NBT.7)" of curriculum/k10/MANIPULATIVES-RESEARCH.md and builds on
   g5-decimals (place value, 10 hundredths = 1 tenth), as-algorithm (column methods with trades) and me-money.
   Key idea: like units go with like units. Tenths are added to tenths and hundredths to hundredths, so the places (and
   the points) line up, not the last digits; 10 hundredths make 1 tenth and 10 tenths make 1 whole, across the point.
   Representations, in this order: money (riyals and halalas) to motivate; the decimal grid's 'add' and 'sub' modes
   (g23/decgrid.js: wholes, tenth columns and hundredth cells on a place-value mat; combine and trade up, or take away and
   trade down, with the column record written live, empty places shown as zeros); then the column method alone, with an
   estimate to check. The open number line of the research is left to the teacher: the mat already shows each place,
   and one model plus the record kept the screens calm.
   The detective separates the research's tags: right-align (2.5 + 1.25 = 1.50), ignore-point (2.5 + 1.25 = 375),
   no-trade (0.7 + 0.5 = 0.12; 0.52 − 0.38 = 0.26), place-error (37.5 or 0.375), whole-as-tenths (3 + 1.25 = 1.55),
   no-placeholder (3 − 1.25 = 2.25) and no-estimate (accepting an answer far from the estimate).
   Contexts: riyals and halalas at the AISR shop, laban and water in litres, long jumps and ribbons in metres, dates in
   kilograms; Tokyo, Nairobi, London and Dubai for transfer. Wording is our own.
   Every answer is computed from its numbers and re-derived by g23/tools/validate.js (dials answer in hundredths: 3.75 is
   375 on the Ones, Tenths, Hundredths dials). */
(function () {
  var S = G23.S;
  var shop = G23FracKit.shop, flexScr = G23FracKit.flexScr, cyc = G23FracKit.cyc;
  var ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function w99(n) { return n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : ''); }
  function w999(n) { var h = Math.floor(n / 100), r = n % 100; if (!n) return 'zero'; return (h ? ONES[h] + ' hundred' + (r ? ' ' : '') : '') + (r ? w99(r) : ''); }

  /* ---------- numbers: { s: '2.5', H: 250 (hundredths), dp: 1 } ---------- */
  function N(s) { var p = String(s).split('.'), f = p[1] || ''; if (f.length > 2) throw new Error('g5-dec-add: more than 2 places in ' + s); return { s: String(s), H: +p[0] * 100 + +((f + '00').slice(0, 2)), dp: f.length }; }
  function fH(H, dp) { var w = Math.floor(H / 100), f = H % 100; if (dp == null) dp = f % 10 ? 2 : f ? 1 : 0; return dp ? w + '.' + ('0' + f).slice(-2).slice(0, dp) : String(w); }
  function res(a, b, op) { var v = op === '+' ? a.H + b.H : a.H - b.H; if (v < 0) throw new Error('g5-dec-add: negative ' + a.s + op + b.s); return v; }
  function sym(op) { return op === '+' ? '+' : '−'; }
  // the wrong answers each misconception gives, in hundredths: { H: tag }
  function digitsInt(x) { return x.H / Math.pow(10, 2 - x.dp); }
  function wrongs(a, b, op) {
    var W = {}, r = res(a, b, op), d = Math.max(a.dp, b.dp), add = function (v, tag) { if (v != null && v >= 0 && v !== r && Math.round(v) === v && W[v] == null) W[v] = tag; };
    if (a.dp !== b.dp) { var ra = digitsInt(a) * Math.pow(10, 2 - d), rb = digitsInt(b) * Math.pow(10, 2 - d); add(op === '+' ? ra + rb : Math.abs(ra - rb), 'right-align'); }
    if (op === '-' && a.dp < b.dp) { var tb = Math.floor(b.H / Math.pow(10, 2 - a.dp)) * Math.pow(10, 2 - a.dp); if (a.H >= tb) add(a.H - tb + (b.H - tb), 'no-placeholder'); }
    if (a.dp === 0 && b.dp > 0) add(op === '+' ? a.H / 10 + b.H : Math.abs(a.H / 10 - b.H), 'whole-as-tenths');
    if (b.dp === 0 && a.dp > 0) add(op === '+' ? a.H + b.H / 10 : a.H - b.H / 10, 'whole-as-tenths');
    var nt = noTrade(a, b, op); if (nt && nt.dp <= 2) add(nt.H, 'no-trade');
    add(r * 10, 'place-error'); if (r % 10 === 0) add(r / 10, 'place-error');
    return W;
  }
  // per place, no trade: sums written side by side, or the smaller digit taken from the larger (null if it changes nothing)
  function noTrade(a, b, op) {
    var da = [Math.floor(a.H / 100), Math.floor(a.H / 10) % 10, a.H % 10], db = [Math.floor(b.H / 100), Math.floor(b.H / 10) % 10, b.H % 10], d = Math.max(a.dp, b.dp, 1), out = [], changed = false;
    for (var i = 0; i <= d; i++) { var v = op === '+' ? da[i] + db[i] : Math.abs(da[i] - db[i]); if (i && (op === '+' ? v >= 10 : da[i] < db[i])) changed = true; out.push(String(v)); }
    if (!changed) return null;
    var s = out[0] + '.' + out.slice(1).join('');
    return s.split('.')[1].length <= 2 ? N(s) : { s: s, dp: s.split('.')[1].length };
  }
  var LAB = { t: 'Tens', o: 'Ones', d1: 'Tenths', d2: 'Hundredths' };
  function dialOf(H) { return { places: (H >= 1000 ? ['t'] : []).concat(['o', 'd1', 'd2']), labels: LAB }; }
  // the spoken form: decimals in words, symbols and units in words
  function spoken(cap) {
    return cap.replace(/(\d+)\.(\d+)/g, function (x, w, f) { return w999(+w) + ' point ' + f.split('').map(function (c) { return ONES[+c]; }).join(' '); })
      .replace(/ L\b/g, ' litres').replace(/ kg\b/g, ' kilograms').replace(/ km\b/g, ' kilometres').replace(/ m\b/g, ' metres').replace(/ SAR\b/g, ' riyals').replace(/ s\b/g, ' seconds')
      .replace(/ − /g, ' minus ').replace(/ \+ /g, ' plus ').replace(/ = \?/g, ' equals what').replace(/ = /g, ' equals ').replace(/ → /g, ' becomes ').replace(/≈/g, 'about')
      .replace(/AISR/g, 'A I S R').replace(/laban/g, 'LAH-ban').replace(/\d+/g, function (n) { return +n < 1000 ? w999(+n) : n; }).replace(/ {2,}/g, ' ').trim();
  }
  function T(cap, sp) { var s = sp || spoken(cap); return s === cap ? S(cap) : S(cap, s); }

  /* ---------- pictures ---------- */
  function mat(a, b, op, show, more) { return { tool: 'decgrid', cfg: Object.assign({ mode: op === '+' ? 'add' : 'sub', a: a.s, b: b.s, show: show || 'start' }, more || {}) }; }
  function eqFig(html) { return { html: '<div class="g23-eq">' + html + '</div>' }; }
  function q(a, b, op) { return a.s + ' ' + sym(op) + ' ' + b.s + ' = <span class="g23-qm">?</span>'; }
  // a column layout as text (for choices): lined up at the point, or with the last digits lined up
  function colHTML(x, y, op, right) {
    var pad = function (n, l) { return new Array(Math.max(0, l - n.length) + 1).join('&nbsp;') + n; };
    if (right) { var L = Math.max(x.s.length, y.s.length) + 1; return '<span style="font-family:ui-monospace,Menlo,monospace;white-space:pre;line-height:1.1;display:inline-block;text-align:right">' + pad(x.s, L) + '<br>' + sym(op) + pad(y.s, L - 1) + '</span>'; }
    var w = Math.max(x.s.split('.')[0].length, y.s.split('.')[0].length), d = Math.max(x.dp, y.dp);
    var f = function (z) { var p = z.s.split('.'); return pad(p[0], w) + (d ? (p[1] != null ? '.' + p[1] : '&nbsp;') + new Array(d - (p[1] || '').length + 1).join('&nbsp;') : ''); };
    return '<span style="font-family:ui-monospace,Menlo,monospace;white-space:pre;line-height:1.1;display:inline-block">&nbsp;' + f(x) + '<br>' + sym(op) + f(y) + '</span>';
  }
  function rot(list, k) { var c = cyc(list, k); return { choices: c.choices.map(function (o) { return o.t; }), ans: c.ans, detect: function (i) { var o = c.choices[i]; return !o || i === c.ans ? [] : [o.tag || 'slip']; } }; }

  /* ---------- items ---------- */
  function sumDial(sa, sb, op, o) { // a column sum or difference on the dials
    o = o || {}; var a = N(sa), b = N(sb), r = res(a, b, op), W = wrongs(a, b, op);
    var it = { group: o.group || (op === '+' ? 'add' : 'sub'), dim: 'procedure', claim: o.claim || (op === '+' ? 'add' : 'sub'), kind: 'dial', ans: r, data: { calc: [a.H, op === '+' ? '+' : '−', b.H] }, dial: dialOf(r),
      fig: eqFig(q(a, b, op)), say: T(o.say || (a.s + ' ' + sym(op) + ' ' + b.s + ' = ?')),
      detect: function (v) { return W[v] ? [W[v]] : ['slip']; }, peek: mat(a, b, op, 'start'), peekLabel: 'Show me the pieces' };
    if (o.fig) it.fig = o.fig;
    if (o.support) { it.support = true; it.fig = mat(a, b, op, 'start'); delete it.peek; it.say = T('Line up the places. ~ ' + (op === '+' ? 'Add' : 'Subtract') + ' hundredths, ~ then tenths, ~ then ones. ~ ' + a.s + ' ' + sym(op) + ' ' + b.s + ' = ?'); }
    return it;
  }
  function modelDial(sa, sb, op, support) { // read the total (or what is left) from the mat
    var a = N(sa), b = N(sb), it = sumDial(sa, sb, op, { group: 'model', claim: 'model' });
    it.fig = mat(a, b, op, op === '+' ? 'start' : 'start', { record: false }); it.peek = mat(a, b, op, op === '+' ? 'together' : 'start'); it.peekLabel = op === '+' ? 'Show me them together' : 'Show me the column';
    it.say = T(op === '+' ? 'The mat shows ' + a.s + ' and ' + b.s + '. ~ What is the total?' : 'The mat shows ' + a.s + '. ~ Take away ' + b.s + '. ~ What is left?');
    if (support) { it.support = true; it.fig = mat(a, b, op, op === '+' ? 'together' : 'start'); delete it.peek; it.say = T(op === '+' ? 'They are together now. ~ Trade 10 hundredths for 1 tenth if you can. ~ What is the total?' : 'Take away hundredths, ~ tenths, ~ then ones. ~ What is left?'); }
    return it;
  }
  function matTool(sa, sb, op, o) { // do it on the mat (always completable: every move is a valid one)
    o = o || {}; var a = N(sa), b = N(sb), r = res(a, b, op) * 10;
    var it = { group: o.group || 'model', dim: 'procedure', claim: o.claim || 'trade', kind: 'tool', tool: 'decgrid', cfg: { mode: op === '+' ? 'add' : 'sub', a: a.s, b: b.s, readout: o.live ? 'live' : 'hidden' },
      check: function (st) { return !!st && st.done && st.resultM === r; }, example: { done: true }, detect: function () { return ['slip']; },
      diag: function (st) { return T(op === '+' ? (st && !st.combined ? 'Put them together first.' : 'Trade 10 of a place for 1 of the next.') : 'Take away one place at a time. ~ Not enough? ~ Trade 1 from the next place.'); },
      say: T(o.say || (op === '+' ? 'Add ' + a.s + ' and ' + b.s + ' on the mat. ~ Put them together, ~ then trade.' : 'Take away ' + b.s + ' from ' + a.s + ' on the mat.')),
      done: T(a.s + ' ' + sym(op) + ' ' + b.s + ' = ' + fH(r / 10) + '.') };
    if (o.support) it.support = true;
    return it;
  }
  function lineChoice(sa, sb, op, k) { // which layout lines up the places?
    var a = N(sa), b = N(sb), right = colHTML(a, b, op, false), wrong = colHTML(a, b, op, true);
    var r = rot([{ t: 'A' }, { t: 'B', tag: a.dp === 0 || b.dp === 0 ? 'whole-as-tenths' : 'right-align' }], k);
    var first = r.ans === 0 ? right : wrong, second = r.ans === 0 ? wrong : right;
    return { group: 'add', dim: 'concept', claim: 'columns', kind: 'choose', big: true, choices: r.choices, ans: r.ans, detect: r.detect,
      fig: { html: '<div class="pv-shop" style="font-size:24px"><div><small>A</small><b style="font-weight:900">' + first + '</b></div><div><small>B</small><b style="font-weight:900">' + second + '</b></div></div>' },
      say: T('To work out ' + a.s + ' ' + sym(op) + ' ' + b.s + ', ~ which layout lines up the places?'), peek: mat(a, b, op, 'start'), peekLabel: 'Show me the pieces' };
  }
  function zeroChoice(s, k) { // 3 written to line up with hundredths
    var x = N(s), w = x.s.split('.')[0], two = fH(x.H, 2);
    var opts = [{ t: two }, { t: '0.0' + w.slice(-1), tag: 'right-align' }, { t: '0.' + w.slice(-1) + '0', tag: 'whole-as-tenths' }];
    var r = rot(opts, k);
    return { group: 'whole', dim: 'concept', claim: 'whole', kind: 'choose', big: true, choices: r.choices, ans: r.ans, detect: r.detect,
      fig: eqFig(x.s + ' = <span class="g23-qm">?</span> <span style="font-size:.5em">with hundredths</span>'), say: T('Write ' + x.s + ' with tenths and hundredths, ~ to line it up with 1.25.'), peek: mat(x, N('1.25'), '-', 'start'), peekLabel: 'Show me the column' };
  }
  function estDial(sa, sb, op) { // round each to the nearest whole, then add or subtract
    var a = N(sa), b = N(sb), ra = Math.round(a.H / 100), rb = Math.round(b.H / 100), e = op === '+' ? ra + rb : ra - rb;
    if (e < 0) throw new Error('g5-dec-add: estimate below 0');
    var tr = op === '+' ? Math.floor(a.H / 100) + Math.floor(b.H / 100) : null, alt = {}; if (tr != null && tr !== e) alt[tr] = 'no-estimate';
    return { group: 'estimate', dim: 'procedure', claim: 'estimate', kind: 'dial', ans: e, data: { calc: [ra, op === '+' ? '+' : '−', rb] }, dial: { places: ['t', 'o'] },
      fig: eqFig(a.s + ' ' + sym(op) + ' ' + b.s + ' ≈ <span class="g23-qm">?</span>'), say: T('Estimate: ~ round each number to the nearest whole. ~ About how much is ' + a.s + ' ' + sym(op) + ' ' + b.s + '?'),
      detect: function (v) { return alt[v] ? [alt[v]] : ['slip']; }, peek: mat(a, b, op, 'start', { record: false }), peekLabel: 'Show me the pieces' };
  }
  function reasonChoice(sa, sb, op, k) { // which answer is reasonable? (the others: a place error and the right-align or no-trade answer)
    var a = N(sa), b = N(sb), r = res(a, b, op), W = wrongs(a, b, op), opts = [{ t: fH(r) }], used = {}; used[r] = 1;
    Object.keys(W).forEach(function (h) { if (opts.length < 3 && !used[h] && W[h] !== 'place-error') { used[h] = 1; opts.push({ t: fH(+h), tag: W[h] }); } });
    if (!used[r * 10]) opts.push({ t: fH(r * 10), tag: 'place-error' });
    var r2 = rot(opts.slice(0, 3).map(function (o, i) { return i ? { t: o.t, tag: o.tag } : o; }), k);
    return { group: 'estimate', dim: 'concept', claim: 'estimate', kind: 'choose', big: true, choices: r2.choices, ans: r2.ans, detect: function (i) { var t = r2.detect(i); return t.length && t[0] !== 'slip' ? [t[0] === 'place-error' ? 'place-error' : t[0]] : t; },
      fig: eqFig(q(a, b, op)), say: T('Estimate first. ~ Which answer is reasonable for ' + a.s + ' ' + sym(op) + ' ' + b.s + '?'), peek: mat(a, b, op, 'start', { record: false }), peekLabel: 'Show me the pieces' };
  }
  function tradeChoice(sa, sb, k) { // 0.7 + 0.5 = ? (no trade gives 0.12)
    var a = N(sa), b = N(sb), r = res(a, b, '+'), nt = noTrade(a, b, '+');
    var r2 = rot([{ t: fH(r) }, { t: nt.s, tag: 'no-trade' }, { t: fH(r * 10), tag: 'place-error' }], k);
    return { group: 'model', dim: 'concept', claim: 'trade', kind: 'choose', big: true, choices: r2.choices, ans: r2.ans, detect: r2.detect, fig: eqFig(q(a, b, '+')),
      say: T(a.s + ' + ' + b.s + ' = ?'), peek: mat(a, b, '+', 'together'), peekLabel: 'Show me them together' };
  }

  /* ---------- micro-lessons ---------- */
  function microTrade() {
    return { group: 'model', dim: 'concept', support: true, micro: true, microFor: ['no-trade'], screens: [
      { kind: 'talk', fig: mat(N('0.48'), N('0.75'), '+', 'together'), say: T('Together there are 11 tenths and 13 hundredths. ~ A place can only hold 9. ~ 10 hundredths make 1 tenth, ~ and 10 tenths make 1 whole. ~ So it is 1.23, ~ not 0.1113.') },
      matTool('0.36', '0.57', '+', { support: true, live: true, say: 'Put them together, ~ then trade 10 hundredths for 1 tenth.' })
    ] };
  }
  function microAlign() {
    return { group: 'add', dim: 'concept', support: true, micro: true, microFor: ['right-align', 'ignore-point', 'place-error'], screens: [
      { kind: 'talk', fig: mat(N('2.5'), N('1.25'), '+', 'done'), say: T('2.5 is 2 ones and 5 tenths. ~ The 5 tenths must sit under the 2 tenths of 1.25, ~ not under the 5 hundredths. ~ Line up the points, ~ and write 2.5 as 2.50. ~ 2.5 + 1.25 = 3.75.') },
      sumDial('3.6', '2.15', '+', { support: true, group: 'add' })
    ] };
  }
  function microSubTrade() {
    return { group: 'sub', dim: 'concept', support: true, micro: true, microFor: ['no-trade', 'right-align'], screens: [
      { kind: 'talk', fig: mat(N('0.52'), N('0.38'), '-', 'done'), say: T('0.52 − 0.38. ~ There are only 2 hundredths, ~ and we need to take 8. ~ Trade 1 tenth for 10 hundredths: ~ now 12 hundredths. ~ 12 − 8 = 4. ~ Taking 2 from 8 instead is not allowed.') },
      matTool('0.63', '0.27', '-', { support: true, group: 'sub', live: true, say: 'Take away 0.27. ~ Trade a tenth when there are not enough hundredths.' })
    ] };
  }
  function microZero() {
    return { group: 'whole', dim: 'concept', support: true, micro: true, microFor: ['no-placeholder', 'whole-as-tenths'], screens: [
      { kind: 'talk', fig: mat(N('3'), N('1.25'), '-', 'done'), say: T('3 is 3 wholes: ~ 3.00. ~ The point goes after the ones, ~ and the zeros hold the tenths and hundredths. ~ Now there is something to trade: ~ 1 whole is 10 tenths, ~ 1 tenth is 10 hundredths. ~ 3 − 1.25 = 1.75, ~ not 2.25.') },
      matTool('4', '1.6', '-', { support: true, group: 'whole', live: true, say: 'Take away 1.6 from 4 wholes. ~ Trade a whole for 10 tenths.' })
    ] };
  }
  function microEst() {
    return { group: 'estimate', dim: 'concept', support: true, micro: true, microFor: ['no-estimate', 'place-error'], screens: [
      { kind: 'talk', fig: eqFig('2.5 + 1.25 ≈ 3 + 1 = 4'), say: T('Before you add, ~ estimate. ~ 2.5 is about 3 ~ and 1.25 is about 1. ~ So the answer is about 4. ~ 1.50 and 37.5 are too far away: ~ something went wrong.') },
      { kind: 'choose', big: true, fig: eqFig('6.8 + 2.35 = <span class="g23-qm">?</span>'), say: T('Which answer is reasonable for 6.8 + 2.35?'), choices: ['9.15', '91.5', '3.03'], ans: 0, hint: T('About 7 + 2.'), right: T('Yes: ~ about 9, ~ and 9.15 is close.') }
    ] };
  }
  function microTwoWays() {
    return { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: mat(N('1.75'), N('1.25'), '+', 'start'), say: T('3 − 1.25 = 1.75. ~ Check by adding back: ~ 1.75 + 1.25. ~ If you get 3, ~ the subtraction was right.') },
      sumDial('1.75', '1.25', '+', { group: 'twoways', claim: 'flexible', support: true })
    ] };
  }

  /* ---------- more than one way ---------- */
  function flexMat(sa, sb, op) { var a = N(sa), b = N(sb); return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [flexScr(matTool(sa, sb, op)), flexScr(sumDial(sa, sb, op), T('Now with the column method: ~ ' + a.s + ' ' + sym(op) + ' ' + b.s + ' = ?'))] }; }
  function flexCheck(sa, sb) { var a = N(sa), b = N(sb), r = fH(res(a, b, '-')); return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [flexScr(sumDial(sa, sb, '-')), flexScr(sumDial(r, sb, '+'), T('Check by adding back: ~ ' + r + ' + ' + b.s + ' = ?'))] }; }
  function flexEst(sa, sb, op) { var a = N(sa), b = N(sb); return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [flexScr(estDial(sa, sb, op)), flexScr(sumDial(sa, sb, op), T('Now the exact answer: ~ ' + a.s + ' ' + sym(op) + ' ' + b.s + ' = ?'))] }; }
  function flexSupport() { var it = matTool('1.5', '0.75', '+', { support: true, live: true, say: 'Add 1.5 and 0.75 on the mat. ~ Watch the column record grow as you trade.' }); it.group = 'twoways'; it.dim = 'flexible'; it.claim = 'flexible'; return it; }

  /* ---------- transfer ---------- */
  function money(ids) { return { tool: 'money', cfg: { currency: 'SAR', start: ids } }; }
  function story(say, fig, item, claim, group) { item.group = group || 'story'; item.claim = claim || 'apply'; delete item.dim; item.fig = typeof fig === 'string' ? { html: fig } : fig; item.say = T(say); return item; }

  G23.module({
    id: 'g5-dec-add', title: 'Adding and subtracting decimals', grade: '5', strand: 'Number and operations in base ten', icon: '➕', retainGroups: ['add', 'sub', 'whole'],
    claims: {
      'model': 'Adds and subtracts decimals to hundredths with pieces on a place-value mat (wholes, tenths, hundredths) and money',
      'trade': 'Trades across the decimal point: 10 hundredths make 1 tenth and 10 tenths make 1 whole, and back again (5.NBT.7)',
      'columns': 'Lines up the places and the points in the column method, not the last digits',
      'add': 'Adds decimals to hundredths with the column method, with trades (5.NBT.7)',
      'sub': 'Subtracts decimals to hundredths with the column method, trading down where needed (5.NBT.7)',
      'whole': 'Adds and subtracts whole numbers and decimals, writing 3 as 3.00 so every place has a digit',
      'estimate': 'Estimates with whole numbers to predict and check a decimal sum or difference',
      'apply': 'Adds and subtracts amounts of money (riyals and halalas) and measurements (metres, litres, kilograms)',
      'flexible': 'Works a decimal sum or difference more than one way: on the mat and in columns, estimate and exact, or checked by the inverse'
    },
    misconceptions: {
      'right-align': { label: 'Lines up the last digits, not the places (2.5 + 1.25 = 1.50)', foundational: true, warmup: 'g5da-line' },
      'ignore-point': { label: 'Works with the digits as whole numbers and loses the point (2.5 + 1.25 = 375)', warmup: 'g5da-line' },
      'no-trade': { label: 'Does not trade across the point (0.7 + 0.5 = 0.12; 0.52 − 0.38 = 0.26)', foundational: true, warmup: 'g5da-trade' },
      'place-error': { label: 'Puts the point in the wrong place, so the answer is ten times too big or small (37.5 for 3.75)', warmup: 'g5da-line' },
      'whole-as-tenths': { label: 'Lines a whole number up with the tenths, treating 3 as 0.3 (3 + 1.25 = 1.55)', warmup: 'g5da-zero' },
      'no-placeholder': { label: 'Leaves empty places blank instead of writing zeros (3 − 1.25 = 2.25)', foundational: true, warmup: 'g5da-zero' },
      'no-estimate': { label: 'Does not estimate, so accepts an answer far from the right size' }
    },
    probes: {
      'right-align': { confirm: [1], screen: { kind: 'choose', say: T('Quick question. ~ To add 2.5 and 1.25, ~ what goes under the 5 in 2.5?'), choices: ['The 2 of 1.25: both are tenths', 'The 5 of 1.25: the last digits line up'], ans: 0 } },
      'ignore-point': { confirm: [1], screen: { kind: 'choose', big: true, say: T('Quick question. ~ 1.4 + 2.3 = ?'), choices: ['3.7', '37'], ans: 0 } },
      'no-trade': { confirm: [0], screen: { kind: 'choose', big: true, say: T('Quick question. ~ 0.8 + 0.4 = ?'), choices: ['0.12', '1.2'], ans: 1 } },
      'place-error': { confirm: [1, 2], screen: { kind: 'choose', big: true, say: T('Quick question. ~ 4.2 + 1.5 is about 4 + 2. ~ Which answer fits?'), choices: ['5.7', '57', '0.57'], ans: 0 } },
      'whole-as-tenths': { confirm: [0], screen: { kind: 'choose', big: true, say: T('Quick question. ~ 2 + 0.45 = ?'), choices: ['0.65', '2.45'], ans: 1 } },
      'no-placeholder': { confirm: [0], screen: { kind: 'choose', big: true, say: T('Quick question. ~ 5 − 1.5 = ?'), choices: ['4.5', '3.5'], ans: 1 } },
      'no-estimate': { confirm: [1], screen: { kind: 'choose', say: T('Quick question. ~ About how much is 3.9 + 4.2?'), choices: ['About 8', 'About 80'], ans: 0 } }
    },
    warmups: {
      'g5da-line': { title: 'Is 2.5 + 1.25 equal to 1.50?', skill: 'g5-dec-add',
        demo: { tool: 'decgrid', cfg: { mode: 'add', a: '2.5', b: '1.25' } },
        launch: 'Write 2.5 + 1.25 with the 5 under the 5 and the answer 1.50. Say: "Lina lined up the last digits. Is she right?"',
        steps: ['Take votes, then ask for an estimate: about 3 + 1.', 'Put both on the mat: 2 wholes and 5 tenths, 1 whole, 2 tenths and 5 hundredths. Put them together.', 'Write the column with the points lined up and 2.5 as 2.50: 3.75.'],
        talk: ['Why can the 5 tenths not sit under the 5 hundredths?', 'How does the estimate tell you 1.50 is wrong?'],
        listen: 'Listen for "tenths with tenths" and "line up the points". "Line up the right-hand digits" is the whole-number rule carried over.' },
      'g5da-trade': { title: 'What is 0.48 + 0.75?', skill: 'g5-dec-add',
        demo: { tool: 'decgrid', cfg: { mode: 'add', a: '0.48', b: '0.75' } },
        launch: 'Ask for 0.7 + 0.5 on mini whiteboards. Collect answers; 0.12 and 1.2 usually both appear.',
        steps: ['On the mat, 7 tenths and 5 tenths make 12 tenths: trade 10 of them for a whole. 1.2.', 'Now 0.48 + 0.75: together, 11 tenths and 13 hundredths.', 'Trade 10 hundredths for a tenth, then 10 tenths for a whole: 1.23. Point to each little 1 in the record.'],
        talk: ['What does the little 1 above the tenths stand for?', 'Why is 0.12 too small for 0.7 + 0.5?'],
        listen: 'Listen for "ten of these make one of the next". Answers like 0.12 or 0.1113 write each place\'s total without trading.' },
      'g5da-zero': { title: 'What is 3 − 1.25?', skill: 'g5-dec-add',
        demo: { tool: 'decgrid', cfg: { mode: 'sub', a: '3', b: '1.25' } },
        launch: 'Write 3 − 1.25. Ask for an answer and a reason. 2.25 is common.',
        steps: ['Write 3 as 3.00: the point after the ones, zeros in the empty places.', 'On the mat, there are no hundredths to take 5 from: trade a whole for 10 tenths, then a tenth for 10 hundredths.', 'Take away 5 hundredths, 2 tenths and 1 whole: 1.75. Check: 1.75 + 1.25 = 3.'],
        talk: ['Where is the point in 3?', 'Why is 2.25 too big? Add it back to check.'],
        listen: 'Listen for "3 is 3.00". 2.25 brings the 25 down because the empty places were left blank.' }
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
      dialHint: T('Not quite. ~ Line up the places: ~ ones, ~ tenths, ~ hundredths.'),
      solveHint: T('Not quite. ~ Picture the pieces.'),
      'hint_right-align': T('Line up the points, ~ not the last digits.'),
      'hint_no-trade': T('10 hundredths make 1 tenth. ~ 10 tenths make 1 whole.'),
      'hint_no-placeholder': T('Write the zeros: ~ 3 is 3.00.'),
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
      /* 1. challenge: 2.5 + 1.25 with the last digits lined up */
      { key: 'challenge', screens: [
        { kind: 'choose', predict: true, fig: { html: shop('<span class="pv-ico">🥛</span>laban<b>2.5 SAR</b>', '<span class="pv-ico">🥐</span>croissant<b>1.25 SAR</b>') },
          say: T('At the AISR shop, ~ laban costs 2.5 SAR ~ and a croissant 1.25 SAR. ~ Omar lines up the last digits ~ and gets 1.50 SAR for both. ~ Huda gets 3.75 SAR. ~~ Who do you think is right?'), choices: ['Omar: 1.50 SAR', 'Huda: 3.75 SAR', 'Not sure'], after: T('Let\'s put both amounts on the mat and see.') },
        { kind: 'talk', fig: mat(N('2.5'), N('1.25'), '+', 'done'),
          say: T('2.5 is 2 wholes and 5 tenths. ~ 1.25 is 1 whole, ~ 2 tenths ~ and 5 hundredths. ~ Tenths go with tenths: ~ 3 wholes, ~ 7 tenths, ~ 5 hundredths. ~ Huda is right: ~ 3.75 SAR. ~ Omar put tenths under hundredths.') }
      ] },

      /* 2. explore: the mat */
      { key: 'explore', screens: [
        { kind: 'tool', tool: 'decgrid', cfg: { mode: 'add', a: '0.48', b: '0.75', readout: 'live' }, example: { done: true }, goal: function (st) { return !!st && st.done; },
          say: T('Add 0.48 and 0.75. ~ Put them together, ~ then trade. ~ Watch the column method on the right.'), goalSay: T('1.23! ~ 13 hundredths: ~ trade 10 for a tenth. ~ 12 tenths: ~ trade 10 for a whole. ~ Each little 1 is a trade.') },
        { kind: 'tool', tool: 'decgrid', cfg: { mode: 'sub', a: '3', b: '1.25', readout: 'live' }, example: { done: true }, goal: function (st) { return !!st && st.done; },
          say: T('Now take away 1.25 from 3. ~ There are no hundredths. ~ What can you trade?'), goalSay: T('1.75. ~ 3 became 2 wholes, ~ 9 tenths ~ and 10 hundredths: ~ still 3.') }
      ] },

      /* 3. discover: trade across the point, line up, estimate */
      { key: 'discover', screens: [
        { kind: 'choose', ev: 'visual', claim: 'trade', big: true, fig: mat(N('0.7'), N('0.5'), '+', 'together', { record: false }), say: T('7 tenths and 5 tenths make 12 tenths. ~~ What is 0.7 + 0.5?'),
          choices: ['1.2', '0.12', '12'], ans: 0, hint: T('10 tenths make a whole.'), right: T('1.2. ~ 10 of the 12 tenths make 1 whole, ~ and 2 tenths are left.'),
          note: '10 tenths make [1 whole|1 hundredth|10 wholes].' },
        { kind: 'choose', ev: 'visual', claim: 'columns', fig: { html: '<div class="pv-shop" style="font-size:24px"><div><small>A</small><b>' + colHTML(N('4.3'), N('2.15'), '+', true) + '</b></div><div><small>B</small><b>' + colHTML(N('4.3'), N('2.15'), '+', false) + '</b></div></div>' },
          say: T('Which layout is right for 4.3 + 2.15?'), choices: ['A', 'B'], ans: 1, hint: T('Where are the tenths in each number?'), right: T('B. ~ The points line up, ~ so tenths sit under tenths.'),
          note: 'Line up the [decimal points|last digits|first digits].' },
        { kind: 'choose', ev: 'visual', claim: 'estimate', big: true, fig: eqFig('4.3 + 2.15 ≈ <span class="g23-qm">?</span>'), say: T('Estimate: ~ 4.3 is about 4, ~ 2.15 is about 2. ~ About how much is 4.3 + 2.15?'),
          choices: ['About 6', 'About 60', 'About 0.6'], ans: 0, hint: T('4 + 2.'), right: T('About 6. ~ So 6.45 makes sense, ~ and 2.58 does not.'),
          note: 'An estimate tells me if my answer is [about the right size|exactly right|in a story].' }
      ] },

      /* 4. notes */
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'talk', ev: null, fig: { html: '<div class="pv-shop"><div><b>1 riyal</b><small>ريال · 100 halalas</small></div><div><b>0.1 SAR</b><small>10 halalas</small></div><div><b>0.01 SAR</b><small>هللة · 1 halala</small></div></div>' },
          say: T('1 riyal is 100 halalas. ~ So 10 halalas is a tenth of a riyal, ~ and 1 halala is a hundredth.'), note: '10 halalas is [one tenth|one hundredth|ten] of a riyal.' },
        { kind: 'tool', claim: 'sub', tool: 'decgrid', cfg: { mode: 'sub', a: '5.3', b: '2.17', readout: 'live' }, check: function (st) { return !!st && st.done && st.resultM === 3130; }, example: { done: true },
          diag: function () { return T('Hundredths first: ~ there are none, ~ so trade a tenth.'); }, say: T('Take away 2.17 from 5.3. ~ 5.3 is 5.30.'), done: T('5.3 − 2.17 = 3.13.'),
          note: 'When there are not enough hundredths, trade [1 tenth for 10 hundredths|1 hundredth for a tenth|nothing].' },
        { kind: 'choose', claim: 'whole', big: true, fig: eqFig('6 = <span class="g23-qm">?</span>'), say: T('To line 6 up with 2.75, ~ how do we write 6?'), choices: ['6.00', '0.06', '0.60'], ans: 0, hint: T('The point goes after the ones.'), right: T('6.00. ~ The zeros hold the tenths and hundredths.'),
          note: 'A whole number has its point after the [ones|first digit|tenths].' },
        { kind: 'dial', claim: 'add', fig: eqFig('3.6 + 2.75 = <span class="g23-qm">?</span>'), ans: 635, data: { calc: [360, '+', 275] }, dial: dialOf(635), say: T('3.6 + 2.75 = ? ~ Line up the points first.'), done: T('6.35. ~ 6 tenths and 7 tenths make 13 tenths: ~ trade 10 for a whole.'),
          note: 'Add hundredths to hundredths and tenths to [tenths|hundredths|ones].' },
        { kind: 'mynotes', ev: null, say: T('Now write your notes. ~ Tap the missing word in each one.') }
      ] },

      /* 5. guided */
      { key: 'guided', groups: ['add', 'sub', 'whole', 'mistake'], bank: [
        { group: 'add', dim: 'procedure', claim: 'add', screens: [
          { kind: 'choose', ev: 'guided', fig: eqFig('5.6 + 1.45'), say: T('5.6 + 1.45. ~ First, ~ how do we write 5.6 to line it up?'), choices: ['5.60', '0.56', '5.06'], ans: 0, hint: T('A zero after the last digit changes nothing.'), right: T('Yes! ~ 5.60.') },
          { kind: 'dial', ev: 'guided', fig: { tool: 'decgrid', cfg: { mode: 'add', a: '5.6', b: '1.45', show: 'start' } }, ans: 705, data: { calc: [560, '+', 145] }, dial: dialOf(705), say: T('Now add: ~ 5.60 + 1.45 = ?'), done: T('7.05. ~ 10 tenths made a whole, ~ so the tenths digit is 0.') }
        ] },
        { group: 'sub', dim: 'procedure', claim: 'sub', screens: [
          { kind: 'choose', ev: 'guided', fig: { tool: 'decgrid', cfg: { mode: 'sub', a: '0.52', b: '0.38', show: 'start' } }, say: T('0.52 − 0.38. ~ There are 2 hundredths. ~ We must take 8. ~ What do we do?'), choices: ['Trade 1 tenth for 10 hundredths', 'Take 2 from 8 instead', 'Take 8 from the tenths'], ans: 0, hint: T('A tenth is 10 hundredths.'), right: T('Yes! ~ Now there are 12 hundredths.') },
          { kind: 'dial', ev: 'guided', fig: eqFig('0.52 − 0.38 = <span class="g23-qm">?</span>'), ans: 14, data: { calc: [52, '−', 38] }, dial: dialOf(14), say: T('So 0.52 − 0.38 = ?'), done: T('0.14.') }
        ] },
        { group: 'whole', dim: 'procedure', claim: 'whole', screens: [
          { kind: 'choose', ev: 'guided', fig: eqFig('4 − 1.35'), say: T('4 − 1.35. ~ How do we write 4?'), choices: ['4.00', '0.4', '0.04'], ans: 0, hint: T('The point goes after the ones.'), right: T('Yes! ~ 4.00.') },
          { kind: 'dial', ev: 'guided', fig: { tool: 'decgrid', cfg: { mode: 'sub', a: '4', b: '1.35', show: 'start' } }, ans: 265, data: { calc: [400, '−', 135] }, dial: dialOf(265), say: T('4.00 − 1.35 = ?'), done: T('2.65. ~ Check: ~ 2.65 + 1.35 = 4.') }
        ] },
        { group: 'mistake', dim: 'concept', claim: 'columns', screens: [
          { kind: 'choose', ev: 'guided', fig: mat(N('3.4'), N('1.25'), '+', 'done'), say: T('Sami says 3.4 + 1.25 = 1.59, ~ because he lined up the last digits. ~~ Is he right?'), choices: ['Yes', 'No: 4 tenths go with 2 tenths, so 4.65'], ans: 1, hint: T('Estimate: ~ about 3 + 1.'), right: T('Right! ~ Line up the points.') }
        ] },
        { group: 'mistake', dim: 'concept', claim: 'whole', screens: [
          { kind: 'choose', ev: 'guided', fig: mat(N('5'), N('2.4'), '-', 'done'), say: T('Mona says 5 − 2.4 = 3.4. ~~ Is she right?'), choices: ['Yes', 'No: 5 is 5.0, so 5.0 − 2.4 = 2.6'], ans: 1, hint: T('Check: ~ 3.4 + 2.4 = ?'), right: T('Right! ~ Write the zero, ~ then trade.') }
        ] }
      ] },

      /* 6. on my own */
      { key: 'own', ev: 'independent', adaptive: true, groups: ['model', 'add', 'sub', 'whole', 'estimate', 'twoways'], bank: [
        modelDial('0.46', '0.38', '+'), tradeChoice('0.8', '0.6', 1), modelDial('1.53', '0.29', '-'), tradeChoice('0.9', '0.4', 2), modelDial('0.65', '0.27', '+', true), microTrade(),
        sumDial('2.5', '1.25', '+'), lineChoice('6.4', '2.35', '+', 1), sumDial('4.68', '2.57', '+'), sumDial('3.7', '0.85', '+'), lineChoice('5.2', '1.46', '+', 0), sumDial('1.6', '2.25', '+', { support: true }), microAlign(),
        sumDial('0.52', '0.38', '-'), sumDial('6.45', '2.7', '-'), sumDial('7.3', '4.16', '-'), sumDial('5.24', '1.68', '-'), sumDial('0.83', '0.47', '-', { support: true }), microSubTrade(),
        sumDial('3', '1.25', '-', { group: 'whole', claim: 'whole' }), sumDial('4', '0.65', '+', { group: 'whole', claim: 'whole' }), sumDial('5.75', '3', '-', { group: 'whole', claim: 'whole' }), zeroChoice('3', 1), sumDial('6', '2.4', '-', { group: 'whole', claim: 'whole' }), sumDial('2', '0.75', '-', { group: 'whole', claim: 'whole', support: true }), microZero(),
        estDial('4.8', '2.95', '+'), reasonChoice('6.4', '2.15', '+', 1), estDial('7.2', '3.9', '-'), reasonChoice('5.3', '2.17', '-', 2), Object.assign(estDial('2.6', '1.4', '+'), { support: true, peek: undefined, say: T('2.6 is about 3, ~ and 1.4 is about 1. ~ About how much is 2.6 + 1.4?') }), microEst(),
        flexMat('0.56', '0.68', '+'), flexCheck('3', '1.25'), flexEst('5.4', '2.75', '+'), flexMat('4.2', '1.65', '-'),
        flexSupport(), microTwoWays()
      ] },

      /* 7. transfer: money and measures in new settings */
      { key: 'transfer', ev: 'transfer', groups: ['story', 'check'], bank: [
        story('Dana buys a juice for 3.5 SAR ~ and a sandwich for 7.25 SAR. ~ How much does she spend?', money(['n5', 'r2', 'r1', 'h50', 'h25']), sumDial('3.5', '7.25', '+'), 'apply'),
        story('Yusuf pays with a 10-riyal note ~ for a book that costs 6.45 SAR. ~ How much change does he get?', shop('<span class="pv-ico">💵</span>paid<b>10 SAR</b>', '<span class="pv-ico">📘</span>book<b>6.45 SAR</b>'), sumDial('10', '6.45', '-'), 'apply'),
        story('In Nairobi, ~ Wanjiru jumps 3.8 m ~ and Achieng jumps 3.45 m. ~ How much further does Wanjiru jump?', shop('<span class="pv-ico">🤸</span>Wanjiru<b>3.8 m</b>', '<span class="pv-ico">🤸‍♀️</span>Achieng<b>3.45 m</b>'), sumDial('3.8', '3.45', '-'), 'apply'),
        story('A jug holds 1.75 L of water. ~ Kenji in Tokyo pours in 0.5 L more. ~ How much water is in the jug now?', shop('<span class="pv-ico">🫗</span>jug<b>1.75 L</b>', '<span class="pv-ico">💧</span>more<b>0.5 L</b>'), sumDial('1.75', '0.5', '+'), 'apply'),
        story('A box of dates in Dubai weighs 2 kg. ~ Ali eats 0.35 kg of the dates. ~ How much is left?', shop('<span class="pv-ico">📦</span>box<b>2 kg</b>', '<span class="pv-ico">🌴</span>eaten<b>0.35 kg</b>'), sumDial('2', '0.35', '-'), 'apply'),
        story('In London, ~ a ribbon is 4.6 m long. ~ Emma cuts off 1.25 m. ~ Tom says 3.35 m is left, ~ and Mia says 3.21 m. ~~ Who is right?', shop('<span class="pv-ico">🎀</span>ribbon<b>4.6 m</b>', '<span class="pv-ico">✂️</span>cut<b>1.25 m</b>'),
          { kind: 'choose', choices: ['Tom: 3.35 m', 'Mia: 3.21 m'], ans: 0, detect: function (i) { return i === 1 ? ['right-align'] : []; }, peek: mat(N('4.6'), N('1.25'), '-', 'start'), peekLabel: 'Show me the pieces' }, 'columns', 'check'),
        story('Noura buys a pen for 2.75 SAR ~ and a ruler for 1.5 SAR. ~ The till says 30.25 SAR. ~~ Is that reasonable?', money(['r2', 'h50', 'h25', 'r1', 'h50']),
          { kind: 'choose', choices: ['No: about 3 + 2 = 5 SAR, so 4.25 SAR', 'Yes: the till is always right'], ans: 0, detect: function (i) { return i === 1 ? ['no-estimate'] : []; }, peek: mat(N('2.75'), N('1.5'), '+', 'start'), peekLabel: 'Show me the pieces' }, 'estimate', 'check')
      ] }
    ]
  });
})();
