/* Systems for the Lesson 4 slides and game. Whole-number crossings, and places that nearly work.
   U4Sys.make({ form }) gives { A, B, x, y, box, step }. An equation is { a, b, c, html } (ax + by = c), and f: 'y', m, k when
   it is written y = mx + k.   form 0: 4x + 3y = 24 on a small map · 1: x + y = 31 on a big map, where one step is too small
   to see · 2: also x − y and y = mx + k · 3: negative places too
   U4Sys.place(s, kind) a point near the crossing: 'both', 'A' (on the first line only), 'B' or 'none'
   U4Sys.test(eq, x, y) { ok, v, need } · U4Sys.work(eq, x, y) the working as text · U4Sys.kind(s, x, y) */
window.U4Sys = (function () {
  'use strict';
  function R(a, z) { return a + Math.floor(Math.random() * (z - a + 1)); } function pick(a) { return a[R(0, a.length - 1)]; }
  function n(q) { return String(q).replace('-', '−'); } function br(q) { return q < 0 ? '(' + n(q) + ')' : n(q); }
  function co(k) { return Math.abs(k) === 1 ? '' : Math.abs(k); }
  function dress(e, c) { // how it is written
    var X = '<span class="x">x</span>', Y = '<span class="y">y</span>', N = function (q) { return '<span class="' + c + '">' + n(q) + '</span>'; };
    e.cls = c; e.html = '<span class="m">' + (e.f === 'y' ? Y + ' = ' + (e.m < 0 ? '−' : '') + co(e.m) + X + (e.k ? (e.k < 0 ? ' − ' : ' + ') + N(Math.abs(e.k)) : '') : (e.a < 0 ? '−' : '') + co(e.a) + X + (e.b < 0 ? ' − ' : ' + ') + co(e.b) + Y + ' = ' + N(e.c)) + '</span>'; return e;
  }
  function std(a, b, x, y) { return { a: a, b: b, c: a * x + b * y }; }
  function slope(m, x, y) { return { a: -m, b: 1, c: y - m * x, f: 'y', m: m, k: y - m * x }; }
  function test(e, x, y) { var v = e.f === 'y' ? y : e.a * x + e.b * y, need = e.f === 'y' ? e.m * x + e.k : e.c; return { v: v, need: need, ok: v === need }; }
  function kind(s, x, y) { var a = test(s.A, x, y).ok, b = test(s.B, x, y).ok; return a && b ? 'both' : a ? 'A' : b ? 'B' : 'none'; }
  function work(e, x, y, ask) { // ask: leave the answer out
    var t = test(e, x, y), p = function (k, q) { return Math.abs(k) === 1 ? (k < 0 ? '−' : '') + br(q) : n(k) + '(' + n(q) + ')'; };
    if (e.f === 'y') return p(e.m, x) + (e.k ? (e.k < 0 ? ' − ' : ' + ') + Math.abs(e.k) : '') + (ask ? ' = ?' : (e.k || Math.abs(e.m) !== 1 ? ' = ' + n(t.need) : '') + (t.ok ? ', and y is ' + n(y) : ', but y is ' + n(y)));
    return (Math.abs(e.a) === 1 ? (e.a < 0 ? '−' + br(x) : n(x)) : p(e.a, x)) + (e.b < 0 ? ' − ' : ' + ') + (Math.abs(e.b) === 1 ? br(y) : Math.abs(e.b) + '(' + n(y) + ')') + (ask ? ' = ?' : ' = ' + n(t.v) + (t.ok ? '' : ', not ' + n(t.need)));
  }
  function inside(s, x, y) { var b = s.box; return x >= b[0] && x <= b[1] && y >= b[2] && y <= b[3]; }
  var BIG = [[1, 1], [2, 1], [1, 2]], DIF = [[1, -1], [2, -1]];
  function make(o) {
    var form = o && o.form || 0, s, x, y, i, L;
    for (i = 0; i < 4000; i++) {
      if (!form) { x = R(1, 6); y = R(1, 6); s = { A: std(R(1, 4), R(1, 4), x, y), B: std(R(1, 4), R(1, 4), x, y), box: [0, 8, 0, 8], step: 1 }; }
      else {
        x = form === 3 ? R(-12, 12) : R(9, 26); y = form === 3 ? R(-12, 12) : R(9, 26); s = { box: form === 3 ? [-20, 20, -20, 20] : [0, 40, 0, 40], step: 10 };
        L = [0, 1].map(function () { var g = form === 1 ? 0 : R(0, 2), q; if (g === 2) return slope(pick(form === 3 ? [-2, -1, 1, 2] : [1, 2, -1]), x, y); q = pick(g ? DIF : BIG); return std(q[0], q[1], x, y); }); s.A = L[0]; s.B = L[1];
        if (form === 3 && x >= 0 && y >= 0 || form > 1 && !s.A.f && !s.B.f && s.A.b > 0 && s.B.b > 0 || s.A.f && s.B.f && R(0, 2)) continue;
        if (form === 2 && [s.A, s.B].some(function (e) { return !e.f && e.b < 0 && e.c < 7; })) continue; // x − y stays above zero here, so the gauge can show y being taken off x. Below zero comes with form 3
      }
      s.x = x; s.y = y; var A = s.A, B = s.B, det = A.a * B.b - A.b * B.a, sin = Math.abs(det) / Math.hypot(A.a, A.b) / Math.hypot(B.a, B.b);
      if (sin < (form ? .55 : .3) || x === y || !form && (A.a === A.b && B.a === B.b)) continue;
      if (form && ['A', 'B', 'none'].some(function (k) { return !place(s, k); }) || !form && !(place(s, 'A') && place(s, 'B'))) continue;
      dress(A, 'A'); dress(B, 'B'); return s;
    }
    throw new Error('no system');
  }
  function place(s, k, not) {
    if (k === 'both') return [s.x, s.y]; var o = [], x, y, r = s.box[1] > 10 ? 3 : 4; not = not || [];
    for (x = s.x - r; x <= s.x + r; x++) for (y = s.y - r; y <= s.y + r; y++) if (inside(s, x, y) && kind(s, x, y) === k && !not.some(function (q) { return q[0] === x && q[1] === y; })) o.push([x, y, Math.hypot(x - s.x, y - s.y)]);
    o.sort(function (a, b) { return a[2] - b[2]; }); o = o.slice(0, k === 'none' ? 6 : 3); return o.length ? pick(o).slice(0, 2) : null;
  }
  /* four places to choose from: the crossing, one on each line only, one on neither */
  function four(s) { var p = [[s.x, s.y], place(s, 'A'), place(s, 'B'), place(s, 'none')]; for (var i = 3; i > 0; i--) { var j = R(0, i), t = p[i]; p[i] = p[j]; p[j] = t; } return p; }
  return { make: make, place: place, four: four, test: test, work: work, kind: kind, dress: dress, std: std, slope: slope, R: R, n: n, pt: function (p) { return '(' + n(p[0]) + ', ' + n(p[1]) + ')'; } };
})();
