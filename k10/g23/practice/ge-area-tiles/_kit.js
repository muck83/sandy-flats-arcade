/* Shared kit for the ge-area-tiles Practice to 100 skills (g23/practice/ge-area-tiles/*.js): area as the number of unit
   squares that cover a shape with no gaps and no overlaps (3.MD.5, 3.MD.6, 2.G.2). Exposed as window.G23AreaTiles.
   It holds the question makers of every family (cover, count, units, sizes, rows, same, finish, mistake) so each skill
   file and the mixed review make the same questions, plus the pictures, the lesson's misconception tags, kind tips to
   the child, worked steps and the whiteboard sketches.
   Pictures: the lesson's own figures (g23/modules/ge-area-tiles.js with g23/modules/_geo-common.js): mats tiled edge
   to edge, with gaps or with overlaps; shapes covered by unit squares; big and small squares; a rectangle with its
   first row and column drawn; a part-tiled shape. They are SVG strings drawn here (the practice page does not load the
   lesson helpers), so the checker runs without a DOM. Every area is found twice: from the corners (the shoelace rule)
   for the key, and by counting the squares inside in audit(q).
   Tags are the lesson's: area-perimeter, gaps-overlaps, adds-sides, unit-size, count-error, and slip for a near miss.
   Levels follow PRACTICE-BRIEF.md. The picture is usually the question, so the help fades instead: level 1 (score
   0-39) shows the help (rows coloured, gaps marked, the empty squares outlined, small squares drawn inside the big ones,
   the square units named), level 2 (40-69) puts it behind a reveal button, level 3 (70-89) is the plain picture or
   words, gold (90-100) uses contexts, shapes drawn on squared paper and harder forms. After a miss, explain.fig shows
   the helped picture. fam[x].make(lv, R) -> question; fam[x].board(q, R) -> worked example on a different shape of the
   same kind; fam[x].audit(q) -> '' or what is wrong. Ideas for tiling and counting only: multiplying side lengths is
   the next module (ge-area-multiply). Our own wording: no IXL text. */
(function () {
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function lev(score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; }
  function aidFor(lv) { return lv === 1 ? 'shown' : lv === 2 ? 'reveal' : 'none'; }
  function fresh(gen, R, recent) { for (var g = 0; g < 120; g++) { var q = gen(R); if (q && recent.indexOf(q.key) < 0) return q; } return gen(R); }
  var NAMES = ['Noura', 'Omar', 'Ji-woo', 'Mateo', 'Aisha', 'Sofia', 'Yousef', 'Priya', 'Kwame', 'Lina', 'Hiro', 'Fatima', 'Leo', 'Amara', 'Ravi', 'Zainab', 'Chen', 'Maya', 'Arjun', 'Daniel', 'Faisal', 'Reem', 'Kofi', 'Mei'];
  function twoNames(R) { var a = pick(NAMES, R), b; do { b = pick(NAMES, R); } while (b === a); return [a, b]; }
  function sp(t) { return String(t).replace(/ × /g, ' times ').replace(/ \+ /g, ' plus ').replace(/ − /g, ' minus ').replace(/ = /g, ' equals ').replace(/square cm\b/g, 'square centimetres').replace(/square m\b/g, 'square metres'); }
  function sq(n) { return n + (n === 1 ? ' square' : ' squares'); }
  var TAGS = ['area-perimeter', 'gaps-overlaps', 'adds-sides', 'unit-size', 'count-error', 'slip'];

  /* ---------- shapes on squared paper (corners in whole units) ---------- */
  function rectPts(x, y, w, h) { return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; }
  function bbox(p) { var xs = p.map(function (q) { return q[0]; }), ys = p.map(function (q) { return q[1]; }); return { x: Math.min.apply(null, xs), y: Math.min.apply(null, ys), w: Math.max.apply(null, xs) - Math.min.apply(null, xs), h: Math.max.apply(null, ys) - Math.min.apply(null, ys) }; }
  function shoelace(p) { var s = 0; p.forEach(function (a, i) { var b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; }); return Math.abs(s) / 2; }
  function inside(p, x, y) { var c = false; for (var i = 0, j = p.length - 1; i < p.length; j = i++) { var a = p[i], b = p[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
  function cellsOf(p) { var b = bbox(p), out = []; for (var y = b.y; y < b.y + b.h; y++) for (var x = b.x; x < b.x + b.w; x++) if (inside(p, x + 0.5, y + 0.5)) out.push([x, y]); return out; }
  function perimOf(p) { return p.reduce(function (s, a, i) { var b = p[(i + 1) % p.length]; return s + Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]); }, 0); }
  function edgeCount(p) { return cellsOf(p).filter(function (c) { return [[1, 0], [-1, 0], [0, 1], [0, -1]].some(function (d) { return !inside(p, c[0] + d[0] + 0.5, c[1] + d[1] + 0.5); }); }).length; }
  function rowCounts(p) { var b = bbox(p), cs = cellsOf(p), out = []; for (var y = b.y; y < b.y + b.h; y++) out.push(cs.filter(function (c) { return c[1] === y; }).length); return out; }
  // a shape of a kind: R rectangle, L (a corner cut off), U (a notch in one side), T (a step on each side), then flipped
  function genShape(R, w, h, kind) {
    var p;
    if (kind === 'L') { var nw = ri(1, w - 1, R), nh = ri(1, h - 1, R); p = [[nw, 0], [w, 0], [w, h], [0, h], [0, nh], [nw, nh]]; }
    else if (kind === 'U') { var uw = ri(1, w - 2, R), a = ri(1, w - uw - 1, R), uh = ri(1, h - 1, R); p = [[0, 0], [a, 0], [a, uh], [a + uw, uh], [a + uw, 0], [w, 0], [w, h], [0, h]]; }
    else if (kind === 'T') { var m = ri(1, w - 2, R), b = ri(1, w - m - 1, R), th = ri(1, h - 1, R); p = [[b, 0], [b + m, 0], [b + m, th], [w, th], [w, h], [0, h], [0, th], [b, th]]; }
    else p = rectPts(0, 0, w, h);
    var fx = R() < 0.5, fy = R() < 0.5;
    return p.map(function (q) { return [fx ? w - q[0] : q[0], fy ? h - q[1] : q[1]]; });
  }
  // area, perimeter and edge count must differ (so each wrong answer reads as one idea); rectangles also keep w + h apart
  function goodCount(p) {
    var A = shoelace(p), P = perimOf(p), E = edgeCount(p), b = bbox(p);
    if (A === P || A === E || P === E || A > 99 || A < 6 || Math.abs(A - P) === 1 || Math.abs(A - E) === 1) return false;
    if (p.length === 4 && (b.w + b.h === A || b.w + b.h - 1 === A || Math.abs(b.w + b.h - A) <= 1)) return false;
    return true;
  }
  function shapeIn(R, wr, hr, kinds, cond) {
    for (var g = 0; g < 500; g++) { var k = pick(kinds, R), w = ri(wr[0], wr[1], R), h = ri(hr[0], hr[1], R); if (k !== 'R' && w < 3) continue; var p = genShape(R, w, h, k); if (goodCount(p) && (!cond || cond(p))) return { p: p, kind: k }; }
    return { p: rectPts(0, 0, 5, 3), kind: 'R' };
  }
  function pkey(p) { return p.map(function (q) { return q.join('.'); }).join('_'); }

  /* ---------- pictures (SVG strings; the lesson's look) ---------- */
  var COL = { a: ['#DCEAF7', '#6C9BC6'], b: ['#FBE7BE', '#B88A35'], g: ['#D8EFE2', '#398266'], r: ['#F6D4D1', '#B3261E'], m: ['#FFF9EC', '#B88A35'], e: ['#FFFFFF', '#7A8794'] };
  function f1(x) { return Math.round(x * 10) / 10; }
  function narrow() { return typeof window !== 'undefined' && window.innerWidth > 0 && window.innerWidth < 520; }
  // o: w, h, u, poly, mat, grid, cells [x, y, colour, 'd' dashed], tiles [x, y, w, h, colour, 'x' marked], inner (thin dashed lines), rows (counts at the right)
  function F(o) {
    var W = o.w, H = o.h, u = o.u || 26, pad = 6, padR = o.rows ? 34 : 0, vw = Math.round(W * u + 2 * pad + padR), vh = Math.round(H * u + 2 * pad);
    function X(x) { return f1(pad + x * u); } function Y(y) { return f1(pad + y * u); }
    function pts(p) { return p.map(function (q) { return X(q[0]) + ',' + Y(q[1]); }).join(' '); }
    var s = '<svg viewBox="0 0 ' + vw + ' ' + vh + '" width="' + vw + '" height="' + vh + '" role="img" aria-label="' + (o.alt || 'A shape on squared paper') + '" style="max-width:100%;height:auto;display:block;margin:0 auto">';
    if (o.mat && o.poly) s += '<polygon points="' + pts(o.poly) + '" fill="' + COL[o.mat][0] + '"/>';
    if (o.grid) { for (var gx = 0; gx <= W; gx++) s += '<line x1="' + X(gx) + '" y1="' + Y(0) + '" x2="' + X(gx) + '" y2="' + Y(H) + '" stroke="#CFC8B8" stroke-width="1"/>'; for (var gy = 0; gy <= H; gy++) s += '<line x1="' + X(0) + '" y1="' + Y(gy) + '" x2="' + X(W) + '" y2="' + Y(gy) + '" stroke="#CFC8B8" stroke-width="1"/>'; }
    (o.cells || []).forEach(function (c) { var k = COL[c[2] || 'a']; s += '<rect x="' + X(c[0]) + '" y="' + Y(c[1]) + '" width="' + u + '" height="' + u + '" fill="' + k[0] + '" stroke="' + k[1] + '" stroke-width="' + (c[3] === 'd' ? 2 : 1.5) + '"' + (c[3] === 'd' ? ' stroke-dasharray="4 3"' : '') + '/>'; });
    (o.tiles || []).forEach(function (t) { var k = COL[t[4] || 'a']; s += '<rect x="' + X(t[0]) + '" y="' + Y(t[1]) + '" width="' + f1(t[2] * u) + '" height="' + f1(t[3] * u) + '" fill="' + k[0] + '" fill-opacity="0.85" stroke="' + (t[5] === 'x' ? '#B3261E' : k[1]) + '" stroke-width="' + (t[5] === 'x' ? 3 : 2) + '"/>'; });
    (o.inner || []).forEach(function (l) { s += '<line x1="' + X(l[0]) + '" y1="' + Y(l[1]) + '" x2="' + X(l[2]) + '" y2="' + Y(l[3]) + '" stroke="#8A6A2A" stroke-width="1.2" stroke-dasharray="3 3"/>'; });
    if (o.poly) s += '<polygon points="' + pts(o.poly) + '" fill="none" stroke="#254761" stroke-width="3" stroke-linejoin="round"/>';
    // each row's count just after that row's last square (a short row's count is not left out at the far right)
    var ends = {}, y0c = Math.min.apply(null, (o.cells || []).map(function (c) { return c[1]; }).concat([1e9])); (o.cells || []).forEach(function (c) { var k = c[1] - y0c; ends[k] = Math.max(ends[k] || 0, c[0] + 1); });
    (o.rows || []).forEach(function (n, y) { if (n) s += '<text x="' + f1(pad + (ends[y] != null ? ends[y] : W) * u + 8) + '" y="' + f1(Y(y + 0.5) + 6) + '" font-size="17" font-weight="800" fill="#1D4E80">' + n + '</text>'; });
    return s + '</svg>';
  }
  function boxS(svg) { return '<div style="display:inline-block;background:#FFF9EC;border:2px solid #E2DED3;border-radius:16px;padding:8px">' + svg + '</div>'; }
  function rowS(list) { return '<div style="display:flex;gap:14px;justify-content:center;align-items:flex-end;flex-wrap:wrap;background:#FFF9EC;border:2px solid #E2DED3;border-radius:16px;padding:8px">' + list.map(function (x) { return '<figure style="margin:0;text-align:center">' + x[0] + '<figcaption style="font-weight:900;font-size:' + (narrow() ? 15 : 18) + 'px">' + x[1] + '</figcaption></figure>'; }).join('') + '</div>'; }
  function capS(t) { return '<p style="margin:6px 0 0;font-weight:800;font-size:' + (narrow() ? 16 : 18) + 'px;color:var(--nav,#1D4E80)">' + t + '</p>'; }
  function uFor(w, h) { var nw = narrow(); return Math.max(12, Math.min(nw ? 28 : 36, Math.floor((nw ? 250 : 380) / w), Math.floor((nw ? 130 : 190) / h))); }
  function uHalf(w, h) { var nw = narrow(); return Math.max(9, Math.min(nw ? 20 : 28, Math.floor((nw ? 120 : 190) / w), Math.floor((nw ? 100 : 150) / h))); }
  function uChoice(w, h) { var nw = narrow(); return Math.max(8, Math.min(nw ? 15 : 22, Math.floor((nw ? 80 : 140) / w), Math.floor((nw ? 58 : 96) / h))); }
  // a shape covered by unit squares: plain, rows coloured (help), rows counted, or drawn on squared paper (gold)
  function covered(p, o) {
    o = o || {}; var b = bbox(p), cs = cellsOf(p);
    return F({ w: b.w, h: b.h, u: o.u || uFor(b.w, b.h), poly: p, cells: cs.map(function (c) { return [c[0], c[1], o.rowsCol ? (c[1] % 2 ? 'b' : 'a') : (o.col || 'a')]; }), rows: o.rowNums ? rowCounts(p) : null, alt: o.alt || 'A shape covered by unit squares' });
  }
  function onGrid(p, o) { o = o || {}; var b = bbox(p); return F({ w: b.w, h: b.h, u: o.u || uFor(b.w, b.h), poly: p, mat: o.mat || 'm', grid: true, alt: 'A shape drawn on squared paper' }); }
  // tilings: spec { w, h, miss: [[x, y]], extra: [[x, y]] }
  function tilingSpec(w, h, how, R) {
    var miss = [], extra = [], all = [];
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) all.push([x, y]);
    if (how === 'gaps') miss = shuffle(all, R).slice(0, ri(2, 3, R)).sort(function (a, b) { return a[1] - b[1] || a[0] - b[0]; });
    if (how === 'overlap') { var spots = []; for (var yy = 0; yy <= h - 2; yy++) for (var xx = 0; xx <= w - 2; xx++) spots.push([xx + 0.5, yy + 0.45]); extra = shuffle(spots, R).slice(0, Math.min(spots.length, ri(2, 3, R))).sort(function (a, b) { return a[1] - b[1] || a[0] - b[0]; }); }
    return { w: w, h: h, how: how, miss: miss, extra: extra };
  }
  function tilesIn(sp0) { var n = 0; for (var y = 0; y < sp0.h; y++) for (var x = 0; x < sp0.w; x++) if (!sp0.miss.some(function (m) { return m[0] === x && m[1] === y; })) n++; return n + sp0.extra.length; }
  function tilingPic(s0, u, mark) {
    var t = [], cells = [];
    for (var y = 0; y < s0.h; y++) for (var x = 0; x < s0.w; x++) { var gap = s0.miss.some(function (m) { return m[0] === x && m[1] === y; }); if (!gap) t.push([x, y, 1, 1, 'a']); else if (mark) cells.push([x, y, 'r', 'd']); }
    s0.extra.forEach(function (e) { t.push([e[0], e[1], 1, 1, 'b', mark ? 'x' : '']); });
    return F({ w: s0.w, h: s0.h, u: u, poly: rectPts(0, 0, s0.w, s0.h), mat: 'm', cells: cells, tiles: t, alt: s0.how === 'gaps' ? 'Tiles with gaps between them' : s0.how === 'overlap' ? 'Tiles that overlap' : 'Tiles that fit edge to edge' });
  }
  function skey(s0) { return s0.w + 'x' + s0.h + s0.how + JSON.stringify(s0.miss) + JSON.stringify(s0.extra); }
  // big squares (2 by 2 units) with optional small squares drawn inside; small squares
  function bigMat(w, h, u, aid) { var t = [], inner = []; for (var y = 0; y < h; y += 2) for (var x = 0; x < w; x += 2) { t.push([x, y, 2, 2, 'b']); if (aid) { inner.push([x + 1, y, x + 1, y + 2]); inner.push([x, y + 1, x + 2, y + 1]); } } return F({ w: w, h: h, u: u, poly: rectPts(0, 0, w, h), tiles: t, inner: inner, alt: 'A mat covered with big squares' }); }
  function smallMat(w, h, u) { return F({ w: w, h: h, u: u, poly: rectPts(0, 0, w, h), cells: cellsOf(rectPts(0, 0, w, h)).map(function (c) { return [c[0], c[1], 'a']; }), alt: 'A mat covered with small squares' }); }
  function ruleCard() { return '<div style="display:inline-block;text-align:left;background:#FFF9EC;border:2px solid #E2DED3;border-radius:16px;padding:8px 14px;font-weight:800;font-size:' + (narrow() ? 16 : 19) + 'px;line-height:1.4">✅ Tiles fit edge to edge<br>❌ No gaps<br>❌ No overlaps</div>'; }
  function unitCard(feet) {
    var it = feet ? [['🟦', 'square inch', 'a small square, 1 inch on each side'], ['🟫', 'square foot', 'a floor tile, 1 foot on each side']] : [['✋', 'square cm', 'about a fingertip'], ['🟫', 'square m', 'a big floor tile']];
    return '<div style="display:inline-flex;gap:10px;flex-wrap:wrap;justify-content:center">' + it.map(function (x) { return '<div style="background:#FFF9EC;border:2px solid #E2DED3;border-radius:14px;padding:6px 12px;font-size:' + (narrow() ? 15 : 17) + 'px;max-width:200px"><span style="font-size:22px">' + x[0] + '</span> <b>' + x[1] + '</b><br>' + x[2] + '</div>'; }).join('') + '</div>';
  }

  /* ---------- figures on the question card ---------- */
  function Sx(x) { return typeof x === 'function' ? x() : x || ''; }
  function wrap(h) { var d = document.createElement('div'); d.className = 'gat-fig'; d.style.cssText = 'width:100%;max-width:560px;margin:0 auto;text-align:center'; d.innerHTML = h; return d; }
  function html(h) { return { node: function () { return wrap(Sx(h)); } }; }
  // level 2: the plain picture with a button; tapping swaps in the helped picture (same size, so nothing scrolls)
  function reveal(main, aided, label) {
    return { node: function () {
      var d = wrap(''), top = document.createElement('div'), b = document.createElement('button');
      top.innerHTML = Sx(main); b.type = 'button'; b.className = 'g23-toolbtn'; b.style.marginTop = '6px'; b.textContent = '👀 ' + label;
      b.onclick = function () { b.remove(); if (main) top.innerHTML = Sx(aided); else { var m = document.createElement('div'); m.innerHTML = Sx(aided); d.appendChild(m); } };
      d.appendChild(top); d.appendChild(b); return d;
    } };
  }
  function setFig(q, main, aided, label, after) {
    q.fig = q.aid === 'shown' ? html(aided) : q.aid === 'reveal' ? reveal(main, aided, label) : main ? html(main) : null;
    q.explain.fig = html(after || aided);
  }
  function base(fam, kind, lv, key) { return { fam: fam, kind: kind, lv: lv, aid: aidFor(lv), key: kind + '-' + key, tools: [] }; }
  function choiceQ(q, opts, R, keep) {
    if (!keep) opts = shuffle(opts, R);
    q.input = 'choice'; q.opts = opts; q.choices = opts.map(function (o) { return o.t; }); q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true);
    if (opts.some(function (o) { return o.h; })) q.choicesHtml = opts.map(function (o) { return o.h || o.t; });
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
  function tipsFn(q, tips) { q.tip = function (tag) { return tips[tag] || ''; }; }
  function aidAudit(q) {
    if (q.aid !== aidFor(q.lv)) return 'help ' + q.aid + ' at level ' + q.lv;
    if (q.lv <= 2 && !q.fig) return 'levels 1-2 need the picture with its help';
    if (!q.explain || !q.explain.fig) return 'no picture after a miss';
    return '';
  }

  /* ---------- whiteboard: 600 x 340 ---------- */
  function T(x, y, s, cls) { return { t: 'text', x: Math.round(x), y: Math.round(y), 'text-anchor': 'middle', cls: cls || 'lab', txt: String(s) }; }
  function title(s) { return T(300, 44, s, s.length <= 18 ? 'big' : s.length <= 34 ? 'lab' : 'small'); }
  function fin(s, y) { return T(300, y || 326, s, s.length <= 18 ? 'big good' : 'lab good'); }
  function wrong(x, y, s) { var w = String(s).length * 28 * 0.48; return [T(x, y, s, 'lab red'), { t: 'line', x1: Math.round(x - w / 2 - 4), y1: y + 2, x2: Math.round(x + w / 2 + 4), y2: y - 20, cls: 'cross' }]; }
  var FILL = { a: '#DCEAF7', b: '#FBE7BE', g: '#D8EFE2', r: '#F6D4D1', w: '#FFFFFF' };
  function sqInk(x, y, u, col, dash) { return { t: 'rect', x: Math.round(x), y: Math.round(y), width: Math.round(u), height: Math.round(u), cls: '', style: 'fill:' + (FILL[col] || col) + ';stroke:' + (dash ? '#B3261E' : '#3D6A96') + ';stroke-width:' + (dash ? 3 : 2) + (dash ? ';stroke-dasharray:6 5' : '') }; }
  function cellsInk(cells, x0, y0, u, colFn, dash) { return cells.map(function (c) { return sqInk(x0 + c[0] * u, y0 + c[1] * u, u, colFn ? colFn(c) : 'a', dash); }); }
  function outlineInk(p, x0, y0, u) { return { t: 'path', d: 'M' + p.map(function (q) { return Math.round(x0 + q[0] * u) + ' ' + Math.round(y0 + q[1] * u); }).join(' L') + ' Z', cls: '' }; }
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
  function tidy(B) { B.steps.forEach(function (st) { st.say = st.say.replace(/(^|[.!?] )([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); }); st.ink = st.ink.filter(Boolean); }); return B; }

  /* ================= COVER: no gaps, no overlaps ================= */
  var COVER_CTX = ['a courtyard in Riyadh', 'the AISR library floor', 'a kitchen wall in Lisbon', 'a patio in Nairobi', 'a bathroom floor in Cairo', 'a market square in Madrid', 'a hallway in Seoul', 'a pool deck in Dubai'];
  function coverMake(lv, R) {
    var form = lv === 1 ? 'pick2' : lv === 2 ? 'pick3' : lv === 3 ? 'count' : 'judge', q, nm = pick(NAMES, R);
    if (form === 'pick2' || form === 'pick3') {
      var w = ri(3, 5, R), h = ri(2, 3, R), kinds = form === 'pick2' ? ['right', pick(['gaps', 'overlap'], R)] : ['right', 'gaps', 'overlap'];
      var specs = kinds.map(function (k) { return tilingSpec(w, h, k, R); }), u = uChoice(w, h);
      q = base('cover', 'cover-' + form, lv, specs.map(skey).join('|'));
      q.w = w; q.h = h; q.specs = specs;
      q.text = (form === 'pick2' ? 'Two' : 'Three') + ' children tiled the same mat. Which tiling shows the area of the mat fairly?';
      var opts = specs.map(function (s0) { return { s0: s0, ok: s0.how === 'right', tag: s0.how === 'right' ? null : 'gaps-overlaps' }; });
      opts = shuffle(opts, R);
      var L = ['A', 'B', 'C'];
      opts.forEach(function (o, i) { o.t = 'Tiling ' + L[i]; o.h = '<span style="display:flex;flex-direction:column;align-items:center;gap:2px">' + tilingPic(o.s0, u) + '<b>' + L[i] + '</b></span>'; });
      choiceQ(q, opts, R, true);
      var right = L[q.ans];
      tipsFn(q, { 'gaps-overlaps': 'Look for gaps and for tiles on top of other tiles. Tiling ' + right + ' fits edge to edge.' });
      q.explain = { steps: ['Tiles must fit edge to edge.', 'Gaps leave part of the mat out. Overlaps cover a part twice.', 'Tiling ' + right + ' fits: ' + sq(w * h) + '.'] };
      q.say = sp(q.text);
      setFig(q, null, ruleCard, 'What should I look for?', function () { return boxS(tilingPic(tilingSpec(w, h, 'right', Math.random), uFor(w, h))) + capS('Edge to edge: ' + sq(w * h)); });
      return q;
    }
    var how = form === 'count' ? pick(['gaps', 'overlap'], R) : pick(['right', 'gaps', 'overlap'], R), w2 = ri(3, 6, R), h2 = ri(2, 4, R), s0 = tilingSpec(w2, h2, how, R), n = tilesIn(s0), A = w2 * h2;
    q = base('cover', 'cover-' + form, lv, skey(s0)); q.w = w2; q.h = h2; q.specs = [s0]; q.n = n; q.how = how;
    var tips;
    if (form === 'count') {
      q.text = how === 'gaps' ? nm + ' tiled a mat but left gaps. ' + nm + ' counted ' + n + ' tiles. What is the area of the mat?' : nm + '’s tiles overlap. ' + nm + ' counted ' + n + ' tiles. What is the area of the mat?';
      var ok = how === 'gaps' ? 'More than ' + sq(n) : 'Less than ' + sq(n), opp = how === 'gaps' ? 'Less than ' + sq(n) : 'More than ' + sq(n);
      choiceQ(q, [{ t: ok, ok: true }, { t: 'Exactly ' + sq(n), tag: 'gaps-overlaps' }, { t: opp, tag: 'count-error' }], R);
      tips = { 'gaps-overlaps': how === 'gaps' ? 'The gaps are part of the mat too. They need tiles, so the area is more than ' + n + '.' : 'Overlapping tiles cover the same part twice, so ' + n + ' is too many.',
        'count-error': how === 'gaps' ? 'Gaps make the count too small. Filling them adds tiles.' : 'Overlaps make the count too big. Taking the extra tiles away leaves fewer.' };
      q.explain = { steps: [how === 'gaps' ? 'The gaps are part of the mat too.' : 'The overlapping tiles cover a part twice.', 'Edge to edge, the mat takes ' + sq(A) + '.', 'So the area is ' + (how === 'gaps' ? 'more' : 'less') + ' than ' + n + '.'] };
    } else {
      var ctx = pick(COVER_CTX, R); q.key += '-' + COVER_CTX.indexOf(ctx);
      q.text = nm + ' tiled ' + ctx + ' with ' + n + ' square tiles, as in the picture. Is the area ' + sq(n) + '?';
      var yes = { t: 'Yes, ' + sq(n), ok: how === 'right', tag: 'gaps-overlaps' }, more = { t: 'No, more than ' + n, ok: how === 'gaps', tag: how === 'right' ? 'count-error' : 'count-error' }, less = { t: 'No, less than ' + n, ok: how === 'overlap', tag: 'count-error' };
      if (how === 'right') { more.tag = 'count-error'; less.tag = 'count-error'; }
      choiceQ(q, [yes, more, less], R);
      tips = { 'gaps-overlaps': how === 'gaps' ? 'Look again: there are gaps. They need tiles too, so the area is more than ' + n + '.' : 'Look again: some tiles sit on top of others. Those parts are counted twice, so the area is less than ' + n + '.',
        'count-error': how === 'right' ? 'These tiles fit edge to edge with no gaps and no overlaps, so the count is the area: ' + n + '.' : how === 'gaps' ? 'Gaps make the count too small, so the area is more than ' + n + '.' : 'Overlaps make the count too big, so the area is less than ' + n + '.' };
      q.explain = { steps: [how === 'right' ? 'No gaps and no overlaps.' : how === 'gaps' ? 'There are gaps.' : 'Some tiles overlap.', 'Edge to edge, it takes ' + sq(A) + '.', how === 'right' ? 'So the area is ' + n + ' squares.' : 'So the area is ' + (how === 'gaps' ? 'more' : 'less') + ' than ' + n + '.'] };
    }
    tipsFn(q, tips); q.say = sp(q.text);
    q.main = true;
    setFig(q, function () { return boxS(tilingPic(s0, uFor(w2, h2))); }, function () { return boxS(tilingPic(s0, uFor(w2, h2), true)); }, 'Show me', function () { return boxS(tilingPic(s0, uFor(w2, h2), true)) + capS('Edge to edge: ' + sq(A)); });
    return q;
  }
  function coverBoard(q, R) {
    var how = q.how === 'overlap' ? 'overlap' : 'gaps', w, h; do { w = ri(4, 6, R); h = ri(2, 3, R); } while (w === q.w && h === q.h);
    var s0 = tilingSpec(w, h, how, R), n = tilesIn(s0), A = w * h, u = 40, x0 = 300 - w * u / 2, y0 = 76, steps = [], ink = [], nm = 'Amara';
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) if (!s0.miss.some(function (m) { return m[0] === x && m[1] === y; })) ink.push(sqInk(x0 + x * u, y0 + y * u, u, 'a'));
    s0.extra.forEach(function (e) { ink.push(sqInk(x0 + e[0] * u, y0 + e[1] * u, u, 'b')); });
    ink.push({ t: 'rect', x: Math.round(x0), y: y0, width: w * u, height: h * u, cls: '' });
    steps.push({ say: nm + ' tiled a mat and counted ' + n + ' tiles. Is the area ' + n + ' squares?', ink: [title(nm + ': ' + n + ' tiles')].concat(ink) });
    if (how === 'gaps') {
      steps.push({ say: 'Look: there are ' + s0.miss.length + ' gaps. The gaps are part of the mat too.', ink: s0.miss.map(function (m) { return sqInk(x0 + m[0] * u, y0 + m[1] * u, u, 'w', true); }) });
      steps.push({ say: 'Fill each gap with a tile. Now every part is covered once: ' + A + ' tiles.', ink: s0.miss.map(function (m) { return sqInk(x0 + m[0] * u + 3, y0 + m[1] * u + 3, u - 6, 'g'); }) });
      steps.push({ say: 'Not ' + n + '. That count leaves out the gaps.', ink: wrong(300, 256, n + ' squares') });
    } else {
      steps.push({ say: s0.extra.length + ' tiles sit on top of other tiles. They cover the same part twice.', ink: s0.extra.map(function (e) { return { t: 'rect', x: Math.round(x0 + e[0] * u), y: Math.round(y0 + e[1] * u), width: u, height: u, cls: 'ring' }; }) });
      steps.push({ say: 'Take them away. Edge to edge, ' + A + ' tiles cover the mat.', ink: s0.extra.map(function (e) { return { t: 'line', x1: Math.round(x0 + e[0] * u + 4), y1: Math.round(y0 + e[1] * u + 4), x2: Math.round(x0 + e[0] * u + u - 4), y2: Math.round(y0 + e[1] * u + u - 4), cls: 'cross' }; }) });
      steps.push({ say: 'Not ' + n + '. That count has the overlaps in it.', ink: wrong(300, 256, n + ' squares') });
    }
    steps.push({ say: 'No gaps and no overlaps: the area is ' + A + ' squares.', ink: [fin('Area = ' + sq(A))] });
    return tidy({ title: 'No gaps, no overlaps', steps: steps });
  }
  function coverAudit(q) {
    var want = { 1: 'cover-pick2', 2: 'cover-pick3', 3: 'cover-count', 4: 'cover-judge' }[q.lv];
    if (q.kind !== want) return q.kind + ' at level ' + q.lv;
    if (/pick/.test(q.kind)) {
      var right = q.opts.filter(function (o) { return tilesIn(o.s0) === o.s0.w * o.s0.h && !o.s0.miss.length && !o.s0.extra.length; });
      if (right.length !== 1 || !q.opts[q.ans].ok || q.opts[q.ans].s0 !== right[0].s0) return 'exactly one tiling should fit edge to edge';
      if (q.opts.some(function (o) { return o.s0.how !== 'right' && tilesIn(o.s0) === o.s0.w * o.s0.h && !o.s0.miss.length && !o.s0.extra.length; })) return 'a wrong tiling fits';
    } else {
      var s0 = q.specs[0], n = tilesIn(s0), A = s0.w * s0.h, c = q.choices[q.ans];
      if (n !== q.n) return 'tile count';
      if (s0.miss.length && !/more than/i.test(c)) return 'gaps need more';
      if (s0.extra.length && !/less than/i.test(c)) return 'overlaps need less';
      if (!s0.miss.length && !s0.extra.length && (A !== n || !/^Yes/.test(c))) return 'a right tiling is exact';
    }
    return aidAudit(q);
  }

  /* ================= COUNT: unit squares that cover a shape ================= */
  var THINGS = ['rug', 'mat', 'carpet', 'tray', 'quilt', 'garden bed', 'tile pattern', 'play mat'];
  var COUNT_CTX = ['A courtyard in Riyadh', 'A garden bed in Madrid', 'A classroom floor at AISR', 'A patio in Nairobi', 'A date-farm plot near Al Kharj', 'A play area in Seoul', 'A stage in Lisbon', 'A reading corner in Cairo'];
  var COUNT_R = { 1: [[3, 5], [3, 4], ['R']], 2: [[3, 6], [3, 4], ['R', 'L']], 3: [[4, 7], [3, 5], ['L', 'U', 'T']], 4: [[5, 8], [4, 5], ['L', 'U', 'T']] };
  function detCount(p) {
    var A = shoelace(p), P = perimOf(p), E = edgeCount(p), b = bbox(p), rect = p.length === 4 ? b.w + b.h : null;
    return function (v) { if (v === A) return null; if (v === P || v === E) return 'area-perimeter'; if (rect && (v === rect || v === rect - 1)) return 'adds-sides'; if (Math.abs(v - A) === 1) return 'slip'; return 'count-error'; };
  }
  function countTips(p) {
    var A = shoelace(p), E = edgeCount(p), rc = rowCounts(p), b = bbox(p);
    return { 'area-perimeter': 'Area counts every square inside, not just the edge. There are ' + E + ' on the edge and ' + (A - E) + ' more inside.',
      'adds-sides': 'Adding ' + b.w + ' and ' + b.h + ' is not enough. Count every square, row by row: ' + rc[0] + ' in each row.',
      'slip': 'So close! Count again row by row, and touch each square once.',
      'count-error': 'Count row by row: ' + rc.join(', ') + '. Then add the rows.' };
  }
  function countMake(lv, R) {
    var r = COUNT_R[lv], s = shapeIn(R, r[0], r[1], r[2]), p = s.p, A = shoelace(p), rc = rowCounts(p), b = bbox(p);
    var thing = pick(THINGS, R), q = base('count', lv === 4 ? 'count-grid' : 'count', lv, pkey(p)); q.p = p; q.shape = s.kind;
    if (lv === 4) { var ctx = pick(COUNT_CTX, R); q.key += '-' + COUNT_CTX.indexOf(ctx); q.text = ctx + ' is drawn on squared paper. Each square is 1 square metre. What is its area in square metres?'; }
    else { q.key += '-' + THINGS.indexOf(thing); q.text = 'How many unit squares cover this ' + thing + '? That is its area.'; }
    q.say = sp(q.text);
    dialQ(q, A, detCount(p), countTips(p));
    q.explain = { steps: ['Count every square, inside too.', 'Row by row: ' + rc.join(' + ') + ' = ' + A + '.', 'Area = ' + A + (lv === 4 ? ' square metres.' : ' square units.')] };
    q.main = true;
    var u = function () { return uFor(b.w, b.h); };
    var main = lv === 4 ? function () { return boxS(onGrid(p, { u: u() })); } : function () { return boxS(covered(p, { u: u() })); };
    setFig(q, main, function () { return boxS(covered(p, { u: u(), rowsCol: true, rowNums: lv === 2 })); }, 'Count row by row', function () { return boxS(covered(p, { u: u(), rowsCol: true, rowNums: true })); });
    return q;
  }
  function countBoard(q, R) {
    var kinds = q.shape === 'R' ? ['R'] : ['L', 'U', 'T'], s, g = 0;
    do { s = shapeIn(R, [4, 6], [3, 4], kinds); g++; } while (g < 50 && shoelace(s.p) === q.ans);
    var p = s.p, b = bbox(p), A = shoelace(p), E = edgeCount(p), rc = rowCounts(p), u = Math.min(32, Math.floor(150 / b.h)), x0 = Math.round(280 - b.w * u / 2), y0 = 66, yb = y0 + b.h * u, steps = [];
    steps.push({ say: 'Let’s find the area of this shape. Area is how many unit squares cover it.', ink: [title('Area = ?')].concat(cellsInk(cellsOf(p), x0, y0, u, function (c) { return c[1] % 2 ? 'b' : 'a'; })).concat([outlineInk(p, x0, y0, u)]) });
    steps.push({ say: 'Count row by row: ' + rc.join(', ') + '.', ink: rc.map(function (n, i) { return T(x0 + b.w * u + 26, y0 + i * u + u / 2 + 8, n, 'small'); }) });
    steps.push({ say: 'Add the rows: ' + rc.join(' plus ') + ' is ' + A + '.', ink: [T(300, yb + 38, rc.join(' + ') + ' = ' + A, 'lab')] });
    steps.push({ say: 'Not ' + E + '. That counts only the squares on the edge. The squares inside count too.', ink: wrong(300, yb + 82, 'edge only: ' + E) });
    steps.push({ say: 'Every square counts. The area is ' + A + ' square units.', ink: [fin('Area = ' + sq(A), 330)] });
    return tidy({ title: 'Count every square', steps: steps });
  }
  function countAudit(q) {
    var r = COUNT_R[q.lv], b = bbox(q.p), n = cellsOf(q.p).length;
    if (q.ans !== n) return 'answer ' + q.ans + ' but ' + n + ' squares inside';
    if (b.w < r[0][0] || b.w > r[0][1] || b.h < r[1][0] || b.h > r[1][1] || r[2].indexOf(q.shape) < 0) return 'shape out of the level range';
    if (q.detect(perimOf(q.p)) !== 'area-perimeter' || q.detect(edgeCount(q.p)) !== 'area-perimeter') return 'edge count not read as area-perimeter';
    if (q.shape === 'R' && q.detect(b.w + b.h) !== 'adds-sides') return 'w + h not read as adds-sides';
    if ((q.lv === 4) !== (q.kind === 'count-grid')) return 'squared paper only in gold';
    return aidAudit(q);
  }

  /* ================= UNITS: square centimetres, square metres, square feet ================= */
  var SMALL = ['a postage stamp', 'a phone screen', 'a book cover', 'a sticker', 'a playing card', 'a postcard', 'a sticky note', 'a calculator screen', 'a bookmark', 'a photo'];
  var BIG = ['a classroom floor', 'the school courtyard', 'a football pitch', 'a majlis carpet', 'a swimming pool', 'a tennis court', 'a garden in Riyadh', 'the AISR gym floor', 'a car park', 'a basketball court'];
  var FEET = [['a rug in a New York library', 'foot', 'feet'], ['a kitchen floor in Chicago', 'foot', 'feet'], ['a picture in a Boston museum', 'inch', 'inches'], ['a tablet screen in Texas', 'inch', 'inches']];
  function unitsMake(lv, R) {
    var form = lv <= 2 ? 'which' : lv === 3 ? pick(['which', 'label'], R) : pick(['which4', 'feet'], R), q, tips;
    if (form === 'which' || form === 'which4') {
      var big = R() < 0.5, obj = pick(big ? BIG : SMALL, R), ru = big ? 'square metres' : 'square centimetres', ou = big ? 'square centimetres' : 'square metres', lu = big ? 'metres' : 'centimetres';
      q = base('units', 'units-' + form, lv, obj); q.big = big; q.obj = obj;
      q.text = 'Which unit fits the area of ' + obj + '?';
      var opts = [{ t: ru, ok: true }, { t: ou, tag: 'unit-size' }];
      if (lv >= 2) opts.push({ t: lu, tag: 'area-perimeter' });
      if (form === 'which4') opts.push({ t: big ? 'centimetres' : 'metres', tag: 'area-perimeter' });
      choiceQ(q, opts, R);
      tips = { 'unit-size': big ? obj.charAt(0).toUpperCase() + obj.slice(1) + ' is big. A square centimetre is tiny, so we use square metres.' : obj.charAt(0).toUpperCase() + obj.slice(1) + ' is small. A square metre is as big as a floor tile, so we use square centimetres.',
        'area-perimeter': 'Metres and centimetres measure length. Area is measured in square units.' };
      q.explain = { steps: ['Area is measured in square units.', 'A square centimetre is about a fingertip. A square metre is a big floor tile.', obj.charAt(0).toUpperCase() + obj.slice(1) + ': ' + ru + '.'] };
      tipsFn(q, tips); q.say = sp(q.text);
      setFig(q, null, function () { return unitCard(false); }, 'Show me the units', function () { return unitCard(false); });
      return q;
    }
    var w, h; do { w = ri(2, 5, R); h = ri(2, 4, R); } while (w * h === 2 * (w + h) || w * h < 4 || w === h && w === 2);
    var A = w * h, P = 2 * (w + h), un, unS, ctx = '';
    if (form === 'feet') { var f = pick(FEET, R); ctx = f[0]; un = f[2]; unS = f[1]; }
    else { var m = R() < 0.5; un = m ? 'metres' : 'centimetres'; unS = m ? 'metre' : 'centimetre'; }
    q = base('units', 'units-' + form, lv, w + 'x' + h + un + ctx); q.w = w; q.h = h; q.A = A;
    q.text = form === 'feet' ? 'This is ' + ctx + '. Each square is 1 ' + unS + ' on each side. What is its area?' : 'Each square is 1 square ' + unS + '. What is the area of the shape?';
    choiceQ(q, [{ t: A + ' square ' + un, ok: true }, { t: A + ' ' + un, tag: 'unit-size' }, { t: P + ' ' + un, tag: 'area-perimeter' }], R);
    tips = { 'unit-size': 'Count the squares: ' + A + '. Each is a square unit, so say ' + A + ' square ' + un + '.',
      'area-perimeter': P + ' is the distance around the edge. Area counts the ' + A + ' squares inside, in square ' + un + '.' };
    q.explain = { steps: [A + ' squares cover the shape.', 'Each square is 1 square ' + unS + '.', 'Area = ' + A + ' square ' + un + '.'] };
    tipsFn(q, tips); q.say = sp(q.text); q.main = true;
    setFig(q, function () { return boxS(covered(rectPts(0, 0, w, h), { u: uFor(w + 1, h + 1) })); }, function () { return boxS(covered(rectPts(0, 0, w, h), { u: uFor(w + 1, h + 1), rowsCol: true })); }, 'Show me', function () { return boxS(covered(rectPts(0, 0, w, h), { u: uFor(w + 1, h + 1), rowsCol: true })) + capS(A + ' square ' + un); });
    return q;
  }
  function unitsBoard(q, R) {
    var steps = [];
    if (q.kind === 'units-label' || q.kind === 'units-feet') {
      var w, h; do { w = ri(3, 5, R); h = ri(2, 3, R); } while (w * h === q.A || w * h === 2 * (w + h));
      var A = w * h, P = 2 * (w + h), u = 40, x0 = 300 - w * u / 2, y0 = 74, cells = cellsOf(rectPts(0, 0, w, h));
      steps.push({ say: 'Each square is 1 square metre. What is the area of this rug?', ink: [title('1 square = 1 square metre')].concat(cellsInk(cells, x0, y0, u)) });
      steps.push({ say: 'Count the squares: ' + A + '.', ink: [T(300, y0 + h * u + 36, A + ' squares', 'lab')] });
      steps.push({ say: 'Each square is a square metre, so the area is ' + A + ' square metres. Not ' + A + ' metres: metres measure length.', ink: wrong(300, y0 + h * u + 80, A + ' metres') });
      steps.push({ say: 'And not ' + P + ' metres. That is the distance around the edge.', ink: [T(470, y0 + h * u + 36, 'not ' + P + ' m', 'small red')] });
      steps.push({ say: 'The area is ' + A + ' square metres.', ink: [fin(A + ' square metres', 330)] });
      return tidy({ title: 'Square units', steps: steps });
    }
    var big = !q.big, list = big ? BIG : SMALL, obj; do { obj = pick(list, R); } while (obj === q.obj);
    var ru = big ? 'square metres' : 'square centimetres';
    steps.push({ say: 'Which unit fits the area of ' + obj + '?', ink: [title('The area of ' + obj)] });
    steps.push({ say: 'A square centimetre is tiny, about a fingertip. A square metre is a big floor tile.', ink: [{ t: 'rect', x: 140, y: 120, width: 16, height: 16, cls: '' }, T(148, 186, '1 square cm', 'small'), { t: 'rect', x: 340, y: 80, width: 110, height: 110, cls: '' }, T(395, 222, '1 square m', 'small')] });
    steps.push({ say: (big ? obj + ' is big, so square metres fit.' : obj + ' is small, so square centimetres fit.'), ink: [big ? { t: 'rect', x: 330, y: 70, width: 130, height: 130, rx: 10, cls: 'ring' } : { t: 'rect', x: 128, y: 108, width: 40, height: 40, rx: 8, cls: 'ring' }] });
    steps.push({ say: 'Not ' + (big ? 'metres' : 'centimetres') + '. They measure length. Area needs square units.', ink: wrong(300, 272, big ? 'metres' : 'centimetres') });
    steps.push({ say: 'The area of ' + obj + ' is in ' + ru + '.', ink: [fin(ru, 330)] });
    return tidy({ title: 'Which square unit?', steps: steps });
  }
  function unitsAudit(q) {
    var ok = { 1: ['units-which'], 2: ['units-which'], 3: ['units-which', 'units-label'], 4: ['units-which4', 'units-feet'] }[q.lv];
    if (ok.indexOf(q.kind) < 0) return q.kind + ' at level ' + q.lv;
    var c = q.choices[q.ans];
    if (/which/.test(q.kind)) { if (c !== (BIG.indexOf(q.obj) >= 0 ? 'square metres' : 'square centimetres')) return 'unit for ' + q.obj; if (q.choices.length !== { 1: 2, 2: 3, 3: 3, 4: 4 }[q.lv]) return 'number of choices'; }
    else if (c.indexOf(cellsOf(rectPts(0, 0, q.w, q.h)).length + ' square ') !== 0) return 'area label ' + c;
    return aidAudit(q);
  }

  /* ================= SIZES: big squares, small squares ================= */
  function sizesMake(lv, R) {
    var q, tips, nm = twoNames(R);
    if (lv === 4) {
      var form = pick(['tiles', 'tiles', 'metric'], R);
      if (form === 'tiles') {
        var x, y; do { x = ri(3, 8, R); y = ri(x + 1, 30, R); } while (Math.abs(4 * x - y) > 8 && R() < 0.8);
        var aA = 4 * x, aB = y;
        q = base('sizes', 'sizes-tiles', lv, x + '-' + y + nm.join('')); q.x = x; q.y = y;
        q.text = 'A big tile covers the same floor as 4 small tiles. ' + nm[0] + '’s mat uses ' + x + ' big tiles. ' + nm[1] + '’s mat uses ' + y + ' small tiles. Whose mat covers more?';
        var o1 = { t: nm[0] + '’s mat', ok: aA > aB }, o2 = { t: nm[1] + '’s mat', ok: aB > aA }, o3 = { t: 'They are the same', ok: aA === aB };
        o2.tag = 'unit-size'; o1.tag = 'count-error'; o3.tag = aA > aB ? 'unit-size' : 'count-error';
        choiceQ(q, [o1, o2, o3], R, true);
        tips = { 'unit-size': 'More tiles is not always more floor. ' + x + ' big tiles cover the same as ' + aA + ' small tiles, and ' + aA + (aA > aB ? ' is more than ' : aA < aB ? ' is less than ' : ' is the same as ') + aB + '.',
          'count-error': 'Change the big tiles into small ones: ' + x + ' big tiles = ' + aA + ' small tiles. Compare ' + aA + ' with ' + aB + '.' };
        q.explain = { steps: ['1 big tile = 4 small tiles.', x + ' big tiles = ' + aA + ' small tiles.', aA + ' and ' + aB + ': ' + (aA > aB ? nm[0] + '’s mat covers more.' : aA < aB ? nm[1] + '’s mat covers more.' : 'the same.')] };
        tipsFn(q, tips); q.say = sp(q.text);
        q.fig = null; q.explain.fig = html(function () { var w = 2 * Math.min(x, 4), h = 2 * Math.ceil(x / Math.min(x, 4)); return capS('1 big tile = 4 small tiles') + boxS(bigMat(2, 2, 30, true)); });
        return q;
      }
      var mA = ri(2, 9, R), cB = mA * ri(3, 20, R);
      var first = R() < 0.5;
      q = base('sizes', 'sizes-metric', lv, mA + '-' + cB + (first ? 'a' : 'b')); q.mA = mA; q.cB = cB; q.first = first;
      var tA = mA + ' square metres', tB = cB + ' square centimetres';
      q.text = 'Rug A covers ' + (first ? tA : tB) + '. Rug B covers ' + (first ? tB : tA) + '. Which rug covers more floor?';
      var big = first ? 'Rug A' : 'Rug B', small = first ? 'Rug B' : 'Rug A';
      choiceQ(q, [{ t: 'Rug A', ok: big === 'Rug A', tag: 'unit-size' }, { t: 'Rug B', ok: big === 'Rug B', tag: 'unit-size' }, { t: 'They are the same', tag: 'unit-size' }], R, true);
      tips = { 'unit-size': 'Look at the units. A square metre is a big floor tile. A square centimetre is about a fingertip. ' + tA + ' is much more than ' + tB + '.' };
      q.explain = { steps: ['A square metre is much bigger than a square centimetre.', mA + ' square metres is a lot of floor. ' + cB + ' square cm is less than a sheet of paper.', big + ' covers more.'] };
      tipsFn(q, tips); q.say = sp(q.text);
      q.fig = null; q.explain.fig = html(function () { return unitCard(false); });
      return q;
    }
    // pictures: one mat of big squares (2 by 2 small units each), one of small squares; the count often misleads
    var trap = R() < 0.5, bw, bh, sw, sh, nBig, nSmall, aBig, aSmall, g = 0;
    var maxB = lv === 1 ? 4 : 6;
    do {
      bw = 2 * ri(1, maxB / 2, R); bh = 2 * ri(1, 2, R); sw = ri(2, lv === 1 ? 4 : 6, R); sh = ri(1, 4, R);
      nBig = bw * bh / 4; nSmall = sw * sh; aBig = bw * bh; aSmall = sw * sh; g++;
    } while (g < 300 && !(trap ? nSmall > nBig && aSmall <= aBig && (aSmall < aBig || R() < 0.4) : nSmall > nBig + 1 && aSmall > aBig));
    var bigFirst = R() < 0.5;
    q = base('sizes', 'sizes-pic', lv, bw + 'x' + bh + '-' + sw + 'x' + sh + (bigFirst ? 'b' : 's'));
    q.bw = bw; q.bh = bh; q.sw = sw; q.sh = sh; q.bigFirst = bigFirst;
    var LB = bigFirst ? 'A' : 'B', LS = bigFirst ? 'B' : 'A';
    q.text = 'Mat ' + LB + ' has ' + nBig + ' big ' + (nBig === 1 ? 'square' : 'squares') + '. Mat ' + LS + ' has ' + nSmall + ' small squares. Which mat covers more?';
    var ansL = aBig > aSmall ? LB : aSmall > aBig ? LS : 'same', more = nSmall > nBig ? LS : LB;
    var opts = [{ t: 'Mat A' }, { t: 'Mat B' }, { t: 'They are the same' }];
    opts.forEach(function (o) { var L = o.t === 'Mat A' ? 'A' : o.t === 'Mat B' ? 'B' : 'same'; o.ok = L === ansL; o.tag = L === more ? 'unit-size' : 'count-error'; });
    choiceQ(q, opts, R, true);
    tips = { 'unit-size': 'More squares is not always more. The big squares are bigger: each one is 4 small squares. Mat ' + LB + ' is the same as ' + aBig + ' small squares.',
      'count-error': 'Turn each big square into 4 small ones. Mat ' + LB + ' is ' + aBig + ' small squares, and mat ' + LS + ' is ' + aSmall + '.' };
    q.explain = { steps: ['Each big square is 4 small squares.', 'Mat ' + LB + ': ' + nBig + ' big = ' + aBig + ' small. Mat ' + LS + ': ' + aSmall + ' small.', ansL === 'same' ? 'They cover the same.' : 'Mat ' + ansL + ' covers more.'] };
    tipsFn(q, tips); q.say = sp(q.text); q.main = true;
    function pic(aid) { return function () { var u = uHalf(Math.max(bw, sw), Math.max(bh, sh)), A1 = [bigMat(bw, bh, u, aid), LB + ': ' + nBig + ' big'], B1 = [smallMat(sw, sh, u), LS + ': ' + nSmall + ' small']; return rowS(bigFirst ? [A1, B1] : [B1, A1]); }; }
    setFig(q, pic(false), pic(true), 'Show the small squares', pic(true));
    return q;
  }
  function sizesBoard(q, R) {
    var steps = [], bw = 4, bh = 2 * ri(1, 2, R), sw, sh;
    do { sw = ri(3, 5, R); sh = ri(1, 2, R); } while (!(sw * sh > bw * bh / 4 && sw * sh < bw * bh));
    var nB = bw * bh / 4, nS = sw * sh, aB = bw * bh, u = 30, xa = 100, xb = 350, y0 = 72, ink = [];
    for (var y = 0; y < bh; y += 2) for (var x = 0; x < bw; x += 2) ink.push({ t: 'rect', x: xa + x * u, y: y0 + y * u, width: 2 * u, height: 2 * u, cls: '', style: 'fill:#FBE7BE;stroke:#B88A35;stroke-width:3' });
    var smallInk = cellsInk(cellsOf(rectPts(0, 0, sw, sh)), xb, y0, u);
    steps.push({ say: 'Mat A has ' + nB + ' big squares. Mat B has ' + nS + ' small squares. Which covers more?', ink: [title('Which mat covers more?')].concat(ink, smallInk, [T(xa + bw * u / 2, y0 + bh * u + 30, 'A: ' + nB + ' big', 'small'), T(xb + sw * u / 2, y0 + sh * u + 30, 'B: ' + nS + ' small', 'small')]) });
    var inner = [];
    for (var y2 = 0; y2 < bh; y2 += 2) for (var x2 = 0; x2 < bw; x2 += 2) { inner.push({ t: 'line', x1: xa + (x2 + 1) * u, y1: y0 + y2 * u, x2: xa + (x2 + 1) * u, y2: y0 + (y2 + 2) * u, cls: 'hop' }); inner.push({ t: 'line', x1: xa + x2 * u, y1: y0 + (y2 + 1) * u, x2: xa + (x2 + 2) * u, y2: y0 + (y2 + 1) * u, cls: 'hop' }); }
    steps.push({ say: 'Each big square is the same as 4 small squares. Draw them in.', ink: inner });
    steps.push({ say: 'Mat A is ' + aB + ' small squares. Mat B is ' + nS + ' small squares.', ink: [T(300, 252, 'A = ' + aB + ' small, B = ' + nS + ' small', 'lab')] });
    steps.push({ say: 'Mat B has more squares, but they are smaller. Counting alone fools us.', ink: wrong(300, 290, 'B, because ' + nS + ' > ' + nB) });
    steps.push({ say: 'Mat A covers more. Always check the size of the squares.', ink: [fin('Mat A covers more', 334)] });
    return tidy({ title: 'Big squares, small squares', steps: steps });
  }
  function sizesAudit(q) {
    if ((q.lv === 4) !== (q.kind !== 'sizes-pic')) return q.kind + ' at level ' + q.lv;
    var c = q.choices[q.ans];
    if (q.kind === 'sizes-pic') {
      var aBig = cellsOf(rectPts(0, 0, q.bw, q.bh)).length, aSmall = cellsOf(rectPts(0, 0, q.sw, q.sh)).length, LB = q.bigFirst ? 'A' : 'B', LS = q.bigFirst ? 'B' : 'A';
      var want = aBig > aSmall ? 'Mat ' + LB : aSmall > aBig ? 'Mat ' + LS : 'They are the same';
      if (c !== want) return 'sizes answer ' + c + ' want ' + want;
      if (q.bw % 2 || q.bh % 2) return 'big squares must fit';
    } else if (q.kind === 'sizes-tiles') {
      var A = q.x * 4, B = q.y, w2 = A > B ? 0 : A < B ? 1 : 2;
      if (q.ans !== w2) return 'tiles answer';
    } else if (c !== (q.first ? 'Rug A' : 'Rug B')) return 'metric answer';
    return q.lv === 4 ? (q.explain.fig ? '' : 'no picture after a miss') : aidAudit(q);
  }

  /* ================= ROWS: split a rectangle into rows and columns of equal squares ================= */
  var ROW_THINGS = ['mat', 'courtyard', 'garden bed', 'date-farm plot', 'carpet', 'wall', 'window', 'tray'];
  var ROW_CTX = ['A courtyard in Riyadh', 'A wall in the AISR hall', 'A kitchen floor in Lisbon', 'A garden in Nairobi', 'A pool floor in Dubai', 'A hallway in Seoul'];
  var ROW_R = { 1: [2, 3, 3, 5], 2: [2, 4, 3, 6], 3: [3, 5, 4, 8], 4: [3, 6, 5, 9] };
  function okRC(Rr, C) { var n = Rr * C; return n !== Rr + C && n !== Rr + C - 1 && n !== 2 * (Rr + C) && Math.abs(n - 2 * (Rr + C)) > 1 && Math.abs(n - Rr - C) > 1 && n <= 99; }
  function rowsMake(lv, R) {
    var r = ROW_R[lv], Rr, C; do { Rr = ri(r[0], r[1], R); C = ri(r[2], r[3], R); } while (!okRC(Rr, C));
    var n = Rr * C, q = base('rows', lv === 4 ? 'rows-words' : 'rows', lv, Rr + 'x' + C); q.R = Rr; q.C = C;
    if (lv === 4) { var ctx = pick(ROW_CTX, R); q.key += '-' + ROW_CTX.indexOf(ctx); q.text = ctx + ' is covered with equal square tiles. The first row has ' + C + ' tiles. The first column has ' + Rr + ' tiles. How many tiles cover it?'; }
    else { var th = pick(ROW_THINGS, R); q.key += '-' + ROW_THINGS.indexOf(th); q.text = 'The ' + th + ' is split into equal squares. The first row and the first column are drawn. How many squares in all?'; }
    q.say = sp(q.text);
    var mult = []; for (var i = 1; i <= Rr; i++) mult.push(i * C);
    var tips = { 'adds-sides': 'Adding the row and the column misses the squares in the middle. There are ' + Rr + ' rows, each with ' + C + ' squares.',
      'area-perimeter': 'That goes around the edge. Count every square inside: ' + Rr + ' rows of ' + C + '.',
      'slip': 'So close! Count by ' + C + 's, one row at a time.',
      'count-error': 'Each row has ' + C + ' squares. Count by ' + C + 's for ' + Rr + ' rows: ' + mult.slice(0, 3).join(', ') + (Rr > 3 ? ' and on.' : '.') };
    dialQ(q, n, function (v) { if (v === Rr + C - 1 || v === Rr + C) return 'adds-sides'; if (v === 2 * (Rr + C)) return 'area-perimeter'; if (Math.abs(v - n) === 1 || Math.abs(v - n) === Rr || Math.abs(v - n) === C) return 'slip'; return 'count-error'; }, tips);
    q.explain = { steps: [Rr + ' rows go across. Each row has ' + C + ' squares.', 'Count by ' + C + 's: ' + mult.join(', ') + '.', Rr + ' rows of ' + C + ' make ' + n + ' squares.'] };
    q.main = lv < 4;
    function pic(aid) { return function () { var u = uFor(C, Rr), cells = []; for (var x = 0; x < C; x++) cells.push([x, 0, 'a']); for (var y = 1; y < Rr; y++) cells.push([0, y, 'a']); var inner = []; if (aid) { for (var gx = 1; gx < C; gx++) inner.push([gx, 1, gx, Rr]); for (var gy = 2; gy < Rr; gy++) inner.push([1, gy, C, gy]); } return boxS(F({ w: C, h: Rr, u: u, poly: rectPts(0, 0, C, Rr), mat: 'm', cells: cells, inner: inner, alt: 'A rectangle with its first row and column of squares drawn' })); }; }
    var after = function () { return boxS(covered(rectPts(0, 0, C, Rr), { u: uFor(C, Rr), rowsCol: true, rowNums: true })); };
    if (lv === 4) { q.fig = null; q.explain.fig = html(after); }
    else setFig(q, pic(false), pic(true), 'Show me every square', after);
    return q;
  }
  function rowsBoard(q, R) {
    var Rr, C; do { Rr = ri(3, 4, R); C = ri(4, 6, R); } while (!okRC(Rr, C) || (Rr === q.R && C === q.C));
    var u = Math.min(40, Math.floor(150 / Rr)), x0 = Math.round(270 - C * u / 2), y0 = 70, steps = [], first = [];
    for (var x = 0; x < C; x++) first.push([x, 0]); for (var y = 1; y < Rr; y++) first.push([0, y]);
    steps.push({ say: 'This rug is split into equal squares. The first row and column are drawn. How many squares?', ink: [title('How many squares?'), { t: 'rect', x: x0, y: y0, width: C * u, height: Rr * u, cls: '' }].concat(cellsInk(first, x0, y0, u)) });
    var rest = []; for (var yy = 1; yy < Rr; yy++) for (var xx = 1; xx < C; xx++) rest.push([xx, yy]);
    steps.push({ say: 'Fill in the rest. Every row is like the first row: ' + C + ' squares.', ink: cellsInk(rest, x0, y0, u, function (c) { return c[1] % 2 ? 'b' : 'a'; }) });
    var mult = []; for (var i = 1; i <= Rr; i++) mult.push(i * C);
    steps.push({ say: 'Count by ' + C + 's, row by row: ' + mult.join(', ') + '.', ink: mult.map(function (m, i) { return T(x0 + C * u + 30, y0 + i * u + u / 2 + 8, m, 'small'); }) });
    steps.push({ say: 'Not ' + (Rr + C) + '. Adding the row and the column misses the squares in the middle.', ink: wrong(300, y0 + Rr * u + 50, Rr + ' + ' + C + ' = ' + (Rr + C)) });
    steps.push({ say: Rr + ' rows of ' + C + ' make ' + Rr * C + ' squares.', ink: [fin(Rr * C + ' squares', 330)] });
    return tidy({ title: 'Rows and columns', steps: steps });
  }
  function rowsAudit(q) {
    var r = ROW_R[q.lv], n = cellsOf(rectPts(0, 0, q.C, q.R)).length;
    if (q.ans !== n) return 'answer';
    if (q.R < r[0] || q.R > r[1] || q.C < r[2] || q.C > r[3]) return 'rows out of range';
    if (q.detect(q.R + q.C) !== 'adds-sides') return 'R + C not read as adds-sides';
    if (q.lv === 4) { if (q.fig || q.kind !== 'rows-words') return 'gold is words only'; return q.explain.fig ? '' : 'no picture after a miss'; }
    return aidAudit(q);
  }

  /* ================= SAME: shapes that look different can have the same area ================= */
  var SAME_R = { 1: [6, 10, 2], 2: [6, 12, 3], 3: [8, 16, 3], 4: [10, 20, 3] };
  var SAME_CTX = ['A park in Madrid has this flower bed.', 'The AISR garden has this vegetable bed.', 'A school in Seoul has this sandpit.', 'A hotel in Riyadh has this pool.'];
  function anyShape(R, maxW, maxH) { var k = pick(['R', 'R', 'L', 'L', 'U', 'T'], R), w = ri(k === 'R' ? 1 : 3, maxW, R), h = ri(k === 'R' ? 1 : 2, maxH, R); if (k !== 'R' && w < 3) k = 'R'; return genShape(R, w, h, k); }
  function sameMake(lv, R) {
    var r = SAME_R[lv], T0, n, P0, same, twin, near, g = 0;
    for (; g < 400; g++) {
      T0 = anyShape(R, 5, 4); n = shoelace(T0); P0 = perimOf(T0);
      if (n < r[0] || n > r[1]) continue;
      var tb = bbox(T0); same = twin = near = null;
      for (var k = 0; k < 400 && !(same && near && (r[2] < 3 || twin)); k++) {
        var c = anyShape(R, 6, 4), a = shoelace(c), b = bbox(c), pc = perimOf(c);
        if (!same && a === n && !((b.w === tb.w && b.h === tb.h) || (b.w === tb.h && b.h === tb.w)) && pc !== P0) same = c;
        else if (!twin && pc === P0 && a !== n && Math.abs(a - n) >= 2) twin = c;
        else if (!near && (a === n + 1 || a === n - 1 || a === n + 2 || a === n - 2) && pc !== P0) near = c;
      }
      if (same && near && (r[2] < 3 || twin)) break;
    }
    var shapes = [{ p: same, ok: true }, { p: near, tag: 'count-error' }];
    if (r[2] === 3) shapes.push({ p: twin, tag: 'area-perimeter' });
    var q = base('same', lv === 4 ? 'same-grid' : 'same', lv, pkey(T0) + '|' + shapes.map(function (s) { return pkey(s.p); }).join('|'));
    q.target = T0; q.n = n;
    var ctx = lv === 4 ? pick(SAME_CTX, R) : '';
    q.text = lv === 4 ? ctx + ' Which bed has the same area?' : 'Which shape has the same area as the green shape?';
    shapes = shuffle(shapes, R);
    var L = ['A', 'B', 'C'];
    shapes.forEach(function (s, i) { var b = bbox(s.p), u = uChoice(6, 4); s.t = 'Shape ' + L[i]; s.h = '<span style="display:flex;flex-direction:column;align-items:center;gap:2px">' + (lv === 4 ? onGrid(s.p, { u: u, mat: 'b' }) : covered(s.p, { u: u, col: 'b' })) + '<b>' + L[i] + '</b></span>'; s.a = shoelace(s.p); s.b = b; });
    choiceQ(q, shapes, R, true);
    q.shapes = shapes;
    var right = L[q.ans], twinS = shapes.filter(function (s) { return s.tag === 'area-perimeter'; })[0], nearS = shapes.filter(function (s) { return s.tag === 'count-error'; })[0];
    tipsFn(q, { 'count-error': 'Count the squares in each shape. The green shape has ' + n + '. Shape ' + L[shapes.indexOf(nearS)] + ' has ' + nearS.a + '.',
      'area-perimeter': 'Shape ' + (twinS ? L[shapes.indexOf(twinS)] : '') + ' has the same distance around, but area counts the squares inside: ' + (twinS ? twinS.a : '') + ', not ' + n + '.' });
    q.explain = { steps: ['The green shape has ' + sq(n) + '.', 'Shape ' + right + ' also has ' + sq(n) + '.', 'Different shapes can have the same area.'] };
    q.say = sp(q.text);
    var tb2 = bbox(T0), tu = function () { return uFor(tb2.w + 2, tb2.h + 2); };
    var main = function () { return boxS(lv === 4 ? onGrid(T0, { u: tu(), mat: 'g' }) : covered(T0, { u: tu(), col: 'g' })); };
    setFig(q, main, function () { return boxS(covered(T0, { u: tu(), col: 'g' })) + capS(sq(n)); }, 'Count it for me', function () { var u = uHalf(6, 4); return rowS([[covered(T0, { u: u, col: 'g' }), sq(n)], [covered(same, { u: u, col: 'b' }), right + ': ' + sq(n)]]); });
    return q;
  }
  function sameBoard(q, R) {
    var A, B, C, g = 0;
    do { A = genShape(R, ri(3, 4, R), ri(2, 3, R), 'L'); g++; } while (g < 100 && (shoelace(A) === q.n || shoelace(A) < 5));
    var n = shoelace(A), P0 = perimOf(A);
    for (g = 0; g < 500; g++) { var c = anyShape(R, 5, 3); if (shoelace(c) === n && bbox(c).w !== bbox(A).w && perimOf(c) !== P0) { B = c; break; } }
    if (!B) { B = n <= 5 ? rectPts(0, 0, n, 1) : null; for (var w = 5; !B && w >= 1; w--) if (n % w === 0 && n / w <= 3) B = rectPts(0, 0, w, n / w); if (!B) B = [[0, 0], [5, 0], [5, 1], [n - 5, 1], [n - 5, 2], [0, 2]]; }
    var u = 28, xa = 60, xb = 340, y0 = 80, steps = [], ba = bbox(A), bb = bbox(B);
    steps.push({ say: 'Do these two shapes have the same area? They look different.', ink: [title('Same area?'), outlineInk(A, xa, y0, u), outlineInk(B, xb, y0, u)] });
    steps.push({ say: 'Cover the first shape with unit squares and count: ' + n + '.', ink: cellsInk(cellsOf(A), xa, y0, u, function () { return 'g'; }).concat([T(xa + ba.w * u / 2, y0 + 3 * u + 36, sq(n), 'small')]) });
    steps.push({ say: 'Cover the second shape and count: ' + n + ' again.', ink: cellsInk(cellsOf(B), xb, y0, u, function () { return 'b'; }).concat([T(xb + bb.w * u / 2, y0 + 3 * u + 36, sq(n), 'small')]) });
    steps.push({ say: 'Do not judge by how they look. Count the squares.', ink: wrong(300, 250, 'looks bigger') });
    steps.push({ say: 'Both have ' + n + ' squares. Different shapes, the same area.', ink: [fin('Same area: ' + sq(n), 330)] });
    return tidy({ title: 'Same area, different shapes', steps: steps });
  }
  function sameAudit(q) {
    var n = cellsOf(q.target).length, r = SAME_R[q.lv];
    if (n < r[0] || n > r[1]) return 'target area ' + n;
    var hits = q.shapes.filter(function (s) { return cellsOf(s.p).length === n; });
    if (hits.length !== 1 || !q.shapes[q.ans].ok || cellsOf(q.shapes[q.ans].p).length !== n) return 'exactly one shape should have area ' + n;
    if (q.shapes.length !== r[2]) return 'choices at level ' + q.lv;
    if ((q.lv === 4) !== (q.kind === 'same-grid')) return 'squared paper only in gold';
    return aidAudit(q);
  }

  /* ================= FINISH: how many more tiles cover it? ================= */
  var FIN_CTX = ['A quilt in Nairobi needs square patches.', 'Workers are tiling a corner of a park in Madrid.', 'The AISR art room floor is being tiled.', 'A courtyard in Riyadh is being tiled.', 'A mosaic in Lisbon is being finished.', 'A garden path in Seoul is being paved.'];
  // without outlines, every row and every column must hold a laid tile, so the empty squares can be seen from the tiles
  function spans(have, p) {
    var b = bbox(p);
    for (var x = b.x; x < b.x + b.w; x++) if (!have.some(function (c) { return c[0] === x; })) return false;
    for (var y = b.y; y < b.y + b.h; y++) if (!have.some(function (c) { return c[1] === y; })) return false;
    return true;
  }
  function finishMake(lv, R) {
    var p, w, h, have, all, g = 0, kind;
    for (; g < 400; g++) {
      if (lv <= 2) { w = ri(4, 6, R); h = ri(3, 4, R); p = rectPts(0, 0, w, h); kind = 'R'; }
      else { var s = genShape(R, w = ri(lv === 3 ? 4 : 5, lv === 3 ? 6 : 8, R), h = ri(3, lv === 3 ? 4 : 5, R), kind = pick(['R', 'L', 'L', 'U'], R)); p = s; }
      all = cellsOf(p);
      var k = ri(1, h - 1, R), m = lv >= 2 ? ri(0, Math.min(2, w - 2), R) : 0, extraRow = lv === 4 ? ri(0, w - 1, R) : 0;
      var vert = lv === 1 && R() < 0.5;
      have = all.filter(function (c) { return vert ? c[0] < k + 1 : (c[1] < k || c[0] < m || (c[1] === k && c[0] < extraRow)); });
      var need = all.length - have.length, P = perimOf(p);
      if ((lv === 1 || spans(have, p)) && need >= 3 && have.length >= 2 && need <= 40 &&all.length !== need + 1 && [all.length, have.length, P].indexOf(need) < 0 && Math.abs(P - need) > 1 && Math.abs(have.length - need) > 1) break;
    }
    var nd = all.length - have.length, q = base('finish', 'finish', lv, pkey(p) + '-' + have.length + '-' + have.map(function (c) { return c.join(''); }).join(''));
    q.p = p; q.have = have; q.shape = kind;
    var ctx = lv === 4 ? pick(FIN_CTX, R) : ''; if (ctx) q.key += '-' + FIN_CTX.indexOf(ctx);
    q.text = (ctx ? ctx + ' ' : '') + 'Some square tiles are laid. How many more tiles will cover the whole shape?';
    q.say = sp(q.text);
    var Pm = perimOf(p), tips = {
      'gaps-overlaps': 'That counts every square, even the ones already laid. Count only the empty squares.',
      'count-error': 'Count only the empty part. Picture the tiles going on, row by row.',
      'area-perimeter': 'That goes around the edge. Count the empty squares inside the shape.',
      'slip': 'So close! Count the empty squares again, row by row.' };
    dialQ(q, nd, function (v) { if (v === all.length) return 'gaps-overlaps'; if (v === have.length) return 'count-error'; if (v === Pm) return 'area-perimeter'; return Math.abs(v - nd) === 1 ? 'slip' : 'count-error'; }, tips);
    q.explain = { steps: ['The whole shape takes ' + sq(all.length) + '.', have.length + ' tiles are laid already.', all.length + ' − ' + have.length + ' = ' + nd + ' more tiles.'] };
    q.main = true;
    var b = bbox(p);
    function pic(aid) { return function () { var empty = all.filter(function (c) { return !have.some(function (h2) { return h2[0] === c[0] && h2[1] === c[1]; }); }); return boxS(F({ w: b.w, h: b.h, u: uFor(b.w, b.h), poly: p, mat: 'm', cells: have.map(function (c) { return [c[0], c[1], 'g']; }).concat(aid ? empty.map(function (c) { return [c[0], c[1], 'e', 'd']; }) : []), alt: 'A shape with some square tiles laid' })); }; }
    setFig(q, pic(false), pic(true), 'Show the empty squares', pic(true));
    return q;
  }
  function finishBoard(q, R) {
    var w, h; do { w = ri(4, 6, R); h = ri(3, 4, R); } while (w * h === cellsOf(q.p).length);
    var k = ri(1, h - 2, R), p = rectPts(0, 0, w, h), all = cellsOf(p), have = all.filter(function (c) { return c[1] < k; }), empty = all.filter(function (c) { return c[1] >= k; }), u = Math.min(38, Math.floor(150 / h)), x0 = Math.round(270 - w * u / 2), y0 = 66, steps = [];
    steps.push({ say: 'Some tiles are laid. How many more will cover the mat?', ink: [title('How many more tiles?'), { t: 'rect', x: x0, y: y0, width: w * u, height: h * u, cls: '' }].concat(cellsInk(have, x0, y0, u, function () { return 'g'; })) });
    steps.push({ say: 'Draw the empty squares. They line up with the tiles above.', ink: cellsInk(empty, x0, y0, u, function () { return 'w'; }, true) });
    var rowsLeft = []; for (var y = k; y < h; y++) rowsLeft.push(w);
    steps.push({ say: 'Count the empty squares row by row: ' + rowsLeft.join(', ') + '. That is ' + empty.length + '.', ink: rowsLeft.map(function (n, i) { return T(x0 + w * u + 26, y0 + (k + i) * u + u / 2 + 8, n, 'small'); }) });
    steps.push({ say: 'Not ' + all.length + '. That counts the tiles already laid too.', ink: wrong(300, y0 + h * u + 44, all.length + ' tiles') });
    steps.push({ say: empty.length + ' more tiles will cover the mat.', ink: [fin(empty.length + ' more tiles', 330)] });
    return tidy({ title: 'Finish the tiling', steps: steps });
  }
  function finishAudit(q) {
    var all = cellsOf(q.p), nd = all.filter(function (c) { return !q.have.some(function (h) { return h[0] === c[0] && h[1] === c[1]; }); }).length;
    if (q.ans !== nd || q.ans !== all.length - q.have.length) return 'answer';
    if (q.have.some(function (h) { return !inside(q.p, h[0] + 0.5, h[1] + 0.5); })) return 'a laid tile outside';
    if (q.detect(all.length) !== 'gaps-overlaps') return 'the whole count not read as gaps-overlaps';
    if (q.lv <= 2 && q.shape !== 'R') return 'only rectangles below level 3';
    if (q.lv >= 2 && !spans(q.have, q.p)) return 'a row or column with no laid tile';
    return aidAudit(q);
  }

  /* ================= MISTAKE: who is right? ================= */
  var MIS_FORMS = { 1: ['edge', 'adds'], 2: ['edge', 'adds', 'gaps'], 3: ['edge', 'adds', 'gaps', 'perim', 'sizes'], 4: ['perim', 'gaps', 'sizes', 'neither'] };
  function misMake(lv, R) {
    var form = pick(MIS_FORMS[lv], R), nm = twoNames(R), q, tips = {}, w, h, p, A;
    do { w = ri(3, 6, R); h = ri(3, 4, R); p = rectPts(0, 0, w, h); } while (!goodCount(p));
    A = w * h;
    if (form === 'sizes') {
      var bw = 2 * ri(1, 3, R), bh = 2 * ri(1, 2, R), nB = bw * bh / 4, nS = bw * bh;
      q = base('mistake', 'mis-sizes', lv, bw + 'x' + bh + nm.join('')); q.bw = bw; q.bh = bh;
      q.text = nm[0] + ' covered a mat with ' + nB + ' big squares. ' + nm[1] + ' covered the same mat with ' + nS + ' small squares. ' + nm[0] + ' says the area is ' + nB + ' squares. ' + nm[1] + ' says ' + nS + ' squares. Who is right?';
      choiceQ(q, [{ t: 'Only ' + nm[0], tag: 'unit-size' }, { t: 'Only ' + nm[1], tag: 'unit-size' }, { t: 'Both: their squares are different sizes', ok: true }], R, true);
      tips['unit-size'] = 'It is the same mat. Big squares need fewer, small squares need more. Both are right if they say which square they used.';
      q.explain = { steps: ['It is the same mat.', 'Each big square is 4 small squares: ' + nB + ' big = ' + nS + ' small.', 'Both are right. Always say the square unit.'] };
      tipsFn(q, tips); q.say = sp(q.text); q.main = true;
      var pic = function (aid) { return function () { var u = uHalf(bw, bh); return rowS([[bigMat(bw, bh, u, aid), nm[0] + ': ' + nB + ' big'], [smallMat(bw, bh, u), nm[1] + ': ' + nS + ' small']]); }; };
      setFig(q, pic(false), pic(true), 'Show the small squares', pic(true));
      return q;
    }
    var s0 = null, W = function (f) { return f === 'edge' ? edgeCount(p) : f === 'adds' ? w + h : f === 'perim' ? perimOf(p) : tilesIn(s0); };
    var tagOf = { edge: 'area-perimeter', adds: 'adds-sides', perim: 'area-perimeter', gaps: 'gaps-overlaps' };
    var forms = form === 'neither' ? shuffle(['edge', 'adds', 'perim'], R).slice(0, 2) : [form];
    if (form === 'gaps') { s0 = tilingSpec(w, h, 'gaps', R); }
    var says, tags;
    if (form === 'neither') { says = [W(forms[0]), W(forms[1])]; tags = [tagOf[forms[0]], tagOf[forms[1]]]; if (says[0] === says[1]) { forms = ['edge', 'adds']; says = [W('edge'), W('adds')]; tags = ['area-perimeter', 'adds-sides']; } }
    else { var first = R() < 0.5, wv = W(form); says = first ? [wv, A] : [A, wv]; tags = first ? [tagOf[form], null] : [null, tagOf[form]]; }
    q = base('mistake', 'mis-' + form, lv, w + 'x' + h + '-' + says.join('-') + nm.join('') + (s0 ? skey(s0) : '')); q.w = w; q.h = h; q.says = says; q.s0 = s0; q.forms = forms;
    var thing = form === 'gaps' ? 'mat' : pick(['rug', 'carpet', 'mat', 'tray'], R);
    q.text = (form === 'gaps' ? nm[0] + ' and ' + nm[1] + ' look at this tiled mat. ' : '') + nm[0] + ' says the area of this ' + thing + ' is ' + sq(says[0]) + '. ' + nm[1] + ' says ' + sq(says[1]) + '. Who is right?';
    choiceQ(q, [{ t: nm[0], ok: says[0] === A, tag: tags[0] }, { t: nm[1], ok: says[1] === A, tag: tags[1] }, { t: 'Neither', ok: form === 'neither', tag: 'count-error' }], R, true);
    var why = { edge: 'Counting only the edge squares leaves out the inside. Area counts every square: ' + A + '.',
      adds: 'Adding ' + w + ' and ' + h + ' misses most squares. There are ' + h + ' rows of ' + w + ' squares: ' + A + '.',
      perim: perimOf(p) + ' is the distance around the edge. Area counts the squares inside: ' + A + '.',
      gaps: 'The tiles leave gaps, so counting tiles is not enough. With the gaps filled, the area is ' + A + '.' };
    forms.forEach(function (f) { tips[tagOf[f]] = why[f]; });
    tips['count-error'] = 'Count every square, row by row: ' + h + ' rows of ' + w + '. That makes ' + A + '.';
    tipsFn(q, tips); q.say = sp(q.text); q.main = true;
    var right = says[0] === A ? nm[0] : says[1] === A ? nm[1] : null;
    q.explain = { steps: ['Count every square, inside too.', h + ' rows of ' + w + ' squares make ' + A + '.', right ? right + ' is right.' : 'Neither ' + says[0] + ' nor ' + says[1] + ' is right.'] };
    var u = function () { return uFor(w + 1, h + 1); };
    if (form === 'gaps') setFig(q, function () { return boxS(tilingPic(s0, u())); }, function () { return boxS(tilingPic(s0, u(), true)); }, 'Show me the gaps', function () { return boxS(covered(p, { u: u(), rowsCol: true, rowNums: true })); });
    else setFig(q, function () { return boxS(covered(p, { u: u() })); }, function () { return boxS(covered(p, { u: u(), rowsCol: true })); }, 'Count row by row', function () { return boxS(covered(p, { u: u(), rowsCol: true, rowNums: true })); });
    return q;
  }
  function misBoard(q, R) {
    var form = q.kind.slice(4); if (form === 'neither') form = q.forms[0];
    if (form === 'sizes' || form === 'gaps') form = form === 'gaps' ? 'gaps' : 'sizes';
    if (form === 'sizes') { var B = sizesBoard({ bw: 0 }, R); B.title = 'Who is right?'; return B; }
    if (form === 'gaps') { var C = coverBoard({ how: 'gaps', w: q.w, h: q.h }, R); C.title = 'Who is right?'; return C; }
    var w, h, p; do { w = ri(3, 5, R); h = ri(3, 4, R); p = rectPts(0, 0, w, h); } while (!goodCount(p) || (w === q.w && h === q.h));
    var A = w * h, wv = form === 'edge' ? edgeCount(p) : form === 'adds' ? w + h : perimOf(p), u = Math.min(36, Math.floor(140 / h)), x0 = Math.round(270 - w * u / 2), y0 = 70, steps = [];
    var why = { edge: 'Sam counted only the squares on the edge. The squares inside count too.', adds: 'Sam added ' + w + ' and ' + h + '. That misses the squares in the middle.', perim: 'Sam went around the edge. That is the distance around, not the area.' }[form];
    steps.push({ say: 'Sam says the area of this rug is ' + wv + ' squares. Is Sam right?', ink: [title('Sam: ' + sq(wv))].concat(cellsInk(cellsOf(p), x0, y0, u)) });
    steps.push({ say: 'Count every square, row by row: ' + h + ' rows of ' + w + '.', ink: cellsInk(cellsOf(p), x0, y0, u, function (c) { return c[1] % 2 ? 'b' : 'a'; }).concat(rowCounts(p).map(function (n, i) { return T(x0 + w * u + 26, y0 + i * u + u / 2 + 8, n, 'small'); })) });
    steps.push({ say: 'The rows make ' + A + ' squares.', ink: [T(300, y0 + h * u + 40, rowCounts(p).join(' + ') + ' = ' + A, 'lab')] });
    steps.push({ say: why, ink: wrong(Math.min(90, x0 - 70), y0 + h * u / 2 + 10, 'Sam: ' + wv) });  // beside the rug, clear of the answer row below
    steps.push({ say: 'Sam is not right. The area is ' + A + ' squares.', ink: [fin('Area = ' + sq(A), 330)] });
    return tidy({ title: 'Check the answer', steps: steps });
  }
  function misAudit(q) {
    if (MIS_FORMS[q.lv].indexOf(q.kind.slice(4)) < 0) return q.kind + ' at level ' + q.lv;
    if (q.kind === 'mis-sizes') { if (q.choices[q.ans].indexOf('Both') !== 0) return 'sizes: both are right'; return aidAudit(q); }
    var A = cellsOf(rectPts(0, 0, q.w, q.h)).length, right = q.says.indexOf(A);
    if (q.says[0] === q.says[1]) return 'both say the same';
    if (q.ans !== (right < 0 ? 2 : right)) return 'right person';
    if (q.kind === 'mis-neither' && right >= 0) return 'neither form has a right answer';
    if (q.kind === 'mis-gaps' && q.says.indexOf(tilesIn(q.s0)) < 0) return 'gaps count';
    return aidAudit(q);
  }

  var fam = {
    cover: { make: coverMake, board: coverBoard, audit: coverAudit },
    count: { make: countMake, board: countBoard, audit: countAudit },
    units: { make: unitsMake, board: unitsBoard, audit: unitsAudit },
    sizes: { make: sizesMake, board: sizesBoard, audit: sizesAudit },
    rows: { make: rowsMake, board: rowsBoard, audit: rowsAudit },
    same: { make: sameMake, board: sameBoard, audit: sameAudit },
    finish: { make: finishMake, board: finishBoard, audit: finishAudit },
    mistake: { make: misMake, board: misBoard, audit: misAudit }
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
    if (q.explain.steps.length > 3 || q.explain.steps.some(function (s) { return s.length > 90; })) return 'worked steps too long for a phone: ' + q.explain.steps.join(' | ');
    return '';
  }
  function skill(id, f) {
    var Fm = fam[f];
    return {
      id: id,
      make: function (score, R, recent) { var lv = lev(score); return fresh(function (R) { var q = Fm.make(lv, R); q.level = lv; return q; }, R, recent || []); },
      board: function (q, R) { return Fm.board(q, R); },
      audit: function (q) { return (q.fam !== f ? 'wrong family ' + q.fam : '') || Fm.audit(q) || tagAudit(q); },
      boardAudit: boardAudit
    };
  }
  window.G23AreaTiles = { lev: lev, fresh: fresh, boardAudit: boardAudit, fam: fam, skill: skill, tagAudit: tagAudit };
})();
