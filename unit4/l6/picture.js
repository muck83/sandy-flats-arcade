/* Beams: the Lesson 6 picture. A sea chart at night. The coast is the line x = 0, and two lighthouses stand on it. Each one
   shines a straight beam both ways: where it stands is the y-intercept, the direction it points is the slope. The place
   lit by both beams is the crossing point, and the chart can zoom out as far as needed to find it.
   var P = Beams(T);   T is a Tide with a floor of T.nx by T.ny squares; at zoom 0 a square is one step
   P.draw({ Am, Ab, Bm, Bb       slope and start of blue and green
     Al, Bl, At, Bt              how solid: each beam, each lighthouse
     z                           zoom: a square is 10^z steps. 0 near, 1 ten times further out, 2 a hundred times
     cx, cy                      where (0, 0) sits on the chart, as a part of its width and height
     ax, nm, sea                 numbers along the edges, their names, the chart itself
     spot, boat, sl              the crossing: its light, the boat in it, its label (sl: a word to show, 0 none)
     bx, by, bo                  a boat anywhere else, in steps
     gap, gn, gt                 bars from blue up to green at 0, 1, 2, ... gn steps; gt: labels on them
     tri, tx                     blue's slope drawn as 1 across and m up, from x = tx
     same                        both beams are one line: green is drawn as dashes on blue
     flag, fx, fl                the viewer's guess: a flag on blue's beam, fx steps out
     away                        an arrow at the edge when the crossing is off the chart
     wA, wB                      1 = this lighthouse waits off the chart with a question mark: we do not know yet where it stands or
                                 which way it points. 0 = it is on the coast
     bp                          a white point under the boat at bx, by
     lum                         0 night, 1 the brighter sea of the game
     t                           seconds, for the ripples only })
   P.cross() → [x, y], 'none' or 'all' · P.at(x, y) → place on the floor · P.fit(q, side) → a view that shows the crossing */
(function () {
  'use strict';
  var C = Tide.COL, BAD = '#FF6B4A';
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = cl(t, 0, 1); return t * t * (3 - 2 * t); }
  function num(v, d) { var k = Math.pow(10, d == null ? 2 : d), s = String(Math.round(Math.abs(v) * k) / k); return (v < -.5 / k ? '−' : '') + s; }
  function big(v) { return num(v, 0).replace(/(\d)(?=(\d{3})+$)/g, '$1,'); }
  function col(c) { var k = new THREE.Color(); k.setStyle(c, THREE.LinearSRGBColorSpace); return new THREE.Vector3(k.r, k.g, k.b); }

  var FRAG = 'precision highp float; varying vec2 q; uniform vec2 O, N; uniform float u, op, t, la, lb, spot, same, lum; uniform vec4 L; uniform vec3 cA, cB;' +
    'float hs(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }' +
    'float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(hs(i), hs(i+vec2(1,0)), f.x), mix(hs(i+vec2(0,1)), hs(i+vec2(1,1)), f.x), f.y); }' +
    'float gl(float s, vec2 p){ vec2 a = p / s, d = abs(a - floor(a + .5)) / max(fwidth(a), vec2(1e-6)); return 1.0 - smoothstep(.45, 1.35, min(d.x, d.y)); }' +
    'float ln(float d, float w){ float f = max(fwidth(d), 1e-5); return 1.0 - smoothstep(w - f, w + f, abs(d)); }' +
    'void main(){ vec2 p = O + q * u; float rp = ns(q * vec2(5.0, 9.0) + vec2(t*.35, -t*.2)) * .6 + ns(q * vec2(11.0, 23.0) - vec2(t*.3, t*.42)) * .4;' +
    'vec3 c = mix(vec3(.035,.105,.185), vec3(.055,.165,.265), q.y / N.y) + (rp - .5) * .035; c = mix(c, mix(vec3(.04,.24,.42), vec3(.09,.40,.56), q.y / N.y) + (rp - .5) * .11 + vec3(.55,.72,.74) * smoothstep(.70, .86, rp) * .28, lum);' +
    'float g = 0.0, s = 1.0; for (int i = 0; i < 5; i++) { float w = smoothstep(.16, .7, s / u); g = max(g, gl(s, p) * w * (.30 + .30 * smoothstep(3.0, 9.0, s / u))); s *= 10.0; }' +
    'c = mix(c, vec3(.46,.62,.78), g * .75);' +
    'float ax = ln(p.y / u, .035); c = mix(c, vec3(1.0,.79,.30), ax * .95);' +
    'float sd = abs(p.x / u) + (ns(q * 7.0) - .5) * .07, sand = 1.0 - smoothstep(.17, .2, sd); c = mix(c, vec3(.80,.93,.96), (1.0 - smoothstep(.2, .29, sd)) * .5); c = mix(c, vec3(.78,.66,.47), sand); c = mix(c, vec3(1.0,.50,.66), ln(p.x / u, .024));' +
    // the light of each beam on the water
    'float dA = (L.x * p.x + L.y - p.y) / u / sqrt(1.0 + L.x * L.x), dB = (L.z * p.x + L.w - p.y) / u / sqrt(1.0 + L.z * L.z);' +
    'float kh = 16.0 + 26.0 * clamp(log(u) / 2.3, 0.0, 1.0), hA = la * exp(-dA * dA * kh), hB = lb * exp(-dB * dB * kh), kw = mix(420.0, 170.0, same), kA = la * exp(-dA * dA * kw), kB = lb * exp(-dB * dB * kw), sp = .75 + .5 * smoothstep(.5, .85, rp), wA = exp(-dA * dA * 60.0), wB = exp(-dB * dB * 60.0);' +
    'float ds = step(.5, fract((p.x + p.y * L.z) / u / (1.0 + L.z * L.z) * sqrt(1.0 + L.z * L.z) * .95)); float mB = mix(1.0, ds, same), mA = mix(1.0, 1.0 - ds * lb, same);' +
    'c += cA * hA * .42 * sp + cB * hB * .42 * sp * mix(1.0, .5, same); c = mix(c, mix(cA, vec3(1.0), .25), kA * mA); c = mix(c, mix(cB, vec3(1.0), .25), kB * mB);' +
    'c += vec3(1.0,.97,.86) * la * lb * wA * wB * spot * (1.0 - same) * 1.1;' +
    'float ed = min(min(q.x, N.x - q.x), min(q.y, N.y - q.y)); c = mix(vec3(.35,.48,.66), c, smoothstep(.02, .045, ed)); gl_FragColor = vec4(c, op); }';

  function makeTower(c) {
    var g = new THREE.Group(), w = new THREE.MeshLambertMaterial({ color: '#F4F1E8' }), m = new THREE.MeshLambertMaterial({ color: c }), dk = new THREE.MeshLambertMaterial({ color: '#22304A' }), lamp = new THREE.MeshBasicMaterial({ color: '#FFF6D2' });
    function add(geo, mat, y) { var k = new THREE.Mesh(geo, mat); k.position.y = y; g.add(k); return k; }
    var i, n = 5, h = .22, r = function (y) { return .25 - y * .085; };
    add(new THREE.CylinderGeometry(.36, .4, .1, 24), dk, .05);
    for (i = 0; i < n; i++) add(new THREE.CylinderGeometry(r((i + 1) * h), r(i * h), h, 24), i % 2 ? w : m, .1 + h * (i + .5));
    add(new THREE.CylinderGeometry(.23, .2, .06, 24), dk, .1 + n * h + .03); add(new THREE.CylinderGeometry(.12, .12, .2, 16), lamp, .1 + n * h + .16); add(new THREE.ConeGeometry(.19, .18, 24), m, .1 + n * h + .35);
    g.traverse(function (k) { k.renderOrder = 7; }); return g;
  }
  /* a white point that nothing hides: the exact place */
  function point(T, id, x, y, op) {
    if (op <= .01) return; var o = T._get('pt:' + id, function () { var g = new THREE.Group(); [[.17, '#0E1320'], [.12, '#ffffff']].forEach(function (q, i) { var c = new THREE.CircleGeometry(q[0], 28); c.rotateX(-Math.PI / 2); var m = new THREE.Mesh(c, new THREE.MeshBasicMaterial({ color: q[1], transparent: true, depthTest: false })); m.renderOrder = 14 + i; g.add(m); }); return g; });
    o.position.set(x, .03, -y); o.children.forEach(function (m) { m.material.opacity = op; });
  }
  function makeBoat() {
    var g = new THREE.Group(), s = new THREE.Shape(); s.moveTo(-.62, .3); s.lineTo(-.46, 0); s.lineTo(.42, 0); s.quadraticCurveTo(.66, .1, .78, .36); s.lineTo(-.62, .3);
    var hull = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .42, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 2 }), new THREE.MeshLambertMaterial({ color: '#E9573B' })); hull.position.z = -.21;
    var rim = new THREE.Mesh(new THREE.BoxGeometry(1.26, .05, .54), new THREE.MeshLambertMaterial({ color: '#FFF4DC' })); rim.position.set(0, .33, 0); g.add(hull, rim);
    g.cr = Tide.makeCrab('#FF8A5C'); g.cr.scale.setScalar(.78); g.cr.position.set(-.02, .33, 0); g.add(g.cr);
    g.traverse(function (k) { k.renderOrder = 8; }); return g;
  }

  function Beams(T) { if (!(this instanceof Beams)) return new Beams(T); this.T = T; this.u = 1; this.x0 = 0; this.y0 = 0; this.p = {}; }
  var Q = Beams.prototype;
  Q.at = function (x, y) { return [(x - this.x0) / this.u, (y - this.y0) / this.u]; };
  Q.back = function (x, y) { return [x * this.u + this.x0, y * this.u + this.y0]; };
  Q.on = function (x, y, m) { var a = this.at(x, y); m = m || 0; return a[0] >= -m && a[0] <= this.T.nx + m && a[1] >= -m && a[1] <= this.T.ny + m; };
  Q.cross = function (p) { p = p || this.p; if (Math.abs(p.Am - p.Bm) < 1e-7) return Math.abs(p.Ab - p.Bb) < 1e-4 ? 'all' : 'none'; var x = (p.Bb - p.Ab) / (p.Am - p.Bm); return [x, p.Am * x + p.Ab]; };
  /* the closest view that holds the coast and the crossing. side: how much of the chart lies behind the coast when nothing asks for more */
  Q.fit = function (p, side) {
    var T = this.T, c = this.cross(p), z = 0, cx = side == null ? .08 : side, lo = Math.min(p.Ab, p.Bb, 0), hi = Math.max(p.Ab, p.Bb, 0), x0 = 0, x1 = 0;
    if (Array.isArray(c)) { lo = Math.min(lo, c[1]); hi = Math.max(hi, c[1]); x0 = Math.min(0, c[0]); x1 = Math.max(0, c[0]); }
    var w = x1 - x0, h = hi - lo, u = Math.max(1, w / (T.nx * .76), h / (T.ny * .7)); [1, 2, 10, 20, 100].forEach(function (s) { if (s / u > .79 && s / u < .9) u = s / .79; }); z = Math.log(u) / Math.LN10;
    if (x0 < 0) { var fr = x0 / u / T.nx; cx = x1 > 0 ? cx : cl(-fr + .14, cx, .92); }
    var cy = cl(-lo / u / T.ny + (lo < 0 ? .13 : .0), 0, .9); if (hi / u / T.ny + cy > .86) cy = Math.max(0, .86 - hi / u / T.ny); return { z: z, cx: cx, cy: cy };
  };

  function tower(T, id, x, y, c, op, s) {
    if (op <= .01) return; var o = T._get('tw:' + id, function () { return makeTower(c); }), tilt = -cl((T.S.el - 45) / 45, 0, 1) * 1.12;
    o.position.set(x, .02, -y); o.rotation.set(tilt, 0, 0); o.scale.setScalar(s * op);
  }
  /* the soft sheet of light between the lamp and the water: only seen from the side */
  function sheet(T, id, a, b, h, c, op) {
    var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.sqrt(dx * dx + dy * dy); op *= cl((74 - T.S.el) / 22, 0, 1); if (op <= .01 || L < .05) return;
    var o = T._get('sh:' + id, function () { var g = new THREE.PlaneGeometry(1, 1); g.translate(.5, .5, 0); var m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { c: { value: col(c) }, op: { value: 1 } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec2 u; uniform vec3 c; uniform float op; void main(){ float a = op * pow(1.0 - u.x, 1.5) * (1.0 - u.y * .75) * .42; gl_FragColor = vec4(c * a, a); }' })); m.renderOrder = 6; return m; });
    o.position.set(a[0], .02, -a[1]); o.rotation.y = Math.atan2(dy, dx); o.scale.set(L, h, 1); o.material.uniforms.op.value = op;
  }
  Q.boat = function (id, x, y, op, t, s) { // x, y on the floor. The game sets T.joy (jump and spin) or T.sad (turn over)
    if (op <= .01) return; var T = this.T, o = T._get('bt:' + id, makeBoat), j = T.joy ? (T.now - T.joy) / 1000 : 9, hop = j >= 0 && j < 1.5 ? Math.abs(Math.sin(j * Math.PI * 2)) * (1.5 - j) * .9 : 0, spin = j >= 0 && j < 1 ? ease(j) * Math.PI * 2 : 0, fall = T.sad ? ease((T.now - T.sad) / 600) * 2.5 : 0;
    o.position.set(x, .02 + hop, -y); o.rotation.set(-cl((T.S.el - 40) / 50, 0, 1) * 1.05 + fall, spin + .35, Math.sin((t || 0) * 1.7) * .05); o.scale.setScalar((s || 1) * op);
    if ((T.hat || '') !== (o.hat || '')) { if (o.hg) o.cr.remove(o.hg); o.hat = T.hat; o.hg = T.hat ? Tide.makeHat(T.hat) : null; if (o.hg) o.cr.add(o.hg); }
  };
  Q.ray = function (m, b, dir) { // from the coast to the edge of the chart
    var a = this.at(0, b), T = this.T, x = dir > 0 ? T.nx : 0, y = a[1] + m * (x - a[0]); if (y > T.ny || y < 0) { y = y > T.ny ? T.ny : 0; x = a[0] + (y - a[1]) / m; } return [a, [x, y]];
  };
  Q.draw = function (p) {
    var T = this.T, nx = T.nx, ny = T.ny, u = this.u = Math.pow(10, p.z || 0), x0 = this.x0 = -(p.cx == null ? .08 : p.cx) * nx * u, y0 = this.y0 = -(p.cy || 0) * ny * u, me = this, i, k, sea = p.sea == null ? 1 : p.sea; this.p = p;
    if (sea > .01) {
      var o = T._get('sea', function () { var g = new THREE.PlaneGeometry(nx, ny); g.rotateX(-Math.PI / 2); g.translate(nx / 2, 0, -ny / 2); var m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, uniforms: { O: { value: new THREE.Vector2() }, N: { value: new THREE.Vector2(nx, ny) }, u: { value: 1 }, op: { value: 1 }, t: { value: 0 }, la: { value: 0 }, lb: { value: 0 }, spot: { value: 0 }, same: { value: 0 }, lum: { value: 0 }, L: { value: new THREE.Vector4() }, cA: { value: col(C.A) }, cB: { value: col(C.B) } }, vertexShader: 'varying vec2 q; void main(){ q = vec2(position.x, -position.z); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: FRAG })); m.renderOrder = 0; return m; }), U = o.material.uniforms;
      U.O.value.set(x0, y0); U.u.value = u; U.op.value = sea; U.t.value = p.t || 0; U.la.value = p.Al || 0; U.lb.value = p.Bl || 0; U.spot.value = p.spot || 0; U.same.value = p.same || 0; U.lum.value = p.lum || 0; U.L.value.set(p.Am, p.Ab, p.Bm, p.Bb);
    }
    if (p.ax > .01) {
      var S = [10000, 2000, 1000, 200, 100, 20, 10, 2, 1], seen = {};
      S.forEach(function (s) { var w = ease((s / u - .8) / .1) * p.ax; if (w < .02) return;
        for (i = Math.ceil(x0 / s - 1e-6); i * s <= x0 + nx * u + 1e-6; i++) { k = i * s; if (seen['x' + k] == null) { seen['x' + k] = 1; T.label('ax' + k, big(k), me.at(k, 0)[0], -.36, 0, w, 'ax'); } }
        for (i = Math.ceil(y0 / s - 1e-6); i * s <= y0 + ny * u + 1e-6; i++) { k = i * s; if (seen['y' + k] == null) { seen['y' + k] = 1; T.label('ay' + k, big(k), -.2, me.at(0, k)[1], 0, w, 'ax lf'); } } });
    }
    if (p.nm > .01) { T.label('nx', p.nx || 'steps out, <i class="mi">x</i>', nx / 2, -.95, 0, p.nm, 'an x'); T.label('ny', p.ny || 'along the coast, <i class="mi">y</i>', .1, ny + .42, 0, p.nm, 'an y rt'); }
    var sz = cl(Math.pow(u, -.45), .36, 1) * (p.tall || 1), a = this.at(0, p.Ab), b = this.at(0, p.Bb), near = 1 - ease((Math.abs(a[1] - b[1]) - .15) / .5), sh = near * .34 * sz * Math.min(p.At || 0, p.Bt || 0) * (1 - (p.wA || 0)) * (1 - (p.wB || 0)), ok = function (q) { return q[1] > -.3 && q[1] < ny + .3 && q[0] > -.3 && q[0] < nx + .3; };
    // too close to tell apart: one mark for both. On exactly the same place they stand side by side.
    var one = Math.abs(p.Ab - p.Bb) > .5 && p.At > .5 && p.Bt > .5 && !(p.wA > .01) && !(p.wB > .01) ? near : 0, wait = [['A', a, p.wA || 0, C.A, p.At || 0, -sh, 6.1, 'Blue'], ['B', b, p.wB || 0, C.B, p.Bt || 0, sh, 1.9, 'Green']];
    wait.forEach(function (q) { if (!ok(q[1]) && q[2] < .01) return; var e = ease(1 - q[2]), wx = -1.75 + (q[1][0] + q[5] + 1.75) * e, wy = q[6] + (q[1][1] - q[6]) * e; tower(T, q[0], wx, wy, q[3], q[4] * (1 - one), sz * (1 - .25 * q[2])); if (q[2] > .01) { T.label('wq' + q[0], '<b class="unk">?</b>', wx, wy + 1.62, 0, q[2] * q[4], q[0]); T.label('ww' + q[0], q[7] + ':<br>where?<br>which way?', wx, wy - .82, 0, q[2] * q[4], q[0] + ' ww'); } });
    if (one > .01 && ok(a)) { point(T, 'one', a[0], a[1], one); T.label('one', 'both lamps', a[0] + .1, a[1] + .8, 0, one, 'tag one'); }
    if (ok(a)) [1, -1].forEach(function (d) { var r = me.ray(p.Am, p.Ab, d); sheet(T, 'A' + d, r[0], r[1], 1.25 * sz, C.A, (p.Al || 0) * (p.At || 0)); });
    if (ok(b)) [1, -1].forEach(function (d) { var r = me.ray(p.Bm, p.Bb, d); sheet(T, 'B' + d, r[0], r[1], 1.25 * sz, C.B, (p.Bl || 0) * (p.Bt || 0)); });
    if (p.nA > .01 && ok(a)) T.label('nA', 'Blue', a[0] + .5, a[1] + .62, .3, p.nA, 'A rt'); if (p.nB > .01 && ok(b)) T.label('nB', 'Green', b[0] + .5, b[1] + .62, .3, p.nB, 'B rt');

    if (p.tri > .01) { var q0 = p.tx || 0, m = p.Am, A0 = this.at(q0, m * q0 + p.Ab), A1 = this.at(q0 + 1, m * q0 + p.Ab), A2 = this.at(q0 + 1, m * (q0 + 1) + p.Ab); T.seg('t1', [A0[0], A0[1], .05], [A1[0], A1[1], .05], C.x, 1, p.tri, .06); T.seg('t2', [A1[0], A1[1], .05], [A2[0], A2[1], .05], C.y, 1, p.tri, .06); T.label('t1', '1 across', (A0[0] + A1[0]) / 2, A0[1] - .32, 0, p.tri, 'st x'); T.label('t2', num(Math.abs(m)) + (m < 0 ? ' down' : ' up'), A1[0] + .16, (A1[1] + A2[1]) / 2, 0, p.tri, 'st y rt'); }
    if (p.gap > .01) for (i = 0; i <= (p.gn || 0) + .999; i++) { // the gap between the beams, step by step
      var gr = cl((p.gn || 0) - i + 1, 0, 1), ya = p.Am * i + p.Ab, yb = p.Bm * i + p.Bb, a1 = this.at(i, ya), b1 = this.at(i, yb), g = yb - ya, ends = i === 0; if (!this.on(i, ya, .05) || !this.on(i, yb, .05)) continue;
      if (Math.abs(g) > .001) T.seg('gp' + i, [a1[0], a1[1], .06], [b1[0], b1[1], .06], C.y, gr, p.gap, .055);
      var still = Math.abs(p.Am - p.Bm) > 1e-6 || Math.abs(g - Math.round(g)) < .03; if (still && p.gt && gr > .5 && (p.gt === 2 && (u < 1.6 || i % 2 === 0) || ends)) T.label('gp' + i, num(Math.abs(g)), a1[0] - (ends ? .24 : 0), ends ? (a1[1] + b1[1]) / 2 : Math.min(a1[1], b1[1]) - .3, .06, p.gap * (gr * 2 - 1), ends ? 'st y lf' : 'gpn');
    }
    var c = this.cross(p), op = Math.min(p.Al || 0, p.Bl || 0);
    if (Array.isArray(c) && p.spot > .01) {
      var f = this.at(c[0], c[1]), inn = this.on(c[0], c[1], .15), lab = p.sl === 0 ? '' : p.sl || (p.pts ? '(' + num(c[0]) + ', ' + num(c[1]) + ')' : big(Math.abs(c[0])) + (c[0] < 0 ? ' steps the other way' : ' steps out'));
      if (inn) {
        if (p.boat > .01) this.boat('s', f[0], f[1] + (T.S.el > 70 ? .3 : .42), p.boat * p.spot, p.t, p.bs); // the boat floats just behind the exact place
        point(T, 's', f[0], f[1], p.spot);
        if (lab && p.spot > .3) { var hiY = f[1] > ny - 1.5, lf = f[0] > nx - 3.4; T.label('sp', lab, f[0] + (lf ? .1 : Math.abs(c[0]) / u < .8 ? 1 : -.1), f[1] + (hiY ? -.8 : T.S.el > 70 ? 1.42 : .8), T.S.el > 70 ? .1 : 1.1, p.spot, 'big' + (lf ? ' lf' : ' rt')); }
      } else if (p.away > .01) { // an arrow at the edge of the chart, on blue's beam
        var r = this.ray(p.Am, p.Ab, c[0] > 0 ? 1 : -1)[1], d = c[0] > 0 ? 1 : -1; T.label('aw', d > 0 ? 'it is out there →' : '← it is out there', r[0] - d * .2, r[1] + (r[1] > ny - 1 ? -.8 : .75), .1, p.away * op, 'fl' + (d > 0 ? ' lf' : ' rt'));
      }
    }
    if (p.bo > .01) { var w = this.at(p.bx, p.by); this.boat('f', w[0], w[1] + (p.bp ? .3 : 0), p.bo, p.t, p.bs); if (p.bp) point(T, 'f', w[0], w[1], p.bo); }
    if (p.flag > .01) { var h = this.at(p.fx, p.Am * p.fx + p.Ab); if (this.on(p.fx, p.Am * p.fx + p.Ab, .05)) { T.flag('g', h[0], h[1], 0, BAD, T.S.el < 74 ? p.flag : 0); T.seg('gd', [h[0], h[1], .02], [h[0], h[1], .12], BAD, 1, p.flag, .16); T.label('g', p.fl || 'your guess', h[0], h[1] - .5, 0, p.flag, 'fl'); } }
  };
  Beams.num = num; Beams.big = big; window.Beams = Beams;
})();
