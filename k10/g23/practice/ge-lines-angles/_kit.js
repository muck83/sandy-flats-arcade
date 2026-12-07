/* Shared kit for the ge-lines-angles Practice to 100 skills (g23/practice/ge-lines-angles/*.js): lines, rays and line
   segments; angles compared with a right angle; parallel, perpendicular and crossing lines; parallel sides in
   quadrilaterals (3.G.1, 4.G.1). Exposed as window.G23Gla. Every generator lives here as a family
   (fam.<name>.make(lv, R), board, audit) so the mixed review can reuse them, like g23/practice/fr-shares/.
   Levels (from the score): 1 (0-39) the model is shown (a key to the ends, a square corner laid on the angle, the two
   angles laid on top of each other, the joins circled, the sides numbered); 2 (40-69) the model sits behind a "Show me"
   button; 3 (70-89) the question's own picture only; 4 (90-100, gold) stories, street maps of Riyadh, New York, London
   and Nairobi, angles close to a right angle, nearly parallel lines and picture choices. After a miss, explain.fig
   brings the model back. Lines, angles and shapes are turned at every level: most are tilted, never only across and
   up-and-down.
   Tags are the lesson's (g23/modules/ge-lines-angles.js): line-ends, ray-mix, right-orientation, arm-length,
   perp-upright; 'slip' is any other wrong answer (as in the lesson). Pictures: the still peg board and shapes of
   g23/shapes.js (G23Fig.geoboard, G23Fig.shape), and angles, letters and street maps drawn here as in the lesson.
   Our own wording: no IXL text. No DOM is touched while a question is made, so g23/tools/validate-practice.js runs it in
   node; every answer is computed from the drawing's own coordinates and each audit re-derives it another way. */
(function () {
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function lev(score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; }
  function fresh(gen, R, recent) { for (var g = 0; g < 80; g++) { var q = gen(R); if (q && recent.indexOf(q.key) < 0) return q; } return gen(R); }
  function cap(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function sp(t) { return String(t).replace(/souq/g, 'sook').replace(/Olaya/g, 'oh-LAI-ya').replace(/Tahlia/g, 'TAH-lee-ya').replace(/42nd/g, 'forty-second').replace(/5th/g, 'fifth').replace(/6th/g, 'sixth').replace(/Janadriyah/g, 'ja-NAD-ree-ya').replace(/ {2,}/g, ' ').trim(); }
  function f1(x) { return String(Math.round(x * 10) / 10); }
  var NAMES = ['Noura', 'Arjun', 'Sofia', 'Omar', 'Lina', 'Mateo', 'Aisha', 'Kenji', 'Priya', 'Yusuf', 'Amara', 'Ji-woo', 'Reem', 'Kai', 'Zara', 'Tomás', 'Leila', 'Daniel', 'Faisal', 'Mei', 'Kwame', 'Ravi'];

  /* ---------- geometry (computed answers) ---------- */
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1]]; }
  function add(a, b, k) { k = k == null ? 1 : k; return [a[0] + k * b[0], a[1] + k * b[1]]; }
  function cross(u, v) { return u[0] * v[1] - u[1] * v[0]; }
  function dot(u, v) { return u[0] * v[0] + u[1] * v[1]; }
  function len(u) { return Math.sqrt(dot(u, u)); }
  function unit(u) { var L = len(u) || 1; return [u[0] / L, u[1] / L]; }
  function same(a, b) { return Math.abs(a[0] - b[0]) < 1e-9 && Math.abs(a[1] - b[1]) < 1e-9; }
  function isPar(u, v) { return Math.abs(cross(u, v)) <= 1e-2 * len(u) * len(v); }
  function isPerp(u, v) { return Math.abs(dot(u, v)) <= 1e-2 * len(u) * len(v); }
  function axis(u) { return Math.abs(u[0]) < 1e-9 || Math.abs(u[1]) < 1e-9; }
  function dir(it) { return sub(it.b, it.a); }
  function relOf(A, B) { var u = dir(A), v = dir(B); return isPar(u, v) ? 0 : isPerp(u, v) ? 1 : 2; }
  // the audit's way: by the directions' angles
  function angOf(u) { return Math.atan2(u[1], u[0]) * 180 / Math.PI; }
  function relByAngle(u, v) { var d = Math.abs(angOf(u) - angOf(v)) % 180; d = Math.min(d, 180 - d); return d < 0.5 ? 0 : Math.abs(d - 90) < 0.5 ? 1 : 2; }
  function opening(a1, a2) { var d = Math.abs(a1 - a2) % 360; return Math.min(d, 360 - d); }
  function angType(o) { return o === 90 ? 'right' : o < 90 ? 'smaller' : 'larger'; }
  function flatDeg(a) { return ((a % 90) + 90) % 90 === 0; }
  function edges(pts) { return pts.map(function (p, i) { return sub(pts[(i + 1) % pts.length], p); }); }
  function parPairs(pts) { var E = edges(pts), n = E.length, c = 0; for (var i = 0; i < n; i++) for (var j = i + 2; j < n; j++) { if (i === 0 && j === n - 1) continue; if (isPar(E[i], E[j])) c++; } return c; }
  function parPairsByAngle(pts) { var E = edges(pts); return (relByAngle(E[0], E[2]) === 0 ? 1 : 0) + (relByAngle(E[1], E[3]) === 0 ? 1 : 0); }
  function rightCorners(pts) { var E = edges(pts), n = 0; for (var i = 0; i < E.length; i++) if (isPerp(E[(i - 1 + E.length) % E.length], E[i])) n++; return n; }
  function rightByAngle(pts) {
    var n = 0, k = pts.length;
    for (var i = 0; i < k; i++) { var a = sub(pts[(i - 1 + k) % k], pts[i]), b = sub(pts[(i + 1) % k], pts[i]), d = Math.acos(Math.max(-1, Math.min(1, dot(a, b) / len(a) / len(b)))) * 180 / Math.PI; if (Math.abs(d - 90) < 0.5) n++; }
    return n;
  }
  function rot(pts, deg) {
    var a = deg * Math.PI / 180, cx = 0, cy = 0; pts.forEach(function (p) { cx += p[0]; cy += p[1]; }); cx /= pts.length; cy /= pts.length;
    return pts.map(function (p) { var x = p[0] - cx, y = p[1] - cy; return [Math.round((cx + x * Math.cos(a) - y * Math.sin(a)) * 1000) / 1000, Math.round((cy + x * Math.sin(a) + y * Math.cos(a)) * 1000) / 1000]; });
  }
  function lineX(A, B) { var u = dir(A), v = dir(B), d = cross(u, v); if (Math.abs(d) < 1e-12) return null; var t = cross(sub(B.a, A.a), v) / d; return add(A.a, u, t); }
  // right angles in a letter made of straight strokes (the lesson's rule): a corner counts 1, a T-joint 2, a cross 4
  function joins(segs) {
    var out = [];
    function onIn(p, s) { var u = sub(s[1], s[0]), w = sub(p, s[0]); if (Math.abs(cross(u, w)) > 1e-9) return null; var t = dot(w, u) / dot(u, u); if (t < -1e-9 || t > 1 + 1e-9) return null; return t > 1e-9 && t < 1 - 1e-9 ? 'in' : 'end'; }
    for (var i = 0; i < segs.length; i++) for (var j = i + 1; j < segs.length; j++) {
      var A = segs[i], B = segs[j]; if (!isPerp(sub(A[1], A[0]), sub(B[1], B[0]))) continue;
      var u = sub(A[1], A[0]), v = sub(B[1], B[0]), d = cross(u, v), t = cross(sub(B[0], A[0]), v) / d, P = [A[0][0] + t * u[0], A[0][1] + t * u[1]];
      var a = onIn(P, A), b = onIn(P, B); if (!a || !b) continue;
      out.push({ p: P, n: (a === 'in' ? 2 : 1) * (b === 'in' ? 2 : 1) });
    }
    return out;
  }
  function letterRight(segs) { return joins(segs).reduce(function (t, j) { return t + j.n; }, 0); }
  var LETTER = {
    E: [[[0, 0], [0, 6]], [[0, 0], [3.4, 0]], [[0, 3], [2.8, 3]], [[0, 6], [3.4, 6]]],
    F: [[[0, 0], [0, 6]], [[0, 0], [3.4, 0]], [[0, 3], [2.8, 3]]],
    H: [[[0, 0], [0, 6]], [[3.4, 0], [3.4, 6]], [[0, 3], [3.4, 3]]],
    T: [[[0, 0], [3.6, 0]], [[1.8, 0], [1.8, 6]]],
    L: [[[0, 0], [0, 6]], [[0, 6], [3.4, 6]]],
    I: [[[0, 0], [3.4, 0]], [[1.7, 0], [1.7, 6]], [[0, 6], [3.4, 6]]]
  };
  var LCOUNT = { E: 4, F: 3, H: 4, T: 2, L: 1, I: 4 };   // counted by hand, for the audit
  var WORDS = ['IT', 'HE', 'HI', 'LIT', 'LET', 'ELF', 'FIT', 'LIE'];

  /* ---------- the peg board: lattice directions ---------- */
  var TILT = [[1, 1], [1, -1], [1, 2], [2, 1], [1, -2], [2, -1], [1, 3], [3, 1], [1, -3], [3, -1]], AX = [[1, 0], [0, 1]];
  function tiltP(lv) { return lv === 1 ? 0.65 : 0.8; }
  function dirFor(lv, R) { return R() < tiltP(lv) ? pick(TILT, R) : pick(AX, R); }
  function perpOf(u, R) { var v = [-u[1], u[0]]; return R && R() < 0.5 ? [-v[0], -v[1]] : v; }
  function inB(p, c, r) { return p[0] >= 0 && p[1] >= 0 && p[0] <= c - 1 && p[1] <= r - 1; }
  function place(type, u, R, c, r) {
    for (var g = 0; g < 200; g++) {
      var a = [ri(0, c - 1, R), ri(0, r - 1, R)], k = ri(1, 3, R), b = add(a, u, k);
      if (!inB(b, c, r) || k * len(u) < 1.9) continue;
      return { type: type, a: a, b: b };
    }
    return null;
  }
  function placeAny(type, lv, R, c, r) { for (var g = 0; g < 50; g++) { var it = place(type, dirFor(lv, R), R, c, r); if (it) return it; } return { type: type, a: [0, 0], b: [2, 2] }; }
  // a thing that runs from one edge of the board to the other (gold: dots and arrows both sit at the edge)
  function placeEdge(type, R, c, r) {
    for (var g = 0; g < 300; g++) {
      var u = pick(TILT, R), a = [ri(0, c - 1, R), ri(0, r - 1, R)];
      if (inB(sub(a, u), c, r)) continue;
      var k = 0; while (inB(add(a, u, k + 1), c, r)) k++;
      if (k < 2) continue;
      return { type: type, a: a, b: add(a, u, k) };
    }
    return { type: type, a: [0, 0], b: [2, 2] };
  }

  /* ---------- pictures (strings; the browser shows them) ---------- */
  var INK = '#254761', GOLDC = '#D5A24D', REDC = '#B3261E', GREEN = '#398266';
  function frame(inner, extra) { return '<div style="background:var(--paper,#FFF9EC);border:2px solid var(--line,#E2DED3);border-radius:16px;padding:8px;width:100%;box-sizing:border-box;text-align:center' + (extra || '') + '">' + inner + '</div>'; }
  function note(t) { return '<p style="margin:6px 0 0;font-size:16px;font-weight:800;color:var(--nav,#254761)">' + t + '</p>'; }
  function cell(html, lab) { return '<div style="text-align:center;min-width:0">' + html + (lab ? '<b style="display:block;font-size:18px">' + lab + '</b>' : '') + '</div>'; }
  function row(list) { return '<div style="display:flex;gap:12px;justify-content:center;align-items:flex-end;flex-wrap:nowrap">' + list.join('') + '</div>'; }
  function PX(p) { return [p[0] * 60 + 30, p[1] * 60 + 30]; }
  // the still peg board of g23/shapes.js, sized here; extra: SVG drawn on top in board pixels (60 a peg)
  function gb(items, o) {
    o = o || {};
    if (!(window.G23Fig && G23Fig.geoboard)) return '';
    var h = G23Fig.geoboard({ items: items, size: o.size || [5, 5], given: o.given, alt: o.alt || 'A peg board with lines drawn on it' });
    h = h.replace(/class="gb-board" style="width:\d+px"/, 'class="gb-board" style="width:' + (o.w || 'min(210px,25vh)') + '"');
    if (o.extra) h = h.replace('</svg>', o.extra + '</svg>');
    return h;
  }
  function gbBox(items, o) { return frame(gb(items, o)); }
  function chBoard(items, given, size) { return '<span style="display:block;width:min(118px,25vw);padding:2px">' + gb(items, { size: size || [5, 5], given: given, w: '100%' }) + '</span>'; }
  // a square corner laid at I along u, on the side of w (board pixels)
  function testerSVG(I, u, w, s) {
    var P0 = PX(I), U = unit(u), W = unit(w), pts = [P0, add(P0, U, s), add(add(P0, U, s), W, s), add(P0, W, s)];
    return '<polygon points="' + pts.map(function (p) { return f1(p[0]) + ',' + f1(p[1]); }).join(' ') + '" style="fill:rgba(57,130,102,.22);stroke:' + GREEN + ';stroke-width:4;stroke-dasharray:7 5"/>';
  }
  function sideToward(u, v) { var w = [-u[1], u[0]]; return dot(w, v) < 0 ? [-w[0], -w[1]] : w; }
  // the check for two lines: a square corner where they meet, or the same gap twice when they never meet
  function relOverlay(A, B, rel, c, r) {
    c = c || 5; r = r || 5;
    if (rel !== 0) {
      // the square corner goes in whichever of the four corners at the meeting point stays on the board (first choice:
      // along A, on B's side)
      var I = lineX(A, B), u0 = dir(A), w0 = sideToward(u0, dir(B)), P0 = PX(I), best = [u0, w0];
      [[1, 1], [-1, 1], [1, -1], [-1, -1]].some(function (sg) {
        var U = unit([u0[0] * sg[0], u0[1] * sg[0]]), Wv = unit([w0[0] * sg[1], w0[1] * sg[1]]), pts = [add(P0, U, 52), add(add(P0, U, 52), Wv, 52), add(P0, Wv, 52)];
        if (pts.every(function (p) { return p[0] >= 2 && p[1] >= 2 && p[0] <= c * 60 - 2 && p[1] <= r * 60 - 2; })) { best = [U, Wv]; return true; } return false;
      });
      return testerSVG(I, best[0], best[1], 52);
    }
    var u = dir(A), v = unit(dir(B)), out = '', found = [];
    for (var k = -6; k <= 6; k++) { var p = add(A.a, u, k); if (!inB(p, c, r)) continue; var qq = add(B.a, v, dot(sub(p, B.a), v)); if (qq[0] > -0.3 && qq[1] > -0.3 && qq[0] < c - 0.7 && qq[1] < r - 0.7) found.push([p, qq]); }
    if (found.length > 1) found = [found[0], found[found.length - 1]];
    found.forEach(function (f) { var a = PX(f[0]), b = PX(f[1]); out += '<line x1="' + f1(a[0]) + '" y1="' + f1(a[1]) + '" x2="' + f1(b[0]) + '" y2="' + f1(b[1]) + '" style="stroke:' + GREEN + ';stroke-width:5;stroke-dasharray:6 5;stroke-linecap:round"/>'; });
    return out;
  }
  function endIcon(type) {
    var s = '<svg viewBox="0 0 80 22" width="64" height="18" aria-hidden="true" style="vertical-align:middle"><line x1="10" y1="11" x2="70" y2="11" stroke="' + INK + '" stroke-width="4"/>';
    if (type === 'line') s += '<path d="M14 4 L3 11 L14 18 Z" fill="' + INK + '"/>'; else s += '<circle cx="10" cy="11" r="6" fill="' + INK + '"/>';
    if (type === 'segment') s += '<circle cx="70" cy="11" r="6" fill="' + INK + '"/>'; else s += '<path d="M66 4 L77 11 L66 18 Z" fill="' + INK + '"/>';
    return s + '</svg>';
  }
  function keyCard() {
    var r = function (t, w) { return '<div>' + endIcon(t) + ' <b>' + w + '</b></div>'; };
    return frame('<div style="display:grid;gap:3px;justify-content:center;text-align:left;font-size:16px">' + r('segment', 'line segment: 2 dots, it stops') + r('ray', 'ray: 1 dot, 1 arrow') + r('line', 'line: 2 arrows, it never stops') + '</div>');
  }
  function defCard() { return frame('<div style="font-size:15px;font-weight:800;line-height:1.3;text-align:left;display:inline-block"><b>Parallel</b>: run the same way, never meet<br><b>Perpendicular</b>: meet at a square corner<br><b>Crossing</b>: meet, but not at a square corner</div>'); }
  // angles from one vertex. list: [{ a1, a2, L1, L2, col }] (degrees, 0 = right, 90 = up). o: { tester: side px, sc }
  function angSVG(list, o) {
    o = o || {}; var r = Math.PI / 180, xs = [0], ys = [0], body = '', sc = o.sc || 1;
    function pt(a, L) { return [Math.cos(a * r) * L, -Math.sin(a * r) * L]; }
    function push(p) { xs.push(p[0]); ys.push(p[1]); }
    if (o.tester) {
      var A0 = list[0], d = ((A0.a2 - A0.a1) % 360 + 360) % 360, u = pt(A0.a1, 1), w = pt(d <= 180 ? A0.a1 + 90 : A0.a1 - 90, 1), S = o.tester;
      var C = [[0, 0], [u[0] * S, u[1] * S], [(u[0] + w[0]) * S, (u[1] + w[1]) * S], [w[0] * S, w[1] * S]]; C.forEach(push);
      body += '<polygon points="' + C.map(function (p) { return f1(p[0]) + ',' + f1(p[1]); }).join(' ') + '" style="fill:rgba(57,130,102,.22);stroke:' + GREEN + ';stroke-width:3;stroke-dasharray:6 4"/>';
    }
    list.slice().reverse().forEach(function (A) {
      var p = pt(A.a1, A.L1), q = pt(A.a2, A.L2); push(p); push(q);
      body += '<polyline points="' + f1(p[0]) + ',' + f1(p[1]) + ' 0,0 ' + f1(q[0]) + ',' + f1(q[1]) + '" style="fill:none;stroke:' + (A.col || INK) + ';stroke-width:7;stroke-linecap:round;stroke-linejoin:round"/>';
    });
    body += '<circle cx="0" cy="0" r="7" fill="' + INK + '"/>';
    var x0 = Math.min.apply(null, xs) - 14, y0 = Math.min.apply(null, ys) - 14, W = Math.max.apply(null, xs) - x0 + 14, H = Math.max.apply(null, ys) - y0 + 14;
    return '<svg viewBox="' + f1(x0) + ' ' + f1(y0) + ' ' + f1(W) + ' ' + f1(H) + '" width="' + Math.round(W * sc) + '" height="' + Math.round(H * sc) + '" style="max-width:100%;height:auto;max-height:' + (o.mh || '30vh') + '" role="img" aria-label="' + (o.alt || 'An angle') + '">' + body + '</svg>';
  }
  function angBox(list, o) { return frame(angSVG(list, o)); }
  function pairBox(A, B, sc) { return frame(row([cell(angSVG([A], { sc: sc || 0.8, mh: '24vh' }), 'A'), cell(angSVG([B], { sc: sc || 0.8, mh: '24vh' }), 'B')])); }
  // angles laid on top of each other, sharing their first arm
  function overlay(list, mh) { var cols = [INK, GOLDC, REDC]; return angSVG(list.map(function (A, i) { var o = opening(A.a1, A.a2); return { a1: 15, a2: 15 + o, L1: A.L1, L2: A.L2, col: cols[i] }; }), { mh: mh || '24vh', alt: 'The angles laid on top of each other' }); }
  function legend(n) { var s = [['blue', 'A'], ['gold', 'B'], ['red', 'C']].slice(0, n).map(function (x) { return x[0] + ': ' + x[1]; }).join(' · '); return note(s); }
  // letters made of strokes, turned by deg; o.dots circles the places where strokes meet
  function letterSVG(chs, deg, o) {
    o = o || {}; var U = 25, segs = [], js = [];
    chs.forEach(function (ch, i) { var dx = i * 4.8; LETTER[ch].forEach(function (s) { segs.push([[s[0][0] + dx, s[0][1]], [s[1][0] + dx, s[1][1]]]); }); joins(LETTER[ch]).forEach(function (j) { js.push([j.p[0] + dx, j.p[1]]); }); });
    var all = []; segs.forEach(function (s) { all.push(s[0], s[1]); });
    var cx = 0, cy = 0; all.forEach(function (p) { cx += p[0]; cy += p[1]; }); cx /= all.length; cy /= all.length;
    var a = deg * Math.PI / 180;
    function T(p) { var x = p[0] - cx, y = p[1] - cy; return [(x * Math.cos(a) - y * Math.sin(a)) * U, (x * Math.sin(a) + y * Math.cos(a)) * U]; }
    var xs = [], ys = [], body = '';
    segs.forEach(function (s) { var p = T(s[0]), q = T(s[1]); xs.push(p[0], q[0]); ys.push(p[1], q[1]); body += '<line x1="' + f1(p[0]) + '" y1="' + f1(p[1]) + '" x2="' + f1(q[0]) + '" y2="' + f1(q[1]) + '" stroke="' + REDC + '" stroke-width="17" stroke-linecap="square"/>'; });
    if (o.dots) js.forEach(function (j) { var p = T(j); body += '<circle cx="' + f1(p[0]) + '" cy="' + f1(p[1]) + '" r="17" fill="none" stroke="' + GOLDC + '" stroke-width="5"/>'; });
    var x0 = Math.min.apply(null, xs) - 24, y0 = Math.min.apply(null, ys) - 24, W = Math.max.apply(null, xs) - x0 + 24, H = Math.max.apply(null, ys) - y0 + 24, sc = Math.min(1, (o.px || 170) / Math.max(W, H));
    return '<svg viewBox="' + f1(x0) + ' ' + f1(y0) + ' ' + f1(W) + ' ' + f1(H) + '" width="' + Math.round(W * sc) + '" height="' + Math.round(H * sc) + '" style="max-width:100%;height:auto;max-height:' + (o.mh || '26vh') + ';background:#fff;border-radius:12px" role="img" aria-label="' + (chs.length > 1 ? 'Letters on a sign' : 'A letter') + '">' + body + '</svg>';
  }
  // a shape drawn here, with its corners or sides numbered (the model)
  function polySVG(pts, o) {
    o = o || {}; var xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; });
    var x0 = Math.min.apply(null, xs), y0 = Math.min.apply(null, ys), k = 120 / Math.max(Math.max.apply(null, xs) - x0, Math.max.apply(null, ys) - y0, 1);
    var Q = pts.map(function (p) { return [(p[0] - x0) * k + 30, (p[1] - y0) * k + 30]; }), cx = 0, cy = 0; Q.forEach(function (p) { cx += p[0]; cy += p[1]; }); cx /= Q.length; cy /= Q.length;
    var W = Math.max.apply(null, Q.map(function (p) { return p[0]; })) + 30, H = Math.max.apply(null, Q.map(function (p) { return p[1]; })) + 30;
    var s = '<svg viewBox="0 0 ' + f1(W) + ' ' + f1(H) + '" width="' + Math.round(W) + '" height="' + Math.round(H) + '" style="max-width:100%;height:auto;max-height:' + (o.mh || '26vh') + '" role="img" aria-label="A shape">';
    s += '<polygon points="' + Q.map(function (p) { return f1(p[0]) + ',' + f1(p[1]); }).join(' ') + '" style="fill:rgba(108,155,198,.28);stroke:' + INK + ';stroke-width:3;stroke-linejoin:round"/>';
    function lab(p, t) { var d = unit(sub(p, [cx, cy])), at = add(p, d, 17); return '<text x="' + f1(at[0]) + '" y="' + f1(at[1] + 6) + '" text-anchor="middle" font-size="17" font-weight="900" fill="#1F2A37">' + t + '</text>'; }
    if (o.corners) Q.forEach(function (p, i) { s += '<circle cx="' + f1(p[0]) + '" cy="' + f1(p[1]) + '" r="6" fill="' + GOLDC + '"/>' + lab(p, i + 1); });
    if (o.sides) Q.forEach(function (p, i) { var q = Q[(i + 1) % Q.length]; s += lab([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], i + 1); });
    return s + '</svg>';
  }
  function shapeFig(pts, px) { return window.G23Fig && G23Fig.shape ? G23Fig.shape({ pts: pts, px: px || 170 }) : ''; }
  function chShape(pts) { return '<span style="display:block;width:min(110px,25vw);padding:2px">' + shapeFig(pts, 100).replace(/width="\d+" height="\d+"/, 'width="100%"') + '</span>'; }
  function chAngle(A) { return '<span style="display:block;width:min(110px,25vw);padding:2px">' + angSVG([A], { sc: 0.5, mh: '15vh', alt: 'An angle' }) + '</span>'; }

  /* ---------- street maps (gold) ---------- */
  var CITY = [
    { c: 'Riyadh', n: ['Olaya Street', 'King Fahd Road', 'Tahlia Street', 'Takhassusi Street', 'Prince Sultan Road'] },
    { c: 'New York', n: ['5th Avenue', '6th Avenue', '42nd Street', 'Broadway', 'Park Avenue'] },
    { c: 'London', n: ['Baker Street', 'Oxford Street', 'Park Lane', 'Regent Street', 'Bond Street'] },
    { c: 'Nairobi', n: ['Moi Avenue', 'Kenyatta Avenue', 'Kimathi Street', 'Koinange Street', 'Muindi Mbingu Street'] }
  ];
  function sdir(st) { var a = st.ang * Math.PI / 180; return [Math.cos(a), Math.sin(a)]; }
  // a reference street, one parallel to it, one perpendicular and one crossing it (screen degrees, never only across)
  // a map whose street names all find a clear place (mapSVG reports it), tried a few times
  function genMap(R) { var M; for (var g = 0; g < 25; g++) { M = genMap1(R); mapSVG(M.streets); if (mapSVG.clean) break; } return M; }
  function genMap1(R) {
    var city = pick(CITY, R), nm = shuffle(city.n, R), th = pick([15, 30, 45, 60, 75, 105, 120, 135, 150, 165], R), C = [150, 100], u = sdir({ ang: th }), n = [-u[1], u[0]];
    var D = pick([-1, 1], R) * ri(65, 80, R), T = pick([-1, 1], R) * ri(55, 85, R), T2 = -Math.sign(T) * ri(30, 55, R), off = pick([-1, 1], R) * pick([40, 45, 50], R);
    return { city: city.c, streets: [{ name: nm[0], p: C, ang: th }, { name: nm[1], p: add(C, n, D), ang: th }, { name: nm[2], p: add(C, u, T), ang: th + 90 }, { name: nm[3], p: add(C, u, T2), ang: th + off }] };
  }
  function clip(P, d) {
    var t0 = -1e9, t1 = 1e9;
    [[0, -20, 320], [1, -20, 220]].forEach(function (c) { var k = c[0]; if (Math.abs(d[k]) < 1e-9) return; var a = (c[1] - P[k]) / d[k], b = (c[2] - P[k]) / d[k]; t0 = Math.max(t0, Math.min(a, b)); t1 = Math.min(t1, Math.max(a, b)); });
    return [add(P, d, t0), add(P, d, t1)];
  }
  function mapSVG(streets, mh) {
    var s = '<svg viewBox="-20 -20 340 240" width="340" height="240" style="max-width:100%;height:auto;max-height:' + (mh || '30vh') + '" role="img" aria-label="A street map"><rect x="-20" y="-20" width="340" height="240" rx="14" fill="#F4EFE2"/>', labs = [], txt = '', clean = true;
    streets.forEach(function (st) { var E = clip(st.p, sdir(st)); s += '<line x1="' + f1(E[0][0]) + '" y1="' + f1(E[0][1]) + '" x2="' + f1(E[1][0]) + '" y2="' + f1(E[1][1]) + '" stroke="#B9B2A3" stroke-width="18" stroke-linecap="butt"/><line x1="' + f1(E[0][0]) + '" y1="' + f1(E[0][1]) + '" x2="' + f1(E[1][0]) + '" y2="' + f1(E[1][1]) + '" stroke="#fff" stroke-width="2" stroke-dasharray="8 8"/>'; });
    // label spacing: each name is a short segment along its street (its writing line); a place is taken only when that
    // segment stays inside the map and at least 18 units from every name already written, so names never collide
    function segD(a, b, c, e) { // the least distance between segments a-b and c-e
      function pd(p, q, r) { var v = sub(r, q), w = sub(p, q), L2 = v[0] * v[0] + v[1] * v[1], t = L2 ? Math.max(0, Math.min(1, (w[0] * v[0] + w[1] * v[1]) / L2)) : 0; return len(sub(p, add(q, v, t))); }
      var o = function (p, q, r) { return (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); };
      if (o(a, b, c) * o(a, b, e) < 0 && o(c, e, a) * o(c, e, b) < 0) return 0;
      return Math.min(pd(a, c, e), pd(b, c, e), pd(c, a, b), pd(e, a, b));
    }
    streets.forEach(function (st) {
      var E = clip(st.p, sdir(st)), L = len(sub(E[1], E[0])), d = unit(sub(E[1], E[0])), hw = st.name.length * 4.4 + 6, best = null, seg = null;
      var ang = Math.atan2(d[1], d[0]) * 180 / Math.PI; if (ang > 90) ang -= 180; if (ang <= -90) ang += 180;
      var ar = ang * Math.PI / 180, ax = [Math.cos(ar), Math.sin(ar)], up = [Math.sin(ar), -Math.cos(ar)];
      // a name can sit on either side of its street: above (side 1) or below (side -1)
      var segAt = function (c, side) { var m = add(c, up, side > 0 ? 18 : -20), h = hw - 6; return [add(m, ax, -h), add(m, ax, h)]; };
      var inMap = function (g) { return g.every(function (p) { return p[0] >= -14 && p[0] <= 314 && p[1] >= -8 && p[1] <= 214; }); };
      // the first place that is clear wins; if none is, the place furthest from the other names (inside the map)
      var cand = [hw + 12, L - hw - 12, L / 2]; for (var fq = 1; fq < 10; fq++) cand.push(L * fq / 10);
      var bestScore = -1e9, side = 1;
      [1, -1].some(function (sd) { return cand.some(function (sAt) {
        if (sAt < hw || sAt > L - hw) return false; var c = add(E[0], d, sAt), g = segAt(c, sd);
        var gap = labs.reduce(function (m, o) { return Math.min(m, segD(g[0], g[1], o[0], o[1])); }, 99), score = Math.min(gap, 18) - (inMap(g) ? 0 : 100);
        // (better still off the other streets, so names written later find room)
        var onSt = streets.some(function (o) { if (o === st) return false; var F = clip(o.p, sdir(o)); return segD(g[0], g[1], F[0], F[1]) < 12; });
        score -= onSt ? 6 : 0;
        if (score > bestScore) { bestScore = score; best = c; seg = g; side = sd; }
        return score >= 18;
      }); });
      if (!best) { best = add(E[0], d, L / 2); seg = segAt(best, 1); }
      if (bestScore < 12) clean = false; // (12: clear of every name, even if it crosses another street)
      labs.push(seg);
      txt += '<text x="' + f1(best[0]) + '" y="' + f1(best[1]) + '" transform="rotate(' + f1(ang) + ' ' + f1(best[0]) + ' ' + f1(best[1]) + ')" dy="' + (side > 0 ? -13 : 25) + '" text-anchor="middle" font-size="14" font-weight="800" fill="#1F2A37" stroke="#F4EFE2" stroke-width="4" paint-order="stroke">' + st.name + '</text>';
    });
    mapSVG.clean = clean;
    return s + txt + '</svg>';
  }

  function node(html) { var d = document.createElement('div'); d.className = 'gla-fig'; d.style.cssText = 'display:grid;gap:6px;justify-items:center;width:100%'; d.innerHTML = html; return d; }
  function revealNode(plain, model, label) {
    var box = document.createElement('div'), b = document.createElement('button');
    box.className = 'gla-reveal'; box.style.cssText = 'display:grid;gap:8px;justify-items:center;width:100%';
    b.type = 'button'; b.className = 'g23-toolbtn'; b.textContent = label || '👀 Show me a picture';
    if (plain) box.appendChild(node(plain()));
    b.onclick = function () { box.innerHTML = ''; box.appendChild(node(model())); };
    box.appendChild(b); return box;
  }
  // level 1: the model shown; level 2: the plain picture (or none) and a button that swaps in the model; 3 and 4: plain or nothing
  function figModel(lv, plain, model, label) {
    if (lv === 1) return { model: 'shown', node: function () { return node(model()); } };
    if (lv === 2) return { model: 'reveal', reveal: true, node: function () { return revealNode(plain, model, label); } };
    return plain ? { model: null, node: function () { return node(plain()); } } : null;
  }
  function figPlain(html) { return { model: null, node: function () { return node(html()); } }; }
  function exFig(html) { return { node: function () { return node(html()); } }; }

  /* ---------- answers ---------- */
  // opts: [{ t (spoken/aria text), ok, tag, h (html for a picture choice) }]; pos: label picture choices by place ('Picture A' ...)
  function choiceQ(q, opts, R, keep, pos) {
    var o = keep ? opts : shuffle(opts, R);
    if (pos) o = o.map(function (x, i) { return Object.assign({}, x, { t: pos + ' ' + 'ABCD'.charAt(i) }); });
    q.input = 'choice'; q.choices = o.map(function (x) { return x.t; }); q.ans = o.map(function (x) { return !!x.ok; }).indexOf(true); q.opts = o;
    if (o.some(function (x) { return x.h; })) q.choicesHtml = o.map(function (x) { return x.h || x.t; });
    q.check = function (i) { return i === q.ans; };
    q.detect = function (i) { return o[i] && !o[i].ok ? o[i].tag : null; };
    q.tools = []; return q;
  }
  function dialQ(q, det, places) { q.check = function (v) { return v === q.ans; }; q.detect = function (v) { return v === q.ans ? null : det(v) || 'slip'; }; q.places = places || ['o']; q.tools = []; return q; }
  function tipsQ(q, m) { q.tips = m; q.tip = function (tag) { return m[tag] || m.slip || ''; }; }

  /* ---------- whiteboard drawing (600 x 340) ---------- */
  function tx(x, y, txt, cls, anchor) { return { t: 'text', x: Math.round(x), y: Math.round(y), 'text-anchor': anchor || 'middle', cls: cls || 'lab', txt: String(txt) }; }
  function title(a) { return [tx(300, 40, a, 'lab')]; }
  function answerInk(txt, y) { y = y || 324; var w = Math.max(200, txt.length * 19 + 40); return [tx(300, y, txt, 'lab good'), { t: 'rect', x: Math.round(300 - w / 2), y: y - 34, width: Math.round(w), height: 46, rx: 12, cls: 'ring' }]; }
  function wl(p, q, cls, style) { var s = { t: 'line', x1: Math.round(p[0]), y1: Math.round(p[1]), x2: Math.round(q[0]), y2: Math.round(q[1]), cls: cls || '' }; if (style) s.style = style; return s; }
  function wArrow(tip, from, cls) { var d = unit(sub(tip, from)), b = add(tip, d, -18), w = 10; return { t: 'path', d: 'M' + f1(b[0] - d[1] * w) + ' ' + f1(b[1] + d[0] * w) + ' L' + f1(tip[0]) + ' ' + f1(tip[1]) + ' L' + f1(b[0] + d[1] * w) + ' ' + f1(b[1] - d[0] * w), cls: cls || '' }; }
  function wDot(p, cls) { return { t: 'circle', cx: Math.round(p[0]), cy: Math.round(p[1]), r: 8, cls: 'dotmark ' + (cls || '') }; }
  function wRing(p, r) { return { t: 'circle', cx: Math.round(p[0]), cy: Math.round(p[1]), r: r || 20, cls: 'ring' }; }
  function wItem(type, p0, p1, cls) { var ink = [wl(p0, p1, cls)]; ink.push(type === 'line' ? wArrow(p0, p1, cls) : wDot(p0)); ink.push(type === 'segment' ? wDot(p1) : wArrow(p1, p0, cls)); return ink; }
  function wPath(pts, cls, close) { return { t: 'path', d: 'M' + pts.map(function (p) { return f1(p[0]) + ' ' + f1(p[1]); }).join(' L') + (close ? ' Z' : ''), cls: cls || '' }; }
  function wTester(V, u, w, s) { var U = unit(u), W = unit(w); return wPath([V, add(V, U, s), add(add(V, U, s), W, s), add(V, W, s)], 'ring', true); }
  function bpt(V, a, L) { var r = a * Math.PI / 180; return [V[0] + Math.cos(r) * L, V[1] - Math.sin(r) * L]; }
  function wAngle(V, a1, a2, L1, L2, cls) { return [wl(V, bpt(V, a1, L1), cls), wl(V, bpt(V, a2, L2), cls), wDot(V)]; }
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
        if (sh.t === 'path') { var nums = sh.d.match(/-?[\d.]+/g).map(Number); for (var i = 0; i + 1 < nums.length; i += 2) { xs.push(nums[i]); ys.push(nums[i + 1]); } }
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
    var all = q.text + ' ' + (q.choices || []).join(' ') + ' ' + q.explain.steps.join(' ') + ' ' + Object.keys(q.tips || {}).map(function (k) { return q.tips[k]; }).join(' ');
    if (/—/.test(all)) return 'em dash';
    if (q.input === 'choice') for (var i = 0; i < q.choices.length; i++) if (i !== q.ans && !q.tip(q.detect(i))) return 'no tip';
    return '';
  }

  /* ================= families ================= */
  var fam = {};
  var TYPES = ['A line', 'A ray', 'A line segment'], TK = ['line', 'ray', 'segment'];
  var AN = { line: 'a line', ray: 'a ray', segment: 'a line segment' };
  var ENDS = { line: '2 arrows: a line goes on forever both ways.', ray: '1 dot and 1 arrow: a ray starts and goes on forever one way.', segment: '2 dots: a line segment starts and stops.' };
  function nameTag(ans, got) { return (ans === 'segment' && got === 'line') || (ans === 'line' && got === 'segment') ? 'line-ends' : 'ray-mix'; }

  // 1. line, ray or line segment? (read the ends)
  var STORY = {
    segment: ['NAME pulls a string tight between two pegs in the AISR garden. It starts at one peg and stops at the other.', 'NAME draws a pencil mark from one corner of a book to the next corner, and stops there.', 'A shelf in the AISR library goes from one wall to the other wall.'],
    ray: ['NAME switches on a torch at night. The beam starts at the torch and goes on and on.', 'Sunlight starts at the Sun and travels on and on into space.', 'NAME points a laser at the night sky. The beam starts at the pointer and never stops.'],
    line: ['Imagine a road with no start and no end. It goes on forever in both directions.', 'Imagine a train track with no first station and no last station. It goes on forever both ways.', 'NAME imagines a thread that goes on and on to the left and on and on to the right, never ending.']
  };
  fam.name = {
    make: function (lv, R) {
      var type = pick(TK, R), form = lv === 4 ? pick(['story', 'edge'], R) : 'pic', nm = pick(NAMES, R), q = { fam: 'name', lv: lv, form: form, type: type, kind: 'name-' + form };
      if (form === 'story') {
        var si = ri(0, 2, R); q.si = si; q.gold = true; q.needsModel = false; q.fig = null;
        q.text = STORY[type][si].replace(/NAME/g, nm) + ' Which is it most like?'; q.key = 'ns' + type + si + nm;
      } else {
        var it = form === 'edge' ? placeEdge(type, R, 5, 4) : placeAny(type, lv, R, 5, 4); q.item = it; q.key = 'np' + form + type + it.a + it.b;
        if (form === 'edge') { q.gold = true; q.needsModel = false; q.text = 'Look closely at both ends. What is drawn on the peg board?'; q.fig = figPlain(function () { return gbBox([it], { size: [5, 4] }); }); }
        else {
          q.text = pick(['What is drawn on the peg board?', nm + ' drew this on a peg board. What is it?'], R);
          q.fig = figModel(lv, function () { return gbBox([it], { size: [5, 4] }); }, function () { return gbBox([it], { size: [5, 4], w: 'min(170px,20vh)' }) + keyCard(); }, '👀 What do the ends mean?');
        }
      }
      choiceQ(q, TYPES.map(function (t, i) { return { t: t, ok: TK[i] === type, tag: nameTag(type, TK[i]) }; }), R, true);
      q.say = sp(q.text);
      var story = form === 'story';
      tipsQ(q, {
        'line-ends': type === 'line' ? (story ? 'It has no start and no end, like a line with an arrow at both ends. A line never stops.' : 'A line never stops. Its arrows mean it keeps going both ways, past the edge of the board.') : (story ? 'It starts and it stops, like a line segment with a dot at each end. A line never stops.' : 'This one stops at a dot at each end, so it does not go on forever. It is a line segment.'),
        'ray-mix': story ? { line: 'It has no start and no end, like a line: an arrow at both ends.', ray: 'It starts at one place and goes on and on one way, like a ray: 1 dot and 1 arrow.', segment: 'It starts and it stops, like a line segment: a dot at both ends.' }[type]
          : { line: 'There is an arrow at both ends, so it goes on forever both ways. That is a line.', ray: 'It starts at 1 dot and goes on forever one way: 1 dot and 1 arrow make a ray.', segment: 'It has a dot at both ends: it starts and it stops. That is a line segment.' }[type]
      });
      q.explain = { steps: story ? ['Think about where it starts and where it stops.', ENDS[type]] : ['Look at each end: a dot means it stops, an arrow means it goes on.', ENDS[type]],
        fig: exFig(function () { return story ? keyCard() : gbBox([q.item], { size: [5, 4], w: 'min(150px,17vh)' }); }) };
      return q;
    },
    board: function (q, R) {
      var X = pick(TK.filter(function (t) { return t !== q.type; }), R), nm = pick(NAMES, R), pp = pick([[[140, 240], [450, 130]], [[150, 120], [460, 230]], [[180, 260], [420, 110]]], R), p0 = pp[0], p1 = pp[1];
      var claim = { ray: 'a line segment, because it starts at a dot', line: 'a line segment, because it stops at the arrows', segment: 'a line, because it is long' }[X];
      var e0 = X === 'line' ? 'arrow' : 'dot', e1 = X === 'segment' ? 'dot' : 'arrow', mean = { dot: 'A dot: it stops here.', arrow: 'An arrow: it goes on and on.' };
      // above a high end; beside a low end, on its outer side (below it would run into the answer box)
      var lab = function (p, e) { return p[1] < 180 ? tx(p[0], p[1] - 30, e, 'small') : tx(p[0] + (p[0] < 300 ? -58 : 58), p[1] + 7, e, 'small'); };
      return { title: 'Line, ray or line segment?', steps: [
        { say: nm + ' says this is ' + claim + '. Let us check the ends.', ink: title(nm + ': ' + AN[(X === 'segment' ? 'line' : 'segment')] + '?').concat(wItem(X, p0, p1)) },
        { say: 'Look at the first end. ' + mean[e0], ink: [wRing(p0, 24), lab(p0, e0)] },
        { say: 'Now the other end. ' + mean[e1], ink: [wRing(p1, 24), lab(p1, e1)] },
        { say: ENDS[X], ink: [tx(300, 84, { line: '2 arrows', ray: '1 dot, 1 arrow', segment: '2 dots' }[X], 'small')] },
        { say: 'So it is ' + AN[X] + '. ' + nm + ' was not right.', ink: answerInk('It is ' + AN[X]) }] };
    },
    audit: function (q) {
      var ends = q.item ? { line: 0, ray: 1, segment: 2 }[q.item.type] : { line: 0, ray: 1, segment: 2 }[q.type];
      if (TYPES[q.ans] !== ['A line', 'A ray', 'A line segment'][ends]) return 'name answer';
      if (q.item) { if (!inB(q.item.a, 5, 4) || !inB(q.item.b, 5, 4)) return 'off the board'; if (len(dir(q.item)) < 1.9) return 'too short'; if (q.form === 'edge' && axis(dir(q.item))) return 'edge item should be tilted'; }
      return levelAudit(q);
    }
  };

  // 2. which drawing shows it? (picture choices: one thing; two things from one dot; a right angle from rays)
  var PAIRS = [['ray', 'segment'], ['ray', 'ray'], ['segment', 'segment']], PHR = { 'ray,segment': 'a ray and a line segment', 'ray,ray': '2 rays', 'segment,segment': '2 line segments' };
  function fromDot(R, c, r, needRight, tilted) {
    for (var g = 0; g < 400; g++) {
      var u = tilted ? pick(TILT, R) : dirFor(3, R), v = needRight ? perpOf(u, R) : pick(TILT.concat(AX), R);
      if (!needRight && (isPar(u, v) || isPerp(u, v))) continue;
      var P = [ri(0, c - 1, R), ri(0, r - 1, R)], ku = len(u) < 1.4 ? 2 : 1, kv = len(v) < 1.4 ? 2 : 1;
      if (inB(add(P, u, ku), c, r) && inB(add(P, v, kv), c, r)) return { P: P, u: u, v: v, bu: add(P, u, ku), bv: add(P, v, kv) };
    }
    return { P: [1, 1], u: [1, 1], v: [1, -1], bu: [2, 2], bv: [2, 0] };
  }
  fam.draw = {
    make: function (lv, R) {
      var form = lv <= 2 ? 'one' : lv === 3 ? 'two' : 'right', q = { fam: 'draw', lv: lv, form: form, kind: 'draw-' + form }, opts, good;
      if (form === 'one') {
        var want = pick(TK, R); q.want = want;
        opts = TK.map(function (t) { var it = placeAny(t, lv, R, 4, 4); return { ok: t === want, tag: nameTag(want, t), it: [it], ty: t, h: chBoard([it], null, [4, 4]) }; });
        q.text = 'Which picture shows ' + AN[want] + '?'; q.key = 'd1' + want + opts.map(function (o) { return o.it[0].a + '' + o.it[0].b; }).join('');
        q.fig = figModel(lv, null, keyCard, '👀 What do the ends mean?');
        tipsQ(q, { 'line-ends': want === 'line' ? 'That one stops at 2 dots: it is a line segment. A line has an arrow at both ends.' : 'That one has 2 arrows: it is a line and never stops. A line segment has a dot at both ends.',
          'ray-mix': { line: 'A line has an arrow at both ends. Look for 2 arrows.', ray: 'A ray has 1 dot and 1 arrow. Look for one of each.', segment: 'A line segment has a dot at both ends. Look for 2 dots.' }[want] });
      } else if (form === 'two') {
        var pr = pick(PAIRS, R), f = fromDot(R, 4, 4, false, R() < 0.85), X = { type: pr[0], a: f.P, b: f.bu }, Y = { type: pr[1], a: f.P, b: f.bv };
        var swapT = pr[0] === pr[1] ? (pr[1] === 'ray' ? 'segment' : 'ray') : pr[0], Q = null;
        for (var g = 0; g < 200 && !Q; g++) { var c = [ri(0, 3, R), ri(0, 3, R)], e = add(c, sub(f.bv, f.P)); if (!inB(e, 4, 4) || len(sub(c, f.P)) < 1 || same(c, f.bu) || same(e, f.P) || same(e, f.bu) || Math.abs(cross(sub(f.bu, f.P), sub(c, f.P))) < 1e-9) continue; Q = [c, e]; }
        if (!Q) Q = [[3, 3], [3, 1]];
        q.pr = pr; good = [X, Y];
        opts = [{ ok: true, it: good, h: chBoard(good, null, [4, 4]) }, { tag: 'ray-mix', it: [X, { type: swapT, a: f.P, b: f.bv }], h: chBoard([X, { type: swapT, a: f.P, b: f.bv }], null, [4, 4]) }, { tag: 'slip', it: [X, { type: pr[1], a: Q[0], b: Q[1] }], h: chBoard([X, { type: pr[1], a: Q[0], b: Q[1] }], null, [4, 4]) }];
        q.text = 'Which picture shows ' + PHR[pr.join(',')] + ' that start at the same dot?'; q.key = 'd2' + pr + f.P + f.bu + f.bv;
        q.fig = null;
        tipsQ(q, { 'ray-mix': 'Check what each one is: a ray has 1 dot and 1 arrow, a line segment has 2 dots.', 'slip': 'Those two do not start at the same dot. Look for the picture where both begin at one dot.' });
      } else {
        var wt = pick(['ray', 'segment'], R), F = fromDot(R, 5, 5, true, true), G = null, H = fromDot(R, 5, 5, true, true);
        for (var g2 = 0; g2 < 300 && !G; g2++) { var ax = pick([[1, 0], [-1, 0], [0, 1], [0, -1]], R), w = pick(TILT, R), P = [ri(0, 4, R), ri(0, 4, R)], k = ri(2, 3, R); if (isPerp(ax, w) || isPar(ax, w)) continue; if (inB(add(P, ax, k), 5, 5) && inB(add(P, w, 1), 5, 5)) G = [P, add(P, ax, k), add(P, w, len(w) < 1.4 ? 2 : 1)]; }
        if (!G || !inB(G[2], 5, 5)) G = [[0, 4], [3, 4], [1, 2]];
        var other = wt === 'ray' ? 'segment' : 'ray';
        good = [{ type: wt, a: F.P, b: F.bu }, { type: wt, a: F.P, b: F.bv }];
        var flat = [{ type: wt, a: G[0], b: G[1] }, { type: wt, a: G[0], b: G[2] }], seg = [{ type: other, a: H.P, b: H.bu }, { type: other, a: H.P, b: H.bv }];
        opts = [{ ok: true, it: good, h: chBoard(good) }, { tag: 'right-orientation', it: flat, h: chBoard(flat) }, { tag: 'ray-mix', it: seg, h: chBoard(seg) }];
        q.wt = wt; q.gold = true; q.needsModel = false; q.fig = null;
        q.text = 'Which picture shows 2 ' + (wt === 'ray' ? 'rays' : 'line segments') + ' from one dot that make a right angle?'; q.key = 'd3' + wt + F.P + F.bu + F.bv + G;
        tipsQ(q, { 'right-orientation': 'That angle sits flat, but it is not a square corner. A right angle can be turned any way: look for the square corner.', 'ray-mix': 'That one makes a square corner, but it is drawn with ' + (other === 'ray' ? 'rays' : 'line segments') + '. Check the ends.' });
      }
      choiceQ(q, opts, R, false, 'Picture');
      q.say = sp(q.text);
      var G0 = opts.filter(function (o) { return o.ok; })[0].it;
      q.explain = { steps: [form === 'right' ? 'Look for a square corner, then check the ends: dots stop, arrows go on.' : 'Look at the ends of each drawing: dots stop, arrows go on.', form === 'one' ? 'A ' + { line: 'line has 2 arrows.', ray: 'ray has 1 dot and 1 arrow.', segment: 'line segment has 2 dots.' }[q.want] : 'Only one picture has the right things, starting at one dot.'],
        fig: exFig(function () { return gbBox(G0, { size: form === 'right' ? [5, 5] : [4, 4], w: 'min(130px,15vh)', extra: form === 'right' ? testerSVG(G0[0].a, dir(G0[0]), dir(G0[1]), 46) : '' }); }) };
      return q;
    },
    board: function (q, R) {
      var P = [300, 220];
      if (q.form === 'one') {
        return { title: 'Draw each one', steps: [
          { say: 'A line segment starts at a dot and stops at a dot.', ink: title('Segment, ray and line').concat(wItem('segment', [70, 140], [200, 100]), [tx(135, 180, 'segment', 'small')]) },
          { say: 'A ray starts at a dot and goes on forever one way: 1 dot and 1 arrow.', ink: wItem('ray', [250, 150], [370, 90]).concat([tx(310, 180, 'ray', 'small')]) },
          { say: 'A line goes on forever both ways: 2 arrows and no dots.', ink: wItem('line', [420, 160], [550, 90]).concat([tx(485, 190, 'line', 'small')]) },
          { say: 'Count the dots and arrows to tell them apart, whichever way they point.', ink: answerInk('Dots stop. Arrows go on.', 280) }] };
      }
      if (q.form === 'two') {
        return { title: 'Two from one dot', steps: [
          { say: 'Draw a ray and a line segment that start at the same dot. First, the dot.', ink: title('A ray and a segment from one dot').concat([wDot(P)]) },
          { say: 'The ray starts at the dot and goes on: an arrow at the far end.', ink: [wl(P, [470, 130]), wArrow([470, 130], P), tx(500, 170, 'ray', 'small')] },
          { say: 'The line segment starts at the same dot and stops at another dot.', ink: [wl(P, [170, 110]), wDot([170, 110]), tx(130, 160, 'segment', 'small')] },
          { say: 'Check: both start at one dot. One has an arrow, one stops.', ink: [wRing(P, 22)].concat(answerInk('Same starting dot', 300)) }] };
      }
      var V = [270, 230], u = [Math.cos(0.5), -Math.sin(0.5)], w = [Math.cos(0.5 + Math.PI / 2), -Math.sin(0.5 + Math.PI / 2)];
      return { title: 'A right angle from rays', steps: [
        { say: 'Draw 2 rays from one dot that make a right angle, turned. Start with one ray.', ink: title('2 rays, a square corner').concat([wDot(V), wl(V, add(V, u, 190)), wArrow(add(V, u, 190), V)]) },
        { say: 'Lay a square corner on the dot, along the first ray.', ink: [wTester(V, u, w, 70)] },
        { say: 'Draw the second ray along the other edge of the square corner.', ink: [wl(V, add(V, w, 170)), wArrow(add(V, w, 170), V)] },
        { say: 'Two rays from one dot, at a square corner. It is a right angle, even though it is turned.', ink: answerInk('A right angle, turned', 320) }] };
    },
    audit: function (q) {
      if (!q.choicesHtml) return 'picture choices';
      var G0 = q.opts[q.ans].it;
      if (q.form === 'one') { if (G0.length !== 1 || G0[0].type !== q.want) return 'one answer'; if (q.opts.filter(function (o) { return o.it[0].type === q.want; }).length !== 1) return 'two answers'; }
      else {
        var ok = function (it, types, right) { return it.length === 2 && same(it[0].a, it[1].a) && it[0].type === types[0] && it[1].type === types[1] && (!right || relByAngle(dir(it[0]), dir(it[1])) === 1); };
        var types = q.form === 'two' ? q.pr : [q.wt, q.wt], right = q.form === 'right';
        if (!ok(G0, types, right)) return 'answer drawing';
        if (q.opts.filter(function (o) { return ok(o.it, types, right); }).length !== 1) return 'more than one right drawing';
        if (right && axis(dir(G0[0]))) return 'right angle should be turned';
      }
      if (q.form !== 'one') q.needsModel = false;
      return levelAudit(q);
    }
  };

  // 3. compare an angle with a right angle (a square corner laid on one arm)
  var ANG = ['Smaller than a right angle', 'A right angle', 'Larger than a right angle'], AI = { smaller: 0, right: 1, larger: 2 };
  var RES = { smaller: 'The other arm is inside the square corner: smaller than a right angle.', right: 'The other arm lies along the square corner: a right angle, whichever way it faces.', larger: 'The other arm is outside the square corner: larger than a right angle.' };
  function steps5(a, b) { var o = []; for (var x = a; x <= b; x += 5) o.push(x); return o; }
  var TILTDEG = steps5(5, 355).filter(function (a) { return !flatDeg(a); });
  function makeAngle(o, lv, R, tilted) {
    for (var g = 0; g < 100; g++) {
      var a1 = tilted ? pick(TILTDEG, R) : pick([0, 90, 180, 270], R), a2 = a1 + (R() < 0.5 ? o : -o);
      if (tilted && flatDeg(a2)) continue;
      return { a1: a1, a2: a2 };
    }
    return { a1: 20, a2: 20 + o };
  }
  var CTX = ['A door at AISR is open this much.', 'A pair of scissors is open like this.', 'A laptop lid is open this far.', 'A window in a souq is open like this.', 'A folding fan is open this much.'];
  fam.right = {
    make: function (lv, R) {
      var form = lv === 4 ? pick(['near', 'story', 'pick'], R) : 'cmp', q = { fam: 'right', lv: lv, form: form, kind: 'right-' + form };
      if (form === 'pick') {
        var rt = makeAngle(90, lv, R, true), A1 = { a1: rt.a1, a2: rt.a2, L1: 48, L2: 48 }, fo = pick([70, 75, 80, 100, 105, 110], R), fl = makeAngle(fo, lv, R, false), A2 = { a1: fl.a1, a2: fl.a2, L1: 48, L2: 48 };
        var lo = pick([55, 60, 125, 130], R), lg = makeAngle(lo, lv, R, true), A3 = { a1: lg.a1, a2: lg.a2, L1: 98, L2: 98 };
        q.gold = true; q.needsModel = false; q.fig = null; q.text = 'Which angle is a right angle?'; q.key = 'rp' + rt.a1 + fl.a1 + fo + lg.a1;
        choiceQ(q, [{ ok: true, A: A1, h: chAngle(A1) }, { tag: 'right-orientation', A: A2, h: chAngle(A2) }, { tag: 'arm-length', A: A3, h: chAngle(A3) }], R, false, 'Angle');
        tipsQ(q, { 'right-orientation': 'That angle sits flat, but it is not a square corner. A right angle can face any way.', 'arm-length': 'Long arms do not make a right angle. Check the opening with a square corner.' });
        q.explain = { steps: ['Check each angle with a square corner.', 'Only one is a square corner. It is turned, but it is still a right angle.'], fig: exFig(function () { return angBox([A1], { tester: 50, mh: '20vh' }); }) };
      } else {
        var t = pick(['smaller', 'right', 'larger'], R), near = form === 'near';
        var o = t === 'right' ? 90 : t === 'smaller' ? pick(near ? [75, 80] : lv === 1 ? steps5(25, 60) : lv === 2 ? steps5(30, 70) : steps5(35, 75), R) : pick(near ? [100, 105, 110] : lv === 1 ? steps5(120, 160) : lv === 2 ? steps5(110, 155) : steps5(105, 150), R);
        var tilted = R() < (lv === 1 ? 0.7 : 0.85), aa = makeAngle(o, lv, R, tilted), L1 = 90, L2 = 90;
        if (lv > 1) { L1 = ri(60, 140, R); L2 = ri(60, 140, R); }
        if (t !== 'larger' && R() < 0.5) { L1 = ri(135, 150, R); L2 = ri(130, 150, R); }
        var A = { a1: aa.a1, a2: aa.a2, L1: L1, L2: L2 }, long = Math.max(L1, L2) > 110, ans = AI[t];
        q.A = A; q.t = t; q.o = o; q.tilted = tilted; q.key = 'rc' + form + A.a1 + '_' + A.a2 + '_' + L1;
        q.text = form === 'story' ? pick(CTX, R) + ' Compare the angle with a right angle.' : near ? 'Look closely. Compare this angle with a right angle.' : 'Compare this angle with a right angle.';
        if (form !== 'cmp') { q.gold = true; q.fig = figPlain(function () { return angBox([A]); }); }
        else q.fig = figModel(lv, function () { return angBox([A]); }, function () { return angBox([A], { tester: 52, mh: '26vh' }) + note('The green square corner sits on one arm. Where is the other arm?'); }, '👀 Show me a square corner');
        choiceQ(q, ANG.map(function (c, i) { return { t: c, ok: i === ans, tag: i === ans ? null : t === 'right' && tilted ? 'right-orientation' : i > ans && long ? 'arm-length' : 'slip' }; }), R, true);
        tipsQ(q, { 'right-orientation': 'A right angle can face any way. Turn your head: this is still a square corner.', 'arm-length': 'Long arms do not make an angle bigger. Look at how wide the arms open compared with a square corner.', 'slip': 'Put a square corner on one arm and look at where the other arm goes.' }); // (the worked steps say where it goes: repeating it made a phone's miss screen scroll)
        q.explain = { steps: ['Put a square corner on the dot, along one arm.', RES[t]], fig: exFig(function () { return angBox([A], { tester: 52, mh: '20vh' }); }) };
      }
      q.say = sp(q.text);
      return q;
    },
    board: function (q, R) {
      var ex = pick(['right', 'smaller', 'larger'], R), o = ex === 'right' ? 90 : ex === 'smaller' ? pick([40, 45, 50], R) : pick([125, 130, 135], R);
      if (q.o === o) o += 5;
      var a1 = pick([15, 20, 25], R), V = [210, 250], L = ex === 'smaller' ? 160 : 110, nm = pick(NAMES, R);
      var claim = { right: nm + ' says it can not be a right angle, because it is tilted.', smaller: nm + ' says it is larger than a right angle, because its arms are long.', larger: nm + ' says it is smaller than a right angle, because its arms are short.' }[ex];
      var u = [Math.cos(a1 * Math.PI / 180), -Math.sin(a1 * Math.PI / 180)], w = [Math.cos((a1 + 90) * Math.PI / 180), -Math.sin((a1 + 90) * Math.PI / 180)];
      return { title: 'Compare with a right angle', steps: [
        { say: claim + ' Let us check.', ink: title('Smaller, right or larger?').concat(wAngle(V, a1, a1 + o, L, L)) },
        { say: 'A right angle is a square corner, like the corner of a page.', ink: [wPath([[470, 140], [560, 140], [560, 230]], 'ring'), tx(515, 270, 'square corner', 'small')] },
        { say: 'Lay the square corner on the dot, along one arm.', ink: [wTester(V, u, w, 80)] },
        { say: RES[angType(o)], ink: [tx(470, 110, angType(o) === 'right' ? 'it fits' : angType(o) === 'smaller' ? 'inside' : 'outside', 'small')] },
        { say: 'So it is ' + ANG[AI[angType(o)]].toLowerCase().replace(/^a right/, 'a right') + '. The arms and the turn do not change that.', ink: answerInk(ANG[AI[angType(o)]]) }] };
    },
    audit: function (q) {
      if (q.form === 'pick') {
        if (opening(q.opts[q.ans].A.a1, q.opts[q.ans].A.a2) !== 90 || flatDeg(q.opts[q.ans].A.a1)) return 'pick answer';
        if (q.opts.filter(function (o) { return opening(o.A.a1, o.A.a2) === 90; }).length !== 1) return 'two right angles';
        q.needsModel = false;
      } else {
        var d = Math.abs(q.A.a2 - q.A.a1) % 360; d = Math.min(d, 360 - d);
        if (ANG[q.ans] !== ANG[d === 90 ? 1 : d < 90 ? 0 : 2]) return 'angle answer';
        if (q.tilted && (flatDeg(q.A.a1) || flatDeg(q.A.a2))) return 'tilted angle sits flat';
      }
      return levelAudit(q);
    }
  };

  // 4. which angle is larger? (how wide the arms open; long arms are the trap)
  var FANS = ['Two folding fans at a souq stall are open like this. Which fan is open wider?', 'Two laptops at AISR are open like this. Which lid is open wider?', 'Two pairs of scissors are open like this. Which pair is open wider?'];
  function anyRot(R, lv) { return R() < tiltP(lv) ? pick(TILTDEG, R) : pick([0, 90, 180, 270], R); }
  fam.wider = {
    make: function (lv, R) {
      var form = lv === 4 ? pick(['three', 'story'], R) : 'pair', q = { fam: 'wider', lv: lv, form: form, kind: 'wider-' + form }, op = steps5(25, 155);
      if (form === 'three') {
        var os; do { os = shuffle(op, R).slice(0, 3); } while (Math.abs(os[0] - os[1]) < 12 || Math.abs(os[0] - os[2]) < 12 || Math.abs(os[1] - os[2]) < 12);
        var mx = os.indexOf(Math.max.apply(null, os)), mn = os.indexOf(Math.min.apply(null, os)), L = os.map(function (o, i) { return i === mn ? 150 : i === mx ? 60 : 95; });
        var As = os.map(function (o, i) { var r = anyRot(R, lv); return { a1: r, a2: r + (R() < 0.5 ? o : -o), L1: L[i], L2: L[i] }; });
        q.As = As; q.gold = true; q.needsModel = false; q.text = 'Which angle is the largest?'; q.key = 'w3' + os.join(',') + As[0].a1;
        q.fig = figPlain(function () { return frame(row(As.map(function (A, i) { return cell(angSVG([A], { sc: 0.55, mh: '20vh' }), 'ABC'.charAt(i)); }))); });
        choiceQ(q, ['A', 'B', 'C'].map(function (c, i) { return { t: c, ok: i === mx, tag: i === mn ? 'arm-length' : 'slip' }; }), R, true);
        tipsQ(q, { 'arm-length': 'Long arms do not make a larger angle. Angle ' + 'ABC'.charAt(mn) + ' has the longest arms but the smallest opening.', 'slip': 'Picture the angles on top of each other. Angle ' + 'ABC'.charAt(mx) + ' opens the widest.' });
        q.explain = { steps: ['Lay the angles on top of each other, sharing one arm.', 'Angle ' + 'ABC'.charAt(mx) + ' opens the widest, so it is the largest.'], fig: exFig(function () { return frame(overlay(As, '15vh')) + legend(3); }) };
      } else {
        var sameA = R() < 0.22, dmin = lv === 1 ? 30 : lv === 2 ? 20 : form === 'story' ? 10 : 15, oA = pick(op, R), oB = oA;
        if (!sameA) { do { oB = pick(op, R); } while (Math.abs(oA - oB) < dmin); }
        var LA, LB;
        if (sameA || R() < 0.6) { var lo = ri(130, 150, R), sh = ri(55, 75, R); if (sameA) { if (R() < 0.5) { LA = lo; LB = sh; } else { LA = sh; LB = lo; } } else if (oA < oB) { LA = lo; LB = sh; } else { LA = sh; LB = lo; } }
        else { LA = ri(60, 140, R); do { LB = ri(60, 140, R); } while (Math.abs(LA - LB) < 30); }
        var rA = anyRot(R, lv), rB = anyRot(R, lv), A = { a1: rA, a2: rA + (R() < 0.5 ? oA : -oA), L1: LA, L2: LA }, B = { a1: rB, a2: rB + (R() < 0.5 ? oB : -oB), L1: LB, L2: LB };
        var ans = sameA ? 2 : oA > oB ? 0 : 1, longer = LA > LB ? 0 : 1;
        q.A = A; q.B = B; q.key = 'w2' + oA + '_' + oB + '_' + rA + '_' + LA;
        q.text = form === 'story' ? pick(FANS, R) : 'Which angle is larger?';
        if (form === 'story') { q.gold = true; q.fig = figPlain(function () { return pairBox(A, B); }); }
        else q.fig = figModel(lv, function () { return pairBox(A, B); }, function () { return frame(overlay([A, B])) + legend(2); }, '👀 Put one on top of the other');
        choiceQ(q, ['A', 'B', 'They are the same'].map(function (c, i) { return { t: form === 'story' && i === 2 ? 'They are open the same amount' : c, ok: i === ans, tag: i === longer || ans === 2 ? 'arm-length' : 'slip' }; }), R, true);
        var res = sameA ? 'They open the same amount, so they are the same size. The length of the arms does not matter.' : 'ABC'.charAt(ans) + ' opens wider, so ' + (form === 'story' ? 'it is open wider.' : 'angle ' + 'ABC'.charAt(ans) + ' is larger.');
        tipsQ(q, { 'arm-length': 'Longer arms do not make a larger angle. Look at how wide each angle opens. ' + res, 'slip': 'Picture one angle on top of the other, sharing an arm. ' + res });
        q.explain = { steps: ['Lay one angle on top of the other, sharing one arm.', res], fig: exFig(function () { return frame(overlay([A, B], '15vh')) + legend(2); }) };
      }
      q.say = sp(q.text);
      return q;
    },
    board: function (q, R) {
      var oa = pick([35, 40, 45], R), ob = oa + 30, nm = pick(NAMES, R), VA = [70, 250], VB = [380, 250];
      return { title: 'Which angle is larger?', steps: [
        { say: nm + ' says angle A is larger, because its arms are longer. Let us check.', ink: title('A or B?').concat(wAngle(VA, 10, 10 + oa, 180, 180), wAngle(VB, 0, ob, 95, 95), [tx(120, 278, 'A', 'lab'), tx(470, 278, 'B', 'lab')]) },
        { say: 'An angle is how wide its arms open, not how long they are.', ink: [tx(300, 84, 'look at the opening', 'small')] },
        { say: 'Slide angle B on top of angle A, so they share one arm.', ink: [wl(VA, bpt(VA, 10, 95), 'hop back'), wl(VA, bpt(VA, 10 + ob, 95), 'hop back')] },
        { say: 'The red arm of B is outside A: B opens wider.', ink: [wRing(bpt(VA, 10 + ob, 95), 16)] },
        { say: 'So angle B is larger, even though its arms are shorter. ' + nm + ' was not right.', ink: answerInk('B is larger') }] };
    },
    audit: function (q) {
      if (q.form === 'three') {
        var os = q.As.map(function (A) { return opening(A.a1, A.a2); }), m = Math.max.apply(null, os);
        if (os.filter(function (o) { return o === m; }).length !== 1 || os[q.ans] !== m) return 'three answer';
        q.needsModel = false;
      } else {
        var a = opening(q.A.a1, q.A.a2), b = opening(q.B.a1, q.B.a2);
        if (q.ans !== (a === b ? 2 : a > b ? 0 : 1)) return 'pair answer';
        if (Math.abs(q.A.L1 - q.B.L1) < 25) return 'arms should differ';
      }
      return levelAudit(q);
    }
  };

  // 5. how many right angles? (letters and shapes, turned; a dial)
  var SHAPES_RA = [[[0, 0], [3, 0], [3, 2], [0, 2]], [[0, 0], [2, 0], [2, 2], [0, 2]], [[0, 0], [3, 0], [2, 2], [0, 2]], [[0, 0], [3, 0], [0, 2]], [[0, 1], [1.5, 0], [3, 1], [3, 3], [0, 3]], [[0, 0], [2, 0], [3, 1], [3, 3], [0, 3]]];
  var SHAPES_MORE = [[[1, 0], [4, 0], [3, 2], [0, 2]], [[1, 0], [2, 1], [1, 3], [0, 1]], [[0, 2], [1.5, 0], [3, 2]]];
  var SIGN = ['A shop sign in Dubai', 'A sign in London', 'A sign at the AISR book fair', 'A sign at a Riyadh market'];
  fam.count = {
    make: function (lv, R) {
      var form = lv === 4 ? pick(['sign', 'shape'], R) : pick(['letter', 'shape'], R), q = { fam: 'count', lv: lv, form: form, kind: 'count-' + form };
      var tilted = R() < (lv === 1 ? 0.75 : 0.85), deg = tilted ? pick(steps5(10, 350).filter(function (a) { return !flatDeg(a); }), R) : pick([0, 90, 180, 270], R);
      q.tilted = tilted; q.deg = deg;
      if (form === 'letter' || form === 'sign') {
        var chs = form === 'letter' ? [pick(Object.keys(LETTER), R)] : pick(WORDS, R).split('');
        if (form === 'sign') { deg = pick([-20, -15, -10, 10, 15, 20], R); q.deg = deg; q.tilted = true; }
        q.chs = chs; q.ans = chs.reduce(function (t, c) { return t + letterRight(LETTER[c]); }, 0); q.key = 'cl' + chs.join('') + deg;
        var bits = chs.map(function (c) { return joins(LETTER[c]).map(function (j) { return j.n; }).join(' + '); }).join(' + ');
        if (form === 'sign') { q.gold = true; q.needsModel = false; q.text = pick(SIGN, R) + ' says ' + chs.join('') + '. How many right angles are in the letters altogether?'; q.fig = figPlain(function () { return frame(letterSVG(chs, deg, { px: 300 })); }); }
        else { q.text = 'How many right angles are in this letter?'; q.fig = figModel(lv, function () { return frame(letterSVG(chs, deg)); }, function () { return frame(letterSVG(chs, deg, { dots: true })) + note('Check each circle. A corner makes 1 right angle, a T makes 2.'); }, '👀 Show me where strokes meet'); }
        dialQ(q, function () { return 'slip'; }, form === 'sign' ? ['t', 'o'] : ['o']);
        tipsQ(q, { 'slip': 'Check every place where strokes meet. A corner makes 1 right angle, and a T makes 2, one on each side: ' + bits + ' = ' + q.ans + '.' });
        q.explain = { steps: ['Find each place where strokes meet.', 'A corner makes 1, a T makes 2: ' + bits + ' = ' + q.ans + '.'], fig: exFig(function () { return frame(letterSVG(chs, deg, { dots: true, px: form === 'sign' ? 300 : 170, mh: '18vh' })); }) };
      } else {
        var base = pick(lv === 4 ? SHAPES_RA.concat(SHAPES_MORE) : SHAPES_RA, R), pts = rot(base, deg);
        q.pts = pts; q.ans = rightCorners(pts); q.key = 'cs' + base.join('') + deg;
        q.text = lv === 4 ? pick(['A tile at AISR has this shape.', 'A garden bed in Riyadh has this shape.', 'A flag at a sports day has this shape.'], R) + ' How many right angles does it have?' : 'How many right angles does this shape have?';
        if (lv === 4) { q.gold = true; q.fig = figPlain(function () { return frame(shapeFig(pts)); }); }
        else q.fig = figModel(lv, function () { return frame(shapeFig(pts)); }, function () { return frame(polySVG(pts, { corners: true })) + note('Check each numbered corner with a square corner.'); }, '👀 Number the corners');
        var tl = tilted;
        dialQ(q, function (v) { return tl && v < q.ans ? 'right-orientation' : 'slip'; });
        var say = q.ans === 0 ? 'No corner is a square corner: 0 right angles.' : q.ans === 1 ? '1 corner is a square corner: 1 right angle.' : q.ans + ' corners are square corners: ' + q.ans + ' right angles.';
        tipsQ(q, { 'right-orientation': 'Some corners are turned, but they are still square corners. Turn your head and check every corner. ' + say, 'slip': 'Check every corner with the corner of a page and count only the square corners. ' + say });
        q.explain = { steps: ['Check each corner with a square corner.', say], fig: exFig(function () { return frame(polySVG(pts, { corners: true, mh: '18vh' })); }) };
      }
      q.say = sp(q.text);
      return q;
    },
    board: function (q, R) {
      if (q.form === 'shape') {
        var base = [[0, 0], [3, 0], [2, 2], [0, 2]], P = rot(base, pick([20, 25, 30], R)).map(function (p) { return [200 + p[0] * 60, 110 + p[1] * 60]; }), nm = pick(NAMES, R);
        return { title: 'Count the right angles', steps: [
          { say: nm + ' says this shape has no right angles, because it is tilted. Let us check each corner.', ink: title('How many right angles?').concat([wPath(P, '', true)]) },
          { say: 'Lay a square corner in each corner, one at a time.', ink: P.map(function (p, i) { return tx(p[0] + (i === 1 || i === 2 ? 26 : -26), p[1] + 8, i + 1, 'small'); }) },
          { say: 'Corners 1 and 4 are square corners, even though the shape is turned.', ink: [wRing(P[0], 18), wRing(P[3], 18)] },
          { say: 'Corners 2 and 3 are not square corners.', ink: [tx(P[1][0] + 60, P[1][1], '✗', 'lab red'), tx(P[2][0] + 60, P[2][1], '✗', 'lab red')] },
          { say: 'So the shape has 2 right angles. Turning it does not change that.', ink: answerInk('2 right angles') }] };
      }
      var ch = pick(['F', 'T', 'E', 'H'].filter(function (c) { return !q.chs || q.chs.indexOf(c) < 0; }), R), segs = LETTER[ch], J = joins(segs), a = 20 * Math.PI / 180, C = [1.7, 3];
      function T(p) { var x = p[0] - C[0], y = p[1] - C[1]; return [170 + (x * Math.cos(a) - y * Math.sin(a)) * 34, 190 + (x * Math.sin(a) + y * Math.cos(a)) * 34]; }
      var ink = segs.map(function (s) { return wl(T(s[0]), T(s[1]), '', 'stroke:#B3261E;stroke-width:12'); });
      var total = J.reduce(function (t, j) { return t + j.n; }, 0), corners = J.filter(function (j) { return j.n === 1; }), ts = J.filter(function (j) { return j.n === 2; });
      var st = [{ say: 'How many right angles are in this letter ' + ch + '? It is turned, so look carefully.', ink: title('Right angles in ' + ch).concat(ink) }];
      if (corners.length) st.push({ say: 'Where strokes meet at a corner: 1 right angle each. ' + corners.length + (corners.length === 1 ? ' corner.' : ' corners.'), ink: corners.map(function (j) { return wRing(T(j.p), 20); }).concat([tx(420, 120, corners.length + ' × 1', 'lab')]) });
      if (ts.length) st.push({ say: 'Where one stroke meets the middle of another, a T: 2 right angles, one on each side. ' + ts.length + (ts.length === 1 ? ' T.' : ' Ts.'), ink: ts.map(function (j) { return wRing(T(j.p), 20); }).concat([tx(420, 180, ts.length + ' × 2', 'lab')]) });
      st.push({ say: 'Add them: ' + J.map(function (j) { return j.n; }).join(' + ') + ' = ' + total + '.', ink: answerInk(ch + ' has ' + total + ' right angles') });
      return { title: 'Count the right angles', steps: st };
    },
    audit: function (q) {
      if (q.chs) { if (q.ans !== q.chs.reduce(function (t, c) { return t + LCOUNT[c]; }, 0)) return 'letter count'; if (q.form === 'sign') q.needsModel = false; }
      else if (q.ans !== rightByAngle(q.pts)) return 'shape count';
      if (q.tilted && flatDeg(q.deg)) return 'tilted';
      return levelAudit(q);
    }
  };

  // 6. parallel, perpendicular or crossing?
  var REL = ['Parallel', 'Perpendicular', 'They cross, but not at a right angle'];
  var NEAR = [[[3, 1], [2, 1]], [[1, 3], [1, 2]], [[3, -1], [2, -1]], [[1, -3], [1, -2]], [[2, 1], [1, 1]], [[1, 2], [1, 1]]];
  function genPair(rel, lv, R, hard) {
    for (var g = 0; g < 500; g++) {
      var u = hard || lv === 4 ? pick(TILT, R) : dirFor(lv, R), v, P = [ri(0, 4, R), ri(0, 4, R)], A = { type: 'line', a: P, b: add(P, u) }, B;
      if (!inB(A.b, 5, 5)) continue;
      if (hard && rel === 2) { var nr = pick(NEAR, R); u = nr[0]; v = nr[1]; A.b = add(P, u); if (!inB(A.b, 5, 5)) continue; }
      if (rel === 0) { var Q = [ri(0, 4, R), ri(0, 4, R)]; if (Math.abs(cross(u, sub(Q, P))) < 1e-9 || !inB(add(Q, u), 5, 5)) continue; B = { type: 'line', a: Q, b: add(Q, u) }; }
      else {
        if (!(hard && rel === 2)) { v = rel === 1 ? perpOf(u, R) : pick(TILT.concat(AX), R); if (rel === 2 && (isPar(u, v) || isPerp(u, v))) continue; }
        var S = hard && rel === 2 ? [ri(0, 4, R), ri(0, 4, R)] : P;
        if (Math.abs(cross(u, sub(S, P))) < 1e-9 && hard && rel === 2) continue;
        if (!inB(add(S, v), 5, 5)) { v = [-v[0], -v[1]]; if (!inB(add(S, v), 5, 5)) continue; }
        B = { type: 'line', a: S, b: add(S, v) };
      }
      if (lv <= 3 || hard) { var I = rel ? lineX(A, B) : null; if (rel && !hard && !(I[0] >= 0 && I[1] >= 0 && I[0] <= 4 && I[1] <= 4)) continue; }
      return { A: A, B: B };
    }
    return rel === 0 ? { A: { type: 'line', a: [0, 1], b: [1, 0] }, B: { type: 'line', a: [0, 3], b: [1, 2] } } : rel === 1 ? { A: { type: 'line', a: [1, 1], b: [2, 2] }, B: { type: 'line', a: [1, 1], b: [2, 0] } } : { A: { type: 'line', a: [0, 0], b: [2, 1] }, B: { type: 'line', a: [0, 0], b: [1, 2] } };
  }
  var RELSAY = { 0: 'They run the same way and never meet: parallel.', 1: 'Where they meet, a square corner fits: perpendicular.', 2: 'They meet, but a square corner does not fit: they just cross.' };
  fam.par = {
    make: function (lv, R) {
      var form = lv === 4 ? pick(['map', 'board'], R) : 'board', rel = ri(0, 2, R), q = { fam: 'par', lv: lv, form: form, rel: rel, kind: 'par-' + form }, tilted;
      if (form === 'map') {
        var M = genMap(R), S2 = M.streets[rel + 1]; q.map = M; q.s1 = M.streets[0]; q.s2 = S2; tilted = true;
        q.text = 'A map of ' + M.city + '. What are ' + q.s1.name + ' and ' + S2.name + '?'; q.key = 'pm' + M.city + q.s1.ang + rel + S2.name;
        q.gold = true; q.fig = figPlain(function () { return frame(mapSVG(M.streets)); });
        q.explain = { steps: ['Follow the two streets. Do they meet? At a square corner?', RELSAY[rel]], fig: exFig(function () { return frame(mapSVG([q.s1, S2], '17vh')); }) };
      } else {
        var pr = genPair(rel, lv, R, lv === 4), A = pr.A, B = pr.B; q.A = A; q.B = B; tilted = !axis(dir(A)) && !axis(dir(B));
        q.key = 'pb' + A.a + A.b + B.a + B.b;
        q.text = lv === 4 ? 'Look carefully. What are these two lines?' : pick(['What are these two lines?', 'Two paths in a park. What are these lines?', 'Two roads on a map. What are these lines?'], R);
        if (lv === 4) { q.gold = true; q.fig = figPlain(function () { return gbBox([A, B]); }); }
        else q.fig = figModel(lv, function () { return gbBox([A, B], { w: 'min(190px,23vh)' }); }, function () { return gbBox([A, B], { extra: relOverlay(A, B, rel), w: 'min(150px,17vh)' }) + defCard(); }, '👀 Show me how to check');
        q.explain = { steps: [rel === 0 ? 'Check the gap between the lines in two places.' : 'Lay a square corner where the lines meet.', RELSAY[rel]], fig: exFig(function () { return gbBox([A, B], { extra: relOverlay(A, B, rel), w: 'min(130px,15vh)' }); }) };
      }
      q.tilted = tilted;
      choiceQ(q, REL.map(function (c, i) { return { t: c, ok: i === rel, tag: i === rel ? null : rel < 2 && tilted && i === 2 ? 'perp-upright' : 'slip' }; }), R, true);
      tipsQ(q, { 'perp-upright': rel === 0 ? 'These lines are tilted, but they run the same way and stay the same distance apart. They never meet, so they are parallel.' : 'These lines are tilted, but they meet at a square corner, so they are perpendicular. Turning does not change that.', 'slip': RELSAY[rel] + (rel === 2 ? ' Parallel lines never meet, and perpendicular lines meet at a square corner.' : '') });
      q.say = sp(q.text);
      return q;
    },
    board: function (q, R) {
      var rel = q.rel, nm = pick(NAMES, R);
      if (rel === 0) {
        var a0 = [110, 250], a1 = [330, 100], b0 = [260, 270], b1 = [480, 120];
        return { title: 'Parallel?', steps: [
          { say: nm + ' says these lines are not parallel, because they are tilted. Let us check.', ink: title('Parallel, perpendicular or crossing?').concat(wItem('line', a0, a1), wItem('line', b0, b1)) },
          { say: 'Measure the gap between them here.', ink: [wl([150, 223], [300, 243], 'ring')] },
          { say: 'And here. The gap is the same, so they will never meet.', ink: [wl([280, 134], [430, 154], 'ring')] },
          { say: 'They run the same way and never meet. They are parallel, even though they are tilted.', ink: answerInk('Parallel') }] };
      }
      var V = [300, 180], ua = rel === 1 ? 30 : 25, ub = rel === 1 ? 120 : 75, pa = bpt(V, ua, 160), pb = bpt(V, ub, 118), qa = bpt(V, ua + 180, 160), qb = bpt(V, ub + 180, 92);
      var u = sub(pa, V), w = sub(bpt(V, ua + 90, 10), V);
      return { title: rel === 1 ? 'Perpendicular?' : 'Crossing?', steps: [
        { say: (rel === 1 ? nm + ' says these lines are not perpendicular, because neither one goes straight across. ' : 'Are these lines perpendicular? ') + 'Let us check.', ink: title('Parallel, perpendicular or crossing?').concat(wItem('line', qa, pa), wItem('line', qb, pb)) },
        { say: 'They meet here, so they are not parallel.', ink: [wDot(V)] },
        { say: 'Lay a square corner where they meet, along one line.', ink: [wTester(V, u, w, 70)] },
        { say: rel === 1 ? 'The other line runs along the square corner. It fits!' : 'The other line does not run along the square corner. It does not fit.', ink: [tx(500, 130, rel === 1 ? 'it fits' : 'no fit', 'small')] },
        { say: rel === 1 ? 'So they are perpendicular, even though they are tilted.' : 'So they cross, but not at a right angle.', ink: answerInk(rel === 1 ? 'Perpendicular' : 'Crossing, not a right angle') }] };
    },
    audit: function (q) {
      var r = q.map ? relByAngle(sdir(q.s1), sdir(q.s2)) : relByAngle(dir(q.A), dir(q.B));
      if (r !== q.rel || q.ans !== r) return 'relation answer';
      if (q.A && (!inB(q.A.a, 5, 5) || !inB(q.A.b, 5, 5) || !inB(q.B.a, 5, 5) || !inB(q.B.b, 5, 5))) return 'off the board';
      return levelAudit(q);
    }
  };

  // 7. find the partner line: which blue line is parallel (perpendicular) to the green one? (gold: which street?)
  fam.partner = {
    make: function (lv, R) {
      var form = lv === 4 ? 'map' : 'pick', want = pick(['par', 'perp'], R), word = want === 'par' ? 'parallel' : 'perpendicular', q = { fam: 'partner', lv: lv, form: form, want: want, kind: 'partner-' + form };
      if (form === 'map') {
        var M = genMap(R), ref = M.streets[0], hit = M.streets[want === 'par' ? 1 : 2], oth = M.streets[want === 'par' ? 2 : 1], crs = M.streets[3];
        q.map = M; q.ref = ref; q.gold = true; q.fig = figPlain(function () { return frame(mapSVG(M.streets)); });
        q.text = 'A map of ' + M.city + '. Which street is ' + word + ' to ' + ref.name + '?'; q.key = 'tm' + M.city + ref.ang + want + ref.name;
        choiceQ(q, [{ t: hit.name, ok: true, st: hit }, { t: oth.name, tag: 'slip', st: oth }, { t: crs.name, tag: 'perp-upright', st: crs }], R);
        tipsQ(q, { 'perp-upright': 'That street crosses ' + ref.name + ' but not at a square corner. ' + (want === 'par' ? 'A parallel street runs the same way and never meets it.' : 'A perpendicular street meets it at a square corner, even on a tilted map.'),
          'slip': want === 'par' ? 'That street meets ' + ref.name + ' at a square corner: it is perpendicular. Parallel streets never meet.' : 'That street runs the same way as ' + ref.name + ' and never meets it: it is parallel. Perpendicular streets meet at a square corner.' });
        q.explain = { steps: [want === 'par' ? 'Look for the street that runs the same way and never meets ' + ref.name + '.' : 'Look for the street that meets ' + ref.name + ' at a square corner.', hit.name + ' is ' + word + ' to ' + ref.name + '.'], fig: exFig(function () { return frame(mapSVG([ref, hit], '17vh')); }) };
      } else {
        var G, gd, blue = null, up = null, other = null, tl = R() < (lv === 1 ? 0.7 : 0.85);
        for (var g = 0; g < 500 && !(blue && up && other); g++) {
          gd = tl ? pick(TILT, R) : pick(AX, R); var P = [ri(0, 4, R), ri(0, 4, R)]; G = { type: 'line', a: P, b: add(P, gd) }; if (!inB(G.b, 5, 5)) continue;
          var mk = function (rel) { var pr = genPairFrom(G, rel, R); return pr; };
          blue = mk(want === 'par' ? 0 : 1); other = mk(want === 'par' ? 1 : 0);
          if (tl) { var ax = pick(AX, R); up = { type: 'line', a: P, b: add(P, ax) }; if (!inB(up.b, 5, 5)) { up.b = add(P, ax, -1); if (!inB(up.b, 5, 5)) up = null; } }
          else up = mk(2);
        }
        q.G = G; q.text = 'Which blue line is ' + word + ' to the green line?'; q.key = 'tp' + want + G.a + G.b + blue.a + blue.b;
        choiceQ(q, [{ ok: true, it: blue, h: chBoard([blue], [G]) }, { tag: tl ? 'perp-upright' : 'slip', it: up, h: chBoard([up], [G]) }, { tag: 'slip', it: other, h: chBoard([other], [G]) }], R, false, 'Picture');
        q.fig = figModel(lv, null, defCard, '👀 What do the words mean?');
        tipsQ(q, { 'perp-upright': want === 'par' ? 'That line goes straight across or up and down, but it does not run the same way as the green line. A parallel line can be tilted too.' : 'That line goes straight across or up and down, but it does not meet the green line at a square corner. Perpendicular lines can be tilted.',
          'slip': want === 'par' ? 'Parallel lines run the same way and never meet. Look for the blue line that never meets the green one.' : 'Perpendicular lines meet at a square corner. Look for the blue line that makes a square corner with the green one.' });
        var B0 = blue;
        q.explain = { steps: [want === 'par' ? 'Parallel: the same way, never meeting.' : 'Perpendicular: meeting at a square corner, even when tilted.', 'Only one blue line is ' + word + ' to the green line.'], fig: exFig(function () { return gbBox([B0], { given: [G], extra: relOverlay(G, B0, want === 'par' ? 0 : 1), w: 'min(130px,15vh)' }); }) };
      }
      q.say = sp(q.text);
      return q;
    },
    board: function (q, R) {
      var want = q.want, X = function (p) { return [90 + 50 * p[0], 68 + 50 * p[1]]; }, pegs = [], nm = pick(NAMES, R);
      for (var y = 0; y <= 4; y++) for (var x = 0; x <= 5; x++) pegs.push({ t: 'circle', cx: X([x, y])[0], cy: X([x, y])[1], r: 4, cls: 'one' });
      var g0 = X([0, 4]), g1 = X([2, 0]);
      var st = [{ say: 'Here is a green line on a peg board. It goes 1 across and 2 up for each step.', ink: title('Find a ' + (want === 'par' ? 'parallel' : 'perpendicular') + ' line').concat(pegs, [wl(g0, g1, 'ring'), tx(360, 120, '1 across, 2 up', 'small', 'start')]) },
        { say: nm + ' picks a line that goes straight across. It does not ' + (want === 'par' ? 'run the same way as' : 'meet the green line at a square corner') + ', so it is not ' + (want === 'par' ? 'parallel.' : 'perpendicular.'), ink: [wl(X([0, 3]), X([5, 3]), 'cross'), tx(360, 170, '✗ straight across', 'small red', 'start')] }];
      if (want === 'par') st.push({ say: 'For a parallel line, start at another peg and use the same steps: 1 across, 2 up.', ink: [wl(X([2, 4]), X([4, 0])), tx(360, 220, '✓ same steps', 'small good', 'start')] },
        { say: 'The two lines stay the same distance apart and never meet.', ink: answerInk('Parallel: the same steps') });
      else st.push({ say: 'For a perpendicular line, turn the steps: 2 across and 1 down, from a peg on the green line.', ink: [wl(X([1, 2]), X([5, 4])), tx(360, 220, '✓ 2 across, 1 down', 'small good', 'start')] },
        { say: 'A square corner fits where they meet. They are perpendicular, even though both are tilted.', ink: [wTester(X([1, 2]), [2, 1], [1, -2], 34)].concat(answerInk('Perpendicular: turned steps')) });
      return { title: 'Find the partner line', steps: st };
    },
    audit: function (q) {
      var want = q.want === 'par' ? 0 : 1;
      if (q.map) {
        var r = function (st) { return relByAngle(sdir(q.ref), sdir(st)); };
        if (r(q.opts[q.ans].st) !== want || q.opts.filter(function (o) { return r(o.st) === want; }).length !== 1) return 'map answer';
      } else {
        var rr = function (it) { return relByAngle(dir(q.G), dir(it)); };
        if (rr(q.opts[q.ans].it) !== want || q.opts.filter(function (o) { return rr(o.it) === want; }).length !== 1) return 'partner answer';
        if (want === 0 && Math.abs(cross(dir(q.G), sub(q.opts[q.ans].it.a, q.G.a))) < 1e-9) return 'same line';
        if (!q.choicesHtml) return 'picture choices';
      }
      return levelAudit(q);
    }
  };
  // a line against a given line G: 0 parallel (through another peg), 1 perpendicular, 2 crossing (both through a peg on G)
  function genPairFrom(G, rel, R) {
    var u = dir(G);
    for (var g = 0; g < 300; g++) {
      if (rel === 0) { var Q = [ri(0, 4, R), ri(0, 4, R)], b = add(Q, u); if (Math.abs(cross(u, sub(Q, G.a))) < 1e-9 || !inB(b, 5, 5)) continue; return { type: 'line', a: Q, b: b }; }
      var v = rel === 1 ? perpOf(u, R) : pick(TILT, R); if (rel === 2 && (isPar(u, v) || isPerp(u, v))) continue;
      var S = R() < 0.5 ? G.a : G.b, e = add(S, v); if (!inB(e, 5, 5)) { e = add(S, v, -1); if (!inB(e, 5, 5)) continue; }
      return { type: 'line', a: S, b: e };
    }
    return null;
  }

  // 8. pairs of parallel sides in a quadrilateral (turned)
  var QUADS = [
    { n: 2, pts: [[0, 0], [3, 0], [3, 2], [0, 2]] }, { n: 2, pts: [[0, 0], [2, 0], [2, 2], [0, 2]] }, { n: 2, pts: [[1, 0], [4, 0], [3, 2], [0, 2]] }, { n: 2, pts: [[0, 1], [2, 0], [4, 1], [2, 2]] },
    { n: 1, pts: [[1, 0], [2.5, 0], [3.5, 2], [0, 2]] }, { n: 1, pts: [[0, 0], [2, 0], [3, 2], [0, 2]] }, { n: 1, pts: [[0.5, 0], [3, 0], [3, 2], [0, 2]] },
    { n: 0, pts: [[1, 0], [2, 1], [1, 3], [0, 1]] }, { n: 0, pts: [[0, 0], [3, 0.6], [2.6, 2.6], [0.4, 2]] }, { n: 0, pts: [[0, 0.4], [2.4, 0], [3, 2.2], [0.8, 2.8]] }
  ];
  var PSAY = ['No pair of opposite sides runs the same way: 0 pairs of parallel sides.', 'One pair of opposite sides runs the same way: 1 pair of parallel sides.', 'Both pairs of opposite sides run the same way: 2 pairs of parallel sides.'];
  var QCTX = ['A tile on the floor of a Riyadh souq has this shape.', 'A paper cut-out at the Janadriyah festival has this shape.', 'A window in the AISR library has this shape.', 'A garden bed at AISR has this shape.'];
  function quadOf(n, lv, R) { var base = pick(QUADS.filter(function (s) { return s.n === n; }), R), tl = R() < (lv === 1 ? 0.7 : 0.85), deg = tl ? pick(steps5(5, 355).filter(function (a) { return !flatDeg(a); }), R) : pick([0, 90, 180, 270], R); return { pts: rot(base.pts, deg), deg: deg, tilted: tl, base: base }; }
  fam.quad = {
    make: function (lv, R) {
      var form = lv === 4 ? pick(['pick', 'story'], R) : 'count', q = { fam: 'quad', lv: lv, form: form, kind: 'quad-' + form };
      if (form === 'pick') {
        var want = ri(0, 2, R), sh = [0, 1, 2].map(function (n) { return quadOf(n, lv, R); });
        q.want = want; q.gold = true; q.needsModel = false; q.fig = null; q.key = 'qp' + want + sh.map(function (s) { return s.deg; }).join(',');
        q.text = 'Which shape has ' + ['no parallel sides', 'exactly 1 pair of parallel sides', '2 pairs of parallel sides'][want] + '?';
        choiceQ(q, sh.map(function (s, n) { return { ok: n === want, tag: 'slip', pts: s.pts, h: chShape(s.pts) }; }), R, false, 'Shape');
        tipsQ(q, { 'slip': 'Check each shape: do sides 1 and 3 run the same way? Do sides 2 and 4? Count the pairs that do.' });
        var W = sh[want].pts;
        q.explain = { steps: ['Check the opposite sides of each shape: 1 and 3, then 2 and 4.', PSAY[want]], fig: exFig(function () { return frame(polySVG(W, { sides: true, mh: '18vh' })); }) };
      } else {
        var n = ri(0, 2, R), s = quadOf(n, lv, R), pts = s.pts, tilted = edges(pts).every(function (e) { return !axis(e); });
        q.pts = pts; q.n = parPairs(pts); q.key = 'qc' + form + s.base.pts.join('') + s.deg;
        q.text = (form === 'story' ? pick(QCTX, R) + ' How many pairs of parallel sides does it have?' : 'How many pairs of parallel sides does this shape have?');
        if (form === 'story') { q.gold = true; q.fig = figPlain(function () { return frame(shapeFig(pts)); }); }
        else q.fig = figModel(lv, function () { return frame(shapeFig(pts)); }, function () { return frame(polySVG(pts, { sides: true })) + note('Check sides 1 and 3, then sides 2 and 4. Do they run the same way?'); }, '👀 Number the sides');
        choiceQ(q, ['0', '1', '2'].map(function (c, i) { return { t: c, ok: i === q.n, tag: i < q.n && tilted ? 'perp-upright' : 'slip' }; }), R, true);
        tipsQ(q, { 'perp-upright': 'The shape is turned, but turning does not change its sides. ' + PSAY[q.n], 'slip': 'Look at each pair of opposite sides. A pair is parallel when the sides run the same way and never meet. ' + PSAY[q.n] });
        q.explain = { steps: ['Check the opposite sides: 1 and 3, then 2 and 4.', PSAY[q.n]], fig: exFig(function () { return frame(polySVG(pts, { sides: true, mh: '18vh' })); }) };
      }
      q.say = sp(q.text);
      return q;
    },
    board: function (q, R) {
      var trap = q.n !== 1 && q.want !== 1, base = trap ? [[1, 0], [2.5, 0], [3.5, 2], [0, 2]] : [[1, 0], [4, 0], [3, 2], [0, 2]], P = rot(base, pick([20, 25, 30], R)).map(function (p) { return [150 + p[0] * 62, 90 + p[1] * 62]; });
      var mid = function (i) { var a = P[i], b = P[(i + 1) % 4]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }, C = [0, 0]; P.forEach(function (p) { C[0] += p[0] / 4; C[1] += p[1] / 4; });
      var lab = function (i) { var m = mid(i), d = unit(sub(m, C)); return tx(m[0] + d[0] * 26, m[1] + d[1] * 26 + 8, i + 1, 'small'); }, nm = pick(NAMES, R);
      return { title: 'Pairs of parallel sides', steps: [
        { say: nm + ' says this shape has no parallel sides, because no side goes straight across. Let us check.', ink: title('How many pairs of parallel sides?').concat([wPath(P, '', true)]) },
        { say: 'Number the sides, then check the opposite pairs: 1 and 3, then 2 and 4.', ink: [0, 1, 2, 3].map(lab) },
        { say: 'Sides 1 and 3 run the same way and never meet: a parallel pair.', ink: [wl(P[0], P[1], 'ring'), wl(P[2], P[3], 'ring')] },
        { say: trap ? 'Sides 2 and 4 lean towards each other: they would meet. Not parallel.' : 'Sides 2 and 4 also run the same way: another parallel pair.', ink: trap ? [wl(P[1], P[2], 'cross'), wl(P[3], P[0], 'cross')] : [wl(P[1], P[2], 'ring'), wl(P[3], P[0], 'ring')] },
        { say: 'So the shape has ' + (trap ? '1 pair' : '2 pairs') + ' of parallel sides, even though it is turned.', ink: answerInk(trap ? '1 pair of parallel sides' : '2 pairs of parallel sides') }] };
    },
    audit: function (q) {
      if (q.form === 'pick') {
        if (parPairsByAngle(q.opts[q.ans].pts) !== q.want) return 'pick answer';
        if (q.opts.filter(function (o) { return parPairsByAngle(o.pts) === q.want; }).length !== 1) return 'two answers';
        q.needsModel = false;
      } else if (parPairsByAngle(q.pts) !== q.n || q.choices[q.ans] !== String(q.n)) return 'pairs answer';
      return levelAudit(q);
    }
  };

  // a skill from one family: make at the score's level, never one of the recent questions
  function skill(name, id) {
    var f = fam[name];
    return { id: id, make: function (score, R, recent) { var lv = lev(score); return fresh(function (R) { var q = f.make(lv, R); q.level = lv; return q; }, R, recent || []); }, board: f.board, audit: f.audit, boardAudit: boardAudit };
  }

  window.G23Gla = { ri: ri, pick: pick, shuffle: shuffle, lev: lev, fresh: fresh, fam: fam, skill: skill, boardAudit: boardAudit };
})();
