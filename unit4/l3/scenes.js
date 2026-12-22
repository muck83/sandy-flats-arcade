/* The pictures Lesson 3 uses, in order, for the video and the slides. L3S(P) gives { list: [...], at: { name: place } } */
window.L3S = function (P) {
  'use strict';
  var X = Copies.X, N = Copies.N, f = Copies.frac, x = '<span class="x">x</span>', list = [], at = {};
  function w(a, b) { return Object.assign({}, a, b); }
  function add(name, pic) { at[name] = list.length; list.push(pic); return pic; }
  function tg(a, b) { return { tag: [a, b || ''] }; }
  function F(d) { return '<span class="x">' + f(d) + '</span>'; }
  function tx(n) { return '<span class="x">' + n + 'x</span>'; }
  // 3(x + 2) = 21
  var br = { L: [X(), N(2)], R: [N(7)], x: 5 }, a;
  add('row', P.rows(w(br, { one: 1, tag: [x + ' + 2', ''] }))); add('row3', P.rows(w(br, { n: 3, one: 1, tag: ['3(' + x + ' + 2)', ''] }))); add('hole', P.rows(w(br, { n: 3, one: 1, hole: { L1: 1 }, tag: [tx(3) + ' + 2', ''] })));
  add('full', P.rows(w(br, { n: 3, one: 1, tag: ['3(' + x + ' + 2)', ''] }))); a = add('eq', P.rows(w(br, { n: 3, tag: ['3(' + x + ' + 2)', '21'] }))); a = add('eq2', P.cut(P.cut(a, 0, 5), 1, 5, tg(tx(3), '15'))); add('eq3', P.keep(a, 1, tg(x, '5')));
  // x/3 + 2 = 5
  var fr = { L: [X(1, 3), N(2)], R: [N(5)], x: 9 }, t3 = ['3(' + F(3) + ' + 2)', '3 × 5'];
  add('fr', P.rows(w(fr, { tag: [F(3) + ' + 2', '5'] }))); add('frL', P.rows(w(fr, { n: 3, hole: { R0: 1 }, tag: [t3[0], '5'] }))); add('fr3', P.rows(w(fr, { n: 3, tag: t3 }))); a = add('frJ', P.join(w(fr, { n: 3, tag: [x + ' + 6', '15'] }))); add('fr9', P.cut(P.cut(a, 0, 9), 1, 9, tg(x, '9')));
  add('fg0', P.rows(w(fr, { tag: [F(3) + ' + 2', '5'] }))); add('fg1', P.rows(w(fr, { n: 3, hole: { L1: 1 }, tag: ['', ''] }))); add('fg2', P.cut(a, 0, 11, tg(x + ' + 2', '15')));
  // x/2 + x/3 = 5
  var tw = { L: [X(1, 2), X(1, 3)], R: [N(5)], x: 6 }, tt = F(2) + ' + ' + F(3);
  add('tw', P.rows(w(tw, { tag: [tt, '5'] }))); add('tw3', P.rows(w(tw, { n: 3, tag: ['3(' + tt + ')', '3 × 5'] }))); add('tw3J', P.join(w(tw, { n: 3, tag: ['', '15'] }))); add('twB', P.rows(w(tw, { tag: [tt, '5'] })));
  add('tw6', P.rows(w(tw, { n: 6, tag: ['6(' + tt + ')', '6 × 5'] }))); a = add('tw6J', P.join(w(tw, { n: 6, tag: [tx(3) + ' + ' + tx(2), '30'] }))); add('tw1', P.keep(a, 1, tg(x, '6')));
  // 0.3x + 1.5 = 3
  var de = { L: [X(3, 10), N(1.5)], R: [N(3)], x: 5 }, dt = ['<span class="x">0.3x</span> + 1.5', '3'];
  add('de', P.rows(w(de, { tag: dt }))); add('de10', P.rows(w(de, { n: 10, tag: ['10(<span class="x">0.3x</span> + 1.5)', '10 × 3'] }))); a = add('deJ', P.join(w(de, { n: 10, tag: [tx(3) + ' + 15', '30'] }))); a = add('de2', P.cut(P.cut(a, 0, 5), 1, 5, tg(tx(3), '15'))); add('de1', P.keep(a, 1, tg(x, '5')));
  // 10 - 2(x - 1), with x = 4: two rows of 5, and two copies of x - 1 to take away
  function tk(s) { return P.take({ k: 2, p: 5, x: 4, c: 1, s: s, tag: [['10', '10', '10 − ' + tx(2), '10 − ' + tx(2) + ' + 2'][s], s ? '' : 'take away 2(' + x + ' − 1)'] }); }
  add('mi', tk(0)); add('mi1', tk(1)); add('mi2', tk(2)); add('mi3', tk(3));
  // x/3 + x/4 = 7
  var hk = { L: [X(1, 3), X(1, 4)], R: [N(7)], x: 12 }, ht = F(3) + ' + ' + F(4);
  add('hk', P.rows(w(hk, { tag: [ht, '7'] }))); add('hk12', P.rows(w(hk, { n: 12, tag: ['12(' + ht + ')', '12 × 7'] }))); a = add('hkJ', P.join(w(hk, { n: 12, tag: [tx(4) + ' + ' + tx(3), '84'] }))); add('hk1', P.keep(a, 1, tg(x, '12')));
  // the desert camp: a quarter of (x + 40) is 35. One brick is 10 SAR
  var cp = { L: [X(1, 4), N(1, '10')], R: [N(3.5, '10')], x: 10 }; add('cp', P.rows(w(cp, { tag: ['¼(' + x + ' + 40)', '35'] }))); add('cp4', P.rows(w(cp, { n: 4, tag: ['4 × ¼(' + x + ' + 40)', '4 × 35'] }))); a = add('cpJ', P.join(w(cp, { n: 4, tag: [x + ' + 40', '140'] }))); add('cp1', P.cut(P.cut(a, 0, 10), 1, 10, tg(x, '100')));
  // 3(x - 4) = 6: every copy has its own bite
  var bt = { L: [X(1, 1, 4)], R: [N(2)], x: 6 }; add('bt', P.rows(w(bt, { n: 3, tag: ['3(' + x + ' − 4)', '6'] }))); add('bt2', P.rows({ L: [X()], R: [N(6)], x: 6, n: 3, tag: [tx(3), '18'] }));
  return { list: list, at: at, draw: function (s, p) { s = Math.max(0, Math.min(list.length - 1, s)); var i = Math.floor(s + 1e-6); P.draw(list[i], list[Math.min(list.length - 1, i + 1)], Math.max(0, s - i), p); } };
};
