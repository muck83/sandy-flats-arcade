/* Lesson 14's picture, drawn on top of lib/tide.js. A rule such as 6x + 3y ≤ 60 is an edge (solid or dashed) and one side of it.
   var P = Land(T); then, for every frame: set T.S, P.draw({ ... }), T.render(t).
     A, B       the rules: { a, b, c, op: '<=' '<' '>=' '>' } meaning ax + by op c (either may be missing)
     cA, cB     0 to 1: stripes over the allowed side. A leans / and B leans \\, as in the notes, so the overlap is a net
     spA, spB   the stripes spread out from (ox, oy) this far, and stop at the edge (99: everywhere)
     lA, lB     the edges · dA, dB: 0 solid to 1 dashed (left out: read from the sign)
     wr         0 to 1: broken orange stripes over the side that rule A does NOT allow: a mistake, drawn
     both       0 to 1: light up the ground that both rules allow, and dim the rest
     isle       0 to 1: the island. gr: 0 flat map to 1 land · ra, rb: 0 to 1, each rule's flood comes in and stops at its edge.
                A flood always takes what is NOT allowed. Dry land is sand at every height, with a pale rim; green is only rule B
     sl, slB, cap   how steep the land is on each side, and how high · bright: 1 in the game, 0 on dark pages
   The stripes and edges lie on Tide's hill when S.hill is on, and on the island when isle is on.
   P.h(x, y) height of the island · P.tent(id, x, y, h, op, turn, tilt, scale) · P.ring(id, x, y, h, r, colour, op)
   P.grid(op, x numbers, y numbers) numbers on the grid lines of a close-up, seen from above
   P.ok(rule, x, y) is the rule true there · P.solve(A, B) the crossing point */
window.Land = function (T) {
  'use strict';
  var TOP = .75, LOW = -1.25, COL = Tide.COL, P = {}, v = {};
  function lin(c) { var k = new THREE.Color(); k.setStyle(c, THREE.LinearSRGBColorSpace); return new THREE.Vector3(k.r, k.g, k.b); }
  var V3 = THREE.Vector3, U = { N: { value: new THREE.Vector2(1, 1) }, A: { value: new V3() }, B: { value: new V3() }, sA: { value: 0 }, sB: { value: 0 }, cA: { value: 0 }, cB: { value: 0 }, spA: { value: 99 }, spB: { value: 99 }, O: { value: new THREE.Vector2() }, lA: { value: 0 }, lB: { value: 0 }, dA: { value: 0 }, dB: { value: 0 }, both: { value: 0 }, wr: { value: 0 }, ra: { value: 0 }, rb: { value: 0 }, gr: { value: 0 }, cap: { value: 2.6 }, sl: { value: .5 }, slB: { value: .5 }, px: { value: 1 }, t: { value: 0 }, bright: { value: 0 }, op: { value: 0 }, kA: { value: lin(COL.A) }, kB: { value: lin(COL.B) }, HK: { value: new V3() } };
  var HEAD = 'precision highp float; uniform vec2 N, O; uniform vec3 A, B, kA, kB; uniform float sA, sB, cA, cB, spA, spB, lA, lB, dA, dB, both, wr, ra, rb, gr, cap, sl, slB, px, t, bright, op;' +
    'float dist(vec3 R, float s, vec2 p){ return s * (dot(R.xy, p) - R.z) / max(length(R.xy), 1e-4); }' +
    'float land(vec2 p){ float a = sA == 0.0 ? 9.0 : mix(' + TOP + ', dist(A, sA, p) * sl, ra), b = sB == 0.0 ? 9.0 : mix(' + TOP + ', dist(B, sB, p) * slB, rb); return clamp(min(min(a, b), max(' + TOP + ', cap * max(ra, rb))), ' + LOW + ', cap) * gr; }';
  var RULES = 'float edge(vec3 R, vec2 p, float dash, float w){ float L = length(R.xy), d = abs(dot(R.xy, p) - R.z) / max(fwidth(dot(R.xy, p)), 1e-5), al = dot(vec2(-R.y, R.x), p) / max(L, 1e-4);' +
    'float g = abs(fract(al / 1.1) - .5); float on = mix(1.0, smoothstep(.27, .24, g), dash); return (1.0 - smoothstep(w - .7, w + .7, d)) * on; }' +
    'float stripe(float q){ float f = abs(fract(q) - .5), w = fwidth(q); return smoothstep(.2 + w, .2 - w, f); }' +
    'vec4 over(vec4 a, vec3 c, float o){ return vec4(mix(a.rgb, c, o / max(a.a + o - a.a * o, 1e-4)), a.a + o - a.a * o); }' +
    'vec4 rules(vec2 p){ vec4 q = vec4(0.0); float iA = step(0.0, dist(A, sA, p)), iB = step(0.0, dist(B, sB, p)), k = bright > .5 ? .8 : 1.0;' +
    'float a = cA * iA * step(distance(p, O), spA), b = cB * iB * step(distance(p, O), spB), sc = ' + '10.0 / min(N.x, 12.0) * 1.25;' +
    'float two = iA * iB * both; q = over(q, vec3(.03,.05,.10), (1.0 - iA * iB) * both * .55); a *= 1.0 - both * (1.0 - iB) * .6; b *= 1.0 - both * (1.0 - iA) * .6;' +
    'vec3 fA = mix(kA, vec3(.05,.50,.80), bright), fB = mix(kB, vec3(.22,.62,.12), bright); q = over(q, fA, a * (.16 + .5 * stripe((p.x - p.y) * .55 * sc)) * k); q = over(q, fB, b * (.16 + .5 * stripe((p.x + p.y) * .55 * sc)) * k); q = over(q, vec3(1.0, .98, .88), two * .3); q = over(q, vec3(1.0, .54, .36), wr * (1.0 - iA) * (.08 + .8 * stripe((p.x - p.y) * .55 * sc) * step(.4, fract((p.x + p.y) * .42 * sc))));' +
    'float w = px * 3.0; q = over(q, kA, lA * .3 * exp(-pow(abs(dot(A.xy, p) - A.z) / max(fwidth(dot(A.xy, p)), 1e-5) / (px * 8.0), 2.0)) * (1.0 - dA)); q = over(q, kB, lB * .3 * exp(-pow(abs(dot(B.xy, p) - B.z) / max(fwidth(dot(B.xy, p)), 1e-5) / (px * 8.0), 2.0)) * (1.0 - dB));' +
    'vec3 eA = mix(kA, vec3(.02,.36,.60), bright), eB = mix(kB, vec3(.12,.46,.08), bright); q = over(q, eA, lA * edge(A, p, dA, w)); q = over(q, eB, lB * edge(B, p, dB, w)); return q; }';
  /* a fine sheet from (0, 0) to (1, 1), with walls that go down to the sea bed */
  function sheet(n, walls) {
    var g = [], q = [], i, j; function quad(a, b, c, d, w) { [a, b, c, a, c, d].forEach(function (k) { g.push(k[0], k[2] == null ? 1 : k[2], k[1]); q.push(w); }); }
    for (i = 0; i < n; i++) for (j = 0; j < n; j++) quad([i / n, j / n], [(i + 1) / n, j / n], [(i + 1) / n, (j + 1) / n], [i / n, (j + 1) / n], 0);
    if (walls) for (i = 0; i < n; i++) { var u = i / n, z = (i + 1) / n; quad([u, 0, 0], [z, 0, 0], [z, 0, 1], [u, 0, 1], .30); quad([1, u, 0], [1, z, 0], [1, z, 1], [1, u, 1], .45); quad([0, z, 0], [0, u, 0], [0, u, 1], [0, z, 1], .5); quad([z, 1, 0], [u, 1, 0], [u, 1, 1], [z, 1, 1], .5); }
    var G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(g, 3)); G.setAttribute('wall', new THREE.Float32BufferAttribute(q, 1)); G.boundingSphere = new THREE.Sphere(new V3(), 1e4); return G;
  }
  function mat(vs, fs, o) { return new THREE.ShaderMaterial(Object.assign({ transparent: true, side: THREE.DoubleSide, uniforms: Object.assign({}, U, { op: { value: 0 } }), vertexShader: HEAD.replace('precision highp float;', '') + 'attribute float wall; varying vec2 p; varying float w, y; uniform vec3 HK; ' + vs, fragmentShader: HEAD + RULES + 'varying vec2 p; varying float w, y; ' + fs }, o || {})); }
  var one = sheet(1, 0), wall1 = sheet(1, 1), MAX = 600, land = new THREE.BufferGeometry();
  land.setAttribute('position', new THREE.BufferAttribute(new Float32Array(MAX * 3), 3).setUsage(THREE.DynamicDrawUsage)); land.setAttribute('wall', new THREE.BufferAttribute(new Float32Array(MAX), 1).setUsage(THREE.DynamicDrawUsage));
  /* the land is made of flat faces: cut the map where one face meets the next, so that every ridge and coast is sharp */
  function cut(L, f) { var o = []; L.forEach(function (p, i) { var q = L[(i + 1) % L.length], a = f(p), b = f(q); if (a >= 0) o.push(p); if ((a > 0 && b < 0) || (a < 0 && b > 0)) { var k = a / (a - b); o.push([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]); } }); return o; }
  function build() {
    var nx = T.nx, ny = T.ny, all = [[0, 0], [nx, 0], [nx, ny], [0, ny]], pos = land.attributes.position, wal = land.attributes.wall, n = 0, ra = U.ra.value, rb = U.rb.value, cap = U.cap.value;
    function side(r, k, sl) { var s = sgn(r), L = s ? Math.hypot(r.a, r.b) : 1; return function (p) { return !s ? 9 : TOP + (s * (r.a * p[0] + r.b * p[1] - r.c) / L * sl - TOP) * k; }; }
    var a = side(v.A, ra, U.sl.value), b = side(v.B, rb, U.slB.value), M = Math.min(cap, Math.max(TOP, cap * Math.max(ra, rb)));
    function put(x, y, h, w) { if (n >= MAX) return; pos.setXYZ(n, x, h, y); wal.setX(n++, w); }
    function face() { var L = all; [].forEach.call(arguments, function (f) { if (L.length) L = cut(L, f); }); if (L.length < 3) return; for (var i = 1; i < L.length - 1; i++) { put(L[0][0], L[0][1], 1, 0); put(L[i][0], L[i][1], 1, 0); put(L[i + 1][0], L[i + 1][1], 1, 0); }
      L.forEach(function (p, i) { var q = L[(i + 1) % L.length], e = 1e-6, w = p[1] < e && q[1] < e ? .3 : p[0] < e && q[0] < e ? .5 : p[0] > nx - e && q[0] > nx - e ? .45 : p[1] > ny - e && q[1] > ny - e ? .5 : 0; if (w) { put(p[0], p[1], 0, w); put(q[0], q[1], 0, w); put(q[0], q[1], 1, w); put(p[0], p[1], 0, w); put(q[0], q[1], 1, w); put(p[0], p[1], 1, w); } }); }
    face(function (p) { return M - a(p); }, function (p) { return b(p) - a(p); }, function (p) { return a(p) - LOW; }); face(function (p) { return M - b(p); }, function (p) { return a(p) - b(p); }, function (p) { return b(p) - LOW; });
    face(function (p) { return a(p) - M; }, function (p) { return b(p) - M; }); face(function (p) { return LOW - a(p); }); face(function (p) { return a(p) - LOW; }, function (p) { return LOW - b(p); });
    pos.needsUpdate = wal.needsUpdate = true; land.setDrawRange(0, n);
  }
  // stripes and edges on Tide's hill, or on its flat map
  var cover = new THREE.Mesh(one, mat('void main(){ p = position.xz * N; w = 0.0; y = HK.x * p.x + HK.y * p.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(p.x, y + .02, -p.y, 1.0); }',
    'void main(){ vec4 q = rules(p); gl_FragColor = vec4(q.rgb, q.a * op); }', { depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }));
  var isle = new THREE.Mesh(land, mat('void main(){ p = position.xz; w = wall; float h = land(p); y = mix(' + LOW + ' * gr - .12, h, position.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(p.x, y, -p.y, 1.0); }',
    'void main(){ float h = land(p), e = .06; vec2 g = vec2(land(p + vec2(e, 0)) - land(p - vec2(e, 0)), land(p + vec2(0, e)) - land(p - vec2(0, e))) / (2.0 * e); float sh = clamp(.86 + dot(normalize(vec3(-g, 1.0)), normalize(vec3(-.55, -.35, .55))) * .28, .55, 1.2);' +
    'vec3 sand = mix(vec3(.80,.66,.44), vec3(1.0,.89,.62), bright), high = mix(vec3(.94,.81,.57), vec3(1.0,.95,.76), bright), rock = mix(vec3(.36,.30,.26), vec3(.72,.55,.36), bright), bed = mix(vec3(.10,.22,.34), vec3(.45,.72,.74), bright);' +
    'vec3 c = mix(sand, high, smoothstep(.5, 2.4, h)); float rd = h / max(length(g), .04); c = mix(c, vec3(1.0,.98,.90), step(.01, h) * smoothstep(.34, .2, rd) * smoothstep(0.0, .6, max(ra, rb)) * .85); if (gr < .5) c = mix(mix(vec3(.13,.17,.26), vec3(1.0,.93,.74), bright), c, gr * 2.0); c = mix(c, bed, smoothstep(.0, -.5, h)); c *= mix(1.0, sh, gr);' +
    'if (w > 0.0) { c = mix(rock, bed, smoothstep(.02, -.1, y)) * (1.05 - w * .5); gl_FragColor = vec4(c, op); return; }' +
    'vec2 gd = abs(p - floor(p + .5)) / max(fwidth(p), vec2(1e-5)); float gl = 1.0 - smoothstep(px * .5 - .5, px * .5 + .7, min(gd.x, gd.y)); c = mix(c, mix(c * 1.3 + .06, c * .72, bright), gl * .6);' +
    'vec4 q = rules(p); c = mix(c, q.rgb, q.a); gl_FragColor = vec4(c, op); }'));
  // the floods: blue where rule A is broken, green where only rule B is
  var sea = new THREE.Mesh(wall1, mat('void main(){ p = position.xz * N; w = wall; vec2 o = (position.xz - .5) * .14; float h = min(land(p), 0.0); y = position.y > .5 ? 0.0 : (wall > 0.0 ? ' + LOW + ' * gr - .12 : 0.0); gl_Position = projectionMatrix * modelViewMatrix * vec4(p.x + o.x, y, -(p.y + o.y), 1.0); }',
    'void main(){ float h = land(clamp(p, vec2(0.0), N)); if (w == 0.0 && h > .02) discard; if (w > 0.0 && y > .001) discard; float dep = clamp(-h / .9, 0.0, 1.0), fa = sA != 0.0 && dist(A, sA, p) < 0.0 ? step(.001, ra) : 0.0;' +
    'float r = sin(p.x * 2.3 + t * 1.1 + sin(p.y * 1.5 + t * .7) * 1.3) * sin(p.y * 2.1 - t * .9 + sin(p.x * 1.2 - t * .5) * 1.2);' +
    'vec3 bl = mix(vec3(.13,.46,.70), vec3(.12,.66,.90), bright), gn = mix(vec3(.16,.52,.36), vec3(.20,.78,.62), bright); vec3 c = mix(gn, bl, smoothstep(0.0, .15, fa)) + .06 * r + .16 * smoothstep(.75, .96, r); float a = .62 + .24 * dep;' +
    'if (w > 0.0) { if (h > 0.0) discard; c *= .8; a = .45; } else { float f = smoothstep(-.11 - .03 * sin(t * 1.6 + p.x + p.y), 0.0, h); c = mix(c, vec3(1.0), f * .8); a = mix(a, .95, f);' +
    'float ew = px * 3.0; vec3 eA = mix(kA, vec3(.02,.30,.52), bright), eB = mix(kB, vec3(.08,.38,.06), bright); float la = lA * edge(A, p, dA, ew), lb = lB * edge(B, p, dB, ew); c = mix(c, eA, la * .9); a = max(a, la); c = mix(c, eB, lb * .9); a = max(a, lb); }' +
    'gl_FragColor = vec4(c, a * op); }', { depthWrite: false }));
  cover.renderOrder = 7; isle.renderOrder = 1; sea.renderOrder = 6; [cover, isle, sea].forEach(function (m) { m.frustumCulled = false; T.root.add(m); });
  function num(q, d) { return q == null ? d : q; }
  function sgn(r) { return !r ? 0 : r.op[0] === '<' ? -1 : 1; }
  P.ok = function (r, x, y) { var q = Math.round((r.a * x + r.b * y - r.c) * 1e6) / 1e6; return r.op === '<=' ? q <= 0 : r.op === '<' ? q < 0 : r.op === '>=' ? q >= 0 : q > 0; };
  P.solve = function (A, B) { var d = A.a * B.b - A.b * B.a; return d ? [(A.c * B.b - A.b * B.c) / d, (A.a * B.c - A.c * B.a) / d] : null; };
  P.h = function (x, y) { function one(r, s, k, sl) { return !s ? 9 : TOP + ((s * (r.a * x + r.b * y - r.c) / Math.hypot(r.a, r.b)) * sl - TOP) * k; } var k = Math.max(num(v.ra, 0), num(v.rb, 0)); return Math.max(LOW, Math.min(num(v.cap, 2.6), one(v.A, sgn(v.A), num(v.ra, 0), num(v.sl, .5)), one(v.B, sgn(v.B), num(v.rb, 0), num(v.slB, num(v.sl, .5))), Math.max(TOP, num(v.cap, 2.6) * k))) * num(v.gr, 0); };
  P.tent = function (id, x, y, h, op, turn, tilt, s) {
    if (op <= .01) return; var o = T._get('tent:' + id, function () {
      var g = new THREE.Group(), i; function tri(pts, c) { var b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute([].concat.apply([], pts), 3)); b.computeVertexNormals(); var m = new THREE.Mesh(b, new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide, transparent: true })); g.add(m); }
      var a = [-.62, 0, .72], b = [.62, 0, .72], c = [0, .95, .72], d = [-.62, 0, -.72], e = [.62, 0, -.72], f = [0, .95, -.72]; tri([a, d, f, a, f, c], '#FF7A45'); tri([b, c, f, b, f, e], '#F2562B'); tri([d, e, f], '#E0481F'); tri([a, [-.2, 0, .72], c], '#FFB03A'); tri([[.2, 0, .72], b, c], '#FFB03A'); tri([[-.2, 0, .71], [.2, 0, .71], c], '#4A2415');
      var pole = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .75, 8), new THREE.MeshLambertMaterial({ color: '#ffffff', transparent: true })); pole.position.set(0, 1.25, .1); g.add(pole); tri([[0, 1.62, .1], [.5, 1.46, .1], [0, 1.3, .1]], '#FFD21F'); g.traverse(function (k) { k.renderOrder = 8; }); return g;
    });
    o.position.set(x, h, -y); o.rotation.set(0, turn || 0, tilt || 0); o.scale.setScalar(s || 1); o.traverse(function (k) { if (k.material) k.material.opacity = op; });
  };
  P.ring = function (id, x, y, h, r, col, op, w) { if (op <= .01) return; for (var i = 0; i < 24; i++) { var a = i / 24 * 6.2832, b = (i + 1) / 24 * 6.2832; T.seg(id + i, [x + r * Math.cos(a), y + r * Math.sin(a), h], [x + r * Math.cos(b), y + r * Math.sin(b), h], col, 1, op, w || .07); } };
  /* axes for a small map: numbers close to the edge, the letters at the ends */
  P.axes = function (op, xn, yn, every, w) {
    var i, n = T.nx, m = T.ny, k = every || 2, u = n / 8; if (op < .01) return; T.seg('ax', [0, 0, 0], [n, 0, 0], COL.x, 1, op, w || .035); T.seg('ay', [0, 0, 0], [0, m, 0], COL.y, 1, op, w || .035); T.label('ax0', '0', -.3 * u, -.36 * u, 0, op, 'ax');
    for (i = k; i <= n; i += k) T.label('ax' + i, String(i), i, -.4 * u, 0, op, 'ax'); for (i = k; i <= m; i += k) T.label('ay' + i, String(i), -.24 * u, i, 0, op, 'ax lf');
    T.label('axn', '<i>' + xn + '</i>', n + .4 * u, 0, 0, op, 'mid x'); T.label('ayn', '<i>' + yn + '</i>', 0, m + .4 * u, 0, op, 'mid y');
  };
  /* a close-up from above: numbers along its left side and its foot, on the lines they belong to */
  P.grid = function (op, X, Y) { if (op < .01) return; var S = T.S, u = 720 / (2 * S.dist * Math.tan(13 * Math.PI / 180)), foot = S.ty - 338 / u, left = S.tx - (640 + S.sx * 1280 - 596) / u; X.forEach(function (k) { T.label('gx' + k, String(k), k, foot, .05, op, 'ax gn x'); }); Y.forEach(function (k) { T.label('gy' + k, String(k), left, k, .05, op, 'ax gn y'); }); };
  P.draw = function (q) {
    v = q; var S = T.S, i = num(q.isle, 0), k; U.N.value.set(T.nx, T.ny); [['A', q.A], ['B', q.B]].forEach(function (z) { var r = z[1]; if (r) U[z[0]].value.set(r.a, r.b, r.c); U['s' + z[0]].value = sgn(r); U['c' + z[0]].value = r ? num(q['c' + z[0]], 0) : 0; U['l' + z[0]].value = r ? num(q['l' + z[0]], 0) : 0; U['sp' + z[0]].value = num(q['sp' + z[0]], 99); U['d' + z[0]].value = num(q['d' + z[0]], r && r.op.length === 1 ? 1 : 0); });
    U.O.value.set(num(q.ox, 0), num(q.oy, 0)); ['both', 'wr', 'ra', 'rb', 'gr', 'bright'].forEach(function (n) { U[n].value = num(q[n], 0); }); U.sl.value = num(q.sl, .5); U.slB.value = num(q.slB, num(q.sl, .5)); U.cap.value = num(q.cap, 2.6); U.t.value = q.t || 0; U.px.value = (T.dpr || 1) * Math.max(.6, (T.Hh || 720) / 720);
    k = S.grow * S.hill; U.HK.value.set(S.hill > .01 ? T.h(1, 0) : 0, S.hill > .01 ? T.h(0, 1) : 0, 0); cover.material.uniforms.op.value = 1 - i; cover.visible = i < .99 && (S.floor > .01 || S.hill > .01); cover.material.depthTest = S.hill > .5 ? true : false;
    isle.material.uniforms.op.value = sea.material.uniforms.op.value = i; isle.visible = sea.visible = i > .01; isle.material.depthWrite = i > .5; sea.visible = sea.visible && num(q.gr, 0) > .02; if (isle.visible) build();
  };
  return P;
};
