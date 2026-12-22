/* The pictures Lesson 9 uses, in order, for the video and the slides. L9S(P) gives { list: [...], at: { name: place }, draw } */
window.L9S = function (P) {
  'use strict';
  var list = [], at = {}, G = '#8DE070'; function add(n, L, o) { at[n] = list.length; list.push(P.st(L, o)); }
  var A = P.order('A', 3, 2, 23, { name: 'Priya' }), B = P.order('B', 1, 2, 13, { name: 'Yousef' }), a = P.split(A, 13), b = P.split(B, 13), L = P.less(A, B, { name: 'Priya − Yousef' }), five = { lx: '5' }, both = { lx: '5', ly: '4' }, keep = { cols: { x: 3, y: 2 } };
  var same = [{ id: 'ra', t: 0, x: [0, 1], y: [0, 2], c: G }, { id: 'rb', t: 0, g: 0, c: G }, { id: 'rc', t: 1, x: [0, 1], y: [0, 2], c: G }, { id: 'rd', t: 1, g: 0, c: G }];
  add('one', [A]); add('two', [A, B]); add('same', [a, b], { ring: same }); add('more', [a, b], { ring: [{ id: 'ra', t: 0, x: [1, 3] }, { id: 'rb', t: 0, g: 1 }] }); add('left', [L]); add('each', P.share(L, 2, { name: null })); add('juice', [P.share(L, 2, { name: 'One juice', lx: '5' })[0]]);
  add('two2', [A, B]); add('minus', [L, B], keep); add('left2', [L]);
  add('fair', [a, b]); add('his', [a, b], { ring: [same[2], same[3]] }); add('inside', [a, b], { ring: same }); add('lift', [L, b], { cols: { x: 3, y: 2 }, ring: [same[2], same[3]] }); add('left3', [L]);
  add('gus0', [P.same(a, { name: 'Gus' }), b]); add('gus', [P.less(A, B, { name: 'Gus', coins: A.coins, price: 23, sign: '≠' }), b], { cols: { x: 3, y: 2 } }); add('gus2', [P.less(A, B, { name: 'Gus', coins: a.coins, price: null, sign: '≠' }), b], { cols: { x: 3, y: 2 }, ring: [{ id: 'g', t: 0, g: 0, c: '#FF6B4A' }] }); add('gus3', [L, b], keep);
  add('x5', [P.share(L, 2, { name: 'One juice', lx: '5' })[0]]); add('back', [B]); add('back2', [P.split(B, 5, five)]); add('back3', [P.split(B, 5, both)]); add('check', [P.same(A, both), P.same(B, both)]);
  var C = P.order('A', 2, 2, 18, { name: 'Lina' }), D = P.order('B', 4, -2, 12, { name: 'Marcus' }), S = P.both(C, D, { name: 'Lina + Marcus', c: 'W' }), Z = P.clear(S);
  add('lina', [C]); add('marcus', [C, D]); add('sum', [S]); add('sum2', [Z]); add('sumx', [P.share(Z, 6, { name: 'One juice', lx: '5' })[0]]);
  var E = P.order('A', 2, 3, 22, { name: 'Priya' }), F = P.order('B', 2, -1, 6, { name: 'Marcus' }), ln = { line: 1 }, e = P.split(E, 6), H = P.less(E, F, { x: [], y: ['Bv0'].concat(E.y), name: 'Priya − Marcus' }); function u(n) { return P.same(F, { fill: n ? ['q0'] : [], y: ['q1', 'q2', 'q3'].slice(0, n - 1), noeq: 1, // the 4 doughnuts his tray needs to match hers
       under: [['V', 0, '1'], ['Y', 0, '2'], ['Y', 1, '3'], ['Y', 2, '4']].slice(0, n) }); }
  add('m0', [E, F], ln); add('m1', [E, u(1)], ln); add('m2', [E, u(2)], ln); add('m3', [E, u(3)], ln); add('m4', [E, u(4)], ln); add('mL', [H]); add('mE', P.share(H, 4, { name: null, ly: '4' }).slice(0, 1));
  var t1 = P.order('A', 3, 2, 19, { name: 'Lina' }), t2 = P.order('B', 1, -2, 1, { name: 'Yousef' }), ts = P.both(t1, t2, { name: 'Lina + Yousef', c: 'W' }), tz = P.clear(ts), t5 = { lx: '5', ly: '2' };
  add('t0', [t1, t2]); add('t1', [ts]); add('t2', [tz]); add('t3', [P.share(tz, 4, { name: 'One juice', lx: '5' })[0]]); add('t4', [P.same(t1, t5), P.same(t2, { lx: '5' })]);
  add('n0', [P.order('A', 2, 1, 11, { name: 'Priya' }), P.order('B', 3, 2, 18, { name: 'Yousef' })]);
  return { list: list, at: at, draw: function (s, p) { s = Math.max(0, Math.min(list.length - 1, s)); var i = Math.floor(s + 1e-6); P.draw(list[i], list[Math.min(list.length - 1, i + 1)], Math.max(0, s - i), p); } };
};
