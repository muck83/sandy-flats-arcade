/* Shared kit for the ge-shapes Practice to 100 skills (g23/practice/ge-shapes/*.js): 2D shapes by their attributes,
   quadrilateral families, putting shapes together and the faces of solids (2.G.1, 3.G.1).
   Exposed as window.G23GeShapes. Every generator lives here as a family (fam.<name>.make(lv, R), board, audit) so the
   mixed review can reuse them, like g23/practice/fr-shares/.
   Levels (from the score): 1 (0-39) the model is shown (sides numbered from a start mark, the name chart, right-angle
   marks and equal-side ticks, the faces of a solid laid flat); 2 (40-69) the model sits behind a "Show me" button;
   3 (70-89) the shape alone; 4 (90-100, gold) contexts in Riyadh, AISR and around the world, concave and many-sided
   shapes, and picture choices ("Which one is NOT a square?"). After a miss, explain.fig brings the model back.
   Shapes are turned to unusual angles at every level: a shape is named by its sides and corners, never by how it sits.
   Tags are the ge-shapes lesson's (g23/modules/ge-shapes.js): turned-diamond, square-not-rect, prototype-triangle,
   size-orientation, count-sides; 'slip' is any other wrong answer (as in the lesson).
   Pictures are the shapes still figures (G23Fig.shape and G23Fig.solid, g23/shapes.js), built only when shown, so
   g23/tools/validate-practice.js runs every generator in node. Each answer is re-derived by this kit's own small
   analyser (corners, right angles, equal sides, parallel sides) from the shape's corner list. Our own wording: no IXL text. */
(function () {
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function lev(score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; }
  function fresh(gen, R, recent) { for (var g = 0; g < 80; g++) { var q = gen(R); if (q && recent.indexOf(q.key) < 0) return q; } return gen(R); }
  function cap(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function sp(t) { return String(t).replace(/souq/g, 'sook').replace(/kashta/g, 'KASH-ta').replace(/AISR/g, 'A I S R').replace(/ {2,}/g, ' ').trim(); }
  var NAMES = ['Noura', 'Arjun', 'Sofia', 'Omar', 'Lina', 'Mateo', 'Aisha', 'Kenji', 'Priya', 'Yusuf', 'Amara', 'Ji-woo', 'Reem', 'Kai', 'Zara', 'Tomás', 'Leila', 'Daniel', 'Faisal', 'Mei', 'Kwame', 'Hana'];
  function two(R) { var a = pick(NAMES, R), b; do { b = pick(NAMES, R); } while (b === a); return [a, b]; }
  var WORD = { 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 8: 'eight', 9: 'nine', 10: 'ten', 12: 'twelve' };

  /* ---------- shapes: corner lists (y goes down the screen) ---------- */
  function rot(pts, deg, c) {
    var a = deg * Math.PI / 180, cx = 0, cy = 0;
    if (c) { cx = c[0]; cy = c[1]; } else { pts.forEach(function (p) { cx += p[0]; cy += p[1]; }); cx /= pts.length; cy /= pts.length; }
    return pts.map(function (p) { var x = p[0] - cx, y = p[1] - cy; return [Math.round((cx + x * Math.cos(a) - y * Math.sin(a)) * 1000) / 1000, Math.round((cy + x * Math.sin(a) + y * Math.cos(a)) * 1000) / 1000]; });
  }
  function mid(pts) { var cx = 0, cy = 0; pts.forEach(function (p) { cx += p[0]; cy += p[1]; }); return [cx / pts.length, cy / pts.length]; }
  function ngon(n, r, start, sx) { var o = []; for (var i = 0; i < n; i++) { var a = (start + i * 360 / n) * Math.PI / 180; o.push([Math.round((r + r * Math.cos(a)) * (sx || 1) * 1000) / 1000, Math.round((r + r * Math.sin(a)) * 1000) / 1000]); } return o; }
  function star(n, r1, r2) { var o = []; for (var i = 0; i < 2 * n; i++) { var a = (-90 + i * 180 / n) * Math.PI / 180, r = i % 2 ? r2 : r1; o.push([Math.round((r1 + r * Math.cos(a)) * 1000) / 1000, Math.round((r1 + r * Math.sin(a)) * 1000) / 1000]); } return o; }
  // each base shape: pts, a short description (ds) and whether it is convex (right-angle counts are only asked of convex shapes)
  var SH = {
    triEq: { pts: [[0, 1.732], [2, 1.732], [1, 0]], ds: 'triangle' },
    triRight: { pts: [[0, 0], [0, 2.4], [1.4, 2.4]], ds: 'triangle' },
    triThin: { pts: [[0, 0.4], [3.4, 0], [0.6, 1.3]], ds: 'long thin triangle' },
    triTall: { pts: [[0, 3], [1.2, 0], [2.4, 3]], ds: 'tall triangle' },
    triWide: { pts: [[0, 1], [4, 1], [1, 0]], ds: 'flat triangle' },
    triScal: { pts: [[0, 0], [3, 0], [1, 2.2]], ds: 'triangle' },
    sq: { pts: [[0, 0], [2, 0], [2, 2], [0, 2]], ds: 'square' },
    rect: { pts: [[0, 0], [3, 0], [3, 1.4], [0, 1.4]], ds: 'rectangle' },
    rectLong: { pts: [[0, 0], [4, 0], [4, 1], [0, 1]], ds: 'long rectangle' },
    rh: { pts: [[0, 0], [2, 0], [3, 1.732], [1, 1.732]], ds: 'rhombus' },
    rh2: { pts: [[0, 0], [5, 0], [8, 4], [3, 4]], ds: 'rhombus' },
    par: { pts: [[0.8, 0], [3, 0], [2.2, 1.4], [0, 1.4]], ds: 'parallelogram' },
    trap: { pts: [[1, 0], [2.2, 0], [3, 1.4], [0, 1.4]], ds: 'trapezoid' },
    trapR: { pts: [[0, 0], [2, 0], [3, 1.6], [0, 1.6]], ds: 'quadrilateral' },
    kite: { pts: [[1, 0], [2, 1], [1, 3], [0, 1]], ds: 'kite' },
    quadIrr: { pts: [[0, 0], [3, 0.4], [2.4, 2], [0.4, 1.6]], ds: 'quadrilateral' },
    quad1R: { pts: [[0, 0], [3, 0], [2.2, 1.8], [0, 1.2]], ds: 'quadrilateral' },
    dart: { pts: [[0, 0], [1.5, 1], [3, 0], [1.5, 3]], ds: 'arrowhead', concave: true },
    pentReg: { pts: ngon(5, 1, -90), ds: 'pentagon' },
    house: { pts: [[0, 1.2], [1, 0], [2, 1.2], [2, 2.6], [0, 2.6]], ds: 'pentagon' },
    pentIrr: { pts: [[0, 0], [2, 0], [3, 1.2], [1.6, 2.4], [0, 1.6]], ds: 'pentagon' },
    pentCave: { pts: [[0, 0], [3, 0], [3, 2], [1.5, 1], [0, 2]], ds: 'pentagon', concave: true },
    hexReg: { pts: ngon(6, 1, 0), ds: 'hexagon' },
    hexLong: { pts: [[1, 0], [3, 0], [4, 1], [3, 2], [1, 2], [0, 1]], ds: 'hexagon' },
    hexIrr: { pts: [[0, 1], [1, 0], [3, 0.3], [3.4, 1.6], [2, 2.4], [0.4, 2.2]], ds: 'hexagon' },
    hex2R: { pts: [[0, 0], [2, 0], [2, 1], [1.5, 2], [0.5, 2], [0, 1]], ds: 'hexagon' },
    hexL: { pts: [[0, 0], [1, 0], [1, 2], [2.4, 2], [2.4, 3], [0, 3]], ds: 'L-shaped hexagon', concave: true },
    octReg: { pts: ngon(8, 1, 22.5), ds: 'octagon' },
    octWide: { pts: ngon(8, 1, 22.5, 1.6), ds: 'octagon' },
    octT: { pts: [[0, 0], [3, 0], [3, 1], [2, 1], [2, 3], [1, 3], [1, 1], [0, 1]], ds: 'T-shaped octagon', concave: true },
    arrow: { pts: [[0, 1], [1.6, 1], [1.6, 0], [3, 1.5], [1.6, 3], [1.6, 2], [0, 2]], ds: 'arrow', concave: true },
    star5: { pts: star(5, 1.4, 0.6), ds: 'star', concave: true },
    cross: { pts: [[1, 0], [2, 0], [2, 1], [3, 1], [3, 2], [2, 2], [2, 3], [1, 3], [1, 2], [0, 2], [0, 1], [1, 1]], ds: 'cross', concave: true }
  };
  function S(id) { return SH[id]; }

  /* ---------- the analyser: the kit's own check of every answer ---------- */
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1]]; }
  function crs(u, v) { return u[0] * v[1] - u[1] * v[0]; }
  function dot(u, v) { return u[0] * v[0] + u[1] * v[1]; }
  function len(u) { return Math.sqrt(dot(u, u)); }
  function corners(pts) {
    var out = [], n = pts.length;
    for (var i = 0; i < n; i++) { var a = pts[(i - 1 + n) % n], b = pts[i], c = pts[(i + 1) % n], u = sub(a, b), v = sub(c, b); if (Math.abs(crs(u, v)) > 1e-3 * len(u) * len(v)) out.push(b); }
    return out;
  }
  function info(ptsIn) {
    var P = corners(ptsIn), n = P.length, area = 0, i;
    for (i = 0; i < n; i++) area += crs(P[i], P[(i + 1) % n]);
    var sg = area > 0 ? 1 : -1, ra = 0, convex = true, lens = [];
    for (i = 0; i < n; i++) {
      var a = P[(i - 1 + n) % n], b = P[i], c = P[(i + 1) % n], u = sub(a, b), v = sub(c, b), turn = crs(sub(b, a), sub(c, b)) * sg;
      if (turn < 0) convex = false;
      if (turn > 0 && Math.abs(dot(u, v)) <= 2e-3 * len(u) * len(v)) ra++;
      lens.push(len(sub(c, b)));
    }
    var eq = lens.every(function (l) { return Math.abs(l - lens[0]) <= 2e-3 * lens[0]; }), par = 0;
    if (n === 4) for (i = 0; i < 2; i++) { var e1 = sub(P[i + 1], P[i]), e2 = sub(P[(i + 3) % 4], P[(i + 2) % 4]); if (Math.abs(crs(e1, e2)) <= 2e-3 * len(e1) * len(e2)) par++; }
    var kind = n === 3 ? 'triangle' : n === 4 ? (ra === 4 && eq ? 'square' : ra === 4 ? 'rectangle' : eq ? 'rhombus' : par === 2 ? 'parallelogram' : 'quadrilateral') : NG[n] || 'polygon';
    var names = n !== 4 ? [kind] : ['quadrilateral'].concat(ra === 4 ? ['rectangle'] : [], eq ? ['rhombus'] : [], ra === 4 && eq ? ['square'] : []);
    return { n: n, ra: ra, eq: eq, par: par, convex: convex, kind: kind, names: names, lens: lens };
  }
  var NG = { 3: 'triangle', 4: 'quadrilateral', 5: 'pentagon', 6: 'hexagon', 7: 'heptagon', 8: 'octagon', 10: 'decagon', 12: 'dodecagon' };
  var TAUGHT = [3, 4, 5, 6, 8];
  function aName(n) { var w = NG[n]; return (/^[aeiou]/.test(w) ? 'An ' : 'A ') + w; }
  // equal-side ticks: sides of the same length get the same mark
  function sideTicks(pts) {
    // side i joins pts[i] and pts[i+1]
    var n = pts.length, L = [], groups = [], out = [];
    for (var i = 0; i < n; i++) L.push(len(sub(pts[(i + 1) % n], pts[i])));
    L.forEach(function (l) { var g = -1; groups.forEach(function (x, j) { if (Math.abs(x - l) <= 2e-3 * l) g = j; }); if (g < 0) { groups.push(l); g = groups.length - 1; } out.push(['|', '||', '|||', '||||'][Math.min(g, 3)]); });
    return out;
  }
  function numLabels(n, upto) { var a = []; for (var i = 0; i < n; i++) a.push(i < upto ? String(i + 1) : ''); return a; }

  // an unusual turn: never flat, never a quarter turn (so a square looks like a "diamond", a triangle points sideways or down)
  var ODD = [20, 30, 45, 60, 110, 135, 160, 200, 225, 250, 290, 315, 340];
  function oddTurn(R) { return pick(ODD, R); }
  function turn(R, p) { return R() < (p == null ? 0.75 : p) ? oddTurn(R) : pick([0, 90, 180], R); }
  // a base shape turned: { id, pts, deg }
  function place(id, deg) { return { id: id, deg: deg, pts: deg ? rot(SH[id].pts, deg) : SH[id].pts.slice() }; }

  /* ---------- pictures (strings; built only when shown) ---------- */
  function phone() { return typeof window !== 'undefined' && window.innerWidth < 600; }
  function px(base) { if (typeof window === 'undefined' || !window.innerWidth) return base; var p = phone() ? base * 0.9 : base * 1.35; return Math.round(Math.min(p, window.innerHeight * (phone() ? 0.25 : 0.36))); }
  function shp(pts, o) { return window.G23Fig && G23Fig.shape ? G23Fig.shape(Object.assign({ pts: pts, px: 150, alt: 'A shape' }, o || {})) : ''; }
  function sol(kind, size) { return window.G23Fig && G23Fig.solid ? G23Fig.solid(kind, { px: size || 150 }) : ''; }
  function frame(inner) { return '<div style="background:var(--paper,#FFF9EC);border:2px solid var(--line,#E2DED3);border-radius:16px;padding:8px;width:100%;box-sizing:border-box;text-align:center">' + inner + '</div>'; }
  function note(t) { return '<p style="margin:4px 0 0;font-size:17px;font-weight:800;line-height:1.25;color:var(--nav,#254761)">' + t + '</p>'; }
  function rowH(items) { return '<div style="display:flex;gap:10px;justify-content:center;align-items:flex-end;flex-wrap:wrap">' + items.map(function (it) { return '<div style="text-align:center">' + it.h + (it.l ? '<b style="display:block;font-size:16px">' + it.l + '</b>' : '') + '</div>'; }).join('') + '</div>'; }
  function chart() {
    return '<div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin-top:4px">' + TAUGHT.map(function (n) {
      return '<span style="border:2px solid var(--line,#E2DED3);background:#fff;border-radius:10px;padding:2px 8px;font-size:15px;font-weight:800"><b style="font-size:19px">' + n + '</b> ' + NG[n] + '</span>';
    }).join('') + '</div>';
  }
  function raKey() { return '<span style="display:inline-block;vertical-align:-3px;width:16px;height:16px;border-left:3px solid #1F7A52;border-bottom:3px solid #1F7A52;margin-right:4px"></span>'; }
  // a picture choice inside a button (aria text is the choice's short words)
  function chPic(pts, o) { return '<span style="display:block;padding:2px">' + shp(pts, Object.assign({ px: phone() ? 92 : 124 }, o || {})) + '</span>'; }

  function node(html) { var d = document.createElement('div'); d.className = 'ges-fig'; d.style.cssText = 'display:grid;gap:6px;justify-items:center;width:100%'; d.innerHTML = html; return d; }
  function revealNode(plain, model, label, after) {
    var box = document.createElement('div'), b = document.createElement('button');
    box.className = 'ges-reveal'; box.style.cssText = 'display:grid;gap:8px;justify-items:center;width:100%';
    b.type = 'button'; b.className = 'g23-toolbtn'; b.textContent = label || '👀 Show me';
    if (plain) box.appendChild(node(plain()));
    b.onclick = function () { box.innerHTML = ''; if (model) box.appendChild(node(model())); if (after) after(); };
    box.appendChild(b); return box;
  }
  // level 1: the model shown; level 2: the plain picture and a button that swaps in the model; 3 and 4: the plain picture
  function figModel(lv, plain, model, label) {
    if (lv === 1) return { model: 'shown', node: function () { return node(model()); } };
    if (lv === 2) return { model: 'reveal', reveal: true, node: function () { return revealNode(plain, model, label); } };
    return plain ? { model: null, node: function () { return node(plain()); } } : null;
  }
  function figPlain(html) { return { model: null, node: function () { return node(html()); } }; }
  function exFig(html) { return { node: function () { return node(html()); } }; }

  /* ---------- answers and tips ---------- */
  // opts: [{ t (spoken/aria text), ok, tag, h (html for a picture choice) }]
  function choiceQ(q, opts, R, keep) {
    var o = keep ? opts : shuffle(opts, R);
    // picture choices are read out by position (Shape A, B, C): a name such as "Rhombus" would give the answer away
    if (o.some(function (x) { return x.h != null; })) o.forEach(function (x, i) { x.name = x.t; x.t = 'Shape ' + 'ABCD'.charAt(i); });
    q.input = 'choice'; q.choices = o.map(function (x) { return x.t; }); q.ans = o.map(function (x) { return !!x.ok; }).indexOf(true); q.opts = o;
    if (o.some(function (x) { return x.h != null; })) q.choicesHtml = o.map(function (x) { return x.h || x.t; });
    q.check = function (i) { return i === q.ans; };
    q.detect = function (i) { return o[i] && !o[i].ok ? o[i].tag : null; };
    q.tools = []; return q;
  }
  function dialQ(q, det) { q.input = 'dial'; q.check = function (v) { return v === q.ans; }; q.detect = function (v) { return v === q.ans ? null : det(v) || 'slip'; }; q.places = ['t', 'o']; q.tools = []; return q; }
  var TIP = {
    'turned-diamond': 'Turning a square does not change it. It still has 4 equal sides and 4 right angles, so it is still a square. "Diamond" is not a maths name.',
    'square-not-rect': 'A rectangle needs 4 right angles. A square has 4 right angles, so a square is a rectangle too. One shape can have more than one name.',
    'prototype-triangle': 'Any shape with 3 straight sides is a triangle. It can point any way, and its sides do not need to be equal.',
    'size-orientation': 'Turning a shape or making it bigger or smaller does not change its name. Count its sides and look at its corners.',
    'count-sides': 'Put your finger on one side and call it 1. Go around once and stop when you are back. Then you never miss a side or count one twice.'
  };
  function tipsQ(q, extra) { var m = Object.assign({}, TIP, extra || {}); q.tips = m; q.tip = function (tag) { return m[tag] || m.slip || ''; }; }

  /* ---------- whiteboard drawing (600 x 340) ---------- */
  function tx(x, y, txt, cls, anchor) { return { t: 'text', x: Math.round(x), y: Math.round(y), 'text-anchor': anchor || 'middle', cls: cls || 'lab', txt: String(txt) }; }
  function title(a) { return [tx(300, 44, a, 'lab')]; }
  // x: the answer's centre (default 300; the right-hand column when the shape's side numbers reach the bottom)
  function answerInk(txt, y, x) { y = Math.min(y || 326, 326); x = x || 300; var w = Math.max(200, txt.length * 14 + 40); return [tx(x, y, txt, 'lab good'), { t: 'rect', x: Math.round(x - w / 2), y: y - 32, width: Math.round(w), height: 44, rx: 12, cls: 'ring' }]; }
  // fit a corner list into a box centred at (cx, cy) of at most w x h; returns the board corners Q and a mapper
  function fit(pts, cx, cy, w, h) {
    var xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; }), x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
    var k = Math.min(w / Math.max(x1 - x0, 1e-6), h / Math.max(y1 - y0, 1e-6)), ox = cx - (x1 - x0) * k / 2, oy = cy - (y1 - y0) * k / 2;
    var T = function (p) { return [Math.round((ox + (p[0] - x0) * k) * 10) / 10, Math.round((oy + (p[1] - y0) * k) * 10) / 10]; };
    return { Q: pts.map(T), T: T, bb: [Math.floor(ox), Math.floor(oy), Math.ceil(ox + (x1 - x0) * k), Math.ceil(oy + (y1 - y0) * k)] };
  }
  function polyInk(F, fill) { return { t: 'path', d: 'M' + F.Q.map(function (p) { return p[0] + ' ' + p[1]; }).join(' L') + ' Z', cls: '', style: 'fill:' + (fill || '#D7E6F3') + ';stroke:#22313F;stroke-width:3.5;stroke-linejoin:round', bb: F.bb }; }
  // a dashed line drawn as short pen strokes (the pen animation would draw one dashed line solid)
  function dashInk(a, b) { var out = [], L = len(sub(b, a)), k = Math.max(2, Math.round(L / 14)); for (var i = 0; i < k; i += 2) { var t0 = i / k, t1 = Math.min(1, (i + 1) / k); out.push(segInk([a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0], [a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1], false, 'hop back')); } return out; }
  function segInk(a, b, dashed, cls) { return { t: 'line', x1: Math.round(a[0]), y1: Math.round(a[1]), x2: Math.round(b[0]), y2: Math.round(b[1]), cls: cls || 'hop', style: dashed ? 'stroke-dasharray:8 6;stroke-width:3' : 'stroke-width:4' }; }
  function centre(Q) { return mid(Q); }
  // side numbers just outside each side (from..to, 0-based side index)
  function sideNums(F, from, to, cls) {
    // on each side's outward normal (not the direction from the centre, which points into a concave shape's notch)
    var Q = F.Q, n = Q.length, out = [], area = 0, i;
    for (i = 0; i < n; i++) area += crs(Q[i], Q[(i + 1) % n]);
    var sg = area > 0 ? 1 : -1;
    for (i = from; i < to; i++) {
      var a = Q[i], b = Q[(i + 1) % n], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], e = sub(b, a), L = len(e) || 1, nx = e[1] / L * sg, ny = -e[0] / L * sg, off = L < 50 ? 24 : 20;
      out.push(tx(m[0] + nx * off, m[1] + ny * off + 8, i + 1, cls || 'small'));
    }
    return out;
  }
  // right-angle marks at the convex right corners
  function raInk(F) {
    var Q = F.Q, n = Q.length, out = [], area = 0, i;
    for (i = 0; i < n; i++) area += crs(Q[i], Q[(i + 1) % n]);
    for (i = 0; i < n; i++) {
      var a = Q[(i - 1 + n) % n], b = Q[i], c = Q[(i + 1) % n], u = sub(a, b), v = sub(c, b), lu = len(u), lv = len(v);
      if (Math.abs(dot(u, v)) > 2e-2 * lu * lv || crs(sub(b, a), sub(c, b)) * area <= 0) continue;
      var s = 14, p1 = [b[0] + u[0] / lu * s, b[1] + u[1] / lu * s], p3 = [b[0] + v[0] / lv * s, b[1] + v[1] / lv * s], p2 = [p1[0] + v[0] / lv * s, p1[1] + v[1] / lv * s];
      out.push({ t: 'path', d: 'M' + Math.round(p1[0]) + ' ' + Math.round(p1[1]) + ' L' + Math.round(p2[0]) + ' ' + Math.round(p2[1]) + ' L' + Math.round(p3[0]) + ' ' + Math.round(p3[1]), cls: 'ring', style: 'fill:none;stroke-width:3' });
    }
    return out;
  }
  // equal-side ticks across the middle of each side
  function tickInk(F, pts) {
    var Q = F.Q, n = Q.length, marks = sideTicks(pts), out = [];
    for (var i = 0; i < n; i++) {
      var a = Q[i], b = Q[(i + 1) % n], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], e = sub(b, a), L = len(e) || 1, ux = e[0] / L, uy = e[1] / L, k = marks[i].length;
      for (var j = 0; j < k; j++) { var o = (j - (k - 1) / 2) * 7, c = [m[0] + ux * o, m[1] + uy * o]; out.push({ t: 'line', x1: Math.round(c[0] - uy * 9), y1: Math.round(c[1] + ux * 9), x2: Math.round(c[0] + uy * 9), y2: Math.round(c[1] - ux * 9), cls: 'hop', style: 'stroke-width:3' }); }
    }
    return out;
  }
  function boardAudit(B) {
    var bad = '', fs = { big: 46, lab: 28, small: 22, tick: 20 };
    if (!B || !B.steps || B.steps.length < 3 || B.steps.length > 6) return 'a board needs 3 to 6 steps';
    B.steps.forEach(function (s, si) {
      if (!s.ink || !s.say) bad = 'step ' + si + ' empty';
      if (/—/.test(s.say)) bad = 'em dash in step ' + (si + 1);
      s.ink.forEach(function (sh) {
        var xs = [sh.x, sh.x1, sh.x2, sh.cx].filter(function (v) { return v != null; }), ys = [sh.y, sh.y1, sh.y2, sh.cy].filter(function (v) { return v != null; });
        if (sh.t === 'rect') { xs.push(sh.x + sh.width); ys.push(sh.y + sh.height); }
        if (sh.t === 'circle') { xs.push(sh.cx - sh.r, sh.cx + sh.r); ys.push(sh.cy - sh.r, sh.cy + sh.r); }
        if (sh.t === 'text') { var f = fs[(sh.cls || '').split(' ')[0]] || 30, w = String(sh.txt).length * f * 0.5, an = sh['text-anchor']; xs.push(an === 'start' ? sh.x + w : an === 'end' ? sh.x - w : sh.x - w / 2, an === 'start' ? sh.x : an === 'end' ? sh.x : sh.x + w / 2); ys.push(sh.y - f * 0.75); }
        if (sh.t === 'path' && sh.bb) { xs.push(sh.bb[0], sh.bb[2]); ys.push(sh.bb[1], sh.bb[3]); }
        else if (sh.t === 'path') { var nums = sh.d.match(/-?[\d.]+/g).map(Number); for (var i = 0; i + 1 < nums.length; i += 2) { xs.push(nums[i]); ys.push(nums[i + 1]); } }
        if (xs.some(function (v) { return !(v >= 0 && v <= 600); }) || ys.some(function (v) { return !(v >= 0 && v <= 340); })) bad = 'shape off the board in step ' + (si + 1) + ': ' + JSON.stringify(sh).slice(0, 120);
      });
    });
    return bad;
  }
  function levelAudit(q) {
    var m = q.fig ? q.fig.model : null;
    if (q.needsModel !== false) {
      if (q.lv === 1 && m !== 'shown') return 'level 1 should show the model';
      if (q.lv === 2 && !(m === 'reveal' && q.fig.reveal)) return 'level 2 should hide the model behind a button';
    }
    if (q.lv >= 3 && m) return 'level ' + q.lv + ' should have no model';
    if (q.lv === 4 && !q.gold) return 'gold should be a story or a harder form';
    if (!q.explain || !q.explain.fig || !q.explain.steps || !q.explain.steps.length) return 'no model after a miss';
    if (q.explain.steps.length > 3) return 'miss screen too long';
    if (q.turned === false) return 'no shape in an unusual orientation';
    var all = q.text + ' ' + (q.choices || []).join(' ') + ' ' + q.explain.steps.join(' ') + ' ' + Object.keys(q.tips || {}).map(function (k) { return q.tips[k]; }).join(' ');
    if (/—/.test(all)) return 'em dash';
    if (q.choicesHtml && q.choices.some(function (c) { return String(c).length > 14; })) return 'picture choice words too long (the choices would stack)';
    if (q.input === 'choice') for (var i = 0; i < q.choices.length; i++) if (i !== q.ans && !q.tip(q.detect(i))) return 'no tip';
    return '';
  }
  function isOdd(deg) { return deg % 90 !== 0; }

  /* ================= families ================= */
  var fam = {};

  // 1. name a shape by its sides (triangle, quadrilateral, pentagon, hexagon, octagon)
  var NAME_POOL = { 1: ['triEq', 'triRight', 'triScal', 'trap', 'kite', 'house', 'pentReg', 'hexReg', 'hexLong', 'octReg'], 2: ['triThin', 'triTall', 'triRight', 'quadIrr', 'trap', 'kite', 'par', 'pentIrr', 'house', 'hexIrr', 'hexLong', 'octReg', 'octWide'],
    3: ['triThin', 'triTall', 'triWide', 'quadIrr', 'kite', 'par', 'trapR', 'pentIrr', 'pentReg', 'hexIrr', 'hex2R', 'octWide', 'octReg'], 4: ['triThin', 'triWide', 'dart', 'quadIrr', 'pentCave', 'pentIrr', 'hexL', 'hexIrr', 'octT', 'octWide'] };
  var PLACES = ['a tile in a Riyadh courtyard', 'a window in the souq', 'a sign at a Riyadh Metro station', 'a kite at the AISR fun day', 'a garden bed in Marrakesh', 'a road sign in Tokyo', 'a paper cut-out in the AISR art room', 'a stained-glass window in Lisbon', 'a flag on a boat in Jeddah'];
  fam.name = {
    make: function (lv, R) {
      var id = pick(NAME_POOL[lv], R), deg = oddTurn(R), sh = place(id, deg), I = info(sh.pts), n = I.n, k = TAUGHT.indexOf(n), nm = pick(NAMES, R), gold = lv === 4;
      var q = { fam: 'name', lv: lv, id: id, deg: deg, n: n, kind: 'name', key: 'name' + id + deg };
      q.text = gold ? 'This shape is ' + pick(PLACES, R) + '. What is it called?' : 'What shape is this?';
      if (gold) { q.gold = true; q.kind = 'name-story'; }
      var near = [TAUGHT[k + 1], TAUGHT[k - 1], TAUGHT[k + 2], TAUGHT[k - 2]].filter(function (x) { return x; }).slice(0, 2), opts = [{ t: aName(n), ok: true }];
      if (n === 3) {
        opts.push({ t: aName(near[0]), tag: 'count-sides' });
        opts.push(id === 'triThin' || id === 'triScal' || id === 'triWide' ? { t: 'Not a triangle: its sides are not equal', tag: 'prototype-triangle' } : { t: 'Not a triangle: it does not point up', tag: 'prototype-triangle' });
      } else if (R() < 0.3 && lv >= 2) {
        opts.push({ t: aName(near[0]), tag: 'count-sides' });
        opts.push({ t: 'It has no name when it is turned', tag: 'size-orientation' });
      } else near.forEach(function (m) { opts.push({ t: aName(m), tag: 'count-sides' }); });
      choiceQ(q, opts, R);
      var plain = function () { return shp(sh.pts, { px: px(170) }); };
      q.fig = figModel(lv, plain, function () { return shp(sh.pts, { px: px(160), labels: numLabels(n, 2) }) + note('Start at side 1. Count around once.') + chart(); }, '👀 Show me how to count');
      q.explain = { steps: ['Start at one side and count around once: ' + n + ' sides.', n + ' sides make ' + aName(n).toLowerCase() + ', whichever way it is turned.'],
        fig: exFig(function () { return shp(sh.pts, { px: px(150), labels: numLabels(n, n) }) + chart(); }) };
      q.say = sp(q.text);
      tipsQ(q, { slip: 'Count the sides, then match the number to a name.' });
      q.tips['count-sides'] = 'Count again: start at one side and go around once. This shape has ' + n + ' sides. ' + n + ' sides make ' + aName(n).toLowerCase() + '.';
      return q;
    },
    board: function (q, R) {
      var ids = ['hexIrr', 'pentIrr', 'octWide', 'kite', 'triThin'].filter(function (x) { return info(SH[x].pts).n !== q.n; }), id = pick(ids, R), pts = rot(SH[id].pts, pick([30, 135, 200], R)), n = info(pts).n, F = fit(pts, 190, 190, 230, 200);
      return { title: 'Name it by its sides', steps: [
        { say: 'What is this shape called? It is turned, but that does not matter. We count its sides.', ink: title('What is this shape?').concat([polyInk(F)]) },
        { say: 'Put a finger on one side and call it 1. Then 2, then 3.', ink: sideNums(F, 0, Math.min(3, n)) },
        { say: 'Keep going around once, and stop when you are back at side 1. ' + n + ' sides.', ink: sideNums(F, Math.min(3, n), n).concat([tx(450, 150, n + ' sides', 'big')]) },
        { say: n + ' sides make ' + aName(n).toLowerCase() + '. Turning it does not change its name.', ink: [tx(430, 200, '3 triangle, 4 quadrilateral', 'tick'), tx(430, 226, '5 pentagon, 6 hexagon', 'tick'), tx(430, 252, '8 octagon', 'tick')].concat(answerInk(aName(n), 310, 430)) }] };
    },
    audit: function (q) {
      var I = info(place(q.id, q.deg).pts);
      if (I.n !== q.n || q.choices[q.ans] !== aName(I.n)) return 'name answer';
      if (!isOdd(q.deg)) q.turned = false;
      return levelAudit(q);
    }
  };

  // 2. count the sides or the corners (a dial). Gold: concave shapes and up to 12 sides
  var COUNT_POOL = { 1: ['triScal', 'trap', 'kite', 'house', 'pentReg', 'hexReg', 'hexLong'], 2: ['quadIrr', 'pentIrr', 'hexIrr', 'hexLong', 'octReg', 'house'], 3: ['pentIrr', 'hexIrr', 'hex2R', 'octWide', 'octReg', 'hexL', 'pentCave'], 4: ['arrow', 'octT', 'hexL', 'star5', 'cross', 'dart', 'pentCave'] };
  fam.count = {
    make: function (lv, R) {
      var id = pick(COUNT_POOL[lv], R), deg = oddTurn(R), sh = place(id, deg), n = info(sh.pts).n, what = R() < 0.5 ? 'sides' : 'corners', gold = lv === 4;
      var q = { fam: 'count', lv: lv, id: id, deg: deg, n: n, what: what, ans: n, kind: 'count', key: 'count' + id + deg + what };
      q.text = gold ? 'Here is ' + pick(PLACES, R) + ', seen from above. How many ' + what + ' does it have?' : 'How many ' + what + ' does this shape have?';
      if (gold) { q.gold = true; q.kind = 'count-story'; }
      dialQ(q, function (v) { return v === 2 * n || Math.abs(v - n) <= 2 ? 'count-sides' : 'slip'; });
      var plain = function () { return shp(sh.pts, { px: px(180) }); };
      q.fig = figModel(lv, plain, function () { return shp(sh.pts, { px: px(170), labels: numLabels(n, 2) }) + note('Start at 1, then 2. Keep going around once, then stop.'); }, '👀 Show me where to start');
      q.explain = { steps: ['Start at one side and go around once: ' + n + ' sides.', 'A shape has as many corners as sides: ' + n + ' ' + what + '.'], fig: exFig(function () { return shp(sh.pts, { px: px(160), labels: numLabels(n, n) }); }) };
      q.say = sp(q.text);
      tipsQ(q, { slip: 'Count again, slowly. Touch each ' + (what === 'sides' ? 'side' : 'corner') + ' once and say its number.' });
      q.tips['count-sides'] = 'So close! Put a finger on one ' + (what === 'sides' ? 'side' : 'corner') + ' and call it 1. Go around once and stop when you are back. Count sides or corners, never both.';
      return q;
    },
    board: function (q, R) {
      var ids = ['hexL', 'octT', 'pentCave', 'hexIrr', 'arrow'].filter(function (x) { return info(SH[x].pts).n !== q.n; }), id = pick(ids, R), pts = rot(SH[id].pts, pick([20, 110, 250], R)), n = info(pts).n, F = fit(pts, 200, 196, 250, 210), h = Math.ceil(n / 2);
      return { title: 'Count around once', steps: [
        { say: 'How many sides does this shape have? It is easy to miss one, or count one twice.', ink: title('How many sides?').concat([polyInk(F)]) },
        { say: 'Choose a side to start. Call it 1, and go around the same way.', ink: sideNums(F, 0, h) },
        { say: 'Keep counting until you are back at side 1. Then stop.', ink: sideNums(F, h, n) },
        { say: 'There are ' + n + ' sides. The corners match the sides, so there are ' + n + ' corners too.', ink: [tx(460, 170, n + ' sides', 'lab'), tx(460, 210, n + ' corners', 'lab')].concat(answerInk(n + ' sides', 280, 460)) }] };
    },
    audit: function (q) {
      var I = info(place(q.id, q.deg).pts);
      if (I.n !== q.ans) return 'count answer';
      if (!isOdd(q.deg)) q.turned = false;
      return levelAudit(q);
    }
  };

  // 3. any size, any way up: a turned square is a square, a thin or upside-down triangle is a triangle
  fam.turned = {
    make: function (lv, R) {
      var gold = lv === 4, nm = pick(NAMES, R), q = { fam: 'turned', lv: lv, kind: 'turned' }, form, sh, opts, model, plain, label;
      if (gold && R() < 0.6) {
        // which one is NOT a square / NOT a triangle? picture choices
        var what = R() < 0.5 ? 'square' : 'triangle', d1 = oddTurn(R), d2 = oddTurn(R), d3 = oddTurn(R), A, B, C;
        q.gold = true; q.kind = 'turned-pick'; q.form = 'not'; q.what = what; q.needsModel = false;
        if (what === 'square') { A = rot(SH.sq.pts, d1); B = rot(SH.sq.pts, d2); C = rot(SH.rh.pts, d3);
          q.shapes = [['sq', d1], ['sq', d2], ['rh', d3]];
          opts = [{ t: 'Turned square', tag: 'turned-diamond', h: chPic(A) }, { t: 'Small square', tag: 'size-orientation', h: chPic(B, { px: phone() ? 46 : 60 }) }, { t: 'Rhombus', ok: true, h: chPic(C) }];
        } else { var tid = pick(['triThin', 'triWide'], R), qid = pick(['trap', 'quad1R'], R); A = rot(SH[tid].pts, d1); B = rot(SH.triTall.pts, d2); C = rot(SH[qid].pts, d3);
          q.shapes = [[tid, d1], ['triTall', d2], [qid, d3]];
          opts = [{ t: 'Thin triangle', tag: 'prototype-triangle', h: chPic(A) }, { t: 'Small triangle', tag: 'size-orientation', h: chPic(B, { px: phone() ? 46 : 60 }) }, { t: '4-sided shape', ok: true, h: chPic(C) }]; }
        q.key = 'tnot' + what + d1 + d2 + d3;
        q.text = nm + ' sorts tiles for a Riyadh courtyard. Which one is NOT a ' + what + '?';
        choiceQ(q, opts, R);
        q.fig = null;
        q.explain = { steps: what === 'square' ? ['A square has 4 equal sides and 4 right angles, however it is turned and whatever its size.', 'The rhombus has 4 equal sides but no right angles, so it is not a square.'] : ['A triangle has 3 straight sides. It can point any way, and be any size.', 'The 4-sided shape is not a triangle.'],
          fig: exFig(function () { return what === 'square' ? rowH([{ h: shp(C, { px: px(120), labels: sideTicks(C) }), l: 'No right angles' }]) : rowH([{ h: shp(C, { px: px(120), labels: numLabels(4, 4) }), l: '4 sides' }]); }) };
        q.say = sp(q.text);
        tipsQ(q, { slip: 'Check each tile: count the sides and look at the corners.' });
        return q;
      }
      form = pick(lv === 1 ? ['square', 'triangle', 'pair'] : ['square', 'triangle', 'pair', 'notsq'], R);
      q.form = form; if (gold) { q.gold = true; q.kind = 'turned-story'; }
      var place1 = gold ? ' in ' + pick(['a Riyadh courtyard', 'the souq', 'a tile shop in Granada', 'the AISR library', 'a Riyadh Metro station'], R) : '';
      if (form === 'square' || form === 'notsq') {
        var sid = form === 'square' ? 'sq' : pick(['rh', 'rh2'], R), deg = pick([45, 30, 60, 135, 20, 315], R);
        sh = place(sid, deg); q.id = sid; q.deg = deg; q.key = 'turned' + sid + deg;
        q.text = (gold ? nm + ' sees this tile' + place1 + '. ' : nm + ' turned a tile. ') + 'Is it a square?';
        opts = form === 'square' ? [{ t: 'Yes: 4 equal sides and 4 right angles', ok: true }, { t: 'No: it is a diamond now', tag: 'turned-diamond' }, { t: 'No: it is tilted, so it has no name', tag: 'size-orientation' }]
          : [{ t: 'No: its corners are not right angles', ok: true }, { t: 'Yes: it is a turned square', tag: 'slip' }, { t: 'No: it is a diamond', tag: 'turned-diamond' }];
        model = function () { return shp(sh.pts, { px: px(160), marks: true, labels: sideTicks(sh.pts) }) + note(raKey() + 'marks a right angle. Sides with the same tick are equal.'); };
        label = '👀 Show me the sides and corners';
      } else if (form === 'triangle') {
        var tid2 = pick(['triThin', 'triWide', 'triTall', 'triScal'], R), deg2 = pick([160, 200, 135, 110, 250, 290], R);
        sh = place(tid2, deg2); q.id = tid2; q.deg = deg2; q.key = 'turned' + tid2 + deg2;
        q.text = (gold ? 'A flag' + place1 + ' has this shape. ' : '') + 'Is this a triangle?';
        opts = [{ t: 'Yes: it has 3 straight sides', ok: true }, { t: 'No: it does not point up', tag: 'prototype-triangle' }, { t: 'No: its sides are not all equal', tag: 'prototype-triangle' }];
        model = function () { return shp(sh.pts, { px: px(170), labels: numLabels(3, 3) }) + note('Count the straight sides.'); };
        label = '👀 Show me the sides';
      } else {
        var pid = pick(['pentIrr', 'hexIrr', 'house', 'kite', 'triThin', 'octWide'], R), d = oddTurn(R), big = SH[pid].pts, small = rot(big, d), n = info(big).n;
        sh = { pts: small }; q.id = pid; q.deg = d; q.key = 'pair' + pid + d; q.n = n;
        q.text = (gold ? 'In a tile pattern' + place1 + ', ' : '') + 'Shape B is shape A, made smaller and turned. Is B still ' + aName(n).toLowerCase() + '?';
        opts = [{ t: 'Yes: it still has ' + n + ' sides', ok: true }, { t: 'No: it is smaller and turned', tag: 'size-orientation' }, { t: 'No: it has fewer sides now', tag: 'count-sides' }];
        plain = function () { return rowH([{ h: shp(big, { px: px(150) }), l: 'A' }, { h: shp(small, { px: px(70) }), l: 'B' }]); };
        model = function () { return rowH([{ h: shp(big, { px: px(140), labels: numLabels(n, n) }), l: 'A' }, { h: shp(small, { px: px(84), labels: numLabels(n, n) }), l: 'B' }]); };
        label = '👀 Show me the sides';
      }
      if (!plain) plain = function () { return shp(sh.pts, { px: px(170) }); };
      choiceQ(q, opts, R);
      q.fig = figModel(lv, plain, model, label);
      q.explain = { steps: form === 'notsq' ? ['Its 4 sides are equal, but its corners are not right angles.', 'So it is a rhombus, not a square.'] : form === 'triangle' ? ['It has 3 straight sides and 3 corners.', 'So it is a triangle, whichever way it points.'] : form === 'pair' ? ['Count the sides of B: ' + q.n + ', the same as A.', 'Size and turning do not change a shape\'s name.'] : ['It has 4 equal sides and 4 right angles.', 'So it is a square, just turned.'],
        fig: exFig(model) };
      q.say = sp(q.text);
      tipsQ(q, { slip: form === 'notsq' ? 'Look at the corners. A square needs 4 right angles, and these corners are not square corners. This is a rhombus.' : 'Count the sides and check the corners.' });
      if (form === 'notsq') q.tips['turned-diamond'] = '"Diamond" is not a maths name. Its 4 sides are equal, but its corners are not right angles, so it is a rhombus, not a square.';
      return q;
    },
    board: function (q, R) {
      if (q.form === 'triangle' || q.what === 'triangle') {
        var pts = rot(SH.triThin.pts, 200), F = fit(pts, 200, 190, 250, 170), nm = pick(['Sam', 'Ali', 'Yan'], R);
        return { title: 'Is it still a triangle?', steps: [
          { say: nm + ' says this is not a triangle, because it is long and points down. Let\'s check.', ink: title('Is this a triangle?').concat([polyInk(F)]) },
          { say: 'Count the straight sides: 1, 2, 3.', ink: sideNums(F, 0, 3) },
          { say: '3 straight sides and 3 corners. That is all a triangle needs.', ink: [tx(450, 160, '3 sides', 'lab'), tx(450, 198, '3 corners', 'lab')] },
          { say: 'Its sides do not need to be equal, and it can point any way. ' + nm + ' is not right.', ink: [tx(450, 250, '✗ "points down"', 'small red')].concat(answerInk('Yes, a triangle')) }] };
      }
      var A = fit(SH.sq.pts, 130, 175, 150, 150), Bp = rot(SH.sq.pts, 45), B = fit(Bp, 340, 175, 190, 190);
      return { title: 'Is a turned square still a square?', steps: [
        { say: 'Here is a square. Now we turn it. Omar says it is a diamond now, not a square.', ink: title('Square or "diamond"?').concat([polyInk(A), polyInk(B)]) },
        { say: 'Check the sides of the turned one. All 4 are the same length.', ink: tickInk(B, Bp) },
        { say: 'Check the corners. All 4 are still right angles.', ink: raInk(B) },
        { say: 'Turning did not change any side or corner. "Diamond" is not a maths name. It is still a square.', ink: [tx(455, 180, '✗ "diamond"', 'small red', 'start')].concat(answerInk('Still a square', 330)) }] };
    },
    audit: function (q) {
      if (q.form === 'not') {
        var I = q.shapes.map(function (s) { return info(rot(SH[s[0]].pts, s[1])); }), right = q.opts[q.ans];
        var isIt = function (x) { return q.what === 'square' ? x.kind === 'square' : x.n === 3; };
        if (I.filter(function (x) { return !isIt(x); }).length !== 1) return 'exactly one should not be a ' + q.what;
        if (right.name !== (q.what === 'square' ? 'Rhombus' : '4-sided shape') || !q.choicesHtml) return 'not answer';
        if (!q.shapes.every(function (s) { return isOdd(s[1]); })) q.turned = false;
        return levelAudit(q);
      }
      var J = info(place(q.id, q.deg).pts), ans = q.choices[q.ans];
      if (q.form === 'square' && (J.kind !== 'square' || !/^Yes/.test(ans))) return 'square answer';
      if (q.form === 'notsq' && (J.kind === 'square' || !/^No: its corners/.test(ans))) return 'not-square answer';
      if (q.form === 'triangle' && (J.n !== 3 || !/^Yes/.test(ans))) return 'triangle answer';
      if (q.form === 'pair' && (J.n !== info(SH[q.id].pts).n || !/^Yes/.test(ans))) return 'pair answer';
      if (!isOdd(q.deg)) q.turned = false;
      return levelAudit(q);
    }
  };

  // 4. find the shape from clues (sides, right angles, equal sides): picture choices
  var CLUES = [
    { c: '3 sides and 1 right angle', t: function (I) { return I.n === 3 && I.ra === 1; }, ans: 'triRight', bad: [['triEq', 'slip'], ['quad1R', 'count-sides'], ['triThin', 'slip']], lv: 1 },
    { c: '4 sides and 4 right angles', t: function (I) { return I.n === 4 && I.ra === 4; }, ans: 'rect', bad: [['par', 'slip'], ['trapR', 'slip'], ['house', 'count-sides']], lv: 1 },
    { c: '4 sides and exactly 2 right angles', t: function (I) { return I.n === 4 && I.ra === 2; }, ans: 'trapR', bad: [['rect', 'slip'], ['triRight', 'count-sides'], ['house', 'count-sides']], lv: 2 },
    { c: '5 sides and 2 right angles', t: function (I) { return I.n === 5 && I.ra === 2; }, ans: 'house', bad: [['pentReg', 'slip'], ['trapR', 'count-sides'], ['hex2R', 'count-sides']], lv: 2 },
    { c: '4 equal sides and 4 right angles', t: function (I) { return I.n === 4 && I.eq && I.ra === 4; }, ans: 'sq', bad: [['rect', 'slip'], ['rh', 'slip'], ['kite', 'slip']], lv: 2 },
    { c: '4 equal sides and no right angles', t: function (I) { return I.n === 4 && I.eq && I.ra === 0; }, ans: 'rh2', bad: [['sq', 'slip'], ['kite', 'slip'], ['par', 'slip']], lv: 3 },
    { c: '6 sides and 2 right angles', t: function (I) { return I.n === 6 && I.ra === 2; }, ans: 'hex2R', bad: [['hexReg', 'slip'], ['house', 'count-sides'], ['hexIrr', 'slip']], lv: 3 },
    { c: '3 sides and no equal sides', t: function (I) { return I.n === 3 && !I.eq && I.lens.every(function (a, i) { return I.lens.every(function (b, j) { return i === j || Math.abs(a - b) > 1e-2; }); }); }, ans: 'triThin', bad: [['triEq', 'prototype-triangle'], ['triTall', 'slip'], ['quadIrr', 'count-sides']], lv: 3 }
  ];
  var CDS = { triRight: 'Right triangle', triEq: 'Even triangle', triThin: 'Thin triangle', triTall: 'Tall triangle', quad1R: 'Quadrilateral', rect: 'Rectangle', par: 'Slanted shape', trapR: 'Quadrilateral', house: 'Pentagon', pentReg: 'Pentagon', hex2R: 'Hexagon', hexReg: 'Hexagon', hexLong: 'Hexagon', hexIrr: 'Hexagon', sq: 'Square', rh: 'Rhombus', rh2: 'Rhombus', kite: 'Kite', quadIrr: 'Quadrilateral' };
  fam.clues = {
    make: function (lv, R) {
      var pool = CLUES.filter(function (c) { return lv === 4 ? c.lv >= 2 : c.lv <= Math.max(lv, 1) + (lv === 3 ? 0 : 0) && (lv < 3 || c.lv >= 1); });
      if (lv === 1) pool = CLUES.filter(function (c) { return c.lv === 1 || c.ans === 'sq'; });
      var C = pick(pool, R), bad = shuffle(C.bad, R).slice(0, 2), list = [[C.ans, null]].concat(bad), nm = pick(NAMES, R), gold = lv === 4;
      var degs = list.map(function () { return oddTurn(R); }), shapes = list.map(function (x, i) { return rot(SH[x[0]].pts, degs[i]); });
      var q = { fam: 'clues', lv: lv, clue: C.c, kind: 'clues', ids: list.map(function (x) { return x[0]; }), degs: degs, key: 'clue' + C.ans + degs.join('.') + bad.map(function (b) { return b[0]; }).join('') };
      q.text = gold ? nm + ' is thinking of a tile for ' + pick(['a Riyadh courtyard', 'the AISR entrance', 'a café in Istanbul', 'a market in Accra'], R) + '. It has ' + C.c + '. Which tile is it?' : 'Which shape has ' + C.c + '?';
      if (gold) { q.gold = true; q.kind = 'clues-story'; }
      var used = {};
      var opts = list.map(function (x, i) { var t = CDS[x[0]]; if (used[t]) t = t + ' ' + (i + 1); used[t] = 1; return { t: t, ok: i === 0, tag: x[1], h: chPic(shapes[i], lv === 1 ? { marks: true, labels: sideTicks(shapes[i]) } : null), m: chPic(shapes[i], { marks: true, labels: sideTicks(shapes[i]) }) }; });
      choiceQ(q, opts, R);
      q.marked = q.opts.map(function (o) { return o.m; });
      var card = function () { return frame('<b style="font-size:21px">' + cap(C.c) + '</b>' + note(raKey() + 'marks a right angle. Same tick, same length.')); };
      if (lv === 1) q.fig = { model: 'shown', node: function () { return node(card()); } };
      else if (lv === 2) q.fig = { model: 'reveal', reveal: true, node: function () { return revealNode(function () { return frame('<b style="font-size:21px">' + cap(C.c) + '</b>'); }, card, '👀 Mark the right angles', function () { var b = document.querySelectorAll('.pr-choices .g23-choice'); for (var i = 0; i < b.length && i < q.marked.length; i++) b[i].innerHTML = q.marked[i]; }); } };
      else q.fig = figPlain(function () { return frame('<b style="font-size:21px">' + cap(C.c) + '</b>'); });
      var right = shapes[0];
      q.explain = { steps: ['Count the sides of each shape first, then check the corners and sides.', 'Only one shape has ' + C.c + '.'], fig: exFig(function () { return shp(right, { px: px(130), marks: true, labels: sideTicks(right) }); }) };
      q.say = sp(q.text);
      tipsQ(q, { slip: 'That one has the right number of sides, but check the corners and the side lengths again. The clue says ' + C.c + '.' });
      q.tips['count-sides'] = 'Count the sides of that shape: it does not have the number of sides in the clue. Count first, then check the corners.';
      return q;
    },
    board: function (q, R) {
      var C = pick(CLUES.filter(function (c) { return c.c !== q.clue && c.lv <= 2; }), R), ids = [C.bad[1][0], C.bad[0][0], C.ans], cxs = [105, 300, 495];
      var Fs = ids.map(function (id, i) { var p = rot(SH[id].pts, [30, 135, 300][i]); return { F: fit(p, cxs[i], 175, 140, 130), p: p, I: info(p) }; });
      return { title: 'Find the shape from clues', steps: [
        { say: 'Which shape has ' + C.c + '? Check one clue at a time.', ink: title(cap(C.c) + '?').concat(Fs.map(function (f) { return polyInk(f.F); })) },
        { say: 'First count the sides: ' + Fs.map(function (f) { return f.I.n; }).join(', ') + '.', ink: Fs.map(function (f, i) { return tx(cxs[i], 256, f.I.n + ' sides', 'small'); }) },
        { say: 'Now look for right angles and equal sides.', ink: [].concat.apply([], Fs.map(function (f) { return raInk(f.F).concat(/equal/.test(C.c) ? tickInk(f.F, f.p) : []); })) },
        { say: 'Only the last shape has ' + C.c + '. The others miss a clue.', ink: [tx(cxs[0], 286, '✗', 'lab red'), tx(cxs[1], 286, '✗', 'lab red'), tx(cxs[2], 286, '✓', 'lab good')].concat(answerInk('The last shape', 334)) }] };
    },
    audit: function (q) {
      var C = CLUES.filter(function (c) { return c.c === q.clue; })[0], I = q.ids.map(function (id, i) { return info(rot(SH[id].pts, q.degs[i])); });
      if (!C) return 'clue';
      var hits = I.map(function (x) { return C.t(x); });
      if (hits.filter(Boolean).length !== 1 || !hits[0]) return 'exactly one shape should fit the clue';
      if (q.opts[q.ans] !== q.opts.filter(function (o) { return o.ok; })[0] || q.ids[0] !== C.ans) return 'clue answer';
      if (!q.degs.every(isOdd)) q.turned = false;
      q.needsModel = true;
      return levelAudit(q);
    }
  };

  // 5 and 6. is it a rectangle (4 right angles)? is it a rhombus (4 equal sides)?
  function familyIs(rule) {
    var RECT = rule === 'rectangle', plural = RECT ? 'rectangles' : 'rhombuses';
    var YES = RECT ? ['sq', 'rect', 'rectLong', 'sq'] : ['sq', 'rh', 'rh2', 'rh'], NO = RECT ? ['par', 'trap', 'kite', 'rh', 'quadIrr'] : ['rect', 'kite', 'par', 'rectLong', 'trap'];
    var model = function (pts, n) { return shp(pts, { px: px(n || 160), marks: RECT, labels: RECT ? null : sideTicks(pts) }) + note(RECT ? raKey() + 'marks a right angle. A rectangle has 4.' : 'Same tick, same length. A rhombus has 4 equal sides.'); };
    return {
      make: function (lv, R) {
        var nm = pick(NAMES, R), gold = lv === 4, q = { fam: RECT ? 'rect' : 'rhombus', lv: lv, kind: RECT ? 'rect' : 'rhombus' };
        if (gold && R() < 0.55) {
          var d = [oddTurn(R), oddTurn(R), oddTurn(R)], ids = RECT ? ['sq', 'rectLong', pick(['par', 'rh'], R)] : ['sq', 'rh', pick(['kite', 'rect'], R)];
          if (!RECT) d[1] = 0; // a rhombus sitting flat on one side: it does not have to stand on a corner
          var P = ids.map(function (id, i) { return rot(SH[id].pts, d[i]); });
          q.form = 'not'; q.gold = true; q.kind += '-pick'; q.ids = ids; q.degs = d; q.needsModel = false; q.key = 'fnot' + rule + ids.join('') + d.join('.');
          q.text = nm + ' sorts window shapes in the souq. Which one is NOT a ' + rule + '?';
          choiceQ(q, RECT ? [{ t: 'Square', tag: 'square-not-rect', h: chPic(P[0]) }, { t: 'Long rectangle', tag: 'size-orientation', h: chPic(P[1]) }, { t: 'Slanted shape', ok: true, h: chPic(P[2]) }]
            : [{ t: 'Square', tag: 'square-not-rect', h: chPic(P[0]) }, { t: 'Flat rhombus', tag: 'turned-diamond', h: chPic(P[1]) }, { t: ids[2] === 'kite' ? 'Kite' : 'Rectangle', ok: true, h: chPic(P[2]) }], R);
          q.fig = null;
          q.explain = { steps: RECT ? ['A rectangle has 4 right angles. The square and the turned rectangle both do.', 'The slanted shape has no right angles, so it is not a rectangle.'] : ['A rhombus has 4 equal sides. The square and the flat rhombus both do.', 'The ' + (ids[2] === 'kite' ? 'kite' : 'rectangle') + ' does not have 4 equal sides.'],
            fig: exFig(function () { return rowH(P.map(function (p, i) { return { h: shp(p, { px: px(84), marks: RECT, labels: RECT ? null : sideTicks(p) }), l: ['A', 'B', 'C'][i] }; })); }) };
          q.say = sp(q.text);
          tipsQ(q, { slip: 'Check each shape for ' + (RECT ? '4 right angles.' : '4 equal sides.') });
          if (!RECT) q.tips['turned-diamond'] = 'A rhombus does not have to stand on a corner. Any shape with 4 equal sides is a rhombus, however it sits.';
          return q;
        }
        var yes = R() < 0.55, id = yes ? pick(YES, R) : pick(NO, R), deg = !RECT && id === 'rh' && R() < 0.3 ? 0 : oddTurn(R), sh = place(id, deg), I = info(sh.pts);
        if (deg === 0) deg = 0;
        q.form = 'is'; q.id = id; q.deg = deg; q.key = 'fis' + rule + id + deg;
        q.text = (gold ? 'A tile in ' + pick(['a Riyadh courtyard', 'the AISR hall', 'a shop in Granada', 'a station in Seoul'], R) + '. ' : '') + 'Is this shape a ' + rule + '?';
        if (gold) { q.gold = true; q.kind += '-story'; }
        var opts;
        if (RECT) {
          opts = yes ? [{ t: 'Yes: it has 4 right angles', ok: true }, I.kind === 'square' ? { t: 'No: it is a square, not a rectangle', tag: 'square-not-rect' } : { t: 'No: its sides are not all equal', tag: 'slip' }, { t: 'No: it is tilted', tag: 'size-orientation' }]
            : [{ t: 'No: it does not have 4 right angles', ok: true }, { t: 'Yes: it has 4 sides', tag: 'slip' }, { t: 'Yes: it has 2 long and 2 short sides', tag: 'slip' }];
        } else {
          opts = yes ? [{ t: 'Yes: it has 4 equal sides', ok: true }, I.kind === 'square' ? { t: 'No: a rhombus has no right angles', tag: 'square-not-rect' } : { t: 'No: it has no right angles', tag: 'slip' }, deg === 0 ? { t: 'No: it is not standing on a corner', tag: 'turned-diamond' } : { t: 'No: it is tilted', tag: 'size-orientation' }]
            : [{ t: 'No: its 4 sides are not all equal', ok: true }, { t: 'Yes: it has 4 sides', tag: 'slip' }, { t: 'Yes: it looks like a diamond', tag: 'turned-diamond' }];
        }
        q.yes = yes;
        choiceQ(q, opts, R);
        q.fig = figModel(lv, function () { return shp(sh.pts, { px: px(170) }); }, function () { return model(sh.pts); }, RECT ? '👀 Show me the right angles' : '👀 Show me the equal sides');
        q.explain = { steps: RECT ? (yes ? ['It has 4 right angles, so it is a rectangle' + (I.kind === 'square' ? '. A square is a special rectangle.' : ', even when it is turned.')] : ['Its corners are not right angles, so it is not a rectangle.'])
            : (yes ? ['All 4 sides are the same length, so it is a rhombus' + (I.kind === 'square' ? '. A square is a special rhombus.' : ', however it sits.')] : ['Its sides are not all the same length, so it is not a rhombus.']),
          fig: exFig(function () { return model(sh.pts, 140); }) };
        q.say = sp(q.text);
        tipsQ(q, { slip: RECT ? (yes ? 'A rectangle needs 4 right angles. Its sides do not have to be equal. This one has 4 right angles.' : 'Look at the corners. A rectangle needs 4 right angles, and this shape does not have them.')
          : (yes ? 'A rhombus needs 4 equal sides. It can have right angles or not. This one has 4 equal sides.' : 'Check the sides. A rhombus needs all 4 sides the same length, and this shape does not have that.') });
        if (!RECT && !yes) q.tips['turned-diamond'] = '"Diamond" is not a maths name. Check the sides: a rhombus needs all 4 sides the same length, and these are not.';
        return q;
      },
      board: function (q, R) {
        var A = SH.sq.pts, B = RECT ? rot(SH.par.pts, 30) : rot(SH.kite.pts, 200), C = RECT ? rot(SH.rect.pts, 135) : SH.rh.pts.slice();
        var FA = fit(A, 105, 175, 130, 130), FB = fit(B, 300, 175, 150, 130), FC = fit(C, 495, 175, 160, 130), mk = function (F, p) { return RECT ? raInk(F) : tickInk(F, p); };
        return { title: RECT ? 'Is it a rectangle?' : 'Is it a rhombus?', steps: [
          { say: 'Which of these are ' + plural + '? ' + (RECT ? 'A rectangle has 4 right angles.' : 'A rhombus has 4 equal sides.'), ink: title(RECT ? 'Rectangle: 4 right angles' : 'Rhombus: 4 equal sides').concat([polyInk(FA), polyInk(FB), polyInk(FC)]) },
          { say: 'Ali says the square is not a ' + rule + '. Check it: ' + (RECT ? '4 right angles.' : '4 equal sides.') + ' So it is a ' + rule + ' too.', ink: mk(FA, A).concat([tx(105, 272, '✓ ' + rule, 'small good')]) },
          { say: RECT ? 'The slanted shape has no right angles. Not a rectangle.' : 'The kite has two pairs of equal sides, not 4 equal sides. Not a rhombus.', ink: mk(FB, B).concat([tx(300, 272, '✗ not one', 'small red')]) },
          { say: RECT ? 'The turned shape still has 4 right angles. Turning does not change it.' : 'The flat one has 4 equal sides. It does not need to stand on a corner.', ink: mk(FC, C).concat([tx(495, 272, '✓ ' + rule, 'small good')]) },
          { say: 'So the square and the last shape are both ' + plural + '.', ink: answerInk('Square and the last one', 334) }] };
      },
      audit: function (q) {
        if (q.form === 'not') {
          var I = q.ids.map(function (id, i) { return info(rot(SH[id].pts, q.degs[i])); }), is = function (x) { return x.names.indexOf(rule) >= 0; };
          if (!is(I[0]) || !is(I[1]) || is(I[2]) || !q.opts[q.ans].ok || q.opts[q.ans].name === 'Square') return 'not answer';
          if (!isOdd(q.degs[0]) || (RECT && !isOdd(q.degs[1]))) q.turned = false;
          return levelAudit(q);
        }
        var J = info(place(q.id, q.deg).pts), fits = J.names.indexOf(rule) >= 0;
        if (fits !== q.yes || (/^Yes/.test(q.choices[q.ans]) !== fits)) return 'family answer';
        if (!isOdd(q.deg) && !(!RECT && q.id === 'rh' && q.deg === 0)) q.turned = false;
        return levelAudit(q);
      }
    };
  }
  fam.rect = familyIs('rectangle');
  fam.rhombus = familyIs('rhombus');

  // 7. every name that fits: a square is a quadrilateral, a rectangle, a rhombus and a square. Gold: where in the Venn diagram?
  fam.family = {
    make: function (lv, R) {
      var gold = lv === 4, id = pick(gold ? ['sq', 'sq', 'rect', 'rh2', 'par', 'kite'] : ['sq', 'sq', 'rect', 'rectLong', 'rh', 'rh2'], R), deg = oddTurn(R), sh = place(id, deg), I = info(sh.pts), nm = pick(NAMES, R);
      var q = { fam: 'family', lv: lv, id: id, deg: deg, kind: 'family', key: 'fam' + id + deg + (gold ? 'v' : '') }, opts;
      var model = function (n) { return shp(sh.pts, { px: px(n || 150), marks: true, labels: sideTicks(sh.pts) }) + note('Rectangle: 4 right angles. Rhombus: 4 equal sides. Square: both.'); };
      if (gold) {
        q.gold = true; q.kind = 'family-venn'; q.form = 'venn';
        q.text = nm + ' sorts this tile into two circles: Rectangles and Rhombuses. Where does it go?';
        var spot = I.kind === 'square' ? 0 : I.kind === 'rectangle' ? 1 : I.kind === 'rhombus' ? 2 : 3;
        var V = [{ t: 'In both circles', tag: 'slip' }, { t: 'Only in Rectangles', tag: I.kind === 'square' ? 'square-not-rect' : 'slip' }, { t: 'Only in Rhombuses', tag: I.kind === 'square' ? 'square-not-rect' : 'slip' }, { t: 'Outside both circles', tag: I.kind === 'square' ? 'turned-diamond' : 'slip' }];
        V[spot].ok = true; q.spot = spot;
        choiceQ(q, V, R, true);
        q.fig = figPlain(function () { return shp(sh.pts, { px: px(150) }); });
        q.explain = { steps: [I.ra === 4 ? 'It has 4 right angles: a rectangle.' : 'It does not have 4 right angles: not a rectangle.', I.eq ? 'It has 4 equal sides: a rhombus.' : 'Its sides are not all equal: not a rhombus.'], fig: exFig(function () { return model(130); }) };
        q.say = sp(q.text);
        tipsQ(q, { slip: 'Check both rules. Rectangles have 4 right angles. Rhombuses have 4 equal sides. A shape that has both goes in the middle.' });
        return q;
      }
      q.form = 'names';
      q.text = 'Which names fit this shape?';
      if (I.kind === 'square') opts = [{ t: 'Square, rectangle, rhombus and quadrilateral', ok: true }, { t: 'Only square: a shape has one name', tag: 'square-not-rect' }, { t: 'Square and rhombus, but not rectangle', tag: 'square-not-rect' }];
      else if (I.kind === 'rectangle') opts = [{ t: 'Rectangle and quadrilateral', ok: true }, { t: 'Only rectangle: a shape has one name', tag: 'square-not-rect' }, { t: 'Rectangle, square and quadrilateral', tag: 'slip' }];
      else opts = [{ t: 'Rhombus and quadrilateral', ok: true }, { t: 'Only rhombus: a shape has one name', tag: 'square-not-rect' }, { t: 'Rhombus and square', tag: 'turned-diamond' }];
      q.names = I.names.slice();
      choiceQ(q, opts, R);
      q.fig = figModel(lv, function () { return shp(sh.pts, { px: px(160) }); }, function () { return model(); }, '👀 Show me the sides and corners');
      q.explain = { steps: [I.ra === 4 ? '4 right angles: it is a rectangle.' : 'Not 4 right angles: not a rectangle.', I.eq ? '4 equal sides: it is a rhombus.' : 'Sides not all equal: not a rhombus. Every one of these is a quadrilateral.'], fig: exFig(function () { return model(130); }) };
      q.say = sp(q.text);
      tipsQ(q, { slip: I.kind === 'rectangle' ? 'A square needs 4 equal sides. This rectangle has 2 long and 2 short sides, so it is not a square.' : 'Check the rules again.' });
      if (I.kind === 'rhombus') q.tips['turned-diamond'] = 'A square needs 4 right angles. This rhombus has 4 equal sides but no right angles, so it is not a square.';
      return q;
    },
    board: function (q, R) {
      var pts = rot(SH.sq.pts, 30), F = fit(pts, 160, 190, 170, 170);
      return { title: 'One shape, many names', steps: [
        { say: 'Lina says this shape has only one name: square. Let\'s test it against each rule.', ink: title('How many names fit?').concat([polyInk(F)]) },
        { say: 'Rectangle: 4 right angles? Yes, every corner is a right angle.', ink: raInk(F).concat([tx(440, 120, '✓ rectangle', 'lab good')]) },
        { say: 'Rhombus: 4 equal sides? Yes, all 4 sides are the same length.', ink: tickInk(F, pts).concat([tx(440, 165, '✓ rhombus', 'lab good')]) },
        { say: 'It has 4 sides, so it is a quadrilateral. And with both, it is a square.', ink: [tx(440, 210, '✓ quadrilateral', 'lab good'), tx(440, 255, '✓ square', 'lab good')] },
        { say: 'So Lina is not right. A square has all four names.', ink: answerInk('All four names', 330) }] };
    },
    audit: function (q) {
      var I = info(place(q.id, q.deg).pts);
      if (q.form === 'venn') { var s = (I.ra === 4 ? 1 : 0) + (I.eq ? 2 : 0), want = s === 3 ? 0 : s === 1 ? 1 : s === 2 ? 2 : 3; if (want !== q.spot || q.ans !== want) return 'venn answer'; }
      else {
        var said = q.choices[q.ans].toLowerCase(), all = ['square', 'rectangle', 'rhombus', 'quadrilateral'];
        if (!all.every(function (w) { return (said.indexOf(w) >= 0) === (I.names.indexOf(w) >= 0); })) return 'names answer';
      }
      if (!isOdd(q.deg)) q.turned = false;
      return levelAudit(q);
    }
  };

  // 8. put shapes together: name the new shape (count the outside sides only, never the join)
  var COMP = [
    { id: 'sq2', pts: [[0, 0], [2, 0], [2, 2], [0, 2]], cuts: [[[0, 0], [2, 2]]], parts: '2 triangles', lv: 1, opts: [['A square', 1], ['A diamond, not a square', 'turned-diamond'], ['A pentagon', 'count-sides']] },
    { id: 'rect2', pts: [[0, 0], [4, 0], [4, 2], [0, 2]], cuts: [[[2, 0], [2, 2]]], parts: '2 squares', lv: 1, opts: [['A rectangle', 1], ['A hexagon', 'count-sides'], ['Not a rectangle: it is made of squares', 'slip']] },
    { id: 'rectT', pts: [[0, 0], [3, 0], [3, 2], [0, 2]], cuts: [[[0, 0], [3, 2]]], parts: '2 triangles', lv: 2, opts: [['A rectangle', 1], ['A pentagon', 'count-sides'], ['A triangle', 'slip']] },
    { id: 'house', pts: [[0, 1], [1, 0], [2, 1], [2, 2.4], [0, 2.4]], cuts: [[[0, 1], [2, 1]]], parts: 'a triangle and a rectangle', lv: 2, opts: [['A pentagon', 1], ['A hexagon', 'count-sides'], ['A quadrilateral', 'count-sides']] },
    { id: 'hex2', pts: ngon(6, 1, 0), cuts: [[[0, 1], [2, 1]]], parts: '2 matching quadrilaterals', lv: 2, opts: [['A hexagon', 1], ['An octagon', 'count-sides'], ['A pentagon', 'count-sides']] },
    { id: 'rh2', pts: [[0, 0], [2, 0], [3, 1.732], [1, 1.732]], cuts: [[[2, 0], [1, 1.732]]], parts: '2 triangles', lv: 3, opts: [['A quadrilateral', 1], ['A hexagon', 'count-sides'], ['A triangle', 'slip']] },
    { id: 'trap3', pts: [[1, 0], [3, 0], [4, 1.732], [0, 1.732]], cuts: [[[1, 0], [2, 1.732]], [[3, 0], [2, 1.732]]], parts: '3 triangles', lv: 4, opts: [['A quadrilateral', 1], ['A triangle', 'slip'], ['A hexagon', 'count-sides']] },
    { id: 'hexL', pts: [[0, 0], [1, 0], [1, 2], [2.4, 2], [2.4, 3], [0, 3]], cuts: [[[0, 2], [1, 2]]], parts: '2 rectangles', lv: 4, opts: [['A hexagon', 1], ['An octagon', 'count-sides'], ['A rectangle', 'slip']] },
    { id: 'hex6', pts: ngon(6, 1, 0), cuts: [[[0, 1], [2, 1]], [[0.5, 0.134], [1.5, 1.866]], [[1.5, 0.134], [0.5, 1.866]]], parts: '6 triangles', lv: 4, opts: [['A hexagon', 1], ['A triangle', 'slip'], ['An octagon', 'count-sides']] }
  ];
  fam.compose = {
    make: function (lv, R) {
      var pool = COMP.filter(function (c) { return lv === 4 ? c.lv >= 3 : lv === 3 ? c.lv >= 2 && c.lv <= 3 : c.lv <= lv; }), C = pick(pool, R), deg = oddTurn(R), ctr = mid(C.pts);
      var pts = rot(C.pts, deg, ctr), cuts = C.cuts.map(function (c) { return rot(c, deg, ctr); }), n = info(pts).n, nm = pick(NAMES, R), gold = lv === 4;
      var q = { fam: 'compose', lv: lv, cid: C.id, deg: deg, n: n, kind: 'compose', key: 'comp' + C.id + deg };
      q.text = gold ? 'A tile maker in ' + pick(['Granada', 'Riyadh', 'Fez', 'Isfahan'], R) + ' joins ' + C.parts + '. What new shape do they make?' : nm + ' joins ' + C.parts + '. What new shape is it?';
      if (gold) { q.gold = true; q.kind = 'compose-story'; }
      choiceQ(q, C.opts.map(function (o) { return o[1] === 1 ? { t: o[0], ok: true } : { t: o[0], tag: o[1] }; }), R);
      var plain = function () { return shp(pts, { px: px(180), split: cuts }); };
      q.fig = figModel(lv, plain, function () { return shp(pts, { px: px(170), split: cuts, labels: numLabels(n, 2) }) + note('The dashed line is a join, not a side. Count the outside sides.'); }, '👀 Show me what to count');
      q.explain = { steps: ['Count only the outside sides: ' + n + '. The dashed join is inside the new shape.', n + ' outside sides: ' + C.opts[0][0].toLowerCase() + '.'], fig: exFig(function () { return shp(pts, { px: px(150), split: cuts, labels: numLabels(n, n) }); }) };
      q.say = sp(q.text);
      tipsQ(q, { slip: 'The pieces join into one new shape. Count its outside sides and look at its corners: it is ' + C.opts[0][0].toLowerCase() + '.' });
      q.tips['count-sides'] = 'Count only the outside sides of the new shape. The dashed line where the pieces join is not a side. There are ' + n + ' outside sides.';
      if (C.id === 'sq2') q.tips['turned-diamond'] = 'The new shape has 4 equal sides and 4 right angles. It is a square, just turned. "Diamond" is not a maths name.';
      return q;
    },
    board: function (q, R) {
      var C = pick(COMP.filter(function (c) { return c.id !== q.cid && (c.id === 'house' || c.id === 'hex2' || c.id === 'rect2'); }), R), pts = rot(C.pts, 30, mid(C.pts)), cuts = C.cuts.map(function (c) { return rot(c, 30, mid(C.pts)); });
      var F = fit(pts, 190, 190, 230, 200), n = info(pts).n, name = C.opts[0][0];
      return { title: 'Put shapes together', steps: [
        { say: 'Sara joins ' + C.parts + '. What new shape do they make?', ink: title('What new shape is it?').concat([polyInk(F)], [].concat.apply([], cuts.map(function (c) { return dashInk(F.T(c[0]), F.T(c[1])); }))) },
        { say: 'The dashed line is where the pieces join. It is inside the new shape, so it is not a side.', ink: [tx(450, 130, 'join: not a side', 'small red')] },
        { say: 'Count the outside sides only, around once.', ink: sideNums(F, 0, n) },
        { say: n + ' outside sides. The new shape is ' + name.toLowerCase() + '.', ink: [tx(450, 200, n + ' sides', 'big')].concat(answerInk(name)) }] };
    },
    audit: function (q) {
      var C = COMP.filter(function (c) { return c.id === q.cid; })[0], I = info(rot(C.pts, q.deg, mid(C.pts))), right = q.choices[q.ans];
      if (I.n !== q.n) return 'compose sides';
      var want = I.n === 4 && I.kind !== 'quadrilateral' && I.kind !== 'rhombus' && I.kind !== 'parallelogram' ? 'A ' + I.kind : aName(I.n);
      if (right !== want) return 'compose answer ' + right + ' vs ' + want;
      if (!isOdd(q.deg)) q.turned = false;
      return levelAudit(q);
    }
  };

  // 9. faces, edges and corners of solids. The faces are shown laid flat (and turned) as the model
  var SOL = {
    cube: { fig: 'cube', name: 'cube', faces: 6, edges: 12, verts: 8, fs: [['sq', 6]], ctx: 'a gift box from a shop in Tokyo', objs: ['dice', 'toy block', 'ice cube', 'paper lantern'] },
    box: { fig: 'box', name: 'box', faces: 6, edges: 12, verts: 8, fs: [['rect', 6]], ctx: 'a box of dates from the souq', objs: ['cereal box', 'brick', 'shoe box', 'juice carton'] },
    pyr: { fig: 'pyramid', name: 'pyramid', faces: 5, edges: 8, verts: 5, fs: [['sq', 1], ['triTall', 4]], ctx: 'a model of a pyramid in Giza', objs: ['paper model', 'roof model', 'gift box lid', 'clay model'] },
    tent: { fig: 'triangular prism', name: 'tent shape', faces: 5, edges: 9, verts: 6, fs: [['triEq', 2], ['rectLong', 3]], ctx: 'a tent for kashta in the desert', objs: ['toy tent', 'cheese wedge box', 'chocolate box', 'roof model'] }
  };
  function facesRow(S, size) {
    var items = [], k = 0;
    S.fs.forEach(function (f) { for (var i = 0; i < f[1]; i++) { items.push({ h: shp(rot(SH[f[0]].pts, [30, 160, 250, 60, 200, 110][k % 6]), { px: size }), l: '' }); k++; } });
    return '<div style="display:flex;gap:4px;justify-content:center;flex-wrap:wrap">' + items.map(function (it) { return it.h; }).join('') + '</div>';
  }
  fam.solid = {
    make: function (lv, R) {
      var sid = pick(Object.keys(SOL), R), S = SOL[sid], gold = lv === 4, nm = pick(NAMES, R), q = { fam: 'solid', lv: lv, sid: sid, kind: 'solid' };
      var forms = lv <= 2 ? ['faces', 'faceshape'] : lv === 3 ? ['faces', 'which'] : ['edges', 'verts', 'which', 'faces'], form = pick(forms, R);
      if (form === 'faceshape' && sid === 'box') form = 'faces';
      q.form = form; if (gold) { q.gold = true; q.kind = 'solid-story'; }
      var oi = ri(0, S.objs.length - 1, R), lead = gold ? 'Here is ' + S.ctx + '. ' : nm + ' has a ' + S.objs[oi] + ' shaped like a ' + S.name + '. ', solidH = function () { return sol(S.fig, px(150)); };
      if (form === 'which') {
        var fshape = S.fs[S.fs.length - 1][0], fn = info(SH[fshape].pts).n, others = ['pentReg', 'hexReg', 'triEq', 'sq', 'octReg'].filter(function (x) { var m = info(SH[x].pts).n; return S.fs.every(function (f) { return info(SH[f[0]].pts).n !== m; }); });
        var o2 = shuffle(others, R).slice(0, 2), d = [oddTurn(R), oddTurn(R), oddTurn(R)], ids = [fshape].concat(o2);
        q.ids = ids; q.degs = d; q.key = 'solw' + sid + ids.join('') + d.join('.') + oi; q.needsModel = false;
        q.text = lead + 'Which flat shape is a face of this ' + S.name + '?';
        var used = {};
        choiceQ(q, ids.map(function (id, i) { var t = CDS[id] || cap(info(SH[id].pts).kind); if (used[t]) t += ' ' + (i + 1); used[t] = 1; return { t: t, ok: i === 0, tag: 'slip', h: chPic(rot(SH[id].pts, d[i])) }; }), R);
        q.fig = figPlain(solidH);
        q.explain = { steps: ['Look at each flat side of the ' + S.name + '.', 'Its faces are ' + S.fs.map(function (f) { return info(SH[f[0]].pts).n === 3 ? 'triangles' : f[0] === 'sq' ? 'squares' : 'rectangles'; }).join(' and ') + '.'], fig: exFig(function () { return solidH() + facesRow(S, px(56)); }) };
        tipsQ(q, { slip: 'Look at the flat sides of the ' + S.name + '. Count the sides of one face: it has ' + fn + '.' });
      } else {
        var ask = form === 'faceshape' ? S.fs[S.fs.length - 1] : null, n, word;
        if (form === 'faces') { n = S.faces; word = 'faces'; q.text = lead + 'How many faces does this ' + S.name + ' have?'; }
        else if (form === 'edges') { n = S.edges; word = 'edges'; q.text = lead + 'How many edges does it have? An edge is where two faces meet.'; }
        else if (form === 'verts') { n = S.verts; word = 'corners'; q.text = lead + 'How many corners (vertices) does it have?'; }
        else { n = ask[1]; word = info(SH[ask[0]].pts).n === 3 ? 'triangles' : ask[0] === 'sq' ? 'squares' : 'rectangles'; q.text = lead + 'How many faces of this ' + S.name + ' are ' + word + '?'; }
        q.ans = n; q.word = word; q.key = 'sol' + sid + form + (gold ? 'g' : oi);
        var vis = form === 'faces' ? 3 : form === 'edges' ? (sid === 'pyr' ? 5 : sid === 'tent' ? 6 : 9) : form === 'verts' ? (sid === 'pyr' ? 4 : sid === 'tent' ? 5 : 7) : -1;
        q.vis = vis;
        dialQ(q, function (v) { return v === vis || Math.abs(v - n) <= 2 ? 'count-sides' : 'slip'; });
        if (form === 'edges' || form === 'verts') q.fig = figPlain(solidH);
        else q.fig = figModel(lv, solidH, function () { return solidH() + note('Its faces, laid flat:') + facesRow(S, px(phone() ? 44 : 58)); }, '👀 Show me the faces laid flat');
        q.explain = { steps: [form === 'faces' || form === 'faceshape' ? 'Count the front, the back, the top, the bottom and the sides. Dashed lines show the hidden edges.' : 'Count the hidden ones too: the dashed lines show them.', 'There are ' + n + ' ' + word + '.'],
          fig: exFig(function () { return solidH() + (form === 'faces' || form === 'faceshape' ? facesRow(S, px(48)) : ''); }) };
        tipsQ(q, { slip: 'Count again, slowly, and touch each one once.' });
        q.tips['count-sides'] = 'Some ' + (form === 'verts' ? 'corners' : form === 'edges' ? 'edges' : 'faces') + ' are hidden at the back. The dashed lines show them. Count each one once, front and back.';
      }
      q.say = sp(q.text);
      return q;
    },
    board: function (q, R) {
      var cube = q.sid !== 'cube';
      // a cube (or a pyramid) drawn in lines, then its faces counted
      var ink, faces, n;
      if (cube) {
        ink = [{ t: 'path', d: 'M80 140 L180 140 L180 240 L80 240 Z M80 140 L120 100 L220 100 L180 140 M180 240 L220 200 L220 100', cls: '', style: 'fill:#D7E6F3;stroke:#22313F;stroke-width:3.5;stroke-linejoin:round', bb: [80, 100, 220, 240] },
          { t: 'path', d: 'M80 240 L120 200 L220 200 M120 200 L120 100', cls: '', style: 'fill:none;stroke:#22313F;stroke-width:2;stroke-dasharray:6 5', bb: [80, 100, 220, 240] }];
        faces = ['front', 'back', 'top', 'bottom', 'left', 'right']; n = 6;
      } else {
        ink = [{ t: 'path', d: 'M70 230 L170 230 L200 200 M70 230 L135 90 L170 230 M135 90 L200 200', cls: '', style: 'fill:#D7E6F3;stroke:#22313F;stroke-width:3.5;stroke-linejoin:round', bb: [70, 90, 200, 230] },
          { t: 'path', d: 'M70 230 L100 200 L200 200 M100 200 L135 90', cls: '', style: 'fill:none;stroke:#22313F;stroke-width:2;stroke-dasharray:6 5', bb: [70, 90, 200, 230] }];
        faces = ['bottom square', 'front triangle', 'right triangle', 'back triangle', 'left triangle']; n = 5;
      }
      var name = cube ? 'cube' : 'pyramid', list = faces.map(function (f, i) { return tx(300, 110 + i * 32, (i + 1) + '. ' + f, 'tick', 'start'); });
      return { title: 'Count the faces', steps: [
        { say: 'How many faces does this ' + name + ' have? A face is a flat side.', ink: title('How many faces?').concat(ink) },
        { say: 'The dashed lines show edges at the back. There are faces we cannot see.', ink: [tx(140, 290, 'dashed = hidden', 'small')] },
        { say: 'Count them in order, so none is missed or counted twice.', ink: list.slice(0, 3) },
        { say: 'Then the hidden ones.', ink: list.slice(3) },
        { say: 'A ' + name + ' has ' + n + ' faces. Seeing only 3 is a common slip.', ink: answerInk(n + ' faces', 334) }] };
    },
    audit: function (q) {
      var S = SOL[q.sid], tot = 0; S.fs.forEach(function (f) { tot += f[1]; });
      if (tot !== S.faces || S.verts - S.edges + S.faces !== 2) return 'solid facts';
      if (q.form === 'which') {
        if (!S.fs.some(function (f) { return f[0] === q.ids[0]; }) || !q.opts[q.ans].ok || q.opts[q.ans].name.indexOf(CDS[q.ids[0]] || cap(info(SH[q.ids[0]].pts).kind)) !== 0) return 'which answer';
        if (q.ids.slice(1).some(function (id) { var m = info(SH[id].pts).n; return S.fs.some(function (f) { return info(SH[f[0]].pts).n === m; }); })) return 'a wrong choice is also a face';
        if (!q.degs.every(isOdd)) q.turned = false;
      } else {
        var want = q.form === 'faces' ? S.faces : q.form === 'edges' ? S.edges : q.form === 'verts' ? S.verts : S.fs[S.fs.length - 1][1];
        if (want !== q.ans) return 'solid answer';
        if (q.form === 'edges' || q.form === 'verts') q.needsModel = false;
      }
      return levelAudit(q);
    }
  };

  // a skill from one family: make at the score's level, never one of the recent questions
  function skill(name, id) {
    var f = fam[name];
    return { id: id, make: function (score, R, recent) { var lv = lev(score); return fresh(function (R) { var q = f.make(lv, R); q.level = lv; return q; }, R, recent || []); }, board: f.board, audit: f.audit, boardAudit: boardAudit };
  }

  window.G23GeShapes = { ri: ri, pick: pick, shuffle: shuffle, lev: lev, fresh: fresh, sp: sp, fam: fam, skill: skill, boardAudit: boardAudit, info: info, SH: SH, rot: rot };
})();
