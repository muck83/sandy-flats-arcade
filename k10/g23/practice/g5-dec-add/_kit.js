/* Shared kit for the g5-dec-add Practice to 100 skills (g23/practice/g5-dec-add/*.js): decimals to hundredths
   ({ s: '2.5', H: 250 (hundredths), dp: 1 }), random sums and differences for each step of the research's practice
   sequence, the misconception tags of the g5-dec-add lesson (right-align, ignore-point, no-trade, place-error,
   whole-as-tenths, no-placeholder, no-estimate, plus slip) with tips, question builders and the whiteboards.
   Decimal answers use the dials Ones . Tenths Hundredths (Tens in front when needed): the dial value is the answer in
   hundredths (3.75 is 375) and q.show(v) writes it back as a decimal in the runner's miss message. Wrong dial values are
   read against what each misconception would give (wrongs()).
   Pictures come from the lesson's tool: G23Fig.decgrid in 'add' / 'sub' mode (pieces on a place-value mat, with the
   column record) and G23Fig.money for prices. Whiteboards draw the pieces on the left and the column method on the
   right, one place at a time from the hundredths, with the trades written as they happen, an estimate first and a check
   at the end; an incorrect example to critique where the research supports it (Durkin & Rittle-Johnson, 2012).
   The generators of every skill live here (G23G5DA.SK.<name>: make, board, audit) so the mixed review can use them: the
   runner loads only the kit and one skill file. Exposed as window.G23G5DA. Our own questions: no IXL or textbook wording. */
(function () {
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(a, R) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function w99(n) { return n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : ''); }

  /* ---------- numbers ---------- */
  function N(s) { var p = String(s).split('.'), f = p[1] || ''; return { s: String(s), H: +p[0] * 100 + +((f + '00').slice(0, 2)), dp: f.length }; }
  function fH(H, dp) { var w = Math.floor(H / 100), f = H % 100; if (dp == null) dp = f % 10 ? 2 : f ? 1 : 0; return dp ? w + '.' + ('0' + f).slice(-2).slice(0, dp) : String(w); }
  function dg(x) { return { o: Math.floor(x.H / 100), t: Math.floor(x.H / 10) % 10, h: x.H % 10 }; }
  function res(a, b, op) { return op === '+' ? a.H + b.H : a.H - b.H; }
  function sym(op) { return op === '+' ? '+' : '−'; }
  // a random decimal with exactly dp places (the last digit not 0), ones from minO to maxO
  function rnd(R, dp, minO, maxO) {
    var o = ri(minO || 0, maxO == null ? 9 : maxO, R);
    if (dp === 0) return N(String(Math.max(1, o)));
    if (dp === 1) return N(o + '.' + ri(1, 9, R));
    return N(o + '.' + ri(0, 9, R) + ri(1, 9, R));
  }
  // trades: add -> { h: hundredths carry, t: tenths carry }; sub -> { h: a tenth traded down, t: a whole traded down }
  function trades(a, b, op) {
    var A = dg(a), B = dg(b);
    if (op === '+') { var ch = A.h + B.h >= 10; return { h: ch, t: A.t + B.t + (ch ? 1 : 0) >= 10, n: (ch ? 1 : 0) + (A.t + B.t + (ch ? 1 : 0) >= 10 ? 1 : 0) }; }
    var bh = A.h < B.h, bt = A.t - (bh ? 1 : 0) < B.t; return { h: bh, t: bt, n: (bh ? 1 : 0) + (bt ? 1 : 0) };
  }
  function digitsInt(x) { return x.H / Math.pow(10, 2 - x.dp); }
  // per place, no trade: sums side by side, or the smaller digit taken from the larger (null if it changes nothing)
  function noTrade(a, b, op) {
    var A = dg(a), B = dg(b), da = [A.o, A.t, A.h], db = [B.o, B.t, B.h], d = Math.max(a.dp, b.dp, 1), out = [], changed = false;
    for (var i = 0; i <= d; i++) { var v = op === '+' ? da[i] + db[i] : Math.abs(da[i] - db[i]); if (i && (op === '+' ? v >= 10 : da[i] < db[i])) changed = true; out.push(String(v)); }
    if (!changed) return null;
    var s = out[0] + '.' + out.slice(1).join(''); return s.split('.')[1].length <= 2 ? N(s) : { s: s, H: null, dp: s.split('.')[1].length };
  }
  // what each misconception gives, in hundredths: { H: tag }
  function wrongs(a, b, op) {
    var W = {}, r = res(a, b, op), d = Math.max(a.dp, b.dp), add = function (v, tag) { if (v != null && v >= 0 && v !== r && Math.round(v) === v && W[v] == null) W[v] = tag; };
    if (op === '-' && a.dp < b.dp) { var tb = Math.floor(b.H / Math.pow(10, 2 - a.dp)) * Math.pow(10, 2 - a.dp); if (a.H >= tb) add(a.H - tb + (b.H - tb), 'no-placeholder'); }
    if (a.dp === 0 && b.dp > 0) add(op === '+' ? a.H / 10 + b.H : Math.abs(a.H / 10 - b.H), 'whole-as-tenths');
    if (b.dp === 0 && a.dp > 0) add(op === '+' ? a.H + b.H / 10 : a.H - b.H / 10, 'whole-as-tenths');
    if (a.dp !== b.dp) { var ra = digitsInt(a) * Math.pow(10, 2 - d), rb = digitsInt(b) * Math.pow(10, 2 - d); add(op === '+' ? ra + rb : Math.abs(ra - rb), 'right-align'); }
    var nt = noTrade(a, b, op); if (nt && nt.H != null) add(nt.H, 'no-trade');
    add(r * 10, 'place-error'); if (r % 10 === 0) add(r / 10, 'place-error');
    return W;
  }
  function est(x) { return Math.round(x.H / 100); }
  // what the browser voice reads
  function spk(t) {
    return String(t).replace(/(\d+)\.(\d+)/g, function (x, w, f) { return (+w < 100 ? w99(+w) : w) + ' point ' + f.split('').map(function (c) { return ONES[+c]; }).join(' '); })
      .replace(/ − /g, ' minus ').replace(/ \+ /g, ' plus ').replace(/ = \?/g, ' equals what').replace(/ = /g, ' equals ').replace(/≈/g, 'about')
      .replace(/ L\b/g, ' litres').replace(/ kg\b/g, ' kilograms').replace(/ m\b/g, ' metres').replace(/ SAR\b/g, ' riyals').replace(/AISR/g, 'A I S R');
  }
  /* ---------- pictures (built in the browser only; the checker never calls node()) ---------- */
  function node(html, w) { return { node: function () { var d = document.createElement('div'); d.className = 'g5da-fig'; d.style.cssText = 'width:100%;max-width:' + (w || 560) + 'px;margin:0 auto'; d.innerHTML = typeof html === 'function' ? html() : html; return d; } }; }
  function matFig(a, b, op, show, more) { return node(function () { return window.G23Fig && G23Fig.decgrid ? G23Fig.decgrid(Object.assign({ mode: op === '+' ? 'add' : 'sub', a: a.s, b: b.s, show: show || 'start' }, more || {})) : ''; }); }
  // money pieces for an amount (a multiple of 5 halalas), fewest pieces
  function coins(H) { var out = [], V = [['n10', 1000], ['n5', 500], ['r2', 200], ['r1', 100], ['h50', 50], ['h25', 25], ['h10', 10], ['h5', 5]]; V.forEach(function (v) { while (H >= v[1]) { out.push(v[0]); H -= v[1]; } }); return out; }
  function moneyFig(H) { return node(function () { return window.G23Fig && G23Fig.money ? G23Fig.money(coins(H), { currency: 'SAR' }) : ''; }, 420); }
  function fresh(gen, R, recent) { for (var g = 0; g < 120; g++) { var p = gen(R); if (p && recent.indexOf(p.key) < 0) return p; } for (var h = 0; h < 40; h++) { var q = gen(R); if (q) return q; } return null; }

  /* ---------- misconceptions: tips ---------- */
  function tip(tag, q) {
    return {
      'right-align': 'Line up the points, not the last digits: tenths go under tenths' + (q.a && q.b && q.a.dp !== q.b.dp ? ' (write ' + (q.a.dp < q.b.dp ? q.a.s + ' as ' + fH(q.a.H, 2) : q.b.s + ' as ' + fH(q.b.H, 2)) + ').' : '.'),
      'ignore-point': 'Keep the point: it lines up with the points above it, after the ones.',
      'no-trade': q.op === '-' ? 'You cannot take a bigger digit from a smaller one. Trade 1 from the next place: 1 tenth is 10 hundredths.' : 'A place holds at most 9. Trade: 10 hundredths make 1 tenth, 10 tenths make 1 whole.',
      'place-error': 'Estimate first' + (q.a && q.b ? ': about ' + est(q.a) + ' ' + sym(q.op) + ' ' + est(q.b) + '.' : '.') + ' The point goes under the other points, so the answer is about that size.',
      'whole-as-tenths': 'A whole number has its point after the ones: ' + (q.whole ? q.whole + ' = ' + q.whole + '.00' : '3 = 3.00') + ', not 0.' + (q.whole || 3) + '.',
      'no-placeholder': 'Write zeros in the empty places first' + (q.a && q.a.dp < 2 ? ': ' + q.a.s + ' = ' + fH(q.a.H, 2) : '') + '. Then you can trade.',
      'no-estimate': 'Round each number to the nearest whole, then add or subtract: the answer should be close to that.',
      'slip': q.slipTip || 'Close! Line up the places and work from the hundredths, one place at a time.'
    }[tag] || '';
  }

  /* ---------- question builders ---------- */
  var DLAB = { th: 'Tens', h: 'Ones', t: 'Tenths', o: 'Hundredths' };
  // a decimal answer on the dials (value in hundredths); alts: { H: tag }
  function decDial(q, H, alts) {
    q.input = 'dial'; q.tools = q.tools || []; q.ans = H; q.places = H >= 1000 ? ['th', 'h', 't', 'o'] : ['h', 't', 'o']; q.dialLabels = DLAB;
    var map = Object.assign({}, alts || {}); delete map[H];
    q.check = function (v) { return v === q.ans; };
    q.detect = function (v) { return v === q.ans ? null : map[v] || 'slip'; };
    q.tip = function (tag) { return tip(tag, q); };
    q.show = function (v) { return fH(v); };
    return q;
  }
  function intDial(q, n, alts) {
    q.input = 'dial'; q.tools = q.tools || []; q.ans = n; q.places = n >= 100 ? ['h', 't', 'o'] : ['t', 'o'];
    var map = Object.assign({}, alts || {}); delete map[n];
    q.check = function (v) { return v === q.ans; }; q.detect = function (v) { return v === q.ans ? null : map[v] || 'slip'; }; q.tip = function (tag) { return tip(tag, q); };
    return q;
  }
  function choiceQ(q, opts, R, keepOrder) {
    var seen = {}; opts = opts.filter(function (o) { if (seen[o.t]) return false; seen[o.t] = 1; return true; });
    if (!keepOrder) shuffle(opts, R);
    q.input = 'choice'; q.tools = q.tools || []; q.choices = opts.map(function (o) { return o.t; }); q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true);
    if (opts.some(function (o) { return o.html; })) q.choicesHtml = opts.map(function (o) { return o.html || o.t; });
    q.check = function (i) { return i === q.ans; };
    q.detect = function (i) { return opts[i] && !opts[i].ok ? opts[i].tag || 'slip' : null; };
    q.tip = function (tag) { return tip(tag, q); };
    return q;
  }
  // a sum/difference question { a, b, op } on the dials, with the misconception map
  function sumQ(q, a, b, op) { q.a = a; q.b = b; q.op = op; q.want = res(a, b, op); return decDial(q, q.want, wrongs(a, b, op)); }
  // decimal choices: right, then the misconception answers, then near misses
  function decChoices(a, b, op, n, extra) {
    var r = res(a, b, op), W = wrongs(a, b, op), opts = [{ t: fH(r), ok: true }], used = {}; used[fH(r)] = 1;
    (extra || []).forEach(function (o) { if (!used[o.t]) { used[o.t] = 1; opts.push(o); } });
    Object.keys(W).forEach(function (h) { var t = fH(+h); if (opts.length < n && !used[t]) { used[t] = 1; opts.push({ t: t, tag: W[h] }); } });
    for (var g = 1; opts.length < n && g < 8; g++) [r + g * 10, r - g * 10, r + g].forEach(function (v) { var t = fH(v); if (opts.length < n && v > 0 && !used[t]) { used[t] = 1; opts.push({ t: t, tag: 'slip' }); } });
    return opts;
  }
  function stepsOf(a, b, op) { // the worked steps (text) for a column sum or difference, short enough for a phone
    var A = dg(a), B = dg(b), r = res(a, b, op), d = Math.max(a.dp, b.dp, 1), tr = trades(a, b, op), s = [], e = op === '+' ? est(a) + est(b) : est(a) - est(b);
    s.push('Points lined up: ' + fH(a.H, d) + ' ' + sym(op) + ' ' + fH(b.H, d) + '.');
    if (op === '+') s.push('Hundredths ' + A.h + ' + ' + B.h + (tr.h ? ' = ' + (A.h + B.h) + ': trade 10 for 1 tenth.' : '.') + ' Tenths ' + A.t + ' + ' + B.t + (tr.h ? ' + 1' : '') + (tr.t ? ' = ' + (A.t + B.t + (tr.h ? 1 : 0)) + ': trade 10 for 1 whole.' : '.'));
    else s.push(tr.n ? (tr.h ? 'Trade 1 tenth for 10 hundredths. ' : '') + (tr.t ? 'Trade 1 whole for 10 tenths. ' : '') + 'Then take away each place.' : 'Take away each place: no trades.');
    s.push('So it is ' + fH(r) + ' (about ' + e + ').');
    return s;
  }

  /* ---------- whiteboard: pieces on the left, the column method on the right ---------- */
  function T(x, y, txt, cls, anchor) { return { t: 'text', x: x, y: y, 'text-anchor': anchor || 'middle', cls: cls || '', txt: txt }; }
  function piecesInk(H, x, y) { // wholes (squares), tenths (columns), hundredths (cells, stacked)
    var o = Math.floor(H / 100), t = Math.floor(H / 10) % 10, h = H % 10, ink = [], i;
    for (i = 0; i < Math.min(o, 8); i++) ink.push({ t: 'rect', x: x + (i % 4) * 26, y: y + Math.floor(i / 4) * 26, width: 22, height: 22, cls: 'dg-o' });
    if (o > 8) ink.push(T(x + 50, y + 66, '×' + o, 'small'));
    for (i = 0; i < t; i++) ink.push({ t: 'rect', x: x + 112 + i * 9, y: y, width: 6, height: 48, cls: 'dg-t' });
    for (i = 0; i < h; i++) ink.push({ t: 'rect', x: x + 210, y: y + i * 5, width: 6, height: 4.6, cls: 'dg-h' });
    return ink;
  }
  var CX = { o: 432, pt: 446, t: 466, h: 500, sign: 352 };
  function placeCol(p) { return CX[p]; }
  // the column method, one step per place; o: { fade, wrong: { H, why }, title }
  function colSteps(a, b, op, o) {
    o = o || {}; var A = dg(a), B = dg(b), r = res(a, b, op), R = { o: Math.floor(r / 100), t: Math.floor(r / 10) % 10, h: r % 10 }, D = Math.max(a.dp, b.dp, 1), steps = [], e = op === '+' ? est(a) + est(b) : est(a) - est(b);
    var Y = { head: 56, tr: 100, a: 138, b: 180, line: 194, ans: 236 };  // (room between the heads and the trades for a second trade)
    var ghost = function (x, p) { return (p === 't' && x.dp < 1) || (p === 'h' && x.dp < 2); };
    var row = function (x, d, y) { var ink = [T(placeCol('o') + 10, y, String(d.o), 'dg-o', 'end'), T(CX.pt, y, '.', x.dp ? '' : 'dg-ghost')]; ['t', 'h'].slice(0, D).forEach(function (p) { ink.push(T(placeCol(p), y, String(d[p]), (ghost(x, p) ? 'dg-ghost' : 'dg-' + p))); }); return ink; };
    steps.push({ say: spk((o.title || 'Work out ' + a.s + ' ' + sym(op) + ' ' + b.s) + '. Estimate first: about ' + est(a) + ' ' + sym(op) + ' ' + est(b) + ' = ' + e + '.'),
      ink: [T(150, 34, a.s + ' ' + sym(op) + ' ' + b.s, 'lab'), T(150, 318, '≈ ' + est(a) + ' ' + sym(op) + ' ' + est(b) + ' = ' + e, 'small')].concat(piecesInk(a.H, 20, 70), op === '+' ? piecesInk(b.H, 20, 170) : [T(150, 260, 'take away ' + b.s, 'small')]) });
    steps.push({ say: spk('Line up the places, so the points are in one column.' + (a.dp < D || b.dp < D ? ' Write zeros in the empty places: they hold the place and add nothing.' : '')),
      ink: [T(placeCol('o'), Y.head, 'O', 'dg-xs dg-o'), T(CX.t, Y.head, 't', 'dg-xs dg-t'), T(CX.h, Y.head, 'h', 'dg-xs dg-h'), T(CX.sign, Y.b, sym(op))].concat(row(a, A, Y.a), row(b, B, Y.b), [{ t: 'line', x1: 340, y1: Y.line, x2: 530, y2: Y.line, cls: 'axis' }]) });
    if (o.fade) steps.push({ say: spk('Your turn: work out the hundredths, then the tenths. Then press Next.'), ink: [] });
    if (op === '+') {
      var sh = A.h + B.h, st = A.t + B.t + (sh >= 10 ? 1 : 0);
      steps.push({ say: spk('Hundredths: ' + A.h + ' + ' + B.h + ' = ' + sh + '.' + (sh >= 10 ? ' 10 hundredths make 1 tenth: write ' + (sh - 10) + ' and carry the 1 into the tenths.' : '')), ink: [T(CX.h, Y.ans, String(R.h), 'dg-h')].concat(sh >= 10 ? [T(CX.t, Y.tr, '1', 'small red')] : []) });
      steps.push({ say: spk('Tenths: ' + A.t + ' + ' + B.t + (sh >= 10 ? ' + 1' : '') + ' = ' + st + '.' + (st >= 10 ? ' 10 tenths make 1 whole: write ' + (st - 10) + ' and carry 1 across the point.' : '')), ink: [T(CX.t, Y.ans, String(R.t), 'dg-t')].concat(st >= 10 ? [T(placeCol('o'), Y.tr, '1', 'small red')] : []) });
    } else {
      var top = { o: A.o, t: A.t, h: A.h }, ink1 = [], said = '';
      if (top.h < B.h) { if (!top.t) { top.o--; top.t += 10; ink1.push({ t: 'line', x1: placeCol('o') + 8 - 15 * String(A.o).length /* as wide as the ones (10 has two digits) */, y1: Y.a - 10, x2: placeCol('o') + 12, y2: Y.a - 22, cls: 'cross' }, T(placeCol('o') + 2, Y.tr, String(top.o), 'small red')); said += 'No tenths to trade, so trade 1 whole for 10 tenths. '; }
        top.t--; top.h += 10; ink1.push({ t: 'line', x1: CX.t - 10, y1: Y.a - 10, x2: CX.t + 10, y2: Y.a - 22, cls: 'cross' }, { t: 'line', x1: CX.h - 10, y1: Y.a - 10, x2: CX.h + 10, y2: Y.a - 22, cls: 'cross' }, T(CX.t, Y.tr, String(top.t), 'small red'), T(CX.h, Y.tr, String(top.h), 'small red')); said += 'Not enough hundredths: trade 1 tenth for 10 hundredths, so ' + top.h + ' hundredths. '; }
      steps.push({ say: spk(said + 'Hundredths: ' + top.h + ' − ' + B.h + ' = ' + (top.h - B.h) + '.'), ink: ink1.concat([T(CX.h, Y.ans, String(R.h), 'dg-h')]) });
      var ink2 = [], said2 = '';
      if (top.t < B.t) {
        // the new tenths go above the tenths digit; if a trade already wrote a tenths number there, cross that out and
        // write the new one above it (not beside it, where it would run into the other trades)
        var hadT = ink1.length > 0;
        top.o--; top.t += 10; ink2.push({ t: 'line', x1: placeCol('o') + 8 - 15 * String(A.o).length /* as wide as the ones (10 has two digits) */, y1: Y.a - 10, x2: placeCol('o') + 12, y2: Y.a - 22, cls: 'cross' }, T(placeCol('o') - 14, Y.tr, String(top.o), 'small red'));
        if (hadT) ink2.push({ t: 'line', x1: CX.t - 8, y1: Y.tr - 3, x2: CX.t + 8, y2: Y.tr - 13, cls: 'cross' }, T(CX.t, Y.tr - 24, String(top.t), 'small red'));
        else ink2.push({ t: 'line', x1: CX.t - 10, y1: Y.a - 10, x2: CX.t + 10, y2: Y.a - 22, cls: 'cross' }, T(CX.t, Y.tr, String(top.t), 'small red'));
        said2 = 'Not enough tenths: trade 1 whole for 10 tenths. ';
      }
      steps.push({ say: spk(said2 + 'Tenths: ' + top.t + ' − ' + B.t + ' = ' + (top.t - B.t) + '.'), ink: ink2.concat([T(CX.t, Y.ans, String(R.t), 'dg-t')]) });
    }
    steps.push({ say: spk('Ones, and the point under the points: ' + a.s + ' ' + sym(op) + ' ' + b.s + ' = ' + fH(r) + '. That is close to the estimate, ' + e + '.'),
      ink: [T(placeCol('o') + 10, Y.ans, String(R.o), 'dg-o', 'end'), T(CX.pt, Y.ans, '.'), T(440, 300, '= ' + fH(r) + ' ✓', 'lab good')] });
    if (o.wrong && o.wrong.H != null && o.wrong.H !== r) {
      var far = Math.abs(o.wrong.H / 100 - e) >= 2, chk = op === '-' ? ' Check by adding back: ' + fH(o.wrong.H) + ' + ' + b.s + ' = ' + fH(o.wrong.H + b.H) + ', not ' + a.s + '.' : far ? ' It is far from the estimate, ' + e + '.' : ' The pieces show ' + fH(r) + '.';
      steps.push({ say: spk(o.wrong.who + ' wrote ' + fH(o.wrong.H) + '. ' + o.wrong.why + chk), ink: [T(440, 334, '✗ ' + fH(o.wrong.H), 'small red')] });
    }
    return steps;
  }
  function critique(a, b, op) { // an incorrect example for the board: the right-align, no-placeholder or no-trade answer
    var W = wrongs(a, b, op), pickTag = ['right-align', 'no-placeholder', 'whole-as-tenths', 'no-trade'];
    for (var i = 0; i < pickTag.length; i++) for (var h in W) if (W[h] === pickTag[i]) return { H: +h, who: 'Sam', why: { 'right-align': 'He lined up the last digits, so tenths sat under hundredths.', 'no-placeholder': 'He left the empty places blank and brought the digits down.', 'whole-as-tenths': 'He put the whole number in the tenths.', 'no-trade': op === '+' ? 'He did not trade 10 for 1.' : 'He took the smaller digit from the bigger one instead of trading.' }[pickTag[i]] };
    return null;
  }
  function boardAudit(B) { return B.steps.length >= 4 ? '' : 'too few steps'; }
  function auditSum(q) { return q.ans === res(q.a, q.b, q.op) && q.ans >= 0 ? '' : 'key ' + q.ans; }

  /* ---------- pairs for each step ---------- */
  // spec: { op, dpA, dpB, minO, maxO, tr (number of trades wanted, or 'any'), maxR }
  function pair(R, sp) {
    for (var g = 0; g < 300; g++) {
      var a = rnd(R, sp.dpA, sp.minO, sp.maxO), b = rnd(R, sp.dpB, sp.minOB != null ? sp.minOB : sp.minO, sp.maxOB != null ? sp.maxOB : sp.maxO);
      if (sp.op === '-' && a.H <= b.H) { var t0 = a; a = b; b = t0; if (sp.dpA !== sp.dpB) continue; }
      if (sp.op === '-' && a.H <= b.H) continue;
      var tr = trades(a, b, sp.op), r = res(a, b, sp.op);
      if (sp.tr != null && sp.tr !== 'any' && (typeof sp.tr === 'number' ? tr.n !== sp.tr : sp.tr === '1+' ? tr.n < 1 : false)) continue;
      if (r >= (sp.maxR || 9999) || r <= 0) continue;
      return { a: a, b: b, op: sp.op };
    }
    return null;
  }

  window.G23G5DA = { ri: ri, pick: pick, shuffle: shuffle, N: N, fH: fH, dg: dg, res: res, sym: sym, rnd: rnd, trades: trades, noTrade: noTrade, wrongs: wrongs, est: est, spk: spk,
    node: node, matFig: matFig, moneyFig: moneyFig, coins: coins, fresh: fresh, tip: tip, decDial: decDial, intDial: intDial, choiceQ: choiceQ, sumQ: sumQ, decChoices: decChoices, stepsOf: stepsOf,
    T: T, piecesInk: piecesInk, colSteps: colSteps, critique: critique, boardAudit: boardAudit, auditSum: auditSum, pair: pair, SK: {} };
})();

/* ---------- skill: g5da-grid (grid.js) ---------- */
(function () {
  var K = window.G23G5DA;
  function make(score, R, recent) {
    var level = score < 30 ? 1 : score < 60 ? 2 : score < 85 ? 3 : 4;
    var p = K.fresh(function (R) {
      var sp = level === 1 ? { op: '+', dpA: 2, dpB: 2, minO: 0, maxO: 1, tr: 0 } : level === 2 ? { op: '+', dpA: 2, dpB: 2, minO: 0, maxO: 2, tr: '1+' } : level === 3 ? { op: '-', dpA: 2, dpB: 2, minO: 0, maxO: 3, tr: 'any' } : { op: K.pick(['+', '-'], R), dpA: K.pick([1, 2], R), dpB: 2, minO: 0, maxO: 4, tr: '1+' };
      var pr = K.pair(R, sp); if (!pr) return null; pr.key = 'grid' + pr.a.s + pr.op + pr.b.s; return pr;
    }, R, recent);
    var a = p.a, b = p.b, op = p.op, q = { key: p.key, kind: 'grid', level: level };
    q.text = op === '+' ? 'The mat shows ' + a.s + ' and ' + b.s + '. What is the total?' : 'The mat shows ' + a.s + '. Take away ' + b.s + '. What is left?'; q.say = K.spk(q.text);
    K.sumQ(q, a, b, op);
    q.fig = K.matFig(a, b, op, 'start', { record: false });
    q.explain = { steps: (op === '+' ? ['Put the pieces together: ' + (K.dg(a).t + K.dg(b).t) + ' tenths and ' + (K.dg(a).h + K.dg(b).h) + ' hundredths.', 'Trade 10 hundredths for 1 tenth, and 10 tenths for 1 whole, while you can.'] : ['Take away the hundredths, then the tenths, then the wholes.', 'When there are not enough, trade 1 from the next place for 10.']).concat(['So ' + a.s + ' ' + K.sym(op) + ' ' + b.s + ' = ' + K.fH(q.want) + '.']), fig: K.matFig(a, b, op, 'done', { record: false }) };
    q.slipTip = 'Count each kind of piece after the trades: wholes, then columns (tenths), then cells (hundredths).';
    return q;
  }
  function board(q, R) {
    var p; do { p = K.pair(R, { op: q.op, dpA: 2, dpB: 2, minO: 0, maxO: 2, tr: '1+' }); } while (!p || p.a.s === q.a.s);
    return { title: q.op === '+' ? 'Add with pieces' : 'Take away with pieces', steps: K.colSteps(p.a, p.b, p.op, { fade: q.level >= 3 }) };
  }
  K.SK.grid = { make: make, board: board, audit: K.auditSum };
})();

/* ---------- skill: g5da-trade (trade.js) ---------- */
(function () {
  var K = window.G23G5DA;
  function make(score, R, recent) {
    var level = score < 30 ? 1 : score < 60 ? 2 : score < 85 ? 3 : 4;
    var p = K.fresh(function (R) {
      if (level === 1) { var n = K.ri(11, 19, R), unit = K.pick(['h', 't'], R); return { n: n, unit: unit, key: 'tr1' + n + unit }; }
      var sp = level === 2 ? { op: '+', dpA: 1, dpB: 1, minO: 0, maxO: 0, tr: 1 } : level === 3 ? { op: '+', dpA: 2, dpB: 2, minO: 0, maxO: 0, tr: 'any' } : { op: '-', dpA: 2, dpB: 2, minO: 0, maxO: 1, tr: '1+' };
      var pr = K.pair(R, sp); if (!pr) return null;
      if (level === 3) { var A = K.dg(pr.a), B = K.dg(pr.b); if (!(A.h + B.h >= 10 && A.t + B.t < 9)) return null; }
      if (level === 4 && !K.trades(pr.a, pr.b, '-').h) return null;
      pr.key = 'tr' + level + pr.a.s + pr.b.s; return pr;
    }, R, recent);
    var q = { key: p.key, kind: 'trade', level: level };
    if (level === 1) {
      var H = p.unit === 'h' ? p.n : p.n * 10, name = p.unit === 'h' ? 'hundredths' : 'tenths';
      q.text = p.n + ' ' + name + ' is the same as which decimal?'; q.say = K.spk(q.text); q.n = p.n; q.unit = p.unit; q.want = H;
      var opts = [{ t: K.fH(H), ok: true }, { t: p.unit === 'h' ? K.fH(H * 10) : '0.' + p.n, tag: p.unit === 'h' ? 'place-error' : 'no-trade' }, { t: p.unit === 'h' ? '0.0' + p.n : K.fH(H * 10), tag: 'place-error' }];
      K.choiceQ(q, opts, R);
      q.explain = { steps: [(p.unit === 'h' ? '10 hundredths make 1 tenth' : '10 tenths make 1 whole') + ', so ' + p.n + ' ' + name + ' is 1 ' + (p.unit === 'h' ? 'tenth' : 'whole') + ' and ' + (p.n - 10) + ' ' + name + ' more.', 'That is ' + K.fH(H) + '.'] };
      q.slipTip = 'Make a group of 10 first: it becomes 1 of the next place.';
      return q;
    }
    var a = p.a, b = p.b, op = p.op, nt = K.noTrade(a, b, op), r = K.res(a, b, op);
    q.a = a; q.b = b; q.op = op; q.want = r;
    q.text = a.s + ' ' + K.sym(op) + ' ' + b.s + ' = ?'; q.say = K.spk(q.text); q.eq = [a.s, K.sym(op), b.s, '=', '?'];
    var o2 = [{ t: K.fH(r), ok: true }]; if (nt) o2.push({ t: nt.s, tag: 'no-trade' }); o2.push({ t: K.fH(r * 10), tag: 'place-error' });
    if (o2.length < 3) o2.push({ t: K.fH(r + 10), tag: 'slip' });
    K.choiceQ(q, o2, R);
    q.explain = { steps: K.stepsOf(a, b, op), fig: K.matFig(a, b, op, 'done', { record: false }) };
    q.slipTip = 'Work one place at a time and trade when a place reaches 10 (or runs short).';
    return q;
  }
  function board(q, R) {
    var p; do { p = K.pair(R, { op: q.op === '-' ? '-' : '+', dpA: 2, dpB: 2, minO: 0, maxO: 1, tr: q.op === '-' ? '1+' : 2 }); } while (!p || (q.a && p.a.s === q.a.s));
    return { title: 'Trades across the point', steps: K.colSteps(p.a, p.b, p.op, { fade: q.level >= 3, wrong: (function (w) { if (w) { w.why = p.op === '+' ? 'Sam wrote each place\'s total without trading.' : 'Sam took the smaller digit from the bigger one.'; } return w; })(K.noTrade(p.a, p.b, p.op) && K.noTrade(p.a, p.b, p.op).H != null ? { H: K.noTrade(p.a, p.b, p.op).H, who: 'Sam' } : null) }) };
  }
  function audit(q) {
    if (q.level === 1) return K.N(q.choices[q.ans]).H === q.want ? '' : 'key';
    return K.N(q.choices[q.ans]).H === K.res(q.a, q.b, q.op) ? '' : 'key';
  }
  K.SK.trade = { make: make, board: board, audit: audit };
})();

/* ---------- skill: g5da-line (line.js) ---------- */
(function () {
  var K = window.G23G5DA;
  function pad(n, l) { return new Array(Math.max(0, l - n.length) + 1).join(' ') + n; }
  function layout(a, b, op, how) { // 'point' | 'right' | 'whole' (a whole number put in the tenths)
    var lines;
    if (how === 'right') { var L = Math.max(a.s.length, b.s.length); lines = [' ' + pad(a.s, L), K.sym(op) + pad(b.s, L)]; }
    else {
      var w = Math.max(a.s.split('.')[0].length, b.s.split('.')[0].length), d = Math.max(a.dp, b.dp);
      var f = function (z) { if (how === 'whole' && z.dp === 0) return pad('', w) + '.' + z.s + new Array(d).join(' '); var p = z.s.split('.'); return pad(p[0], w) + (d ? (p[1] != null ? '.' + p[1] : ' ') + new Array(d - (p[1] || '').length + 1).join(' ') : ''); };
      lines = [' ' + f(a), K.sym(op) + f(b)];
    }
    return lines;
  }
  function html(lines) { return '<span style="font-family:ui-monospace,Menlo,monospace;white-space:pre;line-height:1.1;display:inline-block;text-align:left">' + lines.join('<br>') + '</span>'; }
  function make(score, R, recent) {
    var level = score < 35 ? 1 : score < 65 ? 2 : score < 85 ? 3 : 4;
    var p = K.fresh(function (R) {
      if (level === 3) { var x = R() < 0.5 ? K.rnd(R, 0, 1, 9) : K.rnd(R, 1, 0, 9); return { x: x, key: 'ln3' + x.s }; }
      var sp = level === 1 ? { op: '+', dpA: 1, dpB: 2, minO: 1, maxO: 9, tr: 'any' } : level === 2 ? { op: K.pick(['+', '-'], R), dpA: K.pick([1, 2], R), dpB: K.pick([1, 2], R), minO: 1, maxO: 19, tr: 'any' } : { op: K.pick(['+', '-'], R), dpA: 0, dpB: 2, minO: 2, maxO: 9, minOB: 0, maxOB: 1, tr: 'any' };
      var pr = K.pair(R, sp); if (!pr || pr.a.dp === pr.b.dp && level !== 2) return null;
      if (level === 2 && pr.a.dp === pr.b.dp && pr.a.s.split('.')[0].length === pr.b.s.split('.')[0].length) return null;
      if (level === 4 && pr.op === '-' && pr.a.dp !== 0) return null;
      var L1 = layout(pr.a, pr.b, pr.op, 'point').join('|'), L2 = layout(pr.a, pr.b, pr.op, 'right').join('|'); if (L1 === L2) return null;
      pr.key = 'ln' + level + pr.a.s + pr.op + pr.b.s; return pr;
    }, R, recent);
    var q = { key: p.key, kind: 'line', level: level };
    if (level === 3) {
      var x = p.x, two = K.fH(x.H, 2), w = x.s.split('.')[0], digs = x.s.replace('.', '');
      q.x = x; q.whole = x.dp === 0 ? x.s : null;
      q.text = 'Write ' + x.s + ' with tenths and hundredths, to line it up with a number like 1.25.'; q.say = K.spk(q.text);
      var opts = [{ t: two, ok: true }, { t: '0.' + ('0' + digs).slice(-2), tag: 'right-align' }];
      if (x.dp === 0) opts.push({ t: '0.' + w + '0', tag: 'whole-as-tenths' }); else opts.push({ t: w + '.0' + x.s.split('.')[1], tag: 'right-align' });
      K.choiceQ(q, opts, R);
      q.explain = { steps: [(x.dp === 0 ? 'A whole number has its point after the ones: ' + x.s + ' = ' + x.s + '.' : '') + 'Zeros after the last digit add nothing: ' + x.s + ' = ' + two + '.', 'Now every place has a digit to line up.'] };
      q.slipTip = 'The point stays after the ones; zeros go on the right.';
      return q;
    }
    var a = p.a, b = p.b, op = p.op, how = (a.dp === 0 || b.dp === 0) ? 'whole' : 'right';
    q.a = a; q.b = b; q.op = op; q.whole = a.dp === 0 ? a.s : b.dp === 0 ? b.s : null;
    q.text = 'Which layout lines up the places for ' + a.s + ' ' + K.sym(op) + ' ' + b.s + '?'; q.say = K.spk(q.text);
    var good = layout(a, b, op, 'point'), bad = layout(a, b, op, how === 'whole' ? 'whole' : 'right'), opts2 = [{ t: 'Points lined up: ' + good.join(' / '), html: html(good), ok: true }, { t: 'Last digits lined up: ' + bad.join(' / '), html: html(bad), tag: how === 'whole' ? 'whole-as-tenths' : 'right-align' }];
    if (level === 4 && how === 'whole') { var bad2 = layout(a, b, op, 'right'); if (bad2.join('|') !== bad.join('|') && bad2.join('|') !== good.join('|')) opts2.push({ t: 'Right digits lined up: ' + bad2.join(' / '), html: html(bad2), tag: 'right-align' }); }
    K.choiceQ(q, opts2, R);
    q.explain = { steps: ['Tenths go under tenths and hundredths under hundredths, so the points line up.', (q.whole ? q.whole + ' is ' + q.whole + '.00: its point is after the ones. ' : '') + 'Then ' + a.s + ' ' + K.sym(op) + ' ' + b.s + ' = ' + K.fH(K.res(a, b, op)) + '.'], fig: K.matFig(a, b, op, 'start', { record: false }) };
    q.slipTip = 'Find the point in each number (a whole number has it after the ones) and line those up.';
    return q;
  }
  function board(q, R) {
    var p; do { p = K.pair(R, { op: '+', dpA: 1, dpB: 2, minO: 1, maxO: 6, tr: 'any' }); } while (!p || (q.a && p.a.s === q.a.s));
    var steps = K.colSteps(p.a, p.b, p.op, { fade: q.level >= 2, wrong: K.critique(p.a, p.b, p.op) });
    return { title: 'Line up the points', steps: steps };
  }
  function audit(q) {
    if (q.level === 3) return K.N(q.choices[q.ans]).H === q.x.H && q.choices[q.ans].split('.')[1].length === 2 ? '' : 'key';
    return /^Points lined up/.test(q.choices[q.ans]) ? '' : 'key';
  }
  K.SK.line = { make: make, board: board, audit: audit };
})();

/* ---------- skills: g5da-add, g5da-sub, g5da-whole (column method on the dials) ---------- */
(function () {
  var K = window.G23G5DA;
  var SPEC = {
    add: function (l, R) { return l === 1 ? { op: '+', dpA: 2, dpB: 2, minO: 0, maxO: 4, tr: 1 } : l === 2 ? { op: '+', dpA: 2, dpB: 2, minO: 1, maxO: 6, tr: 2 } : l === 3 ? { op: '+', dpA: 1, dpB: 2, minO: 1, maxO: 8, tr: '1+' } : { op: '+', dpA: K.pick([1, 2], R), dpB: 2, minO: 3, maxO: 19, tr: '1+' }; },
    sub: function (l, R) { return l === 1 ? { op: '-', dpA: 2, dpB: 2, minO: 1, maxO: 9, tr: 0 } : l === 2 ? { op: '-', dpA: 2, dpB: 2, minO: 1, maxO: 9, tr: 1 } : l === 3 ? { op: '-', dpA: 1, dpB: 2, minO: 2, maxO: 9, minOB: 0, maxOB: 5, tr: '1+' } : { op: '-', dpA: 2, dpB: 2, minO: 2, maxO: 19, tr: 2 }; },
    whole: function (l, R) { return l === 1 ? { op: '+', dpA: 0, dpB: 2, minO: 2, maxO: 9, minOB: 0, maxOB: 3, tr: 'any' } : l === 2 ? { op: '-', dpA: 2, dpB: 0, minO: 4, maxO: 9, minOB: 1, maxOB: 3, tr: 'any' } : l === 3 ? { op: '-', dpA: 0, dpB: 1, minO: 3, maxO: 9, minOB: 0, maxOB: 2, tr: 'any' } : { op: '-', dpA: 0, dpB: 2, minO: 2, maxO: 10, minOB: 0, maxOB: 3, tr: 'any' }; }
  };
  function mk(name) {
    function make(score, R, recent) {
      var level = score < 30 ? 1 : score < 60 ? 2 : score < 85 ? 3 : 4;
      var p = K.fresh(function (R) {
        var sp = SPEC[name](level, R), pr = K.pair(R, sp); if (!pr) return null;
        if (name === 'whole' && level === 2 && pr.a.dp === 0) { var t = pr.a; pr.a = pr.b; pr.b = t; }
        if (name === 'whole' && (pr.a.dp !== sp.dpA || pr.b.dp !== sp.dpB)) return null;
        if (name === 'sub' && level === 3 && pr.a.dp !== 1) return null;
        pr.key = name + level + pr.a.s + pr.op + pr.b.s; return pr;
      }, R, recent);
      var a = p.a, b = p.b, op = p.op, q = { key: p.key, kind: name, level: level };
      q.whole = a.dp === 0 ? a.s : b.dp === 0 ? b.s : null;
      q.text = a.s + ' ' + K.sym(op) + ' ' + b.s + ' = ?'; q.say = K.spk(q.text); q.eq = [a.s, K.sym(op), b.s, '=', '?']; q.showEq = true;
      K.sumQ(q, a, b, op);
      if (level === 1) q.fig = K.matFig(a, b, op, 'start', { record: false });
      q.explain = { steps: K.stepsOf(a, b, op), fig: K.matFig(a, b, op, 'done', { record: false }) };
      q.slipTip = 'Line up the points, write the zeros, then work from the hundredths.';
      return q;
    }
    function board(q, R) {
      var p, sp = SPEC[name](Math.max(2, Math.min(4, q.level)), R);
      for (var g = 0; g < 50; g++) { p = K.pair(R, sp); if (p && p.a.s !== q.a.s && (name !== 'whole' || (p.a.dp === sp.dpA && p.b.dp === sp.dpB))) break; }
      if (name === 'whole' && sp.dpA === 2 && p.a.dp === 0) { var t = p.a; p.a = p.b; p.b = t; }
      return { title: { add: 'Add in columns', sub: 'Subtract in columns', whole: 'Whole numbers have a point too' }[name], steps: K.colSteps(p.a, p.b, p.op, { fade: q.level >= 2, wrong: q.level >= 2 ? K.critique(p.a, p.b, p.op) : null }) };
    }
    return { make: make, board: board, audit: K.auditSum };
  }
  K.SK.add = mk('add'); K.SK.sub = mk('sub'); K.SK.whole = mk('whole');
})();

/* ---------- skill: g5da-estimate (estimate.js) ---------- */
(function () {
  var K = window.G23G5DA;
  function make(score, R, recent) {
    var level = score < 35 ? 1 : score < 65 ? 2 : score < 85 ? 3 : 4;
    var p = K.fresh(function (R) {
      var op = level === 1 ? '+' : K.pick(['+', '-'], R), pr = K.pair(R, { op: op, dpA: K.pick([1, 2], R), dpB: K.pick([1, 2], R), minO: 1, maxO: level >= 3 ? 19 : 9, tr: 'any' });
      if (!pr) return null; var e = op === '+' ? K.est(pr.a) + K.est(pr.b) : K.est(pr.a) - K.est(pr.b); if (e <= 0) return null;
      if (level <= 2) { var tr = Math.floor(pr.a.H / 100) + (op === '+' ? 1 : -1) * Math.floor(pr.b.H / 100); if (tr === e) return null; }
      pr.key = 'est' + level + pr.a.s + op + pr.b.s; return pr;
    }, R, recent);
    var a = p.a, b = p.b, op = p.op, e = op === '+' ? K.est(a) + K.est(b) : K.est(a) - K.est(b), q = { key: p.key, kind: 'estimate', level: level, a: a, b: b, op: op, e: e };
    if (level <= 2) {
      q.text = 'Round each number to the nearest whole. About how much is ' + a.s + ' ' + K.sym(op) + ' ' + b.s + '?'; q.say = K.spk(q.text);
      var alts = {}; alts[Math.floor(a.H / 100) + (op === '+' ? 1 : -1) * Math.floor(b.H / 100)] = 'no-estimate';
      K.intDial(q, e, alts); q.want = e;
      q.explain = { steps: [a.s + ' is about ' + K.est(a) + ' and ' + b.s + ' is about ' + K.est(b) + '.', 'So the answer is about ' + K.est(a) + ' ' + K.sym(op) + ' ' + K.est(b) + ' = ' + e + '.'] };
      q.slipTip = 'Look at the tenths: 5 tenths or more rounds up to the next whole.';
    } else {
      q.text = 'Estimate first. Which answer is reasonable for ' + a.s + ' ' + K.sym(op) + ' ' + b.s + '?'; q.say = K.spk(q.text);
      var r = K.res(a, b, op), W = K.wrongs(a, b, op), opts = [{ t: K.fH(r), ok: true }, { t: K.fH(r * 10), tag: 'place-error' }];
      Object.keys(W).forEach(function (h) { if (opts.length < 3 && W[h] !== 'place-error' && Math.abs(+h - r) >= 60) opts.push({ t: K.fH(+h), tag: W[h] }); });
      if (opts.length < 3 && r >= 100 && r % 10) opts.push({ t: K.fH(r).replace('.', ''), tag: 'ignore-point' });
      if (opts.length < 3) opts.push({ t: K.fH(r + 300), tag: 'no-estimate' });
      K.choiceQ(q, opts, R); q.want = r;
      q.explain = { steps: ['About ' + K.est(a) + ' ' + K.sym(op) + ' ' + K.est(b) + ' = ' + e + '.', K.fH(r) + ' is close to ' + e + '; the other answers are far away.'] };
      q.slipTip = 'Pick the answer closest to your estimate.';
    }
    return q;
  }
  function board(q, R) {
    var p; do { p = K.pair(R, { op: '+', dpA: 1, dpB: 2, minO: 1, maxO: 8, tr: 'any' }); } while (!p || p.a.s === q.a.s);
    return { title: 'Estimate, then check', steps: K.colSteps(p.a, p.b, p.op, { fade: q.level >= 2, wrong: K.critique(p.a, p.b, p.op) }) };
  }
  function audit(q) {
    if (q.input === 'dial') return q.ans === q.e && q.e === (q.op === '+' ? Math.round(q.a.H / 100) + Math.round(q.b.H / 100) : Math.round(q.a.H / 100) - Math.round(q.b.H / 100)) ? '' : 'estimate key';
    return K.N(q.choices[q.ans]).H === K.res(q.a, q.b, q.op) ? '' : 'key';
  }
  K.SK.estimate = { make: make, board: board, audit: audit };
})();

/* ---------- skill: g5da-mistake (mistake.js) ---------- */
(function () {
  var K = window.G23G5DA;
  var WHO = ['Sam', 'Lina', 'Omar', 'Mona', 'Kenji', 'Amina'];
  var WHY = { 'right-align': 'lined up the last digits, not the points', 'no-trade': 'did not trade across the point', 'no-placeholder': 'left out the zeros in the empty places', 'whole-as-tenths': 'put the whole number in the tenths', 'place-error': 'put the point in the wrong place' };
  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 75 ? 2 : 3;
    var p = K.fresh(function (R) {
      var sp = K.pick([{ op: '+', dpA: 1, dpB: 2, minO: 1, maxO: 8, tr: 'any' }, { op: '-', dpA: 0, dpB: 2, minO: 2, maxO: 9, minOB: 0, maxOB: 1, tr: 'any' }, { op: '+', dpA: 2, dpB: 2, minO: 0, maxO: 3, tr: '1+' }, { op: '-', dpA: 2, dpB: 2, minO: 1, maxO: 9, tr: '1+' }, { op: '-', dpA: 1, dpB: 2, minO: 2, maxO: 9, minOB: 0, maxOB: 1, tr: '1+' }], R);
      var pr = K.pair(R, sp); if (!pr) return null; var W = K.wrongs(pr.a, pr.b, pr.op), cands = Object.keys(W).filter(function (h) { return W[h] !== 'place-error'; });
      if (!cands.length) return null; var h = +K.pick(cands, R); pr.wH = h; pr.tag = W[h]; pr.who = K.pick(WHO, R); pr.key = 'mis' + level + pr.a.s + pr.op + pr.b.s; return pr;
    }, R, recent);
    var a = p.a, b = p.b, op = p.op, r = K.res(a, b, op), q = { key: p.key, kind: 'mistake', level: level, a: a, b: b, op: op, wH: p.wH, mtag: p.tag, whole: a.dp === 0 ? a.s : b.dp === 0 ? b.s : null };
    var claim = p.who + ' says ' + a.s + ' ' + K.sym(op) + ' ' + b.s + ' = ' + K.fH(p.wH) + '.';
    if (level === 1) { q.text = claim + ' Is that right?'; K.choiceQ(q, [{ t: 'No, it is ' + K.fH(r), ok: true }, { t: 'Yes', tag: p.tag }], R, true); }
    else if (level === 2) { q.text = claim + ' What is the right answer?'; K.sumQ(q, a, b, op); }
    else {
      q.text = claim + ' What went wrong?';
      var opts = [{ t: (p.who === 'Lina' || p.who === 'Mona' || p.who === 'Amina' ? 'She ' : 'He ') + WHY[p.tag], ok: true }, { t: 'Nothing: it is right', tag: p.tag }];
      Object.keys(WHY).forEach(function (t) { if (opts.length < 3 && t !== p.tag && t !== 'place-error' && (t !== 'no-placeholder' || op === '-')) opts.push({ t: (p.who === 'Lina' || p.who === 'Mona' || p.who === 'Amina' ? 'She ' : 'He ') + WHY[t], tag: 'slip' }); });
      K.choiceQ(q, opts, R);
    }
    q.say = K.spk(q.text); q.want = r;
    q.explain = { steps: [p.who + ' ' + WHY[p.tag] + '.', K.stepsOf(a, b, op)[0] + ' ' + K.stepsOf(a, b, op)[2]], fig: K.matFig(a, b, op, 'done', { record: false }) };
    q.slipTip = 'Work it out yourself with the points lined up, then compare.';
    return q;
  }
  function board(q, R) {
    var p; do { p = K.pair(R, { op: q.op, dpA: q.op === '-' ? 0 : 1, dpB: 2, minO: 2, maxO: 8, minOB: 0, maxOB: 1, tr: 'any' }); } while (!p || p.a.s === q.a.s || !K.critique(p.a, p.b, p.op));
    return { title: 'Find the mistake', steps: K.colSteps(p.a, p.b, p.op, { fade: false, wrong: K.critique(p.a, p.b, p.op) }) };
  }
  function audit(q) {
    if (q.level === 2) return K.auditSum(q);
    if (q.level === 1) return q.choices[q.ans] === 'No, it is ' + K.fH(K.res(q.a, q.b, q.op)) && q.wH !== K.res(q.a, q.b, q.op) ? '' : 'key';
    return q.choices[q.ans].indexOf(WHY[q.mtag]) > 0 ? '' : 'key';
  }
  K.SK.mistake = { make: make, board: board, audit: audit };
})();

/* ---------- skill: g5da-stories (stories.js) ---------- */
(function () {
  var K = window.G23G5DA;
  var ITEMS = [['juice', '🧃'], ['sandwich', '🥪'], ['notebook', '📓'], ['pen', '🖊️'], ['bag of dates', '🌴'], ['laban', '🥛'], ['croissant', '🥐'], ['ruler', '📏']];
  var NAMES = ['Dana', 'Yusuf', 'Huda', 'Faisal', 'Noura', 'Omar', 'Reem', 'Tariq'];
  function m5(R, lo, hi) { return K.N(K.fH(K.ri(lo / 5, hi / 5, R) * 5)); } // a price, a multiple of 5 halalas
  function make(score, R, recent) {
    var level = score < 30 ? 1 : score < 60 ? 2 : score < 85 ? 3 : 4;
    var p = K.fresh(function (R) {
      var who = K.pick(NAMES, R), kind = level === 1 ? 'buy' : level === 2 ? K.pick(['buy', 'change'], R) : level === 3 ? K.pick(['jump', 'water', 'change'], R) : K.pick(['jump', 'water', 'dates', 'ribbon'], R), a, b, op, text, unit;
      if (kind === 'buy') { var i1 = K.pick(ITEMS, R), i2 = K.pick(ITEMS, R); if (i1 === i2) return null; a = m5(R, 105, 795); b = m5(R, 105, 595); op = '+'; unit = 'SAR'; text = who + ' buys a ' + i1[0] + ' for ' + a.s + ' SAR and a ' + i2[0] + ' for ' + b.s + ' SAR. How much does that cost altogether?'; }
      else if (kind === 'change') { var note = K.pick([10, 20], R), it = K.pick(ITEMS, R); a = K.N(String(note)); b = m5(R, 205, note * 100 - 105); op = '-'; unit = 'SAR'; text = who + ' pays for a ' + it[0] + ' costing ' + b.s + ' SAR with a ' + note + '-riyal note. How much change does ' + who + ' get?'; }
      else if (kind === 'jump') { a = K.rnd(R, K.pick([1, 2], R), 2, 4); b = K.rnd(R, 2, 2, 4); op = '-'; if (a.H <= b.H) return null; unit = 'm'; text = 'At AISR Sports Day, ' + who + ' jumps ' + a.s + ' m and a friend jumps ' + b.s + ' m. How much further does ' + who + ' jump?'; }
      else if (kind === 'water') { a = K.rnd(R, 2, 0, 2); b = K.rnd(R, K.pick([1, 2], R), 0, 1); op = '+'; unit = 'L'; text = 'A bottle holds ' + a.s + ' L of water. ' + who + ' adds ' + b.s + ' L more. How much water is there now?'; }
      else if (kind === 'dates') { a = K.N(String(K.ri(2, 5, R))); b = K.rnd(R, 2, 0, 1); op = '-'; unit = 'kg'; text = 'A box holds ' + a.s + ' kg of dates. The family eats ' + b.s + ' kg. How much is left?'; }
      else { a = K.rnd(R, 1, 3, 9); b = K.rnd(R, 2, 1, 2); op = '-'; if (a.H <= b.H) return null; unit = 'm'; text = 'A ribbon is ' + a.s + ' m long. ' + who + ' cuts off ' + b.s + ' m. How long is the ribbon now?'; }
      return { a: a, b: b, op: op, text: text, unit: unit, kind: kind, key: 'st' + kind + a.s + op + b.s };
    }, R, recent);
    var q = { key: p.key, kind: 'story', level: level, text: p.text, unit: p.unit, story: p.kind };
    q.say = K.spk(p.text); K.sumQ(q, p.a, p.b, p.op);
    q.show = function (v) { return K.fH(v, p.unit === 'SAR' ? 2 : null) + ' ' + p.unit; };
    if (p.unit === 'SAR' && p.kind === 'buy' && level === 1) q.fig = { node: function () { var d = document.createElement('div'); d.style.cssText = 'display:flex;flex-wrap:wrap;gap:4px 14px;justify-content:center;max-width:520px;margin:0 auto'; d.innerHTML = window.G23Fig && G23Fig.money ? G23Fig.money(K.coins(p.a.H), { currency: 'SAR' }) + G23Fig.money(K.coins(p.b.H), { currency: 'SAR' }) : ''; return d; } };
    q.explain = { steps: [(p.op === '+' ? 'Put the two amounts together: ' : 'Find the difference: ') + p.a.s + ' ' + K.sym(p.op) + ' ' + p.b.s + '.'].concat(K.stepsOf(p.a, p.b, p.op).slice(1)), fig: K.matFig(p.a, p.b, p.op, 'done', { record: false }) };
    q.slipTip = 'Write the numbers in columns with the points lined up (a whole number of riyals has its point after the ones).';
    return q;
  }
  function board(q, R) {
    var a, b, op = q.op; do { a = op === '-' ? K.N(String(K.ri(5, 10, R))) : K.N(K.fH(K.ri(21, 79, R) * 5)); b = K.N(K.fH(K.ri(21, 79, R) * 5)); } while (a.H <= b.H || a.s === q.a.s);
    return { title: op === '-' ? 'Change from a note' : 'Adding prices', steps: K.colSteps(a, b, op, { fade: q.level >= 3, title: op === '-' ? 'Pay ' + a.s + ' SAR for something that costs ' + b.s + ' SAR' : 'Prices ' + a.s + ' SAR and ' + b.s + ' SAR', wrong: K.critique(a, b, op) }) };
  }
  K.SK.stories = { make: make, board: board, audit: K.auditSum };
})();
