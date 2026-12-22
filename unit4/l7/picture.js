/* Swap: the picture for Lessons 7 and 8. A scale is an equation. Each side is a tower of blocks: x is gold, y is pink, ones
   are blue (first equation) or green (second). Every block weighs what its height says, so the scale balances exactly when
   the two towers are the same height. A small second scale holds the clue, such as y = x + 3.

   var P = Swap(T), X = Swap.X, Y = Swap.Y, N = Swap.N;
   a state: { m: [left, right], c: [left, right], f: [{ X, h, L }], e: 'words under the big scale', ce: 'under the clue',
              even: 1 = the same thing is done to both sides, so the scale stays level on the way }
     each list is terms from the bottom up. f: blocks that float at a place (X across, h ones above the pans)
   terms: X(id), Y(id), N(how many, { id, from, c: 'A' | 'B' }) and any of
     { p: 'name' }  part of a package: drawn in glass with big brackets · { w: [from, to] }  when it moves, 0 to 1
     { neg: 1 }     taken off the tower: a red outline where it was      · { hole: 1 }  missing: a red outline, no weight
     { src: 'id' }  a copy that starts from that block                   · { lab: '4' } other words on the block
     { neg: 1, gone: 1 }  taken off, and the outline is not drawn        · { solid: 1 }  ones in one piece, so they can't be counted
   Blocks with the same id in two states are the same blocks, so
   P.draw({ a, b, t, x, y, H, op, cop, lev, sign })   goes from state a (t = 0) to state b (t = 1): x, y: heights of the
     letters · H: the tallest tower that must fit · cop: the clue scale · lev: the line that shows the tops are level ·
     sign: words in place of = and ≠ · seam: 0 hides the joins
     between the green ones, so nobody can count how tall a letter is · hold: 1 keeps the big scale from tipping
   P.graph({ cx, cy, hs, op, step, lines: [[a, b, c, colour, op]], pt: [x, y, words, op], gx, gop, F })   ax + by = c on an
     upright sheet around (cx, cy), hs steps each way. gx: two poles that show the height y of the first two lines there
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

  /* where every block of a state stands. Heights are in ones. */
  function place(st, v) {
    var B = {}, T = [], G = [], F = st.f || [], pans = [(st.m || [])[0], (st.m || [])[1], (st.c || [])[0], (st.c || [])[1]].concat(F.map(function (f) { return f.L; }));
    pans.forEach(function (L, pan) {
      var c = 0, here = []; (L || []).forEach(function (q) {
        var h = q.k === '1' ? q.n : v[q.k], one = q.k === '1' && !q.solid, n = one ? Math.ceil(q.n - .001) : 1, j, term = { key: q.id + (q.from || 0), ids: [], lab: q.lab != null ? String(q.lab) : q.k === '1' ? num(q.n) : '<i>' + q.k + '</i>', red: q.neg || q.hole, h: h, one: q.k === '1' }, base = q.neg ? c - h : c;
        if (q.neg) here.forEach(function (b) { b.h1 = Math.min(b.h1, base); b.h0 = Math.min(b.h0, base); });
        for (j = 0; j < n; j++) {
          var id = one ? q.id + (j + (q.from || 0)) : q.solid ? q.id + 'S' + (q.from || 0) : q.id, b = { id: id, k: q.k, c: q.c, pan: pan, h0: base + (one ? j : 0), h1: one ? base + Math.min(j + 1, q.n) : base + h, red: q.neg || q.hole ? 1 : 0, gone: q.gone, p: q.p, w: q.w || [0, 1], src: q.src ? q.src + (one ? j : '') : null };
          if (q.gone) continue; B[id] = b; term.ids.push(id); if (!b.red) here.push(b);
        }
        c = q.neg ? base : c + h; if (!q.gone) T.push(term);
      });
    });
    return { B: B, T: T, F: F };
  }
  function num(v) { var s = Math.round(Math.abs(v) * 100) / 100, w = Math.floor(s + .001), f = s - w, q = Math.abs(f - .67) < .01 ? '⅔' : Math.abs(f - .33) < .01 ? '⅓' : Math.abs(f - .5) < .01 ? '½' : ''; return (v < -.001 ? '−' : '') + (q ? (w || '') + q : s); }
  Swap.num = num;
  Swap.weigh = function (L, v) { return (L || []).reduce(function (s, q) { return s + (q.hole ? 0 : (q.neg ? -1 : 1) * (q.k === '1' ? q.n : v[q.k])); }, 0); };

  Q._box = function (id, x, y, h0, h1, w, col, op, glass) {
    if (op <= .01 || h1 - h0 < .004) return; var T = this.T;
    var o = T._get('k:' + id, function () { var m = new THREE.Mesh(T.box, new THREE.MeshLambertMaterial({ transparent: true })); return m; });
    o.renderOrder = glass ? 9 : 2; o.position.set(x, h0, -y); o.scale.set(w, h1 - h0, w); o.material.color.set(col); o.material.emissive.set(col); o.material.emissiveIntensity = .3; o.material.opacity = op; o.material.depthWrite = !glass && op > .5;
  };
  Q._frame = function (id, x, y, h0, h1, w, col, op, r) { var T = this.T, a = x - w / 2, b = x + w / 2, f = y - w / 2 - .03; [[a, h0, b, h0], [b, h0, b, h1], [b, h1, a, h1], [a, h1, a, h0]].forEach(function (q, i) { T.seg(id + i, [q[0], f, q[1]], [q[2], f, q[3]], col, 1, op, r || .035); }); };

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
    var T = this.T, S = T.S, me = this, v = { x: p.x, y: p.y }, a = place(p.a, v), bs = p.b || p.a, b = place(bs, v), t = p.b ? cl(p.t, 0, 1) : 0, op = p.op == null ? 1 : p.op, cop = p.cop == null ? 0 : p.cop, u = this.u = TALL / p.H, wt = [0, 0, 0, 0], all = {}, id, px = this.px = T.Hh / (.4617 * S.dist), dark = T.ink, WH = dark || '#ffffff', seam = p.seam == null ? 1 : p.seam;
    S.hill = S.water = S.towers = S.dots = S.floor = S.lvl = 0; if (op <= .01) return;
    for (id in a.B) all[id] = 1; for (id in b.B) all[id] = 1;
    function kk(q, r) { var w = (r || q).w; return sm((t - w[0]) / (w[1] - w[0])); }
    // weight first, so that the pans know where they are
    for (id in all) {
      var q = a.B[id], r = b.B[id], k = kk(q, r), stay = bs.even || q && r && q.pan === r.pan; if (q && q.pan < 4 && !q.red) wt[q.pan] += (q.h1 - q.h0) * (stay ? 1 - k : 1 - sm(k / .22)); if (r && r.pan < 4 && !r.red) wt[r.pan] += (r.h1 - r.h0) * (stay ? k : sm((k - .8) / .2));
    }
    function tip(d) { return Math.abs(d) < .012 ? 0 : (d < 0 ? -1 : 1) * 1.02 * (1 - Math.exp(-Math.abs(d) / 1.1)); }
    var dm = tip(wt[0] - wt[1]) * (1 - (p.hold || 0)), dc = tip(wt[2] - wt[3]), up = [-dm, dm, -dc, dc]; this.wt = wt; this.tilt = dm;
    me._scale('m', PX[0], PX[1], dm, op, 1); me._scale('c', PX[2], PX[3], dc, op * cop, 1.2);
    function at(P, z) { var f = z.pan < 4 ? { X: PX[z.pan], o: up[z.pan] } : { X: P.F[z.pan - 4].X, o: P.F[z.pan - 4].h * u }; return { X: f.X, h0: HP + f.o + z.h0 * u, h1: HP + f.o + z.h1 * u, op: op * (z.pan === 2 || z.pan === 3 ? cop : 1) }; }
    var pos = {}, packs = {};
    for (id in all) {
      q = a.B[id]; r = b.B[id]; k = kk(q, r); var z = r || q, A = q ? at(a, q) : null, R = r ? at(b, r) : null, o = {}, src = !q && r.src && a.B[r.src];
      if (!A && src) A = at(a, src);
      if (A && R) { var far = Math.abs(A.X - R.X) + Math.abs(A.h0 - R.h0), arc = Math.sin(Math.PI * k) * (q && q.pan === r.pan && far < 1.2 * u ? 0 : Math.min(1, far * .3)); o = { X: mix(A.X, R.X, k), h0: mix(A.h0, R.h0, k) + arc * 1.1, h1: mix(A.h1, R.h1, k) + arc * 1.1, y: -arc * 1.9, op: mix(A.op, R.op, k) * (src ? sm(k * 6) : 1) }; }
      else if (R) o = { X: R.X, h0: R.h0 + (1 - k) * 2.4, h1: R.h1 + (1 - k) * 2.4, y: -(1 - k) * .8, op: R.op * sm(k * 2.2) };
      else { var dir = q.pan % 2 && q.pan < 4 ? 1 : -1, e = q.red ? 0 : k; o = { X: A.X + dir * e * 1.7, h0: A.h0 + e * .5, h1: A.h1 + e * .5, y: -e * 2.2, op: A.op * (1 - sm(k * 1.25)) }; }
      o.red = q && r ? mix(q.red, r.red, k) : z.red; o.z = z; pos[id] = o;
      var col = z.k === 'x' ? C.x : z.k === 'y' ? C.y : C[z.c], g = Math.min(.028, .9 / px + .006) * (z.k === '1' && z.c === 'B' && seam < 1 ? seam : 1), solid = o.op * (1 - o.red), hh = o.h1 - o.h0; if (hh < .01) continue;
      me._box(id, o.X, o.y, o.h0 + g, o.h1 - g, W - .04, col, solid);
      if (o.red > .01) { var rc = dark ? '#D2361B' : BAD; me._box('r' + id, o.X, o.y, o.h0 + g, o.h1 - g, W - .06, rc, o.op * o.red * .16, 1); me._frame('rf' + id, o.X, o.y, o.h0 + .05, o.h1 - .05, W - .1, rc, o.op * o.red, .03); }
      [[q, 1 - k], [r, k]].forEach(function (c) { if (c[0] && c[0].p) { var key = c[0].p, m = packs[key] = packs[key] || { h0: 1e9, h1: -1e9, X: 0, y: 0, n: 0, op: 0, w: 0 }; m.op = Math.max(m.op, 0); m.w += c[1]; m.o = o.op; if (c[1] > .001) { m.h0 = Math.min(m.h0, o.h0); m.h1 = Math.max(m.h1, o.h1); m.X += o.X; m.y += o.y; m.n++; } } });
    }
    // packages: a glass box, and a bracket on each side
    Object.keys(packs).forEach(function (key) {
      var m = packs[key]; if (!m.n) return; var o2 = m.o * cl(m.w / m.n, 0, 1), x = m.X / m.n, y = m.y / m.n, H = m.h1 - m.h0, z = Math.min(150, H * px * .86); if (o2 < .02) return;
      me._box('g' + key, x, y, m.h0 - .01, m.h1 + .01, W + .1, '#ffffff', o2 * .12, 1); me._frame('gf' + key, x, y, m.h0 + .01, m.h1 - .01, W + .12, WH, o2, .026);
      ['(', ')'].forEach(function (c, i) { T.label('b' + key + i, '<span style="font-size:' + z.toFixed(0) + 'px">' + c + '</span>', x + (i ? 1 : -1) * (W / 2 + .1 + z / px * .16), y - W / 2, (m.h0 + m.h1) / 2 + z / px * .06, o2, 'on br'); });
    });
    // words on the blocks: one for each letter, one for each pile of ones
    function words(P, other, on, tag) {
      var M = {}; other.T.forEach(function (q) { M[q.key] = q; });
      P.T.forEach(function (q) {
        var tw = M[q.key], same = tw && tw.lab === q.lab && !!tw.red === !!q.red; if (same && tag) return; var o3 = same ? 1 : tw ? cl(on * 2 - 1, 0, 1) : on < 1 ? sm(on * 2 - 1) : 1; if (o3 <= .02) return;
        var h0 = 1e9, h1 = -1e9, x = 0, y = 0, n = 0, oo = 0; q.ids.forEach(function (i) { var o = pos[i]; if (!o || o.h1 - o.h0 < .01) return; h0 = Math.min(h0, o.h0); h1 = Math.max(h1, o.h1); x += o.X; y += o.y; oo += o.op; n++; }); if (!n || !q.one && h1 - h0 < q.h * u * .5) return;
        var len = q.lab.replace(/<.*?>/g, '').length, z = Math.min(46, (h1 - h0) * px * .74, W * px * .9 / Math.max(1, len * .56)); if (z < 9) return;
        T.label('w' + (tag || '') + q.key, '<span style="font-size:' + z.toFixed(0) + 'px">' + q.lab + '</span>', x / n, y / n - W / 2 - .02, (h0 + h1) / 2, o3 * oo / n, 'on' + (q.red ? ' bt' : q.one ? ' dk' : ''));
      });
    }
    words(a, b, 1 - t, ''); words(b, a, t, 'b');
    // = or not, and the line that joins two level tops
    function sign(id, i, d, o) {
      var ok = Math.abs(d) < 1e-6, h = HP - .5 + (id === 'm' ? 2 : 1.35), txt = '<span style="font-size:' + (px * (id === 'm' ? 1.45 : .75)).toFixed(0) + 'px">' + (id === 'm' && p.sign != null ? p.sign : ok ? '=' : '≠') + '</span>'; T.label('eq' + id, txt, (PX[i] + PX[i + 1]) / 2, -.3, h, o, 'sg ' + (id === 'm' ? '' : 'sc ') + (ok || (id === 'm' && p.sign != null) ? '' : 'bad'));
    }
    sign('m', 0, dm, op * (p.signop == null ? 1 : p.signop)); if (cop > .01) sign('c', 2, dc, op * cop * (p.csign == null ? 1 : p.csign));
    if (p.lev > .01 && !dm && wt[0] > .1) { var lh = HP + wt[0] * u + .07; T.seg('lev', [PX[0] - W / 2 - .3, -W / 2, lh], [PX[1] + W / 2 + .3, -W / 2, lh], WH, 1, p.lev * op, .035); }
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
    if (o.gop > .01) [0, 1].forEach(function (j) { var l = o.lines[j], y = (l[2] - l[0] * o.gx) / l[1], s = j ? .17 : -.17; T.seg('po' + j, [gx(o.gx) + s, -.1, gh(0)], [gx(o.gx) + s, -.1, gh(y)], C.y, 1, op * o.gop, .1); T.seg('pd' + j, [gx(o.gx) + s, -.12, gh(y) - .13], [gx(o.gx) + s, -.12, gh(y) + .13], l[3], 1, op * o.gop, .19); });
    if (o.pt && o.pt[3] > .01) { var X0 = gx(o.pt[0]), h = gh(o.pt[1]); T.seg('gp', [X0, -.2, h - .13], [X0, -.2, h + .13], WH, 1, op * o.pt[3], .17); if (o.pt[2]) T.label('gp', o.pt[2], X0 + .1, -.2, h + .1, op * o.pt[3], 'pt'); }
  };
  /* camera places: the big scale alone, and both scales */
  Swap.CAM = { one: { az: -4, el: 8, dist: 24.5, tx: 0, ty: 0, th: 4.55 }, two: { az: 2, el: 8, dist: 26.5, tx: -2.55, ty: 0, th: 4.55 }, graph: { az: 0, el: 2, dist: 24.5, tx: 0, ty: 0, th: 4.75 } };
  window.Swap = Swap;
})();
