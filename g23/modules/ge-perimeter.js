/* Module: Perimeter: the distance around (ge-perimeter, Grade 3, 3.MD.8). Perimeter of polygons by adding every side,
   counting unit sides around shapes on squared paper, rectangles labelled on two sides, unlabelled sides of shapes made
   of rectangles, an unknown side from the perimeter, and rectangles with the same perimeter and different areas (and
   the reverse). Tool: the C10 geoboard on a grid (g23/shapes.js), with a dashed reference garden for "same fence,
   different area". Pictures are SVG strings drawn here with side labels, so they load in the validator too.
   The detective separates: counting the squares inside instead of the distance around, counting squares along the edge
   so the corners come out wrong, adding only the two labelled sides of a rectangle, leaving out unlabelled sides, and
   thinking the same perimeter means the same area.
   Contexts: a garden fence at school, a majlis rug, a classroom carpet, courtyard tiles and a date-farm plot in Riyadh;
   a museum in London, a flat in Seoul, a goat pen in Kenya and a stage in Mumbai. Every key is computed: perimeters are
   re-derived from data.calc (the list of side lengths), unknown sides from the perimeter minus the known sides. */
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
        if (!lab) return; var a = P[i], b = P[(i + 1) % P.length], dx = b[0] - a[0], dy = b[1] - a[1], ln = Math.sqrt(dx * dx + dy * dy) || 1, nx = dy / ln * sg, ny = -dx / ln * sg, mx = (X(a[0]) + X(b[0])) / 2 + nx * 10, my = (Y(a[1]) + Y(b[1])) / 2 + ny * 10;
        var side = Math.abs(nx) > 0.45, anc = side ? (nx > 0 ? 'start' : 'end') : 'middle';
        s += '<text x="' + f1(mx) + '" y="' + f1(my + (side ? 6 : ny > 0 ? 13 : 0)) + '" text-anchor="' + anc + '" font-size="17" font-weight="800" fill="#1F2A37">' + lab + '</text>';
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
  var M = ' m';
  function sum(l) { return l.reduce(function (a, b) { return a + b; }, 0); }
  function plus(l) { var o = [l[0]]; l.slice(1).forEach(function (x) { o.push('+', x); }); return o; }
  function minus(P, l) { var o = [P]; l.forEach(function (x) { o.push('−', x); }); return o; }
  function sidesOf(p) { return p.map(function (q, i) { var r = p[(i + 1) % p.length]; return Math.abs(r[0] - q[0]) + Math.abs(r[1] - q[1]); }); }

  /* ---------- pictures ---------- */
  // a rectangle labelled on two sides only (top and right), or on all four
  function rectFig(w, h, o) {
    o = o || {}; var p = rectPts(0, 0, w, h);
    return box(F({ w: w, h: h, u: o.u, poly: p, mat: o.grid ? null : 'b', cells: o.grid ? cellsOf(p) : null, labels: o.all ? [w + M, h + M, w + M, h + M] : [o.qw ? '?' : w + M, o.qh ? '?' : h + M, '', ''], texts: o.text ? [[w / 2, h / 2, o.text, 16]] : null, alt: 'A rectangle with its side lengths' }));
  }
  // any shape drawn from pts, with the author's own lengths (labels[i] belongs to the side from pts[i] to pts[i + 1])
  function polyFig(pts, labels, u) { var b = bbox(pts); return box(F({ w: b.w, h: b.h, u: u, poly: pts, mat: 'b', labels: labels, alt: 'A shape with its side lengths' })); }
  // a rectilinear shape on squared paper, with labels on the sides listed in show ('?' on q)
  function shapeFig(p, show, q, o) { o = o || {}; var b = bbox(p), sd = sidesOf(p); return box(F({ w: b.w, h: b.h, u: o.u, poly: p, mat: o.grid ? null : 'b', cells: o.grid ? cellsOf(p) : null, labels: sd.map(function (v, i) { return q === i ? '?' : show.indexOf(i) >= 0 ? v + M : ''; }), alt: 'A shape made of rectangles' })); }
  // L shape (notch at the top right) and U shape (notch in the middle of the top)
  function Lp(a, b, c, d) { return [[0, 0], [a, 0], [a, b], [c, b], [c, d], [0, d]]; }
  function Up(x1, nw, nd, w, h) { return [[0, 0], [x1, 0], [x1, nd], [x1 + nw, nd], [x1 + nw, 0], [w, 0], [w, h], [0, h]]; }

  /* ---------- question builders ---------- */
  function rectQ(a, b, name, k, extra) {
    var base = [2 * (a + b) + M, (a + b) + M, a * b + M], ch = rot(base, k);
    if (2 * (a + b) === a * b) throw new Error('ge-perimeter: perimeter and area collide');
    return Object.assign({ group: 'rect', dim: 'procedure', claim: 'rect', kind: 'choose', fig: { html: rectFig(a, b) }, say: Q('A fence goes around the ' + name + '. ~ How long is the fence?'), choices: ch, ans: ch.indexOf(base[0]),
      detect: function (i) { return ch[i] === base[1] ? ['two-sides'] : ch[i] === base[2] ? ['area-perimeter'] : []; } }, extra || {});
  }
  function rectDial(a, b, say, extra) {
    var P = 2 * (a + b);
    return Object.assign({ group: 'rect', dim: 'procedure', claim: 'rect', kind: 'dial', ans: P, data: { calc: [a, '+', b, '+', a, '+', b] }, dial: { places: ['t', 'o'] }, fig: { html: rectFig(a, b) }, say: Q(say),
      detect: function (v) { if (v === a + b || v === 2 * a + b || v === a + 2 * b) return ['two-sides']; if (v === a * b) return ['area-perimeter']; if (Math.abs(v - P) === 1) return ['slip']; return ['count-error']; } }, extra || {});
  }
  function detectGrid(p) {
    var P = perimOf(p), A = shoelace(p);
    return function (v) { if (v === P + 4 || v === P - 4) return ['corner-twice']; if (v === A || v === edgeCount(p)) return ['area-perimeter']; if (Math.abs(v - P) <= 2) return ['slip']; return ['count-error']; };
  }
  function gridQ(p, name, extra) {
    if ([perimOf(p), perimOf(p) + 4, perimOf(p) - 4].indexOf(shoelace(p)) >= 0) throw new Error('ge-perimeter: perimeter equals area');
    return Object.assign({ group: 'around', dim: 'procedure', claim: 'grid', kind: 'dial', ans: perimOf(p), data: { calc: plus(sidesOf(p)) }, dial: { places: ['t', 'o'] }, fig: { html: box(covered(p)) },
      say: Q('Each square is 1 m on each side. ~ How many metres is it around the ' + name + '?', 'Each square is one meter on each side. ~ How many meters is it around the ' + name + '?'), detect: detectGrid(p) }, extra || {});
  }
  function polyQ(pts, lens, name, extra) {
    var P = sum(lens);
    return Object.assign({ group: 'around', dim: 'procedure', claim: 'around', kind: 'dial', ans: P, data: { calc: plus(lens) }, dial: { places: ['t', 'o'] }, fig: { html: polyFig(pts, lens.map(function (v) { return v + M; })) },
      say: Q('What is the perimeter of the ' + name + '?'), detect: function (v) { if (lens.some(function (x) { return v === P - x; })) return ['missing-sides']; if (Math.abs(v - P) === 1) return ['slip']; return ['count-error']; } }, extra || {});
  }
  function rectiQ(p, show, name, extra) {
    var sd = sidesOf(p), P = sum(sd), lab = sum(sd.filter(function (v, i) { return show.indexOf(i) >= 0; })), A = shoelace(p);
    if (A === P) throw new Error('ge-perimeter: recti values collide');
    return Object.assign({ group: 'recti', dim: 'procedure', claim: 'recti', kind: 'dial', ans: P, data: { calc: plus(sd) }, dial: { places: ['t', 'o'] }, fig: { html: shapeFig(p, show) },
      say: Q('What is the perimeter of the ' + name + '? ~ Find the missing sides first.'), detect: function (v) { if (lab < P && v <= lab) return ['missing-sides']; if (v === A) return ['area-perimeter']; if (Math.abs(v - P) === 1) return ['slip']; return ['count-error']; } }, extra || {});
  }
  function unkRect(P, w, name, extra) {
    var l = (P - 2 * w) / 2;
    return Object.assign({ group: 'unknown', dim: 'procedure', claim: 'unknown', kind: 'dial', ans: l, data: { calc: [P, '−', w, '−', w, '÷', 2] }, dial: { places: ['t', 'o'] }, fig: { html: rectFig(l, w, { qw: true, text: 'Perimeter ' + P + M }) },
      say: Q('The fence around this ' + name + ' is ' + P + ' m long. ~ It is ' + w + ' m wide. ~ How long is it?'),
      detect: function (v) { if (v === P - w) return ['two-sides']; if (v === P - 2 * w) return ['missing-sides']; if (Math.abs(v - l) === 1) return ['slip']; return ['count-error']; } }, extra || {});
  }
  function unkPoly(pts, lens, qi, name, extra) {
    var P = sum(lens), known = lens.filter(function (v, i) { return i !== qi; }), ans = lens[qi];
    return Object.assign({ group: 'unknown', dim: 'procedure', claim: 'unknown', kind: 'dial', ans: ans, data: { calc: minus(P, known) }, dial: { places: ['t', 'o'] }, fig: { html: polyFig(pts, lens.map(function (v, i) { return i === qi ? '?' : v + M; })) },
      say: Q('The perimeter of the ' + name + ' is ' + P + ' m. ~ How long is the side with the question mark?'),
      detect: function (v) { if (v === sum(known) || v === P + sum(known)) return ['count-error']; if (known.some(function (x) { return v === P - sum(known) + x || v === P - sum(known) - x; })) return ['missing-sides']; if (Math.abs(v - ans) === 1) return ['slip']; return ['count-error']; } }, extra || {});
  }
  // same perimeter: which has more space? same area: which needs more fence?
  function cmpQ(r1, r2, what, say, extra) {
    var a = what === 'area' ? r1[0] * r1[1] : 2 * (r1[0] + r1[1]), b = what === 'area' ? r2[0] * r2[1] : 2 * (r2[0] + r2[1]), ch = ['Garden A', 'Garden B', 'The same'];
    var same = what === 'area' ? 2 * (r1[0] + r1[1]) === 2 * (r2[0] + r2[1]) : r1[0] * r1[1] === r2[0] * r2[1];
    if (!same || a === b) throw new Error('ge-perimeter: compare pair is not set up');
    return Object.assign({ group: 'compare', dim: 'concept', claim: 'compare', kind: 'choose', data: { aVal: a, bVal: b }, choices: ch, ans: a > b ? 0 : 1,
      fig: { html: row([[covered(rectPts(0, 0, r1[0], r1[1]), { u: 26 }), 'Garden A'], [covered(rectPts(0, 0, r2[0], r2[1]), { u: 26 }), 'Garden B']]) }, say: Q(say),
      detect: function (i) { return i === 2 ? ['same-perim-area'] : ['count-error']; } }, extra || {});
  }
  var GB = { size: [7, 5], grid: true, unit: 'm' };
  function geoSame(given, keep, say, example, extra) {
    var g = given, P = 2 * (g[0] + g[1]), A = g[0] * g[1], gp = rectPts(0, 0, g[0], g[1]);
    return Object.assign({ group: 'compare', dim: 'flexible', claim: 'compare', kind: 'tool', tool: 'geoboard', cfg: Object.assign({ given: gp, readout: 'toggle', showLengths: 'toggle' }, GB),
      check: function (st) { if (!st || !st.closed || st.diagonals) return false; return keep === 'perimeter' ? st.perimeter === P && st.area !== A : st.area === A && st.perimeter !== P; }, example: { pts: example },
      diag: function (st) { if (!st.closed) return Q('Tap the first peg again to close the band.'); if (st.diagonals) return Q('Keep every side along the grid.'); return keep === 'perimeter' ? (st.perimeter !== P ? Q('Count the metres around. ~ You need ' + P + ' m.') : Q('Same fence, ~ but the area must be different.')) : (st.area !== A ? Q('Count the squares inside. ~ You need ' + A + '.') : Q('Same area, ~ but the fence must be a different length.')); },
      detect: function (st) { if (!st || !st.closed) return ['count-error']; if (keep === 'perimeter' && st.perimeter === P && st.area === A) return ['same-perim-area']; if (keep === 'area' && st.perimeter === A) return ['area-perimeter']; return ['count-error']; },
      say: Q(say), done: keep === 'perimeter' ? Q('The same ' + P + ' m fence, ~ a different area!') : Q('The same area, ~ a different fence!') }, extra || {});
  }

  var SH = {
    g1: rectPts(0, 0, 5, 3), g2: Lp(2, 1, 5, 4), g3: Up(2, 2, 2, 6, 3), g4: rectPts(0, 0, 7, 3), g5: Lp(3, 1, 6, 4),
    r1: Lp(3, 2, 7, 5), r2: Lp(4, 3, 8, 6), r3: Up(2, 3, 2, 7, 4), r4: Lp(2, 1, 7, 4), r5: Up(1, 2, 3, 5, 5), r6: Lp(5, 2, 9, 5)
  };
  var TRI = [[0, 4], [3, 0], [6, 4]], HOUSE = [[0, 2], [3, 0], [6, 2], [6, 5], [0, 5]], QUAD = [[0, 0], [5, 0], [6, 3], [1, 4]], HEX = [[1, 0], [4, 0], [5, 2], [4, 4], [1, 4], [0, 2]];
  var LSHOW = [0, 3, 4, 5], USHOW = [0, 1, 4, 5, 6, 7];

  G23.module({
    id: 'ge-perimeter', title: 'Perimeter: the distance around', grade: '3', strand: 'Geometry', icon: '🔳', retainGroups: ['rect', 'around', 'unknown'],
    claims: {
      'around': 'Finds the perimeter of a polygon by adding all its side lengths',
      'grid': 'Counts unit lengths around a shape on squared paper (sides of squares, not squares)',
      'rect': 'Uses equal opposite sides to find the perimeter of a rectangle from two labels',
      'recti': 'Works out the unlabelled sides of a shape made of rectangles before adding',
      'unknown': 'Finds an unknown side length from the perimeter',
      'compare': 'Shows that rectangles with the same perimeter can have different areas, and the reverse',
      'apply': 'Decides whether a problem needs perimeter or area, and designs with a fixed fence'
    },
    misconceptions: {
      'area-perimeter': { label: 'Confuses perimeter and area: counts the squares inside instead of the distance around', foundational: true, warmup: 'gp-around' },
      'corner-twice': { label: 'Counts squares along the edge instead of unit sides, so corners come out wrong (a corner square counted twice, or once instead of two sides)', warmup: 'gp-corner' },
      'two-sides': { label: 'Adds only the two labelled sides of a rectangle', foundational: true, warmup: 'gp-rect' },
      'missing-sides': { label: 'Leaves out sides: forgets the unlabelled sides of a shape made of rectangles (or one side of a polygon)', warmup: 'gp-sides' },
      'same-perim-area': { label: 'Thinks the same perimeter means the same area (and the reverse)', foundational: true, warmup: 'gp-same' },
      'count-error': { label: 'Adding errors, no clear pattern yet' }
    },
    probes: {
      'area-perimeter': { confirm: [1],
        screen: { kind: 'choose', fig: { html: box(covered(rectPts(0, 0, 4, 2), { u: 34 })) }, say: Q('Quick question. ~ To find the perimeter of this rug, ~ what do we count?'), choices: ['The sides of squares around the edge', 'The squares inside'], ans: 0 } },
      // 18 counts the ring of squares outside (each corner twice); 12 counts the squares inside (area), a different explanation
      'corner-twice': { confirm: [1], alt: { 2: 'area-perimeter' },
        screen: { kind: 'choose', fig: { html: box(covered(rectPts(0, 0, 4, 3), { u: 34 })) }, say: Q('Quick question. ~ Mateo walks around the edge of this rug. ~ How many sides of squares does he pass?'), choices: [String(perimOf(rectPts(0, 0, 4, 3))), String(perimOf(rectPts(0, 0, 4, 3)) + 4), String(4 * 3)], ans: 0 } },
      'two-sides': { confirm: [1], alt: { 2: 'area-perimeter' },
        screen: { kind: 'choose', fig: { html: rectFig(6, 2) }, say: Q('Quick question. ~ What is the perimeter of this rectangle?'), choices: [2 * (6 + 2) + M, (6 + 2) + M, 6 * 2 + M], ans: 0 } },
      'missing-sides': { confirm: [1],
        screen: { kind: 'choose', fig: { html: shapeFig(SH.r1, LSHOW) }, say: Q('Quick question. ~ To find the perimeter of this shape, ~ which sides do we add?'), choices: ['All 6 sides', 'Only the sides with numbers'], ans: 0 } },
      'same-perim-area': { confirm: [0],
        screen: { kind: 'choose', fig: { html: row([[covered(rectPts(0, 0, 5, 1), { u: 28 }), 'A'], [covered(rectPts(0, 0, 3, 3), { u: 28 }), 'B']]) }, say: Q('Quick question. ~ Both gardens have a 12 m fence. ~ Do they have the same area?'), choices: ['Yes: the same fence means the same area', 'No, not always'], ans: 1 } }
    },
    warmups: {
      'gp-around': { title: 'Around or inside?', skill: 'ge-perimeter',
        demo: { skin: 'blocks', t: 1, o: 4, readout: 'live' },
        launch: 'Draw a 4 m by 3 m garden on squared paper. Ask: "How long is the fence? Is it 12 m or 14 m?"',
        steps: ['Walk a finger around the edge, counting each side of a square: 14.', 'Shade the squares inside: 12. That is the area, not the fence.', 'Write both with units: 14 m of fence, 12 square metres of grass.'],
        talk: ['Which number tells us how much fence to buy?', 'Which tells us how much grass seed?'],
        listen: 'Listen for "the distance around". Students who say 12 are counting the squares inside.' },
      'gp-corner': { title: 'Sides, not squares', skill: 'ge-perimeter',
        demo: { skin: 'blocks', t: 1, o: 4, readout: 'live' },
        launch: 'Draw a 4 by 3 rectangle on squared paper. Write: "Lina counted the squares around the outside: 18."',
        steps: ['Colour the corner squares outside. Are they touching the rectangle along a side?', 'Count the sides of squares on the edge, one by one: 14.', 'Look at a corner square inside: it has 2 sides on the edge.'],
        talk: ['Why does counting squares give the wrong answer at the corners?', 'How many edge sides does a corner square have?'],
        listen: 'Listen for "count the sides". Students who say 18 or 10 are counting squares, not lengths.' },
      'gp-rect': { title: 'Four sides, two labels', skill: 'ge-perimeter',
        demo: { skin: 'blocks', t: 1, o: 6, readout: 'live' },
        launch: 'Draw a 6 m by 2 m rectangle with only two sides labelled. Write: "Noura says the perimeter is 8 m."',
        steps: ['Label the other two sides together: opposite sides are equal.', 'Add all four: 6 + 2 + 6 + 2 = 16.', 'Show a shortcut: double 6 + 2.'],
        talk: ['How many sides did Noura add?', 'Why do we only need two labels on a rectangle?'],
        listen: 'Listen for "opposite sides are equal". Students who say 8 added only the labelled sides.' },
      'gp-sides': { title: 'The hidden sides', skill: 'ge-perimeter',
        demo: { skin: 'blocks', t: 2, o: 4, readout: 'live' },
        launch: 'Draw an L-shaped courtyard with two sides unlabelled. Ask: "How many sides does the fence have?"',
        steps: ['Count the sides together: 6.', 'Find each missing side from the sides across from it.', 'Add all 6 and compare with the sum of only the labelled sides.'],
        talk: ['Which labels tell us the missing side?', 'Why is the total too small if we skip the unlabelled sides?'],
        listen: 'Listen for students naming every side. Students whose total is too small left out the unlabelled sides.' },
      'gp-same': { title: 'Same fence, different garden', skill: 'ge-perimeter',
        demo: { skin: 'blocks', t: 1, o: 2, readout: 'live' },
        launch: 'Give pairs a 12-unit loop of string on squared paper. Ask: "Will every garden we make have the same area?"',
        steps: ['Make a 5 by 1 garden: 5 squares.', 'Make a 3 by 3 garden with the same string: 9 squares.', 'Find another shape. Which holds the most plants?'],
        talk: ['Why can the same fence hold different areas?', 'Which shape gives the most space?'],
        listen: 'Listen for "the same fence can make different areas". Students who expect the same area link the two measures.' }
    },
    fb: {
      right: [S('Yes! ~ That\'s it.'), S('You got it!'), S('Well done!')],
      tryAgain: S('Not quite. ~ Have another try.'), onePlace: S('Try one step at a time.'),
      reveal: S('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: S('Not this time. ~ Here is the answer. ~ Next, ~ let\'s look at it together.'),
      showMe: S('Here is one way. ~ Take a look.'),
      slip: S('That looks like a small slip. ~ Here is the answer. ~ Let\'s try another one.'),
      reversed: S('Check the digits.'), packOnes: S('Check the ones.'), packTens: S('Check the tens.'), checkH: S('Check the hundreds.'), checkT: S('Check the tens.'), checkO: S('Check the ones.'), zeroTens: S('The tens digit is zero.'), zeroOnes: S('The ones digit is zero.'),
      dialHint: S('Not quite. ~ Add every side, ~ all the way around.'),
      solveHint: S('Not quite. ~ Add every side.'),
      'hint_two-sides': S('A rectangle has four sides. ~ Add them all.'),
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
        { kind: 'choose', predict: true, fig: { html: '<div class="pv-shop"><div><span class="pv-ico">🌱</span><b>5 m by 1 m</b>long and thin</div><div><span class="pv-ico">🌿</span><b>3 m by 3 m</b>a square</div></div>' },
          say: Q('Faisal has 12 m of fence for a school garden. ~ It can be long and thin, ~ or a square. ~ Which holds more plants?'), choices: ['Long and thin', 'The square', 'The same'], after: Q('Let\'s build both and see.') },
        { kind: 'talk', fig: { html: row([[covered(rectPts(0, 0, 5, 1), { u: 30 }), 'fence ' + perimOf(rectPts(0, 0, 5, 1)) + M], [covered(rectPts(0, 0, 3, 3), { u: 30 }), 'fence ' + perimOf(rectPts(0, 0, 3, 3)) + M]]) },
          say: Q('Both use ' + perimOf(rectPts(0, 0, 3, 3)) + ' m of fence. ~ The long garden covers ' + 5 * 1 + ' squares. ~ The square covers ' + 3 * 3 + '. ~ Same fence, ~ different area!') }
      ] },
      { key: 'explore', screens: [
        { kind: 'tool', tool: 'geoboard', cfg: Object.assign({ readout: 'live', showLengths: 'show' }, GB), goal: function (st) { return !!st && st.closed === true && st.perimeter === 10; }, example: { pts: rectPts(0, 0, 3, 2) },
          say: Q('Tap pegs to stretch a band around a garden. ~ Make a fence 10 m long.'), goalSay: Q('Your fence is 10 m long. ~ That is the perimeter: ~ the distance around.') }
      ] },
      { key: 'discover', screens: [
        { kind: 'talk', fig: { html: '<div class="pv-shop"><div><b>perimeter</b><span lang="ar" dir="rtl">محيط</span>distance around</div><div><b>side</b><span lang="ar" dir="rtl">ضلع</span>one straight edge</div></div>' + polyFig(HOUSE, [4, 4, 3, 6, 3].map(function (v) { return v + M; }), 30) },
          say: Q('Perimeter is the distance around a shape. ~ Add all the sides: ~ 4 + 4 + 3 + 6 + 3 = ' + sum([4, 4, 3, 6, 3]) + ' m.') },
        { kind: 'choose', predict: true, fig: { html: box(covered(rectPts(0, 0, 4, 3), { u: 36 })) }, say: Q('Omar counts the squares along the edge of this plot: ~ ' + edgeCount(rectPts(0, 0, 4, 3)) + '. ~ Is the fence ' + edgeCount(rectPts(0, 0, 4, 3)) + ' m long?'), choices: ['Yes', 'No'], after: Q('Let\'s count sides, not squares.') },
        { kind: 'talk', fig: { html: box(covered(rectPts(0, 0, 4, 3), { u: 36, hl: [[0, 0, 1, 0], [0, 0, 0, 1]], cells: cellsOf(rectPts(0, 0, 4, 3)).map(function (c) { return [c[0], c[1], c[0] === 0 && c[1] === 0 ? 'r' : 'a']; }) })) },
          say: Q('Count the sides of the squares. ~ A corner square has 2 sides on the edge. ~ 4 + 3 + 4 + 3 = ' + perimOf(rectPts(0, 0, 4, 3)) + ' m.') },
        { kind: 'choose', ev: 'visual', claim: 'compare', fig: { html: row([[covered(rectPts(0, 0, 4, 2), { u: 28 }), 'fence 12 m'], [covered(rectPts(0, 0, 3, 3), { u: 28 }), 'fence 12 m']]) },
          say: Q('Always, sometimes, or never? ~ Rectangles with the same perimeter have the same area.'), choices: ['Always', 'Sometimes', 'Never'], ans: 1,
          hint: Q('Count the squares in each garden.'), right: Q('Sometimes! ~ These both have a 12 m fence, ~ but one covers ' + 4 * 2 + ' squares and one covers ' + 3 * 3 + '.'),
          note: 'Rectangles with the same perimeter can have [different|only the same] areas.' },
        { kind: 'tool', tool: 'geoboard', cfg: Object.assign({ given: rectPts(0, 0, 5, 1), readout: 'live', showLengths: 'show' }, GB), goal: function (st) { return !!st && st.closed === true && st.perimeter === 12 && st.area !== 5 && st.diagonals === 0; }, example: { pts: rectPts(0, 0, 3, 3) },
          say: Q('The dashed garden has a 12 m fence. ~ Make a garden with the same fence ~ but a different area.'), goalSay: Q('The same 12 m fence, ~ a different area!') }
      ] },
      { key: 'notes', ev: 'visual', screens: [
        Object.assign(scr(rectDial(7, 3, 'Only two sides have numbers. ~ What is the perimeter of this rug?')), { done: Q('7 + 3 + 7 + 3 = ' + 2 * (7 + 3) + ' m.'), note: 'Opposite sides of a rectangle are [equal|different|missing].' }),
        Object.assign(scr(rectiQ(SH.r1, LSHOW, 'courtyard')), { done: Q('Add all 6 sides: ~ ' + perimOf(SH.r1) + ' m.'), note: 'Before adding, find the [unlabelled|longest|shortest] sides.' }),
        Object.assign(scr(unkPoly(QUAD, [5, 3, 5, 4], 3, 'garden')), { done: Q(sum([5, 3, 5, 4]) + ' − 5 − 3 − 5 = 4 m.'), note: 'To find a missing side, subtract the known sides from the [perimeter|area|longest side].' }),
        { kind: 'choose', claim: 'apply', fig: { html: '<div class="pv-shop"><div><span class="pv-ico">🚧</span>a fence around a garden</div></div>' }, say: Q('A fence around a garden measures ~'), choices: ['the perimeter', 'the area'], ans: 0,
          hint: Q('Does a fence cover the garden, ~ or go around it?'), right: Q('Yes! ~ A fence goes around: ~ perimeter.'), note: 'A fence or a border measures [perimeter|area].' },
        { kind: 'mynotes', ev: null, say: S('Now write your notes. ~ Tap the missing word in each one.') }
      ] },
      { key: 'guided', groups: ['around', 'recti', 'mistake', 'compare'], bank: [
        Object.assign(gridQ(SH.g1, 'plot'), { ev: 'guided', done: Q(perimOf(SH.g1) + ' m around.') }),
        Object.assign(polyQ(HEX, [3, 3, 3, 3, 3, 3], 'pond'), { ev: 'guided', done: Q('6 sides of 3 m: ~ ' + 6 * 3 + ' m.') }),
        { group: 'recti', dim: 'procedure', claim: 'recti', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: shapeFig(SH.r2, [0, 3, 4, 5], 2) }, say: Q('Yousef needs the side with the question mark. ~ How long is it?'), choices: [(8 - 4) + M, 8 + M, (8 + 4) + M], ans: 0, hint: Q('The bottom is 8 m. ~ The top is 4 m.'), right: Q('Yes! ~ 8 − 4 = ' + (8 - 4) + '.') },
          Object.assign(rectiQ(SH.r2, [0, 2, 3, 4, 5], 'garden'), { ev: 'guided', say: Q('One side is still missing. ~ What is the perimeter?'), done: Q(perimOf(SH.r2) + ' m around.') })
        ] },
        { group: 'mistake', dim: 'concept', claim: 'rect', kind: 'choose', ev: 'guided', fig: { html: rectFig(6, 4) }, data: { n: 2 * (6 + 4), wrongN: 6 + 4 },
          say: Q('Noura says this rectangle has a perimeter of ' + (6 + 4) + ' m. ~~ Is she right?'), choices: ['No: add all four sides, ' + 2 * (6 + 4) + M, 'Yes, ' + (6 + 4) + M, 'No: it is ' + 6 * 4 + M], ans: 0,
          hint: Q('How many sides does a rectangle have?'), right: Q('Right! ~ 6 + 4 + 6 + 4 = ' + 2 * (6 + 4) + '.') },
        { group: 'mistake', dim: 'concept', claim: 'compare', kind: 'choose', ev: 'guided', fig: { html: row([[covered(rectPts(0, 0, 6, 2), { u: 24 }), 'fence 16 m'], [covered(rectPts(0, 0, 4, 4), { u: 24 }), 'fence 16 m']]) },
          say: Q('Daniel says these gardens have the same area, ~ because both fences are 16 m. ~~ Is he right?'), choices: ['No: ' + 6 * 2 + ' squares and ' + 4 * 4 + ' squares', 'Yes, same fence', 'No: they have different fences'], ans: 0,
          hint: Q('Count the squares in each.'), right: Q('Right! ~ Same fence, ~ different area.') },
        Object.assign(geoSame([4, 1], 'area', 'This garden covers 4 squares. ~ Make a garden with the same area ~ but a different fence.', rectPts(0, 0, 2, 2)), { ev: 'guided' })
      ] },
      { key: 'own', ev: 'independent', adaptive: true, groups: ['rect', 'around', 'recti', 'unknown', 'compare'], bank: [
        rectQ(6, 2, 'garden', 0), rectQ(7, 4, 'classroom carpet', 1), rectQ(5, 3, 'majlis rug', 2), rectQ(8, 3, 'date-farm plot', 1), rectQ(9, 2, 'poster', 0),
        Object.assign(rectQ(5, 2, 'rug', 2), { support: true, fig: { html: rectFig(5, 2, { all: true }) }, say: Q('Let\'s label every side. ~ Opposite sides are equal. ~ How long is the fence around the rug?') }),
        { group: 'rect', dim: 'procedure', support: true, micro: true, microFor: ['two-sides', 'count-error'], screens: [
          { kind: 'talk', fig: { html: rectFig(6, 2, { all: true }) }, say: Q('A rectangle has 4 sides. ~ Opposite sides are equal. ~ 6 + 2 + 6 + 2 = ' + 2 * (6 + 2) + ' m.') },
          scr(rectDial(7, 3, 'Label the other two sides in your head. ~ What is the perimeter?'))
        ] },
        { group: 'rect', dim: 'concept', support: true, micro: true, microFor: ['area-perimeter'], screens: [
          { kind: 'talk', fig: { html: box(covered(rectPts(0, 0, 5, 2), { u: 34 })) }, say: Q('Perimeter goes around the edge: ~ ' + 2 * (5 + 2) + ' m. ~ Area is the squares inside: ~ ' + 5 * 2 + ' square metres. ~ A fence goes around.') },
          { kind: 'choose', fig: { html: rectFig(6, 3) }, say: Q('How long is a fence around this 6 m by 3 m garden?'), choices: [2 * (6 + 3) + M, (6 + 3) + M, 6 * 3 + ' square m'].slice(0, 2), ans: 0, right: Q('Yes! ~ All the way around.') }
        ] },
        gridQ(SH.g2, 'garden'), gridQ(SH.g3, 'courtyard'), gridQ(SH.g4, 'rug'), polyQ(TRI, [5, 5, 6], 'sail'), polyQ(HOUSE, [4, 4, 3, 6, 3], 'sign'),
        Object.assign(gridQ(SH.g5, 'mat'), { support: true, fig: { html: box(covered(SH.g5, { hl: SH.g5.map(function (q, i) { var r = SH.g5[(i + 1) % SH.g5.length]; return i === 0 ? [q[0], q[1], r[0], r[1]] : null; }).filter(Boolean) })) }, say: Q('Let\'s go around together. ~ Start at the red side ~ and count each side of a square. ~ How many metres around?') }),
        { group: 'around', dim: 'procedure', support: true, micro: true, microFor: ['corner-twice', 'area-perimeter'], screens: [
          { kind: 'talk', fig: { html: box(covered(rectPts(0, 0, 4, 3), { u: 36, hl: [[0, 0, 1, 0], [0, 0, 0, 1]], cells: cellsOf(rectPts(0, 0, 4, 3)).map(function (c) { return [c[0], c[1], c[0] === 0 && c[1] === 0 ? 'r' : 'a']; }) })) }, say: Q('Count sides, not squares. ~ This corner square has 2 sides on the edge. ~ Count each side once.') },
          scr(gridQ(rectPts(0, 0, 5, 4), 'mat'))
        ] },
        { group: 'around', dim: 'procedure', support: true, micro: true, microFor: ['missing-sides'], screens: [
          { kind: 'talk', fig: { html: polyFig(TRI, ['5 m', '5 m', '6 m'], 34) }, say: Q('Touch each side as you add it. ~ 5 + 5 + 6 = ' + sum([5, 5, 6]) + ' m. ~ Every side counts.') },
          scr(polyQ(QUAD, [5, 3, 5, 4], 'garden'))
        ] },
        rectiQ(SH.r3, USHOW, 'courtyard'), rectiQ(SH.r4, LSHOW, 'garden'), rectiQ(SH.r5, USHOW, 'stage'), rectiQ(SH.r6, LSHOW, 'playground'),
        Object.assign(rectiQ(SH.r1, [0, 1, 2, 3, 4, 5], 'courtyard'), { support: true, say: Q('Every side has a number here. ~ Add all 6 sides. ~ What is the perimeter?') }),
        { group: 'recti', dim: 'procedure', support: true, micro: true, microFor: ['missing-sides', 'count-error'], screens: [
          { kind: 'talk', fig: { html: shapeFig(SH.r1, LSHOW, 1) }, say: Q('This shape has 6 sides, ~ but only 4 numbers. ~ The right side is ' + (5 - 3) + ' m: ~ 5 − 3. ~ Find every side, ~ then add them all.') },
          scr(rectiQ(SH.r4, LSHOW, 'garden'))
        ] },
        unkRect(20, 4, 'garden'), unkRect(18, 3, 'pool'), unkRect(24, 5, 'courtyard'), unkPoly(TRI, [6, 6, 5], 2, 'sail'), unkPoly(HOUSE, [4, 4, 5, 8, 5], 3, 'sign'),
        Object.assign(unkRect(14, 2, 'rug'), { support: true, fig: { html: rectFig(5, 2, { qw: true, all: false, text: 'Perimeter 14' + M }) }, say: Q('Let\'s take away the two short sides: ~ 14 − 2 − 2 = 10. ~ The two long sides share 10. ~ How long is each?') }),
        { group: 'unknown', dim: 'procedure', support: true, micro: true, microFor: ['two-sides', 'missing-sides', 'count-error'], screens: [
          { kind: 'talk', fig: { html: rectFig(6, 4, { all: true }) }, say: Q('A rectangle has two long sides and two short sides. ~ Perimeter 20, ~ width 4. ~ 20 − 4 − 4 = 12. ~ Half of 12 is 6.') },
          scr(unkRect(16, 3, 'garden'))
        ] },
        cmpQ([5, 1], [3, 3], 'area', 'Both gardens have a 12 m fence. ~ Which has more space for plants?'),
        cmpQ([6, 1], [4, 3], 'area', 'Both rugs have a 14 m edge. ~ Which covers more floor?'),
        cmpQ([4, 4], [8, 2], 'perimeter', 'Both gardens cover 16 squares. ~ Which needs more fence?'),
        geoSame([5, 1], 'perimeter', 'The dashed garden has a 12 m fence. ~ Make a garden with the same fence ~ but a different area.', rectPts(0, 0, 4, 2)),
        geoSame([6, 1], 'area', 'The dashed garden covers 6 squares. ~ Make a garden with the same area ~ but a different fence.', rectPts(0, 0, 3, 2)),
        Object.assign(geoSame([4, 2], 'perimeter', 'Let\'s try it together. ~ Watch the fence and the area. ~ Keep a 12 m fence, ~ but change the area.', rectPts(0, 0, 3, 3)), { support: true, cfg: Object.assign({ given: rectPts(0, 0, 4, 2), readout: 'live', showLengths: 'show' }, GB) }),
        { group: 'compare', dim: 'concept', support: true, micro: true, microFor: ['same-perim-area'], screens: [
          { kind: 'talk', fig: { html: row([[covered(rectPts(0, 0, 5, 1), { u: 26 }), '5 squares'], [covered(rectPts(0, 0, 3, 3), { u: 26 }), '9 squares']]) }, say: Q('Both have a 12 m fence. ~ The long one covers 5 squares. ~ The square covers 9. ~ The same fence can hold different areas.') },
          { kind: 'choose', say: Q('Two gardens both have a 20 m fence. ~ Must they have the same area?'), choices: ['No, not always', 'Yes, always'], ans: 0, right: Q('Yes! ~ Same fence, ~ maybe different area.') }
        ] }
      ] },
      { key: 'transfer', ev: 'transfer', groups: ['which', 'design'], bank: [
        { group: 'which', claim: 'apply', kind: 'choose', fig: { html: '<div class="pv-shop"><div><span class="pv-ico">🎀</span>ribbon</div><div><span class="pv-ico">🎨</span>paint</div><div><span class="pv-ico">🌱</span>grass seed</div></div>' },
          say: Q('A museum in London is decorating. ~ Which job needs the perimeter?'), choices: ['Ribbon around a poster', 'Paint for a wall', 'Grass seed for a lawn'], ans: 0, detect: function (i) { return i ? ['area-perimeter'] : []; } },
        { group: 'which', claim: 'apply', kind: 'choose', fig: { html: '<div class="pv-shop"><div><span class="pv-ico">🟫</span>carpet</div><div><span class="pv-ico">🚧</span>fence</div><div><span class="pv-ico">💡</span>lights</div></div>' },
          say: Q('A family in Seoul is fixing up a flat. ~ Which job needs the area?'), choices: ['Carpet for a room', 'A fence around the yard', 'Lights around a window'], ans: 0, detect: function (i) { return i ? ['area-perimeter'] : []; } },
        { group: 'design', claim: 'apply', kind: 'tool', tool: 'geoboard', cfg: Object.assign({ readout: 'toggle', showLengths: 'toggle' }, GB),
          check: function (st) { return !!st && st.closed === true && st.diagonals === 0 && st.perimeter === 16 && st.area === 16; }, example: { pts: rectPts(0, 0, 4, 4) },
          diag: function (st) { if (!st.closed) return Q('Tap the first peg again to close the band.'); if (st.perimeter !== 16) return Q('Use exactly 16 m of fence.'); return Q('16 m of fence. ~ Can you hold more space?'); },
          detect: function (st) { return st && st.closed && st.perimeter === 16 ? ['same-perim-area'] : ['count-error']; },
          say: Q('A farmer in Kenya has 16 m of fence for goats. ~ Make the pen with the most space.'), done: Q('A 4 m by 4 m square: ~ ' + 4 * 4 + ' squares of space.') },
        { group: 'design', claim: 'apply', kind: 'tool', tool: 'geoboard', cfg: Object.assign({ readout: 'toggle', showLengths: 'toggle' }, GB),
          check: function (st) { return !!st && st.closed === true && st.diagonals === 0 && st.area === 6 && st.perimeter === 14; }, example: { pts: rectPts(0, 0, 6, 1) },
          diag: function (st) { if (!st.closed) return Q('Tap the first peg again to close the band.'); if (st.area !== 6) return Q('The stage must cover 6 squares.'); return Q('6 squares. ~ Can the edge be longer?'); },
          detect: function (st) { return st && st.closed && st.area === 6 ? ['same-perim-area'] : ['count-error']; },
          say: Q('A theatre in Mumbai wants a stage of 6 squares ~ with the longest edge for lights. ~ Make it.'), done: Q('6 m by 1 m: ~ ' + 2 * (6 + 1) + ' m of edge for lights.') }
      ] }
    ]
  });
})();
