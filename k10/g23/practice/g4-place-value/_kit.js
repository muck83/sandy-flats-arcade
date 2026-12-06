/* Shared kit for the g4-place-value Practice to 100 skills (g23/practice/g4-place-value/*.js): numbers to 1,000,000 in
   words, the lesson's misconception tags and tips (so practice slips and lesson evidence speak the same language),
   question builders used by several skills and by the mixed review (place value, forms, compare, round, column add
   and subtract), still pictures (place-value disks, the place-value chart in periods, the zooming number line, the
   column method with its trades) drawn as HTML/SVG so they need no new component, and whiteboard ink for the same
   pictures. Exposed as window.G23G4PV. Our own questions; all numbers are invented.
   Levels follow MANIPULATIVES-RESEARCH.md (Grade 4: Place value to a million): L1 model shown and linked, L2 model on
   request, L3 symbols only, L4 justify (choose a reason, find the mistake) or a context; the mixed review is L5. */
(function () {
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pickOne(list, R) { return list[Math.floor(R() * list.length)]; }
  function pick(gen, R, recent) { for (var g = 0; g < 150; g++) { var p = gen(R); if (p && recent.indexOf(p.key) < 0) return p; } return gen(R); }
  function level(score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; }
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function w3(n) { var h = Math.floor(n / 100), r = n % 100, out = []; if (h) out.push(NUM[h] + ' hundred'); if (r) out.push(r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : '')); return out.join(' '); }
  function words(n) { if (n === 0) return 'zero'; if (n === 1000000) return 'one million'; var th = Math.floor(n / 1000), r = n % 1000; return (th ? w3(th) + ' thousand' + (r ? ', ' : '') : '') + (r ? w3(r) : ''); }
  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function len(n) { return String(n).length; }
  var P = ['ht', 'tt', 'th', 'h', 't', 'o'], VAL = { ht: 100000, tt: 10000, th: 1000, h: 100, t: 10, o: 1 };
  var NAME = { ht: 'hundred thousands', tt: 'ten thousands', th: 'thousands', h: 'hundreds', t: 'tens', o: 'ones' };
  var ONE = { ht: 'hundred thousand', tt: 'ten thousand', th: 'thousand', h: 'hundred', t: 'ten', o: 'one' };
  var AB = { ht: 'HTh', tt: 'TTh', th: 'Th', h: 'H', t: 'T', o: 'O' };
  var COL = { ht: '#2F6F73', tt: '#A8336B', th: '#6E44A0', h: '#B86E00', t: '#1F7A45', o: '#1D5FA0' };
  var UNAME = { 10: 'ten', 100: 'hundred', 1000: 'thousand', 10000: 'ten thousand', 100000: 'hundred thousand' };
  function cnt(d, p) { return d === 1 ? '1 ' + ONE[p] : d + ' ' + NAME[p]; }
  function placeOf(v) { return P.filter(function (p) { return VAL[p] === v; })[0]; }
  function digit(n, p) { return Math.floor(n / VAL[p]) % 10; }
  function placesN(k) { return P.slice(6 - Math.max(1, Math.min(6, k))); }
  // the dial for an answer: at most 5 places, so it fits a phone
  function dial(q) { var k = Math.max(2, len(q.ans)); if (k > 5) throw new Error('g4pv: ' + q.ans + ' needs more than 5 dials'); q.places = placesN(k); q.dialLabels = {}; q.places.forEach(function (p) { q.dialLabels[p] = k >= 4 ? AB[p] : NAME[p].charAt(0).toUpperCase() + NAME[p].slice(1); }); return q; }
  function maxDigit(n) { return Math.max.apply(null, String(n).split('').map(Number)); }
  // a random k-digit number; zeros: chance that a non-leading digit is 0
  function num(k, R, zeros) { var s = String(ri(1, 9, R)); for (var i = 1; i < k; i++) s += R() < (zeros || 0) ? '0' : String(ri(1, 9, R)); return +s; }

  /* ---------- rounding (two ways; a mismatch throws, so the checker fails) ---------- */
  function low(n, u) { return Math.floor(n / u) * u; }
  function rnd(n, u) { var a = Math.floor((n + u / 2) / u) * u, L = low(n, u), H = L + u, b = n - L < H - n ? L : H; if (a !== b) throw new Error('g4pv: rounding ' + n); return a; }
  function ownDigitRule(n, u) { var L = low(n, u); return Math.floor(n / u) % 10 >= 5 ? L + u : L; }
  function lastDigitRule(n, u) { var L = low(n, u); return n % 10 >= 5 ? L + u : L; }
  function roundTag(n, u, v) {
    var A = rnd(n, u), L = low(n, u), H = L + u, M = L + u / 2;
    if (v === A) return null;
    if (v === L && n === M) return 'halfway';
    if (v === ownDigitRule(n, u) && (v === L || v === H)) return 'round-wrong-digit';
    if (v === L && A === H) return 'truncates';
    if (v === lastDigitRule(n, u) && (v === L || v === H)) return 'round-wrong-digit';
    if (v % u !== 0 || (u >= 100 && v === rnd(n, u / 10)) || (u < 100000 && v === rnd(n, u * 10))) return 'round-place';
    return 'slip';
  }

  /* ---------- the column method: what a wrong answer suggests ---------- */
  function digs(n, k) { var s = String(n); while (s.length < k) s = '0' + s; return s.split('').map(Number); }
  function noCarrySum(a, b) { var k = Math.max(len(a), len(b)), x = digs(a, k), y = digs(b, k); return +x.map(function (d, i) { return (d + y[i]) % 10; }).join(''); }
  function sfl(a, b) { var k = len(a), x = digs(a, k), y = digs(b, k); return +x.map(function (d, i) { return Math.abs(d - y[i]); }).join(''); }
  function noReduce(a, b) { var k = len(a), x = digs(a, k), y = digs(b, k); return +x.map(function (d, i) { return (d - y[i] + 10) % 10; }).join(''); }
  function zeroBorrow(a, b) { var k = len(a), x = digs(a, k), y = digs(b, k), need = false; for (var i = k - 1; i >= 0; i--) { if (need && x[i] === 0) return true; need = x[i] - (need ? 1 : 0) < y[i]; } return false; }
  function nTrades(a, b) { var k = Math.max(len(a), len(b)), x = digs(a, k), y = digs(b, k), c = 0, n = 0; for (var i = k - 1; i >= 0; i--) { c = x[i] + y[i] + c > 9 ? 1 : 0; n += c; } return n; }
  function nBreaks(a, b) { var k = len(a), x = digs(a, k), y = digs(b, k), need = 0, n = 0; for (var i = k - 1; i >= 0; i--) { need = x[i] - need < y[i] ? 1 : 0; n += need; } return n; }
  function addTag(a, b, v) {
    var s = a + b, lo = Math.min(a, b), hi = Math.max(a, b);
    if (v === s) return null;
    if (v === noCarrySum(a, b)) return 'carry-not-added';
    if (len(lo) < len(hi) && v === hi + lo * Math.pow(10, len(hi) - len(lo))) return 'left-align';
    return 'slip';
  }
  function subTag(a, b, v) {
    var d = a - b, z = zeroBorrow(a, b);
    if (v === d) return null;
    if (v === sfl(a, b)) return z ? 'across-zero' : 'smaller-from-larger';
    if (v === noReduce(a, b)) return z ? 'across-zero' : 'carry-not-added';
    if (z && [90, 900, 9000, 990, 9900, 99000].indexOf(Math.abs(v - d)) >= 0) return 'across-zero';
    return 'slip';
  }
  function cmpTag(a, b, bigPicked) { // the student said bigPicked is the greater (or chose = : bigPicked null)
    if (bigPicked == null) return 'slip';
    var small = bigPicked === a ? b : a;
    if (len(bigPicked) < len(small) && String(bigPicked)[0] > String(small)[0]) return 'first-digit';
    if (maxDigit(bigPicked) > maxDigit(small)) return 'face-value';
    return 'slip';
  }

  /* ---------- tips (the lesson's tags) ---------- */
  function tip(tag, c) {
    c = c || {};
    return {
      'face-value': c.d != null ? 'A digit is worth what its place says. The ' + c.d + ' is in the ' + NAME[c.p] + ' place, so it is worth ' + fmt(c.d * VAL[c.p]) + '.' : 'A digit is worth what its place says, not what the digit looks like. A digit farther left is worth more.',
      'not-ten-times': 'Each place is worth ten times the place to its right: 10 hundreds make 1 thousand, 10 thousands make 1 ten thousand.',
      'zero-placeholder': 'Every place needs a digit. Write 0 in an empty place, so the other digits stay in their places.',
      'first-digit': 'Line the places up from the right first. A number with more digits is greater; compare digit by digit only when the places line up.',
      'round-wrong-digit': 'Look at the digit just to the right of the place you round to: it tells you which half of the gap the number is in.',
      'round-place': 'Check which place you are rounding to' + (c.u ? ' (the nearest ' + UNAME[c.u] + ')' : '') + ', and round only once.',
      'truncates': 'Rounding goes to the nearer benchmark. It can go up as well as down.',
      'halfway': 'Exactly halfway rounds up.',
      'carry-not-added': c.op === '-' ? 'When you break 1 of a bigger place into 10, that place has 1 fewer. Take it away there.' : 'A little 1 is a trade of 10 for 1. Add it in the next place.',
      'smaller-from-larger': 'Always take the bottom digit from the top digit. If the top digit is too small, break 1 from the next place.',
      'across-zero': 'No tens or hundreds to break? Go left to the first place that has something, then break it down one place at a time.',
      'left-align': 'Line the numbers up from the right: ones under ones, tens under tens.',
      'reverse-order': 'Read the question again: least to greatest starts with the smallest.',
      'slip': 'So close! Check each place again.'
    }[tag] || '';
  }

  /* ---------- pictures (nodes built when shown; the checker never calls them) ---------- */
  function html(h, wide) { return { node: function () { var d = document.createElement('div'); d.className = 'g4pv-fig'; d.style.cssText = 'width:100%;max-width:' + (wide || 560) + 'px;margin:0 auto;background:#fff;border:2px solid #E2DED3;border-radius:14px;padding:6px;box-sizing:border-box;overflow:hidden'; d.innerHTML = h; return d; } }; }
  // model on request: the picture sits behind a button; the worked answer (explain.fig) shows it at once
  function reveal(q, h, label) {
    q.fig = { node: function () { var box = document.createElement('div'), pic = html(h).node(), b = document.createElement('button'); box.style.cssText = 'width:100%;text-align:center'; b.type = 'button'; b.className = 'g23-toolbtn'; b.textContent = '👀 ' + (label || 'Show me a picture'); b.onclick = function () { b.remove(); box.appendChild(pic); }; box.appendChild(b); return box; } };
    q.explain.fig = html(h);
    return q;
  }
  function show(q, h) { q.fig = html(h); q.explain.fig = html(h); return q; }
  function words2(t) { return '<p style="text-align:center;font-size:28px;font-weight:900;margin:4px 0">' + t + '</p>'; }
  function chart(nums, o) {
    o = o || {};
    var k = o.k || Math.max.apply(null, nums.map(len)), pl = placesN(k), th = pl.filter(function (p) { return VAL[p] >= 1000; }), on = pl.filter(function (p) { return VAL[p] < 1000; }), cell = 'padding:2px 3px;text-align:center;min-width:30px';
    var out = '<table role="img" aria-label="A place-value chart" style="margin:0 auto;border-collapse:collapse;background:#fff;border:2px solid #D9D3C3;font-weight:900">';
    out += '<tr>' + (o.labels ? '<td></td>' : '') + (th.length ? '<th colspan="' + th.length + '" style="font-size:12px;color:#fff;background:#5B4A7A;padding:2px">Thousands</th>' : '') + '<th colspan="' + on.length + '" style="font-size:12px;color:#fff;background:#4A6378;padding:2px;border-left:3px solid #fff">Ones</th></tr>';
    out += '<tr>' + (o.labels ? '<td></td>' : '') + pl.map(function (p) { return '<th style="' + cell + ';font-size:11px;color:' + COL[p] + ';border-bottom:2px solid #D9D3C3;' + (p === 'h' ? 'border-left:3px solid #D9D3C3;' : '') + (o.hi === p ? 'background:#FCEFD3' : '') + '">' + fmt(VAL[p]) + '</th>'; }).join('') + '</tr>';
    if (o.arrows) out += '<tr>' + (o.labels ? '<td></td>' : '') + pl.map(function (p, i) { return '<td style="font-size:10px;color:#6B7280;padding:0 2px;' + (p === 'h' ? 'border-left:3px solid #D9D3C3;' : '') + '">' + (i > 0 ? '←×10' : '') + '</td>'; }).join('') + '</tr>';
    nums.forEach(function (n, r) {
      var s = String(n), pad = k - s.length;
      out += '<tr>' + (o.labels ? '<td style="font-size:14px;padding:0 5px;color:#6B7280">' + o.labels[r] + '</td>' : '') + pl.map(function (p, i) { var d = i < pad ? '' : s[i - pad]; return '<td style="' + cell + ';font-size:28px;color:' + COL[p] + ';border-top:1px solid #D9D3C3;' + (p === 'h' ? 'border-left:3px solid #D9D3C3;' : '') + (o.hi === p ? 'background:#FCEFD3' : '') + '">' + d + '</td>'; }).join('') + '</tr>';
    });
    if (o.values) { var n0 = nums[0]; out += '<tr>' + (o.labels ? '<td></td>' : '') + pl.map(function (p) { var on2 = len(n0) >= 6 - P.indexOf(p); return '<td style="' + cell + ';font-size:10px;color:#6B7280;border-top:1px dashed #D9D3C3;' + (p === 'h' ? 'border-left:3px solid #D9D3C3;' : '') + (o.hi === p ? 'background:#FCEFD3;color:#22313F' : '') + '">' + (on2 ? fmt(digit(n0, p) * VAL[p]) : '') + '</td>'; }).join('') + '</tr>'; }
    return out + '</table>';
  }
  function disk(p) { var t = fmt(VAL[p]), f = t.length >= 7 ? 9 : t.length >= 5 ? 10 : 13; return '<span style="display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:50%;background:' + COL[p] + ';color:#fff;font-size:' + f + 'px;font-weight:900;border:2px solid rgba(0,0,0,.25);box-sizing:border-box;margin:1px">' + t + '</span>'; }
  function disks(cols, o) {
    o = o || {};
    var out = '<div role="img" aria-label="Place-value disks" style="display:flex;justify-content:center;gap:4px;align-items:stretch">';
    cols.forEach(function (c, i) {
      var p = c[0], n = c[1];
      if (i > 0) out += '<div style="align-self:center;font-size:12px;font-weight:900;color:#6B7280">←<br>×10</div>';
      out += '<div style="background:#fff;border:2px solid #D9D3C3;border-radius:12px;padding:3px;min-width:84px;flex:0 1 auto;text-align:center"><div style="font-size:12px;font-weight:900;color:' + COL[p] + '">' + NAME[p].charAt(0).toUpperCase() + NAME[p].slice(1) + '</div>' +
        '<div style="display:flex;flex-wrap:wrap;justify-content:center;max-width:' + (n > 6 ? 196 : 80) + 'px;margin:2px auto;' + (o.trade === p ? 'outline:3px dashed #C0392B;outline-offset:1px;border-radius:10px' : '') + '">' + new Array(n + 1).join(disk(p)) + '</div>' +
        (o.cap && o.cap[p] ? '<div style="font-size:13px;font-weight:900">' + o.cap[p] + '</div>' : '') + '</div>';
    });
    return out + '</div>';
  }
  // the zooming line: levels = [{ lo, hi, mark, half, zoom: [a, b], labels: 'all' }]; o.hideMark: a dot with no number
  function zoom(levels, o) {
    o = o || {};
    var H = 26 + levels.length * 92, X0 = 46, W = 508, s = '<svg viewBox="0 0 600 ' + H + '" role="img" aria-label="A number line" style="width:100%;display:block">';
    levels.forEach(function (L, i) {
      var y = 44 + i * 92, X = function (v) { return X0 + (v - L.lo) / (L.hi - L.lo) * W; }, st = (L.hi - L.lo) / 10;
      s += '<line x1="' + (X0 - 12) + '" y1="' + y + '" x2="' + (X0 + W + 12) + '" y2="' + y + '" stroke="#22313F" stroke-width="3"/>';
      for (var j = 0; j <= 10; j++) { var v = L.lo + j * st, x = X(v), end = j === 0 || j === 10; s += '<line x1="' + x + '" y1="' + (y - (end ? 12 : 8)) + '" x2="' + x + '" y2="' + (y + (end ? 12 : 8)) + '" stroke="#22313F" stroke-width="2"/>'; if (end || L.labels === 'all') s += '<text x="' + x + '" y="' + (y + 30) + '" text-anchor="middle" font-size="' + (end ? 18 : 12) + '" font-weight="900" fill="#22313F">' + (end && L.hideEnds ? '?' : fmt(v)) + '</text>'; }
      if (L.half) { var hx = X((L.lo + L.hi) / 2); s += '<line x1="' + hx + '" y1="' + (y - 24) + '" x2="' + hx + '" y2="' + y + '" stroke="#B86E00" stroke-width="3"/><path d="M' + hx + ' ' + (y - 24) + ' l16 5 l-16 5 z" fill="#B86E00"/>' + (L.labels === 'all' || L.hideEnds ? '' : '<text x="' + hx + '" y="' + (y + 30) + '" text-anchor="middle" font-size="14" font-weight="900" fill="#B86E00">' + fmt((L.lo + L.hi) / 2) + '</text>'); }
      if (L.mark != null) { var mx = X(L.mark); s += '<circle cx="' + mx + '" cy="' + y + '" r="8" fill="#C0392B"/>' + (o.hideMark ? '' : '<text x="' + mx + '" y="' + (y - 16) + '" text-anchor="middle" font-size="17" font-weight="900" fill="#C0392B">' + fmt(L.mark) + '</text>'); }
      if (L.zoom && levels[i + 1]) { var a = X(L.zoom[0]), b = X(L.zoom[1]); s += '<rect x="' + a + '" y="' + (y - 7) + '" width="' + (b - a) + '" height="14" fill="#F4D03F" opacity=".55"/><line x1="' + a + '" y1="' + (y + 36) + '" x2="' + X0 + '" y2="' + (y + 78) + '" stroke="#9AA6B5" stroke-width="2" stroke-dasharray="6 4"/><line x1="' + b + '" y1="' + (y + 36) + '" x2="' + (X0 + W) + '" y2="' + (y + 78) + '" stroke="#9AA6B5" stroke-width="2" stroke-dasharray="6 4"/>'; }
    });
    return s + '</svg>';
  }
  // the column method; o: { marks: { place: text }, cross: [places], ans, left (lined up from the left) }
  function col(a, b, op, o) {
    o = o || {};
    var k = Math.max(len(a), len(b), o.ans != null ? String(o.ans).length : 0), pl = placesN(k);
    function row(n, left) { var s = String(n), out = {}; pl.forEach(function (p, i) { var j = left ? i : i - (k - s.length); out[p] = j >= 0 && j < s.length ? s[j] : ''; }); return out; }
    var A = row(a), B = row(b, o.left), Rr = o.ans != null ? row(o.ans) : {};
    function c(txt, p, extra) { return '<span style="text-align:center;' + (extra || '') + '">' + txt + '</span>'; }
    var g = c('', null) + pl.map(function (p) { return c(AB[p], p, 'font-size:12px;color:' + COL[p]); }).join('') +
      c('', null) + pl.map(function (p) { return c((o.marks && o.marks[p]) || '&nbsp;', p, 'font-size:17px;color:#C0392B'); }).join('') +
      c('', null) + pl.map(function (p) { return c(A[p], p, o.cross && o.cross.indexOf(p) >= 0 ? 'text-decoration:line-through;text-decoration-color:#C0392B;color:#9AA6B5' : ''); }).join('') +
      c(op === '-' ? '−' : '+', null) + pl.map(function (p) { return c(B[p], p); }).join('') + '<span style="grid-column:1/-1;border-top:4px solid #22313F;height:0"></span>' +
      c('', null) + pl.map(function (p) { return c(Rr[p] || '&nbsp;', p, 'color:#2E7D4F'); }).join('');
    return '<div role="img" aria-label="A calculation in columns" style="display:flex;justify-content:center"><div style="display:inline-grid;grid-template-columns:24px repeat(' + k + ',34px);font-size:30px;font-weight:900;line-height:1.1;padding:2px 8px">' + g + '</div></div>';
  }
  function carries(a, b) { var k = Math.max(len(a), len(b)) + 1, x = digs(a, k), y = digs(b, k), c = 0, out = {}, pl = placesN(k); for (var i = k - 1; i >= 0; i--) { var s = x[i] + y[i] + c; c = s > 9 ? 1 : 0; if (c && i > 0) out[pl[i - 1]] = '1'; } return out; }
  function breaks(a, b) { var k = len(a), x = digs(a, k), y = digs(b, k), pl = placesN(k), now = x.slice(), out = { marks: {}, cross: [] }; for (var i = k - 1; i >= 0; i--) { if (now[i] < y[i]) { var j = i - 1; while (now[j] === 0) j--; now[j]--; for (var m = j + 1; m < i; m++) now[m] = 9; now[i] += 10; } } pl.forEach(function (p, i) { if (now[i] !== x[i]) { out.marks[p] = String(now[i]); out.cross.push(p); } }); return out; }

  /* ---------- question builders ---------- */
  function choiceQ(q, opts, R) { // opts: [{ t, ok, tag }]; R shuffles
    var sh = R ? shuffle(opts, R) : opts;
    q.input = 'choice'; q.choices = sh.map(function (o) { return o.t; }); q.ans = sh.map(function (o) { return !!o.ok; }).indexOf(true); q.tools = [];
    q.check = function (i) { return i === q.ans; };
    q.detect = function (i) { return i === q.ans ? null : sh[i].tag || 'slip'; };
    return q;
  }
  function uniq(opts, n) { var seen = {}, out = []; opts.forEach(function (o) { if (!seen[o.t] && out.length < (n || 4)) { seen[o.t] = 1; out.push(o); } }); return out; }
  // the value of a digit: choices value / face / a place off
  function valueQ(n, p, R, o) {
    o = o || {};
    var d = digit(n, p), v = d * VAL[p], q = { key: 'val' + n + p, kind: o.kind || 'value', level: o.level || 1, n: n, p: p, tools: [] };
    q.text = o.text || 'What is the ' + d + ' in ' + fmt(n) + ' worth?'; q.say = q.text;
    q.explain = { steps: ['The ' + d + ' is in the ' + NAME[p] + ' place.', 'Each ' + ONE[p] + ' is worth ' + fmt(VAL[p]) + '.', cnt(d, p) + ' = ' + fmt(v) + '.'] };
    choiceQ(q, uniq([{ t: fmt(v), ok: true }, { t: String(d), tag: 'face-value' }, { t: fmt(v * 10), tag: 'not-ten-times' }, { t: fmt(v / 10), tag: 'not-ten-times' }].filter(function (x) { return x.t.indexOf('.') < 0 && (x.ok || x.t !== fmt(v)); }), 4), R);
    q.tip = function (tag) { return tip(tag, { d: d, p: p }); };
    return q;
  }
  // a digit underlined in a number (HTML)
  function mark(n, p) { var s = String(n), i = s.length - 1 - (5 - P.indexOf(p)), out = ''; for (var j = 0; j < s.length; j++) { if (j && (s.length - j) % 3 === 0) out += ','; out += j === i ? '<u style="text-decoration-thickness:4px;color:#C0392B">' + s[j] + '</u>' : s[j]; } return out; }
  // numbers a student might write for n by dropping or moving a zero (each tagged zero-placeholder)
  function zeroLures(n) {
    var s = String(n), out = [];
    for (var i = 1; i < s.length; i++) if (s[i] === '0') out.push(+(s.slice(0, i) + s.slice(i + 1)));
    out.push(+s.replace(/0/g, ''));
    for (var j = 1; j < s.length; j++) if (s[j] === '0') out.push(+(s.slice(0, j) + '0' + s.slice(j)));
    var th = Math.floor(n / 1000), r = n % 1000; if (th && r && r < 100) out.push(th * 1000 + (r < 10 ? r * 100 : r * 10));
    return out.filter(function (x, k, a) { return x !== n && x > 0 && x < 1000000 && a.indexOf(x) === k; });
  }
  function expand(n) { return P.filter(function (p) { return digit(n, p) && len(n) >= 6 - P.indexOf(p); }).map(function (p) { return fmt(digit(n, p) * VAL[p]); }).join(' + '); }
  function faceExpand(n) { return String(n).split('').filter(function (d) { return d !== '0'; }).join(' + '); }
  // compare a ? b with > < =
  var SYM = ['>', '<', '='];
  function symAns(a, b) { return a === b ? 2 : a > b ? 0 : 1; }
  function cmpWhy(a, b) {
    var r = SYM[symAns(a, b)];
    if (len(a) !== len(b)) return [fmt(a) + ' has ' + len(a) + ' digits and ' + fmt(b) + ' has ' + len(b) + '.', 'Lined up from the right, the longer number has a digit in a bigger place.', 'So ' + fmt(a) + ' ' + r + ' ' + fmt(b) + '.'];
    var s = String(a), t = String(b), i = 0; while (i < s.length && s[i] === t[i]) i++;
    if (i === s.length) return ['Every digit is the same.', 'So ' + fmt(a) + ' = ' + fmt(b) + '.'];
    var p = P[6 - s.length + i];
    return ['Line them up and start at the biggest place.', (i ? 'The ' + P.slice(6 - s.length, 6 - s.length + i).map(function (x) { return NAME[x]; }).join(' and the ') + ' are the same. ' : '') + 'In the ' + NAME[p] + ': ' + s[i] + ' and ' + t[i] + '.', 'So ' + fmt(a) + ' ' + r + ' ' + fmt(b) + '.'];
  }
  function cmpQ(a, b, o) {
    o = o || {};
    var q = { key: o.key || fmt(a) + '?' + fmt(b), kind: o.kind || 'compare', level: o.level || 1, a: a, b: b, input: 'choice', choices: SYM.slice(), ans: symAns(a, b), tools: [] };
    q.text = o.text || 'Compare ' + fmt(a) + ' and ' + fmt(b) + '. Choose >, < or =.'; q.say = q.text.replace('Choose >, < or =.', 'Choose greater than, less than or equal.');
    q.check = function (i) { return i === q.ans; };
    q.detect = function (i) { return i === q.ans ? null : cmpTag(a, b, i === 2 ? null : i === 0 ? a : b); };
    q.tip = function (tag) { return tip(tag); };
    q.explain = { steps: cmpWhy(a, b) };
    return q;
  }
  // a pair that tempts a misconception: 'length' (fewer digits, bigger first digit), 'mid' (same length, differs in a middle place), 'big' (same length, smaller number has the big digits)
  function cmpPair(kind, R) {
    var a, b, k;
    if (kind === 'length') { k = ri(5, 6, R); a = num(k - 1, R); b = num(k, R); var fa = ri(6, 9, R), fb = ri(1, fa - 1, R); a = +(String(fa) + String(a).slice(1)); b = +(String(fb) + String(b).slice(1)); }
    else if (kind === 'big') { k = ri(5, 6, R); var lead = ri(2, 8, R); a = +(String(lead) + '9' + String(num(k - 2, R)).replace(/[0-8]/g, function () { return String(ri(6, 9, R)); })); b = +(String(lead + 1) + '0' + String(num(k - 2, R)).replace(/\d/g, function () { return String(ri(0, 3, R)); })); }
    else { k = ri(5, 6, R); a = num(k, R, 0.15); var s = String(a).split(''), i = ri(1, k - 2, R), nd = (+s[i] + ri(1, 8, R)) % 10; s[i] = String(nd); b = +s.join(''); }
    return R() < 0.5 ? [a, b] : [b, a];
  }
  // round n to u: choices built from the tags; a fresh option list
  function roundQ(n, u, R, o) {
    o = o || {};
    var A = rnd(n, u), L = low(n, u), H = L + u, q = { key: 'r' + n + '/' + u, kind: o.kind || 'round', level: o.level || 1, n: n, u: u, tools: [] };
    q.text = o.text || 'Round ' + fmt(n) + ' to the nearest ' + UNAME[u] + '.'; q.say = q.text;
    var opts = [{ t: fmt(A), ok: true }];
    [L === A ? H : L, ownDigitRule(n, u), lastDigitRule(n, u), u >= 100 ? rnd(n, u / 10) : -1, u < 100000 ? rnd(n, u * 10) : -1].forEach(function (v) { if (v > 0 && v !== A) { var t = roundTag(n, u, v); if (t && t !== 'slip') opts.push({ t: fmt(v), tag: t }); } });
    if (uniq(opts).length < 3) opts.push({ t: fmt(L === A ? H : L), tag: roundTag(n, u, L === A ? H : L) || 'slip' });
    if (uniq(opts).length < 3) opts.push({ t: fmt(A + u), tag: 'slip' });
    choiceQ(q, uniq(opts, 4), R);
    q.tip = function (tag) { return tip(tag, { u: u }); };
    q.explain = { steps: [fmt(n) + ' is between ' + fmt(L) + ' and ' + fmt(H) + '.', 'Halfway is ' + fmt(L + u / 2) + '. ' + fmt(n) + (n === L + u / 2 ? ' is exactly halfway, and halfway rounds up.' : n > L + u / 2 ? ' is above halfway.' : ' is below halfway.'), 'So ' + fmt(n) + ' rounds to ' + fmt(A) + '.'] };
    q.zoomFig = zoom([{ lo: L, hi: H, mark: n, half: true }]);
    return q;
  }
  // a number to round to u that is not already a multiple of u; halfway now and then
  function roundNum(u, R, half) {
    var k = Math.max(len(u) + 1, ri(4, 6, R)); if (u === 100000) k = 6;
    var n = num(k, R, 0.1); if (n % u === 0) n += ri(1, u - 1, R);
    if (half) n = low(n, u) + u / 2;
    if (n >= 1000000) n = 999999 - (999999 % u) + (half ? u / 2 - u : 0);
    return n;
  }
  // column addition and subtraction (dial when the answer has at most 5 digits)
  function addQ(a, b, o) {
    o = o || {};
    var s = a + b, q = { key: 'a' + a + '+' + b, kind: o.kind || 'add', level: o.level || 1, a: a, b: b, ans: s, op: '+', tools: [] };
    q.text = o.text || 'Add with the column method.'; q.say = o.say || q.text + ' ' + fmt(a) + ' + ' + fmt(b) + '.';
    q.eq = [fmt(a), '+', fmt(b), '=', '?']; q.showEq = !!o.eq;
    q.check = function (v) { return v === s; };
    q.detect = function (v) { return addTag(a, b, v); };
    q.tip = function (tag) { return tip(tag, { op: '+' }); };
    var c = carries(a, b), tr = Object.keys(c).length;
    q.explain = { steps: ['Line up the places from the right.', tr ? 'Add each place from the ones. Each time a place makes 10 or more, trade 10 for 1 in the next place (' + tr + (tr === 1 ? ' trade' : ' trades') + ').' : 'Add each place from the ones: no trades this time.', fmt(a) + ' + ' + fmt(b) + ' = ' + fmt(s) + '.'] };
    if (len(s) <= 5) dial(q); else q.places = null;
    return q;
  }
  function subQ(a, b, o) {
    o = o || {};
    var d = a - b, q = { key: 's' + a + '-' + b, kind: o.kind || 'sub', level: o.level || 1, a: a, b: b, ans: d, op: '-', tools: [] };
    q.text = o.text || 'Subtract with the column method.'; q.say = o.say || q.text + ' ' + fmt(a) + ' − ' + fmt(b) + '.';
    q.eq = [fmt(a), '−', fmt(b), '=', '?']; q.showEq = !!o.eq;
    q.check = function (v) { return v === d; };
    q.detect = function (v) { return subTag(a, b, v); };
    q.tip = function (tag) { return tip(tag, { op: '-' }); };
    var z = zeroBorrow(a, b), nb = nBreaks(a, b);
    q.explain = { steps: ['Line up the places from the right.', z ? 'Where a place is too small and the next place is 0, go left to the first place with something to break, and break it down one place at a time.' : nb ? 'Where the top digit is too small, break 1 from the next place into 10.' : 'Subtract each place: no breaks this time.', fmt(a) + ' − ' + fmt(b) + ' = ' + fmt(d) + '.'] };
    if (len(d) <= 5) dial(q);
    return q;
  }
  // a 6-digit sum or difference answered by choosing (the dial stops at 5 places)
  function opChoice(q, R) {
    var a = q.a, b = q.b, opts = [{ t: fmt(q.ans), ok: true }];
    if (q.op === '+') { opts.push({ t: fmt(noCarrySum(a, b)), tag: 'carry-not-added' }); opts.push({ t: fmt(q.ans - 10), tag: 'carry-not-added' }); opts.push({ t: fmt(q.ans + 1000), tag: 'slip' }); }
    else { var z = zeroBorrow(a, b); opts.push({ t: fmt(sfl(a, b)), tag: z ? 'across-zero' : 'smaller-from-larger' }); opts.push({ t: fmt(noReduce(a, b)), tag: z ? 'across-zero' : 'carry-not-added' }); opts.push({ t: fmt(q.ans + 1000), tag: 'slip' }); }
    opts = uniq(opts.filter(function (x, i) { return i === 0 || x.t !== fmt(q.ans); }), 4);
    return choiceQ(q, opts, R);
  }
  function addPair(k, trades, R, lens) { // two numbers of k digits (or lens [k1, k2]) with about this many trades
    for (var g = 0; g < 200; g++) { var a = num(lens ? lens[0] : k, R, 0.1), b = num(lens ? lens[1] : k, R, 0.1); if (a + b < 1000000 && (trades == null || nTrades(a, b) === trades || (trades >= 3 && nTrades(a, b) >= 3)) && noCarrySum(a, b) !== a + b) return [a, b]; }
    return [27486, 15739];
  }
  function subPair(k, kind, R) { // kind: 'one' (one break), 'two', 'zero' (across zeros)
    for (var g = 0; g < 300; g++) {
      var a, b;
      if (kind === 'zero') { var lead = ri(2, 9, R), zs = ri(1, Math.min(3, k - 2), R), tail = num(k - 1 - zs, R); a = +(String(lead) + new Array(zs + 1).join('0') + String(tail).replace(/^\d/, function (x) { return String(Math.min(+x, 4)); })); b = num(k - 1, R) + (R() < 0.4 ? num(1, R) * Math.pow(10, k - 1) : 0); if (b >= a) continue; }
      else { a = num(k, R); b = num(R() < 0.3 ? k - 1 : k, R); if (b >= a) { var t = a; a = b; b = t; } }
      if (a === b || a - b < 100) continue;
      var z = zeroBorrow(a, b), nb = nBreaks(a, b);
      if (kind === 'zero' ? z : !z && (kind === 'one' ? nb === 1 : nb >= 2)) if (sfl(a, b) !== a - b && noReduce(a, b) !== a - b) return [a, b];
    }
    return kind === 'zero' ? [5003, 1467] : [52341, 18567];
  }

  /* ---------- whiteboard ink (600 × 340 board) ---------- */
  function T(x, y, txt, cls, anchor, style) { var o = { t: 'text', x: x, y: y, 'text-anchor': anchor || 'middle', cls: cls == null ? '' : cls, txt: String(txt) }; if (style) o.style = style; return o; }
  function ring(x, y, w, h) { return { t: 'rect', x: x, y: y, width: w, height: h, rx: 14, cls: 'ring' }; }
  function cross(x1, y1, x2, y2) { return { t: 'line', x1: x1, y1: y1, x2: x2, y2: y2, cls: 'cross' }; }
  function flat(a) { return [].concat.apply([], a); }
  // a disk on the board: a filled circle with its worth written on it
  function bdisk(x, y, p, r) { r = r || 17; var t = fmt(VAL[p]), f = Math.min(t.length >= 7 ? 8 : t.length >= 5 ? 10 : 13, Math.floor(2 * r * 1.6 / t.length)); return [{ t: 'circle', cx: x, cy: y, r: r, style: 'fill:' + COL[p] + ';opacity:1', cls: 'disk' }, T(x, y + 3, t, 'small', 'middle', 'fill:#fff;font-size:' + f + 'px;font-family:Nunito Sans,sans-serif;font-weight:900')]; }
  // a column of n disks (2 wide) starting at x, y
  function bdisks(x, y, p, n, r) { r = r || 15; var out = []; for (var i = 0; i < n; i++) out = out.concat(bdisk(x + (i % 2) * (2 * r + 4), y + Math.floor(i / 2) * (2 * r + 4), p, r)); return out; }
  // a place-value chart on the board: places pl, numbers drawn right-aligned; returns ink and the x of each place
  function bchart(x, y, pl, nums, o) {
    o = o || {}; var w = o.w || 56, out = [], xs = {};
    pl.forEach(function (p, i) { var cx = x + i * w + w / 2; xs[p] = cx; out.push(T(cx, y, fmt(VAL[p]), 'tick', 'middle', 'font-size:' + (VAL[p] >= 100000 ? 13 : 15) + 'px;fill:' + COL[p])); });
    out.push({ t: 'line', x1: x, y1: y + 8, x2: x + pl.length * w, y2: y + 8, cls: 'axis' });
    var hi = pl.indexOf('h'); if (hi > 0) out.push({ t: 'line', x1: x + hi * w, y1: y - 18, x2: x + hi * w, y2: y + 12 + nums.length * 46, cls: 'axis' });
    nums.forEach(function (n, r) { var s = String(n), pad = pl.length - s.length; pl.forEach(function (p, i) { if (i >= pad) out.push(T(xs[p], y + 46 + r * 46, s[i - pad], o.cls || '', 'middle', 'fill:' + COL[p])); }); });
    return { ink: out, xs: xs, w: w };
  }
  // the column method on the board: returns the x of each place, and drawing helpers
  function bcol(x, y, a, b, op, k) {
    var pl = placesN(k), w = 44, xs = {}, out = [];
    pl.forEach(function (p, i) { xs[p] = x + 30 + i * w; out.push(T(xs[p], y, AB[p], 'tick', 'middle', 'font-size:16px;fill:' + COL[p])); });
    function row(n, yy) { var s = String(n), pad = k - s.length; pl.forEach(function (p, i) { if (i >= pad) out.push(T(xs[p], yy, s[i - pad])); }); }
    row(a, y + 64); row(b, y + 106); out.push(T(x + 6, y + 106, op === '-' ? '−' : '+'));
    out.push({ t: 'line', x1: x - 6, y1: y + 120, x2: x + 30 + k * w - 14, y2: y + 120, cls: 'axis' });
    return { ink: out, xs: xs, pl: pl, yMark: y + 28, yTop: y + 64, yAns: y + 160 };
  }
  // zooming number lines on the board
  function bline(x, y, w, lo, hi, o) {
    o = o || {}; var out = [{ t: 'line', x1: x - 10, y1: y, x2: x + w + 10, y2: y, cls: 'axis' }], X = function (v) { return x + (v - lo) / (hi - lo) * w; };
    for (var j = 0; j <= 10; j++) { var v = lo + j * (hi - lo) / 10, end = j === 0 || j === 10; out.push({ t: 'line', x1: X(v), y1: y - (end ? 12 : 7), x2: X(v), y2: y + (end ? 12 : 7), cls: 'axis' }); if (end) out.push(T(X(v), y + 34, fmt(v), 'tick')); }
    return { ink: out, X: X };
  }
  function dot(x, y, good) { return { t: 'circle', cx: x, cy: y, r: 8, cls: 'dotmark' + (good ? ' good' : '') }; }
  // keep every shape on the board
  function boardAudit(B) {
    var bad = '';
    B.steps.forEach(function (s) { s.ink.forEach(function (sh) { var xs = [sh.x, sh.x1, sh.x2, sh.cx].filter(function (v) { return v != null; }), ys = [sh.y, sh.y1, sh.y2, sh.cy].filter(function (v) { return v != null; }); if (sh.width != null) xs.push(sh.x + sh.width); if (sh.height != null) ys.push(sh.y + sh.height); if (xs.some(function (v) { return v < -1 || v > 601 || isNaN(v); }) || ys.some(function (v) { return v < -1 || v > 341 || isNaN(v); })) bad = 'shape off the board'; if (sh.t === 'text' && /NaN|undefined/.test(sh.txt)) bad = 'bad text ' + sh.txt; }); });
    return bad;
  }

  /* ---------- shared whiteboards ---------- */
  // 10 of a place trade for 1 of the next: n = d × VAL[p], asked in units of the place to its right
  function tenBoard(d, p) {
    var q = P[P.indexOf(p) + 1], n = d * VAL[p], steps = [];
    steps.push({ say: 'How many ' + NAME[q] + ' are in ' + fmt(n) + '? Start with disks: ' + d + ' ' + ONE[p] + ' disks.', ink: [T(300, 36, fmt(n) + ' = ? ' + NAME[q], 'lab')].concat(flat(Array.apply(null, Array(d)).map(function (_, i) { return bdisk(70 + i * 46, 90, p, 19); }))) });
    steps.push({ say: 'Trade one ' + ONE[p] + ' disk for 10 ' + ONE[q] + ' disks. It is the same 10 for 1 trade as tens and ones.', ink: [{ t: 'path', d: 'M70 112 Q70 140 90 150', cls: 'hop' }].concat(bdisks(70, 170, q, 10, 12).map(function (s) { return s; }), [T(200, 214, '1 ' + ONE[p] + ' = 10 ' + NAME[q], 'small', 'start')]) });
    steps.push({ say: 'Every one of the ' + d + ' disks makes 10. So ' + d + ' × 10 = ' + d * 10 + ' ' + NAME[q] + '.', ink: [T(300, 290, d + ' × 10 = ' + d * 10 + ' ' + NAME[q], 'good')] });
    steps.push({ say: 'Each place is worth ten times the place to its right. ' + fmt(n) + ' is ' + d + ' ' + NAME[p] + ', or ' + d * 10 + ' ' + NAME[q] + '.', ink: [ring(150, 256, 300, 50), T(300, 330, fmt(n) + ' = ' + d + ' ' + NAME[p] + ' = ' + d * 10 + ' ' + NAME[q], 'small')] });
    return steps;
  }
  // a digit's value: the chart, the values under each digit, the expanded form
  function valueBoard(n, p) {
    var pl = placesN(len(n)), C = bchart(300 - pl.length * 28, 50, pl, [n]), d = digit(n, p), steps = [];
    steps.push({ say: 'Put ' + fmt(n) + ' in a place-value chart.', ink: C.ink });
    steps.push({ say: 'Each digit is worth its place: the digit times the heading.', ink: pl.filter(function (q) { return digit(n, q); }).map(function (q) { return T(C.xs[q], 136, fmt(digit(n, q) * VAL[q]), 'tick', 'middle', 'font-size:' + (VAL[q] >= 10000 ? 13 : 16) + 'px'); }) });
    steps.push({ say: 'The ' + d + ' is in the ' + NAME[p] + ' place, so it is worth ' + fmt(d * VAL[p]) + ', not ' + d + '.', ink: [ring(C.xs[p] - 26, 70, 52, 76), T(300, 200, 'the ' + d + ' is worth ' + fmt(d * VAL[p]), 'good')] });
    steps.push({ say: 'Add all the values and you are back at the number: ' + expand(n) + ' = ' + fmt(n) + '.', ink: [T(300, 268, expand(n), 'small', 'middle', expand(n).length > 34 ? 'font-size:17px' : ''), T(300, 306, '= ' + fmt(n), 'lab')] });
    return steps;
  }
  // word form to standard form: the two periods, and zeros in the empty places
  function formsBoard(n) {
    var th = Math.floor(n / 1000), r = n % 1000, pl = placesN(6), C = bchart(132, 120, pl, [n], { w: 56 }), steps = [];
    steps.push({ say: 'Write ' + words(n) + ' as a number. Read it in two periods.', ink: [T(300, 40, words(n), 'small', 'middle', words(n).length > 44 ? 'font-size:16px' : ''), T(160, 78, 'thousands: ' + (th ? w3(th) : 'none'), 'tick', 'middle', 'font-size:15px'), T(440, 78, 'ones: ' + (r ? w3(r) : 'none'), 'tick', 'middle', 'font-size:15px')] });
    steps.push({ say: 'Each period has three places: hundreds, tens and ones. Fill the chart.', ink: C.ink });
    var zeros = pl.filter(function (p, i) { return i >= 6 - len(n) && digit(n, p) === 0; });
    steps.push({ say: zeros.length ? 'The empty places get a 0, so every digit stays in its place.' : 'Every place has a digit.', ink: zeros.map(function (p) { return ring(C.xs[p] - 22, 140, 44, 40); }) });
    steps.push({ say: 'So the number is ' + fmt(n) + '. In expanded form: ' + expand(n) + '.', ink: [T(300, 236, fmt(n), 'big good'), T(300, 290, expand(n), 'small', 'middle', expand(n).length > 34 ? 'font-size:17px' : '')] });
    return steps;
  }
  // compare: the chart lines both up; ring the deciding place
  function cmpBoard(a, b) {
    var k = Math.max(len(a), len(b)), pl = placesN(k), C = bchart(300 - k * 28, 46, pl, [a, b]), r = SYM[symAns(a, b)], steps = [];
    steps.push({ say: 'Compare ' + fmt(a) + ' and ' + fmt(b) + '. Line them up from the right in a chart.', ink: C.ink });
    var s = String(a), t = String(b), deciding;
    if (len(a) !== len(b)) { deciding = pl[0]; steps.push({ say: 'Only one number has a digit in the ' + NAME[pl[0]] + ' place, so it is greater.', ink: [ring(C.xs[pl[0]] - 26, 66, 52, 98)] }); }
    else { var i = 0; while (i < s.length && s[i] === t[i]) i++; deciding = pl[i]; steps.push({ say: (i ? 'The digits are the same up to the ' + NAME[pl[i]] + '. ' : '') + 'In the ' + NAME[pl[i]] + ': ' + s[i] + ' and ' + t[i] + '.', ink: [ring(C.xs[pl[i]] - 26, 66, 52, 98)] }); }
    steps.push({ say: 'So ' + fmt(a) + ' ' + r + ' ' + fmt(b) + '. Compare the first digits only when the places line up.', ink: [T(300, 236, fmt(a) + ' ' + r + ' ' + fmt(b), 'big good')] });
    return steps;
  }
  // the classic mistake: the first digit of numbers of different lengths
  function firstDigitBoard(a, b) { // a shorter with the bigger first digit
    var k = len(b), pl = placesN(k), C = bchart(300 - k * 28, 96, pl, [a, b]);
    return [
      { say: 'Omar says ' + fmt(a) + ' > ' + fmt(b) + ', because ' + String(a)[0] + ' > ' + String(b)[0] + '. Let’s check.', ink: [T(300, 44, fmt(a) + ' > ' + fmt(b) + ' ?', 'big')] },
      { say: 'Line them up from the right.', ink: C.ink },
      { say: fmt(b) + ' has a digit in the ' + NAME[pl[0]] + ' place. ' + fmt(a) + ' has none.', ink: [ring(C.xs[pl[0]] - 26, 116, 52, 98)] },
      { say: 'So Omar is wrong: ' + fmt(a) + ' < ' + fmt(b) + '. Places first, then digits.', ink: [cross(150, 30, 450, 60), T(300, 300, fmt(a) + ' < ' + fmt(b), 'big good')] }
    ];
  }
  // rounding on a zoomed line: the two benchmarks, halfway, the point, the answer; fade 'symbols' checks with the line afterwards
  function roundBoard(n, u, fade) {
    var L = low(n, u), H = L + u, M = L + u / 2, A = rnd(n, u), Lb = bline(70, 150, 460, L, H), steps = [], q = placeOf(u / 10);
    if (fade === 'mistake') {
      steps.push({ say: 'Faisal rounds ' + fmt(n) + ' to the nearest ' + UNAME[u] + ' and gets ' + fmt(L === A ? H : L) + '. Let’s check on the line.', ink: [T(300, 50, fmt(n) + ' → ' + fmt(L === A ? H : L) + ' ?', 'big')] });
    } else steps.push({ say: 'Round ' + fmt(n) + ' to the nearest ' + UNAME[u] + '. Which two ' + UNAME[u] + 's is it between?', ink: [T(300, 50, fmt(n), 'big')] });
    steps.push({ say: fmt(n) + ' is between ' + fmt(L) + ' and ' + fmt(H) + '. Zoom the line to that gap.', ink: Lb.ink });
    steps.push({ say: 'Halfway is ' + fmt(M) + '. Put ' + fmt(n) + ' on the line.', ink: [{ t: 'line', x1: Lb.X(M), y1: 120, x2: Lb.X(M), y2: 150, cls: 'hop back' }, T(Lb.X(M), 112, fmt(M), 'tick', 'middle', 'fill:#B86E00'), dot(Lb.X(n), 150), T(Lb.X(n), 214, fmt(n), 'small')] });
    steps.push({ say: (n === M ? 'It is exactly halfway, and halfway rounds up' : 'It is ' + (n > M ? 'above' : 'below') + ' halfway, so it is nearer ' + fmt(A)) + '. The ' + (q ? NAME[q] : 'next') + ' digit, ' + (q ? digit(n, q) : '') + ', tells the same story.', ink: [{ t: 'path', d: 'M' + Lb.X(n) + ' 140 Q' + (Lb.X(n) + Lb.X(A)) / 2 + ' 92 ' + Lb.X(A) + ' 140', cls: 'hop' }, T(300, 276, fmt(n) + ' → ' + fmt(A), 'big good')].concat(fade === 'mistake' ? [T(300, 322, (L === A ? 'not ' + fmt(H) : 'not ' + fmt(L)) + ': rounding goes to the nearer one', 'small red')] : []) });
    return steps;
  }
  // column addition with the trades read as disks
  function addBoard(a, b) {
    var k = Math.max(len(a), len(b), len(a + b)), C = bcol(40, 40, a, b, '+', k), car = carries(a, b), s = a + b, steps = [], first = null;
    steps.push({ say: 'Add ' + fmt(a) + ' + ' + fmt(b) + '. Line up the places from the right.', ink: C.ink });
    var x = digs(a, k), y = digs(b, k), c = 0;
    for (var i = k - 1; i >= 0; i--) { var t = x[i] + y[i] + c; if (t > 9 && first === null) first = { i: i, t: t, c: c }; c = t > 9 ? 1 : 0; }
    if (first) {
      var p = C.pl[first.i], up = C.pl[first.i - 1];
      steps.push({ say: 'Start at the ones and move left. In the ' + NAME[p] + ': ' + x[first.i] + ' + ' + y[first.i] + (first.c ? ' + 1' : '') + ' = ' + first.t + ' ' + NAME[p] + '. That is 10 or more: trade 10 ' + NAME[p] + ' for 1 ' + ONE[up] + '.', ink: [T(470, 70, first.t + ' ' + NAME[p] + ' =', 'small'), T(470, 104, '1 ' + ONE[up] + ' + ' + (first.t - 10), 'small'), T(C.xs[up], C.yMark, '1', 'small red'), T(C.xs[p], C.yAns, String(first.t - 10), 'good')].concat(bdisks(400, 136, p, 10, 11), [ring(390, 122, 56, 134), { t: 'path', d: 'M448 186 Q480 186 500 186', cls: 'hop' }], bdisk(520, 186, up, 18)) });
    }
    var others = C.pl.filter(function (p) { return car[p] && (!first || p !== C.pl[first.i - 1]); });
    var ss = String(s); while (ss.length < k) ss = ' ' + ss;
    steps.push({ say: 'Do the same in every place, adding any traded 1.' + (others.length ? ' There are more trades.' : ''), ink: others.map(function (p) { return T(C.xs[p], C.yMark, '1', 'small red'); }).concat(C.pl.map(function (p, i) { return T(C.xs[p], C.yAns, ss[i] === ' ' ? '' : ss[i], 'good'); }).filter(function (sh) { return sh.txt !== ''; })) });
    steps.push({ say: fmt(a) + ' + ' + fmt(b) + ' = ' + fmt(s) + '. Check: about ' + fmt(rnd(a, 1000)) + ' + ' + fmt(rnd(b, 1000)) + ' = ' + fmt(rnd(a, 1000) + rnd(b, 1000)) + '.', ink: [T(300, 290, fmt(a) + ' + ' + fmt(b) + ' = ' + fmt(s), 'lab good'), T(300, 326, '≈ ' + fmt(rnd(a, 1000)) + ' + ' + fmt(rnd(b, 1000)) + ' = ' + fmt(rnd(a, 1000) + rnd(b, 1000)), 'small')] });
    return steps;
  }
  // one break drawn with disks: 1 disk of place p becomes 10 disks of the next place
  function breakPic(p) {
    var q = P[P.indexOf(p) + 1]; if (!q) return [];
    return bdisk(410, 150, p, 18).concat([{ t: 'path', d: 'M432 150 Q450 150 466 150', cls: 'hop' }], bdisks(482, 96, q, 10, 11), [T(450, 70, '1 ' + ONE[p] + ' = 10 ' + NAME[q], 'small'), ring(472, 82, 56, 134)]);
  }
  // column subtraction with breaks; across zeros the break travels left
  function subBoard(a, b, mistake) {
    var k = len(a), C = bcol(40, 40, a, b, '-', k), br = breaks(a, b), d = a - b, steps = [], z = zeroBorrow(a, b);
    if (mistake) steps.push({ say: 'Lina says ' + fmt(a) + ' − ' + fmt(b) + ' = ' + fmt(sfl(a, b)) + '. She took the smaller digit from the larger in every place. Let’s do it properly.', ink: [T(480, 254, fmt(sfl(a, b)) + ' ?', 'lab red'), cross(415, 262, 545, 234)] }); // low on the right: the trade picture goes top right later
    steps.push({ say: 'Subtract ' + fmt(a) + ' − ' + fmt(b) + '. Line up the places from the right.', ink: C.ink });
    steps.push({ say: z ? 'The ones are too small, and the next place is 0: nothing to break there. Go left to the first place that has something, and break it down one place at a time.' : 'Where the top digit is too small, break 1 from the next place into 10. Cross it out and write the new digits.', ink: br.cross.map(function (p) { return cross(C.xs[p] - 12, C.yTop - 10, C.xs[p] + 12, C.yTop - 30); }).concat(br.cross.map(function (p) { return T(C.xs[p], C.yMark, br.marks[p], 'small red'); }), breakPic(br.cross[0])) });
    var s = String(d); while (s.length < k) s = ' ' + s;
    steps.push({ say: 'Now take away in every place.', ink: C.pl.map(function (p, i) { return T(C.xs[p], C.yAns, s[i] === ' ' ? '' : s[i], 'good'); }).filter(function (sh) { return sh.txt !== ''; }) });
    steps.push({ say: fmt(a) + ' − ' + fmt(b) + ' = ' + fmt(d) + '. Check by adding back: ' + fmt(d) + ' + ' + fmt(b) + ' = ' + fmt(a) + '.', ink: [T(300, 290, fmt(a) + ' − ' + fmt(b) + ' = ' + fmt(d), 'lab good'), T(300, 326, fmt(d) + ' + ' + fmt(b) + ' = ' + fmt(a) + ' ✓', 'small')] });
    return steps;
  }

  window.G23G4PV = { ri: ri, shuffle: shuffle, pickOne: pickOne, pick: pick, level: level, words: words, w3: w3, fmt: fmt, len: len, P: P, VAL: VAL, NAME: NAME, ONE: ONE, AB: AB, UNAME: UNAME, placeOf: placeOf, cnt: cnt, digit: digit, placesN: placesN, dial: dial, num: num, maxDigit: maxDigit,
    low: low, rnd: rnd, roundTag: roundTag, ownDigitRule: ownDigitRule, noCarrySum: noCarrySum, sfl: sfl, noReduce: noReduce, zeroBorrow: zeroBorrow, nTrades: nTrades, nBreaks: nBreaks, addTag: addTag, subTag: subTag, cmpTag: cmpTag, tip: tip,
    html: html, reveal: reveal, show: show, words2: words2, chart: chart, disks: disks, zoom: zoom, col: col, carries: carries, breaks: breaks,
    choiceQ: choiceQ, uniq: uniq, valueQ: valueQ, mark: mark, zeroLures: zeroLures, expand: expand, faceExpand: faceExpand, SYM: SYM, symAns: symAns, cmpWhy: cmpWhy, cmpQ: cmpQ, cmpPair: cmpPair, roundQ: roundQ, roundNum: roundNum, addQ: addQ, subQ: subQ, opChoice: opChoice, addPair: addPair, subPair: subPair,
    T: T, ring: ring, cross: cross, flat: flat, bdisk: bdisk, bdisks: bdisks, bchart: bchart, bcol: bcol, bline: bline, dot: dot, boardAudit: boardAudit,
    tenBoard: tenBoard, valueBoard: valueBoard, formsBoard: formsBoard, cmpBoard: cmpBoard, firstDigitBoard: firstDigitBoard, roundBoard: roundBoard, addBoard: addBoard, subBoard: subBoard };
})();
