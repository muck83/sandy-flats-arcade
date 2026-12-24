/* Sandy Flats world: what the island's machines share. A machine is
     WORLD_ODD({ id, name, at() -> { x, y, z, yaw, r }, hints: [3], build(c), look(c), panel(c, box), draw(c, seen, a), frame(c, dt, t), say(c, seen, a), after(c, first), night, key(c, e) })
   c is its context: c.g (a group, +z towards the viewer), c.s (its state), c.do(action), makers, and touch(mesh, fn). Nothing says that a machine is
   there or what it wants. Stand still beside one and you look closer; Step back returns you to the island. The state is saved after every action. */
(root => {
'use strict';
const T = root.THREE, S = root.WORLD_SAVE, { el, stepper } = root.WORLD_PLAY, V3 = (x, y, z) => new T.Vector3(x, y, z), $ = i => document.getElementById(i), DEFS = [], KEY = 'world.odd';
let W = null, all = [], cur = null, still = 0, armed = true, back = null;
const who = () => SFA.store.get('sync.sid', null) || 'guest', seedOf = id => { let h = 2166136261; for (const ch of who() + '/' + id) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return 1 + (h >>> 0) % 900000; };
// what is kept: one record for each student who has used this computer, the latest six
const shelf = () => { const b = SFA.store.get(KEY, null); return b && b.by && typeof b.by === 'object' ? b : { by: {} }; }, book = () => { const m = shelf().by[who()]; return m && m.s && typeof m.s === 'object' ? m : { s: {} }; };
const keep = c => { const b = shelf(), m = book(); m.t = Date.now(); m.s[c.id] = { n: c.seed, s: c.s, hint: c.hint }; b.by[who()] = m; Object.keys(b.by).sort((p, q) => (b.by[q].t || 0) - (b.by[p].t || 0)).slice(6).forEach(k => { delete b.by[k]; }); SFA.store.set(KEY, b); };
const got = id => !!S.read().done['odd-' + id];
root.WORLD_ODD = D => DEFS.push(D);

function make(D, fresh) {
  const L = W.L, R = root.WORLD_RULES_ODD[D.id], at = D.at(W), low = W.tier === 'low', seg = n => low ? Math.max(6, n >> 1) : W.tier === 'mid' ? Math.round(n * .75) : n, g = new T.Group(); g.position.set(at.x, at.y, at.z); g.rotation.y = at.yaw || 0; W.scene.add(g);
  const c = { D, id: D.id, W, T, L, R, g, at, low, seg, seed: seedOf(D.id), hint: 0, hot: [], jobs: [], still: W.still, V3, done: got(D.id) }, geo = {}, mats = {};
  const G = (k, f) => geo[k] || (geo[k] = f()); c.mat = (col, o) => { const k = col + JSON.stringify(o || {}); return mats[k] || (mats[k] = L.std(Object.assign({ color: col, roughness: .6 }, o))); }; c.glow = col => c.mat(col, { emissive: col, emissiveIntensity: .8 });
  const put = (m, x, y, z, p) => { m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; (p || g).add(m); return m; }; c.put = put; const M = m => typeof m === 'string' ? c.mat(m) : m;
  c.box = (w, h, d, m, x = 0, y = 0, z = 0, p) => { const o = put(new T.Mesh(G('box', () => new T.BoxGeometry(1, 1, 1)), M(m)), x, y, z, p); o.scale.set(w, h, d); return o; };
  c.cyl = (r, h, m, x = 0, y = 0, z = 0, p, r2) => put(new T.Mesh(new T.CylinderGeometry(r2 == null ? r : r2, r, h, seg(r > 1 ? 44 : 20)), M(m)), x, y, z, p);
  c.sph = (r, m, x = 0, y = 0, z = 0, p) => { const o = put(new T.Mesh(G('sph', () => new T.SphereGeometry(1, seg(20), seg(14))), M(m)), x, y, z, p); o.scale.setScalar(r); return o; };
  c.cone = (r, h, m, x = 0, y = 0, z = 0, p) => put(new T.Mesh(new T.ConeGeometry(r, h, seg(20)), M(m)), x, y, z, p);
  c.ring = (r, w, m, x = 0, y = 0, z = 0, p) => { const o = put(new T.Mesh(new T.TorusGeometry(r, w, low ? 4 : 6, r < .2 ? 8 : seg(36)), M(m)), x, y, z, p); o.rotation.x = Math.PI / 2; return o; };
  c.sign = (t, x, y, z, s = 1, col = '#fff', p) => { const o = L.label(String(t), '', col); o.scale.multiplyScalar(s); o.position.set(x, y, z); (p || g).add(o); return o; };
  c.unsign = o => { if (!o) return; o.parent.remove(o); o.material.map.dispose(); o.material.dispose(); };
  // many of one shape: set(i, x, y, z, scale, colour)
  c.many = (gm, n, m, p) => { const o = new T.InstancedMesh(gm, M(m || '#fff'), n), t = new T.Object3D(), k = new T.Color(); o.frustumCulled = false; (p || g).add(o); o.set = (i, x, y, z, s = 1, col, ry = 0) => { t.position.set(x, y, z); t.rotation.y = ry; Array.isArray(s) ? t.scale.set(...s) : t.scale.setScalar(s || 1e-4); t.updateMatrix(); o.setMatrixAt(i, t.matrix); if (col) o.setColorAt(i, k.set(col)); o.instanceMatrix.needsUpdate = true; if (o.instanceColor) o.instanceColor.needsUpdate = true; }; for (let i = 0; i < n; i++) o.set(i, 0, 0, 0, 0, '#fff'); return o; };
  // a picture that can be drawn again. w, h in metres, px pixels to the metre
  c.paint = (w, h, px, f, o = {}) => { const cv = document.createElement('canvas'); cv.width = Math.round(w * px); cv.height = Math.round(h * px); const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; t.anisotropy = 4; const m = new T.Mesh(new T.PlaneGeometry(w, h), !o.flat ? new T.MeshBasicMaterial({ map: t, transparent: !!o.clear, side: T.DoubleSide, toneMapped: false }) : L.std({ map: t, roughness: .8, transparent: !!o.clear, side: T.DoubleSide })); m.receiveShadow = true; if (o.flat) m.rotation.x = -Math.PI / 2; m.again = q => { const x = cv.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height); x.scale(px, px); (q || f)(x, w, h); t.needsUpdate = true; }; m.again(); g.add(m); return m; };
  c.touch = (o, f) => { o.traverse(q => { q.userData.touch = f; }); c.hot.push(o); return o; }; c.world = v => g.localToWorld(v.clone ? v.clone() : V3(...v));
  // the same wait for everyone, reduced motion or not: time to look at something before it goes
  c.wait = (s, end) => { c.jobs.push({ t: 0, len: s, f: () => { }, end }); c.held = s; return s; };
  // f(0..1) over some seconds; end() afterwards. With reduced motion it goes straight to the end
  c.job = (len, f, end, wait = 0) => { if (c.still) { f(1); if (end) end(); return; } c.jobs.push({ t: -wait, len, f, end }); };
  c.tone = (...a) => { if (cur === c) root.WORLD.tone(...a); }; c.burst = (v, n = 20, cs = ['#ffd76a', '#fff'], ...a) => W.burst(c.world(v), n, cs, ...a);
  const b = fresh ? null : book().s[D.id], old = !!b && b.n === c.seed && !!b.s; c.s = old ? b.s : R.make(c.seed); if (old) c.hint = b.hint | 0;
  // a save that no longer makes sense starts again
  try { D.build(c); if (old) R.solved(c.s); if (old && D.say) D.say(c, null, null); if (!old) keep(c); if (!c.done && R.solved(c.s)) { S.finish('odd-' + D.id); c.done = true; } if (c.done) D.after(c, false); } catch (e) { W.scene.remove(g); if (fresh) throw e; return make(D, true); }
  c.do = a => { if (c.busy || cur !== c) return null; const r = R.act(c.s, a); c.s = r.state; keep(c); if (!c.done && !c.paid && R.solved(c.s)) c.paid = S.finish('odd-' + c.id); /* saved and paid before it is shown */ c.held = 0; const t = D.draw(c, r.seen, a) || 0, words = D.say ? D.say(c, r.seen, a) : ''; c.busy = 1; const end = () => { if (cur !== c) { c.busy = 0; return; } c.busy = 0; if (words) c.ui.sr.textContent = words; if (c.refresh) c.refresh(); if (!c.done && R.solved(c.s)) win(c); }; if (c.held) c.wait(c.held + .05, end); else if (t && !c.still) c.job(t, () => { }, end); else end(); if (c.refresh) c.refresh(); return r.seen; };
  return c;
}
function win(c) {
  const r = c.paid || S.finish('odd-' + c.id); c.done = true; W.me.joy = 1; root.WORLD.chord([523, 659, 784, 1047]); W.burst(W.me.g.position.clone().setY(W.me.g.position.y + 1), 60, ['#ffd23f', '#fff3b0', '#9fe8ff'], 4, 4, 1.8); c.D.after(c, true); root.WORLD.hud(); c.ui.ctl.innerHTML = ''; c.refresh = null; c.ui.note.textContent = r.first ? '+' + root.SFA_AVATAR.RATE.level + ' coins and +' + root.SFA_AVATAR.RATE.level * root.SFA_AVATAR.XPC + ' XP' : ''; c.ui.ask.remove(); c.ui.back.className = 'main'; c.ui.back.focus(); if (root.WORLD.party) root.WORLD.party(W);
}
/* ---------- looking closer ---------- */
function view(c) {   // the whole machine in the space the panel leaves
  const cam = new T.PerspectiveCamera(), E = { k: '' }; return (pos, look) => {
    const w = innerWidth, h = innerHeight, p = $('panel').getBoundingClientRect(), bot = p.height ? Math.max(p.top, h * .42) : h, q = c.D.look(c), key = [w, h, bot | 0, W.cam.fov, q.key || ''].join(); if (key !== E.k) {
      E.k = key; cam.fov = W.cam.fov; cam.aspect = w / h; cam.updateProjectionMatrix(); const pts = q.pts.map(v => c.world(V3(...v))), mid = pts.reduce((a, b) => a.add(b), V3()).multiplyScalar(1 / pts.length), dir = V3(...q.dir).applyAxisAngle(V3(0, 1, 0), c.g.rotation.y).normalize(), v = V3(), up = V3(), side = V3(), at = mid.clone(); let D = 12;
      for (let i = 0; i < 40; i++) { cam.position.copy(at).addScaledVector(dir, D); cam.lookAt(at); cam.updateMatrixWorld(); let x0 = 9e9, x1 = -9e9, y0 = 9e9, y1 = -9e9; pts.forEach(z => { v.copy(z).project(cam); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, -v.y); y1 = Math.max(y1, -v.y); }); const top = w < 760 ? 112 : 14, px = (x1 - x0) / 2 * w / (w - 20), py = (y1 - y0) / 2 * h / (bot - top - 10), tan = Math.tan(cam.fov * Math.PI / 360); D *= 1 + .6 * (Math.max(px, py) - 1); up.setFromMatrixColumn(cam.matrixWorld, 1); side.setFromMatrixColumn(cam.matrixWorld, 0); at.addScaledVector(up, -((y0 + y1) / 2 - ((bot + top) / h - 1)) * D * tan * .6).addScaledVector(side, (x0 + x1) / 2 * D * tan * cam.aspect * .6); }
      E.at = at; E.pos = at.clone().addScaledVector(dir, D);
    } pos.copy(E.pos); look.copy(E.at); return 3; };
}
function enter(c) {
  W.trees.visible = false;   // nothing in the way
  cur = c; back = W.me.g.position.clone(); c.busy = 0; W.act = { frame(dt, t) { W.me.go *= Math.exp(-dt * 9); step(c, dt, t); }, leave() { quit(c); } }; W.gate = { back: [back.x, back.z] }; document.body.classList.add('acting'); $('say').className = ''; W.view = view(c);
  const p = $('panel'); p.innerHTML = ''; p.className = 'on play odd'; p.setAttribute('role', 'region'); p.setAttribute('aria-label', c.D.name); c.ui = { sr: el('div', { class: 'sr', role: 'status' }), ctl: el('div', { class: 'pc' }), note: el('div', { class: 'on', role: 'status' }) }; const pet = W.pet.o ? 'Ask your companion' : 'Think'; c.ui.ask = el('button', { type: 'button', id: 'oask', text: pet, onclick: () => ask(c) }); c.ui.back = el('button', { type: 'button', id: 'oback', text: 'Step back', onclick: () => root.WORLD.home() }); p.append(c.ui.sr, c.ui.ctl, c.ui.note, el('div', { class: 'pa' }, c.ui.ask, c.ui.back));
  const y = c.D.stand ? c.world(V3(...c.D.stand)) : null; if (y) { W.me.g.position.copy(y); W.me.yaw = c.g.rotation.y + Math.PI; W.floor = () => c.at.y; } if (c.D.enter) c.D.enter(c); if (c.done && !c.D.again) { c.ui.ask.remove(); } else { c.D.panel(c, c.ui.ctl); if (c.refresh) c.refresh(); if (c.D.say) c.ui.sr.textContent = c.D.say(c, null, null) || ''; } const f = c.ui.ctl.querySelector('button:not(:disabled)') || c.ui.back; f.focus({ preventScroll: true });
}
function quit(c) { for (let i = 0; i < 9 && c.jobs.length; i++) c.jobs.splice(0).forEach(j => { j.f(1); if (j.end) j.end(); }); if (c.D.leave) c.D.leave(c); W.trees.visible = true; cur = null; c.busy = 0; c.refresh = null; W.dusk = 0; W.petAt = W.folkAt = null; armed = false; const p = $('panel'); p.className = ''; p.innerHTML = ''; p.removeAttribute('role'); }
function ask(c) { if (c.done) return; const n = c.hint = Math.min(3, c.hint + 1); keep(c); c.ui.note.textContent = W.pet.o ? c.D.hints[n - 1] : c.D.hints[n - 1].replace(/^Your companion|^It /, m => m === 'It ' ? 'The gull ' : 'A small gull').replace('Your companion', 'the gull'); c.ui.ask.textContent = 'Ask again'; if (n === 3) c.hint = 0; root.WORLD.tone(660, 0, .2, .04); }
function step(c, dt, t) { c.jobs.slice().forEach(j => { j.t += dt; if (j.t < 0) return; const k = Math.min(1, j.t / j.len); j.f(k); if (k >= 1) { const i = c.jobs.indexOf(j); if (i >= 0) c.jobs.splice(i, 1); if (j.end) j.end(); } }); }
let tick = 0; const last = V3();
function frame(dt, t) {
  if ((tick += dt) > 2) { tick = 0; all.forEach(c => { if (!c.done && cur !== c && got(c.id)) { c.done = true; c.D.after(c, false); } }); }   // finished on another computer
  all.forEach(c => { const d = Math.hypot(W.me.g.position.x - c.at.x, W.me.g.position.z - c.at.z); c.g.visible = cur === c || c.done || d < 48; if (c.D.frame && c.g.visible) c.D.frame(c, dt, t); });
  if (W.act || W.busy || !root.WORLD.started) { still = 0; return; } const M = W.me.g.position; const jump = last.distanceTo(M) > 2; last.copy(M); if (jump) { armed = false; back = M.clone(); }   // put down here by the Places list, not walked
  if (!armed) { if (Math.hypot(M.x - back.x, M.z - back.z) > 1) armed = true; still = 0; return; }
  if (W.me.go > .04) { still = 0; return; } still += dt; if (still < .5) return; const c = all.find(c => { const q = c.at.pad, p = c.at.spot; return (q ? W.onPad(q, M.x, M.z, c.at.m) : Math.hypot(M.x - p[0], M.z - p[1]) < c.at.r) && still > (c.at.wait || .9); }); if (c) { still = 0; enter(c); }
}
/* ---------- helpers for the machines ---------- */
const btn = (t, f, o) => el('button', Object.assign({ type: 'button', text: t, onclick: f }, o));
// choose one of several: a row of buttons, one pressed. on() -> which; the text may change
function pick(label, list, on, f, text) { const b = list.map((v, i) => btn(text ? text(v, i) : v, () => { f(v, i); show(); }, { 'data-i': i })), box = el('div', { class: 'opick', role: 'group', 'aria-label': label }, b), show = () => b.forEach((q, i) => { q.setAttribute('aria-pressed', String(on() === i)); if (text) q.textContent = text(list[i], i); }); show(); box.show = show; return box; }
// a place on a grid, moved by arrow keys and buttons, or by a tap. o: { x, y, lo, hi, move(x, y), go(x, y), name }
function cursor(o) {
  const by = (dx, dy) => { o.x = Math.max(o.lo[0], Math.min(o.hi[0], o.x + dx)); o.y = Math.max(o.lo[1], Math.min(o.hi[1], o.y + dy)); o.move(o.x, o.y); }, B = (t, n, dx, dy) => btn(t, () => by(dx, dy), { 'aria-label': n }), out = el('output', { 'aria-live': 'polite' }), box = el('div', { class: 'ocur', role: 'group', 'aria-label': 'Where' }, B('←', 'Left', -1, 0), B('↑', 'Up', 0, 1), B('↓', 'Down', 0, -1), B('→', 'Right', 1, 0), out);
  o.key = e => { const v = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (!v) return false; const k = e.shiftKey ? 5 : 1; by(v[0] * k, v[1] * k); return true; }; o.box = box; o.show = t => { out.textContent = t; }; o.to = (x, y) => { o.x = x; o.y = y; o.move(x, y); }; return o;
}
Object.defineProperties(root.WORLD_ODD, { all: { get: () => all }, cur: { get: () => cur } });
Object.assign(root.WORLD_ODD, { btn, pick, cursor, el, stepper, V3, enter: id => { const c = all.find(q => q.id === id); if (c && !W.act) enter(c); return !!c; }, leave: () => root.WORLD.home(),
  start(w) { if (W === w) return Promise.resolve(); W = w; all = []; cur = null; still = 0; armed = true; w.onFrame(frame); return DEFS.reduce((p, D) => p.then(() => new Promise(r => setTimeout(r, w.still ? 0 : 60))).then(() => { if (root.WORLD.now !== w && root.WORLD.now) return; try { all.push(make(D)); } catch (e) { console.error(D.id, e); } }), Promise.resolve()); } });
addEventListener('keydown', e => { if (!cur || e.ctrlKey || e.metaKey || e.altKey || !$('up').hidden) return; if (e.key === 'Escape') { e.preventDefault(); return root.WORLD.home(); } if (cur.D.key && !cur.busy && !(cur.done && !cur.D.again) && cur.D.key(cur, e)) e.preventDefault(); });
let from = null; addEventListener('pointerdown', e => { from = [e.clientX, e.clientY]; });
addEventListener('pointerup', e => { if (!cur || cur.busy || !from || e.target !== W.ren.domElement || Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 9 || cur.done && !cur.D.again) return; const r = new T.Raycaster(); r.setFromCamera({ x: e.clientX / innerWidth * 2 - 1, y: 1 - e.clientY / innerHeight * 2 }, W.cam); const h = r.intersectObjects(cur.hot, true)[0]; if (h && h.object.userData.touch) h.object.userData.touch(h, cur.g.worldToLocal(h.point.clone())); });
const watch = () => { const w = root.WORLD && root.WORLD.now; if (w && w !== W && w.tier) root.WORLD_ODD.start(w); }; setInterval(watch, 300);
})(window);
