/* Walking directions, for the Lesson 5 slides and game. A line is { p, q, b }: start at b, then q across and p up.
   U4Walk.line(level) · U4Walk.pair(level) two lines and their crossing · U4Walk.html(line, 'A' or 'B', form)
   form 'y': y = 2x + 1 · 'std': x + y = 7 · 'rev': y = 1 + 2x. Every line fits a floor of 0 to 8 across, 0 to 8 up
   (or, with low: true, a floor from −2 to 6 across and −4 to 4 up). */
window.U4Walk = (function () {
  'use strict';
  var FR = { '1/2': '½', '1/3': '⅓', '2/3': '⅔' };
  function R(a, z) { return a + Math.floor(Math.random() * (z - a + 1)); }
  function pick(a) { return a[R(0, a.length - 1)]; }
  function n(v) { return (v < 0 ? '−' : '') + Math.abs(v); }
  function at(l, x) { return l.p * x / l.q + l.b; }
  function whole(l, x) { return x % l.q === 0; }
  function on(l, x, y) { return l.p * x + l.b * l.q === y * l.q; }
  function same(a, b) { return a.p * b.q === b.p * a.q; }
  function box(low) { return low ? { x0: -2, x1: 6, y0: -4, y1: 4 } : { x0: 0, x1: 8, y0: 0, y1: 8 }; }
  function co(p, q, first) { var a = Math.abs(p), s = q > 1 ? FR[a + '/' + q] : a === 1 ? '' : a; return (first ? (p < 0 ? '−' : '') : p < 0 ? ' − ' : ' + ') + s; }
  var X = '<span class="x">x</span>', Y = '<span class="y">y</span>';
  function html(l, c, form) {
    var T = function (s) { return '<span class="' + c + '">' + s + '</span>'; }, b = Math.abs(l.b);
    if (form === 'std') { // p/q x + b = y  becomes  −p x + q y = b q
      var A = -l.p, B = l.q, D = l.b * l.q; if (!l.p) return M(Y + ' = ' + T(n(D))); if (A < 0) { A = -A; B = -B; D = -D; }
      return M((A === 1 ? '' : T(A)) + X + (B < 0 ? ' − ' : ' + ') + (Math.abs(B) === 1 ? '' : T(Math.abs(B))) + Y + ' = ' + T(n(D)));
    }
    if (!l.p) return M(Y + ' = ' + T(n(l.b))); if (form === 'rev' && l.b) return M(Y + ' = ' + T(n(l.b)) + T(co(l.p, l.q)) + X);
    return M(Y + ' = ' + T(co(l.p, l.q, 1)) + X + (l.b ? (l.b < 0 ? ' − ' : ' + ') + T(b) : ''));
  }
  function M(s) { return '<span class="m">' + s + '</span>'; }
  function stride(l) { return l.p ? l.q + ' across, ' + Math.abs(l.p) + (l.p > 0 ? ' up' : ' down') : 'flat: no climb'; }
  /* 0 up only · 1 up or down · 2 flat and fractions too */
  function slope(k) { if (k <= 0) return [R(1, 3), 1]; if (k === 1) return [pick([1, 2, 3, -1, -1, -2]), 1]; return pick([[0, 1], [1, 2], [1, 2], [-1, 2], [1, 3], [2, 3], [-1, 1], [-2, 1], [2, 1], [-3, 1]]); }
  function line(k, o) {
    o = o || {}; var F = box(o.low);
    for (; ;) { var s = o.s || slope(k), l = { p: s[0], q: s[1], b: R(Math.max(F.y0, -3), F.y1 - 1) }; if (o.low && !(l.b < 0)) continue; if (l.b === Math.abs(l.p) && l.q === 1) continue; var x2 = l.q * 2, y2 = at(l, x2); if (y2 < F.y0 || y2 > F.y1) continue; if (!o.low && l.b === 0) continue; return l; }
  }
  /* two lines that cross at a corner of the grid, 1 to 6 across */
  function pair(k, o) {
    o = o || {}; var F = box(o.low);
    for (var t = 0; ; t++) {
      var a = slope(k), b = slope(k), A = { p: a[0], q: a[1] }, B = { p: b[0], q: b[1] }; if (same(A, B)) continue;
      var x = R(k > 1 ? 2 : 1, o.low ? 4 : 6), y = R(F.y0 + 1, F.y1 - 1); if (x % A.q || x % B.q) continue; A.b = y - A.p * x / A.q; B.b = y - B.p * x / B.q;
      if ([A, B].some(function (l) { return l.b < F.y0 || l.b > F.y1 || !o.low && l.b < 1; })) continue; if (o.low && A.b >= 0 && B.b >= 0) continue; if (o.std && B.p >= 0) continue; if (!A.p && !B.p) continue;
      return { A: A, B: B, x: x, y: y };
    }
  }
  /* three places: the crossing, one only on A, one only on B, in a random order */
  function places(w, low) {
    var F = box(low); function near(l, o) { var c = []; for (var x = 0; x <= F.x1; x++) if (whole(l, x)) { var y = at(l, x); if (y >= F.y0 && y <= F.y1 && !on(o, x, y) && x && Math.abs(x - w.x) + Math.abs(y - w.y) > 1) c.push([x, y]); } c.sort(function (a, b) { return Math.abs(a[0] - w.x) - Math.abs(b[0] - w.x); }); return c[0]; }
    var a = near(w.A, w.B), b = near(w.B, w.A); if (!a || !b || Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) < 2) return null; var L = [{ x: w.x, y: w.y, k: 'both' }, { x: a[0], y: a[1], k: 'A' }, { x: b[0], y: b[1], k: 'B' }];
    for (var i = 2; i > 0; i--) { var j = R(0, i), t = L[i]; L[i] = L[j]; L[j] = t; } return L;
  }
  return { line: line, pair: pair, places: places, html: html, stride: stride, at: at, on: on, whole: whole, same: same, box: box, n: n, R: R, pick: pick, M: M, X: X, Y: Y, co: co };
})();
