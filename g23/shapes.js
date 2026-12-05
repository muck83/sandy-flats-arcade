/* Shapes and geoboard for Grade 2–3 (shared component C10; component 13 in curriculum/grade2-3/MANIPULATIVES.md).
   Used by ge-shapes (2.G.1, 3.G.1), ge-lines-angles (3.G.1, 4.G.1) and ge-perimeter (3.MD.8). Area tiling is in
   g23/arrays.js (G23Tools.array with mode 'area'); this file is the peg board and shape sorting.

   G23Tools.geoboard(cfg) -> { node, get(), set(state), lock(), onChange(fn), showNumbers() }
     A peg board. 'shape' mode: tap pegs in order to stretch a band; tap the first peg again (or "Close shape") to close
     it. Tap a corner, then an empty peg, to move that corner (or drag the corner). On a closed band, tapping an empty
     peg pulls the nearest side over to it, as on a real geoboard. 'lines' mode: choose Segment, Ray or Line, then tap
     two pegs (or drag from one to the other).
     Keyboard: the board is one tab stop; arrow keys move a peg cursor, Enter or Space taps the peg, Backspace undoes,
     Escape lets go of a picked-up corner or a half-drawn line.
     cfg: { size: 5 (pegs per side) or [cols, rows] (2–10; 8 or fewer keeps every peg a 48 px target),
            pegs: [[x, y], …] (only these pegs exist; default all), mode: 'shape'|'lines',
            start: [[x, y], …] or { pts, closed } (the band at the start; lines: { items }),
            given: [[x, y], …] or { pts, closed } (a fixed reference shape drawn dashed under the band, e.g. the garden
                   in "same area, different perimeter"); lines mode: [{ type, a, b }] fixed lines to draw against,
            target: { sides, kind, area, perimeter, rightAngles, parallelPairs, equalSides, perimeterWhole,
                      sameArea, differentArea, samePerimeter, differentPerimeter (compared with given), segments, rays,
                      lines, perpendicularPairs, intersectPairs } (numbers, true/false, or { min, max }) or a function
                    (st) -> boolean. get().met reports it. Never printed on the board: the screen's words say the goal.
            showLengths: 'show'|'hide'|'toggle' (or true/false; default 'toggle'): side lengths on the band. Diagonal
                    sides show "≈1.4" in a dashed box (not whole units). Showing them with the toggle is a peek.
            readout: 'live'|'hidden'|'toggle' (default 'toggle'): the facts panel (sides, vertices, right angles,
                    parallel pairs, equal sides, perimeter, area). Showing it with the toggle is a peek. readout 'hidden'
                    also hides a 'toggle' lengths button, so the engine's noPeek rule (readout toggle -> hidden) covers both.
            names: true (the facts panel also names the shape; default false, since naming is often the question),
            grid: true (faint unit squares between the pegs), unit: 'units' (or 'cm': "8 cm", "4 square cm"),
            lineTypes: ['segment', 'ray', 'line'] (lines mode tools), still: true (a picture: no controls, no facts) }
     get() -> { mode, cols, rows, pts (the pegs tapped, in order), closed, corners (pts without pegs the band passes
              straight over), sides, vertices, rightAngles, parallelPairs (pairs of sides), equalSides (all sides equal),
              lengths (each side, 2 dp), diagonals (sides that are not across or up-and-down), perimeter (2 dp; null while
              open), perimeterWhole (every side a whole number of units), length (open band: path length), area (square
              units by the shoelace formula; null while open or when the band crosses itself), simple, kind ('triangle',
              'square', 'rectangle', 'rhombus', 'parallelogram', 'trapezoid' (exactly one pair of parallel sides),
              'quadrilateral', 'pentagon' … 'dodecagon', 'open', 'crossed', 'flat', 'empty', 'lines'), names (every name
              that fits: a square is also a rectangle, a rhombus, a parallelogram, a quadrilateral and a polygon),
              items (lines: [{ type, a, b }]), segments, rays, lines, angles ([{ at, type: 'right'|'smaller'|'larger'|
              'straight', arms: [type, type] }] where two drawn things share an end point), perpendicularPairs,
              intersectPairs, given (the reference shape's facts, or { items }), met (target reached; null with no
              target), peeks, log }
       In lines mode rightAngles counts perpendicular pairs that meet on the board, and parallelPairs counts parallel
       pairs that are not on one line; both include the given lines. segments, rays and lines count the student's only.
     set(state) takes an example: { pts, closed (default true with 3 or more pegs) } or { items } (lines).
     log entries, each with ms: { a: 'add', p } { a: 'close' } { a: 'move', i, from, to, by: 'tap'|'drag'|'key' }
       { a: 'pull', p, side } { a: 'draw', type, a, b } { a: 'tool', t } { a: 'undo' } { a: 'clear' } { a: 'peek', what, on }
       { a: 'set' }
     G23Tools.geoboard.state(cfg, example): the pure function behind get() (no DOM), for g23/tools/validate.js.

   G23Tools.shapesort(cfg) -> { node, get(), set(state), lock(), onChange(fn) }
     Shape cards drawn from vertex lists (any orientation; open figures and round shapes as non-examples). Drag a card
     into a box, or tap a card and then a box (keyboard: Tab to a card, Enter picks it up, number keys 1–9 or a box's
     button puts it in, Delete takes it out, Escape lets go).
     cfg: { shapes: [{ id, pts, name, open: true (a gap: not closed), round: true (an oval in the box of pts), alt }],
            bins: [{ id, label, test }], multi: true (a shape can go in more than one box), layout: 'venn'|'boxes'
            (default 'venn' when multi and there are two bins: "only A", "both", "only B", "neither"),
            readout / hints: 'toggle' (a "clues" button shows each card's sides and right angles; a peek), still: true }
       test: a name ('quadrilateral', 'rectangle', 'rhombus', 'square', 'trapezoid', 'parallelogram', 'triangle',
             'right triangle', 'pentagon', 'hexagon', 'polygon', 'circle', 'open'), '!name' (not), 'rest' (fits no
             other box), an array of tests (any), an object of facts ({ sides: 4, rightAngles: 4 }) or a function
             (facts, shape) -> boolean. The shape's name is never shown to the student (cards are lettered A, B, C …).
     get() -> { placed: { shapeId: binId | [binIds] | null }, correct, right (shapes in the right place), wrong: [ids],
              unplaced: [ids], peeks, log }
       Single boxes: a shape is right in any box whose test it passes. multi: right when its boxes are exactly the boxes
       it passes (venn: [] is "neither", and is right for a shape that fits neither box).
     set(state) takes an example: { placed: { … } }.
     log entries, each with ms: { a: 'place', id, to, by: 'tap'|'drag'|'key' } { a: 'out', id, from, by } { a: 'undo' }
       { a: 'reset' } { a: 'peek', on } { a: 'set' }
     G23Tools.shapesort.state(cfg, example): the pure function behind get() (no DOM).

   Still pictures (HTML strings; they never print a name, a length, a perimeter or an area):
     G23Fig.geoboard(pts, opts) or G23Fig.geoboard({ pts, closed, size, given, items, grid, caption, alt })
     G23Fig.shape(pts, opts) or G23Fig.shape({ pts, open, round, px (default 120), labels: ['4 cm', '?', …] (the
       author's own side labels, in order), marks: true (right-angle squares), grid: true, caption, alt,
       split: [[x1, y1], [x2, y2]] or a list of such cuts (dashed lines inside the shape, in the shape's own units, e.g.
         the cut that makes an L shape two rectangles), centerLabel: '24 sq m' (written at the shape's centre) or
         { text, at: [x, y] } or a list of those (one label inside each part; at is in the shape's own units) })
     G23Fig.angle(opts): two arms from a vertex. opts: { open: degrees between the arms (default 60; 90 with right),
       rotate: direction of the first arm in degrees, anticlockwise from pointing right (default 0), arms: [a, b] arm
       lengths (relative; default [1, 1]), right: true (a right angle with its square mark), mark: true (the square
       mark on any 90° opening) | false, arc: true (a small arc between the arms), rays: true (arrowheads: the arms
       are rays), dot: true (a dot at the vertex), labels: { a, vertex, b } or [a, vertex, b] (letters at the first
       arm's end, the vertex and the second arm's end), px (default 140), caption, alt }. It never prints a measure.
     G23Fig.solid(kind, opts): a line drawing of a solid. kind: 'cube' | 'prism' ('rectangular prism', 'box') |
       'cylinder' | 'cone' | 'sphere' | 'pyramid' ('square pyramid') | 'triangular prism'. opts: { px (default 120),
       hidden: false (leave out the dashed back edges; default drawn), fill: false (outline only), caption, alt }.
       The default alt is "A solid shape": naming the solid is often the question. */
(function () {
  'use strict';

  /* ================= geometry (pure, no DOM) ================= */
  var TOL = 1e-3;
  var NGON = { 3: 'triangle', 4: 'quadrilateral', 5: 'pentagon', 6: 'hexagon', 7: 'heptagon', 8: 'octagon', 9: 'nonagon', 10: 'decagon', 11: 'hendecagon', 12: 'dodecagon' };
  function isNum(v) { return typeof v === 'number' && isFinite(v); }
  function P(p) { if (Array.isArray(p)) return [+p[0], +p[1]]; if (p && typeof p === 'object') return [+p.x, +p.y]; return null; }
  function normPts(a) { return (Array.isArray(a) ? a : []).map(P).filter(function (p) { return p && isNum(p[0]) && isNum(p[1]); }); }
  function same(a, b) { return !!a && !!b && Math.abs(a[0] - b[0]) < 1e-9 && Math.abs(a[1] - b[1]) < 1e-9; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1]]; }
  function cross(u, v) { return u[0] * v[1] - u[1] * v[0]; }
  function dot(u, v) { return u[0] * v[0] + u[1] * v[1]; }
  function len(u) { return Math.sqrt(dot(u, u)); }
  function r2(x) { return Math.round(x * 100) / 100; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function par(u, v) { return Math.abs(cross(u, v)) <= TOL * len(u) * len(v); }
  function perp(u, v) { return Math.abs(dot(u, v)) <= TOL * len(u) * len(v); }
  function orient(a, b, c) { var v = cross(sub(b, a), sub(c, a)); return Math.abs(v) < 1e-9 ? 0 : v > 0 ? 1 : -1; }
  function onSeg(a, b, c) { return Math.min(a[0], b[0]) - 1e-9 <= c[0] && c[0] <= Math.max(a[0], b[0]) + 1e-9 && Math.min(a[1], b[1]) - 1e-9 <= c[1] && c[1] <= Math.max(a[1], b[1]) + 1e-9; }
  function segX(a, b, c, d) {
    var o1 = orient(a, b, c), o2 = orient(a, b, d), o3 = orient(c, d, a), o4 = orient(c, d, b);
    if (o1 !== o2 && o3 !== o4) return true;
    return (o1 === 0 && onSeg(a, b, c)) || (o2 === 0 && onSeg(a, b, d)) || (o3 === 0 && onSeg(c, d, a)) || (o4 === 0 && onSeg(c, d, b));
  }
  // drop repeated points and points the band passes straight over
  function simplify(pts, closed) {
    var a = [];
    pts.forEach(function (p) { if (!a.length || !same(a[a.length - 1], p)) a.push(p); });
    if (closed) while (a.length > 1 && same(a[0], a[a.length - 1])) a.pop();
    var changed = true;
    while (changed && a.length > 2) {
      changed = false;
      for (var i = 0; i < a.length; i++) {
        if (!closed && (i === 0 || i === a.length - 1)) continue;
        var p = a[(i - 1 + a.length) % a.length], q = a[i], r = a[(i + 1) % a.length], u = sub(q, p), v = sub(r, q);
        if (Math.abs(cross(u, v)) <= TOL * len(u) * len(v)) { a.splice(i, 1); changed = true; break; }
      }
    }
    return a;
  }
  // the facts about a band or a shape
  function analyze(ptsIn, closed) {
    var c = simplify(normPts(ptsIn), !!closed), n = c.length, i, j;
    var out = { closed: !!closed, corners: c, sides: 0, vertices: n, rightAngles: 0, parallelPairs: 0, equalSides: false, lengths: [], diagonals: 0, perimeter: null, perimeterWhole: null, length: 0, area: null, simple: true, kind: n ? 'open' : 'empty', names: [], right: [] };
    if (!n) return out;
    if (closed && n < 3) { out.kind = 'flat'; out.area = 0; out.vertices = n; return out; }
    var m = closed ? n : n - 1, E = [], total = 0, whole = true;
    for (i = 0; i < m; i++) E.push(sub(c[(i + 1) % n], c[i]));
    E.forEach(function (e) {
      var L = len(e); out.lengths.push(r2(L)); total += L;
      if (Math.abs(e[0]) > 1e-9 && Math.abs(e[1]) > 1e-9) out.diagonals++;
      if (Math.abs(L - Math.round(L)) > 1e-6) whole = false;
    });
    out.sides = m;
    for (i = closed ? 0 : 1; i < (closed ? n : n - 1); i++) { if (perp(E[(i - 1 + m) % m], E[i % m])) { out.rightAngles++; out.right.push(i); } }
    for (i = 0; i < m; i++) for (j = i + 1; j < m; j++) {
      if (j === i + 1 || (closed && i === 0 && j === m - 1)) continue;
      if (par(E[i], E[j])) out.parallelPairs++;
    }
    out.equalSides = m >= 2 && E.every(function (e) { return Math.abs(len(e) - len(E[0])) <= TOL * len(E[0]); });
    if (!closed) { out.length = r2(total); out.kind = n === 1 ? 'point' : 'open'; return out; }
    for (i = 0; i < m && out.simple; i++) for (j = i + 2; j < m; j++) {
      if (i === 0 && j === m - 1) continue;
      if (segX(c[i], c[(i + 1) % n], c[j], c[(j + 1) % n])) { out.simple = false; break; }
    }
    out.perimeter = r2(total); out.perimeterWhole = whole; out.length = r2(total);
    if (!out.simple) { out.kind = 'crossed'; out.names = ['crossed']; return out; }
    var s = 0; for (i = 0; i < n; i++) s += cross(c[i], c[(i + 1) % n]);
    out.area = r2(Math.abs(s) / 2); out.turn = s >= 0 ? 1 : -1;
    var names = [], kind = NGON[n] || 'polygon';
    if (n === 3) { names.push('triangle'); if (out.rightAngles === 1) names.push('right triangle'); }
    if (n === 4) {
      var pp = out.parallelPairs, ra = out.rightAngles, eq = out.equalSides;
      if (ra === 4 && eq) kind = 'square'; else if (ra === 4) kind = 'rectangle'; else if (pp === 2 && eq) kind = 'rhombus'; else if (pp === 2) kind = 'parallelogram'; else if (pp === 1) kind = 'trapezoid';
      if (kind === 'square') names.push('square');
      if (ra === 4) names.push('rectangle');
      if (pp === 2 && eq) names.push('rhombus');
      if (pp === 2) names.push('parallelogram');
      if (pp === 1) names.push('trapezoid');
      names.push('quadrilateral');
    } else if (n > 4 && NGON[n]) names.push(NGON[n]);
    names.push('polygon');
    out.kind = kind; out.names = names;
    return out;
  }

  /* ================= geoboard model ================= */
  function dims(cfg) {
    var s = cfg.size, c, r;
    if (Array.isArray(s)) { c = +s[0]; r = +s[1]; } else if (s && typeof s === 'object') { c = +s.cols; r = +s.rows; } else { c = r = +s || 5; }
    return { cols: clamp(Math.round(c) || 5, 2, 10), rows: clamp(Math.round(r) || 5, 2, 10) };
  }
  function pegSet(cfg) { if (!Array.isArray(cfg.pegs)) return null; var m = {}; normPts(cfg.pegs).forEach(function (p) { m[Math.round(p[0]) + ',' + Math.round(p[1])] = true; }); return m; }
  function pegOK(p, D, PS) { return !!p && p[0] === Math.round(p[0]) && p[1] === Math.round(p[1]) && p[0] >= 0 && p[1] >= 0 && p[0] < D.cols && p[1] < D.rows && (!PS || PS[p[0] + ',' + p[1]]); }
  function shapeIn(v, closedHint) {
    if (Array.isArray(v)) { var pts = normPts(v); return { pts: pts, closed: closedHint != null ? !!closedHint : pts.length >= 3, items: null }; }
    if (v && typeof v === 'object') { var q = normPts(v.pts); return { pts: q, closed: v.closed != null ? !!v.closed : closedHint != null ? !!closedHint : q.length >= 3, items: Array.isArray(v.items) ? v.items : null }; }
    return { pts: [], closed: false, items: null };
  }
  function cleanPts(pts, D, PS) {
    var out = [];
    pts.forEach(function (p) { var q = [Math.round(p[0]), Math.round(p[1])]; if (Math.abs(q[0] - p[0]) > 1e-9 || Math.abs(q[1] - p[1]) > 1e-9) return; if (pegOK(q, D, PS) && !out.some(function (o) { return same(o, q); }) && out.length < 12) out.push(q); });
    return out;
  }
  var LT = { segment: 'segment', seg: 'segment', 'line segment': 'segment', ray: 'ray', line: 'line' };
  function normItems(list, D, PS) {
    var out = [];
    (Array.isArray(list) ? list : []).forEach(function (it) {
      if (!it) return;
      var t = LT[String(it.type || 'segment').toLowerCase()], a = P(it.a), b = P(it.b);
      if (!t || !a || !b) return;
      a = [Math.round(a[0]), Math.round(a[1])]; b = [Math.round(b[0]), Math.round(b[1])];
      if (!pegOK(a, D, PS) || !pegOK(b, D, PS) || same(a, b) || out.length >= 12) return;
      out.push({ type: t, a: a, b: b });
    });
    return out;
  }
  // where each drawn thing reaches on the board (rays and lines stop just past the outside pegs)
  function extent(it, D) {
    var a = it.a, d = sub(it.b, it.a), lo = -0.25, hiX = D.cols - 0.75, hiY = D.rows - 0.75, t0 = -Infinity, t1 = Infinity;
    if (it.type === 'segment') return [a, it.b];
    [[d[0], a[0], lo, hiX], [d[1], a[1], lo, hiY]].forEach(function (s) {
      if (Math.abs(s[0]) < 1e-12) return;
      var ta = (s[2] - s[1]) / s[0], tb = (s[3] - s[1]) / s[0]; if (ta > tb) { var x = ta; ta = tb; tb = x; }
      t0 = Math.max(t0, ta); t1 = Math.min(t1, tb);
    });
    if (it.type === 'ray') t0 = 0;
    return [[a[0] + t0 * d[0], a[1] + t0 * d[1]], [a[0] + t1 * d[0], a[1] + t1 * d[1]]];
  }
  function ends(it) { return it.type === 'segment' ? [it.a, it.b] : it.type === 'ray' ? [it.a] : []; }
  function linesInfo(all, D) {
    var o = { rightAngles: 0, parallelPairs: 0, perpendicularPairs: 0, intersectPairs: 0, angles: [], meets: [] };
    var X = all.map(function (it) { return extent(it, D); });
    for (var i = 0; i < all.length; i++) for (var j = i + 1; j < all.length; j++) {
      var A = all[i], B = all[j], u = sub(A.b, A.a), v = sub(B.b, B.a), pa = par(u, v), pe = perp(u, v);
      var meet = segX(X[i][0], X[i][1], X[j][0], X[j][1]), col = pa && orient(A.a, A.b, B.a) === 0;
      if (pa && !col) o.parallelPairs++;
      if (pe) { o.perpendicularPairs++; if (meet) { o.rightAngles++; o.meets.push([i, j]); } }
      if (meet && !pa) o.intersectPairs++;
      ends(A).forEach(function (E) {
        ends(B).forEach(function (F) {
          if (!same(E, F)) return;
          var ua = same(E, A.a) ? sub(A.b, A.a) : sub(A.a, A.b), vb = same(F, B.a) ? sub(B.b, B.a) : sub(B.a, B.b), type;
          if (perp(ua, vb)) type = 'right';
          else if (par(ua, vb)) { if (dot(ua, vb) > 0) return; type = 'straight'; }
          else type = dot(ua, vb) > 0 ? 'smaller' : 'larger';
          o.angles.push({ at: [E[0], E[1]], type: type, arms: [A.type, B.type] });
        });
      });
    }
    return o;
  }
  function cmp(v, x) { if (v && typeof v === 'object' && !Array.isArray(v)) return x != null && (v.min == null || x >= v.min) && (v.max == null || x <= v.max); return x === v; }
  function meets(t, st) {
    if (typeof t === 'function') { try { return !!t(st); } catch (e) { return false; } }
    if (!t || typeof t !== 'object') return null;
    if (st.mode === 'shape' && !st.closed) return false;
    var g = st.given || {};
    for (var k in t) {
      var v = t[k], ok;
      if (k === 'kind') ok = (Array.isArray(v) ? v : [v]).some(function (n) { return st.kind === n || st.names.indexOf(n) >= 0; });
      else if (k === 'sameArea') ok = (st.area != null && st.area === g.area) === !!v;
      else if (k === 'differentArea') ok = (st.area != null && st.area !== g.area) === !!v;
      else if (k === 'samePerimeter') ok = (st.perimeter != null && st.perimeter === g.perimeter) === !!v;
      else if (k === 'differentPerimeter') ok = (st.perimeter != null && st.perimeter !== g.perimeter) === !!v;
      else ok = cmp(v, st[k]);
      if (!ok) return false;
    }
    return true;
  }
  function gbState(cfg, ex) {
    cfg = cfg || {}; ex = ex || {};
    var D = dims(cfg), PS = pegSet(cfg), mode = cfg.mode === 'lines' ? 'lines' : 'shape';
    var st0 = shapeIn(cfg.start), src = ex.pts != null ? shapeIn(ex.pts, ex.closed) : mode === 'shape' ? st0 : { pts: [], closed: false };
    var pts = mode === 'shape' ? cleanPts(src.pts, D, PS) : [], closed = mode === 'shape' && src.closed && pts.length >= 3;
    var A = analyze(pts, closed);
    var out = {
      mode: mode, cols: D.cols, rows: D.rows, pts: pts, closed: closed, corners: A.corners.map(function (p) { return [p[0], p[1]]; }),
      sides: A.sides, vertices: A.vertices, rightAngles: A.rightAngles, parallelPairs: A.parallelPairs, equalSides: A.equalSides,
      lengths: A.lengths, diagonals: A.diagonals, perimeter: A.perimeter, perimeterWhole: A.perimeterWhole, length: A.length, area: A.area,
      simple: A.simple, kind: A.kind, names: A.names, items: [], segments: 0, rays: 0, lines: 0, angles: [], perpendicularPairs: 0, intersectPairs: 0,
      given: null, met: null, peeks: +(ex.peeks || 0), log: (ex.log || []).slice()
    };
    if (mode === 'shape' && cfg.given) {
      var gs = shapeIn(cfg.given), gp = cleanPts(gs.pts, D, null), G = analyze(gp, gs.closed && gp.length >= 3);
      out.given = { pts: gp, closed: G.closed, sides: G.sides, rightAngles: G.rightAngles, parallelPairs: G.parallelPairs, equalSides: G.equalSides, perimeter: G.perimeter, perimeterWhole: G.perimeterWhole, area: G.area, kind: G.kind };
    }
    if (mode === 'lines') {
      var items = normItems(ex.items != null ? ex.items : st0.items || [], D, PS), given = normItems(cfg.given && !Array.isArray(cfg.given) ? cfg.given.items : cfg.given, D, null);
      var L = linesInfo(given.concat(items), D);
      out.items = items; out.given = given.length ? { items: given } : null;
      out.segments = items.filter(function (i) { return i.type === 'segment'; }).length;
      out.rays = items.filter(function (i) { return i.type === 'ray'; }).length;
      out.lines = items.filter(function (i) { return i.type === 'line'; }).length;
      out.sides = 0; out.vertices = 0; out.rightAngles = L.rightAngles; out.parallelPairs = L.parallelPairs; out.equalSides = false;
      out.angles = L.angles; out.perpendicularPairs = L.perpendicularPairs; out.intersectPairs = L.intersectPairs;
      out.kind = items.length ? 'lines' : 'empty';
    }
    if (cfg.target != null) out.met = meets(cfg.target, out);
    return out;
  }

  /* ================= shape sort model ================= */
  function shapeFacts(s) {
    if (s.round) return { closed: true, round: true, simple: true, sides: 0, vertices: 0, rightAngles: 0, parallelPairs: 0, equalSides: false, kind: 'circle', names: ['circle'] };
    var a = analyze(s.pts, !s.open);
    return { closed: !s.open, round: false, simple: a.simple, sides: a.sides, vertices: a.vertices, rightAngles: a.rightAngles, parallelPairs: a.parallelPairs, equalSides: a.equalSides, kind: a.kind, names: a.names, corners: a.corners, right: a.right, turn: a.turn };
  }
  function passOne(test, f, s) {
    if (typeof test === 'function') { try { return !!test(f, s); } catch (e) { return false; } }
    if (Array.isArray(test)) return test.some(function (t) { return passOne(t, f, s); });
    if (typeof test === 'string') {
      var t = test.trim().toLowerCase(), neg = false;
      if (t.charAt(0) === '!') { neg = true; t = t.slice(1).trim(); } else if (t.slice(0, 4) === 'not ') { neg = true; t = t.slice(4).trim(); }
      var hit = t === 'closed' ? f.closed : f.kind === t || f.names.indexOf(t) >= 0;
      return neg ? !hit : hit;
    }
    if (test && typeof test === 'object') { for (var k in test) if (!cmp(test[k], f[k])) return false; return true; }
    return false;
  }
  function isRest(b) { return typeof b.test === 'string' && /^(rest|other|others|none)$/i.test(b.test.trim()); }
  function ssSetup(cfg) {
    cfg = cfg || {};
    var shapes = (cfg.shapes || []).map(function (s, i) { s = s || {}; return { id: s.id != null ? String(s.id) : 's' + (i + 1), pts: normPts(s.pts), name: s.name || '', open: !!s.open, round: !!s.round, alt: s.alt || null, letter: String.fromCharCode(65 + (i % 26)) }; });
    var bins = (cfg.bins || []).map(function (b, i) { b = b || {}; return { id: b.id != null ? String(b.id) : 'b' + (i + 1), label: b.label || b.id || 'Box ' + (i + 1), test: b.test }; });
    var multi = !!cfg.multi, venn = multi && bins.length === 2 && cfg.layout !== 'boxes';
    var exp = {};
    shapes.forEach(function (s) {
      var f = shapeFacts(s), hit = bins.filter(function (b) { return !isRest(b) && passOne(b.test, f, s); }).map(function (b) { return b.id; });
      if (!hit.length) bins.forEach(function (b) { if (isRest(b)) hit.push(b.id); });
      s.facts = f; exp[s.id] = hit;
    });
    return { shapes: shapes, bins: bins, multi: multi, venn: venn, exp: exp };
  }
  function ssNorm(S, placedIn) {
    var placed = {}, ids = S.bins.map(function (b) { return b.id; });
    placedIn = placedIn || {};
    S.shapes.forEach(function (s) {
      var v = placedIn[s.id];
      if (v == null) { placed[s.id] = null; return; }
      if (!S.multi) { v = Array.isArray(v) ? v[0] : v; placed[s.id] = v != null && ids.indexOf(String(v)) >= 0 ? String(v) : null; return; }
      var arr = Array.isArray(v) ? v : typeof v === 'string' && /^(none|neither)$/i.test(v) ? [] : [v];
      arr = ids.filter(function (id) { return arr.map(String).indexOf(id) >= 0; });
      placed[s.id] = arr.length || S.venn ? arr : null;
    });
    return placed;
  }
  function ssState(cfg, ex) {
    ex = ex || {};
    var S = ssSetup(cfg), placed = ssNorm(S, ex.placed), right = 0, wrong = [], unplaced = [];
    S.shapes.forEach(function (s) {
      var v = placed[s.id], e = S.exp[s.id], ok;
      if (v == null) { unplaced.push(s.id); return; }
      if (!S.multi) ok = e.indexOf(v) >= 0;
      else ok = v.length === e.length && v.every(function (id) { return e.indexOf(id) >= 0; });
      if (ok) right++; else wrong.push(s.id);
    });
    return { placed: placed, correct: S.shapes.length > 0 && right === S.shapes.length, right: right, wrong: wrong, unplaced: unplaced, peeks: +(ex.peeks || 0), log: (ex.log || []).slice() };
  }

  /* ================= drawing (strings, no DOM) ================= */
  var U = 60;
  function f1(x) { return (Math.round(x * 10) / 10).toString(); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function cx(x) { return x * U + U / 2; }
  function ptsAttr(pts) { return pts.map(function (p) { return f1(cx(p[0])) + ',' + f1(cx(p[1])); }).join(' '); }
  function arrowHead(tip, from, cls) {
    var d = sub(tip, from), L = len(d) || 1, ux = d[0] / L, uy = d[1] / L, s = 15, w = 8;
    var b = [tip[0] - ux * s, tip[1] - uy * s];
    return '<polygon class="' + cls + '" points="' + f1(tip[0]) + ',' + f1(tip[1]) + ' ' + f1(b[0] - uy * w) + ',' + f1(b[1] + ux * w) + ' ' + f1(b[0] + uy * w) + ',' + f1(b[1] - ux * w) + '"/>';
  }
  function itemSVG(it, D, cls) {
    var X = extent(it, D), p0 = [cx(X[0][0]), cx(X[0][1])], p1 = [cx(X[1][0]), cx(X[1][1])], s = '';
    s += '<line class="' + cls + '" x1="' + f1(p0[0]) + '" y1="' + f1(p0[1]) + '" x2="' + f1(p1[0]) + '" y2="' + f1(p1[1]) + '"/>';
    if (it.type === 'ray' || it.type === 'line') s += arrowHead(p1, p0, cls + '-hd');
    if (it.type === 'line') s += arrowHead(p0, p1, cls + '-hd');
    ends(it).forEach(function (e) { s += '<circle class="' + cls + '-end" cx="' + f1(cx(e[0])) + '" cy="' + f1(cx(e[1])) + '" r="8"/>'; });
    return s;
  }
  function rightMark(V, u, v, size, cls) {
    var lu = len(u) || 1, lv = len(v) || 1, a = [V[0] + u[0] / lu * size, V[1] + u[1] / lu * size], b = [V[0] + v[0] / lv * size, V[1] + v[1] / lv * size], c = [a[0] + v[0] / lv * size, a[1] + v[1] / lv * size];
    return '<polyline class="' + cls + '" points="' + f1(a[0]) + ',' + f1(a[1]) + ' ' + f1(c[0]) + ',' + f1(c[1]) + ' ' + f1(b[0]) + ',' + f1(b[1]) + '"/>';
  }
  function lineIntersect(A, B) {
    var u = sub(A.b, A.a), v = sub(B.b, B.a), d = cross(u, v); if (Math.abs(d) < 1e-12) return null;
    var t = cross(sub(B.a, A.a), v) / d; return [A.a[0] + t * u[0], A.a[1] + t * u[1]];
  }
  function lengthLabels(corners, closed, turn, D) {
    var s = '', n = corners.length, m = closed ? n : n - 1;
    for (var i = 0; i < m; i++) {
      var a = corners[i], b = corners[(i + 1) % n], e = sub(b, a), L = len(e); if (L < 1e-9) continue;
      var whole = Math.abs(L - Math.round(L)) < 1e-6, nx = e[1] / L, ny = -e[0] / L, sg = closed ? (turn || 1) : 1;
      var mx = cx((a[0] + b[0]) / 2) + nx * 22 * sg, my = cx((a[1] + b[1]) / 2) + ny * 22 * sg, txt = whole ? String(Math.round(L)) : '≈' + (Math.round(L * 10) / 10);
      var w = txt.length * 11 + 12; mx = clamp(mx, w / 2 + 3, D.cols * U - w / 2 - 3); my = clamp(my, 16, D.rows * U - 16);
      s += '<g class="gb-lab' + (whole ? '' : ' gb-lab-diag') + '"><rect x="' + f1(mx - w / 2) + '" y="' + f1(my - 13) + '" width="' + w + '" height="26" rx="8"/><text x="' + f1(mx) + '" y="' + f1(my + 6) + '">' + txt + '</text></g>';
    }
    return s;
  }
  // the whole board as an SVG string
  function boardSVG(o) {
    var D = o.D, W = D.cols * U, H = D.rows * U, s = '', x, y;
    s += '<svg class="gb-svg" viewBox="0 0 ' + W + ' ' + H + '" ' + (o.aria ? 'role="img" aria-label="' + esc(o.aria) + '"' : 'aria-hidden="true"') + ' focusable="false">';
    s += '<rect class="gb-bg" x="2" y="2" width="' + (W - 4) + '" height="' + (H - 4) + '" rx="14"/>';
    if (o.grid) {
      for (x = 0; x < D.cols; x++) s += '<line class="gb-grid" x1="' + cx(x) + '" y1="' + cx(0) + '" x2="' + cx(x) + '" y2="' + cx(D.rows - 1) + '"/>';
      for (y = 0; y < D.rows; y++) s += '<line class="gb-grid" x1="' + cx(0) + '" y1="' + cx(y) + '" x2="' + cx(D.cols - 1) + '" y2="' + cx(y) + '"/>';
    }
    if (o.given && o.given.pts && o.given.pts.length > 1) s += '<' + (o.given.closed ? 'polygon' : 'polyline') + ' class="gb-given" points="' + ptsAttr(o.given.pts) + '"/>';
    (o.gitems || []).forEach(function (it) { s += itemSVG(it, D, 'gb-gl'); });
    var pts = o.pts || [];
    if (pts.length > 1) s += '<' + (o.closed ? 'polygon' : 'polyline') + ' class="gb-band' + (o.closed ? ' gb-closed' : '') + '" points="' + ptsAttr(pts) + '"/>';
    (o.items || []).forEach(function (it) { s += itemSVG(it, D, 'gb-ln'); });
    if (o.preview) s += '<line class="gb-prev" x1="' + cx(o.preview[0][0]) + '" y1="' + cx(o.preview[0][1]) + '" x2="' + cx(o.preview[1][0]) + '" y2="' + cx(o.preview[1][1]) + '"/>';
    if (o.marks) (o.marks || []).forEach(function (mk) { s += rightMark(mk[0], mk[1], mk[2], 13, 'gb-ra'); });
    if (o.labels) s += o.labels;
    for (y = 0; y < D.rows; y++) for (x = 0; x < D.cols; x++) { if (o.PS && !o.PS[x + ',' + y]) continue; s += '<circle class="gb-peg" cx="' + cx(x) + '" cy="' + cx(y) + '" r="6"/>'; }
    pts.forEach(function (p, i) {
      var cls = 'gb-v' + (i === o.sel ? ' gb-sel' : '') + (i === 0 && !o.closed && pts.length >= 3 && !o.still ? ' gb-first' : '');
      s += '<circle class="' + cls + '" cx="' + cx(p[0]) + '" cy="' + cx(p[1]) + '" r="' + (i === o.sel ? 13 : 9) + '"/>';
    });
    if (pts.length && !o.closed && !o.still) s += '<circle class="gb-firstring" cx="' + cx(pts[0][0]) + '" cy="' + cx(pts[0][1]) + '" r="17"/>';
    if (o.pend) s += '<circle class="gb-pend" cx="' + cx(o.pend[0]) + '" cy="' + cx(o.pend[1]) + '" r="12"/>';
    if (o.cursor) s += '<rect class="gb-cur" x="' + (cx(o.cursor[0]) - 24) + '" y="' + (cx(o.cursor[1]) - 24) + '" width="48" height="48" rx="12"/>';
    return s + '</svg>';
  }
  function cornerMarks(corners, closed) {
    var n = corners.length, out = [];
    if (n < 3 && closed) return out;
    for (var i = closed ? 0 : 1; i < (closed ? n : n - 1); i++) {
      var V = corners[i], a = corners[(i - 1 + n) % n], b = corners[(i + 1) % n], u = sub(a, V), v = sub(b, V);
      if (perp(u, v)) out.push([[cx(V[0]), cx(V[1])], u, v]);
    }
    return out;
  }
  // the centre of a polygon's area (the mean of its points for a flat or open one)
  function centroid(pts) {
    var A = 0, X = 0, Y = 0, n = pts.length;
    for (var i = 0; i < n; i++) { var a = pts[i], b = pts[(i + 1) % n], c = a[0] * b[1] - b[0] * a[1]; A += c; X += (a[0] + b[0]) * c; Y += (a[1] + b[1]) * c; }
    if (Math.abs(A) < 1e-9) { X = 0; Y = 0; pts.forEach(function (p) { X += p[0]; Y += p[1]; }); return [X / n, Y / n]; }
    return [X / (3 * A), Y / (3 * A)];
  }
  // a shape card / still shape: pts fitted into a px × px square
  function shapeSVG(s, px, o) {
    o = o || {};
    var pts = normPts(s.pts), pad = o.labels ? 24 : o.pad || 10, inner = 100 - 2 * pad, out;
    if (!pts.length) pts = [[0, 0], [1, 1]];
    var x0 = Math.min.apply(null, pts.map(function (p) { return p[0]; })), x1 = Math.max.apply(null, pts.map(function (p) { return p[0]; }));
    var y0 = Math.min.apply(null, pts.map(function (p) { return p[1]; })), y1 = Math.max.apply(null, pts.map(function (p) { return p[1]; }));
    var w = Math.max(x1 - x0, 1e-6), h = Math.max(y1 - y0, 1e-6), k = inner / Math.max(w, h), ox = pad + (inner - w * k) / 2, oy = pad + (inner - h * k) / 2;
    var vbH = o.fit ? Math.max(Math.round(h * k + 2 * pad), 36) : 100; if (o.fit) oy = (vbH - h * k) / 2;
    function T(p) { return [ox + (p[0] - x0) * k, oy + (p[1] - y0) * k]; }
    var Q = pts.map(T), attr = Q.map(function (p) { return f1(p[0]) + ',' + f1(p[1]); }).join(' ');
    out = '<svg class="ss-svg" viewBox="0 0 100 ' + vbH + '" width="' + px + '" height="' + Math.round(px * vbH / 100) + '" ' + (o.aria ? 'role="img" aria-label="' + esc(o.aria) + '"' : 'aria-hidden="true"') + ' focusable="false">';
    if (o.grid && !s.round) {
      for (var gx = Math.ceil(x0); gx <= x1 + 1e-9; gx++) { var a1 = T([gx, y0]), a2 = T([gx, y1]); out += '<line class="ss-grid" x1="' + f1(a1[0]) + '" y1="' + f1(a1[1]) + '" x2="' + f1(a2[0]) + '" y2="' + f1(a2[1]) + '"/>'; }
      for (var gy = Math.ceil(y0); gy <= y1 + 1e-9; gy++) { var b1 = T([x0, gy]), b2 = T([x1, gy]); out += '<line class="ss-grid" x1="' + f1(b1[0]) + '" y1="' + f1(b1[1]) + '" x2="' + f1(b2[0]) + '" y2="' + f1(b2[1]) + '"/>'; }
    }
    if (s.round) out += '<ellipse class="ss-shape" cx="' + f1(ox + w * k / 2) + '" cy="' + f1(oy + h * k / 2) + '" rx="' + f1(Math.max(w * k / 2, 2)) + '" ry="' + f1(Math.max(h * k / 2, 2)) + '"/>';
    else out += '<' + (s.open ? 'polyline' : 'polygon') + ' class="ss-shape' + (s.open ? ' ss-open' : '') + '" points="' + attr + '"/>';
    if (o.marks && !s.round) {
      var A = analyze(pts, !s.open), C = A.corners.map(T);
      for (var i = s.open ? 1 : 0; i < (s.open ? C.length - 1 : C.length); i++) {
        var V = C[i], pa = C[(i - 1 + C.length) % C.length], pb = C[(i + 1) % C.length], u = sub(pa, V), v = sub(pb, V);
        if (perp(u, v)) out += rightMark(V, u, v, 7, 'ss-ra');
      }
    }
    if (o.split && !s.round) {
      var cuts = Array.isArray(o.split[0]) && Array.isArray(o.split[0][0]) ? o.split : [o.split];
      cuts.forEach(function (c) { var a = P(c[0]), b = P(c[1]); if (!a || !b) return; a = T(a); b = T(b); out += '<line class="ss-split" x1="' + f1(a[0]) + '" y1="' + f1(a[1]) + '" x2="' + f1(b[0]) + '" y2="' + f1(b[1]) + '" style="stroke:#254761;stroke-width:2;stroke-dasharray:5 4;stroke-linecap:round"/>'; });
    }
    if (o.center != null && o.center !== '') {
      [].concat(o.center).forEach(function (c) {
        if (c == null || c === '') return;
        var txt = typeof c === 'object' ? c.text : c, at = typeof c === 'object' && c.at ? T(P(c.at)) : s.round ? [ox + w * k / 2, oy + h * k / 2] : T(centroid(pts));
        if (txt == null || txt === '') return;
        out += '<text class="ss-lab ss-clab" text-anchor="middle" x="' + f1(at[0]) + '" y="' + f1(at[1] + 4) + '" style="font-size:11px">' + esc(txt) + '</text>';
      });
    }
    if (o.labels && !s.round) {
      var turn = 0, n = Q.length; for (var j = 0; j < n; j++) turn += cross(Q[j], Q[(j + 1) % n]);
      var sg = turn >= 0 ? 1 : -1;
      o.labels.forEach(function (lab, i) {
        if (lab == null || lab === '' || (s.open && i >= n - 1)) return;
        var a = Q[i % n], b = Q[(i + 1) % n], e = sub(b, a), L = len(e) || 1, nx = e[1] / L * sg, ny = -e[0] / L * sg;
        var side = Math.abs(nx) > Math.abs(ny), anc = side ? (nx > 0 ? 'start' : 'end') : 'middle', off = side ? 4 : 8;
        out += '<text class="ss-lab" text-anchor="' + anc + '" x="' + f1((a[0] + b[0]) / 2 + nx * off) + '" y="' + f1((a[1] + b[1]) / 2 + ny * off + 3) + '">' + esc(lab) + '</text>';
      });
    }
    return out + '</svg>';
  }

  /* ================= registration (no DOM needed to load) ================= */
  var T = window.G23Tools = window.G23Tools || {};

  function el(tag, a, kids) {
    var e = document.createElement(tag);
    if (a) for (var k in a) { var v = a[k]; if (v == null || v === false) continue; if (k === 'text') e.textContent = v; else if (k === 'html') e.innerHTML = v; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v); }
    (kids || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  var RO = { live: 'show', show: 'show', hidden: 'hide', hide: 'hide', toggle: 'toggle', 'true': 'show', 'false': 'hide' };
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : (many || one + 's')); }
  function copyCfg(c) { var o = {}; for (var k in (c || {})) o[k] = c[k]; return o; }
  function cellPx(D) { return clamp(Math.floor(384 / Math.max(D.cols, D.rows)), 48, 68); }

  /* ----------------- the geoboard ----------------- */
  T.geoboard = function (cfg0) {
    var cfg = copyCfg(cfg0), still = !!cfg.still, locked = still;
    var D = dims(cfg), PS = pegSet(cfg), mode = cfg.mode === 'lines' ? 'lines' : 'shape';
    var ro = still ? 'hide' : RO[String(cfg.readout)] || 'toggle';
    var lm = still ? 'hide' : cfg.showLengths === true ? 'show' : cfg.showLengths === false ? 'hide' : RO[String(cfg.showLengths)] || 'toggle';
    if (lm === 'toggle' && ro === 'hide' && cfg.readout != null) lm = 'hide';
    var factsOn = ro === 'show', lensOn = lm === 'show', unit = cfg.unit || 'units', sq = unit === 'units' ? 'square units' : 'square ' + unit;
    var types = (cfg.lineTypes || ['segment', 'ray', 'line']).map(function (t) { return LT[t]; }).filter(Boolean); if (!types.length) types = ['segment'];
    var s0 = gbState(cfg, {}), pts = s0.pts, closed = s0.closed, items = s0.items;
    var gShape = mode === 'shape' && s0.given ? s0.given : null, gItems = mode === 'lines' && s0.given ? s0.given.items : [];
    var hist = [], sel = null, pend = null, tool = types[0], hover = null, drag = null, kbd = false, cursor = [Math.floor((D.cols - 1) / 2), Math.floor((D.rows - 1) / 2)];
    var subs = [], log = [], t0 = Date.now(), peeks = 0, note = '';

    function snap() { return { pts: pts.map(function (p) { return [p[0], p[1]]; }), closed: closed, items: items.map(function (i) { return { type: i.type, a: [i.a[0], i.a[1]], b: [i.b[0], i.b[1]] }; }), peeks: peeks }; }
    function get() { var st = gbState(cfg, snap()); st.log = log.slice(); return st; }
    function act(e) { e.ms = Date.now() - t0; log.push(e); if (log.length > 300) log.shift(); }
    function changed() { paint(); var st = get(); subs.forEach(function (f) { f(st); }); }
    function save() { hist.push(snap()); if (hist.length > 60) hist.shift(); }
    function idx(p) { for (var i = 0; i < pts.length; i++) if (same(pts[i], p)) return i; return -1; }
    function pegName(p) { return (p[0] + 1) + ' across, ' + (p[1] + 1) + ' down'; }

    /* nodes */
    var root = el('div', { 'class': 'g23gb gb-' + mode + (still ? ' gb-still' : ''), role: still ? 'img' : 'group', 'aria-label': still ? 'A peg board' : mode === 'lines' ? 'Peg board for lines and rays' : 'Peg board with a band' });
    var box = el('div', { 'class': 'gb-in' }), board = el('div', { 'class': 'gb-board' }), side = el('div', { 'class': 'gb-side' });
    var status = el('div', { 'class': 'gb-status', 'aria-live': 'polite' }), facts = el('div', { 'class': 'gb-facts', 'aria-live': 'polite' });
    var px = cellPx(D); board.style.width = (still ? Math.min(D.cols * 52, 300) : D.cols * px) + 'px'; board.style.setProperty('--gbcols', D.cols);
    box.appendChild(board); root.appendChild(box);
    function btn(text, aria, fn, cls) { return el('button', { type: 'button', 'class': 'gb-b' + (cls ? ' ' + cls : ''), 'aria-label': aria, onclick: function (e) { if (!locked) fn(e); } }, [text]); }
    var undoB, clearB, closeB, lenB = null, factB = null, toolBs = {};
    if (!still) {
      board.setAttribute('tabindex', '0'); board.setAttribute('role', 'application');
      board.setAttribute('aria-roledescription', 'peg board');
      board.setAttribute('aria-label', (mode === 'lines' ? 'Peg board, ' + D.cols + ' by ' + D.rows + '. Arrow keys move, Enter picks a peg: two pegs make a ' : 'Peg board, ' + D.cols + ' by ' + D.rows + '. Arrow keys move between pegs, Enter puts the band on a peg, Backspace undoes.') + (mode === 'lines' ? 'segment, ray or line.' : ''));
      if (mode === 'lines') {
        var trow = el('div', { 'class': 'gb-row gb-tools', role: 'group', 'aria-label': 'What to draw' });
        var TL = { segment: ['Segment', 'Line segment: stops at both pegs'], ray: ['Ray', 'Ray: starts at a peg and goes on for ever'], line: ['Line', 'Line: goes on for ever both ways'] };
        var ICO = { segment: '<line x1="5" y1="7" x2="25" y2="7"/><circle cx="5" cy="7" r="4"/><circle cx="25" cy="7" r="4"/>', ray: '<line x1="5" y1="7" x2="24" y2="7"/><circle cx="5" cy="7" r="4"/><path d="M30 7 21 2v10z"/>', line: '<line x1="6" y1="7" x2="24" y2="7"/><path d="M0 7 9 2v10zM30 7 21 2v10z"/>' };
        types.forEach(function (t) { toolBs[t] = btn('', TL[t][1], function () { if (tool === t) return; tool = t; act({ a: 'tool', t: t }); note = TL[t][1] + '.'; paint(); }, 'gb-seg'); toolBs[t].innerHTML = '<svg class="gb-ico" viewBox="0 0 30 14" aria-hidden="true" focusable="false">' + ICO[t] + '</svg>' + TL[t][0]; trow.appendChild(toolBs[t]); });
        if (types.length > 1) side.appendChild(trow);
      }
      undoB = btn('↶ Undo', 'Undo', function () { undo(); }, 'gb-back');
      clearB = btn('⟲ Clear', mode === 'lines' ? 'Take away everything you drew' : 'Take the band off', function () { clear(); }, 'gb-back');
      var row1 = el('div', { 'class': 'gb-row' }, [undoB, clearB]);
      if (mode === 'shape') { closeB = btn('Close shape', 'Close the band back to the first peg', function () { closeBand('btn'); }, 'gb-close'); row1.appendChild(closeB); }
      side.appendChild(row1);
      var row2 = el('div', { 'class': 'gb-row gb-peeks' });
      if (lm === 'toggle' && mode === 'shape') { lenB = btn('', '', function () { lensOn = !lensOn; if (lensOn) peeks++; act({ a: 'peek', what: 'lengths', on: lensOn }); changed(); }, 'gb-peek'); row2.appendChild(lenB); }
      if (ro === 'toggle') { factB = btn('', '', function () { factsOn = !factsOn; if (factsOn) peeks++; act({ a: 'peek', what: 'facts', on: factsOn }); changed(); }, 'gb-peek'); row2.appendChild(factB); }
      if (row2.children.length) side.appendChild(row2);
      side.appendChild(facts);
      box.appendChild(side);
      box.appendChild(status);
    }

    /* actions */
    function addPt(p, how) {
      if (pts.length >= 12) { note = 'That is 12 corners: the most for one band.'; paint(); return; }
      save(); pts.push([p[0], p[1]]); act({ a: 'add', p: [p[0], p[1]], by: how });
      note = pts.length === 1 ? 'The band starts on ' + pegName(p) + '. Tap the next peg.' : pts.length >= 3 ? 'Tap the first peg (the ringed one) to close the band.' : 'Tap the next peg.';
      changed();
    }
    function closeBand(how) {
      if (closed || pts.length < 3) return;
      save(); closed = true; sel = null; act({ a: 'close', by: how }); note = 'The band is closed.'; changed();
    }
    function moveVertex(i, q, how) {
      var from = pts[i]; save(); pts[i] = [q[0], q[1]]; sel = null;
      act({ a: 'move', i: i, from: [from[0], from[1]], to: [q[0], q[1]], by: how }); note = 'Corner moved to ' + pegName(q) + '.'; changed();
    }
    function pull(p, how) {
      if (pts.length >= 12) { note = 'That is 12 corners: the most for one band.'; paint(); return; }
      var best = -1, bc = Infinity;
      for (var i = 0; i < pts.length; i++) { var a = pts[i], b = pts[(i + 1) % pts.length], c = len(sub(p, a)) + len(sub(b, p)) - len(sub(b, a)); if (c < bc - 1e-9) { bc = c; best = i; } }
      save(); pts.splice(best + 1, 0, [p[0], p[1]]); act({ a: 'pull', p: [p[0], p[1]], side: best, by: how }); note = 'You pulled a side of the band over to ' + pegName(p) + '.'; changed();
    }
    function draw(a, b, how) {
      if (items.length >= 12) { note = 'That is a lot of lines. Undo one first.'; paint(); return; }
      if (items.some(function (i) { return i.type === tool && ((same(i.a, a) && same(i.b, b)) || (tool !== 'ray' && same(i.a, b) && same(i.b, a))); })) { note = 'That one is already drawn.'; paint(); return; }
      save(); items.push({ type: tool, a: [a[0], a[1]], b: [b[0], b[1]] }); act({ a: 'draw', type: tool, a: [a[0], a[1]], b: [b[0], b[1]], by: how });
      note = (tool === 'segment' ? 'Line segment' : tool === 'ray' ? 'Ray' : 'Line') + ' drawn.'; changed();
    }
    function undo() {
      if (pend || sel != null) { pend = null; sel = null; note = 'Let go.'; paint(); return; }
      if (!hist.length) return;
      var h = hist.pop(); pts = h.pts; closed = h.closed; items = h.items; act({ a: 'undo' }); note = 'Undone.'; changed();
    }
    function clear() {
      if (!pts.length && !items.length) return;
      save(); pts = []; closed = false; items = []; sel = null; pend = null; act({ a: 'clear' }); note = mode === 'lines' ? 'Cleared.' : 'The band is off. Tap a peg to start again.'; changed();
    }
    function tap(p, how) {
      if (locked || !pegOK(p, D, PS)) return;
      if (mode === 'lines') {
        if (!pend) { pend = [p[0], p[1]]; note = 'Starts at ' + pegName(p) + '. Now tap another peg.'; paint(); }
        else if (same(pend, p)) { pend = null; note = 'Let go.'; paint(); }
        else { var a = pend; pend = null; draw(a, p, how); }
        return;
      }
      var vi = idx(p);
      if (sel != null) {
        if (vi < 0) return moveVertex(sel, p, how);
        if (vi === sel) { sel = null; note = 'Let go.'; return paint(); }
        if (!closed && vi === 0 && pts.length >= 3) { sel = null; return closeBand(how); }
        sel = vi; note = 'Corner ' + (vi + 1) + ' picked up. Tap an empty peg to move it there.'; return paint();
      }
      if (vi < 0) { if (closed) pull(p, how); else addPt(p, how); return; }
      if (!closed && vi === 0 && pts.length >= 3) return closeBand(how);
      sel = vi; note = 'Corner ' + (vi + 1) + ' picked up. Tap an empty peg to move it there' + (how === 'key' ? ' (Escape lets go).' : '.'); paint();
    }

    /* pointer: tap a peg, drag a corner, drag from peg to peg */
    function pegAt(e) {
      var r = board.getBoundingClientRect(); if (!r.width) return null;
      return [clamp(Math.floor((e.clientX - r.left) / r.width * D.cols), 0, D.cols - 1), clamp(Math.floor((e.clientY - r.top) / r.height * D.rows), 0, D.rows - 1)];
    }
    if (!still) {
      board.addEventListener('pointerdown', function (e) {
        if (locked || drag || (e.button != null && e.button > 0)) return;
        var p = pegAt(e); if (!p) return;
        e.preventDefault(); kbd = false; cursor = p;
        try { board.focus({ preventScroll: true }); } catch (x) { /* old browsers */ }
        try { board.setPointerCapture(e.pointerId); } catch (x) { /* old browsers */ }
        drag = { id: e.pointerId, from: p, to: p, vi: mode === 'shape' ? idx(p) : -1, moved: false };
        root.classList.add('gb-dragging'); paint();
      });
      board.addEventListener('pointermove', function (e) {
        var p = pegAt(e); if (!p) return;
        if (!drag) { if (e.pointerType === 'mouse' && !locked && !same(p, hover)) { hover = p; paint(); } return; }
        if (e.pointerId !== drag.id) return;
        if (!same(p, drag.to)) { drag.to = p; drag.moved = true; paint(); }
      });
      var end = function (e) {
        if (!drag || e.pointerId !== drag.id) return;
        var d = drag; drag = null; root.classList.remove('gb-dragging');
        if (e.type === 'pointercancel') { paint(); return; }
        var p = d.to;
        if (!d.moved || same(d.from, p)) { tap(d.from, 'tap'); paint(); return; }
        if (!pegOK(p, D, PS)) { paint(); return; }
        if (mode === 'lines') { pend = null; draw(d.from, p, 'drag'); return; }
        if (d.vi >= 0) { if (idx(p) < 0) moveVertex(d.vi, p, 'drag'); else { note = 'Another corner is on that peg.'; paint(); } return; }
        if (!closed) { if (idx(d.from) < 0) addPt(d.from, 'drag'); tap(p, 'drag'); } else tap(p, 'drag');
      };
      board.addEventListener('pointerup', end); board.addEventListener('pointercancel', end);
      board.addEventListener('pointerleave', function () { if (hover) { hover = null; paint(); } });
      board.addEventListener('keydown', function (e) {
        if (locked) return;
        var mv = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
        if (mv) {
          e.preventDefault(); kbd = true;
          cursor = [clamp(cursor[0] + mv[0], 0, D.cols - 1), clamp(cursor[1] + mv[1], 0, D.rows - 1)];
          var vi = mode === 'shape' ? idx(cursor) : -1;
          note = 'Peg ' + pegName(cursor) + (!pegOK(cursor, D, PS) ? ' (no peg here)' : vi >= 0 ? ', corner ' + (vi + 1) + (vi === 0 && !closed && pts.length >= 3 ? ': Enter closes the band' : '') : '') + '.';
          paint(); return;
        }
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); kbd = true; tap(cursor, 'key'); paint(); }
        else if (e.key === 'Escape') { if (sel != null || pend) { e.preventDefault(); sel = null; pend = null; note = 'Let go.'; paint(); } }
        else if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); undo(); }
      });
      board.addEventListener('focus', function () { var fv = false; try { fv = board.matches(':focus-visible'); } catch (x) { fv = true; } if (fv) kbd = true; paint(); });
      board.addEventListener('blur', function () { kbd = false; paint(); });
    }

    /* painting */
    function factsHTML(st) {
      var rows = [];
      function row(k, v, wide) { rows.push('<div class="gb-fr' + (wide ? ' gb-fwide' : '') + '"><span>' + k + '</span><b>' + v + '</b></div>'); }
      if (mode === 'lines') {
        row('Drawn', st.items.length ? [st.segments && plural(st.segments, 'segment'), st.rays && plural(st.rays, 'ray'), st.lines && plural(st.lines, 'line')].filter(Boolean).join(', ') : 'nothing yet');
        row('Right angles', st.rightAngles);
        row('Parallel pairs', st.parallelPairs);
        var sm = st.angles.filter(function (a) { return a.type === 'smaller'; }).length, lg = st.angles.filter(function (a) { return a.type === 'larger'; }).length;
        if (sm || lg) row('Other angles', [sm && plural(sm, 'smaller than a right angle', 'smaller than a right angle'), lg && plural(lg, 'larger than a right angle', 'larger than a right angle')].filter(Boolean).join(', '));
        return rows.join('');
      }
      if (!st.pts.length) return '<div class="gb-fnote">Put the band on a peg to start.</div>';
      if (!st.closed) return '<div class="gb-fnote">The band is open (' + plural(st.pts.length, 'peg') + '). Close it to see the facts.</div>';
      if (st.kind === 'flat') return '<div class="gb-fnote">The band is flat: it has no inside. Move a corner.</div>';
      if (cfg.names && st.simple) row('Shape', st.kind);
      row('Sides', st.sides); row('Vertices', st.vertices);
      row('Right angles', st.rightAngles);
      row('Parallel pairs', st.parallelPairs);
      row('All sides equal', st.equalSides ? 'yes' : 'no');
      row('Perimeter', st.perimeterWhole ? st.perimeter + ' ' + unit : '≈' + (Math.round(st.perimeter * 10) / 10) + ' ' + unit + ' <small>(slanted sides: not whole ' + unit + ')</small>', !st.perimeterWhole);
      row('Area', st.area == null ? '<small>the band crosses itself</small>' : st.area + ' ' + sq, true);
      if (st.given && st.given.area != null) rows.push('<div class="gb-fr gb-fgiven"><span>Dashed shape</span><b>area ' + st.given.area + ', perimeter ' + (st.given.perimeterWhole ? st.given.perimeter : '≈' + (Math.round(st.given.perimeter * 10) / 10)) + '</b></div>');
      return rows.join('');
    }
    function paint() {
      var st = get(), shownPts = pts, preview = null, cl = closed;
      if (drag && drag.moved) {
        if (mode === 'shape' && drag.vi >= 0) { shownPts = pts.slice(); shownPts[drag.vi] = drag.to; }
        else preview = [drag.from, drag.to];
      } else if (hover && !locked) {
        if (mode === 'lines' && pend && !same(hover, pend)) preview = [pend, hover];
        else if (mode === 'shape' && sel == null && !closed && pts.length && idx(hover) < 0) preview = [pts[pts.length - 1], hover];
        else if (mode === 'shape' && sel != null && idx(hover) < 0) { shownPts = pts.slice(); shownPts[sel] = hover; }
      }
      var A = analyze(shownPts, cl), showMarks = factsOn && !still, labels = '';
      var marks = showMarks ? (mode === 'shape' ? cornerMarks(A.corners, cl) : []) : null;
      if (showMarks && mode === 'lines') {
        var all = gItems.concat(items), info = linesInfo(all, D);
        info.meets.forEach(function (m) {
          var a = all[m[0]], b = all[m[1]], I = lineIntersect(a, b); if (!I) return;
          var u = sub(a.b, a.a), v = sub(b.b, b.a);
          if (same(I, a.b) && a.type === 'segment') u = sub(a.a, a.b);
          if (same(I, b.b) && b.type === 'segment') v = sub(b.a, b.b);
          marks.push([[cx(I[0]), cx(I[1])], u, v]);
        });
      }
      if (lensOn && mode === 'shape' && shownPts.length > 1 && A.simple !== false) labels = lengthLabels(A.corners, cl, A.turn, D);
      var desc = still ? (mode === 'lines' ? 'A peg board with lines drawn on it' : pts.length ? 'A peg board with a band stretched over ' + plural(pts.length, 'peg') : 'A peg board') : null;
      board.innerHTML = boardSVG({ D: D, PS: PS, grid: !!cfg.grid, given: gShape, gitems: gItems, pts: shownPts, closed: cl, items: items, preview: preview, marks: marks, labels: labels, sel: sel, pend: pend, cursor: kbd && !locked && document.activeElement === board ? cursor : null, still: still || locked, aria: desc });
      root.classList.toggle('gb-locked', locked);
      if (still) { root.setAttribute('aria-label', desc); return; }
      facts.innerHTML = factsOn ? factsHTML(st) : '<div class="gb-fnote gb-off">Facts hidden.</div>';
      facts.hidden = ro === 'hide' && !factsOn;
      if (lenB) { lenB.textContent = (lensOn ? '🙈 Hide lengths' : '👀 Side lengths'); lenB.setAttribute('aria-pressed', lensOn ? 'true' : 'false'); lenB.setAttribute('aria-label', lensOn ? 'Hide the side lengths' : 'Show the side lengths'); lenB.hidden = locked; }
      if (factB) { factB.textContent = (factsOn ? '🙈 Hide facts' : '👀 Show facts'); factB.setAttribute('aria-pressed', factsOn ? 'true' : 'false'); factB.setAttribute('aria-label', factsOn ? 'Hide the facts' : 'Show the facts'); factB.hidden = locked; }
      Object.keys(toolBs).forEach(function (t) { toolBs[t].setAttribute('aria-pressed', tool === t ? 'true' : 'false'); toolBs[t].disabled = locked; });
      undoB.disabled = locked || (!hist.length && !pend && sel == null); clearB.disabled = locked || (!pts.length && !items.length);
      if (closeB) closeB.disabled = locked || closed || pts.length < 3;
      board.setAttribute('tabindex', locked ? '-1' : '0');
      side.classList.toggle('gb-side-locked', locked);
      var msg = note;
      if (!msg) {
        if (mode === 'lines') msg = items.length ? plural(items.length, 'thing') + ' drawn. Tap two pegs to draw another.' : 'Pick Segment, Ray or Line, then tap two pegs.';
        else if (!pts.length) msg = 'Tap a peg to start the band.';
        else if (!closed) msg = pts.length >= 3 ? 'Tap the first peg (the ringed one) to close the band.' : 'Tap the next peg.';
        else msg = 'Tap a corner to move it, or tap a peg to pull a side to it.';
      }
      status.textContent = locked ? '' : msg;
    }

    paint();
    return {
      node: root, get: get, onChange: function (f) { subs.push(f); },
      set: function (ex) {
        var st = gbState(cfg, ex || {});
        pts = st.pts.map(function (p) { return [p[0], p[1]]; }); closed = st.closed; items = st.items.map(function (i) { return { type: i.type, a: i.a.slice(), b: i.b.slice() }; });
        hist = []; sel = null; pend = null; drag = null; note = ''; act({ a: 'set' }); changed();
      },
      lock: function () { locked = true; sel = null; pend = null; drag = null; hover = null; root.classList.remove('gb-dragging'); paint(); },
      showNumbers: function () { if (still) return; factsOn = true; lensOn = mode === 'shape'; paint(); }
    };
  };
  T.geoboard.state = gbState;
  T.geoboard.analyze = function (pts, closed) { var a = analyze(pts, closed !== false); delete a.right; delete a.turn; return a; };

  /* ----------------- the shape sort ----------------- */
  T.shapesort = function (cfg0) {
    var cfg = copyCfg(cfg0), still = !!cfg.still, locked = still, S = ssSetup(cfg);
    var hm = still ? 'hide' : RO[String(cfg.readout != null ? cfg.readout : cfg.hints)] || 'hide', hintsOn = hm === 'show';
    var placed = ssState(cfg, {}).placed, hist = [], sel = null, subs = [], log = [], t0 = Date.now(), peeks = 0, note = '', drag = null, noClick = false;
    var boxes = S.multi && !S.venn;
    var A = S.bins[0], B = S.bins[1];
    var zones = S.venn ? [
      { id: 'a', set: [A.id], label: 'Only ' + A.label, short: 'Only ' + A.label },
      { id: 'ab', set: [A.id, B.id], label: 'Both ' + A.label + ' and ' + B.label, short: 'Both' },
      { id: 'b', set: [B.id], label: 'Only ' + B.label, short: 'Only ' + B.label },
      { id: 'none', set: [], label: 'Neither', short: 'Neither' }] : S.bins.map(function (b) { return { id: b.id, set: [b.id], label: b.label, short: b.label }; });

    function cp(p) { var o = {}; for (var k in p) o[k] = Array.isArray(p[k]) ? p[k].slice() : p[k]; return o; }
    function get() { var st = ssState(cfg, { placed: cp(placed), peeks: peeks }); st.log = log.slice(); return st; }
    function act(e) { e.ms = Date.now() - t0; log.push(e); if (log.length > 300) log.shift(); }
    function changed() { render(); var st = get(); subs.forEach(function (f) { f(st); }); }
    function shape(id) { for (var i = 0; i < S.shapes.length; i++) if (S.shapes[i].id === id) return S.shapes[i]; return null; }
    function zoneOf(id) {
      var v = placed[id]; if (v == null) return null;
      if (!S.multi) return v;
      if (S.venn) return v.length === 2 ? 'ab' : v.length === 0 ? 'none' : v[0] === A.id ? 'a' : 'b';
      return null;
    }
    function zoneById(z) { for (var i = 0; i < zones.length; i++) if (zones[i].id === z) return zones[i]; return null; }
    function cardName(s) { return s.alt || 'Shape ' + s.letter; }
    function hintText(s) { var f = s.facts; if (f.round) return 'curved'; if (!f.closed) return 'not closed'; return plural(f.sides, 'side') + ' · ' + f.rightAngles + ' ∟'; }
    function hintWords(s) { var f = s.facts; if (f.round) return 'curved, no corners'; if (!f.closed) return 'not closed'; return plural(f.sides, 'side') + ', ' + plural(f.rightAngles, 'right angle'); }

    var root = el('div', { 'class': 'g23ss' + (S.venn ? ' ss-venn-on' : '') + (still ? ' ss-still' : ''), role: still ? 'img' : 'group', 'aria-label': still ? 'Shapes to sort' : 'Sort the shapes' });
    var tray = el('div', { 'class': 'ss-tray', role: 'group', 'aria-label': 'Shapes to sort' });
    var area = el('div', { 'class': 'ss-area' + (S.venn ? ' ss-venn' : ' ss-boxes'), style: S.venn ? null : '--nb:' + Math.max(1, zones.length) });
    var status = el('div', { 'class': 'ss-status', 'aria-live': 'polite' }), ctl = el('div', { 'class': 'ss-ctl' });
    root.appendChild(tray); root.appendChild(area);
    var zoneEls = {};
    if (S.venn) {
      area.appendChild(el('div', { 'class': 'ss-oa', 'aria-hidden': 'true' }, [el('span', { 'class': 'ss-ol', text: A.label })]));
      area.appendChild(el('div', { 'class': 'ss-ob', 'aria-hidden': 'true' }, [el('span', { 'class': 'ss-ol', text: B.label })]));
    }
    zones.forEach(function (z, i) {
      var head = el('button', { type: 'button', 'class': 'ss-zb', 'aria-label': 'Put the shape in: ' + z.label + (zones.length < 10 ? ' (key ' + (i + 1) + ')' : '') }, [S.venn ? z.short : z.label]);
      var body = el('div', { 'class': 'ss-zbody' });
      var ze = el('div', { 'class': 'ss-zone ss-z-' + z.id, 'data-zone': z.id }, [head, body]);
      head.addEventListener('click', function (e) { e.stopPropagation(); if (!locked) zoneTap(z, 'tap'); });
      ze.addEventListener('click', function (e) { if (!locked && sel && e.target.closest && !e.target.closest('.ss-card')) zoneTap(z, 'tap'); });
      zoneEls[z.id] = { el: ze, body: body, head: head };
      area.appendChild(ze);
    });
    tray.addEventListener('click', function (e) { if (!locked && sel && e.target === tray) takeOut(sel, 'tap'); });
    var undoB = el('button', { type: 'button', 'class': 'ss-b ss-back', text: '↶ Undo', onclick: function () { if (locked || !hist.length) return; placed = hist.pop(); sel = null; act({ a: 'undo' }); note = 'Undone.'; changed(); } });
    var resetB = el('button', { type: 'button', 'class': 'ss-b ss-back', text: '⟲ Start again', onclick: function () { if (locked) return; var any = S.shapes.some(function (s) { return placed[s.id] != null; }); if (!any) return; hist.push(cp(placed)); S.shapes.forEach(function (s) { placed[s.id] = null; }); sel = null; act({ a: 'reset' }); note = 'All the shapes are back.'; changed(); } });
    var hintB = hm === 'toggle' ? el('button', { type: 'button', 'class': 'ss-b ss-peek', onclick: function () { if (locked) return; hintsOn = !hintsOn; if (hintsOn) peeks++; act({ a: 'peek', on: hintsOn }); changed(); } }) : null;
    if (!still) { ctl.appendChild(undoB); ctl.appendChild(resetB); if (hintB) ctl.appendChild(hintB); root.appendChild(el('div', { 'class': 'ss-foot' }, [ctl, status])); }

    function placeIn(id, z, how) {
      var s = shape(id); if (!s) return;
      hist.push(cp(placed)); if (hist.length > 60) hist.shift();
      if (boxes) {
        var arr = (placed[id] || []).slice(), at = arr.indexOf(z.id);
        if (at >= 0) { arr.splice(at, 1); act({ a: 'out', id: id, from: z.id, by: how }); note = cardName(s) + ' taken out of ' + z.label + '.'; }
        else { arr.push(z.id); act({ a: 'place', id: id, to: z.id, by: how }); note = cardName(s) + ' is in ' + z.label + '. It can go in more than one box.'; }
        arr = S.bins.map(function (b) { return b.id; }).filter(function (b) { return arr.indexOf(b) >= 0; });
        placed[id] = arr.length ? arr : null;
      } else {
        placed[id] = S.multi ? z.set.slice() : z.id; act({ a: 'place', id: id, to: z.id, by: how }); note = cardName(s) + ' is in: ' + z.label + '.'; sel = null;
      }
      changed();
    }
    function zoneTap(z, how) { if (!sel) { note = 'Tap a shape first, then a box.'; render(); return; } placeIn(sel, z, how); }
    function takeOut(id, how, fromZone) {
      var s = shape(id); if (!s || placed[id] == null) return;
      hist.push(cp(placed));
      if (boxes && fromZone) { var arr = placed[id].filter(function (b) { return b !== fromZone; }); placed[id] = arr.length ? arr : null; act({ a: 'out', id: id, from: fromZone, by: how }); }
      else { act({ a: 'out', id: id, from: S.multi ? (zoneOf(id) || placed[id].join('+')) : placed[id], by: how }); placed[id] = null; }
      sel = null; note = cardName(s) + ' is back with the other shapes.'; changed();
    }
    function cardEl(s, where) {
      var big = where === 'tray', px = big ? 62 : 46;
      var b = el('button', { type: 'button', 'class': 'ss-card' + (big ? '' : ' ss-small') + (sel === s.id ? ' ss-sel' : '') + (boxes && big && placed[s.id] ? ' ss-used' : ''), 'data-id': s.id, 'data-where': where, 'aria-pressed': sel === s.id ? 'true' : 'false', 'aria-label': cardName(s) + (hintsOn ? ': ' + hintWords(s) : '') + (placed[s.id] != null && where === 'tray' && boxes ? ', in ' + placed[s.id].length + (placed[s.id].length === 1 ? ' box' : ' boxes') : '') });
      b.innerHTML = shapeSVG(s, px, { pad: 15 }) + '<span class="ss-let" aria-hidden="true">' + s.letter + '</span>' + (boxes && big && placed[s.id] ? '<span class="ss-count" aria-hidden="true">' + placed[s.id].length + '</span>' : '') + (hintsOn ? '<span class="ss-hint">' + hintText(s) + '</span>' : '');
      if (still) { b.disabled = true; b.tabIndex = -1; return b; }
      b.addEventListener('click', function (e) {
        e.stopPropagation(); if (locked) return; if (noClick) { noClick = false; return; }
        sel = sel === s.id ? null : s.id; note = sel ? cardName(s) + ' picked up. Tap a box to put it in.' : 'Let go.'; render(); focusCard(s.id, where);
      });
      b.addEventListener('keydown', function (e) {
        if (locked) return;
        var n = +e.key;
        if (n >= 1 && n <= zones.length) { e.preventDefault(); sel = s.id; placeIn(s.id, zones[n - 1], 'key'); focusCard(s.id); }
        else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); takeOut(s.id, 'key', where !== 'tray' ? where : null); focusCard(s.id); }
        else if (e.key === 'Escape' && sel) { e.preventDefault(); sel = null; note = 'Let go.'; render(); focusCard(s.id, where); }
      });
      b.addEventListener('pointerdown', function (e) {
        if (locked || (e.button != null && e.button > 0)) return;
        drag = { id: s.id, where: where, x: e.clientX, y: e.clientY, pid: e.pointerId, moved: false, ghost: null, over: null, src: b };
        try { b.setPointerCapture(e.pointerId); } catch (x) { /* old browsers */ }
      });
      b.addEventListener('pointermove', function (e) {
        if (!drag || drag.pid !== e.pointerId) return;
        if (!drag.moved && Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) < 8) return;
        if (!drag.moved) {
          drag.moved = true; var r = b.getBoundingClientRect();
          drag.ghost = b.cloneNode(true); drag.ghost.className += ' ss-ghost'; drag.ghost.style.width = r.width + 'px'; drag.ghost.style.height = r.height + 'px';
          drag.dx = e.clientX - r.left; drag.dy = e.clientY - r.top; document.body.appendChild(drag.ghost); b.classList.add('ss-lifted'); root.classList.add('ss-dragging');
        }
        drag.ghost.style.left = (e.clientX - drag.dx) + 'px'; drag.ghost.style.top = (e.clientY - drag.dy) + 'px';
        var t = dropAt(e.clientX, e.clientY); if (t !== drag.over) { if (drag.over && zoneEls[drag.over]) zoneEls[drag.over].el.classList.remove('ss-over'); if (t === 'tray') tray.classList.add('ss-over'); else tray.classList.remove('ss-over'); if (t && zoneEls[t]) zoneEls[t].el.classList.add('ss-over'); drag.over = t; }
      });
      var end = function (e) {
        if (!drag || drag.pid !== e.pointerId) return;
        var d = drag; drag = null;
        if (d.ghost) d.ghost.remove(); b.classList.remove('ss-lifted'); root.classList.remove('ss-dragging'); tray.classList.remove('ss-over');
        if (d.over && zoneEls[d.over]) zoneEls[d.over].el.classList.remove('ss-over');
        if (!d.moved || e.type === 'pointercancel') return;
        noClick = true; setTimeout(function () { noClick = false; }, 0);
        var t = d.over;
        if (t === 'tray') { if (placed[d.id] != null) takeOut(d.id, 'drag', d.where !== 'tray' ? d.where : null); }
        else if (t) {
          var z = zoneById(t); if (!z) return;
          if (boxes) {
            var cur = (placed[d.id] || []).slice(); if (cur.indexOf(z.id) >= 0) return;
            hist.push(cp(placed)); if (d.where !== 'tray') cur = cur.filter(function (x) { return x !== d.where; });
            cur.push(z.id); placed[d.id] = S.bins.map(function (q) { return q.id; }).filter(function (q) { return cur.indexOf(q) >= 0; });
            var ev = { a: 'place', id: d.id, to: z.id, by: 'drag' }; if (d.where !== 'tray') ev.from = d.where; act(ev);
            note = cardName(shape(d.id)) + ' is in ' + z.label + '. It can go in more than one box.'; changed();
          } else if (zoneOf(d.id) !== z.id) placeIn(d.id, z, 'drag');
        }
      };
      b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end);
      return b;
    }
    function dropAt(x, y) {
      var e = document.elementFromPoint(x, y); if (!e || !root.contains(e)) return null;
      var z = e.closest('.ss-zone'); if (z) return z.getAttribute('data-zone');
      if (e.closest('.ss-tray')) return 'tray';
      return null;
    }
    function focusCard(id, where) {
      var list = root.querySelectorAll('.ss-card[data-id="' + id + '"]'), pick = null;
      for (var i = 0; i < list.length; i++) { if (where && list[i].getAttribute('data-where') === where) pick = list[i]; }
      pick = pick || list[0]; if (pick) try { pick.focus({ preventScroll: true }); } catch (x) { /* old browsers */ }
    }
    function render() {
      var act0 = document.activeElement, fid = act0 && act0.getAttribute && root.contains(act0) && act0.getAttribute('data-id'), fw = fid && act0.getAttribute('data-where');
      tray.innerHTML = ''; Object.keys(zoneEls).forEach(function (k) { zoneEls[k].body.innerHTML = ''; });
      S.shapes.forEach(function (s) {
        if (boxes) { tray.appendChild(cardEl(s, 'tray')); (placed[s.id] || []).forEach(function (bid) { zoneEls[bid].body.appendChild(cardEl(s, bid)); }); return; }
        var z = zoneOf(s.id);
        if (z == null) tray.appendChild(cardEl(s, 'tray')); else zoneEls[z].body.appendChild(cardEl(s, z));
      });
      if (!tray.children.length) tray.appendChild(el('div', { 'class': 'ss-empty', text: 'All sorted.' }));
      root.classList.toggle('ss-locked', locked); root.classList.toggle('ss-picking', !!sel);
      Object.keys(zoneEls).forEach(function (k) { zoneEls[k].head.disabled = locked || still; });
      if (!still) {
        undoB.disabled = locked || !hist.length; resetB.disabled = locked || !S.shapes.some(function (s) { return placed[s.id] != null; });
        if (hintB) { hintB.textContent = hintsOn ? '🙈 Hide clues' : '👀 Clues'; hintB.setAttribute('aria-pressed', hintsOn ? 'true' : 'false'); hintB.setAttribute('aria-label', hintsOn ? 'Hide the clues' : 'Show clues: sides and right angles'); hintB.hidden = locked; }
        ctl.hidden = locked;
        var left = S.shapes.filter(function (s) { return placed[s.id] == null; }).length;
        status.textContent = locked ? '' : note || (left ? (boxes ? 'Drag each shape into every box it fits, or tap a shape and then a box.' : 'Drag each shape into a box, or tap a shape and then a box.') : 'Every shape has a place.');
      }
      if (locked) [].forEach.call(root.querySelectorAll('.ss-card'), function (c) { c.disabled = true; });
      if (fid && !locked) focusCard(fid, fw);
    }
    render();
    return {
      node: root, get: get, onChange: function (f) { subs.push(f); },
      set: function (ex) { var st = ssState(cfg, ex || {}); placed = st.placed; hist = []; sel = null; note = ''; act({ a: 'set' }); changed(); },
      lock: function () { locked = true; sel = null; render(); }
    };
  };
  T.shapesort.state = ssState;

  /* ----------------- still pictures ----------------- */
  var FIG = {
    geoboard: function (pts, opts) {
      var o = {}, k, src = pts && !Array.isArray(pts) && typeof pts === 'object' ? pts : opts || {};
      for (k in src) o[k] = src[k];
      if (Array.isArray(pts)) o.pts = pts;
      var D = dims(o), PS = pegSet(o), sh = shapeIn(o.pts != null ? o.pts : o.start, o.closed), p = cleanPts(sh.pts, D, PS), c = sh.closed && p.length >= 3;
      var gs = o.given && !(Array.isArray(o.given) && o.given[0] && o.given[0].type) && !o.given.items ? shapeIn(o.given) : null;
      var items = normItems(o.items, D, PS), alt = o.alt || (items.length ? 'A peg board with lines drawn on it' : p.length ? 'A peg board with a band stretched over ' + plural(p.length, 'peg') : 'A peg board');
      var gi = Array.isArray(o.given) && o.given[0] && o.given[0].type ? normItems(o.given, D, null) : o.given && o.given.items ? normItems(o.given.items, D, null) : [];
      var svg = boardSVG({ D: D, PS: PS, grid: !!o.grid, given: gs && gs.pts.length ? { pts: cleanPts(gs.pts, D, null), closed: gs.closed } : null, gitems: gi, pts: p, closed: c, items: items, still: true });
      return '<figure class="g23gb gb-still gb-fig" role="img" aria-label="' + esc(alt) + '"><div class="gb-board" style="width:' + Math.min(D.cols * 52, 300) + 'px">' + svg + '</div>' + (o.caption ? '<figcaption>' + esc(o.caption) + '</figcaption>' : '') + '</figure>';
    },
    shape: function (pts, opts) {
      var o = {}, k, src = pts && !Array.isArray(pts) && typeof pts === 'object' ? pts : opts || {};
      for (k in src) o[k] = src[k];
      if (Array.isArray(pts)) o.pts = pts;
      var px = o.px || (o.labels ? 170 : 120), alt = o.alt || (o.round ? 'A curved shape' : o.open ? 'A figure that is not closed' : 'A shape');
      return '<figure class="ss-fig" role="img" aria-label="' + esc(alt) + '">' + shapeSVG({ pts: o.pts || [], open: !!o.open, round: !!o.round }, px, { labels: o.labels, marks: o.marks, grid: o.grid, fit: true, split: o.split, center: o.centerLabel != null ? o.centerLabel : null }) + (o.caption ? '<figcaption>' + esc(o.caption) + '</figcaption>' : '') + '</figure>';
    },
    angle: angleFig,
    solid: solidFig
  };

  /* an angle: two arms from a vertex (never a measure) */
  var INKC = '#254761', FILLC = 'rgba(108,155,198,.28)';
  function angleFig(opts) {
    var o = opts || {}, right = !!o.right, open = right ? 90 : isNum(+o.open) && o.open != null ? +o.open : 60, rot = +o.rotate || 0;
    var arms = Array.isArray(o.arms) ? o.arms : [1, 1], la = Math.max(0.2, +arms[0] || 1), lb = Math.max(0.2, +(arms[1] != null ? arms[1] : arms[0]) || 1);
    var lab = Array.isArray(o.labels) ? { a: o.labels[0], vertex: o.labels[1], b: o.labels[2] } : o.labels || {};
    var rad = Math.PI / 180, d1 = rot * rad, d2 = (rot + open) * rad, L = 100;
    var V = [0, 0], A = [Math.cos(d1) * la * L, -Math.sin(d1) * la * L], B = [Math.cos(d2) * lb * L, -Math.sin(d2) * lb * L];
    // sizes below are in screen px (divided by the scale sc), so marks and letters look the same at any px
    var xs = [V[0], A[0], B[0]], ys = [V[1], A[1], B[1]], px = o.px || 140, padPx = 24;
    var rw = Math.max.apply(null, xs) - Math.min.apply(null, xs), rh = Math.max.apply(null, ys) - Math.min.apply(null, ys);
    var sc = (px - 2 * padPx) / Math.max(rw, rh, 1), pad = padPx / sc;
    var x0 = Math.min.apply(null, xs) - pad, x1 = Math.max.apply(null, xs) + pad, y0 = Math.min.apply(null, ys) - pad, y1 = Math.max.apply(null, ys) + pad;
    var W = x1 - x0, H = y1 - y0, sw = 2.8 / sc, gap = 14 / sc;
    var stroke = 'stroke:' + INKC + ';stroke-width:' + f1(sw) + ';stroke-linecap:round;stroke-linejoin:round;fill:none';
    var out = '<svg class="ss-svg" viewBox="' + f1(x0) + ' ' + f1(y0) + ' ' + f1(W) + ' ' + f1(H) + '" width="' + Math.round(W * sc) + '" height="' + Math.round(H * sc) + '" aria-hidden="true" focusable="false">';
    var mk = o.mark === false ? false : right || (!!o.mark && Math.abs(open - 90) < 1e-6);
    if (o.arc && !mk) { var r = 24 / sc, p1 = [Math.cos(d1) * r, -Math.sin(d1) * r], p2 = [Math.cos(d2) * r, -Math.sin(d2) * r], big = ((open % 360) + 360) % 360 > 180 ? 1 : 0; out += '<path d="M' + f1(p1[0]) + ' ' + f1(p1[1]) + ' A' + f1(r) + ' ' + f1(r) + ' 0 ' + big + ' 0 ' + f1(p2[0]) + ' ' + f1(p2[1]) + '" style="stroke:#1F7A52;stroke-width:' + f1(sw * 0.7) + ';fill:none"/>'; }
    if (mk) { var q = 15 / sc, u = [Math.cos(d1), -Math.sin(d1)], v = [Math.cos(d2), -Math.sin(d2)]; out += '<polyline points="' + f1(u[0] * q) + ',' + f1(u[1] * q) + ' ' + f1((u[0] + v[0]) * q) + ',' + f1((u[1] + v[1]) * q) + ' ' + f1(v[0] * q) + ',' + f1(v[1] * q) + '" style="stroke:#1F7A52;stroke-width:' + f1(sw * 0.7) + ';fill:rgba(31,122,82,.12)"/>'; }
    out += '<polyline points="' + f1(A[0]) + ',' + f1(A[1]) + ' 0,0 ' + f1(B[0]) + ',' + f1(B[1]) + '" style="' + stroke + '"/>';
    if (o.rays) [[A, d1], [B, d2]].forEach(function (e) { var P0 = e[0], dd = e[1], h = 12 / sc, s1 = dd + Math.PI - 0.45, s2 = dd + Math.PI + 0.45; out += '<polyline points="' + f1(P0[0] + Math.cos(s1) * h) + ',' + f1(P0[1] - Math.sin(s1) * h) + ' ' + f1(P0[0]) + ',' + f1(P0[1]) + ' ' + f1(P0[0] + Math.cos(s2) * h) + ',' + f1(P0[1] - Math.sin(s2) * h) + '" style="' + stroke + '"/>'; });
    if (o.dot) out += '<circle cx="0" cy="0" r="' + f1(sw * 1.4) + '" style="fill:' + INKC + '"/>';
    var fs = 15 / sc, txt = function (t, x, y) { return t == null || t === '' ? '' : '<text text-anchor="middle" x="' + f1(x) + '" y="' + f1(y + fs * 0.35) + '" style="font:900 ' + f1(fs) + 'px Nunito Sans,system-ui,sans-serif;fill:#1F2A37">' + esc(t) + '</text>'; };
    var bis = (rot + open / 2) * rad + Math.PI; // the vertex letter sits outside the opening
    out += txt(lab.vertex, Math.cos(bis) * gap, -Math.sin(bis) * gap);
    out += txt(lab.a, A[0] + Math.cos(d1) * gap, A[1] - Math.sin(d1) * gap) + txt(lab.b, B[0] + Math.cos(d2) * gap, B[1] - Math.sin(d2) * gap);
    out += '</svg>';
    return '<figure class="ss-fig" role="img" aria-label="' + esc(o.alt || (mk ? 'An angle with a right-angle mark' : 'An angle')) + '">' + out + (o.caption ? '<figcaption>' + esc(o.caption) + '</figcaption>' : '') + '</figure>';
  }

  /* a solid: an oblique line drawing in a 100 × 100 box; dashed back edges */
  var SOLID = { cube: 'cube', prism: 'prism', 'rectangular prism': 'prism', box: 'prism', cuboid: 'prism', cylinder: 'cylinder', cone: 'cone', sphere: 'sphere', ball: 'sphere',
    pyramid: 'pyramid', 'square pyramid': 'pyramid', 'triangular prism': 'tprism', tprism: 'tprism' };
  function solidFig(kind, opts) {
    if (kind && typeof kind === 'object') { opts = kind; kind = opts.kind; }
    var o = opts || {}, k = SOLID[String(kind || '').toLowerCase()] || 'cube', px = o.px || 120, hid = o.hidden !== false, fill = o.fill !== false;
    var E = 'stroke:' + INKC + ';stroke-width:2.6;stroke-linejoin:round;stroke-linecap:round;fill:none', D = 'stroke:' + INKC + ';stroke-width:1.6;stroke-dasharray:4 3.5;stroke-linecap:round;fill:none;opacity:.75';
    function pts(a) { return a.map(function (p) { return p[0] + ',' + p[1]; }).join(' '); }
    function face(a, shade) { return fill ? '<polygon points="' + pts(a) + '" style="fill:rgba(108,155,198,' + shade + ');stroke:none"/>' : ''; }
    function seg(a, dashed) { return dashed && !hid ? '' : '<polyline points="' + pts(a) + '" style="' + (dashed ? D : E) + '"/>'; }
    function shade(d, s) { return fill ? '<path d="' + d + '" style="fill:rgba(108,155,198,' + s + ');stroke:none"/>' : ''; }
    function boxOf(x, y, w, h, dx, dy) {
      var f = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], b = f.map(function (p) { return [p[0] + dx, p[1] - dy]; });
      return face(f, 0.3) + face([f[0], b[0], b[1], f[1]], 0.16) + face([f[1], b[1], b[2], f[2]], 0.42) +
        seg([b[0], b[3]], true) + seg([b[3], b[2]], true) + seg([f[3], b[3]], true) +
        seg(f.concat([f[0]])) + seg([f[0], b[0], b[1], f[1]]) + seg([b[1], b[2], f[2]]);
    }
    var g = '';
    if (k === 'cube') g = boxOf(16, 36, 48, 48, 20, 20);
    else if (k === 'prism') g = boxOf(8, 44, 62, 38, 22, 20);
    else if (k === 'tprism') {
      var f = [[10, 82], [52, 82], [31, 46]], b = f.map(function (p) { return [p[0] + 36, p[1] - 22]; });
      g = face(f, 0.3) + face([f[1], b[1], b[2], f[2]], 0.42) + seg([f[0], b[0]], true) + seg([b[0], b[1]], true) + seg([b[0], b[2]], true) +
        seg(f.concat([f[0]])) + seg([f[2], b[2], b[1], f[1]]);
    } else if (k === 'pyramid') {
      var q = [[12, 80], [64, 80], [88, 62], [36, 62]], t = [50, 10];
      g = face([q[0], q[1], t], 0.3) + face([q[1], q[2], t], 0.42) + seg([q[2], q[3], q[0]], true) + seg([q[3], t], true) +
        seg([q[0], q[1], q[2]]) + seg([q[0], t, q[1]]) + seg([q[2], t]);
    } else if (k === 'cylinder') {
      g = shade('M22 22 V78 A28 9 0 0 0 78 78 V22 Z', 0.34) + (fill ? '<ellipse cx="50" cy="22" rx="28" ry="9" style="fill:rgba(108,155,198,.16);stroke:none"/>' : '') +
        '<ellipse cx="50" cy="22" rx="28" ry="9" style="' + E + '"/>' + '<path d="M22 22 V78 M78 22 V78 M22 78 A28 9 0 0 0 78 78" style="' + E + '"/>' + (hid ? '<path d="M22 78 A28 9 0 0 1 78 78" style="' + D + '"/>' : '');
    } else if (k === 'cone') {
      g = shade('M50 10 L20 78 A30 9 0 0 0 80 78 Z', 0.32) + '<path d="M20 78 L50 10 L80 78 A30 9 0 0 1 20 78" style="' + E + '"/>' + (hid ? '<path d="M20 78 A30 9 0 0 1 80 78" style="' + D + '"/>' : '');
    } else if (k === 'sphere') {
      g = (fill ? '<circle cx="50" cy="50" r="36" style="fill:rgba(108,155,198,.3);stroke:none"/><ellipse cx="38" cy="36" rx="10" ry="7" style="fill:rgba(255,255,255,.55);stroke:none"/>' : '') +
        '<circle cx="50" cy="50" r="36" style="' + E + '"/><path d="M14 50 A36 10 0 0 0 86 50" style="' + E.replace('2.6', '1.6') + '"/>' + (hid ? '<path d="M14 50 A36 10 0 0 1 86 50" style="' + D + '"/>' : '');
    }
    var svg = '<svg class="ss-svg" viewBox="0 0 100 92" width="' + px + '" height="' + Math.round(px * 0.92) + '" aria-hidden="true" focusable="false">' + g + '</svg>';
    return '<figure class="ss-fig" role="img" aria-label="' + esc(o.alt || 'A solid shape') + '">' + svg + (o.caption ? '<figcaption>' + esc(o.caption) + '</figcaption>' : '') + '</figure>';
  }
  // added to whatever G23Fig already holds (and again once every script has run)
  function mergeFig() { var F = window.G23Fig = window.G23Fig || {}; F.geoboard = FIG.geoboard; F.shape = FIG.shape; F.angle = FIG.angle; F.solid = FIG.solid; }
  mergeFig();
  if (typeof document !== 'undefined' && document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mergeFig);
})();
