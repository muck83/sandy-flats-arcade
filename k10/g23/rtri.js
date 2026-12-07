/* Right triangle for Grade 10 (Right-triangle trigonometry, g10-trig). Trigonometry built from similarity
   (curriculum/k10/MANIPULATIVES-RESEARCH.md, Grade 10): a right triangle with a dilation slider (the triangle grows from
   the reference angle's vertex, earlier sizes stay as dashed outlines) and a live ratio table, so a student sees that
   opposite ÷ hypotenuse stays the same for a given angle whatever the size; an angle slider that changes the ratios
   (and a Record button, so students build their own small sine table); tap an angle (A or B) and the labels opposite and
   adjacent re-assign while the hypotenuse stays put; tap a side to name it; any orientation (rot, flip), so "opposite"
   is not always the vertical side. The model and the symbols change together: every size or angle change rewrites the
   ratio lines ("opp ÷ hyp = 3 ÷ 5 = 0.60").
   Vertices: A and B are the acute angles, C the right angle. Side a = BC (opposite A), b = AC (adjacent to A), c = AB
   (the hypotenuse). The reference angle θ is at A unless ref is 'B'.
   G23Tools.rtri(cfg) -> { node, get(), set(example), lock(), onChange(fn) }
   cfg.legs: [opp, adj] side lengths for angle A at size 1 (a Pythagorean family such as [3, 4]); or
   cfg.angle: angle A in degrees (then the hypotenuse is k units long).  cfg.k: the size (scale factor or hypotenuse).
   cfg.size: { min, max, step } shows the dilation slider.  cfg.turn: { min, max, step } shows the angle slider (angle mode).
   cfg.ref: 'A' | 'B'.  cfg.tap: true lets the student tap an angle to stand at it (relabels).
   cfg.pick: true lets the student tap a side; get().picked is that side's role from the current angle.
   cfg.roles: true | false (label sides opposite, adjacent, hypotenuse and colour them).  cfg.lengths: true | false.
   cfg.text: { a, b, c } replaces a side's printed length ('x', '?', '12 m').  cfg.angleText: what the reference angle's arc
   shows ('θ', '40°'; default θ, or the degrees in angle mode).  cfg.otherText: text at the other acute angle.
   cfg.letters: true prints A, B, C at the vertices.  cfg.rot: turn the drawing (degrees).  cfg.flip: mirror it.
   cfg.ratios: [] | ['oh', 'ah', 'oa'] (unnamed side ratios) | ['sin', 'cos', 'tan'] (named) for the live table.
   cfg.record: true adds a Record button and a table of recorded rows.  cfg.ghosts: false hides earlier sizes.
   cfg.still: a picture only.  cfg.W, cfg.H: the drawing's size (default 360 x 230).
   get() -> { angle (A, in degrees), ref, refAngle (the angle stood at), k, opp, adj, hyp (for the angle stood at),
     a, b, c, oh, ah, oa (ratios to 2 d.p.), sizes: [sizes visited], angles: [angles visited], recorded: [{ angle, k, oh, ah, oa }],
     picked: 'opp'|'adj'|'hyp'|null, pickedSide: 'a'|'b'|'c'|null, taps, peeks, log }
   set(example) accepts { k, angle, ref, pick, sizes: [visit these sizes in turn], angles: [...], recorded: [[angle, k], ...] }.
   G23Tools.rtri.state(cfg, example): the same state get() would report, with no DOM (for g23/tools/validate.js).
   G23Fig.rtri(cfg): a still picture (HTML string, no DOM needed).  G23Fig.trigtable({ angles, fns }): a small table of
   sin, cos and tan to 4 decimal places (no calculator needed to look a value up). G23Trig: the helpers (tv: a table value). */
(function () {
  'use strict';
  var D2R = Math.PI / 180, MINUS = '−';
  var COL = { opp: '#C2571A', adj: '#1F6FB2', hyp: '#7A3E9D', ink: '#2B3A4A', soft: '#9AA5B1', ang: '#B03A2E' };
  var ROLE = { opp: 'opposite', adj: 'adjacent', hyp: 'hypotenuse' }, SHORT = { opp: 'opp', adj: 'adj', hyp: 'hyp' };
  function r2(x) { return Math.round(x * 100) / 100; }
  function fmt(x) { var r = Math.round(x * 10) / 10; return Math.abs(r - Math.round(r)) < 1e-9 ? String(Math.round(r)) : r.toFixed(1); }
  function f2(x) { return (Math.round(x * 100) / 100).toFixed(2); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function uniq(list) { var out = []; list.forEach(function (x) { if (out.indexOf(x) < 0) out.push(x); }); return out; }
  // a four-figure table value: what a student reads from the table
  function tv(fn, deg) { return +Math[fn](deg * D2R).toFixed(4); }
  window.G23Trig = { tv: tv, D2R: D2R, deg: function (rad) { return rad / D2R; } };

  /* ================= the model: pure, no DOM ================= */
  function model(cfg, ex) {
    cfg = cfg || {}; ex = ex || {};
    var legs = cfg.legs, turn = cfg.turn, size = cfg.size;
    var angle = legs ? Math.atan2(legs[0], legs[1]) / D2R : +(cfg.angle != null ? cfg.angle : 40);
    var k = +(cfg.k != null ? cfg.k : (size ? size.min : legs ? 1 : 10)), ref = cfg.ref === 'B' ? 'B' : 'A';
    var sizes = [k], angles = [angle], recorded = [], taps = 0, picked = null;
    function clampK(v) { if (!size) return v; return Math.max(size.min, Math.min(size.max, Math.round(v / (size.step || 1)) * (size.step || 1))); }
    function clampA(v) { if (!turn || legs) return angle; return Math.max(turn.min, Math.min(turn.max, Math.round(v / (turn.step || 1)) * (turn.step || 1))); }
    (ex.sizes || []).forEach(function (v) { k = clampK(+v); sizes.push(k); });
    (ex.angles || []).forEach(function (v) { angle = clampA(+v); angles.push(angle); });
    (ex.recorded || []).forEach(function (r) { var a = Array.isArray(r) ? r : [r.angle, r.k]; if (a[0] != null) { angle = clampA(+a[0]); angles.push(angle); } if (a[1] != null) { k = clampK(+a[1]); sizes.push(k); } recorded.push(row(angle, k)); });
    if (ex.angle != null) { angle = clampA(+ex.angle); angles.push(angle); }
    if (ex.k != null) { k = clampK(+ex.k); sizes.push(k); }
    if (ex.ref) { if ((ex.ref === 'B' ? 'B' : 'A') !== ref) taps++; ref = ex.ref === 'B' ? 'B' : 'A'; }
    if (ex.pick) picked = ex.pick;
    function sidesAt(ang, kk) { if (legs) return { a: kk * legs[0], b: kk * legs[1], c: kk * Math.sqrt(legs[0] * legs[0] + legs[1] * legs[1]) }; return { a: kk * Math.sin(ang * D2R), b: kk * Math.cos(ang * D2R), c: kk }; }
    function row(ang, kk) { var s = sidesAt(ang, kk); return { angle: r2(ang), k: kk, oh: r2(s.a / s.c), ah: r2(s.b / s.c), oa: r2(s.a / s.b) }; }
    var s = sidesAt(angle, k), A = ref === 'A';
    var role = { a: A ? 'opp' : 'adj', b: A ? 'adj' : 'opp', c: 'hyp' };
    var opp = A ? s.a : s.b, adj = A ? s.b : s.a;
    return { angle: r2(angle), ref: ref, refAngle: r2(A ? angle : 90 - angle), k: k, a: s.a, b: s.b, c: s.c, opp: opp, adj: adj, hyp: s.c,
      oh: r2(opp / s.c), ah: r2(adj / s.c), oa: r2(opp / adj), role: role,
      sizes: uniq(sizes), angles: uniq(angles.map(r2)), recorded: recorded, picked: picked ? (role[picked] || picked) : null, pickedSide: picked && role[picked] ? picked : null,
      taps: taps, peeks: 0, log: [] };
  }

  /* ================= label layout: pure geometry (G23Trig.layout, shared with the g10-trig whiteboards) =================
     The rules every triangle picture follows:
     - a side's label sits at the side's midpoint, pushed out along the side's outward normal by a fixed gap;
     - an angle's label sits on the angle's bisector, inside the angle, just beyond its arc (the arc's radius scales with
       the shorter side next to the angle); if the angle is too narrow for the label, it goes just outside the vertex;
     - the right-angle mark is sized to the legs and nothing is placed inside it;
     - a triangle is fitted to its box with its labels, keeping its true shape, unless an acute angle is under 15°: then
       it is drawn at 15° and marked "not to scale";
     - resolve(): once placed, a label that overlaps a line, an earlier label or the edge of the picture is pushed further
       along its direction, then made one font step smaller, and as a last resort put in the least crowded place tried. */
  var LAY = (function () {
    var MIN_ANG = 15;
    function sub(p, q) { return [p[0] - q[0], p[1] - q[1]]; }
    function len(v) { return Math.sqrt(v[0] * v[0] + v[1] * v[1]); }
    function unitv(v) { var L = len(v) || 1; return [v[0] / L, v[1] / L]; }
    // a text's box: width from the number of characters (k: the font's average character width in ems)
    function textW(t, size, k) { return Math.max(1, String(t).length) * size * (k || 0.6); }
    // half the extent of a w x h box along the unit direction d
    function ext(d, w, h) { return Math.abs(d[0]) * w / 2 + Math.abs(d[1]) * h / 2; }
    // an acute angle as drawn: its true size unless thinner than MIN_ANG
    function clampAngle(deg) { var d = Math.max(MIN_ANG, Math.min(90 - MIN_ANG, deg)); return { deg: d, clamped: Math.abs(d - deg) > 0.25 }; }
    // the outward normal of side PQ (pointing away from O, the opposite vertex) and its midpoint
    function outward(P, Q, O) {
      var d = unitv(sub(Q, P)), n = [-d[1], d[0]], M = [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2];
      if ((O[0] - M[0]) * n[0] + (O[1] - M[1]) * n[1] > 0) n = [-n[0], -n[1]];
      return { M: M, n: n };
    }
    // the corner at V between the rays to P1 and P2
    function corner(V, P1, P2) {
      var a1 = unitv(sub(P1, V)), a2 = unitv(sub(P2, V)), dot = Math.max(-1, Math.min(1, a1[0] * a2[0] + a1[1] * a2[1]));
      return { V: V, a1: a1, a2: a2, bis: unitv([a1[0] + a2[0], a1[1] + a2[1]]), half: Math.acos(dot) / 2, short: Math.min(len(sub(P1, V)), len(sub(P2, V))), sweep: a1[0] * a2[1] - a1[1] * a2[0] > 0 ? 1 : 0 };
    }
    function arcR(c, f, lo, hi) { return Math.max(lo, Math.min(hi, c.short * f)); }
    // points along an arc (for collision checks)
    function arcPts(c, r, n) {
      var t0 = Math.atan2(c.a1[1], c.a1[0]), t1 = Math.atan2(c.a2[1], c.a2[0]), dt = t1 - t0;
      while (dt > Math.PI) dt -= 2 * Math.PI; while (dt < -Math.PI) dt += 2 * Math.PI;
      var out = []; for (var i = 0; i <= n; i++) { var t = t0 + dt * i / n; out.push([c.V[0] + r * Math.cos(t), c.V[1] + r * Math.sin(t)]); }
      return out;
    }
    // distance from V along dir to the segment PQ (Infinity if the ray misses it)
    function rayHit(V, dir, P, Q) {
      var e = sub(Q, P), den = dir[0] * e[1] - dir[1] * e[0]; if (Math.abs(den) < 1e-9) return Infinity;
      var w = sub(P, V), t = (w[0] * e[1] - w[1] * e[0]) / den, u = (w[0] * dir[1] - w[1] * dir[0]) / den;
      return t > 0 && u >= -1e-9 && u <= 1 + 1e-9 ? t : Infinity;
    }
    // an angle label's spec: inside the angle beyond the arc when it fits before the opposite side, else just outside
    function angleSpec(c, r, w, h, gap, oppP, oppQ, oppHalf) {
      var e = ext(c.bis, w, h), d = r + gap + e;
      [c.a1, c.a2].forEach(function (a) { d = Math.max(d, (ext([-a[1], a[0]], w, h) + gap) / Math.max(0.05, Math.sin(c.half))); });
      var room = rayHit(c.V, c.bis, oppP, oppQ) - (oppHalf || 0) - gap - e - d;
      if (room >= 0) return { ax: c.V[0], ay: c.V[1], dx: c.bis[0], dy: c.bis[1], gap: d - e, w: w, h: h, nudges: Math.floor(room / 3), inside: true };
      return { ax: c.V[0], ay: c.V[1], dx: -c.bis[0], dy: -c.bis[1], gap: gap + 2, w: w, h: h, nudges: 12, inside: false };
    }
    // a side label's spec: midpoint, outward normal, fixed gap from the line's edge
    function sideSpec(P, Q, O, w, h, gap) { var o = outward(P, Q, O); return { ax: o.M[0], ay: o.M[1], dx: o.n[0], dy: o.n[1], gap: gap, w: w, h: h, nudges: 12 }; }
    // does segment s = [x1, y1, x2, y2, margin] touch box b = { x, y (centre), w, h }? (Liang-Barsky against the box grown by the margin)
    function segHit(s, b) {
      var m = s[4] || 0, x0 = b.x - b.w / 2 - m, x1 = b.x + b.w / 2 + m, y0 = b.y - b.h / 2 - m, y1 = b.y + b.h / 2 + m;
      var dx = s[2] - s[0], dy = s[3] - s[1], t0 = 0, t1 = 1, p = [-dx, dx, -dy, dy], q = [s[0] - x0, x1 - s[0], s[1] - y0, y1 - s[1]];
      for (var i = 0; i < 4; i++) {
        if (p[i] === 0) { if (q[i] < 0) return false; continue; }
        var t = q[i] / p[i];
        if (p[i] < 0) { if (t > t1) return false; if (t > t0) t0 = t; } else { if (t < t0) return false; if (t < t1) t1 = t; }
      }
      return true;
    }
    function boxHit(a, b, m) { return Math.abs(a.x - b.x) < (a.w + b.w) / 2 + m && Math.abs(a.y - b.y) < (a.h + b.h) / 2 + m; }
    function inside(b, B) { return b.x - b.w / 2 >= B[0] - 1e-6 && b.x + b.w / 2 <= B[2] + 1e-6 && b.y - b.h / 2 >= B[1] - 1e-6 && b.y + b.h / 2 <= B[3] + 1e-6; }
    function clampIn(b, B) {
      if (b.w <= B[2] - B[0]) b.x = Math.max(B[0] + b.w / 2, Math.min(B[2] - b.w / 2, b.x));
      if (b.h <= B[3] - B[1]) b.y = Math.max(B[1] + b.h / 2, Math.min(B[3] - b.h / 2, b.y));
      return b;
    }
    /* resolve(labels, segs, bounds, opt): the bounds check, pure (unit-checked in Node).
       labels: [{ ax, ay (anchor), dx, dy (unit direction), gap, w, h, nudges }]: the box's centre starts at
         anchor + direction × (gap + the box's half-extent along the direction), so its near edge is gap from the anchor.
       segs: [[x1, y1, x2, y2, margin]] lines to keep clear of (sides, arcs, the right-angle mark).
       obstacles: opt.boxes, boxes already taken (other labels in the same scene).
       bounds: [x0, y0, x1, y1]. Labels are placed in order; each keeps clear of the lines, the labels before it and the bounds.
       Returns [{ x, y, w, h, s (font scale 1, 0.88 or 0.78), ok }]. */
    function resolve(labels, segs, bounds, opt) {
      opt = opt || {};
      var step = opt.step || 3, scales = opt.scales || [1, 0.88, 0.78], pad = opt.pad != null ? opt.pad : 2, placed = (opt.boxes || []).slice(), out = [];
      labels.forEach(function (L) {
        var best = null, d = [L.dx, L.dy], n = L.nudges != null ? Math.max(0, L.nudges) : 12;
        for (var si = 0; si < scales.length && !(best && best.cost === 0); si++) {
          var s = scales[si], w = L.w * s, h = L.h * s;
          for (var k = 0; k <= n; k++) {
            var dist = L.gap + ext(d, w, h) + k * step, b = clampIn({ x: L.ax + d[0] * dist, y: L.ay + d[1] * dist, w: w, h: h }, bounds), cost = 0;
            if (!inside(b, bounds)) cost += 1;
            segs.forEach(function (sg) { if (segHit(sg, b)) cost += 2; });
            placed.forEach(function (p) { if (boxHit(p, b, pad)) cost += 2; });
            if (!best || cost < best.cost) best = { x: b.x, y: b.y, w: w, h: h, s: s, cost: cost };
            if (cost === 0) break;
          }
        }
        placed.push(best);
        out.push({ x: best.x, y: best.y, w: best.w, h: best.h, s: best.s, ok: best.cost === 0 });
      });
      return out;
    }
    // a polyline as segments with a margin
    function segsOf(pts, m, closed) { var out = []; for (var i = 0; i + 1 < pts.length + (closed ? 1 : 0); i++) { var p = pts[i], q = pts[(i + 1) % pts.length]; out.push([p[0], p[1], q[0], q[1], m]); } return out; }
    return { MIN_ANG: MIN_ANG, textW: textW, ext: ext, clampAngle: clampAngle, outward: outward, corner: corner, arcR: arcR, arcPts: arcPts, rayHit: rayHit,
      angleSpec: angleSpec, sideSpec: sideSpec, segHit: segHit, boxHit: boxHit, inside: inside, resolve: resolve, segsOf: segsOf, unit: unitv };
  })();
  window.G23Trig.layout = LAY;
  window.G23Trig.COL = COL;

  /* ================= drawing (pure strings, so a still picture needs no DOM) ================= */
  // one type scale for every triangle picture (the family is set on .rt-svg): side lengths, role names, angles, vertex letters
  var FS = { len: 17, role: 13, ang: 17, other: 15, letter: 15, note: 12 }, CW = 0.6, GAP = 5;
  // base coordinates (y up): C at the origin, A on the x axis, B on the y axis; then flip, turn, and fit
  function geometry(cfg, st, kFit, pads, scale) {
    var W = cfg.W || 360, H = cfg.H || 230, rot = (cfg.rot || 0) * D2R, flip = cfg.flip ? -1 : 1;
    function pts(ang, kk) {
      var hyp = cfg.legs ? kk * Math.sqrt(cfg.legs[0] * cfg.legs[0] + cfg.legs[1] * cfg.legs[1]) : kk, g = LAY.clampAngle(ang).deg * D2R;
      var a = hyp * Math.sin(g), b = hyp * Math.cos(g);
      // homothety about A: A stays put as the size changes
      return [[b, 0], [0, a], [0, 0]].map(function (p) { var x = flip * p[0], y = p[1]; return [x * Math.cos(rot) - y * Math.sin(rot), -(x * Math.sin(rot) + y * Math.cos(rot))]; });
    }
    function shift(P, Aref) { return P.map(function (p) { return [p[0] - Aref[0], p[1] - Aref[1]]; }); }
    // the fit: the largest triangle the sliders allow (all angles in angle mode) sets one scale for every size
    var fitAngles = cfg.turn && !cfg.legs ? (function () { var l = []; for (var g = cfg.turn.min; g <= cfg.turn.max; g += cfg.turn.step || 5) l.push(g); return l; })() : [st.angle];
    var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    fitAngles.forEach(function (g) { var P = pts(g, kFit); P = shift(P, P[0]); P.forEach(function (p) { minX = Math.min(minX, p[0]); maxX = Math.max(maxX, p[0]); minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); }); });
    var iw = W - pads.l - pads.r, ih = H - pads.t - pads.b;
    var sc = Math.max(1e-6, Math.min(iw / Math.max(1e-6, maxX - minX), ih / Math.max(1e-6, maxY - minY))) * (scale || 1);
    var ox = pads.l + (iw - (maxX - minX) * sc) / 2 - minX * sc, oy = pads.t + (ih - (maxY - minY) * sc) / 2 - minY * sc;
    function place(ang, kk) { var P = pts(ang, kk); P = shift(P, P[0]); return P.map(function (p) { return [ox + p[0] * sc, oy + p[1] * sc]; }); }
    return { W: W, H: H, place: place };
  }
  function n2(x) { return Math.round(x * 10) / 10; }
  function dist(p, q) { return Math.sqrt((p[0] - q[0]) * (p[0] - q[0]) + (p[1] - q[1]) * (p[1] - q[1])); }
  function unit(v) { var L = Math.sqrt(v[0] * v[0] + v[1] * v[1]) || 1; return [v[0] / L, v[1] / L]; }
  // a label's lines -> its box
  function block(lines) { var w = 0, h = 0; lines.forEach(function (l) { w = Math.max(w, LAY.textW(l.t, l.sz, CW)); h += l.sz * 1.15; }); return { w: w + 2, h: h }; }
  // everything drawn on a triangle at vertices P: lines, the right-angle mark, arcs, and the label specs (in priority order)
  function parts(cfg, st, P) {
    var A = P[0], B = P[1], C = P[2], roles = cfg.roles !== false && cfg.roles !== 'hide', sw = roles ? 4.5 : 3.5;
    var sideP = { a: [B, C, A], b: [A, C, B], c: [A, B, C] }, segs = [], specs = [], arcs = [];
    ['a', 'b', 'c'].forEach(function (nm) { var p = sideP[nm]; segs.push([p[0][0], p[0][1], p[1][0], p[1][1], sw / 2 + 1]); });
    // right angle at C: sized to the shorter leg
    var u1 = unit([A[0] - C[0], A[1] - C[1]]), u2 = unit([B[0] - C[0], B[1] - C[1]]), legMin = Math.min(dist(A, C), dist(B, C));
    var q = Math.max(7, Math.min(13, legMin * 0.1)), mark = [[C[0] + u1[0] * q, C[1] + u1[1] * q], [C[0] + (u1[0] + u2[0]) * q, C[1] + (u1[1] + u2[1]) * q], [C[0] + u2[0] * q, C[1] + u2[1] * q]];
    segs = segs.concat(LAY.segsOf(mark, 1.5));
    // angle arcs: the angle stood at is marked; the other acute angle is faint (and tappable)
    var refTxt = cfg.angleText != null ? cfg.angleText : cfg.turn ? Math.round(st.refAngle) + '°' : 'θ', othTxt = cfg.otherText || '';
    var refV = st.ref === 'A' ? [A, B, C, 'A'] : [B, A, C, 'B'], othV = st.ref === 'A' ? [B, A, C, 'B'] : [A, B, C, 'A'];
    [[refV, true, refTxt], [othV, false, othTxt]].forEach(function (x) {
      var v = x[0], on = x[1], c = LAY.corner(v[0], v[1], v[2]), r = on ? LAY.arcR(c, 0.2, 14, c.half < 0.27 ? 38 : 28) : LAY.arcR(c, 0.16, 12, 22);  // a narrow angle gets a longer arc
      arcs.push({ c: c, r: r, on: on, nm: v[3] });
      segs = segs.concat(LAY.segsOf(LAY.arcPts(c, r, 8), 1.5));
      if (x[2] !== '' && x[2] != null) {
        var ln = [{ t: String(x[2]), sz: on ? FS.ang : FS.other, w: 800, c: on ? COL.ang : '#56606E', it: /θ|φ/.test(x[2]) }], bx = block(ln);
        var spec = LAY.angleSpec(c, r, bx.w, bx.h, 3, v[1], v[2], sw / 2);
        spec.lines = ln; spec.kind = 'angle'; spec.at = v[3]; specs.push(spec);
      }
    });
    // side labels: role (coloured) and length, outside the side
    ['a', 'b', 'c'].forEach(function (nm) {
      var p = sideP[nm], r = st.role[nm], len = cfg.text && cfg.text[nm] != null ? cfg.text[nm] : cfg.lengths === false ? '' : fmt(st[nm]), lines = [];
      if (roles) lines.push({ t: ROLE[r], c: COL[r], sz: FS.role, w: 700 });
      if (len !== '') lines.push({ t: len, c: len === '?' ? COL.ang : COL.ink, sz: FS.len, w: 800, it: /^[a-z]$/.test(len) });
      if (!lines.length) return;
      var bx = block(lines), spec = LAY.sideSpec(p[0], p[1], p[2], bx.w, bx.h, GAP + sw / 2);
      spec.lines = lines; spec.kind = 'side'; specs.push(spec);
    });
    if (cfg.letters) [['A', A, B, C], ['B', B, A, C], ['C', C, A, B]].forEach(function (x) {
      var c = LAY.corner(x[1], x[2], x[3]), ln = [{ t: x[0], sz: FS.letter, w: 800, c: '#56606E' }], bx = block(ln);
      // the letter stands beyond an angle label that sits outside the same vertex
      var gap = 4; specs.forEach(function (sp) { if (sp.kind === 'angle' && !sp.inside && sp.at === x[0]) gap = sp.gap + 2 * LAY.ext([sp.dx, sp.dy], sp.w, sp.h) + 2; });
      specs.push({ ax: x[1][0], ay: x[1][1], dx: -c.bis[0], dy: -c.bis[1], gap: gap, w: bx.w, h: bx.h, nudges: 12, lines: ln, kind: 'letter' });
    });
    // placing order: labels inside an angle (the most constrained), then the sides, then labels outside a vertex
    specs.forEach(function (sp, i) { sp.pri = (sp.kind === 'angle' ? (sp.inside ? 0 : 2) : sp.kind === 'side' ? 1 : 3) * 100 + i; });
    specs.sort(function (x, y) { return x.pri - y.pri; });
    return { sideP: sideP, sw: sw, mark: mark, arcs: arcs, segs: segs, specs: specs, roles: roles };
  }
  // fit the triangle and its labels into the picture: a first fit measures how far the labels reach past the triangle,
  // the second leaves exactly that much room on each side
  function layout(cfg, st) {
    var kFit = cfg.size ? cfg.size.max : st.k, W = cfg.W || 360, H = cfg.H || 230, m = 8, sc = cfg.scale || 1;
    var drawn = LAY.clampAngle(st.angle), noteH = drawn.clamped ? FS.note + 4 : 0;
    var pads = { l: m, r: m, t: m, b: m + noteH }, G, P, pr;
    // fit, measure how far the labels reach past the triangle, refit with exactly that room (a few rounds: a label can
    // move from inside an angle to outside it as the triangle shrinks)
    for (var it = 0; it < 3; it++) {
      G = geometry(cfg, st, kFit, pads, sc); var P0 = G.place(st.angle, kFit), pr0 = parts(cfg, st, P0);
      var xs = P0.map(function (p) { return p[0]; }), ys = P0.map(function (p) { return p[1]; });
      var tx0 = Math.min.apply(null, xs), tx1 = Math.max.apply(null, xs), ty0 = Math.min.apply(null, ys), ty1 = Math.max.apply(null, ys);
      var next = { l: m, r: m, t: m, b: m + noteH };
      pr0.specs.forEach(function (sp) {
        var e = LAY.ext([sp.dx, sp.dy], sp.w, sp.h), cx = sp.ax + sp.dx * (sp.gap + e), cy = sp.ay + sp.dy * (sp.gap + e);
        next.l = Math.max(next.l, m + tx0 - (cx - sp.w / 2)); next.r = Math.max(next.r, m + (cx + sp.w / 2) - tx1);
        next.t = Math.max(next.t, m + ty0 - (cy - sp.h / 2)); next.b = Math.max(next.b, m + noteH + (cy + sp.h / 2) - ty1);
      });
      // never let the labels squeeze the triangle below about half the picture
      next = { l: Math.min(next.l, W * 0.24), r: Math.min(next.r, W * 0.24), t: Math.min(next.t, H * 0.26), b: Math.min(next.b, H * 0.26 + noteH) };
      var same = Math.abs(next.l - pads.l) + Math.abs(next.r - pads.r) + Math.abs(next.t - pads.t) + Math.abs(next.b - pads.b) < 2;
      pads = next; if (same && it) break;
    }
    G = geometry(cfg, st, kFit, pads, sc); P = G.place(st.angle, st.k); pr = parts(cfg, st, P);
    var res = LAY.resolve(pr.specs, pr.segs, [2, 2, W - 2, H - 2 - noteH]);
    return { G: G, P: P, pr: pr, res: res, clamped: drawn.clamped, noteH: noteH };
  }
  function textSvg(sp, r) {
    var top = r.y - r.h / 2, s = '';
    sp.lines.forEach(function (l) {
      var sz = l.sz * r.s, lh = sz * 1.15;
      s += '<text x="' + n2(r.x) + '" y="' + n2(top + lh * 0.8) + '" text-anchor="middle" font-size="' + n2(sz) + '" font-weight="' + l.w + '" fill="' + l.c + '"' + (l.it ? ' font-style="italic"' : '') + ' paint-order="stroke" stroke="#fff" stroke-width="4" stroke-linejoin="round">' + esc(l.t) + '</text>';
      top += lh;
    });
    return s;
  }
  function svgString(cfg, st, opt) {
    opt = opt || {};
    var L = layout(cfg, st), G = L.G, P = L.P, A = P[0], B = P[1], C = P[2], pr = L.pr;
    var s = '<svg class="rt-svg" viewBox="0 0 ' + G.W + ' ' + G.H + '" role="img" aria-label="' + esc(opt.alt || describe(cfg, st, L.clamped)) + '">';
    s += '<polygon points="' + [A, B, C].map(function (p) { return n2(p[0]) + ',' + n2(p[1]); }).join(' ') + '" fill="#F3F7FB" stroke="none"/>';
    // earlier sizes: dashed outlines (similar triangles share the angle at A)
    if (cfg.size && cfg.ghosts !== false && !cfg.still) st.sizes.filter(function (v) { return v !== st.k; }).slice(-5).forEach(function (v) {
      var Q = G.place(st.angle, v); s += '<polygon points="' + Q.map(function (p) { return n2(p[0]) + ',' + n2(p[1]); }).join(' ') + '" fill="none" stroke="#B9C2CC" stroke-width="1.6" stroke-dasharray="5 4"/>';
    });
    // the sides, coloured by role when roles are shown
    ['a', 'b', 'c'].forEach(function (nm) {
      var p = pr.sideP[nm], r = st.role[nm], col = pr.roles ? COL[r] : COL.ink, pk = st.pickedSide === nm;
      s += '<line x1="' + n2(p[0][0]) + '" y1="' + n2(p[0][1]) + '" x2="' + n2(p[1][0]) + '" y2="' + n2(p[1][1]) + '" stroke="' + col + '" stroke-width="' + (pk ? 7 : pr.sw) + '" stroke-linecap="round"/>';
      if (cfg.pick && !cfg.still) s += '<line class="rt-hit rt-side" data-side="' + nm + '" role="button" tabindex="0" aria-label="Side ' + sideName(nm) + '" x1="' + n2(p[0][0]) + '" y1="' + n2(p[0][1]) + '" x2="' + n2(p[1][0]) + '" y2="' + n2(p[1][1]) + '" stroke="transparent" stroke-width="30" stroke-linecap="round"/>';
    });
    s += '<polyline points="' + pr.mark.map(function (p) { return n2(p[0]) + ',' + n2(p[1]); }).join(' ') + '" fill="none" stroke="' + COL.ink + '" stroke-width="1.8"/>';
    pr.arcs.forEach(function (a) {
      var c = a.c, r = a.r;
      s += '<path d="M' + n2(c.V[0] + c.a1[0] * r) + ' ' + n2(c.V[1] + c.a1[1] * r) + ' A' + n2(r) + ' ' + n2(r) + ' 0 0 ' + c.sweep + ' ' + n2(c.V[0] + c.a2[0] * r) + ' ' + n2(c.V[1] + c.a2[1] * r) + '" fill="none" stroke="' + (a.on ? COL.ang : COL.soft) + '" stroke-width="' + (a.on ? 2.6 : 1.8) + '"' + (a.on ? '' : ' stroke-dasharray="3 3"') + '/>';
      if (cfg.tap && !cfg.still) s += '<circle class="rt-hit rt-ang" data-ang="' + a.nm + '" role="button" tabindex="0" aria-label="Stand at angle ' + a.nm + '" cx="' + n2(c.V[0] + c.bis[0] * 20) + '" cy="' + n2(c.V[1] + c.bis[1] * 20) + '" r="26" fill="transparent"/>';
    });
    pr.specs.forEach(function (sp, i) { s += textSvg(sp, L.res[i]); });
    // the note goes in the band under the picture, centred under the triangle (not off in a far corner)
    var nx = (Math.min(A[0], B[0], C[0]) + Math.max(A[0], B[0], C[0])) / 2, nw = FS.note * 3.2;
    nx = Math.max(nw + 2, Math.min(G.W - nw - 2, nx));
    if (L.clamped) s += '<text x="' + n2(nx) + '" y="' + (G.H - 4) + '" text-anchor="middle" font-size="' + FS.note + '" font-weight="700" font-style="italic" fill="#6B7480">not to scale</text>';
    return s + '</svg>';
  }
  function sideName(nm) { return { a: 'BC', b: 'AC', c: 'AB' }[nm]; }
  function describe(cfg, st, notToScale) {
    var t = 'A right triangle' + (notToScale ? ' (not to scale)' : '') + '; the right angle is at C. ';
    t += 'Standing at angle ' + st.ref + (cfg.turn ? ' (' + Math.round(st.refAngle) + ' degrees)' : '') + '. ';
    if (cfg.roles !== false) t += 'Opposite side ' + sideName(st.ref === 'A' ? 'a' : 'b') + ', adjacent side ' + sideName(st.ref === 'A' ? 'b' : 'a') + ', hypotenuse AB. ';
    return t;
  }
  function ratioRows(cfg, st) {
    var named = (cfg.ratios || []).indexOf('sin') >= 0, ang = cfg.angleText && !cfg.turn ? cfg.angleText : Math.round(st.refAngle) + '°';
    var defs = { oh: ['opp', 'hyp', st.opp, st.hyp, 'sin'], ah: ['adj', 'hyp', st.adj, st.hyp, 'cos'], oa: ['opp', 'adj', st.opp, st.adj, 'tan'] };
    return (cfg.ratios || []).map(function (r) {
      var key = { sin: 'oh', cos: 'ah', tan: 'oa' }[r] || r, d = defs[key];
      return { key: key, name: named ? d[4] + ' ' + ang : '', top: d[0], bot: d[1], tv: fmt(d[2]), bv: fmt(d[3]), val: f2(d[2] / d[3]) };
    });
  }

  var T = window.G23Tools = window.G23Tools || {};
  function el(tag, a, kids) {
    var e = document.createElement(tag);
    if (a) for (var k in a) { var v = a[k]; if (v == null || v === false) continue; if (k === 'text') e.textContent = v; else if (k === 'html') e.innerHTML = v; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v); }
    (kids || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  T.rtri = function (cfg) {
    cfg = Object.assign({}, cfg || {});
    var still = !!cfg.still, locked = still, subs = [], log = [], t0 = Date.now();
    var ex = { sizes: [], angles: [], recorded: [] }, cur = {};  // the student's actions, replayed through the model
    function get() { var st = model(cfg, { sizes: ex.sizes, angles: ex.angles, recorded: ex.recorded, ref: cur.ref, pick: cur.pick }); st.log = log.slice(); return st; }
    var root = el('div', { 'class': 'rt' + (still ? ' rt-still' : ''), role: 'group', 'aria-label': 'Right triangle' });
    var draw = el('div', { 'class': 'rt-draw' }); root.appendChild(draw);
    var panel = el('div', { 'class': 'rt-panel' }), sizeIn = null, angIn = null, sizeLab = null, angLab = null, recB = null, table = null, recT = null, note = el('p', { 'class': 'rt-note', 'aria-live': 'polite' });
    if (!still) {
      if (cfg.size) {
        sizeLab = el('span', { 'class': 'rt-slab' });
        sizeIn = el('input', { type: 'range', 'class': 'rt-range', min: cfg.size.min, max: cfg.size.max, step: cfg.size.step || 1, value: get().k, 'aria-label': 'Size of the triangle' });
        sizeIn.addEventListener('input', function () { if (locked) return; ex.sizes.push(+sizeIn.value); logIt({ a: 'size', k: +sizeIn.value }); changed(); });
        panel.appendChild(el('label', { 'class': 'rt-slider' }, [el('span', { 'class': 'rt-sname', text: cfg.legs ? 'Size' : 'Hypotenuse' }), sizeIn, sizeLab]));
      }
      if (cfg.turn && !cfg.legs) {
        angLab = el('span', { 'class': 'rt-slab' });
        angIn = el('input', { type: 'range', 'class': 'rt-range', min: cfg.turn.min, max: cfg.turn.max, step: cfg.turn.step || 1, value: get().angle, 'aria-label': 'Angle at A in degrees' });
        angIn.addEventListener('input', function () { if (locked) return; ex.angles.push(+angIn.value); logIt({ a: 'angle', deg: +angIn.value }); changed(); });
        panel.appendChild(el('label', { 'class': 'rt-slider' }, [el('span', { 'class': 'rt-sname', text: 'Angle' }), angIn, angLab]));
      }
      if ((cfg.ratios || []).length) { table = el('div', { 'class': 'rt-ratios' }); panel.appendChild(table); }
      if (cfg.record) {
        recB = el('button', { type: 'button', 'class': 'rt-btn', text: '＋ Record this row', onclick: function () { if (locked) return; var st = get(); ex.recorded.push([st.angle, st.k]); logIt({ a: 'record', deg: st.angle, k: st.k }); changed(); } });
        recT = el('table', { 'class': 'rt-rec' });
        panel.appendChild(el('div', { 'class': 'rt-recrow' }, [recB, recT]));
      }
      if (cfg.tap || cfg.pick) panel.appendChild(note);
      if (panel.children.length) root.appendChild(panel);
      draw.addEventListener('click', function (e) { var t = e.target; if (locked || !t.getAttribute) return; if (t.getAttribute('data-ang')) stand(t.getAttribute('data-ang')); else if (t.getAttribute('data-side')) pickSide(t.getAttribute('data-side')); });
      draw.addEventListener('keydown', function (e) { if (e.key !== 'Enter' && e.key !== ' ') return; var t = e.target; if (t.getAttribute && (t.getAttribute('data-ang') || t.getAttribute('data-side'))) { e.preventDefault(); t.dispatchEvent(new MouseEvent('click', { bubbles: true })); } });
    }
    function stand(nm) { if (cur.ref === nm || (!cur.ref && (cfg.ref || 'A') === nm)) return; cur.ref = nm; logIt({ a: 'stand', at: nm }); changed(); }
    function pickSide(nm) { cur.pick = nm; logIt({ a: 'pick', side: nm }); changed(); }
    function logIt(e) { e.ms = Date.now() - t0; log.push(e); if (log.length > 200) log.shift(); }
    function paint() {
      var st = get();
      draw.innerHTML = svgString(cfg, st);
      if (sizeLab) { sizeLab.textContent = cfg.legs ? '×' + st.k : fmt(st.k); sizeIn.value = st.k; sizeIn.disabled = locked; }
      if (angLab) { angLab.textContent = Math.round(st.angle) + '°'; angIn.value = st.angle; angIn.disabled = locked; }
      if (table) {
        table.innerHTML = '';
        ratioRows(cfg, st).forEach(function (r) {
          table.appendChild(el('div', { 'class': 'rt-rrow rt-r-' + r.key }, [
            r.name ? el('b', { 'class': 'rt-rname', text: r.name + ' =' }) : null,
            el('span', { 'class': 'rt-frac' }, [el('span', { 'class': 'rt-' + r.top, text: r.top }), el('i', { text: ' ÷ ' }), el('span', { 'class': 'rt-' + r.bot, text: r.bot })]),
            el('span', { 'class': 'rt-num', text: '= ' + r.tv + ' ÷ ' + r.bv }), el('b', { 'class': 'rt-val', text: '= ' + r.val })]));
        });
      }
      if (recT) {
        recT.innerHTML = '';
        if (st.recorded.length) {
          var named = (cfg.ratios || []).indexOf('sin') >= 0;
          recT.appendChild(el('tr', {}, [el('th', { text: 'angle' }), el('th', { text: cfg.legs ? 'size' : 'hyp' }), el('th', { text: named ? 'sin' : 'opp ÷ hyp' })]));
          st.recorded.slice(-4).forEach(function (r) { recT.appendChild(el('tr', {}, [el('td', { text: Math.round(r.angle) + '°' }), el('td', { text: cfg.legs ? '×' + r.k : fmt(r.k) }), el('td', { text: f2(r.oh) })])); });
        }
        recB.disabled = locked;
      }
      if (cfg.tap || cfg.pick) note.textContent = st.pickedSide ? 'You picked ' + sideName(st.pickedSide) + '.' : cfg.tap ? 'Standing at angle ' + st.ref + '. Tap the other angle to stand there.' : 'Tap a side.';
      root.classList.toggle('rt-locked', locked && !still);
      [].forEach.call(draw.querySelectorAll('.rt-hit'), function (h) { if (locked) { h.removeAttribute('tabindex'); h.removeAttribute('role'); } });
    }
    function changed() { paint(); var st = get(); subs.forEach(function (f) { f(st); }); }
    paint();
    return {
      node: root, get: get, onChange: function (f) { subs.push(f); },
      set: function (s) {
        s = s || {};
        ex = { sizes: (s.sizes || []).slice().concat(s.k != null ? [s.k] : []), angles: (s.angles || []).slice().concat(s.angle != null ? [s.angle] : []), recorded: (s.recorded || []).slice() };
        cur = { ref: s.ref || null, pick: s.pick || null };
        if (!still) logIt({ a: 'set' });
        changed();
      },
      lock: function () { locked = true; paint(); }
    };
  };
  T.rtri.state = model;

  /* still pictures (strings) */
  var F = window.G23Fig = window.G23Fig || {};
  F.rtri = function (cfg) {
    cfg = Object.assign({}, cfg || {}, { still: true });
    var st = model(cfg, { ref: cfg.ref, pick: cfg.pick });
    return '<div class="rt rt-still">' + '<div class="rt-draw">' + svgString(cfg, st) + '</div></div>';
  };
  // the placed labels of a still picture (for checks): [{ x, y, w, h, s, ok }]
  F.rtri.labels = function (cfg) { cfg = Object.assign({}, cfg || {}, { still: true }); return layout(cfg, model(cfg, { ref: cfg.ref, pick: cfg.pick })).res; };
  // a small trig table: rows of angles, columns sin, cos, tan to 4 decimal places
  F.trigtable = function (o) {
    o = o || {}; var fns = o.fns || ['sin', 'cos', 'tan'], angles = o.angles || [30, 45, 60];
    var s = '<table class="rt-table" aria-label="Trig table"><thead><tr><th>angle</th>' + fns.map(function (f) { return '<th>' + f + '</th>'; }).join('') + '</tr></thead><tbody>';
    angles.forEach(function (a) { s += '<tr><td>' + a + '°</td>' + fns.map(function (f) { return '<td>' + tv(f, a).toFixed(4) + '</td>'; }).join('') + '</tr>'; });
    return s + '</tbody></table>';
  };
})();
