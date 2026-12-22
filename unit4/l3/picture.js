/* Copies: the picture for Lesson 3. Each side of an equation is a wall of bricks, and the two walls are equal: row by row,
   they are the same length. A brick named x is x long. One unit keeps one size through a whole example: P.scene([...]).
   The top wall is the left side, the bottom wall is the right side. x bricks are gold, ones are blue (left) or green (right).
   A copy of a side is one more row. A wall is a plain list of bricks, so any two pictures can be mixed:

   var P = Copies(T), a = P.rows({ L: [X(1,3), N(2)], R: [N(5)], x: 9 }), b = P.rows({ ..., n: 3 }), c = P.join({ ..., n: 3 });
   P.draw(a, b, t, { op, same, gap, rowf, colf, box, soft: old bricks fade where they are, dark: for a bright background,
   hop: 0 to 1, the bricks jump for joy })   t from 0 (picture a) to 1 (picture b). Nothing is remembered.

   Terms: Copies.X(n, d, bite) is n/d of x, with `bite` ones cut off its end: the solid part says x - 4, the cut part is hatched
   in grey inside the same x, and a brace over both says x. Red outlines (holes) are only for pieces left out by mistake.
   Copies.N(v, label) is v ones.
   P.scene([pictures], W, H)  gives them all one scale, set by the widest one. Do this for every picture of one example.
   P.rows(o)  o.n copies, one to a row. o.hole = { L0: 1 }: only 1 copy of that term was made, the rest are drawn as holes
   P.join(o)  the same bricks, with the parts of x put together. o.m rows (left out: worked out)
   P.cut(list, wall, u)  without the bricks from u onwards · P.keep(list, rows)  only the first rows
   P.list(bricks, o)  any bricks you like: { id, w: 0 top or 1 bottom, u: start, v: row, l: length, k: 'x' | '1' | 'bite' | 'hole', z0: in front }
   P.bar({ L: [xs, ones], R: [xs, ones], x })  one long row for each side, for any whole-number equation (ones can be negative)
   Each list has: tag [top words, bottom words], ends [top, bottom], W, H (its size), used to place the camera. */
(function () {
  'use strict';
  var DEP = .9, C = Tide.COL, COLS = { x: C.x, 0: C.A, 1: C.B }, SH2 = '#F2994A';   // SH2: the pieces of a second x term, so they can be followed when they join
  function X(n, d, bite, lab) { return { t: 'x', n: n || 1, d: d || 1, bite: bite || 0, lab: lab }; }
  function N(v, lab) { return { t: '1', v: v, lab: lab }; }
  function frac(d, n) { return '<span class="fx"><i>' + (n > 1 ? n : '') + 'x</i><b>' + d + '</b></span>'; }
  function sm(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }
  function Copies(T) { if (!(this instanceof Copies)) return new Copies(T); this.T = T; }
  Copies.X = X; Copies.N = N; Copies.frac = frac;
  var Q = Copies.prototype;

  function finish(B, o) { // sizes, from the solid bricks
    B.ends = [0, 0]; B.nr = [1, 1]; B.W = 0; B.brs = B.brs || [];
    B.forEach(function (b) { if (b.k !== 'bite' && b.k !== 'hole' && b.k !== 'word') B.ends[b.w] = Math.max(B.ends[b.w], b.u + b.l); B.W = Math.max(B.W, b.u + b.l); if (b.k !== 'word') B.nr[b.w] = Math.max(B.nr[b.w], b.v + 1); });
    // rows are as tall as they can be and still fit: only the length of a brick means anything
    B.w0 = B.W; B.W = Math.max(B.W, o.W || 0);
    var rows = B.nr[0] + (o.one ? 0 : B.nr[1]), gp = o.one ? 0 : .125 * B.W; B.rh = o.rh || Math.max(.018 * B.W, Math.min(Math.max(1, .13 * B.W), (B.W / 1.42 - gp) / rows));
    B.tag = o.tag || ['', '']; B.one = o.one; B.gp = gp; B.up = o.one ? 0 : B.nr[1] * B.rh + gp; B.H = B.up + B.nr[0] * B.rh; B.Hm = Math.max(B.H, o.Hm || 0); return B;
  }
  Q.list = finish;
  /* one scale for every picture of an example: the same number of pixels for a one, whatever moves */
  Q.scene = function (A, W, H) {
    A = A.filter(Boolean); W = W || 0; H = H || 0; A.forEach(function (b) { W = Math.max(W, b.w0); }); A.forEach(function (b) { finish(b, { W: W, tag: b.tag, one: b.one }); H = Math.max(H, b.H); });
    A.forEach(function (b) { b.Hm = H; }); return A;
  };
  function minus(c) { return '<i>x</i> − ' + c; } Copies.minus = minus;
  Q.rows = function (o) {
    var B = [], n = o.n || 1, x = o.x;
    [0, 1].forEach(function (w) {
      var u = 0; (w ? o.R : o.L).forEach(function (t, ti) {
        var made = o.hole && o.hole[(w ? 'R' : 'L') + ti], g = w + 't' + ti, len = 0, i, j;
        for (i = 0; i < n; i++) {
          var hole = made && i >= made, k = hole ? 'hole' : null, s = u;
          if (t.t === 'x') {
            var l = x / t.d, solid = t.n * l - t.bite, bi;
            bi = o.bit && i >= o.bit ? 0 : t.bite; for (j = 0; j < t.n; j++) { var e = j === t.n - 1 && bi ? l - bi : l; B.push({ id: g + 'c' + i + 'j' + j + (hole ? 'h' : ''), w: w, u: s, v: i, l: e, k: k || 'x', g: ti, c: i, lab: e < l ? minus(bi) : t.lab || (t.d === 1 ? '<i>x</i>' : frac(t.d)), z: i / n }); s += e; }
            if (bi && !hole && (i === n - 1 || o.bit && i === o.bit - 1)) B.brs = (B.brs || []).concat({ w: w, u0: s - x + bi, u1: s + bi, v: i, lab: '<i>x</i>' });
            for (j = 0; j < bi; j++) B.push({ id: g + 'c' + i + 'b' + j, w: w, u: s + j, v: i, l: 1, k: 'bite', g: ti, c: i, z: i / n });
            len = solid;
          } else {
            var f = Math.round((t.v % 1) * 100) / 100, m = Math.floor(t.v + .001);
            for (j = 0; j < m; j++) B.push({ id: g + 'c' + i + 'j' + j + (hole ? 'h' : ''), w: w, u: s + j, v: i, l: 1, k: k || '1', g: ti, c: i, lab: t.lab, z: i / n });
            if (f) B.push({ id: g + 'c' + i + 'f' + (hole ? 'h' : ''), w: w, u: s + m, v: i, l: f, k: k || '1', g: ti, c: i, lab: t.lab ? String(+t.lab * f) : null, z: i / n }); len = t.v;
          }
        }
        u += len;
      });
    });
    if (n >= 8 && !o.one) B.cp = n; return finish(B, o);
  };
  Q.join = function (o) {
    var B = [], n = o.n || 1, x = o.x, whole = 0, m;
    o.L.forEach(function (t) { if (t.t === 'x') whole += n * t.n / t.d; }); m = o.m || Math.max(1, Math.ceil(whole - .001));
    if (!o.one && [o.L, o.R].some(function (T) { var s = 0; T.forEach(function (t) { if (t.t === '1') s += t.v * n; }); return Math.abs(s / m - Math.round(s / m)) > .001; })) m = 1;   // ones that do not share out evenly: one long row
    var fullX = 0; o.L.forEach(function (t) { if (t.t === 'x') fullX += Math.floor(n * t.n / t.d); });
    [0, 1].forEach(function (w) {
      var T = w ? o.R : o.L, W = 0, bw = fullX, ones = 0, onesRow, u0 = [], r;
      if (bw > fullX) W = bw;
      for (r = 0; r < m; r++) u0[r] = 0;
      T.forEach(function (t, ti) {
        if (t.t !== 'x') return; var l = x / t.d, tot = n * t.n, i, j, g = w + 't' + ti;
        for (i = 0; i < n; i++) for (j = 0; j < t.n; j++) { var q = j * n + i, bk = tot % t.d && q >= tot - tot % t.d, wh = bk ? bw : Math.floor(q / t.d) + W, ps = q % t.d, last = ps === t.d - 1 || q === tot - 1; B.push({ id: g + 'c' + i + 'j' + j, w: w, u: Math.floor(wh / m) * x + ps * l, v: wh % m, l: l, k: 'x', g: ti, c: i, z: .8 * q / tot, gl: ps ? 0 : 1, gr: last ? 1 : 0, broke: bk ? 1 : 0, lab: bk ? frac(t.d) : '' }); }
        for (i = 0; i < Math.floor(tot / t.d); i++) B.push({ id: g + 'w' + i, w: w, u: Math.floor((W + i) / m) * x, v: (W + i) % m, l: x, k: 'word', lab: '<i>x</i>', z: 1 });
        W += Math.floor(tot / t.d); if (tot % t.d) bw++;
      });
      if (bw > fullX) W = bw;
      for (r = 0; r < m; r++) u0[r] = Math.ceil((W - r) / m) * x;
      T.forEach(function (t) { if (t.t === '1') ones += t.v * n; }); onesRow = o.one ? Math.ceil(ones / m) : w && !o.L.some(function (t) { return t.t === '1'; }) ? x : ones / m;   // only x on top: the ones below are laid in rows of x
      var P = []; [0, 1].forEach(function (half) { T.forEach(function (t, ti) { if (t.t !== '1') return; for (var i = 0; i < n; i++) { var g = w + 't' + ti + 'c' + i, f = Math.round((t.v % 1) * 100) / 100; if (!half) for (var j = 0; j < Math.floor(t.v + .001); j++) P.push([g + 'j' + j, 1, t.lab]); else if (f) P.push([g + 'f', f, null, t.lab]); } }); });
      var s = 0; P.forEach(function (p, i) { var rr = Math.min(m - 1, Math.floor(s / onesRow + 1e-6)), uu = s - rr * onesRow, pair = p[1] < 1; if (pair && p[3] && uu % 1 < .01 && P[i + 1]) B.push({ id: p[0] + 'w', w: w, u: (W ? u0[rr] : 0) + uu, v: rr, l: 1, k: 'word', cl: 'dk', lab: p[3], z: 1 }); B.push({ id: p[0], w: w, u: (W ? u0[rr] : 0) + uu, v: rr, l: p[1], k: '1', lab: p[2], z: .8 * i / P.length, gl: pair && uu % 1 > .01 ? 0 : 1, gr: pair && (uu + p[1]) % 1 > .01 ? 0 : 1 }); s += p[1]; });
    });
    return finish(B, o);
  };
  function sub(list, f, o) { var B = list.filter(f).map(function (b) { return Object.assign({}, b); }); return finish(B, Object.assign({ tag: list.tag, one: list.one }, o || {})); }
  Q.cut = function (list, wall, u, o) { return sub(list, function (b) { return b.w !== wall || b.k === 'x' || b.k === 'word' && b.cl !== 'dk' || b.u < u - .001; }, o); };
  Q.keep = function (list, rows, o) { return sub(list, function (b) { return b.v < rows; }, o); };
  /* k rows of p ones, and k copies of (x - c) to take away. The c ones that go back are white and say +1. s: 0 before, 1 a whole x laid over each row, 2 taken away,
     3 with the c ones put back. o.r: the right side (ones in each row); without it the copies wait below at s = 0 */
  Q.take = function (o) {
    var B = [], i, j, k = o.k, p = o.p, x = o.x, c = o.c, s = o.s, z; for (i = 0; i < k; i++) {
      z = .6 * i / k; for (j = 0; j < p; j++) { var from = p - x, gone = s > 1 && j >= from && !(s === 3 && j < from + c); B.push({ id: 'o' + i + '_' + j + (gone ? 'h' : ''), w: 0, u: j, v: i, l: 1, k: gone ? 'bite' : '1', hi: s === 3 && j >= from && j < from + c ? 1 : 0, lab: s === 3 && j >= from && j < from + c ? '+1' : null, z: z }); }
      if (!s && !o.r) { B.push({ id: 'g' + i, w: 1, u: 0, v: i, l: x - c, k: 'x', lab: minus(c), z: z }); if (i === k - 1) B.brs = [{ w: 1, u0: 0, u1: x, v: i, lab: '<i>x</i>' }]; for (j = 0; j < c; j++) B.push({ id: 'b' + i + j, w: 1, u: x - c + j, v: i, l: 1, k: 'bite', z: 0 }); }
      if (s === 1) B.push({ id: 'g' + i, w: 0, u: p - x, v: i, l: x, k: 'x', lab: '<i>x</i>', z: z, z0: 1.15 }); if (o.r) for (j = 0; j < o.r; j++) B.push({ id: 'r' + i + '_' + j, w: 1, u: j, v: i, l: 1, k: '1', z: z });
    } return finish(B, Object.assign({ one: o.r || !s ? 0 : 1 }, o));
  };
  Q.bar = function (o) {
    var B = [], x = o.x; [o.L, o.R].forEach(function (s, w) {
      var i, u = 0, a = s[0], b = s[1], neg = b < 0 ? -b : 0, end = a * x + b;
      if (a > 0) for (i = 0; i < a; i++) { var l = Math.min(x, end - u); if (l > .001) B.push({ id: w + 'x' + i, w: w, u: u, v: 0, l: l, k: 'x', lab: '<i>x</i>', z: 0 }); u += Math.max(0, l); }
      if (neg) B.push({ id: w + 'n', w: w, u: u, v: 0, l: neg, k: 'bite', lab: '−' + neg, z: 0 });
      if (b > 0) { if (o.solid || b > 24) B.push({ id: w + 'o', w: w, u: u, v: 0, l: b, k: '1', lab: String(b), z: 0 }); else for (i = 0; i < b; i++) B.push({ id: w + 'o' + (b - i), w: w, u: u + i, v: 0, l: 1, k: '1', z: 0 }); }
    }); return finish(B, o);
  };

  /* ---------- drawing ---------- */
  Q._brick = function (id, u, h, y, l, rh, col, op, dep) {
    if (op <= .01 || l <= .001) return; var T = this.T;
    var o = T._get('k:' + id, function () { var m = new THREE.Mesh(T.box, new THREE.MeshLambertMaterial({ transparent: true })); m.renderOrder = 2; return m; });
    o.position.set(u + l / 2, h, -y); o.scale.set(l, rh, dep || DEP); o.material.color.set(col); o.material.emissive.set(col); o.material.emissiveIntensity = .16; o.material.opacity = op; o.material.depthWrite = op > .5;
  };
  Q._frame = function (id, u0, u1, h0, h1, col, op, w) { var T = this.T, y = -DEP / 2 - .06; [[u0, h0, u1, h0], [u1, h0, u1, h1], [u1, h1, u0, h1], [u0, h1, u0, h0]].forEach(function (q, i) { T.seg(id + i, [q[0], y, q[1]], [q[2], y, q[3]], col, 1, op, w || .05); }); };
  /* grey hatching: a part that is taken away on purpose */
  Q._hatch = function (id, u0, u1, h0, h1, y, col, op, w) {
    var hh = h1 - h0, st = Math.max(.3, Math.min(1, hh * .42)), i = 0, c; for (c = u0 - hh + st * .5; c < u1 && i < 60; c += st, i++) { var a = Math.max(u0, c), b = Math.min(u1, c + hh); if (b - a > .02) this.T.seg(id + 'h' + i, [a, y, h0 + a - c], [b, y, h0 + b - c], col, 1, op * .7, w); }
  };
  /* where the camera stands so that the walls fill their part of the screen. box: [width, height] of that part, 0 to 1 */
  Q.fit = function (W, H, box) { var T = this.T, a = T.W / T.Hh, k = 2 * Math.tan(13 * Math.PI / 180); return Math.max(W / (box[0] * k * a), H / (box[1] * k), 9) + DEP; };
  Q.draw = function (a, b, t, p) {
    var T = this.T, S = T.S, me = this, op = p.op == null ? 1 : p.op, e = sm(t), mix = function (q, r) { return q + (r - q) * e; }; b = b || a; p = p || {};
    var wide = b.W > a.W ? sm(t * 2.2) : e, W = a.W + (b.W - a.W) * wide, H = mix(a.H, b.H), up = mix(a.up, b.up), rh = mix(a.rh, b.rh), GAP = mix(a.gp, b.gp), one = b.one && a.one, bot = b.one ? (a.one ? 0 : 1 - sm(t * 2)) : a.one ? sm(t * 2 - 1) : 1, box = p.box || [.53, .68];
    S.hill = S.water = S.towers = S.dots = S.floor = S.lvl = 0; S.dist = me.fit(W, Math.max(H, mix(a.Hm || 0, b.Hm || 0)), box); S.tx = W / 2 + (p.pan || 0); S.ty = 0; S.th = H / 2;
    me.at = { W: W, H: H }; if (op <= .01) return; var white = p.dark ? '#17324D' : '#ffffff', px = T.Hh / (.4617 * S.dist), M = {}, sig = .9, cps = (t >= .5 ? b : a).cp && !one;   // 8 copies or more: one name for all of them
    function word(b, u, v, l, o, cl, y) { if (!b.lab || o <= .02 || cps && b.k === 'x') return; var z = Math.min(44, rh * px * .62), wide = l * px, h = b.lab; if (/fx/.test(h)) { if (rh * px < 34) { h = h.replace(/<span class="fx"><i>(.*?)<\/i><b>(\d+)<\/b><\/span>/, '<i>$1</i>/$2'); z = Math.min(rh * px * .74, wide * .5); } else z = Math.min(z * .95, wide * .8); } else z = Math.min(z, wide * .85 / Math.max(1, h.replace(/<.*?>/g, '').length * .55)); if (z < (h === '<i>x</i>' ? 8 : 12)) return; T.label('w' + b.id, '<span style="font-size:' + z.toFixed(0) + 'px">' + h + '</span>', u + l / 2, y, wh(b) + (v + .5) * rh, o * op, 'on ' + cl); }
    function wh(b) { return b.ww != null ? (1 - b.wk) * (b.w ? 0 : up) + b.wk * (b.ww ? 0 : up) : b.w ? 0 : up; }
    function put(b, u, v, l, o, out, gl, gr, wo) {
      var y = -out, h = wh(b) + v * rh + (p.hop ? Math.abs(Math.sin(p.hop * 9 + u * 12 / W)) * p.hop * W * .035 : 0), g = Math.min(.045, 1.6 / px + .012), v0 = Math.min(.06 * rh, .05), x0 = u + g * gl, x1 = u + l - g * gr; wo = wo == null ? 1 : wo; if (b.ww == null && b.w) o *= bot;
      y -= (b.z0 || 0) * DEP;
      if (b.k === 'word') { word(b, u, v, l, o, b.cl || '', -DEP / 2 - .08); return; }
      if (b.k === 'hole' || b.k === 'bite') { var bad = b.k === 'hole', cc = bad ? (p.dark ? '#D2361B' : '#FF6B4A') : p.dark ? '#5B6B82' : '#AEBAD2'; me._brick(b.id, x0, h + v0, y, x1 - x0, rh - 2 * v0, cc, o * op * (p.dark ? .1 : .16)); me._frame('f' + b.id, x0 + .03, x1 - .03, h + v0 + .03, h + rh - v0 - .03, cc, o * op, Math.max(.025, 1.4 / px)); if (!bad) me._hatch('q' + b.id, x0 + .03, x1 - .03, h + v0 + .03, h + rh - v0 - .03, y - DEP / 2 - .05, cc, o * op * (b.lab && b.lab !== ' ' ? .45 : 1), Math.max(.018, 1.1 / px)); word(b, u, v, l, bad ? 0 : o, 'bt', y - DEP / 2 - .08); return; }
      me._brick(b.id, x0, h + v0, y, x1 - x0, rh - 2 * v0, b.k === 'x' ? (b.g === 1 ? SH2 : COLS.x) : b.hi ? '#ffffff' : COLS[b.w], o * op); word(b, u, v, l, o * wo, b.k === 'x' ? '' : 'dk', y - DEP / 2 - .08);
    }
    b.forEach(function (q) { M[q.id] = q; }); var seen = {};
    a.forEach(function (q) {
      var r = M[q.id], z = r ? r.z : q.z, k = sm(t * (1 + sig) - (z || 0) * sig); seen[q.id] = 1;
      if (!r) { var k2 = sm(t * 1.6); put(q, q.u, q.v + (q.k === 'word' || q.k === 'hole' || q.k === 'bite' || p.soft ? 0 : k2 * .7), q.l, 1 - k2, q.k === 'word' || p.soft ? 0 : k2 * 1.6, q.gl == null ? 1 : q.gl, q.gr == null ? 1 : q.gr); return; }
      var d = Math.abs(r.u - q.u) + Math.abs(r.v - q.v) * rh, arc = d > .3 ? Math.sin(Math.PI * k) * Math.min(2.2, .5 + d * .25) * (a.cp ? .3 : 1) : 0, G = function (n) { var i = q[n] == null ? 1 : q[n], j = r[n] == null ? 1 : r[n]; return i + (j - i) * k; }, m = { id: q.id, w: q.w, cl: r.cl, g: r.g, hi: k > .5 ? r.hi : q.hi, k: t > 0 ? r.k : q.k, broke: k > .9 ? r.broke : 0, lab: k > .5 ? r.lab : q.lab, z0: (q.z0 || 0) + ((r.z0 || 0) - (q.z0 || 0)) * k }; if (q.w !== r.w) { m.ww = r.w; m.wk = k; }
      put(m, q.u + (r.u - q.u) * k, q.v + (r.v - q.v) * k, q.l + (r.l - q.l) * k, 1, arc, G('gl'), G('gr'));
    });
    if (t > 0) b.forEach(function (q) { // new bricks: a copy rises out of the first row
      if (seen[q.id]) return; var cp = q.c && q.k !== 'hole' && q.k !== 'word', k = q.k === 'word' ? sm(t * 4 - 3) : sm(t * (1 + sig) - (q.z || 0) * sig), o = cp ? sm(k * 4) : k; put(q, q.u, cp ? q.v * k : q.v, q.l, o, cp ? Math.sin(Math.PI * k) * .9 : 0, q.gl == null ? 1 : q.gl, q.gr == null ? 1 : q.gr, cp ? sm(k * q.v * 2 - 1) : 1);
    });
    // each side's name
    var fz = p.fz || 40, near = t >= .5 ? b : a, fade = (a.tag[0] === b.tag[0] && a.tag[1] === b.tag[1]) || t <= 0 || t >= 1 ? 1 : Math.min(1, Math.abs(t - .5) * 5), sp = function (h) { return '<span style="font-size:' + fz + 'px">' + h + '</span>'; }, tall = function (h) { return (/fx/.test(h) ? 1.08 : .78) * fz / px; };
    var over = (near.brs || []).some(function (r) { return !r.w; }) ? 1.25 * fz / px : 0; me.at.top = H + (over ? 25 / px : 0);   // make room for a brace
    if (near.tag[0]) T.label('wt0', sp(near.tag[0]), 0, -DEP / 2, H + over + tall(near.tag[0]), op * fade * (1 - (p.colf || 0)), 'wl w0 rt'); if (near.tag[1]) T.label('wt1', sp(near.tag[1]), 0, -DEP / 2, -tall(near.tag[1]), op * fade * bot, 'wl w1 rt');
    // a brace over a whole x that has a part cut off, and one name for many copies
    var fb = near === a ? 1 - sm(t * 3) : sm(t * 3 - 2); (near.brs || []).forEach(function (r, i) {
      var hb = (r.w ? 0 : up) + (r.v + 1) * rh + 15 / px, d = 9 / px, yb = -DEP / 2 - .1, q = fb * op, lw = 2.6 / px; T.seg('bra' + i, [r.u0, yb, hb + d], [r.u1, yb, hb + d], white, 1, q, lw); T.seg('brb' + i, [r.u0, yb, hb], [r.u0, yb, hb + d], white, 1, q, lw); T.seg('brc' + i, [r.u1, yb, hb], [r.u1, yb, hb + d], white, 1, q, lw);
      T.label('brl' + i, '<span style="font-size:' + Math.round(fz * .85) + 'px">' + r.lab + '</span>', (r.u0 + r.u1) / 2, yb, hb + d + fz * .5 / px, q, 'wl br'); });
    if (near.cp && !one) T.label('ncp', near.cp + ' copies of each row', near.w0 * .5, -DEP / 2 - .1, up - GAP / 2, fb * op, 'tag good');
    // are the walls the same length?
    var e0 = mix(a.ends[0], b.ends[0]), e1 = mix(a.ends[1], b.ends[1]), y = -DEP / 2 - .1, ln = 2.6 / px;
    if (p.same > .01) { T.seg('sl', [e1, y, -.12], [e1, y, H + .12], white, 1, p.same * op, ln); T.label('sl', p.sameText || (near.nr[0] > 1 || near.nr[1] > 1 ? 'the rows match' : 'same length'), e1 * px < 190 ? e1 + .2 : e1 - .2, y, up - GAP / 2, (near.cp ? 0 : 1) * p.same * op, 'tag good ' + (e1 * px < 190 ? 'rt' : 'lf')); }   // a short wall: the words go beside it
    if (p.gap > .01 && Math.abs(e1 - e0) > .05) { var lo = Math.min(e0, e1), hi = Math.max(e0, e1), gy = up + rh * .5; T.seg('g0', [lo, y, up - .15], [lo, y, up + rh], '#FF6B4A', 1, p.gap * op, ln); T.seg('g1', [hi, y, -.1], [hi, y, up + rh], '#FF6B4A', 1, p.gap * op, ln); T.seg('g2', [lo, y, gy], [hi, y, gy], '#FF6B4A', 1, p.gap * op, ln * 1.4); T.label('gl', Math.round((hi - lo) * 100) / 100 + (e0 < e1 ? ' too short' : ' too long'), (lo + hi) / 2, y, up - GAP / 2, p.gap * op, 'tag bad'); }
    // the same wall, seen in rows or in columns
    if (p.rowf > .01) for (var i = 0; i < b.nr[0]; i++) me._frame('rf' + i, -.08, b.ends[0] + .08, up + i * rh + .05, up + (i + 1) * rh - .05, '#ffffff', p.rowf * op, 2.6 / px);
    if (p.colf > .01) { var Gx = {}; b.forEach(function (q) { if (q.w || q.g == null || q.k === 'word') return; var g = Gx[q.g] = Gx[q.g] || [1e9, 0]; g[0] = Math.min(g[0], q.u); g[1] = Math.max(g[1], q.u + q.l); }); Object.keys(Gx).forEach(function (g, j) { me._frame('cf' + g, Gx[g][0] + (j ? .06 : -.08), Gx[g][1] + (+g === Object.keys(Gx).length - 1 ? .08 : -.06), up - .06, H + .06, '#ffffff', p.colf * op, 3 / px); if (p.colt && p.colt[g]) T.label('ct' + g, p.colt[g], (Gx[g][0] + Gx[g][1]) / 2, y, H + 34 / px, p.colf * op, 'cl ' + (j ? 'A' : 'x')); }); }
  };
  window.Copies = Copies;
})();
