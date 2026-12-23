/* Two beams, for the Lesson 6 slides and game. A line is { p, q, b }: slope p/q, y-intercept b (a slope such as 0.4 has q = 1).
   U4Beam.html(line, 'A' or 'B', form, k)   form 'y': y = 2x + 1 · 'rev': y = 1 + 2x · 'std': Ax + By = C, every number times k
   U4Beam.pair(kind, level)  { A, B, kind, x, y, fB, kB }   kind 'one', 'none' or 'all'
      level 0: whole slopes, both y = · 1: also turned round, zero and minus · 2: green in the form Ax + By = C · 3: both
   U4Beam.far(level)         { A, B, gap, cl, x }   beams that close `cl` a step and cross x steps out
   U4Beam.kind(A, B) · U4Beam.std(line, k) → [A, B, C] */
window.U4Beam = (function () {
  'use strict';
  var FR = { '1/2': '½', '1/3': '⅓', '2/3': '⅔', '3/2': '3/2' };
  function R(a, z) { return a + Math.floor(Math.random() * (z - a + 1)); } function pick(a) { return a[R(0, a.length - 1)]; }
  function r2(v) { return Math.round(v * 1000) / 1000; } function n(v) { return (v < 0 ? '−' : '') + r2(Math.abs(v)); }
  function m(l) { return l.p / l.q; } function sl(l) { return l.q > 1 ? (l.p < 0 ? '−' : '') + FR[Math.abs(l.p) + '/' + l.q] : n(l.p); }
  function kind(a, b) { return a.p * b.q !== b.p * a.q ? 'one' : a.b === b.b ? 'all' : 'none'; }
  var X = '<span class="x">x</span>', Y = '<span class="y">y</span>'; function M(s) { return '<span class="m">' + s + '</span>'; }
  function std(l, k) { k = k || 1; var a = -l.p * k, b = l.q * k, c = l.b * l.q * k; if (a < 0) { a = -a; b = -b; c = -c; } return [a, b, c].map(function (v) { return v === 0 ? 0 : v; }); }
  function co(v, T, first) { var a = Math.abs(v); return (first ? (v < 0 ? '−' : '') : v < 0 ? ' − ' : ' + ') + (a === 1 ? '' : T(r2(a))); }
  function html(l, c, form, k) {
    var T = function (s) { return c ? '<span class="' + c + '">' + s + '</span>' : String(s); };
    if (form === 'std') { var s = std(l, k); return M(co(s[0], T, 1) + X + co(s[1], T) + Y + ' = ' + T(n(s[2]))); }
    if (!l.p) return M(Y + ' = ' + T(n(l.b))); var a = Math.abs(m(l)), t = a === 1 ? '' : l.q > 1 ? FR[Math.abs(l.p) + '/' + l.q] : r2(a);
    if (form === 'rev' && l.b) return M(Y + ' = ' + T(n(l.b)) + (l.p < 0 ? ' − ' : ' + ') + T(t) + X);
    return M(Y + ' = ' + (l.p < 0 ? '−' : '') + T(t) + X + (l.b ? (l.b < 0 ? ' − ' : ' + ') + T(Math.abs(l.b)) : ''));
  }
  function slope(k) { return k ? pick([[1, 1], [2, 1], [3, 1], [-1, 1], [-2, 1], [-3, 1], [1, 2], [-1, 2]]) : pick([[1, 1], [2, 1], [3, 1], [4, 1]]); }
  function pair(want, k) {
    for (; ;) {
      var s = slope(k), A = { p: s[0], q: s[1], b: k ? R(-4, 6) : R(1, 6) }, t = want === 'one' ? slope(k) : s, B = { p: t[0], q: t[1], b: want === 'all' ? A.b : k ? R(-4, 6) : R(1, 8) };
      if (!A.b || !B.b || kind(A, B) !== want) continue; if (want === 'none' && Math.abs(A.b - B.b) < 2) continue;
      var w = { A: A, B: B, kind: want, fA: 'y', fB: 'y', kA: 1, kB: 1 };
      if (want === 'one') { w.x = (B.b - A.b) / (m(A) - m(B)); w.y = m(A) * w.x + A.b; if (Math.abs(r2(w.x * 2) - w.x * 2) > 1e-6 || w.x * 2 % 1 || w.y * 2 % 1) continue; }
      if (k === 1) w.fB = Math.random() < .5 ? 'rev' : 'y'; if (k > 1) { w.fB = 'std'; w.kB = pick([1, 2, 2, 3, B.q > 1 ? 1 : -2]); if (w.kB === -2) w.kB = 2; }
      if (k > 2) { w.fA = 'std'; w.kA = 1; w.kB = w.kB === 1 ? pick([2, 3]) : w.kB; }
      if (want === 'all' && w.fA === w.fB && w.kA === w.kB) { if (k < 1) { return w; } continue; }
      if ([[A, w.kA, w.fA], [B, w.kB, w.fB]].some(function (q) { return q[2] === 'std' && std(q[0], q[1]).some(function (v) { return Math.abs(v) > 24; }); })) continue;
      return w;
    }
  }
  function far(k) {
    for (; ;) {
      var c = k > 1 ? pick([.1, .2, .5]) : k ? pick([1, 2]) : 1, x = k > 1 ? pick([10, 20, 30, 40, 50]) : k ? R(5, 12) : R(5, 10), g = r2(c * x), hi = k > 1 ? pick([.6, .8, 1, .5]) : c === 2 ? pick([2.5, 3]) : k ? pick([1.5, 2, 3]) : 2, lo = r2(hi - c), a = R(1, 6);
      if (g % 1 || g < 2 || g > 24 || lo < 0) continue; if (k > 1 && lo === 0) continue; 
      var L = { p: hi, q: 1, b: a }, H = { p: lo, q: 1, b: a + g }; return { A: L, B: H, gap: g, cl: c, x: x, y: r2(hi * x + a), kind: 'one', fA: 'y', fB: 'y', kA: 1, kB: 1 };
    }
  }
  return { R: R, pick: pick, n: n, r2: r2, m: m, sl: sl, kind: kind, std: std, html: html, pair: pair, far: far, X: X, Y: Y, M: M };
})();
