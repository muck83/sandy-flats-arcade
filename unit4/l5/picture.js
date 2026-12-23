/* Trails: the Lesson 5 picture. A dark glass floor where every place is a pair (x, y): x across (gold), y up (pink).
   A walker follows an equation: start at b, then for every `c` steps across go up m × c. It leaves a trail of light, and
   the trail is every pair that makes the equation true. Drawn on a Tide whose map is the floor.
   var R = Trails(T, ox, oy)      the floor shows x from ox to ox + T.nx, y from oy to oy + T.ny (default 0, 0)
   R.draw({ Am, Ab, Ac            blue: climb for 1 across, start, how many across in one stride
     Ax                           how far across blue has walked · Ag: 1 = glide, no strides
     Aw, At, As, Al               how solid: the walker, its trail, the stride bars, the words on the last stride
     Ad                           bright dots where a stride lands
     Bm, Bb, ...                  the same for green
     Gm, Gb, Gx, Gt               a wrong trail (red dashes)
     ax, nm                       the numbers along the edges, their names
     pt, px, py, leg, want        a place to test, its x and y drawn as bars, and the y that blue's equation wants there
     fine                         extra dots on blue's trail: 1 halves, 2 quarters, 3 so many that they join
     sum, tot                     green's x and y joined in one bar that is always `tot` long
     meet, mx, my, ml             the crossing: a beam of white light, and its label
     g, gx, gy, gl                the viewer's guess: a flag and its words
     lA, lAx, lAy, lB, ...        a walker with no directions yet, waiting beside the floor · lq: its question mark
     tst, s1..s4, a2..a4          every dot on the floor is tested in blue's equation: tst how solid the dots are, s1 how far across
                                  the test has gone (whole numbers), s2 halves, s3 quarters, s4 eighths, a2.. the new dots appear
     lo, AZ                       lo: the floor grows this far below 0, both ways · AZ: blue's trail runs on past every edge
     sumx, lift                   green's bar at another x, and the gold part being taken away
     pen, pn2                     a crooked sketch by hand, and the words at its crossing })
   Everything is worked out from these numbers, so it can be scrubbed backwards. */
(function () {
  'use strict';
  var C = Tide.COL, BAD = '#FF6B4A';
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = cl(t, 0, 1); return t * t * (3 - 2 * t); }
  function num(v) { var s = String(Math.round(Math.abs(v) * 100) / 100); return (v < -.001 ? '−' : '') + s.replace(/^0\.5$/, '½').replace(/\.5$/, '½'); }

  /* a soft line of light on the floor */
  function glow(T, id, a, b, col, op, w) {
    var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.sqrt(dx * dx + dy * dy); if (op <= .01 || L < .01) return;
    var o = T._get('gl:' + id, function () {
      var g = new THREE.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2);
      var m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color() }, op: { value: 1 }, L: { value: 1 }, w: { value: 1 } },
        vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: 'varying vec2 u; uniform vec3 c; uniform float op, L, w; void main(){ vec2 q = vec2((u.x - .5) * L, (u.y - .5) * w); float e = max(0.0, abs(q.x) - (L - w) * .5); float d = length(vec2(e, q.y)) / (w * .5); float a = exp(-d * d * 5.0) * (1.0 - smoothstep(.8, 1.0, d)); gl_FragColor = vec4(c * a * op, a * op); }' }));
      m.renderOrder = 4; return m;
    });
    o.position.set((a[0] + b[0]) / 2, .015, -(a[1] + b[1]) / 2); o.rotation.y = Math.atan2(dy, dx); o.scale.set(L + w, 1, w);
    var u = o.material.uniforms; u.c.value.setStyle(col, THREE.LinearSRGBColorSpace); u.op.value = op; u.L.value = L + w; u.w.value = w;
  }
  function disc(T, id, x, y, r, col, op, h) {
    if (op <= .01 || r < .005) return;
    var o = T._get('d:' + id, function () { var g = new THREE.CircleGeometry(1, 28); g.rotateX(-Math.PI / 2); var m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false })); m.renderOrder = 9; return m; });
    o.position.set(x, h || .13, -y); o.scale.setScalar(r); o.material.color.set(col); o.material.opacity = op;
  }
  function slab(T, id, x, y, w, l, col, op) {
    if (op <= .01 || l < .01) return;
    var o = T._get('sb:' + id, function () { var g = new THREE.BoxGeometry(1, .16, 1); g.translate(0, .08, -.5); var m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ transparent: true })); m.renderOrder = 5; return m; });
    o.position.set(x, 0, -y); o.scale.set(w, 1, l); o.material.color.set(col); o.material.opacity = op;
  }

  /* every pair on the floor, tested in y = mx + b. A test passes from left to right: false dots go dark, true dots stay lit.
     Four sizes of step: 1, a half, a quarter, an eighth. s[k]: how far across the test of that size has gone. */
  function field(T, s, a, m, b, op, n) {
    if (op <= .01) return;
    var o = T._get('field', function () {
      var g = new THREE.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2); g.translate(.5, 0, -.5);
      var q = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { s: { value: new THREE.Vector4() }, a: { value: new THREE.Vector4() }, m: { value: 1 }, b: { value: 0 }, op: { value: 1 }, n: { value: 8 } },
        vertexShader: 'varying vec2 p; uniform float n; void main(){ p = vec2(position.x, -position.z) * (n + .6) - .3; gl_Position = projectionMatrix * modelViewMatrix * vec4(p.x, .03, -p.y, 1.0); }',
        fragmentShader: 'precision highp float; varying vec2 p; uniform vec4 s, a; uniform float m, b, op, n; void main(){ vec4 c = vec4(0.0); float w = fwidth(p.x) + fwidth(p.y);' +
          'for (int k = 0; k < 4; k++) { float d = exp2(-float(k)), sc = k == 0 ? s.x : k == 1 ? s.y : k == 2 ? s.z : s.w, on = k == 0 ? a.x : k == 1 ? a.y : k == 2 ? a.z : a.w; vec2 q = floor(p / d + .5) * d; if (on < .01 || q.x < -.01 || q.y < -.01 || q.x > n + .01 || q.y > n + .01) continue;' +
          'if (k > 0) { vec2 h = abs(fract(q / d * .5 + .25) - .25); if (h.x < .1 && h.y < .1) continue; }' +
          'float age = sc - q.x, t = smoothstep(0.0, .55, age), r = (k == 0 ? .13 : k == 1 ? .085 : k == 2 ? .05 : .028), hit = 1.0 - step(d * .02, abs(q.y - m * q.x - b)); r *= 1.0 + .45 * exp(-age * age * 60.0);' +
          'float cv = 1.0 - smoothstep(r - w * .5, r + w * .5, length(p - q)); vec3 col = mix(vec3(.79, .84, .94), vec3(.30, .36, .50), t); float al = cv * on * mix(.85, .16, t) * (1.0 - hit * step(0.0, age)); c = al > c.a ? vec4(col, al) : c; }' +
          'gl_FragColor = vec4(c.rgb, c.a * op); }' })); q.renderOrder = 3; q.frustumCulled = false; return q; });
    var u = o.material.uniforms; u.s.value.set(s[0], s[1], s[2], s[3]); u.a.value.set(a[0], a[1], a[2], a[3]); u.m.value = m; u.b.value = b; u.op.value = op; u.n.value = n;
    for (var k = 0; k < 4; k++) { // the true ones: each lights up as the test passes, and stays
      var d = Math.pow(2, -k), R0 = [.17, .13, .1, .08][k], i; if (a[k] < .01) continue;
      for (i = 0; i <= n / d; i++) { var x = i * d, y = m * x + b, age = s[k] - x; if (y < -.01 || y > n + .01 || Math.abs(y / d - Math.round(y / d)) > .01) continue; if (k && i % 2 === 0 && Math.abs(y / d / 2 - Math.round(y / d / 2)) < .01) continue; if (age < 0) continue;
        var pop = Math.exp(-age * 2.2); glow(T, 'tf' + k + i, [x - .02, y], [x + .02, y], C.A, op * (.75 + .25 * pop), R0 * 7 * (1 + pop * 1.3)); disc(T, 'tf' + k + i, x, y, R0 * (1 + pop * .9), '#ffffff', op * Math.min(1, age * 8), .05); }
      if (s[k] > -.3 && s[k] < n + .3) { glow(T, 'scan' + k, [s[k], 0], [s[k], n], '#ffffff', op * .32, .8); T.seg('scan' + k, [s[k], -.2, .04], [s[k], n + .2, .04], '#ffffff', 1, op * .75, .022); }
    }
  }
  /* more floor, below 0 and to the left of 0 */
  function pane(T, id, x0, y0, x1, y1, op) {
    if (op <= .01 || x1 - x0 < .01 || y1 - y0 < .01) return; var o = T._get('pn:' + id, function () { var g = new THREE.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2); g.translate(.5, 0, -.5); var m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#1B2437', transparent: true, depthWrite: false })); m.renderOrder = 0; return m; });
    o.position.set(x0, -.035, -y0); o.scale.set(x1 - x0, 1, y1 - y0); o.material.opacity = op;
  }

  /* a walker: a small robot with a lamp, two feet that step, and its reflection in the glass */
  function makeWalker(col, low) {
    var g = new THREE.Group(), M = function (c, o) { return low ? new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o || .3 }) : new THREE.MeshLambertMaterial({ color: c }); };
    var m = M(col), dk = M('#10182b'), wh = low ? M('#ffffff', .4) : new THREE.MeshBasicMaterial({ color: '#ffffff' }), pale = M('#EAF1FF');
    function add(geo, mat, x, y, z, sx, sy, sz) { var k = new THREE.Mesh(geo, mat); k.position.set(x, y, z); k.scale.set(sx || 1, sy || 1, sz || 1); g.add(k); return k; }
    var S = new THREE.SphereGeometry(1, 24, 18);
    add(new THREE.CapsuleGeometry(.27, .2, 8, 24), m, 0, .55, 0);
    add(S, dk, 0, .66, .11, .215, .15, .19);
    g.e = [-1, 1].map(function (d) { return add(S, wh, d * .085, .67, .275, .036, .055, .03); });
    add(new THREE.CylinderGeometry(.018, .018, .22, 8), pale, 0, 1.02, 0); add(S, wh, 0, 1.15, 0, .07, .07, .07);
    g.f = [-1, 1].map(function (d) { return add(S, pale, d * .14, .07, .04, .11, .075, .15); });
    g.traverse(function (k) { k.renderOrder = low ? -1 : 7; }); return g;
  }
  function walker(T, id, x, y, col, op, walk, size) {
    if (op <= .01) return; var S = T.S, tilt = -cl((S.el - 38) / 52, 0, 1) * 1.05, s = (size || 1) * op, step = Math.sin(walk * Math.PI * 4);
    // the game sets T.now with T.joy (a jump and a spin) or T.sad (it falls over)
    var j = T.joy ? (T.now - T.joy) / 1000 : 9, hop = j >= 0 && j < 1.5 ? Math.abs(Math.sin(j * Math.PI * 2)) * (1.5 - j) * .8 : 0, spin = j >= 0 && j < 1 ? ease(j) * Math.PI * 2 : 0, fall = T.sad ? ease((T.now - T.sad) / 450) * 1.45 : 0;
    [0, 1].forEach(function (low) {
      if (low && S.el > 62) return;
      var g = T._get('w:' + id + low, function () { return makeWalker(col, low); });
      g.position.set(x, low ? -.06 - hop : .06 + Math.abs(step) * .05 + hop, -y); g.rotation.set(low ? 0 : tilt, S.az * Math.PI / 180 * .8 + spin, fall); g.scale.set(s, low ? -s : s, s);
      if (!low && /A$/.test(id) && (T.hat || '') !== (g.hat || '')) { if (g.hg) g.remove(g.hg); g.hat = T.hat; g.hg = T.hat ? Tide.makeHat(T.hat) : null; if (g.hg) { var sh = T.hat === 'shades'; g.hg.scale.setScalar(sh ? 1 : 1.3); g.hg.position.set(0, sh ? -.08 : .17, sh ? .06 : .03); g.add(g.hg); } } // the hat chosen in the game
      g.f[0].position.z = .04 + step * .12; g.f[1].position.z = .04 - step * .12; g.f[0].position.y = .07 + Math.max(0, step) * .06; g.f[1].position.y = .07 + Math.max(0, -step) * .06;
    });
  }

  function Trails(T, ox, oy) { if (!(this instanceof Trails)) return new Trails(T, ox, oy); this.T = T; this.ox = ox || 0; this.oy = oy || 0; }
  var Q = Trails.prototype;
  /* the last x, going right from 0, where the line is still on the floor */
  Q.end = function (m, b, left) {
    var x = left ? this.ox : this.ox + this.T.nx, lo = this.oy, hi = this.oy + this.T.ny; if (Math.abs(m) < 1e-6) return x;
    var a = (lo - b) / m, c = (hi - b) / m; return left ? Math.max(x, Math.min(a, c)) : Math.min(x, Math.max(a, c));
  };
  /* where a walker is after `run` across: it measures a stride (across, then up), then walks straight to its end */
  function where(run, c, end, glide) {
    run = cl(run, 0, end); var i = Math.floor(run / c + 1e-6), f = run / c - i, whole = (i + 1) * c <= end + 1e-6;
    if (glide || !whole || f < 1e-4) return { x: run, i: i, f: 0, n: whole || f < 1e-4 ? i : i, slide: !!glide };
    return { x: (i + ease((f - .5) / .5)) * c, i: i, f: f, n: i };
  }
  Q.walk = function (id, p, col) {
    var T = this.T, ox = this.ox, oy = this.oy, g = function (k, d) { var v = p[id + k]; return v == null ? d : v; }, m = g('m', 1), b = g('b', 0), c = g('c', 1), end = this.end(m, b), w = where(g('x', 0), c, end, g('g', 0) > .5), F = function (x) { return m * x + b; };
    function P(x, y) { return [x - ox, y - oy, .06]; }
    if (g('Z', 0) > .01) { // the trail runs on past the edges of the floor, both ways, and fades into the dark
      var zz = g('Z', 0), lo = -(p.lo || 0) - 1.4, xl = Math.max(lo, m > 0 ? (lo - b) / m : lo) * zz, xr = end + .7 * zz, zk; glow(T, id + 'z', P(xl * .85, F(xl * .85)), P(Math.min(0, xl * .85 + 9), F(0)), col, g('t', 0) * .8, 1.15); glow(T, id + 'y', P(end, F(end)), P(xr - .2, F(xr - .2)), col, g('t', 0) * .7 * zz, 1.15);
      for (zk = 0; zk < 5; zk++) { var za = xl * (.72 + zk * .056), zb = xl * (.72 + (zk + 1) * .056), zo = g('t', 0) * (1 - zk / 5); T.seg('zl' + id + zk, P(za, F(za)), P(zb, F(zb)), '#ffffff', 1, zo, .035); za = end + .14 * zk * zz; zb = za + .14 * zz; T.seg('zr' + id + zk, P(za, F(za)), P(zb, F(zb)), '#ffffff', 1, zo, .035); }
      T.seg('zm' + id, P(xl * .72, F(xl * .72)), P(0, F(0)), '#ffffff', 1, g('t', 0) * .9, .035); T.seg('zn' + id, P(xl * .72, F(xl * .72)), P(0, F(0)), col, 1, g('t', 0) * .85, .075);
    }
    var tr = g('t', 0), as = g('s', 0), j, x0 = g('x', 0) > .02 && ox < 0 ? Math.max(this.end(m, b, 1), -Math.max(0, w.x)) : 0;
    if (tr > .01 && w.x - x0 > .01) { var q0 = P(x0, F(x0)), q1 = P(w.x, F(w.x)); glow(T, id, q0, q1, col, tr * .8, 1.15); T.seg('tr' + id, q0, q1, '#ffffff', 1, tr * .9, .035); T.seg('tc' + id, q0, q1, col, 1, tr * .85, .075); }
    if (as > .01) for (j = 0; j <= w.i; j++) {
      var now = j === w.i, gr = now ? cl(w.f / .22, 0, 1) : 1, gu = now ? cl((w.f - .22) / .24, 0, 1) : 1; if (now && w.f === 0) break;
      var u = j * c, v = u + c, last = now || j === w.i - 1 && w.f === 0, fo = as * (last ? 1 : .5);
      T.seg('sx' + id + j, P(u, F(u)), P(v, F(u)), C.x, gr, fo, .055); if (Math.abs(m) > .001) T.seg('sy' + id + j, P(v, F(u)), P(v, F(v)), C.y, gu, fo, .055);
      if (last && g('l', 0) > .01) {
        var d = m * c, lx = g('l', 0) * (d < 0 ? (now ? 1 - ease((w.f - .5) * 5) : 0) : 1); // going down, the walker would stand on the words
        T.label('lx' + id, num(c) + ' across', u + .06 - ox, F(u) - oy + (d < 0 ? .4 : -.4), 0, lx * gr, 'x st rt');
        if (Math.abs(d) > .001) T.label('ly' + id, num(Math.abs(d)) + (d > 0 ? ' up' : ' down'), v + .18 - ox, F(u) + d * .5 - oy, 0, lx * gu, 'y st rt');
      }
    }
    if (g('d', 0) > .01) for (j = 0; j * c <= Math.min(w.x, end) + .01; j++) disc(T, 'l' + id + j, j * c - ox, F(j * c) - oy, .13, '#ffffff', g('d', 0));
    walker(T, id, w.x - ox + (p.nudge || 0) * (id === 'A' ? -1 : 1), F(w.x) - oy, col, g('w', 0), w.f > .5 ? (w.f - .5) * 2 : w.slide ? w.x : 0, p.big || 1.3);
    return w.x;
  };
  Q.draw = function (p) {
    var T = this.T, ox = this.ox, oy = this.oy, nx = T.nx, ny = T.ny, i, X = function (x) { return x - ox; }, Y = function (y) { return y - oy; }, W = '#ffffff';
    if (T.S.floor > .01) { // the floor's two numbered edges
      var fo = T.S.floor; T.seg('ex', [0, Y(0), .02], [nx, Y(0), .02], C.x, 1, fo, .05); T.seg('ey', [X(0), 0, .02], [X(0), ny, .02], C.y, 1, fo, .05);
      T.seg('e1', [0, ny, 0], [nx, ny, 0], '#4a5c86', 1, fo, .03); T.seg('e2', [nx, 0, 0], [nx, ny, 0], '#4a5c86', 1, fo, .03);
    }
    if (p.lo > .01) { var L0 = p.lo; pane(T, 'l', -L0, 0, 0, ny, T.S.floor); pane(T, 'b', -L0, -L0, nx, 0, T.S.floor); T.seg('ex0', [-L0, 0, .02], [0, 0, .02], C.x, 1, 1, .05); T.seg('ey0', [0, -L0, .02], [0, 0, .02], C.y, 1, 1, .05);
      for (i = 1; i <= 4; i++) if (L0 >= i) { T.seg('mv' + i, [-i, -L0, 0], [-i, ny, 0], '#46557a', 1, .8, .014); T.seg('mh' + i, [-L0, -i, 0], [nx, -i, 0], '#46557a', 1, .8, .014); T.label('nx' + i, num(-i), -i, -.42, 0, p.ax, 'ax'); T.label('ny' + i, num(-i), -.42, -i, 0, p.ax, 'ax lf'); } for (i = 1; i <= nx; i++) T.seg('mw' + i, [i, -L0, 0], [i, 0, 0], '#46557a', 1, .8, .014); for (i = 1; i <= ny; i++) T.seg('mj' + i, [-L0, i, 0], [0, i, 0], '#46557a', 1, .8, .014); }
    if (p.tst > .01) field(T, [p.s1, p.s2, p.s3, p.s4], [1, p.a2, p.a3, p.a4], p.Am, p.Ab, p.tst, nx);
    if (p.pen > .01) { // a sketch by hand: both lines a little crooked, so they seem to meet in the wrong place
      [['pA', C.A, function (u) { return [3.3 * u, .75 + 6.0 * u - .5 * Math.sin(u * 3.1)]; }], ['pB', C.B, function (u) { return [7 * u, 6.35 - 6.3 * u - .22 * Math.sin(u * 3.1)]; }]].forEach(function (q) { for (i = 0; i < 24; i++) { var z0 = q[2](i / 24), z1 = q[2](Math.min(1, i / 24 + .046)), wb = .035 * Math.sin(i * 2.3); T.seg(q[0] + i, [z0[0] + wb, z0[1], .07], [z1[0] + .035 * Math.sin(i * 2.3 + 2.3), z1[1], .07], q[1], 1, p.pen * (i % 5 === 3 ? .55 : .9), .04 + .014 * Math.sin(i * 1.7)); } }); }
    if (p.ax > .01) {
      for (i = Math.ceil(ox); i <= ox + nx; i++) if (i || !ox) if (!(p.every > 1 && i % p.every)) T.label('ax' + i, num(i), X(i), Y(0) - .42, 0, p.ax, oy < 0 ? 'ax in' : 'ax');
      for (i = Math.ceil(oy); i <= oy + ny; i++) if (i || oy < 0 && ox < 0) if (i && !(p.every > 1 && i % p.every)) T.label('ay' + i, num(i), X(0) - .42, Y(i), 0, p.ax, ox < 0 ? 'ax in lf' : 'ax lf');
    }
    if (p.nm > .01) { T.label('nx', 'across, <i class="mi">x</i>', nx / 2, Y(0) - 1.08, 0, p.nm, 'an x'); T.label('ny', 'up, <i class="mi">y</i>', X(0), ny + .5, 0, p.nm, 'an y'); }
    if (p.fine > .01) { var n = Math.pow(2, Math.floor(p.fine)), ed = this.end(p.Am, p.Ab); for (i = 0; i <= ed * n + .01; i++) { var fx = i / n; disc(T, 'fi' + i, X(fx), Y(p.Am * fx + p.Ab), i % n ? .085 : .13, W, Math.min(1, p.fine) * (p.fineOp == null ? 1 : p.fineOp)); } }
    // two walkers on one place stand side by side
    var aw = (p.Aw || 0) * (p.Bw || 0), nr = aw > .01 && (p.Ax > .3 || p.Bx > .3) ? Math.abs(p.Ax - p.Bx) + Math.abs(p.Am * p.Ax + p.Ab - p.Bm * p.Bx - p.Bb) : 9; p.nudge = nr < 1.2 ? .66 * ease(1.2 - nr) : 0;
    if (p.lA > .01) walker(T, 'lA', X(p.lAx), Y(p.lAy), C.A, p.lA, p.lAw || 0, 1.3); if (p.lB > .01) walker(T, 'lB', X(p.lBx), Y(p.lBy), C.B, p.lB, p.lBw || 0, 1.3);
    if (p.lq > .01) { var hi = ease((T.S.el - 44) / 40); if (p.lA > .01) T.label('lqA', '?', X(p.lAx), Y(p.lAy) + 2 * hi, 2.05 * (1 - hi * .8), p.lq * p.lA, 'big A q'); if (p.lB > .01) T.label('lqB', '?', X(p.lBx), Y(p.lBy) + 2 * hi, 2.05 * (1 - hi * .8), p.lq * p.lB, 'big B q'); }
    this.walk('A', p, C.A); var bx = this.walk('B', p, C.B), by = p.Bm * bx + p.Bb;
    if (p.Gt > .01) { var ge = Math.min(p.Gx == null ? nx : p.Gx, this.end(p.Gm, p.Gb)), k; for (k = 0; k < ge * 2.5; k++) { var u0 = k / 2.5, u1 = Math.min(ge, u0 + .24); if (u1 > u0) T.seg('gh' + k, [X(u0), Y(p.Gm * u0 + p.Gb), .07], [X(u1), Y(p.Gm * u1 + p.Gb), .07], BAD, 1, p.Gt, .07); } }
    if (p.sum > .01) { // x and y as one bar that never changes length
      var gone = p.lift || 0; if (p.sumx != null && p.sumx >= 0) { bx = p.sumx; by = p.Bm * bx + p.Bb; }
      var sx = nx + .1, tot = p.tot || 7, sl = p.sum, cell = function (q) { return Math.floor(q) + .5; }; slab(T, 'sx', sx + gone * .75, 0, .62, Math.min(tot, bx), C.x, sl * (1 - .75 * gone)); slab(T, 'sy', sx, bx, .62, Math.max(0, tot - bx), C.y, sl);
      for (i = 1; i < tot; i++) T.seg('sk' + i, [sx - .31, i, .17], [sx + .31, i, .17], '#0E1320', 1, sl, .022);
      T.label('st', gone > .5 ? tot + ' − <i class="mi">x</i>' : 'total ' + tot, sx, tot + .42, 0, sl, 'tag good'); if (bx > .6) T.label('sa', gone > .5 ? '<i class="mi">x</i>' : num(Math.round(bx)), sx + gone * .75, cell(bx / 2), .2, sl * (1 - gone * .4), 'mid ink'); if (tot - bx > .6) T.label('sb', gone > .5 ? '<i class="mi">y</i>' : num(tot - Math.round(bx)), sx, cell((bx + tot) / 2), .2, sl, 'mid ink');
      T.seg('gx', [0, by, .07], [bx, by, .07], C.x, 1, sl, .06); T.seg('gy', [bx, 0, .07], [bx, by, .07], C.y, 1, sl, .06);
    }
    if (p.pt > .01) {
      var px = X(p.px), py = Y(p.py); if (p.leg > .01) { T.seg('px', [X(0), Y(0), .08], [px, Y(0), .08], C.x, 1, p.leg * p.pt, .085); T.seg('py', [px, Y(0), .08], [px, py, .08], C.y, 1, p.leg * p.pt, .085); }
      glow(T, 'pt', [px - .02, py], [px + .02, py], W, p.pt * .9, 1.3); disc(T, 'pt', px, py, .17, W, p.pt, .16); if (p.ptl !== 0) T.label('pt', p.pn || '(' + num(p.px) + ', ' + num(p.py) + ')', px, py, .1, p.pt, 'pt');
    }
    if (p.want > .01) { // how far this place is from the y that the equation wants: a white bracket with its size
      var wy = p.Am * p.px + p.Ab, wx = X(p.px) + .32, off = Math.round(Math.abs(wy - p.py) * 100) / 100; T.seg('wt', [wx, Y(p.py), .08], [wx, Y(wy), .08], W, 1, p.want, .05); T.seg('wt0', [wx, Y(p.py), .08], [wx - .2, Y(p.py), .08], W, 1, p.want, .05); T.seg('wt1', [wx, Y(wy), .08], [wx - .2, Y(wy), .08], W, 1, p.want, .05);
      disc(T, 'wt', X(p.px), Y(wy), .17, W, p.want, .16); T.label('wt', 'y should be ' + num(wy), X(p.px) + .35, Y(wy), 0, p.want, 'tag good rt'); if (off >= 2) T.label('wto', num(off) + ' too ' + (wy > p.py ? 'low' : 'high'), wx + .16, Y((wy + p.py) / 2), 0, p.want, 'st rt wh'); }
    if (p.g > .01 && p.gx != null) { if (T.S.el < 70) T.flag('g', X(p.gx), Y(p.gy), 0, BAD, p.g); disc(T, 'g', X(p.gx), Y(p.gy), .2, BAD, p.g, .1); T.label('g', p.gl || 'your guess', X(p.gx), Y(p.gy) - (T.S.el < 70 ? 0 : .5), T.S.el < 70 ? 2.05 : 0, p.g, 'fl'); }
    if (p.meet > .01) this.beam('m', p.mx, p.my, p.meet, p.ml, T.S.el < 70 ? aw : 0);
  };
  /* the place on both trails: a ring and a beam of white light */
  Q.beam = function (id, x, y, op, lab, busy) { // busy: walkers stand here, so the label goes below them
    var T = this.T; x -= this.ox; y -= this.oy; glow(T, 'b' + id, [x - .02, y], [x + .02, y], '#ffffff', op, 2.2); disc(T, 'b' + id, x, y, .2, '#ffffff', op, .16);
    var o = T._get('bm:' + id, function () { var g = new THREE.CylinderGeometry(.16, .16, 1, 20, 1, true); g.translate(0, .5, 0); var m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { op: { value: 1 } }, vertexShader: 'varying float h; void main(){ h = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying float h; uniform float op; void main(){ float a = (1.0 - h) * (1.0 - h) * .6 * op; gl_FragColor = vec4(vec3(a), a); }' })); m.renderOrder = 10; return m; });
    o.position.set(x, 0, -y); o.scale.set(1, 3.2 * op, 1); o.material.uniforms.op.value = T.S.el > 75 ? 0 : op;
    if (x > T.nx - 1.2) { T.label('m' + id, lab || '(' + num(x + this.ox) + ', ' + num(y + this.oy) + ')', x - .75, y + .85, .1, op, 'pt big ct'); return; }
    if (lab !== 0) T.label('m' + id, lab || '(' + num(x + this.ox) + ', ' + num(y + this.oy) + ')', x, y - (busy > .3 ? .62 : 0), .1, op, busy > .3 ? 'pt big ct' : 'pt big');
  };
  Q.light = function (id, a, b, col, op, w) { glow(this.T, id, a, b, col, op, w); };
  /* a lettered place to choose. hit: 1 it was right, -1 it was not */
  Q.spot = function (id, x, y, lab, op, hit) {
    var T = this.T, c = hit > 0 ? '#ffffff' : BAD; x -= this.ox; y -= this.oy; if (hit > 0) glow(T, 's' + id, [x - .02, y], [x + .02, y], '#ffffff', op, 1.8); disc(T, 's' + id, x, y, .2, c, op, .15);
    T.label('s' + id, lab, x + .5, y + .38, 0, op, hit > 0 ? 'tag good' : 'fl');
  };
  Trails.num = num; window.Trails = Trails;
})();
