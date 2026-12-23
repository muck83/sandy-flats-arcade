/* Sandy Flats world: the Function Fair. A machine by the big wheel takes in numbered balls and gives out numbered balls. Work out its
   rule, set it, and test it on a ball you have not tried. When you are right the big wheel turns and gives you a ride. */
(root => {
'use strict';
const T = root.THREE, R = root.WORLD_RULES, { el, stepper, nice, frameFor } = root.WORLD_PLAY, V3 = (x, y, z) => new T.Vector3(x, y, z), COL = ['#ffd23f', '#8fe3a8', '#9bd3ff', '#ffb3cf', '#ffc08a'];
let G = null, set = null, m = null, b = null, rule = { m: 1, b: 0 }, seen = [], left = 0, ui0 = null, jobs = [], fin = null, ride = 0, cur = null, ans = null, busy = 0;

function numberOn(t) { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.beginPath(); g.arc(64, 64, 58, 0, 7); g.fill(); g.fillStyle = '#23366e'; g.font = '800 ' + (t.length > 3 ? 46 : t.length > 2 ? 56 : 72) + 'px Nunito,system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 64, 69); const q = new T.CanvasTexture(c); q.encoding = T.sRGBEncoding; return q; }
function ball(v, col) { const o = new T.Group(), s = new T.Mesh(set.sph, set.W.L.shiny(col)), n = new T.Sprite(new T.SpriteMaterial({ map: numberOn(R.txt(v)), depthWrite: false, toneMapped: false, fog: false })); s.castShadow = true; n.scale.setScalar(.46); n.position.z = .3; n.renderOrder = 3; o.add(s, n); o.userData.n = n; G.add(o); return o; }
const drop = o => { G.remove(o); o.children[0].material.dispose(); o.userData.n.material.map.dispose(); o.userData.n.material.dispose(); };
function machine(L, col) {
  const g = new T.Group(), M = c => L.shiny(c), add = (geo, mat, x, y, z) => { const o = new T.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  add(new T.CylinderGeometry(1.05, 1.15, 1.7, 28), M(col), 0, 1.05, 0); add(new T.TorusGeometry(1.07, .1, 8, 32), M('#fff6e6'), 0, 1.86, 0).rotation.x = Math.PI / 2; add(new T.TorusGeometry(1.14, .1, 8, 32), M('#fff6e6'), 0, .26, 0).rotation.x = Math.PI / 2; add(new T.SphereGeometry(1.04, 28, 12, 0, 6.283, 0, Math.PI / 2), M('#fff6e6'), 0, 1.86, 0).scale.y = .55;
  add(new T.LatheGeometry([[.22, 0], [.24, .3], [.62, .75], [.68, .78], [.6, .74], [.2, .28]].map(q => new T.Vector2(...q)), 24), L.std({ color: '#ffc83a', roughness: .3, side: T.DoubleSide }), 0, 2.3, 0);
  const chute = add(new T.CylinderGeometry(.42, .42, 1.1, 18, 1, true, 0, Math.PI), L.std({ color: '#ffc83a', roughness: .3, side: T.DoubleSide }), 1.45, .72, 0); chute.rotation.set(0, 0, Math.PI / 2 - .35); chute.rotation.order = 'ZYX'; chute.rotation.x = 0; chute.rotateY(Math.PI / 2 + Math.PI);
  const win = add(new T.CylinderGeometry(1.09, 1.1, .62, 24, 1, true, -.62, 1.24), new T.MeshBasicMaterial({ color: '#203050', side: T.DoubleSide }), 0, 1.2, 0); win.castShadow = false; const eyes = [-1, 1].map(s => { const e = add(new T.SphereGeometry(.13, 14, 10), new T.MeshBasicMaterial({ color: '#7dffd9' }), s * .28, 1.24, 1.06); e.scale.z = .4; return e; }); g.userData.eyes = eyes; L.bake(g, [win, ...eyes]); return g;
}
const job = (len, f, end) => { if (set.W.still) { f(1); if (end) end(); return; } jobs.push({ t: 0, len, f, end }); }, arc = (o, A, B, h) => q => { o.position.lerpVectors(A, B, q); o.position.y += Math.sin(q * Math.PI) * h; };
// one ball through the machine: in at the top, out at the side
function roll(x, y, k, done) {
  const M = set.one, base = M.position, from = V3(base.x - 3.1, base.y + .3, base.z + .6), top = V3(base.x, base.y + 3.1, base.z), into = V3(base.x, base.y + 2.2, base.z), out = V3(base.x + 1.1, base.y + .85, base.z), end = V3(base.x + 2.2 + (k % 3) * .75, base.y + .28, base.z + .5 + Math.floor(k / 3) * .8), o = ball(x, COL[k % COL.length]); o.position.copy(from); busy++;
  job(.6, arc(o, from, top, 1.1), () => { root.WORLD.tone(520, 0, .15, .05, 'triangle'); job(.22, q => o.position.lerpVectors(top, into, q), () => { drop(o); job(.75, q => { M.scale.set(1 + Math.sin(q * 28) * .045, 1 - Math.sin(q * 28) * .045, 1 + Math.sin(q * 28) * .045); }, () => { M.scale.set(1, 1, 1); root.WORLD.tone(700, 0, .25, .06); const p = ball(y, COL[k % COL.length]); set.balls.push(p); p.position.copy(out); busy--; done(); job(.55, arc(p, out, end, .35)); }); }); });
}
function table() { const t = ui0.table; t.innerHTML = ''; if (!seen.length) return; const row = (h, i) => el('tr', {}, el('th', { scope: 'row', text: h }), seen.map(q => el('td', { text: R.txt(q[i]) }))); t.append(el('caption', { class: 'sr', text: 'What went in and what came out' }), row('In', 0), row('Out', 1)); }
const tableOf = (n, list) => el('table', { class: 'io' }, el('caption', { text: 'Machine ' + n }), ['In', 'Out'].map((h, i) => el('tr', {}, el('th', { scope: 'row', text: h }), list.map(q => el('td', { text: R.txt(q[i]) })))));

root.WORLD_PLAY({
  land: 'fair', name: 'Function Fair', wait: 'Testing…', go: P => P.kind === 'twin' ? 'That one' : 'Test my rule',
  setup(W) {
    const L = W.L, S = W.stage; G = new T.Group(); W.scene.add(G); set = { W, balls: [], sph: new T.SphereGeometry(.28, W.tier === 'low' ? 12 : 22, W.tier === 'low' ? 9 : 14) }; const C = V3(27 - S.x, 0, 30 - S.z).normalize(); set.back = C;
    const floor = new T.Mesh(new T.CylinderGeometry(S.r, S.r + .25, .5, W.tier === 'low' ? 24 : 48), L.std({ color: '#ffe0b0', roughness: .6 })), rim = new T.Mesh(new T.TorusGeometry(S.r, .12, 8, W.tier === 'low' ? 24 : 56), L.shiny('#ff6f91')); rim.rotation.x = Math.PI / 2; const F = new T.Group(); F.add(floor, rim); floor.position.y = -.25; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283, q = new T.Mesh(new T.CylinderGeometry(.16, .2, 5, 8), L.std({ color: '#b98452' })); q.position.set(Math.cos(a) * S.r * .8, -2.9, Math.sin(a) * S.r * .8); F.add(q); } F.position.set(S.x, S.y, S.z); floor.receiveShadow = true; W.scene.add(F); W.walls.push([S.x, S.z, S.r + .2]);
    G.position.set(S.x, S.y, S.z); G.rotation.y = Math.atan2(-C.x, -C.z); set.one = machine(L, '#ff6f91'); set.A = machine(L, '#53b7ff'); set.B = machine(L, '#b48cff'); set.A.position.x = -1.9; set.B.position.x = 1.9; set.tags = ['A', 'B'].map((t, i) => { const l = L.label(t, ''); l.position.set(i ? 1.9 : -1.9, 3.8, 0); return l; }); G.add(set.one, set.A, set.B, ...set.tags); G.visible = true; set.A.visible = set.B.visible = set.tags[0].visible = set.tags[1].visible = false;
  },
  leave(W) { jobs = []; fin = null; ride = 0; busy = 0; W.spin = 1; set.balls.forEach(drop); set.balls = []; set.one.visible = true; set.A.visible = set.B.visible = set.tags[0].visible = set.tags[1].visible = false; W.me.g.scale.setScalar(1); },
  show(P, W) {
    cur = P; jobs = []; fin = null; ride = 0; busy = 0; W.spin = W.still ? 0 : .15; set.balls.forEach(drop); set.balls = []; seen = P.kind === 'twin' || P.story ? [] : P.shown.slice(); left = P.rolls || 0; rule = { m: 1, b: 0 }; ans = null; const tw = P.kind === 'twin'; set.one.visible = !tw; set.one.scale.set(1, 1, 1); set.A.visible = set.B.visible = set.tags[0].visible = set.tags[1].visible = tw; set.one.userData.eyes.forEach(e => e.material.color.set(P.rolls ? '#7dffd9' : '#51607c'));
    const M = W.me.g.position; M.copy(G.localToWorld(V3(tw ? 0 : -2.2, 0, tw ? 2.6 : 1.7))); W.me.yaw = G.rotation.y + (tw ? 0 : .5); W.me.go = 0; W.floor = () => W.stage.y; if (W.pet.o && !W.pet.o.free) W.pet.g.position.copy(M).add(V3(-1, 0, 0));
    W.view = (pos, look) => { if (ride > 0 && !W.still) { const c = G.localToWorld(V3(-3, 5, 15)); pos.copy(c); look.copy(W.wheel.position).add(V3(0, 8, 0)); return 1.4; } const f = frameFor(W, 0, 1.75, innerWidth < innerHeight ? 7 : 10.5, 5.2), tilt = 1.5; pos.copy(G.localToWorld(V3(f[0], f[1] + tilt, f[2]))); look.copy(G.localToWorld(V3(f[0], f[1], 0))); return 3; };
  },
  controls(P, box, ui, W) {
    ui0 = ui;
    if (P.kind === 'twin') {
      const pick = (name, legend, list) => el('fieldset', {}, el('legend', { text: legend }), list.map(q => el('label', { class: 'opt' }, el('input', { type: 'radio', name, value: q[0] }), el('span', { text: q[1] })))); ui.pick = pick('fw', 'Not a function:', [['A', 'Machine A'], ['B', 'Machine B']]); ui.pick.className = 'two'; ui.why = pick('fy', 'Because:', P.reasons.map(r => [r.id, r.t])); ui.why.className = 'two'; box.append(tableOf('A', P.A), tableOf('B', P.B), ui.pick, ui.why); return;
    }
    if (P.rolls) {
      const n = el('span', { 'aria-live': 'polite' }), say = () => { n.textContent = left + (left === 1 ? ' ball left' : ' balls left'); }, bs = P.inputs.map(x => { const q = el('button', { type: 'button', text: R.txt(x), 'aria-label': 'Roll in ' + R.txt(x) }); q.onclick = () => { if (q.disabled || !left || busy) return; q.disabled = true; left--; say(); const k = seen.length; roll(x, P.m * x + P.b, k, () => { seen.push([x, P.m * x + P.b]); table(); lockBalls(); }); lockBalls(); }; return q; });
      const lockBalls = ui.lockBalls = v => bs.forEach((q, i) => { q.disabled = !!v || busy > 0 || !left || seen.some(s => s[0] === P.inputs[i]); }); say(); box.append(el('div', { class: 'balls', role: 'group', 'aria-label': 'Balls to roll in' }, el('span', { text: 'Roll in' }), bs, n));
    } else ui.lockBalls = () => { };
    ui.table = el('table', { class: 'io' }); box.append(ui.table); table(); const eq = el('div', { class: 'eq', 'aria-live': 'polite' }), show = () => { eq.innerHTML = nice('y = <b>' + R.txt(rule.m) + '</b>x ' + (rule.b < 0 ? '−' : '+') + ' <b>' + R.txt(Math.abs(rule.b)) + '</b>'); };
    m = stepper('Times', P.ms, 1, v => { rule.m = v; show(); }); b = stepper('Plus', P.bs, 0, v => { rule.b = v; show(); }); box.append(eq, m.box, b.box); show();
  },
  lock(v) { if (cur.kind === 'twin') { [ui0.pick, ui0.why].forEach(f => { f.disabled = v; }); return; } m.lock(v); b.lock(v); ui0.lockBalls(v); },
  answer(P) {
    if (P.kind === 'twin') { const v = n => { const i = document.querySelector('input[name=' + n + ']:checked'); return i ? i.value : null; }, a = { pick: v('fw'), reason: v('fy') }; if (!a.pick || !a.reason) { ui0.note.className = 'pn help'; ui0.note.textContent = 'Choose a machine and a reason.'; return null; } return a; }
    if (busy) return null; if (!seen.length && !P.story) { ui0.note.className = 'pn help'; ui0.note.textContent = 'Roll in a ball first, and see what comes out.'; return null; } return { m: rule.m, b: rule.b };
  },
  right(P, a, done, W) { const go = () => { ride = .001; fin = done; }; if (P.kind === 'twin') { set[P.bad].userData.t = 1; job(.8, q => { set[P.bad].rotation.z = Math.sin(q * 20) * .12 * (1 - q); }, go); return; } roll(P.hidden, P.m * P.hidden + P.b, 6, go); },
  wrong(P, a, c, done, W) { if (P.kind === 'twin') { job(.6, q => { set[a.pick].rotation.y = Math.sin(q * 16) * .2 * (1 - q); }, done); return; } roll(c.x, c.want, 6, () => job(.7, () => { }, () => { const l = set.balls.pop(); if (l) drop(l); done(); })); },
  frame(dt, t, W, P) {
    jobs.slice().forEach(j => { j.t += dt; const q = Math.min(1, j.t / j.len); j.f(q); if (q >= 1) { jobs.splice(jobs.indexOf(j), 1); if (j.end) j.end(); } });
    if (ride > 0) {   // a turn on the big wheel
      ride += dt; const me = W.me, w = W.wheel, k = ride; if (W.still) { ride = 0; const f = fin; fin = null; f(); return; } W.spin = .15 + 6.4 * Math.min(1, k / .8) * (k > 4.6 ? Math.max(0, 1 - (k - 4.6)) : 1); const n = Math.sin(w.rotation.y), c = Math.cos(w.rotation.y), a = -Math.PI / 2 + Math.min(1, k / 5.4) * Math.PI * 2, r = 6.2 * w.scale.x, x = Math.cos(a) * r, y = 7.4 * w.scale.x + Math.sin(a) * r;
      me.g.position.set(w.position.x + x * c - 1.6 * n, w.position.y + y - .4, w.position.z - x * n - 1.6 * c); me.yaw = w.rotation.y + Math.PI; me.up = 1; me.go = 0; W.floor = () => me.g.position.y;
      if (k > 5.5) { ride = 0; me.up = 0; W.spin = .15; W.floor = () => W.stage.y; me.g.position.copy(G.localToWorld(V3(-2.2, 0, 1.9))); me.yaw = G.rotation.y + .3; const f = fin; fin = null; if (f) f(); }
    }
  }
});
})(window);
