/* The hill: three glowing roads to one summit, for Lesson 11. The summit stands over the point (px, py) that makes both
   equations true. Each road is as long as its number of steps, with one lamp for each step, so a long road winds.
   Drawn on a Tide (nx: 2, ny: 2).   var H = Hill(T, { bright: 1 for the games });
   H.draw({ op             the hill · rise: 1 = a hill, 0 = pressed flat into a map
     cloud                 mist over the summit, 0 to 1 · peak: the light on the summit · name: its words, e.g. '(3, 4)'
     g, s, e: { n          steps (3 to 9, may be in between while a road changes) · go: how far the climber is, 0 to n
                op, dim    the road · sign: words under its board · walk: how solid the climber is · lab: 1 = numbers on the lamps
                out: how many lamps have gone out, counted from the top (a slip) }
     miss, my, ml          a road that leaves the hill for a wrong place: how far, and the words on its flag
       ... and a road may also have  at: where the climber stands, if not at go · col: the climber's colour · eq, eo: each lamp's
                line of working, and how solid it is · ok: the number of a lamp that has been tested, and is true (green)
                ls: where the lamps are, as parts of the road (0 to 1)
     mk                    Marcus, the climber on the wrong road
     more                  more lines on the map: [{ id, e: [a, b, c], col, ink, g }] · tags: [{ id, h, x, y, op, cls }] words on the map
     xn, yn                names of the axes
     px, py, nx, ny        where the summit is on the map · grid: the map's lines · A, B: the equations [a, b, c]
     ga, gb                how much of each line of light is drawn · boards: how solid the signs are })
   Everything is worked out from these numbers. H.road(k, n) → { at(t): [x, y, h], len } */
(function () {
  'use strict';
  var C = Tide.COL, R = 6.4, HT = 6.2, COL = { g: '#B9A0FF', s: '#2FE3C0', e: '#FF9E4A' }, INK = { g: '#6A46D6', s: '#007F6B', e: '#C25400' }, LANE = { g: -52, s: 0, e: 52 };
  function sm(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); } function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function hh(r, a) { var s = r / R; if (s >= 1) return 0; var c = Math.pow(1 - s, 1.5) * (1 + .5 * s), k = s * (1 - s) * (.3 * Math.sin(5 * a + .6) + .24 * Math.sin(9 * a + 2) + .13 * Math.sin(17 * a + 1)), q = s < .13 ? (.13 - s) * (.13 - s) / .13 * .55 : 0; return HT * Math.max(0, c - q + k * .55); }
  function Hill(T, o) { if (!(this instanceof Hill)) return new Hill(T, o); this.T = T; this.o = o || {}; this._r = {}; }
  Hill.R = R; Hill.HT = HT; Hill.COL = COL; Hill.INK = INK;
  Hill.CAM = { hill: { az: 0, el: 21, dist: 34.5, tx: 1, ty: 1, th: 2.2, sx: .19 }, top: { az: 0, el: 89, dist: 31, tx: 1, ty: 1, th: 0, sx: .2 } };
  /* look straight down at the middle of the map */
  Hill.over = function (px, py, nx, ny, u) { u = u || 1.28; return Object.assign({}, Hill.CAM.top, { tx: 1 + (nx / 2 - px) * u, ty: 1 + (ny / 2 - py) * u - .1, dist: Math.max(ny * u * 1.24, nx * u * 1.24) * 2.12 }); };
  var P = Hill.prototype;
  function over(T, k) { var o = T._pool['p:' + k]; if (o && !o._o) { o._o = 1; o.traverse(function (q) { if (q.material) q.material.transparent = true; }); } }   // the climbers are drawn after the roads
  P.h = function (x, y) { x -= 1; y -= 1; return hh(Math.sqrt(x * x + y * y), Math.atan2(x, -y)); };

  /* a road: from the camp in front of the hill, round to its own side, then up. Longer roads swing from side to side */
  P.road = function (k, n) {
    var key = k + n.toFixed(2); if (this._r[key]) return this._r[key]; if (Object.keys(this._r).length > 400) this._r = {};
    var N = 170, pts = [], len = [0], z = Math.max(0, (n - 3)) * .82, amp = Math.min(1, (n - 3) / 2.2) * 25 * Math.PI / 180, A = LANE[k] * Math.PI / 180, top = k === 's' ? .5 : .95, i, t, u;
    for (i = 0; i <= N; i++) { t = i / N; u = sm((t - .02) / .98); var r = t < .12 ? R * 1.13 - R * .1 * (t / .12) : R * 1.03 + (top - R * 1.03) * ((t - .12) / .88), w = Math.sin(Math.PI * z * (t - .12) / .88) * sm((t - .12) / .16) * sm((1 - t) / .3), near = Math.min(2.1, .42 * R / Math.max(.9, r)), a = A * sm(t / .17) * (1 + .5 * sm((t - .7) / .3)) + amp * w * near * (k === 'e' ? -1 : 1) + (n < 3.6 ? .1 * Math.sin(t * 5) * (k === 'g' ? -1 : 1) * sm(t / .2) : 0);
      var x = r * Math.sin(a), y = -r * Math.cos(a); pts.push([1 + x, 1 + y, hh(r, a)]); if (i) { var p = pts[i], q = pts[i - 1]; len.push(len[i - 1] + Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])); } }
    var L = len[N]; return this._r[key] = { pts: pts, len: L, at: function (t) { var d = cl(t) * L, a = 0, b = N; while (b - a > 1) { var m = (a + b) >> 1; if (len[m] <= d) a = m; else b = m; } var f = len[b] > len[a] ? (d - len[a]) / (len[b] - len[a]) : 0, p = pts[a], q = pts[b]; return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, p[2] + (q[2] - p[2]) * f]; }, len01: len.map(function (d) { return d / L; }) };
  };

  function hillMesh(bright) {
    var nr = 60, na = 140, pos = [], idx = [], i, j; for (i = 0; i <= nr; i++) for (j = 0; j <= na; j++) { var r = R * 1.0 * i / nr, a = j / na * 2 * Math.PI; pos.push(r * Math.sin(a), hh(r, a), r * Math.cos(a)); }
    for (i = 0; i < nr; i++) for (j = 0; j < na; j++) { var p = i * (na + 1) + j, q = p + na + 1; idx.push(p, q, q + 1, p, q + 1, p + 1); }
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    var m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, uniforms: { op: { value: 1 }, rise: { value: 1 }, day: { value: bright ? 1 : 0 }, lit: { value: 0 } },
      vertexShader: 'varying float h, e; varying vec3 n; void main(){ h = position.y; e = length(position.xz) / ' + R.toFixed(2) + '; n = normalize(normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'precision highp float; varying float h, e; varying vec3 n; uniform float op, rise, day, lit; void main(){ float s = h / ' + HT.toFixed(2) + ';' +
        'float l = clamp(dot(normalize(n), normalize(vec3(-.55, .55, .62))), 0.0, 1.0);' +
        'vec3 night = mix(vec3(.085, .125, .235), vec3(.30, .37, .56), smoothstep(0.0, 1.0, s)) * (.55 + .95 * l); night += vec3(.95, .88, .70) * lit * .30 * smoothstep(.62, 1.0, s);' +
        'vec3 sun = mix(vec3(.30, .62, .32), mix(vec3(.55, .76, .38), vec3(.99, .97, .90), smoothstep(.66, .86, s)), smoothstep(.05, .75, s)) * (.62 + .55 * l);' +
        'float q = h / .56, d = abs(q - floor(q + .5)) / max(fwidth(q), 1e-5), c = (1.0 - smoothstep(.4, 1.5, d)) * smoothstep(.05, .14, s);' +
        'vec3 k = mix(night + vec3(.10, .15, .25) * c, sun * (1.0 - .16 * c), day); k = mix(mix(vec3(.10, .145, .235), vec3(1.0, .992, .96), day), k, smoothstep(0.0, .5, rise));' +
        'float a = op * (1.0 - smoothstep(.93, 1.0, e)) * mix(1.0, smoothstep(0.0, .25, rise), 1.0); gl_FragColor = vec4(k, a); }' })); m.renderOrder = 1; return m;
  }
  function ribbon(N) {
    var g = new THREE.BufferGeometry(), idx = [], i; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((N + 1) * 6), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array((N + 1) * 4), 2));
    for (i = 0; i < N; i++) { var p = i * 2; idx.push(p, p + 1, p + 2, p + 1, p + 3, p + 2); } g.setIndex(idx);
    var m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -14, polygonOffsetUnits: -60, uniforms: { c: { value: new THREE.Color() }, op: { value: 1 }, go: { value: 0 }, fr: { value: 0 }, day: { value: 0 }, ink: { value: new THREE.Color() }, dash: { value: 1 }, base: { value: .3 } },
      vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'precision highp float; varying vec2 u; uniform vec3 c, ink; uniform float op, go, fr, day, dash, base; void main(){ float v = abs(u.y - .5) * 2.0, on = (1.0 - smoothstep(go - .004, go + .004, u.x)) * smoothstep(fr - .004, fr + .001, u.x);' +
        'float core = 1.0 - smoothstep(.30, .42, v), glow = pow(1.0 - v, 1.6); vec3 k = mix(c, vec3(1.0), core * .35); float lit = max(core, glow * .75), off = core * base;' +
        'float an = mix(off, lit, on); vec3 kn = mix(c * .75, k, on);' +
        'float bd = 1.0 - smoothstep(.62, .74, v), pave = 1.0 - smoothstep(.42, .54, v); vec3 kd = mix(ink * .55, mix(vec3(.97, .94, .84), c, on), pave);' +
        'gl_FragColor = vec4(mix(kn, kd, day), mix(an, bd, day) * op); }' })); m.frustumCulled = false; m.renderOrder = 3; return m;
  }
  P._ribbon = function (id, F, N, w, col, ink, op, go, base, key, rise, over, fr) {
    if (op <= .01) return; var o = this.T._get('hr:' + id, function () { return ribbon(N); }), u = o.material.uniforms, D = this.o.bright;
    if (o.key !== key + '|' + rise.toFixed(3)) { o.key = key + '|' + rise.toFixed(3); var a = o.geometry.attributes.position.array, q = o.geometry.attributes.uv.array, i, L = 0, S = [], prev;
      for (i = 0; i <= N; i++) { var p = F(i / N); S.push(p); } var T = [0]; for (i = 1; i <= N; i++) T.push(L += Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1], (S[i][2] - S[i - 1][2]) * rise));
      for (i = 0; i <= N; i++) { var p0 = S[Math.max(0, i - 1)], p1 = S[Math.min(N, i + 1)], dx = p1[0] - p0[0], dy = p1[1] - p0[1], dl = Math.hypot(dx, dy) || 1, sx = -dy / dl * w, sy = dx / dl * w; [1, -1].forEach(function (d, j) { var x = S[i][0] + sx * d, y = S[i][1] + sy * d, z = Math.max(this.h(x, y), S[i][2] > 0 ? 0 : 0) * rise + .07, m = (i * 2 + j) * 3; a[m] = x; a[m + 1] = z; a[m + 2] = -y; q[(i * 2 + j) * 2] = T[i] / L; q[(i * 2 + j) * 2 + 1] = j; }, this); }
      o.geometry.attributes.position.needsUpdate = o.geometry.attributes.uv.needsUpdate = true; }
    u.c.value.setStyle(col, THREE.LinearSRGBColorSpace); u.ink.value.setStyle(ink, THREE.LinearSRGBColorSpace); u.op.value = op; u.go.value = go; u.fr.value = fr || 0; u.day.value = D ? 1 : 0; u.base.value = base; o.material.depthTest = !over; o.renderOrder = over ? 4 : 3;
  };
  function lampMesh() { var g = new THREE.Group(), p = new THREE.Mesh(new THREE.CylinderGeometry(.03, .045, .5, 8), new THREE.MeshLambertMaterial({ color: '#8794B4', transparent: true })); p.position.y = .25; var b = new THREE.Mesh(new THREE.SphereGeometry(.14, 16, 12), new THREE.MeshBasicMaterial({ transparent: true })); b.position.y = .56; g.b = b; g.p = p; g.add(p, b); p.renderOrder = 5; b.renderOrder = 6; return g; }
  var puff; function cloudTex() { if (puff) return puff; var c = document.createElement('canvas'), x = c.getContext('2d'), g; c.width = c.height = 128; g = x.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(.45, 'rgba(255,255,255,.62)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return puff = new THREE.CanvasTexture(c); }
  var PUFF = [[-1.5, .1, 1.5, 2.6], [1.4, .0, 1.4, 2.7], [0, .35, 1.7, 3.1], [-.7, -.55, 1.9, 2.3], [.8, -.6, 1.9, 2.3], [-2.5, -.45, 1.0, 1.9], [2.5, -.5, 1.0, 1.9], [.1, 1.1, 1.0, 2.2]];

  P.draw = function (p) {
    var T = this.T, D = this.o.bright, self = this, op = p.op == null ? 1 : p.op, rise = p.rise == null ? 1 : p.rise, name = p.name || '', WH = D ? '#17324D' : '#ffffff', i;
    if (op > .01) { var m = T._get('hill', function () { return hillMesh(D); }); m.position.set(1, 0, -1); m.scale.y = Math.max(.001, rise); m.material.uniforms.op.value = op; m.material.uniforms.rise.value = rise; m.material.uniforms.lit.value = p.peak || 0; m.material.depthWrite = op > .5 && rise > .02; }
    /* the map under the hill, and the two lines of light that cross at the summit */
    var nx = p.nx || 8, ny = p.ny || 8, U = p.u || 1.28, px = p.px == null ? 3 : p.px, py = p.py == null ? 4 : p.py, X = function (x) { return 1 + (x - px) * U; }, Y = function (y) { return 1 + (y - py) * U; }, up = function (x, y) { return self.h(x, y) * rise + .06; };
    if (p.grid > .01) {
      var g = p.grid * op, ln = D ? '#B9CBDD' : '#40507A';
      if (D) { var sh = T._get('sheet', function () { var g = new THREE.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2); var m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#FFFDF5', transparent: true, depthWrite: false })); m.renderOrder = 0; return m; }); sh.position.set((X(0) + X(nx)) / 2 - .1, -.02, -(Y(0) + Y(ny)) / 2 + .1); sh.scale.set(X(nx) - X(0) + 2.2, 1, Y(ny) - Y(0) + 2.2); sh.material.opacity = g * .96; }
      for (i = 0; i <= nx; i++) T.seg('mv' + i, [X(i), Y(0), .02], [X(i), Y(ny), .02], i ? ln : C.y, 1, g, i ? .022 : .05); for (i = 0; i <= ny; i++) T.seg('mh' + i, [X(0), Y(i), .02], [X(nx), Y(i), .02], i ? ln : C.x, 1, g, i ? .022 : .05);
      if (p.nums !== 0) { for (i = 0; i <= nx; i += 2) T.label('mx' + i, String(i), X(i), Y(0) - .5, 0, g * (1 - rise), 'ax'); for (i = 2; i <= ny; i += 2) T.label('my' + i, String(i), X(0) - .3, Y(i), 0, g * (1 - rise), 'ax lf'); T.label('mxn', p.xn || 'x', X(nx) + (p.xn ? 1.45 : .5), Y(0), 0, g * (1 - rise), 'an x'); T.label('myn', p.yn || 'y', p.yn ? X(0) + 1.3 : X(0), Y(ny) + (p.yn ? .75 : .5), 0, g * (1 - rise), 'an y'); }
    }
    if (p.sh > .01) T.strip('sh', X(Math.floor(px)), X(Math.floor(px) + 1), .03, .03, Y(Math.floor(py) + .5), U, '#FF6B4A', p.sh * op * .45);
    [['A', p.ga, C.A, '#075985', p.A], ['B', p.gb, C.B, '#256B14', p.B]].concat((p.more || []).map(function (q) { return [q.id, q.g * op, q.col, q.ink || q.col, q.e]; })).forEach(function (q) {
      var E = q[4]; if (!E || !(q[1] > .005)) return; var a, b, f = function (x) { return (E[2] - E[0] * x) / E[1]; }, gx = function (y) { return (E[2] - E[1] * y) / E[0]; }, c = [];
      if (E[1]) [0, nx].forEach(function (x) { var y = f(x); if (y >= -.001 && y <= ny + .001) c.push([x, y]); }); if (E[0]) [0, ny].forEach(function (y) { var x = gx(y); if (x > .001 && x < nx - .001) c.push([x, y]); }); c.sort(function (u, v) { return u[0] - v[0]; }); if (c.length < 2) return; a = c[0]; b = c[c.length - 1];
      self._ribbon('ln' + q[0], function (t) { var x = X(a[0] + (b[0] - a[0]) * t), y = Y(a[1] + (b[1] - a[1]) * t); return [x, y, self.h(x, y)]; }, 150, .3, q[2], q[3], op, q[1], 0, 'l' + a + b + px + py + U, rise);
    });
    (p.tags || []).forEach(function (q) { T.label('tg' + q.id, q.h, X(q.x), Y(q.y), up(q.x, q.y), op * q.op, 'lnm ' + (q.cls || '')); });
    /* the roads */
    ['g', 's', 'e'].forEach(function (k) {
      var r = p[k]; if (!r || !(r.op > .01)) return; var o = r.op * op * sm(rise), n = r.n, W = self.road(k, n), N = Math.round(n), go = (r.go || 0) / n, dim = r.dim == null ? 1 : r.dim, j;
      self._ribbon('rd' + k, function (t) { return W.at(t); }, 260, D ? .3 : .36, COL[k], INK[k], o * dim, go, .5, 'r' + n.toFixed(2), rise, 1, (r.from || 0) / n);
      for (j = 1; j <= N; j++) { if (j === N && r.walk > .5 && go > .98 && !(r.eo > .01)) continue; var js = r.ls ? r.ls[j - 1] * n : j, a = W.at(j === N ? .955 : js / n), good = r.ok === j, lit = go * n >= js - .02 && js > (r.from || 0) - .02 && !(r.out && j > N - r.out), l = T._get('lm' + k + j, lampMesh); l.position.set(a[0], a[2] * rise + .03, -a[1]); l.scale.setScalar(D ? 1.15 : 1); l.p.material.opacity = o * dim; l.b.material.opacity = o * dim * (lit ? 1 : .6); l.b.material.color.set(good ? '#8DE070' : lit ? (D ? COL[k] : '#FFF6D8') : D ? '#ffffff' : '#56648A'); l.b.scale.setScalar(good ? 1.9 : lit ? 1.35 : .9);
        if (r.eo > .01 && r.eq && r.eq[j - 1]) T.label('le' + k + j, r.eq[j - 1], a[0], a[1], a[2] * rise + (k === 'e' && js / n < .3 ? .85 : .6), op * r.eo * (r.ok && !good ? .5 : lit ? 1 : 0), 'leq ' + (k === 'e' ? 'rt' : 'lf') + ' r' + k + (good ? ' ok' : ''));
        if (r.lab > .01 && !(r.walk > .5 && Math.abs(go * n - j) < .3)) T.label('ln' + k + j, String(j), a[0], a[1], a[2] * rise + .98, o * r.lab * (lit ? 1 : .55), 'stp r' + k); }
      if (r.walk > .01) { var ga = r.at == null ? go : r.at / n, w = W.at(cl(ga) * .985), st = Math.abs(Math.sin((r.at == null ? r.go || 0 : r.at) * 9)) * .12 * (ga > 0 && ga < 1 ? 1 : 0); T.peg(r.col ? k + r.col : k, w[0] + (k === 'g' ? -.95 : k === 'e' ? .95 : 0) * (1 - sm(ga / .08)), w[1] - .12, w[2] * rise + .05 + st, r.col || COL[k], o * r.walk * 1.15); over(T, r.col ? k + r.col : k); }
      if (p.boards > .01) { var fx = k === 'g' ? -(p.bw || 5.3) : k === 'e' ? (p.bw || 5.1) : 0; T.label('bd' + k, (r.html || ''), 1 + fx, k === 's' ? -7.7 : -6.1, 0, op * p.boards * r.op * (r.bdim == null ? 1 : r.bdim) * sm(rise * 2 - 1), 'brd r' + k); }
    });
    if (p.link && p.link.t > .005) { // changing roads: a path across the hill from one road to another
      var K = p.link, q1 = self.road(K.a, p[K.a].n).at(K.f / p[K.a].n), q2 = self.road(K.b, p[K.b].n).at(K.g / p[K.b].n), PL = function (q) { return [Math.hypot(q[0] - 1, q[1] - 1), Math.atan2(q[0] - 1, 1 - q[1])]; }, l1 = PL(q1), l2 = PL(q2), PA = function (t) { var r = l1[0] + (l2[0] - l1[0]) * t, a = l1[1] + (l2[1] - l1[1]) * t, x = 1 + r * Math.sin(a), y = 1 - r * Math.cos(a); return [x, y, self.h(x, y)]; };
      self._ribbon('lk', PA, 80, D ? .22 : .24, '#ffffff', '#17324D', op, K.t, .1, 'lk' + K.a + K.b + K.f + K.g + p[K.a].n.toFixed(2) + p[K.b].n.toFixed(2), rise, 1); if (K.w > .01) { var w1 = PA(cl(K.t)); T.peg('lkp', w1[0], w1[1] - .12, w1[2] * rise + .06, COL[K.a], op * K.w * 1.15); over(T, 'lkp'); }
    }
    if (p.miss > .01) { // a slip: the road bends off the hill and stops at the wrong place
      var q0 = self.road('e', p.e ? p.e.n : 4), s0 = q0.at(.5), en = p.near ? [7, -2.2] : [7.7, .2], PM = function (t) { var x = s0[0] + (en[0] - s0[0]) * t, y = s0[1] + (en[1] - s0[1]) * t - Math.sin(t * Math.PI) * 1.1; return [x, y, self.h(x, y)]; }; self._ribbon('ms', PM, 100, .3, '#FF6B4A', '#8A1F08', op, p.miss, 0, 'ms' + (p.e ? p.e.n : 0) + (p.near ? 1 : 0), rise);
      if (p.mk > .01) { var wm = PM(cl(p.miss)); T.peg('mk', wm[0] - .55 * sm(p.miss * 8 - 7), wm[1] - .25, wm[2] * rise + .06 + Math.abs(Math.sin(p.miss * 26)) * .12 * (p.miss < .98 ? 1 : 0), '#FF6B4A', op * p.mk * 1.15); over(T, 'mk'); }
      if (p.miss > .95) { T.flag('ms', en[0], en[1], .05, '#FF6B4A', op * (p.mf || 0)); if (p.ml) T.label('msl', p.ml, en[0] - .1, en[1], 2.5, op * (p.mf || 0), 'fl'); }
    }
    /* mist, and the light on the summit */
    var c = p.cloud || 0; if (c > .01) PUFF.forEach(function (f, i) { var s = T._get('cl' + i, function () { var k = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex(), transparent: true, depthWrite: false, depthTest: false, color: D ? '#ffffff' : '#AEBCE0' })); k.renderOrder = 10; return k; }), far = 1 + (1 - c) * 1.5; s.position.set(1 + f[0] * far, HT * rise + f[1] * far + .1, -1 + 1.2); s.scale.set(f[3] * 1.15, f[2] * 1.25, 1); s.material.opacity = Math.min(1, c * 1.1) * op * .95; });
    if (p.peak > .01) { var y0 = HT * .97 * rise; T.seg('bm', [1, 1, y0], [1, 1, y0 + 1.5 * rise + .05], D ? '#FFC21F' : '#ffffff', 1, p.peak * op * (.35 + .4 * rise), .05); disc(T, 'hub', 1, 1, y0 + .28, .2, WH, p.peak * op); disc(T, 'halo', 1, 1, y0 + .28, .55, D ? '#FFE066' : '#ffffff', p.peak * op * .25); if (name) T.label('top', name, 1 + (rise > .5 ? 0 : (name.length > 9 ? 2.6 : 1.5)), 1, y0 + (rise > .5 ? 2.05 : .3), p.peak * op * (p.nop == null ? 1 : p.nop), rise > .5 ? 'smt' : 'smt off'); }
  };
  function disc(T, id, x, y, h, r, col, op) { var o = T._get('dc' + id, function () { var m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false })); m.renderOrder = 9; return m; }); o.position.set(x, h, -y); o.scale.setScalar(r); o.material.color.set(col); o.material.opacity = op; }
  Hill.board = function (k, n, extra) { return '<span class="ib">' + (window.Cameo ? Cameo.icon(k, 40) : '') + '</span><b>' + { g: 'Graph', s: 'Substitution', e: 'Elimination' }[k] + '</b>' + (n ? '<em>' + n + '</em>' : '') + (extra || ''); };
  window.Hill = Hill;
})();
