/* Sandy Flats world: Sky Bridges. Islands float over the sea; the line you choose is the bridge you walk. The first two levels show
   the bridge as you change it; after that you see it only when you build it, so the working is yours.
   Board units: x 0 to 10 and y -1 to 8, U metres each; the board's (0, 0) is at O. The camera looks along -z. */
(root => {
'use strict';
const T = root.THREE, R = root.WORLD_RULES, { el, stepper, nice, frameFor } = root.WORLD_PLAY, U = 1.05, O = [41, 4.2, 3], MOST = 90, V3 = (x, y, z) => new T.Vector3(x, y, z), at = (x, y, z = 0) => V3(O[0] + x * U, O[1] + y * U, O[2] + z);
let G = null, set = null, m = null, b = null, line = { m: 0, b: 0 }, mode = null, k = 0, fin = null, cur = null, top = 8;
const pk = { mesh: null, old: null };

function planks(mesh, M, B, x0, x1, f) {   // f(i, x, d): a last change to each plank (falling, not built yet)
  const len = Math.hypot(1, M) * (x1 - x0) * U, n = Math.min(MOST, Math.max(4, Math.ceil(len / .3))), d = new T.Object3D(); let c = 0;
  for (let i = 0; i < n; i++) { const x = x0 + (i + .5) / n * (x1 - x0), y = M * x + B; if (y < -3 || y > 11) continue; d.position.copy(at(x, y)); d.position.y -= .06; d.rotation.set(0, 0, Math.atan(M)); d.scale.set(1, 1, 1); if (f && f(i / n, x, d) === false) continue; d.updateMatrix(); mesh.setMatrixAt(c++, d.matrix); }
  mesh.count = c; mesh.instanceMatrix.needsUpdate = true;
}
function board(P) {
  const x0 = -1, x1 = 11, y0 = -2, y1 = 9, s = 76, c = document.createElement('canvas'); c.width = (x1 - x0) * s; c.height = (y1 - y0) * s; const g = c.getContext('2d'), X = x => (x - x0) * s, Y = y => (y1 - y) * s, ink = '#23366e';
  if (P.grid) {
    g.fillStyle = '#ffffffa8'; g.beginPath(); if (g.roundRect) g.roundRect(0, 0, c.width, c.height, 40); else g.rect(0, 0, c.width, c.height); g.fill(); g.lineWidth = 2; g.strokeStyle = '#2a4a8a66'; g.beginPath(); for (let i = x0; i <= x1; i++) { g.moveTo(X(i), 0); g.lineTo(X(i), c.height); } for (let j = y0; j <= y1; j++) { g.moveTo(0, Y(j)); g.lineTo(c.width, Y(j)); } g.stroke();
    g.lineWidth = 7; g.strokeStyle = ink; g.beginPath(); g.moveTo(X(0), 0); g.lineTo(X(0), c.height); g.moveTo(0, Y(0)); g.lineTo(c.width, Y(0)); g.stroke(); g.fillStyle = ink; g.font = '800 34px Nunito,system-ui'; g.textAlign = 'center'; for (let i = 1; i < x1; i++) g.fillText(i, X(i), Y(0) + 38); g.textAlign = 'right'; for (let j = -1; j < y1; j++) if (j) g.fillText(j < 0 ? '−' + -j : j, X(0) - 12, Y(j) + 12);
  }
  const c2 = document.createElement('canvas'); c2.width = c.width; c2.height = c.height; { const g = c2.getContext('2d'); g.lineJoin = 'round'; dots(g); }
  function dots(g) {
  const dot = (x, y, col, t) => { g.fillStyle = col; g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.arc(X(x), Y(y), 16, 0, 7); g.fill(); g.stroke(); if (t) { g.font = '800 40px Nunito,system-ui'; g.textAlign = 'center'; g.lineWidth = 10; g.strokeText(t, X(x), Y(y) - 30); g.fillStyle = ink; g.fillText(t, X(x), Y(y) - 30); } }, name = (x, y) => '(' + R.txt(x) + ', ' + R.txt(y) + ')';
  const named = !P.grid && !P.par; if (!P.hideStart) dot(0, P.b, '#ff5f8a', named ? name(0, P.b) : ''); if (P.via) dot(P.via.x, P.via.y, '#ff9a2e', named ? name(P.via.x, P.via.y) : ''); if (!P.par) dot(P.X, P.Y, '#1fae5a', named ? name(P.X, P.Y) : ''); }
  [[set.board, c], [set.dots, c2]].forEach(q => { const t = new T.CanvasTexture(q[1]), o = q[0]; t.encoding = T.sRGBEncoding; t.anisotropy = 4; if (o.material.map) o.material.map.dispose(); o.material.map = t; o.material.needsUpdate = true; o.scale.set((x1 - x0) * U, (y1 - y0) * U, 1); o.position.copy(at((x0 + x1) / 2, (y0 + y1) / 2, -.78)); });
}
// a bright line on the board: where your bridge would go
function ray(M, B, x1, col) { const A = at(0, B, -.72), E = at(x1, M * x1 + B, -.72), y0 = at(0, -2.4).y, y1 = at(0, 10).y; let k = 1; if (E.y > y1) k = (y1 - A.y) / (E.y - A.y); if (E.y < y0) k = (y0 - A.y) / (E.y - A.y); E.lerpVectors(A, E, Math.max(0, Math.min(1, k))); const r = set.ray; r.visible = true; r.material.color.set(col); r.position.copy(A).lerp(E, .5); r.scale.y = Math.max(.01, A.distanceTo(E)); r.quaternion.setFromUnitVectors(V3(0, 1, 0), E.sub(A).normalize()); }
const flag = (x, y, t) => { if (set.flag) { G.remove(set.flag); set.flag.material.map.dispose(); } const f = set.flag = set.L.label(t, ''); f.scale.set(2.4, .75, 1); f.position.copy(at(x, Math.max(-1.6, Math.min(9, y)) + .75, .2)); G.add(f); };
const unflag = () => { if (set.flag) { G.remove(set.flag); set.flag.material.map.dispose(); set.flag = null; } };
const deck = (x, z) => { const x_ = (x - O[0]) / U; if (!cur) return O[1]; if (x_ < 0) return at(0, cur.b).y; if (x_ > cur.X) return at(0, cur.Y).y; return at(0, cur.m * x_ + cur.b).y; };

root.WORLD_PLAY({
  land: 'sky', name: 'Sky Bridges', go: () => 'Build it', wait: 'Building…',
  setup(W) {
    G = new T.Group(); W.scene.add(G); const L = W.L; set = { L, W, from: L.bake(L.islet(2.1, 1)), to: L.bake(L.islet(1.7, 5)), via: L.bake(L.islet(.62, 9)), fog: new T.Group(), flag: null };
    const tree = L.palms([[-1.2, 0, -.9, .3]]), t2 = L.palms([[.7, 0, -.8, .7]]); tree.scale.setScalar(.62); t2.scale.setScalar(.55); [tree, t2].forEach(q => { q.position.y = 0; }); [set.from, set.to, set.via].forEach(i => i.traverse(o => { o.receiveShadow = false; })); set.from.add(tree); set.to.add(t2); const cloud = L.std({ color: '#ffffff', roughness: 1, emissive: '#cfe6ff', emissiveIntensity: .35 }); [[0, 0, 1.2], [1, .15, .8], [-1.1, .1, .9], [.4, .35, .7]].forEach(q => { const o = new T.Mesh(new T.SphereGeometry(q[2], 14, 10), cloud); o.position.set(q[0], q[1] - .75, 0); o.scale.y = .62; set.fog.add(o); });
    const box = new T.BoxGeometry(.27, .09, 1.3); pk.mesh = new T.InstancedMesh(box, L.std({ color: '#d99a55', roughness: .7 }), MOST); pk.old = new T.InstancedMesh(box, L.std({ color: '#7f8fb5', roughness: .7 }), MOST); [pk.mesh, pk.old].forEach(o => { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; o.count = 0; });
    set.board = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, fog: false })); set.board.renderOrder = 2; set.dots = set.board.clone(); set.dots.material = set.board.material.clone(); set.dots.material.depthTest = false; set.dots.renderOrder = 4; G.add(set.dots); set.ray = new T.Mesh(new T.CylinderGeometry(.055, .055, 1, 8), new T.MeshBasicMaterial({ fog: false, toneMapped: false })); set.ray.renderOrder = 3; G.add(set.from, set.to, set.via, set.fog, pk.mesh, pk.old, set.board, set.ray); G.visible = false;
  },
  open(W) { G.visible = true; },
  leave(W) { G.visible = false; W.glance = null; mode = null; fin = null; unflag(); },
  show(P, W) {
    cur = P; set.dots.visible = true; mode = null; fin = null; k = 0; unflag(); set.ray.visible = false; pk.mesh.count = pk.old.count = 0; board(P); top = Math.max(P.b, P.Y, P.via ? P.via.y : 0, P.par ? P.par.b : 0);
    set.from.position.copy(at(0, P.b)).add(V3(-2.1, 0, 0)); set.to.position.copy(at(P.X, P.Y)).add(V3(1.7, 0, 0)); set.from.visible = !P.hideStart; set.fog.visible = P.hideStart; set.via.visible = !!P.via; if (P.via) set.via.position.copy(at(P.via.x, P.via.y)).add(V3(0, -.12, 0)); W.glance = null; if (root.WORLD.also) root.WORLD.also(P, at, G); if (P.par) planks(pk.old, P.par.m, P.par.b, 0, P.X);
    const M = W.me.g.position; if (P.hideStart) { M.copy(at(-2, 4)); set.fog.position.copy(M); } else M.copy(at(0, P.b)).add(V3(-1.35, 0, .2)); W.me.yaw = 1.1; W.me.go = 0; W.floor = P.hideStart ? () => M.y : deck; if (W.pet.o && !W.pet.o.free) W.pet.g.position.copy(M).add(V3(-1.2, 0, 0)); line = { m: P.ms.indexOf(0) >= 0 ? 0 : P.ms[0], b: P.give.b ? P.b : 0 };
    W.view = (pos, look, dt, t) => { const tall = innerWidth < innerHeight; if (mode === 'walk') { const p = W.me.g.position; pos.set(p.x - 2.4, p.y + 2.3, p.z + (tall ? 10 : 7.4)); look.set(p.x + .9, p.y + .5, p.z); return 2.6; } const f = frameFor(W, at(tall ? 5.1 : 4.6, 0).x, at(0, 3.9).y, (tall ? 13 : 17.5) * U, 11.8 * U); pos.set(f[0], f[1], O[2] - .78 + f[2]); look.set(f[0], f[1], O[2]); return 3; };
  },
  controls(P, box, ui, W) {
    const eq = el('div', { class: 'eq', 'aria-live': 'polite' }), live = P.id === 'sky-1' || P.id === 'sky-2', show = () => { const f = (v, s) => '<b>' + (s || R.txt)(v) + '</b>'; eq.innerHTML = nice('y = ' + f(line.m, R.slope) + 'x ' + (line.b < 0 ? '− ' : '+ ') + (P.give.b ? R.txt(P.b) : f(Math.abs(line.b)))); unflag(); if (live) { ray(line.m, line.b, P.X, '#ff5f8a'); } else if (!P.give.b) { set.ray.visible = false; } };
    m = stepper('Slope', P.ms, line.m, v => { line.m = v; show(); }, R.slope); b = P.give.b ? null : stepper('Start height', P.bs, line.b, v => { line.b = v; show(); }); box.append(eq, m.box); if (b) box.append(b.box); show();
  },
  lock(v) { m.lock(v); if (b) b.lock(v); }, answer: () => ({ m: line.m, b: line.b }),
  right(P, a, done, W) { fin = done; k = 0; mode = 'build'; set.ray.visible = false; W.goRight = true; },
  wrong(P, a, c, done, W) { if (root.WORLD.also) root.WORLD.also(P, at, G, a); fin = done; k = 0; mode = 'fall'; W.goRight = false; set.miss = c; ray(a.m, a.b, P.X, '#ff4d4d'); },
  frame(dt, t, W, P) {
    if (!mode) return; k += dt; const M = W.me.g.position, still = W.still, L = line;
    if (mode === 'build') { const q = still ? 1 : Math.min(1, k / 1.1); planks(pk.mesh, L.m, L.b, 0, P.X, i => i <= q); if (P.hideStart && q > .3) { set.from.visible = true; set.fog.visible = false; W.floor = deck; M.lerp(at(0, P.b).add(V3(-1.2, 0, 0)), Math.min(1, dt * 6)); } if (q >= 1) { mode = 'walk'; set.dots.visible = false; k = 0; set.x = -1.2; if (still) set.x = P.X + 1; } }
    else if (mode === 'walk') { set.x += dt * 2.7 / U / Math.sqrt(1 + (set.x > 0 && set.x < P.X ? L.m * L.m * .6 : 0)); const x = set.x; M.copy(at(x, x < 0 ? P.b : x > P.X ? P.Y : L.m * x + P.b)); W.me.yaw = Math.PI / 2; W.me.go = 1; if (x > P.X + 1.3) { W.me.go = 0; W.me.yaw = .5; mode = 'there'; const f = fin; fin = null; f(); } }
    else if (mode === 'fall') { const q = Math.min(1, k / .8), f = k - 1.3, c = set.miss; if (still) { planks(pk.mesh, L.m, L.b, 0, P.X); } else planks(pk.mesh, L.m, L.b, 0, P.X, (i, x, d) => { if (i > q) return false; const g = Math.max(0, f - i * .35); d.position.y -= g * g * 6; d.rotation.z += g * (Math.round(i * 40) % 2 ? 2 : -2); d.rotation.x += g * 1.5; }); if (k > .8 && !set.flag) { const x = c.x == null ? 0 : c.x; flag(x, L.m * x + L.b, c.x == null ? 'STARTS AT ' + R.txt(L.b) : 'HEIGHT ' + R.txt(c.mine)); } if (k > (still ? .3 : 2.3)) { mode = null; pk.mesh.count = 0; const g = fin; fin = null; g(); } }
  }
});
root.WORLD.places.find(p => p.id === 'sky').d = 'Slope and y = mx + b';
})(window);
