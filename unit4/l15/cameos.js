/* The unit's pictures as small drawings, each with a white dot where two things are both true.
   U4Cameo(i) gives the drawing (240 x 150) · U4Cameo.LIST[i] = { n: name, l: lesson, d: [x, y] of the dot } */
(function () {
  'use strict';
  var A = '#5CC8F2', B = '#8DE070', X = '#FFC94D', Y = '#FF7FA8', G = '#7D8CB0';
  function p(d, c, w, f) { return '<path d="' + d + '" stroke="' + (c || 'none') + '" stroke-width="' + (w || 5) + '" fill="' + (f || 'none') + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function r(x, y, w, h, f) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="3" fill="' + f + '"/>'; }
  function c(x, y, z, f) { return '<circle cx="' + x + '" cy="' + y + '" r="' + z + '" fill="' + f + '"/>'; }
  function row(x, y, L) { return L.map(function (q) { var s = r(x, y, q[0] - 3, 30, q[1]); x += q[0]; return s; }).join(''); }
  function camel(x, y) { return '<g transform="translate(' + x + ' ' + y + ') scale(1.25)">' + p('M-12 40V60M-5 40V60M6 40V60M13 40V60', '#C98A2B', 4) + p('M13 34q10 2 11 -14', X, 6) + p('M-17 36q-1 -10 10 -11q4 -12 10 -1q14 1 14 11q-2 8 -17 8t-17 -7z', '', 1, X) + '<ellipse cx="27" cy="18" rx="6" ry="4" fill="' + X + '"/></g>'; }
  function bird(x, y) { return '<g transform="translate(' + x + ' ' + y + ') scale(1.25)">' + p('M-4 40V60M4 40V60', Y, 3.500) + p('M8 34q7 -6 5 -22', Y, 4) + '<ellipse cx="0" cy="35" rx="13" ry="9" fill="#8A83A8"/>' + c(14, 11, 4, Y) + '</g>'; }
  var L = [
    { n: 'Shoreline', l: 1, d: [118, 73], s: p('M18 112L92 26L222 40L170 132Z', '', 1, '#E9C98A') + p('M18 112L92 26L142 31L96 124Z', '', 1, '#1F7FAE') + p('M142 31L96 124', '#fff', 5) + p('M142 31L96 124', A, 3) },
    { n: 'Ramps', l: 2, d: [134, 67], s: [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return r(28 + i * 25, 100 - i * 8, 17, 35 + i * 8, i % 2 ? '#D9A73A' : X); }).join('') + p('M22 103L222 39', A, 6) + p('M22 134L222 14', B, 6) },
    { n: 'Bricks', l: 3, d: [212, 76], s: row(27, 34, [[34, X], [27, A], [34, X], [27, A], [34, X], [27, A]]) + row(27, 86, [[93, X], [90, A]]) + p('M212 26V126', '#fff', 3) },
    { n: 'Light trails', l: 5, d: [120, 74], s: p('M24 130H214M24 130V16', G, 3) + p('M24 122H72V98H120V74H168V50H214', A, 5) + p('M24 26H72V50H120V74H168V98H214', B, 5) },
    { n: 'Lighthouse', l: 6, d: [196, 56], s: '<g opacity=".55">' + p('M44 40L236 58L236 70Z', '', 1, A) + p('M44 112L236 34L236 50Z', '', 1, B) + '</g>' + p('M36 52l-6 34h22l-6 -34z', '', 1, '#F6F3EA') + p('M33 66h16', '#FF6B4A', 6) + r(33, 34, 15, 15, X) + p('M37 122l-5 22h20l-5 -22z', '', 1, '#F6F3EA') + r(34, 105, 15, 14, X) },
    { n: 'Scale', l: 7, d: [120, 113], s: p('M26 104H214', '#F6F3EA', 6) + p('M120 108l-22 32h44z', '', 1, G) + r(48, 42, 40, 58, Y) + r(152, 71, 40, 29, A) + r(152, 42, 40, 26, X) },
    { n: 'Trays', l: 9, d: [120, 76], s: [0, 1].map(function (i) { var y = 58 + i * 66, s = r(22, y, 196, 7, i ? B : A); [0, 1].forEach(function (k) { s += c(158 + k * 36, y - 17, 14, Y) + c(158 + k * 36, y - 17, 5, '#182035'); }); for (var k = 0; k < (i ? 1 : 3); k++) s += p('M' + (32 + k * 30) + ' ' + (y - 34) + 'h22l-4 33h-14z', '', 1, X); return s; }).join('') + p('M144 20l66 116M210 20l-66 116', '#FF6B4A', 4) },
    { n: 'Camels', l: 12, d: [120, 30], s: camel(52, 58) + bird(192, 58) + p('M98 132V44M142 132V44M88 44H152', '#B98A5A', 6) + r(80, 14, 34, 24, A) + r(126, 14, 34, 24, B) }
  ];
  window.U4Cameo = function (i) { return '<svg viewBox="0 0 240 150" aria-hidden="true">' + L[i].s + '</svg>'; };
  U4Cameo.LIST = L;
})();
