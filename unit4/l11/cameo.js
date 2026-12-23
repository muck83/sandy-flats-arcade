/* Small, flat reminders of the earlier pictures: the light trails (Lesson 5), the scale (Lesson 7) and the trays (Lesson 9).
   Cameo.icon('g' | 's' | 'e', size)     for signposts and buttons
   Cameo.graph({ w, h, nx, ny, A, B: lines as [a, b, c], ga, gb: how much is drawn, pt: [x, y, label], sh: 1 shades the square round the crossing })
   Cameo.scale({ w, h, L, R: blocks from the bottom up [['x', height, words]], tip, br: [from, to] a bracket })
   Cameo.trays({ w, h, rows: [{ t: [['x', how many], ['y', how many], ...], p: price, c: 'A' | 'B' | 'W', op, sign }] })
   Colours come from CSS (class cm), so the same drawing works on dark, bright and white. */
window.Cameo = (function () {
  'use strict';
  var C = {}, N = 0;
  function svg(w, h, s, alt, cls) { return '<svg class="cm ' + (cls || '') + '" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + alt + '">' + s + '</svg>'; }
  function ln(x1, y1, x2, y2, c, w) { return '<path d="M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + 'L' + x2.toFixed(1) + ' ' + y2.toFixed(1) + '" class="s' + c + '" stroke-width="' + (w || 3) + '" stroke-linecap="round" fill="none"/>'; }
  function tx(x, y, t, z, c) { return '<text x="' + x + '" y="' + y + '" font-size="' + z + '" class="t' + (c || '') + '" text-anchor="middle">' + t + '</text>'; }
  C.icon = function (k, z) {
    var s = k === 'g' ? ln(5, 3, 5, 31, 'k', 2) + ln(3, 29, 33, 29, 'k', 2) + ln(7, 24, 30, 7, 'A', 3.4) + ln(9, 5, 29, 26, 'B', 3.4) + '<circle cx="18.500" cy="15.500" r="3.600" class="fk"/>'
      : k === 's' ? ln(5, 25, 31, 25, 'k', 2.6) + '<path d="M18 25l-6 8h12z" class="fk"/><rect x="5" y="12" width="9" height="12" rx="1.5" class="fy"/><rect x="22" y="12" width="9" height="7" rx="1.5" class="fA"/><rect x="22" y="18" width="9" height="6" rx="1" class="fx"/>'
        : '<rect x="2" y="13" width="32" height="4" rx="2" class="fA"/><rect x="2" y="29" width="32" height="4" rx="2" class="fB"/>' + [4, 17].map(function (y, i) { return '<circle cx="26" cy="' + (y + 5) + '" r="4.200" class="fy"/><circle cx="26" cy="' + (y + 5 + i * 3) + '" r="1.500" class="hole"/>'; }).join('').replace(/cy="22"/g, 'cy="25"') + '<rect x="6" y="5" width="7" height="8" rx="1.500" class="fx"/><path d="M21 4l10 9M21 30l0 0" class="sr" stroke-width="2.400" fill="none"/><path d="M21 21l10 9" class="sr" stroke-width="2.400" fill="none"/>';
    return '<svg class="cm ic3" width="' + (z || 36) + '" height="' + (z || 36) + '" viewBox="0 0 36 36" aria-hidden="true">' + s + '</svg>';
  };
  C.graph = function (o) {
    var w = o.w, h = o.h, l = o.l || 26, b = o.b || 24, u = (w - l - 10) / o.nx, v = (h - b - 10) / o.ny, s = '', i, id = 'cg' + (++N), X = function (x) { return l + x * u; }, Y = function (y) { return h - b - y * v; }, st = o.st || 2;
    for (i = 0; i <= o.nx; i++) s += '<path d="M' + X(i) + ' ' + Y(0) + 'V' + Y(o.ny) + '" class="sg"/>'; for (i = 0; i <= o.ny; i++) s += '<path d="M' + X(0) + ' ' + Y(i) + 'H' + X(o.nx) + '" class="sg"/>';
    if (o.sh) s += '<rect x="' + X(Math.floor(o.pt[0])) + '" y="' + Y(Math.floor(o.pt[1]) + 1) + '" width="' + u + '" height="' + v + '" class="shd"/>';
    s += ln(X(0), Y(0), X(o.nx), Y(0), 'x', 2.6) + ln(X(0), Y(0), X(0), Y(o.ny), 'y', 2.6); for (i = 0; i <= o.nx; i += st) s += tx(X(i), h - b + 17, i, o.z || 14, 'g'); for (i = st; i <= o.ny; i += st) s += tx(l - 12, Y(i) + 5, i, o.z || 14, 'g');
    s += '<clipPath id="' + id + '"><rect x="' + X(0) + '" y="' + Y(o.ny) + '" width="' + (X(o.nx) - X(0)) + '" height="' + (Y(0) - Y(o.ny)) + '"/></clipPath><g clip-path="url(#' + id + ')">';
    [['A', o.ga], ['B', o.gb]].forEach(function (q) { var E = o[q[0]], g = q[1] == null ? 1 : q[1]; if (!E || g <= 0) return; var x1 = 0, x2 = o.nx * g, f = function (x) { return (E[2] - E[0] * x) / E[1]; }; s += ln(X(x1), Y(f(x1)), X(x2), Y(f(x2)), q[0], o.lw || 4); }); s += '</g>';
    if (o.pt && o.po !== 0) { s += '<circle cx="' + X(o.pt[0]) + '" cy="' + Y(o.pt[1]) + '" r="' + (o.r || 6) + '" class="fk"/>'; if (o.pt[2]) s += '<text x="' + (X(o.pt[0]) + 12) + '" y="' + (Y(o.pt[1]) + (o.pdy || -8)) + '" font-size="' + (o.pz || 20) + '" class="t halo" text-anchor="start">' + o.pt[2] + '</text>'; }
    return svg(w, h, s, 'Two lines on a graph');
  };
  C.scale = function (o) {
    var w = o.w, h = o.h, bw = Math.min(62, w * .24), cx = [w * .27, w * .75], y0 = h - 24, t = (o.tip || 0) * 9, all = Math.max.apply(null, [o.L, o.R].map(function (L) { return L.reduce(function (a, q) { return a + q[1]; }, 0); })), u = (h - 34) / (o.H || all), s = '', top = [];
    s += '<path d="M' + w * .51 + ' ' + (y0 + 4) + 'l-14 18h28z" class="fg"/>' + ln(cx[0], y0 + 5 - t, cx[1], y0 + 5 + t, 'g2', 4);
    [o.L, o.R].forEach(function (L, i) { var y = y0 + (i ? t : -t), Y = [y], c = cx[i]; s += ln(c - bw * .62, y + 2, c + bw * .62, y + 2, 'k', 3.4); L.forEach(function (q) { var e = q[1] * u; s += '<rect x="' + (c - bw / 2) + '" y="' + (y - e + .8) + '" width="' + bw + '" height="' + (e - 1.6) + '" rx="3" class="f' + (q[0] === 'a' ? 'A' : q[0] === 'b' ? 'B' : q[0]) + '"/>'; if (e > 11) s += '<text x="' + c + '" y="' + (y - e / 2 + Math.min(20, e * .8) * .34) + '" font-size="' + Math.min(20, e * .8) + '" class="in" text-anchor="middle">' + (q[2] == null ? '<tspan font-style="italic">' + q[0] + '</tspan>' : q[2]) + '</text>'; y -= e; Y.push(y); }); if (!i) top = Y; });
    if (o.br) [-1, 1].forEach(function (d) { var X = cx[0] + d * (bw / 2 + 5), a = top[o.br[0]] - 1, b = top[o.br[1]] + 1; s += '<path d="M' + X + ' ' + a + 'C' + (X + d * 8) + ' ' + (a - (a - b) * .3) + ' ' + (X + d * 8) + ' ' + (b + (a - b) * .3) + ' ' + X + ' ' + b + '" class="sk" stroke-width="3" fill="none"/>'; });
    return svg(w, h, s + tx(w * .51, y0 - 16, o.tip ? '≠' : '=', 28), 'A scale with towers of blocks');
  };
  C.trays = function (o) {
    var w = o.w, n = o.rows.length, rh = o.h / n, s = '', k = Math.min(rh * .5, 34);
    o.rows.forEach(function (r, i) { var y = rh * i + rh * .74, x = 12, g = ''; if (r.sign) g += tx(12, y - k * .3, r.sign, 26); x = 30;
      r.t.forEach(function (q) { for (var j = 0; j < Math.abs(q[1]); j++) { var gone = q[1] < 0, cut = q[2]; if (q[0] === 'x') g += '<path d="M' + (x + 3) + ' ' + (y - k) + 'h' + k * .62 + 'l-' + k * .1 + ' ' + k * .92 + 'h-' + k * .42 + 'z" class="' + (gone ? 'gone' : 'fx') + '"/>'; else g += '<circle cx="' + (x + k * .4) + '" cy="' + (y - k * .44) + '" r="' + k * .4 + '" class="' + (gone ? 'gone' : 'fy') + '"/>' + (gone ? '' : '<circle cx="' + (x + k * .4) + '" cy="' + (y - k * .44) + '" r="' + k * .14 + '" class="hole"/>'); if (cut) g += ln(x, y - k * .95, x + k * .8, y, 'r', 3); x += k * .95; } x += 7; });
      g += '<rect x="28" y="' + y + '" width="' + (w - 100) + '" height="5" rx="2.500" class="f' + (r.c || 'g') + '"/><rect x="' + (w - 62) + '" y="' + (y - k * .92) + '" width="56" height="' + (k * .92 + 5) + '" rx="8" class="f' + (r.c || 'g') + '"/><text x="' + (w - 34) + '" y="' + (y - k * .2) + '" font-size="21" class="in" text-anchor="middle">' + r.p + '</text>'; s += '<g opacity="' + (r.op == null ? 1 : r.op) + '">' + g + '</g>'; });
    return svg(w, o.h, s, 'Orders on trays with their prices');
  };
  return C;
})();
