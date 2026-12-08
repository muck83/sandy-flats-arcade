/* Shared kit for the g5-dec-mult Practice to 100 skills (g23/practice/g5-dec-mult/*.js): decimals as { s: '2.5', N: 25
   (the digits as an integer), dp: 1 }, exact products and quotients by integer arithmetic, the misconception tags of the
   g5-dec-mult lesson (bigger-smaller, add-zero, shift-way, point-align, count-places, place-error, scale-one,
   no-estimate, plus slip) with tips, question builders and the whiteboards.
   Decimal answers use dials with at least Tens, Ones, Tenths and Hundredths (Thousandths when needed), so the dials never
   show where the point goes; the dial value is the answer in its finest place (1.2 is 120) and q.show(v) writes it back.
   Wrong dial values are read against what each misconception would give (wrongs()).
   Pictures come from the lesson's tool: G23Fig.decgrid in the modes 'shift' (place-value chart), 'times' (groups on the
   mat), 'area' (hundredths grid), 'share' (sharing on the mat) and 'measure' (groups of a decimal on the grid).
   Whiteboards draw the same models with the symbols beside them, an estimate first and a check at the end, with an
   incorrect example to critique where the research supports it (Durkin & Rittle-Johnson, 2012).
   The generators of every skill live here (G23G5DM.SK.<name>: make, board, audit) so the mixed review can use them.
   Exposed as window.G23G5DM. Our own questions: no IXL or textbook wording. */
(function () {
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(a, R) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function w99(n) { return n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : ''); }
  function w9999(n) { var th = Math.floor(n / 1000), h = Math.floor(n / 100) % 10, r = n % 100; if (!n) return 'zero'; return (th ? w99(th) + ' thousand' + (h || r ? ' ' : '') : '') + (h ? ONES[h] + ' hundred' + (r ? ' ' : '') : '') + (r ? w99(r) : ''); }

  /* ---------- numbers ---------- */
  function P(s) { s = String(s); var p = s.split('.'); return { s: s, N: +(p[0] + (p[1] || '')), dp: p[1] ? p[1].length : 0, v: +s }; }
  function pow(e) { return Math.pow(10, e); }
  function str(N, dp) { var s = String(N); if (!N) return '0'; if (dp <= 0) return s + new Array(-dp + 1).join('0'); while (s.length <= dp) s = '0' + s; var w = s.slice(0, s.length - dp), f = s.slice(s.length - dp).replace(/0+$/, ''); return f ? w + '.' + f : w; }
  function D(N, dp) { return P(str(N, dp)); } // a tidy number from digits and places
  function mul(x, y) { return str(x.N * y.N, x.dp + y.dp); }
  function div(x, y) { var num = x.N * pow(y.dp), den = y.N * pow(x.dp); for (var d = 0; d <= 4; d++) if ((num * pow(d)) % den === 0) return str(num * pow(d) / den, d); return null; }
  function res(x, op, y) { return op === '×' ? mul(x, y) : div(x, y); }
  function isPow(y) { return /^(10|100|1000|0\.1|0\.01)$/.test(y.s); }
  function shiftOf(op, y) { var n = Math.round(Math.log(y.v) / Math.LN10); return op === '×' ? n : -n; }
  // the wrong answers each misconception gives: [{ r, tag }] (decimal strings, without the right answer)
  function wrongs(x, op, y) {
    var r = res(x, op, y), out = [], seen = {}; seen[r] = 1;
    function add(v, tag) { if (v == null || seen[v] || +v <= 0) return; seen[v] = 1; out.push({ r: v, tag: tag }); }
    var Rr = P(r);
    if (isPow(y)) {
      var k = shiftOf(op, y);
      if (k > 0 && x.dp > 0) add(x.s + new Array(k + 1).join('0'), 'add-zero');
      [-k, k + (k > 0 ? 1 : -1), k - (k > 0 ? 1 : -1)].forEach(function (j) { if (j) add(str(x.N, x.dp - j), 'shift-way'); });
      return out;
    }
    if (op === '×') {
      if (x.dp && y.dp) { add(str(x.N * y.N, Math.max(x.dp, y.dp)), 'point-align'); if ((x.N * y.N) % 10 === 0) add(str(x.N * y.N / 10, x.dp + y.dp), 'count-places'); }
      add(str(Rr.N, Rr.dp + 1), 'place-error'); add(str(Rr.N, Rr.dp - 1), 'place-error');
      return out;
    }
    if (y.dp) { add(div(x, P(String(y.N))), 'scale-one'); add(str(Rr.N, Rr.dp + x.dp + y.dp), 'count-places'); add(str(Rr.N, Rr.dp - 1), 'place-error'); return out; }
    add(str(Rr.N, Rr.dp - 1), 'place-error'); add(str(Rr.N, Rr.dp + 1), 'place-error');
    return out;
  }
  function est(x) { return x.v >= 1 ? Math.round(x.v) : Math.round(x.v * 10) / 10; }
  // what the browser voice reads
  function spk(t) {
    return String(t).replace(/(\d+)\.(\d+)/g, function (x, w, f) { return w9999(+w) + ' point ' + f.split('').map(function (c) { return ONES[+c]; }).join(' '); })
      .replace(/ × /g, ' times ').replace(/ ÷ /g, ' divided by ').replace(/ − /g, ' minus ').replace(/ \+ /g, ' plus ').replace(/ = \?/g, ' equals what').replace(/ = /g, ' equals ').replace(/≈/g, 'about').replace(/ → /g, ' becomes ')
      .replace(/ L\b/g, ' litres').replace(/ km\b/g, ' kilometres').replace(/ m\b/g, ' metres').replace(/ SAR\b/g, ' riyals').replace(/AISR/g, 'A I S R');
  }

  /* ---------- pictures (built in the browser only; the checker never calls node()) ---------- */
  function node(html, w) { return { node: function () { var d = document.createElement('div'); d.className = 'g5dm-fig'; d.style.cssText = 'width:100%;max-width:' + (w || 520) + 'px;margin:0 auto'; d.innerHTML = typeof html === 'function' ? html() : html; return d; } }; }
  function fig(cfg, w) { return node(function () { return window.G23Fig && G23Fig.decgrid ? G23Fig.decgrid(cfg) : ''; }, w); }
  // the model that fits a calculation (null when none does)
  function modelCfg(x, op, y, show) {
    if (isPow(y)) return { mode: 'shift', value: x.s, op: op, by: y.v, show: show };
    if (op === '×') {
      if (x.dp === 0 && x.v >= 2 && x.v <= 4 && y.v < 2.5) return { mode: 'times', n: x.v, a: y.s, show: show };
      if (x.dp === 1 && y.dp === 1 && x.v <= 2.9 && y.v <= 1) return { mode: 'area', a: x.s, b: y.s, show: show === 'start' ? 'done' : show };
      return null;
    }
    if (y.dp === 0 && y.v >= 2 && y.v <= 4 && x.v < 10) return { mode: 'share', a: x.s, n: y.v, show: show };
    if (y.dp > 0 && x.v <= 3 && x.dp <= 2) return { mode: 'measure', a: x.s, b: y.s, show: show };
    return null;
  }
  function modelFig(x, op, y, show) { var c = modelCfg(x, op, y, show || 'start'); return c ? fig(c) : null; }
  function fresh(gen, R, recent) { for (var g = 0; g < 150; g++) { var p = gen(R); if (p && recent.indexOf(p.key) < 0) return p; } for (var h = 0; h < 50; h++) { var q = gen(R); if (q) return q; } return null; }

  /* ---------- misconceptions: tips ---------- */
  function tip(tag, q) {
    var x = q.x, y = q.y, op = q.op;
    return {
      'bigger-smaller': 'Multiplying by a number less than 1 gives less than you started with, and dividing by a number less than 1 gives more.',
      'add-zero': 'Writing a zero on the end of a decimal does not change it (' + (x && x.dp ? x.s + ' = ' + x.s + '0' : '3.4 = 3.40') + '). Move every digit one place for each 10.',
      'shift-way': 'Multiplying by 10 moves every digit one place left; dividing by 10 (or multiplying by 0.1) moves them right. 100 is two places, 1000 three.',
      'point-align': 'Tenths times tenths make hundredths: 0.3 × 0.4 is 12 hundredths, 0.12. A part of a part is smaller, not bigger.',
      'count-places': 'Count places only as a check: ' + (op === '÷' ? 'it does not work for dividing. Estimate instead.' : 'keep every zero (5 × 4 = 20, so 0.5 × 0.4 = 0.20 = 0.2).'),
      'place-error': 'Estimate first' + (x && y ? ': about ' + est(x) + ' ' + op + ' ' + est(y) + '.' : '.') + ' The point goes where the answer is about that size.',
      'scale-one': 'Multiply both numbers by 10 (or 100): ' + (x && y && op === '÷' && y.dp ? x.s + ' ÷ ' + y.s + ' = ' + str(x.N * pow(Math.max(0, y.dp - x.dp)), Math.max(0, x.dp - y.dp)) + ' ÷ ' + y.N + '.' : '1.6 ÷ 0.2 = 16 ÷ 2.'),
      'no-estimate': 'Round each number first and work out the estimate: the answer should be close to it.',
      'slip': q.slipTip || 'Close! Estimate first, then work it out one place at a time.'
    }[tag] || '';
  }

  /* ---------- question builders ---------- */
  var LABS = { th: 'Thousands', h: 'Hundreds', t: 'Tens', o: 'Ones', d1: 'Tenths', d2: 'Hundredths', d3: 'Thousandths' };
  function dialSpec(r) { var p = P(r), ip = Math.max(2, String(Math.floor(p.v)).length), dp = Math.max(2, p.dp); return { ans: p.N * pow(dp - p.dp), dp: dp, places: ['th', 'h', 't', 'o'].slice(4 - Math.min(4, ip)).concat(['d1', 'd2', 'd3'].slice(0, dp)) }; }
  // the answer r (a decimal string) on the dials; alts: [{ r, tag }]
  function decDial(q, r, alts) {
    var S = dialSpec(r), map = {};
    (alts || []).forEach(function (w) { var wp = P(w.r); if (wp.dp > S.dp) return; var v = Math.round(wp.v * pow(S.dp)); if (v !== S.ans && String(v).length <= S.places.length && map[v] == null) map[v] = w.tag; });
    q.input = 'dial'; q.tools = q.tools || []; q.ans = S.ans; q.places = S.places; q.dialLabels = LABS; q.want = r; q.dp = S.dp;
    q.check = function (v) { return v === q.ans; };
    q.detect = function (v) { return v === q.ans ? null : map[v] || 'slip'; };
    q.tip = function (tag) { return tip(tag, q); };
    q.show = function (v) { return str(v, S.dp) + (q.unit ? ' ' + q.unit : ''); };
    return q;
  }
  function intDial(q, n, alts) {
    var map = {}; (alts || []).forEach(function (w) { var v = +w.r; if (Math.round(v) === v && v !== n && map[v] == null) map[v] = w.tag; });
    q.input = 'dial'; q.tools = q.tools || []; q.ans = n; q.places = n >= 100 ? ['h', 't', 'o'] : ['t', 'o']; q.want = String(n);
    q.check = function (v) { return v === q.ans; }; q.detect = function (v) { return v === q.ans ? null : map[v] || 'slip'; }; q.tip = function (tag) { return tip(tag, q); };
    return q;
  }
  function choiceQ(q, opts, R, keepOrder) {
    var seen = {}; opts = opts.filter(function (o) { if (seen[o.t]) return false; seen[o.t] = 1; return true; });
    if (!keepOrder) shuffle(opts, R);
    q.input = 'choice'; q.tools = q.tools || []; q.choices = opts.map(function (o) { return o.t; }); q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true);
    q.check = function (i) { return i === q.ans; };
    q.detect = function (i) { return opts[i] && !opts[i].ok ? opts[i].tag || 'slip' : null; };
    q.tip = function (tag) { return tip(tag, q); };
    return q;
  }
  // x op y on the dials (or as choices), with the misconception map
  function opQ(q, x, op, y) { q.x = x; q.op = op; q.y = y; var r = res(x, op, y); return decDial(q, r, wrongs(x, op, y)); }
  function opChoices(q, x, op, y, R, n) {
    q.x = x; q.op = op; q.y = y; var r = res(x, op, y), opts = [{ t: r, ok: true }];
    wrongs(x, op, y).forEach(function (w) { if (opts.length < (n || 3)) opts.push({ t: w.r, tag: w.tag }); });
    for (var g = 1; opts.length < 3 && g < 9; g++) { var v = str(P(r).N + g, P(r).dp); if (v !== r) opts.push({ t: v, tag: 'slip' }); }
    q.want = r; return choiceQ(q, opts, R);
  }
  function stepsOf(x, op, y) { // short worked steps for a miss
    var r = res(x, op, y), s = [];
    if (isPow(y)) { var k = shiftOf(op, y); s.push((op === '×' ? 'Multiplying' : 'Dividing') + ' by ' + y.s + ' moves every digit ' + Math.abs(k) + (Math.abs(k) === 1 ? ' place ' : ' places ') + (k > 0 ? 'left' : 'right') + '; the point stays after the ones.'); s.push('So ' + x.s + ' ' + op + ' ' + y.s + ' = ' + r + '.'); return s; }
    s.push('Estimate: about ' + est(x) + ' ' + op + ' ' + est(y) + '.');
    if (op === '×' && x.dp === 0) s.push(x.s + ' groups of ' + y.s + ': ' + x.v * y.N + ' ' + ['ones', 'tenths', 'hundredths'][y.dp] + ' = ' + r + '.');
    else if (op === '×') s.push(x.N + ' ' + ['ones', 'tenths', 'hundredths'][x.dp] + ' × ' + y.N + ' ' + ['ones', 'tenths', 'hundredths'][y.dp] + ' = ' + x.N * y.N + ' ' + ['ones', 'tenths', 'hundredths', 'thousandths', 'ten-thousandths'][x.dp + y.dp] + ' = ' + r + '.');
    else if (!y.dp) s.push('Share ' + x.s + ' into ' + y.s + ' equal groups: each gets ' + r + '.');
    else s.push('How many ' + y.s + 's in ' + x.s + '? Multiply both by ' + pow(y.dp) + ': ' + str(x.N * pow(Math.max(0, y.dp - x.dp)), Math.max(0, x.dp - y.dp)) + ' ÷ ' + y.N + ' = ' + r + '.');
    s.push('Check: ' + (op === '×' ? r + ' ÷ ' + y.s + ' = ' + x.s : r + ' × ' + y.s + ' = ' + x.s) + '.');
    return s;
  }
  function explain(q) { var f = modelFig(q.x, q.op, q.y, 'done'); return f ? { steps: stepsOf(q.x, q.op, q.y), fig: f } : { steps: stepsOf(q.x, q.op, q.y) }; }

  /* ---------- number pickers ---------- */
  function tenths(R, lo, hi) { return D(ri(lo, hi, R), 1); }               // 0.3, 1.2 (lo..hi in tenths, the last digit not 0)
  function nz(R, lo, hi) { var v; do { v = ri(lo, hi, R); } while (v % 10 === 0); return v; }
  function genPow(R, level) {
    var ops = level === 1 ? [['×', '10'], ['×', '100']] : level === 2 ? [['÷', '10'], ['÷', '100'], ['×', '1000']] : level === 3 ? [['×', '10'], ['×', '100'], ['×', '1000'], ['÷', '10'], ['÷', '100'], ['÷', '1000']] : [['×', '0.1'], ['×', '0.01'], ['÷', '10'], ['×', '100'], ['÷', '1000']];
    var o = pick(ops, R), x = pick([D(nz(R, 11, 99), 1), D(nz(R, 101, 999), 2), D(nz(R, 1, 9), 1), D(nz(R, 11, 99), 2), P(String(ri(2, 90, R)))], R), y = P(o[1]);
    var rr = res(x, o[0], y); if (!rr) return null; var r = P(rr); if (r.dp > 3 || r.v >= 10000) return null;
    return { x: x, op: o[0], y: y, key: 'pw' + x.s + o[0] + y.s };
  }
  function genTimes(R, level) {
    var n = level === 1 ? ri(2, 4, R) : level === 2 ? ri(2, 4, R) : ri(3, 9, R), a = level === 1 ? tenths(R, 1, 9) : level === 2 ? D(nz(R, 11, 95), 2) : pick([D(nz(R, 11, 49), 1), D(nz(R, 101, 399), 2)], R);
    if (level === 1 && n * a.N < 10) return null;
    return { x: P(String(n)), op: '×', y: a, key: 'tm' + n + 'x' + a.s };
  }
  function genArea(R, level) {
    var a = level <= 2 ? tenths(R, 1, 9) : tenths(R, 11, 29), b = tenths(R, 1, 9);
    if (level === 1 && a.N * b.N < 6) return null;
    return { x: a, op: '×', y: b, key: 'ar' + a.s + 'x' + b.s };
  }
  function genShare(R, level) {
    var n = level === 1 ? ri(2, 4, R) : level === 2 ? ri(2, 4, R) : ri(2, 8, R), q = level === 1 ? D(ri(11, 39, R), 1) : level === 2 ? D(nz(R, 11, 199), 2) : D(nz(R, 11, 299), 2);
    var a = D(q.N * n, q.dp); if (a.dp > 2 || (level <= 2 && a.v >= 10)) return null;
    if (level === 1 && Math.floor(a.v) % n === 0 && a.N % n === 0 && Math.floor(a.v) >= n && level === 1 && R() < 0.2) return null;
    return { x: a, op: '÷', y: P(String(n)), key: 'sh' + a.s + 'd' + n };
  }
  function genMeasure(R, level) {
    var b = pick(level === 1 ? ['0.2', '0.5', '0.3', '0.4'] : level === 2 ? ['0.2', '0.5', '0.3', '0.4', '0.6', '0.25'] : ['0.2', '0.5', '0.4', '0.25', '0.05', '1.5', '0.8'], R), y = P(b), k = ri(level === 1 ? 2 : 3, level === 1 ? 9 : 16, R), x = D(y.N * k, y.dp);
    if (level <= 2 && x.v > 3) return null; if (x.dp > 2) return null;
    return { x: x, op: '÷', y: y, key: 'ms' + x.s + 'd' + y.s };
  }

  /* ---------- whiteboards (600 × 340) ---------- */
  function Tx(x, y, txt, cls, anchor) { return { t: 'text', x: x, y: y, 'text-anchor': anchor || 'middle', cls: cls || '', txt: txt }; }
  function Rc(x, y, w, h, style, cls) { var r = { t: 'rect', x: +x.toFixed(1), y: +y.toFixed(1), width: +w.toFixed(1), height: +h.toFixed(1), cls: cls || '' }; if (style) r.style = style; return r; }
  function Ln(x1, y1, x2, y2, cls) { return { t: 'line', x1: +x1.toFixed(1), y1: +y1.toFixed(1), x2: +x2.toFixed(1), y2: +y2.toFixed(1), cls: cls || 'axis' }; }
  var F = { a: 'fill:rgba(47,109,181,.30);stroke:none', b: 'fill:rgba(217,130,43,.32);stroke:none', ab: 'fill:rgba(106,63,160,.62);stroke:none', g1: 'fill:rgba(47,109,181,.38);stroke:#2F6DB5;stroke-width:2', g2: 'fill:rgba(46,139,87,.38);stroke:#2E8B57;stroke-width:2', rest: 'fill:rgba(217,130,43,.28);stroke:none', one: 'fill:#254761;stroke:#254761', t: 'fill:#2F6DB5;stroke:#fff;stroke-width:1', h: 'fill:#D9822B;stroke:#fff;stroke-width:1' };
  function gridInk(x0, y0, c) { var ink = [Rc(x0, y0, 10 * c, 10 * c, 'fill:#fff;stroke:#5A6573;stroke-width:3')]; for (var i = 1; i < 10; i++) { ink.push(Ln(x0 + i * c, y0, x0 + i * c, y0 + 10 * c, 'dg-gr'), Ln(x0, y0 + i * c, x0 + 10 * c, y0 + i * c, 'dg-gr')); } return ink; }
  function fadeStep() { return { say: spk('Your turn: work out the next step yourself, then press Next.'), ink: [] }; }
  function wrongStep(who, wr, why, y) { return { say: spk(who + ' wrote ' + wr + '. ' + why), ink: [Tx(470, y || 330, '✗ ' + wr, 'small red')] }; }
  // powers of ten on the place-value chart
  function boardShift(x, op, y, o) {
    o = o || {}; var k = shiftOf(op, y), r = res(x, op, y), X = function (e) { return 150 + (3 - e) * 46; }, PL = { 3: 'Th', 2: 'H', 1: 'T', 0: 'O', '-1': 't', '-2': 'h', '-3': 'th' }, steps = [];
    function digs(N, dp) { var c = N, tz = 0; while (c && c % 10 === 0) { c /= 10; tz++; } var s = String(c), e0 = tz - dp, top = e0 + s.length - 1, out = []; for (var i = 0; i < s.length; i++) out.push({ e: top - i, d: s[i] }); var hold = []; for (var e = e0 - 1; e >= 0; e--) hold.push({ e: e, d: '0' }); for (var e2 = top + 1; e2 <= 0; e2++) hold.push({ e: e2, d: '0' }); return { real: out, hold: hold }; }
    var head = [], boxes = [];
    [3, 2, 1, 0, -1, -2, -3].forEach(function (e) { head.push(Tx(X(e), 70, PL[e], 'dg-xs ' + (e > 0 ? 'dg-o' : e === 0 ? 'dg-o' : e === -1 ? 'dg-t' : e === -2 ? 'dg-h' : 'dg-k'))); boxes.push(Rc(X(e) - 19, 82, 38, 38, 'fill:none;stroke:#C9D2DC;stroke-width:2'), Rc(X(e) - 19, 186, 38, 38, 'fill:none;stroke:#C9D2DC;stroke-width:2')); });
    var was = digs(x.N, x.dp), now = digs(x.N, x.dp - k), wasInk = was.real.map(function (d) { return Tx(X(d.e), 111, d.d, 'dg-o'); }).concat(was.hold.map(function (d) { return Tx(X(d.e), 111, d.d, 'dg-xs'); }));
    steps.push({ say: spk((o.title || 'Work out ' + x.s + ' ' + op + ' ' + y.s) + '. Write the digits in the place-value chart. The point always sits after the ones.'),
      ink: [Tx(300, 34, o.title || (x.s + ' ' + op + ' ' + y.s), 'lab'), Tx(100, 111, 'was', 'dg-xs'), Tx(100, 215, 'now', 'dg-xs'), { t: 'circle', cx: X(0) + 23, cy: 116, r: 4, cls: 'dg-pt' }, { t: 'circle', cx: X(0) + 23, cy: 220, r: 4, cls: 'dg-pt' }].concat(head, boxes, wasInk) });
    if (o.fade) steps.push(fadeStep());
    var arrows = was.real.map(function (d) { return Ln(X(d.e), 126, X(d.e + k) + (k > 0 ? 6 : -6), 180, 'hop' + (k < 0 ? ' back' : '')); });
    steps.push({ say: spk((op === '×' ? 'Multiplying' : 'Dividing') + ' by ' + y.s + (y.v < 1 ? ', which is the same as ' + (op === '×' ? 'dividing' : 'multiplying') + ' by ' + str(1, -Math.abs(k)) : '') + ', moves every digit ' + Math.abs(k) + (Math.abs(k) === 1 ? ' place ' : ' places ') + (k > 0 ? 'left' : 'right') + '.'),
      ink: arrows.concat(now.real.map(function (d) { return Tx(X(d.e), 215, d.d, 'dg-o'); })) });
    steps.push({ say: spk(now.hold.length ? 'Zeros hold the empty places between the digits and the point.' : 'No empty places need a zero.'), ink: now.hold.map(function (d) { return Tx(X(d.e), 215, d.d, 'dg-xs'); }) });
    steps.push({ say: spk(x.s + ' ' + op + ' ' + y.s + ' = ' + r + '. Check: ' + (k > 0 ? r + ' is ' + (k === 1 ? 'ten' : k === 2 ? 'a hundred' : 'a thousand') + ' times as much.' : r + ' is less than ' + x.s + '.')), ink: [Tx(300, 284, x.s + ' ' + op + ' ' + y.s + ' = ' + r + ' ✓', 'lab good')] });
    if (o.wrong) steps.push(wrongStep(o.wrong.who || 'Sam', o.wrong.r, o.wrong.why, 324));
    return steps;
  }
  function piecesInk(H, x, y, sc) { // wholes, tenth strips and hundredth cells for H hundredths
    sc = sc || 1; var o = Math.floor(H / 100), t = Math.floor(H / 10) % 10, h = H % 10, ink = [], i, cx = x;
    for (i = 0; i < o; i++) { ink.push(Rc(cx, y + 8, 30 * sc, 30 * sc, F.one)); cx += 34 * sc; }
    for (i = 0; i < t; i++) { ink.push(Rc(cx, y, 6 * sc, 46 * sc, F.t)); cx += 8 * sc; }
    cx += 4;
    for (i = 0; i < h; i++) ink.push(Rc(cx + (i % 2) * 7 * sc, y + Math.floor(i / 2) * 7 * sc, 6 * sc, 6 * sc, F.h));
    return ink;
  }
  // a whole number times a decimal: equal groups
  function boardTimes(n, a, o) {
    o = o || {}; var x = P(String(n)), r = mul(x, a), steps = [], ink = [], rowH = n <= 3 ? 64 : 52;
    for (var i = 0; i < n; i++) ink = ink.concat([Tx(36, 76 + i * rowH, a.s, 'dg-xs', 'middle')], piecesInk(a.N * pow(2 - a.dp), 64, 50 + i * rowH, n <= 3 ? 1 : 0.85));
    steps.push({ say: spk((o.title || n + ' × ' + a.s) + ' means ' + n + ' groups of ' + a.s + '. Estimate: about ' + n + ' × ' + est(a) + '.'), ink: [Tx(300, 30, o.title || (n + ' × ' + a.s), 'lab')].concat(ink) });
    if (o.fade) steps.push(fadeStep());
    var tot = n * a.N * pow(2 - a.dp), T = Math.floor(tot / 10), H = tot % 10, unit = a.dp === 1 ? 'tenths' : 'hundredths';
    steps.push({ say: spk('Put the groups together: ' + n + ' × ' + a.N + ' ' + unit + ' = ' + n * a.N + ' ' + unit + '.'), ink: [Tx(470, 100, n + ' × ' + a.N + ' ' + unit, 'small'), Tx(470, 136, '= ' + n * a.N + ' ' + unit, 'small')] });
    steps.push({ say: spk('Trade: 10 hundredths make 1 tenth, and 10 tenths make 1 whole. That is ' + Math.floor(tot / 100) + ' wholes, ' + (T % 10) + ' tenths and ' + H + ' hundredths.'), ink: [Tx(470, 180, Math.floor(tot / 100) + ' wholes ' + (T % 10) + ' tenths ' + H + ' hundredths', 'dg-xs')] });
    steps.push({ say: spk('So ' + n + ' × ' + a.s + ' = ' + r + ', close to the estimate.'), ink: [Tx(470, 236, '= ' + r + ' ✓', 'lab good')] });
    if (o.wrong) steps.push(wrongStep(o.wrong.who || 'Sam', o.wrong.r, o.wrong.why, 290));
    return steps;
  }
  // a decimal times a decimal (tenths) on the hundredths grid
  function boardArea(a, b, o) {
    o = o || {}; var A = a.N, B = b.N, G = Math.max(1, Math.ceil(A / 10)), c = G === 1 ? 22 : G === 2 ? 15 : 10.5, gap = 10, x0 = 50, y0 = 66, r = mul(a, b), steps = [], ink = [], g;
    var gx = function (g) { return x0 + g * (10 * c + gap); };
    for (g = 0; g < G; g++) ink = ink.concat(gridInk(gx(g), y0, c));
    steps.push({ say: spk((o.title || 'Work out ' + a.s + ' × ' + b.s) + '. Estimate first: about ' + est(a) + ' × ' + est(b) + '. One big square is one whole.'), ink: [Tx(300, 30, o.title || (a.s + ' × ' + b.s), 'lab'), Tx(470, 80, '≈ ' + est(a) + ' × ' + est(b), 'small')].concat(ink) });
    var cols = [], rows = [], both = [];
    for (g = 0; g < G; g++) { var w = Math.max(0, Math.min(10, A - g * 10)); if (w) { cols.push(Rc(gx(g), y0, w * c, 10 * c, F.a)); both.push(Rc(gx(g), y0, w * c, B * c, F.ab)); } rows.push(Rc(gx(g), y0, 10 * c, B * c, F.b)); }
    steps.push({ say: spk('Shade ' + a.s + ' across: ' + A + ' columns, each a tenth of a whole.'), ink: cols.concat([Tx(x0 + Math.min(A, 10 * G) * c / 2 + (A > 10 ? gap / 2 : 0), y0 - 10, a.s, 'small')]) });
    if (o.fade) steps.push(fadeStep());
    steps.push({ say: spk('Shade ' + b.s + ' down: ' + B + ' rows.'), ink: rows.concat([Tx(x0 - 8, y0 + B * c / 2 + 8, b.s, 'small', 'end')]) });
    steps.push({ say: spk('The overlap is ' + A + ' × ' + B + ' = ' + A * B + ' small squares. Each small square is one hundredth, so ' + A + ' tenths × ' + B + ' tenths = ' + A * B + ' hundredths.'), ink: both.concat([Tx(470, 150, A + ' tenths × ' + B + ' tenths', 'dg-xs'), Tx(470, 184, '= ' + A * B + ' hundredths', 'dg-xs')]) });
    steps.push({ say: spk('So ' + a.s + ' × ' + b.s + ' = ' + r + '.' + (a.v < 1 ? ' It is smaller than both numbers: a part of a part.' : ' It is close to the estimate.')), ink: [Tx(470, 236, '= ' + r + ' ✓', 'lab good')] });
    if (o.wrong) steps.push(wrongStep(o.wrong.who || 'Sam', o.wrong.r, o.wrong.why, 290));
    return steps;
  }
  // a decimal divided by a whole number: sharing
  function boardShare(a, n, o) {
    o = o || {}; var H = a.N * pow(2 - a.dp), q = H / n, r = str(q, 2), steps = [], bw = Math.min(130, 520 / n);
    var pool = piecesInk(H, 60, 52, 0.85), boxes = [];
    for (var i = 0; i < n; i++) boxes.push(Rc(40 + i * (bw + 8), 180, bw, 110, 'fill:none;stroke:#B9A3D6;stroke-width:2'), Tx(40 + i * (bw + 8) + bw / 2, 204, 'group ' + (i + 1), 'dg-xs'));
    steps.push({ say: spk((o.title || 'Work out ' + a.s + ' ÷ ' + n) + '. Share ' + a.s + ' equally into ' + n + ' groups. Estimate: about ' + Math.round(a.v) + ' ÷ ' + n + '.'), ink: [Tx(300, 30, o.title || (a.s + ' ÷ ' + n), 'lab')].concat(pool, boxes) });
    if (o.fade) steps.push(fadeStep());
    var each = { o: Math.floor(q / 100), t: Math.floor(q / 10) % 10, h: q % 10 }, left = Math.floor(H / 100) - each.o * n, say = H < 100 ? 'There are no wholes: start with the tenths.' : 'Share the wholes: ' + each.o + ' each' + (left ? ', ' + left + ' left over. Trade ' + (left === 1 ? 'it' : 'them') + ' for ' + left * 10 + ' tenths.' : '.');
    var ink1 = []; for (i = 0; i < n; i++) for (var k = 0; k < each.o; k++) ink1.push(Rc(48 + i * (bw + 8) + k * 26, 216, 22, 22, F.one));
    steps.push({ say: spk(say), ink: ink1 });
    var tl = Math.floor(H / 10) - (each.o * 10 + each.t) * n, ink2 = []; for (i = 0; i < n; i++) for (k = 0; k < each.t; k++) ink2.push(Rc(48 + i * (bw + 8) + k * Math.min(8, (bw - 16) / 9), 246, Math.min(6, (bw - 16) / 9 - 1.5), 34, F.t));
    steps.push({ say: spk('Share the tenths: ' + each.t + ' each' + (tl ? ', ' + tl + ' left over. Trade for ' + tl * 10 + ' hundredths and share them: ' + each.h + ' each.' : '.')), ink: ink2.concat(each.h ? (function () { var z = []; for (var j = 0; j < n; j++) for (var m = 0; m < each.h; m++) z.push(Rc(48 + j * (bw + 8) + m * 7, 284, 5.5, 5.5, F.h)); return z; })() : []) });
    steps.push({ say: spk('Each group gets ' + r + '. Check: ' + r + ' × ' + n + ' = ' + a.s + '.'), ink: [Tx(470, 130, '= ' + r + ' each ✓', 'lab good')] });
    if (o.wrong) steps.push(wrongStep(o.wrong.who || 'Sam', o.wrong.r, o.wrong.why, 330));
    return steps;
  }
  // dividing by a decimal: how many groups (b in tenths), then both numbers scaled by 10
  function boardMeasure(a, b, o) {
    o = o || {}; var A = a.N * pow(1 - a.dp), B = b.N * pow(1 - b.dp), G = Math.max(1, Math.ceil(A / 10)), c = G === 1 ? 20 : G === 2 ? 14 : 10, gap = 10, x0 = 30, y0 = 60, k = A / B, steps = [], ink = [], g;
    var gx = function (g) { return x0 + g * (10 * c + gap); }, colX = function (C) { return gx(Math.floor(C / 10)) + (C % 10) * c; };
    for (g = 0; g < G; g++) { ink = ink.concat(gridInk(gx(g), y0, c)); var w = Math.max(0, Math.min(10, A - g * 10)); if (w) ink.push(Rc(gx(g), y0, w * c, 10 * c, F.rest)); }
    steps.push({ say: spk((o.title || 'Work out ' + a.s + ' ÷ ' + b.s) + '. It asks: how many ' + b.s + 's are in ' + a.s + '? Shade ' + a.s + ': ' + A + ' tenths.'), ink: [Tx(300, 30, o.title || (a.s + ' ÷ ' + b.s), 'lab')].concat(ink) });
    if (o.fade) steps.push(fadeStep());
    var gi = [];
    for (var j = 0; j < k; j++) { var C0 = j * B, C1 = (j + 1) * B; while (C0 < C1) { var cut = Math.min(C1, (Math.floor(C0 / 10) + 1) * 10); gi.push(Rc(colX(C0), y0, (cut - C0) * c, 10 * c, j % 2 ? F.g2 : F.g1)); C0 = cut; } gi.push(Tx(colX(j * B) + (Math.floor((j * B) / 10) === Math.floor(((j + 1) * B - 1) / 10) ? B * c / 2 : c / 2), y0 + 10 * c + 22, String(j + 1), 'dg-xs')); }
    steps.push({ say: spk('Ring groups of ' + b.s + ', that is ' + B + (B === 1 ? ' column' : ' columns') + ' each. There are ' + k + ' groups.'), ink: gi });
    steps.push({ say: spk('In tenths: ' + A + ' tenths ÷ ' + B + ' tenths = ' + A + ' ÷ ' + B + ' = ' + k + '. Multiplying both numbers by 10 keeps the answer.'), ink: [Tx(470, 260, a.s + ' ÷ ' + b.s + ' = ' + A + ' ÷ ' + B, 'dg-xs')] });
    steps.push({ say: spk('So ' + a.s + ' ÷ ' + b.s + ' = ' + k + '. Check: ' + k + ' × ' + b.s + ' = ' + a.s + '.'), ink: [Tx(470, 296, '= ' + k + ' ✓', 'lab good')] });
    if (o.wrong) steps.push(wrongStep(o.wrong.who || 'Sam', o.wrong.r, o.wrong.why, 330));
    return steps;
  }
  // estimate to place the point: a line from 0 with the estimate and the candidates
  function boardPoint(x, op, y, o) {
    o = o || {}; var r = P(res(x, op, y)), e = op === '×' ? est(x) * est(y) : est(x) / est(y), steps = [], top = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 5000].filter(function (t) { return t >= Math.max(r.v, e) * 1.15; })[0] || 10000, X = function (v) { return 60 + Math.min(1.08, v / top) * 440; };
    steps.push({ say: spk('Work out ' + x.s + ' ' + op + ' ' + y.s + '. The digits are ' + String(r.N).split('').join(' ') + '. Where does the point go? Estimate first: about ' + est(x) + ' ' + op + ' ' + est(y) + ' = ' + (Math.round(e * 100) / 100) + '.'),
      ink: [Tx(300, 36, x.s + ' ' + op + ' ' + y.s, 'lab'), Tx(300, 80, '≈ ' + est(x) + ' ' + op + ' ' + est(y) + ' = ' + Math.round(e * 100) / 100, 'small'), Ln(60, 200, 500, 200), Ln(60, 190, 60, 210), Ln(500, 190, 500, 210), Tx(60, 236, '0', 'dg-xs'), Tx(500, 236, String(top), 'dg-xs')] });
    if (o.fade) steps.push(fadeStep());
    steps.push({ say: spk('Mark the estimate on the line.'), ink: [{ t: 'circle', cx: +X(e).toFixed(1), cy: 200, r: 7, cls: 'dg-pt2' }, Tx(X(e), 176, '≈', 'dg-xs')] });
    var c1 = str(r.N, r.dp + 1), c2 = str(r.N, r.dp - 1);
    steps.push({ say: spk(c2 + ' is far too big and ' + c1 + ' is far too small. ' + r.s + ' is close to the estimate.'), ink: [{ t: 'circle', cx: +X(r.v).toFixed(1), cy: 200, r: 7, cls: 'dg-pt' }, Tx(X(r.v), 262, r.s, 'small')] });
    steps.push({ say: spk('So ' + x.s + ' ' + op + ' ' + y.s + ' = ' + r.s + '.'), ink: [Tx(300, 310, '= ' + r.s + ' ✓', 'lab good')] });
    return steps;
  }
  // the board that fits a calculation
  function boardFor(x, op, y, o) {
    if (isPow(y)) return boardShift(x, op, y, o);
    if (op === '×' && x.dp === 0 && x.v <= 4) return boardTimes(x.v, y, o);
    if (op === '×' && x.dp === 1 && y.dp === 1 && x.v <= 2.9 && y.v < 1) return boardArea(x, y, o);
    if (op === '÷' && y.dp === 0 && y.v <= 4) return boardShare(x, y.v, o);
    if (op === '÷' && y.dp === 1 && x.dp <= 1 && x.v <= 3) return boardMeasure(x, y, o);
    return boardPoint(x, op, y, o);
  }
  var WHY = {
    'add-zero': 'Adding a zero to a decimal does not change it. Every digit must move.',
    'shift-way': 'The digits moved the wrong way or the wrong number of places.',
    'point-align': 'Tenths times tenths make hundredths, not tenths.',
    'count-places': 'Counting places after dropping a zero, or when dividing, puts the point in the wrong place.',
    'place-error': 'The point is in the wrong place: it is far from the estimate.',
    'scale-one': 'Only one number was multiplied by 10, so the question changed.'
  };
  function critique(x, op, y, who) { var w = wrongs(x, op, y), pref = ['add-zero', 'point-align', 'scale-one', 'count-places', 'shift-way', 'place-error']; for (var i = 0; i < pref.length; i++) for (var j = 0; j < w.length; j++) if (w[j].tag === pref[i]) return { r: w[j].r, tag: w[j].tag, who: who || 'Sam', why: WHY[w[j].tag] }; return null; }
  function boardAudit(B) { return B.steps.length >= 4 ? '' : 'too few steps'; }
  function auditOp(q) { var r = res(q.x, q.op, q.y); if (q.input === 'choice') return q.choices[q.ans] === r ? '' : 'key ' + q.choices[q.ans] + ' not ' + r; return q.ans === dialSpec(r).ans ? '' : 'key ' + q.ans + ' not ' + r; }

  window.G23G5DM = { ri: ri, pick: pick, shuffle: shuffle, P: P, D: D, str: str, pow: pow, mul: mul, div: div, res: res, isPow: isPow, shiftOf: shiftOf, wrongs: wrongs, est: est, spk: spk,
    node: node, fig: fig, modelCfg: modelCfg, modelFig: modelFig, fresh: fresh, tip: tip, decDial: decDial, intDial: intDial, choiceQ: choiceQ, opQ: opQ, opChoices: opChoices, stepsOf: stepsOf, explain: explain,
    tenths: tenths, nz: nz, genPow: genPow, genTimes: genTimes, genArea: genArea, genShare: genShare, genMeasure: genMeasure, dialSpec: dialSpec,
    boardShift: boardShift, boardTimes: boardTimes, boardArea: boardArea, boardShare: boardShare, boardMeasure: boardMeasure, boardPoint: boardPoint, boardFor: boardFor, critique: critique, WHY: WHY,
    boardAudit: boardAudit, auditOp: auditOp, SK: {} };
})();

/* ---------- skills built on one generator: ten, groups, area, share (dials, or choices at the top level) ---------- */
(function () {
  var K = window.G23G5DM;
  function lv(score) { return score < 30 ? 1 : score < 60 ? 2 : score < 85 ? 3 : 4; }
  function mk(name, gen, title, slip) {
    function make(score, R, recent) {
      var level = lv(score), p = K.fresh(function (R) { var g = gen(R, level); if (g) g.key = name + level + g.key; return g; }, R, recent);
      var q = { key: p.key, kind: name, level: level };
      q.text = p.x.s + ' ' + p.op + ' ' + p.y.s + ' = ?'; q.say = K.spk(q.text); q.eq = [p.x.s, p.op, p.y.s, '=', '?']; q.showEq = true;
      if (level === 4) K.opChoices(q, p.x, p.op, p.y, R); else K.opQ(q, p.x, p.op, p.y);
      if (level === 1) { var f = K.modelFig(p.x, p.op, p.y, 'start'); if (f) q.fig = f; }
      q.explain = K.explain(q); q.slipTip = slip;
      return q;
    }
    function board(q, R) {
      var p; for (var g = 0; g < 60; g++) { p = gen(R, Math.min(name === 'groups' ? 2 : 3, Math.max(1, q.level))); if (p && p.x.s + p.y.s !== q.x.s + q.y.s && (name !== 'groups' || p.x.v <= 4)) break; }
      if (name === 'groups' && p.x.v > 4) p.x = K.P('3');
      return { title: title, steps: K.boardFor(p.x, p.op, p.y, { fade: q.level >= 3, wrong: q.level >= 2 ? K.critique(p.x, p.op, p.y) : null }) };
    }
    return { make: make, board: board, audit: K.auditOp };
  }
  K.SK.ten = mk('ten', K.genPow, 'Digits move, the point stays', 'Count the places: one for each 10. Left to multiply, right to divide.');
  K.SK.groups = mk('groups', K.genTimes, 'Equal groups of a decimal', 'Count the units: 3 groups of 4 tenths is 12 tenths, then trade.');
  K.SK.area = mk('area', K.genArea, 'Tenths times tenths', 'Tenths times tenths make hundredths. Estimate to check the size.');
  K.SK.share = mk('share', K.genShare, 'Share one place at a time', 'Share the wholes, trade what is left over, then share the tenths.');
})();

/* ---------- skill: g5dm-estimate (estimate.js) ---------- */
(function () {
  var K = window.G23G5DM;
  function make(score, R, recent) {
    var level = score < 35 ? 1 : score < 65 ? 2 : score < 85 ? 3 : 4;
    var p = K.fresh(function (R) {
      var x, y, op;
      if (level <= 2) { x = K.D(K.nz(R, 11, level === 1 ? 49 : 99), 1); y = K.D(K.nz(R, 11, level === 1 ? 49 : 99), 1); op = '×'; if (x.v < 1.5 || y.v < 1.5) return null; }
      else if (level === 3) { y = K.P(String(K.ri(2, 9, R))); var q0 = K.D(K.nz(R, 101, 999), 2); x = K.D(q0.N * y.v, 2); op = '÷'; if (x.v > 99) return null; }
      else { x = K.P(String(K.pick([6, 8, 12, 15, 20, 24, 30, 40], R))); y = K.P(K.pick(['0.5', '0.25', '0.75', '0.2', '1.5', '2.5', '0.1'], R)); op = K.pick(['×', '÷'], R); if (!K.res(x, op, y)) return null; }
      return { x: x, y: y, op: op, key: 'est' + level + x.s + op + y.s };
    }, R, recent);
    var x = p.x, y = p.y, op = p.op, r = K.P(K.res(x, op, y)), q = { key: p.key, kind: 'estimate', level: level, x: x, y: y, op: op };
    if (level <= 3) {
      var digs = String(r.N);
      q.text = 'The digits of ' + x.s + ' ' + op + ' ' + y.s + ' are ' + digs + '. Estimate, then choose where the point goes.'; q.say = K.spk(q.text.replace(digs, digs.split('').join(' ')));
      K.choiceQ(q, [{ t: r.s, ok: true }, { t: K.str(r.N, r.dp - 1), tag: op === '×' ? 'point-align' : 'place-error' }, { t: K.str(r.N, r.dp + 1), tag: 'place-error' }], R);
      q.want = r.s;
      q.explain = { steps: ['Estimate: about ' + K.est(x) + ' ' + op + ' ' + K.est(y) + '.', r.s + ' is the one close to that.'] };
      q.slipTip = 'Round each number to a whole first.';
    } else {
      var more = r.v > x.v;
      q.text = 'Without working it out: is ' + x.s + ' ' + op + ' ' + y.s + ' more or less than ' + x.s + '?'; q.say = K.spk(q.text);
      K.choiceQ(q, [{ t: (more ? 'More' : 'Less') + ' than ' + x.s, ok: true }, { t: (more ? 'Less' : 'More') + ' than ' + x.s, tag: 'bigger-smaller' }], R, true);
      q.want = r.s;
      q.explain = { steps: [y.s + ' is ' + (y.v < 1 ? 'less' : 'more') + ' than 1.', (op === '×' ? 'Multiplying' : 'Dividing') + ' by it gives ' + (more ? 'more' : 'less') + ': ' + x.s + ' ' + op + ' ' + y.s + ' = ' + r.s + '.'] };
      q.slipTip = 'Compare the second number with 1.';
    }
    return q;
  }
  function board(q, R) {
    var x, y; do { x = K.D(K.nz(R, 15, 79), 1); y = K.D(K.nz(R, 15, 59), 1); } while (x.s === q.x.s || x.v < 1.5 || y.v < 1.5);
    return { title: 'Estimate to place the point', steps: K.boardPoint(x, '×', y, { fade: q.level >= 3 }) };
  }
  function audit(q) {
    var r = K.res(q.x, q.op, q.y);
    if (q.level <= 3) return q.choices[q.ans] === r ? '' : 'key';
    return q.choices[q.ans].indexOf(+r > q.x.v ? 'More' : 'Less') === 0 ? '' : 'key';
  }
  K.SK.estimate = { make: make, board: board, audit: audit };
})();

/* ---------- skill: g5dm-howmany (howmany.js) ---------- */
(function () {
  var K = window.G23G5DM;
  function make(score, R, recent) {
    var level = score < 30 ? 1 : score < 60 ? 2 : score < 85 ? 3 : 4;
    var p = K.fresh(function (R) { var g = K.genMeasure(R, Math.min(3, level)); if (!g) return null; if (level === 1 && g.y.dp > 1) return null; g.key = 'hm' + level + g.key; return g; }, R, recent);
    var x = p.x, y = p.y, r = K.res(x, '÷', y), q = { key: p.key, kind: 'howmany', level: level, x: x, y: y, op: '÷' };
    if (level === 1) {
      q.text = 'How many ' + y.s + 's are in ' + x.s + '?'; q.say = K.spk(q.text);
      K.intDial(q, +r, K.wrongs(x, '÷', y)); q.fig = K.fig({ mode: 'measure', a: x.s, b: y.s, show: 'start' });
    } else if (level === 2) {
      var s = Math.pow(10, y.dp), A = K.str(x.N * Math.pow(10, Math.max(0, y.dp - x.dp)), Math.max(0, x.dp - y.dp)), B = String(y.N);
      q.text = x.s + ' ÷ ' + y.s + ' has the same answer as which?'; q.say = K.spk(q.text);
      var opts = [{ t: A + ' ÷ ' + B, ok: true }, { t: x.s + ' ÷ ' + B, tag: 'scale-one' }, { t: A + ' ÷ ' + y.s, tag: 'scale-one' }];
      K.choiceQ(q, opts, R); q.want = r; q.A = A; q.B = B;
      q.explain = { steps: ['Multiply both numbers by ' + s + ': ' + x.s + ' ÷ ' + y.s + ' = ' + A + ' ÷ ' + B + '.', 'Both are now counted in the same small units, so the answer stays ' + r + '.'] };
    } else if (level === 3) {
      q.text = x.s + ' ÷ ' + y.s + ' = ?'; q.say = K.spk(q.text); q.eq = [x.s, '÷', y.s, '=', '?']; q.showEq = true;
      K.decDial(q, r, K.wrongs(x, '÷', y));
    } else {
      q.text = x.s + ' ÷ ' + y.s + ' = ?'; q.say = K.spk(q.text); q.eq = [x.s, '÷', y.s, '=', '?']; q.showEq = true;
      K.opChoices(q, x, '÷', y, R);
    }
    if (!q.explain) q.explain = K.explain(q);
    q.slipTip = 'Count how many ' + y.s + 's fit in ' + x.s + ', or multiply both numbers by 10.';
    return q;
  }
  function board(q, R) {
    var p; for (var g = 0; g < 60; g++) { p = K.genMeasure(R, 1); if (p && p.x.s !== q.x.s && p.y.dp === 1 && p.x.dp <= 1) break; }
    var w = K.critique(p.x, '÷', p.y);
    return { title: 'How many groups?', steps: K.boardMeasure(p.x, p.y, { fade: q.level >= 3, wrong: q.level >= 2 ? w : null }) };
  }
  function audit(q) {
    var r = K.res(q.x, '÷', q.y);
    if (q.level === 1) return q.ans === +r ? '' : 'key';
    if (q.level === 2) return q.choices[q.ans] === q.A + ' ÷ ' + q.B && K.res(K.P(q.A), '÷', K.P(q.B)) === r ? '' : 'key';
    return K.auditOp(q);
  }
  K.SK.howmany = { make: make, board: board, audit: audit };
})();

/* ---------- skill: g5dm-mistake (mistake.js) ---------- */
(function () {
  var K = window.G23G5DM;
  var WHO = ['Sam', 'Lina', 'Omar', 'Mei', 'Kwame', 'Amara', 'Arjun', 'Sofía'];
  var GENS = [function (R) { return K.genPow(R, 3); }, function (R) { return K.genArea(R, 2); }, function (R) { return K.genArea(R, 3); }, function (R) { return K.genMeasure(R, 2); }, function (R) { return K.genTimes(R, 1); }, function (R) { return K.genShare(R, 2); }];
  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 75 ? 2 : 3;
    var p = K.fresh(function (R) {
      var g = K.pick(GENS, R)(R); if (!g) return null; var w = K.wrongs(g.x, g.op, g.y).filter(function (z) { return z.tag !== 'place-error' || R() < 0.3; });
      if (!w.length) return null; var c = K.pick(w, R); g.wr = c.r; g.tag = c.tag; g.who = K.pick(WHO, R); g.key = 'mis' + level + g.x.s + g.op + g.y.s + c.tag; return g;
    }, R, recent);
    var x = p.x, y = p.y, op = p.op, r = K.res(x, op, y), q = { key: p.key, kind: 'mistake', level: level, x: x, y: y, op: op, wr: p.wr, mtag: p.tag };
    var claim = p.who + ' says ' + x.s + ' ' + op + ' ' + y.s + ' = ' + p.wr + '.';
    if (level === 1) { q.text = claim + ' Is that right?'; K.choiceQ(q, [{ t: 'No, it is ' + r, ok: true }, { t: 'Yes', tag: p.tag }], R, true); q.want = r; }
    else if (level === 2) { q.text = claim + ' What is the right answer?'; K.opQ(q, x, op, y); }
    else {
      q.text = claim + ' What went wrong?';
      var opts = [{ t: K.WHY[p.tag], ok: true }, { t: 'Nothing: it is right', tag: p.tag }];
      Object.keys(K.WHY).forEach(function (t) { if (opts.length < 3 && t !== p.tag && t !== 'place-error') opts.push({ t: K.WHY[t], tag: 'slip' }); });
      K.choiceQ(q, opts, R); q.want = r;
    }
    q.say = K.spk(q.text);
    q.explain = { steps: [K.WHY[p.tag]].concat(K.stepsOf(x, op, y).slice(-2)) }; var f = level < 3 ? K.modelFig(x, op, y, 'done') : null; if (f) q.explain.fig = f; // level 3 has long choices: no picture, so the miss screen fits a phone
    q.slipTip = 'Work it out yourself with a picture or an estimate, then compare.';
    return q;
  }
  function board(q, R) {
    var p; for (var g = 0; g < 60; g++) { p = K.pick([function (R) { return K.genArea(R, 2); }, function (R) { return K.genPow(R, 1); }, function (R) { return K.genMeasure(R, 1); }], R)(R); if (p && p.x.s !== q.x.s && K.critique(p.x, p.op, p.y) && (p.op !== '÷' || p.y.dp === 1)) break; }
    return { title: 'Find the mistake', steps: K.boardFor(p.x, p.op, p.y, { wrong: K.critique(p.x, p.op, p.y) }) };
  }
  function audit(q) {
    var r = K.res(q.x, q.op, q.y);
    if (q.wr === r) return 'the mistake is right';
    if (q.level === 2) return K.auditOp(q);
    if (q.level === 1) return q.choices[q.ans] === 'No, it is ' + r ? '' : 'key';
    return q.choices[q.ans] === K.WHY[q.mtag] ? '' : 'key';
  }
  K.SK.mistake = { make: make, board: board, audit: audit };
})();

/* ---------- skill: g5dm-stories (stories.js) ---------- */
(function () {
  var K = window.G23G5DM;
  var NAMES = ['Rania', 'Zaid', 'Malak', 'Kenji', 'Amara', 'Sofía', 'Arjun', 'Leila', 'Tariq', 'Mei', 'Kwame', 'Noor', 'Ji-woo', 'Wanjiru'];
  function make(score, R, recent) {
    var level = score < 30 ? 1 : score < 60 ? 2 : score < 85 ? 3 : 4;
    var p = K.fresh(function (R) {
      var who = K.pick(NAMES, R), kinds = level === 1 ? ['juice', 'laps'] : level === 2 ? ['juice', 'laps', 'pour', 'dates'] : level === 3 ? ['fabric', 'pour', 'ribbon', 'dates'] : ['fabric', 'ribbon', 'cloth', 'pour'], kind = K.pick(kinds, R), x, y, op, text, unit;
      if (kind === 'juice') { var pr = K.D(K.pick([75, 125, 150, 175, 225, 250, 135, 95], R), 2), n = K.ri(2, 6, R); x = K.P(String(n)); y = pr; op = '×'; unit = 'SAR'; text = 'A juice costs ' + pr.s + ' SAR at the AISR shop. ' + who + ' buys ' + n + '. How much is that?'; }
      else if (kind === 'laps') { var lap = K.D(K.pick([4, 5, 6, 8, 25, 45], R), K.pick([1, 1, 2], R)); if (lap.v >= 1) return null; var nl = K.ri(2, 8, R); x = K.P(String(nl)); y = lap; op = '×'; unit = 'km'; text = 'One lap of the AISR track is ' + lap.s + ' km. ' + who + ' runs ' + nl + ' laps. How far is that?'; }
      else if (kind === 'pour') { var jugs = K.ri(2, 5, R), each = K.D(K.ri(3, 15, R) * 5, 2); x = K.D(each.N * jugs, 2); y = K.P(String(jugs)); op = '÷'; unit = 'L'; text = who + ' pours ' + x.s + ' L of juice equally into ' + jugs + ' jugs. How much is in each jug?'; }
      else if (kind === 'dates') { var cost = K.D(K.pick([35, 45, 55, 65, 75, 85, 15, 25], R), 2), by = K.pick([10, 100], R); x = cost; y = K.P(String(by)); op = '×'; unit = 'SAR'; text = 'At a market in Riyadh, one date costs ' + cost.s + ' SAR. What do ' + by + ' dates cost?'; }
      else if (kind === 'fabric') { var m = K.D(K.pick([5, 25, 75, 4, 6, 15], R), K.pick([1, 2], R)); if (m.v >= 2 || m.dp > 2) return null; var price = K.P(String(K.pick([8, 12, 20, 16, 40], R))); x = price; y = m; op = '×'; unit = 'SAR'; text = 'Fabric costs ' + price.s + ' SAR for each metre. ' + who + ' buys ' + m.s + ' m. How much does it cost?'; if (K.P(K.res(x, op, y)).dp > 2) return null; }
      else if (kind === 'ribbon') { var piece = K.P(K.pick(['0.25', '0.5', '0.2', '0.4', '0.3'], R)), k = K.ri(3, 12, R); x = K.D(piece.N * k, piece.dp); y = piece; op = '÷'; unit = ''; text = who + ' cuts ' + x.s + ' m of ribbon into pieces ' + piece.s + ' m long. How many pieces?'; }
      else { var w = K.tenths(R, 2, 9), l = K.tenths(R, 2, 9); x = w; y = l; op = '×'; unit = 'm²'; text = 'In Nairobi, a cloth is ' + w.s + ' m by ' + l.s + ' m. What is its area in square metres?'; }
      return { x: x, y: y, op: op, text: text, unit: unit, story: kind, key: 'st' + kind + x.s + op + y.s };
    }, R, recent);
    var q = { key: p.key, kind: 'story', level: level, text: p.text, unit: p.unit, story: p.story };
    q.say = K.spk(p.text.replace('m²', 'square metres'));
    if (p.story === 'ribbon') { q.x = p.x; q.y = p.y; q.op = p.op; K.intDial(q, +K.res(p.x, p.op, p.y), K.wrongs(p.x, p.op, p.y)); }
    else K.opQ(q, p.x, p.op, p.y);
    q.explain = K.explain(q);
    q.slipTip = 'Decide: equal groups or a part (multiply), sharing or how many fit (divide). Estimate first.';
    return q;
  }
  function board(q, R) {
    var a, n; do { a = K.D(K.pick([125, 75, 150, 225, 175], R), 2); n = K.ri(2, 4, R); } while (q.y && a.s === q.y.s);
    return { title: 'Prices for equal groups', steps: K.boardTimes(n, a, { fade: q.level >= 3, title: n + ' juices at ' + a.s + ' SAR each', wrong: q.level >= 2 ? { who: 'Sam', r: K.str(K.P(K.mul(K.P(String(n)), a)).N, K.P(K.mul(K.P(String(n)), a)).dp + 1), why: K.WHY['place-error'] } : null }) };
  }
  function audit(q) { var r = K.res(q.x, q.op, q.y); if (q.story === 'ribbon') return q.ans === +r ? '' : 'key'; return K.auditOp(q); }
  K.SK.stories = { make: make, board: board, audit: audit };
})();
