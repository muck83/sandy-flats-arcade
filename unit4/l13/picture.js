/* Radar: the Lesson 13 picture. A radar screen on a desk, seen from the side or straight down, where it is a flat graph:
   the radar stands at (0, 0), x is km east, y is km north. Drones fly over it and leave pings. Two pings fix one straight path.
   var P = Radar(T);   T is a Tide with a floor of T.nx by T.ny squares; at zoom 0 a square is 1 km
   P.draw({ z, cx, cy       zoom (a square is 10^z km), and where (0, 0) sits as a part of the screen's width and height
     ax, nm, sw, dish       numbers on the rim, their names, the sweeping line (0: pings hold still), the radar itself
     a1x, a1y, a2x, a2y     Blue's two pings; b1x ... b2y Green's. a1, a2, b1, b2: how solid. la, lb: their labels
     Am, Ab, Bm, Bb         slope and start of each path. Al, Bl: how solid. Ag, Bg: 0 to 1, the path grows out of its pings
     Cm, Cl                 a wrong path with slope Cm, always through Blue's first ping (Cw = 1: Green's; Cu = 1: through (0, Cb))
     same                   both paths are one: Green is drawn as dashes on Blue
     fan                    0 to 1: many straight paths through Blue's first ping
     cur, amp               curved paths through both of Blue's pings
     so, sg, px, py, sdx, sdy, sB   the step: how solid, 0 to 2 (first across, then up), its corner, its size; sB = 1 Green's
     rep                    more of the same step along the path: how many, from the corner on (minus: backwards)
     bk                     1: the step is walked backwards, so it says 'back' and 'down', with arrows
     tri, trn               the step shared into stairs of 1 across: how solid, and how many of them
     bo, bg                 the upside-down step from Blue's first ping, in orange: how solid, 0 to 2 (across, then up)
     ms                     how far the wrong path is from Blue's second ping
     tk, min                a numbered mark on each path for every minute, up to min
     st, sty                a ring on the line x = 0, at height sty
     gp, gn                 bars between the paths at 0, 3, 6 ... gn km, each with its number
     spot, sl               the crossing: a white point, and its label (sl 0: none). lt: numbers for Green's labels while its pings move
     dA, dAx, dAy, dB ...   the drones: how solid, and where
     q, qx, qy              a marker the student is placing
     lum, t                 1 = the brighter screen of the game; seconds })
   P.at(x, y) → place on the floor · P.back · P.cross() · P.fit([[x, y], ...]) → { z, cx, cy } that holds the points and the radar */
(function () {
  'use strict';
  var C = Tide.COL, BAD = '#FF8A5C', RED = '#FF5A5A', TAU = Math.PI * 2, OM = 1.15;
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = cl(t, 0, 1); return t * t * (3 - 2 * t); }
  function num(v, d) { var k = Math.pow(10, d == null ? 2 : d), s = String(Math.round(Math.abs(v) * k) / k); return (v < -.5 / k ? '−' : '') + s; }
  function pt(x, y) { return '(' + num(x) + ',\u2009' + num(y) + ')'; }
  function col(c) { var k = new THREE.Color(); k.setStyle(c, THREE.LinearSRGBColorSpace); return new THREE.Vector3(k.r, k.g, k.b); }

  var FRAG = 'precision highp float; varying vec2 q; uniform vec2 O, N; uniform float u, op, t, la, lb, ga, gb, lc, same, lum, sw; uniform vec4 L; uniform vec2 LC, ma, mb; uniform vec3 cA, cB, cC;' +
    'float gl(float s, vec2 p){ vec2 a = p / s, d = abs(a - floor(a + .5)) / max(fwidth(a), vec2(1e-6)); return 1.0 - smoothstep(.45, 1.35, min(d.x, d.y)); }' +
    'float ln(float d, float w){ float f = max(fwidth(d), 1e-5); return 1.0 - smoothstep(w - f, w + f, abs(d)); }' +
    'float seen(vec2 p, vec2 m, float g){ return 1.0 - smoothstep(g * 16.0 - .35, g * 16.0, length(p - m) / u); }' +
    'void main(){ vec2 p = O + q * u, c0 = -O / u; float r = length(q - c0), th = atan(q.y - c0.y, q.x - c0.x);' +
    'vec3 c = mix(mix(vec3(.012,.085,.105), vec3(.02,.13,.15), q.y / N.y), mix(vec3(.02,.27,.33), vec3(.05,.38,.42), q.y / N.y), lum); vec3 mint = mix(vec3(.30,.85,.74), vec3(.62,1.0,.90), lum);' +
    'float g = 0.0, s = 1.0; for (int i = 0; i < 4; i++) { g = max(g, gl(s, p) * smoothstep(.16, .7, s / u) * (.42 + .24 * smoothstep(3.0, 9.0, s / u))); s *= 10.0; } c = mix(c, mint * .66, g * .8);' +
    'float rr = r / 2.0, rg = abs(rr - floor(rr + .5)) * 2.0; c = mix(c, mint * .7, ln(rg, .012) * .30);' +
    'float dl = mod(th + t * ' + OM.toFixed(2) + ', 6.2831853); c += mint * sw * (exp(-dl * 2.6) * .20 + ln(dl * r, .03) * .55 * step(dl, 1.0)) * smoothstep(.0, .5, r);' +
    'c = mix(c, vec3(1.0,.79,.30), ln(p.y / u, .028) * .9); c = mix(c, vec3(1.0,.50,.66), ln(p.x / u, .028) * .9);' +
    'float kA = sqrt(1.0 + L.x * L.x), kB = sqrt(1.0 + L.z * L.z), dA = (L.x * p.x + L.y - p.y) / u / kA, dB = (L.z * p.x + L.w - p.y) / u / kB, dC = (LC.x * p.x + LC.y - p.y) / u / sqrt(1.0 + LC.x * LC.x);' +
    'float ds = step(.5, fract((p.x + p.y * L.z) / u / kB * .95)), oA = la * seen(p, ma, ga), oB = lb * seen(p, mb, gb), dc = step(.42, fract((p.x + p.y * LC.x) / u / sqrt(1.0 + LC.x * LC.x) * 1.9));' +
    'float mA = mix(1.0, 1.0 - ds * lb, same), mB = mix(1.0, ds, same);' +
    'c += cA * exp(-dA * dA * 26.0) * .30 * oA + cB * exp(-dB * dB * 26.0) * .30 * oB * mix(1.0, .4, same);' +
    'c = mix(c, cC, ln(dC, .05) * dc * lc); c = mix(c, mix(cA, vec3(1.0), .18), ln(dA, .055) * oA * mA); c = mix(c, mix(cB, vec3(1.0), .18), ln(dB, .055) * oB * mB);' +
    'float ed = min(min(q.x, N.x - q.x), min(q.y, N.y - q.y)); c = mix(mint * .8, c, smoothstep(.02, .05, ed)); gl_FragColor = vec4(c, op); }';

  function lam(c) { return new THREE.MeshLambertMaterial({ color: c }); }
  function makeDesk(nx, ny) { // the case around the screen
    var w = .78, r = .7, s = new THREE.Shape(), x0 = -w, y0 = -w, x1 = nx + w, y1 = ny + w; s.moveTo(x0 + r, y0); s.lineTo(x1 - r, y0); s.quadraticCurveTo(x1, y0, x1, y0 + r); s.lineTo(x1, y1 - r); s.quadraticCurveTo(x1, y1, x1 - r, y1); s.lineTo(x0 + r, y1); s.quadraticCurveTo(x0, y1, x0, y1 - r); s.lineTo(x0, y0 + r); s.quadraticCurveTo(x0, y0, x0 + r, y0);
    var g = new THREE.ExtrudeGeometry(s, { depth: .5, bevelEnabled: true, bevelSize: .1, bevelThickness: .1, bevelSegments: 3, curveSegments: 8 }); g.rotateX(-Math.PI / 2); g.translate(0, -.64, 0); var m = new THREE.Mesh(g, lam('#2A3B58')); m.renderOrder = -1; return m;
  }
  function makeDish() {
    var g = new THREE.Group(), w = lam('#F4F1E8'), d = lam('#22304A'); function add(geo, m, y) { var k = new THREE.Mesh(geo, m); k.position.y = y; g.add(k); return k; }
    add(new THREE.CylinderGeometry(.3, .36, .1, 24), d, .05); add(new THREE.CylinderGeometry(.09, .15, .5, 16), w, .35); g.top = new THREE.Group(); g.top.position.y = .7; g.add(g.top);
    var b = new THREE.Mesh(new THREE.SphereGeometry(.36, 24, 12, 0, TAU, 0, 1.15), new THREE.MeshLambertMaterial({ color: '#F4F1E8', side: THREE.DoubleSide })); b.rotation.z = Math.PI / 2 + .35; b.position.x = .3; g.top.add(b); var n = new THREE.Mesh(new THREE.SphereGeometry(.07, 12, 10), new THREE.MeshBasicMaterial({ color: '#FF6B4A' })); n.position.set(.22, .08, 0); g.top.add(n); g.traverse(function (k) { k.renderOrder = 7; }); return g;
  }
  function makeDrone(c) { // a small delivery drone with a face, four rotors and a parcel
    var g = new THREE.Group(), m = lam(c), k = lam('#22304A'), wh = lam('#ffffff'), bk = new THREE.MeshBasicMaterial({ color: '#131722' }); g.r = [];
    function add(geo, mat, x, y, z) { var o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); g.add(o); return o; }
    add(new THREE.SphereGeometry(.3, 24, 16), m, 0, .42, 0).scale.set(1.15, .62, 1); add(new THREE.CylinderGeometry(.31, .31, .05, 24), wh, 0, .36, 0).scale.set(1.12, 1, 1);
    [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(function (d) { var a = add(new THREE.CylinderGeometry(.035, .035, .62, 8), k, d[0] * .36, .47, d[1] * .27); a.rotation.set(d[1] * .9, 0, -d[0] * 1.15); add(new THREE.CylinderGeometry(.05, .05, .14, 10), k, d[0] * .58, .56, d[1] * .42);
      var o = add(new THREE.CylinderGeometry(.27, .27, .012, 24), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .34 }), d[0] * .58, .65, d[1] * .42), b = new THREE.Mesh(new THREE.BoxGeometry(.52, .02, .05), wh); b.position.set(d[0] * .58, .665, d[1] * .42); g.add(b); g.r.push(b); });
    [-1, 1].forEach(function (d) { add(new THREE.SphereGeometry(.085, 14, 12), wh, d * .12, .47, .25); add(new THREE.SphereGeometry(.042, 12, 10), bk, d * .12, .475, .325); });
    var p = g.parcel = new THREE.Group(), box = new THREE.Mesh(new THREE.BoxGeometry(.4, .32, .36), lam('#D79A57')), t1 = new THREE.Mesh(new THREE.BoxGeometry(.08, .33, .37), lam('#FF6B4A')), t2 = new THREE.Mesh(new THREE.BoxGeometry(.41, .33, .08), lam('#FF6B4A')); p.add(box, t1, t2); p.position.y = .04; g.add(p);
    g.traverse(function (q) { q.renderOrder = 9; }); return g;
  }

  function Radar(T) { if (!(this instanceof Radar)) return new Radar(T); this.T = T; this.u = 1; this.x0 = 0; this.y0 = 0; this.p = {}; }
  var Q = Radar.prototype;
  Q.at = function (x, y) { return [(x - this.x0) / this.u, (y - this.y0) / this.u]; };
  Q.back = function (x, y) { return [x * this.u + this.x0, y * this.u + this.y0]; };
  Q.on = function (x, y, m) { var a = this.at(x, y); m = m || 0; return a[0] >= -m && a[0] <= this.T.nx + m && a[1] >= -m && a[1] <= this.T.ny + m; };
  Q.cross = function (p) { p = p || this.p; if (Math.abs(p.Am - p.Bm) < 1e-7) return Math.abs(p.Ab - p.Bb) < 1e-4 ? 'all' : 'none'; var x = (p.Bb - p.Ab) / (p.Am - p.Bm); return [x, p.Am * x + p.Ab]; };
  Q.fit = function (pts) {
    var nx = this.T.nx, ny = this.T.ny, X = [0], Y = [0]; pts.forEach(function (p) { X.push(p[0]); Y.push(p[1]); }); var x0 = Math.min.apply(0, X), x1 = Math.max.apply(0, X), y0 = Math.min.apply(0, Y), y1 = Math.max.apply(0, Y), u = Math.max(1, (x1 - x0) / (nx - 2.4), (y1 - y0) / (ny - 2.2));
    [1, 2, 10, 20].forEach(function (s) { if (s / u > .74 && s / u < .9) u = s / .74; }); var W = nx * u, H = ny * u; return { z: Math.log(u) / Math.LN10, cx: cl(((W - (x1 - x0)) / 2 - x0) / W, 0, 1), cy: cl(((H - (y1 - y0)) / 2 - y0) / H, 0, 1) };
  };
  /* the ends of a straight line through a floor place, in one direction and the other */
  Q.through = function (a, dx, dy) {
    var nx = this.T.nx, ny = this.T.ny; return [-1, 1].map(function (s) { var k = 99; if (dx) k = Math.min(k, ((s * dx > 0 ? nx : 0) - a[0]) / (s * dx)); if (dy) k = Math.min(k, ((s * dy > 0 ? ny : 0) - a[1]) / (s * dy)); return [a[0] + s * dx * k, a[1] + s * dy * k]; });
  };
  function since(o, a, t) { var th = Math.atan2(a[1] - o[1], a[0] - o[0]); return (((th + t * OM) % TAU) + TAU) % TAU; } // how far the sweep has turned since it passed a

  Q.ping = function (id, x, y, c, op, t, big) {
    if (op <= .01 || !this.on(x, y, .1)) return; var T = this.T, a = this.at(x, y), s = this.p.sw || 0, d = since(this.at(0, 0), a, t), hot = s * Math.exp(-d * .9) + (1 - s) * .4, k = big || 1;
    var o = T._get('pg:' + id, function () { var g = new THREE.Group(), disc = new THREE.CircleGeometry(1, 32), ring = new THREE.RingGeometry(.86, 1, 40); disc.rotateX(-Math.PI / 2); ring.rotateX(-Math.PI / 2); function m(geo) { var q = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false })); q.renderOrder = 6; g.add(q); return q; } g.h = m(disc); g.w = m(ring); g.d = m(disc); g.i = m(disc); return g; });
    o.position.set(a[0], .03, -a[1]); [o.h, o.w, o.d].forEach(function (q) { q.material.color.set(c); }); o.i.material.color.set('#ffffff');
    o.h.scale.setScalar(k * (.36 + .16 * hot)); o.h.material.opacity = op * (.24 + .26 * hot); o.d.scale.setScalar(k * .19); o.d.material.opacity = op; o.i.scale.setScalar(k * .09); o.i.material.opacity = op * (.55 + .45 * hot); o.d.position.y = .01; o.i.position.y = .02;
    o.w.scale.setScalar(k * (.2 + d * .42)); o.w.material.opacity = op * cl(1 - d / 2.4, 0, 1) * .8 * s;
  };
  Q.drone = function (id, c, x, y, op, t, s) { // the game sets T.joy (a loop), T.sad (it droops) and T.hat
    if (op <= .01 || !this.on(x, y, .2)) return; var T = this.T, a = this.at(x, y), el = T.S.el; op *= cl((Math.min(a[0], a[1], T.nx - a[0], T.ny - a[1]) + .2) / .5, 0, 1); if (op <= .01) return; var o = T._get('dr:' + id, function () { return makeDrone(c); }), j = T.joy ? (T.now - T.joy) / 1000 : 9, spin = j >= 0 && j < 1.1 ? ease(j / 1.1) * TAU : 0, fall = T.sad ? ease((T.now - T.sad) / 600) : 0, h = (.34 + .62 * cl((82 - el) / 26, 0, 1)) * (1 - fall * .8) + Math.sin(t * 2.6 + a[0]) * .05; s = (s || 1) * op;
    o.position.set(a[0], h, -a[1]); o.rotation.set(-cl((el - 40) / 50, 0, 1) * .95, -.2 + spin, Math.sin(t * 2.1 + a[1]) * .06 + fall * .7); o.scale.setScalar(s); o.r.forEach(function (b, i) { b.rotation.y = t * 24 * (i % 2 ? 1 : -1) + i; });
    if (h > .5) T.seg('dl' + id, [a[0], a[1], .04], [a[0], a[1], h], c, 1, op * .6, .022);
    if (id === 'A' && (T.hat || '') !== (o.hat || '')) { if (o.hg) o.remove(o.hg); o.hat = T.hat; o.hg = T.hat ? Tide.makeHat(T.hat) : null; if (o.hg) { o.hg.position.set(0, T.hat === 'shades' ? -.28 : .02, T.hat === 'shades' ? .06 : 0); o.hg.traverse(function (q) { q.renderOrder = 10; }); o.add(o.hg); } }
  };

  function off0(y, ax) { return Math.abs(y - ax) < .3 ? ax + .34 : y; } // keep words off the gold line
  Q.draw = function (p) {
    var T = this.T, nx = T.nx, ny = T.ny, u = this.u = Math.pow(10, p.z || 0), x0 = this.x0 = -(p.cx == null ? .2 : p.cx) * nx * u, y0 = this.y0 = -(p.cy == null ? .25 : p.cy) * ny * u, me = this, t = p.t || 0, i, k, on = p.scr == null ? 1 : p.scr; this.p = p;
    var A1 = [p.a1x, p.a1y], A2 = [p.a2x, p.a2y], B1 = [p.b1x, p.b1y], B2 = [p.b2x, p.b2y], C1 = p.Cw ? B1 : A1, Cb = p.Cu ? p.Cb : C1[1] - (p.Cm || 0) * C1[0];
    if (on > .01) {
      if (on > .6) T._get('desk', function () { return makeDesk(nx, ny); });
      var o = T._get('scr', function () { var g = new THREE.PlaneGeometry(nx, ny); g.rotateX(-Math.PI / 2); g.translate(nx / 2, 0, -ny / 2); var U = {}; ['u', 'op', 't', 'la', 'lb', 'ga', 'gb', 'lc', 'same', 'lum', 'sw'].forEach(function (k) { U[k] = { value: 0 }; }); U.O = { value: new THREE.Vector2() }; U.N = { value: new THREE.Vector2(nx, ny) }; U.LC = { value: new THREE.Vector2() }; U.ma = { value: new THREE.Vector2() }; U.mb = { value: new THREE.Vector2() }; U.L = { value: new THREE.Vector4() }; U.cA = { value: col(C.A) }; U.cB = { value: col(C.B) }; U.cC = { value: col(BAD) };
        var m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, uniforms: U, vertexShader: 'varying vec2 q; void main(){ q = vec2(position.x, -position.z); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: FRAG })); m.renderOrder = 0; return m; }), U = o.material.uniforms;
      U.O.value.set(x0, y0); U.u.value = u; U.op.value = on; U.t.value = t % (TAU / OM * 100); U.la.value = p.Al || 0; U.lb.value = p.Bl || 0; U.lc.value = p.Cl || 0; U.ga.value = p.Ag == null ? 1.4 : p.Ag * 1.4; U.gb.value = p.Bg == null ? 1.4 : p.Bg * 1.4; U.same.value = p.same || 0; U.lum.value = p.lum || 0; U.sw.value = p.sw || 0;
      U.L.value.set(p.Am || 0, p.Ab || 0, p.Bm || 0, p.Bb || 0); U.LC.value.set(p.Cm || 0, Cb || 0); U.ma.value.set((A1[0] + A2[0]) / 2 || 0, (A1[1] + A2[1]) / 2 || 0); U.mb.value.set((B1[0] + B2[0]) / 2 || 0, (B1[1] + B2[1]) / 2 || 0);
      if (p.dish > .01 && this.on(0, 0, .1)) { var z0 = this.at(0, 0), ds = T._get('dish', makeDish); ds.position.set(z0[0], .02, -z0[1]); ds.rotation.x = -cl((T.S.el - 50) / 40, 0, 1) * .9; var nr = [[A1, p.a1], [A2, p.a2], [B1, p.b1], [B2, p.b2]].some(function (q) { var w = q[1] > .5 && me.at(q[0][0], q[0][1]); return w && Math.abs(w[0] - z0[0]) < 1.1 && Math.abs(w[1] - z0[1] - .2) < 1; }); ds.scale.setScalar((nr ? .6 : .95) * p.dish * Math.pow(u, -.3) + .001); ds.top.rotation.y = -t * OM; }
    }
    if (p.ax > .01) {
      var S = [100, 20, 10, 2, 1], seen = {};
      S.forEach(function (s) { var w = ease((s / u - .7) / .1) * p.ax; if (w < .02) return;
        for (i = Math.ceil(x0 / s - 1e-6); i * s <= x0 + nx * u + 1e-6; i++) { k = i * s; if (seen['x' + k] == null) { seen['x' + k] = 1; T.label('ax' + k, num(k), me.at(k, 0)[0], -.42, 0, w, 'ax'); } }
        for (i = Math.ceil(y0 / s - 1e-6); i * s <= y0 + ny * u + 1e-6; i++) { k = i * s; if (seen['y' + k] == null) { seen['y' + k] = 1; T.label('ay' + k, num(k), -.42, me.at(0, k)[1], 0, w, 'ax'); } } });
    }
    if (p.nm > .01) { T.label('nx', 'km east, <i class="mi">x</i>', nx / 2, -1.12, 0, p.nm, 'an x'); T.label('ny', 'km north, <i class="mi">y</i>', -.62, ny + .42, 0, p.nm, 'an y rt'); }

    if (p.fan > .01) for (i = 0; i < 9; i++) { var g = cl(p.fan * 10 - i, 0, 1), an = (i * 4 % 9) * Math.PI / 9 + .12, f0 = this.at(A1[0], A1[1]), e = this.through(f0, Math.cos(an), Math.sin(an)); T.seg('fa' + i, f0.concat(.04), e[0].concat(.04), C.A, g, .8, .035); T.seg('fb' + i, f0.concat(.04), e[1].concat(.04), C.A, g, .8, .035); }
    if (p.cur > .01) [1, -1.5].forEach(function (f, n) { // waves that go through both pings
      var L = 0, last = null, s, X, Y, w = Math.PI / (A2[0] - A1[0]); for (i = 0; i <= 60; i++) { X = x0 + nx * u * i / 60; s = (X - A1[0]) * w; Y = A1[1] + (A2[1] - A1[1]) / (A2[0] - A1[0]) * (X - A1[0]) + p.amp * f * Math.sin(s) * (1 + (n ? .25 : .5) * Math.sin(s * .5 + n)); var q = me.at(X, Y), ok = q[1] > 0 && q[1] < ny; if (last && ok) T.seg('cu' + n + '_' + i, last.concat(.05), q.concat(.05), C.A, 1, p.cur, .035); last = ok ? q : null; }
    });

    if (p.so > .01) { // the step, and more of the same step
      var bk = p.bk > .5, tr = cl(p.tri || 0, 0, 1), dx = p.sdx, dy = p.sdy, n = Math.round(p.rep || 0), ws = cl(Math.pow(u, -.4), .6, 1);
      for (i = Math.min(0, n); i <= Math.max(0, n); i++) { var X0 = p.px + i * dx, Y0 = p.py + i * dy, op = p.so * (i ? .6 : 1 - .6 * tr), s0 = this.at(X0, Y0), s1 = this.at(X0 + dx, Y0), s2 = this.at(X0 + dx, Y0 + dy), g1 = i ? 1 : cl(p.sg, 0, 1), g2 = i ? 1 : cl(p.sg - 1, 0, 1); if (!this.on(X0, Y0, 2) || !this.on(X0 + dx, Y0 + dy, 2)) continue;
        T.seg('sa' + i, s0.concat(.07), s1.concat(.07), C.x, g1, op, .062 * ws); T.seg('su' + i, s1.concat(.07), s2.concat(.07), C.y, g2, op, .062 * ws); if (i) continue;
        var dn = dy < 0, lx = dx >= 0, lo = op * (1 - tr), aw = .17; if (bk) { var ma = (s0[0] + s1[0]) / 2, mu = (s1[1] + s2[1]) / 2, ud = dn ? -1 : 1; [-1, 1].forEach(function (e) { T.seg('hx' + e, [ma - aw, s0[1], .08], [ma + aw, s0[1] + e * aw * 1.3, .08], C.x, 1, p.so * p.bk, .055 * ws); T.seg('hy' + e, [s1[0], mu - ud * aw, .08], [s1[0] + e * aw * 1.3, mu + ud * aw, .08], C.y, 1, p.so * p.bk, .055 * ws); }); } if (dx) T.label('sa', num(Math.abs(dx)) + (dx < 0 || bk ? ' back' : ' across'), s1[0] - s0[0] > 1.7 || dx < 0 ? (s0[0] + s1[0]) / 2 : s0[0] + .1, s0[1] + (dn ? .36 : -.36), .05, lo * g1, 'st x' + (s1[0] - s0[0] > 1.7 || dx < 0 ? '' : ' rt')); if (dy) T.label('su', num(Math.abs(dy)) + (dn !== bk ? ' down' : ' up'), s1[0] + (lx ? .2 : -.2) * (bk ? 1.9 : 1), off0((s1[1] + s2[1]) / 2, me.at(0, 0)[1]), .05, lo * g2, 'st y ' + (lx ? 'rt' : 'lf')); }
    }
    if (p.tri > .01) { // the step shared into stairs: 1 across, and the same climb each time
      var N = Math.abs(Math.round(p.sdx)), ry = p.sdy / N; for (i = 0; i < N; i++) { var gt = cl((p.trn || 0) - i, 0, 1), t0 = this.at(p.px + i, p.py + i * ry), t1 = this.at(p.px + i + 1, p.py + i * ry), t2 = this.at(p.px + i + 1, p.py + (i + 1) * ry); T.seg('ta' + i, t0.concat(.1), t1.concat(.1), C.x, cl(gt * 2, 0, 1), p.tri, .07); T.seg('tu' + i, t1.concat(.1), t2.concat(.1), C.y, cl(gt * 2 - 1, 0, 1), p.tri, .07); if (!i) { T.label('ta', '1', (t0[0] + t1[0]) / 2, t0[1] - .36, .05, p.tri * gt, 'st x'); T.label('tu', '<span class="fq"><span>' + num(p.sdy) + '</span><s>/</s><span>' + N + '</span></span>', t1[0] + .16, (t1[1] + t2[1]) / 2 - .02, .05, p.tri * gt, 'st y rt'); } }
    }
    if (p.bo > .01) { // the upside-down step: the numbers of the true step, swapped
      var o0 = this.at(A1[0], A1[1]), o1 = this.at(A1[0] + p.sdy, A1[1]), o2 = this.at(A1[0] + p.sdy, A1[1] + p.sdx), h1 = cl(p.bg, 0, 1), h2 = cl(p.bg - 1, 0, 1); T.seg('ba', o0.concat(.07), o1.concat(.07), BAD, h1, p.bo, .062); T.seg('bu', o1.concat(.07), o2.concat(.07), BAD, h2, p.bo, .062);
      T.label('ba', num(p.sdy) + ' across', (o0[0] + o1[0]) / 2 + .1, o0[1] - .36, .05, p.bo * h1, 'st bad'); T.label('bu', num(p.sdx) + ' up', o1[0] - .2, (o1[1] + o2[1]) / 2 + .55, .05, p.bo * h2, 'st bad lf'); this.ping('bo', A1[0] + p.sdy, A1[1] + p.sdx, BAD, p.bo * h2, t, .7);
    }
    if (p.ms > .01) { var my = p.Cm * A2[0] + Cb, m0 = this.at(A2[0], A2[1]), m1 = this.at(A2[0], my); T.seg('ms', m0.concat(.08), m1.concat(.08), RED, 1, p.ms, .05); T.label('ms', num(Math.abs(my - A2[1])) + '<br>too ' + (my > A2[1] ? 'high' : 'low'), m0[0] + .22, (m0[1] + m1[1]) / 2, .05, p.ms, 'st red rt'); }
    if (p.tk > .01) [['A', A1, A2, C.A, .34, -.7], ['B', B1, B2, C.B, -.4, .68]].forEach(function (w) { for (var i = 0; i <= Math.floor((p.min || 0) + .02); i++) { var X = w[1][0] + i * (w[2][0] - w[1][0]), Y = w[1][1] + i * (w[2][1] - w[1][1]), q = me.at(X, Y); if (!me.on(X, Y)) continue; if (i > 1) me.ping('tk' + w[0] + i, X, Y, w[3], p.tk, t, .8); T.label('tk' + w[0] + i, String(i), q[0] + w[4], q[1] + w[5], .05, p.tk, 'tkn ' + w[0]); } });
    if (p.st > .01) { var r0 = this.at(0, p.sty), sr = T._get('st0', function () { var g = new THREE.RingGeometry(.2, .29, 40); g.rotateX(-Math.PI / 2); var m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false })); m.renderOrder = 8; return m; }); sr.position.set(r0[0], .09, -r0[1]); sr.material.opacity = p.st; if (p.stl !== 0) T.label('st0', pt(0, p.sty), r0[0] - .34, r0[1] + (p.std || 0), .05, p.st, 'st lf'); }
    if (p.gp > .01) for (i = 0; i <= p.gn + .99; i += 3) { var ya = p.Am * i + p.Ab, yb = p.Bm * i + p.Bb, a1 = this.at(i, ya), b1 = this.at(i, yb), gd = Math.abs(yb - ya), go = p.gp * cl(p.gn - i + 1, 0, 1); if (go < .01 || !this.on(i, ya) || !this.on(i, yb)) continue; if (gd < .01) { T.label('gp' + i, '0', a1[0] + .1, a1[1] - .55, .05, go, 'gpn'); continue; } T.seg('gp' + i, a1.concat(.07), b1.concat(.07), '#FFC2D6', 1, go, .085); T.label('gp' + i, num(gd), a1[0] - (i ? 0 : .24), i ? Math.max(a1[1], b1[1]) + .42 : (a1[1] + b1[1]) / 2 - .45, .05, go, 'gpn' + (i ? '' : ' lf')); }

    /* pings, with labels on the side away from the other path */
    var md = [(A1[0] + A2[0] - B1[0] - B2[0]) / 2, (A1[1] + A2[1] - B1[1] - B2[1]) / 2], ps = Math.pow(u, -.25);
    [['a', A1, A2, C.A, 'A', p.a1, p.a2, p.la, p.sB ? 0 : p.so, 1], ['b', B1, B2, C.B, 'B', p.b1, p.b2, p.lb, p.sB ? p.so : 0, -1]].forEach(function (w) {
      var dx = w[2][0] - w[1][0], dy = w[2][1] - w[1][1], L = Math.sqrt(dx * dx + dy * dy) || 1, n = [Math.abs(dy) / L, (dy > 0 ? -1 : 1) * Math.abs(dx) / L], lone = !(p.b1 > .3 && p.a1 > .3), dt = lone ? 1 : (md[0] * n[0] + md[1] * n[1]) * w[9], sg = Math.abs(dt) < .05 ? w[9] : dt > 0 ? 1 : -1, sw = ease(((w[8] || 0) - .3) / .4), f = sw > .5 ? -1 : 1, lo = (w[7] || 0) * Math.abs(2 * sw - 1); if (w[8]) sg = f; var up0 = w[0] === 'a' && p.bo > .3; // the step sits below a rising path, so its labels go above
      [w[1], w[2]].forEach(function (q, i) { var o = w[5 + i] || 0; if (up0) sg = i ? 1 : -1; me.ping(w[0] + i, q[0], q[1], w[3], o, t, ps); if (lo > .01 && o > .05 && me.on(q[0], q[1], .05)) { var a = me.at(q[0], q[1]); var tx = p.lt && w[0] === 'b' ? p.lt[i] : q; T.label('p' + w[0] + i, pt(tx[0], tx[1]), a[0] + sg * n[0] * .42 + sg * .1, a[1] + sg * n[1] * .5, .05, o * lo, 'pg ' + w[4] + (sg > 0 ? ' rt' : ' lf')); } });
    });
    if (p.spot > .01) { var c = this.cross(p); if (Array.isArray(c) && this.on(c[0], c[1], .15)) { var fl = this.at(c[0], c[1]), hi = fl[1] > ny - 1.3, lf = fl[0] > nx - 2.4; this.ping('x', c[0], c[1], '#ffffff', p.spot, t, 1.25 * ps); var tw = [[A1, p.a2 ? p.la : 0], [A2, p.la], [B1, p.lb], [B2, p.lb]].some(function (q) { return q[1] > .3 && Math.abs(q[0][0] - c[0]) + Math.abs(q[0][1] - c[1]) < .02; }); if (p.sl !== 0 && !tw) T.label('sp', pt(c[0], c[1]), fl[0] + (lf ? .25 : 0), fl[1] + (hi ? -.72 : .72), .1, p.spot, 'big' + (lf ? ' lf' : '')); } }
    if (p.q > .01) { var qa = this.at(p.qx, p.qy); T.seg('qh', [qa[0] - .34, qa[1], .08], [qa[0] + .34, qa[1], .08], '#FFFFFF', 1, p.q, .035); T.seg('qv', [qa[0], qa[1] - .34, .08], [qa[0], qa[1] + .34, .08], '#FFFFFF', 1, p.q, .035); this.ping('q', p.qx, p.qy, '#FF6B4A', p.q, t, .9); T.label('qm', pt(p.qlx == null ? p.qx : p.qlx, p.qly == null ? p.qy : p.qly), qa[0] + (qa[0] > nx - 2 ? -.3 : .3), qa[1] + (qa[1] > ny - 1 ? -.5 : .5), .1, p.q, 'fl ' + (qa[0] > nx - 2 ? 'lf' : 'rt')); }
    this.drone('A', C.A, p.dAx, p.dAy, p.dA || 0, t, p.ds); this.drone('B', C.B, p.dBx, p.dBy, p.dB || 0, t, p.ds);
  };
  Radar.num = num; Radar.pt = pt; Radar.base = function () { return { z: 0, cx: .2, cy: .25, ax: 1, nm: 1, sw: 0, scr: 1, dish: 0, a1x: 3, a1y: 1, a2x: 6, a2y: 3, b1x: 2, b1y: 2, b2x: 4, b2y: 3, a1: 1, a2: 1, b1: 1, b2: 1, la: 1, lb: 1, Am: 2 / 3, Ab: -1, Bm: .5, Bb: 1, Al: 0, Bl: 0, Ag: 1, Bg: 1, Cm: 0, Cl: 0, Cw: 0, Cu: 0, Cb: 0, same: 0, fan: 0, cur: 0, amp: 1, so: 0, sg: 0, px: 3, py: 1, sdx: 3, sdy: 2, sB: 0, rep: 0, bk: 0, tri: 0, trn: 0, bo: 0, bg: 0, ms: 0, tk: 0, min: 0, st: 0, sty: -1, std: 0, gp: 0, gn: 0, spot: 0, dA: 0, dAx: 3, dAy: 1, dB: 0, dBx: 2, dBy: 2, q: 0, qx: 0, qy: 0 }; };
  window.Radar = Radar;
})();
