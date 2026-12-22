/* Lesson 8: the equations and every state of the scale, shared by the video and the slides. window.U4Deals = { SS, eq }
   Numbers in the comments are places in SS. The picture itself is ../l7/picture.js */
window.U4Deals = (function () {
  'use strict';
  var X = Swap.X, Y = Swap.Y, N = Swap.N;
  function x(q) { return '<i class="x">' + (q || 'x') + '</i>'; } function y(q) { return '<i class="y">' + (q || 'y') + '</i>'; } function A(q) { return '<span class="A">' + q + '</span>'; } function B(q) { return '<span class="B">' + q + '</span>'; }
  function W(a, b) { return Object.assign({}, a, b); } function t(n, f) { return N(n, { id: 't', from: f || 0 }); } function a(n, id, o) { return N(n, W({ id: id, c: 'A' }, o)); }
  function lab(v) { return { lab: v }; } var neg = { neg: 1 };
  // the equations
  var c1 = y() + ' = ' + x() + ' + ' + A(2), e1 = '2' + x() + ' + 3' + y() + ' = ' + B(21), f1 = x() + ' − 2' + y() + ' = ' + A(1), g1 = x() + ' = 2' + y() + ' + ' + A(1), f2 = '2' + x() + ' + 3' + y() + ' = ' + B(23), h1 = x() + ' + ' + y() + ' = ' + A(7), k1 = y() + ' = ' + A(7) + ' − ' + x(), h2 = '3' + x() + ' − ' + y() + ' = ' + B(9), n2 = '2' + y() + ' = 2' + x() + ' + ' + B(10), r1 = x() + ' − ' + y() + ' = ' + A(1), q1 = x() + ' = ' + y() + ' + ' + A(1), r2 = '2' + x() + ' + 3' + y() + ' = ' + B(12);
  function pk(i, o, less) { var w = { p: 'p' + i, w: o ? [.1 + i * .2, .6 + i * .2] : [0, 1] }, L = [X('px' + i, W(w, o ? { src: 'cx' } : {}))]; if (!less) L.push(a(2, 'pn' + i, W(w, o ? { src: 'cn' } : {}))); return L; }   // less: without its 2
  var C = [[Y('cy')], [X('cx'), a(2, 'cn')]], xx = [X('x1'), X('x2')];
  function cat() { return [].concat.apply([], arguments); }
  function qk(i, o) { var w = { p: 'q' + i, w: o ? [.1 + i * .25, .7 + i * .25] : [0, 1] }; return [Y('qa' + i, W(w, o ? { src: 'r1' } : {})), Y('qb' + i, W(w, o ? { src: 'r2' } : {})), a(1, 'qn' + i, W(w, o ? { src: 'k' } : {}))]; }
  var PK = [[X('gx')], [Y('r1'), Y('r2'), a(1, 'k')]], yyy = [Y('y1'), Y('y2'), Y('y3')], CT = [[X('gx', lab('7'))], [Y('r1', lab('3')), Y('r2', lab('3')), a(1, 'k')]];
  var KY = [[Y('cb')], [a(7, 'c7'), X('ca', neg)]], x3 = [X('m1'), X('m2'), X('m3')];
  function np(i, o) { var w = { p: 'n' + i, w: o ? [.1 + i * .3, .7 + i * .3] : [0, 1] }; return [X('nx' + i, W(w, o ? { src: 'cx' } : {})), a(2, 'nn' + i, W(w, o ? { src: 'cn' } : {}))]; }
  function flat(L) { return L.map(function (q) { q = W(q); delete q.p; delete q.w; delete q.src; return q; }); }
  var RR = [X('z1'), X('z2')], TK = [[X('jx')], [Y('jy'), a(1, 'j')]];
  function jp(i, o) { var w = { p: 'j' + i, w: o ? [.1 + i * .25, .7 + i * .25] : [0, 1] }; return [Y('jy' + i, W(w, o ? { src: 'jy' } : {})), a(1, 'jn' + i, W(w, o ? { src: 'j' } : {}))]; }
  var e1s = '2' + x() + ' + 3(' + x() + ' + ' + A(2) + ') = ' + B(21), f2s = '2(2' + y() + ' + ' + A(1) + ') + 3' + y() + ' = ' + B(23), r2s = '2(' + y() + ' + ' + A(1) + ') + 3' + y() + ' = ' + B(12);
  var SS = [
    { m: [cat(xx, [Y('u0'), Y('u1'), Y('u2')]), [t(21)]], c: C, e: e1, ce: c1 },                                                     // 0
    { m: [cat(xx, pk(0, 1), pk(1, 1, 1), pk(2, 1, 1)), [t(21)]], c: C, e: '2' + x() + ' + 3' + x() + ' + ' + A(2), ce: c1 },             // 1 Gus: only one of the 2s
    { m: [cat(xx, pk(0), pk(1), pk(2)), [t(21)]], c: C, e: e1s, ce: c1 },                                                              // 2 three whole packages
    { m: [cat(xx, [X('px0'), X('px1'), X('px2'), a(2, 'pn0'), a(2, 'pn1'), a(2, 'pn2')]), [t(21)]], c: C, e: '5' + x() + ' + ' + A(6) + ' = ' + B(21), ce: c1 },  // 3
    { m: [cat(xx, yyy), [t(23)]], c: [[X('gx'), Y('n1', neg), Y('n2', neg)], [a(1, 'k')]], e: f2, ce: f1 },                               // 4 no letter alone
    { m: [cat(xx, yyy), [t(23)]], c: [[X('gx')], [Y('r1', { src: 'n1' }), Y('r2', { src: 'n2' }), a(1, 'k')]], e: f2, ce: g1, even: 1 },            // 5 the package is made
    { m: [[a(1, 'v', { p: 'v' }), Y('v1', { p: 'v' }), Y('v2', { p: 'v' }), Y('v3', neg), Y('v4', neg)], [a(1, 'w')]], c: PK, e: '(2' + y() + ' + ' + A(1) + ') − 2' + y() + ' = ' + A(1), ce: g1 }, // 6 back into its own equation
    { m: [[a(1, 'v')], [a(1, 'w')]], c: PK, e: '1 = 1', ce: g1 },                                                                      // 7
    { m: [cat(xx, yyy), [t(23)]], c: PK, e: f2, ce: g1 },                                                                              // 8 the other equation
    { m: [cat(qk(0, 1), qk(1, 1), yyy), [t(23)]], c: PK, e: f2s, ce: g1 },                                                             // 9
    { m: [cat([Y('qa0'), Y('qb0'), Y('qa1'), Y('qb1')], yyy, [a(1, 'qn0'), a(1, 'qn1')]), [t(23)]], c: PK, e: '7' + y() + ' + ' + A(2) + ' = ' + B(23), ce: g1 }, // 10
    { m: [[X('x1', lab('7')), X('x2', lab('7')), Y('y1', lab('3')), Y('y2', lab('3')), Y('y3', lab('3'))], [t(23)]], c: CT, e: '2(7) + 3(3) = ' + B(23), ce: '7 = 2(3) + ' + A(1) }, // 11
    { m: [cat(x3, [Y('my', neg)]), [t(9)]], c: [[X('ca'), Y('cb')], [a(7, 'c7')]], e: h2, ce: h1 },                                      // 12 a minus
    { m: [cat(x3, [Y('my', neg)]), [t(9)]], c: KY, e: h2, ce: k1, even: 1 },                                                                    // 13 y = 7 - x
    { m: [cat(x3, [a(7, 'm7', neg)]), [t(9)]], c: KY, e: '3' + x() + ' − ' + A(7), ce: k1 },                                            // 14 too much
    { m: [cat(x3, [a(7, 'm7', { neg: 1, gone: 1 }), X('mb', { src: 'ca', w: [.1, 1] })]), [t(9)]], c: KY, e: '3' + x() + ' − ' + A(7) + ' + ' + x() + ' = ' + B(9), ce: k1 }, // 15 x goes back
    { m: [cat(x3, [X('mb')]), [t(16)]], c: KY, e: '4' + x() + ' = 16', ce: k1 },                                                       // 16
    { m: [[X('m1', lab('4'))], [t(4)]], c: [[Y('cb', lab('3'))], [a(7, 'c7'), X('ca', { neg: 1, lab: '4' })]], e: x() + ' = 4', ce: '3 = ' + A(7) + ' − 4', even: 1 },   // 17
    { m: [[Y('l1'), Y('l2')], cat(RR, [N(10, { id: 't' })])], c: C, e: n2, ce: c1 },                                                    // 18 the letters vanish
    { m: [cat(np(0, 1), np(1, 1)), cat(RR, [N(10, { id: 't' })])], c: C, e: '2(' + x() + ' + ' + A(2) + ') = 2' + x() + ' + ' + B(10), ce: c1 }, // 19
    { m: [[X('nx0'), X('nx1'), a(2, 'nn0'), a(2, 'nn1')], cat(RR, [N(10, { id: 't' })])], c: C, e: '2' + x() + ' + ' + A(4) + ' = 2' + x() + ' + ' + B(10), ce: c1 }, // 20
    { m: [[a(2, 'nn0'), a(2, 'nn1')], [N(10, { id: 't' })]], c: C, e: A(4) + ' = ' + B(10) + ' ?', ce: c1 },                              // 21
    { m: [[X('nx0'), X('nx1'), a(2, 'nn0'), a(2, 'nn1')], cat(RR, [N(10, { id: 't' })])], c: C, e: '2' + x() + ' + ' + A(4) + ' ≠ 2' + x() + ' + ' + B(10), ce: c1 }, // 22
    { m: [[X('nx0'), X('nx1'), a(2, 'nn0'), a(2, 'nn1')], cat(RR, [N(4, { id: 't' })])], c: C, e: '2' + x() + ' + ' + A(4) + ' = 2' + x() + ' + ' + B(4), ce: c1 },  // 23
    { m: [[a(2, 'nn0'), a(2, 'nn1')], [N(4, { id: 't' })]], c: C, e: A(4) + ' = ' + B(4), ce: c1 },                                      // 24
    { m: [cat(xx, yyy), [t(12)]], c: [[X('jx'), Y('jn', neg)], [a(1, 'j')]], e: r2, ce: r1 },                                            // 25 your turn
    { m: [cat(xx, yyy), [t(12)]], c: [[X('jx')], [Y('jy', { src: 'jn' }), a(1, 'j')]], e: r2, ce: q1, even: 1 },                                   // 26
    { m: [cat(jp(0, 1), jp(1, 1), yyy), [t(12)]], c: TK, e: r2s, ce: q1 },                                                             // 27
    { m: [cat([Y('jy0'), Y('jy1')], yyy, [a(1, 'jn0'), a(1, 'jn1')]), [t(12)]], c: TK, e: '5' + y() + ' + ' + A(2) + ' = ' + B(12), ce: q1 }, // 28
    { m: [[X('x1', lab('3')), X('x2', lab('3')), Y('y1', lab('2')), Y('y2', lab('2')), Y('y3', lab('2'))], [t(12)]], c: [[X('jx', lab('3'))], [Y('jy', lab('2')), a(1, 'j')]], e: '2(3) + 3(2) = ' + B(12), ce: '3 = 2 + ' + A(1) }, // 29
    { m: [cat(xx, yyy), [t(23)]], c: PK, e: f2, ce: g1 },                                                                              // 30 once more
    { m: [cat(qk(0, 1), qk(1, 1), yyy), [t(23)]], c: PK, e: f2s, ce: g1 }                                                              // 31
  ];
  return { SS: SS, eq: { c1: c1, e1: e1, f1: f1, g1: g1, f2: f2, h1: h1, k1: k1, h2: h2, n2: n2, r1: r1, q1: q1, r2: r2, e1s: e1s, f2s: f2s, r2s: r2s } };
})();
