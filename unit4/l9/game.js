/* Cancel Out: the Lesson 9 homework game. Two orders stand on the counter. The student decides whether to take one away or to
   put them together, says what will be left, and only then the move happens. Engine: counter.js. Pairs: two.js. Round types:
     diff  what is on the top tray that is not on the bottom one? count it, then find one price
     full  the whole method: the move, what is left, one price, back for the other price
     call  add, take away, or not yet?
     slip  someone's working: which line went wrong?
     miss  one number is missing: choose it so that a letter cancels
   In the last level the trays are covered, so only the equations help.   Saves as homework game g69. */
(function () {
  'use strict';
  var Q = U4Eq, W = U4Two, R = W.R, pick = W.pick, M = Q.M, K, NM = ['Priya', 'Yousef', 'Lina', 'Marcus', 'Gus'];
  var LV = [
    { id: 'L1', name: 'Spot the difference', d: 'What did one friend buy that the other did not?', r: [['diff', 'subx', 2], ['diff', 'subx', 1], ['diff', 'suby', 1], ['diff', 'subx', 0], ['diff', 'suby', 0]] },
    { id: 'L2', name: 'Take it away', d: 'A whole order: things and coins.', r: [['full', 'subx', 2], ['full', 'suby', 1], ['slip', 'coins', 1], ['full', 'sub', 0], ['full', 'sub', 0]] },
    { id: 'L3', name: 'Add them', d: 'Put both orders together, and fill the gaps.', r: [['full', 'add', 2], ['full', 'add', 1], ['miss', '+', 1], ['full', 'add', 0], ['miss', '−', 0]] },
    { id: 'L4', name: 'Mind the minus', d: 'Add, take away, or neither? Look first.', r: [['call', 'any', 1], ['full', 'neg', 2], ['call', 'neg', 0], ['full', 'neg', 1], ['slip', 'minus', 0], ['full', 'neg', 0]] },
    { id: 'L5', name: 'Rush hour', d: 'The trays are covered. Trust the equations.', boss: true, t: 150, r: [['call', 'any', 0], ['full', 'add', 0], ['slip', 'any', 0], ['miss', 'any', 0], ['full', 'neg', 0], ['full', 'sub', 0]] }];
  function same(l) { return l === 'x' ? 'juices' : 'doughnuts'; } function one(l) { return l === 'x' ? 'juice' : 'doughnut'; } function L(l) { return M('<i class="' + l + '">' + l + '</i>'); }
  function sar(v) { return v + ' SAR'; }
  function names(w) { var i = R(0, 4), j; do j = R(0, 4); while (j === i); w.na = NM[i]; w.nb = NM[j]; }
  function clue(w, op, left, more) { var s = w.s; w.clue = Q.tab([{ a: s.A.a, b: s.A.b, c: s.A.c, col: 'A' }, { a: s.B.a, b: s.B.b, c: s.B.c, col: 'B', op: op || '' }].concat(left ? [{ a: s.L.a, b: s.L.b, c: s.L.c, ln: 1 }] : [], more || [])); }
  /* the two trays, covered in the last level until the student has decided */
  function lay(w, kind) {
    var s, k = 0, was = lay.was; do s = W.make(kind); while (JSON.stringify([s.A, s.B]) === was && k++ < 9); lay.was = JSON.stringify([s.A, s.B]); w.s = s; names(w); w.st = s.op ? W.states(K.P, s, w.na, w.nb) : { list: [K.P.st(W.pic(K.P, s, w.na, w.nb))], look: 0 }; w.lid = boss() && kind !== 'none' ? 1 : 0; clue(w);
    K.pic.now(w.lid ? [K.P.st(W.pic(K.P, s, w.na, w.nb, { lid: 1 }), s.kind === 'neg' ? { line: 1 } : {})].concat(w.st.list) : w.st.list); return s;
  }
  function boss() { var g = window.U4G && U4G.G; return g && g.L.boss; }
  function play(w, n) { K.pic.to(n == null ? K.pic.n - 1 : n + w.lid); }
  function price(w) { K.pic.add([W.one(K.P, w.s)]); K.pic.end(); }
  function labels(w, l) { var s = w.s, q = { lx: l === 'x' || l === 2 ? String(s.x) : null, ly: l === 'y' || l === 2 ? String(s.y) : null }; if (!q.lx) delete q.lx; if (!q.ly) delete q.ly; return K.P.st(W.pic(K.P, s, w.na, w.nb, q)); }

  /* ---------- the steps that rounds share ---------- */
  function leftL(s) { return s.L.a ? 'x' : 'y'; }
  function whyMove(s) { return s.op === '+' ? 'The ' + same(s.gone) + ' are opposite: some here, the same number given back there. Putting them together makes 0.' : 'Both trays have the same ' + (s.gone === 'x' ? 'juices' : 'doughnuts') + '. Taking one from the other leaves 0.'; }
  function move(w, soft) {
    var s = w.s, plus = s.op === '+', g = s.gone, a = Math.abs(g === 'x' ? s.A.a : s.A.b), t = ['Take away', w.help > 1 ? 'Add (put together)' : 'Add'], good = plus ? t[1] : t[0], bad = plus ? t[0] : t[1];
    var why = plus ? 'Taking away makes the gap bigger: ' + M(Q.term(g === 'x' ? s.A.a : s.A.b, g, 1) + ' − (' + Q.term(g === 'x' ? s.B.a : s.B.b, g, 1) + ')') + ' is not 0. Fill the gaps instead.' : 'Then there are ' + 2 * a + ' ' + same(g) + ', and nothing cancels. For the same thing, take away.';
    return { goal: 'Which move makes one letter cancel?', coach: w.help ? (w.help > 1 ? 'Look down each column. Is anything the same, or opposite?' : 'The same: take away. Opposite: add.') : '', soft: soft, ops: 1, keep: t, o: [[good], [bad, why]], then: function () { clue(w, s.op); play(w, w.st.look > 1 && w.help > 1 ? 1 : 0); }, fail: function () { clue(w, s.op, 1); play(w); } };
  }
  function left(w, soft) { // which line is left?
    var s = w.s, B = W.slips(s); return { goal: 'What will be left? Choose the line before it happens.', coach: w.help ? (s.op === '+' ? 'Both orders go on one tray, and both prices go in one pile.' : s.kind === 'neg' ? 'Count the jumps from ' + Q.num(s.B.b) + ' up to ' + s.A.b + '. And take the coins away too.' : 'Take the whole order: things and coins.') : '', soft: soft, o: K.opts(W.lin(s.L), B.map(function (b) { return [b[0], b[1]]; })), then: function () { clue(w, s.op, 1); play(w); }, fail: function () { this.then(); } };
  }
  function count(w) { // coached: count what is left, column by column
    var s = w.s, l = leftL(s), n = s.L.a || s.L.b, a = l === 'x' ? s.A.a : s.A.b, b = l === 'x' ? s.B.a : s.B.b, p = s.op === '+', neg = w.st.jump, from = Q.num(b);
    return { goal: neg ? 'How far apart are they? Count the jumps.' : 'How many ' + same(l) + ' will be left?', coach: neg ? w.nb + ' is at ' + from + ' and ' + w.na + ' is at ' + a + '. Taking away can ask: how much more? Start at ' + from + '.' : (p ? 'Add each column: ' : 'Take away in each column: ') + a + (p ? ' + ' : ' − ') + (b < 0 ? '(' + Q.num(b) + ')' : b) + ', and ' + s.A.c + (p ? ' + ' : ' − ') + s.B.c + '.', soft: 1, set: [['n', neg ? 'Jumps' : K.cap(same(l)), neg ? 0 : Math.max(1, a), 0, neg ? 8 : 12, null, l]], btn: neg ? 'That far' : 'That many', live: neg ? function (v) { K.pic.swap(neg(v.n)); } : null, then: neg ? function () { K.pic.now(w.st.list.slice(2)); } : null, test: function (v) { return v.n === n ? '' : neg ? v.n + (v.n === 1 ? ' jump' : ' jumps') + ' from ' + from + ' gets to ' + Q.num(b + v.n) + ', not to ' + a + '.' : v.n === (p ? Math.abs(a - b) : a + b) ? (p ? 'Everything goes on one tray, so add.' : s.kind === 'neg' ? 'The first jumps only take you up to 0. Then go on to ' + a + '.' : 'You take his order away. So there are fewer.') : 'Look at the column again: ' + a + (p ? ' + ' : ' − ') + (b < 0 ? '(' + Q.num(b) + ')' : b) + '.'; } };
  }
  function share(w, soft) {
    var s = w.s, l = leftL(s), n = s.L.a || s.L.b, v = s[l]; if (n === 1) return null;
    return { goal: n + ' ' + same(l) + ' cost ' + sar(s.L.c) + '. What does one cost?', coach: w.help ? 'Share ' + s.L.c + ' into ' + n + ' equal parts.' : '', soft: soft, set: [['v', 'One ' + one(l), 1, 1, 16, null, l]], btn: 'That is the price', test: function (z) { return z.v === v ? '' : n + ' × ' + z.v + ' is ' + n * z.v + ', not ' + s.L.c + '.'; }, then: function () { found(w); price(w); }, fail: function () { found(w); price(w); } };
  }
  function found(w) { var l = leftL(w.s), q = {}; q.a = l === 'x' ? 1 : 0; q.b = l === 'y' ? 1 : 0; q.c = w.s[l]; clue(w, w.s.op, 1, w.s.L.a + w.s.L.b === 1 ? [] : [q]); }
  /* go back: the smaller order, with the known price in it */
  function backEq(s, O) { var l = leftL(s), m = l === 'x' ? 'y' : 'x', k = l === 'x' ? O.a : O.b, j = l === 'x' ? O.b : O.a, z = k * s[l]; return M((l === 'x' ? (k ? Q.num(z) : '') + (j < 0 ? ' − ' : k ? ' + ' : '') + Q.term(Math.abs(j), m, 1) : Q.term(j, m, 1) + (k ? (z < 0 ? ' − ' : ' + ') + Math.abs(z) : '')) + ' = ' + O.c); }
  function back(w, soft) {
    var s = w.s, l = leftL(s), m = l === 'x' ? 'y' : 'x', use = m === 'x' ? 'a' : 'b', O = s.B[use] > 0 ? s.B : s.A[use] > 0 ? s.A : s.B, who = O === s.A ? w.na : w.nb;
    return { goal: 'Now go back. What does one ' + one(m) + ' cost?', coach: w.help ? who + '\'s order, with ' + s[l] + ' for ' + l + ': ' + backEq(s, O) : '', soft: soft, enter: function () { K.pic.swap(labels(w, l)); }, set: [['v', 'One ' + one(m), 1, 1, 12, null, m]], btn: 'Check both orders', test: function (z) { var t = s[l] * (l === 'x' ? O.a : O.b) + z.v * O[use]; return z.v === s[m] ? '' : z.v === s[l] ? 'That is the price of a ' + one(l) + '. Use ' + who + '\'s order: ' + backEq(s, O) + '.' : 'Then ' + who + '\'s order would cost ' + Q.num(t) + ', not ' + O.c + '. Try ' + backEq(s, O) + '.'; }, then: function () { K.pic.swap(labels(w, 2)); }, fail: function () { this.then(); } };
  }
  function test(s, O) { function t(k, v, f) { return !k ? '' : (f ? (k < 0 ? '−' : '') : k < 0 ? ' − ' : ' + ') + Math.abs(k * v); } return M(t(O.a, s.x, 1) + t(O.b, s.y, !O.a) + ' = ' + O.c); }
  function works(w) { var s = w.s; return 'A juice is ' + sar(s.x) + ' and a doughnut is ' + sar(s.y) + '. Check both: ' + test(s, s.A) + ' and ' + test(s, s.B) + '.'; }
  function verdict(s) { return s.op === '+' ? 'The ' + L(s.gone) + ' parts are opposite, so add. They make 0.' : s.op ? 'The ' + L(s.gone) + ' parts are the same, so take away. They leave 0.' : 'No letter is the same in both, and none is opposite.'; }

  /* ---------- rounds ---------- */
  var MAKE = {
    diff: function (w) {
      var s = lay(w, w.k), l = leftL(s), n = s.L.a || s.L.b, c = w.help > 1, st = [];
      st.push({ goal: 'What does ' + w.na + ' have that ' + w.nb + ' does not?', coach: w.help ? 'Look down from the top tray. What matches can\'t be the reason for a different price.' : '', soft: c, set: [['x', 'More juices', 0, 0, 5, null, 'x'], ['y', 'More doughnuts', 0, 0, 5, null, 'y']], btn: 'That is the difference', test: function (v) { return v.x === s.L.a && v.y === s.L.b ? '' : v.x === s.A.a && v.y === s.A.b ? 'That is everything on the tray. Count only what ' + w.nb + ' does not have.' : v.x !== s.L.a ? w.na + ' has ' + s.A.a + ' and ' + w.nb + ' has ' + s.B.a + ' of the juices.' : w.na + ' has ' + s.A.b + ' and ' + w.nb + ' has ' + s.B.b + ' of the doughnuts.'; }, then: function () { play(w, 1); }, fail: function () { play(w); } });
      st.push({ goal: 'So what ' + (n === 1 ? 'is this extra ' + one(l) : 'are these ' + n + ' extra ' + same(l)) + ' worth?', coach: w.help ? w.na + ' paid ' + s.A.c + '. ' + w.nb + ' paid ' + s.B.c + '.' : '', soft: c, o: K.opts(sar(s.L.c), [[sar(s.A.c), 'That is for ' + w.na + '\'s whole tray. The things that match cost ' + s.B.c + '.'], [sar(s.B.c), 'That is for the things that match. The extra coins are the rest.'], [sar(s.A.c + s.B.c), 'That is both orders together. How much more did ' + w.na + ' pay?'], [sar(s.L.c + 2), 'Close. ' + s.A.c + ' − ' + s.B.c + ' is ' + s.L.c + '.']]), then: function () { clue(w, '−', 1); play(w); }, fail: function () { this.then(); } });
      var q = share(w, c); if (q) st.push(q); st.push({ ok: (n === 1 ? '1 more ' + one(l) : n + ' more ' + same(l)) + ', and ' + sar(s.L.c) + ' more. So one ' + one(l) + ' costs ' + sar(s[l]) + '. The rest was the same on both trays.' }); return st;
    },
    full: function (w) { var s = lay(w, w.k), c = w.help > 1, st = [move(w, c)]; if (c) st.push(count(w)); st.push(left(w, c)); var q = share(w, c); if (q) st.push(q); st.push(back(w, c)); st.push({ ok: works(w) }); return st; },
    call: function (w) {
      var kind = w.k === 'any' ? pick(['sub', 'add', 'none', 'neg']) : w.k, s = lay(w, kind), T = ['Add', 'Take away', 'Not yet'], g = s.op === '+' ? 0 : s.op ? 1 : 2, why;
      why = s.op === '+' ? ['', 'The ' + s.gone + ' parts are opposite. Taking a minus away makes it bigger, not 0.', 'Look at the ' + s.gone + ' column: one is plus and one is minus, the same size.'] : s.op ? ['The ' + s.gone + ' parts are the same. Adding them makes twice as many.', '', 'Look at the ' + s.gone + ' column: it is the same in both.'] : ['Look at each column. Nothing would add up to 0.', 'Look at each column. Nothing is the same in both.', ''];
      return [{ goal: 'Which move makes a letter cancel right now?', coach: w.help ? 'The same: take away. Opposite: add. Neither: not yet.' : '', ops: 1, keep: T, o: [[T[g]]].concat(T.map(function (t, i) { return [t, why[i]]; }).filter(function (q, i) { return i !== g; })), then: function () { if (s.op) { clue(w, s.op, 1); play(w); } else if (w.lid) play(w, 0); }, fail: function () { this.then(); } }, { ok: verdict(s) }];
    },
    slip: function (w) {
      var minus = w.k === 'minus' || w.k === 'any' && Math.random() < .5, s, B, t = 0; do { s = lay(w, minus ? 'neg' : pick(w.k === 'coins' ? ['subx', 'suby'] : ['subx', 'suby', 'add'])); } while ((minus && s.A.b + s.B.b <= 0 || (s.L.a || s.L.b) < 2) && t++ < 200);
      var L0 = s.L, l = leftL(s), n = L0.a || L0.b, bad = minus ? { a: 0, b: s.A.b + s.B.b, c: L0.c } : { a: L0.a, b: L0.b, c: s.A.c }, who = pick(['Gus', 'Marcus', 'Lina']);
      w.clue = Q.tab([{ a: s.A.a, b: s.A.b, c: s.A.c, col: 'A' }, { a: s.B.a, b: s.B.b, c: s.B.c, col: 'B', op: s.op }, { a: bad.a, b: bad.b, c: bad.c, ln: 1 }]); if (w.lid) play(w, 0);
      var right = minus ? 'The ' + L(l) + ' part' : 'The number of SAR', O = [[right]]; if (minus) O.push(['The number of SAR', s.A.c + ' − ' + s.B.c + ' is ' + L0.c + ', so that part is right.']); else O.push(['The ' + L(l) + ' part', (l === 'x' ? s.A.a : s.A.b) + (s.op === '+' ? ' + ' : ' − ') + (l === 'x' ? s.B.a : s.B.b) + ' is ' + n + ', so that part is right.']);
      O.push(['The move', s.op === '+' ? 'Adding is right: the ' + s.gone + ' parts are opposite.' : 'Taking away is right: the ' + s.gone + ' parts are the same.']);
      return [{ goal: who + ' solved this, but one thing is wrong. What is it?', coach: w.help ? 'Check one column at a time.' : '', lg: 1, o: O, then: function () { }, fail: function () { clue(w, s.op, 1); play(w); } },
        { goal: 'So what should the line be?', coach: '', o: K.opts(W.lin(L0), W.slips(s).filter(function (b) { return !W.same(b[2], bad); }).map(function (b) { return [b[0], b[1]]; })), then: function () { clue(w, s.op, 1); play(w); }, fail: function () { this.then(); } },
        { ok: minus ? 'One order has ' + s.A.b + ' and the other has given back ' + -s.B.b + ', so they are ' + n + ' apart: ' + W.lin(L0) + '.' : 'The coins must move with the things: ' + s.A.c + (s.op === '+' ? ' + ' : ' − ') + s.B.c + ' = ' + L0.c + '.' }];
    },
    miss: function (w) { // the number of doughnuts on the second tray is missing
      var op = w.k === 'any' ? pick(['+', '−']) : w.k, s = lay(w, op === '+' ? 'add' : 'subx'), want = s.B.b, P = K.P; if (op === '+' && want > 0) { do s = lay(w, 'add'); while (s.B.b > 0); want = s.B.b; }
      w.lid = 0; function show(v) { var B = W.at(s.B.a, v, s.x, s.y); return P.st([P.order('A', s.A.a, s.A.b, s.A.c, { name: w.na }), P.order('B', s.B.a, v, Math.max(0, B.c), { name: w.nb, price: '?' })], { cols: { x: 0, y: 3 } }); }
      function cl(v) { w.clue = Q.tab([{ a: s.A.a, b: s.A.b, c: s.A.c, col: 'A' }, { a: s.B.a, b: 1, bh: '<b class="qbx">' + v + '</b><span class="y">y</span>', op: op }]); } cl('?'); K.pic.now([show(0)]);
      return [{ goal: 'You want to ' + (op === '+' ? 'add' : 'take away') + ', and the doughnuts must cancel. What does ' + w.nb + ' need?', coach: w.help ? 'Below zero means doughnuts given back.' : '', set: [['v', w.nb + '\'s doughnuts', 0, -4, 4, null, 'y']], btn: op === '+' ? 'Add them' : 'Take it away', live: function (v) { K.pic.swap(show(v.v)); }, test: function (v) { var a = s.A.b, t = op === '+' ? a + v.v : a - v.v; return v.v === want ? '' : v.v === -want ? (op === '+' ? 'Then there are ' + 2 * a + ' doughnuts together. They need to be opposite.' : 'Taking away a minus adds, so there would be ' + 2 * a + '. They need to be the same.') : a + (op === '+' ? ' + ' : ' − ') + (v.v < 0 ? '(' + Q.num(v.v) + ')' : v.v) + ' is ' + Q.num(t) + ', not 0.'; },
        then: function () { var st = W.states(P, s, w.na, w.nb); clue(w, op, 1); K.pic.now(st.list); K.pic.end(); }, fail: function () { this.then(); } }, { ok: (op === '+' ? Q.term(s.A.b, 'y', 1) + ' and ' + Q.term(want, 'y', 1) + ' are opposite, so adding makes 0.' : 'Both have ' + Q.term(want, 'y', 1) + ', so taking away leaves 0.') + ' Only the ' + L('x') + ' is left.' }];
    }
  };

  /* ---------- quick checks ---------- */
  function line(P, A, B, o) { var n = o && o.n || ['Priya', 'Yousef']; return P.st([P.order('A', A.a, A.b, A.c, { name: n[0] }), P.order('B', B.a, B.b, B.c, { name: n[1] })], o); }
  var SK = {
    order: { tip: '3x + 2y is the price of 3 juices and 2 doughnuts.', make: function () { var a = R(1, 4), b; do b = R(1, 4); while (b === a); return { q: 'x is the price of a juice, and y is the price of a doughnut. Build the tray for ' + M(Q.side(a, b)) + '.', set: [['a', 'Juices', 0, 0, 5, 'x'], ['b', 'Doughnuts', 0, 0, 5, 'y']], want: { a: a, b: b }, why: function (v) { return v.a === b && v.b === a ? 'Those two are swapped. x goes with the juices.' : '<span>' + SK.order.tip.replace('3x + 2y', M(Q.side(a, b))).replace('3 juices', a + (a === 1 ? ' juice' : ' juices')).replace('2 doughnuts', b + (b === 1 ? ' doughnut' : ' doughnuts')) + '</span>'; }, show: function (v) { return K.P.st([K.P.order('A', v.a, v.b, 0, { name: 'Your tray', noeq: 1, price: null })], { cols: { x: 3, y: 3 } }); } }; } },
    gap: { tip: 'To find how much more, take the smaller price from the bigger one.', make: function () { var a = R(12, 18), d = R(4, 9); return { q: 'One order costs ' + (a + d) + ' SAR. Another costs ' + a + ' SAR. How much more is the first one?', o: K.opts(sar(d), [[sar(2 * a + d), 'That is both together. How much more is the first?'], [sar(d + 10), 'Check it: ' + a + ' + ' + (d + 10) + ' is ' + (a + d + 10) + '.']]) }; } },
    likex: { tip: 'x alone means 1x. So 4x take away x is 3x.', make: function () { var a = R(3, 6); return { q: 'What is ' + M(Q.term(a, 'x', 1) + ' − ' + Q.term(1, 'x', 1)) + '?', o: K.opts(M(Q.term(a - 1, 'x', 1)), [[M(String(a)), 'You take away one x, not the letter. ' + a + ' juices, take 1 away.'], [M(Q.term(a, 'x', 1)), 'x alone is one juice. Take it away.']]) }; } },
    zero: { tip: '2 and −2 are opposite, so together they make 0.', make: function () { var a = R(2, 6); return { q: 'What is ' + M(a + ' + (−' + a + ')') + '?', o: K.opts('0', [[String(2 * a), 'That would be ' + a + ' + ' + a + '. Here one of them is below zero.'], ['−' + 2 * a, 'Start at ' + a + ' and go down ' + a + '.']]) }; } },
    minus: { tip: 'Taking away a minus means adding: 3 − (−1) = 4.', make: function () { var a = R(2, 5), b = R(1, 3); if (a === b) a++; return { q: 'What is ' + M(a + ' − (−' + b + ')') + '?', o: K.opts(String(a + b), [[String(a - b), 'How far is it from −' + b + ' up to ' + a + '? Go past zero.'], ['−' + (a + b), 'Right size, wrong sign. ' + a + ' is above −' + b + '.']]) }; } },
    put: { tip: 'Put the price in place of the letter. 2x means 2 times the price.', make: function () { var a = R(2, 4), x = R(3, 6), b = R(3, 9); return { q: 'x is ' + x + '. What is ' + M(Q.term(a, 'x', 1) + ' + ' + b) + '?', o: K.opts(String(a * x + b), [[String(+('' + a + x) + b), a + 'x means ' + a + ' times ' + x + '.'], [String(a + x + b), 'Multiply ' + a + ' and ' + x + ' first.']]) }; } }
  };
  function trays(A, B, o) { return function () { return line(K.P, A, B, o); }; }
  var LOCK = {
    L1: { say: 'Things that match can\'t be the reason for a different price. So the extra things are worth the extra coins.', items: [
      { q: 'Priya pays 23 SAR and Yousef pays 13. Why does she pay more?', show: trays(W.at(3, 2, 5, 4), W.at(1, 2, 5, 4)), yes: 'Yes. Only the difference matters: 2 juices for 10 SAR.', o: [['She has 2 more juices'], ['She has more doughnuts', 'Look down the columns. They both have 2 doughnuts.'], ['Juice costs more than a doughnut', 'Maybe, but that is not why. What does her tray have that his does not?']] },
      function () { var n = R(2, 3), x = R(3, 6); return { q: n + ' more juices cost ' + n * x + ' SAR more. What does one juice cost?', o: K.opts(sar(x), [[sar(n * x), 'That is for all ' + n + ' of them.'], [sar(n * x - n), 'Share the coins between the juices. Divide.']]), yes: 'Yes. ' + n * x + ' ÷ ' + n + ' = ' + x + '.' }; }] },
    L2: { say: 'I can take a whole order away, because its things and its coins are worth the same. Both sides lose the same amount.', items: [
      { q: 'Why can you take ' + W.lin(W.at(1, 2, 5, 4), 'B') + ' away from another equation?', show: trays(W.at(3, 2, 5, 4), W.at(1, 2, 5, 4)), yes: 'Yes. 13 SAR of food, and 13 SAR in coins.', o: [['Both sides lose the same amount'], ['It is always smaller', 'The size does not matter. Compare what each side loses.'], ['It makes the y disappear', 'That is why you want to do it. But why is it fair?']] },
      { q: W.lin(W.at(3, 2, 5, 4)) + ' take away ' + W.lin(W.at(1, 2, 5, 4)) + '. Someone gets ' + W.lin({ a: 2, b: 0, c: 23 }) + '. What went wrong?', yes: 'Yes. 23 − 13 = 10, so 2x = 10.', o: [['The 13 was not taken away'], ['The y should still be there', '2y take away 2y is 0.'], ['It should be 4x', '3x take away x is 2x.']] },
      { q: 'You found x = 5. What next?', yes: 'Yes. Then check your pair in both.', o: [['Put 5 for x in one of the equations'], ['Stop. That is the answer', 'There are two prices to find.'], ['Take the equations away again', 'You would get the same line. Use the 5.']] }] },
    L3: { say: 'If a letter is opposite in the two equations, I add them. Every order brings its own coins, so both sides grow by the same amount.', items: [
      { q: 'Lina has 2 doughnuts. Marcus gave 2 back. What happens to y when you put the orders together?', show: trays(W.at(2, 2, 5, 4), W.at(4, -2, 5, 4), { n: ['Lina', 'Marcus'] }), yes: 'Yes. +2y and −2y make 0.', o: [['It cancels'], ['It becomes 4y', 'Lina\'s 2 doughnuts fill Marcus\'s 2 gaps.'], ['It becomes −4y', 'That is what you get if you take away.']] },
      { q: 'Add ' + W.lin(W.at(1, 1, 7, 3)) + ' and ' + W.lin(W.at(1, -1, 7, 3)) + '. What do you get?', yes: 'Yes. x + x is 2x, and 10 + 4 is 14.', o: [[W.lin({ a: 2, b: 0, c: 14 })], [W.lin({ a: 2, b: 0, c: 10 }), 'Add the coins as well: 10 + 4.'], [W.lin({ a: 2, b: 2, c: 14 }), 'y and −y make 0.']] }] },
    L4: { say: 'Look before you move. The same: take away. Opposite: add. And taking away a minus means adding.', items: [
      { q: 'What is ' + M('<span class="y">3y</span> − (<span class="y">−y</span>)') + '?', show: trays(W.at(2, 3, 5, 4), W.at(2, -1, 5, 4), { line: 1, n: ['Priya', 'Marcus'] }), yes: 'Yes. 1 to fill the gap, and 3 more.', o: [[M('<span class="y">4y</span>')], [M('<span class="y">2y</span>'), 'Count from the gap up to 3 doughnuts.'], [M('<span class="y">−4y</span>'), 'Priya has more doughnuts than Marcus, so it is above zero.']] },
      { q: W.lin({ a: 4, b: -2, c: 10 }) + ' and ' + W.lin({ a: 1, b: -2, c: 1 }) + '. Which move?', yes: 'Yes. −2y and −2y are the same, so take away.', o: [['Take away'], ['Add', '−2y and −2y make −4y. Opposite means one plus and one minus.'], ['Not yet', 'Look at the y column again.']] },
      { q: W.lin({ a: 2, b: 1, c: 11 }) + ' and ' + W.lin({ a: 3, b: 2, c: 18 }) + '. What cancels right now?', yes: 'Yes. That is the problem for Lesson 10.', o: [['Nothing'], ['x', '2x and 3x are not the same.'], ['y', 'y and 2y are not the same.']] }] },
    L5: { say: 'Look, move, solve, go back, check in both. I do the same thing to both sides every time.', items: [
      { q: W.lin({ a: 5, b: 2, c: 16 }) + ' and ' + W.lin({ a: 3, b: -2, c: 0 }) + '. What is x?', yes: 'Yes. Add: 8x = 16.', o: [['x = 2'], ['x = 8', 'You don\'t have the last step yet: 8x = 16.'], ['x = 1', 'Add the x parts: 5x + 3x = 8x, not 16x.']] },
      { q: 'Two numbers add to 20. One is 6 more than the other. What do you get when you add ' + W.lin({ a: 1, b: 1, c: 20 }) + ' and ' + W.lin({ a: 1, b: -1, c: 6 }) + '?', yes: 'Yes. So the numbers are 13 and 7.', o: [[W.lin({ a: 2, b: 0, c: 26 })], [W.lin({ a: 2, b: 0, c: 14 }), 'That is 20 take away 6. You are adding.'], [W.lin({ a: 0, b: 2, c: 26 }), 'It is the y that cancels, not the x.']] }] }
  };

  U4Counter({
    gid: 'g69', key: 'l9', lesson: 9, title: 'Cancel Out', world: 'shop', LV: LV, SK: SK, LOCK: LOCK, MAKE: MAKE, need: { L1: ['order', 'gap'], L2: ['likex', 'put'], L3: ['zero'], L4: ['minus'], L5: [] },
    intro: 'No price list today! Two friends, two orders. Make one kind of snack cancel, and you can find every price.', lost: 'Look down the columns first. The same: take away. Opposite: add. And the coins always move with the things.',
    WORD: { diff: 'Spotted!', full: 'Order up!', call: 'Good call!', slip: 'Sharp eye!', miss: 'It cancels!' },
    FREE: { full: { name: 'Endless orders', free: 'full', t: 130 }, call: { name: 'Endless calls', free: 'call', t: 45 }, slip: { name: 'Endless slips', free: 'slip', t: 70 } }, DUEL: { name: 'First to call it', duel: true },
    free: function (k, n) { return k === 'full' ? ['full', n < 2 ? 'sub' : n < 4 ? 'add' : pick(['sub', 'add', 'neg']), n < 1 ? 1 : 0] : [k, 'any', n < 1 ? 1 : 0]; }, duel: function () { return ['call', 'any', 0]; },
    explore: { btn: 'Explore the counter (1 minute)', title: 'Explore', say: 'Priya\'s order stays. Change Yousef\'s, and watch both lines.', set: [['a', 'His juices', 4, 2, 4, 'x'], ['b', 'His doughnuts', 1, -2, 3, 'y']],
      finds: [['Take away, and the y cancels', function (v) { return v.b === 2 && v.a !== 3; }], ['Add, and the y cancels', function (v) { return v.b === -2; }], ['Take away, and the x cancels', function (v) { return v.a === 3 && v.b !== 2; }]], sum: 'The same number: take away. Opposite numbers: add. If neither fits, no letter cancels.',
      live: function (v) { var A = W.at(3, 2, 5, 4), B = W.at(v.a, v.b, 5, 4), t = W.join(A, B, '−'), p = W.join(A, B, '+'); function z(q) { return q.a || q.b ? W.lin(q) : M('0 = ' + q.c); } if (B.c < 0) B.c = 0; return { html: '<span class="l1">Take away: ' + z(t) + '</span><span class="l1">Add: ' + z(p) + '</span>', st: K.P.st([K.P.order('A', 3, 2, 23, { name: 'Priya' }), K.P.order('B', v.a, v.b, B.c, { name: 'Yousef', price: v.a * 5 + v.b * 4 })], { cols: { x: 4, y: 3 } }) }; } },
    menu: function (P) { var s = { A: W.at(3, 2, 5, 4), B: W.at(1, 2, 5, 4), op: '−', x: 5, y: 4 }, u = { A: W.at(2, 2, 5, 4), B: W.at(3, -2, 5, 4), op: '+', x: 5, y: 4 }; return W.states(P, s).list.slice(0, 2).concat(W.states(P, s).list.slice(3), W.states(P, u).list); },
    ready: function (k) { K = k; K.cap = function (s) { return s[0].toUpperCase() + s.slice(1); }; }
  });
})();
