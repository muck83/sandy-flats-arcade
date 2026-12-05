/* Shared kit for the as-equal Practice to 100 skills (g23/practice/as-equal/*.js): the equal sign means balance
   (Grade 3, 2.OA.1 with 1.OA.7). Exposed as window.G23Equal. Like as-facts20, the kit holds the question makers of every
   family, so each skill file and the mixed review make the same questions:
     tf (true or false?), bal (make both sides the same: 8 + 5 = ? + 6), sign (=, < or >), part (a missing part within
     1,000: 245 + ? = 600), start (the start is missing: ? + 245 = 600), write (which equation fits the story?), story
     (stories with an unknown: choose + or − by picturing the story), mistake (who is right?), shift (balance without
     adding: 27 + 48 = 28 + ?).
   fam[x].make(lv, R) -> question for level lv (1: score 0-39, model shown; 2: 40-69, model behind a "Show" button;
   3: 70-89, symbols only; 4: gold 90-100, numbers within 1,000, flipped equations or comparison stories);
   fam[x].board(q, R) -> a worked example on other numbers of the same kind; fam[x].audit(q) -> '' or what is wrong (it
   re-derives the answer from the equation's own numbers and checks the level rules).
   Misconception tags are the as-equal lesson's own (answer-next, op-left, start-unknown, keyword, smaller-from-larger,
   count-error) with the lesson's detectors, plus slip (one away in a place), near-miss (close is not equal),
   sign-direction (< and > swapped), combine-given (added the two numbers it can see), whole-part (the whole in the wrong
   place) and shift-wrong (moved both numbers the same way). Every tag gets a short, kind tip.
   Pictures: the balance with each side drawn as a bar to scale (the beam is always level and no total is printed), and
   part-whole bars for unknowns and stories. After a miss, explain.fig brings the model back. Our own wording: no IXL text. */
(function () {
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function lev(score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; }
  function fresh(gen, R, recent) { for (var g = 0; g < 80; g++) { var q = gen(R); if (q && recent.indexOf(q.key) < 0) return q; } return gen(R); }
  var NAMES = ['Noura', 'Faisal', 'Lina', 'Omar', 'Reem', 'Arjun', 'Sofia', 'Kofi', 'Aisha', 'Kenji', 'Zara', 'Mateo', 'Fatima', 'Ivan', 'Priya', 'Sami', 'Hana', 'Diego', 'Amira', 'Ji-woo', 'Yousef', 'Chloe', 'Tariq', 'Mei'];
  function names(R) { var i = Math.floor(R() * NAMES.length), j = (i + 1 + Math.floor(R() * (NAMES.length - 1))) % NAMES.length; return [NAMES[i], NAMES[j]]; }

  /* ---------- equations as data: a side is [n] or [n, op, n] with op '+' or '-'; null is the box ---------- */
  function val(side, x) { var t = 0; for (var i = 0; i < side.length; i += 2) { var v = side[i] === null ? x : side[i]; t = !i ? v : side[i - 1] === '+' ? t + v : t - v; } return t; }
  function solve(L, R) { var f = function (x) { return val(L, x) - val(R, x); }, a = f(0), k = f(1) - a; return -a / k; }
  function toks(side) { return side.map(function (x, i) { return i % 2 ? (x === '-' ? '−' : '+') : x === null ? '?' : x; }); }
  function fmt(side) { return toks(side).join(' '); }
  function eqArr(L, R, mid) { return toks(L).concat([mid || '='], toks(R)); }
  function eqStr(L, R, mid) { return eqArr(L, R, mid).join(' '); }
  function hasBox(side) { return side.some(function (x, i) { return !(i % 2) && x === null; }); }
  function nums(L, R) { return L.concat(R).filter(function (x) { return typeof x === 'number'; }); }
  function rel(a, b) { return a === b ? '=' : a < b ? '<' : '>'; }
  // spoken form: "8 + ? = 13" -> "8 plus what number equals 13"
  function spkB(s) { return spk(String(s).replace(/(^|\s)\?(?=\s|$)/g, '$1□')); }
  function spk(s) { return String(s).replace(/ \+ /g, ' plus ').replace(/ − /g, ' minus ').replace(/ = /g, ' equals ').replace(/ < /g, ' is less than ').replace(/ > /g, ' is greater than ').replace(/(^|\s)\?(?=\s|$)/g, '$1what number').replace(/□/g, 'a box'); }

  /* ---------- arithmetic checks (the lesson's detectors) ---------- */
  function digs(n) { return [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10]; }
  function sfl(a, b) { var x = digs(a), y = digs(b); return Math.abs(x[0] - y[0]) * 100 + Math.abs(x[1] - y[1]) * 10 + Math.abs(x[2] - y[2]); }
  function needsBreak(a, b) { return a % 10 < b % 10 || Math.floor(a / 10) % 10 < Math.floor(b / 10) % 10; }
  function carries(a, b) { return a % 10 + b % 10 > 9 || Math.floor(a / 10) % 10 + Math.floor(b / 10) % 10 > 9; }
  // a wrong number for a box found by big − small: the smaller digit taken from the larger, or one away in a place
  function subTag(big, small, v) { var ans = big - small; if (needsBreak(big, small) && sfl(big, small) !== ans && v === sfl(big, small)) return 'smaller-from-larger'; return oneOff(ans, v); }
  function oneOff(ans, v) { var d = Math.abs(v - ans); return d === 1 || d === 10 || d === 100 ? 'slip' : null; }
  // number makers: three-digit pairs with or without breaking (whole c, part a < c)
  function noBreakPair(R, lo, hi, step) {
    for (var g = 0; g < 200; g++) { var c = ri(lo, hi, R), d = digs(c), a = ri(0, d[0], R) * 100 + ri(0, d[1], R) * 10 + ri(0, d[2], R); if (step) { c -= c % step; a -= a % step; } if (a >= (step || 1) * 2 && c - a >= (step || 1) * 2 && !needsBreak(c, a)) return [c, a]; }
    return [680, 240];
  }
  function breakPair(R, lo, hi) { for (var g = 0; g < 200; g++) { var c = ri(lo, hi, R), a = ri(101, c - 60, R); if (needsBreak(c, a) && c - a >= 40) return [c, a]; } return [600, 245]; }
  function zeroPair(R) { for (var g = 0; g < 200; g++) { var c = ri(3, 9, R) * 100 + (R() < 0.5 ? 0 : ri(1, 9, R)), a = ri(101, c - 60, R); if (Math.floor(c / 10) % 10 === 0 && needsBreak(c, a) && c % 10 < a % 10) return [c, a]; } return [600, 245]; }

  /* ---------- still pictures (HTML; the beam is level and no answer is printed) ---------- */
  var NAV = '#254761', C1 = '#F3E7D3', C2 = '#DCE8F4';
  function seg(v, lab, kind, col) {
    var st = 'flex:' + Math.max(1, v) + ' 1 0;min-width:34px;height:42px;display:grid;place-items:center;font-weight:900;font-size:clamp(15px,4.2vw,21px);border:2px solid ' + NAV + ';margin-left:-2px;box-sizing:border-box;white-space:nowrap;';
    if (kind === 'box') st += 'border-style:dashed;color:#B3261E;background:#fff;';
    else if (kind === 'cut') st += 'background:repeating-linear-gradient(135deg,#F6D9D5 0 6px,#fff 6px 12px);color:#B3261E;';
    else st += 'background:' + col + ';';
    return '<span style="' + st + '">' + lab + '</span>';
  }
  // one pan: the side drawn as a bar, its length to scale (x is the box's value, used only for the length)
  function panHtml(side, x, scale, col) {
    var len, cap = '', bar = '';
    if (side.length === 1 || side[1] === '+') {
      len = val(side, x);
      for (var i = 0; i < side.length; i += 2) bar += seg(side[i] === null ? x : side[i], side[i] === null ? '?' : String(side[i]), side[i] === null ? 'box' : '', col);
    } else {
      var a = side[0] === null ? x : side[0], b = side[2] === null ? x : side[2]; len = a;
      cap = side[0] === null ? '<b style="color:#B3261E">?</b>' : String(side[0]);
      bar = seg(a - b, '', '', col) + seg(b, '−' + (side[2] === null ? '?' : b), 'cut', col);
    }
    var w = Math.max(34, Math.round(100 * len / scale));
    return '<div style="flex:1;min-width:0;display:flex;flex-direction:column;align-items:flex-start">' +
      '<div style="width:' + w + '%;min-width:68px;visibility:' + (cap ? 'visible' : 'hidden') + '"><div style="text-align:center;font-weight:900;font-size:18px;line-height:20px">' + (cap || '0') + '</div><div style="height:7px;border:2px solid ' + NAV + ';border-bottom:0;border-radius:4px 4px 0 0"></div></div>' +
      '<div style="display:flex;width:' + w + '%;min-width:68px;padding-left:2px">' + bar + '</div></div>';
  }
  function sideLen(side, x) { return side.length === 3 && side[1] === '-' ? (side[0] === null ? x : side[0]) : val(side, x); }
  function sidesFig(L, R, x, mid, note) {
    var scale = Math.max(sideLen(L, x), sideLen(R, x));
    return '<div role="img" aria-label="A balance with each side drawn as a bar: ' + spk(eqStr(L, R, mid || '=')).replace(/"/g, '') + '" style="width:min(520px,100%);margin:0 auto">' +
      '<div style="display:flex;align-items:flex-end;gap:6px">' + panHtml(L, x, scale, C1) + '<div style="font-size:30px;font-weight:900;color:' + NAV + ';padding:0 4px 4px">' + (mid || '=') + '</div>' + panHtml(R, x, scale, C2) + '</div>' +
      '<div style="height:7px;background:#8A5A10;border-radius:4px;margin-top:6px"></div><div style="width:0;height:0;margin:0 auto;border-left:15px solid transparent;border-right:15px solid transparent;border-bottom:20px solid #8A5A10"></div>' +
      (note ? '<p style="margin:4px 0 0;text-align:center;font-weight:800;color:' + NAV + ';font-size:17px">' + note + '</p>' : '') + '</div>';
  }
  // part-whole bar: the whole on top, two parts below; n1 is the first part's size (for the split); caps name the parts
  function pwFig(whole, p1, p2, n1, tot, caps) {
    var w1 = Math.max(26, Math.min(74, Math.round(100 * n1 / tot))), caps2 = caps || ['', '', ''];
    var box = 'display:grid;place-items:center;height:44px;border:3px solid ' + NAV + ';font-size:clamp(19px,5vw,25px);font-weight:900;border-radius:8px;';
    function lab(v, c) { return '<span>' + (v === '?' ? '<span style="color:#B3261E">?</span>' : String(v)) + (c ? '<small style="display:block;font-size:12px;font-weight:800;line-height:12px;color:#5A6573">' + c + '</small>' : '') + '</span>'; }
    return '<div role="img" aria-label="A part-whole bar" style="width:min(440px,100%);margin:0 auto;display:grid;gap:6px">' +
      '<div style="' + box + 'background:#FFF9EC' + (caps2[0] ? ';height:52px' : '') + '">' + lab(whole, caps2[0]) + '</div>' +
      '<div style="display:grid;grid-template-columns:' + w1 + 'fr ' + (100 - w1) + 'fr;gap:6px"><div style="' + box + 'background:' + C1 + (caps2[1] ? ';height:52px' : '') + '">' + lab(p1, caps2[1]) + '</div><div style="' + box + 'background:' + C2 + (caps2[2] ? ';height:52px' : '') + '">' + lab(p2, caps2[2]) + '</div></div></div>';
  }
  function html(h) { return { node: function () { var d = document.createElement('div'); d.className = 'eqp-fig'; d.style.cssText = 'width:100%;max-width:560px;margin:0 auto;background:#fff;border:2px solid #E2DED3;border-radius:14px;padding:8px 10px;box-sizing:border-box'; d.innerHTML = h; return d; } }; }
  // the model by level: shown (1), behind a button (2), none (3 and gold); after a miss explain.fig always brings it back
  function model(q, lv, h, label) {
    q.explain.fig = html(h);
    if (lv === 1) { q.fig = html(h); q.model = 'shown'; }
    else if (lv === 2) {
      q.model = 'reveal';
      q.fig = { node: function () { var box = document.createElement('div'), b = document.createElement('button'); box.className = 'eqp-reveal'; box.style.cssText = 'width:100%;text-align:center'; b.type = 'button'; b.className = 'g23-toolbtn'; b.textContent = '👀 ' + label; b.onclick = function () { b.remove(); box.appendChild(html(h).node()); }; box.appendChild(b); return box; } };
    } else q.model = 'none';
    return q;
  }
  function finish(q, det, tips) {
    q.check = function (v) { return v === q.ans; };
    q.detect = function (v) { if (v === q.ans) return null; var t = det(v); return t && tips[t] ? t : 'count-error'; };
    q.tip = function (tag) { return tips[tag] || tips['count-error'] || ''; };
    if (q.input !== 'choice') q.places = q.ans >= 100 || q.big ? ['h', 't', 'o'] : ['t', 'o'];
    q.tools = [];
    return q;
  }
  function choiceQ(q, opts, R, keep) { // opts: [{ t, ok, tag }]
    if (!keep) opts = shuffle(opts, R);
    q.input = 'choice'; q.choices = opts.map(function (o) { return String(o.t); }); q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true); q.opts = opts;
    q.check = function (i) { return i === q.ans; };
    q.detect = function (i) { return opts[i] && !opts[i].ok ? opts[i].tag : null; };
    q.tools = [];
    return q;
  }
  function levelRule(q) {
    if (!q.explain || !q.explain.fig) return 'no model after a miss';
    if (q.lv === 1 && (q.model !== 'shown' || !q.fig)) return 'level 1 should show the model';
    if (q.lv === 2 && (q.model !== 'reveal' || !q.fig)) return 'level 2 should hide the model behind a button';
    if (q.lv >= 3 && (q.model !== 'none' || q.fig)) return 'level ' + q.lv + ' should be symbols only';
    return '';
  }
  // number range by level: 1 within 20, 2 and 3 within 100, gold within 1,000 (some families use 1,000 from level 1)
  function rangeRule(q, list, max, needBig) {
    if (list.some(function (n) { return !(Number.isInteger(n) && n >= 1 && n <= max); })) return 'numbers out of range for level ' + q.lv + ': ' + list.join(',');
    if (needBig && !list.some(function (n) { return n >= 100; })) return 'gold should use numbers within 1,000';
    return '';
  }

  /* ---------- whiteboard ink (600 x 340) ---------- */
  function T(x, y, s, cls) { return { t: 'text', x: x, y: y, 'text-anchor': 'middle', cls: cls || 'lab', txt: String(s) }; }
  // one side as a bar row at height y, to the given scale (x is the box value, for the length only)
  function wbSide(side, x, y, scale, label) {
    var x0 = 130, W = 380, u = W / scale, ink = [T(66, y + 34, label, 'small')], h = 50;
    function box(px, w, txt, red) { ink.push({ t: 'rect', x: Math.round(px), y: y, width: Math.round(w), height: h, rx: 4 }); if (txt !== '') ink.push(T(Math.round(px + w / 2), y + 34, txt, 'small' + (red ? ' red' : ''))); }
    if (side.length === 1 || side[1] === '+') {
      var px = x0;
      for (var i = 0; i < side.length; i += 2) { var v = side[i] === null ? x : side[i], w = Math.max(56, v * u); box(px, w, side[i] === null ? '?' : side[i], side[i] === null); px += w; }
    } else {
      var a = side[0] === null ? x : side[0], b = side[2] === null ? x : side[2], wa = Math.max(112, a * u), wb = Math.max(56, b * u);
      box(x0, wa, '', false);
      ink.push(T(Math.round(x0 + (wa - wb) / 2), y + 34, side[0] === null ? '?' : a, 'small' + (side[0] === null ? ' red' : '')));
      ink.push({ t: 'line', x1: Math.round(x0 + wa - wb), y1: y, x2: Math.round(x0 + wa - wb), y2: y + h });
      ink.push({ t: 'line', x1: Math.round(x0 + wa - wb + 6), y1: y + h - 4, x2: Math.round(x0 + wa - 6), y2: y + 4, cls: 'cross' });
      ink.push(T(Math.round(x0 + wa - wb / 2), y + h + 24, '−' + (side[2] === null ? '?' : b), 'small red'));
    }
    return ink;
  }
  function wbScale(L, R, x) { return Math.max(sideLen(L, x), sideLen(R, x)); }
  // part-whole bar ink: whole on top (y 96), parts below (y 156)
  function wbPw(whole, p1, p2, n1, tot) {
    var x0 = 100, w = 400, sx = x0 + Math.max(100, Math.min(w - 100, Math.round(w * n1 / tot)));
    return { whole: [{ t: 'rect', x: x0, y: 96, width: w, height: 50, rx: 6 }, T(300, 131, whole, whole === '?' ? 'lab red' : 'lab')],
      parts: [{ t: 'rect', x: x0, y: 156, width: w, height: 50, rx: 6 }, { t: 'line', x1: sx, y1: 156, x2: sx, y2: 206 }, T((x0 + sx) / 2, 191, p1, p1 === '?' ? 'lab red' : 'lab'), T((sx + x0 + w) / 2, 191, p2, p2 === '?' ? 'lab red' : 'lab')] };
  }
  function boardAudit(B) {
    if (!B.steps || B.steps.length < 3 || B.steps.length > 6) return 'needs 3 to 6 steps';
    for (var s = 0; s < B.steps.length; s++) {
      var ink = B.steps[s].ink;
      if (/—/.test(B.steps[s].say)) return 'em dash in step ' + (s + 1);
      for (var k = 0; k < ink.length; k++) {
        var sh = ink[k], xs = [], ys = [];
        if (sh.t === 'text') { var w = String(sh.txt).length * ({ big: 23, lab: 14, small: 11, tick: 10 }[(sh.cls || 'lab').split(' ')[0]] || 14) / 2; xs = [sh.x - w, sh.x + w]; ys = [sh.y - 34, sh.y + 6]; }
        else if (sh.t === 'circle') { xs = [sh.cx - sh.r, sh.cx + sh.r]; ys = [sh.cy - sh.r, sh.cy + sh.r]; }
        else if (sh.t === 'line') { xs = [sh.x1, sh.x2]; ys = [sh.y1, sh.y2]; }
        else if (sh.t === 'rect') { xs = [sh.x, sh.x + sh.width]; ys = [sh.y, sh.y + sh.height]; }
        else if (sh.t === 'path') { var nn = (sh.d.match(/-?\d+(\.\d+)?/g) || []).map(Number); if (/[hvq]/.test(sh.d)) continue; for (var m = 0; m + 1 < nn.length; m += 2) { xs.push(nn[m]); ys.push(nn[m + 1]); } }
        if (xs.some(function (x) { return !(x >= 0 && x <= 600); }) || ys.some(function (y) { return !(y >= 0 && y <= 340); })) return 'shape outside the board in step ' + (s + 1) + ': ' + JSON.stringify(sh);
      }
    }
    if (B.ans != null) { var last = B.steps[B.steps.length - 1]; if (!new RegExp('(^|\\D)' + B.ans + '(\\D|$)').test(last.say)) return 'the last step does not give the answer ' + B.ans; }
    return '';
  }

  var fam = {};

  /* ======================= true or false? ======================= */
  // gen(lv, R) -> { L, R, truth, form, slip } ; forms by level (see the skill file's header)
  function tfGen(lv, R, want) {
    for (var g = 0; g < 300; g++) {
      var form = want || pick(lv === 1 ? ['right', 'both', 'next'] : lv === 2 ? ['right', 'both', 'next', 'diff'] : lv === 3 ? ['mixed', 'next', 'rightsub', 'diff'] : ['slip', 'right', 'shift'], R);
      var truth = form === 'next' ? false : R() < 0.5, L, Rt, a, b, c, d, s, k, slip = false, e = [1, -1, 2, -2];
      if (lv === 1) { a = ri(2, 9, R); b = ri(2, 9, R); s = a + b; }
      else if (lv <= 3) { if (R() < 0.4) { a = ri(1, 7, R) * 10; b = ri(1, 9 - a / 10, R) * 10; } else { a = ri(12, 68, R); b = ri(11, 95 - a, R); } s = a + b; }
      if (form === 'right') {
        if (lv === 4) { a = ri(1, 6, R) * 100 + ri(0, 9, R) * 10; b = ri(1, 9 - Math.floor(a / 100), R) * 100 + ri(0, 9, R) * 10 + (R() < 0.5 ? 0 : ri(1, 9, R)); s = a + b; e = [10, -10, 100, -100]; }
        L = [truth ? s : s + pick(e, R)]; Rt = [a, '+', b];
      } else if (form === 'both') {
        k = ri(1, Math.min(a, b) - 1, R) * (R() < 0.5 ? 1 : -1); c = a + k; d = b - k + (truth ? 0 : pick(e, R)); if (lv > 1 && R() < 0.5) { c = a + k * 10; d = b - k * 10 + (truth ? 0 : pick([1, -1, 10, -10], R)); }
        L = [a, '+', b]; Rt = [c, '+', d];
      } else if (form === 'next') { d = ri(1, lv === 1 ? 6 : 30, R); L = [a, '+', b]; Rt = [s, '+', d]; if (lv === 3) { L = [s, '-', b]; Rt = [a, '-', Math.min(d, a - 1)]; if (Rt[2] < 1) continue; } }
      else if (form === 'diff') { a = ri(30, 95, R); b = ri(11, a - 6, R); k = ri(-9, 9, R) * (R() < 0.5 ? 1 : 10); if (!k) continue; L = [a, '-', b]; Rt = [a + k, '-', b + k + (truth ? 0 : pick([1, -1, 10, -10], R))]; }
      else if (form === 'mixed') { c = ri(s + 1, 99, R); d = c - s + (truth ? 0 : pick([1, -1, 10, -10], R)); L = [a, '+', b]; Rt = [c, '-', d]; if (R() < 0.5) { var t0 = L; L = Rt; Rt = t0; } }
      else if (form === 'rightsub') { a = ri(30, 99, R); b = ri(11, a - 6, R); L = [truth ? a - b : a - b + pick([1, -1, 10, -10], R)]; Rt = [a, '-', b]; }
      else if (form === 'slip') { var p = breakPair(R, 300, 999); a = p[0]; b = p[1]; if (!truth && sfl(a, b) === a - b) continue; L = [a, '-', b]; Rt = [truth ? a - b : sfl(a, b)]; slip = !truth; }
      else if (form === 'shift') { a = ri(120, 690, R); b = ri(110, 980 - a, R); k = pick([1, 2, 3, 10, 20], R) * (R() < 0.5 ? 1 : -1); L = [a, '+', b]; Rt = [a + k, '+', b - k + (truth ? 0 : pick([10, -10, 1, -1], R))]; }
      var all = nums(L, Rt).concat([val(L, 0), val(Rt, 0)]), max = lv === 1 ? 20 : lv <= 3 ? 100 : 999;
      if (all.some(function (n) { return !(n >= 1 && n <= max); })) continue;
      if ((val(L, 0) === val(Rt, 0)) !== truth) continue;
      if (Rt.length === 3 && L.length === 3 && Rt[0] === L[0] && Rt[2] === L[2]) continue;
      return { L: L, R: Rt, truth: truth, form: form, slip: slip };
    }
    return { L: [13], R: [8, '+', 5], truth: true, form: 'right', slip: false };
  }
  fam.tf = {
    make: function (lv, R) {
      var e = tfGen(lv, R), L = e.L, Rt = e.R, lv0 = val(L, 0), rv = val(Rt, 0);
      var q = { fam: 'tf', lv: lv, level: lv, L: L, R: Rt, form: e.form, truth: e.truth, slip: e.slip, kind: 'tf-' + e.form, key: 'tf' + eqStr(L, Rt), eq: eqArr(L, Rt), text: 'Is this true or false?', say: spk(eqStr(L, Rt)) + '. True or false?' };
      choiceQ(q, [{ t: 'True', ok: e.truth }, { t: 'False', ok: !e.truth }], R, true);
      var wrong = e.truth ? (Rt.length === 1 && L.length > 1 ? 'count-error' : 'op-left') : Rt.length > 1 && Rt[0] === lv0 ? 'answer-next' : e.slip ? 'smaller-from-larger' : 'near-miss';
      q.opts.forEach(function (o) { if (!o.ok) o.tag = wrong; });
      var tips = {
        'op-left': 'The = sign means "is the same as". The sum can go on either side. ' + fmt(L) + ' is ' + lv0 + ' and ' + fmt(Rt) + ' is ' + rv + ', so it is true.',
        'answer-next': lv0 + ' is the answer to ' + fmt(L) + ', but the right side is ' + fmt(Rt) + ', which is ' + rv + '. Both sides must be the same amount.',
        'smaller-from-larger': rv + ' comes from taking the smaller digit from the larger in each place. Break a ten or a hundred first: ' + fmt(L) + ' is really ' + lv0 + '.',
        'near-miss': 'So close! ' + fmt(L) + ' is ' + lv0 + ' and ' + fmt(Rt) + ' is ' + rv + '. Close is not the same, so it is false.',
        'count-error': 'Work out each side: ' + fmt(L) + ' is ' + lv0 + ' and ' + fmt(Rt) + ' is ' + rv + '. They match, so it is true.'
      };
      q.tip = function (tag) { return tips[tag] || ''; };
      q.explain = { steps: [(L.length === 1 ? 'The left side is just ' : fmt(L) + ' = ') + lv0 + '.', (Rt.length === 1 ? 'The right side is just ' : fmt(Rt) + ' = ') + rv + '.', lv0 === rv ? 'Both sides are ' + lv0 + ', so it is true.' : lv0 + ' and ' + rv + ' are not the same, so it is false.'] };
      return model(q, lv, sidesFig(L, Rt, 0), 'Show the balance');
    },
    board: function (q, R) {
      var e; for (var g = 0; g < 40; g++) { e = tfGen(q.lv, R, q.form); if (eqStr(e.L, e.R) !== eqStr(q.L, q.R)) break; }
      var L = e.L, Rt = e.R, a = val(L, 0), b = val(Rt, 0), same = a === b, sc = wbScale(L, Rt, 0), steps = [];
      steps.push({ say: 'Is ' + spkB(eqStr(L, Rt)) + ' true? The = sign means both sides are the same amount.', ink: [T(300, 58, eqStr(L, Rt), 'big')] });
      steps.push({ say: L.length === 1 ? 'The left side is just ' + a + '.' : 'Work out the left side: ' + spkB(fmt(L)) + ' is ' + a + '.', ink: wbSide(L, 0, 90, sc, 'left').concat([T(560, 124, a, 'small')]) });
      steps.push({ say: Rt.length === 1 ? 'The right side is just ' + b + '.' : 'Work out the right side: ' + spkB(fmt(Rt)) + ' is ' + b + '.', ink: wbSide(Rt, 0, 176, sc, 'right').concat([T(560, 210, b, 'small')]) });
      if (e.form === 'next') steps.push({ say: a + ' comes right after the = sign, but that does not make it true. The whole right side is ' + b + '.', ink: [T(300, 280, 'not "the answer comes next"', 'small red')] });
      steps.push({ say: same ? a + ' and ' + b + ' are the same, so it is true.' : a + ' and ' + b + ' are not the same, so it is false.', ink: [T(300, 322, same ? '✓ true' : '✗ false', same ? 'lab good' : 'lab red')] });
      return { title: 'True or false?', steps: steps };
    },
    audit: function (q) {
      var truth = val(q.L, 0) === val(q.R, 0);
      if (q.choices[q.ans] !== (truth ? 'True' : 'False')) return 'true/false wrong for ' + eqStr(q.L, q.R);
      if (q.eq.join(' ') !== eqStr(q.L, q.R)) return 'eq';
      if (hasBox(q.L) || hasBox(q.R)) return 'box in a true or false question';
      var list = nums(q.L, q.R).concat([val(q.L, 0), val(q.R, 0)]);
      var m = rangeRule(q, list, q.lv === 1 ? 20 : q.lv <= 3 ? 100 : 999, q.lv === 4); if (m) return m;
      if (q.lv === 1 && (q.L.concat(q.R).indexOf('-') >= 0)) return 'level 1 is addition only';
      if (q.slip && sfl(q.L[0], q.L[2]) !== q.R[0]) return 'the false value is not the smaller-from-larger slip';
      return levelRule(q);
    }
  };

  /* ======================= make both sides the same (8 + 5 = ? + 6) ======================= */
  function balGen(lv, R, want) {
    for (var g = 0; g < 300; g++) {
      var form = want || pick(lv === 1 ? ['boxfirst', 'boxsecond'] : lv === 2 ? ['boxfirst', 'boxsecond', 'tens'] : lv === 3 ? ['subsub', 'subadd', 'boxleft'] : ['hund', 'near', 'boxleft1000'], R), a, b, c, L, Rt;
      if (lv === 1) { a = ri(2, 9, R); b = ri(2, 9, R); c = ri(2, 9, R); if (c === a || c === b || a + b - c < 1) continue; L = [a, '+', b]; Rt = form === 'boxfirst' ? [null, '+', c] : [c, '+', null]; }
      else if (form === 'tens') { a = ri(1, 7, R) * 10; b = ri(1, 9 - a / 10, R) * 10; c = ri(1, (a + b) / 10 - 1, R) * 10; if (c === a || c === b) continue; L = [a, '+', b]; Rt = R() < 0.5 ? [null, '+', c] : [c, '+', null]; }
      else if (lv === 2) { a = ri(12, 70, R); b = ri(11, 95 - a, R); c = ri(11, a + b - 5, R); if (c === a || c === b) continue; L = [a, '+', b]; Rt = form === 'boxfirst' ? [null, '+', c] : [c, '+', null]; }
      else if (form === 'subsub') { a = ri(14, 95, R); b = ri(5, a - 6, R); c = ri(2, 40, R); L = [a, '-', b]; Rt = [null, '-', c]; }
      else if (form === 'subadd') { a = ri(20, 99, R); b = ri(5, a - 12, R); c = ri(2, a - b - 3, R); L = [a, '-', b]; Rt = [null, '+', c]; }
      else if (form === 'boxleft') { a = ri(12, 70, R); b = ri(11, 95 - a, R); c = ri(11, a + b - 5, R); if (c === a || c === b) continue; L = R() < 0.5 ? [null, '+', c] : [c, '+', null]; Rt = [a, '+', b]; }
      else if (form === 'hund') { a = ri(1, 5, R) * 100 + ri(0, 9, R) * 10; b = ri(1, 9 - Math.ceil(a / 100), R) * 100 + ri(1, 9, R) * 10; c = ri(1, Math.floor((a + b) / 100), R) * 100; if (c >= a + b) continue; L = [a, '+', b]; Rt = R() < 0.5 ? [null, '+', c] : [c, '+', null]; }
      else if (form === 'near') { a = ri(120, 680, R); b = ri(105, 960 - a, R); c = a + pick([-3, -2, -1, 1, 2, 3, 10, -10], R); L = [a, '+', b]; Rt = [c, '+', null]; }
      else { a = ri(150, 600, R); b = ri(120, 950 - a, R); c = ri(101, a + b - 60, R); if (c === a || c === b) continue; L = R() < 0.5 ? [null, '+', c] : [c, '+', null]; Rt = [a, '+', b]; }
      var x = solve(L, Rt), max = lv === 1 ? 20 : lv <= 3 ? 100 : 999, all = nums(L, Rt).concat([x, val(L, x)]);
      if (!Number.isInteger(x) || all.some(function (n) { return !(n >= 1 && n <= max); })) continue;
      if (x === val(hasBox(L) ? Rt : L, 0)) continue;
      return { L: L, R: Rt, form: form, x: x };
    }
    return { L: [8, '+', 5], R: [null, '+', 6], form: 'boxfirst', x: 7 };
  }
  // the box on one side: 'known' is the side without the box, its total T; c is the other number beside the box
  function boxParts(L, Rt) { var bl = hasBox(L), bs = bl ? L : Rt, ks = bl ? Rt : L, i = bs[0] === null ? 0 : 2, c = bs[2 - i], op = bs[1]; return { bs: bs, ks: ks, T: val(ks, 0), c: c, op: op, first: i === 0 }; }
  fam.bal = {
    make: function (lv, R) {
      var e = balGen(lv, R), L = e.L, Rt = e.R, x = e.x, p = boxParts(L, Rt), T0 = p.T, all = nums(L, Rt).reduce(function (s, n) { return s + n; }, 0);
      var q = { fam: 'bal', lv: lv, level: lv, L: L, R: Rt, form: e.form, ans: x, kind: 'bal-' + e.form, key: 'b' + eqStr(L, Rt), eq: eqArr(L, Rt), big: lv === 4, text: 'What number makes both sides the same?', say: spk(eqStr(L, Rt)) + '. What number makes both sides the same?' };
      // how the box is found: T − c (box + c), T + c (box − c), c − T (c − box)
      var how = p.op === '+' ? [T0, p.c] : p.first ? null : [p.c, T0];
      var calc = p.op === '+' ? T0 + ' − ' + p.c + ' = ' + x : p.first ? T0 + ' + ' + p.c + ' = ' + x : p.c + ' − ' + T0 + ' = ' + x;
      q.explain = { steps: [(p.ks.length === 1 ? 'One side is ' : fmt(p.ks) + ' = ') + T0 + '.', 'So ' + fmt(p.bs) + ' must make ' + T0 + ' too.', calc + '.', 'Check: ' + fmt(p.bs).replace('?', x) + ' = ' + T0 + '. Both sides are ' + T0 + '.'] };
      model(q, lv, sidesFig(L, Rt, x), 'Show the balance');
      return finish(q, function (v) {
        if (v === T0 || v === all) return 'answer-next';
        if (how) return subTag(how[0], how[1], v);
        return oneOff(x, v);
      }, {
        'answer-next': v0Tip(),
        'smaller-from-larger': 'Look at each place in ' + (how ? how[0] + ' − ' + how[1] : '') + '. If there are not enough ones or tens, break one first.',
        'slip': 'So close! Check each place again: ' + calc + '.',
        'count-error': 'One side is ' + T0 + '. What number makes ' + fmt(p.bs) + ' come to ' + T0 + ' as well?'
      });
      function v0Tip() { return 'The box is not the total of one side, or of all the numbers. = means "the same as": ' + fmt(p.ks) + ' is ' + T0 + ', so ' + fmt(p.bs) + ' must be ' + T0 + ' too.'; }
    },
    board: function (q, R) {
      var e; for (var g = 0; g < 40; g++) { e = balGen(q.lv, R, q.form); if (eqStr(e.L, e.R) !== eqStr(q.L, q.R)) break; }
      var L = e.L, Rt = e.R, x = e.x, p = boxParts(L, Rt), T0 = p.T, sc = wbScale(L, Rt, x), bl = hasBox(L);
      var wrongV = T0, wrongTot = val(p.bs, wrongV);
      var calc = p.op === '+' ? T0 + ' − ' + p.c + ' = ' + x : p.first ? T0 + ' + ' + p.c + ' = ' + x : p.c + ' − ' + T0 + ' = ' + x;
      return { title: 'Make both sides the same', ans: x, steps: [
        { say: 'What number makes ' + spkB(eqStr(L, Rt)) + ' balance? Let us draw each side as a bar.', ink: [T(300, 58, eqStr(L, Rt), 'big')].concat(wbSide(L, x, 90, sc, 'left'), wbSide(Rt, x, 176, sc, 'right')) },
        { say: (p.ks.length === 1 ? 'One side is ' : spkB(fmt(p.ks)) + ' is ') + T0 + '.', ink: [T(560, (bl ? 176 : 90) + 34, T0, 'small')] },
        { say: 'Some people put ' + wrongV + ' in the box. But then the other side is ' + wrongTot + ', not ' + T0 + '. The beam would tip!', ink: [T(300, 290, fmt(p.bs).replace('?', wrongV) + ' = ' + wrongTot + '  ✗', 'small red')] },
        { say: 'So ' + spkB(fmt(p.bs)) + ' must make ' + T0 + '. ' + spkB(calc) + '.', ink: [T(300, 326, calc, 'lab good')] },
        { say: 'The box is ' + x + '. Both sides are ' + T0 + '.', ink: [T(560, (bl ? 90 : 176) + 34, T0, 'small good')] }] };
    },
    audit: function (q) {
      var x = solve(q.L, q.R);
      if (q.ans !== x || val(q.L, x) !== val(q.R, x)) return 'answer';
      if (hasBox(q.L) === hasBox(q.R)) return 'one box';
      var list = nums(q.L, q.R).concat([x]), m = rangeRule(q, list, q.lv === 1 ? 20 : q.lv <= 3 ? 100 : 999, q.lv === 4); if (m) return m;
      if (q.lv <= 2 && hasBox(q.L)) return 'the box starts on the right';
      if (q.lv <= 2 && q.L.concat(q.R).indexOf('-') >= 0) return 'levels 1 and 2 add';
      return levelRule(q);
    }
  };

  /* ======================= =, < or > ======================= */
  var SIGNS = ['<', '=', '>'];
  function signGen(lv, R, want) {
    for (var g = 0; g < 300; g++) {
      var r = want ? want.r : pick(SIGNS, R), form = want ? want.form : pick(lv === 1 ? ['sums'] : lv === 2 ? ['sums', 'single'] : lv === 3 ? ['next', 'opleft', 'subs'] : ['slip', 'shift', 'big'], R), a, b, c, d, L, Rt, slip = false;
      var off = r === '=' ? 0 : (r === '<' ? 1 : -1) * ri(1, lv === 1 ? 3 : 9, R);
      if (lv === 1) { a = ri(2, 9, R); b = ri(2, 9, R); c = ri(2, 9, R); d = a + b - c - off; L = [a, '+', b]; Rt = [c, '+', d]; }
      else if (form === 'sums' || form === 'single') { a = ri(12, 60, R); b = ri(11, 90 - a, R); if (form === 'single') { L = [a + b + off * -1]; Rt = [a, '+', b]; r = rel(val(L, 0), val(Rt, 0)); } else { c = ri(11, a + b - 11, R); d = a + b - c - off; L = [a, '+', b]; Rt = [c, '+', d]; } }
      else if (form === 'next') { a = ri(4, 40, R); b = ri(3, 40, R); d = ri(2, 15, R); L = [a, '+', b]; Rt = [a + b, '+', d]; if (R() < 0.5) { var t0 = L; L = Rt; Rt = t0; } r = rel(val(L, 0), val(Rt, 0)); }
      else if (form === 'opleft') { a = ri(11, 50, R); b = ri(11, 45, R); L = [a + b]; Rt = [a, '+', b]; if (R() < 0.5) { L = [a + b, '-', b]; Rt = [a]; } r = '='; }
      else if (form === 'subs') { a = ri(30, 99, R); b = ri(11, a - 8, R); c = ri(30, 99, R); d = c - (a - b) - off; L = [a, '-', b]; Rt = [c, '-', d]; }
      else if (form === 'slip') { var p = breakPair(R, 300, 999); if (sfl(p[0], p[1]) === p[0] - p[1]) continue; L = [p[0], '-', p[1]]; Rt = [sfl(p[0], p[1])]; slip = true; r = rel(val(L, 0), val(Rt, 0)); }
      else if (form === 'shift') { a = ri(120, 600, R); b = ri(110, 950 - a, R); var k = pick([1, 2, 10, 20], R) * (R() < 0.5 ? 1 : -1); c = a + k; d = b - k - off * pick([1, 10], R); L = [a, '+', b]; Rt = [c, '+', d]; }
      else { a = ri(150, 600, R); b = ri(120, 900 - a, R); c = ri(a + b + 101, 999, R); d = c - (a + b) - off * 10; if (d < 1) continue; L = [a, '+', b]; Rt = [c, '-', d]; }
      var lvv = val(L, 0), rvv = val(Rt, 0), max = lv === 1 ? 20 : lv <= 3 ? 100 : 999;
      if (rel(lvv, rvv) !== r) continue;
      if (nums(L, Rt).concat([lvv, rvv]).some(function (n) { return !(Number.isInteger(n) && n >= 1 && n <= max); })) continue;
      if (L.length === 3 && Rt.length === 3 && L[0] === Rt[0] && L[2] === Rt[2]) continue;
      return { L: L, R: Rt, r: r, form: form, slip: slip };
    }
    return { L: [8, '+', 4], R: [5, '+', 6], r: '>', form: 'sums', slip: false };
  }
  fam.sign = {
    make: function (lv, R) {
      var e = signGen(lv, R), L = e.L, Rt = e.R, a = val(L, 0), b = val(Rt, 0), r = e.r;
      var q = { fam: 'sign', lv: lv, level: lv, L: L, R: Rt, form: e.form, slip: e.slip, kind: 'sign-' + e.form, key: 's' + eqStr(L, Rt, '?'), eq: eqArr(L, Rt, '?'), text: 'Which sign makes it true?', say: spk(eqStr(L, Rt, '?')).replace('what number', 'what sign') + '. Choose less than, equals, or greater than.' };
      var nextTrap = Rt.length > 1 && Rt[0] === a || L.length > 1 && L[0] === b;
      choiceQ(q, SIGNS.map(function (s) {
        var tag = s === r ? null : r === '=' ? (L.length === 1 || Rt.length === 1 ? 'op-left' : 'count-error') : s === '=' ? (nextTrap ? 'answer-next' : e.slip ? 'smaller-from-larger' : 'near-miss') : 'sign-direction';
        return { t: s, ok: s === r, tag: tag };
      }), R, true);
      var tips = {
        'op-left': 'Both sides are ' + a + '. The = sign can join a single number and a sum, either way round.',
        'count-error': 'Work out each side: ' + fmt(L) + ' is ' + a + ' and ' + fmt(Rt) + ' is ' + b + '. They are the same, so use =.',
        'answer-next': 'The number after the sign is not the answer to the other side. Work out the whole of each side: ' + a + ' and ' + b + '.',
        'smaller-from-larger': fmt(Rt) + ' is the slip from taking the smaller digit from the larger. ' + fmt(L) + ' is really ' + a + ', so the sides are not equal.',
        'near-miss': 'So close! ' + fmt(L) + ' is ' + a + ' and ' + fmt(Rt) + ' is ' + b + '. Close is not equal.',
        'sign-direction': a + ' is ' + (a < b ? 'less' : 'greater') + ' than ' + b + '. The open side of the sign faces the bigger amount: ' + a + ' ' + r + ' ' + b + '.'
      };
      q.tip = function (tag) { return tips[tag] || ''; };
      q.explain = { steps: [(L.length === 1 ? 'The left side is ' : fmt(L) + ' = ') + a + '.', (Rt.length === 1 ? 'The right side is ' : fmt(Rt) + ' = ') + b + '.', a + ' ' + r + ' ' + b + ', so ' + eqStr(L, Rt, r) + '.'] };
      return model(q, lv, sidesFig(L, Rt, 0, '?'), 'Show the balance');
    },
    board: function (q, R) {
      var e; for (var g = 0; g < 40; g++) { e = signGen(q.lv, R, { r: pick(SIGNS.filter(function (s) { return s !== '='; }), R), form: q.form === 'opleft' ? 'sums' : q.form }); if (eqStr(e.L, e.R) !== eqStr(q.L, q.R)) break; }
      if (q.lv > 1 && e.form === 'sums' && q.form === 'opleft') e.form = 'sums';
      var L = e.L, Rt = e.R, a = val(L, 0), b = val(Rt, 0), sc = wbScale(L, Rt, 0);
      return { title: 'Which sign?', steps: [
        { say: 'Which sign goes in the middle of ' + spkB(eqStr(L, Rt, '?')).replace('a box', 'what sign') + '? Work out each side first.', ink: [T(300, 58, eqStr(L, Rt, '?'), 'big')] },
        { say: (L.length === 1 ? 'The left side is ' : spkB(fmt(L)) + ' is ') + a + '.', ink: wbSide(L, 0, 90, sc, 'left').concat([T(560, 124, a, 'small')]) },
        { say: (Rt.length === 1 ? 'The right side is ' : spkB(fmt(Rt)) + ' is ') + b + '.', ink: wbSide(Rt, 0, 176, sc, 'right').concat([T(560, 210, b, 'small')]) },
        { say: (a > b ? 'The left side is more, so the beam tips down on the left.' : 'The right side is more, so the beam tips down on the right.') + ' The open side of the sign faces the bigger amount.', ink: [T(300, 290, a + ' ' + e.r + ' ' + b, 'lab good')] },
        { say: 'So the sign is ' + (e.r === '<' ? 'less than' : 'greater than') + ': ' + spkB(eqStr(L, Rt, e.r)) + '.', ink: [T(300, 330, eqStr(L, Rt, e.r), 'small good')] }] };
    },
    audit: function (q) {
      var r = rel(val(q.L, 0), val(q.R, 0));
      if (q.choices[q.ans] !== r) return 'sign wrong for ' + eqStr(q.L, q.R, '?');
      if (/compare|story/.test(q.kind)) return 'kind hides the equation';
      var m = rangeRule(q, nums(q.L, q.R).concat([val(q.L, 0), val(q.R, 0)]), q.lv === 1 ? 20 : q.lv <= 3 ? 100 : 999, q.lv === 4); if (m) return m;
      if (q.slip && sfl(q.L[0], q.L[2]) !== q.R[0]) return 'slip value';
      return levelRule(q);
    }
  };

  /* ======================= a missing part within 1,000 (245 + ? = 600, 700 − ? = 452) ======================= */
  function partGen(lv, R, want) {
    for (var g = 0; g < 300; g++) {
      var form = want || pick(lv === 1 ? ['add'] : lv === 2 ? ['add', 'sub'] : lv === 3 ? ['add', 'sub', 'flip'] : ['zero', 'zerosub', 'flipsub'], R), p, c, a, L, Rt;
      p = lv === 1 ? noBreakPair(R, 200, 990, 10) : lv === 2 ? noBreakPair(R, 300, 999) : lv === 3 ? breakPair(R, 300, 999) : zeroPair(R);
      c = p[0]; a = p[1];
      if (form === 'add') { L = [a, '+', null]; Rt = [c]; }
      else if (form === 'sub' || form === 'zerosub') { L = [c, '-', null]; Rt = [c - a]; }
      else if (form === 'flip' || form === 'zero') { L = [c]; Rt = form === 'zero' && R() < 0.5 ? [a, '+', null] : [a, '+', null]; if (form === 'zero') { L = [a, '+', null]; Rt = [c]; } if (form === 'flip') { L = [c]; Rt = [a, '+', null]; } }
      else { L = [c - a]; Rt = [c, '-', null]; }
      var x = solve(L, Rt);
      if (!(x >= 2 && x <= 999)) continue;
      return { L: L, R: Rt, form: form, whole: c, known: form === 'sub' || form === 'zerosub' || form === 'flipsub' ? c - a : a, x: x };
    }
    return { L: [245, '+', null], R: [600], form: 'add', whole: 600, known: 245, x: 355 };
  }
  fam.part = {
    make: function (lv, R) {
      var e = partGen(lv, R), L = e.L, Rt = e.R, x = e.x, c = e.whole, k = e.known, sub = /sub/.test(e.form);
      var q = { fam: 'part', lv: lv, level: lv, L: L, R: Rt, form: e.form, whole: c, known: k, ans: x, big: true, kind: 'part-' + e.form, key: 'p' + eqStr(L, Rt), eq: eqArr(L, Rt), text: 'What number is missing?', say: spk(eqStr(L, Rt)) + '. What number is missing?' };
      q.explain = { steps: [c + ' is the whole. ' + k + ' and the box are its parts.', 'To find a part, take the other part from the whole: ' + c + ' − ' + k + ' = ' + x + '.', 'Check: ' + (sub ? c + ' − ' + x + ' = ' + k : k + ' + ' + x + ' = ' + c) + '.'] };
      model(q, lv, sub ? pwFig(c, k, '?', k, c, ['', 'left', 'taken']) : pwFig(c, k, '?', k, c), 'Show the part-whole bar');
      return finish(q, function (v) { if (v === c + k) return 'combine-given'; return subTag(c, k, v); }, {
        'combine-given': 'You added the two numbers you can see. ' + c + ' is the whole, so the box is a part: it must be less than ' + c + '.',
        'smaller-from-larger': 'In ' + c + ' − ' + k + ', look at each place. If there are not enough ones or tens, break a ten or a hundred first.',
        'slip': 'So close! Check each place in ' + c + ' − ' + k + ' again.',
        'count-error': c + ' is the whole. Take the part you know away: ' + c + ' − ' + k + '. Then check by adding.'
      });
    },
    board: function (q, R) {
      var e; for (var g = 0; g < 40; g++) { e = partGen(q.lv, R, q.form); if (eqStr(e.L, e.R) !== eqStr(q.L, q.R)) break; }
      var c = e.whole, k = e.known, x = e.x, sub = /sub/.test(e.form), bar = wbPw(c, k, '?', k, c);
      return { title: 'Find the missing part', ans: x, steps: [
        { say: 'What number is missing in ' + spkB(eqStr(e.L, e.R)) + '?', ink: [T(300, 60, eqStr(e.L, e.R), 'big')] },
        { say: 'Which number is the whole? ' + c + '. Draw it as one long bar.', ink: bar.whole },
        { say: k + ' is one part. The box is the other part.', ink: bar.parts },
        { say: 'To find a part, take the other part from the whole: ' + spkB(c + ' − ' + k) + ' is ' + x + '.', ink: [T(300, 262, c + ' − ' + k + ' = ' + x, 'lab')] },
        { say: 'Check: ' + spkB(sub ? c + ' − ' + x + ' = ' + k : k + ' + ' + x + ' = ' + c) + '. The missing number is ' + x + '.', ink: [T(300, 318, sub ? c + ' − ' + x + ' = ' + k + ' ✓' : k + ' + ' + x + ' = ' + c + ' ✓', 'lab good')] }] };
    },
    audit: function (q) {
      var x = solve(q.L, q.R); if (q.ans !== x || val(q.L, x) !== val(q.R, x)) return 'answer';
      if (q.whole - q.known !== x) return 'part';
      var m = rangeRule(q, nums(q.L, q.R).concat([x]), 999, false); if (m) return m;
      if (q.lv <= 2 && needsBreak(q.whole, q.known)) return 'levels 1 and 2 need no breaking';
      if (q.lv === 3 && !needsBreak(q.whole, q.known)) return 'level 3 should need a break';
      if (q.lv === 4 && Math.floor(q.whole / 10) % 10 !== 0) return 'gold works across a zero';
      if (q.lv === 1 && (q.whole % 10 || q.known % 10)) return 'level 1 uses tens';
      return levelRule(q);
    }
  };

  /* ======================= the start is missing (? + 245 = 600, ? − 136 = 289) ======================= */
  function startGen(lv, R, want) {
    for (var g = 0; g < 300; g++) {
      var form = want || pick(lv <= 3 ? ['add', 'sub'] : ['flipadd', 'flipsub'], R), add = /add/.test(form), b, c, x, p;
      if (add) { p = lv === 1 ? noBreakPair(R, 200, 990, 10) : lv === 2 ? noBreakPair(R, 300, 999) : lv === 3 ? breakPair(R, 300, 999) : zeroPair(R); c = p[0]; b = p[1]; x = c - b; }
      else {
        if (lv === 1) { b = ri(1, 4, R) * 100 + ri(1, 4, R) * 10; c = ri(1, 4, R) * 100 + ri(0, 4, R) * 10; }
        else if (lv === 2) { b = ri(101, 444, R); c = ri(101, 499, R); if (carries(b, c)) continue; }
        else { b = ri(105, 480, R); c = ri(105, 499, R); if (!carries(b, c)) continue; }
        x = b + c; if (x > 999 || c === b) continue;
      }
      var L = add ? [null, '+', b] : [null, '-', b], Rt = [c];
      if (/flip/.test(form)) { Rt = L; L = [c]; }
      return { L: L, R: Rt, form: form, add: add, b: b, c: c, x: x, combine: add ? b + c : Math.abs(c - b) };
    }
    return { L: [null, '+', 245], R: [600], form: 'add', add: true, b: 245, c: 600, x: 355, combine: 845 };
  }
  fam.start = {
    make: function (lv, R) {
      var e = startGen(lv, R), x = e.x, b = e.b, c = e.c;
      var q = { fam: 'start', lv: lv, level: lv, L: e.L, R: e.R, form: e.form, b: b, c: c, add: e.add, ans: x, big: true, kind: 'start-' + e.form, key: 'st' + eqStr(e.L, e.R), eq: eqArr(e.L, e.R), text: 'What number is missing?', say: spk(eqStr(e.L, e.R)) + '. What number is missing?' };
      q.explain = { steps: e.add
        ? [c + ' is the whole. The box and ' + b + ' are its parts.', 'So the box is less than ' + c + ': ' + c + ' − ' + b + ' = ' + x + '.', 'Check: ' + x + ' + ' + b + ' = ' + c + '.']
        : ['The box is the start, before ' + b + ' were taken away. It is the whole.', 'Put the parts back together: ' + c + ' + ' + b + ' = ' + x + '.', 'Check: ' + x + ' − ' + b + ' = ' + c + '.'] };
      model(q, lv, e.add ? pwFig(c, '?', b, x, c) : pwFig('?', b, c, b, x, ['the start', 'taken', 'left']), 'Show the part-whole bar');
      return finish(q, function (v) { if (v === e.combine) return 'start-unknown'; return e.add ? subTag(c, b, v) : oneOff(x, v); }, {
        'start-unknown': e.add ? c + ' is the whole, so the box is a part: it is less than ' + c + '. Take ' + b + ' away from ' + c + '.' : 'The box is the start, before ' + b + ' were taken. The start is the whole, so it is more than ' + c + '. Add ' + c + ' and ' + b + '.',
        'smaller-from-larger': 'In ' + c + ' − ' + b + ', look at each place. If there are not enough ones or tens, break a ten or a hundred first.',
        'slip': 'So close! Check each place again, then check by putting your number in the box.',
        'count-error': e.add ? 'Which number is the whole? ' + c + '. Take the part you know away: ' + c + ' − ' + b + '.' : 'The start is the whole. Add the two parts: ' + c + ' + ' + b + '.'
      });
    },
    board: function (q, R) {
      var e; for (var g = 0; g < 40; g++) { e = startGen(q.lv, R, q.form); if (eqStr(e.L, e.R) !== eqStr(q.L, q.R)) break; }
      var x = e.x, b = e.b, c = e.c, bar = e.add ? wbPw(c, '?', b, x, c) : wbPw('?', b, c, b, x);
      return { title: 'When the start is missing', ans: x, steps: [
        { say: 'What number is missing in ' + spkB(eqStr(e.L, e.R)) + '? Is the box more or less than ' + c + '?', ink: [T(300, 60, eqStr(e.L, e.R), 'big')] },
        { say: e.add ? c + ' is the whole, so draw it as the long bar.' : 'The box is the start. It is the whole, so it goes on the long bar.', ink: bar.whole },
        { say: e.add ? 'The box and ' + b + ' are the parts. So the box is less than ' + c + '.' : b + ' were taken and ' + c + ' are left. They are the parts, so the box is more than ' + c + '.', ink: bar.parts },
        { say: e.add ? 'Not ' + (b + c) + '! Adding the numbers we see makes the box bigger than the whole.' : 'Not ' + Math.abs(c - b) + '! Taking away would make the start smaller than what is left.', ink: [T(300, 256, (e.add ? b + c : Math.abs(c - b)) + ' ✗', 'small red')] },
        { say: (e.add ? spkB(c + ' − ' + b) : spkB(c + ' + ' + b)) + ' is ' + x + '. The missing number is ' + x + '.', ink: [T(300, 314, e.add ? c + ' − ' + b + ' = ' + x : c + ' + ' + b + ' = ' + x, 'lab good')] }] };
    },
    audit: function (q) {
      var x = solve(q.L, q.R); if (q.ans !== x || val(q.L, x) !== val(q.R, x)) return 'answer';
      var bs = hasBox(q.L) ? q.L : q.R; if (bs[0] !== null) return 'the box should be the start';
      if (q.add ? q.c - q.b !== x : q.c + q.b !== x) return 'start value';
      var m = rangeRule(q, nums(q.L, q.R).concat([x]), 999, false); if (m) return m;
      if (q.lv === 4 && hasBox(q.L)) return 'gold is flipped';
      if (q.lv < 4 && hasBox(q.R)) return 'the box is on the left below gold';
      if (q.add && q.lv <= 2 && needsBreak(q.c, q.b)) return 'no break below level 3';
      if (q.add && q.lv === 3 && !needsBreak(q.c, q.b)) return 'level 3 needs a break';
      if (!q.add && q.lv <= 2 && carries(q.b, q.c)) return 'no regrouping below level 3';
      return levelRule(q);
    }
  };

  /* ======================= stories with an unknown (shared by write and story) ======================= */
  // types: join (had a, got some more, now c: a + □ = c), sep (had some, b went, c left: □ − b = c),
  // off (a, some went, c stayed: a − □ = c), more (c is d more than the other: □ + d = c), fewer (the other is d fewer than c... : □ − d = c)
  var ST = {
    join: [
      function (n, a, c) { return n + ' had ' + a + ' stickers. ' + n + ' got some more at AISR Sports Day. Now ' + n + ' has ' + c + '. How many stickers did ' + n + ' get?'; },
      function (n, a, c) { return 'A date stall in Riyadh had ' + a + ' kg of dates. The farmer brought some more. Now it has ' + c + ' kg. How many kilograms did the farmer bring?'; },
      function (n, a, c) { return 'The school library had ' + a + ' books on a shelf. Some more books arrived. Now there are ' + c + '. How many books arrived?'; },
      function (n, a, c) { return n + ' saved ' + a + ' riyals. After Eid, ' + n + ' had ' + c + ' riyals. How many riyals did ' + n + ' get?'; }
    ],
    sep: [
      function (n, b, c) { return 'A stall had some boxes of dates. It sold ' + b + ' boxes. ' + c + ' boxes are left. How many boxes were there at first?'; },
      function (n, b, c) { return n + ' had some riyals and spent ' + b + ' at the Boulevard. ' + n + ' has ' + c + ' riyals left. How many riyals did ' + n + ' have at first?'; },
      function (n, b, c) { return 'A Riyadh Metro train had some people on it. ' + b + ' got off. ' + c + ' are still on. How many people were on at first?'; },
      function (n, b, c) { return 'A bakery in Paris made some croissants. It sold ' + b + '. ' + c + ' are left. How many croissants did it make?'; }
    ],
    off: [
      function (n, a, c) { return 'A Metro train had ' + a + ' people. Some got off. ' + c + ' stayed on. How many people got off?'; },
      function (n, a, c) { return 'The library had ' + a + ' books. Some were borrowed. ' + c + ' are still on the shelves. How many were borrowed?'; },
      function (n, a, c) { return n + ' had ' + a + ' beads and used some for a bracelet. ' + n + ' has ' + c + ' beads now. How many beads did ' + n + ' use?'; },
      function (n, a, c) { return 'A market in Nairobi had ' + a + ' mangoes. It sold some. ' + c + ' mangoes are left. How many did it sell?'; }
    ],
    more: [
      function (n, d, c) { return 'A Metro train carried ' + c + ' people. That is ' + d + ' more than a bus carried. How many people were on the bus?'; },
      function (n, d, c) { return 'A fruit stall in Mexico City sold ' + c + ' mangoes. That is ' + d + ' more than it sold on Monday. How many mangoes did it sell on Monday?'; },
      function (n, d, c) { return n + ' read ' + c + ' pages. That is ' + d + ' more pages than a friend read. How many pages did the friend read?'; }
    ],
    fewer: [
      function (n, d, c) { return 'A bus in Tokyo carried ' + c + ' people. That is ' + d + ' fewer than a train carried. How many people were on the train?'; },
      function (n, d, c) { return 'The library has ' + c + ' comics. That is ' + d + ' fewer than its storybooks. How many storybooks does it have?'; },
      function (n, d, c) { return n + ' has ' + c + ' riyals. That is ' + d + ' fewer riyals than ' + n + ' needs for a bike. How many riyals does the bike cost?'; }
    ]
  };
  function stGen(lv, R, type) {
    for (var g = 0; g < 300; g++) {
      var t = type || pick(lv === 1 ? ['join', 'sep'] : lv === 2 ? ['join', 'sep', 'off'] : lv === 3 ? ['join', 'sep', 'off'] : ['more', 'fewer'], R), big = lv >= 3, a, b, c, d, ans;
      function two() { return big ? ri(110, 640, R) : ri(12, 60, R); }
      if (t === 'join') { a = two(); c = big ? ri(a + 60, 990, R) : ri(a + 8, 99, R); ans = c - a; }
      else if (t === 'sep') { b = two(); c = big ? ri(b + 20, 980 - b, R) : ri(b + 5, 99 - b, R); if (c <= b) continue; ans = b + c; }
      else if (t === 'off') { a = big ? ri(300, 990, R) : ri(40, 99, R); c = big ? ri(110, a - 60, R) : ri(12, a - 8, R); ans = a - c; }
      else if (t === 'more') { d = ri(105, 380, R); c = ri(d + 110, 990, R); ans = c - d; }
      else { d = ri(105, 380, R); c = ri(d + 20, 990 - d, R); ans = c + d; }
      if (!(ans >= 2 && ans <= 999)) continue;
      var given = { join: [a, c], sep: [b, c], off: [a, c], more: [d, c], fewer: [d, c] }[t];
      if (given.indexOf(ans) >= 0 || given[0] === given[1]) continue;
      if (!big && ans > 99) continue;
      var eq = { join: [[a, '+', null], [c]], sep: [[null, '-', b], [c]], off: [[a, '-', null], [c]], more: [[null, '+', d], [c]], fewer: [[null, '-', d], [c]] }[t];
      var kw = { join: a + c, sep: c - b, more: c + d, fewer: c - d, off: null }[t];
      var whole = { join: c, sep: ans, off: a, more: c, fewer: ans }[t];
      return { type: t, a: a, b: b, c: c, d: d, ans: ans, given: given, L: eq[0], R: eq[1], kw: kw, whole: whole };
    }
    return { type: 'join', a: 24, c: 61, ans: 37, given: [24, 61], L: [24, '+', null], R: [61], kw: 85, whole: 61 };
  }
  function stFig(s) {
    var t = s.type;
    if (t === 'join') return pwFig(s.c, s.a, '?', s.a, s.c, ['now', 'at first', 'more']);
    if (t === 'sep') return pwFig('?', s.b, s.c, s.b, s.ans, ['at first', 'went', 'left']);
    if (t === 'off') return pwFig(s.a, '?', s.c, s.ans, s.a, ['at first', 'went', 'stayed']);
    if (t === 'more') return pwFig(s.c, '?', s.d, s.ans, s.c, ['the bigger amount', 'the smaller amount', 'more']);
    return pwFig('?', s.c, s.d, s.c, s.ans, ['the bigger amount', 'the smaller amount', 'fewer']);
  }
  function stCalc(s) { return { join: s.c + ' − ' + s.a, sep: s.c + ' + ' + s.b, off: s.a + ' − ' + s.c, more: s.c + ' − ' + s.d, fewer: s.c + ' + ' + s.d }[s.type] + ' = ' + s.ans; }
  function stEq(s) { return eqStr(s.L, s.R).replace('?', '□'); }
  function stSteps(s) {
    var whole = s.whole === s.ans ? 'The box is the whole' : s.whole + ' is the whole';
    return [{ join: 'At first ' + s.a + ', then some more, now ' + s.c + '.', sep: s.b + ' went and ' + s.c + ' are left. Both are parts.', off: 'At first ' + s.a + '. Some went and ' + s.c + ' stayed.', more: s.c + ' is ' + s.d + ' more than the other amount, so the other amount is less.', fewer: s.c + ' is ' + s.d + ' fewer than the other amount, so the other amount is more.' }[s.type],
      whole + ', so the equation is ' + stEq(s) + '.', stCalc(s) + '.'];
  }
  function stBoard(q, R, title, writing) {
    var s; for (var g = 0; g < 40; g++) { s = stGen(q.lv, R, q.type); if (s.ans !== q.ans) break; }
    var summary = { join: 'At first ' + s.a + '. Some more came. Now ' + s.c + '.', sep: 'Some at first. ' + s.b + ' went. ' + s.c + ' left.', off: 'At first ' + s.a + '. Some went. ' + s.c + ' stayed.', more: s.c + ' is ' + s.d + ' more than the other.', fewer: s.c + ' is ' + s.d + ' fewer than the other.' }[s.type];
    var kwTxt = { join: '"more" does not mean add here', sep: '"left" does not mean take away here', more: '"more" does not mean add here', fewer: '"fewer" does not mean take away here', off: 'the start is the whole' }[s.type];
    var bar = s.type === 'join' ? wbPw(s.c, s.a, '?', s.a, s.c) : s.type === 'sep' ? wbPw('?', s.b, s.c, s.b, s.ans) : s.type === 'off' ? wbPw(s.a, '?', s.c, s.ans, s.a) : s.type === 'more' ? wbPw(s.c, '?', s.d, s.ans, s.c) : wbPw('?', s.c, s.d, s.c, s.ans);
    var steps = [
      { say: 'Here is a story. ' + summary + ' Let us picture it before we choose + or −.', ink: [T(300, 56, summary, 'small')] },
      { say: s.whole === s.ans ? 'The box is the whole. Draw the long bar with a question mark.' : s.whole + ' is the whole. Draw it as the long bar.', ink: bar.whole },
      { say: 'Now the two parts. The question mark is what we want.', ink: bar.parts },
      { say: 'So the equation is ' + spk(stEq(s)) + '. Be careful: ' + kwTxt + '.', ink: [T(300, 262, stEq(s), 'lab')] }
    ];
    if (writing) steps.push({ say: 'The story fits ' + spk(stEq(s)) + '. To finish, ' + spk(stCalc(s)) + ', so the answer is ' + s.ans + '.', ink: [T(300, 318, stCalc(s), 'lab good')] });
    else steps.push({ say: spk(stCalc(s)) + '. The answer is ' + s.ans + '.', ink: [T(300, 318, stCalc(s), 'lab good')] });
    return { title: title, ans: s.ans, steps: steps };
  }
  function stAudit(q) {
    var s = q.st, ans = { join: s.c - s.a, sep: s.b + s.c, off: s.a - s.c, more: s.c - s.d, fewer: s.c + s.d }[s.type];
    if (ans !== s.ans || solve(s.L, s.R) !== ans) return 'story answer';
    var inText = (q.text.match(/\d+/g) || []).map(Number);
    if (s.given.some(function (g) { return inText.indexOf(g) < 0; })) return 'story numbers ' + inText.join(',');
    if (inText.indexOf(ans) >= 0) return 'answer in the story';
    var want = { 1: ['join', 'sep'], 2: ['join', 'sep', 'off'], 3: ['join', 'sep', 'off'], 4: ['more', 'fewer'] }[q.lv];
    if (want.indexOf(s.type) < 0) return 'level ' + q.lv + ' type ' + s.type;
    if (q.lv <= 2 && Math.max.apply(null, s.given.concat([ans])) > 99) return 'levels 1 and 2 stay within 100';
    if (/ (he|she|his|her) /i.test(' ' + q.text + ' ')) return 'he/she in the story';
    return levelRule(q);
  }
  fam.write = {
    make: function (lv, R) {
      var s = stGen(lv, R), nm = names(R)[0], list = ST[s.type], ci = Math.floor(R() * list.length);
      var text = list[ci](nm, s.type === 'sep' ? s.b : s.type === 'more' || s.type === 'fewer' ? s.d : s.a, s.c);
      var q = { fam: 'write', lv: lv, level: lv, st: s, type: s.type, ans: null, kind: 'write-' + s.type, key: 'w' + s.type + s.given.join(',') + ':' + ci, text: text + ' Which equation fits?', say: text + ' Which equation fits?' };
      var a = s.a, b = s.b, c = s.c, d = s.d, B = '□', opts = {
        join: [{ t: a + ' + ' + B + ' = ' + c, ok: true }, { t: a + ' + ' + c + ' = ' + B, tag: 'keyword' }, { t: c + ' + ' + B + ' = ' + a, tag: 'whole-part' }],
        sep: [{ t: B + ' − ' + b + ' = ' + c, ok: true }, { t: c + ' − ' + b + ' = ' + B, tag: 'keyword' }, { t: b + ' − ' + B + ' = ' + c, tag: 'whole-part' }],
        off: [{ t: a + ' − ' + B + ' = ' + c, ok: true }, { t: a + ' + ' + c + ' = ' + B, tag: 'whole-part' }, { t: c + ' − ' + B + ' = ' + a, tag: 'whole-part' }],
        more: [{ t: B + ' + ' + d + ' = ' + c, ok: true }, { t: c + ' + ' + d + ' = ' + B, tag: 'keyword' }, { t: B + ' − ' + d + ' = ' + c, tag: 'whole-part' }],
        fewer: [{ t: B + ' − ' + d + ' = ' + c, ok: true }, { t: c + ' − ' + d + ' = ' + B, tag: 'keyword' }, { t: B + ' + ' + d + ' = ' + c, tag: 'whole-part' }]
      }[s.type];
      choiceQ(q, opts, R);
      var kwWord = { join: '"More"', sep: '"Left"', more: '"More"', fewer: '"Fewer"', off: '' }[s.type];
      var tips = {
        'keyword': kwWord + ' can trick us. Picture the story first. Which number is the whole? The box goes where the unknown amount is.',
        'whole-part': s.whole === s.ans ? 'The amount we do not know is the whole here. In ' + stEq(s) + ', the box is the start.' : s.whole + ' is the whole here. The other two amounts are its parts: ' + stEq(s) + '.'
      };
      q.tip = function (tag) { return tips[tag] || ''; };
      q.explain = { steps: stSteps(s).slice(0, 2) };
      return model(q, lv, stFig(s), 'Show the part-whole bar');
    },
    board: function (q, R) { return stBoard(q, R, 'Write the story as an equation', true); },
    audit: function (q) {
      var right = q.choices[q.ans].replace('□', '?'), s = q.st;
      if (right !== eqStr(s.L, s.R)) return 'right equation ' + right;
      for (var i = 0; i < q.choices.length; i++) if (i !== q.ans) {
        var m = q.choices[i].replace('□', '?').split(' = '), side = function (t) { return t.split(' ').map(function (x, j) { return j % 2 ? (x === '−' ? '-' : '+') : x === '?' ? null : +x; }); }, L = side(m[0]), Rt = side(m[1]), x = solve(L, Rt);
        if (x === s.ans) return 'a wrong choice also fits: ' + q.choices[i];
      }
      return stAudit(q);
    }
  };
  fam.story = {
    make: function (lv, R) {
      var s = stGen(lv, R), nm = names(R)[0], list = ST[s.type], ci = Math.floor(R() * list.length);
      var text = list[ci](nm, s.type === 'sep' ? s.b : s.type === 'more' || s.type === 'fewer' ? s.d : s.a, s.c);
      var q = { fam: 'story', lv: lv, level: lv, st: s, type: s.type, ans: s.ans, big: lv >= 3, kind: 'story-' + s.type, key: 'y' + s.type + s.given.join(',') + ':' + ci, text: text, say: text };
      q.explain = { steps: stSteps(s) };
      model(q, lv, stFig(s), 'Show the part-whole bar');
      var calcB = { join: [s.c, s.a], off: [s.a, s.c], more: [s.c, s.d] }[s.type];
      return finish(q, function (v) {
        if (s.kw != null && v === s.kw) return 'keyword';
        if (s.type === 'off' && v === s.a + s.c) return 'combine-given';
        return calcB ? subTag(calcB[0], calcB[1], v) : oneOff(s.ans, v);
      }, {
        'keyword': { join: '"More" does not always mean add. ' + s.c + ' is the whole: ' + stEq(s) + '.', sep: '"Left" does not always mean take away. The start is the whole: ' + stEq(s) + '.', more: '"More" does not always mean add. ' + s.c + ' is the bigger amount, so the answer is less: ' + stEq(s) + '.', fewer: '"Fewer" does not always mean take away. ' + s.c + ' is the smaller amount, so the answer is more: ' + stEq(s) + '.' }[s.type] || '',
        'combine-given': s.a + ' is the whole. The people who went are a part, so the answer is less than ' + s.a + '.',
        'smaller-from-larger': calcB ? 'In ' + calcB[0] + ' − ' + calcB[1] + ', look at each place. Break a ten or a hundred when there are not enough.' : '',
        'slip': 'So close! Check your number in the story: does it fit?',
        'count-error': 'Picture the story as a part-whole bar. ' + (s.whole === s.ans ? 'The box is the whole, so add the parts.' : s.whole + ' is the whole, so take the part you know away.')
      });
    },
    board: function (q, R) { return stBoard(q, R, 'Picture the story', false); },
    audit: function (q) { if (q.ans !== q.st.ans) return 'answer'; return stAudit(q); }
  };

  /* ======================= who is right? ======================= */
  // a problem with a box, its answer and one typical wrong value (with its tag)
  function mkProb(lv, R, type) {
    var t = type || pick(lv === 1 ? ['bal'] : lv === 2 ? ['bal', 'start'] : lv === 3 ? ['start', 'part', 'substart'] : ['bal', 'start', 'part', 'substart'], R), e, wrong, tag, L, Rt, x;
    if (t === 'bal') { e = balGen(lv === 4 ? 2 : lv, R, lv === 1 ? 'boxfirst' : 'boxfirst'); L = e.L; Rt = e.R; x = e.x; var tot = val(L, 0), all = nums(L, Rt).reduce(function (s, n) { return s + n; }, 0); wrong = R() < 0.6 ? tot : all; tag = 'answer-next'; }
    else if (t === 'start') { e = startGen(lv === 2 ? 1 : 3, R, 'add'); L = e.L; Rt = e.R; x = e.x; wrong = e.combine; tag = 'start-unknown'; }
    else if (t === 'substart') { e = startGen(3, R, 'sub'); if (e.c <= e.b) { e = { L: [null, '-', 236], R: [418], x: 654, combine: 182 }; } L = e.L; Rt = e.R; x = e.x; wrong = e.combine; tag = 'start-unknown'; }
    else { e = partGen(3, R, 'add'); L = e.L; Rt = e.R; x = e.x; wrong = sfl(e.whole, e.known); tag = 'smaller-from-larger'; if (wrong === x) { wrong = x + 10; tag = 'slip'; } }
    return { type: t, L: L, R: Rt, x: x, wrong: wrong, tag: tag };
  }
  fam.mistake = {
    make: function (lv, R) {
      var p; for (var gg = 0; gg < 30; gg++) { p = mkProb(lv, R); var pb = hasBox(p.L) ? p.L : p.R; if (p.wrong !== p.x && p.wrong > 0 && val(pb, p.wrong) <= 999 && val(pb, p.wrong) >= 0) break; }
      var nm = names(R), neither = lv === 4 && R() < 0.3, v1, v2, t1, t2, rightFirst = R() < 0.5;
      if (neither) { v1 = p.wrong; t1 = p.tag; v2 = p.x + pick([10, -10, 1, 100], R); t2 = 'slip'; if (v2 === v1 || v2 < 1) v2 = p.x + 100; if (v2 === v1) v2 = p.x + 200; }
      else if (rightFirst) { v1 = p.x; v2 = p.wrong; t2 = p.tag; } else { v1 = p.wrong; t1 = p.tag; v2 = p.x; }
      var q = { fam: 'mistake', lv: lv, level: lv, L: p.L, R: p.R, ptype: p.type, x: p.x, vals: [v1, v2], neither: neither, kind: 'mistake-' + p.type + (neither ? '-neither' : ''), key: 'm' + eqStr(p.L, p.R) + v1 + ',' + v2, eq: eqArr(p.L, p.R), big: true,
        text: nm[0] + ' says the box is ' + v1 + '. ' + nm[1] + ' says it is ' + v2 + '. Who is right?', say: spk(eqStr(p.L, p.R)) + '. ' + nm[0] + ' says the box is ' + v1 + '. ' + nm[1] + ' says it is ' + v2 + '. Who is right?' };
      q.names = nm;
      choiceQ(q, [{ t: nm[0], ok: !neither && v1 === p.x, tag: v1 === p.x ? null : t1 }, { t: nm[1], ok: !neither && v2 === p.x, tag: v2 === p.x ? null : t2 }, { t: 'Neither', ok: neither, tag: 'check-each' }], R, true);
      var bs = hasBox(p.L) ? p.L : p.R, ks = hasBox(p.L) ? p.R : p.L, T0 = val(ks, 0);
      function check(v) { return fmt(bs).replace('?', v) + ' = ' + val(bs, v); }
      var wrongV = neither ? v1 : v1 === p.x ? v2 : v1;
      var tips = {
        'answer-next': wrongV + (wrongV === T0 ? ' is the total of the other side, not the box' : ' is all the numbers added together') + '. = means both sides are the same: ' + check(wrongV) + ', not ' + T0 + '.',
        'start-unknown': wrongV + ' comes from combining the two numbers we can see. Put it in the box: ' + check(wrongV) + ', not ' + T0 + '.',
        'smaller-from-larger': wrongV + ' comes from taking the smaller digit from the larger. Put it in the box: ' + check(wrongV) + ', not ' + T0 + '.',
        'slip': 'Put each number in the box: ' + check(wrongV) + ', not ' + T0 + '.',
        'check-each': 'Put each number in the box and check: ' + check(p.x) + '. That one balances.'
      };
      if (neither) tips['check-each'] = 'Put each number in the box: ' + check(v1) + ' and ' + check(v2) + '. Neither makes ' + T0 + '.';
      q.tip = function (tag) { return tips[tag] || ''; };
      q.explain = { steps: [(ks.length === 1 ? 'One side is ' : fmt(ks) + ' = ') + T0 + '.', 'Try ' + v1 + ': ' + check(v1) + (val(bs, v1) === T0 ? '. It balances.' : '. Not ' + T0 + '.'), 'Try ' + v2 + ': ' + check(v2) + (val(bs, v2) === T0 ? '. It balances.' : '. Not ' + T0 + '.'), neither ? 'Neither is right. The box is ' + p.x + '.' : (v1 === p.x ? nm[0] : nm[1]) + ' is right.'] };
      var mfig = p.type === 'bal' ? sidesFig(p.L, p.R, p.x) : p.type === 'part' ? pwFig(T0, p.L[0], '?', p.L[0], T0) : p.type === 'start' ? pwFig(T0, '?', p.L[2], p.x, T0) : pwFig('?', p.L[2], T0, p.L[2], p.x, ['the start', 'taken', 'left']);
      return model(q, lv, mfig, p.type === 'bal' ? 'Show the balance' : 'Show the part-whole bar');
    },
    board: function (q, R) {
      var p; for (var g = 0; g < 40; g++) { p = mkProb(q.lv === 4 ? 3 : q.lv, R, q.ptype); if (eqStr(p.L, p.R) !== eqStr(q.L, q.R)) break; }
      var bs = hasBox(p.L) ? p.L : p.R, ks = hasBox(p.L) ? p.R : p.L, T0 = val(ks, 0), w = p.wrong, x = p.x;
      var why = { 'answer-next': 'That is the total of one side, not the box.', 'start-unknown': 'That came from adding the numbers we can see.', 'smaller-from-larger': 'That came from taking the smaller digit from the larger.', 'slip': 'That is a small slip.' }[p.tag];
      return { title: 'Who is right?', ans: x, steps: [
        { say: spkB(eqStr(p.L, p.R)) + '. Sam says the box is ' + w + '. Ali says it is ' + x + '. Let us check both.', ink: [T(300, 58, eqStr(p.L, p.R), 'big'), T(170, 118, 'Sam: ' + w, 'lab'), T(430, 118, 'Ali: ' + x, 'lab')] },
        { say: (ks.length === 1 ? 'One side is ' : spkB(fmt(ks)) + ' is ') + T0 + '. The box side must make ' + T0 + ' too.', ink: [T(300, 170, 'must make ' + T0, 'small')] },
        { say: 'Try Sam\'s number: ' + spkB(fmt(bs).replace('?', w)) + ' is ' + val(bs, w) + '. Not ' + T0 + '. ' + why, ink: [T(300, 226, fmt(bs).replace('?', w) + ' = ' + val(bs, w) + ' ✗', 'lab red')] },
        { say: 'Try Ali\'s number: ' + spkB(fmt(bs).replace('?', x)) + ' is ' + T0 + '. It balances! The box is ' + x + '.', ink: [T(300, 290, fmt(bs).replace('?', x) + ' = ' + T0 + ' ✓', 'lab good')] }] };
    },
    audit: function (q) {
      var x = solve(q.L, q.R); if (x !== q.x) return 'answer';
      var ok = q.vals.map(function (v) { return v === x; });
      if (q.neither ? q.ans !== 2 || ok[0] || ok[1] : q.choices[q.ans] !== q.names[ok[0] ? 0 : 1] || ok[0] === ok[1]) return 'who is right';
      if (q.vals[0] === q.vals[1]) return 'same values';
      if (q.lv === 1 && q.ptype !== 'bal') return 'level 1 is balancing';
      if (q.lv < 4 && q.neither) return 'neither only in gold';
      return levelRule(q);
    }
  };

  /* ======================= balance without adding (27 + 48 = 28 + ?) ======================= */
  function shiftGen(lv, R, want) {
    for (var g = 0; g < 300; g++) {
      var form = want || pick(lv <= 2 ? ['add'] : lv === 3 ? ['add', 'round'] : ['sub', 'boxfirst', 'round'], R), a, b, k, L, Rt, x;
      if (lv === 1) { a = ri(14, 69, R); b = ri(13, 95 - a, R); k = R() < 0.5 ? 1 : -1; }
      else if (lv === 2) { a = ri(14, 69, R); b = ri(13, 95 - a, R); k = pick([1, 2, 3, 10], R) * (R() < 0.5 ? 1 : -1); }
      else if (form === 'round') { a = ri(1, 7, R) * 100 - pick([1, 2, 3, 4], R); b = ri(110, 890 - a, R); k = 100 - a % 100; if (lv === 4 && R() < 0.5) { a = ri(11, 69, R) * 10 - pick([1, 2], R); k = 10 - a % 10; b = ri(110, 900 - a, R); } }
      else { a = ri(110, 600, R); b = ri(105, 900 - a, R); k = pick([1, 2, 3, 10, 20], R) * (R() < 0.5 ? 1 : -1); }
      if (form === 'add' || form === 'round') { L = [a, '+', b]; Rt = [a + k, '+', null]; x = b - k; }
      else if (form === 'boxfirst') { L = [a, '+', b]; Rt = [null, '+', b + k]; x = a - k; }
      else { a = ri(300, 950, R); b = ri(105, a - 60, R); k = pick([1, 2, 3, 10, 20], R) * (R() < 0.5 ? 1 : -1); L = [a, '-', b]; Rt = [a + k, '-', null]; x = b + k; }
      if (lv <= 2 && Math.max(a + b, a + k, b + k) > 99) continue;
      if (nums(L, Rt).concat([x]).some(function (n) { return !(n >= 1 && n <= 999); }) || val(L, 0) > 999) continue;
      if (solve(L, Rt) !== x) continue;
      return { L: L, R: Rt, form: form, k: k, x: x };
    }
    return { L: [27, '+', 48], R: [28, '+', null], form: 'add', k: 1, x: 47 };
  }
  function shiftNote(e) {
    var L = e.L, Rt = e.R, k = Math.abs(e.k), up = e.k > 0, moved = e.form === 'boxfirst' ? [L[2], Rt[2]] : [L[0], Rt[0]];
    return moved[1] + ' is ' + k + ' ' + (moved[1] > moved[0] ? 'more' : 'less') + ' than ' + moved[0] + '.';
  }
  fam.shift = {
    make: function (lv, R) {
      var e = shiftGen(lv, R), L = e.L, Rt = e.R, x = e.x, k = e.k, sub = e.form === 'sub', bf = e.form === 'boxfirst';
      var q = { fam: 'shift', lv: lv, level: lv, L: L, R: Rt, form: e.form, k: k, ans: x, big: lv >= 3, kind: 'shift-' + e.form, key: 'sh' + eqStr(L, Rt), eq: eqArr(L, Rt), text: 'What number is missing? Use the balance, not a long sum.', say: spk(eqStr(L, Rt)) + '. What number is missing? Use the balance, not a long sum.' };
      var other = bf ? L[0] : L[2], mv = bf ? [L[2], Rt[2]] : [L[0], Rt[0]], d = mv[1] - mv[0], same = sub ? other - d : other + d;
      q.explain = { steps: sub
        ? [shiftNote(e), 'For a difference to stay the same, both numbers move the same way.', 'So the box is ' + other + (d > 0 ? ' + ' + d : ' − ' + (-d)) + ' = ' + x + '.']
        : [shiftNote(e), 'To keep the total the same, the other number moves the other way.', 'So the box is ' + other + (d > 0 ? ' − ' + d : ' + ' + (-d)) + ' = ' + x + '.'] };
      model(q, lv, sidesFig(L, Rt, x, '=', shiftNote(e)), 'Show the balance');
      return finish(q, function (v) {
        if (v === same && same !== x) return 'shift-wrong';
        if (v === val(L, 0)) return 'answer-next';
        return oneOff(x, v);
      }, {
        'shift-wrong': sub ? 'For take away, move both numbers the same way: the gap stays the same. ' + shiftNote(e) + ' So the box moves ' + Math.abs(d) + ' the same way.' : 'If one number gets ' + Math.abs(d) + ' ' + (d > 0 ? 'more' : 'less') + ', the other must get ' + Math.abs(d) + ' ' + (d > 0 ? 'less' : 'more') + ' to keep the balance.',
        'answer-next': val(L, 0) + ' is the total of the left side, not the box. The box is one part of the right side.',
        'slip': 'So close! ' + shiftNote(e) + ' Move the other number by exactly ' + Math.abs(d) + '.',
        'count-error': shiftNote(e) + ' ' + (sub ? 'Move the other number the same way.' : 'Move the other number by the same amount the other way.')
      });
    },
    board: function (q, R) {
      var e; for (var g = 0; g < 40; g++) { e = shiftGen(q.lv, R, q.form); if (eqStr(e.L, e.R) !== eqStr(q.L, q.R)) break; }
      var L = e.L, Rt = e.R, x = e.x, sub = e.form === 'sub', bf = e.form === 'boxfirst', mv = bf ? [L[2], Rt[2]] : [L[0], Rt[0]], d = mv[1] - mv[0], other = bf ? L[0] : L[2];
      var X1 = bf ? 430 : 190, X2 = bf ? 190 : 430, sg = function (n) { return (n > 0 ? '+' : '−') + Math.abs(n); };
      return { title: 'Balance without adding', ans: x, steps: [
        { say: 'Find the box in ' + spkB(eqStr(L, Rt)) + ' without working out the big total.', ink: [T(300, 70, fmt(L), 'big'), T(300, 190, fmt(Rt), 'big'), T(300, 130, '=', 'big')] },
        { say: 'Compare the numbers that line up: ' + mv[0] + ' and ' + mv[1] + '. ' + mv[1] + ' is ' + Math.abs(d) + ' ' + (d > 0 ? 'more' : 'less') + '.', ink: [{ t: 'line', x1: X1, y1: 82, x2: X1, y2: 146, cls: 'hop' }, T(X1 + (bf ? 44 : -44), 124, sg(d), 'small')] },
        { say: sub ? 'In a take away, both numbers move the same way, so the gap stays the same.' : 'To keep both sides the same, the other number moves ' + Math.abs(d) + ' the other way.', ink: [{ t: 'line', x1: X2, y1: 82, x2: X2, y2: 146, cls: 'hop' }, T(X2 + (bf ? -44 : 44), 124, sg(sub ? d : -d), 'small red')] },
        { say: spkB(other + (sub ? (d > 0 ? ' + ' : ' − ') : (d > 0 ? ' − ' : ' + ')) + Math.abs(d)) + ' is ' + x + '. The box is ' + x + '.', ink: [T(300, 280, other + (sub ? (d > 0 ? ' + ' : ' − ') : (d > 0 ? ' − ' : ' + ')) + Math.abs(d) + ' = ' + x, 'lab good')] }] };
    },
    audit: function (q) {
      var x = solve(q.L, q.R); if (q.ans !== x || val(q.L, x) !== val(q.R, x)) return 'answer';
      var m = rangeRule(q, nums(q.L, q.R).concat([x, val(q.L, 0)]), q.lv <= 2 ? 100 : 999, q.lv >= 3); if (m) return m;
      if (q.lv === 1 && Math.abs(q.k) !== 1) return 'level 1 moves by 1';
      if (q.lv < 4 && (q.form === 'sub' || q.form === 'boxfirst')) return 'sub and box-first are gold';
      return levelRule(q);
    }
  };

  window.G23Equal = { fam: fam, lev: lev, fresh: fresh, ri: ri, pick: pick, boardAudit: boardAudit, solve: solve, val: val };
})();
