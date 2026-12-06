/* Shared kit for the g4-mult Practice to 100 skills (g23/practice/g4-mult/*.js): numbers and place-value parts, the
   lesson's misconception tags and tips (so practice slips and lesson evidence speak the same language), the error
   analysis that reads a wrong product, one question maker per skill (the mixed review draws on all of them), pictures
   (G23Fig.pvarea, guarded so the checker can run without a DOM) and whiteboard sketches: the area model drawn and
   filled cell by cell, the written record beside it with each line labelled by its cell, and an estimate as the check.
   Exposed as window.G23G4M. Our own questions.
   Levels follow MANIPULATIVES-RESEARCH.md (Grade 4 multi-digit multiplication): L1 area model shown with its cells
   labelled, L2 model on request, L3 symbols only, L4 a word context or a reason; the mixed review is the interleaving
   level. */
(function () {
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pickOne(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pick(gen, R, recent) { for (var g = 0; g < 150; g++) { var p = gen(R); if (p && recent.indexOf(p.key) < 0) return p; } return gen(R); }
  function fmt(n) { var s = String(n); return s.length > 3 ? s.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : s; }
  function X(a, b) { return fmt(a) + ' × ' + fmt(b); }
  function parts(n) { var s = String(n), out = []; for (var i = 0; i < s.length; i++) { var v = +s[i] * Math.pow(10, s.length - 1 - i); if (v) out.push(v); } return out; }
  function lead(x) { return +String(x)[0]; }
  function cellsOf(a, b) { var out = []; parts(b).forEach(function (y) { parts(a).forEach(function (x) { out.push({ x: x, y: y, p: x * y }); }); }); return out; }
  function round1(n) { var p = Math.pow(10, String(n).length - 1); return Math.round(n / p) * p; }
  function noCarrySum(list) { var mx = Math.max.apply(null, list.map(function (v) { return String(v).length; })), out = 0; for (var k = 0; k < mx; k++) { var d = 0; list.forEach(function (v) { d += Math.floor(v / Math.pow(10, k)) % 10; }); out += (d % 10) * Math.pow(10, k); } return out; }
  function say(t) { return String(t).replace(/(\d),(\d{3})/g, '$1$2').replace(/≈/g, ' is about '); }
  // every wrong product the research's errors would give, read from the two factors (the lesson module has the same)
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
    if (b < 10) {
      ap.forEach(function (x) { put(T - x * b + x, 'one-part'); put(x * b, 'one-part'); });
      put(+String(a).split('').map(function (d) { return String(+d * b); }).join(''), 'digits');
      put(forgotTrade(a, b), 'trade-error');
      var s = String(a), res = [], c = 0; for (var j = s.length - 1; j >= 0; j--) { var p = (+s[j] + c) * b; res.unshift(j ? String(p % 10) : String(p)); c = Math.floor(p / 10); } put(+res.join(''), 'trade-error');
    }
    put(noCarrySum(cs.map(function (q) { return q.p; })), 'add-parts');
    return m;
  }
  function forgotTrade(a, b) { var s = String(a), out = []; for (var i = s.length - 1; i >= 0; i--) { var p = +s[i] * b; out.unshift(i ? String(p % 10) : String(p)); } return +out.join(''); }
  function hasTrade(a, b) { return forgotTrade(a, b) !== a * b; }

  /* ---------- tags and tips ---------- */
  function tip(tag) {
    return {
      'missing-cross': 'Every part of one number multiplies every part of the other. Two-digit times two-digit has four partial products, not two.',
      'place-value': 'Keep the place value: 3 × 40 is 3 × 4 tens = 12 tens = 120. Tens times tens gives hundreds.',
      'added-parts': 'In each cell, multiply the two parts. 20 × 4 is 80, not 20 + 4.',
      'one-part': 'Multiply every part of the number, not just one. Then add all the partial products.',
      'digits': 'Don’t write the digit products side by side. Give each one its place value, then add: 80 + 12 = 92.',
      'trade-error': 'A trade is a group of ten moved to the next place. Add it after you multiply that place, not before, and don’t forget it.',
      'add-parts': 'The partial products are right. Add them again carefully, one place at a time, with trades.',
      'no-estimate': 'Round each number and multiply. The answer should be near your estimate.',
      'slip': 'So close! Check each partial product, then the adding.'
    }[tag] || '';
  }
  function detector(a, b) { var m = wrongs(a, b); return function (v) { return v === a * b ? null : m[v] || 'slip'; }; }

  /* ---------- pictures (nodes built when shown) ---------- */
  function PV(o) { return window.G23Fig && G23Fig.pvarea ? G23Fig.pvarea(o) : ''; }
  function html(h) { return { node: function () { var d = document.createElement('div'); d.className = 'g4m-fig'; d.style.cssText = 'width:100%;max-width:600px;margin:0 auto;text-align:center'; d.innerHTML = h; return d; } }; }
  function reveal(q, h, label) {
    q.fig = { node: function () { var box = document.createElement('div'), pic = html(h).node(), b = document.createElement('button'); box.style.cssText = 'width:100%;text-align:center'; b.type = 'button'; b.className = 'g23-toolbtn'; b.textContent = '👀 ' + (label || 'Show the area model'); b.onclick = function () { b.remove(); box.appendChild(pic); }; box.appendChild(b); return box; } };
    return q;
  }
  function recHTML(a, b, hide) {
    var lines = cellsOf(a, b).reverse(), h = '<table class="pva-rec" style="margin:0 auto;font-size:22px"><tbody><tr><td></td><td class="pva-rn">' + fmt(a) + '</td><td></td></tr><tr class="pva-rl"><td class="pva-rop">×</td><td class="pva-rn">' + fmt(b) + '</td><td></td></tr>';
    lines.forEach(function (q, i) { h += '<tr><td></td><td class="pva-rn"' + (i === hide ? ' style="color:#B03A2E"' : '') + '>' + (i === hide ? '?' : fmt(q.p)) + '</td><td class="pva-rw">' + X(q.x, q.y) + '</td></tr>'; });
    return h + '<tr class="pva-rt"><td></td><td class="pva-rn">' + (hide != null ? '?' : fmt(a * b)) + '</td><td></td></tr></tbody></table>';
  }

  /* ---------- numbers ---------- */
  function noZeroNum(len, R) { var s = String(ri(1, 9, R)); for (var i = 1; i < len; i++) s += ri(R() < 0.15 && i < len - 1 ? 0 : 1, 9, R); return +s; }
  function oneDigitPair(level, R) { // a × b with b one digit, product under 10,000
    for (var g = 0; g < 80; g++) { var len = level <= 1 ? pickOne([2, 3], R) : level === 2 ? pickOne([2, 3, 3, 4], R) : pickOne([3, 4, 4], R), a = noZeroNum(len, R), b = ri(2, 9, R); if (a * b < 10000 && (len < 4 || a < 5000)) return [a, b]; }
    return [236, 4];
  }
  function twoDigitPair(R) { for (var g = 0; g < 50; g++) { var a = ri(12, 98, R), b = ri(12, 98, R); if (a % 10 && b % 10 && a !== b) return [a, b]; } return [23, 14]; }

  /* ---------- a product question (dial) ---------- */
  function prodQ(a, b, o) {
    o = o || {}; var cs = cellsOf(a, b), T = a * b;
    var q = { key: o.key || a + 'x' + b, kind: o.kind || 'product', level: o.level || 1, a: a, b: b, ans: T, places: ['th', 'h', 't', 'o'], tools: [], mk: 'prod' };
    q.eq = [X(a, b), '=', '?']; q.text = o.text || 'Multiply.'; q.say = say(o.say || o.text || X(a, b) + ' = ?');
    q.check = function (v) { return v === T; }; q.detect = detector(a, b); q.tip = tip;
    var e = round1(a) * round1(b);
    q.explain = { steps: ['Split: ' + fmt(a) + ' = ' + parts(a).map(fmt).join(' + ') + (b >= 10 ? ' and ' + b + ' = ' + parts(b).join(' + ') : '') + '.', 'Partial products: ' + cs.map(function (c) { return X(c.x, c.y) + ' = ' + fmt(c.p); }).join(', ') + '.', 'Add: ' + cs.map(function (c) { return fmt(c.p); }).join(' + ') + ' = ' + fmt(T) + '.', 'Check: about ' + X(round1(a), round1(b)) + ' = ' + fmt(e) + '.'],
      fig: html(PV({ a: a, b: b, full: true, strip: true })) };
    return q;
  }
  function choiceQ(q, list, R) { // list: [{ t, ok, tag }]; shuffles and sets choices, ans, check, detect
    var sh = shuffle(list, R); q.input = 'choice'; q.choices = sh.map(function (x) { return x.t; }); q.ans = sh.map(function (x) { return !!x.ok; }).indexOf(true);
    q.check = function (i) { return i === q.ans; }; q.detect = function (i) { return i === q.ans ? null : sh[i].tag; }; q.tip = tip; q.tools = []; return q;
  }
  function lvl(score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; }

  /* ---------- one maker per skill ---------- */
  var M = {};
  // 1. split into place-value parts; L4 how many partial products
  M.split = function (score, R, recent) {
    var level = lvl(score);
    if (level === 4) {
      var p = pick(function (R) { var two = R() < 0.6, pr = two ? twoDigitPair(R) : oneDigitPair(3, R); return { a: pr[0], b: pr[1], key: 'n' + pr[0] + 'x' + pr[1] }; }, R, recent);
      var n = parts(p.a).length * parts(p.b).length, q = { key: p.key, kind: 'split-count', level: 4, a: p.a, b: p.b, mk: 'count', n: n };
      q.text = 'How many partial products are there in ' + X(p.a, p.b) + '?'; q.say = say(q.text); q.eq = [X(p.a, p.b)];
      var list = [{ t: String(n), ok: true }], used = [n];
      function add(v, tag) { if (v > 0 && used.indexOf(v) < 0) { used.push(v); list.push({ t: String(v), tag: tag }); } }
      add(p.b >= 10 ? 2 : 1, p.b >= 10 ? 'missing-cross' : 'one-part'); add(n + 1, 'slip'); add(n - 1, 'slip'); list = list.slice(0, 3);
      choiceQ(q, list, R);
      q.explain = { steps: [fmt(p.a) + ' has ' + parts(p.a).length + ' part' + (parts(p.a).length > 1 ? 's' : '') + ' and ' + fmt(p.b) + ' has ' + parts(p.b).length + '.', 'Every part times every part: ' + parts(p.a).length + ' × ' + parts(p.b).length + ' = ' + n + ' cells.'], fig: html(PV({ a: p.a, b: p.b, full: true, cells: 'facts' })) };
      return q;
    }
    var len = level === 1 ? pickOne([2, 3], R) : level === 2 ? pickOne([3, 4], R) : 4;
    var pp = pick(function (R) { var n = noZeroNum(len, R); if (level === 3 && R() < 0.5) { var s = String(n).split(''); s[ri(1, 2, R)] = '0'; n = +s.join(''); } return { n: n, key: 's' + n }; }, R, recent);
    var nn = pp.n, ps = parts(nn), qq = { key: pp.key, kind: 'split', level: level, n: nn, mk: 'split' };
    qq.text = 'Which shows ' + fmt(nn) + ' split into place-value parts?'; qq.say = say(qq.text); qq.eq = [fmt(nn), '=', '?'];
    var right = ps.map(fmt).join(' + '), digs = String(nn).split('').filter(function (d) { return d !== '0'; }).join(' + '), big = ps.map(function (v, i) { return fmt(i < ps.length - 1 ? v * 10 : v); }).join(' + ');
    choiceQ(qq, [{ t: right, ok: true }, { t: digs, tag: 'place-value' }, { t: big, tag: 'place-value' }], R);
    if (level === 1) qq.fig = html('<p class="pv-words">' + String(nn).split('').map(function (d, i, arr) { return d + ' ' + ['ones', 'tens', 'hundreds', 'thousands'][arr.length - 1 - i]; }).join(', ') + '</p>');
    qq.explain = { steps: ['Each digit stands for its place: ' + String(nn).split('').map(function (d, i, arr) { return d + ' ' + ['ones', 'tens', 'hundreds', 'thousands'][arr.length - 1 - i]; }).join(', ') + '.', 'So ' + fmt(nn) + ' = ' + right + (/0/.test(String(nn)) ? ' (a zero digit gives no part).' : '.')] };
    return qq;
  };
  // 2. partial products with place value
  M.partial = function (score, R, recent) {
    var level = lvl(score);
    var p = pick(function (R) {
      var x, y;
      if (level === 4 || (level === 3 && R() < 0.5)) { x = ri(1, 9, R) * 10; y = ri(1, 9, R) * 10; if (x * y < 100) x = 20; }
      else { var place = level === 1 ? 10 : pickOne([10, 100, 1000], R); x = ri(1, 9, R) * place; y = ri(2, 9, R); if (x * y > 9999) x = ri(1, Math.max(1, Math.floor(9999 / (y * place))), R) * place; }
      if (R() < 0.5 && y < 10) { var t = x; x = y; y = t; }
      return { x: x, y: y, key: 'p' + x + 'x' + y };
    }, R, recent);
    var x = p.x, y = p.y, T = x * y, q = { key: p.key, kind: 'partial', level: level, a: x, b: y, ans: T, places: ['th', 'h', 't', 'o'], tools: [], mk: 'partial' };
    q.eq = [X(x, y), '=', '?']; q.text = 'Find the partial product.'; q.say = say(X(x, y) + ' = ?');
    q.check = function (v) { return v === T; };
    q.detect = function (v) { if (v === T) return null; if (v === lead(x) * lead(y) || v === T * 10 || v * 10 === T || v * 100 === T) return 'place-value'; if (v === x + y) return 'added-parts'; return 'slip'; };
    q.tip = tip;
    var big = x >= 10 ? x : y, small = big === x ? y : x, unit = ['ones', 'tens', 'hundreds', 'thousands'];
    var why = small >= 10 ? [lead(x) + ' × ' + lead(y) + ' = ' + lead(x) * lead(y) + '.', 'Tens times tens gives hundreds: ' + lead(x) * lead(y) + ' hundreds = ' + fmt(T) + '.']
      : [fmt(big) + ' is ' + lead(big) + ' ' + unit[String(big).length - 1] + '.', small + ' × ' + lead(big) + ' ' + unit[String(big).length - 1] + ' = ' + small * lead(big) + ' ' + unit[String(big).length - 1] + ' = ' + fmt(T) + '.'];
    q.explain = { steps: why };
    if (level === 1) q.fig = html('<p class="pv-words">' + (small >= 10 ? lead(x) + ' tens × ' + lead(y) + ' tens' : small + ' × ' + lead(big) + ' ' + unit[String(big).length - 1]) + '</p>');
    if (level === 2) reveal(q, '<p class="pv-words">' + fmt(big) + ' = ' + lead(big) + ' ' + unit[String(big).length - 1] + '</p>', 'Show me a hint');
    return q;
  };
  var CTX1 = [
    function (a, b) { return 'A date farm in Al-Qassim packs ' + fmt(a) + ' dates in each crate. How many dates are in ' + b + ' crates?'; },
    function (a, b) { return 'A Riyadh Metro train carries ' + fmt(a) + ' people. How many people do ' + b + ' full trains carry?'; },
    function (a, b) { return 'A bakery in Jeddah bakes ' + fmt(a) + ' loaves a day. How many loaves in ' + b + ' days?'; },
    function (a, b) { return 'Each class at AISR reads ' + fmt(a) + ' pages in a term. How many pages do ' + b + ' classes read?'; }
  ];
  var CTX2 = [
    function (a, b) { return 'A cinema has ' + a + ' rows with ' + b + ' seats in each row. How many seats are there?'; },
    function (a, b) { return 'The AISR hall floor is ' + a + ' tiles long and ' + b + ' tiles wide. How many tiles cover it?'; },
    function (a, b) { return 'A box holds ' + a + ' oranges. How many oranges are in ' + b + ' boxes?'; },
    function (a, b) { return 'A library in Nairobi has ' + a + ' shelves of ' + b + ' books. How many books is that?'; }
  ];
  // 3. one-digit × two-, three- and four-digit
  M.onedigit = function (score, R, recent) {
    var level = lvl(score), p = pick(function (R) { var pr = oneDigitPair(level, R); return { a: pr[0], b: pr[1], c: ri(0, CTX1.length - 1, R), key: pr[0] + 'x' + pr[1] }; }, R, recent);
    var q = prodQ(p.a, p.b, { key: p.key, kind: level === 4 ? 'story-onedigit' : 'onedigit', level: level, text: level === 4 ? CTX1[p.c](p.a, p.b) : 'Multiply.' });
    if (level === 1) q.fig = html(PV({ a: p.a, b: p.b, full: true, cells: 'facts', total: 'hide' }));
    if (level === 2) reveal(q, PV({ a: p.a, b: p.b, full: true, cells: 'facts', total: 'hide' }));
    return q;
  };
  // 4. two-digit × two-digit
  M.cross = function (score, R, recent) {
    var level = lvl(score), p = pick(function (R) { var pr = twoDigitPair(R); if (level === 1 && pr[1] > 39) pr[1] = pr[1] % 30 + 11; if (pr[1] % 10 === 0) pr[1]++; return { a: pr[0], b: pr[1], c: ri(0, CTX2.length - 1, R), key: pr[0] + 'x' + pr[1] }; }, R, recent);
    var q = prodQ(p.a, p.b, { key: p.key, kind: level === 4 ? 'story-cross' : 'cross', level: level, text: level === 4 ? CTX2[p.c](p.a, p.b) : 'Multiply. Remember all four partial products.' });
    if (level === 1) q.fig = html(PV({ a: p.a, b: p.b, full: true, cells: 'facts', total: 'hide' }));
    if (level === 2) reveal(q, PV({ a: p.a, b: p.b, full: true, cells: 'facts', total: 'hide' }));
    return q;
  };
  // 5. the written record: a missing line (L1-L2), the tens after a trade (L3), the total of the record (L4)
  M.record = function (score, R, recent) {
    var level = lvl(score);
    if (level === 3) {
      var p = pick(function (R) { for (var g = 0; g < 40; g++) { var a = noZeroNum(3, R), b = ri(3, 9, R), o = a % 10, t = Math.floor(a / 10) % 10; if (o * b >= 10 && a * b < 10000) return { a: a, b: b, key: 't' + a + 'x' + b }; } return { a: 247, b: 3, key: 't247x3' }; }, R, recent);
      var a = p.a, b = p.b, o = a % 10, t = Math.floor(a / 10) % 10, c = Math.floor(o * b / 10), ans = t * b + c, q = { key: p.key, kind: 'trade', level: 3, a: a, b: b, ans: ans, places: ['t', 'o'], tools: [], mk: 'trade', t: t, c: c };
      q.text = X(a, b) + ' the short way: ' + o + ' × ' + b + ' = ' + o * b + ', so write ' + (o * b % 10) + ' and trade ' + c + ' ten' + (c > 1 ? 's' : '') + '. Now ' + t + ' tens × ' + b + ', plus the traded tens. How many tens?'; q.say = say(q.text);
      q.check = function (v) { return v === ans; }; q.detect = function (v) { if (v === ans) return null; if (v === t * b || v === (t + c) * b) return 'trade-error'; return 'slip'; }; q.tip = tip;
      q.explain = { steps: [t + ' tens × ' + b + ' = ' + t * b + ' tens.', 'Add the ' + c + ' traded ten' + (c > 1 ? 's' : '') + ': ' + t * b + ' + ' + c + ' = ' + ans + ' tens.', 'In the record: ' + X(t * 10, b) + ' = ' + fmt(t * 10 * b) + ', and ' + X(o, b) + ' = ' + o * b + ' holds the ' + c + ' traded ten' + (c > 1 ? 's' : '') + '.'] };
      return q;
    }
    var pr = pick(function (R) { var two = R() < 0.5, x = two ? twoDigitPair(R) : oneDigitPair(2, R); return { a: x[0], b: x[1], key: 'r' + x[0] + 'x' + x[1] + level }; }, R, recent);
    var lines = cellsOf(pr.a, pr.b).reverse();
    if (level === 4) {
      var qt = { key: pr.key, kind: 'record-total', level: 4, a: pr.a, b: pr.b, ans: pr.a * pr.b, places: ['th', 'h', 't', 'o'], tools: [], mk: 'prod' };
      qt.text = 'Add the lines of the written record of ' + X(pr.a, pr.b) + '.'; qt.say = say(qt.text); qt.check = function (v) { return v === qt.ans; }; qt.detect = detector(pr.a, pr.b); qt.tip = tip;
      qt.fig = html(recHTML(pr.a, pr.b, -1).replace(/<tr class="pva-rt"><td><\/td><td class="pva-rn">[^<]*</, '<tr class="pva-rt"><td></td><td class="pva-rn">?<'));
      qt.explain = { steps: ['Add the partial products: ' + lines.map(function (l) { return fmt(l.p); }).join(' + ') + ' = ' + fmt(qt.ans) + '.'] };
      return qt;
    }
    var hi = ri(0, lines.length - 1, R), L = lines[hi], qr = { key: pr.key + 'h' + hi, kind: 'record', level: level, a: pr.a, b: pr.b, ans: L.p, places: ['th', 'h', 't', 'o'], tools: [], mk: 'line', x: L.x, y: L.y };
    qr.text = 'What is the missing line in the written record of ' + X(pr.a, pr.b) + '?'; qr.say = say(qr.text);
    qr.check = function (v) { return v === L.p; }; qr.detect = function (v) { if (v === L.p) return null; if (v === lead(L.x) * lead(L.y) || v * 10 === L.p || v === L.p * 10) return 'place-value'; if (v === L.x + L.y) return 'added-parts'; return 'slip'; }; qr.tip = tip;
    var idx = lines.length - 1 - hi, np = parts(pr.a).length;
    qr.fig = html(level === 1 ? '<div style="display:flex;align-items:center;justify-content:center;gap:8px"><div style="flex:1 1 60%;min-width:0">' + PV({ a: pr.a, b: pr.b, full: true, mark: [[Math.floor(idx / np), idx % np]], hide: [[Math.floor(idx / np), idx % np]] }) + '</div><div style="flex:0 0 auto">' + recHTML(pr.a, pr.b, hi).replace('font-size:22px', 'font-size:17px') + '</div></div>' : recHTML(pr.a, pr.b, hi));
    qr.explain = { steps: ['The missing line is the cell ' + X(L.x, L.y) + '.', X(L.x, L.y) + ' = ' + fmt(L.p) + '.'] };
    return qr;
  };
  // 6. estimate to check
  M.estimate = function (score, R, recent) {
    var level = lvl(score), p = pick(function (R) { var two = R() < 0.5, x = two ? twoDigitPair(R) : oneDigitPair(3, R); return { a: x[0], b: x[1], key: 'e' + x[0] + 'x' + x[1] + level, wrongBig: R() < 0.5, right: R() < 0.4 }; }, R, recent);
    var a = p.a, b = p.b, ra = round1(a), rb = round1(b), e = ra * rb, q = { key: p.key, kind: 'estimate', level: level, a: a, b: b, mk: 'est', e: e };
    q.eq = [X(a, b), '≈', '?'];
    if (level <= 2) {
      q.text = level === 1 ? fmt(a) + ' is about ' + fmt(ra) + ' and ' + fmt(b) + ' is about ' + fmt(rb) + '. Which is the best estimate for ' + X(a, b) + '?' : 'Round each number. Which is the best estimate for ' + X(a, b) + '?'; q.say = say(q.text);
      choiceQ(q, [{ t: fmt(e), ok: true }, { t: fmt(e / 10), tag: 'no-estimate' }, { t: fmt(e * 10), tag: 'no-estimate' }], R);
    } else {
      var claimed = p.right ? a * b : p.wrongBig ? a * b * 10 : Math.round(a * b / 10);
      q.claimed = claimed; q.kind = level === 4 ? 'estimate-story' : 'estimate'; q.eq = [X(a, b), '=', fmt(claimed), '?'];
      q.text = (level === 4 ? 'Maya counts ' + fmt(a) + ' boxes of ' + b + ' pencils and says that is ' + fmt(claimed) + ' pencils.' : 'Faisal says ' + X(a, b) + ' = ' + fmt(claimed) + '.') + ' Is that reasonable?'; q.say = say(q.text);
      var ok = claimed === a * b;
      choiceQ(q, ok ? [{ t: 'Yes: it is close to ' + fmt(e), ok: true }, { t: 'No: it is too far from ' + fmt(e), tag: 'no-estimate' }] : [{ t: 'No: it should be near ' + fmt(e), ok: true }, { t: 'Yes: it looks right', tag: 'no-estimate' }], R);
    }
    q.explain = { steps: ['Round: ' + fmt(a) + ' ≈ ' + fmt(ra) + ' and ' + fmt(b) + ' ≈ ' + fmt(rb) + '.', 'Estimate: ' + X(ra, rb) + ' = ' + fmt(e) + '.', 'The exact product, ' + fmt(a * b) + ', is near ' + fmt(e) + '.'] };
    return q;
  };
  // 7. who is right? (find the mistake)
  var NAMES = ['Omar', 'Lina', 'Sam', 'Noura', 'Rami', 'Hessa', 'Arjun', 'Mei'];
  M.mistake = function (score, R, recent) {
    var level = lvl(score), p = pick(function (R) { var two = R() < 0.6, x = two ? twoDigitPair(R) : oneDigitPair(2, R); return { a: x[0], b: x[1], key: 'm' + x[0] + 'x' + x[1] + (level === 4 ? 'w' : '') }; }, R, recent);
    var a = p.a, b = p.b, T = a * b, wm = wrongs(a, b), opts = Object.keys(wm).map(Number).filter(function (v) { return v > 0 && v < 100000 && wm[v] !== 'add-parts'; });
    var prefer = ['missing-cross', 'place-value', 'trade-error', 'one-part', 'added-parts', 'digits'], chosen = [];
    prefer.forEach(function (t) { var v = opts.filter(function (x) { return wm[x] === t; })[0]; if (v != null && chosen.length < 2) chosen.push(v); });
    var q = { key: p.key, kind: 'mistake', level: level, a: a, b: b, mk: 'mistake' };
    if (level === 4) {
      var w = chosen[0], tag = wm[w], reasons = { 'missing-cross': 'Left out two partial products', 'place-value': 'Lost the place value of a part', 'trade-error': 'Forgot a trade', 'one-part': 'Multiplied only one part', 'added-parts': 'Added parts instead of multiplying', 'digits': 'Wrote digit products side by side' };
      q.text = pickOne(NAMES, R) + ' says ' + X(a, b) + ' = ' + fmt(w) + '. What went wrong?'; q.say = say(q.text); q.eq = [X(a, b), '=', fmt(w), '?']; q.wrong = w; q.why = tag;
      var others = prefer.filter(function (t) { return t !== tag; }).slice(0, 2);
      choiceQ(q, [{ t: reasons[tag], ok: true }].concat(others.map(function (t) { return { t: reasons[t], tag: 'slip' }; })), R);
      q.explain = { steps: ['The right product is ' + fmt(T) + ': ' + cellsOf(a, b).map(function (c) { return fmt(c.p); }).join(' + ') + '.', reasons[tag] + ': that gives ' + fmt(w) + '.'], fig: html(PV({ a: a, b: b, full: true, strip: true })) };
      return q;
    }
    var nm = shuffle(NAMES, R).slice(0, 3), list = [{ t: nm[0] + ': ' + fmt(T), ok: true }].concat(chosen.map(function (v, i) { return { t: nm[i + 1] + ': ' + fmt(v), tag: wm[v] }; }));
    if (list.length < 3) list.push({ t: nm[2] + ': ' + fmt(chosen.indexOf(T + 10) < 0 ? T + 10 : T + 20), tag: 'slip' });
    q.text = 'Three students worked out ' + X(a, b) + '. Who is right?'; q.say = say(q.text); q.eq = [X(a, b), '=', '?'];
    choiceQ(q, list, R);
    if (level === 1) q.fig = html(PV({ a: a, b: b, full: true, cells: 'facts', total: 'hide' }));
    if (level === 2) reveal(q, PV({ a: a, b: b, full: true, cells: 'facts', total: 'hide' }));
    q.explain = { steps: ['Every part times every part: ' + cellsOf(a, b).map(function (c) { return X(c.x, c.y) + ' = ' + fmt(c.p); }).join(', ') + '.', 'Add: ' + fmt(T) + '. So ' + nm[0] + ' is right.'], fig: html(PV({ a: a, b: b, full: true, strip: true })) };
    return q;
  };
  // 8. word problems: equal groups, area, rates
  M.stories = function (score, R, recent) {
    var level = lvl(score), two = level >= 3 ? R() < 0.6 : R() < 0.3, p = pick(function (R) { var x = two ? twoDigitPair(R) : oneDigitPair(Math.min(level + 1, 3), R); return { a: x[0], b: x[1], c: ri(0, 3, R), key: 'w' + x[0] + 'x' + x[1] }; }, R, recent);
    var text = (two ? CTX2 : CTX1)[p.c](p.a, p.b), q = prodQ(p.a, p.b, { key: p.key, kind: 'story', level: level, text: text });
    if (level === 1) q.fig = html(PV({ a: p.a, b: p.b, full: true, cells: 'facts', total: 'hide' }));
    if (level === 2) reveal(q, PV({ a: p.a, b: p.b, full: true, cells: 'facts', total: 'hide' }));
    return q;
  };
  function audit(q) {
    if (q.mk === 'prod' && q.ans !== q.a * q.b) return 'product key';
    if (q.mk === 'partial' && q.ans !== q.a * q.b) return 'partial key';
    if (q.mk === 'line' && q.ans !== q.x * q.y) return 'record line key';
    if (q.mk === 'trade' && q.ans !== q.t * q.b + q.c) return 'trade key';
    if (q.mk === 'split' && q.choices[q.ans] !== parts(q.n).map(fmt).join(' + ')) return 'split key';
    if (q.mk === 'count' && +q.choices[q.ans] !== q.n) return 'count key';
    if (q.mk === 'mistake' && q.level < 4 && !new RegExp(': ' + fmt(q.a * q.b) + '$').test(q.choices[q.ans])) return 'mistake key';
    if (q.mk === 'est' && q.claimed == null && q.choices[q.ans] !== fmt(q.e)) return 'estimate key';
    if (q.mk === 'est' && q.claimed != null && /^Yes/.test(q.choices[q.ans]) !== (q.claimed === q.a * q.b)) return 'reasonable key';
    if (q.places && String(q.ans).length > q.places.length) return 'dial too small';
    return '';
  }

  /* ---------- whiteboard ink (600 × 340 board) ---------- */
  function T(x, y, txt, cls, anchor) { return { t: 'text', x: x, y: y, 'text-anchor': anchor || 'middle', cls: cls == null ? '' : cls, txt: String(txt) }; }
  function ring(x, y, w, h) { return { t: 'rect', x: x, y: y, width: w, height: h, rx: 12, cls: 'ring' }; }
  function cross(x1, y1, x2, y2) { return { t: 'line', x1: x1, y1: y1, x2: x2, y2: y2, cls: 'cross' }; }
  function grid(a, b, x0, y0, W, H) { // column and row edges, in order, with readable minimums
    var ap = parts(a), bp = parts(b);
    // every part gets the minimum first, then the rest of the length in proportion, so a small part never shrinks below the minimum
    function sizes(ps, total, min) { var sum = ps.reduce(function (s, v) { return s + v; }, 0), m = Math.min(min, total / ps.length), rest = total - m * ps.length; return ps.map(function (p) { return m + rest * p / sum; }); }
    var ws = sizes(ap, W, 64), hs = sizes(bp, H, 56), xs = [x0], ys = [y0];
    ws.forEach(function (w) { xs.push(xs[xs.length - 1] + w); }); hs.forEach(function (h) { ys.push(ys[ys.length - 1] + h); });
    return { ap: ap, bp: bp, xs: xs, ys: ys };
  }
  // the area model board: outline, cuts and labels, facts, products, record, estimate. fade: 'full' | 'symbols'
  function areaBoard(a, b, fade, o) {
    o = o || {}; var g = grid(a, b, 70, 52, 290, 190), xs = g.xs, ys = g.ys, steps = [], cs = cellsOf(a, b), nA = g.ap.length;
    var outline = { t: 'rect', x: xs[0], y: ys[0], width: xs[xs.length - 1] - xs[0], height: ys[ys.length - 1] - ys[0], cls: 'axis' };
    var labels = g.ap.map(function (x, c) { return T((xs[c] + xs[c + 1]) / 2, 40, fmt(x), 'small'); }).concat(g.bp.map(function (y, r) { return T(xs[0] - 10, (ys[r] + ys[r + 1]) / 2 + 8, fmt(y), 'small', 'end'); }));
    var cuts = []; for (var c = 1; c < xs.length - 1; c++) cuts.push({ t: 'line', x1: xs[c], y1: ys[0], x2: xs[c], y2: ys[ys.length - 1], cls: 'hop back' }); for (var r = 1; r < ys.length - 1; r++) cuts.push({ t: 'line', x1: xs[0], y1: ys[r], x2: xs[xs.length - 1], y2: ys[r], cls: 'hop back' });
    function cx(i) { return (xs[i % nA] + xs[i % nA + 1]) / 2; } function cy(i) { return (ys[Math.floor(i / nA)] + ys[Math.floor(i / nA) + 1]) / 2; }
    var facts = cs.map(function (q, i) { return { t: 'text', x: cx(i), y: cy(i) - 4, 'text-anchor': 'middle', cls: 'tick', txt: X(q.x, q.y), style: 'font-size:' + Math.min(20, Math.max(12, (xs[i % nA + 1] - xs[i % nA] - 6) / (X(q.x, q.y).length * 0.5))) + 'px' }; });
    var prods = cs.map(function (q, i) { return T(cx(i), cy(i) + 22, fmt(q.p), 'small good'); });
    var lines = cs.slice().reverse(), rx = 560, rec = [T(rx, 50, fmt(a), '', 'end'), T(rx, 82, '× ' + fmt(b), '', 'end'), { t: 'line', x1: 470, y1: 92, x2: 570, y2: 92, cls: 'axis' }];
    var recLines = lines.map(function (q, i) { return T(rx, 122 + i * 34, fmt(q.p), 'small', 'end'); }).concat(lines.map(function (q, i) { return T(372, 120 + i * 34, X(q.x, q.y), 'tick', 'start'); })), recTot = [{ t: 'line', x1: 470, y1: 124 + lines.length * 34 - 22, x2: 570, y2: 124 + lines.length * 34 - 22, cls: 'axis' }, T(rx, 124 + lines.length * 34 + 10, fmt(a * b), 'good', 'end')];
    var e = round1(a) * round1(b);
    if (fade === 'symbols') {
      steps.push({ say: 'Let’s work out ' + X(a, b) + ' with the written record first.', ink: rec });
      steps.push({ say: 'One line for each partial product: ' + lines.map(function (q) { return X(q.x, q.y) + ' = ' + fmt(q.p); }).join(', ') + '.', ink: recLines.concat(recTot.slice(0, 1)) });
      steps.push({ say: 'Add the lines: ' + fmt(a * b) + '.', ink: recTot.slice(1) });
      steps.push({ say: 'Check with the area model: each line is one cell.', ink: [outline].concat(labels, cuts, facts) });
      steps.push({ say: 'And estimate: about ' + X(round1(a), round1(b)) + ' = ' + fmt(e) + '. ' + fmt(a * b) + ' is close, so it is reasonable.', ink: [T(215, 300, X(a, b) + ' ≈ ' + fmt(e), 'lab good')] });
      return steps;
    }
    steps.push({ say: 'Let’s work out ' + X(a, b) + '. Draw a rectangle with sides ' + fmt(a) + ' and ' + fmt(b) + ', and split each side into place-value parts.', ink: [outline].concat(labels, cuts) });
    steps.push({ say: 'Every part times every part: ' + cs.length + ' cells. Each cell is a multiplication.', ink: facts });
    steps.push({ say: 'Work out each cell: ' + cs.map(function (q) { return X(q.x, q.y) + ' = ' + fmt(q.p); }).join(', ') + '.', ink: o.skip ? prods.filter(function (_, i) { return o.skip.indexOf(i) < 0; }) : prods });
    steps.push({ say: 'The written record lists the same partial products, one line per cell, then adds them: ' + fmt(a * b) + '.', ink: rec.concat(recLines, recTot) });
    steps.push({ say: 'Check with an estimate: about ' + X(round1(a), round1(b)) + ' = ' + fmt(e) + '. ' + fmt(a * b) + ' is close.', ink: [T(215, 300, X(a, b) + ' ≈ ' + fmt(e), 'lab good')] });
    return steps;
  }
  // an incorrect example to critique: Sam forgot the cross products (or lost a zero)
  function mistakeBoard(a, b) {
    var g = grid(a, b, 70, 52, 290, 190), cs = cellsOf(a, b), steps = areaBoard(a, b, 'full'), nA = g.ap.length, T0 = a * b;
    if (b >= 10) {
      var wrong = g.ap[0] * g.bp[0] + g.ap[1] * g.bp[1];
      var inkX = [1, 2].map(function (i) { var x0 = g.xs[i % nA], y0 = g.ys[Math.floor(i / nA)], x1 = g.xs[i % nA + 1], y1 = g.ys[Math.floor(i / nA) + 1]; return cross(x0 + 6, y0 + 6, x1 - 6, y1 - 6); });
      return [{ say: 'Sam says ' + X(a, b) + ' = ' + fmt(wrong) + ': he multiplied tens by tens and ones by ones. Let’s check.', ink: [T(300, 300, X(a, b) + ' = ' + fmt(wrong) + ' ?', 'big red')] }].concat(steps.slice(0, 3), [
        { say: 'Sam used only two cells. He left out ' + X(cs[1].x, cs[1].y) + ' and ' + X(cs[2].x, cs[2].y) + ': part of the rectangle is missing.', ink: inkX },
        { say: 'All four cells: ' + cs.map(function (q) { return fmt(q.p); }).join(' + ') + ' = ' + fmt(T0) + '. Sam was ' + fmt(T0 - wrong) + ' short.', ink: [T(470, 200, '= ' + fmt(T0), 'big good')] }]);
    }
    var lost = cs.reduce(function (s, q) { return s + lead(q.x) * lead(q.y); }, 0);
    return [{ say: 'Sam says ' + X(a, b) + ' = ' + fmt(lost) + ': he multiplied the digits and lost their place value. Let’s check.', ink: [T(300, 300, X(a, b) + ' = ' + fmt(lost) + ' ?', 'big red')] }].concat(steps.slice(0, 3), [
      { say: 'Each cell keeps its place: ' + cs.map(function (q) { return X(q.x, q.y) + ' = ' + fmt(q.p); }).join(', ') + '. Add: ' + fmt(T0) + ', not ' + fmt(lost) + '.', ink: [T(470, 200, '= ' + fmt(T0), 'big good')] }]);
  }
  function partialBoard(x, y) {
    var big = x >= 10 ? x : y, small = big === x ? y : x, unit = ['ones', 'tens', 'hundreds', 'thousands'];
    if (small >= 10) return [
      { say: 'Let’s find ' + X(x, y) + '. Both are tens.', ink: [T(300, 70, X(x, y), 'big')] },
      { say: lead(x) + ' × ' + lead(y) + ' = ' + lead(x) * lead(y) + '.', ink: [T(300, 140, lead(x) + ' × ' + lead(y) + ' = ' + lead(x) * lead(y), '')] },
      { say: 'A ten times a ten is a hundred, so the answer is ' + lead(x) * lead(y) + ' hundreds: ' + fmt(x * y) + '.', ink: [T(300, 200, lead(x) * lead(y) + ' hundreds = ' + fmt(x * y), 'good'), ring(160, 166, 280, 50)] }];
    var u = unit[String(big).length - 1];
    return [
      { say: 'Let’s find ' + X(x, y) + '.', ink: [T(300, 70, X(x, y), 'big')] },
      { say: fmt(big) + ' is ' + lead(big) + ' ' + u + '.', ink: [T(300, 140, fmt(big) + ' = ' + lead(big) + ' ' + u, '')] },
      { say: small + ' × ' + lead(big) + ' ' + u + ' = ' + small * lead(big) + ' ' + u + '.', ink: [T(300, 200, small + ' × ' + lead(big) + ' ' + u + ' = ' + small * lead(big) + ' ' + u, '')] },
      { say: small * lead(big) + ' ' + u + ' is ' + fmt(x * y) + ', not ' + small * lead(big) + '.', ink: [T(300, 270, '= ' + fmt(x * y), 'big good'), ring(200, 230, 200, 56)] }];
  }
  function estBoard(a, b) {
    var ra = round1(a), rb = round1(b), e = ra * rb;
    return [
      { say: 'Let’s estimate ' + X(a, b) + '.', ink: [T(300, 70, X(a, b), 'big')] },
      { say: 'Round each number: ' + fmt(a) + ' is about ' + fmt(ra) + ', ' + fmt(b) + ' is about ' + fmt(rb) + '.', ink: [T(300, 140, fmt(a) + ' ≈ ' + fmt(ra) + '    ' + fmt(b) + ' ≈ ' + fmt(rb), '')] },
      { say: 'Multiply the rounded numbers: ' + X(ra, rb) + ' = ' + fmt(e) + '.', ink: [T(300, 210, X(ra, rb) + ' = ' + fmt(e), 'good'), ring(150, 176, 300, 50)] },
      { say: 'The exact answer, ' + fmt(a * b) + ', should be near ' + fmt(e) + '. An answer ten times bigger or smaller has a place-value slip.', ink: [T(300, 290, X(a, b) + ' = ' + fmt(a * b), 'lab good')] }];
  }
  function tradeBoard(a, b) {
    var s = String(a), o = +s[2], t = +s[1], h = +s[0], p1 = o * b, c1 = Math.floor(p1 / 10), p2 = t * b + c1, c2 = Math.floor(p2 / 10), C = [170, 210, 250];
    return [
      { say: 'Let’s work out ' + X(a, b) + ' the short way. It is still the partial products, just put together.', ink: [T(C[0], 90, h, 'big'), T(C[1], 90, t, 'big'), T(C[2], 90, o, 'big'), T(C[0] - 40, 142, '×', 'big'), T(C[2], 142, b, 'big'), { t: 'line', x1: 110, y1: 156, x2: 275, y2: 156, cls: 'axis' }] },
      { say: o + ' × ' + b + ' = ' + p1 + ' ones: write ' + (p1 % 10) + ' and trade ' + c1 + ' ten' + (c1 === 1 ? '' : 's') + '.', ink: [T(C[2], 206, p1 % 10, 'big good'), T(C[1], 40, c1 || '', 'small red'), T(450, 110, o + ' × ' + b + ' = ' + p1, 'small')] },
      { say: t + ' tens × ' + b + ' = ' + t * b + ' tens, plus the ' + c1 + ' traded: ' + p2 + ' tens. Write ' + (p2 % 10) + ', trade ' + c2 + '.', ink: [T(C[1], 206, p2 % 10, 'big good'), T(C[0], 40, c2 || '', 'small red'), T(450, 150, t + ' × ' + b + ' + ' + c1 + ' = ' + p2, 'small')] },
      { say: h + ' hundreds × ' + b + ' = ' + h * b + ', plus ' + c2 + ': ' + (h * b + c2) + ' hundreds. So ' + X(a, b) + ' = ' + fmt(a * b) + '.', ink: [T(C[0] + (h * b + c2 >= 10 ? -10 : 0), 206, h * b + c2, 'big good'), T(450, 190, h + ' × ' + b + ' + ' + c2 + ' = ' + (h * b + c2), 'small'), T(300, 290, X(a, b) + ' = ' + fmt(a * b), 'lab good')] }];
  }
  function boardAudit(B) {
    var bad = '';
    B.steps.forEach(function (s) { s.ink.forEach(function (sh) { var xs = [sh.x, sh.x1, sh.x2, sh.cx].filter(function (v) { return v != null; }), ys = [sh.y, sh.y1, sh.y2, sh.cy].filter(function (v) { return v != null; }); if (sh.width != null) xs.push(sh.x + sh.width); if (sh.height != null) ys.push(sh.y + sh.height); if (xs.some(function (v) { return v < -1 || v > 601 || isNaN(v); }) || ys.some(function (v) { return v < -1 || v > 341 || isNaN(v); })) bad = 'shape off the board'; }); });
    return bad;
  }
  // a whiteboard for a question: similar numbers, never the question's own
  function boardFor(q, R) {
    var two = q.b >= 10 && q.a >= 10, pr;
    for (var g = 0; g < 40; g++) { pr = two ? twoDigitPair(R) : oneDigitPair(2, R); if (!(pr[0] === q.a && pr[1] === q.b) && String(pr[0]).length <= 3) break; }
    var lvlQ = q.level || 1;
    if (q.mk === 'partial') { var x, y; for (var h = 0; h < 30; h++) { x = ri(2, 9, R) * pickOne([10, 100], R); y = ri(2, 9, R); if (x * y !== q.ans) break; } return { title: 'Keep the place value', steps: partialBoard(x, y) }; }
    if (q.mk === 'est') return { title: 'Estimate to check', steps: estBoard(pr[0], pr[1]) };
    if (q.mk === 'trade') { var a3; for (var k = 0; k < 40; k++) { a3 = noZeroNum(3, R); var b3 = ri(3, 9, R); if ((a3 % 10) * b3 >= 10 && a3 * b3 < 10000 && a3 !== q.a) return { title: 'Trades in the short way', steps: tradeBoard(a3, b3) }; } return { title: 'Trades in the short way', steps: tradeBoard(247, 3) }; }
    if (q.mk === 'mistake') return { title: 'Find the mistake', steps: mistakeBoard(pr[0], pr[1]) };
    return { title: 'Area model and written record', steps: areaBoard(pr[0], pr[1], lvlQ >= 3 ? 'symbols' : 'full') };
  }

  window.G23G4M = { ri: ri, pickOne: pickOne, shuffle: shuffle, pick: pick, fmt: fmt, X: X, parts: parts, lead: lead, cellsOf: cellsOf, round1: round1, wrongs: wrongs, tip: tip,
    PV: PV, html: html, reveal: reveal, recHTML: recHTML, prodQ: prodQ, M: M, audit: audit, areaBoard: areaBoard, mistakeBoard: mistakeBoard, partialBoard: partialBoard, estBoard: estBoard, tradeBoard: tradeBoard, boardAudit: boardAudit, boardFor: boardFor, hasTrade: hasTrade };
})();
