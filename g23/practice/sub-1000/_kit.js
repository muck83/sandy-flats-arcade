/* Shared kit for the sub-1000 Practice to 100 skills (g23/practice/sub-1000/*.js): three-digit numbers, the kinds of
   subtraction (no breaking, break a ten, break a hundred, both, across zeros), the misconception tags of the sub-1000
   lesson generalised to three places (so practice slips and lesson evidence speak the same language), tips, worked steps
   and the whiteboard sketches: base-ten blocks (hundreds as squares, tens as sticks, ones as dots), a place-value chart
   with written regrouping, an open number line with jumps of 100, 10 and 1, and bar-model pieces.
   Exposed as window.G23Sub1000. Our own questions: no IXL wording.
   Tags (same as g23/modules/sub-1000.js): op-confusion (added), smaller-from-larger (took the smaller digit from the
   larger in a place, or broke a ten or hundred and kept it), across-zero (trouble breaking across a zero), count-start
   (counted the start number on a number line), slip (off by 1, 10 or 100), count-error (no clear pattern); some skills add
   estimate-off and one-step-only. */
(function () {
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function H(n) { return Math.floor(n / 100); }
  function T(n) { return Math.floor(n / 10) % 10; }
  function O(n) { return n % 10; }
  function digits(n) { return [H(n), T(n), O(n)]; }
  function pickOne(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }
  function hun(n) { return plural(n, 'hundred', 'hundreds'); }
  function ten(n) { return plural(n, 'ten', 'tens'); }
  function one(n) { return plural(n, 'one', 'ones'); }

  // which places need breaking
  function needsTen(a, b) { return O(a) < O(b); }
  function needsHundred(a, b) { return T(a) - (needsTen(a, b) ? 1 : 0) < T(b); }
  function needsBreak(a, b) { return needsTen(a, b) || needsHundred(a, b); }
  // a zero is in the way: 0 ones to take from, or 0 tens to break (or to take from)
  function acrossZero(a, b) { return needsTen(a, b) && (O(a) === 0 || T(a) === 0) || T(a) === 0 && T(b) > 0; }
  function kindOf(a, b) {
    if (!needsBreak(a, b)) return 'nobreak';
    if (acrossZero(a, b)) return 'zero';
    return needsTen(a, b) && needsHundred(a, b) ? 'both' : needsTen(a, b) ? 'breakten' : 'breakhundred';
  }
  // the "smaller from larger" answer: in each place the smaller digit is taken from the larger
  function sfl(a, b) { var x = digits(a), y = digits(b); return Math.abs(x[0] - y[0]) * 100 + Math.abs(x[1] - y[1]) * 10 + Math.abs(x[2] - y[2]); }
  // column subtraction where one place (0 hundreds, 1 tens, 2 ones) is done smaller-from-larger and the rest is right
  function partial(a, b, place) {
    var x = digits(a), y = digits(b), borrow = 0, out = [0, 0, 0];
    for (var i = 2; i >= 0; i--) {
      var top = x[i] - borrow; borrow = 0;
      if (top < y[i]) { if (i === place) out[i] = y[i] - top; else { borrow = 1; out[i] = top + 10 - y[i]; } }
      else out[i] = top - y[i];
    }
    return borrow ? -1 : out[0] * 100 + out[1] * 10 + out[2];
  }

  /* ---------- numbers: a pair (a, b) of a kind, for a level (1, 2 or 3) ---------- */
  function pair(kind, R, level) {
    level = level || 2;
    var want = kind === 'hundreds' || kind === 'hundredstens' ? 'nobreak' : kind;
    for (var g = 0; g < 400; g++) {
      var ha = ri(2, 9, R), ta, oa, hb, tb, ob, a = 0, b = 0;
      if (kind === 'hundreds') { ta = ri(0, 9, R); oa = level === 1 && R() < 0.5 ? 0 : ri(0, 9, R); a = ha * 100 + ta * 10 + oa; b = ri(1, ha - 1, R) * 100; }
      else if (kind === 'hundredstens') { ta = ri(1, 9, R); a = ha * 100 + ta * 10 + ri(0, 9, R); b = ri(1, ha - 1, R) * 100 + ri(1, ta, R) * 10; }
      else if (kind === 'nobreak') {
        a = ri(211, 999, R); hb = ri(1, level === 1 ? Math.min(3, H(a) - 1) : level === 2 ? H(a) - 1 : H(a), R); tb = ri(0, T(a), R); ob = ri(0, O(a), R);
        if (hb < 1 || !tb && !ob) continue; b = hb * 100 + tb * 10 + ob;
      }
      else if (kind === 'breakten') { ta = ri(1, 9, R); oa = ri(1, 8, R); hb = level === 1 ? 1 : ri(1, level === 3 ? ha : ha - 1, R); tb = ri(0, ta - 1, R); ob = ri(oa + 1, 9, R); }
      else if (kind === 'breakhundred') { ta = ri(1, 8, R); oa = ri(0, 9, R); hb = level === 1 ? 1 : ri(1, level === 3 ? ha - 1 : Math.max(1, ha - 2), R); tb = ri(ta + 1, 9, R); ob = ri(0, oa, R); }
      else if (kind === 'both') { ta = ri(1, 9, R); oa = ri(1, 8, R); hb = level === 1 ? 1 : ri(1, level === 3 ? ha - 1 : Math.max(1, ha - 2), R); tb = ri(ta, 9, R); ob = ri(oa + 1, 9, R); }
      else if (kind === 'zero') {
        // h00 (400 − 162), h0o (503 − 127), ht0 (560 − 128, gold), small (600 − 4, gold)
        var r = R(), form = level === 1 ? 'h00' : level === 2 ? (r < 0.55 ? 'h0o' : 'h00') : r < 0.35 ? 'h0o' : r < 0.6 ? 'h00' : r < 0.8 ? 'ht0' : 'small';
        if (form === 'small') { a = ha * 100; b = R() < 0.4 ? ri(1, 9, R) : ri(11, 99, R); }
        else {
          ta = form === 'ht0' ? ri(1, 9, R) : 0; oa = form === 'h0o' ? ri(1, 8, R) : 0;
          a = ha * 100 + ta * 10 + oa; hb = ri(1, ha - 1, R); tb = ri(0, 9, R); ob = ri(oa + 1, 9, R); b = hb * 100 + tb * 10 + ob;
        }
      }
      if ((kind === 'breakhundred' || kind === 'both') && level < 3 && ha - hb < 2) continue; // answers under 100 only in gold
      if (!a) a = ha * 100 + ta * 10 + oa;
      if (!b) b = hb * 100 + tb * 10 + ob;
      if (a <= 999 && b >= 1 && a - b >= 1 && kindOf(a, b) === want) return { a: a, b: b };
    }
    return { nobreak: { a: 586, b: 243 }, breakten: { a: 563, b: 128 }, breakhundred: { a: 527, b: 184 }, both: { a: 523, b: 178 }, zero: { a: 503, b: 127 } }[want];
  }

  /* ---------- reading a wrong answer ---------- */
  function detect(a, b, v, o) {
    var ans = a - b;
    if (v === ans) return null;
    if (v === a + b) return 'op-confusion';
    var d = Math.abs(v - ans);
    if (needsBreak(a, b)) {
      var z = acrossZero(a, b), bad = [sfl(a, b), partial(a, b, 2), partial(a, b, 1)];
      if (needsTen(a, b)) bad.push(ans + 10);
      if (needsHundred(a, b)) bad.push(ans + 100);
      if (bad.indexOf(v) >= 0) return z ? 'across-zero' : 'smaller-from-larger';
      if (z && (d === 10 || d === 90 || d === 100)) return 'across-zero';
    }
    if (o && o.count && v === ans + 1) return 'count-start';
    if (d === 1 || d === 10 || d === 100) return 'slip';
    return 'count-error';
  }
  function tip(tag, a, b) {
    var oa = O(a), ob = O(b), tAfter = T(a) - (needsTen(a, b) ? 1 : 0), tb = T(b);
    var sflTip = needsTen(a, b) ? 'In the ones, ' + oa + ' is less than ' + ob + ', so you can’t take ' + ob + ' away yet. Break a ten: then there are ' + (oa + 10) + ' ones and one ten less.' + (needsHundred(a, b) ? ' Check the tens too.' : '')
      : needsHundred(a, b) ? 'In the tens, ' + tAfter + ' is less than ' + tb + '. Break a hundred: then there are ' + (tAfter + 10) + ' tens and one hundred less.'
      : 'Take away one place at a time: ones, then tens, then hundreds.';
    var zeroTip = needsTen(a, b) && T(a) === 0 ? 'There are no tens to break. Break a hundred into 10 tens first, then break a ten into 10 ones.'
      : needsTen(a, b) && oa === 0 ? 'There are 0 ones, so you can’t take ' + ob + ' away yet. Break a ten into 10 ones first.'
      : 'There are 0 tens. Break a hundred into 10 tens, then take away ' + ten(tb) + '.';
    return {
      'op-confusion': 'You added. Taking away makes the number smaller, so the answer must be less than ' + a + '.',
      'smaller-from-larger': sflTip,
      'across-zero': zeroTip,
      'count-start': 'On the number line, don’t count the number you start on. Count the jumps.',
      'slip': 'So close! Check each place again: ones, tens, then hundreds.',
      'count-error': 'Take it one place at a time: ones, then tens, then hundreds. If a place does not have enough, break one from the next place.'
    }[tag] || '';
  }

  /* ---------- worked steps ---------- */
  // jumps back by place: 563 − 128 is − 100, − 20, − 8
  function hopsOf(b, sign) { var h = [], i, s = sign || -1; for (i = 0; i < H(b); i++) h.push(100 * s); for (i = 0; i < T(b); i++) h.push(10 * s); for (i = 0; i < O(b); i++) h.push(s); return h; }
  function jumpSteps(a, b) {
    var out = [], pos = a;
    if (H(b)) { out.push(pos + ' − ' + H(b) * 100 + ' = ' + (pos - H(b) * 100) + '  (take away ' + hun(H(b)) + ')'); pos -= H(b) * 100; }
    if (T(b)) { out.push(pos + ' − ' + T(b) * 10 + ' = ' + (pos - T(b) * 10) + '  (take away ' + ten(T(b)) + ')'); pos -= T(b) * 10; }
    if (O(b)) { out.push(pos + ' − ' + O(b) + ' = ' + (pos - O(b)) + '  (take away ' + one(O(b)) + ')'); pos -= O(b); }
    out.push('So ' + a + ' − ' + b + ' = ' + (a - b) + '.');
    return out;
  }
  // the column method, place by place, with the breaks it needs
  function columns(a, b) {
    var x = digits(a), y = digits(b), h = x[0], t = x[1], o = x[2], ev = { zero: false, ten: false, hundred: false };
    if (o < y[2]) { if (t === 0) { ev.zero = true; h -= 1; t = 10; } ev.ten = true; t -= 1; o += 10; }
    var tBefore = t;
    if (t < y[1]) { ev.hundred = true; h -= 1; t += 10; }
    return { x: x, y: y, ev: ev, oTop: o, tBefore: tBefore, tTop: t, hTop: h, hMid: ev.zero ? x[0] - 1 : x[0], r: [h - y[0], t - y[1], o - y[2]] };
  }
  function colSteps(a, b) {
    var c = columns(a, b), y = c.y, s = [];
    if (c.ev.ten) s.push('Ones: ' + c.x[2] + ' is less than ' + y[2] + '. ' + (c.ev.zero ? 'There are no tens, so break a hundred into 10 tens, then a ten into 10 ones' : 'Break a ten into 10 ones') + ': ' + c.oTop + ' − ' + y[2] + ' = ' + c.r[2] + '.');
    else s.push('Ones: ' + c.x[2] + ' − ' + y[2] + ' = ' + c.r[2] + '.');
    if (c.ev.hundred) s.push('Tens: ' + c.tBefore + ' is less than ' + y[1] + '. Break a hundred into 10 tens: ' + c.tTop + ' − ' + y[1] + ' = ' + c.r[1] + '.');
    else s.push('Tens: ' + (c.ev.ten ? 'now ' + c.tTop + '. ' : '') + c.tTop + ' − ' + y[1] + ' = ' + c.r[1] + '.');
    s.push('Hundreds: ' + (c.hTop !== c.x[0] ? 'now ' + c.hTop + '. ' : '') + c.hTop + ' − ' + y[0] + ' = ' + c.r[0] + '.');
    s.push('So ' + a + ' − ' + b + ' = ' + (a - b) + '.');
    return s;
  }

  /* ---------- whiteboard pieces (600 x 340 board) ---------- */
  function Tx(x, y, txt, cls, anchor, style) { var s = { t: 'text', x: x, y: y, 'text-anchor': anchor || 'middle', cls: cls == null ? 'big' : cls, txt: String(txt) }; if (style) s.style = style; return s; }
  function rect(x, y, w, h, cls, style) { var s = { t: 'rect', x: x, y: y, width: w, height: h, rx: 6, cls: cls || '' }; if (style) s.style = style; return s; }
  function brace(x1, x2, y, up) { var d = up ? -10 : 10; return { t: 'path', d: 'M' + x1 + ' ' + (y - d) + ' V' + y + ' H' + x2 + ' V' + (y - d), cls: 'axis' }; }
  var RED = 'fill:#C0392B;font-size:30px';

  // base-ten blocks: hundreds as squares, tens as sticks, ones as dots; breaking puts 10 new ones (orange) in the next place
  function blocksSketch(a, b, o) {
    o = o || {};
    var y = digits(b), x = digits(a), steps = [], ans = a - b, sq = [], st = [], dt = [], i;
    function sqP(k) { return { x: 26 + (k % 5) * 42, y: 76 + Math.floor(k / 5) * 42 }; }
    function stP(k) { return { x: 256 + (k % 10) * 16, y: 78 + Math.floor(k / 10) * 66 }; }
    function dtP(k) { return { x: 438 + (k % 5) * 26, y: 92 + Math.floor(k / 5) * 28 }; }
    function square(k, nw) { var p = sqP(k), s = 34, u = s / 3; return { t: 'path', d: 'M' + p.x + ' ' + p.y + ' h' + s + ' v' + s + ' h-' + s + ' Z M' + (p.x + u) + ' ' + p.y + ' v' + s + ' M' + (p.x + 2 * u) + ' ' + p.y + ' v' + s + ' M' + p.x + ' ' + (p.y + u) + ' h' + s + ' M' + p.x + ' ' + (p.y + 2 * u) + ' h' + s, cls: '', style: 'stroke:' + (nw ? '#E08A1E' : '#2F6FB5') + ';stroke-width:3' }; }
    function stick(k, nw) { var p = stP(k), s = { t: 'line', x1: p.x, y1: p.y, x2: p.x, y2: p.y + 52, cls: 'ten' }; if (nw) s.style = 'stroke:#E08A1E'; return s; }
    function dot(k, nw) { var p = dtP(k); return { t: 'circle', cx: p.x, cy: p.y, r: 9, cls: 'one' + (nw ? ' new' : '') }; }
    function xSq(k) { var p = sqP(k); return { t: 'line', x1: p.x - 3, y1: p.y + 37, x2: p.x + 37, y2: p.y - 3, cls: 'cross' }; }
    function xSt(k) { var p = stP(k); return { t: 'line', x1: p.x - 9, y1: p.y + 46, x2: p.x + 9, y2: p.y + 6, cls: 'cross' }; }
    function xDt(k) { var p = dtP(k); return { t: 'line', x1: p.x - 11, y1: p.y + 11, x2: p.x + 11, y2: p.y - 11, cls: 'cross' }; }
    function last(arr) { for (var k = arr.length - 1; k >= 0; k--) if (arr[k]) return k; return -1; }
    function alive(arr) { return arr.filter(Boolean).length; }
    var ink = [Tx(300, 50, a + ' − ' + b)];
    for (i = 0; i < x[0]; i++) { sq.push(true); ink.push(square(i)); }
    for (i = 0; i < x[1]; i++) { st.push(true); ink.push(stick(i)); }
    for (i = 0; i < x[2]; i++) { dt.push(true); ink.push(dot(i)); }
    steps.push({ say: o.intro || ('Let’s work out ' + a + ' − ' + b + '. Draw ' + a + ': ' + hun(x[0]) + ', ' + ten(x[1]) + ' and ' + one(x[2]) + '.'), ink: ink });
    function breakHundred(ink) { var k = last(sq); sq[k] = false; ink.push(xSq(k)); for (var j = 0; j < 10; j++) { st.push(true); ink.push(stick(st.length - 1, true)); } }
    function breakTen(ink) { var k = last(st); st[k] = false; ink.push(xSt(k)); for (var j = 0; j < 10; j++) { dt.push(true); ink.push(dot(dt.length - 1, true)); } }
    // ones
    if (y[2] || needsTen(a, b)) {
      ink = []; var say = '';
      if (alive(dt) < y[2]) {
        if (!alive(st)) { breakHundred(ink); say += 'We need more ones, but there are no tens. Break a hundred into 10 tens. '; }
        say += (say ? 'Now break a ten into 10 ones. ' : 'We need to take away ' + one(y[2]) + ', but there ' + (x[2] === 1 ? 'is' : 'are') + ' only ' + x[2] + '. Break a ten into 10 ones. ');
        breakTen(ink);
      }
      for (i = 0; i < y[2]; i++) { var k = last(dt); dt[k] = false; ink.push(xDt(k)); }
      steps.push({ say: say + (y[2] ? 'Take away ' + one(y[2]) + '.' : ''), ink: ink });
    }
    // tens
    if (y[1] || alive(st) < y[1]) {
      ink = []; say = '';
      if (alive(st) < y[1]) { say = 'We need to take away ' + ten(y[1]) + ', but there ' + (alive(st) === 1 ? 'is' : 'are') + ' only ' + alive(st) + '. Break a hundred into 10 tens. '; breakHundred(ink); }
      for (i = 0; i < y[1]; i++) { k = last(st); st[k] = false; ink.push(xSt(k)); }
      steps.push({ say: say + 'Take away ' + ten(y[1]) + '.', ink: ink });
    }
    // hundreds
    if (y[0]) {
      ink = [];
      for (i = 0; i < y[0]; i++) { k = last(sq); sq[k] = false; ink.push(xSq(k)); }
      steps.push({ say: 'Take away ' + hun(y[0]) + '.', ink: ink });
    }
    var rh = alive(sq), rt = alive(st), ro = alive(dt);
    steps.push({ say: 'What is left? ' + hun(rh) + ', ' + ten(rt) + ' and ' + one(ro) + '. So ' + a + ' − ' + b + ' = ' + ans + '.' + (o.outro ? ' ' + o.outro : ''),
      ink: [Tx(122, 238, hun(rh), 'lab good'), Tx(328, 238, ten(rt), 'lab good'), Tx(490, 238, one(ro), 'lab good'), rect(150, 258, 300, 58, 'ring'), Tx(300, 302, a + ' − ' + b + ' = ' + ans, 'big good')] });
    return steps;
  }

  // place-value chart with written regrouping: digits in columns, crossed-out digits with the new value written above
  function chartSketch(a, b, o) {
    o = o || {};
    var c = columns(a, b), x = c.x, y = c.y, XS = [150, 230, 310], RA = 140, RB = 196, RL = 212, RS = 262, LV = [RA, 94, 60], steps = [], ans = a - b, notes = 0;
    var top = x.map(function (v) { return { v: v, lv: 0 }; });
    function cross(i) { var lv = top[i].lv, row = LV[lv], w = lv ? 15 : 19, h = lv ? 24 : 34; return { t: 'line', x1: XS[i] - w, y1: row + 4, x2: XS[i] + w, y2: row - h, cls: 'cross' }; }
    function rewrite(i, v) { var out = [cross(i)]; top[i] = { v: v, lv: top[i].lv + 1 }; out.push(Tx(XS[i], LV[top[i].lv], v, '', 'middle', RED)); return out; }
    function note(t) { return Tx(372, 112 + 40 * notes++, t, 'small', 'start'); }
    var ink = [Tx(XS[0], 28, 'H', 'lab'), Tx(XS[1], 28, 'T', 'lab'), Tx(XS[2], 28, 'O', 'lab')];
    x.forEach(function (d, i) { ink.push(Tx(XS[i], RA, d)); });
    y.forEach(function (d, i) { if (i === 2 || b >= (i === 0 ? 100 : 10)) ink.push(Tx(XS[i], RB, d)); });
    ink.push(Tx(86, RB, '−'), { t: 'line', x1: 70, y1: RL, x2: 350, y2: RL });
    steps.push({ say: o.intro || ('Let’s work out ' + a + ' − ' + b + '. Write the numbers in columns: hundreds, tens and ones.'), ink: ink });
    var ansD = digits(ans);
    function ansDigit(i) { return i === 2 || i === 1 && ans >= 10 || i === 0 && ans >= 100 ? [Tx(XS[i], RS, ansD[i], 'big good')] : []; }
    if (c.ev.zero) {
      steps.push({ say: 'Ones: ' + x[2] + ' take away ' + y[2] + '? Not enough, and there are no tens to break. So break a hundred: ' + hun(x[0]) + ' become ' + (x[0] - 1) + ', and 0 tens become 10 tens.',
        ink: rewrite(0, x[0] - 1).concat(rewrite(1, 10), [note('1 hundred = 10 tens')]) });
    }
    if (c.ev.ten) {
      var tFrom = top[1].v;
      steps.push({ say: (c.ev.zero ? 'Now break a ten: 10 tens become 9 tens' : 'Ones: ' + x[2] + ' take away ' + y[2] + '? Not enough. Break a ten: ' + ten(tFrom) + ' become ' + (tFrom - 1)) + ', and ' + one(x[2]) + ' become ' + c.oTop + '. ' + c.oTop + ' take away ' + y[2] + ' is ' + c.r[2] + '.',
        ink: rewrite(1, tFrom - 1).concat(rewrite(2, c.oTop), ansDigit(2), [note(c.oTop + ' − ' + y[2] + ' = ' + c.r[2])]) });
    } else steps.push({ say: 'Ones: ' + x[2] + ' take away ' + y[2] + ' is ' + c.r[2] + '.', ink: ansDigit(2).concat([note(x[2] + ' − ' + y[2] + ' = ' + c.r[2])]) });
    if (c.ev.hundred) {
      var hFrom = top[0].v;
      steps.push({ say: 'Tens: ' + c.tBefore + ' take away ' + y[1] + '? Not enough. Break a hundred: ' + hun(hFrom) + ' become ' + (hFrom - 1) + ', and ' + ten(c.tBefore) + ' become ' + c.tTop + '. ' + c.tTop + ' take away ' + y[1] + ' is ' + c.r[1] + '.',
        ink: rewrite(0, hFrom - 1).concat(rewrite(1, c.tTop), ansDigit(1), [note(c.tTop + ' − ' + y[1] + ' = ' + c.r[1])]) });
    } else steps.push({ say: 'Tens: ' + c.tTop + ' take away ' + y[1] + ' is ' + c.r[1] + '.', ink: ansDigit(1).concat([note(c.tTop + ' − ' + y[1] + ' = ' + c.r[1])]) });
    steps.push({ say: 'Hundreds: ' + c.hTop + ' take away ' + y[0] + ' is ' + c.r[0] + (ans < 100 ? ', so we write nothing there.' : '.'), ink: ansDigit(0).concat([note(c.hTop + ' − ' + y[0] + ' = ' + c.r[0])]) });
    steps.push({ say: 'So ' + a + ' − ' + b + ' = ' + ans + '.' + (o.outro ? ' ' + o.outro : ''), ink: [rect(110, 226, 240, 50, 'ring'), Tx(300, 326, o.final || a + ' − ' + b + ' = ' + ans, 'big good')] });
    // keep it to six steps: fold the hundreds step into the last one when there are seven
    if (steps.length > 6) { var hs = steps.splice(steps.length - 2, 1)[0]; steps[steps.length - 1] = { say: hs.say + ' ' + steps[steps.length - 1].say, ink: hs.ink.concat(steps[steps.length - 1].ink) }; }
    return steps;
  }

  // an open number line: groups of jumps [{ d, n }] or single jumps (numbers); one step per group
  function lineSketch(start, groups, o) {
    o = o || {};
    groups = groups.map(function (g) { return typeof g === 'number' ? { d: g, n: 1 } : g; });
    var pts = [start], steps = [], Y = 196;
    groups.forEach(function (g) { pts.push(pts[pts.length - 1] + g.d * g.n); });
    var vals = pts.slice().sort(function (p, q) { return p - q; }).filter(function (v, i, arr) { return !i || v !== arr[i - 1]; });
    var tot = vals[vals.length - 1] - vals[0] || 1, w = [], W = 440, X0 = 80, k;
    for (k = 0; k < vals.length - 1; k++) w.push(Math.max(80, W * (vals[k + 1] - vals[k]) / tot));
    var sw = w.reduce(function (s, v) { return s + v; }, 0); w = w.map(function (v) { return v * W / sw; });
    function X(v) { var i = vals.indexOf(v), xx = X0; for (var j = 0; j < i; j++) xx += w[j]; return xx; }
    function lab(v, good) { return [{ t: 'circle', cx: X(v), cy: Y, r: good ? 8 : 6, cls: 'dotmark' + (good ? ' good' : '') }, Tx(X(v), Y + 32, v, good ? 'small' : 'tick', 'middle', good ? 'fill:#2E7D4F' : null)]; }
    steps.push({ say: o.intro || 'Let’s work it out on a number line. Start at ' + start + '.', ink: [Tx(300, 54, o.eq || ''), { t: 'line', x1: 40, y1: Y, x2: 560, y2: Y, cls: 'axis' }].concat(lab(start), o.startNote ? [Tx(X(start), Y + 58, o.startNote, 'small')] : []) });
    var pos = start;
    groups.forEach(function (g, gi) {
      var from = pos, to = pos + g.d * g.n, x1 = X(from), x2 = X(to), each = (x2 - x1) / g.n, ink = [], back = g.d < 0, sg = back ? '−' : '+';
      // a jump forward after jumps back (take away 300, give 1 back) is drawn under the line so the arcs don't cross
      var under = !back && groups.some(function (q) { return q.d < 0; });
      var labelEach = !under && Math.abs(each) >= 50 && g.n > 1, hEach = Math.min(64, Math.max(20, Math.abs(each) * 0.42));
      for (var j = 0; j < g.n; j++) {
        var u1 = x1 + each * j, u2 = u1 + each, h = g.n === 1 ? Math.min(66, Math.max(24, Math.abs(each) * 0.42)) : hEach;
        ink.push({ t: 'path', d: 'M' + u1 + ' ' + Y + ' Q' + (u1 + u2) / 2 + ' ' + (under ? Y + 2 * h : Y - 2 * h) + ' ' + u2 + ' ' + Y, cls: back ? 'hop back' : 'hop' });
        if (labelEach) ink.push(Tx((u1 + u2) / 2, Y - h - 10, sg + Math.abs(g.d), back ? 'small red' : 'small'));
      }
      if (!labelEach && under) ink.push(Tx((x1 + x2) / 2, Y + Math.min(66, Math.max(24, Math.abs(each) * 0.42)) + 38, sg + Math.abs(g.d * g.n), 'small'));
      else if (!labelEach) { var hh = g.n === 1 ? Math.min(66, Math.max(24, Math.abs(each) * 0.42)) : hEach, lift = Math.abs(x2 - x1) < 70 && gi % 2 ? 26 : 0; ink.push(Tx((x1 + x2) / 2, Y - hh - 10 - lift, sg + Math.abs(g.d * g.n), back ? 'small red' : 'small')); }
      if (gi < groups.length - 1) ink = ink.concat(lab(to));
      var say = o.jumpSay ? o.jumpSay(gi, from, to, g) : (back ? 'Jump back ' : 'Jump forward ') + Math.abs(g.d * g.n) + '. We land on ' + to + '.';
      steps.push({ say: say, ink: ink });
      pos = to;
    });
    var endInk = lab(pos, true);
    if (o.final) endInk.push(Tx(300, 300, o.final, o.finalCls || 'big good'));
    steps[steps.length - 1].ink = steps[steps.length - 1].ink.concat(endInk);
    steps.push({ say: o.endSay || 'We land on ' + pos + '.', ink: [rect(o.ringX || 120, 262, o.ringW || 360, 54, 'ring')] });
    return steps;
  }

  // every shape on the board: points inside 600 x 340, text roughly inside its width
  function boardAudit(B) {
    var bad = '';
    B.steps.forEach(function (s, si) {
      if (!s.ink || !s.say) bad = 'step ' + si + ' empty';
      s.ink.forEach(function (sh) {
        var xs = [sh.x, sh.x1, sh.x2, sh.cx].filter(function (v) { return v != null; }), ys = [sh.y, sh.y1, sh.y2, sh.cy].filter(function (v) { return v != null; });
        if (sh.t === 'rect') { xs.push(sh.x + sh.width); ys.push(sh.y + sh.height); }
        if (xs.some(function (v) { return !(v >= 0 && v <= 600); }) || ys.some(function (v) { return !(v >= 0 && v <= 340); })) bad = 'shape off the board in step ' + (si + 1);
        if (sh.t === 'path') { var m = sh.d.match(/^M(-?[\d.]+) (-?[\d.]+)/); if (m && (+m[1] < 0 || +m[1] > 600 || +m[2] < 0 || +m[2] > 340)) bad = 'path off the board'; var q = sh.d.match(/Q(-?[\d.]+) (-?[\d.]+)/); if (q && +q[2] < 0) bad = 'arc off the top'; }
        if (sh.t === 'text') {
          var st = sh.style && /font-size:(\d+)/.exec(sh.style), fs = st ? +st[1] : /big/.test(sh.cls) ? 46 : /lab/.test(sh.cls) ? 28 : /small/.test(sh.cls) ? 22 : /tick/.test(sh.cls) ? 20 : 30;
          var wd = String(sh.txt).length * fs * 0.47, l = sh['text-anchor'] === 'start' ? sh.x : sh['text-anchor'] === 'end' ? sh.x - wd : sh.x - wd / 2;
          if (l < 2 || l + wd > 598 || sh.y - fs * 0.75 < 0) bad = 'text "' + sh.txt + '" runs off the board';
        }
      });
    });
    if (B.steps.length < 3 || B.steps.length > 6) bad = bad || 'board has ' + B.steps.length + ' steps';
    return bad;
  }

  /* ---------- a standard "a − b" question ---------- */
  function subQ(a, b, o) {
    o = o || {};
    var q = { key: o.key || a + '-' + b, a: a, b: b, ans: a - b, kind: o.kind || 'sub', base: kindOf(a, b), level: o.level || 1 };
    q.eq = [a, '−', b, '=', '?'];
    q.text = o.text || 'What is ' + a + ' − ' + b + '?';
    q.say = o.say || q.text.replace(/−/g, 'minus');
    q.check = function (v) { return v === q.ans; };
    q.detect = function (v) { return detect(a, b, v, o.detect); };
    q.tip = function (tag) { return tip(tag, a, b); };
    q.explain = { steps: o.steps === 'jumps' || o.steps !== 'columns' && !needsBreak(a, b) ? jumpSteps(a, b) : colSteps(a, b), line: { start: a, to: a - b, hops: hopsOf(b) } };
    q.places = ['h', 't', 'o']; q.tools = o.tools || ['line'];
    return q;
  }
  // a fresh question: gen(R) -> { a, b, key? }; tries until the key is not among the recent ones
  function fresh(gen, R, recent) { for (var g = 0; g < 80; g++) { var p = gen(R); if (p && recent.indexOf(p.key || p.a + '-' + p.b) < 0) return p; } return gen(R); }
  function level(score) { return score < 40 ? 1 : score < 80 ? 2 : 3; }

  var NAMES = ['Layla', 'Omar', 'Mei', 'Yusuf', 'Amara', 'Arjun', 'Noor', 'Leo', 'Aisha', 'Kenji', 'Zara', 'Mateo', 'Fatima', 'Ivan', 'Priya', 'Sami', 'Hana', 'Diego', 'Kofi', 'Elena', 'Chloe', 'Tariq', 'Ji-woo', 'Sofia'];
  // one-step take-away and compare stories (used by the mixed review); a = the whole or larger amount, b = the part
  var STORIES = [
    function (a, b) { return 'Apple Tree Farm picked ' + a + ' apples. It sold ' + b + ' at the market. How many apples are left?'; },
    function (a, b) { return 'The camel market had ' + a + ' camels this morning. ' + b + ' camels were sold. How many camels are still there?'; },
    function (a, b) { return 'The school library has ' + a + ' books. Students borrowed ' + b + '. How many books are still on the shelves?'; },
    function (a, b) { return 'In the desert rally, the red team drove ' + a + ' km and the blue team drove ' + b + ' km. How much further did the red team drive?'; },
    function (a, b) { return 'A Riyadh Season show has ' + a + ' seats. ' + b + ' seats are full. How many seats are empty?'; }
  ];

  window.G23Sub1000 = {
    ri: ri, H: H, T: T, O: O, digits: digits, pickOne: pickOne, shuffle: shuffle, plural: plural, hun: hun, ten: ten, one: one,
    needsTen: needsTen, needsHundred: needsHundred, needsBreak: needsBreak, acrossZero: acrossZero, kindOf: kindOf, sfl: sfl, partial: partial,
    pair: pair, detect: detect, tip: tip, hopsOf: hopsOf, jumpSteps: jumpSteps, columns: columns, colSteps: colSteps,
    Tx: Tx, rect: rect, brace: brace, RED: RED, blocksSketch: blocksSketch, chartSketch: chartSketch, lineSketch: lineSketch, boardAudit: boardAudit,
    subQ: subQ, fresh: fresh, level: level, NAMES: NAMES, STORIES: STORIES
  };
})();
