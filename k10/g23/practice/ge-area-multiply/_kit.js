/* Shared kit for the ge-area-multiply Practice to 100 skills (g23/practice/ge-area-multiply/*.js): the area of a
   rectangle by multiplying its side lengths, a missing side by dividing, cutting a rectangle into two, L shapes split
   into two rectangles and the area left around a rug (3.MD.7). Exposed as window.G23AreaMul. It holds the question
   makers of every family (rows, area, cover, missing, split, lsides, lshape, overlap, between) so each skill file and the
   mixed review make the same questions, plus the pictures (the lesson's own squared-paper SVGs from G23Geo.F in
   g23/modules/_geo-common.js: a gridded rectangle, a labelled rectangle, a rectangle cut in two, an L shape with a cut,
   a rug on a floor; built only when shown, so the checker runs without a DOM), the lesson's misconception tags
   (adds-sides, area-perimeter, one-part, double-overlap, missing-sides, missing-subtract, count-error; slip for a near
   miss), kind tips to the child, worked steps and the whiteboard sketches.
   Levels follow PRACTICE-BRIEF.md: level 1 (score 0-39) shows the model (unit squares drawn), level 2 (40-69) shows the
   labelled shape with the squares behind a reveal button, level 3 (70-89) is words only, level 4 (90-100, gold) uses
   contexts and harder forms. Where the picture is the question (L shapes), level 3 and gold show the plain labelled
   shape with fewer labels. After a miss, explain.fig brings the squares back. Every answer is in square units.
   fam[x].make(lv, R) -> question; fam[x].board(q, R) -> worked example on different numbers of the same kind;
   fam[x].audit(q) -> '' or what is wrong. Our own wording: no IXL text. */
(function () {
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function lev(score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; }
  function modelFor(lv) { return lv === 1 ? 'shown' : lv === 2 ? 'reveal' : 'none'; }
  function fresh(gen, R, recent) { for (var g = 0; g < 80; g++) { var q = gen(R); if (q && recent.indexOf(q.key) < 0) return q; } return gen(R); }
  function distinct(list) { return list.every(function (v, i) { return list.indexOf(v) === i; }); }
  var NAMES = ['Noura', 'Omar', 'Ji-woo', 'Mateo', 'Aisha', 'Sofia', 'Yousef', 'Priya', 'Kwame', 'Lina', 'Hiro', 'Fatima', 'Leo', 'Amara', 'Ravi', 'Zainab', 'Chen', 'Maya', 'Arjun', 'Reem', 'Faisal', 'Kofi', 'Mei', 'Hessa'];
  function twoNames(R) { var a = pick(NAMES, R), b; do { b = pick(NAMES, R); } while (b === a); return [a, b]; }
  function X(a, b) { return a + ' × ' + b; }
  function sq(n, u) { return n + ' square ' + (u === 'cm' ? 'centimetres' : 'metres'); }
  // spoken text: units and signs in words, a lone ? as "what number"
  function sp(t) {
    return String(t).replace(/(\d+) cm\b/g, '$1 centimetres').replace(/(\d+) m\b/g, '$1 metres').replace(/ × /g, ' times ').replace(/ ÷ /g, ' divided by ')
      .replace(/ \+ /g, ' plus ').replace(/ − /g, ' minus ').replace(/ = /g, ' equals ').replace(/(^|\s)\?(?=[\s.,]|$)/g, '$1what number');
  }
  // repeated addition, so audits re-derive products without ×
  function rep(a, b) { var s = 0; for (var i = 0; i < a; i++) s += b; return s; }
  // unit squares inside a rectilinear shape, counted one by one (the audit's own count)
  function rp(x, y, w, h) { return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; }
  function ins(p, x, y) { var c = false; for (var i = 0, j = p.length - 1; i < p.length; j = i++) { var a = p[i], b = p[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
  function count(p, holes) { var n = 0; for (var y = 0; y < 12; y++) for (var x = 0; x < 12; x++) if (ins(p, x + 0.5, y + 0.5) && !(holes || []).some(function (h) { return ins(h, x + 0.5, y + 0.5); })) n++; return n; }
  var TAGS = ['adds-sides', 'area-perimeter', 'one-part', 'double-overlap', 'missing-sides', 'missing-subtract', 'count-error', 'slip'];

  /* ---------- pictures (the lesson's SVGs, HTML built only when shown) ---------- */
  function narrow() { return typeof window !== 'undefined' && window.innerWidth < 520; }
  function G() { return typeof window !== 'undefined' && window.G23Geo; }
  function S(x) { return typeof x === 'function' ? x() : x || ''; }
  var SMALL = false; // explain pictures (after a miss) are drawn smaller, so the worked steps and the picture fit a phone
  function uFor(W, H) { var nw = narrow(), bw = nw ? 230 : 300, bh = nw ? (SMALL ? 80 : 118) : (SMALL ? 130 : 150); return Math.max(12, Math.min(34, Math.floor(bw / W), Math.floor(bh / H))); }
  function cap(t) { return '<p style="margin:6px 0 0;font-weight:800;font-size:' + (narrow() ? 16 : 18) + 'px;color:var(--nav)">' + t + '</p>'; }
  function wrap(h) { var d = document.createElement('div'); d.className = 'gam-fig'; d.style.cssText = 'width:100%;max-width:520px;margin:0 auto;text-align:center'; d.innerHTML = h; return d; }
  function html(h) { return { node: function () { return wrap(S(h)); } }; }
  function small(h) { return { node: function () { SMALL = true; try { return wrap(S(h)); } finally { SMALL = false; } } }; }
  // the model on request: tapping swaps the plain picture for the one with unit squares (same size, so nothing scrolls)
  function reveal(main, model, label) {
    return { node: function () {
      var d = wrap(''), top = document.createElement('div'), b = document.createElement('button');
      top.innerHTML = S(main); b.type = 'button'; b.className = 'g23-toolbtn'; b.style.marginTop = '6px'; b.textContent = '👀 ' + label;
      b.onclick = function () { b.remove(); top.innerHTML = S(model); };
      d.appendChild(top); d.appendChild(b); return d;
    } };
  }
  function setFig(q, main, model, label, after) {
    q.fig = q.model === 'shown' ? html(model) : q.model === 'reveal' ? reveal(main, model, label) : q.main ? html(main) : null;
    q.explain.fig = small(after || model);
  }
  // a rectangle w × h: grid = unit squares, row = only the first row (rows of w), qh = '?' on the side
  function rectH(w, h, o) {
    o = o || {};
    return function () {
      var g = G(); if (!g) return '';
      var un = ' ' + (o.unit || 'm'), p = rp(0, 0, w, h), cells = o.grid ? g.cellsOf(p) : o.row ? g.cellsOf(rp(0, 0, w, 1)) : null;
      return g.box(g.F({ w: w, h: h, u: o.u || uFor(w, h), poly: p, mat: o.grid ? null : o.row ? 'm' : 'b', cells: cells, labels: [w + un, o.qh ? '?' : h + un, '', ''], alt: 'A rectangle with its side lengths' }) + (o.cap ? cap(o.cap) : ''));
    };
  }
  // a rectangle R rows by C cut after p: grid colours the two parts' squares; ins writes inside the parts; q puts '?' in the second part
  function cutH(R, C, p, o) {
    o = o || {};
    return function () {
      var g = G(); if (!g) return '';
      var cells = []; if (o.grid) for (var y = 0; y < R; y++) for (var x = 0; x < C; x++) cells.push([x, y, x < p ? 'a' : 'b']);
      var tx = [[p / 2, -0.55, p + ' m'], [p + (C - p) / 2, -0.55, (C - p) + ' m'], [-0.75, R / 2, R + ' m']];
      if (o.ins) { if (o.ins[0] !== '') tx.push([p / 2, R / 2, o.ins[0], 18]); if (o.ins[1] !== '') tx.push([p + (C - p) / 2, R / 2, o.ins[1], 18]); }
      return g.box(g.F({ w: C, h: R, u: uFor(C, R), poly: rp(0, 0, C, R), cells: o.grid ? cells : null, tiles: o.grid ? null : [[0, 0, p, R, 'a'], [p, 0, C - p, R, 'b']], dash: [[p, 0, p, R]], texts: tx, alt: 'A rectangle cut into two parts' }) + (o.cap ? cap(o.cap) : ''));
    };
  }
  /* an L shape: an upright part a wide and d tall, and a bottom part reaching to c, with the notch b deep at the top right.
     Sides in order: 0 top (a), 1 inner upright (b), 2 inner flat (c − a), 3 right (d − b), 4 bottom (c), 5 left (d). */
  function L(a, b, c, d, flip) {
    var pts = [[0, 0], [a, 0], [a, b], [c, b], [c, d], [0, d]];
    if (flip) pts = pts.map(function (q) { return [c - q[0], q[1]]; });
    var A = a * d + (c - a) * (d - b);
    return { pts: pts, a: a, b: b, c: c, d: d, flip: !!flip, A: A, P: 2 * (c + d), bb: c * d, dbl: a * d + c * (d - b), lab: a + d + c + (d - b), p1: a * d, p2: (c - a) * (d - b), sides: [a, b, c - a, d - b, c, d] };
  }
  function lOk(s) { var v = [s.A, s.P, s.bb, s.dbl, s.lab]; return s.a >= 2 && s.c - s.a >= 3 && s.b >= 2 && s.d - s.b >= 2 && s.c - s.a !== s.a && s.b !== s.d - s.b && distinct(v) && v.slice(1).every(function (x) { return Math.abs(x - s.A) > 1; }); }
  var LR = { 1: [5, 7, 4, 6], 2: [5, 7, 4, 6], 3: [5, 9, 4, 7], 4: [6, 9, 5, 7] };
  function lGen(lv, R, flip) {
    var r = LR[lv];
    for (var g = 0; g < 400; g++) { var c = ri(r[0], r[1], R), d = ri(r[2], r[3], R), a = ri(1, c - 1, R), b = ri(1, d - 1, R), s = L(a, b, c, d, flip); if (lOk(s)) return s; }
    return L(3, 2, 7, 5, flip);
  }
  // show: which sides carry a length; q: the side marked '?'; split: the cut; grid: unit squares; parts: areas inside the parts
  function lH(s, o) {
    o = o || {};
    return function () {
      var g = G(); if (!g) return '';
      var show = o.show || [0, 3, 4, 5], labels = s.sides.map(function (v, i) { return o.q === i ? '?' : show.indexOf(i) >= 0 ? v + ' m' : ''; });
      var x = s.flip ? s.c - s.a : s.a, ox = s.flip ? s.c - s.a : 0, tx = [], u = uFor(s.c, s.d), mx = function (v) { return s.flip ? s.c - v : v; };
      // the two sides at the notch are labelled apart (side 1 near the top, side 2 near its far end), so their labels never touch
      // (in a narrow notch on a small picture they would still meet: then side 1's label goes just inside the tall part)
      var w1 = labels[1] ? 10.2 * labels[1].length : 0, w2 = labels[2] ? 10.2 * labels[2].length : 0, y1 = Math.min(s.b / 2, 0.6) * u, y2 = s.b * u - 12;
      var meet = labels[1] && labels[2] && Math.abs((s.a * u + 22) - (s.c - 0.6) * u) < (w1 + w2) / 2 + 4 && Math.abs(y1 - y2) < 20;
      if (labels[1]) tx.push([mx(meet ? s.a - 22 / u : s.a + 22 / u), Math.min(s.b / 2, 0.6), labels[1], 17]);
      if (labels[2]) tx.push([mx(s.c - 0.6), s.b - 12 / u, labels[2], 17]);
      labels[1] = ''; labels[2] = '';
      if (o.parts) { var m1 = s.flip ? s.c - s.a / 2 : s.a / 2, m2 = s.flip ? (s.c - s.a) / 2 : s.a + (s.c - s.a) / 2; tx.push([m1, s.d / 2, String(s.p1), 18], [m2, s.b + (s.d - s.b) / 2, String(s.p2), 18]); }
      var tiles = o.overlap ? [[ox, 0, s.a, s.d, 'a'], [0, s.b, s.c, s.d - s.b, 'b'], [ox, s.b, s.a, s.d - s.b, 'r']] : null;
      var cells = null; if (o.grid) { var x0 = s.flip ? s.c - s.a : 0; cells = g.cellsOf(s.pts).map(function (q) { return [q[0], q[1], o.split && (s.flip ? q[0] >= x0 : q[0] < s.a) ? 'a' : o.split ? 'b' : 'a']; }); }
      return g.box(g.F({ w: s.c, h: s.d, u: u, poly: s.pts, mat: o.grid || o.overlap ? null : 'b', cells: cells, tiles: tiles, labels: labels, dash: o.split ? [[x, s.b, x, s.d]] : null, texts: tx, alt: 'A shape made of two rectangles' }) + (o.cap ? cap(o.cap) : ''));
    };
  }
  // a floor W × H with rugs { x, y, w, h } on it
  function betH(W, H, rugs, o) {
    o = o || {};
    return function () {
      var g = G(); if (!g) return '';
      var tx = []; rugs.forEach(function (r) { tx.push([r.x + r.w / 2, r.y - 0.45, r.w + ' m', 15], [r.x + r.w + 0.6, r.y + r.h / 2, r.h + ' m', 15]); });
      return g.box(g.F({ w: W, h: H, u: uFor(W, H), poly: rp(0, 0, W, H), mat: 'g', grid: !!o.grid, tiles: rugs.map(function (r) { return [r.x, r.y, r.w, r.h, 'b']; }), labels: [W + ' m', H + ' m', '', ''], texts: tx, alt: 'A rug on a floor' }) + (o.cap ? cap(o.cap) : ''));
    };
  }

  /* ---------- whiteboard: 600 x 340 ---------- */
  function T(x, y, s, cls) { return { t: 'text', x: Math.round(x), y: Math.round(y), 'text-anchor': 'middle', cls: cls || 'lab', txt: String(s) }; }
  function title(s) { return T(300, 44, s, s.length <= 18 ? 'big' : s.length <= 34 ? 'lab' : 'small'); }
  function fin(s, y) { return T(300, y || 328, s, s.length <= 18 ? 'big good' : 'lab good'); }
  function wrong(x, y, s) { var w = String(s).length * 28 * 0.48; return [T(x, y, s, 'lab red'), { t: 'line', x1: Math.round(x - w / 2 - 4), y1: y + 2, x2: Math.round(x + w / 2 + 4), y2: y - 20, cls: 'cross' }]; }
  var THIN = 'stroke:#9AA7B4;stroke-width:1.5', FILL_A = 'fill:#DCEAF7;stroke:none', FILL_B = 'fill:#FBE7BE;stroke:none';
  function rectInk(x, y, w, h, style) { var r = { t: 'rect', x: Math.round(x), y: Math.round(y), width: Math.round(w), height: Math.round(h), cls: '' }; if (style) r.style = style; return r; }
  function gridInk(x0, y0, cols, rows, u) { var out = []; for (var i = 1; i < cols; i++) out.push({ t: 'line', x1: x0 + i * u, y1: y0, x2: x0 + i * u, y2: y0 + rows * u, cls: '', style: THIN }); for (var j = 1; j < rows; j++) out.push({ t: 'line', x1: x0, y1: y0 + j * u, x2: x0 + cols * u, y2: y0 + j * u, cls: '', style: THIN }); return out; }
  function boardAudit(B) {
    if (B.steps.length < 3 || B.steps.length > 6) return B.steps.length + ' steps';
    var size = { big: 46, lab: 28, small: 22, tick: 20 };
    for (var s = 0; s < B.steps.length; s++) for (var k = 0; k < B.steps[s].ink.length; k++) {
      var sh = B.steps[s].ink[k], bad = false;
      if (sh.t === 'rect') bad = sh.x < 0 || sh.y < 0 || sh.x + sh.width > 600 || sh.y + sh.height > 340;
      else if (sh.t === 'line') bad = [sh.x1, sh.x2].some(function (x) { return x < 0 || x > 600; }) || [sh.y1, sh.y2].some(function (y) { return y < 0 || y > 340; });
      else if (sh.t === 'circle') bad = sh.cx - sh.r < 0 || sh.cx + sh.r > 600 || sh.cy - sh.r < 0 || sh.cy + sh.r > 340;
      else if (sh.t === 'path') { var nums = (sh.d.match(/-?\d+(\.\d+)?/g) || []).map(Number); bad = nums.some(function (v, i) { return v < 0 || v > (i % 2 ? 340 : 600); }); }
      else if (sh.t === 'text') { var fs = size[(sh.cls || 'lab').split(' ')[0]] || 30, w = String(sh.txt).length * fs * 0.5; bad = sh.x - w / 2 < 0 || sh.x + w / 2 > 600 || sh.y - fs * 0.75 < 0 || sh.y > 340; }
      if (bad) return 'shape outside the board: ' + JSON.stringify(sh);
    }
    return '';
  }
  function tidy(B) { B.steps.forEach(function (st) { st.say = sp(st.say).replace(/(^|[.!?] )([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); }); st.ink = st.ink.filter(Boolean); }); return B; }
  // a gridded rectangle board: area = rows of squares, with a crossed-out wrong answer
  function rectBoard(q, R, wrongKind) {
    var a, b; do { a = ri(4, 7, R); b = ri(2, 4, R); } while ((a === q.a && b === q.b) || a + b === a * b || 2 * (a + b) === a * b);
    var u = 28, W = a * u, H = b * u, x0 = 300 - W / 2, y0 = 78, ab = a * b, steps = [];
    steps.push({ say: 'A rug is ' + a + ' m by ' + b + ' m. What is its area?', ink: [title(a + ' m by ' + b + ' m'), rectInk(x0, y0, W, H), T(300, y0 - 10, a + ' m', 'small'), T(x0 + W + 34, y0 + H / 2 + 8, b + ' m', 'small')] });
    steps.push({ say: 'Picture the unit squares inside: ' + b + ' rows of ' + a + '.', ink: gridInk(x0, y0, a, b, u) });
    steps.push({ say: b + ' rows of ' + a + ' is ' + X(a, b) + ' = ' + ab + '.', ink: [T(300, y0 + H + 44, X(a, b) + ' = ' + ab, 'lab')] });
    if (wrongKind === 'adds-sides') steps.push({ say: 'Not ' + a + ' + ' + b + '. Adding two sides gives a length, not the squares that cover it.', ink: wrong(300, y0 + H + 88, a + ' + ' + b + ' = ' + (a + b)) });
    else steps.push({ say: 'Not ' + 2 * (a + b) + '. That is the distance around the edge, the perimeter.', ink: wrong(300, y0 + H + 88, 'around: ' + 2 * (a + b) + ' m') });
    steps.push({ say: 'The area is ' + ab + ' square metres.', ink: [fin(ab + ' square metres', 330)] });
    return tidy({ title: 'Rows of squares', steps: steps });
  }

  /* ---------- level rules shared by every family ---------- */
  function modelAudit(q) {
    if (q.model !== modelFor(q.lv)) return 'model ' + q.model + ' at level ' + q.lv;
    if (q.lv <= 2 && !q.fig) return 'levels 1-2 need the model';
    if (q.lv >= 3 && q.fig && !q.main) return 'levels 3-4 should be words only';
    if (!q.explain || !q.explain.fig) return 'no model after a miss';
    return '';
  }
  function choiceQ(q, opts, R, keep) {
    if (!keep) opts = shuffle(opts, R);
    q.input = 'choice'; q.opts = opts; q.choices = opts.map(function (o) { return o.t; }); q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true);
    q.check = function (i) { return i === q.ans; };
    q.detect = function (i) { return opts[i] && !opts[i].ok ? opts[i].tag : null; };
    return q;
  }
  function dialQ(q, ans, det, tips) {
    q.ans = ans; q.places = ['t', 'o']; q.check = function (v) { return v === ans; };
    q.detect = function (v) { if (v === ans) return null; var t = det(v); return t && tips[t] ? t : 'count-error'; };
    q.tip = function (tag) { return tips[tag] || ''; };
    return q;
  }
  function base(fam, kind, lv, key) { return { fam: fam, kind: kind, lv: lv, model: modelFor(lv), key: kind + '-' + key, tools: [] }; }
  // side lengths of a rectangle at each level (a is the length along the top, b the width)
  var RR = { 1: [3, 6, 2, 4], 2: [3, 8, 2, 6], 3: [3, 9, 2, 8], 4: [4, 9, 3, 9] };
  function okRect(a, b) { return a !== b && a + b !== a * b && 2 * (a + b) !== a * b && Math.abs(2 * (a + b) - a * b) > 1 && Math.abs(a + b - a * b) > 1; }
  function dims(lv, R) { var r = RR[lv]; for (var g = 0; g < 300; g++) { var a = ri(r[0], r[1], R), b = ri(r[2], Math.min(r[3], a - 1), R); if (b >= r[2] && okRect(a, b)) return [a, b]; } return [6, 4]; }
  function dimAudit(q) { var r = RR[q.lv]; if (q.a < r[0] || q.a > r[1] || q.b < r[2] || q.b > r[3] || !okRect(q.a, q.b)) return 'sides ' + q.a + ' by ' + q.b + ' at level ' + q.lv; return ''; }
  var THINGS = ['majlis rug', 'classroom carpet', 'garden plot', 'school courtyard', 'date-farm plot', 'path', 'playground mat', 'vegetable bed'];

  /* ================= ROWS: which calculation tells the area ================= */
  var ROWS_N = [8, 10, 12, 14, 16, 18];
  function rowsMake(lv, R) {
    if (lv === 4) return rowsGold(lv, R);
    var d = dims(lv, R), a = d[0], b = d[1], thing = pick(THINGS, R), q = base('rows', lv === 3 ? 'rows-words' : 'rows-pic', lv, a + 'x' + b);
    q.a = a; q.b = b; q.key += '-' + THINGS.indexOf(thing);
    q.text = lv < 3 ? 'This ' + thing + ' is ' + a + ' m by ' + b + ' m. Which tells its area?' : 'A ' + thing + ' is ' + a + ' m by ' + b + ' m. Which tells its area in square metres?';
    q.say = sp(q.text);
    choiceQ(q, [{ t: X(a, b), ok: true }, { t: a + ' + ' + b, tag: 'adds-sides' }, { t: a + ' + ' + b + ' + ' + a + ' + ' + b, tag: 'area-perimeter' }], R);
    var tips = { 'adds-sides': 'Area means rows of squares. There are ' + b + ' rows of ' + a + ', so multiply: ' + X(a, b) + '.',
      'area-perimeter': 'Adding all four sides goes around the edge. That is the perimeter. Area counts the squares inside.' };
    q.tip = function (t) { return tips[t] || ''; };
    q.explain = { steps: ['Area counts the unit squares that cover it.', 'There are ' + b + ' rows of ' + a + ' squares.', X(a, b) + ' = ' + a * b + ' square metres.'] };
    setFig(q, rectH(a, b), rectH(a, b, { grid: true }), 'Show the squares', rectH(a, b, { grid: true, cap: b + ' rows of ' + a + ': ' + X(a, b) + ' = ' + sq(a * b) }));
    return q;
  }
  function rowsGold(lv, R) {
    var N = pick(ROWS_N, R), rights = [], pers = [], sums = [];
    for (var w = 1; w <= 9; w++) for (var h = 1; h <= w; h++) {
      if (w * h === N && h >= 2 && w !== h) rights.push([w, h]);
      if (2 * (w + h) === N && w * h !== N) pers.push([w, h]);
      if (w + h === N && w * h !== N && h >= 2) sums.push([w, h]);
    }
    if (!rights.length || !pers.length || !sums.length) return rowsGold(lv, R);
    var r = pick(rights, R), p = pick(pers, R), s = pick(sums, R), q = base('rows', 'rows-gold', lv, N + '-' + r.join('x') + '-' + p.join('x') + '-' + s.join('x'));
    q.a = r[0]; q.b = r[1]; q.N = N; q.rects = { right: r, per: p, sum: s };
    function t(x) { return x[0] + ' m by ' + x[1] + ' m'; }
    q.text = 'Which rug has an area of ' + N + ' square metres?'; q.say = sp(q.text);
    choiceQ(q, [{ t: t(r), ok: true, dims: r }, { t: t(s), tag: 'adds-sides', dims: s }, { t: t(p), tag: 'area-perimeter', dims: p }], R);
    var tips = { 'adds-sides': s[0] + ' + ' + s[1] + ' = ' + N + ' adds the sides. The area of that rug is ' + X(s[0], s[1]) + ' = ' + s[0] * s[1] + ' square metres.',
      'area-perimeter': N + ' m is the way around a ' + t(p) + ' rug. Its area is ' + X(p[0], p[1]) + ' = ' + p[0] * p[1] + ' square metres.' };
    q.tip = function (k) { return tips[k] || ''; };
    q.explain = { steps: ['Multiply the sides of each rug.', X(r[0], r[1]) + ' = ' + N + '.', 'So the ' + t(r) + ' rug has an area of ' + N + ' square metres.'] };
    setFig(q, null, rectH(r[0], r[1], { grid: true }), '', rectH(r[0], r[1], { grid: true, cap: X(r[0], r[1]) + ' = ' + sq(N) }));
    return q;
  }
  function rowsBoard(q, R) { return rectBoard(q, R, 'adds-sides'); }
  function rowsAudit(q) {
    if (q.kind === 'rows-gold') {
      if (q.lv !== 4) return 'gold form before gold';
      var hits = q.opts.filter(function (o) { return rep(o.dims[0], o.dims[1]) === q.N; });
      if (hits.length !== 1 || !q.opts[q.ans].ok || rep(q.opts[q.ans].dims[0], q.opts[q.ans].dims[1]) !== q.N) return 'exactly one rug should have area ' + q.N;
      return modelAudit(q);
    }
    if (q.choices[q.ans] !== X(q.a, q.b)) return 'right choice';
    if ((q.lv === 3) !== (q.kind === 'rows-words')) return q.kind + ' at level ' + q.lv;
    return dimAudit(q) || modelAudit(q);
  }

  /* ================= AREA: multiply the side lengths ================= */
  var CM_THINGS = ['photo frame', 'notebook cover', 'sticker sheet', 'tile', 'card'];
  function areaMake(lv, R) {
    var gold = lv === 4, square = gold && R() < 0.35, d = dims(lv, R), a = d[0], b = square ? d[0] : d[1], unit = gold && R() < 0.5 ? 'cm' : 'm';
    if (square) { a = ri(5, 9, R); b = a; }
    var thing = unit === 'cm' ? pick(CM_THINGS, R) : pick(THINGS, R), q = base('area', gold ? (square ? 'area-square' : 'area-gold') : 'area', lv, a + 'x' + b + unit), ab = a * b, U = ' ' + unit;
    q.a = a; q.b = b; q.unit = unit; q.key += '-' + thing;
    if (square) q.text = 'A square ' + thing + ' has sides of ' + a + U + '. What is its area in square ' + (unit === 'cm' ? 'centimetres' : 'metres') + '?';
    else if (lv < 3) q.text = 'This ' + thing + ' is ' + a + ' m by ' + b + ' m. What is its area in square metres?';
    else q.text = 'A ' + thing + ' is ' + a + U + ' by ' + b + U + '. What is its area in square ' + (unit === 'cm' ? 'centimetres' : 'metres') + '?';
    q.say = sp(q.text);
    var tips = { 'adds-sides': 'Area is rows of squares, not a sum. ' + b + ' rows of ' + a + ' is ' + X(a, b) + '.',
      'area-perimeter': 2 * (a + b) + ' is the distance around the edge. Area counts the squares inside: ' + X(a, b) + '.',
      'slip': 'So close! Count on by ' + a + ', ' + b + ' times.', 'count-error': 'Picture ' + b + ' rows of ' + a + ' squares, then multiply: ' + X(a, b) + '.' };
    dialQ(q, ab, function (v) { if (v === a + b) return 'adds-sides'; if (v === 2 * (a + b)) return 'area-perimeter'; var g = Math.abs(v - ab); if (g === 1 || g === a || g === b) return 'slip'; return 'count-error'; }, tips);
    q.explain = { steps: ['Area counts the unit squares inside.', 'There are ' + b + ' rows of ' + a + '.', X(a, b) + ' = ' + sq(ab, unit) + '.'] };
    setFig(q, rectH(a, b), rectH(a, b, { grid: true }), 'Show the squares', rectH(a, b, { grid: true, unit: unit, cap: X(a, b) + ' = ' + sq(ab, unit) }));
    return q;
  }
  function areaBoard(q, R) { return rectBoard(q, R, 'area-perimeter'); }
  function areaAudit(q) {
    if (q.ans !== rep(q.a, q.b)) return 'answer ' + q.ans;
    if (q.detect(q.a + q.b) !== 'adds-sides' || q.detect(2 * (q.a + q.b)) !== 'area-perimeter') return 'adding or going around not read as the lesson tags';
    if (q.lv < 4 && q.kind !== 'area') return 'gold form before gold';
    if (q.lv < 4 && q.unit !== 'm') return 'centimetres before gold';
    if (q.kind === 'area-square') { if (q.a !== q.b) return 'square sides'; return modelAudit(q); }
    return dimAudit(q) || modelAudit(q);
  }

  /* ================= COVER: area (inside) or perimeter (around) ================= */
  var COVER = [
    { t: 'cover a classroom floor with carpet', area: true }, { t: 'put a fence around a garden', area: false },
    { t: 'tile a courtyard in Riyadh', area: true }, { t: 'sew a ribbon around the edge of a rug', area: false },
    { t: 'paint a wall at AISR', area: true }, { t: 'put a border around a noticeboard', area: false },
    { t: 'plant grass on a football pitch', area: true }, { t: 'walk once around the school field', area: false },
    { t: 'cover a table with a cloth', area: true }, { t: 'put lights along the edge of a stage', area: false }
  ];
  function coverMake(lv, R) {
    var form = lv === 4 ? 'compare' : lv === 3 && R() < 0.5 ? 'which' : 'value', q, tips;
    if (form === 'which') {
      var k = Math.floor(R() * COVER.length), c = COVER[k], nm = pick(NAMES, R);
      q = base('cover', 'cover-which', lv, k + '-' + nm); q.area = c.area;
      q.text = nm + ' wants to ' + c.t + '. Does ' + nm + ' need the area or the perimeter?'; q.say = sp(q.text);
      choiceQ(q, [{ t: 'The area', ok: c.area, tag: 'area-perimeter' }, { t: 'The perimeter', ok: !c.area, tag: 'area-perimeter' }], R, true);
      tips = { 'area-perimeter': c.area ? 'This covers the whole inside, so we count the squares inside: the area.' : 'This goes around the edge, so we measure the distance around: the perimeter.' };
      q.tip = function (t) { return tips[t] || ''; };
      q.explain = { steps: [c.area ? 'It covers the inside.' : 'It goes around the edge.', c.area ? 'Covering means counting the squares inside.' : 'Around means adding the lengths of the sides.', 'So ' + nm + ' needs the ' + (c.area ? 'area.' : 'perimeter.')] };
      q.a = 5; q.b = 3;
      setFig(q, null, rectH(5, 3, { grid: true }), '', rectH(5, 3, { grid: true, cap: 'Inside: the area. Around the edge: the perimeter.' }));
      return q;
    }
    if (form === 'compare') {
      var A1, B1, A2, B2;
      for (var g = 0; g < 500; g++) {
        A1 = ri(3, 9, R); B1 = ri(2, A1, R); A2 = ri(3, 9, R); B2 = ri(1, A2, R);
        var s1 = A1 * B1, s2 = A2 * B2, p1 = 2 * (A1 + B1), p2 = 2 * (A2 + B2);
        if (s1 !== s2 && p1 !== p2 && (s1 > s2) !== (p1 > p2) && Math.abs(s1 - s2) >= 2) break;
      }
      q = base('cover', 'cover-compare', lv, A1 + 'x' + B1 + '-' + A2 + 'x' + B2);
      q.rooms = [[A1, B1], [A2, B2]]; q.a = A1; q.b = B1;
      var big = A1 * B1 > A2 * B2 ? 0 : 1, names = ['Room A', 'Room B'];
      q.text = 'Room A is ' + A1 + ' m by ' + B1 + ' m. Room B is ' + A2 + ' m by ' + B2 + ' m. Which room needs more carpet?'; q.say = sp(q.text);
      choiceQ(q, [{ t: 'Room A', ok: big === 0, tag: 'area-perimeter' }, { t: 'Room B', ok: big === 1, tag: 'area-perimeter' }, { t: 'They need the same', tag: 'count-error' }], R, true);
      tips = { 'area-perimeter': names[1 - big] + ' has the longer edge, but carpet covers the floor. Compare the areas.',
        'count-error': 'Find each area: ' + X(A1, B1) + ' = ' + A1 * B1 + ' and ' + X(A2, B2) + ' = ' + A2 * B2 + '. They are not the same.' };
      q.tip = function (t) { return tips[t] || ''; };
      q.explain = { steps: ['A: ' + X(A1, B1) + ' = ' + A1 * B1 + '. B: ' + X(A2, B2) + ' = ' + A2 * B2 + '.', names[big] + ' needs more carpet.'] };
      q.fig = null;
      q.explain.fig = small(function () { var gg = G(); if (!gg) return ''; var u = narrow() ? 9 : 18, pd = narrow() ? 24 : 40; return gg.row([[gg.F({ w: A1, h: B1, u: u, pad: pd, poly: rp(0, 0, A1, B1), cells: gg.cellsOf(rp(0, 0, A1, B1)), labels: [A1 + ' m', B1 + ' m', '', ''] }), 'A: ' + sq(A1 * B1)], [gg.F({ w: A2, h: B2, u: u, pad: pd, poly: rp(0, 0, A2, B2), cells: gg.cellsOf(rp(0, 0, A2, B2)), labels: [A2 + ' m', B2 + ' m', '', ''] }), 'B: ' + sq(A2 * B2)]]); });
      return q;
    }
    var d = dims(lv, R), a = d[0], b = d[1], thing = pick(['garden', 'majlis rug', 'classroom floor', 'courtyard', 'stage'], R);
    q = base('cover', 'cover-value', lv, a + 'x' + b); q.a = a; q.b = b; q.key += '-' + thing;
    q.text = lv < 3 ? 'What is the area of this ' + thing + '?' : 'A ' + thing + ' is ' + a + ' m by ' + b + ' m. What is its area?'; q.say = sp(q.text);
    choiceQ(q, [{ t: sq(a * b), ok: true }, { t: sq(2 * (a + b)), tag: 'area-perimeter' }, { t: sq(a + b), tag: 'adds-sides' }], R);
    tips = { 'area-perimeter': 2 * (a + b) + ' is the way around: the perimeter. Area counts the squares inside.',
      'adds-sides': a + ' + ' + b + ' adds two sides. Area is ' + b + ' rows of ' + a + ' squares: ' + X(a, b) + '.' };
    q.tip = function (t) { return tips[t] || ''; };
    q.explain = { steps: [b + ' rows of ' + a + ' squares inside: ' + X(a, b) + ' = ' + a * b + '.', 'The area is ' + sq(a * b) + '.'] };
    setFig(q, rectH(a, b), rectH(a, b, { grid: true }), 'Show the squares', rectH(a, b, { grid: true, cap: 'Inside: ' + X(a, b) + ' = ' + sq(a * b) }));
    return q;
  }
  function coverBoard(q, R) {
    if (q.kind === 'cover-compare') {
      var u = 20, r = [[7, 2], [4, 4]];
      if (R() < 0.5) r = [[7, 1], [3, 3]];
      var A = r[0], B = r[1], ax = 70, bx = 360, y0 = 90, steps = [];
      steps.push({ say: 'Room A is ' + A[0] + ' m by ' + A[1] + ' m. Room B is ' + B[0] + ' m by ' + B[1] + ' m. Which needs more carpet?', ink: [title('Which needs more carpet?'), rectInk(ax, y0, A[0] * u, A[1] * u), rectInk(bx, y0, B[0] * u, B[1] * u), T(ax + A[0] * u / 2, y0 - 12, 'A: ' + A[0] + ' m by ' + A[1] + ' m', 'small'), T(bx + B[0] * u / 2, y0 - 12, 'B: ' + B[0] + ' m by ' + B[1] + ' m', 'small')] });
      steps.push({ say: 'Room A has the longer edge: ' + 2 * (A[0] + A[1]) + ' m around. But carpet covers the floor, so we need the areas.', ink: wrong(170, 210, 'around: ' + 2 * (A[0] + A[1]) + ' m') });
      steps.push({ say: 'Draw the squares. Room A: ' + X(A[0], A[1]) + ' = ' + A[0] * A[1] + '. Room B: ' + X(B[0], B[1]) + ' = ' + B[0] * B[1] + '.', ink: gridInk(ax, y0, A[0], A[1], u).concat(gridInk(bx, y0, B[0], B[1], u), [T(ax + A[0] * u / 2, 262, X(A[0], A[1]) + ' = ' + A[0] * A[1], 'small'), T(bx + B[0] * u / 2, 262, X(B[0], B[1]) + ' = ' + B[0] * B[1], 'small')]) });
      steps.push({ say: 'Room B covers more squares, so Room B needs more carpet.', ink: [fin('Room B needs more carpet', 320)] });
      return tidy({ title: 'Cover, not around', steps: steps });
    }
    if (q.kind === 'cover-which') {
      var a = ri(4, 6, R), b = ri(2, 3, R), uu = 30, W = a * uu, H = b * uu, x0 = 300 - W / 2, y1 = 84, st = [];
      st.push({ say: 'Cover or around? Let’s look at a garden ' + a + ' m by ' + b + ' m.', ink: [title('Cover or around?'), rectInk(x0, y1, W, H), T(300, y1 - 10, a + ' m', 'small'), T(x0 + W + 34, y1 + H / 2 + 8, b + ' m', 'small')] });
      st.push({ say: 'Grass covers the inside. Count the squares: ' + X(a, b) + ' = ' + a * b + ' square metres. That is the area.', ink: [rectInk(x0, y1, W, H, FILL_A)].concat(gridInk(x0, y1, a, b, uu), [T(300, y1 + H + 40, 'cover: ' + X(a, b) + ' = ' + a * b + ' square m', 'small')]) });
      st.push({ say: 'A fence goes around the edge: ' + a + ' + ' + b + ' + ' + a + ' + ' + b + ' = ' + 2 * (a + b) + ' metres. That is the perimeter.', ink: [{ t: 'rect', x: x0 - 4, y: y1 - 4, width: W + 8, height: H + 8, cls: 'ring' }, T(300, y1 + H + 76, 'around: ' + 2 * (a + b) + ' m', 'small')] });
      st.push({ say: 'Cover means area. Around means perimeter.', ink: [fin('cover = area, around = perimeter', 326)] });
      return tidy({ title: 'Area or perimeter?', steps: st });
    }
    return rectBoard(q, R, 'area-perimeter');
  }
  function coverAudit(q) {
    if (q.kind === 'cover-which') { if (q.lv !== 3) return 'which form at level ' + q.lv; if (q.choices[q.ans] !== (q.area ? 'The area' : 'The perimeter')) return 'right choice'; return modelAudit(q); }
    if (q.kind === 'cover-compare') {
      if (q.lv !== 4) return 'compare before gold';
      var s1 = rep(q.rooms[0][0], q.rooms[0][1]), s2 = rep(q.rooms[1][0], q.rooms[1][1]), p1 = 2 * (q.rooms[0][0] + q.rooms[0][1]), p2 = 2 * (q.rooms[1][0] + q.rooms[1][1]);
      if (q.ans !== (s1 > s2 ? 0 : 1) || s1 === s2) return 'right room';
      if ((s1 > s2) === (p1 > p2)) return 'the bigger room should not have the longer edge';
      if (q.fig) return 'gold is words only';
      return q.explain.fig ? '' : 'no model after a miss';
    }
    if (q.choices[q.ans] !== sq(rep(q.a, q.b))) return 'right choice';
    return dimAudit(q) || modelAudit(q);
  }

  /* ================= MISSING: a side from the area, by dividing ================= */
  var MR = { 1: [2, 5, 2, 6], 2: [2, 6, 2, 7], 3: [3, 9, 3, 9], 4: [4, 9, 3, 9] };
  var MISS_CTX = ['The AISR art room floor', 'A garden in Riyadh', 'A carpet in a Seoul library', 'A stage in Madrid', 'A school garden in Nairobi', 'A courtyard'];
  function missMake(lv, R) {
    var square = lv === 4 && R() < 0.35, r = MR[lv], s, w;
    for (var g = 0; g < 300; g++) { s = ri(r[0], r[1], R); w = square ? s : ri(r[2], r[3], R); if (square || (s !== w && s * w - s !== w && s * w - s < 100)) break; }
    if (square) { s = ri(3, 9, R); w = s; }
    var A = s * w, q = base('missing', square ? 'miss-square' : lv === 4 ? 'miss-gold' : 'miss', lv, A + '-' + s);
    q.s = s; q.w = w; q.A = A;
    if (square) q.text = 'A square mat has an area of ' + A + ' square metres. How long is each side, in metres?';
    else if (lv === 4) { var ctx = pick(MISS_CTX, R); q.key += '-' + ctx; q.text = ctx + ' has an area of ' + A + ' square metres. It is ' + s + ' m long. How wide is it, in metres?'; }
    else { var th = pick(['carpet', 'rug', 'garden', 'mat', 'tablecloth'], R); q.key += '-' + th; }
    if (lv < 3) q.text = 'This ' + th + ' has an area of ' + A + ' square metres. One side is ' + s + ' m. How long is the other side?';
    else if (lv === 3) q.text = 'A ' + th + ' has an area of ' + A + ' square metres. One side is ' + s + ' m. How long is the other side, in metres?';
    q.say = sp(q.text);
    var tips = square ? { 'slip': 'So close! Which number times itself makes ' + A + '?', 'count-error': 'A square has equal sides. Find the number that times itself makes ' + A + ': ' + X(s, s) + ' = ' + A + '.' }
      : { 'missing-subtract': 'Area is rows of ' + s + ' squares, so divide, not subtract. ' + s + ' times what makes ' + A + '?',
        'slip': 'So close! Count by ' + s + 's until you reach ' + A + '.', 'count-error': 'Count rows of ' + s + ' until you reach ' + A + ': ' + s + ' × ? = ' + A + '.' };
    dialQ(q, w, function (v) { if (!square && v === A - s) return 'missing-subtract'; if (Math.abs(v - w) === 1) return 'slip'; return 'count-error'; }, tips);
    q.explain = { steps: square ? ['The sides of a square are equal.', X(s, s) + ' = ' + A + '.', 'Each side is ' + s + ' m.'] : [s + ' × ? = ' + A + '. Count by ' + s + 's.', w + ' rows of ' + s + ' make ' + A + '.', A + ' ÷ ' + s + ' = ' + w + ', so the side is ' + w + ' m.'] };
    var areaCap = 'Area = ' + sq(A);
    setFig(q, rectH(s, w, { qh: true, cap: areaCap }), rectH(s, w, { row: true, qh: true, cap: 'Rows of ' + s + '. How many rows make ' + A + '?' }), 'Show a row', rectH(s, w, { grid: true, cap: w + ' rows of ' + s + ' = ' + A + ', so the side is ' + w + ' m' }));
    return q;
  }
  function missBoard(q, R) {
    var s, w; do { s = ri(3, 6, R); w = ri(3, 5, R); } while (s === w || s * w === q.A);
    var u = 26, W = s * u, H = w * u, x0 = 250 - W / 2, y0 = 70, A = s * w, steps = [], ink = [];
    steps.push({ say: 'A rug has an area of ' + A + ' square metres. One side is ' + s + ' m. How long is the other side?', ink: [title('Area ' + A + ', one side ' + s + ' m'), rectInk(x0, y0, W, u, FILL_A), rectInk(x0, y0, W, u)].concat(gridInk(x0, y0, s, 1, u), [T(250, y0 - 8, s + ' m', 'small')]) });
    for (var i = 1; i <= w; i++) ink.push(T(x0 + W + 40, y0 + i * u - 4, String(i * s), 'small'));
    steps.push({ say: 'Each row has ' + s + ' squares. Add rows and count by ' + s + 's until you reach ' + A + '.', ink: [rectInk(x0, y0, W, H)].concat(gridInk(x0, y0, s, w, u), ink) });
    steps.push({ say: w + ' rows make ' + A + '. So ' + s + ' × ' + w + ' = ' + A + ', and ' + A + ' ÷ ' + s + ' = ' + w + '.', ink: [T(470, y0 + H / 2, A + ' ÷ ' + s + ' = ' + w, 'lab')] });
    steps.push({ say: 'Not ' + (A - s) + '. Subtracting does not make rows of ' + s + '.', ink: wrong(300, y0 + H + 48, A + ' − ' + s + ' = ' + (A - s)) });
    steps.push({ say: 'The other side is ' + w + ' m.', ink: [fin('The side is ' + w + ' m', 330)] });
    return tidy({ title: 'Divide to find a side', steps: steps });
  }
  function missAudit(q) {
    if (rep(q.s, q.ans) !== q.A || q.ans !== q.w) return 'answer ' + q.ans;
    if (q.kind === 'miss-square') { if (q.lv !== 4 || q.s !== q.w) return 'square'; return modelAudit(q); }
    if (q.detect(q.A - q.s) !== 'missing-subtract') return 'subtracting not read as missing-subtract';
    var r = MR[q.lv]; if (q.s < r[0] || q.s > r[1] || q.w < r[2] || q.w > r[3]) return 'sides out of range';
    if (q.lv < 4 && q.kind !== 'miss') return 'gold form before gold';
    return modelAudit(q);
  }

  /* ================= SPLIT: cut a rectangle in two and add the parts ================= */
  var SR = { 1: [2, 4, 5, 7], 2: [3, 6, 6, 8], 3: [6, 9, 7, 9], 4: [6, 9, 7, 9] };
  function splitNums(lv, R, form) {
    var r = SR[lv];
    for (var g = 0; g < 400; g++) {
      var Rw = ri(r[0], r[1], R), C = ri(r[2], r[3], R), p = lv >= 3 ? 5 : ri(2, C - 1, R), qq = C - p, T0 = Rw * C;
      if (p < 2 || qq < 1 || p === qq) continue;
      var w = form === 'part' ? [qq, Rw * p, Rw + qq, T0] : [Rw * p + qq, Rw * qq + p, Rw * p, Rw * qq, p * qq, Rw + C, 2 * (Rw + C)], ans = form === 'part' ? Rw * qq : T0;
      if (distinct(w) && w.indexOf(ans) < 0 && w.every(function (v) { return Math.abs(v - ans) !== 1; })) return { R: Rw, C: C, p: p, q: qq };
    }
    return { R: 6, C: 8, p: 5, q: 3 };
  }
  function splitMake(lv, R) {
    var form = lv === 4 ? 'know' : R() < 0.5 ? 'whole' : 'part', n = splitNums(lv, R, form === 'part' ? 'part' : 'whole'), Rw = n.R, C = n.C, p = n.p, k = n.q, T0 = Rw * C;
    var q = base('split', 'split-' + form, lv, Rw + 'x' + C + '-' + p), thing = pick(['plot', 'courtyard', 'garden', 'carpet'], R), tips;
    q.R = Rw; q.C = C; q.p = p; q.k = k;
    if (form === 'know') q.text = 'You know ' + X(Rw, 5) + ' = ' + Rw * 5 + '. A ' + thing + ' is ' + Rw + ' m by ' + C + ' m. Cut it into ' + X(Rw, 5) + ' and ' + X(Rw, k) + '. What is its area in square metres?';
    else if (lv < 3) q.text = form === 'whole' ? 'This ' + thing + ' is cut into two rectangles. What is the area of the whole ' + thing + ', in square metres?' : 'This ' + thing + ' is cut into two rectangles. What is the area of the part with the question mark, in square metres?';
    else q.text = 'A ' + Rw + ' m by ' + C + ' m ' + thing + ' is cut into a ' + Rw + ' m by ' + p + ' m part and a ' + Rw + ' m by ' + k + ' m part. ' + (form === 'whole' ? 'What is the area of the whole ' + thing + ', in square metres?' : 'What is the area of the ' + Rw + ' m by ' + k + ' m part, in square metres?');
    q.key += '-' + thing; q.say = sp(q.text);
    if (form === 'part') {
      tips = { 'one-part': 'The ' + k + ' m part keeps all ' + Rw + ' rows. Its area is ' + X(Rw, k) + ', not just ' + k + '.',
        'adds-sides': 'Multiply the sides of the part, do not add them: ' + X(Rw, k) + '.', 'slip': 'So close! Count on by ' + k + ', ' + Rw + ' times.',
        'count-error': 'The part is ' + Rw + ' m by ' + k + ' m, so its area is ' + X(Rw, k) + '.' };
      dialQ(q, Rw * k, function (v) { if (v === k || v === Rw * p) return 'one-part'; if (v === Rw + k) return 'adds-sides'; var g = Math.abs(v - Rw * k); if (g === 1 || g === Rw) return 'slip'; return 'count-error'; }, tips);
      q.explain = { steps: ['Both parts are ' + Rw + ' m wide.', 'The part with the question mark is ' + Rw + ' m by ' + k + ' m.', X(Rw, k) + ' = ' + sq(Rw * k) + '.'] };
    } else {
      tips = { 'one-part': 'Both parts have ' + Rw + ' rows. Find ' + X(Rw, p) + ' and ' + X(Rw, k) + ', then add both.',
        'adds-sides': 'Area is rows of squares. Multiply the sides, do not add them.', 'area-perimeter': 'That goes around the edge. Area counts the squares inside both parts.',
        'slip': 'So close! Add the parts again: ' + Rw * p + ' + ' + Rw * k + '.', 'count-error': 'Find each part: ' + X(Rw, p) + ' = ' + Rw * p + ' and ' + X(Rw, k) + ' = ' + Rw * k + '. Then add.' };
      dialQ(q, T0, function (v) {
        if (v === Rw * p + k || v === Rw * k + p || v === Rw * p || v === Rw * k || v === p * k) return 'one-part';
        if (v === Rw + C) return 'adds-sides'; if (v === 2 * (Rw + C)) return 'area-perimeter';
        var g = Math.abs(v - T0); if (g === 1 || g === Rw) return 'slip'; return 'count-error';
      }, tips);
      q.explain = { steps: ['Both parts keep all ' + Rw + ' rows.', X(Rw, p) + ' = ' + Rw * p + ' and ' + X(Rw, k) + ' = ' + Rw * k + '.', Rw * p + ' + ' + Rw * k + ' = ' + sq(T0) + '.'] };
    }
    var qm = form === 'part' ? ['', '?'] : null;
    setFig(q, cutH(Rw, C, p, { ins: qm }), cutH(Rw, C, p, { grid: true, ins: qm }), 'Show the squares', cutH(Rw, C, p, { grid: true, ins: [Rw * p, Rw * k], cap: form === 'part' ? X(Rw, k) + ' = ' + sq(Rw * k) : Rw * p + ' + ' + Rw * k + ' = ' + sq(T0) }));
    return q;
  }
  function splitBoard(q, R) {
    var Rw, C, p; do { Rw = ri(3, 5, R); C = ri(6, 8, R); p = 4; } while (Rw === q.R && C === q.C);
    var k = C - p, u = 30, W = C * u, H = Rw * u, x0 = 300 - W / 2, y0 = 80, xc = x0 + p * u, part = q.kind === 'split-part', steps = [];
    steps.push({ say: (part ? 'A ' + Rw + ' m by ' + C + ' m plot is cut in two. What is the area of the ' + Rw + ' m by ' + k + ' m part?' : 'A plot is ' + Rw + ' m by ' + C + ' m. Let’s cut it in two to find its area.'), ink: [title(Rw + ' m by ' + C + ' m, cut in two'), rectInk(x0, y0, W, H), { t: 'line', x1: xc, y1: y0 - 6, x2: xc, y2: y0 + H + 6, cls: 'cross' }, T(x0 + p * u / 2, y0 - 10, p + ' m', 'small'), T(xc + k * u / 2, y0 - 10, k + ' m', 'small'), T(x0 - 30, y0 + H / 2 + 8, Rw + ' m', 'small')] });
    steps.push({ say: 'The left part is ' + Rw + ' rows of ' + p + ': ' + X(Rw, p) + ' = ' + Rw * p + '.', ink: [rectInk(x0, y0, p * u, H, FILL_A)].concat(gridInk(x0, y0, p, Rw, u), [T(x0 + p * u / 2, y0 + H + 34, X(Rw, p) + ' = ' + Rw * p, 'small')]) });
    steps.push({ say: 'The right part keeps all ' + Rw + ' rows too: ' + X(Rw, k) + ' = ' + Rw * k + '.', ink: [rectInk(xc, y0, k * u, H, FILL_B)].concat(gridInk(xc, y0, k, Rw, u), [T(xc + k * u / 2 + 20, y0 + H + 62, X(Rw, k) + ' = ' + Rw * k, 'small')]) });
    steps.push({ say: 'Not just ' + k + '. The small part is ' + Rw + ' rows of ' + k + '.', ink: wrong(130, 300, 'just ' + k) });
    if (!part) steps.push({ say: 'Add the parts: ' + Rw * p + ' + ' + Rw * k + ' = ' + Rw * C + ', the same as ' + X(Rw, C) + '.', ink: [fin(Rw * p + ' + ' + Rw * k + ' = ' + Rw * C + ' square m', 330)] });
    else steps.push({ say: 'The part is ' + Rw * k + ' square metres.', ink: [fin(Rw * k + ' square metres', 330)] });
    return tidy({ title: 'Cut it into two rectangles', steps: steps });
  }
  function splitAudit(q) {
    var want = q.kind === 'split-part' ? rep(q.R, q.k) : rep(q.R, q.p) + rep(q.R, q.k);
    if (q.ans !== want || (q.kind !== 'split-part' && q.ans !== count(rp(0, 0, q.C, q.R)))) return 'answer ' + q.ans;
    if (q.p + q.k !== q.C) return 'parts do not make the side';
    var r = SR[q.lv]; if (q.R < r[0] || q.R > r[1] || q.C < r[2] || q.C > r[3]) return 'sides out of range';
    if (q.kind === 'split-part' && q.detect(q.k) !== 'one-part') return 'just the length not read as one-part';
    if (q.kind !== 'split-part' && q.detect(q.R * q.p + q.k) !== 'one-part') return 'one part only not read as one-part';
    if ((q.lv === 4) !== (q.kind === 'split-know')) return q.kind + ' at level ' + q.lv;
    return modelAudit(q);
  }

  /* ================= L SIDES: the unlabelled side of an L shape ================= */
  function lsMake(lv, R) {
    var gold = lv === 4, s = lGen(lv, R, R() < 0.5), side = gold ? pick([4, 5], R) : pick([1, 2], R);
    var show = side === 4 ? [0, 2, 3, 5] : side === 5 ? [0, 1, 3, 4] : [0, 3, 4, 5], ans = s.sides[side];
    var q = base('lsides', gold ? 'lsides-sum' : 'lsides', lv, s.pts.join('|') + '-' + side), tips;
    q.s = s; q.side = side; q.labelled = show; /* not q.show: the runner calls q.show(x) to format answers */ q.main = lv >= 3;
    q.text = gold ? pick(['This majlis floor', 'A courtyard in Riyadh', 'This classroom', 'A garden in Nairobi'], R) + ' is an L shape. How long is the side with the question mark, in metres?' : 'How long is the side with the question mark, in metres?';
    q.say = sp(q.text);
    var parts = { 1: [s.d, s.d - s.b], 2: [s.c, s.a], 4: [s.a, s.c - s.a], 5: [s.b, s.d - s.b] }[side];
    var how = { 1: 'The left side is ' + s.d + ' m. Take away the ' + (s.d - s.b) + ' m side across: ' + s.d + ' − ' + (s.d - s.b) + ' = ' + s.b + '.',
      2: 'The bottom is ' + s.c + ' m. The top takes ' + s.a + ' m of it: ' + s.c + ' − ' + s.a + ' = ' + (s.c - s.a) + '.',
      4: 'The bottom is as long as the two top sides together: ' + s.a + ' + ' + (s.c - s.a) + ' = ' + s.c + '.',
      5: 'The left side is as tall as the two right sides together: ' + s.b + ' + ' + (s.d - s.b) + ' = ' + s.d + '.' }[side];
    tips = { 'missing-sides': side <= 2 ? 'That is a whole side, not the missing part. ' + how : 'That is only one part of the side. ' + how, 'slip': 'So close! ' + how, 'count-error': how };
    dialQ(q, ans, function (v) { if (parts.indexOf(v) >= 0) return 'missing-sides'; if (Math.abs(v - ans) === 1) return 'slip'; return 'count-error'; }, tips);
    q.explain = { steps: side <= 2 ? ['Look at the sides across from the question mark.', how.split('. ')[0] + '.', 'The side is ' + ans + ' m.'] : ['The side is made of two shorter sides.', side === 4 ? s.a + ' + ' + (s.c - s.a) + ' = ' + s.c + '.' : s.b + ' + ' + (s.d - s.b) + ' = ' + s.d + '.', 'The side is ' + ans + ' m.'] };
    var shown = [0, 1, 2, 3, 4, 5];
    setFig(q, lH(s, { show: show, q: side }), lH(s, { show: show, q: side, grid: true }), 'Show the squares', lH(s, { show: shown, grid: true, cap: 'The side is ' + ans + ' m' }));
    return q;
  }
  function lPath(x0, y0, u, s) { return { t: 'path', d: 'M ' + s.pts.map(function (p) { return (x0 + p[0] * u) + ' ' + (y0 + p[1] * u); }).join(' L ') + ' Z', cls: '' }; }
  function lLabels(x0, y0, u, s, which, cls) {
    var pos = [[x0 + s.a * u / 2, y0 - 10], [x0 + s.a * u + 26, y0 + Math.min(s.b * u / 2, 20) + 8], [x0 + s.c * u - 24, y0 + s.b * u - 10], [x0 + s.c * u + 28, y0 + (s.b + s.d) / 2 * u + 8], [x0 + s.c * u / 2, y0 + s.d * u + 26], [x0 - 30, y0 + s.d * u / 2 + 8]];
    return which.map(function (i) { return T(pos[i][0], pos[i][1], s.sides[i] + ' m', cls || 'small'); });
  }
  function lBoardShape(q, R) { var s, g = 0; do { s = lGen(2, R, false); g++; } while (g < 200 && (s.c > 7 || s.d > 5 || s.c - s.a < 3 || (q.s && s.A === q.s.A))); if (s.c > 7 || s.d > 5 || s.c - s.a < 3) s = L(3, 2, 7, 5); return s; }
  function lsBoard(q, R) {
    var s = lBoardShape(q, R), u = 28, x0 = 300 - s.c * u / 2, y0 = 80, side = q.side > 2 ? 4 : 2, steps = [];  // (y0: the top side's label clear of the title)
    var show = side === 4 ? [0, 2, 3, 5] : [0, 3, 4, 5];
    steps.push({ say: 'Two sides of this L shape have no length. Let’s find the ' + (side === 4 ? 'bottom.' : 'short flat side.'), ink: [title('Find the missing side'), lPath(x0, y0, u, s)].concat(lLabels(x0, y0, u, s, show)) });
    if (side === 2) {
      steps.push({ say: 'The bottom is ' + s.c + ' m. The top is ' + s.a + ' m, right above part of it.', ink: [{ t: 'line', x1: x0, y1: y0 + s.d * u + 4, x2: x0 + s.c * u, y2: y0 + s.d * u + 4, cls: 'hop' }, { t: 'line', x1: x0, y1: y0 - 2, x2: x0 + s.a * u, y2: y0 - 2, cls: 'hop back' }] });
      steps.push({ say: 'What is left of the bottom is the missing side: ' + s.c + ' − ' + s.a + ' = ' + (s.c - s.a) + '.', ink: lLabels(x0, y0, u, s, [2], 'small good').concat([T(300, y0 + s.d * u + 62, s.c + ' − ' + s.a + ' = ' + (s.c - s.a), 'lab')]) });
      steps.push({ say: 'Not ' + s.c + '. That is the whole bottom, not the missing part.', ink: wrong(120, 300, s.c + ' m') });
      steps.push({ say: 'The missing side is ' + (s.c - s.a) + ' m.', ink: [fin((s.c - s.a) + ' m', 330)] });
    } else {
      steps.push({ say: 'The bottom runs under the top and the short flat side together.', ink: [{ t: 'line', x1: x0, y1: y0 - 2, x2: x0 + s.a * u, y2: y0 - 2, cls: 'hop' }, { t: 'line', x1: x0 + s.a * u, y1: y0 + s.b * u - 2, x2: x0 + s.c * u, y2: y0 + s.b * u - 2, cls: 'hop back' }] });
      steps.push({ say: 'So the bottom is ' + s.a + ' + ' + (s.c - s.a) + ' = ' + s.c + '.', ink: lLabels(x0, y0, u, s, [4], 'small good').concat([T(300, y0 + s.d * u + 62, s.a + ' + ' + (s.c - s.a) + ' = ' + s.c, 'lab')]) });
      steps.push({ say: 'Not ' + (s.c - s.a) + '. That is only one part of the bottom.', ink: wrong(120, 300, (s.c - s.a) + ' m') });
      steps.push({ say: 'The bottom is ' + s.c + ' m.', ink: [fin(s.c + ' m', 330)] });
    }
    return tidy({ title: 'Sides from the sides across', steps: steps });
  }
  function lsAudit(q) {
    var s = q.s, want = { 1: s.d - (s.d - s.b), 2: s.c - s.a, 4: s.a + (s.c - s.a), 5: s.b + (s.d - s.b) }[q.side];
    var xs = s.pts.map(function (p) { return p[0]; }), ys = s.pts.map(function (p) { return p[1]; });
    if (Math.max.apply(null, xs) !== s.c || Math.max.apply(null, ys) !== s.d) return 'shape size';
    if (q.ans !== want) return 'answer ' + q.ans;
    if (q.labelled.indexOf(q.side) >= 0) return 'the asked side is labelled';
    if ((q.lv === 4) !== (q.side > 2)) return 'side ' + q.side + ' at level ' + q.lv;
    var r = LR[q.lv]; if (s.c < r[0] || s.c > r[1] || s.d < r[2] || s.d > r[3]) return 'shape out of range';
    return modelAudit(q);
  }

  /* ================= L SHAPE: split into two rectangles and add ================= */
  var L_CTX = ['A courtyard in Riyadh', 'The AISR library floor', 'A majlis', 'A garden in Nairobi', 'A room in Seoul', 'A stage in Madrid'];
  function lTips(s) {
    var one = X(s.a, s.d) + ' = ' + s.p1 + ' and ' + X(s.c - s.a, s.d - s.b) + ' = ' + s.p2;
    return { 'double-overlap': 'Those two rectangles overlap, so the corner is counted twice. Use one cut: ' + one + '.',
      'missing-sides': 'It is not a whole ' + s.c + ' by ' + s.d + ' rectangle: a corner is missing. Split it: ' + one + '.',
      'area-perimeter': s.P + ' is the way around the edge. Area counts the squares inside. Split it: ' + one + '.',
      'adds-sides': 'Adding the sides gives a length. Multiply each rectangle’s sides: ' + one + '.',
      'slip': 'So close! Add the two areas again: ' + s.p1 + ' + ' + s.p2 + '.', 'count-error': 'Split it with one cut: ' + one + '. Then add.' };
  }
  function lDetect(s) { return function (v) { if (v === s.dbl) return 'double-overlap'; if (v === s.bb) return 'missing-sides'; if (v === s.P) return 'area-perimeter'; if (v === s.lab) return 'adds-sides'; if (Math.abs(v - s.A) === 1) return 'slip'; return 'count-error'; }; }
  function lSteps(s) { return [X(s.a, s.d) + ' = ' + s.p1 + '.', X(s.c - s.a, s.d - s.b) + ' = ' + s.p2 + '.', s.p1 + ' + ' + s.p2 + ' = ' + sq(s.A) + '.']; }
  function lshMake(lv, R) {
    var s = lGen(lv, R, R() < 0.5), q = base('lshape', lv === 4 ? 'lshape-gold' : 'lshape', lv, s.pts.join('|')), all = [0, 1, 2, 3, 4, 5];
    q.s = s; q.main = lv >= 3;
    if (lv < 3) q.text = 'The cut makes two rectangles. What is the area of the whole shape, in square metres?';
    else if (lv === 3) q.text = 'What is the area of this shape, in square metres? Split it into two rectangles.';
    else { var c = pick(L_CTX, R); q.key += '-' + c; q.text = c + ' has this L shape. How many square metres of floor does it have?'; }
    q.say = sp(q.text);
    dialQ(q, s.A, lDetect(s), lTips(s));
    q.explain = { steps: lSteps(s) };
    var main = lv < 3 ? lH(s, { show: all, split: true }) : lH(s, { show: [0, 3, 4, 5] });
    setFig(q, main, lH(s, { show: all, split: true, grid: true }), 'Show the squares', lH(s, { show: all, split: true, grid: true, parts: true, cap: s.p1 + ' + ' + s.p2 + ' = ' + sq(s.A) }));
    return q;
  }
  function lshBoard(q, R) {
    var s = lBoardShape(q, R), u = 28, x0 = 300 - s.c * u / 2, y0 = 80, xa = x0 + s.a * u, steps = [];  // (y0: the top side's label clear of the title)
    steps.push({ say: 'What is the area of this L shape?', ink: [title('Area of an L shape'), lPath(x0, y0, u, s)].concat(lLabels(x0, y0, u, s, [0, 3, 4, 5])) });
    steps.push({ say: 'Find the missing sides first: ' + s.d + ' − ' + (s.d - s.b) + ' = ' + s.b + ', and ' + s.c + ' − ' + s.a + ' = ' + (s.c - s.a) + '.', ink: lLabels(x0, y0, u, s, [1, 2], 'small good') });
    steps.push({ say: 'One cut makes two rectangles. The tall one is ' + X(s.a, s.d) + ' = ' + s.p1 + '.', ink: [rectInk(x0, y0, s.a * u, s.d * u, FILL_A), { t: 'line', x1: xa, y1: y0 + s.b * u, x2: xa, y2: y0 + s.d * u, cls: 'cross' }, T(x0 + s.a * u / 2, y0 + s.d * u / 2 + 8, String(s.p1), 'lab')] });
    steps.push({ say: 'The other one is ' + X(s.c - s.a, s.d - s.b) + ' = ' + s.p2 + '.', ink: [rectInk(xa, y0 + s.b * u, (s.c - s.a) * u, (s.d - s.b) * u, FILL_B), T(xa + (s.c - s.a) * u / 2, y0 + (s.b + s.d) / 2 * u + 8, String(s.p2), 'lab')] });
    steps.push({ say: 'Not ' + X(s.c, s.d) + ' = ' + s.bb + '. The corner is missing, so it is not a whole rectangle.', ink: wrong(110, 300, X(s.c, s.d)) });
    steps.push({ say: 'Add the two parts: ' + s.p1 + ' + ' + s.p2 + ' = ' + s.A + ' square metres.', ink: [T(390, 304, s.p1 + ' + ' + s.p2 + ' = ' + s.A + ' square m', 'lab good')] });
    return tidy({ title: 'Split, multiply, add', steps: steps });
  }
  function lShapeAudit(s) {
    var n = count(s.pts);
    if (n !== s.A) return 'area ' + s.A + ' but ' + n + ' squares';
    if (!lOk(s)) return 'L values collide';
    return '';
  }
  function lshAudit(q) {
    var e = lShapeAudit(q.s); if (e) return e;
    if (q.ans !== count(q.s.pts)) return 'answer ' + q.ans;
    if (q.detect(q.s.dbl) !== 'double-overlap' || q.detect(q.s.bb) !== 'missing-sides') return 'overlap or whole rectangle not read as the lesson tags';
    var r = LR[q.lv]; if (q.s.c < r[0] || q.s.c > r[1] || q.s.d < r[2] || q.s.d > r[3]) return 'shape out of range';
    if ((q.lv === 4) !== (q.kind === 'lshape-gold')) return q.kind + ' at level ' + q.lv;
    return modelAudit(q);
  }

  /* ================= OVERLAP: who is right about an L shape? ================= */
  var OV_FORMS = { 1: ['double-overlap', 'missing-sides'], 2: ['double-overlap', 'missing-sides', 'area-perimeter'], 3: ['double-overlap', 'missing-sides', 'area-perimeter', 'adds-sides'], 4: ['double-overlap', 'missing-sides', 'area-perimeter', 'adds-sides', 'neither'] };
  function ovVal(s, f) { return f === 'double-overlap' ? s.dbl : f === 'missing-sides' ? s.bb : f === 'area-perimeter' ? s.P : s.lab; }
  function ovMake(lv, R) {
    var form = pick(OV_FORMS[lv], R), forms = form === 'neither' ? shuffle(['double-overlap', 'missing-sides', 'area-perimeter'], R).slice(0, 2) : [form];
    var s = lGen(Math.min(lv, 3), R, R() < 0.5), nm = twoNames(R), says, tags;
    if (form === 'neither') { says = [ovVal(s, forms[0]), ovVal(s, forms[1])]; tags = forms.slice(); }
    else { var first = R() < 0.5; says = first ? [ovVal(s, form), s.A] : [s.A, ovVal(s, form)]; tags = first ? [form, null] : [null, form]; }
    var q = base('overlap', 'ov-' + form, lv, s.pts.join('|') + '-' + says.join('-')), all = [0, 1, 2, 3, 4, 5];
    q.s = s; q.says = says; q.main = lv >= 3;
    q.text = nm[0] + ' says the area of this shape is ' + says[0] + ' square metres. ' + nm[1] + ' says ' + says[1] + ' square metres. Who is right?';
    q.say = sp(q.text);
    var wrongTag = form === 'neither' ? null : form;
    choiceQ(q, [{ t: nm[0], ok: says[0] === s.A, tag: tags[0] }, { t: nm[1], ok: says[1] === s.A, tag: tags[1] }, { t: 'Neither', ok: form === 'neither', tag: wrongTag }], R, true);
    var tips = lTips(s); q.tip = function (t) { return tips[t] || ''; };
    var right = form === 'neither' ? 'Neither of them is right.' : (says[0] === s.A ? nm[0] : nm[1]) + ' is right.';
    q.explain = { steps: [X(s.a, s.d) + ' = ' + s.p1 + ' and ' + X(s.c - s.a, s.d - s.b) + ' = ' + s.p2 + '.', s.p1 + ' + ' + s.p2 + ' = ' + sq(s.A) + '.', right] };
    var main = lv < 3 ? lH(s, { show: all }) : lH(s, { show: [0, 3, 4, 5] });
    var after = forms[0] === 'double-overlap' ? lH(s, { show: all, overlap: true, cap: 'Overlapping rectangles count the red corner twice' }) : lH(s, { show: all, split: true, grid: true, parts: true, cap: s.p1 + ' + ' + s.p2 + ' = ' + sq(s.A) });
    setFig(q, main, lH(s, { show: all, split: true, grid: true }), 'Show the squares', after);
    return q;
  }
  function ovBoard(q, R) {
    var form = q.kind.slice(3); if (form === 'neither') form = 'double-overlap';
    var s = lBoardShape(q, R), u = 28, x0 = 300 - s.c * u / 2, y0 = 80, xa = x0 + s.a * u, w = ovVal(s, form), steps = [];
    steps.push({ say: 'Sam says the area of this L shape is ' + w + ' square metres. Is Sam right?', ink: [title('Sam says ' + w), lPath(x0, y0, u, s)].concat(lLabels(x0, y0, u, s, [0, 1, 2, 3, 4, 5])) });
    var why;
    if (form === 'double-overlap') { why = { say: 'Sam added ' + X(s.a, s.d) + ' and ' + X(s.c, s.d - s.b) + '. Those rectangles overlap, so the corner is counted twice.', ink: [rectInk(x0, y0 + s.b * u, s.a * u, (s.d - s.b) * u, 'fill:#F6D4D1;stroke:none'), { t: 'rect', x: Math.round(x0 + 3), y: Math.round(y0 + s.b * u + 3), width: s.c * u - 6, height: (s.d - s.b) * u - 6, cls: 'ring' }] }; }
    else if (form === 'missing-sides') { why = { say: 'Sam did ' + X(s.c, s.d) + ', a whole rectangle. But the top corner is missing.', ink: [{ t: 'rect', x: Math.round(xa), y: y0, width: (s.c - s.a) * u, height: s.b * u, cls: 'ring' }] }; }
    else why = { say: 'Sam added the sides. That goes around the edge. It is a length, not an area.', ink: [{ t: 'path', d: lPath(x0 - 0, y0, u, s).d, cls: 'ring' }] };
    steps.push(why);
    steps.push({ say: 'Use one cut: ' + X(s.a, s.d) + ' = ' + s.p1 + ' and ' + X(s.c - s.a, s.d - s.b) + ' = ' + s.p2 + '.', ink: [{ t: 'line', x1: xa, y1: y0 + s.b * u, x2: xa, y2: y0 + s.d * u, cls: 'cross' }, T(x0 + s.a * u / 2, form === 'double-overlap' ? y0 + s.b * u / 2 + 8 : y0 + s.d * u / 2 + 8, String(s.p1), 'lab'), T(xa + (s.c - s.a) * u / 2, y0 + (s.b + s.d) / 2 * u + 8, String(s.p2), 'lab')] });  // (above the overlap ring's top edge)
    steps.push({ say: s.p1 + ' + ' + s.p2 + ' = ' + s.A + '. Sam is not right.', ink: wrong(110, 304, 'Sam: ' + w).concat([T(420, 304, s.p1 + ' + ' + s.p2 + ' = ' + s.A, 'lab good')]) });
    return tidy({ title: 'Check the answer', steps: steps });
  }
  function ovAudit(q) {
    var e = lShapeAudit(q.s); if (e) return e;
    var A = count(q.s.pts), right = q.says.indexOf(A);
    if (q.ans !== (right < 0 ? 2 : right)) return 'right person';
    if (q.says[0] === q.says[1]) return 'both say the same';
    if (OV_FORMS[q.lv].indexOf(q.kind.slice(3)) < 0) return q.kind + ' at level ' + q.lv;
    return modelAudit(q);
  }

  /* ================= BETWEEN: the floor left around a rug ================= */
  var BR = { 1: [5, 6, 3, 5], 2: [5, 8, 4, 6], 3: [6, 9, 4, 7], 4: [8, 9, 5, 7] };
  var BET_CTX = [['rug', 'floor', 'floor is not covered'], ['fountain', 'school courtyard', 'courtyard is left for tiles'], ['store', 'date-farm plot', 'land is left for palms'], ['sandpit', 'playground', 'playground is left for grass'], ['stage', 'hall', 'floor is left for chairs']];
  function betNums(lv, R, two) {
    var r = BR[lv];
    for (var g = 0; g < 500; g++) {
      var W = ri(r[0], r[1], R), H = ri(r[2], r[3], R), rugs = [];
      if (!two) { var w = ri(2, Math.min(3, W - 3), R), h = ri(1, Math.min(3, H - 1), R); rugs.push({ x: ri(1, W - w - 1, R), y: ri(1, H - h, R), w: w, h: h }); }
      else { var w1 = ri(2, 3, R), h1 = ri(1, 3, R), w2 = ri(2, 3, R), h2 = ri(1, 3, R); if (w1 + w2 + 4 > W || (w1 === w2 && h1 === h2)) continue; rugs.push({ x: 1, y: ri(1, H - h1, R), w: w1, h: h1 }, { x: ri(w1 + 3, W - w2 - 1, R), y: ri(1, H - h2, R), w: w2, h: h2 }); if (rugs[1].x < w1 + 3) continue; }
      var cov = rugs.reduce(function (t, x) { return t + x.w * x.h; }, 0), ans = W * H - cov, sumR = rugs.reduce(function (t, x) { return t + x.w + x.h; }, 0);
      var wr = two ? [W * H, W * H - rugs[0].w * rugs[0].h, W * H - rugs[1].w * rugs[1].h, cov, 2 * (W + H), W + H] : [W * H, cov, 2 * (W + H) - 2 * sumR, 2 * (W + H), (W + H) - sumR, W + H];
      if (distinct(wr) && wr.indexOf(ans) < 0 && wr.every(function (v) { return Math.abs(v - ans) !== 1; })) return { W: W, H: H, rugs: rugs, ans: ans, cov: cov, sumR: sumR };
    }
    return two ? { W: 9, H: 6, rugs: [{ x: 0, y: 2, w: 2, h: 3 }, { x: 5, y: 1, w: 3, h: 2 }], ans: 42, cov: 12, sumR: 10 } : { W: 6, H: 5, rugs: [{ x: 1, y: 2, w: 3, h: 2 }], ans: 24, cov: 6, sumR: 5 };
  }
  function betMake(lv, R) {
    var two = lv === 4, n = betNums(lv, R, two), W = n.W, H = n.H, rg = n.rugs, k = Math.floor(R() * BET_CTX.length), cx = BET_CTX[k], q = base('between', two ? 'between-two' : 'between', lv, W + 'x' + H + '-' + rg.map(function (r) { return r.w + 'x' + r.h + '@' + r.x + ',' + r.y; }).join('+'));
    q.W = W; q.H = H; q.rugs = rg; q.key += '-' + k;
    if (two) q.text = 'A ' + W + ' m by ' + H + ' m hall has two mats: ' + rg[0].w + ' m by ' + rg[0].h + ' m and ' + rg[1].w + ' m by ' + rg[1].h + ' m. How many square metres of floor are not covered?';
    else if (lv < 3) q.text = 'A ' + cx[0] + ' takes up part of this ' + cx[1] + '. How many square metres of ' + cx[2] + '?';
    else q.text = 'A ' + rg[0].w + ' m by ' + rg[0].h + ' m ' + cx[0] + ' takes up part of a ' + W + ' m by ' + H + ' m ' + cx[1] + '. How many square metres of ' + cx[2] + '?';
    q.say = sp(q.text);
    var cov = rg.map(function (r) { return X(r.w, r.h) + ' = ' + r.w * r.h; }).join(', ');
    var tips = { 'one-part': two ? 'Find the whole floor, then take away both mats: ' + cov + '.' : 'Find the whole ' + cx[1] + ', then take away the ' + cx[0] + ': ' + X(W, H) + ' − ' + X(rg[0].w, rg[0].h) + '.',
      'area-perimeter': 'That uses the edges. Area counts the squares inside: ' + X(W, H) + ' = ' + W * H + ', then take away ' + n.cov + '.',
      'adds-sides': 'Adding sides gives a length. Multiply: ' + X(W, H) + ' = ' + W * H + ', then take away ' + n.cov + '.',
      'slip': 'So close! Take away again: ' + W * H + ' − ' + n.cov + '.', 'count-error': 'Whole: ' + X(W, H) + ' = ' + W * H + '. Covered: ' + n.cov + '. Then ' + W * H + ' − ' + n.cov + '.' };
    dialQ(q, n.ans, function (v) {
      if (v === W * H || v === n.cov || (two && (v === W * H - rg[0].w * rg[0].h || v === W * H - rg[1].w * rg[1].h))) return 'one-part';
      if (v === 2 * (W + H) || (!two && v === 2 * (W + H) - 2 * n.sumR)) return 'area-perimeter';
      if (v === W + H || (!two && v === W + H - n.sumR)) return 'adds-sides';
      if (Math.abs(v - n.ans) === 1) return 'slip'; return 'count-error';
    }, tips);
    q.explain = { steps: ['The whole: ' + X(W, H) + ' = ' + W * H + '.', (two ? 'The mats: ' : 'The ' + cx[0] + ': ') + cov + '.', W * H + ' − ' + n.cov + ' = ' + sq(n.ans) + '.'] };
    setFig(q, betH(W, H, rg), betH(W, H, rg, { grid: true }), 'Show the squares', betH(W, H, rg, { grid: true, cap: W * H + ' − ' + n.cov + ' = ' + sq(n.ans) }));
    return q;
  }
  function betBoard(q, R) {
    var W, H, w, h; do { W = ri(6, 8, R); H = ri(4, 5, R); w = ri(2, 3, R); h = 2; } while (W === q.W && H === q.H);
    var u = 30, x0 = 300 - W * u / 2, y0 = 76, rx = x0 + u, ry = y0 + u, steps = [];
    steps.push({ say: 'A ' + w + ' m by ' + h + ' m rug lies on a ' + W + ' m by ' + H + ' m floor. How much floor is not covered?', ink: [title('Floor left around a rug'), rectInk(x0, y0, W * u, H * u), T(300, y0 - 10, W + ' m', 'small'), T(x0 + W * u + 30, y0 + H * u / 2 + 8, H + ' m', 'small')] });
    steps.push({ say: 'The whole floor is ' + X(W, H) + ' = ' + W * H + ' square metres.', ink: gridInk(x0, y0, W, H, u).concat([T(150, y0 + H * u + 44, X(W, H) + ' = ' + W * H, 'small')]) });
    steps.push({ say: 'The rug covers ' + X(w, h) + ' = ' + w * h + ' squares.', ink: [rectInk(rx, ry, w * u, h * u, FILL_B), rectInk(rx, ry, w * u, h * u), T(450, y0 + H * u + 44, 'rug: ' + X(w, h) + ' = ' + w * h, 'small')] });
    steps.push({ say: 'Not ' + W * H + '. We must take the rug away.', ink: wrong(120, 316, String(W * H)) });
    steps.push({ say: 'Take the rug away: ' + W * H + ' − ' + w * h + ' = ' + (W * H - w * h) + ' square metres.', ink: [T(390, 316, W * H + ' − ' + w * h + ' = ' + (W * H - w * h) + ' square m', 'lab good')] });
    return tidy({ title: 'Whole take away the rug', steps: steps });
  }
  function betAudit(q) {
    var n = count(rp(0, 0, q.W, q.H), q.rugs.map(function (r) { return rp(r.x, r.y, r.w, r.h); }));
    if (q.ans !== n) return 'answer ' + q.ans + ' but ' + n + ' squares';
    if (q.rugs.some(function (r) { return r.x < 1 || r.y < 1 || r.x + r.w > q.W - 1 || r.y + r.h > q.H; })) return 'rug off the floor';
    var r = BR[q.lv]; if (q.W < r[0] || q.W > r[1] || q.H < r[2] || q.H > r[3]) return 'floor out of range';
    if ((q.lv === 4) !== (q.kind === 'between-two')) return q.kind + ' at level ' + q.lv;
    if (q.detect(q.W * q.H) !== 'one-part') return 'whole floor not read as one-part';
    return modelAudit(q);
  }

  var fam = {
    rows: { make: rowsMake, board: rowsBoard, audit: rowsAudit },
    area: { make: areaMake, board: areaBoard, audit: areaAudit },
    cover: { make: coverMake, board: coverBoard, audit: coverAudit },
    missing: { make: missMake, board: missBoard, audit: missAudit },
    split: { make: splitMake, board: splitBoard, audit: splitAudit },
    lsides: { make: lsMake, board: lsBoard, audit: lsAudit },
    lshape: { make: lshMake, board: lshBoard, audit: lshAudit },
    overlap: { make: ovMake, board: ovBoard, audit: ovAudit },
    between: { make: betMake, board: betBoard, audit: betAudit }
  };

  // every tip is short, kind and has no em dash; every wrong answer has a tag the lesson knows
  function tagAudit(q) {
    var tags = q.input === 'choice' ? q.choices.map(function (c, i) { return q.detect(i); }) : [q.detect(q.ans + 1), q.ans > 0 ? q.detect(q.ans - 1) : null, q.detect(q.ans + 10), q.detect(q.ans + 7)];
    for (var i = 0; i < tags.length; i++) {
      if (!tags[i]) continue;
      if (TAGS.indexOf(tags[i]) < 0) return 'unknown tag ' + tags[i];
      var t = q.tip(tags[i]); if (!t || /—/.test(t) || t.length > 240) return 'tip for ' + tags[i] + ': ' + t;
    }
    if (/—/.test(q.text) || /—/.test(q.say)) return 'em dash in text';
    if (/[×÷=]/.test(q.say)) return 'sign left in the spoken text: ' + q.say;
    if (q.explain.steps.length > 3 || q.explain.steps.some(function (s) { return s.length > 90; })) return 'worked steps too long for a phone';
    if (q.input !== 'choice' && !/square (metres|centimetres)/.test(q.text) && q.fam !== 'missing' && q.fam !== 'lsides') return 'no square units in the question';
    return '';
  }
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
  window.G23AreaMul = { lev: lev, fresh: fresh, boardAudit: boardAudit, fam: fam, skill: skill, tagAudit: tagAudit };
})();
