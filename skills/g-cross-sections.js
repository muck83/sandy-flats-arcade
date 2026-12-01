/* Skill: Cross-sections and solids of rotation (g-cross-sections).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a 3D slicing manipulative, guided
   practice in decide / do steps, then On your own. Problems are generated fresh each time; every answer is computed
   and then checked a second way before it is used. */
(function () {
  'use strict';
  var ID = 'g-cross-sections';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var v = function (s) { return '<i class="mv">' + s + '</i>'; };   // an italic variable
  var fr = function (a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; };
  var HALF = fr(1, 2);
  var UNITS = ['cm', 'in', 'ft'];
  var DEG = Math.PI / 180, SLANT = 32 * DEG, STEPS = 20;

  var CSS = [
    '.gcs-manip{margin:10px 0;max-width:600px}',
    '.gcs-svg{width:100%;height:auto;display:block;background:var(--paper,#FBF7EC);border-radius:12px;touch-action:none;-webkit-user-select:none;user-select:none;cursor:grab}',
    '.gcs-svg:focus{outline:3px solid var(--marquee,#FFC94A);outline-offset:2px}',
    '.gcs-e{stroke:#1F3F78;stroke-width:2.6;fill:none;stroke-linejoin:round;stroke-linecap:round}',
    '.gcs-hid{stroke:#7C86A0;stroke-width:1.6;fill:none;stroke-dasharray:5 5}',
    '.gcs-body{fill:rgba(91,150,230,.16);stroke:none}',
    '.gcs-plane{fill:rgba(107,51,184,.16);stroke:#6B33B8;stroke-width:1.8}',
    '.gcs-cut{fill:rgba(255,170,40,.75);stroke:#A35A00;stroke-width:2.4;stroke-linejoin:round}',
    '.gcs-panel{fill:#FFFFFF;stroke:#C9C2AE;stroke-width:1.5}',
    '.gcs-ptitle{font:700 13px var(--ui,system-ui,sans-serif);fill:#4A4560;text-anchor:middle}',
    '.gcs-axis{stroke:#B0362A;stroke-width:2;stroke-dasharray:8 5}',
    '.gcs-flat{fill:rgba(46,143,99,.35);stroke:#1E6B47;stroke-width:2.6;stroke-linejoin:round}',
    '.gcs-ghost{fill:none;stroke:#1E6B47;stroke-width:1.6;stroke-dasharray:5 4}',
    '.gcs-trace{fill:none;stroke:#B86A00;stroke-width:2.2}',
    '.gcs-arrow{fill:none;stroke:#B0362A;stroke-width:2.2}',
    '.gcs-ah{fill:#B0362A}',
    '.gcs-lab{font:700 15px var(--ui,system-ui,sans-serif);fill:#1B1A22;text-anchor:middle;dominant-baseline:central;paint-order:stroke;stroke:#FBF7EC;stroke-width:5px;stroke-linejoin:round}',
    '.gcs-read{font-size:15px;margin-top:6px;min-height:1.3em}',
    '.gcs-btns{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}',
    '.gcs-btns .btn[aria-pressed=true]{outline:2px solid var(--marquee,#FFC94A)}',
    '.gcs-tip{font-size:13px;color:var(--muted);margin-top:4px}'
  ].join('\n');
  function css() { if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return; var s = document.createElement('style'); s.id = 'sk-' + ID; s.textContent = CSS; document.head.appendChild(s); }

  /* ---------------- 3D helpers ---------------- */
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function sub3(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function norm(a) { var L = Math.sqrt(dot(a, a)) || 1; return [a[0] / L, a[1] / L, a[2] / L]; }
  // a solid as a convex polyhedron (curved solids as 64-sided ones, drawn with smooth outlines)
  function solidOf(c) {
    var V = [], F = [], i, N = 64, kind = c.solid || 'cube';
    function box(lx, h, lz) {
      var x = lx / 2, z = lz / 2;
      V = [[-x, 0, -z], [x, 0, -z], [x, 0, z], [-x, 0, z], [-x, h, -z], [x, h, -z], [x, h, z], [-x, h, z]];
      F = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]];
      return { H: h, R: Math.max(x, z) };
    }
    var o;
    if (kind === 'cube') o = box(c.a || 4, c.a || 4, c.a || 4);
    else if (kind === 'box') o = box(c.lx || 6, c.h || 5, c.lz || 4);
    else if (kind === 'pyr') { var s = (c.s || 6) / 2, hp = c.h || 6; V = [[-s, 0, -s], [s, 0, -s], [s, 0, s], [-s, 0, s], [0, hp, 0]]; F = [[0, 1, 2, 3], [0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]]; o = { H: hp, R: s }; }
    else {
      var r = c.r || 3, hc = c.h || 6, cone = kind === 'cone';
      for (i = 0; i < N; i++) V.push([r * Math.cos(2 * Math.PI * i / N), 0, r * Math.sin(2 * Math.PI * i / N)]);
      if (cone) { V.push([0, hc, 0]); for (i = 0; i < N; i++) F.push([i, (i + 1) % N, N]); }
      else { for (i = 0; i < N; i++) V.push([r * Math.cos(2 * Math.PI * i / N), hc, r * Math.sin(2 * Math.PI * i / N)]); for (i = 0; i < N; i++) F.push([i, (i + 1) % N, N + (i + 1) % N, N + i]); F.push(V.slice(N, 2 * N).map(function (_, k) { return N + k; })); }
      F.push(V.slice(0, N).map(function (_, k) { return k; }));
      o = { H: hc, R: r, curved: cone ? 'cone' : 'cyl', r: r };
    }
    o.V = V; o.F = F; o.kind = kind;
    var cen = [0, 0, 0]; V.forEach(function (p) { cen[0] += p[0] / V.length; cen[1] += p[1] / V.length; cen[2] += p[2] / V.length; });
    o.N = F.map(function (f) { var n = norm(cross(sub3(V[f[1]], V[f[0]]), sub3(V[f[2]], V[f[0]]))), m = [0, 0, 0]; f.forEach(function (k) { m = [m[0] + V[k][0] / f.length, m[1] + V[k][1] / f.length, m[2] + V[k][2] / f.length]; }); return dot(n, sub3(m, cen)) < 0 ? [-n[0], -n[1], -n[2]] : n; });
    var ed = {}; o.E = [];
    F.forEach(function (f, fi) { f.forEach(function (a, k) { var b = f[(k + 1) % f.length], key = Math.min(a, b) + '-' + Math.max(a, b); if (ed[key] == null) { ed[key] = o.E.length; o.E.push({ a: a, b: b, f: [fi] }); } else o.E[ed[key]].f.push(fi); }); });
    return o;
  }
  function planeOf(mode, pi, S) {   // n · p = c, from the plane's direction and its step (1 to STEPS − 1)
    var p = pi / STEPS;
    if (mode === 'v') return { n: [1, 0, 0], c: (p - 0.5) * 2 * S.R + 1e-4 };
    if (mode === 's') return { n: [Math.sin(SLANT), Math.cos(SLANT), 0], c: Math.cos(SLANT) * p * S.H + 1e-4 };
    return { n: [0, 1, 0], c: p * S.H + 1e-4 };
  }
  function basis(n) { if (Math.abs(n[1]) > 0.999) return [[1, 0, 0], [0, 0, -1]]; var e2 = norm(sub3([0, 1, 0], [n[0] * n[1], n[1] * n[1], n[2] * n[1]])); return [norm(cross(e2, n)), e2]; }
  // the cross-section: where the plane crosses the edges, in order around the cut
  function section(S, pl) {
    var pts = [];
    S.E.forEach(function (e) {
      var A = S.V[e.a], B = S.V[e.b], sa = dot(pl.n, A) - pl.c, sbb = dot(pl.n, B) - pl.c;
      if (sa * sbb < 0) { var t = sa / (sa - sbb); pts.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t]); }
    });
    var out = []; pts.forEach(function (p) { if (!out.some(function (q) { var d = sub3(p, q); return dot(d, d) < 1e-4; })) out.push(p); });
    if (out.length < 3) return null;
    var g = [0, 0, 0]; out.forEach(function (p) { g = [g[0] + p[0] / out.length, g[1] + p[1] / out.length, g[2] + p[2] / out.length]; });
    var bs = basis(pl.n), uv = out.map(function (p) { var d = sub3(p, g); return { p: p, u: dot(d, bs[0]), v: dot(d, bs[1]) }; });
    uv.sort(function (a, b) { return Math.atan2(a.v, a.u) - Math.atan2(b.v, b.u); });
    return uv;
  }
  function nameOf(sec) {   // what the cut face is called
    if (!sec) return 'no cut (the plane misses the solid)';
    var P = sec.map(function (q) { return [q.u, q.v]; }), changed = true, i;
    while (changed && P.length > 3) {   // drop corners that lie on a straight side
      changed = false;
      for (i = 0; i < P.length; i++) {
        var a = P[(i + P.length - 1) % P.length], b = P[i], c = P[(i + 1) % P.length];
        var t1 = Math.atan2(b[1] - a[1], b[0] - a[0]), t2 = Math.atan2(c[1] - b[1], c[0] - b[0]), d = Math.abs(((t2 - t1 + 3 * Math.PI) % (2 * Math.PI)) - Math.PI);
        if (d < 1.5 * DEG) { P.splice(i, 1); changed = true; break; }
      }
    }
    var n = P.length, L = P.map(function (p, k) { var q = P[(k + 1) % n]; return Math.hypot(q[0] - p[0], q[1] - p[1]); }), per = L.reduce(function (s, x) { return s + x; }, 0);
    if (n > 8) {
      if (Math.max.apply(null, L) > per * 0.12) return 'a shape with straight and curved sides';
      var ds = P.map(function (p) { return Math.hypot(p[0], p[1]); }), cx = 0, cy = 0; P.forEach(function (p) { cx += p[0] / n; cy += p[1] / n; });
      ds = P.map(function (p) { return Math.hypot(p[0] - cx, p[1] - cy); });
      return Math.max.apply(null, ds) / Math.min.apply(null, ds) < 1.04 ? 'a circle' : 'an ellipse (an oval)';
    }
    if (n === 3) return 'a triangle';
    if (n === 4) {
      var right = P.every(function (p, k) { var a = P[(k + n - 1) % n], c = P[(k + 1) % n]; var d = (a[0] - p[0]) * (c[0] - p[0]) + (a[1] - p[1]) * (c[1] - p[1]); return Math.abs(d) < 1e-3 * per * per; });
      if (right) return Math.abs(L[0] - L[1]) < 0.002 * per ? 'a square' : 'a rectangle';
      var par = function (i1, i2) { var a = P[i1], b = P[(i1 + 1) % 4], c = P[i2], d = P[(i2 + 1) % 4]; return Math.abs((b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0])) < 1e-3 * per * per; };
      return par(0, 2) || par(1, 3) ? 'a trapezoid' : 'a quadrilateral';
    }
    return ['', '', '', '', '', 'a pentagon', 'a hexagon', 'a heptagon', 'an octagon'][n];
  }

  /* ---------------- the manipulative ----------------
     slicing: cfg { solid: 'cube' | 'box' | 'pyr' | 'cyl' | 'cone', a, lx, lz, s, r, h, mode: 'h' | 'v' | 's', pi (plane
       step 1–19), modes (direction buttons), move (slide the plane), turn (turn the solid), face (show the cut face
       and its name) }
     spinning: cfg { spin: 'rect' | 'tri' | 'semi', a (along the axis), b (out from it), lab: { a, b }, th, spinBtn }
     both: still, noRead */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', still = !!cfg.still, noRead = !!cfg.noRead || still, locked = false;
    var spin = cfg.spin || null, showFace = !!cfg.face && !still && !noRead && !spin;
    var st = { mode: cfg.mode || 'h', pi: cfg.pi || 10, th: cfg.th || 0, yaw: cfg.yaw != null ? cfg.yaw : 30 };
    var canMove = !!cfg.move && !still, canTurn = !!cfg.turn && !still, canSpin = !!spin && !still && cfg.spinBtn !== false;
    var S = spin ? null : solidOf(cfg);
    var LW = 340, Wpx = showFace ? 560 : LW, Hpx = 320;
    var svg = sv('svg', { 'class': 'gcs-svg', viewBox: '0 0 ' + Wpx + ' ' + Hpx, role: 'img' });
    if (canMove || canTurn || canSpin) svg.setAttribute('tabindex', '0');
    var read = document.createElement('div'); read.className = 'gcs-read'; read.setAttribute('aria-live', 'polite');
    function sv(tag, at, txt) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; return e; }
    var EL = 22 * DEG;
    // the size of the drawing: the solid (or the spun solid) fills the left part
    var ext = spin ? { H: cfg.spin === 'semi' ? cfg.a : cfg.a, R: cfg.spin === 'semi' ? cfg.a / 2 : cfg.b } : { H: S.H, R: S.R * Math.SQRT2 };
    var k = spin ? Math.min(225 / (ext.H * 1.25 + 2 * ext.R * Math.sin(EL)), 270 / (2 * ext.R * 1.15)) : Math.min(215 / (ext.H + 2 * ext.R * Math.sin(EL)), 260 / (2 * ext.R * 1.2));
    var cx = LW / 2, cy = Hpx / 2 + (ext.H * k) / 2 - ext.R * k * Math.sin(EL) * 0.15;
    function view() { var f = st.yaw * DEG; return { d: [Math.sin(f) * Math.cos(EL), Math.sin(EL), Math.cos(f) * Math.cos(EL)], r: [Math.cos(f), 0, -Math.sin(f)], u: [-Math.sin(f) * Math.sin(EL), Math.cos(EL), -Math.cos(f) * Math.sin(EL)] }; }
    function pr(p, vw) { return [cx + k * dot(p, vw.r), cy - k * dot(p, vw.u)]; }
    function path(list, vw, close) { return list.map(function (p, i) { var q = pr(p, vw); return (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join(' ') + (close ? ' Z' : ''); }
    function ring(r, y, a0, a1, n) { var out = []; for (var i = 0; i <= n; i++) { var t = a0 + (a1 - a0) * i / n; out.push([r * Math.cos(t), y, r * Math.sin(t)]); } return out; }
    // a cylinder or cone, drawn with smooth edges: front of the base solid, back dashed, side outlines
    function curved(type, r, h, vw, g) {
      var N = 96, vis = [], i, pts = [];
      for (i = 0; i < N; i++) {
        var t = (i + 0.5) / N * 2 * Math.PI, nrm = type === 'cone' ? [h * Math.cos(t), r, h * Math.sin(t)] : [Math.cos(t), 0, Math.sin(t)];
        vis.push(dot(nrm, vw.d) > 0); pts.push([r * Math.cos(2 * Math.PI * i / N), 0, r * Math.sin(2 * Math.PI * i / N)]);
      }
      var front = [], back = [];
      for (i = 0; i < N; i++) (vis[i] ? front : back).push([pts[i], pts[(i + 1) % N]]);
      back.forEach(function (s) { g.hid.push(path(s, vw)); });
      front.forEach(function (s) { g.vis.push(path(s, vw)); });
      for (i = 0; i < N; i++) if (vis[i] !== vis[(i + 1) % N]) {
        var P = pts[(i + 1) % N];
        g.vis.push(path([P, type === 'cone' ? [0, h, 0] : [P[0], h, P[2]]], vw));
      }
      if (type === 'cyl') g.vis.push(path(ring(r, h, 0, 2 * Math.PI, 96), vw, true));
    }
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var vw = view();
      if (spin) return drawSpin(vw);
      var g = { hid: [], vis: [] }, i;
      // silhouette fill so the solid reads as a body
      if (S.curved) curved(S.curved, S.r, S.H, vw, g);
      else S.E.forEach(function (e) { var front = e.f.some(function (fi) { return dot(S.N[fi], vw.d) > 1e-9; }); (front ? g.vis : g.hid).push(path([S.V[e.a], S.V[e.b]], vw)); });
      var body = S.V.map(function (p) { return pr(p, vw); }), hull = convexHull(body);
      svg.appendChild(sv('path', { 'class': 'gcs-body', d: hull.map(function (q, j) { return (j ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join(' ') + ' Z' }));
      g.hid.forEach(function (d) { svg.appendChild(sv('path', { 'class': 'gcs-hid', d: d })); });
      var pl = planeOf(st.mode, st.pi, S), Ex = S.R * 1.35, sec = section(S, pl), corners;
      if (st.mode === 'h') corners = [[-Ex, pl.c, -Ex], [Ex, pl.c, -Ex], [Ex, pl.c, Ex], [-Ex, pl.c, Ex]];
      else if (st.mode === 'v') corners = [[pl.c, -0.12 * S.H, -Ex], [pl.c, -0.12 * S.H, Ex], [pl.c, 1.12 * S.H, Ex], [pl.c, 1.12 * S.H, -Ex]];
      else { var yy = function (x) { return (pl.c - Math.sin(SLANT) * x) / Math.cos(SLANT); }; corners = [[-Ex, yy(-Ex), -Ex], [Ex, yy(Ex), -Ex], [Ex, yy(Ex), Ex], [-Ex, yy(-Ex), Ex]]; }
      svg.appendChild(sv('path', { 'class': 'gcs-plane', d: path(corners, vw, true) }));
      if (showFace && sec) svg.appendChild(sv('path', { 'class': 'gcs-cut', d: path(sec.map(function (q) { return q.p; }), vw, true) }));
      g.vis.forEach(function (d) { svg.appendChild(sv('path', { 'class': 'gcs-e', d: d })); });
      var nm = nameOf(sec);
      if (showFace) {   // the cut face, true shape and to scale
        var PX = LW + 10, PW = Wpx - LW - 20, PCX = PX + PW / 2, PCY = Hpx / 2 + 8;
        svg.appendChild(sv('rect', { 'class': 'gcs-panel', x: PX, y: 14, width: PW, height: Hpx - 28, rx: 10 }));
        svg.appendChild(sv('text', { 'class': 'gcs-ptitle', x: PCX, y: 36 }, 'The cut face'));
        if (sec) { var kf = Math.min(k, (PW - 30) / (2 * S.R * 1.45), (Hpx - 90) / (S.H * 1.2)); svg.appendChild(sv('path', { 'class': 'gcs-cut', d: sec.map(function (q, j) { return (j ? 'L' : 'M') + (PCX + kf * q.u).toFixed(1) + ' ' + (PCY - kf * q.v).toFixed(1); }).join(' ') + ' Z' })); }
      }
      svg.setAttribute('aria-label', 'A ' + solidName(S.kind) + ' sliced by a ' + modeName(st.mode) + ' plane.' + (showFace ? ' The cross-section is ' + nm + '.' : ''));
      if (noRead) { read.innerHTML = ''; return; }
      read.innerHTML = '<b>' + modeName(st.mode).replace(/^./, function (c) { return c.toUpperCase(); }) + '</b> slice, ' + (st.mode === 'v' ? 'position' : 'height') + ' ' + st.pi + ' of ' + STEPS + '.' + (showFace ? ' Cross-section: <b>' + nm + '</b>.' : '');
    }
    function drawSpin(vw) {
      var a = cfg.a || 5, b = cfg.b || 3, th = st.th * DEG, t0 = -st.yaw * DEG, i;
      var shape = cfg.spin === 'rect' ? [[0, 0], [b, 0], [b, a], [0, a]] : cfg.spin === 'tri' ? [[0, 0], [b, 0], [0, a]] : (function () { var o = []; for (var j = 0; j <= 36; j++) { var t = Math.PI * j / 36; o.push([a / 2 * Math.sin(t), a / 2 + a / 2 * Math.cos(t)]); } return o; })();
      function at(p, ang) { return [p[0] * Math.cos(t0 + ang), p[1], p[0] * Math.sin(t0 + ang)]; }
      var outer = cfg.spin === 'rect' ? [[b, 0], [b, a]] : cfg.spin === 'tri' ? [[b, 0]] : [30, 60, 90, 120, 150].map(function (d) { return [a / 2 * Math.sin(d * DEG), a / 2 + a / 2 * Math.cos(d * DEG)]; });
      var full = st.th >= 360, top = cfg.spin === 'semi' ? a : a;
      svg.appendChild(sv('line', { 'class': 'gcs-axis', x1: cx, y1: pr([0, -0.12 * a, 0], vw)[1], x2: cx, y2: pr([0, 1.15 * top, 0], vw)[1] }));
      if (full) {
        var g = { hid: [], vis: [] };
        if (cfg.spin === 'semi') {
          var R = a / 2, c0 = pr([0, R, 0], vw);
          svg.appendChild(sv('circle', { 'class': 'gcs-body', cx: c0[0], cy: c0[1], r: k * R }));
          svg.appendChild(sv('circle', { 'class': 'gcs-e', cx: c0[0], cy: c0[1], r: k * R }));
          var eq = ring(R, R, 0, 2 * Math.PI, 96), fr2 = [], bk = [];
          for (i = 0; i < 96; i++) (dot([Math.cos((i + .5) / 96 * 2 * Math.PI), 0, Math.sin((i + .5) / 96 * 2 * Math.PI)], vw.d) > 0 ? fr2 : bk).push([eq[i], eq[i + 1]]);
          bk.forEach(function (s) { svg.appendChild(sv('path', { 'class': 'gcs-hid', d: path(s, vw) })); }); fr2.forEach(function (s) { svg.appendChild(sv('path', { 'class': 'gcs-e', d: path(s, vw) })); });
        } else {
          curved(cfg.spin === 'rect' ? 'cyl' : 'cone', b, a, vw, g);
          g.hid.forEach(function (d) { svg.appendChild(sv('path', { 'class': 'gcs-hid', d: d })); });
          g.vis.forEach(function (d) { svg.appendChild(sv('path', { 'class': 'gcs-e', d: d })); });
        }
      } else {
        if (st.th > 0) {
          svg.appendChild(sv('path', { 'class': 'gcs-ghost', d: path(shape.map(function (p) { return at(p, 0); }), vw, true) }));
          outer.forEach(function (p) { var arc = []; for (i = 0; i <= 48; i++) arc.push(at(p, th * i / 48)); svg.appendChild(sv('path', { 'class': 'gcs-trace', d: path(arc, vw) })); });
        }
      }
      svg.appendChild(sv('path', { 'class': 'gcs-flat', d: path(shape.map(function (p) { return at(p, full ? 0 : th); }), vw, true) }));
      if (st.th === 0) {   // side labels and a curved arrow showing the turn
        var lab = cfg.lab || {};
        if (lab.a) { var pa = pr(at([0, a / 2], 0), vw); svg.appendChild(sv('text', { 'class': 'gcs-lab', x: pa[0] - 14 - String(lab.a).length * 4.4, y: pa[1] }, lab.a)); }
        if (lab.b) { var pb = pr(at([b / 2, 0], 0), vw); svg.appendChild(sv('text', { 'class': 'gcs-lab', x: pb[0], y: pb[1] + 18 }, lab.b)); }
        var rr = Math.max(0.6, (cfg.spin === 'semi' ? a / 2 : b) * 0.45), yA = 1.13 * top, arc2 = [];
        for (i = 0; i <= 30; i++) arc2.push([rr * Math.cos((200 + 140 * i / 30) * DEG + t0 + Math.PI / 2), yA, rr * Math.sin((200 + 140 * i / 30) * DEG + t0 + Math.PI / 2)]);
        svg.appendChild(sv('path', { 'class': 'gcs-arrow', d: path(arc2, vw) }));
        var e1 = pr(arc2[30], vw), e0 = pr(arc2[27], vw), ang = Math.atan2(e1[1] - e0[1], e1[0] - e0[0]);
        svg.appendChild(sv('path', { 'class': 'gcs-ah', d: 'M' + (e1[0] + 9 * Math.cos(ang)) + ' ' + (e1[1] + 9 * Math.sin(ang)) + ' L' + (e1[0] + 7 * Math.cos(ang + 2.2)) + ' ' + (e1[1] + 7 * Math.sin(ang + 2.2)) + ' L' + (e1[0] + 7 * Math.cos(ang - 2.2)) + ' ' + (e1[1] + 7 * Math.sin(ang - 2.2)) + ' Z' }));
      }
      var solid = cfg.spin === 'rect' ? 'a cylinder' : cfg.spin === 'tri' ? 'a cone' : 'a sphere', flat = cfg.spin === 'rect' ? 'rectangle' : cfg.spin === 'tri' ? 'right triangle' : 'semicircle';
      svg.setAttribute('aria-label', 'A ' + flat + ' with an axis of rotation along one side' + (full && !noRead ? '. Turned all the way, it traced ' + solid + '.' : '.'));
      if (noRead) { read.innerHTML = ''; return; }
      read.innerHTML = 'Turned <b>' + Math.min(360, st.th) + '°</b> around the dashed axis.' + (full ? ' It traced <b>' + solid + '</b>.' : st.th > 0 ? ' The orange curves are the paths of the far corners: circles around the axis.' : '');
    }
    function set(o) {
      if (locked) return;
      if (o.mode) st.mode = o.mode;
      if (o.pi != null) st.pi = Math.max(1, Math.min(STEPS - 1, Math.round(o.pi)));
      if (o.th != null) st.th = Math.max(0, Math.min(360, Math.round(o.th)));
      if (o.yaw != null) st.yaw = ((o.yaw % 360) + 360) % 360;
      modeBtns.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.m === st.mode ? 'true' : 'false'); });
      draw();
    }
    svg.addEventListener('keydown', function (e) {
      if (locked) return;
      var kk = e.key, done = true;
      if (spin && canSpin && (kk === 'ArrowRight' || kk === 'ArrowUp')) set({ th: st.th + 15 });
      else if (spin && canSpin && (kk === 'ArrowLeft' || kk === 'ArrowDown')) set({ th: st.th - 15 });
      else if (!spin && canMove && kk === 'ArrowUp') set({ pi: st.pi + 1 });
      else if (!spin && canMove && kk === 'ArrowDown') set({ pi: st.pi - 1 });
      else if (!spin && canTurn && kk === 'ArrowLeft') set({ yaw: st.yaw - 10 });
      else if (!spin && canTurn && kk === 'ArrowRight') set({ yaw: st.yaw + 10 });
      else done = false;
      if (done) e.preventDefault();
    });
    var drag = null;
    svg.addEventListener('pointerdown', function (e) { if (locked || !(canMove || canTurn || canSpin)) return; drag = { x: e.clientX, y: e.clientY, st: JSON.parse(JSON.stringify(st)) }; try { svg.setPointerCapture(e.pointerId); } catch (er) { } e.preventDefault(); });
    svg.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var r = svg.getBoundingClientRect(), sc = Wpx / r.width, dx = (e.clientX - drag.x) * sc, dy = (e.clientY - drag.y) * sc;
      if (spin) { if (canSpin) set({ th: drag.st.th + dx * 1.2 }); return; }
      if (canMove && Math.abs(dy) >= Math.abs(dx)) set({ pi: drag.st.pi - dy / (S.H * k / STEPS) });
      else if (canTurn) set({ yaw: drag.st.yaw + dx * 0.6 });
    });
    svg.addEventListener('pointerup', function () { drag = null; });
    var btns = document.createElement('div'); btns.className = 'gcs-btns'; var modeBtns = [], allBtns = [];
    function btn(tx, f) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.textContent = tx; b.onclick = f; btns.appendChild(b); allBtns.push(b); return b; }
    if (!still && cfg.modes && !spin) [['h', '▭ Parallel to the base'], ['v', '▯ Vertical'], ['s', '⟋ Slanted']].forEach(function (m) { var b = btn(m[1], function () { set({ mode: m[0] }); }); b.dataset.m = m[0]; modeBtns.push(b); });
    if (canSpin) {
      btn('↻ Spin all the way', function () { var b = this; b.disabled = true; (function stp() { if (locked) return; set({ th: st.th >= 360 ? 15 : st.th + 15 }); if (st.th < 360) setTimeout(stp, 60); else b.disabled = false; })(); });
      btn('↺ Start again', function () { set({ th: 0 }); });
    }
    var node = document.createElement('div'); node.className = 'gcs-manip'; node.style.maxWidth = (showFace ? 600 : 400) + 'px';
    node.appendChild(svg); node.appendChild(read); if (btns.childNodes.length) node.appendChild(btns);
    var tips = [];
    if (canMove) tips.push('drag up and down (or use ↑ ↓) to move the plane');
    if (canTurn) tips.push('drag sideways (or use ← →) to turn the solid');
    if (canSpin) tips.push('drag sideways (or click it and use ← →) to spin the shape');
    if (tips.length) { var tip = document.createElement('div'); tip.className = 'gcs-tip'; tip.textContent = 'Click the picture, then ' + tips.join('; ') + '.'; node.appendChild(tip); }
    set({});
    return { node: node, get: function () { return { mode: st.mode, pi: st.pi, th: st.th, name: spin ? '' : nameOf(section(S, planeOf(st.mode, st.pi, S))) }; }, set: set, lock: function () { locked = true; allBtns.forEach(function (b) { b.disabled = true; }); svg.removeAttribute('tabindex'); svg.style.cursor = 'default'; } };
  }
  function convexHull(P) {
    var p = P.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }), lo = [], up = [], i;
    function cr(o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); }
    for (i = 0; i < p.length; i++) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p[i]) <= 0) lo.pop(); lo.push(p[i]); }
    for (i = p.length - 1; i >= 0; i--) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p[i]) <= 0) up.pop(); up.push(p[i]); }
    return lo.slice(0, -1).concat(up.slice(0, -1));
  }
  function solidName(k) { return { cube: 'cube', box: 'rectangular prism', pyr: 'square pyramid', cyl: 'cylinder', cone: 'cone' }[k] || 'solid'; }
  function modeName(m) { return m === 'v' ? 'vertical' : m === 's' ? 'slanted' : 'horizontal (parallel to the base)'; }
  function gcd(a, b) { while (b) { var t = a % b; a = b; b = t; } return a; }

  /* ---------------- the problems ----------------
     level 1 (Emerging): horizontal and vertical slices of prisms and cylinders, with the size of the cut face.
     level 2 (Developed): slices of pyramids and cones: parallel to the base (a smaller copy) or through the apex.
     level 3 (Deep, stretch): solids of rotation: what a rectangle, right triangle or semicircle traces, and its size. */
  var RULE_H = { kind: 'decide', key: 'rule-h', type: 'mc', q: 'The plane is parallel to the base. What does that tell you?', choices: ['The cross-section is the same shape as the base', 'The cross-section is the same shape as a side face', 'The cross-section is always a triangle'], ans: 0,
    hint: 'Picture slicing a loaf of bread straight across: every slice is the shape of the end.', why: 'A slice parallel to the base is the same shape as the base.' };
  function ruleV(apex) {
    return apex ? { kind: 'decide', key: 'rule-va', type: 'mc', q: 'The plane is vertical and passes through the apex. What does that tell you?', choices: ['The cut runs from one side of the base up to the apex', 'The cut is the same shape as the base', 'The cut is the same width all the way up'], ans: 0,
      hint: 'Follow the cut line: it starts across the base and ends at a single point on top.', why: 'A vertical cut through the apex is wide at the base and comes to a point at the apex.' }
      : { kind: 'decide', key: 'rule-v', type: 'mc', q: 'The plane is vertical, at right angles to the base. What does that tell you?', choices: ['The cut goes up the full height, so it is (width across) by (height)', 'The cut is the same shape as the base', 'The cut is a triangle'], ans: 0,
        hint: 'A vertical cut goes from the bottom face to the top face.', why: 'A vertical slice of a prism or cylinder runs the full height: a rectangle, width by height.' };
  }
  function shapeStep(names, ans, trapSay) {
    return { kind: 'do', type: 'mc', final: 1, q: 'What shape is the cross-section?', choices: names, ans: ans, hint: 'Use the rule from the last step. Picture the face the cut leaves behind.', why: 'The cross-section is a ' + names[ans].toLowerCase() + '.' + (trapSay ? ' ' + trapSay : '') };
  }
  function gen(level, R) {
    var u = R.pick(UNITS), en = E();
    if (level === 1) {
      var c = R.pick(['box-h', 'box-v', 'cube', 'cyl-h', 'cyl-v']);
      if (c === 'box-h' || c === 'box-v') {
        var lx = R.i(4, 9), lz = R.i(3, lx - 1), h = R.i(lx + 1, 12), vert = c === 'box-v';
        var Ab = lx * lz, As = lz * h, ans = vert ? As : Ab;
        return {
          q: 'A rectangular prism is ' + lx + ' ' + u + ' long, ' + lz + ' ' + u + ' wide and ' + h + ' ' + u + ' tall. A plane slices it ' + (vert ? 'vertically, parallel to its ' + lz + ' ' + u + ' by ' + h + ' ' + u + ' end' : 'parallel to its base') + ', as shown. What shape is the cross-section, and what is its area?',
          fig: { manip: { solid: 'box', lx: lx, lz: lz, h: h, mode: vert ? 'v' : 'h', pi: vert ? 13 : 9, turn: true, noRead: true } },
          steps: [
            vert ? ruleV(false) : RULE_H,
            shapeStep(['Rectangle', 'Triangle', 'Circle', 'Trapezoid'], 0, vert ? '' : 'It matches the ' + lx + ' by ' + lz + ' base.'),
            { kind: 'do', type: 'num', final: 1, lab: 'Area =', unit: u + '²', q: 'The rectangle is ' + (vert ? lz + ' ' + u + ' by ' + h : lx + ' ' + u + ' by ' + lz) + ' ' + u + '. Its area = ? ' + u + '²', ans: [ans], hint: 'Length × width of the cut face.',
              why: en.eq((vert ? lz + ' × ' + h : lx + ' × ' + lz) + ' = ' + ans + ' ' + u + '²'), trap: { v: vert ? [Ab] : [lx * h, As], say: vert ? 'That is the base. A vertical slice runs up the full height: width × height.' : 'That is a vertical slice. A slice parallel to the base copies the base.' } }
          ],
          verify: function () { var S = solidOf({ solid: 'box', lx: lx, lz: lz, h: h }), sec = section(S, planeOf(vert ? 'v' : 'h', vert ? 13 : 9, S)); return nameOf(sec) === 'a rectangle' && Math.abs(polyArea(sec) - ans) < 1e-6; }
        };
      }
      if (c === 'cube') {
        var a = R.i(3, 12), vc = R.f() < 0.5;
        return {
          q: 'A cube has edges of ' + a + ' ' + u + '. A plane slices it ' + (vc ? 'vertically, parallel to one face' : 'parallel to its base') + ', as shown. What shape is the cross-section, and what is its area?',
          fig: { manip: { solid: 'cube', a: a, mode: vc ? 'v' : 'h', pi: vc ? 12 : 8, turn: true, noRead: true } },
          steps: [
            vc ? ruleV(false) : RULE_H,
            shapeStep(['Square', 'Triangle', 'Rectangle that is not a square', 'Circle'], 0, 'Every edge of a cube is ' + a + ' ' + u + ', so both sides of the cut are ' + a + ' ' + u + '.'),
            { kind: 'do', type: 'num', final: 1, lab: 'Area =', unit: u + '²', q: 'The square is ' + a + ' ' + u + ' by ' + a + ' ' + u + '. Its area = ? ' + u + '²', ans: [a * a], hint: 'Side × side.', why: en.eq(a + ' × ' + a + ' = ' + a * a + ' ' + u + '²'), trap: { v: [4 * a], say: 'That is the distance around (the perimeter). Area is side × side.' } }
          ],
          verify: function () { var S = solidOf({ solid: 'cube', a: a }), sec = section(S, planeOf(vc ? 'v' : 'h', vc ? 12 : 8, S)); return nameOf(sec) === 'a square' && Math.abs(polyArea(sec) - a * a) < 1e-6; }
        };
      }
      var r = R.i(2, 9), hc = R.i(4, 14), cv = c === 'cyl-v'; if (hc === 2 * r) hc++;
      return {
        q: 'A cylinder has a radius of ' + r + ' ' + u + ' and a height of ' + hc + ' ' + u + '. A plane slices it ' + (cv ? 'vertically, straight down through the centre of the circles' : 'parallel to its base') + ', as shown. What shape is the cross-section? ' + (cv ? 'What is its area?' : 'What is its diameter?'),
        fig: { manip: { solid: 'cyl', r: r, h: hc, mode: cv ? 'v' : 'h', pi: cv ? 10 : 11, turn: true, noRead: true } },
        steps: cv ? [
          ruleV(false),
          shapeStep(['Rectangle', 'Circle', 'Ellipse (oval)', 'Triangle'], 0, 'Not every slice of a cylinder is a circle.'),
          { kind: 'do', type: 'num', q: 'The cut goes through the centre, all the way across the circle. How wide is it, in ' + u + '?', ans: [2 * r], hint: 'All the way across a circle, through the centre, is the diameter.', why: en.eq('2 × ' + r + ' = ' + 2 * r + ' ' + u) + 'The width is the diameter.', trap: { v: [r], say: 'That is the radius, only halfway across. The cut goes all the way through.' } },
          { kind: 'do', type: 'num', final: 1, lab: 'Area =', unit: u + '²', q: 'Area of the rectangle = ' + 2 * r + ' × ' + hc + ' = ? ' + u + '²', ans: [2 * r * hc], hint: 'Width × height.', why: en.eq(2 * r + ' × ' + hc + ' = ' + 2 * r * hc + ' ' + u + '²'), trap: { v: [r * hc], say: 'The width through the centre is the diameter, ' + 2 * r + ', not the radius.' } }
        ] : [
          RULE_H,
          shapeStep(['Circle', 'Rectangle', 'Ellipse (oval)', 'Triangle'], 0, 'A slice parallel to the base copies the circular base.'),
          { kind: 'do', type: 'num', final: 1, lab: 'Diameter =', unit: u, q: 'The circle is the same size as the base. Its diameter = ? ' + u, ans: [2 * r], hint: 'The diameter is twice the radius.', why: en.eq(v('d') + ' = 2' + v('r')) + en.eq(v('d') + ' = 2 × ' + r + ' = ' + 2 * r + ' ' + u), trap: { v: [r], say: 'That is the radius. The diameter goes all the way across.' } }
        ],
        verify: function () { var S = solidOf({ solid: 'cyl', r: r, h: hc }), sec = section(S, planeOf(cv ? 'v' : 'h', cv ? 10 : 11, S)); return nameOf(sec) === (cv ? 'a rectangle' : 'a circle') && (!cv || Math.abs(polyArea(sec) - 2 * r * hc) < 1e-3 * r * hc); }
      };
    }
    if (level === 2) {
      var cs = R.pick(['pyr-h', 'pyr-v', 'cone-h', 'cone-v']), cone = cs.indexOf('cone') === 0, horiz = /-h$/.test(cs);
      if (horiz) {
        var H, k, step, base, tries = 0;
        do { H = R.pick([6, 8, 9, 10, 12]); k = R.i(1, H - 1); step = H / gcd(H, H - k); base = step * R.i(Math.ceil((cone ? 2 : 4) / step), Math.floor((cone ? 9 : 16) / step)); tries++; } while ((base < (cone ? 2 : 4) || base === 0) && tries < 50);
        if (base < 2) { H = 8; k = 4; base = cone ? 6 : 8; }
        var below = H - k, sz = base * below / H, word = cone ? 'radius' : 'side';
        var pi = k / H * STEPS;
        return {
          q: 'A ' + (cone ? 'cone has a base radius' : 'square pyramid has a base with sides') + ' of ' + base + ' ' + u + ' and a height of ' + H + ' ' + u + '. A plane slices it parallel to the base, ' + k + ' ' + u + ' above the base. What shape is the cross-section, and what is its ' + word + '?',
          fig: { manip: { solid: cone ? 'cone' : 'pyr', s: base, r: base, h: H, mode: 'h', pi: pi, turn: true, noRead: true } },
          steps: [
            RULE_H,
            shapeStep(cone ? ['Circle', 'Triangle', 'Ellipse (oval)', 'Rectangle'] : ['Square', 'Triangle', 'Rectangle that is not a square', 'Trapezoid'], 0, 'It is smaller than the base, because the solid narrows toward the apex.'),
            { kind: 'decide', key: 'scale', type: 'mc', q: 'How does the size of the cut compare with the base?', choices: ['It is smaller: it shrinks evenly to a point at the apex', 'It is the same size as the base', 'It is bigger than the base'], ans: 0,
              hint: 'Slide the plane all the way to the apex in your head: what is left?', why: 'The ' + word + ' shrinks evenly from the base to 0 at the apex, so it depends on the distance from the apex.' },
            { kind: 'do', type: 'num', q: 'How far below the apex is the slice? ' + H + ' − ' + k + ' = ? ' + u, ans: [below], hint: 'The apex is at the full height.', why: en.eq(H + ' − ' + k + ' = ' + below + ' ' + u) },
            { kind: 'do', type: 'num', final: 1, lab: (cone ? 'Radius' : 'Side') + ' =', unit: u, q: 'The slice is ' + fr(below, H) + ' of the way down from the apex, so its ' + word + ' is ' + fr(below, H) + ' × ' + base + ' = ? ' + u, ans: [sz], hint: 'Multiply the base ' + word + ' by the fraction.',
              why: en.eq(fr(below, H) + ' × ' + base + ' = ' + sz + ' ' + u), trap: { v: [base, base * k / H].filter(function (x) { return x !== sz; }), say: 'Measure from the apex: the slice is ' + below + ' of the ' + H + ' ' + u + ' down from it, and the ' + word + ' is not the same as the base.' } }
          ],
          verify: function () { var S = solidOf({ solid: cone ? 'cone' : 'pyr', s: base, r: base, h: H }), sec = section(S, planeOf('h', pi, S)); if (nameOf(sec) !== (cone ? 'a circle' : 'a square')) return false; var w = Math.max.apply(null, sec.map(function (q) { return Math.abs(q.u); })); return cone ? Math.abs(w - sz) < 0.02 * sz + 1e-3 : Math.abs(2 * w - sz) < 1e-3; }
        };
      }
      var H2 = R.i(4, 12), b2 = cone ? R.i(2, 8) : R.i(3, 12); if (!cone && (b2 * H2) % 2) H2++;
      var wid = cone ? 2 * b2 : b2, area = wid * H2 / 2;
      return {
        q: 'A ' + (cone ? 'cone has a base radius' : 'square pyramid has base sides') + ' of ' + b2 + ' ' + u + ' and a height of ' + H2 + ' ' + u + '. A vertical plane slices it through the apex' + (cone ? '' : ', parallel to one edge of the base') + ', as shown. What shape is the cross-section, and what is its area?',
        fig: { manip: { solid: cone ? 'cone' : 'pyr', s: b2, r: b2, h: H2, mode: 'v', pi: 10, turn: true, noRead: true } },
        steps: [
          ruleV(true),
          shapeStep(['Triangle', cone ? 'Circle' : 'Square', 'Rectangle', 'Trapezoid'], 0, 'The cut starts across the base and comes to a point at the apex.'),
          { kind: 'do', type: 'num', q: 'The triangle\'s base runs ' + (cone ? 'all the way across the circle, through the centre' : 'across the square base') + '. How long is it, in ' + u + '?', ans: [wid], hint: cone ? 'All the way across a circle is the diameter.' : 'It is parallel to an edge of the square.', why: en.eq(cone ? '2 × ' + b2 + ' = ' + wid + ' ' + u : wid + ' ' + u) + (cone ? 'The diameter.' : 'The same as a base edge.'), trap: cone ? { v: [b2], say: 'That is the radius, only halfway across.' } : undefined },
          { kind: 'decide', key: 'tri-formula', type: 'mc', q: 'Which formula gives the area of the triangle?', choices: [v('A') + ' = ' + HALF + v('b') + v('h'), v('A') + ' = ' + v('b') + v('h'), v('A') + ' = ' + v('b') + ' + ' + v('h')], ans: 0, hint: 'A triangle is half of a rectangle.', why: en.eq(v('A') + ' = ' + HALF + v('b') + v('h')) + 'Its height is the height of the solid.' },
          { kind: 'do', type: 'num', final: 1, lab: 'Area =', unit: u + '²', q: 'Area = ' + HALF + ' × ' + wid + ' × ' + H2 + ' = ? ' + u + '²', ans: [area], hint: 'Half of base × height.', why: en.eq(v('A') + ' = ' + HALF + '(' + wid + ')(' + H2 + ')') + en.eq(v('A') + ' = ' + area + ' ' + u + '²'),
            trap: { v: [wid * H2, b2 * H2 / 2].filter(function (x) { return x !== area; }), say: cone ? 'Check the ' + HALF + ', and that the base of the triangle is the diameter.' : 'A triangle is ' + HALF + ' × base × height.' } }
        ].map(function (s) { if (!s.trap) delete s.trap; return s; }),
        verify: function () { var S = solidOf({ solid: cone ? 'cone' : 'pyr', s: b2, r: b2, h: H2 }), sec = section(S, planeOf('v', 10, S)); return nameOf(sec) === 'a triangle' && Math.abs(polyArea(sec) - area) < 0.01 * area; }
      };
    }
    // level 3: solids of rotation
    var sp = R.pick(['rect', 'tri', 'semi']), A3 = R.i(3, 12), B3 = R.i(2, 9);
    if (sp === 'semi') A3 = 2 * R.i(2, 8);
    var askH = sp === 'tri' && R.f() < 0.5;
    var SOLIDS = ['Cylinder', 'Cone', 'Sphere', 'Pyramid'], sAns = sp === 'rect' ? 0 : sp === 'tri' ? 1 : 2;
    var flat = sp === 'rect' ? 'a ' + B3 + ' ' + u + ' by ' + A3 + ' ' + u + ' rectangle is turned all the way around its ' + A3 + ' ' + u + ' side' : sp === 'tri' ? 'a right triangle with legs of ' + A3 + ' ' + u + ' and ' + B3 + ' ' + u + ' is turned all the way around its ' + A3 + ' ' + u + ' leg' : 'a semicircle with a diameter of ' + A3 + ' ' + u + ' is turned all the way around its diameter';
    var radius = sp === 'semi' ? A3 / 2 : B3, numAns = askH ? A3 : radius, what = askH ? 'height' : 'radius';
    return {
      q: 'When ' + flat + ', what solid does it trace? What is the ' + what + ' of that solid?',
      fig: { manip: { spin: sp, a: A3, b: B3, lab: { a: A3 + ' ' + u, b: sp === 'semi' ? '' : B3 + ' ' + u }, spinBtn: false, noRead: true } },
      steps: [
        { kind: 'decide', key: 'axis', type: 'mc', q: 'What happens to the side on the axis as the shape turns?', choices: ['It stays still and becomes the centre line of the solid', 'It sweeps out a circle', 'It becomes the edge of the base'], ans: 0,
          hint: 'Spin a door on its hinges: which edge stays put?', why: 'The side on the axis does not move; everything else sweeps out circles around it.' },
        { kind: 'do', type: 'mc', final: 1, q: 'What solid does it trace?', choices: SOLIDS, ans: sAns, hint: sp === 'tri' ? 'The far corner sweeps a circle at the bottom; the top is a single point.' : sp === 'rect' ? 'The far side sweeps a circle at the top AND at the bottom.' : 'Every point of the curve sweeps a circle; the widest is in the middle.',
          why: sp === 'rect' ? 'A rectangle sweeps a cylinder: circles of the same size top and bottom. (Not a cone: a cone comes from a triangle.)' : sp === 'tri' ? 'A right triangle sweeps a cone: a circle at the bottom, narrowing to a point.' : 'A semicircle turned around its diameter sweeps a sphere.' },
        { kind: 'decide', key: askH ? 'height-rot' : 'radius-rot', type: 'mc', q: askH ? 'Which length becomes the height of the cone?' : 'Which length becomes the radius of the solid?', choices: askH ? ['The leg on the axis', 'The leg that sweeps around', 'The slanted side'] : (sp === 'semi' ? ['Half the diameter: from the centre to the curve', 'The whole diameter', 'The curved edge'] : ['The side that sticks out from the axis', 'The side on the axis', 'The slanted (or diagonal) side']), ans: 0,
          hint: askH ? 'The axis is the centre line, from the base up to the tip.' : 'The radius is the distance from the axis out to the edge.', why: askH ? 'The leg on the axis is the cone\'s height.' : 'The distance from the axis to the farthest edge becomes the radius.' },
        { kind: 'do', type: 'num', final: 1, lab: (askH ? 'Height' : 'Radius') + ' =', unit: u, q: 'So the ' + what + ' = ? ' + u, ans: [numAns], hint: askH ? 'Look at the side on the dashed axis.' : 'Look at the length out from the dashed axis.',
          why: en.eq(v(askH ? 'h' : 'r') + ' = ' + numAns + ' ' + u) + (sp === 'semi' ? 'Half of the ' + A3 + ' ' + u + ' diameter.' : ''), trap: { v: [askH ? B3 : (sp === 'semi' ? A3 : A3)].filter(function (x) { return x !== numAns; }), say: askH ? 'That leg sweeps around: it becomes the radius.' : sp === 'semi' ? 'That is the diameter. The radius is half of it.' : 'That side is on the axis: it becomes the height.' } }
      ],
      verify: function () { var trueSolid = { rect: 'Cylinder', tri: 'Cone', semi: 'Sphere' }[sp]; return SOLIDS[sAns] === trueSolid && (askH ? numAns === A3 : (sp === 'semi' ? numAns * 2 === A3 : numAns === B3)); }
    };
  }
  function polyArea(sec) { var s = 0; for (var i = 0; i < sec.length; i++) { var a = sec[i], b = sec[(i + 1) % sec.length]; s += a.u * b.v - b.u * a.v; } return Math.abs(s) / 2; }

  SK[ID] = {
    id: ID, area: 'G', name: 'Cross-sections', full: 'Cross-sections and solids of rotation',
    manip: manip, gen: gen,
    hook: {
      q: 'You cut a cylinder of cheese twice: once straight across (left), once at a slant (right). Are both cut faces circles?',
      fig: { manip: { solid: 'cyl', r: 3, h: 6, mode: 'h', pi: 11, noRead: true } }, fig2: { manip: { solid: 'cyl', r: 3, h: 6, mode: 's', pi: 10, noRead: true } },
      choices: ['Yes, both are circles', 'Straight across is a circle; the slanted cut is an oval', 'Both are ovals'], ans: 1,
      after: 'The straight cut copies the circular base, but the slanted cut stretches into an oval (an ellipse). The flat face a cut leaves is a <b>cross-section</b>, and its shape depends on the solid and on the direction of the cut.'
    },
    notes: [
      { text: 'A <b>cross-section</b> is the flat face left when a plane slices through a solid. Drag the plane up and down through this cube (or click it and use ↑ ↓).',
        manip: { solid: 'cube', a: 4, mode: 'h', pi: 6, move: true, turn: true, face: true },
        blank: { type: 'choose', choices: ['A square, the same at every height', 'A triangle', 'A square that shrinks as it goes up'], ans: 0, no: 'Watch "The cut face" as you move the plane: a cube is the same all the way up.' },
        keep: 'A <b>cross-section</b> is the flat face a plane leaves when it slices a solid.' },
      { text: 'Now a square pyramid. Press <b>▯ Vertical</b>, then move the plane to the middle (position 10) so it slices through the apex.',
        manip: { solid: 'pyr', s: 6, h: 6, mode: 'h', pi: 5, modes: true, move: true, turn: true, face: true },
        blank: { type: 'manip', check: function (s) { return s.mode === 'v' && s.pi === 10; }, ans: 'vertical, through the apex', fill: function (m) { m.set({ mode: 'v', pi: 10 }); }, no: 'Press ▯ Vertical, then drag (or use ↑ ↓) until the readout says position 10 of 20.' },
        keep: 'A vertical slice through the apex of a pyramid is a triangle.' },
      { text: 'Slice the same pyramid parallel to its base, high up near the apex. What is the cross-section?',
        manip: { solid: 'pyr', s: 6, h: 6, mode: 'h', pi: 14, move: true, turn: true, face: true },
        blank: { type: 'choose', choices: ['A triangle', 'A square, smaller than the base', 'A square, the same size as the base'], ans: 1, no: 'Parallel to the base gives the base\'s shape. The pyramid narrows as it rises, so the square shrinks.' },
        keep: 'Parallel to the base: the <b>same shape</b> as the base. In a pyramid or cone it gets smaller toward the apex.' },
      { text: 'Ali says every cross-section of a cylinder is a circle. Try the buttons, then decide.',
        manip: { solid: 'cyl', r: 3, h: 6, mode: 'h', pi: 10, modes: true, move: true, turn: true, face: true },
        blank: { type: 'choose', choices: ['True: a cylinder is round', 'False: a vertical slice is a rectangle, and a slanted one is an oval'], ans: 1, no: 'Press ▯ Vertical and look at the cut face: it has straight sides.' },
        keep: 'Trap: not every cross-section matches the base. A cylinder sliced vertically gives a <b>rectangle</b>.' },
      { text: 'Tilt the plane through the cylinder so it misses both circles. The cut face is stretched.',
        manip: { solid: 'cyl', r: 3, h: 6, mode: 's', pi: 10, move: true, turn: true, face: true },
        blank: { type: 'choose', choices: ['A circle', 'An ellipse (an oval)', 'A rectangle'], ans: 1, no: 'Look at "The cut face": it is longer one way than the other, with no straight sides.' },
        keep: 'A slanted slice of a cylinder (missing the bases) is an <b>ellipse</b>.' },
      { text: 'A square pyramid has base sides of 8 cm and a height of 12 cm. A slice parallel to the base, halfway up, is half as wide as the base.',
        blank: { type: 'type', text: 'The cross-section is a square with sides of {{0}} cm', ans: [4], no: 'Halfway from the apex means half the base side: half of 8.' },
        keep: 'Halfway up a pyramid, the square is half as wide: 8 cm → {{0}} cm.' },
      { text: 'Turning a flat shape around a line (the <b>axis</b>) traces a solid. Spin this rectangle all the way around its side.',
        manip: { spin: 'rect', a: 5, b: 3, lab: { a: '5', b: '3' } },
        blank: { type: 'choose', choices: ['A cone', 'A cylinder', 'A sphere'], ans: 1, no: 'The far side sweeps a circle at the top and the same circle at the bottom.' },
        keep: 'A rectangle turned around one side traces a <b>cylinder</b>.' },
      { text: 'In that spin, the side on the axis stayed still and the other side swept around.', blank: { type: 'type', text: 'The 3 by 5 rectangle turned around its 5 side: radius {{0}}, height {{1}}', ans: [3, 5], no: 'The side on the axis (5) is the height. The side sticking out (3) sweeps the circle: the radius.' },
        keep: 'The side on the axis is the height ({{1}}); the side out from it is the radius ({{0}}).' },
      { text: 'Now spin a right triangle around one of its legs.',
        manip: { spin: 'tri', a: 5, b: 3, lab: { a: '5', b: '3' } },
        blank: { type: 'choose', choices: ['A cylinder', 'A cone', 'A pyramid'], ans: 1, no: 'Only the bottom corner sweeps a circle; the top stays a single point.' },
        keep: 'A right triangle turned around a leg traces a <b>cone</b>. A semicircle turned around its diameter traces a <b>sphere</b>.' }
    ],
    example: {
      q: 'A square pyramid has a base 10 cm by 10 cm and a height of 15 cm. A plane slices it parallel to the base, 6 cm above the base. Describe the cross-section.',
      fig: { manip: { solid: 'pyr', s: 10, h: 15, mode: 'h', pi: 8, turn: true, noRead: true } },
      steps: [
        { type: 'mc', q: 'Which way does the plane cut?', choices: ['Parallel to the base', 'Vertically, through the apex', 'At a slant'], ans: 0 },
        { type: 'mc', q: 'So what shape is the cross-section?', choices: ['A square', 'A triangle', 'A rectangle that is not a square'], ans: 0 },
        { type: 'num', q: 'How far below the apex is the slice? 15 − 6 = ? cm', ans: [9] },
        { type: 'num', q: 'What fraction of the height is that, measured from the apex? (Type a fraction or a decimal.)', ans: [9 / 15] },
        { type: 'num', q: 'Side of the square = ' + fr(9, 15) + ' × 10 = ? cm', ans: [6] }
      ],
      whys: [
        'The plane is level, like the base.', 'Parallel to the base gives the base\'s shape: a square.', '15 − 6 = 9 cm from the apex down to the slice.',
        '9 out of 15: ' + fr(9, 15) + ' = ' + fr(3, 5) + ' = 0.6 of the way down.', ''
      ]
    },
    summaryTitle: 'Cross-sections'
  };
  (function () { var eq = function (h) { return window.SFA_ENGINE ? window.SFA_ENGINE.eq(h) : '<div class="eqln">' + h + '</div>'; }; SK[ID].example.whys[4] = eq(fr(3, 5) + ' × 10 = 6 cm') + 'A 6 cm by 6 cm square: same shape as the base, smaller.'; })();
})();
