/* Sandy Flats world: the shop. It is the real Wardrobe (sfa-wardrobe.js) beside a 3D mirror, so every item, price, level, mood, dye and
   saved look is the same in both, and there is one place where coins are spent. Drag the picture to walk round your avatar. */
(root => {
'use strict';
const box = () => document.getElementById('panel'), el = root.WORLD_PLAY.el; let visit = 0, asked = '';
root.WORLD.gate('shop', {
  enter(W) {
    const b = box(), inner = el('div', { id: 'ward' }), close = el('button', { type: 'button', id: 'pleave', text: 'Leave the shop', onclick: () => root.WORLD.home() }); b.innerHTML = ''; b.className = 'shop'; b.setAttribute('role', 'region'); b.setAttribute('aria-label', 'Shop'); b.append(el('div', { class: 'ph' }, el('h2', { text: 'Shop' }), el('span', { class: 'gap' }), close), inner);
    const M = W.me.g.position, face = Math.atan2(8.2, 10.2); M.set(-4.9, 1.39, -6.1); W.me.yaw = face; W.me.go = 0; W.orbit.y = 0; W.floor = () => 1.39; if (W.pet.o && !W.pet.o.free) W.pet.g.position.set(-5.9, 1.39, -5.3); W.companyBeside = 1;
    W.view = (pos, look) => { const wide = innerWidth > 900, a = face + W.orbit.y, d = wide ? 5.2 : 4.7, side = wide ? 1.25 : 0, up = wide ? 1 : -.75; pos.set(M.x + Math.sin(a) * d + Math.cos(a) * side, M.y + 1.5 + up * .1, M.z + Math.cos(a) * d - Math.sin(a) * side); look.set(M.x + Math.cos(a) * side, M.y + up, M.z - Math.sin(a) * side); return 4; };
    const now = ++visit; asked = W.me.code; const wear = code => { if (now !== visit || code === asked) return;   // a late redraw of a shop you have left changes nothing
      asked = code; W.wear(code).then(ok => { if (ok) { if (now === visit) { W.burst(M.clone().setY(M.y + .9), 26, ['#fff', '#ffd23f', '#ff8fcb'], 2.2, 2.6, .8); } } }); };
    root.SFA_WARDROBE.mount(inner, { onShow: wear, onChange: () => root.WORLD.hud(), onBuy: () => { root.WORLD.hud(); W.me.joy = 1; W.burst(M.clone().setY(M.y + 1), 90, ['#ffd23f', '#ff6f91', '#53b7ff', '#4fd97a'], 3.6, 3.4, 1.4); root.WORLD.chord([523, 659, 784, 1047]); } }); close.focus();
  },
  // you leave in what you own: anything only tried on goes back
  leave(W) { const b = box(); visit++; b.innerHTML = ''; b.className = ''; b.removeAttribute('role'); W.companyBeside = 0; const mine = root.WORLD.look(); if (asked !== mine) W.wear(mine); asked = ''; },
  frame() { }
});
})(window);
