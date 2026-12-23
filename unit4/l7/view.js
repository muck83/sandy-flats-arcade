/* Slides for Lessons 7 and 8: shows the scale for the slide and step you are on. A slide has st: [a state for each step],
   and x, y, H for its blocks. A state with cmp: 1 does not balance: the scale is held, the missing piece is shown, and then it tips. Going forward a step plays the change; anything else jumps. now(): the state, for a live tool */
/* slanted letters in the plain equations of the answer slides */
window.SwapText = function (D) { D.forEach(function (d) { d.html = d.html && d.html.replace(/(<(p|span) class="(?:mm )?m">)([^]*?)(<\/\2>)/g, function (_, a, t, h, z) { return a + U4Pairs.ital(h) + z; }); }); return D; };
window.SwapView = function (T, P) {
  'use strict';
  var from = null, to = null, t0 = -9, slide = null, step = 0, D = 1.5, live = null;
  return function (Z, t, s, st) {
    var L = s.st, q = s.now ? s.now() : L && L[Math.min(st, L.length - 1)], k; if (!q) { slide = s; to = null; return; }
    if (q !== to) { if (slide === s && to && st >= step) { from = to; t0 = t; D = q.d || 1.5; } else { from = q; D = q.d || 1.5; t0 = q.cmp ? t - D : -99; } to = q; } slide = s; step = st;
    k = Math.min(1, (t - t0) / D); var cm = k < 1 ? { hold: to.cmp ? 1 : 0, gap: from.cmp ? 1 : 0 } : to.cmp ? Swap.cmp(t - t0 - D) : { hold: 0, gap: 0 }, v = q.v || s, w = from.v || s;
    P.draw({ a: from, b: k < 1 ? to : null, t: k, x: w.x + (v.x - w.x) * k, y: w.y + (v.y - w.y) * k, H: to.H ? (from.H || to.H) + (to.H - (from.H || to.H)) * k : s.H, op: Z.op, cop: Z.cop, lev: k < 1 ? 0 : Z.lev, hold: Math.max(Z.hold || 0, cm.hold), gap: Math.max(Z.gap || 0, cm.gap), seam: to.plain ? 0 : 1, sign: Z.ask > .5 ? '?' : null });
    if (k >= 1) from = to;
  };
};
