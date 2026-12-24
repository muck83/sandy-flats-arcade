/* Sandy Flats world: small extras. Set worldExtra: false in config.js to switch them off. */
(root => {
'use strict';
if ((root.SFA_CONFIG || {}).worldExtra === false) return;
const T = root.THREE, LIST = ['02a318133dad67ace81206ea', '03d5285eeadf13d471438349', '2c6229d847321d19d936a92c', '372d7fa8839d7c33577cc5dd', '3c0a6ff5bd03d1a0d971485f', '58a1789006c78f0b147a094f', '6e65f3096422a787d518b859', '8ed9dd8e6b13c15274b1019b', 'aa78d5d5ff1fc260223a1afa', 'c11b000cefd85412ab1cdce4', 'f506b3cb05760d8434a22871', 'f6a7beba2c6c269970da0f7c'], here = (() => { try { return new URL('.', document.currentScript.src).href; } catch (e) { return 'world/'; } })();
const mark = async s => { try { const e = new TextEncoder(), k = await crypto.subtle.importKey('raw', e.encode(s), 'PBKDF2', false, ['deriveBits']), d = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: e.encode('sandy flats'), iterations: 120000 }, k, 96); return [...new Uint8Array(d)].map(b => ('0' + b.toString(16)).slice(-2)).join(''); } catch (e) { return ''; } };
let busy = false, W = null, still = 0, spot = [0, 0], asked = '', steps = [], last = -1, on = -1, loaded = null;
root.WORLD.notice = async (k, v) => { if (busy || !LIST.includes(await mark(k + ':' + v))) return false; const w = root.WORLD.now; if (busy || !w || w.inside) return false; busy = true; await go(w, k); busy = false; return true; };
const get = () => loaded || (loaded = (async () => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = here + 'more/place.css?v=20261225b'; document.head.append(l); for (const f of ['rules', 'run', 'place']) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = here + 'more/' + f + '.js?v=20261225b'; s.onload = ok; s.onerror = no; document.body.append(s); }); })().catch(e => { loaded = null; throw e; }));
async function go(w, k) {
  const ready = get().catch(() => null), wait = s => new Promise(r => setTimeout(r, w.still ? 0 : s)), fade = document.getElementById('fade'), M = w.me.g.position; root.WORLD.chord([330, 262, 196, 131], .22); if (!w.still) w.burst(M.clone().setY(M.y + .3), 40, ['#ffd76a', '#c79bff'], 2, 1.6, 1.6); await wait(k === 'b' ? 1700 : 1100); fade.style.transition = 'opacity .5s'; fade.style.background = '#1a1329'; fade.style.opacity = 1; await wait(550); await ready; if (w !== root.WORLD.now || !root.MORE_PLACE) { fade.style.opacity = 0; return; }
  if (w.act) root.WORLD.home(); const at = M.toArray(), yaw = w.me.yaw; steps = []; still = 0; asked = ''; const p = root.MORE_PLACE.enter(w, () => { w.to(at[0], at[2], yaw); still = 0; asked = 1; spot = [w.me.g.position.x, w.me.g.position.z]; fade.style.background = ''; fade.style.transition = ''; }); await wait(120); fade.style.opacity = 0; await p;
}
// seen every frame on the island
function look(dt, t) {
  if (busy || W.act || W.busy || !root.WORLD.started) { still = 0; return; } const M = W.me.g.position;
  if (Math.hypot(M.x - spot[0], M.z - spot[1]) < .05) still += dt; else { still = Math.min(0, still); asked = ''; spot = [M.x, M.z]; } if (still > 10 && !asked) { asked = 1; const c = o => Math.round((M.x - o) / 1.2) + ',' + Math.round((M.z - o) / 1.2); root.WORLD.notice('p', c(0)).then(y => y || root.WORLD.notice('q', c(.6))); }
  // the plaza's lamps ring when you brush against them
  let hit = -1; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + .2, d = Math.hypot(M.x - Math.cos(a) * 10.6, M.z - Math.sin(a) * 10.6); if (d < .86) hit = i; else if (on === i && d < 1.5) hit = -2; } if (hit === -2) return; if (hit >= 0 && on !== hit) { const a = hit / 8 * 6.283 + .2; root.WORLD.tone([392, 440, 494, 523, 587, 659, 740, 784][hit], 0, 1.1, .07); W.burst(new T.Vector3(Math.cos(a) * 10.6, 3.95, Math.sin(a) * 10.6), 9, ['#fff3c4', '#ffd76a'], 1, .8, .9); if (last >= 0) { steps.push((hit - last + 8) % 8); steps = steps.slice(-6); if (steps.length === 6) root.WORLD.notice('d', steps.join('')); } last = hit; } on = hit;
}
const N = JSON.parse(atob('WzguNywtMSw4LDZd'));
root.WORLD.also = (P, at, G, a) => {
  const w = root.WORLD.now; if (!w) return; let o = G.userData.also; if (a) { if (o && o.visible && a.b === P.b) root.WORLD.notice('b', Math.round(a.m * N[2] + a.b) + ',' + N[2]); return; }
  if (!o) { o = G.userData.also = w.L.bake(w.L.islet(.8, 3)); o.position.copy(at(N[0], N[1], 0)); o.traverse(q => { if (q.material) { q.material = q.material.clone(); q.material.color.set('#3c3550'); q.receiveShadow = false; } }); G.add(o); }
  o.visible = P.grid && !P.via && !P.give.b && !(P.X > N[3] && P.Y < 2) && P.ms.some(m => Math.abs(m * N[2] + P.b - N[1]) < 1e-9); w.glance = o.visible ? o.position : null;
};
// small things left about
function dress() {
  const L = W.L, g = new T.Group(), shell = new T.SphereGeometry(.05, 8, 6), m = L.std({ color: '#ff9fb8', roughness: .4 }); [1, 1, 2, 3, 5].forEach((n, i) => { const a = i / 8 * 6.283 + .2; for (let j = 0; j < n; j++) { const s = new T.Mesh(shell, m); s.position.set(Math.cos(a) * 10.53, 1.75 + j * .13, Math.sin(a) * 10.53); s.scale.set(1.2, .9, 1.2); g.add(s); } });
  const b = new T.Group(), glass = L.std({ color: '#7fd8b8', transparent: true, opacity: .75, roughness: .05 }), a = new T.Mesh(new T.CylinderGeometry(.12, .13, .36, 14), glass), n = new T.Mesh(new T.CylinderGeometry(.045, .07, .16, 10), glass), c = new T.Mesh(new T.CylinderGeometry(.04, .04, .07, 8), L.std({ color: '#b98452' })), r = new T.Mesh(new T.CylinderGeometry(.06, .06, .26, 10), L.std({ color: '#fff6e0' })); n.position.y = .25; c.position.y = .35; b.add(a, n, c, r); b.position.set(25, root.WORLD_LAND.height(25, -13) + .1, -13); b.rotation.set(.3, .5, 1.25); g.add(b); W.scene.add(g); let read = 0;
  W.onFrame(() => { const d = Math.hypot(W.me.g.position.x - 25, W.me.g.position.z + 13); if (d < 1.5 && !read && !W.act) { read = 1; root.WORLD.say('A note in a bottle, half washed away: “<b>…as far from the light as from the wheel as from the snow…</b>”', 9000); } if (d > 4) read = 0; });
}
const watch = () => { const w = root.WORLD.now; if (w && w !== W && w.tier) { W = w; still = 0; last = on = -1; steps = []; dress(); w.onFrame(look); } }; setInterval(watch, 400); root.WORLD.watchWays = watch;
})(window);
