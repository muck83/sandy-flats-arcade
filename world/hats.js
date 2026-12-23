/* Sandy Flats world: the hats modelled by hand, on a head whose brim line is at y = 0 and whose half-width there is about .3.
   WORLD_HATS[i](K) adds pieces to the kit K (see kit() in world/cast.js): K.lathe(points, colour, o), K.ball, K.tube, K.box, K.cone.
   Colours are the ones in the 2D drawing of the same hat. */
(root => {
'use strict';
const H = {}, bend = (geo, f) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const q = f(p.getX(i), p.getY(i), p.getZ(i)); p.setXYZ(i, q[0], q[1], q[2]); } geo.computeVertexNormals(); };
// a dome from radius r at y0 up to height h
const dome = (r, h, y0 = 0, e = 2.3, n = 14) => { const q = []; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI / 2; q.push([r * Math.pow(Math.cos(a), 2 / e) + .001, y0 + h * Math.pow(Math.sin(a), 2 / e)]); } return q; };
function cap(K, c, d, back) {
  K.lathe(dome(.335, .3, -.02), c); K.ball(.032, d, [0, .285, 0], [1, .6, 1]);
  const f = back ? -1 : 1; K.peak(.3, .27, d, f, back ? .02 : 0);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + .52; K.tube([0, .1, .2, .3, .4, .5, .6, .7, .8, .9, 1].map(k => { const t = k * Math.PI / 2, r = .338 * Math.pow(Math.cos(t), .87); return [Math.sin(a) * r, -.02 + .303 * Math.pow(Math.sin(t), .87), Math.cos(a) * r]; }), .0045, d); }
}
H[1] = K => cap(K, '#E8452C', '#B8321F'); H[11] = K => cap(K, '#1F4FA8', '#2E6BD9', 1);
H[2] = K => { K.lathe(dome(.33, .36, 0), '#3BAF7A', { rib: 26, amp: .011 }); K.lathe([[.31, -.05], [.35, -.045], [.365, .01], [.35, .065], [.31, .07]], '#2A8A5E', { rib: 40, amp: .012 }); K.ball(.085, '#fff', [0, .4, 0], null, .012); };
H[3] = K => { K.lathe([...Array(17)].map((_, i) => [.2 * (1 - i / 16) + .003, .06 + i / 16 * .5]), '#FF8FD1', { stripe: y => (y > .15 && y < .2) || (y > .34 && y < .385) ? '#FFE14D' : null }); K.ball(.06, '#FFE14D', [0, .575, 0], null, .01); K.ring(.2, .018, '#FFE14D', .065); };
H[5] = K => { K.lathe([[.275, 0], [.27, .1], [.265, .25], [.285, .42], [.29, .435], [.28, .445], [.001, .445]], '#3B3B52'); K.lathe([[.27, 0], [.4, -.012], [.475, .012], [.485, .026], [.47, .034], [.38, .012], [.27, .03]], '#3B3B52'); K.lathe([[.276, .025], [.285, .03], [.281, .1], [.27, .105]], '#E8452C'); };
H[6] = K => {
  const g = K.lathe([[.285, 0], [.29, .06], [.27, .18], [.24, .27], [.17, .305], [.001, .3]], '#B8763A'); bend(g, (x, y, z) => [x * (1 - .12 * y), y - (y > .15 ? .1 * Math.exp(-x * x / .006) * (y - .15) / .15 : 0), z * 1.05]);
  const b = K.lathe([[.27, 0], [.42, -.015], [.55, 0], [.585, .012], [.575, .026], [.42, .012], [.27, .03]], '#B8763A'); bend(b, (x, y, z) => [x, y + Math.pow(Math.max(0, Math.abs(x) - .28), 1.5) * 1.15 - Math.max(0, Math.abs(z) - .35) * .12, z * .95]);
  K.lathe([[.288, .02], [.3, .025], [.297, .07], [.283, .075]], '#A0642D');
};
function pointy(K, c, d, band) {
  const q = [], n = 26; for (let i = 0; i <= n; i++) { const k = i / n; q.push([.29 * Math.pow(1 - k, .85) + .004, k * .72]); }
  bend(K.lathe(q, c, { rib: 7, amp: .006 }), (x, y, z) => { const k = Math.max(0, y / .72); return [x + k * k * k * .2, y - k * k * k * .06, z]; });
  K.lathe([[.27, .02], [.42, -.03], [.5, -.05], [.52, -.036], [.5, -.016], [.4, .018], [.28, .06]], d); K.ring(.287, .03, band, .055);
}
H[7] = K => { pointy(K, '#4B3BB8', '#3A2C99', '#FFE14D'); [[.1, .22, .245], [-.13, .34, .12], [.03, .42, .165], [-.04, .16, .27], [.16, .35, .06]].forEach(p => K.star(.036, '#FFE14D', p)); };
H[25] = K => { pointy(K, '#3B2A5E', '#2C1F47', '#9B6BFF'); K.box([.1, .08, .02], '#FFE14D', [0, .055, .31]); K.box([.055, .04, .03], '#9B6BFF', [0, .055, .312]); };
H[9] = K => { K.lathe([[.265, -.01], [.292, -.012], [.302, .09], [.287, .1], [.265, .09]], '#FFC94A', { metal: 1 }); for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, x = Math.sin(a) * .287, z = Math.cos(a) * .287; K.cone(.075, .2, '#FFC94A', [x, .18, z], a, { metal: 1 }); K.ball(.028, ['#E8452C', '#53B7FF', '#4FD97A'][i % 3], [x, .295, z]); K.ball(.02, ['#53B7FF', '#E8452C', '#4FD97A'][i % 3], [Math.sin(a + .45) * .3, .04, Math.cos(a + .45) * .3]); } };
H[10] = K => { K.ring(.24, .032, '#FFE14D', .36, { glow: 1 }); };
H[12] = K => { K.lathe([[.31, 0], [.3, .1], [.275, .215], [.24, .245], [.001, .25]], '#F2D27A'); K.lathe([[.3, .01], [.4, -.06], [.46, -.11], [.468, -.1], [.41, -.035], [.31, .04]], '#E5BE55'); K.lathe([[.308, .02], [.318, .024], [.313, .065], [.303, .068]], '#C9952E'); };
H[15] = K => { K.lathe([[.29, -.02], [.305, -.015], [.3, .16], [.28, .17]], '#ffffff'); const g = K.lathe([[.27, .14], [.36, .2], [.4, .29], [.36, .38], [.22, .43], [.001, .44]], '#ffffff', { rib: 11, amp: .02 }); g.computeVertexNormals(); };
H[16] = K => { K.lathe([[.3, -.03], [.31, -.02], [.3, .12], [.001, .13]], '#2b2b3a'); K.box([.62, .028, .62], '#222230', [0, .15, 0], Math.PI / 4); K.ball(.025, '#FFC94A', [0, .17, 0]); K.tube([[0, .17, 0], [.16, .172, .12], [.3, .165, .2], [.325, .1, .22], [.327, 0, .222]], .009, '#FFC94A'); K.lathe([[.001, 0], [.02, -.01], [.026, -.1], [.001, -.1]], '#FFC94A', { at: [.327, .01, .222] }); };
H[24] = K => { K.lathe(dome(.33, .28, .01, 2.5), '#FFC107'); K.lathe([[.31, 0], [.385, -.012], [.395, .003], [.38, .016], [.31, .032]], '#E0A000'); [-1, 0, 1].forEach(s => K.tube([...Array(13)].map((_, i) => { const a = -1.2 + i / 12 * 2.4; return [s * .085, .012 + .292 * Math.pow(Math.cos(a), .8), Math.sin(a) * .335 * (1 - Math.abs(s) * .04)]; }), .017, '#FFB300')); };
H[26] = K => { const n = 22; bend(K.lathe([...Array(n + 1)].map((_, i) => [.305 * Math.pow(1 - i / n, .8) + .004, .02 + i / n * .6]), '#E8452C'), (x, y, z) => { const k = Math.max(0, (y - .1) / .5); return [x + k * k * .38, y - k * k * .24, z]; }); K.lathe([[.29, -.05], [.35, -.045], [.37, .015], [.35, .07], [.29, .075]], '#ffffff', { rib: 23, amp: .012 }); K.ball(.075, '#ffffff', [.385, .375, 0], null, .012); };
root.WORLD_HATS = H;
})(typeof window !== 'undefined' ? window : globalThis);
