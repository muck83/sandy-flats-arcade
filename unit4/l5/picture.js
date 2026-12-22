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
     lA, lAx, lAy, lB, ...        a walker with no directions yet, waiting anywhere on the floor })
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
    if (p.ax > .01) {
      for (i = Math.ceil(ox); i <= ox + nx; i++) if (i || !ox) if (!(p.every > 1 && i % p.every)) T.label('ax' + i, num(i), X(i), Y(0) - .42, 0, p.ax, oy < 0 ? 'ax in' : 'ax');
      for (i = Math.ceil(oy); i <= oy + ny; i++) if (i || oy < 0 && ox < 0) if (i && !(p.every > 1 && i % p.every)) T.label('ay' + i, num(i), X(0) - .42, Y(i), 0, p.ax, ox < 0 ? 'ax in lf' : 'ax lf');
    }
    if (p.nm > .01) { T.label('nx', 'across, <i class="mi">x</i>', nx / 2, Y(0) - 1.08, 0, p.nm, 'an x'); T.label('ny', 'up, <i class="mi">y</i>', X(0), ny + .5, 0, p.nm, 'an y'); }
    if (p.fine > .01) { var n = Math.pow(2, Math.floor(p.fine)), ed = this.end(p.Am, p.Ab); for (i = 0; i <= ed * n + .01; i++) { var fx = i / n; disc(T, 'fi' + i, X(fx), Y(p.Am * fx + p.Ab), i % n ? .085 : .13, W, Math.min(1, p.fine) * (p.fineOp == null ? 1 : p.fineOp)); } }
    // two walkers on one place stand side by side
    var aw = (p.Aw || 0) * (p.Bw || 0), nr = aw > .01 && (p.Ax > .3 || p.Bx > .3) ? Math.abs(p.Ax - p.Bx) + Math.abs(p.Am * p.Ax + p.Ab - p.Bm * p.Bx - p.Bb) : 9; p.nudge = nr < 1.2 ? .3 * ease(1.2 - nr) : 0;
    if (p.lA > .01) walker(T, 'lA', X(p.lAx), Y(p.lAy), C.A, p.lA, p.lAw || 0, 1.3); if (p.lB > .01) walker(T, 'lB', X(p.lBx), Y(p.lBy), C.B, p.lB, p.lBw || 0, 1.3);
    this.walk('A', p, C.A); var bx = this.walk('B', p, C.B), by = p.Bm * bx + p.Bb;
    if (p.Gt > .01) { var ge = Math.min(p.Gx == null ? nx : p.Gx, this.end(p.Gm, p.Gb)), k; for (k = 0; k < ge * 2.5; k++) { var u0 = k / 2.5, u1 = Math.min(ge, u0 + .24); if (u1 > u0) T.seg('gh' + k, [X(u0), Y(p.Gm * u0 + p.Gb), .07], [X(u1), Y(p.Gm * u1 + p.Gb), .07], BAD, 1, p.Gt, .07); } }
    if (p.sum > .01) { // x and y as one bar that never changes length
      var sx = nx + .1, tot = p.tot || 7, sl = p.sum, cell = function (q) { return Math.floor(q) + .5; }; slab(T, 'sx', sx, 0, .62, Math.min(tot, bx), C.x, sl); slab(T, 'sy', sx, bx, .62, Math.max(0, tot - bx), C.y, sl);
      for (i = 1; i < tot; i++) T.seg('sk' + i, [sx - .31, i, .17], [sx + .31, i, .17], '#0E1320', 1, sl, .022);
      T.label('st', 'total ' + tot, sx, tot + .42, 0, sl, 'tag good'); if (bx > .6) T.label('sa', num(Math.round(bx)), sx, cell(bx / 2), .2, sl, 'mid ink'); if (tot - bx > .6) T.label('sb', num(tot - Math.round(bx)), sx, cell((bx + tot) / 2), .2, sl, 'mid ink');
      T.seg('gx', [0, by, .07], [bx, by, .07], C.x, 1, sl, .06); T.seg('gy', [bx, 0, .07], [bx, by, .07], C.y, 1, sl, .06);
    }
    if (p.pt > .01) {
      var px = X(p.px), py = Y(p.py); if (p.leg > .01) { T.seg('px', [X(0), Y(0), .08], [px, Y(0), .08], C.x, 1, p.leg * p.pt, .085); T.seg('py', [px, Y(0), .08], [px, py, .08], C.y, 1, p.leg * p.pt, .085); }
      glow(T, 'pt', [px - .02, py], [px + .02, py], W, p.pt * .9, 1.3); disc(T, 'pt', px, py, .17, W, p.pt, .16); if (p.ptl !== 0) T.label('pt', p.pn || '(' + num(p.px) + ', ' + num(p.py) + ')', px, py, .1, p.pt, 'pt');
    }
    if (p.want > .01) { var wy = p.Am * p.px + p.Ab; for (i = 0; i < 12; i += 2) { var a0 = p.py + (wy - p.py) * i / 12, a1 = p.py + (wy - p.py) * (i + 1) / 12; T.seg('wt' + i, [X(p.px), Y(a0), .08], [X(p.px), Y(a1), .08], BAD, 1, p.want, .06); } disc(T, 'wt', X(p.px), Y(wy), .17, W, p.want, .16); T.label('wt', 'y should be ' + num(wy), X(p.px) + .35, Y(wy), 0, p.want, 'tag good rt'); }
    if (p.g > .01 && p.gx != null) { if (T.S.el < 70) T.flag('g', X(p.gx), Y(p.gy), 0, BAD, p.g); disc(T, 'g', X(p.gx), Y(p.gy), .2, BAD, p.g, .1); T.label('g', p.gl || 'your guess', X(p.gx), Y(p.gy) - (T.S.el < 70 ? 0 : .5), T.S.el < 70 ? 2.05 : 0, p.g, 'fl'); }
    if (p.meet > .01) this.beam('m', p.mx, p.my, p.meet, p.ml, T.S.el < 70 ? aw : 0);
  };
  /* the place on both trails: a ring and a beam of white light */
  Q.beam = function (id, x, y, op, lab, busy) { // busy: walkers stand here, so the label goes below them
    var T = this.T; x -= this.ox; y -= this.oy; glow(T, 'b' + id, [x - .02, y], [x + .02, y], '#ffffff', op, 2.2); disc(T, 'b' + id, x, y, .2, '#ffffff', op, .16);
    var o = T._get('bm:' + id, function () { var g = new THREE.CylinderGeometry(.16, .16, 1, 20, 1, true); g.translate(0, .5, 0); var m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { op: { value: 1 } }, vertexShader: 'varying float h; void main(){ h = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying float h; uniform float op; void main(){ float a = (1.0 - h) * (1.0 - h) * .6 * op; gl_FragColor = vec4(vec3(a), a); }' })); m.renderOrder = 10; return m; });
    o.position.set(x, 0, -y); o.scale.set(1, 3.2 * op, 1); o.material.uniforms.op.value = T.S.el > 75 ? 0 : op;
    if (x > T.nx - 1.2) { T.label('m' + id, lab || '(' + num(x + this.ox) + ', ' + num(y + this.oy) + ')', x - .75, y + .85, .1, op, 'pt big ct'); return; }
    if (lab !== 0) T.label('m' + id, lab || '(' + num(x + this.ox) + ', ' + num(y + this.oy) + ')', x + (busy > .3 ? .9 : 0), y - (busy > .3 ? .6 : 0), .1, op, busy > .3 ? 'pt big ct' : 'pt big');
  };
  Q.light = function (id, a, b, col, op, w) { glow(this.T, id, a, b, col, op, w); };
  /* a lettered place to choose. hit: 1 it was right, -1 it was not */
  Q.spot = function (id, x, y, lab, op, hit) {
    var T = this.T, c = hit > 0 ? '#ffffff' : BAD; x -= this.ox; y -= this.oy; if (hit > 0) glow(T, 's' + id, [x - .02, y], [x + .02, y], '#ffffff', op, 1.8); disc(T, 's' + id, x, y, .2, c, op, .15);
    T.label('s' + id, lab, x + .5, y + .38, 0, op, hit > 0 ? 'tag good' : 'fl');
  };
  Trails.num = num; window.Trails = Trails;
})();
