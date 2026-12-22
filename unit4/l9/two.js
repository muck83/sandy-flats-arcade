/* Pairs of orders for Lessons 9 and 10: two equations with two unknown prices, always with whole-number prices from 2 to 9.
   U4Two.make(kind) gives { kind, A: { a, b, c }, B: { a, b, c } (ax + by = c), x, y,
       op: '-' take B from A, '+' add, '' nothing cancels yet · gone: the letter that cancels · L: { a, b, c } what is left }
     kinds: subx  the doughnuts match, all plus · suby  the juices match · sub  either of them
            add   one letter is opposite       · neg   the juices match, but one order has a doughnut given back
            none  nothing matches
   .join(A, B, op)  the two orders added or taken away · .slips(s)  wrong lines after the move, each with its reason
   .pic(P, s, name, name)  the two trays · .states(...)  the whole move in pictures; when a minus is taken away, .jump(n) has n jumps on the number line */
window.U4Two = (function () {
  'use strict';
  var Q = U4Eq;
  function R(a, z) { return a + Math.floor(Math.random() * (z - a + 1)); } function pick(a) { return a[R(0, a.length - 1)]; }
  function join(A, B, op) { var k = op === '+' ? 1 : -1; return { a: A.a + k * B.a, b: A.b + k * B.b, c: A.c + k * B.c }; }
  function at(a, b, x, y) { return { a: a, b: b, c: a * x + b * y }; }
  function ok(s) { return s.A.c > 0 && s.B.c > 0 && s.A.c <= 40 && s.B.c <= 40; }
  function free(p, q) { return Math.abs(p) !== Math.abs(q); } // neither the same nor opposite
  var K = {
    subx: function (x, y) { var b = R(1, 3), q = R(1, 2), a = q + R(1, 3); return { A: at(a, b, x, y), B: at(q, b, x, y), op: '−', gone: 'y' }; },
    suby: function (x, y) { var a = R(1, 3), q = R(1, 2), b = q + R(1, 3); return { A: at(a, b, x, y), B: at(a, q, x, y), op: '−', gone: 'x' }; },
    sub: function (x, y) { return K[pick(['subx', 'suby'])](x, y); },
    add: function (x, y) { var b = R(1, 3), a = R(1, 4), q = R(1, 4), f = Math.random() < .5; return { A: at(a, f ? b : -b, x, y), B: at(q, f ? -b : b, x, y), op: '+', gone: 'y' }; },
    neg: function (x, y) { var a = R(1, 3), b = R(1, 3), d = R(1, 2); return { A: at(a, b, x, y), B: at(a, -d, x, y), op: '−', gone: 'x' }; },
    none: function (x, y) { var s; s = { A: at(R(1, 4), R(1, 3), x, y), B: at(R(1, 4), pick([1, 2, 3, -1, -2, -3]), x, y), op: '', gone: '' }; return s; }
  };
  function make(kind) {
    var s, x, y, t = 0; do {
      do { x = R(2, 9); y = R(2, 9); } while (x === y); s = K[kind](x, y); s.x = x; s.y = y; s.kind = kind; t++;
      var A = s.A, B = s.B, one = s.gone === 'y' ? free(A.a, B.a) : s.gone === 'x' ? free(A.b, B.b) : free(A.a, B.a) && free(A.b, B.b);
    } while (!ok(s) || !one || A.a * B.b === A.b * B.a || s.op === '−' && A.c <= B.c || s.op === '+' && A.c + B.c > 48); // only one move works, and what is left has a price
    if (s.op) s.L = join(s.A, s.B, s.op); return s;
  }
  function lin(o, col) { return Q.eq(o.a, o.b, o.c, col); }
  function same(p, q) { return p.a === q.a && p.b === q.b && p.c === q.c; }
  /* the wrong lines that students write after the move: [equation, why] */
  function slips(s) {
    var L = s.L, W = [], minus = s.op === '−', o = join(s.A, s.B, minus ? '+' : '−'), n = L.a || L.b, l = L.a ? 'x' : 'y';
    function add(q, why) { if (!same(q, L) && !W.some(function (w) { return same(w[2], q); })) W.push([lin(q), why, q]); }
    add({ a: L.a, b: L.b, c: s.A.c }, minus ? 'The food came off, but the coins did not. ' + s.A.c + ' − ' + s.B.c + ' = ' + L.c + '.' : 'The second order brings its coins too. ' + s.A.c + ' + ' + s.B.c + ' = ' + L.c + '.');
    if (s.kind === 'neg') { var g = s.A.b + s.B.b; if (g > 0) add({ a: 0, b: g, c: L.c }, 'One order has ' + s.A.b + ', and the other has given back ' + -s.B.b + '. Count from the gap: they are ' + L.b + ' apart.'); }
    add({ a: L.a, b: L.b, c: o.c }, minus ? 'You took the food away, so take the coins away too.' : 'You put the food together, so put the coins together too.');
    if (o.c > 0) add(o, minus ? 'That is what you get when you add. Then no letter cancels.' : 'That is what you get when you take away. Then no letter cancels.');
    add(L.a ? { a: L.a + 1, b: 0, c: L.c } : { a: 0, b: L.b + 1, c: L.c }, 'Count the ' + (l === 'x' ? 'juices' : 'doughnuts') + ' again: there are ' + n + ' left.'); return W;
  }
  function pic(P, s, na, nb, o) { return [P.order('A', s.A.a, s.A.b, s.A.c, Object.assign({ name: na }, o)), P.order('B', s.B.a, s.B.b, s.B.c, Object.assign({ name: nb }, o))]; }
  /* the move as a list of pictures: { list, look: how many of them come before anything is taken or added } */
  function states(P, s, na, nb, o) {
    o = o || {}; var O = pic(P, s, na, nb), A = O[0], B = O[1], L = s.L || join(s.A, s.B, s.op), k = o.cols, m = { x: Math.max(Math.abs(s.A.a), Math.abs(s.B.a)), y: Math.max(Math.abs(s.A.b), Math.abs(s.B.b)) }, sum = na && nb ? 'Both orders' : null, dif = na && nb ? 'What is left' : null, G = '#8DE070', S, e = [];
    if (s.op === '+') { S = P.both(A, B, { name: sum, c: 'W' }); return { list: [P.st([A, B]), P.st([S]), P.st([P.clear(S)])], look: 1 }; }
    if (s.A.a >= s.B.a && s.A.b >= s.B.b && s.B.a >= 0 && s.B.b >= 0) {
      var a = P.split(A, s.B.c), b = P.split(B, s.B.c), x = s.B.a ? [0, s.B.a] : null, y = s.B.b ? [0, s.B.b] : null; if (a.coins[1]) a.coins[1].lab = ''; S = P.less(A, B, { name: dif });
      // what comes off the tray and what comes off the pile, side by side
      var nx = s.B.a, ny = s.B.b, off = P.same(A, { id: 'O', c: 'W', x: A.x.slice(0, nx), y: A.y.slice(0, ny), coins: [{ ids: a.coins[0].ids, c: 'A' }], name: s.B.c + ' SAR of food', price: s.B.c + ' SAR' });
      return { list: [P.st([A, B]), P.st([a, b], { ring: [{ id: 'ra', t: 0, x: x, y: y, c: G }, { id: 'rb', t: 0, g: 0, c: G }, { id: 'rc', t: 1, x: x, y: y, c: G }, { id: 'rd', t: 1, g: 0, c: G }] }), P.st([P.less(A, B, { name: na, dx: nx, dy: ny, du: Math.ceil(s.B.c / 10) * .76 + .22 }), off], { cols: m, ring: [{ id: 'ra', t: 1, x: x, y: y }, { id: 'rb', t: 1, g: 0 }] }), P.st([S])], look: 2 };
    }
    if (s.A.a === s.B.a && s.B.b < 0 && s.A.b > 0) { // how far apart? the number line first has no jumps: nothing on it says the answer
      S = P.less(A, B, { x: [], y: B.ny.concat(A.y), name: dif }); var gap = B.ny.length + A.y.length, nl = function (n) { return P.st([A, P.same(B, { need: Math.min(n, gap) })], { line: 1, nl: { from: -B.ny.length - 1, to: A.y.length + 1, marks: [[-B.ny.length, nb, 'B'], [A.y.length, na, 'A']], jumps: Math.min(n, gap + 1) } }); };
      return { list: [P.st([A, B], { line: 1, foot: 2.05 }), nl(0), nl(gap), P.st([S])], look: 2, jump: nl }; }
    return { list: [P.st([A, B]), L.c > 0 ? P.st([P.order('A', L.a, L.b, L.c, { name: dif })]) : null].filter(Boolean), look: 1 };
  }
  /* what is left, shared out: one thing and its price */
  function one(P, s, st) { var L = s.L, n = Math.abs(L.a || L.b), T = P.order('A', L.a, L.b, L.c); return P.st([P.share(T, n, L.a ? { name: 'One juice', lx: String(s.x) } : { name: 'One doughnut', ly: String(s.y) })[0]]); }
  return { states: states, one: one, make: make, join: join, slips: slips, lin: lin, pic: pic, R: R, pick: pick, at: at, free: free, same: same, kinds: Object.keys(K) };
})();
