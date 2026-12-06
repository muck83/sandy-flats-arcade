/* Shared kit for the g4-divide Practice to 100 skills (g23/practice/g4-divide/*.js): dividends, divisors, quotients and
   remainders; the lesson's misconception tags and tips (so practice slips and lesson evidence speak the same language);
   the error analysis that reads a wrong quotient or remainder; one question maker per skill (the mixed review draws on
   all of them); pictures (G23Fig.pvarea in its division mode, and place-value disks shared into groups, both guarded so
   the checker can run without a DOM); and whiteboard sketches: the area model built as a missing side, one column per
   partial quotient, with the partial-quotients record beside it, the remainder ringed and a check by multiplication.
   Exposed as window.G23G4D. Our own questions.
   Levels follow MANIPULATIVES-RESEARCH.md (Grade 4 division with remainders): L1 model shown, L2 model on request,
   L3 symbols only, L4 a word context or a reason; the mixed review is the interleaving level. */
(function () {
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pickOne(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pick(gen, R, recent) { for (var g = 0; g < 150; g++) { var p = gen(R); if (p && recent.indexOf(p.key) < 0) return p; } return gen(R); }
  function fmt(n) { var s = String(n); return s.length > 3 ? s.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : s; }
  function DV(a, b) { return fmt(a) + ' ÷ ' + fmt(b); }
  function qr(a, b) { var q = Math.floor(a / b), r = a % b; return fmt(q) + (r ? ' R ' + r : ''); }
  function pvParts(n) { var s = String(n), out = []; for (var i = 0; i < s.length; i++) { var v = +s[i] * Math.pow(10, s.length - 1 - i); if (v) out.push(v); } return out; }
  function round1(n) { var p = Math.pow(10, String(n).length - 1); return Math.round(n / p) * p; }
  function say(t) { return String(t).replace(/(\d),(\d{3})/g, '$1$2').replace(/≈/g, ' is about ').replace(/\bR (\d)/g, 'remainder $1').replace(/(\d)\.(\d)/g, '$1 point $2'); }
  function firstChunk(a, b) { for (var k = 3; k >= 0; k--) { var g = Math.pow(10, k); if (g * b <= a) { var d = Math.floor(a / (g * b)); return { k: k, d: d, g: d * g, p: d * g * b }; } } return { k: 0, d: 0, g: 0, p: 0 }; }
  // every wrong quotient the research's errors would give (the lesson module has the same)
  function wrongQ(a, b) {
    var q = Math.floor(a / b), m = {};
    function put(v, t) { if (v !== q && v >= 0 && m[v] == null) m[v] = t; }
    var nz = String(q).replace(/0/g, ''); if (nz && nz !== String(q)) put(+nz, 'zero-quotient');
    put(q - 1, 'rem-too-big');
    put(q * 10, 'wrong-partial'); put(Math.floor(q / 10), 'wrong-partial');
    var s = String(q); for (var i = 0; i < s.length; i++) { var d = +s[i], k = s.length - 1 - i; if (!d) continue; put(q - d * Math.pow(10, k) + d * Math.pow(10, k + 1), 'wrong-partial'); if (k) put(q - d * Math.pow(10, k) + d * Math.pow(10, k - 1), 'wrong-partial'); }
    return m;
  }
  function hasZero(q) { return /0/.test(String(q)); }

  /* ---------- tags and tips ---------- */
  function tip(tag) {
    return {
      'rem-too-big': 'The remainder must be smaller than the divisor. If what is left is as big as the divisor, another group fits.',
      'zero-quotient': 'When a place has too few to make a group, write 0 in that place. 612 ÷ 6 = 102, not 12. Check: 12 × 6 is only 72.',
      'context-rem': 'Read the question again. Do the leftovers still need a place (round up), do only full groups count (drop it), or is the question about what is left?',
      'rem-decimal': 'R 3 means 3 left over. It is not 3 tenths, so 18 R 3 is not 18.3.',
      'wrong-partial': 'Say the groups, then multiply: 100 groups of 6 is 600, 10 groups of 6 is 60.',
      'no-trade': 'A place that cannot be shared is traded down: 1 hundred becomes 10 tens and joins the tens already there.',
      'no-estimate': 'Estimate first with a multiplication you know (6 × 200 = 1,200). The quotient should be near it.',
      'slip': 'So close! Take the groups again carefully, then check: quotient × divisor + remainder.'
    }[tag] || '';
  }
  function detQ(a, b) { var m = wrongQ(a, b), q = Math.floor(a / b); return function (v) { return v === q ? null : m[v] || 'slip'; }; }
  function detR(a, b) { var r = a % b; return function (v) { return v === r ? null : v > r && v >= b && (v - r) % b === 0 ? 'rem-too-big' : 'slip'; }; }

  /* ---------- pictures (nodes built when shown) ---------- */
  function PV(o) { return window.G23Fig && G23Fig.pvarea ? G23Fig.pvarea(Object.assign({ mode: 'divide' }, o)) : ''; }
  function html(h) { return { node: function () { var d = document.createElement('div'); d.className = 'g4d-fig'; d.style.cssText = 'width:100%;max-width:600px;margin:0 auto;text-align:center'; d.innerHTML = h; return d; } }; }
  function reveal(q, h, label) {
    q.fig = { node: function () { var box = document.createElement('div'), pic = html(h).node(), b = document.createElement('button'); box.style.cssText = 'width:100%;text-align:center'; b.type = 'button'; b.className = 'g23-toolbtn'; b.textContent = '👀 ' + (label || 'Show the area model'); b.onclick = function () { b.remove(); box.appendChild(pic); }; box.appendChild(b); return box; } };
    return q;
  }
  function words(t) { return '<p class="pv-words">' + t + '</p>'; }
  // place-value disks shared into b groups (the lesson module draws the same picture)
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
  function shareFig(a, b, upto) {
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
    bankK.forEach(function (k) { var n = I.bank[k], tr = I.traded[k]; for (var j = 0; j < n; j++) s += disk(6 + r + (j % per2) * step, y + r + Math.floor(j / per2) * step, r, k, j >= n - tr); y += Math.ceil(n / per2) * step; });
    if (!bankK.length) y += 4;
    return '<svg class="g4d-share" viewBox="0 0 ' + W + ' ' + (y + 6) + '" role="img" aria-label="Place-value disks for ' + fmt(a) + ' shared into ' + b + ' groups" style="display:block;width:100%;max-width:520px;max-height:210px;margin:0 auto;background:#fff;border:2px solid #E2DED3;border-radius:14px">' + s + '</svg>';
  }

  /* ---------- numbers ---------- */
  // a quotient of a given length; zero digits on request (never the first)
  function quot(len, R, zero) {
    var s = String(ri(1, 9, R)); for (var i = 1; i < len; i++) s += ri(1, 9, R);
    if (zero && len > 1) { var a = s.split(''); a[ri(1, len - 1, R)] = '0'; s = a.join(''); }
    return +s;
  }
  // { a, b, q, r }: a = b × q + r, a at most four digits; rem: true gives 1 .. b − 1, false gives 0
  function divPair(level, R, o) {
    o = o || {};
    for (var g = 0; g < 100; g++) {
      var b = o.b || ri(2, 9, R), len = o.len || (level <= 1 ? pickOne([1, 2], R) : level === 2 ? pickOne([2, 3], R) : pickOne([2, 3, 3], R)), zero = o.zero != null ? o.zero : R() < 0.4;
      var q = quot(len, R, zero && len > 1), r = o.rem ? ri(1, b - 1, R) : 0, a = b * q + r;
      if (a >= 10 && a < 10000 && q >= 2 && (!o.minA || a >= o.minA)) return { a: a, b: b, q: q, r: r };
    }
    return { a: 612, b: 6, q: 102, r: 0 };
  }

  /* ---------- question helpers ---------- */
  function lvl(score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; }
  function choiceQ(q, list, R) { // list: [{ t, ok, tag }]; shuffles and sets choices, ans, check, detect
    var sh = shuffle(list, R); q.input = 'choice'; q.choices = sh.map(function (x) { return x.t; }); q.ans = sh.map(function (x) { return !!x.ok; }).indexOf(true);
    q.check = function (i) { return i === q.ans; }; q.detect = function (i) { return i === q.ans ? null : sh[i].tag; }; q.tip = tip; q.tools = []; return q;
  }
  function steps(a, b) { // the worked steps of a ÷ b with place-value chunks
    var q = Math.floor(a / b), r = a % b, left = a, out = ['Estimate: ' + b + ' × ' + fmt(round1(Math.max(q, 1))) + ' = ' + fmt(b * round1(Math.max(q, 1))) + '.'];
    pvParts(q).forEach(function (g) { left -= g * b; out.push(fmt(g) + ' group' + (g > 1 ? 's' : '') + ' of ' + b + ' use ' + fmt(g * b) + ': ' + fmt(left) + ' left.'); });
    if (hasZero(q)) out.push('A place where no group fits gets a 0.');
    out.push(DV(a, b) + ' = ' + qr(a, b) + '. Check: ' + fmt(q) + ' × ' + b + (r ? ' + ' + r : '') + ' = ' + fmt(a) + '.');
    return out;
  }
  function quotQ(a, b, o) { // a dial question: the quotient (whole groups)
    o = o || {}; var q = Math.floor(a / b);
    var Qn = { key: o.key || a + '/' + b, kind: o.kind || 'quotient', level: o.level || 1, a: a, b: b, ans: q, places: ['th', 'h', 't', 'o'], tools: [], mk: 'quot' };
    Qn.eq = [DV(a, b), '=', '?']; Qn.text = o.text || 'Divide.'; Qn.say = say(o.say || o.text || DV(a, b) + ' = ?');
    Qn.check = function (v) { return v === q; }; Qn.detect = detQ(a, b); Qn.tip = tip;
    Qn.explain = { steps: steps(a, b), fig: html(PV({ a: a, b: b, full: true, strip: true })) };
    return Qn;
  }

  /* ---------- one maker per skill ---------- */
  var M = {};
  // 1. how many groups? partial quotients with place value; L4 the biggest chunk to take first
  M.groups = function (score, R, recent) {
    var level = lvl(score);
    if (level === 4) {
      var p = pick(function (R) { var x = divPair(3, R, { len: pickOne([3, 3, 4], R), minA: 100 }); return { a: x.a, b: x.b, key: 'f' + x.a + '/' + x.b }; }, R, recent);
      var f = firstChunk(p.a, p.b), q = { key: p.key, kind: 'first-chunk', level: 4, a: p.a, b: p.b, mk: 'first', g: f.g };
      q.text = 'In ' + DV(p.a, p.b) + ', what is the biggest place-value chunk of groups you can take first?'; q.say = say(q.text); q.eq = [DV(p.a, p.b)];
      choiceQ(q, [{ t: fmt(f.g) + ' groups (' + fmt(f.p) + ')', ok: true }, { t: fmt(f.g * 10) + ' groups (' + fmt(f.p * 10) + ')', tag: 'wrong-partial' }, { t: fmt(f.d) + ' groups (' + fmt(f.d * p.b) + ')', tag: 'wrong-partial' }], R);
      q.explain = { steps: [p.b + ' × ' + fmt(f.g) + ' = ' + fmt(f.p) + ', which fits in ' + fmt(p.a) + '.', p.b + ' × ' + fmt(f.g * 10) + ' = ' + fmt(f.p * 10) + ' is too big.'], fig: html(PV({ a: p.a, b: p.b, q: [f.g], strip: true, total: 'hide' })) };
      return q;
    }
    var pp = pick(function (R) { var place = level === 1 ? 10 : level === 2 ? pickOne([10, 100], R) : pickOne([100, 1000], R), b = ri(2, 9, R), d = ri(1, 9, R); if (b * d * place > 9999) d = Math.max(1, Math.floor(9999 / (b * place))); return { g: d * place, b: b, key: 'g' + d * place + 'x' + b }; }, R, recent);
    var g = pp.g, b = pp.b, A = g * b, lead = +String(g)[0], unit = ['', 'tens', 'hundreds', 'thousands'][String(g).length - 1];
    var qq = { key: pp.key, kind: 'groups', level: level, a: A, b: b, ans: g, places: ['th', 'h', 't', 'o'], tools: [], mk: 'groups' };
    qq.eq = [DV(A, b), '=', '?']; qq.text = 'How many groups of ' + b + ' are in ' + fmt(A) + '?'; qq.say = say(qq.text);
    qq.check = function (v) { return v === g; }; qq.detect = function (v) { if (v === g) return null; if (v * 10 === g || v === g * 10 || v * 100 === g || v === g * 100) return 'wrong-partial'; return 'slip'; }; qq.tip = tip;
    qq.explain = { steps: [b + ' × ' + lead + ' = ' + b * lead + '.', 'So ' + b + ' × ' + lead + ' ' + unit + ' = ' + b * lead + ' ' + unit + ' = ' + fmt(A) + ': ' + fmt(g) + ' groups.'] };
    if (level === 1) qq.fig = html(words(b + ' × ' + lead + ' ' + unit + ' = ?'));
    if (level === 2) reveal(qq, words(b + ' × ' + lead + ' = ' + b * lead), 'Show me a hint');
    return qq;
  };
  // 2. the missing side of an area model: a hidden partial quotient (L1), the whole side (L2-L3), the equation (L4)
  M.missing = function (score, R, recent) {
    var level = lvl(score);
    if (level === 4) {
      var p4 = pick(function (R) { var x = divPair(3, R, {}); return { a: x.a, b: x.b, key: 'e' + x.a + '/' + x.b }; }, R, recent), a4 = p4.a, b4 = p4.b;
      var q4 = { key: p4.key, kind: 'missing-equation', level: 4, a: a4, b: b4, mk: 'equation' };
      q4.text = 'A rectangle has an area of ' + fmt(a4) + ' and one side of ' + b4 + '. Which finds the other side?'; q4.say = say(q4.text); q4.eq = ['area ' + fmt(a4)];
      choiceQ(q4, [{ t: b4 + ' × ? = ' + fmt(a4), ok: true }, { t: fmt(a4) + ' × ' + b4 + ' = ?', tag: 'slip' }, { t: fmt(a4) + ' − ' + b4 + ' = ?', tag: 'slip' }], R);
      q4.explain = { steps: ['Area = side × side, so ' + b4 + ' × ? = ' + fmt(a4) + '.', 'That is the division ' + DV(a4, b4) + ' = ' + fmt(a4 / b4) + '.'], fig: html(PV({ a: a4, b: b4, full: true, strip: true })) };
      return q4;
    }
    var p = pick(function (R) { var x = divPair(Math.max(2, level), R, { len: pickOne([2, 3], R) }), n = pvParts(x.q).length, h = ri(0, n - 1, R); return { a: x.a, b: x.b, hi: h, key: 'm' + x.a + '/' + x.b + level + (level === 1 && n > 1 ? 'h' + h : '') }; }, R, recent);
    var a = p.a, b = p.b, q = a / b, parts = pvParts(q);
    if (level === 1 && parts.length > 1) {
      var hi = p.hi, x = parts[hi], q1 = { key: p.key, kind: 'missing-part', level: 1, a: a, b: b, ans: x, places: ['th', 'h', 't', 'o'], tools: [], mk: 'part', x: x, p: x * b };
      q1.text = 'The area model shows ' + DV(a, b) + '. What is the missing part of the side?'; q1.say = say(q1.text); q1.eq = [b + ' × ? = ' + fmt(x * b)];
      q1.check = function (v) { return v === x; }; q1.detect = function (v) { if (v === x) return null; if (v * 10 === x || v === x * 10 || v === x * b) return 'wrong-partial'; return 'slip'; }; q1.tip = tip;
      q1.fig = html(PV({ a: a, b: b, full: true, hideTop: [[0, hi]], mark: [[0, hi]] }));
      q1.explain = { steps: [b + ' × ? = ' + fmt(x * b) + '.', b + ' × ' + fmt(x) + ' = ' + fmt(x * b) + ', so the missing part is ' + fmt(x) + '.'] };
      return q1;
    }
    var qq = quotQ(a, b, { key: p.key, kind: 'missing-side', level: level, text: 'The area is ' + fmt(a) + ' and one side is ' + b + '. How long is the missing side?' });
    qq.eq = [b + ' × ? = ' + fmt(a)];
    var all = [[0, 0], [0, 1], [0, 2], [0, 3]];
    if (level <= 1) qq.fig = html(PV({ a: a, b: b, full: true, hideTop: all }));
    if (level === 2) reveal(qq, PV({ a: a, b: b, full: true, hideTop: all }));
    return qq;
  };
  // 3. sharing place-value disks: the trade (L1), each group's share of the next place (L2), a zero (L3), why trade (L4)
  function sharePair(R) {
    for (var g = 0; g < 100; g++) { var b = ri(2, 5, R), top = ri(b + 1, 9, R), next = ri(0, 9, R), one = ri(0, 9, R), left = top % b, avail = left * 10 + next; if (left && avail / b <= 6 && avail <= 22) return { a: top * 100 + next * 10 + one, b: b, top: top, next: next, left: left, avail: avail }; }
    return { a: 536, b: 4, top: 5, next: 3, left: 1, avail: 13 };
  }
  M.share = function (score, R, recent) {
    var level = lvl(score), p = pick(function (R) { var x = sharePair(R); x.key = 's' + x.a + '/' + x.b + level; return x; }, R, recent);
    var a = p.a, b = p.b, q = { key: p.key, kind: 'share', level: level, a: a, b: b, mk: 'share' };
    var leftW = p.left === 1 ? '1 hundred' : p.left + ' hundreds';
    if (level === 1 || level === 2) {
      var trade = level === 1, ans = trade ? p.avail : Math.floor(p.avail / b);
      q.ans = ans; q.places = ['t', 'o']; q.tools = []; q.mk = trade ? 'trade' : 'each'; q.avail = p.avail;
      q.text = trade ? 'Share ' + fmt(a) + ' among ' + b + '. Each group got ' + Math.floor(p.top / b) + ' hundred' + (Math.floor(p.top / b) > 1 ? 's' : '') + ' and ' + leftW + ' could not be shared. Trade for tens. How many tens are there to share now?'
        : 'Share ' + fmt(a) + ' among ' + b + '. After the trade there are ' + p.avail + ' tens. How many tens does each group get?';
      q.say = say(q.text); q.eq = [DV(a, b)];
      q.check = function (v) { return v === ans; };
      q.detect = trade ? function (v) { return v === ans ? null : v === p.next || v === p.left + p.next ? 'no-trade' : 'slip'; } : function (v) { return v === ans ? null : v === Math.floor(p.next / b) ? 'no-trade' : 'slip'; };
      q.tip = tip; q.fig = html(shareFig(a, b, 1));
      q.explain = { steps: [leftW + ' = ' + p.left * 10 + ' tens.', p.left * 10 + ' + ' + p.next + ' = ' + p.avail + ' tens to share.'].concat(trade ? [] : [p.avail + ' ÷ ' + b + ' = ' + qr(p.avail, b) + ': ' + ans + ' tens in each group.']), fig: html(shareFig(a, b, 2)) };
      return q;
    }
    if (level === 3) { // a zero: too few in the next place to share
      var pz = pick(function (R) { for (var g = 0; g < 60; g++) { var b = ri(3, 5, R), h = b * ri(1, 1, R), t = ri(0, b - 1, R), o = ri(0, 9, R); if (t * 10 + o >= b) return { a: h * 100 + t * 10 + o, b: b, t: t, key: 'z' + (h * 100 + t * 10 + o) + '/' + b }; } return { a: 412, b: 4, t: 1, key: 'z412/4' }; }, R, recent);
      var qz = { key: pz.key, kind: 'share-zero', level: 3, a: pz.a, b: pz.b, mk: 'zero' };
      qz.text = 'Share ' + fmt(pz.a) + ' among ' + pz.b + '. Each group gets 1 hundred. There ' + (pz.t === 1 ? 'is 1 ten' : 'are ' + pz.t + ' tens') + ' to share among ' + pz.b + ' groups. What goes in the tens place of the quotient?'; qz.say = say(qz.text); qz.eq = [DV(pz.a, pz.b)];
      choiceQ(qz, [{ t: '0', ok: true }, { t: 'Nothing: skip it', tag: 'zero-quotient' }, { t: String(pz.t || 1), tag: 'slip' }].filter(function (x, i, arr) { return arr.map(function (y) { return y.t; }).indexOf(x.t) === i; }), R);
      qz.fig = html(shareFig(pz.a, pz.b, 1));
      qz.explain = { steps: ['Too few tens to give each group one: each group gets 0 tens.', 'Write the 0: ' + DV(pz.a, pz.b) + ' = ' + qr(pz.a, pz.b) + '.'], fig: html(PV({ a: pz.a, b: pz.b, full: true, strip: true })) };
      return qz;
    }
    q.kind = 'share-why'; q.text = 'Share ' + fmt(a) + ' among ' + b + '. After sharing the hundreds, ' + leftW + ' ' + (p.left === 1 ? 'is' : 'are') + ' left. What should you do with ' + (p.left === 1 ? 'it' : 'them') + '?'; q.say = say(q.text); q.eq = [DV(a, b)];
    choiceQ(q, [{ t: 'Trade for tens and share them with the tens', ok: true }, { t: 'Keep ' + (p.left === 1 ? 'it' : 'them') + ' as the remainder', tag: 'no-trade' }, { t: 'Give ' + (p.left === 1 ? 'it' : 'them') + ' to the first group', tag: 'slip' }], R);
    q.explain = { steps: [leftW + ' = ' + p.left * 10 + ' tens.', 'Now share ' + p.avail + ' tens among ' + b + '. Only the ones at the very end can be a remainder.'], fig: html(shareFig(a, b, 1)) };
    return q;
  };
  // 4. dividing with no remainder, zeros in the quotient included; L4 an equal-sharing story
  var SHARE = [
    function (a, b) { return 'A date farm in Al-Qassim packs ' + fmt(a) + ' dates equally into ' + b + ' crates. How many dates go in each crate?'; },
    function (a, b) { return fmt(a) + ' people ride ' + b + ' Riyadh Metro trains, the same number on each. How many people are on each train?'; },
    function (a, b) { return 'A bakery in Jeddah bakes ' + fmt(a) + ' loaves in ' + b + ' days, the same each day. How many loaves a day?'; },
    function (a, b) { return 'AISR shares ' + fmt(a) + ' sheets of paper equally among ' + b + ' classes. How many sheets does each class get?'; }
  ];
  M.exact = function (score, R, recent) {
    var level = lvl(score), p = pick(function (R) { var x = divPair(level, R, { zero: R() < 0.5, len: level === 1 ? 2 : level === 2 ? pickOne([2, 3], R) : 3 }); return { a: x.a, b: x.b, c: ri(0, SHARE.length - 1, R), key: x.a + '/' + x.b }; }, R, recent);
    var q = quotQ(p.a, p.b, { key: p.key, kind: level === 4 ? 'story-exact' : 'exact', level: level, text: level === 4 ? SHARE[p.c](p.a, p.b) : 'Divide.' });
    var f = firstChunk(p.a, p.b), fq = f.g === p.a / p.b ? [] : [f.g];
    if (level === 1) q.fig = html(PV({ a: p.a, b: p.b, q: fq, strip: true, total: 'hide' }));
    if (level === 2) reveal(q, PV({ a: p.a, b: p.b, q: fq, strip: true, total: 'hide' }));
    return q;
  };
  // 5. remainders: the remainder (L1-L2), the right way to write it (L3), is it finished? (L4)
  M.remainder = function (score, R, recent) {
    var level = lvl(score), p = pick(function (R) { var x = divPair(level, R, { rem: true, len: level === 1 ? 1 : pickOne([2, 3], R) }); return { a: x.a, b: x.b, q: x.q, r: x.r, key: 'r' + x.a + '/' + x.b + level }; }, R, recent);
    var a = p.a, b = p.b, Qt = p.q, r = p.r, q = { key: p.key, kind: 'remainder', level: level, a: a, b: b, mk: 'rem' };
    q.explain = { steps: steps(a, b), fig: html(PV({ a: a, b: b, full: true, strip: true })) };
    if (level <= 2) {
      q.ans = r; q.places = ['t', 'o']; q.tools = []; q.mk = 'remdial';
      q.text = DV(a, b) + ' = ' + fmt(Qt) + ' R ?. What is the remainder?'; q.say = say(DV(a, b) + ' = ' + fmt(Qt) + ' remainder what? What is the remainder?'); q.eq = [DV(a, b), '=', fmt(Qt) + ' R ?'];
      q.check = function (v) { return v === r; }; q.detect = detR(a, b); q.tip = tip;
      if (level === 1) q.fig = html(words(b + ' × ' + fmt(Qt) + ' = ' + fmt(b * Qt)));
      else { var f2 = firstChunk(a, b); reveal(q, PV({ a: a, b: b, q: f2.g === Qt ? [] : [f2.g], strip: true, total: 'hide' })); }
      return q;
    }
    if (level === 3) {
      q.text = 'Which is the right way to write ' + DV(a, b) + '?'; q.say = say(q.text); q.eq = [DV(a, b), '=', '?'];
      choiceQ(q, [{ t: fmt(Qt) + ' R ' + r, ok: true }, { t: fmt(Qt - 1) + ' R ' + (r + b), tag: 'rem-too-big' }, { t: fmt(Qt) + '.' + r, tag: 'rem-decimal' }], R);
      q.mk = 'remform'; return q;
    }
    var nm = pickOne(['Dana', 'Omar', 'Hessa', 'Arjun'], R);
    q.kind = 'remainder-check'; q.text = nm + ' says ' + DV(a, b) + ' = ' + fmt(Qt - 1) + ' R ' + (r + b) + '. Is that finished?'; q.say = say(q.text); q.eq = [DV(a, b), '=', fmt(Qt - 1) + ' R ' + (r + b), '?'];
    choiceQ(q, [{ t: 'No: ' + (r + b) + ' is not less than ' + b + ', so another group fits', ok: true }, { t: 'Yes: it is finished', tag: 'rem-too-big' }], R);
    q.mk = 'remcheck'; return q;
  };
  // 6. what the remainder means: choose (L1-L2), a story to solve (L3-L4)
  var CTX = {
    up: [function (a, b) { return a + ' students go to Diriyah. A minibus takes ' + b + '. How many minibuses are needed?'; },
      function (a, b) { return 'A class needs ' + a + ' pencils. They come in packs of ' + b + '. How many packs must the teacher buy?'; },
      function (a, b) { return a + ' runners at AISR sports day need tents. A tent holds ' + b + '. How many tents are needed?'; }],
    drop: [function (a, b) { return a + ' dates are packed ' + b + ' to a box. How many full boxes are there?'; },
      function (a, b) { return 'A baker has ' + a + ' cookies. A tray holds ' + b + '. How many full trays can she make?'; },
      function (a, b) { return a + ' children make teams of ' + b + '. How many full teams are there?'; }],
    rem: [function (a, b) { return a + ' stickers are shared equally among ' + b + ' friends. How many stickers are left over?'; },
      function (a, b) { return a + ' children make teams of ' + b + '. How many children are not in a team?'; },
      function (a, b) { return a + ' dates are packed ' + b + ' to a box. How many dates are left over?'; }]
  };
  function ctxAns(a, b, t) { var q = Math.floor(a / b), r = a % b; return t === 'up' ? q + 1 : t === 'drop' ? q : r; }
  M.context = function (score, R, recent) {
    var level = lvl(score), p = pick(function (R) { var t = pickOne(['up', 'drop', 'rem'], R), x = divPair(level, R, { rem: true, len: level <= 2 ? pickOne([1, 2], R) : 2 }), c = ri(0, 2, R); return { a: x.a, b: x.b, t: t, c: c, key: 'c' + t + x.a + '/' + x.b + level }; }, R, recent);
    var a = p.a, b = p.b, t = p.t, Qt = Math.floor(a / b), r = a % b, ans = ctxAns(a, b, t), text = CTX[t][p.c](a, b), q = { key: p.key, kind: level <= 2 ? 'context' : 'story-context', level: level, a: a, b: b, mk: 'ctx', t: t };
    var why = { up: 'The ' + r + ' left over still need one more, so round up: ' + (Qt + 1) + '.', drop: 'Only full groups count, so drop the ' + r + ' left over: ' + Qt + '.', rem: 'The question asks what is left over: ' + r + '.' }[t];
    q.explain = { steps: [DV(a, b) + ' = ' + qr(a, b) + '.', why] };
    if (level <= 2) {
      q.text = text + (level === 1 ? ' (' + DV(a, b) + ' = ' + qr(a, b) + ')' : ''); q.say = say(q.text); q.eq = [DV(a, b), '=', qr(a, b)];
      choiceQ(q, [{ t: String(Qt + 1), ok: t === 'up', tag: 'context-rem' }, { t: String(Qt), ok: t === 'drop', tag: 'context-rem' }, { t: String(r), ok: t === 'rem', tag: 'context-rem' }].filter(function (x, i, arr) { return arr.map(function (y) { return y.t; }).indexOf(x.t) === i; }), R);
      if (q.choices.length < 3 || q.ans < 0) return M.context(Math.min(39, score), R, recent.concat([p.key]));
      q.ansVal = ans; return q;
    }
    q.text = text; q.say = say(text); q.eq = [DV(a, b)]; q.ans = ans; q.places = t === 'rem' ? ['t', 'o'] : ['th', 'h', 't', 'o']; q.tools = [];
    var dq = detQ(a, b), dr = detR(a, b);
    q.check = function (v) { return v === ans; };
    q.detect = function (v) { if (v === ans) return null; if ((t === 'up' && v === Qt) || (t === 'drop' && v === Qt + 1) || (t === 'rem' && (v === Qt || v === Qt + 1))) return 'context-rem'; return t === 'rem' ? dr(v) || 'slip' : dq(v) || 'slip'; };
    q.tip = tip; q.ansVal = ans;
    if (level === 3) reveal(q, PV({ a: a, b: b, full: true, strip: true }), 'Show me the division');
    return q;
  };
  // 7. estimate and check: estimate (L1), multiply back (L2), is it reasonable? (L3), in a story (L4)
  M.check = function (score, R, recent) {
    var level = lvl(score), p = pick(function (R) { var x = divPair(3, R, { rem: R() < 0.5 && level === 2, len: 3, minA: 200 }); return { a: x.a, b: x.b, key: 'k' + x.a + '/' + x.b + level, big: R() < 0.5, right: R() < 0.4 }; }, R, recent);
    var a = p.a, b = p.b, Qt = Math.floor(a / b), r = a % b, e = round1(Qt), q = { key: p.key, kind: 'estimate', level: level, a: a, b: b, mk: 'est', e: e };
    q.explain = { steps: ['Use a fact you know: ' + b + ' × ' + fmt(e) + ' = ' + fmt(b * e) + ', close to ' + fmt(a) + '.', 'So ' + DV(a, b) + ' is about ' + fmt(e) + '. In fact it is ' + qr(a, b) + '.'] };
    if (level === 1) {
      q.text = 'About how big is ' + DV(a, b) + '? Use a multiplication you know.'; q.say = say(q.text); q.eq = [DV(a, b), '≈', '?'];
      choiceQ(q, [{ t: fmt(e), ok: true }, { t: fmt(e * 10), tag: 'no-estimate' }, { t: fmt(e / 10), tag: 'no-estimate' }], R);
      q.fig = html(words(b + ' × ' + fmt(e) + ' = ' + fmt(b * e)));
      return q;
    }
    if (level === 2) {
      q.kind = 'check'; q.mk = 'mult'; q.ans = a; q.places = ['th', 'h', 't', 'o']; q.tools = [];
      q.text = 'Check ' + DV(a, b) + ' = ' + qr(a, b) + '. Work out ' + fmt(Qt) + ' × ' + b + (r ? ' + ' + r : '') + '.'; q.say = say(q.text); q.eq = [fmt(Qt) + ' × ' + b + (r ? ' + ' + r : ''), '=', '?'];
      q.check = function (v) { return v === a; }; q.detect = function (v) { return v === a ? null : v === Qt * b && r ? 'no-estimate' : 'slip'; }; q.tip = tip;
      q.explain = { steps: [fmt(Qt) + ' × ' + b + ' = ' + fmt(Qt * b) + '.'].concat(r ? [fmt(Qt * b) + ' + ' + r + ' = ' + fmt(a) + '.'] : []).concat(['Back to ' + fmt(a) + ', so the division is right.']) };
      return q;
    }
    var claimed = p.right ? Qt : p.big ? Qt * 10 : Math.max(1, Math.round(Qt / 10)), ok = claimed === Qt;
    q.claimed = claimed; q.kind = level === 4 ? 'estimate-story' : 'estimate-reason'; q.eq = [DV(a, b), '=', fmt(claimed), '?'];
    q.text = (level === 4 ? 'Maya shares ' + fmt(a) + ' beads equally among ' + b + ' bags and says each bag has ' + fmt(claimed) + '.' : 'Faisal says ' + DV(a, b) + ' = ' + fmt(claimed) + '.') + ' Is that reasonable?'; q.say = say(q.text);
    choiceQ(q, ok ? [{ t: 'Yes: it is close to ' + fmt(e), ok: true }, { t: 'No: it is too far from ' + fmt(e), tag: 'no-estimate' }] : [{ t: 'No: it should be near ' + fmt(e), ok: true }, { t: 'Yes: it looks right', tag: 'no-estimate' }], R);
    return q;
  };
  // 8. find the mistake: who is right? (L1-L3), what went wrong? (L4)
  var NAMES = ['Omar', 'Lina', 'Sam', 'Noura', 'Rami', 'Hessa', 'Arjun', 'Mei'];
  M.mistake = function (score, R, recent) {
    var level = lvl(score), p = pick(function (R) { var x = divPair(Math.max(2, level), R, { zero: R() < 0.6, rem: R() < 0.5, len: 3 }); return { a: x.a, b: x.b, key: 'w' + x.a + '/' + x.b + (level === 4 ? 'w' : '') }; }, R, recent);
    var a = p.a, b = p.b, Qt = Math.floor(a / b), r = a % b, Rs = function (v, rr) { return fmt(v) + (rr ? ' R ' + rr : ''); };
    var wrongs = [];
    var nz = String(Qt).replace(/0/g, ''); if (nz !== String(Qt)) wrongs.push({ t: Rs(+nz, r), tag: 'zero-quotient', why: 'Left out a zero in the quotient' });
    wrongs.push({ t: Rs(Qt - 1, r + b), tag: 'rem-too-big', why: 'Stopped with a remainder that is too big' });
    if (r) wrongs.push({ t: fmt(Qt) + '.' + r, tag: 'rem-decimal', why: 'Wrote the remainder as a decimal' });
    wrongs.push({ t: Rs(Qt * 10, r), tag: 'wrong-partial', why: 'Took away the wrong partial product' });
    var q = { key: p.key, kind: 'mistake', level: level, a: a, b: b, mk: 'mistake' };
    if (level === 4) {
      var w = wrongs[0], others = ['Left out a zero in the quotient', 'Stopped with a remainder that is too big', 'Wrote the remainder as a decimal', 'Took away the wrong partial product'].filter(function (x) { return x !== w.why; }).slice(0, 2);
      q.text = pickOne(NAMES, R) + ' says ' + DV(a, b) + ' = ' + w.t + '. What went wrong?'; q.say = say(q.text); q.eq = [DV(a, b), '=', w.t, '?']; q.why = w.tag;
      choiceQ(q, [{ t: w.why, ok: true }].concat(others.map(function (t) { return { t: t, tag: 'slip' }; })), R);
      q.explain = { steps: steps(a, b).slice(1), fig: html(PV({ a: a, b: b, full: true, strip: true })) };
      return q;
    }
    var nm = shuffle(NAMES, R).slice(0, 3), list = [{ t: nm[0] + ': ' + qr(a, b), ok: true }].concat(wrongs.slice(0, 2).map(function (x, i) { return { t: nm[i + 1] + ': ' + x.t, tag: x.tag }; }));
    q.text = 'Three students worked out ' + DV(a, b) + '. Who is right?'; q.say = say(q.text); q.eq = [DV(a, b), '=', '?'];
    choiceQ(q, list, R);
    if (level === 1) q.fig = html(PV({ a: a, b: b, full: true, hideTop: [[0, 0], [0, 1], [0, 2], [0, 3]] }));
    if (level === 2) reveal(q, PV({ a: a, b: b, full: true, hideTop: [[0, 0], [0, 1], [0, 2], [0, 3]] }));
    q.explain = { steps: steps(a, b).slice(1).concat(['So ' + nm[0] + ' is right.']), fig: html(PV({ a: a, b: b, full: true, strip: true })) };
    return q;
  };
  function audit(q) {
    var Qt = Math.floor(q.a / q.b), r = q.a % q.b;
    if (q.mk === 'quot' && q.ans !== Qt) return 'quotient key';
    if (q.mk === 'groups' && q.ans * q.b !== q.a) return 'groups key';
    if (q.mk === 'part' && q.ans * q.b !== q.p) return 'missing part key';
    if (q.mk === 'first' && q.choices[q.ans].indexOf(fmt(firstChunk(q.a, q.b).g) + ' groups') !== 0) return 'first chunk key';
    if (q.mk === 'equation' && q.choices[q.ans] !== q.b + ' × ? = ' + fmt(q.a)) return 'equation key';
    if (q.mk === 'trade' && q.ans !== q.avail) return 'trade key';
    if (q.mk === 'each' && q.ans !== Math.floor(q.avail / q.b)) return 'share key';
    if (q.mk === 'zero' && q.choices[q.ans] !== '0') return 'zero key';
    if (q.mk === 'remdial' && q.ans !== r) return 'remainder key';
    if ((q.mk === 'remdial' || q.mk === 'remform' || q.mk === 'rem') && !r) return 'no remainder';
    if (q.mk === 'remform' && q.choices[q.ans] !== fmt(Qt) + ' R ' + r) return 'remainder form key';
    if (q.mk === 'remcheck' && !/^No/.test(q.choices[q.ans])) return 'finished key';
    if (q.mk === 'ctx') { if (!r) return 'context needs a remainder'; var want = ctxAns(q.a, q.b, q.t); if (q.input === 'choice' ? +q.choices[q.ans] !== want : q.ans !== want) return 'context key'; }
    if (q.mk === 'est' && q.claimed == null && q.choices[q.ans] !== fmt(q.e)) return 'estimate key';
    if (q.mk === 'est' && q.claimed != null && /^Yes/.test(q.choices[q.ans]) !== (q.claimed === Qt)) return 'reasonable key';
    if (q.mk === 'mult' && q.ans !== q.a) return 'check key';
    if (q.mk === 'mistake' && q.level < 4 && !new RegExp(': ' + qr(q.a, q.b).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$').test(q.choices[q.ans])) return 'mistake key';
    if (q.places && String(q.ans).length > q.places.length) return 'dial too small';
    return '';
  }

  /* ---------- whiteboard ink (600 × 340 board) ---------- */
  function T(x, y, txt, cls, anchor) { return { t: 'text', x: x, y: y, 'text-anchor': anchor || 'middle', cls: cls == null ? '' : cls, txt: String(txt) }; }
  function ring(x, y, w, h) { return { t: 'rect', x: x, y: y, width: w, height: h, rx: 12, cls: 'ring' }; }
  function line(x1, y1, x2, y2, cls) { return { t: 'line', x1: x1, y1: y1, x2: x2, y2: y2, cls: cls || 'axis' }; }
  // the area model built as a missing side, with the partial-quotients record. fade: 'full' | 'symbols'
  function divBoard(a, b, fade) {
    var q = Math.floor(a / b), r = a % b, parts = pvParts(q), X0 = 60, Y0 = 92, W = 300, H = 120, total = parts.reduce(function (s, v) { return s + v; }, 0) + r / b;
    var ws = parts.map(function (g) { return Math.max(62, W * g / total); }); if (r) ws.push(Math.max(44, W * (r / b) / total));
    var k = W / ws.reduce(function (s, v) { return s + v; }, 0); ws = ws.map(function (w) { return w * k; });
    var xs = [X0]; ws.forEach(function (w) { xs.push(xs[xs.length - 1] + w); });
    var outline = { t: 'rect', x: X0, y: Y0, width: W, height: H, cls: 'axis' }, setup = [outline, T(X0 - 12, Y0 + H / 2 + 8, b, 'small', 'end'), T(X0 + W / 2, Y0 - 34, '? (the missing side)', 'tick')];
    var rx = 505, ry = 46, dy = 27, rec = [T(rx, ry, fmt(a), 'small', 'end')], left = a, chunkSteps = [];
    parts.forEach(function (g, i) {
      left -= g * b; var y1 = ry + (2 * i + 1) * dy, y2 = y1 + dy, cx = (xs[i] + xs[i + 1]) / 2;
      var gb = fmt(g) + ' × ' + b, area = [T(cx, Y0 - 10, fmt(g), 'small')].concat(xs[i + 1] - xs[i] >= gb.length * 10 + 12 ? [T(cx, Y0 + H / 2 - 4, gb, 'tick')] : [], [T(cx, Y0 + H / 2 + 24, fmt(g * b), 'small good')]) /* a column too narrow for 'g × b' shows just the product (the record says g × b) */, recI = [T(rx - 72, y1, '−', 'small', 'end'), T(rx, y1, fmt(g * b), 'small', 'end'), T(rx + 7, y1, fmt(g) + ' × ' + b, 'tick', 'start'), line(rx - 80, y1 + 6, rx + 2, y1 + 6), T(rx, y2, fmt(left), 'small', 'end')];
      if (i < parts.length - 1 || r) area.push(line(xs[i + 1], Y0, xs[i + 1], Y0 + H, 'hop back'));
      chunkSteps.push({ say: 'How many groups of ' + b + ' can I take? ' + fmt(g) + ' group' + (g > 1 ? 's' : '') + ' use ' + fmt(g * b) + '. ' + fmt(left + g * b) + ' − ' + fmt(g * b) + ' = ' + fmt(left) + ' left.', area: area, rec: recI, ink: area.concat(recI) });
    });
    var yEnd = ry + (2 * parts.length + 1) * dy;
    var remInk = r ? [ring(xs[xs.length - 2] + 3, Y0 + 3, ws[ws.length - 1] - 6, H - 6), T((xs[xs.length - 2] + xs[xs.length - 1]) / 2, Y0 + H / 2 + 8, 'R ' + r, 'small red'), T(rx + 7, ry + 2 * parts.length * dy, 'R', 'tick', 'start')] : [];
    var remSay = r ? 'Only ' + r + ' is left, less than ' + b + ': no more groups fit. That is the remainder.' : 'Nothing is left over.';
    var sum = [T(300, 262, DV(a, b) + ' = ' + (parts.length > 1 ? parts.map(fmt).join(' + ') + ' = ' : '') + qr(a, b), 'lab good')];
    var chk = [T(300, 312, 'Check: ' + fmt(q) + ' × ' + b + (r ? ' + ' + r : '') + ' = ' + fmt(a), 'lab')];
    var out = [];
    if (fade === 'symbols') {
      out.push({ say: 'Let’s work out ' + DV(a, b) + ' with the partial-quotients record first.', ink: [rec[0]] });
      chunkSteps.forEach(function (st) { out.push({ say: st.say, ink: st.rec }); });
      out.push({ say: remSay + ' Add the partial quotients: ' + qr(a, b) + '.', ink: sum.concat(r ? [remInk[2]] : []) });
      out.push({ say: 'The area model shows the same thing: one column for each line of the record.', ink: setup.concat(chunkSteps.reduce(function (acc, st) { return acc.concat(st.area); }, []), remInk.slice(0, 2)) });
      out.push({ say: 'Check with multiplication: ' + fmt(q) + ' × ' + b + (r ? ' + ' + r : '') + ' = ' + fmt(a) + '.', ink: chk });
      return out;
    }
    out.push({ say: 'Let’s work out ' + DV(a, b) + '. It asks: ' + b + ' × what = ' + fmt(a) + '? Draw a rectangle with one side ' + b + ' and an area of ' + fmt(a) + '.', ink: setup.concat([T(X0 + W / 2, Y0 + H / 2 + 8, 'area ' + fmt(a), 'lab')], rec) });
    out.push.apply(out, chunkSteps.map(function (st, i) { return i ? st : { say: st.say, ink: [{ t: 'rect', x: X0 + 2, y: Y0 + 2, width: W - 4, height: H - 4, cls: 'axis', style: 'fill:#FDFDFB;stroke:none' }].concat(st.ink) }; }));
    out.push({ say: remSay, ink: remInk });
    out.push({ say: 'Add the partial quotients for the missing side: ' + qr(a, b) + '.', ink: sum });
    out.push({ say: 'Check with multiplication: ' + fmt(q) + ' × ' + b + (r ? ' + ' + r : '') + ' = ' + fmt(a) + '.', ink: chk });
    return out;
  }
  // sharing disks: one disk per place in each group with its count, the trade, then the next place
  function shareBoard(a, b) {
    var s = String(a), L = s.length, gw = Math.min(130, (560 - 10 * (b - 1)) / b), gx = (600 - (gw * b + 10 * (b - 1))) / 2, Y = 70, gh = 30 + 34 * L, steps = [], carry = 0;
    var boxes = []; for (var g = 0; g < b; g++) boxes.push({ t: 'rect', x: gx + g * (gw + 10), y: Y, width: gw, height: gh, rx: 12, cls: 'axis' });
    steps.push({ say: 'Let’s share ' + fmt(a) + ' among ' + b + ' groups with place-value disks. Start with the biggest place.', ink: boxes.concat([T(300, 40, fmt(a) + ' = ' + s.split('').map(function (d, i) { return d + ' ' + ['ones', 'tens', 'hundreds', 'thousands'][L - 1 - i]; }).join(', '), 'tick')]) });
    var names = ['ones', 'tens', 'hundreds', 'thousands'], vals = ['1', '10', '100', '1000'];
    for (var i = 0; i < L; i++) {
      var k = L - 1 - i, avail = +s[i] + carry * 10, per = Math.floor(avail / b), left = avail - per * b, y = Y + 32 + i * 34, ink = [];
      for (var g2 = 0; g2 < b; g2++) ink.push(T(gx + g2 * (gw + 10) + gw / 2, y, per + ' × ' + vals[k], per ? 'tick' : 'small red'));
      var sayT = (carry ? 'With the trade there are ' + avail + ' ' + names[k] + '. ' : avail + ' ' + names[k] + '. ') + 'Each group gets ' + per + (per === 0 ? ': write a 0 in this place.' : '.');
      if (left && k) { sayT += ' ' + left + ' ' + (left === 1 ? names[k].slice(0, -1) : names[k]) + ' left: trade for ' + left * 10 + ' ' + names[k - 1] + '.'; ink.push(T(300, Y + gh + 26 + i * 26, left + ' ' + names[k] + ' → ' + left * 10 + ' ' + names[k - 1], 'small red')); }
      steps.push({ say: sayT, ink: ink }); carry = left;
    }
    var q = Math.floor(a / b), r = a % b;
    steps.push({ say: 'Each group has ' + fmt(q) + (r ? ', and ' + r + ' is left over: the remainder.' : ', with nothing left over.'), ink: [T(300, 318, DV(a, b) + ' = ' + qr(a, b), 'lab good')] });
    return steps;
  }
  function contextBoard(a, b, t) {
    var q = Math.floor(a / b), r = a % b, n = Math.min(q, 10), w = 40, gx = 300 - (n + 1) * (w + 6) / 2, ink = [];
    for (var i = 0; i < n; i++) ink.push({ t: 'rect', x: gx + i * (w + 6), y: 130, width: w, height: 40, rx: 6, cls: 'axis' });
    var part = { t: 'rect', x: gx + n * (w + 6), y: 130, width: w, height: 40, rx: 6, cls: 'hop back' };
    var ans = ctxAns(a, b, t), story = { up: a + ' people, ' + b + ' in each car: how many cars?', drop: a + ' dates, ' + b + ' in a box: how many full boxes?', rem: a + ' dates, ' + b + ' in a box: how many left over?' }[t];
    var why = { up: 'The ' + r + ' left over still need a car, so we need one more: ' + ans + '.', drop: 'The ' + r + ' left over do not fill a box, so only ' + ans + ' full boxes.', rem: 'The question asks what is left: ' + ans + '.' }[t];
    return [
      { say: 'Let’s solve: ' + story, ink: [T(300, 50, story, 'tick')] },
      { say: 'Divide: ' + DV(a, b) + ' = ' + qr(a, b) + '.', ink: [T(300, 100, DV(a, b) + ' = ' + qr(a, b), '')] },
      { say: fmt(q) + ' full groups of ' + b + (q > n ? ' (only some are drawn)' : '') + ', and ' + r + ' left over in a group that is not full.', ink: ink.concat([part, T(part.x + w / 2, 158, r, 'small red'), T(300, 200, q > n ? fmt(q) + ' full groups' : '', 'tick')]) },
      { say: why, ink: [T(300, 270, 'Answer: ' + ans, 'big good'), ring(190, 228, 220, 60)] }];
  }
  function estBoard(a, b) {
    var q = Math.floor(a / b), r = a % b, e = round1(q), lo = e, hi = e + Math.pow(10, String(e).length - 1);
    if (b * lo > a) { hi = lo; lo = lo - Math.pow(10, String(e).length - 1); }
    return [
      { say: 'Let’s estimate ' + DV(a, b) + ' before dividing.', ink: [T(300, 60, DV(a, b), 'big')] },
      { say: 'Use multiplications you know: ' + b + ' × ' + fmt(lo) + ' = ' + fmt(b * lo) + ' and ' + b + ' × ' + fmt(hi) + ' = ' + fmt(b * hi) + '.', ink: [T(300, 130, b + ' × ' + fmt(lo) + ' = ' + fmt(b * lo) + '      ' + b + ' × ' + fmt(hi) + ' = ' + fmt(b * hi), '')] },
      { say: fmt(a) + ' is between them, so the quotient is between ' + fmt(lo) + ' and ' + fmt(hi) + '.', ink: [T(300, 195, 'between ' + fmt(lo) + ' and ' + fmt(hi), 'good'), ring(170, 162, 260, 48)] },
      { say: 'In fact ' + DV(a, b) + ' = ' + qr(a, b) + '. Check: ' + fmt(q) + ' × ' + b + (r ? ' + ' + r : '') + ' = ' + fmt(a) + '.', ink: [T(300, 270, DV(a, b) + ' = ' + qr(a, b), 'lab good'), T(300, 315, fmt(q) + ' × ' + b + (r ? ' + ' + r : '') + ' = ' + fmt(a), 'tick')] }];
  }
  // an incorrect example to critique: Sam dropped the zero (or stopped with a remainder too big)
  function mistakeBoard(a, b) {
    var q = Math.floor(a / b), r = a % b, nz = String(q).replace(/0/g, ''), body = divBoard(a, b, 'full');
    if (nz !== String(q)) {
      return [{ say: 'Sam says ' + DV(a, b) + ' = ' + fmt(+nz) + (r ? ' R ' + r : '') + '. Let’s check by multiplying: ' + fmt(+nz) + ' × ' + b + ' = ' + fmt(+nz * b) + ', far from ' + fmt(a) + '.', ink: [T(300, 30, DV(a, b) + ' = ' + fmt(+nz) + (r ? ' R ' + r : '') + ' ?', 'small red')] }]
        .concat(body.slice(0, body.length - 1), [{ say: 'Sam skipped a place where no group fit. That place needs a 0: ' + qr(a, b) + '.', ink: [T(300, 312, 'The 0 keeps each digit in its place.', 'lab red')] }]);
    }
    return [{ say: 'Sam says ' + DV(a, b) + ' = ' + fmt(q - 1) + ' R ' + (r + b) + '. Is he finished?', ink: [T(300, 30, DV(a, b) + ' = ' + fmt(q - 1) + ' R ' + (r + b) + ' ?', 'small red')] }]
      .concat(body.slice(0, body.length - 1), [{ say: (r + b) + ' is not less than ' + b + ', so another group fitted. The remainder is always smaller than the divisor: ' + qr(a, b) + '.', ink: [T(300, 312, 'remainder < divisor', 'lab red')] }]);
  }
  function groupsBoard(g, b) {
    var lead = +String(g)[0], unit = ['ones', 'tens', 'hundreds', 'thousands'][String(g).length - 1], A = g * b;
    return [
      { say: 'How many groups of ' + b + ' are in ' + fmt(A) + '?', ink: [T(300, 70, fmt(A) + ' ÷ ' + b, 'big')] },
      { say: 'Use a fact: ' + b + ' × ' + lead + ' = ' + b * lead + '.', ink: [T(300, 140, b + ' × ' + lead + ' = ' + b * lead, '')] },
      { say: fmt(A) + ' is ' + b * lead + ' ' + unit + ', so ' + b + ' × ' + lead + ' ' + unit + ' = ' + fmt(A) + '.', ink: [T(300, 205, b + ' × ' + lead + ' ' + unit + ' = ' + b * lead + ' ' + unit, '')] },
      { say: 'That is ' + fmt(g) + ' groups. Say the groups, then multiply: ' + fmt(g) + ' groups of ' + b + ' is ' + fmt(A) + '.', ink: [T(300, 280, fmt(g) + ' groups', 'big good'), ring(200, 240, 200, 58)] }];
  }
  function boardAudit(B) {
    var bad = '';
    B.steps.forEach(function (s) { s.ink.forEach(function (sh) { var xs = [sh.x, sh.x1, sh.x2, sh.cx].filter(function (v) { return v != null; }), ys = [sh.y, sh.y1, sh.y2, sh.cy].filter(function (v) { return v != null; }); if (sh.width != null) xs.push(sh.x + sh.width); if (sh.height != null) ys.push(sh.y + sh.height); if (xs.some(function (v) { return v < -1 || v > 601 || isNaN(v); }) || ys.some(function (v) { return v < -1 || v > 341 || isNaN(v); })) bad = 'shape off the board'; }); });
    return bad;
  }
  // a whiteboard for a question: similar numbers, never the question's own
  function boardFor(q, R) {
    function other(o) { for (var g = 0; g < 40; g++) { var x = divPair(2, R, o); if (!(x.a === q.a && x.b === q.b)) return x; } return divPair(2, R, o); }
    if (q.mk === 'groups' || q.mk === 'first') { var g, b; for (var h = 0; h < 30; h++) { g = ri(2, 9, R) * pickOne([10, 100], R); b = ri(2, 9, R); if (g * b !== q.a) break; } return { title: 'How many groups?', steps: groupsBoard(g, b) }; }
    if (q.mk === 'trade' || q.mk === 'each' || q.mk === 'zero' || q.mk === 'share') { for (var k = 0; k < 40; k++) { var x = other({ len: 3, rem: R() < 0.5 }); if (x.b <= 5 && x.a < 1000 && x.a !== q.a) return { title: 'Share the disks', steps: shareBoard(x.a, x.b) }; } return { title: 'Share the disks', steps: shareBoard(524, 4) }; }
    if (q.mk === 'ctx') { var c = other({ rem: true, len: 2 }); return { title: 'What does the remainder mean?', steps: contextBoard(c.a, c.b, q.t) }; }
    if (q.mk === 'est' || q.mk === 'mult') { var e = other({ len: 3, rem: true }); return { title: 'Estimate and check', steps: estBoard(e.a, e.b) }; }
    if (q.mk === 'mistake' || q.mk === 'remcheck') { var m = other({ len: 3, zero: q.mk === 'mistake', rem: q.mk === 'remcheck' }); return { title: 'Find the mistake', steps: mistakeBoard(m.a, m.b) }; }
    var d = other({ len: pickOne([2, 3], R), zero: R() < 0.4, rem: q.mk === 'remdial' || q.mk === 'remform' || q.mk === 'rem' || R() < 0.3 });
    return { title: 'The missing side', steps: divBoard(d.a, d.b, (q.level || 1) >= 3 ? 'symbols' : 'full') };
  }

  window.G23G4D = { ri: ri, pickOne: pickOne, shuffle: shuffle, pick: pick, fmt: fmt, DV: DV, qr: qr, pvParts: pvParts, round1: round1, wrongQ: wrongQ, tip: tip, firstChunk: firstChunk,
    PV: PV, html: html, reveal: reveal, shareFig: shareFig, divPair: divPair, quotQ: quotQ, M: M, audit: audit, divBoard: divBoard, shareBoard: shareBoard, contextBoard: contextBoard, estBoard: estBoard, mistakeBoard: mistakeBoard, groupsBoard: groupsBoard, boardAudit: boardAudit, boardFor: boardFor };
})();
