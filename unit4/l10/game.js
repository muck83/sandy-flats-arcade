/* Match Maker: the Lesson 10 homework game. The night market: nothing matches, so orders are made again and again until
   something does. The student sets the number of copies, says what the copies cost, and only then they are made.
   Engine: ../l9/counter.js. Pairs: copies.js. Round types:
     line   which line is 3 copies of this order?       · slip   someone else's copies: which part was forgotten?
     match  set the copies so that a letter matches     · easy   which letter needs fewer copies?
     full   copies, price, take away or add, one price, back for the other
     which  copy the first order, the second, or both? (two players)   · ends  everything cancels: none, or infinitely many?
   Saves as homework game g70. */
(function () {
  'use strict';
  var Q = U4Eq, W = U4Two, C = U4Copy, R = W.R, pick = W.pick, M = Q.M, K, NM = ['Priya', 'Yousef', 'Lina', 'Marcus', 'Gus'];
  var LV = [
    { id: 'L1', name: 'Same again', d: 'Copy a whole order: things and price.', r: [['line', 'plus', 2], ['line', 'plus', 1], ['match', 'one', 2], ['slip', 'any', 1], ['match', 'one', 0]] },
    { id: 'L2', name: 'Make a match', d: 'Copy one order. Then something cancels.', r: [['full', 'one', 2], ['full', 'one', 1], ['line', 'minus', 0], ['full', 'opp', 1], ['full', 'one', 0]] },
    { id: 'L3', name: 'Copy both', d: 'One order is not enough this time.', r: [['match', 'both', 2], ['full', 'both', 1], ['slip', 'any', 0], ['match', 'both', 0], ['full', 'both', 0]] },
    { id: 'L4', name: 'The easy letter', d: 'Fewer copies, less work. And odd endings.', r: [['easy', 'any', 1], ['ends', 'none', 1], ['easy', 'any', 0], ['ends', 'any', 0], ['full', 'any', 0]] },
    { id: 'L5', name: 'Midnight rush', d: 'Covered trays, and the clock is on.', boss: true, t: 170, r: [['line', 'any', 0], ['easy', 'any', 0], ['full', 'opp', 0], ['ends', 'any', 0], ['match', 'both', 0], ['full', 'both', 0]] }];
  function th(l) { return l === 'x' ? 'juices' : 'doughnuts'; } function one(l) { return l === 'x' ? 'juice' : 'doughnut'; } function sar(v) { return v + ' SAR'; } function L(l) { return M('<i class="' + l + '">' + l + '</i>'); }
  function names(w) { var i = R(0, 4), j; do j = R(0, 4); while (j === i); w.na = NM[i]; w.nb = NM[j]; }
  function boss() { var g = window.U4G && U4G.G; return g && g.L.boss; } function row(o, col, x) { return Object.assign({ a: o.a, b: o.b, c: o.c, col: col }, x); }
  function trays(n, k) { return n + ', ' + k + (k === 1 ? ' tray' : ' trays'); } function cop(k) { return k + (k === 1 ? ' copy' : ' copies'); }

  /* the card: first the two orders, then the copied ones under them, then what is left */
  function clue(w, st, more) { var s = w.s, a = row(s.A2, 'A'), b = row(s.B2, 'B'), t = s.top ? [b, a] : [a, b]; if (!st) { w.clue = Q.tab([row(s.A, 'A'), row(s.B, 'B')]); return; } if (st > 1) t[1].op = s.op; w.clue = Q.tab(t.concat(st > 2 ? [row(s.L, '', { ln: 1 })] : [], more || [])); }
  function lay(w, kind) {
    var s, k = 0; do s = C.make(kind); while (JSON.stringify([s.A, s.B]) === lay.was && k++ < 9); lay.was = JSON.stringify([s.A, s.B]); w.s = s; names(w); w.st = C.states(K.P, s, w.na, w.nb); w.lid = boss() ? 1 : 0; clue(w, 0);
    K.pic.now(w.lid ? [K.P.st([K.P.order('A', s.A.a, s.A.b, s.A.c, { name: w.na, lid: 1 }), K.P.order('B', s.B.a, s.B.b, s.B.c, { name: w.nb, lid: 1 })])].concat(w.st.list) : w.st.list); return s;
  }
  function play(w, n) { K.pic.to(n == null ? K.pic.n - 1 : n + w.lid); }
  function orig(w, q) { var s = w.s; return K.P.st([K.P.order('A', s.A.a, s.A.b, s.A.c, Object.assign({ name: w.na }, q)), K.P.order('B', s.B.a, s.B.b, s.B.c, Object.assign({ name: w.nb }, q))]); }

  /* ---------- the steps that rounds share ---------- */
  function co(s, l) { return l === 'x' ? [Math.abs(s.A.a), Math.abs(s.B.a)] : [Math.abs(s.A.b), Math.abs(s.B.b)]; }
  function setCopies(w, soft, say) { // how many copies of each order?
    var s = w.s, g = s.gone, p = co(s, g);
    return { goal: say || 'Make the ' + th(g) + ' match. How many copies of each order?', coach: w.help ? w.na + ' has ' + p[0] + ' and ' + w.nb + ' has ' + p[1] + '. ' + (s.kind === 'both' ? 'Which number is in both times tables?' : 'Only one of them needs more copies.') : '', soft: soft, set: [['m', w.na + '\'s order', 1, 1, 6, times, 'A'], ['n', w.nb + '\'s order', 1, 1, 6, times, 'B']], btn: 'Make the copies',
      test: function (v) { var a = v.m * p[0], b = v.n * p[1]; if (a !== b) return v.m === v.n ? 'The same number of copies of both keeps them different: ' + a + ' and ' + b + '.' : v.m * p[1] === v.n * p[0] && s.kind === 'both' ? 'Those two are swapped. That makes ' + a + ' and ' + b + '.' : 'That makes ' + a + ' ' + th(g) + ' and ' + b + '. They must be the same number.'; return v.m === s.m ? '' : 'They match, at ' + a + '. But ' + s.m * p[0] + ' each is enough. Try fewer copies.'; }, then: function () { play(w, 1); }, fail: function () { play(w, 1); } };
  }
  function times(v) { return '×' + v; }
  function price(w, soft) { // the line for the order that is copied (the one with more copies)
    var s = w.s, A = s.m >= s.n, o = A ? s.A : s.B, k = A ? s.m : s.n, who = A ? w.na : w.nb;
    return { goal: 'What is the line for ' + cop(k) + ' of ' + who + '\'s order?', coach: w.help ? 'Every tray has the same things and the same price.' : '', soft: soft, o: K.opts(W.lin(C.times(o, k)), C.wrong(o, k).map(function (q) { return [q[0], q[1]]; })), then: function () { clue(w, 1); play(w, 2); }, fail: function () { this.then(); } };
  }
  function left(w, soft) {
    var s = w.s, t = s.top ? s.B2 : s.A2, u = s.top ? s.A2 : s.B2, q = { op: s.op, kind: 'x', A: t, B: u, L: s.L, gone: s.gone }, plus = s.op === '+', ok = [plus ? 'Add: ' : 'Take away: ', plus ? 'Take away: ' : 'Add: '], o = W.join(t, u, plus ? '−' : '+'), B = W.slips(q).filter(function (b) { return !(b[2].a && b[2].b); }).slice(0, 2).map(function (b) { return [ok[0] + b[0], b[1]]; });
    if (o.c > 0) B.unshift([ok[1] + W.lin(o), plus ? 'The ' + th(s.gone) + ' are opposite now. Taking away makes the gap bigger.' : 'The ' + th(s.gone) + ' are the same now. Adding makes twice as many.']); else B.push([ok[1] + W.lin(s.L), plus ? 'The line is right, but the move is not. Opposite: add.' : 'The line is right, but the move is not. The same: take away.']);
    return { goal: 'Now the ' + th(s.gone) + ' match. Which move, and what is left?', coach: w.help ? 'The same: take away. Opposite: add.' : '', soft: soft, lg: 1, o: K.opts(ok[0] + W.lin(s.L), B), then: function () { clue(w, 3); play(w); }, fail: function () { this.then(); } };
  }
  function lf(s) { return s.L.a ? 'x' : 'y'; } function found(w) { var l = lf(w.s); clue(w, 3, [row({ a: l === 'x' ? 1 : 0, b: l === 'y' ? 1 : 0, c: w.s[l] }, '')]); }
  function share(w, soft) {
    var s = w.s, l = lf(s), n = s.L.a || s.L.b, v = s[l]; if (n === 1) return null; function go() { found(w); K.pic.add([W.one(K.P, s)]); K.pic.end(); }
    return { goal: n + ' ' + th(l) + ' cost ' + sar(s.L.c) + '. What does one cost?', coach: '', soft: soft, set: [['v', 'One ' + one(l), 1, 1, 12, null, l]], btn: 'That is the price', test: function (z) { return z.v === v ? '' : n + ' × ' + z.v + ' is ' + n * z.v + ', not ' + s.L.c + '.'; }, then: go, fail: go };
  }
  function backEq(s, O) { var l = lf(s), k = l === 'x' ? O.a : O.b, j = l === 'x' ? O.b : O.a, m = l === 'x' ? 'y' : 'x', z = k * s[l]; return M((l === 'x' ? Q.num(z) + (j < 0 ? ' − ' : ' + ') + Q.term(Math.abs(j), m, 1) : Q.term(j, m, 1) + (z < 0 ? ' − ' : ' + ') + Math.abs(z)) + ' = ' + O.c); }
  function back(w, soft) {
    var s = w.s, l = lf(s), m = l === 'x' ? 'y' : 'x', u = m === 'x' ? 'a' : 'b', P = [s.A, s.B].filter(function (q) { return q[u] > 0; }).sort(function (p, q) { return p.c - q.c; }), O = P[0], who = O === s.A ? w.na : w.nb;
    return { goal: 'Go back to a first order. What does one ' + one(m) + ' cost?', coach: w.help ? who + '\'s order, with ' + s[l] + ' for ' + l + ': ' + backEq(s, O) : '', soft: soft, enter: function () { K.pic.swap(orig(w, l === 'x' ? { lx: String(s.x) } : { ly: String(s.y) })); w.clue = Q.tab([row(s.A, 'A'), row(s.B, 'B'), row({ a: l === 'x' ? 1 : 0, b: l === 'y' ? 1 : 0, c: s[l] }, '', { ln: 1 })]); document.getElementById('clue').innerHTML = w.clue; }, set: [['v', 'One ' + one(m), 1, 1, 12, null, m]], btn: 'Check both orders',
      test: function (z) { var t = s[l] * (l === 'x' ? O.a : O.b) + z.v * O[u]; return z.v === s[m] ? '' : z.v === s[l] ? 'That is the price of a ' + one(l) + '. Use ' + who + '\'s order: ' + backEq(s, O) + '.' : 'Then ' + who + '\'s order would cost ' + Q.num(t) + ', not ' + O.c + '. Try ' + backEq(s, O) + '.'; }, then: function () { K.pic.swap(orig(w, { lx: String(s.x), ly: String(s.y) })); }, fail: function () { this.then(); } };
  }
  function sum(s, O) { function t(v, f) { return (f ? (v < 0 ? '−' : '') : v < 0 ? ' − ' : ' + ') + Math.abs(v); } return M(t(O.a * s.x, 1) + t(O.b * s.y) + ' = ' + O.c); }
  function works(w) { var s = w.s; return 'A juice is ' + sar(s.x) + ' and a doughnut is ' + sar(s.y) + '. Check the first orders: ' + sum(s, s.A) + ' and ' + sum(s, s.B) + '.'; }

  /* ---------- rounds ---------- */
  /* one order and its copies, for the rounds that are only about copying */
  function single(w) { var x = R(2, 6), y = R(2, 6), neg = w.k === 'minus' || w.k === 'any' && Math.random() < .4, a, b, o; do { a = R(1, 4); b = neg ? -R(1, 2) : R(1, 4); o = W.at(a, b, x, y); } while (o.c < 1 || o.c > 18 || a === b); w.o = o; w.n = w.help > 1 ? 2 : R(2, 3); names(w); var A = K.P.order('A', a, b, o.c, { name: w.na }), L = K.P.copies(A, w.n).map(function (q, i) { return i ? K.P.same(q, { name: null }) : q; }); w.lid = boss() ? 1 : 0; w.clue = Q.tab([row(o, 'A')]); K.pic.now([K.P.st([w.lid ? K.P.same(A, { lid: 1 }) : A]), K.P.st(L), K.P.st([K.P.one(K.P.copies(A, w.n), { name: w.na + ', ' + w.n + ' trays' })])]); }
  var MAKE = {
    line: function (w) {
      single(w); var o = w.o, n = w.n, g = C.times(o, n); function go() { w.clue = Q.tab([row(o, 'A'), row(g, 'A')]); K.pic.end(); }
      var st = []; if (w.help > 1) st.push({ goal: w.na + ' orders the same tray again. How many of each thing is that?', coach: '2 trays. Each one has ' + o.a + ' and ' + o.b + '.', soft: 1, set: [['x', 'Juices', 0, 0, 12, null, 'x'], ['y', 'Doughnuts', 0, 0, 12, null, 'y']], btn: 'Order it again', test: function (v) { return v.x === g.a && v.y === g.b ? '' : v.x === g.a || v.y === g.b ? 'One of them is right. The other one needs 2 copies too.' : 'One tray has ' + o.a + ' and ' + o.b + '. Now there are 2 trays.'; }, then: function () { K.pic.to(1); } });
      st.push({ goal: 'Which line is ' + cop(n) + ' of this order?', coach: w.help ? n + ' trays, and ' + n + ' lots of ' + o.c + ' SAR.' : '', soft: w.help > 1, o: K.opts(W.lin(g), C.wrong(o, n).map(function (q) { return [q[0], q[1]]; })), then: go, fail: go }, { ok: 'Everything ' + n + ' times: the juices, the doughnuts and the price. The two sides are still equal.' }); return st;
    },
    slip: function (w) {
      do single(w); while (C.wrong(w.o, w.n).filter(function (q) { return /[cxy]/.test(q[3]); }).length < 3 || w.o.b < 0 && w.help); var o = w.o, n = w.n, good = Math.random() < .25 && !w.help, bad = pick(C.wrong(o, n).filter(function (q) { return /[cxy]/.test(q[3]); })), g = C.times(o, n), who = pick(['Gus', 'Lina', 'Marcus']), shown = good ? g : bad[2];
      w.clue = Q.tab([row(o, 'A'), row(shown, 'A')]); var N = { x: 'The juices', y: 'The doughnuts', c: 'The price', ok: 'Nothing. It is right' }, key = good ? 'ok' : bad[3]; function was(p) { return p === 'x' ? o.a + ' became ' + shown.a : p === 'y' ? Math.abs(o.b) + ' became ' + Math.abs(shown.b) : o.c + ' became ' + shown.c; }
      function go() { w.clue = Q.tab([row(o, 'A'), row(g, 'A')]); K.pic.end(); }
      return [{ goal: who + ' wrote ' + cop(n) + ' of the top line. What was not copied?', coach: w.help ? 'Check three things: the juices, the doughnuts and the price.' : '', lg: 1, keep: [N.x, N.y, N.c, N.ok], o: [[N[key]]].concat(['x', 'y', 'c', 'ok'].filter(function (p) { return p !== key; }).map(function (p) { return [N[p], p === 'ok' ? bad[1] : 'That part is right: ' + was(p) + '.' + (good ? '' : ' ' + bad[1])]; })), then: go, fail: go }, { ok: good ? 'Everything has ' + n + ' copies, so it is a good copy.' : bad[1] }];
    },
    match: function (w) { lay(w, w.k); var c = w.help > 1; return [setCopies(w, c), price(w, c), { ok: w.s.op === '+' ? 'Now there are ' + w.s.m * co(w.s, w.s.gone)[0] + ' doughnuts and ' + w.s.m * co(w.s, w.s.gone)[0] + ' gaps. They are opposite, so you can add.' : 'Now both have ' + w.s.m * co(w.s, w.s.gone)[0] + ' ' + th(w.s.gone) + ', so you can take away.' }]; },
    full: function (w) { var s = lay(w, w.k), c = w.help > 1, st = [setCopies(w, c), price(w, c), left(w, c)], q = share(w, c); if (q) st.push(q); st.push(back(w, c), { ok: works(w) }); return st; },
    easy: function (w) {
      var s; do s = lay(w, 'any'); while (s.m + s.n === s.hard[0] + s.hard[1]); var g = s.gone, h = g === 'x' ? 'y' : 'x', kg = [s.m, s.n], kh = s.hard; function say(k) { return k[0] > 1 && k[1] > 1 ? cop(k[0]) + ' of one order and ' + k[1] + ' of the other' : cop(Math.max(k[0], k[1])) + ' of just one order'; }
      return [{ goal: 'You can cancel either letter. Which one needs fewer copies?', coach: w.help ? 'Try each letter: what would you copy to make it match?' : '', lg: 1, keep: ['The juices, x', 'The doughnuts, y'], o: [[g === 'x' ? 'The juices, x' : 'The doughnuts, y'], [h === 'x' ? 'The juices, x' : 'The doughnuts, y', 'The ' + th(h) + ' need ' + say(kh) + '. The ' + th(g) + ' need only ' + say(kg) + '.']] }, setCopies(w, 0, 'Good. How many copies of each order make the ' + th(g) + ' match?'), { ok: 'The ' + th(g) + ' need ' + say(kg) + '. The ' + th(h) + ' need ' + say(kh) + '. Both ways give the same prices.' }];
    },
    which: function (w) { var s = lay(w, pick(['one', 'opp', 'both', 'one'])), T = ['First', 'Second', 'Both'], g = s.m > 1 && s.n > 1 ? 2 : s.m > 1 ? 0 : 1; w.lid = 0; return [{ goal: 'Which order must you copy to make a letter match?', coach: '', keep: T, o: [[T[g]]].concat(T.filter(function (_, i) { return i !== g; }).map(function (t) { return [t, 'Look for a number that goes into the one below it.']; })), then: function () { clue(w, 1); play(w, 2); }, fail: function () { this.then(); } }, { ok: (g === 2 ? 'Copy both: ' : 'Copy the ' + T[g].toLowerCase() + ' one: ') + 'then both have ' + s.m * co(s, s.gone)[0] + ' ' + th(s.gone) + '.' }]; },
    ends: function (w) {
      var kind = w.k === 'any' ? pick(['none', 'all']) : w.k, s = lay(w, kind), z = M('0 = ' + s.L.c), k = s.m, no = kind === 'none', other = s.A2.c + s.B2.c;
      return [{ goal: 'Make ' + cop(k) + ' of ' + w.na + '\'s order. Compare it with ' + w.nb + '\'s. What is left when you take one from the other?', coach: w.help ? cop(k) + ' of ' + w.na + '\'s order cost ' + k + ' × ' + s.A.c + '.' : '', o: K.opts(z, [no ? [M('0 = 0'), 'The trays are the same, but the prices are ' + s.A2.c + ' and ' + s.B2.c + '.'] : [M('0 = ' + s.A.c), cop(k) + ' cost ' + s.A2.c + '. That is exactly what ' + w.nb + ' pays.'], [W.lin(s.A), 'With ' + cop(k) + ', all the juices and doughnuts match. Nothing is left on the tray.'], [M('0 = ' + other), 'Take the prices away from each other. Don\'t add them.']]), then: function () { clue(w, 3); play(w); }, fail: function () { this.then(); } },
        { goal: z + '. So how many pairs of prices fit both orders?', coach: w.help ? 'Is that line true, or impossible?' : '', lg: 1, keep: ['None', 'One', 'Infinitely many'], o: no ? [['None'], ['One', 'No prices can make 0 equal to ' + s.L.c + '. The lines are parallel.'], ['Infinitely many', 'That is for 0 = 0. Here the line is impossible.']] : [['Infinitely many'], ['One', '0 = 0 is always true, so it does not choose one pair. It is the same line twice.'], ['None', '0 = 0 is true. The second order just says the same thing again.']] },
        { ok: no ? 'The same things can\'t cost ' + s.A2.c + ' and ' + s.B2.c + '. No solution: the lines are parallel.' : w.nb + '\'s order is ' + w.na + '\'s order, ' + k + ' times. It is the same line, so every pair that fits one fits the other.' }];
    }
  };

  /* ---------- quick checks ---------- */
  var SK = {
    copy: { tip: '2 copies of 3x is 6x. 2 copies of 11 is 22.', make: function () { var n = R(2, 4), a, b; do { a = R(1, 3); b = R(1, 3); } while (a === b); return { q: 'x is a juice and y is a doughnut. Make 2 copies of ' + M(Q.side(a, b)) + ' on one tray.', set: [['a', 'Juices', 0, 0, 8, 'x'], ['b', 'Doughnuts', 0, 0, 8, 'y']], want: { a: 2 * a, b: 2 * b }, why: function (v) { return v.a === a && v.b === b ? 'That is one copy. Now make another one.' : 'One copy has ' + a + ' and ' + b + '. Double both.'; }, show: function (v) { return K.P.st([K.P.order('A', v.a, v.b, 0, { name: 'Your tray', noeq: 1, price: null })], { cols: { x: 6, y: 6 } }); } }; } },
    mult: { tip: 'Multiply the tens and the ones: 3 × 14 is 30 and 12, so 42.', make: function () { var n = R(2, 4), c = R(12, 18); return { q: 'One tray costs ' + c + ' SAR. What do ' + n + ' trays cost?', o: K.opts(sar(n * c), [[sar(n + c), 'That adds ' + n + '. You need ' + n + ' lots of ' + c + '.'], [sar(n * c - 10), 'Nearly. ' + n + ' × 10 is ' + n * 10 + ', and ' + n + ' × ' + (c - 10) + ' is ' + n * (c - 10) + '.']]) }; } },
    minus: { tip: 'Copies of a minus are still a minus: 3 copies of −2 is −6.', make: function () { var n = R(2, 4), b = R(2, 5); if (n * b === n + b) b = 3; return { q: 'What is ' + n + ' copies of ' + M('−' + b + '<i class="y">y</i>') + '?', o: K.opts(M('−' + n * b + '<i class="y">y</i>'), [[M(n * b + '<i class="y">y</i>'), 'Each copy takes ' + b + ' doughnuts off the bill. So it stays a minus.'], [M('−' + (n + b) + '<i class="y">y</i>'), 'That adds ' + n + '. Copies means multiply.']]) }; } },
    lcm: { tip: 'Say both times tables. Stop at the first number that is in both.', make: function () { var p = pick([[2, 3, 6], [3, 4, 12], [2, 5, 10], [3, 5, 15], [4, 6, 12]]); return { q: 'What is the first number in the ' + p[0] + ' times table and in the ' + p[1] + ' times table?', o: K.opts(String(p[2]), [[String(p[0] + p[1] === p[2] ? p[2] + 2 : p[0] + p[1]), 'That adds them. Is it in both tables?'], [String(p[2] * 2), 'It is in both, but there is a smaller one.'], [String(p[1]), 'Is ' + p[1] + ' in the ' + p[0] + ' times table?']]) }; } },
    move: { tip: 'The same: take away. Opposite: add.', make: function () { var b = R(2, 6), opp = Math.random() < .5, T = ['Add', 'Take away'], t = opp ? T[0] : T[1]; return { q: 'One order has ' + M(b + '<i class="y">y</i>') + '. The other has ' + M((opp ? '−' : '') + b + '<i class="y">y</i>') + '. Which move makes y cancel?', o: [[t], [opp ? T[1] : T[0], opp ? 'Taking away a minus makes it bigger. Opposite: add.' : 'Adding makes ' + 2 * b + 'y. The same: take away.']] }; } }
  };
  function two(A, B, n) { return function () { return K.P.st([K.P.order('A', A.a, A.b, A.c, { name: n[0] }), K.P.order('B', B.a, B.b, B.c, { name: n[1] })]); }; }
  var LOCK = {
    L1: { say: 'Two copies of an order means two of everything: every thing on the tray, and the price. The two sides stay equal.', items: [
      { q: 'Which line is 3 copies of ' + W.lin(W.at(2, 1, 4, 3), 'A') + '?', yes: 'Yes. Everything 3 times.', o: [[W.lin(W.at(6, 3, 4, 3))], [W.lin({ a: 6, b: 3, c: 11 }), '3 trays, but the price of one.'], [W.lin({ a: 6, b: 1, c: 33 }), 'The doughnut needs 3 copies too.']] },
      { q: 'Priya orders the same tray 4 times. Does the price of one juice change?', yes: 'Yes, it stays the same. So the solution stays the same too.', o: [['No. She just buys more'], ['Yes, it is 4 times as much', 'The total is 4 times as much. One juice still costs the same.'], ['Yes, it gets cheaper', 'There is no discount here. 4 trays cost 4 times the price.']] }] },
    L2: { say: 'If no letter matches, I look for a number that goes into the one below it. I copy that whole order until they match.', items: [
      { q: W.lin(W.at(3, 1, 4, 3), 'A') + ' and ' + W.lin(W.at(2, 4, 4, 3), 'B') + '. What could you copy?', show: two(W.at(3, 1, 4, 3), W.at(2, 4, 4, 3), ['Priya', 'Yousef']), yes: 'Yes. Then both have 4y.', o: [['The first one, 4 times'], ['The second one, 4 times', 'That makes 16y, and the first still has y.'], ['Both, 2 times', 'Then they are 2y and 8y. Still different.']] },
      { q: 'You made copies and found x = 4. Where do you go back to find y?', yes: 'Yes. The small numbers are easier, and it is the order you must check.', o: [['One of the first two orders'], ['It must be the copied order', 'That works too, but the numbers are bigger. The first orders are easier.'], ['The line with only x', 'It has no y in it.']] }] },
    L3: { say: 'When one copy is not enough, I copy both orders. I aim for the first number that is in both times tables.', items: [
      { q: W.lin(W.at(3, 2, 4, 3), 'A') + ' and ' + W.lin(W.at(2, 3, 4, 3), 'B') + '. How do you make the juices match?', show: two(W.at(3, 2, 4, 3), W.at(2, 3, 4, 3), ['Priya', 'Yousef']), yes: 'Yes. Then both have 6 juices.', o: [['2 of the first, 3 of the second'], ['3 of the first, 2 of the second', 'That makes 9 and 4 juices. It is the doughnuts that match.'], ['1 more juice for the second', 'You can only order whole trays. Otherwise the price is not right.']] },
      function () { var p = pick([[4, 6, 12], [3, 5, 15], [2, 5, 10]]); return { q: 'One order has ' + p[0] + ' doughnuts, the other has ' + p[1] + '. What number should you aim for?', yes: 'Yes. It is the first number in both tables.', o: K.opts(String(p[2]), [[String(p[0] + p[1]), 'That adds them. Is it in the ' + p[0] + ' times table?'], [String(p[0] * p[1] * 2), 'That works, but there is a smaller number.'], [String(p[1] - p[0]), 'Copies only make more doughnuts, never fewer.']]) }; }] },
    L4: { say: 'I choose the letter that needs fewer copies. If both letters cancel: 0 = 0 means infinitely many solutions, and 0 = 2 means none.', items: [
      { q: W.lin(W.at(5, 2, 4, 3), 'A') + ' and ' + W.lin(W.at(3, 4, 4, 3), 'B') + '. Which letter is easier to cancel?', yes: 'Yes. 2 copies of the first order, and you are ready.', o: [['y'], ['x', '5 and 3 need 15 of each. That is copies of both orders.']] },
      { q: 'You make copies, take away, and get ' + M('0 = 6') + '. What does it mean?', yes: 'Yes. The lines are parallel.', o: [['No prices fit both orders'], ['A juice is free', 'There is no x in that line. It says something impossible.'], ['You made a slip', 'Maybe check, but it can be right. The same things can\'t have two prices.']] },
      { q: 'And if you get ' + M('0 = 0') + '?', yes: 'Yes. The second order says nothing new.', o: [['It is the same line twice'], ['x and y are both 0', 'No. It is true for every pair on the line.'], ['There is no solution', '0 = 0 is true. Impossible would be 0 = 6.']] }] },
    L5: { say: 'Match, move, solve, go back, check in the first orders. Copies change the numbers, but never the answer.', items: [
      { q: 'Lina doubles an equation. What happens to its line on the graph?', yes: 'Yes. Every pair that fits one order fits two.', o: [['Nothing. It is the same line'], ['It gets steeper', 'If 2x + y is 11, then 4x + 2y is 22. The same points work.'], ['It moves up', 'Test a point: (4, 3) fits both lines.']] },
      { q: W.lin(W.at(1, 2, 4, 3), 'A') + ' and ' + W.lin(W.at(3, -1, 4, 3), 'B') + '. What will you do?', show: two(W.at(1, 2, 4, 3), W.at(3, -1, 4, 3), ['Priya', 'Yousef']), yes: 'Yes. 2y and −2y make 0, so 7x = 28.', o: [['2 copies of the second, then add'], ['2 copies of the second, then take away', '2y take away −2y is 4y. Opposite: add.'], ['Add them now', '2y and −y don\'t make 0 yet.']] }] }
  };

  U4Counter({
    gid: 'g70', key: 'l10', lesson: 10, title: 'Match Maker', world: 'city', night: 1, LV: LV, SK: SK, LOCK: LOCK, MAKE: MAKE, need: { L1: ['copy', 'mult'], L2: ['minus', 'move'], L3: ['lcm'], L4: [], L5: [] },
    intro: 'It is the night market, and nothing matches. Order the same tray again and again until something does. Then make it cancel.', lost: 'A copy is a whole order: every thing on the tray, and the price. Copy until one letter has the same number in both.', wait: 'Look for a number that goes into the one below it.',
    WORD: { line: 'Same again!', slip: 'Sharp eye!', match: 'It\'s a match!', full: 'Order up!', easy: 'Smart choice!', ends: 'Good thinking!' },
    FREE: { full: { name: 'Endless orders', free: 'full', t: 150 }, match: { name: 'Endless matches', free: 'match', t: 70 }, ends: { name: 'Endless copies', free: 'copies', t: 50 } }, DUEL: { name: 'First to match', duel: true },
    free: function (k, n) { return k === 'full' ? ['full', n < 2 ? 'one' : n < 4 ? 'opp' : 'any', n < 1 ? 1 : 0] : k === 'match' ? ['match', n < 2 ? 'one' : 'any', n < 1 ? 1 : 0] : [pick(['line', 'slip', 'line', 'ends']), 'any', n < 1 ? 1 : 0]; }, duel: function () { return ['which', 'any', 0]; },
    explore: { btn: 'Explore the copies (1 minute)', title: 'Explore', say: 'Make copies of each order. What can you match?', set: [['m', 'Priya', 1, 1, 4, 'A'], ['n', 'Yousef', 1, 1, 4, 'B']],
      finds: [['The doughnuts match', function (v) { return 2 * v.m === 3 * v.n; }], ['The juices match', function (v) { return 3 * v.m === 2 * v.n; }], ['Nothing matches, but both are doubled', function (v) { return v.m === 2 && v.n === 2; }]], sum: 'To match 2 and 3, aim for 6. Doubling both orders changes nothing: they are still different.',
      live: function (v) { var A = W.at(3, 2, 4, 3), B = W.at(2, 3, 4, 3), P = K.P, a = P.one(P.copies(P.order('A', 3, 2, 18, {}), v.m), { name: trays('Priya', v.m) }), b = P.one(P.copies(P.order('B', 2, 3, 17, {}), v.n), { name: trays('Yousef', v.n) }); return { html: '<span class="l1">' + W.lin(C.times(A, v.m), 'A') + '</span><span class="l1">' + W.lin(C.times(B, v.n), 'B') + '</span>', st: P.st([a, b]) }; } },
    menu: function (P) { return C.states(P, C.set({ kind: 'one', A: W.at(2, 1, 4, 3), B: W.at(3, 2, 4, 3), x: 4, y: 3, gone: 'y' })).list; },
    ready: function (k) { K = k; }
  });
})();
