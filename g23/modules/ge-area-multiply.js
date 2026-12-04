/* Module: Area by multiplying (ge-area-multiply, Grade 3, 3.MD.7). The area of a rectangle by multiplying its side
   lengths (rows of unit squares), a missing side from the area (division), the distributive property as area (a 6 m by
   8 m plot cut into 6 × 5 and 6 × 3), the area of L shapes by splitting them into rectangles, and the area between two
   rectangles (a rug on a floor). Single-digit side lengths only: two-digit by one-digit area models are md-area-model.
   Tools: the C1 array builder in area mode with a cut line (g23/arrays.js) and the C10 geoboard (g23/shapes.js) for
   designing L-shaped rooms. Pictures are SVG strings drawn here, with side labels, so they load in the validator too.
   The detective separates: adding the side lengths, mixing up area and perimeter, finding only one part of a cut
   rectangle, overlapping rectangles that count a corner twice, treating an L shape as a whole rectangle (unlabelled
   sides), and subtracting to find a missing side.
   Contexts: a classroom carpet, a majlis rug, a date-farm plot, a school courtyard and a garden in Riyadh; flats in
   London, school gardens in Nairobi, a room in Seoul and a stage in Madrid. Every key is computed: products and
   quotients are re-derived from data.calc, and L-shape areas from the shoelace rule against a count of unit squares. */
(function () {
  var S = G23.S;
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function words(n) { var h = Math.floor(n / 100), r = n % 100, out = []; if (h) out.push(NUM[h] + ' hundred'); if (r) out.push(r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : '')); return out.join(' ') || 'zero'; }
  // the spoken form of a caption: numbers in words, signs read out, American spelling of the units
  function sp(c) { return c.replace(/=\s*\?/g, ' equals what?').replace(/square cm\b/g, 'square centimeters').replace(/square m\b/g, 'square meters').replace(/(\d+) cm\b/g, '$1 centimeters').replace(/(\d+) m\b/g, '$1 meters').replace(/metres/g, 'meters').replace(/centimetres/g, 'centimeters').replace(/×/g, ' times ').replace(/−/g, ' minus ').replace(/\+/g, ' plus ').replace(/=/g, ' equals ').replace(/\d+/g, function (m) { return words(+m); }).replace(/ {2,}/g, ' ').replace(/ ([.,?!])/g, '$1').replace(/(^|[.!?] +(?:~+ +)?)([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); }); }
  function Q(c, s) { var t = s || sp(c); return t === c ? S(c) : S(c, t); }
  function rot(list, k) { k = k % list.length; return list.slice(k).concat(list.slice(0, k)); }
  /* ---------- shapes on squared paper (corners in whole units; rectilinear) ---------- */
  function rectPts(x, y, w, h) { return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; }
  function bbox(p) { var xs = p.map(function (q) { return q[0]; }), ys = p.map(function (q) { return q[1]; }); return { x: Math.min.apply(null, xs), y: Math.min.apply(null, ys), w: Math.max.apply(null, xs) - Math.min.apply(null, xs), h: Math.max.apply(null, ys) - Math.min.apply(null, ys) }; }
  function shoelace(p) { var s = 0; p.forEach(function (a, i) { var b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; }); return Math.abs(s) / 2; }
  function inside(p, x, y) { var c = false; for (var i = 0, j = p.length - 1; i < p.length; j = i++) { var a = p[i], b = p[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
  function cellsOf(p) { var b = bbox(p), out = []; for (var y = b.y; y < b.y + b.h; y++) for (var x = b.x; x < b.x + b.w; x++) if (inside(p, x + 0.5, y + 0.5)) out.push([x, y]); return out; }
  function perimOf(p) { return p.reduce(function (s, a, i) { var b = p[(i + 1) % p.length]; return s + Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]); }, 0); }
  function edgeCount(p) { return cellsOf(p).filter(function (c) { return [[1, 0], [-1, 0], [0, 1], [0, -1]].some(function (d) { return !inside(p, c[0] + d[0] + 0.5, c[1] + d[1] + 0.5); }); }).length; }

  /* ---------- pictures (SVG strings, so they also load in the validator) ---------- */
  var COL = { a: ['#DCEAF7', '#6C9BC6'], b: ['#FBE7BE', '#B88A35'], g: ['#D8EFE2', '#398266'], r: ['#F6D4D1', '#B3261E'], m: ['#FFF9EC', '#B88A35'] };
  function f1(x) { return Math.round(x * 10) / 10; }
  function F(o) {
    var W = o.w, H = o.h, u = o.u || Math.max(16, Math.min(40, Math.floor(300 / W), Math.floor(200 / H)));
    var pad = o.pad != null ? o.pad : (o.labels || o.texts ? 40 : 6), vw = Math.round(W * u + 2 * pad), vh = Math.round(H * u + 2 * pad);
    function X(x) { return f1(pad + x * u); } function Y(y) { return f1(pad + y * u); }
    function pts(p) { return p.map(function (q) { return X(q[0]) + ',' + Y(q[1]); }).join(' '); }
    var s = '<svg viewBox="0 0 ' + vw + ' ' + vh + '" width="' + vw + '" height="' + vh + '" role="img" aria-label="' + (o.alt || 'A shape on squared paper') + '" style="max-width:100%;height:auto;display:block;margin:0 auto">';
    if (o.mat && o.poly) s += '<polygon points="' + pts(o.poly) + '" fill="' + COL[o.mat][0] + '"/>';
    if (o.grid) { for (var gx = 0; gx <= W; gx++) s += '<line x1="' + X(gx) + '" y1="' + Y(0) + '" x2="' + X(gx) + '" y2="' + Y(H) + '" stroke="#D9D3C4" stroke-width="1"/>'; for (var gy = 0; gy <= H; gy++) s += '<line x1="' + X(0) + '" y1="' + Y(gy) + '" x2="' + X(W) + '" y2="' + Y(gy) + '" stroke="#D9D3C4" stroke-width="1"/>'; }
    (o.cells || []).forEach(function (c) { var k = COL[c[2] || 'a']; s += '<rect x="' + X(c[0]) + '" y="' + Y(c[1]) + '" width="' + u + '" height="' + u + '" fill="' + k[0] + '" stroke="' + k[1] + '" stroke-width="1.5"/>'; });
    (o.tiles || []).forEach(function (t) { var k = COL[t[4] || 'a']; s += '<rect x="' + X(t[0]) + '" y="' + Y(t[1]) + '" width="' + f1(t[2] * u) + '" height="' + f1(t[3] * u) + '" fill="' + k[0] + '" fill-opacity="0.85" stroke="' + k[1] + '" stroke-width="2"/>'; });
    if (o.poly) s += '<polygon points="' + pts(o.poly) + '" fill="none" stroke="#254761" stroke-width="3" stroke-linejoin="round"/>';
    (o.dash || []).forEach(function (l) { s += '<line x1="' + X(l[0]) + '" y1="' + Y(l[1]) + '" x2="' + X(l[2]) + '" y2="' + Y(l[3]) + '" stroke="#B3261E" stroke-width="3" stroke-dasharray="7 5"/>'; });
    (o.hl || []).forEach(function (l) { s += '<line x1="' + X(l[0]) + '" y1="' + Y(l[1]) + '" x2="' + X(l[2]) + '" y2="' + Y(l[3]) + '" stroke="#B3261E" stroke-width="5" stroke-linecap="round"/>'; });
    if (o.labels && o.poly) {
      var P = o.poly, A = 0; P.forEach(function (a, i) { var b = P[(i + 1) % P.length]; A += a[0] * b[1] - b[0] * a[1]; });
      var sg = A > 0 ? 1 : -1;
      o.labels.forEach(function (lab, i) {
        if (!lab) return; var a = P[i], b = P[(i + 1) % P.length], dx = b[0] - a[0], dy = b[1] - a[1], nx = Math.sign(dy) * sg, ny = -Math.sign(dx) * sg, mx = (X(a[0]) + X(b[0])) / 2, my = (Y(a[1]) + Y(b[1])) / 2;
        if (dy === 0) s += '<text x="' + f1(mx) + '" y="' + f1(my + (ny < 0 ? -9 : 21)) + '" text-anchor="middle" font-size="17" font-weight="800" fill="#1F2A37">' + lab + '</text>';
        else s += '<text x="' + f1(mx + (nx < 0 ? -7 : 7)) + '" y="' + f1(my + 6) + '" text-anchor="' + (nx < 0 ? 'end' : 'start') + '" font-size="17" font-weight="800" fill="#1F2A37">' + lab + '</text>';
      });
    }
    (o.texts || []).forEach(function (t) { s += '<text x="' + X(t[0]) + '" y="' + f1(Y(t[1]) + 6) + '" text-anchor="middle" font-size="' + (t[3] || 17) + '" font-weight="800" fill="#1F2A37">' + t[2] + '</text>'; });
    return s + '</svg>';
  }
  function box(svg) { return '<div style="background:#FFF9EC;border:2px solid #E2DED3;border-radius:16px;padding:10px">' + svg + '</div>'; }
  function row(list) { return '<div style="display:flex;gap:16px;justify-content:center;align-items:flex-end;flex-wrap:wrap;background:#FFF9EC;border:2px solid #E2DED3;border-radius:16px;padding:10px">' + list.map(function (x) { return '<figure style="margin:0;text-align:center">' + x[0] + '<figcaption style="font-weight:900;font-size:20px">' + x[1] + '</figcaption></figure>'; }).join('') + '</div>'; }
  function shop(items) { return '<div class="pv-shop">' + items.map(function (x) { return '<div><span class="pv-ico">' + x[0] + '</span><b>' + x[1] + '</b>' + x[2] + '</div>'; }).join('') + '</div>'; }
  function covered(p, o) { var b = bbox(p); return F(Object.assign({ w: b.w, h: b.h, cells: cellsOf(p), poly: p }, o || {})); }
  function scr(o) { delete o.group; delete o.support; return o; } // a builder's question used as one screen of a lesson
  function eq(t) { return '<p class="pv-words">' + t + '</p>'; }
  var M = ' m', SQ = ' square m';

  /* ---------- pictures ---------- */
  // a rectangle with its length on top and its width on the right; grid: the unit squares; q: '?' on the width
  function rectFig(w, h, o) {
    o = o || {}; var p = rectPts(0, 0, w, h);
    return box(F({ w: w, h: h, u: o.u, poly: p, mat: o.grid ? null : 'b', cells: o.grid ? cellsOf(p) : null, labels: [o.qw ? '?' : w + M, o.qh ? '?' : h + M, '', ''], texts: o.text ? [[w / 2, h / 2, o.text, 16]] : null, alt: 'A rectangle with its side lengths' }));
  }
  // a rectangle cut into R × p and R × (C − p), with each part's length on top
  function cutFig(R, C, p, grid, u) {
    var cells = []; for (var y = 0; y < R; y++) for (var x = 0; x < C; x++) cells.push([x, y, x < p ? 'a' : 'b']);
    var tiles = grid ? null : [[0, 0, p, R, 'a'], [p, 0, C - p, R, 'b']];
    return box(F({ w: C, h: R, u: u, poly: rectPts(0, 0, C, R), cells: grid ? cells : null, tiles: tiles, dash: [[p, 0, p, R]], texts: [[p / 2, -0.55, p + M], [p + (C - p) / 2, -0.55, (C - p) + M], [-0.75, R / 2, R + M]], alt: 'A rectangle cut into two parts' }));
  }
  // an L shape: a × d upright part and a bottom part reaching to c, with the notch b deep at the top right
  function L(a, b, c, d, flip) {
    var pts = [[0, 0], [a, 0], [a, b], [c, b], [c, d], [0, d]];
    if (flip) pts = pts.map(function (q) { return [c - q[0], q[1]]; });
    var A = shoelace(pts), P = perimOf(pts), bb = c * d, dbl = a * d + c * (d - b), lab = a + d + c + (d - b);
    var vals = [A, P, bb, dbl, lab];
    if (vals.some(function (v, i) { return vals.indexOf(v) !== i; })) throw new Error('ge-area-multiply: L shape values collide ' + JSON.stringify(vals));
    return { pts: pts, a: a, b: b, c: c, d: d, flip: !!flip, A: A, P: P, bb: bb, dbl: dbl, lab: lab, sides: pts.map(function (q, i) { var r = pts[(i + 1) % pts.length]; return Math.abs(r[0] - q[0]) + Math.abs(r[1] - q[1]); }) };
  }
  // show: which sides carry a length ('q' marks the one asked about); split: the cut that makes two rectangles
  function lFig(s, o) {
    o = o || {}; var show = o.show || [0, 3, 4, 5];
    var labels = s.sides.map(function (v, i) { return o.q === i ? '?' : show.indexOf(i) >= 0 ? v + M : ''; });
    var x = s.flip ? s.c - s.a : s.a, dash = o.split ? [[x, s.b, x, s.d]] : o.overlap ? null : null;
    var ox = s.flip ? s.c - s.a : 0, tiles = o.overlap ? [[ox, 0, s.a, s.d, 'a'], [0, s.b, s.c, s.d - s.b, 'b'], [ox, s.b, s.a, s.d - s.b, 'r']] : null;
    return box(F({ w: s.c, h: s.d, u: o.u, poly: s.pts, mat: o.grid || o.overlap ? null : 'b', cells: o.grid ? cellsOf(s.pts) : null, tiles: tiles, labels: labels, dash: dash, alt: 'A shape made of two rectangles' }));
  }
  // a floor W × H with a rug w × h on it at (x, y)
  function betweenFig(W, H, w, h, x, y, u) {
    return box(F({ w: W, h: H, u: u, poly: rectPts(0, 0, W, H), mat: 'g', tiles: [[x, y, w, h, 'b']], labels: [W + M, H + M, '', ''], texts: [[x + w / 2, y - 0.45, w + M, 15], [x + w + 0.6, y + h / 2, h + M, 15]], alt: 'A rug on a floor' }));
  }

  /* ---------- question builders ---------- */
  function mulQ(a, b, name, k, extra) {
    var base = [a * b + SQ, (a + b) + SQ, 2 * (a + b) + SQ], ch = rot(base, k);
    return Object.assign({ group: 'multiply', dim: 'procedure', claim: 'multiply', kind: 'choose', fig: { html: rectFig(a, b) }, say: Q('The ' + name + ' is ' + a + ' m by ' + b + ' m. ~ What is its area?'), choices: ch, ans: ch.indexOf(base[0]),
      detect: function (i) { return ch[i] === base[1] ? ['adds-sides'] : ch[i] === base[2] ? ['area-perimeter'] : []; } }, extra || {});
  }
  function mulDial(a, b, say, extra) {
    return Object.assign({ group: 'multiply', dim: 'procedure', claim: 'multiply', kind: 'dial', ans: a * b, data: { calc: [a, '×', b] }, dial: { places: ['t', 'o'] }, fig: { html: rectFig(a, b) }, say: Q(say),
      detect: function (v) { if (v === a + b) return ['adds-sides']; if (v === 2 * (a + b)) return ['area-perimeter']; if (Math.abs(v - a * b) === 1 || Math.abs(v - a * b) === a || Math.abs(v - a * b) === b) return ['slip']; return ['count-error']; } }, extra || {});
  }
  function missQ(A, s, name, extra) {
    var w = A / s;
    return Object.assign({ group: 'missing', dim: 'procedure', claim: 'missing', kind: 'dial', ans: w, data: { calc: [A, '÷', s] }, dial: { places: ['t', 'o'] }, fig: { html: rectFig(s, w, { qh: true, text: 'Area = ' + A + SQ }) },
      say: Q('The ' + name + ' has an area of ' + A + ' square metres. ~ One side is ' + s + ' m. ~ How long is the other side?'),
      detect: function (v) { if (v === A - s) return ['missing-subtract']; if (v === A + s || v === A * s) return ['count-error']; if (Math.abs(v - w) === 1) return ['slip']; return ['count-error']; } }, extra || {});
  }
  function detectSplit(R, C, p) {
    return function (v) { var T = R * C; if (v === R * p + (C - p) || v === R * (C - p) + p || v === R * p || v === R * (C - p) || v === p * (C - p)) return ['one-part']; if (v === R + C) return ['adds-sides']; if (v === 2 * (R + C)) return ['area-perimeter']; if (Math.abs(v - T) === 1 || Math.abs(v - T) === R) return ['slip']; return ['count-error']; };
  }
  function splitQ(R, C, p, name, extra) {
    return Object.assign({ group: 'split', dim: 'flexible', claim: 'distribute', kind: 'dial', ans: R * C, data: { calc: [R, '×', C] }, dial: { places: ['t', 'o'] }, fig: { html: cutFig(R, C, p) },
      say: Q('The ' + name + ' is cut into two rectangles. ~ What is the area of the whole ' + name + '?'), detect: detectSplit(R, C, p) }, extra || {});
  }
  function arrIs(R, C, cut) { return function (st) { if (!st || st.rows === undefined) return false; return st.rows === R && st.cols === C && (cut == null || st.cut === cut || st.cut === C - cut); }; }
  function cutTool(R, C, p, name, support) {
    return { group: 'split', dim: 'flexible', claim: 'distribute', kind: 'tool', tool: 'array', support: !!support, cfg: { mode: 'area', unit: 'm', rows: R, cols: C, cut: true, maxRows: R, maxCols: C, readout: support ? 'live' : 'toggle', allow: { rows: false, cols: false } },
      check: arrIs(R, C, p), example: { rows: R, cols: C, cut: p }, data: { calc: [R, '×', C] },
      diag: function (st) { return st.cut == null ? Q('Tap the scissors to cut it first.') : Q('Move the cut. ~ Count the metres along the top of each part.'); },
      detect: function (st) { return st && st.cut == null ? ['one-part'] : ['count-error']; },
      say: support ? Q('Let\'s cut it together. ~ Tap the scissors, ~ then move the cut until one part is ' + R + ' m by ' + p + ' m.') : Q('Cut the ' + name + ' into a ' + R + ' × ' + p + ' part ~ and a ' + R + ' × ' + (C - p) + ' part.'),
      done: Q(R + ' × ' + C + ' = ' + R + ' × ' + p + ' + ' + R + ' × ' + (C - p) + '. ~ ' + R * p + ' + ' + R * (C - p) + ' = ' + R * C + ' square metres.') };
  }
  function compQ(s, name, extra) {
    return Object.assign({ group: 'composite', dim: 'procedure', claim: 'composite', kind: 'dial', ans: s.A, data: { value: cellsOf(s.pts).length }, dial: { places: ['t', 'o'] }, fig: { html: lFig(s) },
      say: Q('What is the area of the ' + name + '? ~ Split it into two rectangles.'),
      detect: function (v) { if (v === s.dbl) return ['double-overlap']; if (v === s.bb) return ['missing-sides']; if (v === s.P) return ['area-perimeter']; if (v === s.lab) return ['adds-sides']; if (Math.abs(v - s.A) === 1) return ['slip']; return ['count-error']; } }, extra || {});
  }
  function betweenQ(W, H, w, h, x, y, say, extra) {
    var T = W * H - w * h, big = rectPts(0, 0, W, H), rug = rectPts(x, y, w, h);
    return Object.assign({ group: 'between', dim: 'procedure', claim: 'composite', kind: 'dial', ans: T, data: { value: cellsOf(big).filter(function (c) { return !inside(rug, c[0] + 0.5, c[1] + 0.5); }).length }, dial: { places: ['t', 'o'] }, fig: { html: betweenFig(W, H, w, h, x, y) },
      say: Q(say), detect: function (v) { if (v === 2 * (W + H) - 2 * (w + h) || v === 2 * (W + H)) return ['area-perimeter']; if (v === (W + H) - (w + h)) return ['adds-sides']; if (Math.abs(v - T) === 1) return ['slip']; return ['count-error']; } }, extra || {});
  }
  function geoL(n, say, example, extra) {
    return Object.assign({ group: 'design', claim: 'apply', kind: 'tool', tool: 'geoboard', cfg: { size: [6, 5], grid: true, readout: 'toggle', showLengths: 'toggle', unit: 'm' },
      check: function (st) { return !!st && st.closed === true && st.area === n && st.diagonals === 0 && st.kind !== 'rectangle' && st.kind !== 'square'; }, example: { pts: example },
      diag: function (st) { if (!st.closed) return Q('Tap the first peg again to close the band.'); if (st.diagonals) return Q('Keep every wall along the grid.'); if (st.kind === 'rectangle' || st.kind === 'square') return Q('That is a rectangle. ~ Make an L shape.'); return Q('Split your shape into rectangles ~ and add their areas. ~ You need ' + n + '.'); },
      detect: function (st) { if (!st || !st.closed || st.area == null) return ['count-error']; if (st.perimeter === n) return ['area-perimeter']; return ['count-error']; },
      say: Q(say), done: Q('An L shape with an area of ' + n + ' square metres.') }, extra || {});
  }
  function compare(s, rw, rh, say, u) {
    var A = s.A, B = rw * rh, ch = ['Floor A', 'Floor B', 'The same'], ans = A === B ? 2 : A > B ? 0 : 1, PB = 2 * (rw + rh), moreP = s.P > PB ? 0 : s.P < PB ? 1 : -1;
    if (moreP === ans) throw new Error('ge-area-multiply: the bigger floor should not also have the longer edge');
    return { group: 'compare', claim: 'apply', kind: 'choose', data: { aVal: A, bVal: B }, choices: ch, ans: ans,
      fig: { html: row([[F({ w: s.c, h: s.d, u: u, poly: s.pts, mat: 'b', labels: s.sides.map(function (v, i) { return [0, 3, 4, 5].indexOf(i) >= 0 ? v + M : ''; }) }), 'Floor A'], [F({ w: rw, h: rh, u: u, poly: rectPts(0, 0, rw, rh), mat: 'b', labels: [rw + M, rh + M, '', ''] }), 'Floor B']]) },
      say: Q(say), detect: function (i) { return i === moreP ? ['area-perimeter'] : ['count-error']; } };
  }

  var LS = { n: L(3, 2, 7, 5), g1: L(4, 2, 9, 5), g2: L(3, 3, 8, 5, true), o1: L(5, 2, 8, 6), o2: L(4, 3, 7, 6, true), o3: L(3, 1, 7, 4), o4: L(4, 2, 9, 5, true), t1: L(4, 2, 9, 5), t2: L(3, 1, 7, 4, true) };
  var sn = LS.n, sg = LS.g2;

  G23.module({
    id: 'ge-area-multiply', title: 'Area by multiplying', grade: '3', strand: 'Geometry', icon: '📐', retainGroups: ['multiply', 'missing', 'composite'],
    claims: {
      'multiply': 'Finds the area of a rectangle by multiplying its side lengths, and says why (rows of unit squares)',
      'missing': 'Finds a missing side length from the area and the other side (by dividing)',
      'distribute': 'Cuts a rectangle into two and adds the areas (6 × 8 = 6 × 5 + 6 × 3)',
      'composite': 'Finds the area of a shape made of rectangles by splitting it, or by taking one area away from another',
      'apply': 'Uses area to compare and design in new situations'
    },
    misconceptions: {
      'adds-sides': { label: 'Adds the side lengths instead of multiplying them (a 7 m by 3 m rug → 10)', foundational: true, warmup: 'gam-add' },
      'area-perimeter': { label: 'Confuses area and perimeter: adds all the way round instead of covering', foundational: true, warmup: 'gam-cover' },
      'one-part': { label: 'Cuts a rectangle but finds only one part, or multiplies only one part (6 × 8 → 6 × 5 + 3)', warmup: 'gam-cut' },
      'double-overlap': { label: 'Splits a shape into rectangles that overlap, so a corner is counted twice', warmup: 'gam-split' },
      'missing-sides': { label: 'Treats an L shape as a whole rectangle, or uses the wrong side for an unlabelled length', warmup: 'gam-sides' },
      'missing-subtract': { label: 'Finds a missing side by subtracting from the area (24 and 6 → 18) instead of dividing', warmup: 'gam-missing' },
      'count-error': { label: 'Calculation errors, no clear pattern yet' }
    },
    probes: {
      // "4 + 3" adds the sides; "4 + 3 + 4 + 3" goes all the way round (perimeter), a different explanation
      'adds-sides': { confirm: [1], alt: { 2: 'area-perimeter' },
        screen: { kind: 'choose', fig: { html: rectFig(4, 3) }, say: Q('Quick question. ~ A rug is 4 m by 3 m. ~ Which tells its area?'), choices: ['4 × 3', '4 + 3', '4 + 3 + 4 + 3'], ans: 0 } },
      'area-perimeter': { confirm: [1],
        screen: { kind: 'choose', fig: { html: rectFig(5, 2, { grid: true }) }, say: Q('Quick question. ~ The area of this garden is ~'), choices: ['the squares that cover it', 'the distance around it'], ans: 0 } },
      // "3" is the small part's length, "15" multiplies the two lengths along the top: both lose a whole part
      'one-part': { confirm: [1, 2],
        screen: { kind: 'choose', fig: { html: cutFig(6, 8, 5) }, say: Q('Quick question. ~ What is the area of the small part, ~ the 6 m by 3 m part?'), choices: [6 * 3 + SQ, 3 + SQ, 5 * 3 + SQ], ans: 0 } },
      'double-overlap': { confirm: [1],
        screen: { kind: 'choose', fig: { html: lFig(sn, { overlap: true, show: [0, 1, 2, 3, 4, 5] }) }, say: Q('Quick question. ~ Arjun drew two rectangles on this shape. ~ They overlap in the corner. ~ Is it fine to add both areas?'), choices: ['No, the corner is counted twice', 'Yes, two rectangles is fine'], ans: 0 } },
      'missing-sides': { confirm: [1, 2],
        screen: { kind: 'choose', fig: { html: lFig(sn, { show: [0, 4, 5], q: 2 }) }, say: Q('Quick question. ~ How long is the side with the question mark?'), choices: [(sn.c - sn.a) + M, sn.c + M, sn.a + M], ans: 0 } },
      'missing-subtract': { confirm: [1],
        screen: { kind: 'choose', fig: { html: rectFig(6, 4, { qh: true, text: 'Area = 24' + SQ }) }, say: Q('Quick question. ~ The area is 24 square metres. ~ One side is 6 m. ~ How do we find the other side?'), choices: ['24 ÷ 6', '24 − 6', '24 + 6'], ans: 0 } }
    },
    warmups: {
      'gam-add': { title: 'Rows of squares, not a sum', skill: 'ge-area-multiply',
        demo: { skin: 'blocks', t: 2, o: 1, readout: 'live' },
        launch: 'Draw a 7 m by 3 m rug. Write: "Faisal says the area is 7 + 3 = 10 square metres."',
        steps: ['Draw the first row of 7 squares inside the rug.', 'Ask how many rows fit: 3. Count on by sevens: 7, 14, 21.', 'Write 7 × 3 = 21 and compare it with Faisal\'s 10.'],
        talk: ['What does the 7 tell us? What does the 3 tell us?', 'When might adding the sides be the right thing to do?'],
        listen: 'Listen for "rows of". Students who still add are finding a length, not the squares that cover.' },
      'gam-cover': { title: 'Cover it or go around it?', skill: 'ge-area-multiply',
        demo: { skin: 'blocks', t: 1, o: 0, readout: 'live' },
        launch: 'Show a 5 m by 2 m garden. Ask: "Is the area 10 or 14?"',
        steps: ['Trace around the edge: 5 + 2 + 5 + 2 = 14 metres. That is the fence.', 'Shade the squares inside: 2 rows of 5 = 10 squares. That is the area.', 'Label both numbers with their units: metres and square metres.'],
        talk: ['Which number tells us how much grass seed to buy?', 'Which tells us how much fence?'],
        listen: 'Listen for units. Students who say 14 square metres are going around the shape instead of covering it.' },
      'gam-cut': { title: 'Both parts keep every row', skill: 'ge-area-multiply',
        demo: { skin: 'blocks', t: 4, o: 8, readout: 'live' },
        launch: 'Draw a 6 m by 8 m plot cut after 5 m. Write: "Omar says 30 + 3 = 33."',
        steps: ['Point to the small part. How wide? How long?', 'Find both parts: 6 × 5 = 30 and 6 × 3 = 18.', 'Add: 48, the same as 6 × 8.'],
        talk: ['Why is the small part not just 3?', 'Cut the plot a different way. Is the total still 48?'],
        listen: 'Listen for "the small part is 6 by 3". Students who say 33 multiplied only one part.' },
      'gam-split': { title: 'One cut, no overlap', skill: 'ge-area-multiply',
        demo: { skin: 'blocks', t: 2, o: 7, readout: 'live' },
        launch: 'Draw an L-shaped courtyard. Shade a tall rectangle and a wide rectangle that overlap in the corner.',
        steps: ['Colour the corner that both rectangles cover.', 'Redraw with one straight cut so the pieces only touch.', 'Find both areas and add.'],
        talk: ['What goes wrong when the rectangles overlap?', 'Is there another cut that works?'],
        listen: 'Listen for "each square only once". Students whose total is too big have counted the corner twice.' },
      'gam-sides': { title: 'Find the missing side first', skill: 'ge-area-multiply',
        demo: { skin: 'blocks', t: 3, o: 5, readout: 'live' },
        launch: 'Draw an L shape with two sides unlabelled. Ask: "Can we treat it as a 7 by 5 rectangle?"',
        steps: ['Shade the missing corner: it is not part of the shape.', 'Find each unlabelled side from the sides across from it.', 'Split, multiply and add.'],
        talk: ['Which labels tell us the missing side?', 'Why is the whole rectangle too big?'],
        listen: 'Listen for "the long side minus the short side". Students who use the whole rectangle are ignoring the missing corner.' },
      'gam-missing': { title: 'How many rows of 6?', skill: 'ge-area-multiply',
        demo: { skin: 'blocks', t: 2, o: 4, readout: 'live' },
        launch: 'Say: "A carpet has an area of 24 square metres. One side is 6 m. Lina says the other side is 18 m."',
        steps: ['Draw rows of 6 squares until there are 24.', 'Count the rows: 4.', 'Write 6 × 4 = 24, so 24 ÷ 6 = 4.'],
        talk: ['Would a 6 m by 18 m carpet have an area of 24?', 'What multiplication fact helps?'],
        listen: 'Listen for "6 times what is 24". Students who say 18 are subtracting instead of dividing.' }
    },
    fb: {
      right: [S('Yes! ~ That\'s it.'), S('You got it!'), S('Well done!')],
      tryAgain: S('Not quite. ~ Have another try.'), onePlace: S('Try one step at a time.'),
      reveal: S('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: S('Not this time. ~ Here is the answer. ~ Next, ~ let\'s look at it together.'),
      showMe: S('Here is one way. ~ Take a look.'),
      slip: S('That looks like a small slip. ~ Here is the answer. ~ Let\'s try another one.'),
      reversed: S('Check the digits.'), packOnes: S('Check the ones.'), packTens: S('Check the tens.'), checkH: S('Check the hundreds.'), checkT: S('Check the tens.'), checkO: S('Check the ones.'), zeroTens: S('The tens digit is zero.'), zeroOnes: S('The ones digit is zero.'),
      dialHint: S('Not quite. ~ Multiply the side lengths, ~ part by part.'),
      solveHint: S('Not quite. ~ Think of rows of squares.'),
      'hint_adds-sides': S('Area means rows of squares. ~ Multiply, ~ do not add.'),
      switchAsk: S('Yes! ~ Now show it a different way.'), switchAskTool: S('Yes! ~ Now show it with a tool.'), switchDifferent: S('Try a different tool.'), switchLand: S('Use the tool to reach the answer, ~ then check.'), switchDone: S('Two different ways!'),
      howAsk: S('You did it without a tool! ~ How did you work it out?'), howThanks: S('Thank you for telling me how you did it.'),
      sameWay: S('You already found that way.'), anotherWay: S('Another way! ~ Keep going.'),
      noteTry: S('Try another word.'), notesDone: S('Your notes are complete! ~ You wrote them yourself.'),
      probeThanks: S('Thank you! ~ That helps me understand your thinking.'),
      finished: S('You did it! ~ Look at everything you can do.'),
      timeUp: S('Time is up for today! ~ Your work is saved. ~ Look at what you showed.'),
      retainIntro: S('Welcome back! ~ Let\'s see what you remember. ~ Just a few questions.')
    },
    parts: [
      { key: 'challenge', screens: [
        { kind: 'choose', predict: true, fig: { html: rectFig(6, 4) }, say: Q('Our classroom carpet is 6 m long and 4 m wide. ~ How many square metres does it cover?'), choices: [String(6 + 4), String(2 * (6 + 4)), String(6 * 4)], after: Q('Let\'s cover it with squares and see.') },
        { kind: 'talk', fig: { html: rectFig(6, 4, { grid: true }) }, say: Q('4 rows of 6 squares: ~ ' + 6 * 4 + ' square metres. ~ 6 × 4 = ' + 6 * 4 + '. ~ We can multiply instead of counting!') }
      ] },
      { key: 'explore', screens: [
        { kind: 'tool', tool: 'array', cfg: { mode: 'area', unit: 'm', rows: 1, cols: 1, maxRows: 6, maxCols: 8, readout: 'live' }, goal: function (st) { return !!st && ((st.rows === 3 && st.cols === 5) || (st.rows === 5 && st.cols === 3)); }, example: { rows: 3, cols: 5 },
          say: Q('Build a garden plot 5 m long and 3 m wide. ~ Watch the area.'), goalSay: Q('3 rows of 5 squares. ~ Area = ' + 5 * 3 + ' square metres. ~ 5 × 3 = ' + 5 * 3 + '.') }
      ] },
      { key: 'discover', screens: [
        { kind: 'choose', predict: true, fig: { html: rectFig(7, 4) }, say: Q('This majlis rug is 7 m by 4 m. ~ No squares are drawn. ~ Can we still find its area?'), choices: ['Yes: multiply 7 × 4', 'No: we must count squares'], after: Q('Picture the squares inside.') },
        { kind: 'talk', fig: { html: '<div class="pv-shop"><div><b>length</b><span lang="ar" dir="rtl">طول</span>7 m</div><div><b>width</b><span lang="ar" dir="rtl">عرض</span>4 m</div><div><b>area</b><span lang="ar" dir="rtl">مساحة</span>7 × 4</div></div>' + rectFig(7, 4, { grid: true, u: 30 }) },
          say: Q('4 rows of 7 squares. ~ 7 × 4 = ' + 7 * 4 + ' square metres. ~ Area = length × width.') },
        { kind: 'tool', tool: 'array', cfg: { mode: 'area', unit: 'm', rows: 6, cols: 8, maxRows: 6, maxCols: 8, cut: true, readout: 'live', allow: { rows: false, cols: false } }, goal: arrIs(6, 8, 5), example: { rows: 6, cols: 8, cut: 5 },
          say: Q('This date-farm plot is 6 m by 8 m. ~ Tap the scissors. ~ Cut it into 6 × 5 and 6 × 3.'), goalSay: Q(6 * 5 + ' + ' + 6 * 3 + ' = ' + 6 * 8 + ' square metres, ~ the same as 6 × 8.') },
        { kind: 'choose', ev: 'visual', claim: 'distribute', fig: { html: cutFig(6, 8, 5) }, say: Q('Always, sometimes, or never? ~ Cutting a rectangle into two parts changes its total area.'), choices: ['Always', 'Sometimes', 'Never'], ans: 2,
          hint: Q('Are any squares lost or added by the cut?'), right: Q('Never! ~ ' + 6 * 5 + ' + ' + 6 * 3 + ' is still ' + 6 * 8 + '.'), note: 'Cutting a rectangle into parts [keeps|changes] the total area.' }
      ] },
      { key: 'notes', ev: 'visual', screens: [
        Object.assign(scr(mulDial(5, 3, 'A garden is 5 m by 3 m. ~ What is its area?')), { done: Q(5 * 3 + ' square metres. ~ 5 × 3.'), note: 'To find the area of a rectangle, [multiply|add|count around] the side lengths.' }),
        { kind: 'choose', claim: 'missing', fig: { html: rectFig(4, 5, { qh: true, text: 'Area = ' + 20 + SQ }) }, say: Q('The area is 20 square metres. ~ One side is 4 m. ~ How long is the other side?'),
          choices: [20 / 4 + M, (20 - 4) + M, (20 + 4) + M], ans: 0, hint: Q('4 times what makes 20?'), right: Q('Yes! ~ 4 × ' + 20 / 4 + ' = 20, ~ so 20 ÷ 4 = ' + 20 / 4 + '.'), note: 'If we know the area and one side, we [divide|subtract|add] to find the other side.' },
        { kind: 'dial', claim: 'composite', fig: { html: lFig(sn, { split: true, show: [0, 1, 2, 3, 4, 5] }) }, ans: sn.A, data: { value: cellsOf(sn.pts).length }, dial: { places: ['t', 'o'] },
          say: Q('The cut makes two rectangles. ~ ' + sn.a + ' × ' + sn.d + ' and ' + (sn.c - sn.a) + ' × ' + (sn.d - sn.b) + '. ~ What is the area of the whole shape?'), done: Q(sn.a * sn.d + ' + ' + (sn.c - sn.a) * (sn.d - sn.b) + ' = ' + sn.A + ' square metres.'),
          note: 'To find the area of an L shape, split it into [rectangles|lines|corners] and add the areas.' },
        { kind: 'mynotes', ev: null, say: S('Now write your notes. ~ Tap the missing word in each one.') }
      ] },
      { key: 'guided', groups: ['multiply', 'split', 'composite', 'mistake'], bank: [
        { group: 'multiply', dim: 'procedure', claim: 'multiply', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: rectFig(8, 3) }, say: Q('Reem wants the area of this 8 m by 3 m path. ~ What should she do?'), choices: ['Multiply 8 × 3', 'Add 8 + 3', 'Add all four sides'], ans: 0, hint: Q('How many rows of 8 squares fit?'), right: Q('Yes! ~ 3 rows of 8.') },
          Object.assign(mulDial(8, 3, 'Now multiply. ~ What is the area?'), { ev: 'guided', done: Q(8 * 3 + ' square metres.') })
        ] },
        { group: 'split', dim: 'flexible', claim: 'distribute', screens: [
          Object.assign(cutTool(7, 9, 5, 'courtyard'), { ev: 'guided' }),
          Object.assign(splitQ(7, 9, 5, 'courtyard'), { ev: 'guided', say: Q(7 * 5 + ' + ' + 7 * 4 + '. ~ What is the area of the whole courtyard?'), done: Q(7 * 9 + ' square metres, ~ the same as 7 × 9.') })
        ] },
        { group: 'composite', dim: 'procedure', claim: 'composite', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: lFig(sg, { q: 2 }) }, say: Q('Omar needs the side with the question mark. ~ How long is it?'), choices: [(sg.c - sg.a) + M, sg.c + M, sg.a + M], ans: 0, hint: Q('The bottom is ' + sg.c + ' m. ~ The top is ' + sg.a + ' m.'), right: Q('Yes! ~ ' + sg.c + ' − ' + sg.a + ' = ' + (sg.c - sg.a) + '.') },
          Object.assign(compQ(sg, 'courtyard'), { ev: 'guided', fig: { html: lFig(sg, { split: true, show: [0, 1, 2, 3, 4, 5] }) }, say: Q('Now split it and add. ~ What is the area?'), done: Q(sg.A + ' square metres.') })
        ] },
        { group: 'mistake', dim: 'concept', claim: 'multiply', kind: 'choose', ev: 'guided', fig: { html: rectFig(7, 3) }, data: { n: 7 * 3, wrongN: 7 + 3 },
          say: Q('Faisal says this 7 m by 3 m rug has an area of ' + (7 + 3) + ' square metres. ~~ Is he right?'), choices: ['No: 7 × 3 = ' + 7 * 3, 'Yes: 7 + 3 = ' + (7 + 3), 'No: it is ' + 2 * (7 + 3)], ans: 0,
          hint: Q('How many rows of 7 squares?'), right: Q('Right! ~ 3 rows of 7 is ' + 7 * 3 + '.') },
        { group: 'mistake', dim: 'concept', claim: 'composite', kind: 'choose', ev: 'guided', fig: { html: lFig(sn, { overlap: true, show: [0, 1, 2, 3, 4, 5] }) }, data: { n: sn.A, wrongN: sn.dbl },
          say: Q('Sofia adds ' + sn.a + ' × ' + sn.d + ' and ' + sn.c + ' × ' + (sn.d - sn.b) + ': ~ ' + sn.dbl + '. ~ Mateo says ' + sn.A + '. ~~ Who is right?'), choices: ['Sofia', 'Mateo', 'Neither'], ans: 1,
          hint: Q('Look at the corner. ~ Is it in both rectangles?'), right: Q('Mateo! ~ Sofia\'s rectangles overlap, ~ so she counted the corner twice.') }
      ] },
      { key: 'own', ev: 'independent', adaptive: true, groups: ['multiply', 'missing', 'split', 'composite', 'between'], bank: [
        mulQ(4, 3, 'majlis rug', 0), mulQ(6, 5, 'classroom carpet', 1), mulQ(8, 4, 'garden plot', 2), mulQ(7, 6, 'courtyard', 1), mulQ(9, 3, 'path', 0),
        Object.assign(mulQ(5, 3, 'rug', 2), { support: true, fig: { html: rectFig(5, 3, { grid: true }) }, say: Q('Let\'s look at the squares. ~ 3 rows of 5. ~ What is the area of the 5 m by 3 m rug?') }),
        { group: 'multiply', dim: 'procedure', support: true, micro: true, microFor: ['adds-sides', 'count-error'], screens: [
          { kind: 'talk', fig: { html: rectFig(5, 3, { grid: true }) }, say: Q('A 5 m by 3 m rug has 3 rows of 5 squares. ~ 3 × 5 = ' + 3 * 5 + ', ~ not 5 + 3 = ' + (5 + 3) + '.') },
          scr(mulDial(6, 4, 'Picture the rows. ~ What is the area of a 6 m by 4 m rug?'))
        ] },
        { group: 'multiply', dim: 'concept', support: true, micro: true, microFor: ['area-perimeter'], screens: [
          { kind: 'talk', fig: { html: rectFig(5, 2, { grid: true }) }, say: Q('Going around the edge is the perimeter: ~ ' + 2 * (5 + 2) + ' metres. ~ The area is the squares inside: ~ 5 × 2 = ' + 5 * 2 + ' square metres.') },
          { kind: 'choose', fig: { html: rectFig(7, 3) }, say: Q('Which is the area of this 7 m by 3 m garden?'), choices: [7 * 3 + SQ, 2 * (7 + 3) + SQ], ans: 0, right: Q('Yes! ~ 3 rows of 7.') }
        ] },
        missQ(24, 6, 'carpet'), missQ(35, 5, 'garden'), missQ(42, 7, 'courtyard'), missQ(32, 8, 'date-farm plot'),
        Object.assign(missQ(18, 6, 'rug'), { support: true, fig: { html: box(F({ w: 6, h: 3, poly: rectPts(0, 0, 6, 3), cells: cellsOf(rectPts(0, 0, 6, 1)), labels: ['6 m', '?', '', ''], mat: 'm' })) }, say: Q('Let\'s fill it with rows of 6. ~ How many rows make 18 squares? ~ That is the missing side.') }),
        { group: 'missing', dim: 'procedure', support: true, micro: true, microFor: ['missing-subtract', 'count-error'], screens: [
          { kind: 'talk', fig: { html: rectFig(4, 5, { grid: true, qh: true }) }, say: Q('Area = side × side. ~ 4 × ? = 20. ~ Count by fours: ~ 4, 8, 12, 16, 20. ~ 5 fours, ~ so the side is 5 m.') },
          scr(missQ(24, 4, 'mat'))
        ] },
        splitQ(6, 8, 5, 'plot'), splitQ(4, 9, 5, 'garden'), splitQ(8, 7, 5, 'courtyard'), cutTool(7, 8, 5, 'plot'), cutTool(6, 9, 5, 'carpet'),
        Object.assign(splitQ(5, 7, 5, 'mat'), { support: true, fig: { html: cutFig(5, 7, 5, true) }, say: Q('5 × 5 = ' + 5 * 5 + '. ~ 5 × 2 = ' + 5 * 2 + '. ~ What is the area of the whole mat?') }),
        { group: 'split', dim: 'flexible', support: true, micro: true, microFor: ['one-part'], screens: [
          { kind: 'talk', fig: { html: cutFig(6, 7, 5, true) }, say: Q('Both parts are 6 m wide. ~ The big part is 6 × 5 = ' + 6 * 5 + '. ~ The small part is 6 × 2 = ' + 6 * 2 + ', ~ not just 2. ~ Add them: ~ ' + 6 * 7 + '.') },
          scr(splitQ(7, 8, 5, 'plot'))
        ] },
        compQ(LS.o1, 'courtyard'), compQ(LS.o2, 'garden'), compQ(LS.o3, 'classroom'), compQ(LS.o4, 'majlis'),
        Object.assign(compQ(LS.g1, 'room'), { support: true, fig: { html: lFig(LS.g1, { split: true, grid: true, show: [0, 1, 2, 3, 4, 5] }) }, say: Q('Let\'s use the cut. ~ Find each rectangle, ~ then add. ~ What is the area?') }),
        { group: 'composite', dim: 'procedure', support: true, micro: true, microFor: ['double-overlap', 'count-error', 'adds-sides'], screens: [
          { kind: 'talk', fig: { html: lFig(sn, { overlap: true, show: [0, 1, 2, 3, 4, 5] }) }, say: Q('These rectangles overlap, ~ so the corner is counted twice. ~ Use one cut, ~ so each square is counted once.') },
          Object.assign(scr(compQ(sn, 'shape')), { fig: { html: lFig(sn, { split: true, show: [0, 1, 2, 3, 4, 5] }) }, say: Q('One cut, two rectangles. ~ What is the area?') })
        ] },
        { group: 'composite', dim: 'procedure', support: true, micro: true, microFor: ['missing-sides', 'area-perimeter'], screens: [
          { kind: 'talk', fig: { html: lFig(sg, { show: [0, 4, 5], q: 2 }) }, say: Q('The corner is missing, ~ so it is not a whole rectangle. ~ Find the missing side first: ~ ' + sg.c + ' − ' + sg.a + ' = ' + (sg.c - sg.a) + '.') },
          Object.assign(scr(compQ(sg, 'courtyard')), { fig: { html: lFig(sg, { split: true }) } })
        ] },
        betweenQ(6, 5, 3, 2, 1, 2, 'A 3 m by 2 m rug lies on a 6 m by 5 m floor. ~ How much floor is not covered?'),
        betweenQ(8, 6, 2, 2, 3, 2, 'A school courtyard is 8 m by 6 m. ~ A fountain takes 2 m by 2 m. ~ How much courtyard is left for tiles?'),
        betweenQ(9, 5, 3, 2, 5, 2, 'A date-farm plot is 9 m by 5 m. ~ A store takes 3 m by 2 m. ~ How much land is left for palms?'),
        Object.assign(betweenQ(5, 4, 2, 1, 1, 2, 'Let\'s do it in two steps. ~ The floor is 5 × 4 = 20. ~ The rug is 2 × 1 = 2. ~ How much floor is not covered?'), { support: true }),
        { group: 'between', dim: 'procedure', support: true, micro: true, microFor: [], screens: [
          { kind: 'talk', fig: { html: betweenFig(6, 5, 3, 2, 1, 2) }, say: Q('Find the whole floor: ~ 6 × 5 = 30. ~ Find the rug: ~ 3 × 2 = 6. ~ Take the rug away: ~ 30 − 6 = 24.') },
          scr(betweenQ(7, 4, 2, 2, 2, 1, 'Now you. ~ A 2 m by 2 m mat on a 7 m by 4 m floor. ~ How much floor is not covered?'))
        ] }
      ] },
      { key: 'transfer', ev: 'transfer', groups: ['compare', 'design'], bank: [
        compare(LS.t1, 6, 6, 'Two flats in London need new carpet. ~ Which floor needs more carpet?', 24),
        compare(LS.t2, 10, 2, 'Two gardens at a school in Nairobi need grass. ~ Which garden needs more grass?', 22),
        geoL(10, 'An architect in Seoul plans an L-shaped room with an area of 10 square metres. ~ Make it on the geoboard.', [[0, 0], [2, 0], [2, 2], [3, 2], [3, 4], [0, 4]]),
        geoL(12, 'A theatre in Madrid wants an L-shaped stage with an area of 12 square metres. ~ Make it on the geoboard.', [[0, 0], [4, 0], [4, 2], [2, 2], [2, 4], [0, 4]])
      ] }
    ]
  });
})();
