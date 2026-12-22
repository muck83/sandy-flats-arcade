/* Pairs of equations for Lesson 11, and the working for each of the three roads. Used by the slides, the notes and the game.
   An equation is { f: 'std', a, b, c }  ax + by = c   or  { f: 'y', m, k }  y = mx + k   or  { f: 'x', m, k }  x = my + k.
   A pair is { A, B, x, y }.
     Roads.eq(E, 'A')     the equation in HTML, its number on the right in that equation's colour
     Roads.graph(s), .sub(s, from, letter), .elim(s)    the lines of working: [{ k: what you do, h: the line in HTML }, ...]
     Roads.all(s)         { g, s, e, hard }: how many steps each road takes. hard: 1 when a line has no easy points to draw
     Roads.best(s)        the fewest steps · .open(s, road) does the shape open this road? · .fair(s) the good roads: the
                          shortest, and any open road that is only 1 step longer
   ONE STEP IS ONE NEW LINE OF WORKING, on every road: get a letter alone, swap, tidy up, line up, make copies, add or take
   away, solve, go back. An equation with one letter is solved on one line, on every road (that is Lesson 2). On a graph,
   finding two points is one step, and so is drawing a line.
     Roads.make(kind)     alone · same · opp · both (y = twice) · one (a letter with 1 in front) · none · tie (a letter is alone,
                          and the other letter's road is just as short) · big · near */
window.Roads = (function () {
  'use strict';
  var Q = {};
  function R(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); } function pick(a) { return a[R(0, a.length - 1)]; }
  function n(v) { return v < 0 ? '−' + -v : String(v); }
  function L(l) { return '<i class="' + l + '">' + l + '</i>'; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; }
  function fq(p, q) { p = Math.abs(p); return q === 1 ? String(p) : '<span class="fq"><b>' + p + '</b><s>/</s><b>' + q + '</b></span>'; }   // always shown without its sign
  function M(h) { return '<span class="m">' + h + '</span>'; }
  /* a list of terms: [top, letter or '', bottom, brackets] */
  function sum(T) {
    var s = ''; T.forEach(function (t) { var p = t[0], q = t[2] || 1, w; if (!p) return; if (!t[1] && p % q === 0) { p /= q; q = 1; } w = t[3] ? (Math.abs(p) === 1 ? '' : Math.abs(p)) + '(' + t[3] + ')' : (t[1] && Math.abs(p) === q ? '' : fq(p, q)) + (t[1] ? L(t[1]) : ''); s += s ? (p < 0 ? ' − ' : ' + ') + w : (p < 0 ? '−' : '') + w; }); return s || '0';
  }
  function col(h, c) { return c ? '<span class="' + c + '">' + h + '</span>' : h; }
  function std(E) { return E.f === 'std' ? [E.a, E.b, E.c] : E.f === 'y' ? [-E.m, 1, E.k] : [1, -E.m, E.k]; }
  function lin(a, b) { return sum([[a, 'x'], [b, 'y']]); }
  function eq(E, c) { if (E.f === 'std') return lin(E.a, E.b) + ' = ' + col(n(E.c), c); var v = E.f, u = v === 'y' ? 'x' : 'y'; return L(v) + ' = ' + sum([[E.m, u]]) + (E.k ? (E.k < 0 ? ' − ' : ' + ') + col(String(Math.abs(E.k)), c) : ''); }
  function pt(x, y) { return '(' + n(x) + ', ' + n(y) + ')'; }

  /* ---------- substitution: get letter v alone in one equation, put it in the other ---------- */
  function subOne(s, i, v) {
    var E = [s.A, s.B][i], O = [s.A, s.B][1 - i], u = v === 'x' ? 'y' : 'x', T = [], U = s[u], V = s[v], e, k = 1, m, b, S = std(E), av = v === 'x' ? S[0] : S[1], au = v === 'x' ? S[1] : S[0];
    if (E.f === v) { m = E.m; b = E.k; e = [[m, u], [b, '']]; }
    else {
      if (E.f !== 'std') return null; k = Math.abs(av); m = av > 0 ? -au : au; b = av > 0 ? S[2] : -S[2]; var plus = av > 0 && b ? [[b, ''], [m, u]] : [[m, u], [b, '']];
      T.push({ k: k === 1 ? 'Get ' + L(v) + ' alone' : (av > 0 ? (au < 0 ? 'Add ' : 'Take ') + sum([[Math.abs(au), u]]) : 'Move ' + sum([[Math.abs(av), v]])), h: sum([[k, v]]) + ' = ' + sum(plus), id: 'alone' }); e = plus;
      if (k !== 1) { var g = gcd(gcd(m, b), k); m /= g; b /= g; k /= g; e = plus.map(function (t) { return [t[0] / g, t[1], k]; }); T.push({ k: 'Divide by ' + k * g, h: L(v) + ' = ' + sum(red(e)), id: 'divide' }); }
    }
    var W = sum(red(e)), sg, K, D, C, rows = [];                              // the swap, and the one-letter equation K u + D = C
    if (O.f === v) { T.push({ k: 'Swap', h: W + ' = ' + sum([[O.m, u], [O.k, '']]), id: 'swap' }); if (k !== 1) return null; K = m - O.m; C = O.k - b; D = 0; if (K < 0) { K = -K; C = -C; } }
    else if (O.f === u) { if (k !== 1) return null; T.push({ k: 'Swap', h: L(u) + ' = ' + sum([[O.m, '', 1, W], [O.k, '']]), id: 'swap' }); K = 1 - O.m * m; D = -O.m * b; C = O.k; }
    else {
      var ou = u === 'x' ? O.a : O.b, ov = v === 'x' ? O.a : O.b, z = ov;
      sg = [[ov, '', 1, W], [ou, u]]; if (v === 'y') sg.reverse(); T.push({ k: 'Swap', h: sum(sg) + ' = ' + n(O.c), id: 'swap' }); C = O.c;
      if (k !== 1 && ov % k === 0) z = ov / k;
      else if (k !== 1) { ou *= k; C *= k; sg = [[ov, '', 1, sum(e.map(function (t) { return [t[0], t[1]]; }))], [ou, u]]; if (v === 'y') sg.reverse(); T.push({ k: 'Times ' + k, h: sum(sg) + ' = ' + n(C), id: 'times' }); }
      K = ou + z * m; D = z * b;
    }
    if (!K) return null;
    var one = sum(K < 0 && D > 0 ? [[D, ''], [K, u]] : [[K, u], [D, '']]) + ' = ' + n(C); T.push({ k: 'Tidy', h: one, id: 'tidy' });
    if (D || K !== 1) { var kk = Math.abs(K), cc = K < 0 ? D - C : C - D; T.push({ k: 'Solve', h: (D && kk !== 1 ? sum([[kk, u]]) + ' = ' + n(cc) + ', ' : '') + L(u) + ' = ' + (U % 1 ? mixed(cc, kk) : n(U)), id: 'solve', from: sum([[K, u], [D, '']]) + ' = ' + n(C) }); }
    if (U % 1) T.push({ k: 'Go back', h: L(v) + ' = ' + sum(e.map(function (t) { return t[1] ? [t[0], '', 1, mixed(C - D, K)] : t; })) + ' = ' + mixed(m * (C - D) + b * K, K), id: 'back' });
    else T.push({ k: 'Go back', h: L(v) + ' = ' + (k !== 1 ? sum(e.map(function (t) { return t[1] ? [t[0] * U, '', k] : t; })) : sum(e.map(function (t) { return t[1] && t[0] !== 1 ? [t[0], '', 1, n(U)] : t[1] ? [U, ''] : t; }))) + ' = ' + n(V), id: 'back' });
    T.v = v; T.i = i; T.fr = k !== 1; T.u = u; return T;
  }
  function red(e) { return e.map(function (t) { var g = gcd(t[0], t[2] || 1) || 1; return [t[0] / g, t[1], (t[2] || 1) / g]; }); }
  function mixed(p, q) { if (q < 0) { p = -p; q = -q; } var g = gcd(p, q); p /= g; q /= g; if (q === 1) return n(p); var w = Math.floor(Math.abs(p) / q); return (p < 0 ? '−' : '') + (w || '') + fq(Math.abs(p) - w * q, q); }
  Q.sub = function (s, i, v) { if (v) return subOne(s, i, v); var B = null; [0, 1].forEach(function (i) { ['y', 'x'].forEach(function (v) { var T = subOne(s, i, v); if (T && (!B || T.length < B.length)) B = T; }); }); return B; };

  /* ---------- elimination ---------- */
  Q.elim = function (s) {
    var T = [], A = std(s.A), B = std(s.B), same = s.A.f === s.B.f, j;
    if (same && s.A.f !== 'std') { // both start with the same letter: they are lined up already
      var u = s.A.f === 'y' ? 'x' : 'y', H = s.A.m > s.B.m ? [s.A, s.B] : [s.B, s.A], K = H[0].m - H[1].m, D = H[0].k - H[1].k; T.push({ k: 'Take away', h: '0 = ' + sum([[K, u], [D, '']]), id: 'take' }, { k: 'Solve', h: L(u) + ' = ' + mixed(-D, K), id: 'solve' }); T.push({ k: 'Go back', h: L(s.A.f) + ' = ' + mixed(Math.round(s[s.A.f] * K), K), id: 'back' }); T.off = s.A.f; T.K = K; T.C = -D; T.u = u; T.add = false; return T;
    }
    [[s.A, A], [s.B, B]].forEach(function (q) { if (q[0].f !== 'std') T.push({ k: 'Line up', h: lin(q[1][0], q[1][1]) + ' = ' + n(q[1][2]), id: 'line' }); });
    function cost(j) { var p = Math.abs(A[j]), q = Math.abs(B[j]); return p === q ? 0 : p % q === 0 || q % p === 0 ? 1 : 2; }
    j = cost(1) <= cost(0) ? 1 : 0; var p = Math.abs(A[j]), q = Math.abs(B[j]), l = p * q / gcd(p, q), v = 'xy'[j], u2 = 'xy'[1 - j];
    [[A, l / p], [B, l / q]].forEach(function (z) { if (z[1] !== 1) { for (var i = 0; i < 3; i++) z[0][i] *= z[1]; T.push({ k: z[1] + ' copies', h: lin(z[0][0], z[0][1]) + ' = ' + n(z[0][2]), id: 'copy' }); } });
    var add = A[j] === -B[j], K2, C2; if (add) { K2 = A[1 - j] + B[1 - j]; C2 = A[2] + B[2]; } else { K2 = A[1 - j] - B[1 - j]; C2 = A[2] - B[2]; if (K2 < 0) { K2 = -K2; C2 = -C2; } }
    T.push({ k: add ? 'Add' : 'Take away', h: sum([[K2, u2]]) + ' = ' + n(C2), id: add ? 'add' : 'take' }); if (Math.abs(K2) !== 1) T.push({ k: 'Solve', h: L(u2) + ' = ' + n(s[u2]), id: 'solve' });
    var al = [s.A, s.B].filter(function (E) { return E.f === v; })[0];
    if (al) T.push({ k: 'Go back', h: L(v) + ' = ' + (al.m === 1 ? n(s[u2]) : (al.m === -1 ? '−' : n(al.m)) + '(' + n(s[u2]) + ')') + (al.k ? (al.k < 0 ? ' − ' : ' + ') + Math.abs(al.k) : '') + ' = ' + n(s[v]), id: 'back' });
    else { var S = [s.A, s.B].map(std).sort(function (a, b) { return Math.abs(a[j]) + Math.abs(a[1 - j]) - Math.abs(b[j]) - Math.abs(b[1 - j]); })[0], w = S[1 - j] === 1 ? n(s[u2]) : (S[1 - j] === -1 ? '−' : n(S[1 - j])) + '(' + n(s[u2]) + ')', o = sum([[Math.abs(S[j]), v]]); T.push({ k: 'Go back', h: (j ? w + (S[j] < 0 ? ' − ' : ' + ') + o : (S[j] < 0 ? '−' : '') + o + (S[1 - j] < 0 ? ' − ' : ' + ') + w.replace('−', '')) + ' = ' + n(S[2]) + ', ' + L(v) + ' = ' + n(s[v]), id: 'back' }); }
    T.off = v; T.add = add; T.K = K2; T.C = C2; T.u = u2; return T;
  };

  /* ---------- graphing ---------- */
  function points(E, top) { var S = std(E), P = [], x, y; for (x = 0; x <= top; x++) { y = (S[2] - S[0] * x) / S[1]; if (y % 1 === 0 && y >= 0 && y <= 12) P.push([x, y]); } return P.length > 2 ? [P[0], P[P.length - 1]] : P; }
  Q.points = points;
  Q.graph = function (s) {
    var T = []; [s.A, s.B].forEach(function (E) { if (E.f !== 'y') { var P = points(E, 12); T.push({ k: 'Find 2 points', h: P.length > 1 ? P.map(function (p) { return pt(p[0], p[1]); }).join(' and ') : 'on ' + eq(E), id: 'points' }); } T.push({ k: 'Draw', h: eq(E), id: 'draw' }); });
    T.exact = s.x % 1 === 0 && s.y % 1 === 0; T.hard = [s.A, s.B].some(function (E) { return E.f !== 'y' && points(E, 12).length < 2; }) ? 1 : 0; T.push({ k: 'Read', h: T.exact ? pt(s.x, s.y) : 'about ' + pt(Math.round(s.x * 10) / 10, Math.round(s.y * 10) / 10), id: 'read' }); return T;
  };
  Q.all = function (s) { var g = Q.graph(s); return { g: g.length, s: Q.sub(s).length, e: Q.elim(s).length, hard: g.hard }; };
  Q.best = function (s) { var c = Q.all(s); return Math.min(c.hard ? 99 : c.g, c.s, c.e); };
  Q.open = function (s, k) { var A = std(s.A), B = std(s.B); if (k === 'g') return s.A.f === 'y' && s.B.f === 'y'; if (k === 'e') return s.A.f === s.B.f && [0, 1].some(function (j) { return Math.abs(A[j]) === Math.abs(B[j]); }); return s.A.f !== 'std' || s.B.f !== 'std' || A.slice(0, 2).concat(B.slice(0, 2)).some(function (q) { return Math.abs(q) === 1; }); };
  Q.fair = function (s) { var c = Q.all(s), b = Q.best(s); return ['g', 's', 'e'].filter(function (k) { return !(k === 'g' && c.hard) && (c[k] === b || c[k] === b + 1 && Q.open(s, k)); }); };
  Q.lines = function (s, k) { return k === 'g' ? Q.graph(s) : k === 's' ? Q.sub(s) : Q.elim(s); };

  /* ---------- making pairs: small whole answers, unless the kind says otherwise ---------- */
  function S(a, b, x, y) { return { f: 'std', a: a, b: b, c: a * x + b * y }; } function Y(m, x, y) { return { f: 'y', m: m, k: y - m * x }; } function X(m, x, y) { return { f: 'x', m: m, k: x - m * y }; }
  Q.std = S; Q.Y = Y; Q.X = X;
  Q.make = function (kind) {
    for (var i = 0; i < 9999; i++) {
      var x = R(1, 6), y = R(1, 6), A, B, k, a, b, c, s, z = pick([1, -1]); if (x === y && R(0, 2)) continue;
      if (kind === 'alone') { a = pick([1, 2, 3, -1, 2]); A = R(0, 3) ? Y(a, x, y) : X(a, x, y); if (!A.k) continue; B = A.f === 'y' ? S(R(2, 4), pick([2, 3, 2, -2]), x, y) : S(pick([2, 3, 2]), R(2, 4), x, y); if (Math.abs(A.k) > 7) continue; }
      if (kind === 'same' || kind === 'opp') { k = R(2, 5); a = R(2, 6); b = R(2, 7); if (a === b || a % k === 0 || b % k === 0 || a === k || b === k) continue; c = kind === 'same' ? 1 : -1; if (kind === 'same' && Math.abs(a - b) < 2) continue; if (R(0, 1)) { A = S(a, k, x, y); B = S(b, k * c, x, y); } else { A = S(k, a, x, y); B = S(k * c, b, x, y); } if (R(0, 1) && kind === 'opp') { s = A; A = B; B = s; } }
      if (kind === 'both') { a = pick([1, 2, 3, -1, -2]); b = pick([-1, -2, 1, 3, -3]); if (Math.abs(a - b) < 2) continue; A = Y(a, x, y); B = Y(b, x, y); if (A.k < -4 || B.k < 0 || A.k > 9 || B.k > 10) continue; }
      if (kind === 'near') { a = pick([1, 2, 3]); b = pick([-1, -2]); var p = R(0, 3), q = R(6, 10), d = a - b; if (d < 3 || (q - p) % d === 0) continue; A = { f: 'y', m: a, k: p }; B = { f: 'y', m: b, k: q }; x = (q - p) / d; y = a * x + p; }
      if (kind === 'tie') { a = R(2, 4); A = Y(a, x, y); if (!A.k || Math.abs(A.k) > 9) continue; B = S(R(2, 5), 1, x, y); }
      if (kind === 'one') { A = R(0, 1) ? S(R(2, 4), z, x, y) : S(1, z * R(2, 3), x, y); B = S(R(2, 5), R(2, 5) * pick([1, 1, -1]), x, y); }
      if (kind === 'none') { A = S(R(2, 5), R(2, 5), x, y); B = S(R(2, 5), R(2, 5) * pick([1, 1, -1]), x, y); }
      if (kind === 'big') { k = R(23, 68); a = pick([30, 40, 50, 60, 100]); b = R(3, 9); A = S(a - b, k, x, y); B = S(b, -k, x, y); if (A.a % 10 === 0 || k % 10 === 0) continue; }
      if (!A || !B || A.f === 'std' && !A.c && (kind === 'one' || kind === 'tie')) continue; s = { A: A, B: B, x: x, y: y, kind: kind }; var P = std(A), W = std(B); if (!(P[0] * W[1] - P[1] * W[0])) continue; if (kind !== 'big' && (Math.abs(P[2]) > 45 || Math.abs(W[2]) > 45)) continue; if (P[2] < 0 && A.f === 'std' || W[2] < 0 && B.f === 'std' && kind !== 'big') continue;
      if (A.f === 'std' && B.f === 'std' && Math.min(gcd(gcd(P[0], P[1]), P[2]), 9) > 1 || B.f === 'std' && gcd(gcd(W[0], W[1]), W[2]) > 1) continue;
      var T = Q.sub(s), e = Q.elim(s); if (!T || e.length < 3 || e.K && Math.abs(e.K) < 2 || (kind === 'one' || kind === 'tie') && (e.K > 14 || e.C > 90)) continue; c = Q.all(s);
      if (kind === 'alone' && (c.s !== 4 || c.e < 5) || (kind === 'same' || kind === 'opp') && (c.e !== 3 || c.s < 6) || kind === 'none' && (c.e !== 5 || c.s < 7) || kind === 'tie' && (c.s !== 4 || c.e !== 4) || kind === 'one' && (c.s !== 5 || c.e !== 4)) continue; if (kind === 'near' && c.g !== 3) continue;
      if (kind !== 'near' && kind !== 'big' && T.some(function (l) { return /\d{3}/.test(l.h.replace(/<[^>]+>/g, '')); })) continue;
      return s;
    }
    throw new Error('no pair of kind ' + kind);
  };
  Q.lin = std; Q.eq = eq; Q.sum = sum; Q.L = L; Q.M = M; Q.n = n; Q.R = R; Q.pick = pick; Q.pt = pt; Q.fq = fq; Q.mixed = mixed; Q.gcd = gcd;
  Q.NAME = { g: 'Graph', s: 'Substitution', e: 'Elimination' }; Q.COL = { g: '#B9A0FF', s: '#2FE3C0', e: '#FF9E4A' };
  /* the pairs the whole lesson uses */
  Q.S1 = { A: Y(1, 3, 4), B: S(2, 1, 3, 4), x: 3, y: 4 }; Q.S2 = { A: S(3, 2, 3, 4), B: S(5, -2, 3, 4), x: 3, y: 4 }; Q.S3 = { A: S(2, 1, 3, 4), B: S(1, 3, 3, 4), x: 3, y: 4 };
  Q.S4 = { A: S(97, 58, 4, 1), B: S(3, -58, 4, 1), x: 4, y: 1 }; Q.S5 = { A: { f: 'y', m: -1, k: 9 }, B: { f: 'y', m: 2, k: 1 }, x: 8 / 3, y: 19 / 3 }; Q.S6 = { A: X(2, 5, 3), B: S(3, 2, 5, 3), x: 5, y: 3 }; Q.S7 = { A: Y(3, 4, 8), B: S(2, 1, 4, 8), x: 4, y: 8 };
  return Q;
})();
if (typeof module !== 'undefined') module.exports = window.Roads;
