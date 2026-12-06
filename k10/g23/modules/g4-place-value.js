/* Module: Place value to a million (g4-place-value, Grade 4, 4.NBT.1, 4.NBT.2, 4.NBT.3 and 4.NBT.4). Follows the section
   "Grade 4: Place value to a million (4.NBT.1-4)" of curriculum/k10/MANIPULATIVES-RESEARCH.md and builds on pv-compare
   (Grade 2), pv-round and as-algorithm (Grade 3).
   Representations, in this order: base-ten blocks (the G23BT trade of 10 for 1, ending at the thousand cube, where the
   blocks get too big), place-value disks (a still picture drawn here: the worth is written on the disk, so the model
   reaches a million), the place-value chart in periods with ×10 between columns, the zooming number line (a still
   picture that zooms one place at a time, and the shared vertical line g23/vline.js to round), then symbols (standard,
   word and expanded form; >, = and <; the column method read as a record of trades).
   No new tool: the research's interactions use G23BT (explore: trade up to a hundred), G23Tools.vline (round), and
   still pictures of disks, charts, lines and columns.
   The detective separates the research's tags: face-value, not-ten-times, zero-placeholder, first-digit (as in
   pv-compare), round-wrong-digit, round-place, truncates and halfway (as in pv-round), carry-not-added,
   smaller-from-larger, across-zero and left-align (as in as-algorithm), so earlier evidence reads the same way.
   Contexts: Riyadh Season visitors, the Riyadh Metro, a date farm in Al-Ahsa, the AISR library, Diriyah; a marathon in
   Nairobi, a stadium in Lima and a book fair in Toronto for transfer. All numbers are invented. Wording is our own.
   Every answer is computed from its numbers and re-derived by g23/tools/validate.js. */
(function () {
  var S = G23.S;
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function w3(n) { var h = Math.floor(n / 100), r = n % 100, out = []; if (h) out.push(NUM[h] + ' hundred'); if (r) out.push(r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : '')); return out.join(' '); }
  function words(n) { if (n === 0) return 'zero'; if (n === 1000000) return 'one million'; var th = Math.floor(n / 1000), r = n % 1000; return (th ? w3(th) + ' thousand' + (r ? ', ' : '') : '') + (r ? w3(r) : ''); }
  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function spoken(cap) {
    return cap.replace(/Diriyah/g, 'dir-EE-ya').replace(/Al-Ahsa/g, 'al-AH-sa').replace(/ > /g, ' is greater than ').replace(/ < /g, ' is less than ').replace(/≈/g, ' is about ')
      .replace(/ = \?/g, ' equals what number?').replace(/ = /g, ' equals ').replace(/ \+ /g, ' plus ').replace(/ − /g, ' minus ').replace(/×/g, ' times ').replace(/→/g, ' rounds to ')
      .replace(/\d{1,3}(?:,\d{3})+|\d+/g, function (m) { return words(+m.replace(/,/g, '')).replace(/,/g, ''); }).replace(/ {2,}/g, ' ').replace(/ ([.,?!])/g, '$1').trim();
  }
  function T(cap, sp) { var s = sp || spoken(cap); return s === cap ? S(cap) : S(cap, s); }
  function cyc(list, k) { var n = list.length, out = []; for (var i = 0; i < n; i++) out.push(list[(i - k + n * 3) % n]); return { choices: out, ans: k % n, at: function (j) { return (k + j) % n; } }; }
  function asScreen(it, extra) { delete it.group; delete it.dim; delete it.claim; for (var k in extra || {}) it[k] = extra[k]; return it; }
  function flexScr(it, say) { delete it.group; delete it.dim; delete it.claim; delete it.support; if (say) it.say = say; return it; }

  /* ---------- places ---------- */
  var P = ['ht', 'tt', 'th', 'h', 't', 'o'], VAL = { ht: 100000, tt: 10000, th: 1000, h: 100, t: 10, o: 1 };
  var NAME = { ht: 'hundred thousands', tt: 'ten thousands', th: 'thousands', h: 'hundreds', t: 'tens', o: 'ones' };
  var ONE = { ht: 'hundred thousand', tt: 'ten thousand', th: 'thousand', h: 'hundred', t: 'ten', o: 'one' };
  var AB = { ht: 'HTh', tt: 'TTh', th: 'Th', h: 'H', t: 'T', o: 'O' };
  var COL = { ht: '#2F6F73', tt: '#A8336B', th: '#6E44A0', h: '#B86E00', t: '#1F7A45', o: '#1D5FA0' };
  function digit(n, p) { return Math.floor(n / VAL[p]) % 10; }
  function len(n) { return String(n).length; }
  function placesN(k) { return P.slice(6 - Math.max(1, Math.min(6, k))); }
  // a dial for an answer of this many digits (at most 5, so it fits a phone)
  function dialFor(n) { var k = Math.max(2, len(n)); if (k > 5) throw new Error('g4-place-value: ' + n + ' needs more than 5 dials'); var pl = placesN(k), lab = {}; pl.forEach(function (p) { lab[p] = k >= 4 ? AB[p] : NAME[p].charAt(0).toUpperCase() + NAME[p].slice(1); }); return { places: pl, labels: lab }; }
  function maxDigit(n) { return Math.max.apply(null, String(n).split('').map(Number)); }
  function cmpIdx(a, b) { return a === b ? 2 : a > b ? 0 : 1; }
  var SIGNS = ['&gt;', '&lt;', '='], SAYSIGN = ['>', '<', '='];

  /* ---------- rounding, computed two ways (a mismatch stops the module loading, so validate.js fails) ---------- */
  function low(n, u) { return Math.floor(n / u) * u; }
  function rnd(n, u) { var a = Math.floor((n + u / 2) / u) * u, L = low(n, u), H = L + u, b = n - L < H - n ? L : H; if (a !== b) throw new Error('g4-place-value: rounding ' + n + ' to ' + u + ' gives ' + a + ' and ' + b); return a; }
  var UNAME = { 10: 'ten', 100: 'hundred', 1000: 'thousand', 10000: 'ten thousand', 100000: 'hundred thousand' };
  // "decide by the digit in the rounding place itself" (36,481 to the nearest thousand: the 6 says up)
  function ownDigitRule(n, u) { var L = low(n, u); return Math.floor(n / u) % 10 >= 5 ? L + u : L; }
  function lastDigitRule(n, u) { var L = low(n, u); return n % 10 >= 5 ? L + u : L; }
  function detectRound(n, u) {
    var A = rnd(n, u), L = low(n, u), H = L + u, M = L + u / 2;
    return function (v) {
      if (v == null || v === A) return [];
      if (v === L && n === M) return ['halfway'];
      if (v === ownDigitRule(n, u) && (v === L || v === H)) return ['round-wrong-digit'];
      if (v === L && A === H) return ['truncates'];
      if (v === lastDigitRule(n, u) && (v === L || v === H)) return ['round-wrong-digit'];
      if (v % u !== 0 || (u >= 100 && v === rnd(n, u / 10)) || (u < 100000 && v === rnd(n, u * 10))) return ['round-place'];
      return ['slip'];
    };
  }

  /* ---------- the column method: what a wrong answer suggests ---------- */
  function digs(n, k) { var s = String(n); while (s.length < k) s = '0' + s; return s.split('').map(Number); }
  function noCarrySum(a, b) { var k = Math.max(len(a), len(b)), x = digs(a, k), y = digs(b, k); return +x.map(function (d, i) { return (d + y[i]) % 10; }).join(''); }
  function sfl(a, b) { var k = len(a), x = digs(a, k), y = digs(b, k); return +x.map(function (d, i) { return Math.abs(d - y[i]); }).join(''); }
  function noReduce(a, b) { var k = len(a), x = digs(a, k), y = digs(b, k); return +x.map(function (d, i) { return (d - y[i] + 10) % 10; }).join(''); }
  function zeroBorrow(a, b) { var k = len(a), x = digs(a, k), y = digs(b, k), need = false; for (var i = k - 1; i >= 0; i--) { if (need && x[i] === 0) return true; need = x[i] - (need ? 1 : 0) < y[i]; } return false; }
  function detectAdd(a, b) {
    var s = a + b, nc = noCarrySum(a, b), lo = Math.min(a, b), hi = Math.max(a, b), lft = len(lo) < len(hi) ? hi + lo * Math.pow(10, len(hi) - len(lo)) : -1;
    return function (v) {
      if (v === s) return [];
      if (v === nc && nc !== s) return ['carry-not-added'];
      if (v === lft) return ['left-align'];
      return ['slip'];
    };
  }
  function detectSub(a, b) {
    var d = a - b, z = zeroBorrow(a, b), s1 = sfl(a, b), nr = noReduce(a, b);
    return function (v) {
      if (v === d) return [];
      if (v === s1 && s1 !== d) return [z ? 'across-zero' : 'smaller-from-larger'];
      if (v === nr && nr !== d) return [z ? 'across-zero' : 'carry-not-added'];
      if (z && [90, 900, 9000, 990, 9900].indexOf(Math.abs(v - d)) >= 0) return ['across-zero'];
      return ['slip'];
    };
  }
  function detectCmp(a, b) {
    return function (i) {
      if (i === cmpIdx(a, b)) return [];
      if (i === 2 || a === b) return ['slip'];
      var big = i === 0 ? a : b, small = i === 0 ? b : a;
      if (len(big) < len(small) && String(big)[0] > String(small)[0]) return ['first-digit'];
      if (maxDigit(big) > maxDigit(small)) return ['face-value'];
      return ['slip'];
    };
  }

  /* ---------- pictures (strings, so the validator can load them without a DOM) ---------- */
  function words2(t) { return '<p class="pv-words">' + t + '</p>'; }
  function shop(items) { return '<div class="pv-shop">' + items.map(function (x) { return '<div><span class="pv-ico">' + x[0] + '</span><b>' + x[1] + '</b>' + (x[2] ? '<small>' + x[2] + '</small>' : '') + '</div>'; }).join('') + '</div>'; }
  function cards(nums) { return '<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">' + nums.map(function (n) { return '<span style="background:#fff;border:3px solid var(--nav);border-radius:14px;padding:6px 14px;font-size:34px;font-weight:900">' + fmt(n) + '</span>'; }).join('') + '</div>'; }
  function box(a, b) { return words2(fmt(a) + ' <span style="display:inline-block;width:48px;height:44px;vertical-align:middle;border:3px dashed var(--accent-d);border-radius:10px;background:#FFF3D6"></span> ' + fmt(b)); }
  // the place-value chart in two periods; o: { k (columns), hi (place), values (a row of each digit's value), labels, arrows (×10 between columns), blank (a place shown as ▢) }
  function chart(nums, o) {
    o = o || {};
    var k = o.k || Math.max.apply(null, nums.map(len)), pl = placesN(k), th = pl.filter(function (p) { return VAL[p] >= 1000; }), on = pl.filter(function (p) { return VAL[p] < 1000; });
    var cell = 'padding:2px 4px;text-align:center;min-width:34px';
    var out = '<table role="img" aria-label="A place-value chart" style="margin:0 auto;border-collapse:collapse;background:#fff;border:2px solid var(--line);font-weight:900">';
    out += '<tr>' + (o.labels ? '<td></td>' : '') + (th.length ? '<th colspan="' + th.length + '" style="font-size:13px;color:#fff;background:#5B4A7A;padding:2px">Thousands</th>' : '') + '<th colspan="' + on.length + '" style="font-size:13px;color:#fff;background:#4A6378;padding:2px;border-left:3px solid #fff">Ones</th></tr>';
    out += '<tr>' + (o.labels ? '<td></td>' : '') + pl.map(function (p) { return '<th style="' + cell + ';font-size:12px;color:' + COL[p] + ';border-bottom:2px solid var(--line);' + (p === 'h' ? 'border-left:3px solid var(--line);' : '') + (o.hi === p ? 'background:#FCEFD3' : '') + '">' + fmt(VAL[p]) + '</th>'; }).join('') + '</tr>';
    if (o.arrows) out += '<tr>' + (o.labels ? '<td></td>' : '') + pl.map(function (p, i) { return '<td style="font-size:11px;color:var(--muted);text-align:left;padding:0 2px;' + (p === 'h' ? 'border-left:3px solid var(--line);' : '') + '">' + (i < pl.length - 1 ? '' : '') + (i > 0 ? '←×10' : '') + '</td>'; }).join('') + '</tr>';
    nums.forEach(function (n, r) {
      var s = String(n), pad = k - s.length;
      out += '<tr>' + (o.labels ? '<td style="font-size:15px;padding:0 6px;color:var(--muted)">' + o.labels[r] + '</td>' : '') + pl.map(function (p, i) { var d = i < pad ? '' : s[i - pad]; if (o.blank === p) d = '▢'; return '<td style="' + cell + ';font-size:30px;color:' + COL[p] + ';border-top:1px solid var(--line);' + (p === 'h' ? 'border-left:3px solid var(--line);' : '') + (o.hi === p ? 'background:#FCEFD3' : '') + '">' + d + '</td>'; }).join('') + '</tr>';
    });
    if (o.values) { var n0 = nums[0]; out += '<tr>' + (o.labels ? '<td></td>' : '') + pl.map(function (p) { var d = digit(n0, p), on2 = len(n0) >= 6 - P.indexOf(p); return '<td style="' + cell + ';font-size:11px;color:var(--muted);border-top:1px dashed var(--line);' + (p === 'h' ? 'border-left:3px solid var(--line);' : '') + (o.hi === p ? 'background:#FCEFD3;color:var(--ink)' : '') + '">' + (on2 ? fmt(d * VAL[p]) : '') + '</td>'; }).join('') + '</tr>'; }
    return out + '</table>';
  }
  // place-value disks on a mat: cols = [[place, count], ...] from left to right; o: { trade: place (ring the 10 disks there and show the 1 they make), cap: { place: text } }
  function disk(p) { var t = fmt(VAL[p]), f = t.length >= 7 ? 9 : t.length >= 5 ? 10 : 13; return '<span style="display:inline-flex;align-items:center;justify-content:center;width:38px;height:38px;border-radius:50%;background:' + COL[p] + ';color:#fff;font-size:' + f + 'px;font-weight:900;border:2px solid rgba(0,0,0,.25);box-sizing:border-box;margin:1px">' + t + '</span>'; }
  function disks(cols, o) {
    o = o || {};
    var out = '<div role="img" aria-label="Place-value disks on a mat" style="display:flex;justify-content:center;gap:4px;align-items:stretch">';
    cols.forEach(function (c, i) {
      var p = c[0], n = c[1], ring = o.trade === p;
      if (i > 0) out += '<div style="align-self:center;font-size:12px;font-weight:900;color:var(--muted);writing-mode:horizontal-tb">←<br>×10</div>';
      out += '<div style="background:#fff;border:2px solid var(--line);border-radius:12px;padding:4px;min-width:88px;flex:0 1 auto;text-align:center"><div style="font-size:13px;font-weight:900;color:' + COL[p] + '">' + NAME[p].charAt(0).toUpperCase() + NAME[p].slice(1) + '</div>' +
        '<div style="display:flex;flex-wrap:wrap;justify-content:center;max-width:' + (n > 6 ? 204 : 84) + 'px;margin:2px auto;' + (ring ? 'outline:3px dashed var(--red);outline-offset:1px;border-radius:10px' : '') + '">' + new Array(n + 1).join(disk(p)) + '</div>' +
        (o.cap && o.cap[p] ? '<div style="font-size:14px;font-weight:900">' + o.cap[p] + '</div>' : '') + '</div>';
    });
    return out + '</div>';
  }
  // blocks get too big: cube, rod, flat, thousand cube, then a dashed beam of ten thousand that cannot be drawn
  function tooBig() {
    var s = '<svg viewBox="0 0 400 230" role="img" aria-label="Base-ten blocks grow too big after the thousand cube" style="width:100%;max-width:520px;display:block;margin:0 auto">';
    s += '<rect x="30" y="80" width="10" height="10" fill="#6C9BC6" stroke="#22313F" stroke-width="2"/><text x="35" y="112" text-anchor="middle" font-size="15" font-weight="900">1</text>';
    s += '<rect x="80" y="40" width="10" height="50" fill="#6C9BC6" stroke="#22313F" stroke-width="2"/><text x="85" y="112" text-anchor="middle" font-size="15" font-weight="900">10</text>';
    s += '<rect x="130" y="40" width="50" height="50" fill="#6C9BC6" stroke="#22313F" stroke-width="2"/><text x="155" y="112" text-anchor="middle" font-size="15" font-weight="900">100</text>';
    s += '<path d="M230 40 h50 v50 h-50 z M230 40 l16 -16 h50 l-16 16 z M280 90 l16 -16 v-50 l-16 16 z" fill="#6C9BC6" stroke="#22313F" stroke-width="2"/><text x="262" y="112" text-anchor="middle" font-size="15" font-weight="900">1,000</text>';
    for (var i = 0; i < 10; i++) s += '<path d="M' + (20 + i * 36) + ' 146 h32 v32 h-32 z M' + (20 + i * 36) + ' 146 l10 -10 h32 l-10 10 z" fill="none" stroke="#C0392B" stroke-width="2" stroke-dasharray="5 4"/>';
    s += '<text x="200" y="202" text-anchor="middle" font-size="16" font-weight="900" fill="#C0392B">10,000: a beam of 10 big cubes</text><text x="200" y="224" text-anchor="middle" font-size="14" font-weight="900" fill="#C0392B">100,000: a slab of 10 beams. Too big!</text>';
    return s + '</svg>';
  }
  // the zooming number line: levels = [{ lo, hi, mark, half, zoom: [a, b] (the part the next line opens up), labels: 'all' }]
  function zoom(levels, o) {
    o = o || {};
    var H = 30 + levels.length * 92, X0 = 40, W = 520, s = '<svg viewBox="0 0 600 ' + H + '" role="img" aria-label="A number line that zooms in" style="width:100%;max-width:560px;display:block;margin:0 auto;background:#fff;border:2px solid var(--line);border-radius:14px">';
    levels.forEach(function (L, i) {
      var y = 46 + i * 92, X = function (v) { return X0 + (v - L.lo) / (L.hi - L.lo) * W; }, st = (L.hi - L.lo) / 10;
      s += '<line x1="' + (X0 - 12) + '" y1="' + y + '" x2="' + (X0 + W + 12) + '" y2="' + y + '" stroke="#22313F" stroke-width="3"/>';
      for (var j = 0; j <= 10; j++) { var v = L.lo + j * st, x = X(v), end = j === 0 || j === 10; s += '<line x1="' + x + '" y1="' + (y - (end ? 12 : 8)) + '" x2="' + x + '" y2="' + (y + (end ? 12 : 8)) + '" stroke="#22313F" stroke-width="2"/>'; if (end || L.labels === 'all') s += '<text x="' + x + '" y="' + (y + 30) + '" text-anchor="middle" font-size="' + (end ? 17 : 12) + '" font-weight="900" fill="#22313F">' + fmt(v) + '</text>'; }
      if (L.half) { var hx = X((L.lo + L.hi) / 2); s += '<line x1="' + hx + '" y1="' + (y - 24) + '" x2="' + hx + '" y2="' + y + '" stroke="#B86E00" stroke-width="3"/><path d="M' + hx + ' ' + (y - 24) + ' l16 5 l-16 5 z" fill="#B86E00"/><text x="' + hx + '" y="' + (y + 30) + '" text-anchor="middle" font-size="13" font-weight="900" fill="#B86E00">' + (L.labels === 'all' ? '' : fmt((L.lo + L.hi) / 2)) + '</text>'; }
      if (L.mark != null) { var mx = X(L.mark); s += '<circle cx="' + mx + '" cy="' + y + '" r="8" fill="#C0392B"/>' + (o.hideMark ? '' : '<text x="' + mx + '" y="' + (y - 16) + '" text-anchor="middle" font-size="16" font-weight="900" fill="#C0392B">' + fmt(L.mark) + '</text>'); }
      if (L.zoom && levels[i + 1]) { var a = X(L.zoom[0]), b = X(L.zoom[1]); s += '<rect x="' + a + '" y="' + (y - 7) + '" width="' + (b - a) + '" height="14" fill="#F4D03F" opacity=".55"/><line x1="' + a + '" y1="' + (y + 36) + '" x2="' + X0 + '" y2="' + (y + 80) + '" stroke="#9AA6B5" stroke-width="2" stroke-dasharray="6 4"/><line x1="' + b + '" y1="' + (y + 36) + '" x2="' + (X0 + W) + '" y2="' + (y + 80) + '" stroke="#9AA6B5" stroke-width="2" stroke-dasharray="6 4"/>'; }
    });
    return s + '</svg>';
  }
  // the column method; o: { marks: { place: text } (small red marks above: little 1s, or new digits after a break), cross: [places], ans: number or string with ? for unknown digits, left: true (bottom number lined up from the left: the mistake), small }
  function col(a, b, op, o) {
    o = o || {};
    var k = Math.max(len(a), len(b), o.ans != null ? String(o.ans).length : 0), pl = placesN(k), cell = 38, fs = 32;
    function row(n, left) { var s = String(n), out = {}; pl.forEach(function (p, i) { var j = left ? i : i - (k - s.length); out[p] = j >= 0 && j < s.length ? s[j] : ''; }); return out; }
    var A = row(a), B = row(b, o.left), R = o.ans != null ? row(o.ans) : {};
    function c(txt, p, extra) { return '<span style="text-align:center;' + (o.hi === p ? 'background:#FCEFD3;' : '') + (extra || '') + '">' + txt + '</span>'; }
    var head = c('', null) + pl.map(function (p) { return c(AB[p], p, 'font-size:13px;color:' + COL[p]); }).join('');
    var marks = c('', null) + pl.map(function (p) { return c((o.marks && o.marks[p]) || '&nbsp;', p, 'font-size:18px;color:var(--red)'); }).join('');
    var top = c('', null) + pl.map(function (p) { return c(A[p], p, o.cross && o.cross.indexOf(p) >= 0 ? 'text-decoration:line-through;text-decoration-color:var(--red);color:var(--muted)' : ''); }).join('');
    var bot = c(op === '-' ? '−' : '+', null) + pl.map(function (p) { return c(B[p], p); }).join('');
    var line = '<span style="grid-column:1/-1;border-top:4px solid var(--ink);height:0"></span>';
    var res = c('', null) + pl.map(function (p) { return c(R[p] || '&nbsp;', p, 'color:var(--green)'); }).join('');
    return '<div role="img" aria-label="A calculation written in columns" style="display:flex;justify-content:center"><div style="display:inline-grid;grid-template-columns:26px repeat(' + k + ',' + cell + 'px);font-size:' + fs + 'px;font-weight:900;line-height:1.1;background:var(--paper);border:2px solid var(--line);border-radius:16px;padding:6px 14px 8px">' + head + marks + top + bot + line + res + '</div></div>';
  }
  // the trades for a + b: a little 1 above each place that receives one
  function carries(a, b) { var k = Math.max(len(a), len(b)) + 1, x = digs(a, k), y = digs(b, k), c = 0, out = {}, pl = placesN(k); for (var i = k - 1; i >= 0; i--) { var s = x[i] + y[i] + c; c = s > 9 ? 1 : 0; if (c && i > 0) out[pl[i - 1]] = '1'; } return out; }
  // the breaks for a − b: new digits above each place that changed, and the places crossed out
  function breaks(a, b) { var k = len(a), x = digs(a, k), y = digs(b, k), pl = placesN(k), now = x.slice(), out = { marks: {}, cross: [] }; for (var i = k - 1; i >= 0; i--) { if (now[i] < y[i]) { var j = i - 1; while (now[j] === 0) j--; now[j]--; for (var m = j + 1; m < i; m++) now[m] = 9; now[i] += 10; } } pl.forEach(function (p, i) { if (now[i] !== x[i]) { out.marks[p] = String(now[i]); out.cross.push(p); } }); return out; }
  // one number in three forms, one row each (fits a phone)
  function forms3() {
    var rows = [['الصيغة القياسية', 'standard form', '<span style="font-size:30px">372,481</span>'], ['الصيغة اللفظية', 'word form', 'three hundred seventy-two thousand, four hundred eighty-one'], ['الصيغة الممتدة', 'expanded form', '300,000 + 70,000 + 2,000 + 400 + 80 + 1']];
    return '<div style="display:grid;gap:6px;max-width:620px;margin:0 auto">' + rows.map(function (r) { return '<div style="display:grid;grid-template-columns:92px 1fr;gap:8px;align-items:center;background:var(--paper);border:2px solid var(--line);border-radius:14px;padding:6px 10px"><small style="color:var(--muted);font-weight:800;line-height:1.2">' + r[1] + '<br><span lang="ar" dir="rtl">' + r[0] + '</span></small><b style="font-size:19px;line-height:1.25">' + r[2] + '</b></div>'; }).join('') + '</div>';
  }
  function eq(t) { return '<div class="g23-eq">' + t + '</div>'; }

  /* ---------- times ten ---------- */
  function tenHow(n, u, support) {
    var ans = n / u, p = P.filter(function (q) { return VAL[q] === u; })[0], lead = P.filter(function (q) { return VAL[q] * digit(n, q) === n; })[0];
    if (!lead || ans % 1) throw new Error('g4-place-value: tenHow ' + n);
    var it = { group: 'times10', dim: 'concept', claim: 'times10', kind: 'dial', ans: ans, data: { calc: [n, '÷', u] }, dial: dialFor(ans), fig: { html: eq(fmt(n) + ' = ? ' + NAME[p]) },
      say: T('How many ' + NAME[p] + ' are in ' + fmt(n) + '?'), detect: function (v) { return v === ans ? [] : v === ans / 10 || v === ans * 10 || v === digit(n, lead) ? ['not-ten-times'] : ['slip']; },
      peek: { html: disks([[lead, digit(n, lead)]], { cap: (function () { var c = {}; c[lead] = 'each one is 10 ' + NAME[P[P.indexOf(lead) + 1]]; return c; })() }) }, peekLabel: 'Show me with disks' };
    if (support) { it.support = true; delete it.peek; it.fig = { html: disks([[lead, digit(n, lead)]], { cap: (function () { var c = {}; c[lead] = 'each = ' + fmt(VAL[lead] / u) + ' ' + NAME[p]; return c; })() }) }; it.say = T('Each ' + ONE[lead] + ' disk trades for ' + fmt(VAL[lead] / u) + ' ' + NAME[p] + '. ~ How many ' + NAME[p] + ' are in ' + fmt(n) + '?'); }
    return it;
  }
  function tenTimes(d, p, k) { // the d in d × VAL[p] against the d one place to the right
    var q = P[P.indexOf(p) + 1], c = cyc(['10 times', '100 times', 'The same: both are ' + d], k);
    return { group: 'times10', dim: 'concept', claim: 'times10', kind: 'choose', choices: c.choices, ans: c.ans, fig: { html: cards([d * VAL[p], d * VAL[q]]) },
      say: T('The ' + d + ' in ' + fmt(d * VAL[p]) + ' ~ and the ' + d + ' in ' + fmt(d * VAL[q]) + '. ~~ How many times as much is the first ' + d + ' worth?'),
      detect: function (i) { return i === c.ans ? [] : i === c.at(1) ? ['not-ten-times'] : ['face-value']; },
      peek: { html: chart([d * VAL[p], d * VAL[q]], { arrows: true }) }, peekLabel: 'Show me a place-value chart' };
  }
  function tenOf(n) { // n is ten times what?
    var ans = n / 10, lead = String(n)[0];
    return { group: 'times10', dim: 'concept', claim: 'times10', kind: 'dial', ans: ans, data: { calc: [n, '÷', 10] }, dial: dialFor(ans), fig: { html: eq(fmt(n) + ' = 10 × ?') },
      say: T(fmt(n) + ' is ten times what number?'), detect: function (v) { return v === ans ? [] : v === n / 100 || v === n ? ['not-ten-times'] : v === +lead ? ['face-value'] : ['slip']; },
      peek: { html: chart([n, ans], { arrows: true }) }, peekLabel: 'Show me a place-value chart' };
  }
  function tenMake(p, k) {
    var up = P[P.indexOf(p) - 1], c = cyc([fmt(VAL[up]), fmt(VAL[p] * 2), fmt(VAL[up] * 10)], k);
    return { group: 'times10', dim: 'concept', claim: 'times10', kind: 'choose', choices: c.choices, ans: c.ans, fig: { html: disks([[p, 10]]) },
      say: T('10 ' + NAME[p] + ' disks trade for one disk. ~~ What is it worth?'), detect: function (i) { return i === c.ans ? [] : ['not-ten-times']; } };
  }
  function microTen() {
    return { group: 'times10', dim: 'concept', support: true, micro: true, microFor: ['not-ten-times', 'face-value'], screens: [
      { kind: 'talk', fig: { html: disks([['tt', 1], ['th', 10]], { trade: 'th', cap: { tt: '1 ten thousand', th: '10 thousands' } }) }, say: T('10 thousand disks trade for 1 ten thousand disk. ~ It is the same 10 for 1 trade as ones and tens. ~ So every place is worth ten times the place to its right.') },
      { kind: 'choose', fig: { html: cards([400, 4000]) }, choices: ['10 times', '100 times', 'The same'], ans: 0, say: T('The 4 in 4,000 ~ and the 4 in 400. ~~ How many times as much is the first 4 worth?'), hint: T('Thousands are one place to the left of hundreds.'), right: T('10 times. ~ 4,000 is 40 hundreds.') }
    ] };
  }

  /* ---------- the value of a digit ---------- */
  function valQ(n, p, k, support) {
    var d = digit(n, p), v = d * VAL[p], c = cyc([fmt(v), String(d), fmt(v / 10)], k);
    if (!d || v / 10 === d) throw new Error('g4-place-value: valQ ' + n + ' ' + p);
    var it = { group: 'value', dim: 'concept', claim: 'value', kind: 'choose', big: true, choices: c.choices, ans: c.ans,
      say: T('What is the ' + d + ' in ' + fmt(n) + ' worth?'), detect: function (i) { return i === c.ans ? [] : i === c.at(1) ? ['face-value'] : ['not-ten-times']; },
      peek: { html: chart([n], { hi: p }) }, peekLabel: 'Show me a place-value chart' };
    it.fig = { html: words2(mark(n, p)) };
    if (support) { it.support = true; delete it.peek; it.fig = { html: chart([n], { hi: p, values: true }) }; it.say = T('The chart shows what each digit is worth. ~ What is the ' + d + ' in ' + fmt(n) + ' worth?'); }
    return it;
  }
  // the number with one digit underlined
  function mark(n, p) { var s = String(n), i = s.length - 1 - (5 - P.indexOf(p)), out = ''; for (var j = 0; j < s.length; j++) { if (j && (s.length - j) % 3 === 0) out += ','; out += j === i ? '<u style="text-decoration-thickness:4px;color:var(--red)">' + s[j] + '</u>' : s[j]; } return out; }
  function whichNum(d, p, nums, k) {
    var right = nums.filter(function (n) { return digit(n, p) === d; });
    if (right.length !== 1) throw new Error('g4-place-value: whichNum ' + nums);
    var c = cyc(nums.map(fmt), k), ansN = fmt(right[0]);
    return { group: 'value', dim: 'concept', claim: 'value', kind: 'choose', big: true, choices: c.choices, ans: c.choices.indexOf(ansN), say: T('In which number is the ' + d + ' worth ' + fmt(d * VAL[p]) + '?'),
      detect: function (i) { return c.choices[i] === ansN ? [] : ['face-value']; }, peek: { html: chart(nums, { hi: p }) }, peekLabel: 'Show me a place-value chart' };
  }
  function worthMore(a, pa, b, pb, k) { // the digit of a at pa against the digit of b at pb
    var va = digit(a, pa) * VAL[pa], vb = digit(b, pb) * VAL[pb], A = 'The ' + digit(a, pa) + ' in ' + fmt(a), B = 'The ' + digit(b, pb) + ' in ' + fmt(b), c = cyc([va > vb ? A : B, va > vb ? B : A], k);
    return { group: 'value', dim: 'concept', claim: 'value', kind: 'choose', choices: c.choices, ans: c.ans, fig: { html: cards([a, b]) }, say: T('Which digit is worth more: ~ the ' + digit(a, pa) + ' in ' + fmt(a) + ', ~ or the ' + digit(b, pb) + ' in ' + fmt(b) + '?'),
      detect: function (i) { return i === c.ans ? [] : ['face-value']; }, peek: { html: chart([a, b], { k: 6 }) }, peekLabel: 'Show me a place-value chart' };
  }
  function microValue() {
    return { group: 'value', dim: 'concept', support: true, micro: true, microFor: ['face-value', 'not-ten-times'], screens: [
      { kind: 'talk', fig: { html: chart([372481], { values: true }) }, say: T('In 372,481 ~ the 7 sits in the ten thousands place. ~ It is worth 70,000, ~ not 7. ~ The place sets the value, ~ not the size of the digit.') },
      { kind: 'choose', fig: { html: chart([519000, 89000], { k: 6 }) }, choices: ['The 5 in 519,000', 'The 9 in 89,000'], ans: 0, say: T('Which digit is worth more: ~ the 5 in 519,000 ~ or the 9 in 89,000?'), hint: T('Which digit sits farther left?'), right: T('The 5: ~ it is worth 500,000. ~ The 9 is worth 9,000.') }
    ] };
  }

  /* ---------- standard, word and expanded form ---------- */
  function lures(list, right, k) { var c = cyc([right].concat(list), k); return c; }
  function wordToStd(n, lu, k, support) {
    var c = lures(lu.map(fmt), fmt(n), k);
    var it = { group: 'forms', dim: 'procedure', claim: 'forms', kind: 'choose', big: true, choices: c.choices, ans: c.ans, fig: { html: words2(words(n)) },
      say: T('Write ' + words(n) + ' as a number.', 'Write ' + words(n).replace(/,/g, '') + ' as a number.'), detect: function (i) { return i === c.ans ? [] : ['zero-placeholder']; },
      peek: { html: chart([n], { values: true }) }, peekLabel: 'Show me a place-value chart' };
    if (support) { it.support = true; delete it.peek; it.fig = { html: words2(words(n)) + chart([n], { values: true }) }; }
    return it;
  }
  function expand(n) { return P.filter(function (p) { return digit(n, p) && len(n) >= 6 - P.indexOf(p); }).map(function (p) { return fmt(digit(n, p) * VAL[p]); }).join(' + '); }
  function expToStd(n) { // dial: the expanded form added up
    var parts = P.filter(function (p) { return digit(n, p); }).map(function (p) { return digit(n, p) * VAL[p]; }), calc = [parts[0]];
    parts.slice(1).forEach(function (x) { calc.push('+', x); });
    var squash = +parts.map(function (x) { return String(x).replace(/0+$/, ''); }).join('');
    return { group: 'forms', dim: 'procedure', claim: 'forms', kind: 'dial', ans: n, data: { calc: calc }, dial: dialFor(n), fig: { html: eq(expand(n)) },
      say: T(expand(n) + ' = ?'), detect: function (v) { return v === n ? [] : v === squash ? ['zero-placeholder'] : ['slip']; }, peek: { html: chart([n], { values: true }) }, peekLabel: 'Show me a place-value chart' };
  }
  function stdToExp(n, wrong, k) { // wrong: [face-value line, zero-placeholder line]
    var c = cyc([expand(n), wrong[0], wrong[1]], k);
    return { group: 'forms', dim: 'procedure', claim: 'forms', kind: 'choose', choices: c.choices, ans: c.ans, fig: { html: words2(fmt(n)) }, say: T('Which is ' + fmt(n) + ' in expanded form?'),
      detect: function (i) { return i === c.ans ? [] : i === c.at(1) ? ['face-value'] : ['zero-placeholder']; }, peek: { html: chart([n], { values: true }) }, peekLabel: 'Show me a place-value chart' };
  }
  function stdToWord(n, wrong, k) {
    var c = cyc([words(n), wrong[0], wrong[1]], k);
    return { group: 'forms', dim: 'procedure', claim: 'forms', kind: 'choose', choices: c.choices, ans: c.ans, fig: { html: words2(fmt(n)) }, say: T('How do we write ' + fmt(n) + ' in words?'),
      detect: function (i) { return i === c.ans ? [] : ['zero-placeholder']; }, peek: { html: chart([n], { values: true }) }, peekLabel: 'Show me a place-value chart' };
  }
  function microForms() {
    return { group: 'forms', dim: 'procedure', support: true, micro: true, microFor: ['zero-placeholder'], screens: [
      { kind: 'talk', fig: { html: words2('three hundred five thousand, forty') + chart([305040], { values: true }) }, say: T('Three hundred five thousand, forty. ~ The chart has six places. ~ No ten thousands, ~ no hundreds, ~ no ones: ~ each empty place gets a 0. ~ 305,040.') },
      { kind: 'choose', big: true, fig: { html: words2('sixty thousand, nine') }, choices: ['60,009', '6,009', '600,009'], ans: 0, say: T('Write sixty thousand, nine as a number.', 'Write sixty thousand nine as a number.'), hint: T('The thousands period is 60. ~ The ones period needs three digits.'), right: T('60,009. ~ The zeros hold the hundreds and the tens.') }
    ] };
  }

  /* ---------- compare and order ---------- */
  function sym(a, b, support) {
    var it = { group: 'compare', dim: 'procedure', claim: 'compare', kind: 'choose', big: true, choices: SIGNS.slice(), ans: cmpIdx(a, b), data: { aVal: a, bVal: b }, fig: { html: box(a, b) },
      say: T('Which sign goes in the box?', 'Which sign goes between ' + words(a).replace(/,/g, '') + ' and ' + words(b).replace(/,/g, '') + '?'), detect: detectCmp(a, b),
      peek: { html: chart([a, b], { labels: ['A', 'B'] }) }, peekLabel: 'Line them up in a chart' };
    if (support) { it.support = true; delete it.peek; it.fig = { html: chart([a, b]) + box(a, b) }; it.say = T('The chart lines up the places. ~ Start with the biggest place. ~ Which sign goes in the box?'); }
    return it;
  }
  function greater(a, b) {
    return { group: 'compare', dim: 'procedure', claim: 'compare', kind: 'choose', big: true, choices: [fmt(a), fmt(b), 'They are equal'], ans: cmpIdx(a, b), data: { aVal: a, bVal: b }, fig: { html: cards([a, b]) },
      say: T('Which is greater?'), detect: detectCmp(a, b), peek: { html: chart([a, b]) }, peekLabel: 'Line them up in a chart' };
  }
  function orderQ(nums, k) {
    var asc = nums.slice().sort(function (x, y) { return x - y; }), fd = nums.slice().sort(function (x, y) { return String(x)[0] - String(y)[0] || x - y; }), md = nums.slice().sort(function (x, y) { return maxDigit(x) - maxDigit(y) || x - y; });
    var right = asc.map(fmt).join(', '), opts = [right], tags = {};
    [[fd, 'first-digit'], [md, 'face-value'], [asc.slice().reverse(), 'slip'], [[asc[1], asc[0], asc[2]], 'slip']].forEach(function (x) { var s = x[0].map(fmt).join(', '); if (opts.indexOf(s) < 0 && opts.length < 3) { opts.push(s); tags[s] = x[1]; } });
    var c = cyc(opts, k);
    return { group: 'compare', dim: 'procedure', claim: 'compare', kind: 'choose', choices: c.choices, ans: c.choices.indexOf(right), fig: { html: cards(nums) }, say: T('Which shows these numbers from least to greatest?'),
      detect: function (i) { return c.choices[i] === right ? [] : [tags[c.choices[i]] || 'slip']; }, peek: { html: chart(nums) }, peekLabel: 'Line them up in a chart' };
  }
  function microCompare() {
    return { group: 'compare', dim: 'procedure', support: true, micro: true, microFor: ['first-digit', 'face-value'], screens: [
      { kind: 'talk', fig: { html: chart([98750, 102400], { labels: ['Fri', 'Sat'] }) }, say: T('98,750 starts with a 9, ~ but line up the places. ~ 102,400 has a hundred thousand. ~ 98,750 has none. ~ So 102,400 is greater. ~ Compare the first digits only when the places line up.') },
      { kind: 'choose', big: true, fig: { html: chart([9876, 12034]) }, choices: SIGNS.slice(), ans: 1, data: { aVal: 9876, bVal: 12034 }, say: T('Compare 9,876 and 12,034. ~ Choose the sign.'), hint: T('Which number has a ten thousands digit?'), right: T('9,876 < 12,034. ~ 12,034 has a ten thousand.') }
    ] };
  }

  /* ---------- rounding on the line ---------- */
  function roundTool(n, u, o) {
    o = o || {};
    var L = low(n, u), H = L + u, M = L + u / 2, A = rnd(n, u), tol = u / 100, det = detectRound(n, u);
    var cfg = { value: n, lo: L, hi: H, mode: 'round', readout: o.readout || 'toggle', sep: true }; if (o.showHalf) cfg.showHalf = true;
    var ex = { placed: n, roundedTo: A }; if (!o.showHalf) ex.half = M;
    return { group: 'round', dim: 'procedure', claim: 'round', kind: 'tool', tool: 'vline', cfg: cfg, say: o.say || T('Round ' + fmt(n) + ' to the nearest ' + UNAME[u] + '.'),
      check: function (st) { return st.half === M && st.placed != null && Math.abs(st.placed - n) <= tol && st.roundedTo === A; }, example: ex,
      detect: function (st) { if (!st || st.roundedTo == null) return ['slip']; var t = det(st.roundedTo); return t.length ? t : ['slip']; },
      diag: function (st) { if (st.half !== M) return T('Halfway is the same distance from ' + fmt(L) + ' and ' + fmt(H) + '.'); if (st.placed == null || Math.abs(st.placed - n) > tol) return T(fmt(n) + ' is between ' + fmt(L) + ' and ' + fmt(H) + '. ~ Count the marks up from ' + fmt(L) + '.'); return n === M ? T('It is exactly halfway. ~ Halfway rounds up.') : T('Is ' + fmt(n) + ' above or below the halfway flag at ' + fmt(M) + '?'); },
      done: o.done || T(fmt(n) + ' rounds to ' + fmt(A) + '.') };
  }
  function roundChoose(n, u, k, support) {
    var A = rnd(n, u), L = low(n, u), H = L + u, det = detectRound(n, u), cands = [A], tags = {};
    [L === A ? H : L, ownDigitRule(n, u), lastDigitRule(n, u), u >= 100 ? rnd(n, u / 10) : -1, u < 100000 ? rnd(n, u * 10) : -1].forEach(function (v) { if (v > 0 && cands.indexOf(v) < 0 && cands.length < 4) { var t = det(v); if (t.length && t[0] !== 'slip') { cands.push(v); tags[v] = t[0]; } } });
    var c = cyc(cands.map(fmt), k), ansS = fmt(A);
    var it = { group: 'round', dim: 'procedure', claim: 'round', kind: 'choose', big: true, choices: c.choices, ans: c.choices.indexOf(ansS), say: T('Round ' + fmt(n) + ' to the nearest ' + UNAME[u] + '.'), fig: { html: words2(fmt(n)) },
      detect: function (i) { return c.choices[i] === ansS ? [] : [tags[+c.choices[i].replace(/,/g, '')]]; }, peek: { html: zoom([{ lo: L, hi: H, mark: n, half: true }]) }, peekLabel: 'Show me the number line' };
    if (support) { it.support = true; delete it.peek; it.fig = { html: zoom([{ lo: L, hi: H, mark: n, half: true }]) }; it.say = T(fmt(n) + ' is between ' + fmt(L) + ' and ' + fmt(H) + '. ~ Halfway is ' + fmt((L + H) / 2) + '. ~ Round it to the nearest ' + UNAME[u] + '.'); }
    return it;
  }
  function microRound() {
    return { group: 'round', dim: 'procedure', support: true, micro: true, microFor: ['round-wrong-digit', 'round-place', 'truncates', 'halfway'], screens: [
      { kind: 'talk', fig: { html: zoom([{ lo: 0, hi: 100000, zoom: [30000, 40000] }, { lo: 30000, hi: 40000, zoom: [36000, 37000] }, { lo: 36000, hi: 37000, mark: 36481, half: true }]) }, say: T('Zoom in one place at a time. ~ 36,481 is between 30,000 and 40,000, ~ then between 36,000 and 37,000. ~ Halfway is 36,500. ~ 36,481 is just below it, ~ so it rounds to 36,000.') },
      roundTool(4628, 100, { readout: 'live', say: T('Your turn. ~ Mark halfway, ~ place 4,628, ~ and round it to the nearest hundred.') })
    ].map(function (s) { delete s.group; delete s.claim; delete s.dim; return s; }) };
  }

  /* ---------- the column method ---------- */
  function addDial(a, b, support) {
    var s = a + b, it = { group: 'add', dim: 'procedure', claim: 'add', kind: 'dial', ans: s, data: { calc: [a, '+', b] }, dial: dialFor(s), fig: { html: col(a, b, '+') },
      say: T(fmt(a) + ' + ' + fmt(b) + ' = ?'), detect: detectAdd(a, b), peek: { html: col(a, b, '+', { marks: carries(a, b) }) }, peekLabel: 'Show me the trades' };
    if (support) { it.support = true; delete it.peek; it.fig = { html: col(a, b, '+', { marks: carries(a, b) }) }; it.say = T('Each little 1 is a trade: ~ 10 of one place for 1 of the next. ~ ' + fmt(a) + ' + ' + fmt(b) + ' = ?'); }
    return it;
  }
  function addChoose(a, b, k) {
    var s = a + b, nc = noCarrySum(a, b), c = cyc([fmt(s), fmt(nc), fmt(s - 10)], k);
    if (nc === s || s - 10 === nc) throw new Error('g4-place-value: addChoose ' + a + ' ' + b);
    return { group: 'add', dim: 'procedure', claim: 'add', kind: 'choose', big: true, choices: c.choices, ans: c.ans, fig: { html: col(a, b, '+') }, say: T(fmt(a) + ' + ' + fmt(b) + ' = ?'),
      detect: function (i) { return i === c.ans ? [] : ['carry-not-added']; }, peek: { html: col(a, b, '+', { marks: carries(a, b) }) }, peekLabel: 'Show me the trades' };
  }
  function microAdd() {
    return { group: 'add', dim: 'procedure', support: true, micro: true, microFor: ['carry-not-added', 'left-align'], screens: [
      { kind: 'talk', fig: { html: col(27486, 15739, '+', { marks: carries(27486, 15739), ans: 43225 }) }, say: T('6 ones + 9 ones = 15 ones. ~ Trade 10 ones for 1 ten: ~ write 5, ~ and a little 1 above the tens. ~ Every little 1 is a trade, ~ and it must be added in the next place.') },
      { kind: 'choose', fig: { html: col(4568, 3275, '+', { marks: { h: '?' } }) }, choices: ['1: 6 + 7 + 1 = 14 tens', '0: nothing to trade', '4: write the 4 there'], ans: 0, say: T('4,568 + 3,275. ~ 6 tens + 7 tens + 1 traded ten = 14 tens. ~~ What goes above the hundreds?'), hint: T('14 tens is 1 hundred and 4 tens.'), right: T('Yes! ~ 10 tens trade for 1 hundred.') }
    ] };
  }
  function subDial(a, b, support) {
    var d = a - b, br = breaks(a, b), it = { group: 'sub', dim: 'procedure', claim: 'sub', kind: 'dial', ans: d, data: { calc: [a, '-', b] }, dial: dialFor(d), fig: { html: col(a, b, '-') },
      say: T(fmt(a) + ' − ' + fmt(b) + ' = ?'), detect: detectSub(a, b), peek: { html: col(a, b, '-', br) }, peekLabel: 'Show me the trades' };
    if (support) { it.support = true; delete it.peek; it.fig = { html: col(a, b, '-', br) }; it.say = T('The red digits show the trades: ~ a bigger unit broken into 10 smaller ones. ~ ' + fmt(a) + ' − ' + fmt(b) + ' = ?'); }
    return it;
  }
  function subChoose(a, b, k) {
    var d = a - b, s1 = sfl(a, b), nr = noReduce(a, b), list = [fmt(d), fmt(s1), fmt(nr)];
    if (s1 === d || nr === d || s1 === nr) throw new Error('g4-place-value: subChoose ' + a + ' ' + b);
    var c = cyc(list, k), z = zeroBorrow(a, b);
    return { group: 'sub', dim: 'procedure', claim: 'sub', kind: 'choose', big: true, choices: c.choices, ans: c.ans, fig: { html: col(a, b, '-') }, say: T(fmt(a) + ' − ' + fmt(b) + ' = ?'),
      detect: function (i) { return i === c.ans ? [] : z ? ['across-zero'] : i === c.at(1) ? ['smaller-from-larger'] : ['carry-not-added']; }, peek: { html: col(a, b, '-', breaks(a, b)) }, peekLabel: 'Show me the trades' };
  }
  function microSub() {
    return { group: 'sub', dim: 'procedure', support: true, micro: true, microFor: ['across-zero', 'smaller-from-larger', 'carry-not-added'], screens: [
      { kind: 'talk', fig: { html: col(5003, 1467, '-', Object.assign({ ans: 3536 }, breaks(5003, 1467))) }, say: T('5,003 − 1,467. ~ 3 ones take away 7 ones? ~ Not enough, ~ and there are no tens or hundreds to break. ~ So break a thousand into 10 hundreds, ~ a hundred into 10 tens, ~ a ten into 10 ones. ~ Now 13 − 7 = 6.') },
      { kind: 'choose', fig: { html: col(4002, 1356, '-') }, choices: ['4 thousands → 3 thousands and 10 hundreds', 'Take 2 from 6 instead', 'Make each 0 into a 10'], ans: 0, say: T('4,002 − 1,356. ~ The ones need a trade. ~~ What is the first break?'), hint: T('Find the first place to the left that has something to break.'), right: T('Yes! ~ Then a hundred into 10 tens, ~ and a ten into 10 ones.') }
    ] };
  }

  /* ---------- more than one way (the Flexible dimension) ---------- */
  function flexRound(n, u) {
    var A = rnd(n, u), q = P.filter(function (p) { return VAL[p] === u / 10; })[0], d = digit(n, q), c = cyc(['The ' + NAME[q] + ' digit, ' + d + ': ' + (d >= 5 ? '5 or more' : 'less than 5'), 'The ' + UNAME[u] + 's digit, ' + digit(n, P.filter(function (p) { return VAL[p] === u; })[0]), 'The ones digit, ' + (n % 10)], 0);
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      flexScr(roundTool(n, u)),
      { kind: 'choose', fig: { html: words2(mark(n, q)) }, choices: c.choices, ans: c.ans, say: T('A second way: ~ which digit tells us that ' + fmt(n) + ' rounds to ' + fmt(A) + '?'), detect: function (i) { return i === c.ans ? [] : ['round-wrong-digit']; } }
    ] };
  }
  function flexCheck(a, b) {
    var ra = rnd(a, 1000), rb = rnd(b, 1000), e = ra + rb, c = cyc([fmt(e), fmt(rnd(a, 10000) + rnd(b, 10000) === e ? e + 10000 : rnd(a, 10000) + rnd(b, 10000)), fmt(e * 10)], 0);
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      flexScr(addDial(a, b)),
      { kind: 'choose', choices: c.choices, ans: c.ans, fig: { html: eq(fmt(a) + ' + ' + fmt(b) + ' ≈ ?') }, say: T('A second way to check: ~ round each number to the nearest thousand. ~~ What is the estimate?'), detect: function (i) { return i === c.ans ? [] : ['round-place']; } }
    ] };
  }
  function flexName(n, p, q) { // n as so many of place p, then of place q (one place to the right)
    var a1 = n / VAL[p], a2 = n / VAL[q];
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      { kind: 'dial', ans: a1, data: { calc: [n, '÷', VAL[p]] }, dial: dialFor(a1), fig: { html: eq(fmt(n) + ' = ? ' + NAME[p]) }, say: T('How many ' + NAME[p] + ' make ' + fmt(n) + '?'), detect: function (v) { return v === a1 ? [] : ['not-ten-times']; } },
      { kind: 'dial', ans: a2, data: { calc: [n, '÷', VAL[q]] }, dial: dialFor(a2), fig: { html: eq(fmt(n) + ' = ? ' + NAME[q]) }, say: T('A second name: ~ how many ' + NAME[q] + ' make ' + fmt(n) + '?'), detect: function (v) { return v === a2 ? [] : v === a1 || v === a2 * 10 ? ['not-ten-times'] : ['slip']; }, done: T(fmt(n) + ' is ' + fmt(a1) + ' ' + NAME[p] + ' ~ and ' + fmt(a2) + ' ' + NAME[q] + '.') }
    ] };
  }
  function flexSubAdd(a, b) {
    var d = a - b;
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      flexScr(subDial(a, b)),
      { kind: 'dial', ans: a, data: { calc: [d, '+', b] }, dial: dialFor(a), fig: { html: col(d, b, '+') }, say: T('A second way to check: ~ add back. ~ ' + fmt(d) + ' + ' + fmt(b) + ' = ?'), detect: detectAdd(d, b), done: T('Back to ' + fmt(a) + '. ~ The subtraction checks out.') }
    ] };
  }
  function flexSupport() {
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', kind: 'choose', support: true, fig: { html: disks([['th', 4]], { cap: { th: '4 disks' } }) + '<div style="height:6px"></div>' + disks([['h', 10]], { cap: { h: '1 pile of 10: there are 4 piles' } }) }, choices: ['Yes: both are 4,000', 'No: 40 hundreds is less'], ans: 0,
      say: T('4 thousand disks, ~ or 40 hundred disks: ~ 4 piles of 10. ~~ Do they show the same number?'), detect: function (i) { return i === 0 ? [] : ['not-ten-times']; } };
  }
  function microTwoWays() {
    return { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: { html: '<div class="ad-ways"><div><b>Column method</b>27,486 + 15,739<br>= 43,225</div><div><b>Estimate</b>27,000 + 16,000<br>= 43,000</div></div>' }, say: T('Two ways to look at one sum. ~ The column method gives the exact answer. ~ Rounding first gives an estimate, ~ a quick check that the answer makes sense.') },
      { kind: 'choose', fig: { html: eq('38,912 + 21,305 ≈ ?') }, choices: ['60,000', '6,000', '600,000'], ans: 0, say: T('Round each to the nearest ten thousand. ~ 38,912 + 21,305 is about ...'), hint: T('40,000 + 20,000.'), right: T('Yes! ~ About 60,000.') }
    ] };
  }

  /* ---------- transfer ---------- */
  function story(a, b, op, say, fig) {
    var it = op === '+' ? addDial(a, b) : subDial(a, b); it.group = 'context'; it.claim = 'apply'; delete it.dim; it.say = T(say); it.fig = { html: fig };
    return it;
  }
  function reportQ(target, u, cands, say, fig) {
    var right = cands.filter(function (n) { return rnd(n, u) === target; });
    if (right.length !== 1) throw new Error('g4-place-value: reportQ ' + cands);
    var tags = cands.map(function (n) { if (rnd(n, u) === target) return []; if (n === target + u / 2) return ['halfway']; if (low(n, u) === target) return ['truncates']; if (ownDigitRule(n, u) === target || lastDigitRule(n, u) === target) return ['round-wrong-digit']; return ['round-place']; });
    return { group: 'reason', claim: 'apply', kind: 'choose', big: true, choices: cands.map(fmt), ans: cands.indexOf(right[0]), fig: { html: fig }, say: T(say), detect: function (i) { return tags[i]; },
      peek: { html: zoom([{ lo: target - u, hi: target + u, half: false }]) }, peekLabel: 'Show me the number line' };
  }
  function orderStory(nums, names, say, fig) {
    var it = orderQ(nums, 1); it.group = 'reason'; it.claim = 'apply'; delete it.dim; it.say = T(say); it.fig = { html: fig };
    return it;
  }

  G23.module({
    id: 'g4-place-value', title: 'Place value to a million', grade: '4', strand: 'Number and operations in base ten', icon: '🏛️', retainGroups: ['value', 'compare', 'round', 'add'],
    claims: {
      'times10': 'Explains that each place is worth ten times the place to its right (10 hundreds make a thousand; 4,000 is 40 hundreds)',
      'value': 'Gives the value of a digit from its place in numbers to 1,000,000',
      'forms': 'Reads and writes numbers to 1,000,000 in standard, word and expanded form, with zeros holding places',
      'compare': 'Compares and orders multi-digit numbers by lining up the places, and records with >, = and <',
      'round': 'Rounds to any place by finding the nearer benchmark on a number line',
      'add': 'Adds multi-digit numbers with the column method, reading each little 1 as a trade of 10 for 1',
      'sub': 'Subtracts multi-digit numbers with the column method, breaking a bigger unit, also across zeros',
      'apply': 'Uses place value, rounding and the column method in new situations (visitors, passengers, reports)',
      'flexible': 'Shows the same number or result two ways: thousands and hundreds, a line and a digit, a sum and an estimate'
    },
    misconceptions: {
      'face-value': { label: 'Reads a digit as its face value or judges by its size (the 7 in 372,481 is worth 7)', foundational: true, warmup: 'g4pv-ten' },
      'not-ten-times': { label: 'Does not see that each place is worth ten times the next (10 hundreds = 10,000)', foundational: true, warmup: 'g4pv-ten' },
      'zero-placeholder': { label: 'Leaves out a zero that holds a place (fifty thousand seven → 5,007)', foundational: true, warmup: 'g4pv-zero' },
      'first-digit': { label: 'Compares the first digits when the numbers have different lengths (98,750 > 102,400)', foundational: true, warmup: 'g4pv-first' },
      'round-wrong-digit': { label: 'Rounds by looking at the wrong digit (36,481 → 37,000 because of the 6)', warmup: 'g4pv-round' },
      'round-place': { label: 'Rounds to a different place from the one asked', warmup: 'g4pv-round' },
      'truncates': { label: 'Always rounds down by dropping digits (36,781 → 36,000)', warmup: 'g4pv-round' },
      'halfway': { label: 'Rounds a number exactly halfway down (45,000 → 40,000)', warmup: 'g4pv-round' },
      'carry-not-added': { label: 'Writes a trade in the column method but does not use it' },
      'smaller-from-larger': { label: 'Takes the smaller digit from the larger in every column (5,234 − 1,567 → 4,333)', warmup: 'g4pv-zero' },
      'across-zero': { label: 'Cannot break across zeros (5,003 − 1,467)', warmup: 'g4pv-zero' },
      'left-align': { label: 'Lines numbers up from the left when they have different lengths' }
    },
    probes: {
      'face-value': { confirm: [0], screen: { kind: 'choose', say: T('Quick question. ~ What is the 6 in 64,000 worth?'), choices: ['6', '60,000', '6,000'], ans: 1 } },
      'not-ten-times': { confirm: [0, 2], screen: { kind: 'choose', say: T('Quick question. ~ How many hundreds make one thousand?'), choices: ['100', '10', '1,000'], ans: 1 } },
      'zero-placeholder': { confirm: [1], screen: { kind: 'choose', big: true, say: T('Quick question. ~ Write forty thousand, six as a number.', 'Quick question. ~ Write forty thousand six as a number.'), choices: ['40,006', '4,006', '40,060'], ans: 0 } },
      'first-digit': { confirm: [0], alt: { 2: 'face-value' }, screen: { kind: 'choose', say: T('Quick question. ~ Which is greater: ~ 8,999 or 10,001?'), choices: ['8,999, because 8 is more than 1', '10,001, because it has more places', '8,999, because it has big digits'], ans: 1 } },
      'round-wrong-digit': { confirm: [0], screen: { kind: 'choose', fig: { html: words2('52,<u style="text-decoration-thickness:4px">3</u>80') }, say: T('Quick question. ~ To round 52,380 to the nearest thousand, ~ which digit do we look at?'), choices: ['The 2: the thousands digit', 'The 3: the hundreds digit'], ans: 1 } },
      'round-place': { confirm: [0], screen: { kind: 'choose', say: T('Quick question. ~ Round 4,627 to the nearest thousand.'), choices: ['4,600', '5,000', '4,630'], ans: 1 } },
      'truncates': { confirm: [0], screen: { kind: 'choose', say: T('Quick question. ~ Does rounding always make a number smaller?'), choices: ['Yes: it always goes back', 'No: it goes to the nearer one'], ans: 1 } },
      'halfway': { confirm: [0], screen: { kind: 'choose', fig: { html: zoom([{ lo: 40000, hi: 50000, mark: 45000, half: true }]) }, say: T('Quick question. ~ 45,000 is exactly halfway. ~ What is it to the nearest ten thousand?'), choices: ['40,000', '50,000'], ans: 1 } },
      'carry-not-added': { confirm: [0], screen: { kind: 'choose', fig: { html: col(368, 457, '+', { marks: { t: '1' } }) }, say: T('Quick question. ~ The little 1 above the tens: ~ what do we do with it?'), choices: ['Nothing: it is just a reminder', 'Add it: it is a ten from the ones'], ans: 1 } },
      'smaller-from-larger': { confirm: [0], screen: { kind: 'choose', fig: { html: col(52, 27, '-') }, say: T('Quick question. ~ 52 − 27. ~ In the ones, ~ can we do 7 − 2 instead of 2 − 7?'), choices: ['Yes: take the small one from the big one', 'No: break a ten first'], ans: 1 } },
      'across-zero': { confirm: [0, 1], screen: { kind: 'choose', fig: { html: col(700, 248, '-') }, say: T('Quick question. ~ 700 − 248. ~ What is the first trade?'), choices: ['Make the 0 ones into 10 ones', 'Skip the zeros', 'Break a hundred into 10 tens'], ans: 2 } },
      'left-align': { confirm: [1], screen: { kind: 'choose', say: T('Quick question. ~ To add 23,500 and 4,120, ~ how do we line them up?'), choices: ['Ones under ones, from the right', 'The first digits together, from the left'], ans: 0 } }
    },
    warmups: {
      'g4pv-ten': { title: 'Ten of these make one of those', skill: 'g4-place-value',
        demo: { skin: 'blocks', h: 9, t: 9, o: 5, readout: 'live' },
        launch: 'Write 4,000 on the board. Ask: "How many hundreds are in 4,000?" Collect answers on mini whiteboards: 4, 40, 400.',
        steps: ['Trade 10 ones for a ten and 10 tens for a hundred with the blocks. Ask what 10 hundreds make.', 'Draw disks: 4 thousand disks, each traded for 10 hundred disks. Count 40.', 'Write 4,000 in a place-value chart and draw ×10 arrows between the columns.'],
        talk: ['Why is the 4 in 4,000 worth ten times the 4 in 400?', 'How many thousands are in 60,000? How many hundreds?'],
        listen: 'Listen for "10 of a place make 1 of the next". Students who say 4 hundreds read the digit, not the value.' },
      'g4pv-zero': { title: 'Zeros hold places', skill: 'g4-place-value',
        demo: { tool: 'vline', cfg: { value: 3536, lo: 3500, hi: 3600, mode: 'round', readout: 'live', sep: true } },
        launch: 'Say "fifty thousand, seven" and ask everyone to write it. Then write 5,003 − 1,467 and ask for the first trade.',
        steps: ['Show the answers 5,007, 50,007 and 500,007 in a place-value chart. Which columns are empty?', 'For 5,003 − 1,467, draw 5 thousand disks and 3 ones. There are no tens or hundreds to break.', 'Break a thousand into 10 hundreds, a hundred into 10 tens, a ten into 10 ones. Write each trade.'],
        talk: ['Why can we not skip a zero when we write a number?', 'Where does the trade start in 4,002 − 1,356?'],
        listen: 'Listen for "the empty place needs a zero" and "break the first place that has something". Students who take 3 from 7 are subtracting the smaller digit from the larger.' },
      'g4pv-first': { title: 'Which day had more visitors?', skill: 'g4-place-value',
        demo: { tool: 'vline', cfg: { value: 98750, lo: 90000, hi: 100000, mode: 'place', readout: 'live', sep: true } },
        launch: 'Write 98,750 and 102,400. Say: "Omar says 98,750 is more because 9 is more than 1." Thumbs up or down.',
        steps: ['Take votes before showing anything.', 'Write both numbers in a place-value chart, lined up from the right.', 'Point out that 102,400 has a hundred thousand and 98,750 has none.'],
        talk: ['When is comparing the first digits enough?', 'Is a 6-digit number always greater than a 5-digit number? Why?'],
        listen: 'Listen for "line up the places first". Students who agree with Omar compare digits from the left without lining up.' },
      'g4pv-round': { title: 'Nearer to which?', skill: 'g4-place-value',
        demo: { tool: 'vline', cfg: { value: 36481, lo: 36000, hi: 37000, mode: 'round', readout: 'live', sep: true } },
        launch: 'Write 36,481. Say: "Faisal rounds it to the nearest thousand and gets 37,000, because of the 6." Who agrees?',
        steps: ['Zoom a number line: 30,000 to 40,000, then 36,000 to 37,000.', 'Mark halfway at 36,500 and place 36,481.', 'Ask which end it is nearer. The digit to the right of the thousands, the 4, tells the same story.'],
        talk: ['Which digit tells us which half a number is in?', 'Find a number that rounds to 37,000 to the nearest thousand.'],
        listen: 'Listen for "nearer" and "halfway". Students who say 37,000 look at the digit in the rounding place itself.' }
    },
    fb: {
      right: [T('Yes! ~ That\'s it.'), T('You got it!'), T('Well done!')],
      tryAgain: T('Not quite. ~ Have another try.'),
      onePlace: T('Try one place at a time.'),
      reveal: T('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: T('Not this time. ~ Here is the answer. ~ Next, ~ let\'s look at it together.'),
      showMe: T('Here is one way. ~ Take a look.'),
      slip: T('That looks like a small slip. ~ Here is the answer. ~ Let\'s try another one.'),
      reversed: T('Check the order of the digits.'), packOnes: T('Check the ones.'), packTens: T('Check the tens.'),
      checkH: T('Check the hundreds.'), checkT: T('Check the tens.'), checkO: T('Check the ones.'), zeroTens: T('The tens digit is zero.'), zeroOnes: T('The ones digit is zero.'),
      dialHint: T('Not quite. ~ Think about the places, ~ one at a time.'),
      solveHint: T('Not quite. ~ Picture the disks to help.'),
      switchAsk: T('Yes! ~ Now show it a different way.'), switchAskTool: T('Yes! ~ Now show it with a tool.'), switchDifferent: T('Try a different way.'), switchLand: T('Use the tool to reach the answer, ~ then check.'), switchDone: T('Two different ways!'),
      howAsk: T('You did it without a tool! ~ How did you work it out?'), howThanks: T('Thank you for telling me how you did it.'),
      sameWay: T('You already found that way.'), anotherWay: T('Another way! ~ Keep going.'),
      noteTry: T('Try another word.'), notesDone: T('Your notes are complete! ~ You wrote them yourself.'),
      probeThanks: T('Thank you! ~ That helps me understand your thinking.'),
      finished: T('You did it! ~ Look at everything you can do.'),
      timeUp: T('Time is up for today! ~ Your work is saved. ~ Look at what you showed.'),
      retainIntro: T('Welcome back! ~ Let\'s see what you remember. ~ Just a few questions.')
    },
    parts: [
      /* 1. challenge: two days of Riyadh Season visitors, before any teaching */
      { key: 'challenge', screens: [
        { kind: 'choose', predict: true, fig: { html: shop([['🎡', '98,750', 'visitors on Friday'], ['🎢', '102,400', 'visitors on Saturday']]) },
          say: T('Riyadh Season counted its visitors. ~ 98,750 on Friday, ~ 102,400 on Saturday. ~~ Which day had more visitors?'), choices: ['Friday', 'Saturday', 'The same'], after: T('Let\'s line up the places and see.') },
        { kind: 'talk', fig: { html: chart([98750, 102400], { labels: ['Fri', 'Sat'] }) }, say: T('Saturday! ~ 102,400 has a digit in the hundred thousands place. ~ 98,750 has none. ~ The place of a digit matters more than its size.') }
      ] },

      /* 2. explore: blocks trade 10 for 1, then they get too big, so disks */
      { key: 'explore', screens: [
        { kind: 'explore', bt: { skin: 'blocks', t: 9, o: 5, readout: 'live' }, goal: function (st) { return st.h >= 1; },
          say: T('Add ones until you can trade. ~ 10 ones make a ten. ~ 10 tens make a hundred. ~ Make a hundred.'), goalSay: T('Every trade is 10 for 1. ~ The same trade happens at every place.') },
        { kind: 'talk', fig: { html: tooBig() }, say: T('10 hundreds make a thousand cube. ~ But 10 thousand cubes make a long beam, ~ and 10 beams make a huge slab. ~ The blocks get too big to use.') },
        { kind: 'talk', fig: { html: disks([['tt', 1], ['th', 10]], { trade: 'th', cap: { tt: '1 disk', th: '10 disks' } }) }, say: T('So we use place-value disks. ~ The number on a disk says what it is worth. ~ 10 thousand disks trade for 1 ten thousand disk. ~ Still 10 for 1.') }
      ] },

      /* 3. discover: ten times, always or sometimes */
      { key: 'discover', screens: [
        { kind: 'choose', predict: true, fig: { html: cards([30000, 3000]) }, say: T('The 3 in 30,000 ~ and the 3 in 3,000. ~~ How many times as much is the first 3 worth?'), choices: ['10 times', '100 times', 'The same: both are 3'], after: T('Let\'s trade disks and see.') },
        { kind: 'choose', ev: 'visual', claim: 'times10', fig: { html: disks([['tt', 3], ['th', 10]], { trade: 'th', cap: { tt: '3 ten thousands', th: 'one disk = 10 of these' } }) }, say: T('Each ten thousand disk trades for 10 thousand disks. ~~ So 3 ten thousands make how many thousands?'), choices: ['30', '3', '300'], ans: 0,
          hint: T('10 thousands for each disk, ~ and there are 3 disks.'), right: T('30 thousands. ~ So the 3 in 30,000 is worth 10 times the 3 in 3,000.') },
        { kind: 'choose', ev: 'visual', claim: 'times10', fig: { html: chart([333333], { arrows: true, values: true }) }, say: T('Always, sometimes or never? ~ A digit is worth ten times as much ~ as the same digit one place to its right.'), choices: ['Always', 'Sometimes', 'Never'], ans: 0,
          hint: T('Read the values under the 3s, ~ from right to left.'), right: T('Always! ~ 3, 30, 300, 3,000, 30,000, 300,000. ~ Each is ten times the one before.'),
          note: 'Each place is worth [ten|a hundred|two] times the place to its right.' }
      ] },

      /* 4. notes: words, zeros, comparing, rounding on the line */
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'talk', ev: null, fig: { html: forms3() },
          say: T('One number, ~ three forms. ~ Standard form uses digits. ~ Word form reads it in two periods: ~ thousands, then ones. ~ Expanded form adds up what each digit is worth.'), note: 'In 372,481 the 7 is worth [70,000|7|7,000].' },
        { kind: 'choose', claim: 'forms', big: true, fig: { html: words2('fifty thousand, seven') }, choices: ['50,007', '5,007', '500,007'], ans: 0, say: T('Write fifty thousand, seven as a number.', 'Write fifty thousand seven as a number.'),
          hint: T('The ones period needs three digits: ~ hundreds, tens, ones.'), right: T('50,007. ~ The zeros hold the hundreds and the tens.'), note: 'A zero [holds a place|is worth nothing, so leave it out|means ten].' },
        { kind: 'choose', claim: 'compare', big: true, fig: { html: chart([9876, 12345]) }, choices: SIGNS.slice(), ans: 1, data: { aVal: 9876, bVal: 12345 }, say: T('Compare 9,876 and 12,345. ~ Choose the sign.'),
          hint: T('Which number has a ten thousand?'), right: T('9,876 < 12,345. ~ More places means a greater number.'), note: 'A whole number with more digits is [greater|less|the same].' },
        { kind: 'tool', claim: 'round', tool: 'vline', cfg: { value: 4628, lo: 4600, hi: 4700, mode: 'round', readout: 'live', sep: true }, check: function (st) { return st.half === 4650 && st.placed != null && Math.abs(st.placed - 4628) <= 1 && st.roundedTo === 4600; },
          example: { half: 4650, placed: 4628, roundedTo: 4600 }, diag: function (st) { return st.half !== 4650 ? T('Halfway between 4,600 and 4,700 is 4,650.') : T('Is 4,628 above or below the flag?'); },
          say: T('Round 4,628 to the nearest hundred. ~ Mark halfway, ~ place the card, ~ then choose.'), done: T('4,628 is below halfway, ~ so it rounds to 4,600.'), note: 'To round, find the [nearer|bigger|smaller] benchmark on the line.' },
        { kind: 'mynotes', ev: null, say: T('Now write your notes. ~ Tap the missing word in each one.') }
      ] },

      /* 5. guided: decide what to do, then do it */
      { key: 'guided', groups: ['forms', 'compare', 'round', 'column', 'mistake'], bank: [
        { group: 'forms', dim: 'procedure', claim: 'forms', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: words2('three hundred five thousand, forty') + chart([305000], { k: 6 }) }, say: T('Write three hundred five thousand, forty. ~ The thousands period is 305. ~~ What goes in the ones period?', 'Write three hundred five thousand forty. ~ The thousands period is three zero five. ~~ What goes in the ones period?'), choices: ['040', '40', '400'], ans: 0,
            hint: T('Hundreds, tens, ones: ~ there are no hundreds.'), right: T('Yes! ~ 0 hundreds, ~ 4 tens, ~ 0 ones.') },
          { kind: 'choose', ev: 'guided', big: true, say: T('So three hundred five thousand, forty is ...', 'So three hundred five thousand forty is ...'), choices: ['305,040', '35,040', '305,400'], ans: 0, hint: T('Six digits: ~ 305 and then 040.'), right: T('305,040.') },
          { kind: 'choose', ev: 'guided', say: T('Which is 305,040 in expanded form?'), choices: ['300,000 + 5,000 + 40', '300,000 + 50,000 + 40', '3 + 5 + 4'], ans: 0, hint: T('What is each digit worth?'), right: T('Yes! ~ The zeros add nothing, ~ but they keep every digit in its place.') }
        ] },
        { group: 'forms', dim: 'concept', claim: 'value', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: chart([472186], { hi: 'tt' }) }, say: T('472,186. ~~ What is the 7 worth?'), choices: ['70,000', '7,000', '7'], ans: 0, hint: T('Read the heading of its column.'), right: T('70,000.') },
          { kind: 'choose', ev: 'guided', fig: { html: chart([472186], { values: true }) }, say: T('Which is 472,186 in expanded form?'), choices: ['400,000 + 70,000 + 2,000 + 100 + 80 + 6', '4 + 7 + 2 + 1 + 8 + 6', '400,000 + 7,000 + 200 + 10 + 8 + 6'], ans: 0, hint: T('Use the values under the digits.'), right: T('Yes! ~ Every digit at its own value.') }
        ] },
        { group: 'compare', dim: 'procedure', claim: 'compare', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: chart([345812, 354128]) }, say: T('Compare 345,812 and 354,128. ~ The hundred thousands are both 3. ~~ Which number has more ten thousands?'), choices: ['354,128', '345,812', 'They are the same'], ans: 0, hint: T('Look at the ten thousands column.'), right: T('Yes! ~ 5 ten thousands against 4.') },
          { kind: 'choose', ev: 'guided', big: true, fig: { html: box(345812, 354128) }, choices: SIGNS.slice(), ans: 1, data: { aVal: 345812, bVal: 354128 }, say: T('Which sign goes in the box?', 'Which sign goes between three hundred forty-five thousand eight hundred twelve and three hundred fifty-four thousand one hundred twenty-eight?'), hint: T('The open side faces the greater number.'), right: T('345,812 < 354,128.') }
        ] },
        { group: 'compare', dim: 'procedure', claim: 'compare', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: chart([87654, 120345, 99870]) }, say: T('Three schools collected bottle caps. ~ Which number has the most places?'), choices: ['120,345', '99,870', '87,654'], ans: 0, hint: T('Look for a hundred thousands digit.'), right: T('Yes! ~ 120,345 is the greatest.') },
          { kind: 'choose', ev: 'guided', say: T('Now order all three from least to greatest.'), choices: ['87,654, 99,870, 120,345', '120,345, 87,654, 99,870', '99,870, 87,654, 120,345'], ans: 0, hint: T('Compare 87,654 and 99,870 by their ten thousands.'), right: T('Yes! ~ 87,654 < 99,870 < 120,345.') }
        ] },
        { group: 'round', dim: 'procedure', claim: 'round', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: zoom([{ lo: 0, hi: 100000, zoom: [30000, 40000] }, { lo: 30000, hi: 40000, mark: 36481 }], { hideMark: false }) }, say: T('Round 36,481 to the nearest thousand. ~~ Which two thousands is it between?'), choices: ['36,000 and 37,000', '30,000 and 40,000', '36,400 and 36,500'], ans: 0, hint: T('Thousands: ~ 36,000, 37,000 ...'), right: T('Yes! ~ Let\'s zoom in there.') },
          asScreen(roundTool(36481, 1000, { readout: 'live', say: T('Mark halfway, ~ place 36,481, ~ and choose the nearer thousand.') }), { ev: 'guided' })
        ] },
        { group: 'round', dim: 'procedure', claim: 'round', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: zoom([{ lo: 200000, hi: 300000, zoom: [240000, 250000] }, { lo: 240000, hi: 250000, mark: 247500, half: true }]) }, say: T('Round 247,500 to the nearest ten thousand. ~~ Which two ten thousands is it between?'), choices: ['240,000 and 250,000', '200,000 and 300,000', '247,000 and 248,000'], ans: 0, hint: T('Count in ten thousands: ~ 240,000, 250,000.'), right: T('Yes!') },
          { kind: 'choose', ev: 'guided', say: T('Halfway is 245,000. ~~ Is 247,500 above or below halfway?'), choices: ['Above: it rounds to 250,000', 'Below: it rounds to 240,000'], ans: 0, hint: T('247,500 is more than 245,000.'), right: T('Yes! ~ 247,500 rounds to 250,000. ~ The thousands digit, 7, ~ tells us the same.') }
        ] },
        { group: 'column', dim: 'procedure', claim: 'add', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: col(27486, 15739, '+') }, say: T('27,486 + 15,739. ~ 6 ones + 9 ones = 15 ones. ~~ What do we write?'), choices: ['5, and trade 10 ones for 1 ten', '15 in the ones column', '1, and trade 5 ones'], ans: 0, hint: T('15 ones is 1 ten and 5 ones.'), right: T('Yes! ~ The little 1 above the tens is the traded ten.') },
          { kind: 'choose', ev: 'guided', fig: { html: col(27486, 15739, '+', { marks: { t: '1' }, ans: '5' }) }, say: T('Tens: ~ 8 + 3 + the traded 1. ~~ How many tens?'), choices: ['12 tens: write 2, trade 1 hundred', '11 tens: write 1', '12 tens: write 12'], ans: 0, hint: T('8 + 3 + 1.'), right: T('Yes! ~ Another trade.') },
          { kind: 'dial', ev: 'guided', fig: { html: col(27486, 15739, '+', { marks: { t: '1', h: '1' }, ans: '25' }) }, ans: 43225, data: { calc: [27486, '+', 15739] }, dial: dialFor(43225), say: T('Keep going, ~ place by place. ~ 27,486 + 15,739 = ?'), done: T('43,225. ~ Each little 1 was a trade of 10 for 1.') }
        ] },
        { group: 'column', dim: 'procedure', claim: 'sub', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: col(5003, 1467, '-') }, say: T('5,003 − 1,467. ~ 3 ones take away 7 ones: ~ not enough. ~ There are no tens or hundreds. ~~ Where does the trade start?'), choices: ['Break a thousand into 10 hundreds', 'Take 3 from 7 instead', 'Write 0 and move on'], ans: 0, hint: T('Find the first place that has something to break.'), right: T('Yes! ~ Start with the thousands.') },
          { kind: 'choose', ev: 'guided', fig: { html: col(5003, 1467, '-', breaks(5003, 1467)) }, say: T('After the breaks, ~ what does 5,003 look like?'), choices: ['4 thousands, 9 hundreds, 9 tens, 13 ones', '5 thousands, 0 hundreds, 0 tens, 13 ones', '4 thousands, 10 hundreds, 10 tens, 13 ones'], ans: 0, hint: T('Each break takes 1 from one place and gives 10 to the next.'), right: T('Yes! ~ Still 5,003, ~ just traded.') },
          { kind: 'dial', ev: 'guided', fig: { html: col(5003, 1467, '-', breaks(5003, 1467)) }, ans: 3536, data: { calc: [5003, '-', 1467] }, dial: dialFor(3536), say: T('Now subtract each place. ~ 5,003 − 1,467 = ?'), done: T('3,536.') }
        ] },
        { group: 'mistake', dim: 'concept', claim: 'compare', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: chart([98750, 102400]) }, say: T('Omar says 98,750 > 102,400, ~ because 9 > 1. ~~ Is he right?'), choices: ['Yes', 'No: 102,400 has more places'], ans: 1, hint: T('Line up the places.'), right: T('Right! ~ 102,400 is greater.') },
          { kind: 'choose', ev: 'guided', say: T('What should Omar do first?'), choices: ['Line up the places from the right', 'Compare the biggest digits', 'Count the zeros'], ans: 0, hint: T('Places before digits.'), right: T('Yes! ~ Then compare from the biggest place.') }
        ] },
        { group: 'mistake', dim: 'concept', claim: 'sub', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: col(5234, 1567, '-', { ans: 4333 }) }, say: T('Lina says 5,234 − 1,567 = 4,333. ~~ Is she right?'), choices: ['Yes', 'No'], ans: 1, hint: T('In the ones, ~ she did 7 − 4. ~ Can she do that?'), right: T('Right! ~ She took the smaller digit from the larger.') },
          { kind: 'dial', ev: 'guided', fig: { html: col(5234, 1567, '-', breaks(5234, 1567)) }, ans: 3667, data: { calc: [5234, '-', 1567] }, dial: dialFor(3667), say: T('Use the trades. ~ 5,234 − 1,567 = ?'), done: T('3,667. ~ Lina\'s answer was not even close.') }
        ] }
      ] },

      /* 6. on my own: eight kinds; a miss brings a follow-up, a lesson and a fresh try */
      { key: 'own', ev: 'independent', adaptive: true, groups: ['times10', 'value', 'forms', 'compare', 'round', 'add', 'sub', 'twoways'], bank: [
        tenHow(4000, 100), tenHow(60000, 1000), tenHow(300000, 10000), tenTimes(6, 'tt', 1), tenTimes(8, 'ht', 2), tenOf(70000), tenMake('tt', 1), tenHow(5000, 100, true), microTen(),
        valQ(372481, 'tt', 0), valQ(846205, 'ht', 1), valQ(59713, 'th', 2), whichNum(5, 'tt', [253410, 125034, 512300], 1), worthMore(304000, 'ht', 19000, 'th', 1), valQ(681530, 'tt', 1, true), microValue(),
        wordToStd(60408, [6408, 60480, 600408], 1), wordToStd(305040, [35040, 305400, 3540], 2), wordToStd(90006, [9006, 90060, 900006], 3), expToStd(53072), stdToExp(90206, ['9 + 2 + 6', '90,000 + 2,000 + 6'], 1),
        stdToWord(407050, ['forty-seven thousand, fifty', 'four hundred seven thousand, five hundred'], 2), wordToStd(70310, [7310, 70301, 700310], 0, true), microForms(),
        sym(98750, 102400), sym(345812, 354128), sym(67450, 67405), greater(199999, 201000), greater(9876, 12034), orderQ([87654, 120345, 99870], 1), sym(80519, 9751, true), microCompare(),
        roundTool(36481, 1000), roundTool(41500, 1000), roundChoose(247815, 10000, 1), roundChoose(45000, 10000, 2), roundChoose(683250, 100000, 0), roundChoose(52960, 1000, 3), roundChoose(36781, 1000, 1, true), microRound(),
        addDial(27486, 15739), addDial(6758, 2465), addDial(38605, 4987), addChoose(356478, 287965, 1), addDial(14567, 23854, true), microAdd(),
        subDial(52341, 18567), subDial(5003, 1467), subDial(40000, 12345), subChoose(600250, 245618, 2), subDial(8205, 3768, true), microSub(),
        flexRound(36481, 1000), flexCheck(27486, 15739), flexName(4000, 'th', 'h'), flexSubAdd(7002, 2845), flexSupport(), microTwoWays()
      ] },

      /* 7. transfer: new settings, new kinds of task */
      { key: 'transfer', ev: 'transfer', groups: ['context', 'reason'], bank: [
        story(429175, 386450, '-', 'The Riyadh Metro carried 386,450 passengers on Monday ~ and 429,175 on Tuesday. ~~ How many more passengers on Tuesday?', shop([['🚇', '386,450', 'Monday'], ['🚇', '429,175', 'Tuesday']])),
        story(48750, 31486, '-', 'A stadium in Lima has 48,750 seats. ~ 31,486 tickets are sold. ~~ How many seats are left?', shop([['🏟️', '48,750', 'seats'], ['🎟️', '31,486', 'sold']])),
        story(28640, 36975, '+', 'A date farm in Al-Ahsa picked 28,640 kg of dates in one week ~ and 36,975 kg the next. ~~ How many kilograms in all?', shop([['🌴', '28,640 kg', 'week 1'], ['🌴', '36,975 kg', 'week 2']])),
        reportQ(250000, 10000, [246380, 255100, 239800], 'A news report says about 250,000 people visited a book fair in Toronto. ~ The real number was rounded to the nearest ten thousand. ~~ Which could be the real number?', words2('about 250,000 visitors')),
        orderStory([52370, 125003, 98420], null, 'Runners in three marathons: ~ Nairobi 52,370, ~ a big city race 125,003, ~ and a coast race 98,420. ~~ Which shows them from least to greatest?', cards([52370, 125003, 98420]))
      ] }
    ]
  });
})();
