/* Module: Dividing with remainders (g4-divide, Grade 4, 4.NBT.6 and 4.OA.3). Up to a four-digit number divided by a
   one-digit number, with remainders, and what a remainder means in a story. Follows the Grade 4 division section of
   curriculum/k10/MANIPULATIVES-RESEARCH.md and builds on Grade 4 multiplication (g4-mult) and Grade 3 sharing (md-share).
   Representations, in this order: equal sharing (recalled in the challenge), place-value disks shared into groups with
   trading down (a still picture drawn here, shareFig), the area model as a missing side (the core; g23/pvarea.js in its
   division mode: the area and one side are known, and "take" buttons build the other side in place-value chunks while
   the area left shrinks), then the partial-quotients record beside it. Multiplication checks every quotient.
   The detective separates the research's tags: rem-too-big (75 ÷ 4 = 17 R 7), zero-quotient (612 ÷ 6 = 12),
   context-rem (18 cars for 75 people), rem-decimal (18.3), wrong-partial (100 groups of 6 taken as 60), no-trade (a
   hundred that cannot be shared is not traded for tens) and no-estimate.
   Contexts: a school trip to Diriyah, dates packed in Al-Qassim, Riyadh Metro, AISR sports day, a Jeddah bakery; a ferry
   in Istanbul, a library in Nairobi and a rice farm in Thailand for transfer. Wording is our own.
   Every answer is computed from its numbers and re-derived by g23/tools/validate.js (data.calc). */
(function () {
  var S = G23.S;
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function w3(n) { var h = Math.floor(n / 100), r = n % 100, out = []; if (h) out.push(NUM[h] + ' hundred'); if (r) out.push(r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : '')); return out.join(' '); }
  function words(n) { if (!n) return 'zero'; var th = Math.floor(n / 1000), r = n % 1000, out = []; if (th) out.push(w3(th) + ' thousand'); if (r) out.push(w3(r)); return out.join(' '); }
  function sp(c) {
    return c.replace(/(\d),(\d{3})/g, '$1$2').replace(/Al-Qassim/g, 'al-ka-SEEM').replace(/Diriyah/g, 'dir-EE-ya')
      .replace(/(\d)\.(\d)/g, '$1 point $2').replace(/\bR (\d)/g, 'remainder $1')
      .replace(/=\s*\?/g, ' equals what?').replace(/÷/g, ' divided by ').replace(/×/g, ' times ').replace(/−/g, ' minus ').replace(/\+/g, ' plus ').replace(/=/g, ' equals ')
      .replace(/\d+/g, function (m) { return words(+m); }).replace(/ {2,}/g, ' ').replace(/ ([.,?!])/g, '$1').trim()
      .replace(/(^|[.!?] +(?:~+ +)?)([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); });
  }
  function Q(c, s) { var t = s || sp(c); return t === c ? S(c) : S(c, t); }
  function fmt(n) { var s = String(n); return s.length > 3 ? s.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : s; }
  function DV(a, b) { return fmt(a) + ' ÷ ' + fmt(b); }
  function qr(a, b) { var q = Math.floor(a / b), r = a % b; return fmt(q) + (r ? ' R ' + r : ''); }
  function cyc(list, k) { var n = list.length, out = []; for (var i = 0; i < n; i++) out.push(list[(i - k + n * 3) % n]); return { choices: out, ans: k % n, at: function (j) { return (k + j) % n; } }; }
  function round1(n) { var p = Math.pow(10, String(n).length - 1); return Math.round(n / p) * p; }
  // the biggest place-value chunk that fits first: { k, d, g (groups), p (its partial product) }
  function firstChunk(a, b) { for (var k = 3; k >= 0; k--) { var g = Math.pow(10, k); if (g * b <= a) { var d = Math.floor(a / (g * b)); return { k: k, d: d, g: d * g, p: d * g * b }; } } return { k: 0, d: 0, g: 0, p: 0 }; }
  // what a wrong quotient suggests, read from the dividend and divisor
  function wrongQ(a, b) {
    var q = Math.floor(a / b), m = {};
    function put(v, t) { if (v !== q && v >= 0 && m[v] == null) m[v] = t; }
    var nz = String(q).replace(/0/g, ''); if (nz && nz !== String(q)) put(+nz, 'zero-quotient');
    put(q - 1, 'rem-too-big');
    put(q * 10, 'wrong-partial'); put(Math.floor(q / 10), 'wrong-partial');
    var s = String(q); for (var i = 0; i < s.length; i++) { var d = +s[i], k = s.length - 1 - i; if (!d) continue; put(q - d * Math.pow(10, k) + d * Math.pow(10, k + 1), 'wrong-partial'); if (k) put(q - d * Math.pow(10, k) + d * Math.pow(10, k - 1), 'wrong-partial'); }
    return m;
  }
  function detQ(a, b) { var m = wrongQ(a, b); return function (v) { return [m[v] || 'slip']; }; }
  function detR(a, b) { var r = a % b; return function (v) { return v > r && v >= b && (v - r) % b === 0 ? ['rem-too-big'] : ['slip']; }; }
  var D4 = { places: ['th', 'h', 't', 'o'] }, D2 = { places: ['t', 'o'] };
  // still pictures (the components load before the module in the browser; the validator has no DOM, so guard)
  function PV(o) { return window.G23Fig && G23Fig.pvarea ? G23Fig.pvarea(Object.assign({ mode: 'divide' }, o)) : ''; }
  function eqFig(t) { return '<div class="g23-eq">' + t + '</div>'; }
  function wordsFig(t) { return '<p class="pv-words">' + t + '</p>'; }
  function shop(items) { return '<div class="pv-shop">' + items.map(function (x) { return '<div><span class="pv-ico">' + x[0] + '</span><b>' + x[1] + '</b>' + x[2] + '</div>'; }).join('') + '</div>'; }
  function stOK(st) { return st && st.mode === 'divide'; }

  /* ---------- place-value disks shared into b groups (a still picture, no DOM) ----------
     upto: how many places have been shared, from the biggest (0: none yet; all: finished, the rest is the remainder).
     The place that comes next holds its own disks plus the traded ones (drawn with an orange ring). */
  var DISK = { 3: ['#EBDDF7', '#7A3FB0', '1000'], 2: ['#DCEAF8', '#1D4E80', '100'], 1: ['#E1F2E7', '#2E7D4F', '10'], 0: ['#FFF1CF', '#9A6A00', '1'] };
  function shareInfo(a, b, upto) {
    var s = String(a), L = s.length, per = [0, 0, 0, 0], carry = 0, bank = [0, 0, 0, 0], traded = [0, 0, 0, 0];
    for (var i = 0; i < L; i++) {
      var k = L - 1 - i, avail = +s[i] + carry * 10;
      if (i < upto) { per[k] = Math.floor(avail / b); carry = avail - per[k] * b; if (i === L - 1) bank[0] = carry; }
      else { bank[k] = avail; if (i === upto) traded[k] = carry * 10; carry = 0; }
    }
    return { L: L, per: per, bank: bank, traded: traded, done: upto >= L };
  }
  function disk(x, y, r, k, ring) {
    var c = DISK[k];
    return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + r + '" fill="' + c[0] + '" stroke="' + (ring ? '#E08A1E' : c[1]) + '" stroke-width="' + (ring ? 3 : 1.6) + '"/><text x="' + x.toFixed(1) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="middle" font-size="' + (c[2].length > 3 ? 8.4 : c[2].length > 2 ? 10.5 : 13) + '" font-weight="900" fill="' + c[1] + '">' + c[2] + '</text>';
  }
  function shareFig(a, b, upto, note) {
    var I = shareInfo(a, b, upto), r = 12, step = 27, W = 520, gap = 8, boxW = Math.min(150, (W - gap * (b - 1)) / b), x0 = (W - (boxW * b + gap * (b - 1))) / 2, s = '', y = 4;
    var rows = []; for (var k = I.L - 1; k >= 0; k--) if (I.per[k] && I.L - 1 - k < upto) rows.push(k);
    var perRow = Math.max(1, Math.floor((boxW - 8) / step)), rowH = function (k) { return Math.ceil(I.per[k] / perRow) * step; };
    var boxH = Math.max(34, rows.reduce(function (t, k) { return t + rowH(k); }, 0) + 10);
    for (var g = 0; g < b; g++) {
      var bx = x0 + g * (boxW + gap), yy = y + 6 + r;
      s += '<rect x="' + bx.toFixed(1) + '" y="' + y + '" width="' + boxW.toFixed(1) + '" height="' + boxH + '" rx="12" fill="#FBFAF6" stroke="#8B95A1" stroke-width="2"/>';
      rows.forEach(function (k) { for (var j = 0; j < I.per[k]; j++) s += disk(bx + 6 + r + (j % perRow) * step, yy + Math.floor(j / perRow) * step, r, k); yy += rowH(k); });
    }
    y += boxH + 22;
    var bankK = []; for (var k2 = I.L - 1; k2 >= 0; k2--) if (I.bank[k2]) bankK.push(k2);
    s += '<text x="6" y="' + (y - 5) + '" font-size="15" font-weight="800" fill="#56606E">' + (I.done ? (I.bank[0] ? 'Left over:' : 'Nothing left over') : 'Still to share:') + '</text>';
    if (I.traded.some(function (v) { return v; })) s += '<text x="' + (W - 6) + '" y="' + (y - 5) + '" text-anchor="end" font-size="14" font-weight="800" fill="#B5650D">orange ring: traded</text>';
    var per2 = Math.floor((W - 12) / step);
    bankK.forEach(function (k) {
      var n = I.bank[k], tr = I.traded[k];
      for (var j = 0; j < n; j++) s += disk(6 + r + (j % per2) * step, y + r + Math.floor(j / per2) * step, r, k, j >= n - tr);
      y += Math.ceil(n / per2) * step;
    });
    if (!bankK.length) y += 4;
    if (note) { y += 22; s += '<text x="' + W / 2 + '" y="' + y + '" text-anchor="middle" font-size="16" font-weight="800" fill="#B5650D">' + note + '</text>'; }
    var label = 'Place-value disks for ' + fmt(a) + ' shared into ' + b + ' groups' + (rows.length ? ': each group has ' + rows.map(function (k) { return I.per[k] + ' × ' + DISK[k][2]; }).join(', ') : '') + '; ' + (bankK.length ? (I.done ? 'left over ' : 'still to share ') + bankK.map(function (k) { return I.bank[k] + ' × ' + DISK[k][2]; }).join(', ') : 'nothing left over');
    return '<svg class="g4d-share" viewBox="0 0 ' + W + ' ' + (y + (note ? 10 : 6)) + '" role="img" aria-label="' + label + '" style="display:block;width:100%;max-width:520px;max-height:230px;margin:0 auto;background:#fff;border:2px solid #E2DED3;border-radius:14px">' + s + '</svg>';
  }

  /* ---------- the missing side: the area model tool ---------- */
  function missingItem(a, b, support) {
    var it = { group: 'missing', dim: 'procedure', claim: 'missing', kind: 'tool', tool: 'pvarea', cfg: { mode: 'divide', a: a, b: b, total: 'hide' },
      check: function (st) { return stOK(st) && st.done; }, example: { full: true }, detect: function () { return ['slip']; },
      diag: function (st) { return !stOK(st) ? null : Q(fmt(st.rem) + ' is still left. ~ Take more groups of ' + b + '.'); },
      say: Q('The rectangle has an area of ' + fmt(a) + ' ~ and one side of ' + b + '. ~ Build the missing side: ~ take groups of ' + b + ' until less than one group is left.') };
    if (support) { var f = firstChunk(a, b); it.support = true; it.cfg = { mode: 'divide', a: a, b: b, total: 'hide', start: { q: [f.g] } }; it.say = Q(fmt(f.g) + ' groups of ' + b + ' are taken already: ~ ' + fmt(f.p) + '. ~ Keep taking groups ~ until less than ' + b + ' is left.'); }
    return it;
  }
  function missingChoose(a, b, k) {
    var q = Math.floor(a / b), r = a % b, nz = String(q).replace(/0/g, '');
    var alt = nz !== String(q) ? fmt(+nz) + (r ? ' R ' + r : '') : fmt(q * 10) + (r ? ' R ' + r : ''), altTag = nz !== String(q) ? 'zero-quotient' : 'wrong-partial';
    var list = [qr(a, b), alt, fmt(q - 1) + ' R ' + (r + b)], c = cyc(list, k);
    return { group: 'missing', dim: 'concept', claim: 'missing', kind: 'choose', choices: c.choices, ans: c.ans, fig: { html: PV({ a: a, b: b, full: true, hideTop: [[0, 0], [0, 1], [0, 2], [0, 3]] }) },
      say: Q('Each column shows a partial product. ~ What is the missing side, ~ ' + DV(a, b) + '?'), detect: function (i) { return i === c.at(1) ? [altTag] : i === c.at(2) ? ['rem-too-big'] : ['slip']; } };
  }
  function microMissing() {
    return { group: 'missing', dim: 'concept', support: true, micro: true, microFor: ['wrong-partial', 'rem-too-big'], screens: [
      { kind: 'talk', fig: { html: PV({ a: 852, b: 4, full: true, strip: true, record: true }) }, say: Q('852 ÷ 4 asks: ~ 4 × what = 852? ~ The area is 852 ~ and one side is 4. ~ 200 groups of 4 use 800, ~ 10 groups use 40, ~ 3 groups use 12. ~ The missing side is 200 + 10 + 3 = 213.') },
      { kind: 'tool', tool: 'pvarea', cfg: { mode: 'divide', a: 96, b: 3, total: 'hide' }, check: function (st) { return stOK(st) && st.done; }, example: { full: true },
        diag: function (st) { return Q(fmt(st.rem) + ' is still left.'); }, say: Q('Build the missing side of 96 ÷ 3. ~ Take 10 groups first.'), done: Q('30 + 2 = 32. ~ 3 × 32 = 96.') }
    ] };
  }

  /* ---------- partial quotients: how many groups can I take? ---------- */
  function groupsItem(g, b, support) {
    var A = g * b, it = { group: 'partial', dim: 'procedure', claim: 'partial', kind: 'dial', ans: g, data: { calc: [A, '÷', b] }, dial: D4, fig: { html: eqFig(DV(A, b) + ' = ?') },
      say: Q('How many groups of ' + b + ' are in ' + fmt(A) + '?'), detect: function (v) { if (v * 10 === g || v === g * 10 || v * 100 === g) return ['wrong-partial']; return ['slip']; } };
    var lead = +String(g)[0], unit = ['', 'tens', 'hundreds', 'thousands'][String(g).length - 1];
    if (!support) { it.peek = { html: wordsFig(b + ' × ' + lead + ' = ' + b * lead + (unit ? ', so ' + b + ' × ' + lead + ' ' + unit + ' = ' + b * lead + ' ' + unit : '')) }; it.peekLabel = 'Show me a hint'; }
    if (support) { it.support = true; it.fig = { html: wordsFig(b + ' × ' + lead + ' ' + unit + ' = ' + fmt(A)) }; it.say = Q(b + ' × ' + lead + ' = ' + b * lead + ', ~ so ' + b + ' × ' + fmt(g) + ' = ' + fmt(A) + '. ~ How many groups of ' + b + ' are in ' + fmt(A) + '?'); }
    return it;
  }
  function firstChoose(a, b, k) {
    var f = firstChunk(a, b), list = [fmt(f.g) + ' groups (' + fmt(f.p) + ')', fmt(f.g * 10) + ' groups (' + fmt(f.p * 10) + ')', fmt(f.d) + ' groups (' + fmt(f.d * b) + ')'], c = cyc(list, k);
    return { group: 'partial', dim: 'concept', claim: 'partial', kind: 'choose', choices: c.choices, ans: c.ans, fig: { html: eqFig(DV(a, b)) }, peek: { html: PV({ a: a, b: b, q: [f.g], strip: true, total: 'hide' }) }, peekLabel: 'Show me an area model',
      say: Q('In ' + DV(a, b) + ', ~ what is the biggest place-value chunk you can take first?'), detect: function (i) { return i === c.at(1) ? ['wrong-partial'] : ['slip']; } };
  }
  function pairChoose(g, b, k) {
    var list = [fmt(g * b), fmt(g * b / 10), fmt(g + b)], c = cyc(list, k);
    return { group: 'partial', dim: 'concept', claim: 'partial', kind: 'choose', choices: c.choices, ans: c.ans, fig: { html: wordsFig(fmt(g) + ' groups of ' + b) },
      say: Q('You take ' + fmt(g) + ' groups of ' + b + '. ~ How much do you take away?'), detect: function (i) { return i === c.at(1) ? ['wrong-partial'] : ['slip']; } };
  }
  function microPartial() {
    return { group: 'partial', dim: 'procedure', support: true, micro: true, microFor: ['wrong-partial'], screens: [
      { kind: 'talk', fig: { html: wordsFig('100 groups of 6 = 600 &nbsp; 10 groups of 6 = 60') }, say: Q('A partial quotient and its partial product go together. ~ 100 groups of 6 is 600, ~ not 60. ~ 10 groups of 6 is 60. ~ Say the groups, ~ then multiply.') },
      { kind: 'dial', fig: { html: wordsFig('6 × 2 = 12') }, ans: 200, data: { calc: [1200, '÷', 6] }, dial: D4, say: Q('How many groups of 6 are in 1,200?'), done: Q('200 groups. ~ 6 × 200 = 1,200.') }
    ] };
  }

  /* ---------- sharing place-value disks, trading down ---------- */
  function topLeft(a, b) { var s = String(a), top = +s[0]; return { top: top, per: Math.floor(top / b), left: top % b, next: +s[1], unit: ['', 'tens', 'hundreds', 'thousands'][s.length - 1], nunit: ['ones', 'tens', 'hundreds', 'thousands'][s.length - 2] }; }
  function tradeItem(a, b, support) { // after sharing the biggest place, trade what is left for the next place
    var t = topLeft(a, b), ans = t.left * 10 + t.next;
    var it = { group: 'share', dim: 'procedure', claim: 'share', kind: 'dial', ans: ans, data: { calc: [t.left, '×', 10, '+', t.next] }, dial: D2, fig: { html: shareFig(a, b, 1) },
      say: Q('Share ' + fmt(a) + ' among ' + b + '. ~ Each group got ' + t.per + ' ' + t.unit + ', ~ and ' + t.left + ' ' + (t.left === 1 ? t.unit.slice(0, -1) : t.unit) + ' could not be shared. ~ Trade ' + (t.left === 1 ? 'it' : 'them') + ' for ' + t.nunit + '. ~~ How many ' + t.nunit + ' are there to share now?'),
      detect: function (v) { return v === t.next || v === t.left + t.next ? ['no-trade'] : ['slip']; } };
    if (support) { it.support = true; it.say = Q(t.left + ' ' + (t.left === 1 ? t.unit.slice(0, -1) : t.unit) + ' = ' + t.left * 10 + ' ' + t.nunit + '. ~ Add the ' + t.next + ' ' + t.nunit + ' already there. ~ How many ' + t.nunit + ' to share?'); }
    return it;
  }
  function eachItem(a, b) { // how many of the next place each group gets, after the trade
    var t = topLeft(a, b), avail = t.left * 10 + t.next, lt = avail % b, ans = (avail - lt) / b;
    return { group: 'share', dim: 'procedure', claim: 'share', kind: 'dial', ans: ans, data: { calc: [avail, '-', lt, '÷', b] }, dial: D2, fig: { html: shareFig(a, b, 1) },
      say: Q('The orange disks were traded. ~ Share all the ' + t.nunit + ' among the ' + b + ' groups. ~~ How many ' + t.nunit + ' does each group get?'),
      detect: function (v) { return v === Math.floor(t.next / b) ? ['no-trade'] : ['slip']; } };
  }
  function zeroShare(a, b, k) { // a place too small to share gives a zero in the quotient
    var list = ['0, so write a 0 in that place', 'Skip that place', '1, and borrow from the next group'], c = cyc(list, k), s = String(a), I = shareInfo(a, b, 1);
    var place = ['ones', 'tens', 'hundreds', 'thousands'][s.length - 2], n = I.bank[s.length - 2];
    return { group: 'share', dim: 'concept', claim: 'share', kind: 'choose', choices: c.choices, ans: c.ans, fig: { html: shareFig(a, b, 1) },
      say: Q('Sharing ' + fmt(a) + ' among ' + b + ': ~ there ' + (n === 1 ? 'is' : 'are') + ' only ' + n + ' ' + (n === 1 ? place.slice(0, -1) : place) + ' to share among ' + b + ' groups. ~~ How many ' + place + ' does each group get?'),
      detect: function (i) { return i === c.at(1) ? ['zero-quotient'] : ['slip']; } };
  }
  function microShare() {
    return { group: 'share', dim: 'concept', support: true, micro: true, microFor: ['no-trade', 'zero-quotient'], screens: [
      { kind: 'talk', fig: { html: shareFig(524, 4, 1, '1 hundred traded for 10 tens: 12 tens to share') }, say: Q('524 shared among 4. ~ Each group gets 1 hundred, ~ and 1 hundred is left. ~ Trade it for 10 tens. ~ Now there are 12 tens to share, ~ not 2.') },
      { kind: 'dial', fig: { html: shareFig(524, 4, 1) }, ans: 3, data: { calc: [12, '÷', 4] }, dial: D2, say: Q('Share the 12 tens among 4 groups. ~ How many tens does each group get?'), done: Q('3 tens each. ~ So far 1 hundred and 3 tens: ~ 130.') }
    ] };
  }

  /* ---------- quotients with no remainder, zeros included ---------- */
  function quotientItem(a, b, support) {
    var f = firstChunk(a, b), it = { group: 'quotient', dim: 'procedure', claim: 'quotient', kind: 'dial', ans: a / b, data: { calc: [a, '÷', b] }, dial: D4, fig: { html: eqFig(DV(a, b) + ' = ?') },
      say: Q(DV(a, b) + ' = ?'), detect: detQ(a, b) };
    if (!support) { it.peek = { html: PV({ a: a, b: b, q: [f.g], strip: true, total: 'hide' }) }; it.peekLabel = 'Show me an area model'; }
    if (support) { it.support = true; it.fig = { html: PV({ a: a, b: b, full: true, total: 'hide', strip: true }) }; it.say = Q('Here are the partial quotients on top. ~ Add them. ~ ' + DV(a, b) + ' = ?'); }
    return it;
  }
  function microZero() {
    return { group: 'quotient', dim: 'procedure', support: true, micro: true, microFor: ['zero-quotient'], screens: [
      { kind: 'talk', fig: { html: PV({ a: 612, b: 6, full: true, strip: true, record: true }) }, say: Q('612 ÷ 6. ~ 100 groups of 6 use 600. ~ 12 is left: ~ not enough for 10 groups. ~ So there are 0 tens. ~ 100 + 2 = 102, ~ not 12. ~ Check: ~ 6 × 12 is only 72.') },
      { kind: 'dial', fig: { html: PV({ a: 824, b: 4, full: true, total: 'hide', strip: true }) }, ans: 206, data: { calc: [824, '÷', 4] }, dial: D4, say: Q('824 ÷ 4 = ? ~ Watch the tens.'), done: Q('200 + 6 = 206. ~ No group of 10 fits in 24, ~ so the tens digit is 0.') }
    ] };
  }

  /* ---------- remainders ---------- */
  function remItem(a, b, support) {
    var q = Math.floor(a / b), r = a % b, f = firstChunk(a, b);
    var it = { group: 'remainder', dim: 'procedure', claim: 'remainder', kind: 'dial', ans: r, data: { calc: [a, '-', q * b] }, dial: D2, fig: { html: eqFig(DV(a, b) + ' = ' + fmt(q) + ' R ?') },
      say: Q(DV(a, b) + ' = ' + fmt(q) + ' R ?. ~~ What is the remainder?', sp(DV(a, b)) + ' equals ' + words(q) + ' remainder what? What is the remainder?'), detect: detR(a, b) };
    if (!support) { it.peek = { html: PV({ a: a, b: b, q: [f.g], strip: true, total: 'hide' }) }; it.peekLabel = 'Show me an area model'; }
    if (support) { it.support = true; it.fig = { html: PV({ a: a, b: b, full: true, total: 'hide', strip: true }) }; it.say = Q(b + ' × ' + fmt(q) + ' = ' + fmt(q * b) + '. ~ How much of ' + fmt(a) + ' is left over?'); }
    return it;
  }
  function remChoose(a, b, k) {
    var q = Math.floor(a / b), r = a % b, list = [fmt(q) + ' R ' + r, fmt(q - 1) + ' R ' + (r + b), fmt(q) + '.' + r], c = cyc(list, k);
    return { group: 'remainder', dim: 'concept', claim: 'remainder', kind: 'choose', choices: c.choices, ans: c.ans, fig: { html: eqFig(DV(a, b) + ' = ?') }, peek: { html: PV({ a: a, b: b, full: true, total: 'hide', strip: true }) }, peekLabel: 'Show me an area model',
      say: Q('Which is the right way to write ' + DV(a, b) + '?'), detect: function (i) { return i === c.at(1) ? ['rem-too-big'] : i === c.at(2) ? ['rem-decimal'] : ['slip']; } };
  }
  function bigRem(a, b, k) {
    var q = Math.floor(a / b), r = a % b, list = ['No: ' + (r + b) + ' is more than ' + b + ', so another group fits', 'Yes: it is finished'], c = cyc(list, k);
    return { group: 'remainder', dim: 'concept', claim: 'remainder', kind: 'choose', choices: c.choices, ans: c.ans, fig: { html: eqFig(DV(a, b) + ' = ' + fmt(q - 1) + ' R ' + (r + b) + ' ?') },
      say: Q('Dana says ' + DV(a, b) + ' = ' + fmt(q - 1) + ' R ' + (r + b) + '. ~~ Is she finished?'), detect: function (i) { return i === c.at(1) ? ['rem-too-big'] : ['slip']; } };
  }
  function microRemainder() {
    return { group: 'remainder', dim: 'concept', support: true, micro: true, microFor: ['rem-too-big', 'rem-decimal'], screens: [
      { kind: 'talk', fig: { html: PV({ a: 75, b: 4, full: true, strip: true, record: true }) }, say: Q('75 ÷ 4. ~ 18 groups of 4 use 72. ~ 3 is left: ~ less than 4, ~ so no more groups fit. ~ The remainder is always smaller than the divisor. ~ We write 18 R 3, ~ not 18.3: ~ the 3 is 3 left over, ~ not 3 tenths.') },
      { kind: 'dial', fig: { html: PV({ a: 59, b: 6, full: true, total: 'hide', strip: true }) }, ans: 5, data: { calc: [59, '-', 54] }, dial: D2, say: Q('59 ÷ 6 = 9 R ?. ~ What is left over?', 'Fifty-nine divided by six equals nine remainder what? What is left over?'), done: Q('5 is left, ~ and 5 is less than 6. ~ 59 ÷ 6 = 9 R 5.') }
    ] };
  }

  /* ---------- what the remainder means in a story ---------- */
  // type: 'up' (round up: every person needs a seat), 'drop' (only full groups count), 'rem' (the answer is the remainder)
  function ctxAns(a, b, type) { var q = Math.floor(a / b), r = a % b; return type === 'up' ? q + 1 : type === 'drop' ? q : r; }
  function ctxCalc(a, b, type) { var q = Math.floor(a / b), r = a % b; return type === 'up' ? [a, '-', r, '÷', b, '+', 1] : type === 'drop' ? [a, '-', r, '÷', b] : [a, '-', q * b]; }
  function ctxDet(a, b, type) {
    var q = Math.floor(a / b), r = a % b, base = detQ(a, b);
    return function (v) { if (type === 'up' && v === q) return ['context-rem']; if (type === 'drop' && v === q + 1) return ['context-rem']; if (type === 'rem' && (v === q || v === q + 1)) return ['context-rem']; if (type === 'rem') return detR(a, b)(v); return base(v); };
  }
  // o: { transfer: true } (claim apply, no dimension) or { support: true }
  function story(a, b, type, say, fig, o) {
    o = o || {};
    var it = { group: 'context', dim: 'concept', claim: 'context', kind: 'dial', ans: ctxAns(a, b, type), data: { calc: ctxCalc(a, b, type) }, dial: type === 'rem' ? D2 : D4, fig: { html: fig },
      peek: { html: PV({ a: a, b: b, full: true, strip: true }) }, peekLabel: 'Show me the division', say: Q(say), detect: ctxDet(a, b, type) };
    if (o.transfer) { it.claim = 'apply'; delete it.dim; }
    if (o.support) { it.support = true; delete it.peek; it.fig = { html: PV({ a: a, b: b, full: true, strip: true }) }; it.say = Q(say + ' ~ ' + DV(a, b) + ' = ' + qr(a, b) + '. ~ Think about the ' + (a % b) + ' left over.'); }
    return it;
  }
  function ctxChoose(a, b, type, say, k) {
    var q = Math.floor(a / b), r = a % b, opts = { up: fmt(q + 1), drop: fmt(q), rem: fmt(r) }, order = [type].concat(['up', 'drop', 'rem'].filter(function (t) { return t !== type; }));
    var list = order.map(function (t) { return opts[t]; }), c = cyc(list, k);
    return { group: 'context', dim: 'concept', claim: 'context', kind: 'choose', choices: c.choices, ans: c.ans, fig: { html: eqFig(DV(a, b) + ' = ' + qr(a, b)) },
      say: Q(say), detect: function (i) { return i === c.ans ? ['slip'] : ['context-rem']; } };
  }
  function microContext() {
    return { group: 'context', dim: 'concept', support: true, micro: true, microFor: ['context-rem'], screens: [
      { kind: 'talk', fig: { html: '<div class="ad-ways"><div><b>Round up</b>75 people, 4 in a car<br>18 R 3 → 19 cars</div><div><b>Drop it</b>75 dates, 4 in a box<br>18 full boxes</div><div><b>The remainder</b>75 dates, 4 in a box<br>3 dates left</div></div>' },
        say: Q('75 ÷ 4 = 18 R 3 every time. ~ The story tells us what to do with the 3. ~ The 3 people left still need a car: ~ 19 cars. ~ Only full boxes can be sold: ~ 18 boxes. ~ Or the question asks what is left: ~ 3.') },
      { kind: 'choose', fig: { html: eqFig('50 ÷ 8 = 6 R 2') }, choices: ['7', '6', '2'], ans: 0, say: Q('50 children go to the park. ~ A minibus takes 8. ~ How many minibuses are needed?'), hint: Q('The 2 children left over still need a seat.'), right: Q('7 minibuses. ~ The last one has only 2 children.') }
    ] };
  }

  /* ---------- estimate and check ---------- */
  function estChoose(a, b, k, support) {
    var e = round1(Math.floor(a / b)), list = [fmt(e), fmt(e * 10), fmt(e / 10)], c = cyc(list, k);
    var it = { group: 'estimate', dim: 'concept', claim: 'estimate', kind: 'choose', choices: c.choices, ans: c.ans, fig: { html: eqFig(DV(a, b) + ' ≈ ?') },
      say: Q('Use a multiplication you know. ~ About how big is ' + DV(a, b) + '?'), detect: function (i) { return i === c.ans ? ['slip'] : ['no-estimate']; } };
    if (support) { it.support = true; it.fig = { html: wordsFig(b + ' × ' + fmt(e) + ' = ' + fmt(b * e)) }; it.say = Q(b + ' × ' + fmt(e) + ' = ' + fmt(b * e) + ', ~ which is close to ' + fmt(a) + '. ~ So ' + DV(a, b) + ' is about ...'); }
    return it;
  }
  function checkItem(a, b) {
    var q = Math.floor(a / b), r = a % b;
    return { group: 'estimate', dim: 'procedure', claim: 'estimate', kind: 'dial', ans: a, data: { calc: [q, '×', b, '+', r] }, dial: D4, fig: { html: eqFig(fmt(q) + ' × ' + b + ' + ' + r + ' = ?') },
      say: Q('Check ' + DV(a, b) + ' = ' + qr(a, b) + ' with multiplication. ~ ' + fmt(q) + ' × ' + b + ' + ' + r + ' = ?'), detect: function () { return ['slip']; } };
  }
  function reasonable(a, b, claimed, k) {
    var q = Math.floor(a / b), e = round1(q), ok = claimed === q;
    var list = ok ? ['Yes: ' + b + ' × ' + fmt(e) + ' = ' + fmt(b * e) + ' is close to ' + fmt(a), 'No: it should be much bigger'] : ['No: it should be about ' + fmt(e), 'Yes: it looks about right'], c = cyc(list, k);
    return { group: 'estimate', dim: 'concept', claim: 'estimate', kind: 'choose', choices: c.choices, ans: c.ans, fig: { html: eqFig(DV(a, b) + ' = ' + fmt(claimed) + ' ?') },
      say: Q('Faisal says ' + DV(a, b) + ' = ' + fmt(claimed) + '. ~~ Is that reasonable?'), detect: function (i) { return i === c.at(1) ? ['no-estimate'] : ['slip']; } };
  }
  function microEstimate() {
    return { group: 'estimate', dim: 'concept', support: true, micro: true, microFor: ['no-estimate'], screens: [
      { kind: 'talk', fig: { html: wordsFig('6 × 200 = 1,200 &nbsp; 6 × 300 = 1,800') }, say: Q('1,452 ÷ 6. ~ 6 × 200 = 1,200 ~ and 6 × 300 = 1,800. ~ 1,452 is between them, ~ so the answer is between 200 and 300. ~ 24 or 2,420 cannot be right. ~ Then check: ~ quotient × divisor + remainder = the number you started with.') },
      { kind: 'choose', fig: { html: eqFig('2,436 ÷ 4 ≈ ?') }, choices: ['600', '60', '6,000'], ans: 0, say: Q('4 × 600 = 2,400. ~ About how big is 2,436 ÷ 4?'), hint: Q('2,400 is close to 2,436.'), right: Q('About 600. ~ In fact 2,436 ÷ 4 = 609.') }
    ] };
  }

  /* ---------- more than one way (the Flexible dimension) ---------- */
  function flexWays(a, b) {
    var q = Math.floor(a / b), r = a % b;
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      { kind: 'tool', tool: 'pvarea', cfg: { mode: 'divide', a: a, b: b, total: 'hide', record: true }, check: function (st) { return stOK(st) && st.done; }, example: { full: true }, detect: function () { return ['slip']; },
        diag: function (st) { return Q(fmt(st.rem) + ' is still left.'); }, say: Q('Divide ' + DV(a, b) + ' with the area model.') },
      { kind: 'dial', fig: { html: eqFig(fmt(q) + ' × ' + b + ' + ' + r + ' = ?') }, ans: a, data: { calc: [q, '×', b, '+', r] }, dial: D4, say: Q('A second way to see it: ~ multiplication. ~ ' + DV(a, b) + ' = ' + qr(a, b) + ', ~ so ' + fmt(q) + ' × ' + b + ' + ' + r + ' = ?'), detect: function () { return ['slip']; }, done: Q('Back to ' + fmt(a) + '. ~ Division and multiplication undo each other.') }
    ] };
  }
  function flexChunks(a, b, small) { // two students take different chunks: same quotient
    var q = a / b, big = firstChunk(a, b), pv = String(q).split('').map(function (d, i, arr) { return +d * Math.pow(10, arr.length - 1 - i); }).filter(Boolean), list = ['Both: the chunks add to ' + fmt(q), 'Only Lina: her chunks are bigger', 'Neither'], c = cyc(list, 1);
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      { kind: 'dial', fig: { html: eqFig(DV(a, b) + ' = ?') }, peek: { html: PV({ a: a, b: b, q: [big.g], strip: true, total: 'hide' }) }, peekLabel: 'Show me an area model', ans: q, data: { calc: [a, '÷', b] }, dial: D4, say: Q(DV(a, b) + ' = ? ~ Use any way you like.'), detect: detQ(a, b) },
      { kind: 'choose', fig: { html: shop([['🧑🏽', 'Omar', small.map(fmt).join(' + ')], ['👩🏻', 'Lina', pv.map(fmt).join(' + ')]]) }, choices: c.choices, ans: c.ans,
        say: Q('Omar took small chunks: ~ ' + small.map(fmt).join(' + ') + ' groups. ~ Lina took place-value chunks. ~~ Who found ' + DV(a, b) + ' correctly?'), detect: function () { return ['slip']; } }
    ] };
  }
  function flexSupport() {
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', kind: 'choose', support: true, fig: { html: PV({ a: 96, b: 4, q: [10, 10, 4], strip: true }) }, choices: ['Yes: both give 24', 'No: more chunks give more'], ans: 0,
      say: Q('96 ÷ 4 with chunks of 10, 10 and 4, ~ or with 20 and 4. ~~ Do both ways give the same quotient?'), detect: function () { return ['slip']; } };
  }
  function microTwoWays() {
    return { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: { html: '<div class="ad-ways"><div><b>Area model</b>4 × (200 + 10 + 3) = 852</div><div><b>Sharing disks</b>8 hundreds, 5 tens, 2 ones<br>shared among 4</div><div><b>Multiply back</b>213 × 4 = 852</div></div>' },
        say: Q('Three ways to see 852 ÷ 4 = 213. ~ Build the missing side, ~ share the disks, ~ or multiply back to check. ~ They all agree.') },
      { kind: 'choose', fig: { html: eqFig('84 ÷ 4 = 21') }, choices: ['21 × 4 = 84', '21 + 4 = 25', '84 × 4 = 336'], ans: 0, say: Q('Which multiplication checks 84 ÷ 4 = 21?'), hint: Q('Quotient times divisor.'), right: Q('Yes! ~ 21 × 4 = 84.') }
    ] };
  }

  G23.module({
    id: 'g4-divide', title: 'Dividing with remainders', grade: '4', strand: 'Number and operations in base ten', icon: '➗', retainGroups: ['partial', 'quotient', 'remainder', 'context'],
    claims: {
      'missing': 'Sees division as finding the missing side of an area model with a known area and side',
      'partial': 'Takes partial quotients with place value ("how many groups of 6?": 100 groups use 600)',
      'share': 'Shares place-value disks, trading down a place that cannot be shared',
      'quotient': 'Divides up to a four-digit number by a one-digit number, writing zeros in the quotient',
      'remainder': 'Finds the remainder and knows it is smaller than the divisor (written R, not as a decimal)',
      'context': 'Decides what a remainder means in a story: round up, drop it, or answer with it',
      'estimate': 'Estimates a quotient and checks it with multiplication (quotient × divisor + remainder)',
      'apply': 'Uses division with remainders in new situations (seats, boxes, teams)',
      'flexible': 'Finds the same quotient in two ways: different chunks, the area model, sharing disks and multiplying back'
    },
    misconceptions: {
      'rem-too-big': { label: 'Stops with a remainder as big as the divisor or bigger (75 ÷ 4 = 17 R 7)', foundational: true, warmup: 'g4d-rem' },
      'zero-quotient': { label: 'Leaves out a zero in the quotient (612 ÷ 6 = 12)', foundational: true, warmup: 'g4d-zero' },
      'context-rem': { label: 'Misreads what the remainder means in a story (18 cars for 75 people, 4 in a car)', warmup: 'g4d-context' },
      'rem-decimal': { label: 'Writes the remainder as a decimal (75 ÷ 4 = 18.3)', warmup: 'g4d-rem' },
      'wrong-partial': { label: 'Takes away a partial product that does not match its partial quotient (100 groups of 6 → 60)', foundational: true, warmup: 'g4d-zero' },
      'no-trade': { label: 'Does not trade down a place that cannot be shared (1 hundred left, then shares only the 2 tens)', warmup: 'g4d-zero' },
      'no-estimate': { label: 'Accepts a quotient far from an estimate (1,452 ÷ 6 = 2,420)', warmup: 'g4d-context' }
    },
    probes: {
      'rem-too-big': { confirm: [0], screen: { kind: 'choose', say: Q('Quick question. ~ Can 30 ÷ 4 have a remainder of 6?'), choices: ['Yes', 'No: 6 is more than 4, another group fits'], ans: 1 } },
      'zero-quotient': { confirm: [0], screen: { kind: 'choose', fig: { html: PV({ a: 618, b: 6, full: true }) }, say: Q('Quick question. ~ 618 ÷ 6: ~ 100 groups, ~ then 3 groups. ~ What is the quotient?'), choices: ['13', '103', '130'], ans: 1 } },
      'context-rem': { confirm: [1], screen: { kind: 'choose', say: Q('Quick question. ~ 22 children, ~ 5 in each car. ~ 22 ÷ 5 = 4 R 2. ~ How many cars are needed?'), choices: ['5', '4', '2'], ans: 0 } },
      'rem-decimal': { confirm: [0], screen: { kind: 'choose', say: Q('Quick question. ~ 17 ÷ 5 = 3 R 2. ~ Is that the same as 3.2?'), choices: ['Yes', 'No: R 2 means 2 left over'], ans: 1 } },
      'wrong-partial': { confirm: [0], screen: { kind: 'choose', say: Q('Quick question. ~ You take 100 groups of 7. ~ How much do you take away?'), choices: ['70', '700', '107'], ans: 1 } },
      'no-trade': { confirm: [0], screen: { kind: 'choose', fig: { html: shareFig(536, 4, 1) }, say: Q('Quick question. ~ 1 hundred is left, ~ and there are 3 tens. ~ After trading, ~ how many tens are there to share?'), choices: ['3', '13', '4'], ans: 1 } },
      'no-estimate': { confirm: [0], screen: { kind: 'choose', say: Q('Quick question. ~ Could 1,605 ÷ 5 be 3,210?'), choices: ['Yes', 'No: it is about 300'], ans: 1 } }
    },
    warmups: {
      'g4d-zero': { title: 'Is 612 ÷ 6 equal to 12?', skill: 'g4-divide',
        demo: { tool: 'pvarea', cfg: { mode: 'divide', a: 612, b: 6, record: true } },
        launch: 'Write 612 ÷ 6 = 12 on the board. Ask: "Sam divided 6 by 6 and 12 by 6. Do you agree?" Thumbs up or down.',
        steps: ['Take votes before showing anything.', 'Multiply back: 12 × 6 = 72, nowhere near 612.', 'On the tool, take 100 groups of 6 (600). Show that no 10 groups fit in the 12 left: the tens digit is 0. 102.'],
        talk: ['Why does 612 ÷ 6 need a 0 in the tens place?', 'Where is the zero in 840 ÷ 4? Why?'],
        listen: 'Listen for a place that "cannot be shared" written as 0, and for checking by multiplying back.' },
      'g4d-rem': { title: 'Can the remainder be 7?', skill: 'g4-divide',
        demo: { tool: 'pvarea', cfg: { mode: 'divide', a: 75, b: 4, total: 'toggle' } },
        launch: 'Write 75 ÷ 4 = 17 R 7 and 75 ÷ 4 = 18.3. Ask: "What is wrong with each one?"',
        steps: ['Build 75 ÷ 4 on the tool: 10 groups, then 8 groups. 3 is left.', 'Ask why the tool stops: 3 is less than 4, so no more groups fit.', 'R 3 means 3 left over, not 3 tenths: 18.3 is a different number.'],
        talk: ['What is the biggest remainder you can get when you divide by 6?', 'How can you tell a division is not finished yet?'],
        listen: 'Listen for "the remainder is less than the divisor" and for R read as "left over".' },
      'g4d-context': { title: 'How many cars?', skill: 'g4-divide',
        demo: { tool: 'pvarea', cfg: { mode: 'divide', a: 75, b: 4 } },
        launch: 'Say: "75 Grade 4 students go to Diriyah. Each car takes 4. How many cars?" Collect answers: 18, 18 R 3, 19.',
        steps: ['Agree that 75 ÷ 4 = 18 R 3.', 'Ask what the 3 means here: 3 students with no car.', 'Change the story: 75 dates in boxes of 4 — how many full boxes? How many dates left? Same division, three answers.'],
        talk: ['When do we round up? When do we drop the remainder?', 'Write a story where the answer is the remainder.'],
        listen: 'Listen for students reading the question again before answering, and for estimates used as a check.' }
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
      dialHint: Q('Not quite. ~ How many groups fit? ~ Then check by multiplying.'),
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
      /* 1. challenge: the school trip, before any teaching */
      { key: 'challenge', screens: [
        { kind: 'choose', predict: true, fig: { html: shop([['🧑🏽', 'Omar', '612 ÷ 6 = 12'], ['👩🏻', 'Lina', '612 ÷ 6 = 102']]) },
          say: Q('612 students from AISR go to Diriyah ~ in 6 equal groups. ~ Omar says each group has 12. ~ Lina says 102. ~~ Who is right?'), choices: ['Omar', 'Lina', 'Not sure'], after: Q('Let\'s build it and see.') },
        { kind: 'talk', fig: { html: PV({ a: 612, b: 6, full: true, strip: true }) }, say: Q('6 groups of 100 is 600. ~ 12 is left: ~ 2 more each. ~ 100 + 2 = 102. ~ Omar forgot the zero: ~ 6 groups of 12 is only 72. ~ Lina is right.') }
      ] },

      /* 2. explore: the new mode of the area model */
      { key: 'explore', screens: [
        { kind: 'tool', tool: 'pvarea', cfg: { mode: 'divide', a: 852, b: 4 }, example: { full: true },
          goal: function (st) { return stOK(st) && st.done; },
          say: Q('Here is 852 ÷ 4 as a rectangle. ~ The area is 852 ~ and one side is 4. ~ Tap a take button ~ to take groups of 4. ~ Watch the area that is left, ~ and the missing side grow.'),
          goalSay: Q('Nothing is left. ~ The missing side is 213, ~ so 852 ÷ 4 = 213.') }
      ] },

      /* 3. discover: 100 groups of 6; a zero in the quotient; a remainder; always, sometimes or never */
      { key: 'discover', screens: [
        { kind: 'choose', predict: true, fig: { html: eqFig('75 ÷ 4') }, say: Q('75 people go on a trip. ~ Each car takes 4. ~~ How many cars do they need?'), choices: ['18', '19', 'Not sure'], after: Q('Let\'s find out what is left over.') },
        { kind: 'choose', ev: 'visual', claim: 'partial', fig: { html: wordsFig('100 groups of 6') }, say: Q('You take 100 groups of 6. ~~ How much is that?'), choices: ['600', '60', '106'], ans: 0,
          hint: Q('6 × 1 hundred.'), right: Q('Right! ~ 100 groups of 6 use 600.') },
        { kind: 'tool', ev: 'visual', claim: 'missing', tool: 'pvarea', cfg: { mode: 'divide', a: 75, b: 4 }, check: function (st) { return stOK(st) && st.done; }, example: { full: true },
          diag: function (st) { return Q(fmt(st.rem) + ' is still left. ~ Can you take another group?'); }, say: Q('Build 75 ÷ 4. ~ Stop when you cannot take another group.'), done: Q('18 groups, ~ and 3 left over. ~ 75 ÷ 4 = 18 R 3. ~ The 3 people still need a car: ~ 19 cars.') },
        { kind: 'choose', ev: 'visual', claim: 'remainder', fig: { html: PV({ a: 75, b: 4, full: true }) }, say: Q('Always, sometimes or never? ~ The remainder is smaller than the number you divide by.'),
          choices: ['Always', 'Sometimes', 'Never'], ans: 0, hint: Q('If 4 or more were left, ~ what could you do?'), right: Q('Always! ~ If it were as big as the divisor, ~ another group would fit.'),
          note: 'The remainder is always [smaller|bigger|the same] than the divisor.' }
      ] },

      /* 4. notes: words, the area model and record, sharing disks, checking */
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'talk', ev: null, fig: { html: '<div class="pv-shop"><div><span class="pv-ico">➗</span><b>quotient</b><small>ناتج القسمة · the missing side</small></div><div><span class="pv-ico">🔢</span><b>divisor</b><small>المقسوم عليه</small></div><div><span class="pv-ico">🍪</span><b>remainder</b><small>الباقي · R</small></div></div>' },
          say: Q('In 75 ÷ 4 = 18 R 3, ~ 4 is the divisor, ~ 18 is the quotient ~ and 3 is the remainder: ~ what is left over.'), note: 'In 75 ÷ 4 = 18 R 3, the [quotient|divisor|remainder] is 18.' },
        { kind: 'tool', claim: 'missing', tool: 'pvarea', cfg: { mode: 'divide', a: 1452, b: 6, total: 'hide', record: true }, check: function (st) { return stOK(st) && st.done; }, example: { full: true },
          diag: function (st) { return Q(fmt(st.rem) + ' is still left.'); }, say: Q('Build 1,452 ÷ 6. ~ Each column is one line of the record.'), done: Q('200 + 40 + 2 = 242. ~ 1,452 ÷ 6 = 242.'), note: 'Each partial quotient goes with its partial [product|sum|digit]: 200 groups of 6 = 1,200.' },
        { kind: 'choose', claim: 'share', fig: { html: shareFig(524, 4, 1) }, choices: ['12 tens', '2 tens', '1 ten'], ans: 0, say: Q('524 shared among 4: ~ each group got 1 hundred, ~ and 1 hundred is left. ~ We trade it for 10 tens. ~~ How many tens are there to share now?'),
          hint: Q('10 traded tens and 2 tens.'), right: Q('12 tens. ~ Each group gets 3 tens.'), note: 'A hundred that cannot be shared is [traded|thrown away|kept] for 10 tens.' },
        { kind: 'choose', claim: 'estimate', fig: { html: eqFig('75 ÷ 4 = 18 R 3') }, choices: ['18 × 4 + 3 = 75', '18 + 4 + 3 = 25', '75 × 4 = 300'], ans: 0, say: Q('Which multiplication checks 75 ÷ 4 = 18 R 3?'),
          hint: Q('Quotient times divisor, ~ then add what is left.'), right: Q('72 + 3 = 75. ~ It checks.'), note: 'To check, multiply the quotient by the divisor and [add|take away|ignore] the remainder.' },
        { kind: 'mynotes', ev: null, say: Q('Now write your notes. ~ Tap the missing word in each one.') }
      ] },

      /* 5. guided: decide, then do */
      { key: 'guided', groups: ['missing', 'quotient', 'remainder', 'context'], bank: [
        { group: 'missing', dim: 'procedure', claim: 'missing', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: eqFig('936 ÷ 4') }, say: Q('936 ÷ 4. ~ What is the biggest chunk we can take first?'), choices: ['200 groups (800)', '2,000 groups (8,000)', '20 groups (80)'], ans: 0, hint: Q('4 × 200 = 800 fits in 936.'), right: Q('Yes! ~ 200 groups use 800.') },
          { kind: 'tool', ev: 'guided', tool: 'pvarea', cfg: { mode: 'divide', a: 936, b: 4, total: 'hide' }, check: function (st) { return stOK(st) && st.done; }, example: { full: true }, diag: function (st) { return Q(fmt(st.rem) + ' is still left.'); }, say: Q('Build 936 ÷ 4.') },
          { kind: 'dial', ev: 'guided', fig: { html: PV({ a: 936, b: 4, full: true, total: 'hide', strip: true }) }, ans: 234, data: { calc: [936, '÷', 4] }, dial: D4, say: Q('Add the partial quotients. ~ 936 ÷ 4 = ?'), done: Q('200 + 30 + 4 = 234.') }
        ] },
        { group: 'quotient', dim: 'procedure', claim: 'quotient', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: PV({ a: 840, b: 4, q: [200], strip: true }) }, say: Q('840 ÷ 4. ~ 200 groups use 800, ~ and 40 is left. ~~ Can we take 10 groups of 4?'), choices: ['Yes: 10 groups use 40', 'No'], ans: 0, hint: Q('4 × 10 = 40.'), right: Q('Yes: ~ exactly 40.') },
          { kind: 'dial', ev: 'guided', fig: { html: PV({ a: 840, b: 4, full: true, total: 'hide', strip: true }) }, ans: 210, data: { calc: [840, '÷', 4] }, dial: D4, say: Q('No ones are left. ~ 840 ÷ 4 = ?'), done: Q('210. ~ The ones digit is 0, ~ not 21.') }
        ] },
        { group: 'remainder', dim: 'procedure', claim: 'remainder', screens: [
          { kind: 'dial', ev: 'guided', fig: { html: PV({ a: 95, b: 7, full: true, total: 'hide', strip: true }) }, ans: 13, data: { calc: [95, '-', 4, '÷', 7] }, dial: D2, say: Q('95 ÷ 7. ~ How many groups of 7 fit?'), done: Q('10 + 3 = 13 groups.') },
          { kind: 'choose', ev: 'guided', fig: { html: PV({ a: 95, b: 7, full: true, strip: true }) }, say: Q('13 groups of 7 use 91. ~ How do we write 95 ÷ 7?'), choices: ['13 R 4', '13.4', '12 R 11'], ans: 0, hint: Q('95 − 91 = 4, ~ and 4 is less than 7.'), right: Q('13 R 4.') }
        ] },
        { group: 'remainder', dim: 'concept', claim: 'remainder', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: eqFig('50 ÷ 6 = 7 R 8 ?') }, say: Q('Rami says 50 ÷ 6 = 7 R 8. ~~ What do you think?'), choices: ['Not finished: 8 is more than 6', 'Right'], ans: 0, hint: Q('Can another group of 6 come out of 8?'), right: Q('Another group fits: ~ 50 ÷ 6 = 8 R 2.') },
          { kind: 'dial', ev: 'guided', fig: { html: eqFig('8 × 6 + 2 = ?') }, ans: 50, data: { calc: [8, '×', 6, '+', 2] }, dial: D2, say: Q('Check: ~ 8 × 6 + 2 = ?'), done: Q('50. ~ It checks.') }
        ] },
        { group: 'context', dim: 'concept', claim: 'context', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: eqFig('130 ÷ 8 = 16 R 2') }, say: Q('130 dates are packed 8 to a box ~ in Al-Qassim. ~ 130 ÷ 8 = 16 R 2. ~~ How many full boxes are there?'), choices: ['16', '17', '2'], ans: 0, hint: Q('The 2 dates left do not fill a box.'), right: Q('16 full boxes.') },
          { kind: 'choose', ev: 'guided', fig: { html: eqFig('130 ÷ 8 = 16 R 2') }, say: Q('Now the farmer wants a box for every date. ~~ How many boxes does she need?'), choices: ['17', '16', '2'], ans: 0, hint: Q('The 2 left need a box too.'), right: Q('17. ~ Same division, ~ a different question.') }
        ] },
        { group: 'context', dim: 'concept', claim: 'context', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: eqFig('46 ÷ 4 = 11 R 2') }, say: Q('46 runners at AISR sports day ~ make relay teams of 4. ~~ How many runners are not in a team?'), choices: ['2', '11', '12'], ans: 0, hint: Q('This time the question is about what is left.'), right: Q('2 runners. ~ The answer is the remainder.') }
        ] }
      ] },

      /* 6. on my own: eight kinds; a miss brings a follow-up, a lesson and a fresh try */
      { key: 'own', ev: 'independent', adaptive: true, groups: ['missing', 'partial', 'share', 'quotient', 'remainder', 'context', 'estimate', 'twoways'], bank: [
        missingItem(684, 3), missingItem(1575, 5), missingItem(93, 4), missingChoose(1248, 4, 1), missingChoose(927, 9, 2), missingItem(856, 4, true), microMissing(),
        groupsItem(300, 6), groupsItem(40, 7), groupsItem(2000, 4), firstChoose(1452, 6, 1), firstChoose(3150, 5, 2), pairChoose(100, 8, 1), groupsItem(200, 3, true), microPartial(),
        tradeItem(536, 4), tradeItem(752, 3), eachItem(536, 4), zeroShare(624, 6, 1), zeroShare(816, 8, 2), tradeItem(574, 2, true), microShare(),
        quotientItem(645, 5), quotientItem(1236, 6), quotientItem(728, 7), quotientItem(3210, 3), quotientItem(4024, 4), quotientItem(96, 3, true), microZero(),
        remItem(87, 5), remItem(523, 4), remChoose(67, 5, 1), remChoose(1003, 6, 2), bigRem(45, 7, 1), remItem(38, 6, true), microRemainder(),
        story(58, 6, 'up', '58 people go to the Riyadh Metro station. ~ A taxi takes 6. ~~ How many taxis are needed?', shop([['🧍', '58 people', ''], ['🚕', '6', 'in a taxi']])),
        story(250, 8, 'drop', 'A bakery in Jeddah has 250 cookies. ~ A box holds 8. ~~ How many full boxes can it sell?', shop([['🍪', '250 cookies', ''], ['📦', '8', 'in a box']])),
        story(150, 7, 'rem', '150 dates are shared equally among 7 baskets. ~~ How many dates are left over?', shop([['🌴', '150 dates', ''], ['🧺', '7 baskets', '']])),
        ctxChoose(100, 6, 'up', 'A class needs 100 pencils. ~ They come in packs of 6. ~~ How many packs must the teacher buy?', 1),
        ctxChoose(75, 4, 'drop', '75 tennis balls go into tubes of 4. ~~ How many full tubes are there?', 2),
        story(45, 4, 'up', '45 students go on a trip. ~ A car takes 4. ~~ How many cars are needed?', shop([['🧒', '45 students', ''], ['🚗', '4', 'in a car']]), { support: true }), microContext(),
        estChoose(1452, 6, 0), estChoose(3608, 4, 1), reasonable(1625, 5, 3250, 1), reasonable(2436, 4, 609, 0), checkItem(587, 6), estChoose(918, 3, 2, true), microEstimate(),
        flexWays(347, 5), flexWays(1234, 4), flexChunks(144, 6, [10, 10, 4]), flexSupport(), microTwoWays()
      ] },

      /* 7. transfer: new settings and new kinds of task */
      { key: 'transfer', ev: 'transfer', groups: ['context', 'reason'], bank: [
        story(1250, 9, 'up', 'A ferry in Istanbul carries 9 cars on each trip. ~ 1,250 cars are waiting. ~~ How many trips are needed?', shop([['🚗', '1,250 cars', ''], ['⛴️', '9 cars', 'a trip']]), { transfer: true }),
        story(2000, 7, 'drop', 'A library in Nairobi puts 7 books on each shelf. ~ It has 2,000 books. ~~ How many shelves are completely full?', shop([['📚', '2,000 books', ''], ['🗄️', '7 books', 'on a shelf']]), { transfer: true }),
        (function () { var it = reasonable(3516, 6, 586, 0); it.group = 'reason'; it.claim = 'apply'; delete it.dim; it.say = Q('A rice farm in Thailand packs 3,516 kg of rice ~ into 6 equal trucks. ~ Somchai says each truck carries 586 kg. ~~ Is that reasonable?'); it.fig = { html: shop([['🌾', '3,516 kg', 'of rice'], ['🚚', '6 trucks', '']]) }; return it; })(),
        (function () { var it = reasonable(1840, 8, 2300, 1); it.group = 'reason'; it.claim = 'apply'; delete it.dim; it.say = Q('1,840 runners are split into 8 equal start groups. ~ Mei says each group has 2,300 runners. ~~ Is that reasonable?'); it.fig = { html: shop([['🏃', '1,840 runners', ''], ['🚩', '8 groups', '']]) }; return it; })()
      ] }
    ]
  });
})();
