/* Equations with x on both sides, for the Lesson 2 slides and game. U4Eq.make({ kind: 'one' | 'none' | 'all', form: 0-3 })
   gives { L: { m, b }, R: { m, b }, kind, x (the solution), html, l, r }. Every one fits the picture: days 0 to 10, coins 0 to 35.
   form 0: 3x + 5 · 1: sometimes 5 + 3x or x terms to collect · 2: a bracket on one side · 3: any of them, and −x */
window.U4Eq = (function () {
  'use strict';
  function R(a, z) { return a + Math.floor(Math.random() * (z - a + 1)); }
  function X(n, first) { var k = Math.abs(n); return (first ? (n < 0 ? '−' : '') : n < 0 ? ' − ' : ' + ') + '<span class="x">' + (k === 1 ? '' : k) + 'x</span>'; }
  function N(n, c, first) { return (first ? (n < 0 ? '−' : '') : n < 0 ? ' − ' : ' + ') + '<span class="' + c + '">' + Math.abs(n) + '</span>'; }
  function side(s, c) { if (!s.m) return N(s.b, c, 1); return X(s.m, 1) + (s.b ? N(s.b, c) : ''); }
  function wear(s, c, form) { // the same side, written another way
    var f = form === 3 ? R(1, 2) : form, k; if (s.m < 0 && s.b > 0) return N(s.b, c, 1) + X(s.m);
    if (f === 2) for (k = Math.min(s.m, 5); k > 1; k--) if (s.m % k === 0 && s.b % k === 0 && s.b) return '<span class="' + c + '">' + k + '(</span>' + X(s.m / k, 1) + N(s.b / k, c) + '<span class="' + c + '">)</span>';
    if (f >= 1 && s.m > 1) { var a = R(1, s.m - 1); return X(a, 1) + (s.b ? N(s.b, c) : '') + X(s.m - a); }
    if (f >= 1 && s.b > 0) return N(s.b, c, 1) + X(s.m); return side(s, c);
  }
  function fits(s) { var e = s.m * 10 + s.b; return s.b >= 0 && s.b <= 20 && e >= 0 && e <= 35; }
  function make(o) {
    o = o || {}; var kind = o.kind || ['one', 'none', 'all'][R(0, 2)], form = o.form || (kind === 'all' ? 1 : 0), L, Q, x = null;   // the same side twice needs a disguise
    for (; ;) {
      L = { m: R(1, 3), b: R(1, 14) }; if (form === 3 && R(0, 4) === 0) L.m = -1;
      if (form >= 2 && kind !== 'one' || form === 2) { L.m = R(2, 3); L.b = L.m * R(1, 4); }
      if (kind === 'one') { x = R(1, 9); Q = { m: R(0, 3), b: 0 }; if (Q.m === L.m || !Q.m && o.both !== false) continue; Q.b = L.m * x + L.b - Q.m * x; } else if (kind === 'none') { Q = { m: L.m, b: R(1, 14) }; if (Math.abs(Q.b - L.b) < 2) continue; } else Q = { m: L.m, b: L.b };
      if (fits(L) && fits(Q)) break;
    }
    var l = side(L, 'A'), r = side(Q, 'B'); if (form) { if (R(0, 1) || kind === 'all' || form === 2) l = wear(L, 'A', form); if (R(0, 1)) r = wear(Q, 'B', form); }
    if (kind === 'all' && l.replace(/"[AB]"/g, '') === r.replace(/"[AB]"/g, '')) return make({ kind: kind, form: form, both: o.both });
    if (R(0, 1)) { var t = L; L = Q; Q = t; t = l; l = r.replace(/"B"/g, '"A"'); r = t.replace(/"A"/g, '"B"'); }
    return { L: L, R: Q, kind: kind, x: kind === 'one' ? x : null, l: l, r: r, html: '<span class="m">' + l + ' = ' + r + '</span>' };
  }
  function show(L, Q) { return '<span class="m">' + side(L, 'A') + ' = ' + side(Q, 'B') + '</span>'; }
  return { make: make, side: side, show: show, X: X, N: N, R: R };
})();
