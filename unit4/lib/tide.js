/* Tide: the 3D picture behind Unit 4. A clue such as 6x + 3y = 60 is a hill over a map of every pair (x, y): the height
   above a spot is 6x + 3y. Water at height 60 meets the hill along the clue's line. Used by the video, slides and game.

   var T = new Tide(canvas, { nx: 12, ny: 20, A: { a: 6, b: 3, c: 60 }, B: { a: 1, b: 1, c: 12 }, layer: div });
   Set numbers in T.S, then T.render(seconds). Both hills are scaled so their water levels sit at the same height, H.

   T.S   camera: az, el (degrees; el 90 looks straight down, az 0 has y pointing up the screen), dist, tx, ty, th (the
         point looked at, in map units and height), sx, sy (slide the picture, as a fraction of the screen)
         hill: 0 hidden to 1 shown · grow: 0 flat to 1 full height · mix: 0 clue A to 1 clue B · flat: 1 = coloured as a map
         lvl: water level, 1 = the clue's number · water: how solid the water is · wet: tint of the part under the level
         lineA, lineB: the shorelines · dots: 0 to 1, a wave of dots · towers: 0 to 1, a wave of towers · towerOp
         floor: the map itself · axes
   T.seg(id, [x, y, h], [x, y, h], colour, grow 0-1, opacity, width)   a bar in space (h in world height)
   T.tower(id, x, y, popcorn 0-1, juice 0-1, opacity)                  one tower, in two colours
   T.crab(x, y, h, turn, opacity, scale, colour, tilt) · T.flag(id, x, y, h, colour, opacity)
   T.label(id, html, x, y, h, opacity, class)                          words pinned to a place
   T.h(x, y) world height of the hill now · T.project(x, y, h) · T.pick(clientX, clientY)
   seg, tower, flag and label only last one frame: call them again before each render. */
(function () {
  'use strict';
  var H = 4, COL = { x: '#FFC94D', y: '#FF7FA8', A: '#5CC8F2', B: '#8DE070', ink: '#F6F3EA', bg: '#0E1320' };
  var FRAG_HEAD = 'precision highp float; varying vec2 p; varying float vt; uniform vec3 A, B; uniform float mixv, bend, lvl, wet, lineA, lineB, op, flatv, side, px;' +
    'uniform vec3 cA, cB; uniform vec2 N;' +
    'float ln(float f, float w){ float d = abs(f) / max(fwidth(f), 1e-5); return 1.0 - smoothstep(w - .7, w + .7, d); }' +
    'float glow(float f, float w){ float d = abs(f) / max(fwidth(f), 1e-5); return exp(-d * d / (w * w)); }';
  function v3(c) { var k = new THREE.Color(); k.setStyle(c, THREE.LinearSRGBColorSpace); return new THREE.Vector3(k.r, k.g, k.b); }

  function Tide(canvas, o) {
    o = o || {}; var T = this; T.o = o; T.nx = o.nx || 12; T.ny = o.ny || 20; T.H = H; T.canvas = canvas; T.layer = o.layer || null;
    T.A = o.A || { a: 6, b: 3, c: 60 }; T.B = o.B || { a: 1, b: 1, c: 12 };
    T.S = { az: -28, el: 34, dist: 46, tx: T.nx / 2, ty: T.ny / 2, th: 1.5, sx: 0, sy: 0, hill: 0, grow: 1, mix: 0, bend: 0, flat: 0, lvl: 0, water: 0, wet: 0, lineA: 0, lineB: 0, dots: 0, dotOp: 1, towers: 0, towerOp: 1, floor: 1, axes: 1 };
    var R; try { R = T.R = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: !!o.alpha, preserveDrawingBuffer: !!o.keep }); } catch (e) {
      var w = document.createElement('p'); w.setAttribute('role', 'alert'); w.style.cssText = 'position:fixed;left:16px;right:16px;bottom:16px;z-index:99;margin:0;background:#FBF8EF;color:#161b24;padding:16px 20px;border-radius:12px;font:700 18px/1.4 system-ui,sans-serif';
      w.textContent = 'This browser has 3D graphics turned off, so the picture can\'t show. Turn on "graphics acceleration" in the browser settings, or try Chrome, Edge or Safari on another device.'; document.body.appendChild(w); throw e;
    }
    R.setClearColor(o.bg || COL.bg, o.alpha ? 0 : 1); R.sortObjects = true;
    T.scene = new THREE.Scene(); T.cam = new THREE.PerspectiveCamera(26, 16 / 9, 1, 400);
    T.scene.add(new THREE.HemisphereLight('#ffffff', '#5a6a90', 2.1));
    var sun = new THREE.DirectionalLight('#fff3d8', 2.2); sun.position.set(-14, 26, 10); T.scene.add(sun);
    T.root = new THREE.Group(); T.scene.add(T.root);
    T._pool = {}; T._lab = {}; T.W = 0; T.setMap(T.nx, T.ny); T.setClues(T.A, T.B);
  }
  var Q = Tide.prototype;
  /* the map runs 0 to nx across and 0 to ny up; inside root x = popcorn, z = -juice, y = height */
  Q.setMap = function (nx, ny) {
    if (this.hill && this.nx === nx && this.ny === ny) return; this.nx = nx; this.ny = ny; var T = this;
    [T.hill, T.floor, T.water, T.tP, T.tJ, T.dots].forEach(function (m) { if (m) { T.root.remove(m); m.geometry.dispose(); m.material.dispose(); } });
    T.root.position.set(-nx / 2, 0, ny / 2); T._hill(); T._water(); T._grid();
  };
  Tide.COL = COL; Tide.H = H;

  Q.setClues = function (A, B) {
    this.A = A; this.B = B = B || A;
    [this.hill, this.floor].forEach(function (m) { m.material.uniforms.A.value.set(A.a, A.b, A.c); m.material.uniforms.B.value.set(B.a, B.b, B.c); });
  };
  /* how high the hill is (world units) at (x, y) with the numbers now in S */
  Q.hA = function (x, y) { return (this.A.a * x - this.S.bend * x * x * .27 + this.A.b * y) / this.A.c * H; };
  Q.hB = function (x, y) { return (this.B.a * x + this.B.b * y) / this.B.c * H; };
  Q.h = function (x, y) { var m = this.S.mix; return this.S.grow * ((1 - m) * this.hA(x, y) + m * this.hB(x, y)); };

  Q._hill = function () {
    var nx = this.nx, ny = this.ny, P = [], TP = [], SD = [];
    function quad(a, b, c, d, side) { [a, b, c, a, c, d].forEach(function (q) { P.push(q[0], 0, -q[1]); TP.push(q[2]); SD.push(side); }); }
    for (var i = 0; i < nx * 2; i++) { var u = i / 2, v = u + .5; quad([u, 0, 1], [v, 0, 1], [v, ny, 1], [u, ny, 1], 0); quad([u, 0, 0], [v, 0, 0], [v, 0, 1], [u, 0, 1], .5); }
    quad([nx, 0, 0], [nx, ny, 0], [nx, ny, 1], [nx, 0, 1], .35);
    for (i = 0; i < nx * 2; i++) { u = i / 2; v = u + .5; quad([v, ny, 0], [u, ny, 0], [u, ny, 1], [v, ny, 1], .6); }
    quad([0, ny, 0], [0, 0, 0], [0, 0, 1], [0, ny, 1], .75);
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('top', new THREE.Float32BufferAttribute(TP, 1)); g.setAttribute('sd', new THREE.Float32BufferAttribute(SD, 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(nx / 2, 0, -ny / 2), 100);
    function mat(isFloor) {
      return new THREE.ShaderMaterial({
        transparent: true, side: THREE.DoubleSide,
        uniforms: { A: { value: new THREE.Vector3(1, 1, 1) }, B: { value: new THREE.Vector3(1, 1, 1) }, mixv: { value: 0 }, bend: { value: 0 }, grow: { value: 0 }, lvl: { value: 0 }, wet: { value: 0 }, lineA: { value: 0 }, lineB: { value: 0 }, op: { value: 1 }, flatv: { value: isFloor ? 1 : 0 }, px: { value: 1 }, N: { value: new THREE.Vector2(nx, ny) }, cA: { value: v3(COL.A) }, cB: { value: v3(COL.B) } },
        vertexShader: 'attribute float top, sd; uniform vec3 A, B; uniform float mixv, grow, bend; varying vec2 p; varying float vt, vs;' +
          'void main(){ p = vec2(position.x, -position.z); vs = sd; vt = top; float h = mix((A.x*p.x - bend*.27*p.x*p.x + A.y*p.y)/A.z, (B.x*p.x + B.y*p.y)/B.z, mixv) * ' + H.toFixed(1) + ' * grow * top;' +
          'gl_Position = projectionMatrix * modelViewMatrix * vec4(position.x, h' + (isFloor ? ' - 0.03' : '') + ', position.z, 1.0); }',
        fragmentShader: FRAG_HEAD.replace(' side,', '') + 'varying float vs;' +
          'void main(){ float a = (dot(A.xy, p) - bend*.27*p.x*p.x)/A.z, b = dot(B.xy, p)/B.z, f = mix(a, b, mixv);' +
          'if (vs > 0.0) f *= vt;' +
          'vec3 dry = mix(vec3(.60,.46,.33), vec3(.96,.84,.60), smoothstep(0.0, 2.2, f));' +
          'vec3 bare = mix(vec3(.20,.27,.42), vec3(.55,.64,.80), smoothstep(0.0, 2.2, f));' +
          'vec3 deep = mix(vec3(.05,.13,.27), vec3(.13,.42,.55), smoothstep(0.0, 1.0, f));' +
          'vec3 hillc = mix(bare, f < lvl ? deep : dry, wet);' +
          'vec3 mapc = mix(vec3(.105,.14,.215), f < lvl ? vec3(.07,.17,.27) : vec3(.20,.19,.20), wet * .8);' +
          'vec3 c = mix(hillc, mapc, flatv);' +
          'if (vs == 0.0) { vec2 gd = abs(p - floor(p + .5)) / max(fwidth(p), vec2(1e-5)); float gl = 1.0 - smoothstep(px*.5 - .5, px*.5 + .7, min(gd.x, gd.y));' +
          'c = mix(c, mix(c * 1.35 + .05, vec3(.30,.38,.54), flatv), gl * .55);' +
          'float fo = (1.0 - flatv) * wet * smoothstep(.09, 0.0, abs(f - lvl)); c = mix(c, vec3(.93,.98,1.0), fo * .55);' +
          'float la = lineA * max(ln((a - 1.0), px * 3.2), .55 * glow(a - 1.0, px * 7.0)), lb = lineB * max(ln((b - 1.0), px * 3.2), .55 * glow(b - 1.0, px * 7.0));' +
          'c = mix(c, cA, la); c = mix(c, cB, lb); }' +
          'else c *= (1.0 - vs * .55);' +
          'gl_FragColor = vec4(c, op); }'
      });
    }
    this.floor = new THREE.Mesh(g, mat(true)); this.floor.renderOrder = 0;
    this.hill = new THREE.Mesh(g, mat(false)); this.hill.renderOrder = 2;
    this.root.add(this.floor, this.hill);
  };
  Q._water = function () {
    var g = new THREE.BoxGeometry(1, 1, 1); g.translate(.5, .5, -.5);
    this.water = new THREE.Mesh(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, op: { value: 0 }, N: { value: new THREE.Vector2(this.nx, this.ny) }, tint: { value: 0 } },
      vertexShader: 'varying vec3 q, n; uniform vec2 N; void main(){ n = normal; q = vec3(position.x*N.x, position.y, -position.z*N.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'precision highp float; varying vec3 q, n; uniform float t, op, tint; void main(){' +
        'float r = sin(q.x*2.1 + t*1.1 + sin(q.z*1.3 + t*.7)*1.3) * sin(q.z*1.9 - t*.9 + sin(q.x*1.1 - t*.5)*1.2);' +
        'vec3 w = mix(vec3(.16,.55,.78), vec3(.22,.66,.46), tint); vec3 c = w + .10*r + .22*smoothstep(.72, .95, r);' +
        'float a = .50; if (n.y < .5) { c = w * .8; a = .20; } if (n.y < -.5) a = 0.0; gl_FragColor = vec4(c, a*op); }'
    }));
    this.water.renderOrder = 6; this.root.add(this.water);
  };
  Q._grid = function () {
    var nx = this.nx, ny = this.ny, n = (nx + 1) * (ny + 1), box = new THREE.BoxGeometry(1, 1, 1); box.translate(0, .5, 0);
    function inst(geo, col, tr) { var m = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ color: col, transparent: !!tr }), n); m.frustumCulled = false; m.count = 0; return m; }
    this.tP = inst(box, COL.x, 1); this.tJ = inst(box, COL.y, 1); this.tP.renderOrder = this.tJ.renderOrder = 1;
    var disc = new THREE.CircleGeometry(.13, 20); disc.rotateX(-Math.PI / 2);
    this.dots = new THREE.InstancedMesh(disc, new THREE.MeshBasicMaterial({ color: '#C9D5F0', transparent: true, depthWrite: false }), n); this.dots.frustumCulled = false; this.dots.renderOrder = 1;
    this.root.add(this.tP, this.tJ, this.dots);
    this.box = box;
  };
  var M4 = new THREE.Matrix4(), V = new THREE.Vector3(), V2 = new THREE.Vector3(), QN = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0);
  function ease(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }
  Q._instances = function () {
    var S = this.S, nx = this.nx, ny = this.ny, span = nx + ny, i = 0, j = 0, d = 0, x, y, m = S.mix, A = this.A, B = this.B, w = S.towerW || .66;
    var kx = ((1 - m) * A.a / A.c + m * B.a / B.c) * H, ky = ((1 - m) * A.b / A.c + m * B.b / B.c) * H, showT = S.towers > 0 && S.towerOp > .01;
    for (x = 0; x <= nx; x++) for (y = 0; y <= ny; y++) {
      if (showT) {
        var g = S.towers >= 1 ? 1 : ease((S.towers * 1.5 - (x + y) / span) / .5), hp = kx * x * g, hj = ky * y * g;
        if (hp > .001) { M4.makeScale(w, hp, w); M4.setPosition(x, 0, -y); this.tP.setMatrixAt(i++, M4); }
        if (hj > .001) { M4.makeScale(w, hj, w); M4.setPosition(x, hp, -y); this.tJ.setMatrixAt(j++, M4); }
      }
      if (S.dots > 0) { var s = S.dots >= 1 ? 1 : ease((S.dots * 1.5 - (x + y) / span) / .5); if (s > .01) { M4.makeScale(s, 1, s); M4.setPosition(x, .02, -y); this.dots.setMatrixAt(d++, M4); } }
    }
    this.tP.count = i; this.tJ.count = j; this.dots.count = d; this.dots.material.opacity = S.dotOp * .8;
    [this.tP, this.tJ].forEach(function (t) { t.instanceMatrix.needsUpdate = true; t.material.opacity = S.towerOp; t.material.depthWrite = S.towerOp > .5; }); this.dots.instanceMatrix.needsUpdate = true;
  };

  /* ---------- things that last one frame ---------- */
  Q._get = function (id, make) { var o = this._pool[id]; if (!o) { o = this._pool[id] = make(); this.root.add(o); } o.visible = true; o._live = true; return o; };
  function lam(col) { return new THREE.MeshLambertMaterial({ color: col, transparent: true }); }
  Q.seg = function (id, a, b, col, grow, op, w) {
    if (op <= .01 || grow <= .001) return; var T = this;
    var o = T._get('s:' + id, function () { var g = new THREE.CylinderGeometry(1, 1, 1, 12); g.translate(0, .5, 0); var m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: col, transparent: true })); m.renderOrder = 8; return m; });
    V.set(a[0], a[2], -a[1]); V2.set(b[0], b[2], -b[1]).sub(V); var L = V2.length() * grow; if (L < 1e-4) { o.visible = false; return; }
    o.position.copy(V); o.quaternion.setFromUnitVectors(UP, V2.normalize()); o.scale.set(w || .09, L, w || .09); o.material.opacity = op; o.material.color.set(col);
  };
  Q.tower = function (id, x, y, p, j, op) {
    if (op <= .01) return; var T = this, S = T.S, m = S.mix, hp = ((1 - m) * T.A.a / T.A.c + m * T.B.a / T.B.c) * H * x * p, hj = ((1 - m) * T.A.b / T.A.c + m * T.B.b / T.B.c) * H * y * j;
    var o = T._get('t:' + id, function () { var g = new THREE.Group(); g.a = new THREE.Mesh(T.box, lam(COL.x)); g.b = new THREE.Mesh(T.box, lam(COL.y)); g.add(g.a, g.b); g.a.renderOrder = g.b.renderOrder = 1; return g; });
    o.position.set(x, 0, -y); o.a.visible = hp > .001; o.b.visible = hj > .001; o.a.scale.set(.68, Math.max(hp, .001), .68); o.b.scale.set(.68, Math.max(hj, .001), .68); o.b.position.y = hp; o.a.material.opacity = o.b.material.opacity = op;
  };
  Q.flag = function (id, x, y, h, col, op, bare) {
    if (op <= .01) return;
    var o = this._get('f:' + id, function () {
      var g = new THREE.Group(), pole = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, 1.7, 8), lam('#ffffff')), s = new THREE.Shape(); pole.position.y = .85;
      s.moveTo(0, 0); s.lineTo(.95, -.3); s.lineTo(0, -.62); var f = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide, transparent: true })); f.position.y = 1.7;
      var b = new THREE.Mesh(new THREE.SphereGeometry(.17, 16, 12), new THREE.MeshBasicMaterial({ color: col, transparent: true })); g.f = f; g.add(pole, f, b); g.traverse(function (k) { k.renderOrder = 9; }); return g;
    });
    o.position.set(x, h, -y); o.traverse(function (k) { if (k.material) k.material.opacity = op; }); o.f.visible = !bare;
  };
  Tide.makeCrab = function (col) {
    var g = new THREE.Group(), red = new THREE.MeshLambertMaterial({ color: col || '#FF6B4A' }), wht = new THREE.MeshLambertMaterial({ color: '#ffffff' }), blk = new THREE.MeshBasicMaterial({ color: '#131722' });
    function s(r, m, x, y, z, sx, sy, sz) { var k = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), m); k.position.set(x, y, z); k.scale.set(sx || 1, sy || 1, sz || 1); g.add(k); return k; }
    s(.36, red, 0, .3, 0, 1.15, .72, .9);
    [-1, 1].forEach(function (d) {
      s(.045, red, d * .13, .6, .16, 1, 2.6, 1); s(.105, wht, d * .13, .74, .17); s(.052, blk, d * .13, .75, .26);
      var arm = s(.07, red, d * .42, .38, .2, 1.4, 1, 1); arm.rotation.z = d * .6;
      s(.15, red, d * .56, .52, .24, .85, 1.1, .7); s(.07, red, d * .5, .68, .26, .6, 1.4, .6); s(.07, red, d * .64, .67, .26, .6, 1.2, .6);
      for (var i = 0; i < 3; i++) { var l = s(.05, red, d * .42, .13, -.18 + i * .16, 2.6, .9, 1); l.rotation.z = -d * .7; }
    });
    return g;
  };
  Tide.makeHat = function (k) {
    var g = new THREE.Group(); function m(geo, c, x, y, z) { var q = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: c })); q.position.set(x || 0, y || 0, z || 0); g.add(q); return q; }
    if (k === 'cap') { m(new THREE.SphereGeometry(.2, 18, 10, 0, 6.3, 0, 1.57), '#2F7BFF', 0, .55, 0); m(new THREE.CylinderGeometry(.17, .17, .03, 18), '#1C55C9', 0, .56, .17); }
    if (k === 'shades') { [-1, 1].forEach(function (d) { m(new THREE.BoxGeometry(.2, .13, .05), '#131722', d * .13, .75, .29); }); m(new THREE.BoxGeometry(.12, .03, .04), '#131722', 0, .77, .29); }
    if (k === 'party') { m(new THREE.ConeGeometry(.17, .42, 20), '#FF4FA0', 0, .78, -.05); m(new THREE.SphereGeometry(.06, 10, 8), '#FFE066', 0, 1.01, -.05); }
    if (k === 'top') { m(new THREE.CylinderGeometry(.27, .27, .04, 24), '#1A1E2B', 0, .56, -.05); m(new THREE.CylinderGeometry(.17, .17, .32, 24), '#1A1E2B', 0, .73, -.05); m(new THREE.CylinderGeometry(.175, .175, .06, 24), '#FF6B4A', 0, .61, -.05); }
    if (k === 'crown') { m(new THREE.CylinderGeometry(.2, .18, .12, 24), '#FFC21F', 0, .6, -.05); for (var i = 0; i < 6; i++) m(new THREE.ConeGeometry(.055, .14, 8), '#FFC21F', .18 * Math.cos(i * 1.047), .72, -.05 + .18 * Math.sin(i * 1.047)); m(new THREE.SphereGeometry(.04, 8, 8), '#FF4F6D', 0, .6, .15); }
    g.traverse(function (q) { q.renderOrder = 8; }); return g;
  };
  Q.crab = function (x, y, h, turn, op, scale, col, tilt) {
    if (op <= .01) return;
    var o = this._get('crab' + (col || ''), function () { var g = Tide.makeCrab(col); g.traverse(function (k) { k.renderOrder = 7; }); return g; });
    o.position.set(x, h, -y); o.rotation.set(tilt || 0, turn || 0, 0); o.scale.setScalar((scale || 1) * op);
    if (!col && (this.hat || '') !== (o.hat || '')) { if (o.hg) o.remove(o.hg); o.hat = this.hat; o.hg = this.hat ? Tide.makeHat(this.hat) : null; if (o.hg) o.add(o.hg); }
  };
  function clamp01(q) { return Math.max(0, Math.min(1, q)); }
  Q.label = function (id, html, x, y, h, op, cls) {
    var L = this.layer; if (!L) return; var o = this._lab[id];
    if (!o) { o = this._lab[id] = { el: document.createElement('div') }; L.appendChild(o.el); }
    if (o.html !== html) { o.el.innerHTML = html; o.html = html; }
    var c = 'tl ' + (cls || ''); if (o.cls !== c) { o.el.className = c; o.cls = c; }
    o.live = true; o.at = [x, y, h]; o.op = op;
  };

  /* ---------- camera and drawing ---------- */
  Q.size = function (w, h, dpr) { if (this.W === w && this.Hh === h && this.dpr === dpr) return; this.W = w; this.Hh = h; this.dpr = dpr; this.R.setPixelRatio(dpr); this.R.setSize(w, h, false); this.cam.aspect = w / h; };
  Q._camera = function () {
    var S = this.S, c = this.cam, az = S.az * Math.PI / 180, el = Math.min(S.el, 89.95) * Math.PI / 180, tx = S.tx - this.nx / 2, tz = -(S.ty - this.ny / 2);
    c.position.set(tx + S.dist * Math.cos(el) * Math.sin(az), S.th + S.dist * Math.sin(el), tz + S.dist * Math.cos(el) * Math.cos(az));
    c.up.set(-Math.sin(az), 0, -Math.cos(az)); if (S.el < 60) c.up.set(0, 1, 0); else { var k = ease((S.el - 60) / 25); c.up.set(-Math.sin(az) * k, 1 - k, -Math.cos(az) * k).normalize(); }
    c.lookAt(tx, S.th, tz);
    c.setViewOffset(this.W, this.Hh, -S.sx * this.W, S.sy * this.Hh, this.W, this.Hh); c.updateMatrixWorld();
  };
  Q.project = function (x, y, h) { V.set(x - this.nx / 2, h || 0, -(y - this.ny / 2)).project(this.cam); return [(V.x + 1) / 2 * this.W, (1 - V.y) / 2 * this.Hh, V.z]; };
  /* the spot (x, y) on the hill (or on the map, when the hill is hidden) under a point of the screen */
  Q.pick = function (cx, cy) {
    var r = this.canvas.getBoundingClientRect(), S = this.S, g = S.hill > .5 ? 1 : 0, c = this.cam;
    V.set((cx - r.left) / r.width * 2 - 1, 1 - (cy - r.top) / r.height * 2, .5).unproject(c).sub(c.position).normalize();
    var ox = c.position.x + this.nx / 2, oy = c.position.y, oz = -c.position.z + this.ny / 2, dx = V.x, dy = V.y, dz = -V.z, kx = g * (this.h(1, 0)), ky = g * (this.h(0, 1));
    var t = (kx * ox + ky * oz - oy) / (dy - kx * dx - ky * dz); return { x: ox + t * dx, y: oz + t * dz };
  };
  Q.render = function (time) {
    var S = this.S, T = this, k, pxs = this.dpr * Math.max(.6, this.Hh / 720);
    [[this.floor, 1], [this.hill, 0]].forEach(function (q) {
      var u = q[0].material.uniforms; u.mixv.value = S.mix; u.bend.value = S.bend; u.grow.value = q[1] ? 0 : S.grow; u.lvl.value = S.lvl; u.wet.value = S.wet; u.lineA.value = S.lineA; u.lineB.value = S.lineB; u.px.value = pxs; u.flatv.value = q[1] ? 1 : S.flat; u.op.value = q[1] ? S.floor : S.hill; q[0].material.depthWrite = q[1] ? true : S.hill > .5;
    });
    this.floor.visible = S.floor > .01; this.hill.visible = S.hill > .01;
    var wh = S.lvl * H * S.grow; this.water.visible = S.water > .01 && wh > .02; this.water.scale.set(this.nx + .14, Math.max(wh, .001), this.ny + .14); this.water.position.set(-.07, 0, .07); this.water.material.uniforms.t.value = time || 0; this.water.material.uniforms.op.value = S.water; this.water.material.uniforms.tint.value = S.mix;
    this._instances(); this._camera();
    for (k in this._pool) { var o = this._pool[k]; if (!o._live) o.visible = false; o._live = false; }
    this.R.render(this.scene, this.cam);
    for (k in this._lab) { var L = this._lab[k]; if (!L.live || L.op <= .01) { if (L.el.style.display !== 'none') L.el.style.display = 'none'; } else { var q = this.project(L.at[0], L.at[1], L.at[2]); L.el.style.display = ''; L.el.style.opacity = L.cls.indexOf(' an') > 0 ? L.op * clamp01((Math.min(q[0] - 40, this.W - 40 - q[0], q[1] - 12, this.Hh - 12 - q[1])) / 16) : L.op; /* axis names fade before the frame cuts them */ L.el.style.transform = 'translate(' + q[0].toFixed(1) + 'px,' + q[1].toFixed(1) + 'px) ' + (L.cls.indexOf(' pt') > 0 ? 'translate(13px,-108%)' : L.cls.indexOf(' lf') > 0 ? 'translate(-100%,-50%)' : L.cls.indexOf(' rt') > 0 ? 'translate(0,-50%)' : 'translate(-50%,-50%)'); } L.live = false; }
  };
  /* numbers along both axes; xs, ys: how often to write one */
  Q.axisLabels = function (op, xn, yn, xs, ys) {
    var i; if (op <= .01) return; xs = xs || 2; ys = ys || 4;
    this.label('ax0', '0', yn ? -.55 : 0, yn ? -.55 : -.85, 0, op, 'ax');
    for (i = xs; i <= this.nx; i += xs) this.label('ax' + i, String(i), i, -.85, 0, op, 'ax');
    for (i = ys; i <= this.ny; i += ys) this.label('ay' + i, String(i), -.45, i, 0, op, 'ax lf');
    if (xn) this.label('axn', xn, this.nx / 2, -2.3, 0, op, 'an x'); if (yn) this.label('ayn', yn, this.S.el > 75 ? -2.1 : -1.5, this.ny / 2, 0, op, 'an y lf');
  };
  /* the height ruler, at the back left corner where nothing else is. unit: 'SAR'; c: the clue's number */
  Q.ruler = function (op, c, unit) {
    if (op <= .01) return; var S = this.S, y = this.ny, i, lv = S.lvl > .02 && S.water > .02;
    this.seg('rul', [0, y, 0], [0, y, H * 2.15], '#C9D5F0', 1, op, .05);
    for (i = 1; i <= 4; i++) { var h = H * i / 2; this.seg('rt' + i, [0, y, h], [-.45, y, h], '#C9D5F0', 1, op, .05); if (!(lv && Math.abs(H * S.lvl - h) < .9)) this.label('rl' + i, String(c * i / 2), -.7, y, h, op, 'ax lf'); }
    if (lv) this.label('rlv', Math.round(c * S.lvl) + ' ' + unit, -.6, y, H * S.lvl, op, 'tag good lf');
  };
  /* an outline of the water level before the water is there */
  Q.level = function (op, col) { var n = this.nx, m = this.ny, T = this; [[0, 0, n, 0], [n, 0, n, m], [n, m, 0, m], [0, m, 0, 0]].forEach(function (q, i) { T.seg('lvl' + i, [q[0], q[1], H], [q[2], q[3], H], col, 1, op, .06); }); };
  /* one slice through the hill at juice = y0: the slope (gold), the flat water (blue) and the point where they meet.
     from: the points already found, from y = 0 back to y0, stay behind as a trail with a dot every `every` steps */
  Q.slice = function (y0, op, every) {
    if (op <= .01) return; var T = this, A = T.A, nx = T.nx, x0 = (A.c - A.b * y0) / A.a, i, f = function (y) { return (A.c - A.b * y) / A.a; }; if (x0 < 0) x0 = 0;
    T.seg('slS', [0, y0, T.hA(0, y0)], [nx, y0, T.hA(nx, y0)], COL.x, 1, op, .13); T.seg('slW', [0, y0, H], [nx, y0, H], COL.A, 1, op, .13);
    T.seg('slL', [0, y0, 0], [0, y0, H], '#C9D5F0', 1, op * .55, .05); T.seg('slP', [x0, y0, 0], [x0, y0, H], '#ffffff', 1, op * .8, .06);
    if (y0 > .05) T.seg('slT', [f(0), 0, H], [x0, y0, H], COL.A, 1, op, .15);
    for (i = 0; i <= y0 + .01; i += every || 4) T.seg('slD' + i, [f(i), i, H - .16], [f(i), i, H + .16], '#ffffff', 1, op, .2);
    T.seg('slX', [x0, y0, H - .24], [x0, y0, H + .24], '#ffffff', 1, op, .3);
  };
  window.Tide = Tide;
})();
