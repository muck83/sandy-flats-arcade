/* Zoom: the Lesson 4 picture. A map of the desert with two lines on it, a camera that can fly in 50 times closer, and two
   gauges that test any place. A gauge fills with ax (gold) then by (pink); its ring sits at the number it must read.
   Drawn on a Tide (lib/tide.js); lib/race.js gives the people (peg).
   var Z = Zoom(T); Z.system({ A: { a, b, c }, B: { a, b, c, f: 'y' }, box: [x0, x1, y0, y1] })     f 'y': shown as y = mx + k
   Z.draw({ zl: zoom, as a power of 2 · fx, fy: the place flown to · dist, tx, ty: the camera before zooming
     gA, gB: how much of each line is there · oA, oB: its strength · blur: 1 = wide soft beams, as seen from far away
     band: 1 = "1 out is fine" · ax: numbers and grid · edge: left edge of the picture in px, for the zoomed numbers
     cams: Yousef, Lina and their cameras · streak: 0 to 1, the stone falls · stone: the stone in its crater
     px, py: the place being tested, pin: how solid, plab: its label · ga, gb: the gauges, fA, fB: 0 to 1 gold, 1 to 2 pink
     vA, vB: 1 shows what each gauge reads, rw: how thick the rings are · gs: gauge size
     rA, rB: how far the ring has risen (for y = ..., the ring is at 2x + 1), lA, lB: words beside the ring in place of its number
     hole: an empty hole dug at hx, hy · swing: 0 to 1, the second line turns towards the direction of the first
     pit: 0 to 11, football pitches laid over the patch where both bands pass (the system of the video) })
   Every value may be animated. Nothing here depends on the clock. */
(function () {
  'use strict';
  var C = Tide.COL, TOP = 3, FOV = 2 * Math.tan(13 * Math.PI / 180);
  Tide.prototype.cyl = function (id, x, y, h0, h1, r, col, op) {
    if (op <= .01 || h1 - h0 < 1e-5) return;
    var o = this._get('cy:' + id, function () { var g = new THREE.CylinderGeometry(1, 1, 1, 30); g.translate(0, .5, 0); var m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ transparent: true })); m.renderOrder = 10; return m; });
    o.position.set(x, h0, -y); o.scale.set(r, h1 - h0, r); o.material.color.set(col); o.material.opacity = op;
  };
  Tide.prototype.glass = function (id, x, y, h, r, op) {
    if (op <= .01) return;
    var o = this._get('gl:' + id, function () { var g = new THREE.Group(), q = new THREE.CylinderGeometry(1, 1, 1, 30, 1, true); q.translate(0, .5, 0); g.w = new THREE.Mesh(q, new THREE.MeshBasicMaterial({ color: '#CFE6FF', transparent: true, side: THREE.DoubleSide, depthWrite: false })); g.t = new THREE.Mesh(new THREE.TorusGeometry(1, .045, 8, 40), new THREE.MeshBasicMaterial({ color: '#CFE6FF', transparent: true })); g.t.rotation.x = Math.PI / 2; g.add(g.w, g.t); g.w.renderOrder = 11; g.t.renderOrder = 12; return g; });
    o.position.set(x, 0, -y); o.w.scale.set(r, h, r); o.t.scale.set(r, r, r); o.t.position.y = h; o.w.material.color.set(this.glassCol || '#CFE6FF'); o.t.material.color.set(this.glassCol || '#CFE6FF'); o.w.material.opacity = .15 * op; o.t.material.opacity = .7 * op;
  };
  Tide.prototype.hoop = function (id, x, y, h, r, w, col, op) {
    if (op <= .01) return;
    var o = this._get('hp:' + id, function () { var m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 40, 1, true), new THREE.MeshBasicMaterial({ transparent: true, side: THREE.DoubleSide })); m.renderOrder = 13; return m; });
    o.position.set(x, h, -y); o.scale.set(r, w, r); o.material.color.set(col); o.material.opacity = op;
  };
  /* a flat round mark that keeps its size on screen: r in map units (the caller divides by the zoom) */
  Tide.prototype.disc = function (id, x, y, r, col, op, hole) {
    if (op <= .01) return;
    var o = this._get('dc:' + (hole ? 'o' : '') + id, function () { var g = hole ? new THREE.RingGeometry(.8, 1, 48) : new THREE.CircleGeometry(1, 32); g.rotateX(-Math.PI / 2); var m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ transparent: true, depthTest: false })); m.renderOrder = 8; return m; });
    o.position.set(x, 0, -y); o.scale.set(r, 1, r); o.material.color.set(col); o.material.opacity = op;
  };
  function ease(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }
  function num(n) { return String(Math.round(n * 1000) / 1000).replace('-', '−'); }

  function Zoom(T, day) { // day: sunny colours, for the game
    if (!(this instanceof Zoom)) return new Zoom(T, day); this.T = T; this.day = !!day; T.glassCol = day ? '#17324D' : ''; var CA = this.cA = day ? '#0B84C6' : C.A, CB = this.cB = day ? '#2F8F1F' : C.B; this.edge = day ? '#17324D' : '#FFFFFF';
    var U = this.U = { mid: { value: new THREE.Vector2() }, hf: { value: 1 }, ppu: { value: 70 }, dpr: { value: 1 }, A: { value: new THREE.Vector3() }, B: { value: new THREE.Vector3() }, oa: { value: new THREE.Vector2() }, ob: { value: new THREE.Vector2() }, la: { value: new THREE.Vector2() }, box: { value: new THREE.Vector4() }, clip: { value: new THREE.Vector4() }, op: { value: new THREE.Vector2() }, blur: { value: 0 }, band: { value: 0 }, grid: { value: 1 }, day: { value: day ? 1 : 0 }, cA: { value: new THREE.Color() }, cB: { value: new THREE.Color() } };
    U.cA.value.setStyle(CA, THREE.LinearSRGBColorSpace); U.cB.value.setStyle(CB, THREE.LinearSRGBColorSpace);
    var g = new THREE.PlaneGeometry(2, 2); g.rotateX(-Math.PI / 2);
    var m = this.ground = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U,
      vertexShader: 'uniform vec2 mid; uniform float hf; varying vec2 p; varying vec2 e; void main(){ e = vec2(position.x, -position.z); p = mid + e * hf; gl_Position = projectionMatrix * modelViewMatrix * vec4(p.x, 0.0, -p.y, 1.0); }',
      fragmentShader: 'precision highp float; varying vec2 p, e; uniform vec3 A, B, cA, cB; uniform vec2 oa, ob, la, op; uniform vec4 box, clip; uniform float ppu, dpr, blur, band, grid, day;' +
        'float hs(vec2 q){ q = fract(q * vec2(.1031, .1030)); q += dot(q, q.yx + 33.33); return fract((q.x + q.y) * q.x); }' +
        'float ns(vec2 q){ vec2 i = floor(q), f = fract(q); f = f*f*(3.0 - 2.0*f); return mix(mix(hs(i), hs(i + vec2(1,0)), f.x), mix(hs(i + vec2(0,1)), hs(i + vec2(1,1)), f.x), f.y); }' +
        // sand that looks the same however close you are: four sizes of ripple, chosen by the zoom
        'float sand(vec2 q){ float L = log2(ppu / 260.0), k = floor(L), t = L - k, s = 0.0; for (int i = 0; i < 4; i++) { float n = float(i), w = i == 0 ? 1.0 - t : i == 3 ? t : 1.0; float f = exp2(k + n); s += w * (ns(q * f * vec2(1.0, 1.7) + n * 7.3) - .5) / (1.0 + n * .6); } return s; }' +
        'float gl(vec2 q, float s, float w){ vec2 d = abs(q - s * floor(q / s + .5)) / max(fwidth(q), vec2(1e-9)); return (1.0 - smoothstep(w, w + 1.0, min(d.x, d.y))); }' +
        'float seg(vec3 K, vec2 o, float len, float w, float soft){ float f = (dot(K.xy, p) - K.z) / length(K.xy), d = abs(f) / max(fwidth(f), 1e-9); vec2 dr = normalize(vec2(-K.y, K.x)); if (dot(dr, vec2(box.x + box.y, box.z + box.w) * .5 - o) < 0.0) dr = -dr; float t = dot(p - o, dr); float on = step(0.0, t) * (1.0 - smoothstep(len - .02, len, t));' +
        'float c = 1.0 - smoothstep(w - .8, w + .8, d); c = max(c, .42 * exp(-d*d / (w*w*7.0))); float b = .62 * exp(-pow(d / soft, 4.0)); return on * mix(c, b, blur); }' +
        'float bnd(vec3 K){ float f = abs(dot(K.xy, p) - K.z); return (1.0 - smoothstep(1.0, 1.0 + 1.5 * fwidth(f), f)); }' +
        'void main(){ float inb = step(box.x, p.x) * step(p.x, box.y) * step(box.z, p.y) * step(p.y, box.w), inc = step(clip.x, p.x) * step(p.x, clip.y) * step(clip.z, p.y) * step(p.y, clip.w);' +
        'float n = sand(p); vec3 c = vec3(.15, .155, .235) + n * vec3(.13, .10, .075); c = mix(c, vec3(.975, .845, .59) + n * vec3(.10, .13, .16), day); float px = dpr;' +
        'float f1 = smoothstep(9.0, 34.0, ppu), f2 = smoothstep(18.0, 80.0, ppu * .1), f3 = smoothstep(18.0, 90.0, ppu * .01);' +
        'float q = gl(p, 1.0, .5 * px) * f1 * .75; q = max(q, gl(p, 10.0, .5 * px) * (1.0 - f1) * .8); q = max(q, gl(p, .1, .35 * px) * f2 * .5); q = max(q, gl(p, .01, .3 * px) * f3 * .28); c = mix(c, mix(vec3(.36, .44, .62), vec3(.66, .43, .20), day), q * grid * inb);' +
        'c = mix(c, cA, .34 * band * bnd(A) * inc); c = mix(c, cB, .34 * band * bnd(B) * inc); c = mix(c, vec3(1.0), .62 * band * bnd(A) * bnd(B));' +
        'float w = 2.6 * px, so = 24.0 * px, a = op.x * inc * seg(A, oa, la.x, w, so), b = op.y * inc * seg(B, ob, la.y, w, so); c = mix(c, cA, a); c = mix(c, cB, b);' +
        'float r = length(e); gl_FragColor = vec4(c, 1.0 - smoothstep(.45, .98, r)); }' })); m.frustumCulled = false; m.renderOrder = 0; T.root.add(m);
    // a few stars, always the same ones
    var P = [], i; for (i = 0; i < 150; i++) { var u = Math.sin(i * 12.9898) * 43758.5453, v = Math.sin(i * 78.233) * 12543.123; u -= Math.floor(u); v -= Math.floor(v); P.push((u - .5) * 190, 1 + v * v * 46, -95); }
    var sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); this.stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#DCE6FF', size: 2, sizeAttenuation: false, transparent: true })); this.stars.frustumCulled = false; this.stars.renderOrder = -1; T.root.add(this.stars);
    this.system(Zoom.STONE);
  }
  /* the system of the video. from: where each camera stands (its line starts there) */
  Zoom.STONE = { A: { a: 4, b: 3, c: 24 }, B: { a: 2, b: 14, c: 63 }, x: 2.94, y: 4.08, box: [0, 8, 0, 8], clip: [-.35, 9, -1, 8.35], from: [[6.6, -.8], [8.75, 3.25]] };
  // a round window on the map, 1,000 times closer: 78 pixels is 1 metre. d: how far the crossing is from the dot, in metres
  function lens(d) { var X = 105 - 46.8 * d, Y = 105 - 62.4 * d, id = 'ln' + d; return '<svg viewBox="0 0 210 210" width="210" height="210"><clipPath id="' + id + '"><circle cx="105" cy="105" r="101"/></clipPath><circle cx="105" cy="105" r="101" fill="#232842"/><g clip-path="url(#' + id + ')"><path d="M' + (X - 150) + ' ' + (Y - 200) + 'L' + (X + 150) + ' ' + (Y + 200) + '" stroke="#5CC8F2" stroke-width="5"/><path d="M' + (X - 210) + ' ' + (Y - 30) + 'L' + (X + 210) + ' ' + (Y + 30) + '" stroke="#8DE070" stroke-width="5"/>' + (d ? '<path d="M' + X + ' ' + Y + 'L105 105" stroke="#fff" stroke-width="5"/>' : '') + '</g><circle cx="105" cy="105" r="9" fill="#0E1320" stroke="#fff" stroke-width="4"/>' + (d ? '<text x="' + (X + 42) + '" y="' + (Y + 50) + '" font-size="22" font-weight="700" fill="#fff">1 metre</text>' : '') + '<circle cx="105" cy="105" r="101" fill="none" stroke="#F6F3EA" stroke-width="3"/></svg>'; }
  Zoom.lenses = function () { return '<div class="lens"><figure>' + lens(0) + '<figcaption>They cross here</figcaption></figure><b>or</b><figure>' + lens(1) + '<figcaption>They miss by 1 metre</figcaption></figure></div>'; };
  Zoom.num = num; var Q = Zoom.prototype;
  Q.system = function (s) { this.s = s; var b = s.box, k = s.clip || [b[0] - .3, b[1] + .3, b[2] - .3, b[3] + .3], U = this.U; function far(K) { var n = Math.hypot(K.a, K.b); return [K.a * K.c / n / n + K.b / n * (b[1] > 10 ? 200 : 90), K.b * K.c / n / n - K.a / n * (b[1] > 10 ? 200 : 90)]; } var f = s.from || [far(s.A), far(s.B)]; U.A.value.set(s.A.a, s.A.b, s.A.c); U.B.value.set(s.B.a, s.B.b, s.B.c); U.oa.value.set(f[0][0], f[0][1]); U.ob.value.set(f[1][0], f[1][1]); this.len = s.from ? 10.5 : 400; U.box.value.set(b[0], b[1], b[2], b[3]); U.clip.value.set(k[0], k[1], k[2], k[3]); };

  /* what a gauge reads at (x, y), and what it must read */
  Zoom.read = function (K, x, y) { return K.f === 'y' ? { v: y, need: K.m * x + K.k } : { v: K.a * x + K.b * y, need: K.c }; };
  // below zero: only the ring and the level are compared, so both are drawn part of the way up
  Q.gauge = function (id, K, x, y, w, side, fill, show, op, s, col, lab, rw, rise, word) {
    if (op <= .01) return; if (this.day) col = id === 'A' ? this.cA : this.cB; var T = this.T, r = Zoom.read(K, x, y), split = K.f !== 'y' && K.a * x >= 0 && K.b * y >= 0 && r.need >= 0, off = K.f !== 'y' && K.a > 0 && K.b < 0 && x >= 0 && y > 0 && r.v >= 0 && r.need >= 0, R = .3 * s, top = TOP * s, mx = Math.max(Math.abs(r.need), Math.abs(r.v) / 1.32, off ? K.a * x / 1.32 : 0, 1e-6), low = Math.min(r.v, r.need), high = Math.max(r.v, r.need), span = Math.max(high - low, 4), H = low < 0 ? function (n) { return top * (.45 + .8 * (n - low) / span); } : function (n) { return Math.max(0, n / mx * top); }, gx = x + side * w, gy = y + .32 * s;
    var a = split ? K.a * x : r.v, b = split ? K.b * y : 0, f1 = ease(fill), f2 = ease(fill - 1), ok = Math.abs(r.v - r.need) < 1e-4, ring = H(r.need) * (rise == null ? 1 : rise);
    T.glass(id, gx, gy, top * 1.42, R * 1.16, op); T.hoop(id + 'b', gx, gy, .03 * s, R * 1.25, .07 * s, col, op);
    if (off) { // x − y: gold goes in up to x, then y is taken off the top. What is left is what the gauge reads
      var full = H(K.a * x), cut = full - (full - H(r.v)) * f2; T.cyl(id + '1', gx, gy, 0, f2 > 0 ? cut : full * f1, R, C.x, op); T.cyl(id + '2', gx, gy, cut, full, R, C.y, op * (f2 > 0 ? .85 - .55 * f2 : 0));
    } else T.cyl(id + '1', gx, gy, 0, H(a) * f1, R, split ? C.x : K.f === 'y' ? C.y : '#DCE6FF', op); if (split) T.cyl(id + '2', gx, gy, H(a), H(a) + (H(a + b) - H(a)) * f2, R, C.y, op);
    T.hoop(id + 'r', gx, gy, ring, R * 1.3, (.075 + .06 * show * (ok ? 1 : 0)) * s * (rw == null ? 1 : rw), col, op); T.seg(id + 'l', [x, y, .004 * s], [gx, gy, .004 * s], col, 1, op * .8, .025 * s);
    T.label(id + 'm', word || num(r.need), gx + side * R * 1.5, gy, ring, op * (lab == null ? 1 : lab), (id === 'A' ? 'A' : 'B') + (side < 0 ? ' lf' : ' rt'));
    T.label(id + 'v', (Math.abs(r.v * 100 - Math.round(r.v * 100)) < .01 ? num(r.v) : num(Math.round(r.v * 10) / 10)) + (show > .5 ? '<b class="' + (ok ? 'yes' : 'nay') + '">' + (ok ? '✓' : '✗') + '</b>' : ''), gx, gy, top * 1.42 + .3 * s, op * show, 'tag rd' + (ok ? ' good' : ''));
  };
  /* an empty hole: a dark round pit with sand thrown up around it */
  Q.hole = function (x, y, s, op) {
    if (op <= .01) return; var o = this.T._get('hole', function () {
      var g = new THREE.Group(), i, d = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ color: '#05070D', transparent: true })), c = new THREE.Mesh(new THREE.TorusGeometry(1.05, .24, 10, 44), new THREE.MeshLambertMaterial({ color: '#B8925E', transparent: true })); d.rotation.x = -Math.PI / 2; d.position.y = .01; c.rotation.x = Math.PI / 2; c.scale.z = .6; g.add(d, c);
      for (i = 0; i < 3; i++) { var m = new THREE.Mesh(new THREE.SphereGeometry(.34 - i * .05, 14, 10), new THREE.MeshLambertMaterial({ color: '#B8925E', transparent: true })); m.position.set(1.35 + Math.sin(i * 2.2) * .2, .05, .5 - i * .42); m.scale.y = .6; g.add(m); } g.children.forEach(function (k, j) { k.renderOrder = 9 + j * .1; }); return g; });
    o.position.set(x, 0, -y); o.scale.setScalar(s); o.children.forEach(function (m) { m.material.opacity = op; });
  };
  /* n football pitches (105 m by 68 m, true to the scale of the map) in two rows over the patch where 23 to 25 and 62 to 64 both
     pass. The patch is .08 square km, so about 11 of them cover it. */
  Q.pitches = function (n, op, u) {
    if (n <= 0 || op <= .01) return; var T = this.T, L = .105, W = .068, d = Math.hypot(7, 1), e = [7 / d, -1 / d], f = [1 / d, 7 / d], i, j, sh = .0354;
    function at(a, b) { return [2.94 + e[0] * a + f[0] * b, 4.08 + e[1] * a + f[1] * b, 0]; }
    for (i = 0; i < 11; i++) { var k = Math.min(1, n - i); if (k <= 0) break; var up = i > 4, c = up ? 6 : 5, a = (up ? i - 5 : i) * L - c * L / 2 + (up ? -sh : sh), b = up ? 0 : -W, g = .006, q = [at(a + g, b + g), at(a + L - g, b + g), at(a + L - g, b + W - g), at(a + g, b + W - g)], m = [at(a + L / 2, b + g), at(a + L / 2, b + W - g)];
      for (j = 0; j < 4; j++) T.seg('pt' + i + j, q[j], q[(j + 1) % 4], '#0E1320', 1, op * k, .026 * u); T.seg('pm' + i, m[0], m[1], '#0E1320', 1, op * k, .016 * u); }
  };
  Q.stone = function (x, y, s, op) {
    if (op <= .01) return; var o = this.T._get('stone', function () {
      var g = new THREE.Group(), k = new THREE.Mesh(new THREE.IcosahedronGeometry(.5, 1), new THREE.MeshLambertMaterial({ color: '#6E5A57', flatShading: true, transparent: true })), p = k.geometry.attributes.position, i; for (i = 0; i < p.count; i++) { var h = 1 + .16 * Math.sin(p.getX(i) * 9 + p.getY(i) * 7 + p.getZ(i) * 5); p.setXYZ(i, p.getX(i) * h, p.getY(i) * h, p.getZ(i) * h); } k.geometry.computeVertexNormals(); k.position.y = .3;
      var c = new THREE.Mesh(new THREE.TorusGeometry(1.05, .26, 10, 44), new THREE.MeshLambertMaterial({ color: '#4B4660', transparent: true })); c.rotation.x = Math.PI / 2; c.scale.z = .6; var d = new THREE.Mesh(new THREE.CircleGeometry(1.05, 40), new THREE.MeshBasicMaterial({ color: '#141624', transparent: true })); d.rotation.x = -Math.PI / 2; d.position.y = .01;
      var gl = new THREE.Mesh(new THREE.CircleGeometry(.8, 40), new THREE.MeshBasicMaterial({ color: '#FF9B4A', transparent: true })); gl.rotation.x = -Math.PI / 2; gl.position.y = .02; gl.userData.o = .35; g.add(d, gl, c, k); [d, gl, c, k].forEach(function (m, i) { m.renderOrder = 9 + i * .1; }); return g; });
    o.position.set(x, 0, -y); o.scale.setScalar(s); o.children.forEach(function (m) { m.material.opacity = op * (m.userData.o || 1); });
  };
  Q.tripod = function (id, x, y, dx, dy, s, op) {
    if (op <= .01) return; var o = this.T._get('tri' + id, function () { var g = new THREE.Group(), dk = new THREE.MeshLambertMaterial({ color: '#C9D5F0', transparent: true }), bl = new THREE.MeshLambertMaterial({ color: '#39445F', transparent: true }), i; for (i = 0; i < 3; i++) { var l = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .8, 6), dk); l.position.set(Math.cos(i * 2.1) * .15, .38, Math.sin(i * 2.1) * .15); l.rotation.set(Math.sin(i * 2.1) * -.38, 0, Math.cos(i * 2.1) * .38); g.add(l); } var b = new THREE.Mesh(new THREE.BoxGeometry(.3, .26, .42), bl); b.position.y = .88; var n = new THREE.Mesh(new THREE.CylinderGeometry(.1, .12, .22, 18), dk); n.rotation.x = Math.PI / 2; n.position.set(0, .88, -.3); g.add(b, n); g.traverse(function (k) { k.renderOrder = 7; }); return g; });
    o.position.set(x, 0, -y); o.rotation.y = Math.atan2(-dx, dy); o.scale.setScalar(s); o.traverse(function (k) { if (k.material) k.material.opacity = op; });
  };

  Q.draw = function (v) {
    var T = this.T, S = T.S, U = this.U, s = this.s, M = Math.pow(2, v.zl || 0), fx = v.fx == null ? s.x : v.fx, fy = v.fy == null ? s.y : v.fy, i, W = T.W || 1280, HH = T.Hh || 720;
    S.floor = S.hill = S.water = S.towers = S.dots = 0;
    var dist = S.dist = v.dist / M; S.tx = fx + (v.tx - fx) / M; S.ty = fy + (v.ty - fy) / M; S.th = (v.th || 0) / M; T.cam.near = Math.max(.002, dist * .05); T.cam.far = 400;
    var ppu = this.ppu = HH / (FOV * dist), u = 78 / ppu;   // u: one step of the first view, now
    if (s.from) { var w0 = Math.atan2(s.B.a, -s.B.b), w1 = Math.atan2(s.A.a, -s.A.b), ww = w0 + (w1 - w0) * (v.swing || 0), g0 = s.from[1]; U.B.value.set(Math.sin(ww), -Math.cos(ww), Math.sin(ww) * g0[0] - Math.cos(ww) * g0[1]); if (!v.swing) U.B.value.set(s.B.a, s.B.b, s.B.c); }
    U.mid.value.set(S.tx, S.ty); U.hf.value = dist * (v.far || 2.6); U.ppu.value = ppu; U.dpr.value = (T.dpr || 1); U.op.value.set(v.oA == null ? 1 : v.oA, v.oB == null ? 1 : v.oB); U.blur.value = v.blur || 0; U.band.value = v.band || 0; U.grid.value = v.ax || 0;
    U.la.value.set((v.gA == null ? 1 : v.gA) * this.len, (v.gB == null ? 1 : v.gB) * this.len); this.stars.visible = S.el < 40 && M < 2; this.stars.material.opacity = Math.min(1, Math.max(0, (34 - S.el) / 14));
    // numbers: along the axes from the sky, along the edge of the screen when close
    var b = s.box, ax = v.ax || 0, near = ease((v.zl - .35) / .3), st, op = ax * (1 - near), gap = v.step || 1;
    if (op > .01) { for (i = Math.ceil(b[0] / gap) * gap; i <= b[1]; i += gap) T.label('mx' + i, num(i), i, b[2] - .42 * u, 0, op, 'ax'); for (i = Math.ceil(b[2] / gap) * gap; i <= b[3]; i += gap) if (i !== b[2] || b[2] < 0) T.label('my' + i, num(i), b[0] - .22 * u, i, 0, op, 'ax lf'); var nm = v.names == null ? 1 : v.names; if (nm > .01) { T.label('mxn', v.xn || 'km across, x', v.ends ? b[1] + .5 * u : b[0] + (b[1] - b[0]) * .4, b[2] - (v.ends ? 0 : .98) * u, 0, op * nm, 'an x'); T.label('myn', v.yn || 'km up, y', b[0] - .1 * u, b[3] + .42 * u, 0, op * nm, 'an y'); } }
    op = ax * near * ease((S.el - 78) / 8);
    if (op > .01) {
      [1, .5, .2, .1, .05, .02, .01].some(function (q) { if (q * ppu < 70) return true; st = q; return false; });
      var L = v.edge == null ? 500 : v.edge, x0 = S.tx + (L + 60 - W / 2 - S.sx * W) / ppu, x1 = S.tx + (W - 20 - W / 2 - S.sx * W) / ppu, yb = S.ty - (HH / 2 - 26) / ppu, y1 = S.ty + (HH / 2 - 20) / ppu, y0 = S.ty - (HH / 2 - 60) / ppu, n = 0;
      for (i = Math.ceil(x0 / st); i * st <= x1 && n < 24; i++) T.label('ex' + n++, num(i * st), i * st, yb, 0, op, 'ax x'); n = 0;
      for (i = Math.ceil(y0 / st); i * st <= y1 && n < 24; i++) T.label('ey' + n++, num(i * st), S.tx + (L + 44 - W / 2 - S.sx * W) / ppu, i * st, 0, op, 'ax y lf');
    }
    if (v.cams > .01) { var c = s.from, k = .95 * v.cams; T.peg('Y', c[0][0] + .45, c[0][1] - .05, 0, C.A, k); T.peg('L', c[1][0] + .1, c[1][1] + .5, 0, C.B, k); this.tripod('Y', c[0][0], c[0][1], -.6, .8, 1, v.cams); this.tripod('L', c[1][0], c[1][1], -14, 2, 1, v.cams); if (M < 1.3) { T.label('nY', 'Yousef', c[0][0] + .85, c[0][1], .1, v.cams, 'A rt'); T.label('nL', 'Lina', c[1][0] + .1, c[1][1] + .95, 0, v.cams * (S.el > 60 ? 1 : 0), 'B'); T.label('nL2', 'Lina', c[1][0] + .1, c[1][1] + .5, 1.55, v.cams * (S.el > 60 ? 0 : 1), 'B'); } }
    if (v.streak > .001 && v.streak < 1.6) { // the stone falls: it is lost from sight before it lands
      var a = [17, 22, 13.5], z = [3.4, 19, 1.2], q = Math.min(1, v.streak), t0 = Math.max(0, q - .35), pt = function (k) { return [a[0] + (z[0] - a[0]) * k, a[1] + (z[1] - a[1]) * k, a[2] + (z[2] - a[2]) * k]; }, fo = 1 - ease((v.streak - .95) / .5); for (i = 0; i < 6; i++) T.seg('st' + i, pt(t0 + (q - t0) * i / 6), pt(q), i > 3 ? '#FFF3D0' : '#FFB45C', 1, fo * (.12 + i * .15), .05 + i * .024);
    }
    if (v.hole > .01) this.hole(v.hx == null ? 3 : v.hx, v.hy == null ? 4 : v.hy, .24 * u, v.hole); if (v.pit > 0) this.pitches(v.pit, 1, u);
    if (v.stone > .01) this.stone(s.x, s.y, .0125 * (v.big || 1), v.stone);
    var X = v.px, Y = v.py, gs = (v.gs || 1);
    if (v.pin > .01) { T.disc('pin', X, Y, .155 * u, v.pcol || this.edge, v.pin); T.disc('pin2', X, Y, .09 * u, v.pcol2 || '#FF6B4A', v.pin); if (v.plab) T.label('pin', v.plab, X, Y, 0, v.pin * (v.pl == null ? 1 : v.pl), (v.ga || 0) + (v.gb || 0) > .01 ? 'mid dn' : 'pt'); }
    this.gauge('A', s.A, X, Y, .7 * gs, -1, v.fA || 0, v.vA || 0, v.ga || 0, gs, C.A, v.ml, v.rw, v.rA, v.lA); this.gauge('B', s.B, X, Y, .7 * gs, 1, v.fB || 0, v.vB || 0, v.gb || 0, gs, C.B, v.ml, v.rw, v.rB, v.lB);
  };
  window.Zoom = Zoom;
})();
