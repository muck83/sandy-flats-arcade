/* The unit's pictures as small drawings (160 x 120), for the look back at the end of the unit.
   g 'both': a picture where two things are both true at one place, marked by a white dot at d (High ground is a lit region, so
   it has no dot) · g 'way': a way to find that place, never with a dot.
   U4Cameo(i, dot) gives drawing i; dot: 1 draws its white dot too · U4Cameo.LIST[i] = { n: name, l: lesson, g, d, t: what is both true }
   U4Cameo.START: Lesson 1, one clue and its whole line of answers · U4Cameo.paper(svg): the same drawing for a white page */
(function () {
  'use strict';
  var A = '#5CC8F2', B = '#8DE070', X = '#FFC94D', Y = '#FF7FA8', G = '#7D8CB0', SAND = '#E9C98A', W = '#fff';
  function p(d, c, w, f, o) { return '<path d="' + d + '" stroke="' + (c || 'none') + '" stroke-width="' + (w || 4) + '" fill="' + (f || 'none') + '" stroke-linecap="round" stroke-linejoin="round"' + (o ? ' opacity="' + o + '"' : '') + '/>'; }
  function r(x, y, w, h, f, o) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="2.500" fill="' + f + '"' + (o ? ' opacity="' + o + '"' : '') + '/>'; }
  function c(x, y, z, f) { return '<circle cx="' + x + '" cy="' + y + '" r="' + z + '" fill="' + f + '"/>'; }
  function camel(x, y, k) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')">' + p('M-12 40V60M-5 40V60M6 40V60M13 40V60', '#C98A2B', 4) + p('M13 34q10 2 11 -14', X, 6) + p('M-17 36q-1 -10 10 -11q4 -12 10 -1q14 1 14 11q-2 8 -17 8t-17 -7z', '', 1, X) + '<ellipse cx="27" cy="18" rx="6" ry="4" fill="' + X + '"/></g>'; }
  function bird(x, y, k) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')">' + p('M-4 40V60M4 40V60', Y, 3.500) + p('M8 34q7 -6 5 -22', Y, 4) + '<ellipse cx="0" cy="35" rx="13" ry="9" fill="#8A83A8"/>' + c(14, 11, 4, Y) + '</g>'; }
  function tower(x, y) { return p('M' + (x - 5) + ' ' + y + 'l-3 24h16l-3 -24z', '', 1, '#F6F3EA') + p('M' + (x - 6) + ' ' + (y + 11) + 'h12', '#FF6B4A', 4) + r(x - 6, y - 9, 12, 9, X); }
  function gauge(x, col, k) { return r(x - 11, 16, 22, 50, '#33415F') + r(x - 11, 26 + 22 * k, 22, 40 - 22 * k, X) + r(x - 11, 26, 22, 22 * k, Y) + p('M' + (x - 14) + ' 26H' + (x + 14), col, 4) + p('M' + (x - 6) + ' 8l4 4l8 -9', col, 3.500); }
  function cup(x, y, k) { return p('M' + x + ' ' + y + 'h' + 14 * k + 'l-' + 2.5 * k + ' ' + 19 * k + 'h-' + 9 * k + 'z', '', 1, X); } function ring(x, y, k) { return '<circle cx="' + x + '" cy="' + y + '" r="' + 6.5 * k + '" fill="none" stroke="' + Y + '" stroke-width="' + 5 * k + '"/>'; }
  var L = [
    { n: 'Two savers', l: 2, g: 'both', t: 'the same coins', d: [110, 46.8], s: [0, 1, 2, 3, 4, 5, 6].map(function (i) { var x = 22 + i * 22; return r(x - 7, 108 - (3 * i + 5) * 3.6, 6.5, (3 * i + 5) * 3.6, A, .4) + r(x + .5, 108 - (i + 13) * 3.6, 6.5, (i + 13) * 3.6, B, .4); }).join('') + p('M22 90L154 25.200', A) + p('M22 61.200L154 39.600', B) },
    { n: 'Two gauges', l: 4, g: 'both', t: 'both exactly right', d: [80, 93], s: p('M8 74L152 112', A) + p('M8 112L152 74', B) + gauge(56, A, .45) + gauge(104, B, .8) },
    { n: 'Light trails', l: 5, g: 'both', t: 'on both trails', d: [54, 49.5], s: [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (i) { return [0, 2, 4, 6, 8].map(function (j) { return c(24 + i * 15, 112 - j * 12.5, 1.5, G); }).join(''); }).join('') + p('M24 112H146', X, 3) + p('M24 112V10', Y, 3) + p('M24 99.500L76.500 12', A, 5) + p('M24 24.500L129 112', B, 5) },
    { n: 'Lighthouse', l: 6, g: 'both', t: 'in both lights', d: [112, 54], s: p('M20 84L154 40.300', A, 13, '', .3) + p('M20 30L154 65', B, 13, '', .3) + p('M20 84L154 40.300', A, 3) + p('M20 30L154 65', B, 3) + tower(16, 34) + tower(16, 88) },
    { n: 'Camels', l: 12, g: 'both', t: 'fits both counts', d: [74, 49.6], s: p('M30 100H146', X, 3) + p('M30 100V10', Y, 3) + p('M30 16L140 100', A) + p('M52 16L107 100', B) + camel(126, 62, .5) + bird(14, 8, .5) },
    { n: 'Radar', l: 13, g: 'both', t: 'on both paths', d: [134, 27], s: r(4, 6, 152, 110, '#0B3A42') + p('M14 114L151 13.500', A, 3.500) + p('M14 93L151 17.600', B, 3.500) + c(44, 93, 5, A) + c(74, 71, 5, A) + c(34, 82, 5, B) + c(54, 71, 5, B) },
    { n: 'High ground', l: 14, g: 'both', t: 'dry in both floods', d: null, s: p('M14 10H146V110H14Z', '', 1, '#1F7FAE') + p('M14 50L14 110H146Z', '', 1, '#2F8F5B') + p('M14 10L14 50L102 90Z', W, 3.500, SAND) },
    { n: 'Make copies', l: 3, g: 'way', s: [0, 1, 2].map(function (i) { return r(18, 14 + i * 34, 72, 26, X) + r(94, 14 + i * 34, 22, 26, A) + r(120, 14 + i * 34, 22, 26, A); }).join('') },
    { n: 'Swap', l: 7, g: 'way', s: r(22, 22, 36, 84, Y) + r(102, 22, 36, 34, A) + r(102, 59, 36, 47, X) + p('M66 46h26m-8 -7l8 7l-8 7', W, 3.500) + p('M94 82h-26m8 -7l-8 7l8 7', W, 3.500) },
    { n: 'Package', l: 8, g: 'way', s: [0, 1, 2].map(function (i) { var x = 10 + i * 48; return r(x + 6, 30, 32, 26, A) + r(x + 6, 59, 32, 43, X) + p('M' + x + ' 22V108H' + (x + 44) + 'V22', W, 3); }).join('') },
    { n: 'Cancel', l: 9, g: 'way', s: [0, 1].map(function (i) { var y = 54 + i * 54, s = r(10, y, 140, 6, i ? B : A) + ring(112, y - 12, 1) + ring(134, y - 12, 1); for (var k = 0; k < (i ? 1 : 3); k++) s += cup(16 + k * 24, y - 25, 1.2); return s; }).join('') + p('M100 26l46 78M146 26l-46 78', '#FF6B4A', 3.500) },
    { n: 'Order it twice', l: 10, g: 'way', s: r(8, 78, 50, 6, B) + cup(13, 54, 1.15) + ring(45, 67, 1) + p('M66 66h22m-7 -7l7 7l-7 7', W, 3.500) + [0, 1].map(function (i) { return r(98, 50 + i * 52, 54, 6, B) + cup(104, 26 + i * 52, 1.15) + ring(138, 39 + i * 52, 1); }).join('') },
    { n: 'Three roads', l: 11, g: 'way', s: p('M6 112L80 26L154 112Z', '', 1, '#4B5B84') + p('M22 112Q34 74 80 28', X, 4) + p('M80 112Q66 70 80 28', A, 4) + p('M138 112Q124 74 80 28', B, 4) + p('M80 28V6', W, 3) + p('M80 6l18 6l-18 6z', '', 1, '#FF6B4A') }
  ];
  function svg(s) { return '<svg viewBox="0 0 160 120" aria-hidden="true">' + s + '</svg>'; }
  function dot(q) { return q ? c(q[0], q[1], 9, 'rgba(255,255,255,.35)') + c(q[0], q[1], 5.5, W) : ''; }
  window.U4Cameo = function (i, on) { return svg(L[i].s + (on ? dot(L[i].d) : '')); };
  U4Cameo.LIST = L; U4Cameo.both = L.map(function (q, i) { return i; }).filter(function (i) { return L[i].g === 'both'; }); U4Cameo.ways = L.map(function (q, i) { return i; }).filter(function (i) { return L[i].g === 'way'; });
  U4Cameo.START = svg(p('M14 10H146V110H14Z', '', 1, SAND) + p('M14 10L124 110H14Z', '', 1, '#1F7FAE') + p('M14 10L124 110', W, 6) + p('M14 10L124 110', A, 3.500));
  U4Cameo.paper = function (s) { return s.replace(/rgba\(255,255,255,.35\)/g, '#fff').replace(/#fff"\/><circle([^>]*)fill="#fff"/g, '#fff"/><circle$1fill="#161b24"').replace(/stroke="#fff"/g, 'stroke="#161b24"').replace(/#F6F3EA/g, '#6b7686').replace(/#33415F/g, '#cfd6e0').replace(/#4B5B84/g, '#cfd6e0').replace(/#0B3A42/g, '#e3ecee').replace(/#5CC8F2/g, '#0A6E9C').replace(/#8DE070/g, '#2F7D1C').replace(/#FFC94D/g, '#D08A00').replace(/#FF7FA8/g, '#B8245F').replace(/#1F7FAE/g, '#8CCBE8').replace(/#2F8F5B/g, '#A9D9A0'); };
})();
