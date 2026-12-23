/* Sandy Flats world: levelling up, and today's quests. The level is the arcade's own; WORLD.party(W) shows the party once for each new
   level (SFA_AVATAR.levelNews), and lists what that level really opened. */
(root => {
'use strict';
const T = root.THREE, A = root.SFA_AVATAR, $ = i => document.getElementById(i), el = root.WORLD_PLAY.el;
let gear = null;
function light(W) {
  if (gear && gear.W === W) return gear; const p = new T.Mesh(new T.CylinderGeometry(1.15, 1.5, 16, 32, 1, true), new T.ShaderMaterial({ transparent: true, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: root.WORLD_LAND.wind, k: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float t,k;varying vec2 u;void main(){float s=.5+.5*sin(u.x*60.+t*3.);gl_FragColor=vec4(vec3(1.,.83,.35)*(.6+.6*s),k*pow(1.-u.y,2.4)*.09);}' })), g = new T.TorusGeometry(1, .04, 8, 56), rings = [0, 1, 2].map(() => { const r = new T.Mesh(g, new T.MeshBasicMaterial({ color: '#ffe27a', transparent: true, depthWrite: false })); r.rotation.x = Math.PI / 2; return r; }); p.renderOrder = 3; [p, ...rings].forEach(o => { o.visible = false; W.scene.add(o); }); W.onFrame((dt, t) => { if (gear && gear.W === W && gear.on) tick(W, dt); }); return gear = { W, p, rings, on: false, t: 0 };
}
function tick(W, dt) {
  const G = gear, q = G.t += dt, M = W.me.g.position, k = 1 - Math.pow(1 - Math.min(1, q / 1), 3); if (W.still) { W.me.up = 1; return; }
  W.me.lift = k * 1.1 * (1 + .1 * Math.sin(q * 3)); W.me.up = 1; W.me.yaw = G.yaw - 12.566 * Math.pow(1 - Math.min(1, q / 2.3), 3); G.p.position.copy(M).y += 7.6; G.p.material.uniforms.k.value = Math.min(1, q / .35); G.rings.forEach((r, i) => { const z = (q * .6 + i / 3) % 1; r.position.copy(M); r.position.y += z * 3.4; r.scale.setScalar(1.1 + z * .9); r.material.opacity = (1 - z) * .6; }); if (Math.random() < dt * 20) W.burst(M.clone().setY(M.y + 2 + Math.random()), 6, ['#ffd23f', '#ff6f91', '#53b7ff', '#4fd97a'], 3.4, 2.4, 1.4);
}
root.WORLD.party = W => {
  const N = A.levelNews(); if (!N || !W) return false; const G = light(W), back = W.view, was = document.activeElement; G.on = true; G.t = 0; G.yaw = W.act ? (W.gate.id === 'fair' ? W.me.yaw : .35) : .9;   // facing the sun
  W.busy = true; document.body.classList.add('party'); if (!W.still) [G.p, ...G.rings].forEach(o => { o.visible = true; });
  W.view = (pos, look) => { const M = W.me.g.position, a = G.yaw + .3, tall = innerWidth < innerHeight; pos.set(M.x + Math.sin(a) * (tall ? 7.4 : 5.6), M.y + 1.7, M.z + Math.cos(a) * (tall ? 7.4 : 5.6)); look.set(M.x, M.y + (tall ? .1 : .75), M.z); return 2.6; }; root.WORLD.chord([392, 523, 659, 784, 1047], .13); root.WORLD.hud();
  const u = $('up'), items = N.items.map(o => o.it.n), go = el('button', { type: 'button', id: 'upgo', class: 'main', text: 'Keep going' }), key = e => { if (e.key === 'Escape') end(); if (e.key === 'Tab') { e.preventDefault(); go.focus(); } };
  u.innerHTML = ''; u.append(el('h2', { id: 'upt', text: 'Level ' + N.lv }), el('p', { class: 'upn', text: A.title(N.lv) }), el('p', { text: items.length ? (items.length === 1 ? 'A new item has' : items.length + ' new items have') + ' opened in the shop:' : 'Every level brings better things closer. Keep going!' })); if (items.length) u.append(el('ul', {}, items.slice(0, 4).map(n => el('li', { text: n })), items.length > 4 ? el('li', { text: 'and ' + (items.length - 4) + ' more' }) : null)); u.append(go); u.hidden = false; go.focus();
  function end() { if (u.hidden) return; u.hidden = true; removeEventListener('keydown', key, true); G.on = false; [G.p, ...G.rings].forEach(o => { o.visible = false; }); W.me.lift = W.me.up = 0; W.busy = false; if (W.act || !back) W.view = W.act ? back : null; document.body.classList.remove('party'); if (was && was.isConnected && was !== document.body) was.focus(); }
  go.onclick = end; addEventListener('keydown', key, true); return true;
};

/* today's quests and the streak: the arcade's own, shown in the plaza */
function today() {
  const b = $('today'), Q = A.quests(), num = n => n === 1 ? ' day' : ' days'; b.innerHTML = ''; b.append(el('h2', { text: 'Today' }));
  Q.day.forEach(q => { const row = el('div', { class: 'q' + (q.got ? ' got' : '') }, el('div', {}, el('b', { text: q.n }), el('small', { text: q.d.replace(/lessons? or the review/, m => m) }), el('span', { class: 'bar', 'aria-hidden': 'true' }, el('i', { style: 'width:' + Math.round(100 * q.have / q.need) + '%' })))); if (q.done && !q.got) row.append(el('button', { type: 'button', text: 'Collect ' + q.c, 'data-q': q.id, onclick: () => { const c = A.claim(q.id); if (c) { root.WORLD.chord([660, 880], .08); root.WORLD.hud(); if (root.WORLD.now) root.WORLD.now.me.joy = 1; } today(); ($('today').querySelector('button') || $('btoday')).focus(); if (root.WORLD.now && !root.WORLD.now.act) root.WORLD.party(root.WORLD.now); } })); else row.append(el('span', { class: 'n', text: q.got ? 'Collected' : q.have + ' of ' + q.need })); b.append(row); });
  b.append(el('p', { text: Q.streak.n > 0 ? 'Your streak is ' + Q.streak.n + num(Q.streak.n) + '. A weekend or a missed day won’t break it.' : 'Try one question to start a streak.' }), el('button', { type: 'button', id: 'tx', text: 'Close', onclick: shut }));
}
const shut = () => { $('today').hidden = true; $('btoday').setAttribute('aria-expanded', 'false'); $('btoday').focus(); };
$('btoday').onclick = () => { const h = !$('today').hidden; if (h) return shut(); $('map').hidden = true; $('bmap').setAttribute('aria-expanded', 'false'); today(); $('today').hidden = false; $('btoday').setAttribute('aria-expanded', 'true'); $('today').querySelector('button').focus(); };
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('today').hidden) shut(); }); $('bmap').addEventListener('click', () => { $('today').hidden = true; $('btoday').setAttribute('aria-expanded', 'false'); });
})(window);
