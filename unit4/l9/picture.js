/* Trays: the picture for Lessons 9 and 10. An order is a tray of things to eat and the coins that pay for it, so the tray and
   the coins are worth the same: that is the equation. x is the price of one juice, y the price of one doughnut, so the
   letters stand on price tags that hang on the things, never on the things themselves. When a price is known, its number
   goes on the tag. Something given back (- y) is a red outline. Coins stand in tens. The first order is blue, the second green.

   var P = Trays(T), A = P.order('A', 3, 2, 23, { name: 'Priya' }), B = P.order('B', 1, 2, 13, { name: 'Yousef' });
   var s = P.st([A, B]);   P.draw(s, s2, t, { op, box, dark, hop, foot })   goes from state s (t = 0) to s2 (t = 1)

   An order (tray): { id, c: 'A' | 'B' | 'W', x: [ids], y: [ids], nx, ny: [ids given back], coins: [{ ids, lab }], name, price,
       lx, ly: words on the tags in place of x and y · plain: 1 no tags yet, 'x' or 'y' no tags on that thing · sign: '≠' · lid: 1 covered ·
       need: 3 empty places, numbered, that count from the first outline up · miss: 1 the outlines are things that were forgotten,
       so no minus on them · dx, dy, du: leave places free (juices, doughnuts) or room before the coins, so that what stays does not move ·
       coins: { ids, lab, c: colour, ghost: 1 coins that should be there } · mix: 1 each coin keeps the colour of its order ·
       kx: 'p' popcorn, ky: 'd' drinks in place of the juices and doughnuts }
     Things with the same id in two states are the same things, so they move. New ids fade in, missing ones lift off.
   P.split(A, n)      the first n coins stand apart from the rest
   P.less(A, B)       A without everything that is in B (what is left when B is taken away)
   P.both(A, B)       everything on one tray, with both piles of coins and the sum over them · P.clear(S) without the pairs that make 0 (a doughnut in a given-back outline)
   P.copies(A, n)     [n trays] · P.one(list)  the same things on one tray
   P.share(A, n)      [n trays]: each has one of the things and its share of the coins
   P.st(trays, { ring: [{ t: tray number, x: [from, to], y: [from, to], g: coin group, c: colour, lab }], pitch, cols, line,
           brace: { t: [first tray, last tray], lab } one bracket round the coins of several trays,
           nl: { from, to, marks: [[3, 'Priya', 'A'], ...], jumps } a number line of doughnuts under the trays (with line: 1) })
     Matching things stand in the same column: juices count leftwards from the middle, doughnuts rightwards. So whatever sticks
     out is the difference. An outline stands where the thing would; with line: 1 it has its own place on the other side of zero. cols: { x, y, nx, ny } keeps room for things that are not there yet. lab on a ring: words under it
   P.graph({ op, n, lines: [[a, b, c, colour, op, width, in front, grow]], labs: [[x, y, words, op, class]], pt: [x, y, words, op], dots: [[x, y, colour, op]],
             win: [x, y, size] the part of the plane that shows })  ax + by = c, flat
     a line with dash: [a, b, c, colour, op, width, in front, grow, dash: 1, shift up] · a label of class 'w' is placed from 0 to 1 in the window
   Everything is worked out from the numbers it is given, so it can be scrubbed backwards. */
(function () {
  'use strict';
  var C = Tide.COL, BAD = '#FF6B4A', W = 1.09, CH = .125, COL = { A: C.A, B: C.B, W: '#C9D5F0', R: '#FF6B4A' };
  function sm(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }
  function range(p, n, k) { var r = []; for (var i = k || 0; i < n; i++) r.push(p + i); return r; }
  function Trays(T) { if (!(this instanceof Trays)) return new Trays(T); this.T = T; }
  var Q = Trays.prototype;

  /* ---------- orders ---------- */
  Q.order = function (id, a, b, c, o) {
    return Object.assign({ id: id, c: id[0], x: a > 0 ? range(id + 'x', a) : [], y: b > 0 ? range(id + 'y', b) : [], nx: a < 0 ? range(id + 'u', -a) : [], ny: b < 0 ? range(id + 'v', -b) : [], coins: [{ ids: range(id + 'c', c) }], price: c }, o || {});
  };
  function all(A) { return [].concat.apply([], A.coins.map(function (g) { return g.ids; })); }
  function same(A, o) { return Object.assign({}, A, { x: A.x.slice(), y: A.y.slice(), nx: A.nx.slice(), ny: A.ny.slice(), coins: A.coins.map(function (g) { return { ids: g.ids.slice(), lab: g.lab, c: g.c, ghost: g.ghost }; }) }, o || {}); }
  Q.same = same;
  Q.split = function (A, n, o) { var c = all(A); return same(A, Object.assign({ coins: [{ ids: c.slice(0, n), lab: String(n) }, { ids: c.slice(n), lab: String(c.length - n) }].filter(function (g) { return g.ids.length; }), price: null }, o || {})); };
  Q.less = function (A, B, o) { var c = all(A).slice(all(B).length); return same(A, Object.assign({ x: A.x.slice(B.x.length), y: A.y.slice(B.y.length), coins: [{ ids: c }], price: c.length }, o || {})); };
  Q.both = function (A, B, o) { var c = all(A).concat(all(B)); return same(A, Object.assign({ x: A.x.concat(B.x), y: A.y.concat(B.y), nx: A.nx.concat(B.nx), ny: A.ny.concat(B.ny), coins: [{ ids: all(A) }, { ids: all(B) }], mix: 1, price: all(A).length + ' + ' + all(B).length + ' = ' + c.length + ' SAR' }, o || {})); };
  Q.clear = function (S, o) { var k = Math.min(S.x.length, S.nx.length), j = Math.min(S.y.length, S.ny.length); return same(S, Object.assign({ x: S.x.slice(k), nx: S.nx.slice(k), y: S.y.slice(j), ny: S.ny.slice(j) }, o || {})); };
  Q.copies = function (A, n, o) { var L = []; for (var i = 0; i < n; i++) L.push(i ? ren(A, i, o) : same(A, o)); return L; };
  function ren(A, i, o) { function f(q) { return q + '#' + i; } return Object.assign({}, A, { id: A.id + '#' + i, x: A.x.map(f), y: A.y.map(f), nx: A.nx.map(f), ny: A.ny.map(f), coins: A.coins.map(function (g) { return { ids: g.ids.map(f), lab: g.lab }; }) }, o || {}); }
  Q.one = function (L, o) { var S = same(L[0]); L.slice(1).forEach(function (B) { S = Q.both(S, B); }); var c = all(S); return Object.assign(S, { coins: [{ ids: c }], price: c.length, mix: 0 }, o || {}); };
  Q.share = function (A, n, o) { var c = all(A), k = c.length / n, x = A.x.length ? A.x : [], y = x.length ? [] : A.y; return range('', n).map(function (_, i) { return Object.assign(same(A), { id: i ? A.id + '/' + i : A.id, x: x.slice(i, i + 1), y: y.slice(i, i + 1), nx: [], ny: [], coins: [{ ids: c.slice(i * k, i * k + k) }], price: k }, o || {}); }); };

  /* ---------- where everything stands ---------- */
  Q.st = function (L, o) {
    o = o || {}; var n = L.length, m = Object.assign({ x: 0, y: 0, nx: 0, ny: 0 }, o.cols), S = { th: {}, lab: {}, box: {}, ring: {}, lid: {}, n: n }, max = 0;
    L.forEach(function (A) { ['x', 'y', 'nx', 'ny'].forEach(function (k) { m[k] = Math.max(m[k], A[k].length); }); max = Math.max(max, all(A).length); });
    if (!o.line) { m.x = Math.max(m.x, m.nx); m.y = Math.max(m.y, m.ny); m.nx = m.ny = 0; } var gap = m.x + m.nx && m.y + m.ny ? .16 : 0, x0 = m.x * W, x1 = x0 + m.nx * W + gap, y0 = x1 + m.ny * W, y1 = y0 + m.y * W, eq = y1 + .5, cx = eq + .5, pitch = o.pitch || (n < 3 ? 3 : n === 3 ? 2.4 : 2.15), wide = 0, small = n > 3 ? 1 : 0;
    function put(id, k, x, h, t, z, q) { S.th[id] = Object.assign({ k: k, x: x, h: h, t: t, z: z }, q || {}); }
    S.rows = L.map(function (A, t) { return (n - 1 - t) * pitch; }); S.at = L.map(function () { return {}; });
    L.forEach(function (A, t) {
      var h = S.rows[t], lo = 1e9, hi = -1e9, at = S.at[t], z = t / n * .4; function slot(id, k, x, i, q) { lo = Math.min(lo, x - W / 2); hi = Math.max(hi, x + W / 2); put(id, k, x, h, t, z + i * .05, q); }
      var dx = A.dx || 0, dy = A.dy || 0, nox = A.plain && A.plain !== 'y', noy = A.plain && A.plain !== 'x'; at.X = function (i) { return x0 - (i + dx + .5) * W; }; at.Y = function (i) { return y0 + (i + dy + .5) * W; }; at.U = o.line ? function (i) { return x0 + (i + .5) * W; } : at.X; at.V = o.line ? function (i) { return y0 - (i + .5) * W; } : at.Y;
      A.x.forEach(function (id, i) { slot(id, A.kx || 'x', at.X(i), i, { lab: A.lx, no: nox }); }); A.y.forEach(function (id, i) { slot(id, A.ky || 'y', at.Y(i), i, { lab: A.ly, no: noy }); }); A.nx.forEach(function (id, i) { slot(id, 'u', at.U(i), i, A.miss ? { lab: ' ' } : null); }); A.ny.forEach(function (id, i) { slot(id, 'v', at.V(i), i, A.miss ? { lab: ' ' } : { lab: A.ly && '−' + A.ly, no: noy || A.need > A.ny.length - 1 - i }); });
      range('', A.need || 0).forEach(function (_, i) { var k = A.ny.length; put(A.id + 'q' + i, 'n', i < k ? at.V(k - 1 - i) : at.Y(i - k), h, t, 0, { lab: String(i + 1) }); });
      if (lo > hi) { lo = x1 - W / 2; hi = x1 + W / 2; } var u = cx + .4 + (A.du || 0), g0 = u; at.g = [];
      A.coins.forEach(function (g, gi) {
        var k = g.ids.length, s = Math.ceil(k / 10), a = u; g.ids.forEach(function (id, i) { var p = i % 10; put(id, 'c', u + Math.floor(i / 10) * .76, h + p * CH + (p > 4 ? .05 : 0), t, z + (gi * .2 + i / Math.max(20, k) * .3), { c: g.ghost ? 'R' : g.c || (A.mix && COL[id[0]] ? id[0] : A.c), odd: p % 2, f: g.ghost ? .4 : 1 }); });
        u += Math.max(1, s) * .76 + .22; at.g.push([a - .38, a + Math.max(1, s) * .76 - .38, Math.min(10, k)]); if (g.lab && k) S.lab['g' + gi + g.lab + '|' + A.id] = { html: g.lab, x: (a + a + (s - 1) * .76) / 2, h: h + Math.max(3, Math.min(k, 10)) * CH + .58, cls: 'pr ' + (g.ghost ? 'gh' : A.c), sz: 1 };
      });
      u -= .6; wide = Math.max(wide, u + .1, A.price != null ? g0 - .4 + (typeof A.price === 'number' ? 6 : A.price.length) * .23 : 0); at.hi2 = u; at.c = [g0 - .46, u + .06]; at.lo = lo; at.hi = hi;
      S.box['t' + A.id] = { x: lo, x1: hi, h: h, c: A.c, t: t }; if (all(A).length) S.box['p' + A.id] = { x: g0 - .46, x1: u + .06, h: h, c: A.c, t: t };
      if (A.lid) { ['x', 'y', 'nx', 'ny'].forEach(function (k) { A[k].forEach(function (id) { delete S.th[id]; }); }); all(A).forEach(function (id) { delete S.th[id]; }); S.lid[A.id] = { x: lo, x1: hi, h: h }; S.lid[A.id + 'p'] = { x: g0 - .46, x1: u + .06, h: h }; return; }
      if (!A.noeq) S.lab['eq' + A.id] = { html: A.sign || '=', x: eq, h: h + .72, cls: 'sg' + (A.sign ? ' bad' : ''), sz: 1.7 };
      if (A.name) S.lab['n' + A.name + '|' + A.id] = { html: A.name, x: lo + .02, h: h + 1.93, cls: 'nm rt ' + A.c, sz: small ? .85 : 1 };
      if (A.price != null) S.lab['p' + A.price + '|' + A.id] = { html: A.price + (typeof A.price === 'number' && !A.bare ? ' SAR' : ''), x: g0 - .4, h: h + Math.max(3, Math.min(all(A).length, 10)) * CH + .5, cls: 'pr rt ' + A.c, sz: small ? .9 : 1 };
    });
    (o.ring || []).forEach(function (r, i) {
      var at = S.at[r.t], a, b, h = S.rows[r.t], top = 1.52; if (r.g != null) { a = at.g[r.g][0] - .06; b = at.g[r.g][1] + .06; top = 1.5; } else { a = Math.min.apply(null, (r.x ? [at.X(r.x[1] - 1)] : []).concat(r.y ? [at.Y(r.y[0])] : [], r.v ? [at.V(r.v[1] - 1)] : [])) - W / 2 + .03; b = Math.max.apply(null, (r.x ? [at.X(r.x[0])] : []).concat(r.y ? [at.Y(r.y[1] - 1)] : [], r.v ? [at.V(r.v[0])] : [])) + W / 2 - .03; }
      S.ring[r.id || 'r' + i] = { x: a, x1: b, h: h - .1, h1: h + top, c: r.c || '#ffffff' }; if (r.lab) S.lab['r' + r.lab + i] = { html: r.lab, x: (a + b) / 2, h: h - .5, cls: 'un', sz: .9 };
    });
    if (o.brace) { var q = o.brace, L2 = S.at.slice(q.t[0], q.t[1] + 1), bx = Math.max.apply(null, L2.map(function (a) { return a.hi2; })) + .3; S.ring.brace = { x: bx, x1: bx + .3, h: S.rows[q.t[1]] - .1, h1: S.rows[q.t[0]] + 1.5, c: '#ffffff', open: 1 }; S.lab['br' + q.lab] = { html: q.lab, x: bx + .5, h: (S.rows[q.t[1]] + S.rows[q.t[0]] + 1.4) / 2, cls: 'pr rt W', sz: 1.15 }; wide = Math.max(wide, bx + 2.3); }
    if (o.nl) S.nl = Object.assign({ y0: y0, jumps: 0 }, o.nl);
    S.W = wide; S.H = (n - 1) * pitch + 2.15; S.foot = o.foot != null ? o.foot : o.nl ? 2.05 : .35; return S;
  };

  /* ---------- the things ---------- */
  function merge(L) { // [geometry, x, y, z, turn about z, turn about x, colour] in one mesh with painted corners
    var P = [], N = [], K = []; L.forEach(function (q) {
      var g = q[0].index ? q[0].toNonIndexed() : q[0].clone(), m = new THREE.Matrix4().makeTranslation(q[1], q[2], q[3]).multiply(new THREE.Matrix4().makeRotationZ(q[4] || 0)).multiply(new THREE.Matrix4().makeRotationX(q[5] || 0)), k = new THREE.Color(q[6]); g.applyMatrix4(m);
      var p = g.attributes.position.array, n = g.attributes.normal.array; for (var i = 0; i < p.length; i++) { P.push(p[i]); N.push(n[i]); } for (i = 0; i < p.length / 3; i++) K.push(k.r, k.g, k.b);
    }); var G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); return G;
  }
  var GEO = {};
  function geo(k) {
    if (GEO[k]) return GEO[k]; var cyl = function (a, b, h, n) { return new THREE.CylinderGeometry(a, b, h, n || 28); }, tor = function (r, t) { return new THREE.TorusGeometry(r, t, 14, 36); }, L = [], i, a;
    if (k === 'x') L = [[cyl(.43, .32, 1.02), 0, .51, 0, 0, 0, C.x], [cyl(.47, .47, .09), 0, 1.06, 0, 0, 0, '#FFF6DF'], [cyl(.035, .035, .52, 10), .13, 1.3, 0, -.22, 0, '#FF6B4A']];
    if (k === 'y') { L = [[tor(.36, .165), 0, .54, 0, 0, 0, '#D9964E'], [tor(.36, .155), 0, .54, .055, 0, 0, C.y]]; for (i = 0; i < 9; i++) { a = i * .698 + .2; L.push([new THREE.BoxGeometry(.035, .1, .03), .36 * Math.cos(a) * (i % 2 ? 1.12 : .92), .54 + .36 * Math.sin(a) * (i % 2 ? 1.12 : .92), .205, a * 2.3, 0, ['#ffffff', '#FFE066', '#7FE0FF'][i % 3]]); } }
    if (k === 'd') { L = [[cyl(.36, .29, 1.02), 0, .51, 0, 0, 0, C.y], [cyl(.39, .39, .08), 0, 1.05, 0, 0, 0, '#FFF1F6'], [cyl(.035, .035, .52, 10), .1, 1.3, 0, -.22, 0, '#ffffff']]; }
    if (k === 'p') { L = [[cyl(.45, .33, .86, 20), 0, .43, 0, 0, 0, C.x]]; for (i = 0; i < 10; i++) { a = i * .628; L.push([new THREE.BoxGeometry(.1, .84, .02), .395 * Math.sin(a), .43, .395 * Math.cos(a), 0, 0, i % 2 ? '#FFF6DF' : C.x]); } for (i = 0; i < 9; i++) { a = i * .7; L.push([new THREE.SphereGeometry(.17, 10, 8), i ? .27 * Math.cos(a) : 0, i ? .93 : 1.08, i ? .22 * Math.sin(a) : 0, 0, 0, i % 3 ? '#FFF6DF' : '#FFE9A8']); } }
    if (k === 'n') for (i = 0; i < 9; i++) L.push([new THREE.TorusGeometry(.4, .03, 8, 8, .42), 0, .54, .14, i * .698, 0, '#FFB3CB']);
    if (k === 'v') L = [[tor(.52, .026), 0, .54, .1, 0, 0, BAD]];
    if (k === 'u') { L = [[cyl(.022, .022, .92, 8), 0, 1.02, .1, 1.5708, 0, BAD], [cyl(.022, .022, .64, 8), 0, 0.02, .1, 1.5708, 0, BAD]]; [-1, 1].forEach(function (d) { L.push([cyl(.022, .022, 1.01, 8), d * .385, .52, .1, -d * .11, 0, BAD]); }); }
    if (k === 'vf') L = [[cyl(.52, .52, .02, 36), 0, .54, 0, 0, 1.5708, '#ffffff']]; if (k === 'uf') L = [[cyl(.43, .32, 1.02), 0, .51, 0, 0, 0, '#ffffff']];
    if (k === 'c') L = [[cyl(.35, .35, CH - .022, 30), 0, CH / 2, 0, 0, 0, '#ffffff'], [cyl(.24, .24, .012, 24), 0, CH - .008, 0, 0, 0, '#dfe8f5']];
    return (GEO[k] = merge(L));
  }
  Q._thing = function (id, k, x, h, y, op, o) {
    if (op <= .01) return; var T = this.T, g = k === 'v' || k === 'u', flat = g || k === 'n';
    var m = T._get('q:' + k + id, function () { var e = new THREE.Mesh(geo(k), flat ? new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true }) : new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true })); e.renderOrder = 3; if (g) { e.f = new THREE.Mesh(geo(k + 'f'), new THREE.MeshBasicMaterial({ color: BAD, transparent: true, depthWrite: false })); e.f.renderOrder = 2; e.add(e.f); } return e; });
    m.position.set(x, h, -y); m.scale.setScalar(o.s == null ? 1 : Math.max(.001, o.s)); m.rotation.set(0, o.turn || 0, o.roll || 0); m.material.opacity = op; if (k === 'n') m.material.color.set(o.dark ? '#B8245F' : '#ffffff'); m.material.depthWrite = op > .5; if (m.f) m.f.material.opacity = op * (o.night ? .55 : o.dark ? .3 : .2);
    if (k === 'c') { m.material.opacity = op * (o.f || 1); m.material.color.set(COL[o.c] || COL.W); if (o.odd) m.material.color.multiplyScalar(.8); }
  };
  Q._puff = function (id, x, h, k, op) { var o = (1 - k) * op; if (o <= .02) return; var m = this.T._get('f:' + id, function () { var e = new THREE.Mesh(new THREE.TorusGeometry(1, .06, 8, 36), new THREE.MeshBasicMaterial({ color: '#FFF3B8', transparent: true, depthWrite: false })); e.renderOrder = 7; return e; }); m.position.set(x, h, .5); m.scale.setScalar(.3 + k * .75); m.material.opacity = o; };
  Q._lid = function (id, x0, x1, h, op) { if (op <= .01) return; var m = this.T._get('l:' + id, function () { var g = new THREE.Group(), s = function (geo, c) { var q = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: c, transparent: true })); q.renderOrder = 5; g.add(q); return q; }; g.d = s(new THREE.SphereGeometry(1, 40, 20, 0, 6.2832, 0, 1.5708), '#D3DEEC'); g.k = s(new THREE.SphereGeometry(.13, 18, 12), '#FFC94D'); return g; });
    m.position.set((x0 + x1) / 2, h, 0); m.d.scale.set((x1 - x0) / 2, 1.3, .62); m.k.position.y = 1.4; m.children.forEach(function (q) { q.material.opacity = op; }); };
  Q._slab = function (id, x0, x1, h, col, op, d) {
    if (op <= .01 || x1 - x0 < .01) return; var T = this.T, o = T._get('b:' + id, function () { var m = new THREE.Mesh(T.box, new THREE.MeshLambertMaterial({ transparent: true })); m.renderOrder = 1; return m; });
    o.position.set((x0 + x1) / 2, h - .13, 0); o.scale.set(x1 - x0, .11, d || 1.15); o.material.color.set(col); o.material.emissive.set(col); o.material.emissiveIntensity = .12; o.material.opacity = op; o.material.depthWrite = op > .5;
  };
  /* where the camera stands so that the picture fills its part of the screen. box: [width, height] of that part, 0 to 1 */
  Q.fit = function (w, h, box) { var T = this.T, a = T.W / T.Hh, k = 2 * Math.tan(13 * Math.PI / 180); return Math.max(Math.max(w, 7) / (box[0] * k * a), h / (box[1] * k)) + .6; };
  function off(S) { S.hill = S.water = S.towers = S.dots = S.floor = S.lvl = 0; }
  Q.draw = function (a, b, t, p) {
    b = b || a; p = p || {}; t = Math.max(0, Math.min(1, t || 0)); var T = this.T, S = T.S, me = this, op = p.op == null ? 1 : p.op, e = sm(t), mix = function (q, r) { return q + (r - q) * e; }, sig = .55, w = mix(a.W, b.W), H = mix(a.H, b.H), ex = function (q) { return q.nl ? p.foot > 1 ? 1.1 : 1.7 : 0; }, f = p.foot == null ? mix(a.foot, b.foot) : p.foot + mix(ex(a), ex(b)), box = p.box || [.585, .8], k;
    off(S); S.dist = me.fit(w, H + f, box); S.tx = w / 2; S.ty = 0; S.th = (H - f) / 2; me.at = { W: w, H: H }; if (op <= .01) return;
    var px = me.px = T.Hh / (.4617 * S.dist), hop = p.hop || 0;
    function lift(x) { return hop ? Math.abs(Math.sin(hop * 9 + x * 1.3)) * hop * .5 : 0; }
    function lab(id, q, o, x, h) { if (o <= .02) return; var z = q.sz * Math.max(p.fz ? 0 : 19, Math.min(p.fz || 30, px * .42)), at = / (rt|lf)/.exec(q.cls); T.label('w' + id, '<span style="font-size:' + z.toFixed(1) + 'px">' + q.html + '</span>', x == null ? q.x : x, -.5, h == null ? q.h : h, op * o, q.cls + (at ? '' : '')); }
    function thing(id, q, x, h, y, o, s, words, roll) {
      if (q.k === 'c') { me._thing(id, 'c', x, h + lift(q.x), y, o * op, { c: q.c, odd: q.odd, f: q.f, s: s }); return; }
      h += lift(x); me._thing(id, q.k, x, h, y, o * op, { s: s, roll: roll, dark: p.dark, night: p.night }); tag(id, q, x, h, y, o * op * words, s, 1);
    }
    /* the price tag: x, or its number, in SAR. in: 0 to 1 while it swings on */
    function tag(id, q, x, h, y, o, s, into) {
      if (q.no || o <= .02 || q.lab === ' ') return; var z = Math.min(34, px * .4) * s, neg = q.k === 'u' || q.k === 'v', cup = q.k !== 'y' && q.k !== 'v' && q.k !== 'n' && q.k !== 'd', turn = into < 1 ? 38 * (1 - into) * Math.cos(into * 11) - 4 : -4; if (z < 9) return;
      if (q.k === 'n') { T.label('i' + id, '<span style="font-size:' + z.toFixed(1) + 'px">' + q.lab + '</span>', x, y - .12, h + .54, o, 'un'); return; }
      T.label('i' + id, '<span class="tag3' + (neg ? ' ng' : '') + '" style="font-size:' + (z * .86).toFixed(1) + 'px;transform:rotate(' + turn.toFixed(1) + 'deg)">' + (q.lab != null ? '<b>' + q.lab + '</b>' : '<b>' + (neg ? '−' : '') + '<i class="' + (cup ? 'x' : 'y') + '">' + (cup ? 'x' : 'y') + '</i></b>') + (z > 27 ? '<small>SAR</small>' : '') + '</span>', x, y - (cup && !neg ? .45 : .2), h + (cup ? .5 : .47), o, 'it');
    }
    Object.keys(a.th).forEach(function (id) {
      var q = a.th[id], r = b.th[id]; if (t <= 0 || r && r.x === q.x && r.h === q.h && r.k === q.k) { if (r && t > 0 && (r.lab !== q.lab || !r.no !== !q.no)) { thing(id, q, q.x, q.h, 0, 1, 1, 0); k = q.no ? t : t * 2 - 1; if (k > 0) tag(id, r, q.x, q.h + lift(q.x), 0, op * sm(k * 3), 1, k); else tag(id, q, q.x, q.h + lift(q.x), 0, op * sm(-k * 3), 1, 1); return; } thing(id, t > .5 && r ? r : q, q.x, q.h, 0, 1, 1, 1); return; }
      if (!r) { k = sm(Math.min(1, t * 1.9 - (q.z || 0) * .4)); thing(id, q, q.x, q.h + k * .75, -k * 1.2, 1 - k, 1 - k * .25, 1 - k, 0); if (q.k !== 'c' && k > .02) me._puff(id, q.x, q.h + .54, k, op); return; }
      k = sm(t * (1 + sig) - (r.z || 0) * sig); var d = Math.abs(r.x - q.x) + Math.abs(r.h - q.h), arc = Math.sin(Math.PI * k) * Math.min(1.5, d * .3); thing(id, k > .5 ? r : q, q.x + (r.x - q.x) * k, q.h + (r.h - q.h) * k + arc * .25, -arc, 1, 1, 1);
    });
    if (t > 0) Object.keys(b.th).forEach(function (id) { // new things: a copy comes out of the tray it copies
      if (a.th[id]) return; var r = b.th[id], src = id.indexOf('#') > 0 && a.th[id.split('#')[0]]; k = sm(t * (1 + sig) - (r.z || 0) * sig); if (src) thing(id, r, src.x + (r.x - src.x) * k, src.h + (r.h - src.h) * k, -Math.sin(Math.PI * k) * 1.2, sm(k * 4), 1, sm(k * 3 - 1)); else thing(id, r, r.x, r.h + (1 - k) * .7, 0, k, .6 + .4 * k, k);
    });
    function pair(m, n, f2) { Object.keys(m).concat(Object.keys(n).filter(function (i) { return !m[i]; })).forEach(function (i) { var q = m[i], r = n[i], o = q && r ? 1 : q ? 1 - sm(t * 2.4) : sm(t * 2.4 - 1.4); f2(i, q || r, r || q, o); }); }
    pair(a.box, b.box, function (i, q, r, o) { me._slab(i, mix(q.x, r.x) + .03, mix(q.x1, r.x1) - .03, mix(q.h, r.h), COL[q.c], o * op); });
    pair(a.lid, b.lid, function (i, q, r, o) { me._lid(i, mix(q.x, r.x), mix(q.x1, r.x1), mix(q.h, r.h) + (b.lid[i] ? 0 : e * 1.6), o * op); });
    pair(a.lab, b.lab, function (i, q, r, o) { lab(i, t < .5 ? q : r, o, mix(q.x, r.x), mix(q.h, r.h)); });
    pair(a.ring, b.ring, function (i, q, r, o) { var x0 = mix(q.x, r.x), x1 = mix(q.x1, r.x1), h0 = mix(q.h, r.h), h1 = mix(q.h1, r.h1), y = -.62, wd = 1.7 / px; [[x0, h0, x1, h0], [x1, h0, x1, h1], [x1, h1, x0, h1], [x0, h1, x0, h0]].slice(0, r.open ? 3 : 4).forEach(function (s, j) { T.seg('rg' + i + j, [s[0], y, s[1]], [s[2], y, s[3]], p.dark && r.c === '#ffffff' ? '#17324D' : r.c, 1, o * op, wd); }); });
    if (a.nl || b.nl) line(a.nl || b.nl, b.nl || a.nl, a.nl && b.nl ? 1 : a.nl ? 1 - sm(t * 2) : sm(t * 2 - 1));
    function line(q, r, o) { // the number line stands under the doughnuts: one doughnut, one step
      var y0 = mix(q.y0, r.y0), j = mix(q.jumps, r.jumps), h = -.98, wd = 1.8 / px, ink = p.dark ? '#17324D' : '#C9D5F0', X = function (v) { return y0 + v * W; }, i, k, n = Math.ceil(j - .001), st = r.marks[0][0]; o *= op; if (o <= .02) return;
      T.seg('nl', [X(r.from) - .3, -.5, h], [X(r.to) + .3, -.5, h], ink, 1, o, wd);
      for (i = r.from; i <= r.to; i++) { T.seg('nt' + i, [X(i), -.5, h - .1], [X(i), -.5, h + .1], ink, 1, o, wd); lab('nl' + i, { html: (i < 0 ? '−' : '') + Math.abs(i), sz: .9, cls: 'un' + (i ? '' : ' zr') }, o, X(i), h - .36); }
      r.marks.forEach(function (m) { T.seg('nm' + m[0], [X(m[0]), -.55, h - .16], [X(m[0]), -.55, h + .16], C[m[2]], 1, o, wd * 2.6); lab('nn' + m[0], { html: m[1], sz: .9, cls: 'nm ' + m[2] }, o, X(m[0]), h - .82); });
      for (i = 0; i < n; i++) { var g = Math.min(1, j - i), last = null, u = 0; for (k = 0; k <= 8; k++) { u = Math.min(g, k / 8); var pt = [X(st + i + u), -.6, h + .14 + Math.sin(Math.PI * u) * .36]; if (last && u > 0) T.seg('nj' + i + '-' + k, last, pt, p.dark ? '#B0125A' : '#FFB3CB', 1, o, wd * 1.5); last = pt; if (u >= g) break; } }
    }
  };

  /* ---------- the flat graph: every pair of prices ---------- */
  Q.graph = function (p) {
    var T = this.T, S = T.S, wn = p.win || [0, 0, p.n || 8], ox = wn[0], oy = wn[1], n = wn[2], op = p.op, i, me = this, wt = p.dark ? '#17324D' : '#ffffff', gr = p.dark ? '#8FA6BE' : '#33456B', k = n / 8; off(S); S.dist = (me.fit(9.8, 9.9, p.box || [.56, .86]) - .6) * k + .6; S.tx = ox + n / 2 - .3 * k; S.ty = 0; S.th = oy + n / 2 - .35 * k; if (op <= .01) return; var px = T.Hh / (.4617 * S.dist), w = 1 / px;
    function sg(id, a, b, c, o, d) { T.seg('gr' + id, [a[0], 0, a[1]], [b[0], 0, b[1]], c, 1, o * op, d * w); }
    for (i = Math.ceil(ox - .001); i <= ox + n + .001; i++) { sg('v' + i, [i, oy], [i, oy + n], gr, i ? .8 : 0, .8); T.label('gx' + i, String(i), i, 0, oy - .42 * k, op, 'ax'); } for (i = Math.ceil(oy - .001); i <= oy + n + .001; i++) { sg('h' + i, [ox, i], [ox + n, i], gr, i ? .8 : 0, .8); if (i) T.label('gy' + i, String(i), ox - .3 * k, 0, i, op, 'ax lf'); }
    sg('ax', [ox, oy], [ox + n, oy], C.x, 1, 1.8); sg('ay', [ox, oy], [ox, oy + n], C.y, 1, 1.8); T.label('gxn', p.xn || 'one juice, <i>x</i>', ox + n / 2, 0, oy - 1.02 * k, op, 'an x'); T.label('gyn', '<span style="transform:rotate(-90deg)">' + (p.yn || 'one doughnut, <i>y</i>') + '</span>', ox - .95 * k, 0, oy + n / 2, op, 'an y');
    (p.lines || []).forEach(function (l, j) {
      if (!(l[4] > .01)) return; var c = l[2] + l[1] * (l[9] || 0), e = ends(l[0], l[1], c - l[0] * ox - l[1] * oy, n); if (!e) return; e = e.map(function (q) { return [q[0] + ox, q[1] + oy]; }); if (e[0][1] < e[1][1]) e.reverse();
      if (!l[8]) { me.lin(j, e, l[3], l[4] * op, (l[5] || 3) * w, l[6], l[7]); return; }
      var m = 15, g = l[7] == null ? 1 : l[7]; for (var d = 0; d < m; d++) { var u = d / m, v = Math.min(g, u + .55 / m); if (v <= u) break; me.lin(j + '-' + d, [u, v].map(function (z) { return [e[0][0] + (e[1][0] - e[0][0]) * z, e[0][1] + (e[1][1] - e[0][1]) * z]; }), l[3], l[4] * op, (l[5] || 3) * w, l[6]); }
    });
    (p.labs || []).forEach(function (q, j) { var c = q[4] || '', at = / w\b/.test(' ' + c); if (q[3] > .01) T.label('gt' + j, '<span style="font-size:' + (/big/.test(c) ? Math.min(36, n * px * .066) : Math.min(27, n * px * .05)).toFixed(0) + 'px">' + q[2] + '</span>', at ? ox + q[0] * n : q[0], -.1, at ? oy + q[1] * n : q[1], q[3] * op, (/lf/.test(c) ? '' : 'pt ') + 'gt ' + c); });
    (p.dots || []).forEach(function (d, j) { me._dot('d' + j, d[0], d[1], d[2], d[3] * op, 8 * w); }); if (p.pt && p.pt[3] > .01) { me._dot('pr', p.pt[0], p.pt[1], '#0E1320', p.pt[3] * op, 14 * w, .1); me._dot('pt', p.pt[0], p.pt[1], wt, p.pt[3] * op, 10.5 * w, .2); T.label('gpt', p.pt[2], p.pt[0], -.1, p.pt[1], p.pt[3] * op, 'pt gp'); }
  };
  Q.lin = function (j, e, c, o, w, lay, grow) { this.T.seg('gl' + j, [e[0][0], -.04 - (lay || j * .01), e[0][1]], [e[1][0], -.04 - (lay || j * .01), e[1][1]], c, grow == null ? 1 : grow, o, w); };
  Q._dot = function (id, x, h, c, o, r, lay) { if (o <= .01) return; var m = this.T._get('dot' + id, function () { var q = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshBasicMaterial({ transparent: true, depthTest: false })); q.renderOrder = 12 + (lay || 0); return q; }); m.position.set(x, h, .12); m.scale.setScalar(r); m.material.color.set(c); m.material.opacity = o; };
  function ends(a, b, c, n) { var P = []; function add(x, y) { if (x > -.001 && x < n + .001 && y > -.001 && y < n + .001 && !P.some(function (q) { return Math.abs(q[0] - x) + Math.abs(q[1] - y) < .01; })) P.push([x, y]); } if (b) { add(0, c / b); add(n, (c - a * n) / b); } if (a) { add(c / a, 0); add((c - b * n) / a, n); } return P.length > 1 ? [P[0], P[1]] : null; }
  window.Trays = Trays;
})();
