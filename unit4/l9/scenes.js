/* The pictures Lesson 9 uses, in order, for the video and the slides. L9S(P) gives { list: [...], at: { name: place }, draw } */
window.L9S = function (P) {
  'use strict';
  var list = [], at = {}, G = '#8DE070', O = '#FF6B4A'; function add(n, L, o) { at[n] = list.length; list.push(P.st(L, o)); } function no(q) { return P.same(q, { plain: 1 }); }
  var A = P.order('A', 3, 2, 23, { name: 'Priya' }), B = P.order('B', 1, 2, 13, { name: 'Yousef' }), a = P.split(A, 13), b = P.split(B, 13), L = P.less(A, B, { name: 'What is left' }), five = { lx: '5' }, both = { lx: '5', ly: '4' }, keep = { cols: { x: 3, y: 2 } };
  var food = [{ id: 'ra', t: 0, x: [0, 1], y: [0, 2] }, { id: 'rc', t: 1, x: [0, 1], y: [0, 2], c: G }], same = food.concat([{ id: 'rb', t: 0, g: 0 }, { id: 'rd', t: 1, g: 0, c: G }]);
  /* no letters yet: only food and coins */
  add('one', [no(A)]); add('two', [no(A), no(B)]); add('same', [no(A), no(B)], { ring: food }); add('juices', [no(A), no(B)], { ring: [{ id: 'ra', t: 0, x: [1, 3] }] }); add('more', [no(a), no(b)], { ring: [{ id: 'ra', t: 0, x: [1, 3] }, { id: 'rb', t: 0, g: 1 }] });
  add('left', [P.same(L, { plain: 1, name: 'Priya\'s extra' })]); add('each', P.share(L, 2, { name: null, plain: 1 })); add('juice', [P.share(L, 2, { name: 'One juice', plain: 1 })[0]]);
  /* the price tags swing on: first x, then y */
  add('tag0', [no(A), no(B)]); add('tagx', [P.same(A, { plain: 'y' }), P.same(B, { plain: 'y' })]); add('two2', [A, B]); add('minus', [L, B], keep); add('left2', [L]);
  /* why it is fair: what leaves the tray and what leaves the pile are put side by side */
  var L1 = P.less(A, B, { name: 'Priya', dx: 1, du: 1.74 }), off = P.same(A, { id: 'O', c: 'W', x: A.x.slice(0, 1), y: A.y.slice(), coins: [{ ids: a.coins[0].ids, c: 'A' }], name: '13 SAR of food', price: '13 SAR' });
  add('fair', [a, b]); add('his', [a, b], { ring: [same[1], same[3]] }); add('inside', [a, b], { ring: [same[0], same[2]] });
  add('off1', [P.same(L1, { coins: a.coins, price: null, noeq: 1, du: 0 }), P.same(off, { coins: [], price: null, noeq: 1 })], { cols: { x: 3, y: 2 }, ring: [{ id: 'ra', t: 1, x: [0, 1], y: [0, 2] }] });
  add('off', [L1, off], { cols: { x: 3, y: 2 }, ring: [{ id: 'ra', t: 1, x: [0, 1], y: [0, 2] }, { id: 'rb', t: 1, g: 0 }] }); add('left3', [L]);
  add('ys', [A, B], { ring: [{ id: 'ya', t: 0, y: [0, 2] }, { id: 'yb', t: 1, y: [0, 2] }] });
  /* Gus does the working, so the trays keep their own names */
  var g1 = P.less(A, B, { name: 'Priya', dx: 1, coins: A.coins, price: 23 });
  add('gus0', [A, B]); add('gus', [g1, B], keep); add('gus2', [P.same(g1, { coins: a.coins, price: null, sign: '≠' }), b], { cols: { x: 3, y: 2 }, ring: [{ id: 'g', t: 0, g: 0, c: O }] }); add('gus3', [L1, B], keep);
  add('x5', [P.share(L, 2, { name: 'One juice', lx: '5' })[0]]); add('back', [B]); add('back2', [P.split(B, 5, five)]); add('back3', [P.split(B, 5, both)]); add('check', [P.same(A, both), P.same(B, both)]);
  var C = P.order('A', 2, 2, 18, { name: 'Lina' }), D = P.order('B', 4, -2, 12, { name: 'Marcus' }), S = P.both(C, D, { name: 'Both orders', c: 'W' }), Z = P.clear(S);
  add('lina', [C]); add('marcus', [C, D]); add('sum', [S]); add('sum2', [Z]); add('sum3', [Z], { ring: [{ id: 'c1', t: 0, g: 0, c: '#5CC8F2' }, { id: 'c2', t: 0, g: 1, c: G }] }); add('sumx', [P.share(Z, 6, { name: 'One juice', lx: '5' })[0]]);
  /* how far apart? a number line of doughnuts stands under the trays, one step under each doughnut */
  var E = P.order('A', 2, 3, 22, { name: 'Priya' }), F = P.order('B', 2, -1, 6, { name: 'Marcus' }), H = P.less(E, F, { x: [], y: ['Bv0'].concat(E.y), name: '4 doughnuts apart' });
  function nl(n) { return { line: 1, nl: { from: -2, to: 4, marks: [[-1, 'Marcus', 'B'], [3, 'Priya', 'A']], jumps: n } }; }
  add('m', [E, F], { line: 1, foot: 2.05 }); for (var i = 0; i < 5; i++) add('m' + i, [E, P.same(F, { need: i })], nl(i)); add('mL', [H]); add('mE', P.share(H, 4, { name: null, ly: '4' }).slice(0, 1));
  /* your turn, in a different shop: a juice is 6 and a doughnut is 2 */
  var t1 = P.order('A', 3, 2, 22, { name: 'Lina' }), t2 = P.order('B', 1, -2, 2, { name: 'Yousef' }), ts = P.both(t1, t2, { name: 'Both orders', c: 'W' }), tz = P.clear(ts), six = { lx: '6' }, t6 = { lx: '6', ly: '2' };
  add('t0', [t1, t2]); add('t1', [ts]); add('t2', [tz]); add('t3', [P.share(tz, 4, { name: 'One juice', lx: '6' })[0]]); add('t4', [P.same(t1, six), P.same(t2, six)]); add('t5', [P.same(t1, t6), P.same(t2, t6)]);
  /* the slides' own problem: a juice is 7 and a doughnut is 2 */
  var s1 = P.order('A', 1, 3, 13, { name: 'Lina' }), s2 = P.order('B', 2, -3, 8, { name: 'Yousef' }), ss = P.both(s1, s2, { name: 'Both orders', c: 'W' }), sz = P.clear(ss), s7 = { lx: '7' }, s72 = { lx: '7', ly: '2' };
  add('u0', [s1, s2]); add('u1', [ss]); add('u2', [sz]); add('u3', [P.same(s1, s7), P.same(s2, s7)]); add('u4', [P.same(s1, s72), P.same(s2, s72)]);
  add('n0', [P.order('A', 2, 1, 11, { name: 'Priya' }), P.order('B', 3, 2, 18, { name: 'Yousef' })]);
  return { list: list, at: at, draw: function (s, p) { s = Math.max(0, Math.min(list.length - 1, s)); var i = Math.floor(s + 1e-6); P.draw(list[i], list[Math.min(list.length - 1, i + 1)], Math.max(0, s - i), p); } };
};
