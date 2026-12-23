/* Lesson 14's rules: how they are written, tested and made. Shared by the game, the class vote and the tests.
   A rule is { a, b, c, op } for ax + by op c. With f: 'y' it is written y op mx + k instead (a = -m, b = 1, c = k). */
window.U4Rules = (function () {
  'use strict';
  var Q = {}, OP = { '<=': '≤', '<': '&lt;', '>=': '≥', '>': '&gt;' }, SAY = { '<=': 'at most', '<': 'less than', '>=': 'at least', '>': 'more than' }, N = 10;
  function R(a, z) { return a + Math.floor(Math.random() * (z - a + 1)); } function pick(L) { return L[R(0, L.length - 1)]; }
  function mix(L) { L = L.slice(); for (var i = L.length - 1; i > 0; i--) { var j = R(0, i), t = L[i]; L[i] = L[j]; L[j] = t; } return L; }
  function n(v) { v = Math.round(v * 100) / 100; return v < 0 ? '−' + -v : String(v); }
  function gcd(a, b) { return b ? gcd(b, a % b) : Math.abs(a); }
  Q.R = R; Q.pick = pick; Q.mix = mix; Q.n = n; Q.OP = OP; Q.SAY = SAY; Q.N = N;
  Q.M = function (h) { return '<span class="m">' + h + '</span>'; };
  Q.L = function (l) { return '<span class="' + l + '"><i>' + l + '</i></span>'; };
  function term(k, l, first) { var m = Math.abs(k); return (first ? (k < 0 ? '−' : '') : k < 0 ? ' − ' : ' + ') + '<span class="' + l + '">' + (m === 1 ? '' : n(m)) + '<i>' + l + '</i></span>'; }
  Q.pair = function (x, y) { return Q.M('(' + n(x) + ', ' + n(y) + ')'); };
  Q.lhs = function (r) { return r.f === 'y' ? Q.L('y') : (r.a ? term(r.a, 'x', 1) : '') + (r.b ? term(r.b, 'y', !r.a) : ''); };
  Q.rhs = function (r, cls) { var c = function (k) { return '<span class="' + (cls || 'A') + '">' + n(k) + '</span>'; }; return r.f === 'y' ? term(-r.a, 'x', 1) + (r.c ? (r.c < 0 ? ' − ' : ' + ') + c(Math.abs(r.c)) : '') : c(r.c); };
  /* op: another sign to show, such as '=' or a box */
  Q.html = function (r, cls, op) { return Q.M(Q.lhs(r) + ' ' + (op || OP[r.op]) + ' ' + Q.rhs(r, cls)); };
  function val(r, x, y) { return Math.round((r.a * x + r.b * y - r.c) * 1e6) / 1e6; }
  Q.ok = function (r, x, y) { var q = val(r, x, y); return r.op === '<=' ? q <= 0 : r.op === '<' ? q < 0 : r.op === '>=' ? q >= 0 : q > 0; };
  Q.on = function (r, x, y) { return val(r, x, y) === 0; };
  function times(k, v) { var m = Math.abs(k); return (m === 1 ? (v < 0 ? '(' + n(v) + ')' : n(v)) : n(m) + '(' + n(v) + ')'); }
  /* the numbers put in: both sides worked out, and the sentence they make */
  Q.put = function (r, x, y) {
    var l, rt, L, W; if (r.f === 'y') { l = y; rt = -r.a * x + r.c; W = (-r.a < 0 ? '−' : '') + times(-r.a, x) + (r.c ? (r.c < 0 ? ' − ' : ' + ') + Math.abs(r.c) : ''); return { l: l, r: rt, work: Q.M(W + ' = ' + n(rt)), side: 'right', t: Q.ok(r, x, y), line: Q.M(n(l) + ' ' + OP[r.op] + ' ' + n(rt)) }; }
    l = r.a * x + r.b * y; L = (r.a ? (r.a < 0 ? '−' : '') + times(r.a, x) : '') + (r.b ? (r.a ? (r.b < 0 ? ' − ' : ' + ') : r.b < 0 ? '−' : '') + times(r.b, y) : ''); return { l: l, r: r.c, work: Q.M(L + ' = ' + n(l)), side: 'left', t: Q.ok(r, x, y), line: Q.M(n(l) + ' ' + OP[r.op] + ' ' + n(r.c)) };
  };
  Q.why = function (r, x, y) { var p = Q.put(r, x, y); return p.work + '. ' + n(p.l) + ' is ' + (p.t ? '' : 'not ') + SAY[r.op] + ' ' + n(p.r) + '.'; };
  Q.solve = function (A, B) { var d = A.a * B.b - A.b * B.a; return d ? [(A.c * B.b - A.b * B.c) / d + 0, (A.a * B.c - A.c * B.a) / d + 0] : null; };
  Q.turn = { '<=': '>=', '>=': '<=', '<': '>', '>': '<' }; Q.strict = { '<=': '<', '>=': '>', '<': '<=', '>': '>=' };
  Q.dry = function (A, B) { var o = [], x, y; for (x = 0; x <= N; x++) for (y = 0; y <= N; y++) if (Q.ok(A, x, y) && (!B || Q.ok(B, x, y))) o.push([x, y]); return o; };
  Q.wet = function (A, B) { var o = [], x, y; for (x = 0; x <= N; x++) for (y = 0; y <= N; y++) if (!Q.ok(A, x, y) || (B && !Q.ok(B, x, y))) o.push([x, y]); return o; };
  function std(a, b, c, op) { return { a: a, b: b, c: c, op: op }; } function yf(m, k, op) { return { a: -m, b: 1, c: k, op: op, f: 'y' }; } Q.std = std; Q.yf = yf;
  /* one rule that cuts the 10 by 10 map into two good pieces, with (0, 0) off its edge.
     k: 1 ax + by, only ≤ and ≥ · 2 any sign · 'minus' x − y · 'y' y = mx + k */
  Q.one = function (k) {
    for (; ;) {
      var op = k === 1 ? pick(['>=', '<=']) : pick(['>=', '<=', '>', '<']), r;
      if (k === 'y') { r = yf(pick([-2, -1, 1, 2]), R(1, 9), op); } else if (k === 'minus') { r = std(R(1, 2), -1, pick([-5, -4, -3, -2, 1, 2, 3, 4]), op); } else { r = std(R(1, 4), R(1, 3), R(6, 26), op); if (gcd(gcd(r.a, r.b), r.c) > 1) continue; }
      var d = Q.dry(r).length; if (d < 26 || d > 95 || !Q.edge(r).length) continue; return r;
    }
  };
  /* whole-number places exactly on the edge */
  Q.edge = function (r) { var o = [], x, y; for (x = 1; x < N; x++) for (y = 1; y < N; y++) if (Q.on(r, x, y)) o.push([x, y]); return o; };
  /* two rules whose edges cross on the map. k: 1 matching letters (add or take away) · 'y' both y = · 'half' a corner with halves
     · 'dash' at least one dashed edge · 'mix' any */
  Q.two = function (k) {
    if (k === 'mix') return Q.two(pick([1, 'y', 'half', 'dash'])); if (k === 'dash') { for (; ;) { var D = Q.two(pick([1, 'y'])); D[R(0, 1)].op = pick(['<', '>']); if (good(D)) return D; } }
    for (; ;) {
      var x = R(1, 8), y = R(1, 8), A, B; if (k === 'half') { x += .5; y = R(0, 1) ? y + .5 : y; }
      if (k === 'y') { var m1 = pick([1, 2, 1]), m2 = pick([-1, -2, -1]); A = yf(m1, y - m1 * x, pick(['<=', '>='])); B = yf(m2, y - m2 * x, pick(['<=', '>='])); if (R(0, 1)) { var t = A; A = B; B = t; } }
      else { var a1 = R(1, 3), a2 = R(1, 3), b = R(1, 2), s = R(0, 2) ? 1 : -1; if (a1 === a2 && s > 0) continue; A = std(a1, b, a1 * x + b * y, pick(['<=', '>='])); B = std(a2, s * b, a2 * x + s * b * y, pick(['<=', '>='])); if (gcd(gcd(A.a, A.b), A.c) > 1 || gcd(gcd(B.a, B.b), B.c) > 1) continue; }
      if (A.c % 1 || B.c % 1 || !A.c || !B.c) continue; var L = [A, B]; if (good(L)) { L.at = [x, y]; return L; }
    }
  };
  function good(L) { var d = Q.dry(L[0], L[1]).length; if (d < 9 || d > 48 || Q.dry(L[0]).length < 20 || Q.dry(L[1]).length < 20 || Q.dry(L[0]).length > 104 || Q.dry(L[1]).length > 104) return false; L.at = Q.solve(L[0], L[1]); return Math.min(L.at[0], L.at[1]) >= 1 && Math.max(L.at[0], L.at[1]) <= 9; }
  /* two rules with parallel edges. kind: none, strip or side */
  Q.par = function (kind) {
    for (; ;) {
      var a = R(1, 2), b = R(1, 2), c1 = R(4, 12), c2 = c1 + R(2, 5), up = pick(['>=', '>']), dn = pick(['<=', '<']); if (a === 2 && b === 2) continue; var lo = std(a, b, c1), hi = std(a, b, c2);
      if (kind === 'none') { lo.op = dn; hi.op = up; } if (kind === 'strip') { lo.op = up; hi.op = dn; } if (kind === 'side') lo.op = hi.op = R(0, 1) ? up : dn; var L = mix([lo, hi]); if (Q.dry(hi.op[0] === '>' ? hi : lo).length < 15) continue; L.keep = kind === 'side' ? (lo.op[0] === '>' ? hi : lo) : null; return L;
    }
  };
  /* stories: what x and y are, two rules in words, and plans that do or don't work */
  var ST = [
    { id: 'tents', x: 'big tents', y: 'small tents', X: 'big tent', Y: 'small tent', whole: 1, t: function (s) { return 'A big tent sleeps ' + s.p + '. A small tent sleeps ' + s.q + '. The camp is for <b>at least ' + s.c1 + ' people</b>, and there is room for <b>at most ' + s.c2 + ' tents</b>.'; }, u1: 'people', n1: 'people', u2: 'tents', p: [4, 6], q: [2, 3], o1: '>=', o2: '<=' },
    { id: 'food', x: 'pizzas', y: 'juices', X: 'pizza', Y: 'juice', whole: 1, t: function (s) { return 'A pizza is ' + s.p + ' SAR. A juice is ' + s.q + ' SAR. The crab can spend <b>at most ' + s.c1 + ' SAR</b>, and needs <b>at least ' + s.c2 + ' things</b>.'; }, u1: 'SAR', n1: 'money', u2: 'things', p: [20, 30], q: [5, 10], o1: '<=', o2: '>=' },
    { id: 'work', x: 'hours of teaching', y: 'hours of washing cars', X: 'hour of teaching', Y: 'hour of washing cars', whole: 0, t: function (s) { return 'Lina earns ' + s.p + ' SAR an hour for teaching, and ' + s.q + ' SAR an hour for washing cars. She has <b>at most ' + s.c2 + ' hours</b>, and she wants <b>at least ' + s.c1 + ' SAR</b>.'; }, u1: 'SAR', n1: 'money', u2: 'hours', p: [40, 60], q: [20, 30], o1: '>=', o2: '<=' },
    { id: 'boat', x: 'big boxes', y: 'small boxes', X: 'big box', Y: 'small box', whole: 1, t: function (s) { return 'A big box is ' + s.p + ' kg. A small box is ' + s.q + ' kg. The boat must carry <b>less than ' + s.c1 + ' kg</b>, but <b>more than ' + s.c2 + ' boxes</b>.'; }, u1: 'kg', n1: 'weight', u2: 'boxes', p: [20, 30], q: [5, 10], o1: '<', o2: '>' }
  ];
  Q.STORIES = ST;
  Q.story = function (id) {
    for (; ;) {
      var S = id ? ST.filter(function (z) { return z.id === id; })[0] : pick(ST), p = pick(S.p), q = pick(S.q), x = R(2, 7), y = R(2, 7), s = { S: S, p: p, q: q, c1: p * x + q * y, c2: x + y }; if (p === q || s.c2 > N) continue;
      s.A = std(p, q, s.c1, S.o1); s.B = std(1, 1, s.c2, S.o2); s.at = [x, y]; s.text = S.t(s); var d = Q.dry(s.A, s.B); if (d.length < 8 || d.length > 50) continue;
      var fa = Q.dry(s.B).filter(function (z) { return !Q.ok(s.A, z[0], z[1]) && z[0] && z[1]; }), fb = Q.dry(s.A).filter(function (z) { return !Q.ok(s.B, z[0], z[1]) && z[0] && z[1]; }), g = d.filter(function (z) { return z[0] && z[1]; }); if (!fa.length || !fb.length || g.length < 3) continue;
      s.good = pick(g); s.badA = pick(fa); s.badB = pick(fb); s.half = null; mix(g).some(function (z) { var h = [z[0] + .5, z[1]]; if (Q.ok(s.A, h[0], h[1]) && Q.ok(s.B, h[0], h[1])) { s.half = h; return true; } }); if (!s.half) continue; return s;
    }
  };
  return Q;
})();
