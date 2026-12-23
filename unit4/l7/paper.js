/* The scale on paper, for the notes of Lessons 7 and 8. var K = U4Paper(U4Sheet({ ... }));
   K.scale({ L, R: blocks from the bottom up, u: pixels for 1, w, h, cap, empty: 1 the left side, 2 the right side is for students to draw,
             ask: 1 on the blank copy, no outline and no sign, so the drawing does not say whether it balances,
             br: [from, to, from, to] brackets round those blocks, tip: 1 left is too light, -1 right,
             ne: 1 not equal, but held level so that heights can be compared, gap: [how many ones, words] the missing piece in red })
     a block: ['x', height], ['y', height], ['a' or 'g', how many ones], with an optional third part { t: words, off: 1 = taken away } */
window.U4Paper = function (S) {
  'use strict';
  var P = S.P, Tx = S.Tx, K = {}, FILL = { x: '#FFE3A1', y: '#FFC9DA', a: '#CBE9F8', g: '#D6F0CA' }, INK = { x: S.X, y: S.Y, a: S.A, g: S.B };
  function sp(c, d) { return function (q) { return '<span class="' + c + '">' + (q || d) + '</span>'; }; }
  K.x = sp('x', 'x'); K.y = sp('y', 'y'); K.a = sp('A'); K.b = sp('B'); K.m = function (h) { return '<span class="m">' + (/</.test(h) ? h.replace(/(^|>)([^<]*)/g, function (_, a, b) { return a + b.replace(/&\w+;|([acxy])/g, function (q, l) { return l ? '<i>' + l + '</i>' : q; }); }) : h.replace(/[acxy]/g, '<i>$&</i>')) + '</span>'; };
  K.cols = function (t, h, g) { return '<div class="cols" style="grid-template-columns:' + t + ';gap:' + (g || 20) + 'px;align-items:start">' + h + '</div>'; };
  K.work = function (rows) { // letters stay upright inside the blanks
    return '<table class="wk"><tbody>' + rows.map(function (r) { return '<tr><td style="font:14.5px \'Atkinson Hyperlegible\',Arial;color:#4b5565">' + r[0] + '</td><td class="m">' + r[1] + '</td></tr>'; }).join('') + '</tbody></table>'; };
  K.scale = function (o) {
    var w = o.w, h = o.h, bw = Math.min(46, w * .27), cx = [w * .26, w * .76], pan = h - 26, s = '', tip = (o.tip || 0) * 9, u = o.u;
    function tower(L, c, dy, hide) {
      var y = pan - dy, i, Y = [y]; L.forEach(function (q) { var t = q[1] * u, e = q[2] || {}, n = q[0] === 'a' || q[0] === 'g', y0 = y - t; if (e.off) y0 = y; if (!hide) { if (e.off) { s += '<rect x="' + (c - bw / 2 + 2) + '" y="' + (y + 2) + '" width="' + (bw - 4) + '" height="' + (t - 4) + '" fill="#fff" fill-opacity=".9" stroke="#C23A1E" stroke-width="1.6" stroke-dasharray="5 3"/>' + Tx(c, y + t / 2 + 5, e.t || q[0], { f: '#C23A1E', b: 1, z: 15 }); y0 = y + t; } else { s += '<rect x="' + (c - bw / 2) + '" y="' + y0 + '" width="' + bw + '" height="' + t + '" fill="' + FILL[q[0]] + '" stroke="' + INK[q[0]] + '" stroke-width="1.5"/>'; if (n && q[1] <= 5) for (i = 1; i < q[1]; i++) s += P('M' + (c - bw / 2) + ' ' + (y - i * u) + 'h' + bw, { s: INK[q[0]], w: .7 }); if (t > 9) s += Tx(c, (y + y0) / 2 + Math.min(6, t * .36), e.t || (n ? q[1] : '<tspan font-style="italic">' + q[0] + '</tspan>'), { b: 1, z: Math.min(17, t * .95), h: 0 }); } } y = y0; Y.push(y); }); return Y;
    }
    s += P('M' + w * .5 + ' ' + (h - 18) + 'L' + (w * .5 - 15) + ' ' + (h - 2) + 'h30z', { f: '#c3cad6', s: '#5b6575', w: 1.2 }) + P('M' + cx[0] + ' ' + (pan + 6 - tip) + 'L' + cx[1] + ' ' + (pan + 6 + tip), { s: '#5b6575', w: 3 });
    cx.forEach(function (c, i) { s += P('M' + (c - bw * .62) + ' ' + (pan + (i ? tip : -tip) + 1.5) + 'h' + bw * 1.24, { s: S.INK, w: 3 }); });
    var hide = o.empty && !S.DONE, hl = hide && o.empty !== 2, YL = tower(o.L, cx[0], tip, hl), YR = tower(o.R, cx[1], -tip, hide && !hl); if (hide && !hl) YL = YR;
    if (hide && !o.ask) s += '<rect x="' + (cx[hl ? 0 : 1] - bw / 2) + '" y="' + YL[YL.length - 1] + '" width="' + bw + '" height="' + (pan - YL[YL.length - 1]) + '" fill="none" stroke="#9aa3b2" stroke-width="1.3" stroke-dasharray="4 4"/>';
    else if (!hide) (o.br || []).forEach(function (q, i, A) { if (i % 2) return; var b0 = YL[q], b1 = YL[A[i + 1]], r = 7; [-1, 1].forEach(function (d) { var X = cx[0] + d * (bw / 2 + 4); s += P('M' + X + ' ' + (b0 - 1) + 'C' + (X + d * r) + ' ' + (b0 - (b0 - b1) * .25) + ' ' + (X + d * r) + ' ' + (b1 + (b0 - b1) * .25) + ' ' + X + ' ' + (b1 + 1), { s: S.INK, w: 2 }); }); });
    if (o.gap && !hide) { var gy = YL[YL.length - 1] - o.gap[0] * u; s += '<rect x="' + (cx[0] - bw / 2 + 1) + '" y="' + (gy + 1) + '" width="' + (bw - 2) + '" height="' + (o.gap[0] * u - 2) + '" fill="#fff" stroke="#C23A1E" stroke-width="1.7" stroke-dasharray="5 3"/>' + Tx(cx[0], gy + o.gap[0] * u / 2 + 5, o.gap[1], { f: '#C23A1E', b: 1, z: Math.min(15, o.gap[0] * u) }); }
    if (!(hide && o.ask)) s += Tx(w * .51, pan - 22, o.tip || o.ne ? '≠' : '=', { z: 24, b: 1, f: o.tip || o.ne ? '#C23A1E' : S.INK }); if (o.cap) s += Tx(w * .51, 12, o.cap, { z: 13 }); return S.svg(w, h, s, 'A scale with two towers of blocks');
  };
  return K;
};
