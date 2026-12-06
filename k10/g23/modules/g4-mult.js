/* Module: Multiplying multi-digit numbers (g4-mult, Grade 4, 4.NBT.5). Up to a four-digit number times a one-digit
   number, and a two-digit number times a two-digit number. Follows the Grade 4 multi-digit multiplication section of
   curriculum/k10/MANIPULATIVES-RESEARCH.md and builds on the Grade 3 area model (md-area-model: 4 × 23 = 80 + 12).
   Representations, in this order: equal groups and arrays (recalled from Grade 3 in the challenge), the area model with
   partial products (the core; the new tool g23/pvarea.js splits each factor at place-value boundaries, cuts the
   rectangle into one cell per partial product and writes the equation live), then the written record of the partial
   products (the vertical layout, one line per cell) and, briefly, the compact form with trades, read back as partial
   products. Estimation checks every product.
   The detective separates the research's tags: missing-cross (23 × 14 = 200 + 12), place-value (3 × 40 = 12),
   added-parts (20 × 4 → 24), one-part (4 × 236 → 800 + 30 + 6), digits (4 × 23 → 812), trade-error (236 × 4 = 824),
   add-parts (right partial products, wrong sum), no-estimate. one-part, digits and add-parts are the Grade 3 tags, so
   Grade 3 evidence reads the same way.
   Contexts: tiling the AISR hall, the Riyadh Metro, date boxes in Al-Qassim, Diriyah, a Jeddah fish market; a library in
   Nairobi, a cinema in Seoul and a market in Istanbul for transfer. Wording is our own.
   Every answer is computed from its numbers and re-derived by g23/tools/validate.js (data.calc). */
(function () {
  var S = G23.S;
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function w3(n) { var h = Math.floor(n / 100), r = n % 100, out = []; if (h) out.push(NUM[h] + ' hundred'); if (r) out.push(r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : '')); return out.join(' '); }
  function words(n) { if (!n) return 'zero'; var th = Math.floor(n / 1000), r = n % 1000, out = []; if (th) out.push(w3(th) + ' thousand'); if (r) out.push(w3(r)); return out.join(' '); }
  function sp(c) {
    return c.replace(/(\d),(\d{3})/g, '$1$2').replace(/Al-Qassim/g, 'al-ka-SEEM').replace(/Diriyah/g, 'dir-EE-ya')
      .replace(/=\s*\?/g, ' equals what?').replace(/×/g, ' times ').replace(/−/g, ' minus ').replace(/\+/g, ' plus ').replace(/=/g, ' equals ')
      .replace(/\d+/g, function (m) { return words(+m); }).replace(/ {2,}/g, ' ').replace(/ ([.,?!])/g, '$1').trim()
      .replace(/(^|[.!?] +(?:~+ +)?)([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); });
  }
  function Q(c, s) { var t = s || sp(c); return t === c ? S(c) : S(c, t); }
  function fmt(n) { var s = String(n); return s.length > 3 ? s.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : s; }
  function X(a, b) { return fmt(a) + ' × ' + fmt(b); }
  function cyc(list, k) { var n = list.length, out = []; for (var i = 0; i < n; i++) out.push(list[(i - k + n * 3) % n]); return { choices: out, ans: k % n, at: function (j) { return (k + j) % n; } }; }
  function parts(n) { var s = String(n), out = []; for (var i = 0; i < s.length; i++) { var v = +s[i] * Math.pow(10, s.length - 1 - i); if (v) out.push(v); } return out; }
  function lead(x) { return +String(x)[0]; }
  function cellsOf(a, b) { var out = []; parts(b).forEach(function (y) { parts(a).forEach(function (x) { out.push({ x: x, y: y, p: x * y }); }); }); return out; }
  function noCarrySum(list) { var mx = Math.max.apply(null, list.map(function (v) { return String(v).length; })), out = 0; for (var k = 0; k < mx; k++) { var d = 0; list.forEach(function (v) { d += Math.floor(v / Math.pow(10, k)) % 10; }); out += (d % 10) * Math.pow(10, k); } return out; }
  // what a wrong product suggests: every answer the research's errors would give, read from the two factors
  function wrongs(a, b) {
    var T = a * b, ap = parts(a), bp = parts(b), cs = cellsOf(a, b), m = {};
    function put(v, t) { if (v !== T && v >= 0 && m[v] == null) m[v] = t; }
    if (ap.length === 2 && bp.length === 2) put(ap[0] * bp[0] + ap[1] * bp[1], 'missing-cross');
    put(cs.reduce(function (s, q) { return s + lead(q.x) * lead(q.y); }, 0), 'place-value');
    cs.forEach(function (q) { put(T - q.p + lead(q.x) * lead(q.y), 'place-value'); });
    if (b >= 10) put(a * (b % 10) + a * Math.floor(b / 10), 'place-value');
    put(cs.reduce(function (s, q) { return s + q.x + q.y; }, 0), 'added-parts'); put(a + b, 'added-parts');
    cs.forEach(function (q) { put(T - q.p + q.x + q.y, 'added-parts'); });
    if (bp.length > 1) bp.forEach(function (y) { put(a * y, 'one-part'); });
    if (b < 10) { ap.forEach(function (x) { put(T - x * b + x, 'one-part'); put(x * b, 'one-part'); });
      put(+String(a).split('').map(function (d) { return String(+d * b); }).join(''), 'digits');
      var s = String(a), out = []; // the compact method: trade forgotten, and trade added before multiplying
      for (var i = s.length - 1; i >= 0; i--) { var p = +s[i] * b; out.unshift(i ? String(p % 10) : String(p)); }
      put(+out.join(''), 'trade-error');
      var res = [], c2 = 0; for (var j = s.length - 1; j >= 0; j--) { var p2 = (+s[j] + c2) * b; res.unshift(j ? String(p2 % 10) : String(p2)); c2 = Math.floor(p2 / 10); } put(+res.join(''), 'trade-error');
    }
    put(noCarrySum(cs.map(function (q) { return q.p; })), 'add-parts');
    return m;
  }
  function detProd(a, b) { var m = wrongs(a, b); return function (v) { return [m[v] || 'slip']; }; }
  var D4 = { places: ['th', 'h', 't', 'o'] }, D2 = { places: ['t', 'o'] };
  // still pictures (the components load before the module in the browser; the validator has no DOM, so guard)
  function PV(o) { return window.G23Fig && G23Fig.pvarea ? G23Fig.pvarea(o) : ''; }
  function eqFig(t) { return '<div class="g23-eq">' + t + '</div>'; }
  function wordsFig(t) { return '<p class="pv-words">' + t + '</p>'; }
  function shop(items) { return '<div class="pv-shop">' + items.map(function (x) { return '<div><span class="pv-ico">' + x[0] + '</span><b>' + x[1] + '</b>' + x[2] + '</div>'; }).join('') + '</div>'; }
  // the written record of the partial products (ones row first, right to left); o: { hide: line index, total: false }
  function recFig(a, b, o) {
    o = o || {}; var lines = cellsOf(a, b).reverse(), h = '<table class="pva-rec" style="margin:0 auto;font-size:24px" aria-label="Written record of ' + X(a, b) + '"><tbody>';
    h += '<tr><td></td><td class="pva-rn">' + fmt(a) + '</td><td></td></tr><tr class="pva-rl"><td class="pva-rop">×</td><td class="pva-rn">' + fmt(b) + '</td><td></td></tr>';
    lines.forEach(function (q, i) { h += '<tr><td></td><td class="pva-rn"' + (i === o.hide ? ' style="color:#B03A2E"' : '') + '>' + (i === o.hide ? '?' : fmt(q.p)) + '</td><td class="pva-rw" style="font-size:16px">' + X(q.x, q.y) + '</td></tr>'; });
    h += '<tr class="pva-rt"><td></td><td class="pva-rn">' + (o.total === false || o.hide != null ? '?' : fmt(a * b)) + '</td><td></td></tr></tbody></table>';
    return h;
  }
  function round1(n) { var p = Math.pow(10, String(n).length - 1); return Math.round(n / p) * p; }
  function same(x, y) { return x.length === y.length && x.every(function (v, i) { return v === y[i]; }); }
  function stOK(st) { return st && st.aParts; }

  /* ---------- split: place-value parts on the tool ---------- */
  function splitItem(a, b, support) {
    var two = b >= 10, it = { group: 'split', dim: 'procedure', claim: 'split', kind: 'tool', tool: 'pvarea', cfg: { a: a, b: b, total: 'hide' },
      check: function (st) { return stOK(st) && st.full; }, example: { full: true }, detect: function () { return ['slip']; },
      diag: function (st) { return !stOK(st) ? null : !st.fullA ? Q('Cut ' + fmt(a) + ' between every two digits.') : Q('Now cut ' + fmt(b) + ' into tens and ones.'); },
      say: Q(two ? 'Split both factors of ' + X(a, b) + ' into tens and ones. ~ Tap a ✂ or drag a cut.' : 'Split ' + fmt(a) + ' into its place-value parts. ~ Tap a ✂ or drag a cut.', two ? 'Split both factors of ' + sp(X(a, b)) + ' into tens and ones. Tap the scissors or drag a cut.' : 'Split ' + sp(fmt(a)) + ' into its place-value parts. Tap the scissors or drag a cut.') };
    if (support) { it.support = true; it.say = Q('Every digit is its own part. ~ ' + fmt(a) + ' = ' + parts(a).map(fmt).join(' + ') + (two ? ', ~ and ' + fmt(b) + ' = ' + parts(b).join(' + ') : '') + '. ~ Make those cuts.'); }
    return it;
  }
  function splitChoose(n, k) {
    var p = parts(n), d = String(n).split('').filter(function (x) { return x !== '0'; }), list = [p.map(fmt).join(' + '), d.join(' + '), fmt(p[0] + (p[1] || 0)) + ' + ' + p.slice(1).map(fmt).join(' + ')], c = cyc(list, k);
    return { group: 'split', dim: 'concept', claim: 'split', kind: 'choose', choices: c.choices, ans: c.ans, fig: { html: eqFig(fmt(n) + ' = ?') },
      say: Q('Which shows ' + fmt(n) + ' split into place-value parts?'), detect: function (i) { return i === c.at(1) ? ['place-value'] : ['slip']; } };
  }
  function microSplit() {
    return { group: 'split', dim: 'concept', support: true, micro: true, microFor: ['place-value', 'digits'], screens: [
      { kind: 'talk', fig: { html: PV({ a: 236, b: 4, full: true, cells: 'facts' }) }, say: Q('236 is 2 hundreds, ~ 3 tens ~ and 6 ones: ~ 200 + 30 + 6, ~ not 2 + 3 + 6. ~ Each part keeps its place.') },
      { kind: 'tool', tool: 'pvarea', cfg: { a: 47, b: 3, total: 'hide' }, check: function (st) { return stOK(st) && st.fullA; }, example: { full: true },
        diag: function () { return Q('Tap the ✂ between the 4 and the 7.', 'Tap the scissors between the four and the seven.'); }, say: Q('Split 47 into tens and ones.'), done: Q('47 = 40 + 7. ~ So 47 × 3 = 40 × 3 + 7 × 3.') }
    ] };
  }

  /* ---------- partial products with place value ---------- */
  function partialItem(x, y, support) {
    var it = { group: 'partial', dim: 'procedure', claim: 'partial', kind: 'dial', ans: x * y, data: { calc: [x, '×', y] }, dial: D4, fig: { html: eqFig(X(x, y) + ' = ?') },
      say: Q(X(x, y) + ' = ?'), detect: function (v) { if (v === lead(x) * lead(y)) return ['place-value']; if (v === x * y * 10 || v * 10 === x * y) return ['place-value']; if (v === x + y) return ['added-parts']; return ['slip']; } };
    var big = x >= 10 ? x : y, small = big === x ? y : x, unit = ['', 'tens', 'hundreds', 'thousands'][String(big).length - 1];
    if (!support) { it.peek = { html: wordsFig(fmt(big) + ' is ' + lead(big) + ' ' + unit + '.') }; it.peekLabel = 'Show me a hint'; }
    if (support) { it.support = true; it.fig = { html: wordsFig(small + ' × ' + lead(big) + ' ' + unit + ' = ' + small * lead(big) + ' ' + unit) }; it.say = Q(small + ' × ' + lead(big) + ' = ' + small * lead(big) + ', ~ so ' + small + ' × ' + lead(big) + ' ' + unit + ' is ' + small * lead(big) + ' ' + unit + '. ~ ' + X(x, y) + ' = ?'); }
    return it;
  }
  function partial2(x, y) { // tens × tens
    return { group: 'partial', dim: 'procedure', claim: 'partial', kind: 'dial', ans: x * y, data: { calc: [x, '×', y] }, dial: D4, fig: { html: eqFig(X(x, y) + ' = ?') }, peek: { html: wordsFig(X(x, y) + ' = ' + lead(x) + ' × ' + lead(y) + ' × 10 × 10') }, peekLabel: 'Show me a hint',
      say: Q(X(x, y) + ' = ?'), detect: function (v) { if (v === lead(x) * lead(y) || v === lead(x) * lead(y) * 10) return ['place-value']; if (v === x + y) return ['added-parts']; return ['slip']; } };
  }
  function microPartial() {
    return { group: 'partial', dim: 'procedure', support: true, micro: true, microFor: ['place-value', 'added-parts'], screens: [
      { kind: 'talk', fig: { html: wordsFig('3 × 40 = 3 × 4 tens = 12 tens = 120') }, say: Q('3 × 40 is 3 groups of 4 tens. ~ That is 12 tens, ~ and 12 tens is 120, ~ not 12. ~ And it is times, ~ not plus: ~ 3 + 40 is only 43.') },
      { kind: 'dial', fig: { html: wordsFig('6 × 3 tens = 18 tens') }, ans: 180, data: { calc: [6, '×', 30] }, dial: D4, say: Q('6 × 30 = ?'), done: Q('180. ~ 18 tens.') }
    ] };
  }

  /* ---------- one-digit × multi-digit with the area model ---------- */
  function productItem(a, b, support) {
    var it = { group: 'product', dim: 'procedure', claim: 'product', kind: 'dial', ans: a * b, data: { calc: [a, '×', b] }, dial: D4, fig: { html: eqFig(X(a, b) + ' = ?') },
      say: Q(X(a, b) + ' = ?'), detect: detProd(a, b) };
    if (!support) { it.peek = { html: PV({ a: a, b: b, full: true, cells: 'facts', total: 'hide' }) }; it.peekLabel = 'Show me an area model'; }
    if (support) { it.support = true; it.fig = { html: PV({ a: a, b: b, full: true, total: 'hide', strip: true }) }; it.say = Q('Here are the partial products. ~ Add them up. ~ ' + X(a, b) + ' = ?'); }
    return it;
  }
  function microProduct() {
    return { group: 'product', dim: 'procedure', support: true, micro: true, microFor: ['one-part', 'digits', 'add-parts'], screens: [
      { kind: 'talk', fig: { html: PV({ a: 236, b: 4, full: true, strip: true }) }, say: Q('236 × 4. ~ Every part of 236 is multiplied by 4: ~ 800 + 120 + 24. ~ Then add carefully: ~ 944. ~ Not 812, ~ and not 800 + 30 + 6.') },
      { kind: 'dial', fig: { html: PV({ a: 152, b: 3, full: true, total: 'hide', strip: true }) }, ans: 456, data: { calc: [152, '×', 3] }, dial: D4, say: Q('152 × 3 = ?'), done: Q('300 + 150 + 6 = 456.') }
    ] };
  }

  /* ---------- two-digit × two-digit: all four partial products ---------- */
  function crossItem(a, b, support) {
    var it = { group: 'cross', dim: 'procedure', claim: 'cross', kind: 'dial', ans: a * b, data: { calc: [a, '×', b] }, dial: D4, fig: { html: eqFig(X(a, b) + ' = ?') },
      say: Q(X(a, b) + ' = ?'), detect: detProd(a, b) };
    if (!support) { it.peek = { html: PV({ a: a, b: b, full: true, cells: 'facts', total: 'hide' }) }; it.peekLabel = 'Show me an area model'; }
    if (support) { it.support = true; it.fig = { html: PV({ a: a, b: b, full: true, total: 'hide', strip: true }) }; it.say = Q('Four cells, ~ four partial products. ~ Add all four. ~ ' + X(a, b) + ' = ?'); }
    return it;
  }
  function crossCount(a, b, k) {
    var list = ['4', '2', '3'], c = cyc(list, k);
    return { group: 'cross', dim: 'concept', claim: 'cross', kind: 'choose', choices: c.choices, ans: c.ans, fig: { html: eqFig(X(a, b)) }, peek: { html: PV({ a: a, b: b, full: true, cells: 'none' }) }, peekLabel: 'Show me an area model',
      say: Q('How many partial products are there in ' + X(a, b) + '?'), detect: function (i) { return i === c.at(1) ? ['missing-cross'] : ['slip']; } };
  }
  function microCross() {
    return { group: 'cross', dim: 'concept', support: true, micro: true, microFor: ['missing-cross', 'one-part'], screens: [
      { kind: 'talk', fig: { html: PV({ a: 23, b: 14, full: true, faded: [[0, 1], [1, 0]] }) }, say: Q('23 × 14 = 200 + 12 forgets two cells: ~ 3 × 10 ~ and 20 × 4. ~ Every part of 23 multiplies every part of 14. ~ 200 + 30 + 80 + 12 = 322.') },
      { kind: 'dial', fig: { html: PV({ a: 32, b: 21, full: true, total: 'hide', strip: true }) }, ans: 672, data: { calc: [32, '×', 21] }, dial: D4, say: Q('Add all four cells. ~ 32 × 21 = ?'), done: Q('600 + 40 + 30 + 2 = 672.') }
    ] };
  }

  /* ---------- the written record and trades ---------- */
  function recordItem(a, b, hide, support) {
    var lines = cellsOf(a, b).reverse(), q = lines[hide];
    var it = { group: 'record', dim: 'procedure', claim: 'record', kind: 'dial', ans: q.p, data: { calc: [q.x, '×', q.y] }, dial: D4, fig: { html: recFig(a, b, { hide: hide }) },
      say: Q('This written record lists the partial products of ' + X(a, b) + '. ~~ What is the missing line?'),
      detect: function (v) { if (v === lead(q.x) * lead(q.y)) return ['place-value']; if (v === q.x + q.y) return ['added-parts']; return ['slip']; } };
    if (support) { it.support = true; it.fig = { html: PV({ a: a, b: b, full: true, mark: [[Math.floor((lines.length - 1 - hide) / parts(a).length), (lines.length - 1 - hide) % parts(a).length]], hide: [[Math.floor((lines.length - 1 - hide) / parts(a).length), (lines.length - 1 - hide) % parts(a).length]] }) + recFig(a, b, { hide: hide }) }; it.say = Q('Each line of the record is one cell. ~ The missing line is ' + X(q.x, q.y) + '.'); }
    return it;
  }
  function firstTrade(a, b) { var s = String(a), o = +s[s.length - 1], t = +s[s.length - 2]; return { o: o, t: t, p1: o * b, c: Math.floor(o * b / 10), tens: t * b + Math.floor(o * b / 10) }; }
  function tradeItem(a, b) {
    var f = firstTrade(a, b);
    return { group: 'record', dim: 'procedure', claim: 'record', kind: 'dial', ans: f.tens, data: { calc: [f.t, '×', b, '+', f.c] }, dial: D2,
      fig: { html: wordsFig(X(a, b) + ' the short way<br><small>' + f.o + ' × ' + b + ' = ' + f.p1 + ': write ' + (f.p1 % 10) + ', trade ' + f.c + ' tens</small>') },
      say: Q(X(a, b) + ' the short way. ~ ' + f.o + ' × ' + b + ' = ' + f.p1 + ': ~ write ' + (f.p1 % 10) + ' and trade ' + f.c + ' tens. ~~ Now ' + f.t + ' tens × ' + b + ', ~ plus the traded tens. ~ How many tens?'),
      detect: function (v) { if (v === f.t * b || v === (f.t + f.c) * b) return ['trade-error']; return ['slip']; } };
  }
  function tradeMistake(a, b, k) {
    var wrong = +String(a).split('').map(function (d, i, arr) { var p = +d * b; return i ? String(p % 10) : String(p); }).join('');
    var list = ['The traded tens were left out', 'Nothing: ' + fmt(wrong) + ' is right', 'Add ' + fmt(b) + ' instead of multiplying'], c = cyc(list, k);
    return { group: 'record', dim: 'concept', claim: 'record', kind: 'choose', choices: c.choices, ans: c.ans, fig: { html: eqFig(X(a, b) + ' = ' + fmt(wrong) + ' ?') }, peek: { html: PV({ a: a, b: b, full: true, strip: true }) }, peekLabel: 'Show me an area model',
      say: Q('Noura wrote ' + X(a, b) + ' = ' + fmt(wrong) + '. ~~ What went wrong?'), detect: function (i) { return i === c.at(1) ? ['trade-error'] : i === c.at(2) ? ['added-parts'] : ['slip']; } };
  }
  function microRecord() {
    return { group: 'record', dim: 'procedure', support: true, micro: true, microFor: ['trade-error', 'place-value'], screens: [
      { kind: 'talk', fig: { html: recFig(236, 4) }, say: Q('The written record is the area model in a column. ~ 6 × 4 = 24, ~ 30 × 4 = 120, ~ 200 × 4 = 800. ~ The short way only puts these together: ~ the 2 tens from 24 are traded into the tens place.') },
      { kind: 'dial', fig: { html: wordsFig('147 × 3<br><small>7 × 3 = 21: write 1, trade 2 tens</small>') }, ans: 14, data: { calc: [4, '×', 3, '+', 2] }, dial: D2, say: Q('147 × 3. ~ 7 × 3 = 21: ~ write 1, trade 2 tens. ~ Now 4 tens × 3, ~ plus the 2 traded tens. ~ How many tens?'), done: Q('12 + 2 = 14 tens. ~ Write 4, ~ trade 1 hundred.') }
    ] };
  }

  /* ---------- estimate to check ---------- */
  function estChoose(a, b, k, support) {
    var e = round1(a) * round1(b), list = [fmt(e), fmt(e / 10), fmt(e * 10)], c = cyc(list, k);
    if (support) return { group: 'estimate', dim: 'concept', claim: 'estimate', kind: 'choose', support: true, choices: c.choices, ans: c.ans, fig: { html: wordsFig(fmt(a) + ' ≈ ' + fmt(round1(a)) + ' &nbsp; ' + fmt(b) + ' ≈ ' + fmt(round1(b))) },
      say: Q(fmt(a) + ' is about ' + fmt(round1(a)) + ', ~ and ' + fmt(b) + ' is about ' + fmt(round1(b)) + '. ~ Which is the best estimate for ' + X(a, b) + '?'), detect: function (i) { return i === c.ans ? ['slip'] : ['no-estimate']; } };
    return { group: 'estimate', dim: 'concept', claim: 'estimate', kind: 'choose', choices: c.choices, ans: c.ans, fig: { html: eqFig(X(a, b) + ' ≈ ?') },
      say: Q('Round each number. ~ Which is the best estimate for ' + X(a, b) + '?'), detect: function (i) { return i === c.ans ? ['slip'] : ['no-estimate']; } };
  }
  function reasonable(a, b, claimed, k) {
    var e = round1(a) * round1(b), ok = claimed === a * b, near = 'it is close to ' + X(round1(a), round1(b)) + ' = ' + fmt(e);
    var list = ok ? ['Yes: ' + near, 'No: it should be much bigger'] : ['No: it is about ' + X(round1(a), round1(b)) + ' = ' + fmt(e), 'Yes: it looks about right'], c = cyc(list, k);
    return { group: 'estimate', dim: 'concept', claim: 'estimate', kind: 'choose', choices: c.choices, ans: c.ans, fig: { html: eqFig(X(a, b) + ' = ' + fmt(claimed) + ' ?') },
      say: Q('Faisal says ' + X(a, b) + ' = ' + fmt(claimed) + '. ~~ Is that reasonable?'), detect: function (i) { return i === c.at(1) ? ['no-estimate'] : ['slip']; } };
  }
  function microEstimate() {
    return { group: 'estimate', dim: 'concept', support: true, micro: true, microFor: ['no-estimate'], screens: [
      { kind: 'talk', fig: { html: wordsFig('38 × 12 ≈ 40 × 10 = 400') }, say: Q('Before you trust an answer, ~ estimate. ~ 38 is about 40, ~ 12 is about 10. ~ 40 × 10 = 400, ~ so 38 × 12 is near 400, ~ not 4,560.') },
      { kind: 'choose', fig: { html: eqFig('52 × 29 ≈ ?') }, choices: ['1,500', '150', '15,000'], ans: 0, say: Q('52 is about 50, ~ 29 is about 30. ~ Which is the best estimate?'), hint: Q('50 × 30 = 5 × 3 hundreds.'), right: Q('1,500. ~ 50 × 30 = 1,500.') }
    ] };
  }

  /* ---------- more than one way (the Flexible dimension) ---------- */
  function flexSplit(a, b) {
    var A = a * b, ob = parts(b);
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      { kind: 'tool', tool: 'pvarea', cfg: { a: a, b: b, total: 'hide' }, check: function (st) { return stOK(st) && st.full; }, example: { full: true }, detect: function () { return ['slip']; },
        diag: function () { return Q('Cut both factors into tens and ones.'); }, say: Q('Split both factors of ' + X(a, b) + '.') },
      { kind: 'dial', fig: { html: PV({ a: a, b: b, full: true, total: 'hide', strip: true }) }, ans: A, data: { calc: [a, '×', b] }, dial: D4, say: Q('Add the four cells. ~ ' + X(a, b) + ' = ?'), detect: detProd(a, b) },
      { kind: 'tool', tool: 'pvarea', cfg: { a: a, b: b, allow: { a: false, b: true } }, check: function (st) { return stOK(st) && st.splitB && !st.splitA; }, example: { bParts: ob },
        diag: function () { return Q('Cut only ' + fmt(b) + '.'); }, say: Q('A second way: ~ split only ' + fmt(b) + '.'), done: Q(X(a, ob[0]) + ' + ' + X(a, ob[1]) + ' = ' + fmt(a * ob[0]) + ' + ' + fmt(a * ob[1]) + ' = ' + fmt(A) + '. ~ The same product.') }
    ] };
  }
  function flexRecord(a, b) {
    var cs = cellsOf(a, b), q = cs[2], list = [fmt(q.p), fmt(lead(q.x) * lead(q.y)), fmt(q.x + q.y)], c = cyc(list, 1);
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      { kind: 'dial', fig: { html: eqFig(X(a, b) + ' = ?') }, peek: { html: PV({ a: a, b: b, full: true, cells: 'facts', total: 'hide' }) }, peekLabel: 'Show me an area model', ans: a * b, data: { calc: [a, '×', b] }, dial: D4, say: Q(X(a, b) + ' = ? ~ Use any way you like.'), detect: detProd(a, b) },
      { kind: 'choose', fig: { html: PV({ a: a, b: b, full: true, cells: 'facts', mark: [[1, 0]] }) }, choices: c.choices, ans: c.ans, say: Q('A second way: ~ the written record. ~~ Which line of the record matches the ringed cell, ~ ' + X(q.x, q.y) + '?'),
        detect: function (i) { return i === c.at(1) ? ['place-value'] : i === c.at(2) ? ['added-parts'] : ['slip']; } }
    ] };
  }
  function flexSupport() {
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', kind: 'choose', support: true, fig: { html: PV({ a: 23, b: 14, full: true, strip: true }) }, choices: ['Yes: both are 322', 'No: four parts make more'], ans: 0,
      say: Q('23 × 14 as four cells: ~ 200 + 30 + 80 + 12. ~ Or as two rows: ~ 230 + 92. ~~ Do both ways give the same product?'), detect: function () { return ['slip']; } };
  }
  function microTwoWays() {
    return { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: { html: '<div class="ad-ways"><div><b>Four cells</b>200 + 30 + 80 + 12<br>= 322</div><div><b>Two rows</b>23 × 10 + 23 × 4<br>230 + 92 = 322</div></div>' },
        say: Q('Two ways to cut the same rectangle. ~ Cut both factors, ~ or cut only one. ~ The area does not change, ~ so the product is the same.') },
      { kind: 'choose', fig: { html: eqFig('31 × 12') }, choices: ['31 × 10 + 31 × 2', '31 × 10 + 2', '30 × 10 + 1 × 2'], ans: 0, say: Q('Which is another way to find 31 × 12?'), hint: Q('All of 31 multiplies both parts of 12.'), right: Q('Yes! ~ 310 + 62 = 372.') }
    ] };
  }

  /* ---------- transfer ---------- */
  function story(a, b, say, fig) {
    return { group: 'context', claim: 'apply', kind: 'dial', ans: a * b, data: { calc: [a, '×', b] }, dial: D4, fig: { html: fig }, peek: { html: PV({ a: a, b: b, full: true, cells: 'facts', total: 'hide' }) }, peekLabel: 'Show me an area model', say: Q(say), detect: detProd(a, b) };
  }
  function estStory(a, b, claimed, say, fig, k) {
    var it = reasonable(a, b, claimed, k); it.group = 'reason'; it.claim = 'apply'; delete it.dim; it.say = Q(say); it.fig = { html: fig }; return it;
  }

  G23.module({
    id: 'g4-mult', title: 'Multiplying multi-digit numbers', grade: '4', strand: 'Number and operations in base ten', icon: '✖️', retainGroups: ['partial', 'product', 'cross', 'estimate'],
    claims: {
      'split': 'Splits each factor into place-value parts and matches them to the sides of an area model',
      'partial': 'Finds partial products with place value (3 × 40 = 120, 20 × 30 = 600, 2,000 × 4 = 8,000)',
      'product': 'Multiplies a two-, three- or four-digit number by a one-digit number by adding partial products',
      'cross': 'Multiplies two two-digit numbers with all four partial products, none forgotten',
      'record': 'Reads the written method as a record of partial products and handles trades',
      'estimate': 'Rounds the factors to estimate a product and checks whether an answer is reasonable',
      'apply': 'Uses multi-digit multiplication in new situations (rows of seats, boxes, distances)',
      'flexible': 'Finds the same product in two ways: different cuts of the area model, the area model and the written record'
    },
    misconceptions: {
      'missing-cross': { label: 'Forgets the cross products in two-digit × two-digit (23 × 14 = 200 + 12)', foundational: true, warmup: 'g4m-cross' },
      'place-value': { label: 'Drops the place value of a part (3 × 40 = 12, or a missing zero in the record)', foundational: true, warmup: 'g4m-place' },
      'added-parts': { label: 'Adds the parts instead of multiplying them (20 × 4 → 24)', warmup: 'g4m-place' },
      'one-part': { label: 'Multiplies only one part of a factor (4 × 236 → 800 + 30 + 6)', foundational: true, warmup: 'g4m-cross' },
      'digits': { label: 'Writes digit products side by side (4 × 23 → 812)', warmup: 'g4m-place' },
      'trade-error': { label: 'Mishandles a trade in the short written method (236 × 4 = 824)', warmup: 'g4m-trade' },
      'add-parts': { label: 'Right partial products, wrong sum' },
      'no-estimate': { label: 'Accepts an answer far from a quick estimate (38 × 12 = 4,560)', warmup: 'g4m-trade' }
    },
    probes: {
      'missing-cross': { confirm: [1], screen: { kind: 'choose', fig: { html: PV({ a: 21, b: 13, full: true, cells: 'none' }) }, say: Q('Quick question. ~ Which partial products make 21 × 13?'), choices: ['200 + 10 + 60 + 3', '200 + 3', '20 + 1 + 10 + 3'], ans: 0 } },
      'place-value': { confirm: [0], alt: { 2: 'added-parts' }, screen: { kind: 'choose', say: Q('Quick question. ~ What is 4 × 30?'), choices: ['12', '120', '34'], ans: 1 } },
      'added-parts': { confirm: [1], screen: { kind: 'choose', say: Q('Quick question. ~ In an area model, ~ the cell 20 × 4 holds ...'), choices: ['80', '24', '204'], ans: 0 } },
      'one-part': { confirm: [0], screen: { kind: 'choose', fig: { html: PV({ a: 132, b: 3, full: true, cells: 'facts' }) }, say: Q('Quick question. ~ Rami says 132 × 3 = 300 + 30 + 2. ~~ Is he right?'), choices: ['Yes', 'No: every part is multiplied by 3'], ans: 1 } },
      'digits': { confirm: [0], screen: { kind: 'choose', say: Q('Quick question. ~ 4 × 2 = 8 and 4 × 3 = 12. ~ So 4 × 23 is ...'), choices: ['812', '92', '20'], ans: 1 } },
      'trade-error': { confirm: [0], screen: { kind: 'choose', say: Q('Quick question. ~ 25 × 3 the short way: ~ 5 × 3 = 15, ~ write 5, ~ trade 1 ten. ~ Then 2 tens × 3 is 6 tens. ~ How many tens now?'), choices: ['6', '7', '9'], ans: 1 } },
      'add-parts': { confirm: [0], screen: { kind: 'choose', say: Q('Quick question. ~ 200 + 30 + 80 + 12 = ?'), choices: ['312', '322', '232'], ans: 1 } },
      'no-estimate': { confirm: [0], screen: { kind: 'choose', say: Q('Quick question. ~ Could 49 × 21 be 10,290?'), choices: ['Yes', 'No: it is about 50 × 20 = 1,000'], ans: 1 } }
    },
    warmups: {
      'g4m-cross': { title: 'Sam forgot two cells', skill: 'g4-mult',
        demo: { tool: 'pvarea', cfg: { a: 23, b: 14, total: 'toggle' } },
        launch: 'Write 23 × 14 = 20 × 10 + 3 × 4 = 212 on the board. Ask: "Sam multiplied tens by tens and ones by ones. Do you agree?" Thumbs up or down.',
        steps: ['Take votes before showing anything.', 'Draw a 23 by 14 rectangle and cut both sides into tens and ones: four cells.', 'Fill the cells: 200, 30, 80, 12. Point to the two cells Sam left out.'],
        talk: ['Why does 23 × 14 need four partial products?', 'How many partial products does 345 × 6 need? Why?'],
        listen: 'Listen for "every part of one number multiplies every part of the other". Students who pair tens with tens are using the rule for adding.' },
      'g4m-place': { title: 'Is 3 × 40 equal to 12?', skill: 'g4-mult',
        demo: { tool: 'pvarea', cfg: { a: 43, b: 3 } },
        launch: 'Write 3 × 40 = 12 and 3 × 40 = 120. Ask: "Which is right, and how do you know?"',
        steps: ['Say 40 as 4 tens: 3 groups of 4 tens is 12 tens.', 'Show 12 tens as 120 with base-ten rods.', 'Split 43 on the tool and read the cells: 120 and 9.'],
        talk: ['What is 20 × 30? Say it in tens and hundreds.', 'Why is 20 × 4 not 24?'],
        listen: 'Listen for the unit: tens times ones gives tens, tens times tens gives hundreds.' },
      'g4m-trade': { title: 'Check with an estimate', skill: 'g4-mult',
        demo: { tool: 'pvarea', cfg: { a: 236, b: 4, record: true } },
        launch: 'Write 236 × 4 = 824. Ask: "Without working it out, could this be right?"',
        steps: ['Round: 236 is about 200 or 250; 4 × 250 = 1,000. 824 is a bit low.', 'Show the partial products 800 + 120 + 24 and the written record.', 'Find the lost trade: 24 ones is 2 tens and 4 ones.'],
        talk: ['When is an estimate good enough to catch a mistake?', 'Where do the small traded digits in the short method come from?'],
        listen: 'Listen for estimates used as a check, and for the trade described as tens or hundreds, not as "carry the 2".' }
    },
    fb: {
      right: [Q('Yes! ~ That\'s it.'), Q('You got it!'), Q('Well done!')],
      tryAgain: Q('Not quite. ~ Have another try.'),
      onePlace: Q('Try one step at a time.'),
      reveal: Q('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: Q('Not this time. ~ Here is the answer. ~ Next, ~ let\'s look at it together.'),
      showMe: Q('Here is one way. ~ Take a look.'),
      slip: Q('That looks like a small slip. ~ Here is the answer. ~ Let\'s try another one.'),
      reversed: Q('Check each place.'), packOnes: Q('Check the ones.'), packTens: Q('Check the tens.'),
      checkH: Q('Check the hundreds.'), checkT: Q('Check the tens.'), checkO: Q('Check the ones.'), zeroTens: Q('The tens digit is zero.'), zeroOnes: Q('The ones digit is zero.'),
      dialHint: Q('Not quite. ~ Multiply every part, ~ then add the parts.'),
      solveHint: Q('Not quite. ~ Picture the area model.'),
      switchAsk: Q('Yes! ~ Now show it a different way.'), switchAskTool: Q('Yes! ~ Now show it with a tool.'), switchDifferent: Q('Try a different way.'), switchLand: Q('Use the tool to reach the answer, ~ then check.'), switchDone: Q('Two different ways!'),
      howAsk: Q('You did it without a tool! ~ How did you work it out?'), howThanks: Q('Thank you for telling me how you did it.'),
      sameWay: Q('You already found that way.'), anotherWay: Q('Another way! ~ Keep going.'),
      noteTry: Q('Try another word.'), notesDone: Q('Your notes are complete! ~ You wrote them yourself.'),
      probeThanks: Q('Thank you! ~ That helps me understand your thinking.'),
      finished: Q('You did it! ~ Look at everything you can do.'),
      timeUp: Q('Time is up for today! ~ Your work is saved. ~ Look at what you showed.'),
      retainIntro: Q('Welcome back! ~ Let\'s see what you remember. ~ Just a few questions.')
    },
    parts: [
      /* 1. challenge: tiling the AISR hall, before any teaching */
      { key: 'challenge', screens: [
        { kind: 'choose', predict: true, fig: { html: shop([['🧑🏽', 'Omar', '20 × 10 + 3 × 4 = 212'], ['👩🏻', 'Lina', '23 × 14 = 322']]) },
          say: Q('The AISR hall floor is 23 tiles long ~ and 14 tiles wide. ~ Omar multiplies tens by tens ~ and ones by ones: ~ 212. ~ Lina says 322. ~~ Who is right?'), choices: ['Omar', 'Lina', 'Not sure'], after: Q('Let\'s draw the floor and see.') },
        { kind: 'talk', fig: { html: PV({ a: 23, b: 14, full: true, faded: [[0, 1], [1, 0]] }) }, say: Q('Omar only counted two parts of the floor. ~ The red cells, ~ 3 × 10 and 20 × 4, ~ are tiles too. ~ 200 + 30 + 80 + 12 = 322. ~ Lina is right.') }
      ] },

      /* 2. explore: the new tool */
      { key: 'explore', screens: [
        { kind: 'tool', tool: 'pvarea', cfg: { a: 23, b: 14 }, example: { full: true },
          goal: function (st) { return stOK(st) && st.full; },
          say: Q('Here is 23 × 14 as a rectangle. ~ Tap a ✂, ~ or drag a cut across the rectangle, ~ to split each side into tens and ones. ~ Watch the cells and the equation.', 'Here is twenty-three times fourteen as a rectangle. Tap the scissors, or drag a cut across the rectangle, to split each side into tens and ones. Watch the cells and the equation.'),
          goalSay: Q('Four cells, ~ four partial products. ~ They add up to the whole rectangle.') }
      ] },

      /* 3. discover: test 3 × 40 = 12, then every part times every part; always, sometimes or never */
      { key: 'discover', screens: [
        { kind: 'choose', predict: true, fig: { html: eqFig('3 × 40 = 12 ?') }, say: Q('Sam says 3 × 40 = 12, ~ because 3 × 4 = 12. ~~ Do you agree?'), choices: ['Yes', 'No', 'Not sure'], after: Q('Let\'s look at the tens.') },
        { kind: 'choose', ev: 'visual', claim: 'partial', fig: { html: wordsFig('3 × 40 = 3 × 4 tens') }, say: Q('40 is 4 tens. ~ 3 × 4 tens is 12 tens. ~~ What is 12 tens?'), choices: ['120', '12', '1,200'], ans: 0,
          hint: Q('10 tens make 100.'), right: Q('Right! ~ 3 × 40 = 120.') },
        { kind: 'tool', ev: 'visual', claim: 'split', tool: 'pvarea', cfg: { a: 236, b: 4 }, check: function (st) { return stOK(st) && st.full; }, example: { full: true },
          diag: function () { return Q('Cut 236 between every two digits.'); }, say: Q('Split 236 into hundreds, tens and ones.'), done: Q('800 + 120 + 24 = 944. ~ Each part of 236 is multiplied by 4.') },
        { kind: 'choose', ev: 'visual', claim: 'cross', fig: { html: PV({ a: 45, b: 32, full: true }) }, say: Q('Always, sometimes or never? ~ Every part of one factor ~ multiplies every part of the other.'),
          choices: ['Always', 'Sometimes', 'Never'], ans: 0, hint: Q('Count the cells: ~ which ones could we leave out?'), right: Q('Always! ~ Leave out a cell ~ and part of the rectangle is missing.'),
          note: 'In 23 × 14 there are [four|two|three] partial products: every part times every part.' }
      ] },

      /* 4. notes: words, the area model, the record, estimates */
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'talk', ev: null, fig: { html: '<div class="pv-shop"><div><span class="pv-ico">🧩</span><b>partial product</b><small>ناتج جزئي · one cell</small></div><div><span class="pv-ico">⬛</span><b>area model</b><small>نموذج المساحة</small></div><div><span class="pv-ico">≈</span><b>estimate</b><small>تقدير</small></div></div>' },
          say: Q('Each cell of the area model is a partial product. ~ We add the partial products to get the product. ~ An estimate tells us roughly what to expect.'), note: 'The product is the [sum|difference|biggest] of the partial products.' },
        { kind: 'tool', claim: 'split', tool: 'pvarea', cfg: { a: 47, b: 36, total: 'hide' }, check: function (st) { return stOK(st) && st.full; }, example: { full: true },
          diag: function () { return Q('Cut both factors into tens and ones.'); }, say: Q('Split both factors of 47 × 36.'), done: Q('1,200 + 210 + 240 + 42 = 1,692.'), note: '40 × 30 is 4 × 3 = 12, then [hundreds|tens|ones]: 1,200.' },
        { kind: 'choose', claim: 'record', fig: { html: recFig(47, 36) }, choices: ['7 × 30', '4 × 3', '40 × 6'], ans: 0, say: Q('This is the written record of 47 × 36. ~~ Which cell gave the line 210?'),
          hint: Q('Each line is one cell of the area model.'), right: Q('7 × 30 = 210. ~ The record and the area model hold the same partial products.'), note: 'Each line of the written record is one [cell|digit|row] of the area model.' },
        { kind: 'choose', claim: 'estimate', fig: { html: eqFig('47 × 36 ≈ ?') }, choices: ['50 × 40 = 2,000', '40 × 30 = 120', '47 + 36 = 83'], ans: 0, say: Q('Which is a good estimate for 47 × 36?'),
          hint: Q('Round each number to the nearest ten.'), right: Q('About 2,000, ~ and 1,692 is close. ~ The answer is reasonable.'), note: 'To check a product, [round|add|reverse] each factor and multiply.' },
        { kind: 'mynotes', ev: null, say: Q('Now write your notes. ~ Tap the missing word in each one.') }
      ] },

      /* 5. guided: decide, then do; the record; find the mistake; estimate */
      { key: 'guided', groups: ['split', 'cross', 'record', 'estimate'], bank: [
        { group: 'split', dim: 'procedure', claim: 'product', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: eqFig('1,324 × 2') }, say: Q('To find 1,324 × 2, ~ how should we split 1,324?'), choices: ['1,000 + 300 + 20 + 4', '1 + 3 + 2 + 4', '13 + 24'], ans: 0, hint: Q('Each digit keeps its place.'), right: Q('Yes! ~ Four parts.') },
          { kind: 'tool', ev: 'guided', tool: 'pvarea', cfg: { a: 1324, b: 2, total: 'hide' }, check: function (st) { return stOK(st) && st.full; }, example: { full: true }, diag: function () { return Q('Cut between every two digits.'); }, say: Q('Split 1,324.') },
          { kind: 'dial', ev: 'guided', fig: { html: PV({ a: 1324, b: 2, full: true, total: 'hide', strip: true }) }, ans: 2648, data: { calc: [1324, '×', 2] }, dial: D4, say: Q('Add the partial products. ~ 1,324 × 2 = ?'), done: Q('2,000 + 600 + 40 + 8 = 2,648.') }
        ] },
        { group: 'split', dim: 'procedure', claim: 'partial', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: eqFig('20 × 30') }, say: Q('20 × 30: ~ 2 tens × 3 tens. ~~ What do tens times tens make?'), choices: ['Hundreds', 'Tens', 'Ones'], ans: 0, hint: Q('10 × 10 = 100.'), right: Q('Hundreds! ~ 2 × 3 = 6 hundreds.') },
          { kind: 'dial', ev: 'guided', fig: { html: eqFig('20 × 30 = ?') }, ans: 600, data: { calc: [20, '×', 30] }, dial: D4, say: Q('20 × 30 = ?'), done: Q('600.') }
        ] },
        { group: 'cross', dim: 'procedure', claim: 'cross', screens: [
          { kind: 'tool', ev: 'guided', tool: 'pvarea', cfg: { a: 34, b: 26, total: 'hide' }, check: function (st) { return stOK(st) && st.full; }, example: { full: true }, diag: function () { return Q('Cut both factors.'); }, say: Q('The Riyadh Metro has 34 seats in a carriage ~ and 26 carriages on a line. ~ Split 34 × 26.') },
          { kind: 'choose', ev: 'guided', fig: { html: PV({ a: 34, b: 26, full: true, total: 'hide' }) }, say: Q('How many cells must we add?'), choices: ['4', '2'], ans: 0, hint: Q('Count the cells.'), right: Q('All 4.') },
          { kind: 'dial', ev: 'guided', fig: { html: PV({ a: 34, b: 26, full: true, total: 'hide', strip: true }) }, ans: 884, data: { calc: [34, '×', 26] }, dial: D4, say: Q('600 + 80 + 180 + 24 = ?'), done: Q('884 seats.') }
        ] },
        { group: 'cross', dim: 'concept', claim: 'cross', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: PV({ a: 41, b: 23, full: true, faded: [[0, 1], [1, 0]], hide: [[0, 1], [1, 0]] }) }, say: Q('Reem wrote 41 × 23 = 800 + 3 = 803. ~~ Is she right?'), choices: ['Yes', 'No: two cells are missing'], ans: 1, hint: Q('Look at the red cells.'), right: Q('Right! ~ 1 × 20 and 40 × 3 are missing.') },
          { kind: 'dial', ev: 'guided', fig: { html: PV({ a: 41, b: 23, full: true, total: 'hide', strip: true }) }, ans: 943, data: { calc: [41, '×', 23] }, dial: D4, say: Q('So 41 × 23 = ?'), done: Q('800 + 20 + 120 + 3 = 943.') }
        ] },
        { group: 'record', dim: 'procedure', claim: 'record', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: recFig(325, 3, { total: false }) }, say: Q('Here is the written record of 325 × 3. ~~ Where does the line 60 come from?'), choices: ['20 × 3', '2 × 3', '6 × 10'], ans: 0, hint: Q('Which cell of the area model?'), right: Q('20 × 3 = 60.') },
          { kind: 'dial', ev: 'guided', fig: { html: recFig(325, 3, { total: false }) }, ans: 975, data: { calc: [15, '+', 60, '+', 900] }, dial: D4, say: Q('15 + 60 + 900 = ?'), done: Q('975.') }
        ] },
        { group: 'record', dim: 'procedure', claim: 'record', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: wordsFig('168 × 4<br><small>8 × 4 = 32</small>') }, say: Q('168 × 4 the short way. ~ 8 × 4 = 32. ~~ What do we write, ~ and what do we trade?'), choices: ['Write 2, trade 3 tens', 'Write 32', 'Write 3, trade 2 tens'], ans: 0, hint: Q('32 is 3 tens and 2 ones.'), right: Q('Yes! ~ Write 2, trade 3 tens.') },
          { kind: 'dial', ev: 'guided', fig: { html: wordsFig('6 tens × 4, plus 3 traded tens') }, ans: 27, data: { calc: [6, '×', 4, '+', 3] }, dial: D2, say: Q('Now 6 tens × 4, ~ plus the 3 traded tens. ~ How many tens?'), done: Q('27 tens: ~ write 7, ~ trade 2 hundreds. ~ 168 × 4 = 672.') }
        ] },
        { group: 'estimate', dim: 'concept', claim: 'estimate', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: eqFig('62 × 19') }, say: Q('Round each number to the nearest ten. ~ 62 × 19 is about ...'), choices: ['60 × 20', '62 × 10', '70 × 19'], ans: 0, hint: Q('62 is near 60, ~ 19 is near 20.'), right: Q('60 × 20 = 1,200.') },
          { kind: 'choose', ev: 'guided', fig: { html: eqFig('62 × 19 = 1,178 ?') }, say: Q('Is 1,178 a reasonable answer for 62 × 19?'), choices: ['Yes: it is close to 1,200', 'No: it should be near 120'], ans: 0, hint: Q('Compare with 1,200.'), right: Q('Yes! ~ Close to the estimate.') }
        ] },
        { group: 'estimate', dim: 'concept', claim: 'estimate', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: eqFig('3,105 × 4 ≈ ?') }, say: Q('3,105 is about 3,000. ~ So 3,105 × 4 is about ...'), choices: ['12,000', '1,200', '120,000'], ans: 0, hint: Q('4 × 3 thousands.'), right: Q('12,000. ~ 12 thousands.') },
          { kind: 'choose', ev: 'guided', say: Q('Hamad says 3,105 × 4 = 1,242. ~~ What do you think?'), choices: ['Too small: it should be near 12,000', 'About right'], ans: 0, hint: Q('Compare with the estimate.'), right: Q('Too small. ~ 3,105 × 4 = 12,420.') }
        ] }
      ] },

      /* 6. on my own: seven kinds; a miss brings a follow-up, a lesson and a fresh try */
      { key: 'own', ev: 'independent', adaptive: true, groups: ['split', 'partial', 'product', 'cross', 'record', 'estimate', 'twoways'], bank: [
        splitItem(352, 6), splitItem(27, 18), splitItem(1406, 3), splitChoose(4273, 1), splitChoose(386, 2), splitItem(64, 5, true), microSplit(),
        partialItem(40, 3), partialItem(200, 7), partialItem(3000, 2), partial2(30, 40), partial2(20, 60), partialItem(60, 4, true), microPartial(),
        productItem(236, 4), productItem(57, 6), productItem(1253, 3), productItem(408, 7), productItem(2416, 4), productItem(73, 5, true), microProduct(),
        crossItem(23, 14), crossItem(36, 25), crossItem(48, 17), crossCount(52, 31, 1), crossCount(64, 23, 2), crossItem(31, 12, true), microCross(),
        recordItem(47, 36, 1), recordItem(58, 24, 2), tradeItem(247, 3), tradeItem(186, 4), tradeMistake(357, 2, 1), recordItem(23, 14, 2, true), microRecord(),
        estChoose(48, 21, 0), estChoose(395, 6, 1), estChoose(71, 39, 2), reasonable(38, 12, 4560, 1), reasonable(2105, 3, 6315, 0), estChoose(29, 31, 1, true), microEstimate(),
        flexSplit(26, 13), flexSplit(35, 21), flexRecord(43, 25), flexSupport(), microTwoWays()
      ] },

      /* 7. transfer: new settings and new kinds of task */
      { key: 'transfer', ev: 'transfer', groups: ['context', 'reason'], bank: [
        story(24, 36, 'A library in Nairobi has 24 shelves. ~ Each shelf holds 36 books. ~~ How many books fit?', shop([['📚', '24 shelves', ''], ['📖', '36 books', 'on each shelf']])),
        story(1250, 6, 'A date farm in Al-Qassim packs 1,250 dates in a crate. ~ A truck carries 6 crates. ~~ How many dates?', shop([['📦', '1,250 dates', 'in a crate'], ['🚚', '6 crates', '']])),
        estStory(28, 32, 8960, 'A cinema in Seoul has 28 rows of 32 seats. ~ Min-jun says that is 8,960 seats. ~~ Is that reasonable?', shop([['🎬', '28 rows', ''], ['💺', '32 seats', 'in each row']]), 1),
        estStory(1875, 4, 7500, 'A stall in an Istanbul market sells 1,875 glasses of tea a day. ~ Ayla says in 4 days that is 7,500 glasses. ~~ Is that reasonable?', shop([['🍵', '1,875 glasses', 'a day'], ['📅', '4 days', '']]), 0)
      ] }
    ]
  });
})();
