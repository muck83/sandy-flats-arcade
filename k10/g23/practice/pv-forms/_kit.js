/* Shared kit for the pv-forms Practice to 100 skills (g23/practice/pv-forms/*.js): one number, many names (2.NBT.3).
   Exposed as window.G23PvForms. It holds the question makers of every family (expand, parts, write, name, arabic, zero,
   unusual, twoways) so each skill file and the mixed review make the same questions, plus number words (American style,
   as in the lesson: 306 is "three hundred six"), Eastern Arabic digits, the lesson's misconception tags (expand-join,
   zero-write, zero-drop, zero-term, tens-count, place-mix; also slip and count-error for practice slips), kind tips to
   the child, worked steps, pictures and the whiteboard sketches (place-value cards stacked on the right, blocks drawn as
   squares, sticks and dots, an Arabic digit key).
   Levels (MANIPULATIVES-RESEARCH.md, general section): 1 (score 0-39) the model is shown (cards, blocks or the digit key);
   2 (40-69) the model sits behind a reveal button; 3 (70-89) symbols only; 4 (90-100, gold) harder forms or contexts
   (Riyadh, AISR, Seoul, Nairobi). After a miss, explain.fig brings the model back with the answer.
   fam[x].make(lv, R) -> question; fam[x].board(q, R) -> worked example on different numbers of the same kind;
   fam[x].audit(q) -> '' or what is wrong (re-derives the answer). Clue puzzles and money stay out: the lesson keeps them
   for its transfer part. Our own wording: no IXL text. */
(function () {
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENW = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function words(n) {
    if (n >= 1000) { var th = Math.floor(n / 1000), rest = n % 1000; return words(th) + ' thousand' + (rest ? ' ' + words(rest) : ''); }
    var h = Math.floor(n / 100), r = n % 100, out = [];
    if (h) out.push(NUM[h] + ' hundred');
    if (r) out.push(r < 20 ? NUM[r] : TENW[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : ''));
    return out.join(' ') || 'zero';
  }
  // number words back to a number (for the audits): "three hundred six" -> 306
  function unwords(s) {
    var tot = 0, cur = 0, ok = true;
    String(s).toLowerCase().replace(/-/g, ' ').split(/\s+/).forEach(function (w) {
      var i = NUM.indexOf(w); if (i >= 0) { cur += i; return; }
      i = TENW.indexOf(w); if (i >= 2) { cur += i * 10; return; }
      if (w === 'hundred') { cur *= 100; return; }
      if (w === 'thousand') { tot += cur * 1000; cur = 0; return; }
      ok = false;
    });
    return ok ? tot + cur : NaN;
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function dig(n) { return { h: Math.floor(n / 100), t: Math.floor(n / 10) % 10, o: n % 10 }; }
  function val(h, t, o) { return h * 100 + t * 10 + o; }
  var PV = { h: 100, t: 10, o: 1 }, PN = { h: 'hundreds', t: 'tens', o: 'ones' }, PS = { h: 'hundred', t: 'ten', o: 'one' };
  function partsOf(n) { var d = dig(n), l = []; if (d.h) l.push(d.h * 100); if (d.t) l.push(d.t * 10); if (d.o) l.push(d.o); return l; }
  function exp(n) { return partsOf(n).join(' + '); }
  function joined(n) { return partsOf(n).join(''); }                 // 300 + 40 + 5 -> "30045"
  function dropped(n) { return String(n).replace(/0/g, ''); }         // 407 -> "47"
  function swapTO(n) { var d = dig(n); return val(d.h, d.o, d.t); }   // 507 -> 570
  function revd(n) { return +String(n).split('').reverse().join(''); } // 345 -> 543 (read from the right)
  function spoke(n) { var d = dig(n), r = d.t * 10 + d.o; return Number(String(d.h * 100) + (r ? String(r) : '')); } // three hundred six -> 3006
  function isPerm(n, v) { var a = String(n), b = String(v); return v !== n && a.length === b.length && a.split('').sort().join('') === b.split('').sort().join(''); }
  function near(a, b) { var x = Math.abs(a - b); return x === 1 || x === 10 || x === 100; }
  function distinct(n) { var s = String(n); return s.length === new Set(s.split('')).size; }
  function sum(s) { return String(s).split('+').reduce(function (a, x) { return a + Number(x.trim()); }, 0); }
  var AD = '٠١٢٣٤٥٦٧٨٩';
  function ar(n) { return String(n).replace(/\d/g, function (x) { return AD[+x]; }); }
  function unar(s) { var out = ''; String(s).split('').forEach(function (c) { var i = AD.indexOf(c); if (i >= 0) out += i; }); return out ? +out : NaN; }
  // spoken form: numbers as words, signs as words ("300 + ? + 5" -> "three hundred plus what plus five")
  function sp(c) { return c.replace(/\?/g, 'what').replace(/\+/g, ' plus ').replace(/=/g, ' equals ').replace(/\d+/g, function (m) { return words(+m); }).replace(/ {2,}/g, ' ').replace(/ ([.,?!])/g, '$1'); }
  function digitsSaid(n) { return String(n).split('').map(function (x) { return NUM[+x]; }).join(', '); }
  function lev(score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; }
  function cnt(k, p) { return k + ' ' + (k === 1 ? PS[p] : PN[p]); }
  function andList(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function unus(h, t, o) { var a = []; if (h) a.push(cnt(h, 'h')); a.push(cnt(t, 't')); if (o) a.push(cnt(o, 'o')); return a.join(', '); }
  var NAMES = ['Lina', 'Mateo', 'Reem', 'Arjun', 'Yousef', 'Mei', 'Kofi', 'Sara', 'Hana', 'Omar', 'Priya', 'Diego', 'Aisha', 'Tomás', 'Zainab', 'Leo', 'Noura', 'Daniel', 'Amara', 'Faisal'];
  // a three-digit number: zp = chance of one zero (tens or ones); teen: tens digit 1; dist: all digits different
  function num3(R, zp, o) {
    o = o || {};
    for (var g = 0; g < 200; g++) {
      var h = ri(1, 9, R), t = o.teen ? 1 : ri(1, 9, R), on = ri(1, 9, R);
      if (R() < zp) { if (!o.teen && R() < 0.55) t = 0; else on = 0; }
      var n = val(h, t, on);
      if (o.dist && !distinct(n)) continue;
      return n;
    }
    return 352;
  }
  // pick a question whose key is not among the recent ones
  function fresh(gen, R, recent) { for (var g = 0; g < 80; g++) { var q = gen(R); if (q && recent.indexOf(q.key) < 0) return q; } return gen(R); }
  // check/detect/tip: detect never tags the right answer, and every wrong answer gets a tag with a tip
  function finish(q, det, tips) {
    tips.slip = tips.slip || 'So close! Check each place again: hundreds, tens, then ones.';
    tips['count-error'] = tips['count-error'] || 'Take it one place at a time: hundreds, then tens, then ones.';
    q.check = function (v) { return v === q.ans; };
    q.detect = function (v) { if (v === q.ans) return null; var t = det(v); return t && tips[t] ? t : 'count-error'; };
    q.tip = function (tag) { return tips[tag] || tips['count-error']; };
    if (q.input !== 'choice' && !q.places) q.places = ['h', 't', 'o'];
    q.tools = []; return q;
  }
  function choiceQ(q, opts, R, keep) { // opts: [{t, ok, tag}]
    if (!keep) opts = shuffle(opts, R);
    q.input = 'choice'; q.choices = opts.map(function (o) { return String(o.t); }); q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true); q.opts = opts;
    return function (i) { return opts[i] && !opts[i].ok ? opts[i].tag : null; };
  }
  // up to k wrong options with distinct text that differ from the right one
  function wrongs(right, cands, k) { var out = [], seen = {}; seen[right] = 1; cands.forEach(function (c) { if (out.length < k && c && !seen[c.t]) { seen[c.t] = 1; out.push(c); } }); return out; }

  /* ---------- pictures (nodes built only when shown, so the checker runs without a DOM) ---------- */
  var PC = { h: '#B86E00', t: '#1F7A45', o: '#1D5FA0' };
  function div(html, css) { var d = document.createElement('div'); d.style.cssText = 'width:100%;text-align:center;' + (css || ''); d.innerHTML = html; return d; }
  function htmlFig(h, css) { return { node: function () { return div(h, css); } }; }
  function phone() { return window.innerWidth < 520; }
  // place-value cards on top of each other (300 / 40 / 5), lined up on the right and coloured by place
  function stackHtml(n, showAnswer, fs) {
    var d = dig(n), rows = [], cell = 'display:inline-block;width:0.72em;text-align:center';
    function c(col, ch) { return '<span style="' + cell + ';color:' + col + '">' + ch + '</span>'; }
    function blank() { return '<span style="' + cell + ';visibility:hidden">0</span>'; }
    if (d.h) rows.push(c(PC.h, d.h) + c(PC.h, 0) + c(PC.h, 0));
    if (d.t) rows.push(blank() + c(PC.t, d.t) + c(PC.t, 0));
    if (d.o) rows.push(blank() + blank() + c(PC.o, d.o));
    var ansRow = showAnswer ? String(n).split('').map(function (x, i) { return c([PC.h, PC.t, PC.o][i], x); }).join('') : '<span style="' + cell + ';width:2.16em;color:var(--accent-d)">?</span>';
    return '<div role="img" aria-label="Place value cards for ' + exp(n) + '" style="display:flex;justify-content:center"><div style="font-weight:900;font-size:' + fs + 'px;line-height:1.12;font-family:ui-monospace,Menlo,Consolas,monospace;background:var(--paper);border:2px solid var(--line);border-radius:16px;padding:6px 22px;text-align:right">' +
      rows.map(function (r) { return '<div>' + r + '</div>'; }).join('') + '<div style="border-top:4px solid var(--nav);margin-top:3px;padding-top:1px">' + ansRow + '</div></div></div>';
  }
  function stackFig(n, ans) { return { node: function () { return div(stackHtml(n, ans, phone() ? 32 : 44)); } }; }
  // a still picture of base-ten blocks (no numbers unless chart); blocks shrink on a phone so the card does not scroll
  function blocksFig(h, t, o, chart) {
    return { node: function () {
      var n = G23BT({ skin: 'blocks', still: true, readout: chart ? 'digits' : 'hidden', chart: !!chart, h: h, t: t, o: o }).node;
      if (phone()) n.style.setProperty('--c', h > 2 || t > 12 ? '4px' : '5px');
      return n;
    } };
  }
  function keyHtml() {
    var cells = ''; for (var i = 0; i < 10; i++) cells += '<div style="background:var(--paper);border:2px solid var(--line);border-radius:8px;line-height:1.1;padding:2px 0"><b lang="ar" style="display:block;font-size:22px">' + AD[i] + '</b><small style="font-size:15px;font-weight:800;color:var(--muted)">' + i + '</small></div>';
    return '<div role="img" aria-label="Key: Arabic digits above, our digits below" style="display:grid;grid-template-columns:repeat(10,1fr);gap:3px;max-width:440px;margin:0 auto">' + cells + '</div>';
  }
  function keyFig() { return htmlFig(keyHtml()); }
  function arNumFig(n) { return htmlFig('<p class="pv-words" style="margin:0 auto;max-width:300px"><span lang="ar" dir="ltr" style="font-size:54px;line-height:1">' + ar(n) + '</span></p>'); }
  // the Arabic digits with our digit under each, coloured by place (the worked answer)
  function matchFig(n) {
    var s = String(n), cols = s.split('').map(function (x, i) { var p = ['h', 't', 'o'][i]; return '<div style="text-align:center;color:' + PC[p] + '"><b lang="ar" style="display:block;font-size:44px;line-height:1.1">' + AD[+x] + '</b><b style="display:block;font-size:34px">' + x + '</b><small style="color:var(--muted);font-weight:800">' + PN[p] + '</small></div>'; }).join('');
    return htmlFig('<div role="img" aria-label="' + ar(n) + ' is ' + n + '" style="display:inline-flex;gap:18px;background:var(--paper);border:2px solid var(--line);border-radius:16px;padding:6px 20px">' + cols + '</div>');
  }
  // a building number sign, as on Riyadh streets: Arabic above, English below
  function signFig(arabic, english) {
    return htmlFig('<div role="img" aria-label="A building sign" style="display:flex;justify-content:center"><div style="background:#1F5F8B;color:#fff;border:5px solid #fff;outline:3px solid #1F5F8B;border-radius:14px;padding:10px 30px;text-align:center;min-width:220px">' +
      '<div lang="ar" dir="rtl" style="font-size:40px;font-weight:900">' + arabic + '</div><div style="font-size:26px;font-weight:900;letter-spacing:1px">' + english + '</div></div></div>');
  }
  // one number, four names
  function namesFig(n) {
    var box = 'background:var(--paper);border:2px solid var(--line);border-radius:14px;padding:4px 10px;text-align:center;font-weight:900';
    function cell(lab, v, fs, ar) { return '<div style="' + box + '"><small style="display:block;color:var(--muted);font-weight:700">' + lab + '</small><span' + (ar ? ' lang="ar"' : '') + ' style="font-size:' + fs + 'px">' + v + '</span></div>'; }
    return { node: function () { var k = phone() ? 0.7 : 1; return div('<div role="img" aria-label="' + n + ' written four ways" style="display:grid;grid-template-columns:1fr 1fr;gap:' + 8 * k + 'px;max-width:520px;margin:0 auto">' +
      cell('Digits', n, 34 * k) + cell('Arabic digits', ar(n), 34 * k, true) + cell('Expanded', exp(n), 24 * k) + cell('Words', words(n), 19 * k) + '</div>'); } };
  }
  function bigFig(h) { return htmlFig('<p class="pv-words" style="margin:0">' + h + '</p>'); }
  function both(a, b) { if (!a) return b; if (!b) return a; return { node: function () { var d = div('', 'display:grid;gap:8px;justify-items:center'); d.appendChild(a.node()); d.appendChild(b.node()); return d; } }; }
  function revealFig(f, label) {
    return { node: function () {
      var box = div(''), b = document.createElement('button'); b.type = 'button'; b.className = 'g23-toolbtn pvf-reveal'; b.textContent = '👀 ' + label;
      b.onclick = function () { b.remove(); box.appendChild(f.node()); }; box.appendChild(b); return box;
    } };
  }
  // the model by level: shown (1), behind a button (2), gone (3 and 4); base is a picture the question always needs
  function model(q, f, label, base) {
    q.model = q.lv === 1 ? 'shown' : q.lv === 2 ? 'reveal' : 'none';
    var fig = q.lv === 1 ? both(base, f) : q.lv === 2 ? both(base, revealFig(f, label)) : base || null;
    if (fig) q.fig = fig;
  }
  function auditModel(q) {
    var want = { 1: 'shown', 2: 'reveal', 3: 'none' }[q.lv];
    if (want && q.model !== want) return 'model ' + q.model + ' at level ' + q.lv;
    if (q.lv === 4 && q.model !== 'none' && q.model !== 'context') return 'gold model ' + q.model;
    if (q.lv === 1 && !q.fig) return 'level 1 has no model';
    if (!q.explain || !q.explain.fig) return 'no model after a miss';
    if (q.level !== q.lv && q.level != null && !q.mixed) return 'level ' + q.level + ' vs ' + q.lv;
    return '';
  }

  /* ---------- tips (the lesson's tags, written to the child) ---------- */
  function baseTips(n) {
    var d = dig(n), zp = d.t === 0 ? 'tens' : 'ones';
    return {
      'expand-join': 'The parts sit on top of each other, not side by side. ' + exp(n) + ' makes ' + n + ', with only ' + String(n).length + ' digits.',
      'zero-write': 'Write the hundreds, then put the rest on top of their zeros. ' + cap(words(n)) + ' has 3 digits: ' + n + '.',
      'zero-drop': 'There are no ' + zp + ', so a 0 holds the ' + zp + ' place: ' + n + '.',
      'zero-term': 'Zero adds nothing, so expanded form can leave out + 0. The 0 still stays in the number.',
      'place-mix': 'Hundreds go on the left, then tens, then ones. ' + n + ' is ' + andList([cnt(d.h, 'h'), cnt(d.t, 't'), cnt(d.o, 'o')]) + '.',
      'slip': 'So close! Check each place again: ' + n + ' is the answer.',
      'count-error': 'Take it one place at a time: ' + andList([cnt(d.h, 'h'), cnt(d.t, 't'), cnt(d.o, 'o')]) + ' make ' + n + '.'
    };
  }
  function merge(a, b) { for (var k in b) a[k] = b[k]; return a; }
  function zeroNote(n) { var d = dig(n); return d.t === 0 ? 'There are no tens, so a 0 holds the tens place.' : d.o === 0 ? 'There are no ones, so a 0 holds the ones place.' : ''; }

  /* ---------- whiteboard sketch: 600 x 340 ---------- */
  function T(x, y, s, cls, fill) { var o = { t: 'text', x: x, y: y, 'text-anchor': 'middle', cls: cls || 'lab', txt: String(s) }; if (fill) o.style = 'fill:' + fill; return o; }
  function title(s, y) { return T(300, y || 46, s, String(s).length <= 14 ? 'big' : 'lab'); }
  // cards: digit columns on the right-hand side of the stack
  var SX = { h: 240, t: 290, o: 340 };
  function rowY(r) { return 116 + r * 54; }
  function cardInk(part, r) {
    var s = String(part), pl = ['h', 't', 'o'].slice(3 - s.length), y = rowY(r), col = PC[pl[0]], x0 = SX[pl[0]] - 26;
    var ink = [{ t: 'rect', x: x0, y: y - 42, width: SX.o + 26 - x0, height: 52, rx: 8, cls: 'ring', style: 'stroke:' + col + ';stroke-width:2.5' }];
    s.split('').forEach(function (ch, i) { ink.push(T(SX[pl[i]], y, ch, 'big', col)); });
    return ink;
  }
  function answerInk(n, rows) {
    var ly = rowY(rows - 1) + 22, ink = [{ t: 'line', x1: 204, y1: ly, x2: 376, y2: ly, cls: 'axis' }];
    String(n).split('').forEach(function (ch, i) { var p = ['h', 't', 'o'][i]; ink.push(T(SX[p], ly + 50, ch, 'big', PC[p])); });
    return ink;
  }
  // blocks: hundreds left (squares), tens middle (sticks), ones right (dots)
  var CX = { h: 107, t: 313, o: 504 }, LY = 278, FY = 330;
  function heads() { return [T(CX.h, 74, 'hundreds', 'tick'), T(CX.t, 74, 'tens', 'tick'), T(CX.o, 74, 'ones', 'tick')]; }
  function hunXY(i) { return { x: 24 + (i % 3) * 58, y: 86 + Math.floor(i / 3) * 56 }; }
  function flat(i, isNew) {
    var p = hunXY(i), x = p.x, y = p.y, d = 'M' + x + ' ' + y + ' L' + (x + 50) + ' ' + y + ' L' + (x + 50) + ' ' + (y + 50) + ' L' + x + ' ' + (y + 50) + ' Z';
    for (var k = 10; k < 50; k += 10) d += ' M' + (x + k) + ' ' + y + ' L' + (x + k) + ' ' + (y + 50) + ' M' + x + ' ' + (y + k) + ' L' + (x + 50) + ' ' + (y + k);
    return { t: 'path', d: d, cls: isNew ? 'ring' : 'flat', style: 'stroke-width:2.5' };
  }
  function flatX(i) { var p = hunXY(i); return { t: 'line', x1: p.x - 4, y1: p.y + 54, x2: p.x + 54, y2: p.y - 4, cls: 'cross' }; }
  function tenXY(i) { return { x: 236 + (i % 10) * 17, y: 92 + Math.floor(i / 10) * 58 }; }
  function stick(i) { var p = tenXY(i); return { t: 'line', x1: p.x, y1: p.y, x2: p.x, y2: p.y + 48, cls: 'ten' }; }
  function stickX(i) { var p = tenXY(i); return { t: 'line', x1: p.x - 8, y1: p.y + 44, x2: p.x + 8, y2: p.y + 4, cls: 'cross' }; }
  function ringRow(r) { return { t: 'rect', x: 224, y: 86 + r * 58, width: 177, height: 60, rx: 10, cls: 'ring' }; }
  function oneXY(i) { return { x: 452 + (i % 5) * 26, y: 104 + Math.floor(i / 5) * 26 }; }
  function dot(i, isNew) { var p = oneXY(i); return { t: 'circle', cx: p.x, cy: p.y, r: 9, cls: 'one' + (isNew ? ' new' : '') }; }
  function dotX(i) { var p = oneXY(i); return { t: 'line', x1: p.x - 10, y1: p.y + 10, x2: p.x + 10, y2: p.y - 10, cls: 'cross' }; }
  function ringDots(r0) { return { t: 'rect', x: 438, y: 90 + r0 * 26, width: 132, height: 54, rx: 12, cls: 'ring' }; }
  function range(a, b, f) { var out = []; for (var i = a; i < b; i++) out.push(f(i)); return out; }
  function hunInk(h) { return range(0, h, function (i) { return flat(i); }); }
  function dotInk(o) { return range(0, o, function (i) { return dot(i); }); }
  function allInk(h, t, o) { return heads().concat(hunInk(h), range(0, t, stick), dotInk(o)); }
  // every shape stays inside the 600 x 340 board (text width estimated)
  function boardAudit(B) {
    if (!B || B.steps.length < 3 || B.steps.length > 6) return (B ? B.steps.length : 0) + ' steps';
    var size = { big: 46, lab: 28, small: 22, tick: 20 };
    for (var s = 0; s < B.steps.length; s++) for (var k = 0; k < B.steps[s].ink.length; k++) {
      var sh = B.steps[s].ink[k], bad = false;
      if (sh.t === 'rect') bad = sh.x < 0 || sh.y < 0 || sh.x + sh.width > 600 || sh.y + sh.height > 340;
      else if (sh.t === 'line') bad = [sh.x1, sh.x2].some(function (x) { return x < 0 || x > 600; }) || [sh.y1, sh.y2].some(function (y) { return y < 0 || y > 340; });
      else if (sh.t === 'circle') bad = sh.cx - sh.r < 0 || sh.cx + sh.r > 600 || sh.cy - sh.r < 0 || sh.cy + sh.r > 340;
      else if (sh.t === 'path') { var nums = (sh.d.match(/-?\d+(\.\d+)?/g) || []).map(Number); for (var j = 0; j + 1 < nums.length; j += 2) if (nums[j] < 0 || nums[j] > 600 || nums[j + 1] < 0 || nums[j + 1] > 340) bad = true; }
      else if (sh.t === 'text') { var fs = size[(sh.cls || 'lab').split(' ')[0]] || 30, w = String(sh.txt).length * fs * 0.5; bad = sh.x - w / 2 < 0 || sh.x + w / 2 > 600 || sh.y - fs * 0.75 < 0 || sh.y > 340; }
      if (bad) return 'shape outside the board: ' + JSON.stringify(sh);
    }
    if (B.steps.some(function (st) { return /—/.test(st.say); })) return 'em dash in a step';
    return '';
  }
  // a different example of the same family and level
  function other(make, q, R, lv, ok) { for (var g = 0; g < 80; g++) { var e = make(lv || q.lv, R); if (e.n !== q.n && (!ok || ok(e))) return e; } return make(lv || q.lv, R); }

  /* ================= EXPAND: expanded form -> number (300 + 40 + 5 = 345) ================= */
  function expandMake(lv, R) {
    var n = num3(R, [0, 0, 0.5, 0.6, 0.5][lv], { dist: lv <= 2 }), d = dig(n), parts = partsOf(n), order = parts.slice();
    if (lv === 4) { do { order = shuffle(parts, R); } while (order.join() === parts.join()); }
    var E = order.join(' + ');
    var q = { fam: 'expand', kind: lv <= 2 ? 'expand-choice' : lv === 3 ? 'expand-dial' : 'expand-jumbled', lv: lv, n: n, E: E, key: 'ex-' + E };
    q.text = (lv === 4 ? 'The parts are mixed up. ' : '') + 'What number is ' + E + '?';
    q.say = sp(q.text); q.eq = [E, '=', '?'];
    var tips = merge(baseTips(n), {
      'place-mix': lv === 4 ? 'Put each part in its own place, whatever order it comes in. Hundreds go on the left: ' + exp(n) + ' = ' + n + '.' : 'Each part has its own place: hundreds on the left, then tens, then ones. ' + exp(n) + ' = ' + n + '.',
      'count-error': 'Stack the parts like cards: ' + parts.join(', ') + '. Then read the number: ' + n + '.'
    });
    q.explain = { steps: [lv === 4 ? 'Put the parts in place order: ' + exp(n) + '.' : 'The parts are ' + andList(parts.map(String)) + '.', 'Stack them like cards: each part covers the zeros of the one above.'].concat(zeroNote(n) ? [zeroNote(n)] : [], ['So ' + E + ' = ' + n + '.']), fig: stackFig(n, true) };
    model(q, stackFig(n), 'Show the cards');
    if (lv <= 2) {
      var alt = /0/.test(String(n)) ? { t: dropped(n), tag: 'zero-drop' } : { t: String(swapTO(n)), tag: 'place-mix' };
      return finish(q, choiceQ(q, [{ t: String(n), ok: true }, { t: joined(n), tag: 'expand-join' }, alt], R), tips);
    }
    q.ans = n; q.places = ['th', 'h', 't', 'o'];
    var jo = order.join('');
    return finish(q, function (v) {
      if (String(v) === joined(n) || String(v) === jo) return 'expand-join';
      if (/0/.test(String(n)) && String(v) === dropped(n)) return 'zero-drop';
      if (isPerm(n, v)) return 'place-mix';
      return near(v, n) ? 'slip' : 'count-error';
    }, tips);
  }
  function expandAudit(q) {
    var ps = q.E.split(' + ').map(Number), s = ps.reduce(function (a, b) { return a + b; }, 0);
    if (s !== q.n) return 'parts do not make ' + q.n;
    if (ps.some(function (p) { return !/^[1-9]0*$/.test(String(p)); })) return 'a part is not a single place';
    if (new Set(ps.map(function (p) { return String(p).length; })).size !== ps.length) return 'two parts in one place';
    var a = q.input === 'choice' ? +q.choices[q.ans] : q.ans; if (a !== s) return 'answer ' + a;
    if (q.input === 'choice' && q.choices.some(function (c, i) { return i !== q.ans && +c === s; })) return 'two right choices';
    if ((q.lv <= 2) !== (q.input === 'choice')) return 'input at level ' + q.lv;
    if (q.lv === 1 && /0/.test(String(q.n))) return 'zero at level 1';
    if ((q.lv === 4) !== (q.E !== exp(q.n))) return 'jumbled order rule';
    return auditModel(q);
  }
  function expandBoard(q, R) {
    var e = other(expandMake, q, R, Math.min(q.lv, 3)), n = e.n, ps = partsOf(n), d = dig(n);
    var steps = [{ say: 'Let’s work out ' + exp(n) + '.', ink: [title(exp(n) + ' = ?')] }];
    ps.forEach(function (p, i) {
      steps.push({ say: i === 0 ? 'Write ' + p + ' on a card.' : 'Put ' + p + ' on top, lined up on the right. It covers ' + (String(p).length === 1 ? 'the last zero.' : 'the zeros of the tens and ones.'), ink: cardInk(p, i) });
    });
    steps.push({ say: (zeroNote(n) ? 'No card covers the ' + (d.t === 0 ? 'tens' : 'ones') + ', so a 0 stays there. ' : '') + 'Read down the columns: ' + n + '.', ink: answerInk(n, ps.length) });
    steps.push({ say: 'Writing the parts side by side gives ' + joined(n) + '. That is far too big: the parts sit on top of each other. So ' + exp(n) + ' = ' + n + '.', ink: [T(492, rowY(1), '✗ ' + joined(n), 'lab red'), T(300, FY, exp(n) + ' = ' + n, 'lab good')] });
    return { title: 'Stacking the parts', steps: steps };
  }

  /* ================= PARTS: number -> expanded form (345 = 300 + ? + 5) ================= */
  var CTX = [
    function (n) { return 'Room ' + n + ' is on the top floor at AISR.'; },
    function (n) { return 'Bus ' + n + ' stops on King Fahd Road in Riyadh.'; },
    function (n) { return 'A library book in Seoul has ' + n + ' pages.'; },
    function (n) { return 'A runner in Nairobi wears number ' + n + '.'; },
    function (n) { return 'A tower in Kuala Lumpur has ' + n + ' steps.'; },
    function (n) { return 'A date farm near Riyadh packed ' + n + ' boxes.'; }
  ];
  function partsMake(lv, R) {
    var n = num3(R, [0, 0, 0.5, 0.6, 0.6][lv], { dist: lv === 1 || lv === 4 }), d = dig(n), places = ['h', 't', 'o'].filter(function (p) { return d[p]; });
    var q = { fam: 'parts', lv: lv, n: n };
    q.explain = { steps: [n + ' is ' + andList([cnt(d.h, 'h'), cnt(d.t, 't'), cnt(d.o, 'o')]) + '.', 'Each digit is worth its place: ' + andList(places.map(function (p) { return d[p] + ' ' + PN[p] + ' = ' + d[p] * PV[p]; })) + '.'].concat(zeroNote(n) ? ['A zero adds nothing, so it needs no part.'] : [], ['So ' + n + ' = ' + exp(n) + '.']), fig: blocksFig(d.h, d.t, d.o, true) };
    var tips = baseTips(n);
    if (lv === 4) {
      var c = pick(CTX, R)(n); q.kind = 'parts-choice'; q.key = 'pa-c-' + n; q.model = 'context';
      q.text = c + ' Which is the expanded form of ' + n + '?'; q.say = 'Which is the expanded form of ' + words(n) + '?';
      var dp = { t: [d.h, d.t, d.o].join(' + '), tag: 'place-mix' }, cands = [dp];
      if (d.t === 0) cands.push({ t: d.h * 10 + ' + ' + d.o, tag: 'zero-drop' });
      else if (d.o === 0) cands.push({ t: d.h * 10 + ' + ' + d.t, tag: 'zero-drop' });
      cands.push({ t: exp(swapTO(n)), tag: 'place-mix' });
      if (d.t && d.o) cands.push({ t: d.h * 10 + ' + ' + d.t * 10 + ' + ' + d.o, tag: 'place-mix' });
      tips['place-mix'] = 'Each digit is worth its place. In ' + n + ', the ' + d.h + ' is worth ' + d.h * 100 + (d.t ? ' and the ' + d.t + ' is worth ' + d.t * 10 : '') + '. So ' + n + ' = ' + exp(n) + '.';
      return finish(q, choiceQ(q, [{ t: exp(n), ok: true }].concat(wrongs(exp(n), cands, 2)), R), tips);
    }
    var p = pick(places, R), V = d[p] * PV[p], shown = places.map(function (x) { return x === p ? '?' : String(d[x] * PV[x]); });
    q.kind = 'parts-missing'; q.place = p; q.shown = shown.join(' + '); q.ans = V; q.key = 'pa-' + n + '-' + p;
    q.text = 'Find the missing part: ' + n + ' = ' + q.shown + '.'; q.say = sp('Find the missing part: ' + n + ' = ' + q.shown + '.');
    q.eq = [String(n), '='].concat([].concat.apply([], shown.map(function (s, i) { return i ? ['+', s] : [s]; })));
    model(q, blocksFig(d.h, d.t, d.o), 'Show the blocks');
    tips['place-mix'] = p === 'o' ? 'The ones digit of ' + n + ' is ' + d.o + ', so the ones part is ' + d.o + '.' : 'The ' + d[p] + ' in ' + n + ' is in the ' + PN[p] + ' place, so it is worth ' + V + '.';
    tips['count-error'] = n + ' is ' + andList([cnt(d.h, 'h'), cnt(d.t, 't'), cnt(d.o, 'o')]) + '. The missing part is the ' + PN[p] + ': ' + V + '.';
    return finish(q, function (v) {
      if (v === n) return 'count-error';
      if (p !== 'o' && v === d[p]) return 'place-mix';
      if (v === V * 10 || (V >= 10 && v === V / 10)) return 'place-mix';
      if (places.some(function (x) { return x !== p && (v === d[x] * PV[x] || v === d[x]); })) return 'place-mix';
      return near(v, V) ? 'slip' : 'count-error';
    }, tips);
  }
  function partsAudit(q) {
    var d = dig(q.n);
    if (q.kind === 'parts-choice') {
      if (q.choices[q.ans] !== exp(q.n)) return 'right choice ' + q.choices[q.ans];
      if (q.choices.some(function (c, i) { return i !== q.ans && sum(c) === q.n; })) return 'a wrong choice makes ' + q.n;
      if (q.lv !== 4) return 'choice only in gold';
    } else {
      var filled = q.shown.replace('?', String(q.ans)).split(' + ').map(Number);
      if (filled.reduce(function (a, b) { return a + b; }, 0) !== q.n) return 'filled-in parts do not make ' + q.n;
      if (q.ans !== d[q.place] * PV[q.place] || !q.ans) return 'missing part';
      if (q.lv === 1 && !distinct(q.n)) return 'level 1 digits';
      if (q.lv === 4) return 'gold is the choice';
    }
    return auditModel(q);
  }
  function partsBoard(q, R) {
    var e = other(partsMake, q, R, Math.min(q.lv, 3)), n = e.n, d = dig(n), lab = function (p) { return d[p] ? T(CX[p], LY, d[p] * PV[p], 'lab good') : T(CX[p], LY, 'no ' + PN[p], 'tick'); };
    var dp = [d.h, d.t, d.o].join(' + ');
    return { title: 'Expanded form', steps: [
      { say: 'Let’s write ' + n + ' in expanded form.', ink: [title(n + ' = ?')] },
      { say: 'Draw ' + cnt(d.h, 'h') + ': that is ' + d.h * 100 + '.', ink: heads().concat(hunInk(d.h), [lab('h')]) },
      { say: d.t ? 'Draw ' + cnt(d.t, 't') + ': that is ' + d.t * 10 + '.' : 'There are no tens, so there is no tens part.', ink: range(0, d.t, stick).concat([lab('t')]) },
      { say: d.o ? 'Draw ' + cnt(d.o, 'o') + ': that is ' + d.o + '.' : 'There are no ones, so there is no ones part.', ink: dotInk(d.o).concat([lab('o')]) },
      { say: 'So ' + n + ' = ' + exp(n) + '. Not ' + dp + ': each digit is worth its place.', ink: [T(300, 306, '✗ ' + dp, 'small red'), T(300, FY + 2, n + ' = ' + exp(n), 'lab good')] }] };
  }

  /* ================= WRITE: number words -> digits (three hundred six = 306), on four dials ================= */
  var WCTX = [
    function (w) { return 'Amina reads page ' + w + ' of a library book in Seoul.'; },
    function (w) { return 'A date farm near Riyadh packed ' + w + ' boxes of dates.'; },
    function (w) { return 'The AISR sports hall has ' + w + ' seats.'; },
    function (w) { return 'A market stall in Nairobi sold ' + w + ' mangoes.'; },
    function (w) { return 'Bus ' + w + ' goes to a Riyadh Metro station.'; }
  ];
  function partsWords(n) { var d = dig(n), r = n % 100; return '“' + NUM[d.h] + ' hundred” is ' + d.h * 100 + (r ? ' and “' + words(r) + '” is ' + r : '') + '.'; }
  function writeMake(lv, R) {
    var teen = lv >= 3 && R() < 0.25, n = num3(R, [0, 0, 0.5, 0.55, 0.45][lv], { teen: teen, dist: lv === 1 });
    if (lv >= 3 && R() < 0.08) n = ri(1, 9, R) * 100;
    var w = words(n), d = dig(n), r = n % 100;
    var q = { fam: 'write', kind: lv === 4 ? 'write-context' : 'write-words', lv: lv, n: n, w: w, ans: n, key: 'wr-' + n, places: ['th', 'h', 't', 'o'] };
    if (lv === 4) { var c = pick(WCTX, R)(w); q.text = c + ' Write the number with digits.'; q.model = 'context'; }
    else q.text = 'Write ' + w + ' with digits.';
    q.say = q.text;
    var tips = merge(baseTips(n), {
      'zero-write': 'Write the hundreds, then put the rest on top of their zeros. ' + cap(w) + ' is less than 1,000, so it has 3 digits: ' + n + '.',
      'expand-join': 'The parts sit on top of each other, not side by side. ' + cap(w) + ' has 3 digits: ' + n + '.',
      'zero-drop': 'There are no ' + (d.t === 0 ? 'tens' : 'ones') + ' in ' + w + ', so a 0 holds that place: ' + n + '.',
      'place-mix': d.t === 1 && d.o ? '“' + words(r) + '” is 1 ten and ' + cnt(d.o, 'o') + '. So ' + w + ' is ' + n + '.' : 'Hundreds first, then tens, then ones. ' + cap(w) + ' is ' + andList([cnt(d.h, 'h'), cnt(d.t, 't'), cnt(d.o, 'o')]) + ': ' + n + '.',
      'count-error': 'Say it in parts. ' + partsWords(n) + ' Together they make ' + n + '.'
    });
    q.explain = { steps: ['Say it in parts: ' + partsWords(n)].concat(r ? ['Put ' + r + ' on top of the zeros of ' + d.h * 100 + '.'] : ['There are no tens and no ones, so both places show 0.'], zeroNote(n) && r ? [zeroNote(n)] : [], ['So ' + w + ' is ' + n + '.']), fig: stackFig(n, true) };
    if (lv < 4) model(q, stackFig(n), 'Show the cards');
    return finish(q, function (v) {
      if (v === spoke(n) && v !== n) return 'zero-write';
      if (String(v) === joined(n)) return 'expand-join';
      if (/0/.test(String(n)) && String(v) === dropped(n)) return 'zero-drop';
      if (isPerm(n, v)) return 'place-mix';
      return near(v, n) ? 'slip' : 'count-error';
    }, tips);
  }
  function writeAudit(q) {
    var w = q.lv === 4 ? q.w : q.text.replace(/^Write | with digits\.$/g, '');
    if (unwords(w) !== q.ans) return 'words ' + w + ' are not ' + q.ans;
    if (q.lv === 4 && q.text.indexOf(q.w) < 0) return 'context lost the words';
    if (q.lv === 1 && /0/.test(String(q.n))) return 'zero at level 1';
    return auditModel(q);
  }
  function writeBoard(q, R) {
    var e = other(writeMake, q, R, Math.min(q.lv, 3), function (x) { return x.n % 100 > 0; }), n = e.n, d = dig(n), r = n % 100, w = words(n), bad = spoke(n);
    var ps = [d.h * 100, r];
    return { title: 'Words to digits', steps: [
      { say: 'Let’s write ' + w + ' with digits.', ink: [title(w)] },
      { say: 'Hear the parts. ' + partsWords(n), ink: cardInk(ps[0], 0).concat(cardInk(ps[1], 1)) },
      { say: 'Put ' + r + ' on top of the zeros of ' + ps[0] + '. ' + (zeroNote(n) ? zeroNote(n) + ' ' : '') + 'Read down: ' + n + '.', ink: answerInk(n, 2) },
      { say: 'Writing each part as it sounds gives ' + bad + '. That has too many digits: ' + w + ' is less than 1,000. So it is ' + n + '.', ink: [T(492, rowY(0) + 10, '✗ ' + bad, 'lab red'), T(300, FY, w + ' = ' + n, 'lab good')] }] };
  }

  /* ================= NAME: digits -> number words (choose) ================= */
  function nameMake(lv, R) {
    var teen = lv >= 3 && R() < 0.35, n = num3(R, [0, 0, 0.5, 0.4, 0.45][lv], { teen: teen, dist: true }), d = dig(n), w = words(n);
    var q = { fam: 'name', kind: 'name-' + (lv === 4 ? 'context' : 'words'), lv: lv, n: n, key: 'nm-' + n };
    q.text = (lv === 4 ? pick(CTX, R)(n) + ' ' : '') + 'Which words name ' + n + '?';
    q.say = 'Which words name the number with the digits ' + digitsSaid(n) + '?';
    var cands = /0/.test(String(n)) ? [{ n: +dropped(n), tag: 'zero-drop' }, { n: swapTO(n), tag: 'place-mix' }, { n: revd(n), tag: 'place-mix' }]
      : d.t === 1 ? [{ n: val(d.h, d.o, d.t), tag: 'place-mix' }, { n: val(d.h, d.o, 0), tag: 'place-mix' }]
      : [{ n: swapTO(n), tag: 'place-mix' }, { n: val(d.t, d.h, d.o), tag: 'place-mix' }, { n: revd(n), tag: 'place-mix' }];
    cands = cands.filter(function (c) { return c.n !== n && c.n > 0; }).map(function (c) { return { t: words(c.n), tag: c.tag }; });
    var tips = merge(baseTips(n), {
      'zero-drop': 'The 0 in ' + n + ' holds the ' + (d.t === 0 ? 'tens' : 'ones') + ' place. There are still ' + d.h + ' hundreds: ' + w + '.',
      'place-mix': d.t === 1 ? 'The 1 is in the tens place, so ' + (d.o ? '1' + d.o + ' is “' + words(10 + d.o) + '”' : '10 is “ten”') + '. ' + n + ' is ' + w + '.' : 'Read the places from the left: ' + andList([cnt(d.h, 'h'), cnt(d.t, 't'), cnt(d.o, 'o')]) + '. ' + n + ' is ' + w + '.'
    });
    q.explain = { steps: [n + ' has ' + andList([cnt(d.h, 'h'), cnt(d.t, 't'), cnt(d.o, 'o')]) + '.', 'Say the hundreds: ' + NUM[d.h] + ' hundred. Then the rest: ' + (n % 100 ? words(n % 100) : 'nothing more') + '.', 'So ' + n + ' is ' + w + '.'], fig: blocksFig(d.h, d.t, d.o, true) };
    if (lv < 4) model(q, blocksFig(d.h, d.t, d.o), 'Show the blocks'); else q.model = 'context';
    return finish(q, choiceQ(q, [{ t: w, ok: true }].concat(wrongs(w, cands, 2)), R), tips);
  }
  function nameAudit(q) {
    if (unwords(q.choices[q.ans]) !== q.n) return 'right words ' + q.choices[q.ans];
    if (q.choices.some(function (c, i) { return i !== q.ans && unwords(c) === q.n; })) return 'two right choices';
    if (q.choices.some(function (c) { return isNaN(unwords(c)); })) return 'not number words';
    if (q.lv <= 2 && /0/.test(String(q.n)) && q.lv === 1) return 'zero at level 1';
    if (q.lv === 1 && !distinct(q.n)) return 'level 1 digits';
    return auditModel(q);
  }
  function nameBoard(q, R) {
    var e = other(nameMake, q, R, Math.min(q.lv, 3)), n = e.n, d = dig(n), w = words(n);
    var bad = /0/.test(String(n)) ? words(+dropped(n)) : words(swapTO(n));
    return { title: 'Digits to words', steps: [
      { say: 'Which words name ' + n + '? Let’s draw it.', ink: [title(String(n))] },
      { say: 'The first digit: ' + cnt(d.h, 'h') + '.', ink: heads().concat(hunInk(d.h), [T(CX.h, LY, cnt(d.h, 'h'))]) },
      { say: d.t ? 'Next: ' + cnt(d.t, 't') + '.' : 'The middle digit is 0: no tens.', ink: range(0, d.t, stick).concat([T(CX.t, LY, cnt(d.t, 't'), d.t ? 'lab' : 'lab red')]) },
      { say: d.o ? 'Last: ' + cnt(d.o, 'o') + '.' : 'The last digit is 0: no ones.', ink: dotInk(d.o).concat([T(CX.o, LY, cnt(d.o, 'o'), d.o ? 'lab' : 'lab red')]) },
      { say: 'Say the hundreds, then the rest: ' + w + '. Not ' + bad + ', which is a different number.', ink: [T(300, 306, '✗ ' + bad, 'small red'), T(300, FY + 2, n + ' = ' + w, 'lab good')] }] };
  }

  /* ================= ARABIC: Eastern Arabic digits, the same places (٣٠٦ = 306) ================= */
  function arabicMake(lv, R) {
    var n = num3(R, [0, 0, 0.5, 0.55, 0.5][lv], { dist: lv <= 2 }), d = dig(n), A = ar(n);
    var form = lv <= 2 ? 'read' : lv === 3 ? (R() < 0.5 ? 'read' : 'pick') : (R() < 0.5 ? 'sign' : 'pickw');
    var q = { fam: 'arabic', kind: 'arabic-' + form, lv: lv, n: n, A: A, key: 'ar-' + form + '-' + n };
    var pairs = A.split('').map(function (c) { return c + ' is ' + AD.indexOf(c); }).join(', ');
    var tips = merge(baseTips(n), {
      'place-mix': 'Arabic digits are read from the left, just like ours: hundreds first. ' + A + ' is ' + n + '.',
      'zero-drop': '٠ is zero. It holds the ' + (d.t === 0 ? 'tens' : 'ones') + ' place, so ' + A + ' is ' + n + '.',
      'zero-write': 'A number in the hundreds has 3 digits. ' + n + ' is ' + A + '.',
      'count-error': 'Match each digit with the key: ' + pairs + '.',
      'slip': 'So close! Check each digit with the key: ' + pairs + '.'
    });
    q.explain = { steps: ['Match each Arabic digit with ours: ' + pairs + '.', 'Arabic digits use the same places, read from the left: hundreds, tens, ones.', 'So ' + A + ' is ' + n + '.'], fig: matchFig(n) };
    if (form === 'read' || form === 'sign') {
      q.ans = n;
      if (form === 'read') { q.text = 'What number do the Arabic digits ' + A + ' show?'; q.say = 'What number do these Arabic digits show?'; model(q, keyFig(), 'Show the key', arNumFig(n)); }
      else { q.text = 'A building sign in Riyadh. What is the building number?'; q.say = q.text; q.model = 'context'; q.fig = signFig('مبنى ' + A, 'Building ?'); }
      return finish(q, function (v) {
        if (v === revd(n) && v !== n) return 'place-mix';
        if (/0/.test(String(n)) && String(v) === dropped(n)) return 'zero-drop';
        if (isPerm(n, v)) return 'place-mix';
        return near(v, n) ? 'slip' : 'count-error';
      }, tips);
    }
    if (form === 'pick') { q.text = 'Which shows ' + n + ' in Arabic digits?'; q.say = 'Which shows ' + words(n) + ' in Arabic digits?'; q.model = 'none'; }
    else { var who = pick(NAMES, R); q.text = who + ' lives in Building ' + words(n) + ' in Riyadh. Which Arabic digits go on the sign?'; q.say = q.text; q.model = 'context'; }
    var cands = /0/.test(String(n)) ? [{ t: ar(+dropped(n)), tag: 'zero-drop' }, { t: ar(spoke(n)), tag: 'zero-write' }, { t: ar(revd(n)), tag: 'place-mix' }] : [{ t: ar(revd(n)), tag: 'place-mix' }, { t: ar(swapTO(n)), tag: 'place-mix' }, { t: ar(spoke(n)), tag: 'zero-write' }];
    var det = choiceQ(q, [{ t: A, ok: true }].concat(wrongs(A, cands.filter(function (c) { return c.t !== A; }), 2)), R);
    q.choicesHtml = q.choices.map(function (c) { return '<span lang="ar" dir="ltr" style="font-size:32px;line-height:1">' + c + '</span>'; });
    return finish(q, det, tips);
  }
  function arabicAudit(q) {
    if (q.input === 'choice') {
      if (unar(q.choices[q.ans]) !== q.n) return 'right Arabic choice';
      if (q.choices.some(function (c, i) { return i !== q.ans && unar(c) === q.n; })) return 'two right choices';
      if (q.lv < 3) return 'choices before level 3';
    } else if (unar(q.A) !== q.ans || q.ans !== q.n) return 'Arabic reading';
    if (q.lv === 1 && /0/.test(String(q.n))) return 'zero at level 1';
    if (q.kind === 'arabic-read' && q.lv <= 2 && !q.fig) return 'no number shown';
    return auditModel(q);
  }
  function arabicBoard(q, R) {
    var e = other(arabicMake, q, R, Math.min(q.lv, 3)), n = e.n, s = String(n), X = [220, 300, 380], back = revd(n);
    var key = []; for (var i = 0; i < 10; i++) { key.push(T(57 + i * 54, 78, AD[i], 'lab')); key.push(T(57 + i * 54, 106, i, 'small')); }
    return { title: 'Arabic digits', steps: [
      { say: 'Here is the key: Arabic digits on top, our digits below.', ink: key },
      { say: 'Here is a number in Arabic digits. Read it from the left, like our numbers: hundreds, tens, ones.', ink: s.split('').map(function (c, i) { return T(X[i], 186, AD[+c], 'big', PC[['h', 't', 'o'][i]]); }).concat(['h', 't', 'o'].map(function (p, i) { return T(X[i], 216, PN[p], 'tick'); })) },
      { say: 'Match each digit with the key: ' + s.split('').map(function (c) { return AD[+c] + ' is ' + c; }).join(', ') + '.', ink: s.split('').map(function (c, i) { return T(X[i], 266, c, 'big good'); }) },
      { say: 'So ' + ar(n) + ' is ' + n + '.' + (back !== n ? ' Reading from the right would give ' + back + ', a different number.' : ''), ink: (back !== n ? [T(510, 266, '✗ ' + back, 'small red')] : []).concat([T(300, FY, ar(n) + ' = ' + n, 'lab good')]) }] };
  }

  /* ================= ZERO: an empty place needs no part, but its 0 stays (400 + 7 = 407) ================= */
  function zeroMake(lv, R) {
    var who = pick(NAMES, R), h = ri(1, 9, R), x = ri(1, 9, R), tz = R() < (lv === 1 ? 0.75 : 0.6);
    var n = tz ? h * 100 + x : h * 100 + x * 10, a = h * 100, b = tz ? x : x * 10, ht = tz ? 0 : x, ho = tz ? x : 0, zp = tz ? 'tens' : 'ones';
    var q = { fam: 'zero', lv: lv, n: n, h: h, x: x, tz: tz, a: a, b: b };
    var tips = merge(baseTips(n), {
      'zero-term': 'We do not need + 0. Zero ' + zp + ' adds nothing, so ' + a + ' + ' + b + ' is enough. The 0 still stays in ' + n + '.',
      'zero-drop': 'Leaving out the 0 makes a much smaller number. There are no ' + zp + ', so a 0 holds that place: ' + n + '.',
      'place-mix': 'The ' + b + ' is ' + (tz ? 'ones, so it goes in the ones place' : 'tens, so it goes in the tens place') + '. ' + a + ' + ' + b + ' = ' + n + '.'
    });
    q.explain = { steps: [a + ' + ' + b + ' is ' + cnt(h, 'h') + ' and ' + (tz ? cnt(x, 'o') : cnt(x, 't')) + '.', 'There are no ' + zp + ', so the ' + zp + ' place shows 0: ' + n + '.', 'Expanded form can leave out + 0, but the 0 stays in the number.'], fig: blocksFig(h, ht, ho, true) };
    if (lv === 4) {
      q.kind = 'zero-true'; q.key = 'z4-' + n; q.model = 'context';
      q.text = who + ' saw ' + n + ' on a building sign in Riyadh. Which is true?'; q.say = who + ' saw ' + words(n) + ' on a building sign in Riyadh. Which is true?';
      var cands = [{ t: n + ' = ' + h * 10 + ' + ' + (tz ? x : x), tag: 'zero-drop' }, { t: n + ' = ' + a + ' + ' + (tz ? x * 10 : x), tag: 'place-mix' }, { t: dropped(n) + ' = ' + a + ' + ' + b, tag: 'zero-drop' }];
      return finish(q, choiceQ(q, [{ t: n + ' = ' + a + ' + ' + b, ok: true }].concat(wrongs('', shuffle(cands, R), 2)), R), tips);
    }
    var type = lv === 1 ? pick(['true', 'true', 'drop'], R) : pick(['true', 'drop', 'mix'], R);
    var claimed = type === 'true' ? n : type === 'drop' ? +dropped(n) : (tz ? a + x * 10 : a + x);
    q.kind = 'zero-judge'; q.claimed = claimed; q.key = 'z-' + a + '+' + b + '=' + claimed;
    q.text = who + ' says ' + a + ' + ' + b + ' = ' + claimed + '. Is that right?'; q.say = sp(q.text);
    q.eq = [a + ' + ' + b, '=', String(claimed)];
    model(q, blocksFig(h, ht, ho), 'Show the blocks');
    var ok = claimed === n, opts = [{ t: 'Yes, that is right', ok: ok, tag: ok ? null : (type === 'drop' ? 'zero-drop' : 'place-mix') }, { t: 'No, it needs + 0', tag: 'zero-term' }, { t: 'No, it makes ' + (ok ? dropped(n) : n), ok: !ok, tag: ok ? 'zero-drop' : null }];
    return finish(q, choiceQ(q, opts, R, true), tips);
  }
  function zeroAudit(q) {
    if (q.kind === 'zero-true') {
      var trues = q.choices.filter(function (c) { var s = c.split(' = '); return +s[0] === sum(s[1]); });
      if (trues.length !== 1 || trues[0] !== q.choices[q.ans]) return 'exactly one true equation';
      if (q.lv !== 4) return 'which-true only in gold';
    } else {
      var right = q.a + q.b === q.claimed;
      if (right !== (q.ans === 0)) return 'yes/no wrong for ' + q.text;
      if (!right && q.choices[q.ans] !== 'No, it makes ' + (q.a + q.b)) return 'correction wrong';
      if (q.choices.indexOf('No, it needs + 0') === q.ans) return '+ 0 marked right';
    }
    if (!/0/.test(String(q.n)) || q.n !== q.a + q.b) return 'number has no zero';
    return auditModel(q);
  }
  function zeroBoard(q, R) {
    var e = other(zeroMake, q, R, Math.min(q.lv, 3)), h = e.h, x = e.x, tz = e.tz, n = e.n, a = e.a, b = e.b, ep = tz ? 't' : 'o';
    var ring = tz ? { t: 'rect', x: 224, y: 84, width: 177, height: 170, rx: 14, cls: 'ring' } : { t: 'rect', x: 436, y: 84, width: 136, height: 170, rx: 14, cls: 'ring' };
    return { title: 'Where did the 0 go?', steps: [
      { say: 'What number is ' + a + ' + ' + b + '?', ink: [title(a + ' + ' + b)] },
      { say: 'Draw it: ' + cnt(h, 'h') + ' and ' + (tz ? cnt(x, 'o') : cnt(x, 't')) + '.', ink: allInk(h, tz ? 0 : x, tz ? x : 0) },
      { say: 'Look: there are no ' + PN[ep] + '. Expanded form needs no part for them, but the number still needs a 0 there.', ink: [ring, T(CX[ep], LY, '0 ' + PN[ep], 'lab red')] },
      { say: 'So ' + a + ' + ' + b + ' = ' + n + '. We do not need to write + 0.', ink: [T(CX.h, LY, cnt(h, 'h')), T(CX[tz ? 'o' : 't'], LY, cnt(x, tz ? 'o' : 't')), T(300, FY + 2, a + ' + ' + b + ' = ' + n, 'lab good')] },
      { say: 'Leaving out the 0 gives ' + dropped(n) + '. That is much less than ' + a + ', so it cannot be right.', ink: [T(300, 306, '✗ ' + dropped(n) + ' (no 0)', 'small red')] }] };
  }

  /* ================= UNUSUAL: numbers given in unusual ways (23 tens and 4 ones = 234; 14 tens = 1 hundred, 4 tens) ================= */
  var UCTX = function (h, t, o) { return 'A date farm near Riyadh packs dates in boxes of 10 and crates of 100. It has ' + andList((h ? [h + (h === 1 ? ' crate' : ' crates')] : []).concat([t + ' boxes'], o ? [o + ' loose ' + (o === 1 ? 'date' : 'dates')] : [])) + '. How many dates is that?'; };
  function unusualMake(lv, R) {
    var h, t, o, heavy = false, form = 'plain';
    if (lv === 1) { h = ri(0, 2, R); t = ri(10, 19, R); o = ri(0, 9, R); }
    else if (lv === 2) { h = ri(0, 4, R); t = ri(10, 19, R); o = ri(0, 9, R); }
    else if (R() < 0.25) { heavy = true; h = ri(1, 5, R); t = ri(1, 8, R); o = ri(10, 19, R); }
    else { h = ri(0, 5, R); t = ri(11, 39, R); o = ri(0, 9, R); }
    if (lv === 4) { form = R() < 0.5 ? 'order' : 'dates'; if (form === 'order' && !o) o = ri(1, 9, R); }
    var n = val(h, t, o), list = (h ? [cnt(h, 'h')] : []).concat([cnt(t, 't')], o ? [cnt(o, 'o')] : []);
    var q = { fam: 'unusual', kind: 'unusual-' + form + (heavy ? '-ones' : ''), lv: lv, h: h, t: t, o: o, heavy: heavy, n: n, ans: n, key: 'un-' + form + '-' + h + '.' + t + '.' + o };
    q.text = form === 'dates' ? UCTX(h, t, o) : 'What number is ' + andList(form === 'order' ? list.slice().reverse() : list) + '?';
    q.say = form === 'dates' ? q.text : sp(q.text);
    if (form === 'dates') q.model = 'context';
    var rest = [h * 100, o].filter(Boolean);
    var tips = merge(baseTips(n), {
      'tens-count': heavy ? o + ' ones is 1 ten and ' + cnt(o - 10, 'o') + '. Trade 10 ones for a ten: ' + n + '.' : t + ' tens is not ' + t + '. Each ten is worth 10, so ' + t + ' tens is ' + t * 10 + (rest.length ? '. Add ' + rest.join(' and ') : '') + ': ' + n + '.',
      'count-error': heavy ? 'Trade 10 ones for a ten first. Then read the hundreds, tens and ones: ' + n + '.' : 'Ten tens make a hundred. ' + t + ' tens is ' + t * 10 + ', so the number is ' + n + '.',
      'place-mix': 'Put each part in its own place: ' + [h * 100, t * 10, o].filter(Boolean).join(' + ') + ' = ' + n + '.'
    });
    q.explain = { steps: heavy ? [o + ' ones = 1 ten and ' + cnt(o - 10, 'o') + '.', 'Now there are ' + andList([cnt(h, 'h'), cnt(t + 1, 't'), cnt(o - 10, 'o')]) + '.', 'So the number is ' + n + '.']
      : ['10 tens make 1 hundred, so ' + t + ' tens = ' + t * 10 + '.', 'Add the parts: ' + [h * 100, t * 10, o].filter(Boolean).join(' + ') + ' = ' + n + '.'],
      fig: t <= 19 && o <= 19 ? blocksFig(h, t, o) : bigFig(t + ' tens = ' + t * 10 + '<br>' + [h * 100, t * 10, o].filter(Boolean).join(' + ') + ' = ' + n) };
    if (form !== 'dates') { if (lv <= 2) model(q, blocksFig(h, t, o), 'Show the blocks'); else q.model = 'none'; }
    return finish(q, function (v) {
      if (v === h * 100 + t + o) return 'tens-count';
      if (!heavy && v === h * 100 + (t % 10) * 10 + o) return 'tens-count';
      if (heavy && (v === h * 100 + t * 10 + (o % 10) || v === h * 100 + t + o)) return 'tens-count';
      if (isPerm(n, v)) return 'place-mix';
      return near(v, n) ? 'slip' : 'count-error';
    }, tips);
  }
  function unusualAudit(q) {
    if (q.ans !== q.h * 100 + q.t * 10 + q.o) return 'unusual answer';
    var m = q.text.match(/\d+/g).map(Number);
    if (q.kind.indexOf('plain') >= 0 && m.length !== [q.h, q.t, q.o].filter(Boolean).length) return 'counts in the text';
    if (q.lv <= 2 && (q.t < 10 || q.t > 19 || q.heavy)) return 'levels 1-2 use 10-19 tens';
    if (q.heavy && (q.o < 10 || q.t > 9)) return 'ones-heavy rule';
    if (!q.heavy && q.t < 10) return 'not unusual';
    if (q.lv === 4 && q.kind.indexOf('plain') >= 0) return 'gold is order or dates';
    return auditModel(q);
  }
  function unusualBoard(q, R) {
    var h, t, o, g = 0;
    do { if (q.heavy) { h = ri(1, 4, R); t = ri(1, 8, R); o = ri(11, 19, R); } else { h = ri(0, 3, R); t = ri(11, 19, R); o = ri(0, 9, R); } } while (val(h, t, o) === q.n && g++ < 50);
    var n = val(h, t, o), list = unus(h, t, o), steps = [{ say: 'What number is ' + list + '?', ink: [title(list)] }, { say: 'Draw them: squares for hundreds, sticks for tens, dots for ones.', ink: allInk(h, t, o) }];
    if (q.heavy) {
      steps.push({ say: 'There are ' + o + ' ones. Circle 10 of them and trade them for 1 ten.', ink: [ringDots(0)].concat(range(0, 10, dotX), [stick(t)]) });
      steps.push({ say: 'Now there are ' + andList([cnt(h, 'h'), cnt(t + 1, 't'), cnt(o - 10, 'o')]) + '.', ink: [T(CX.h, LY, cnt(h, 'h'), 'lab good'), T(CX.t, LY, cnt(t + 1, 't'), 'lab good'), T(CX.o, LY, cnt(o - 10, 'o'), 'lab good')] });
      steps.push({ say: 'So the number is ' + n + '.', ink: [T(300, FY + 2, list + ' = ' + n, 'small good')] });
    } else {
      steps.push({ say: 'Ten tens make a hundred. Circle 10 tens and trade them for 1 hundred.', ink: [ringRow(0)].concat(range(0, 10, stickX), [flat(h, true)]) });
      steps.push({ say: 'Now there are ' + andList([cnt(h + 1, 'h'), cnt(t - 10, 't'), cnt(o, 'o')]) + '.', ink: [T(CX.h, LY, cnt(h + 1, 'h'), 'lab good'), T(CX.t, LY, cnt(t - 10, 't'), 'lab good'), T(CX.o, LY, cnt(o, 'o'), 'lab good')] });
      steps.push({ say: 'So the number is ' + n + '. Not ' + (h * 100 + t + o) + ': ' + t + ' tens are worth ' + t * 10 + '.', ink: [T(300, 306, '✗ ' + (h * 100 + t + o), 'small red'), T(300, FY + 2, '= ' + n, 'lab good')] });
    }
    return { title: 'Trading to find the number', steps: steps };
  }

  /* ================= TWOWAYS: the same number, many names (choose a name, or the one that is not a name) ================= */
  function nameOf(s) { // evaluates any name used in the choices
    s = String(s);
    if (/[٠-٩]/.test(s)) return unar(s);
    if (/\b(hundreds?|tens?|ones?)\b/.test(s) && /\d/.test(s)) { var g = function (re) { var m = s.match(re); return m ? +m[1] : 0; }; return g(/(\d+) hundreds?\b/) * 100 + g(/(\d+) tens?\b/) * 10 + g(/(\d+) ones?\b/); }
    if (/\+/.test(s)) return sum(s);
    if (/^\d+$/.test(s)) return +s;
    return unwords(s);
  }
  function twowaysMake(lv, R) {
    var n; do { n = num3(R, lv === 1 ? 0 : 0.35, { dist: true }); } while (Math.floor(n / 100) < 2);
    var d = dig(n), q = { fam: 'twoways', lv: lv, n: n, key: 'tw' + lv + '-' + n };
    var R1 = { exp: { t: exp(n), form: 'expanded' }, words: { t: words(n), form: 'words' }, unus: { t: unus(d.h - 1, d.t + 10, d.o), form: 'tens' }, tens: { t: unus(0, d.h * 10 + d.t, d.o), form: 'tens' }, ar: { t: ar(n) + ' in Arabic digits', form: 'arabic' } };
    var W = [{ t: [d.h, d.t, d.o].join(' + '), tag: 'place-mix' }, { t: exp(swapTO(n)), tag: 'place-mix' }, { t: words(swapTO(n)), tag: 'place-mix' }, { t: unus(d.h - 1, d.t, d.o), tag: 'tens-count' }, { t: unus(0, d.h + d.t, d.o), tag: 'tens-count' }];
    if (/0/.test(String(n))) W.push({ t: words(+dropped(n)), tag: 'zero-drop' });
    W = W.filter(function (w) { return nameOf(w.t) !== n; });
    var tips = merge(baseTips(n), {
      'place-mix': 'Each digit is worth its place: ' + n + ' = ' + exp(n) + '. That one makes a different number.',
      'tens-count': 'Breaking a hundred gives 10 more tens: ' + n + ' is also ' + unus(d.h - 1, d.t + 10, d.o) + '. Check that the tens add up.',
      'zero-drop': 'The 0 in ' + n + ' holds a place. Without it the number is much smaller.'
    });
    q.explain = { steps: [n + ' = ' + exp(n) + '.', 'Break a hundred into 10 tens: ' + unus(d.h - 1, d.t + 10, d.o) + '.', 'A right name makes ' + n + ' again.'], fig: namesFig(n) };
    if (lv === 4) {
      q.kind = 'twoways-not'; q.model = 'none';
      q.text = 'Three of these are names for ' + n + '. Which is NOT?'; q.say = 'Three of these are names for ' + words(n) + '. Which one is not?';
      var rights = shuffle([R1.exp, R1.words, R1.unus, R1.tens, R1.ar], R).slice(0, 3), bad = pick(W, R);
      tips['not-tens'] = 'That one is a name for ' + n + ': breaking hundreds into tens keeps the number the same. Look for the one that makes a different number.';
      tips['not-name'] = 'That one is a name for ' + n + '. Look for the one that makes a different number.';
      var opts = rights.map(function (r) { return { t: r.t, tag: r.form === 'tens' ? 'not-tens' : 'not-name' }; }).concat([{ t: bad.t, ok: true }]);
      var det = choiceQ(q, opts, R);
      return finish(q, function (i) { var t = det(i); return t === 'not-tens' ? 'tens-count' : t === 'not-name' ? 'place-mix' : t; }, merge(tips, { 'tens-count': tips['not-tens'], 'place-mix': tips['not-name'] }));
    }
    var right = lv === 1 ? R1.exp : lv === 2 ? pick([R1.exp, R1.words], R) : pick([R1.exp, R1.words, R1.unus, R1.tens], R);
    var pool = lv === 1 ? W.filter(function (w) { return /\+/.test(w.t); }) : lv === 2 ? W.filter(function (w) { return !/tens/.test(w.t); }) : W;
    q.kind = 'twoways-pick';
    q.text = lv === 1 ? 'These blocks show ' + n + '. Which is another name for them?' : 'Which is another name for ' + n + '?';
    q.say = sp(q.text);
    if (lv <= 2) model(q, blocksFig(d.h, d.t, d.o), 'Show the blocks'); else q.model = 'none';
    return finish(q, choiceQ(q, [{ t: right.t, ok: true }].concat(wrongs(right.t, shuffle(pool, R), lv === 3 ? 3 : 2)), R), tips);
  }
  function twowaysAudit(q) {
    var ok = q.choices.map(function (c) { return nameOf(c) === q.n; });
    if (q.choices.some(function (c) { return isNaN(nameOf(c)); })) return 'a choice cannot be read';
    if (q.kind === 'twoways-not') { if (ok.filter(Boolean).length !== q.choices.length - 1 || ok[q.ans]) return 'not-a-name rule'; if (q.lv !== 4) return 'not only in gold'; }
    else { if (ok.filter(Boolean).length !== 1 || !ok[q.ans]) return 'exactly one right name'; if (q.lv === 4) return 'gold is not-a-name'; }
    return auditModel(q);
  }
  function twowaysBoard(q, R) {
    var n; do { n = num3(R, 0, { dist: true }); } while (n === q.n || Math.floor(n / 100) < 2);
    var d = dig(n), un = unus(d.h - 1, d.t + 10, d.o);
    return { title: 'One number, many names', steps: [
      { say: 'Let’s find names for ' + n + '.', ink: [title('Names for ' + n)] },
      { say: 'Here is ' + n + ' as blocks: ' + andList([cnt(d.h, 'h'), cnt(d.t, 't'), cnt(d.o, 'o')]) + '.', ink: allInk(d.h, d.t, d.o) },
      { say: n + ' = ' + exp(n) + ', and in words it is ' + words(n) + '.', ink: [T(300, LY, exp(n) + ' = ' + words(n), 'small')] },
      { say: 'Break one hundred into 10 tens. The same blocks get a new name: ' + un + '.', ink: [flatX(d.h - 1)].concat(range(d.t, d.t + 10, stick), [T(300, 306, un, 'small good')]) },
      { say: 'Every name makes ' + n + '. A name like ' + [d.h, d.t, d.o].join(' + ') + ' makes a different number, so it is not a name for ' + n + '.', ink: [T(300, FY + 4, 'all the same number: ' + n, 'lab good')] }] };
  }

  // capital letter at the start of each sentence a step says
  function tidy(B) { B.steps.forEach(function (st) { st.say = st.say.replace(/(^|[.!?] )([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); }); }); return B; }
  var fam = {
    expand: { make: expandMake, audit: expandAudit, board: expandBoard },
    parts: { make: partsMake, audit: partsAudit, board: partsBoard },
    write: { make: writeMake, audit: writeAudit, board: writeBoard },
    name: { make: nameMake, audit: nameAudit, board: nameBoard },
    arabic: { make: arabicMake, audit: arabicAudit, board: arabicBoard },
    zero: { make: zeroMake, audit: zeroAudit, board: zeroBoard },
    unusual: { make: unusualMake, audit: unusualAudit, board: unusualBoard },
    twoways: { make: twowaysMake, audit: twowaysAudit, board: twowaysBoard }
  };
  Object.keys(fam).forEach(function (k) { var b = fam[k].board; fam[k].board = function (q, R) { return tidy(b(q, R)); }; });
  // every tip is kind and plain: no em dashes in anything the child reads
  function textAudit(q) {
    var all = [q.text].concat(q.explain.steps, q.input === 'choice' ? q.choices : []);
    if (all.some(function (s) { return /—/.test(s); })) return 'em dash';
    for (var i = 0; i < (q.input === 'choice' ? q.choices.length : 0); i++) if (i !== q.ans && /—/.test(q.tip(q.detect(i)))) return 'em dash in a tip';
    return '';
  }
  // one skill = one family with the level read from the score
  function skill(id, f) {
    var F = fam[f];
    return {
      id: id,
      make: function (score, R, recent) { var lv = lev(score); return fresh(function (R) { var q = F.make(lv, R); q.level = lv; return q; }, R, recent || []); },
      board: function (q, R) { return F.board(q, R); },
      audit: function (q) { return (q.fam !== f ? 'wrong family ' + q.fam : '') || (q.level !== lev([0, 0, 40, 70, 90][q.lv]) ? 'level' : '') || F.audit(q) || textAudit(q); },
      boardAudit: function (B) { return boardAudit(B); }
    };
  }
  window.G23PvForms = { words: words, unwords: unwords, ar: ar, unar: unar, dig: dig, val: val, exp: exp, lev: lev, fresh: fresh, fam: fam, skill: skill, boardAudit: boardAudit, textAudit: textAudit, nameOf: nameOf };
})();
