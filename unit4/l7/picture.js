/* Swap: the picture for Lessons 7 and 8. A scale is an equation. Each side is a tower of blocks: x is gold, y is pink, ones
   are blue (first equation) or green (second). Every block weighs what its height says, so the scale balances exactly when
   the two towers are the same height. A small second scale holds the clue, such as y = x + 3.

   var P = Swap(T), X = Swap.X, Y = Swap.Y, N = Swap.N;
   a state: { m: [left, right], c: [left, right], f: [{ X, h, L }], e: 'words under the big scale', ce: 'under the clue',
              even: 1 = the same thing is done to both sides, so the scale stays level on the way }
     each list is terms from the bottom up. f: blocks that float at a place (X across, h ones above the pans)
   terms: X(id), Y(id), N(how many, { id, from, c: 'A' | 'B' }) and any of
     { p: 'name' }  part of a package: drawn in glass with big brackets (a name that starts with w: wrapping, no brackets)
     { w: [from, to] }  when it moves, 0 to 1 (fw: when it is covered)   · { src: 'id' }  a copy that starts from that block
     { neg: 1 }     taken away: hatched in red over the blocks it is taken from, which keep their full height. It covers a block of the
                    same letter if there is one, and otherwise the top of the tower (or of its own package)
     { lab: '4' } other words on the block · { cl: '1' } words on the part that is left clear · { hl: 1 } a white outline ·
     { tag: 'words' } a flag above it      · { solid: 1 }  ones in one piece, so they can't be counted
   Blocks with the same id in two states are the same blocks, so
   P.draw({ a, b, t, x, y, H, op, cop, lev, hold, gap, sign })   goes from state a (t = 0) to state b (t = 1): x, y: heights of the
     letters · H: the tallest tower that must fit (Swap.tall finds it) · cop: the clue scale · lev: the line that shows the tops
     are level · hold: 1 keeps the scales from tipping · gap: 1 shows what is missing, dashed in red with its number. Compare
     first (hold, then gap), and only then let it tip: Swap.cmp(seconds) gives both · sign: words in place of = and ≠ ·
     seam: 0 hides the joins between the green ones, so nobody can count how tall a letter is
   A move from one balanced state to another keeps the scale level and hides the sign: it is only a rebuild.
   P.graph({ cx, cy, hs, op, step, lines: [[a, b, c, colour, op]], pt: [x, y, words, op], gx, gop, vx, hy, run, F })   ax + by = c on an
     upright sheet around (cx, cy), hs steps each way. gx: compare the first two lines above that x: a dot on each, and the gap
     between them in red · vx: [x, op] an upright gold line · hy: [y, op] a level pink line · run: [x, y, words, op] a moving dot
   Everything is worked out from these numbers, so it can be scrubbed backwards. */
(function () {
  'use strict';
  var C = Tide.COL, BAD = '#FF6B4A', W = 1.5, HP = 1.35, TALL = 7.7, PX = [-1.95, 1.95, -7.1, -4.85];
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sm(t) { t = cl(t, 0, 1); return t * t * (3 - 2 * t); }
  function mix(a, b, k) { return a + (b - a) * k; }
  function X(id, o) { return Object.assign({ k: 'x', id: id || 'x' }, o); }
  function Y(id, o) { return Object.assign({ k: 'y', id: id || 'y' }, o); }
  function N(n, o) { return Object.assign({ k: '1', n: n, id: 'n', from: 0, c: 'B' }, o); }

  function Swap(T) { if (!(this instanceof Swap)) return new Swap(T); this.T = T; }
  Swap.X = X; Swap.Y = Y; Swap.N = N; Swap.W = W;
  var Q = Swap.prototype;

  /* where every block of a state stands. Heights are in ones. What is taken away is hatched on top of the blocks it covers, so
     every block keeps its full height, and what is left clear (ct: how far up a block is clear) is what the side is worth */
  function place(st, v) {
    var B = {}, T = [], tall = [], left = [], F = st.f || [], pans = [(st.m || [])[0], (st.m || [])[1], (st.c || [])[0], (st.c || [])[1]].concat(F.map(function (f) { return f.L; }));
    pans.forEach(function (L, pan) {
      var c = 0, wt = 0, P = [], H = [], grp = {}, mine = [];
      function add(q, base, h, red, top) {
        var one = q.k === '1' && !q.solid, n = one ? Math.ceil(q.n - .001) : 1, j, term = { key: q.id + (q.from || 0), ids: [], lab: q.lab != null ? String(q.lab) : q.k === '1' ? num(q.n) : '<i>' + q.k + '</i>', red: red, one: q.k === '1', k: q.k, h: h, h0: base, h1: base + h, pan: pan, cl: q.cl, tag: q.tag, p: q.p };
        for (j = 0; j < n; j++) {
          var id = one ? q.id + (j + (q.from || 0)) : q.solid ? q.id + 'S' + (q.from || 0) : q.id, b = { id: id, k: q.k, c: q.c, pan: pan, h0: base + (one ? j : 0), h1: one ? base + Math.min(j + 1, q.n) : base + h, red: red ? 1 : 0, p: q.p, hl: q.hl ? 1 : 0, w: q.w || [0, 1], fw: q.fw || q.w || [0, 1], src: q.src ? q.src + (one ? j : '') : null };
          b.ct = b.h1; B[id] = b; term.ids.push(id); if (!red) P.push(b);
        }
        T.push(term); mine.push(term); return term;
      }
      (L || []).forEach(function (q) { if (q.neg) return; var h = q.k === '1' ? q.n : v[q.k]; add(q, c, h, 0); c += h; wt += h; if (q.p) grp[q.p] = 1; });
      (L || []).forEach(function (q) {
        if (!q.neg) return; var h = q.k === '1' ? q.n : v[q.k], own = q.p && grp[q.p] ? P.filter(function (b) { return b.p === q.p; }) : P, i, at = null; wt -= h;
        if (q.k !== '1') for (i = own.length - 1; i >= 0 && !at; i--) if (own[i].k === q.k && own[i].ct === own[i].h1) at = own[i];      // the same letter is there: take off that block
        if (at) { at.ct = at.h0; H.push(add(q, at.h0, h, 1)); return; }
        for (i = own.length - 1, at = 0; i >= 0; i--) if (own[i].ct > own[i].h0 + 1e-6) { at = own[i].ct; break; }                      // or cut it from the top
        own.forEach(function (b) { b.ct = Math.max(b.h0, Math.min(b.ct, at - h)); }); H.push(add(q, i < 0 ? 0 : at - h, h, 1));
      });
      // a name goes beside its block when something else is written over the middle of it
      mine.forEach(function (q) {
        var m = (q.h0 + q.h1) / 2, r = q.one ? q.h / 2 : q.h / 4;
        if (q.red) { q.side = q.one && P.some(function (b) { return b.k !== '1' && b.h0 < m + .3 && b.h1 > m - .3; }) ? 1 : 0; if (q.side) q.lab = '−' + q.lab; return; }
        H.forEach(function (z) { if (z.one && !q.one) return; if (Math.abs(z.h0 - q.h0) + Math.abs(z.h1 - q.h1) < 1e-6) q.hide = 1; else if (z.h0 < m + r - 1e-6 && z.h1 > m - r + 1e-6) q.side = 1; });
      });
      tall.push(c); left.push(wt);
    });
    return { B: B, T: T, F: F, tall: tall, wt: left };
  }
  function num(v) { var s = Math.round(Math.abs(v) * 100) / 100, w = Math.floor(s + .001), f = s - w, q = Math.abs(f - .67) < .01 ? '⅔' : Math.abs(f - .33) < .01 ? '⅓' : Math.abs(f - .5) < .01 ? '½' : ''; return (v < -.001 ? '−' : '') + (q ? (w || '') + q : s); }
  Swap.num = num;
  Swap.weigh = function (L, v) { return (L || []).reduce(function (s, q) { return s + (q.neg ? -1 : 1) * (q.k === '1' ? q.n : v[q.k]); }, 0); };
  /* the tallest tower in any of these states */
  Swap.tall = function (A, v) { return Math.max.apply(null, A.map(function (st) { return Math.max.apply(null, place(st, v).tall); })); };
  /* compare first, then tip: s seconds after the blocks have landed */
  Swap.cmp = function (s) { return { gap: sm(s / .5), hold: 1 - sm((s - 2.6) / .8) }; };

  Q._box = function (id, x, y, h0, h1, w, col, op, glass) {
    if (op <= .01 || h1 - h0 < .004) return; var T = this.T;
    var o = T._get('k:' + id, function () { var m = new THREE.Mesh(T.box, new THREE.MeshLambertMaterial({ transparent: true })); return m; });
    o.renderOrder = glass ? 9 : 2; o.position.set(x, h0, -y); o.scale.set(w, h1 - h0, w); o.material.color.set(col); o.material.emissive.set(col); o.material.emissiveIntensity = .3; o.material.opacity = op; o.material.depthWrite = !glass && op > .5;
  };
  Q._frame = function (id, x, y, h0, h1, w, col, op, r) { var T = this.T, a = x - w / 2, b = x + w / 2, f = y - w / 2 - .03; [[a, h0, b, h0], [b, h0, b, h1], [b, h1, a, h1], [a, h1, a, h0]].forEach(function (q, i) { T.seg(id + i, [q[0], f, q[1]], [q[2], f, q[3]], col, 1, op, r || .035); }); };
  /* slanted lines: taken away */
  Q._hatch = function (id, x, y, h0, h1, w, col, op) {
    var T = this.T, f = y - w / 2 - .03, k = .42, a = x - w / 2, n0 = Math.ceil(h0 / k), n1 = Math.floor((h1 + w) / k), i;
    for (i = n0; i <= n1; i++) { var s = i * k, u0 = Math.max(0, s - h1), u1 = Math.min(w, s - h0); if (u1 - u0 > .03) T.seg(id + (i - n0), [a + u0, f, s - u0], [a + u1, f, s - u1], col, 1, op, .016); }
  };
  /* a dashed outline: this is missing */
  Q._dash = function (id, x, y, h0, h1, w, col, op) {
    var T = this.T, a = x - w / 2, b = x + w / 2, f = y - w / 2 - .04; [[a, h0, b, h0], [b, h0, b, h1], [b, h1, a, h1], [a, h1, a, h0]].forEach(function (q, i) { var L = Math.abs(q[2] - q[0]) + Math.abs(q[3] - q[1]), n = Math.max(1, Math.round(L / .3)), j; for (j = 0; j < n; j++) { var u = (j + .18) / n, z = (j + .82) / n; T.seg(id + i + '_' + j, [mix(q[0], q[2], u), f, mix(q[1], q[3], u)], [mix(q[0], q[2], z), f, mix(q[1], q[3], z)], col, 1, op, .04); } });
  };

  /* one scale. d: how far the left pan is down */
  Q._scale = function (id, xl, xr, d, op, k) {
    if (op <= .01) return; var T = this.T, m = (xl + xr) / 2, half = (xr - xl) / 2, bh = HP - .5;
    var o = T._get('sc:' + id, function () {
      var g = new THREE.Group(), lam = function (c) { return new THREE.MeshLambertMaterial({ color: c, transparent: true }); }, dk = lam('#46587F'), lt = lam('#93A6CF'), gold = lam('#E9EFFC');
      function add(geo, mat) { var q = new THREE.Mesh(geo, mat); q.renderOrder = 1; g.add(q); return q; }
      g.base = add(new THREE.CylinderGeometry(1, 1.16, .2, 40), dk); g.post = add(new THREE.ConeGeometry(.42, 1, 24), dk); g.beam = add(new THREE.BoxGeometry(1, .15, .3), lt); g.nut = add(new THREE.SphereGeometry(.17, 18, 14), gold);
      g.pan = [0, 1].map(function () { return add(new THREE.CylinderGeometry(1, .86, .13, 44), lt); }); g.rod = [0, 1].map(function () { return add(new THREE.CylinderGeometry(.075, .075, 1, 12), lt); }); return g;
    });
    var dh = d, tilt = Math.asin(cl(dh / half, -.9, .9)); o.traverse(function (q) { if (q.material) q.material.opacity = op; });
    o.base.position.set(m, .1, 0); o.base.scale.set(half * .62 * k, 1, half * .62 * k); o.post.position.set(m, bh / 2 + .1, 0); o.post.scale.set(1, bh, 1); o.nut.position.set(m, bh, .2);
    o.beam.position.set(m, bh, 0); o.beam.scale.set(2 * half + .2, 1, 1); o.beam.rotation.z = tilt;
    [xl, xr].forEach(function (x, i) { var y = i ? dh : -dh; o.pan[i].position.set(x, HP + y - .065, 0); o.pan[i].scale.set(W * .74, 1, W * .74); o.rod[i].position.set(x, bh + (HP - bh) / 2 + y - .05, 0); o.rod[i].scale.set(1, HP - bh, 1); });
  };

  Q.draw = function (p) {
    var T = this.T, S = T.S, me = this, v = { x: p.x, y: p.y }, a = place(p.a, v), bs = p.b || p.a, b = place(bs, v), t = p.b ? cl(p.t, 0, 1) : 0, op = p.op == null ? 1 : p.op, cop = p.cop == null ? 0 : p.cop, u = this.u = TALL / p.H, wt = [0, 0, 0, 0], all = {}, id, px = this.px = T.Hh / (.4617 * S.dist), dark = T.ink, WH = dark || '#ffffff', RC = dark ? '#D2361B' : BAD, seam = p.seam == null ? 1 : p.seam, held = p.hold || 0, gp = p.gap || 0;
    S.hill = S.water = S.towers = S.dots = S.floor = S.lvl = 0; if (op <= .01) return;
    for (id in a.B) all[id] = 1; for (id in b.B) all[id] = 1;
    function kk(q, r, fw) { var w = fw || (r || q).w; return sm((t - w[0]) / (w[1] - w[0])); }
    // weight first, so that the pans know where they are
    for (id in all) {
      var q = a.B[id], r = b.B[id], k = kk(q, r), stay = bs.even || q && r && q.pan === r.pan; if (q && q.pan < 4) wt[q.pan] += (q.red ? -1 : 1) * (q.h1 - q.h0) * (stay ? 1 - k : 1 - sm(k / .22)); if (r && r.pan < 4) wt[r.pan] += (r.red ? -1 : 1) * (r.h1 - r.h0) * (stay ? k : sm((k - .8) / .2));
    }
    /* how far each scale is out of balance. If it balances before and after a move, or is out by the same amount, it stays as it is
       on the way: moving blocks about is not news. calm: 1 while such a move goes on, so that no sign is shown */
    var calm = [0, 0], D = [0, 1].map(function (i) { var A = a.wt[2 * i] - a.wt[2 * i + 1], R = b.wt[2 * i] - b.wt[2 * i + 1]; if (!p.b) return A; if (Math.abs(A - R) < 1e-6) { calm[i] = same(p.a, bs, i) ? 0 : 1; return A; } return wt[2 * i] - wt[2 * i + 1]; });
    function same(s1, s2, i) { return s1 === s2 || (i ? s1.c === s2.c : s1.m === s2.m); }
    function tip(d) { var h = Math.abs(d); return h < .012 ? 0 : (d < 0 ? -1 : 1) * Math.min(1.02 * (1 - Math.exp(-h / 1.1)), .42 * h * u); }   // never so far that the shorter side looks taller
    var dm = tip(D[0]) * (1 - held), dc = tip(D[1]) * (1 - held), up = [-dm, dm, -dc, dc]; this.wt = wt; this.tilt = dm;
    me._scale('m', PX[0], PX[1], dm, op, 1); me._scale('c', PX[2], PX[3], dc, op * cop, 1.2);
    function at(P, z) { var f = z.pan < 4 ? { X: PX[z.pan], o: up[z.pan] } : { X: P.F[z.pan - 4].X, o: P.F[z.pan - 4].h * u }; return { X: f.X, h0: HP + f.o + z.h0 * u, h1: HP + f.o + z.h1 * u, op: op * (z.pan === 2 || z.pan === 3 ? cop : 1), f: z.h1 - z.h0 > 1e-6 ? (z.ct - z.h0) / (z.h1 - z.h0) : 1 }; }
    var pos = {}, packs = {}, shift = 0;
    function pale(c) { return '#' + new THREE.Color(c).lerp(new THREE.Color(dark ? '#FFFDF5' : '#111A30'), dark ? .62 : .7).getHexString(); }   // the colour of a block that is taken away
    for (id in all) {
      q = a.B[id]; r = b.B[id]; k = kk(q, r); var z = r || q, A = q ? at(a, q) : null, R = r ? at(b, r) : null, o = {}, src = !q && r.src && a.B[r.src];
      if (!A && src) { A = at(a, src); A.f = 1; }
      if (A && R) { var far = Math.abs(A.X - R.X) + Math.abs(A.h0 - R.h0), arc = Math.sin(Math.PI * k) * (q && q.pan === r.pan && far < 1.2 * u || z.red ? 0 : Math.min(1, far * .3)); o = { X: mix(A.X, R.X, k), h0: mix(A.h0, R.h0, k) + arc * 1.1, h1: mix(A.h1, R.h1, k) + arc * 1.1, y: -arc * 1.9, op: mix(A.op, R.op, k) * (src ? sm(k * 6) : 1), f: mix(A.f, R.f, kk(r, r, r.fw)) }; }
      else if (R) { var e1 = r.red ? 0 : 1 - k; o = { X: R.X, h0: R.h0 + e1 * 2.4, h1: R.h1 + e1 * 2.4, y: -e1 * .8, op: R.op * sm(k * 2.2), f: r.red ? 1 : mix(1, R.f, sm(k * 2 - 1)) }; }
      else { var dir = q.pan > 3 ? 0 : q.pan % 2 ? 1 : -1, e = q.red ? 0 : k; o = { X: A.X + dir * e * 1.7, h0: A.h0 + e * .5, h1: A.h1 + e * .5, y: -e * 2.2, op: A.op * (1 - sm(k * 1.25)), f: A.f }; }
      o.red = q && r ? mix(q.red, r.red, k) : z.red; o.z = z; pos[id] = o;
      var col = z.k === 'x' ? C.x : z.k === 'y' ? C.y : C[z.c], g = Math.min(.028, .9 / px + .006) * (z.k === '1' && z.c === 'B' && seam < 1 ? seam : 1), solid = o.op * (1 - o.red), hh = o.h1 - o.h0; if (hh < .01) continue;
      if (o.f > .999) me._box(id, o.X, o.y, o.h0 + g, o.h1 - g, W - .04, col, solid);
      else { var cut = mix(o.h0, o.h1, o.f); if (o.f > .001) me._box(id, o.X, o.y, o.h0 + g, cut, W - .04, col, solid); me._box(id + '~', o.X, o.y, Math.max(cut, o.h0 + g), o.h1 - g, W - .045, pale(col), solid); }
      if (o.red > .01) { me._box('r' + id, o.X, o.y, o.h0 + g, o.h1 - g, W - .02, RC, o.op * o.red * .1, 1); me._frame('rf' + id, o.X, o.y, o.h0 + .04, o.h1 - .04, W - .04, RC, o.op * o.red, .03); me._hatch('rh' + id, o.X, o.y, o.h0 + .04, o.h1 - .04, W - .04, RC, o.op * o.red * .85); }
      var hl = (q ? q.hl * (1 - k) : 0) + (r ? r.hl * k : 0); if (hl > .01) me._frame('hl' + id, o.X, o.y - .03, o.h0 + .03, o.h1 - .03, W + .02, WH, o.op * hl, .05);
      [[q, 1 - k], [r, k]].forEach(function (c) { if (c[0] && c[0].p) { var key = c[0].p, m = packs[key] = packs[key] || { h0: 1e9, h1: -1e9, X: 0, y: 0, n: 0, w: 0 }; m.w += c[1]; m.o = o.op; if (c[1] > .001) { m.h0 = Math.min(m.h0, o.h0); m.h1 = Math.max(m.h1, o.h1); m.X += o.X; m.y += o.y; m.n++; } } });
    }
    // packages: a glass box, and a bracket on each side (a name that starts with w: the wrapping only)
    Object.keys(packs).forEach(function (key) {
      var m = packs[key]; if (!m.n) return; var o2 = m.o * cl(m.w / m.n, 0, 1), x = m.X / m.n, y = m.y / m.n, H = m.h1 - m.h0, z = Math.min(150, H * px * .86); if (o2 < .02) return;
      me._box('g' + key, x, y, m.h0 - .01, m.h1 + .01, W + .1, '#ffffff', o2 * .12, 1); me._frame('gf' + key, x, y, m.h0 + .01, m.h1 - .01, W + .12, WH, o2, key[0] === 'w' ? .045 : .026);
      if (key[0] !== 'w' && Math.abs(x - PX[0]) < .1 && m.h0 < HP + 2.1) shift = Math.max(shift, o2 * .36);   // make room for the bracket
      if (key[0] !== 'w') ['(', ')'].forEach(function (c, i) { T.label('b' + key + i, '<span style="font-size:' + z.toFixed(0) + 'px">' + c + '</span>', x + (i ? 1 : -1) * (W / 2 + .1 + z / px * .16), y - W / 2, (m.h0 + m.h1) / 2 + z / px * .06, o2, 'on br'); });
    });
    // words on the blocks: one for each letter, one for each pile of ones. A name that has no room on its block stands beside it, on a bracket as long as the block
    function beside(id, X, dir, y, h0, h1, txt, col, o, cls, away) {
      var x0 = X + dir * (W / 2 + .12 + (away || 0)), f = y - W / 2 - .02, len = txt.replace(/<.*?>/g, '').length, zz = cl((h1 - h0) * px * .8, 20, 34), x1 = x0 + dir * .14; T.seg(id + 'v', [x1, f, h0 + .05], [x1, f, h1 - .05], col, 1, o, .028); T.seg(id + 'a', [x0, f, h0 + .05], [x1, f, h0 + .05], col, 1, o, .028); T.seg(id + 'b', [x0, f, h1 - .05], [x1, f, h1 - .05], col, 1, o, .028);
      T.label(id, '<span style="font-size:' + zz.toFixed(0) + 'px">' + txt + '</span>', x1 + dir * (.1 + zz * len * .28 / px), f, (h0 + h1) / 2, o, cls);
    }
    function words(P, other, on, tag) {
      var M = {}; other.T.forEach(function (q) { M[q.key] = q; });
      P.T.forEach(function (q) {
        var tw = M[q.key], same = tw && tw.lab === q.lab && !!tw.red === !!q.red && !!tw.side === !!q.side && !!tw.hide === !!q.hide && tw.cl === q.cl; if (same && tag) return; var o3 = same ? 1 : tw ? cl(on * 2 - 1, 0, 1) : on < 1 ? sm(on * 2 - 1) : 1; if (o3 <= .02) return;
        var h0 = 1e9, h1 = -1e9, x = 0, y = 0, n = 0, oo = 0, ct = -1e9; q.ids.forEach(function (i) { var o = pos[i]; if (!o || o.h1 - o.h0 < .01) return; h0 = Math.min(h0, o.h0); h1 = Math.max(h1, o.h1); ct = Math.max(ct, mix(o.h0, o.h1, o.f)); x += o.X; y += o.y; oo += o.op; n++; }); if (!n || !q.one && h1 - h0 < q.h * u * .5) return;
        x /= n; y /= n; oo = o3 * oo / n; var c = 'on' + (q.red ? ' bt' : q.one ? ' dk' : ''), len = q.lab.replace(/<.*?>/g, '').length, z = Math.min(46, (h1 - h0) * px * .74, W * px * .9 / Math.max(1, len * .56));
        if (q.tag && oo > .02) T.label('wt' + (tag || '') + q.key, q.tag, x, y - W / 2, h1 + .34, oo, 'tgo');
        if (q.cl && ct > h0 + .01) { var zc = Math.min(40, (ct - h0) * px * .8); if (zc >= 9) T.label('wc' + (tag || '') + q.key, '<span style="font-size:' + zc.toFixed(0) + 'px">' + q.cl + '</span>', x, y - W / 2 - .02, (h0 + ct) / 2, oo, 'on'); }
        if (q.hide) return; if (q.side) { beside('w' + (tag || '') + q.key, x, q.pan % 2 && q.pan < 4 ? 1 : -1, y, h0, h1, q.lab, q.red ? RC : WH, oo, 'on sd' + (q.red ? ' bt' : ''), q.p && q.p[0] !== 'w' ? .5 : 0); return; }
        if (z < 9) return; T.label('w' + (tag || '') + q.key, '<span style="font-size:' + z.toFixed(0) + 'px">' + q.lab + '</span>', x, y - W / 2 - .02, (h0 + h1) / 2, oo, c + (!q.red && ct < (h0 + h1) / 2 ? ' cv' : ''));
      });
    }
    words(a, b, 1 - t, ''); words(b, a, t, 'b');
    /* the gap: a level line from the taller side, and the piece that is missing, dashed in red with its number. If something hatched stands
       in that place already, the gap is a red bracket beside it */
    function gap(id, i, d, o) {
      o *= gp * (p.b && !(Math.abs(a.wt[i] - a.wt[i + 1] - b.wt[i] + b.wt[i + 1]) < 1e-6) ? cl(1 - 6 * t * (1 - t), 0, 1) : 1); if (o <= .01 || Math.abs(d) < .012) return;
      var lo = d < 0 ? i : i + 1, hi = d < 0 ? i + 1 : i, s = p.b && t > .5 ? b : a, w0 = s.wt[lo], w1 = s.wt[hi], h0 = HP + up[lo] + w0 * u, h1 = h0 + (w1 - w0) * u, lh = HP + up[hi] + w1 * u, X = PX[lo], dir = lo % 2 ? -1 : 1, txt = num(w1 - w0), z = Math.min(46, (h1 - h0) * px * .78);
      T.seg('gl' + id, [PX[i] - W / 2 - .3, -W / 2, lh], [PX[i + 1] + W / 2 + .3, -W / 2, lh], WH, 1, o * held, .035);
      if (s.tall[lo] > w0 + .01) { beside('gb' + id, X, dir, 0, h0, h1, txt, RC, o, 'on sd bt'); return; }
      me._box('gm' + id, X, 0, h0 + .02, h1 - .02, W - .06, RC, o * .14, 1); me._dash('gd' + id, X, 0, h0 + .04, h1 - .03, W - .06, RC, o);
      if (z >= 22) T.label('gb' + id, '<span style="font-size:' + z.toFixed(0) + 'px">' + txt + '</span>', X, -W / 2 - .04, (h0 + h1) / 2, o, 'on bt'); else T.label('gb' + id, '<span style="font-size:30px">' + txt + '</span>', X + dir * (W / 2 + .3), -W / 2, (h0 + h1) / 2, o, 'on sd bt');
    }
    gap('m', 0, D[0], op); if (cop > .01) gap('c', 2, D[1], op * cop);
    // = or not, and the line that joins two level tops. No sign while blocks are only being moved about, and none while a scale that would tip is held
    function sign(id, i, d, o, quiet) {
      var own = id === 'm' && p.sign != null, ok = Math.abs(d) < .012, h = HP - .5 + (id === 'm' ? 2 : 1.35), txt = '<span style="font-size:' + (px * (id === 'm' ? 1.45 : .75)).toFixed(0) + 'px">' + (own ? p.sign : ok ? '=' : '≠') + '</span>'; if (!own) o *= (ok ? 1 : 1 - held) * (quiet && p.b ? cl(1 - Math.min(t, 1 - t) / .12, 0, 1) : 1);
      T.label('eq' + id, txt, (PX[i] + PX[i + 1]) / 2 + (id === 'm' ? shift : 0), -.3, h, o, 'sg ' + (id === 'm' ? '' : 'sc ') + (ok || own ? '' : 'bad'));
    }
    sign('m', 0, D[0], op * (p.signop == null ? 1 : p.signop), calm[0]); if (cop > .01) sign('c', 2, D[1], op * cop * (p.csign == null ? 1 : p.csign), calm[1]);
    if (p.lev > .01 && Math.abs(D[0]) < .012 && wt[0] > .1) { var lh = HP + wt[0] * u + .07; T.seg('lev', [PX[0] - W / 2 - .3, -W / 2, lh], [PX[1] + W / 2 + .3, -W / 2, lh], WH, 1, p.lev * op, .035); }
    function cap(id, h1, h2, x, o) { if (!h1 && !h2) return; var same = h1 === h2 || !p.b; T.label('cp' + id, '<span style="font-size:' + Math.max(16, Math.min(38, px * .6)).toFixed(0) + 'px">' + ((t < .5 || same ? h1 : h2) || '') + '</span>', x, -1.2, -.42, o * (same ? 1 : Math.min(1, Math.abs(t - .5) * 6)) * ((t < .5 || same ? h1 : h2) ? 1 : 0), 'cap'); }
    cap('m', p.a.e, bs.e, 0, op * (p.capop == null ? 1 : p.capop)); if (cop > .01) cap('c', p.a.ce, bs.ce, (PX[2] + PX[3]) / 2, op * cop);
  };

  /* an upright sheet of graph paper. y is a height, as on the scale */
  Q.graph = function (o) {
    var T = this.T, op = o.op; if (op <= .01) return; var R = 4.1, H0 = 5, hs = o.hs, st = o.step || (hs > 1.6 ? 1 : hs > .35 ? .5 : hs > .12 ? .1 : .05), WH = T.ink || '#ffffff', F = o.F || 0, i, n;
    function gx(x) { return (x - o.cx) / hs * R + F; } function gh(y) { return H0 + (y - o.cy) / hs * R; } function r2(v) { return String(Math.round(v * 100) / 100).replace('-', '−'); }
    T.S.hill = T.S.water = T.S.towers = T.S.dots = T.S.floor = 0; var x0 = o.cx - hs, x1 = o.cx + hs, y0 = o.cy - hs, y1 = o.cy + hs, col = T.sheet ? '#C3D3E2' : '#34436a';
    if (T.sheet) T.board('gr', F - R - .3, F + R + .3, H0 - R - .3, H0 + R + .3, .2, T.sheet, op);
    for (i = Math.ceil(x0 / st - 1e-6); i <= x1 / st + 1e-6; i++) { n = Math.abs(i) < 1e-6; T.seg('gv' + i, [gx(i * st), 0, H0 - R], [gx(i * st), 0, H0 + R], n ? C.x : col, 1, op, n ? .045 : .022); if ((n = Math.round(x1 / st - x0 / st)) < 12 || i % 2 === 0) T.label('gx' + i, r2(i * st), gx(i * st), 0, H0 - R - .32, op, 'ax'); }
    for (i = Math.ceil(y0 / st - 1e-6); i <= y1 / st + 1e-6; i++) { n = Math.abs(i) < 1e-6; T.seg('gh' + i, [F - R, 0, gh(i * st)], [F + R, 0, gh(i * st)], n ? C.x : col, 1, op, n ? .045 : .022); if (n < 12 || i % 2 === 0) T.label('gy' + i, r2(i * st), F - R - .18, 0, gh(i * st), op, 'ax lf'); }
    if (x0 <= .001) T.seg('gya', [gx(0), 0, H0 - R], [gx(0), 0, H0 + R], C.y, 1, op, .045);
    T.label('gnx', '<i class="mi">x</i>', F, 0, H0 - R - .85, op, 'an x'); T.label('gny', '<i class="mi">y</i>', F - R - .85, 0, H0, op, 'an y');
    (o.lines || []).forEach(function (l, j) {
      var a = l[0], b = l[1], c = l[2], P = [], add = function (x, y) { if (x >= x0 - 1e-6 && x <= x1 + 1e-6 && y >= y0 - 1e-6 && y <= y1 + 1e-6) P.push([x, y]); }; if (b) { add(x0, (c - a * x0) / b); add(x1, (c - a * x1) / b); } if (a) { add((c - b * y0) / a, y0); add((c - b * y1) / a, y1); }
      if (P.length < 2) return; P.sort(function (q, r) { return q[0] - r[0] || q[1] - r[1]; }); var q = P[0], r = P[P.length - 1]; T.seg('ln' + j, [gx(q[0]), -.05 - j * .02, gh(q[1])], [gx(r[0]), -.05 - j * .02, gh(r[1])], l[3], 1, op * (l[4] == null ? 1 : l[4]), .075);
    });
    if (o.gop > .01) {
      var ys = [0, 1].map(function (j) { var l = o.lines[j]; return (l[2] - l[0] * o.gx) / l[1]; }), xx = gx(o.gx), hi = Math.max(ys[0], ys[1]), lo = Math.min(ys[0], ys[1]), dd = hi - lo, near = cl(dd / .12, 0, 1), oo = op * o.gop, RC = T.ink ? '#D2361B' : BAD;
      T.seg('gpx', [xx, -.1, H0 - R], [xx, -.1, H0 + R], WH, 1, oo * .8, .035); if (dd > .02) { T.seg('gpg', [xx, -.14, gh(lo)], [xx, -.14, gh(hi)], RC, 1, oo * near, .085); T.label('gpg', '<span style="font-size:38px">' + num(Math.round(dd * 10) / 10) + '</span>', xx + (o.gx > .6 ? -.42 : .5), -.2, gh((hi + lo) / 2), oo * cl(dd / .5, 0, 1), 'on sd bt'); }
      ys.forEach(function (y, j) { T.seg('pd' + j, [xx, -.2, gh(y) - .15], [xx, -.2, gh(y) + .15], dd < .02 ? WH : o.lines[j][3], 1, oo, .17); });
    }
    if (o.hy && o.hy[1] > .01) T.seg('ghy', [F - R, -.12, gh(o.hy[0])], [F + R, -.12, gh(o.hy[0])], C.y, 1, op * o.hy[1], .05);
    if (o.vx && o.vx[1] > .01) T.seg('gvx', [gx(o.vx[0]), -.12, H0 - R], [gx(o.vx[0]), -.12, H0 + R], C.x, 1, op * o.vx[1], .05);
    if (o.run && o.run[3] > .01) { var rx = gx(o.run[0]), rh = gh(o.run[1]); T.seg('grn', [rx, -.22, rh - .13], [rx, -.22, rh + .13], WH, 1, op * o.run[3], .16); if (o.run[2]) T.label('grn', o.run[2], rx, -.2, rh + .62, op * o.run[3], 'on sd'); }
    if (o.pt && o.pt[3] > .01) { var X0 = gx(o.pt[0]), h = gh(o.pt[1]); T.seg('gp', [X0, -.2, h - .13], [X0, -.2, h + .13], WH, 1, op * o.pt[3], .17); if (o.pt[2]) T.label('gp', o.pt[2], X0 + .1, -.2, h + .1, op * o.pt[3], 'pt'); }
  };
  /* camera places: the big scale alone, and both scales */
  Swap.CAM = { one: { az: -4, el: 8, dist: 24.5, tx: 0, ty: 0, th: 4.55 }, two: { az: 2, el: 8, dist: 26.5, tx: -2.55, ty: 0, th: 4.55 }, graph: { az: 0, el: 2, dist: 24.5, tx: 0, ty: 0, th: 4.75 } };
  window.Swap = Swap;
})();
