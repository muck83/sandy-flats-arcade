/* Straight paths and pings, for the Lesson 13 slides, notes and game. A path is { p, q, b }: slope p/q in lowest terms (q > 0),
   and b, where it crosses x = 0. A ping is [x, y], always whole numbers.
   U4Path.of(ping, ping) → path (b may be a fraction) · y(path, x) · fq(a, b) a stacked fraction · sl(path) the slope · html(path, 'A' or 'B')
   U4Path.one(level) → { l, a: [ping, ping] }   level 0: whole slopes going up · 1: also down, and negative numbers · 2: fraction slopes too
   U4Path.pair(kind, level) → { A, B, a, b, kind, x, y }   kind 'one', 'none' or 'all'; x, y: the crossing, whole numbers
   U4Path.kind(A, B) */
window.U4Path = (function () {
  'use strict';
  function R(a, z) { return a + Math.floor(Math.random() * (z - a + 1)); } function pick(a) { return a[R(0, a.length - 1)]; }
  function r2(v) { return Math.round(v * 1000) / 1000; } function n(v) { return (v < 0 ? '−' : '') + r2(Math.abs(v)); }
  function gcd(a, b) { return b ? gcd(b, a % b) : Math.abs(a); }
  function pt(q) { return '(' + n(q[0]) + ',\u00a0' + n(q[1]) + ')'; } function br(v) { return v < 0 ? '(' + n(v) + ')' : n(v); }
  function fq(a, b) { return '<span class="fq"><span>' + a + '</span><s>/</s><span>' + b + '</span></span>'; }
  function lin(p, q, b) { var g = gcd(p, q) || 1; if (q < 0) g = -g; return { p: p / g, q: q / g, b: b }; }
  function m(l) { return l.p / l.q; } function y(l, x) { return r2(l.p * x / l.q + l.b); }
  function of(a, b) { var l = lin(b[1] - a[1], b[0] - a[0], 0); l.b = r2(a[1] - l.p * a[0] / l.q); return l; }
  function fr(p, q) { var g = gcd(p, q) || 1; if (q < 0) g = -g; p /= g; q /= g; return q === 1 ? n(p) : (p < 0 ? '−' : '') + fq(Math.abs(p), q); } // p over q, in lowest terms
  function sl(l) { return fr(l.p, l.q); }
  var X = '<span class="x">x</span>', Y = '<span class="y">y</span>'; function M(s) { return '<span class="m">' + s + '</span>'; }
  function right(l, c) { var T = function (s) { return c ? '<span class="' + c + '">' + s + '</span>' : s; }; if (!l.p) return T(n(l.b)); return (l.p < 0 ? '−' : '') + (Math.abs(l.p) === 1 && l.q === 1 ? '' : T(l.q === 1 ? Math.abs(l.p) : fq(Math.abs(l.p), l.q))) + X + (l.b ? (l.b < 0 ? ' − ' : ' + ') + T(l.b % 1 ? fr(Math.round(Math.abs(l.b) * l.q), l.q) : Math.abs(l.b)) : ''); }
  function html(l, c) { return M(Y + ' = ' + right(l, c)); }
  function kind(a, b) { return a.p * b.q !== b.p * a.q ? 'one' : Math.abs(a.b - b.b) < 1e-6 ? 'all' : 'none'; }
  function slope(k) { return k > 1 ? pick([[1, 2], [-1, 2], [3, 2], [2, 3], [-2, 3], [1, 3], [-3, 2], [2, 1], [-1, 1]]) : k ? pick([[1, 1], [2, 1], [3, 1], [-1, 1], [-2, 1], [-3, 1]]) : pick([[2, 1], [3, 1], [2, 1], [1, 1]]); }
  /* two pings on a path. skip: places that must not be used */
  function pings(l, k, skip) {
    for (var t = 0; t < 60; t++) { var lo = k ? -5 : 0, i = R(Math.ceil(lo / l.q), Math.floor((k ? 4 : 3) / l.q)), d = R(1, l.q > 1 ? 2 : 4), a = [i * l.q, 0], b = [(i + d) * l.q, 0]; a[1] = y(l, a[0]); b[1] = y(l, b[0]); if (Math.abs(a[1]) > 9 || Math.abs(b[1]) > 9 || b[0] > 7 || !k && (a[1] < 0 || b[1] < 0) || k && !a[0] && Math.random() < .6) continue; if ((skip || []).some(function (s) { return s[0] === a[0] && s[1] === a[1] || s[0] === b[0] && s[1] === b[1]; })) continue; return [a, b]; }
    return null;
  }
  function one(k) { for (; ;) { var s = slope(k), l = { p: s[0], q: s[1], b: k ? R(-5, 6) : R(0, 5) }, a = pings(l, k); if (a && l.b) return { l: l, a: a }; } }
  function pair(want, k) {
    for (; ;) {
      var A = one(k), l = A.l, s = want === 'one' ? slope(k) : [l.p, l.q], B = { p: s[0], q: s[1], b: want === 'all' ? l.b : k ? R(-6, 7) : R(1, 8) }, c = [];
      if (!B.b || kind(l, B) !== want || want === 'none' && Math.abs(l.b - B.b) < 2) continue; var w = { A: l, B: B, a: A.a, kind: want };
      if (want === 'one') { w.x = (B.b - l.b) / (m(l) - m(B)); w.x = r2(w.x); w.y = y(l, w.x); if (w.x % 1 || w.y % 1 || !w.x || Math.abs(w.x) > (k > 1 ? 12 : 6) || Math.abs(w.y) > 12 || !k && w.x < 0) continue; c = [[w.x, w.y]]; if (A.a.some(function (q) { return q[0] === w.x; })) continue; }
      w.b = pings(B, k, c.concat(A.a)); if (w.b) return w;
    }
  }
  return { R: R, pick: pick, n: n, r2: r2, pt: pt, br: br, fq: fq, fr: fr, of: of, m: m, y: y, sl: sl, right: right, html: html, kind: kind, one: one, pair: pair, pings: pings, X: X, Y: Y, M: M, gcd: gcd };
})();
