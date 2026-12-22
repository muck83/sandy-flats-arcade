/* Regions on paper, for the Lesson 14 notes. var K = U4Region(U4Sheet({ ... })); Blue stripes lean one way and green the other,
   so the overlap is a net, even in black and white. A dashed edge always means "less than" or "more than".
   K.map({ u, v, nx, ny, xn, yn, xs, ys: squares between numbers, rules: [{ a, b, c, op, col, lean, line: 1, shade: 1, lab, lx, ly }],
           pts: [[x, y, label, colour, open]], star: [x, y], alt }) */
window.U4Region = function (S) {
  'use strict';
  var P = S.P, Tx = S.Tx, K = {}, id = 0;
  function cut(L, f) { var o = []; L.forEach(function (p, i) { var q = L[(i + 1) % L.length], a = f(p), b = f(q); if (a >= 0) o.push(p); if ((a > 0 && b < 0) || (a < 0 && b > 0)) { var k = a / (a - b); o.push([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]); } }); return o; }
  function side(r) { var s = r.op[0] === '<' ? -1 : 1; return function (p) { return s * (r.a * p[0] + r.b * p[1] - r.c); }; }
  function ends(r, nx, ny) { var e = [], E = 1e-6; function add(x, y) { if (x > -E && x < nx + E && y > -E && y < ny + E && !e.some(function (q) { return Math.abs(q[0] - x) + Math.abs(q[1] - y) < 1e-4; })) e.push([x, y]); } if (r.b) { add(0, r.c / r.b); add(nx, (r.c - r.a * nx) / r.b); } if (r.a) { add(r.c / r.a, 0); add((r.c - r.b * ny) / r.a, ny); } return e; }
  K.cut = cut; K.side = side;
  K.map = function (o) {
    var u = o.u, v = o.v || u, L = o.bare ? 8 : 38, T = 10, W = L + o.nx * u + (o.r || 14), H = T + o.ny * v + (o.bare ? 8 : o.xn ? 34 : 20), s = '', i, X = function (x) { return +(L + x * u).toFixed(2); }, Y = function (y) { return +(T + (o.ny - y) * v).toFixed(2); }, all = [[0, 0], [o.nx, 0], [o.nx, o.ny], [0, o.ny]];
    function poly(Q) { return 'M' + Q.map(function (p) { return X(p[0]) + ' ' + Y(p[1]); }).join('L') + 'Z'; }
    (o.rules || []).forEach(function (r) { if (!r.shade) return; var g = 'h' + (++id), Q = cut(all, side(r)); if (Q.length > 2) s += '<defs><pattern id="' + g + '" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(' + (r.lean ? 45 : -45) + ')"><path d="M0 4H8" stroke="' + r.col + '" stroke-width="1.5"/></pattern></defs>' + P(poly(Q), { f: r.col, o: .1 }) + P(poly(Q), { f: 'url(#' + g + ')' }); });
    for (i = 0; i <= o.nx; i++) s += P('M' + X(i) + ' ' + Y(0) + 'V' + Y(o.ny), { s: '#aab3c1', w: .7, o: i % 2 ? .6 : 1 }); for (i = 0; i <= o.ny; i++) s += P('M' + X(0) + ' ' + Y(i) + 'H' + X(o.nx), { s: '#aab3c1', w: .7, o: i % 2 ? .6 : 1 });
    s += P('M' + X(0) + ' ' + Y(0) + 'H' + X(o.nx), { s: S.X, w: 2.2 }) + P('M' + X(0) + ' ' + Y(0) + 'V' + Y(o.ny), { s: S.Y, w: 2.2 });
    if (!o.bare) { for (i = 0; i <= o.nx; i += o.xs || 2) s += Tx(X(i), Y(0) + 14, i); for (i = o.ys || 2; i <= o.ny; i += o.ys || 2) s += Tx(X(0) - 6, Y(i) + 4, i, { a: 'end' }); }
    if (o.xn) s += Tx(X(o.nx / 2), Y(0) + 29, o.xn, { f: S.X, b: 1, z: 13.5 }); if (o.yn) s += Tx(11, Y(o.ny / 2), o.yn, { f: S.Y, b: 1, z: 13.5, r: 1 });
    (o.rules || []).forEach(function (r) { if (!r.line) return; var e = ends(r, o.nx, o.ny); if (e.length > 1) s += P('M' + X(e[0][0]) + ' ' + Y(e[0][1]) + 'L' + X(e[1][0]) + ' ' + Y(e[1][1]), { s: r.col, w: 3, d: r.op.length === 1 ? '9 7' : '' }); if (r.lab) s += Tx(X(r.lx), Y(r.ly), r.lab, { f: r.col, b: 1, z: 13, a: 'start', h: 5 }); });
    (o.pts || []).forEach(function (p) { s += '<circle cx="' + X(p[0]) + '" cy="' + Y(p[1]) + '" r="' + (p[4] ? 5 : 4.6) + '" fill="' + (p[4] ? '#fff' : p[3] || S.INK) + '" stroke="' + (p[4] ? p[3] || S.INK : '#fff') + '" stroke-width="' + (p[4] ? 2.2 : 1.4) + '"/>'; if (p[2]) s += Tx(X(p[0]) + (p[5] || 8), Y(p[1]) - 6, p[2], { a: p[5] < 0 ? 'end' : 'start', b: 1, z: 13, f: p[3], h: 5 }); });
    if (o.star) s += Tx(X(o.star[0]), Y(o.star[1]) + 7, '★', { z: 22, f: S.PEN, h: 5 }); return S.svg(Math.round(W), Math.round(H), s, o.alt || 'Graph');
  };
  /* the island between two floods, seen from the corner */
  K.isle = function (w, A, B, nx, ny) {
    var q = w / 200, s = '', k = 200 / (nx * 8.4 + ny * 5.2); function p(x, y, h) { return [((6 + ny * 5.2 * k * .93 - y * 5.2 * k * .93 + x * 8.4 * k * .93) * q).toFixed(1), ((96 - y * 2.6 * k - x * 2 * k * .9 - h) * q + 8).toFixed(1)]; } function pl(Q, h) { return 'M' + Q.map(function (z) { return p(z[0], z[1], z[2] == null ? h || 0 : z[2]).join(' '); }).join('L') + 'Z'; }
    var all = [[0, 0], [nx, 0], [nx, ny], [0, ny]], neg = function (f) { return function (z) { return -f(z); }; }, a = side(A), b = side(B), dry = cut(cut(all, a), b); s += P(pl([[0, 0, 0], [nx, 0, 0], [nx, 0, -9], [0, 0, -9]]), { f: '#9fb6c6' }) + P(pl([[0, 0, 0], [0, ny, 0], [0, ny, -9], [0, 0, -9]]), { f: '#8aa3b5' }) + P(pl(cut(all, neg(b))), { f: '#A9D9A0' }) + P(pl(cut(all, neg(a))), { f: '#8CCBE8' });
    var c = dry.reduce(function (m, z) { return [m[0] + z[0] / dry.length, m[1] + z[1] / dry.length]; }, [0, 0]), top = dry.map(function (z) { return [z[0] + (c[0] - z[0]) * .34, z[1] + (c[1] - z[1]) * .34, 13]; }); dry.forEach(function (z, i) { var j = (i + 1) % dry.length; s += P(pl([[z[0], z[1], 0], [dry[j][0], dry[j][1], 0], top[j], top[i]]), { f: i % 2 ? '#D9B878' : '#EBD29A', s: '#8a6a34', w: .8 }); }); s += P(pl(top), { f: '#DDEFC8', s: S.INK, w: 1.4 });
    return '<svg width="' + w + '" height="' + Math.round(118 * q) + '" viewBox="0 -2 ' + w + ' ' + Math.round(118 * q) + '" role="img" aria-label="Dry ground between two floods">' + s + '</svg>';
  };
  return K;
};
