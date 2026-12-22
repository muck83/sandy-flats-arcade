/* Copy Shop: the Lesson 3 homework game. Orders are equations, and every piece must be copied. Round types:
     fill   how many x bricks and ones are in all the copies? Say it first, then the wall is built
     pick   one question about a wall: which bracket made it, which line does not belong, how many whole x bricks
     solve  open the bracket, then moves on both sides, until x is alone
     print  choose how many copies, choose what to copy, say what will come out, then it prints
     check  someone else's copy: good or bad? If it is bad, choose the right line
   help: 2 is coached one question at a time, 1 has a hint, 0 has none. The picture only moves after the student has decided.
   Saves as homework game g63 (levels L1-L5). */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, Q = U4Ord, R = Q.R, DIAL = [2, 3, 4, 5, 6, 8, 10, 12];
  var T = new Tide($('cv'), { nx: 10, ny: 4, layer: $('layer'), alpha: true }), PC = Copies(T), S = T.S, X = Copies.X, N = Copies.N;
  T.ink = '#17324D';
  var LV = [
    { id: 'L1', name: 'Fill the wall', d: 'What is in all the copies?', t: 0, r: [['fill', 'br', 2], ['fill', 'br', 1], ['pick', 'unopen'], ['fill', 'bm', 2], ['fill', 'bm', 0], ['pick', 'odd']] },
    { id: 'L2', name: 'Open and solve', d: 'Open the bracket. Then one move at a time.', t: 0, r: [['solve', 'br', 2], ['solve', 'bm', 1], ['solve', 'bl', 1], ['solve', 'bs', 1], ['solve', 'bl', 0]] },
    { id: 'L3', name: 'Mend the pieces', d: 'Copy both sides until x is whole.', t: 0, r: [['print', 'f1', 2], ['print', 'gf', 1], ['pick', 'count'], ['print', 'f2', 2], ['print', 'f2', 0]] },
    { id: 'L4', name: 'Quality control', d: 'Good copy or bad copy? Then fix it.', t: 60, r: [['check', 'br', 2], ['check', 'f1', 1], ['check', 'bm', 1], ['pick', 'odd'], ['check', 'dec', 0], ['check', 'f2', 0]] },
    { id: 'L5', name: 'The big order', d: 'Decimals, minus brackets and everything else.', t: 150, boss: true, r: [['print', 'dec', 2], ['solve', 'mi', 2], ['check', 'mi', 1], ['print', 'gs', 0], ['solve', 'mi', 0], ['print', 'f2', 0]] }];
  var FREE = { print: { name: 'Endless print', free: 'print', t: 110, k: ['f1', 'f2', 'gf', 'dec', 'gs'] }, check: { name: 'Endless check', free: 'check', t: 50, k: ['br', 'f1', 'bm', 'f2', 'dec', 'mi', 'gf', 'bl', 'bs', 'gs'] }, solve: { name: 'Endless brackets', free: 'solve', t: 100, k: ['br', 'bm', 'bl', 'bs', 'mi'] } }, DUEL = { name: 'Quick check', duel: true, k: ['br', 'f1', 'bm', 'dec', 'f2', 'mi'] };
  var A = U4Arcade('g63', LV, 'Copy Shop', 'shop'), P = A.P, calm = A.get('u4.calm', false), G = null, EX = null, last = 0;
  var IDEA = ['A bracket means copies. Copy every piece inside it.', 'Open the bracket, tidy up, then do the same to both sides.', 'Make enough copies to mend every piece, on both sides.', 'The usual slip is one piece that was not copied.', 'Brackets, fractions, decimals: it is all copies.'];

  /* ---------- the picture: from one list of bricks to the next ---------- */
  var view = { a: null, b: null, t: 1, same: 0, gap: 0 };
  /* a wall about to be laid out again after a move: its bricks keep their names (wall, row, place), so they can move */
  function relabel(l) { if (!l || l.bar) return l; var n = {}, R0 = PC.list(l.filter(function (b) { return b.k === 'x' && b.l || b.k === '1'; }).map(function (b) { var k = b.w + (b.k === 'x' ? 'x' : 'o') + b.v + '_'; n[k] = n[k] || 0; return Object.assign({}, b, { id: k + n[k]++ }); }), {}); return R0; }
  function walls(l, o) { if (!l) { view.a = view.b = null; return; } o = o || {}; view.a = o.jump || !view.b ? l : view.b; view.b = l; view.soft = l.bar && view.a && !view.a.bar ? 1 : 0; view.t = o.jump ? 1 : 0; view.same = o.same && !l.low ? 1 : 0; view.gap = o.gap ? 1 : 0; view.fast = o.fast;
    var w = G && G.w; if (w) { fitRound(w); PC.scene([view.a, view.b], w.W, w.Hm); w.W = l.W; w.Hm = l.Hm; } else PC.scene([view.a, view.b], EX ? 15 : 0); }
  /* one scale for a whole round: the widest picture this order can need, so a one never changes its size */
  function fitRound(w) {
    if (w.W) return; var o = w.o, n = ['', ''], L = []; if (!o) L = [w.pic, w.after]; else {
      if (o.pic) { L.push(o.pic(PC, 'one', n), o.pic(PC, 'rows', n)); if (o.ds) L.push(o.pic(PC, 'join', n)); o.bad.forEach(function (b) { if (b.pic) L.push(o.pic(PC, b.pic, n)); }); } else L.push(folded(o));
      if (w.type !== 'check' && w.type !== 'fill') L.push(bars(o.s, o.x)); }
    PC.scene(L); L = L.filter(Boolean); w.W = L[0].W; w.Hm = L[0].Hm;
  }
  /* one row of one side, ax + b, on row r; what is taken away is hatched, inside the end of the brick it comes from */
  function row(B, w, a, b, x, r, m) {
    var u = 0, i, v = a * x + b, q = b > 0 ? b : 0; function put(id, l, k, lab) { if (l > .001) { B.push({ id: w + id, w: w, u: u, v: r, l: l, k: k, lab: lab, z: 0 }); u += l; } }
    if (v < 0) { if (a < 0) for (i = 0; i < -a; i++) put('g' + r + '_' + i, x, 'bite', '−x'); else for (i = 0; i < a; i++) put('x' + r + '_' + i, x, 'x', '<i>x</i>'); if (b) put('n' + r, Math.abs(b), b < 0 ? 'bite' : '1', (b < 0 ? '−' : '') + Math.abs(b)); return; }
    if (a > 0) for (i = 0; i < a; i++) { var part = v - i * x, full = part >= x - .01; put('x' + r + '_' + i, Math.max(0, Math.min(x, part)), 'x', full ? '<i>x</i>' : part > .01 ? Copies.minus(x - part) : ''); }
    if (q) { var l = a < 0 ? v : q; if (l <= 20) for (i = 0; i < l; i++) put('o' + r + '_' + i, 1, '1'); else put('o' + r, l, '1', String(l)); }
    if (a < 0) put('n' + r, -a * x, 'bite', '−' + (a === -1 ? '' : -a) + 'x'); if (b < 0) { // the part of the x bricks that is taken away
      var u0 = u, end = a * x, e; for (i = 0; u < end - .001; i++) { e = Math.min(end, (Math.floor(u / x + .001) + 1) * x); put('b' + r + '_' + i, e - u, 'bite', e - u > x - .01 ? '<i>x</i>' : ' '); }
      if (a <= 0) put('n' + r, -b, 'bite', '−' + -b); else if (a === 1) { if (r === m - 1) B.brs = (B.brs || []).concat({ w: w, u0: 0, u1: x, v: r, lab: '<i>x</i>' }); } else if (m === 1) B.push({ id: w + 'nw', w: w, u: u0, v: w ? -.95 : .95, l: -b, k: 'word', cl: 'bt', lab: '−' + -b, z: 1 });
    }
  }
  function gcd(a, b) { return b ? gcd(b, a % b) : Math.abs(a); }
  /* a line of working as two walls. When everything comes in m equal lots (3x + 6 = 21), it is drawn as m equal rows */
  function bars(s, x) { var B = [], n = s.a + (s.e || 0), k = s.b + (s.f || 0), m = gcd(gcd(gcd(n, k), s.c), s.d) || 1, r; for (r = 0; r < m; r++) { row(B, 0, n / m, k / m, x, r, m); row(B, 1, s.c / m, s.d / m, x, r, m); } var l = PC.list(B, { tag: ['', ''] }); l.bar = 1; l.low = n * x + k <= 0; return l; }
  function folded(o) { // a bracket still closed, as one row: [x][2] [x][2] [x][2] and then the rest
    var s = o.s, k = o.n, c = s.b / k, B = [], u = 0, i, j; for (i = 0; i < k; i++) { var l = o.x + Math.min(0, c); B.push({ id: '0x' + i, w: 0, u: u, v: 0, l: l, k: 'x', lab: c < 0 ? '<i>x</i> − ' + -c : '<i>x</i>', z: 0 }); u += l; for (j = 0; j < c; j++) B.push({ id: '0c' + i + j, w: 0, u: u++, v: 0, l: 1, k: '1', z: 0 }); }
    if (s.e > 0) for (i = 0; i < s.e; i++) { B.push({ id: '0e' + i, w: 0, u: u, v: 0, l: o.x, k: 'x', lab: '<i>x</i>', z: 0 }); u += o.x; } if (s.e < 0) { var cut = -s.e * o.x; B = B.filter(function (b) { return b.u < u - cut - .001; }); var z = B[B.length - 1]; var was = z.l; z.l = u - cut - z.u; if (z.k === 'x' && z.l < was - .001) z.lab = '';   /* a brick that is cut is not x long, so it is not called x */ B.push({ id: '0n', w: 0, u: u - cut, v: 0, l: cut, k: 'bite', lab: '−x', z: 0 }); }
    row(B, 1, s.c, s.d, o.x, 0, 1); return PC.list(B, { tag: ['', ''] });
  }
  function fillPic(w) { // rows of the bracket, filled with what the player has put in so far
    var o = w.o, c = o.s.b / o.n, k = o.n, m = w.m, b = w.b, B = [], i, j, n = Math.max(k, m), sign = b < 0 ? -1 : 1, per = Math.abs(c); n = Math.max(n, Math.ceil(Math.abs(b) / per));
    for (i = 0; i < n; i++) {
      var got = Math.max(0, Math.min(per, Math.abs(b) - i * per)), bite = sign < 0 ? got : 0, z = 0, xl = o.x - bite; if (i < m) B.push({ id: 'x' + i, w: 0, u: 0, v: i, l: xl, k: 'x', lab: bite ? Copies.minus(bite) : '<i>x</i>', z: z }); else if (w.help && i < k) B.push({ id: 'xh' + i, w: 0, u: 0, v: i, l: o.x - (c < 0 ? per : 0), k: 'hole', z: z });
      if (sign > 0) for (j = 0; j < got; j++) B.push({ id: 'o' + i + j, w: 0, u: o.x + j, v: i, l: 1, k: '1', z: z }); else for (j = 0; j < got; j++) B.push({ id: 'b' + i + j, w: 0, u: o.x - got + j, v: i, l: 1, k: 'bite', z: z });
      if (w.help && i < k && c > 0) for (j = got; j < per; j++) B.push({ id: 'oh' + i + j, w: 0, u: o.x + j, v: i, l: 1, k: 'hole', z: z });
    }
    if (sign < 0 && Math.min(k, m)) B.brs = [{ w: 0, u0: 0, u1: o.x, v: n - 1, lab: '<i>x</i>' }];
    if (!B.length) B.push({ id: 'e', w: 0, u: 0, v: 0, l: o.x + Math.max(0, c), k: 'hole', z: 0 }); return PC.list(B, { one: 1, tag: ['', ''] });
  }
  function printPic(w) { // what the machine would print: a piece that is not switched on is still a single copy
    var hole = {}; w.parts.forEach(function (p, i) { if (!w.on[i]) p[1].forEach(function (n) { hole[n] = 1; }); }); if (!w.on.some(Boolean)) return w.o.pic(PC, 'one', ['', '']);
    return PC.rows({ L: w.o.T.L, R: w.o.T.R, x: w.o.x, n: DIAL[w.dial], hole: hole, tag: ['', ''] });
  }

  /* ---------- quick checks: what each level takes for granted ---------- */
  function M(h) { return '<span class="m">' + h + '</span>'; } function xt(n) { return Q.xs(n, 1); }
  function lcm(a, b) { var n = a; while (n % b) n += a; return n; }
  var SK = {
    rows: { tip: 'Every copy is a full row: the x and the ones.', make: function () { var n = R(2, 4), c = R(1, 4); if (c === n) c = n === 4 ? 1 : n + 1; return { q: 'Build ' + n + ' copies of ' + M(xt(1) + ' + ' + c) + '.', set: [['n', 'Copies', 1, 1, 5], ['c', 'Ones in a row', 0, 0, 5]], want: { n: n, c: c }, why: function (v) { return v.n === c && v.c === n ? 'Those two are swapped. ' + n + ' copies means ' + n + ' rows.' : v.c === n * c ? 'That is all the ones together. Each row has ' + c + '.' : SK.rows.tip; } }; } },
    neg: { tip: 'Copies of a take-away are still a take-away.', make: function () { var n = R(2, 4), c = R(2, 5); if (n * c === n + c) c = 3; return { q: 'What is ' + n + ' copies of −' + c + '?', o: [['−' + n * c], [String(n * c), 'Each copy takes ' + c + ' away, so the total is below zero.'], ['−' + (n + c), 'That adds ' + n + ' and ' + c + '. Copies means multiply.']] }; } },
    like: { tip: 'Count the x bricks. x alone is 1 brick.', make: function () { var a = R(2, 5); return { q: 'Tidy up ' + M(xt(a) + ' + 4 + ' + xt(1)) + '.', o: [[M(xt(a + 1) + ' + 4')], [M(xt(a) + ' + 4'), 'The x on its own is one more brick.'], [M(xt(a + 5)), 'The 4 is ones, not x bricks. It can\'t join them.']] }; } },
    undo: { tip: 'To remove + 6, take 6 from both sides.', make: function () { var b = R(3, 9), a = R(2, 4), x = R(2, 6); return { q: M(xt(a) + ' + ' + b + ' = ' + (a * x + b)) + '. Which move leaves the x bricks alone?', o: [['− ' + b], ['+ ' + b, 'That makes the + ' + b + ' bigger. You want it gone.'], ['− ' + (a * x + b), 'That empties the other side. The + ' + b + ' is still here.']] }; } },
    whole: { tip: 'The number under x tells you how many pieces make a whole x.', make: function () { var d = R(3, 6); return { q: 'How many bricks of ' + M(Q.fx(d)) + ' make one whole x?', o: [[d], [1, 'One brick is only a part of x.'], [d - 1, 'Close. That leaves a gap of one piece.']] }; } },
    both: { tip: 'List the bigger number’s table until the smaller one divides it.', make: function () { var p = Q.pick([[2, 3], [3, 4], [2, 5], [4, 6], [3, 5]]), a = p[0], b = p[1], n = lcm(a, b), z = n === a + b ? a + b + 1 : a + b; return { q: 'Which number is in the ' + a + ' times table and in the ' + b + ' times table?', o: [[n], [b, b + ' is not in the ' + a + ' times table.'], [z, 'Test it: does ' + a + ' go into ' + z + '? Does ' + b + '?']] }; } },
    ten: { tip: 'Ten copies move every digit one place to the left.', make: function () { var a = R(1, 4), b = R(2, 9); return { q: 'What is 10 copies of ' + a + '.' + b + '?', o: [[a * 10 + b], [a + '.' + b + '0', 'That is still the same number. Ten copies is much more.'], [a * 100 + b * 10, 'That is 100 copies.']] }; } },
    minus: { tip: 'Taking away a take-away puts it back.', make: function () { var a = R(2, 4), b = R(2, 5); if (a === 2 && b === 2) b = 3; return { q: 'What is −' + a + ' × (−' + b + ')?', o: [[a * b], ['−' + a * b, 'You take away “' + b + ' less”, ' + a + ' times. So it goes back on.'], ['−' + (a + b), 'That adds them. This is multiply.']] }; } },
    test: { tip: 'Do the bracket first. Then copy it.', make: function () { var k = R(2, 4), c = R(2, 5), x = R(3, 6); if (k + x + c === k * x + c) x++; return { q: 'What is ' + M(k + '(' + xt(1) + ' + ' + c + ')') + ' when x is ' + x + '?', o: [[k * (x + c)], [k * x + c, 'The ' + c + ' is inside the bracket, so it is copied too.'], [k + x + c, 'The ' + k + ' means ' + k + ' copies, so multiply.']] }; } }
  };
  var W = U4Warm({ key: 'l3', get: A.get, set: A.set, good: A.good, bad: A.bad, skills: SK, need: { L1: ['rows', 'neg'], L2: ['like', 'undo'], L3: ['whole', 'both'], L4: ['ten', 'minus'], L5: ['test'] },
    live: function (v, it) {
      EX = 1; $('hud').hidden = true; if (it && it.set) { walls(PC.rows({ L: v.c ? [X(), N(v.c)] : [X()], R: [], x: 4, n: v.n, one: 1 }), { fast: 1 }); return; } if (it) { walls(null); if (it.pic) walls(it.pic, { jump: 1 }); return; }
      var L = [X(1, v.d)]; if (v.c) L.push(N(v.c)); $('hud').hidden = false; $('clue').innerHTML = M(Q.fx(v.d) + (v.c ? Q.ns(v.c, 'A') : '')); var q = Math.floor(v.n / v.d), r = v.n % v.d; $('live').innerHTML = '<small style="font-size:20px">' + v.n + (v.n === 1 ? ' copy: ' : ' copies: ') + (q ? q + ' whole x' : '') + (r ? (q ? ' and ' : '') + r + ' of ' + v.d + ' pieces' : '') + (v.c ? ', and ' + v.n * v.c + (v.n * v.c === 1 ? ' one' : ' ones') : '') + '</small>';
      walls(PC[v.n < v.d ? 'rows' : 'join']({ L: L, R: [], x: 6, n: v.n, one: 1 }), { fast: 1 });
    } });
  function launch(L) { $('menu').innerHTML = ''; W.before(L.id, function (tips) { EX = null; start(L, tips); }); }
  function explore() {
    $('menu').innerHTML = ''; walls(null); W.explore({ title: 'Explore the copy machine', say: 'Cut x into pieces. Then make copies. Can you find all three?', set: [['d', 'x is cut into', 3, 2, 6, 'x'], ['c', 'Ones', 1, 0, 3, 'A'], ['n', 'Copies', 1, 1, 12]],
      finds: [['Exactly one whole x', function (v) { return v.n === v.d; }], ['Two whole x bricks', function (v) { return v.n === 2 * v.d; }], ['One whole x and a broken piece', function (v) { return v.n > v.d && v.n < 2 * v.d; }]],
      sum: 'The pieces mend when the copies are in the times table of the number under x. The ones are copied every time.' }, function (play) { EX = null; $('hud').hidden = true; play ? launch(LV[0]) : menu(); });
  }

  /* ---------- lock it in: two or three questions after each level, and a sentence for the Notebook ---------- */
  function row1(k, c) { return M(k + '(' + xt(1) + (c < 0 ? ' − ' : ' + ') + Math.abs(c) + ')'); }
  function ln(a, b) { return M(Q.side(a, b, 'A')); }
  var LOCK = {
    L1: { say: 'A bracket means copies of a row. 3(x + 2) is 3 copies of x + 2, so every piece is copied: 3x + 6.', items: [
      function () { var k = R(3, 5), c = R(2, 4); if (k === c) k++; return { q: 'What is ' + row1(k, c) + ' without the bracket?', pic: PC.rows({ L: [X(), N(c)], R: [], x: 5, one: 1 }), yes: k + ' x bricks, and ' + k + ' lots of ' + c + '.', o: [[ln(k, k * c)], [ln(k, c), 'That has only one lot of ' + c + '. There are ' + k + ' rows.'], [ln(1, k * c), 'Each of the ' + k + ' rows has its own x brick.']] }; },
      function () { var k = R(2, 4), c = R(2, 4); return { q: 'A wall has ' + k + ' equal rows. Altogether it is ' + ln(k, k * c) + '. What is in one row?', pic: PC.rows({ L: [X(), N(c)], R: [], x: 5, n: k, one: 1 }), yes: 'One row is x + ' + c + ', so the wall is ' + k + '(x + ' + c + ').', o: [[ln(1, c)], [ln(1, k * c), 'That is all the ones in one row. Share them between ' + k + ' rows.'], [ln(k, c), 'Each row has just one x brick.']] }; },
      { q: 'Someone writes ' + row1(5, -2) + ' = ' + ln(5, -2) + '. What went wrong?', pic: PC.rows({ L: [X(1, 1, 2)], R: [], x: 6, n: 5, bit: 1, one: 1 }), yes: 'Five rows, and each has its own − 2. So 5x − 10.', o: [['Only one row got its − 2'], ['The x should not be copied', 'The x is in every row, so 5x is right.'], ['It should be + 2', 'Each row is 2 short of x, so it is a take-away.']] }] },
    L2: { say: 'Open the bracket and tidy up. Then do the same to both sides, until x is alone.', items: [
      { q: 'Look at ' + M(xt(5) + ' + 8 = 23') + '. Why take 8 from both sides?', pic: PC.rows({ L: [X(5), N(8)], R: [N(23)], x: 3 }), yes: 'Same from both, so the walls stay equal: 5x = 15.', o: [['The walls stay the same length'], ['Because 8 is smaller than 23', 'It works with any size. Think about the two walls.'], ['It makes both sides zero', 'The right side becomes 15, not zero.']] },
      function () { var a = R(3, 5), x = R(3, 6); return { q: a + ' x bricks are as long as ' + a * x + '. How do you find one?', pic: PC.bar({ L: [a, 0], R: [0, a * x], x: x }), yes: a * x + ' ÷ ' + a + ' = ' + x + ', so x = ' + x + '.', o: [['Share ' + a * x + ' into ' + a + ' equal parts'], ['Take ' + a + ' from ' + a * x, a + 'x means ' + a + ' bricks of x, not x and ' + a + '.'], ['Copy ' + a * x + ' ' + a + ' times', 'That gives more x bricks, not one.']] }; },
      function () { var k = R(2, 4), c = R(2, 4), m = R(2, 4); return { q: 'Tidy up ' + M(k + '(' + xt(1) + ' + ' + c + ') + ' + xt(m)) + '.', pic: folded({ n: k, x: 3, s: { b: k * c, e: m, c: 0, d: k * (3 + c) + 3 * m } }), yes: k + 'x and ' + m + 'x are ' + (k + m) + ' x bricks. The ones stay ones.', o: [[ln(k + m, k * c)], [ln(k * m === k + m ? k + m + 1 : k * m, k * c), 'Count the x bricks: ' + k + ' and ' + m + ' more.'], [ln(k + m, c), 'The ' + c + ' is in the bracket. It is copied ' + k + ' times.']] }; }] },
    L3: { say: 'Copy both walls the same number of times and they stay equal. Choose a number that every denominator goes into, and every piece is whole.', items: [
      { q: 'Why may you multiply both sides of an equation by 6?', pic: PC.rows({ L: [X(1, 2), X(1, 3)], R: [N(5)], x: 6, n: 6 }), yes: 'Two equal walls, 6 copies of each: still equal.', o: [['6 copies of two equal walls are still equal'], ['It makes the fractions disappear', 'That is why you want to do it. But why is it fair?'], ['Because 6 is an even number', 'Any number of copies is fair. Think about the walls.']] },
      function () { var d = R(3, 5), c = R(2, 3), e = c + R(1, 4); return { q: M(Q.fx(d) + ' + ' + c + ' = ' + e) + '. What do ' + d + ' copies of both sides give?', pic: PC.rows({ L: [X(1, d), N(c)], R: [N(e)], x: d * (e - c) }), yes: 'Every piece was copied ' + d + ' times.', o: [[M(xt(1) + ' + ' + d * c + ' = ' + d * e)], [M(xt(1) + ' + ' + c + ' = ' + d * e), 'The ' + c + ' was left behind. It needs ' + d + ' copies too.'], [M(xt(1) + ' + ' + d * c + ' = ' + e), 'Only the left wall was copied. The right one needs ' + d + ' copies too.']] }; },
      { q: 'Which number of copies mends ' + M(Q.fx(4)) + ' and ' + M(Q.fx(6)) + '?', pic: PC.rows({ L: [X(1, 4), X(1, 6)], R: [], x: 12, one: 1 }), yes: '12 quarters make 3 whole x bricks. 12 sixths make 2.', o: [[12], [10, '10 quarters make 2 and a half. A piece is still broken.'], [6, '6 sixths are fine, but 6 quarters make 1 and a half.']] }] },
    L4: { say: 'To check a line, ask about every piece: was it copied, and is the sign right?', items: [
      function () { var z = Q.make('br'); return { q: 'Check this: ' + z.html + ' becomes ' + z.bad[0].html + '. What would you say?', pic: z.pic(PC, 'one', ['', '']), yes: z.bad[0].why, o: [['A piece in the bracket was missed'], ['It is a good copy', 'Look at the number in the bracket. Was it copied ' + z.n + ' times?'], ['The right side should be copied too', 'Opening a bracket only changes how one side is written.']] }; },
      function () { var z = Q.make('f1'); return { q: 'Which is a good copy of ' + z.html + '?', pic: z.pic(PC, 'one', ['', '']), yes: 'Every piece on both sides has ' + z.n + ' copies.', o: [[z.next], [z.bad[0].html, z.bad[0].why], [z.bad[1].html, z.bad[1].why]] }; }] },
    L5: { say: 'Tenths need 10 copies. Taking away copies of x − 1 puts the ones back: 10 − 2(x − 1) = 10 − 2x + 2. Always test x in the first line.', items: [
      { q: 'Why do 10 copies mend ' + M('<span class="x">0.3x</span>') + '?', pic: PC.rows({ L: [X(3, 10)], R: [], x: 10, one: 1 }), yes: '10 tenths make one whole. So 0.3x becomes 3x.', o: [['It is made of tenths of x'], ['Because 3 goes into 10', '3 does not go into 10. What kind of pieces is 0.3x made of?'], ['10 is the biggest number', 'Bigger numbers work too, but why does 10 work?']] },
      { q: 'What is ' + M('12 − 3(' + xt(1) + ' − 2)') + ' without the bracket?', pic: PC.take({ k: 3, p: 4, x: 3, c: 2, s: 0, tag: ['', ''] }), yes: 'You take away x, 3 times. That is 2 too many each time, so 6 go back.', o: [[M('12 − ' + xt(3) + ' + 6')], [M('12 − ' + xt(3) + ' − 6'), 'Each copy is less than x. So you took too much, and some go back.'], [M('12 − ' + xt(3) + ' − 2'), 'All 3 copies have a − 2. And they put ones back.']] },
      { q: 'You found x = 4 for ' + M('10 − 2(' + xt(1) + ' − 1) = 4') + '. How can you be sure?', pic: PC.take({ k: 2, p: 5, x: 4, c: 1, s: 3, r: 2, tag: ['', ''] }), yes: '10 − 2 × 3 = 4. It works.', o: [['Put 4 in place of x in the first line'], ['Do the same moves again', 'You could make the same slip twice.'], ['4 is on the right, so it must be right', 'That 4 is the length of the wall, not x.']] }] }
  };

  /* ---------- rounds ---------- */
  function deal(r) {
    if (r[0] === 'pick') return puzzle(r[1]);
    var o; do o = Q.make(r[1]); while ((r[0] === 'fill' || r[2] > 1 && o.kind === 'br') && (Math.abs(o.s.b) > 9 || Math.abs(o.s.b) === o.n) || r[0] === 'solve' && o.kind === 'bl' && o.x === 1);
    var w = { type: r[0], o: o, help: r[2] || 0, hist: [], k: 0, q: [], html: o.html };
    if (w.type === 'fill') { w.m = 1; w.b = 0; } if (w.type === 'solve') w.step = 'open'; if (w.type === 'print') { w.step = 'set'; w.dial = 0; w.parts = Q.parts(o); w.on = w.parts.map(function () { return false; }); }
    if (w.type === 'check') { w.good = w.help > 1 ? false : Math.random() < .4; w.slip = w.help > 1 ? o.bad[0] : Q.pick(o.bad); w.step = 'call'; } if (w.help > 1) w.q = coach(w); return w;
  }
  function mix(a) { for (var i = a.length - 1; i > 0; i--) { var j = R(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  /* one question about a wall */
  function puzzle(kind) {
    var w = { type: 'pick', kind: kind, hist: [], q: [], k: 0 }, k, c, z, n, d, m;
    if (kind === 'unopen') { do { k = R(2, 4); c = R(2, 4); } while (k === c); w.html = ln(k, k * c); w.goal = 'Work backwards. Which bracket makes this wall?'; w.pic = PC.rows({ L: [X(), N(c)], R: [], x: 5, n: k, one: 1 }); w.q = [{ h: 1, q: 'This wall has ' + k + ' x bricks and ' + k * c + ' ones. Which bracket is it?', yes: k + ' rows, and each row is x + ' + c + '.', o: [[row1(k, c)], [row1(k, k * c), 'That puts ' + k * c + ' ones in every row. Share them between the rows.'], [row1(c, k), 'That has ' + c + ' rows, so ' + c + ' x bricks. This wall has ' + k + '.']] }]; }
    if (kind === 'odd') { do { k = R(2, 3); c = R(2, 4); } while (k === c); z = []; for (n = 0; n < k; n++) z.push(xt(1) + ' + ' + c); w.html = row1(k, c); w.goal = 'Three of these four are the same wall. Find the one that is not.'; w.pic = PC.rows({ L: [X(), N(c)], R: [], x: 5, n: k, one: 1 }); w.hide = 1; w.q = [{ h: 1, q: 'Which one does not belong?', yes: ln(k, c) + ' has only one lot of ' + c + '. It has holes.', o: [[ln(k, c)], [ln(k, k * c), k + ' x bricks and ' + k + ' lots of ' + c + '. That is the full wall.'], [M(z.join(' + ')), 'Those are the ' + k + ' rows, one after another. Same wall.'], [M(k * c + ' + ' + xt(k)), 'The ones come first here, but every piece is there.']] }]; }
    if (kind === 'count') { d = R(2, 4); m = R(2, 3); n = d * m; w.html = M(Q.fx(d)); w.goal = 'Say what the copies will make. Then see.'; w.pic = PC.rows({ L: [X(1, d)], R: [], x: 6, one: 1 }); w.after = PC.join({ L: [X(1, d)], R: [], x: 6, n: n, one: 1 }); w.q = [{ h: 1, q: 'You make ' + n + ' copies of ' + M(Q.fx(d)) + '. How many whole x bricks?', yes: d + ' pieces make one x, so ' + n + ' pieces make ' + m + '.', o: [[m], [n, 'You have ' + n + ' pieces, but each is only a part of x.'], [n * d, 'That is ' + n + ' × ' + d + '. The pieces join up, ' + d + ' at a time.']] }]; } return w;
  }
  /* the first round of a new idea, one question at a time, with the numbers of this order */
  function coach(w) {
    var o = w.o, s = o.s, k = o.n, c = s.b / k, ac = Math.abs(c), sg = c < 0 ? '−' : '', d, L = [];
    function set(m, b) { return function () { w.m = m; w.b = b; walls(fillPic(w), { fast: 1 }); }; }
    if (w.type === 'fill' || w.type === 'solve' && o.kind === 'br') {
      L.push({ q: 'The ' + k + ' in front means ' + k + ' copies of the row. How many x bricks is that?', yes: 'One in each row.', o: [[k], [1, 'There is 1 in a row, but there are ' + k + ' rows.'], [k + ac, 'Count only the x bricks: one in each row.']], then: set(k, 0) });
      L.push({ q: (c < 0 ? 'Each row is ' + ac + ' short of x. ' : 'Each row also has ' + ac + (ac === 1 ? ' one' : ' ones') + '. ') + 'What is that for ' + (k === 2 ? 'both rows?' : 'all ' + k + ' rows?'), yes: k + ' × ' + ac + ' = ' + k * ac + '.', o: uniq([[sg + k * ac], [sg + ac, 'That is only one row. The others would have holes.'], c < 0 ? [String(k * ac), 'Each row is short, so it is a take-away.'] : [k + ac, k + ' rows of ' + ac + ' means ' + k + ' × ' + ac + '.']]), then: set(k, s.b) });
      if (w.type === 'solve') L.push({ q: 'So what is the first line without a bracket?', yes: 'Same wall, no bracket.', o: [[o.next], [o.bad[0].html, o.bad[0].why]], then: function () { begin(s, 'open'); } });
    }
    if (o.kind === 'mi') {
      function pic(st) { return function () { walls(PC.take({ k: k, p: o.p, x: o.x, c: o.c, s: st, r: o.p - o.x + o.c, tag: ['', ''] })); }; }
      L.push({ q: 'You must take away ' + k + ' copies of x − ' + o.c + '. Taking a whole x is easier. How many too many is that, each time?', yes: 'A whole x is ' + o.c + ' more than x − ' + o.c + '.', o: [[o.c], [0, 'x and x − ' + o.c + ' are not the same length.'], [k * o.c, 'That is for all ' + k + ' copies. Think about one.']], then: pic(2) });
      L.push({ q: 'You took ' + o.c + ' too many, ' + k + ' times. What puts it right?', yes: 'Now the walls match again.', o: [['+ ' + k * o.c], ['− ' + k * o.c, 'You already took too much. Don\'t take more.'], ['+ ' + o.c, 'That mends one row. There are ' + k + '.']].slice(0, 3), then: pic(3) });
      L.push({ q: 'So what is the line without a bracket?', o: [[o.next], [o.bad[0].html, o.bad[0].why]], then: function () { begin(s, 'open'); } });
    }
    if (w.type === 'print') {
      function send(i) { return function () { w.on[i] = true; walls(printPic(w)); }; } function dl() { w.dial = DIAL.indexOf(k); }
      if (o.kind === 'f1') { d = o.ds[0]; var e = o.T.R[0].v; L.push({ q: 'This brick is x cut into ' + d + '. How many copies make one whole x?', yes: d + ' pieces, one whole x.', o: [[d], [1, 'One piece is only a part of x.'], [d + 1, 'That is one piece too many.']], then: function () { dl(); send(0)(); } });
        L.push({ q: 'You made ' + d + ' copies of the x piece. What about the ' + s.b / d + ' next to it?', yes: 'No holes.', o: [['Copy it ' + d + ' times too'], ['Leave it alone', 'Look at the wall: it has holes. Every piece must be copied.']], then: send(1) });
        L.push({ q: 'The top wall is full. What about the ' + e + ' at the bottom?', yes: 'Equal walls, copied the same number of times.', o: [['Copy it ' + d + ' times too'], ['Leave it alone', 'The walls were equal. If you copy only one, they are not.']], then: send(2) }); }
      if (o.kind === 'f2') { L.push({ q: 'x/' + o.ds[0] + ' is mended by ' + times(o.ds[0]) + ' copies. x/' + o.ds[1] + ' is mended by ' + times(o.ds[1]) + '. What is the first number in both lists?', yes: k + ' copies mend both.', o: uniq([[k], [near(o.ds[0], o.ds[1]), 'That is in the first list, but not in the second.'], [o.ds[1] % o.ds[0] ? o.ds[1] : near(o.ds[0], o.ds[1]) + 2 * o.ds[0], o.ds[1] % o.ds[0] ? 'That is in the second list, but not in the first.' : 'That is in the first list, but not in the second.']]), then: function () { dl(); w.on = w.on.map(function () { return true; }); walls(printPic(w)); } });
        L.push({ q: 'You have ' + k + ' copies of x/' + o.ds[0] + '. How many whole x bricks do they make?', o: uniq([[k / o.ds[0]], [k, 'Those are ' + k + ' pieces. ' + o.ds[0] + ' pieces make one x.'], [k / o.ds[0] + 2, 'Put them together ' + o.ds[0] + ' at a time.']]) }); }
      if (o.kind === 'dec') L.push({ q: '0.' + s.a + 'x is ' + s.a + ' tenths of x. How many copies turn tenths into whole x bricks?', yes: 'Ten tenths make one whole.', o: [[10], [s.a, 'There are ' + s.a + ' of them, but each is a tenth.'], [100, 'That works, but it is far more than you need.']], then: function () { dl(); w.on = w.on.map(function () { return true; }); walls(printPic(w)); } });
      L.push(lineQ(w));
    }
    if (w.type === 'check') { L.push({ q: 'Check one piece at a time. ' + k + ' copies of x is ' + k + 'x. Does the new line say ' + k + 'x?', o: [['Yes'], ['No', 'Look again: it does have ' + k + 'x.']] });
      L.push({ q: k + ' copies of ' + ac + ' is ' + k * ac + '. Does the new line say ' + k * ac + '?', yes: 'It says ' + ac + '. The ' + ac + ' was only copied once.', o: [['No'], ['Yes', 'Look at the number after ' + k + 'x.']] });
      L.push({ q: 'So it is a bad copy. Which line is right?', o: [[o.next], [M(k * ac + ' = ' + s.d), 'The x bricks are still there: ' + k + 'x.'], [M(xt(k) + ' + ' + (ac + k) + ' = ' + s.d), k + ' copies means ' + k + ' × ' + ac + ', not ' + k + ' + ' + ac + '.']].filter(function (q, i) { return i < 2 || ac + k !== k * ac; }), then: function () { end(true, o.bad[0].why); } }); }
    return L;
  }
  function times(d) { return d + ', ' + 2 * d + ', ' + 3 * d + (d < 4 ? ', ' + 4 * d : '') + ' …'; }
  function near(a, b) { var n = a; while (n % b === 0) n += a; return n; }
  function uniq(o) { var seen = {}; return o.filter(function (q) { var k = String(q[0]); if (seen[k]) return false; seen[k] = 1; return true; }); }
  function lineQ(w) { // which line comes out? For more copies than are needed, the slips are written for that number
    var o = w.o, n = w.help > 1 ? o.n : DIAL[w.dial], z = n / o.n, t = times2(o.s, z), u = {}; Object.keys(t).forEach(function (k) { u[k] = k === 'c' || k === 'd' ? t[k] / n : t[k]; });
    return { h: w.help > 1 ? 0 : 1, q: 'Before it prints: which line will come out?', yes: '', o: [[Q.line(t)]].concat(z === 1 ? o.bad.map(function (b) { return [b.html, b.why]; }) : [[Q.line(u), 'The right wall needs ' + n + ' copies too.'], [o.next, 'That is ' + o.n + ' copies. You chose ' + n + '.']]).slice(0, 3), then: function () { out(w); } };
  }
  function times2(s, z) { var q = {}; Object.keys(s).forEach(function (k) { q[k] = s[k] * z; }); return q; }
  /* moves on both sides: s is ax + b = cx + d, with e (more x) or f (more ones) still to be tidied */
  function moves(s) {
    if (s.e || s.f) return [{ l: 'Tidy up', w: s.e ? 'Tidy up: put the x bricks together' : 'Tidy up: put the ones together', to: { a: s.a + (s.e || 0), b: s.b + (s.f || 0), c: s.c, d: s.d } }];
    var o = [], seen = {}; if (over(s)) return o; function add(l, to) { if (!seen[l]) { seen[l] = 1; o.push({ l: l, to: to, w: l.indexOf('(') > 0 ? 'Divide both sides by −' + l.replace(/\D/g, '') : l[0] === '÷' ? 'Share both sides into ' + l.slice(2) + ' equal parts' : (l[0] === '+' ? 'Add ' + l.slice(2) + ' to' : 'Take ' + l.slice(2) + ' from') + ' both sides' }); } }
    [s.a, s.c].forEach(function (n) { if (n && (s.a && s.c || n < 0)) add((n > 0 ? '− ' : '+ ') + Q.xs(Math.abs(n), 1), { a: s.a - n, b: s.b, c: s.c - n, d: s.d }); });
    [s.b, s.d].forEach(function (n) { if (n) add((n > 0 ? '− ' : '+ ') + Math.abs(n), { a: s.a, b: s.b - n, c: s.c, d: s.d - n }); });
    var k = !s.c && !s.b ? s.a : !s.a && !s.d ? s.c : 0; if (k && k !== 1) add('÷ ' + (k < 0 ? '(−' + -k + ')' : k), { a: s.a / k || 0, b: s.b / k || 0, c: s.c / k || 0, d: s.d / k || 0 }); return o;
  }
  function over(s) { return !s.e && !s.f && (s.a === 1 && !s.b && !s.c || s.c === 1 && !s.d && !s.a); }
  function par(s) { var f = [s], n = 0, seen = {}; while (n < 9) { for (var i = 0; i < f.length; i++) if (over(f[i])) return n; var g = []; f.forEach(function (q) { moves(q).forEach(function (m) { var k = JSON.stringify(m.to); if (!seen[k]) { seen[k] = 1; g.push(m.to); } }); }); f = g; n++; } return n; }
  function line(s) { return Q.line(s); }

  /* ---------- one game ---------- */
  var joy = 0, oops = 0;   // the wall and the crab jump, or the crab falls over
  function step1() { joy = 1; [523, 659].forEach(function (f, i) { A.tone(f, .16, { at: i * .08 }); }); }   // a coached step: no big word
  function note(h, ok) { G.note = h ? '<div class="tm ' + (ok ? 'ok' : 'no') + '">' + h + '</div>' : ''; }   // the reason for the last step
  function closeAll() { ['hud', 'stat', 'task', 'wave', 'bx'].forEach(function (i) { $(i).hidden = true; }); }
  function start(L, tips) { G = { L: L, n: 0, hearts: 3, miss: 0, score: 0, combo: 0, p1: 0, p2: 0, f1: 0, f2: 0, tips: tips || [] }; $('menu').innerHTML = ''; closeAll(); ['stat', 'task', 'bx'].forEach(function (i) { $(i).hidden = false; }); $('wave').hidden = !L.t || calm; next(); }
  function next() {
    var L = G.L, r; if (L.duel) r = ['check', Q.pick(L.k)]; else if (L.free) r = [L.free, G.n < 3 ? L.k[G.n] : Q.pick(L.k), G.n < 2 ? 1 : 0]; else r = L.r[G.n];
    var was = G.w && G.w.html; do G.w = deal(r); while (G.w.html === was); G.err = 0; note(''); oops = 0; G.phase = 'play'; G.tm = G.t = calm || !L.t || L.duel || G.w.help > 1 ? 0 : L.free ? Math.max(30, L.t - G.n * 2) : L.t; look(true); draw();
  }
  /* what to do now, and what counts as done */
  function goal(w) {
    var o = w.o, c, h = w.help === 1; if (w.type === 'pick') return w.goal; if (G.phase === 'show') return w.html ? 'Order finished.' : '';
    if (w.s) return over(w.s) ? 'x is alone. Solved.' : 'Get one x alone on one side.' + (h && !w.k ? ' <i>Hint: ' + (w.s.e || w.s.f != null ? 'tidy up first.' : 'first deal with what is next to the x bricks.') + '</i>' : '');
    if (w.type === 'fill') { c = o.s.b / o.n; return 'Say what is in ' + (o.n === 2 ? 'both copies of ' : 'all ' + o.n + ' copies of ') + M(xt(1) + (c < 0 ? ' − ' : ' + ') + Math.abs(c)) + '.' + (h ? ' <i>Hint: every row has its own x and its own ' + Math.abs(c) + '.</i>' : ''); }
    if (w.type === 'solve') return 'Find the line that is the same wall, without the bracket.' + (h ? ' <i>Hint: ' + (o.kind === 'bs' || o.kind === 'bl' ? 'the ' + o.n + ' copies only its own bracket.' : 'every piece in the bracket is copied ' + o.n + ' times.') + '</i>' : '');
    if (w.type === 'print') return 'Make every x piece whole. Choose how many copies, and what to copy.' + (h ? ' <i>Hint: ' + o.ds[0] + ' pieces make one whole x.</i>' : '');
    return G.L.duel ? 'Is it a good copy or a bad copy?' : w.step === 'fix' ? 'Find the line where every piece was copied.' : 'Decide if every piece was copied.' + (h ? ' <i>Hint: check one piece at a time.</i>' : '');
  }
  function look(jump) { // choose the walls for the round as it is now
    var w = G.w, o = w.o, n = ['', '']; if (w.type === 'pick') walls(w.pic, { jump: jump });
    else if (w.type === 'fill') walls(o.pic(PC, 'one', n), { jump: jump, same: 1 });
    else if (w.type === 'check') walls(w.help > 1 ? o.pic(PC, w.slip.pic, n) : o.pic ? o.pic(PC, 'one', n) : folded(o), { jump: jump }); else if (w.type === 'solve' && w.step === 'open') walls(o.kind === 'br' && w.help > 1 ? o.pic(PC, 'one', n) : o.kind === 'br' || o.kind === 'bm' ? o.pic(PC, 'rows', n) : o.kind === 'mi' ? PC.take({ k: o.n, p: o.p, x: o.x, c: o.c, s: w.help > 1 ? 1 : 0, r: o.p - o.x + o.c, tag: n }) : folded(o), { jump: jump, same: o.kind !== 'mi' });
    else if (w.type === 'print' && w.step === 'set') walls(o.pic(PC, 'one', n), { jump: jump, same: 1 }); else walls(bars(w.s, o.x), { same: 1 });
  }
  function lg(h) { return /^<span class="m/.test(h) && h.replace(/<.*?>/g, '').length > 15 ? ' class="lg"' : ''; }   // long lines get a whole row
  function draw() { // the task card: the goal, the equation, what just happened, one decision
    var w = G.w, o = w.o, h, act = '', q = G.phase === 'play' && w.q[0], a = $('task'), show = G.phase === 'show' || G.phase === 'miss'; hud();
    h = '<p class="tg">' + goal(w) + '</p>'; if (w.hist.length) h += '<div id="hist">' + [['start', o.html]].concat(w.hist.slice(0, -1)).map(function (q) { return '<div><small>' + q[0] + '</small>' + q[1] + '</div>'; }).join('') + '</div>';
    if (!w.hide) h += '<p class="te">' + (w.s ? line(w.s) : w.html) + '</p>';
    if (w.type === 'check') h += '<p class="nw1">' + (o.ds ? o.n + ' copies of both sides. New line:' : 'Bracket opened. New line:') + '</p><p class="te">' + (w.good ? o.next : w.slip.html) + '</p>' + (show && !w.good && G.phase === 'show' ? '<p class="nw1">Right line:</p><p class="te">' + o.next + '</p>' : '');
    h += '<div class="ts">' + (G.note || '') + (q ? '<p>' + q.q + '</p>' : '') + '</div>';
    if (G.L.duel) h += '<div class="dl">' + [1, 2].map(function (p) { return '<div class="dp p' + (p - 1) + '"><b>' + (p > 1 ? 'Blue' : 'Red') + ' · ' + G['p' + p] + '</b><button data-dp="' + p + '" data-g="1">Good</button><button data-dp="' + p + '" data-g="0">Bad</button><small>' + (p > 1 ? 'J good, L bad' : 'A good, D bad') + '</small></div>'; }).join('') + '</div>' + (show ? '<div class="wo"><button class="hi" data-next>Next</button></div>' : '');
    else if (show) act = '<button class="hi" data-next>' + (G.phase === 'miss' && G.hearts > 0 ? 'Try again' : 'Next') + '</button>';
    else if (G.phase === 'wait') act = '';
    else if (q) act = (q.mx = q.mx || mix(q.o.slice())).map(function (z, i) { return '<button data-q="' + i + '"' + (z === q.o[0] ? ' data-ok="1"' : '') + (z.off ? ' disabled' : '') + lg(z[0]) + '>' + z[0] + '</button>'; }).join('');
    else if (w.type === 'fill') act = [['m', 'x bricks', 'x'], ['b', 'Ones', 'A']].map(function (q) { return '<div class="st2"><span class="' + q[2] + '">' + q[1] + '</span><button data-k="' + q[0] + '" data-v="-1" aria-label="' + q[1] + ', less">−</button><b>' + Q.ns(w[q[0]], '', 1) + '</b><button data-k="' + q[0] + '" data-v="1" aria-label="' + q[1] + ', more">+</button></div>'; }).join('') + '<button class="hi" data-go="fill">Build ' + M(Q.side(w.m, w.b, 'Z')) + '</button>';
    else if (w.type === 'solve' && w.step === 'open' || w.type === 'check' && w.step === 'fix') { w.opts = w.opts || mix([{ html: o.next, ok: 1 }].concat(o.bad.slice(0, 2))); act = w.opts.map(function (q, i) { return '<button data-o="' + i + '"' + (q.off ? ' disabled' : '') + lg(q.html) + '>' + q.html + '</button>'; }).join('') + (w.type === 'solve' && (o.kind === 'br' || o.kind === 'bm') ? '<button data-o="div">Look at one row: ÷ ' + o.n + '</button>' : ''); }
    else if (w.type === 'print' && w.step === 'set') act = '<div class="st2"><span class="x">Copies</span><button data-d="-1" aria-label="Fewer copies">−</button><b>' + DIAL[w.dial] + '</b><button data-d="1" aria-label="More copies">+</button></div>' + w.parts.map(function (p, i) { return '<button class="pc" data-p="' + i + '" aria-pressed="' + w.on[i] + '">' + M(p[0]) + '<small>' + (w.on[i] ? 'copy it' : 'leave it') + '</small></button>'; }).join('') + '<button class="hi" data-go="print">Print the copies</button>';
    else if (w.type === 'check' && w.step === 'call') act = '<button data-c="1">Good: every piece was copied</button><button data-c="0">Bad: a piece is wrong</button>';
    else if (w.s) act = moves(w.s).map(function (m, i) { return '<button data-m="' + i + '">' + m.w + '</button>'; }).join('');
    a.innerHTML = '<div class="wc">' + h + (act ? '<div class="wo">' + act + '</div>' : '') + (G.tips.length ? '<p class="tp">' + G.tips.join(' ') + '</p>' : '') + '</div>'; room();
    function on(sel, f) { a.querySelectorAll(sel).forEach(function (b) { b.onclick = function () { if (G && G.phase === 'play') f(b); }; }); } function again(sel) { var f = a.querySelector(sel); if (f) f.focus({ preventScroll: true }); }
    var nx = a.querySelector('[data-next]'); if (nx) { nx.onclick = after; nx.focus({ preventScroll: true }); } on('[data-dp]', function (b) { duel(+b.dataset.dp, b.dataset.g === '1'); });
    on('[data-q]', function (b) { answer(q, q.mx[+b.dataset.q]); });
    on('[data-k]', function (b) { var k = b.dataset.k, v = w[k] + +b.dataset.v; if (v < (k === 'm' ? 0 : -12) || v > (k === 'm' ? 6 : 12)) return; w[k] = v; A.tone(320 + v * 22, .06, { v: .04 }); draw(); again('[data-k="' + k + '"][data-v="' + b.dataset.v + '"]'); });
    on('[data-d]', function (b) { dial(+b.dataset.d); again('[data-d="' + b.dataset.d + '"]'); }); on('[data-p]', function (b) { var i = +b.dataset.p; w.on[i] = !w.on[i]; A.tone(w.on[i] ? 520 : 300, .08, { v: .05 }); draw(); again('[data-p="' + i + '"]'); });
    on('[data-go]', function (b) { b.dataset.go === 'fill' ? fill() : print(); }); on('[data-c]', function (b) { call(b.dataset.c === '1'); }); on('[data-m]', function (b) { move(moves(w.s)[+b.dataset.m]); }); on('[data-o]', function (b) { b.dataset.o === 'div' ? divide() : choose(w.opts[+b.dataset.o]); });
  }
  /* a question from w.q: wrong while coached costs nothing, and says why; right moves the picture */
  function answer(q, z) {
    var w = G.w; if (z !== q.o[0]) { z.off = 1; if (q.h) { slip(z[1]); return; } A.bad(); oops = 1; note(z[1]); draw(); return; }
    w.q.shift(); step1(); note(q.yes ? '<b>Yes.</b> ' + q.yes : '', 1); if (q.then) q.then(); if (!G || G.w !== w || G.phase !== 'play') return;
    if (!w.q.length && w.type === 'fill') { end(true, w.o.n + ' x bricks, and ' + w.o.n + ' lots of ' + (w.b < 0 ? '−' : '') + Math.abs(w.b / w.o.n) + '. That is ' + ln(w.m, w.b) + '.'); return; } if (!w.q.length && w.type === 'pick') { if (w.after) walls(w.after); end(true, q.yes); return; } draw();
  }
  function dial(d) { var w = G.w; note(''); w.dial = Math.max(0, Math.min(DIAL.length - 1, w.dial + d)); A.tone(300 + w.dial * 40, .06, { v: .04 }); draw(); }
  function fill() {
    var w = G.w, o = w.o, s = o.s, c = s.b / o.n, ac = Math.abs(c); walls(fillPic(w)); if (w.m === s.a && w.b === s.b) { end(true, o.n + ' x bricks, and ' + o.n + ' lots of ' + (c < 0 ? '−' : '') + ac + '. The wall is full.'); return; }
    slip(w.m === s.a && w.b === c ? 'Only one row has its ' + ac + '. Every row needs its own.' : w.m === s.a && w.b === -s.b ? 'Right number, wrong sign. Each row is ' + (c < 0 ? ac + ' short of x.' : 'x and ' + ac + ' more.') : w.m !== s.a ? 'The ' + o.n + ' in front means ' + o.n + ' rows, so ' + o.n + ' x bricks. You have ' + w.m + '.' : o.n + ' rows of ' + ac + ' is ' + o.n * ac + '. You have ' + Math.abs(w.b) + '.');
  }
  function choose(q) {
    var w = G.w, o = w.o; if (w.type === 'check') { if (q.ok) end(true, w.slip.why); else { q.off = 1; slip(q.why); } return; }
    if (!q.ok) { q.off = 1; if (q.pic) walls(o.pic(PC, q.pic, ['', ''])); slip(q.why); return; } if (o.kind === 'mi') { walls(o.pic(PC, 'rows', ['', '']), { same: 1 }); } begin(o.s, 'open');
  }
  function divide() { var o = G.w.o; begin({ a: 1, b: o.s.b / o.n, c: 0, d: o.s.d / o.n }, '÷ ' + o.n); }
  function later(f, ms) { var w = G.w; setTimeout(function () { if (G && G.w === w && w.hist.length === 1) f(); }, ms); }
  function begin(s, l) { var w = G.w, k = w.o.kind; if (w.help < 2) note(''); w.s = Object.assign({}, s); w.step = 'moves'; w.k = 0; w.hist = [[l, line(w.s)]]; w.q = []; step1(); if (w.help > 1 && w.type === 'solve' && k === 'br') nudge(); if (l === 'open' && /^(br|bm|mi)$/.test(k)) later(function () { if (k !== 'mi') { view.b = relabel(view.b); } look(); }, 1300); else if (w.type !== 'print') look(); draw(); done(); }
  /* the coached solve: which move, and why */
  function nudge() {
    var w = G.w, s = w.s; if (!s || over(s)) return; if (s.b) w.q = [{ q: 'The x bricks have ' + s.b + (s.b === 1 ? ' one' : ' ones') + ' next to them. What takes the ' + s.b + ' away and keeps the walls equal?', yes: 'The same from both walls.', o: [['Take ' + s.b + ' from both sides'], ['Take ' + s.b + ' from the left side', 'Then the walls are not the same length any more.'], ['Take ' + s.d + ' from both sides', 'That is fair, but the x bricks still have ones next to them.']], then: function () { move(moves(s).filter(function (m) { return m.l === '− ' + s.b; })[0]); } }]; else w.q = [shareQ(s)];
  }
  function shareQ(s) { var k = s.c ? s.c : s.a, v = s.c ? s.b : s.d, m = moves(s).filter(function (m) { return m.l[0] === '÷'; })[0], x = v / k, neg = k < 0; return { h: G.w.help > 1 ? 0 : 1, q: neg ? M(Q.side(k, 0, '') + ' = ' + Q.ns(v, '', 1)) + '. What is x?' : k + ' x bricks are as long as ' + v + '. How long is one?', yes: '', o: uniq([[x], [Math.abs(v) - Math.abs(k), k + 'x means ' + Math.abs(k) + ' bricks of x. Share, don’t subtract.'], [Math.abs(v * k), 'One brick must be shorter than all of them together.'], [x + 1, 'Check it: ' + Math.abs(k) + ' × ' + (x + 1) + ' is ' + Math.abs(k) * (x + 1) + '.']]).filter(function (q) { return q[0] >= 0; }).slice(0, 3), then: function () { step(m); } }; }
  function print() {
    var w = G.w, o = w.o, n = DIAL[w.dial], bad = o.kind === 'dec' ? [] : o.ds.filter(function (d) { return n % d; }), off = w.on.indexOf(false);
    if (off >= 0) { if (w.on.some(Boolean)) walls(printPic(w)); slip(!w.on.some(Boolean) ? 'Nothing was copied. Choose what goes through the machine.' : w.parts[off][1][0] === 'R0' ? 'The right wall was not copied like the left one. Now they are not equal.' : 'A piece was not copied, so the wall has holes.'); return; }
    if (bad.length) { var d = bad[0]; if (o.kind !== 'gs') walls(PC.join({ L: o.T.L, R: o.T.R, x: o.x, n: n, tag: ['', ''] })); slip(n + ' pieces of x cut into ' + d + ' leave a broken brick. Use a number in the ' + d + ' times table.', 5600); return; }
    if (o.kind === 'dec') { var a = o.T.L[0].n, c = o.T.L[1].v, e = o.T.R[0].v, wh = function (v) { return Math.abs(v - Math.round(v)) < 1e-6; }, f = !wh(n * a / 10) ? ['0.' + a + 'x', Q.num(n * a / 10) + 'x'] : !wh(n * c) ? [Q.num(c), Q.num(n * c)] : !wh(n * e) ? [Q.num(e), Q.num(n * e)] : null; if (f) { walls(PC.join({ L: o.T.L, R: o.T.R, x: o.x, n: n, tag: ['', ''] })); slip(n + ' copies of ' + f[0] + ' is ' + f[1] + '. That is not whole yet. What are tenths mended by?'); return; } }
    w.q = [lineQ(w)]; draw();
  }
  function out(w) { // the line is chosen: now it prints, and the pieces join
    var o = w.o, n = DIAL[w.dial], g = o.kind === 'gs', q = { L: o.T.L, R: o.T.R, x: o.x, n: n, tag: ['', ''] }; begin(times2(o.s, n / o.n), '× ' + n); walls(PC.rows(q), { fast: 1 }); later(function () { g ? look() : walls(PC.join(q), { same: 1 }); }, 1100);
  }
  function move(m) { if (m.l[0] === '÷') { G.w.q = [shareQ(G.w.s)]; draw(); return; } step(m); }
  function step(m) {
    var w = G.w, p = par(w.s), t = m.l === 'Tidy up'; if (w.help < 2 || w.type !== 'solve') note(''); w.s = m.to; w.k++; w.q = []; w.hist.push([t ? 'tidy' : m.l, line(w.s)]); if (w.hist.length > 5) w.hist.shift(); A.tone(220, .18, { to: 140, v: .07 }); if (par(w.s) >= p) { w.waste = (w.waste || 0) + 1; note('<b>Fair, but not simpler.</b> The walls are still equal. But x is not closer to being alone. What is next to the x bricks?'); } if (w.help > 1 && w.type === 'solve') nudge(); look(); draw(); done();
  }
  function done() { var w = G.w; if (!over(w.s)) return; G.phase = 'wait'; draw(); var ok = (w.waste || 0) < 3; setTimeout(function () { if (G && G.w === w && G.phase === 'wait') end(ok, ok ? 'x = ' + w.o.x + '. Put it back in ' + w.o.html + ': it works.' : 'x = ' + w.o.x + ' is right. But too many moves did not help. Before each move, ask what is next to the x bricks.'); }, 1100); }
  function call(good, who) {
    var w = G.w, ok = good === w.good; if (who) { end(true, w.good ? 'Every piece was copied.' : w.slip.why, who); return; }
    if (!ok) { end(false, w.good ? 'Every piece was copied, so this one is good.' : w.slip.why); return; } if (w.good) { end(true, 'Every piece was copied.'); return; } step1(); w.step = 'fix'; note('<b>Yes, a bad copy.</b> Now choose the right line.', 1); draw();
  }
  function slip(why) { // a wrong move: one heart, the reason, and another go at the same order
    G.miss++; G.err++; G.hearts--; G.combo = 0; A.bad(); oops = 1; G.phase = 'miss'; note('<b>Not yet.</b> ' + why); draw();
  }
  function end(ok, h, who) {
    var w = G.w, o = w.o; G.phase = 'show'; G.ok = ok; if (w.type === 'check') { var p = w.good ? 'rows' : w.slip.pic; if (o.pic && p) walls(o.pic(PC, p, ['', '']), { jump: w.help < 2 }); }
    if (ok) { if (!G.err) G.combo++; if (!who) G.score += 10 + 5 * Math.min(6, Math.max(0, G.combo - 1)) + (G.tm ? Math.ceil(G.t / 8) : 0); joy = 1; A.good({ streak: who ? 0 : G.combo, word: who ? (who > 1 ? 'Blue!' : 'Red!') : { fill: 'Wall built!', pick: 'Spotted!', solve: 'x is alone!', print: 'Mended!', check: 'Good eye!' }[w.type] }); parcel(); } else { G.miss++; G.hearts--; G.combo = 0; oops = 1; A.bad(); }
    note('<b>' + (who ? 'Point to ' + (who > 1 ? 'Blue' : 'Red') + '.' : ok ? ['Perfect copy.', 'Order ready.', 'Sharp work.'][G.n % 3] : 'Not this time.') + '</b> ' + h, ok); draw();
  }
  function parcel() { var b = $('bx'); if (G.L.duel) return; b.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 60 50"><path d="M4 14L30 4l26 10v26L30 48 4 40z" fill="#E0A45C" stroke="#17324D" stroke-width="3" stroke-linejoin="round"/><path d="M4 14l26 9 26-9M30 23v25" fill="none" stroke="#17324D" stroke-width="3"/><path d="M15 9l27 10v9" fill="none" stroke="#FF6B4A" stroke-width="6"/></svg>'); if (b.children.length > 8) b.firstChild.remove(); }
  function after() {
    if (!G) return; oops = 0; if (G.hearts <= 0) { over2(false); return; } if (G.phase === 'miss') { G.phase = 'play'; if (!G.w.s) look(); draw(); return; } G.n++; if (!G.L.free && !G.L.duel && G.n >= G.L.r.length || G.L.duel && Math.max(G.p1, G.p2) >= 5) { over2(true); return; } next();
  }
  function duel(p, good) { if (!G || G.phase !== 'play' || performance.now() < G['f' + p]) return; if (good === G.w.good) { G['p' + p]++; call(good, p); } else { G['f' + p] = performance.now() + 3000; A.bad(); note('<b>' + (p > 1 ? 'Blue' : 'Red') + ' waits 3 seconds.</b>'); draw(); } }
  function hud() { $('hearts').innerHTML = G.L.duel ? '' : [0, 1, 2].map(function (i) { return A.heart(i < G.hearts); }).join(''); $('hearts').setAttribute('aria-label', G.hearts + ' hearts left'); $('score').textContent = G.L.duel ? G.p1 + ' : ' + G.p2 : G.L.free ? G.score + ' pts' : (G.n + 1) + ' / ' + G.L.r.length + ' · ' + G.score + ' pts'; }
  function over2(win, locked) {
    var L = G.L, i = LV.indexOf(L), h, keep = G; if (win && LOCK[L.id] && !locked) { closeAll(); G = null; EX = 1; W.lockIn(LOCK[L.id], L.id, function () { EX = null; G = keep; over2(true, true); }); return; } closeAll(); $('bx').innerHTML = '';
    if (L.duel) h = '<h2>' + (G.p1 > G.p2 ? 'Red' : 'Blue') + ' wins</h2><p>' + G.p1 + ' to ' + G.p2 + '</p><div class="bt"><button class="hi" data-a="again">Play again</button><button data-a="menu">Menu</button></div>';
    else if (L.free) { var k = 'u4.l3.best.' + L.free, best = A.get(k, 0), nb = G.score > best; if (nb) A.set(k, G.score); h = '<h2>' + (nb ? 'New best!' : 'Out of hearts') + '</h2><p>' + G.score + ' points from ' + G.n + ' orders. Best: ' + Math.max(best, G.score) + '.</p><div class="bt"><button class="hi" data-a="again">Play again</button><button data-a="menu">Menu</button></div>'; }
    else if (win) { var st = !G.miss ? 3 : G.miss === 1 ? 2 : 1; A.win(L.id, st); A.party(90); h = '<div class="st">' + A.stars(st) + '</div><h2>' + L.name + ' complete</h2><p>' + IDEA[i] + '</p><div class="bt">' + (LV[i + 1] ? '<button class="hi" data-a="next">Next: ' + LV[i + 1].name + '</button>' : '<button class="hi" data-a="free">Endless print</button>') + '<button data-a="again">Again</button><button data-a="menu">Menu</button></div>'; }
    else h = '<h2>Out of hearts</h2><p>' + IDEA[i < 0 ? 4 : i] + '</p><div class="bt"><button class="hi" data-a="again">Try again</button><button data-a="menu">Menu</button></div>';
    $('menu').innerHTML = '<div class="end">' + h + '</div>'; G = null; idle(); $('menu').querySelectorAll('[data-a]').forEach(function (b) { b.onclick = function () { var a = b.dataset.a; if (a === 'menu') menu(); else if (a === 'free') start(FREE.print); else if (a === 'again' && (L.free || L.duel)) start(L); else launch(a === 'again' ? L : LV[i + 1]); }; }); $('menu').querySelector('.hi').focus();
  }
  var DEMO = { L: [X(1, 2), X(1, 3)], R: [N(5)], x: 6, tag: ['', ''] }, demo = PC.scene([PC.rows(DEMO), PC.rows(Object.assign({}, DEMO, { n: 6 })), PC.join(Object.assign({}, DEMO, { n: 6 }))]);
  function idle() { view.a = view.b = null; view.idle = 1; }
  function best(k) { var b = A.get('u4.l3.best.' + k, 0); return b ? ' · best ' + b : ''; }
  function menu() {
    G = EX = null; W.close(); closeAll(); $('bx').innerHTML = ''; idle();
    $('menu').innerHTML = '<div class="mn"><h1>Copy Shop</h1><p>Every order is two equal walls. Copy every piece, on both sides, and nothing stays broken.</p><div class="lv">' + LV.map(function (l, i) { var st = P.stars[l.id] || 0, open = !i || P.done[LV[i - 1].id] || P.done[l.id]; return '<button data-l="' + i + '"' + (open ? '' : ' disabled') + '><b>' + (i + 1) + '. ' + l.name + '</b><small>' + l.d + '</small><span class="st" aria-label="' + st + ' stars">' + A.stars(st) + '</span></button>'; }).join('') + '</div><div class="fr"><button id="exb"' + (W.explored() ? '' : ' class="nw"') + '>Explore the machine (1 minute)</button><button id="nbk">Notebook</button><b>Keep playing:</b>' + ['print', 'check', 'solve'].map(function (k) { return '<button class="hi" data-f="' + k + '">' + FREE[k].name + best(k) + '</button>'; }).join('') + '<button data-f="duel">Quick check, 2 players</button><label><input type="checkbox" id="calm"' + (calm ? ' checked' : '') + '> Calm (no timer)</label></div><p style="margin:14px 0 0;font-size:16px"><a href="index.html">Lesson 3</a></p>' + A.shelf() + '</div>';
    A.shelfOn($('menu'), T); $('menu').querySelectorAll('[data-l]').forEach(function (b) { b.onclick = function () { launch(LV[+b.dataset.l]); }; }); $('menu').querySelectorAll('[data-f]').forEach(function (b) { b.onclick = function () { start(FREE[b.dataset.f] || DUEL); }; }); $('exb').onclick = explore; $('nbk').onclick = function () { $('menu').innerHTML = ''; W.notebook(LV.map(function (l) { return [l.id, l.name]; }), menu); }; $('calm').onchange = function () { calm = this.checked; A.set('u4.calm', calm); };
  }
  document.addEventListener('keydown', function (e) {
    if (!G || e.ctrlKey || e.metaKey || G.phase !== 'play') return; var k = e.key.toLowerCase(), w = G.w;
    if (G.L.duel) { var i = 'adjl'.indexOf(k); if (k.length === 1 && i >= 0 && !e.repeat) duel(i < 2 ? 1 : 2, i % 2 === 0); return; }
    if (w.type === 'print' && w.step === 'set' && /arrow(left|right)/.test(k)) { e.preventDefault(); dial(k === 'arrowleft' ? -1 : 1); } if (/^[1-6]$/.test(k)) { var b = $('task').querySelectorAll('button[data-q],button[data-p],button[data-m],button[data-o],button[data-c]')[+k - 1]; if (b) b.click(); }
    if ((k === 'enter' || k === ' ') && e.target.tagName !== 'BUTTON') { var g = $('task').querySelector('[data-go]'); if (g) { e.preventDefault(); g.click(); } }
  });
  $('quit').onclick = menu; $('snd').setAttribute('aria-pressed', A.sound); $('snd').onclick = function () { A.setSound(!A.sound); this.setAttribute('aria-pressed', A.sound); };

  /* ---------- drawing ---------- */
  /* the space the card leaves for the picture: [across, down, right, up], as parts of the screen */
  var RM = [.5, .5, 0, 0]; function room() {
    var W2 = innerWidth, H2 = innerHeight, wide = W2 >= 900 && H2 > 560, c = !$('task').hidden && $('task').firstElementChild || !$('warm').hidden && $('warm').firstElementChild;
    if (wide) { RM = [.5, .56, .18, -.01]; return; } var top = 64, bot = c ? c.getBoundingClientRect().top - 8 : H2 * .8, h = Math.max(110, bot - top); RM = [.84, h / H2 * .8, 0, .5 - (top + h / 2) / H2];
  }
  var fall = 0;
  function frame(n) {
    requestAnimationFrame(frame); var t = n / 1000, dt = Math.min(.05, t - last), wide = innerWidth >= 900 && innerHeight > 560, box; last = t; joy = Math.max(0, joy - dt * .9); fall += ((oops ? 1 : 0) - fall) * (1 - Math.exp(-dt * 6));
    if (G && G.phase === 'play' && G.tm && !document.hidden) { G.t -= dt; if (G.t <= 0) end(false, 'Out of time. ' + (G.w.s || !G.w.o ? 'x is ' + (G.w.o ? G.w.o.x : '') + '.' : 'The right next line is ' + G.w.o.next + '.')); }
    if (G && !$('wave').hidden) { $('wave').firstElementChild.style.transform = 'scaleX(' + (G.tm ? Math.max(0, G.t / G.tm) : 1) + ')'; $('wave').className = G.tm && G.t < 8 ? 'hot' : ''; }
    var menuOn = !G && !EX; if (EX) room(); S.az = -14 + Math.sin(t * .3) * 3; S.el = 12; S.sx = menuOn ? (wide ? .27 : 0) : RM[2]; S.sy = menuOn ? (wide ? .24 : -.4) : RM[3]; box = menuOn ? [.3, .3] : [RM[0], RM[1]]; var o = { dark: 1, box: box, hop: joy };
    if (menuOn) { var q = matchMedia('(prefers-reduced-motion:reduce)').matches ? 6 : t % 14, i = q < 7 ? 0 : 1; PC.draw(demo[i], demo[i + 1], Math.max(0, Math.min(1, i ? (q - 7) / 4 : (q - 2) / 3)), o); }
    else if (view.b) { view.t = Math.min(1, view.t + dt * (view.fast ? 1.8 : .75)); if (view.t >= 1) { o.same = view.same; o.gap = view.gap; } o.soft = view.soft; PC.draw(view.a, view.b, view.t, o); } else { PC.at = null; S.floor = S.hill = S.water = S.towers = S.dots = 0; }
    var w = PC.at, z = w && w.W * .115; if (w) T.crab(w.W * .1, 0, (w.top || w.H) + .02 + Math.abs(Math.sin(joy * 9)) * z * 1.6 * joy + fall * z * .3, -.3 + joy * 12.57 + Math.sin(t * 1.4) * .15, 1, z, null, fall * 2.6);
    T.render(t);
  }
  function fit() { T.size(innerWidth, innerHeight, Math.min(2, devicePixelRatio || 1)); } addEventListener('resize', function () { fit(); room(); }); fit();
  window.U4G = { SK: SK, W: W, LOCK: LOCK, walls: function () { return view; }, puzzle: puzzle, get G() { return G; }, moves: moves, over: over, par: par, deal: deal, DIAL: DIAL };
  menu(); requestAnimationFrame(frame);
})();
