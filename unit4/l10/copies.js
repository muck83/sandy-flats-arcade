/* Pairs of orders where nothing matches yet, for Lesson 10. Prices are whole numbers from 2 to 7. Uses ../l9/two.js.
   U4Copy.make(kind) gives { kind, A, B: { a, b, c }, x, y, gone: the letter that cancels, m, n: copies of A and of B,
       A2, B2: the copied equations, op: '-' or '+', L: what is left, top: 1 when B2 is the bigger one, hard: [m, n] for the other letter }
     kinds: one  copies of one order, all plus · opp  the same with a doughnut given back, so add · both  copies of both orders
            any  one of these · none, all  everything cancels: 0 = 2 or 0 = 0
   .times(o, k)  k copies · .need(p, q)  how many copies make p and q match · .wrong(o, k)  bad copies: [line, why, part]
   .states(P, s, na, nb)  the whole round in pictures: { list, copied: place of the copies, one: of the single trays } */
window.U4Copy = (function () {
  'use strict';
  var W = U4Two, R = W.R, pick = W.pick;
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  function times(o, k) { return { a: o.a * k, b: o.b * k, c: o.c * k }; }
  function need(p, q) { p = Math.abs(p); q = Math.abs(q); var g = gcd(p, q); return [q / g, p / g]; }
  function set(s) { // work out the copies for the letter that cancels
    var y = s.gone === 'y', k = need(y ? s.A.b : s.A.a, y ? s.B.b : s.B.a); s.m = k[0]; s.n = k[1]; s.hard = y ? need(s.A.a, s.B.a) : need(s.A.b, s.B.b); s.A2 = times(s.A, s.m); s.B2 = times(s.B, s.n);
    s.op = (y ? s.A.b * s.B.b : s.A.a * s.B.a) > 0 ? '−' : '+'; s.top = s.op === '−' && s.B2.c > s.A2.c ? 1 : 0; s.L = s.top ? W.join(s.B2, s.A2, s.op) : W.join(s.A2, s.B2, s.op); return s;
  }
  var K = {
    one: function (x, y) { var g = pick(['x', 'y']), p = R(1, 2), q = p * R(2, 3), u = R(1, 4), v = R(1, 4), A = g === 'y' ? W.at(u, p, x, y) : W.at(p, u, x, y), B = g === 'y' ? W.at(v, q, x, y) : W.at(q, v, x, y), s = Math.random() < .5 ? { A: A, B: B } : { A: B, B: A }; s.gone = g; return s; },
    opp: function (x, y) { var p = R(1, 2), k = R(2, 3), neg = W.at(R(1, 3), -p, x, y), pos = W.at(R(1, 4), p * k, x, y), s = Math.random() < .5 ? { A: pos, B: neg } : { A: neg, B: pos }; s.gone = 'y'; return s; },
    both: function (x, y) { var s = { A: W.at(R(1, 5), R(2, 4), x, y), B: W.at(R(1, 5), R(2, 4), x, y), gone: 'y' }; if (Math.random() < .5) s = { A: W.at(s.A.b, s.A.a, x, y), B: W.at(s.B.b, s.B.a, x, y), gone: 'x' }; return s; }
  };
  function make(kind) {
    if (kind === 'any') kind = pick(['one', 'opp', 'both']); if (kind === 'none' || kind === 'all') return end(kind); var s, x, y;
    do {
      do { x = R(2, 7); y = R(2, 7); } while (x === y); s = K[kind](x, y); s.x = x; s.y = y; s.kind = kind; var A = s.A, B = s.B, ok = A.c > 0 && B.c > 0 && A.a * B.b !== A.b * B.a && W.free(A.a, B.a) && W.free(A.b, B.b); if (!ok) continue; set(s);
      var mine = s.m + s.n, other = s.hard[0] + s.hard[1], few = kind === 'both' ? mine <= other : mine < other; // the other letter must not be easier
      ok = few && s.L.c > 0 && Math.abs(s.L.a || s.L.b) < 9 && s.A2.c <= 60 && s.B2.c <= 60 && (s.op === '+' ? s.A2.c + s.B2.c <= 70 : 1) && s.m + s.n <= 5 && (kind === 'both' ? s.m > 1 && s.n > 1 && s.m !== s.n : s.m === 1 || s.n === 1) && [s.A2, s.B2].every(function (q) { return Math.abs(q.a) + Math.abs(q.b) <= 15; });
    } while (!ok); return s;
  }
  function end(kind) { // B is k copies of A on the tray, at the right price or not
    var x = R(2, 6), y = R(2, 6), a = R(1, 3), b = R(1, 3), k = R(2, 3), A = W.at(a, b, x, y), B = times(A, k); if (kind === 'none') B.c += pick([-3, -2, -1, 1, 2, 3]); if (A.c * k > 45 || gcd(a, b) > 1) return end(kind);
    return { kind: kind, A: A, B: B, x: x, y: y, m: k, n: 1, A2: times(A, k), B2: B, op: '−', top: B.c >= A.c * k ? 1 : 0, L: { a: 0, b: 0, c: Math.abs(B.c - A.c * k) } };
  }
  function wrong(o, k) { // someone else's copies
    var g = times(o, k), L = []; function add(q, why, part) { if (!W.same(q, g) && !L.some(function (z) { return W.same(z[2], q); })) L.push([W.lin(q), why, q, part]); }
    add({ a: g.a, b: g.b, c: o.c }, k + ' trays, but the price of only one. ' + k + ' × ' + o.c + ' = ' + g.c + '.', 'c');
    add({ a: g.a, b: o.b, c: g.c }, 'Only the juices were copied. ' + (o.b < 0 ? 'The doughnut part needs ' : 'The doughnuts need ') + k + ' copies too.', 'y');
    add({ a: o.a, b: g.b, c: g.c }, 'Only the doughnuts were copied. The juices need ' + k + ' copies too.', 'x');
    add({ a: o.a + k, b: o.b + k, c: o.c + k }, 'That adds ' + k + '. Copies means ' + k + ' times.', '+'); return L;
  }
  function states(P, s, na, nb, o) {
    o = o || {}; var A = P.order('A', s.A.a, s.A.b, s.A.c, { name: na }), B = P.order('B', s.B.a, s.B.b, s.B.c, { name: nb }), G = '#8DE070', dif;
    function rows(O, k) { return P.copies(O, k).map(function (q, i) { return i ? P.same(q, { name: null }) : q; }); } function one(O, k, n) { return k > 1 ? P.one(P.copies(O, k), { name: n ? n + ', ' + k + ' trays' : null }) : O; }
    var RR = rows(A, s.m).concat(rows(B, s.n)), a = one(A, s.m, na), b = one(B, s.n, nb), t = s.top ? b : a, u = s.top ? a : b, list = [P.st([A, B]), P.st(RR), P.st([t, u])], S, wide = Math.max(t.x.length + t.nx.length + t.y.length + t.ny.length, u.x.length + u.nx.length + u.y.length + u.ny.length) > 8; dif = na && (s.op === '+' ? 'Both orders' : 'What is left');
    if (wide && s.L.a + s.L.b) { // too long for one tray: the copies stay in rows, with a ring round what matches
      var g = s.gone; list[2] = P.st(RR, { ring: RR.map(function (q, i) { var v = q[g].length ? [0, q[g].length] : null, z = q['n' + g].length ? [0, q['n' + g].length] : null; return { id: 'm' + i, t: i, x: g === 'x' ? v || z : null, y: g === 'y' ? v || z : null, c: G }; }) });
      list.push(P.st([s.op === '+' ? P.clear(P.both(t, u, { name: 'What is left', c: 'W' })) : P.less(t, u, { name: 'What is left' })])); return { list: list, copied: 1, one: 2 };
    }
    if (s.op === '+') { S = P.both(t, u, { name: dif, c: 'W' }); list.push(P.st([S]), P.st([P.clear(S)])); }
    else if (s.kind === 'none' || s.kind === 'all') list.push(P.st([P.less(t, u, { name: 'What is left', sign: s.L.c ? '≠' : null, price: s.L.c })]));
    else { var c = P.split(t, u.price), d = P.split(u, u.price), x = u.x.length ? [0, u.x.length] : null, y = u.y.length ? [0, u.y.length] : null; if (c.coins[1]) c.coins[1].lab = ''; list.push(P.st([c, d], { ring: [{ id: 'ra', t: 0, x: x, y: y, c: G }, { id: 'rb', t: 0, g: 0, c: G }, { id: 'rc', t: 1, x: x, y: y, c: G }, { id: 'rd', t: 1, g: 0, c: G }] }), P.st([P.less(t, u, { name: dif })])); }
    return { list: list, copied: 1, one: 2 };
  }
  return { make: make, times: times, need: need, wrong: wrong, states: states, set: set, kinds: ['one', 'opp', 'both', 'none', 'all'] };
})();
