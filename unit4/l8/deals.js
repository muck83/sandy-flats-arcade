/* Problems for Lesson 8, on top of ../l7/pairs.js. No letter is alone: the first equation has to be rearranged.
   A deal: package v = m u + b, made from the first equation; second equation p u + q v = c. m, b, p and q can be negative.
   k = p + q m and d = q b, so after the swap it says k u + d = c. k = 0: the letters vanish.
   U4Pairs.deal({ kind, end })   kind: 1 easy, 2 any, 'minus' (a package is taken away), 'half' (an answer such as 2.5)
     end: 'one' (left out), 'none', 'all'  · first(s), pack(s), second(s), swapped2(s), after(s)  the equations as HTML */
(function () {
  'use strict';
  var Q = typeof module !== 'undefined' ? require('../l7/pairs.js') : U4Pairs, R = Q.R, pick = Q.pick, L = Q.L;
  Q.deal = function (o) {
    o = o || {}; var K = o.kind || 1; for (var i = 0; i < 99999; i++) {
      var v = K === 1 ? pick(['x', 'y']) : pick(['x', 'x', 'y']), u = v === 'y' ? 'x' : 'y', m = K === 1 ? pick([1, 1, 2, -1]) : pick([1, 2, 2, -1, -2]), b = m < 0 ? R(5, 14) : K === 1 ? R(1, 5) : pick([R(1, 6), R(1, 6), -R(1, 4)]), q = K === 'minus' ? pick([-1, -1, -2]) : pick([2, 2, 3]), p = K === 'minus' ? R(3, 6) : pick([2, 3, 4, -2, -3]), U = K === 'half' ? pick([1.5, 2.5, 3.5]) : R(2, 6);
      if (o.m && m !== o.m) continue; if (o.end && o.end !== 'one') { q = pick([2, 3]); m = pick([1, 2]); b = R(1, 4); p = -q * m; U = 3; }
      var V = m * U + b, k = p + q * m, d = q * b, c = p * U + q * V, big = (p > 0 ? p * U : 0) + (q > 0 ? q * V : 0);
      if (o.end === 'none') { c = d + pick([-1, 1]) * R(2, 6); if (c < 1) continue; } if (V < 1 || V === U || c < 1 || big > 32) continue;
      if (!o.end || o.end === 'one') { if (k < 2 || k > 9) continue; if (K === 'minus' && Math.abs(q) * V > p * U) continue; if (K === 'half' && (c % 1 || c < 1)) continue; if (c + Math.abs(d) > 40) continue; }
      if (p % 2 === 0 && q % 2 === 0 && c % 2 === 0 && o.end !== 'all' && o.end !== 'none' && K !== 'half') continue;   // the second equation could be halved
      if (Math.abs(p) === 1 || Math.abs(q) === 1 && K !== 'minus') continue; if (Math.abs(d) === Math.abs(b) && K !== 'minus') continue;
      return { v: v, u: u, m: m, b: b, p: p, q: q, c: c, U: U, V: V, k: k, d: d, x: v === 'y' ? U : V, y: v === 'y' ? V : U, end: o.end || 'one', flip: b < 0 };
    } throw new Error('no deal for ' + JSON.stringify(o));
  };
  function A(t) { return '<span class="A">' + t + '</span>'; } function B(t) { return '<span class="B">' + t + '</span>'; }
  /* two terms, the positive one first */
  function sum(a, la, b, lb) { return a < 0 && b > 0 ? Q.cof(b, lb, 1) + Q.cof(a, la) : Q.cof(a, la, 1) + Q.cof(b, lb); }
  Q.num = function (v) { return v % 1 ? String(v).replace('-', '−') : Q.n(v); };
  Q.pack = function (s, bare) { var a = bare ? function (t) { return t; } : A; return s.m < 0 ? a(s.b) + Q.cof(s.m, L(s.u)) : Q.expr(s.m, s.u, s.b, bare ? '' : 'A'); };       // 7 − x, or 2y + 1
  Q.pline = function (s) { return L(s.v) + ' = ' + Q.pack(s); };
  Q.first = function (s) { var f = s.flip ? -1 : 1, a = -s.m * f, w = f, X = s.u === 'x'; return (X ? sum(a, L('x'), w, L('y')) : sum(w, L('x'), a, L('y'))) + ' = ' + A(Q.n(s.b * f)); };
  Q.second = function (s, put) { var w = put == null ? L(s.v) : put, X = s.u === 'x'; return (X ? sum(s.p, L('x'), s.q, w) : sum(s.q, w, s.p, L('y'))) + ' = ' + B(s.c); };
  Q.swap2 = function (s) { return Q.second(s, '(' + Q.pack(s) + ')'); };
  Q.after2 = function (s) { return Q.expr(s.k, s.u, s.d, 'A') + ' = ' + B(s.c); };
  /* k times the package, opened: a u + e */
  Q.open = function (a, u, e) { return a < 0 && e > 0 ? e + Q.cof(a, L(u)) : Q.expr(a, u, e); };
  Q.has = function (s, x, y) { var U = s.u === 'x' ? x : y, V = s.u === 'x' ? y : x; return [V === s.m * U + s.b, s.p * U + s.q * V === s.c]; };
  function g(k, t, first) { var a = Math.abs(k); return (first ? (k < 0 ? '−' : '') : k < 0 ? ' − ' : ' + ') + (a === 1 ? Q.num(t) : a + '(' + Q.num(t) + ')'); }
  function sumN(a, s, b, t) { return a < 0 && b > 0 ? g(b, t, 1) + g(a, s) : g(a, s, 1) + g(b, t); }
  Q.check1 = function (s) { var f = s.flip ? -1 : 1, a = -s.m * f; return (s.u === 'x' ? sumN(a, s.x, f, s.y) : sumN(f, s.x, a, s.y)) + ' = ' + Q.n(s.b * f); };
  Q.check2 = function (s) { return (s.u === 'x' ? sumN(s.p, s.x, s.q, s.y) : sumN(s.q, s.x, s.p, s.y)) + ' = ' + Q.n(s.c); };
  Q.back = function (s, U) { return s.m < 0 ? s.b + g(s.m, U) : g(s.m, U, 1) + Q.plus(s.b); };
  if (typeof module !== 'undefined') module.exports = Q;
})();
