/* Shared kit for the pv-compare Practice to 100 skills (g23/practice/pv-compare/*.js): comparing and ordering numbers to
   1,000 (2.NBT.4). Exposed as window.G23PvCompare. It holds the question makers of every family (models, place, greater,
   sign, line, order, digits, between, table) so each skill file and the mixed review make the same questions, plus
   number words for the spoken text, pictures (base-ten blocks side by side, a place-value chart, a number line, digit
   cards, a data table; plain HTML built only when shown, so the checker runs without a DOM), the misconception tags of
   the pv-compare lesson (first-digit, biggest-digit, piece-count, symbol) and practice tags for slips the lesson does not
   name (same-place, skip-place, line-left, reversed, opposite, digit-order, zero-first, wrong-digits, too-small,
   too-big, too-far, not-traded, slip), kind tips to the child, worked steps and the whiteboard sketches.
   Levels follow the brief and MANIPULATIVES-RESEARCH.md: level 1 (score 0-39) shows the model, level 2 (40-69) puts it
   behind a reveal button, level 3 (70-89) is symbols only, level 4 (90-100, gold) uses contexts and harder forms. After a
   miss, explain.fig brings the model back. fam[x].make(lv, R) -> question; fam[x].board(q, R) -> worked example on
   different numbers of the same kind; fam[x].audit(q) -> '' or what is wrong. Our own wording: no IXL text. */
(function () {
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENW = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function words(n) {
    if (n >= 1000) return 'one thousand';
    var h = Math.floor(n / 100), r = n % 100, out = [];
    if (h) out.push(NUM[h] + ' hundred');
    if (r) out.push(r < 20 ? NUM[r] : TENW[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : ''));
    return out.join(' ') || 'zero';
  }
  // spoken text: signs and numbers in words
  function sp(t) { return t.replace(/ > /g, ' is greater than ').replace(/ < /g, ' is less than ').replace(/ = /g, ' is equal to ').replace(/\d+/g, function (m) { return words(+m); }); }
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function dg(n) { return { h: Math.floor(n / 100), t: Math.floor(n / 10) % 10, o: n % 10 }; }
  function val(B) { return B.h * 100 + B.t * 10 + B.o; }
  function maxDigit(n) { return Math.max.apply(null, String(n).split('').map(Number)); }
  function lev(score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; }
  function cmpIdx(a, b) { return a === b ? 2 : a > b ? 0 : 1; }
  function asc(list) { return list.slice().sort(function (x, y) { return x - y; }); }
  var PN = { h: 'hundreds', t: 'tens', o: 'ones' }, PS = { h: 'hundred', t: 'ten', o: 'one' }, PL = { h: 'Hundreds', t: 'Tens', o: 'Ones' }, PLACES = ['h', 't', 'o'];
  function cnt(k, p) { return k + ' ' + (k === 1 ? PS[p] : PN[p]); }
  function beat(x, y, p) { return cnt(x, p) + (x === 1 ? ' beats ' : ' beat ') + cnt(y, p); }
  function firstDiff(a, b) { var A = dg(a), B = dg(b); return A.h !== B.h ? 'h' : A.t !== B.t ? 't' : A.o !== B.o ? 'o' : null; }
  // pick a question whose key is not among the recent ones
  function fresh(gen, R, recent) { for (var g = 0; g < 80; g++) { var q = gen(R); if (q && recent.indexOf(q.key) < 0) return q; } return gen(R); }
  // why a smaller number might have been chosen as greater (the lesson's own reading)
  function whyWrong(small, large) {
    if (String(small).length < String(large).length && String(small) > String(large)) return 'first-digit';
    if (maxDigit(small) > maxDigit(large)) return 'biggest-digit';
    return 'slip';
  }
  // give a question its check/detect/tip: detect never tags the right answer, and every wrong answer gets a tag with a tip
  function finish(q, det, tips) {
    q.check = function (v) { return v === q.ans; };
    q.detect = function (v) { if (v === q.ans) return null; var t = det(v); return t && tips[t] ? t : 'slip'; };
    q.tip = function (tag) { return tips[tag] || tips.slip || ''; };
    if (q.input !== 'choice') q.places = ['h', 't', 'o'];
    q.tools = []; return q;
  }
  // the two lesson tips every comparison can need, worded for this pair
  function cmpTips(lo, hi, extra) {
    var p = firstDiff(lo, hi), D = dg(hi), d = dg(lo), t = {
      'first-digit': 'Line up the places first. ' + lo + ' has no hundreds, but ' + hi + ' has ' + cnt(D.h, 'h') + '. So ' + hi + ' is greater, even though ' + lo + ' starts with a big digit.',
      'biggest-digit': 'A big digit does not make a number big. Compare the hundreds first' + (p === 'h' ? ': ' + beat(D.h, d.h, 'h') + '.' : ', then the tens: ' + beat(D[p], d[p], p) + '.') + ' So ' + hi + ' is greater.',
      'slip': 'Compare one place at a time, starting with the hundreds. The first place that is different decides: ' + (p ? beat(D[p], d[p], p) + ', so ' + hi + ' is greater.' : 'here every place is the same.')
    };
    for (var k in extra) t[k] = extra[k];
    return t;
  }
  function cmpSteps(a, b) {
    var p = firstDiff(a, b), hi = Math.max(a, b), lo = Math.min(a, b), H = dg(hi), L = dg(lo), out = [];
    if (!p) return ['Line up the places. Every place is the same, so ' + a + ' = ' + b + '.'];
    var same = PLACES.slice(0, PLACES.indexOf(p)).map(function (x) { return PN[x]; });
    out.push('Line up the places.' + (same.length ? ' The ' + same.join(' and the ') + ' are the same, so look at the ' + PN[p] + '.' : ' Start with the hundreds.'));
    out.push('The ' + PN[p] + ' decide: ' + beat(H[p], L[p], p) + '. So ' + hi + ' > ' + lo + '.');
    return out;
  }
  // two numbers where the first different place is p ('h', 't', 'o', or 'len': a two-digit number against a three-digit
  // one whose first digit is smaller); lure: the smaller number has the biggest digits further right
  function pairDiff(p, R, lure) {
    var lo, hi;
    for (var g = 0; g < 400; g++) {
      if (p === 'len') { var d = ri(3, 9, R); lo = d * 10 + ri(0, 9, R); hi = ri(1, d - 1, R) * 100 + ri(0, 9, R) * 10 + ri(0, 9, R); }
      else if (p === 'h') {
        var h1 = ri(2, 9, R), h2 = ri(1, h1 - 1, R);
        if (lure) { lo = h2 * 100 + ri(6, 9, R) * 10 + ri(5, 9, R); hi = h1 * 100 + ri(0, 3, R) * 10 + ri(0, 4, R); }
        else { lo = h2 * 100 + ri(0, 9, R) * 10 + ri(0, 9, R); hi = h1 * 100 + ri(0, 9, R) * 10 + ri(0, 9, R); }
      } else if (p === 't') {
        var h = ri(1, 9, R), t1 = ri(1, 9, R), t2 = ri(0, t1 - 1, R);
        if (lure) { lo = h * 100 + t2 * 10 + ri(6, 9, R); hi = h * 100 + t1 * 10 + ri(0, 4, R); }
        else { lo = h * 100 + t2 * 10 + ri(0, 9, R); hi = h * 100 + t1 * 10 + ri(0, 9, R); }
      } else { var hh = ri(1, 9, R), tt = ri(0, 9, R), o1 = ri(1, 9, R); lo = hh * 100 + tt * 10 + ri(0, o1 - 1, R); hi = hh * 100 + tt * 10 + o1; }
      if (lure && p !== 'len' && maxDigit(lo) <= maxDigit(hi)) continue;
      if (p === 'len' && whyWrong(lo, hi) !== 'first-digit') continue;
      break;
    }
    var sw = R() < 0.5;
    return { a: sw ? hi : lo, b: sw ? lo : hi, hi: hi, lo: lo, p: p, lure: !!lure };
  }
  function eqPair(R) { var n = ri(101, 999, R); return { a: n, b: n, hi: n, lo: n, p: 'eq', lure: false }; }
  var NAMES = ['Noura', 'Omar', 'Ji-woo', 'Mateo', 'Aisha', 'Sofia', 'Yousef', 'Priya', 'Kwame', 'Lina', 'Hiro', 'Fatima', 'Leo', 'Amara', 'Ravi', 'Zainab', 'Chen', 'Maya'];
  function twoNames(R) { var a = pick(NAMES, R), b; do { b = pick(NAMES, R); } while (b === a); return [a, b]; }

  /* ---------- pictures (HTML strings; nodes are built only when shown) ---------- */
  var PC = { h: '#B86E00', t: '#1F7A45', o: '#1D5FA0' };
  // on a phone the block pictures shrink (--c) so the card does not scroll
  function fit(d) { if (window.innerWidth < 520) [].forEach.call(d.querySelectorAll('.pvc-pair'), function (n) { n.style.setProperty('--c', '3.4px'); }); return d; }
  function html(h) { return { node: function () { var d = document.createElement('div'); d.className = 'pvc-fig'; d.style.cssText = 'width:100%;max-width:560px;margin:0 auto'; d.innerHTML = h; return fit(d); } }; }
  // the model on request: main stays, the model appears under it (or replaces it) when the button is tapped
  function reveal(main, model, label, replace) {
    return { node: function () {
      var box = document.createElement('div'), top = document.createElement('div'), b = document.createElement('button');
      box.className = 'pvc-fig pvc-reveal'; box.style.cssText = 'width:100%;max-width:560px;margin:0 auto;text-align:center';
      top.innerHTML = main || ''; b.type = 'button'; b.className = 'g23-toolbtn'; b.style.marginTop = '8px'; b.textContent = '👀 ' + label;
      b.onclick = function () { b.remove(); var m = document.createElement('div'); m.style.marginTop = '6px'; m.innerHTML = model; if (replace) top.innerHTML = ''; box.appendChild(m); fit(box); };
      box.appendChild(top); box.appendChild(b); return fit(box);
    } };
  }
  // q.model: 'shown' (level 1), 'reveal' (level 2), 'none' (levels 3 and 4); the worked answer always shows the model
  function setFig(q, main, model, label, replace, ex) {
    q.fig = q.model === 'shown' ? html((replace ? '' : main || '') + model) : q.model === 'reveal' ? reveal(main, model, label, replace) : main ? html(main) : null;
    q.explain.fig = html(ex != null ? ex : (replace ? '' : main || '') + model);
  }
  function pic(B, label, num) {
    var flats = new Array(B.h + 1).join('<i class="bt-hun"></i>'), rods = new Array(B.t + 1).join('<i class="bt-ten">' + new Array(11).join('<b></b>') + '</i>');
    var cubes = B.o ? '<span style="display:inline-grid;grid-template-columns:repeat(5,auto);gap:2px">' + new Array(B.o + 1).join('<i class="bt-one"></i>') + '</span>' : '';
    return '<div style="flex:1;min-width:0;background:#fff;border:2px solid var(--line);border-radius:14px;padding:6px;text-align:center"><b style="font-size:22px;color:var(--nav)">' + label + '</b>' +
      '<div style="display:flex;gap:4px;justify-content:center;align-items:flex-end;flex-wrap:wrap;min-height:70px;margin-top:2px">' + flats + rods + cubes + '</div>' +
      (num != null ? '<div style="font-size:26px;font-weight:900;margin-top:2px">' + num + '</div>' : '') + '</div>';
  }
  function pair(A, B, nums) {
    var c = Math.max(A.h, B.h) >= 4 || Math.max(A.t, B.t) >= 10 ? 4 : 5;
    return '<div role="img" aria-label="Two sets of base-ten blocks, A and B" class="pvc-pair" style="--c:' + c + 'px;display:flex;gap:8px">' + pic(A, 'A', nums ? val(A) : null) + pic(B, 'B', nums ? val(B) : null) + '</div>';
  }
  function key() { return '<p style="margin:6px 0 0;text-align:center;font-weight:800;font-size:17px;--c:2px">Flat <i class="bt-hun"></i> = 100 &nbsp;·&nbsp; Rod = 10 &nbsp;·&nbsp; Cube = 1</p>'; }
  // the numbers lined up in a place-value chart; hl = a place to highlight
  function cols(nums, hl) {
    var th = 'padding:3px 10px;font-size:15px;font-weight:800;color:#fff', td = 'padding:0 12px;font-size:30px;line-height:1.25;font-weight:900;text-align:center;border-top:2px solid var(--line)';
    var out = '<table role="img" aria-label="The numbers in a place-value chart" style="margin:0 auto;border-collapse:collapse;background:#fff;border:2px solid var(--line);border-radius:12px;overflow:hidden">' +
      '<tr>' + PLACES.map(function (p) { return '<th style="' + th + ';background:' + PC[p] + '">' + PL[p] + '</th>'; }).join('') + '</tr>';
    nums.forEach(function (n) { var s = String(n); while (s.length < 3) s = ' ' + s; out += '<tr>' + s.split('').map(function (x, i) { return '<td style="' + td + ';color:' + PC[PLACES[i]] + (hl === PLACES[i] ? ';background:#FFF3D6' : '') + '">' + (x === ' ' ? '&nbsp;' : x === '_' ? '<span style="color:#B8BEC7">?</span>' : x) + '</td>'; }).join('') + '</tr>'; });
    return out + '</table>';
  }
  function cards(nums) { return '<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">' + nums.map(function (n) { return '<span style="background:#fff;border:3px solid var(--nav);border-radius:14px;padding:4px 16px;font-size:34px;font-weight:900">' + n + '</span>'; }).join('') + '</div>'; }
  function box(a, b) { return '<p style="margin:4px 0;text-align:center;font-size:38px;font-weight:900">' + a + ' <span style="display:inline-block;width:52px;height:46px;vertical-align:middle;border:3px dashed var(--accent-d);border-radius:10px;background:#FFF3D6"></span> ' + b + '</p>'; }
  function note(t) { return '<p style="margin:6px 0 0;text-align:center;font-weight:800;font-size:18px;color:var(--nav)">' + t + '</p>'; }
  // a number line from L to Rr with ten gaps, end labels (and a middle one when asked) and dots [value, label]
  function numline(L, Rr, pts, mid) {
    var out = '<div role="img" aria-label="A number line from ' + L + ' to ' + Rr + '" style="position:relative;height:112px;margin:0 30px">';
    out += '<div style="position:absolute;left:0;right:0;top:62px;height:4px;background:var(--nav);border-radius:2px"></div>';
    for (var i = 0; i <= 10; i++) out += '<div style="position:absolute;left:' + i * 10 + '%;top:' + (i % 5 ? 56 : 50) + 'px;width:3px;height:' + (i % 5 ? 16 : 28) + 'px;margin-left:-1px;background:var(--nav)"></div>';
    (mid ? [[L, 0], [(L + Rr) / 2, 50], [Rr, 100]] : [[L, 0], [Rr, 100]]).forEach(function (v) { out += '<div style="position:absolute;left:' + v[1] + '%;top:84px;transform:translateX(-50%);font-weight:900;font-size:19px">' + v[0] + '</div>'; });
    // two points close together get smaller labels, so "A 711" and "B 729" do not run into each other on a phone
    var near = pts.some(function (p, i) { return pts.some(function (o, j) { return i !== j && Math.abs(p[0] - o[0]) / (Rr - L) < 0.3; }); });
    pts.forEach(function (p) { var x = (p[0] - L) / (Rr - L) * 100; out += '<div style="position:absolute;left:' + x + '%;top:2px;transform:translateX(-50%);text-align:center;font-weight:900;white-space:nowrap;font-size:' + (near ? 'min(22px,4vw)' : '22px') + ';color:var(--accent-d)">' + p[1] + '<div style="width:16px;height:16px;margin:2px auto 0;border-radius:50%;background:var(--accent-d)"></div></div>'; });
    return out + '</div>';
  }
  // a band between two marks (for "between" questions)
  function bandline(L, Rr, lo, hi) {
    var x1 = (lo - L) / (Rr - L) * 100, x2 = (hi - L) / (Rr - L) * 100;
    return numline(L, Rr, [[lo, lo], [hi, hi]]).replace('<div style="position:absolute;left:0;right:0;top:62px', '<div style="position:absolute;left:' + x1 + '%;width:' + (x2 - x1) + '%;top:56px;height:16px;background:#BFE5CF;border-radius:6px"></div><div style="position:absolute;left:0;right:0;top:62px');
  }
  function table(head, rows, places) {
    var td = 'padding:3px 14px;font-size:21px;font-weight:800;border-top:2px solid var(--line)';
    var top = '<tr><th style="' + td + ';background:var(--paper)">' + head[0] + '</th>' + (places ? PLACES.map(function (p) { return '<th style="' + td + ';font-size:15px;color:#fff;background:' + PC[p] + '">' + PL[p] + '</th>'; }).join('') : '<th style="' + td + ';background:var(--paper)">' + head[1] + '</th>') + '</tr>';
    return '<table style="margin:0 auto;border-collapse:collapse;background:#fff;border:2px solid var(--line)">' + top + rows.map(function (r) {
      if (!places) return '<tr><td style="' + td + '">' + r[0] + '</td><td style="' + td + ';text-align:right">' + r[1] + '</td></tr>';
      var s = String(r[1]); while (s.length < 3) s = ' ' + s;
      return '<tr><td style="' + td + '">' + r[0] + '</td>' + s.split('').map(function (x, i) { return '<td style="' + td + ';text-align:center;color:' + PC[PLACES[i]] + '">' + (x === ' ' ? '' : x) + '</td>'; }).join('') + '</tr>';
    }).join('') + '</table>';
  }

  /* ---------- whiteboard: 600 x 340 ---------- */
  function T(x, y, s, cls) { return { t: 'text', x: x, y: y, 'text-anchor': 'middle', cls: cls || 'lab', txt: String(s) }; }
  function rect(x, y, w, h, cls) { return { t: 'rect', x: x, y: y, width: w, height: h, rx: 10, cls: cls || 'ring' }; }
  function line(x1, y1, x2, y2, cls) { return { t: 'line', x1: x1, y1: y1, x2: x2, y2: y2, cls: cls || 'axis' }; }
  // a place-value chart: columns at cx-70, cx, cx+70; header at y0, rows 50 apart below it
  var CW = 70;
  function chartX(cx, p) { return cx + (PLACES.indexOf(p) - 1) * CW; }
  function chartInk(nums, cx, y0) {
    var ink = PLACES.map(function (p) { return T(chartX(cx, p), y0, p.toUpperCase(), 'tick'); });
    ink.push(line(cx - 105, y0 + 10, cx + 105, y0 + 10, 'axis'), line(cx - 35, y0 - 18, cx - 35, y0 + 10 + nums.length * 50, 'axis'), line(cx + 35, y0 - 18, cx + 35, y0 + 10 + nums.length * 50, 'axis'));
    nums.forEach(function (n, r) { var s = String(n); while (s.length < 3) s = ' ' + s; s.split('').forEach(function (x, i) { if (x !== ' ') ink.push(T(chartX(cx, PLACES[i]), y0 + 52 + r * 50, x, 'big')); }); });
    return ink;
  }
  function ringCol(cx, y0, rows, p, r0, r1) { r0 = r0 || 0; r1 = r1 == null ? rows - 1 : r1; return rect(chartX(cx, p) - 30, y0 + 14 + r0 * 50, 60, (r1 - r0 + 1) * 50 - 4); }
  // base-ten blocks on one half of the board (x0 = 20 or 310): flats, rods, cubes
  function blockInk(B, x0) {
    var ink = [], i;
    for (i = 0; i < B.h; i++) { var x = x0 + 10 + i * 48, y = 80, d = 'M' + x + ' ' + y + ' h40 v40 h-40 Z'; for (var k = 10; k < 40; k += 10) d += ' M' + (x + k) + ' ' + y + ' v40 M' + x + ' ' + (y + k) + ' h40'; ink.push({ t: 'path', d: d, cls: 'flat' }); }
    for (i = 0; i < B.t; i++) ink.push(line(x0 + 14 + i * 17, 136, x0 + 14 + i * 17, 196, 'ten'));
    for (i = 0; i < B.o; i++) ink.push({ t: 'circle', cx: x0 + 16 + (i % 10) * 24, cy: 216 + Math.floor(i / 10) * 22, r: 7, cls: 'one' });
    return ink;
  }
  // a number line on the board from L to Rr (ten gaps), with end labels
  function lineInk(L, Rr, Y, mid) {
    var X = function (n) { return 60 + (n - L) / (Rr - L) * 480; }, ink = [line(40, Y, 560, Y)];
    for (var i = 0; i <= 10; i++) ink.push(line(60 + i * 48, Y - (i % 5 ? 8 : 14), 60 + i * 48, Y + (i % 5 ? 8 : 14)));
    ink.push(T(60, Y + 40, L, 'tick'), T(540, Y + 40, Rr, 'tick'));
    if (mid) ink.push(T(300, Y + 40, (L + Rr) / 2, 'tick'));
    return { ink: ink, X: X };
  }
  function title(s) { return T(300, 40, s, s.length <= 14 ? 'big' : 'lab'); }
  function final(s, y) { return T(300, y || 326, s, s.length <= 18 ? 'big good' : 'lab good'); }
  // check a board stays inside the 600 x 340 board (text width estimated) and has 3 to 6 steps
  function boardAudit(B) {
    if (B.steps.length < 3 || B.steps.length > 6) return B.steps.length + ' steps';
    var size = { big: 46, lab: 28, small: 22, tick: 20 };
    for (var s = 0; s < B.steps.length; s++) for (var k = 0; k < B.steps[s].ink.length; k++) {
      var sh = B.steps[s].ink[k], bad = false;
      if (sh.t === 'rect') bad = sh.x < 0 || sh.y < 0 || sh.x + sh.width > 600 || sh.y + sh.height > 340;
      else if (sh.t === 'line') bad = [sh.x1, sh.x2].some(function (x) { return x < 0 || x > 600; }) || [sh.y1, sh.y2].some(function (y) { return y < 0 || y > 340; });
      else if (sh.t === 'circle') bad = sh.cx - sh.r < 0 || sh.cx + sh.r > 600 || sh.cy - sh.r < 0 || sh.cy + sh.r > 340;
      else if (sh.t === 'path') { var nums = (sh.d.match(/-?\d+(\.\d+)?/g) || []).map(Number); bad = nums.some(function (v) { return v < -40 || v > 600; }); }
      else if (sh.t === 'text') { var fs = size[(sh.cls || 'lab').split(' ')[0]] || 30, w = String(sh.txt).length * fs * 0.5; bad = sh.x - w / 2 < 0 || sh.x + w / 2 > 600 || sh.y - fs * 0.75 < 0 || sh.y > 340; }
      if (bad) return 'shape outside the board: ' + JSON.stringify(sh);
    }
    return '';
  }
  // a different example of the same family, level and kind
  function other(make, q, R, test) { for (var g = 0; g < 80; g++) { var e = make(q.lv, R, q.kind); if (e.key !== q.key && (!test || test(e))) return e; } return make(q.lv, R, q.kind); }
  // capital letter at the start of each sentence a step says
  function tidy(B) { B.steps.forEach(function (st) { st.say = st.say.replace(/(^|[.!?] )([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); }); }); return B; }
  // a whiteboard comparing two numbers in a chart: hundreds first, then tens, then ones, then the answer
  function chartCompareSteps(a, b, opening, ending) {
    var cx = 300, y0 = 96, p = firstDiff(a, b), A = dg(a), B = dg(b), hi = Math.max(a, b), lo = Math.min(a, b), H = dg(hi), L = dg(lo);
    var steps = [{ say: opening, ink: [title(a + ' and ' + b)] }, { say: 'Line up the places in a chart: hundreds, tens, ones.', ink: chartInk([a, b], cx, y0) }];
    var same = PLACES.slice(0, PLACES.indexOf(p));
    if (same.length) steps.push({ say: same.map(function (x) { return 'The ' + PN[x] + ' are the same: ' + A[x] + ' and ' + B[x] + '.'; }).join(' ') + ' Look at the next place.', ink: same.map(function (x) { return ringCol(cx, y0, 2, x); }).concat([T(chartX(cx, same[0]) - (same.length > 1 ? 0 : 0), 236, 'same', 'small')]) });
    steps.push({ say: 'The ' + PN[p] + ' are different: ' + beat(H[p], L[p], p) + '.' + (p !== 'h' || L.t + L.o > H.t + H.o ? ' The other digits do not matter now.' : ''), ink: [ringCol(cx, y0, 2, p), T(chartX(cx, p), 236, H[p] + ' > ' + L[p], 'small red')] });
    steps.push({ say: ending, ink: [final(a + ' ' + (a > b ? '>' : '<') + ' ' + b, 314)] });
    return steps;
  }

  /* ================= MODELS: which blocks show more? ================= */
  function pieces(B) { return B.h + B.t + B.o; }
  function modelsMake(lv, R, want) {
    var kind = want || (lv === 1 ? 'models-h' : lv === 2 ? 'models-t' : lv === 3 ? 'models-trap' : (R() < 0.4 ? 'models-same' : 'models-unbundled'));
    var X, Y, g;
    for (g = 0; g < 400; g++) {
      if (kind === 'models-h') { X = { h: ri(1, 4, R), t: ri(0, 9, R), o: ri(0, 9, R) }; Y = { h: ri(0, 4, R), t: ri(0, 9, R), o: ri(0, 9, R) }; if (X.h === Y.h) continue; }
      else if (kind === 'models-t') { var h = ri(0, 3, R); X = { h: h, t: ri(1, 9, R), o: ri(0, 3, R) }; Y = { h: h, t: ri(0, X.t - 1, R), o: ri(5, 9, R) }; if (pieces(Y) <= pieces(X)) continue; }
      else if (kind === 'models-trap') { X = { h: ri(1, 4, R), t: ri(0, 2, R), o: ri(0, 3, R) }; Y = { h: X.h - 1, t: ri(6, 9, R), o: ri(5, 9, R) }; }
      else if (kind === 'models-same') { var n = ri(1, 4, R) * 100 + ri(0, 5, R) * 10 + ri(0, 9, R), N = dg(n); X = N; Y = R() < 0.6 || !N.t ? { h: N.h - 1, t: N.t + 10, o: N.o } : { h: N.h, t: N.t - 1, o: N.o + 10 }; if (Y.o > 15) continue; }
      else { Y = { h: ri(0, 3, R), t: ri(10, 15, R), o: ri(0, 9, R) }; var vy = val(Y), vx = vy + pick([-1, 1], R) * ri(5, 60, R); if (vx < 10 || vx > 599 || Math.floor(vx / 100) === Math.floor(vy / 100) && R() < 0.5) continue; X = dg(vx); }
      break;
    }
    var sw = R() < 0.5, A = sw ? X : Y, B = sw ? Y : X, a = val(A), b = val(B);
    var q = { fam: 'models', kind: kind, lv: lv, A: A, B: B, a: a, b: b, input: 'choice', choices: ['A', 'B', 'They are the same'], ans: cmpIdx(a, b), key: 'models-' + [A.h, A.t, A.o, B.h, B.t, B.o].join('.') };
    q.model = lv === 1 ? 'shown' : lv === 2 ? 'reveal' : 'none';
    q.text = 'Which shows more?' + (lv === 1 ? ' A flat is 100, a rod is 10 and a cube is 1.' : '');
    q.say = q.text;
    var dsc = function (Bk) { return Bk.h + (Bk.h === 1 ? ' flat, ' : ' flats, ') + Bk.t + (Bk.t === 1 ? ' rod and ' : ' rods and ') + Bk.o + (Bk.o === 1 ? ' cube' : ' cubes'); };
    q.explain = { steps: ['A: ' + dsc(A) + ' = ' + a + '.', 'B: ' + dsc(B) + ' = ' + b + '.', a === b ? 'Both show ' + a + '. They are the same.' : 'Compare the values: ' + Math.max(a, b) + ' > ' + Math.min(a, b) + '. So ' + (a > b ? 'A' : 'B') + ' shows more.'] };
    q.fig = { node: function () { return html(pair(A, B, false) + (q.model === 'shown' ? key() : '')).node(); } };
    if (q.model === 'reveal') q.fig = reveal(pair(A, B, false), key(), 'Show the key');
    q.explain.fig = html(pair(A, B, true) + key());
    var more = pieces(A) > pieces(B) ? 0 : pieces(B) > pieces(A) ? 1 : -1;
    return finish(q, function (i) {
      if (i === 2) return 'slip';
      if (i === more) return 'piece-count';
      if (q.ans === 2) return 'not-traded';
      return 'slip';
    }, {
      'piece-count': 'Look at what the blocks are worth, not how many there are. One flat is worth 10 rods. A is ' + a + ' and B is ' + b + '.',
      'not-traded': 'Trade 10 rods for 1 flat, or 10 cubes for 1 rod. Then both pictures show ' + a + '. They are the same.',
      'slip': a === b ? 'Work out what each picture is worth. Both are ' + a + ', so they are the same.' : 'Work out what each picture is worth: A is ' + a + ' and B is ' + b + '. ' + (a > b ? 'A' : 'B') + ' shows more.'
    });
  }
  function modelsAudit(q) {
    var a = val(q.A), b = val(q.B);
    if (a !== q.a || b !== q.b || q.ans !== cmpIdx(a, b) || q.choices[q.ans] !== (a > b ? 'A' : a < b ? 'B' : 'They are the same')) return 'models answer';
    if ([q.A, q.B].some(function (B) { return B.h > 5 || B.t > 15 || B.o > 15 || B.h < 0; })) return 'too many blocks to draw';
    var want = { 1: ['models-h', 'shown'], 2: ['models-t', 'reveal'], 3: ['models-trap', 'none'] }[q.lv];
    if (want && (q.kind !== want[0] || q.model !== want[1])) return 'level ' + q.lv + ' kind/model';
    if (q.lv === 4 && (!/models-(same|unbundled)/.test(q.kind) || q.model !== 'none')) return 'gold kind';
    var big = a > b ? q.A : q.B, small = a > b ? q.B : q.A;
    if (q.kind === 'models-h' && q.A.h === q.B.h) return 'hundreds should differ';
    if ((q.kind === 'models-t' || q.kind === 'models-trap') && pieces(small) <= pieces(big)) return 'trap: the lesser should have more pieces';
    if (q.kind === 'models-t' && q.A.h !== q.B.h) return 'tens kind should share hundreds';
    if (q.kind === 'models-same' && (a !== b || (q.A.t < 10 && q.A.o < 10 && q.B.t < 10 && q.B.o < 10))) return 'same kind';
    if (q.kind === 'models-unbundled' && (a === b || (q.A.t < 10 && q.B.t < 10))) return 'unbundled kind';
    return '';
  }
  function modelsBoard(q, R) {
    var e = other(modelsMake, q, R, function (e) { return e.a !== q.a || e.b !== q.b; }), A = e.A, B = e.B, a = e.a, b = e.b;
    var dW = function (Bk) { return [Bk.h ? cnt(Bk.h, 'h') : '', Bk.t ? cnt(Bk.t, 't') : '', Bk.o ? cnt(Bk.o, 'o') : ''].filter(Boolean).join(', ') || 'nothing'; };
    var steps = [{ say: 'Which shows more? Squares are hundreds, sticks are tens and dots are ones.', ink: [title('Which shows more?'), line(300, 62, 300, 250, 'axis'), T(155, 70, 'A', 'small'), T(445, 70, 'B', 'small')].concat(blockInk(A, 20), blockInk(B, 310)) }];
    steps.push({ say: 'A is ' + dW(A) + '. That is worth ' + a + '.', ink: [T(155, 282, '= ' + a, 'lab')] });
    steps.push({ say: 'B is ' + dW(B) + '. That is worth ' + b + '.', ink: [T(445, 282, '= ' + b, 'lab')] });
    var hiB = a > b ? A : B, loB = a > b ? B : A;
    var say = a === b ? 'Both are worth ' + a + '. They show the same.' : (pieces(loB) > pieces(hiB) ? (a > b ? 'B' : 'A') + ' has more blocks, but ' + (a > b ? 'A' : 'B') + ' is worth more. ' : '') + Math.max(a, b) + ' is greater than ' + Math.min(a, b) + ', so ' + (a > b ? 'A' : 'B') + ' shows more.';
    steps.push({ say: say, ink: (a === b ? [] : [rect((a > b ? 155 : 445) - 70, 254, 140, 38)]).concat([final(a + ' ' + (a > b ? '>' : a < b ? '<' : '=') + ' ' + b)]) });
    return { title: 'Blocks: what are they worth?', steps: steps };
  }

  /* ================= PLACE: which place decides? ================= */
  function placeMake(lv, R, want) {
    var kind = want || (lv === 4 ? 'place-why' : 'place-which'), p, P;
    if (kind === 'place-why') { p = pick(['h', 't'], R); P = pairDiff(p, R, true); }
    else { p = lv === 1 ? pick(['h', 't'], R) : pick(['h', 't', 'o'], R); P = pairDiff(p, R, lv === 3 && p !== 'o' && R() < 0.6); }
    var a = P.a, b = P.b, hi = P.hi, lo = P.lo, H = dg(hi), L = dg(lo), ai = PLACES.indexOf(p);
    var q = { fam: 'place', kind: kind, lv: lv, a: a, b: b, place: p, lure: P.lure, input: 'choice', key: kind + '-' + a + '-' + b };
    q.model = lv === 1 ? 'shown' : lv === 2 ? 'reveal' : 'none';
    q.explain = { steps: cmpSteps(a, b) };
    if (kind === 'place-which') {
      q.choices = ['Hundreds', 'Tens', 'Ones']; q.ans = ai;
      q.text = 'Compare ' + a + ' and ' + b + '. Which place decides which number is greater?'; q.say = sp(q.text);
      setFig(q, q.model === 'none' ? cards([a, b]) : '', cols([a, b]), 'Show the chart', false, cols([a, b]));
      return finish(q, function (i) {
        if (i < ai) return 'same-place';
        return L[PLACES[i]] > H[PLACES[i]] ? 'biggest-digit' : 'skip-place';
      }, {
        'same-place': 'The ' + PLACES.slice(0, Math.max(1, ai)).map(function (x) { return PN[x]; }).join(' and the ') + ' are the same in both numbers, so they cannot decide. Move right: the ' + PN[p] + ' are different.',
        'skip-place': 'Start with the hundreds and move right. The first place where the digits are different decides. Here it is the ' + PN[p] + '.',
        'biggest-digit': lo + ' has bigger digits further right, but the ' + PN[p] + ' come first, and they decide: ' + beat(H[p], L[p], p) + '.',
        'slip': 'Compare the hundreds first, then the tens, then the ones. The ' + PN[p] + ' are the first place that is different.'
      });
    }
    // gold: which statement is right (and why)?
    var later = PLACES.filter(function (x, i) { return i > ai && L[x] > H[x]; })[0] || 'o';
    var wrongPlace = p === 'h' ? 't' : 'h';
    var opts = [{ t: hi + ' > ' + lo + ': the ' + PN[p] + ' decide', ok: true }, { t: lo + ' > ' + hi + ': the ' + PN[later] + ' decide', tag: 'biggest-digit' }, { t: hi + ' > ' + lo + ': the ' + PN[wrongPlace] + ' decide', tag: p === 'h' ? 'skip-place' : 'same-place' }];
    opts = shuffle(opts, R); q.choices = opts.map(function (o) { return o.t; }); q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true); q.opts = opts;
    q.text = 'Which is right?'; q.say = 'Which is right? Compare ' + words(a) + ' and ' + words(b) + '.';
    setFig(q, cards([a, b]), cols([a, b]), '', false, cols([a, b])); q.fig = html(cards([a, b]));
    return finish(q, function (i) { return opts[i].tag; }, {
      'biggest-digit': lo + ' has more ' + PN[later] + ', but the ' + PN[later] + ' do not decide. Start with the hundreds: the ' + PN[p] + ' are the first place that is different, and ' + beat(H[p], L[p], p) + '.',
      'skip-place': hi + ' is greater, but not because of the ' + PN[wrongPlace] + ': ' + lo + ' has more ' + PN[wrongPlace] + '. The hundreds come first, and they decide.',
      'same-place': 'Both numbers have ' + cnt(H.h, 'h') + ', so the hundreds cannot decide. The tens are the first place that is different.',
      'slip': 'Start with the hundreds and move right. The first place that is different decides.'
    });
  }
  function placeAudit(q) {
    var p = firstDiff(q.a, q.b);
    if (!p || p !== q.place || q.a < 100 || q.b < 100) return 'place numbers';
    var hi = Math.max(q.a, q.b), lo = Math.min(q.a, q.b);
    if (q.kind === 'place-which') {
      if (q.choices[q.ans] !== PL[p]) return 'place answer';
      if (q.lv === 1 && (p === 'o' || q.model !== 'shown')) return 'level 1 rules';
      if (q.lv === 2 && q.model !== 'reveal') return 'level 2 rules';
      if (q.lv >= 3 && q.model !== 'none') return 'level 3 rules';
      if (q.lv === 4) return 'gold should be place-why';
    } else {
      if (q.choices[q.ans] !== hi + ' > ' + lo + ': the ' + PN[p] + ' decide') return 'why answer';
      if (q.lv !== 4 || !q.lure || p === 'o') return 'why only in gold, with a lure';
    }
    return '';
  }
  function placeBoard(q, R) {
    var e = other(placeMake, q, R, function (e) { return e.place === q.place || q.kind === 'place-why'; }), a = e.a, b = e.b, hi = Math.max(a, b), p = e.place;
    var steps = chartCompareSteps(a, b, 'Which place decides which number is greater: ' + words(a) + ' or ' + words(b) + '?', 'The ' + PN[p] + ' decide. So ' + words(hi) + ' is greater.');
    if (q.kind === 'place-why') {
      var lo = Math.min(a, b), L = dg(lo), H = dg(hi), later = PLACES.filter(function (x, i) { return i > PLACES.indexOf(p) && L[x] > H[x]; })[0];
      if (later) steps.splice(steps.length - 1, 0, { say: 'Careful: ' + words(lo) + ' has more ' + PN[later] + ', but that does not matter. The ' + PN[p] + ' come first.', ink: [ringCol(300, 96, 2, later, PLACES.indexOf(p) >= 0 && lo === a ? 0 : 1, lo === a ? 0 : 1), T(chartX(300, later), 268, 'not this', 'small red')] });
    }
    return { title: 'Which place decides?', steps: steps.slice(0, 6) };
  }

  /* ================= GREATER: which is greater? ================= */
  function greaterMake(lv, R, want) {
    var kind = want || (lv === 4 ? (R() < 0.6 ? 'greater-critique' : 'greater-less') : 'greater-which'), P;
    if (lv === 1) P = pairDiff('h', R, R() < 0.4);
    else if (lv === 2) P = R() < 0.6 ? pairDiff('t', R, R() < 0.5) : pairDiff('h', R, true);
    else if (lv === 3) { var w = R(); P = w < 0.35 ? pairDiff('o', R) : w < 0.65 ? pairDiff('t', R, true) : w < 0.85 ? pairDiff('len', R) : pairDiff('h', R, true); }
    else P = R() < 0.5 ? pairDiff('len', R) : pairDiff(pick(['h', 't'], R), R, true);
    var a = P.a, b = P.b, hi = P.hi, lo = P.lo;
    var q = { fam: 'greater', kind: kind, lv: lv, a: a, b: b, p: P.p, lure: P.lure, input: 'choice', key: kind + '-' + a + '-' + b };
    q.model = lv === 1 ? 'shown' : lv === 2 ? 'reveal' : 'none';
    q.explain = { steps: cmpSteps(a, b) };
    if (kind === 'greater-critique') {
      var nm = twoNames(R), right = nm[0], wrong = nm[1], why = P.p === 'len' ? 'it starts with ' + String(lo)[0] : 'it has a ' + maxDigit(lo);
      q.choices = R() < 0.5 ? [right, wrong, 'Neither'] : [wrong, right, 'Neither']; q.ans = q.choices.indexOf(right); q.names = nm;
      q.text = wrong + ' says ' + lo + ' is greater, because ' + why + '. ' + right + ' says ' + hi + ' is greater. Who is right?'; q.say = sp(q.text);
      q.fig = html(cards([a, b])); q.explain.fig = html(cols([a, b]));
      var wtag = whyWrong(lo, hi);
      return finish(q, function (i) { return i === 2 ? 'slip' : wtag; }, cmpTips(lo, hi, { 'slip': 'One of them is right. Line up the places and compare the hundreds first: ' + hi + ' is greater, so ' + right + ' is right.' }));
    }
    var less = kind === 'greater-less';
    q.choices = [String(a), String(b), 'They are equal']; q.ans = a === b ? 2 : less ? (a < b ? 0 : 1) : cmpIdx(a, b);
    q.text = less ? 'Which is less?' : 'Which is greater?'; q.say = (less ? 'Which is less: ' : 'Which is greater: ') + words(a) + ' or ' + words(b) + '?';
    setFig(q, q.model === 'none' ? cards([a, b]) : '', cols([a, b]), 'Show the chart', false, cols([a, b]));
    return finish(q, function (i) {
      if (i === 2) return 'not-same';
      return whyWrong(lo, hi);
    }, cmpTips(lo, hi, {
      'not-same': i2(a, b, less)
    }));
  }
  function i2(a, b, less) { var hi = Math.max(a, b), lo = Math.min(a, b), p = firstDiff(a, b); return p ? 'The numbers are not the same. ' + (less ? lo + ' is less' : hi + ' is greater') + ': compare the ' + PN[p] + '.' : 'Every place is the same, so they are equal.'; }
  function greaterAudit(q) {
    var a = q.a, b = q.b, hi = Math.max(a, b), lo = Math.min(a, b), p = firstDiff(a, b);
    if (q.kind === 'greater-critique') {
      if (q.lv !== 4 || a === b || q.choices[q.ans] !== q.names[0] || q.text.indexOf(q.names[0] + ' says ' + hi) < 0) return 'critique answer';
      return whyWrong(lo, hi) === 'slip' ? 'critique without a misconception' : '';
    }
    var want = a === b ? 'They are equal' : String(q.kind === 'greater-less' ? lo : hi);
    if (q.choices[q.ans] !== want) return 'greater answer';
    if (q.lv === 1 && (p !== 'h' || q.model !== 'shown')) return 'level 1 hundreds differ, chart shown';
    if (q.lv === 2 && (p === 'o' || !p || q.model !== 'reveal')) return 'level 2 rules';
    if (q.lv >= 3 && q.model !== 'none') return 'level 3 symbols only';
    if (q.kind === 'greater-less' && q.lv !== 4) return 'less only in gold';
    if (q.lv === 4 && (a === b || (!q.lure && q.p !== 'len'))) return 'gold uses lures';
    return '';
  }
  function greaterBoard(q, R) {
    var e = other(greaterMake, q, R, function (e) { return e.a !== e.b; }), a = e.a, b = e.b, hi = Math.max(a, b), lo = Math.min(a, b);
    if (q.kind === 'greater-critique' || (q.kind === 'greater-less' && e.lure)) {
      var why = e.p === 'len' ? String(lo)[0] + ' is big' : 'it has a ' + maxDigit(lo);
      var st = [{ say: 'Sam says ' + words(lo) + ' is greater than ' + words(hi) + ', because ' + why + '. Is Sam right?', ink: [title('Sam: ' + lo + ' > ' + hi + '?')] }];
      var cs = chartCompareSteps(a, b, '', 'So Sam is not right. ' + words(hi) + ' is greater. The hundreds decide first, not the biggest digit.');
      return { title: 'Find the mistake', steps: st.concat(cs.slice(1)).slice(0, 6) };
    }
    var less = q.kind === 'greater-less';
    return { title: less ? 'Which is less?' : 'Which is greater?', steps: chartCompareSteps(a, b, (less ? 'Which is less: ' : 'Which is greater: ') + words(a) + ' or ' + words(b) + '?', less ? words(lo) + ' is less.' : words(hi) + ' is greater.') };
  }

  /* ================= SIGN: >, < or = ================= */
  var SIGNS = ['>', '<', '='];
  function signMake(lv, R, want) {
    var kind = want || (lv === 1 ? 'sign-blocks' : lv === 2 ? 'sign-chart' : lv === 3 ? 'sign-box' : (R() < 0.6 ? 'sign-true' : 'sign-box')), P;
    if (kind === 'sign-blocks') { for (var g = 0; g < 50; g++) { P = R() < 0.1 ? eqPair(R) : pairDiff(pick(['h', 't'], R), R); if (P.hi <= 599) break; } }
    else if (kind === 'sign-chart') P = R() < 0.1 ? eqPair(R) : pairDiff(pick(['h', 't'], R), R, R() < 0.5);
    else if (lv === 3) { var w = R(); P = w < 0.12 ? eqPair(R) : w < 0.4 ? pairDiff('o', R) : w < 0.7 ? pairDiff('t', R, true) : pairDiff('len', R); }
    else P = R() < 0.5 ? pairDiff('len', R) : pairDiff(pick(['h', 't'], R), R, true);
    if (P.hi > 599 && kind === 'sign-blocks') P = { a: 352, b: 325, hi: 352, lo: 325, p: 't' };
    var a = P.a, b = P.b, hi = P.hi, lo = P.lo;
    var q = { fam: 'sign', kind: kind, lv: lv, a: a, b: b, p: P.p, lure: !!P.lure, input: 'choice', key: kind + '-' + a + '-' + b };
    q.model = lv === 1 ? 'shown' : lv === 2 ? 'reveal' : 'none';
    q.explain = { steps: cmpSteps(a, b).concat(a === b ? [] : ['The open side faces the greater number: ' + a + ' ' + SIGNS[cmpIdx(a, b)] + ' ' + b + '.']) };
    var tips = {
      'symbol': hi + ' is greater, so the open side of the sign faces ' + hi + ': ' + (a === hi ? a + ' > ' + b : a + ' < ' + b) + '. Read it from the left: ' + (a === hi ? a + ' is greater than ' + b : a + ' is less than ' + b) + '.',
      'slip': a === b ? 'Every place is the same, so the numbers are equal: ' + a + ' = ' + b + '.' : 'The numbers are not equal. ' + hi + ' is greater, so use > or <, with the open side facing ' + hi + '.'
    };
    if (kind === 'sign-true') {
      var t1 = R() < 0.5 ? hi + ' > ' + lo : lo + ' < ' + hi;
      var lures = shuffle([{ t: lo + ' > ' + hi, tag: 'symbol' }, { t: hi + ' < ' + lo, tag: 'symbol' }, { t: hi + ' = ' + lo, tag: 'slip' }], R).slice(0, 2);
      var opts = shuffle([{ t: t1, ok: true }].concat(lures), R);
      q.choices = opts.map(function (o) { return o.t; }); q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true); q.opts = opts;
      q.text = 'Which is true?'; q.say = 'Which is true? Compare ' + words(a) + ' and ' + words(b) + '.';
      q.fig = html(cards([a, b])); q.explain.fig = html(cols([a, b]));
      tips.symbol = hi + ' is greater. The open side of the sign always faces the greater number: ' + hi + ' > ' + lo + ' and ' + lo + ' < ' + hi + '.';
      if (whyWrong(lo, hi) !== 'slip') { var wt = whyWrong(lo, hi), ct = cmpTips(lo, hi); tips.symbol += ' ' + ct[wt].split('. ').slice(0, 1).join('') + '.'; }
      return finish(q, function (i) { return opts[i].tag; }, tips);
    }
    q.choices = SIGNS.slice(); q.ans = cmpIdx(a, b);
    q.text = 'Which sign goes in the box?' + (kind === 'sign-blocks' ? ' A is ' + a + ' and B is ' + b + '.' : ''); q.say = (kind === 'sign-blocks' ? 'A is ' + words(a) + ' and B is ' + words(b) + '. ' : '') + 'Which sign goes between ' + words(a) + ' and ' + words(b) + '?';
    if (kind === 'sign-blocks') { q.fig = html(pair(dg(a), dg(b), true) + box(a, b) + note('The open side faces the greater number.')); q.explain.fig = html(cols([a, b])); }
    else setFig(q, box(a, b), cols([a, b]), 'Show the chart', false, cols([a, b]));
    return finish(q, function (i) { return i === 2 || a === b ? 'slip' : 'symbol'; }, tips);
  }
  function signAudit(q) {
    var a = q.a, b = q.b, hi = Math.max(a, b), lo = Math.min(a, b), p = firstDiff(a, b);
    if (q.kind === 'sign-true') {
      var r = q.choices[q.ans]; if (r !== hi + ' > ' + lo && r !== lo + ' < ' + hi) return 'true sentence';
      var trueN = q.choices.filter(function (c) { var m = c.split(' '), x = +m[0], y = +m[2]; return m[1] === '>' ? x > y : m[1] === '<' ? x < y : x === y; }).length;
      if (trueN !== 1) return 'more than one true sentence';
      return q.lv === 4 && a !== b ? '' : 'true-sentence only in gold';
    }
    if (q.choices.join('') !== '><=' || q.ans !== (a === b ? 2 : a > b ? 0 : 1)) return 'sign answer';
    var want = { 1: ['sign-blocks', 'shown'], 2: ['sign-chart', 'reveal'], 3: ['sign-box', 'none'], 4: ['sign-box', 'none'] }[q.lv];
    if (q.kind !== want[0] || q.model !== want[1]) return 'level ' + q.lv + ' kind/model';
    if (q.kind === 'sign-blocks' && hi > 599) return 'too many flats to draw';
    if (q.lv === 4 && (a === b || (!q.lure && q.p !== 'len'))) return 'gold uses lures';
    if (q.lv <= 2 && p === 'o') return 'ones only from level 3';
    return '';
  }
  function signBoard(q, R) {
    var e = other(signMake, q, R, function (e) { return e.a !== e.b; }), a = e.a, b = e.b, hi = Math.max(a, b), lo = Math.min(a, b), p = firstDiff(a, b), H = dg(hi), L = dg(lo), s = a > b ? '>' : '<';
    var steps = [{ say: 'Which sign goes between ' + words(a) + ' and ' + words(b) + '?', ink: [T(300, 60, a + '  ☐  ' + b, 'big')] }];
    steps.push({ say: 'First find the greater number. The ' + PN[p] + ' decide: ' + beat(H[p], L[p], p) + '. So ' + words(hi) + ' is greater.', ink: chartInk([a, b], 300, 116).concat([ringCol(300, 116, 2, p)]) });
    steps.push({ say: 'The open side of the sign faces the greater number, ' + words(hi) + '. The point faces ' + words(lo) + '.', ink: [T(300, 60, s, 'big good'), T(a > b ? 150 : 450, 60, 'greater', 'small')] });
    var crit = q.kind === 'sign-true' || q.lv >= 3, rs = a + ' ' + (s === '>' ? '<' : '>') + ' ' + b;
    if (crit) steps.push({ say: 'Careful: ' + rs + ' would be wrong. The open side would face the smaller number.', ink: [T(150, 316, rs, 'lab red'), line(70, 306, 230, 306, 'cross')] });
    steps.push({ say: 'Read it from the left: ' + words(a) + (a > b ? ' is greater than ' : ' is less than ') + words(b) + '.', ink: [Object.assign(final(a + ' ' + s + ' ' + b, 326), { x: crit ? 450 : 300 })] });
    return { title: 'Choosing the sign', steps: steps };
  }

  /* ================= LINE: greater is further right ================= */
  function lineMake(lv, R, want) {
    var kind = want || (lv === 1 ? 'line-which' : lv === 2 ? 'line-dot' : lv === 3 ? 'line-zoom' : 'line-wide'), L, Rr, P, g, mid = false;
    for (g = 0; g < 300; g++) {
      if (kind === 'line-which' || kind === 'line-dot') { P = pairDiff('t', R); L = Math.floor(P.lo / 100) * 100; Rr = L + 100; if (P.hi - P.lo < (kind === 'line-which' ? 25 : 15)) continue; }
      else if (kind === 'line-zoom') { P = pairDiff('o', R); L = Math.floor(P.lo / 10) * 10; Rr = L + 10; if (P.hi - P.lo < 3) continue; }
      else { P = R() < 0.5 ? pairDiff('len', R) : pairDiff('h', R, true); L = Math.floor(P.lo / 100) * 100; Rr = L + 200; mid = true; if (P.hi >= Rr || P.hi - P.lo < 30) continue; }
      if (P.lo <= L || P.hi >= Rr) continue;
      break;
    }
    var a = P.a, b = P.b, hi = P.hi, lo = P.lo, left = R() < 0.5;
    var q = { fam: 'line', kind: kind, lv: lv, a: a, b: b, L: L, Rr: Rr, p: P.p, lure: P.lure, input: 'choice', key: kind + '-' + a + '-' + b };
    q.model = lv === 1 ? 'shown' : lv === 2 ? 'reveal' : 'none';
    q.explain = { steps: ['On a number line, numbers grow as you go right.', hi + ' > ' + lo + ', so ' + hi + ' is further right.'] };
    var arrow = note('Greater is further right ➜');
    if (kind === 'line-which') {
      q.choices = [String(a), String(b), 'They are equal']; q.ans = cmpIdx(a, b);
      q.text = 'Which is greater?'; q.say = 'Look at the number line. Which is greater: ' + words(a) + ' or ' + words(b) + '?';
      q.fig = html(numline(L, Rr, [[a, a], [b, b]]) + arrow); q.explain.fig = q.fig;
      return finish(q, function (i) { if (i === 2) return 'slip'; var w = whyWrong(lo, hi); return w === 'slip' ? 'line-left' : w; }, cmpTips(lo, hi, {
        'line-left': 'Numbers grow as you go right on a number line. ' + hi + ' is further right, so it is greater.',
        'slip': 'The dots are in different places, so the numbers are not equal. The dot further right, ' + hi + ', is greater.'
      }));
    }
    // a dot question: A and B in order along the line
    var pA = left ? lo : hi, pB = left ? hi : lo, askHi = kind === 'line-dot' ? true : R() < 0.6, target = askHi ? hi : lo;
    q.dots = { A: pA, B: pB }; q.target = target;
    q.choices = ['A', 'B']; q.ans = pA === target ? 0 : 1;
    q.text = 'One dot is ' + a + '. The other is ' + b + '. Which dot is ' + target + '?'; q.say = sp(q.text);
    var lineH = numline(L, Rr, [[pA, 'A'], [pB, 'B']], mid);
    setFig(q, lineH, arrow, 'Show a hint', false);
    q.explain.fig = html(numline(L, Rr, [[pA, 'A ' + pA], [pB, 'B ' + pB]], mid) + arrow);
    q.explain.steps.push('So ' + (askHi ? 'the dot further right' : 'the dot further left') + ', ' + (q.ans === 0 ? 'A' : 'B') + ', is ' + target + '.');
    var w = whyWrong(lo, hi);
    return finish(q, function () { return w === 'slip' ? 'line-left' : w; }, cmpTips(lo, hi, {
      'line-left': 'Numbers grow as you go right. ' + hi + ' is the greater number, so its dot is further right. ' + lo + ' is further left.'
    }));
  }
  function lineAudit(q) {
    var a = q.a, b = q.b, hi = Math.max(a, b), lo = Math.min(a, b);
    if ([a, b].some(function (v) { return v <= q.L || v >= q.Rr; })) return 'dot off the line';
    if (q.kind === 'line-which') { if (q.choices[q.ans] !== String(hi)) return 'which answer'; }
    else {
      var right = q.dots.A > q.dots.B ? 'A' : 'B', left = right === 'A' ? 'B' : 'A';
      if ([q.dots.A, q.dots.B].sort().join() !== [a, b].sort().join() || q.choices[q.ans] !== (q.target === hi ? right : left)) return 'dot answer';
      var leftFirst = q.dots.A < q.dots.B; if (typeof leftFirst !== 'boolean') return 'dots';
    }
    var want = { 1: ['line-which', 100, 'shown'], 2: ['line-dot', 100, 'reveal'], 3: ['line-zoom', 10, 'none'], 4: ['line-wide', 200, 'none'] }[q.lv];
    if (q.kind !== want[0] || q.Rr - q.L !== want[1] || q.model !== want[2]) return 'level ' + q.lv + ' line';
    if ((hi - lo) / (q.Rr - q.L) < 0.15) return 'dots too close';
    if (q.lv === 4 && !q.lure && q.p !== 'len') return 'gold uses lures';
    return '';
  }
  function lineBoard(q, R) {
    var e = other(lineMake, q, R), a = e.a, b = e.b, hi = Math.max(a, b), lo = Math.min(a, b), Y = 180;
    var NL = lineInk(e.L, e.Rr, Y, e.kind === 'line-wide'), X = NL.X;
    var steps = [{ say: 'Where do ' + words(a) + ' and ' + words(b) + ' go on the number line?', ink: [title(a + ' and ' + b)].concat(NL.ink) }];
    steps.push({ say: 'Mark both numbers. ' + words(lo) + ' is here, and ' + words(hi) + ' is here.', ink: [{ t: 'circle', cx: X(lo), cy: Y, r: 9, cls: 'dotmark' }, T(X(lo), Y - 26, lo, 'small'), { t: 'circle', cx: X(hi), cy: Y, r: 9, cls: 'dotmark' }, T(X(hi), Y - 26, hi, 'small')] });
    steps.push({ say: 'Numbers grow as you go right. ' + words(hi) + ' is further right.', ink: [{ t: 'path', d: 'M120 258 H470 M450 246 L472 258 L450 270', cls: 'hop' }, T(300, 246, 'greater', 'small')] });
    steps.push({ say: 'So ' + words(hi) + ' is greater than ' + words(lo) + '.', ink: [{ t: 'circle', cx: X(hi), cy: Y, r: 9, cls: 'dotmark good' }, final(hi + ' > ' + lo, 328)] });
    return { title: 'Greater is further right', steps: steps };
  }

  /* ================= ORDER: least to greatest ================= */
  function orderNums(lv, R) {
    for (var g = 0; g < 400; g++) {
      var n;
      if (lv === 1) { var hs = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9], R).slice(0, 3); n = hs.map(function (h) { return h * 100 + ri(0, 9, R) * 10 + ri(0, 9, R); }); }
      else if (lv === 2) { var h1 = ri(1, 9, R), h2; do { h2 = ri(1, 9, R); } while (h2 === h1); var t1 = ri(0, 8, R); n = [h1 * 100 + t1 * 10 + ri(0, 9, R), h1 * 100 + ri(t1 + 1, 9, R) * 10 + ri(0, 9, R), h2 * 100 + ri(0, 9, R) * 10 + ri(0, 9, R)]; }
      else if (R() < 0.5) { var d = ri(4, 9, R), x = d * 10 + ri(0, 9, R), ha = ri(1, d - 1, R), hb; do { hb = ri(1, 9, R); } while (hb === ha); n = [x, ha * 100 + ri(0, 9, R) * 10 + ri(0, 9, R), hb * 100 + ri(0, 9, R) * 10 + ri(0, 9, R)]; }
      else { var hl = ri(1, 7, R), y = hl * 100 + ri(7, 9, R) * 10 + ri(5, 9, R), hm = ri(hl + 1, 8, R); n = [y, hm * 100 + ri(0, 4, R) * 10 + ri(0, 4, R), ri(hm, 9, R) * 100 + ri(0, 5, R) * 10 + ri(0, 4, R)]; }
      n = shuffle(n, R);
      if (n[0] === n[1] || n[1] === n[2] || n[0] === n[2]) continue;
      if (lv >= 3) { var up0 = asc(n).join(), f0 = n.slice().sort(function (x, y) { return String(x)[0] - String(y)[0] || x - y; }).join(), m0 = n.slice().sort(function (x, y) { return maxDigit(x) - maxDigit(y) || x - y; }).join(); if (f0 === up0 && m0 === up0) continue; }
      return n;
    }
    return [301, 199, 260];
  }
  function orderMake(lv, R, want) {
    var kind = want || (lv === 4 ? pick(['order-desc', 'order-story'], R) : 'order-asc'), nums = orderNums(lv, R), desc = kind === 'order-desc';
    var up = asc(nums), right = (desc ? up.slice().reverse() : up).join(', ');
    var fd = nums.slice().sort(function (x, y) { return String(x)[0] - String(y)[0] || x - y; }), md = nums.slice().sort(function (x, y) { return maxDigit(x) - maxDigit(y) || x - y; });
    if (desc) { fd.reverse(); md.reverse(); }
    var lures = [], tags = {};
    [[fd, 'first-digit'], [md, 'biggest-digit'], [desc ? up : up.slice().reverse(), 'reversed'], [[up[1], up[0], up[2]], 'slip'], [[up[0], up[2], up[1]], 'slip']].forEach(function (x) { var s = (desc && x[1] === 'slip' ? x[0].slice().reverse() : x[0]).join(', '); if (s !== right && lures.indexOf(s) < 0 && lures.length < 2) { lures.push(s); tags[s] = x[1]; } });
    var ch = shuffle([right].concat(lures), R);
    var q = { fam: 'order', kind: kind, lv: lv, nums: nums, input: 'choice', choices: ch, ans: ch.indexOf(right), tags: tags, key: kind + '-' + nums.join('.') };
    q.model = lv === 1 ? 'shown' : lv === 2 ? 'reveal' : 'none';
    var S = kind === 'order-story' ? pick(ORDER_STORIES, R) : null;
    if (S) { q.story = S.k; q.text = S.text(nums) + ' Which shows them from fewest to most?'; q.say = sp(q.text); }
    else { q.text = 'Which shows these numbers from ' + (desc ? 'greatest to least?' : 'least to greatest?'); q.say = q.text + ' The numbers are ' + nums.map(words).join(', ') + '.'; }
    q.explain = { steps: ['Line up the places and compare the hundreds first.', 'Least: ' + up[0] + '. Then ' + up[1] + '. Greatest: ' + up[2] + '.', (desc ? 'From greatest to least: ' : 'From least to greatest: ') + right + '.'] };
    setFig(q, q.model === 'none' && !S ? cards(nums) : '', cols(nums), 'Show the chart', false, cols(nums));
    if (S) q.fig = null;
    var lo = up[0];
    return finish(q, function (i) { return tags[ch[i]] || 'slip'; }, {
      'first-digit': 'Line up the places. ' + nums.filter(function (x) { return x < 100; }).concat(['A two-digit number']).slice(0, 1)[0] + ' has no hundreds, so it is less than any three-digit number. Do not compare only the first digits.',
      'biggest-digit': 'Compare the hundreds first, not the biggest digits. ' + nums.filter(function (x) { return maxDigit(x) === Math.max.apply(null, nums.map(maxDigit)); })[0] + ' has big digits, but fewer hundreds.',
      'reversed': desc ? 'That goes from least to greatest. The question asks for greatest first.' : 'That goes from greatest to least. Start with the least number, ' + lo + '.',
      'slip': 'Find the ' + (desc ? 'greatest' : 'least') + ' first (look at the hundreds), then the next, then the last: ' + right + '.'
    });
  }
  var ORDER_STORIES = [
    { k: 'museum', text: function (n) { return 'On one day, ' + n[0] + ' people visited the National Museum, ' + n[1] + ' visited Masmak Fortress and ' + n[2] + ' visited the zoo.'; } },
    { k: 'books', text: function (n) { return 'Three AISR classes read ' + n[0] + ', ' + n[1] + ' and ' + n[2] + ' books this term.'; } },
    { k: 'simit', text: function (n) { return 'Three bakeries in Istanbul sold ' + n[0] + ', ' + n[1] + ' and ' + n[2] + ' simit today.'; } },
    { k: 'cans', text: function (n) { return 'Three schools in Nairobi collected ' + n[0] + ', ' + n[1] + ' and ' + n[2] + ' cans for recycling.'; } }];
  function orderAudit(q) {
    var up = asc(q.nums), right = (q.kind === 'order-desc' ? up.slice().reverse() : up).join(', ');
    if (q.choices[q.ans] !== right) return 'order answer';
    if (new Set(q.nums).size !== 3) return 'repeated number';
    var hs = q.nums.map(function (n) { return Math.floor(n / 100); });
    if (q.lv === 1 && (new Set(hs).size !== 3 || q.model !== 'shown')) return 'level 1: different hundreds, chart shown';
    if (q.lv === 2 && (new Set(hs).size !== 2 || q.model !== 'reveal')) return 'level 2: two share hundreds';
    if (q.lv >= 3 && q.model !== 'none') return 'level 3 symbols only';
    if (q.lv >= 3 && !q.choices.some(function (c, i) { return i !== q.ans && /first-digit|biggest-digit/.test(q.tags[c]); })) return 'level 3 needs a misconception lure';
    if (q.lv < 4 && q.kind !== 'order-asc') return 'desc and stories only in gold';
    return '';
  }
  function orderBoard(q, R) {
    var e = other(orderMake, q, R), nums = e.nums, up = asc(nums), desc = q.kind === 'order-desc', cx = 300, y0 = 76, H = up.map(function (n) { return Math.floor(n / 100); });
    var rowOf = function (n) { return nums.indexOf(n); };
    var steps = [{ say: 'Let’s put ' + nums.map(words).join(', ') + ' in order, from ' + (desc ? 'greatest to least.' : 'least to greatest.'), ink: chartInk(nums, cx, y0) }];
    var why0 = H[0] < H[1] ? 'It has the fewest hundreds.' : 'The hundreds tie, so the tens decide.';
    steps.push({ say: 'Find the least: ' + words(up[0]) + '. ' + why0, ink: [rect(cx - 110, y0 + 14 + rowOf(up[0]) * 50, 220, 46), T(cx + 175, y0 + 52 + rowOf(up[0]) * 50, 'least', 'small')] });
    var why2 = H[2] > H[1] ? 'It has the most hundreds.' : 'The hundreds tie, so the tens decide.';
    steps.push({ say: 'Find the greatest: ' + words(up[2]) + '. ' + why2, ink: [rect(cx - 110, y0 + 14 + rowOf(up[2]) * 50, 220, 46), T(cx + 185, y0 + 52 + rowOf(up[2]) * 50, 'greatest', 'small')] });
    var fin = (desc ? up.slice().reverse() : up).join(', ');
    steps.push({ say: words(up[1]) + ' goes in the middle. ' + (desc ? 'From greatest to least: ' : 'From least to greatest: ') + fin + '.', ink: [final(fin, 316)] });
    return { title: 'Putting numbers in order', steps: steps };
  }

  /* ================= DIGITS: greatest and least number ================= */
  function bestOf(ds, greatest) { // brute force over every three-digit number made from the cards
    var best = null, n = ds.length;
    for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) for (var k = 0; k < n; k++) {
      if (i === j || j === k || i === k || ds[i] === 0) continue;
      var v = ds[i] * 100 + ds[j] * 10 + ds[k]; if (best === null || (greatest ? v > best : v < best)) best = v;
    }
    return best;
  }
  function digitsMake(lv, R, want) {
    var kind = want || (lv === 1 ? 'digits-great' : lv === 4 ? pick(['digits-zero', 'digits-four'], R) : (R() < 0.5 ? 'digits-great' : 'digits-least')), ds, g;
    var greatest = kind === 'digits-great' || (kind !== 'digits-least' && R() < 0.5);
    for (g = 0; g < 200; g++) {
      if (kind === 'digits-zero') ds = shuffle([0, ri(1, 9, R), ri(1, 9, R)], R);
      else if (kind === 'digits-four') ds = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 0].slice(0, 10), R).slice(0, 4);
      else ds = [ri(1, 9, R), ri(1, 9, R), ri(1, 9, R)];
      if (new Set(ds).size !== ds.length) continue;
      break;
    }
    if (kind === 'digits-least') greatest = false;
    var ans = bestOf(ds, greatest), opp = bestOf(ds, !greatest);
    var q = { fam: 'digits', kind: kind, lv: lv, ds: ds, greatest: greatest, ans: ans, key: kind + '-' + (greatest ? 'g' : 'l') + '-' + ds.join('') };
    q.model = lv === 1 ? 'shown' : lv === 2 ? 'reveal' : 'none';
    var four = ds.length === 4, wd = greatest ? 'greatest' : 'least';
    q.text = (four ? 'Use three of the digits ' + ds.slice(0, 3).join(', ') + ' and ' + ds[3] + '.' : 'Use the digits ' + ds[0] + ', ' + ds[1] + ' and ' + ds[2] + ' once each.') + ' Make the ' + wd + ' number you can.';
    q.say = q.text;
    var hint = note(greatest ? 'Biggest digit in the hundreds, then the next biggest in the tens.' : 'Smallest digit in the hundreds' + (ds.indexOf(0) >= 0 ? ' (but not 0)' : '') + ', then the next smallest in the tens.') + cols(['___']);
    var A = dg(ans);
    q.explain = { steps: (four ? [greatest ? 'Leave out the smallest digit.' : 'Leave out the biggest digit.'] : []).concat([
      'The hundreds place is worth the most, so it gets the ' + (greatest ? 'biggest' : 'smallest') + ' digit' + (!greatest && ds.indexOf(0) >= 0 ? ' that is not 0 (a number cannot start with 0)' : '') + ': ' + A.h + '.',
      'Then the tens: ' + A.t + '. Then the ones: ' + A.o + '.', 'The ' + wd + ' number is ' + ans + '.']) };
    setFig(q, cards(ds), hint, 'Show a hint', false);
    var sortedDs = ds.slice().sort().join('');
    return finish(q, function (v) {
      var s = String(v), used = s.split('').map(Number);
      if (!greatest && ds.indexOf(0) >= 0 && v < 100 && v >= 10) { var with0 = used.concat([0]).sort().join(''); if ((!four && with0 === sortedDs) || (four && used.every(function (x) { return ds.indexOf(x) >= 0; }))) return 'zero-first'; }
      if (v < 100) return 'slip';
      if (new Set(used).size !== 3 || !used.every(function (x) { return ds.indexOf(x) >= 0; })) return 'slip';
      if (v === opp) return 'opposite';
      if (four && used.slice().sort().join('') !== String(ans).split('').sort().join('')) return 'wrong-digits';
      return 'digit-order';
    }, {
      'opposite': 'That is the ' + (greatest ? 'least' : 'greatest') + ' number. This time make the ' + wd + ': ' + (greatest ? 'biggest' : 'smallest') + ' digit first.',
      'digit-order': 'The hundreds are worth the most. Put the ' + (greatest ? 'biggest' : 'smallest') + ' digit in the hundreds, then the next one in the tens, then the last in the ones: ' + ans + '.',
      'zero-first': 'A number cannot start with 0, or it is not a three-digit number. Put the smallest digit that is not 0 in the hundreds, then the 0: ' + ans + '.',
      'wrong-digits': 'For the ' + wd + ' number, leave out the ' + (greatest ? 'smallest' : 'biggest') + ' digit and use the other three.',
      'slip': 'Use ' + (four ? 'three of the digits ' : 'each digit once: ') + ds.join(', ') + '. Make a three-digit number.'
    });
  }
  function digitsAudit(q) {
    // greedy re-derivation: sort the digits; for the least number move the smallest non-zero digit to the front
    var ds = q.ds.slice(), g = q.greatest, s = ds.slice().sort(function (x, y) { return g ? y - x : x - y; });
    if (ds.length === 4) s = g ? s.slice(0, 3) : s.slice(0, 3);
    if (!g && s[0] === 0) { var all = ds.slice().sort(function (x, y) { return x - y; }), nz = all.filter(function (x) { return x; })[0], rest = all.filter(function (x, i) { return i !== all.indexOf(nz); }); s = [nz].concat(rest.slice(0, 2)); }
    var want = s[0] * 100 + s[1] * 10 + s[2];
    if (q.ans !== want || q.ans < 100) return 'digits answer ' + q.ans + ' vs ' + want;
    if (new Set(ds).size !== ds.length) return 'repeated digit';
    if (q.lv === 1 && (q.kind !== 'digits-great' || q.model !== 'shown' || ds.indexOf(0) >= 0)) return 'level 1 rules';
    if (q.lv === 2 && q.model !== 'reveal') return 'level 2 rules';
    if (q.lv >= 3 && q.model !== 'none') return 'level 3 rules';
    if (q.lv < 4 && (ds.length !== 3 || ds.indexOf(0) >= 0)) return 'zero and four digits only in gold';
    if (q.lv === 4 && !/zero|four/.test(q.kind)) return 'gold kinds';
    return '';
  }
  function digitsBoard(q, R) {
    var e = other(digitsMake, q, R), ds = e.ds, g = e.greatest, ans = e.ans, A = dg(ans), four = ds.length === 4;
    var cardX = function (i) { return 300 + (i - (ds.length - 1) / 2) * 90; };
    var ink0 = [];
    ds.forEach(function (d, i) { ink0.push(rect(cardX(i) - 28, 50, 56, 60, 'flat'), T(cardX(i), 98, d, 'big')); });
    var boxX = { h: 190, t: 300, o: 410 }, ink1 = [];
    PLACES.forEach(function (p) { ink1.push(rect(boxX[p] - 40, 170, 80, 80, 'flat'), T(boxX[p], 158, p.toUpperCase(), 'tick')); });
    var steps = [{ say: 'Make the ' + (g ? 'greatest' : 'least') + ' number from ' + (four ? 'three of ' : '') + ds.join(', ') + '.', ink: ink0 }];
    steps.push({ say: 'Draw boxes for hundreds, tens and ones. The hundreds are worth the most.', ink: ink1 });
    steps.push({ say: 'The ' + (g ? 'biggest' : 'smallest') + ' digit' + (!g && ds.indexOf(0) >= 0 ? ' that is not 0' : '') + ' goes in the hundreds: ' + A.h + '.' + (!g && ds.indexOf(0) >= 0 ? ' A number cannot start with 0.' : ''), ink: [T(boxX.h, 228, A.h, 'big good')] });
    steps.push({ say: 'Then the tens: ' + A.t + '. Then the ones: ' + A.o + '.' + (four ? ' One digit is left out.' : ''), ink: [T(boxX.t, 228, A.t, 'big good'), T(boxX.o, 228, A.o, 'big good')] });
    steps.push({ say: 'The ' + (g ? 'greatest' : 'least') + ' number is ' + words(ans) + '.', ink: [final((g ? 'greatest: ' : 'least: ') + ans, 316)] });
    return { title: 'Greatest and least', steps: steps };
  }

  /* ================= BETWEEN: a number between two others ================= */
  var BETWEEN_STORIES = [
    function (lo, hi) { return 'Class 2A has ' + lo + ' library books. Class 2B has ' + hi + '. Class 2C has more than 2A, but fewer than 2B. How many books could 2C have?'; },
    function (lo, hi) { return 'A bakery in Istanbul sold more than ' + lo + ' simit today, but fewer than ' + hi + '. How many could it have sold?'; },
    function (lo, hi) { return 'More than ' + lo + ' people, but fewer than ' + hi + ', visited a science museum in Singapore on Monday. How many could have visited?'; },
    function (lo, hi) { return 'A date farm near Riyadh packed more than ' + lo + ' boxes, but fewer than ' + hi + '. How many boxes could it have packed?'; }];
  function betweenMake(lv, R, want) {
    var kind = want || (lv === 4 ? 'between-story' : 'between-which'), lo, hi, mid, below, above, g;
    for (g = 0; g < 400; g++) {
      if (lv === 1) { var h = ri(1, 8, R); lo = h * 100; hi = lo + 100; mid = lo + ri(10, 90, R); below = lo - ri(5, 60, R); above = hi + ri(5, 60, R); }
      else if (lv === 2) { var h2 = ri(1, 9, R), t1 = ri(0, 4, R), t2 = ri(t1 + 3, 9, R); lo = h2 * 100 + t1 * 10 + ri(0, 9, R); hi = h2 * 100 + t2 * 10 + ri(0, 9, R); mid = ri(lo + 1, hi - 1, R); below = h2 > 1 && R() < 0.6 ? (h2 - 1) * 100 + ri(70, 99, R) : lo - ri(1, 15, R); above = hi + ri(1, 40, R); }
      else { lo = ri(120, 850, R); hi = lo + ri(20, 90, R); mid = ri(lo + 1, hi - 1, R); var L = dg(lo); below = (L.h - 1) * 100 + ri(80, 99, R); if (R() < 0.5 && lo >= 100) { var two = +(String(lo)[0] + String(lo)[2]); if (two < lo && whyWrong(two, lo) === 'first-digit') below = two; } above = hi + ri(1, 40, R); }
      if (below < 1 || above > 999 || hi > 999 || below >= lo || above <= hi || mid <= lo || mid >= hi) continue;
      if (new Set([below, mid, above]).size !== 3) continue;
      break;
    }
    var opts = shuffle([{ v: mid, ok: true }, { v: below, tag: 'below' }, { v: above, tag: 'above' }], R);
    var q = { fam: 'between', kind: kind, lv: lv, lo: lo, hi: hi, opts: opts, input: 'choice', choices: opts.map(function (o) { return String(o.v); }), ans: opts.map(function (o) { return !!o.ok; }).indexOf(true), key: kind + '-' + lo + '-' + hi + '-' + mid };
    q.model = lv === 1 ? 'shown' : lv === 2 ? 'reveal' : 'none';
    if (kind === 'between-story') { q.text = pick(BETWEEN_STORIES, R)(lo, hi); q.say = sp(q.text); }
    else { q.text = 'Which number is greater than ' + lo + ' and less than ' + hi + '?'; q.say = sp(q.text); }
    var L0 = Math.floor(lo / 100) * 100, R0 = Math.max(L0 + 100, Math.ceil((hi + 1) / 100) * 100);
    if (R0 - L0 > 100) R0 = L0 + 200;
    q.L = L0; q.Rr = R0;
    q.explain = { steps: ['The number must be more than ' + lo + ' and less than ' + hi + '.', below + ' < ' + lo + ': too small. ' + above + ' > ' + hi + ': too big.', mid + ' is more than ' + lo + ' and less than ' + hi + '.'] };
    var band = bandline(L0, R0, lo, hi);
    setFig(q, '', band + note('The answer is in the green part.'), 'Show the number line', false);
    var wb = whyWrong(below, lo);
    return finish(q, function (i) { var o = opts[i]; return o.tag === 'above' ? 'too-big' : wb === 'slip' ? 'too-small' : wb; }, {
      'too-small': below + ' is less than ' + lo + ', so it is too small. Look for a number more than ' + lo + ' and less than ' + hi + '.',
      'too-big': above + ' is more than ' + hi + ', so it is too big. Look for a number less than ' + hi + ' that is still more than ' + lo + '.',
      'first-digit': below + ' has no hundreds, so it is less than ' + lo + '. Line up the places before you compare.',
      'biggest-digit': below + ' has big digits, but only ' + cnt(Math.floor(below / 100), 'h') + '. ' + lo + ' has ' + cnt(Math.floor(lo / 100), 'h') + ', so ' + below + ' is too small.',
      'slip': 'Check each number: it must be more than ' + lo + ' and less than ' + hi + '.'
    });
  }
  function betweenAudit(q) {
    var inside = q.opts.filter(function (o) { return o.v > q.lo && o.v < q.hi; });
    if (inside.length !== 1 || q.choices[q.ans] !== String(inside[0].v)) return 'between answer';
    if (q.lv === 1 && (q.lo % 100 || q.hi !== q.lo + 100 || q.model !== 'shown')) return 'level 1 rules';
    if (q.lv === 2 && (Math.floor(q.lo / 100) !== Math.floor(q.hi / 100) || q.model !== 'reveal')) return 'level 2 rules';
    if (q.lv >= 3 && q.model !== 'none') return 'level 3 rules';
    if ((q.lv === 4) !== (q.kind === 'between-story')) return 'stories only in gold';
    if (q.hi > q.Rr || q.lo < q.L) return 'band off the line';
    return '';
  }
  function betweenBoard(q, R) {
    var e = other(betweenMake, q, R), lo = e.lo, hi = e.hi, Y = 170, NL = lineInk(e.L, e.Rr, Y, e.Rr - e.L === 200), X = NL.X;
    var mid = e.opts.filter(function (o) { return o.ok; })[0].v, below = e.opts.filter(function (o) { return o.tag === 'below'; })[0].v, above = e.opts.filter(function (o) { return o.tag === 'above'; })[0].v;
    var steps = [{ say: 'Which number is more than ' + words(lo) + ' and less than ' + words(hi) + '? Try ' + [below, mid, above].map(words).join(', ') + '.', ink: [title(below + ',  ' + mid + ',  ' + above)] }];
    steps.push({ say: 'Draw a number line and mark ' + words(lo) + ' and ' + words(hi) + '. The answer must be between them.', ink: NL.ink.concat([{ t: 'rect', x: X(lo), y: Y - 12, width: Math.max(4, X(hi) - X(lo)), height: 24, rx: 6, cls: 'ring' }, T(X(lo), Y - 24, lo, 'small'), T(X(hi), Y - 24, hi, 'small')]) });
    steps.push({ say: words(below) + ' is less than ' + words(lo) + '. Too small. ' + words(above) + ' is more than ' + words(hi) + '. Too big.', ink: [T(150, 262, below + ' too small', 'small red'), T(450, 262, above + ' too big', 'small red')] });
    steps.push({ say: words(mid) + ' is more than ' + words(lo) + ' and less than ' + words(hi) + '. It is between them.', ink: [{ t: 'circle', cx: X(mid), cy: Y, r: 9, cls: 'dotmark good' }, final(lo + ' < ' + mid + ' < ' + hi, 322)] });
    return { title: 'In between', steps: steps };
  }

  /* ================= TABLE: most and fewest ================= */
  var TABLES = [
    { head: ['Class', 'Bottles'], labels: ['2A', '2B', '2C', '2D'], intro: 'Four Grade 2 classes in Riyadh collected bottles for recycling.', most: 'Which class collected the most?', fewest: 'Which class collected the fewest?', second: 'Which class came second?' },
    { head: ['Day', 'Visitors'], labels: ['Sunday', 'Monday', 'Tuesday', 'Wednesday'], intro: 'Here are the visitors to a science museum in Singapore.', most: 'Which day had the most visitors?', fewest: 'Which day had the fewest visitors?', second: 'Which day had the second most visitors?' },
    { head: ['Class', 'Books'], labels: ['2A', '2B', '2C', '2D'], intro: 'Grade 2 classes at AISR counted the books they read this term.', most: 'Which class read the most books?', fewest: 'Which class read the fewest books?', second: 'Which class read the second most books?' },
    { head: ['Stall', 'Boxes'], labels: ['Dates', 'Spices', 'Bread', 'Juice'], intro: 'Four stalls at a Riyadh souq counted the boxes they sold this month.', most: 'Which stall sold the most boxes?', fewest: 'Which stall sold the fewest boxes?', second: 'Which stall sold the second most boxes?' },
    { head: ['Team', 'Points'], labels: ['Lions', 'Eagles', 'Falcons', 'Oryx'], intro: 'Four teams in a Nairobi reading challenge scored points.', most: 'Which team scored the most points?', fewest: 'Which team scored the fewest points?', second: 'Which team came second?' }];
  function tableVals(lv, R) {
    for (var g = 0; g < 400; g++) {
      var v;
      if (lv === 1) v = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9], R).slice(0, 4).map(function (h) { return h * 100 + ri(0, 9, R) * 10 + ri(0, 9, R); });
      else if (lv === 2) { var top = ri(3, 9, R), t1 = ri(0, 8, R); v = [top * 100 + t1 * 10 + ri(0, 9, R), top * 100 + ri(t1 + 1, 9, R) * 10 + ri(0, 9, R), ri(1, top - 1, R) * 100 + ri(0, 9, R) * 10 + ri(0, 9, R), ri(1, top - 1, R) * 100 + ri(0, 9, R) * 10 + ri(0, 9, R)]; }
      else { var h = ri(2, 8, R); v = [ri(5, 9, R) * 10 + ri(5, 9, R), h * 100 + ri(0, 9, R) * 10 + ri(0, 9, R), h * 100 + ri(0, 9, R) * 10 + ri(0, 9, R), (h - 1) * 100 + ri(7, 9, R) * 10 + ri(5, 9, R)]; if (R() < 0.5) v[1] = (h + 1) * 100 + ri(0, 3, R) * 10 + ri(0, 3, R); }
      if (new Set(v).size !== 4) continue;
      return shuffle(v, R);
    }
    return [98, 230, 203, 320];
  }
  function tableMake(lv, R, want) {
    var ask = lv === 1 ? 'most' : lv === 4 ? pick(['fewest', 'second', 'most'], R) : pick(['most', 'fewest'], R), kind = want || 'table-' + ask;
    if (want) ask = want.slice(6);
    var C = pick(TABLES, R), vals = tableVals(lv, R), rows = C.labels.map(function (l, i) { return [l, vals[i]]; }), up = asc(vals);
    var target = ask === 'most' ? up[3] : ask === 'fewest' ? up[0] : up[2], ti = vals.indexOf(target);
    var q = { fam: 'table', kind: 'table-' + ask, ask: ask, lv: lv, vals: vals, labels: C.labels, input: 'choice', choices: C.labels.slice(), ans: ti, key: 'table-' + ask + '-' + vals.join('.') };
    q.model = lv === 1 ? 'shown' : lv === 2 ? 'reveal' : 'none';
    q.text = C.intro + ' ' + C[ask]; q.say = sp(q.text);
    q.explain = { steps: ['Line up the places and compare the hundreds first.', 'From least to greatest: ' + up.join(', ') + '.', (ask === 'most' ? 'The most is ' : ask === 'fewest' ? 'The fewest is ' : 'The second most is ') + target + ': ' + C.labels[ti] + '.'] };
    setFig(q, table(C.head, rows, false), table(C.head, rows, true), 'Show the places', true);
    return finish(q, function (i) {
      var v = vals[i];
      if (ask === 'second' && v === up[3]) return 'too-far';
      if (ask === 'fewest') return whyWrong(up[0], v);
      return v < target ? whyWrong(v, target) : 'slip';
    }, {
      'too-far': up[3] + ' is the most. The question asks for the second most: the next one down, ' + up[2] + '.',
      'first-digit': 'Line up the places. A number with no hundreds, like ' + up[0] + ', is less than every three-digit number.',
      'biggest-digit': 'Big digits in the tens and ones do not beat more hundreds. Compare the hundreds first.',
      'slip': 'Compare the hundreds first, then the tens. ' + (ask === 'most' ? 'The most is ' : ask === 'fewest' ? 'The fewest is ' : 'The second most is ') + target + '.'
    });
  }
  function tableAudit(q) {
    var up = asc(q.vals), want = q.ask === 'most' ? up[3] : q.ask === 'fewest' ? up[0] : up[2];
    if (q.vals[q.ans] !== want || q.choices[q.ans] !== q.labels[q.ans] || new Set(q.vals).size !== 4) return 'table answer';
    var hs = q.vals.map(function (n) { return Math.floor(n / 100); });
    if (q.lv === 1 && (q.ask !== 'most' || new Set(hs).size !== 4 || q.model !== 'shown')) return 'level 1 rules';
    if (q.lv === 2 && q.model !== 'reveal') return 'level 2 rules';
    if (q.lv >= 3 && (q.model !== 'none' || !q.vals.some(function (v) { return v < 100; }))) return 'level 3 rules';
    if (q.ask === 'second' && q.lv !== 4) return 'second only in gold';
    return '';
  }
  function tableBoard(q, R) {
    var e = other(tableMake, q, R), vals = e.vals, up = asc(vals), ask = e.ask, target = vals[e.ans], cx = 360, y0 = 78;
    var ink = chartInk(vals, cx, y0 - 0).map(function (s) { if (s.cls === 'big') s.cls = 'lab'; if (s.t === 'text' && s.cls === 'lab') s.y -= 6; return s; });
    // shrink rows: 4 rows at 50 fit (78 + 10 + 200 = 288)
    e.labels.forEach(function (l, i) { ink.push(T(120, y0 + 46 + i * 50, l, 'lab')); });
    var steps = [{ say: 'Which has the ' + (ask === 'second' ? 'second most' : ask) + '? Write the numbers in a place-value chart.', ink: ink }];
    var Hs = vals.map(function (v) { return Math.floor(v / 100); }), hBest = ask === 'fewest' ? Math.min.apply(null, Hs) : Math.max.apply(null, Hs);
    steps.push({ say: 'Compare the hundreds first.' + (vals.some(function (v) { return v < 100; }) ? ' A number with no hundreds is the smallest.' : ''), ink: [ringCol(cx, y0, 4, 'h')] });
    var tie = Hs.filter(function (h) { return h === Math.floor(target / 100); }).length > 1;
    steps.push({ say: (tie ? 'Two numbers have ' + cnt(Math.floor(target / 100), 'h') + ', so compare their tens. ' : '') + 'From least to greatest: ' + up.join(', ') + '.', ink: [T(300, 330, up.join(' < '), 'lab')] });
    steps.push({ say: 'So the ' + (ask === 'second' ? 'second most' : ask) + ' is ' + words(target) + ': ' + e.labels[e.ans] + '.', ink: [rect(40, y0 + 14 + e.ans * 50, 440, 46)] });
    void hBest;
    return { title: 'Reading a table', steps: steps };
  }

  var fam = {
    models: { make: modelsMake, audit: modelsAudit, board: modelsBoard },
    place: { make: placeMake, audit: placeAudit, board: placeBoard },
    greater: { make: greaterMake, audit: greaterAudit, board: greaterBoard },
    sign: { make: signMake, audit: signAudit, board: signBoard },
    line: { make: lineMake, audit: lineAudit, board: lineBoard },
    order: { make: orderMake, audit: orderAudit, board: orderBoard },
    digits: { make: digitsMake, audit: digitsAudit, board: digitsBoard },
    between: { make: betweenMake, audit: betweenAudit, board: betweenBoard },
    table: { make: tableMake, audit: tableAudit, board: tableBoard }
  };
  Object.keys(fam).forEach(function (k) { var b = fam[k].board; fam[k].board = function (q, R) { var B = tidy(b(q, R)); B.steps.forEach(function (s) { s.ink = s.ink.filter(Boolean); }); return B; }; });
  // one skill = one family with the level read from the score
  function skill(id, f) {
    var F = fam[f];
    return {
      id: id,
      make: function (score, R, recent) { var lv = lev(score); return fresh(function (R) { var q = F.make(lv, R); q.level = lv; return q; }, R, recent || []); },
      board: function (q, R) { return F.board(q, R); },
      audit: function (q) { return (q.fam !== f ? 'wrong family ' + q.fam : '') || F.audit(q) || tagAudit(q); },
      boardAudit: boardAudit
    };
  }
  // every tip is short, kind and has no em dash
  function tagAudit(q) {
    var tags = q.input === 'choice' ? q.choices.map(function (c, i) { return q.detect(i); }) : [q.detect(q.ans + 1), q.detect(q.ans - 1)];
    for (var i = 0; i < tags.length; i++) { if (!tags[i]) continue; var t = q.tip(tags[i]); if (!t || /—/.test(t) || t.length > 260) return 'tip for ' + tags[i] + ': ' + t; }
    if (/—/.test(q.text)) return 'em dash in text';
    return '';
  }
  window.G23PvCompare = { words: words, sp: sp, ri: ri, pick: pick, shuffle: shuffle, dg: dg, lev: lev, fresh: fresh, boardAudit: boardAudit, fam: fam, skill: skill, tagAudit: tagAudit };
})();
