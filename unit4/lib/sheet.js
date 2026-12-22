/* Shared parts of the Unit 4 printed notes. var S = U4Sheet({ n: 2, title: 'One, None or Infinitely Many' });
   S.DONE: is this the completed copy? S.box, S.head, S.foot, S.wr (lines to write on), S.row (table cells), S.map (a flat
   graph; vy: what one square up is worth, ls: squares between numbers up, lx: squares between numbers across), S.P, S.Tx, S.svg (drawing). <u>word</u> is a blank. */
window.U4Sheet = function (o) {
  'use strict';
  var X = '#C27A00', Y = '#B8245F', A = '#0A6E9C', B = '#2F7D1C', INK = '#161b24', PEN = '#00539b', DONE = !!document.body.dataset.done;
  function P(d, o) { o = o || {}; return '<path d="' + d + '" fill="' + (o.f || 'none') + '" stroke="' + (o.s || 'none') + '" stroke-width="' + (o.w || 1) + '" stroke-linejoin="round" stroke-linecap="round"' + (o.d ? ' stroke-dasharray="' + o.d + '"' : '') + (o.o ? ' opacity="' + o.o + '"' : '') + '/>'; }
  function Tx(x, y, t, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '" font-size="' + (o.z || 12) + '" fill="' + (o.f || INK) + '" text-anchor="' + (o.a || 'middle') + '"' + (o.b ? ' font-weight="700"' : '') + (o.r ? ' transform="rotate(-90 ' + x + ' ' + y + ')"' : '') + ' style="paint-order:stroke" stroke="#fff" stroke-width="' + (o.h == null ? 3 : o.h) + '">' + t + '</text>'; }
  function svg(w, h, s, alt) { return '<svg width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + alt + '">' + s + '</svg>'; }

  /* a flat map. o: { u: pixels per step, nx, ny, xn, yn, lines: [[x1,y1,x2,y2,col,dash,label,lx,ly]], pts: [[x,y,label,col]] } */
  function map(o) {
    var u = o.u, v = o.v || u, vy = o.vy || 1, L = 40, T = 12, W = L + o.nx * u + (o.r || 16), H = T + o.ny * v + 38, s = '', i, sx = function (x) { return L + x * u; }, sy = function (y) { return T + (o.ny - y) * v; };
    for (i = 0; i <= o.nx; i++) s += P('M' + sx(i) + ' ' + sy(0) + 'V' + sy(o.ny), { s: i % 2 ? '#d3d8e0' : '#aab3c1', w: .8 }); for (i = 0; i <= o.ny; i++) s += P('M' + sx(0) + ' ' + sy(i) + 'H' + sx(o.nx), { s: i % 2 ? '#d3d8e0' : '#aab3c1', w: .8 });
    s += P('M' + sx(0) + ' ' + sy(0) + 'H' + sx(o.nx), { s: X, w: 2.4 }) + P('M' + sx(0) + ' ' + sy(0) + 'V' + sy(o.ny), { s: Y, w: 2.4 });
    for (i = 0; i <= o.nx; i += o.lx || 2) s += Tx(sx(i), sy(0) + 15, i); for (i = o.ls || 2; i <= o.ny; i += o.ls || 2) s += Tx(sx(0) - 6, sy(i) + 4, i * vy, { a: 'end' });
    s += Tx(sx(o.nx / 2), sy(0) + 32, o.xn, { f: X, b: 1, z: 14 }) + Tx(12, sy(o.ny / 2), o.yn, { f: Y, b: 1, z: 14, r: 1 });
    (o.lines || []).forEach(function (l) { s += P('M' + sx(l[0]) + ' ' + sy(l[1]) + 'L' + sx(l[2]) + ' ' + sy(l[3]), { s: l[4], w: 2.8, d: l[5] }); if (l[6]) s += Tx(sx(l[7]), sy(l[8]), l[6], { f: l[4], b: 1, z: 13, a: 'start' }); });
    (o.pts || []).forEach(function (p) { s += '<circle cx="' + sx(p[0]) + '" cy="' + sy(p[1]) + '" r="4.6" fill="' + (p[3] || INK) + '" stroke="#fff" stroke-width="1.5"/>'; if (p[2]) s += Tx(sx(p[0]) + 8, sy(p[1]) - 6, p[2], { a: 'start', b: 1, z: 13, f: p[3] }); });
    return svg(W, H, s, o.alt);
  }
  function box(n, t, h) { return '<section class="bx"><b class="n">' + n + '</b><h2>' + t + '</h2>' + h + '</section>'; }
  function head(t, sub) { return '<header><div><small>Grade 8 · Unit 4 · Lesson ' + o.n + '</small><h1>' + t + '</h1></div>' + (sub || '<div class="nm"><span>Name<i></i></span><span>Class<i class="s"></i></span></div>') + '</header>'; }
  function foot(n) { return '<footer><span>' + o.title + '' + (DONE ? ' · completed notes' : '') + '</span><span>Page ' + n + '</span></footer>'; }
  function wr(n, a) { var s = ''; for (var i = 0; i < n; i++) s += '<div class="wr">' + (DONE && a && a[i] ? '<span class="ans">' + a[i] + '</span>' : '') + '</div>'; return s; }
  function row(h, a) { return '<th>' + h + '</th>' + a.map(function (q) { return typeof q === 'number' ? '<td>' + q + '</td>' : '<td><span class="an">' + q + '</span></td>'; }).join(''); }
  return { DONE: DONE, P: P, Tx: Tx, svg: svg, map: map, box: box, head: head, foot: foot, wr: wr, row: row, X: X, Y: Y, A: A, B: B, INK: INK, PEN: PEN };
};
