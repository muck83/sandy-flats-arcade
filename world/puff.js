/* Sandy Flats world: a flat drawing made round. It takes the drawing's shape (which points are inside it) and gives a mesh.
   solid(M, o): no page needed. M: { w, h, sc, x0, y0, a } is a picture of the shape: a[] is 0 to 255 for each point, sc points to a
   drawing unit, (x0, y0) the drawing point of its corner. o.cell: the size of the mesh's squares; o.skin(x, y): how far the body
   stands out. The modes:
     pillow   a cushion about the plane z          ears, wings held out, things in the hand
     relief   raised a little from the body         eyes, a mouth, glasses, a medal (front only)
     shell    wraps round the head or body          hats, hair (o.fill: the back is closed above this height)
     collar   a relief at the front and the back    a scarf
     drape    hangs behind the body                 a cape, a backpack
   Heights are in drawing units, + towards the front. */
(function (root) {
  'use strict';
  // for each point, how far inside the shape it is (minus: how far outside)
  function edt(f, w, h) {
    var n = Math.max(w, h), d = new Float64Array(n), g = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1), x, y;
    function pass(m) {
      var k = 0, q; v[0] = 0; z[0] = -1e20; z[1] = 1e20;
      for (q = 1; q < m; q++) { var s; do { s = ((g[q] + q * q) - (g[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); } while (s <= z[k] && --k >= 0); k++; v[k] = q; z[k] = s; z[k + 1] = 1e20; }
      for (q = 0, k = 0; q < m; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) * (q - v[k]) + g[v[k]]; }
    }
    for (x = 0; x < w; x++) { for (y = 0; y < h; y++) g[y] = f[y * w + x]; pass(h); for (y = 0; y < h; y++) f[y * w + x] = d[y]; }
    for (y = 0; y < h; y++) { for (x = 0; x < w; x++) g[x] = f[y * w + x]; pass(w); for (x = 0; x < w; x++) f[y * w + x] = d[x]; }
    return f;
  }
  function field(a, w, h, sc) {
    var i, n = w * h, inn = new Float64Array(n), out = new Float64Array(n), r = new Float32Array(n);
    for (i = 0; i < n; i++) { var k = a[i] > 127; inn[i] = k ? 1e12 : 0; out[i] = k ? 0 : 1e12; }
    edt(inn, w, h); edt(out, w, h); for (i = 0; i < n; i++) r[i] = (Math.min(1e5, Math.sqrt(inn[i])) - Math.min(1e5, Math.sqrt(out[i]))) / sc;
    return r;
  }
  function sampler(F, M) { return function (x, y) { var u = (x - M.x0) * M.sc, v = (y - M.y0) * M.sc, i = Math.max(0, Math.min(M.w - 2, Math.floor(u))), j = Math.max(0, Math.min(M.h - 2, Math.floor(v))), p = Math.max(0, Math.min(1, u - i)), q = Math.max(0, Math.min(1, v - j)), k = j * M.w + i; return (F[k] * (1 - p) + F[k + 1] * p) * (1 - q) + (F[k + M.w] * (1 - p) + F[k + M.w + 1] * p) * q; }; }
  // the widest reach of the shape on each row, smoothed: what a dome or a brim turns about
  function rows(a, M) {
    var lo = [], hi = [], y, x, i; for (y = 0; y < M.h; y++) { var p = -1, q = -1; for (x = 0; x < M.w; x++) if (a[y * M.w + x] > 127) { if (p < 0) p = x; q = x; } lo.push(p); hi.push(q); }
    var C = [], R = [], s = Math.round(1.6 * M.sc);
    for (y = 0; y < M.h; y++) { var c = 0, r = 0, n = 0; for (i = -s; i <= s; i++) if (lo[y + i] >= 0) { c += (lo[y + i] + hi[y + i]) / 2; r += (hi[y + i] - lo[y + i]) / 2; n++; } C.push(n ? c / n / M.sc + M.x0 : 60); R.push(n ? r / n / M.sc : 0); }
    return { lo: lo, hi: hi, at: function (y) { var j = Math.max(0, Math.min(M.h - 1, Math.round((y - M.y0) * M.sc))); return [C[j], R[j]]; } };
  }
  function solid(M, o) {
    var cell = o.cell || 2, skin = o.skin || function () { return 0; }, r = o.r || 6, th = o.th == null ? 4 : o.th, z0 = o.z || 0, DEPTH = o.depth || .87, both = o.mode !== 'relief';
    var W = rows(M.a, M), fill = o.fill != null && o.mode === 'shell', back = M.a, fa = field(M.a, M.w, M.h, M.sc), fb = fa;
    if (fill) { back = M.a.slice(); var lim = Math.min(M.h, Math.round((o.fill - M.y0) * M.sc)); for (var y = 0; y < lim; y++) for (var x = W.lo[y]; x >= 0 && x <= W.hi[y]; x++) back[y * M.w + x] = 255; fb = field(back, M.w, M.h, M.sc); }
    // a dome closes over the top: how far a point is below the shape's top edge, column by column
    var tops = []; if (o.mode === 'shell' && !o.open) { var raw = []; for (var tx = 0; tx < M.w; tx++) { var ty = 0; while (ty < M.h && M.a[ty * M.w + tx] <= 127) ty++; raw.push(ty); } for (tx = 0; tx < M.w; tx++) tops.push(raw[tx]); }
    function crown(x, y) { if (!tops.length) return 1; var j = Math.max(0, Math.min(M.w - 1, Math.round((x - M.x0) * M.sc))), d = (y - M.y0 - tops[j] / M.sc) / 11; if (d >= 1) return 1; d = 1 - Math.max(0, d); return Math.sqrt(1 - d * d); }
    function soft(s) { if (s <= 0) return 0; var k = 1 - Math.min(1, s / r); return th * Math.sqrt(1 - k * k); }
    function dome(x, y) { var q = W.at(y), d = x - q[0]; return q[1] > Math.abs(d) ? DEPTH * Math.sqrt(q[1] * q[1] - d * d) : 0; }
    function lift(x, y, s, side) {
      var h = soft(s), e = Math.min(1, Math.max(0, s) / 2.5); e = Math.sqrt(e * (2 - e));   // e: the rim closes
      switch (o.mode) {
        case 'relief': return skin(x, y) + z0 + (s <= 0 ? -.5 : h);
        case 'collar': return side * (skin(x, y) + z0 + (s <= 0 ? -.5 : h));
        case 'drape': return -(o.flat ? skin(60, y) * .9 : skin(x, y)) - z0 - th + side * h;
        case 'shell': var b = Math.max(dome(x, y), skin(x, y)), c = crown(x, y); return side * (o.front != null && side > 0 ? o.front : 1) * Math.max((b + h) * c, skin(x, y) ? skin(x, y) + .6 * c : 0) * (b ? 1 : e);
      }
      return z0 + side * h;
    }
    var pos = [], uv = [], idx = [], sides = [];
    function sheet(F, side) {
      var S = sampler(F, M), nx = Math.ceil(M.w / M.sc / cell) + 1, ny = Math.ceil(M.h / M.sc / cell) + 1, id = new Int32Array(nx * ny).fill(-1), dil = Math.min(cell * .4, 1), inside = new Uint8Array(nx * ny), i, j;
      for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) inside[j * nx + i] = S(M.x0 + i * cell, M.y0 + j * cell) > -dil && M.x0 + i * cell <= M.x0 + M.w / M.sc && M.y0 + j * cell <= M.y0 + M.h / M.sc ? 1 : 0;
      var edges = {}, keys = []; function edge(p, q) { var a = Math.min(p, q) + '_' + Math.max(p, q); if (edges[a]) edges[a] = 0; else edges[a] = [p, q]; keys.push(a); }
      function vert(i, j) {
        var k = j * nx + i; if (id[k] >= 0) return id[k]; var x = M.x0 + i * cell, y = M.y0 + j * cell, s = S(x, y);
        if (!inside[k]) for (var t = 0; t < 3; t++) { var e = .75, gx = S(x + e, y) - S(x - e, y), gy = S(x, y + e) - S(x, y - e), l = Math.sqrt(gx * gx + gy * gy) || 1, m = Math.min(cell, -dil - s); x += gx / l * m; y += gy / l * m; s = S(x, y); }
        id[k] = pos.length / 3; pos.push(x, y, lift(x, y, inside[k] ? s + dil : 0, side)); uv.push(x, y); sides.push(side); return id[k];
      }
      for (j = 0; j < ny - 1; j++) for (i = 0; i < nx - 1; i++) {
        if (!(inside[j * nx + i] || inside[j * nx + i + 1] || inside[(j + 1) * nx + i] || inside[(j + 1) * nx + i + 1])) continue;
        var a = vert(i, j), b = vert(i + 1, j), c = vert(i + 1, j + 1), d = vert(i, j + 1);
        var f = (i + j) & 1 ? [a, d, c, a, c, b] : [a, d, b, b, d, c]; if (side < 0) f.reverse(); idx.push.apply(idx, f);
        var g = [j * nx + i, (j + 1) * nx + i, (j + 1) * nx + i + 1, j * nx + i + 1]; edge(g[0], g[1]); edge(g[1], g[2]); edge(g[2], g[3]); edge(g[3], g[0]);
      }
      return { id: id, edges: edges, keys: keys };
    }
    // join the front to the back along the rim, so there is no slit to see through
    var A = sheet(fa, 1), B = both ? sheet(fb, -1) : null;
    if (B) A.keys.forEach(function (k) { var e = A.edges[k]; if (!e || !B.edges[k]) return; A.edges[k] = 0; var a = A.id[e[0]], b = A.id[e[1]], c = B.id[e[1]], d = B.id[e[0]]; if (Math.abs(pos[a * 3 + 2] - pos[d * 3 + 2]) + Math.abs(pos[b * 3 + 2] - pos[c * 3 + 2]) > .2) idx.push(a, d, b, b, d, c); });
    return { pos: pos, uv: uv, idx: idx, side: sides, tris: idx.length / 3, filled: fill ? back : null };
  }
  root.WORLD_PUFF = { solid: solid, field: field };
})(typeof window !== 'undefined' ? window : globalThis);
