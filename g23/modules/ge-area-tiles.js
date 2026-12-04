/* Module: Area: how many squares cover it? (ge-area-tiles, Grade 2–3, 3.MD.5, 3.MD.6, 2.G.2). Area as the number of
   unit squares that cover a shape with no gaps and no overlaps; measuring in square centimetres, square metres, square
   inches and square feet; shapes with the same area; splitting a rectangle into rows and columns of equal squares; and
   making shapes with a given area. Tools: the C1 array builder in area and grid mode (g23/arrays.js) and the C10
   geoboard with a grid (g23/shapes.js) for shapes that are not rectangles. Pictures are drawn here as SVG strings.
   The detective separates: counting the edge instead of the squares inside (area and perimeter mixed up), counting
   tiles that leave gaps or overlap, adding the rows and columns instead of counting every square, and comparing counts
   of different-size squares.
   Contexts: a majlis rug, a classroom carpet, school courtyard tiles and a date-farm plot in Riyadh; a quilt in
   Nairobi and a flower bed in a park in Madrid. Every area is computed twice: from the shape's corners (the shoelace
   rule) for the key, and by counting the squares inside it for data.value, which g23/tools/validate.js compares. */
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
  // a shape covered with its unit squares
  function covered(p, o) { var b = bbox(p); return F(Object.assign({ w: b.w, h: b.h, cells: cellsOf(p), poly: p }, o || {})); }
  // tilings of a w × h mat: right (edge to edge), gaps (some squares missing), overlap (extra tiles on top)
  function tiling(w, h, how, u) {
    var t = [], miss = how === 'gaps' ? [[1, 0], [w - 1, 1], [0, h - 1]] : [];
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) if (!miss.some(function (m) { return m[0] === x && m[1] === y; })) t.push([x, y, 1, 1, 'a']);
    if (how === 'overlap') { t.push([0.5, 0.5, 1, 1, 'b']); t.push([w - 1.6, 0.4, 1, 1, 'b']); t.push([1.4, h - 1.5, 1, 1, 'b']); }
    return F({ w: w, h: h, u: u || 26, poly: rectPts(0, 0, w, h), mat: 'm', tiles: t, alt: how === 'gaps' ? 'Tiles with gaps between them' : how === 'overlap' ? 'Tiles that overlap' : 'Tiles that fit edge to edge' });
  }
  function tileCount(w, h, how) { return w * h + (how === 'gaps' ? -3 : how === 'overlap' ? 3 : 0); }
  // a mat covered with big squares (2 by 2 units each) or small squares
  function bigSquares(w, h, u) { var t = []; for (var y = 0; y < h; y += 2) for (var x = 0; x < w; x += 2) t.push([x, y, 2, 2, 'b']); return F({ w: w, h: h, u: u || 22, poly: rectPts(0, 0, w, h), tiles: t, alt: 'A mat covered with big squares' }); }
  function smallSquares(w, h, u) { return F({ w: w, h: h, u: u || 22, poly: rectPts(0, 0, w, h), cells: cellsOf(rectPts(0, 0, w, h)), alt: 'A mat covered with small squares' }); }

  /* ---------- the shapes used for counting ---------- */
  var SH = {
    r43: rectPts(0, 0, 4, 3), r53: rectPts(0, 0, 5, 3), r54: rectPts(0, 0, 5, 4), r63: rectPts(0, 0, 6, 3), r73: rectPts(0, 0, 7, 3), r64: rectPts(0, 0, 6, 4),
    L1: [[0, 0], [2, 0], [2, 2], [6, 2], [6, 4], [0, 4]], L2: [[0, 0], [3, 0], [3, 3], [6, 3], [6, 5], [0, 5]],
    T1: [[0, 0], [6, 0], [6, 2], [4, 2], [4, 4], [2, 4], [2, 2], [0, 2]], U1: [[0, 0], [2, 0], [2, 2], [5, 2], [5, 0], [7, 0], [7, 4], [0, 4]],
    P1: [[0, 0], [4, 0], [4, 1], [6, 1], [6, 4], [1, 4], [1, 3], [0, 3]], r74: rectPts(0, 0, 7, 4)
  };

  /* ---------- question builders: every key computed from the shape ---------- */
  function detectCount(p) {
    var A = shoelace(p), P = perimOf(p), E = edgeCount(p), b = bbox(p), rect = p.length === 4 ? b.w + b.h : null;
    if (A === P || A === E || P === E) throw new Error('ge-area-tiles: area, perimeter and edge count must differ for ' + JSON.stringify(p));
    return function (v) { if (v === P || v === E) return ['area-perimeter']; if (rect && (v === rect || v === rect - 1)) return ['adds-sides']; if (Math.abs(v - A) === 1) return ['slip']; return ['count-error']; };
  }
  function countQ(p, name, extra) {
    var A = shoelace(p);
    return Object.assign({ group: 'count', dim: 'procedure', claim: 'unit-squares', kind: 'dial', ans: A, data: { value: cellsOf(p).length }, dial: { places: ['t', 'o'] },
      fig: { html: box(covered(p)) }, say: Q('How many squares cover the ' + name + '? ~ That is its area.'), detect: detectCount(p) }, extra || {});
  }
  // gaps and overlaps: the right tiling first, then the gappy one, then the overlapping one (rotated; the order stays cyclic)
  function coverPick(w, h, k, say) {
    var kinds = rot(['right', 'gaps', 'overlap'], k), L = ['A', 'B', 'C'];
    return { group: 'cover', dim: 'concept', claim: 'cover', kind: 'choose', fig: { html: row(kinds.map(function (t, i) { return [tiling(w, h, t, w > 4 ? 24 : 28), L[i]]; })) },
      say: Q(say), choices: L.slice(), ans: kinds.indexOf('right'), detect: function (i) { return kinds[i] === 'right' ? [] : ['gaps-overlaps']; } };
  }
  function coverCount(w, h, how, k, name) {
    var n = tileCount(w, h, how), base = how === 'gaps' ? ['More than ' + n + ' squares', 'Exactly ' + n + ' squares', 'Less than ' + n + ' squares'] : ['Less than ' + n + ' squares', 'Exactly ' + n + ' squares', 'More than ' + n + ' squares'];
    var ch = rot(base, k);
    return { group: 'cover', dim: 'concept', claim: 'cover', kind: 'choose', fig: { html: box(tiling(w, h, how, 30)) },
      say: how === 'gaps' ? Q(name + ' tiled the courtyard but left gaps. ~ He counted ' + n + ' tiles. ~ What is the area?') : Q(name + '\'s tiles overlap. ~ She counted ' + n + ' tiles. ~ What is the area?'),
      choices: ch, ans: ch.indexOf(base[0]), detect: function (i) { return ch[i] === base[1] ? ['gaps-overlaps'] : ['count-error']; } };
  }
  // partition: the first row and column are drawn; how many equal squares in all?
  function partQ(R, C, name, extra) {
    var cells = []; for (var x = 0; x < C; x++) cells.push([x, 0]); for (var y = 1; y < R; y++) cells.push([0, y]);
    return Object.assign({ group: 'partition', dim: 'concept', claim: 'partition', kind: 'dial', ans: R * C, data: { calc: [R, '×', C] }, dial: { places: ['t', 'o'] },
      fig: { html: box(F({ w: C, h: R, poly: rectPts(0, 0, C, R), cells: cells, mat: 'm' })) }, say: Q('The ' + name + ' is split into equal squares. ~ The first row and column are drawn. ~ How many squares in all?'),
      detect: function (v) { if (v === R + C - 1 || v === R + C) return ['adds-sides']; if (v === 2 * (R + C)) return ['area-perimeter']; if (Math.abs(v - R * C) === 1 || Math.abs(v - R * C) === R || Math.abs(v - R * C) === C) return ['slip']; return ['count-error']; } }, extra || {});
  }
  function arrIs(R, C) { return function (st) { if (!st || st.rows === undefined) return false; return st.rows === R && st.cols === C; }; }
  function scr(o) { delete o.group; delete o.support; return o; } // a builder's question used as one screen of a lesson
  function partTool(R, C, name, support) {
    return { group: 'partition', dim: 'concept', claim: 'partition', kind: 'tool', tool: 'array', support: !!support, cfg: { mode: 'grid', rows: 1, cols: 1, maxRows: 6, maxCols: 8, readout: support ? 'live' : 'toggle' },
      check: arrIs(R, C), example: { rows: R, cols: C }, data: { calc: [R, '×', C] },
      diag: function (st) { return st.rows === C && st.cols === R ? Q('Rows go across. ~ Columns go down. ~ Swap them.') : Q('Count the rows going across, ~ then the columns going down.'); },
      detect: function (st) { return st && st.rows === C && st.cols === R ? ['slip'] : ['count-error']; },
      say: support ? Q('Let\'s do it together. ~ Make ' + R + ' rows going across, ~ then ' + C + ' columns going down.') : Q('Split the ' + name + ' into ' + R + ' rows and ' + C + ' columns of equal squares.'),
      done: Q(R + ' rows of ' + C + ': ~ ' + R * C + ' equal squares.') };
  }
  function unitQ(say, base, tags, k, fig, extra) {
    var ch = rot(base, k);
    return Object.assign({ group: 'units', dim: 'concept', claim: 'units', kind: 'choose', say: Q(say), choices: ch, ans: ch.indexOf(base[0]), fig: fig ? { html: fig } : null,
      detect: function (i) { var j = base.indexOf(ch[i]); return j > 0 ? [tags[j - 1]] : []; } }, extra || {});
  }
  // build: a rectangle with a given area (array, area mode) or any shape (geoboard)
  function buildArr(n, rows, say, support) {
    return { group: 'build', dim: 'flexible', claim: 'build', kind: 'tool', tool: 'array', support: !!support, cfg: { mode: 'area', unit: 'm', rows: 1, cols: 1, maxRows: 6, maxCols: 8, readout: support ? 'live' : 'toggle' },
      check: function (st) { return !!st && st.total === n && st.rows > 0 && (!rows || st.rows === rows); }, example: { rows: rows || 2, cols: n / (rows || 2) }, data: { value: n },
      diag: function (st) { return 2 * (st.rows + st.cols) === n ? Q('That shape has ' + n + ' squares around its edge, ~ not inside it. ~ Count the squares inside.') : Q('Count the squares inside. ~ You need ' + n + '.'); },
      detect: function (st) { if (!st || st.rows === undefined) return ['count-error']; if (2 * (st.rows + st.cols) === n) return ['area-perimeter']; if (st.rows + st.cols === n) return ['adds-sides']; return ['count-error']; },
      say: Q(say), done: Q('Area = ' + n + ' square metres.') };
  }
  function buildGeo(n, say, notRect, example, group, extra) {
    return Object.assign({ group: group || 'build', dim: 'flexible', claim: group === 'design' ? 'apply' : 'build', kind: 'tool', tool: 'geoboard', cfg: { size: [6, 5], grid: true, readout: 'toggle', showLengths: 'hide' },
      check: function (st) { return !!st && st.closed === true && st.area === n && st.diagonals === 0 && (!notRect || (st.kind !== 'rectangle' && st.kind !== 'square')); }, example: { pts: example },
      diag: function (st) { if (!st.closed) return Q('Tap the first peg again to close the band.'); if (st.diagonals) return Q('Use straight sides along the grid, ~ so the squares stay whole.'); if (notRect && (st.kind === 'rectangle' || st.kind === 'square')) return Q('That is a rectangle. ~ Try an L shape.'); return Q('Count the squares inside the band. ~ You need ' + n + '.'); },
      detect: function (st) { if (!st || !st.closed || st.area == null) return ['count-error']; if (st.perimeter === n) return ['area-perimeter']; return ['count-error']; },
      say: Q(say), done: Q(n + ' squares inside. ~ Area = ' + n + ' square units.') }, extra || {});
  }

  G23.module({
    id: 'ge-area-tiles', title: 'Area: how many squares cover it?', grade: '2', strand: 'Geometry', icon: '🧩', retainGroups: ['cover', 'count', 'partition'],
    claims: {
      'unit-squares': 'Finds area by counting the unit squares that cover a shape',
      'cover': 'Knows a shape must be covered with no gaps and no overlaps to measure its area',
      'units': 'Names area in square units (square cm, square m, square inches, square feet) and sees that unit size matters',
      'partition': 'Splits a rectangle into rows and columns of equal squares and counts them all',
      'build': 'Makes rectangles and other shapes with a given area',
      'apply': 'Uses area to finish, compare and design in new situations'
    },
    misconceptions: {
      'area-perimeter': { label: 'Confuses area and perimeter: counts the edge instead of every square inside', foundational: true, warmup: 'gat-inside' },
      'gaps-overlaps': { label: 'Counts tiles even when they leave gaps or overlap', foundational: true, warmup: 'gat-cover' },
      'adds-sides': { label: 'Adds the rows and columns (or side lengths) instead of counting every square', warmup: 'gat-rows' },
      'unit-size': { label: 'Compares counts of different-size squares, or ignores the square unit', warmup: 'gat-units' },
      'count-error': { label: 'Counting errors, no clear pattern yet' }
    },
    probes: {
      'area-perimeter': { confirm: [1, 2],
        screen: { kind: 'choose', fig: { html: box(covered(SH.r43, { u: 30 })) }, say: Q('Quick question. ~ What does the area of this rug tell us?'), choices: ['How many squares cover it', 'How far it is around the edge', 'How many squares touch the edge'], ans: 0 } },
      'gaps-overlaps': { confirm: [0],
        screen: { kind: 'choose', fig: { html: box(tiling(4, 3, 'gaps', 30)) }, say: Q('Quick question. ~ Yousef covered this mat with ' + tileCount(4, 3, 'gaps') + ' tiles, ~ but left gaps. ~ Is the area ' + tileCount(4, 3, 'gaps') + ' squares?'), choices: ['Yes, he used ' + tileCount(4, 3, 'gaps') + ' tiles', 'No, the gaps need covering too'], ans: 1 } },
      // "8" adds the 3 rows and 5 columns; "16" goes around the edge (area and perimeter mixed up), a different explanation
      'adds-sides': { confirm: [1], alt: { 2: 'area-perimeter' },
        screen: { kind: 'choose', fig: { html: box(covered(SH.r53, { u: 30 })) }, say: Q('Quick question. ~ This tray has 3 rows of 5 squares. ~ How many squares?'), choices: ['15', '8', '16'], ans: 0 } },
      'unit-size': { confirm: [0],
        screen: { kind: 'choose', fig: { html: row([[bigSquares(4, 4, 20), 'A: 4 big squares'], [smallSquares(4, 2, 20), 'B: 8 small squares']]) }, say: Q('Quick question. ~ Mat A has 4 big squares. ~ Mat B has 8 small squares. ~ Which mat is bigger?'), choices: ['B, because 8 is more', 'A: its squares are bigger'], ans: 1 } }
    },
    warmups: {
      'gat-inside': { title: 'Inside or around?', skill: 'ge-area-tiles',
        demo: { skin: 'blocks', t: 1, o: 2, readout: 'live' },
        launch: 'Draw a 4 by 3 rug on squared paper. Say: "Omar counted the squares around the edge and got 10. He says the area is 10." Is he right?',
        steps: ['Pairs point to the squares Omar counted and the ones he missed.', 'Shade every square inside and count them together: 12.', 'Trace the edge with a finger: that is the distance around, a different measure.'],
        talk: ['Which squares did Omar leave out?', 'What would you count to find how far it is around the rug?'],
        listen: 'Listen for "every square inside". Students who count the edge are measuring the distance around, not the area.' },
      'gat-cover': { title: 'No gaps, no overlaps', skill: 'ge-area-tiles',
        demo: { skin: 'blocks', o: 9, readout: 'live' },
        launch: 'Lay 9 sticky notes on a desk with gaps between them. Ask: "Is the area of the desk 9 sticky notes?"',
        steps: ['Point to the gaps: that part of the desk is not counted.', 'Slide the notes edge to edge. Do we need more?', 'Now pile two notes on top of each other. Ask what goes wrong when tiles overlap.'],
        talk: ['Why do gaps make the area look smaller?', 'Why do overlaps make it look bigger?'],
        listen: 'Listen for "edge to edge, no gaps and no overlaps". Students who still say 9 are counting tiles, not covering.' },
      'gat-rows': { title: 'Rows and columns, every square', skill: 'ge-area-tiles',
        demo: { skin: 'blocks', t: 1, o: 5, readout: 'live' },
        launch: 'Draw a tray of 3 rows of 5 squares. Write: "Reem says 3 + 5 = 8 squares."',
        steps: ['Count the squares in the first row: 5.', 'Count on by fives, row by row: 5, 10, 15.', 'Show 8 squares beside the tray. Compare.'],
        talk: ['What does the 3 tell us? What does the 5 tell us?', 'How many squares would 4 rows of 5 be?'],
        listen: 'Listen for "rows of". Students who say 8 are adding the sides instead of counting the squares.' },
      'gat-units': { title: 'Big squares, small squares', skill: 'ge-area-tiles',
        demo: { skin: 'blocks', o: 4, readout: 'live' },
        launch: 'Cover one book with 4 big paper squares and an equal book with small squares. Ask: "Which book has the bigger cover?"',
        steps: ['Count the small squares: more of them, but each is smaller.', 'Agree that the covers are the same size.', 'Name the units: square centimetres for small things, square metres for floors.'],
        talk: ['Why can the same cover take 4 squares or 16 squares?', 'Which square unit would you use for the classroom floor?'],
        listen: 'Listen for students naming the square unit. Students who pick the bigger number are not looking at the size of the squares.' }
    },
    fb: {
      right: [S('Yes! ~ That\'s it.'), S('You got it!'), S('Well done!')],
      tryAgain: S('Not quite. ~ Have another try.'), onePlace: S('Try one step at a time.'),
      reveal: S('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: S('Not this time. ~ Here is the answer. ~ Next, ~ let\'s look at it together.'),
      showMe: S('Here is one way. ~ Take a look.'),
      slip: S('That looks like a small slip. ~ Here is the answer. ~ Let\'s try another one.'),
      reversed: S('Check the digits.'), packOnes: S('Check the ones.'), packTens: S('Check the tens.'), checkH: S('Check the hundreds.'), checkT: S('Check the tens.'), checkO: S('Check the ones.'), zeroTens: S('The tens digit is zero.'), zeroOnes: S('The ones digit is zero.'),
      dialHint: S('Not quite. ~ Count every square, ~ row by row.'),
      solveHint: S('Not quite. ~ Count every square inside.'),
      'hint_area-perimeter': S('Count the squares inside, ~ not just the edge.'),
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
        { kind: 'choose', predict: true, fig: { html: row([[F({ w: 6, h: 2, u: 26, poly: rectPts(0, 0, 6, 2), mat: 'b', alt: 'A long thin rug' }), 'Rug A'], [F({ w: 4, h: 3, u: 26, poly: rectPts(0, 0, 4, 3), mat: 'b', alt: 'A wider rug' }), 'Rug B']]) },
          say: Q('Two rugs for a majlis. ~ Which rug covers more floor?'), choices: ['Rug A', 'Rug B', 'The same'], after: Q('Let\'s cover them with squares and see.') },
        { kind: 'talk', fig: { html: row([[covered(rectPts(0, 0, 6, 2), { u: 26 }), 'Rug A'], [covered(rectPts(0, 0, 4, 3), { u: 26 }), 'Rug B']]) },
          say: Q('Both rugs are covered by ' + 6 * 2 + ' squares. ~ They look different, ~ but they cover the same amount of floor.') }
      ] },
      { key: 'explore', screens: [
        { kind: 'tool', tool: 'array', cfg: { mode: 'area', unit: 'm', rows: 2, cols: 2, maxRows: 6, maxCols: 8, readout: 'live' }, goal: function (st) { return !!st && st.total === 12; }, example: { rows: 3, cols: 4 },
          say: Q('Build a rug that is covered by 12 squares. ~ Try any shape of rectangle.'),
          goalSay: Q('12 squares! ~ The area is 12 square metres. ~ Other rectangles have 12 squares too.') }
      ] },
      { key: 'discover', screens: [
        { kind: 'talk', fig: { html: '<div class="pv-shop"><div><b>area</b><span lang="ar" dir="rtl">مساحة</span>squares that cover</div><div><b>square unit</b><span lang="ar" dir="rtl">وحدة مربعة</span>1 small square</div></div>' + box(covered(rectPts(0, 0, 3, 2), { u: 44 })) },
          say: Q('Area is how many squares cover a shape. ~ Each square is one square unit.') },
        { kind: 'choose', ev: 'visual', claim: 'cover', fig: { html: row([[tiling(4, 3, 'gaps', 28), 'A'], [tiling(4, 3, 'overlap', 28), 'B'], [tiling(4, 3, 'right', 28), 'C']]) },
          say: Q('Three children tiled the same mat. ~ Who measured the area fairly?'), choices: ['A', 'B', 'C'], ans: 2,
          hint: Q('Look for gaps, ~ and for tiles on top of other tiles.'), right: Q('Yes! ~ C fits edge to edge. ~ A has gaps, ~ and B has overlaps.'),
          note: 'To measure area, tiles must have [no gaps and no overlaps|some gaps|some overlaps].' },
        { kind: 'talk', fig: { html: shop([['✋', 'square cm', 'a fingertip'], ['🟫', 'square m', 'a big floor tile'], ['📏', 'square inch, square foot', 'used in the USA']]) },
          say: Q('We say area in square units. ~ Square centimetres for small things, ~ square metres for floors. ~ In America, ~ square inches and square feet.') },
        { kind: 'choose', ev: 'visual', claim: 'unit-squares', fig: { html: row([[covered(SH.L1, { u: 20 }), 'A'], [covered(rectPts(0, 0, 4, 4), { u: 20 }), 'B']]) },
          say: Q('Always, sometimes, or never? ~ Shapes that look different have different areas.'), choices: ['Always', 'Sometimes', 'Never'], ans: 1,
          hint: Q('Count the squares in A and in B.'), right: Q('Sometimes! ~ These two look different, ~ but both are ' + shoelace(SH.L1) + ' squares.'),
          note: 'Shapes that look different can have [the same|only different] area.' }
      ] },
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'tool', tool: 'array', claim: 'partition', cfg: { mode: 'grid', rows: 1, cols: 1, maxRows: 6, maxCols: 8, readout: 'live' }, check: arrIs(3, 4), example: { rows: 3, cols: 4 }, data: { calc: [3, '×', 4] },
          diag: function (st) { return st.rows === 4 && st.cols === 3 ? Q('Rows go across. ~ Columns go down. ~ Swap them.') : Q('Count the rows going across, ~ then the columns going down.'); },
          say: Q('Split the classroom carpet into 3 rows and 4 columns of equal squares.'), done: Q('3 rows of 4: ~ 12 equal squares.'),
          note: 'A row goes [across|down|around], and a column goes down.' },
        Object.assign(scr(countQ(SH.L1, 'L-shaped mat')), { say: Q('Count every square, ~ inside too. ~ What is the area of this mat?'), done: Q(shoelace(SH.L1) + ' squares! ~ The area is ' + shoelace(SH.L1) + ' square units.'),
          note: 'Area is the number of [unit squares|edges|corners] that cover a shape.' }),
        { kind: 'choose', claim: 'units', fig: { html: box(covered(rectPts(0, 0, 1, 1), { u: 60, texts: [[0.5, 1.6, '1 m on each side', 15]] })) }, say: Q('A square tile is 1 metre on each side. ~ What is its area?', 'A square tile is one meter on each side. ~ What is its area?'),
          choices: ['1 square metre', '1 metre', '4 metres'], ans: 0, hint: Q('Area is measured in squares.'), right: Q('Yes! ~ One square metre.', 'Yes! ~ One square meter.'),
          note: 'We measure area in [square units|metres|litres].' },
        { kind: 'mynotes', ev: null, say: S('Now write your notes. ~ Tap the missing word in each one.') }
      ] },
      { key: 'guided', groups: ['count', 'cover', 'mistake'], bank: [
        { group: 'count', dim: 'procedure', claim: 'unit-squares', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: box(F({ w: 5, h: 4, poly: rectPts(0, 0, 5, 4), mat: 'm', alt: 'An empty rectangle' })) }, say: Q('Noura wants the area of this plot. ~ What should she do first?'),
            choices: ['Cover it with squares, edge to edge', 'Walk around the edge', 'Measure one side'], ans: 0, hint: Q('Area is about covering.'), right: Q('Yes! ~ Cover it with squares, ~ no gaps, ~ no overlaps.') },
          Object.assign(countQ(SH.r54, 'plot'), { ev: 'guided', group: 'count', say: Q('Now count the squares, ~ row by row. ~ What is the area?'), done: Q(shoelace(SH.r54) + ' squares! ~ 4 rows of 5.') })
        ] },
        Object.assign(countQ(SH.T1, 'T-shaped rug'), { ev: 'guided', done: Q(shoelace(SH.T1) + ' squares cover the rug.') }),
        Object.assign(coverPick(4, 3, 1, 'Which tiling shows the area of the mat?'), { ev: 'guided', hint: Q('Find the tiles that fit edge to edge.'), right: Q('Yes! ~ No gaps, ~ no overlaps.') }),
        Object.assign(coverCount(5, 2, 'gaps', 0, 'Faisal'), { ev: 'guided', hint: Q('The gaps are part of the courtyard too.'), right: Q('Yes! ~ The gaps need tiles too, ~ so the area is more than ' + tileCount(5, 2, 'gaps') + '.') }),
        { group: 'mistake', dim: 'concept', claim: 'unit-squares', kind: 'choose', ev: 'guided', fig: { html: box(covered(SH.r43, { u: 30 })) }, data: { n: shoelace(SH.r43), wrongN: edgeCount(SH.r43) },
          say: Q('Omar counted the squares on the edge of this rug. ~ He says the area is ' + edgeCount(SH.r43) + '. ~~ Is he right?'), choices: ['Yes, it is ' + edgeCount(SH.r43), 'No: count the inside squares too, so ' + shoelace(SH.r43), 'No: it is ' + perimOf(SH.r43)], ans: 1,
          hint: Q('Are there squares in the middle?'), right: Q('Right! ~ Area counts every square, ~ inside too: ~ ' + shoelace(SH.r43) + '.') },
        { group: 'mistake', dim: 'concept', claim: 'units', kind: 'choose', ev: 'guided', fig: { html: row([[bigSquares(4, 4, 18), 'Lina: 4 big'], [smallSquares(4, 4, 18), 'Arjun: 16 small']]) },
          say: Q('Lina and Arjun covered the same mat. ~ Lina says it is 4. ~ Arjun says it is 16. ~~ Who is right?'), choices: ['Both: their squares are different sizes', 'Only Arjun', 'Only Lina'], ans: 0,
          hint: Q('Is it the same mat?'), right: Q('Both! ~ Bigger squares, ~ fewer of them. ~ Always say which square unit.') }
      ] },
      { key: 'own', ev: 'independent', adaptive: true, groups: ['cover', 'count', 'partition', 'units', 'build'], bank: [
        coverPick(4, 3, 0, 'Which tiling shows the area of the mat?'), coverPick(5, 2, 2, 'Which children measured the area fairly?'),
        coverCount(4, 3, 'gaps', 1, 'Daniel'), coverCount(4, 3, 'overlap', 2, 'Sofia'), coverCount(5, 3, 'overlap', 0, 'Reem'),
        { group: 'cover', dim: 'concept', claim: 'cover', support: true, kind: 'choose', fig: { html: row([[tiling(4, 2, 'gaps', 24), 'A'], [tiling(4, 2, 'right', 24), 'B']]) },
          say: Q('Let\'s look closely. ~ Find the gaps. ~ Which tiling covers the whole mat?'), choices: ['A', 'B'], ans: 1, detect: function (i) { return i === 0 ? ['gaps-overlaps'] : []; } },
        { group: 'cover', dim: 'concept', support: true, micro: true, microFor: ['gaps-overlaps'], screens: [
          { kind: 'talk', fig: { html: row([[tiling(4, 3, 'gaps', 20), 'gaps'], [tiling(4, 3, 'overlap', 20), 'overlaps']]) }, say: Q('Gaps leave floor that is not counted. ~ Overlaps count the same floor twice. ~ Tiles must fit edge to edge.') },
          { kind: 'choose', fig: { html: box(tiling(4, 3, 'gaps', 30)) }, say: Q('Amara counted ' + tileCount(4, 3, 'gaps') + ' tiles here. ~ Is the area ' + tileCount(4, 3, 'gaps') + ' squares?'), choices: ['No, more: the gaps need tiles', 'Yes, ' + tileCount(4, 3, 'gaps') + ' squares'], ans: 0, right: Q('Yes! ~ Fill the gaps: ~ ' + 4 * 3 + ' squares.') }
        ] },
        countQ(SH.r43, 'majlis rug'), countQ(SH.L2, 'L-shaped garden'), countQ(SH.U1, 'courtyard'), countQ(SH.P1, 'carpet'), countQ(SH.r74, 'mat'),
        Object.assign(countQ(SH.r53, 'tray'), { support: true, fig: { html: box(F({ w: 5, h: 3, cells: cellsOf(SH.r53).map(function (c) { return [c[0], c[1], c[1] % 2 ? 'b' : 'a']; }), poly: SH.r53 })) }, say: Q('Let\'s count row by row. ~ 5 in each row. ~ 5, 10, ~ and one more row. ~ What is the area?') }),
        { group: 'count', dim: 'procedure', support: true, micro: true, microFor: ['area-perimeter'], screens: [
          { kind: 'talk', fig: { html: box(F({ w: 5, h: 4, cells: cellsOf(SH.r54).map(function (c) { return [c[0], c[1], c[0] > 0 && c[0] < 4 && c[1] > 0 && c[1] < 3 ? 'b' : 'a']; }), poly: SH.r54 })) }, say: Q('Area counts every square: ~ the edge squares ~ and the inside squares too. ~ ' + edgeCount(SH.r54) + ' on the edge, ~ ' + (shoelace(SH.r54) - edgeCount(SH.r54)) + ' inside: ~ ' + shoelace(SH.r54) + '.') },
          Object.assign(scr(countQ(SH.r64, 'carpet')), { say: Q('Now you count. ~ Edge and inside. ~ What is the area?'), done: Q(shoelace(SH.r64) + ' squares! ~ Every square counts.') })
        ] },
        { group: 'count', dim: 'procedure', support: true, micro: true, microFor: ['adds-sides', 'count-error'], screens: [
          { kind: 'talk', fig: { html: box(F({ w: 5, h: 3, cells: cellsOf(SH.r53).map(function (c) { return [c[0], c[1], c[1] % 2 ? 'b' : 'a']; }), poly: SH.r53 })) }, say: Q('3 rows of 5 is not 3 + 5. ~ Count every square, ~ row by row: ~ 5, 10, 15.') },
          Object.assign(scr(countQ(SH.r73, 'tray')), { say: Q('3 rows of 7. ~ Count row by row. ~ What is the area?'), done: Q(shoelace(SH.r73) + '! ~ 7, 14, 21.') })
        ] },
        partQ(3, 5, 'courtyard'), partQ(4, 6, 'date-farm plot'), partQ(2, 7, 'garden bed'), partTool(2, 5, 'plot'), partTool(4, 3, 'carpet'),
        partTool(3, 4, 'carpet', true),
        { group: 'partition', dim: 'concept', support: true, micro: true, microFor: [], screens: [
          { kind: 'talk', fig: { html: box(covered(rectPts(0, 0, 4, 3), { u: 30 })) }, say: Q('Rows go across. ~ Columns go down. ~ 3 rows and 4 columns make 12 equal squares.') },
          partTool(2, 6, 'plot')
        ] },
        unitQ('Which unit fits the area of a classroom floor?', ['square metres', 'square centimetres', 'metres'], ['unit-size', 'area-perimeter'], 0),
        unitQ('Which unit fits the area of a stamp?', ['square centimetres', 'square metres', 'centimetres'], ['unit-size', 'area-perimeter'], 1),
        unitQ('Each square is 1 square foot. ~ What is the area of the rug?', [3 * 2 + ' square feet', 3 * 2 + ' feet', perimOf(rectPts(0, 0, 3, 2)) + ' feet'], ['unit-size', 'area-perimeter'], 2, box(covered(rectPts(0, 0, 3, 2), { u: 30 }))),
        unitQ('Mat A has 4 big squares. ~ Mat B has 6 small squares. ~ Which mat is bigger?', ['Mat A', 'Mat B', 'They are the same'], ['unit-size', 'count-error'], 1, row([[bigSquares(4, 4, 18), 'A'], [smallSquares(3, 2, 18), 'B']])),
        unitQ('Let\'s compare. ~ A square centimetre is tiny. ~ A square metre is big. ~ Which fits a school courtyard?', ['square metres', 'square centimetres'], ['unit-size'], 0, null, { support: true }),
        { group: 'units', dim: 'concept', support: true, micro: true, microFor: ['unit-size'], screens: [
          { kind: 'talk', fig: { html: row([[bigSquares(4, 4, 18), '4 big squares'], [smallSquares(4, 4, 18), '16 small squares']]) }, say: Q('The same mat: ~ 4 big squares, ~ or 16 small squares. ~ Bigger squares, ~ fewer of them. ~ Always say the square unit.') },
          { kind: 'choose', say: Q('Which unit fits the area of a book cover?'), choices: ['square centimetres', 'square metres'], ans: 0, right: Q('Yes! ~ A book is small, ~ so square centimetres.') }
        ] },
        buildArr(8, 0, 'Build a rug with an area of 8 square metres.'), buildArr(12, 3, 'Build a carpet with an area of 12 square metres. ~ Give it 3 rows.'),
        buildGeo(6, 'Make a shape with an area of 6 squares. ~ It does not have to be a rectangle.', false, [[0, 0], [2, 0], [2, 1], [4, 1], [4, 2], [0, 2]]),
        buildGeo(5, 'Make a shape with an area of 5 squares that is not a rectangle.', true, [[0, 0], [3, 0], [3, 1], [1, 1], [1, 3], [0, 3]]),
        buildArr(6, 0, 'Let\'s build it together. ~ Add rows and columns ~ until 6 squares cover the rug.', true),
        { group: 'build', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
          { kind: 'talk', fig: { html: row([[covered(rectPts(0, 0, 4, 2), { u: 22 }), '2 rows of 4'], [covered(rectPts(0, 0, 8, 1), { u: 22 }), '1 row of 8']]) }, say: Q('Both rugs are covered by 8 squares. ~ Different shapes, ~ the same area.') },
          buildArr(8, 2, 'Build a rug with an area of 8 square metres. ~ Give it 2 rows.')
        ] }
      ] },
      { key: 'transfer', ev: 'transfer', groups: ['finish', 'design'], bank: [
        (function () { var p = rectPts(0, 0, 5, 4), all = cellsOf(p), have = all.filter(function (c) { return c[1] < 2 || c[0] < 2; }), need = all.length - have.length;
          return { group: 'finish', claim: 'apply', kind: 'dial', ans: need, data: { value: all.filter(function (c) { return !(c[1] < 2 || c[0] < 2); }).length }, dial: { places: ['t', 'o'] }, fig: { html: box(F({ w: 5, h: 4, poly: p, mat: 'm', cells: have.map(function (c) { return [c[0], c[1], 'g']; }) })) },
            say: Q('A quilt in Nairobi needs square patches. ~ Some are sewn on. ~ How many more patches will cover the quilt?'), detect: function (v) { if (v === all.length) return ['gaps-overlaps']; if (v === have.length) return ['count-error']; if (v === perimOf(p)) return ['area-perimeter']; return Math.abs(v - need) === 1 ? ['slip'] : ['count-error']; } }; })(),
        (function () { var p = SH.L2, all = cellsOf(p), have = all.filter(function (c) { return c[1] >= 3 || c[0] === 0; }), need = all.length - have.length;
          return { group: 'finish', claim: 'apply', kind: 'dial', ans: need, data: { value: all.filter(function (c) { return c[1] < 3 && c[0] > 0; }).length }, dial: { places: ['t', 'o'] }, fig: { html: box(F({ w: 6, h: 5, poly: p, mat: 'm', cells: have.map(function (c) { return [c[0], c[1], 'g']; }), grid: false })) },
            say: Q('Workers in Madrid are tiling a corner of a park. ~ Some tiles are laid. ~ How many more tiles will cover it?'), detect: function (v) { if (v === all.length) return ['gaps-overlaps']; if (v === have.length) return ['count-error']; if (v === perimOf(p)) return ['area-perimeter']; return Math.abs(v - need) === 1 ? ['slip'] : ['count-error']; } }; })(),
        buildGeo(8, 'A park in Madrid needs a flower bed with an area of 8 squares. ~ It must not be a rectangle. ~ Design it.', true, [[0, 0], [3, 0], [3, 2], [2, 2], [2, 3], [0, 3]], 'design'),
        buildGeo(7, 'A school in Seoul wants a reading corner with an area of 7 squares. ~ Design the floor.', false, [[0, 0], [3, 0], [3, 2], [1, 2], [1, 3], [0, 3]], 'design')
      ] }
    ]
  });
})();
