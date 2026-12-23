/* Problems for the substitution lessons, always with a whole-number answer unless asked otherwise.
   A pair: one letter is alone (v), the other is u.   v = m u + b   and   p u + q v = c.   u is worth U, v is worth V.
   U4Pairs.make({ v, q, m, b: [low, high], p, top })  · clue(s), main(s, words for v), swapped(s), after(s)  the equations as HTML
   lib-free: also runs in node, for the tests. */
(function () {
  'use strict';
  function R(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); } function pick(a) { return a[R(0, a.length - 1)]; }
  function n(v) { return String(v).replace('-', '−'); }
  function L(c) { return '<i class="' + c + '">' + c + '</i>'; }
  /* letters in slanted type, unless the words are marked up already */
  function ital(h) { return /<i/.test(h) ? h : String(h).replace(/<[^>]*>|[acxy]/g, function (q) { return q[0] === '<' ? q : '<i>' + q + '</i>'; }); }
  function M(h) { return '<span class="m">' + ital(h) + '</span>'; }
  function cof(k, w, first) { var a = Math.abs(k); return (first ? (k < 0 ? '−' : '') : k < 0 ? ' − ' : ' + ') + (a === 1 ? '' : a) + w; } // k lots of w
  function plus(b, first) { return !b && !first ? '' : first ? n(b) : (b < 0 ? ' − ' : ' + ') + Math.abs(b); }
  /* k u + b, in order: u first. k = 0 leaves the number */
  function expr(k, u, b, c) { var B = c ? function (t) { return t && '<span class="' + c + '">' + t + '</span>'; } : function (t) { return t; }; if (!k) return n(b); return cof(k, L(u), 1) + (b ? (b < 0 ? ' − ' : ' + ') + B(String(Math.abs(b))) : ''); }
  var Q = { R: R, pick: pick, n: n, L: L, M: M, ital: ital, cof: cof, plus: plus, expr: expr };
  Q.make = function (o) {
    o = o || {}; for (var i = 0; i < 9999; i++) {
      var v = o.v || 'y', u = v === 'y' ? 'x' : 'y', q = Array.isArray(o.q) ? pick(o.q) : o.q || 1, m = Array.isArray(o.m) ? pick(o.m) : o.m || 1, b = R((o.b || [1, 5])[0], (o.b || [1, 5])[1]), p = Array.isArray(o.p) ? pick(o.p) : o.p || pick([1, 2]), U = R(2, 6), V = m * U + b, c = p * U + q * V, k = p + q * m;
      if (!b && !o.zero || V < 1 || V === U || c > (o.top || 24) || k === 1 || Math.abs(q * b) === U || b === U) continue;
      if (o.not && o.not === [v, q, m, b, p, U].join()) continue;
      return { v: v, u: u, m: m, b: b, p: p, q: q, c: c, U: U, V: V, k: k, d: q * b, x: v === 'y' ? U : V, y: v === 'y' ? V : U, id: [v, q, m, b, p, U].join() };
    } throw new Error('no pair for ' + JSON.stringify(o));
  };
  Q.clue = function (s) { return L(s.v) + ' = ' + expr(s.m, s.u, s.b, 'A'); };
  /* the second equation, x first. put: words to stand in place of v */
  Q.left = function (s, put) { var a = cof(s.p, L(s.u), s.u === 'x' || put != null && 0), w = put == null ? L(s.v) : put; return s.u === 'x' ? cof(s.p, L('x'), 1) + cof(s.q, w) : cof(s.q, w, 1) + cof(s.p, L('y')); };
  Q.main = function (s) { return Q.left(s) + ' = <span class="B">' + s.c + '</span>'; };
  Q.swapped = function (s) { return Q.left(s, '(' + expr(s.m, s.u, s.b, 'A') + ')') + ' = <span class="B">' + s.c + '</span>'; };
  /* the second equation with something else where v was, everything in the same order as in the question. vp: words that start with a plus */
  Q.order = function (s, vp) { return s.u === 'x' ? cof(s.p, L('x'), 1) + ' + ' + vp : vp + cof(s.p, L('y')); };
  /* the two equations, one above the other. s.sw: the clue is the lower one */
  Q.both = function (s, clue, main) { return s.sw ? main + '<br>' + clue : clue + '<br>' + main; };
  Q.after = function (s) { return expr(s.k, s.u, s.d, 'A') + ' = <span class="B">' + s.c + '</span>'; };
  Q.put = function (k, t, b) { return (Math.abs(k) === 1 ? (k < 0 ? '−(' + n(t) + ')' : n(t)) : n(k) + '(' + n(t) + ')') + plus(b); };   // k(t) + b in numbers
  Q.test1 = function (s, x, y) { var U = s.u === 'x' ? x : y, V = s.u === 'x' ? y : x; return [n(V) + ' = ' + Q.put(s.m, U, s.b), V === s.m * U + s.b]; };
  Q.test2 = function (s, x, y) { var a = s.u === 'x' ? s.p : s.q, b = s.u === 'x' ? s.q : s.p; function g(k, t) { return k === 1 ? n(t) : k + '(' + n(t) + ')'; } return [g(a, x) + ' + ' + g(b, y) + ' = ' + n(s.c), a * x + b * y === s.c]; };
  if (typeof window !== 'undefined') window.U4Pairs = Q; if (typeof module !== 'undefined') module.exports = Q;
})();
