/* The trays of Lessons 9 and 10, drawn on paper. var D = U4Paper(S) (S from lib/sheet.js).
   D.order(X, Y, a, b, c, { cols: [juices, doughnuts], who, col, ring: [juices, doughnuts, coins], pen: 1 only on the completed copy, no: 1 without coins, plain: 1 without price tags,
       lx, ly: words on the tags in place of x and y })   The letters stand on small white price tags, as in picture.js.
     X, Y: left end and floor of the tray. a, b below 0: dashed outlines. Returns svg; D.wide(cols, c) says how wide it is. */
window.U4Paper = function (S) {
  'use strict';
  var P = S.P, Tx = S.Tx, INK = S.INK, GOLD = '#F8CF6A', PINK = '#F7B3CC', RED = '#C23A1E', W = 25, FILL = { A: '#A9DDF5', B: '#BFE8B0', W: '#E3E8EF' };
  function it(t) { return '<tspan font-style="italic" font-family="STIX Two Text, Cambria, serif">' + t + '</tspan>'; }
  function tag(x, y, t) { return '<rect x="' + (x - 6.2) + '" y="' + (y - 10.4) + '" width="12.4" height="13.4" rx="2" fill="#fff" stroke="' + INK + '" stroke-width=".8"/>' + Tx(x, y, t, { z: 12.5, b: 1, h: 0 }); }
  function cup(x, y, gap, lab) { var d = 'M' + (x - 9) + ' ' + (y - 26) + 'h18l-2.6 25h-12.8z'; return P(d, gap ? { s: RED, w: 1.4, d: '3 2.5' } : { f: GOLD, s: INK, w: 1.2 }) + (gap ? '' : P('M' + (x - 10.5) + ' ' + (y - 27) + 'h21M' + (x + 2) + ' ' + (y - 27) + 'l3 -8', { s: INK, w: 1.8 })) + (gap ? Tx(x, y - 9, lab || '−' + it('x'), { z: 13, b: 1, h: 0, f: RED }) : lab === '' ? '' : tag(x, y - 8.5, lab || it('x'))); }
  function nut(x, y, gap, lab) { var c = '<circle cx="' + x + '" cy="' + (y - 12) + '" r="'; return c + '11" fill="' + (gap ? 'none' : PINK) + '" stroke="' + (gap ? RED : INK) + '" stroke-width="1.3"' + (gap ? ' stroke-dasharray="3 2.5"' : '') + '/>' + (gap ? '' : c + '6.5" fill="#fff" stroke="' + INK + '" stroke-width=".9"/>') + (gap ? Tx(x, y - 8, lab || '−' + it('y'), { z: 12.5, b: 1, h: 0, f: RED }) : lab === '' ? '' : tag(x, y - 7.5, lab || it('y'))); }
  function coins(x, y, n, f) { var s = '', i; for (i = 0; i < n; i++) s += '<ellipse cx="' + (x + 9 + Math.floor(i / 10) * 20) + '" cy="' + (y - 4 - (i % 10) * 3 - (i % 10 > 4 ? 1 : 0)) + '" rx="8.5" ry="2.8" fill="' + f + '" stroke="' + INK + '" stroke-width=".7"/>'; return s; }
  function order(X, Y, a, b, c, o) {
    o = o || {}; if (o.pen && !S.DONE) return ''; var k = o.cols || [Math.abs(a), Math.abs(b)], s = '', i, x0 = X + k[0] * W, y0 = x0 + 5, e = y0 + k[1] * W, col = S[o.col] || INK, lo = a ? x0 - Math.abs(a) * W : y0, hi = b ? y0 + Math.abs(b) * W : x0, cx = e + 26;
    s += P('M' + (lo - 2) + ' ' + (Y + 2) + 'H' + (hi + 2), { s: col, w: 3 }); for (i = 0; i < Math.abs(a); i++) s += cup(x0 - (i + .5) * W, Y, a < 0, o.plain ? '' : o.lx); for (i = 0; i < Math.abs(b); i++) s += nut(y0 + (i + .5) * W, Y, b < 0, o.plain ? '' : o.ly);
    if (!o.no) s += Tx(e + 12, Y - 8, '=', { z: 18, b: 1 }) + P('M' + (cx - 2) + ' ' + (Y + 2) + 'h' + (Math.max(1, Math.ceil(c / 10)) * 20 + 2), { s: col, w: 3 }) + coins(cx, Y, c, FILL[o.col || 'W']) + Tx(cx + Math.max(1, Math.ceil(c / 10)) * 20 + 6, Y - 8, c, { a: 'start', b: 1, z: 15, f: col });
    if (o.who) s += Tx(lo - 2, Y - 42, o.who, { a: 'start', b: 1, z: 13.5, f: col });
    if (o.ring && S.DONE) { var r = o.ring; s += P('M' + (x0 - r[0] * W - 1) + ' ' + (Y - 37) + 'H' + (y0 + r[1] * W + 1) + 'V' + (Y + 7) + 'H' + (x0 - r[0] * W - 1) + 'z', { s: S.PEN, w: 2 }); } return s;
  }
  return { order: order, cup: cup, nut: nut, coins: coins, W: W, it: it, wide: function (k, c) { return k[0] * W + 5 + k[1] * W + 26 + Math.max(1, Math.ceil(c / 10)) * 20 + 32; } };
};
