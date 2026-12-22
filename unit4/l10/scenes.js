/* The pictures Lesson 10 uses, in order, for the video and the slides. L10S(P) gives { list: [...], at: { name: place }, draw }
   Picture: ../l9/picture.js. Copies of a tray are named A#1, A#2, so they rise out of the first one. */
window.L10S = function (P) {
  'use strict';
  var list = [], at = {}, G = '#8DE070', R = '#FF6B4A'; function add(n, L, o) { at[n] = list.length; list.push(P.st(L, o)); }
  function row(A, o) { return P.same(A, o); }
  var A = P.order('A', 2, 1, 11, { name: 'Priya' }), B = P.order('B', 3, 2, 18, { name: 'Yousef' }), AA = P.copies(A, 2), A2 = P.one(AA, { name: '2 × Priya' }), a = P.split(A2, 18), b = P.split(B, 18), X4 = { lx: '4' }, S = { lx: '4', ly: '3' };
  a.coins[1].lab = '4';
  add('one', [A]); add('two', [A, B]); add('try', [A, P.less(B, A, { name: 'Yousef − Priya' })]); add('stuck', [P.less(B, A, { name: 'Yousef − Priya' })]);
  add('two2', [A, B]); add('copy0', [AA[0], row(AA[1], { price: '?', name: 'Priya again' }), B]); add('copy', [AA[0], row(AA[1], { name: 'Priya again' }), B]); add('merge', [A2, B]);
  add('same', [a, b], { ring: [{ id: 'ra', t: 0, x: [0, 3], y: [0, 2], c: G }, { id: 'rb', t: 0, g: 0, c: G }, { id: 'rc', t: 1, x: [0, 3], y: [0, 2], c: G }, { id: 'rd', t: 1, g: 0, c: G }] }); add('left', [P.less(A2, B, { name: '2 × Priya − Yousef' })]); add('x4', [P.less(A2, B, { name: 'One juice', lx: '4' })]);
  add('back', [A]); add('back2', [row(A, X4)]); add('back3', [row(A, S), row(B, S)]);
  // two slips: one lot of coins, and copies of only one thing
  add('gus0', [row(A, { name: 'Gus' })]); add('gus', [row(AA[0], { name: 'Gus', price: 11 }), row(AA[1], { name: 'Gus again', coins: [], price: 'not paid', sign: '≠' })]);
  add('lina0', [row(A, { name: 'Lina' }), row(AA[1], { x: [], coins: [], price: null, name: null, sign: '≠' })], { cols: { x: 2, y: 1 } }); add('lina', [row(A, { name: 'Lina' }), row(AA[1], { nx: ['Ag0', 'Ag1'], x: [], miss: 1, name: 'not a copy', sign: '≠' })]); add('lina2', [row(A, { name: 'Lina' }), row(AA[1], { name: 'a real copy' })]);
  // copies of both: 3x + 2y = 18 three times, 2x + 3y = 17 twice
  var C = P.order('A', 3, 2, 18, { name: 'Priya' }), D = P.order('B', 2, 3, 17, { name: 'Yousef' }), CC = P.copies(C, 3), DD = P.copies(D, 2); function bare(L) { return L.map(function (q, i) { return row(q, i ? { name: null } : {}); }); }
  add('b0', [C, D]); add('b1', bare(CC).concat(bare(DD)));
  var c54 = P.one(CC).coins[0].ids, L5 = P.one([row(CC[0]), row(CC[1], { x: CC[1].x.slice(1) })]), LL = Object.assign(L5, { y: [], coins: [{ ids: c54.slice(0, 20) }], price: 20, name: 'What is left' });
  add('b2', bare(CC).concat(bare(DD)), { ring: [0, 1, 2].map(function (i) { return { id: 'y' + i, t: i, y: [0, 2] }; }).concat([3, 4].map(function (i) { return { id: 'z' + i, t: i, y: [0, 3] }; })) });
  add('b3', [LL]); add('b4', [P.share(LL, 5, { name: 'One juice', lx: '4' })[0]]);
  // the easy letter: 3x + 2y = 18, 2x - y = 5
  var E = P.order('A', 3, 2, 18, { name: 'Priya' }), F = P.order('B', 2, -1, 5, { name: 'Yousef' }), FF = P.copies(F, 2), F2 = P.one(FF, { name: '2 × Yousef' }), T = P.both(E, F2, { name: 'Together', c: 'W' }), Z = P.clear(T);
  add('e0', [E, F]); add('e1', [E, FF[0], row(FF[1], { name: 'Yousef again' })]); add('e2', [E, F2]); add('e3', [T]); add('e4', [Z]); add('e5', [P.share(Z, 7, { name: 'One juice', lx: '4' })[0]]);
  // everything cancels
  var M = P.order('A', 2, 4, 22, { name: 'Marcus' }), M0 = P.order('A', 2, 4, 20, { name: 'Marcus' }), N = P.order('B', 1, 2, 10, { name: 'Lina' }), NN = P.copies(N, 2), N2 = P.one(NN, { name: '2 × Lina' });
  add('g0', [M, N]); add('g1', [M, NN[0], row(NN[1], { name: 'Lina again' })]); add('g2', [M, N2]); add('g3', [P.less(M, N2, { name: 'Nothing on the tray', sign: '≠' })]); add('g4', [M0, N2]); add('g5', [P.less(M0, N2, { name: 'Nothing on the tray', price: 0 })]);
  // your turn: x + 3y = 10, 2x + 5y = 18
  var U = P.order('A', 1, 3, 10, { name: 'Lina' }), W = P.order('B', 2, 5, 18, { name: 'Gus' }), UU = P.copies(U, 2), U2 = P.one(UU, { name: '2 × Lina' }), V = { lx: '4', ly: '2' };
  add('t0', [U, W]); add('t1', [UU[0], row(UU[1], { name: 'Lina again' }), W]); add('t2', [U2, W]); add('t3', [P.less(U2, W, { name: '2 × Lina − Gus', ly: '2' })]); add('t4', [row(U, V), row(W, V)]);
  return { list: list, at: at, draw: function (s, p) { s = Math.max(0, Math.min(list.length - 1, s)); var i = Math.floor(s + 1e-6); P.draw(list[i], list[Math.min(list.length - 1, i + 1)], Math.max(0, s - i), p); },
    /* the graph of 2x + y = 11 (blue) and 3x + 2y = 18 (green). g: how much of each part shows, 0 to 1 */
    graph: function (g, p) { P.graph(Object.assign({ n: 8, op: g.op, lines: [[2, 1, 11, '#5CC8F2', g.a, 3], [2, 1, 11, '#D9F3FF', g.c * .55, 9, .2, g.cg], [3, 2, 18, '#8DE070', g.b, 3], [1, 0, 4, '#ffffff', g.x, 3.4]], dots: [[5, 1, '#ffffff', g.d]], labs: [[4.95, .95, '(5, 1)', g.d, 'lf'], [4.5, 7.35, '<i>2x</i> + <i>y</i> = 11', g.a * (1 - g.c), 'A big'], [4.5, 7.35, '<i>4x</i> + <i>2y</i> = 22', g.c, 'A big'], [4.5, 6.5, '<i>3x</i> + <i>2y</i> = 18', g.b, 'B big'], [4.5, 5.65, '<i>x</i> = 4', g.x, 'big']], pt: [4, 3, '(4, 3)', g.p] }, p || {})); } };
};
