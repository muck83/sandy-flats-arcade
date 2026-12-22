/* The pictures Lesson 10 uses, in order, for the video and the slides. L10S(P) gives { list: [...], at: { name: place }, draw }
   Picture: ../l9/picture.js. Copies of a tray are named A#1, A#2, so they rise out of the first one. */
window.L10S = function (P) {
  'use strict';
  var list = [], at = {}, G = '#8DE070', R = '#FF6B4A'; function add(n, L, o) { at[n] = list.length; list.push(P.st(L, o)); }
  function row(A, o) { return P.same(A, o); }
  function rings(x, y) { return [{ id: 'ra', t: 0, x: x, y: y, c: G }, { id: 'rb', t: 0, g: 0, c: G }, { id: 'rc', t: 1, x: x, y: y, c: G }, { id: 'rd', t: 1, g: 0, c: G }]; }
  var A = P.order('A', 2, 1, 11, { name: 'Priya' }), B = P.order('B', 3, 2, 18, { name: 'Yousef' }), AA = P.copies(A, 2), A2 = P.one(AA, { name: 'Priya, 2 trays' }), a = P.split(A2, 18), b = P.split(B, 18), X4 = { lx: '4' }, S = { lx: '4', ly: '3' };
  a.coins[1].lab = '4';
  add('one', [A]); add('two', [A, B]); add('try', [A, P.less(B, A, { name: 'What is left' })]); add('stuck', [P.less(B, A, { name: 'What is left' })]);
  add('two2', [A, B]); add('copy0', [AA[0], row(AA[1], { name: 'Priya again' }), B]); add('ask', [row(AA[0], { price: null }), row(AA[1], { name: 'Priya again', price: null }), B], { brace: { t: [0, 1], lab: '? SAR' } });
  add('copy', [row(AA[0], { price: null }), row(AA[1], { name: 'Priya again', price: null }), B], { brace: { t: [0, 1], lab: '22 SAR' } }); add('merge', [A2, B]);
  add('same', [a, b], { ring: rings([0, 3], [0, 2]) }); add('left', [P.less(A2, B, { name: 'What is left' })]); add('x4', [P.less(A2, B, { name: 'One juice', lx: '4' })]);
  add('back', [A]); add('back2', [row(A, X4)]); add('back3', [row(A, S), row(B, S)]);
  // two slips: one lot of coins, and copies of only one thing
  var T2 = P.one(AA), one11 = [{ ids: AA[0].coins[0].ids }], gone = { ids: AA[1].coins[0].ids, ghost: 1, lab: 'not paid' };
  add('gus0', [A]); add('gus1', [AA[0], row(AA[1], { name: 'Priya again', coins: [], price: null, noeq: 1 })]); add('gus', [row(T2, { name: 'Priya, 2 trays', coins: one11, price: 11 })]); add('gus2', [row(T2, { name: 'Priya, 2 trays', coins: [{ ids: one11[0].ids, lab: '11' }, gone], price: null, sign: '≠' })]);
  add('lina0', [A, row(AA[1], { x: [], coins: [], price: null, name: null, noeq: 1 })], { cols: { x: 2, y: 1 } }); add('lina', [A, row(AA[1], { nx: ['Ag0', 'Ag1'], x: [], miss: 1, name: 'not a copy', sign: '≠' })]); add('lina2', [A, row(AA[1], { name: 'a real copy' })]);
  // copies of both: 3x + 2y = 18 three times, 2x + 3y = 17 twice
  var C = P.order('A', 3, 2, 18, { name: 'Priya' }), D = P.order('B', 2, 3, 17, { name: 'Yousef' }), CC = P.copies(C, 3), DD = P.copies(D, 2), C3 = P.one(CC, { name: 'Priya, 3 trays' }), D2 = P.one(DD, { name: 'Yousef, 2 trays' }), LL = P.less(C3, D2, { name: 'What is left' }); function bare(L) { return L.map(function (q, i) { return row(q, i ? { name: null } : {}); }); }
  add('b0', [C, D]); add('b1', bare(CC).concat(bare(DD)));
  add('b2', bare(CC).concat(bare(DD)), { ring: [0, 1, 2].map(function (i) { return { id: 'y' + i, t: i, y: [0, 2] }; }).concat([3, 4].map(function (i) { return { id: 'z' + i, t: i, y: [0, 3] }; })) });
  add('b3', [C3, D2], { ring: [{ id: 'y0', t: 0, y: [0, 6] }, { id: 'z3', t: 1, y: [0, 6] }] }); add('b4', [P.split(C3, 34), P.split(D2, 34)], { ring: rings([0, 4], [0, 6]) }); add('b5', [LL]); add('b6', [P.share(LL, 5, { name: 'One juice', lx: '4' })[0]]); add('b7', [row(C, S), row(D, S)]);
  // the easy letter: 3x + 2y = 18, 2x - y = 5
  var E = P.order('A', 3, 2, 18, { name: 'Priya' }), F = P.order('B', 2, -1, 5, { name: 'Yousef' }), FF = P.copies(F, 2), F2 = P.one(FF, { name: 'Yousef, 2 trays' }), T = P.both(E, F2, { name: 'Both orders', c: 'W' }), Z = P.clear(T);
  add('e0', [E, F]); add('e1', [E, FF[0], row(FF[1], { name: 'Yousef again' })]); add('e2', [E, F2]); add('e3', [T]); add('e4', [Z]); add('e5', [P.share(Z, 7, { name: 'One juice', lx: '4' })[0]]);
  // everything cancels
  var N = P.order('A', 1, 2, 10, { name: 'Lina' }), M = P.order('B', 2, 4, 22, { name: 'Marcus' }), M0 = P.order('B', 2, 4, 20, { name: 'Marcus' }), NN = P.copies(N, 2), N2 = P.one(NN, { name: 'Lina, 2 trays' });
  add('gl', [N], { cols: { x: 2, y: 4 } }); add('g0', [N, M]); add('g1', [NN[0], row(NN[1], { name: 'Lina again' }), M]); add('g2', [N2, M]); add('g3', [P.less(M, N2, { name: 'Nothing on the tray', sign: '≠' })]); add('g4', [N2, M0]); add('g5', [P.less(M0, N2, { name: 'Nothing on the tray', price: 0 })]);
  // your turn, new prices: x + 3y = 10, 2x + 5y = 18
  var U = P.order('A', 1, 3, 10, { name: 'Lina' }), W = P.order('B', 2, 5, 18, { name: 'Gus' }), UU = P.copies(U, 2), U2 = P.one(UU, { name: 'Lina, 2 trays' }), V = { lx: '4', ly: '2' };
  add('t0', [U, W]); add('t1', [UU[0], row(UU[1], { name: 'Lina again' }), W]); add('t2', [U2, W]); add('t3', [P.less(U2, W, { name: 'What is left', ly: '2' })]); add('t3b', [row(U, { ly: '2' }), row(W, { ly: '2' })]); add('t4', [row(U, V), row(W, V)]);
  // the slides' own problem: x + 2y = 11, 3x + 4y = 27. A juice is 5 and a doughnut is 3
  var U5 = P.order('A', 1, 2, 11, { name: 'Lina' }), W5 = P.order('B', 3, 4, 27, { name: 'Gus' }), H2 = P.one(P.copies(U5, 2), { name: 'Lina, 2 trays' }), V5 = { lx: '5', ly: '3' };
  add('v0', [U5, W5]); add('v2', [H2, W5]); add('v3', [P.less(W5, H2, { name: 'What is left', lx: '5' })]); add('v4', [row(U5, V5), row(W5, V5)]);
  // at the cinema: 3 popcorns and 2 drinks, 27. 2 popcorns and 3 drinks, 23
  var ki = { kx: 'p', ky: 'd' }, C1 = P.order('A', 3, 2, 27, Object.assign({ name: 'Priya', plain: 1 }, ki)), D1 = P.order('B', 2, 3, 23, Object.assign({ name: 'Yousef', plain: 1 }, ki)), P3 = P.one(P.copies(C1, 3)), Q2 = P.one(P.copies(D1, 2)), V7 = { lx: '7', ly: '3', plain: 0 };
  add('p0', [C1, D1]); add('p1', [row(C1, { plain: 0 }), row(D1, { plain: 0 })]); add('p2', [P.less(P3, Q2, { name: 'What is left', plain: 0 })]); add('p3', [row(C1, V7), row(D1, V7)]);
  return { list: list, at: at, draw: function (s, p) { s = Math.max(0, Math.min(list.length - 1, s)); var i = Math.floor(s + 1e-6); P.draw(list[i], list[Math.min(list.length - 1, i + 1)], Math.max(0, s - i), p); },
    /* the graph of 2x + y = 11 (blue) and 3x + 2y = 18 (green). g: how much of each part shows, 0 to 1. z: 1 is close to the crossing.
       q: 1 shows the other pair, x + 2y = 10 and 2x + 4y = 22; u: 1 slides the second line down to 20, onto the first */
    graph: function (g, p) {
      var z = g.z || 0, q = g.q || 0, u = g.u || 0, o = 1 - q, A = '#5CC8F2', B = '#8DE070';
      P.graph(Object.assign({ op: g.op, win: [2 * z, z, 8 - 4 * z],
        lines: [[2, 1, 11, A, g.a * o, 3.4], [2, 1, 11, '#F2FBFF', g.c * o, 7, .1, g.cg, 1], [3, 2, 18, B, g.b * o, 3.4], [1, 0, 4, '#ffffff', (g.x || 0) * o, 3.4, .15, g.xg == null ? 1 : g.xg], [1, 2, 10, A, q, 3.4], [2, 4, 22 - 2 * u, B, q, 3.4 + 4 * u, .1, 1, u > .97 ? 1 : 0]],
        dots: [[5, 1, '#ffffff', g.d * o]],
        labs: [[4.95, .95, '(5, 1)', g.d * o, 'lf'], [.55, .9, '<i>2x</i> + <i>y</i> = 11', g.a * (1 - g.c) * o, 'A big w'], [.55, .9, '<i>4x</i> + <i>2y</i> = 22', g.c * o, 'A big w'], [.55, .8, '<i>3x</i> + <i>2y</i> = 18', g.b * o, 'B big w'], [.55, .7, '<i>x</i> = 4', (g.x || 0) * o, 'big w'],
          [.5, .9, '<i>x</i> + <i>2y</i> = 10', q, 'A big w'], [.5, .8, '<i>2x</i> + <i>4y</i> = ' + (u > .5 ? 20 : 22), q, 'B big w'], [.42, .62, 'parallel', q * Math.max(0, 1 - u * 4), 'big w'], [.42, .62, 'the same line', q * Math.max(0, u * 4 - 3), 'big w']],
        pt: [4, 3, '(4, 3)', g.p * o] }, p || {})); } };
};
